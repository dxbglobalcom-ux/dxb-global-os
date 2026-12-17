# Piece 26 — Test hand M report

**No confirmed fault in the new database code.** The standing tests are updated. Live verification remains outstanding.

## 1. Protected fixtures changed

| File | Lines | Change |
|---|---:|---|
| `runs/fixtures/stage.ts` | 45–47 | Generic status-only waits use `release`. Named choice and approval waits now use genuine questions. |
| `desk/fixtures/slice.ts` | 88 | Non-spec openings require `artifacts: null`. |
| `desk/fixtures/slice.ts` | 96 | Ordinary desk rows and headings include `artifact: null`. |

The import analysis confirmed these are the only changed fixtures reached by `artifacts/`.

## 2. Verification

| Check | Result |
|---|---:|
| `pnpm -s foundation:typecheck` | Exit 0 |
| `git diff --check` | Exit 0 |
| Test files and fixtures changed | 121 |
| Largest handwritten code file | 19,751 bytes |
| Instance-free tests passed | 546 |
| Sandbox connection failures | 15 |
| Generator final write | Zero moves |
| Generator final check | Exit 1, three unsettled texts |
| Instance-dependent files listed | 74 |

Each Vitest file ran separately using the requested command.

| Directory | Passed | Failed |
|---|---:|---:|
| artifacts | 6 | 0 |
| auditor | 26 | 0 |
| birth | 15 | 0 |
| desk | 12 | 0 |
| fixed | 2 | 0 |
| halal | 11 | 0 |
| identity | 9 | 0 |
| law | 14 | 0 |
| memory | 16 | 0 |
| outside | 143 | 3 |
| passes | 24 | 0 |
| runs | 15 | 0 |
| separation | 94 | 3 |
| shape | 5 | 0 |
| snapshot | 45 | 1 |
| tells | 5 | 0 |
| upgrade | 94 | 8 |
| workers, both files | 10 | 0 |
| **Total** | **546** | **15** |

`python3 /tmp/m26results.py` confirmed every remaining failure received `connect EPERM` where `ECONNREFUSED` was expected.

Initial CLI subprocess runs also lost output. The existing temporary pipe launcher restored stdout and stderr. I retained every refusal assertion.

## 3. Generator and catalogue

The generator ran unchanged against `0267c65c`, the pre-code revision.

The initial write moved 52 lines. After reconstruction, the next write corrected the snapshot count. The final write moved nothing.

Final `--check` output:

```text
MOVES 0 (none) BY_HAND 157 UNSETTLED 3 from=0267c65c S=21->22 F=51->62 V=5->5 C=7->7
```

All three unsettled texts share the generator's inability to serialize the boolean in `memory_kinds.front`.

| Reconstructed text | Lines |
|---|---:|
| `snapshot/expected/real.snapshot.txt` | 7,558 |
| `snapshot/expected/fixture.snapshot.txt` | 2,833 |
| `upgrade/expected/b.snapshot.txt` | 2,849 |

`python3 /tmp/p26-cat-check.py` independently verified the catalogue inventories, named constraints, indexes, guards, ledger hashes, vocabularies, ordering and uniqueness.

```text
All 62 functions matched bodies and grants
separation length 248 routines named 90 definers 6
```

`python3 /tmp/p26-lists-check.py` verified both house lists, eight identity sequences and 72 auditor plant counts.

[Initial worklist](</tmp/p26-dry>) · [Final generator check](</tmp/p26m-lastcheck>) · [Catalogue reconstruction](</tmp/p26-cat.py>) · [Independent verification](</tmp/p26-cat-check.py>)

## 4. Files changed

**[Complete file-by-file report covering all 121 paths](</tmp/p26-file-report.md>)** · [Plain filename inventory](</tmp/p26-changed.txt>)

| Area | Work |
|---|---|
| Auditor | 79 relations, 67 routines across three schemas, seven additional keepers, three identities, rollback-only plant and targeted readbacks. |
| Birth | Real questions and answers, missing-tool precedence, completed gates, job/deal unique and reusable first-entry assertions. |
| Desk | Wider signatures and results, nullable entry, artifact references, exclusive inputs, ordered readbacks and validation. |
| Halal | Independent pending questions, screening beside a genuine choice, decision 15 answer bodies and recalculated character boundaries. |
| Identity | Six exposed functions, complete argument probes, binding changes, alternative accounts and fallback profiles. |
| Law | Real version submissions and questions, answer precedence, guard probes, recursive truncate closure and the chosen design handed to the merge. |
| Runs | Real choice claims and races, alert isolation, widened tool calls, composite keys, fixed columns and paired-null checks. |
| Separation and liveness | Exact grants, 68 definers, six exposed definers, both house lists and repeated-build expectations. |
| Snapshot and outside | File 0022, 55 real-only doors, qualified signatures, ledger positions and first-function ownership failure at `artifact_ask.sql`. |
| Tells | All 29 event words, 62-file sender inventory, truncate closure, historical roots and live-desk migration coverage. |
| Upgrade, principals and workers | Eight real sequences, ten fixture sequences, current delivery counts, complete row differences and shifted ledger positions. |
| Bench, clock and shape | Updated chain verdicts for their installation paths. |

The historical-root comparison produced:

```text
17 a65b357f byte-identical 17/22/4
18 d9ef910e byte-identical 18/27/4
19 8e8943d2 byte-identical 19/33/5
20 d489b2ff with M2 corrections 20/39/5
21 0267c65c byte-identical 21/51/5
A26 [ 7999, 8001 ]
```

## 5. Contract gaps and engineering decisions

- **Generic waits.** `release` preserves quiet status-transition cases originating from `routed`. Explicit choice and approval scenes submit real questions.
- **Law isolation.** The existing staged-run approach remains. The approval fixture supplies commission and contact records before invoking the genuine approval door.
- **Halal W11.** Independent parts are staged beside the live screening because ordinary birth dependencies would prevent the overlap. Submission, claim, choice and signed answer use real doors.
- **Historical delivery.** File 21 has thirteen pinned function files and its vocabulary. Earlier roots retain the file-20 turn correction. Delivery checks 0021 and 0022 separately.
- **Migration.** The new case preserves an open tool call and ordered desk inputs, checks their original writers, exercises the widened doors and opens another client job with its card and first parts.
- **Auditor.** The rollback-only plant exercises table visibility and keys directly. NULL-call answers and first-keeper ordering still require live confirmation.
- **Catalogue rendering.** PostgreSQL's exact rendering of the file-list `CASE`, UTF-8 conversion, default arguments and identity metadata remains unverified.
- **Size.** All handwritten code stays below 20,000 bytes. The three canonical snapshots and existing separation data text remain whole and exceed that limit, following the preceding piece's treatment of evidence files.

Changed lines were reviewed against the twelve engineering-craft smells.

## 6. Outstanding live verification

**[Ordered instance-dependent test list — 74 files](</tmp/p26-moved-files.txt>)**

The first five are:

```text
snapshot/on-a-fresh-instance
tells/the-versions-over-file-twenty-one-on-a-fresh-instance
auditor/on-a-fresh-instance
law/on-a-fresh-instance
halal/worker-on-a-fresh-instance
```

The list includes the affected transitive consumers in `artifacts/` and `engine/`. Those directories were left untouched.

No bench, Docker, instance-dependent test, browser, staging, commit or lock operation was performed.

**Scope disclosure.** A higher-priority session instruction required three replacements in `work/STATE.md`, despite the brief reserving it for the lead. I restricted them to piece 26's status and pending verification. The board, database code, store, generator and locks were untouched.