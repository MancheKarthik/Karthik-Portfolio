"use client"

import { useRef } from "react"
import { ChevronsLeftRight } from "lucide-react"
import { gsap, useGSAP, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap"
import { H, SCALE, W, drawData, drawPencil, prepare } from "./eye"

/** One eye, seen as data on the left of the divider and drawn by hand on the right. A range input moves it. */
export function TwoWays() {
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const intro = useRef<gsap.core.Timeline | null>(null)

  const split = (value: number) => root.current!.style.setProperty("--split", String(value / 100))

  useGSAP(
    () => {
      const el = root.current!
      const [data, pencil] = gsap.utils.toArray<HTMLCanvasElement>("canvas", el).map((canvas) => {
        const c = canvas.getContext("2d")!
        c.setTransform(SCALE, 0, 0, SCALE, 0, 0)
        return c
      })

      // Drawn shortly before it is needed, so it costs the first paint nothing.
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom+=600",
        once: true,
        onEnter: () => {
          const color = getComputedStyle(el).color
          const { picture, cells } = prepare()
          drawPencil(pencil, picture, color)
          if (prefersReducedMotion()) return drawData(data, cells, color, 1)

          // The grid fills in, then the divider pulls back to uncover the drawing.
          const state = { progress: 0, value: 100 }
          split(100)
          intro.current = gsap
            .timeline({ scrollTrigger: { trigger: el, start: "top 65%", once: true } })
            .to(state, { progress: 1, duration: 1.3, ease: "power2.out", onUpdate: () => drawData(data, cells, color, state.progress) })
            .to(state, { value: 50, duration: 1.6, ease: "expo.inOut", onUpdate: () => split(state.value) }, 0.7)
        },
      })
    },
    { scope: root },
  )

  const move = () => {
    // Taking hold of the divider finishes the introduction at once.
    intro.current?.progress(1)
    intro.current = null
    split(Number(input.current!.value))
  }

  return (
    <div ref={root} className="two-ways">
      <canvas className="two-ways__data" width={W * SCALE} height={H * SCALE} aria-hidden="true" />
      <canvas className="two-ways__pencil" width={W * SCALE} height={H * SCALE} aria-hidden="true" />
      <input
        ref={input}
        type="range"
        min={0}
        max={100}
        defaultValue={50}
        onInput={move}
        className="two-ways__range"
        aria-label="An eye, shown as data on the left and as a pencil drawing on the right. Move the divider between them."
      />
      <span className="two-ways__divider" aria-hidden="true">
        <span className="two-ways__handle">
          <ChevronsLeftRight size={20} />
        </span>
      </span>
    </div>
  )
}
