"use client"

import { useRef, useState, type MouseEvent } from "react"
import dynamic from "next/dynamic"
import { gsap, useGSAP, ScrollTrigger, DUR, MOTION_OK, prefersReducedMotion } from "@/lib/gsap"
import { useReveals } from "@/lib/useReveals"
import { projects } from "@/data/portfolio"
import { Archive } from "./Archive"
import { Slide, type Opening } from "./Slide"

const loadCaseStudy = () => import("./CaseStudy")
const CaseStudy = dynamic(loadCaseStudy, { ssr: false })
const preload = () => void loadCaseStudy()

const featured = projects.filter((p) => p.featured)
const others = projects.filter((p) => !p.featured)
const ordered = [...featured, ...others]

/** Room for projects to stack. Mirrors the `stack` mixin in styles/_projects.scss. */
const STACK = `(min-width: 75rem) and (min-height: 40rem) and ${MOTION_OK}`

/*
 * The stack is laid out by CSS alone: every slide is sticky at the same height. Time in its timeline is counted in
 * slides: slide i enters the screen at i and has settled at i + ENTER, then holds until i + 1.
 * Mirrors --pace in styles/_projects.scss.
 */
const ENTER = 1 / 1.3

/** How far back a project sits once one, two or more others lie on top of it. */
const DEPTH = [
  { z: 0, y: 0, rotationX: 0 },
  { z: -90, y: -13, rotationX: 1.2 },
  { z: -180, y: -24, rotationX: 1.2 },
]

export function Projects() {
  const root = useRef<HTMLElement>(null)
  const deck = useRef<HTMLOListElement>(null)
  const scroller = useRef<ScrollTrigger | null>(null)
  const place = useRef({ y: 0, width: 0 })
  const [active, setActive] = useState(0)
  const [stacked, setStacked] = useState(false)
  const [open, setOpen] = useState<Opening | null>(null)

  /** Where the page has to be for a slide to have just settled. */
  const slot = (i: number) => {
    const el = deck.current!
    const [first, second] = el.children as unknown as HTMLElement[]
    const step = first.offsetHeight + parseFloat(getComputedStyle(second).marginTop)
    const rest = parseFloat(getComputedStyle(first).top)
    return { step, rest, y: el.getBoundingClientRect().top + window.scrollY - rest + i * step }
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MOTION_OK, stack: STACK }, (context) => {
        const { motion, stack } = context.conditions as { motion: boolean; stack: boolean }
        const el = deck.current!
        const slides = gsap.utils.toArray<HTMLElement>(".slide", el)
        const uncovered = "inset(0% 0% 0% 0%)"
        if (!motion) return

        // Keep the whole frame visible in the feed while the picture settles.
        if (!stack) {
          slides.forEach((slide) => {
            const frame = slide.querySelector(".preview__frame")!
            gsap.from(slide.querySelector(".preview__zoom"), {
              scale: 1.12,
              duration: DUR.base,
              clearProps: "transform",
              scrollTrigger: { trigger: frame, start: "top 82%", once: true },
            })
          })
          return
        }

        setStacked(true)
        // Pictures lean a few pixels against the scroll, and settle when it stops.
        const lean = gsap.quickTo(".preview__drift", "y", { duration: 0.5, ease: "power3.out" })
        const settle = () => lean(0)
        const tl = gsap.timeline({
          defaults: { ease: "none", duration: ENTER },
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: () => `top+=${slot(slides.length - 1).step * (slides.length - 1)} ${slot(0).rest}px`,
            scrub: 0.3,
            onUpdate: (self) => {
              lean(gsap.utils.clamp(-10, 10, self.getVelocity() / -200))
              const time = self.progress * tl.duration()
              setActive(slides.findLastIndex((_, i) => i === 0 || time >= i + ENTER * 0.65))
            },
          },
        })
        slides.forEach((slide, i) => {
          const q = gsap.utils.selector(slide)
          tl.fromTo(q(".preview__frame"), { clipPath: "inset(16% 12% 16% 12%)" }, { clipPath: uncovered, ease: "power1.inOut" }, i)
            .fromTo(q(".preview__zoom"), { scale: 1.2 }, { scale: 1 }, i)
            .fromTo(
              q(".slide__text > *"),
              { y: 48, opacity: 0 },
              { y: 0, opacity: 1, stagger: 0.035, duration: 0.26, ease: "power2.out" },
              i + ENTER * 0.42,
            )

          // Everything already in the stack moves one step further back.
          slides.slice(Math.max(0, i - 2), i).forEach((under, k, list) => {
            const level = list.length - k
            tl.fromTo(under.querySelector(".slide__panel"), DEPTH[level - 1], { ...DEPTH[level], immediateRender: false }, i)
            if (level === 1) tl.to(under.querySelector(".slide__shade"), { opacity: 0.62 }, i)
          })
        })
        scroller.current = tl.scrollTrigger!
        ScrollTrigger.addEventListener("scrollEnd", settle)

        // Tabbing into a project that is covered, or not there yet, brings it to the front.
        const reach = (e: FocusEvent) => {
          const target = e.target as Element
          const i = slides.findIndex((s) => s.contains(target))
          if (!target.matches(":focus-visible") || i < 0) return
          const { y, step } = slot(i)
          if (window.scrollY < y - 1 || (i < slides.length - 1 && window.scrollY > y + step * (1 - ENTER))) {
            window.scrollTo({ top: y, behavior: "instant" })
          }
        }
        el.addEventListener("focusin", reach)
        return () => {
          el.removeEventListener("focusin", reach)
          ScrollTrigger.removeEventListener("scrollEnd", settle)
          scroller.current = null
          setStacked(false)
          setActive(0)
        }
      })
    },
    { scope: root },
  )
  useReveals(root)

  const jump = (e: MouseEvent, i: number) => {
    e.preventDefault()
    const slide = deck.current!.children[i] as HTMLElement
    slide.focus({ preventScroll: true })
    if (stacked) window.scrollTo({ top: slot(i).y, behavior: prefersReducedMotion() ? "instant" : "smooth" })
    else slide.scrollIntoView()
  }

  // The stack stands still while a case study is over it.
  const openCase = (opening: Opening) => {
    place.current = { y: window.scrollY, width: window.innerWidth }
    scroller.current?.disable(false, true)
    setOpen(opening)
  }

  const closeCase = () => {
    setOpen(null)
    if (window.innerWidth === place.current.width) window.scrollTo({ top: place.current.y, behavior: "instant" })
    scroller.current?.enable(false)
  }

  const step = (by: 1 | -1) =>
    setOpen((now) => {
      const project = ordered[(ordered.indexOf(now!.project) + by + ordered.length) % ordered.length]
      return { project, shot: 0, source: null }
    })

  return (
    <section ref={root} id="projects" className="projects section wrap">
      <header className="projects__head">
        <h2 data-reveal="lines">Selected Projects</h2>
        <p data-reveal="up">AI tools, games, dashboards and apps: a few things I&apos;ve built end to end.</p>
        <nav className="projects__index" aria-label="Featured projects" data-reveal="up">
          {featured.map((p, i) => (
            <a key={p.id} href={`#project-${p.id}`} onClick={(e) => jump(e, i)}>
              {p.title}
            </a>
          ))}
        </nav>
      </header>

      <ol ref={deck} className="projects__stack">
        {featured.map((project, i) => (
          <Slide key={project.id} project={project} covered={stacked && i !== active} onOpen={openCase} onIntent={preload} />
        ))}
      </ol>

      <Archive projects={others} onOpen={openCase} onIntent={preload} />

      {open && <CaseStudy opening={open} onStep={step} onClose={closeCase} />}
    </section>
  )
}
