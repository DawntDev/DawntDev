import { useRouteLoaderData } from "react-router";
import type { loader as rootLoader } from "~/root";

/** Renders a JSON-LD script block safely escaped against closing script tags. */
export function JsonLd({ build }: { build: (origin: string) => Record<string, unknown> }) {
    const root = useRouteLoaderData<typeof rootLoader>("root");
    const origin = root?.origin ?? "";
    const json = JSON.stringify(build(origin)).replace(/</g, "\\u003c");
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
