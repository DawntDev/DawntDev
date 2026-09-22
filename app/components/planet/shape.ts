/**
 * Which shape the background is holding. Opening the Formula SAE project turns
 * the planet into the team's car; leaving the page turns it back.
 *
 * The car is a point cloud sampled from the team's CAD, small enough to fetch
 * only when someone asks for it. See scripts/stl-to-points.py.
 */
export type Shape = "planet" | "car";

const CAR_URL = "/models/car.bin";

const listeners = new Set<() => void>();
let shape: Shape = "planet";
let car: Promise<Float32Array> | null = null;

export function currentShape() {
    return shape;
}

export function setShape(next: Shape) {
    if (next === "car") void loadCar().catch(() => {});
    if (next === "planet") highlight = null;
    if (shape === next) return;
    shape = next;
    for (const listener of listeners) listener();
}

export function subscribeShape(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/**
 * Where the page wants the car drawn, in CSS pixels from the top left of the
 * viewport. Null when the page has no room to offer and the background should
 * place the car itself.
 */
export type CarFrame = { x: number; y: number; width: number; height: number } | null;

let frame: CarFrame = null;

export function setCarFrame(next: CarFrame) {
    const same = frame === next || (!!frame && !!next && frame.x === next.x && frame.y === next.y
        && frame.width === next.width && frame.height === next.height);
    if (same) return;
    frame = next;
    for (const listener of listeners) listener();
}

export function currentCarFrame() {
    return frame;
}

/** A part of the car to light up while the rest of it steps back. */
export type Highlight = { anchor: readonly [number, number, number]; radius: number; mirror?: boolean };

let highlight: Highlight | null = null;
let spin = 0;

export function setHighlight(next: Highlight | null) {
    highlight = next;
}

export function currentHighlight() {
    return highlight;
}

/** Dragging the car adds to its spin; the planet reads the nudge and bleeds it off. */
export function nudgeCarSpin(delta: number) {
    spin += delta;
}

export function takeCarSpin() {
    const nudge = spin;
    spin = 0;
    return nudge;
}

/** Positions on the unit sphere, fetched once and kept for the session. */
export function loadCar() {
    car ??= fetch(CAR_URL)
        .then((response) => {
            if (!response.ok) throw new Error(`Car model responded with ${response.status}`);
            return response.arrayBuffer();
        })
        .then((buffer) => Float32Array.from(new Int16Array(buffer), (value) => value / 32767))
        .catch((error: unknown) => {
            car = null;
            throw error;
        });
    return car;
}
