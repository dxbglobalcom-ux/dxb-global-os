# TEST HAND F — Piece 22 report

**F1–F6 corrected.** Eight files changed under `foundation/tests/desk/`. No production code, existing locked suites, contracts or shared records changed. Nothing staged or committed.

**New total: 196 registrations**, comprising 190 contract cases and six lifecycle steps. Four cases added, eleven renamed, none removed.

## 1. Corrections by file

All paths below are relative to `foundation/tests/desk/`. Line numbers refer to the corrected files.

### F1 — Successor runs

[**cases/writers.ts:159–185**](foundation/tests/desk/cases/writers.ts#L159)

Three new cases:

- `T Later runs of the same part replace the handover`
- `T Later runs of the same part replace and close the open item`
- `T Later runs of the same part replace and close the ordinary note`

A nonowner writes the original entry. Its run ends `broken`, the same part is claimed again and the successor replaces the entry. For the note and open item, a third run closes the replacement.

The cases assert distinct run IDs, returned numbers, author part, replacement relationship and closing flag through the observer connection.

### F2 — Different reader and closer

[**cases/pages.ts:27–38, 69–73**](foundation/tests/desk/cases/pages.ts#L27)

- `S Page two keeps entry 51 after another run closes 1 in open_item`
- `S Page two keeps entry 51 after another run closes 1 in decision`
- `S Page two keeps entry 51 after another run closes 1 in note`
- `S Page two keeps entry 51 after another run closes 1 in all`

The reader remains the original owner run. A separately claimed owner run closes entry 1. Their IDs must differ. This preserves the note recipient and the existing cursor, ledger and empty-page assertions.

### F3 — Planted controls

[**without-the-bench.test.ts:32, 49, 81, 118, 123, 133**](foundation/tests/desk/without-the-bench.test.ts#L32)

All eleven planted controls now identify themselves as such. Their bodies are unchanged. The real-files case at line 143 retains its original title and assertion.

The complete rename inventory appears in §2.

### F4 — Brief without a run

[**cases/rows.ts:95–125**](foundation/tests/desk/cases/rows.ts#L95)

`R brief with and without part, run, body and closing successor`

Line 111 now submits the complete run pair as a raw row and requires `23514` at `desk_entries_run_check`, before a first brief exists. Removed the expression probe that expected acceptance. Valid briefs still use the birth wrapper without a run.

### F5 — Exact refusal references

| File | Lines | Change |
|---|---:|---|
| [fixtures/desk.ts](foundation/tests/desk/fixtures/desk.ts#L90) | 90–107 | Shared, case-sensitive, word-bounded assertion for `the part`, `the entry replaced` and `input N`. |
| [fixtures/barrier.ts](foundation/tests/desk/fixtures/barrier.ts#L109) | 6, 109 | A losing plan replacement must identify `the entry replaced`. Removed the blanket prohibition on mentioning inputs. |
| [cases/validation.ts](foundation/tests/desk/cases/validation.ts#L156) | 156–209 | Exact reference and numeric position in competing-fault, missing-input and stale-input cases. |
| [cases/separation.ts](foundation/tests/desk/cases/separation.ts#L90) | 90–110 | Removed redundant loose alternatives. The shared assertion applies before complete server-field comparisons. |

Affected case titles:

- `T Shape, length, retry, references, worked part, force and uniqueness in order`
- `T Handover inputs stop at both kinds of check after existence is judged`
- `T Owner may settle but never rewrite another part's ordinary note or open item`
- `T Forty decisions, replacement at capacity, withdrawal and reuse of the slot`
- `D Same company, different clients`
- `D Different companies`
- `D Different jobs of one client`
- `D Company work beside a client's job`
- `C Two writers, one plan, alpha first, commit`
- `C Two writers, one plan, beta first, commit`

Existing protected-word, hidden-value and complete server-field checks remain.

### F6 — Public refusal prefix

[**cases/validation.ts:17–33, 62–80**](foundation/tests/desk/cases/validation.ts#L17) and [**fixtures/desk.ts:94–97**](foundation/tests/desk/fixtures/desk.ts#L94)

- `T Required words, part, body, closing and positive numbers by kind` — the self-addressed note explicitly exercises inner `22023`.
- `T A planted 42501 at the inner insert names os.desk_write` — new case.

The existing `deny` fixture already requires `os.desk_write:` for both codes when called through that door.

The new case plants an inner `42501` using a temporary insertion trigger, removes the trigger and function in `finally`, then retries the same request and expects entry 1. The direct birth wrapper retains its own inner prefix.

## 2. Complete title changes

All eleven changes belong to `without-the-bench.test.ts`.

| Old title | New title |
|---|---|
| L Empty scans, missing files and a missing writer each fail | L Planted controls detect empty scans, missing files and a missing writer |
| L Direct writes to desk_entries belong only to its named writers | L Planted writes to desk_entries are flagged outside its named writers |
| L Direct writes to desk_inputs belong only to its named writers | L Planted writes to desk_inputs are flagged outside its named writers |
| L Direct writes to desk_reads belong only to its named writers | L Planted writes to desk_reads are flagged outside its named writers |
| L functions/desk_read.sql locks the job before the act check and consults the desk after it | L Planted lock, act check and desk access sequences in functions/desk_read.sql are checked in order |
| L functions/desk_open.sql locks the job before the act check and consults the desk after it | L Planted lock, act check and desk access sequences in functions/desk_open.sql are checked in order |
| L functions/desk_headlines.sql locks the job before the act check and consults the desk after it | L Planted lock, act check and desk access sequences in functions/desk_headlines.sql are checked in order |
| L functions/desk_write.sql locks the job before the act check and consults the desk after it | L Planted lock, act check and desk access sequences in functions/desk_write.sql are checked in order |
| L The private writer takes the job before using the desk | L A planted private writer is flagged for using the desk before the job lock |
| L Reads, COPY TO, nested comments and other schemas are distinct from writes | L Planted reads, COPY TO, nested comments and other schemas pass the write scan |
| L Unresolved dynamic statements and Unicode-escaped names fail the reading | L Planted unresolved dynamic statements and Unicode-escaped names fail the reading |

The four additions are numbered 034–036 and 041 in the new inventory. The renamed controls are now 185–195. The real-files case is 196.

## 3. Verification

### ✓ VERIFIED

`pnpm -s foundation:typecheck`

**Exit 0. No diagnostics.**

`pnpm -s exec vitest run --config foundation/tests/vitest.config.ts desk/without-the-bench.test.ts`

**Expected red.** Exit 1, `1 failed | 11 passed (12)`.

The sole failure was `L Real files have all and only the permitted direct writers and ordered job locks`.

The decisive result was `issues: []` with exactly six missing files.

```text
schema/0018-the-desk.sql
functions/fn_desk_write.sql
functions/desk_read.sql
functions/desk_open.sql
functions/desk_headlines.sql
functions/desk_write.sql
```

Additional mechanical checks:

| Command | Decisive result |
|---|---|
| `node /tmp/desk-F.ps8AFgvI/inventory.cjs after` | 22 files, 196 registrations, 190 contract cases, no duplicate title within a suite |
| `python3 /tmp/desk-F.ps8AFgvI/compare.py` | Eight changed files, four additions, eleven renames, no removed registrations |
| `node /tmp/desk-F.ps8AFgvI/check.cjs` | Synthetic fixture checks accepted seven valid examples and rejected 26 invalid examples |
| `git diff --cached --stat -- foundation/tests/desk` | Empty |

The synthetic checks included wrong ordinals, written-number alternatives, substring matches and the inner-function prefix for both SQLSTATEs.

All filenames passed the restriction check. The largest file is `cases/slice.ts`, 18,735 bytes. Reviewed my changed lines against the twelve design smells.

### Registration totals

| Suite | Registrations |
|---|---:|
| `on-a-fresh-instance.test.ts` | 180 |
| `very-large-desk.test.ts` | 4 |
| `without-the-bench.test.ts` | 12 |
| **Total** | **196** |

Contract families: R 20, T 26, S 25, D 4, E 19, C 78, P 6, L 12.

### ⚠ UNVERIFIED

The 184 instance-dependent registrations were not executed. The bench belongs to the lead. Runtime rejection, successor claims, pagination, trigger cleanup and concurrent behavior therefore remain unverified.

No implementation mutation was executed. The successor cases' ability to reject a same-run-only implementation is established by their construction pending runtime verification.

## 4. Assumptions and adjacent findings

- **F1:** I used `broken` followed by a fresh claim. A third run performs closure so that replacement authority and closing authority are independently exercised across runs.
- **F2:** I assigned a separate owner run as closer. This keeps the original reader's note section intact.
- **F5:** I interpreted the prescribed phrases literally, with word boundaries and unrestricted surrounding prose. `input 20` cannot satisfy `input 2`.
- **F6:** The contract specifies no naturally reachable inner `42501` condition. I used a temporary trigger to supply that refusal at the inner insert. This is the one synthetic database fault added.
- **TA report:** Its original R count of 22 is incorrect. The measured count is 20. The report remains untouched under F7.
- **Continuity:** The existing `temel-p20` reservation belongs to Fable and covers `foundation`. The ownership check returned `Inactive or different lead`. I left that reservation unchanged and made no competing claim.

**Handover:** The corrected test files remain in the working tree for the lead's review and lock. No commit, lock or acceptance claim is made.