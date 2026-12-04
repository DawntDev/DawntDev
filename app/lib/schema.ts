import { profile, shareCard, socials } from "./site";

export const personId = (origin: string) => (origin ? `${origin}/#person` : "#person");
export const websiteId = (origin: string) => (origin ? `${origin}/#website` : "#website");
export const pageUrl = (origin: string, path: string) => (origin ? new URL(path, origin).href : undefined);

/**
 * Site-wide Schema.org graph emitted in the root layout so every page shares
 * stable `@id` references for the Person and WebSite entities.
 */
export function siteSchema(origin: string) {
    const discord = socials.find((s) => s.id === "discord")?.href;
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": websiteId(origin),
                url: origin || undefined,
                name: `${profile.name} (${profile.username})`,
                alternateName: ["DawntDev", "Dawnt Portfolio"],
                description:
                    "Portfolio of Juan Manuel Hernández Villarreal (Dawnt / DawntDev), software developer in Mexico City building Python/FastAPI backends, React/TypeScript apps and Formula SAE data acquisition systems.",
                inLanguage: "en",
                publisher: { "@id": personId(origin) },
            },
            {
                "@type": "Person",
                "@id": personId(origin),
                name: profile.fullName,
                givenName: profile.firstName,
                familyName: profile.lastName,
                alternateName: [profile.name, profile.handle, profile.username],
                jobTitle: profile.role,
                description:
                    "Software developer from Mexico studying Computer Engineering at UNAM and leading Data Acquisition (DAQ) at UNAM Motorsports.",
                email: `mailto:${profile.email}`,
                url: origin || undefined,
                image: origin ? origin + shareCard.path : undefined,
                knowsLanguage: ["es", "en"],
                address: {
                    "@type": "PostalAddress",
                    addressLocality: "Mexico City",
                    addressRegion: "CDMX",
                    addressCountry: "MX",
                },
                affiliation: [
                    { "@type": "CollegeOrUniversity", name: "Universidad Nacional Autónoma de México", sameAs: "https://www.unam.mx/" },
                    { "@type": "Organization", name: "UNAM Motorsports", sameAs: "https://github.com/UM-DAQ" },
                    { "@type": "Organization", name: "MexicoDev", sameAs: discord },
                ],
                knowsAbout: [
                    "Python",
                    "TypeScript",
                    "FastAPI",
                    "React",
                    "React Router",
                    "PostgreSQL",
                    "pgvector",
                    "Redis Streams",
                    "Docker",
                    "Proxmox",
                    "Linux",
                    "Microservices",
                    "Data acquisition",
                    "Formula SAE",
                    "ESP32",
                    "CAN bus",
                    "Embedded systems",
                    "Kotlin",
                    "Jetpack Compose",
                ],
                sameAs: socials.filter((s) => s.id !== "discord").map((social) => social.href),
            },
        ],
    };
}

export function breadcrumbs(origin: string, items: readonly { name: string; path: string }[]) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: pageUrl(origin, item.path),
        })),
    };
}

export function homePageSchema(origin: string) {
    return {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: pageUrl(origin, "/"),
        name: `${profile.name} · ${profile.role}`,
        isPartOf: { "@id": websiteId(origin) },
        mainEntity: { "@id": personId(origin) },
        inLanguage: "en",
    };
}

export function trajectoryPageSchema(origin: string) {
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "AboutPage",
                url: pageUrl(origin, "/trajectory"),
                name: `Trajectory · ${profile.name}`,
                description:
                    "Career and learning trajectory of Juan Manuel Hernández Villarreal (Dawnt): from self-taught Python in 2022 to UNAM Computer Engineering, MexicoDev community work and leading DAQ at UNAM Motorsports.",
                isPartOf: { "@id": websiteId(origin) },
                mainEntity: { "@id": personId(origin) },
                inLanguage: "en",
            },
            breadcrumbs(origin, [
                { name: "Home", path: "/" },
                { name: "Trajectory", path: "/trajectory" },
            ]),
        ],
    };
}

export function contactPageSchema(origin: string) {
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "ContactPage",
                url: pageUrl(origin, "/contact"),
                name: `Contact · ${profile.name}`,
                description: `Contact Juan Manuel Hernández Villarreal (${profile.handle}) at ${profile.email} or via GitHub and LinkedIn.`,
                isPartOf: { "@id": websiteId(origin) },
                mainEntity: { "@id": personId(origin) },
                inLanguage: "en",
            },
            breadcrumbs(origin, [
                { name: "Home", path: "/" },
                { name: "Contact", path: "/contact" },
            ]),
        ],
    };
}
