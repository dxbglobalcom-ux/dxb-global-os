import { afterAll, describe, expect, it } from "vitest";
import { PROVED_GONE_MS, command, removeTheInstanceAndProveItGone, tail } from "../bench/fixtures/real-bench.ts";
import { DESTROY_MS } from "../roles/fixtures/the-run.ts";
import { aTemporaryDirectory, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { THE_CANDIDATE, aThrowawayOfTheCandidate, type CandidatesThrowaway } from "./fixtures/the-candidates-repository.ts";
import { expectExported, startClosed, theBenchCommand, theWitness, type World } from "./fixtures/the-package.ts";
import { withLineReplaced } from "./fixtures/the-texts.ts";

// Piece 13's SPEC §8.7 B.4 and B.2, on a real instance, in this order: the command never removes an instance it did
// not make — one standing before the call is refused, `instance-stands`, and still stands after it (then removed here,
// proved gone) — and a failed run leaves no instance: a committed snapshot with one line changed is red at
// clean-snapshot, and `status` after it says INSTANCE_ABSENT. One instance each: about 100 s together. The module ends
// by 13b's helper.

afterAll(async () => {
  try {
    await removeTheInstanceAndProveItGone(DESTROY_MS);
  } finally {
    removeTheRepositories();
  }
}, DESTROY_MS + PROVED_GONE_MS);

/** The proof in the case's own process, with the package's starter and witness, on `repository`. */
async function theProof(repository: CandidatesThrowaway): Promise<{ line: string; exit: number; said: string[] }> {
  const run = theBenchCommand();
  const start = startClosed();
  const witness = theWitness();
  const said: string[] = [];
  const world: World = {
    programs: THE_CANDIDATE,
    repository: repository.repo,
    runs: aTemporaryDirectory("dxb-foundation-bench-command-runs-"),
    start: start(THE_CANDIDATE),
    witness: (logFile) => witness(logFile),
    say: (line) => said.push(line),
  };
  return { ...(await run(world, "proof")), said };
}

/** The one line of the committed snapshot the second case changes: the database's connection limit. */
const THE_LINE = "database postgres owner postgres encoding UTF8 collate en_US.UTF-8 ctype en_US.UTF-8 connlimit -1";

describe("piece 13d — a refused proof and a failed one, on a real instance (SPEC §8.7 B.4, B.2)", () => {
  it("the names this file uses are exported: theBenchCommand, startClosed, theWitness", () => {
    expectExported(["theBenchCommand", "startClosed", "theWitness"]);
  });

  it("B.4 an instance standing before the call → BENCH_REFUSED instance-stands, exit 2, and the same instance still stands; then it is removed and proved gone", { timeout: 200_000 }, async () => {
    theBenchCommand();
    startClosed();
    theWitness();
    const up = await command("up", 150_000);
    expect(up.lastLine, tail(up.output)).toMatch(/^INSTANCE_UP sysid=\d+ /);
    const sysid = /sysid=(\d+)/.exec(up.lastLine)?.[1];
    try {
      const refused = await theProof(aThrowawayOfTheCandidate());
      expect({ line: refused.line, exit: refused.exit }, refused.said.join("\n")).toEqual({ line: "BENCH_REFUSED instance-stands", exit: 2 });
      expect(refused.said.filter((line) => /^BENCH_(STEP|INSTANCE) /.test(line))).toEqual([]);
      const status = await command("status", 30_000);
      expect({ line: status.lastLine, code: status.code }, tail(status.output)).toEqual({ line: `INSTANCE_STANDING sysid=${sysid}`, code: 0 });
    } finally {
      await removeTheInstanceAndProveItGone(DESTROY_MS);
    }
  });

  it("B.2 a failed run leaves no instance: one line of the repository's committed snapshot changed → BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1, exit 1; the instance removed, proved; status INSTANCE_ABSENT", { timeout: 200_000 }, async () => {
    theBenchCommand();
    const before = await command("status", 30_000);
    expect(before.lastLine, `the bench is free before the proof: ${tail(before.output)}`).toBe("INSTANCE_ABSENT");
    const repository = aThrowawayOfTheCandidate({ snapshot: (text) => withLineReplaced(text, THE_LINE, THE_LINE.replace("connlimit -1", "connlimit 5")) });
    const failed = await theProof(repository);
    const lines = failed.said.join("\n");
    expect({ line: failed.line, exit: failed.exit }, lines).toEqual({ line: "BENCH_RED step=clean-snapshot said=SNAPSHOT_RED expected_only=1 database_only=1", exit: 1 });
    expect(failed.said.at(-2), lines).toBe("BENCH_INSTANCE removed=INSTANCE_DOWN status=INSTANCE_ABSENT");
    const status = await command("status", 30_000);
    expect({ line: status.lastLine, code: status.code }, tail(status.output)).toEqual({ line: "INSTANCE_ABSENT", code: 0 });
  });
});
