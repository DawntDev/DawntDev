import { useEffect, type PointerEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { profile } from "~/lib/site";
import { DisplaySettings, MobileDisplaySettings } from "./display-settings";
import { FileNav } from "./file-nav";
import { PageTransition } from "./page-transition";
import { NowPlaying } from "./planet/now-playing";
import { useNowPlaying } from "./planet/now-playing-context";
import { Planet } from "./planet/planet";
import { loadCar, setShape } from "./planet/shape";
import { Prompt } from "./prompt";

/** Links into the Formula SAE work turn the background planet into the team's car. */
const CAR_LINK = "a[href='/motorsports'], a[href$='#unam-motorsports-daq']";

/**
 * The "display": a fixed frame drawn over natively scrolling content. A paper
 * colored border covers the gutters so content disappears at the frame edge.
 */
export function Shell({ command, children }: { command: string; children: ReactNode }) {
    const { pathname, hash } = useLocation();
    const isHome = pathname === "/";

    useEffect(() => {
        const motorsports = pathname === "/motorsports" || (pathname === "/projects" && hash === "#unam-motorsports-daq");
        setShape(motorsports ? "car" : "planet");
    }, [pathname, hash]);

    // The click already knows where it is going; waiting for the route would lag the morph.
    const onClickCapture = (event: { target: EventTarget | null }) => {
        if ((event.target as Element | null)?.closest?.(CAR_LINK)) setShape("car");
    };
    const onPointerOverCapture = (event: PointerEvent) => {
        if ((event.target as Element | null)?.closest?.(CAR_LINK)) void loadCar().catch(() => {});
    };

    return (
        <>
            <PlanetLayer />

            <div
                onClickCapture={onClickCapture}
                onPointerOverCapture={onPointerOverCapture}
                className="relative flex min-h-dvh flex-col p-frame"
            >
                <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-frame focus:left-frame focus:z-30">
                    Skip to content
                </a>

                <header className="relative z-10 flex items-start justify-between gap-4">
                    <div>
                        {isHome ? (
                            <h1 className="-ml-[0.06em] text-[1.875rem] leading-none font-extralight tracking-tight md:text-4xl xl:text-6xl">
                                {profile.name}
                            </h1>
                        ) : (
                            <Link to="/" className="-ml-[0.06em] block text-[1.875rem] leading-none font-extralight tracking-tight md:text-4xl xl:text-6xl">
                                {profile.name}
                            </Link>
                        )}
                        <p className="mt-1.5 text-xs text-muted md:mt-2 md:text-ink">{profile.role}</p>
                    </div>
                    <MobileDisplaySettings className="-mt-1.5 md:hidden" />
                </header>

                <div className="relative z-10 mt-4 md:mt-8">
                    <Prompt command={command} />
                </div>

                <div className="relative z-10 mt-5 grid flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-7 md:mt-8 md:grid-cols-[11rem_minmax(0,1fr)] md:grid-rows-none md:gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]">
                    <FileNav className="min-w-0 self-start border-y border-line py-2.5 md:border-0 md:py-0" />
                    <main id="content" className="min-w-0 pb-4 md:pb-8">
                        <PageTransition key={pathname}>{children}</PageTransition>
                    </main>
                </div>

                <footer className="relative z-10 mt-12 flex items-center gap-3 border-t border-line pt-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-xs md:fixed md:inset-x-gutter md:bottom-0 md:z-30 md:mt-0 md:h-gutter md:gap-4 md:border-0 md:p-0">
                    <p suppressHydrationWarning className="shrink-0 font-semibold text-muted">
                        © DawntDev {new Date().getFullYear()}
                    </p>
                    <NowPlaying />
                </footer>
            </div>

            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 border-(length:--spacing-gutter) border-paper" />
            <div aria-hidden="true" className="pointer-events-none fixed inset-gutter z-20 border border-ink" />

            <DisplaySettings className="fixed bottom-gutter left-gutter z-30 hidden origin-bottom-left -rotate-90 gap-x-8 text-xs whitespace-nowrap md:flex" />
        </>
    );
}

function PlanetLayer() {
    const { params, beat, boost } = useNowPlaying();
    return (
        <Planet
            params={params}
            beat={beat}
            boost={boost}
            // A balanced corner accent on phones so the planet stays clear without overpowering text; on desktop a band across the frame.
            className="pointer-events-none fixed inset-x-gutter bottom-gutter z-0 h-[min(96vw,50vh)] w-[min(96vw,50vh)] opacity-28 transition-opacity duration-700 ease-out data-[shape=car]:opacity-32 md:h-[min(66vw,94vh)] md:w-[calc(100vw-var(--spacing-frame))] md:opacity-65 md:data-[shape=car]:opacity-85"
        />
    );
}
