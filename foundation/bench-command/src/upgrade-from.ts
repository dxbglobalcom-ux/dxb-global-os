// Step 15, the upgrade's `from` (piece 13's SPEC §8.4): from.txt of the judged repository read — a full commit id and a
// newline; a revision git knows; an ancestor of HEAD — and the chain at it written by the chain's own `chainAt`, from
// git's objects alone, under the run's directory, where `chain up --root` takes it. A `from.txt` moved is the lead's to
// judge (6b's B8): the step says `from=<id>` so that a move stands in every run's record, and judges none.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RevisionRefused, chainAt } from "@dxb-foundation/chain";
import { gitCalled } from "./called.ts";
import { ranToZero, whatItSaid, type Answered, type Judged } from "./judged.ts";
import type { Start } from "./run-directory.ts";

const FROM_TXT = "foundation/tests/upgrade/real/from.txt";

/** The id from.txt names, when its bytes are a full commit id — as long as HEAD's, in lowercase hex — and a newline, and nothing else. */
function idOf(bytes: Buffer, length: number): string | undefined {
  const text = bytes.toString("utf8");
  const id = text.slice(0, -1);
  return text.length === length + 1 && text.endsWith("\n") && /^[0-9a-f]+$/.test(id) ? id : undefined;
}

/** git's answer to a question whose exit 1 is its plain "no": `no` then; any other answer but 0 is what it said. */
function askedOf(answered: Answered, no: string): Judged {
  if (ranToZero(answered) !== undefined) return { ok: true, said: "" };
  return { ok: false, said: "ran" in answered && answered.ran.code === 1 ? no : whatItSaid(answered) };
}

export async function theChainAtFrom(at: { repository: string; rev: string; into: string }, start: Start): Promise<Judged> {
  let bytes: Buffer;
  try {
    bytes = readFileSync(join(at.repository, FROM_TXT));
  } catch (failure) {
    return { ok: false, said: (failure as NodeJS.ErrnoException).code === "ENOENT" ? "from-missing" : "from-unreadable" };
  }
  const from = idOf(bytes, at.rev.length);
  if (from === undefined) return { ok: false, said: "from-malformed" };
  // A full id is taken by git as it is spelled; peeled to a commit, it must be an object git holds.
  const known = askedOf(await start(gitCalled(["rev-parse", "-q", "--verify", `${from}^{commit}`], at.repository)), "from-unknown");
  if (!known.ok) return known;
  const ancestor = askedOf(await start(gitCalled(["merge-base", "--is-ancestor", from, at.rev], at.repository)), "from-not-an-ancestor");
  if (!ancestor.ok) return ancestor;
  try {
    const { files } = chainAt(at.repository, from, at.into);
    return { ok: true, said: `from=${from} files=${files}` };
  } catch (failure) {
    if (!(failure instanceof RevisionRefused)) throw failure;
    return { ok: false, said: failure.reason === "unknown-revision" ? "from-unknown" : `from-${failure.reason}` };
  }
}
