import { useEffect, type PointerEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { profile } from "~/lib/site";
import { DisplaySettings } from "./display-settings";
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
                className="relative z-10 flex min-h-dvh flex-col p-frame"
            >
                <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-frame focus:left-frame">
                    Skip to content
                </a>

                <header>
                    {isHome ? (
                        <h1 className="-ml-[0.06em] text-4xl leading-none font-extralight tracking-tight xl:text-6xl">{profile.name}</h1>
                    ) : (
                        <Link to="/" className="-ml-[0.06em] block text-4xl leading-none font-extralight tracking-tight xl:text-6xl">
                            {profile.name}
                        </Link>
                    )}
                    <p className="mt-2 text-xs">{profile.role}</p>
                </header>

                <div className="mt-8">
                    <Prompt command={command} />
                </div>

                <div className="mt-8 grid flex-1 gap-10 md:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
                    <FileNav />
                    <main id="content" className="min-w-0 pb-8">
                        <PageTransition key={pathname}>{children}</PageTransition>
                    </main>
                </div>
            </div>

            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 border-(length:--spacing-gutter) border-paper" />
            <div aria-hidden="true" className="pointer-events-none fixed inset-gutter z-20 border border-ink" />

            <DisplaySettings className="fixed bottom-gutter left-gutter z-30 flex origin-bottom-left -rotate-90 gap-x-8 text-xs whitespace-nowrap" />

            <footer className="fixed inset-x-gutter bottom-0 z-30 flex h-gutter items-center gap-4 text-xs">
                <p suppressHydrationWarning className="shrink-0 font-semibold text-muted">© DawntDev {new Date().getFullYear()}</p>
                <NowPlaying />
            </footer>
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
            // A square in the corner on a phone; on a desktop a band across the frame,
            // the same height, so the car has room to park away from the planet.
            className="pointer-events-none fixed inset-x-gutter bottom-gutter z-0 h-[min(118vw,72vh)] w-[min(118vw,72vh)] opacity-35 transition-opacity duration-700 ease-out data-[shape=car]:opacity-30 md:h-[min(66vw,94vh)] md:w-[calc(100vw-var(--spacing-frame))] md:opacity-65 md:data-[shape=car]:opacity-85"
        />
    );
}
