I wrote the T1 directory `foundation/tests/workers/` (to be locked as `piece-18`): 72 tests in five files, all green on the repository's own `db/`. All eight red trials failed exactly the expected cases at exactly the expected acts. The type check exits 0, the two chain files still have their stated hashes, and no instance stands.

I did not save this report as `/tmp/claude-1000/s/262415664973/scratchpad/T1-report.md`: my instructions forbid writing report files, so this message is the report.

## 1. Files created (23, all under `foundation/tests/workers/`)

| bytes | file |
|---|---|
| 3,792 | `who-works-on-a-fresh-instance.test.ts` |
| 5,010 | `the-agents-principal-on-a-fresh-instance.test.ts` |
| 3,761 | `the-menu-and-the-register-on-a-fresh-instance.test.ts` |
| 4,083 | `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` |
| 6,633 | `without-the-bench.test.ts` |
| 5,447 | `cases/the-departments.ts` |
| 4,877 | `cases/the-tools.ts` |
| 7,173 | `cases/the-seat-roles.ts` |
| 12,217 | `cases/the-grants.ts` |
| 7,606 | `cases/the-agents.ts` |
| 5,505 | `cases/what-a-part-will-point-at.ts` |
| 11,270 | `cases/the-agents-principal.ts` |
| 7,574 | `cases/no-session-is-answered-an-agents-row.ts` |
| 7,013 | `cases/the-job-types.ts` |
| 8,288 | `cases/the-books.ts` |
| 4,086 | `cases/what-a-job-will-point-at.ts` |
| 3,709 | `cases/what-a-book-needs.ts` |
| 8,440 | `cases/the-register.ts` |
| 7,778 | `cases/the-empty-columns-and-the-doubles.ts` |
| 19,076 | `cases/nobody-but-the-owner.ts` (the largest; under the 20,000 limit) |
| 11,257 | `cases/what-stays-open.ts` |
| 836 | `fixtures/the-root.ts` |
| 7,316 | `fixtures/the-workers.ts` |

- No file name holds a forbidden word.
- No file is at or over 20,000 bytes.
- Every import is either relative inside `foundation/tests/` or `@dxb-foundation/bench`.

## 2. T1 items: which test file and which cases hold each

Every case title begins with its item number. The four instance files below each start from their own fresh instance.

**`who-works-on-a-fresh-instance.test.ts`**
- **T1.1, departments (3 cases):**
  - a department accepted; its slug twice refused `23505 departments_slug_key`; two departments of one name accepted, said as the guard against a later unique on the name.
  - the slug's forms (`23514 departments_slug_check`).
  - the name's forms (`23514 departments_name_check`); a space inside accepted.
- **T1.2, tools (3 cases):**
  - a door's tool and a machine tool accepted; one slug twice `23505 tools_slug_key`.
  - the slug's forms (`23514 tools_slug_check`): hyphen, capital, underscore first, last or doubled, digit first, space, empty.
  - the reach: another word, a capital, an empty word (`23514 tools_reach_check`); none (`23502` at `tools.reach`).
- **T1.3, seat roles (4 cases):**
  - both walls accepted; one slug twice `23505 seat_roles_slug_key`.
  - the wall's words (`23514 seat_roles_wall_check`, or `23502` when null).
  - what a role does (`23514 seat_roles_does_check`); a line end inside accepted.
  - the slug's forms and the name's forms.
- **T1.4, grants (5 cases):**
  - what may be given (three grants accepted); one grant twice `23505 seat_role_tools_pkey`.
  - an unwalled role given a machine tool, refused three ways, each with a machine tool of its own:
    - written truly: `23514 seat_role_tools_wall_check`
    - the tool's reach written `door`: `23503 seat_role_tools_tool_fkey`
    - the role's wall written `walled`: `23503 seat_role_tools_seat_role_fkey`
  - under a standing grant, one side changed alone, all refused: the role's wall (also for a role holding only a door's tool), the tool's reach (both directions), the tool removed, the role removed. As an instrument, a role holding nothing turned unwalled and an ungranted machine tool turned `door` are each accepted alone.
  - one statement that moves the grant rows: accepted where the role holds only door tools (touching 2 rows); refused at `seat_role_tools_wall_check` where it holds a machine tool. The role, the tools and the grant rows are read back.
  - a role or tool no row holds; each of the four columns empty (`23502` at that column).
- **T1.5, agents (3 cases):**
  - each status accepted; another word, a capital, empty refused (`agents_status_check`); none (`23502`).
  - no seat role or department (`23502`); ones no row holds (`agents_seat_role_id_fkey`, `agents_home_department_id_fkey`); an agent's seat role or home department removed, refused at the same two keys.
  - slug and name forms; one slug twice; two agents of one name, seat role and department accepted (the guard).
- **T1.6, the key a part will use (2 cases):**
  - why the probe has its own key: with the pair's key alone, a seat role no row holds with no agent is accepted, because MATCH SIMPLE skips the pair's key when the agent is empty.
  - the whole probe `os.t1_6_parts`:
    - own seat role taken; another seat role `23503 t1_6_parts_fkey`
    - no agent taken; a seat role no row holds `23503 t1_6_parts_seat_role_fkey`
    - the named agent's seat role changed `23503 t1_6_parts_fkey`
    - the table is shown not to stand after.
- **Extra (2 cases):** NOT NULL columns no other case tries, and `*_pkey` twice, for 0012's tables.

**`the-agents-principal-on-a-fresh-instance.test.ts`** (set-up as piece 16: chain, platform read, API serving `os`, logins, `ceo` → `CEO_BOUND`)
- **T1.7 (6 cases):**
  - the five seeded rows, read whole by their own ids with `agent_id` null; the CEO's bound sign-in is shown as `<bound>`.
  - an agent's principal accepted. Refused, each try for an agent of its own: with no agent, a login or a sign-in (`principals_stands_for_check`); an agent no row holds (`principals_agent_id_fkey`); a second principal for one agent (`principals_agent_id_key`). Agents with no principal can stand.
  - a service and a human given an agent, at making and afterwards, including all five seeded rows (the CEO's among them): each `principals_stands_for_check`.
  - someone outside, with and without an agent: `principals_stands_for_check`. An agent a principal names cannot be removed: `principals_agent_id_fkey`. An agent's principal flagged CEO, at making or afterwards: `principals_ceo_check`.
  - no session is answered an agent's row (commits its rows, removes them by id in `finally`, principal first):
    - asked before the rows are written and again while they stand
    - os_engine, os_executor and os_intake: each its own seeded row
    - os_reader: `42501 permission denied for schema os`
    - the installer: `42501 permission denied for function fn_actor`, and `null` under `set local role os_owner`
    - over HTTP: his token `200 true` at `rpc/fn_is_ceo`, a second account `200 false`.
  - closing case: the five rows by id as they stood, and nothing under the committing case's keys.

**`the-menu-and-the-register-on-a-fresh-instance.test.ts`**
- **T1.8, job types (3 cases):**
  - a type with both names accepted; two types under one owner, and two types of one name, accepted (each said as its guard).
  - the owner: null (`23502`), one no row holds (`job_types_owner_seat_role_id_fkey`); the slug twice and its forms; an owning seat role removed, refused.
  - each name, English and Turkish: empty or padded (`job_types_name_en_check`, `job_types_name_tr_check`) or absent (`23502`).
- **T1.9, books (3 cases + 1 probe):**
  - versions:
    - v1 and v2 accepted
    - v1 twice for a type `books_job_type_version_key`; the same number for another type accepted
    - versions 0 and −1 `books_version_check`
    - one path twice, under one type and under two `books_path_key`
    - a type with a book removed `books_job_type_id_fkey`
  - the hash's forms (`books_hash_check`; `23502` when null).
  - the path's forms: 16 refused at `books_path_check`; 9 accepted, including `...`, a `...` segment and a backslash.
  - probe `os.t1_9_jobs`, in `what-a-job-will-point-at.ts`:
    - its own book taken; another type's book `23503 t1_9_jobs_fkey`
    - no book taken; a type no row holds `t1_9_jobs_job_type_fkey`
    - a pinned book's type changed `t1_9_jobs_fkey`
    - the table is shown not to stand after.
- **T1.10 (1 case):** two needs accepted; twice `book_tools_pkey`; a book or tool no row holds (`book_tools_book_id_fkey`, `book_tools_tool_id_fkey`); nulls; the named tool removed, and the naming book removed, each refused.
- **T1.11, the register (3 cases):**
  - makers: one accepted; slug forms; slug twice; null slug.
  - models:
    - names with a dot, a capital, a colon and a slash accepted
    - empty, a space or tab inside, a space first, a line end last refused at `models_ref_check`
    - one name twice under a maker `models_maker_ref_key`; under another maker accepted
    - a maker no row holds, and a maker with models removed: `models_maker_id_fkey`.
  - status and tier:
    - all four statuses accepted; `stub`, `Active` refused (`models_status_check`); null status `23502`
    - `models_active_check`: active with no tier at making, an active model's tier emptied, a model with no tier turned active
    - `models_tier_check`: tier 0 and −1
    - tiers 1 and 2147483647 accepted; 2147483648 refused `22003 -`.
- **Extra (2 cases):** NOT NULL columns and `*_pkey` twice for 0013's tables.

**`the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts`**
- **Chain count (1 case):** the set-up said `CHAIN_GREEN applied=13 standing=13 functions=4 reference=3`.
- **T1.12 (6 cases):** the bounded reading; no direct privilege; who may SELECT; real sessions refused `42501`; `os.principals` holds what it held; and the planted-privilege red apart, taken back in `finally`.
- **T1.14 (8 cases, each titled OPEN with its door):**
  - stage 2's lifecycle door:
    - an agent nothing names moved to another seat role
    - an agent's status from archived to active.
  - piece 19's one mechanism (and stage 3's library): a book version's path and hash changed after writing.
  - stage 3's library:
    - a need added to a standing version
    - an unpinned version removed.
  - stage 2's policy doors: a model's tier and status changed by the owner.
  - piece 19's one mechanism: a principal's agent re-pointed, and an agent's principal turned into a human's.
  - the runner of pieces 32 and 39 plus stage 3's library: a machine tool turned `door` together with its grants, then given to an unwalled role.

**`without-the-bench.test.ts` (4 cases)**
- 0012 and 0013 follow 0011 and are named by the chain's rule.
- Each opens with `set local role os_owner;` and has no grant, revoke, insert, function, procedure, policy, security, trigger, index or `created_at` once comments and string literals are removed.
- What each makes in `os`: exactly the five tables each, `os.principals` altered by 0012 alone, no other kind of object, and no fixture-chain name.
- No `on delete`, `on update` or `deferrable` in either file, and no `db/reference` file for any of the ten tables.

## 3. Final green runs

| file | result | duration |
|---|---|---|
| `who-works-on-a-fresh-instance.test.ts` | 1 file passed; 25 passed (25) | 33.37s |
| `the-agents-principal-on-a-fresh-instance.test.ts` | 1 file passed; 9 passed (9) | 36.26s |
| `the-menu-and-the-register-on-a-fresh-instance.test.ts` | 1 file passed; 16 passed (16) | 33.47s |
| `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | 1 file passed; 18 passed (18) | 35.20s |
| `without-the-bench.test.ts` | 1 file passed; 4 passed (4) | 138ms |

`pnpm foundation:typecheck` exits 0.

## 4. The eight red trials

Each copy of `db/` sits under `/tmp/claude-1000/s/262415664973/scratchpad/t1-red/<letter>/` and differs from `db/` only by its one change (checked with `diff -r`). The one line in `fixtures/the-root.ts` was pointed at the copy and restored on exit each time (its sha256 is `986cc2bb…` after every run).

| trial | test file | result | failing case: act, expected → received |
|---|---|---|---|
| (a) wall check removed | who-works | 2 failed / 23 passed | T1.4 "three ways": `written truly: unwalled, machine: 23514 seat_role_tools_wall_check` → `accepted`. T1.4 "one statement": `…machine's tool turned unwalled with its grant rows…: 23514 seat_role_tools_wall_check` → `accepted, but touched 2 rows` |
| (b) seat-role key on `(id)` alone | who-works | 2 failed / 23 passed | "three ways": `the third tool, the role's wall written walled: 23503 seat_role_tools_seat_role_fkey` → `accepted`. "under a standing grant": both roles turned unwalled alone, `23503 seat_role_tools_seat_role_fkey` → `accepted` |
| (c) `principals_agent_id_key` removed | agent's principal | 1 failed / 8 passed | `a second principal for the first agent: 23505 principals_agent_id_key` → `accepted` |
| (d) agent branch without its login and sign-in clause | agent's principal | 1 failed / 8 passed | `…with a login…` and `…with a sign-in…`: `23514 principals_stands_for_check` → `accepted` |
| (e) `books_path_key` removed | menu | 1 failed / 15 passed | both "one path twice" acts: `23505 books_path_key` → `accepted` |
| (f) `models_active_check` removed | menu | 1 failed / 15 passed | at making, tier emptied, turned active: `23514 models_active_check` → `accepted` (all three) |
| (g) tool slug weakened to `^[a-z][a-z0-9_]*$` | who-works | 1 failed / 24 passed | `an underscore at its end` and `two underscores in a row`: `23514 tools_slug_check` → `accepted` |
| (h) dot-segment half of `books_path_check` removed | menu | 1 failed / 15 passed | the 8 dot-segment forms: `23514 books_path_check` → `accepted` |

My first run of (a) also showed a weakness in my own case: once the first try was wrongly accepted, the other two hit `23505 seat_role_tools_pkey` instead of their own keys. I gave each try a tool of its own, and each T1.7 try an agent of its own; the table above is from after those fixes. Trials (c) and (d) were re-run on the final code, after the T1.7 closing case was added.

## 5. How T1.12 tells the tables made by 0012–0013

- The runner writes a schema file's ledger row first, then runs the file's text, in one transaction.
- So a table's `pg_depend` row on its schema (class `pg_class`, `objsubid = 0`, ref `pg_namespace`, type `n`) carries the same `xmin` as its file's ledger row.
- A table counts as made by this piece when that `xmin` equals, by xid equality, the `xmin` of a ledger row of kind `schema` whose file number is `> '0011'` and `<= '0013'` (collate "C").
- The ten names appear only in the assertions, never in the selection.
- Shown in the case:
  - `os.principals`, which 0012 altered, is still read as 0008's.
  - a rolled-back added column plus a grant leaves an older table read as older.
  - inside a rolled-back transaction, a ledger row `0014-…` plus a new table: the bounded reading still finds exactly the ten, while the same reading without the upper bound also finds `t1_12_later`.
- Privileges are read from `pg_class.relacl` through `aclexplode`, plus `has_*_privilege` for what is effective.

## 6. Where the contract, the SQL and the trial disagree, or a sentence could not be made a case

1. **"Every refusal names its constraint or index" cannot hold everywhere.**
   - On PostgreSQL 17 a NOT NULL refusal names only the column, so it is written `23502 column <table>.<column>` (piece 17's form).
   - A tier of 2147483648 is refused `22003` before any constraint is checked; the server names neither a constraint nor a column, so it is written `22003 -`.
2. **T1.7 over HTTP.** The only door a signed-in client may call is `rpc/fn_is_ceo`; `os.fn_actor()` is refused to `authenticated`.
   - "His own row" is seen as `200 true`.
   - "Nobody" is seen as `200 false`, which over HTTP cannot be told apart from "a principal who is not the CEO".
   - What `fn_actor` itself answers is read on the logins' own sessions and the installer's.
3. **T1.14 door names.**
   - The tool-reach case is closed by none of the four doors the brief lists. §7 gives it to the runner (pieces 32 and 39) and decision 11 gives a tool's row to stage 3's register, so the case names both.
   - For a model's tier and status, §7 does not say which door; I named stage 2's policy doors. Decisions 6 and 19 also name "the model door (piece 37)", so you may want to settle the name.
4. **Trial probe A5** had only the pair's key. The contract's T1.6 asks for the probe's own key onto `seat_roles`, so I followed the contract and added the "why" case.
5. **Trial G4–G6** tried the three refusals on one (role, tool) pair, so they were not independent of each other (see §4); my case separates them.
6. **"Names no grant"** without the bench: 0012's own `comment on table os.seat_role_tools` literal contains "a row is the grant". The check blanks string literals, and an instrument shows the five `comment on table` statements and the five `create table`s still stand afterwards.
7. **"os.principals holds what it held"** cannot show "before" on a fresh full chain. It is stated as piece 15 states it:
   - owner `os_owner`
   - ACL: the 8 privileges, held by `os_owner` and granted by `os_owner`
   - no column grant, `agent_id` included
   - nothing effective for the nine roles; everything for `os_owner`.
   The before/after comparison is T3's.
8. **Trial P13** expected `null` for the installer itself and recorded the 42501 refusal as "DIFFERS". The contract adopts the refusal, and so does the case.

## 7. Fixtures used

**Imported from other directories** (all under `foundation/tests/`):
- `shape/fixtures/the-owners-acts.ts`
- `roles/fixtures/the-run.ts`, `bench-command.ts`, `catalogue.ts`
- `bench/fixtures/ordered-steps.ts`, `real-bench.ts`, `the-ceo-step.ts`
- `chain/fixtures/command.ts`, `looking.ts`, `throwaway-database.ts`
- `liveness/fixtures/the-callers.ts`, `the-table.ts`
- `separation/fixtures/attempts-forms.ts`, `text-check.ts`
- `identity/fixtures/the-platform.ts`

**Written my own instead:**
- `workers/fixtures/the-workers.ts`:
  - The shape's `inserted` only knows piece 17's twelve tables and throws for any other.
  - The principals' fixture holds the five rows without `agent_id`, which is the 11-file form that T2 moves.
  - So the ten tables' rows, the five seeded keys and rows, and the door's question are written there by hand.
- `workers/fixtures/the-root.ts`: the directory's own root line, so red trials can point it at a copy.

**One thing about the lock you'll need to act on:** my imports close these directories at their own level: `bench`, `chain`, `identity`, `liveness`, `roles`, `separation`, `shape` and `snapshot` (each one's `fixtures/`). `snapshot/fixtures/` is closed because it is reached through `text-check.ts` → `snapshot/fixtures/the-check.ts`, and it holds `the-chains.ts`, which spells `standing=11`, `applied=11` and `REAL_SCHEMA_FILES` and which T2 moves. So `piece-18`'s lock must be made after T2's edits, as §6.2 already orders; piece 17's lock is coupled to that file the same way.

## 8. Anything needed and not got

Nothing.

## 9. Repository and instance status

```
$ git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation
?? db/schema/0012-who-works.sql
?? db/schema/0013-the-menu-and-the-register.sql
?? foundation/tests/workers/
$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status
INSTANCE_ABSENT
```

The chain files are unchanged: `56576b77…6ff064a9` and `4ee0a9ad…0a02fe8e`.

result: T1 for piece 18 written in `/home/dxb/DxB Global OS/foundation/tests/workers/` — 72 cases in 5 files, all green on db/; the 8 red trials each failed only their expected cases; type check 0; no instance left.
