# Blind audit of piece 26: one A, four B

**The piece does not close yet.** One road lets work begin on a version other than the one he picked (A1). Four smaller faults (B1 to B4) each need a small fix. Apart from A1 and B4, I found every decision of §2 in the files.

**Limits of this audit**
- **Nothing was run.** I only had file reading, so the scenarios below come from reading statements.
- **The commit is not confirmed.** The directory is not a git repository here, so I judged the working tree. I could not check that it equals `bb9f0002`.
- **The green run is on another tree.** `first-run.out` (328 passed) ran on uncommitted files over `0267c65c`. `store-green-2.out` shows 138 passed.
- **`MEASURED.md` does not exist**, so every cost in §3 of the contract is UNVERIFIED.
- **Part 1 was not written down before I opened the code.** I read the contract first, but the list comes from the contract afterwards.
- **I did not open** the `*-report.md` files or `ASTRA-contract.md`.

## Part 1: ways it could be wrong and still pass
1. The rule that a spec keeps the answer holds only in some states of the part.
2. A yes arrives before the asking run ends.
3. New work before the gate finishes before the gate's run does.
4. An older yes is recorded after a newer no.
5. An answer arrives while a tool is lacking, and nobody is told.
6. A part is opened behind a finished gate with no spec.
7. A gate taken back ends on its old answer.
8. Two gates of one kind share an answer.
9. The resume reads an older question.
10. A version of a lost run counts as in force.
11. A check by a lost run counts.
12. `number` and `version` are confused.
13. Another job's number is accepted.
14. The authority is read before the last lock.
15. An interval includes its last instant.
16. The sign-in is taken away during a wait.
17. An old verdict request becomes the newest word.
18. A client's words leak through an error's detail.
19. The store and the door judge a list differently.
20. `x`, `x-y`, `x/y` passes as a list.
21. An object gets its name before its bytes are durable.
22. `layOut` replaces another's folder.
23. `take` follows a link at a middle height.
24. An old function signature survives the upgrade.

Items 1 to 5 are real and are the findings below. Item 6 is a hand-over to piece 39. The others I tried and refuted, or the contract accepts them.

## Part 2: findings

### A1. After the gate is done, a failed or blocked part can be given a spec without the picked version
- **Claim:** "and it stays there" (decision 11).
- **Verdict:** REFUTED.
- **Finding:** `db/functions/fn_desk_write.sql:192` judges `desk.answer_left_out` only when the part is `waiting` or `ready`. Line 179 has already refused `working` and `done`, so `failed` and `blocked` pass unjudged.
  1. He picks version 2. The merge's spec names 2, and the gate ends `done`.
  2. The merge is claimed, and `run_end(run, 'failed')` makes it `failed`.
  3. The owner rewrites its spec with `artifacts => {1}`, replacing the old one. Version 1 is in force, so it is accepted.
  4. The part goes `failed` → `waiting` → `ready`. `part_transition` checks only the dependencies.
  5. `run_claim` takes it.

  A part blocked by another need goes the same way. Rewriting the instructions after a failure is the natural moment to do it.
- **Impact:** a page nobody chose is built, and `part.answer_not_handed_on` never speaks again.
- **Evidence:** the lines above. No case in `foundation/tests/artifacts` puts a gate's dependent in `failed` or `blocked`.
- **To confirm on the bench:** extend case A6 after `end(w, g.run)`:
  - `run_end(<merge run>, 'failed')`
  - `desk_write(… replaces => <spec>, artifacts => {1})`, which must answer `desk.answer_left_out`
- **Correction:** remove the status condition on line 192. Correct the words "waiting or ready" in decision 11, and add cases for `failed` and `blocked`.

### B1. A yes that arrives before the asking run ends costs the worker an attempt
- **Claim:** an answer always finds somebody, and a run that was open may finish.
- **Verdict:** REFUTED.
- **Finding:** `fn_run_over.sql:78-79` tests "met" before "this run asked".
  1. The worker asks.
  2. He answers within the minute, while the run is still closing.
  3. `run_end(run, 'done')` goes to `done`, and `part_transition.sql:130-141` refuses with `part.answer_not_handed_on`.

  A no in the same moment ends cleanly as `ready`. After a yes, a worker that has already stopped can only end `broken`, which counts. With `cap` 1 the gate and everything behind it become `blocked`. A gate's attempts are also never reset between rounds, so losses add up.
- **Evidence:** `gates.ts:196-201` (A6) expects this refusal from the asking run itself, so that case turns red for a right door.
- **Correction:** where the gate is met, the answer is not handed on and this run put the question, the part goes back `ready` with no attempt counted. A6 should use the next run for its refusals.

### B2. New work that finishes before the gate's run ends leaves that run with `part.not_asked`
- **Claim:** after a no, the owner opens the new work before the gate and ends.
- **Verdict:** REFUTED.
- **Finding:** `fn_run_over.sql:68-84` recognises the opened work only while it is unfinished. A part opened `before` the gate is `ready` at once and can be claimed. A short machine part can be `done` before the owner's run ends. The gate is then not unfinished, not met and not asked, so `done` is refused.
- **Impact:** the run must ask at once or end `broken`, with an attempt counted, although the owner did exactly what the contract says.
- **Evidence:** case A1 ends the gate's run before it takes the two new parts, so the race is not tried.
- **Correction:** a need this very run opened counts as progress. The `part.opened` event carries the run.

### B3. An older yes can overrule the client's newer no on the same version
- **Claim:** the client's newest answer speaks.
- **Verdict:** REFUTED.
- **Finding:** `fn_approval_give.sql:77-111` compares `said_at` only with the version's `made_at`.
  1. The message of 10:05 says no, and question 1 is answered.
  2. The owner asks again about the same version, which `artifact_ask` allows.
  3. A message of 10:00, "looks good", arrives late from another mailbox and is given for question 2.
  4. All four conditions hold. The version reads `approved` and the gate is met.
- **Impact:** an approval stands that the client had already withdrawn. Decision 14 allows a yes older than the question, but says nothing of one older than a no.
- **Correction:** refuse a yes when a kept refusal of the same job and version has an equal or later `said_at`. Add the case.

### B4. A client's answer while a tool is lacking raises no alert
- **Claim:** §5, A: "Answered with a tool lacking: the job stays, its alert".
- **Verdict:** REFUTED for approvals.
- **Finding:** `choice_decide.sql:74-80` counts what is lacking and raises an alert. `fn_approval_give.sql:123-124` always passes `false`. `needs_sweep` then rightly leaves the job waiting on `approval`, although it is answered.
- **Impact:** the job stands still, it looks as if the client is silent, and nobody is told that a tool is missing.
- **Evidence:** `questions.ts:138` checks the alert only for `choice`.
- **Correction:** use the same count, payload and alert as `choice_decide`. Drop the `if` in Q5.

## The questions, a to m

**a. Whose answer.** Apart from B3 I found no road. The rights, the four conditions and the interval edges are read after the last lock. Each condition is tried alone in K1 and K2.

**b. The gate.** A1, B1 and B2 are the roads I found.
- Two gates, a gate taken back, and a worker lost before or after the answer all hold. A loss that reaches the cap blocks the gate, with an alert.
- A gate taken back with no new question ends on its old answer. That is consistent, because what follows must still name that version.
- **Is waiting only for the parts that name it enough?** Yes while the question is open, because the whole job waits. Before the question and after a no, it rests on the owner naming the gate each time (§6). I would let `fn_part_open` refuse silence about an open gate when piece 39 comes.

**c. The wait.** Apart from B4 it holds. The other waits stand as they stood.

**d. In force.** STANDS. The job's lock orders the makers, and cases V4 to V7 cover the histories.

**e. The list.** STANDS, judged by hand and not by a run checker. I took 78 lists through both readers and found no difference:

| Group | Lists |
|---|---|
| Header: empty, no line feed, alone, then a blank line, `artifact 2`, a byte-order mark, a leading blank | 7 |
| Line ends: none, two, CRLF, lone CR, a blank line inside, a trailing blank, U+2028 | 7 |
| Hash: 63, 65, capitals, `g`, wide digits, absent | 6 |
| Separators: two blanks, tab, no-break space, none | 4 |
| Size: `00`, `01`, `-1`, `+1`, `1.0`, `1e2`, empty, 10 digits over the sum, 11 digits, 12 digits | 10 |
| Sum: at the limit in one file, at it in two, one over | 3 |
| Count: 1, 2,000, 2,001 | 3 |
| Paths: `..`, `.`, `/a`, `a/`, `a//b`, `.env`, `a/.b`, `-a`, `a/-b`, `a b`, `ş`, `a\b`, `a:b`, a tab, `_`, `A`, `0` | 17 |
| Path length: 1, 200, 201, 200 with folders | 4 |
| Order: `a,Z` · `A,a` · `a,a` · `a-b,a/b` · `a.b,a/b` · `a/b,a.b` · `a/b,a0` | 7 |
| Folders: `a,a/b` · `x,x-y,x/y` · `x,x.y,x/y` · `x/y,x/y/z` · `x/y,x/y-z,x/y/z` · `x,xy/z` · `x-y,x/y` · `a/b,a/c` | 8 |
| Length: 600,000 and 600,001 bytes | 2 |

The cost of a slow list is UNVERIFIED. Run `explain analyze select os.artifact_put(…)` with 2,000 paths of 200 characters, many of them digits.

**f. Once and whole.** STANDS. Replays are judged before the run's right to act, and the fault cases cover the writes.

**g. The SQL.** STANDS. The locks go source, question, job, then run or principal, and I found no pair of doors that crosses. I found no ambiguous name, no doubling join and no old signature left.

**h. The store.** STANDS.
- Each entry is pinned without following links, then reopened through its own descriptor.
- The file is synced before it is linked, and the folder before the answer.
- A `layOut` killed midway leaves a `.store-…` folder beside `into`, which stage 5's broom should know of.
- With a writer still alive, one name could be listed twice. The door would refuse that list, and the contract calls this no wall.

**i. What is said.** STANDS. The client's words stand only in `os.approvals`. I found no reachable constraint whose detail would print them.

**j. 0022 over standing rows.** STANDS. Beyond the five named locks it also locks `os.job_births` and `os.events`, which is safe only with the services stopped, as the file requires.

**k. Left over.** Nothing that needs a fix. `asks_job_idx` is not in the contract, but the sweep uses it.

**l. What comes later**
- **Piece 28:** nothing here blocks reading "wonderful" as a yes, or sending unclear messages to him. But `os.approvals` holds one answer per question, so a client who says yes and then "wait, no" before the gate ends cannot be recorded. Piece 28 needs a road for that.
- **Piece 39:** a part opened behind a finished gate is `ready` at once, before any spec stands (`fn_part_open.sql:156-158`). It must be opened and given its spec in one transaction.
- **A monthly job (class C, older than this piece):** a signed deal bears one job at a time (`job_open.sql:181-206`). The new tables would not need to change for it.

**m. The tests.** No case covers A1, B2, B3 or the approval half of B4, and A6 holds B1 in place. I did not read the cases in `tables-catalogue`, `tables-rows`, `tables-doors`, `versions-workers` and `versions-racing`.

## Part 3: what the brief needs and the piece does not meet
- What he picked is what gets built, also after a failure (A1).
- An answer never costs the worker who asked (B1), nor does opening new work as told (B2).
- The client's latest word is the one that counts (B3).
- No job stands still without somebody being told (B4).
- A green run on the commit itself, and the measurements of §3.

**The three things I would change first:**
1. Remove the status condition in `fn_desk_write.sql:192` (A1).
2. Correct the end of a gate's run in `fn_run_over`, for B1 and B2 together.
3. Correct `fn_approval_give`: the older yes (B3) and the missing alert (B4).
