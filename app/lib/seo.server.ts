/**
 * Absolute origin of the running site, for canonical links, share cards,
 * robots.txt and the sitemap.
 *
 * SITE_URL wins when it is set, which is what a deployment should do: the
 * fallback trusts the host the request arrived with, and a proxy (or a forged
 * Host header) can report the wrong one.
 */
export function siteOrigin(request: Request) {
    const configured = process.env.SITE_URL?.trim();
    if (configured) return configured.replace(/\/+$/, "");

    const url = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    return `${forwardedProto || url.protocol.replace(":", "")}://${forwardedHost || url.host}`;
}
