"use client"

import { useRef, type ReactNode } from "react"
import { gsap, useGSAP, SplitText, MOTION_OK } from "@/lib/gsap"

export function SectionHeading({
  lead,
  accent,
  children,
}: {
  eyebrow?: string
  lead: string
  accent: string
  children?: ReactNode
  lag?: boolean
}) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const scrollTrigger = { trigger: root.current, start: "top 82%" }
        SplitText.create(".heading-lead", {
          type: "chars",
          mask: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 110,
              stagger: 0.02,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger,
            }),
        })
        gsap.from(".heading-accent", {
          y: 24,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger,
        })
        if (root.current?.querySelector(".heading-body")) {
          gsap.from(".heading-body", {
            y: 16,
            autoAlpha: 0,
            duration: 0.8,
            scrollTrigger,
          })
        }
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="section-heading">
      <h2 className="section-heading__title">
        <span className="heading-lead">{lead}</span>{" "}
        <span className="heading-accent">{accent}</span>
      </h2>
      {children && <div className="heading-body">{children}</div>}
    </div>
  )
}
