// §8.4's table (piece 13's SPEC), as §9.1 changes it, written once, as data the command runs (`command.ts`): every
// step's number, its name and its acts in order — the judged programs it starts, each with its words, its bound (§8.3),
// the word its last stdout line must be or begin with, the name its text is kept under and what that text must be;
// and the acts the command does itself, starting what they need through the same start. How a program of the table is
// named to `start` is `called.ts`'s (§8.7, §9.1 item 11).
import { AUDITOR } from "@dxb-foundation/bench";

/** §8.3's bounds [choice: each at least three times the longest the step was seen to take], in milliseconds; the removal's `down` waits for the host lock first (§9.1 item 6). */
export const BOUND = {
  typecheck: 300_000,
  up: 240_000,
  down: 120_000,
  removalDown: 320_000,
  status: 120_000,
  chainUp: 120_000,
  text: 120_000,
  auditor: 120_000,
  git: 60_000,
  giving: 60_000,
  battery: 5_400_000,
  locks: 5_400_000,
} as const;

/** A committed text of the judged repository: `<T>/<which>/expected/real.<which>.txt`. */
export type Which = "snapshot" | "outside" | "separation";

/**
 * A judged program's word: as it stands; a committed text of the judged repository, or a file of the run's directory —
 * each given as an absolute path; or the revision the opening read, as a full id (§9.1 item 1).
 */
export type Word = string | { committed: Which } | { inTheRun: string } | { the: "revision" };

export type Program = {
  /** Whose program: the bench's, the chain's or the lock tool's command, the typecheck or the battery. */
  of: "bench" | "chain" | "lock" | "tsc" | "vitest";
  words: readonly Word[];
  timeoutMs: number;
  /**
   * The word its last stdout line must be, beside exit 0 (§8.4's "→"): a word that ends in a space begins the line;
   * any other is the whole line (§9.1 item 12). None: exit 0 alone.
   */
  says?: string;
  /** The name its stdout is kept under in the run's directory: no line of it is said (§9.1 item 10). */
  keep?: string;
  /** What its stdout must be besides: an inventory with no line marked `in` (§8.6), an inventory (§9.1 item 8), or a rows' text (§9.1 item 13). */
  reading?: "fresh-inventory" | "inventory" | "rows-text";
  /**
   * It makes the instance: from the moment it is started the run owes the instance's removal — unless its answer says it
   * made nothing (MADE_NOTHING): then the instance that stands, or the host lock it was refused, is another's (§9.1 item
   * 2, piece 14's SPEC §6.4 item 1).
   */
  makes?: true;
  /** Beside PATH and HOME: the removal's `down` alone is given anything (§9.1 item 6). */
  env?: Readonly<Record<string, string>>;
};

/**
 * The acts the command does itself: the upgrade's `from` read and the chain at it written (15); the rows given, then
 * seen given by the two texts kept around the giving (19); the last look on the texts kept (12).
 */
export type Own =
  | { own: "from" }
  | { own: "giving" }
  | { own: "seen-given"; before: string; after: string }
  | { own: "look"; looks: Readonly<Record<"snapshot" | "outside" | "separation" | "outsideSince", string>> };

export type Act = Program | Own;
export type Step = { nn: string; name: string; acts: readonly Act[] };

const committed = (which: Which): Word => ({ committed: which });
const inTheRun = (name: string): Word => ({ inTheRun: name });

const bench = (call: "up" | "down" | "status" | "auditor", says: string): Program => ({ of: "bench", words: [call], timeoutMs: BOUND[call], says });

/** `chain up` and each of the chain's texts are bounded alike (§8.3). */
const chain = (words: readonly Word[], how: Pick<Program, "says" | "keep" | "reading">): Program => ({ of: "chain", words, timeoutMs: words[0] === "up" ? BOUND.chainUp : BOUND.text, ...how });

/** What a bench `up` answers when an instance stands already: one it did not make (§9.1 item 2). Exit 3. */
export const INSTANCE_STANDS = "INSTANCE_STANDS";

/**
 * What a bench `up` answers when another holds the host lock — another runner making or removing an instance: it made
 * nothing. Exit 2 (measured with a second `up` while the first held the lock: piece-14/evidence/14fix-C-lock-refused.out).
 */
export const LOCK_REFUSED = "LOCK_REFUSED";

/**
 * The answers of an act that makes the instance which say it made nothing (piece 14's SPEC §6.4 item 1): each read as
 * the act's whole last line, whatever its exit — an `up` told to stop as it answers says its word with the stop's exit.
 */
export const MADE_NOTHING = [INSTANCE_STANDS, LOCK_REFUSED] as const;

const UP: Program = { ...bench("up", "INSTANCE_UP "), makes: true };

/** `status`, judged by its whole last line: asked first (§8.2), after each leg's `down`, and as the removal's last word (§8.4). */
export const STATUS = bench("status", "INSTANCE_ABSENT");

/** `down`: a leg's own, which must remove the instance the leg made. */
const DOWN = bench("down", "INSTANCE_DOWN");

/** The removal's `down` (§8.4): waiting for the host lock a make stopped in its middle still holds, and bounded so (§9.1 item 6). */
export const REMOVAL_DOWN: Program = { of: "bench", words: ["down"], timeoutMs: BOUND.removalDown, env: { DXB_FOUNDATION_LOCK_WAIT: "200" } };

/** What the removal's `down` may answer, each as its whole last line (§8.4, §9.1 item 12): it removed the instance, or none stood — as after step 25. */
export const REMOVED = ["INSTANCE_DOWN", "INSTANCE_ABSENT"] as const;

const inventory = (keep: string, reading: "fresh-inventory" | "inventory"): Program => chain(["inventory"], { keep, reading });
const SNAPSHOT_CHECKED = chain(["snapshot", "--check", committed("snapshot")], { says: "SNAPSHOT_EQUAL " });
const outsideChecked = (inventoryKept: string): Program => chain(["outside", "--before", inTheRun(inventoryKept), "--check", committed("outside")], { says: "OUTSIDE_EQUAL " });
const SEPARATION_CHECKED = chain(["separation", "--check", committed("separation")], { says: "SEPARATION_EQUAL " });
const rowsKept = (before: string): Program => chain(["rows", "--kept", inTheRun(before)], { says: "ROWS_KEPT " });

/** §9.1 item 11: the battery's guards, as the lock's runner gives them. */
const THE_BATTERYS_WORDS = ["run", "--config", "foundation/tests/vitest.config.ts", "--allowOnly=false", "--retry=0", "--expect.requireAssertions"];

export const STEPS: readonly Step[] = [
  { nn: "01", name: "typecheck", acts: [{ of: "tsc", words: ["-p", "foundation/tsconfig.json"], timeoutMs: BOUND.typecheck }] },
  { nn: "02", name: "clean-up", acts: [UP] },
  { nn: "03", name: "clean-inventory", acts: [inventory("clean.fresh.inventory.txt", "fresh-inventory")] },
  { nn: "04", name: "clean-chain", acts: [chain(["up"], { says: "CHAIN_GREEN " })] },
  { nn: "05", name: "clean-snapshot", acts: [SNAPSHOT_CHECKED] },
  { nn: "06", name: "clean-outside", acts: [outsideChecked("clean.fresh.inventory.txt")] },
  { nn: "07", name: "clean-separation", acts: [SEPARATION_CHECKED] },
  { nn: "08", name: "clean-rows", acts: [chain(["rows"], { keep: "clean.rows.txt" })] },
  // §9.1 item 8: what stands outside just before the call, so that the look reads what the call itself changed there.
  { nn: "09", name: "auditor", acts: [inventory("before-auditor.inventory.txt", "inventory"), bench("auditor", `AUDITOR_SET role=${AUDITOR} `)] },
  { nn: "10", name: "look-snapshot", acts: [chain(["snapshot"], { keep: "look.snapshot.txt" })] },
  {
    nn: "11",
    name: "look-outside",
    acts: [
      chain(["outside", "--before", inTheRun("clean.fresh.inventory.txt")], { keep: "look.outside.txt" }),
      chain(["outside", "--before", inTheRun("before-auditor.inventory.txt")], { keep: "look.outside-since.txt" }),
    ],
  },
  {
    nn: "12",
    name: "look-separation",
    acts: [
      chain(["separation"], { keep: "look.separation.txt" }),
      { own: "look", looks: { snapshot: "look.snapshot.txt", outside: "look.outside.txt", separation: "look.separation.txt", outsideSince: "look.outside-since.txt" } },
    ],
  },
  { nn: "13", name: "look-rows", acts: [rowsKept("clean.rows.txt")] },
  { nn: "14", name: "clean-down", acts: [DOWN, STATUS] },
  { nn: "15", name: "upgrade-from", acts: [{ own: "from" }] },
  { nn: "16", name: "upgrade-up", acts: [UP] },
  { nn: "17", name: "upgrade-inventory", acts: [inventory("upgrade.fresh.inventory.txt", "fresh-inventory")] },
  { nn: "18", name: "upgrade-chain-at-from", acts: [chain(["up", "--root", inTheRun("from")], { says: "CHAIN_GREEN " })] },
  {
    nn: "19",
    name: "upgrade-rows-given",
    acts: [
      chain(["rows"], { keep: "at-from.rows.txt", reading: "rows-text" }),
      { own: "giving" },
      chain(["rows"], { keep: "before.rows.txt", reading: "rows-text" }),
      { own: "seen-given", before: "at-from.rows.txt", after: "before.rows.txt" },
    ],
  },
  { nn: "20", name: "upgrade-chain", acts: [chain(["up"], { says: "CHAIN_GREEN " })] },
  { nn: "21", name: "upgrade-snapshot", acts: [SNAPSHOT_CHECKED] },
  { nn: "22", name: "upgrade-rows-kept", acts: [rowsKept("before.rows.txt")] },
  { nn: "23", name: "upgrade-outside", acts: [outsideChecked("upgrade.fresh.inventory.txt")] },
  { nn: "24", name: "upgrade-separation", acts: [SEPARATION_CHECKED] },
  { nn: "25", name: "upgrade-down", acts: [DOWN, STATUS] },
  { nn: "26", name: "battery", acts: [{ of: "vitest", words: THE_BATTERYS_WORDS, timeoutMs: BOUND.battery }] },
  // §9.1 item 1: the locks judge the revision the opening read, never what HEAD names when they start.
  { nn: "27", name: "locks", acts: [{ of: "lock", words: ["verify", "--all", "--rev", { the: "revision" }], timeoutMs: BOUND.locks, says: "LOCKS_GREEN " }] },
];

export type Mode = "whole" | "proof";

/** The steps a mode runs: the whole, or `--only proof` — steps 02 to 25, the real chain's proof alone (§8.2). */
export const stepsOf = (mode: Mode): readonly Step[] => (mode === "whole" ? STEPS : STEPS.filter((step) => step.nn >= "02" && step.nn <= "25"));
