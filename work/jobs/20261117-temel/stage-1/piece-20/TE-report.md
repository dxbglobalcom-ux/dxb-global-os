## Test Hand E — piece 20, §5 M

**62 test files changed. Typecheck passed. All 414 runnable assertions passed after isolating the sandbox’s output problem.** Fifteen connection-refusal assertions remain blocked by the sandbox. Database verification remains with the lead.

No changes to `db/`, `foundation/chain/`, `foundation/tests/law/`, locks or Git staging. No instance commands ran.

### 1. Contract checklist

| §5 M obligation | Result |
|---|---|
| Fixture rename | Already committed. Verified all 17 reserved fixture names against the real snapshot, zero collisions. |
| `REAL_SCHEMA_FILES` | Sixteen schema files, including `0016-jobs-parts-and-the-law.sql`. |
| `REAL_FUNCTION_FILES` | Five carried functions, including `fn_moved.sql`. |
| `dropTheRealChainsDoors` | Six doors dropped and checked absent, including both transitions. |
| Chain verdicts | Updated clean builds, repeat runs, deliveries from earlier roots, fixture builds and upgrades. Real chain now expects `16/16/11/4`. |
| Three snapshot texts | Written from the contract and SQL files, sorted by UTF-8 bytes. All ledger hashes independently checked. |
| House form | Eleven signatures, 26 with planted controls. |
| Auditor | 43 relations, 16 functions, 46 shared dependencies. Exact NULL responses and guard DROP refusals. |
| Auditor plant | Parents planted first. Job, two parts, dependency, event and alert planted and read inside a transaction that rolls back. |
| Cascade lists | Fourteen ancestors of the event log. Seventeen tables whose truncation reaches a keeper, including the five kept tables themselves. |
| Fixture ledger | `9003` through `9006` now occupy positions 17 through 20. The further outside variant reaches 21. |
| Writer and event rows | Eight arguments throughout. Whole-row checks include `job_id`, `part_id` and generated `own`. |
| RESTRICT | Both existing event keys tested against removal and same-statement removal and reinsertion. |
| Catalogue | Empty on the file-15 root. Exact thirteen-word equality on the current root. No collision with the case’s accepted words. Failed removal preserves all fifteen rows, including both test words. |
| Upgrade over rows | Separate fresh-instance test commits two events and two alerts before `0016`, covers both client states, verifies all old values, new empty keys, generated `own` and the sole surviving writer signature. |
| Stale texts | Writer header corrected. The fixture opening header was already corrected. The obsolete grant-fixture sentence itself is outside the permitted paths, detailed below. |

### 2. Snapshot evidence

| Expected text | Lines | Bytes |
|---|---:|---:|
| `snapshot/expected/real.snapshot.txt` | 1,848 | 192,834 |
| `snapshot/expected/fixture.snapshot.txt` | 1,685 | 173,201 |
| `upgrade/expected/b.snapshot.txt` | 1,701 | 174,425 |

The three texts carry the new tables, 38 added columns, 50 new or replaced constraint lines, eight indexes, seven `enabled A` triggers, comments, privileges, function definitions and vocabulary rows. The indexes include `part_dependencies_needs_idx (needs_id, part_id)`.

Computed `0016` SHA-256:

```text
633a944e672b0dceb68d8f7de39cdae4c8d1e0c2f6dc6d02c86cfa78fb9137bd
```

**Size exception:** Every changed TypeScript file is below 20,000 bytes. The largest is 19,317 bytes. The three existing snapshot texts already exceeded the limit. I retained their complete, byte-ordered format and existing paths because the bench command directly consumes the committed real snapshot as one file. Splitting that representation requires changes outside this assignment.

### 3. Files changed

All paths below are relative to `foundation/tests/`.

**Snapshot — 11 files**

- `snapshot/fixtures/the-chains.ts` — schema and function lists, writer identities, transition identities and guards.
- `snapshot/fixtures/changes.ts` — six dropped doors.
- `snapshot/expected/real.snapshot.txt`, `snapshot/expected/fixture.snapshot.txt` — complete expected texts.
- `snapshot/without-the-bench.test.ts` — exact assembled schema and function lists, ledger positions.
- `snapshot/a-file-left-out.test.ts` — counts and `9004` ledger position.
- `snapshot/cases/clean.ts`, `routines-policies-grants.ts`, `the-fixture.ts`, `the-vocabulary-extension-outside.ts` — exact verdicts.
- `snapshot/cases/the-audit-reading.ts` — fifth exact `pg_temp` setting line for `fn_moved`.

**Upgrade — 5 files**

- `upgrade/expected/b.snapshot.txt` — complete B text.
- `upgrade/cases/the-texts.ts` — B’s ledger, exact B and C schema lists, function lists and expected differences.
- `upgrade/fixtures/the-roots.ts` — `9006` ledger position.
- `upgrade/clean.test.ts`, `upgrade/upgraded.test.ts` — clean and incremental verdicts.

**Auditor — 10 files**

- `auditor/fixtures/the-lists.ts` — relations, routines and dependency lists.
- `auditor/fixtures/the-writes.ts` — write probes, NULL responses and guard refusals.
- `auditor/fixtures/the-keepers.ts` — new, exact keeper and cascade mapping.
- `auditor/fixtures/the-rows.ts` — removable parents and keyed cleanup.
- `auditor/fixtures/the-kept-rows.ts` — new, rollback-only plant.
- `auditor/fixtures/the-superuser.ts` — guarded transaction and readings under both identities.
- `auditor/cases/it-reads.ts` — populated comparisons and rollback proof.
- `auditor/cases/before-the-call.ts`, `who-it-is.ts`, `auditor/without-the-bench.test.ts` — complete catalogue counts and descriptions.

**Tells — 15 files**

- `tells/fixtures/the-writer.ts` — eight arguments, whole event shape and corrected header.
- `tells/fixtures/the-catalogue.ts` — new, thirteen spelled words and exact file/table comparison.
- `tells/fixtures/the-keeper.ts`, `the-root.ts`, `the-rows.ts` — updated refusal and catalogue descriptions.
- `tells/cases/the-catalogue.ts` — populated catalogue and collision check.
- `tells/cases/a-word-an-event-names.ts` — exact failed-removal verdict and retained rows.
- `tells/cases/the-log-kept.ts` — spelled cascade list, recursive catalogue comparison and truncate refusals.
- `tells/cases/an-events-rules.ts` — RESTRICT and whole-row assertions.
- `tells/cases/the-triggers.ts` — generated event fields.
- `tells/cases/nobody-but-the-owner.ts` — writer identity and privilege checks.
- `tells/without-the-bench.test.ts` — eleven exact function filenames and revoke/grant controls.
- `tells/what-is-kept-on-a-fresh-instance.test.ts`, `what-the-system-tells-on-a-fresh-instance.test.ts` — populated catalogue descriptions.
- `tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts` — new, separate empty-catalogue and populated-upgrade cases.

**Remaining directories — 21 files**

| Directory | Files and changes |
|---|---|
| `liveness/` | `cases/every-door-in-the-house-form.ts`, `cases/the-chain-again.ts`, `on-a-fresh-instance.test.ts` — signatures, planted controls and verdicts. |
| `separation/` | `cases/text-clean.ts`, `cases/text-definer.ts` — build verdict and 17 definers. |
| `outside/` | `cases/the-build.ts`, `cases/the-third-file-on-shapes.ts`, `cases/pinned-limits.ts`, `cases/the-texts.ts` — routine identities, fixture positions and schema list. |
| `principals/` | `cases/the-chain-again.ts`, `on-a-fresh-instance.test.ts`, `upgraded.test.ts` — repeat, clean and nine-file delivery verdicts. |
| `shape/` | `cases/the-vocabularies.ts`, `the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts` — reconciliation and clean verdicts. |
| `workers/` | `fixtures/the-rows-that-stand.ts`, `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`, `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts`, `the-rows-that-stand-without-the-bench.test.ts` — five-file delivery, ledger 16 and 1,848-line snapshot. |
| `bench/` | `the-ceo-step-proves-what-it-binds.test.ts` — eight-file delivery and repeat verdict. |
| `clock/` | `on-a-platform-closed-to-public.test.ts` — eleven-file delivery. |
| `identity/` | `the-ninth-file-on-a-fresh-instance.test.ts` — seven-file delivery. |

### 4. Verification

`pnpm -s foundation:typecheck` exited **0**.

Each Vitest file ran separately using the prescribed command.

```bash
pnpm -s exec vitest run --config foundation/tests/vitest.config.ts <file>
```

| File | Standard run | Diagnostic rerun |
|---|---:|---:|
| `auditor/without-the-bench.test.ts` | 26/26 | — |
| `tells/without-the-bench.test.ts` | 5/5 | — |
| `workers/the-rows-that-stand-without-the-bench.test.ts` | 4/4 | — |
| `workers/without-the-bench.test.ts` | 6/6 | — |
| `snapshot/without-the-bench.test.ts` | 17/46 | 45/46 |
| `upgrade/without-the-bench.test.ts` | 52/102 | 94/102 |
| `outside/without-the-bench.test.ts` | 85/146 | 143/146 |
| `separation/without-the-bench.test.ts` | 72/94 | 91/94 |
| **Total** | **267/429** | **414/429 combined** |

**Sandbox failures, separately accounted for**

- Standard Node `execFile` lost child stdout and stderr. Reproduced independently with `console.log(42)`, which returned an empty string. Direct descriptor writes worked.
- Retried with `NODE_OPTIONS=--require=/tmp/handE/pipes.cjs`, forwarding the unchanged CLI arguments and exit status through ordinary pipes. This recovered 147 assertions.
- The remaining 15 failures all reported `connect EPERM` where `ECONNREFUSED` was expected. No assertion was relaxed.

Additional verification:

- `python3 /tmp/handE/verify.py` — all 40 explicitly named constraints present, all three ledger hash sets correct, zero catalogue collisions, seven always-enabled triggers per text, no new trailing whitespace.
- `python3 /tmp/handE/check-counts.py` — 32 verdict occurrences across the other nine directories, 11/26 house-form signatures, 17 reserved names without collisions.
- `python3 /tmp/handE/aud-check.py` — 17 cascade targets, 16 routine answers, three NULL messages matched against SQL, 32 removable plants and 32 keyed checks.
- `git diff --check -- foundation/tests` — clean.
- Reviewed the changed source against the twelve engineering-craft smells.

### 5. Instance tests for the lead

Run individually in this order. The first group exercises the most uncertain catalogue and transaction behavior.

```text
snapshot/on-a-fresh-instance.test.ts
tells/what-is-kept-on-a-fresh-instance.test.ts
tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts
auditor/on-a-fresh-instance.test.ts
tells/what-the-system-tells-on-a-fresh-instance.test.ts
outside/the-third-file-on-a-fresh-instance.test.ts
outside/on-a-fresh-instance.test.ts
snapshot/a-file-left-out.test.ts
upgrade/clean.test.ts
upgrade/upgraded.test.ts
liveness/on-a-fresh-instance.test.ts
separation/the-text-on-a-fresh-instance.test.ts
workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts
workers/a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts
principals/upgraded.test.ts
shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
principals/on-a-fresh-instance.test.ts
workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts
identity/the-ninth-file-on-a-fresh-instance.test.ts
bench/the-ceo-step-proves-what-it-binds.test.ts
clock/on-a-platform-closed-to-public.test.ts
```

Additional instance consumers reached through changed fixture imports:

```text
separation/the-attempts-on-a-fresh-instance.test.ts
separation/the-third-file-on-a-fresh-instance.test.ts
workers/the-agents-principal-on-a-fresh-instance.test.ts
law/on-a-fresh-instance.test.ts
bench-command/the-proof-on-a-real-instance.test.ts
```

The existing locks protecting changed files are **1, 6, 7, 8, 9, 10, 13, 15, 16, 17, 18, 19 and 20**. Piece 20 imports shared fixtures. No `law/` case itself required editing.

### 6. Assumptions and outstanding limits

- **Cascade order.** The expected first keeper follows foreign-key distance and then table creation order. The two-table truncate of events and alerts expects the jobs key to speak first. These exact messages need instance confirmation.
- **File-15 root.** Used a catalogue-only root with fifteen explicit schema files, four reference files and no functions pass. An inert old writer signature proves that `0016` removes it. Two future catalogue words let the upgrade retain both committed events.
- **Auditor visibility.** Section M requires kept rows never to commit. The populated comparison uses one guarded transaction and changes session authorization, checking identities and superuser status explicitly. Separate TCP comparisons remain in place.
- **Snapshot spelling.** PostgreSQL’s exact deparsing, including generated expressions and constraints, awaits the lead’s fresh-instance comparison.
- **R2 §0.3.** The obsolete phrase “grant fixture” is in `piece-19/SPEC.md:213`, outside the authorized paths. The test header now names the actual grant case and its source control.
- **Size limit.** The three complete snapshot texts are the only changed files above 20,000 bytes.

**Handoff:** The test changes are in the shared tree for the lead’s review, instance proof and lock regeneration. No database or full-chain green verdict is claimed.