import type { TextSource } from "./text-source.ts"

export type StreamStats = { isGenerating: boolean; latencyMs?: number; tokensPerSecond?: number }

export type TextStream = ReturnType<typeof createTextStream>

/** Holds the story text and continues it from `source`, calling `onChunk` with every piece that arrives. `initialText` is never cut. */
export function createTextStream(source: TextSource, initialText: string, onChunk: (chunk: string) => void) {
  let text = initialText
  let active: AbortController | undefined
  let startedAt = 0
  let firstChunkAt: number | undefined
  let lastChunkAt = 0
  /** Counts the chunks after the first, so the rate measures streaming, not latency. */
  let laterChunks = 0

  return { generate, truncate, stats }

  /** Continues the text from its end. Does nothing while a generation is already running; resolves early if `truncate` cancels it. */
  async function generate() {
    if (active) return
    const controller = (active = new AbortController())
    startedAt = performance.now()
    firstChunkAt = undefined
    laterChunks = 0
    try {
      for await (const chunk of source(text, controller.signal)) {
        if (controller.signal.aborted) return
        const now = performance.now()
        if (firstChunkAt === undefined) firstChunkAt = now
        else laterChunks++
        lastChunkAt = now
        text += chunk
        onChunk(chunk)
      }
    } catch (error) {
      if (!controller.signal.aborted) throw error
    } finally {
      if (active === controller) active = undefined
    }
  }

  /** Cancels any generation and keeps only the first `wordCount` words written after the initial text. */
  function truncate(wordCount: number) {
    active?.abort()
    active = undefined
    text = initialText + firstWords(text.slice(initialText.length), wordCount)
  }

  function stats(): StreamStats {
    const streamingMs = firstChunkAt === undefined ? 0 : lastChunkAt - firstChunkAt
    return {
      isGenerating: active !== undefined,
      latencyMs: firstChunkAt === undefined ? undefined : firstChunkAt - startedAt,
      tokensPerSecond: streamingMs > 0 ? (laterChunks * 1000) / streamingMs : undefined,
    }
  }
}

function firstWords(text: string, count: number) {
  return (text.match(/\s*\S+/g) ?? []).slice(0, count).join("")
}
