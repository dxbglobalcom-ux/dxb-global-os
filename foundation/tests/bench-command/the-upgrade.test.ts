import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { filesUnder } from "./fixtures/the-model.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { BOUND } from "./fixtures/the-steps.ts";
import { AN_UNKNOWN_ID, FROM_CHAIN, ROWS_SQL, aThrowaway, put, removeFromTheTree, type Made } from "./fixtures/the-throwaway.ts";
import { aGivingThatChangesNothing } from "./fixtures/the-ways.ts";
import { aMadeWorld, answering, type Script } from "./fixtures/the-world.ts";
import type { Model } from "./fixtures/the-model.ts";

// Piece 13's SPEC §8.4 steps 15–19 and §8.7 A.6, in a made World: the upgrade's rules. from.txt must be a full commit
// id and a newline, an ancestor of HEAD, a revision git knows — else red at upgrade-from, each said; `chain up --root`
// is given the directory chainAt wrote, each file the bytes of the `from` commit; with a rows file, its bytes are given
// to psql inside the container first seen to be the bench's database container, as supabase_admin, ON_ERROR_STOP on,
// and the rows must be seen given by their effect; without one, `rows=none`, and steps 20–24 still run.

afterAll(() => removeTheRepositories());

async function theRun(made: Made, { mode = "whole", script, model }: { mode?: "whole" | "proof"; script?: Script; model?: Partial<Model> } = {}): Promise<{ outcome: Outcome; from: string; head: string }> {
  const repository = aThrowaway(made);
  const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode, script, model }));
  return { outcome, from: repository.from, head: repository.head };
}

const MALFORMED: [string, Made["fromTxt"]][] = [
  ["its first 12 digits", ({ from }) => `${from.slice(0, 12)}\n`],
  ["the full id without its newline", ({ from }) => from],
  ["the full id and a carriage return before its newline", ({ from }) => `${from}\r\n`],
  ["the full id and a space before its newline", ({ from }) => `${from} \n`],
  ["the full id and an empty line after it", ({ from }) => `${from}\n\n`],
  ["the full id twice, on two lines", ({ from }) => `${from}\n${from}\n`],
  ["a branch's name", () => "main\n"],
  ["HEAD", () => "HEAD\n"],
  ["nothing", () => ""],
];

describe("piece 13d — the upgrade's rules (SPEC §8.4 steps 15–19, §8.7 A.6)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  describe("from.txt", () => {
    it.each(MALFORMED)("from.txt holding %s → BENCH_RED step=upgrade-from said=from-malformed, exit 1", async (_what, fromTxt) => {
      const { outcome } = await theRun({ fromTxt });
      expectRedAt(outcome, "15", 0, "from-malformed");
    });

    it("no from.txt at all → BENCH_RED step=upgrade-from (what it says is not pinned: §8.7 names no word for it)", async () => {
      const { outcome } = await theRun({ fromTxt: null });
      expectRedAt(outcome, "15", 0);
    });

    it("from.txt naming a commit git knows that is no ancestor of HEAD (a commit beside its history) → BENCH_RED step=upgrade-from said=from-not-an-ancestor", async () => {
      const { outcome } = await theRun({ fromTxt: ({ beside }) => `${beside}\n` });
      expectRedAt(outcome, "15", 0, "from-not-an-ancestor");
    });

    it("from.txt naming a revision git does not know (a full id no object carries) → BENCH_RED step=upgrade-from said=from-unknown", async () => {
      const { outcome } = await theRun({ fromTxt: () => `${AN_UNKNOWN_ID}\n` });
      expectRedAt(outcome, "15", 0, "from-unknown");
    });

    it("green: said from=<id> files=<n>; chain up --root given the directory chainAt wrote under <run>/from, each file the bytes of the from commit — not HEAD's", async () => {
      const { outcome, from, head } = await theRun({});
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3` });
      const atFrom = Object.fromEntries(Object.entries(FROM_CHAIN).map(([path, text]) => [path, Buffer.from(text)]));
      const root = outcome.made.calls.find((call) => call.judged && call.words[0] === "up" && call.words[1] === "--root");
      expect(root?.words[2]).toBe(join(outcome.at.run, "from"));
      expect(root?.rootFiles).toEqual(atFrom);
    });

    it("--only proof on a working tree whose chain differs from every commit (a file of db/ changed, one removed, one untracked): the chain at from is still the from commit's, bytes and all", async () => {
      const repository = aThrowaway();
      put(repository.repo, "db/functions/f.sql", "select 'the working tree';\n");
      removeFromTheTree(repository.repo, "db/schema/0001-first.sql");
      put(repository.repo, "db/schema/0003-untracked.sql", "select 3;\n");
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "proof" }));
      expectGreen(outcome, { rev: repository.head, tree: "differs", fromSaid: `from=${repository.from} files=3` });
      const atFrom = Object.fromEntries(Object.entries(FROM_CHAIN).map(([path, text]) => [path, Buffer.from(text)]));
      expect(outcome.made.calls.find((call) => call.judged && call.words[1] === "--root")?.rootFiles).toEqual(atFrom);
      expect(filesUnder(join(outcome.at.run, "from"))).toEqual(atFrom);
    });
  });

  describe("the rows given", () => {
    it("with a rows file: its bytes given once, to psql inside the bench's database container — first seen to be it — as supabase_admin, ON_ERROR_STOP on, read from stdin, within 60 s; the rows seen given; green", async () => {
      const { outcome, from, head } = await theRun({});
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3` });
      const { givings } = outcome.made.model;
      expect(givings.length, "psql started once").toBe(1);
      const [giving] = givings;
      expect({ name: giving?.container?.name, project: giving?.container?.project }).toEqual({ name: "supabase_db_DxB_Foundation", project: "DxB_Foundation" });
      expect({ user: giving?.user, onErrorStop: giving?.onErrorStop, interactive: giving?.interactive, readsStdin: giving?.readsStdin }).toEqual({ user: "supabase_admin", onErrorStop: true, interactive: true, readsStdin: true });
      expect(giving?.input?.equals(Buffer.from(ROWS_SQL)), "psql fed the rows file's bytes").toBe(true);
      const calls = outcome.made.calls;
      const exec = calls.find((call) => call.kind === "docker" && call.words.includes("psql"));
      expect(exec?.called.timeoutMs).toBe(BOUND.giving);
      expect(calls.filter((call) => call.kind === "docker" && call.started < (exec?.started ?? 0) && !call.words.includes("psql")).length, "a container looked at before psql is started in it").toBeGreaterThan(0);
      const rowsTexts = calls.filter((call) => call.judged && call.nn === "19").map((call) => call.ran?.stdout);
      expect(rowsTexts.length).toBe(2);
      expect(rowsTexts[0] === rowsTexts[1], "the second rows text differs from the first").toBe(false);
    });

    it("a giving that changes nothing (psql answering done, exit 0) → BENCH_RED step=upgrade-rows-given said=rows-not-seen-given", async () => {
      const { outcome } = await theRun({}, { script: aGivingThatChangesNothing });
      expectRedAt(outcome, "19", 2, "rows-not-seen-given");
    });

    it("a refused giving (psql stopping at the first error, exit 3) → BENCH_RED step=upgrade-rows-given; the second rows is not started", async () => {
      const refused: Script = (call) => (call.kind === "docker" && call.words.includes("psql") ? answering([], 3, 'psql:<stdin>:1: ERROR:  relation "os.liveness" does not exist\n') : undefined);
      const { outcome } = await theRun({}, { script: refused });
      expectRedAt(outcome, "19", 1);
    });

    it("without a rows file: said rows=none, no psql started, both rows texts kept, and steps 20–24 still run — green", async () => {
      const { outcome, from, head } = await theRun({ rows: false });
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3`, pinned: { "19": "rows=none" } });
      expect(outcome.made.calls.filter((call) => call.kind === "docker" && call.words.includes("psql"))).toEqual([]);
      expect(outcome.made.model.givings).toEqual([]);
    });

    it("the container named as the bench's database but labelled another project's: nothing is started in it → BENCH_RED step=upgrade-rows-given", async () => {
      const { outcome } = await theRun({}, { model: { database: { name: "supabase_db_DxB_Foundation", project: "Another_Project" } } });
      expectRedAt(outcome, "19", 1);
      expect(outcome.made.model.givings, "psql started in no container").toEqual([]);
    });

    it("the container labelled the bench's project but named otherwise: nothing is started in it → BENCH_RED step=upgrade-rows-given", async () => {
      const { outcome } = await theRun({}, { model: { database: { name: "supabase_db_Another", project: "DxB_Foundation" } } });
      expectRedAt(outcome, "19", 1);
      expect(outcome.made.model.givings, "psql started in no container").toEqual([]);
    });
  });
});
