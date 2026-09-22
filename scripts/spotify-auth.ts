/**
 * One-time helper to get SPOTIFY_REFRESH_TOKEN for the now-playing widget.
 *
 * 1. Create an app at https://developer.spotify.com/dashboard
 * 2. Add the redirect URI http://127.0.0.1:8888/callback to the app
 * 3. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env
 * 4. Run `pnpm spotify:auth` and open the printed URL
 *
 * Refresh tokens expire six months after you authorize, so run this again then.
 */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { createServer } from "node:http";

if (existsSync(".env")) process.loadEnvFile(".env");

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
if (!clientId || !clientSecret) {
    console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env first.");
    process.exit(1);
}

const port = 8888;
const redirectUri = `http://127.0.0.1:${port}/callback`;
const state = randomBytes(16).toString("hex");
const authorizeUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: "user-top-read",
    state,
})}`;

const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", redirectUri);
    if (url.pathname !== "/callback") {
        response.writeHead(404).end();
        return;
    }

    const code = url.searchParams.get("code");
    if (!code || url.searchParams.get("state") !== state) {
        response.writeHead(400).end("Authorization failed or state mismatch.");
        return;
    }

    const tokenResponse = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri }),
    });
    const body = (await tokenResponse.json()) as { refresh_token?: string; error_description?: string };

    if (!body.refresh_token) {
        response.writeHead(500).end(`Token exchange failed: ${body.error_description ?? tokenResponse.status}`);
        console.error("Token exchange failed:", body);
    } else {
        response.writeHead(200, { "Content-Type": "text/plain" }).end("Done. You can close this tab.");
        console.log(`\nAdd this line to .env:\n\nSPOTIFY_REFRESH_TOKEN=${body.refresh_token}\n`);
    }
    server.close();
});

server.listen(port, "127.0.0.1", () => {
    console.log(`Open this URL and approve access:\n\n${authorizeUrl}\n`);
});
