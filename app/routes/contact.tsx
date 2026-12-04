import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useAnimate } from "motion/react-mini";
import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import type { IconType } from "react-icons";
import {
    PiCheck,
    PiDiscordLogo,
    PiEnvelopeSimple,
    PiGithubLogo,
    PiInstagramLogo,
    PiLinkedinLogo,
    PiMapPin,
    PiSpotifyLogo,
    PiSword,
} from "react-icons/pi";
import { data, useBeforeUnload, useBlocker, useFetcher } from "react-router";
import { JsonLd } from "~/components/json-ld";
import { MdHeading } from "~/components/md-heading";
import { handleContact } from "~/lib/contact.server";
import { collapseTransition, easeOut, rise, staggerFast } from "~/lib/motion";
import { contactPageSchema } from "~/lib/schema";
import { motionPaused } from "~/lib/theme";
import { pageMeta, profile, socials, type RouteHandle, type SocialId } from "~/lib/site";
import type { Route } from "./+types/contact";

export const handle: RouteHandle = { command: "vim ./contact.md" };

export const meta: Route.MetaFunction = (args) =>
    pageMeta("Contact", `Write to Juan Manuel (Dawnt) at ${profile.email} about work, collaborations or anything code related.`, args);

export async function action({ request }: Route.ActionArgs) {
    const result = await handleContact(await request.formData());
    // Avoid 502: Cloudflare Tunnel replaces origin 502 responses with its own plain-text error.
    return data(result, { status: result.ok ? 200 : result.fieldErrors ? 400 : 503 });
}

export default function Contact() {
    const fetcher = useFetcher<typeof action>();
    const form = useRef<HTMLFormElement>(null);
    const isStatic = import.meta.env.VITE_STATIC === "1";
    const [staticResult, setStaticResult] = useState<Awaited<ReturnType<typeof handleContact>> | null>(null);
    const busy = fetcher.state !== "idle";
    const result = isStatic ? staticResult : fetcher.data;
    const fieldErrors = result && !result.ok ? (result.fieldErrors ?? {}) : {};
    const dirtyRef = useRef(false);
    const [dirty, setDirty] = useState(false);
    const [sent, setSent] = useState(false);

    useEffect(() => {
        if (isStatic || fetcher.state !== "idle" || !fetcher.data) return;
        if (fetcher.data.ok) {
            setSent(true);
            dirtyRef.current = false;
            setDirty(false);
        } else {
            form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
        }
    }, [isStatic, fetcher.state, fetcher.data]);

    // On static hosts (soymxdev) there is no Node action endpoint to handle POST;
    // validate locally and open the visitor's mail client instead of hitting 405.
    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        if (!isStatic) return;
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get("name") ?? "").trim();
        const email = String(data.get("email") ?? "").trim();
        const message = String(data.get("message") ?? "").trim();
        const errors: Partial<Record<"name" | "email" | "message", string>> = {};
        if (!name) errors.name = "Add your name so I know who’s writing.";
        else if (name.length > 100) errors.name = "Keep your name under 100 characters.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email address I can reply to.";
        if (message.length < 10) errors.message = "Write at least a sentence (10 characters).";
        else if (message.length > 5000) errors.message = "Keep the message under 5,000 characters.";
        if (Object.keys(errors).length > 0) {
            setStaticResult({ ok: false, fieldErrors: errors });
            queueMicrotask(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
            return;
        }
        setStaticResult({ ok: true });
        dirtyRef.current = false;
        setDirty(false);
        setSent(true);
        const subject = encodeURIComponent(`Portfolio message from ${name}`);
        const body = encodeURIComponent(`${message}\n\n${name} <${email}>`);
        window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    };

    // Don't lose a half-written message to a stray click or tab close.
    useBeforeUnload(useCallback((event) => {
        if (dirtyRef.current) event.preventDefault();
    }, []));
    const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
    useEffect(() => {
        if (blocker.state !== "blocked") return;
        if (window.confirm("Discard the message you started?")) blocker.proceed();
        else blocker.reset();
    }, [blocker]);

    return (
        <div className="grid gap-10 md:gap-12 xl:grid-cols-[minmax(0,32rem)_minmax(0,1fr)] xl:gap-16">
            <JsonLd build={contactPageSchema} />
            <m.section variants={rise}>
                <MdHeading level={1}>Contact me</MdHeading>
                <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-muted sm:mt-4 sm:text-base">
                    Work, collaborations, a question about one of my projects, or just to say hi.
                </p>

                <p role="status" className="sr-only">{sent ? "Message sent. Thanks for writing." : ""}</p>
                {/* The form steps aside for the confirmation, and comes back for another message. */}
                <AnimatePresence mode="wait" initial={false}>
                    {sent ? (
                        <Sent key="sent" onWriteAnother={() => setSent(false)} />
                    ) : (
                        <m.div key="form" {...swap}>
                            <fetcher.Form
                                ref={form}
                                method="post"
                                noValidate
                                onSubmit={onSubmit}
                                onInput={(event) => {
                                    dirtyRef.current = true;
                                    setDirty(true);
                                    if (!isStatic || !staticResult || staticResult.ok || !staticResult.fieldErrors) return;
                                    const field = (event.target as HTMLInputElement | HTMLTextAreaElement).name as "name" | "email" | "message";
                                    if (!staticResult.fieldErrors[field]) return;
                                    const nextErrors = { ...staticResult.fieldErrors };
                                    delete nextErrors[field];
                                    setStaticResult({ ok: false, fieldErrors: nextErrors });
                                }}
                                className="mt-7 grid gap-5 md:mt-8 md:gap-6"
                            >
                                <Field label="Name" name="name" autoComplete="name" required maxLength={100} error={fieldErrors.name} attempt={result} />
                                <Field label="Email" name="email" type="email" autoComplete="email" spellCheck={false} required error={fieldErrors.email} attempt={result} />
                                <Field label="Message" name="message" multiline rows={6} required maxLength={5000} error={fieldErrors.message} attempt={result} />

                                <div hidden>
                                    <label>
                                        Leave this empty
                                        <input name="company" tabIndex={-1} autoComplete="off" />
                                    </label>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                                    <m.button
                                        type="submit"
                                        disabled={busy}
                                        whileTap={{ scale: 0.97 }}
                                        className="relative w-full overflow-hidden border border-ink px-5 py-3 font-mono text-sm transition-[background-color,color] duration-150 hover:bg-ink hover:text-paper disabled:opacity-60 sm:w-auto sm:min-w-40 sm:py-2.5"
                                    >
                                        <AnimatePresence mode="popLayout" initial={false}>
                                            <m.span
                                                key={busy ? "busy" : "idle"}
                                                initial={{ opacity: 0, transform: "translateY(100%)" }}
                                                animate={{ opacity: 1, transform: "translateY(0%)" }}
                                                exit={{ opacity: 0, transform: "translateY(-100%)" }}
                                                transition={{ duration: 0.18, ease: easeOut }}
                                                className="block"
                                            >
                                                {busy ? "Sending…" : "Send message"}
                                            </m.span>
                                        </AnimatePresence>
                                    </m.button>
                                    <AnimatePresence initial={false}>
                                        {result && !result.ok && result.formError ? (
                                            <m.p
                                                role="alert"
                                                initial={{ opacity: 0, transform: "translateY(4px)" }}
                                                animate={{ opacity: 1, transform: "translateY(0px)" }}
                                                exit={{ opacity: 0 }}
                                                className="text-sm text-danger"
                                            >
                                                {result.formError} Email me at{" "}
                                                <a href={`mailto:${profile.email}`} className="underline">{profile.email}</a>.
                                            </m.p>
                                        ) : null}
                                    </AnimatePresence>
                                </div>
                            </fetcher.Form>
                        </m.div>
                    )}
                </AnimatePresence>
            </m.section>

            <m.aside variants={rise} aria-labelledby="elsewhere" className="xl:pt-16">
                <h2 id="elsewhere" className="font-mono text-xs text-muted">elsewhere</h2>
                {/* One row of marks: the name of each place is in its label, not beside it. */}
                <m.ul variants={staggerFast} className="mt-4 -ml-2 flex flex-wrap items-center gap-1 sm:gap-0">
                    <m.li variants={rise} className="mr-2 sm:mr-3">
                        <Mark href={`mailto:${profile.email}`} label={`Email ${profile.email}`} title={profile.email} icon={PiEnvelopeSimple} />
                    </m.li>
                    {socials.map((social) => (
                        <m.li key={social.id} variants={rise}>
                            <Mark
                                href={social.href}
                                label={social.label}
                                title={social.label}
                                icon={marks[social.id]}
                                external
                                me={social.id !== "discord"}
                            />
                        </m.li>
                    ))}
                </m.ul>

                <m.p variants={rise} className="mt-5 flex items-center gap-2 text-muted">
                    <PiMapPin aria-hidden className="size-4 shrink-0" />
                    {profile.location}
                </m.p>
            </m.aside>
        </div>
    );
}

const marks: Record<SocialId, IconType> = {
    github: PiGithubLogo,
    linkedin: PiLinkedinLogo,
    instagram: PiInstagramLogo,
    spotify: PiSpotifyLogo,
    discord: PiDiscordLogo,
    // Phosphor has no Codewars mark, and its katas are sword work anyway.
    codewars: PiSword,
};

/** A place to find me, drawn as its mark, with its name on hover. */
function Mark({
    href,
    label,
    title,
    icon: Icon,
    external,
    me,
}: {
    href: string;
    label: string;
    title: string;
    icon: IconType;
    external?: boolean;
    me?: boolean;
}) {
    const { hovered, handlers } = useHover();

    return (
        <span className="relative flex">
            <m.a
                href={href}
                aria-label={label}
                {...(external ? { target: "_blank", rel: me ? "me noreferrer" : "noreferrer" } : {})}
                {...handlers}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.15, ease: easeOut }}
                className="flex size-11 items-center justify-center text-muted transition-colors duration-150 hover:text-ink sm:size-9"
            >
                <Icon aria-hidden className="size-6" />
            </m.a>
            <Tooltip label={title} open={hovered} />
        </span>
    );
}

/** Only a mouse asks what an icon is; a finger has already tapped it. */
function useHover() {
    const [hovered, setHovered] = useState(false);
    return {
        hovered,
        handlers: {
            onPointerEnter: (event: PointerEvent) => {
                if (event.pointerType === "mouse") setHovered(true);
            },
            onPointerLeave: () => setHovered(false),
            onFocus: () => setHovered(true),
            onBlur: () => setHovered(false),
        },
    };
}

/**
 * The name of a mark, popping out from underneath it. Hidden from assistive
 * technology: the control it belongs to already carries the same name.
 */
function Tooltip({ label, open }: { label: string; open: boolean }) {
    return (
        <span aria-hidden="true" className="pointer-events-none absolute top-full left-1/2 z-20 mt-1 -translate-x-1/2">
            <AnimatePresence>
                {open ? (
                    <m.span
                        initial={{ opacity: 0, transform: "translateY(-5px) scale(0.9)" }}
                        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                        exit={{ opacity: 0, transform: "translateY(-3px) scale(0.95)", transition: { duration: 0.12, ease: easeOut } }}
                        transition={{ type: "spring", duration: 0.32, bounce: 0.36 }}
                        className="relative block origin-top rounded-lg bg-ink px-2 py-1.5 font-mono text-[0.6875rem] leading-none whitespace-nowrap text-paper shadow-lg shadow-ink/20 before:absolute before:-top-[3px] before:left-1/2 before:size-2 before:-translate-x-1/2 before:rotate-45 before:rounded-[2px] before:bg-ink before:content-['']"
                    >
                        {label}
                    </m.span>
                ) : null}
            </AnimatePresence>
        </span>
    );
}

const swap = {
    initial: { opacity: 0, transform: "translateY(8px)" },
    animate: { opacity: 1, transform: "translateY(0px)", transition: { duration: 0.24, ease: easeOut } },
    exit: { opacity: 0, transform: "translateY(-8px)", transition: { duration: 0.15, ease: easeOut } },
} as const;

function Sent({ onWriteAnother }: { onWriteAnother: () => void }) {
    return (
        <m.div {...swap} className="mt-8 border-t border-line pt-8">
            <m.span
                aria-hidden="true"
                initial={{ opacity: 0, transform: "scale(0.9)" }}
                animate={{ opacity: 1, transform: "scale(1)" }}
                transition={{ type: "spring", duration: 0.45, bounce: 0.3, delay: 0.1 }}
                className="flex size-10 items-center justify-center border border-ink"
            >
                <PiCheck className="size-5" />
            </m.span>
            <h2 className="mt-5 text-2xl font-light tracking-tight">Message sent</h2>
            <p className="mt-2 max-w-[44ch] leading-relaxed text-muted">
                Thanks for writing. I read everything and usually answer within a few days.
            </p>
            <button
                type="button"
                onClick={onWriteAnother}
                className="mt-6 font-mono text-sm underline-offset-4 hover:underline"
            >
                Write another message
            </button>
        </m.div>
    );
}

type FieldProps = {
    label: string;
    name: string;
    error?: string;
    /** The last submission result; a new one shakes the field again if it is still wrong. */
    attempt?: unknown;
    multiline?: boolean;
    type?: string;
    autoComplete?: string;
    required?: boolean;
    maxLength?: number;
    rows?: number;
    spellCheck?: boolean;
};

function Field({ label, name, error, attempt, multiline, rows, type = "text", ...props }: FieldProps) {
    const id = `contact-${name}`;
    const errorId = `${id}-error`;
    const [focused, setFocused] = useState(false);
    const [scope, animate] = useAnimate();
    const reduceMotion = useReducedMotion();

    // A short shake says "this one" when a submission comes back with an error here.
    useEffect(() => {
        if (!error || !attempt || reduceMotion || motionPaused()) return;
        animate(
            scope.current,
            { transform: ["translateX(0px)", "translateX(-6px)", "translateX(5px)", "translateX(-3px)", "translateX(0px)"] },
            { duration: 0.32, ease: easeOut },
        );
    }, [error, attempt, animate, scope, reduceMotion]);

    const control = {
        id,
        name,
        onFocus: () => setFocused(true),
        onBlur: () => setFocused(false),
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
        className:
            "block w-full border border-line bg-paper px-3 py-2.5 text-base transition-colors duration-150 focus:border-ink focus-visible:outline-none aria-invalid:border-danger",
    };

    return (
        <div className="grid gap-2">
            <label htmlFor={id} className={`font-mono text-xs transition-colors duration-150 ${focused ? "text-ink" : "text-muted"}`}>
                {label}
            </label>
            <div ref={scope} className="relative">
                {multiline ? (
                    <textarea {...props} {...control} rows={rows} className={`${control.className} resize-y`} />
                ) : (
                    <input {...props} {...control} type={type} />
                )}
                {/* Focus underline, drawn from the left. */}
                <m.span
                    aria-hidden="true"
                    initial={false}
                    animate={{ transform: focused ? "scaleX(1)" : "scaleX(0)" }}
                    transition={{ duration: 0.22, ease: easeOut }}
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left ${error ? "bg-danger" : "bg-ink"}`}
                />
            </div>
            <AnimatePresence initial={false}>
                {error ? (
                    <m.p
                        key="error"
                        id={errorId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={collapseTransition}
                        className="overflow-hidden text-sm text-danger"
                    >
                        {error}
                    </m.p>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
