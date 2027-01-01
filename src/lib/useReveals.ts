"use client"

import type { RefObject } from "react"
import { gsap, useGSAP, SplitText, DUR, MOTION_OK } from "./gsap"

/**
 * The shared scroll language. Mark elements up with:
 *   data-reveal="lines"  text rises line by line from behind a mask
 *   data-reveal="up"     a block settles into place
 *   data-reveal="rule"   a line draws itself from the left
 *
 * Markup is always visible; these are `from` tweens created at runtime, so nothing stays hidden if
 * scripts fail or motion is reduced. Only opacity is animated (never visibility) to keep everything focusable.
 */
export function useReveals(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const at = (trigger: Element) => ({ trigger, start: "top 88%", once: true })

        gsap.utils.toArray<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "line",
            autoSplit: true,
            aria: "none",
            onSplit: (self) =>
              gsap.from(self.lines, { yPercent: 110, stagger: 0.08, duration: DUR.slow, scrollTrigger: at(el) }),
          })
        })
        gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) => {
          gsap.from(el, { y: 32, opacity: 0, duration: DUR.slow, scrollTrigger: at(el) })
        })
        gsap.utils.toArray<HTMLElement>('[data-reveal="rule"]').forEach((el) => {
          gsap.from(el, { scaleX: 0, transformOrigin: "0 50%", duration: DUR.slow, scrollTrigger: at(el) })
        })
      })
    },
    { scope },
  )
}
