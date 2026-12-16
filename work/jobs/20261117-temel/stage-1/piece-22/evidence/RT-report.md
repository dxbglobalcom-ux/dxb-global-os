I've finished checking piece 22's tests against the contract. The tests hold the contract well. One real gap must be closed before the lock: a wrong door that lets only the run that wrote a handover, open item or ordinary note replace it passes every case. Six smaller items follow.

# RT hand report: piece 22's tests against SPEC §5

## A. What must change before the tests are locked (ranked)

**1. MISSING: a later run of the same part replacing that part's handover, open item or ordinary note.**
- **Contract:** decision 6's table. For `result` and `handover`, who replaces is "a run of that part". For `note` and `open_item` it is "a run of the part that wrote it". §5 T says "Each cell of decision 6's table, taken".
- **What the tests do:** every replacement of a handover, an open item or an ordinary note is made by the same run that wrote it:
  - `slice.ts:68` (29→30, `r.run`)
  - `slice.ts:34,36,123-124` (owner run)
  - `writers.ts:58-66` (`own`→`newer`, same run)
  - `very-large-desk.test.ts:84` (owner run)
- **Where a later run is used:** only for results (`expired.ts` "E A lost run cannot replay…", `slice.ts` 053) and for check/walk notes (`writers.ts` 031/032).
- **The wrong door that passes:** "who may replace = the very run that wrote it" for handover, note and open item. A part done again could then never replace its predecessor's handover. Confirmed by grep over all `replaces` uses.
- **Correction:** in `slice.ts` `earlier()` (after `take`), have the new run `r` replace handover 1 and assert the number. In `writers.ts` 033, end `other.run`, take its part again, and have the new run replace and then close its earlier note and open item.

**2. IN PART: `pages.ts` 063–066 "S Page two keeps entry 51 after another run closes 1 in …".**
- **Contract:** §5 S: "the first item closed by another run".
- **What the test does:** `fill()` pages as `owner.run` and closes entry 1 with that same `owner.run` (`pages.ts:27,31,32`). The title promises more than the body proves.
- **Correction:** read the pages as a different run of the job, for example `author`, which may page every section, and keep `owner.run` as the closer.

**3. IN PART (titles): `without-the-bench.test.ts` 182–188.**
- 182–184 say "Direct writes to X belong only to its named writers". 185–188 say "functions/desk_X.sql locks the job before the act check…".
- Their bodies only inspect planted text under those file names. They pass with the code absent. Only 192 reads the real files.
- **Correction:** rename them as controls, for example "L planted control: a door that asks before it locks is caught". Or make 185–188 also inspect the real file, so they stay red until the code exists.

**4. Stricter than the contract: `separation.ts:94-100` (`serverFields` equality).**
- **Contract:** §5 T: "Another job's part and one that does not exist: the same code and the same words."
- **What the test does:** it also requires an identical `where`, which is the PL/pgSQL line, plus `file`, `line` and `routine`. A door that raises the same words from two places goes red.
- The stricter form is the safer one, and the lead's TA brief asked for it. **Correction:** put "and every field the server sends" into SPEC §5 T rather than narrowing the test.

**5. Gap in the contract that a right door can fall into: the words of a refusal.**
- **Contract:** decision 7 step 4 says the message "says which of them is meant". It gives no words.
- **What the tests require:**
  - `fixtures/desk.ts:100-103` and `validation.ts:148-177` require `/replac|predecessor|previous|prior|supersed/`, `/input/`, and position words `(2|second|two|2nd)`.
  - `barrier.ts:109-111` requires no `\binputs?\b` in a "replaced" refusal.
  - The house `checkExplanation` (`runs/fixtures/explanation.ts:138-151`) rejects status words such as done, closed, ready, working, refused, need and failed in every desk refusal, unless the caller supplied them.
- So "the entry it succeeds is gone" or "…was closed" from a right door turns red.
- **Correction:** fix the phrases in SPEC decision 7 and 16 (for example "the entry replaced" and "input N"), and name the protected-words rule.

**6. Assumption to confirm or drop: `rows.ts:122-131` ("R brief with and without part, run, body and closing successor").**
- The case asserts that `desk_entries_run_check` *allows* a brief with a full run pair.
- **Contract:** decision 1: "Both or neither; neither only on a brief or a spec". The literal formula allows it, but nothing decides that a brief may carry a run.
- **Correction:** the lead decides in SPEC, or the probe goes.

**7. Errors in `TA-report.md` only (no test change):**
- §3 says R = 22. The titles give R = 20. Its family table sums to 188 against the stated 186.
- Verified by `grep … TA-titles.txt | awk | uniq -c`: C 78, D 4, E 19, L 12, P 6, R 20, S 25, T 22 (total 186 contract cases, 192 registrations).

No expected number is wrong. No name, type, column order, constraint name or code contradicts the contract (§B below).

## B. Every case against the contract (task 2)

**Names checked against SPEC §2, nothing found:**
- `rows-catalogue.ts:5-37`: all ten foreign keys, the nine primary/unique keys, columns and types.
- `doors.ts:5-12`: the five signatures and answer columns in order, matching decisions 9, 12 and 13.
- `rows-catalogue.ts:125`: trigger type 58 (BEFORE, statement level), consistent with `fn_keep.sql:14`.
- `rows.ts:293`: the keeper's message prefix, from `fn_keep.sql:18`.
- `expired.ts` uses the `run.*` rule words and their order: `run.not_yours`, then `run.not_current`, then `run.job_ended`, then `run.agent_not_active`. These come from `fn_run_may_act.sql:40-50`. The re-prefixing into the door's own name is the house pattern in `run_renew.sql:24`.
- The cancellation case's 160 ms limit is below `fn_look`'s 250 ms lock timeout (`fn_look.sql:24`), so it really cancels.

**Decision 11 walked again by my own script** (`/tmp/rt-hand-p22/walk/walk.py`, written from the contract text only). I did not open `sheltered.py`, to keep my walk independent. Every exact sum matches, and so does every handed, headline-only or left-out state:
- 048: 1,195
- 050–052: 337
- 047: 162, 245, 242
- 054: 160
- 055: 19,400, 19,403 and 332
- 056: 19,481 (only #36 left out) and 10,141
- 057–061: 19,560, 12,903, 19,400, 19,301, 19,302 and 19,321
- 062: 19,401, 19,402 and 19,403
- races-read: 248 and 249

By hand:
- The large desk's "5, or 4 with no spec" for 30 checks at 20,000: 12,321 + 280 + 7,000 > 19,400, while 12,120 + 280 + 7,000 = 19,400.
- Its "nothing left out at 400,000": 140,880 is less than half of A (199,700).

**Faults planted in the walk** (`/tmp/rt-hand-p22/walk/mutants.py`). Each changes at least one exact case:
- the 600 left out: 11 cases
- the half rounded up, or not rounded: 056@20001
- no half at all: 4 cases
- M left out: 4
- the row counted in its own M and H: 7
- a body allowed on every row: 5
- the smaller of M and H taken for the larger: 9
- a left-out check without M: 062@20001
- a walk that stops at the first misfit: 4
- the oldest 25 notes sheltered: 062@20001

**Stage sequences:** the order of part moves in 034, 048, 050–053, 067 and 179 agrees with `part_transition.sql:51-54, 73-103, 131`:
- a waiting direct dependent moves to ready by itself;
- a done part cannot be taken back while a part that needs it is working or done;
- attempts reset when a part goes back to waiting.

I read these sequences; I did not run them.

## C. Cases that cannot go red (task 3)

- **The controls, 181–191:** pass with the code absent, by design. They are the planted controls. Only their titles mislead (A.3).
- **Instance cases:** I found none that passes with the door absent. A missing function gives 42883 or a 404, never the expected code.
- **Sessions that never meet:** none passes. Every `meet`/`together` needs the waiter to be seen in `pg_blocking_pids` (`barrier.ts:45-56`). `whileHeld` needs the owner's probe to block.
- **Empty answers:** none passes. Each case that checks an empty result also checks a non-empty one, or the read's row.
- **The wrong rule's error:** the 22023 cases are built so that only one fault exists. I checked each in 024, 037, 038, 040, 041, 070 and 075.

## D. The 41 wrong doors in the TA brief (task 4)

The named cases go red for all 41, by my reading, with three qualifications:
- **#35:** holds, but through the same-run closer (A.2).
- **#21 and #22:** confirmed by the planted faults above.
- **Uncovered:** none of the 41 covers the door in A.1, and no listed case catches it.

I checked the reasoning behind the hard ones:
- **#4:** in the job-wait case the run row must stay free (`expired.ts:128`); in the run-wait case the door must hold exactly NO KEY UPDATE on the job (131-133); and it must hold no desk table lock while it waits (137-140).
- **#5:** a reader without the job lock finishes before release, so `meet` throws.
- **#29:** `one()` over the set difference rejects zero or two rows.
- **#3:** whole-field equality on the refusal.

## E. What the writer assumed (task 5)

TA-report §5, row by row:
1. **Eleven decisions planted by the owner:** works (SPEC §7: the owner can insert). It is a gap SPEC must close, because §5 asks for 51 decisions where the door stops at 40.
2. **Open items in pages for any run:** right (decision 9, `open_item` row).
3. **A brief with a run:** see A.6.
4. **A missing spec's part is empty:** right.
5. **NULL place and NULL arrays:** right.
6. **A replaced input with no body keeps `whole` true:** right.
7. **Unnamed primary keys and the read-time check:** right.
8. **How returns are represented:** right.
9. **Column order and update actions not checked:** right.
10. **Refusal wording:** a gap (A.5).
11–14. **Large-desk sizes, eight rounds, limits of the static reading, exactly three indexes:** right (decision 5).

Assumed but not listed by the writer:
- The door's isolation rule word is `law.read_committed`, as fn_run_may_act raises it. SPEC 22 only says "the isolation"; right through "piece 21's rules hold whole".
- 22023 and 42501 errors from `fn_desk_write` come out through `desk_write` as `os.desk_write:`. Decision 16 states this only for OS001; a gap.
- The look's payload `{id}` is the house's.
- Section words fall under `desk_reads_shape_check`. Right by decision 4's sentence.

## F. Part 1, short table: §5 sentence by sentence

| §5 | Holds it | State |
|---|---|---|
| Preamble (one rule refuses, run by claim, nothing written or sent, brief by a case door, owner-written run said) | `fixtures/desk.ts` refused/birth; 081; pages 063–066 plant | held |
| R kinds with and without part, run, body; another job's part or run; numbers and requests twice | 010–018 | held |
| R the line | 019 | held |
| R second first entries; two decisions and open items; `closes` | 010–017 | held |
| R lengths, blank, line break, edges, every named character, joined emoji, U+200D/U+2060 | 003–006 | held |
| R inputs 0, 21, twice, younger; read shapes; budget without `left_out` and the reverse | 020, 021 | held |
| R checks empty by column; never unknown | 010–018, 021; 009 | held |
| R keepers, truncate, RESTRICT against a spelled list | 022, 008, 007 | held |
| T every cell of decision 6 and the refusals | 025–029, 033, 035, 036, 080 | IN PART (A.1) |
| T owner changed; agentless run's result; check/walk notes; owner closes but never replaces; check spec with a handover; second note | 030, 029, 031–033, 041 | held |
| T lengths in multi-byte letters; brief of 100,000; plan twice; closed decision; spec in six statuses; forty-first decision | 039, 035, 036, 034 | held |
| T same request; inputs; two faults; changed owner asks again; same words; look; failed send; cancellation | 042–046, 038, 040, 030, 071–074 | held |
| S each section alone, what does not stand | 047, 048 (another job's in 071–074) | held |
| S missing things; open items; part done again; missing result | 047, 050–054, 069 | held |
| S old inputs; taken-back result everywhere; entry in two sections | 049, 053, 048, 060, 061 | held |
| S exact slices; turns of the walk; budget ends | 048, 055–062, 070 | held |
| S very large desk | 179 | held |
| S pages recover every left-out row; `desk_at` | 179, budget `recover`, 063–066 | held |
| S 51 items closed by another run | 063–066 | IN PART (A.2) |
| S what a check is not shown; read rows | 067, 068; slice fixture, 054 | held |
| D the four pairs | 071–074 | held |
| E every way a run is over; returning worker | 075–081, 084–086, 089–091, 094–096, 099–101 | held |
| C every race listed | 082–171 | held |
| P | 023, 024, 172–175 | held |
| L | 182–192 | held (192 is the only real-file test; A.3) |

## G. What I read whole, what I only searched, what I could not do

**Read whole:**
- `SPEC.md`, `TA-ASTRA-BRIEF.txt`, `TA-report.md`, `evidence/TA-titles.txt`
- all 22 files under `/home/dxb/DxB Global OS/foundation/tests/desk/`
- `foundation/tests/runs/fixtures/{stage,explanation,instance}.ts`, `foundation/tests/law/fixtures/work.ts`
- `db/functions/fn_run_may_act.sql`, `fn_keep.sql`, `fn_look.sql`

**Only searched or partly read:**
- `part_transition.sql` (lines 84–140 plus a grep)
- `job_transition.sql` and `run_claim.sql` (grep)
- `0016` and `0017` (grep)
- `the-chain.md` (grep for format/EXECUTE)
- `runs/without-the-bench.test.ts` (grep)
- `roles/fixtures/the-run.ts` (REAL_ROOT only)

**Not read:**
- `foundation/tests/runs/cases/*` (the brief's model of form; I read only its fixtures)
- `evidence/T-report.md`, `evidence/slice/sheltered.py` (left aside to keep my walk independent)
- piece 21's SPEC

**Ran:**
- `pnpm -C … -s foundation:typecheck` → exit 0.
- Test 192's `review()` through `node --experimental-strip-types /tmp/rt-hand-p22/l/run.mts` over the real `db/` → `{"missing":[the six files],"issues":[]}`, matching the TA's claim.

**Not run, and therefore unverified:**
- Every instance suite (176 + 4 registrations): forbidden here, no instance.
- The vitest run of `without-the-bench` (cases 181–191): the brief allowed only the typecheck, and vitest writes a cache inside the repo. The TA's claim that "11 passed" is unverified by me.
- Every timing in the cases (the claim's 950 ms bound, the 420 s budget of the very large desk).

The running report is at `/tmp/rt-hand-p22/REPORT.md`.
