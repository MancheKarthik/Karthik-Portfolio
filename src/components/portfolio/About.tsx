"use client"

import { useRef } from "react"
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap"
import { LOCATION, NAME, TITLE, deviconUrl } from "@/data/portfolio"
import { SectionHeading } from "./SectionHeading"
import { AboutStories } from "./AboutStories"
import { RibbonScene } from "./RibbonScene"
import { MOTTO, pillars, stack, strengths } from "./aboutData"

export function About() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(`(min-width: 1024px) and ${MOTION_OK}`, () => {
        gsap.from(".about-profile > *", {
          y: 22,
          autoAlpha: 0,
          stagger: 0.07,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: ".about-scene", start: "top 75%" },
        })

        gsap.from(".about-copy p", {
          y: 20,
          autoAlpha: 0,
          stagger: 0.12,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".about-copy", start: "top 80%" },
        })

        gsap.from(".pillar", {
          y: 20,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: ".process", start: "top 80%" },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="about" className="about">
      <div className="about__inner">
        <SectionHeading eyebrow="01 / Who I am" lead="About" accent="Me" />

        <AboutStories />

        <div className="about-desktop">
          <div className="about-scene">
            <div className="about-visual">
              <RibbonScene />
            </div>

            <div className="about-profile">
              <p className="about-profile__role">{TITLE}</p>
              <h3 className="about-profile__name">{NAME}</h3>
              <p className="about-profile__tagline">Builds for the web, reads the data</p>
              <p className="about-profile__location">{LOCATION}</p>
              <p className="about-profile__strengths">{strengths.join("  ·  ")}</p>
              <ul className="about-profile__stack" aria-label="Stack">
                {stack.map(({ slug, name, invert }) => (
                  <li key={slug}>
                    <img
                      src={deviconUrl(slug)}
                      alt=""
                      width={18}
                      height={18}
                      className={invert ? "invert-dark" : ""}
                    />
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
              <blockquote className="about-profile__motto">&ldquo;{MOTTO}&rdquo;</blockquote>
            </div>
          </div>

          <div className="about-copy">
            <p>
              I&apos;m a Software Developer at TING Works in Mumbai, building full-stack web applications with Next.js,
              Strapi CMS and REST APIs for live client projects, and writing Python scripts that scrape, clean and
              automate away hours of manual work.
            </p>
            <p>
              With a B.Tech in Electronics and Computer Science and a real love for data, I enjoy the full journey: from
              messy datasets in Pandas and SQL to Power BI dashboards that make the answer obvious.
            </p>
          </div>

          <ol className="process">
            {pillars.map(({ title, text }, i) => (
              <li key={title} className="pillar">
                <div className="pillar-body">
                  <span className="pillar-body__num">0{i + 1}</span>
                  <h3 className="pillar-body__title">{title}</h3>
                  <p className="pillar-body__text">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
