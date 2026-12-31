"use client"

import { useRef } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { EMAIL, PHONE, socials } from "@/data/portfolio"
import { TwoFaced } from "../TwoFaced"
import { Conversation } from "./Conversation"

export function Contact() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(".contact__talk, .contact__direct", {
          y: 28,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 0.9,
          scrollTrigger: { trigger: root.current, start: "top 65%" },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="contact" className="contact">
      <div className="contact__inner">
        <h2 className="contact__title">
          <span>Let&apos;s Build</span> <TwoFaced text="Something" />
        </h2>

        <div className="contact__talk">
          <Conversation />
        </div>

        <p className="contact__direct">
          <span>Prefer direct?</span>
          <a href={socials.email}>{EMAIL}</a>
          <a href={socials.phone}>{PHONE}</a>
        </p>
      </div>
    </section>
  )
}
