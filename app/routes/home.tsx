import { m } from "motion/react";
import type { IconType } from "react-icons";
import { PiArrowRight, PiGithubLogo, PiInstagramLogo, PiLinkedinLogo, PiSpotifyLogo } from "react-icons/pi";
import { Link } from "react-router";
import { MdHeading } from "~/components/md-heading";
import { easeOut, rise, stagger } from "~/lib/motion";
import { pageMeta, profile, socials, type RouteHandle, type SocialId } from "~/lib/site";
import type { Route } from "./+types/home";

export const handle: RouteHandle = { command: "cat ./about-me.md" };

export const meta: Route.MetaFunction = (args) =>
    pageMeta(
        profile.name,
        "Juan Manuel (Dawnt), software developer from Mexico studying at UNAM. Python, TypeScript, LLM agents and data acquisition for Formula SAE.",
        args,
    );

const socialIcons: Partial<Record<SocialId, IconType>> = {
    github: PiGithubLogo,
    linkedin: PiLinkedinLogo,
    instagram: PiInstagramLogo,
    spotify: PiSpotifyLogo,
};

const craft = [
    {
        area: "backend",
        body:
            "Python and FastAPI: REST APIs, PostgreSQL through SQLAlchemy, services that talk over events instead of calling each other, and scrapers that keep a catalog current. Docker on Linux, on a homelab I run myself.",
    },
    {
        area: "agents",
        body:
            "LLM pipelines that have to return something a program can use: LangGraph graphs, Pydantic schemas, retrieval over documents and code, and the price of a job quoted before it runs.",
    },
    {
        area: "embedded",
        body:
            "ESP32 firmware in C++ for the sensors on a Formula SAE car, over CAN, I²C and UART, calibrated so that a number on a screen means volts or degrees.",
    },
    {
        area: "interfaces",
        body:
            "TypeScript, React Router and Tailwind for the tools that read all of that back: the dashboards my team plans testing on, and this site.",
    },
];

const involvements = [
    {
        name: "MexicoDev",
        logo: "/img/mexicodev.webp",
        href: "https://discord.gg/mexicodev",
        body: "A Mexican developer community where I help people with programming questions and contribute to its open-source projects.",
    },
    {
        name: "UNAM Motorsports",
        logo: "/img/motorsports.webp",
        href: "/motorsports",
        body: "UNAM’s Formula SAE team. I lead data acquisition: CRONOS, the platform we run test campaigns on, and the ESP32 benches that test the car’s subsystems.",
    },
];

export default function Home() {
    return (
        <article className="max-w-[68ch]">
            <m.div variants={rise}>
                <MdHeading>Who am I?</MdHeading>
            </m.div>
            <m.p variants={rise} className="mt-5 text-lg leading-relaxed text-pretty">
                Hi, I’m <strong className="font-semibold">Juan Manuel</strong>, also known as{" "}
                <strong className="font-semibold">{profile.handle}</strong> online. I’m a software developer from Mexico,
                studying at <abbr title="Universidad Nacional Autónoma de México">UNAM</abbr>. I like solving problems and
                puzzles, especially the ones that end in code, and I try to help others whenever I can. As part of a
                developer community, I help young people get into programming and work through their first questions.
            </m.p>

            <m.ul variants={stagger} className="mt-6 flex items-center gap-2" aria-label="Profiles">
                {socials.map(({ id, label, href }) => {
                    const Icon = socialIcons[id];
                    return Icon ? (
                        <m.li key={id} variants={rise}>
                            <m.a
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={label}
                                whileHover={{ transform: "translateY(-2px)" }}
                                whileTap={{ transform: "scale(0.94)" }}
                                transition={{ duration: 0.15, ease: easeOut }}
                                className="-m-1 flex size-10 items-center justify-center"
                            >
                                <Icon aria-hidden className="size-7" />
                            </m.a>
                        </m.li>
                    ) : null;
                })}
            </m.ul>

            <m.div variants={rise}>
                <MdHeading className="mt-16">What I build</MdHeading>
            </m.div>
            <m.dl variants={stagger} className="mt-6 divide-y divide-line border-y border-line">
                {craft.map((item) => (
                    <m.div key={item.area} variants={rise} className="grid gap-1 py-4 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-6">
                        <dt className="font-mono text-sm text-muted">{item.area}</dt>
                        <dd className="leading-relaxed text-pretty">{item.body}</dd>
                    </m.div>
                ))}
            </m.dl>

            <m.div variants={rise}>
                <MdHeading className="mt-16">Right now</MdHeading>
            </m.div>
            <m.ul variants={stagger} className="mt-6 grid gap-8 sm:grid-cols-2">
                {involvements.map((item) => {
                    const external = item.href.startsWith("http");
                    return (
                        <m.li key={item.name} variants={rise} className="flex gap-4">
                            <span
                                aria-hidden="true"
                                className="mt-1 size-9 shrink-0 ink-mask"
                                style={{ "--mask": `url(${item.logo})` } as React.CSSProperties}
                            />
                            <div>
                                <h3 className="text-lg">
                                    {external ? (
                                        <a href={item.href} target="_blank" rel="noreferrer" className="hover:underline">
                                            {item.name}
                                        </a>
                                    ) : (
                                        <Link to={item.href} className="hover:underline">{item.name}</Link>
                                    )}
                                </h3>
                                <p className="mt-1 leading-relaxed text-muted">{item.body}</p>
                            </div>
                        </m.li>
                    );
                })}
            </m.ul>

            <m.p variants={rise} className="mt-16 flex flex-wrap gap-x-8 gap-y-3 font-mono text-sm">
                <Link to="/trajectory" className="group inline-flex items-center gap-1 underline-offset-4 hover:underline">
                    How I got here
                    <PiArrowRight aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </Link>
                <Link to="/contact" className="group inline-flex items-center gap-1 underline-offset-4 hover:underline">
                    Write to me
                    <PiArrowRight aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </Link>
            </m.p>
        </article>
    );
}
