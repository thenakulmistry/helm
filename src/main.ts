import "@fontsource-variable/playfair-display"
import "@fontsource-variable/playfair-display/wght-italic.css"
import "@fontsource-variable/jetbrains-mono"
import "./style.css"
import { createHelm } from "./helm/helm.ts"
import { createReader } from "./story/reader.ts"
import { simulatedSource } from "./story/simulated-source.ts"
import { createStoryText } from "./story/story-text.ts"
import { createTextStream } from "./story/text-stream.ts"

const storyElement = $("#story")
const opening = $("#opening")
const helmElement = $("#helm")
const wake = $("#wake")
const speed = $("#speed")
const latency = $("#latency")
const wordCount = $("#word-count")
const status = $("#status")

const openingText = (opening.textContent ?? "").replace(/\s+/g, " ").trim()
const openingWords = openingText.split(" ").length
const story = createStoryText(storyElement, opening)
const stream = createTextStream(simulatedSource, openingText, (chunk) => {
  story.append(chunk)
  showUpToHelm()
})
const reader = createReader(stream, story, render)
const helm = createHelm(helmElement, storyElement, { onMove: showUpToHelm, onRest: reader.rest })

await document.fonts.ready
helm.placeAfter(story.endRect())
addEventListener("resize", () => helm.placeAfter(story.endRect()))
render()
reader.rest()

function showUpToHelm() {
  reader.showUpTo(story.countBefore(helm.caret()))
}

function render() {
  const { isGenerating, latencyMs, tokensPerSecond } = stream.stats()
  const shown = story.shownCount()
  const total = story.wordCount()
  speed.textContent = `${tokensPerSecond === undefined ? "–" : Math.round(tokensPerSecond)} tok/s`
  latency.textContent = `${latencyMs === undefined ? "–" : Math.round(latencyMs)} ms`
  wordCount.textContent = `${openingWords + shown} words`
  status.textContent = isGenerating ? "Writing ahead" : "Ready"
  wake.style.setProperty("--progress", `${total ? shown / total : 0}`)
  helmElement.style.setProperty("--turn", `${shown}`)
}

function $(selector: string) {
  return document.querySelector<HTMLElement>(selector)!
}
