## Test hand G — piece 22

**213 cases, up from 196.** Added 17 cases, renamed one, and retained the other 195 titles. Changes are confined to `foundation/tests/desk/`. No lock, database file, staging or commit changes.

### G1–G10 coverage

Line numbers refer to the current working tree. **RED and GREEN below are expected outcomes against the audited implementation.** The lead owns the database runs.

| Work | File and lines | Case title or coverage | Old code |
|---|---|---|---|
| G1 | `cases/expired.ts:87–132`, `fixtures/barrier.ts:75–95` | `C {door} refuses another service's run while its job is locked` — four doors | RED ×4 |
| G2 | `cases/notes.ts:18–85` | `S After rework the next {check, walk, work} run closes the note handed to it in own_note` | RED ×3 |
| G2 | `cases/slice.ts:74–108,307–339` | `S Each section on its own minimal desk` and the twelve-section exact slice | RED |
| G2 | `cases/budget.ts:160–226` | `S An older check yields exactly the room of the newest twenty-five` — extended with competing result, outgoing note and incoming note, including recovery | RED |
| G3 | `cases/pages.ts:105–121` | `S Only owner slices include open items, even when the service owns the job` — author checked in slice, section page and `all` | RED |
| G4 | `cases/pages.ts:73–87` | `S Last page reports the new desk_at after a {decision, plan} changes` | RED ×2 |
| G4 | `cases/pages.ts:37,56–66,122–131`, `fixtures/slice.ts:7–68` | Existing pagination, maker-history and empty-desk cases now require the exact terminal row and zero-count receipt | RED |
| G5 | `cases/pages.ts:88–96` | `S Opening the same entry before and after an unrelated write reports the current desk_at` | RED |
| G5 | `cases/doors.ts:11,63–68`, `cases/races-read.ts:15–30,39–67` | `P Five signatures and ordered answers` and concurrent opening cases | RED |
| G6 | `cases/history.ts:6–46,107–108` | `S Fifty hidden handovers leave room for a decision and stay private after replacement` — includes the second-input refusal | GREEN |
| G7 | `cases/separation.ts:139–191` | `D Equal numbers, separate replacements across {different clients, different companies, one client, company and client}` | GREEN ×4 |
| G8 | `cases/history.ts:48–105,109–110` | `S A later run by number takes away standing even when its clock goes backwards` | GREEN |
| G9 | `cases/requests.ts:91–169`, `fixtures/barrier.ts:33–71` | `T Cancellation during the send undoes the spec and inputs` — observed cancellation and retry, preserving the ordinary send-timeout case | GREEN |
| G9 | `cases/requests.ts:171–179` | `T Inner writer refuses a second first brief with desk.one_stands` | GREEN |
| G10 | `very-large-desk.test.ts:61–79,104–164,169–207` | `S Five hundred needs, three spec sizes, 20 to 30 checks and every omission recovered` — twelve sections and seven notices | RED |

The seventeen new cases comprise **ten expected RED and seven expected GREEN**.

### Other file changes

- `cases/rows.ts:271–274,357` — added `own_note` to the accepted receipt vocabulary.
- `cases/separation.ts:48–82` — existing paired desks now check open-item authors and the planner's outgoing notes.
- `cases/slice.ts:130,269,325` — corrected open-item authors including stale inputs, and the empty-page expectation.
- `cases/budget.ts:64` — corrected the author in the odd-budget exact slice.
- `fixtures/slice.ts:18–91` — centralized the section list, terminal-row accounting and opening version checks.
- `on-a-fresh-instance.test.ts:9–10,23–24` — registered the two new case modules, `notes.ts` and `history.ts`.

### Complete title changes

Exactly one existing title changed.

| Old | New |
|---|---|
| `S All eleven sections in order, live lines, direct needs and inputs in spec order` | `S All twelve sections in order, live lines, direct needs and inputs in spec order` |

### ✓ Verified

| Command | Decisive result |
|---|---|
| `pnpm -s foundation:typecheck` | Exit `0` |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts desk/without-the-bench.test.ts` | `Test Files 1 passed (1)` · `Tests 12 passed (12)` |
| `git diff --check -- foundation/tests/desk` | Exit `0` |
| `/tmp/desk-g-count.cjs` and `/tmp/desk-g-audit.py` | `196 → 213`, 195 unchanged titles, one rename, no duplicates |
| `/tmp/desk-g-math.py` | Exact costs `19,643`, `19,644`, `19,881` |

The seven-notice example leaves 79 characters after the sheltered rows. All seven omissions are required, costing 560 of the reserved 600 characters.

All fifteen changed or added files are below 20,000 bytes. The largest is `cases/slice.ts` at 19,027 bytes. Both new filenames passed the restriction check. I reviewed the changed lines against the twelve design smells.

The source-reading suite passed twice while the implementation session was active. Its final run reported all twelve passing in 354 ms.

### ⚠ Unverified and assumptions

- **Database execution remains with the lead.** I ran neither fresh-instance test file, the bench, nor the old-versus-corrected implementation comparison.
- **G8** uses the contract's owner-fixture exception for the second run. The ordinary claim does not accept a supplied clock. The test verifies the reversed timestamps and increasing run number from the database.
- **G9** uses a removable `INSTEAD OF INSERT` trigger on `os.realtime_messages` to hold the send after the spec and input exist. The observer verifies the advisory-lock wait before calling `pg_cancel_backend`. The assertion uses SQLSTATE `57014`, independently of message language. This fixture still needs live execution.
- The separate continuity claim returned `Continuity record unavailable`. The existing Fable reservation covers `foundation` and the bench. I left that reservation and shared project records unchanged under the assignment's path restriction.

**Handoff:** the working-tree changes are ready for the lead's database comparison, independent review and lock update.