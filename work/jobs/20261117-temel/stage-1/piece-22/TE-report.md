Implemented K1–K8 in the six authorized SQL files. All changes remain unstaged for the lead. `fn_desk_write.sql` and `foundation/` are untouched.

### Changes

| Requirement | File and lines | Implementation |
|---|---|---|
| K1 | `desk_read.sql:37–55`, `desk_headlines.sql:31–49`, `desk_open.sql:23–41`, `desk_write.sql:69–87` | Read the immutable job and opener together. Refuse foreign runs before locking, with the exact `run.not_yours` wording. Preserve the full post-lock authorization check. |
| K2 | `desk_read.sql:100–104,133–135,160–164`, `desk_headlines.sql:23–24,100–106,136–138`, `0018-the-desk.sql:132–133` | Added `own_note` in the required order, with stable entry numbers and the addressed part. |
| K3 | `desk_read.sql:133–135`, `desk_headlines.sql:136–138` | Open items identify their originating part, including on `all`. |
| K4 | `desk_headlines.sql:165–182` | An empty page returns only `desk_at` and records both counts as zero. Missing entries retain their ordinary cost. |
| K5 | `desk_open.sql:7,78–83`, `0018-the-desk.sql:7–8` | Added `desk_at` last, using the same value recorded in the reading. Included the signature drop required by the chain contract. |
| K6 | `desk_read.sql:130–226` | Removed bodies and headline texts from the materialized rows and budget sorts. Read body lengths for eligible rows and fetch fitting bodies by their composite key. |
| K7 | `desk_write.sql:2`, `fn_look.sql:37` | Corrected both comments. Only the catalogue comment changed in `fn_look`. |
| K8 | `desk_read.sql:67–68,168–186,231–244` | Seven possible notices cost at most 560 characters. The reserve remains 600. |

### ✓ Verified

- `pnpm -s foundation:typecheck` — exit **0**.
- `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts desk/without-the-bench.test.ts` — **12/12 passed**, before and after the changes.
- `git diff --check` — exit **0**.
- Temporary static checks — **passed** for refusal wording and lock order, section vocabulary, output positions, body-fetch placement and file sizes. The largest file is **14,494 bytes**.
- Independent arithmetic comparison in `/tmp` — **2,505 walks, 455,760 row decisions, zero disagreements**, including seven simultaneous omission notices.

### Implementation choices and remaining costs

- Headline eligibility is evaluated first because every fitting body necessarily has a fitting headline. This avoids measuring bodies for omitted rows.
- The newest 25 check notes are identified using the same reverse ordering as the remaining-cost calculations.
- The full candidate set still contributes to headline lengths, result standing, duplicate detection, suffix sums, ordering and omission counts. These preserve the exact budget decisions, including shorter rows that fit after a longer row was omitted. Replacement chains still grow with their history. No new index was introduced.
- The empty-page branch uses the loop’s `FOUND` result. With zero iterations, the eleven loop outputs remain NULL and `desk_at` retains its separately assigned value.
- The shared continuity record remains with the Fable lead. This writing session could not update that lead-owned record.

### ⚠ Unverified — lead’s bench required

I did not run an instance, the integration cases, the chain upgrade or the scale measurement. The PostgreSQL 17 execution, concurrent lock behavior, revised catalogue texts and actual temporary-file reduction remain unverified.

I walked the four doors against the two-session scenarios in the contract. The static checks and arithmetic comparison cannot detect a PostgreSQL execution-plan regression, a runtime PL/pgSQL resolution error or an actual lock wait. Those are the remaining verification risks.