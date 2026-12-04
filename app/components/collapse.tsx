import { m, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { collapseTransition, easeOut } from "~/lib/motion";

const panel: Variants = {
    // Clip only while moving, so focus rings inside are not cut off once it is open.
    closed: { height: 0, opacity: 0, overflow: "hidden" },
    open: {
        height: "auto",
        opacity: 1,
        transitionEnd: { overflow: "visible" },
        transition: { ...collapseTransition, staggerChildren: 0.025 },
    },
};

/** Children can use these to slide in one after another as the panel opens. */
export const collapseItem: Variants = {
    closed: { opacity: 0, transform: "translateX(-4px)" },
    open: { opacity: 1, transform: "translateX(0px)", transition: { duration: 0.2, ease: easeOut } },
};

/**
 * Animated disclosure panel: grows open and shrinks closed.
 * Kept mounted (with `inert` while closed) so SSR HTML retains full project,
 * stack and subsystem details for search engines and AI crawlers.
 */
export function Collapse({ open, id, className, children }: {
    open: boolean;
    id?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <m.div
            id={id}
            variants={panel}
            initial={false}
            animate={open ? "open" : "closed"}
            inert={!open}
            aria-hidden={!open}
            className={className}
        >
            {children}
        </m.div>
    );
}
