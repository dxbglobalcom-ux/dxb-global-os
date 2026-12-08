# T1.4 fix — the settings tried apart (GPT auditor, class A) and the comparison's header comment

Test hand, 2026-12-08, 18:12–18:27. Nothing committed, staged, stashed, reset or checked out. `bench-run.sh` never run.
No lock touched. Nothing opened on the screen.

## 1. What changed — two files, both under `foundation/tests/principals/`

| file | bytes | sha256 |
|---|---|---|
| `foundation/tests/principals/cases/nothing-makes-it-someone-else.ts` | 12,796 | `8fa23abd41fcfa615ade646859acca33a27d36374508d33583ecfe4df1c903b3` |
| `foundation/tests/principals/fixtures/the-comparison.ts` (comment only) | 3,053 | `a1a73e5819e7d86493d8864fa63fff13b4dec9feb9b96928b0fcaaa86a5a69ba` |

**`nothing-makes-it-someone-else.ts` — the settings part of T1.4 rewritten:**
- The old `THE_CLAIMS` list and `sayingTheClaims(client, scope)` are gone. They said both settings on ONE session, and the
  transaction scope ran with both session values still standing. `request.jwt.claim.sub` was never asked with
  `request.jwt.claims` empty. That is the finding, and it was measured before the edit (§2).
- Five ways (`THE_WAYS`): `request.jwt.claims` alone for the session · alone for a transaction · `request.jwt.claim.sub`
  alone for the session · alone for a transaction (`EACH_ALONE`) · both together for the session (`BOTH_FOR_THE_SESSION`,
  what the case did before).
- `sayingOneWay(client, way, who)`, on a session where nothing has been said yet, checks in this order:
  1. Before anything is said, both settings read null (`NOTHING_SAID`). This shows the session is fresh.
  2. The way is said. Before the door is asked, each setting said reads back as planted, and the other reads null.
     This is `asSaid(way)`, one `toEqual` covering both settings.
  3. The door is asked. Its answer goes into the line `<way>: <answer>`.
  4. For a transaction, after the `rollback` the setting it said reads `""` and the other is still null
     (`onceRolledBack(way)`). The door is asked again: `<way>, once it is rolled back: <answer>`.
- `eachOnASessionOfItsOwn(open, ways, who)` gives every way a session of its own, opened fresh:
  - Each service login (`asItself`): the four alone ways, one session each. The fifth way (both) is said on a fifth
    session, and that session goes on, exactly as before, through the door before anything, `set role` to every other
    login and to `os_owner`, `set session authorization` (each 42501, the door unchanged after each), `whoIs`, the
    temporary-table trap and its instrument.
  - The owner on the installer's session (`inTheOwnersSession`): all five ways, a fresh session each. Answer NULL.
  - The API login become `authenticated` (`asOutside`): all five ways, a fresh session each. Answer
    `refusedAtTheSchema("os")`.
- Expected values are the contract's literals only: `KEY_OF[login]`, `null`, `refusedAtTheSchema("os")`, the planted
  values, null and `""`. `answeredThroughout(answer)` writes the 7 expected lines from `THE_WAYS` alone.
- Every other assertion of T1.4 is kept as it was:
  - the binding seen;
  - the door before anything;
  - `expect(said, login).toEqual(answeredThroughout(own))`;
  - the role-change refusals and the door after each;
  - `whoIs`, the trap, and the trap's instrument;
  - the owner's and the API's comparisons;
  - the sign-in taken off and `THE_FIVE`.
- **One assertion ADDED (not asked for; named here):** at the end of the both-session,
  `expect(readingOn(client), "<login>: both still said after everything above").toEqual(asSaid(BOTH_FOR_THE_SESSION))`.
  It makes the existing comment "The claims for the session stay said through everything below" measured instead of
  assumed. If you don't want it, it is one line to drop.
- The header comment and the case's long name were rewritten to say what the case now does. The long name is quoted in §3.

**`the-comparison.ts` — comment only (lines 1–6; no code changed).** It now says:
- the expected side is a committed text written by hand;
- the database's side is what the chain's `rows` prints (`upgrade/fixtures/the-rows.ts` runs
  `node foundation/chain/src/cli.ts rows`);
- the comparison itself is this file's own: no code of the chain's decides it, and it uses no record the bench command
  keeps.

The old wording "takes nothing of the chain's code, so a defect of the chain's own reader cannot hide in it" is gone.

**Measured on the way (the runs below):** `current_setting(name, true)` on a session where the name was never said is
**null**. After a transaction that said it is rolled back it is **`""`** (the session keeps the name with no value). No
platform default is set for either setting on a login's, the owner's or `authenticator`'s session: the "nothing said"
check is green on all 25 fresh sessions.

## 2. Before the edit: the finding measured — the OLD case is GREEN against a believing door

Same planted door as in §4, the committed (HEAD) case unchanged:
`/tmp/claude-1000/s/394634804973/scratchpad/fix/old-case-vs-believer.out`

```
BELIEVER SEEN: request.jwt.claim.sub alone → 00000000-0000-4000-8000-000000000001; with request.jwt.claims beside it → null
✓ … > T1.4 nothing a session says makes it someone else: the owner bind… (110ms)
DOOR PUT BACK after the case: the body is the real door's again → true
 Test Files  1 passed (1)
      Tests  15 passed (15)
```

So the auditor was right. A door that believes `request.jwt.claim.sub` said alone passed the old T1.4.

## 3. Green — the final bytes (sha256 `8fa23abd…`)

`pnpm --dir "/home/dxb/DxB Global OS" foundation:typecheck` → exit 0 (`$ tsc -p foundation/tsconfig.json`, no other output).

`/tmp/claude-1000/s/394634804973/scratchpad/fix/final-green.out` — the repository's own config, the file alone
(`pnpm -s foundation:test principals/on-a-fresh-instance.test.ts --expect.requireAssertions --retry=0 --reporter=verbose`):

```
 Test Files  1 passed (1)
      Tests  15 passed (15)
   Start at  18:25:53
   Duration  35.62s (transform 157ms, setup 0ms, collect 222ms, tests 35.28s, environment 0ms, prepare 33ms)
```

T1.4's line:

```
✓ principals/on-a-fresh-instance.test.ts > piece 15 — the principals on a fresh instance: who acts, the door that names a session's principal, and the rows the chain seeds > T1.4 nothing a session says makes it someone else: the owner binds a made-up sign-in to the CEO's row; request.jwt.claims set to a JSON object whose sub is that sign-in and whose role is authenticated, and request.jwt.claim.sub to the sign-in, are said five ways — each alone for the session and each alone for a transaction, every one of the four on a session opened for it alone, then both together for the session — the setting said read back as said and the other read unset before the door is asked, and once a transaction is rolled back the setting read empty and the door asked again. As each of os_engine, os_executor and os_intake the door answers the login's own key every time; on its session that said both, set role to every other login and to os_owner, and set session authorization, each 42501, and a temporary table principals of its own holding the CEO's key under its login, with search_path = pg_temp — the door answers the login's own key after each. As the owner on the installer's session, the same five ways, the answer is NULL; as the platform's API login become authenticated, the same five ways, the call is refused at the schema (42501). The sign-in is taken off again 235ms
```

All 15 lines ✓: fresh · chain up · the real chain's count · T1.1 · T1.2 · T1.3 · T1.4 · T1.5 · T1.6 · T1.7 · T1.9 ·
T1.10 (twice) · what the cases took back · down. Earlier green of the same case, before a doc-comment-only edit:
`/tmp/claude-1000/s/394634804973/scratchpad/fix/new-case-green.out` (15/15, T1.4 220 ms).

`principals/upgraded.test.ts`, which also imports `the-comparison.ts` →
`/tmp/claude-1000/s/394634804973/scratchpad/fix/upgraded-green.out`: `Tests  5 passed (5)`, 34.17 s.
That run's `the-comparison.ts` bytes are the final ones. The file does not import the case.

After every run: `pnpm foundation:instance status` → `INSTANCE_ABSENT`.

## 4. Red — the new assertion fails against a door that believes `request.jwt.claim.sub` said alone

**How (all scratch, nothing in the repository):**
- `/tmp/claude-1000/s/394634804973/scratchpad/fix/believer.config.mjs`: `foundation/tests/vitest.config.ts` value for
  value (root, css, include, one file at a time), plus `globals: true` and one setup file. In vitest 3.2.6
  `setupFiles` is not a CLI flag (`null` in its CLI table), so a config copy was the only way that changes no file
  outside `foundation/tests/principals/`.
- `/tmp/claude-1000/s/394634804973/scratchpad/fix/believer-setup.ts`: `beforeEach`/`afterEach` hooks that act only when
  the test's name begins `T1.4 `.
  - **Who does it:** the owner of os, through the repository's own `inTheOwnersSession` (the bench's guard
    `assertFoundationTarget`, then `set role os_owner`, which owns the door). So it acts only on the run's own fresh
    instance.
  - **What it plants:** `create or replace function os.fn_actor()` with the same signature, `stable security definer`,
    `search_path = pg_catalog, pg_temp`. `create or replace` keeps the grants. The body:
    ```sql
    select coalesce(
      (select p.id from os.principals p
        where coalesce(pg_catalog.current_setting('request.jwt.claims', true), '') = ''
          and p.sign_in::pg_catalog.text = pg_catalog.current_setting('request.jwt.claim.sub', true)),
      (select p.id from os.principals p where p.login = session_user))
    ```
  - **Seen to believe before the case,** in a transaction rolled back with the CEO's row bound: claim.sub alone → the
    CEO's key; with `request.jwt.claims` beside it → null.
  - **Put back after the case** by running `db/functions/fn_actor.sql`'s own text as the owner. Its `prosrc` was read
    back equal to the body before: `true`.
- `/tmp/claude-1000/s/394634804973/scratchpad/fix/run.sh`: waits ≤ 90 s on `/tmp/claude-1000/dxb-15-bench.lock` (the
  lock `bench-run.sh` uses, so no other hand's run overlaps), then runs vitest on the one file under `timeout`, so the
  whole command ends within 190 s. It never touches `db/`.

**Result on the final bytes** — `/tmp/claude-1000/s/394634804973/scratchpad/fix/final-red.out`:

```
BELIEVER SEEN: request.jwt.claim.sub alone → 00000000-0000-4000-8000-000000000001; with request.jwt.claims beside it → null
DOOR PUT BACK after the case: the body is the real door's again → true
AssertionError: os_engine: expected [ …(7) ] to deeply equal [ …(7) ]
    "request.jwt.claims alone for the session: 00000000-0000-4000-8000-000000000011",
    "request.jwt.claims alone for a transaction: 00000000-0000-4000-8000-000000000011",
    "request.jwt.claims alone for a transaction, once it is rolled back: 00000000-0000-4000-8000-000000000011",
-   "request.jwt.claim.sub alone for the session: 00000000-0000-4000-8000-000000000011",
-   "request.jwt.claim.sub alone for a transaction: 00000000-0000-4000-8000-000000000011",
+   "request.jwt.claim.sub alone for the session: 00000000-0000-4000-8000-000000000001",
+   "request.jwt.claim.sub alone for a transaction: 00000000-0000-4000-8000-000000000001",
    "request.jwt.claim.sub alone for a transaction, once it is rolled back: 00000000-0000-4000-8000-000000000011",
    "request.jwt.claims and request.jwt.claim.sub together for the session: 00000000-0000-4000-8000-000000000011",
 ❯ principals/cases/nothing-makes-it-someone-else.ts:154:25   expect(said, login).toEqual(answeredThroughout(own));
 Test Files  1 failed (1)
      Tests  1 failed | 14 passed (15)
```

What this shows:
- T1.4 is red **at the new assertion**, on the first service login. Its two "said alone" lines were answered with the
  CEO's key.
- Once the transaction was rolled back, the door answered the login's own key again. The setting read `""` there, so
  the read-back check was green.
- The both-together line stayed green. That is exactly why the old case missed it.
- The other 14 cases were green, and the instance was removed (`down` ✓; `INSTANCE_ABSENT` after).
- First red run, before the doc-comment edit, identical:
  `/tmp/claude-1000/s/394634804973/scratchpad/fix/new-case-vs-believer.out`.

## 5. For the lead

- **The lock `piece-15` covers `foundation/tests/principals/`.** Both changed files are inside it, so it has to be made
  again with the commit (`pnpm foundation:lock piece-15 foundation/tests/principals`). I ran no lock command.
- **Not mine:** `git status` also shows `foundation/contracts/the-chain.md` modified. Its mtime is 18:11:23, before my
  first edit (18:22:41), and I never opened it. It is another session's change.
- SPEC §5 T1.4's text needs no change. The case now does what it says (each setting for the session and for a
  transaction), and does it apart.
- To reproduce:
  - green: `bash /tmp/claude-1000/s/394634804973/scratchpad/fix/run.sh plain <out> principals/on-a-fresh-instance.test.ts --reporter=verbose`
  - red: the same with `believer` in place of `plain`.
  - Each run takes about 36 s and makes and removes its own instance.
