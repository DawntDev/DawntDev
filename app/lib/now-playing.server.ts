import type { AudioFeatures, NowPlaying } from "./music";
import { fetchTopTrack, SpotifyRateLimitError } from "./spotify.server";

/** How long a favourite stands. Spotify's own window is four weeks wide. */
const WEEK_MS = 7 * 24 * 60 * 60_000;
/** After a failure, leave Spotify alone for an hour rather than retry on every visit. */
const RETRY_MS = 60 * 60_000;
const FEATURES_LIMIT = 500;

let cached: { value: NowPlaying; expiresAt: number } | null = null;
let lastGood: NowPlaying | null = null;
let inflight: Promise<NowPlaying> | null = null;
const featureCache = new Map<string, AudioFeatures | null>();

/**
 * Shared by every visitor, and asked for once a week: the answer is the same
 * song for days, and Spotify's development-mode quota is per account, small,
 * and unforgiving.
 */
export function getNowPlaying(): Promise<NowPlaying> {
    if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value);
    inflight ??= load().finally(() => {
        inflight = null;
    });
    return inflight;
}

async function load(): Promise<NowPlaying> {
    try {
        const track = await fetchTopTrack();
        const value: NowPlaying = track
            ? { status: "top", track, features: await audioFeatures(track.id) }
            : { status: "offline" };
        cached = { value, expiresAt: Date.now() + WEEK_MS };
        // An answered "nothing" is as authoritative as an answered song.
        lastGood = track ? value : null;
        return value;
    } catch (error) {
        console.error("[now-playing]", error instanceof Error ? error.message : error);
        // Keep last week's song rather than empty the footer over a bad hour.
        const value = lastGood ?? { status: "offline" };
        const retryMs = error instanceof SpotifyRateLimitError ? error.retryAfterSeconds * 1000 : RETRY_MS;
        cached = { value, expiresAt: Date.now() + retryMs };
        return value;
    }
}

/**
 * Spotify retired /audio-features for new apps in 2024; ReccoBeats serves the
 * same fields keyed by Spotify track id. Coverage is partial, so misses are fine.
 */
async function audioFeatures(trackId: string): Promise<AudioFeatures | null> {
    if (featureCache.has(trackId)) return featureCache.get(trackId)!;

    try {
        const response = await fetch(`https://api.reccobeats.com/v1/audio-features?ids=${trackId}`, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(4000),
        });
        if (!response.ok) return null;
        const body = (await response.json()) as { content?: AudioFeatures[] };
        const hit = body.content?.[0];
        const features = hit
            ? {
                tempo: hit.tempo,
                energy: hit.energy,
                valence: hit.valence,
                danceability: hit.danceability,
                acousticness: hit.acousticness,
                loudness: hit.loudness,
            }
            : null;

        if (featureCache.size >= FEATURES_LIMIT) {
            featureCache.delete(featureCache.keys().next().value!);
        }
        featureCache.set(trackId, features);
        return features;
    } catch {
        return null;
    }
}
