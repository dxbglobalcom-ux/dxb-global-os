# Piece 24 — Test hand report

**Tests written before implementation. Typecheck passed. The real-file test is red as intended.**

| Result | Measurement |
|---|---:|
| New TypeScript files | 30 |
| Registered case titles, including setup and teardown | 166 |
| Without-bench cases passed | 9 |
| Expected red cases | 1 |
| Instance-dependent cases unexecuted | 156 |
| Largest file | 15,607 bytes |

All nine groups requested in §5 — C, G, K, W, D, P, N, T and L — have authored cases. Their database behaviour remains unverified until the lead runs them against the implementation.

## 1. What I wrote

Under `foundation/tests/birth/`:

| File | Responsibility |
|---|---|
| `on-a-fresh-instance.test.ts` | Registers commission, giver, replay, concurrency, atomicity and parts cases |
| `desk-on-a-fresh-instance.test.ts` | Registers desk and memory cases with real CEO sign-in |
| `needs-on-a-fresh-instance.test.ts` | Registers needs, sweep, claim and signing cases |
| `tables-on-a-fresh-instance.test.ts` | Registers constraints, catalogue and permissions cases |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | File 0020 over populated 0019, including concurrent insertion of a standing need |
| `without-the-bench.test.ts` | Real-file examination and planted positive and negative controls |
| `cases/commission.ts` | C1–C8, all three branches, argument shapes, commissions, tiers and precedence |
| `cases/givers.ts` | G1–G5, authority intervals, relationships, contacts, channel scope and principals |
| `cases/replay.ts` | K1–K4, redelivery, changed arguments, original terms and byte limits |
| `cases/together.ts` | G6–G8 and K5–K11, observed locking, both transaction outcomes and independent sources |
| `cases/whole.ts` | W1–W3, server faults and send failures |
| `cases/parts.ts` | P1–P6, opening, dependencies, masters and delivery |
| `cases/needs.ts` | N1–N10, missing tools, alerts, claim and sweep races |
| `cases/signing.ts` | N11–N13, signing transactions, rewrites, savepoints and version pinning |
| `cases/desk.ts` | D1–D4, literal words and terms, worker refusals and inner writer |
| `cases/desk-cards.ts` | D5–D7, mirrored clients, memory versions, escaping and overflow |
| `cases/desk-slices.ts` | D8–D11, slices, pages, inputs, openings, reading records and budget |
| `cases/table-births.ts` | Direct birth writes and every subset of the seven outside fields |
| `cases/table-rows.ts` | Named constraints, guards, fixed identities, retained rows and desk shapes |
| `cases/table-catalogue.ts` | Columns, signatures of guards, keys, restrictions, defaults and open-job index |
| `cases/table-checks.ts` | Nullable-column combinations against catalogue check expressions |
| `cases/table-permissions.ts` | Function arguments and answers, effective privileges and four real logins |
| `fixtures/scene.ts` | Guarded sessions, independently seeded rows, calls, refusals and second-session observations |
| `fixtures/work.ts` | Type parts, dependencies, book versions, grants and temporary fault triggers |
| `fixtures/desk.ts` | Literal terms, 200,000-character brief, claimed master and card reading |
| `fixtures/table-probes.ts` | Named database refusals and independent state comparison |
| `fixtures/files.ts` | Required files, creators, permitted readers and signing guard |
| `fixtures/files-sql.ts` | SQL tokenization, creation targets and first-form comparison |
| `fixtures/files-questions.ts` | Giver provenance and claim predicate comparison |
| `fixtures/files-controls.ts` | Planted SQL examples and spellings |

## 2. Verification

**Passed**

`pnpm -s foundation:typecheck`

Exit code `0`, no diagnostics.

The independent file and title scripts reported:

```text
30 files 15607 largest
Titles 166
```

Every new filename passed the prohibited-substring check. Every file is below 20,000 bytes.

**Expected red**

`pnpm -s exec vitest run --config foundation/tests/vitest.config.ts birth/without-the-bench.test.ts`

```text
Tests  1 failed | 9 passed (10)
```

The sole failure was **L Real chain files have the sole creators, givers, memory readers and paired candidate tests**.

It reported these seven missing files:

```text
schema/0020-the-birth.sql
functions/fn_book_signed.sql
functions/job_open.sql
functions/fn_part_open.sql
functions/fn_client_card.sql
functions/fn_needs_unmet.sql
functions/needs_sweep.sql
```

And these two unmet checks:

```text
functions/run_claim.sql: candidate tests
fn_book_signed first form
```

All nine planted-control cases passed.

**Unverified**

I ran no database instance, chain, Docker, lock or instance-dependent test command.

| Test file | What it requires |
|---|---|
| `on-a-fresh-instance.test.ts` | Disposable instance, full chain through 0020, four logins |
| `desk-on-a-fresh-instance.test.ts` | Same, plus CEO binding, real sign-in and the data API |
| `needs-on-a-fresh-instance.test.ts` | Disposable instance, full chain and engine login |
| `tables-on-a-fresh-instance.test.ts` | Disposable instance, full chain and four logins |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | Disposable instances, the earlier schema root and delivery of 0020 |
| `without-the-bench.test.ts` | Repository files only |

The concurrent cases use observed server waits or a still-open transaction established through `pg_xact_status`. The largest birth race uses five simultaneous test sessions.

## 3. Wrong-door register

The identifiers below are the prefixes of the registered titles. The full expanded titles, including forward/reverse and commit/rollback variants, are in the [case-title manifest](/tmp/birth-titles.txt).

| # | File and case that should turn red |
|---:|---|
| 1 | `commission.ts` — C6 One refusal for every missing commission |
| 2 | `commission.ts` — C4 Required and forbidden arguments, C6 |
| 3 | `commission.ts` — C4, C5 Text and list boundaries |
| 4 | `commission.ts` — C4. `desk.ts` — D2 UTC microseconds and literal terms |
| 5 | `commission.ts` — C7 Closed producers and tiers |
| 6 | `givers.ts` — G1 Authority and use intervals, G2 Relationship boundaries, G3 Partner, erased contact and foreign source |
| 7 | `givers.ts` — G1, G4 A channel use has a scope |
| 8 | `givers.ts` — G5 One accountant, two principals |
| 9 | `together.ts` — G6 Same contact through two sources. `table-rows.ts` — G External means one contact and nothing else |
| 10 | `replay.ts` — K1 A mailbox counts once. `together.ts` — K7 One mailbox, different clients, K9 Independent 42s |
| 11 | `replay.ts` — K2 Replay survives closure and reassignment, K3 His order compares the first record |
| 12 | `replay.ts` — K1, K2, K3. `together.ts` — K7, K10 His repeated order waits |
| 13 | `commission.ts` — C6. `together.ts` — K8 One deal, two messages / order and message |
| 14 | `together.ts` — G7 Read after the deal lock, G8 The end waits behind birth, K11 The numbering row precedes the deal |
| 15 | `whole.ts` — W1 Rollback after each named write, W2 Company send, W3 A failed job send has its own field |
| 16 | `desk.ts` — D1 Giver bytes, empty terms fields and the empty client card |
| 17 | `desk.ts` — D1, D2 UTC microseconds and literal terms from a deal and an internal order in two zones |
| 18 | `desk-cards.ts` — D5 Three mirrored clients, D6 Five front kinds and 51 names, D7 Six-character JSON escapes. `desk.ts` — D1 |
| 19 | `desk-slices.ts` — D8 longest first slice, D9 pages and inputs, D10 empty and absent cards, D11 the 69 sheltered rows |
| 20 | `desk.ts` — D3 A worker cannot write or replace the brief, terms or card |
| 21 | `parts.ts` — P1 Three places to delivery, P2 Shape, seat and owner |
| 22 | `parts.ts` — P2, P3 Foreign and broken needs, P6 The opening holds the job |
| 23 | `parts.ts` — P4 Missing master or parts, P5 Load across types, then agent id |
| 24 | `needs.ts` — N2 The named role lacks one of two, N3 Checker equipped, master missing, N4 Nobody equipped, N4b The lower tool id breaks a seat tie |
| 25 | `needs.ts` — N2, N3, N6 Tool withdrawn, N8 A claim rereads after the job lock, N9 Tool lost at the claim's insert. `without-the-bench.test.ts` — L The claim tests the same candidates |
| 26 | `needs.ts` — N5 Working from routed and every wait |
| 27 | `signing.ts` — N11 Signature survives savepoints and rewrites, N12 A later transaction cannot extend a signed list, N13 Independent signing |
| 28 | `needs.ts` — N6 Tool withdrawn / open run, N7 One move, skip the held job and say again, N10 Sweep rechecks the locked candidate |
| 29 | `table-rows.ts` — T Fixed deals, contacts, channels and sources, kept deals, sources and births |
| 30 | `table-births.ts` — C The birth binds the job, client, work, deal, giver, authority, use and source, C Each subset of the seven outside fields on both paths |
| 31 | `table-permissions.ts` — T Six signatures, answer columns, direct grants and effective rights, T Four real logins cannot read the tables or call a private door |
| 32 | `table-checks.ts` — T No new check answers unknown on any combination of empty columns |
| 33 | `commission.ts` — C8. `parts.ts` — P2. `needs.ts` — N1 |
| 34 | `commission.ts` — C8 The first fault wins, C6. `givers.ts` — G4. `parts.ts` — P2, P3 |
| 35 | `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` — T 0020 locks before looking and refuses a standing need whole |
| 36 | `signing.ts` — N11, N12. `table-catalogue.ts` — T Columns, generated fields, guard operations and new event words |

These are authored detection cases. The database-dependent mutations have not been executed.

## 4. Contract gaps and decisions

1. **Client relationship endings.** `0010` prohibits ending a client relationship through `relationships_client_check`. Piece 24 explicitly requires testing its end. G2 first proves the existing prohibition, then removes only that check inside a transaction rolled back in `finally` to isolate the door's interval judgement.

2. **Channel restriction.** The standing channel-use foreign key uses NO ACTION. The chain requires RESTRICT once the target has a fixed guard. T expects RESTRICT after `channels_fixed` arrives, although the contract expressly reissues only the contact key.

3. **Book-tool key spelling.** I used the settled `book_tools_tool_id_fkey`. The bench report's `book_tools_tool_fkey` spelling does not control.

4. **Unnamed constraints and column widths.** Unspecified primary-key and contact-unique names are obtained from the catalogue. Place numbers accept PostgreSQL integer widths. Copied fields use the standing types.

5. **Card encoding.** The card is compared as parsed JSON where punctuation is unspecified. The headline count includes all in-force items, including omitted names. A naturally absent front body is treated as whole. The overflow tests require named omissions and accurate accounting.

6. **CEO replay.** Another real claimed run is supplied on replay because decision 4 excludes `run` from the comparison. Ordinary initial CEO orders supply no run.

7. **Closed producers.** I supplied otherwise valid internal-order arguments for `clock`, `revenue` and `owner`, whose future producer shapes have not been specified.

8. **Competing tier and existing job.** C8 uses owner-written standing rows to make steps 6 and 7 compete. A stage-one birth cannot itself create that valuable job.

9. **Historical desk.** D3 uses an owner-written pre-0020 job with no desk entries to isolate first-write refusals. Its run is obtained through the claim.

10. **Sweep after a disappearing candidate.** N10 allows `nothing` or `again` after the candidate becomes ineligible during the wait. It requires the job to remain unchanged.

11. **Last-instant claim failure.** N9 permits the `job.need_unmet` prefix from the transition or the claiming door, since the propagation spelling is unspecified.

12. **Static SQL examination.** L follows direct SQL, named CTEs and common variable assignments. It is not a general SQL equivalence prover. A semantically correct unfamiliar formulation may require another positive control and reader extension.

13. **Earlier root.** The migration test uses the first nineteen schema files, their schema-defined guards and the three required shape vocabularies. The current functions and full reference pass first run at delivery.

## 5. Lock handover

**Lock:** `piece-24`  
**New test directory:** `foundation/tests/birth/`

| File | Titles including lifecycle cases |
|---|---:|
| `on-a-fresh-instance.test.ts` | 95 |
| `desk-on-a-fresh-instance.test.ts` | 15 |
| `needs-on-a-fresh-instance.test.ts` | 26 |
| `tables-on-a-fresh-instance.test.ts` | 18 |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | 2 |
| `without-the-bench.test.ts` | 10 |
| **Total** | **166** |

[Full expanded case-title manifest](/tmp/birth-titles.txt) — generated from registration statements without executing the database test bodies.

Direct fixture imports outside `birth/`:

```text
desk/fixtures/barrier.ts
desk/fixtures/desk.ts
desk/fixtures/slice.ts
law/fixtures/work.ts
memory/fixtures/comparisons.ts
memory/fixtures/doors.ts
memory/fixtures/reading.ts
memory/fixtures/source.ts
runs/fixtures/instance.ts
runs/fixtures/stage.ts
```

Other direct imports are `@dxb-foundation/bench`, `@dxb-foundation/chain`, `pg`, `vitest`, and Node's `crypto`, `fs`, `os`, `path` and `url` modules.

**Older files identified for M**, left unchanged:

- `law/fixtures/work.ts` — exact principal and book read-backs predate the added columns.
- `law/cases/fixed.ts`, `law/without-the-bench.test.ts`.
- `workers/cases/{what-a-book-needs,what-stays-open,what-stays-open-once-written,the-agents-principal,the-books,the-empty-columns-and-the-doubles,what-a-job-will-point-at,no-session-is-answered-an-agents-row}.ts`.
- `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`.
- `fixed/cases/{a-removal,always,each-fixed-column-of-who-works}.ts`.
- `desk/cases/budget.ts` — the standing twenty-five-note expectation.
- `memory/fixtures/source.ts` and its real-file examination — the additional memory reader.
- `tells/{fixtures,cases}/the-catalogue.ts`.
- `auditor/fixtures/the-rows.ts` and the mechanical chain texts listed in `the-chain.md` §8.

These are source-based findings. The older suites were not run.

## 6. Boundaries

No implementation, schema, lock or older test file was changed. No instance command, staging, commit, stash, reset or checkout was performed.

One scope exception occurred. The higher-priority session closeout instruction required updating `work/STATE.md`, despite the brief's narrower write boundary. I replaced three existing piece-24 lines there. `git diff --numstat` reported `3 3`, and `git diff --check` passed.

**Handover status:** ready for the lead's diff review and instance-side red run. The implementation and independent audits remain separate work.