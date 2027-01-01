"use client"

import { useRef, useState, type CSSProperties } from "react"
import { Plus } from "lucide-react"
import { ScrollTrigger } from "@/lib/gsap"
import { useReveals } from "@/lib/useReveals"
import { stack } from "@/data/portfolio"
import { asset } from "@/lib/utils"
import { Orbit } from "./Orbit"
import { SectionHead } from "./SectionHead"

export function Stack() {
  const root = useRef<HTMLElement>(null)
  // One group is always open, and its ring is the one lit in the orbit.
  const [active, setActive] = useState(0)
  useReveals(root)

  return (
    <section ref={root} id="stack" className="stack section wrap">
      <SectionHead title="Tech Stack">Every ring is a group of tools. Pick one to see what is in it.</SectionHead>

      <div className="stack__layout">
        <Orbit active={active} onPick={setActive} />

        <ul className="directory" data-reveal="up">
          {stack.map((group, i) => {
            const isOpen = active === i
            return (
              <li key={group.title} className={`directory__group${isOpen ? " is-open" : ""}`}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`stack-${i}`}
                    onClick={() => setActive(i)}
                  >
                    <span className="directory__title">{group.title}</span>
                    <Plus className="directory__icon" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`stack-${i}`}
                  className="directory__panel"
                  // The page got taller or shorter, so scroll positions below have moved.
                  onTransitionEnd={(e) => e.target === e.currentTarget && ScrollTrigger.refresh()}
                >
                  <ul>
                    {group.items.map((t) => (
                      <li key={t.name}>
                        <span
                          className="directory__logo"
                          aria-hidden="true"
                          style={{ "--icon": `url(${asset(`/icons/${t.icon}.svg`)})` } as CSSProperties}
                        />
                        {t.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
