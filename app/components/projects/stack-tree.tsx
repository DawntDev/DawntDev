import { AnimatePresence, m } from "motion/react";
import { useRef, type KeyboardEvent } from "react";
import { PiArrowRight, PiCaretRight } from "react-icons/pi";
import { Collapse, collapseItem } from "~/components/collapse";
import { TechIcon } from "~/components/tech-icon";
import { projectsUsing } from "~/data/projects";
import { techGroups, techs, type TechId } from "~/data/stack";
import { collapseTransition, easeOut } from "~/lib/motion";

type StackTreeProps = {
    selected: TechId | null;
    /** Tools of the project under the pointer, highlighted across the tree. */
    lit: ReadonlySet<TechId>;
    open: ReadonlySet<string>;
    onToggleFolder: (group: string) => void;
    onSetAllFolders: (open: boolean) => void;
    onSelect: (id: TechId) => void;
    /** Small screens only: switch to the filtered project list. */
    onShowProjects: () => void;
};

/** `tree ./stack`: one folder per layer; picking a tool filters the projects. */
export function StackTree({ selected, lit, open, onToggleFolder, onSetAllFolders, onSelect, onShowProjects }: StackTreeProps) {
    const root = useRef<HTMLDivElement>(null);
    const allOpen = open.size === techGroups.length;

    // Arrow keys walk the tree like a file explorer; right and left open and close folders.
    const onKeyDown = (event: KeyboardEvent) => {
        const rows = [...(root.current?.querySelectorAll<HTMLButtonElement>("button[data-row]") ?? [])].filter(
            (candidate) => !candidate.closest("[inert]"),
        );
        const row = document.activeElement as HTMLButtonElement;
        const index = rows.indexOf(row);
        if (index === -1) return;
        const { folder, parent } = row.dataset;

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            rows[(index + (event.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length]?.focus();
        } else if (event.key === "ArrowRight" && folder && !open.has(folder)) {
            event.preventDefault();
            onToggleFolder(folder);
        } else if (event.key === "ArrowLeft" && folder && open.has(folder)) {
            event.preventDefault();
            onToggleFolder(folder);
        } else if (event.key === "ArrowLeft" && parent) {
            event.preventDefault();
            root.current?.querySelector<HTMLButtonElement>(`button[data-folder="${parent}"]`)?.focus();
        }
    };

    return (
        <div ref={root} onKeyDown={onKeyDown} translate="no" className="font-mono text-sm">
            <div className="tree-row justify-between gap-4">
                <span aria-hidden="true">stack/</span>
                <button
                    type="button"
                    onClick={() => onSetAllFolders(!allOpen)}
                    className="text-xs text-muted underline-offset-4 transition-colors duration-150 hover:text-ink hover:underline"
                >
                    {allOpen ? "collapse all" : "expand all"}
                </button>
            </div>

            <ul className="tree">
                {techGroups.map((group) => {
                    const isOpen = open.has(group.id);
                    const panelId = `stack-${group.id}`;
                    const active = group.items.some((id) => id === selected || lit.has(id));
                    return (
                        <li key={group.id}>
                            <button
                                type="button"
                                data-row
                                data-folder={group.id}
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                onClick={() => onToggleFolder(group.id)}
                                className="tree-row w-full gap-2 text-left transition-colors duration-150 hover:text-ink"
                            >
                                <m.span
                                    aria-hidden="true"
                                    initial={false}
                                    animate={{ transform: isOpen ? "rotate(90deg)" : "rotate(0deg)" }}
                                    transition={collapseTransition}
                                    className="flex shrink-0"
                                >
                                    <PiCaretRight className="size-3" />
                                </m.span>
                                {/* While a project is hovered, folders without its tools step back. */}
                                <span className={`transition-colors duration-150 ${lit.size > 0 && !active ? "text-muted" : ""}`}>{group.id}/</span>
                                {/* A closed folder still shows what is inside it. */}
                                <AnimatePresence initial={false}>
                                    {isOpen ? null : (
                                        <m.span
                                            key="preview"
                                            aria-hidden="true"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.15 }}
                                            className="flex min-w-0 items-center gap-1.5 overflow-hidden"
                                        >
                                            {group.items.map((id) => (
                                                <TechIcon
                                                    key={id}
                                                    id={id}
                                                    className={`size-3 transition-colors duration-150 ${id === selected || lit.has(id) ? "text-ink" : "text-muted/60"}`}
                                                />
                                            ))}
                                        </m.span>
                                    )}
                                </AnimatePresence>
                                <span className="ml-auto text-xs text-muted tabular-nums">{group.items.length}</span>
                            </button>

                            <Collapse open={isOpen} id={panelId}>
                                <ul className="tree">
                                    {group.items.map((id) => (
                                        <TechRow
                                            key={id}
                                            id={id}
                                            group={group.id}
                                            selected={id === selected}
                                            lit={lit.has(id)}
                                            onSelect={onSelect}
                                            onShowProjects={onShowProjects}
                                        />
                                    ))}
                                </ul>
                            </Collapse>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

function TechRow({ id, group, selected, lit, onSelect, onShowProjects }: {
    id: TechId;
    group: string;
    selected: boolean;
    lit: boolean;
    onSelect: (id: TechId) => void;
    onShowProjects: () => void;
}) {
    const tone = selected ? "font-semibold text-ink" : lit ? "text-ink" : "text-muted";
    return (
        <m.li variants={collapseItem}>
            <button
                type="button"
                data-row
                data-parent={group}
                aria-pressed={selected}
                onClick={() => onSelect(id)}
                className={`tree-row w-full text-left transition-colors duration-150 hover:text-ink ${tone}`}
            >
                <span aria-hidden="true" className="relative w-[2ch] shrink-0">
                    <AnimatePresence initial={false}>
                        {selected ? (
                            <m.span
                                key="cursor"
                                initial={{ opacity: 0, transform: "translateX(-4px)" }}
                                animate={{ opacity: 1, transform: "translateX(0px)" }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.18, ease: easeOut }}
                                className="absolute inset-y-0 left-0 flex items-center"
                            >
                                &gt;
                            </m.span>
                        ) : null}
                    </AnimatePresence>
                </span>
                <TechIcon id={id} className="mr-2 size-3.5" />
                <span className="truncate">{id}</span>
                {techs[id].learning ? <span className="ml-2 text-xs font-normal text-muted">(learning)</span> : null}
                <span className="ml-auto pl-3 text-xs font-normal text-muted tabular-nums">{projectsUsing(id).length}</span>
            </button>

            <Collapse open={selected}>
                <TechDetail id={id} onSelect={onSelect} onShowProjects={onShowProjects} />
            </Collapse>
        </m.li>
    );
}

function TechDetail({ id, onSelect, onShowProjects }: {
    id: TechId;
    onSelect: (id: TechId) => void;
    onShowProjects: () => void;
}) {
    const tech = techs[id];
    const usedIn = projectsUsing(id);
    const years = usedIn.flatMap((project) => (typeof project.year === "number" ? [project.year] : []));
    const since = tech.since ?? (years.length > 0 ? Math.min(...years) : null);
    const usage = tech.usage ?? (usedIn.length === 1 ? "1 project" : `${usedIn.length} projects`);

    return (
        <section aria-label={tech.name} className="pt-1 pb-5 pl-[2ch]">
            <m.p variants={collapseItem} className="max-w-[40ch] font-sans text-sm leading-relaxed text-pretty text-ink">
                {tech.note}
            </m.p>
            <m.p variants={collapseItem} className="mt-2 text-xs text-muted">
                {since ? `since ${since} · ` : ""}
                {usage}
            </m.p>
            <m.p variants={collapseItem} className="mt-4 text-xs text-muted">pairs with</m.p>
            <m.ul variants={collapseItem} aria-label="Pairs with" className="mt-1.5 flex flex-wrap gap-1.5">
                {tech.related.map((relatedId) => (
                    <li key={relatedId}>
                        <m.button
                            type="button"
                            onClick={() => onSelect(relatedId)}
                            whileTap={{ transform: "scale(0.96)" }}
                            className="flex items-center gap-1.5 border border-line bg-paper px-2 py-1 text-xs transition-colors duration-150 hover:border-ink"
                        >
                            <TechIcon id={relatedId} className="size-3" />
                            {techs[relatedId].name}
                        </m.button>
                    </li>
                ))}
            </m.ul>
            {usedIn.length > 0 ? (
                <m.button
                    variants={collapseItem}
                    type="button"
                    onClick={onShowProjects}
                    className="group mt-4 inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline lg:hidden"
                >
                    Show {usage === tech.usage ? "all projects" : usage}
                    <PiArrowRight aria-hidden className="transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
                </m.button>
            ) : null}
        </section>
    );
}
