import { siteOrigin } from "~/lib/seo.server";
import type { Route } from "./+types/robots";

const AI_CRAWLERS = [
    "OAI-SearchBot",
    "GPTBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-SearchBot",
    "PerplexityBot",
    "Google-Extended",
] as const;

/**
 * Everything here is meant to be read by both search engines and AI retrieval
 * bots; only the JSON now-playing endpoint is noise for a crawler.
 */
export function loader({ request }: Route.LoaderArgs) {
    const origin = siteOrigin(request);
    const body = [
        "User-agent: *",
        "Allow: /",
        "Disallow: /api/",
        "",
        ...AI_CRAWLERS.flatMap((bot) => [`User-agent: ${bot}`, "Allow: /", "Disallow: /api/", ""]),
        `# LLM-friendly index: ${origin}/llms.txt`,
        `Sitemap: ${origin}/sitemap.xml`,
        "",
    ].join("\n");

    return new Response(body, {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
