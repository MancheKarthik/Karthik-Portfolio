"use client"

import { useRef } from "react"
import Image from "next/image"
import { gsap, useGSAP, SplitText, MOTION_OK } from "@/lib/gsap"
import { useReveals } from "@/lib/useReveals"
import { about } from "@/data/portfolio"
import { asset } from "@/lib/utils"
import { TwoWays } from "./TwoWays"

export function About() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        // The statement fills with colour as it is scrolled through, one line after the next.
        SplitText.create(".about__statement", {
          type: "lines",
          linesClass: "about__fill",
          autoSplit: true,
          aria: "none",
          onSplit: (self) => {
            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: self.elements[0], start: "top 78%", end: "bottom 60%", scrub: 0.6 },
            })
            // Longer lines take longer, so the fill moves at one reading speed.
            self.lines.forEach((line) => {
              tl.fromTo(line, { "--fill": 0 }, { "--fill": 1, duration: (line as HTMLElement).offsetWidth / 1000 })
            })
            return tl
          },
        })
      })
    },
    { scope: root },
  )

  const { portrait, logic, imagination } = about

  return (
    <section ref={root} id="about" className={`about section wrap${portrait ? " has-portrait" : ""}`}>
      <h2 className="sr-only">About me</h2>
      <p className="about__statement">
        {about.statement}
      </p>
      {portrait && (
        <Image
          src={asset(portrait.src)}
          width={portrait.width}
          height={portrait.height}
          alt="Karthik Manche"
          sizes="(min-width: 64rem) 28vw, 100vw"
          className="about__portrait"
          data-reveal="up"
        />
      )}

      <div className="about__sides">
        <TwoWays />
        {[logic, imagination].map((side) => (
          <article key={side.title} className={side === imagination ? "about__side is-art" : "about__side"}>
            <h3 data-reveal="lines">{side.title}</h3>
            <div data-reveal="up">
              <p>{side.text}</p>
              <ul>
                {side.interests.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
