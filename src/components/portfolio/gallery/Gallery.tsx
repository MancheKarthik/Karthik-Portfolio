"use client"

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import dynamic from "next/dynamic"
import { Play } from "lucide-react"
import { gsap, useGSAP, Flip, ScrollTrigger, DUR, EASE, MOTION_OK, prefersReducedMotion } from "@/lib/gsap"
import { useReveals } from "@/lib/useReveals"
import { artCategories, artworks, type ArtCategory, type Artwork } from "@/data/gallery"
import { SectionHead } from "../SectionHead"
import { ArtImage } from "./ArtImage"
import { EmptyWall } from "./EmptyWall"

const loadLightbox = () => import("./Lightbox")
const Lightbox = dynamic(loadLightbox, { ssr: false })

type Filter = ArtCategory | "all"

/** Only categories that have work, and no filters at all until there are two of them. */
const inUse = artCategories.filter((c) => artworks.some((a) => a.category === c.id))
const filters: { id: Filter; label: string; count: number }[] =
  inUse.length < 2
    ? []
    : [
        { id: "all", label: "All", count: artworks.length },
        ...inUse.map((c) => ({ ...c, count: artworks.filter((a) => a.category === c.id).length })),
      ]

/*
 * An asymmetric wall without measuring: a 12-column grid whose row unit is 1% of its width, so a frame's
 * height in rows follows from its column span and aspect ratio alone. Server and client agree,
 * nothing shifts, and Flip can move frames freely.
 */
const COLUMN = 100 / 12
const SPANS = { small: 4, medium: 5, large: 7 }
const hang = (art: Artwork) => {
  const span = SPANS[art.size ?? "medium"]
  return { "--span": span, "--rows": Math.ceil((span * COLUMN - 2) * (art.height / art.width)), "--ratio": art.width / art.height } as CSSProperties
}

export function Gallery() {
  const root = useRef<HTMLElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const origin = useRef<Flip.FlipState | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [open, setOpen] = useState<string | null>(null)
  useReveals(root)

  const shown = useMemo(() => artworks.filter((a) => filter === "all" || a.category === filter), [filter])

  const choose = (next: Filter) => {
    if (next === filter) return
    if (!prefersReducedMotion()) flip.current = Flip.getState(root.current!.querySelectorAll(".art"))
    setFilter(next)
  }

  useLayoutEffect(() => {
    const state = flip.current
    if (!state) return ScrollTrigger.refresh()
    flip.current = null
    Flip.from(state, {
      duration: DUR.base,
      ease: EASE.inOut,
      absolute: true,
      stagger: 0.03,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: DUR.base, delay: 0.25 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: DUR.fast }),
      onComplete: () => ScrollTrigger.refresh(),
    })
  }, [filter])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".art").forEach((art) => {
          const q = gsap.utils.selector(art)
          const frame = q(".art__frame")[0]
          gsap
            .timeline({ scrollTrigger: { trigger: frame, start: "top 86%", once: true } })
            .fromTo(frame, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.slow })
            .from(q(".art__caption"), { opacity: 0, y: 16 }, 0.35)
          // A few percent of drift inside the frame, tied to the scroll and still whenever the visitor is.
          gsap.fromTo(
            q(".art__inner"),
            { yPercent: -3 },
            { yPercent: 3, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } },
          )
        })
      })
    },
    { scope: root },
  )

  const frameOf = (id: string) => root.current?.querySelector<HTMLElement>(`.gallery__wall [data-flip-id="art-${id}"]`) ?? null

  return (
    <section ref={root} id="studio" className={`gallery section${artworks.length === 1 ? " is-single" : ""}`}>
      <div className="wrap">
        <SectionHead
          title={
            <>
              Beyond the Code <em>The Creative Studio</em>
            </>
          }
        />

        {artworks.length === 0 && <EmptyWall />}

        {filters.length > 0 && (
          <div className="gallery__filters" role="group" aria-label="Filter artwork">
            {filters.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
                {f.label} <span>{f.count}</span>
              </button>
            ))}
          </div>
        )}

        {artworks.length > 0 && (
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
                  <span className="art__frame" data-flip-id={`art-${art.id}`} style={{ aspectRatio: `${art.width} / ${art.height}` }}>
                    <span className="art__inner">
                      <ArtImage art={art} sizes="(min-width: 64rem) 55vw, 100vw" />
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
                  <p>
                    {art.medium}, {art.date}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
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
