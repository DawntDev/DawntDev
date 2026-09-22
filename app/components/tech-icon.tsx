import { techs, type TechId } from "~/data/stack";

/** Brand mark from Simple Icons, or a monospace monogram when there isn't one. */
export function TechIcon({ id, className = "size-4" }: { id: TechId; className?: string }) {
    const { icon: Icon, monogram } = techs[id];
    return (
        <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center ${className}`}>
            {Icon ? (
                <Icon className="size-full" />
            ) : (
                <span className="font-mono text-[0.55em] leading-none font-semibold uppercase">{monogram}</span>
            )}
        </span>
    );
}
