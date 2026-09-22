import { m } from "motion/react";
import { data, Link, useLocation } from "react-router";
import { rise, staggerFast } from "~/lib/motion";
import { files, pageMeta, type RouteHandle } from "~/lib/site";
import type { Route } from "./+types/not-found";

export const handle: RouteHandle = { command: (pathname) => `cd .${pathname}` };

// A missing page still renders the file list, but it is nothing for a crawler to
// keep: no canonical, no share card, and nothing to index.
export const meta: Route.MetaFunction = () => [
    ...pageMeta("Not found", "This page does not exist."),
    { name: "robots", content: "noindex" },
];

export function loader() {
    return data(null, { status: 404 });
}

export default function NotFound() {
    const { pathname } = useLocation();
    return (
        <div className="font-mono text-sm">
            <m.h1 variants={rise} className="text-muted">
                cd: no such file or directory: <span className="text-ink">.{pathname}</span>
            </m.h1>
            <m.p variants={rise} className="mt-6">Try one of these:</m.p>
            <m.ul variants={staggerFast} className="mt-2 space-y-1">
                {files.map((file) => (
                    <m.li key={file.to} variants={rise}>
                        <Link to={file.to} className="hover:underline">./{file.label}</Link>
                    </m.li>
                ))}
            </m.ul>
        </div>
    );
}
