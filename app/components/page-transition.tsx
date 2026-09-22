import { m } from "motion/react";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { stagger } from "~/lib/motion";

// Set after the first page has mounted. The server never sets it.
let navigated = false;

const EntranceContext = createContext(false);

/**
 * Whether content should animate in. False for the server-rendered page, which
 * must be readable before any JavaScript runs; true after client navigations.
 */
export function useEntrance() {
    return use(EntranceContext);
}

/**
 * Wraps the current route; remount it per pathname (with `key`) so every
 * navigation plays the staggered entrance of the blocks marked with `rise`.
 */
export function PageTransition({ children }: { children: ReactNode }) {
    const [entrance] = useState(() => navigated);
    useEffect(() => {
        navigated = true;
    }, []);

    return (
        <EntranceContext value={entrance}>
            <m.div initial={entrance ? "hidden" : false} animate="show" variants={stagger}>
                {children}
            </m.div>
        </EntranceContext>
    );
}
