import { AnimatePresence, m } from "motion/react";
import { useState, type FocusEvent, type PointerEvent } from "react";
import { PiArrowRight, PiArrowUpRight, PiCaretRight } from "react-icons/pi";
import { Link } from "react-router";
import { Collapse, collapseItem } from "~/components/collapse";
import type { Project } from "~/data/projects";
import { techs, type TechId } from "~/data/stack";
import { collapseTransition, listItem, moveTransition } from "~/lib/motion";

type ProjectListProps = {
    /** The projects that pass the current filter. */
    projects: Project[];
    selected: TechId | null;
    onSelectTech: (id: TechId) => void;
    /** The project under the pointer or focus, so the stack can light up its tools. */
    onHover: (project: Project | null) => void;
};

// Filtered-out projects fade in place while the rest slide into the gap.
const itemMotion = {
    variants: listItem,
    initial: "hidden",
    animate: "show",
    exit: "exit",
    layout: "position",
    transition: { layout: moveTransition },
} as const;

export function ProjectList({ projects, selected, onSelectTech, onHover }: ProjectListProps) {
    const [moreOpen, setMoreOpen] = useState(true);
    const featured = projects.filter((project) => project.featured);
    const others = projects.filter((project) => !project.featured);
    const hover = hoverHandlers(onHover);

    return (
        <div className="relative">
            <div className="relative space-y-14">
                <AnimatePresence initial={false} mode="popLayout">
                    {featured.map((project) => (
                        <m.article key={project.slug} id={project.slug} {...itemMotion} {...hover(project)} className="scroll-mt-24">
                            <FeaturedProject project={project} selected={selected} onSelectTech={onSelectTech} />
                        </m.article>
                    ))}
                </AnimatePresence>
            </div>

            <AnimatePresence initial={false} mode="popLayout">
                {others.length > 0 ? (
                    <m.section key="more" {...itemMotion} aria-labelledby="more-projects" className={featured.length > 0 ? "mt-20" : ""}>
                        <h2 id="more-projects">
                            <button
                                type="button"
                                aria-expanded={moreOpen}
                                aria-controls="more-list"
                                onClick={() => setMoreOpen(!moreOpen)}
                                className="flex items-center gap-2 font-mono text-sm text-muted transition-colors duration-150 hover:text-ink"
                            >
                                <Caret open={moreOpen} />
                                more/
                                <span className="text-xs tabular-nums">{others.length}</span>
                            </button>
                        </h2>
                        <Collapse open={moreOpen} id="more-list">
                            <ul className="relative grid gap-x-10 gap-y-10 pt-6 xl:grid-cols-2">
                                <AnimatePresence initial={false} mode="popLayout">
                                    {others.map((project) => (
                                        <m.li key={project.slug} id={project.slug} {...itemMotion} {...hover(project)} className="scroll-mt-24">
                                            <SmallProject project={project} selected={selected} onSelectTech={onSelectTech} />
                                        </m.li>
                                    ))}
                                </AnimatePresence>
                            </ul>
                        </Collapse>
                    </m.section>
                ) : null}
            </AnimatePresence>
        </div>
    );
}

function FeaturedProject({ project, selected, onSelectTech }: {
    project: Project;
    selected: TechId | null;
    onSelectTech: (id: TechId) => void;
}) {
    const [open, setOpen] = useState(false);
    const detailsId = `${project.slug}-details`;

    return (
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-[4rem_minmax(0,1fr)]">
            <Year value={project.year} className="sm:pt-2" />
            <div className="max-w-[68ch]">
                <h2 className="text-2xl tracking-tight md:text-3xl">
                    <ProjectLink project={project} />
                </h2>
                {project.collaborators ? <p className="mt-1 text-sm text-muted">with {project.collaborators}</p> : null}
                <p className="mt-4 text-lg leading-relaxed text-pretty">{project.summary}</p>

                {project.details ? (
                    <>
                        <button
                            type="button"
                            aria-expanded={open}
                            aria-controls={detailsId}
                            onClick={() => setOpen(!open)}
                            className="mt-4 flex items-center gap-2 font-mono text-xs text-muted transition-colors duration-150 hover:text-ink"
                        >
                            <Caret open={open} />
                            how it works
                            <span className="tabular-nums">({project.details.length})</span>
                        </button>
                        <Collapse open={open} id={detailsId}>
                            <ul className="space-y-2 pt-3 leading-relaxed text-muted">
                                {project.details.map((detail) => (
                                    <m.li key={detail} variants={collapseItem} className="grid grid-cols-[1.25rem_minmax(0,1fr)]">
                                        <span aria-hidden="true" className="font-mono">-</span>
                                        {detail}
                                    </m.li>
                                ))}
                            </ul>
                        </Collapse>
                    </>
                ) : null}

                <Stack project={project} selected={selected} onSelectTech={onSelectTech} className="mt-5" />
                {project.page ? (
                    <p className="mt-4 font-mono text-sm">
                        <Link to={project.page} prefetch="intent" className="group inline-flex items-center gap-1 underline-offset-4 hover:underline">
                            Read the whole story
                            <PiArrowRight aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                        </Link>
                    </p>
                ) : null}
                {project.links.length > 1 ? (
                    <p className="mt-4 flex gap-5 font-mono text-sm">
                        {project.links.map((link) => (
                            <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1 hover:underline">
                                {link.label}
                                <PiArrowUpRight aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </a>
                        ))}
                    </p>
                ) : null}
            </div>
        </div>
    );
}

function SmallProject({ project, selected, onSelectTech }: {
    project: Project;
    selected: TechId | null;
    onSelectTech: (id: TechId) => void;
}) {
    return (
        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4">
            <Year value={project.year} />
            <div>
                <h3 className="text-lg">
                    <ProjectLink project={project} />
                </h3>
                <p className="mt-1 leading-relaxed text-muted">{project.summary}</p>
                <Stack project={project} selected={selected} onSelectTech={onSelectTech} className="mt-3" />
            </div>
        </div>
    );
}

/** The project name links to its repository when it has exactly one. */
function ProjectLink({ project }: { project: Project }) {
    const [only] = project.links;
    if (project.links.length !== 1 || !only) return <>{project.name}</>;
    return (
        <a href={only.href} target="_blank" rel="noreferrer" className="group inline-flex items-baseline gap-1.5 hover:underline">
            {project.name}
            <PiArrowUpRight aria-hidden className="size-[0.6em] shrink-0 self-center transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            <span className="sr-only">(repository)</span>
        </a>
    );
}

function Year({ value, className = "" }: { value: Project["year"]; className?: string }) {
    return <p className={`font-mono text-sm text-muted tabular-nums ${className}`}>{value}</p>;
}

/** Tool chips; picking one filters the list by it, picking it again clears the filter. */
function Stack({ project, selected, onSelectTech, className = "" }: {
    project: Project;
    selected: TechId | null;
    onSelectTech: (id: TechId) => void;
    className?: string;
}) {
    return (
        <ul aria-label="Stack" className={`flex flex-wrap gap-1.5 ${className}`}>
            {project.stack.map((id) => (
                <li key={id}>
                    <m.button
                        type="button"
                        aria-pressed={id === selected}
                        onClick={() => onSelectTech(id)}
                        whileTap={{ transform: "scale(0.96)" }}
                        className="block border border-line bg-paper px-2 py-0.5 font-mono text-xs text-muted transition-colors duration-150 hover:border-ink hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
                    >
                        {techs[id].name}
                    </m.button>
                </li>
            ))}
        </ul>
    );
}

function Caret({ open }: { open: boolean }) {
    return (
        <m.span
            aria-hidden="true"
            initial={false}
            animate={{ transform: open ? "rotate(90deg)" : "rotate(0deg)" }}
            transition={collapseTransition}
            className="flex shrink-0"
        >
            <PiCaretRight className="size-3" />
        </m.span>
    );
}

/** Pointer (mouse only, touch has no hover) and keyboard focus both count as "looking at" a project. */
function hoverHandlers(onHover: (project: Project | null) => void) {
    return (project: Project) => ({
        onPointerEnter: (event: PointerEvent) => {
            if (event.pointerType === "mouse") onHover(project);
        },
        onPointerLeave: (event: PointerEvent) => {
            if (event.pointerType === "mouse") onHover(null);
        },
        onFocus: () => onHover(project),
        onBlur: (event: FocusEvent) => {
            if (!event.currentTarget.contains(event.relatedTarget)) onHover(null);
        },
    });
}
