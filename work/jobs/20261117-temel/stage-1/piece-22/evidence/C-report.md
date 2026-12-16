I read the corrected contract of piece 22 against all five parts of the brief. It is close but not ready for test-writing. Decision 11 promises something its own formula does not deliver, and §5 S then tests that promise, so a door that follows the formula exactly fails §5 S at 20,000 and 24,000. That is the one A-level finding. There are ten B-level faults or gaps and eleven smaller ones. Nothing lets one desk reach another. No repository file was changed. My scripts and the running notes are in `/tmp/c-hand-p22/`.

# Report — reading hand C, piece 22's corrected contract

## Ranked findings

### A — a promise the formula breaks, so a §5 test cannot be passed

**1. Decision 11 promises the handover and up to 25 check notes "at every budget"; its formula does not deliver it.**
- **Place:** decision 11, SPEC.md:226-229: "What remains then, 7,360, is twenty-six headlines: so the handover and the notes of up to twenty-five checks … are there with their headline at every budget." §5 S, SPEC.md:328-331: "At 20,000, 24,000 and 400,000: … so are the handover and the twenty checks' notes (A8)".
- **Case:** I implemented the formula from its words in `/tmp/c-hand-p22/slice.py` and ran §5 S's large desk on it: 40 decisions with 200-character headlines and 1,000-character bodies, brief 64,000, plan 16,000, 20 inputs, 20 check notes, 50 other notes, 500 needed parts with half missing.

  | Budget | 20,000 | 24,000 | 60,000 | 400,000 |
  |---|---|---|---|---|
  | Check notes handed (out of 20) | 0, or 1 with short spec/brief/plan headlines | 3 to 12, depending on the spec's length | 20 | 20 |
  | Handover | headline | headline | headline | body |

  The handover itself is also left out:
  - at 20,000, with a 7,360-character spec and 40 decisions: `used` reaches 19,400, which equals A;
  - at 24,000, with spec 8,000, an ordinary 3,140-character brief and 40 decisions: 220 characters remain, a headline needs 280.

  The 25th of 25 check notes is lost with only 8 decisions in force: at 20,000 with spec 1,121 and brief 8,000 (I checked this one by hand). At 24,000 the same happens with 15 decisions.
- **Cause:** the 7,360 arithmetic assumes the spec, brief, decisions and plan take headlines only. The formula lets them take bodies until only M remains. When M is at least A/2, the "half" protects nothing beyond M. When the half decides, min(H, A/2) can be smaller than what follows needs.
- **What breaks:** A8's guarantee. A test written from §5 S is red on a right door; a door that keeps the promise has to depart from the formula.
- **Correction:**
  - Sum M over spec, brief, decision, plan, handover and check_note; keep "always" for the first four only.
  - The bound becomes 69 × 280 = 19,320, which fits under the smallest A of 19,400.
  - Tested in `fix_test.py` and `fix_over25.py`: on the adversarial grid and 3,000 random desks at 20,000, 20,001, 24,000, 60,000 and 400,000 there were 0 failures of the sum, the four sections, the handover or any check note when there are 25 or fewer. With 26 to 60 check notes there were also 0 failures, and never fewer than 25 notes handed.
  - When 24 adds the client's card, the bound becomes 70 × 280 = 19,600, over 19,400: either 24 check notes are guaranteed at the floor or the floor moves. 24's row already says the arithmetic is said again.

### B — two answers to one call, a right that cannot be used, or a hand-off that would build wrong

**2. Decision 7, step 4 has no order inside it.**
- **Place:** SPEC.md:151-153, "`desk.no_such_part`, `desk.no_such_entry`: the part, the entry replaced or an input is not on this desk". Two rules and three subjects with no order among them.
- **Case:** the owner writes a spec for another job's part and names input 9999, which does not exist. The text allows either answer. The §5 T case at SPEC.md:315-316 ("the earlier of decision 7's order is named") cannot pin it. Nothing leaks, but one call has two answers.
- **Correction:** 4a the part; 4b the entry replaced; 4c the inputs, in array order.

**3. Decision 9 and decision 11 disagree on a body whose first row held it back.**
- **Place:** SPEC.md:208, "handed at most once, in its first row; in a later one only its headline", against SPEC.md:219-220, "b … where it has one that may be handed and was not handed before".
- **Case:** a decision's body is held back in the `decision` section for lack of room, and the spec also names that decision as an input. Decision 9 gives the input row a headline only; decision 11's words allow the body there. That is two exact slices, and §5 S at SPEC.md:324 ("its body handed above and held back above") must pick one.
- **Correction:** in decision 11, say "b … only in the entry's first row".

**4. "Behind it" in decision 11 has two readings.**
- **Place:** SPEC.md:220.
- **Case:** spec 8,000, brief 3,140, 40 decisions, at 20,000. Reading "the rows after it": handover 0, check notes 0/20. Reading "including the row itself": handover 1, notes 3/20. The hand-worked slices of §5 S depend on which.
- **Correction:** write "over the rows after it".

**5. The owner cannot close an ordinary note addressed to the part its own run works.**
- **Place:** decision 1, SPEC.md:42: `desk_entries_run_check`, "on a `note` it is another". The same appears as a shape refusal in decision 7.1 ("a note to its own part"). This collides with decision 6, SPEC.md:124 and :132: "Any other note the owner may settle too".
- **Mechanism:** a closing note keeps the replaced note's part, because `desk_entries_replaces_part_fkey` requires it. It takes the closer's run's part as `from_part`. So when the closer works the addressee part, the closing row is refused.
- **Case:** a worker on part W writes a note to the owner's plan part X. W is done, and decision 6 itself says "its author's part may never run again". While the owner works only X, it cannot close the note, and the note stands in every slice of X. That is B4's state again.
- **Correction:** hold "another" only on a note that does not close, both in the check and in the shape rule.

**6. The owner may replace another part's note, which breaks decision 3.**
- **Place:** decision 6's table, SPEC.md:124; decision 3, SPEC.md:84-86 ("One note in force from one part to another"); step 7, SPEC.md:159, which is asked only when "nothing is named as replaced".
- **Case:** the owner's part O already has note N1 in force to part X. Part P, which is not a check, has note N2 to X. The owner replaces N2 with its own N3, from O to X. Step 7 is not asked of a replacement, so two notes from O to X stand.
- **A second effect:** the line's author becomes O. "A run of the part that wrote it" then names O, and P can no longer close its own line. The same happens with open items.
- **Correction:** the owner settles another part's note or open item by closing it only, never by replacing it with text of its own.

**7. A6 is met only in part: an input row carries no `outcome`.**
- **Place:** SPEC.md:199, where `outcome` is given "for `handover`, `own_result`" only.
- **Case:** a spec names a result as an input, and the run that wrote that result broke. The slice hands the body with no outcome. (`desk_open` and `desk_headlines` do carry `outcome`.)
- **Correction:** give `outcome` on every row whose entry a run wrote.

**8. Pieces 25 and 27: his ruling or choice written on the desk has no kind.**
- **Place:** SPEC.md:400 names only `desk_entries_run_check`.
- **What breaks:** if it is written as a `decision`, the table at SPEC.md:121 lets the owner's run (an agent) replace or close it. It would also count toward the forty, so step 8 (SPEC.md:161) would refuse his own record when forty stand.
- **Correction:** give it a kind of its own, which no run replaces or closes and which the forty do not count.

**9. Piece 24: every birth entry gets the same request.**
- **Place:** SPEC.md:399: "its request the source's own key made a uuid … the first parts' specs the same way".
- **What breaks:** read whole, the brief and the first spec carry one request. With `desk_entries_request_key (job_id, request_id)` and decision 7.3, the spec is refused as `desk.request_reused`, so the birth never commits, and a replay of the birth fails the same way.
- **Correction:** one request per entry: the source's key together with the entry's place (the brief, or a given part's spec), made a uuid.

**10. Piece 26's row is incomplete.**
- **Place:** SPEC.md:401.
- **Signatures:** an input row must say which artifact version it names, and none of the 14 columns of `desk_read` or the 11 of `desk_headlines` can carry a version id. So both doors' return types change and need `drop function if exists` (the-chain.md:103-104). The row names only `desk_write`, `fn_desk_write` and `desk_open`.
- **Rows to loosen:** `entry integer not null` (SPEC.md:58) must allow empty, and `desk_inputs_older_check` (`entry < spec`, SPEC.md:62) must be rewritten so it is never unknown, as decision 5 requires.
- **"Left out" in two senses:** "'left out' where authority does not reach" against decision 12 ("every bit of it can be found") and §5 S ("every entry among them opened"). What authority leaves out must never be found or opened.
- **Correction:** name all five doors and both changes in the row, and give the authority exclusion its own word, never counted in `left_out` nor listed by a page.

**11. Piece 27's row does not carry the condition decision 9 rests on.**
- **Place:** decision 9, SPEC.md:201-202: "the one its last run wrote and then ended `done`".
- **Why it holds today:**
  - a part reaches `done` only from `working`, after its run has ended (part_transition.sql:50-57 and :68-72);
  - `fn_run_over` moves a part to `done` only when the run's outcome is `done` (fn_run_over.sql:74-76 and :95);
  - the only callers of `part_transition` are fn_run_over.sql:95 and run_claim.sql:128.

  So the rule is sound for a part given back: `result_in_use` at part_transition.sql:73-78 keeps consumers from running in the meantime. It is sound for a part done again, where 40's gate agrees with it.
- **What can break it:** 27 changes `part_transition` and `fn_run_over` for the pause (BUILD.md:828). If it, or 26's approval, adds a road into `done` that is not a run ending `done`, a finished part's result will be said to be missing.
- **Correction:** add to 27's row: "a part reaches `done` only through a run that ends `done`, or decision 9's rule is said again".

### C — smaller
- **`whole` for a replaced input with no body:** SPEC.md:204-205 says false, SPEC.md:208-209 says true. Say which wins.
- **An impossible case pair:** SPEC.md:315-316 asks for "each neighbouring pair", but no single call can raise both `one_stands` and `too_many_decisions`, because one_stands never applies to a decision.
- **"Check" in two senses:** "a part that is a check" (SPEC.md:191) against decision 6's "kind neither `check` nor `walk`" (SPEC.md:127-128). Are a walk part's notes protected?
- **"From any other part" in two senses** (SPEC.md:194): other than a check, or other than its own? Read the second way, check notes appear twice.
- **§5 D** (SPEC.md:338-339): a spec for the other desk's part asked by a run that is not the owner gets `desk.not_the_owner` first, not `desk.no_such_part`. Say "by the owner's run".
- **B6 in part:** `characters` for `desk_open` has no cost defined for its inputs, places and reasons arrays.
- **A repeated request after an owner change** is answered `desk.not_the_owner`, though the write stands and decision 7.3 says its number is returned. This is intended for an ended run (§5 E) but not said for an owner change.
- **"Naming its table"** for the three tables truncated in one statement (SPEC.md:302-303): which table is not said. (Unverified: PostgreSQL fires the before-truncate triggers in the statement's order.)
- **The claim wait wording:** "where it is the only job" (SPEC.md:116-117) is narrower than piece 21 decision 11's "got no job at all".
- **The failed "look":** decision 7 names cancellation but not class-40 errors, which fn_look.sql:28-29 re-raises.
- **The budget is not monotonic:** the same desk gets all 26 protected rows at 20,000 and 25 at 20,500 (10 decisions, spec 8,000). The correction in finding 1 removes this for the protected rows.
- **The pair-to-triple change** from BUILD §11 (SPEC.md:18-20) is not among the adaptations §8 writes back.

## C-1 — the 18 findings against the corrected text

| | Verdict | Where it is met, or what is missing |
|---|---|---|
| A1 | met | Address is the number on its own desk (SPEC.md:50-54); 7.1 "from the arguments alone"; 7.4 "the same words … Only after this"; decision 16 asks `not_yours` only of an entry this desk has; §5 D |
| A2 | met, by the means §9 names | SPEC.md:112-117, decision 10, §5 C :349-350. Every desk write, claim, run end, part move and owner change needs the job's row, so nothing reaches the desk between the check and the read |
| A3 | met | SPEC.md:72-79; §5 R :296-298. The same mechanism (a stored generated column in a unique key and a referencing key) is already installed and its locks green: `own`, 0016:15, :30, :110 |
| A4 | met | SPEC.md:203-205; small `whole` contradiction (C list) |
| A5 | met | SPEC.md:230-238. Edge: an owner change moves the open-item section without moving `desk_at` |
| A6 | in part | finding 7 |
| A7 | in part | findings 3 and 4 |
| A8 | in part | the order and the pages are there (SPEC.md:186-196); the floor is not (finding 1) |
| B1 | met | desk_reads `id` "leaves no door" (SPEC.md:98) |
| B2 | met | SPEC.md:147-150; §5 T :313 |
| B3 | met | SPEC.md:166-171; "brings together" works only while the joined text stays within 1,000 |
| B4 | in part | findings 5 and 6 |
| B5 | met | SPEC.md:127-129; §5 T :305-306 |
| B6 | in part | `characters` for `desk_open` |
| B7 | in part | all nine of Astra's calls are answered; finding 2 |
| B8 | in part | findings 8, 9 and 10 |
| B9 | met | SPEC.md:116-117, :162-163, :248-249; class 40 unnamed |
| B10 | in part | the impossible pair and "naming its table" |

§9's list of what was taken is accurate as a list, but A6, A7, A8, B4, B6, B7, B8 and B10 are taken only in part.

## C-2 — decision 11 by script
- **Held**, in 4,000 random desks at four budgets and in every adversarial desk: the sum never passes the budget; spec, brief, every decision and plan are always there; there are never more than seven left-out rows, so the 600 set aside covers them.
- **The arithmetic sentences are right as arithmetic:** 43 × 280 = 12,040; 19,400 − 12,040 = 7,360; 7,360 ÷ 280 = 26.
- **Found again:** every left-out row, the missing results included, has a position in its section's pages.
- **Broken:** findings 1 and 4, and the non-monotonic budget.
- **The two readings of "behind it":** the check-note loss appears under both. The handover loss appears only under the "rows after it" reading.

## C-4 — the pieces that stand on this one
- **23:** nothing to undo. One sequencing point: a run of a delivered or closed job is refused at every desk door (fn_run_may_act.sql:32, :46-48). So the lesson must be proposed by a run before the job ends; BUILD.md:562-563 lists it after "the close".
- **24:** finding 9, plus the card arithmetic above.
- **25 and 27:** findings 8 and 11.
- **26:** finding 10.
- **28, 33, 42 (a client's later message):** the row covers the kind, no run, the source key as request and a place in the slice. It does not say that the giver's words are never cut, as a brief's are. Nor does it say how many stand: nothing replaces or closes a message, so they accumulate without bound and cannot all be "never dropped" under a fixed floor.
- **38:** the 20,000 floor is built into the arithmetic (43 rows). A model budget below it would mean changing decision 8's forty. `desk_open` has no budget, so 38 must cut a long brief, as its row says.
- **39:** nothing to undo.
- **40:** its gate agrees with decision 9. If 40 ends an old handover when a part is given back, `desk_entries_closes_check`, decision 6's table and `desk_entries_run_check` all change. Leaving the old handover in force, with outcome `done` beside the check's note, changes nothing.
- **The triple key in place of the pair:** nothing to undo. A later row keyed by job and run without its part would need the pair as a second key, which moves foundation/tests/runs/cases/structure.ts:120-135 again. 29's loosening of the run's job and part keeps the triple valid.
- **A job that waits for him:** nothing to undo. A claim takes only routed or working jobs (run_claim.sql:45, :93); open runs still read and write; his record goes through `fn_desk_write`, which takes the job's row.

## C-5 — library/STACK.md, read whole (70 lines)
Nothing in it carries this piece's mechanism (the append-only record, the in-force layer read from it, the budgeted slice, the pages). The piece stands on:
- l.34: one database, the schema `os`;
- l.39: the broadcast on a private `os:` topic, which is decision 7's "look"; its open item is "the 'look' window and what can be lost";
- l.19-21: vitest, pg 8.22.0 and the supabase CLI for the tests.

It rules out Redis, a second runtime and a second agent framework (l.56-58), and a vector database of its own (l.60). Decision 18 agrees; it could cite l.34 and l.39.

## What I read, and what I could not measure
- **Read whole:** the brief, SPEC.md, ASTRA-contract.md, blind/SPEC.md, R1-report.md, R2-report.md, STACK.md, and the functions fn_run_may_act, fn_run_over, fn_look and part_transition.
- **Read in part:**
  - BUILD.md lines 390-669 (§6, pieces 20 to 45) and 761-836 (§11, whole);
  - PLAN.md lines 264-419, 560-587, 851-1000, 1079-1266 and 1355-1382;
  - piece-21 SPEC lines 151-305 and 433-476;
  - 0017 lines 40-94;
  - the-chain.md lines 96-109;
  - structure.ts lines 110-140.
- **Only searched:** PLAN's headings and the desk words between lines 420 and 1060; 0016 for part kinds and statuses; run_claim, run_end and attempt_start; the PostgreSQL 18 CREATE TABLE manual page.
- **Not read:** the rest of PLAN and BUILD, piece 20's SPEC, ASTRA-contract.raw, the TA files and T-HAND-BRIEF.
- **Not measured (no database, as the brief says):** this table's generated-column keys (only their precedent in 0016 stands); the truncate trigger order; the claim's throughput while desk reads hold the job's row.
- **One step that failed:** one script run was stopped by the machine's hook for asking a timeout over four minutes. I re-ran it with a smaller grid and a 200-second bound, and it finished.

Files are in `/tmp/c-hand-p22/`:
- `REPORT.md` — running notes
- `slice.py` — the formula
- `desks.py` — desk builder
- `run_big.py` — §5 S large desk
- `search.py` — random search
- `adversary.py` — breaking desks
- `variants.py`, `inclself.py` — the two readings and the non-monotonic budget
- `fix_test.py`, `fix_over25.py` — the tested correction
