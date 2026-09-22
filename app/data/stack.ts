import type { IconType } from "react-icons";
import {
    SiC,
    SiCplusplus,
    SiDocker,
    SiEspressif,
    SiFastapi,
    SiFlask,
    SiGit,
    SiJetpackcompose,
    SiJupyter,
    SiKotlin,
    SiLanggraph,
    SiLinux,
    SiNumpy,
    SiOpentelemetry,
    SiPandas,
    SiPlatformio,
    SiPlotly,
    SiPostgresql,
    SiProxmox,
    SiPydantic,
    SiPython,
    SiReact,
    SiReactrouter,
    SiRedis,
    SiRust,
    SiScikitlearn,
    SiSelenium,
    SiSqlalchemy,
    SiTailwindcss,
    SiTypescript,
    SiVite,
} from "react-icons/si";

export const techIds = [
    "python", "typescript", "kotlin", "c", "cpp", "rust",
    "react", "react-router", "tailwind", "motion", "vite",
    "fastapi", "flask", "pydantic", "sqlalchemy", "postgresql", "redis",
    "langgraph", "llm-apis", "chromadb",
    "pandas", "numpy", "scikit-learn", "plotly", "jupyter",
    "beautifulsoup", "selenium", "playwright", "tesseract",
    "jetpack-compose",
    "esp32", "platformio",
    "git", "docker", "linux", "proxmox", "opentelemetry",
] as const;

export type TechId = (typeof techIds)[number];

export type Tech = {
    name: string;
    /** Brand mark from Simple Icons; techs without one render `monogram`. */
    icon?: IconType;
    monogram?: string;
    note: string;
    related: TechId[];
    learning?: boolean;
    /** First year used, for tools not tied to specific projects. */
    since?: number;
    /** Where it is used, for tools that are part of every project. */
    usage?: string;
};

export const techs: Record<TechId, Tech> = {
    "python": {
        name: "Python",
        icon: SiPython,
        note: "My default language: APIs, scrapers, data pipelines and LLM agents.",
        related: ["fastapi", "pydantic", "langgraph", "pandas", "beautifulsoup"],
    },
    "typescript": {
        name: "TypeScript",
        icon: SiTypescript,
        note: "Everything that runs in a browser, including this site.",
        related: ["react", "react-router", "tailwind", "vite"],
    },
    "kotlin": {
        name: "Kotlin",
        icon: SiKotlin,
        note: "Native Android apps.",
        related: ["jetpack-compose"],
    },
    "c": {
        name: "C",
        icon: SiC,
        note: "Low-level practice: memory, pointers and hand-rolled data structures.",
        related: ["cpp", "linux"],
    },
    "cpp": {
        name: "C++",
        icon: SiCplusplus,
        note: "Firmware for the DAQ test benches, on ESP32 with the Arduino framework.",
        related: ["esp32", "platformio", "c"],
    },
    "rust": {
        name: "Rust",
        icon: SiRust,
        note: "Learning it on the side for systems work and fast CLIs. Nothing shipped yet.",
        related: ["c", "linux"],
        learning: true,
    },
    "react": {
        name: "React",
        icon: SiReact,
        note: "Component model behind every web interface I build.",
        related: ["typescript", "react-router", "tailwind", "motion"],
    },
    "react-router": {
        name: "React Router",
        icon: SiReactrouter,
        note: "Full-stack React framework: loaders, actions and server rendering.",
        related: ["react", "typescript", "vite"],
    },
    "tailwind": {
        name: "Tailwind CSS",
        icon: SiTailwindcss,
        note: "Styling system for my recent web projects.",
        related: ["react", "typescript"],
    },
    "motion": {
        name: "Motion",
        monogram: "mo",
        note: "Interface animation in React: enter and exit transitions, layout, gestures.",
        related: ["react", "typescript"],
    },
    "vite": {
        name: "Vite",
        icon: SiVite,
        note: "Dev server and bundler for all my frontend work.",
        related: ["typescript", "react", "react-router"],
    },
    "fastapi": {
        name: "FastAPI",
        icon: SiFastapi,
        note: "Go-to for Python APIs: typed, async and self-documenting.",
        related: ["python", "pydantic", "sqlalchemy", "docker"],
    },
    "flask": {
        name: "Flask",
        icon: SiFlask,
        note: "Where I learned to build APIs.",
        related: ["python", "selenium"],
    },
    "pydantic": {
        name: "Pydantic",
        icon: SiPydantic,
        note: "Schemas for API payloads and for structured LLM output.",
        related: ["fastapi", "langgraph", "python"],
    },
    "sqlalchemy": {
        name: "SQLAlchemy",
        icon: SiSqlalchemy,
        note: "ORM layer between Python services and PostgreSQL.",
        related: ["postgresql", "fastapi", "python"],
    },
    "postgresql": {
        name: "PostgreSQL",
        icon: SiPostgresql,
        note: "Default database for anything that needs to persist, pgvector included when search has to understand meaning.",
        related: ["sqlalchemy", "fastapi", "redis", "docker"],
    },
    "redis": {
        name: "Redis",
        icon: SiRedis,
        note: "Event bus between services with Redis Streams, so no service reads another one’s database.",
        related: ["fastapi", "postgresql", "docker"],
    },
    "langgraph": {
        name: "LangGraph",
        icon: SiLanggraph,
        note: "Agent pipelines as explicit graphs, so every step can be validated and traced.",
        related: ["llm-apis", "pydantic", "chromadb", "python"],
    },
    "llm-apis": {
        name: "LLM APIs",
        monogram: "llm",
        note: "OpenAI, Anthropic, Gemini and Mistral behind one interface, picked per task and cost.",
        related: ["langgraph", "pydantic", "chromadb"],
    },
    "chromadb": {
        name: "ChromaDB",
        monogram: "ch",
        note: "Vector store for retrieval over codebases and documents.",
        related: ["langgraph", "llm-apis"],
    },
    "pandas": {
        name: "pandas",
        icon: SiPandas,
        note: "Cleaning and reshaping sensor logs and tabular data.",
        related: ["numpy", "jupyter", "plotly", "python"],
    },
    "numpy": {
        name: "NumPy",
        icon: SiNumpy,
        note: "Numerical work under most of my data code.",
        related: ["pandas", "scikit-learn", "python"],
    },
    "scikit-learn": {
        name: "scikit-learn",
        icon: SiScikitlearn,
        note: "Classic models for quick baselines and analysis.",
        related: ["numpy", "pandas", "jupyter"],
    },
    "plotly": {
        name: "Plotly",
        icon: SiPlotly,
        note: "Interactive charts for exploring telemetry.",
        related: ["pandas", "jupyter"],
    },
    "jupyter": {
        name: "Jupyter",
        icon: SiJupyter,
        note: "Scratchpad for analysis before it turns into code.",
        related: ["pandas", "plotly", "scikit-learn"],
    },
    "beautifulsoup": {
        name: "BeautifulSoup",
        monogram: "bs4",
        note: "HTML parsing for scrapers.",
        related: ["selenium", "playwright", "python"],
    },
    "selenium": {
        name: "Selenium",
        icon: SiSelenium,
        note: "Browser automation for pages that only render with JavaScript.",
        related: ["beautifulsoup", "playwright", "python"],
    },
    "playwright": {
        name: "Playwright",
        monogram: "pw",
        note: "Modern browser automation and end-to-end checks.",
        related: ["selenium", "beautifulsoup", "typescript"],
    },
    "tesseract": {
        name: "Tesseract OCR",
        monogram: "ocr",
        note: "Fallback text extraction for scanned documents.",
        related: ["python", "langgraph"],
    },
    "jetpack-compose": {
        name: "Jetpack Compose",
        icon: SiJetpackcompose,
        note: "Declarative UI for Android.",
        related: ["kotlin"],
    },
    "esp32": {
        name: "ESP32",
        icon: SiEspressif,
        note: "Microcontroller behind the DAQ test benches: ADCs, thermocouples and a CAN transceiver.",
        related: ["cpp", "platformio"],
    },
    "platformio": {
        name: "PlatformIO",
        icon: SiPlatformio,
        note: "Builds and flashes the bench firmware, with one config per board.",
        related: ["esp32", "cpp"],
    },
    "git": {
        name: "Git",
        icon: SiGit,
        note: "Version control for everything I write.",
        related: ["docker", "linux"],
        since: 2022,
        usage: "Every project on this site.",
    },
    "docker": {
        name: "Docker",
        icon: SiDocker,
        note: "Packaging services so they run the same on my laptop and on a server.",
        related: ["linux", "postgresql", "fastapi", "proxmox"],
    },
    "linux": {
        name: "Linux",
        icon: SiLinux,
        note: "Daily driver for development and self-hosting.",
        related: ["docker", "proxmox", "git"],
    },
    "proxmox": {
        name: "Proxmox",
        icon: SiProxmox,
        note: "Hypervisor for my homelab: VMs and containers for self-hosted services.",
        related: ["linux", "docker"],
    },
    "opentelemetry": {
        name: "OpenTelemetry",
        icon: SiOpentelemetry,
        note: "Traces and metrics to see what a service is doing in production.",
        related: ["docker", "fastapi"],
    },
};

export const techGroups: { id: string; items: TechId[] }[] = [
    { id: "languages", items: ["python", "typescript", "kotlin", "c", "cpp", "rust"] },
    { id: "web", items: ["react", "react-router", "tailwind", "motion", "vite"] },
    { id: "backend", items: ["fastapi", "flask", "pydantic", "sqlalchemy", "postgresql", "redis"] },
    { id: "ai-agents", items: ["langgraph", "llm-apis", "chromadb"] },
    { id: "data", items: ["pandas", "numpy", "scikit-learn", "plotly", "jupyter"] },
    { id: "automation", items: ["beautifulsoup", "selenium", "playwright", "tesseract"] },
    { id: "mobile", items: ["jetpack-compose"] },
    { id: "embedded", items: ["esp32", "platformio"] },
    { id: "infra", items: ["git", "docker", "linux", "proxmox", "opentelemetry"] },
];

export function isTechId(value: string | null): value is TechId {
    return value !== null && Object.hasOwn(techs, value);
}

export function groupOf(id: TechId) {
    return techGroups.find((group) => group.items.includes(id))!.id;
}
