// Step 15, the upgrade's `from` (piece 13's SPEC §8.4, as §9.1 item 4 corrects it): from.txt of the judged repository
// read — a full commit id and a newline; a commit git names by that very id; an ancestor of the revision judged — and the
// chain at it written by the package's own chain-at, from git's objects alone, under the run's directory, where
// `chain up --root` takes it. chain-at is a program, started through `start` at git's bound like every git question of
// the step, so that the anchor stands inside the bounds, the stop and the run's records. A `from.txt` moved is the
// lead's to judge (6b's B8): the step says `from=<id>` so that a move stands in every run's record, and judges none.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chainAtCalled, gitCalled, type Places } from "./called.ts";
import { lastLineOf, ranToZero, whatItSaid, type Answered, type Judged } from "./judged.ts";
import type { Start } from "./run-directory.ts";

const FROM_TXT = "foundation/tests/upgrade/real/from.txt";

/** What chain-at says when it wrote the chain: how many files. */
const WRITTEN = /^CHAIN_AT files=(\d+)$/;

/** The id from.txt names, when its bytes are a full commit id — as long as the revision's, in lowercase hex — and a newline, and nothing else. */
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

/** `from` peeled to a commit must be `from` itself: a tag's id names another object, and is no commit (§9.1 item 4). */
function theCommitItself(answered: Answered, from: string): Judged {
  const asked = askedOf(answered, "from-unknown");
  if (!asked.ok) return asked;
  return ranToZero(answered)?.stdout.trim() === from ? asked : { ok: false, said: "from-not-a-commit" };
}

export async function theChainAtFrom(places: Places, start: Start): Promise<Judged> {
  let bytes: Buffer;
  try {
    bytes = readFileSync(join(places.repository, FROM_TXT));
  } catch (failure) {
    return { ok: false, said: (failure as NodeJS.ErrnoException).code === "ENOENT" ? "from-missing" : "from-unreadable" };
  }
  const from = idOf(bytes, places.rev.length);
  if (from === undefined) return { ok: false, said: "from-malformed" };
  const known = theCommitItself(await start(gitCalled(["rev-parse", "-q", "--verify", `${from}^{commit}`], places.repository)), from);
  if (!known.ok) return known;
  const ancestor = askedOf(await start(gitCalled(["merge-base", "--is-ancestor", from, places.rev], places.repository)), "from-not-an-ancestor");
  if (!ancestor.ok) return ancestor;
  const written = await start(chainAtCalled(places, from));
  const ran = ranToZero(written);
  const files = ran === undefined ? undefined : WRITTEN.exec(lastLineOf(ran.stdout) ?? "")?.[1];
  return files === undefined ? { ok: false, said: whatItSaid(written) } : { ok: true, said: `from=${from} files=${files}` };
}
