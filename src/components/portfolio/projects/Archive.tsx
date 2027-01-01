"use client"

import { useRef, useState, type MouseEvent } from "react"
import { flushSync } from "react-dom"
import Image from "next/image"
import { ArrowRight, Plus } from "lucide-react"
import { gsap, useGSAP, Flip, ScrollTrigger, EASE, prefersReducedMotion } from "@/lib/gsap"
import type { Project } from "@/data/portfolio"
import { asset, cn } from "@/lib/utils"
import { ProjectLinks, type Opening } from "./Slide"

type Props = { projects: Project[]; onOpen: (opening: Opening) => void; onIntent: () => void }

/** The other projects as a directory. A row opens in place: its thumbnail grows and the words move over. */
export function Archive({ projects, onOpen, onIntent }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const [opened, setOpened] = useState<string[]>([])

  const { contextSafe } = useGSAP({ scope: root })

  const toggle = contextSafe((e: MouseEvent, id: string) => {
    const item = (e.currentTarget as Element).closest<HTMLElement>(".archive__item")!
    const flip = () => flushSync(() => setOpened((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id])))
    if (prefersReducedMotion()) {
      flip()
      return ScrollTrigger.refresh()
    }
    const parts = item.querySelectorAll(".archive__thumb, .archive__name, .archive__more")
    const state = Flip.getState(parts)
    const height = item.offsetHeight
    Flip.killFlipsOf(parts)
    gsap.killTweensOf(item)
    gsap.set(item, { clearProps: "height" })
    flip()
    const move = { duration: 0.6, ease: EASE.inOut }
    // Same proportions either way, so the thumbnail can simply be scaled.
    Flip.from(state, { targets: parts, scale: true, ...move })
    gsap.fromTo(item, { height }, { height: item.offsetHeight, ...move, clearProps: "height", onComplete: () => ScrollTrigger.refresh() })
    const body = item.querySelector(".archive__body")
    if (body) gsap.from(body.children, { y: 20, opacity: 0, stagger: 0.05, duration: 0.45, delay: 0.25, clearProps: "transform,opacity" })
  })

  const open = (e: MouseEvent, project: Project) => {
    const item = (e.currentTarget as Element).closest(".archive__item")!
    onOpen({ project, shot: 0, source: project.shots ? item.querySelector<HTMLElement>(".archive__thumb") : null })
  }

  return (
    <div ref={root} className="archive" onPointerEnter={onIntent} onFocus={onIntent}>
      <h3 className="archive__heading" data-reveal="up">
        More projects
      </h3>
      <ul>
        {projects.map((p) => {
          const isOpen = opened.includes(p.id)
          const cover = p.shots?.[0]
          return (
            <li key={p.id} className={cn("archive__item", isOpen && "is-open")}>
              {cover ? (
                <div className="media archive__thumb" data-flip-id={p.id} onClick={(e) => open(e, p)}>
                  <Image
                    src={asset(cover.src)}
                    alt={cover.alt}
                    fill
                    sizes="(min-width: 64rem) 36vw, 100vw"
                    className={cn("media__fill", cover.whole && "is-whole")}
                  />
                </div>
              ) : (
                <p className="media archive__thumb is-empty">Screenshots to follow</p>
              )}

              <div className="archive__name">
                <h4>
                  <button
                    type="button"
                    className="archive__toggle"
                    aria-expanded={isOpen}
                    aria-controls={`archive-${p.id}`}
                    onClick={(e) => toggle(e, p.id)}
                  >
                    {p.title}
                  </button>
                </h4>
                <p>{p.kind}</p>
              </div>

              {!isOpen && (
                <div className="archive__meta">
                  {p.stack && <p className="archive__stack">{p.stack.join(", ")}</p>}
                  <p className="archive__summary" aria-hidden="true">{p.overview}</p>
                </div>
              )}

              <div className="archive__more">
                <button type="button" className="link" aria-haspopup="dialog" onClick={(e) => open(e, p)}>
                  Case Study <ArrowRight size={16} aria-hidden="true" />
                  <span className="sr-only">: {p.title}</span>
                </button>
                <Plus className="archive__icon" aria-hidden="true" />
              </div>

              <div id={`archive-${p.id}`} className="archive__body" hidden={!isOpen}>
                <p>{p.overview}</p>
                {p.stack && <p className="archive__tech">{p.stack.join(", ")}</p>}
                <ProjectLinks link={p.link} github={p.github} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
