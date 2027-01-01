"use client"

import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { gsap, useGSAP, Flip, DUR, EASE, prefersReducedMotion } from "@/lib/gsap"
import { asset } from "@/lib/utils"
import { useModal } from "@/lib/useModal"
import { Preview, type View } from "./Preview"
import { ProjectLinks, type Opening } from "./Slide"

type Props = {
  opening: Opening
  onStep: (by: 1 | -1) => void
  onClose: () => void
}

/** The whole screen for one project. Its picture grows out of the preview on the page, and shrinks back into it. */
export default function CaseStudy({ opening, onStep, onClose }: Props) {
  const { project, source, still, onReturn } = opening
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const shown = useRef<string | null>(null)
  const closing = useRef(false)
  // The preview on the page, hidden while its picture is over here.
  const away = useRef<HTMLElement | null>(null)
  const [view, setView] = useState<View>([opening.shot, -1])
  // Footage waits until the picture has arrived.
  const [settled, setSettled] = useState(false)
  useModal(dialog)

  const frame = () => dialog.current!.querySelector<HTMLElement>(".preview__frame")

  const { contextSafe } = useGSAP(
    () => {
      scroller.current!.scrollTop = 0
      // Strict mode runs this twice for the same project, and both count as opening.
      const first = shown.current === null || shown.current === project.id
      shown.current = project.id
      if (first) scroller.current!.focus({ preventScroll: true })
      else setView([0, -1])
      if (prefersReducedMotion()) return setSettled(true)

      const parts = ".case__title > *, .case__part"
      if (!first) {
        if (away.current) away.current.style.visibility = ""
        gsap.fromTo([frame(), ...gsap.utils.toArray(parts)].filter(Boolean), { opacity: 0 }, { opacity: 1, duration: 0.45, stagger: 0.03, overwrite: true })
        return
      }
      gsap.from(".case__scrim", { opacity: 0, duration: 0.45, ease: "none" })
      gsap.from(".case__chrome, .preview__bar", { opacity: 0, duration: 0.35, delay: 0.45, ease: "none" })
      gsap.from(parts, { y: 36, opacity: 0, duration: DUR.base, stagger: 0.06, delay: 0.35 })
      const target = frame()
      if (source && target) {
        Flip.from(Flip.getState(source), {
          targets: target,
          duration: 0.75,
          ease: EASE.inOut,
          onComplete: () => setSettled(true),
        })
        source.style.visibility = "hidden"
        away.current = source
        return () => void (source.style.visibility = "")
      }
      if (target) gsap.from(target, { opacity: 0, duration: 0.45 })
      setSettled(true)
    },
    { scope: dialog, dependencies: [project.id] },
  )

  const close = contextSafe((after?: () => void) => {
    if (closing.current) return
    closing.current = true
    const done = () => {
      onClose()
      if (after) requestAnimationFrame(() => requestAnimationFrame(after))
    }
    if (prefersReducedMotion()) return done()

    const target = frame()
    const rest = ".case__chrome, .preview__bar, .case__body"
    gsap.killTweensOf([".case__scrim", ".case__chrome", ".preview__bar", ".case__title > *", ".case__part"])
    if (!source?.isConnected || !target) {
      gsap.to(".case__scroll, .case__chrome", { opacity: 0, duration: 0.25, ease: "none" })
      gsap.to(".case__scrim", { opacity: 0, duration: 0.35, ease: "none", onComplete: done })
      return
    }

    const video = target.querySelector<HTMLVideoElement>(".preview__video.is-on")
    video?.pause()
    onReturn?.(view[0], video ? video.currentTime : null)
    Flip.killFlipsOf(target)
    gsap.to(rest, { opacity: 0, duration: 0.2, ease: "none" })
    // Back to the top without the picture noticing: it keeps its place on the screen, or waits just above it.
    const scrolled = Math.min(scroller.current!.scrollTop, target.getBoundingClientRect().height + 80)
    scroller.current!.scrollTop = 0
    if (scrolled) gsap.set(target, { y: `-=${scrolled}` })
    Flip.fit(target, source, { duration: DUR.base, ease: EASE.inOut, onComplete: done })
    gsap.to(".case__scrim", { opacity: 0, duration: 0.45, delay: 0.2, ease: "none" })
  })

  const { title, kind, overview, problem, solution, features, pending, architecture, challenges, stack, link, github } = project
  const shots = project.shots ?? []
  const lead = shots[view[0]] ?? shots[0]
  const hasMedia = Boolean(project.video || shots.length || project.schematic)
  // Screenshots are never enlarged or cropped to a strip, and charts keep their shape.
  const limit = lead && !project.video ? (lead.whole ? `calc(var(--hero) * ${lead.width / lead.height})` : `min(${lead.width}px, var(--hero) * 1.5)`) : "none"

  return (
    <dialog
      ref={dialog}
      className="case"
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      // A browser may close a dialog on its own when Escape is pressed again.
      onClose={() => !dialog.current?.open && onClose()}
    >
      <div className="case__scrim" />

      <div ref={scroller} className="case__scroll" tabIndex={-1}>
        {hasMedia && (
          <div className="case__hero" style={{ "--limit": limit } as CSSProperties}>
            <Preview
              key={project.id}
              project={project}
              view={view}
              onView={setView}
              still={still}
              play={settled ? "view" : "off"}
              sizes="100vw"
            />
          </div>
        )}

        <div className="case__body wrap">
          <header className="case__title">
            <h2 id="case-title">{title}</h2>
            <div className="case__intro">
              <p className="case__lead">{overview}</p>
              {(link || github) && (
                <p className="case__links">
                  <ProjectLinks link={link} github={github} />
                </p>
              )}
            </div>
          </header>

          {problem && (
            <Part title="Problem">
              <p>{problem}</p>
            </Part>
          )}
          {solution && (
            <Part title="Solution">
              <p>{solution}</p>
            </Part>
          )}
          {features && (
            <Part title="Key features">
              <List items={features} />
            </Part>
          )}
          {pending && (
            <Part title="Still in development">
              <List items={pending} />
            </Part>
          )}
          {architecture && (
            <Part title="Architecture">
              <ol className="case__flow">
                {architecture.map((a) => (
                  <li key={a.part}>
                    <strong>{a.part}</strong>
                    <span>{a.role}</span>
                  </li>
                ))}
              </ol>
            </Part>
          )}
          {challenges && (
            <Part title="Development challenges">
              <List items={challenges} />
            </Part>
          )}
          {stack && (
            <Part title="Technology">
              <p>{stack.join(", ")}</p>
            </Part>
          )}
          {shots.length > 1 && (
            <Part title={project.video ? "Worlds" : "Screens"} wide>
              <div className="case__shots">
                {shots.map((s) => (
                  <figure key={s.src} style={{ maxWidth: s.width }}>
                    <Image src={asset(s.src)} alt={s.alt} width={s.width} height={s.height} sizes="(min-width: 64rem) 45vw, 100vw" />
                    <figcaption>{s.label}</figcaption>
                  </figure>
                ))}
              </div>
            </Part>
          )}
          {!problem && !solution && !features && (
            <Part title="Write-up to follow">
              <p>The full case study isn&apos;t written yet. Ask me about it and I&apos;ll walk you through it.</p>
              <button
                type="button"
                className="link"
                onClick={() => close(() => document.getElementById("contact")?.scrollIntoView())}
              >
                Get in touch
              </button>
            </Part>
          )}
        </div>
      </div>

      <div className="case__chrome">
        <p>{kind}</p>
        <button type="button" aria-label="Previous project" onClick={() => onStep(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next project" onClick={() => onStep(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
        <button type="button" aria-label="Close" onClick={() => close()}>
          <X aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="case__list">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

function Part({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <section className={`case__part${wide ? " is-wide" : ""}`}>
      <h3>{title}</h3>
      <div>{children}</div>
    </section>
  )
}
