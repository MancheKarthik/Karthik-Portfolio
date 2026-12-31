"use client"

import { useRef } from "react"
import { gsap, useGSAP, SplitText, MOTION_OK } from "@/lib/gsap"
import { LOCATION, MOTTO, TITLE } from "@/data/portfolio"
import { pillars, story } from "@/data/identity"
import { TwoFaced } from "../TwoFaced"
import { IdentityStage } from "./IdentityStage"
import { Journey } from "./Journey"
import { Threads } from "./Threads"

export function About() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        SplitText.create(".about__story", {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              opacity: 0.16,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: { trigger: ".about__story", start: "top 82%", end: "bottom 52%", scrub: 0.4 },
            }),
        })
        gsap.utils.toArray<HTMLElement>(".pillar__text", root.current).forEach((text) => {
          gsap.from(text, { y: 24, autoAlpha: 0, duration: 0.9, scrollTrigger: { trigger: text, start: "top 86%" } })
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="about" className="about">
      <IdentityStage />

      <div className="about__inner">
        <div className="about__intro">
          <p className="about__story">{story}</p>
          <dl className="about__facts">
            <div>
              <dt>Role</dt>
              <dd>{TITLE}</dd>
            </div>
            <div>
              <dt>Based in</dt>
              <dd>{LOCATION}</dd>
            </div>
            <div>
              <dt>Motto</dt>
              <dd>{MOTTO}</dd>
            </div>
          </dl>
        </div>

        <ol className="pillars">
          {pillars.map(({ title, text }) => (
            <li key={title} className="pillar">
              <h3 className="pillar__title">
                <TwoFaced text={title} />
              </h3>
              <p className="pillar__text">{text}</p>
            </li>
          ))}
        </ol>

        <Journey />
        <Threads />
      </div>
    </section>
  )
}
