"use client"

import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { threads } from "@/data/identity"

const { groups, places } = threads
const links = places.flatMap((place) => place.tags.map((tech) => ({ tech, place: place.name })))

/** Which tool was used where. Every line is a real tag on a job or a project. */
export function Threads() {
  const root = useRef<HTMLDivElement>(null)
  const [paths, setPaths] = useState<string[]>([])
  const [focus, setFocus] = useState<string | null>(null)

  useEffect(() => {
    const board = root.current!.querySelector<HTMLElement>(".threads__board")!
    const find = (name: string) => board.querySelector<HTMLElement>(`[data-node="${CSS.escape(name)}"]`)!
    const measure = () => {
      const base = board.getBoundingClientRect()
      setPaths(
        links.map(({ tech, place }) => {
          const a = find(tech).getBoundingClientRect()
          const b = find(place).getBoundingClientRect()
          const x1 = a.right - base.left + 8
          const x2 = b.left - base.left - 8
          const y1 = a.top + a.height / 2 - base.top
          const y2 = b.top + b.height / 2 - base.top
          const bend = (x2 - x1) * 0.5
          return `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`
        }),
      )
    }
    const ro = new ResizeObserver(measure)
    ro.observe(board)
    void document.fonts.ready.then(measure)
    return () => ro.disconnect()
  }, [])

  const ready = paths.length > 0
  useGSAP(
    () => {
      if (!ready) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(".thread", {
          drawSVG: "0%",
          stagger: 0.02,
          ease: "none",
          scrollTrigger: { trigger: ".threads__board", start: "top 80%", end: "center 55%", scrub: 0.6 },
        })
      })
    },
    { scope: root, dependencies: [ready] },
  )

  const connected = (name: string) =>
    focus === null || name === focus || links.some((l) => (l.tech === focus && l.place === name) || (l.place === focus && l.tech === name))

  const node = (name: string, side: "tech" | "place") => (
    <button
      type="button"
      data-node={name}
      className={`threads__node threads__node--${side}${connected(name) ? "" : " is-dim"}${focus === name ? " is-focus" : ""}`}
      aria-pressed={focus === name}
      aria-label={`${name}: ${links
        .filter((l) => l.tech === name || l.place === name)
        .map((l) => (l.tech === name ? l.place : l.tech))
        .join(", ")}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(name)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setFocus(null)}
      onFocus={() => setFocus(name)}
      onBlur={() => setFocus(null)}
      onClick={() => setFocus(name)}
    >
      {name}
    </button>
  )

  return (
    <div ref={root} className="threads">
      <div className="threads__head">
        <h3 className="about__title">What I use, and where</h3>
        <p>Pick a tool to see the work it went into, or a project to see what it was made with.</p>
      </div>

      <div className="threads__board">
        <svg className="threads__lines" aria-hidden="true">
          {paths.map((d, i) => {
            const { tech, place } = links[i]
            const on = focus === tech || focus === place
            return (
              <path
                key={`${tech}-${place}`}
                d={d}
                className={`thread${on ? " is-on" : focus ? " is-dim" : ""}`}
              />
            )
          })}
        </svg>

        <div className="threads__tech">
          {groups.map((g) => (
            <div key={g.title} role="group" aria-label={g.title}>
              <p className="threads__label">{g.title}</p>
              <ul>
                {g.items.map((t) => (
                  <li key={t}>{node(t, "tech")}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <ul className="threads__places">
          {places.map((p) => (
            <li key={p.name}>{node(p.name, "place")}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
