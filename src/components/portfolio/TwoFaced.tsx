"use client"

import { useRef } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { cn } from "@/lib/utils"

/**
 * One word, two materials: a pixel grid on the left of the seam, pencil hatching on the right.
 * The seam crosses as the word scrolls past, and follows the pointer on hover.
 */
export function TwoFaced({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current!
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          el,
          { "--seam": "100%" },
          {
            "--seam": "0%",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 78%", end: "top 28%", scrub: 0.6 },
          },
        )
      })

      mm.add(`(pointer: fine) and ${MOTION_OK}`, () => {
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          el.style.setProperty("--hover-seam", `${((e.clientX - r.left) / r.width) * 100}%`)
        }
        const leave = () => el.style.removeProperty("--hover-seam")
        el.addEventListener("pointermove", move)
        el.addEventListener("pointerleave", leave)
        return () => {
          el.removeEventListener("pointermove", move)
          el.removeEventListener("pointerleave", leave)
        }
      })
    },
    { scope: ref },
  )

  return (
    <span ref={ref} className={cn("two-faced", className)}>
      <span className="two-faced__grid">{text}</span>
      <span className="two-faced__hatch" aria-hidden="true">
        {text}
      </span>
    </span>
  )
}
