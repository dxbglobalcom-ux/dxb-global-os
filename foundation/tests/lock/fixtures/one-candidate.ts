// Piece 14 SPEC §6.1 item 4 — one candidate — on the throwaway repository of
// fixture-repo.ts: a change made in the repository while a verify works, at a
// moment the case chooses, by a stand-in the command itself starts from its
// PATH; and a work directory as a judge makes one, made by hand. Nothing here
// asks the tool what it would judge: the trees a case expects are git's own
// answers, read by the case before the call.
//
// Every git call names a repository under the temporary directory; nothing
// here stages, commits or configures anything anywhere else.
import { accessSync, chmodSync, constants, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir, userInfo } from "node:os";
import { join, sep } from "node:path";

/** Where SPEC §5 says a run's work directory is made. */
const WORK_HOME = join(userInfo().homedir, ".cache", "dxb", "foundation-verify");

/** The first program called `name` on this process's PATH: the real one a stand-in hands its work to. */
function onThePath(name: string): string {
  for (const directory of (process.env.PATH ?? "").split(":")) {
    const program = join(directory, name);
    try {
      accessSync(program, constants.X_OK);
      return program;
    } catch {
      // Not in this directory.
    }
  }
  throw new Error(`no ${name} on the PATH`);
}

/** A text as one word of a shell line: quoted, a quote inside it spelled so that it stays one word. */
const word = (text: string): string => `'${text.replaceAll("'", "'\\''")}'`;

/** One change of the repository: files written over its own, then git commands run in it, in this order. */
export type Change = { writes: { path: string; text: string }[]; gits: string[][] };

export type StandIn = {
  /** The PATH to start the command with: the stand-in first, then this process's own. */
  path: string;
  /** True once the change was made whole — every file written and every git command ended with 0. */
  changed: () => boolean;
  /** What the change's git commands printed: the reason, when a case finds the change not made. */
  said: () => string;
};

/**
 * A stand-in for `name` in a fresh directory beside the repositories: a shell
 * program that hands every start to the real one, and makes `change` in `repo`
 * once — `before` the real program on the first start that `when` accepts, or
 * after it. The change is made with the real git, blind to the machine's own
 * git configuration; what that git says is kept beside the stand-in.
 */
function standIn(directory: string, repo: string, name: string, when: string, order: "before" | "after", change: Change): StandIn {
  if (!repo.startsWith(tmpdir() + sep)) throw new Error(`refused: ${repo} is not under the temporary directory`);
  const place = mkdtempSync(join(directory, `stand-in-${name}-`));
  const [real, git] = [onThePath(name), onThePath("git")];
  const [began, made, log] = [join(place, "began"), join(place, "changed"), join(place, "git-said.log")];
  const steps = [
    ...change.writes.map(({ path, text }, at) => {
      const prepared = join(place, `text-${at}`);
      writeFileSync(prepared, text);
      return `cp ${word(prepared)} ${word(join(repo, path))}`;
    }),
    ...change.gits.map((args) => `GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 ${word(git)} -C ${word(repo)} ${args.map(word).join(" ")} >>${word(log)} 2>&1`),
    `: > ${word(made)}`,
  ];
  // Once: the first start that `when` accepts makes the change; a step that fails leaves it unmade, and says so.
  const once = [`if [ ! -e ${word(began)} ]; then`, `  : > ${word(began)}`, `  ${steps.join(" && ")}`, "fi"];
  const bin = join(place, "bin");
  mkdirSync(bin);
  const script =
    order === "before"
      ? ["#!/bin/sh", `case " $* " in`, `  ${when}) ;;`, `  *) exec ${word(real)} "$@" ;;`, "esac", ...once, `exec ${word(real)} "$@"`, ""]
      : ["#!/bin/sh", `case " $* " in`, `  ${when}) ;;`, `  *) exec ${word(real)} "$@" ;;`, "esac", `${word(real)} "$@"`, "answered=$?", ...once, 'exit "$answered"', ""];
  writeFileSync(join(bin, name), script.join("\n"));
  chmodSync(join(bin, name), 0o755);
  return {
    path: `${bin}:${process.env.PATH ?? ""}`,
    changed: () => existsSync(made),
    said: () => (existsSync(log) ? readFileSync(log, "utf8") : "the change's git commands said nothing"),
  };
}

/**
 * A `git` that is the real one, and that makes `change` right after the first
 * time the index is written as a tree — after the command's first look, which
 * is that call (SPEC §3: the candidate is the index, as `git write-tree` writes
 * it). The tree that call answers is the one written before the change.
 */
export const gitThatChangesAfterTheFirstLook = (directory: string, repo: string, change: Change): StandIn =>
  standIn(directory, repo, "git", '*" write-tree "*', "after", change);

/**
 * A `pnpm` that is the real one, and that makes `change` the first time it is
 * started — by the first judge's install, after that judge took its candidate
 * and before it runs a test: while the first piece of `verify --all` is judged,
 * and before the second is handed over.
 */
export const pnpmThatChangesWhileTheFirstJudgeWorks = (directory: string, repo: string, change: Change): StandIn =>
  standIn(directory, repo, "pnpm", "*", "before", change);

/**
 * A work directory as a judge makes one, made by hand: in the work home, the
 * repository's own tool written into its `judge/` — so that the tool started
 * from there takes it for the work directory it was extracted into — and this
 * process named as the one at work there, as a run names itself, so that no
 * verify started meanwhile calls it stale. `remove` removes the directory this
 * call made, and nothing else.
 */
export function aWorkDirectoryMadeByHand(repo: string): { entry: string; work: string; remove: () => void } {
  mkdirSync(WORK_HOME, { recursive: true });
  // Under the place's real path, as the tool spells it.
  const work = mkdtempSync(join(realpathSync(WORK_HOME), "run-"));
  writeFileSync(join(work, "owner"), String(process.pid));
  cpSync(join(repo, "foundation/lock"), join(work, "judge", "foundation/lock"), { recursive: true });
  return { entry: join(work, "judge", "foundation/lock/src/cli.ts"), work, remove: () => rmSync(work, { recursive: true, force: true }) };
}
