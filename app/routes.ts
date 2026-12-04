import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route("projects", "routes/projects.tsx"),
    route("motorsports", "routes/motorsports.tsx"),
    route("tech-stack", "routes/tech-stack.tsx"),
    route("trajectory", "routes/trajectory.tsx"),
    route("contact", "routes/contact.tsx"),
    route("api/now-playing", "routes/api.now-playing.ts"),
    route("robots.txt", "routes/robots.ts"),
    route("sitemap.xml", "routes/sitemap.ts"),
    route("llms.txt", "routes/llms.ts"),
    route("llms-full.txt", "routes/llms-full.ts"),
    route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
