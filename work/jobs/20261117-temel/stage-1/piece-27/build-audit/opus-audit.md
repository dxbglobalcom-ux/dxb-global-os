**Report to the lead: B85 · stage 1 · piece 27 blind implementation review of d8c6025d against SPEC-1-9.md**

## Verdict

For the parts that matter most for safety, the implementation does what the CEO asked. A delivery reaches the outbox only after his own signed yes. A refusal, a void or a changed fact leaves nothing that can be sent. A client answer can only count for a sample that has a confirmed receipt. I found no blocking (A) item.

I found one B item: in one reachable desk setup, his yes can never be recorded. I found one C item: the sweep holds several job locks at once, a pattern that predates this piece. All of this comes from reading the code and the raw logs. I ran nothing.

## Raw evidence read

- **Final verify run:** `verify-piece-27.out` ends `LOCK_GREEN piece=piece-27 lock=97d40b61 candidate=9e0bb4cd cases=216`. 14 files and 216 tests passed, exit 0.
- **Typecheck:** `review-typecheck.exit` is 0 and the output file is empty.
- **Earlier red runs:**
  - `trial3.log` had 2 failures, both test-side (a TypeError at `authority-route.ts:151` and a reference-pass expectation). They were corrected in the 02 test files and were green in `recheck.log` (48/48) and in the final run.
  - `compatibility-corrected.log` had 2 failures in `artifacts/tables` K, from a fixture writing `contact_authorities.ends_at` ahead of time. That file was green 18/18 in `lastRecipient.log`.
  - The `day-law`, `day-desk` and `day-catalog` failures were superseded by later green batches, according to `control-coverage.json` "latest".
- **Scale:** `scale-observations.json` shows work that grows linearly with desk history: about 0.8M tuple visits for a submission over 200k desk entries, about 190 ms, with some temp spill. That is under the test's bound, and nothing grows quadratically.

## Findings

### B1. The release's own answer entry can void a yes when the gate's spec names the answer entry as an input

- **Claim tested:** "A release must survive its own desk line." This is SPEC §14 ("permits exactly this entry to follow the bound slice without invalidating the act"), §20 ("The release's own desk entry must not void it") and §8 group E.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION (static trace, not executed).
- **Finding:**
  - `fn_answers_write.sql:10-14` always writes the new answer entry with `replaces` set to the previous answer entry.
  - `fn_action_desk.sql:21-27` exempts the release's own entry, but only from the "later answer" test.
  - The named-input test at `fn_action_desk.sql:31-39,51` treats any replaced input entry as invalid and has no such exemption.
  - Nothing stops a spec from naming the answer entry. `desk_write.sql:97-105` lets the job owner's run write a spec for any part. `fn_desk_write.sql:138-188` only refuses stale inputs or a part that is working or done; it has no rule on the kind of entry named.
- **Minimal reproducer:**
  - Prerequisites: a configured site trial job. The CEO has already answered one question on it (for example the choice), so a current answer entry A exists. The client.approval gate is waiting or ready.
  1. `os_engine`, in a current run of the owner's ceo.choice part, calls `desk_write(kind='spec', part=<client.approval>, replaces=<gate spec>, inputs=[A] …)`. It is accepted.
  2. Normal progress follows: merge, checks and reader finish. The owner claims the gate, calls `desk_read`, then `action_request(...)`. The request is accepted because A is still current. The job waits on release.
  3. The CEO, signed in, calls `action_decide(request, hash, true, null)`.
- **What happens:**
  - `action_decide.sql:64-76` writes the event and the release, then the new answer entry A′, which replaces A.
  - `fn_action_queue.sql:8-10` asks `fn_action_eligibility('enqueue')`. The desk check sees input A replaced, so the result is `desk` (`fn_action_check.sql:62-66`).
  - The door raises OS001 `action.ineligible` and the whole decision rolls back.
  - Every retry does the same. The request stays `pending` and the job stays waiting on release.
  - `fn_action_stale` never picks it up, because no desk entry is left after the slice.
  - Only a "no" can commit.
- **Consequence:** the CEO cannot approve a valid delivery. Liveness is broken; safety is not.
- **Correction required:**
  - In `fn_action_desk` lines 31-39, ignore a replacement whose number equals `releases.entry` for this request, mirroring lines 24-26.
  - Regression test: a gate spec names the current answer entry. His yes returns `approved`, writes exactly one outbox row and one `outbox.queued` event, and dispatch is `eligible`.
  - Negative twin: an unrelated later answer replaces that entry, and the request is voided with `desk`.

### C1. The sweep can hold several job locks in one transaction

- **Claim tested:** §21 "One job per transaction" and §17 "takes one job with SKIP LOCKED".
- **Verdict:** STANDS. The pattern was already there at file 22 (`tells/fixtures/at-file-22/needs_sweep.sql:47-78`) and the new passes extend it.
- **Finding:**
  - `needs_sweep.sql:26-41`: pass 1 keeps the job locked when the recheck returns `unchanged` or `busy`, then moves to the next candidate.
  - `:97-115`: pass 3 does the same when the second look fails.
  - `:138-147`: pass 4 does the same when `fn_job_complete` returns false.
  - All of these locks are SKIP LOCKED or NOWAIT, so there is no deadlock. Worker and CEO doors on those jobs simply block until the sweep call returns.
- **Correction (optional):** run each candidate inside a subtransaction that rolls back when nothing changed, which releases its locks, or stop after the first locked candidate.

## Claims I tried to break, with no defect found

- **No send without his yes:**
  - Only `action_decide` writes releases, and it checks `fn_is_ceo` before any lookup and again after the lock and after writing (`action_decide.sql:12-14,35-38,87-90`).
  - A gated outbox row needs an approved release through a foreign key, and an approved release needs its outbox row at commit (`0023:312,333-342`).
  - There is no receipt writer in production, and a receipt is refused for a voided request (`0023:352-407`).
  - Grants match §7.
  - Tests use a real signed-in non-CEO over HTTP, forged JWT claims, the service logins, and temporary EXECUTE for a foreign opener (`authority-decision.ts:11-26`, `authority-workers.ts:56-157`).
- **Changed facts stop a send:**
  - Route, evidence, watermark, ruling revision, reading and fault ordering, and a pending reply are rechecked at question, enqueue and dispatch (`fn_action_check.sql`, `fn_action_desk.sql:53-92`, `fn_action_evidence.sql`).
  - A stale request is voided, never decided, and a void returns normally.
- **Line and replay rules:**
  - A request on an unresolved predecessor is refused; a rejected version or one already sent to the same contact or destination is refused (`action_request.sql:65-162`).
  - Same-run and successor replay behave as specified.
- **Client answers:**
  - A question needs the latest confirmed sample (`artifact_ask.sql:94-110`).
  - The time order `made ≤ sent < said ≤ received ≤ given` and the latest sending are enforced (`fn_client_reply_verify.sql`).
  - The gate checks only its newest question (`fn_gate_met.sql`).
- **Closure:**
  - Only the sweep can close a job. The completion proof is witnessed by the transaction that writes it (`fn_moved` 0023:790-798, `fn_job_complete.sql`).
  - An internal job cannot close a client job's path.
- **Byte reading:**
  - The manifest is checked as dense and in order, bytes are matched against size and SHA-256, the limits are checked before decoding, UTF-8 is strict, the secret predicate runs on both projections, and a "clear" is refused when inspection is needed (`fn_content_files.sql`, `screen_report.sql:190`).

## Coverage and limits

- **Read in full:** SPEC; the 0023 schema; all new doors and core helpers listed in `paths.txt` except those named below; the `needs_sweep` text at file 22; parts of `job_open`, `desk_read`, `run_claim` and `part_transition`; two test case files and the scale test; the removed-test hunks in 02 (they are moves or adaptations, with no `.skip` or `.only` anywhere); the 05 generator diff; all raw logs listed above.
- **Not read in full:** `program_report`, `fn_program_pass`, `fn_part_open`, `fn_birth_plan`, `fn_answers`, the body of `part_transition`, `doors.ts` and `types.ts`, most outward test files, the lock JSON contents, and the 01 and 03 diffs (I reviewed the final source instead).
- **Evidence I could not tie to d8c6025d:**
  - The green line names candidate `9e0bb4cd`, and nothing in the inputs maps it to d8c6025d.
  - The older affected-test batch logs carry no commit id.
  - `proof.log` is for `aef525d0` with `tree=differs`.
  - `day-cold` recorded exit 1 although all 1196 tests passed; the log does not show why.
  - I assumed, but could not hash-check, that the `/home/dxb/work` checkout equals d8c6025d.
- **Not exercised:** I ran no database or test command, so every concurrency and lock claim above rests on reading the code plus the passing logs.
