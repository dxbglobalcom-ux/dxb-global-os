# Piece 18: the two blind audits compared, every citation checked

I read both reports whole, opened every file at every line the findings rest on, and counted the trial transcript myself. I did not open git, because your brief forbids the git history. So every claim about trees, blobs, hashes or which paths a commit touched is **UNVERIFIED by me**, and I name it where it matters. I ran no tests and did not touch the bench. All paths are relative to `/home/dxb/DxB Global OS/`.

## The A findings: do the citations hold?

- **Sol A1 / Astra A1 (a pinned book's version and needs can change).** Holds.
  - Citations: `PLAN.md:267` ("fixed for its life"), `0013:35-36` (the key is `(id, job_type_id)`, version is outside it), `what-a-job-will-point-at.ts:40` (only the type change is tried), `SPEC-built.md:394-397` and `:438` (piece 19 gets path and hash only).
  - One citation is off: Sol's "open needs change" link points to `what-stays-open.ts:57`, which is the path/hash case. The needs-added case is at `:71`, as Astra cites.
  - Removing a need is never tried, but no constraint stops it: `book_tools` has only its key and its two foreign keys (`0013:44-48`).
  - The two auditors do not contradict each other. Astra adds that renumbering also changes which book `max(version)` picks for new jobs. Sol adds that a version and its needs should be published together, in one step.
- **Sol A2 (the job probe's type is `not null`).** Holds.
  - The probe table has `job_type_id uuid not null` (`what-a-job-will-point-at.ts:16`) and calls itself "whole" (`:10`).
  - Sol's `SPEC:122` link is partly right: the sentence is at `SPEC:129-133`, and it is conditional ("if by an empty type, … a job with no type pins no book").
  - Astra's table of later readers (`ASTRA.md:59`) states the same gap but does not class it A, and adds "reading 'unclear' as an absent type is workable". That is not a contradiction.
- **Sol A3 (a model's maker and name, and a tool's slug, can change).** Holds.
  - The plan's sentence is at `PLAN.md:375-376` (Sol cites `:373`).
  - `SPEC:151-153` holds.
  - In `0013:58-69`, `maker_id` and `maker_ref` are protected only by the unique pair and the foreign key, so they can be updated. In `0012:27,30`, `tools.slug` has only `unique` and the regex.
  - Astra (`ASTRA.md:62`) says an attempt "must keep its model identity if register policy later changes" but raises no finding. No contradiction.
- **Astra A2 (whose seat a need is).** Holds.
  - Citations: `0013:44-47`, `SPEC:146-150`, `BUILD:361-363` ("is born and waits"), `BUILD:490-492` ("where its seat has a check tool").
  - Sol raises the same thing as **class B** (`SOL.md:129`, keep the key and add a separate role relation). The class is the only conflict between them.
  - Astra's side remark that decision 16's phrase "over the rows piece 30 seeds" has the order backwards is supported by the build order: piece 24 is at `BUILD:357`, piece 30 at `:415`.
- **Astra A3 (`tools:test` red in two hook cases).**
  - Citations mostly hold: `tools.out:4` (film file 32/32 green), `:306/:312/:330` (the two R3 cuts at line 25), `battery.out:686`.
  - One link is wrong: Astra cites `verdict.log:24`, which is the typecheck line. The `tools:test` exit 1 is at `:27` and the STOP at `:28`.
  - `verdict-run.sh:4-6,70-71` confirm the film test is the only exception the script allows.
  - Sol E3 says the same facts but classes it **C** (another job's opening text); Astra classes it **A** because the written close rule was not met. Both say neither commit can cause it, but that rests on git, which is **UNVERIFIED by me**. `spec-bootstrap.sh:32` does read `.planning/STATE.md`.

## Every other finding

#1 · both (Sol SQL-3 B / Astra, under the grant point, unclassed) · B · The catalogue comment "an unwalled seat role is given no shell and no file tool" claims more than the database holds; it holds only what the tool rows *declare*. · `0012:47` (also the file header `0012:5-6`); Sol links `0012:35`, the table's first line · HOLDS (decision 12 at `SPEC:111` says "the reach is a declaration") · Add "declared" · **The SQL**: a catalogue comment. Rewriting `0012` changes its hash (`real.snapshot.txt:1139`, `the-rows-that-stand.ts:235`, the twin hash at `:237`) and the snapshot's comment line. The other route is a new chain file.

#2 · Astra · unclassed · "Every slug is unique in the holding" is unique per table only; the auditor plants `aud-planted` in two tables. · `0012:2`, `the-rows.ts:80,82` · HOLDS · Say "per kind of row" · Wording of the contract or record, plus the `0012` header comment (file text only, not catalogue).

#3 · Astra (Sol SQL-4 calls it existing behaviour, not a defect) · unclassed · Decision 10's "a principal that stands for nothing cannot be written" is false: a human with no login, no sign-in and no agent is accepted. · `SPEC:84`, `0012:87`, `what-stays-open.ts:129` · HOLDS · Qualify the sentence · Contract wording.

#4 · Astra (Sol says `...` being accepted matches the contract) · unclassed · §7 says a path is refused "a segment of dots", but `...` passes. · `SPEC:416-417`; `0013:39` refuses only `.` and `..` · HOLDS for §7. §5 is already precise ("one dot or two … a name that only holds dots accepted", `SPEC:298-299`), so Sol is right against §5 and Astra against §7 · Fix §7 · Contract wording.

#5 · both UNVERIFIED (Sol SQL-5 / Astra) · How Unicode spaces (non-breaking space and others) behave in the POSIX classes on the deployed locale. · `0013:39,65`; Sol's `0013:38` is the version check · PARTLY (the regex is as stated; neither ran it) · Run the query each one gives · A run; then contract wording.

#6 · both UNVERIFIED (Sol SQL-5 / Astra) · What a concurrent reader meets during `0012`'s five statements. · `the-chain.md:24-25` (ledger row and file in one transaction), `the-change-over-…test.ts:41-43`, `SPEC:360-361` · HOLDS (stated as a limit, never run) · A two-session run on a disposable instance · A run; no test asked.

#7 · both (Sol B1 11–12 UNVERIFIED / Astra grant point) · The site's browser check written `door` is sound only if the handler's reach really is limited. · `SPEC:100-117` · HOLDS · Pieces 30, 32, 39 and 40 prove handler against row · A later piece's contract.

#8 · both (Sol B1 6–7 / Astra readers table) · Two points: a promotion as a new row must carry continuity and the CEO's model choice; two types sharing an owner role does not prove "one master per office". · `PLAN.md:1128-1129`, `0013:20` · HOLDS · Piece 24 picks one master at birth; the lifecycle door links the successor · Later contract (24, stage 2).

#9 · both (Sol B1 14–15 / Astra on thinness) · "Highest version is in force" is sound only if signing and withdrawal are controlled; there is no status column for them. · `SPEC:414-415`, `0013:27-28` · HOLDS · The publishing door owns it; tied to A1 · Later contract (19, 30, stage 3).

#10 · both (Sol B1 18 / Astra tier point) · Tier does not prove a measurement or equality per task; on a tie the assignment must name the exact model. · `SPEC:156-165`, `PLAN.md:955-958` · HOLDS · Piece 37 binds the measurement source and the tie rule · Later contract.

#11 · Astra · unclassed · The first seeded worker's home department needs a dated origin. · `SPEC:67-70` (home is a column; its start is the door's event) · HOLDS · Record it with the first seed · Later contract (30, stage 2).

#12 · both (Sol B / Astra B) · T1.12 does not prove "owner alone" across every login. · `workers/cases/nobody-but-the-owner.ts`: direct ACL for every role at `:50-60`; effective privileges for nine named roles only at `:63-73,95`; the all-login sweep is SELECT only at `:173-184` · HOLDS. My addition: a direct grant to any role is caught at `:53-57`. What escapes is an effective-only write through membership (for example `pg_write_all_data`, or membership in `os_owner`) · Narrow the claim (`SPEC:312-313`, §3 `:220`) or add an all-login, all-privilege sweep · Contract wording, or a test case in `workers/cases/nobody-but-the-owner.ts` (run by `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts`).

#13 · Sol UNVERIFIED (Astra makes a related remark) · Tables are found by `xmin`, which cannot attribute a table made in a subtransaction. Astra: the complement assertion comes from the same catalogue universe, so it proves nothing independent. · `:34` (`l.xmin = d.xmin`), `:131` · HOLDS. `0012` and `0013` have no `DO` blocks (I read both whole), so nothing is missed today · Sol's probe run · A run; optionally a test case in the same file.

#14 · both (Sol B / Astra B) · The OPEN model case reads only the final row, so a no-op middle update would still pass. · `what-stays-open.ts:100-114` · HOLDS. The tier-10 step is never seen either · Read after each step, or assert `RETURNING` · Test case in `workers/cases/what-stays-open.ts`.

#15 · Astra · B · The OPEN header promises every case becomes a refusal, but some will become valid acts. · The promise is at `what-stays-open.ts:12-13` (cited `:6`) · PARTLY (right text, wrong line) · Reword the header · Comment in `workers/cases/what-stays-open.ts`.

#16 · Sol · B · "Unpinned version removed" is proved only for a version with no needs. · `what-stays-open.ts:86-98` (no `book_tools` row; a version with needs would be refused by `book_tools_book_id_fkey`, `0013:45`) · HOLDS · Put the condition in the title · Test title in the same file.

#17 · both (Sol C1 B / Astra B) · `committed()` commits before the caller checks the answers, so a refused fourth insert leaves three committed rows. · `shape/fixtures/the-owners-acts.ts:120-141`; caller at `no-session-is-answered-an-agents-row.ts:94-102` (Astra's `:89` is the line before the try) · HOLDS. Sol's sub-point holds: if `:95` fails, the `finally` runs, but `:101-102` are skipped. Astra's sub-point holds: cleanup deletes all four keys whether or not setup wrote them. Astra's mitigation holds: `afterAll` destroys the instance (`the-agents-principal-on-a-fresh-instance.test.ts:40-43`) · Check setup before commit; make cleanup idempotent and report it · Test case in `workers/cases/no-session-is-answered-an-agents-row.ts`. Sol's version, changing `committed()`, is a change in a **locked directory** (`shape/fixtures`, lock `piece-17`).

#18 · both (Sol C4 B / Astra B) · The sign-in can reach a printed line on a failure path. · T1: `the-agents-principal-on-a-fresh-instance.test.ts:66` passes the raw CEO line and its tail as the message. T3: `the-rows-that-stand.ts:99-100` masks by row ID (Astra cites `:98`); Sol cites `:89`, the doc line above `withoutHim` at `:93-96` · HOLDS for T1 and for the T3 row helper. **Sol's text-diff scenario is weaker than stated:** `withoutHim` masks the bound value anywhere in the text, so `test.ts:90` can print only a *different* value, not his. **Neither auditor cites** the same by-row pattern at `workers/cases/the-agents-principal.ts:27-28` · Mask the value everywhere; compare as a boolean · Test files in `workers/`.

#19 · both (Sol C3 B / Astra, in its T3 paragraph, unclassed) · All six T3 refusals use one agent, so if the first is wrongly accepted the other five hit the unique key instead. · `the-change-over-…test.ts:96-112`; `T3-report.md:95-98` shows it happened (`23505 principals_agent_id_key`) · HOLDS · Give each row its own agent, or roll back each attempt · Test case in `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`.

#20 · both (Sol C2 B / Astra B) · The file-11 root copies *today's* function and vocabulary bytes, and the no-bench test compares the copy with that same source. · `the-rows-that-stand.ts:52-59` (Astra cites `:46`), `the-rows-that-stand-without-the-bench.test.ts:108` · HOLDS. My addition: the file-11 snapshot holds 223 `function-body` and 21 `reference` lines, so a later rewrite turns twin one **red** at `a-rule…test.ts:129-130`. That is a false red, not a false green · Pin those bytes or their hashes to the file-11 revision · Fixture in `workers/fixtures` plus expected bytes.

#21 · Sol (C2) · B · Twin one's command-line case checks the message and exit 1, not the SQLSTATE. · `a-rule…test.ts:77` · HOLDS. `TRIAL-2.md:19` carries `23514` separately, as Astra notes; Astra asks nothing · Check the SQLSTATE in a structured way · Test case in `workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts`.

#22 · both (Astra B / Sol E1, a correction only) · The red checks ran with `--rev HEAD` while HEAD moved. · `verdict-run.sh:41-43`; `verdict.log:19-21` (candidate `abd95338b3` for piece 18, `771626700c` for 15 and 6) · HOLDS. That the trees are equal under `db/` and `foundation` is **UNVERIFIED by me** · Pass the captured commit; rerun if exact-revision red evidence is needed · Record or evidence script.

#23 · Astra B (Sol E4 in part) · The transcript overclaims: not every statement is listed, and some expectations give only the SQLSTATE. · `trial-2-cases.txt`. My counts: 213 `[MATCH]`, 3 `[RECORD]`. The 8 entries with no `sql` line are D1, R1, G1, G2, P1, J1, N1a, M1a, but their statements stand in the `SETUP:` block at `:698-709`. M7a at `:935` expects only `23503`. P13 at `:720` records "DIFFERS" · PARTLY (the 8 are setup statements, so not missing) · Qualify `SPEC:200,258` · Contract wording.

#24 · both UNVERIFIED (Sol E4 / Astra) · "Every text equalled at first check" and "no server warning" are the authors' word; nothing in the evidence proves them. · `T2-report.md:132`; `TRIAL.md:27-28` (the *first* trial's log); `SPEC:225`; `trial-2-cases.txt:1` says "notices 0" for the cases session, not the server log · HOLDS · Keep the raw first output, or rerun with the server log · Record or a run.

#25 · Sol (T1.6–7, "B, fixed in commit") / Astra remark 2 · The HTTP "200 false" cannot show "nobody". · `SPEC:455` (§9 correction) · Astra's "apply it to the case title" **DOES NOT HOLD**: the title at `no-session…ts:65` already says "200 false". The old wording survives at **`SPEC:291`** ("a second account nobody") · Fix §5 `:291` · Contract wording.

#26 · Astra · unclassed · No case accepts a slug that starts with a digit, though the regex allows it. · `the-departments.ts:32` (the helper prefixes `t1-2-`, `the-workers.ts:21`) · HOLDS · Add a positive case · Test case in `workers/cases/the-departments.ts` (and the other ordinary slugs).

#27 · Astra · no correction asked · `set constraints all immediate` can never go red here, because every constraint is non-deferrable. · `0012`/`0013`; the snapshot says `deferrable f` · HOLDS · None.

#28 · Astra · no correction asked · The "nothing left" case passes even if the planting case never ran. · `the-agents-principal.ts:93-`; the planting case asserts itself at `no-session…ts:96` · HOLDS · None.

#29 · Astra · C · BUILD contradicts itself on when the needs check runs. · `BUILD:601-602` ("moved from the birth to the move into working") against `BUILD:361-363` and `PLAN.md:1162-1163` (check at birth and again at working) · HOLDS · Correct the summary line · Record (BUILD).

#30 · Sol (F) · C · Piece 24 meets the `external` principal two pieces before piece 26 gives it a rule. · `BUILD:370` (the mail from an authorised contact; Sol cites `:366`), `BUILD:639`, `SPEC:423-425` (already named) · HOLDS · Piece 24's contract defines the giver's identity · Later contract.

## (1) Citations that do not hold, or misreadings

- **Astra remark 2 (#25):** the case title already says "200 false". The stale wording is at `SPEC:291`, not in the test.
- **Astra B transcript (#23):** the 8 "no SQL" entries have their statements in the `SETUP:` block at `trial-2-cases.txt:698-709`.
- **Sol C4 (#18):** a wrong value in the T3 text diff cannot print his sign-in, because `withoutHim` masks the bound value everywhere. Only Astra's by-row path, and the unflagged `the-agents-principal.ts:27-28`, can print it.
- **Sol T1.1–T1.5 miscount:** Sol says "three helper `UNIQUE (id, …)` keys going to the grant". The SQL has **four** such keys (`tools_id_reach_key`, `seat_roles_id_wall_key`, `agents_id_seat_role_key`, `books_id_job_type_key`), and only **two** feed the grant. Astra's "four" is right.
- **Line offsets (the content holds):**
  - Sol: `0012:35`→`:47`; `0013:38`→`:39`; `what-stays-open.ts:57`→`:71` (in A1); `SPEC:122`→`:129-133`; `SPEC:346`→`:360-361`; `BUILD:366`→`:370`; `the-rows-that-stand.ts:89`→`:93`.
  - Astra: `verdict.log:24`→`:27-28`; `the-rows-that-stand.ts:46`→`:52-59`; `:98`→`:100`; `what-stays-open.ts:6`→`:12-13`; `0008:13`→`:18-25`.
- **Contradiction (#4):** Sol says the path rules match the contract; Astra says §7 is broader. Both are right, against different sections.

## (2) Findings that ask to change the SQL or a key

- **#1, the wall comment:** the only change asked of these two files' text. It is a comment, not a constraint. Editing `0012` moves its ledger hash and the twin hash, so it may be better done in a new file.
- **#2:** the `0012:2` header comment is file text only; nothing in the catalogue changes.
- **A1:** no key change. Neither auditor asks to change `books`; both say the `(id, job_type_id)` foreign key stays.
  - Scenario is real: only `books_version_check (>0)` and `books_job_type_version_key` constrain `version`, so `update … set version = 99` passes.
  - `book_tools` insert and delete are limited only by its key and the two foreign keys.
- **A3:** no key change ("the existing UUID keys carry both ways"). Real: `maker_id`, `maker_ref` and `tools.slug` can all be updated.
- **Astra A2 / Sol F2:** the only possible key change, `book_tools`'s primary key, and only if piece 24 decides the role lives in that table. Sol's alternative (a separate relation) keeps the key. Real: `book_tools` has exactly `(book_id, tool_id)`.
- **Sol A2:** a CHECK on piece 20's own table, not on these. MATCH SIMPLE skipping a null is real; the case's own comment says so (`what-a-job-will-point-at.ts:11-12`).
- **The grant rule:** neither auditor found a breaking sequence. My reading of `0012:52-61` agrees, and trial G13–G16 (`trial-2-cases.txt:213-`) backs it.

## (3) Tests that can leave rows behind, print his sign-in, or pass when they should fail

- **Rows left behind:**
  - `no-session-is-answered-an-agents-row.ts:94-102` with `the-owners-acts.ts:128-132`: confirmed in the code. It is limited to that module's own instance, which `afterAll` destroys (`…on-a-fresh-instance.test.ts:40-43`), and leftovers turn `whatTheCasesTookBack` red.
  - `the-road-to-file-eleven.ts:65-66`: leaves the second human row on purpose, on its own instance.
- **Can print the sign-in:**
  - `the-agents-principal-on-a-fresh-instance.test.ts:66`: confirmed; the raw line and its tail go to the failure message.
  - `the-rows-that-stand.ts:100`: confirmed; masks only the CEO's row.
  - `cases/the-agents-principal.ts:27-28`: same pattern, cited by neither auditor.
  - Safe: `the-road-to-file-eleven.ts:57-58` (boolean plus masked output), `theRowsKept` at `:174-177`, and the text diff at `test.ts:90`, all of which mask the bound value everywhere in the text.
- **Can pass when they should fail:**
  - `what-stays-open.ts:107-113`: confirmed (middle states never read).
  - The `set constraints all immediate` acts: they can never be red.
  - `nobody-but-the-owner.ts:131`: the complement comes from the same catalogue reading.
  - `the-rows-that-stand-without-the-bench.test.ts:108`: compares the copy with its own source, but drift then shows as red at `a-rule…:129-130`.
  - `whatTheCasesTookBack`: green if planting never ran; covered by `no-session…:96`.
  - The T3 shared agent (`test.ts:96-112`) still goes red; only the diagnosis of rows two to six depends on the first.

**Not done:** I did not open git, so the tree, blob, hash and "touched paths" claims of both auditors are unchecked by me. Nothing was run, so #5, #6, #13 and #24 stay UNVERIFIED as the auditors left them.

Reports compared: `.planning/quick/20261117-temel/stage-1/piece-18/SOL.md` and `.planning/quick/20261117-temel/stage-1/piece-18/ASTRA.md`.
