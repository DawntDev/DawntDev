import { m, type Variants } from "motion/react";
import { PiArrowRight, PiArrowUpRight } from "react-icons/pi";
import { Link } from "react-router";
import { JsonLd } from "~/components/json-ld";
import { useEntrance } from "~/components/page-transition";
import { trajectory, type Milestone } from "~/data/trajectory";
import { easeOut, rise } from "~/lib/motion";
import { trajectoryPageSchema } from "~/lib/schema";
import { pageMeta, type RouteHandle } from "~/lib/site";
import type { Route } from "./+types/trajectory";

export const handle: RouteHandle = { command: "python trajectory.py" };

export const meta: Route.MetaFunction = (args) =>
    pageMeta("Trajectory", "From self-taught Python scripts in 2022 to backend systems, Formula SAE telemetry and community work at MexicoDev.", args);

// Each year draws its stretch of the timeline, then its milestones rise in.
const chapter: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
};

const line: Variants = {
    hidden: { transform: "scaleY(0)" },
    show: { transform: "scaleY(1)", transition: { duration: 0.4, ease: easeOut } },
};

export default function Trajectory() {
    const entrance = useEntrance();

    return (
        <div>
            <JsonLd build={trajectoryPageSchema} />
            <m.header variants={rise}>
                <h1 className="text-2xl font-light tracking-tight sm:text-3xl md:text-4xl">Trajectory</h1>
                <p className="mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-muted sm:mt-3 sm:text-base">
                    Where I am and how I got here, newest first.
                </p>
            </m.header>

            <ol className="mt-10 space-y-10 md:mt-12 md:space-y-14">
                {trajectory.map((item) => (
                    <m.li
                        key={item.year}
                        variants={chapter}
                        initial={entrance ? "hidden" : false}
                        whileInView="show"
                        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                        className="grid gap-3 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-4"
                    >
                        <m.h2 variants={rise} className="font-mono text-xs text-muted tabular-nums sm:pt-1 sm:text-sm">
                            {typeof item.year === "number" ? <time dateTime={String(item.year)}>{item.year}</time> : item.year}
                        </m.h2>
                        <div className="relative max-w-[62ch] pl-5 sm:pl-6">
                            <m.span variants={line} aria-hidden="true" className="absolute inset-y-0 left-0 w-px origin-top bg-line" />
                            <ul className="space-y-6 sm:space-y-7">
                                {item.milestones.map((milestone) => (
                                    <m.li key={milestone.title} variants={rise}>
                                        <p className="font-mono text-xs text-muted">[{milestone.kind}]</p>
                                        <h3 className="mt-1 text-base font-normal sm:text-lg">
                                            <MilestoneTitle milestone={milestone} />
                                        </h3>
                                        <p className="mt-1.5 text-[15px] leading-relaxed text-muted sm:mt-1 sm:text-base">{milestone.detail}</p>
                                    </m.li>
                                ))}
                            </ul>
                        </div>
                    </m.li>
                ))}
            </ol>
        </div>
    );
}

/** A milestone with somewhere to go says so: out to a site, or on to its own page. */
function MilestoneTitle({ milestone }: { milestone: Milestone }) {
    if (!milestone.href) return <>{milestone.title}</>;
    if (milestone.href.startsWith("http")) {
        return (
            <a href={milestone.href} target="_blank" rel="noreferrer" className="group inline-flex items-baseline gap-1.5 hover:underline">
                {milestone.title}
                <PiArrowUpRight aria-hidden className="size-[0.6em] shrink-0 self-center transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
        );
    }
    return (
        <Link to={milestone.href} prefetch="intent" className="group inline-flex items-baseline gap-1.5 hover:underline">
            {milestone.title}
            <PiArrowRight aria-hidden className="size-[0.6em] shrink-0 self-center transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
        </Link>
    );
}
