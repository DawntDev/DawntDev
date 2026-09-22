import type { ReactNode } from "react";

const styles = {
    1: "text-3xl font-light tracking-tight md:text-4xl",
    2: "text-2xl font-light tracking-tight md:text-3xl",
    3: "text-lg",
} as const;

/** Heading for pages presented as .md files: the markdown hashes stay visible. */
export function MdHeading({ level = 2, id, className = "", children }: {
    level?: 1 | 2 | 3;
    id?: string;
    className?: string;
    children: ReactNode;
}) {
    const Tag = `h${level}` as const;
    return (
        <Tag id={id} className={`${styles[level]} ${className}`}>
            <span aria-hidden="true" className="mr-3 align-middle font-mono text-[0.5em] text-muted">
                {"#".repeat(level)}
            </span>
            {children}
        </Tag>
    );
}
