"use client"

import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"
import { Flip } from "gsap/Flip"

/** The whole site moves with these three durations and two curves. CSS mirrors them in styles/_tokens.scss. */
export const DUR = { fast: 0.35, base: 0.7, slow: 1.1 }
export const EASE = { out: "expo.out", inOut: "expo.inOut" }

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, Flip)
  gsap.defaults({ ease: EASE.out, duration: DUR.base })
  // Mobile browsers resize the viewport whenever the address bar moves. That is not a layout change.
  ScrollTrigger.config({ ignoreMobileResize: true })

  // Crossing a breakpoint or rotating the device rebuilds the scroll animations, and GSAP loses the scroll position
  // on the way, which would send the reader back to the top. One change can fire several rounds, so the first wins.
  let kept: number | null = null
  // Part of GSAP, missing from its types.
  const events = gsap as unknown as { addEventListener(type: string, listener: () => void): void }
  events.addEventListener("matchMediaInit", () => {
    if (kept !== null) return
    kept = window.scrollY
    requestAnimationFrame(() => (kept = null))
  })
  events.addEventListener("matchMedia", () => {
    if (kept !== null) window.scrollTo({ top: kept, behavior: "instant" })
  })
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)"
export const POINTER_OK = `(hover: hover) and (pointer: fine) and ${MOTION_OK}`

export const prefersReducedMotion = () => !window.matchMedia(MOTION_OK).matches

export { gsap, useGSAP, ScrollTrigger, SplitText, Flip }
