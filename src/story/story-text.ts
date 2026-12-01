import type { Point } from "../point.ts"

export type StoryText = ReturnType<typeof createStoryText>

/**
 * Lays out every streamed word after `opening`, but shows only the first `shownCount` of them. Hidden words keep their place,
 * so revealing a word never moves another one.
 */
export function createStoryText(element: HTMLElement, opening: HTMLElement) {
  let shown = 0

  return {
    append,
    reveal,
    removeHidden,
    countBefore,
    endRect,
    shownCount: () => shown,
    wordCount: () => words().length,
  }

  function append(chunk: string) {
    for (const piece of chunk.split(/(\s+)/)) {
      if (piece) element.append(/\s/.test(piece) ? piece : wordOf(piece))
    }
  }

  function reveal(count: number) {
    const all = words()
    const next = Math.max(0, Math.min(count, all.length))
    for (let i = Math.min(shown, next); i < Math.max(shown, next); i++) all[i].classList.toggle("shown", i < next)
    shown = next
  }

  function removeHidden() {
    const last = words()[shown - 1] ?? opening
    while (last.nextSibling) last.nextSibling.remove()
  }

  /** How many words end before `point` in reading order: every word on an earlier line, and the ones that end left of it on its own line. */
  function countBefore({ x, y }: Point) {
    let count = 0
    for (const word of words()) {
      const { top, bottom, right } = word.getBoundingClientRect()
      if (bottom < y || (top <= y && right <= x)) count++
      else break
    }
    return count
  }

  /** The box of the last shown word, or of the opening's last line when none is shown. */
  function endRect() {
    return words()[shown - 1]?.getBoundingClientRect() ?? [...opening.getClientRects()].at(-1)!
  }

  function words() {
    return element.querySelectorAll<HTMLElement>(".word")
  }

  function wordOf(text: string) {
    const word = document.createElement("span")
    word.className = "word"
    word.textContent = text
    return word
  }
}
