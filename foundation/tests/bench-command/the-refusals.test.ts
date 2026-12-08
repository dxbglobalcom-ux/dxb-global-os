import { afterAll, describe, expect, it } from "vitest";
import { git, removeTheRepositories } from "../upgrade/fixtures/a-repository.ts";
import { expectExported } from "./fixtures/the-package.ts";
import { expectGreen, judgedOf, runTheCommand, type Outcome } from "./fixtures/the-run.ts";
import { bench, type Mode } from "./fixtures/the-steps.ts";
import { aThrowaway, anUnbornRepository, noRepository, put, removeFromTheTree, type Throwaway } from "./fixtures/the-throwaway.ts";
import { aMadeWorld, answering, notEnding, type Script } from "./fixtures/the-world.ts";
import type { Model } from "./fixtures/the-model.ts";

// Piece 13's SPEC §8.2 and §8.7 A.8, in a made World: before any step, the command refuses — BENCH_REFUSED <reason>,
// exit 2 — when HEAD cannot be read (no-repository); for the whole, when `git status --porcelain --untracked-files=all
// -- foundation db package.json pnpm-lock.yaml pnpm-workspace.yaml` prints anything (tree-differs) — `--only proof` runs
// on such a tree and says tree=differs; and when `status`, asked first, answers anything but a last line that is
// INSTANCE_ABSENT whole with exit 0 (instance-stands, §9.1 item 12) — and then nothing is started or removed: `down` never.

afterAll(() => removeTheRepositories());

/**
 * A refusal: the verdict and its exit code; BENCH_ON first (fixtures/the-run.ts); BENCH_REV second when HEAD can be read
 * (§8.2's first lines, in their order); no step line and no instance line — nothing was removed; no program of a step
 * started, `down` never.
 */
function expectRefused(outcome: Outcome, reason: string, revision?: { rev: string; tree: "clean" | "differs" }): void {
  expect(outcome.ended).toEqual({ line: `BENCH_REFUSED ${reason}`, exit: 2 });
  if (revision === undefined) expect(outcome.said.filter((line) => line.startsWith("BENCH_REV ")), "no BENCH_REV: HEAD cannot be read").toEqual([]);
  else expect(outcome.said[1]).toBe(`BENCH_REV rev=${revision.rev} tree=${revision.tree}`);
  expect(outcome.said.filter((line) => /^BENCH_(STEP|INSTANCE) /.test(line)), "no step, no removal").toEqual([]);
  const judged = judgedOf(outcome);
  expect(judged.length, "no judged program but status, asked first").toBeLessThanOrEqual(1);
  if (judged.length === 1) expect(judged[0]).toEqual(bench(outcome.at, "status"));
}

const runIn = async (repository: string, mode: Mode, script?: Script, model?: Partial<Model>): Promise<Outcome> => runTheCommand(aMadeWorld({ repository, mode, script, model }));

const theStatusAnswering = (answer: ReturnType<typeof answering> | ReturnType<typeof notEnding>): Script => (call) => (call.judged && call.phase === "start" && call.words[0] === "status" ? answer : undefined);

/** Ways the working tree differs from HEAD under the judged paths, each made on a fresh throwaway. */
const DIFFERS: [string, (made: Throwaway) => void][] = [
  ["a tracked file of db/ changed", ({ repo }) => put(repo, "db/schema/0001-first.sql", "create table os.first (id bigint);\n")],
  ["an untracked file under foundation/", ({ repo }) => put(repo, "foundation/tests/a-new-file.ts", "export {};\n")],
  ["a change to package.json staged", ({ repo }) => {
    put(repo, "package.json", '{ "name": "a-throwaway", "private": true }\n');
    git(repo, "add", "package.json");
  }],
  ["pnpm-lock.yaml removed from the working tree", ({ repo }) => removeFromTheTree(repo, "pnpm-lock.yaml")],
  ["a committed text changed", ({ repo }) => put(repo, "foundation/tests/separation/expected/real.separation.txt", "separation-format 1\n")],
];

describe("piece 13d — the refusals (SPEC §8.2, §8.7 A.8)", () => {
  it("the package exports what this file uses: theBenchCommand", () => {
    expectExported(["theBenchCommand"]);
  });

  describe("an instance standing → BENCH_REFUSED instance-stands, exit 2: status alone was started, down never", () => {
    const STANDING: [string, Partial<Model> | undefined, Script | undefined][] = [
      ["status answering INSTANCE_STANDING (one of the bench's own)", { instance: "standing", made: 1 }, undefined],
      ["status answering INSTANCE_FOREIGN, exit 5 (a foreign one)", { instance: "foreign" }, undefined],
      ["status answering LOCK_REFUSED, exit 2 (anything but INSTANCE_ABSENT)", undefined, theStatusAnswering(answering(["LOCK_REFUSED"], 2))],
      ["status answering INSTANCE_ABSENT with exit 1 (anything but INSTANCE_ABSENT, exit 0)", undefined, theStatusAnswering(answering(["INSTANCE_ABSENT"], 1))],
      ["status answering INSTANCE_ABSENT and more after it, exit 0 (§9.1 item 12: the word whole)", undefined, theStatusAnswering(answering(["INSTANCE_ABSENT except a volume"], 0))],
      ["status answering INSTANCE_ABSENT and a space after it, exit 0", undefined, theStatusAnswering(answering(["INSTANCE_ABSENT "], 0))],
      ["status not ending (anything but INSTANCE_ABSENT)", undefined, theStatusAnswering(notEnding())],
    ];
    for (const mode of ["whole", "proof"] as Mode[]) {
      it.each(STANDING)(`${mode === "whole" ? "the whole" : "--only proof"}: %s`, async (_how, model, script) => {
        const repository = aThrowaway();
        const outcome = await runIn(repository.repo, mode, script, model);
        expectRefused(outcome, "instance-stands", { rev: repository.head, tree: "clean" });
        expect(judgedOf(outcome)).toEqual([bench(outcome.at, "status")]);
        expect(outcome.made.calls.filter((call) => call.judged && call.words[0] === "down"), "down never started").toEqual([]);
      });
    }
  });

  describe("the tree differs from HEAD under the judged paths", () => {
    it.each(DIFFERS)("the whole, %s → BENCH_REFUSED tree-differs, exit 2: no instance made, down never started", async (_how, change) => {
      const repository = aThrowaway();
      change(repository);
      const outcome = await runIn(repository.repo, "whole");
      expectRefused(outcome, "tree-differs", { rev: repository.head, tree: "differs" });
      expect(outcome.made.calls.filter((call) => call.judged && (call.words[0] === "up" || call.words[0] === "down"))).toEqual([]);
    });

    it.each(DIFFERS.slice(0, 2))("--only proof, %s → tree=differs and a run: BENCH_PROOF_GREEN rev=<HEAD> tree=differs", async (_how, change) => {
      const repository = aThrowaway();
      change(repository);
      const outcome = await runIn(repository.repo, "proof");
      expectGreen(outcome, { rev: repository.head, tree: "differs", fromSaid: `from=${repository.from} files=3` });
    });

    it("a change only outside the judged paths — README.md changed, an untracked file at the root and one under docs/ — is no difference: the whole runs, tree=clean, green", async () => {
      const repository = aThrowaway();
      put(repository.repo, "README.md", "changed in the working tree\n");
      put(repository.repo, "notes.txt", "untracked\n");
      put(repository.repo, "docs/a-note.md", "untracked\n");
      const outcome = await runIn(repository.repo, "whole");
      expectGreen(outcome, { rev: repository.head, fromSaid: `from=${repository.from} files=3` });
    });
  });

  describe("no repository → BENCH_REFUSED no-repository, exit 2", () => {
    for (const mode of ["whole", "proof"] as Mode[]) {
      it(`${mode === "whole" ? "the whole" : "--only proof"}: a directory that is no repository`, async () => {
        const outcome = await runIn(noRepository(), mode);
        expectRefused(outcome, "no-repository");
      });

      it(`${mode === "whole" ? "the whole" : "--only proof"}: a repository whose HEAD names no commit yet`, async () => {
        const outcome = await runIn(anUnbornRepository(), mode);
        expectRefused(outcome, "no-repository");
      });
    }
  });
});
