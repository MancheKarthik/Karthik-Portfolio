"use client"

import { useEffect, useRef, useState } from "react"
import { gsap, useGSAP, ScrollTrigger, DUR, EASE, prefersReducedMotion } from "@/lib/gsap"
import { EMAIL, NAME, navItems, profiles, socials } from "@/data/portfolio"
import { useModal } from "@/lib/useModal"
import { asset } from "@/lib/utils"

export function Nav() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState("")
  const [solid, setSolid] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)")
    const update = () => {
      if (desktop.matches) setMenu(false)
    }
    desktop.addEventListener("change", update)
    return () => desktop.removeEventListener("change", update)
  }, [])

  // The section crossing the middle of the screen is the active one.
  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id)
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    )
    for (const id of ["top", ...navItems.map((n) => n.id)]) spy.observe(document.getElementById(id)!)

    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      spy.disconnect()
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  // Arriving on a link such as /#studio: setting up the scroll animations cancels the browser's own jump, so make
  // it again once everything has settled. Not on reload or back, where the old position is restored.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
    if (!target || visit?.type !== "navigate") return
    let cancelled = false
    const cancel = () => (cancelled = true)
    const moves = ["wheel", "touchstart", "keydown", "pointerdown"]
    moves.forEach((type) => window.addEventListener(type, cancel, { once: true, passive: true }))
    const loaded = new Promise<unknown>((done) =>
      document.readyState === "complete" ? done(null) : window.addEventListener("load", done, { once: true }),
    )
    void Promise.all([loaded, document.fonts.ready]).then(() => {
      ScrollTrigger.refresh()
      setTimeout(() => !cancelled && target.scrollIntoView({ behavior: "instant" }), 300)
    })
    return () => {
      cancel()
      moves.forEach((type) => window.removeEventListener(type, cancel))
    }
  }, [])

  // One underline, shared by every link, slides to whichever is active.
  useGSAP(
    () => {
      const mark = root.current!.querySelector<HTMLElement>(".nav__mark")!
      const place = (duration: number) => {
        const link = root.current!.querySelector<HTMLElement>(`[data-nav="${active}"]`)
        if (!link) return gsap.to(mark, { scaleX: 0, duration, overwrite: true })
        gsap.to(mark, { x: link.offsetLeft, scaleX: link.offsetWidth / 100, duration, overwrite: true })
      }
      place(prefersReducedMotion() ? 0 : DUR.base)
      const onResize = () => place(0)
      window.addEventListener("resize", onResize)
      return () => window.removeEventListener("resize", onResize)
    },
    { scope: root, dependencies: [active] },
  )

  return (
    <header ref={root} className={`nav${solid ? " is-solid" : ""}`}>
      <div className="nav__bar wrap">
        <a href="#top" className="nav__logo">
          {NAME}
        </a>
        <nav aria-label="Main" className="nav__links">
          {navItems.map(({ id, label }) => (
            <a key={id} href={`#${id}`} data-nav={id} aria-current={active === id ? "true" : undefined}>
              {label}
            </a>
          ))}
          <span className="nav__mark" aria-hidden="true" />
        </nav>
        <a href={asset("/cv/")} className="nav__cv link">
          Resume
        </a>
        <button
          type="button"
          className="nav__burger"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={menu}
          aria-controls={menu ? "mobile-menu" : undefined}
          onClick={() => setMenu(true)}
        >
          <MenuIcon />
        </button>
      </div>
      {menu && <Menu active={active} onClose={() => setMenu(false)} />}
    </header>
  )
}

function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path className="menu-icon__top" d="M3 6h18" />
      <path className="menu-icon__middle" d="M3 12h18" />
      <path className="menu-icon__bottom" d="M3 18h18" />
    </svg>
  )
}

function Menu({ active, onClose }: { active: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const animation = useRef<gsap.core.Timeline | null>(null)
  const closing = useRef(false)
  useModal(dialog)

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const morph = gsap.timeline({ defaults: { duration: reduced ? 0 : 0.28, ease: "power2.inOut" } })
      morph
        .to(".menu-icon__top", { y: 6, rotation: 45, transformOrigin: "center" }, 0)
        .to(".menu-icon__middle", { opacity: 0 }, 0)
        .to(".menu-icon__bottom", { y: -6, rotation: -45, transformOrigin: "center" }, 0)

      if (reduced) return
      animation.current = morph.fromTo(
        ".menu__panel",
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.base, ease: EASE.inOut },
        0,
      )
      gsap.from(".menu__link span", { yPercent: 110, stagger: 0.05, duration: DUR.slow, delay: 0.25 })
      gsap.from(".menu__foot", { opacity: 0, duration: DUR.base, delay: 0.55 })
      return () => {
        animation.current = null
      }
    },
    { scope: dialog },
  )

  const close = (then?: () => void) => {
    if (closing.current) return
    closing.current = true
    const done = () => {
      onClose()
      // After React has unmounted the dialog and the page can scroll again.
      if (then) requestAnimationFrame(() => requestAnimationFrame(then))
    }
    const motion = animation.current
    if (prefersReducedMotion() || !motion?.time()) return done()
    motion.eventCallback("onReverseComplete", done).timeScale(1.4).reverse()
  }

  return (
    <dialog
      ref={dialog}
      id="mobile-menu"
      className="menu"
      aria-label="Menu"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="menu__bar wrap">
        <button type="button" className="nav__burger" aria-label="Close menu" onClick={() => close()}>
          <MenuIcon />
        </button>
      </div>
      <div className="menu__panel">
        <nav aria-label="Mobile">
          {navItems.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              className="menu__link"
              aria-current={active === id ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault()
                close(() => {
                  window.location.hash = id
                  document.getElementById(id)?.scrollIntoView()
                })
              }}
            >
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a href={asset("/cv/")}>Resume</a>
          <a href={socials.email}>{EMAIL}</a>
          {profiles.map((p) => (
            <a key={p.label} href={p.href} target="_blank" rel="noopener noreferrer">
              {p.label}
            </a>
          ))}
        </div>
      </div>
    </dialog>
  )
}
