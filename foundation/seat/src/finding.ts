// A finding of the trial (piece 12's SPEC §5): one line, a name and a value — what the run measured, or
// `unclear` with what was seen. Never a guess.

/** `value` is the finding's one answer when it has one; `details` are the `key=value` words after it. */
export type Finding = { name: string; value?: string; details?: string };

/** The finding as the receipt prints it: `finding <name>[=<value>][ <details>]`. */
export function findingLine(finding: Finding): string {
  const value = finding.value === undefined ? "" : `=${finding.value}`;
  const details = finding.details === undefined ? "" : ` ${finding.details}`;
  return `finding ${finding.name}${value}${details}`;
}

export const yesOrNo = (it: boolean): "yes" | "no" => (it ? "yes" : "no");
