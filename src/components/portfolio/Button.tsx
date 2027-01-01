"use client"

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"

const FRAME_MS = 60
const ENTER_REVEAL = [0.15, 0.5, 0.75]
const EXIT_REVEAL = [0, 0.5, 0.75]
const GLYPHS = "#>~^73!&1+4*%@"
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u

type Element = HTMLAnchorElement | HTMLButtonElement
type ScrambleEvent = "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur"
type Props = { label: string; leading?: ReactNode } & (
  | (Omit<ComponentPropsWithoutRef<"a">, ScrambleEvent> & { href: string })
  | (Omit<ComponentPropsWithoutRef<"button">, ScrambleEvent> & { href?: never })
)

function scramble(label: string, reveal: number, entering: boolean) {
  const characters = Array.from(label)
  const count = characters.filter((character) => LETTER_OR_DIGIT.test(character)).length
  const visible = Math.round(count * reveal)
  let index = 0

  return characters.map((character) => {
    if (!LETTER_OR_DIGIT.test(character)) return character
    const position = index++
    const revealed = entering ? position < visible : position >= count - visible
    return revealed ? character : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
  }).join("")
}

export function Button({ label, className, leading, children, ...props }: Props) {
  const [frame, setFrame] = useState<{ label: string; text: string } | null>(null)
  const timer = useRef<number>(undefined)
  const activity = useRef({ pointer: false, focus: false })
  const disabled = "disabled" in props && props.disabled

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function changeActivity(source: "pointer" | "focus", value: boolean) {
    const state = activity.current
    const wasActive = state.pointer || state.focus
    state[source] = value
    const isActive = state.pointer || state.focus
    if (wasActive === isActive || disabled) return

    window.clearTimeout(timer.current)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(null)
      return
    }

    const reveals = isActive ? ENTER_REVEAL : EXIT_REVEAL
    let step = 0
    function nextFrame() {
      const reveal = reveals[step++]
      if (reveal === undefined) {
        setFrame(null)
        return
      }

      setFrame({ label, text: scramble(label, reveal, isActive) })
      timer.current = window.setTimeout(nextFrame, FRAME_MS)
    }
    nextFrame()
  }

  const display = !disabled && frame?.label === label ? frame.text : null
  const interaction = {
    onPointerEnter: (event: PointerEvent<Element>) => {
      if (event.pointerType === "mouse") changeActivity("pointer", true)
    },
    onPointerLeave: (event: PointerEvent<Element>) => {
      if (event.pointerType === "mouse") changeActivity("pointer", false)
    },
    onFocus: (event: FocusEvent<Element>) => changeActivity("focus", event.currentTarget.matches(":focus-visible")),
    onBlur: () => changeActivity("focus", false),
  }
  const classes = cn("button", className)
  const content = (
    <>
      {leading}
      <span className={cn("button__label", display && "button__label--scrambling")}>
        <span className="button__text">{label}</span>
        {display && <span className="button__scramble" aria-hidden="true">{display}</span>}
      </span>
      {children}
    </>
  )

  if (props.href !== undefined) {
    return <a {...props} {...interaction} className={classes}>{content}</a>
  }

  return <button type="button" {...props} {...interaction} className={classes}>{content}</button>
}
