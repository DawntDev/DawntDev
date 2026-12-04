import { m } from "motion/react";
import { useEffect, useState, type PointerEvent, type RefObject } from "react";
import { PiCaretRight } from "react-icons/pi";
import { Collapse, collapseItem } from "~/components/collapse";
import { nudgeCarSpin, setCarFrame, setHighlight } from "~/components/planet/shape";
import { stateLabels, subsystems } from "~/data/motorsports";
import { collapseTransition } from "~/lib/motion";

/**
 * The car in the background is the illustration: picking a subsystem lights up
 * that part of it and dims the rest.
 */
export function Subsystems() {
    const [open, setOpen] = useState<string | null>(null);
    const [hovered, setHovered] = useState<string | null>(null);
    const active = hovered ?? open;

    useEffect(() => {
        const part = subsystems.find((subsystem) => subsystem.id === active);
        setHighlight(part ? { anchor: part.anchor, radius: part.radius, mirror: part.mirror } : null);
    }, [active]);

    useEffect(() => () => setHighlight(null), []);

    return (
        <ul className="mt-6 divide-y divide-line border-y border-line sm:mt-8">
            {subsystems.map((subsystem) => {
                const isOpen = open === subsystem.id;
                return (
                    <li
                        key={subsystem.id}
                        onPointerEnter={(event: PointerEvent) => event.pointerType === "mouse" && setHovered(subsystem.id)}
                        onPointerLeave={(event: PointerEvent) => event.pointerType === "mouse" && setHovered(null)}
                    >
                        <h3>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={`${subsystem.id}-detail`}
                                onClick={() => setOpen(isOpen ? null : subsystem.id)}
                                onFocus={() => setHovered(subsystem.id)}
                                onBlur={() => setHovered(null)}
                                className="flex w-full items-baseline gap-3 py-3.5 text-left transition-colors duration-150 sm:py-3"
                            >
                                <m.span
                                    aria-hidden="true"
                                    initial={false}
                                    animate={{ transform: isOpen ? "rotate(90deg)" : "rotate(0deg)" }}
                                    transition={collapseTransition}
                                    className="flex shrink-0 self-center text-muted"
                                >
                                    <PiCaretRight className="size-3" />
                                </m.span>
                                <span className="text-base sm:text-lg">{subsystem.name}</span>
                                <span className="ml-auto shrink-0 font-mono text-xs text-muted">
                                    {stateLabels[subsystem.state]}
                                </span>
                            </button>
                        </h3>
                        <Collapse open={isOpen} id={`${subsystem.id}-detail`}>
                            <div className="max-w-[56ch] pb-5 pl-5 sm:pl-6">
                                <m.p variants={collapseItem} className="font-mono text-xs text-muted">{subsystem.measures}</m.p>
                                <m.p variants={collapseItem} className="mt-2 text-[15px] leading-relaxed sm:text-base">{subsystem.detail}</m.p>
                            </div>
                        </Collapse>
                    </li>
                );
            })}
        </ul>
    );
}

/** The car needs this much empty column beside the text before it moves in. */
const CAR_ROOM = 300;
const CAR_MARGIN = 24;
/** Everything you can read or click: a press on any of it is not a drag. */
const CONTENT = "a, button, input, textarea, select, summary, label, h1, h2, h3, p, li, dt, dd, pre, figure, figcaption, svg";

/**
 * Decides where the background car parks, and lets a drag turn it.
 *
 * It goes in the empty column between the file list and the page's text whenever
 * the window is wide enough to have one, and keeps its own place when it is not.
 * The car is drawn behind the page, so the drag listens on the window and only
 * takes presses that land on empty layout space. Mouse only: on a touch screen
 * the same gesture is how you scroll.
 */
export function CarStage({ text }: { text: RefObject<HTMLElement | null> }) {
    useEffect(() => {
        const column = document.getElementById("content");
        const beside = text.current;
        if (!column || !beside) return;

        const measure = () => {
            const words = beside.getBoundingClientRect();
            const left = column.getBoundingClientRect().left;
            const room = words.left - left - CAR_MARGIN;
            const height = Math.min(room * 0.6, window.innerHeight * 0.5);
            // Level with the text it sits beside, and measured from the top of the
            // page rather than the window, so the car stays put while you scroll.
            const y = words.top + window.scrollY + (words.height - height) / 2;
            setCarFrame(room < CAR_ROOM ? null : { x: left, y, width: room, height });
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(document.documentElement);
        return () => {
            observer.disconnect();
            setCarFrame(null);
        };
    }, [text]);

    useEffect(() => {
        const root = document.documentElement;
        let pointer: number | null = null;
        let lastX = 0;

        const down = (event: globalThis.PointerEvent) => {
            const target = event.target as Element | null;
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            if (!target?.closest || target.closest(CONTENT)) return;
            // The press is ours: no text gets selected on the way across.
            event.preventDefault();
            pointer = event.pointerId;
            lastX = event.clientX;
            root.dataset.grab = "on";
        };
        const move = (event: globalThis.PointerEvent) => {
            if (pointer !== event.pointerId) return;
            nudgeCarSpin((event.clientX - lastX) * 0.02);
            lastX = event.clientX;
        };
        const up = () => {
            pointer = null;
            delete root.dataset.grab;
        };

        window.addEventListener("pointerdown", down);
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
        return () => {
            window.removeEventListener("pointerdown", down);
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
            delete root.dataset.grab;
        };
    }, []);

    return null;
}
