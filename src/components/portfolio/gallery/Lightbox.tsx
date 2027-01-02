"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Image as ImageIcon, Minus, Play, Plus, X } from "lucide-react"
import { gsap, useGSAP, Flip, prefersReducedMotion } from "@/lib/gsap"
import type { Artwork } from "@/data/gallery"
import { asset } from "@/lib/utils"
import { useModal } from "@/lib/useModal"
import { ArtImage } from "./ArtImage"

type Props = {
  works: Artwork[]
  id: string
  /** Where the frame hung on the wall. Null when moving between artworks. */
  from: Flip.FlipState | null
  frameOf: (id: string) => HTMLElement | null
  onChange: (id: string) => void
  onClose: () => void
}

const MAX_ZOOM = 4

export default function Lightbox({ works, id, from, frameOf, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const direction = useRef(1)
  const closing = useRef(false)
  const view = useRef({ scale: 1, x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [film, setFilm] = useState(false)
  useModal(dialog)

  const index = Math.max(0, works.findIndex((w) => w.id === id))
  const art = works[index]

  const frame = () => dialog.current!.querySelector<HTMLElement>(".lightbox__frame")!

  /** Zooms towards a point given relative to the frame's centre, then keeps the art covering its frame. */
  const zoomTo = (scale: number, cx = 0, cy = 0, animate = true) => {
    const v = view.current
    const next = gsap.utils.clamp(1, MAX_ZOOM, scale)
    const k = next / v.scale
    const el = frame()
    const limitX = (el.offsetWidth * (next - 1)) / 2
    const limitY = (el.offsetHeight * (next - 1)) / 2
    v.x = gsap.utils.clamp(-limitX, limitX, cx - (cx - v.x) * k)
    v.y = gsap.utils.clamp(-limitY, limitY, cy - (cy - v.y) * k)
    v.scale = next
    gsap.to(el.querySelector(".lightbox__pan"), {
      scale: next,
      x: v.x,
      y: v.y,
      duration: animate && !prefersReducedMotion() ? 0.4 : 0,
      overwrite: true,
    })
    setZoom(next)
  }

  const { contextSafe } = useGSAP(
    () => {
      view.current = { scale: 1, x: 0, y: 0 }
      if (prefersReducedMotion()) return
      if (from) {
        gsap.from(".lightbox__backdrop", { opacity: 0, duration: 0.5, ease: "none" })
        gsap.from(".lightbox__info > *, .lightbox__bar", { y: 20, opacity: 0, stagger: 0.05, duration: 0.6, delay: 0.45 })
        Flip.from(from, { targets: frame(), duration: 0.8, ease: "expo.inOut", scale: true })
        return
      }
      const side = direction.current > 0 ? "0% 0% 0% 100%" : "0% 100% 0% 0%"
      gsap.fromTo(
        frame(),
        { clipPath: `inset(${side})`, x: 90 * direction.current },
        { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 0.7, ease: "expo.out", clearProps: "clipPath,transform" },
      )
      gsap.from(".lightbox__info > *", { y: 14, opacity: 0, stagger: 0.05, duration: 0.5 })
    },
    { scope: dialog, dependencies: [id], revertOnUpdate: true },
  )

  const step = (d: 1 | -1) => {
    if (works.length < 2) return
    direction.current = d
    setFilm(false)
    setZoom(1)
    onChange(works[(index + d + works.length) % works.length].id)
  }

  const close = contextSafe(() => {
    if (closing.current) return
    closing.current = true
    const home = frameOf(id)
    const r = home?.getBoundingClientRect()
    const visible = r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight
    if (prefersReducedMotion()) return onClose()
    gsap.to(".lightbox__info, .lightbox__bar", { opacity: 0, duration: 0.2 })
    gsap.to(".lightbox__backdrop", { opacity: 0, duration: 0.45, delay: visible ? 0.2 : 0 })
    if (home && visible && !film) {
      zoomTo(1)
      Flip.fit(frame(), home, { duration: 0.65, ease: "expo.inOut", scale: true, onComplete: onClose })
    } else {
      gsap.to(frame(), { opacity: 0, scale: 0.96, duration: 0.4, onComplete: onClose })
    }
  })

  // Wheel, pinch and drag. Registered natively because React's wheel listener is passive.
  const zoomRef = useRef(zoomTo)
  const stepRef = useRef(step)
  useEffect(() => {
    zoomRef.current = zoomTo
    stepRef.current = step
  })
  useEffect(() => {
    if (film) return
    const stage = dialog.current!.querySelector<HTMLElement>(".lightbox__stage")!
    const pointers = new Map<number, { x: number; y: number }>()
    let start = { x: 0, y: 0, span: 0, scale: 1 }
    let moved = false

    const local = (x: number, y: number) => {
      const r = stage.querySelector(".lightbox__frame")!.getBoundingClientRect()
      return [x - (r.left + r.width / 2), y - (r.top + r.height / 2)] as const
    }
    const span = () => {
      const [a, b] = [...pointers.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      zoomRef.current(view.current.scale * Math.exp(-e.deltaY * 0.002), ...local(e.clientX, e.clientY), false)
    }
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return
      stage.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      moved = pointers.size > 1
      start = { x: e.clientX, y: e.clientY, span: pointers.size === 2 ? span() : 0, scale: view.current.scale }
    }
    const move = (e: PointerEvent) => {
      const last = pointers.get(e.pointerId)
      if (!last) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) moved = true
      if (pointers.size === 2 && start.span) {
        const [a, b] = [...pointers.values()]
        zoomRef.current(start.scale * (span() / start.span), ...local((a.x + b.x) / 2, (a.y + b.y) / 2), false)
      } else if (view.current.scale > 1) {
        view.current.x += e.clientX - last.x
        view.current.y += e.clientY - last.y
        zoomRef.current(view.current.scale, 0, 0, false)
      }
    }
    const up = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId) || pointers.size > 0) return
      const dx = e.clientX - start.x
      if (e.type === "pointerup" && !moved) {
        const hit = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest(".lightbox__frame")
        if (hit) zoomRef.current(view.current.scale > 1 ? 1 : 2.2, ...local(e.clientX, e.clientY))
      } else if (view.current.scale === 1 && !start.span && Math.abs(dx) > 60) {
        stepRef.current(dx < 0 ? 1 : -1)
      }
    }
    stage.addEventListener("wheel", wheel, { passive: false })
    stage.addEventListener("pointerdown", down)
    stage.addEventListener("pointermove", move)
    stage.addEventListener("pointerup", up)
    stage.addEventListener("pointercancel", up)
    return () => {
      stage.removeEventListener("wheel", wheel)
      stage.removeEventListener("pointerdown", down)
      stage.removeEventListener("pointermove", move)
      stage.removeEventListener("pointerup", up)
      stage.removeEventListener("pointercancel", up)
    }
  }, [film])

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={`${art.title}, ${art.medium}`}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if (film && e.target instanceof HTMLVideoElement) return
        if (e.key === "ArrowRight") step(1)
        else if (e.key === "ArrowLeft") step(-1)
        else if (e.key === "+" || e.key === "=") zoomTo(zoom * 1.5)
        else if (e.key === "-") zoomTo(zoom / 1.5)
        else if (e.key === "0") zoomTo(1)
      }}
    >
      <div className="lightbox__backdrop" />

      <div className={`lightbox__stage${zoom > 1 ? " is-zoomed" : ""}${film ? " is-film" : ""}`}>
        <div
          key={art.id}
          className="lightbox__frame"
          data-flip-id={`art-${art.id}`}
          style={{ aspectRatio: `${art.width} / ${art.height}`, "--ratio": art.width / art.height } as React.CSSProperties}
        >
          {film && art.video ? (
            <video src={asset(art.video)} controls autoPlay playsInline className="lightbox__film" />
          ) : (
            <div className="lightbox__pan">
              <ArtImage art={art} sizes="100vw" />
            </div>
          )}
        </div>
      </div>

      <div className="lightbox__info" aria-live="polite">
        <h2>{art.title}</h2>
        <p className="lightbox__medium">
          {art.medium}{art.date && `, ${art.date}`}
        </p>
        <p>{art.description}</p>
        {art.video && (
          <button type="button" className="lightbox__switch link" onClick={() => setFilm(!film)}>
            {film ? <ImageIcon size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {film ? "Back to the artwork" : "Watch it being drawn"}
          </button>
        )}
      </div>

      <div className="lightbox__bar">
        <button type="button" onClick={() => step(-1)} disabled={works.length < 2} aria-label="Previous artwork">
          <ArrowLeft aria-hidden="true" />
        </button>
        <span className="lightbox__count">
          {index + 1} of {works.length}
        </span>
        <button type="button" onClick={() => step(1)} disabled={works.length < 2} aria-label="Next artwork">
          <ArrowRight aria-hidden="true" />
        </button>
        <span className="lightbox__gap" />
        <button type="button" onClick={() => zoomTo(zoom / 1.5)} disabled={film || zoom <= 1} aria-label="Zoom out">
          <Minus aria-hidden="true" />
        </button>
        <button type="button" onClick={() => zoomTo(zoom * 1.5)} disabled={film || zoom >= MAX_ZOOM} aria-label="Zoom in">
          <Plus aria-hidden="true" />
        </button>
        <button type="button" onClick={() => close()} aria-label="Close artwork">
          <X aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}
