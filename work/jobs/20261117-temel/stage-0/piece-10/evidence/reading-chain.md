# The reading hand's table (Opus 5.5, medium, 2026-11-29) — what pins five real files, or a list of them

Read at HEAD `ecc50303`; paths under `foundation/tests/`. The real chain goes from 5 schema files to 7.

## 2.5 The pins
| Path:line | Pinned |
|---|---|
| `snapshot/expected/real.snapshot.txt:128-133, 162-163` | 6 ledger lines; schemas `os`, `os_chain` |
| `snapshot/expected/fixture.snapshot.txt:188-195`, `upgrade/expected/b.snapshot.txt:202-210` | the real files' ledger lines, then the fixture files at 6, 7 (8) |
| `snapshot/fixtures/the-chains.ts:22` | `REAL_SCHEMA_FILES` = the five |
| `snapshot/cases/clean.ts:72`, `separation/cases/text-clean.ts:17`, `liveness/on-a-fresh-instance.test.ts:67` | `applied=5 standing=5 functions=2 reference=0` |
| `liveness/cases/the-chain-again.ts:27,43,56,65,76` | `applied=0 standing=5 functions=2` |
| `outside/cases/the-build.ts:103,124,139,144`; `the-third-file-on-shapes.ts:138`; `pinned-limits.ts:49` | standing 5/7/8/9/10 |
| `outside/cases/the-texts.ts:125` | the list of file names, 0001-0005 then 9003… |
| `snapshot/cases/the-fixture.ts:63`, `a-file-left-out.test.ts:48,82,89`, `routines-policies-grants.ts:80`, `the-vocabulary-extension-outside.ts:13` | standing 6/7 |
| `upgrade/clean.test.ts:47,61`; `upgraded.test.ts:86,137,145` | standing 7/8/9 |
| `upgrade/real/from.txt` | `2cbc814f…` (a commit holding schema 0001-0004 and `liveness_beat.sql`); `real/rows.sql` exists |
| `separation/fixtures/attempts-classes.ts:25` | `SCHEMAS.new = ["os","os_chain"]`; a schema in no class makes the test red (piece-7 SPEC:200-201) |
| `separation/expected/real.separation.txt` (380 lines) | new-side grants to non-chain roles and `owner` lines — measured unchanged by the two files |
| `roles/cases/the-roles.ts:112-113` | `os_owner` holds CREATE on no schema but `os` → [] |
| `broadcast/cases/door-the-owner-outside-os.ts:57, 67, 88-92` | outside `os` the owner owns nothing and appears in one ACL only; the queries exclude schema `os` only |
| `liveness/cases/at-first.ts:23` | 3 liveness rows — unchanged by this piece |

The table is a reading, not a proof of completeness: a pin it missed shows as a red case when the directory runs
with the two files present.

## Which lock protects which directory
piece-1 `tests/bench` · piece-2 `tests/lock` · piece-3 `tests/chain` · piece-4 `tests/passes` · piece-5 `tests/roles`
· piece-6 `tests/outside`, `tests/snapshot`, `tests/upgrade` · piece-7 `tests/separation` · piece-8 `tests/liveness`
· piece-9 `tests/broadcast`. Every lock also holds `pnpm-lock.yaml` and `pnpm-workspace.yaml`.
