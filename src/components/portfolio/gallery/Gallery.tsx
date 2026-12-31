"use client"

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import dynamic from "next/dynamic"
import { Play } from "lucide-react"
import { gsap, useGSAP, Flip, ScrollTrigger, MOTION_OK, prefersReducedMotion } from "@/lib/gsap"
import { artCategories, artworks, type ArtCategory, type Artwork } from "@/data/gallery"
import { ArtImage } from "./ArtImage"
import { ScribbleTransition } from "./ScribbleTransition"

const loadLightbox = () => import("./Lightbox")
const Lightbox = dynamic(loadLightbox, { ssr: false })

type Filter = ArtCategory | "all"

/*
 * Masonry without measuring: the wall is a 12-column grid whose row unit is 1% of its width, so a frame's
 * height in rows follows from its column span and aspect ratio alone. Server and client agree,
 * nothing shifts, and Flip can move frames freely.
 */
const COLUMN = 100 / 12
const SPANS = { small: 3, medium: 4, large: 5 }
const hang = (art: Artwork) => {
  const span = SPANS[art.size ?? "medium"]
  return { "--span": span, "--rows": Math.ceil((span * COLUMN - 2) * (art.height / art.width)) } as CSSProperties
}

export function Gallery() {
  const root = useRef<HTMLElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const origin = useRef<Flip.FlipState | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [open, setOpen] = useState<string | null>(null)

  const shown = useMemo(() => artworks.filter((a) => filter === "all" || a.category === filter), [filter])
  const filters = [{ id: "all" as Filter, label: "All" }, ...artCategories].map((c) => ({
    ...c,
    count: c.id === "all" ? artworks.length : artworks.filter((a) => a.category === c.id).length,
  }))

  const choose = (next: Filter) => {
    if (next === filter) return
    if (!prefersReducedMotion()) flip.current = Flip.getState(root.current!.querySelectorAll(".art"))
    setFilter(next)
  }

  useLayoutEffect(() => {
    const state = flip.current
    if (!state) return
    flip.current = null
    Flip.from(state, {
      duration: 0.8,
      ease: "power3.inOut",
      absolute: true,
      stagger: 0.03,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.6, delay: 0.25 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.92, duration: 0.35 }),
      onComplete: () => ScrollTrigger.refresh(),
    })
  }, [filter])

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".art__frame", root.current).forEach((frame, i) => {
          const from = ["inset(100% 0% 0% 0%)", "inset(0% 100% 0% 0%)", "inset(0% 0% 100% 0%)", "inset(0% 0% 0% 100%)"][i % 4]
          gsap
            .timeline({ scrollTrigger: { trigger: frame, start: "top 86%" } })
            .fromTo(frame, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" })
            .from(frame.firstElementChild, { scale: 1.25, duration: 1.6, ease: "expo.out" }, 0.15)
        })
      })

      mm.add(`(pointer: fine) and ${MOTION_OK}`, () => {
        const wall = root.current!.querySelector<HTMLElement>(".gallery__wall")!
        const tilt = contextSafe!((e: PointerEvent) => {
          const button = (e.target as HTMLElement).closest<HTMLElement>(".art__open")
          if (!button) return
          const r = button.getBoundingClientRect()
          const x = (e.clientX - r.left) / r.width - 0.5
          const y = (e.clientY - r.top) / r.height - 0.5
          gsap.to(button, { rotationY: x * 9, rotationX: -y * 9, z: 24, transformPerspective: 900, duration: 0.6, overwrite: "auto" })
          gsap.to(button.querySelector(".art__inner"), { xPercent: x * -3, yPercent: y * -3, scale: 1.06, duration: 0.6, overwrite: "auto" })
        })
        const settle = contextSafe!((e: PointerEvent) => {
          const button = (e.target as HTMLElement).closest<HTMLElement>(".art__open")
          if (!button || button.contains(e.relatedTarget as Node)) return
          gsap.to(button, { rotationY: 0, rotationX: 0, z: 0, duration: 0.9, overwrite: "auto" })
          gsap.to(button.querySelector(".art__inner"), { xPercent: 0, yPercent: 0, scale: 1, duration: 0.9, overwrite: "auto" })
        })
        wall.addEventListener("pointermove", tilt)
        wall.addEventListener("pointerout", settle)
        return () => {
          wall.removeEventListener("pointermove", tilt)
          wall.removeEventListener("pointerout", settle)
        }
      })
    },
    { scope: root },
  )

  const frameOf = (id: string) => root.current?.querySelector<HTMLElement>(`.gallery__wall [data-flip-id="art-${id}"]`) ?? null

  return (
    <section ref={root} id="gallery" className="gallery">
      <ScribbleTransition />

      <div className="gallery__room">
        <div className="gallery__head">
          <p className="gallery__lead">
            Pencil sketches, portraits, paintings and digital work, all of it drawn by
            hand.
          </p>
          <div className="gallery__filters" role="group" aria-label="Filter artwork">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                disabled={f.count === 0}
                onClick={() => choose(f.id)}
              >
                {f.label} <span>{f.count}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="gallery__wall">
          {artworks.map((art) => (
            <li
              key={art.id}
              className={`art${shown.includes(art) ? "" : " is-hidden"}`}
              data-flip-id={`card-${art.id}`}
              style={hang(art)}
            >
              <button
                type="button"
                className="art__open"
                aria-label={`View ${art.title}, ${art.medium}`}
                onPointerEnter={() => void loadLightbox()}
                onFocus={() => void loadLightbox()}
                onClick={() => {
                  origin.current = Flip.getState(frameOf(art.id)!)
                  setOpen(art.id)
                }}
              >
                <span
                  className="art__frame"
                  data-flip-id={`art-${art.id}`}
                  style={{ aspectRatio: `${art.width} / ${art.height}` }}
                >
                  <span className="art__inner">
                    <ArtImage art={art} sizes="(min-width: 1024px) 40vw, 100vw" />
                  </span>
                  {art.video && (
                    <span className="art__film">
                      <Play size={14} aria-hidden="true" /> Timelapse
                    </span>
                  )}
                </span>
              </button>
              <div className="art__caption">
                <h3>{art.title}</h3>
                <p>{art.medium}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {open && (
        <Lightbox
          works={shown}
          id={open}
          from={origin.current}
          frameOf={frameOf}
          onChange={(id) => {
            origin.current = null
            setOpen(id)
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  )
}
