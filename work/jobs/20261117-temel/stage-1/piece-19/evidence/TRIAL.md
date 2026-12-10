# Trial 1 — the six files in their first form, on fresh bench instances (2026-12-09)

Run by a measuring hand on the files as they stood before the corrections named in SPEC.md §3; nothing in the
repository was changed. The hand's report, whole:

MEASURING HAND REPORT — first trial of piece 19's six drafted files on fresh bench instances (2026-12-09)

The drafts hold almost everything. There is one real fault. In `0015`, a payload with an array value is accepted when it should be refused. Every other expectation held. Section 3 has some findings the author should see; four of them matter most:
- the 250 ms lock limit also makes the event's own row fail;
- the installer can switch every key check off;
- one TRUNCATE form is stopped by the key rule, not the guard;
- the chain goes red if a word that events use is dropped from the vocabulary file.

All instances were removed (`INSTANCE_ABSENT`) and nothing in the repository changed.

Raw outputs are in `/tmp/claude-1000/s/449786028199/scratchpad/trial-1/` (statements, the role they ran as, and the server's whole answer). The SQL is in `sql/`, the generators in `gen/`, the answers in `raw/`. The whole snapshot difference is in `/tmp/claude-1000/s/449786028199/scratchpad/trial-1/snapshot-check.txt`.

## 1. Files and instances

SHA-256, bytes, file (`/tmp/claude-1000/s/449786028199/scratchpad/trial-1/hashes.txt`). The copies placed under the chain's names are byte-equal; the ledger lines carry the same hashes.
- `2cab5f7b8f052c6eb6144eae14383b44217b7329ab3db349e3a7d08a3672e9e3` 5867 `0014-what-stands-fixed.contract.sql`
- `cc584e20faeeec788e218eb39840738e434c6c5d174904a04aadd7cda983f9be` 4434 `0015-what-the-system-tells.contract.sql`
- `8e25f30ba8469827a105ee0dcdcd1e2f3419f988a7bbe2202b33c92a9798f711` 3554 `fn_fixed.contract.sql`
- `9c87f89e031d61b68a1f7b209014ed4a3c8ee704f33550c64eae3098a33d4ba3` 1592 `fn_keep.contract.sql`
- `3d70a3fba15ed19bd2e1933c3e985cc0ebc84655b5a10038897c534c368b3aca` 3529 `fn_event.contract.sql`
- `37517e5f3dc66819f61f5a7bb8ace1921282415f10551d2defa5c3eb0985b570` 3 `event_types.contract.json`

The repository was at HEAD `2b562e83`. The roots were copies of `db/`: `rootA` (+0014, fn_fixed) and `rootFull` (all six).

Instances, one at a time, each removed:
- A: sysid 7717410280479404071 — M1a.
- B: sysid 7717410496536166439 — M1b to M4g. Logins were set, and the CEO was bound for M4g only.
- C: sysid 7717413665853120551 — one extra reading (section 3).

Server PostgreSQL 17.6; psql client 18.7.

Last check, run after instance C went down:
- `pnpm -s foundation:instance status` printed `INSTANCE_ABSENT`.
- `git -C "/home/dxb/DxB Global OS" status --short db foundation` printed nothing (0 lines).

## 2. Results

### DIFFERENT (one)

**D1. M4b — a payload with an array value is ACCEPTED** (the drafts say `23514 events_payload_check`). As `os_owner`:
- `select os.fn_event('trial.happened', '<CEO>', null, null, '{"a": [1, 2]}'::jsonb, false)` returned 14 (row written).
- `'{"a": []}'` was also accepted (returned 15).

Cause, measured in `raw/m4-jsonpath.out`: `jsonb_path_exists` in lax mode unwraps an array before the filter, so `$.* ? (@.type()=="array")` never sees the array.

| payload | lax (the draft's form) finds it | `strict $.* ? (...)` finds it |
|---|---|---|
| `{"a":[1,2]}` | f | t |
| `{"a":[]}` | f | t |
| `{"a":[{"b":1}]}` | t | t |
| `{"a":[[1]]}` | t | t |
| `{"a":{"b":1}}` | t | t |
| `{"a":{}}` | t | t |
| `{"a":1,"b":"x"}` | f | f |
| `{}` | f | f |

A nested object is refused as designed (`23514 events_payload_check`).

### M1 — The build

**M1a** (instance A):
- 0014 and fn_fixed only: `CHAIN_GREEN applied=14 standing=14 functions=5 reference=3`.
- Then all six: `CHAIN_GREEN applied=1 standing=15 functions=7 reference=4`. SAME.
- Again: `CHAIN_GREEN applied=0 standing=15 functions=7 reference=4`. SAME.

**M1b** (instance B, all six from the start): `CHAIN_GREEN applied=15 standing=15 functions=7 reference=4`. SAME. `LOGINS_SET logins=4`. Instance A's snapshot after its upgrade is byte-equal to B's.

**M1c** — `SNAPSHOT_RED expected_only=2 database_only=187` (exit 1). Counts by line kind:

| line kind | count |
|---|---|
| function-body | +89 |
| grant | +30 (24 relation, 3 sequence, 3 function) |
| column | +14 (11 table, 3 sequence) |
| constraint | +14 |
| trigger | +11 |
| comment | +8 and −2 |
| function-setting | +6 |
| index | +4 |
| relation | +4 |
| function | +3 |
| ledger | +2 |
| function-arguments | +1 |
| sequence | +1 |
| reference | 0 (the vocabulary is empty) |
| any other | 0 |

Every `trigger` line:
```
+ trigger os.alerts alerts_fixed enabled A def CREATE TRIGGER alerts_fixed AFTER UPDATE ON os.alerts FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('id', 'event_id')
+ trigger os.alerts alerts_kept enabled A def CREATE TRIGGER alerts_kept BEFORE DELETE OR TRUNCATE ON os.alerts FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep()
+ trigger os.books books_fixed enabled A def CREATE TRIGGER books_fixed AFTER UPDATE ON os.books FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('job_type_id', 'version', 'path', 'hash')
+ trigger os.channel_uses channel_uses_fixed enabled A def CREATE TRIGGER channel_uses_fixed AFTER INSERT OR UPDATE ON os.channel_uses FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('channel_id', 'company_id', 'serves', 'client_id', 'role', 'starts_at', 'end=ends_at')
+ trigger os.contact_authorities contact_authorities_fixed enabled A def CREATE TRIGGER contact_authorities_fixed AFTER INSERT OR UPDATE ON os.contact_authorities FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('contact_id', 'relationship_id', 'party_id', 'starts_at', 'end=ends_at')
+ trigger os.events events_kept enabled A def CREATE TRIGGER events_kept BEFORE DELETE OR UPDATE OR TRUNCATE ON os.events FOR EACH STATEMENT EXECUTE FUNCTION os.fn_keep()
+ trigger os.model_makers model_makers_fixed enabled A def CREATE TRIGGER model_makers_fixed AFTER UPDATE ON os.model_makers FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('slug')
+ trigger os.models models_fixed enabled A def CREATE TRIGGER models_fixed AFTER UPDATE ON os.models FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('maker_id', 'maker_ref')
+ trigger os.principals principals_fixed enabled A def CREATE TRIGGER principals_fixed AFTER UPDATE ON os.principals FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('kind', 'agent_id')
+ trigger os.relationships relationships_fixed enabled A def CREATE TRIGGER relationships_fixed AFTER INSERT OR UPDATE ON os.relationships FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('company_id', 'party_id', 'kind', 'starts_at', 'end=ends_at')
+ trigger os.tools tools_fixed enabled A def CREATE TRIGGER tools_fixed AFTER UPDATE ON os.tools FOR EACH ROW EXECUTE FUNCTION os.fn_fixed('slug')
```

The `function` and `function-setting` lines of the three new functions:
```
+ function os.fn_event(text,uuid,uuid,uuid,jsonb,boolean) kind f owner os_owner language plpgsql returns bigint definer t volatility v strict f parallel u leakproof f cost 100 rows 0
+ function os.fn_fixed() kind f owner os_owner language plpgsql returns trigger definer t volatility v strict f parallel u leakproof f cost 100 rows 0
+ function os.fn_keep() kind f owner os_owner language plpgsql returns trigger definer t volatility v strict f parallel u leakproof f cost 100 rows 0
+ function-setting os.fn_event(text,uuid,uuid,uuid,jsonb,boolean) TimeZone=UTC
+ function-setting os.fn_event(text,uuid,uuid,uuid,jsonb,boolean) lock_timeout=250ms
+ function-setting os.fn_event(text,uuid,uuid,uuid,jsonb,boolean) row_security=on
+ function-setting os.fn_event(text,uuid,uuid,uuid,jsonb,boolean) search_path=pg_catalog, pg_temp
+ function-setting os.fn_fixed() search_path=pg_catalog, pg_temp
+ function-setting os.fn_keep() search_path=pg_catalog, pg_temp
```

The identity sequence of `os.events`:
```
+ relation os.events_id_seq kind S owner os_owner persistence p rowsecurity f force f replident n options -
+ sequence os.events_id_seq type bigint start 1 increment 1 min 1 max 9223372036854775807 cache 1 cycle f owned-by os.events.id
+ column os.events_id_seq 1 last_value type bigint not-null t identity - generated - collation - default -
+ column os.events_id_seq 2 log_cnt type bigint not-null t identity - generated - collation - default -
+ column os.events_id_seq 3 is_called type boolean not-null t identity - generated - collation - default -
+ grant relation os.events_id_seq to os_owner SELECT option f by os_owner default
+ grant relation os.events_id_seq to os_owner UPDATE option f by os_owner default
+ grant relation os.events_id_seq to os_owner USAGE option f by os_owner default
```
The id column itself: `+ column os.events 1 id type bigint not-null t identity a generated - collation - default -`

The `payload` column: `+ column os.events 7 payload type jsonb not-null t identity - generated - collation - default -`

The two changed comments:
```
- comment table os.seat_role_tools 00001|the tools a seat role is given: a row is the grant, and no row pairs an unwalled seat role with a tool whose reach is the machine
+ comment table os.seat_role_tools 00001|the tools a seat role is given: a row is the grant, and no row pairs a seat role declared unwalled with a tool whose declared reach is the machine
- comment table os.seat_roles 00001|the kinds of seat: what a seat of this role does, and whether it is walled — an unwalled seat role is given no shell and no file tool
+ comment table os.seat_roles 00001|the kinds of seat: what a seat of this role does, and whether it is declared walled — no row gives a seat role declared unwalled a tool whose declared reach is the machine
```

Line kinds new to the committed text (it has none of them): `trigger` and `sequence`. The committed text also has none of these values, though it has the line kind:
- a relation of `kind S`;
- `identity a`;
- a `bigint` column (it has boolean, date, integer, integer[], jsonb, os_clock.job_state, text, text[], timestamp with or without time zone, uuid);
- a `grant relation … USAGE`;
- a function `returns trigger`;
- a `function-setting` other than `search_path`.

The sequence's own columns print as `column` lines. `jsonb` columns already exist (8).

**M1d** — `separation --check`: `SEPARATION_EQUAL lines=238`, no differing line. Instance A's separation text is byte-equal to the committed one.

**M1e** — legal. The server took `before update or delete or truncate … for each statement` and stores it as `BEFORE DELETE OR UPDATE OR TRUNCATE` (trigger line above). No split was needed.

### M2 — The guard of fixed columns, as the owner (raw/m2abcd.out, raw/m2efg.out, raw/m2h-*.out)

**M2a.** Each change was refused `23001 os.fn_fixed: <col> of os.<table> is fixed once written` (CONTEXT `os.fn_fixed() line 27`) — SAME — for:
- relationships: company_id, party_id, kind (adviser→partner), starts_at;
- contact_authorities: contact_id, relationship_id, starts_at;
- channel_uses: channel_id, company_id, client_id (to the same company's other client), role, starts_at;
- principals: agent_id (to another agent);
- tools: slug;
- books: job_type_id, version, path, hash;
- model_makers: slug;
- models: maker_id, maker_ref;
- alerts: id, event_id (measured in M3a).

Three columns have no valid single-column change, so a constraint answers first (as the draft says it should):
- `contact_authorities.party_id`: `23503 contact_authorities_contact_fkey`. No valid single change exists. Under `session_replication_role = replica`, where key checks are off, the guard answers `23001 party_id`.
- `channel_uses.serves` alone: `23514 channel_uses_client_check`. Changed together with client_id: `23001 serves`.
- `principals.kind` alone: `23514 principals_stands_for_check`. Changed together with agent_id emptied: `23001 kind`.

**M2b.** All accepted — SAME:
- every fixed column of every table set to its own value (as a literal and as `col = col`);
- `update os.principals set kind = kind` over all 6 rows;
- a start written as `03:00+03:00` (the same instant);
- other columns: a use's ends_at first written (past), a model's status and tier (three steps), a tool's reach, the CEO row's sign_in and is_ceo, a service's login.

Readings beyond the brief, all accepted:
- the key `id` changed on relationships, books, model_makers, tools and principals;
- a service principal's `login` changed.

**M2c.** SAME on all three end-bearing tables:
- end written as `clock_timestamp()`: accepted; as `now()`: accepted.
- a year ahead: `23001 … is written when it takes effect, never ahead`. One second ahead of the clock: the same.
- written (FEB) then changed (MAR): `23001 the end ends_at … is written once`. Written then cleared: the same. Written again to the same value: accepted.
- INSERT with an end in the past: accepted. INSERT with an end a year ahead: `23001 never ahead`.
- Reading: a row inserted with starts_at left to its default `now()` and `ends_at = now()` is refused `23514 relationships_ends_check` (end equals start).
- Reading: an end first written together with a changed role is refused `23001 role`.

**M2d.** A delete of each guarded table's row where no key forbids it (relationship, authority, use, agent's principal, tool, book, maker, model) was accepted. SAME.

**M2e.** I could NOT point the test files at my copy: `shape/fixtures/the-root.ts` fixes `THE_ROOT = REAL_ROOT`, and changing it would mean editing the repository. Reproduced by hand on instance B, each SAME — the constraint answers, never the guard:
- relationships.kind client→partner, client_id kept: `23514 relationships_client_id_check`.
- The same with client_id emptied: `23503 clients_relationship_fkey`. The FK's system trigger fires before `relationships_fixed`.
- books.job_type_id under `os.t1_9_jobs`: `23503 t1_9_jobs_fkey`.
- agent_id given to the CEO row, to each of the four logins' rows, and to a service and a human of my own: each `23514 principals_stands_for_check`.

**M2f.** Each of the nine OPEN scenarios is now refused at its change:
- shape-1, a use's client changed under a record: `23001 client_id`.
- shape-2, an authority's contact changed: `23001 contact_id`.
- shape-3, end a year ahead: `23001 never ahead`. Its second step (a second open use) is then `23505 channel_uses_one_open`, because the first use stays open.
- shape-4, end moved Mar→Apr: `23001 written once`. Use end cleared: `23001`. Authority end cleared: `23001`.
- workers-once-1, pinned version renumbered: `23001 version`. Version 3 moved to the other type: `23001 job_type_id`.
- workers-once-2, maker changed: `23001 maker_id`. Maker name changed: `23001 maker_ref`.
- workers-once-3, slug of a granted and needed tool: `23001 slug`.
- what-stays-open ~61, path: `23001 path`; hash: `23001 hash`.
- ~132, agent re-pointed: `23001 agent_id`. Turned human with agent emptied: `23001 kind`.

**M2g.** A wrongly made trigger on an own table (`os.trial_probe`, rolled back). `CREATE TRIGGER` is accepted in every case; the guard speaks only when a row is touched.
- A column the table does not have: `42703 os.fn_fixed: os.trial_probe has no column nope …`. `'A'` for `a`: `42703 … column "A"`. `'end='` with nothing after it: `42703 … column ""`.
- No argument, BEFORE, FOR EACH STATEMENT, AFTER DELETE: each `39P01 … is no AFTER trigger of each row on INSERT or UPDATE that names its columns`.
- fn_keep made AFTER, made per row, or on INSERT: `39P01`.
- Readings:
  - A misspelled guard on an empty table: `UPDATE 0` accepted, silent.
  - A WHEN clause on the trigger silences the guard (accepted).
  - `end=b` on a text column: `22007 invalid input syntax for type timestamp with time zone`.

**M2h.**
- `alter table os.tools disable trigger tools_fixed` as the owner: accepted and committed. The snapshot line then reads `trigger os.tools tools_fixed enabled D def …`, a one-line difference. While it was disabled, a slug change was accepted.
- Disable, change and `enable always` inside one transaction: accepted, slug changed — no committed text could see it.
- Re-enabled and committed: the snapshot is byte-equal to the original.
- `set session_replication_role = replica`:
  - as the owner: `42501 permission denied to set parameter "session_replication_role"`;
  - as the installer itself: ACCEPTED.
- Under replica the guard still fires (`23001 slug`), and fn_keep also still fires (M3a).

### M3 — The guard of a log, as the owner (raw/m3*.out)

Setup: I committed the words `trial.happened` and `trial.other_thing` into `os.event_types` on instance B, then two events through `os.fn_event` (#1 with an alert).

**M3a.** SAME except where noted:
- `update os.events …` and the same `where false`: `23001 os.fn_keep: os.events keeps what is written: UPDATE is refused`.
- `delete …` and `where false`: `23001 … DELETE is refused`.
- `truncate os.events` (no cascade): refused `0A000 cannot truncate a table referenced in a foreign key constraint` (Table "alerts" references "events"). That is the key rule answering before the guard (section 3).
- `truncate os.events cascade`: `23001 … TRUNCATE is refused`.
- `insert … on conflict (id) do update`: `23001 … UPDATE is refused`, both for an id that stands and for one that does not.
- `delete from os.alerts`, also `where false`: `23001 os.alerts … DELETE`. `truncate os.alerts`, also `cascade`: `23001 … TRUNCATE`.
- An alert's `event_id` changed: `23001 os.fn_fixed: event_id of os.alerts`. Its `id`: `23001 id`.
- Readings:
  - `on conflict do nothing`: accepted (`INSERT 0 0`).
  - The owner's plain insert, not through the writer: accepted.
  - MERGE matched update: `23001`. MERGE matched delete: `23001`. MERGE insert-only: accepted.
  - The owner's in-transaction `disable trigger events_kept`, then update and delete: accepted. `drop trigger events_kept`, then delete: accepted.
  - Under replica (set by the installer) the owner's update, delete and truncate cascade: `23001` each.
  - The installer itself: `42501 permission denied for table events`.

**M3b.** `truncate … cascade` of each other ordinary table of `os`:
- Now refused `23001 os.fn_keep: os.events keeps what is written: TRUNCATE is refused`: agents, clients, companies, departments, event_types, parties, principals, relationship_kinds, relationships, seat_roles.
- Still accepted: book_tools, books, channel_kinds, channel_uses, channels, company_legal_homes, contact_authorities, contacts, job_types, liveness, model_makers, models, platforms, seat_role_tools, tools.

**M3c.** `select os.fn_keep()` and `select os.fn_fixed()`: `0A000 trigger functions can only be called as triggers`.

**M3d.** As each login, the statements tried were select and insert on `os.events`, `os.alerts` and `os.event_types`, and a call of `os.fn_event`. SAME:
- os_engine, os_executor, os_intake: `42501 permission denied for table events`, `alerts` and `event_types`; `42501 permission denied for function fn_event`.
- os_reader: `42501 permission denied for schema os` on every one.
- An installer session `set role authenticated` with `request.jwt.claims` set: the same as the three service logins. This is a session in the platform's role, not a token through the API.

### M4 — The writer, as the owner (raw/m4*.out)

**M4a.** SAME.
- Event for company C2 and its client, `alert := true`:
  - returned 5;
  - row `5 | 2026-12-09 21:02:14.360382+00 | trial.happened | <CEO> | C2 | C2's client | {"n": 1, "ok": true, "none": null, "step": "one"} | look_failed NULL`;
  - alert row `7ae2679c-… | 5`.
- `realtime.messages`, read as the installer: `topic os:company:b0000000-…-000000000002 | event look | payload {"id": "ff285aa1-…"} | private t | extension broadcast | realtime.messages_2026_12_09 | inserted_at 2026-12-09 21:02:14.356913 | no binary`.
- No company: returned 6, no alert row, topic `os:holding`, same partition.

**M4b.** One DIFFERENT (D1); the rest SAME:
- Unknown type: `23503 events_type_fkey`. `'Not A Word'` and `''` (readings): the same.
- An actor that is no principal: `23503 events_actor_id_fkey`.
- A client without a company: `23514 events_client_check`.
- A client of another company: `23503 events_client_fkey`. A company no row holds (reading): `23503 events_company_id_fkey`.
- A nested object: `23514 events_payload_check`. An array value: ACCEPTED (D1).
- A payload of 1,025 bytes: `23514 events_payload_check`. Exactly 1,024: accepted (reading). 1,033 bytes of `ğ`: refused.
- A JSON array, a number, a string, JSON `null`: `23514 events_payload_check`.
- NULL arguments:
  - type: `22023 os.fn_event: an event names its type`;
  - actor: `22023 … names who acted`;
  - payload: `22023 … the payload is an object …`;
  - alert: `22023 … whether an alert is raised is said, yes or no`;
  - company: accepted (holding topic); client: accepted.

**M4c.** Each in a rolled-back transaction. In each, a company inserted before the call still stood after it. The installer is a member of `supabase_realtime_admin` (INHERIT, SET), the owner of `realtime.messages`.
- (i) Both INSERT policies dropped: event 27 written with `look_failed = 42501`, its alert written, and no message row on its topic. Control — `os.broadcast` called directly: `42501 new row violates row-level security policy for table "messages"`.
- (ii) Partition `messages_2026_12_09` detached: event 28, `look_failed = 23514`. Control: `23514 no partition of relation "messages" found for row`. Partition dropped: event 29, `look_failed = 23514`.
- (iii) Another session held `lock table realtime.messages in access exclusive mode` for 4 s. Both sessions ran in one foreground command (`&` and `wait`). The writer waited `00:00:00.251828`; event 30 was written with `look_failed = 55P03`. The caller's `lock_timeout` read 0 afterwards.

SAME on all three.

**M4d.**
- Caller with `row_security = off`: the look was sent (look_failed NULL, row in 12_09), and the caller still read `off` afterwards. Control — `os.broadcast` called directly: `42501 query would be affected by row-level security policy for table "messages"`.
- Pacific/Kiritimati: the writer's row landed in `messages_2026_12_09` with inserted_at `2026-12-09 21:03:21` (UTC). My own door (made as `the-door.ts` makes one, owner-called) landed in `messages_2026_12_10` with inserted_at `2026-12-10 11:03:21`.
- Etc/GMT+12: the writer's row landed in 12_09 at `21:03:21`. My door landed in 12_09 at `09:03:21` — the same partition, but a timestamp 12 h wrong.

**M4e.** In one transaction, all look_failed NULL:
- 100 calls: 6.6 ms, 100 events and 100 message rows.
- 300 calls: 13.8 ms, 300 and 300.
- 1,000 calls: 46.0 ms (warm, again: 46.2 ms), 1,000 and 1,000.

Locks held before commit, read before anything else read the table:
- `realtime.messages` RowExclusive;
- `realtime.messages_2026_12_09` RowExclusive;
- `os.realtime_messages` RowExclusive;
- `os.events` RowExclusive;
- `os.events_id_seq` RowExclusive;
- `os.principals` and its 5 indexes RowShare;
- `os.event_types` and its pkey RowShare.

Lock types held: relation 14, transactionid 1, virtualxid 1.

For comparison, 1,000 calls of `os.broadcast` alone through my own door: 17.7–18.6 ms. 1,000 door calls plus 1,000 plain event inserts: 25.2 ms. So the exception block roughly doubles the cost.

**M4f.** Serializable: identical behaviour — event 26 written, alert written, look row in 12_09. SAME.

**M4g.** Done in about 10 minutes, but NOT through `delivery-senders.ts`. Importing the fixture chain pulls in vitest outside its runner ("Vitest failed to access its internal state"). I wrote my own small client in `/tmp/claude-1000/s/449786028199/scratchpad/trial-1/deliv/delivery.ts`; it signs in with `ceoSignIn()` from `foundation/bench/src/ceo.ts` and uses the repository's `@supabase/supabase-js` 2.110.0.

Steps and result:
- `foundation:instance ceo`: `CEO_BOUND` (id withheld).
- Subscribed privately on `os:company:b0000000-…-0000000000de`: `SUBSCRIBED @20ms`.
- Committed fn_event calls every 250 ms. Event 4435's look was not received; event 4436's was, at 325 ms: `event "look"`, `payload {"id":"a2e1a9bc-8ceb-4f27-a469-f15480f5c35a"}`, equal to its row in `realtime.messages` (12_09).
- Losing the first message matches what the subscriber fixture already says of an instance's first-ever client.

### M5 — What else moves (read; the owner's answers measured in raw/m5.out)

`auditor/cases/before-the-call.ts`:
- "the written-out list is the catalogue's" turns RED. `whatStandsInTheThree` reads relkinds `r,p,v,m,f,S`, so it will see:
  - 3 new tables: `os.alerts r`, `os.event_types r`, `os.events r`;
  - a sequence: `os.events_id_seq S` — a kind the auditor's `Relation` type (`r|p|v`) cannot express;
  - 3 new functions: `fn_event(text, uuid, uuid, uuid, jsonb, boolean)`, `fn_fixed()`, `fn_keep()`.
- "seen first", over `EVERY_WRITE`: for existing relations the owner's `truncate … cascade` (expected "allowed") turns to `23001 os.fn_keep: os.events keeps what is written: TRUNCATE is refused` on agents, clients, companies, departments, parties, principals, relationship_kinds, relationships, seat_roles. Every other existing write is unchanged:
  - `update … set id = default where false` and `delete … where false` stay allowed on all guarded tables (the row guards see no row);
  - the owner's drop of `os.companies` / `os.principals` cascade stays allowed;
  - the nine existing functions' answers stay as they are.

`the-writes.ts`, once the new objects are listed, owner's answers measured:
- `os.events`: UPDATE, DELETE and TRUNCATE are `23001 os.fn_keep …`. INSERT, row lock, rename, DROP, COMMENT, CREATE POLICY, CREATE TRIGGER, CREATE INDEX and GRANT are allowed.
- `os.alerts`: DELETE and TRUNCATE are `23001`. UPDATE where false is allowed; the rest are allowed.
- `os.event_types`: TRUNCATE cascade is `23001 (os.events …)`. The rest are allowed.
- `os.events_id_seq` in the relation forms:
  - INSERT: `42501 permission denied for sequence events_id_seq`;
  - UPDATE: `42809 cannot change sequence "events_id_seq"`;
  - TRUNCATE: `42809 "events_id_seq" is not a table`.
- EXECUTE with NULLs:
  - `os.fn_fixed()` and `os.fn_keep()`: `0A000 trigger functions can only be called as triggers`;
  - `os.fn_event(null×6)`: `22023 os.fn_event: an event names its type`.
- DROP:
  - `fn_fixed()` and `fn_keep()`: `2BP01 cannot drop function … because other objects depend on it`;
  - `fn_event`: allowed.
- Rename, COMMENT, GRANT and REVOKE are allowed on all three functions.

`the-rows.ts`:
- Its plant and take-out statements are unchanged by 0014: all are inserts without ends, or deletes, which are accepted (M2c, M2d).
- But "every table holds a row after the plant" would need a row in events, alerts and event_types. A planted event cannot be taken out (`delete` → `23001`). Its word in event_types would make the next `chain up` red (section 3), since the vocabulary file is `[]`.

## 3. Things a contract's author would want to know

1. `fn_event`'s `lock_timeout = 250ms` governs the whole door, not only the send. With the actor's principals row held `FOR UPDATE`, or `os.events` held in SHARE mode, by another session, the event insert fails with `55P03 canceling statement due to lock timeout` (while locking a tuple in "principals"). That failure is not caught, so the door's whole statement fails (raw/m4c4-writer.out).
2. The installer can set `session_replication_role = replica`. Under it no key is checked: an authority naming a contact no row holds was accepted. The guards (`enable always`) still fire.
3. A word in the event vocabulary that an event names cannot leave the file. On instance C (one committed word, one event, then `chain up` with `event_types.json = []`): `FAILED reference/event_types.json update or delete on table "event_types" violates foreign key constraint "events_type_fkey" on table "events"`, then `CHAIN_RED reference-failed applied=0`.
4. A plain `truncate os.events` is refused by the key rule (`0A000`), not by the guard. A test that expects `23001` must say `cascade`.
5. The guard can be switched off and on inside one transaction (disable, change, `enable always`). No committed text ever sees that. The same holds for `drop trigger events_kept`.
6. A key column (`id`) is not among the fixed columns: a book's, a tool's, a maker's, a relationship's and a principal's id each changed freely. So did a service principal's `login`, which `fn_actor` matches on.
7. The owner can still write `os.events` directly, not through the writer, with any `look_failed`. MERGE with only an insert action is accepted.
8. A row guard given a column the table lacks, or limited by a WHEN clause, is silent until a row is touched. `end=` on a non-time column fails with `22007` at the first value.
9. The rows text now prints the first sequence of `os`: `sequence-position os.events_id_seq 4436 called t ascending t`.
10. An empty array in the payload (`{"a": []}`) is accepted too (same cause as D1).

## 4. What I could not measure, and why

- M2e through the test files themselves: their root is fixed to the repository's `db/` (`shape/fixtures/the-root.ts`), and changing it means editing a repository file. Reproduced by hand instead (above).
- M4g through `delivery-senders.ts`: importing the fixture chain loads vitest outside its runner and throws. I used my own client with the same sign-in source; it is not the fixture's readiness and delivery rules.
- M3d through a real signed-in API token: I used `set role authenticated` plus claims on an installer session, not a token through the data API.
- M2h's "is the guard still fired under replica": measured. I did not try every guarded table under replica — one each for `fn_fixed` and `fn_keep`.
- No full test battery was run: the brief allowed none beyond filtered runs, and none was needed for these measurements.
