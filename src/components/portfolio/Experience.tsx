"use client"

import { useRef } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { certifications, coursework, education, experience, extracurricular } from "@/data/portfolio"
import { SectionHeading } from "./SectionHeading"

export function Experience() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(".xp-rail", {
          scaleY: 0,
          ease: "none",
          scrollTrigger: { trigger: ".xp-list", start: "top 75%", end: "bottom 60%", scrub: true },
        })

        gsap.utils.toArray<HTMLElement>(".xp-item").forEach((item) => {
          gsap
            .timeline({ scrollTrigger: { trigger: item, start: "top 80%" } })
            .from(item.querySelector(".xp-node"), { scale: 0, duration: 0.5, ease: "back.out(3)" })
            .from(item.querySelector(".xp-card"), { x: 40, autoAlpha: 0, duration: 0.9, ease: "expo.out" }, "<0.1")
        })

        gsap.from(".edu-card", {
          y: 40,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 0.9,
          ease: "expo.out",
          scrollTrigger: { trigger: ".edu-groups", start: "top 80%" },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="experience" className="experience">
      <div className="experience__inner">
        <SectionHeading eyebrow="02 / Journey" lead="Experience &" accent="Education">
          Where I&apos;ve worked, what I&apos;ve studied and the certifications along the way.
        </SectionHeading>

        <ol className="xp-list">
          <span className="xp-rail" aria-hidden="true" />
          {experience.map((job) => (
            <li key={job.company} className="xp-item">
              <span className="xp-node" aria-hidden="true" />
              <div className="xp-when">
                <p className={job.current ? "is-current" : undefined}>{job.period}</p>
                <p>{job.location}</p>
              </div>
              <article className="xp-body xp-card">
                <h3>{job.role}</h3>
                <p className="xp-body__company">{job.company}</p>
                <ul className="xp-body__points">
                  {job.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <p className="xp-body__tags">{job.tags.join("  ·  ")}</p>
              </article>
            </li>
          ))}
        </ol>

        <div className="edu-groups">
          <section className="edu-block edu-card edu-block--wide">
            <h3>Education</h3>
            <ul className="edu-list">
              {education.map((e) => (
                <li key={e.school}>
                  <div>
                    <p className="edu-list__school">{e.school}</p>
                    <p className="edu-list__degree">{e.degree}</p>
                  </div>
                  <div className="edu-list__when">
                    <p>{e.period}</p>
                    <p>{e.location}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="edu-block edu-card">
            <h3>Certifications</h3>
            <ul className="cert-list">
              {certifications.map((c) => (
                <li key={c.name}>
                  <p className="cert-list__name">{c.name}</p>
                  <p className="cert-list__meta">
                    {c.issuer} · {c.period}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="edu-block edu-card">
            <h3>Leadership</h3>
            <ul className="lead-list">
              {extracurricular.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>

          <section className="edu-block edu-card edu-block--wide">
            <h3>Relevant coursework</h3>
            <p className="course-line">{coursework.join("  ·  ")}</p>
          </section>
        </div>
      </div>
    </section>
  )
}
