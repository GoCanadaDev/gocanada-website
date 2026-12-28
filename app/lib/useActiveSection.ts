import { useEffect, useState } from "react"

/**
 * Tracks which section the reader is currently in: the last one whose top has
 * scrolled past a line 1/3 of the way down the viewport.
 *
 * `sectionIds` must be in page order and have a stable reference. Ids without a
 * matching element are ignored.
 */
export const useActiveSection = (sectionIds: string[]) => {
  const [activeId, setActiveId] = useState(sectionIds[0])

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const sections = sectionIds
        .map((id) => document.getElementById(id))
        .filter((section): section is HTMLElement => section !== null)
      if (sections.length === 0) return

      const { scrollHeight, clientHeight } = document.documentElement
      // The last section may be too short to ever reach the line
      const isAtBottom = window.scrollY + clientHeight >= scrollHeight - 2
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top <= clientHeight / 3
      )
      const active = isAtBottom
        ? sections[sections.length - 1]
        : passed[passed.length - 1] ?? sections[0]

      setActiveId(active.id)
    }

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", requestUpdate, { passive: true })
    window.addEventListener("resize", requestUpdate)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", requestUpdate)
      window.removeEventListener("resize", requestUpdate)
    }
  }, [sectionIds])

  return activeId
}
