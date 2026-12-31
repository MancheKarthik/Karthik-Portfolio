"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap"
import { EMAIL, socials } from "@/data/portfolio"
import { closingFor, isEmail, resolveAnswers, stepsFor, type Answers, type StepId } from "@/data/contactFlow"

type Status = "asking" | "sending" | "sent"

/** The static GitHub Pages export has no server, so there the last step opens the visitor's mail app. */
const HAS_SERVER = process.env.NEXT_PUBLIC_DEPLOY_TARGET !== "github-pages"

export function Conversation() {
  const root = useRef<HTMLDivElement>(null)
  const startedAt = useRef(0)
  const direction = useRef(1)
  const mounted = useRef(false)
  const busy = useRef(false)
  const [answers, setAnswers] = useState<Answers>({})
  const [index, setIndex] = useState(0)
  const [email, setEmail] = useState("")
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<Status>("asking")
  const [error, setError] = useState("")

  const steps = stepsFor(answers)
  const step = steps[index]
  const total = steps.length + 1
  const said = steps
    .slice(0, index)
    .map((s) => ({ id: s.id, option: s.options.find((o) => o.id === answers[s.id]) }))
    .filter((s) => s.option)

  const { contextSafe } = useGSAP({ scope: root })

  /** Clears the current step off the stage, then lets React put the next one on. */
  const leave = contextSafe((d: 1 | -1, then: () => void) => {
    if (busy.current) return
    direction.current = d
    const finish = () => {
      busy.current = false
      then()
    }
    if (prefersReducedMotion()) return finish()
    busy.current = true
    gsap.to(".talk__step > *", {
      y: -22 * d,
      autoAlpha: 0,
      stagger: 0.025,
      duration: 0.22,
      ease: "power2.in",
      onComplete: finish,
    })
  })

  const stage = status === "sent" ? "sent" : (step?.id ?? "email")
  useGSAP(
    () => {
      if (!mounted.current || prefersReducedMotion()) return
      gsap.from(".talk__step > *:not(.talk__options)", { y: 30 * direction.current, autoAlpha: 0, stagger: 0.05, duration: 0.5 })
      const has = (selector: string) => root.current!.querySelector(selector) !== null
      if (has(".talk__option")) gsap.from(".talk__option", { x: 40 * direction.current, autoAlpha: 0, stagger: 0.045, duration: 0.5, ease: "expo.out", clearProps: "all" })
      if (has(".talk__said")) gsap.from(".talk__said:last-of-type", { autoAlpha: 0, y: 10, duration: 0.5 })
    },
    { scope: root, dependencies: [stage] },
  )

  // Move focus with the conversation, but never steal it on page load.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    root.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true })
  }, [stage])

  const answer = (id: StepId, value: string) => {
    if (!startedAt.current) startedAt.current = Date.now()
    leave(1, () => {
      // Later answers may not exist on the new branch, so changing one drops what followed it.
      const kept: Answers = {}
      for (const s of steps.slice(0, index)) kept[s.id] = answers[s.id]
      if (answers[id] === value) Object.assign(kept, answers)
      setAnswers({ ...kept, [id]: value })
      setIndex(index + 1)
      setError("")
    })
  }

  const goBack = (to: number) =>
    leave(-1, () => {
      setError("")
      setIndex(to)
    })

  const onOptionKey = (e: KeyboardEvent<HTMLElement>) => {
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(".talk__option"))
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      const d = e.key === "ArrowDown" ? 1 : -1
      buttons[at < 0 ? 0 : (at + d + buttons.length) % buttons.length].focus()
    } else if (/^[1-9]$/.test(e.key)) {
      buttons[Number(e.key) - 1]?.click()
    }
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === "sending") return
    const address = email.trim()
    if (!isEmail(address)) {
      setError("That email address doesn't look right. Mind checking it?")
      root.current?.querySelector<HTMLInputElement>("#talk-email")?.focus()
      return
    }
    if (!consent) {
      setError("Please tick the box so I'm allowed to write back.")
      root.current?.querySelector<HTMLInputElement>("#talk-consent")?.focus()
      return
    }
    setError("")

    if (!HAS_SERVER) {
      const lines = (resolveAnswers(answers) ?? []).map((a) => `${a.question} ${a.label}`)
      window.location.href = `${socials.email}?subject=${encodeURIComponent("Let's build something")}&body=${encodeURIComponent([...lines, "", `Reply to: ${address}`].join("\n"))}`
      return
    }

    setStatus("sending")
    try {
      const website = root.current?.querySelector<HTMLInputElement>("[name=website]")?.value ?? ""
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, email: address, consent, website, elapsed: Date.now() - startedAt.current }),
      })
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string }
      if (!res.ok || json.ok !== true) {
        setError(json.error ?? "Your message couldn't be delivered.")
        setStatus("asking")
        return
      }
      setStatus("sent")
    } catch {
      setError("I couldn't reach the server. Check your connection and try again.")
      setStatus("asking")
    }
  }

  const restart = () =>
    leave(-1, () => {
      setAnswers({})
      setIndex(0)
      setConsent(false)
      setStatus("asking")
      startedAt.current = 0
    })

  const done = status === "sent"

  return (
    <div ref={root} className="talk">
      <div className="talk__top">
        <div
          className="talk__progress"
          role="progressbar"
          aria-label="Conversation progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={done ? total : index + 1}
        >
          <span style={{ transform: `scaleX(${done ? 1 : index / total})` }} />
        </div>
        <p className="talk__count">{done ? "Sent" : `${index + 1} of ${total}`}</p>
      </div>

      {said.length > 0 && !done && (
        <p className="talk__sentence">
          Hi Karthik,{" "}
          {said.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="talk__said"
              onClick={() => goBack(i)}
              disabled={status === "sending"}
              aria-label={`${s.option!.label}. Change this answer`}
            >
              {s.option!.phrase}
            </button>
          ))}
          <span aria-hidden="true">{step ? "…" : "."}</span>
        </p>
      )}

      {done ? (
        <div key="sent" className="talk__step" role="status">
          <h3 className="talk__question" tabIndex={-1} data-focus>
            Got it, thank you.
          </h3>
          <p className="talk__note">Your message is with me. I&apos;ll reply to {email.trim()}.</p>
          <button type="button" className="talk__back" onClick={restart}>
            Start another conversation
          </button>
        </div>
      ) : step ? (
        <div key={step.id} className="talk__step" role="group" aria-labelledby="talk-question" onKeyDown={onOptionKey}>
          <h3 id="talk-question" className="talk__question" tabIndex={-1} data-focus>
            {step.question}
          </h3>
          <ul className="talk__options">
            {step.options.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  className="talk__option"
                  aria-pressed={answers[step.id] === o.id}
                  onClick={() => answer(step.id, o.id)}
                >
                  <span>{o.label}</span>
                  <ArrowRight aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {index > 0 && (
            <button type="button" className="talk__back" onClick={() => goBack(index - 1)}>
              <ArrowLeft size={18} aria-hidden="true" /> Back
            </button>
          )}
        </div>
      ) : (
        <form key="email" className="talk__step" onSubmit={onSubmit} noValidate>
          <h3 className="talk__question">
            <label htmlFor="talk-email">{closingFor(answers)}</label>
          </h3>
          <div className="talk__field">
            <input
              id="talk-email"
              data-focus
              type="email"
              name="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError("")
              }}
              aria-invalid={Boolean(error) && !isEmail(email.trim())}
              aria-describedby="talk-status"
            />
            <button type="submit" className="talk__send" disabled={status === "sending"}>
              {status === "sending" ? (
                <>
                  <Loader2 className="spin" size={20} aria-hidden="true" /> Sending
                </>
              ) : (
                <>
                  {HAS_SERVER ? "Send it" : "Open in email"} <ArrowRight size={20} aria-hidden="true" />
                </>
              )}
            </button>
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="talk__trap" />
          <label className="talk__consent">
            <input
              id="talk-consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked)
                setError("")
              }}
            />
            <span>Send Karthik my email address and answers so I can get a reply. They won&apos;t be used for anything else.</span>
          </label>
          <p id="talk-status" className="talk__error" role="alert">
            {error && (
              <>
                {error} You can also <a href={socials.email}>email {EMAIL}</a>.
              </>
            )}
          </p>
          <button type="button" className="talk__back" onClick={() => goBack(index - 1)} disabled={status === "sending"}>
            <ArrowLeft size={18} aria-hidden="true" /> Back
          </button>
        </form>
      )}
    </div>
  )
}
