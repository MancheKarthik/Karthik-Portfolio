"use client"

import { useRef, useState } from "react"
import { gsap, useGSAP, ScrollTrigger, ScrollSmoother, scrollToTarget, MOTION_OK } from "@/lib/gsap"
import { EMAIL, navItems, socials } from "@/data/portfolio"
import { VisitorClock, isExternal, socialLinks } from "./socialLinks"
import { Logo } from "./Logo"
import { RollText } from "./RollText"

export function Nav({ ready }: { ready: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const menuTl = useRef<gsap.core.Timeline>(null)
  const [active, setActive] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)

  useGSAP(
    () => {
      gsap.to(".nav-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      })

      ScrollTrigger.create({ start: 40, end: "max", toggleClass: { targets: ".site-nav", className: "is-scrolled" } })

      const showNav = gsap
        .from(".site-nav", { yPercent: -110, paused: true, duration: 0.45, ease: "power3.out" })
        .progress(1)
      ScrollTrigger.create({
        start: "top top-=160",
        end: "max",
        onUpdate: (self) => (self.direction === -1 ? showNav.play() : showNav.reverse()),
      })

      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.inOut" } })
        .to(".burger-top", { y: 3.5, rotate: 45, duration: 0.5 }, 0)
        .to(".burger-bot", { y: -3.5, rotate: -45, duration: 0.5 }, 0)
        .set(".mobile-menu", { display: "flex" }, 0)
        .fromTo(
          ".mobile-menu",
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 },
          0,
        )
        .from(".mobile-link", { yPercent: 120, stagger: 0.07, duration: 0.9, ease: "expo.out" }, 0.45)
        .from(".mobile-meta", { y: 20, autoAlpha: 0, stagger: 0.06, duration: 0.6, ease: "power3.out" }, 0.7)
    },
    { scope: root },
  )

  useGSAP(
    () => {
      if (!ready) return
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from(".nav-tab", { yPercent: 120, autoAlpha: 0, stagger: 0.05, duration: 0.8, ease: "power3.out", delay: 0.4 })
        gsap.from(".nav-side", { autoAlpha: 0, duration: 0.7, delay: 0.55 })
      })

      const sections = navItems.map((item) => [item, document.getElementById(item.toLowerCase())!] as const)
      const track = () => {
        const mid = window.innerHeight / 2
        const hit = sections.find(([, el]) => {
          const r = el.getBoundingClientRect()
          return r.top <= mid && r.bottom > mid
        })
        setActive(hit ? hit[0] : "")
      }
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: track, onRefresh: track })
    },
    { scope: root, dependencies: [ready] },
  )

  const toggleMenu = (open: boolean) => {
    setMenuOpen(open)
    ScrollSmoother.get()?.paused(open)
    if (open) menuTl.current?.timeScale(1).play()
    else menuTl.current?.timeScale(1.5).reverse()
  }

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault()
    if (menuOpen) toggleMenu(false)
    scrollToTarget(id)
  }

  return (
    <div ref={root}>
      <header className="site-nav">
        <div className="site-nav__inner">
          <Logo ready={ready} onClick={(e) => go(e, "#top")} />

          <nav aria-label="Main" className="site-nav__menu">
            <ul className="nav-links">
              {navItems.map((item) => (
                <li key={item} className="site-nav__item">
                  <a
                    href={`#${item.toLowerCase()}`}
                    data-nav={item}
                    aria-current={active === item ? "true" : undefined}
                    onClick={(e) => go(e, `#${item.toLowerCase()}`)}
                    className="nav-tab"
                  >
                    <RollText text={item} accent />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-nav__actions">
            <span className="nav-side site-nav__clock">
              <VisitorClock />
            </span>
            <a href="#contact" onClick={(e) => go(e, "#contact")} className="nav-side nav-talk">
              <RollText text="Let's talk" accent />
            </a>

            <button
              className="burger"
              onClick={() => toggleMenu(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <span className="burger-top" />
              <span className="burger-bot" />
            </button>
          </div>
        </div>

        <div className="nav-progress" />
      </header>

      <div id="mobile-menu" className="mobile-menu">
        <ul className="mobile-menu__list">
          {navItems.map((item) => (
            <li key={item} className="mobile-menu__item">
              <a
                href={`#${item.toLowerCase()}`}
                onClick={(e) => go(e, `#${item.toLowerCase()}`)}
                className={`mobile-link${active === item ? " is-active" : ""}`}
              >
                <RollText text={item} accent />
              </a>
            </li>
          ))}
        </ul>

        <div className="mobile-menu__bottom">
          <a href={socials.email} className="mobile-meta mobile-menu__email">
            {EMAIL}
          </a>
          <div className="mobile-meta mobile-menu__footer">
            <div className="mobile-menu__socials">
              {socialLinks.map(({ href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={isExternal(href) ? "_blank" : undefined}
                  rel={isExternal(href) ? "noopener noreferrer" : undefined}
                  className="mobile-menu__social"
                >
                  {label}
                </a>
              ))}
            </div>
            <span className="mobile-menu__clock">
              <VisitorClock />
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
