"use client"

import { useRef } from "react"
import { gsap, useGSAP, DUR, MOTION_OK } from "@/lib/gsap"
import { useReveals } from "@/lib/useReveals"
import { timeline, type Milestone } from "@/data/portfolio"
import { SectionHead } from "./SectionHead"

const KIND: Record<Milestone["kind"], string> = {
  work: "Work",
  training: "Training",
  education: "Education",
  certification: "Certification",
  creative: "Creative leadership",
}

/** A ruled line for the career, a hand-drawn one where the work was creative. */
const WAVE = (() => {
  let d = "M10 0"
  for (let i = 1; i <= 60; i++) {
    const u = i / 60
    const swing = Math.sin(u * Math.PI) * 7
    d += `L${(10 + Math.sin(u * Math.PI * 8) * swing).toFixed(1)} ${(u * 100).toFixed(1)}`
  }
  return d
})()

export function Experience() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".entry").forEach((entry) => {
          const q = gsap.utils.selector(entry)
          gsap.fromTo(
            q(".entry__line svg"),
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: entry, start: "top 72%", end: "bottom 72%", scrub: 0.4 },
            },
          )
          gsap
            .timeline({ defaults: { duration: DUR.slow }, scrollTrigger: { trigger: entry, start: "top 80%", once: true } })
            .from(q(".entry__node"), { scale: 0, duration: DUR.base }, 0)
            .from(q(".entry__when, .entry__body > *"), { y: 24, opacity: 0, stagger: 0.06 }, 0)
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="experience" className="experience section wrap">
      <SectionHead title="Experience & Education">Where I work, what I trained in, and the creative side that ran alongside it.</SectionHead>

      <ol className="timeline">
        {timeline.map((m) => (
          <li key={m.id} className={`entry entry--${m.kind}`}>
            <div className="entry__when">
              <p>{m.period}</p>
              <p>{KIND[m.kind]}</p>
            </div>
            <div className="entry__line" aria-hidden="true">
              <svg viewBox="0 0 20 100" preserveAspectRatio="none" fill="none">
                <path d={m.kind === "creative" ? WAVE : "M10 0V100"} vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="entry__node" />
            </div>
            <div className="entry__body">
              <h3>{m.title}</h3>
              <p className="entry__place">
                {m.place}
                {m.location && <span>, {m.location}</span>}
              </p>
              {m.points && (
                <ul>
                  {m.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
              {m.note && <p className="entry__note">Coursework: {m.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
