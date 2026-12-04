import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { run, series } from "~/data/telemetry";
import { motionPaused, subscribeToMotionSetting } from "~/lib/theme";

const WIDTH = 1000;
const HEIGHT = 260;
/** How long the playhead takes to cross the chart, drawing on one pass, wiping on the next. */
const SWEEP_SECONDS = 22;

type Channel = { key: "volts" | "amps" | "celsius"; label: string; unit: string; decimals: number };

const channels: Channel[] = [
    { key: "volts", label: "pack", unit: "V", decimals: 2 },
    { key: "amps", label: "current", unit: "A", decimals: 1 },
    { key: "celsius", label: "hottest cell", unit: "°C", decimals: 1 },
];

/** Maps a channel onto the chart, with its own scale so all three fit. */
function path(values: readonly number[]) {
    const top = Math.max(...values);
    const bottom = Math.min(...values);
    const span = top - bottom || 1;
    return {
        top,
        bottom,
        d: values
            .map((value, index) => {
                const x = (index / (values.length - 1)) * WIDTH;
                const y = HEIGHT - ((value - bottom) / span) * (HEIGHT - 16) - 8;
                return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
            })
            .join(""),
    };
}

const traces = channels.map((channel) => ({ ...channel, ...path(series[channel.key]) }));
const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * A recorded discharge, replaying itself for as long as it is on screen: the
 * curves draw themselves while the readouts count along, the way the bench showed
 * them while the run was happening, and then the playhead crosses back and wipes
 * them for the next pass.
 */
export function RunReplay() {
    const frame = useRef<HTMLDivElement>(null);
    const clip = useRef<SVGRectElement>(null);
    const head = useRef<SVGLineElement>(null);
    const readouts = useRef<(HTMLSpanElement | null)[]>([]);
    const elapsed = useRef<HTMLSpanElement>(null);
    const cycle = useRef(0);
    const inView = useInView(frame, { margin: "0px 0px -15% 0px" });
    const reduceMotion = useReducedMotion();
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        setPaused(motionPaused());
        return subscribeToMotionSetting(() => setPaused(motionPaused()));
    }, []);

    // Painting every frame through React would re-render the whole page; the
    // playhead and the numbers are written straight to the DOM instead.
    const paint = (phase: number) => {
        cycle.current = phase;
        // Under 1 the playhead draws the run in, over it the playhead wipes it away.
        // Either way it travels left to right, so the loop never snaps back.
        const drawing = phase <= 1;
        const at = drawing ? phase : phase - 1;
        const x = at * WIDTH;
        const index = Math.min(series.seconds.length - 1, Math.round(at * (series.seconds.length - 1)));
        clip.current?.setAttribute("x", drawing ? "0" : String(x));
        clip.current?.setAttribute("width", String(drawing ? x : WIDTH - x));
        head.current?.setAttribute("x1", String(x));
        head.current?.setAttribute("x2", String(x));
        for (const [i, channel] of channels.entries()) {
            const readout = readouts.current[i];
            if (readout) readout.textContent = series[channel.key][index]!.toFixed(channel.decimals);
        }
        if (elapsed.current) elapsed.current.textContent = minutes(series.seconds[index]!);
    };

    useEffect(() => {
        // Nobody asked for a chart that moves: show the whole run at once instead.
        if (reduceMotion || paused) {
            paint(1);
            return;
        }
        if (!inView) return;
        let request = 0;
        let last = performance.now();
        const step = (now: number) => {
            paint((cycle.current + (now - last) / (SWEEP_SECONDS * 1000)) % 2);
            last = now;
            request = requestAnimationFrame(step);
        };
        request = requestAnimationFrame(step);
        return () => cancelAnimationFrame(request);
    }, [inView, paused, reduceMotion]);

    return (
        <div ref={frame}>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-sm sm:flex sm:flex-wrap sm:gap-x-8">
                {channels.map((channel, index) => (
                    <div key={channel.key}>
                        <dt className="text-xs text-muted">{channel.label}</dt>
                        <dd className="tabular-nums">
                            <span ref={(node) => { readouts.current[index] = node; }}>
                                {series[channel.key][0]!.toFixed(channel.decimals)}
                            </span>
                            <span className="text-muted"> {channel.unit}</span>
                        </dd>
                    </div>
                ))}
                <div>
                    <dt className="text-xs text-muted">elapsed</dt>
                    <dd className="tabular-nums">
                        <span ref={elapsed}>0:00</span>
                        <span className="text-muted"> / {minutes(run.seconds)}</span>
                    </dd>
                </div>
            </dl>

            <figure className="mt-6">
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={`Pack voltage falling from ${run.startVolts} to ${run.endVolts} volts over ${minutes(run.seconds)}, with current and cell temperature alongside.`}
                    className="h-56 w-full border-y border-line md:h-72"
                >
                    <defs>
                        <clipPath id="run-progress">
                            <rect ref={clip} x="0" y="0" width="0" height={HEIGHT} />
                        </clipPath>
                    </defs>
                    {/* The whole run sits faint underneath; the played part draws over it. */}
                    {traces.map((trace) => (
                        <path
                            key={`ghost-${trace.key}`}
                            d={trace.d}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={trace.key === "volts" ? 2 : 1}
                            vectorEffect="non-scaling-stroke"
                            className="text-line"
                        />
                    ))}
                    <g clipPath="url(#run-progress)">
                        {traces.map((trace) => (
                            <path
                                key={trace.key}
                                d={trace.d}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={trace.key === "volts" ? 2 : 1}
                                strokeDasharray={trace.key === "celsius" ? "4 4" : undefined}
                                vectorEffect="non-scaling-stroke"
                                className={trace.key === "volts" ? "text-ink" : "text-muted"}
                            />
                        ))}
                    </g>
                    <line ref={head} x1="0" x2="0" y1="0" y2={HEIGHT} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" className="text-ink" />
                </svg>
                <figcaption className="mt-3 flex flex-wrap justify-between gap-x-8 gap-y-1 font-mono text-xs text-muted">
                    <span>
                        pack <span className="text-ink">—</span> · current <span className="text-ink">—</span> · cell temperature{" "}
                        <span className="text-ink">- -</span>
                    </span>
                    <span>
                        {run.samples.toLocaleString("en-US")} samples at 1 Hz · {run.ampHours} Ah · {run.wattHours} Wh
                    </span>
                </figcaption>
            </figure>
        </div>
    );
}
