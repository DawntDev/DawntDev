import { m } from "motion/react";
import { useEffect, useRef } from "react";
import { PiArrowUpRight } from "react-icons/pi";
import { RunReplay } from "~/components/motorsports/run-replay";
import { CarStage, Subsystems } from "~/components/motorsports/subsystems";
import { benches, cronos, log } from "~/data/motorsports";
import { run } from "~/data/telemetry";
import { rise, stagger } from "~/lib/motion";
import { pageMeta, type RouteHandle } from "~/lib/site";
import type { Route } from "./+types/motorsports";

export const handle: RouteHandle = { command: "python replay.py ./run.csv" };

export const meta: Route.MetaFunction = (args) =>
    pageMeta(
        "UNAM Motorsports",
        "Data acquisition for UNAM's Formula SAE car: the benches that test each subsystem, a recorded discharge run, and CRONOS, the platform the team runs its campaigns on.",
        args,
    );

// The README's diagram, trimmed to what fits a phone in one line of monospace.
const architecture = `browser
   │  session cookie only
   ▼
frontend ──► identity ──┐
             agenda     ├──► redis streams ──► notifier ──► mail
             biblioteca │                      indexador
             pruebas ───┘                          │
                │                                  ▼
             claude                          pgvector`;

export default function Motorsports() {
    const stage = useRef<HTMLElement>(null);
    const hero = useRef<HTMLElement>(null);

    // The car owns the top of the page; further down it steps back so the text reads.
    useEffect(() => {
        const node = stage.current;
        if (!node) return;
        const root = document.documentElement;
        const observer = new IntersectionObserver(
            ([entry]) => {
                root.dataset.stage = entry?.isIntersecting ? "hero" : "quiet";
            },
            { threshold: 0.15 },
        );
        observer.observe(node);
        return () => {
            observer.disconnect();
            delete root.dataset.stage;
        };
    }, []);

    // Empty space on this page turns the car; see CarStage.
    return (
        <div className="car-space lg:cursor-grab">
            <CarStage text={hero} />

            <m.header ref={hero} variants={rise} className="lg:ml-auto lg:max-w-[38rem]">
                <p className="font-mono text-xs text-muted">~/trajectory/motorsports</p>
                <h1 className="mt-3 text-3xl font-light tracking-tight md:text-4xl">UNAM Motorsports</h1>
                <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-pretty">
                    UNAM’s Formula SAE team builds a car every season. I lead data acquisition: the benches that
                    measure each subsystem, and the platform the team plans and logs its test campaigns on.
                </p>
                <p className="mt-4 max-w-[58ch] leading-relaxed text-muted">
                    The car in the background is the 2027 chassis, drawn from the team’s own model. Pick a subsystem to
                    see where its sensors go.
                    <span className="hidden lg:inline"> Drag the car to turn it.</span>
                </p>
            </m.header>

            <m.section ref={stage} variants={rise} aria-label="Subsystems" className="mt-12 lg:ml-auto lg:max-w-[38rem]">
                <Subsystems />
            </m.section>

            <m.section variants={rise} aria-labelledby="run" className="mt-24">
                <h2 id="run" className="font-mono text-sm text-muted">./run.csv</h2>
                <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-pretty">
                    A pack under load for {Math.round(run.seconds / 60)} minutes, logged a sample a second. Voltage
                    falls from {run.startVolts} V to {run.endVolts} V, the cells climb to {run.peakCelsius} °C, and one
                    thermocouple drops out along the way: {run.faultyReadings} readings land far outside anything a cell
                    reaches, so they never count as the hottest one. Validation is most of the work.
                </p>
                <div className="mt-10">
                    <RunReplay />
                </div>
            </m.section>

            <m.section variants={rise} aria-labelledby="cronos" className="mt-24">
                <h2 id="cronos" className="font-mono text-sm text-muted">cronos/</h2>
                <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-pretty">
                    The platform the team runs its test campaigns on, in production since August. Claude drafts a
                    campaign as tasks on the team’s agenda; the deliverables come back, get filed into a library that
                    searches by meaning, and the campaign log writes itself from them.
                </p>

                <pre
                    aria-hidden="true"
                    className="mt-8 overflow-x-auto border border-line p-5 font-mono text-xs leading-relaxed text-muted"
                >
                    {architecture}
                </pre>

                <dl className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
                    {cronos.services.map((service) => (
                        <div key={service.name} className="contents">
                            <dt className="font-mono text-sm">{service.name}</dt>
                            <dd className="max-w-[58ch] leading-relaxed text-muted">{service.note}</dd>
                        </div>
                    ))}
                </dl>

                <m.ul variants={stagger} className="mt-10 grid gap-6 border-y border-line py-6 sm:grid-cols-4">
                    {cronos.facts.map((fact) => (
                        <m.li key={fact.label} variants={rise}>
                            <p className="font-mono text-3xl font-light tabular-nums">{fact.value}</p>
                            <p className="mt-1 font-mono text-xs text-muted">{fact.label}</p>
                        </m.li>
                    ))}
                </m.ul>

                <ul className="mt-10 grid gap-8 lg:grid-cols-3">
                    {cronos.decisions.map((decision) => (
                        <li key={decision.title}>
                            <h3 className="text-lg">{decision.title}</h3>
                            <p className="mt-2 leading-relaxed text-muted">{decision.body}</p>
                        </li>
                    ))}
                </ul>
            </m.section>

            <m.section variants={rise} aria-labelledby="benches" className="mt-24">
                <h2 id="benches" className="font-mono text-sm text-muted">benches/</h2>
                <ul className="mt-6 grid gap-10 lg:grid-cols-2">
                    {benches.map((bench) => (
                        <li key={bench.id}>
                            <h3 className="text-xl">
                                <a href={bench.href} target="_blank" rel="noreferrer" className="group inline-flex items-baseline gap-1.5 hover:underline">
                                    {bench.name}
                                    <PiArrowUpRight aria-hidden className="size-[0.6em] shrink-0 self-center transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </a>
                            </h3>
                            <p className="mt-1 font-mono text-xs text-muted">{bench.hardware}</p>
                            <p className="mt-3 max-w-[52ch] leading-relaxed text-muted">{bench.body}</p>
                        </li>
                    ))}
                </ul>
            </m.section>

            <m.section variants={rise} aria-labelledby="season" className="mt-24">
                <h2 id="season" className="font-mono text-sm text-muted">git log</h2>
                <ol className="mt-6 max-w-[62ch] space-y-6 border-l border-line pl-6">
                    {log.map((entry) => (
                        <li key={entry.date}>
                            <p className="font-mono text-xs text-muted tabular-nums">{entry.date}</p>
                            <h3 className="mt-1 text-lg">{entry.title}</h3>
                            <p className="mt-1 leading-relaxed text-muted">{entry.body}</p>
                        </li>
                    ))}
                </ol>
            </m.section>
        </div>
    );
}
