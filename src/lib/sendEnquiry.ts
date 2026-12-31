import { EMAIL } from "@/data/portfolio"
import type { ResolvedAnswer } from "@/data/contactFlow"

const TIMEOUT_MS = 10_000

type Enquiry = { email: string; answers: ResolvedAnswer[]; origin: string }

/** Sends one enquiry. Resolves only when the provider confirms it accepted the message. */
export async function sendEnquiry({ email, answers, origin }: Enquiry): Promise<void> {
  const to = process.env.CONTACT_TO || EMAIL
  const subject = `Portfolio: ${answers.map((a) => a.label).join(" / ")}`
  const apiKey = process.env.RESEND_API_KEY

  if (apiKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject,
        text: [...answers.map((a) => `${a.question}\n${a.label}`), `Reply to\n${email}`].join("\n\n"),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 300)}`)
    return
  }

  // FormSubmit identifies the site by its referrer, which a server has to set itself.
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: origin,
      Referer: `${origin}/`,
    },
    body: JSON.stringify({
      ...Object.fromEntries(answers.map((a) => [a.question, a.label])),
      email,
      _subject: subject,
      _replyto: email,
      _template: "table",
      _captcha: "false",
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const json = (await res.json().catch(() => ({}))) as { success?: unknown; message?: string }
  if (!res.ok || String(json.success) !== "true") {
    throw new Error(`FormSubmit responded ${res.status}: ${json.message ?? "no message"}`)
  }
}
