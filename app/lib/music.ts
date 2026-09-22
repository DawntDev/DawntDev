export type Track = {
    id: string;
    name: string;
    artists: string[];
    album: string;
    url: string;
};

/** Subset of the classic Spotify audio features, served by ReccoBeats. */
export type AudioFeatures = {
    tempo: number;
    energy: number;
    valence: number;
    danceability: number;
    acousticness: number;
    loudness: number;
};

export type NowPlaying =
    | { status: "offline" }
    | {
        /** The track played most over Spotify's shortest window, about four weeks. */
        status: "top";
        track: Track;
        features: AudioFeatures | null;
    };

/** Everything the planet shader needs; interpolated on the client between songs. */
export type PlanetParams = {
    seed: number;
    relief: number;
    frequency: number;
    warp: number;
    spin: number;
    drift: number;
    bpm: number;
    pulse: number;
    energy: number;
};

export const idlePlanet: PlanetParams = {
    seed: 2.4,
    relief: 0.62,
    frequency: 1.55,
    warp: 0.35,
    spin: 0.025,
    drift: 0.02,
    bpm: 0,
    pulse: 0,
    energy: 0,
};

/** `listening` marks a visitor playing the track on the page, which is what wakes the planet up. */
export function planetFromMusic(nowPlaying: NowPlaying, listening = false): PlanetParams {
    if (nowPlaying.status === "offline") return idlePlanet;

    const hash = fnv1a(nowPlaying.track.id);
    // Songs without published features still get their own stable planet.
    const features = nowPlaying.features ?? featuresFromHash(hash);

    return {
        seed: (hash % 6000) / 1000,
        relief: 0.45 + features.energy * 0.55,
        frequency: 1.0 + features.danceability * 0.9 + (1 - features.acousticness) * 0.3,
        warp: 0.15 + (1 - features.valence) * 0.7,
        spin: 0.02 + (features.tempo / 200) * (listening ? 0.06 : 0.02),
        drift: listening ? 0.04 + features.energy * 0.08 : 0.02,
        bpm: listening ? features.tempo : 0,
        pulse: listening ? 0.4 + features.danceability * 0.6 : 0,
        energy: listening ? features.energy : 0,
    };
}

function featuresFromHash(hash: number): AudioFeatures {
    const unit = (shift: number) => ((hash >>> shift) & 0xff) / 255;
    return {
        tempo: 80 + unit(0) * 80,
        energy: unit(8),
        valence: unit(16),
        danceability: unit(24),
        acousticness: 1 - unit(4),
        loudness: -18 + unit(12) * 14,
    };
}

function fnv1a(value: string) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
}
