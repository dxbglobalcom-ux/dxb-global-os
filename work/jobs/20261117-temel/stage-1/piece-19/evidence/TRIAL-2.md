# Trial 2 — the seven files after the contract's blind pass, on a fresh bench instance (2026-12-09)

Run by a second measuring hand on the files as they stand (byte-equal to the `.contract` files of this folder);
nothing in the repository was changed. The hand's report, whole:

Everything the brief asked for was measured on one fresh instance, and nothing came out wrong in the seven files. One answer has a different form than the brief expected, which is D1 below: the statement is still refused, but by the primary key. The last check passed: the instance is removed (`INSTANCE_ABSENT`) and the repository shows no line of mine.

## DIFFERENT from the expectation (one)

**D1. N3b, the key moved aside on a book a need names, is refused by `books_pkey`, not by the guard or by the key.**
- Statement, as the owner:
  `with u as (update os.books set id = '…b9' where id = '…b1' returning 1) insert into os.books (id, job_type_id, version, path, hash) values ('…b1', '…a1', 1, 'books/other.md', repeat('f',64));`
- Answer: `23505 duplicate key value violates unique constraint "books_pkey"`. With version 3 the answer is the same.
- The brief expected `23001 … id of os.books` or the key's `23503`. It is neither.
- Cause: the main query does not read the CTE, so its UPDATE runs after the INSERT, and the INSERT finds the pinned key still standing. Tools and relationships in the same form also gave `23505 tools_pkey` and `23505 relationships_pkey`.
- When the INSERT reads the CTE (`… select '…b1', job_type_id, 3, … from u`), the UPDATE runs first, and the answer is `23001 os.fn_fixed: id of os.books is fixed once written`. Tools in that form: `23001 id of os.tools`. Books in that form under `session_replication_role = replica`, set by the installer: also `23001`.
- In every form the statement is refused.

## N1, the build
- Copy root `…/trial-2/root` (the repository's `db/` with the seven files). Instance sysid 7717421254996828199.
- First run: `CHAIN_GREEN applied=15 standing=15 functions=8 reference=4`. Second run: `CHAIN_GREEN applied=0 …`. Then `LOGINS_SET logins=4`. Same as expected.
- SHA-256 and bytes of the seven files:
  - `a0051a02…6ea6c5` 7361 `0014-what-stands-fixed.contract.sql`
  - `f7a6231c…f7467ad` 4780 `0015-what-the-system-tells.contract.sql`
  - `cfe07d5f…20689b` 3924 `fn_fixed.contract.sql`
  - `7fede8f4…fb81` 1846 `fn_keep.contract.sql`
  - `af738da9…d3b1d` 2515 `fn_look.contract.sql`
  - `a9418e0e…a33` 2877 `fn_event.contract.sql`
  - `37517e5f…b570` 3 `event_types.contract.json`
  - The copies in the root are byte-equal. Full hashes: `…/trial-2/hashes.txt`.
- `snapshot --check` against the committed real text: `SNAPSHOT_RED expected_only=8 database_only=209`. The whole difference is in `…/trial-2/snapshot-check.txt`. Counts by line kind:

| line kind | count |
|---|---|
| function-body | +101 |
| grant | +31 |
| constraint | +20 / −6 |
| column | +14 |
| trigger | +11 |
| comment | +9 / −2 |
| function-setting | +6 |
| relation | +4 |
| index | +4 |
| function | +4 |
| ledger | +2 |
| function-arguments | +2 |
| sequence | +1 |

- The eleven `trigger` lines are as drafted. Every `fn_fixed` trigger now names `'id'` first, and `principals_fixed` reads `('id', 'kind', 'login', 'agent_id')`. `events_kept` is stored as `BEFORE DELETE OR UPDATE OR TRUNCATE … FOR EACH STATEMENT`, `alerts_kept` as `BEFORE DELETE OR TRUNCATE`, and `alerts_fixed` as `('id', 'event_id')`.
- The four new functions: each `owner os_owner … definer t volatility v`. `fn_look(text)` returns text, `fn_event` returns bigint, and the two guards return trigger.
- `function-setting` lines:
  - `fn_look`: `TimeZone=UTC`, `row_security=on`, `search_path=pg_catalog, pg_temp`.
  - `fn_event`, `fn_fixed`, `fn_keep`: `search_path` only. The writer no longer carries `lock_timeout`, `TimeZone` or `row_security`.
- The six key constraints: each `−` line has no `ON DELETE` clause and its `+` line ends `… ON DELETE RESTRICT`. They are `book_tools_book_id_fkey`, `book_tools_tool_id_fkey`, `clients_relationship_fkey`, `contact_authorities_relationship_fkey`, `models_maker_id_fkey` and `seat_role_tools_tool_fkey`. The new `+ events_actor_id_fkey … REFERENCES os.principals(id) ON DELETE RESTRICT` is there as drafted.
- The payload check now prints as a `CASE … strict $.*?(…object…||…array…) … like_regex ".{65}" flag "s" … <= 1024 … ELSE false`.
- `separation --check`: `SEPARATION_EQUAL lines=238`.

## N2, the keys from the catalogue
Every foreign key onto the eight tables, in any schema (`raw/n2.out`), is RESTRICT on delete. ON UPDATE is NO ACTION for all of them.

| key | table | ON DELETE |
|---|---|---|
| `events_actor_id_fkey` | os.events | RESTRICT |
| `clients_relationship_fkey` | os.clients | RESTRICT |
| `contact_authorities_relationship_fkey` | os.contact_authorities | RESTRICT |
| `book_tools_tool_id_fkey` | os.book_tools | RESTRICT |
| `seat_role_tools_tool_fkey` | os.seat_role_tools | RESTRICT |
| `book_tools_book_id_fkey` | os.book_tools | RESTRICT |
| `models_maker_id_fkey` | os.models | RESTRICT |

That is exactly the draft's seven; no other key exists. Nothing references `contact_authorities`, `channel_uses` or `models`.

## N3, remove and write again, as the owner, each rolled back (`raw/n3.summary.txt`)
- **a.** Every case is refused `23503` with the named key, same as expected:
  - a tool a grant names: `seat_role_tools_tool_fkey`;
  - a tool a book needs: `book_tools_tool_id_fkey`;
  - a book with a need: `book_tools_book_id_fkey`;
  - a maker of a model: `models_maker_id_fkey`;
  - a relationship a client row names: `clients_relationship_fkey`;
  - a relationship an authority names: `contact_authorities_relationship_fkey`;
  - a principal an event names (event written first through `os.fn_event`): `events_actor_id_fkey`, whether the row is written again with another `agent_id` or with the same values.
- **b.** See D1 for the moved-aside form. `update … set id = '…ee'` alone on a row nothing names was refused `23001 os.fn_fixed: id of os.<table> is fixed once written` on all eight tables. Same as expected.
- **c.** On all eight tables, a delete followed by an insert under the same id with other values (two statements) was accepted, and the new row reads back. This is the known limit.
- **d.** The standing flows, run by hand:
  - `the-rows.ts` plant, then `TAKEN_OUT_BY_THE_OWNER`, each committed, with the installer's ledger row too: every statement accepted (30 times `DELETE 1`, then `DROP TABLE`).
  - `the-shape.ts:133-134`, the removal after the store was committed: accepted (1, 2, 1, 2 rows).
  - `shape/cases/what-stays-open.ts` T1.11: every act accepted.
  - `workers/cases/what-stays-open.ts` T1.14: removing v2 accepted; removing v1 `23503 book_tools_book_id_fkey`, as the case expects.
  - `foundation:instance ceo`: `CEO_BOUND sign_in=<withheld>`, exit 0.
  - `the-ceo-step` T1.3: deleting the CEO's row, putting it back (`putThePrincipalBack`, insert … on conflict do update), `is_ceo = false`, put back again, and `sign_in` emptied and written back: all accepted.
  - `the-chain-again` T1.10: CEO row deleted, then `chain up` gave `CHAIN_GREEN applied=0 …` with 4 principals standing, then the put-back was accepted.
- **d, the grep** of 173 files under `foundation/tests/**/fixtures/**` and `foundation/tests/upgrade/**`:
  - `auditor/fixtures/the-rows.ts:107-126`: accepted, measured above.
  - `shape/fixtures/the-shape.ts:133-134`: accepted, measured.
  - `principals/fixtures/the-claims.ts:207,213`, updates of `sign_in` only: accepted, measured.
  - `workers/fixtures/rows-a-case-commits.ts:78`, `delete from ${table} where id = $1`. Its one user is `no-session-is-answered-an-agents-row.ts:80-84`, which removes the principal first, a row nothing names. I expect it to be accepted, by the same answer as c and d1, but I did not run it.
  - `auditor/fixtures/the-writes.ts:56-59`, re-measured as the owner. `update … set id = default where false` and `delete … where false` are accepted on the eight tables. On `os.events` all three forms are refused `23001`; on `os.alerts`, `delete` and `truncate` are refused `23001` and the update is accepted. `truncate … cascade` is refused `23001 (os.events …)` on relationships, principals, clients and event_types, and accepted on the other guarded tables.
  - `separation/fixtures/attempts-forms.ts:19-22`: they target only the `sep_*` fixture tables and `os.realtime_messages`, none of them guarded.
  - `upgrade/fixtures/rows.sql:7-8`, `upgrade/real/rows.sql:4-5` and `bench-command/fixtures/the-throwaway.ts:33`: updates of `os.liveness`, which is not guarded.
  - No other hit.
- **e.**
  - `update os.principals set login = 'os_other' where login = 'os_engine'` → `23001 login of os.principals is fixed once written`.
  - `id` on each of the eight tables → `23001 id` (see b).
  - The binding the install step makes (`update … set sign_in = … where is_ceo and sign_in is null`): accepted, and the real `CEO_BOUND` run confirms it.

## N4, the payload check, by direct insert as the owner
Words `trial.happened` and `trial.other_thing` were committed on this instance. All answers are as expected (`raw/n4.out`), and none is a jsonpath error.
- Refused `23514 events_payload_check`: `'5'`, `'"x"'`, `'null'`, `'[1]'`, `{"a":[1,2]}`, `{"a":[]}`, `{"a":{}}`.
- Text in a value: 64 characters accepted, 65 refused. With a line break inside: 64 accepted, 65 refused. Readings: 64 two-byte `ğ` accepted, 65 refused.
- `{"a":1,"b":true,"c":null,"d":"x"}` accepted.
- Many short values: 1,024 bytes accepted, 1,025 refused.

## N5, `os.fn_look`
- As the owner: answers NULL, and the row is in `realtime.messages` (event `look`, payload `{"id":…}`, private t, extension broadcast, partition `messages_2026_12_09`).
- `null`, `'x'`, `'os:'` → `22023 os.fn_look: … is not a topic of os`.
- As os_engine, os_executor and os_intake → `42501 permission denied for function fn_look`. As os_reader → `42501 permission denied for schema os`. In a `set role authenticated` session and as the installer itself → `42501`.
- With the two INSERT policies dropped (rolled back): it answers `42501`, raises nothing, the transaction goes on, and no row is written on its topic.

## N6, the writer
- **Plain road, committed:**
  - With a company: event 20, its alert, topic `os:company:<uuid>`.
  - Without a company: event 21, topic `os:shared`.
  - Both in partition `messages_2026_12_09`, `look_failed` NULL.
- **a.** Plain road: took 2 ms, `show lock_timeout` → `3s`. With ACCESS EXCLUSIVE held by another session: back in 0.252 s, `look_failed = 55P03`, `lock_timeout` still `3s`, and the company inserted before the call still stands.
- **b.** The actor's row held FOR UPDATE for 1 s, caller at `lock_timeout = 0`: the writer waited until the holder let go and returned 5 ms after it did (0.685 s after the call began, 0.3 s after the lock was taken). Event written, `look_failed` NULL.
- **c.** `statement_timeout = '100ms'`, the table locked for 2 s: `57014 canceling statement due to statement timeout`. The next statement gave `25P02`, and the commit became `ROLLBACK`. Afterwards the company row from before the call has 0 rows, and no event was written.
- **d.** Caller with `row_security = off`: look sent, NULL, and the caller still reads `off`. Caller at Pacific/Kiritimati: the row landed in `messages_2026_12_09` with `inserted_at 2026-12-09 21:42:13` (UTC). Reading at Etc/GMT+12: the same partition and the true UTC time.

## N7
- `truncate os.events, os.alerts` → `23001 os.fn_keep: os.events keeps what is written: TRUNCATE is refused`.
- `insert … overriding system value` with id 1000000 → accepted (the known limit).
- A second alert for one event → `23505 alerts_event_id_key`.
- Removing the CEO's row, or os_engine's row, when an event names it → `23503 events_actor_id_fkey`.

## What else a contract's author would want to know
1. Once any event names the CEO, the very statement of `the-ceo-step` T1.3 and `the-chain-again` T1.10 (`delete from os.principals where id = THE_CEOS`) is refused `23503`, as N7 measured. Their own instances hold no event today, so they pass.
2. `fn_look` checks only `like 'os:_%'`: `'os:x'` and `'os:' || E'\n'` are accepted and a row is written. `'OS:…'` is refused.
3. A caller's shorter `lock_timeout` is raised to 250 ms for the send. A caller at `100ms` waited 0.252 s, got `55P03`, and read `100ms` again afterwards.
4. ON DELETE RESTRICT does not stop the owner's `truncate … cascade` of tools, books, model_makers, models, contact_authorities or channel_uses: it is accepted and takes the rows that name them along.
5. A plain `truncate os.events` is still refused by the key rule (`0A000`), not by the guard, as in trial 1. `truncate os.alerts` alone → `23001`.
6. The owner can write `os.events` directly with an id below the sequence (2) and a `look_failed` of its choosing (`'ZZZZZ'`): accepted.
7. Event numbers skip the values used by rolled-back inserts (the first committed event was 20).

## What I could not measure, or did differently
- No test file was run. The standing flows were reproduced by hand, because the tests' root is fixed to the repository's `db/`.
- In T1.10, the row I kept for the put-back was lost when my psql session ended (the CEO's row was deleted in between). I rebuilt the kept row from the instance's single account (`auth.users` count 1; the id is not printed) and ran `putThePrincipalBack`'s exact statement on it. The statement is the test's; its input is rebuilt, not the test's own kept text.
- The removal list of `no-session-is-answered-an-agents-row.ts` was inferred, not run.
- The `authenticated` session was `set role` on an installer session, not a token through the API.

Raw outputs (statement, role, whole answer) are in `/tmp/claude-1000/s/449786028199/scratchpad/trial-2/raw/`, the SQL in `/tmp/claude-1000/s/449786028199/scratchpad/trial-2/sql/`, the generators in `/tmp/claude-1000/s/449786028199/scratchpad/trial-2/gen/`, and the whole snapshot difference in `/tmp/claude-1000/s/449786028199/scratchpad/trial-2/snapshot-check.txt`.

## Last check
```
$ pnpm -s -C "/home/dxb/DxB Global OS" foundation:instance status
INSTANCE_ABSENT
$ git -C "/home/dxb/DxB Global OS" status --short db foundation
(no output — 0 lines; HEAD 2b562e83)
```
