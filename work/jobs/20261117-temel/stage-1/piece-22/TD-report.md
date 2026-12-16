## Piece 22 — Code hand report

**All seven assigned files are written. Typecheck passed. The desk’s 12 non-instance tests passed.** PostgreSQL execution, concurrency and scale remain unverified, as assigned to the lead.

No tests, locks, contracts or records changed. Nothing was staged or committed.

### Files delivered

| File | Work | Bytes |
|---|---|---:|
| [0018-the-desk.sql](db/schema/0018-the-desk.sql) | Three tables, run key, constraints, replacement lines, indexes and keepers | 8,814 |
| [fn_desk_write.sql](db/functions/fn_desk_write.sql) | Private writer, validation, retries, reference checks, limits, numbering and broadcast | 13,067 |
| [desk_write.sql](db/functions/desk_write.sql) | Worker authority, run fencing and refusal translation | 8,206 |
| [desk_read.sql](db/functions/desk_read.sql) | Ordered slice, version awareness, budget allocation and omission accounting | 13,211 |
| [desk_headlines.sql](db/functions/desk_headlines.sql) | Stable pagination, visibility and page accounting | 10,357 |
| [desk_open.sql](db/functions/desk_open.sql) | Original entry, successor, ordered inputs and reading cost | 5,170 |
| [fn_look.sql](db/functions/fn_look.sql) | Header lines 2–5 only, covering failed assertions and commit failures | 2,469 |

Every file remains below 20,000 bytes.

### Verification

**✓ Verified**

- `pnpm -s foundation:typecheck` — exit **0**.
- `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts desk/without-the-bench.test.ts` — **12 passed (12)**.
- `python3 -B work/jobs/20261117-temel/stage-1/piece-22/evidence/slice/sheltered.py` — `desks 6000 x 5 budgets, broken promises: 0 fullest 1.0 bound 19320 <= 19400`. This checks the contract’s arithmetic independently of the SQL.
- Temporary static verification script — **10 RESTRICT foreign keys, three ALWAYS keepers**, matching result predicates across all readers, matching input-chain queries and shared writer validation. All 13 character-class expressions matched the specified 66 forbidden interior characters and 47 additional edge characters.
- `git diff --check -- db/functions/fn_look.sql` — exit **0**. The header-only comparison confirmed its executable text was untouched.

All 16 non-instance test files ran separately. Eleven passed outright.

| Failing file | Initial failures | After diagnostic | Remaining cause |
|---|---:|---:|---|
| `tells/without-the-bench.test.ts` | 1 | 1 | Exact function list lacks the five new files |
| `snapshot/without-the-bench.test.ts` | 30 | 2 | Missing `0018` in the expected ledger and one sandbox connection refusal |
| `outside/without-the-bench.test.ts` | 61 | 3 | Sandbox connection refusals |
| `separation/without-the-bench.test.ts` | 22 | 3 | Sandbox connection refusals |
| `upgrade/without-the-bench.test.ts` | 50 | 8 | Sandbox connection refusals |

The initial run exposed an additional sandbox problem. Node subprocesses silently discarded stdout and stderr. I reproduced it independently with `execFile`, confirmed direct writes reached both descriptors, then reran the four affected files with a temporary Node launcher routing output through ordinary pipes. No test source changed. The remaining 15 connection assertions received `connect EPERM` instead of `ECONNREFUSED`, as anticipated in the brief.

The two remaining file-list differences belong to the separate chain update. I found no desk test that contradicts the contract.

**⚠ Unverified**

No database instance, bench, chain installation, Docker command or instance-dependent test was run. Consequently, PostgreSQL 17 compilation and execution, catalogue checks, concurrent lock behaviour, rollback, broadcast delivery, permissions and measured performance await the lead’s run.

### Decision traceability

File names below refer to the delivered SQL files.

| Decision | Implementation |
|---:|---|
| 1 | `0018` lines 7–65. Entry identity, scope, provenance, words and time. |
| 2 | `0018` 76–99, `fn_desk_write` 128–154 and 195–199. Ordered same-job inputs. |
| 3 | `0018` 23–24 and 42–70, `fn_desk_write` 118–126 and 159–188. Replacement lines and uniqueness. |
| 4 | `0018` 105–134. Reading measurement and shape. |
| 5 | `0018` 27–63, 72–74, 84–103 and 119–138. Immediate restricted keys, total nullable checks and keepers. |
| 6 | `desk_write` 20–113, `fn_desk_write` 29–37 and 147–154, `desk_open` 62–66. Authority, check isolation and job locking. |
| 7 | `fn_desk_write` 29–201. Ordered validation, replay, references, force, uniqueness, insertion and look. |
| 8 | `fn_desk_write` 81–88 and 180–187. Character limits and decision capacity. |
| 9 | `desk_read` 52–160 and 172–207, `desk_headlines` 58–148, `desk_open` 39–58. Sections, missing rows, outcomes, standing and versions. |
| 10 | `desk_read` 39–59 and 223–225. Held job and desk number. |
| 11 | `desk_read` 61–63 and 146–225. Integer budget, sheltered suffixes, first appearance and character accounting. |
| 12 | `desk_read` 208–220, `desk_headlines` 19–25 and 46–161. Omission notices, stable ordinals, fifty-row pages and empty-page measurement. |
| 13 | `desk_open` 16–78. Historical entry, immediate successor, input arrays and cost. |
| 14 | `desk_read` 223–225, `desk_headlines` 159–161, `desk_open` 74–77. One measurement per successful reading. |
| 15 | `desk_write` 65–83 and 116–117, `desk_read` 32–50 and 228–229, `desk_headlines` 26–44 and 164–165, `desk_open` 19–37 and 81–82, `fn_desk_write` 204. |
| 16 | `desk_write` 20–113, `fn_desk_write` 29–188, `desk_read` 28–50, `desk_headlines` 20–44, `desk_open` 16–66. Refusal codes, ordering and public names. |
| 17 | `desk_write` 73–83, `desk_read` 40–50, `desk_headlines` 34–44, `desk_open` 27–37, `fn_desk_write` 90–95. Job before run, subsequent facts in separate statements. |

### Implementation choices and assumptions

- **Shared reading rules.** I generated the common static SQL fragments from one temporary script, then compared the delivered expressions mechanically. This keeps the catalogue within the specified tables and five functions. No extra view, helper function, runtime SQL construction or permanent generator was introduced. The repeated source remains a maintenance consideration.
- **Single replacement lines.** Brief, plan, spec, result and handover use their newest number. The database prevents branches and closing entries for those kinds, making the newest entry authoritative.
- **Private writer.** The caller supplies the normalized target part for results and handovers. The private writer checks that it matches the writing part. It trusts its caller for actor authority, while the public writer establishes that authority afresh.
- **Retry equality.** I compared exactly the fields named in decision 7, including ordered arrays and nullable places. The actor is established by the caller and is outside the specified retry comparison.
- **Reading costs.** Missing rows and omission notices each cost 80 characters. An opening counts one named entry and charges separately for every input’s words and overhead.
- **Reading timestamps.** The contract does not name the finite-time constraint for readings. I used `desk_reads_time_check`, following the entry constraint.
- **Coordination.** The existing lead’s active reservation already names this code assignment and owns the database paths. I retained that ownership. The continuity check reported `Inactive or different lead` for this writing session, so I made no separate claim or record.

### Expected growth

These are static assessments, pending measurement.

| Door | Growth |
|---|---|
| `desk_write` | Indexed run, authority and predecessor lookups. Delegates the remaining work to the private writer. |
| `fn_desk_write` | Indexed request and number lookups, at most twenty inputs. Decision counting and live-note searches can grow with the relevant history. |
| `desk_read` | Set-based section selection, candidate ordering and window calculations, followed by one ordered budget walk. Replacement traversal is limited to named inputs. No desk query inside the allocation loop. |
| `desk_headlines` | Moving sections resume above the cursor, with the same bound on replacers. Dependency pages must count the preceding stable dependency positions. At most fifty rows are handed. |
| `desk_open` | Indexed entry and successor lookups, run and part checks, up to twenty inputs, plus the size of the original text. |

### Risks beyond the locked cases

The implementation explicitly handles several cases that the existing tests do not completely establish:

- An older result replaced within the same successful run must still have `stands = false`.
- A superseded handover remains inaccessible to another part’s checker.
- A note or open item first encountered as an input must obey the same first-appearance body rule.
- The private writer must validate malformed arrays independently, including birth-time specifications without runs.
- Large historical desks can produce different query plans from the 500-dependency fixture. The 200,000-entry measurement remains necessary.

The twelve-smell review was completed over the assigned changes. The deliberate repetition of static SQL across separately installed doors is the remaining design trade-off.

**Handoff:** the seven files are ready for the lead’s first PostgreSQL run. No runtime verdict or acceptance is claimed.