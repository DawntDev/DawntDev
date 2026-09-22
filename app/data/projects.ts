import { techs, type TechId } from "./stack";

export type Project = {
    slug: string;
    name: string;
    /** Year the work started, or "now" for ongoing work with no public repo. */
    year: number | "now";
    summary: string;
    details?: string[];
    stack: TechId[];
    links: { label: string; href: string }[];
    /** A page on this site that tells the longer story. */
    page?: string;
    featured?: boolean;
    collaborators?: string;
};

export const projects: Project[] = [
    {
        slug: "unam-motorsports-daq",
        name: "UNAM Motorsports DAQ",
        year: "now",
        featured: true,
        summary:
            "Data acquisition for UNAM’s Formula SAE car. I lead the DAQ system: CRONOS, the platform the team plans and logs its test campaigns on, and the benches that test the car’s subsystems.",
        details: [
            "CRONOS runs in production for the team: FastAPI microservices, each locked to its own Postgres role, that only talk through Redis Streams events, with a React Router frontend. Deployed with Docker on my homelab behind a Cloudflare Tunnel.",
            "Claude drafts each test campaign as tasks on the team agenda. Accepted deliverables are filed into a library with semantic search (pgvector and local multilingual embeddings), and the test log writes itself from them.",
            "Battery cell discharge bench: ESP32 firmware reading voltage and temperature, a live FastAPI dashboard with 3D views, and Jupyter analysis of the discharge curves.",
            "CAN bus bench: ESP32 firmware that sends and receives frames on a test bus.",
        ],
        stack: ["python", "fastapi", "sqlalchemy", "postgresql", "redis", "llm-apis", "typescript", "react-router", "tailwind", "motion", "docker", "proxmox", "cpp", "esp32", "platformio", "pandas", "jupyter"],
        links: [{ label: "UM-DAQ on GitHub", href: "https://github.com/UM-DAQ" }],
        page: "/motorsports",
        collaborators: "the UNAM Motorsports DAQ team",
    },
    {
        slug: "mdf",
        name: "MDF Dictionary Extractor",
        year: 2026,
        featured: true,
        summary:
            "Turns printed indigenous-language dictionary PDFs (Maya, Zapotec, Nahuatl and more) into structured MDF entries linguists can work with.",
        details: [
            "Detects text and scanned pages, falling back to Tesseract OCR automatically.",
            "A LangGraph agent structures each page against a strict Pydantic schema and flags every AI-inferred field for review.",
            "Runs on OpenAI, Anthropic, Gemini or Mistral and quotes the cost before a job starts.",
        ],
        stack: ["python", "fastapi", "pydantic", "langgraph", "llm-apis", "tesseract", "typescript", "react", "tailwind", "motion", "vite", "docker"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/mdf" }],
        collaborators: "Jesus Daniel Corona Alvarado",
    },
    {
        slug: "sre-agent",
        name: "SRE Incident Triage Agent",
        year: 2026,
        featured: true,
        summary:
            "Receives incident reports from an e-commerce store, triages them with code-aware retrieval and a multimodal LLM, then files a ticket and alerts the team.",
        details: [
            "A drop-in widget captures console logs, errors and screenshots from the storefront.",
            "LangGraph pipeline: validate, triage, create ticket, notify, with NeMo Guardrails on the input.",
            "Retrieval over the codebase with ChromaDB; traces and metrics through OpenTelemetry and Prometheus.",
        ],
        stack: ["python", "fastapi", "langgraph", "llm-apis", "chromadb", "postgresql", "sqlalchemy", "opentelemetry", "typescript", "react", "react-router", "tailwind", "motion", "docker"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/sre-agent" }],
    },
    {
        slug: "mangareader",
        name: "MangaReader",
        year: 2023,
        featured: true,
        summary: "Android app for reading manga and webcomics, with offline downloads and a personal library.",
        details: [
            "Kotlin and Jetpack Compose with Material 3, Navigation, DataStore and Coil.",
            "Backed by MangaReader Engine, a FastAPI service that scrapes and normalizes catalogs with Selenium and BeautifulSoup and stores them in PostgreSQL.",
        ],
        stack: ["kotlin", "jetpack-compose", "python", "fastapi", "sqlalchemy", "postgresql", "selenium", "beautifulsoup", "docker"],
        links: [
            { label: "App", href: "https://github.com/DawntDev/MangaReader-App" },
            { label: "Engine", href: "https://github.com/DawntDev/MangaReader-Engine" },
        ],
    },
    {
        slug: "dawntdev",
        name: "This portfolio",
        year: 2026,
        summary: "Server-rendered React Router app with a WebGL Perlin-noise planet that reacts to what I’m playing on Spotify.",
        stack: ["typescript", "react", "react-router", "tailwind", "motion", "vite", "docker"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/DawntDev" }],
    },
    {
        slug: "music-player",
        name: "MusicPlayer",
        year: 2024,
        summary: "Terminal music player written in C, with playlists grouped by genre.",
        stack: ["c"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/MusicPlayer" }],
    },
    {
        slug: "html-render",
        name: "HTML-Render",
        year: 2022,
        summary: "API that renders HTML and CSS into images. Built to learn Flask.",
        stack: ["python", "flask", "selenium"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/HTML-Render" }],
    },
    {
        slug: "enhanced-ui",
        name: "EnhancedUI",
        year: 2022,
        summary: "Browser extension to customize the new-tab page.",
        stack: ["typescript", "react", "tailwind", "motion", "vite"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/EnhancedUI" }],
    },
    {
        slug: "dictionary",
        name: "Dictionary",
        year: 2022,
        summary: "Desktop app that looks up word meanings by scraping the web, plus spelling and syllable tools.",
        stack: ["python", "beautifulsoup"],
        links: [{ label: "Repository", href: "https://github.com/DawntDev/Dictionary" }],
    },
];

/** Projects built with a tool. Tools used everywhere, like Git, match every project. */
export function projectsUsing(tech: TechId) {
    if (techs[tech].usage) return projects;
    return projects.filter((project) => project.stack.includes(tech));
}
