import type { TextSource } from "./text-source.ts"

const FIRST_TOKEN_MS = 150
const TOKEN_INTERVAL_MS = 40
const WORDS_PER_CONTINUATION = 30

const SENTENCES = [
  "Captain Ilya Vos watched the readout flicker and counted the seconds between each pulse.",
  "The pattern was not random; someone, or something, was asking permission to come aboard.",
  "Down in the hold, the quartermaster loaded the old ion cannon with hands that would not stay still.",
  "Nobody on the Vanta had signalled a ship in eleven days, and nobody had signalled them back.",
  "A shape slid out of the debris field, dark against the stars and far too quiet for its size.",
  "Vos keyed the intercom and told the crew to keep their voices low and their weapons lower.",
  "Somewhere aft, a cargo door they had welded shut last spring began to hum.",
  "The navigator swore the charts showed nothing out here but rock, ice and the wrecks of better crews.",
  "On the screen, the stranger's hull was stamped with a mark Vos had only ever heard of in stories.",
  "Every pirate in the belt knew the rule: never open your airlock to a ship that will not give its name.",
  "The docking lights pulsed again, slower now, patient as a tide.",
  "Vos reached for the controls, then hesitated, listening to the hull creak in the cold.",
]

/** Continues any text with story sentences in a random order, ending on a full sentence once it has written enough words. */
export const simulatedSource: TextSource = async function* (_prefix, signal) {
  await delay(FIRST_TOKEN_MS, signal)
  let written = 0
  for (const sentence of shuffled(SENTENCES)) {
    for (const word of sentence.split(" ")) {
      yield ` ${word}`
      written++
      await delay(TOKEN_INTERVAL_MS, signal)
    }
    if (written >= WORDS_PER_CONTINUATION) return
  }
}

function shuffled<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5)
}

function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const timer = setTimeout(resolve, ms)
    signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true })
  })
}
