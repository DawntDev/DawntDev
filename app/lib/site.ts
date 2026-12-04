import type { MetaDescriptor } from "react-router";

export const profile = {
    name: "Juan Manuel",
    /** Used for search engines and structured data, not in the interface. */
    fullName: "Juan Manuel Hernández Villarreal",
    firstName: "Juan Manuel",
    lastName: "Hernández Villarreal",
    handle: "Dawnt",
    username: "DawntDev",
    role: "Software Developer",
    location: "CDMX, México",
    email: "me@dawnt-lab.dev",
} as const;

export const socials = [
    { id: "github", label: "GitHub", href: "https://github.com/DawntDev" },
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/dawntdev/" },
    { id: "instagram", label: "Instagram", href: "https://www.instagram.com/dawntdev" },
    { id: "spotify", label: "Spotify", href: "https://open.spotify.com/user/jmanuelhv9" },
    { id: "discord", label: "MexicoDev Discord", href: "https://discord.gg/n5fWMEzdj" },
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

type PageMetaOptions = {
    type?: "website" | "profile" | "article";
    noIndex?: boolean;
};

export function pageMeta(
    title: string,
    description: string,
    context?: MetaContext,
    options: PageMetaOptions = {},
): MetaDescriptor[] {
    const { type = "website", noIndex = false } = options;
    const fullTitle = title === profile.name ? `${profile.name} · ${profile.role}` : `${title} · ${profile.name}`;
    const origin = (context?.matches[0]?.loaderData as { origin?: string } | undefined)?.origin ?? "";
    const url = origin && context ? new URL(context.location.pathname, origin).href : "";
    const card = origin ? origin + shareCard.path : "";
    const imageAlt = `${profile.name} (${profile.handle}), ${profile.role}`;

    return [
        { title: fullTitle },
        { name: "description", content: description },
        { name: "author", content: profile.fullName },
        {
            name: "robots",
            content: noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1",
        },
        { property: "og:title", content: fullTitle },
        { property: "og:description", content: description },
        { property: "og:type", content: type },
        { property: "og:site_name", content: `${profile.name} (${profile.username})` },
        { property: "og:locale", content: "en_US" },
        ...(type === "profile"
            ? [
                { property: "profile:first_name", content: profile.firstName },
                { property: "profile:last_name", content: profile.lastName },
                { property: "profile:username", content: profile.username },
            ]
            : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: fullTitle },
        { name: "twitter:description", content: description },
        // Only absolute URLs are worth writing: relative ones are ignored by
        // every scraper, and a wrong canonical is worse than none.
        ...(url ? [{ property: "og:url", content: url }, { tagName: "link", rel: "canonical", href: url }] : []),
        ...(card
            ? [
                { property: "og:image", content: card },
                { property: "og:image:width", content: String(shareCard.width) },
                { property: "og:image:height", content: String(shareCard.height) },
                { property: "og:image:alt", content: imageAlt },
                { name: "twitter:image", content: card },
                { name: "twitter:image:alt", content: imageAlt },
            ]
            : []),
    ];
}
