import { getNowPlaying } from "~/lib/now-playing.server";

export async function loader() {
    return Response.json(await getNowPlaying(), {
        headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
    });
}
