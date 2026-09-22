"""
Turns a binary STL into the point cloud the planet morphs into.

    uv run --with numpy scripts/stl-to-points.py <model.stl> public/models/car.bin

The source STL never belongs in the repository: it is hundreds of megabytes of
CAD, and only this cloud of a few thousand points ever reaches the browser.

What it does, in order:

1. Samples points over the surface, weighted by triangle area.
2. Drops everything the camera can never see. An assembly carries its whole
   inside (engine, wiring, suspension hardware); rendered as dots that reads as
   noise, so points are kept only where they are the closest one along some
   viewing direction.
3. Thins what is left with a voxel grid, so the dots end up evenly spaced.
4. Writes positions as int16, normalized to the unit sphere: 6 bytes per point.
"""

import sys
from pathlib import Path

import numpy as np

SAMPLES = 600_000  # points sampled before culling
VIEWS = 42  # directions the model is checked from
GRID = 520  # depth buffer resolution per direction
TARGET = 36_000  # points in the file, give or take the voxel grid

TRIANGLE = np.dtype([("normal", "<f4", 3), ("vertices", "<f4", (3, 3)), ("attributes", "<u2")])


def read_stl(path: Path) -> np.memmap:
    header = np.fromfile(path, dtype=np.uint8, count=84)
    count = int(np.frombuffer(header[80:84], dtype="<u4")[0])
    if path.stat().st_size != 84 + count * TRIANGLE.itemsize:
        raise SystemExit(f"{path} is not a binary STL, or it is truncated.")
    return np.memmap(path, dtype=TRIANGLE, mode="r", offset=84, shape=(count,))


def sample_surface(triangles: np.memmap, count: int, rng: np.random.Generator) -> np.ndarray:
    """Points spread over the surface, so wide panels get more than small brackets."""
    a, b, c = (triangles["vertices"][:, i].astype(np.float64) for i in range(3))
    areas = np.linalg.norm(np.cross(b - a, c - a), axis=1) * 0.5
    total = areas.sum()
    picks = np.searchsorted(np.cumsum(areas), rng.random(count) * total)

    u = rng.random((count, 1))
    v = rng.random((count, 1))
    # Fold the square onto the triangle: everything past the diagonal mirrors back.
    over = (u + v > 1).ravel()
    u[over], v[over] = 1 - u[over], 1 - v[over]
    return (a[picks] + (b[picks] - a[picks]) * u + (c[picks] - a[picks]) * v).astype(np.float32)


def visible_points(points: np.ndarray, views: int, grid: int, rng: np.random.Generator) -> np.ndarray:
    """Keeps a point if it is the nearest one in its cell from any direction."""
    keep = np.zeros(len(points), dtype=bool)
    centered = points - points.mean(axis=0)
    radius = np.abs(centered).max()

    # Directions spread evenly over the sphere (Fibonacci), rotated off the axes.
    index = np.arange(views) + 0.5
    phi = np.arccos(1 - 2 * index / views)
    theta = np.pi * (1 + 5**0.5) * index
    directions = np.stack([np.cos(theta) * np.sin(phi), np.sin(theta) * np.sin(phi), np.cos(phi)], axis=1)

    for direction in directions:
        # Any two axes perpendicular to the direction will do for the screen plane.
        helper = np.array([0.0, 0.0, 1.0]) if abs(direction[2]) < 0.9 else np.array([1.0, 0.0, 0.0])
        right = np.cross(direction, helper)
        right /= np.linalg.norm(right)
        up = np.cross(direction, right)

        screen = np.stack([centered @ right, centered @ up], axis=1)
        cell = np.clip(((screen / radius + 1) * 0.5 * grid).astype(np.int32), 0, grid - 1)
        flat = cell[:, 0] * grid + cell[:, 1]
        depth = centered @ direction

        # Nearest depth per cell: sort by cell, then by depth, and take the first of each run.
        order = np.lexsort((depth, flat))
        first = np.ones(len(order), dtype=bool)
        first[1:] = flat[order][1:] != flat[order][:-1]
        keep[order[first]] = True

    return points[keep]


def thin(points: np.ndarray, target: int) -> np.ndarray:
    """One point per voxel, with the voxel sized to land near the target count."""
    span = points.max(axis=0) - points.min(axis=0)
    size = (span.prod() / target) ** (1 / 3)

    for _ in range(24):
        cells = np.floor((points - points.min(axis=0)) / size).astype(np.int64)
        _, index = np.unique(cells, axis=0, return_index=True)
        if abs(len(index) - target) <= target * 0.05 or len(index) < 8:
            break
        size *= (len(index) / target) ** (1 / 3)

    return points[np.sort(index)]


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    source, destination = Path(sys.argv[1]), Path(sys.argv[2])
    rng = np.random.default_rng(7)

    triangles = read_stl(source)
    print(f"{len(triangles):,} triangles")

    points = sample_surface(triangles, SAMPLES, rng)
    print(f"{len(points):,} sampled")

    points = visible_points(points, VIEWS, GRID, rng)
    print(f"{len(points):,} on the outside")

    points = thin(points, TARGET)
    print(f"{len(points):,} after thinning")

    # CAD sits in millimetres with Z up and the car along X. WebGL wants Y up,
    # and the planet lives on the unit sphere, so center it and scale it there.
    points = points[:, [0, 2, 1]]
    points -= (points.max(axis=0) + points.min(axis=0)) * 0.5
    points /= np.linalg.norm(points, axis=1).max()

    quantized = np.round(points * 32767).astype("<i2")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(quantized.tobytes())
    print(f"wrote {destination} ({destination.stat().st_size / 1024:.0f} KB, {len(points):,} points)")


if __name__ == "__main__":
    main()
