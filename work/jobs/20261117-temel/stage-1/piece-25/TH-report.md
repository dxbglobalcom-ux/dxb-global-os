# Piece 25 — Second test-hand report

**Repaired 20 test files. The suite now contains 207 registrations, up from 201.** Typecheck passes. All seven planted controls pass. The real-chain scan is red for the missing implementation alone.

No database implementation was written. Nothing was staged or committed.

## 1. RT1 repairs

All paths below are relative to `foundation/tests/halal/`.

| Finding | File and line | Repair and wrong behaviour caught |
|---|---|---|
| 2.1 | `cases/allowance.ts:174–177`, `fixtures/answers.ts:83–88` | B10 clears and finishes the screening run, then proposes memory through the master's work run. Catches screening a remembered client-card phrase as an order. |
| 2.2 | `cases/matching.ts:32,93–94` | Added prefix hits after blanks and line breaks, including a covering clear. Catches matching `start` only at the beginning of a text. |
| 2.3 | `cases/parts.ts:120–139` | A type-defined part and a later caller explicitly require another work part. Both must retain that dependency and acquire the screening dependency. Catches adding the screen only when `needs` is null, or replacing existing needs. |
| 2.4 | `cases/form.ts:17,40–56`, `fixtures/vanishing.ts:16` | Corrected the Hebrew punctuation and documented the Unicode difference inside F2. Catches gluing words across punctuation and removing the wrong marks. |
| 2.5 | `cases/intake.ts:42–47` | After the last withdrawal, a committed birth still answers `again`, malformed input still answers `22023`, and an occupied deal still refuses. Catches premature `birth.no_rulings`. |
| §4, term selection | `cases/matching.ts:93–94` | A covered lower-numbered refusal sits beside an uncovered higher-numbered refusal. Catches reporting the silenced term. |
| §4, replay | `cases/signing.ts:75–77,91–92` | Added genuinely equal-form spelling changes and explicit replay of the original withdrawal after a rejected new withdrawal. Catches normalized replay equality and confusion between replay and a second withdrawal. |
| §4, duplicate forms | `cases/rulings.ts:129–131` | `qIz` and `qiz` may coexist under the same match kind. Catches treating wildcard compatibility as form equality. |
| §4, last row | `cases/allowance.ts:139–166` | Two real judgements share one timestamp. A third has an earlier timestamp and a higher number. Catches timestamp ordering, using an older allowance and overlooking the latest refusal. |
| §4, signer | `fixtures/brief.ts:48–59`, `cases/intake.ts:79–84`, `cases/allowance.ts:26–27,49` | Brief rows and events identify the birth actor. Answers identify the CEO. Catches substitution of the giver, service or another principal. |

### Unicode measurement

I used local ICU character-age data and independently regenerated the disappearance sets with Perl Unicode 15.0.

| Measurement | Result |
|---|---:|
| Characters assigned in 15.1 | 627 |
| Removed before normalization | 4,175 |
| Additional removals after normalization | 916 |
| Combined expected disappearance set | 5,091 |
| PostgreSQL-representable scalar values covered | 1,112,063 |

The four punctuation characters corrected to blanks are U+05BE, U+05C0, U+05C3 and U+05C6.

The 15.1 additions are U+2FFC–U+2FFF, U+31EF and U+2EBF0–U+2EE5D. None can disappear under the tested normalization and removal rule. **No additional exclusion was necessary.** The case documents why the ideographs' changed classification does not change digit adjacency.

## 2. RT2 repairs

| Finding | File and line | Repair and wrong behaviour caught |
|---|---|---|
| a1 | `cases/reports.ts:194–205` | A named allowance is followed by the identical unnamed doubt under unchanged rulings. Catches swallowing the unnamed question. |
| a2 | `cases/reports.ts:123–125` | An ordinary `check/class` run on the screening worker's seat is denied both doors. Catches checking the kind alone. |
| a3 | `cases/reports.ts:57` | An unnamed doubt carries a stale reading. Catches skipping `screen.rulings_moved` for unnamed doubts. |
| a4 | `cases/decisions.ts:175–179` | Choice, approval and release waits resume through the law without screening questions. Catches extending `job.ruling_open` to unrelated waits. |
| a5 | `cases/decisions.ts:116–144` | One tool is required by two seats. Both grants initially stand, both are removed, the alert must report two, and restoring one remains insufficient. Catches a constant count, counting distinct tools and premature resumption. |
| b1 | `cases/row-probes.ts:73` | Uses `2147483646`. Catches an invalid version relationship without overflowing the contract's integer addition. |
| b2 | `fixtures/chain-files.ts:26–32`, `without-the-bench.test.ts:86–98` | Excludes complete comment and privilege statements. Adjacent reads, nested SQL and writes remain detectable. Catches both false readers and overbroad exemptions. |
| b3 | `fixtures/first.ts:20–30`, `cases/parts.ts:141–150` | Reads the latest stored version, including withdrawals. Exercises restoration and an actual birth. Catches replaying base zero forever. |
| b4 | `migration-on-a-fresh-instance.test.ts:87–90` | Documented why the existing read-before-lock assertion is valid. Catches a migration reading jobs before obtaining its lock. |
| §4, signer | `cases/reports.ts:21–35,245–246` | Checks the worker principal on client and company reports and their events. Catches signing as the engine. |
| §4, choice wait | `cases/reports.ts:207–217` | Requires the law's `job.no_such_move`, an unchanged database and successful reporting after resumption. Catches silently skipping the move or retaining a partial question. |
| §4, open run | `cases/decisions.ts:227–228` | The sweep resumes before the screening run ends. The run remains open and can finish normally. Catches requiring a closed run to resume. |
| §4, decision time | `cases/slices.ts:53–58` | Fixes the question timestamp independently of the decision timestamp. Catches using `screened_at` for `at`. |
| §4, `more` | `cases/slices.ts:88–103` | Six long answers followed in reading order by two short ones. Catches skipping an oversized answer and admitting older answers behind it. |

The independent A13 length calculation gave 8,361–8,366 characters for six long answers. Skipping the sixth would accommodate both short answers in 7,164–7,170 characters. The expected result remains the newest five with `more: 3`.

## 3. Additional contract and scene checks

The revised contract added `screenings.number`. Leaving the original expectations unchanged would reject a faithful implementation.

| File and line | Additional coverage |
|---|---|
| `fixtures/columns.ts:11` | Requires the generated-always bigint identity. |
| `cases/catalogue.ts:12,100` | Requires `screenings_number_key` and supplies the column to the nullable-check grid. |
| `cases/row-probes.ts:26–37,110,156` | Tests explicit identity assignment, overridden NULL and duplicate numbers independently on both numbered tables. |
| `cases/row-probes.ts:128–146` | Requires the named `screenings_shape_check` for source, digest and doubt-line violations. |
| `fixtures/brief.ts:48`, `cases/intake.ts:79`, `cases/reports.ts:25` | Updates exact full-row expectations for the additional identity column. |

I walked the scenes against the standing birth, memory, part, run, desk, event, dependency and wait rules. Two setup details particularly mattered.

- `memory_propose.sql:74–81` confirms RT1's B10 failure. The screening worker cannot propose that memory.
- The second seat has no initial tool grant in `birth/fixtures/scene.ts`. A4 now explicitly supplies it before birth and removes it only after the screening run finishes. Otherwise the job would enter a need wait before the intended question.

I found no further definite standing-rule collision in that source review. Runtime confirmation remains outstanding.

## 4. Findings qualified or not taken literally

- **RT1 2.4:** I did not exclude all 627 new characters. Their measured properties do not change the disappearance comparison.
- **RT1 §4 replay:** `ZILDOR` alone was insufficient because capital `I` survives normalization. `Zildor` supplies the equal-form, different-spelling control.
- **RT2 a1:** I used a separate fresh run. The existing named W5 already consumes its retry with another report. A second report on that run would encounter `screen.reported` first.
- **RT2 b3:** Reading only `fn_rulings_in_force()` cannot recover a withdrawn version. The fixture therefore reads the highest stored version.
- **RT2 b4:** The suspected runner interference does not hold. `foundation/chain/src/run.ts:45–53,107,140` establishes a separate session for each file, with its ledger write immediately before execution. `foundation/chain/src/session.ts:34–40` and `foundation/bench/src/identity.ts:8–9` show that the identity check does not read jobs. The assertion stays.

## 5. Verification

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | **7 passed, 1 failed** |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts bench/no-unchecked-removal.test.ts` | **24 passed, 24 total** |

The initial typecheck caught an implicit array type in my A13 calculation. I moved the mechanical calculation into the temporary measurement script, corrected the test and reran typecheck successfully.

The sole remaining failure is `without-the-bench.test.ts:204`, the real-chain assertion. It reports the missing `0021` migration, nine new functions, the missing screening call and two writes in `job_open`, and the missing signing guard's first form. All planted controls pass.

### Registration inventory

Counted by a temporary TypeScript syntax-tree script without executing instance callbacks.

| Suite | Registrations |
|---|---:|
| Rulings | 21 |
| Birth | 105 |
| Worker | 55 |
| Tables | 13 |
| Migration | 5 |
| Without the bench | 8 |
| **Total** | **207** |

The same counter reproduced the original 201 registrations. All 31 TypeScript files remain below 20,000 bytes. The largest is `cases/reports.ts` at 15,669 bytes. No prohibited filenames were found.

I reviewed my changed lines against the twelve engineering smells and consolidated the shared clear-report and identity probes.

## 6. Remaining assumptions and unverified work

- Equal forms mean equal normalized strings. The special capital-I matching relation does not redefine duplicate forms.
- Ruling keys continue to use the established slug grammar.
- Multiple answer objects may use either existing comma spacing. The established compact representation remains required for the ruling-key array.
- Report replay identity includes `ruling_at`.
- Malformed ruling keys and nonpositive reading numbers retain the existing allowance for shape or lookup refusal where the contract leaves that distinction open.
- An equipped answer may omit `lacking` or report zero.
- The file scanner judges observable SQL spellings. Arbitrary indirect dataflow remains outside its proof.

**Unverified:** All 199 instance-dependent registrations, PostgreSQL's actual Unicode evaluation, concurrency, migration behaviour and the complete implementation verdict. The separate M pass remains outside this assignment.

**Scope disclosure:** A higher-priority session closeout instruction required three replacements in `work/STATE.md`, despite the brief's instruction to leave records untouched. Those replacements were confined to lines 32, 102 and 175. No other repository path outside the test directory was changed by this hand.

**Ready for the lead's review and instance red run.** The tests remain uncommitted and unlocked.