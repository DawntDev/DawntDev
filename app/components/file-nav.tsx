import { m } from "motion/react";
import { Link, useLocation } from "react-router";
import { moveTransition } from "~/lib/motion";
import { files } from "~/lib/site";

export function FileNav({ className }: { className?: string }) {
    const { pathname } = useLocation();

    return (
        <nav aria-label="Pages" className={className}>
            <ul
                translate="no"
                className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-[13px] sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2 md:flex-col md:text-sm"
            >
                {files.map((file) => {
                    // A page filed under another one keeps that file open while you read it.
                    const current = pathname === file.to || (file.holds?.includes(pathname) ?? false);
                    return (
                        <li key={file.to}>
                            <Link
                                to={file.to}
                                prefetch="intent"
                                aria-current={current ? "page" : undefined}
                                className="relative block py-1 pl-[2ch] text-muted transition-colors duration-150 hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink md:py-0"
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
