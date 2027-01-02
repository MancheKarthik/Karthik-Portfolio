"use client"

import { useRef, useState, type CSSProperties } from "react"
import dynamic from "next/dynamic"
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react"
import { gsap, useGSAP, Flip, DUR, MOTION_OK, prefersReducedMotion } from "@/lib/gsap"
import { useReveals } from "@/lib/useReveals"
import { artCategories, artworks, type ArtCategory } from "@/data/gallery"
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

export function Gallery() {
  const root = useRef<HTMLElement>(null)
  const frame = useRef<HTMLSpanElement>(null)
  const origin = useRef<Flip.FlipState | null>(null)
  const direction = useRef(0)
  const reveal = useRef<gsap.core.Timeline | null>(null)
  const [filter, setFilter] = useState<Filter>("all")
  const [selected, setSelected] = useState(artworks[0]?.id)
  const [open, setOpen] = useState<string | null>(null)
  useReveals(root)

  const shown = artworks.filter((art) => filter === "all" || art.category === filter)
  const index = Math.max(0, shown.findIndex((art) => art.id === selected))
  const art = shown[index]

  const select = (next: number, side: number) => {
    if (next === index) return
    direction.current = side
    setSelected(shown[next].id)
  }

  const step = (side: -1 | 1) => select((index + side + shown.length) % shown.length, side)

  const chooseFilter = (next: Filter) => {
    if (next === filter) return
    direction.current = 1
    setSelected(art.id)
    setFilter(next)
  }

  useGSAP(
    () => {
      if (!frame.current) return
      const mm = gsap.matchMedia(root)
      mm.add(MOTION_OK, () => {
        const side = direction.current
        const start = side > 0 ? "0% 0% 0% 100%" : side < 0 ? "0% 100% 0% 0%" : "100% 0% 0% 0%"
        reveal.current = gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: side === 0 ? { trigger: root.current, start: "top 80%", once: true } : undefined,
          })
          .fromTo(
            frame.current,
            { clipPath: `inset(${start})` },
            { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.slow, clearProps: "clipPath" },
          )
          .from(".art__inner", { scale: 1.14, xPercent: side * 12, yPercent: side ? 0 : 8, duration: DUR.slow }, 0)
          .from(".art__caption > *", { opacity: 0, y: 20, stagger: 0.08, duration: DUR.base }, 0.16)
        return () => {
          reveal.current = null
        }
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [art?.id], revertOnUpdate: true },
  )

  const frameOf = (id: string) => (id === art?.id ? frame.current : null)

  return (
    <section ref={root} id="studio" className={`gallery section${art ? " gallery--showcase" : ""}`}>
      <div className="wrap gallery__layout">
        <SectionHead
          title={
            <>
              Beyond the Code <em>The Creative Studio</em>
            </>
          }
        />

        {art ? (
          <>
            <div className="gallery__stage">
              <button
                type="button"
                className="art__open"
                aria-label={`View ${art.title}, ${art.medium}`}
                style={{ "--ratio": art.width / art.height } as CSSProperties}
                onPointerEnter={() => void loadLightbox()}
                onFocus={() => {
                  reveal.current?.progress(1)
                  void loadLightbox()
                }}
                onClick={() => {
                  reveal.current?.progress(1)
                  origin.current = frame.current && !prefersReducedMotion() ? Flip.getState(frame.current) : null
                  setOpen(art.id)
                }}
              >
                <span ref={frame} className="art__frame" data-flip-id={`art-${art.id}`}>
                  <span className="art__inner">
                    <ArtImage key={art.id} art={art} sizes="(min-width: 48rem) 52vw, 90vw" />
                  </span>
                  <span className="art__expand" aria-hidden="true">
                    <ArrowUpRight size={20} />
                  </span>
                  {art.video && (
                    <span className="art__film">
                      <Play size={14} aria-hidden="true" /> Timelapse
                    </span>
                  )}
                </span>
              </button>
            </div>

            <div className="gallery__details">
              <div className="art__caption" aria-live="polite" aria-atomic="true">
                <h3>{art.title}</h3>
                <p>{art.medium}{art.date && `, ${art.date}`}</p>
              </div>

              {shown.length > 1 && (
                <div className="gallery__controls" role="group" aria-label="Choose artwork">
                  <button type="button" className="gallery__arrow" aria-label="Previous studio artwork" onClick={() => step(-1)}>
                    <ArrowLeft size={19} aria-hidden="true" />
                  </button>
                  <div className="gallery__thumbs">
                    {shown.map((work, i) => (
                      <button
                        key={work.id}
                        type="button"
                        className="gallery__thumb"
                        aria-label={`Show ${work.title}`}
                        aria-pressed={i === index}
                        onClick={() => select(i, Math.sign(i - index))}
                      >
                        <ArtImage art={work} sizes="48px" />
                      </button>
                    ))}
                  </div>
                  <button type="button" className="gallery__arrow" aria-label="Next studio artwork" onClick={() => step(1)}>
                    <ArrowRight size={19} aria-hidden="true" />
                  </button>
                </div>
              )}

              {filters.length > 0 && (
                <div className="gallery__filters" role="group" aria-label="Filter artwork">
                  {filters.map((f) => (
                    <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => chooseFilter(f.id)}>
                      {f.label} <span>{f.count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : <EmptyWall />}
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
