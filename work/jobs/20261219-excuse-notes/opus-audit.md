# Blind audit: the "excuse notes" range (c9fd98d5..HEAD)

**How far this pass could check.** I had no shell in this seat, so I could not run `git show c9fd98d5:…` or `node`. I know the old code only from the brief and from `new-tests-on-the-old-code.out`. I traced the lock pattern by hand against `foundation/lock/src/imports.ts`, and each such result gives the input for you to run. Those results are ⚠ UNVERIFIED by execution.

Three pieces of promised evidence are not in the blind folder:
- the typecheck output;
- the seat test run on the old code;
- `verify --all`. Only pieces 2 and 32 were verified, although all 30 locks were made again.

---

## 1. Does it do what he asked?

**1.1 Claim: the wall no longer swallows an error and tells the caller the outcome truthfully.**
- **Verdict:** REFUTED, partly corrected. **[A]**
- **Finding:** The failed drain is now reported as `wall.still_alive`. The same `catch` still swallows every other failed step, with a comment in place of handling:
  - `foundation/wall/src/index.ts:110`: "a failed removal leaves the refusal as it is"
  - `foundation/wall/src/index.ts:122`: `catch { /* The next step is still tried. */ }`
- **Scenario:** the opening is refused (`wall.not_tight folder`). The drain sees every box gone. Then `rmSync(folder)` at :118 throws (EACCES, EBUSY or EIO, or ENOTEMPTY if a box is still writing).
  - The caller gets `wall.not_tight folder` unchanged.
  - The folder still stands, and :119 releases its path.
  - The same happens to the wall's own `/tmp/dxb-seat-<owner>-…` folder at :117.
- **Impact:** Decision 3 tells the caller that a refusal leaves no folder, so the runner (39) will not remove it. Piece 33's sweep covers only `/tmp`, and only when an engine next starts. This is exactly the kind of note his order names.
- **Conflict:** the 2026-12-19 rewrite of decision 3's last bullet keeps "the first refusal is the one that is raised". His order of the same day ranks above the contract.
- **Evidence:** no case can show the problem. Every planted removal failure fires after the real removal has happened:
  - `foundation/tests/wall/failed-opening.test.ts:45-58`
  - `foundation/tests/wall/cases/clearing.ts:20-28`
- **Correction required:**
  - Collect the failed steps. When a removal fails, raise a refusal that names what was left (for example `wall.not_cleared <folder|scratch>` followed by the first message).
  - Keep the path reserved when the folder could not be removed.
  - Delete the comments at :110 and :122, and amend decision 3 to match.
  - Add a case where the removal really fails and nothing is removed.

**1.2 Claim: the seat no longer takes a failed read of `~/.claude.json` for "it holds no name".**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. One remaining case is in 2.9.

**1.3 Claim: the lock now finds an import whose statement holds a quote, semicolon or backtick in a comment, a comment before its path, or a name spelled as a string.**
- **Verdict:** REFUTED for one form of "a comment before its path". **[B]**
- **Finding:** `foundation/lock/src/imports.ts:20-23`. The second search tries the `… from` branch first, and its lookahead does not stop at the end of the statement. In a file without semicolons, it runs over the effect import's own string and the next keyword. It then takes the next import's path and never tries the effect import's own path. The old search (:8) cannot step over the comment either.
  - Input:
    ```
    import /* for its effect */ "./effect.ts"
    import c from "./c.ts"
    ```
  - Traced result: `["./c.ts"]`. `./effect.ts` is missed, while TypeScript's parser finds both.
  - The comment at :13-14 ("no match runs on past the next one") is true of the match, but not of the lookahead, which is where the search goes wrong.
  - `pure-texts.test.ts:38` holds the same form with a `;`, which stops the run, so that case passes.
- **Impact:**
  - `lock` silently leaves a helper reached only this way unprotected, with no NOTE printed.
  - Only the tree test (`imports-as-the-parser-reads-them.test.ts:66-73`) would catch it, and only when piece 2 is verified.
- **Evidence:** traced by hand. To run it:
  `node --input-type=module -e 'import {relativeImports} from "./foundation/lock/src/imports.ts"; console.log(relativeImports("import /* for its effect */ \"./effect.ts\"\nimport c from \"./c.ts\"\n"))'`
  Expected by the trace: `[ './c.ts' ]`.
- **Correction required:**
  - Stop the statement run at the next `import`/`export` keyword in code, for example by putting `(?!\b(?:import|export)\b)` before the plain-character alternative.
  - Add the input above to the pure-texts cases.

## 2. Does each fix hold against its contract, and does it break anything around it?

**2.1 After a refused opening, can a process, scope, socket or listener be left without the caller being told?**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. A folder or scratch folder can be left: see 1.1.
- **Evidence:**
  - A box the drain does not see gone becomes `still_alive` (`index.ts:116`, `:124`).
  - `closeRoad` is never set inside this `catch`: `road()` is the last `await` before the return (`index.ts:69-70`), and it rejects only before it listens (`road.ts:103-110`).

**2.2 Can a second wall open on the same path while a box of the first lives?**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Evidence:**
  - The path stays in `parts` (`index.ts:119`, `opening.ts:15`), and the test opens it again and is refused (`failed-opening.test.ts:86-90`).
  - Another process can make the path anew, but that is a new folder: the live box still holds the removed one, and the contract leaves this case to pieces 33 and 39.

**2.3 Can the new refusal leak a value of the sign-in?**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Evidence:** `first.message` is either a fixed-word refusal or a `not_started` text that was redacted and cut (`index.ts:33-37`, `:108-109`). `still_alive` adds nothing to it.

**2.4 Is the order of the clearing steps right?**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Evidence:** the order is road → drain → wall scratch → folder → release, and release happens only when the drain saw every box gone.

**2.5 Does `still_alive` here agree with decision 17 and pieces 26, 33, 39 and 40?**
- **Verdict:** STANDS on the substance: the same 10-second bound, the path is never reopened in this process, and nothing is collected (`foundation/store/src/index.ts:12-13`).
- **Finding [B]:** SPEC §7 (`work/jobs/20261117-temel/stage-1/piece-32/SPEC.md:172-183`) mentions `still_alive` only as an answer of `close()`. No row tells 39 (which calls `openWall`), 33 or 40 three things:
  - `openWall` itself can now be refused with `wall.still_alive`;
  - the folder is already gone when it is;
  - the path stays taken for the life of the process.
- **Correction required:** add this to those rows.

**2.6 Can an import still be missed?**
- **Verdict:** REFUTED. See 1.3 **[B]**.
- **Older than this range [C]:** `await vi.importActual("../x/helper.ts")` and `vi.importMock(…)`. Neither the tool nor the parser-based tree test reads them, so a helper reached only this way is silently unprotected. None is in the tree today.

**2.7 Can the pattern run for a very long time (catastrophic backtracking)?**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. I found no exponential case: every part of the run starts on a different character, so each position has one reading.
- **Finding [B]:** the cost is quadratic in the number of keywords that share one run.
  - Input: `'import "a" '.repeat(20000)`, then the same at 40000, timed with `Date.now()`. Each keyword's lookahead walks to the end of the text. The old search stopped at the first quote and was linear on this input.
  - The time is not measured. The current tree took 0.79 s.
- **Correction required:** the same bound as 1.3 fixes it.

**2.8 Does it report a path it should not, so that a lock fails wrongly?**
- **Verdict:** REFUTED. **[B]**
- **Finding:** `imports.ts:17-23`. When the keyword itself sits inside a string, the string's closing quote is read as an opening one. The next string's text is then read as code.
  - Input, in `foundation/tests/demo/a.test.ts`:
    ```
    it("can export", () => expect(run("copy from '../../x.ts'")).toBe(false));
    ```
  - Traced result: the second search reports `../../x.ts`; the old search reports nothing relative.
- **Impact:** `foundation/lock/src/making.ts:82-83` refuses the lock: "…imports ../../x.ts, which leaves foundation/tests/". The file imports nothing. The comment at `imports.ts:42-45` ("its path is protected beside the real ones") is not what happens to a found path that leaves the tests.
- **Correction required:**
  - Start the second search only at keywords that stand in code, using one left-to-right pass that skips strings, comments and template strings. Otherwise, say in the comment and in piece 2's SPEC §4 that such a text refuses the lock.
  - Add an "and nothing else" case for this input.

**2.9 Does each failure kind of the seat give the stated value?**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION for three kinds:
  - absent (ENOENT or ENOTDIR at the first look) → `absent` and 0;
  - a directory in its place → `unread`;
  - no permission, on the file or on the home → `unread`.
- **Finding [B]: gone between the two readings.**
  - `foundation/seat/src/disk.ts:73-75` returns the time of a file that stood together with a count of 0 for a file that was never read.
  - The comment beside it says "Gone between the two readings, it holds no name". This is the old excuse, narrowed to ENOENT/ENOTDIR.
  - If a writer replaces the file by deleting and re-creating it, a look that lands in the gap reports 0. `diskFinding` (`disk.ts:89-91`) then counts that 0 as a real reading.
  - No test covers it.
- **Correction required:**
  - On ENOENT after a successful first look, look once more, or answer `unread`.
  - Add a case where the second reading throws ENOENT once.

## 3. The tests

**3.1 The wall's new tests.**
- **Verdict:** STANDS for "can go red". `alive` and `removal` were red on the old code for the right reason (`new-tests-on-the-old-code.out:4-65`), and both spell their expectations as literals. `gone` passes on the old code; it is a guard by design.
- **Finding [B], behaviour with no test:**
  - The path is released when the box is gone: no case reopens it. A fix that never releases the path passes all three tests.
  - A removal that really fails (see 1.1).
  - `still_alive` wrapping a `not_started` refusal: its 300-byte tail, and the absence of the sign-in value.
  - The drain running before the folder is removed.

**3.2 The lock's tests.**
- **Verdict:** STANDS for "can go red". The 10 new cases were red on the old code (`new-tests-on-the-old-code.out:78-97`) and spell their expectations as literals.
- `pure-texts.test.ts:43` and the tree test both pass on the old code, so neither proves the fix. The tree test checks only that the search finds at least what the parser finds; it cannot see a wrong refusal.
- **Finding [B]:** the inputs of 1.3, 2.7 and 2.8 have no case.

**3.3 The seat's test.**
- **Verdict:** REFUTED. **[B]**
- **Finding:** `foundation/seat/tests/disk.test.ts` is run by no command of the repository:
  - the root `package.json:13,18` runs only `tools/tests` and `foundation/tests`;
  - the seat's `package.json` has no script;
  - it is outside `foundation/tsconfig.json:15`, so it is never typechecked.

  It can go red only by hand: `seat-test.out` is one such run. Nothing in the evidence shows it red on the old code.
- **Correction required:**
  - Give it a command and include it in the typecheck.
  - Keep its red run on c9fd98d5's `disk.ts`.
  - Add the "gone between the two readings" case.

## 4. Other comments beside code that swallows an error, in files this range touches

- **[C — when it was written not checked, no git]** `foundation/wall/src/index.ts:54-55`: `void closing.catch(() => {})`, with the comment "The owner can observe ended long before…".
  - Scenario: a wall that ends by itself and whose owner never calls `close()`.
  - Impact: a `still_alive` from the clearing is reported to nobody, and the path stays reserved without anyone being told.
  - This is safe only while every owner calls `close()` (§7 row 39). It is a finding by his order; whether to keep it is his call.
- **[C]** `foundation/seat/src/disk.ts:29-31,36-38`: the walk passes over a directory that vanished (ENOENT/ENOTDIR), with a comment.
  - Reading it, the behaviour is correct: the directory's own path is listed before it is entered (`disk.ts:43`).
  - It is still a comment beside a swallowed error, listed so he can decide.
- `foundation/seat/src/disk.ts:74`: see 2.9.
- `foundation/wall/src/index.ts:110,122`: see 1.1.
- `foundation/lock/src/imports.ts`: no `catch`. Its comment at :42-45 is covered in 2.8.
- **Outside this range's files, not judged:** `foundation/wall/src/boxes.ts:51-54`, `:124-126` and `:133` hold the same pattern.
