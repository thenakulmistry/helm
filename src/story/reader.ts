import type { StoryText } from "./story-text.ts"
import type { TextStream } from "./text-stream.ts"

/** Words kept written ahead of the helm, so dragging forward rarely has to wait. */
const BUFFER_WORDS = 30

/**
 * Where the reader is in the story. Moving the helm forward shows words written ahead; moving it back behind where it last rested
 * discards everything after it, and a new continuation is written once it rests again.
 */
export function createReader(stream: TextStream, story: StoryText, onChange: () => void) {
  let restCount = 0
  /** Set by a discard, so nothing is written while the helm is still being dragged back. */
  let isHeld = false

  return { showUpTo, rest }

  function showUpTo(count: number) {
    story.reveal(count)
    const shown = story.shownCount()
    if (shown < restCount) {
      stream.truncate(shown)
      story.removeHidden()
      restCount = shown
      isHeld = true
    }
    onChange()
  }

  function rest() {
    restCount = story.shownCount()
    isHeld = false
    topUp()
  }

  function topUp() {
    if (isHeld || stream.stats().isGenerating) return
    if (story.wordCount() - story.shownCount() >= BUFFER_WORDS) return
    stream.generate().then(() => {
      onChange()
      topUp()
    }, console.error)
    onChange()
  }
}
