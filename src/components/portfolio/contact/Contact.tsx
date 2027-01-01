"use client"

import { useRef } from "react"
import { useReveals } from "@/lib/useReveals"
import { EMAIL, PHONE, socials } from "@/data/portfolio"
import { SectionHead } from "../SectionHead"
import { Conversation } from "./Conversation"

export function Contact() {
  const root = useRef<HTMLElement>(null)
  useReveals(root)

  return (
    <section ref={root} id="contact" className="contact section wrap">
      <SectionHead
        title={
          <>
            Let’s make something <em>meaningful.</em>
          </>
        }
      />
      <div className="contact__grid">
        <div className="contact__direct" data-reveal="up">
          <p>Two questions and your email. Or skip the questions:</p>
          <a href={socials.email} className="link">
            {EMAIL}
          </a>
          <a href={socials.phone} className="link">
            {PHONE}
          </a>
        </div>
        <Conversation />
      </div>
    </section>
  )
}
