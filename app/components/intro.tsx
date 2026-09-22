import { useEffect, useState } from "react";
import { profile } from "~/lib/site";

/** First-visit splash. Animated in CSS (app.css) so it runs smoothly while the app hydrates. */
export function Intro() {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        if (document.documentElement.dataset.intro === "seen") setVisible(false);
        try {
            sessionStorage.setItem("intro-seen", "1");
        } catch {
            // Storage blocked: the intro plays on every load, which is harmless.
        }
    }, []);

    if (!visible) return null;

    return (
        <div
            aria-hidden="true"
            className="intro pointer-events-none fixed inset-0 z-50 flex flex-wrap content-center justify-center gap-x-2 bg-paper px-6 text-center text-3xl text-ink"
            onAnimationEnd={(event) => event.target === event.currentTarget && setVisible(false)}
        >
            <span className="intro-line font-normal">{profile.name}</span>
            <span className="intro-line font-extralight">{profile.role}</span>
        </div>
    );
}
