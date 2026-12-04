import { useEffect, useState } from "react";
import { applyTheme, motionPaused, savedTheme, setMotionPaused, type Theme } from "~/lib/theme";

const themes: Theme[] = ["light", "dark"];
const buttonStyle = "flex items-center gap-x-1 uppercase underline-offset-4 hover:underline";

function useDisplaySettings() {
    // Unknown during SSR; the filled squares are drawn by CSS so nothing flickers.
    const [theme, setTheme] = useState<Theme | null>(null);
    const [paused, setPaused] = useState<boolean | null>(null);

    useEffect(() => {
        const root = document.documentElement;
        const read = () => {
            setTheme(root.classList.contains("dark") ? "dark" : "light");
            setPaused(motionPaused());
        };
        read();

        const observer = new MutationObserver(read);
        observer.observe(root, { attributeFilter: ["class", "data-motion"] });

        // Keep following the OS until the visitor picks a theme explicitly.
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onSystemChange = () => {
            if (!savedTheme()) applyTheme(media.matches ? "dark" : "light", { persist: false });
        };
        media.addEventListener("change", onSystemChange);

        return () => {
            observer.disconnect();
            media.removeEventListener("change", onSystemChange);
        };
    }, []);

    return { theme, paused };
}

/** Display settings in the left gutter on desktop: color theme and ambient motion. */
export function DisplaySettings({ className }: { className?: string }) {
    const { theme, paused } = useDisplaySettings();

    return (
        <div className={className}>
            <div role="group" aria-label="Color theme" className="flex gap-x-4">
                {themes.map((option) => (
                    <button
                        key={option}
                        type="button"
                        onClick={() => applyTheme(option)}
                        aria-pressed={theme ? theme === option : undefined}
                        className={`${buttonStyle} ${
                            option === "light"
                                ? "before:content-['■'] dark:before:content-['□']"
                                : "before:content-['□'] dark:before:content-['■']"
                        }`}
                    >
                        {option}
                    </button>
                ))}
            </div>
            <button
                type="button"
                onClick={() => setMotionPaused(!motionPaused())}
                aria-pressed={paused === null ? undefined : !paused}
                className={`${buttonStyle} before:content-['■'] motion-paused:before:content-['□']`}
            >
                motion
            </button>
        </div>
    );
}

/** Compact inline display toggles for phones, keeping the left edge clear. */
export function MobileDisplaySettings({ className = "" }: { className?: string }) {
    const { theme, paused } = useDisplaySettings();
    const toggleTheme = () => {
        const isDark = document.documentElement.classList.contains("dark");
        applyTheme(isDark ? "light" : "dark");
    };

    return (
        <div className={`flex shrink-0 items-center gap-3 font-mono text-[11px] text-muted ${className}`}>
            <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme ? `Switch to ${theme === "dark" ? "light" : "dark"} theme` : "Toggle color theme"}
                className={`${buttonStyle} min-h-10 px-1 transition-colors hover:text-ink before:content-['□'] dark:before:content-['■']`}
            >
                <span className="dark:hidden">light</span>
                <span className="hidden dark:inline">dark</span>
            </button>
            <button
                type="button"
                onClick={() => setMotionPaused(!motionPaused())}
                aria-pressed={paused === null ? undefined : !paused}
                className={`${buttonStyle} min-h-10 px-1 transition-colors hover:text-ink before:content-['■'] motion-paused:before:content-['□']`}
            >
                motion
            </button>
        </div>
    );
}
