## 1. My independent assessment

**Yes. The construction method is heavier than the quality standard requires.** The largest waste is repeated verification, followed by unnecessary serial work and maintaining expectations across unrelated tests.

Piece 19’s five largest identifiable costs are below. The first three timings come from your measurements. The last two are supported by piece 18’s recorded runs.

| Work | Minutes | Safety bought |
|---|---:|---|
| T2 — maintaining earlier tests and running them | 75 | Real, with substantial duplication |
| T4 — event and alert tests | 48 | Real |
| Clean-copy verification of every lock | 43 | Real |
| Whole working-tree battery afterwards | 43 | Some additional safety |
| T1 — write-once guard tests | 36 | Real |

Contract preparation, trials and auditing are additional. I found insufficient timing evidence to rank them honestly.

**The biggest finding is that the foundation runs through three full test passes.** T2 already ran all 135 files. I summed its reported file durations at 42.55 minutes, with some overlapping execution. Then come the two lead runs.

The 17 locks themselves took **57 seconds** to make. The three red checks took 6 minutes 46 seconds. The chain proof took 72 seconds. These are poor targets for optimization.

## 2. What I would change

| Change | Estimated saving per comparable piece | Added risk |
|---|---:|---|
| `verdict-run.sh` — retain clean-copy verification, remove the subsequent battery | 43 min | Cross-directory interactions and local environment differences |
| `the-chain.md` §8.4 and T2 brief — run affected tests during development, leave complete coverage to verification | 20–30 min | An unexpected dependency surfaces later |
| `the-chain.md` §8.2 — automate repeated expectations from independently specified inputs | 15–25 min | A faulty generator can spread an error |
| `SPEC.md` §5 — overlap independent test writing, serialize only bench use | 20–35 min | Shared fixture changes require coordination |
| `audit.md` §5 — run unrelated tooling tests at group boundaries unless tooling changed | 8–9 min | Delayed detection of unrelated failures |

Savings overlap. **I would target 80–115 minutes saved per comparable chain piece**, before improving contract preparation.

I would also replace repeated contract prose with decisions, invariants, examples and unresolved questions. Preserve trials where PostgreSQL behaviour is uncertain.

**Keep** independent expectations, separate test and product commits, protected locks, clean-copy verification, upgrade proofs, service-login tests, adversarial cases and blind audits.

Piece 19’s contract audit caught a genuine way around write-once protection through deletion and reinsertion. That review earned its cost.

## 3. The lead’s proposals

**(a) Right, with a qualification.** I compared the inventory, protected test paths, locked case counts and T2’s results programmatically. All 17 locks use the same Vitest configuration. All 135 files appear exactly once. All 3,750 case counts match, file by file.

`verify.ts`, `whole.ts`, `runner.ts` and `judge.ts` establish that verification additionally checks protected files, missing cases, skips, retries and unexpected cases on isolated copies. Keep verification. Retain the combined battery at stage milestones and after runner changes, because execution environments differ.

**(b) Partly right.** Generate counts, ledger positions and repeated snapshot fragments from one independently reviewed description. Never automatically bless the database’s output. Preserve explicit expectations for permissions, constraints, ownership and seeded rows. T2 also changed behaviour in nine existing cases and redesigned auditor fixtures. Those require engineering judgement.

**(c) Right.** `audit.md` already permits grouping ordinary pieces. `BUILD.md` §3.12 and the chain contract still demand more. Reconcile them explicitly. Group two or three low-risk pieces, retain each piece’s own locked tests, typecheck and audit, and run complete verification before leaving the group. Keep security-sensitive pieces separate.

## 4. Who writes what

Keep the different-maker arrangement.

- **Fable** defines behaviour, boundaries and failure conditions.
- **Opus** writes independent behavioural tests first.
- **Astra** implements against that contract.
- **Fresh Fable** audits Astra’s implementation, with Sol alongside on critical work.

Piece 19 was test-commit-first. Its implementation existed before the tests were written, contrary to `PLAN.md` §2 K’s intended independence. Correct that ordering for future pieces. Allow exploratory SQL, then freeze behavioural expectations before production implementation. Finalize hash-dependent snapshots afterwards.

Size a piece around one independently testable behaviour. Combine neighbouring schema files sharing the same invariant. Avoid splitting merely to fit a session.

## 5. Tomorrow morning

First reconcile the verification rules and implement the mechanical expectation updates. Use piece 19’s recorded results to validate the generator.

| Order | Work | Estimated elapsed hours |
|---|---|---:|
| 20 | Jobs, transitions, dependencies, client isolation. Rename the conflicting `os.parts` fixture first. | 4–5 |
| 21 | Atomic claims, attempts, leases, stale workers and outage recovery. Incorporate the pg-boss trial findings. | 5–7 |
| 22 | Desk, bounded reads, client isolation and stale writes. | 3.5–5 |

I would verify these three separately because each carries significant authority or integrity risks. Prepare the next contract during the preceding verification. Piece 32 can proceed independently once M2b is resolved.

## 6. UNVERIFIED

All proposed savings, future durations, generator correctness, parallel-writing gains and unchanged defect rates remain estimates. Piece 19’s final verdict was still running. Its recorded red run showed 62 failures and 10 passes. Separate fault trials demonstrate coverage by item, without establishing that every individual case independently failed.

**Read whole:** all four requested team documents, `BUILD.md`, piece 19’s SPEC, all three reports, verdict script, available verdict log, Vitest configuration and lock verification, whole, runner and judge sources.

**Read selectively or searched:** chain §§6–8, PLAN, remaining lock sources, inventories, raw verdict evidence, earlier timings and pg-boss findings.

No files changed, tests run, instances started or screens opened.