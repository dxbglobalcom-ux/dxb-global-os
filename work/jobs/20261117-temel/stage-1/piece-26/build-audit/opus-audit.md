# Audit of piece 26, "What a job makes" (blind, read-only)

**No A: I found nothing that keeps the piece from closing. Four B.** Two are at the gate, one is a missing alert, and one is file names refused as secrets.

- **Nothing was run.** Every verdict below comes from reading. Where a run would settle it, the statements are given.
- **I read the working tree, not the commit.** There was no shell and no `.git`, so I could not confirm that it equals `bb9f0002`.
- **The green evidence is not from that commit either.** `first-run.out` (328 passed) ran at `0267c65c` with the piece's files uncommitted.
- **Not read:**
  - PLAN.md, BUILD.md, the wishes file and the SPECs of 22 and 25, beyond searched lines; the SPECs of 18, 20, 21, 23 and 24; JOIN.patch
  - schema 0001–0015 and 0019, and the standing functions this piece does not touch, beyond those it calls
  - the tests `versions-locks`, `versions-workers` and `tables-*`, and most fixtures

## PART 1: ways it could be wrong and still pass, and what the reading showed

| # | Way | Result |
|---|---|---|
| 1 | The gate takes the newest answered question, not the newest | holds |
| 2 | The gate stays met after it is taken back | holds |
| 3 | A part slips in between the gate's check and its `done` | holds (job's row) |
| 4 | A part behind the gate only indirectly never carries the pick | true, as the contract decides |
| 5 | `before` names an ended run's gate, or makes a circle | holds |
| 6 | The gate is claimed while the job waits | holds |
| 7 | "This run asked" is read as "this part asked" | holds |
| 8 | A met gate with an open need never ends | holds |
| 9 | The resume judges any answered question | holds |
| 10 | The sweep mishandles the other waits | holds |
| 11 | In force without the latest-run rule | holds |
| 12 | `moved_on` is judged before the lock | holds |
| 13 | `name_taken` misses a case | holds |
| 14 | A replay compares an empty argument with `=` | holds |
| 15 | Order follows the database's collation | holds |
| 16 | The folder conflict is seen only between neighbours | holds |
| 17 | The list check is slow | **open, U1** |
| 18 | A size overflows | holds |
| 19 | `$` accepts a trailing line feed | holds |
| 20 | Interval ends are wrong | holds |
| 21 | The deal check passes on NULL | holds |
| 22 | The party check passes on NULL | holds |
| 23 | His right is read only before the wait | holds |
| 24 | A verdict's replay answers before the right is proven | holds |
| 25 | An error prints a row | holds |
| 26 | `layOut` replaces an empty folder | **stands, small (N1)** |
| 27 | `take` opens subfolders by path | holds |
| 28 | An existing object is trusted unread | holds |
| 29 | The clean-up removes another's folder | holds |
| 30 | An old signature remains | holds |
| 31 | `fn_answers` matches the wrong event | holds |
| 32 | A client's words leak | holds |

## PART 2: the audit

**First question: does every decision of §2 stand in the files?** Yes, each has its place. Two sentences of decision 11 are not true in every case: "an answer always finds somebody" (B1) and "it stays there" (B3). One case of §5 A is met only for a choice (B2).

### B1. A gate whose run ends `failed` swallows his answer
- **Claim:** after an answer, somebody always takes the gate again.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `fn_run_over.sql:75` judges a gate only for `done`. For `failed`, lines 98–100 make the gate `failed`.
  1. `artifact_ask(gate_run, 'choice', …)`: the job waits.
  2. `run_end(gate_run, 'failed')`: the gate is `failed` and everything behind it `blocked`. No alert is raised (`part_transition.sql:167`).
  3. `choice_decide(ask, 2, null)` answers `picked`.
  4. `needs_sweep()` answers `resumed`.
  5. `run_claim` answers `nothing` on every lane, for good.

  **Impact:** he chose, the job says `working`, nothing moves, and nobody is told.
- **Evidence:** `part_transition` is called only from `fn_part_open:157`, `fn_run_over:116` and `run_claim:136`, and none of them takes a failed part back. No artifacts test ends a gate's run as `failed`.
- **To run:** in a case, `pair`, `gate`, a child that needs the gate, `ask`, `run_end(g.run,'failed')`, `respond`, `resumed`, then `idle`. I expect `idle` to pass, with the gate `failed` and the child `blocked`.
- **Correction:** refuse `failed` for a gate, as `part.screen_cannot_fail` does for the screening. Add the case and one sentence in decision 11.

### B2. A client's answer with a tool lacking is silent
- **Claim:** "Answered with a tool lacking: the job stays, its alert" (§5 A).
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `fn_approval_give.sql:123-124` writes the event with no `lacking` and the alert always `false`. `choice_decide.sql:73-80` does both.
  1. A question of kind `approval` is open.
  2. The seat's tool is revoked.
  3. `fn_approval_give(… approved => true …)` answers `approved`.
  4. `needs_sweep()` answers `nothing`, because it holds the job and raises no alert.

  **Impact:** the client said yes and the job stands still with nobody told. It becomes reachable when 28 calls the door.
- **Evidence:** `questions.ts:138` checks the alert only `if (kind === "choice")`. Decision 14's payload leaves `lacking` out, so the contract disagrees with its own §5.
- **Correction:** the same lines as in `choice_decide`, the case for both kinds, and decision 14 corrected.

### B3. His pick can be dropped from a merge that failed or is blocked
- **Claim:** after the gate is done, the picked version stays in the spec.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. The code meets the letter of decision 11 ("waiting or ready") but not its purpose.
- **Finding:** `fn_desk_write.sql:192` judges only `waiting` and `ready`, and line 179 refuses only `working` and `done`. `failed` and `blocked` pass both.
  1. The gate is done with version 1, and the merge's spec names 1.
  2. The merge is claimed, then `run_end(merge_run, 'failed')`.
  3. From another open run, the owner writes `desk_write(… 'spec', merge, … replaces => N, artifacts => {2})`. It is taken.
  4. `part_transition(merge, 'waiting')`, then `'ready'`. Neither looks at the spec, and nor does `run_claim`.

  **Impact:** the merge is built without the design he picked.
- **Evidence:** R5 (`races.ts:222-235`) tries only ready and waiting. Step 3 is possible today; step 4 has no granted door yet, which is why this is B and not A.
- **To run:** R5 after the gate's end, then `take(w, child)`, `run_end(…,'failed')`, and `deny(w, spec(w, run, child, [2], initial), "desk.answer_left_out")`. I expect this `deny` to fail today.
- **Correction:** drop the status test at line 192, since line 179 has already refused the other two. Say "any part not yet worked or done" in decision 11.

### B4. Ordinary file names are refused as secrets, and the worker is not told which
- **Claim:** the secret check stops secrets and lets clean work in.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `artifact_put.sql:77-80` runs `fn_looks_secret` on every path, and one hit refuses the whole list. Two kinds of common name hit:
  - **Dates with a time:** 14 digits beginning with 2, so about one in ten passes the card-number test. `Screenshot_20261217-123458.png` does (its sum is 50).
  - **Names beginning `sk-`:** for example `sk-homepage-hero-image.jpg`, or Slovak language files.

  **Impact:** with twenty such dated pictures, about 88% of hand-ins are refused. The message names no file, so the worker cannot know what to rename.
- **To run:** `select os.fn_looks_secret('Screenshot_20261217-123458.png'), os.fn_looks_secret('sk-homepage-hero-image.jpg');` I expect true for both.
- **Correction:** give the line's number in the refusal, as the desk does with `input %`; that shows no value. The function itself is older than this piece (C).

### Unverified
- **U1, cost of a hostile list.** The list's own pattern looks cheap. The secret check is not: 2,000 paths of alternating `1-` cost about 3.3 million turns of its inner loop. It runs before the job's lock, so it holds up nobody else. To run:
  ```sql
  explain analyze select count(*) from generate_series(1,2000) g
  where os.fn_looks_secret(left(repeat('1-',96),191) || 'a' || lpad(g::text,4,'0'));
  ```
- **U2, §3's measurements.** `piece-26/measure/` holds only `BRIEF.md`. If they were taken, they are not on record there.

### Notes: no correction asked in this piece
- **N1.** `layout.ts:65-70`: an empty folder made at `into` between the second look and the rename is replaced. Only our own account can make one there, and nothing is lost.
- **N2, for 39.** A part opened behind a gate already done is `ready` at once, before it has a spec (`fn_part_open.sql:156`). Opening it and writing its spec must be one transaction.
- **N3, for 28.** One message key answers one question, by decision 14. A client who writes "both are wonderful" about two jobs needs a key made of the message and the question.
- **N4, for 28.** If the same version is asked about again after a no, a late-delivered yes older than that no is taken.
- **N5, for 27.** A gate's own run may hand in a newer version after the yes. It is then in force but not approved, so "in force" alone must not allow a delivery.
- **N6.** Asking again on a gate already met takes away the standing yes. Test A7 fixes this as intended.

### The other letters

| Letter | Verdict on "it is wrong" | Ground |
|---|---|---|
| a, whose answer | REFUTED | all four conditions are null-safe and read after the last lock; his right is asked again after the waits |
| b, the gate | stands in B1 and B3 | see below |
| c, the wait | REFUTED | the law and both sweep readings use the same test on the newest question |
| d, in force | REFUTED | one function says it, under the job's row |
| e, the list | REFUTED by hand | see below |
| f, once and whole | REFUTED | replays come before authority, and every write is in one transaction |
| g, locks | REFUTED | source → question → job → principal, or job → run; I found no circle |
| h, the store | REFUTED except N1 | no link followed; hash checked again on an existing name |
| i, what is said | REFUTED | ids, numbers and booleans only |
| j, 0022 | REFUTED | locks first, refuses the old waits and gate rules; old signatures dropped |
| k, unseen | B1, B3, B4, U1, U2 | |
| l, later pieces | N2 to N5 | a monthly job needs no rebuilding here that I can see |
| m, tests against §5 | gaps at B1, B2, B3 | B4 has no case for a clean name |

**Is a gate that only the parts naming it wait for enough?** Yes, as a foundation. While a question is open the whole job waits, so nothing can begin. Before the first question, and between a no and the next one, a part that does not name the gate can run. §6 says so and gives it to 39. It is enough once B1 and B3 are closed.

### The list: 80 lists worked by hand, not executed
Both sides gave the same answer on all 80. Sizes are 0 unless given.

- **Taken by both (26):**
  - paths: `a` · `a,b` · `A,Z-,_,a.z,a/b,z` · one piece of 200 characters · 200 characters with folders · `a..b` · `a.` · `a-` · `a/b.` · `0` · `_` · `CON` · `Z,a` · `a/B,a/b`
  - near-conflicts: `x-y,x/y` · `x,x-y` · `x.txt,x/y` · `x,xx/y` · `a/b,a/b-c/d` · `a/b.c,a/b/c`
  - sizes and counts: 5 · 1000000000 · 2147483648 · 2147483647 with 1 · 2,000 files · one hash twice
- **Refused by both (54):**
  - frame: empty text · header only · header without a line feed · `artifact 2` · a byte-order mark · CR in the header · no last line feed · one too many · a blank line inside · CRLF · two blanks · a tab · a blank after the path
  - hash: capitals · 63 digits · 65 digits · a `g`
  - size: `00` · `01` · `-1` · `+1` · `1.0` · `1e2` · none · eleven digits · 9999999999 · 2147483649 · 2147483647 with 2
  - path: empty · `.` · `..` · `/a` · `a/` · `a//b` · `.env` · `a/.b` · `a/..` · `-a` · `a/-b` · `a b` · `a\b` · `a:b` · `ş` · U+2028 · 201 characters
  - order and folders: `b,a` · `a,a` · `a,Z` · `x,x/y` · `x,x-y,x/y` · `x,x/y/z` · `a/b,a/b.c,a/b/c`
  - limits: 2,001 files · 600,001 bytes

The door's folder check is sound: with `/` sorted before every legal character, a file always stands directly beside its first descendant.

## PART 3

**What the brief needs that the piece does not meet**
1. An answer that always finds somebody (B1).
2. Somebody told when a client's answer cannot be acted on (B2).
3. His pick kept in the merge whatever happens to that part (B3).
4. Clean work not refused without saying which file (B4).
5. §3's measurements on record (U2), and the cost of a hostile list known (U1).

**The three I would change first**
1. **B1:** refuse `failed` for a gate. It is the only one that today's granted doors can carry to a silent, permanent stop.
2. **B3:** remove the status test at `fn_desk_write.sql:192`, and add the failed and blocked cases to R5.
3. **B2:** give `fn_approval_give` the `lacking` count and the alert, and run Q5's check for both kinds.
