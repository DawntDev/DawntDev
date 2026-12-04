import type { ReactNode } from "react";

const styles = {
    1: "text-2xl font-light tracking-tight sm:text-3xl md:text-4xl",
    2: "text-xl font-light tracking-tight sm:text-2xl md:text-3xl",
    3: "text-base sm:text-lg",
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
            <span aria-hidden="true" className="mr-2 align-middle font-mono text-[0.5em] text-muted sm:mr-3">
                {"#".repeat(level)}
            </span>
            {children}
        </Tag>
    );
}
