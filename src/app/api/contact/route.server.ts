import { NextResponse, type NextRequest } from "next/server"
import { isEmail, resolveAnswers, type Answers, type StepId } from "@/data/contactFlow"
import { sendEnquiry } from "@/lib/sendEnquiry"

export const runtime = "nodejs"

const WINDOW_MS = 10 * 60_000
const MAX_PER_VISITOR = 5
/** Backstop across all visitors, in case addresses are being rotated. */
const MAX_TOTAL = 60
const MAX_BODY = 2_000
/** Measured from the first answer. Autofill makes a real "just saying hello" very quick, scripts are quicker. */
const MIN_ELAPSED_MS = 1_000

// Per server instance. Enough to stop casual abuse without adding a database.
let hits: { key: string; at: number }[] = []

function rateLimited(key: string) {
  const now = Date.now()
  hits = hits.filter((h) => now - h.at < WINDOW_MS)
  if (hits.length >= MAX_TOTAL || hits.filter((h) => h.key === key).length >= MAX_PER_VISITOR) return true
  hits.push({ key, at: now })
  return false
}

const visitorKey = (req: NextRequest) =>
  req.headers.get("x-nf-client-connection-ip") ??
  req.headers.get("x-real-ip") ??
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
  "unknown"

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status })

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin")
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host")
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail(403, "Request not allowed.")

  const raw = await req.text()
  if (raw.length > MAX_BODY) return fail(413, "That message is too large.")

  let body: Record<string, unknown>
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== "object" || parsed === null) throw new Error("not an object")
    body = parsed as Record<string, unknown>
  } catch {
    return fail(400, "That request could not be read.")
  }

  // The honeypot and the timer both catch scripts. Neither is reported as a success.
  if (body.website || typeof body.elapsed !== "number" || body.elapsed < MIN_ELAPSED_MS) {
    return fail(400, "That was too quick. Please try again in a moment.")
  }
  if (body.consent !== true) return fail(400, "Please confirm that I can email you back.")

  const email = typeof body.email === "string" ? body.email.trim() : ""
  if (!isEmail(email)) return fail(400, "That email address doesn't look right.")

  const given = (typeof body.answers === "object" && body.answers !== null ? body.answers : {}) as Record<string, unknown>
  const answers: Answers = {}
  for (const id of ["purpose", "interest"] satisfies StepId[]) {
    const value = given[id]
    if (typeof value === "string") answers[id] = value
  }
  const resolved = resolveAnswers(answers)
  if (!resolved) return fail(400, "One of the answers is missing. Please go back and check.")

  if (rateLimited(visitorKey(req))) return fail(429, "That's a lot of messages. Please try again in a few minutes.")

  try {
    await sendEnquiry({ email, answers: resolved, origin })
  } catch (error) {
    console.error("Contact enquiry failed:", error)
    return fail(502, "Your message couldn't be delivered.")
  }
  return NextResponse.json({ ok: true })
}
