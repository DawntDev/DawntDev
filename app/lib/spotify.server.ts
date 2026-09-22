import type { Track } from "./music";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API_URL = "https://api.spotify.com/v1";
/** The shortest window Spotify offers: roughly the last four weeks. */
const TOP_TRACK = "/me/top/tracks?time_range=short_term&limit=1";

type Credentials = { clientId: string; clientSecret: string; refreshToken: string };

type SpotifyTrack = {
    id: string;
    name: string;
    external_urls: { spotify: string };
    artists: { name: string }[];
    album: { name: string };
};

export class SpotifyRateLimitError extends Error {
    readonly retryAfterSeconds: number;

    constructor(retryAfterSeconds: number) {
        super(`Spotify rate limit, retry after ${retryAfterSeconds}s`);
        this.retryAfterSeconds = retryAfterSeconds;
    }
}

class SpotifyAuthError extends Error {}

let accessToken: { value: string; expiresAt: number } | null = null;
// Spotify may rotate the refresh token; keep the newest one for this process.
let rotatedRefreshToken: string | null = null;

function credentials(): Credentials | null {
    const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = process.env;
    if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) return null;
    return {
        clientId: SPOTIFY_CLIENT_ID,
        clientSecret: SPOTIFY_CLIENT_SECRET,
        refreshToken: rotatedRefreshToken ?? SPOTIFY_REFRESH_TOKEN,
    };
}

async function getAccessToken(creds: Credentials) {
    if (accessToken && accessToken.expiresAt > Date.now() + 30_000) return accessToken.value;

    const response = await fetch(TOKEN_URL, {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: creds.refreshToken }),
        signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
        // Refresh tokens expire six months after authorization; run `pnpm spotify:auth` again.
        throw new Error(`Spotify token refresh failed with ${response.status}`);
    }

    const body = (await response.json()) as { access_token: string; expires_in: number; refresh_token?: string };
    accessToken = { value: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
    if (body.refresh_token) rotatedRefreshToken = body.refresh_token;
    return accessToken.value;
}

async function spotifyGet(path: string, token: string) {
    const response = await fetch(`${API_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000),
    });
    if (response.status === 429) {
        throw new SpotifyRateLimitError(Number(response.headers.get("Retry-After") ?? 60));
    }
    if (response.status === 401) throw new SpotifyAuthError("Spotify rejected the access token");
    if (response.status === 403) {
        // A token issued before `user-top-read` was asked for. Re-run `pnpm spotify:auth`.
        throw new Error(`Spotify ${path} is outside the token's scopes`);
    }
    if (response.status === 204) return null;
    if (!response.ok) throw new Error(`Spotify ${path} responded with ${response.status}`);
    return response.json();
}

function toTrack(item: SpotifyTrack): Track {
    return {
        id: item.id,
        name: item.name,
        artists: item.artists.map((artist) => artist.name),
        album: item.album.name,
        url: item.external_urls.spotify,
    };
}

/** The track the owner has played most lately. Asked for once a week; see now-playing.server.ts. */
export async function fetchTopTrack(): Promise<Track | null> {
    const creds = credentials();
    if (!creds) return null;
    try {
        return await readTopTrack(await getAccessToken(creds));
    } catch (error) {
        if (!(error instanceof SpotifyAuthError)) throw error;
        // The cached token was revoked or expired early: refresh once and retry.
        accessToken = null;
        return readTopTrack(await getAccessToken(creds));
    }
}

async function readTopTrack(token: string): Promise<Track | null> {
    const top = (await spotifyGet(TOP_TRACK, token)) as { items: SpotifyTrack[] } | null;
    const favourite = top?.items[0];
    return favourite ? toTrack(favourite) : null;
}
