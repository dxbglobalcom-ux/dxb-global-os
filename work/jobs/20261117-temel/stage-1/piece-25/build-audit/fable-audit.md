I've finished reading the code and its tests, and this is the full audit.

# Audit: the halal screen, piece 25

**The piece should not close yet: there is one A.** His "no" to a question at the door can be accepted and answered `refused` while the job born from that same message keeps working. Ten B findings follow. The matcher, the birth door, the dependency on the screening part and the waits otherwise do what §2 says.

## How far this audit reaches
- **No run was made.** I had file reading and search only: no shell, no `git show`, no database. I read the files in the working tree, not commit 75d06971. Plans and timings are UNVERIFIED, with the statements to run.
- **I broke one rule of yours.** In a batch read I opened `piece-25/evidence/BENCH-report.md`, which fact 5 forbids. So this pass is not fully blind. Every finding below rests on a file and line I read myself, and I opened no other report.
- **The matcher was compared on paper**, on about 105 inputs: 32 letter pairs of `i`, 28 placements and about 45 forms in the scripts you named. I found no difference from decision 5. B6 is a gap in the contract's own steps.

## Part 1: ways it could be wrong and still pass

| Guesses, written before I opened the SQL | Outcome |
|---|---|
| Old version rising; old reach surviving a new version | Held: the version is chosen first (`fn_rulings_in_force.sql:8-12`) |
| Phrase across two texts; place one letter short; blanks counted as covered; overlapping or repeated places missed; two clears adding up | Held (`fn_screen.sql:62-97`) |
| `ı` meeting `i`; locale-dependent small letters; stray dot of `İ`; phrase read as a pattern | Held |
| Lowest term of the wrong effect, or a silenced one; another ruling's `clear` | Held |
| Allowance by key instead of version, letting a refusal through, or from an older row | Held (`fn_order_screened.sql:30-47`) |
| Digest missing a field, or confusing NULL with empty | Held |
| Refusal raised and lost; look-up before the source's lock; empty source never matching | Held, but see B3 |
| Variable and column of one name; `ruling_at` from another reading; empty `own` read as false | Held |
| Need added twice or missed; screening part opened late; claim without needs; `done` on an old run | Held |
| Sweep resuming after a no, or ending another wait; second doubt open at the resume | Held |
| His answer landing on something that has moved | **A1** |
| Check answering unknown; key with an empty column; constraint detail printing a phrase | Held through the doors |
| Worker writing the `answer`; body too long for his yes | Held |
| Reading taken in the waiting statement | Held |
| His right read before a wait and never again | **B4** |
| Withdrawal retried as new | Held |

## Part 2: findings

### A1. His "no" to an overtaken question stops nothing
- **Claim:** a refusal at the door binds the message it was asked about.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  1. Ruling R1 asks about `zorblat`. Message M gets `asked`, question Q1.
  2. He writes R2, which asks too. M is asked again and gets Q2, by {R1, R2}.
  3. He allows Q2. M is asked again and job J is born.
  4. Q1 still has no answer. He calls `screen_decide(Q1, false, 'no')`.
  5. The door writes the answer and the event and returns `refused`. J works on, and M now answers `again`.

  Withdrawing R1 before M is redelivered gives the same result, with J born `passed`. **Impact:** his no is recorded, he is told it took effect, and nobody is told it did not. A yes with a condition on an overtaken question is lost the same way.
- **Evidence:** `screen_decide.sql:43-45` and `:73-83` act only where the question itself has a job. `job_open.sql:119-151` replays before any screening. No case in `allowance.ts` answers an overtaken question.
- **Correction required:**
  - For a question without a job, take the message source's row (or his principal's) first, then the screening's. That is `job_open`'s order.
  - Refuse under a new rule where that message already has a birth, or where a later row for the same subject stands.
  - Add one case for each road above.

### B1. A screening can end with only its first doubt asked
- **Claim:** every doubt reaches him before other work begins.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION (the contract allows it).
- **Finding:** the worker reports its first doubt and he allows it. The same run ends `done`, and the other parts become ready. A second doubt from that run is refused, `screen.reported`. The worker never said it found nothing else.
- **Evidence:** `screen_report.sql:67-73`; `part_transition.sql:79-84` accepts an `asked` row; case A7 walks this road.
- **Correction required:** at least, §6 and §7's row 38 must say that one report carries every doubt. The firmer fix is that `done` needs a `passed` report after an allowed doubt. The lead chooses.

### B2. One long text can hold the mailbox for a very long time
- **Claim:** the step's cost stays within "seconds" (§6).
- **Verdict:** structure STANDS; the time is UNVERIFIED.
- **Finding:** for each place of a `start` term, `substr(forms[w.idx], …)` walks the whole text again. Cost grows with places × length. It happens only where a `clear` of that ruling also stands in the text.
- **Evidence:** `fn_screen.sql:71-72`. The only long-text case (`matching.ts:34`) has no `clear`.
- **To settle it:** with a ruling of `z`/start/refuse and `z q`/word/clear, time both calls. A ratio near 16 confirms it.
  ```sql
  select answer from os.fn_screen(array[repeat('z ', 25000) || 'z q'], true);
  select answer from os.fn_screen(array[repeat('z ', 100000) || 'z q'], true);
  ```
- **Correction required:** find the word ends once per text and join to them. Lock a case with a time bound.

### B3. The message look-up cannot use its index fully
- **Claim:** `screenings_message_idx` serves the look-up.
- **Verdict:** STANDS for the form of the condition; the cost is UNVERIFIED.
- **Finding:** `s.source_id is not distinct from source` is no index condition in PostgreSQL 17. Only `came_through` bounds the scan, so each refusal or question reads the entries of every client birth ever made, with the source's row held.
- **Evidence:** `fn_order_screened.sql:32`. `job_open.sql:118` writes the same test in a form an index can use.
- **To settle it:** `explain (analyze, buffers)` of that query over 200,000 rows.
- **Correction required:** use `job_open`'s form.

### B4. A ruling can be written after his right has ended
- **Claim:** only the CEO's live right writes a ruling.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** a call from a sign-in about to be cut off passes the right check, then waits for the principal's row. The rebind commits. The waiting call re-checks only that the row exists, and writes the ruling. The window is one call already in flight.
- **Evidence:** `ruling_write.sql:17-20` and `:94-97`.
- **Correction required:** after the lock, read `os.fn_is_ceo()` and `os.fn_actor() = acting` again, else `42501`.

### B5. A `clear` can switch off a refusal completely
- **Claim:** the door refuses lists that cannot work.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `zorblat`/word/refuse beside `zorblat`/anywhere/clear is accepted, because only one form with one `match` is a duplicate. Every place of the refusal is then covered, so it never speaks. The opposite mistake is already refused as `ruling.clears_nothing`.
- **Evidence:** `ruling_write.sql:52-58` and `:71-92`.
- **Correction required:** refuse a `clear` whose form equals that of a `word` term of another effect.

### B6. A few letters differ between capitals and small
- **Claim:** capitals and small letters meet.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION (contract level).
- **Finding:** `ǰ` is one sign, but its capital is `J` plus a mark. Composition runs before small letters, so the capital form loses its mark and becomes `j`. The same holds for `ẖ`, `ẗ`, `ẘ`, `ẙ`, `ΐ` and `ΰ`.
- **Evidence:** `fn_screen_form.sql:42-47`. F2 tries code points between digits, so it cannot see this.
- **Correction required:** compose once more after `lower`, before the marks are removed. Decision 5 says so.

### B7. File 0021 can deadlock with a birth in progress
- **Claim:** the file keeps the-chain §3's rule on lock order.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION by reading; UNVERIFIED by a run.
- **Finding:** the file locks `os.jobs`, then alters `os.desk_entries`. `job_open` reads `os.desk_entries` first and `os.jobs` later. Each can wait for the other. One is rolled back with an error, so nothing is half done.
- **Evidence:** `0021:4` and `:223`; `job_open.sql:111-117` and `:208-211`.
- **Correction required:** lock `os.principals` before `os.jobs`, or say in the-chain that the file is applied with the services stopped.

### B8. §7 understates what later pieces must change
- **Claim:** §7 names the whole cost for 27, 28 and stage 2.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - **27 and 28:** a new `what` with term numbers is refused by `screening_rulings_term_check` (`0021:173`), which §7 does not name.
  - **27:** `screen_decide.sql:80-82` cancels the whole job on any refused question, a delivery's too.
  - **28:** a later message on an open job cannot be a `brief`, because of `screenings_one_brief_idx`.
  - **Stage 2:** an `allowed` row can follow only a question, never a refusal (`0021:113` and `:130`).
- **Correction required:** name these four in §7. No table changes now.

### B9. Cases that would stay green for a wrong door
- **Claim:** the cases hold every sentence of §5.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - Every `clear` case (S5, S6) is plain ASCII. A door that counted bytes would pass.
  - No `clear` case holds a capital `I`.
  - `screenings_job_idx` is not asserted (`catalogue.ts:74-78`), so its loss would go unseen.
  - Nothing tries A1, B2, B4 or B5.
- **Correction required:** one case each, for instance `ş zor nuf zor` and an Arabic pair.

### B10. No full run of `halal/` after the last change
- **Claim:** the evidence shows the committed code green.
- **Verdict:** STANDS for the two files in the folder.
- **Finding:** `second-run.out`, made after the index and sweep change, holds three of the six `halal/` files: migration, worker and tables. Birth, rulings and the file reader ran only before it.
- **Correction required:** one whole run of `halal/` at the commit.

### Attempted and REFUTED

| Claim tried | Why it fails |
|---|---|
| A service, worker or other account writes a ruling or an answer | Grants and the right check; every other door lacks an insert (B4 is the one exception) |
| A worker refuses, allows or ends a job | `screen_report` can only pass or ask; `failed` is refused |
| A part starts before the screening spoke | Need added in `fn_part_open.sql:80-88`; claim and law both ask it |
| An allowance reaches another order | Bound to source, key, company, client, digest and the exact versions |
| A ruling withdrawn mid-birth mixes two readings | One STABLE reading supplies answer, number and versions |
| Deadlock between doors | Source, deal, job; screening, job; job, run. The keys taken are compatible |
| The sweep ends a wait wrongly | `bool_and` is empty or false without a full yes; re-read under the lock |
| Text breaks out of the `answer` | JSON escaping; constant headline |
| The slice overflows at 20,000 | 69 rows × 280 = 19,320 within 19,400; a 23rd note would not fit |
| An event, alert or refusal names a term | Payloads hold ids and counts; no door's message carries a value |

**Also UNVERIFIED:** the cost of a birth, a claim and a sweep among 20,000 open and 200,000 ended jobs, and 20 rulings of 1,000 terms over 200,000 characters in this code.

## Part 3: what the brief needs and the piece does not meet
1. His no must hold, or he must be told that it came too late (A1).
2. Every doubt must reach him, not only the first (B1).
3. No single message may hold a mailbox for minutes (B2, B3).
4. His right must be live at the moment of writing (B4).
5. A list that silences itself must be refused (B5).
6. Piece 35 needs to know which open questions still matter; overtaken ones look the same today.
7. The list writer must be told that Greek capitals are usually typed without accents, so the unaccented spelling needs its own phrase.

**The three I would change first:**
1. **A1:** it is the only place where his word is accepted and has no effect.
2. **B1:** it decides what "screened" means for every later office.
3. **B2 with B3:** both are small changes inside two functions, and both are far cheaper now than under live mail.
