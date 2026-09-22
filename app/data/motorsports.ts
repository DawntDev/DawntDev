/**
 * Content for the UNAM Motorsports section. Anchors are points on the car model
 * in `public/models/car.bin`: x runs nose to tail, y is up, z is across the car.
 * `mirror` lights the matching part on both sides.
 */
export type Subsystem = {
    id: string;
    name: string;
    /** What the data acquisition system measures there. */
    measures: string;
    detail: string;
    state: "run" | "bench" | "planned";
    anchor: [x: number, y: number, z: number];
    radius: number;
    mirror?: boolean;
};

export const subsystems: Subsystem[] = [
    {
        id: "cells",
        name: "Accumulator",
        measures: "Pack voltage, current and six thermocouples, once a second.",
        detail:
            "The discharge bench below. An ESP32 reads the pack through an ADS1115 and the cells through MAX6675 thermocouples, a FastAPI dashboard shows the run as it happens, and the curves end up in a Jupyter notebook.",
        state: "run",
        anchor: [0.42, -0.1, 0],
        radius: 0.26,
    },
    {
        id: "canbus",
        name: "CAN bus",
        measures: "Frames between every node on the car.",
        detail:
            "A two node bench, one ESP32 sending and another receiving, to get the wiring and the frame layout right before any of it goes on the car.",
        state: "bench",
        anchor: [0.08, -0.08, 0],
        radius: 0.3,
    },
    {
        id: "cooling",
        name: "Cooling",
        measures: "Coolant and surface temperatures around the radiator.",
        detail: "Next campaign in the queue: characterize the sensors first, then run the loop under load.",
        state: "planned",
        anchor: [0.28, -0.14, 0.3],
        radius: 0.22,
        mirror: true,
    },
    {
        id: "suspension",
        name: "Suspension",
        measures: "Travel and loads at each corner.",
        detail: "Planned once the car rolls: the sensors go on the corners and the data goes through the same pipeline.",
        state: "planned",
        anchor: [-0.45, -0.18, 0.36],
        radius: 0.3,
        mirror: true,
    },
    {
        id: "aero",
        name: "Aerodynamics",
        measures: "Pressure taps on the wings.",
        detail: "Planned. The wings are where the team wants numbers instead of assumptions.",
        state: "planned",
        anchor: [-0.75, -0.2, 0],
        radius: 0.25,
    },
];

export const stateLabels: Record<Subsystem["state"], string> = {
    run: "campaign run",
    bench: "bench built",
    planned: "planned",
};

/** CRONOS, the platform the team runs its test campaigns on. */
export const cronos = {
    services: [
        { name: "identity", owns: "users", note: "Signs the JWT every other service verifies with the public key." },
        { name: "agenda", owns: "tasks", note: "The team's task board, with a snapshot of who each task belongs to." },
        { name: "biblioteca", owns: "documentos", note: "Deliverables, searchable by meaning through pgvector." },
        { name: "pruebas", owns: "pruebas", note: "Test campaigns: plans them with Claude, then follows them to the log." },
        { name: "notifier", owns: "nothing", note: "Sends the mail. Every event already carries its recipients." },
    ],
    facts: [
        { value: "11", label: "containers" },
        { value: "5", label: "team accounts" },
        { value: "0", label: "errors in the first 12 h" },
        { value: "6", label: "bugs found on launch day" },
    ],
    decisions: [
        {
            title: "The database enforces the boundary",
            body: "Each service owns its database with its own Postgres role, so one cannot read another's tables even by accident. What a service needs from another travels inside the event, already resolved.",
        },
        {
            title: "Events carry what the reader needs",
            body: "A task keeps a snapshot of the name and mail of whoever it belongs to. That is what lets the notifier send mail without asking identity on every request.",
        },
        {
            title: "pgvector compiled on the image we already run",
            body: "The official pgvector image is built on Debian. Moving a written data directory from musl to glibc reorders text indexes silently, so the extension is built on the same postgres:17-alpine instead.",
        },
    ],
};

export const benches = [
    {
        id: "cells-bench",
        name: "Battery cell discharge bench",
        hardware: "ESP32 · ADS1115 · MAX6675 thermocouples",
        body: "Firmware on the board, a FastAPI dashboard with a 3D view of the pack, and notebooks that characterize each sensor before its numbers count.",
        href: "https://github.com/UM-DAQ/test/tree/master/cells",
    },
    {
        id: "can-bench",
        name: "CAN bus bench",
        hardware: "Two ESP32 boards · PlatformIO",
        body: "A sender and a receiver, wired on a protoboard, to settle the bus before the harness exists.",
        href: "https://github.com/UM-DAQ/test/tree/master/canbus",
    },
];

/** The season, newest first, dated from the repositories and the production report. */
export const log = [
    { date: "2026-08-17", title: "CRONOS goes to production", body: "Eleven containers on the homelab, behind a Cloudflare Tunnel." },
    { date: "2026-02-26", title: "CAN bus bench", body: "PlatformIO project with the sender and receiver firmware." },
    { date: "2025-12-22", title: "Discharge test system", body: "Bench, dashboard and analysis, structured as one repository." },
    { date: "2025-10", title: "Joined the DAQ team", body: "Started on the cells: instrumenting the bench and reading what it produced." },
];
