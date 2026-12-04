import { benches, cronos, log, stateLabels, subsystems } from "~/data/motorsports";
import { projects } from "~/data/projects";
import { techGroups, techs } from "~/data/stack";
import { run } from "~/data/telemetry";
import { trajectory } from "~/data/trajectory";
import { siteOrigin } from "~/lib/seo.server";
import { profile, socials } from "~/lib/site";
import type { Route } from "./+types/llms-full";

/**
 * Full plain-Markdown reference for AI search engines and coding/research agents.
 * Contains every structured fact published on the site in one clean document.
 */
export function loader({ request }: Route.LoaderArgs) {
    const origin = siteOrigin(request);
    const url = (path: string) => new URL(path, origin).href;

    const lines: string[] = [
        `# ${profile.fullName} (${profile.handle} / ${profile.username}) — Complete Portfolio Reference`,
        "",
        `> ${profile.role} based in ${profile.location}. Computer Engineering student at UNAM (Universidad Nacional Autónoma de México), Data Acquisition (DAQ) Lead at UNAM Motorsports (Formula SAE), and contributor at MexicoDev.`,
        "",
        `- Website: ${origin}`,
        `- Summary index: ${url("/llms.txt")}`,
        `- Email: ${profile.email}`,
        `- Location: ${profile.location}`,
        "",
        "## Core Engineering Areas",
        "- **Backend**: Python and FastAPI REST APIs, PostgreSQL via SQLAlchemy (including pgvector semantic search), event-driven microservices over Redis Streams, catalog scrapers, and self-hosted Docker services on Linux/Proxmox.",
        "- **Embedded & Telemetry**: C++ ESP32 firmware (PlatformIO) reading voltage, current and thermocouples over CAN, I²C and UART for Formula SAE validation benches.",
        "- **Interfaces**: TypeScript, React, React Router (SSR), Tailwind CSS and Motion for telemetry dashboards, campaign tools and web apps.",
        "",
        "## Projects",
        ...projects.flatMap((project) => {
            const stackNames = project.stack.map((id) => techs[id].name).join(", ");
            const links = [
                ...(project.page ? [`Case study: ${url(project.page)}`] : []),
                ...project.links.map((link) => `${link.label}: ${link.href}`),
            ].join(" | ");
            return [
                `### ${project.name} (${project.year})`,
                project.collaborators ? `- Collaborators: ${project.collaborators}` : "",
                `- Summary: ${project.summary}`,
                ...(project.details ?? []).map((detail) => `- Detail: ${detail}`),
                `- Stack: ${stackNames}`,
                links ? `- Links: ${links}` : "",
                "",
            ].filter((line, index, arr) => !(line === "" && arr[index - 1] === ""));
        }),
        "## UNAM Motorsports — Data Acquisition & CRONOS Case Study",
        `URL: ${url("/motorsports")}`,
        "",
        "### Instrumented Subsystems",
        ...subsystems.map(
            (sub) => `- **${sub.name}** (${stateLabels[sub.state]}): ${sub.measures} ${sub.detail}`,
        ),
        "",
        "### Recorded Battery Pack Discharge Run (./run.csv)",
        `- Duration: ${Math.round(run.seconds / 60)} minutes (${run.samples.toLocaleString("en-US")} samples at 1 Hz)`,
        `- Pack voltage drop: ${run.startVolts} V to ${run.endVolts} V`,
        `- Peak cell temperature: ${run.peakCelsius} °C (${run.faultyReadings} faulty thermocouple readings filtered out)`,
        `- Energy delivered: ${run.ampHours} Ah / ${run.wattHours} Wh`,
        "",
        "### CRONOS Platform Architecture",
        "- Production event-driven platform for planning and logging Formula SAE test campaigns, deployed on a self-hosted Proxmox homelab behind a Cloudflare Tunnel.",
        `- Production facts: ${cronos.facts.map((fact) => `${fact.value} ${fact.label}`).join(" · ")}`,
        ...cronos.services.map((service) => `- Service \`${service.name}\` (owns ${service.owns}): ${service.note}`),
        ...cronos.decisions.map((decision) => `- Architecture decision — ${decision.title}: ${decision.body}`),
        "",
        "### Hardware Test Benches",
        ...benches.map((bench) => `- **${bench.name}** (${bench.hardware}): ${bench.body} (${bench.href})`),
        "",
        "### Season Log",
        ...log.map((entry) => `- ${entry.date} — ${entry.title}: ${entry.body}`),
        "",
        "## Technical Stack",
        ...techGroups.flatMap((group) => [
            `### ${group.id}`,
            ...group.items.map((id) => {
                const tech = techs[id];
                return `- **${tech.name}**${tech.learning ? " (learning)" : ""}: ${tech.note}`;
            }),
            "",
        ]),
        "## Trajectory",
        ...trajectory.flatMap((chapter) => [
            `### ${chapter.year}`,
            ...chapter.milestones.map(
                (milestone) =>
                    `- [${milestone.kind}] **${milestone.title}**: ${milestone.detail}${milestone.href ? ` (${milestone.href.startsWith("http") ? milestone.href : url(milestone.href)})` : ""}`,
            ),
            "",
        ]),
        "## Contact & Official Profiles",
        `- Direct email: ${profile.email}`,
        `- Contact page: ${url("/contact")}`,
        ...socials.map((social) => `- ${social.label}: ${social.href}`),
        "",
    ];

    return new Response(lines.join("\n"), {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
        },
    });
}
