// §8.4's table (piece 13's SPEC), written once, as data the command runs (`command.ts`): every step's number, its name
// and its acts in order — the judged programs it starts, each with its words, its bound (§8.3), what its last stdout
// line must begin with, the name its text is kept under and what that text must be; and the acts the command does in
// its own process. How a program of the table is named to `start` is `called.ts`'s (§8.7).
import { AUDITOR } from "@dxb-foundation/bench";

/** §8.3's bounds [choice: each at least three times the longest the step was seen to take], in milliseconds. */
export const BOUND = {
  typecheck: 300_000,
  up: 240_000,
  down: 120_000,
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

/** A judged program's word: as it stands, a committed text of the judged repository, or a file of the run's directory — each given as an absolute path. */
export type Word = string | { committed: Which } | { inTheRun: string };

export type Program = {
  /** Whose program: the bench's, the chain's or the lock tool's command, the typecheck or the battery. */
  of: "bench" | "chain" | "lock" | "tsc" | "vitest";
  words: readonly Word[];
  timeoutMs: number;
  /** What its last stdout line must begin with, beside exit 0 (§8.4's "→"); none: exit 0 alone. */
  says?: string;
  /** The name its stdout is kept under in the run's directory. */
  keep?: string;
  /** What its stdout must be besides: an inventory with no line marked `in` (§8.6), or a rows' text (§8.9 item 7). */
  reading?: "fresh-inventory" | "rows-text";
};

/** The acts the command does in its own process: the chain at `from` written into the run's directory (15); the rows given, then seen given by the two texts kept around the giving (19); the last look on the three texts kept (12). */
export type Own =
  | { own: "from"; into: string }
  | { own: "giving" }
  | { own: "seen-given"; before: string; after: string }
  | { own: "look"; looks: Readonly<Record<Which, string>> };

export type Act = Program | Own;
export type Step = { nn: string; name: string; acts: readonly Act[] };

const committed = (which: Which): Word => ({ committed: which });
const inTheRun = (name: string): Word => ({ inTheRun: name });

const bench = (call: "up" | "down" | "status" | "auditor", says: string): Program => ({ of: "bench", words: [call], timeoutMs: BOUND[call], says });

/** `chain up` and each of the chain's texts are bounded alike (§8.3). */
const chain = (words: readonly Word[], how: Pick<Program, "says" | "keep" | "reading">): Program => ({ of: "chain", words, timeoutMs: words[0] === "up" ? BOUND.chainUp : BOUND.text, ...how });

const UP = bench("up", "INSTANCE_UP ");

/** `status`: asked first (§8.2), after each leg's `down`, and as the removal's last word (§8.4). */
export const STATUS = bench("status", "INSTANCE_ABSENT");

/** `down`: a leg's own, which must remove the instance the leg made. */
export const DOWN = bench("down", "INSTANCE_DOWN");

/** What the removal's `down` may answer (§8.4): it removed the instance, or none stood — as after step 25. */
export const REMOVED = ["INSTANCE_DOWN", "INSTANCE_ABSENT"] as const;

const freshInventory = (keep: string): Program => chain(["inventory"], { keep, reading: "fresh-inventory" });
const SNAPSHOT_CHECKED = chain(["snapshot", "--check", committed("snapshot")], { says: "SNAPSHOT_EQUAL " });
const outsideChecked = (inventory: string): Program => chain(["outside", "--before", inTheRun(inventory), "--check", committed("outside")], { says: "OUTSIDE_EQUAL " });
const SEPARATION_CHECKED = chain(["separation", "--check", committed("separation")], { says: "SEPARATION_EQUAL " });
const rowsKept = (before: string): Program => chain(["rows", "--kept", inTheRun(before)], { says: "ROWS_KEPT " });

export const STEPS: readonly Step[] = [
  { nn: "01", name: "typecheck", acts: [{ of: "tsc", words: ["-p", "foundation/tsconfig.json"], timeoutMs: BOUND.typecheck }] },
  { nn: "02", name: "clean-up", acts: [UP] },
  { nn: "03", name: "clean-inventory", acts: [freshInventory("clean.fresh.inventory.txt")] },
  { nn: "04", name: "clean-chain", acts: [chain(["up"], { says: "CHAIN_GREEN " })] },
  { nn: "05", name: "clean-snapshot", acts: [SNAPSHOT_CHECKED] },
  { nn: "06", name: "clean-outside", acts: [outsideChecked("clean.fresh.inventory.txt")] },
  { nn: "07", name: "clean-separation", acts: [SEPARATION_CHECKED] },
  { nn: "08", name: "clean-rows", acts: [chain(["rows"], { keep: "clean.rows.txt" })] },
  { nn: "09", name: "auditor", acts: [bench("auditor", `AUDITOR_SET role=${AUDITOR} `)] },
  { nn: "10", name: "look-snapshot", acts: [chain(["snapshot"], { keep: "look.snapshot.txt" })] },
  { nn: "11", name: "look-outside", acts: [chain(["outside", "--before", inTheRun("clean.fresh.inventory.txt")], { keep: "look.outside.txt" })] },
  {
    nn: "12",
    name: "look-separation",
    acts: [chain(["separation"], { keep: "look.separation.txt" }), { own: "look", looks: { snapshot: "look.snapshot.txt", outside: "look.outside.txt", separation: "look.separation.txt" } }],
  },
  { nn: "13", name: "look-rows", acts: [rowsKept("clean.rows.txt")] },
  { nn: "14", name: "clean-down", acts: [DOWN, STATUS] },
  { nn: "15", name: "upgrade-from", acts: [{ own: "from", into: "from" }] },
  { nn: "16", name: "upgrade-up", acts: [UP] },
  { nn: "17", name: "upgrade-inventory", acts: [freshInventory("upgrade.fresh.inventory.txt")] },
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
  { nn: "26", name: "battery", acts: [{ of: "vitest", words: ["run", "--config", "foundation/tests/vitest.config.ts"], timeoutMs: BOUND.battery }] },
  { nn: "27", name: "locks", acts: [{ of: "lock", words: ["verify", "--all", "--rev", "HEAD"], timeoutMs: BOUND.locks, says: "LOCKS_GREEN " }] },
];

export type Mode = "whole" | "proof";

/** The steps a mode runs: the whole, or `--only proof` — steps 02 to 25, the real chain's proof alone (§8.2). */
export const stepsOf = (mode: Mode): readonly Step[] => (mode === "whole" ? STEPS : STEPS.filter((step) => step.nn >= "02" && step.nn <= "25"));
