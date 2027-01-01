"use client"

import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode, type SyntheticEvent } from "react"
import { gsap, useGSAP, ScrollTrigger, DUR, MOTION_OK, POINTER_OK, prefersReducedMotion } from "@/lib/gsap"
import { stack } from "@/data/portfolio"
import { asset } from "@/lib/utils"
import { Box, Disk, Mark, line, type P3 } from "../iso"
import { marks } from "./marks"

type SystemId = "frontend" | "backend" | "database" | "ai"
type LinkId = "request" | "query" | "job" | "data"

/** Distance between systems, and half the width of the plate each one stands on. */
const S = 320
const P = 88

const tools = (group: string) => stack.find((g) => g.title === group)!.items.slice(0, 4)

/** Ordered back to front, which is also the order they have to be painted in. */
const systems: { id: SystemId; title: string; at: [number, number]; leader: string; tools: ReturnType<typeof tools> }[] = [
  { id: "frontend", title: "Frontend", at: [0, 0], leader: "M-430 0H-152", tools: tools("Frontend") },
  { id: "backend", title: "Backend", at: [S, 0], leader: "M230 0H429.5V160", tools: tools("Backend") },
  { id: "ai", title: "AI & Automation", at: [0, S], leader: "M-429.5 160V320H-215", tools: tools("AI & Automation") },
  { id: "database", title: "Database", at: [S, S], leader: "M152 320H430", tools: tools("Databases") },
]

const links: { id: LinkId; ends: [SystemId, SystemId]; path: P3[] }[] = [
  { id: "request", ends: ["frontend", "backend"], path: [[P, -34], [S - P, -34]] },
  { id: "query", ends: ["backend", "database"], path: [[S, P], [S, S - P]] },
  { id: "job", ends: ["backend", "ai"], path: [[S - P, 40], [S / 2, 40], [S / 2, S - 40], [P, S - 40]] },
  { id: "data", ends: ["ai", "database"], path: [[P, S + 34], [S - P, S + 34]] },
]

/** One visit to an app, told in signals: ask, look up, answer, then hand the slow work over. */
const route: { link: LinkId; back?: boolean; to: SystemId }[] = [
  { link: "request", to: "backend" },
  { link: "query", to: "database" },
  { link: "query", back: true, to: "backend" },
  { link: "request", back: true, to: "frontend" },
  { link: "job", to: "ai" },
  { link: "data", to: "database" },
  { link: "data", back: true, to: "ai" },
  { link: "job", back: true, to: "backend" },
]

const objects: Record<SystemId, ReactNode> = {
  // A page, taken apart: header, sidebar, content.
  frontend: (
    <>
      <Box x={0} y={0} z={14} w={124} d={124} h={6} />
      <Box x={0} y={-47} z={36} w={112} d={18} h={5} />
      <Box x={-39} y={13} z={36} w={34} d={86} h={5}>
        {[-14, 0, 14, 28].map((y) => (
          <path key={y} className="iso-detail" d={line([-49, y, 41], [-29, y, 41])} />
        ))}
      </Box>
      <Box x={20} y={13} z={48} w={72} d={86} h={5}>
        <Mark d={marks.frontend} x={20} y={13} z={53} size={46} />
      </Box>
    </>
  ),
  // Services, stacked.
  backend: (
    <>
      {[14, 42, 70].map((z) => (
        <Box key={z} x={S} y={0} z={z} w={112} d={112} h={20}>
          <path className="iso-detail" d={line([S - 44, 56, z + 10], [S - 4, 56, z + 10])} />
          <path className="iso-detail is-lamp" d={line([S + 34, 56, z + 10], [S + 44, 56, z + 10])} />
          <path className="iso-detail" d={line([S + 56, 40, z + 10], [S + 56, 8, z + 10])} />
        </Box>
      ))}
      <Mark d={marks.backend} x={S} y={0} z={90} size={56} />
    </>
  ),
  // The part everything plugs into.
  ai: (
    <>
      {[-40, -20, 0, 20, 40].map((v) => (
        <g key={v} className="iso-detail">
          <path d={line([v, S + 54, 20], [v, S + 70, 20], [v, S + 70, 8])} />
          <path d={line([54, S + v, 20], [70, S + v, 20], [70, S + v, 8])} />
        </g>
      ))}
      <Box x={0} y={S} z={14} w={108} d={108} h={12} />
      <Box x={0} y={S} z={34} w={72} d={72} h={10}>
        <Mark d={marks.ai} x={0} y={S} z={44} size={44} />
      </Box>
    </>
  ),
  database: (
    <>
      {[14, 40, 66].map((z) => (
        <Disk key={z} x={S} y={S} z={z} r={54} h={19} />
      ))}
      <Mark d={marks.database} x={S} y={S} z={85} size={58} />
    </>
  ),
}

export function ConnectedSystems() {
  const root = useRef<HTMLElement>(null)
  const ambient = useRef<gsap.core.Timeline | null>(null)
  const [active, setActive] = useState<SystemId | null>(null)

  useGSAP(
    () => {
      const el = root.current!
      const q = gsap.utils.selector(el)
      const mm = gsap.matchMedia()

      mm.add({ motion: MOTION_OK, pointer: POINTER_OK, wide: "(min-width: 48rem)" }, (context) => {
        const { motion, pointer, wide } = context.conditions as { motion: boolean; pointer: boolean; wide: boolean }
        if (!motion) return

        // Signals. A short stretch of the line lights up behind each one, on screens with room to see it.
        const signals = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1, defaults: { ease: "power1.inOut" } })
        for (const { link, back, to } of route) {
          const [path] = q(`[data-link="${link}"] .systems__wire`)
          const [trail] = q(`[data-link="${link}"] .systems__trail`)
          const [dot] = q(`[data-link="${link}"] .systems__signal`)
          const [start, end] = back ? [1, 0] : [0, 1]
          const duration = link === "job" ? 1.5 : 0.85
          const hop = gsap
            .timeline()
            .set(dot, { opacity: 1 })
            .to(dot, { motionPath: { path: path as unknown as SVGPathElement, start, end }, duration })
            .set(dot, { opacity: 0 })
            .fromTo(q(`[data-plate="${to}"] .systems__pulse`), { opacity: 1 }, { opacity: 0, duration: 0.9, ease: "power2.out", immediateRender: false }, duration)
          if (wide) {
            hop
              .set(trail, { opacity: 1 }, 0)
              .fromTo(trail, { drawSVG: back ? "100% 100%" : "0% 0%" }, { drawSVG: back ? "35% 75%" : "25% 65%", duration: duration / 2, ease: "power1.in", immediateRender: false }, 0)
              .to(trail, { drawSVG: back ? "0% 0%" : "100% 100%", duration: duration / 2, ease: "power1.out" }, duration / 2)
              .set(trail, { opacity: 0 }, duration)
          }
          signals.add(hop, `>${wide ? -0.55 : 0}`)
        }
        ambient.current = signals

        // Assembly: plates, wiring, then each system is set down on its plate.
        const build = gsap
          .timeline({ defaults: { duration: DUR.slow } })
          .from(q(".systems__plate > .iso-solid path"), { drawSVG: "0%", stagger: 0.04, ease: "power2.inOut" }, 0.05)
          .from(q(".systems__wire"), { drawSVG: "0%", stagger: 0.12, ease: "power2.inOut" }, 0.45)
          .from(q(".systems__lift"), { y: -56, opacity: 0, stagger: 0.12 }, 0.55)
          .from(q(".systems__leader"), { drawSVG: "0%", stagger: 0.08, ease: "power2.inOut" }, 0.8)
          .from(q(".systems__name"), { y: 10, opacity: 0, stagger: 0.08, duration: DUR.base }, 1.05)
        if (!wide) build.timeScale(1.4)

        // Nothing runs while the drawing is off screen.
        let built = false
        const view = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            build.paused(!self.isActive)
            if (built) signals.paused(!self.isActive)
          },
        })
        build.eventCallback("onComplete", () => {
          built = true
          signals.paused(!view.isActive)
        })

        if (!pointer) return () => void (ambient.current = null)

        // Depth: what stands higher moves further.
        const hero = el.closest<HTMLElement>(".hero")!
        const layers = [
          { targets: q(".systems__ground, .systems__labels"), by: 5 },
          { targets: q(".systems__stand"), by: 12 },
        ].map(({ targets, by }) => ({
          by,
          x: gsap.quickTo(targets, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(targets, "y", { duration: 0.9, ease: "power3.out" }),
        }))
        const move = (e: globalThis.PointerEvent) => {
          const r = hero.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width - 0.5
          const py = (e.clientY - r.top) / r.height - 0.5
          for (const l of layers) {
            l.x(-px * 2 * l.by)
            l.y(-py * 2 * l.by)
          }
        }
        const leave = () => layers.forEach((l) => (l.x(0), l.y(0)))
        hero.addEventListener("pointermove", move)
        hero.addEventListener("pointerleave", leave)
        return () => {
          ambient.current = null
          hero.removeEventListener("pointermove", move)
          hero.removeEventListener("pointerleave", leave)
        }
      })
      // CSS holds the drawing back until now, with its own timeout in case this never runs.
      el.classList.add("is-ready")
    },
    { scope: root },
  )

  // The chosen system is lifted off its plate, and the traffic slows so its lines can be read.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      if (ambient.current) gsap.to(ambient.current, { timeScale: active ? 0.35 : 1, duration: DUR.base, overwrite: true })
      for (const { id } of systems) {
        gsap.to(`[data-object="${id}"] .systems__hover`, { y: id === active ? -14 : 0, duration: DUR.base, overwrite: true })
      }
    },
    { scope: root, dependencies: [active] },
  )

  const near = (id: SystemId) => active !== null && links.some((l) => l.ends.includes(id) && l.ends.includes(active))
  const tone = (id: SystemId) => (active === null ? "" : id === active ? " is-active" : near(id) ? " is-near" : " is-far")

  const pick = (e: SyntheticEvent) => {
    const system = (e.target as Element).closest<SVGElement | HTMLElement>("[data-system]")
    setActive((system?.dataset.system as SystemId | undefined) ?? null)
  }
  const hover = (e: PointerEvent) => {
    if (e.pointerType === "mouse") pick(e)
  }
  const leave = (e: PointerEvent) => {
    if (e.pointerType === "mouse") setActive(null)
  }
  const chosen = systems.find((s) => s.id === active)

  return (
    <figure ref={root} className="systems" aria-label="Connected systems: how the parts of an application talk to each other">
      <div className="systems__stage" onPointerOver={hover} onPointerLeave={leave} onClick={pick}>
        <svg viewBox="-440 -100 880 530" fill="none" aria-hidden="true">
          <g className="systems__ground">
            {systems.map((s) => (
              <path key={s.id} className={`systems__leader${tone(s.id)}`} d={s.leader} />
            ))}
            {links.map((l) => (
              <g
                key={l.id}
                data-link={l.id}
                className={`systems__link${active === null ? "" : l.ends.includes(active) ? " is-active" : " is-far"}`}
              >
                <path className="systems__wire" d={line(...l.path)} />
                <path className="systems__trail" d={line(...l.path)} />
                <circle className="systems__signal" r="5" />
              </g>
            ))}
            {systems.map((s) => (
              <g key={s.id} data-plate={s.id} data-system={s.id} className={`systems__plate${tone(s.id)}`}>
                <Box x={s.at[0]} y={s.at[1]} z={-8} w={P * 2} d={P * 2} h={8} />
                <path
                  className="systems__pulse"
                  d={`${line([s.at[0] - P, s.at[1] - P], [s.at[0] + P, s.at[1] - P], [s.at[0] + P, s.at[1] + P], [s.at[0] - P, s.at[1] + P])}Z`}
                />
              </g>
            ))}
          </g>

          <g className="systems__stand">
            {systems.map((s) => (
              <g key={s.id} data-object={s.id} data-system={s.id} className={`systems__object${tone(s.id)}`}>
                <g className="systems__lift">
                  <g className="systems__hover">{objects[s.id]}</g>
                </g>
              </g>
            ))}
          </g>
        </svg>

        <div className="systems__labels">
          {systems.map((s) => (
            <button
              key={s.id}
              type="button"
              data-system={s.id}
              className={`systems__label is-${s.id}${tone(s.id)}`}
              aria-pressed={s.id === active}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive(s.id)}
              onBlur={() => setActive(null)}
            >
              <span className="systems__name">{s.title}</span>
              <span className="systems__tools">
                {s.tools.map((t) => (
                  <Tool key={t.name} {...t} />
                ))}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Phones have no room beside the drawing, so the same label is set beneath it. */}
      <p className="systems__readout" aria-hidden="true">
        {chosen ? chosen.tools.map((t) => <Tool key={t.name} {...t} />) : "Tap a system to see what it is built with."}
      </p>
    </figure>
  )
}

function Tool({ name, icon }: { name: string; icon?: string }) {
  return (
    <span className="systems__tool">
      {icon && <span className="systems__icon" style={{ "--icon": `url(${asset(`/icons/${icon}.svg`)})` } as CSSProperties} />}
      {name}
    </span>
  )
}
