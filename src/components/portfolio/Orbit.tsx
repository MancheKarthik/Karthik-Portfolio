"use client"

import { useRef, type CSSProperties, type MouseEvent } from "react"
import { gsap, useGSAP, ScrollTrigger, DUR, MOTION_OK } from "@/lib/gsap"
import { stack } from "@/data/portfolio"
import { asset } from "@/lib/utils"

// One ring per group. The smallest group sits closest to the centre, so the planets stay evenly spaced.
const INNER = 23
const OUTER = 93
const rings = stack
  .map((group, index) => ({ ...group, index }))
  .sort((a, b) => a.items.length - b.items.length)
  .map((ring, i, all) => ({
    ...ring,
    size: INNER + ((OUTER - INNER) * i) / (all.length - 1),
    period: 44 + i * 13,
    dir: i % 2 ? -1 : 1,
  }))

const place = (ring: number, k: number, count: number) => {
  const angle = (k / count) * Math.PI * 2 + ring * 0.9 - 0.6
  return { left: `${(50 + 50 * Math.cos(angle)).toFixed(3)}%`, top: `${(50 + 50 * Math.sin(angle)).toFixed(3)}%` }
}

/** The tech stack as a small solar system. Decorative to assistive tech: the directory beside it holds the same list. */
export function Orbit({ active, onPick }: { active: number; onPick: (group: number) => void }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const el = root.current!
        const spin = gsap.timeline({ paused: true })
        el.querySelectorAll<HTMLElement>(".orbit__spin").forEach((ring) => {
          const turn = { duration: Number(ring.dataset.period), ease: "none", repeat: -1 }
          const deg = 360 * Number(ring.dataset.dir)
          spin.to(ring, { rotation: deg, ...turn }, 0)
          // Turned back by the same amount, so icons stay upright.
          spin.to(ring.querySelectorAll(".orbit__face"), { rotation: -deg, ...turn }, 0)
        })
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => spin.paused(!self.isActive),
          onRefresh: (self) => spin.paused(!self.isActive),
        })

        gsap.from(".orbit__ring", {
          scale: 0.6,
          opacity: 0,
          stagger: 0.07,
          duration: DUR.slow,
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        })
      })
    },
    { scope: root },
  )

  const pick = (e: MouseEvent) => {
    const planet = (e.target as Element).closest<HTMLElement>("[data-group]")
    if (planet) onPick(Number(planet.dataset.group))
  }

  return (
    <div ref={root} className="orbit" aria-hidden="true" onClick={pick}>
      <span className="orbit__core">KM</span>
      {rings.map((ring, i) => (
        <div
          key={ring.title}
          className={`orbit__ring${ring.index === active ? " is-active" : ""}`}
          style={{ inset: `${((100 - ring.size) / 2).toFixed(3)}%` }}
        >
          <div className="orbit__spin" data-period={ring.period} data-dir={ring.dir}>
            {ring.items.map((tech, k) => (
              <span
                key={tech.name}
                className="orbit__planet"
                data-group={ring.index}
                style={place(i, k, ring.items.length)}
              >
                <span className="orbit__face">
                  <span className="orbit__body">
                    <span style={{ "--icon": `url(${asset(`/icons/${tech.icon}.svg`)})` } as CSSProperties} />
                  </span>
                  <span className="orbit__label">{tech.name}</span>
                </span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
