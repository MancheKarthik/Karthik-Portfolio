"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { gsap, useGSAP, Flip, ScrollTrigger, MOTION_OK, prefersReducedMotion } from "@/lib/gsap"
import { journey } from "@/data/identity"

/** Career strips. Opening one is a Flip: the others give up their width and it takes it. */
export function Journey() {
  const root = useRef<HTMLDivElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const [open, setOpen] = useState(journey.length - 1)

  const show = (index: number) => {
    if (index === open) return
    if (!prefersReducedMotion()) flip.current = Flip.getState(root.current!.querySelectorAll(".strip"))
    setOpen(index)
  }

  useLayoutEffect(() => {
    const state = flip.current
    if (!state) return
    flip.current = null
    const strip = root.current!.querySelectorAll(".strip")[open]
    Flip.from(state, {
      duration: 0.7,
      ease: "power3.inOut",
      overwrite: true,
      // Stacked strips change the page height on small screens.
      onComplete: () => ScrollTrigger.refresh(),
    })
    gsap.fromTo(
      strip.querySelectorAll(".strip__body > *"),
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, stagger: 0.06, duration: 0.5, delay: 0.35, overwrite: true },
    )
  }, [open])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(".strip__face", {
          clipPath: (i) => (i % 2 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)"),
          stagger: 0.07,
          duration: 1,
          ease: "power3.inOut",
          clearProps: "clipPath",
          scrollTrigger: { trigger: ".strips", start: "top 72%" },
        })
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="journey">
      <div className="journey__head">
        <h3 className="about__title">The journey so far</h3>
        <p className="journey__key">
          <span className="journey__swatch journey__swatch--logic" aria-hidden="true" /> Developer
          <span className="journey__swatch journey__swatch--art" aria-hidden="true" /> Artist
        </p>
      </div>

      <ol className="strips">
        {journey.map((m, i) => (
          <li key={m.id} className={`strip strip--${m.side}${open === i ? " is-open" : ""}`}>
            <div className="strip__face">
              <button
                type="button"
                className="strip__toggle"
                aria-expanded={open === i}
                aria-controls={`journey-${m.id}`}
                onClick={() => show(i)}
              >
                <span className="strip__when">{m.when}</span>
                <span className="strip__title">{m.title}</span>
              </button>
              <div id={`journey-${m.id}`} className="strip__body" hidden={open !== i}>
                <p className="strip__place">{m.place}</p>
                <p className="strip__detail">{m.detail}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
