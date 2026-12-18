# Delivery permission · 0023

The [contract](../SPEC.md) and [independent baseline](TESTS.md) precede the implementation. All runs used the isolated foundation bench, invented data and a test receiver. No real send, production account, new policy or client response was created.

## What was measured

From the repository root, `pnpm -s --dir foundation/tests exec vitest run --config vitest.config.ts --no-cache --allowOnly=false --retry=0 outward/` ran 216 cases in 14 files. The first complete execution took 717.25 seconds, with 214 passes and two failed fixture controls. The other 12 files passed in full. Rerunning the same command with `outward/authority-on-a-fresh-instance.test.ts outward/installation-on-a-fresh-instance.test.ts` in place of the directory passed 48/48 in 114.15 seconds. The titles, order and multiplicities of all 216 original cases match the baseline lock. This is coverage across two runs. A single-revision verdict requires the formal lock check.

The [scale measurements](scale-observations.json) came from the full run. There were 200,000 additional decisions and 40 current ones. The desk slice took 74.158 ms, submission 196.724 ms and the signed decision 313.35 ms. The blocked decision timed out at 8,009.58 ms and left no partial record. The dispatch eligibility check took 90.682 ms. With 32 healthy requests and 12 held jobs the next stale head still progressed. The held and drain phases took 18,139.54 ms and 13,743.71 ms across their batches. These are local samples.

`pnpm -s foundation:bench --only proof` returned [BENCH_PROOF_GREEN](chain-proof.out) for 24 steps on the changed tree. The fresh install and upgrade from the seven-file anchor both reached 23 migrations, 106 routines and six vocabularies. Both snapshots had 11,311 lines, both privilege checks 250 and both outside checks 26. The instance was absent at exit. The proof log omits the private run directory, instance identifiers and loopback address.

## Changes prompted by failed controls

- The original relationship change could never reach permission logic. The client row does not admit an end, and its start is fixed. The case first proves the existing refusal, then isolates the expired interval inside the rollback-only fixture, calls the real engine door, checks the restored constraint, grants and data, and repeats a successful control.
- The second-job input test registered terms twice for the same deal. It now reuses the first actual profile and assigns one separate commission to the second job. A foreign recipient gets a distinct test address. The desk case finishes the maker's run before a different run names that artifact in its instructions.
- The reference pass removes vocabularies in reverse order. Removing two used names together hit the event constraint first. The revised tests isolate each removal, including rollback of the earlier addition to the handler vocabulary.
- The initial generated interface took 25,745 bytes. The new generator shares nullable input rows and retains array members, defaulted arguments and overloads. `pnpm -s foundation:test foundation/tests/engine/catalogue-rows.test.ts` moved from two failures and one pass to 3/3 after generation from the live catalogue. The file measures 19,549 bytes. `pnpm -s foundation:typecheck` exited 0.
- The [numbered migration check](../migration-review/REVIEW.md) is separate. All handwritten routines remain subject to the 20,000-byte limit.

## Final checks before independent implementation review

The test-only commit `97d40b61` includes the 21 affected locks. The product commit `d8c6025d` holds the migration, routines, references and catalogue types. No protected input was removed from the previous locks. All 216 identities from `09f6d459` are unchanged. The additional answer-history assertions cover the 38 interface with actual desk reads, omitted entries, first and later corrections, replays and a deliberately corrupted history in memory.

`pnpm -s foundation:verify piece-27 --rev d8c6025d` returned [LOCK_GREEN, 216/216 in 14 files](verified-revision.out) on a clean copy. The candidate tree matched the commit. The authenticated decision took 275.36 ms under the large-history control. The deliberate wait stopped at 8,009.91 ms. The instance was absent at exit.

The earlier compatibility run used `pnpm -s --dir foundation/tests exec vitest run --config warm/day.config.ts --no-cache --allowOnly=false --retry=0` for eligible groups. Cold-only tests retained their normal path. Its 156 files covered 6,068 earlier cases. The first run exposed 53 failures including dependent stops, across nine files. The repaired cases retain the exact historical order and client situations on 0022, assert the current authority on 0023, include the new row fields and referential cycle, and check both the screening event and the precise job wait. New controls also verify the published API and keeper order. The 18-file follow-up included all nine failing files, adjacent controls and the three added answer-history checks. It passed 800 of 802. Two recipient controls attempted to set a future end. The final control gives the independent authority a real end after message time and before insertion. The cold recheck passed 18/18. The latest full results for each file matched all 6,068 earlier cases. None were skipped. The sign-in suite emitted its anticipated stale-sibling removal notice. The separate nightly verification remains on its normal schedule.

`pnpm -s foundation:typecheck` exited 0 with all ten assembler sources included. The [implementation review and verified corrections](REVIEW.md) follow this initial build. The historical-customer-card limit is tracked with its actual owners in [BUILD §11](../../BUILD.md#11-what-a-pieces-spec-still-owes-the-audits).
