import { projects } from "~/data/projects";
import { siteOrigin } from "~/lib/seo.server";
import { profile, socials } from "~/lib/site";
import type { Route } from "./+types/llms";

/**
 * Concise Markdown index for AI assistants and LLM crawlers (llmstxt.org spec).
 * Generated directly from the site's data modules so it never drifts out of date.
 */
export function loader({ request }: Route.LoaderArgs) {
    const origin = siteOrigin(request);
    const url = (path: string) => new URL(path, origin).href;
    const featured = projects.filter((project) => project.featured);

    const lines = [
        `# ${profile.fullName} (${profile.handle} / ${profile.username})`,
        "",
        `> ${profile.role} in ${profile.location}, studying Computer Engineering at UNAM and leading Data Acquisition (DAQ) at UNAM Motorsports. Builds Python/FastAPI backends, TypeScript/React interfaces and ESP32 embedded telemetry benches.`,
        "",
        "## Quick Facts",
        `- Full name: ${profile.fullName} (online handle: ${profile.handle} / ${profile.username})`,
        `- Role: ${profile.role}; Data Acquisition Lead at UNAM Motorsports (Formula SAE)`,
        `- Education: Computer Engineering, Facultad de Ingeniería, Universidad Nacional Autónoma de México (UNAM)`,
        `- Location: ${profile.location}`,
        `- Email: ${profile.email}`,
        `- Community: Contributor and mentor at MexicoDev`,
        `- Complete dossier: [llms-full.txt](${url("/llms-full.txt")})`,
        "",
        "## Pages",
        `- [About (${profile.name})](${url("/")}): Overview, engineering areas (backend, embedded, interfaces) and current affiliations.`,
        `- [Projects & Tech Stack](${url("/projects")}): ${projects.length} software projects with architecture notes, repositories and interactive stack filter.`,
        `- [UNAM Motorsports DAQ & CRONOS](${url("/motorsports")}): Formula SAE data acquisition case study, CRONOS event-driven microservices platform, ESP32 benches and recorded 34-minute discharge telemetry.`,
        `- [Trajectory](${url("/trajectory")}): Timeline from self-taught Python in 2022 to UNAM, MexicoDev and UNAM Motorsports.`,
        `- [Contact](${url("/contact")}): Contact form, direct email (${profile.email}) and official profiles.`,
        "",
        "## Featured Projects",
        ...featured.map((project) => {
            const href = project.page ? url(project.page) : project.links[0]?.href ?? url("/projects");
            return `- [${project.name}](${href}) (${project.year}): ${project.summary}`;
        }),
        "",
        "## Official Profiles",
        ...socials.map((social) => `- [${social.label}](${social.href})`),
        "",
    ];

    return new Response(lines.join("\n"), {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
