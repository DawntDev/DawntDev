import type { MetaDescriptor } from "react-router";

export const profile = {
    name: "Juan Manuel",
    /** Used for search engines and structured data, not in the interface. */
    fullName: "Juan Manuel Hernández Villarreal",
    handle: "Dawnt",
    role: "Software Developer",
    location: "CDMX, México",
    email: "dawntdev@gmail.com",
} as const;

export const socials = [
    { id: "github", label: "GitHub", href: "https://github.com/DawntDev" },
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/juan-manuel-h-823274346/" },
    { id: "instagram", label: "Instagram", href: "https://www.instagram.com/dawntdev" },
    { id: "spotify", label: "Spotify", href: "https://open.spotify.com/user/jmanuelhv9" },
    { id: "discord", label: "MexicoDev Discord", href: "https://discord.gg/mexicodev" },
    { id: "codewars", label: "Codewars", href: "https://www.codewars.com/users/Dawnt" },
] as const;

export type SocialId = (typeof socials)[number]["id"];

/** An entry in the file list, and the pages filed under it. */
export type FileEntry = { to: string; label: string; holds?: readonly string[] };

/** The site is presented as a small file system; each route is one entry. */
export const files: readonly FileEntry[] = [
    { to: "/", label: "about-me.md" },
    { to: "/projects", label: "projects/" },
    // The Formula SAE page is filed under the trajectory that led to it.
    { to: "/trajectory", label: "trajectory.py", holds: ["/motorsports"] },
    { to: "/contact", label: "contact.md" },
];

/** Every page a crawler should know about, in the order the file list shows them. */
export const pages: readonly string[] = files.flatMap((file) => [file.to, ...(file.holds ?? [])]);

/** Route `handle` shape read by the root layout to drive the prompt. */
export type RouteHandle = { command: string | ((pathname: string) => string) };

/** The card social networks and chat apps render for a shared link. */
export const shareCard = { path: "/og.png", width: 1200, height: 630 } as const;

/**
 * What a route's `meta` receives. Passing it in is what gives a page its
 * canonical URL and share card; the origin comes from the root loader.
 */
type MetaContext = {
    location: { pathname: string };
    matches: readonly ({ loaderData?: unknown } | undefined)[];
};

export function pageMeta(title: string, description: string, context?: MetaContext): MetaDescriptor[] {
    const fullTitle = title === profile.name ? `${profile.name} · ${profile.role}` : `${title} · ${profile.name}`;
    const origin = (context?.matches[0]?.loaderData as { origin?: string } | undefined)?.origin ?? "";
    const url = origin && context ? new URL(context.location.pathname, origin).href : "";
    const card = origin ? origin + shareCard.path : "";

    return [
        { title: fullTitle },
        { name: "description", content: description },
        { property: "og:title", content: fullTitle },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: profile.name },
        { property: "og:locale", content: "en_US" },
        { name: "twitter:card", content: "summary_large_image" },
        // Only absolute URLs are worth writing: relative ones are ignored by
        // every scraper, and a wrong canonical is worse than none.
        ...(url ? [{ property: "og:url", content: url }, { tagName: "link", rel: "canonical", href: url }] : []),
        ...(card
            ? [
                { property: "og:image", content: card },
                { property: "og:image:width", content: String(shareCard.width) },
                { property: "og:image:height", content: String(shareCard.height) },
                { property: "og:image:alt", content: `${profile.name}, ${profile.role}` },
                { name: "twitter:image", content: card },
            ]
            : []),
    ];
}

/**
 * Structured data tying the site to a person, so a search for the full name has
 * something to show. The interface only ever says "Juan Manuel".
 */
export function personSchema(origin: string) {
    return {
        "@context": "https://schema.org",
        "@type": "Person",
        name: profile.fullName,
        alternateName: [profile.name, profile.handle],
        jobTitle: profile.role,
        email: `mailto:${profile.email}`,
        url: origin || undefined,
        image: origin ? origin + shareCard.path : undefined,
        address: {
            "@type": "PostalAddress",
            addressLocality: "Mexico City",
            addressRegion: "CDMX",
            addressCountry: "MX",
        },
        affiliation: [
            { "@type": "CollegeOrUniversity", name: "Universidad Nacional Autónoma de México", sameAs: "https://www.unam.mx/" },
            { "@type": "Organization", name: "UNAM Motorsports", sameAs: "https://github.com/UM-DAQ" },
            { "@type": "Organization", name: "MexicoDev", sameAs: "https://discord.gg/mexicodev" },
        ],
        knowsAbout: ["Python", "TypeScript", "FastAPI", "React", "LLM agents", "Data acquisition", "Formula SAE", "Embedded systems"],
        sameAs: socials.map((social) => social.href),
    };
}
