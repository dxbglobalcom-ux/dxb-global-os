**Verdict: not yet.** The [1n] amendment has the right shape, but two defects leave pieces 27 and 31 without a single buildable reading. Nothing was run; every finding is from reading the diff against the current law.

## What holds
- All four gaps have a stage and a trial.
- The one program runs twice at piece 31 with zero choice rows.
- The client run keeps his release (two releases, two sendings).
- A correction stays on the same job, which fits the one-job-per-deal rule (`db/functions/job_open.sql:204`).
- Reverse-order reopening matches `part.result_in_use` (`part_transition.sql:92`).

## A — blocks
**A1. Nothing calls `fn_job_complete`.**
- **Location:** SPEC §7.1 "Proof of completion" (private, "No new public grant"). The §23 file list (SPEC:704–710) adds no door or sweep. SPEC:524 says only `needs_sweep` resumes a job. BUILD 41 says internal completion needs no executor.
- **Consequence:** piece 41 applies §7.1 after a receipt, when acceptance is still pending. The client program's last fact is the client's yes; the internal program has no executor. Neither closes except by a fixture call, against BUILD §3.1 "every act through the real doors".
- **Correction:** name the trigger and its login (for example, `needs_sweep` evaluates the predicate under the job lock once the last mandatory part ends). Add it to §23 and to test group L.

**A2. A correction against an open question has two readings.**
- **Location:** §7.1 "Receiving corrections" ("record the correction separately from the immutable answer") and BUILD 28 [1n]. Unchanged law: SPEC:594 and 603–607 (no new sample until the previous question resolves) and one answer per question (`fn_approval_give.sql:70`).
- **Consequence:** if the version-2 correction is not that question's no, version 3 can never be offered. If it is, the separate record counts it twice. Case 1 of piece 31 turns on this.
- **Correction:** state that a correction to an unanswered sending is that question's refusal through the existing door, plus a correction row referencing it. Only a correction after a yes stands alone.

## B — fix now
1. **Stores unnamed.** SPEC:702 adds only `job_completion_terms` and `job_completions`. The correction record, the held inbound message and "the type's immutable trial definition" have no table or owner, yet 27's predicate reads them. Name tables, keys and writer (27 creates, 28 writes).
2. **`fn_gate_met` not amended** (SPEC:603–610). After a correction that follows a yes it still returns version 2, so dependents continue on a withdrawn version. Line 609 also still says "41's final condition". Add "no result while an unresolved correction names that sending".
3. **Repeated corrections.** "Evidence tied to its resolution" is undefined, and BUILD 31 fixes exactly two sendings. Define it: a later version's producer names each open correction, and that sending's answer postdates it. Add a two-round case and a late second correction to group L.
4. **Internal use collapses into the check** (§7.1 internal path, BUILD 31.2). One independent run is both check and "use by the intended recipient", and the recipient is no birth argument (`job_open.sql:42`). Pin the recipient in the terms and require a distinct use record.
5. **"Require no client receipt or release row"** (§7.1 internal path) can be read as "none may exist". That contradicts N.13.3: a company job with a legitimate outward act could never close. Reword to "needs none; open requests block".
6. **Owners of items 1–2 are runtime roles** ("master of the first commissioned software type", "project owner"), though N.13 says owners build. His "who does it?" is unanswered for two of four, and stage 4 depends on a type §10 ac says is not opened. Name the building row and a test type on an isolated target.
7. **PLAN:1992 drops "a tool installed in a client's own premises"** from the undesigned revenue legs. N.13.1 designs the installation, not its accounting. Restore the line or add the N.10 terms.
8. **Late message to a closed job** is "retained" with no reviewer and no test; the deal is spent and closed is terminal. Name the reader and add the case.
9. **Project edge from an internal producer:** "required acceptance" is undefined without a client. Say it is the producer's `job_completions` row plus a grant.

## C — pre-existing
None found in the amendment's scope. `job_transition.sql:45–47` still allows a bare `working → delivered` and has no `working → closed`; that is piece 27's work.

## Runtime unknowns
- **Lock order:** BUILD 28's "job lock before updating the question" may invert `fn_approval_give`'s source → ask → job order (lines 48–53), a deadlock risk.
- **Owner's next run:** after a gate reset, the owner may have no claimable part to open the new producer on (`fn_part_open.sql:112–115`).
- **Upgrade:** how the upgrade proof behaves over jobs born without a terms row.

## Report
- **Changed:** nothing.
- **Ran:** Read, Grep and Glob only, on `input.raw`, the named sections of PLAN, BUILD and SPEC, and five `db/functions` files.
- **Not read:** `DELTA-BRIEF.txt` in the same folder, treated as a handover note.
- **Not verified:** any runtime behaviour, and the board rows that would own items 1–2.
