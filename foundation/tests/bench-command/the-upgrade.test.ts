import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { git, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { filesUnder } from "./fixtures/the-model.ts";
import { expectExported, isARowsText } from "./fixtures/the-package.ts";
import { expectGreen, expectRedAt, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { BOUND } from "./fixtures/the-steps.ts";
import { CLEAN_ROWS, CLEAN_ROWS_SPELLED_OTHERWISE, GIVEN_ROWS } from "./fixtures/the-texts.ts";
import { AN_UNKNOWN_ID, FROM_CHAIN, ROWS_SQL, aThrowaway, put, removeFromTheTree, type Made } from "./fixtures/the-throwaway.ts";
import { aGivingThatChangesNothing, theChainAt } from "./fixtures/the-ways.ts";
import { aMadeWorld, answering, at, notEnding, printing, together, type Script } from "./fixtures/the-world.ts";
import type { Model } from "./fixtures/the-model.ts";

// Piece 13's SPEC §8.4 steps 15–19 and §8.7 A.6, as §9.1 items 4 and 13 change them, in a made World: the upgrade's
// rules. from.txt must be a full commit id and a newline, a commit git knows as that very id, an ancestor of HEAD — else
// red at upgrade-from, each said; the chain at it is written by the package's own chain-at, started as a program at
// git's bound, and `chain up --root` is given the directory it wrote, each file the bytes of the `from` commit; with a
// rows file, its bytes are given to psql inside the container first inspected to be the bench's database container, as
// supabase_admin, ON_ERROR_STOP on — after the guard, in the same input (piece 14's SPEC §6.4 item 2, whose refusals
// are the-guard-before-the-rows.test.ts's) — and each rows answer must be a rows' text by the chain's own strict reader, the
// rows seen given by a difference in what the two answers hold, not in their bytes; without one, `rows=none`, and steps
// 20–24 still run.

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

/** The step-19 rows answers (k 1 and 2) printed as given — the giving as the model does it. */
const theRowsAnswering = (first: string, second: string): Script => together(at("19", 1, () => printing(first)), at("19", 2, () => printing(second)));

/**
 * The guard psql must be fed first (piece 14's SPEC §6.4 item 2), written out: it carries the sysid this run's
 * upgrade-up answered — the made bench's second instance, step 16's, never step 02's 7700000000000000001.
 */
const THE_GUARD_OF_THE_SECOND_INSTANCE =
  "do $guard$\n" +
  "begin\n" +
  "  if (select system_identifier::pg_catalog.text from pg_catalog.pg_control_system()) is distinct from '7700000000000000002' then\n" +
  "    raise exception 'the rows refused: this cluster is not the instance the upgrade-up of this run made';\n" +
  "  end if;\n" +
  "end\n" +
  "$guard$;\n";

describe("piece 13d — the upgrade's rules (SPEC §8.4 steps 15–19, §8.7 A.6, §9.1 items 4, 13)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  describe("from.txt", () => {
    it.each(MALFORMED)("from.txt holding %s → BENCH_RED step=upgrade-from said=from-malformed, exit 1", async (_what, fromTxt) => {
      const { outcome } = await theRun({ fromTxt });
      expectRedAt(outcome, "15", 0, "from-malformed");
    });

    it("no from.txt at all → BENCH_RED step=upgrade-from said=from-missing", async () => {
      const { outcome } = await theRun({ fromTxt: null });
      expectRedAt(outcome, "15", 0, "from-missing");
    });

    it("from.txt naming a commit git knows that is no ancestor of HEAD (a commit beside its history) → BENCH_RED step=upgrade-from said=from-not-an-ancestor", async () => {
      const { outcome } = await theRun({ fromTxt: ({ beside }) => `${beside}\n` });
      expectRedAt(outcome, "15", 0, "from-not-an-ancestor");
    });

    it("from.txt naming a revision git does not know (a full id no object carries) → BENCH_RED step=upgrade-from said=from-unknown", async () => {
      const { outcome } = await theRun({ fromTxt: () => `${AN_UNKNOWN_ID}\n` });
      expectRedAt(outcome, "15", 0, "from-unknown");
    });

    it("§9.1 item 4: from.txt naming an annotated tag's own id, the tag on the first commit — git peels it to a commit whose id is not the one named → BENCH_RED step=upgrade-from said=from-not-a-commit; chain-at not started", async () => {
      const repository = aThrowaway();
      git(repository.repo, "tag", "-a", "the-from", "-m", "a tag object on the first commit", repository.from);
      const tag = git(repository.repo, "rev-parse", "the-from");
      expect(tag).not.toBe(repository.from);
      put(repository.repo, "foundation/tests/upgrade/real/from.txt", `${tag}\n`);
      git(repository.repo, "add", "-A");
      git(repository.repo, "commit", "-q", "-m", "from.txt naming the tag object");
      const head = git(repository.repo, "rev-parse", "HEAD");
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole" }));
      expect(outcome.said[1]).toBe(`BENCH_REV rev=${head} tree=clean`);
      expectRedAt(outcome, "15", 0, "from-not-a-commit");
      expect(outcome.made.calls.filter((call) => call.kind === "chain-at"), "chain-at not started").toEqual([]);
    });

    it("from.txt naming a tree's full id (the first commit's tree): git knows no commit by it → BENCH_RED step=upgrade-from said=from-unknown", async () => {
      const repository = aThrowaway();
      const tree = git(repository.repo, "rev-parse", `${repository.from}^{tree}`);
      put(repository.repo, "foundation/tests/upgrade/real/from.txt", `${tree}\n`);
      git(repository.repo, "add", "-A");
      git(repository.repo, "commit", "-q", "-m", "from.txt naming a tree");
      const outcome = await runTheCommand(aMadeWorld({ repository: repository.repo, mode: "whole" }));
      expectRedAt(outcome, "15", 0, "from-unknown");
    });

    it("git's merge-base not ending → BENCH_RED step=upgrade-from said=did-not-end; chain-at not started", async () => {
      const { outcome } = await theRun({}, { script: (call) => (call.kind === "git" && call.called.args.includes("merge-base") ? notEnding() : undefined) });
      expectRedAt(outcome, "15", 0, "did-not-end");
      expect(outcome.made.calls.filter((call) => call.kind === "chain-at")).toEqual([]);
    });

    it("chain-at refusing (CHAIN_AT_REFUSED not-a-file, exit 2) → BENCH_RED step=upgrade-from said=CHAIN_AT_REFUSED not-a-file", async () => {
      const { outcome } = await theRun({}, { script: theChainAt(() => answering(["CHAIN_AT_REFUSED not-a-file"], 2)) });
      expectRedAt(outcome, "15", 0, "CHAIN_AT_REFUSED not-a-file");
    });

    it("green: said from=<id> files=<n>; chain-at started once at git's bound, its output kept among step 15's programs; chain up --root given the directory it wrote under <run>/from, each file the bytes of the from commit — not HEAD's", async () => {
      const { outcome, from, head } = await theRun({});
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3` });
      const atFrom = Object.fromEntries(Object.entries(FROM_CHAIN).map(([path, text]) => [path, Buffer.from(text)]));
      const root = outcome.made.calls.find((call) => call.judged && call.words[0] === "up" && call.words[1] === "--root");
      expect(root?.words[2]).toBe(join(outcome.at.run, "from"));
      expect(root?.rootFiles).toEqual(atFrom);
      const chainAt = outcome.made.calls.filter((call) => call.kind === "chain-at");
      expect(chainAt.map((call) => [call.nn, call.called.timeoutMs, call.ran?.stdout])).toEqual([["15", BOUND.git, "CHAIN_AT files=3\n"]]);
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
    it("§9.1 item 13: the chain exports its own strict reader of a rows' text — isARowsText: the clean rows and the rows spelled otherwise are rows' texts; lines out of the order of their bytes, a missing final newline, an empty line, a row that is no JSON object, an inventory's first line are not", () => {
      expectExported(["isARowsText"]);
      const read = isARowsText();
      const reversed = ["rows-format 1", ...CLEAN_ROWS.split("\n").slice(1, -1).reverse()].map((line) => `${line}\n`).join("");
      expect([read(CLEAN_ROWS), read(CLEAN_ROWS_SPELLED_OTHERWISE), read(GIVEN_ROWS), read("rows-format 1\n")]).toEqual([true, true, true, true]);
      expect([read(reversed), read(CLEAN_ROWS.slice(0, -1)), read(CLEAN_ROWS.replace("\nrow os.liveness", "\n\nrow os.liveness")), read("rows-format 1\nrow os.liveness [1]\n"), read("inventory-format 1\n")]).toEqual([false, false, false, false, false]);
    });

    // Piece 14's §6.4 item 2 rewrote this case: psql's one input is the guard carrying step 16's sysid, then the bytes.
    it.each<["whole" | "proof"]>([["whole"], ["proof"]])("%s: with a rows file — one input to psql: first the guard carrying the sysid step 16 answered, 7700000000000000002, then the file's bytes unchanged — inside the bench's database container, inspected first by its own id, as supabase_admin, ON_ERROR_STOP on, read from stdin, within 60 s; the rows seen given; green", async (mode) => {
      const { outcome, from, head } = await theRun({}, { mode });
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3` });
      const { givings } = outcome.made.model;
      expect(givings.length, "psql started once").toBe(1);
      const [giving] = givings;
      expect({ name: giving?.container?.name, project: giving?.container?.project }).toEqual({ name: "supabase_db_DxB_Foundation", project: "DxB_Foundation" });
      expect({ user: giving?.user, onErrorStop: giving?.onErrorStop, interactive: giving?.interactive, readsStdin: giving?.readsStdin }).toEqual({ user: "supabase_admin", onErrorStop: true, interactive: true, readsStdin: true });
      expect(giving?.input?.toString("utf8"), "psql fed the guard first, then the rows file").toBe(`${THE_GUARD_OF_THE_SECOND_INSTANCE}${ROWS_SQL}`);
      expect(giving?.input?.subarray(Buffer.byteLength(THE_GUARD_OF_THE_SECOND_INSTANCE)).equals(Buffer.from(ROWS_SQL)), "after the guard, the rows file's bytes exactly").toBe(true);
      const calls = outcome.made.calls;
      const exec = calls.find((call) => call.kind === "docker" && call.words.includes("psql"));
      expect(exec?.called.timeoutMs).toBe(BOUND.giving);
      // §9.1 item 15: "looked at first" is held by the inspect itself — of the very container the exec names, by its full id.
      const container = giving?.container?.id ?? "";
      expect(exec?.words.slice(0, 3)).toEqual(["exec", "-i", container]);
      const inspect = calls.find((call) => call.kind === "docker" && call.words[0] === "inspect" && call.words.at(-1) === container);
      expect(inspect, "docker inspect of the container psql is started in").toBeDefined();
      expect(inspect?.started ?? Number.POSITIVE_INFINITY, "the inspect before the exec").toBeLessThan(exec?.started ?? 0);
      expect(inspect?.ran?.code, "the inspect answered").toBe(0);
      const rowsTexts = calls.filter((call) => call.judged && call.nn === "19").map((call) => call.ran?.stdout);
      expect(rowsTexts).toEqual([CLEAN_ROWS, GIVEN_ROWS]);
    });

    it("a giving that changes nothing (psql answering done, exit 0) → BENCH_RED step=upgrade-rows-given said=rows-not-seen-given", async () => {
      const { outcome } = await theRun({}, { script: aGivingThatChangesNothing });
      expectRedAt(outcome, "19", 2, "rows-not-seen-given");
    });

    it("§9.1 item 13: a giving after which the rows read the same in what they hold, spelled otherwise (every row's keys in another order, the lines sorted again) → BENCH_RED step=upgrade-rows-given said=rows-not-seen-given", async () => {
      const { outcome } = await theRun({}, { script: theRowsAnswering(CLEAN_ROWS, CLEAN_ROWS_SPELLED_OTHERWISE) });
      expectRedAt(outcome, "19", 2, "rows-not-seen-given");
    });

    it("§9.1 item 13: a second answer that holds other rows, read by the strict reader, is seen given — green", async () => {
      const { outcome, from, head } = await theRun({}, { script: theRowsAnswering(CLEAN_ROWS_SPELLED_OTHERWISE, GIVEN_ROWS) });
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3` });
    });

    it.each<[string, string, number]>([
      ["the first answer garbage (§8.9 item 7)", "rows-format 1\nnot a row\n", 1],
      ["the first answer's lines out of the order of their bytes (§9.1 item 13: the strict reader)", ["rows-format 1", ...CLEAN_ROWS.split("\n").slice(1, -1).reverse()].map((line) => `${line}\n`).join(""), 1],
      ["the first answer without its final newline", CLEAN_ROWS.slice(0, -1), 1],
      ["the second answer's lines out of the order of their bytes", ["rows-format 1", ...GIVEN_ROWS.split("\n").slice(1, -1).reverse()].map((line) => `${line}\n`).join(""), 2],
      ["the second answer an inventory's first line alone", "inventory-format 1\n", 2],
    ])("%s, exit 0 → BENCH_RED step=upgrade-rows-given said=no-rows-text", async (_what, text, k) => {
      const { outcome } = await theRun({}, { script: at("19", k, () => printing(text)) });
      expectRedAt(outcome, "19", k, "no-rows-text");
      if (k === 1) expect(outcome.made.model.givings, "nothing given after a first answer that is no rows' text").toEqual([]);
    });

    it("a refused giving (psql stopping at the first error, exit 3) → BENCH_RED step=upgrade-rows-given; the second rows is not started", async () => {
      const refused: Script = (call) => (call.kind === "docker" && call.words.includes("psql") ? answering([], 3, 'psql:<stdin>:1: ERROR:  relation "os.liveness" does not exist\n') : undefined);
      const { outcome } = await theRun({}, { script: refused });
      expectRedAt(outcome, "19", 1, "exit=3");
    });

    it("without a rows file: said rows=none, no psql started, both rows texts kept, and steps 20–24 still run — green", async () => {
      const { outcome, from, head } = await theRun({ rows: false });
      expectGreen(outcome, { rev: head, fromSaid: `from=${from} files=3`, pinned: { "19": "rows=none" } });
      expect(outcome.made.calls.filter((call) => call.kind === "docker" && call.words.includes("psql"))).toEqual([]);
      expect(outcome.made.model.givings).toEqual([]);
    });

    it("the container named as the bench's database but labelled another project's: nothing is started in it → BENCH_RED step=upgrade-rows-given said=no-database-container", async () => {
      const { outcome } = await theRun({}, { model: { database: { name: "supabase_db_DxB_Foundation", project: "Another_Project" } } });
      expectRedAt(outcome, "19", 1, "no-database-container");
      expect(outcome.made.model.givings, "psql started in no container").toEqual([]);
    });

    it("the container labelled the bench's project but named otherwise: nothing is started in it → BENCH_RED step=upgrade-rows-given said=no-database-container", async () => {
      const { outcome } = await theRun({}, { model: { database: { name: "supabase_db_Another", project: "DxB_Foundation" } } });
      expectRedAt(outcome, "19", 1, "no-database-container");
      expect(outcome.made.model.givings, "psql started in no container").toEqual([]);
    });

    it("§9.1 item 15: the inspect answering another container's id for the one listed → nothing is started in it → BENCH_RED step=upgrade-rows-given said=no-database-container", async () => {
      const anotherId = "f".repeat(64);
      const lying: Script = (call) => (call.kind === "docker" && call.words[0] === "inspect" ? answering([`${anotherId} /supabase_db_DxB_Foundation DxB_Foundation`], 0) : undefined);
      const { outcome } = await theRun({}, { script: lying });
      expectRedAt(outcome, "19", 1, "no-database-container");
      expect(outcome.made.model.givings).toEqual([]);
    });
  });
});
