"use client"

import { useRef, type ComponentType, type PointerEvent } from "react"
import { gsap, prefersReducedMotion } from "@/lib/gsap"
import type { ProjectVisualId } from "@/data/portfolio"
import { toLocal, useVisual } from "./useVisual"

/*
 * Concept illustrations, one per project, drawn in the colours of the panel they sit on:
 * currentColor for line work, --hot for the highlight, --field for the background.
 * They describe what a project is about. They are not screenshots and carry no data.
 */

const VIEW = "0 0 900 640"
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** Deterministic 0–1 noise, so server and client draw the same picture. */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return Math.round((x - Math.floor(x)) * 1000) / 1000
}

/* Nexon: documents are read, broken into pieces, linked together, and come back as an answer. */
const DOCS = range(4).map((i) => ({ x: 40 + (i % 2) * 34, y: 40 + i * 142 }))
const NODES = [
  [330, 120], [420, 60], [450, 200], [350, 270], [520, 120], [470, 330], [360, 420], [560, 250],
  [450, 480], [560, 400], [370, 560], [560, 540],
] as const
const EDGES = [
  [0, 1], [0, 2], [1, 4], [2, 4], [2, 3], [3, 5], [2, 7], [4, 7], [5, 7], [3, 6], [5, 9], [6, 8], [8, 9], [6, 10], [8, 11], [9, 11],
] as const
const ANSWER = [2, 7, 9, 5]

function Knowledge() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    tl.from(q(".k-scan"), { attr: { y1: 0, y2: 0 }, opacity: 0, stagger: 0.18, duration: 0.7, ease: "power1.inOut" })
      .from(q(".k-chunk"), { attr: { x: 110 }, opacity: 0, stagger: { each: 0.05, from: "random" }, duration: 0.8 }, 0.35)
      .from(q(".k-edge"), { drawSVG: "0%", stagger: 0.04, duration: 0.6, ease: "power2.inOut" }, 0.9)
      .from(q(".k-hot"), { drawSVG: "0%", stagger: 0.16, duration: 0.45, ease: "power2.inOut" }, 1.9)
      .from(q(".k-pulse"), { attr: { r: 0 }, stagger: 0.16, duration: 0.5, ease: "back.out(3)" }, 1.9)
      .from(q(".k-line"), { scaleX: 0, transformOrigin: "0 50%", stagger: 0.12, duration: 0.6, ease: "power3.out" }, 2.6)
      .to({}, { duration: 2.4 })
  })
  return (
    <svg ref={ref} viewBox={VIEW} fill="none" stroke="currentColor" strokeWidth="2">
      <g data-depth="-14">
        {DOCS.map((d, i) => (
          <g key={i} transform={`translate(${d.x} ${d.y})`}>
            <path d="M0 0H72L96 24V116H0Z M72 0V24H96" />
            {range(5).map((l) => (
              <path key={l} d={`M14 ${40 + l * 14}H${52 + rand(i * 5 + l) * 30}`} opacity=".45" />
            ))}
            <line className="k-scan" x1="-8" x2="104" y1={40 + rand(i + 3) * 56} y2={40 + rand(i + 3) * 56} stroke="var(--hot)" strokeWidth="3" />
          </g>
        ))}
      </g>
      <g data-depth="10" fill="currentColor" stroke="none">
        {range(26).map((i) => (
          <rect key={i} className="k-chunk" x={190 + rand(i) * 90} y={50 + rand(i + 50) * 530} width="9" height="9" opacity={0.35 + rand(i + 9) * 0.5} />
        ))}
      </g>
      <g data-depth="26">
        {EDGES.map(([a, b]) => (
          <path key={`${a}-${b}`} className="k-edge" d={`M${NODES[a]}L${NODES[b]}`} opacity=".45" />
        ))}
        {ANSWER.slice(1).map((n, i) => (
          <path key={n} className="k-hot" d={`M${NODES[ANSWER[i]]}L${NODES[n]}`} stroke="var(--hot)" strokeWidth="4" />
        ))}
        {NODES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={7 + rand(i) * 6} fill="var(--field)" />
        ))}
        {ANSWER.map((n) => (
          <circle key={n} className="k-pulse" cx={NODES[n][0]} cy={NODES[n][1]} r="13" fill="var(--hot)" stroke="none" />
        ))}
      </g>
      <g data-depth="40">
        <path className="k-hot" d="M573 400C620 400 610 330 650 330" stroke="var(--hot)" strokeWidth="4" />
        <path d="M650 210H870V450H690L650 486Z" fill="var(--field)" />
        <g stroke="none" fill="currentColor">
          {[170, 150, 176, 120, 90].map((w, i) => (
            <rect key={i} className="k-line" x="674" y={240 + i * 36} width={w} height="12" fill={i === 0 ? "var(--hot)" : undefined} />
          ))}
        </g>
      </g>
    </svg>
  )
}

/* Fart Raft: a crowded raft, pushed along the way the title promises. */
const wave = (y: number, amp: number, len: number) => {
  let d = `M-${len} ${y}`
  for (let x = -len; x < 900 + len; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`
  return d
}
const CREW = [
  { x: 372, h: 74 },
  { x: 436, h: 92 },
  { x: 508, h: 68 },
  { x: 572, h: 84 },
]

function Raft() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    svg.querySelectorAll<SVGElement>(".r-wave").forEach((w, i) => {
      tl.to(w, { x: i % 2 ? -Number(w.dataset.len) : Number(w.dataset.len), duration: 6, ease: "none" }, 0)
    })
    tl.to(q(".r-raft"), { keyframes: { y: [0, -16, 4, -10, 0], rotation: [0, -3, 2.5, -1.5, 0] }, svgOrigin: "470 420", duration: 6, ease: "sine.inOut" }, 0)
      .to(q(".r-crew"), { keyframes: { y: [0, -14, 0] }, stagger: 0.12, duration: 0.5, ease: "power1.inOut" }, 1.1)
      .to(q(".r-crew"), { keyframes: { y: [0, -14, 0] }, stagger: 0.12, duration: 0.5, ease: "power1.inOut" }, 3.9)
    q(".r-puff").forEach((p, i) => {
      tl.fromTo(
        p,
        { attr: { r: 6, cx: 306, cy: 404 }, opacity: 1 },
        { attr: { r: 34 + rand(i) * 34, cx: 210 - rand(i + 4) * 130, cy: 390 - rand(i + 8) * 120 }, opacity: 0, duration: 1.9, ease: "power2.out" },
        0.2 + i * 0.55,
      )
    })
    tl.repeatDelay(0)
  })
  return (
    <svg ref={ref} viewBox={VIEW} fill="none" stroke="currentColor" strokeWidth="3">
      <g data-depth="-20">
        <circle cx="700" cy="150" r="74" fill="var(--hot)" stroke="none" />
        <path d="M60 130h120M96 152h150M560 236h90M600 256h70" opacity=".5" />
      </g>
      <g data-depth="-8">
        <path className="r-wave" data-len="180" d={wave(372, 26, 180)} opacity=".4" />
        <path className="r-wave" data-len="240" d={wave(400, 34, 240)} opacity=".6" />
      </g>
      <g data-depth="14">
        <g>
          {range(8).map((i) => (
            <circle key={i} className="r-puff" cx={250 - i * 22} cy={396 - rand(i) * 70} r={10 + i * 3} opacity=".5" fill="var(--field)" />
          ))}
        </g>
        <g className="r-raft">
          <path d="M640 404V170M640 178l74 26-74 30" fill="var(--hot)" />
          {CREW.map((c, i) => (
            <g key={c.x} className="r-crew">
              <rect x={c.x} y={404 - c.h} width="44" height={c.h} fill={i === 1 ? "var(--hot)" : "var(--field)"} />
              <rect x={c.x + 5} y={404 - c.h - 34} width="34" height="34" fill="var(--field)" />
              <path d={`M${c.x + 16} ${404 - c.h - 20}v6M${c.x + 29} ${404 - c.h - 20}v6`} />
            </g>
          ))}
          {range(6).map((i) => (
            <rect key={i} x={318 + i * 60} y="404" width="60" height="30" fill="var(--field)" />
          ))}
          <path d="M306 419h384" />
        </g>
      </g>
      <g data-depth="34">
        <path className="r-wave" data-len="200" d={`${wave(446, 30, 200)} V660 H-200Z`} fill="var(--field)" />
        <path className="r-wave" data-len="260" d={`${wave(500, 34, 260)} V660 H-260Z`} fill="var(--field)" />
        <path className="r-wave" data-len="220" d={`${wave(562, 30, 220)} V660 H-220Z`} fill="currentColor" />
      </g>
    </svg>
  )
}

/* Employee Management System: people, and the lines between them. */
const TEAM = [
  { x: 450, y: 90, up: -1 },
  { x: 190, y: 290, up: 0 },
  { x: 450, y: 290, up: 0 },
  { x: 710, y: 290, up: 0 },
  { x: 80, y: 500, up: 1 },
  { x: 228, y: 500, up: 1 },
  { x: 376, y: 500, up: 2 },
  { x: 524, y: 500, up: 2 },
  { x: 672, y: 500, up: 3 },
  { x: 820, y: 500, up: 3 },
]

function Team() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    tl.from(q(".t-person"), { scale: 0, transformOrigin: "50% 50%", stagger: 0.09, duration: 0.6, ease: "back.out(1.8)" })
      .from(q(".t-line"), { drawSVG: "0%", stagger: 0.07, duration: 0.5, ease: "power2.inOut" }, 0.35)
    ;[4, 7, 9].forEach((leaf) => {
      const chain: number[] = []
      for (let n = leaf; n >= 0; n = TEAM[n].up) chain.push(n)
      const hot = chain.map((n) => q(`[data-hot="${n}"]`)[0])
      tl.to(hot, { opacity: 1, stagger: 0.16, duration: 0.25 }, ">0.2").to(hot, { opacity: 0, duration: 0.4 }, ">0.7")
    })
  })
  const head = (
    <>
      <circle cy="-14" r="15" />
      <path d="M-28 32C-28 -2 28 -2 28 32Z" />
    </>
  )
  return (
    <svg ref={ref} viewBox={VIEW} fill="none" stroke="currentColor" strokeWidth="2">
      <g data-depth="12">
        {TEAM.map((p, i) => {
          if (p.up < 0) return null
          const boss = TEAM[p.up]
          const mid = (boss.y + p.y) / 2
          return <path key={i} className="t-line" d={`M${boss.x} ${boss.y + 52}V${mid}H${p.x}V${p.y - 52}`} opacity=".55" />
        })}
      </g>
      <g data-depth="28">
        {TEAM.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <g className="t-person">
              <rect x="-46" y="-52" width="92" height="104" fill="var(--field)" />
              {head}
              <g data-hot={i} opacity={i === 0 ? 1 : 0} fill="var(--on-hot)" stroke="var(--on-hot)">
                <rect x="-46" y="-52" width="92" height="104" fill="var(--hot)" stroke="none" />
                {head}
              </g>
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}

/* Shopify: products arrive loose, pass through the automation, and leave sorted. */
function Storefront() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    range(6).forEach((i) => {
      const col = i % 3
      const row = Math.floor(i / 3)
      const at = i * 0.75
      const item = q(`[data-item="${i}"]`)
      tl.fromTo(item, { x: -420, y: 180 - row * 250 + (rand(i) - 0.5) * 120, rotation: (rand(i + 2) - 0.5) * 50, opacity: 0, transformOrigin: "50% 50%" }, { opacity: 1, duration: 0.2 }, at)
        .to(item, { x: -col * 140 - 170, y: 125 - row * 250, rotation: 0, duration: 0.8, ease: "power2.in" }, at)
        .to(q(".s-gate"), { keyframes: { scaleY: [1, 0.92, 1] }, svgOrigin: "380 320", duration: 0.3 }, at + 0.75)
        .from(q(`[data-fill="${i}"]`), { opacity: 0, duration: 0.15 }, at + 0.85)
        .to(item, { x: 0, y: 0, duration: 0.8, ease: "power3.out" }, at + 0.85)
        .from(q(`[data-tick="${i}"]`), { drawSVG: "0%", duration: 0.3 }, at + 1.5)
    })
    tl.to({}, { duration: 1.8 })
  })
  return (
    <svg ref={ref} viewBox={VIEW} fill="none" stroke="currentColor" strokeWidth="3">
      <g data-depth="-10">
        <path d="M30 445H880M30 195H880" strokeDasharray="4 12" opacity=".6" />
      </g>
      <g data-depth="24">
        {range(6).map((i) => {
          const x = 460 + (i % 3) * 140
          const y = 80 + Math.floor(i / 3) * 250
          return (
            <g key={i} data-item={i}>
              <path d={`M${x} ${y + 34}L${x + 57} ${y}L${x + 114} ${y + 34}V${y + 190}H${x}Z`} fill="var(--field)" />
              <path data-fill={i} d={`M${x} ${y + 34}L${x + 57} ${y}L${x + 114} ${y + 34}V${y + 190}H${x}Z`} fill="var(--hot)" />
              <circle cx={x + 57} cy={y + 32} r="8" fill="var(--field)" />
              <path data-tick={i} d={`M${x + 34} ${y + 112}l16 18 32-38`} stroke="var(--on-hot)" strokeWidth="6" />
            </g>
          )
        })}
      </g>
      <g data-depth="8" className="s-gate">
        <path d="M350 30H410V610H350Z" fill="currentColor" />
        <path d="M380 60V580" stroke="var(--field)" strokeWidth="6" strokeDasharray="10 16" />
      </g>
    </svg>
  )
}

/* Crime Analytics: a city block grid where activity gathers. The pointer warms the blocks it crosses. */
const HOTSPOTS = [
  [250, 210],
  [600, 160],
  [520, 450],
] as const
const BLOCKS = range(14 * 10).map((i) => {
  const cx = i % 14
  const cy = Math.floor(i / 14)
  const x = cx * 60 + 4 + (cy > 4 ? 14 : 0)
  const y = cy * 64 + 4
  const d = Math.min(...HOTSPOTS.map(([hx, hy]) => Math.hypot(hx - x - 25, hy - y - 27)))
  const heat = Math.max(0, 1 - d / 170) * (0.75 + rand(i) * 0.25)
  return { x, y, w: 40 + rand(i + 200) * 14, h: 46 + rand(i + 400) * 12, heat: Math.round(heat * 100) / 100, open: rand(i + 90) > 0.94 }
})

function Heatmap() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    tl.fromTo(q(".h-scan"), { x: 0 }, { x: 900, duration: 2.4, ease: "none" }, 0)
      .fromTo(q(".h-heat"), { opacity: 0 }, { opacity: (_, el: SVGElement) => Number(el.dataset.heat), duration: 0.5, stagger: (_, el: SVGElement) => (Number(el.dataset.x) / 900) * 2.4 }, 0)
      .fromTo(q(".h-ring"), { attr: { r: 0 }, opacity: 1 }, { attr: { r: 120 }, opacity: 0, duration: 1.6, stagger: 0.35, ease: "power2.out" }, 2.4)
      .to({}, { duration: 1.5 })
  })
  const warm = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return
    const p = toLocal(e.currentTarget, e)
    e.currentTarget.querySelectorAll<SVGElement>(".h-touch").forEach((el, i) => {
      const d = Math.hypot(BLOCKS[i].x + 25 - p.x, BLOCKS[i].y + 27 - p.y)
      if (d < 95) gsap.fromTo(el, { opacity: 1 - d / 110 }, { opacity: 0, duration: 1.6, overwrite: true })
    })
  }
  return (
    <svg ref={ref} viewBox={VIEW} fill="none" stroke="currentColor" onPointerMove={warm}>
      <rect width="900" height="640" fill="transparent" stroke="none" />
      <g data-depth="14">
        {BLOCKS.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} opacity={b.open ? 0.9 : 0.32} strokeDasharray={b.open ? "3 5" : undefined} />
            <rect className="h-heat" data-heat={b.heat} data-x={b.x} x={b.x} y={b.y} width={b.w} height={b.h} opacity={b.heat} fill="var(--hot)" stroke="none" />
            <rect className="h-touch" x={b.x} y={b.y} width={b.w} height={b.h} opacity="0" fill="currentColor" stroke="none" />
          </g>
        ))}
      </g>
      <g data-depth="30" strokeWidth="2">
        {HOTSPOTS.map(([x, y]) => (
          <g key={x}>
            <circle className="h-ring" cx={x} cy={y} r="70" />
            <path d={`M${x - 16} ${y}h32M${x} ${y - 16}v32`} strokeWidth="3" />
          </g>
        ))}
      </g>
      <path className="h-scan" d="M0 0V640" stroke="var(--hot)" strokeWidth="3" />
    </svg>
  )
}

/* Climate risk: contour lines, and a water level the pointer can raise and lower. */
const contour = (cx: number, cy: number, r: number, seed: number) => {
  const pts = range(14).map((i) => {
    const a = (i / 14) * Math.PI * 2
    const k = r * (0.82 + rand(i + seed) * 0.36)
    return [cx + Math.cos(a) * k * 1.35, cy + Math.sin(a) * k] as const
  })
  const mid = (a: readonly [number, number], b: readonly [number, number]) =>
    `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  return `M${mid(pts[13], pts[0])}${pts.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % 14])}`).join("")}Z`
}
const CONTOURS = [
  ...range(7).map((i) => contour(350, 250, 28 + i * 28, 3)),
  ...range(5).map((i) => contour(690, 410, 22 + i * 25, 40)),
]

function Flood() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    tl.from(q(".f-line"), { drawSVG: "0%", stagger: 0.08, duration: 1.4, ease: "power1.inOut" }, 0)
      .fromTo(q(".f-rain"), { y: -80, opacity: 0 }, { keyframes: { y: [-80, 0, 90], opacity: [0, 0.8, 0] }, stagger: { each: 0.07, from: "random" }, duration: 0.8, ease: "none" }, 0.6)
      .fromTo(q(".f-tide"), { y: 190 }, { y: 0, duration: 3.2, ease: "sine.inOut" }, 1)
      .to(q(".f-tide"), { y: 190, duration: 2.6, ease: "sine.inOut" }, 5)
  })
  const level = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return
    const p = toLocal(e.currentTarget, e)
    gsap.to(e.currentTarget.querySelector(".f-level"), { y: gsap.utils.clamp(-260, 140, p.y - 430), duration: 1.4, overwrite: true })
  }
  return (
    <svg
      ref={ref}
      viewBox={VIEW}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      onPointerMove={level}
      onPointerLeave={(e) => gsap.to(e.currentTarget.querySelector(".f-level"), { y: 0, duration: 1.4, overwrite: true })}
    >
      <defs>
        <clipPath id="flood-frame">
          <rect width="900" height="640" />
        </clipPath>
        <pattern id="flood-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <rect width="9" height="4" fill="var(--hot)" stroke="none" />
        </pattern>
      </defs>
      <rect width="900" height="640" fill="transparent" stroke="none" />
      <g clipPath="url(#flood-frame)">
        <g data-depth="16">
          {CONTOURS.map((d, i) => (
            <path key={i} className="f-line" d={d} opacity={0.95 - (i % 7) * 0.09} />
          ))}
        </g>
        <g className="f-level">
          <g className="f-tide">
            <path d="M-20 430Q120 404 260 430T540 430T820 430T1100 430V1000H-20Z" fill="url(#flood-hatch)" />
          </g>
        </g>
        <g data-depth="36">
          {range(26).map((i) => (
            <path key={i} className="f-rain" d={`M${30 + rand(i) * 850} ${30 + rand(i + 70) * 260}l-10 34`} opacity=".5" strokeWidth="3" />
          ))}
        </g>
      </g>
    </svg>
  )
}

/* Campus Cruise: buildings, paths, and a route being walked between two of them. */
const ROUTE = "M130 540H300V400H470V250H640V130H770"
const BUILDINGS = [
  "M50 60H230V170H150V240H50Z", "M340 60H540V180H340Z", "M50 320H220V460H50Z", "M360 460H560V590H360Z",
  "M540 310H700V410H620V400H540Z", "M700 200H860V300H700Z", "M640 470H860V590H760V540H640Z",
]

function Campus() {
  const ref = useRef<SVGSVGElement>(null)
  useVisual(ref, (tl, svg) => {
    const q = gsap.utils.selector(svg)
    const route = svg.querySelector<SVGPathElement>(".c-route")!
    tl.from(q(".c-building"), { scale: 0.7, opacity: 0, transformOrigin: "50% 100%", stagger: 0.07, duration: 0.6, ease: "back.out(1.6)" }, 0)
      .from(q(".c-pin"), { y: -60, opacity: 0, stagger: 0.2, duration: 0.5, ease: "bounce.out" }, 0.5)
      .from(route, { drawSVG: "0%", duration: 3, ease: "power1.inOut" }, 1.1)
      .to(q(".c-walker"), { motionPath: { path: route, align: route, alignOrigin: [0.5, 0.5] }, duration: 3, ease: "power1.inOut" }, 1.1)
      .to(q(".c-walker"), { attr: { r: 22 }, repeat: 1, yoyo: true, duration: 0.3 }, 4.1)
      .to({}, { duration: 1.4 })
  })
  return (
    <svg ref={ref} viewBox={VIEW} fill="none" stroke="currentColor" strokeWidth="3">
      <g data-depth="-8" opacity=".5" strokeDasharray="2 12" strokeLinecap="round">
        <path d="M285 20V620M20 270H880M590 20V620M20 440H880" />
      </g>
      <g data-depth="14">
        {BUILDINGS.map((d) => (
          <path key={d} className="c-building" d={d} fill="var(--field)" />
        ))}
      </g>
      <g data-depth="22">
        <path className="c-route" d={ROUTE} stroke="var(--hot)" strokeWidth="9" strokeLinejoin="round" />
        {[
          [130, 540],
          [770, 130],
        ].map(([x, y]) => (
          <g key={x} className="c-pin">
            <path d={`M${x} ${y}c-34-40-26-70 0-70s34 30 0 70Z`} fill="currentColor" />
            <circle cx={x} cy={y - 44} r="8" fill="var(--field)" stroke="none" />
          </g>
        ))}
        <circle className="c-walker" cx="130" cy="540" r="14" fill="var(--field)" strokeWidth="5" />
      </g>
    </svg>
  )
}

export const VISUALS: Record<ProjectVisualId, ComponentType> = {
  knowledge: Knowledge,
  raft: Raft,
  team: Team,
  storefront: Storefront,
  heatmap: Heatmap,
  flood: Flood,
  campus: Campus,
}
