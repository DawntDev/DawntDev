import { siteOrigin } from "~/lib/seo.server";
import type { Route } from "./+types/robots";

/** Everything here is meant to be read; only the JSON endpoint is noise for a crawler. */
export function loader({ request }: Route.LoaderArgs) {
    const body = ["User-agent: *", "Allow: /", "Disallow: /api/", "", `Sitemap: ${siteOrigin(request)}/sitemap.xml`, ""].join("\n");

    return new Response(body, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
