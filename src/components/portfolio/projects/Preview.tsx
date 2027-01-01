"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { Pause, Play } from "lucide-react"
import { gsap, useGSAP, EASE, prefersReducedMotion } from "@/lib/gsap"
import type { Project } from "@/data/portfolio"
import { asset, cn } from "@/lib/utils"
import { Schematic } from "./Schematic"

/** The screenshot on show, and the one it replaced (-1 for none). */
export type View = [shot: number, previous: number]

type Props = {
  project: Project
  view: View
  onView: (view: View) => void
  sizes: string
  /** Footage: play while the mouse is over it, or as soon as it is on screen. */
  play: "hover" | "view" | "off"
  /** Covered by something else, so nothing should be playing. */
  covered?: boolean
  /** A still of the footage to stand in until it plays, and the time it was taken at. */
  still?: { src: string; time: number } | null
  onOpen?: () => void
}

/**
 * A project's picture with its controls below: gameplay and screenshots to choose from, or a drawing that says it is one.
 * The frame is what travels between the page and the case study.
 */
export function Preview({ project, view, onView, sizes, play, covered = false, still, onOpen }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  // Started or stopped with the button: from then on the mouse no longer decides.
  const pinned = useRef(false)
  const [playing, setPlaying] = useState(false)
  // The footage covers the screenshot once it has a picture of its own.
  const [filming, setFilming] = useState(false)
  // The other screenshots are fetched when someone reaches for the controls.
  const [armed, setArmed] = useState(false)
  const [shot, previous] = view
  const shots = project.shots ?? []

  const start = () => void video.current?.play().catch(() => {})
  const stop = () => video.current?.pause()

  useEffect(() => {
    if (!video.current || play === "off") return
    if (covered) return stop()
    const area = frame.current!
    const calm = prefersReducedMotion()
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) stop()
        else if (play === "view" && !calm && !pinned.current) start()
      },
      { threshold: 0.25 },
    )
    io.observe(area)

    const enter = (e: PointerEvent) => e.pointerType === "mouse" && !calm && !pinned.current && start()
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && !pinned.current && stop()
    if (play === "hover") {
      area.addEventListener("pointerenter", enter)
      area.addEventListener("pointerleave", leave)
    }
    return () => {
      io.disconnect()
      area.removeEventListener("pointerenter", enter)
      area.removeEventListener("pointerleave", leave)
    }
  }, [play, covered])

  // The new screenshot wipes in from the side it sits on.
  useGSAP(
    () => {
      if (previous < 0 || prefersReducedMotion()) return
      const forward = shot > previous
      const layer = frame.current!.querySelector(".preview__layer.is-active")!
      const move = { duration: 0.6, ease: EASE.inOut }
      gsap.fromTo(
        layer,
        { clipPath: forward ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ...move },
      )
      gsap.fromTo(layer.firstElementChild, { x: forward ? 72 : -72 }, { x: 0, ...move })
    },
    { scope: root, dependencies: [shot, previous], revertOnUpdate: true },
  )

  const toggle = () => {
    pinned.current = true
    if (video.current!.paused) start()
    else stop()
  }

  const pick = (i: number) => {
    if (project.video) {
      pinned.current = true
      stop()
      setFilming(false)
    }
    if (i !== shot) onView([i, shot])
  }

  return (
    <div ref={root} className="preview">
      <div className="preview__slot">
        {/* The button beside it opens the case study too, for keyboards. */}
        <div
          ref={frame}
          className={cn("media preview__frame", project.video && "is-footage", onOpen && "is-link")}
          data-flip-id={project.id}
          onClick={onOpen}
        >
          <div className="preview__zoom">
            <div className="preview__drift">
              {project.schematic && !shots.length && <Schematic id={project.schematic} />}
              {shots.map(
                (s, i) =>
                  (armed || i === shot || i === previous) && (
                    <div
                      key={s.src}
                      className={cn("preview__layer", i === shot && "is-active", i === previous && "is-previous")}
                      aria-hidden={i !== shot || filming}
                    >
                      <div>
                        <Image
                          src={asset(s.src)}
                          alt={s.alt}
                          fill
                          sizes={sizes}
                          loading={onOpen ? "lazy" : "eager"}
                          className={cn("media__fill", s.whole && "is-whole")}
                        />
                      </div>
                    </div>
                  ),
              )}
              {/* eslint-disable-next-line @next/next/no-img-element -- a frame grabbed from the footage, already in memory */}
              {still && !filming && <img src={still.src} alt="" className="media__fill preview__still" />}
              {project.video && (
                <video
                  ref={video}
                  src={asset(project.video)}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label={`${project.title} gameplay`}
                  aria-hidden={!filming}
                  className={cn("media__fill preview__video", filming && "is-on")}
                  onLoadedMetadata={(e) => {
                    if (still) e.currentTarget.currentTime = still.time
                  }}
                  onPlaying={(e) => {
                    if (!e.currentTarget.paused) setFilming(true)
                  }}
                  onPlay={() => setPlaying(true)}
                  onPause={() => {
                    setPlaying(false)
                    if (play === "hover" && !pinned.current) setFilming(false)
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="preview__bar" onPointerEnter={() => setArmed(true)} onFocus={() => setArmed(true)}>
        {project.video && (
          <button type="button" className="preview__play" onClick={toggle}>
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {playing ? "Pause" : "Play"} gameplay
          </button>
        )}
        {shots.length > 1 && (
          <div className="preview__shots" role="group" aria-label={`${project.title} screenshots`}>
            {shots.map((s, i) => (
              <button key={s.src} type="button" aria-pressed={i === shot && !filming} onClick={() => pick(i)}>
                {s.label}
              </button>
            ))}
          </div>
        )}
        {project.schematic && !shots.length && <p>Illustration. Screenshots to follow.</p>}
      </div>
    </div>
  )
}

/** The picture a preview's footage is stopped at, if it has been playing. */
export function grabStill(frame: Element | null) {
  const video = frame?.querySelector<HTMLVideoElement>(".preview__video.is-on")
  if (!video || !video.videoWidth) return null
  const canvas = document.createElement("canvas")
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext("2d")!.drawImage(video, 0, 0)
  return { src: canvas.toDataURL("image/jpeg", 0.85), time: video.currentTime }
}
