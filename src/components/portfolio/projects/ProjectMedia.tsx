"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"
import type { Project } from "@/data/portfolio"
import { prefersReducedMotion } from "@/lib/gsap"
import { asset } from "@/lib/utils"
import { VISUALS } from "./visuals"

/** Video if there is one, else the real screenshot, else the drawn illustration. */
export function ProjectMedia({ project, sizes }: { project: Project; sizes: string }) {
  if (project.video) return <VideoPreview src={project.video} poster={project.image} title={project.title} />
  if (project.image) {
    return <Image src={asset(project.image)} alt={`${project.title} interface`} fill sizes={sizes} className="project-media__fill" />
  }
  const Visual = VISUALS[project.visual]
  return (
    <div className="project-media__drawing" role="img" aria-label={`Concept illustration for ${project.title}`}>
      <Visual />
    </div>
  )
}

/** Nothing downloads until the preview is on screen, and it stops when it leaves. */
function VideoPreview({ src, poster, title }: { src: string; poster?: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current!
    if (prefersReducedMotion()) {
      video.controls = true
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => (video.controls = true))
        else video.pause()
      },
      { threshold: 0.35 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      src={asset(src)}
      poster={poster && asset(poster)}
      muted
      loop
      playsInline
      preload="none"
      aria-label={`${title} preview`}
      className="project-media__fill"
    />
  )
}
