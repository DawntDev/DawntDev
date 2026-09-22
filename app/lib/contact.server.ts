const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ContactField = "name" | "email" | "message";

export type ContactResult =
    | { ok: true }
    | { ok: false; fieldErrors?: Partial<Record<ContactField, string>>; formError?: string };

export async function handleContact(form: FormData): Promise<ContactResult> {
    // Honeypot: people never see this field, bots fill it in. Pretend it worked.
    if (String(form.get("company") ?? "") !== "") return { ok: true };

    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();

    const fieldErrors: Partial<Record<ContactField, string>> = {};
    if (!name) fieldErrors.name = "Add your name so I know who’s writing.";
    else if (name.length > 100) fieldErrors.name = "Keep your name under 100 characters.";
    if (!EMAIL_PATTERN.test(email)) fieldErrors.email = "Enter an email address I can reply to.";
    if (message.length < 10) fieldErrors.message = "Write at least a sentence (10 characters).";
    else if (message.length > 5000) fieldErrors.message = "Keep the message under 5,000 characters.";
    if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };

    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO_EMAIL;
    if (!apiKey || !to) {
        console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
        return { ok: false, formError: "The form is offline right now." };
    }

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
            to: [to],
            reply_to: email,
            subject: `Portfolio message from ${name}`,
            text: `${message}\n\n${name} <${email}>`,
        }),
        signal: AbortSignal.timeout(8000),
    }).catch(() => null);

    if (!response?.ok) {
        console.error("[contact] Resend responded with", response?.status);
        return { ok: false, formError: "The message didn’t go through." };
    }
    return { ok: true };
}
