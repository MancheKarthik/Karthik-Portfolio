"use client"

import { useLayoutEffect, type RefObject } from "react"
import { ScrollSmoother } from "@/lib/gsap"

/** Opens a native <dialog> modally for as long as the component is mounted, and holds the page still behind it. */
export function useModal(ref: RefObject<HTMLDialogElement | null>) {
  // Layout effect: the dialog must be displayed before any Flip measures it, and must still be in the
  // document on cleanup so focus can go back to whatever opened it.
  useLayoutEffect(() => {
    const dialog = ref.current!
    const opener = document.activeElement
    const smoother = ScrollSmoother.get()
    if (!dialog.open) dialog.showModal()
    smoother?.paused(true)
    document.documentElement.classList.add("has-modal")

    return () => {
      dialog.close()
      document.documentElement.classList.remove("has-modal")
      smoother?.paused(false)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [ref])
}
