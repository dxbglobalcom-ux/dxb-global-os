# Credit worker database check · 2026-12-17

On this workstation, a credit worker used the existing guarded fixture once on an isolated bench managed by the lead.
The original Vitest case, worker-managed startup and teardown, and repeatability remain unverified.

1. **Worker `829431e2`** returned CLI `ok`. During setup for the selected throwaway database case in
   `chain/on-the-bench.test.ts`, `docker ps` could not reach the Docker socket. Vitest reported one failed file,
   76 skipped tests and `VITEST_EXIT=1`. No test ran.
2. **The lead** ran `pnpm -s foundation:instance up` and recorded `INSTANCE_UP`.
   **Worker `be24973b`** acquired the host lock and ran a standalone Node check with `inAThrowawayDatabase`
   to verify that the guard allowed the intended temporary database and the fixture removed it afterward.
   The identity returned by `assertFoundationTarget` matched the fixture. PostgreSQL
   reported the expected database name, distinct from `postgres`, and the same system identifier as the lead's
   instance. After the fixture returned, `databasesLeft()` was empty.
3. **The lead** independently checked the same system identifier and counted zero `chain_test_*` databases via
   `onTheInstance`, removed that instance (`INSTANCE_DOWN`) and verified `INSTANCE_ABSENT`.

Selected local output with the system identifier omitted

```text
Test Files  1 failed (1)
Tests  76 skipped (76)
VITEST_EXIT=1

DATABASE_MATCH
THROWAWAY_GONE
CASE_EXIT=0
```

The workstation retains the suite and exit logs (`case.raw`, `result.raw`), the standalone check and report
(`DATABASE-BRIEF.txt`, `guarded.raw`, `GUARDED.md`) and lifecycle logs (`lead-up.raw`, `lead-down.raw`) locally.

The two worker `cost_usd` estimates were $0.163654 and $0.127730, totaling **$0.291384**. The separate Fable
review `19f2d0e3` added $1.631226 for **$1.922610** across all three calls. This session did not check the
Console balance or reload credit.
