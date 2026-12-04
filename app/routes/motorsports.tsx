import { m } from "motion/react";
import { useEffect, useRef } from "react";
import { PiArrowUpRight } from "react-icons/pi";
import { JsonLd } from "~/components/json-ld";
import { RunReplay } from "~/components/motorsports/run-replay";
import { CarStage, Subsystems } from "~/components/motorsports/subsystems";
import { benches, cronos, log } from "~/data/motorsports";
import { run } from "~/data/telemetry";
import { rise, stagger } from "~/lib/motion";
import { breadcrumbs, pageUrl, personId, websiteId } from "~/lib/schema";
import { pageMeta, shareCard, type RouteHandle } from "~/lib/site";
import type { Route } from "./+types/motorsports";

export const handle: RouteHandle = { command: "python replay.py ./run.csv" };

export const meta: Route.MetaFunction = (args) =>
    pageMeta(
        "UNAM Motorsports",
        "Data acquisition for UNAM's Formula SAE car: ESP32 sensor benches, a recorded 34-minute battery discharge run, and CRONOS, the team's campaign platform.",
        args,
        { type: "article" },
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

function motorsportsPageSchema(origin: string) {
    const newest = log[0]?.date;
    const oldest = log[log.length - 1]?.date;
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "TechArticle",
                url: pageUrl(origin, "/motorsports"),
                headline: "UNAM Motorsports Data Acquisition & CRONOS Platform",
                description:
                    "Data acquisition for UNAM's Formula SAE car: ESP32 sensor benches, a recorded 34-minute battery pack discharge run, and CRONOS, an event-driven microservices platform with pgvector and Claude.",
                image: origin ? origin + shareCard.path : undefined,
                author: { "@id": personId(origin) },
                publisher: { "@id": personId(origin) },
                isPartOf: { "@id": websiteId(origin) },
                inLanguage: "en",
                datePublished: oldest,
                dateModified: newest,
                keywords: [
                    "UNAM Motorsports",
                    "Formula SAE",
                    "Data Acquisition",
                    "DAQ",
                    "CRONOS",
                    "FastAPI",
                    "Redis Streams",
                    "pgvector",
                    "ESP32",
                    "CAN bus",
                    ...cronos.services.map((service) => service.name),
                    ...benches.map((bench) => bench.name),
                ].join(", "),
            },
            breadcrumbs(origin, [
                { name: "Home", path: "/" },
                { name: "Trajectory", path: "/trajectory" },
                { name: "UNAM Motorsports", path: "/motorsports" },
            ]),
        ],
    };
}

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
            <JsonLd build={motorsportsPageSchema} />
            <CarStage text={hero} />

            <m.header ref={hero} variants={rise} className="lg:ml-auto lg:max-w-[38rem]">
                <p className="font-mono text-xs text-muted">~/trajectory/motorsports</p>
                <h1 className="mt-2.5 text-2xl font-light tracking-tight sm:mt-3 sm:text-3xl md:text-4xl">UNAM Motorsports</h1>
                <p className="mt-3.5 max-w-[58ch] text-base leading-[1.7] text-pretty sm:mt-4 md:text-lg md:leading-relaxed">
                    UNAM’s Formula SAE team builds a car every season. I lead data acquisition: the benches that
                    measure each subsystem, and the platform the team plans and logs its test campaigns on.
                </p>
                <p className="mt-3.5 max-w-[58ch] text-[15px] leading-relaxed text-muted sm:mt-4 sm:text-base">
                    The car in the background is the 2027 chassis, drawn from the team’s own model. Pick a subsystem to
                    see where its sensors go.
                    <span className="hidden lg:inline"> Drag the car to turn it.</span>
                </p>
            </m.header>

            <m.section ref={stage} variants={rise} aria-label="Subsystems" className="mt-10 sm:mt-12 lg:ml-auto lg:max-w-[38rem]">
                <Subsystems />
            </m.section>

            <m.section variants={rise} aria-labelledby="run" className="mt-16 md:mt-24">
                <h2 id="run" className="font-mono text-xs text-muted sm:text-sm">./run.csv</h2>
                <p className="mt-3.5 max-w-[62ch] text-base leading-[1.7] text-pretty sm:mt-4 md:text-lg md:leading-relaxed">
                    A pack under load for {Math.round(run.seconds / 60)} minutes, logged a sample a second. Voltage
                    falls from {run.startVolts} V to {run.endVolts} V, the cells climb to {run.peakCelsius} °C, and one
                    thermocouple drops out along the way: {run.faultyReadings} readings land far outside anything a cell
                    reaches, so they never count as the hottest one. Validation is most of the work.
                </p>
                <div className="mt-8 md:mt-10">
                    <RunReplay />
                </div>
            </m.section>

            <m.section variants={rise} aria-labelledby="cronos" className="mt-16 md:mt-24">
                <h2 id="cronos" className="font-mono text-xs text-muted sm:text-sm">cronos/</h2>
                <p className="mt-3.5 max-w-[62ch] text-base leading-[1.7] text-pretty sm:mt-4 md:text-lg md:leading-relaxed">
                    The platform the team runs its test campaigns on, in production since August. Claude drafts a
                    campaign as tasks on the team’s agenda; the deliverables come back, get filed into a library that
                    searches by meaning, and the campaign log writes itself from them.
                </p>

                <pre
                    aria-hidden="true"
                    className="mt-6 overflow-x-auto border border-line p-3.5 font-mono text-[10px] leading-relaxed text-muted sm:mt-8 sm:p-5 sm:text-xs"
                >
                    {architecture}
                </pre>

                <dl className="mt-7 divide-y divide-line border-y border-line sm:mt-8 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-8 sm:gap-y-4 sm:divide-y-0 sm:border-y-0">
                    {cronos.services.map((service) => (
                        <div key={service.name} className="grid gap-1 py-3.5 sm:contents">
                            <dt className="font-mono text-xs sm:text-sm">{service.name}</dt>
                            <dd className="max-w-[58ch] text-[15px] leading-relaxed text-muted sm:text-base">{service.note}</dd>
                        </div>
                    ))}
                </dl>

                <m.ul variants={stagger} className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 sm:mt-10 sm:grid-cols-4">
                    {cronos.facts.map((fact) => (
                        <m.li key={fact.label} variants={rise}>
                            <p className="font-mono text-2xl font-light tabular-nums sm:text-3xl">{fact.value}</p>
                            <p className="mt-1 font-mono text-xs text-muted">{fact.label}</p>
                        </m.li>
                    ))}
                </m.ul>

                <ul className="mt-8 grid gap-7 sm:mt-10 sm:gap-8 lg:grid-cols-3">
                    {cronos.decisions.map((decision) => (
                        <li key={decision.title}>
                            <h3 className="text-base font-normal sm:text-lg">{decision.title}</h3>
                            <p className="mt-1.5 text-[15px] leading-relaxed text-muted sm:mt-2 sm:text-base">{decision.body}</p>
                        </li>
                    ))}
                </ul>
            </m.section>

            <m.section variants={rise} aria-labelledby="benches" className="mt-16 md:mt-24">
                <h2 id="benches" className="font-mono text-xs text-muted sm:text-sm">benches/</h2>
                <ul className="mt-5 grid gap-8 sm:mt-6 sm:gap-10 lg:grid-cols-2">
                    {benches.map((bench) => (
                        <li key={bench.id}>
                            <h3 className="text-lg sm:text-xl">
                                <a href={bench.href} target="_blank" rel="noreferrer" className="group inline-flex items-baseline gap-1.5 hover:underline">
                                    {bench.name}
                                    <PiArrowUpRight aria-hidden className="size-[0.6em] shrink-0 self-center transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </a>
                            </h3>
                            <p className="mt-1 font-mono text-xs text-muted">{bench.hardware}</p>
                            <p className="mt-2.5 max-w-[52ch] text-[15px] leading-relaxed text-muted sm:mt-3 sm:text-base">{bench.body}</p>
                        </li>
                    ))}
                </ul>
            </m.section>

            <m.section variants={rise} aria-labelledby="season" className="mt-16 md:mt-24">
                <h2 id="season" className="font-mono text-xs text-muted sm:text-sm">git log</h2>
                <ol className="mt-5 max-w-[62ch] space-y-6 border-l border-line pl-5 sm:mt-6 sm:pl-6">
                    {log.map((entry) => (
                        <li key={entry.date}>
                            <p className="font-mono text-xs text-muted tabular-nums">
                                <time dateTime={entry.date}>{entry.date}</time>
                            </p>
                            <h3 className="mt-1 text-base font-normal sm:text-lg">{entry.title}</h3>
                            <p className="mt-1.5 text-[15px] leading-relaxed text-muted sm:mt-1 sm:text-base">{entry.body}</p>
                        </li>
                    ))}
                </ol>
            </m.section>
        </div>
    );
}
