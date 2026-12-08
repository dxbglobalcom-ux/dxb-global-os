import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, runTheCommand } from "./fixtures/the-run.ts";
import type { Mode } from "./fixtures/the-steps.ts";
import { ROWS_SQL, aThrowaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, at, theModels, type Script } from "./fixtures/the-world.ts";

// Piece 14's SPEC §6.4 item 2 (Sol A3), in a made World: the rows are given to the instance this run made. Step 19's
// giving is one input to psql — first a guard that asks the server, in the giving's own session, which cluster it is
// (`system_identifier` of `pg_catalog.pg_control_system()`, as the bench reads it) and ends the session with an error,
// ON_ERROR_STOP on, when that is not the sysid this run's upgrade-up (step 16) answered; then rows.sql's bytes, unchanged
// (the-upgrade.test.ts holds that input, written out). Refused by the guard: `said=another-cluster`, nothing given. The
// sysid is the one step 16 answered — never step 02's, never the bench's list file's; absent from its answer, or not
// digits alone, the guard cannot be written: `said=no-sysid`, and psql is never started. The made psql answers the
// guard as the server answered it on a real instance (fixtures/the-docker.ts; piece-14/evidence/14fix-C-guard.out); the
// real one is the-guard-on-a-real-instance.test.ts's.

afterAll(() => removeTheRepositories());

/** A guard carrying `sysid`, written out: what psql must be fed first (the-upgrade.test.ts writes out the one of a green run). */
const THE_GUARD_CARRYING_7700000000000000099 =
  "do $guard$\n" +
  "begin\n" +
  "  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '7700000000000000099' then\n" +
  "    raise exception 'the rows refused: this cluster is not the instance the upgrade-up of this run made';\n" +
  "  end if;\n" +
  "end\n" +
  "$guard$;\n";
const THE_GUARD_CARRYING_7700000000000000002 =
  "do $guard$\n" +
  "begin\n" +
  "  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '7700000000000000002' then\n" +
  "    raise exception 'the rows refused: this cluster is not the instance the upgrade-up of this run made';\n" +
  "  end if;\n" +
  "end\n" +
  "$guard$;\n";

/** Step `nn`'s up answered as the model answers it — the instance made, the model's state moved on — its last line then said as `line`. */
const anUpSaying = (nn: string, line: string): Script => at(nn, 1, (call, model) => ({ ...theModels(call, model), stdout: `${line}\n` }));

const MODES: ["whole" | "proof"][] = [["whole"], ["proof"]];

describe("piece 14 — the guard before the rows (SPEC §6.4 item 2)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  it.each(MODES)("%s: step 16's up answering a sysid that is not its instance's — 7700000000000000099 — psql is fed the guard carrying it, then the rows; the server answers another cluster, psql stops at the guard → BENCH_RED step=upgrade-rows-given said=another-cluster; nothing given, the second rows not started", async (mode: Mode) => {
    const repository = aThrowaway();
    const script = anUpSaying("16", "INSTANCE_UP sysid=7700000000000000099 db=127.0.0.1:54522 seconds=1.5");
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script }));
    expectRedAt(outcome, "19", 1, "another-cluster");
    const { givings, rowsGiven } = outcome.made.model;
    expect(givings.map((giving) => giving.input?.toString("utf8")), "one input: the guard carrying what step 16 answered, then the rows").toEqual([`${THE_GUARD_CARRYING_7700000000000000099}${ROWS_SQL}`]);
    expect(rowsGiven, "nothing given").toBe(false);
  });

  it.each(MODES)("%s: the instance replaced under the run once step 16 answered — another made beside it while step 18 ran: the guard carries the sysid step 16 answered, 7700000000000000002, the server is 7700000000000000003 → BENCH_RED step=upgrade-rows-given said=another-cluster; nothing given", async (mode: Mode) => {
    const repository = aThrowaway();
    const replaced: Script = at("18", 1, (call, model) => {
      const answer = theModels(call, model);
      model.made += 1;
      return answer;
    });
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script: replaced }));
    expectRedAt(outcome, "19", 1, "another-cluster");
    expect(outcome.made.model.givings.map((giving) => giving.input?.toString("utf8"))).toEqual([`${THE_GUARD_CARRYING_7700000000000000002}${ROWS_SQL}`]);
    expect(outcome.made.model.rowsGiven, "nothing given").toBe(false);
  });

  it("the sysid is step 16's alone: step 02's up answering another — 7700000000000000099 — changes nothing at step 19: the guard carries 7700000000000000002, the rows are given, green", async () => {
    const repository = aThrowaway();
    const script = anUpSaying("02", "INSTANCE_UP sysid=7700000000000000099 db=127.0.0.1:54522 seconds=1.5");
    const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof", script }));
    expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3`, pinned: { "02": "INSTANCE_UP sysid=7700000000000000099 db=127.0.0.1:54522 seconds=1.5" } });
    expect(outcome.made.model.givings.map((giving) => giving.input?.toString("utf8"))).toEqual([`${THE_GUARD_CARRYING_7700000000000000002}${ROWS_SQL}`]);
  });

  describe("step 16's answer without a sysid of digits alone: the guard cannot be written, psql is never started → BENCH_RED step=upgrade-rows-given said=no-sysid", () => {
    const LINES: [string, string][] = [
      ["no sysid word", "INSTANCE_UP db=127.0.0.1:54522 seconds=1.5"],
      ["an empty sysid", "INSTANCE_UP sysid= db=127.0.0.1:54522 seconds=1.5"],
      ["a letter among the digits", "INSTANCE_UP sysid=77000000000000000x2 db=127.0.0.1:54522 seconds=1.5"],
      ["a sign before the digits", "INSTANCE_UP sysid=-7700000000000000002 db=127.0.0.1:54522 seconds=1.5"],
      ["a quote and a comment after the digits", "INSTANCE_UP sysid=7700000000000000002';-- db=127.0.0.1:54522 seconds=1.5"],
      ["digits of another script (full-width)", "INSTANCE_UP sysid=７７００００００００００００００００２ db=127.0.0.1:54522 seconds=1.5"],
    ];
    for (const [mode] of MODES) {
      it.each(LINES)(`${mode}: %s — "%s"`, async (_what, line) => {
        const repository = aThrowaway();
        const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script: anUpSaying("16", line) }));
        expectRedAt(outcome, "19", 1, "no-sysid");
        expect(outcome.made.calls.filter((call) => call.kind === "docker"), "no docker started at step 19: nothing asked, nothing given").toEqual([]);
        expect(outcome.made.model.givings).toEqual([]);
      });
    }
  });
});
