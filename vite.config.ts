import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
    // Server-only secrets (Spotify, Resend) live in .env and are read through
    // process.env, which Vite does not populate on its own.
    for (const [key, value] of Object.entries(loadEnv(mode, process.cwd(), ""))) {
        process.env[key] ??= value;
    }

    return {
        plugins: [tailwindcss(), reactRouter()],
        resolve: { tsconfigPaths: true },
    };
});
