import { useEffect, useRef } from "react";
import { idlePlanet, type PlanetParams } from "~/lib/music";
import { motionPaused } from "~/lib/theme";
import { fragmentShader, RIPPLES, vertexShader } from "./shader";
import { currentCarFrame, currentHighlight, currentShape, loadCar, subscribeShape, takeCarSpin, type CarFrame } from "./shape";

/** Playhead of the song driving the planet, used to place beats in time. */
export type BeatClock = {
    bpm: number;
    positionMs: number;
    /** performance.now() when positionMs was read. */
    at: number;
    playing: boolean;
};

type PlanetProps = {
    params: PlanetParams;
    beat: BeatClock | null;
    /** Extra beat emphasis while the visitor is listening on the page. */
    boost: number;
    className?: string;
};

const MAX_DPR = 2;
// Planet placement as fractions of the canvas, which sits in the bottom-left corner.
const CENTER_X = 0.24;
const CENTER_Y = 0.2;
const RADIUS = 0.68;
// Where the shape dissolves, as fractions of the canvas. The planet is solid around
// the corner it sits in and gone by the far one; the car keeps a wider halo.
const FADE = [0.64, 1.27] as const;
const CAR_FADE = [0.7, 1.4] as const;
// Dot grid in CSS pixels: rows further apart than dots, so the rows read as lines.
const ROW_GAP = 12;
const DOT_GAP = 6.5;
const DOT_SIZE = 2.4;
const TILT = 0.38;
const ROLL = 0.62;
// Where the car lands when the page reserves no room for it: the middle of the
// canvas. On a phone the canvas is smaller than the car needs, so it fills more of it.
const CAR_WIDE = { x: 0.42, y: 0.42, scale: 0.72 };
const CAR_NARROW = { x: 0.46, y: 0.42, scale: 0.95 };
// How much of the room the page gives it the car takes, and how much the
// perspective divide widens it, which the fit has to leave room for.
const CAR_FILL = 0.95;
const CAR_PERSPECTIVE = 1.05;
// Looking down on the car, the way you see it on a bench.
const CAR_TILT = 0.3;
const MORPH_SECONDS = 1.3;
// Each beat pushes the surface like a drum skin: a damped spring that rises softly,
// overshoots a little and settles, instead of jumping on the beat and dropping back.
const BOUNCE_STIFFNESS = 49; // (7 rad/s)^2
const BOUNCE_DAMPING = 7.7; // damping ratio 0.55
const BOUNCE_PUSH_S = 0.1; // the push eases in and out over this long
const BOUNCE_FORCE = 200; // peak push, for a bounce of about 0.9 per unit of strength
const PARAM_KEYS = Object.keys(idlePlanet) as (keyof PlanetParams)[];
const UNIFORMS = [
    "uViewport", "uCenter", "uRadius", "uDotSize", "uRotation", "uTime", "uFlow", "uSeed",
    "uRelief", "uFrequency", "uWarp", "uEnergy", "uKick", "uRippleOrigin", "uRippleStrength",
    "uBeatPhase", "uMorph", "uCarRotation", "uCarScale", "uFade", "uHighlight", "uHighlightMode", "uInk",
] as const;

export function Planet({ params, beat, boost, className }: PlanetProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const inputs = useRef({ params, beat, boost });
    const invalidate = useRef<() => void>(() => {});

    useEffect(() => {
        inputs.current = { params, beat, boost };
        invalidate.current();
    }, [params, beat, boost]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let cancelled = false;
        let cleanup = () => {};

        const init = () => {
            if (cancelled) return;
            const gl = canvas.getContext("webgl2", {
                alpha: true,
                antialias: false,
                premultipliedAlpha: true,
                powerPreference: "low-power",
                // Skip CPU software rasterizers (e.g. SwiftShader / no GPU) so the
                // background never stalls the main thread for seconds per frame.
                failIfMajorPerformanceCaveat: true,
            });
            if (!gl) return;

            const program = createProgram(gl);
            if (!program) return;
            gl.useProgram(program);
            gl.clearColor(0, 0, 0, 0);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            const uniform = Object.fromEntries(
                UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
            ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

            const vao = gl.createVertexArray();
            const buffer = gl.createBuffer();
            const targetBuffer = gl.createBuffer();
            const morphBuffer = gl.createBuffer();
            gl.bindVertexArray(vao);
            for (const [location, size, target] of [[0, 3, buffer], [1, 3, targetBuffer], [2, 2, morphBuffer]] as const) {
                gl.bindBuffer(gl.ARRAY_BUFFER, target);
                gl.enableVertexAttribArray(location);
                gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
            }
            let rows = 0;
            let dotCount = 0;
            let dots = new Float32Array(0);
            let carPoints: Float32Array | null = null;
            // How far the car reaches, to fit it into the room the page gives it.
            let carSpan = { radius: 1, height: 1 };
            // Where the canvas sits on screen, for turning that room into canvas pixels.
            let rect = new DOMRect();
            let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
            const current: PlanetParams = { ...inputs.current.params };
            // Beat position the planet runs on: it advances every frame and eases toward the
            // reported playhead, so a fresh sample from Spotify never makes the waves skip.
            const pulse = { position: null as number | null, phase: 0, beat: -1 };
            const bounce = { position: 0, velocity: 0, push: 0, pushAge: Infinity };
            // One ripple per beat, each from its own spot; the newest is first.
            const rippleOrigin = new Float32Array(RIPPLES * 3);
            const rippleStrength = new Float32Array(RIPPLES);
            let ink = readInk();
            let time = 0;
            let flow = 0;
            let spin = 0.8;
            let carSpin = 0.6;
            let carSpinVelocity = 0;
            let morph = 0;
            let morphTarget = 0;
            const highlight = new Float32Array([0, 0, 0, 1]);
            let highlightMirror = 0;
            let focus = 0;

            const draw = () => {
                const { width, height } = canvas;
                if (width === 0 || height === 0) return;
                const size = Math.min(width, height);
                const radius = size * RADIUS;
                const car = carPlacement(currentCarFrame(), size, dpr, radius, rect, carSpan);
                // The shape drifts from its corner to wherever the car goes as it becomes one.
                const centerX = size * CENTER_X + (car.x - size * CENTER_X) * morph;
                const centerY = size * CENTER_Y + (car.y - size * CENTER_Y) * morph;
                gl.viewport(0, 0, width, height);
                gl.clear(gl.COLOR_BUFFER_BIT);
                gl.uniform2f(uniform.uViewport, width, height);
                gl.uniform2f(uniform.uCenter, centerX, centerY);
                gl.uniform1f(uniform.uRadius, radius);
                gl.uniform1f(uniform.uDotSize, DOT_SIZE * dpr);
                gl.uniformMatrix3fv(uniform.uRotation, false, rotationMatrix(spin));
                gl.uniform1f(uniform.uTime, time);
                gl.uniform1f(uniform.uFlow, flow);
                gl.uniform1f(uniform.uSeed, current.seed);
                gl.uniform1f(uniform.uRelief, current.relief);
                gl.uniform1f(uniform.uFrequency, current.frequency);
                gl.uniform1f(uniform.uWarp, current.warp);
                gl.uniform1f(uniform.uEnergy, current.energy);
                gl.uniform1f(uniform.uKick, bounce.position);
                gl.uniform3fv(uniform.uRippleOrigin, rippleOrigin);
                gl.uniform1fv(uniform.uRippleStrength, rippleStrength);
                gl.uniform1f(uniform.uBeatPhase, pulse.phase);
                gl.uniform1f(uniform.uMorph, morph);
                gl.uniformMatrix3fv(uniform.uCarRotation, false, rotationMatrix(carSpin, CAR_TILT, 0));
                gl.uniform1f(uniform.uCarScale, car.scale);
                // The dissolve travels with the shape: out of the corner, into the car.
                gl.uniform4f(
                    uniform.uFade,
                    car.x * morph,
                    car.y * morph,
                    size * (FADE[0] + (CAR_FADE[0] - FADE[0]) * morph),
                    size * (FADE[1] + (CAR_FADE[1] - FADE[1]) * morph),
                );
                gl.uniform4fv(uniform.uHighlight, highlight);
                gl.uniform2f(uniform.uHighlightMode, focus, highlightMirror);
                gl.uniform3fv(uniform.uInk, ink);
                // The car earns more presence than the ambient planet; CSS fades the layer up.
                const shape = morph > 0.5 ? "car" : "planet";
                if (canvas.dataset.shape !== shape) canvas.dataset.shape = shape;
                gl.drawArrays(gl.POINTS, 0, dotCount);
            };

        const step = (dt: number, now: number) => {
            const { params: target, beat: clock, boost: extra } = inputs.current;
            // Ease every parameter toward the current song so planets morph instead of cutting.
            const k = 1 - Math.exp(-dt * 1.4);
            for (const key of PARAM_KEYS) current[key] += (target[key] - current[key]) * k;

            const reported = beatPosition(clock, now);
            const drift = reported === null || pulse.position === null ? Infinity : reported - pulse.position;
            if (Math.abs(drift) < 2) {
                pulse.position! += (dt * clock!.bpm) / 60 + drift * Math.min(1, dt * 1.5);
            } else {
                // Nothing playing, a new song or a seek: jump straight to the playhead.
                pulse.position = reported;
            }

            const beats = pulse.position;
            if (beats === null) {
                // The music stopped: let the last ripples die down instead of cutting them off.
                for (let i = 0; i < RIPPLES; i++) rippleStrength[i]! *= Math.exp(-dt * 2);
                pulse.beat = -1;
            } else {
                const index = Math.floor(beats);
                pulse.phase = beats - index;
                if (index !== pulse.beat) {
                    // Downbeats hit harder.
                    const accent = index % 4 === 0 ? 1 : 0.6;
                    const strength = Math.min(1, current.pulse * (1 + extra)) * accent;
                    bounce.push = strength;
                    bounce.pushAge = 0;
                    // Older ripples keep spreading from where they started while a new one begins.
                    rippleOrigin.copyWithin(3, 0, (RIPPLES - 1) * 3);
                    rippleStrength.copyWithin(1, 0, RIPPLES - 1);
                    visibleSpot(index + current.seed, rippleOrigin);
                    rippleStrength[0] = strength;
                    pulse.beat = index;
                }
            }

            // Small fixed steps keep the spring stable when a frame arrives late.
            const steps = Math.ceil(dt * 240);
            for (let i = 0; i < steps; i++) {
                const h = dt / steps;
                const push = bounce.pushAge < BOUNCE_PUSH_S
                    ? bounce.push * BOUNCE_FORCE * Math.sin((Math.PI * bounce.pushAge) / BOUNCE_PUSH_S)
                    : 0;
                bounce.pushAge += h;
                bounce.velocity += (push - BOUNCE_STIFFNESS * bounce.position - BOUNCE_DAMPING * bounce.velocity) * h;
                bounce.position += bounce.velocity * h;
            }

            time += dt * (0.4 + current.energy * 0.6);
            flow += dt * current.drift;
            spin += dt * current.spin;
            // A slow turntable, plus whatever the visitor flicked into it.
            carSpinVelocity += takeCarSpin();
            carSpin += dt * (0.14 + carSpinVelocity);
            carSpinVelocity *= Math.exp(-dt * 2.4);

            const part = currentHighlight();
            if (part) {
                highlight.set(part.anchor);
                highlight[3] = part.radius;
                highlightMirror = part.mirror ? 1 : 0;
            }
            focus += ((part ? 1 : 0) - focus) * (1 - Math.exp(-dt * 6));
            // Linear progress; each dot eases itself through its own slice of it.
            const step = dt / MORPH_SECONDS;
            morph = morphTarget > morph ? Math.min(morphTarget, morph + step) : Math.max(morphTarget, morph - step);
        };

        let frame = 0;
        let last = performance.now();
        const loop = (now: number) => {
            frame = requestAnimationFrame(loop);
            // Every frame while a beat or a morph is running; ~25 fps for the idle drift.
            if (now - last < (current.bpm > 0 || morph !== morphTarget ? 0 : 40)) return;
            step(Math.min((now - last) / 1000, 0.1), now);
            last = now;
            draw();
        };

        const isStatic = () => reducedMotion.matches || motionPaused();

        const start = () => {
            cancelAnimationFrame(frame);
            if (document.visibilityState === "hidden") return;
            if (isStatic()) {
                Object.assign(current, inputs.current.params);
                bounce.position = bounce.velocity = 0;
                bounce.pushAge = Infinity;
                rippleStrength.fill(0);
                morph = morphTarget;
                draw();
            } else {
                last = performance.now();
                frame = requestAnimationFrame(loop);
            }
        };

        invalidate.current = () => {
            if (isStatic()) start();
        };

        /**
         * Pairs every dot with a point on the car. There are more dots than car
         * points, so the extras are marked to fade out on the way; which dots those
         * are is shuffled, otherwise whole rows of the planet would vanish at once.
         */
        const uploadCarTargets = () => {
            const target = new Float32Array(dotCount * 3);
            const morphData = new Float32Array(dotCount * 2);
            const carCount = carPoints ? carPoints.length / 3 : 0;

            const order = new Uint32Array(dotCount);
            for (let i = 0; i < dotCount; i++) order[i] = i;
            let seed = 0x9e3779b9;
            for (let i = dotCount - 1; i > 0; i--) {
                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                const j = seed % (i + 1);
                [order[i], order[j]] = [order[j]!, order[i]!];
            }

            for (let slot = 0; slot < dotCount; slot++) {
                const dot = order[slot]!;
                if (carCount === 0) {
                    target.set(dots.subarray(dot * 3, dot * 3 + 3), dot * 3);
                } else {
                    const point = (slot % carCount) * 3;
                    target[dot * 3] = carPoints![point]!;
                    target[dot * 3 + 1] = carPoints![point + 1]!;
                    target[dot * 3 + 2] = carPoints![point + 2]!;
                }
                morphData[dot * 2] = slot < carCount ? 1 : 0;
                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                morphData[dot * 2 + 1] = (seed >>> 8) / 0xffffff;
            }

            gl.bindBuffer(gl.ARRAY_BUFFER, targetBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, target, gl.STATIC_DRAW);
            gl.bindBuffer(gl.ARRAY_BUFFER, morphBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, morphData, gl.STATIC_DRAW);
        };

        const readShape = () => {
            if (currentShape() === "planet") {
                morphTarget = 0;
                start();
                return;
            }
            if (carPoints) {
                morphTarget = 1;
                start();
                return;
            }
            void loadCar().then((points) => {
                carPoints = points;
                carSpan = measureCar(points);
                uploadCarTargets();
                morphTarget = currentShape() === "car" ? 1 : 0;
                start();
            }, () => {});
        };
        const unsubscribeShape = subscribeShape(readShape);

            const resize = () => {
                // Read layout once before mutating canvas dimensions so the browser never
                // forces a synchronous reflow between writes and reads.
                rect = canvas.getBoundingClientRect();
                const { width: cssWidth, height: cssHeight } = rect;
                if (cssWidth === 0 || cssHeight === 0) return;
                dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
                canvas.width = Math.round(cssWidth * dpr);
                canvas.height = Math.round(cssHeight * dpr);
                // Keep the dot spacing constant on screen: bigger planets get more rows.
                const radius = Math.min(cssWidth, cssHeight) * RADIUS;
                const nextRows = Math.max(40, Math.min(240, Math.round((Math.PI * radius) / ROW_GAP)));
                if (nextRows !== rows) {
                    rows = nextRows;
                    dots = sphereDots(rows, (2 * Math.PI * radius) / DOT_GAP);
                    dotCount = dots.length / 3;
                    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                    gl.bufferData(gl.ARRAY_BUFFER, dots, gl.STATIC_DRAW);
                    uploadCarTargets();
                }
                draw();
            };
            const resizeObserver = new ResizeObserver(resize);
            resizeObserver.observe(canvas);

            // Theme changes recolor the dots; the motion switch pauses or resumes the loop.
            const settingsObserver = new MutationObserver(() => {
                ink = readInk();
                start();
            });
            settingsObserver.observe(document.documentElement, { attributeFilter: ["class", "data-motion"] });

            reducedMotion.addEventListener("change", start);
            document.addEventListener("visibilitychange", start);
            const onContextLost = (event: Event) => {
                event.preventDefault();
                cancelAnimationFrame(frame);
            };
            canvas.addEventListener("webglcontextlost", onContextLost);

            readShape();
            start();

            cleanup = () => {
                cancelAnimationFrame(frame);
                invalidate.current = () => {};
                resizeObserver.disconnect();
                settingsObserver.disconnect();
                unsubscribeShape();
                reducedMotion.removeEventListener("change", start);
                document.removeEventListener("visibilitychange", start);
                canvas.removeEventListener("webglcontextlost", onContextLost);
                gl.deleteBuffer(buffer);
                gl.deleteBuffer(targetBuffer);
                gl.deleteBuffer(morphBuffer);
                gl.deleteVertexArray(vao);
                gl.deleteProgram(program);
            };
        };

        // Defer WebGL shader compile and initial sizing past first paint so hydration
        // and LCP complete without forced reflows or GPU startup stalls.
        const raf = requestAnimationFrame(init);

        return () => {
            cancelled = true;
            cancelAnimationFrame(raf);
            cleanup();
        };
    }, []);

    return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

/**
 * Puts the car where the page asked for it, in canvas pixels, scaled to fit the
 * room it was given. With no room on offer it sits in the canvas, which is how it
 * reaches a phone and any page that only borrows the car for a moment.
 */
function carPlacement(
    frame: CarFrame,
    size: number,
    dpr: number,
    radius: number,
    rect: DOMRect,
    span: { radius: number; height: number },
) {
    // A canvas wider than it is tall is the desktop band; a square one is a phone.
    const fallback = rect.width > rect.height ? CAR_WIDE : CAR_NARROW;
    if (!frame) return { x: size * fallback.x, y: size * fallback.y, scale: fallback.scale };
    const fit = Math.min(frame.width / span.radius, frame.height / span.height) * dpr;
    return {
        x: (frame.x + frame.width / 2 - rect.left) * dpr,
        y: (rect.bottom - frame.y - frame.height / 2) * dpr,
        scale: (fit * CAR_FILL) / (2 * CAR_PERSPECTIVE * radius),
    };
}

/**
 * How far the car reaches: across its long axis, which is what you see of it
 * broadside, and up once the circle it sweeps as it turns is tilted into view.
 */
function measureCar(points: Float32Array) {
    let across = 0;
    let sweep = 0;
    let tall = 0;
    for (let i = 0; i < points.length; i += 3) {
        across = Math.max(across, Math.abs(points[i]!));
        sweep = Math.max(sweep, Math.hypot(points[i]!, points[i + 2]!));
        tall = Math.max(tall, Math.abs(points[i + 1]!));
    }
    return { radius: across, height: tall * Math.cos(CAR_TILT) + sweep * Math.abs(Math.sin(CAR_TILT)) };
}

/** Rows of latitude on a unit sphere, each ring holding dots in proportion to its length. */
function sphereDots(rows: number, equatorDots: number) {
    const points: number[] = [];
    for (let row = 0; row < rows; row++) {
        const latitude = ((row + 0.5) / rows - 0.5) * Math.PI;
        const ring = Math.cos(latitude);
        const count = Math.max(3, Math.round(equatorDots * ring));
        // Stagger alternate rows so the dots do not line up into columns.
        const offset = (row % 2) * 0.5;
        for (let i = 0; i < count; i++) {
            const longitude = ((i + offset) / count) * Math.PI * 2;
            points.push(ring * Math.cos(longitude), Math.sin(latitude), ring * Math.sin(longitude));
        }
    }
    return new Float32Array(points);
}

/** Song position in beats, or null when nothing is playing. */
function beatPosition(clock: BeatClock | null, now: number) {
    if (!clock?.playing || clock.bpm <= 0) return null;
    const positionMs = clock.positionMs + (now - clock.at);
    return Math.max(0, positionMs) / (60_000 / clock.bpm);
}

/** A pseudo-random direction on the part of the planet that is on screen. */
function visibleSpot(key: number, out: Float32Array) {
    const random = (salt: number) => fract(Math.sin(key * 12.9898 + salt * 78.233) * 43758.5453);
    let x = random(1) * 0.8;
    let y = random(2) * 0.8;
    // Stay clear of the rim, where a ring would be squeezed out of sight.
    const reach = Math.hypot(x, y);
    if (reach > 0.85) {
        x *= 0.85 / reach;
        y *= 0.85 / reach;
    }
    out[0] = x;
    out[1] = y;
    out[2] = Math.sqrt(1 - x * x - y * y);
}

function fract(value: number) {
    return value - Math.floor(value);
}

/** Column-major Rz(roll) * Rx(tilt) * Ry(spin): the axis leans, the shape turns on it. */
function rotationMatrix(spin: number, tilt = TILT, roll = ROLL) {
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const rz = [cr, sr, 0, -sr, cr, 0, 0, 0, 1];
    const rx = [1, 0, 0, 0, ct, st, 0, -st, ct];
    const ry = [cs, 0, -ss, 0, 1, 0, ss, 0, cs];
    return new Float32Array(multiply(multiply(rz, rx), ry));
}

function multiply(a: number[], b: number[]) {
    const out = new Array<number>(9);
    for (let col = 0; col < 3; col++) {
        for (let row = 0; row < 3; row++) {
            out[col * 3 + row] =
                a[row]! * b[col * 3]! + a[3 + row]! * b[col * 3 + 1]! + a[6 + row]! * b[col * 3 + 2]!;
        }
    }
    return out;
}

function readInk(): [number, number, number] {
    // Matches --ink in app.css (#f2f2f2 dark / #0a0a0a light) without triggering getComputedStyle.
    return document.documentElement.classList.contains("dark")
        ? [242 / 255, 242 / 255, 242 / 255]
        : [10 / 255, 10 / 255, 10 / 255];
}

function createProgram(gl: WebGL2RenderingContext) {
    const compile = (type: number, source: string) => {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error(gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    };

    const vertex = compile(gl.VERTEX_SHADER, vertexShader);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentShader);
    if (!vertex || !fragment) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(program));
        return null;
    }
    return program;
}
