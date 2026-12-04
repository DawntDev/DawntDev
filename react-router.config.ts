import type { Config } from "@react-router/dev/config";

// Normal builds (local dev, Docker, homelab deploy.sh) stay pure SSR.
// Setting STATIC_BUILD=1 (used only by the soymxdev GitHub Actions workflow)
// also prerenders every public route into build/client/ for static hosting.
const staticBuild = process.env.STATIC_BUILD === "1";

export default {
    ssr: true,
    // Behind Cloudflare Tunnel, Express sees http:// while browsers send Origin: https://.
    allowedActionOrigins: ["me.dawnt-lab.dev"],
    ...(staticBuild
        ? {
            routeDiscovery: { mode: "initial" as const },
            prerender: [
                "/",
                "/projects",
                "/motorsports",
                "/trajectory",
                "/contact",
                "/robots.txt",
                "/sitemap.xml",
                "/llms.txt",
                "/llms-full.txt",
            ],
        }
        : {}),
} satisfies Config;
