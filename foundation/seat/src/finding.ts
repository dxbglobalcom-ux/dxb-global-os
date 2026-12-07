// A finding of the trial (piece 12's SPEC §5): one line, a name and a value — what the run measured, or
// `unclear` with what was seen. Never a guess. Beside it, the few small words every line of the receipt is made of.
import { SHORT } from "./holding.ts";

/** `value` is the finding's one answer when it has one; `details` are the `key=value` words after it. */
export type Finding = { name: string; value?: string; details?: string };

/** The finding as the receipt prints it: `finding <name>[=<value>][ <details>]`. */
export function findingLine(finding: Finding): string {
  const value = finding.value === undefined ? "" : `=${finding.value}`;
  const details = finding.details === undefined ? "" : ` ${finding.details}`;
  return `finding ${finding.name}${value}${details}`;
}

export const yesOrNo = (it: boolean): "yes" | "no" => (it ? "yes" : "no");

/** A value as a plain line writes it. */
export const json = (value: unknown): string => JSON.stringify(value) ?? "undefined";

/** The code a system error carries (`ENOENT`, `EACCES`, …) — or nothing, for an error that has none. */
export const codeOf = (error: unknown): string | undefined => (error instanceof Error && "code" in error ? String(error.code) : undefined);

/** An error of the runner's own code, as a verdict line says it: its message on one line, cut short — paths at most, never a value. */
export const errorSaid = (error: unknown): string =>
  (error instanceof Error ? error.message : String(error)).replace(/\s+/g, " ").trim().slice(0, SHORT);
