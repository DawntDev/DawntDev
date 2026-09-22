export type PlaybackUpdate = {
    isPaused: boolean;
    isBuffering: boolean;
    duration: number;
    position: number;
};

export type EmbedController = {
    loadUri(uri: string): void;
    play(): void;
    pause(): void;
    destroy(): void;
    addListener(event: "ready", callback: () => void): void;
    addListener(event: "playback_update", callback: (event: { data: PlaybackUpdate }) => void): void;
};

type IFrameApi = {
    createController(
        element: HTMLElement,
        options: { uri: string; width?: number | string; height?: number | string },
        callback: (controller: EmbedController) => void,
    ): void;
};

declare global {
    interface Window {
        onSpotifyIframeApiReady?: (api: IFrameApi) => void;
    }
}

let api: Promise<IFrameApi> | null = null;

/** Loads Spotify's iFrame API on first use, so visitors who never press play never fetch it. */
export function loadSpotifyIframeApi() {
    api ??= new Promise<IFrameApi>((resolve, reject) => {
        window.onSpotifyIframeApiReady = resolve;
        const script = document.createElement("script");
        script.src = "https://open.spotify.com/embed/iframe-api/v1";
        script.async = true;
        script.onerror = () => {
            api = null;
            script.remove();
            reject(new Error("Could not load the Spotify player."));
        };
        document.body.append(script);
    });
    return api;
}
