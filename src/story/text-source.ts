/** Streams the text that continues `prefix`, one token at a time. Must stop (by throwing or returning) once `signal` aborts. */
export type TextSource = (prefix: string, signal: AbortSignal) => AsyncIterable<string>
