import { siteOrigin } from "~/lib/seo.server";
import { pages } from "~/lib/site";
import type { Route } from "./+types/sitemap";

const priorities: Record<string, string> = {
    "/": "1.0",
    "/projects": "0.9",
    "/motorsports": "0.9",
    "/trajectory": "0.8",
    "/contact": "0.7",
};

const LAST_MOD = "2026-12-03";

/** Built from the file list, so a new page cannot be left out of it. */
export function loader({ request }: Route.LoaderArgs) {
    const origin = siteOrigin(request);
    // Built through URL so every entry matches the page's own canonical link.
    const urls = pages
        .map((path) => {
            const loc = new URL(path, origin).href;
            const priority = priorities[path] ?? "0.6";
            return `    <url><loc>${loc}</loc><lastmod>${LAST_MOD}</lastmod><priority>${priority}</priority></url>`;
        })
        .join("\n");
    const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

    return new Response(body, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
