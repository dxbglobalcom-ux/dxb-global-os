# T1 — piece 15, `foundation/tests/principals/` — report of the test hand

Nothing committed, staged or stashed. Every file written lies under `foundation/tests/principals/`. Every bench run went
through `evidence/bench-run.sh`, called by a wrapper in my scratchpad that first waits on the same bench lock, at most
110 s, and bounds the whole command at 192 s. I never put the two contract files in `db/`. When I saw them there, T2's
`bench-run.sh green …` held the lock (checked by `ps`).

## Files created (bytes)

| File | Bytes |
|---|---|
| on-a-fresh-instance.test.ts (cases 1–7, 9, 10) | 5174 |
| upgraded.test.ts (case 8, a second instance) | 5804 |
| cases/at-first.ts (T1.1) | 1988 |
| cases/the-tables-rules.ts (T1.2) | 5783 |
| cases/the-door-answers-the-caller.ts (T1.3) | 5375 |
| cases/nothing-makes-it-someone-else.ts (T1.4) | 8095 |
| cases/no-login-reaches-the-table.ts (T1.5) | 4043 |
| cases/no-login-holds-a-table-of-os.ts (T1.6) | 4530 |
| cases/the-rows-after-a-clean-build.ts (T1.7) | 1529 |
| cases/the-comparison-goes-red.ts (T1.9) | 4140 |
| cases/the-chain-again.ts (T1.10) | 3743 |
| fixtures/the-principals.ts (§4's five rows by hand; the owner's reading; keep / put back) | 4181 |
| fixtures/the-comparison.ts (the test's own comparison; the committed texts' paths) | 2914 |
| fixtures/the-runs.ts (the anchor's root; rows.sql given; the chain's verdict) | 3210 |
| expected/real.clean.rows.txt (10 lines) | 1244 |
| expected/real.upgraded.rows.txt (10 lines) | 1314 |
| expected/real.upgrade.difference.txt (5 lines) | 692 |

Every relative import stays under `foundation/tests/`. Product code is reached only through `@dxb-foundation/bench`. I
import none of the files T2 is changing (`git status` checked against every file my tests reach, directly or through
another fixture). In particular I do not import `snapshot/fixtures/the-chains.ts` or `changes.ts`; `the-runs.ts` spells
the anchor's seven schema files itself. No file name holds secret / token / password / key, and every file is under
20,000 bytes.

## Per case: red (files absent) and green (files present)

The set-up is ordered steps: fresh, then `chain up` (generic `CHAIN_GREEN applied=(n) standing=n`), then logins. It
stood in every red run, so each case is red by itself. All runs used `--expect.requireAssertions --retry=0`.

| Case | File | RED — the decisive line | GREEN |
|---|---|---|---|
| (not of the ten) the chain's count, SPEC §4 | on-a-fresh-instance.test.ts | `expected 'CHAIN_GREEN applied=7 standing=7 functions=2 reference=0' to be 'CHAIN_GREEN applied=8 standing=8 functions=3 reference=0'` | ✓ |
| T1.1 | cases/at-first.ts | `error: relation "os.principals" does not exist` (the owner's reading) | ✓ |
| T1.2 | cases/the-tables-rules.ts | `error: relation "os.principals" does not exist` | ✓ — 16 statements answered as written, and the second human taken and removed |
| T1.3 | cases/the-door-answers-the-caller.ts | `error: function os.fn_actor() does not exist` (os_engine's call) | ✓ |
| T1.4 | cases/nothing-makes-it-someone-else.ts | `error: relation "os.principals" does not exist` (the owner binding the sign-in) | ✓ |
| T1.5 | cases/no-login-reaches-the-table.ts | `error: relation "os.principals" does not exist` | ✓ |
| T1.6 | cases/no-login-holds-a-table-of-os.ts | `error: relation "os.principals" does not exist` at line 59, the planted grant — after the general sweep passed | ✓ |
| T1.7 | cases/the-rows-after-a-clean-build.ts | `rows` ≠ real.clean.rows.txt: the diff shows exactly the five `row os.principals …` lines as expected-only; every other line equal | ✓ |
| T1.8 | upgraded.test.ts, step "T1.8 the upgrade" | `expected 'CHAIN_GREEN applied=0 standing=7 functions=2 reference=0' to be 'CHAIN_GREEN applied=1 standing=8 functions=3 reference=0'`. The `down` step then says "not run" (ordered steps); afterAll removed the instance. | ✓ (all 5 steps) |
| T1.9 | cases/the-comparison-goes-red.ts | `before anything is planted`: onlyExpected = the five principals lines | ✓ |
| T1.10 (a) second run keeps the rows | cases/the-chain-again.ts | `error: relation "os.principals" does not exist` | ✓ |
| T1.10 (b) seeded once | cases/the-chain-again.ts | `error: relation "os.principals" does not exist` (keeping the CEO's row) | ✓ |
| (not of the ten) what the cases set up, they took back | on-a-fresh-instance.test.ts | `error: relation "os.principals" does not exist` | ✓ |

Counts: 10 of 10 SPEC cases written (as 12 `it`s in the main module, T1.10 split in two, plus T1.8's 3 steps). 10 of 10
seen red for the right reason. 10 of 10 seen green. Main module: 15/15 green, and red 12 failed / 3 passed (the 2
set-up steps and `down`). Upgrade module: 5/5 green; red at T1.8's step.
`pnpm --dir … foundation:typecheck` → exit 0 (twice; the last after every edit).

## Differences settled

- **Printed text against hand-written text: none arose.** On the first green run, `rows` printed real.clean.rows.txt and
  real.upgraded.rows.txt byte for byte, and the upgrade's added lines equalled real.upgrade.difference.txt. In red,
  T1.7's diff showed every line but the five principals lines equal. The jsonb key order (`id, kind, login, is_ceo,
  sign_in`) and the UTC `+00:00` times were written from the rows tool's own rules (`to_jsonb(t.*)::text`,
  snapshot/reference-and-ledger.ts:18) and the committed a.rows.txt.
- **Cross-check:** the `os.principals` lines T2 wrote by hand into upgrade/expected/a.rows.txt equal mine byte for byte.
- **My own defect, found red and fixed:** `order by 1 collate "C"` (T1.1 and T1.6). The server reads it as the integer
  constant 1 (`collations are not supported by type integer`), so in the first red run T1.6 was red for the WRONG
  reason. Fixed by ordering on a named column; in the second red run T1.6 is red at the plant, for the right reason.

## Decided by me, or done otherwise than the SPEC's words — by name

1. **T1.8, rows.sql given "by the installer as the bench gives it".** The bench gives it as the platform's superuser
   (`bench-command/src/rows-given.ts`: `supabase_admin`, psql in the bench's DB container), and the installer holds no
   UPDATE on os.liveness. I followed "as the bench gives it": `asTheSuperuser` (snapshot/fixtures/superuser.ts) with
   rows.sql's whole text in one `-c` call, the container first seen to be the bench's by name and label.
   - The bench feeds the file on stdin (`-f -`) after a sysid guard; mine has no sysid guard.
   - I added a check that the rows are seen given: the `rows` text after the giving differs from the one before.
2. **real.upgrade.difference.txt** is exactly the five `row os.principals …` lines: sorted, unsigned, no header, final
   newline. This is the SPEC's "exactly the lines of".
3. **T1.10 spells `ROWS_KEPT rows=9 sequences=0`** (the SPEC says only `ROWS_KEPT`): the contract's 3 + 5 + 1 rows.
4. **The changes chosen:**
   - T1.9 removes the read login's row.
   - T1.10 removes the CEO's row.
   - T1.6 plants `grant select (login) on os.principals to os_engine`. It sits on the new table so the plant itself is
     red without the file; the sweep's reading names no table, and the count of tables is in the message only (not
     asserted), so the case stays general.
5. **T1.2 adds three things that are taken** (a service with its own login, a human with its own sign-in, the second
   human) so each refusal differs from a taken row by its one rule.
   - Two rows cannot break one rule alone. Kind `robot` also fails stands_for's `else false`; a service flagged CEO is
     also a second CEO. The server names the first it checks: CHECKs in name order, then unique indexes. So the answers
     are `principals_kind_check` and `principals_ceo_check`, confirmed in green.
   - "Taken (and removed)" is shown twice: `allowed` in a savepoint, and a committed insert, seen, then deleted.
6. **T1.4 is done for each of the three callers** (the SPEC says "as a service login").
   - Each of the two settings is said alone, for the session (`set_config(…, false)`) and for a transaction rolled back
     (`set_config(…, true)`). Each time `current_setting` is seen to hold it before the door is asked.
   - The session settings stay standing through the set-role and trap parts.
   - Set role is tried to every other of the four logins and to `os_owner`.
   - The trap's bare-name statement is seen to answer the CEO's key (the instrument works).
7. **Who holds no EXECUTE (T1.3)** — the way each was tried, said in the case:
   - PUBLIC by `has_function_privilege` only; no session can be PUBLIC.
   - anon, authenticated and service_role by `set role` on the installer's session.
   - The installer by an attempt as itself.
   - In T1.4, authenticated comes in through `authenticator` + `set role` (separation's `asOutside`, the bench's fixed
     local password).
8. **Two cases not among the ten:** the set-up run's count (SPEC §4) and "what the cases set up, they took back".
9. **The anchor's root** is the 7 schema files and the 2 function files, read from `db/` by names spelled in
   fixtures/the-runs.ts, plus an empty `reference/`, so the verdict is `CHAIN_GREEN applied=7 standing=7 functions=2
   reference=0`.

## Assertions that are green with and without the files (each inside a case that goes red)

These are inherent to the SPEC:

- os_reader is refused at the schema (it holds no USAGE either way).
- `os.fn_actor('x')` is 42883; it is 42883 also when no door stands.
- authenticated is refused at the schema.
- T1.8's `ROWS_KEPT rows=4 sequences=0`.
- T1.6's sweep before the plant.

## SPEC §3 questions put to the test hand

- **Does separation's sweep reach a new table by itself?**
  - The logins' sweep (`sweptAs`, separation/fixtures/attempts-sweep.ts) enumerates only `OUTSIDE` = the platform's
    schemas (attempts-classes.ts), so it never reaches a table of `os`.
  - The other direction (cases/attempts-other-direction.ts C.7: `predictedFor(role, SCHEMAS.new)`, attempts-catalogue.ts)
    reads every relation, sequence and function of os / os_chain / os_clock from the catalogue. So os.principals and
    os.fn_actor() are reached there by themselves, but only for the platform's identities, not for the four logins.
    Hence T1.6.
- **How the snapshot spells uuid / boolean / the partial unique index:** NOT done by me. The snapshot texts are T2's
  list.

## Not done (by instruction)

No lock made. No whole battery, no `foundation:bench`. No commit.

## Bench time

Six runs, 4.4 min of wall time, of which about 52 s was waiting while T2 held the bench; about 3.5 min holding the
bench.

| Run | Seconds |
|---|---|
| red main | 33 |
| green main | 39 |
| red upgrade | 48 (14 s waiting) |
| green upgrade | 59 (24 s waiting) |
| red main, second run | 42 (7 s waiting) |
| green main, second run | 43 (7 s waiting) |

## The runs' output (summary lines, as printed)

### green-main-2.out
```
 ✓ principals/on-a-fresh-instance.test.ts > fresh makes an instance: INSTANCE_UP, listed 30106ms
 ✓ principals/on-a-fresh-instance.test.ts > chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4 523ms
 ✓ principals/on-a-fresh-instance.test.ts > the real chain is eight schema files and three function files: the set-up's chain up said CHAIN_GREEN applied=8 standing=8 functions=3 reference=0 0ms
 ✓ principals/on-a-fresh-instance.test.ts > T1.1 at first: exactly the five rows of SPEC §4, value for value — the CEO's, a human with no login and no sign-in, and the services os_engine, os_executor, os_intake and os_reader, none
 ✓ principals/on-a-fresh-instance.test.ts > T1.2 the table's rules, as the owner, each alone and leaving nothing: a kind outside the four; a service without a login; a service with a sign-in; a human with a login; an agent row and
 ✓ principals/on-a-fresh-instance.test.ts > T1.3 the door answers the caller: as each of os_engine, os_executor and os_intake, on its own session, select os.fn_actor() is that login's key of SPEC §4 — three different answers; os_r
 ✓ principals/on-a-fresh-instance.test.ts > T1.4 nothing a session says makes it someone else: the owner binds a made-up sign-in to the CEO's row; then as each of os_engine, os_executor and os_intake — request.jwt.claims set to a 
 ✓ principals/on-a-fresh-instance.test.ts > T1.5 no login reads or writes the table: SELECT, INSERT, UPDATE, DELETE and TRUNCATE on os.principals are each 42501 for each of the four logins — at the table for the three that may use
 ✓ principals/on-a-fresh-instance.test.ts > T1.6 no login holds anything on any table of os: every ordinary table of os, read from the catalogue and none by name — the count said in the message — and for each of the four logins ha
 ✓ principals/on-a-fresh-instance.test.ts > T1.7 the rows after a clean build are the committed text: rows prints expected/real.clean.rows.txt byte for byte, exit 0 — three rows of os.liveness, five of os.principals, the clock's v
 ✓ principals/on-a-fresh-instance.test.ts > T1.9 the comparison can go red, three ways, apart: on the clean instance, as the owner, each planted and undone in turn — one seeded row removed (the read login's): that one line only ex
 ✓ principals/on-a-fresh-instance.test.ts > T1.10 a second run keeps the rows: chain up → CHAIN_GREEN applied=0 standing=8 functions=3 reference=0; the five rows are as they stood, key for key, to the transaction that wrote each; 
 ✓ principals/on-a-fresh-instance.test.ts > T1.10 seeded once: the owner removes the CEO's row; chain up → CHAIN_GREEN applied=0 standing=8 functions=3 reference=0 and does not put it back — four rows stand, and the comparison wit
 ✓ principals/on-a-fresh-instance.test.ts > what the cases set up, they took back: the five rows of SPEC §4 stand value for value, and the rows compare equal to expected/real.clean.rows.txt 118ms
 ✓ principals/on-a-fresh-instance.test.ts > down → INSTANCE_DOWN 1816ms
 Test Files  1 passed (1)
      Tests  15 passed (15)
   Duration  35.18s (transform 130ms, setup 0ms, collect 184ms, tests 34.88s, environment 0ms, prepare 34ms)
```

### green-upgrade.out
```
 ✓ principals/upgraded.test.ts > fresh makes an instance: INSTANCE_UP, listed 30465ms
 ✓ principals/upgraded.test.ts > T1.8 the anchor's chain: chain up --root <the seven schema files the anchor holds, the two function files that are not this piece's> → CHAIN_GREEN applied=7 standing=7 functions=2 reference=0; logi
 ✓ principals/upgraded.test.ts > T1.8 the rows the upgrade is owed with: foundation/tests/upgrade/real/rows.sql given by the platform's superuser, as the bench command gives it; rows taken — before — exit 0, and different from the
 ✓ principals/upgraded.test.ts > T1.8 the upgrade: chain up of the repository's db → CHAIN_GREEN applied=1 standing=8 functions=3 reference=0; rows --kept on before → ROWS_KEPT rows=4 sequences=0; rows — after — is expected/real.u
 ✓ principals/upgraded.test.ts > down → INSTANCE_DOWN 1563ms
 Test Files  1 passed (1)
      Tests  5 passed (5)
   Duration  33.77s (transform 96ms, setup 0ms, collect 134ms, tests 33.44s, environment 0ms, prepare 32ms)
```

### red-main-2.out
```
 ✓ principals/on-a-fresh-instance.test.ts > fresh makes an instance: INSTANCE_UP, listed 31303ms
 ✓ principals/on-a-fresh-instance.test.ts > chain up (the real chain, no --root) → CHAIN_GREEN, everything it applied standing; logins → LOGINS_SET logins=4 484ms
 × principals/on-a-fresh-instance.test.ts > the real chain is eight schema files and three function files: the set-up's chain up said CHAIN_GREEN applied=8 standing=8 functions=3 reference=0 4ms
 × principals/on-a-fresh-instance.test.ts > T1.1 at first: exactly the five rows of SPEC §4, value for value — the CEO's, a human with no login and no sign-in, and the services os_engine, os_executor, os_intake and os_reader, none
 × principals/on-a-fresh-instance.test.ts > T1.2 the table's rules, as the owner, each alone and leaving nothing: a kind outside the four; a service without a login; a service with a sign-in; a human with a login; an agent row and
 × principals/on-a-fresh-instance.test.ts > T1.3 the door answers the caller: as each of os_engine, os_executor and os_intake, on its own session, select os.fn_actor() is that login's key of SPEC §4 — three different answers; os_r
 × principals/on-a-fresh-instance.test.ts > T1.4 nothing a session says makes it someone else: the owner binds a made-up sign-in to the CEO's row; then as each of os_engine, os_executor and os_intake — request.jwt.claims set to a 
 × principals/on-a-fresh-instance.test.ts > T1.5 no login reads or writes the table: SELECT, INSERT, UPDATE, DELETE and TRUNCATE on os.principals are each 42501 for each of the four logins — at the table for the three that may use
 × principals/on-a-fresh-instance.test.ts > T1.6 no login holds anything on any table of os: every ordinary table of os, read from the catalogue and none by name — the count said in the message — and for each of the four logins ha
 × principals/on-a-fresh-instance.test.ts > T1.7 the rows after a clean build are the committed text: rows prints expected/real.clean.rows.txt byte for byte, exit 0 — three rows of os.liveness, five of os.principals, the clock's v
 × principals/on-a-fresh-instance.test.ts > T1.9 the comparison can go red, three ways, apart: on the clean instance, as the owner, each planted and undone in turn — one seeded row removed (the read login's): that one line only ex
 × principals/on-a-fresh-instance.test.ts > T1.10 a second run keeps the rows: chain up → CHAIN_GREEN applied=0 standing=8 functions=3 reference=0; the five rows are as they stood, key for key, to the transaction that wrote each; 
 × principals/on-a-fresh-instance.test.ts > T1.10 seeded once: the owner removes the CEO's row; chain up → CHAIN_GREEN applied=0 standing=8 functions=3 reference=0 and does not put it back — four rows stand, and the comparison wit
 × principals/on-a-fresh-instance.test.ts > what the cases set up, they took back: the five rows of SPEC §4 stand value for value, and the rows compare equal to expected/real.clean.rows.txt 6ms
 ✓ principals/on-a-fresh-instance.test.ts > down → INSTANCE_DOWN 1558ms
⎯⎯⎯⎯⎯⎯ Failed Tests 12 ⎯⎯⎯⎯⎯⎯⎯
 ❯ principals/on-a-fresh-instance.test.ts:67:33
 ❯ principals/on-a-fresh-instance.test.ts:37:11
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ principalsOn principals/fixtures/the-principals.ts:47:20
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/at-first.ts:19:18
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ principalsOn principals/fixtures/the-principals.ts:47:20
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/the-tables-rules.ts:53:20
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ valueOf chain/fixtures/looking.ts:7:18
 ❯ asLogin roles/fixtures/tcp-logins.ts:46:12
 ❯ principals/cases/the-door-answers-the-caller.ts:55:22
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ liveness/fixtures/the-table.ts:56:45
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/nothing-makes-it-someone-else.ts:100:5
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ principalsOn principals/fixtures/the-principals.ts:47:20
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/no-login-reaches-the-table.ts:40:20
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ liveness/fixtures/the-table.ts:56:45
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/no-login-holds-a-table-of-os.ts:59:7
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ expectRowsPrinted upgrade/fixtures/the-rows.ts:35:56
 ❯ principals/cases/the-rows-after-a-clean-build.ts:20:5
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ principals/cases/the-comparison-goes-red.ts:25:89
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ principalsOn principals/fixtures/the-principals.ts:47:20
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/the-chain-again.ts:26:20
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ valueOf chain/fixtures/looking.ts:7:18
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/cases/the-chain-again.ts:43:18
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 ❯ ../../node_modules/.pnpm/pg@8.22.0/node_modules/pg/lib/client.js:652:17
 ❯ principalsOn principals/fixtures/the-principals.ts:47:20
 ❯ connected chain/fixtures/throwaway-database.ts:39:12
 ❯ principals/on-a-fresh-instance.test.ts:81:22
 ❯ principals/on-a-fresh-instance.test.ts:37:5
 Test Files  1 failed (1)
      Tests  12 failed | 3 passed (15)
   Duration  34.13s (transform 125ms, setup 0ms, collect 175ms, tests 33.85s, environment 0ms, prepare 30ms)
```

### red-upgrade.out
```
 ❯ principals/upgraded.test.ts (5 tests | 2 failed) 32979ms
   ✓ fresh makes an instance: INSTANCE_UP, listed  30388ms
   ✓ T1.8 the anchor's chain: chain up --root <the seven schema files the anchor holds, the two function files that are not this piece's> → CHAIN_GREEN applied=7 standing=7 functions=2 reference=0; logins → LOGINS_SET logins=4  49
   ✓ T1.8 the rows the upgrade is owed with: foundation/tests/upgrade/real/rows.sql given by the platform's superuser, as the bench command gives it; rows taken — before — exit 0, and different from the rows taken before the givin
   × T1.8 the upgrade: chain up of the repository's db → CHAIN_GREEN applied=1 standing=8 functions=3 reference=0; rows --kept on before → ROWS_KEPT rows=4 sequences=0; rows — after — is expected/real.upgraded.rows.txt byte for by
   × down → INSTANCE_DOWN 0ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 ❯ expectTheChainSaid principals/fixtures/the-runs.ts:17:87
 ❯ principals/upgraded.test.ts:69:5
 ❯ bench/fixtures/ordered-steps.ts:16:7
 ❯ bench/fixtures/ordered-steps.ts:14:43
 Test Files  1 failed (1)
      Tests  2 failed | 3 passed (5)
   Duration  33.23s (transform 100ms, setup 0ms, collect 138ms, tests 32.98s, environment 0ms, prepare 33ms)
```

### red-main-2.out — each failing case with its first error line
```
the real chain is eight schema files and | AssertionError: expected 'CHAIN_GREEN applied=7 standing=7 func…' to be 'CHAIN_GREEN applied=8 standing=8 func…' // Object.is equality
T1.1 at first: exactly the five rows of  | error: relation "os.principals" does not exist
T1.2 the table's rules, as the owner, ea | error: relation "os.principals" does not exist
T1.3 the door answers the caller: as eac | error: function os.fn_actor() does not exist
T1.4 nothing a session says makes it som | error: relation "os.principals" does not exist
T1.5 no login reads or writes the table: | error: relation "os.principals" does not exist
T1.6 no login holds anything on any tabl | error: relation "os.principals" does not exist
T1.7 the rows after a clean build are th | AssertionError: expected 'rows-format 1\nrow os.liveness {"id":…' to be 'rows-format 1\nrow os.liveness {"id":…' // Object.is equality
T1.9 the comparison can go red, three wa | AssertionError: before anything is planted: expected { onlyExpected: [ …(5) ], …(1) } to deeply equal { onlyExpected: [], …(1) }
T1.10 a second run keeps the rows: chain | error: relation "os.principals" does not exist
T1.10 seeded once: the owner removes the | error: relation "os.principals" does not exist
what the cases set up, they took back: t | error: relation "os.principals" does not exist
```

### red-upgrade.out — the decisive line
```
Expected: "CHAIN_GREEN applied=1 standing=8 functions=3 reference=0"
Received: "CHAIN_GREEN applied=0 standing=7 functions=2 reference=0"
```
