# Blind implementation review: B85, stage 1, piece 27 (database authority to send one exact delivery)

**Answer to the lead:** within what I traced, the implementation does what the CEO asked. No client delivery, revision or final can reach the outbox without his own signed yes on that exact act, and I found no blocking defect. There are four B items: one narrow contract deviation, one design constraint to settle before piece 41, and two evidence gaps. I read about a third of the changed functions, so this covers the send-authority core, not the whole change.

I ran no commands; this is a read-only review using file reads and searches only. No Git, bench or network was used.

## Findings

### 1. Class B: replay of a yes during the stale-but-not-yet-voided window
- **Claim:** §20 says a byte-identical repeat returns `void` if the accepted decision has since been invalidated; §17 says an approved item that permanently ceases to qualify is immediately ineligible, even before its void is materialized.
- **Verdict:** REFUTED by code trace (not executed).
- **Finding:** the first-decision path rechecks eligibility, but the replay branch only looks for a materialized void row.
- **Evidence:**
  - `db/functions/action_decide.sql:46-53` (replay branch) against `:58` (recheck on first decision).
  - `db/functions/fn_action_status.sql:14-25` returns `void` only from an `action_voids` row.
- **Reproducer:**
  1. `os_engine` calls `action_request` for a delivery; the request is pending.
  2. The signed-in CEO calls `action_decide(..., true, null)` and gets `approved`.
  3. The same CEO writes a new ruling through `ruling_write`. The evidence check now returns `screen` (`fn_action_evidence.sql:86`).
  4. Before any `needs_sweep` runs (engine down, or job skipped as busy), the CEO repeats step 2 byte-identically.
  5. Result: `approved`.
- **Consequence:** he is told a permission stands that the contract says is already lost. No send can follow, because `fn_action_check.sql:53-73` refuses at dispatch.
- **Correction required:** in the replay branch, for an approved prior, evaluate `fn_action_check(proposal,'dispatch')` read-only and return `void` on a permanent reason, without writing.
- **Regression:** yes, then a new ruling, then identical replay with no sweep returns `void` and rows are unchanged; the control without the ruling returns `approved`.

### 2. Class B: a successfully completed probe has no settled state
- **Claim:** §7.1 says a legitimate completed external act is allowed on the internal path; §8 L requires permitting an internal finish after an unrelated authorized act settles.
- **Verdict:** UNVERIFIED. Only the non-sent outcome is exercised, and the fact writer belongs to piece 41.
- **Finding:** the projection cannot express a completed probe.
  - `fn_action_status.sql:7-13` returns `sent` only from `delivery_receipts`, which is gated-only (`0023:360`).
  - Every dispatch fact other than `not_sent` or `executing` becomes `unknown`.
  - `fn_job_complete.sql:42-43` requires every request to be `sent`, `not_sent`, `rejected` or `void`.
- **Evidence:** `foundation/tests/outward/cases/completion-program.ts:221-229` (L12) closes only after the fixture fact `not_sent`.
- **Consequence:** once piece 41 reports a probe as executed, that internal job can never close. No service can supply that fact today; only the fixture can.
- **Correction required:** define the settled-success state for an autonomous act in the projection now, or record it as a named obligation of 41. Add the positive twin to L12: probe executed, then job closes.

### 3. Class B: the evidence is not bound to the reviewed product
- **Claim:** build proof, chain proof and affected older tests are green for `d8c6025d`.
- **Verdict:** UNVERIFIED.
- **Evidence:**
  - `proof.log:2,30` reads `rev=aef525d0… tree=differs`. The chain proof ran on another revision with a dirty tree.
  - `verify-piece-27.out:334` reads `candidate=9e0bb4cd…`, which is a tree id (`foundation/lock/src/verify.ts:47`). Its equality with the tree of `d8c6025d` cannot be shown from the inputs without Git.
  - The `day-*`, `compatibility-corrected`, `recheck` and `lastRecipient` logs ran in the live working tree and carry no revision.
  - `control-coverage.json` "latest" is a composite. The day runs had 53 failures (`day-verdicts.json`) and `compatibility-corrected.log:123,125` still had 2. The files that passed earlier (for example runs 199, birth 149, auditor 2105) were not re-run after the corrections, and I cannot tell whether those corrections touched product SQL.
- **Correction required:** one chain proof and one full affected-suite run at the committed tree, each log stating the revision and tree.

### 4. Class B: sweep cost over request history is not measured
- **Claim:** §17 requires selecting possible invalidations by indexed differences; §8 requires measuring normal and busy sweeps with many unaffected jobs.
- **Verdict:** UNVERIFIED.
- **Finding:**
  - `fn_action_stale.sql:10-37` has no index-selective predicate for live heads, so each sweep passes over all of `action_requests`.
  - `needs_sweep.sql:46-58` calls `fn_action_status` per waiting or final part.
  - I6's 200,000 records are desk decisions on one job (`delivery-scale…test.ts:21-39`), and I7 uses 44 jobs.
  - A large terminal request history across closed jobs is not exercised.
- **Correction required:** measure the sweep with a large closed-job request history and restrict candidates to live jobs first if it grows linearly.

### Class C
None found in the files I read. The `run_end` lock-order issue left at BUILD §11 was not reviewed.

## Claims that stand after attempted refutation

- **No delivery is queued without his yes.**
  - The outbox requires its own positive release for a gated row (`0023:333-336`).
  - A delivery is always gated and a probe always autonomous (`0023:242-244`, rule FK at `:225`).
  - An artifact always means delivery whatever the label (`action_request.sql:19`).
  - Only `fn_action_queue` inserts, and for a delivery only `action_decide` reaches it.
  - `action_decide` is granted to `authenticated` alone; CEO identity is checked before lookup, after locks and before return (`action_decide.sql:12,35,87`).
  - Test evidence: B4, B5, B7, F4/B6, G2-G4.
- **One exact act.**
  - The hash covers route, version, screening, ruling and evidence (`fn_action_hash.sql`).
  - Wrong hash, changed words and a flipped answer are refused.
  - Each failure point rolls back (G3 covers five injection points plus identity loss).
- **Revisions and repeats.**
  - A rejected version cannot return (`action_request.sql:149-154`).
  - A sent version cannot be sent again under any part or purpose (`:142-148`).
  - An unresolved predecessor blocks (`:80-83`).
  - A sent sample needs its answer before a successor (`:155-162`).
- **Voids.**
  - Receiver outcome takes precedence (`fn_action_check.sql:14`).
  - Void and receipt exclude each other under the request lock (`fn_delivery_outcome.sql`).
  - Cancellation voids heads (`job_transition.sql:155-161`).
  - A change followed by restoration still breaks permission, by slice watermark and desk numbers (`fn_action_desk.sql`).
  - I tried to find a permanent loss the sweep prefilter misses and found none.
- **Holds and closure.**
  - A pending reply blocks proposal, decision, dispatch and closure.
  - Closure needs a same-transaction proof row (`job_transition.sql:123-131`).
  - Only the newest confirmed sample with its own yes counts (`fn_job_complete.sql:82-88`, `fn_gate_met.sql`).
- **Tests.**
  - `03-implementation.diff` touches no tests or locks.
  - The eight outward files changed in `02` remove no assertion.
  - The two `trial3` failures match two justified test adaptations: B9 relationship now uses a planted state in a rolled-back transaction, and the reference removal is split in two.
  - Receipts and receiver facts are planted by the database owner only.

## Coverage and limits

**Actual evidence read:**
- `verify-piece-27.out`: 14 files, 216 cases, `LOCK_GREEN`, exit 0.
- `review-typecheck`: exit 0, empty output.
- Failure excerpts of `trial3` and `compatibility-corrected`.
- `scale-observations.json`.

**Read in full:** `SPEC-1-9.md`, and these under `db/functions/`:
- `action_decide`, `action_request`, `actions_read`
- `fn_action_check`, `fn_action_eligibility`, `fn_action_recheck`, `fn_action_status`, `fn_action_stale`
- `fn_action_queue`, `fn_action_lock`, `fn_action_previous`, `fn_action_route`, `fn_action_worker`
- `fn_action_evidence`, `fn_action_desk`, `fn_action_hash`, `fn_action_frame`
- `fn_dispatch_fact`, `fn_delivery_outcome`
- `fn_job_complete`, `fn_completion_delivery`, `fn_reply_pending`, `fn_wait_answered`, `fn_gate_met`, `needs_sweep`

**Read in part:**
- `job_transition`.
- The 0023 tables for requests, releases, outbox, voids, receipts, profiles and completions.
- Four test files and the outward sections of `02`.

**Not inspected:**
- The content doors (`rulings_read`, `screen_report`, `delivery_unreadable`, `fn_content_*`).
- `fn_action_checks`, `fn_action_gates`, `fn_return_parts`, `fn_moved`, `fn_run_over`, `part_transition`, `run_claim`.
- `artifact_ask`, `fn_approval_give`, `program_report`, `job_open` and birth.
- The upgrade section and keepers of 0023.
- `types.ts`, lock diffs 00/04, and the older tests.
- The wishes, PLAN and BUILD documents; I reviewed against the SPEC as the exact contract.

**Not exercised by anything:** real dispatch, a real receipt writer, real inbound messages and runtime proof (pieces 28-31 and 39-41).
