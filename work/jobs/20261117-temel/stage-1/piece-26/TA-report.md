# Piece 26 — database test handoff

**39 files written under `foundation/tests/artifacts/`, including 14 test suites.** The final typecheck passes. The real-chain inspection is red as required before implementation. The 13 database suites remain unexecuted because the shared instance belongs to another session.

No database file, previous test, board entry or session record was changed. Nothing was staged or committed.

## 1. Verification

| Command | Result |
|---|---|
| `pnpm -s foundation:typecheck` | **Exit 0**, no diagnostics |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts artifacts/without-the-bench.test.ts` | **5 passed, 1 failed**, expected pre-implementation failure |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts bench/no-unchecked-removal.test.ts` | **24 passed, 24 total** |
| `python3 /tmp/26clean.py` | Filename and size checks passed. Largest file 17,885 bytes |
| `python3 /tmp/26audit.py` | 39 files, 14 suites, 241,865 bytes |

The first typechecks encountered an absent `openStore` export in the concurrent store work. The final typecheck passed without any change by this hand outside its assigned directory.

The real-file failure identifies:

- Missing `0022-what-a-job-makes.sql`.
- All eleven new function files absent.
- All seven new catalogue words absent.
- `screen_decide` still writing its own answer.

The five planted-control cases passed, including the permitted spellings and the prohibited writes.

## 2. Files written

All paths below are relative to [foundation/tests/artifacts/](foundation/tests/artifacts/).

### Test modules

| File | Responsibility |
|---|---|
| `story-on-a-fresh-instance.test.ts` | S — design through choice, merge, check and revision |
| `versions-on-a-fresh-instance.test.ts` | V and C — versions, lists, workers, checks and tool measurements |
| `versions-racing-on-a-fresh-instance.test.ts` | V and C — simultaneous calls, waits and changed facts |
| `questions-on-a-fresh-instance.test.ts` | A — question shape, replay, waits, tools and faults |
| `gates-on-a-fresh-instance.test.ts` | A — claims, negative answers, renewed work, lost workers and handoff |
| `races-on-a-fresh-instance.test.ts` | A — question, run, version and instruction races |
| `answers-his-on-a-fresh-instance.test.ts` | H — choice, verdict, identity and replay |
| `answers-client-on-a-fresh-instance.test.ts` | K — authority, use, deal, version and messages |
| `answers-races-on-a-fresh-instance.test.ts` | H and K — lock order, revoked sign-in and competing answers |
| `inputs-on-a-fresh-instance.test.ts` | D — mixed inputs, replacements and slice arithmetic |
| `letters-on-a-fresh-instance.test.ts` | D — answer composition, ordering, privacy and size boundaries |
| `tables-on-a-fresh-instance.test.ts` | T — catalogue, keys, constraints, grants and actual login refusals |
| `tables-upgrade-on-a-fresh-instance.test.ts` | T — migration refusal, preservation, lock order and subsequent birth |
| `without-the-bench.test.ts` | L — real files and planted controls |

### Case implementations

| File | Coverage |
|---|---|
| `cases/story.ts` | Four linked versions, fifth unchecked revision, exact hash reference and changed working file |
| `cases/versions-lists.ts` | Independent list hashes, path grammar, ordering, sizes and counts |
| `cases/versions-history.ts` | In-force calculation, retries, restored predecessors and mirrored clients |
| `cases/versions-workers.ts` | Worker eligibility, isolation, replay, service ownership and planted faults |
| `cases/versions-checks.ts` | Checker independence, competing results, stale checks and fixed tool measurements |
| `cases/versions-locks.ts` | Observed waits, authority rereading and run-end races |
| `cases/versions-racing.ts` | Simultaneous makers, checks, measurements and take-backs |
| `cases/questions.ts` | Question validation, events, waiting, resumption, rollback and screening |
| `cases/gates.ts` | Both gate kinds, all three lanes, repeated design work, dependency enforcement and recovery |
| `cases/races.ts` | Competing questions, job-before-run locks, take-backs and replacement instructions |
| `cases/answers-his.ts` | His two doors through the data service, verbatim words and hostile callers |
| `cases/answers-client.ts` | Four independent approval conditions, fixed instants and message identity |
| `cases/answers-races.ts` | Both answer orders, committed and rolled-back holders, changed authority and sign-in |
| `cases/inputs.ts` | Four input lists, replay, current and overtaken versions, exact reading costs |
| `cases/letters.ts` | Combined answer history, identical-millisecond ordering, hidden client words and the cut |
| `cases/tables-catalogue.ts` | Columns, generated fields, keys, indexes, guards and nullable check combinations |
| `cases/tables-doors.ts` | Routine signatures, argument and result order, effective rights and real logins |
| `cases/tables-rows.ts` | Isolated constraint failures, owner mutations and cross-record keys |

### Fixtures

| File | Responsibility |
|---|---|
| `fixtures/world.ts` | Shared screened scenes, service calls, real sign-in and independent state observation |
| `fixtures/decision.ts` | Gate answers, claims, instruction writing, controlled failures and refusal checks |
| `fixtures/versions.ts` | Independent file vectors, worker scenes, readings and foreign opener |
| `fixtures/answers.ts` | Mirrored client scenes, dated versions and message arguments |
| `fixtures/answers-locks.ts` | Server-observed waits, deferred rollback and concurrent effect accounting |
| `fixtures/tables.ts` | Catalogue expectations, constraint observations and common birth |
| `fixtures/tables-files.ts` | SQL and catalogue inspection for the new writers and callers |

## 3. The list of wrong doors

Case identifiers below are the prefixes of the registered titles. Parameterized cases exercise the corresponding variants.

| # | Case that catches it |
|---|---|
| 1 | `versions-history.ts` — **V4 Open, broken, ready, retried and overtaken versions retain their numbers**. **V5 A later success without that name releases it**. **V6 Taking back the latest restores the previous one and its own part can mend it**. |
| 2 | `versions-racing.ts` — **V15 Two parts mend the same base**. **V17 A waiting maker distinguishes an open rival from a finished one**. `versions-history.ts` V5 and V6 cover reuse. |
| 3 | `versions-lists.ts` — **V1 Byte order, empty files, exact path, count and sum limits**. **V2 One malformed list or path refuses the entire hand-in**. `story.ts` S1 checks the exact hash reference. |
| 4 | `versions-history.ts` — **V8 Twin desks keep the same names and numbers local to each client**. `versions-checks.ts` — **C2 Shape before privacy, checker before lookup, force before maker**, **C3 A standing failure wins, until retaken**, C4 and C8. `answers-his.ts` H3 and H5. `answers-client.ts` K6, K13 and K14. |
| 5 | `answers-his.ts` — **H2 Only an offered number of this question, no first choice after cancellation**. **H8 Strangers, the service and forged claims**. `answers-races.ts` — **H10 Rebind at the observed wait**. |
| 6 | `answers-client.ts` — **K11 Change just one fact, restore it, then resume**. K1–K4 isolate invalid facts and instants. **K5 A quick yes survives replay and the job ending, all arguments matter**. `answers-races.ts` — **K12 One message key across two clients**. |
| 7 | `questions.ts` — **Q5 The question, answer and restored tool are all necessary**. **Q6 Neither resume path accepts a wait with no question**. `gates.ts` A1, A3 and A7 distinguish successive questions. |
| 8 | `gates.ts` — **A1 No dependent on any lane before the answer or after a negative**. **A2 Lost before/after the answer, one question survives**. **A3 Two gates of one kind have independent answers**. A4–A7 cover invalid gates, silent completion, missing instructions and renewed questions. `races.ts` R5 checks the instructions at the gate's turn. |
| 9 | `answers-his.ts` — **H4 Each write including the alert can fail, the intact choice still resumes after repair**. `answers-client.ts` K5 and K7. `answers-races.ts` — **H11 Two answers to one choice**, **H12 Two verdicts at once**, **K10 Two messages for one question**. |
| 10 | `letters.ts` — **D6 Four voices in event order despite reversed clocks, client text confined to its row**. **D7 Stop at the first overflow, keep an oversized newest verdict whole**. D8 and D9 cover negative answers and the character boundary. |
| 11 | `inputs.ts` — **D1 Exactly one kind per position and all four lists compared on replay**. **D3 Only the picked predecessor survives replacement as an input**. D4 covers loss without a successor. **D5 Twenty versions at 20000, thirteen lines and one notice cost 18756**. |
| 12 | `tables-upgrade-on-a-fresh-instance.test.ts` — **T 0022 refuses both orphan waits and both live gates, locks in order, keeps the desk and bears a client job**. `tables-catalogue.ts` — **T No new check answers unknown for any subset of nullable columns**. `tables-rows.ts` — **T Every approval member binds its question, deal, authority, source and use**. |
| 13 | `versions-workers.ts` V9. `versions-locks.ts` — **V18 Worker locks and fresh authority after each wait**. `races.ts` — **R1 The job precedes the run, the agent is read after either wait**. `answers-his.ts` H9, `answers-client.ts` K8, `answers-races.ts` H10 and K9. The file reader and migration case cover their respective lock orders. |
| 14 | `tables-doors.ts` — **T Signatures, defaults, answer order and direct and inherited privileges**. **T Four real logins cannot read the tables or call a door without its grant**. |

## 4. What remains unverified

**All 13 fresh-instance modules require the exclusive disposable bench and the completed database implementation.** I ran none of them.

- The story, versions, questions, gates, races, answers, inputs and letters modules require the complete chain, service logins, and his bench sign-in through the data service.
- `tables-on-a-fresh-instance.test.ts` requires the complete chain and service logins. Its checks use the records established earlier in that file.
- `tables-upgrade-on-a-fresh-instance.test.ts` requires the bench, temporary chain roots, 0022 and the subsequent functions and reference passes. It creates and removes its own instance with the host lock.
- `without-the-bench.test.ts` reads the real repository files and requires no instance.

The six-minute ceiling and live peak connection count remain unmeasured. The tests use bounded groups of sessions and sequential scenes. Instance removal is registered through the house fixture or the upgrade module's own `afterAll`.

The execution block applies to S, V, C, A, H, K, D and T. Their cases are written. L has been exercised against both its controls and the absent implementation. Decision 18 and its store-specific file inspection belong to the separate hand.

## 5. Contract gaps and interpretations

- **Nonpositive version numbers.** The contract does not consistently distinguish malformed arguments from absent versions. The affected cases accept the corresponding shape or missing-version refusal and require no effects.
- **Verdict privacy.** Decision 13 specifies the privacy step by reference without spelling its rule prefix. The test requires the door's name, `OS001`, a `looks_secret` rule and consistent precedence.
- **Missing deal.** A normal client birth requires a deal. K4 uses an owner-supplied client job without a birth record and expects `approval.other_deal`.
- **Foreign opener.** The disposable fixture gives the owner's session login a distinct service principal for seeding through the real claim and end doors. The artifact calls under test use `os_engine`.
- **Lost worker.** Loss is obtained through four controlled engine observations and the sweep. The worker's end door cannot request `lost`.
- **Answer timing.** The combined history uses the recorded answer timestamps and event-number ordering. The character-boundary case accommodates the two established array-separator spellings.
- **Optional event details.** Zero and absent `lacking` are accepted when nothing is missing. Verdict wake behavior is left unconstrained. A missing-tool alert is required for his choice as specified.
- **Unspecified catalogue details.** Unnamed constraints are identified through their columns and targets. Ordinary integer widths are permitted for `ask_versions.place`. No result type was imposed on `fn_answers_write`.
- **Migration.** The fixture installs the actual schema through 0021 and occupies the previous six signatures with empty bodies. It exercises guarded standing rows without copying the previous function implementations. The contract does not prescribe a migration error message.
- **File inspection.** The reader covers the existing SQL lexer’s spellings, nested statement strings, direct and delegated writes and the planted controls. It cannot establish arbitrary computed SQL behavior. Runtime cases judge actual effects and refusal precedence.
- **Working bytes.** S1 changes a real temporary working file after submission and checks the retained database list and hash. Physical store durability remains the separate hand's responsibility.

## 6. Lock handoff

The lead should register `piece-26` in `foundation/locks/inventory.json`, stage the agreed test directories and any required package shell, then make the first lock over both assigned directories where they share the piece.

```bash
pnpm -s foundation:lock piece-26 foundation/tests/artifacts foundation/tests/store
```

For the database directory alone, the corresponding directory argument is `foundation/tests/artifacts`.

The lock command collects from the staged tree. Its required success line is `LOCK_WRITTEN piece=piece-26 ...`. I did not run it or modify the inventory.

### Direct imports outside `artifacts/`

All paths in this list are relative to `foundation/tests/`.

- `birth/fixtures/{files-controls,files-sql,part-opening,scene,screened,work}.ts`
- `desk/fixtures/{barrier,desk,slice}.ts`
- `halal/fixtures/{answers,brief,chain-files,first,gate,rulings,watch}.ts`
- `identity/fixtures/the-platform.ts`
- `memory/fixtures/{doors,samples}.ts` — the existing shared sign-in, refusal checks and invented privacy marker.
- `runs/fixtures/{instance,stage}.ts`

Other imports are `@dxb-foundation/bench`, `@dxb-foundation/chain`, `pg`, `vitest`, and Node's `crypto`, `fs`, `fs/promises`, `os`, `path` and `timers/promises`.

The lock must retain their transitive dependencies.

### Older tests requiring reconciliation

The existing cases most directly affected are:

- `law/fixtures/moves.ts`, `law/cases/{questions,story,guard}.ts`
- `runs/fixtures/stage.ts`, `runs/cases/{claims,claim-races,law,permissions,rows,spending,structure}.ts`
- `birth/cases/{needs,needs-finished,desk-slices}.ts`
- `halal/cases/{decisions,reports,slices}.ts`
- `desk/fixtures/{desk,slice,source}.ts`, `desk/cases/{doors,rows,rows-catalogue,requests,slice,history,pages,budget}.ts`
- The existing snapshot, signature, permission, upgrade and catalogue expectations described in `the-chain.md` §8.

These are a static impact assessment. Their actual failures await the lead's bench run.

**Handoff status:** test source written, typecheck green, removal guard green, intended file-level red observed. Database behavior and timing remain explicitly unverified.