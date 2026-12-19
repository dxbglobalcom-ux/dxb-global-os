# Blind audit — excuse notes, c9fd98d5..HEAD

**Overall:** none of the three places is fully closed, and I found no A. Each fix does what its decision says, but the wall and the seat each keep one branch where a failure is still answered by a note, and the lock tool still misses one import in the class it now claims to read.

**Limits of this pass:** I had no shell. I ran nothing, and `git show c9fd98d5:<path>` could not be opened (the working directory holds no `.git`). The "before" state is taken from your description and from `new-tests-on-the-old-code.out`. Every regex result below is derived by reading and is marked UNVERIFIED where a run would settle it. The typecheck output is not in the evidence folder (six files, none of them a typecheck).

## 1. Are the three places corrected?

**Claim 1a — wall: a box still alive after a refused opening is said, and the path stays taken.**
STANDS AFTER ATTEMPTED REFUTATION.
- Evidence: `foundation/wall/src/index.ts:113-124`; any failure of the drain sets `alive`, the refusal becomes `wall.still_alive <first message>`, and `:119` keeps the path. Old code gave `wall.not_tight` (`new-tests-on-the-old-code.out:11-15`); the fix is green on a clean copy (`verify-piece-32.out:21`).

**Claim 1b — wall: no failure of the clearing is swallowed any more.**
REFUTED — **W1 [B]**.
- Finding: `index.ts:110` and `:122` are still a note beside a catch-all ("a failed removal leaves the refusal as it is", "The next step is still tried.").
- Scenario: `rmSync(folder)` at `:118` throws (EIO, EACCES, EBUSY, ENOTEMPTY). The folder stands with the probe's file in it, `:119` releases the path, and the caller gets the first refusal unchanged.
- Impact: a later `openWall` on that path is `wall.folder` with no cause named. Nothing sweeps the folder; piece 33 takes only scopes and `/tmp/dxb-seat-<owner>-…`. The same holds for the wall's own place at `:117`.
- Contract: SPEC line 43 allows it ("the first refusal is the one that is raised") while the same sentence says "A refusal leaves nothing". This is the pattern his order names.
- Correction: say what was left after the first refusal's message, as is done for `still_alive`; keep the path taken when the folder was not removed; amend SPEC line 43; test with a removal that really fails.

**Claim 2 — seat: a file that stands and could not be read is `unread`, never 0.**
STANDS for a directory in its place and for no permission (`foundation/seat/src/disk.ts:68,75`; tests `:57`, `:69`, `:77`; absent is unchanged at `:68`, tests `:47`, `:51`).
REFUTED for one branch — **S1 [B]**.
- Finding: `disk.ts:73-75`, the file gone between the two readings. The look answers the first reading's time with a count of 0, under the note at `:74`.
- Impact: `receipt.ts:159` prints `claude_json_modified=<time> claude_json_names_the_session=0`, which reads as "stood, was read, holds none". It was never read.
- Correction: answer `absent` and 0 in that branch (the file does not stand at the reading), and add a test.

**Claim 3 — lock tool: the five named spellings are found; the false sentence is gone.**
STANDS AFTER ATTEMPTED REFUTATION.
- Evidence: ten new cases red on the old code (`new-tests-on-the-old-code.out:78-97`), green on the fix (`lock-tests-on-the-fix.out:4`). The docstring at `imports.ts:38-47` no longer says "never one too few".
- "No import is missed" is REFUTED: see L1 and L2.

## 2. Contracts, and what stands around each fix

### Wall

| Question | Verdict | Ground |
|---|---|---|
| A process or scope left untold | STANDS | `boxes.ts:153-160`: the drain answers only when nothing runs, nothing is being checked and no lingering scope stands; an unknown stat error counts as standing (`:17`). |
| A socket or listener left untold | STANDS | `closeRoad` is set at `index.ts:69`, the last statement of the try that can throw, so no listener exists in the catch. The step at `:115` is dead code **[C]**. |
| A folder or the wall's own place left untold | REFUTED | W1. |
| A second wall on the path while a box lives | STANDS in this process | `index.ts:119`, `opening.ts:15`, test line 88. Another process is not kept apart; SPEC line 38 gives that to 33 and 39. |
| A value of the sign-in in the new message | STANDS by reading, UNVERIFIED by run | The first message is fixed words (`folder`, `not_tight` plus names from `probe.ts:23`) or `diagnosis()` output, redacted before the 300-byte cut (`index.ts:33-37,109`). No test raises `still_alive` over a `not_started` first refusal. |
| Order of the steps | STANDS | Boxes are ended before the folder goes; the release is last and only when nothing is alive. |
| `hands()` leaving a timer after a refusal | STANDS | `hands.ts:122`: the interval starts only with a running job, which needs `working`. |

**W2 [B] — the hand-on was not amended.**
- Finding: the only 2026-12-19 text in the SPEC is line 43. §5's case list and §7's rows 33, 39 and 40 are unchanged.
- Gap for row 39: it is not told that `openWall` itself can be refused `wall.still_alive`, that the first refusal's code then stands only in the message text, or that the path is dead for the life of the process.
- Gap for row 33: it sweeps at engine start only, so the box said alive lives until then and nobody is handed the duty.
- Cost now: no caller exists yet (a search for `openWall` in `foundation/{store,engine,collect,runner,successor,seat}/src` finds none).
- Against decision 17: there the folder is left, here it is taken away. Line 43 says so, and nothing of a client is in it yet, so the two agree.

**W3 [C, age UNVERIFIED]** — `index.ts:39-45`: when `rmSync(temp)` in the `finally` throws, `close()` rejects with a raw fs error in place of `wall.still_alive` or of the report.

### Lock tool

**L1 [B] — an import still missed, inside what the new search claims ("a name in its list spelled as a string").** UNVERIFIED by run.
```
import { "a\
b" as ab } from "./missed.ts";
```
- Ground: `imports.ts:17`, `\\.`. Without the `s` flag `.` matches no line end, so the string is not read and the search stops at its quote; the first search (`:8`) stops there too. Result `[]`.
- Correction: `\\[\s\S]` in both halves of `A_STRING`, and the case added to the tests.

**L2 [C, age UNVERIFIED] — literals still missed by the unchanged searches:**
- `const m = await import /* later */ ("./late.ts");` — a comment before the bracket (`:25`).
- `import f = require("./f.ts");` — the tests' parser-judge finds it (test `:29`), the search does not.
- `const real = await vi.importActual("./real.ts");` and `vi.importMock(…)` — neither the search nor the judge knows them, so there is no backstop.
- `import x from "\u002e/helper.ts";` — `isRelative` (`:32`) reads the raw text, takes it for a package and prints no note.

**L3 [B] — time. Catastrophic backtracking: STANDS (none found); polynomial time: finding.** UNVERIFIED by run.
- No exponential case: every alternative at `:18` starts with a different character, and `:15-17` each read one way.
- The new search no longer stops at a quote; each keyword reads on to the next `;`, backtick or lone `/`.
- Input: `'export const a = "x"\n'.repeat(50_000)` (1.05 MB, no semicolon). That is 50,000 keywords, each read to the end of the text, about 2.6×10¹⁰ character steps. The old search stopped at the first quote.
- One keyword before several megabytes also pushes one backtrack entry per character (`:21`); whether that reaches the engine's limit is UNVERIFIED.
- Correction: measure that input under a bound in the lock's tests; if it is beyond the bound, read comments and strings in one linear pass before the search.

**A specifier reported wrongly, failing a lock:** STANDS AFTER ATTEMPTED REFUTATION, UNVERIFIED by run. The new search consumes comments and strings whole, so `from "<path>"` reaches it only in a real statement. The refusal for an import spelled in a comment that leaves the tests comes from the old search (`:8`) and is older.

**L4 [B] — the record.** Neither `piece-2/SPEC.md` nor `piece-12/SPEC.md` holds the decision (no 2026-12-19 line; piece 2 §4 lines 88-89 and §10 item 4 unchanged; piece 12 holds no `unread`). Two of the three decisions live only in code, tests and the brief.

**Locks made again:** all 29 lock files carry one id for `imports.ts` (`6588a742…`). Green proof is given for two (`verify-piece-2.out:159`, `verify-piece-32.out:142`). The other 27 are UNVERIFIED: there is no `verify --all` output.

### Seat — each failure kind

| Kind | Answer | Test |
|---|---|---|
| Absent | `absent`, 0 | `:47` |
| Home is a file | `absent`, 0 | `:51` |
| A directory in its place | time, `unread` | `:69` |
| No permission on the file | time, `unread` | `:57` |
| No permission on the home | `unread`, `unread`, 1 directory unread | `:77` |
| Gone between the two readings | time, 0 | none — S1 |

## 3. The tests

- **Wall "alive":** red on the old code; its expectation is a literal (`failed-opening.test.ts:77`); the second opening at `:88` tells a kept path from a released one.
- **Wall "gone":** passes on the old code (`new-tests-on-the-old-code.out:35`). It is a control and pins nothing new.
- **T0 [B] — wall "removal":** red on the old code only by the same word as "alive" (`:42-46`). Its own claim held before and is already pinned by `opening.test.ts:7`. Its planted failure throws after the real removal (`fixtures/filesystem.ts:25-27`), so no test has a removal that leaves anything.
- **T1 [B] — `lock/imports-as-the-parser-reads-them.test.ts`:** all five cases pass on the old code (`new-tests-on-the-old-code.out:113-114`).
  - Its four spelled cases assert the test's own parser helper (`:62-64`), never `relativeImports`.
  - The tree case was green before the fix because the tree spells no such import.
  - The judge copies the product's list of loaders (`:24` against `imports.ts:25`) and its relativity pattern (`:34` against `imports.ts:32`), so what the search does not know, the judge does not know.
  - Correction: assert parsed ⊆ searched on the spelled texts (the `./apos` text is red on the old code), and show the tree case red once on a planted file.
- **T2 [B] — seat test:**
  - No old-code run is in the evidence; red-before is UNVERIFIED. By reading, `:57`, `:69` and `:77` would be red.
  - It is run by no script (`package.json:14-22`) and is not typechecked (`foundation/tsconfig.json:15` includes `seat/src` but not `seat/tests`). After today it goes red nowhere.
- **Evidence set:** `wall-suite-on-the-fix.out:1-3` ran on a changed tree of `d03c3ecd`, not HEAD. The clean proof of the wall is `verify-piece-32.out` alone.

**Behaviour named above with no test:**
- Wall:
  - `still_alive` over a `not_started` first refusal, and no sign-in in it
  - a removal that really fails
  - the path kept in the "removal" variant
  - a wall without a folder whose box stays
  - a path inside the taken folder
- Lock: time on a large text; a string name with an escaped quote or a line continuation; CRLF texts; a comment before the bracket of `import(…)`.
- Seat: gone between the readings; a link leading nowhere or in a circle.

## 4. Other notes beside swallowing code

I could not list which files the range touches (no git), so this covers the three named files.

- **`index.ts:54-55` [C]** — `void closing.catch(() => {})` under a note. The rejection is still delivered by `close()` (`:104`); a caller that never calls `close()` is never told.
- **`index.ts:122`** — W1.
- **`disk.ts:74`** — S1.
- **`disk.ts:28-38` [C]** — a `~/.claude/` that does not stand answers like an empty one (0 unread, no paths); the look has no word for it.
- **`imports.ts`** — no catch.
- **Same packages, not judged as in range:** `wall/src/head.ts:42` ("A diagnostic sink cannot take down the runner.", backed by decision 19) and `wall/src/output.ts:72` ("Treat a broken frame like a malformed answer."), which I did not read in full.
