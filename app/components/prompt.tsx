import { useEffect, useRef, useState } from "react";

const TICK_MS = 22;

/**
 * Shell prompt that "types" the command for the current page. It erases back
 * to the prefix shared with the previous command, then types the rest.
 */
export function Prompt({ command }: { command: string }) {
    const [text, setText] = useState(command);
    const shown = useRef(command);

    useEffect(() => {
        const write = (next: string) => {
            shown.current = next;
            setText(next);
        };

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            write(command);
            return;
        }

        const timer = window.setInterval(() => {
            const current = shown.current;
            if (current === command) return window.clearInterval(timer);
            const shared = sharedPrefixLength(current, command);
            // Erase twice as fast as typing: deleting is not the interesting part.
            write(current.length > shared
                ? current.slice(0, Math.max(shared, current.length - 2))
                : command.slice(0, current.length + 1));
        }, TICK_MS);

        return () => window.clearInterval(timer);
    }, [command]);

    const [verb = "", ...args] = text.split(" ");

    return (
        <p aria-hidden="true" translate="no" className="flex items-baseline gap-2 font-mono text-xs md:text-sm">
            <span className="text-muted">▶</span>
            <span>
                <span className="font-semibold">{verb}</span>
                {args.length > 0 ? ` ${args.join(" ")}` : null}
                <span className="ml-0.5 inline-block h-[1em] w-[0.6ch] translate-y-[0.15em] animate-caret bg-ink" />
            </span>
        </p>
    );
}

function sharedPrefixLength(a: string, b: string) {
    let length = 0;
    while (length < a.length && length < b.length && a[length] === b[length]) length++;
    return length;
}
