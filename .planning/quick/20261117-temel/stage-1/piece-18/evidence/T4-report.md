# T4 hand report: piece 18, the build audit's findings as cases of `foundation/tests/workers/`

All twelve items are in place. Every test file of the directory was run after my last edit and is green: 114 cases. Items 4, 7 and 8 were shown red, and each went red for the right reason. I added three more red showings (items 6 and 9, and item 4's sweep verdict). The typecheck exits 0 and no bench instance is left standing. Nothing outside `foundation/tests/workers/` changed. I did not commit, stage or make a lock.

## 1. Files

**Created (bytes):**
- `cases/nobody-but-the-owner-over-every-login.ts` — 10,336
- `cases/what-stays-open-once-written.ts` — 7,759
- `fixtures/rows-a-case-commits.ts` — 4,753

**Edited (bytes):**

| File | Bytes |
|---|---|
| `a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts` | 11,288 |
| `the-agents-principal-on-a-fresh-instance.test.ts` | 5,274 |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | 9,520 |
| `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | 4,387 |
| `the-rows-that-stand-without-the-bench.test.ts` | 9,844 |
| `without-the-bench.test.ts` | 7,477 |
| `cases/no-session-is-answered-an-agents-row.ts` | 8,480 |
| `cases/nobody-but-the-owner.ts` | 19,602 |
| `cases/the-agents-principal.ts` | 11,265 |
| `cases/the-agents.ts` | 7,895 |
| `cases/the-departments.ts` | 5,700 |
| `cases/the-job-types.ts` | 7,284 |
| `cases/the-register.ts` | 8,701 |
| `cases/the-road-to-file-eleven.ts` | 5,279 |
| `cases/the-seat-roles.ts` | 7,446 |
| `cases/what-a-job-will-point-at.ts` | 6,317 |
| `cases/what-a-part-will-point-at.ts` | 6,213 |
| `cases/what-stays-open.ts` | 13,657 |
| `fixtures/the-rows-that-stand.ts` | 19,155 |
| `fixtures/the-workers.ts` | 8,023 |

Every file is under 20,000 bytes. No new name holds a forbidden word. No relative import leaves `foundation/tests/`. I did not edit `shape/fixtures/the-owners-acts.ts` or any file outside `workers/`.

## 2. Item by item

**Item 1 — A1.**
- **(a)** In `cases/what-stays-open-once-written.ts`: "T1.14 OPEN until piece 19's one mechanism, which holds a book's row whole — its job type, version, path and hash — fixed once written: on a job's table of the case's own, as piece 20's will hold it (cases/what-a-job-will-point-at.ts), made in the transaction and rolled back, a job pins version 1 of a type's book, which has versions 1, 2 and 3; version 1 is renumbered 9, a number no version of its type holds — accepted, touching its one row, read back with the new number; and version 3, which no job pins, is moved to another job type — accepted, touching its one row, read back under it; then the pin still standing, read back as it was written, and the pinned row the type's highest version — the one in force — above version 2; the table does not stand after".
  - The probe is item 2's whole table, through its exported `aJobsTable`.
  - **Beyond the brief:**
    - I added the move of an unpinned version to another type, because the closer names "its job type" and no case held it.
    - I added the "now the highest, the one in force" assertion, which is Astra's point.
  - The existing path-and-hash case in `cases/what-stays-open.ts` now names the same closer in the same words: "T1.14 OPEN until piece 19's one mechanism, which holds a book's row whole — its job type, version, path and hash — fixed once written: a signed version's path and its hash changed after the row is written — accepted, read back with the new path and the new hash". I dropped "and stage 3's library" from it.
- **(b)** In `cases/what-stays-open.ts`: "T1.14 OPEN until piece 24's contract, which names the keeper of a signed version's needs before its needs check reads them: a need is added to a version that stands, and a need is removed from one — a signed version that names a tool whose reach is the machine is given a door's tool as a second need: accepted, read back by its book and its tool; its first need then removed: accepted, touching its one row; read back, the version names the door's tool alone".
- **(c)** In `cases/what-stays-open.ts`: "T1.14 OPEN until stage 3's library (§7: a version is withdrawn by no row here — a newer one is signed): an unpinned version that names no need is removed — versions 1 and 2 of a type, version 1 naming a door's tool as a need and version 2 none: version 2 removed, accepted; version 1 alone stands, the type's highest again, read back; beside it, version 1 — unpinned too, but naming a need — is not removed (23503 book_tools_book_id_fkey): it stands with its need, read back". Its closer is unchanged, since the brief did not ask.

**Item 2 — Sol A2.** In `cases/what-a-job-will-point-at.ts`: "T1.9 the key a job will use — piece 20's table carries it whole, its type empty where a job is "unclear": two keys and the check book_id is null or job_type_id is not null; on a table of the case's own made so in its transaction and rolled back, each act its own: no type and no book taken; a type and no book taken — the pair's key skipped, the type held by its own key; a type with its own book taken; a type with another type's book refused at the pair's key (23503 t1_9_jobs_fkey); a type no row holds refused at the table's own key onto os.job_types (23503 t1_9_jobs_job_type_fkey); no type and a book — the hazard: on a second table of the case's own with the two keys alone it is TAKEN and read back, MATCH SIMPLE skipping the pair's key when the type is empty, so a job with no type would pin a book of any type; on the whole table refused at the check (23514 t1_9_jobs_book_needs_a_type_check); the type of a pinned book changed, refused (23503 t1_9_jobs_fkey); the rows and the books read back; neither table stands after".
- The hazard sits on a second table, `os.t1_9_bare_jobs`. One table could not be used for both: adding the check to a table that holds the hazard row would be refused at validation.
- **What I found in the T1.6 companion probe:** it lacked the two acts with an empty seat role. I added them to its whole-table case: "no seat role, with no agent and with the agent, refused at the column (23502 column t1_6_parts.seat_role_id) — a part's seat role is never empty, so the pair's key is never skipped while an agent is named". The part's seat role is `not null`, so the job's hazard has no counterpart there and no check is needed. Every other act of the list's kind was already present.

**Item 3 — Sol A3.** In `cases/what-stays-open-once-written.ts`, two cases. Each step is judged on the row it must leave, read back whole at once.
- "T1.14 OPEN until piece 19's one mechanism, which holds the identity a later record names fixed once written — an attempt names a model, which is known by its maker and the maker's own name for it (§2 decision 17): a model's maker changed after it is written, to another maker — accepted, touching its one row, read back under the other maker; then the maker's name for it changed, to another name — accepted, touching its one row, read back with the other name".
- "T1.14 OPEN until piece 19's one mechanism, which holds the identity a later record names fixed once written — a tool's slug is the name its handler is registered under and a seat calls it by (§2 decision 11): a door's tool, granted to a walled seat role and named as a need by a version of a book, has its slug changed after it is written — accepted, touching its one row, read back with the new slug; the grant and the need still standing, each read back naming the tool".

**Item 4 — #12.** In `cases/nobody-but-the-owner-over-every-login.ts`, run by the owner-alone test file, two cases:
- "T1.12 over every login: of every role of the cluster that can log in, and os_owner, each privilege on each of the ten and on each of their columns, effective as the server counts it — has_table_privilege for select, insert, update, delete, truncate, references, trigger and maintain, has_column_privilege for select, insert, update and references, by membership too, a superuser holding all — is held exactly by: os_owner and the superusers the catalogue marks, every privilege; the roles the committed separation text says read everything (each `power <role> reads-all by …` line), select; the roles it says write everything (each `power <role> writes-all by …` line), insert, update and delete — each on all ten and every column of them, and by no other role, of any privilege, on any".
- "T1.12 over every login, red apart: in a transaction rolled back, os_engine is given membership in os_owner with INHERIT — inside it the sweep finds os_engine holding every privilege on each of the ten and on each of their columns, beside what may be held and nothing else; rolled back, os_engine inherits nothing of os_owner and the sweep answers what may be held, as before".

The separation text does let the writers be named exactly. Its producer (`foundation/chain/src/separation/roles.ts`, `POWERS_OF_A_PREDEFINED_ROLE`) writes `writes-all` by the same rule as `reads-all`: a superuser, or a role that inherits `pg_write_all_data`.
- Today it names one writer, `supabase_admin` (by superuser).
- It names four readers: `postgres`, `supabase_etl_admin` and `supabase_read_only_user` (by `pg_read_all_data`), and `supabase_admin`.
- I took "the writes" as `pg_write_all_data`'s three: INSERT, UPDATE and DELETE on a table, and INSERT and UPDATE on a column.
- TRUNCATE, REFERENCES, TRIGGER and MAINTAIN are held to the owner and the superusers.
- 630 lines may be held: `os_owner` 240, `supabase_admin` 240, and the three other readers 50 each.

Two sentences for the lead to narrow in the contract:
- `has_table_privilege` does not count a membership with SET and no INHERIT. `postgres`, the installer, may `set role os_owner` (separation text: `becomes postgres os_owner`; `member os_owner has postgres admin f inherit f set t`) and then holds everything. Who may become the owner is held by the separation text's lock, not by this sweep.
- MAINTAIN through `pg_maintain` is named by no power line. No role holds it today; a future member that can log in would turn the sweep red.

**Item 5.**
- **#14** — the model case in `cases/what-stays-open.ts`: "T1.14 OPEN until stage 2's policy doors (the register is his policy, §2 G): a model's tier and status are changed by the owner — an active model of tier 20 given tier 10, then turned retired, then testing with its tier emptied: each step accepted, touching its one row, and read back whole at once — active of tier 10, retired of tier 10, testing with no tier — so that a step that changed nothing is seen at that step; read back so at the end". It uses a new helper, `changed()`, in `fixtures/the-workers.ts`.
- **#15** — the header now says a case named OPEN is turned by the piece that closes it: into a refusal where the change must not be made, or into that door's own act where the change is rightful ("an agent suspended, archived or brought back by the lifecycle, decision 7; a model's tier and status set by his policy"), "so not every OPEN case becomes a refusal".

**Item 6 — #17.** In `cases/no-session-is-answered-an-agents-row.ts`, with the new `fixtures/rows-a-case-commits.ts`:
- `committedWhole` judges every act before the commit. If any act answers otherwise, it rolls the whole set-up back and says "rolled back whole: an act did not answer as expected, nothing committed".
- `removedByKey` removes by id, each removal in its own savepoint, and says `touched <n>` or `refused <code> <constraint>`. A row never written gives `touched 0` and throws nothing.
- **How the assertions after the `finally` are not skipped:** the inner `try` keeps its first failure in a `catch`, the `finally` removes, and then both closing assertions (the removals' counts, and "nothing stands under the case's keys") run as `expect.soft`, so each is reported beside the other. Only then is the kept failure thrown.
- The title now says: "…committed under keys of the case's own — the set-up judged before its commit, committed only whole — and removed by key in a finally, the principal first … the four rows are then removed, each removal saying it touched its one, and nothing stands under the case's keys — both judged after the finally whatever failed before it".

**Item 7 — #18.**
- `fixtures/the-rows-that-stand.ts`: `rowsWithoutHim` now masks the bound value in every row and every column, refuses a bound value that is not a uuid, and always says `<another sign-in>` for a CEO sign-in other than the bound one. The new `withNoSignIn` masks every uuid-shaped value in a text where the bound value is not known.
- `cases/the-agents-principal.ts:27-28` now uses `rowsWithoutHim`.
- The test file's set-up step (line 66) asks the `CEO_BOUND` line as a boolean, with a message that holds no value.
- **Beyond the brief:** the road's own CEO step (`cases/the-road-to-file-eleven.ts:57`) masked only `sign_in=<36 chars>`. I widened it to `withNoSignIn`.

**Item 8 — #19.** In `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`: "T3 the rewritten rule holds for the rows that stood: six agents made by the case — a department, a walled seat role and the six agents in it, under keys of the case's own — and each of the six rows that stood before the delivery, the CEO's, the four logins' and the second human's, given an agent of its own, no other try's, is refused at the rule, each (23514 principals_stands_for_check): a try wrongly taken leaves the other five judged at the rule, not at the agent's unique key; every constraint asked; in a transaction rolled back, the six then read by their keys, each with no agent, and the six agents read back".

**Item 9 — #20.**
- `THE_BYTES_AT_FILE_ELEVEN` in `fixtures/the-rows-that-stand.ts` holds today's SHA-256 of each file:

  | File | SHA-256 |
  |---|---|
  | `broadcast.sql` | `d1239101…` |
  | `fn_actor.sql` | `e771849c…` |
  | `fn_is_ceo.sql` | `5c29c450…` |
  | `liveness_beat.sql` | `e8e57949…` |
  | `channel_kinds.json` | `569a3d3c…` |
  | `platforms.json` | `85a21a4a…` |
  | `relationship_kinds.json` | `cebebde0…` |

- The case, in `the-rows-that-stand-without-the-bench.test.ts`: "T3 the root's four function files and three vocabulary files are the bytes that stood at file 11: each, by name, hashed SHA-256 and equal to its literal (fixtures/the-rows-that-stand.ts) — red by name when one is not, the root then no longer the chain as it stood at file 11, and the piece that changes such a file gives this root the earlier bytes as a fixture; the literals name exactly those seven files of the root. The eleven schema files need no literal: the ledger lines of the text at file 11 carry their hashes — each schema file of the root hashes to the hash its ledger line carries".
- "The schema files need none" is held as an assertion as well as said: I measured that all eleven SHA-256 values equal their file-11 ledger lines.
- I could not check "nothing has changed them since" against git, which is forbidden. It is corroborated, though: twin one's `SNAPSHOT_EQUAL lines=1018` at file 11 passes on a root built from today's bytes.

**Item 10 — #21.** In `a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts`: "T3 red twin one, its SQLSTATE apart: the chain's line carries the server's message and no code, so the twin's own 0012 is said again by the owner on the same instance, in a transaction rolled back — its statements before the rewritten rule taken whole, then its own alter table os.principals add constraint principals_stands_for_check refused 23514 at principals_stands_for_check, the constraint the delivery's FAILED line names; nothing of it stays: none of the ten tables stands after, where os.principals does". The server answered `23514` at that constraint.

**Item 11 — #26.** A slug beginning with a digit is accepted and read back in each ordinary slug case:
- `the-departments.ts`: `1-t1-2-studio`
- `the-seat-roles.ts`: `1-t3-4-web`
- `the-agents.ts`: `1-t5-3-web`
- `the-job-types.ts`: `1-t8-2-site`
- `the-register.ts` (makers): `1-t11-1-maker`

Each title gains "(a) slug that begins with a digit accepted — read back (a tool's slug may not begin so; a …'s may)".

**Item 12 — #13.**
- The limit sentence fits in the reading's comment in `cases/nobody-but-the-owner.ts`, which is now 19,602 bytes.
- The assertion was not held before, so I added a case to `without-the-bench.test.ts`: "neither file makes a subtransaction — outside its comments and its string literals, no `do` block and no savepoint — so each table it makes is written in its ledger row's own transaction, as T1.12's reading of the catalogue asks (cases/nobody-but-the-owner.ts, its limit). The instrument: the same matcher finds a `do` block with an exception handler, and a savepoint, in a text that holds them".
- **Beyond the brief:** I added the savepoint to the word, because it makes a subtransaction too.

## 3. Green runs after the last edit (one file per command)

| Test file | Tests | Duration |
|---|---|---|
| `without-the-bench.test.ts` | 5 passed (5) | 137 ms |
| `the-rows-that-stand-without-the-bench.test.ts` | 4 passed (4) | 289 ms |
| `who-works-on-a-fresh-instance.test.ts` | 25 passed (25) | 35.37 s |
| `the-menu-and-the-register-on-a-fresh-instance.test.ts` | 16 passed (16) | 34.73 s |
| `the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts` | 23 passed (23) | 35.58 s |
| `the-agents-principal-on-a-fresh-instance.test.ts` | 9 passed (9) | 38.30 s; again after item 6's showing, 38.53 s |
| `the-change-over-rows-that-stand-on-a-fresh-instance.test.ts` | 11 passed (11) | 39.72 s |
| `a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts` | 14 passed (14) | 39.58 s |
| `a-check-that-judges-no-standing-row-on-a-fresh-instance.test.ts` | 7 passed (7) | 37.84 s |

## 4. Red showings

Every one was made in my working copy only and restored afterwards; the file hashes before and after are given. The kept outputs are in `/tmp/claude-1000/s/262415664973/scratchpad/`.

**How I searched for his sign-in without ever printing or copying it.** The temporary test code wrote only the SHA-256 of the bound value to a mode-600 file. `tools/search-bound.mjs` strips colour codes and compares that digest against every uuid-shaped window of the output, with or without hyphens, and prints only yes or no. It also checks itself by finding a uuid planted in the same output. The three digest files were deleted after the search.

- **Item 4** — the committed red-apart case is green.
  - In my working copy I compared the planted sweep against "what may be held" alone: 1 failed, 22 passed (23).
  - The sweep answered 870 lines against the 630 that may be held. The 240 beyond them are all `os_engine`'s, none is missing, and the diff holds no other line.
  - File `b29dbb75…` before and after.
- **Item 7a** — the test file's `CEO_BOUND` expectation, made to fail with a wrong sysid: 8 failed, 1 passed (9).
  - It printed `CEO_BOUND sign_in=<uuid> sysid=7717373953240780839, said: CEO_BOUND sign_in=<a uuid> sysid=7717373953240780839`.
  - Planted uuid found: **yes**. Bound sign-in in the output: **no**.
  - File `d77e6883…` before and after.
- **Item 7b** — `the-agents-principal.ts`, the mask handed a wrong bound value (the path the old mask let through): 1 failed, 8 passed (9).
  - The diff reads `"sign_in": "<bound>"` expected against `"<another sign-in>"` received.
  - Planted uuid found: **yes**. Bound sign-in in the output: **no**.
  - File `61307888…` before and after.
- **Item 7c** — T3's green file, with his bound value planted as the second human's `login` before `rowsWithoutHim`: 1 failed, 10 passed (11).
  - The diff reads `"login": null` expected against `"login": "<bound>"` received.
  - Planted uuid found: **yes**. Bound sign-in in the output: **no**.
  - File `344b818b…` before and after; the fixture `57e9c3bf…` was untouched.
- **Item 8** — `the-root.ts` pointed at a copy of `db/` whose `0012` has lines 83–90 removed (SHA-256 `9f5130de…`, byte-equal to the T3 hand's): 2 failed, 9 passed (11), 38.96 s.
  - All six read "given agent N: accepted" where `23514 principals_stands_for_check` is expected.
  - `23505` appears 0 times in the output.
  - The other failure is the snapshot (`SNAPSHOT_RED expected_only=2 database_only=2`).
  - `the-root.ts` `986cc2bb…` before and after; the copy was removed.
- **Item 9 (extra)** — one literal altered: 1 failed, 3 passed (4). The message names `functions/fn_actor.sql`. Fixture `57e9c3bf…` before and after.
- **Item 6 (extra)** — the set-up's last act expected to be refused: 1 failed, 8 passed (9).
  - The failure thrown is the set-up's, with "rolled back whole: … nothing committed".
  - The removals soft-reported `touched 0` ×4.
  - "nothing stands" held, and the module's take-back case was green.
  - File `8f3ce4ab…` before and after.

## 5. Where the side-by-side or the brief was wrong against the code

- **The brief, item 7, the third place.** "the mask applies to the CEO's row only, and only when the value equals the bound one" describes `cases/the-agents-principal.ts:27-28` exactly. For `fixtures/the-rows-that-stand.ts:99-100` only the first half held: that helper already said `<another sign-in>` for a CEO sign-in other than the bound one. The side-by-side's own wording ("masks only the CEO's row") is right.
- **The side-by-side, (3).** It lists `the-road-to-file-eleven.ts:57-58` as "safe", but that mask covered only `sign_in=<36 chars>`. It is safe for today's step output, but narrower than "safe"; I widened it.
- Every other citation I opened held against the code: A2's `not null` at :16; #12 (nine named roles, SELECT-only sweep); #13; #14's unseen tier-10 step; #15's promise at :12-13; #16's `book_tools_book_id_fkey`; #17's partial commit; #19's `23505`; #21's code apart in TRIAL-2:19; #26.
- Not mine to change, but true: `shape/fixtures/the-owners-acts.ts`'s `committed()` (lock piece-17) still commits whatever acts were taken, for any other caller.
- My item-8 backup overwrote a scratchpad file, `the-root.original.ts`, that an earlier hand had left there. It is outside the repository and holds a copy of the same unchanged file.

## 6. Closing commands

```
$ git -C "/home/dxb/DxB Global OS" status --porcelain -- db foundation
 M foundation/tests/workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts
 M foundation/tests/workers/cases/no-session-is-answered-an-agents-row.ts
 M foundation/tests/workers/cases/nobody-but-the-owner.ts
 M foundation/tests/workers/cases/the-agents-principal.ts
 M foundation/tests/workers/cases/the-agents.ts
 M foundation/tests/workers/cases/the-departments.ts
 M foundation/tests/workers/cases/the-job-types.ts
 M foundation/tests/workers/cases/the-register.ts
 M foundation/tests/workers/cases/the-road-to-file-eleven.ts
 M foundation/tests/workers/cases/the-seat-roles.ts
 M foundation/tests/workers/cases/what-a-job-will-point-at.ts
 M foundation/tests/workers/cases/what-a-part-will-point-at.ts
 M foundation/tests/workers/cases/what-stays-open.ts
 M foundation/tests/workers/fixtures/the-rows-that-stand.ts
 M foundation/tests/workers/fixtures/the-workers.ts
 M foundation/tests/workers/the-agents-principal-on-a-fresh-instance.test.ts
 M foundation/tests/workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts
 M foundation/tests/workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts
 M foundation/tests/workers/the-rows-that-stand-without-the-bench.test.ts
 M foundation/tests/workers/without-the-bench.test.ts
?? foundation/tests/workers/cases/nobody-but-the-owner-over-every-login.ts
?? foundation/tests/workers/cases/what-stays-open-once-written.ts
?? foundation/tests/workers/fixtures/rows-a-case-commits.ts
$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status
INSTANCE_ABSENT
$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:typecheck   → exit 0
```

result: Piece 18's twelve audit findings are now cases in `foundation/tests/workers/`; all nine test files pass (114 cases), the red showings went red for the right reason, the typecheck is clean, no bench is left running, and nothing is committed.
