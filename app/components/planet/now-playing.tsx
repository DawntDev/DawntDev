import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PiSpotifyLogoFill } from "react-icons/pi";
import { useNowPlaying } from "./now-playing-context";
import { loadSpotifyIframeApi, type EmbedController } from "./spotify-embed";

const easeOut = [0.23, 1, 0.32, 1] as const;

export function NowPlaying() {
    const { nowPlaying, listening, setEmbedClock } = useNowPlaying();
    const [open, setOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const slot = useRef<HTMLDivElement>(null);
    const player = useRef<EmbedController | null>(null);
    const trackIdRef = useRef<string | null>(null);
    const loadedTrackRef = useRef<string | null>(null);

    const track = nowPlaying.status === "offline" ? null : nowPlaying.track;
    const trackId = track?.id ?? null;

    useEffect(() => {
        trackIdRef.current = trackId;
    }, [trackId]);

    // Build the player on first open, then resume or retarget when opened again.
    useEffect(() => {
        if (!open || !trackId) return;
        const uri = `spotify:track:${trackId}`;
        if (player.current) {
            if (loadedTrackRef.current !== trackId) {
                player.current.loadUri(uri);
                loadedTrackRef.current = trackId;
            }
            player.current.play();
            return;
        }

        let cancelled = false;
        loadSpotifyIframeApi()
            .then((api) => {
                if (cancelled || !slot.current) return;
                const host = document.createElement("div");
                slot.current.replaceChildren(host);
                api.createController(host, { uri, width: "100%", height: 80 }, (controller) => {
                    if (cancelled) return controller.destroy();
                    player.current = controller;
                    loadedTrackRef.current = trackId;
                    controller.addListener("ready", () => controller.play());
                    controller.addListener("playback_update", ({ data }) => {
                        setEmbedClock({
                            trackId: trackIdRef.current ?? "",
                            playing: !data.isPaused && !data.isBuffering,
                            positionMs: data.position,
                            at: performance.now(),
                        });
                    });
                });
            })
            .catch((reason: Error) => setError(reason.message));

        return () => {
            cancelled = true;
        };
    }, [open, trackId, setEmbedClock]);

    useEffect(() => () => player.current?.destroy(), []);

    // The player's iframe unmounts with the chip when the track goes away; start fresh next time.
    useEffect(() => {
        if (trackId) return;
        player.current?.destroy();
        player.current = null;
        loadedTrackRef.current = null;
        setOpen(false);
    }, [trackId]);

    const close = () => {
        player.current?.pause();
        setOpen(false);
    };

    // Escape closes the player even when focus is still on the page, not in the iframe.
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            player.current?.pause();
            setOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [open]);

    if (!track) return null;

    return (
        <div className="static flex min-w-0 items-center md:relative">
            <AnimatePresence mode="wait" initial={false}>
                <m.button
                    key={track.id}
                    type="button"
                    onClick={() => (open ? close() : setOpen(true))}
                    aria-expanded={open}
                    aria-controls="spotify-player"
                    aria-label={
                        open
                            ? `Close Spotify player: ${track.name}`
                            : `Play ${track.name} by ${track.artists.join(", ")}`
                    }
                    className="-my-1.5 flex min-w-0 items-center gap-2 py-1.5 text-left underline-offset-4 transition-transform duration-150 ease-out hover:underline active:scale-[0.98] md:my-0 md:py-0"
                    initial={{ opacity: 0, transform: "translateY(4px)" }}
                    animate={{ opacity: 1, transform: "translateY(0px)" }}
                    exit={{ opacity: 0, transform: "translateY(-4px)" }}
                    transition={{ duration: 0.2, ease: easeOut }}
                >
                    <PiSpotifyLogoFill aria-hidden className={listening ? "shrink-0 text-spotify" : "shrink-0"} />
                    <Equalizer active={listening} />
                    <span className="hidden shrink-0 text-muted sm:inline">On repeat</span>
                    <span className="truncate">
                        <span className="font-semibold">{track.name}</span>{" "}
                        <span className="text-muted">{track.artists.join(", ")}</span>
                    </span>
                </m.button>
            </AnimatePresence>

            <m.div
                id="spotify-player"
                role="dialog"
                aria-label={`Spotify player: ${track.name}`}
                inert={!open}
                className="absolute inset-x-0 bottom-full mb-3 origin-bottom md:inset-x-auto md:left-0 md:w-[min(22rem,calc(100vw-2*var(--spacing-gutter)))] md:origin-bottom-left"
                initial={false}
                animate={open ? { opacity: 1, transform: "scale(1)" } : { opacity: 0, transform: "scale(0.96)" }}
                transition={{ duration: open ? 0.2 : 0.15, ease: easeOut }}
                style={{ pointerEvents: open ? "auto" : "none" }}
            >
                {error ? (
                    <p className="border border-line bg-paper p-3">
                        {error} <a className="underline" href={track.url} target="_blank" rel="noreferrer">Open in Spotify</a>
                    </p>
                ) : (
                    <div ref={slot} className="h-20 overflow-hidden rounded-xl bg-ink/5" />
                )}
            </m.div>
        </div>
    );
}

function Equalizer({ active }: { active: boolean }) {
    return (
        <span aria-hidden data-active={active} className="equalizer flex h-2.5 shrink-0 items-end gap-px">
            <span />
            <span />
            <span />
        </span>
    );
}
