"use client"

import { useRef } from "react"
import { gsap, useGSAP, CINEMATIC, MOTION_OK } from "@/lib/gsap"
import { identity } from "@/data/identity"
import type { IdentityShader, ShaderState } from "./identityShader"

const { logic, art, both } = identity

/**
 * Pinned on capable desktops, where scrolling drags the seam from all logic, to all imagination,
 * to the two sharing one name. Everywhere else the same markup is two stacked panels.
 */
export function IdentityStage() {
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useGSAP(
    () => {
      const el = root.current!
      const canvas = canvasRef.current!
      const mm = gsap.matchMedia()

      mm.add(CINEMATIC, () => {
        el.classList.add("is-pinned")
        const state: ShaderState = { seam: 1.12, finale: 0, morph: 0, velocity: 0, hover: 0, px: 0.5, py: 0.5 }
        const pointer = { x: 0.5, y: 0.5, on: 0 }
        let shader: IdentityShader | null = null
        let speed = 0
        let disposed = false
        let running = false

        const captions = gsap.utils.toArray<HTMLElement>(".identity__caption", el)
        gsap.set(captions, { autoAlpha: 0 })

        const swap = (tl: gsap.core.Timeline, from: number | null, to: number, at: number) => {
          if (from !== null) tl.to(captions[from], { autoAlpha: 0, y: -24, duration: 0.05, ease: "power2.in" }, at)
          tl.fromTo(
            captions[to],
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.07, ease: "power2.out", immediateRender: false },
            at + 0.05,
          )
        }

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            onUpdate: (self) => {
              speed = Math.min(Math.abs(self.getVelocity()) / 4000, 1)
            },
          },
        })
        gsap.set(captions[0], { autoAlpha: 1 })
        tl.to(state, { seam: -0.12, duration: 0.42, ease: "sine.inOut" }, 0.08)
        swap(tl, 0, 1, 0.27)
        tl.set(state, { finale: 1 }, 0.56)
          .to(state, { morph: 1, duration: 0.2 }, 0.58)
          .to(state, { seam: 0.5, duration: 0.26, ease: "sine.inOut" }, 0.64)
        swap(tl, 1, 2, 0.7)
        tl.to({}, { duration: 0.05 }, 0.95)

        const tick = (time: number) => {
          state.velocity += (speed - state.velocity) * 0.08
          speed *= 0.92
          state.px += (pointer.x - state.px) * 0.09
          state.py += (pointer.y - state.py) * 0.09
          state.hover += (pointer.on - state.hover) * 0.06
          if (shader) shader.render(time, state)
          else el.style.setProperty("--seam", `${gsap.utils.clamp(0, 1, state.seam) * 100}%`)
        }

        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          pointer.x = (e.clientX - r.left) / r.width
          pointer.y = 1 - (e.clientY - r.top) / r.height
          pointer.on = 1
        }
        const leave = () => {
          pointer.on = 0
        }
        el.addEventListener("pointermove", move)
        el.addEventListener("pointerleave", leave)

        const load = async () => {
          const [{ createIdentityShader }] = await Promise.all([import("./identityShader"), document.fonts.ready])
          if (disposed) return
          shader = createIdentityShader(canvas, [logic.word, art.word, both.word])
          el.classList.toggle("is-live", Boolean(shader))
        }
        const lost = (e: Event) => {
          e.preventDefault()
          shader = null
          el.classList.remove("is-live")
        }
        canvas.addEventListener("webglcontextlost", lost)

        // Fetch the shader one screen early; spend frames only while the stage is visible.
        const preload = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return
            preload.disconnect()
            void load()
          },
          { rootMargin: "100% 0px" },
        )
        preload.observe(el)
        const io = new IntersectionObserver(([entry]) => {
          if (entry.isIntersecting && !running) gsap.ticker.add(tick)
          if (!entry.isIntersecting && running) gsap.ticker.remove(tick)
          running = entry.isIntersecting
        })
        io.observe(el)
        const ro = new ResizeObserver(() => shader?.resize())
        ro.observe(canvas)

        return () => {
          disposed = true
          preload.disconnect()
          io.disconnect()
          ro.disconnect()
          gsap.ticker.remove(tick)
          el.removeEventListener("pointermove", move)
          el.removeEventListener("pointerleave", leave)
          canvas.removeEventListener("webglcontextlost", lost)
          shader?.destroy()
          el.classList.remove("is-pinned", "is-live")
          el.style.removeProperty("--seam")
        }
      })

      // Small screens: the paper slides over the ink as you scroll, no pinning and no WebGL.
      mm.add(`not all and ${CINEMATIC}`, () => {
        if (!window.matchMedia(MOTION_OK).matches) return
        gsap.fromTo(
          ".identity__layer--art",
          { clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
          {
            clipPath: "polygon(0% 9%, 100% 0%, 100% 100%, 0% 100%)",
            ease: "none",
            scrollTrigger: { trigger: ".identity__layer--art", start: "top 95%", end: "top 35%", scrub: 0.4 },
          },
        )
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="identity">
      <h2 className="sr-only">About me: {both.line}</h2>

      <div className="identity__layer identity__layer--logic">
        <p className="identity__word">{logic.word}</p>
        <p className="identity__text">{logic.text}</p>
      </div>
      <div className="identity__layer identity__layer--art">
        <p className="identity__word">{art.word}</p>
        <p className="identity__text">{art.text}</p>
      </div>

      <canvas ref={canvasRef} className="identity__canvas" aria-hidden="true" />

      <div className="identity__captions" aria-hidden="true">
        <p className="identity__caption">{logic.text}</p>
        <p className="identity__caption">{art.text}</p>
        <p className="identity__caption">
          <strong>{both.line}</strong>
          {both.text}
        </p>
      </div>
    </div>
  )
}
