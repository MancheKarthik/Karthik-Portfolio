"use client"

import { useRef } from "react"
import { gsap, useGSAP, DUR, MOTION_OK } from "@/lib/gsap"

/** What visitors see until there is artwork in data/gallery.ts: one lit frame, honestly empty. */
export function EmptyWall() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 62%", once: true } })
          .from(".wall__light", { opacity: 0, duration: 1.6, ease: "power2.inOut" })
          .from(".wall__frame", { opacity: 0.25, duration: 1.6, ease: "power2.inOut" }, 0)
          .from(".wall__label", { y: 24, opacity: 0, duration: DUR.slow }, 0.7)
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="wall">
      <div className="wall__light" aria-hidden="true" />
      <div className="wall__frame" aria-hidden="true" />
      <div className="wall__label">
        <p className="wall__title">The first piece goes here</p>
        <p>Pencil sketches, portraits, paintings and digital art. The wall is lit and the work is on its way.</p>
      </div>
    </div>
  )
}
