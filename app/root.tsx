import { LazyMotion, MotionConfig } from "motion/react";
import { useSyncExternalStore } from "react";
import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
    useLocation,
    useMatches,
} from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import fontExtraLight from "./assets/fonts/NeueMontreal-ExtraLight.woff2?url";
import fontNormal from "./assets/fonts/NeueMontreal-Normal.woff2?url";
import fontSemiBold from "./assets/fonts/NeueMontreal-SemiBold.woff2?url";
import fontMonoNormal from "./assets/fonts/NeueMontrealMono-Normal.woff2?url";
import fontMonoSemiBold from "./assets/fonts/NeueMontrealMono-SemiBold.woff2?url";
import { NowPlayingProvider } from "./components/planet/now-playing-context";
import { Shell } from "./components/shell";
import { siteSchema } from "./lib/schema";
import { type RouteHandle } from "./lib/site";
import { easeOut } from "./lib/motion";
import { siteOrigin } from "./lib/seo.server";
import { bootScript, motionPaused, subscribeToMotionSetting } from "./lib/theme";

/** Where the site is served from, for canonical links and share cards. */
export function loader({ request }: Route.LoaderArgs) {
    return { origin: siteOrigin(request) };
}

/** The origin cannot change between navigations, so never ask the server again. */
export const shouldRevalidate = () => false;

export const links: Route.LinksFunction = () => [
    { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
    { rel: "icon", href: "/icon.svg", type: "image/svg+xml" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    { rel: "alternate", type: "text/plain", href: "/llms.txt", title: "LLM summary" },
    { rel: "preload", href: fontNormal, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    { rel: "preload", href: fontExtraLight, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    { rel: "preload", href: fontSemiBold, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    { rel: "preload", href: fontMonoNormal, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    { rel: "preload", href: fontMonoSemiBold, as: "font", type: "font/woff2", crossOrigin: "anonymous" },
];

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        // The boot script adds the theme class before React hydrates.
        <html lang="en" suppressHydrationWarning>
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="color-scheme" content="light dark" />
                <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fafafa" />
                <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
                <script dangerouslySetInnerHTML={{ __html: bootScript }} />
                <Meta />
                <Links />
            </head>
            <body>
                {children}
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

// Load gesture & layout motion features on first user interaction rather than
// downloading 28 KiB of unused JS during the initial static paint.
const loadMotionFeatures = () =>
    new Promise<typeof import("./lib/motion-features").default>((resolve) => {
        const events = ["pointerdown", "pointermove", "keydown", "touchstart", "focusin"] as const;
        const trigger = () => {
            for (const event of events) window.removeEventListener(event, trigger, true);
            void import("./lib/motion-features").then((module) => resolve(module.default));
        };
        for (const event of events) window.addEventListener(event, trigger, { capture: true, passive: true, once: true });
    });

export default function App({ loaderData }: Route.ComponentProps) {
    const { pathname } = useLocation();
    const paused = useSyncExternalStore(subscribeToMotionSetting, motionPaused, () => false);
    const handle = useMatches()
        .map((match) => match.handle as RouteHandle | undefined)
        .findLast((candidate) => candidate?.command);
    const command = typeof handle?.command === "function" ? handle.command(pathname) : handle?.command ?? "ls";

    return (
        <LazyMotion features={loadMotionFeatures} strict>
            {/* Reduced motion (or the motion switch) keeps fades and drops movement. */}
            <MotionConfig reducedMotion={paused ? "always" : "user"} transition={{ duration: 0.24, ease: easeOut }}>
                <NowPlayingProvider>
                    <script
                        type="application/ld+json"
                        // Escaped so no value can close the tag early.
                        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema(loaderData.origin)).replace(/</g, "\\u003c") }}
                    />
                    <Shell command={command}>
                        <Outlet />
                    </Shell>
                </NowPlayingProvider>
            </MotionConfig>
        </LazyMotion>
    );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    let title = "Something broke";
    let details = "An unexpected error occurred. Reloading the page usually helps.";
    let stack: string | undefined;

    if (isRouteErrorResponse(error)) {
        title = `${error.status}`;
        details = error.statusText || details;
    } else if (import.meta.env.DEV && error instanceof Error) {
        details = error.message;
        stack = error.stack;
    }

    return (
        <main className="mx-auto max-w-3xl p-frame font-mono text-sm">
            <h1 className="text-2xl">{title}</h1>
            <p className="mt-4 text-muted">{details}</p>
            <a href="/" className="mt-6 inline-block underline">cd ~</a>
            {stack ? <pre className="mt-6 overflow-x-auto text-xs">{stack}</pre> : null}
        </main>
    );
}
