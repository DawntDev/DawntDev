export type Theme = "light" | "dark";

const THEME_KEY = "color-theme";
const MOTION_KEY = "motion";

/**
 * Runs in <head> before first paint: applies the saved or system theme, the
 * saved motion preference, and skips the first-visit entrance once seen this session.
 */
export const bootScript = `(() => {
    const root = document.documentElement;
    try {
        const saved = localStorage.getItem("${THEME_KEY}");
        const dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
        root.classList.toggle("dark", dark);
        if (localStorage.getItem("${MOTION_KEY}") === "paused") root.dataset.motion = "paused";
        if (sessionStorage.getItem("intro-seen")) root.dataset.intro = "seen";
    } catch {}
})();`;

export function savedTheme(): Theme | null {
    try {
        const value = localStorage.getItem(THEME_KEY);
        return value === "light" || value === "dark" ? value : null;
    } catch {
        return null;
    }
}

export function applyTheme(theme: Theme, { persist = true } = {}) {
    if (persist) store(THEME_KEY, theme);

    const update = () => document.documentElement.classList.toggle("dark", theme === "dark");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !reduceMotion) document.startViewTransition(update);
    else update();
}

export function motionPaused() {
    return document.documentElement.dataset.motion === "paused";
}

/** Calls back whenever the motion switch flips; for useSyncExternalStore. */
export function subscribeToMotionSetting(callback: () => void) {
    const observer = new MutationObserver(callback);
    observer.observe(document.documentElement, { attributeFilter: ["data-motion"] });
    return () => observer.disconnect();
}

/**
 * Pauses ambient animation (planet, caret, equalizer) for people who find it
 * distracting, and reduces interface motion to fades.
 */
export function setMotionPaused(paused: boolean) {
    store(MOTION_KEY, paused ? "paused" : "running");
    if (paused) document.documentElement.dataset.motion = "paused";
    else delete document.documentElement.dataset.motion;
}

function store(key: string, value: string) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage blocked: the choice lasts for this page view only.
    }
}
