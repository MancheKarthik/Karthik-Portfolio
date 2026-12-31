"use client"

import { useRef } from "react"
import Image from "next/image"
import { ArrowRight, X } from "lucide-react"
import { gsap, useGSAP, Flip, prefersReducedMotion, scrollToTarget } from "@/lib/gsap"
import type { Project } from "@/data/portfolio"
import { asset } from "@/lib/utils"
import { useModal } from "@/lib/useModal"
import { ProjectMedia } from "./ProjectMedia"

type Props = {
  project: Project
  next: Project
  /** Where the preview sat on the page, so it can grow from there. Null when paging between projects. */
  from: Flip.FlipState | null
  onNext: () => void
  onClose: () => void
}

export default function CaseStudy({ project, next, from, onNext, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closing = useRef(false)
  useModal(dialog)

  const { contextSafe } = useGSAP(
    () => {
      dialog.current!.scrollTop = 0
      if (prefersReducedMotion()) return
      const media = dialog.current!.querySelector(".case__media")
      if (from) {
        gsap.from(".case__field", { autoAlpha: 0, duration: 0.35, ease: "none" })
        Flip.from(from, { targets: media, duration: 0.95, ease: "expo.inOut", scale: true })
      } else {
        gsap.fromTo(
          media,
          { clipPath: "inset(0% 0% 0% 100%)", xPercent: 8 },
          { clipPath: "inset(0% 0% 0% 0%)", xPercent: 0, duration: 0.8, ease: "expo.out", clearProps: "all" },
        )
      }
      gsap.from(".case__reveal", { y: 36, autoAlpha: 0, stagger: 0.06, duration: 0.8, delay: from ? 0.55 : 0.15 })
    },
    { scope: dialog, dependencies: [project.id], revertOnUpdate: true },
  )

  const close = contextSafe((after?: () => void) => {
    if (closing.current) return
    closing.current = true
    const done = () => {
      onClose()
      if (after) requestAnimationFrame(after)
    }
    if (prefersReducedMotion()) return done()
    gsap.to(dialog.current, { autoAlpha: 0, y: 24, duration: 0.3, ease: "power2.in", onComplete: done })
  })

  return (
    <dialog
      ref={dialog}
      className={`case tone tone--${project.tone}`}
      aria-labelledby="case-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="case__field" />
      <button type="button" className="case__close" onClick={() => close()} aria-label="Close case study">
        <X size={26} aria-hidden="true" />
      </button>

      <div className="case__hero" data-visual-area>
        <div className="case__media project-media" data-flip-id={`project-${project.id}`}>
          <ProjectMedia key={project.id} project={project} sizes="100vw" />
        </div>
      </div>

      <div className="case__body">
        <header>
          <p className="case__kind case__reveal">{project.kind}</p>
          <h2 id="case-title" className="case__title case__reveal">
            {project.title}
          </h2>
          <p className="case__desc case__reveal">{project.description}</p>
        </header>

        <div className="case__detail">
          {project.points.length > 0 ? (
            <section className="case__reveal">
              <h3>What went into it</h3>
              <ul className="case__points">
                {project.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
          ) : (
            <section className="case__reveal">
              <h3>The write-up is on its way</h3>
              <p>
                I haven&apos;t written this one up yet. Ask me about it and I&apos;ll walk you through it.{" "}
                <button type="button" className="case__ask" onClick={() => close(() => scrollToTarget("#contact"))}>
                  Start a conversation
                </button>
              </p>
            </section>
          )}

          {project.tags.length > 0 && (
            <section className="case__reveal">
              <h3>Made with</h3>
              <p>{project.tags.join(", ")}</p>
            </section>
          )}

          {(project.link || project.github) && (
            <p className="case__links case__reveal">
              {project.link && (
                <a href={project.link} target="_blank" rel="noopener noreferrer">
                  Live demo
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              )}
            </p>
          )}
        </div>

        {project.screenshots?.map((shot) => (
          <Image
            key={shot.src}
            src={asset(shot.src)}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            sizes="(min-width: 1024px) 80vw, 100vw"
            className="case__shot"
          />
        ))}
      </div>

      <button type="button" className="case__next" onClick={onNext}>
        <span>Next project</span>
        <strong>
          {next.title} <ArrowRight aria-hidden="true" />
        </strong>
      </button>
    </dialog>
  )
}
