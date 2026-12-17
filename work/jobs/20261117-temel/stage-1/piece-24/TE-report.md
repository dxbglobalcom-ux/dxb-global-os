# Piece 24 — audit test hand

**Test changes written. Typecheck and all 14 file-only tests passed. Instance verification remains with the lead.**

All repository changes are confined to `foundation/tests/birth/`. No database files, shared records, staging or commits were touched.

| Measure | Result |
|---|---:|
| Files changed | 26 |
| New files | 5 |
| Audited case titles | 176 |
| Current case titles | 245 |
| Net increase | 69 |
| Largest changed file | 19,266 bytes |

All 245 expanded case titles are in `/tmp/birth-titles.txt`, collected without executing test bodies.

## 1–12. Cases and expected results against `e7dd70e6`

The red and green assessments below are predictions from the contract and audit reports. They distinguish the behavior under examination from failures caused by the old table shape or function signature.

### 1. Signing transaction

`cases/signing.ts`

- `N14 A book inserted with a written transaction number / later`
- `N14 A book inserted with a written transaction number / earlier`
- `N14 A book inserted with a written transaction number / own`

**Red** for later and earlier. The audited version lacked the books insert guard. **Green** for the transaction's own number.

Both refusals require `23001` and identify `fn_book_signed()` in the server's diagnostic.

### 2. Finished work

`cases/needs-finished.ts`

- `N20 Retired tool cannot hold delivery / all done`
- `N20 Retired tool cannot hold delivery / optional failed`
- `N21 Finished work can resume without the tool / release`, `approval`, `choice`, `ruling`
- `N22 A single open part still holds the job / waiting`, `ready`, `blocked`
- `N23 The last run ends during a need wait and the next sweep resumes`

**Red** for N20, N21 and N23. The audited sweep and transition treated a missing tool as sufficient to hold finished work.

**Green behavior** for N22. These are controls against accidentally releasing unfinished work.

### 3. New dependencies through `before`

`cases/before.ts`, `cases/parts.ts`, `fixtures/part-opening.ts`

- `P7 The class check waits past the plan for the new merge`
- `P7 Three designs, merge, class check and delivery`
- `P8 Two waiting parts retain their events and attempts`
- `P9 Before rejects an empty, repeated, null or nested target before isolation`
- `P9 Before refuses a part that is ready`, `working`, `done`, `failed`, `blocked`
- `P9 Before refuses a missing part and a waiting part of another job`
- `P10 Before refuses a circle through 0 other parts`
- `P10 Before refuses a circle through 2 other parts`
- `P10 Broken need, missing target, nonwaiting target, circle in that order`

**Red** throughout. The audited function had thirteen arguments and could create only outgoing dependencies.

The standing P2, P3 and P6 calls now use the fourteen-argument fixture. The delivery cases use real claims and run endings.

### 4. One policy revision at birth

`cases/publication.ts`

- `G9 Publication before the deal lock clears gives the new policy`
- `G10 Publication at the job insert leaves the old policy`
- `G10b A birth commits before the pending publication and keeps the old policy`
- `G11 No mixed policy across a wait on contact principal`
- `G11 No mixed policy across a wait on books`
- `G11 No mixed policy across a wait on job_type_parts`

**Expected red at the books barrier** if PostgreSQL exposes the audited split between the template and book readings. The other barriers are consistency controls and can pass the audited behavior.

The publication writes the new book, its need, the mandatory check and its dependency in one transaction. Each result checks the pinned book, job status, parts, dependency and unmet need together.

The sharper barrier's ability to expose the old split remains unverified on PostgreSQL.

### 5. Invalid identities

`cases/commission.ts`

`C9 Invalid identity alone and before no_master` has six variants.

- `company`
- `job_type`
- `actor`
- `run`
- `service as agent`
- `agent as service`

**Red** for an unknown type alone and for invalid identities competing with `birth.no_master`. The audited master selection preceded the relevant validation. The other isolated invalid identities should already return `22023`.

Every variant also establishes the competing no-master refusal independently.

### 6. Needs, walls and reach

`cases/signing.ts`, `cases/table-catalogue.ts`, `cases/table-checks.ts`, `cases/table-rows.ts`, `fixtures/work.ts`

- `N15 The signing guard refuses a machine tool for an unwalled seat`
- `N16 A signed need survives a change with the grants and then holds the job / wall first`
- `N16 A signed need survives a change with the grants and then holds the job / reach first`
- `T Book needs bind three ids and permit both legal walls in the signing transaction`
- `T Columns, generated fields, guard operations and new event words`
- `T Ordered primary, unique and foreign keys, delete restrictions and the open jobs index`
- `T No new check answers unknown on any combination of empty columns`

**Red** against the audited table and signing behavior. The old composite references froze the wall and reach. The old rejection came from the table check instead of the signing guard.

The updated fixture supplies the three identifiers alone. The catalogue still checks exact columns and references. The check grid continues exercising any remaining checks.

### 7. File 0020 against simultaneous signing

`the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`

- `T 0020 waits first at books for a signer with a need`
- `T 0020 waits first at books for a signer without a need`
- `T A signer with a need waits at books behind 0020 locking book_tools`
- `T A signer without a need waits at books behind 0020 locking book_tools`

**Red** against the audited lock order. The file previously took `book_tools` first.

The replacement checks actual blocking edges and prior table locks. The refusal is compared with an isolated retry, with the snapshot and standing rows checked for preservation.

### 8. Sweep races

`cases/needs-races.ts`, `cases/needs.ts`

- `N24 Grant between sweep and wait leaves zero lacking, then resumes`
- `N25 Withdrawal between sweep and resume loses only the grant`

**Expected green behavior** against the audited version, according to Fable B3.

N24 requires the zero count and both null identifiers during the planted race, then checks an ordinary shortage with its actual identifiers and count. N25 compares the complete observed state, allowing only the concurrent grant withdrawal.

The ordinary event insert occurs too late for these two races. The test therefore installs a temporary owner-only transition wrapper on the disposable instance, takes the event lock at transition entry, delegates to the original routine, restores it in `finally` and verifies its original OID.

### 9. Claim races

`cases/needs-races.ts`

- `N26 Withdrawal at the claim event bars the next part / routed`
- `N26 Withdrawal at the claim event bars the next part / working`

**Expected green behavior** against the audited version under corrected decision 11.

Both use the real event insertion lock. They accept a completed first claim or an atomic `job.need_unmet` refusal. Both require subsequent claims to skip the job until restoration.

### 10. Auditor coverage gaps

| File | Case titles | Audited prediction |
|---|---|---|
| `cases/commission.ts` | `C1c Signing and speech after BEGIN use the wall clock` | Green. The audited implementation used the wall clock. |
| `cases/replay.ts` | `K3b His commissioned order compares headline, words, budget and assumptions separately` | Green. Exercises four previously untested comparisons. |
| `cases/parts.ts` | `P5 Master load / received`, `routed`, `working`, `waiting`, `delivered`, `closed`, `cancelled`, `failed` | Green. The audit found the load calculation correct. |
| `cases/replay.ts` | `K2b The same message is again after cancelled`, `failed` | Green. Replay should retain the original job. |
| `cases/desk-slices.ts` | `D8c The longest terms withheld at 20000 open by the number beside their headline` | Green. Withholding is permitted and the numbered opening must recover the terms. |
| `cases/together.ts` | `G12 A pending birth permits a concurrent change to contact_authorities`, `channel_uses`, `contacts` | Green. The audited birth took no conflicting locks on those rows. |
| `cases/desk-cards.ts` | `D6b Names stop at the first that cannot fit even if the next one fits` | Unsettled. The reports establish ordering and length, but do not establish this exact prefix behavior. |

D6b first constructs an exactly 8,000-character card with two short names. It then inserts a longer name between them in byte order.

### 11. Lost connection

`cases/whole.ts`, `fixtures/scene.ts`

- `W4 Server termination before COMMIT leaves nothing and redelivery is born`
- `W5 Commit with an unread birth reply survives disconnect and redelivery is again`

**Expected green** against the audited transactional and replay behavior.

W4 requires server termination, an aborted transaction and an unchanged independent snapshot. W5 pauses delivery to the PostgreSQL driver before sending the autocommit call, observes the committed receipt independently, disconnects with the reply outstanding and retries.

### 12. File reading

`without-the-bench.test.ts`, `fixtures/files-questions.ts`

- `L Both dependency directions have one maker even in separate inserts`
- `L Paired needs predicates pass as NOT EXISTS or a fresh array on both reads`

**Green** for the existing sole-maker inspection and both repeated predicate forms.

**Red observed** for equivalent predicates with different aliases on the set-returning function. The previous reader returned `candidate tests` for that valid spelling. I corrected alias normalization and retained negative controls for changed columns and arguments.

The complete file-only suite subsequently passed.

## Standing cases and shared fixtures

- `fixtures/part-opening.ts` centralizes the new part-opening signature.
- `fixtures/desk.ts` and `cases/desk-slices.ts` use that signature and share the measured card-sizing helper.
- `fixtures/work.ts` supplies the revised need shape.
- `fixtures/scene.ts` exposes its existing guarded installer session for disconnect tests.
- `cases/table-permissions.ts` updates `T Six signatures, answer columns, direct grants and effective rights` and `T Four real logins cannot read the tables or call a private door`. Both should be **red** against the old function arity.
- `on-a-fresh-instance.test.ts` and `needs-on-a-fresh-instance.test.ts` register the new groups.

## Verification

**✓ VERIFIED**

`pnpm -s foundation:typecheck`

```text
Exit 0
No diagnostics
```

`pnpm -s exec vitest run --config foundation/tests/vitest.config.ts birth/without-the-bench.test.ts`

```text
✓ birth/without-the-bench.test.ts (14 tests) 784ms
Test Files  1 passed (1)
Tests       14 passed (14)
Exit 0
```

No file-only case remains red because of concurrent implementation work.

`git diff --check -- foundation/tests/birth/` passed. The temporary validation scripts confirmed the filename restrictions, byte ceiling, title counts and absence of duplicate titles within each suite. I reviewed the changed lines against the twelve design smells and consolidated the shared opening and card-sizing logic.

## Unverified and assumptions

**⚠ UNVERIFIED — instance execution belongs to the lead.**

The five instance suites contain 231 registered steps, including setup and teardown. I ran none of them. I also did not execute the audited database implementation.

The remaining assumptions are:

- The PostgreSQL diagnostic identifies `fn_book_signed()` through its error context.
- The publication barriers expose the indicated PostgreSQL lock modes. The books barrier's precise snapshot timing needs bench evidence.
- The sweep probe can temporarily relocate and restore the original routine on the disposable instance. The refusal may retain the transition's door name or use the sweep's.
- The disconnect tests assume the bench's direct PostgreSQL socket and installer termination privilege.
- A standing `received` job and a waiting part with nonzero attempts use owner-written fixtures because ordinary birth immediately routes a job and returning a finished part clears its attempts.
- The card prefix test follows the explicit brief where the contract itself specifies length and ordering without explicitly defining whether a later, shorter name may fill a gap.

The old required wall and reach columns can cause the revised need fixtures to fail before reaching their behavioral assertions on `e7dd70e6`. The predictions above identify that distinction.

**Handover:** `/tmp/birth-titles.txt` contains all 245 titles. The changes remain unstaged and uncommitted for the lead's review.