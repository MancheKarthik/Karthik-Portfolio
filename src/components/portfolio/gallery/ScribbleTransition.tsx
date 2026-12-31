"use client"

import { useRef } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"

/** Back-and-forth shading, top to bottom, wide enough that the finished drawing is solid paper. */
const ROWS = 9
const zigzag = (offset: number) => {
  const step = 1000 / ROWS
  let d = `M-160 ${-60 + offset}`
  for (let i = 0; i <= ROWS + 1; i++) {
    const y = i * step + offset
    d += i % 2 ? ` L-140 ${y + step * 0.2}` : ` L1740 ${y - step * 0.55}`
  }
  return d
}

/** The dark half of the site is shaded over into paper, one pencil pass at a time. */
export function ScribbleTransition() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 104%", scrub: 0.5 } })
          .from(".scribble__line", { drawSVG: "0%", duration: 0.94 }, 0)
          .from(".scribble__fill", { drawSVG: "0%", duration: 0.94 }, 0.06)
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="scribble">
      <svg className="scribble__art" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className="scribble__line" d={zigzag(118)} strokeWidth="5" />
        <path className="scribble__line" d={zigzag(-122)} strokeWidth="3" />
        <path className="scribble__fill" d={zigzag(0)} strokeWidth="230" />
      </svg>
      <h2 className="scribble__title">
        <span>Beyond</span> <span>the Code</span>
      </h2>
    </div>
  )
}
