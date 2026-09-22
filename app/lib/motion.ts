import type { Transition, Variants } from "motion/react";

// Same curves as --ease-out and --ease-in-out in app.css.
export const easeOut = [0.23, 1, 0.32, 1] as const;
export const easeInOut = [0.77, 0, 0.175, 1] as const;

/** Things already on screen that move to a new place, like a list reflowing after a filter. */
export const moveTransition: Transition = { duration: 0.3, ease: easeInOut };

/** Folders, details and messages opening and closing. */
export const collapseTransition: Transition = { duration: 0.22, ease: easeOut };

/** A parent whose children enter one after another. */
export const stagger: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.05 } },
};

/** Same, for long runs of small items. */
export const staggerFast: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.025 } },
};

/** A block rising into place as part of a staggered entrance. */
export const rise: Variants = {
    hidden: { opacity: 0, transform: "translateY(8px)" },
    show: { opacity: 1, transform: "translateY(0px)", transition: { duration: 0.28, ease: easeOut } },
};

/** An item that can be filtered in and out of a list. */
export const listItem: Variants = {
    hidden: { opacity: 0, transform: "translateY(8px)" },
    show: { opacity: 1, transform: "translateY(0px)", transition: { duration: 0.24, ease: easeOut } },
    exit: { opacity: 0, transform: "scale(0.98)", transition: { duration: 0.15, ease: easeOut } },
};
