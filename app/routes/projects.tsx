import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useAnimate } from "motion/react-mini";
import { useRef, useState } from "react";
import { PiX } from "react-icons/pi";
import { useSearchParams } from "react-router";
import { JsonLd } from "~/components/json-ld";
import { ProjectList } from "~/components/projects/project-list";
import { StackTree } from "~/components/projects/stack-tree";
import { TechIcon } from "~/components/tech-icon";
import { projects, projectsUsing, type Project } from "~/data/projects";
import { groupOf, isTechId, techGroups, techIds, techs, type TechId } from "~/data/stack";
import { collapseTransition, easeOut, moveTransition, rise } from "~/lib/motion";
import { breadcrumbs, pageUrl, personId, websiteId } from "~/lib/schema";
import { pageMeta, profile, type RouteHandle } from "~/lib/site";
import { motionPaused } from "~/lib/theme";
import type { Route } from "./+types/projects";

export const handle: RouteHandle = { command: "tree ./projects ./stack" };

export const meta: Route.MetaFunction = (args) =>
    pageMeta("Projects", "Formula SAE telemetry, FastAPI microservices, scraping APIs, an Android manga reader and more, with the stack behind each one.", args);

type View = "projects" | "stack";
const views: View[] = ["projects", "stack"];

function projectsPageSchema(origin: string) {
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                url: pageUrl(origin, "/projects"),
                name: `Projects · ${profile.name}`,
                description:
                    "Software engineering projects by Juan Manuel Hernández Villarreal (Dawnt): FastAPI microservices, Formula SAE telemetry, Android apps and web tools.",
                isPartOf: { "@id": websiteId(origin) },
                author: { "@id": personId(origin) },
                inLanguage: "en",
                mainEntity: {
                    "@type": "ItemList",
                    numberOfItems: projects.length,
                    itemListElement: projects.map((project, index) => ({
                        "@type": "ListItem",
                        position: index + 1,
                        item: {
                            "@type": "SoftwareSourceCode",
                            name: project.name,
                            description: project.summary,
                            url: project.page ? pageUrl(origin, project.page) : project.links[0]?.href,
                            codeRepository: project.links[0]?.href,
                            programmingLanguage: project.stack.map((id) => techs[id].name),
                            author: { "@id": personId(origin) },
                            dateCreated: typeof project.year === "number" ? String(project.year) : undefined,
                        },
                    })),
                },
            },
            breadcrumbs(origin, [
                { name: "Home", path: "/" },
                { name: "Projects", path: "/projects" },
            ]),
        ],
    };
}

export default function Projects() {
    const [searchParams, setSearchParams] = useSearchParams();
    const param = searchParams.get("t");
    const selected = isTechId(param) ? param : null;
    const [openFolders, setOpenFolders] = useState<ReadonlySet<string>>(
        () => new Set(["languages", ...(selected ? [groupOf(selected)] : [])]),
    );
    const [hovered, setHovered] = useState<Project | null>(null);
    const [view, setView] = useState<View>("projects");
    const [panels, animate] = useAnimate();
    const switcher = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();

    const visible = selected ? projectsUsing(selected) : projects;
    const lit = new Set(hovered?.stack);

    const setFilter = (id: TechId | null) =>
        setSearchParams(id ? { t: id } : {}, { replace: true, preventScrollReset: true });

    // Picking the active tool again clears the filter; picking a new one opens its folder.
    const selectTech = (id: TechId) => {
        if (id === selected) return setFilter(null);
        setOpenFolders((current) => (current.has(groupOf(id)) ? current : new Set(current).add(groupOf(id))));
        setFilter(id);
    };

    const toggleFolder = (group: string) =>
        setOpenFolders((current) => {
            const next = new Set(current);
            if (!next.delete(group)) next.add(group);
            return next;
        });

    // Small screens show one list at a time; the new one slides in from its side.
    const show = (next: View) => {
        if (next === view) return;
        setView(next);
        const top = panels.current?.getBoundingClientRect().top ?? 0;
        const stuckAt = switcher.current?.getBoundingClientRect().bottom ?? 0;
        if (top < stuckAt) panels.current?.scrollIntoView({ block: "start" });
        const still = reduceMotion || motionPaused();
        const from = next === "stack" ? "translateX(16px)" : "translateX(-16px)";
        animate(
            `[data-view="${next}"]`,
            still ? { opacity: [0, 1] } : { opacity: [0, 1], transform: [from, "translateX(0px)"] },
            { duration: 0.22, ease: easeOut },
        );
    };

    const count = (option: View) =>
        option === "stack" ? techIds.length : selected ? `${visible.length}/${projects.length}` : projects.length;

    return (
        <div>
            <JsonLd build={projectsPageSchema} />
            <m.header variants={rise}>
                <h1 className="text-2xl font-light tracking-tight sm:text-3xl md:text-4xl">Projects</h1>
                <p className="mt-2.5 max-w-[60ch] text-[15px] leading-relaxed text-muted sm:mt-3 sm:text-base">
                    What I’ve built and the tools behind it. Pick a tool to see where I used it.
                </p>
            </m.header>

            <m.div
                ref={switcher}
                variants={rise}
                className="sticky top-gutter z-10 -mx-1 mt-6 bg-paper/95 px-1 pt-2 backdrop-blur-xs lg:hidden"
            >
                <div role="group" aria-label="Show" className="flex gap-8 border-b border-line font-mono text-sm">
                    {views.map((option) => (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={view === option}
                            aria-controls={`${option}-panel`}
                            onClick={() => show(option)}
                            className="relative flex items-baseline gap-2 py-2.5 text-muted transition-colors duration-150 aria-pressed:text-ink"
                        >
                            {option}/
                            <span className="text-xs tabular-nums">{count(option)}</span>
                            {/* Each underline shrinks toward the other tab, so the marker reads as moving
                                across (a shared layout animation drifts inside a sticky bar). */}
                            <m.span
                                aria-hidden="true"
                                initial={false}
                                animate={{ transform: view === option ? "scaleX(1)" : "scaleX(0)" }}
                                transition={moveTransition}
                                className={`absolute inset-x-0 -bottom-px h-px bg-ink ${option === "projects" ? "origin-right" : "origin-left"}`}
                            />
                        </button>
                    ))}
                </div>
            </m.div>

            <div
                ref={panels}
                className="mt-8 grid scroll-mt-[calc(var(--spacing-gutter)+3.5rem)] gap-12 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,19rem)] xl:gap-16"
            >
                <m.section
                    id="projects-panel"
                    aria-label="Projects"
                    data-view="projects"
                    variants={rise}
                    className={view === "projects" ? "" : "max-lg:hidden"}
                >
                    <FilterStatus selected={selected} matches={visible.length} onClear={() => setFilter(null)} />
                    <ProjectList projects={visible} selected={selected} onSelectTech={selectTech} onHover={setHovered} />
                    <AnimatePresence initial={false}>
                        {selected && visible.length === 0 ? (
                            <m.p
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="max-w-[48ch] leading-relaxed text-muted"
                            >
                                Nothing public uses {techs[selected].name} yet
                                {techs[selected].learning ? ", I’m still learning it" : ""}.{" "}
                                <button type="button" onClick={() => setFilter(null)} className="text-ink underline underline-offset-4">
                                    Show every project
                                </button>
                            </m.p>
                        ) : null}
                    </AnimatePresence>
                </m.section>

                <m.aside
                    id="stack-panel"
                    aria-label="Stack"
                    data-view="stack"
                    variants={rise}
                    className={`self-start lg:sticky lg:top-[calc(var(--spacing-frame)+0.5rem)] lg:-mx-1 lg:max-h-[calc(100dvh-2*var(--spacing-frame)-1rem)] lg:overflow-y-auto lg:px-1 lg:[scrollbar-width:thin] ${view === "stack" ? "" : "max-lg:hidden"}`}
                >
                    <StackTree
                        selected={selected}
                        lit={lit}
                        open={openFolders}
                        onToggleFolder={toggleFolder}
                        onSetAllFolders={(open) => setOpenFolders(new Set(open ? techGroups.map((group) => group.id) : []))}
                        onSelect={selectTech}
                        onShowProjects={() => show("projects")}
                    />
                </m.aside>
            </div>
        </div>
    );
}

/** "3 of 9 use FastAPI", with a way out. Also announced to screen readers. */
function FilterStatus({ selected, matches, onClear }: { selected: TechId | null; matches: number; onClear: () => void }) {
    return (
        <>
            <p role="status" className="sr-only">
                {selected ? `${matches} of ${projects.length} projects use ${techs[selected].name}` : ""}
            </p>
            <AnimatePresence initial={false}>
                {selected ? (
                    <m.div
                        key="filter"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={collapseTransition}
                        className="overflow-hidden"
                    >
                        <div className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line pb-3 font-mono text-sm md:mb-10">
                            <span aria-hidden="true" className="text-muted tabular-nums">
                                {matches} of {projects.length} use
                            </span>
                            <AnimatePresence initial={false} mode="popLayout">
                                <m.span
                                    key={selected}
                                    aria-hidden="true"
                                    initial={{ opacity: 0, transform: "translateY(40%)" }}
                                    animate={{ opacity: 1, transform: "translateY(0%)" }}
                                    exit={{ opacity: 0, transform: "translateY(-40%)" }}
                                    transition={{ duration: 0.18, ease: easeOut }}
                                    className="flex items-center gap-1.5 font-semibold"
                                >
                                    <TechIcon id={selected} className="size-3.5" />
                                    {techs[selected].name}
                                </m.span>
                            </AnimatePresence>
                            <button
                                type="button"
                                onClick={onClear}
                                className="ml-auto flex items-center gap-1 text-xs text-muted transition-colors duration-150 hover:text-ink"
                            >
                                <PiX aria-hidden />
                                clear<span className="sr-only"> filter</span>
                            </button>
                        </div>
                    </m.div>
                ) : null}
            </AnimatePresence>
        </>
    );
}
