import type { Point } from "../point.ts"

/** The helm rests once it has stayed still this long, even while still held. */
const REST_MS = 150
/** Space between the end of the shown text and the helm's left edge. */
const GAP_PX = 6

type DragHandlers = {
  onMove: () => void
  onRest: () => void
}

/**
 * Lets `helm` float over the text in `surface` and follow the pointer while dragged. Its caret, where the shown text ends,
 * is just left of its left edge.
 */
export function createHelm(helm: HTMLElement, surface: HTMLElement, { onMove, onRest }: DragHandlers) {
  let restTimer: number | undefined

  helm.addEventListener("pointerdown", (event) => {
    event.preventDefault()
    helm.setPointerCapture(event.pointerId)
    helm.toggleAttribute("data-dragging", true)
  })
  helm.addEventListener("pointermove", (event) => {
    if (!helm.hasPointerCapture(event.pointerId)) return
    centerAt({ x: event.clientX, y: event.clientY })
    onMove()
    clearTimeout(restTimer)
    restTimer = setTimeout(onRest, REST_MS)
  })
  helm.addEventListener("lostpointercapture", () => {
    helm.removeAttribute("data-dragging")
    clearTimeout(restTimer)
    onRest()
  })

  return { placeAfter, caret }

  /** Puts the helm just after `rect`, at its middle, as where the shown text ends. */
  function placeAfter(rect: DOMRect) {
    centerAt({ x: rect.right + GAP_PX + helm.offsetWidth / 2, y: rect.top + rect.height / 2 })
  }

  function caret(): Point {
    const { left, top, height } = helm.getBoundingClientRect()
    return { x: left - GAP_PX, y: top + height / 2 }
  }

  /** Keeps the helm inside the surface. */
  function centerAt({ x, y }: Point) {
    const box = surface.getBoundingClientRect()
    const radius = helm.offsetWidth / 2
    const left = Math.max(radius, Math.min(x - box.left, surface.clientWidth - radius))
    const top = Math.max(radius, Math.min(y - box.top, surface.clientHeight - radius))
    helm.style.translate = `${left}px ${top}px`
  }
}
