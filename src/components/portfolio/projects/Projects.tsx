"use client"

import { useRef, useState } from "react"
import dynamic from "next/dynamic"
import { gsap, useGSAP, Flip, ScrollTrigger, ScrollSmoother, CINEMATIC, MOTION_OK } from "@/lib/gsap"
import { projects, type Project } from "@/data/portfolio"
import { SectionHeading } from "../SectionHeading"
import { ProjectMedia } from "./ProjectMedia"

const loadCaseStudy = () => import("./CaseStudy")
const CaseStudy = dynamic(loadCaseStudy, { ssr: false })

export function Projects() {
  const root = useRef<HTMLElement>(null)
  const goTo = useRef<((index: number) => void) | null>(null)
  const origin = useRef<Flip.FlipState | null>(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<number | null>(null)

  useGSAP(
    () => {
      const el = root.current!
      const mm = gsap.matchMedia()

      mm.add(CINEMATIC, () => {
        el.classList.add("is-horizontal")
        const stage = el.querySelector<HTMLElement>(".projects__stage")!
        const track = el.querySelector<HTMLElement>(".projects__track")!
        const panels = gsap.utils.toArray<HTMLElement>(".project", el)
        const distance = () => track.scrollWidth - stage.clientWidth
        const lean = gsap.quickTo(".project__lean", "skewX", { duration: 0.6, ease: "power3" })

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => lean(gsap.utils.clamp(-5, 5, self.getVelocity() / -450)),
            onScrubComplete: () => lean(0),
          },
        })

        panels.forEach((panel, i) => {
          const base = { trigger: panel, containerAnimation: slide }
          gsap
            .timeline({ defaults: { ease: "none" }, scrollTrigger: { ...base, start: "left right", end: "right left", scrub: true } })
            .fromTo(
              panel.querySelector(".project__frame"),
              { rotationY: -24, z: -160, clipPath: "inset(14% 0% 14% 38%)" },
              { rotationY: 0, z: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.42, ease: "power2.out" },
            )
            .to(panel.querySelector(".project__frame"), { rotationY: 16, z: -90, duration: 0.42, ease: "power2.in" }, 0.58)
            .fromTo(panel.querySelector(".project__title"), { xPercent: 24 }, { xPercent: 0, duration: 0.45, ease: "power1.out" }, 0)
            .to(panel.querySelector(".project__title"), { xPercent: -12, duration: 0.42, ease: "power1.in" }, 0.58)
          ScrollTrigger.create({
            ...base,
            start: "left 55%",
            end: "right 55%",
            onToggle: (self) => self.isActive && setActive(i),
          })
        })

        goTo.current = (index) => {
          const st = slide.scrollTrigger!
          const panel = panels[index]
          const ratio = gsap.utils.clamp(0, 1, panel.offsetLeft / distance())
          const y = st.start + (st.end - st.start) * ratio
          ScrollSmoother.get()?.scrollTo(y, true)
        }

        // Tabbing into an off-screen panel should bring the track along, not scroll the clipped stage.
        const onFocus = (e: FocusEvent) => {
          stage.scrollLeft = 0
          const index = panels.findIndex((p) => p.contains(e.target as Node))
          if (index >= 0 && (e.target as HTMLElement).matches(":focus-visible")) goTo.current?.(index)
        }
        track.addEventListener("focusin", onFocus)

        return () => {
          track.removeEventListener("focusin", onFocus)
          goTo.current = null
          el.classList.remove("is-horizontal")
        }
      })

      mm.add(`not all and ${CINEMATIC}`, () => {
        if (!window.matchMedia(MOTION_OK).matches) return
        gsap.utils.toArray<HTMLElement>(".project", el).forEach((panel) => {
          gsap.from(panel.querySelector(".project__frame"), {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 1.1,
            ease: "expo.inOut",
            scrollTrigger: { trigger: panel, start: "top 72%" },
          })
          gsap.from(panel.querySelectorAll(".project__copy > *"), {
            y: 24,
            autoAlpha: 0,
            stagger: 0.06,
            duration: 0.8,
            scrollTrigger: { trigger: panel.querySelector(".project__copy"), start: "top 86%" },
          })
        })
      })
    },
    { scope: root },
  )

  const openCase = (index: number) => {
    origin.current = Flip.getState(root.current!.querySelector(`[data-flip-id="project-${projects[index].id}"]`)!)
    setOpen(index)
  }

  return (
    <section ref={root} id="projects" className="projects">
      <div className="projects__stage">
        <div className="projects__track">
          <div className="projects__intro">
            <SectionHeading lead="Selected" accent="Projects">
              AI tools, games, dashboards and apps: a few things I&apos;ve built end to end.
            </SectionHeading>
          </div>
          {projects.map((project, i) => (
            <ProjectPanel key={project.id} project={project} onOpen={() => openCase(i)} />
          ))}
        </div>

        <nav className="projects__nav" aria-label="Projects">
          <ol>
            {projects.map((project, i) => (
              <li key={project.id}>
                <button
                  type="button"
                  aria-current={active === i ? "true" : undefined}
                  onClick={() => goTo.current?.(i)}
                >
                  <span>{project.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {open !== null && (
        <CaseStudy
          project={projects[open]}
          next={projects[(open + 1) % projects.length]}
          from={origin.current}
          onNext={() => {
            origin.current = null
            setOpen((open + 1) % projects.length)
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}

function ProjectPanel({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const drawn = !project.image && !project.video
  return (
    <article className={`project tone tone--${project.tone}`} data-visual-area>
      <div className="project__frame">
        <div className="project__lean">
          <div className="project-media" data-flip-id={`project-${project.id}`}>
            <ProjectMedia project={project} sizes="(min-width: 1024px) 62vw, 100vw" />
          </div>
        </div>
        {drawn && <p className="project__note">Concept illustration</p>}
      </div>

      <div className="project__copy">
        <p className="project__kind">{project.kind}</p>
        <h3 className="project__title">{project.title}</h3>
        <p className="project__desc">{project.description}</p>
        {project.tags.length > 0 && <p className="project__tags">{project.tags.join(", ")}</p>}
        <p className="project__links">
          <button type="button" onClick={onOpen} onPointerEnter={() => void loadCaseStudy()} onFocus={() => void loadCaseStudy()}>
            Open case study<span className="sr-only">: {project.title}</span>
          </button>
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
      </div>
    </article>
  )
}
