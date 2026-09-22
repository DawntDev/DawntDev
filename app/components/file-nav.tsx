import { m } from "motion/react";
import { Link, useLocation } from "react-router";
import { moveTransition } from "~/lib/motion";
import { files } from "~/lib/site";

export function FileNav({ className }: { className?: string }) {
    const { pathname } = useLocation();

    return (
        <nav aria-label="Pages" className={className}>
            <ul translate="no" className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm md:flex-col">
                {files.map((file) => {
                    // A page filed under another one keeps that file open while you read it.
                    const current = pathname === file.to || (file.holds?.includes(pathname) ?? false);
                    return (
                        <li key={file.to}>
                            <Link
                                to={file.to}
                                prefetch="intent"
                                aria-current={current ? "page" : undefined}
                                className="relative block pl-[2ch] text-muted transition-colors duration-150 hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
                            >
                                {/* The cursor slides to the file you open. */}
                                {current ? (
                                    <m.span layoutId="file-cursor" transition={moveTransition} aria-hidden="true" className="absolute left-0">
                                        &gt;
                                    </m.span>
                                ) : null}
                                {file.label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
