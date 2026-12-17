**Report on the tests for §5 W, A, T and L of piece 25 (my half)**

**Scope.**
- **Read whole:** SPEC.md, TG-report.md, all seven of my case files (`reports.ts`, `decisions.ts`, `competing.ts`, `slices.ts`, `catalogue.ts`, `permissions.ts`, `row-probes.ts`), both test files (`migration-on-a-fresh-instance.test.ts`, `without-the-bench.test.ts`), and the fixtures they use: `answers.ts`, `rulings.ts`, `first.ts`, `watch.ts`, `gate.ts`, `columns.ts`, `brief.ts`, `chain-files.ts`. Followed outside the folder: `birth/fixtures/{scene,work,files,files-sql,part-opening}.ts`, `runs/fixtures/stage.ts`, `desk/fixtures/{barrier,slice,desk}.ts`, `memory/fixtures/doors.ts`. Database code read: `desk_read`, `desk_write`, `fn_desk_write`, `fn_run_may_act`, `needs_sweep`, `job_transition`, `job_open`, `fn_event`, `fn_look`, `broadcast`.
- **Searched only:** `part_transition`, `fn_part_open` (the tail), `fn_client_card`, the schema files 0008/0010/0016/0018/0020, `samples.ts`, `law/fixtures/work.ts`, `table-probes.ts`, and lines 30–69 of `allowance.ts`.
- **Not read:** `files-controls.ts`, `files-questions.ts`, `memory/fixtures/source.ts`, `identity/fixtures/the-platform.ts`, `instance.ts`.
- **Ran:** `pnpm -s foundation:typecheck` exits 0. Two scripts in `/tmp/halal-read/` recompute the answer-body lengths and the 20,000 slice.
- **Not run:** no instance and nothing on the bench, so the runtime claims below are reasoned, not observed.

## 1. §5 sentences in my half → the case that holds them

| §5 sentence | Case | State |
|---|---|---|
| W `clear` | W3 `reports.ts:110-113` | held |
| W `doubt` with a ruling / without one | W5 named/unnamed `:151-186`, W2 `:97` | held |
| W each shape alone | W2 `:78-93` (accepts either 22023 or the lookup refusal for a malformed key or number) | held |
| W a ruling withdrawn / replaced / of the other reach / unknown | W1 `:58`, `:53-54`, `:51` (`mox`), W9 `:210` (`nilva`); W1 `:49` (`vox`) | held |
| W rulings changed between reading and report | W1 `:49,55,59`; W7 `competing.ts:48-79` | held, but WEAK for an unnamed doubt (defect a3) |
| W the last withdrawn | W1 `:63-65` | held |
| W another part's run | W3 `:118-120`, which uses only the master's **work** part | WEAK (defect a2) |
| W another service's run, at once while the job is held | W4 `:128-145` | held |
| W an ended run / an agent suspended | W3 `:117,124` / `:106-108` | held |
| W the same report twice; another | W3 `:114-115`, W5 `:160-165`, W2 `:99` | held |
| W after a doubt nothing is claimed, the run can end, the part is `done` | W5 `:166-169` | held |
| W the very question he allowed / another under the same ruling / both without a ruling | W5 `:173`, `:174`, unnamed `:182` | held; named allowance against a later unnamed doubt is MISSING (defect a1) |
| W `rulings_read` holds no term | W1 field list `:45`, `locations` `:104,125,185` | held |
| A allowed: the sweep resumes; every worker's slice has the line at 20,000 and at the fullest desk | A7, W5; A12 both seats, A15 | held |
| A refused: `cancelled`, the open run's end answered `job_ended` | A7 `:219-223`, A10 | held |
| A by anyone else | A1 | held |
| A twice the same / the other way / two at once, both endings | A7 `:211-213`, A2 `:92`; A9 | held |
| A a job ended before the answer | A3 `:107-110` | held |
| A no question, at the door and at the key | A3 `:100-106` | held |
| A two questions → one entry; the oldest left out and counted | A12, A13 | held |
| A resume with the question open / entering the wait with none | A4 `:120-123`, A6 / A4 `:120,138` | held |
| A a tool lacking: alert, still waiting; the tool given: `resumed` | A4 `:126-137` | held; WEAK on the `lacking` count (only one tool) |
| A an allowed subject's words in a second order: asked anew | `allowance.ts:60` (B6, the other reader's file) | held |
| A a worker writes an `answer` | A12 `:48-50,75-79` | held |
| T 0021 over ended jobs, over an open one | migration test `:103-136` | held |
| T each column empty alone; each check at its name | `row-probes.ts` (empty/probe), `catalogue.ts` grid | held |
| L only the named writers; terms read by fn_screen, ruling_write and the guard alone; no seeds | `without-the-bench.test.ts:55-110,184-192` | held (over-strict, defect b2) |
| M every birth scene needs a ruling and a screening-first type, in a shared fixture | `first.ts` exists | fixture held; moving the older suites is MISSING (the separate M pass, not done) |
| M cases of pieces 20/24 that enter or end a `ruling` wait | — | MISSING (M pass) |

## 2. Defects, gravest first

**(a) Wrong doors that would pass**

- **a1. A named allowance silences a later unnamed doubt with the same words.**
  - The door: in `answered_already`, an unnamed doubt matches any allowed question with the same `about`.
  - Why it passes: the named W5 never reports unnamed. The unnamed W5 only goes unnamed→named (`:183`), which correctly answers asked.
  - Effect: a worker's doubt about another ruling never reaches him. That is the gravest gap in my half.
  - Repair: in the named variant, after `:181`, add `ask(w, retry, { ruling: null, ruling_at: moved.number })` and expect `asked`.
- **a2. `screen.other_part` decided by `kind='check'` instead of by the rule `halal.screen`.**
  - W3 tests only a `work` part, so a quality-check run can call both doors and its doubt sends the job into the ruling wait.
  - Repair: open a `check/class` part (e.g. `quality.review` on `otherSeat`), take its run, and expect `screen.other_part` from both doors.
- **a3. `rulings_moved` skipped for unnamed doubts.**
  - The stale reports in W1 are named (`:49`) or clear (`:59`).
  - Repair: at W1 `:55`, add `deny(report(s, { ruling: null, ruling_at: s.at }), "screen.rulings_moved")`.
- **a4. `job.ruling_open`'s "no question at all" applied to every wait.**
  - That would strand any `choice`/`approval`/`release` job that never had a question.
  - A5 parks three such jobs and never resumes one.
  - Repair: in A5, resume the `choice` job via `job_transition(…, 'working')` and expect success.
- **a5. `lacking` counted as "1 if any".**
  - A4 has exactly one lacking tool, so a wrong unit or a constant passes.
  - Repair: `version(w, [w.seat, w.otherSeat])` and expect 2.

**(b) Right doors that would go red**

- **b1. `row-probes.ts:67` — integer overflow.**
  - `{ base: 2147483647, version: 1 }`. The literal spelling of the contract, `check (version = base + 1)`, raises 22003 (integer out of range), not 23514. Postgres adds before it compares.
  - Repair: accept 22003, or probe with `base: 2147483646`.
- **b2. `chain-files.ts:32-37, 45-55` — the scan calls a right spelling a reader of the terms.**
  - Any `ruling_terms` token in a function file other than the three is flagged. That includes a `comment on function … is '…os.ruling_terms…'`: every literal containing "ruling" is re-scanned as SQL.
  - In the schema, `revoke/grant … on table os.ruling_terms` is flagged (its first word is not create/alter/comment/lock), and so is any comment literal holding "from … ruling_terms".
  - Repair: do not re-scan `comment on` literals, and exempt grant/revoke.
- **b3. `first.ts:22-25` — `ready()` is fragile.**
  - It writes `zunex` at base 0 in every scene. Once anything in the same instance withdraws it (`answers.ts:33-34` withdraws every ruling in force), every later `ready()` gets `ruling.moved_on`.
  - It is green today: the birth instance never withdraws `zunex`, and the worker instance does not use `ready`. It will break the M pass if older suites mix the two.
  - It also needs his sign-in in every instance that uses it.
  - Repair: read the in-force version and write on that base.
- **b4. The "read first" check of the migration test (`:81-87`).**
  - It assumes `applyChain` itself reads nothing from `os.jobs` before the file runs. UNVERIFIED.
- **Checked by hand and correct: A15 (the 20,000 slice).**
  - Available = 20,000 − 600 = 19,400.
  - Spec row 280; its body 603 is allowed because 280 + 603 + 18,517 sheltered after = 19,400 exactly.
  - Answer 102 (body 1,119 withheld, so `whole` is false), card 102, brief 280, terms 113, 40×280, plan 280, handover 280: 13,240 so far.
  - Check note 49: 13,240 + 280 + 6,160 = 19,680 > 19,400, so it is left out. The 22 newer notes bring it to 19,400. The result row (80) is left out.
  - 19,400 + 2×80 notices = **19,560**, matching the test (my simulation agrees). Sheltering 23 notes instead withholds the spec body, so the test catches it.
  - The answer-body lengths 130 and 219 are correct. In A13 five answers are 6,976 characters and six are 8,366. The comment "exceeds 1,390" is wrong (each is 1,388) but harmless.
- **Rest of the scene walk:** no other red found. Checked:
  - Checks are evaluated in name order, before the keys.
  - The `run_check` and `one_answer_idx` probes hold.
  - fn_keep's trigger type is 58 and the signing guard's is 5, as in 0020.
  - Every probed key exists on its target (`runs_job_part_id_key`, `clients_company_id_key`).
  - The blocking `job(w)` jobs carry `w.client`, so only the expected key fails.
  - Replacing an `answer` with a `decision` gives 22023 from `fn_desk_write` ("replace only an entry of the same kind").

## 3. Wrong doors beyond the report's 22

1. Sweep treats a ruling wait with no question as "all allowed" → A6.
2. Sweep resumes once *any* question is allowed → A16, commit ending.
3. Sweep checks the open question only after taking the lock → A11's first no-wait sweep (it would answer `again`).
4. Sweep moves a ruling wait with an unmet need to `waiting/need` → A4 `nothing` at `:134`.
5. His yes moves the job to `working` itself → A7 `:215`, A4 `:135`.
6. His no cancels as the service, not as him → A7 `:220`.
7. A replay of his answer wakes the engine again → A9 same/commit (exactly one wake).
8. Job locked before the screening → A10 (answer second) plus L.
9. Screening locked FOR UPDATE → A10's `locked()`.
10. `answered_already` matches across jobs of the same client → A14.
11. `answered_already` ignores the ruling's version → W5 `:183`.
12. `rulings_read` ordered by number, or by locale collation → W1 (`zo-a`/`zo0`), A17.
13. `ruling_at` = the highest number among rulings that reach the job → W1 `:48`.
14. `fn_answers` measures bytes → A13 (would keep 1, not 5).
15. `fn_answers` oldest first → A12 `:66`.
16. Headline counts only the worker's questions → A17 ("2").
17. Answer rulings taken from those in force now → A17.
18. Answer not sheltered, or 23 check notes sheltered → A15.
19. `screen.answered` alert always raised → A7 `:206`; never raised → A4 `:130`.
20. `job.no_question` checks only whether a screening exists → A4 `:138`.
21. A clear writes an event or a look → W3 `:112`.
22. A doubt event on the company topic → `looks()` in W5.
23. 0021 counts any screening part in the instance → migration test, the `bare` job.
24. 0021 treats `delivered` as open → migration test `:118`.
25. A worker may write an `answer` entry → A12.
26. The cases in §2a1–a5 → **none catches them**.
27. A doubt while the job is already waiting on choice → **none** (see §4 item 3).

## 4. Where the contract lets two faithful writers differ

1. **Who signs a worker's report.** The tests (`reports.ts:21-34`) pin `screened_by` and the event's actor to the agent's principal. The house supports it (the actor from `fn_run_may_act`), but §2.8 never says it; a writer using the service's principal goes red. Write it in.
2. **What `shape_check` holds.** `row-probes.ts:136-145` requires every "given exactly / empty" rule (a client brief's `source_id`, `follows` on an allowed row, `about`) to live inside `screenings_shape_check` by name. A writer copying the births' `job_births_outside_check` names it differently.
3. **A doubt while the job already waits on choice, approval, release or need.** "The job's move to `waiting` on `ruling`" meets `job.no_such_move`. One writer raises (the seat breaks at its cap and the job is stranded); another skips the move. Decide it.
4. **Resuming while a run is still open.** The contract's literal words say yes, and A11 (`:255, :267`) pins it, since its run never ends. A writer copying the working-branch rule "no open run" goes red.
5. **The `at` field of `fn_answers`.** The tests use `decided_at`; the question's time is equally "an at".
6. **`more`.** A newest-first prefix, or skipping one oversized older answer? A13 cannot tell them apart.
7. **The unit of `lacking`** (rows of `fn_needs_unmet`?).
8. **"Ends by his answer alone" against cancelling.** Decision 15 constrains only the move to `working`. Any actor can still cancel a ruling wait.
9. **Replay identity of `screen_report`.** "The same" is read by W5 `:165` to include `ruling_at`.
10. **The version check's spelling** (b1): the contract should say it must be safe at the integer limit, or the test should stop probing it.

The files that matter most for the decisions: `/home/dxb/DxB Global OS/foundation/tests/halal/cases/reports.ts`, `/home/dxb/DxB Global OS/foundation/tests/halal/cases/row-probes.ts`, `/home/dxb/DxB Global OS/foundation/tests/halal/fixtures/chain-files.ts`, `/home/dxb/DxB Global OS/foundation/tests/halal/fixtures/first.ts`, `/home/dxb/DxB Global OS/foundation/tests/halal/cases/decisions.ts`.