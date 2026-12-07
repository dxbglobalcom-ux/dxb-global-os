// The holding rule (piece 12's SPEC §5, "No secret enters the receipt"; §9, 3): what the receipt may keep of a
// text the model or the runtime wrote. While everything the model was handed is of a known shape, such a text
// cannot carry a value the model read, and it is kept — cut short where it is free text. From the first result of
// unknown shape the model may hold what that result printed, and the runtime may repeat the model's words or a
// tool's output in its own: from then on such a text is kept by its length alone.

/**
 * Whether everything the model was handed is of a known shape — false from the first result of a call that may
 * have run and was not kept as printed. One per session, shared by the session and its gate. While it is false,
 * what the model wrote is kept by its length — its last words of a turn, its calls' input (in its own message,
 * among a `result`'s refused calls, and as the gate was given it) — and so is what the runtime wrote: a failed
 * `result`'s errors, an exception's text, a refusal's explanation.
 */
export type Holding = { onlyKnownShapes: boolean };

/** How much of a free text the receipt keeps, when it may keep the text at all. */
export const SHORT = 300;

/** A call's input as the receipt holds it: whole while the model holds only known shapes, by its length after. */
export function inputKept(input: unknown, holding: Holding): { input: unknown } | { inputLength: number } {
  return holding.onlyKnownShapes ? { input } : { inputLength: (JSON.stringify(input) ?? "").length };
}

/** A text the runtime or the model wrote, as one of the receipt's sentences quotes it: cut short while the model holds only known shapes, by its length after. */
export function textSaid(text: string, holding: Holding): string {
  return holding.onlyKnownShapes ? text.slice(0, SHORT) : `a text of ${text.length} characters`;
}
