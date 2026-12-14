"use client"

import { useRef } from "react"
import { ChevronDown } from "lucide-react"
import { gsap, useGSAP, SplitText, MOTION_OK, scrollToTarget } from "@/lib/gsap"
import { FIRST_NAME, LOCATION, experience, roles } from "@/data/portfolio"
import { CvLink } from "./CvLink"
import { Magnetic } from "./Magnetic"
import { LocalTime, isExternal, socialLinks } from "./socialLinks"

const stats = [
  { value: "1+", label: "Years building" },
  { value: "3", label: "Data & app projects" },
  { value: "3", label: "Certifications" },
]

const WORDS = ["Build", "Analyse", "Automate"]

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const intro = useRef<gsap.core.Timeline | null>(null)

  useGSAP(
    () => {
      gsap.set(".hero-content", { autoAlpha: 1 })
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        const greeting = SplitText.create(".hero-greeting", { type: "chars", mask: "chars" })
        const sub = SplitText.create(".hero-sub", { type: "words", mask: "words" })

        const tl = (intro.current = gsap
          .timeline({ paused: true, defaults: { ease: "expo.out" } })
          .from(greeting.chars, { yPercent: 120, stagger: 0.035, duration: 1.1 })
          .from(
            ".hero-name",
            { clipPath: "inset(0% 100% 0% 0%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath" },
            "-=0.85",
          )
          .from(".hero-role", { autoAlpha: 0, y: 20, duration: 0.8 }, "-=0.55")
          .from(sub.words, { yPercent: 100, stagger: 0.03, duration: 0.85 }, "-=0.55")
          .from(".hero-cta > *", { y: 36, autoAlpha: 0, stagger: 0.1, duration: 0.85 }, "-=0.55")
          .from(".hero-social", { scale: 0, autoAlpha: 0, stagger: 0.08, duration: 0.7, ease: "back.out(2)" }, "-=0.6")
          .from(".hero-visual", { x: 70, autoAlpha: 0, duration: 1.15 }, "-=1.15")
          .from(".hero-scroll", { autoAlpha: 0, y: -16, duration: 0.7 }, "-=0.35"))

        const roleTl = gsap.timeline({ paused: true, repeat: -1 })
        tl.call(() => roleTl.play(), undefined, tl.duration() - 0.8)
        roles.forEach((role) => {
          roleTl
            .to(".hero-role-text", {
              duration: 1.1,
              scrambleText: { text: role, chars: "upperAndLowerCase", speed: 0.5, revealDelay: 0.2 },
              ease: "none",
            })
            .to({}, { duration: 1.8 })
        })

        const roll = root.current!.querySelector<HTMLElement>(".hero-visual__roll")
        const lineH = () => roll?.querySelector<HTMLElement>(".hero-visual__line")?.offsetHeight ?? 0
        const wordTl = gsap.timeline({ repeat: -1, paused: true })
        WORDS.forEach((_, i) => {
          wordTl.to({}, { duration: 1.7 })
          wordTl.to(roll, { y: () => -lineH() * (i + 1), duration: 0.7, ease: "power3.inOut" })
        })
        wordTl.set(roll, { y: 0 })
        tl.call(() => wordTl.play(), undefined, tl.duration() - 1)

        stats.forEach((stat, index) => {
          const el = root.current!.querySelector<HTMLElement>(`[data-count="${stat.value}"]`)
          if (!el) return
          const target = parseFloat(stat.value)
          const suffix = stat.value.replace(/[0-9.]/g, "")
          const counter = { n: 0 }
          tl.set(el, { textContent: `0${suffix}` }, index === 0 ? "-=1.15" : "<")
          tl.to(
            counter,
            {
              n: target,
              duration: 1.15,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = `${Math.round(counter.n)}${suffix}`
              },
            },
            "<",
          )
        })

        gsap.to(".hero-scroll svg", { y: 8, duration: 1, ease: "sine.inOut", yoyo: true, repeat: -1 })

        gsap.to(".hero-content", {
          yPercent: -18,
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        })
        gsap.to(".hero-marquee", {
          xPercent: -30,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 1 },
        })
      })

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".hero-role-text", { textContent: roles[0] })
      })
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (ready) intro.current?.play()
    },
    { dependencies: [ready] },
  )

  const job = experience[0]

  return (
    <section ref={root} id="top" className="hero">
      <p className="hero-marquee" aria-hidden="true">
        Build · Analyse · Automate · Build · Analyse
      </p>

      <div className="hero-content">
        <div className="hero__intro">
          <p className="hero__status">Open to opportunities</p>

          <h1 className="hero__title">
            <span className="hero-greeting">Hello, I&apos;m</span>{" "}
            <span className="hero-name">{FIRST_NAME}</span>
          </h1>

          <p className="hero-role" aria-live="polite">
            <span className="hero-role-text">{roles[0]}</span>
            <span className="hero-role__caret" aria-hidden="true">
              _
            </span>
          </p>

          <p className="hero-sub hero__lead">
            I build thoughtful digital experiences that blend creativity with technology. From crafting responsive
            interfaces and interactive websites to exploring data with Python and building insightful Power BI
            dashboards, I enjoy turning ideas and data into meaningful, functional solutions. Always curious, constantly
            experimenting, and driven by the details that make the difference.
          </p>

          <div className="hero-cta">
            <Magnetic>
              <button onClick={() => scrollToTarget("#contact")} className="hero__hire">
                Hire me
              </button>
            </Magnetic>
            <Magnetic>
              <CvLink className="hero__resume">View resume</CvLink>
            </Magnetic>
          </div>

          <div className="hero__socials">
            {socialLinks.map(({ href, label, Icon }) => (
              <Magnetic key={label} strength={0.45}>
                <a
                  href={href}
                  target={isExternal(href) ? "_blank" : undefined}
                  rel={isExternal(href) ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="hero-social"
                >
                  <Icon size={18} />
                </a>
              </Magnetic>
            ))}
          </div>
        </div>

        <aside className="hero-visual">
          <div className="hero-visual__mask" aria-hidden="true">
            <div className="hero-visual__roll">
              {[...WORDS, WORDS[0]].map((word, i) => (
                <span key={`${word}-${i}`} className="hero-visual__line">
                  {word}
                </span>
              ))}
            </div>
          </div>

          <dl className="hero-visual__stats">
            {stats.map((stat) => (
              <div key={stat.label} className="hero-visual__stat">
                <dd data-count={stat.value}>{stat.value}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
          </dl>

          <p className="hero-visual__now">
            {job.role} at {job.company}
          </p>
          <p className="hero-visual__place">
            {LOCATION} · <LocalTime />
          </p>
        </aside>
      </div>

      <button onClick={() => scrollToTarget("#about")} className="hero-scroll" aria-label="Scroll to About">
        <ChevronDown size={28} />
      </button>
    </section>
  )
}
