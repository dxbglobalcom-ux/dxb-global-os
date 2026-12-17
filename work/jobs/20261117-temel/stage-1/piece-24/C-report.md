# Piece 24 — implementation report

**The implementation is ready for the lead’s first database run.** Typecheck passed. All 12 locked birth file tests passed. Database behaviour remains unverified.

## Files written

| File | Work |
|---|---|
| `db/schema/0020-the-birth.sql` | Five tables, binding keys, guards, signed book needs, desk constraints and open-job index. |
| `db/reference/event_types.json` | Added `job.opened` and `part.opened` in catalogue order. |
| `db/functions/job_open.sql` | Birth, replay, commission checks, master selection, initial desk, parts and routing. |
| `db/functions/fn_part_open.sql` | Sole creator of parts and dependencies. |
| `db/functions/fn_needs_unmet.sql` | Missing grants by book and seat role. |
| `db/functions/fn_client_card.sql` | Client memory snapshot, ordered and bounded to 8,000 characters. |
| `db/functions/needs_sweep.sql` | One-job sweep, fresh reading after locking, restricted to tool-related waits. |
| `db/functions/fn_book_signed.sql` | Signing-transaction guard. |
| `db/functions/job_transition.sql` | Working-state refusal and missing-tool alerts. |
| `db/functions/run_claim.sql` | Matching needs checks before and after the job lock, with a final check for working jobs. |
| `db/functions/fn_desk_write.sql` | Runless terms and card entries. |
| `db/functions/desk_read.sql` | New section order, protection of both kinds and 23 check notes. |
| `db/functions/desk_headlines.sql` | Terms and card pages. |

## Contract decisions

Line numbers refer to the current working tree.

| Decision | Implementation |
|---|---|
| 1 — Signed deals | `0020-the-birth.sql:60–97` |
| 2 — External principals and fixed identities | `0020-the-birth.sql:99–134`, `job_open.sql:242–247` |
| 3 — Message sources and birth records | `0020-the-birth.sql:136–213` |
| 4 — Birth arguments, ordering, replay and refusals | `job_open.sql:3–233` |
| 5 — Master and complete birth transaction | `job_open.sql:209–295` |
| 6 — Lock order and concurrent principal creation | `job_open.sql:96–121,159–182,242–247` |
| 7 — Brief, terms, card and desk | `0020-the-birth.sql:263–290`, `job_open.sql:236–238,266–274`, `fn_client_card.sql:3–76`, `fn_desk_write.sql:29–49,81–84,169–174`, `desk_read.sql:73–85,164–181`, `desk_headlines.sql:22–24,65–77` |
| 8 — Type-defined first parts | `0020-the-birth.sql:215–261`, `job_open.sql:221–227,276–288` |
| 9 — Part creation and dependencies | `fn_part_open.sql:3–106` |
| 10 — Signed needs and seat grants | `0020-the-birth.sql:1–58`, `fn_book_signed.sql:3–20`, `fn_needs_unmet.sql:3–15` |
| 11 — Working, claims and alerts | `job_transition.sql:37–53,70–80`, `run_claim.sql:47,92–111,128–133` |
| 12 — Needs sweep | `needs_sweep.sql:3–65`, `0020-the-birth.sql:156` |
| 13 — Keys, permissions and refusals | `0020-the-birth.sql:19–290`, refusal branches and final privilege statements of the new doors. |

## ✓ Verified

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit `0` |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts birth/without-the-bench.test.ts` | `12 passed (12)` |
| `git diff --check -- db` | Clean |
| `python3 /tmp/dxb24-audit.py` | `PASS triggers 10 foreign keys 24 event words 18 files 13 max 19083` |

The audit script checked the file set, byte limits, matching guard text, trigger enablement, foreign-key restrictions, privilege statements, catalogue ordering and identical claim conditions.

I also reviewed my changes against the twelve engineering smells.

### Other instance-free tests

I ran all 17 remaining `without-the-bench` files individually.

Four older expectations need the scheduled update.

| Suite | Failure |
|---|---|
| `law` | Catalogue expects 16 words. The implementation supplies 18. |
| `memory` | Existing reader list excludes `fn_client_card.sql`. |
| `snapshot` | Existing schema list excludes `0020-the-birth.sql`. |
| `tells` | Existing function list expects 33 files. The implementation supplies 39. |

The sandbox also discarded Node subprocess output. I reproduced this independently, then reran the four affected suites with a temporary `/tmp` output adapter that preserved their original output descriptors and assertions.

The remaining connection failures were exclusively `connect EPERM` where `ECONNREFUSED` was expected.

**Final diagnostic tally across those 17 files:** 515 passed, four outstanding expectation changes, 15 sandbox connection failures.

No locked birth test appeared to contradict the contract.

## Implementation choices

Where the contract left discretion, I chose the following.

- **Initial parts.** Integer places and a single reading of the type’s instructions and dependencies. Sparse places remain valid. Only their positions enter the ordering step.
- **Actor validation.** New client births require a service principal. New CEO births require an agent principal. Verification of the actual message and answering turn remains with pieces 28 and 29.
- **Replay.** The immutable deal ID identifies the commission. Internal orders compare their original terms field by field. Client redelivery ignores subsequent classification, headline, budget and assumptions.
- **Client card.** Every front heading is reserved before fitting bodies. Naturally absent bodies remain whole. Named entries occupy the remaining space in byte order.
- **Part arguments.** A nonexistent seat, incompatible agent, missing actor or nonexistent supplied run receives `22023`. A dependency array may have any lower bound because decision 9 specifies dimensionality without requiring a lower bound of one.
- **Late tool withdrawal.** A working job receives an additional check after the run insert because it has no new job transition to catch that race.
- **Grant restored during a wait transition.** If the shortage disappears between the caller’s reading and the event’s reading, the event records zero lacking and null seat and tool. The next sweep can resume the job.
- **Existing book needs.** Migration refusal uses SQLSTATE `55000`, following file `0017`.

## ⚠ Unverified

I did not start or access an instance, run Docker, execute the chain, or run instance-dependent cases.

The lead’s first run must establish PostgreSQL 17 compilation and execution, populated migration behaviour, concurrent births, rollback, event delivery, card boundaries, claim races and the 20,000-job performance requirement.

The file tests cannot establish those properties. Particular attention is warranted for the working-job withdrawal race, concurrent changes to type instructions, and a grant restored immediately before a wait event.

## Handover

No test, lock, contract or board file was changed. Nothing was staged or committed.

One scope exception occurred. The higher-priority session closure instruction required updating `work/STATE.md`. I replaced only the existing piece-24 progress sentences on lines 30, 102 and 175, preserving the surrounding material.

**The code remains in the working tree for the lead’s review. No database or acceptance claim is made.**