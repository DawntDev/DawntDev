import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { planetFromMusic, type NowPlaying, type PlanetParams } from "~/lib/music";
import type { BeatClock } from "./planet";

/** Playhead reported by the on-page Spotify player. */
export type EmbedClock = Omit<BeatClock, "bpm"> & { trackId: string };

type NowPlayingState = {
    nowPlaying: NowPlaying;
    params: PlanetParams;
    beat: BeatClock | null;
    /** Beat emphasis added while the visitor plays the track on the page. */
    boost: number;
    listening: boolean;
    setEmbedClock: (clock: EmbedClock | null) => void;
};

const NowPlayingContext = createContext<NowPlayingState | null>(null);

export function NowPlayingProvider({ children }: { children: ReactNode }) {
    const [nowPlaying, setNowPlaying] = useState<NowPlaying>({ status: "offline" });
    const [embedClock, setEmbedClock] = useState<EmbedClock | null>(null);
    const arrived = useRef(false);

    // The song changes once a week, so it is asked for once per page. A tab that
    // came back to life without one asks again, in case it opened offline.
    useEffect(() => {
        const controller = new AbortController();

        const load = async () => {
            try {
                const response = await fetch("/api/now-playing", { signal: controller.signal });
                if (!response.ok) return;
                const value = (await response.json()) as NowPlaying;
                arrived.current = value.status !== "offline";
                setNowPlaying(value);
            } catch {
                // Offline or aborted: the footer stays quiet.
            }
        };

        const retry = () => {
            if (!arrived.current && document.visibilityState === "visible") void load();
        };

        void load();
        document.addEventListener("visibilitychange", retry);
        return () => {
            controller.abort();
            document.removeEventListener("visibilitychange", retry);
        };
    }, []);

    const trackId = nowPlaying.status === "offline" ? null : nowPlaying.track.id;
    // Ignore a stale player clock once the track has changed underneath it.
    const listening = Boolean(embedClock?.playing && embedClock.trackId === trackId);

    const value = useMemo<NowPlayingState>(() => {
        const params = planetFromMusic(nowPlaying, listening);
        // Nothing else drives the beat: the planet only pulses for a visitor who pressed play.
        const beat = listening && embedClock ? { ...embedClock, bpm: params.bpm } : null;
        return { nowPlaying, params, beat, boost: listening ? 0.6 : 0, listening, setEmbedClock };
    }, [nowPlaying, embedClock, listening]);

    return <NowPlayingContext value={value}>{children}</NowPlayingContext>;
}

export function useNowPlaying() {
    const state = use(NowPlayingContext);
    if (!state) throw new Error("useNowPlaying must be used inside NowPlayingProvider");
    return state;
}
