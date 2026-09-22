import { siteOrigin } from "~/lib/seo.server";
import { pages } from "~/lib/site";
import type { Route } from "./+types/sitemap";

/** Built from the file list, so a new page cannot be left out of it. */
export function loader({ request }: Route.LoaderArgs) {
    const origin = siteOrigin(request);
    // Built through URL so every entry matches the page's own canonical link.
    const urls = pages.map((path) => `    <url><loc>${new URL(path, origin).href}</loc></url>`).join("\n");
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

    return new Response(body, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
