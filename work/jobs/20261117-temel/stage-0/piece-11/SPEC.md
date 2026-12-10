# Piece 11 — the report of additions, thin

B85, stage 0. The contract, written by the lead (session 18af3688, Fable 5.2, 2026-12-07) before the tests, from
PLAN.md §2 M ("The test reports; it does not forbid"), §6 (stage 0, piece 11) and BUILD.md §6, paragraph "11". No
earlier piece's Done note names this piece (BUILD.md searched for it; none found). Nothing of an earlier build is
read. A sentence marked **[choice]** is a choice PLAN.md left to the build.

## 1. What it is for

His requirement (PLAN.md §2 M, his words of 2026-11-22): whatever is added to the base joins through the same doors
"without patching the base". That is measured, not promised: when an office is added or changed, every change that
fell outside the office's own place is listed, so that each is then either moved in or named as a change to the
foundation. Example: the web studio joins with its folder and its chain subject; the commits that brought it also
edited the engine's lane table — the report shows that one path, and the lead names it as a foundation change.

After this piece: one command that, given an office's folder, its chain subject and a range of commits, prints every
path those commits changed outside the two — hand-written paths first, generated files apart. **It reports and
forbids nothing:** a report that lists a hundred paths is as much a success as one that lists none. No declaration
file, no mark of "named", no installer: those come with the first real office (PLAN.md §2 M, "from two real
offices, not from paper").

## 2. Measured (2026-12-07, this repository at `95486882`)

- The chain's files today: `db/schema/0001-roles.sql` … `0007-clock-engine.sql`; `db/functions/broadcast.sql`,
  `db/functions/liveness_beat.sql`; `db/reference/` empty. So a subject shows in a schema file's name after the
  number and a hyphen (`0004-liveness`, `0006-clock`, `0007-clock-engine`) and in a function file's name as its
  first word or words, joined by underscores (`liveness_beat`).
- Files a tool writes and no hand does: `pnpm-lock.yaml` (the package manager) and `foundation/locks/*.json` (the
  lock tool). The expected snapshot texts are written by hand and are not generated.
- The repository's history is one line; it holds no merge made by this build. The report still defines a merge (§4).
- Every lock protects `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `foundation/tsconfig.json`,
  `foundation/tests/package.json` and the `foundation:*` scripts (piece 2's SPEC §4, §8): a new package turns every
  lock red until the lead locks again. Precedent: pieces 9 and 10 (§7).

## 3. The office's place **[choice]**

The lead supplies two words; the report trusts them and checks only their form.

- **The folder** — a path relative to the repository's root: one or more segments joined by `/`, no segment empty,
  `.` or `..`, no leading `/`; one trailing `/` is accepted and dropped. A path is in the folder when it equals the
  folder or begins with the folder followed by `/`. Bytes are compared as they are: no case folding, no
  normalisation.
- **The chain subject** — `^[a-z][a-z0-9]*(_[a-z0-9]+)*$`. A path is the subject's when it is one of:
  - `db/schema/<digits>-<S>.sql` or `db/schema/<digits>-<S>-<rest>.sql` — the text between the first hyphen and the
    next hyphen (or `.sql`) equals `S` exactly;
  - `db/functions/<S>.sql` or `db/functions/<S>_<rest>.sql`;
  - `db/reference/<S>.<ext>`, `db/reference/<S>_<rest>`, or anything under `db/reference/<S>/`.
  `<digits>` is one or more digits; `<rest>` and `<ext>` are not empty. A file directly in these directories only:
  a deeper path under `db/schema/` or `db/functions/` is nobody's subject.
- **Generated** — exactly: `pnpm-lock.yaml`, and every path under `foundation/locks/`. The list is one constant in
  one file; a new kind of generated file joins it as a change to the foundation, said as such.

Every changed path has one place, decided in this order: **folder**, then **chain**, then **generated**, then
**outside**. So a generated file inside the office's folder is the office's and is not listed.

## 4. Which changes are read

- The range is `<from>..<to>`: exactly one `..`, a revision on each side, each resolved to a commit. Three dots, a
  missing side, or a name that resolves to no commit is refused.
- **Every commit of the range is read by itself**, oldest first — the commits reachable from `to` and not from
  `from` — each against its first parent (a commit with no parent: against the empty tree). A path a commit added
  and a later commit of the range removed is therefore still listed, with both sightings: "nothing reaches the base
  unseen" is about what was touched, not about what the two ends differ in.
- A merge is read against its first parent, and the commits it brought in are read too; a path changed on the side
  line is then seen in both. That is said in the text's own lines (two sightings) and is not folded.
- Moves are not detected (`--no-renames`): a move is its deleted end and its added end, each placed by its own
  path. This is what "both ends of a move" means here — an exact set, with no similarity guess deciding what is
  listed. A move out of the office shows its new path as added; a move into the office shows the old path as
  deleted; a move wholly outside shows both.
- The kinds are three: `added`, `modified`, `deleted`. A change of a file's type or mode alone is `modified`.
- Only commits are read: never the working tree, never the index. The command writes nothing — no file, no ref.
- An empty range (no commit) is a report with `commits=0`, not a refusal.

## 5. The interface **[choice]**

Package `@dxb-foundation/additions` in `foundation/additions/` (Node only; no dependency on another package of the
workspace, no database, no network). `foundation/additions/src/index.ts` exports:

```ts
export type Office = { folder: string; subject: string };
export type Place = "folder" | "chain" | "generated" | "outside";
export type Kind = "added" | "modified" | "deleted";
export type Sighting = { commit: string; kind: Kind };            // commit: the full id
export type Entry = { path: string; seen: Sighting[] };           // seen: in the order the commits were read
export type Report = {
  office: Office;                                                 // the folder as normalised
  from: string; to: string;                                       // full commit ids
  commits: number;                                                // how many commits were read
  inside: { folder: number; chain: string[] };                    // distinct paths under the folder; the chain paths, each named
  outside: Entry[]; generated: Entry[];                           // sorted by path, by code unit
};
export class Refused extends Error {}                             // its message is the reason, one line
export function officeOf(folder: string, subject: string): Office;          // normalised, or Refused
export function placeOf(path: string, office: Office): Place;               // pure
export function reportOf(repository: string, office: Office, range: string): Report;   // reads git; Refused
export function textOf(report: Report): string;                             // pure; ends with one newline
```

The text, line by line (a path is always written as `JSON.stringify(path)`, so a space, a quote or a newline in a
name cannot break a line; lists sorted by code unit, never by locale):

```
additions folder=<JSON folder> subject=<subject>
range <from>..<to> commits=<n>
inside folder=<n> chain=<n>
chain <JSON path>                                   one line per chain path counted as the subject's
outside <n>
outside <JSON path> <kind>@<commit> <kind>@<commit>…   one line per path; its sightings in reading order
generated <n>
generated <JSON path> <kind>@<commit>…
ADDITIONS_REPORTED outside=<n> generated=<n>
```

Naming each chain path it counted as the subject's is what lets the lead see a file wrongly taken for the office's
(§8, first limit).

The command: `pnpm foundation:additions --folder <dir> --subject <name> --range <from>..<to> [--repo <dir>]` —
`node foundation/additions/src/cli.ts`. Each option once, each with a value; `--repo` defaults to the repository
the command's own file lies in, never the working directory. Stdout carries the text and nothing else; the exit
code:

| Exit | When | Last line of stdout |
|---|---|---|
| 0 | the report was made — whatever it lists | `ADDITIONS_REPORTED outside=<n> generated=<n>` |
| 1 | refused: the folder's or the subject's form, the range's form, a revision that names no commit, `--repo` not a git repository | `ADDITIONS_REFUSED <reason>` |
| 2 | the words are not the usage line's | `usage: cli.ts --folder <dir> --subject <name> --range <from>..<to> [--repo <dir>]` |

The command's git calls do not lean on the user's or the repository's configuration for what they print: paths are
read NUL-separated, rename detection is switched off by flag, and no pager, colour or external diff takes part.

**Settled by the tests' hand where the lines above left a question, and taken by the lead (2026-12-07):** a commit
is written in the text with its full id, in the `range` line and in every sighting; each chain path is named once;
a refusal prints `ADDITIONS_REFUSED <reason>` as its last line and never `ADDITIONS_REPORTED`; the options may come
in any order; a side of the range that reads like an option (`--output=…`) is refused before git is given it, and
nothing is written; `db/reference/<S>` with neither an extension nor a rest is nobody's subject; "by code unit" is
the order of UTF-16 code units, which is neither the order of code points nor of git's bytes; the command's own
file reaches its package by a relative import, so a copy of the package placed in another repository reads that
repository by default.

**After the blind audit (§10) — binding, and held by cases T4:**

- **Git runs in an environment of the command's own**, not the caller's: `PATH` and nothing else of the caller's,
  with the user's and the system's configuration switched off, replaced objects off, optional locks off, no
  terminal prompt and no fetching of a missing object. So a caller's `GIT_GRAFT_FILE`, `GIT_SHALLOW_FILE`,
  `GIT_TRACE*`, `GIT_CONFIG_COUNT`, `GIT_DIR` and their kind reach no git call: the same report with and without
  them, and no file written at a trace target.
- **A history that is not whole is refused**, exit 1: a shallow repository, or one that holds a grafts file
  (`info/grafts` in its git directory) — a range read there could print a clean text over commits it never saw.
- **A failure of git that is not the caller's word is never a refusal and never a report:** exit 70, the reason on
  standard error, nothing on stdout. That is: any git call that fails other than "this directory is no repository"
  and "this revision names no commit" (a broken configuration in the repository, an object missing), and a list of
  changes that ends in the middle of a record.
- **A path that is not valid UTF-8 stops the report** — exit 70, the commit named — because two different names
  could no longer be told apart in a text. (This replaces §8's "listed with a replacement character".)
- **After the owner's read (§10) — binding, held by cases:** a commit's parents and tree are read from the commit
  itself, never from a commit-graph file (git does not check that file against the commits); no program the
  repository names for its index is run; the index is not read at all — git is given no index file; a side of the
  range that begins with `^` is refused; a text that cannot be written because stdout's reader is gone is a
  failure (exit 70), never the refusal's exit.
- The options may come in any order and give the same text.
- A side of the range that reads like an option is refused **before any git call is made**.

## 6. The tests, written before the code is committed

In `foundation/tests/additions/`, by a hand that will not write the code, from this contract alone. Every
repository a test uses is a throwaway made by the test in the system's temporary directory — its own identity given
by environment, the user's and the system's git configuration switched off for it — and removed afterwards; no test
reads or writes this repository's history. No database, no bench: these tests take no host lock.

- **T1 — the place of a path (pure).** The folder: equal, under it, a sibling whose name begins with the folder's
  (`offices/web` against `offices/web-2/x` and `offices/webx`), the trailing slash, each refused form. The subject:
  each accepted pattern of §3 and its nearest non-matches — a schema file of another subject whose name begins with
  this one's (`0010-web.sql` for `web_studio`, and `0010-web_studio.sql` for `web`), a file without the number, a
  wrong extension, a deeper path, an empty rest; each refused subject. Generated: the two entries and their nearest
  non-matches. The order: a generated file and a chain-shaped path inside the folder are the folder's.
- **T2 — the report on a throwaway repository.** Added, modified and deleted outside; changes inside the folder and
  in the subject's chain files not listed, counted and (the chain's) named; generated listed apart; a move out, a
  move in and a move wholly outside, each end as §4 says, with a moved file's content unchanged (the case rename
  detection would fold); a path added and removed within the range, and one changed and changed back — still
  listed, both sightings in order; a commit before `from` and one after `to` not read; a type change and a
  mode-only change; a path with a space, with a non-ASCII letter, with a quote and with a newline; a merge whose
  side line changed an outside path; a range whose first commit has no parent; an empty range; the same call twice
  gives the same text; the sort is by code unit (an uppercase name before a lowercase one).
- **T3 — the command.** Each row of §5's table; each usage fault (an option twice, a value missing, an unknown
  word); exit 0 with outside paths present; an uncommitted change and a staged one outside the office do not
  appear; after the command the throwaway repository's status, refs and object count are what they were; `--repo`
  from another working directory; a repository whose own configuration turns rename detection on gives the same
  text.

A case that recomputes its expected text the way the code would is a defect: expected texts are written out.

## 7. The frame, the lock and the order of commits **[lead]**

1. **The frame** — one commit, before any lock is made (piece 10's precedent): `foundation/additions/package.json`
   and a stub `src/index.ts` and `src/cli.ts` whose every function throws "not built"; the root script
   `foundation:additions`; `foundation/tests/package.json` gains the package; `foundation/tsconfig.json` includes
   it; `pnpm-lock.yaml`. Piece 12's frame (its package and its one dependency, the session runtime) goes into the
   same commit, so that the locks are made again once for both pieces.
2. **The tests with lock 11, and locks 1–10 made again** — one commit that holds nothing else. Red before the code,
   for the right reason: the stub's "not built".
3. **The code** — another hand, another commit.
4. `pnpm foundation:verify piece-11 --rev HEAD`, then `pnpm foundation:verify --all --rev HEAD`, the typecheck and
   the foundation's suite.

One blind audit pass follows (the construction door); its fixes are tested.

## 8. Known limits, said before the build

- **Two subjects, one the first words of the other** (`web` and `web_studio`) cannot be told apart in
  `db/functions/` and `db/reference/`, where words are joined by the same underscore: `web_studio_open.sql` is
  counted for both. The report names every chain path it counted, so the lead sees it. How a subject is written in
  a file's name is frozen with the first real office.
- The report trusts the folder and the subject it is given. A mistyped folder lists the office's own files as
  outside and shows `inside folder=0`.
- It reads what commits changed, not what the changes mean: a foundation file edited for a good reason and one
  patched for an office look the same. Naming each is the lead's act (PLAN.md §2 M) and is not built here.
- A boxed third-party product an office runs (PLAN.md §2 M, [0b · B84]) is named by the report only as far as its
  files lie in the repository.
- A merge shows a side line's path twice (§4).
- **`PATH` is trusted.** A stand-in for git that fails, prints garbage or never stops gives exit 70; one that
  answers in git's own shapes and lies cannot be told apart.
- **Measured on git 2.53 only.** The code leans on `rev-parse --path-format=absolute`, `GIT_NO_LAZY_FETCH` and an
  empty `GIT_INDEX_FILE` reading as "no index"; the cases go red on a git that treats the last otherwise. A minimum
  git is not named and not checked — for piece 13's bench command to weigh.
- A ref that points at a missing commit object would be answered "names no commit" (exit 1) — read, not run.
- A path that is not valid UTF-8 stops the report (§5, after the audit): such a history gets no report until the
  name is dealt with by hand.
- **What the lead checks on every run** (the audit's point; the tool cannot): that the folder is the office's own
  root and not a wider one (a wide folder swallows what it should show — `inside folder=<n>` is the only trace); that
  the range's two ends are the delivery's (reversed ends give `commits=0` and exit 0); every `chain` line; and every
  `generated` line — the rule takes everything under `foundation/locks/`, so a hand-written file put there is
  listed as generated, not hidden.
- A failure that is no refusal — git missing, git failing on a range it had accepted — is written to standard
  error with exit 70, so that it is never taken for one of §5's three exits (the code hand's choice, taken).

## 9. Done when

The typecheck exits 0 · T1–T3 pass whole, and were red before the code for the right reason · lock 11 green and
locks 1–10 green at the code's commit (`verify --all --rev HEAD`) · the command run on this repository for a made-up
office (`--folder foundation/additions --subject additions`, the range of this piece's own commits) prints a text
the lead reads line by line against the commits · the blind audit's A and B findings fixed and tested.

## 10. The blind audit (2026-12-07, GPT-6.2 Sol at high, one pass; `SOL.raw`) — weighed by the lead

Sol's verdict was A on six claims. Each was run or read at its source by the lead; a finding is evidence, and what
is done with it is below.

| Sol found | Weighed | Done |
|---|---|---|
| A caller's `GIT_GRAFT_FILE` makes the range's commits vanish — `commits=0 outside=0`, exit 0 — and `GIT_SHALLOW_FILE` cuts the walk | real: a clean text over unseen commits is the one thing this piece may not print | git's environment is the command's own; a history not whole is refused (§5) — tests first |
| `GIT_TRACE` makes the read-only command write to a target | real | the same environment closes it; a case holds it |
| Two names that are not UTF-8 fold into one line | real, rare | such a path stops the report with exit 70 (§5) |
| A broken git configuration is answered "not a git repository"; a list of changes cut in mid-record is read as if whole | real | failures of git are told apart from refusals; an incomplete record is a failure (§5) |
| The folder, the subject, the range's direction and the `generated` rule are trusted | the contract's own choices at the thin scope; nothing is hidden that the text does not count or name | no code; §8 says what the lead checks on every run |
| No case for the options in another order; the option-like side is not shown to be refused before git; the no-write case does not look at the index's bytes or new files in the git directory; cases that call the function directly run under the caller's environment | real gaps in the tests | cases T4 by a test hand, lock 11 made again |
| At one tree lock 8 was red (`timeout expired`) while lock 11 was green; no typecheck or suite output for that tree; the red run before the code not in evidence | lock 8 alone at the next revision is green (`evidence/verify-8-again.log`): the intermittent timeout PLAN.md §12 gives to piece 13 — said, not proven, to be that | every lock, the typecheck and the suite at the fixed revision, kept in `evidence/`; the red run at the tests' commit kept |
| An octopus merge, a gitlink and a partial clone were not tried (its sandbox could make no repository) | fair | a case for an octopus merge and one for a gitlink in T4; a missing object is a failure, not fetched |

**The corrections (2026-12-07):** the cases first (T4, fifty, lock 11 made again — an Opus 5.5 hand at high), then
the code (another Opus 5.5 hand at high; one file, `changes.ts`), read and run by the lead. Settled by the two hands
and taken: a tree is the object removed for "an object missing" (a missing blob fails no call of this command); a
grafts file refuses even when empty; a `--repo` that is no directory is refused before git runs; "this directory
is no repository" is told by git's one untranslated message under `LC_ALL=C`, "this revision names no commit" by
`rev-parse --verify --quiet`'s exit 1, and every other failure is exit 70. **Held by no locked case:** a list of
changes cut in mid-record — the code hand showed it with a stand-in git that damaged the list three ways (exit 70,
nothing on stdout, each time) and the lead read the check in the code. **Not measured:** a repository git rejects
for its owner would come out as a failure, not a refusal.

**The owner's read (2026-12-07, after his word that the measure is the quality of what comes out):** the lead had
given this piece's tests, code and corrections to Opus hands, judging it light; a Fable 5.2 hand at high then read
the package line by line and reproduced five more defects by hand — the commit-graph, the index's program, the
index itself, the negated side, the reader gone — each closed tests-first (twenty-two cases, lock 11 made a third
time; §5). What it tried and what held is in its report, kept as `evidence/owners-read.md`. The audit and the
read together: one pass each, no second round.
