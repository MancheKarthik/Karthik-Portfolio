"use client"

import { useRef } from "react"
import Image from "next/image"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { projects, type Project } from "@/data/portfolio"
import { asset } from "@/lib/utils"
import { SectionHeading } from "./SectionHeading"

const pad = (n: number) => String(n).padStart(2, "0")

export function Projects() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".project").forEach((item) => {
          gsap.from(item, {
            y: 28,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 86%" },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="projects" className="projects">
      <div className="projects-head">
        <SectionHeading eyebrow="03 / Selected work" lead="Featured" accent="Projects">
          Data pipelines, dashboards and apps: a few things I&apos;ve built end to end.
        </SectionHeading>
      </div>

      <div className="projects-track">
        {projects.map((project, i) => (
          <ProjectRow key={project.title} project={project} index={i} />
        ))}
      </div>
    </section>
  )
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  return (
    <article className="project">
      <div className="project__visual">
        {project.image ? (
          <div className="project__media">
            <Image
              src={asset(project.image)}
              alt={project.title}
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="project__img"
            />
          </div>
        ) : (
          <p className="project__index" aria-hidden="true">
            {pad(index + 1)}
          </p>
        )}
      </div>

      <div className="project__copy">
        <p className="project__kind">
          {pad(index + 1)}
          <span>{project.kind}</span>
        </p>
        <h3 className="project__title">
          {project.link ? (
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              {project.title}
            </a>
          ) : (
            project.title
          )}
        </h3>
        <p className="project__desc">{project.description}</p>
        <ul className="project__points">
          {project.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        <p className="project__tags">{project.tags.join("  ·  ")}</p>
        {(project.github || project.link) && (
          <p className="project__links">
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            )}
            {project.link && (
              <a href={project.link} target="_blank" rel="noopener noreferrer">
                Live site
              </a>
            )}
          </p>
        )}
      </div>
    </article>
  )
}
