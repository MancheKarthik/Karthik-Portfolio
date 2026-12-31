"use client"

import type { RefObject } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"

type Build = (tl: gsap.core.Timeline, svg: SVGSVGElement) => void

/**
 * Lifecycle shared by every project illustration: a looping timeline that only runs while the
 * drawing is on screen, speeds up under the pointer, and tilts its `data-depth` layers.
 * With reduced motion the drawing stays in its finished state.
 */
export function useVisual(ref: RefObject<SVGSVGElement | null>, build: Build) {
  useGSAP(
    () => {
      const svg = ref.current!
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 })
        build(tl, svg)
        const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? tl.play() : tl.pause()), {
          threshold: 0.15,
        })
        io.observe(svg)
        return () => io.disconnect()
      })

      mm.add(`(pointer: fine) and ${MOTION_OK}`, () => {
        const area = svg.closest<HTMLElement>("[data-visual-area]") ?? svg.parentElement!
        const layers = Array.from(svg.querySelectorAll<SVGElement>("[data-depth]")).map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3" }),
        }))
        const move = (e: PointerEvent) => {
          const r = area.getBoundingClientRect()
          const dx = (e.clientX - r.left) / r.width - 0.5
          const dy = (e.clientY - r.top) / r.height - 0.5
          layers.forEach((l) => {
            l.x(dx * l.depth)
            l.y(dy * l.depth)
          })
        }
        const leave = () =>
          layers.forEach((l) => {
            l.x(0)
            l.y(0)
          })
        area.addEventListener("pointermove", move)
        area.addEventListener("pointerleave", leave)
        return () => {
          area.removeEventListener("pointermove", move)
          area.removeEventListener("pointerleave", leave)
        }
      })
    },
    { scope: ref },
  )
}

/** Pointer position in the drawing's own coordinates. */
export function toLocal(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const m = svg.getScreenCTM()
  return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 }
}
