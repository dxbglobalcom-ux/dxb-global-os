// The judged repository of group A (SPEC §8.7 A): a throwaway git repository the case makes in a temporary directory,
// as upgrade/fixtures/a-repository.ts makes one (its `git`, blind to the machine's own configuration, its identity
// given on each call, refused outside the temporary directory). Two commits on `main`:
//
// 1. `from` — a chain under db/ (schema/, functions/, reference/) beside a file of db/ that is no part of it; the three
//    committed texts the proof checks against — copies of the clean real chain's texts, as measured; the root files
//    the tree's state is asked of (package.json, pnpm-lock.yaml, pnpm-workspace.yaml) and a file outside them.
// 2. HEAD — the chain grown (a schema file added, a function file changed), and `foundation/tests/upgrade/real/` holding
//    `from.txt` (by default the first commit's id and a newline) and `rows.sql`.
//
// And one commit `beside`, made on a branch from the first and in neither HEAD's history nor its future: a revision git
// knows that is no ancestor of HEAD.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { aTemporaryDirectory, git } from "../../upgrade/fixtures/a-repository.ts";
import { CLEAN } from "./the-texts.ts";

/** The chain at the first commit, path below db/ → text: what `chainAt` writes under `<run>/from`. */
export const FROM_CHAIN: Readonly<Record<string, string>> = {
  "schema/0001-first.sql": "create table os.first (id integer);\n",
  "functions/f.sql": "select 'the function at from';\n",
  "reference/.gitkeep": "",
};

/** The chain at HEAD: 0002 added, f.sql changed — a `from` read from HEAD or from the working tree is seen. */
export const HEAD_CHAIN: Readonly<Record<string, string>> = {
  ...FROM_CHAIN,
  "schema/0002-second.sql": "create table os.second (id integer);\n",
  "functions/f.sql": "select 'the function at HEAD';\n",
};

/** rows.sql's bytes: what `psql` must be fed (§8.4 step 19). */
export const ROWS_SQL = "update os.liveness set observed = 'answers' where id = 'engine';\nupdate os.liveness set observed = 'failed' where id = 'executor';\n";

/** Beside the chain in both commits. */
const BESIDE_THE_CHAIN: Readonly<Record<string, string>> = {
  "README.md": "a throwaway repository of the bench command's tests\n",
  "package.json": '{ "name": "a-throwaway" }\n',
  "pnpm-lock.yaml": "lockfileVersion: '9.0'\n",
  "pnpm-workspace.yaml": "packages: []\n",
  "db/notes.md": "beside the chain, no part of it\n",
  "foundation/README.md": "the foundation of a throwaway\n",
};

export const FROM_TXT = "foundation/tests/upgrade/real/from.txt";
export const ROWS_SQL_PATH = "foundation/tests/upgrade/real/rows.sql";
export const COMMITTED_SNAPSHOT = "foundation/tests/snapshot/expected/real.snapshot.txt";

export type Ids = { from: string; beside: string };
export type Throwaway = { repo: string; from: string; head: string; beside: string };

export type Made = {
  /** from.txt's text, from the ids of the first commit and of `beside`; `null`: no from.txt at all. Default: the first commit's id and a newline. */
  fromTxt?: ((ids: Ids) => string) | null;
  /** Whether rows.sql stands at HEAD. Default: it does. */
  rows?: boolean;
  /** The committed snapshot as HEAD holds it, made from the clean copy. Default: the copy itself. */
  snapshot?: (text: string) => string;
};

/** Writes `text` at `path` under `repo`, its directories made. */
export function put(repo: string, path: string, text: string | Buffer): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

const commitAll = (repo: string, message: string): string => {
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", message);
  return git(repo, "rev-parse", "HEAD");
};

/** The repository, built and checked out at HEAD on `main`, its working tree clean. */
export function aThrowaway(made: Made = {}): Throwaway {
  const repo = aTemporaryDirectory("dxb-foundation-bench-command-repo-");
  git(repo, "init", "-q");
  for (const [path, text] of Object.entries(BESIDE_THE_CHAIN)) put(repo, path, text);
  for (const [path, text] of Object.entries(FROM_CHAIN)) put(repo, join("db", path), text);
  const clean = CLEAN();
  put(repo, COMMITTED_SNAPSHOT, clean.snapshot);
  put(repo, "foundation/tests/outside/expected/real.outside.txt", clean.outside);
  put(repo, "foundation/tests/separation/expected/real.separation.txt", clean.separation);
  const from = commitAll(repo, "the chain at from, and the committed texts");

  git(repo, "checkout", "-q", "-b", "beside");
  put(repo, "db/schema/0009-beside.sql", "select 'beside';\n");
  const beside = commitAll(repo, "a commit beside HEAD's history");
  git(repo, "checkout", "-q", "main");

  for (const [path, text] of Object.entries(HEAD_CHAIN)) put(repo, join("db", path), text);
  const fromTxt = made.fromTxt === undefined ? ({ from: id }: Ids) => `${id}\n` : made.fromTxt;
  if (fromTxt !== null) put(repo, FROM_TXT, fromTxt({ from, beside }));
  if (made.rows ?? true) put(repo, ROWS_SQL_PATH, ROWS_SQL);
  if (made.snapshot !== undefined) put(repo, COMMITTED_SNAPSHOT, made.snapshot(clean.snapshot));
  const head = commitAll(repo, "the chain grown, from.txt and rows.sql");
  return { repo, from, head, beside };
}

/** A directory that is no repository: HEAD cannot be read there. */
export const noRepository = (): string => aTemporaryDirectory("dxb-foundation-bench-command-no-repo-");

/** A repository with no commit: its HEAD names a branch that does not stand. */
export function anUnbornRepository(): string {
  const repo = aTemporaryDirectory("dxb-foundation-bench-command-unborn-");
  git(repo, "init", "-q");
  return repo;
}

/** A path of the working tree removed — a tracked file deleted, never committed. */
export const removeFromTheTree = (repo: string, path: string): void => rmSync(join(repo, path), { force: true });

/** An id of 40 hexadecimal digits that no object of any repository here carries. */
export const AN_UNKNOWN_ID = "0123456789abcdef0123456789abcdef01234567";
