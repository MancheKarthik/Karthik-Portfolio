"use client"

import { useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import type { Project } from "@/data/portfolio"
import { Button } from "../Button"
import { Preview, grabStill, type View } from "./Preview"

export type Opening = {
  project: Project
  shot: number
  /** The picture on the page that grows into the case study, and that it returns to. */
  source: HTMLElement | null
  still?: { src: string; time: number } | null
  /** Lines the preview up with what the case study was showing, just before the picture travels back. */
  onReturn?: (shot: number, time: number | null) => void
}

type Props = {
  project: Project
  /** Under another project in the stack. */
  covered: boolean
  onOpen: (opening: Opening) => void
  /** Called early, so the case study is loaded by the time it is wanted. */
  onIntent: () => void
}

/** One featured project. Projects.tsx moves it; this holds its content. */
export function Slide({ project, covered, onOpen, onIntent }: Props) {
  const root = useRef<HTMLLIElement>(null)
  const [view, setView] = useState<View>([0, -1])
  const { title, kind, overview, stack, link, github } = project

  const open = () => {
    const source = root.current!.querySelector<HTMLElement>(".preview__frame")
    const video = source?.querySelector("video")
    video?.pause()
    onOpen({
      project,
      shot: view[0],
      source,
      still: grabStill(source),
      onReturn: (shot, time) => {
        flushSync(() => setView([shot, -1]))
        if (video && time !== null) video.currentTime = time
      },
    })
  }

  return (
    <li ref={root} id={`project-${project.id}`} className="slide" tabIndex={-1} onPointerEnter={onIntent} onFocus={onIntent}>
      <article className="slide__panel">
        <Preview
          project={project}
          view={view}
          onView={setView}
          covered={covered}
          play="hover"
          sizes="(min-width: 91rem) 900px, (min-width: 64rem) 64vw, 100vw"
          onOpen={open}
        />
        <div className="slide__text">
          <h3 className="slide__title">{title}</h3>
          <p className="slide__kind">{kind}</p>
          <p className="slide__overview">{overview}</p>
          {stack && (
            <div>
              <ul className="slide__stack" aria-label="Technology">
                {stack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="slide__actions">
            <Button className="button--line" label="View Case Study" aria-haspopup="dialog" onClick={open}>
              <ArrowRight size={18} aria-hidden="true" />
              <span className="sr-only">: {title}</span>
            </Button>
            <ProjectLinks link={link} github={github} />
          </div>
        </div>
        {/* Darkens the project as it moves back. */}
        <div className="slide__shade" aria-hidden="true" />
      </article>
    </li>
  )
}

export function ProjectLinks({ link, github }: Pick<Project, "link" | "github">) {
  return (
    <>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="link">
          Live Demo <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
      {github && (
        <a href={github} target="_blank" rel="noopener noreferrer" className="link">
          GitHub <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </>
  )
}
