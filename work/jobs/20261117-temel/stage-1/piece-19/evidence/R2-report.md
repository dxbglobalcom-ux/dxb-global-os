All paths are under `/home/dxb/DxB Global OS/`.

**1. The counts that move**

Every count below is hand-written. Most are verdict strings like `CHAIN_GREEN applied=N standing=N functions=N reference=N`. I counted them with `grep -rnE '\b(functions=(4|5)|standing=(11|13..18)|reference=(3|4)|applied=(6|11|13..16))\b'` and `grep -rlF` for each string. I mapped each file to its locks by reading the `protected` keys of `foundation/locks/piece-*.json` at HEAD (script in my scratch folder).

*Real chain, `standing=13 functions=4 reference=3`: 30 occurrences in 16 files.* Each holds 13 schema files, 4 function files and 3 vocabularies today.
- `principals/cases/the-chain-again.ts:20` "CHAIN_GREEN applied=0 standing=13 functions=4 reference=3" — lock piece-15
- `principals/upgraded.test.ts:33` "CHAIN_GREEN applied=6 standing=13 functions=4 reference=3" — lock 15. The 6 is the files after the anchor's seven.
- `principals/on-a-fresh-instance.test.ts:71-72` applied=13 — lock 15
- `snapshot/cases/clean.ts:72-73` applied=13 — lock 6
- `liveness/cases/the-chain-again.ts:32,52,65,74,85` applied=0 — lock 8
- `liveness/on-a-fresh-instance.test.ts:70-71` applied=13 — lock 8
- `workers/fixtures/the-rows-that-stand.ts:84` `DELIVERED = "CHAIN_GREEN applied=2 standing=13 …"` — lock 18
- `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts:60-61` applied=13 — lock 18
- `identity/the-ninth-file-on-a-fresh-instance.test.ts:123-125` applied=4 — lock 16
- `bench/the-ceo-step-proves-what-it-binds.test.ts:96-98,120` applied=5, then 0 — lock 1
- `separation/cases/text-clean.ts:16-17` applied=13 — lock 7
- `outside/cases/the-third-file-on-shapes.ts:145-146` applied=11 — lock 6
- `outside/cases/the-build.ts:110-111` applied=11 — lock 6
- `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts:64-65` applied=13 — lock 17
- `shape/cases/the-vocabularies.ts:25` `THE_RUN_AGAIN` applied=0 — lock 17
- `clock/on-a-platform-closed-to-public.test.ts:131-135` applied=8 — lock 10
- The same string also appears as a comment in `snapshot/fixtures/the-chains.ts:23-25` (10 locks).

*Fixture chains: the real 13 files plus the fixture's own. Each count moves by every new real file, function file and vocabulary.*
- `standing=15 functions=5 reference=4`, 6 files:
  - `snapshot/cases/the-vocabulary-extension-outside.ts:13`
  - `snapshot/cases/the-fixture.ts:63` (applied=2)
  - `snapshot/cases/routines-policies-grants.ts:80`
  - `snapshot/a-file-left-out.test.ts:89`
  - `upgrade/upgraded.test.ts:87` (applied=15)
  - `outside/cases/the-build.ts:133`
  - All lock 6.
- `snapshot/a-file-left-out.test.ts:48` "applied=14 standing=14 functions=5 reference=4" and `:82` "… standing=15 functions=5 reference=3" — lock 6
- `standing=16`: `upgrade/upgraded.test.ts:138`, `upgrade/clean.test.ts:56-57`, `outside/cases/the-build.ts:148` — lock 6
- `standing=17`: `upgrade/upgraded.test.ts:146`, `upgrade/clean.test.ts:70`, `outside/cases/the-build.ts:153` — lock 6
- `standing=18`: `outside/cases/pinned-limits.ts:49` — lock 6

*Other counts that move*
- `workers/fixtures/the-rows-that-stand.ts:92` `EQUAL_TODAY = "SNAPSHOT_EQUAL lines=1242"` (lock 18). This is the real snapshot's line count, measured with `wc -l`: 1242.
- Hand lists:
  - `snapshot/fixtures/the-chains.ts:40-54` `REAL_SCHEMA_FILES` (13 names), `:60` `REAL_REFERENCE_FILES` (3 names), `:66` `REAL_FUNCTION_FILES` (`fn_actor.sql`, `fn_is_ceo.sql`) — 10 locks: 6, 7, 8, 9, 10, 13, 15, 16, 17, 18
  - `snapshot/without-the-bench.test.ts:239` `expect(names).toEqual([...REAL_SCHEMA_FILES])` against `readChain(REAL_ROOT)`
  - same file `:246` the reference files must equal `REAL_REFERENCE_FILES`
  - same file `:257` the fixture function list `["count_parts.sql","fn_actor.sql","fn_is_ceo.sql","next_ticket.sql","parts_touch.sql"]` — lock 6
  - `auditor/fixtures/the-lists.ts`: "thirty-six relations" `RELATIONS` (lines 35-79) and "nine functions" `FUNCTIONS` (lines 88-98), checked against the snapshot's lines in `auditor/without-the-bench.test.ts:29-37` — lock 13
  - `liveness/cases/every-door-in-the-house-form.ts:70-75` `THE_REAL_CHAINS_DOORS` (four doors) and `:112-131` — lock 8
  - `auditor/fixtures/the-writes.ts:79-97` `ITS_OWN_ANSWER` / `ITS_OWN_DROP`, one entry per function — lock 13
- Upgrade description: `contracts/the-chain.md:302` "`0013` (`applied=6`)". This file is under no lock (checked).
- Do NOT move:
  - `workers/fixtures/the-rows-that-stand.ts:82` `AT_FILE_ELEVEN = "…applied=11 standing=11 functions=4 reference=3"`. Its root lists its files by name at `:31-49`.
  - the bench-command model's `files=3`, `pieces=12`, `lines=656/24/234`. `bench-command/fixtures/the-texts.ts:2-3` says they are "never the live texts … so that a chain that grows does not move a case".
- No `tables=` or `triggers=` count exists anywhere under `foundation/`; I grepped for them.

*Hand-written or generated?*
- Every `.ts` above and every snapshot, rows, outside and separation text is hand-written. `the-chain.md:246-247`: "A committed text is written by hand from the contract, never copied from what the code prints".
- `foundation/locks/piece-N.json` are generated by `pnpm foundation:lock <piece>` (`the-chain.md:344-345`).
- `foundation/locks/inventory.json` is hand-written. The lock tool only reads it (`lock/src/lockfile.ts:6-8`: "The lead's records").

**2. The snapshot**

*Where it lives and how it is checked*
- Committed text: `foundation/tests/snapshot/expected/real.snapshot.txt`, 1242 lines. Locks 6, 7, 8, 13, 18.
- Made by `foundation/chain/src/snapshot/*.ts`, in one `start transaction isolation level repeatable read, read only` (`snapshot/read.ts:21`) with ten settings fixed (`:29-38`), among them `timezone = 'UTC'` and `row_security = off`.
- Compared by `node foundation/chain/src/cli.ts snapshot --check <file>` → `SNAPSHOT_EQUAL lines=<n>` or `SNAPSHOT_RED …` (`the-chain.md:57`).
- Tests: `snapshot/cases/clean.ts:72-74` (B.1), plus the form and ledger checks in `snapshot/without-the-bench.test.ts:225-264`.

*What it prints for each kind (format from code, example lines from the text)*
- **Column**: `column os.relationships 6 starts_at type timestamp with time zone not-null t identity - generated - collation - default now()` (real.snapshot:102).
- **Check, key, foreign key**: one `constraint <rel> <name> type c|p|u|f deferrable … deferred … validated … def <pg_get_constraintdef>` line each (`relation-parts.ts:12-18`), e.g. real.snapshot:409-419.
- **Index**: `index <rel> valid … replident … clustered … def <pg_get_indexdef>` (`:22-28`).
- **Table comment**: `comment table os.X 00001|<text>`, numbered lines (`objects.ts:63-67`).
- **Table**: `relation os.X kind r owner os_owner persistence p rowsecurity f force f replident d options -` (real.snapshot:1189-1213). Row security flags are carried in this line.
- **Table grants**: eight `grant relation os.X to os_owner <PRIV> option f by os_owner default` lines.
- **Function**:
  - `function <regprocedure> kind … owner … language … returns … definer t|f volatility … strict … parallel … leakproof … cost … rows …` (`routines.ts:13-21`; real.snapshot:469-477)
  - `function-arguments` (`:24-27`)
  - `function-setting <sig> search_path=pg_catalog, pg_temp` (`:30-34`)
  - `function-body <sig> 00001|…`: the WHOLE body line by line, not a hash (`:37-40`; real.snapshot:484-501)
  - `grant function <sig> to <role> EXECUTE option f by os_owner stored` (real.snapshot:723-739)
  - `comment function …`
- **Trigger**: printed. The query (`relation-parts.ts:31-36`):
  ```
  select 'trigger ' || g.tgrelid::pg_catalog.regclass::pg_catalog.text || ' ' || pg_catalog.quote_ident(g.tgname)
         || ' enabled ' || g.tgenabled::pg_catalog.text || ' def ' || pg_catalog.pg_get_triggerdef(g.oid) as line
    from pg_catalog.pg_trigger g join pg_catalog.pg_class c on c.oid = g.tgrelid
   where ${OF_A_COVERED_RELATION} and not g.tgisinternal
  ```
  - Internal triggers print only when disabled (`:42-48`).
  - Rules print as `rule …` (`:51-56`).
  - **No trigger and no rule exists in `os` today.** `grep -c '^trigger'` on real.snapshot gives 0, and there are 0 `rule` lines.
  - The fixture text has one: `fixture.snapshot.txt:1320` `trigger os.parts parts_touch enabled O def CREATE TRIGGER parts_touch BEFORE INSERT OR UPDATE ON os.parts FOR EACH ROW EXECUTE FUNCTION os.parts_touch()`. `upgrade/expected/b.snapshot.txt:1336` has the same.
- **Policy**: `policy <rel> <name> cmd <c> permissive|restrictive to <roles>`, then `policy-using` / `policy-check` lines (`relation-parts.ts:62-79`). Today only on `realtime.messages` (real.snapshot:1162-1167).
- **Vocabulary rows**: `reference os.channel_kinds {"slug": "advertising"}` — one line per row via `to_jsonb`, for every table whose comment matches `/^vocabulary(?![\p{L}\p{N}_])/u` (`reference-and-ledger.ts:15-31,43-45`). There are 21 such lines today.
- Line-kind tally of real.snapshot (`awk '{print $1}' | sort | uniq -c`): column 259, constraint 170, grant 344, index 80, function 9, function-body 223, comment 29, reference 21, relation 36, ledger 14, trigger 0.

*The three hand-written texts with the seat-role comment lines*
- `snapshot/expected/real.snapshot.txt:286` (`os.seat_role_tools`) and `:287` (`os.seat_roles`)
- `snapshot/expected/fixture.snapshot.txt:305` / `:306`
- `upgrade/expected/b.snapshot.txt:308` / `:309`
- `workers/expected/the-chain-at-file-11.snapshot.txt` holds neither line: its ledger ends at 0011.
- The current comments are set at `db/schema/0012-who-works.sql:47` and `:62`. `stage-1/BUILD.md:684` asks piece 19's file to say them again "with 'declared'".

**3. Vocabularies**

Three exist today:
- `db/reference/relationship_kinds.json` (9 rows), `platforms.json` (2), `channel_kinds.json` (10).
- Their tables: `0010:61-65`, `0011:12-22`. Each is commented `'vocabulary: …'`.
- `the-chain.md:170-171`: "`db/reference/` holds three vocabularies since piece 17".
- The event catalogue would be the fourth. `PLAN.md:77` lists "Vocabularies the code owns — event types, …"; `stage-1/BUILD.md:344` says "`events` with its closed catalogue as a vocabulary".

How the chain applies one:
- It reads the files, sorted by code unit (`chain/src/passes.ts:101-102`).
- The pass runs after the schema files and the functions pass, in one transaction, as `set local role os_owner` (`reference-pass.ts:143-151`), with `row_security = off` and `timezone = 'UTC'` (`:14-20`).
- It judges each table (`reference-judgement.ts:98-109`): it must be an ordinary table of `os`, its comment must carry the mark, and "no reference onto it that writes". Every foreign key must be NO ACTION or RESTRICT (`:56-68`).
- It then adds and changes rows, removes the ones the file no longer holds in reverse order, and proves equality (`reference-pass.ts:161-176`).

The contract, `the-chain.md:164-176` (quoted):
> "*Vocabularies the code owns:* the file is the truth — a JSON array of objects that all carry the same keys … The pass refuses a table that is no ordinary table of `os`, is not marked, or has a reference onto it that writes. It adds the rows that are not there, changes those that read differently (as text, byte by byte), removes those whose key the file does not hold (`[]` empties the table) and proves the table equal to its file before it commits." … "On a clean build a vocabulary is empty while schema files run … so **no schema file relies on a row the reference pass gives, and none seeds a row that names one**. A row the schema itself names (`client`; `mail` and `web`, in a check) is not the file's to drop: taken out while no row uses it, it leaves silently, and a locked case holds it present."

Also `the-chain.md:106-107`: "A vocabulary's table carries a comment that begins with the word `vocabulary` … A reference onto a vocabulary is NO ACTION or RESTRICT."

How tests hold the rows:
- `shape/cases/the-vocabularies.ts:137-141`: each table equals its file read from `db/reference`, with `client`, `mail` and `web` held by name.
- Every row is also a `reference` line in the three hand-written snapshot texts (fixture chains carry `REAL_REFERENCE_FILES`, `the-chain.md:314-319`).
- `workers/fixtures/the-rows-that-stand.ts:58-66` pins the SHA-256 of the three files.

What happens to a removed word:
- If no row names it, it leaves at the next run (`the-vocabularies.ts:161`).
- If a row names it, the pass fails and the table keeps its rows (`:26-30`): `FAILED reference/relationship_kinds.json update or delete … violates foreign key constraint "relationships_kind_fkey" …`, then `CHAIN_RED reference-failed applied=0`.

**4. The function directory**

Order:
- Every file is applied on every run, alphabetically by code unit: "By code unit, so the order hangs on no locale" (`chain/src/passes.ts:101-102`).
- Each file runs as os_owner (`functions-pass.ts:67-75`), after EXECUTE grants other than the owner's are taken back (`functions-grants.ts:19-31`, `revoke execute on routine … cascade`).
- The file must make or replace exactly `os.<name>` and remove nothing (`functions-pass.ts:47-55`). Afterwards every routine in `os` must have a file, or it is an `orphan` / `second-signature` (`:81-86`).

What a function file must hold (quoted from `the-chain.md:124-162`):
- the name `^[a-z][a-z0-9_]{0,62}\.sql$`
- it begins with `create or replace function os.<name>(`
- "every further statement is a `revoke`, a `grant` or a `comment` said `on function os.<name>(…)`"
- "`security definer set search_path = pg_catalog, pg_temp`. No EXECUTE for PUBLIC"
- every relation and type is named with its schema; no SQL is built from an argument
- schema-file side (`:100-102`): "What needs a function when it is made — a trigger, a policy, a default, a view — gets it from the same schema file, in its first form, and the function has its file in `db/functions/` from the same commit."
- `passes/function-files-hold-their-function.test.ts:72-82` (lock 4) also requires `statementsOf(text).length > 1`, so every real function file needs at least one revoke, grant or comment.

What `0003-definer-functions-closed.sql` does (read whole):
- It runs once. Its loop touches only SECURITY DEFINER routines open to PUBLIC outside `os`, `os_chain` and schemas owned by os_owner (lines 24-29).
- Its lasting effect is line 54: `alter default privileges for role <installer> revoke execute on functions from public`.
- A function os_owner creates later — a trigger function or an invoker function included — is born closed to PUBLIC by `0002-os.sql:5-6` (`set role os_owner; alter default privileges revoke execute on functions from public`, said globally). 0003 itself does nothing to it.

How EXECUTE is granted today (all owner os_owner, plpgsql or sql, `security definer set search_path = pg_catalog, pg_temp`):
- `broadcast.sql:10-11`, `:30` `revoke all … from public`, no grant
- `fn_actor.sql:20-21`, `:43-44` granted to `os_engine, os_executor, os_intake`
- `fn_is_ceo.sql:6-7`, `:11-12` granted to `authenticated`. Its first form is made in `0009:17-23`.
- `liveness_beat.sql:7-8`, `:20-21` granted to the three resident logins
- Snapshot grant lines: real.snapshot:723-733.

What every function in `os` must meet:
- `liveness/cases/every-door-in-the-house-form.ts:18-63` (lock 8) reads every `pg_proc` row of `os`, none by name.
- Offences it reports: "it is not SECURITY DEFINER"; any search_path other than exactly `search_path=pg_catalog, pg_temp`; "PUBLIC may execute it"; "holds a grant option"; and, where a login holds EXECUTE, a pseudo-type, reg* or refcursor argument.
- Its expected list is the exact four doors (`:70-75`). A trigger function must therefore be a definer with the pinned path and no PUBLIC EXECUTE, and it must be added to that list.

**5. The broadcast**

Who may call it:
- Only os_owner. No one is granted it (`broadcast.sql:30`; snapshot:723).
- Tests: `broadcast/cases/door-who-may-call.ts:69` (the owner lands a row) and `:74` ("each of the four logins … and anon, authenticated and service_role … is 42501").

What makes it fail:
- Its own raises, each `22023`: a topic that is not `os:` plus at least one character (`broadcast.sql:16-18`), a null or empty event (`:20-21`), a payload that is not an object (`:23-24`). Cases: `door-refusals.ts:47,51,55`. The least it takes is `os:x` with `{}` (`:60`).
- `42501` when the calling session has `row_security = off` (`door-the-callers-session.ts:42`: "the trial door fails — 42501, the query would be affected by row security").
- `42501` when the send policies are dropped (`door-loud-where-the-platform-is-silent.ts:30`).
- The restrictive policy refuses other topics and payloads (`door-the-restrictive-policy.ts:58,62`; policies at `0005:15-20`).
- A rolled-back caller sends nothing (`door-the-callers-session.ts:31`).
- Day partition: `realtime.messages` is partitioned by day, and a direct insert into the day's partition is refused (`door-the-days-partition.ts:25`). I found no case or file saying what happens when the day's partition does not exist.
- Topic length and special characters in event names are NOT measured (see below).

What stage 0 left open (`stage-0/piece-14/OPEN-CONDITIONS.md`):
- row 112 "the tenant's limits"; 113 "a topic's length"; 114 "the caller's time zone deciding the row's day"; 115 "a door that sends holds a lock on the platform's table until it ends"
- row 118 "Stage 1 (the first sender): the envelope"; 119 "whether a failed send undoes the door's work (§4.2)"; 120 "a wake is sent with the statement NOTIFY, never pg_notify()"
- row 121 "whether an os: burst drops dxb: messages was not … which characters and event names the service treats specially was not measured"
- row 124 "os.broadcast does not fix row_security or the time zone itself … both are settled with the first door that sends" (NOT TAKEN)
- `PLAN.md:1695` and `:1710` carry the same items, assigned to "stage 1 — the first sender".
- `BUILD.md:344-349` lists piece 19's tests-first set: "a send that fails; the envelope, a burst, the event names and characters …, the topic's length, the row's day, the lock a sending door holds".

Is `os.broadcast` called from inside another function today? Yes:
- `os.trial_send` (`broadcast/fixtures/the-door.ts:35`: `begin perform os.broadcast(topic, event, payload); end`)
- `os.delivery_trial_send` (`broadcast/fixtures/delivery-senders.ts:103-107`)
- From inside a savepoint or exception block: no. Savepoints appear only on the test client's side (`the-door.ts:143-148`). A grep for `exception when` / `when others` found no function that calls `os.broadcast`.

**6. The tables the mechanism will guard**

All of them: owner os_owner, `rowsecurity f force f` (real.snapshot:1189-1213), exactly eight default owner grants each (counted), no trigger, no rule, no policy.

- **`os.channel_uses`** (`0011:42-60`)
  - Columns: id uuid PK, channel_id uuid not null → channels, company_id uuid not null → companies, serves text not null, client_id uuid, role text not null, starts_at timestamptz not null default now(), ends_at timestamptz.
  - Constraints: unique (company_id, id); FK (company_id, client_id) → clients (company_id, id); serves in ('client','own'); `(serves='client') = (client_id is not null)`; role in owner/manager/staff/reader; finite times; `ends_at > starts_at`.
  - Index `channel_uses_one_open … nulls not distinct where ends_at is null`.
  - BUILD:679 fixes channel, company, serves, client, role and start.
- **`os.contact_authorities`** (`0010:121-136`)
  - Columns: id PK, contact_id, relationship_id, party_id (all uuid not null), starts_at default now(), ends_at.
  - FKs (contact_id, party_id) → contacts and (relationship_id, party_id) → relationships; unique (id, relationship_id); finite; ends check; partial unique `one_open`.
- **`os.relationships`** (`0010:67-87`, plus `:99-100` the deferrable FK `relationships_client_fkey` → clients)
  - Columns: id, company_id, party_id, kind → relationship_kinds, client_id, starts_at default now(), ends_at.
  - Checks: client relationships never end (`relationships_client_check`); client_id equals id for clients only.
- **`os.books`** (`0013:29-42`): id, job_type_id, version int > 0, path, hash ^[0-9a-f]{64}$; unique (job_type_id, version), (id, job_type_id), (path). No time columns.
- **`os.book_tools`** (`0013:44-49`): PK (book_id, tool_id).
- **`os.model_makers`** (`0013:51-56`): id, slug unique.
- **`os.models`** (`0013:58-70`): id, maker_id, maker_ref, status, tier; unique (maker_id, maker_ref); `models_active_check`.
- **`os.tools`** (`0012:25-33`): id, slug unique `^[a-z][a-z0-9]*(_[a-z0-9]+)*$`, reach in door/machine; unique (id, reach).
- **`os.principals`** (`0008:11-34`, plus `0012:80-90`)
  - Columns in order: id, kind, login, sign_in, is_ceo default false, agent_id (column 6, added by 0012).
  - "The rule" is a **CHECK constraint**, `principals_stands_for_check`. 0008 wrote it at lines 18-23; 0012 drops it and adds it again at lines 83-90 (`case kind when 'service' … when 'human' … when 'agent' then agent_id is not null and login is null and sign_in is null else false end`). It is not a trigger and not a policy. It judges a row's shape, not change: the OPEN case accepts re-pointing agent_id.
  - Also: `principals_agent_id_key` unique, `_fkey` → agents, `principals_one_ceo` partial unique.
- Start and end column names: `starts_at` / `ends_at` on channel_uses, contact_authorities and relationships. Books, models, tools and principals have no time column.

**7. Cases named OPEN for piece 19**

Nine cases. Every one acts as os_owner — the installer session with `set local role os_owner`, through `actedOut` (`shape/fixtures/the-owners-acts.ts:98-111`) — in a rolled-back transaction, and asserts each act "accepted" and reads the rows back.

- `shape/cases/what-stays-open-until-piece-19.ts` (lock 17): 4 of 4 cases, registered at `shape/the-contacts-and-the-accounts-on-a-fresh-instance.test.ts:70`.
  - `:16` "T1.11 OPEN until piece 19's one mechanism (a use's client never changes …)": `update os.channel_uses set client_id = $2` (`:37`) is accepted, and a record on a table the case makes, `os.t1_11_by_use`, now reads the second client.
  - `:48` "(an authority's contact — the one who speaks — never changes)": `update os.contact_authorities set contact_id` (`:57`) is accepted.
  - `:65` "(an end is written once, when it takes effect — never ahead …) and stage 2's ending door": `ends_at = now() + interval '1 year'` (`:73`) and a second open use beside it are both accepted.
  - `:85` "(an end is set once)": the use's end moved to April and then cleared, and an authority's end cleared (`:95-98`), all accepted.
- `workers/cases/what-stays-open-once-written.ts` (lock 18): 3 of 3, registered at `workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts:67`.
  - `:19` "…holds a book's row whole …": a pinned version renumbered 9 and version 3 moved to another type (`:37-38`), on the case's own table `os.t14_9_jobs`.
  - `:49` "…a model's maker changed …": `maker_id`, then `maker_ref` (`:59-60`).
  - `:68` "…a tool's slug …": slug changed while its grant and need stand (`:79`).
- `workers/cases/what-stays-open.ts` (lock 18): 2 of 8, registered at the same test file `:66`.
  - `:61` "…a signed version's path and its hash changed …" (`:66-67`)
  - `:132` "(a principal's kind and agent, fixed once written …)": `set agent_id` and `set kind='human', agent_id=null` (`:143-144`)
- `workers/cases/what-a-part-will-point-at.ts` (lock 18): 0 of 2. Neither case is OPEN (`:27`, `:40`).
- `shape/cases/what-stays-open.ts` (lock 17): 0 of 7.

OPEN cases given to other pieces, not piece 19's:
- `shape/what-stays-open.ts:27`, `:42` → stage 2's ending door
- `:59` → none; it is "held as it is, by §7's reading"
- `:79`, `:91`, `:104` → stage 2's company door
- `:127` → stage 2's client door
- `workers/what-stays-open.ts:33`, `:47` → stage 2's lifecycle door
- `:75` → piece 24
- `:94` → stage 3's library
- `:114` → stage 2's policy doors
- `:155` → the runner of pieces 32/39 and stage 3's library

**8. Names**

- In `db/`, `grep -rniw` found none of the following names: `events, alerts, event_types, event_catalogue, emit, fn_emit, fn_tell, record_event, append_only, fn_append_only, no_change, fn_fixed, fixed_columns, set_once, raise_alert`. `tell` is used only as an English word in a comment (`0004:3`).
- In tests, `os.event_types` (77 hits) and `os.alerts` (3 hits) do exist, but only in throwaway databases with their own `create schema os`:
  - `passes/fixtures/pass-files.ts:5,36-42`; `passes/cases/reference-writes-elsewhere.ts:44,59`
  - `inAThrowawayDatabase` makes a separate database: `chain/fixtures/throwaway-database.ts:99-120`
  - They never stand beside the real chain. All the other candidate names have 0 hits.
- What the fixture chains own in `os` (read whole):
  - `snapshot/fixtures/chain/schema/9003-inside.sql`: table `kinds` (:5), `parts` (:11) with its identity sequence, sequence `ticket_seq` (:22), function and trigger `parts_touch` (:24-25), policies `parts_read` / `parts_write` (:28-29), view `parts_view` (:30), type `mood` (:31), domain `code` (:32), collation `bytes` (:33), index `parts_kind_idx` (:21)
  - `9004-outside.sql`: `count_parts` (:59), trigger `owned_touch` on `snap_elsewhere.owned` (:57)
  - functions `next_ticket.sql`, `count_parts.sql`, `parts_touch.sql`
  - `upgrade/fixtures/chain-b/schema/9005-grade-size-notes.sql`: `notes` (:17), `parts_code_idx` (:15)
  - variant `9006-rows-decide.sql`: `parts_grade_idx`
- The handover's list is confirmed. It is also written at `workers/without-the-bench.test.ts:21`: `["kinds", "parts", "parts_view", "notes", "ticket_seq", "mood", "next_ticket", "parts_touch", "code", "bytes", "count_parts"]`.
- Tests also plant short-lived objects on the bench's `os` (planted_*, sep_*, aud_*, trial_send, t1_11_by_use, t14_9_jobs, t1_6_parts). None of them uses a candidate name.

**9. How a piece's tests are laid out (workers as the model)**

Files and byte sizes, from `wc -c`:
- Tests: who-works-on-a-fresh-instance.test.ts 3792, the-menu-and-the-register… 3761, the-owner-alone-and-what-stays-open… 4387, the-agents-principal… 5274, the-change-over-rows-that-stand… 9520, a-rule-a-standing-row-breaks… 11288, a-check-that-judges-no-standing-row… 5236, the-rows-that-stand-without-the-bench 9844, without-the-bench 7477
- Cases (19 files): from what-a-book-needs.ts 3709 up to nobody-but-the-owner.ts 19602
- Fixtures: the-root.ts 836, the-workers.ts 8023, the-rows-that-stand.ts 19155, rows-a-case-commits.ts 4753
- Expected: the-chain-at-file-11.snapshot.txt 105022

How a case is registered:
- A case file exports `function x(aCase: Step)`. A `*.test.ts` imports it and calls it inside `describe`, after ordered set-up steps: `fresh`, then `chain up`, then `logins` (`who-works-on-a-fresh-instance.test.ts:24-64`).
- vitest picks up `**/*.test.ts` (`foundation/tests/vitest.config.ts:12`). The lock records each case.

How tests make data and connect:
- Keys: `keysOf` (`workers/fixtures/the-workers.ts:14`, pattern `…-0018-…`), `slugsOf` (:20), `theSeats` (:136), `inserted` (:51), `changed` (:62); shape's `company/party/relationship/use/theStore` (`shape/fixtures/the-shape.ts:63-144`).
- The chain root: `THE_ROOT`/`CHAIN_UP` (`workers/fixtures/the-root.ts:8-11`).
- As the installer: `onTheInstance` (`chain/fixtures/throwaway-database.ts:50`; LOGIN "postgres" at :20).
- As the owner: `asTheOwner` / `actedOut` / `committed` (`shape/fixtures/the-owners-acts.ts:98,108,120`); `asTheOwnerRolledBack` (`roles/fixtures/catalogue.ts:77`).
- As a service login: `asItself` (`liveness/fixtures/the-callers.ts:19`) → `asLogin(loginConnectionString(login))` (`roles/fixtures/tcp-logins.ts:41`).
- As him: `hisSession` / `signedIn` (`identity/fixtures/the-platform.ts:236,218`).

The red twin for a change to a table with rows (T3):
- The chain as it stood at file 11 is a hand-listed root: `theChainAtFileEleven()` builds it from `THE_ELEVEN_SCHEMA_FILES`, `THE_FOUR_FUNCTION_FILES` and `THE_THREE_VOCABULARY_FILES` (`the-rows-that-stand.ts:31-49,69-80`), with the files' bytes pinned at `:58-66`.
- Rows are then written, and the rows' text is taken.
- `aCopyOfTheWholeRoot(from, to)` copies the whole of `db/` and edits one line of 0012 (`:231-238`).
- The copy is delivered, and the test expects `FAILED_AT_0012` (`:228`) or a red snapshot.

Where a new file must be learned:
- Snapshot side: `REAL_SCHEMA_FILES` / `REAL_REFERENCE_FILES` / `REAL_FUNCTION_FILES` (`snapshot/fixtures/the-chains.ts:40-66`) and `dropTheRealChainsDoors` (`snapshot/fixtures/changes.ts:35-39`).
- Upgrade side: its roots are built from `fixtureRoot()` (`upgrade/fixtures/the-roots.ts:50-59`). The real upgrade uses `principals/upgraded.test.ts:33`. The anchor is `upgrade/real/from.txt` = a32292c9.

Helpers a new directory can reuse:
- `orderedSteps` `bench/fixtures/ordered-steps.ts:10`
- `command`, `removeTheInstanceAndProveItGone`, `tail` `bench/fixtures/real-bench.ts:51,81,69`
- `chainCommand` `chain/fixtures/command.ts:39`
- `valueOf`/`columnOf`/`standingOf` `chain/fixtures/looking.ts:6,15,63`
- `chainRoot`/`emptyDirectory`/`removeTheChainRoots` `chain/fixtures/chain-on-disk.ts:20,10,28`
- `guarded`/`logins`/`tailOf` `roles/fixtures/bench-command.ts:81,31,48`
- `REAL_ROOT` and the time limits `roles/fixtures/the-run.ts:9,25-28`
- `answerOnItsOwn`/`rolledBack`/`whoIs`/`refusedAtTheSchema` `separation/fixtures/attempts-forms.ts:117,142,164,44`
- `inTheOwnersSession`/`theOwnerSays` `liveness/fixtures/the-table.ts:30,55`
- `check`/`expectEqual`/`expectRedBy`/`shown` `snapshot/fixtures/the-check.ts:17,40,68,37`
- `asTheInstaller`/`asTheOwner` `snapshot/fixtures/changes.ts:13,26`
- `keptSaid` `upgrade/fixtures/the-rows.ts`
- `committedWhole`/`removedByKey` `workers/fixtures/rows-a-case-commits.ts:51,72`
- `makeTheDoor`/`aRowInto`/`asTheRole` `broadcast/fixtures/the-door.ts`

Hand-written code files over 17,000 bytes (`find -size +17000c`, foundation/ and db/):
- `bench-command/src/command.ts` 17051
- `tests/bench/the-ceo-step.test.ts` 17206
- `tests/bench-command/fixtures/the-world.ts` 17267
- `seat/src/session.ts` 17386
- `tests/shape/cases/the-vocabularies.ts` 17794
- `tests/auditor/fixtures/the-lists.ts` 17820
- `tests/bench-command/the-upgrade.test.ts` 17902
- `tests/bench/fixtures/real-bench.ts` 18172
- `tests/bench/closed-to-the-environment.test.ts` 18255
- `tests/bench/pure-decisions.test.ts` 18659
- `tests/shape/cases/nobody-but-the-owner.ts` 18784
- `tests/passes/read-passes.test.ts` 18801
- `tests/workers/fixtures/the-rows-that-stand.ts` 19155
- `tests/workers/cases/nobody-but-the-owner.ts` 19602
- `tests/bench-command/fixtures/the-run.ts` 19962
- Not counted:
  - `db/schema/0006-clock.sql` (18977): the clock library's own text — its header says "Not one byte of it is ours".
  - `bench/supabase/config.toml` (19159): a config file.
  - `scripts/` files: no `foundation:` command points there (`package.json:14-22`).

**10. The locks a new chain file moves**

- Commit `e65b385b` (the code commit) touched only `db/schema/0012-who-works.sql` and `0013-the-menu-and-the-register.sql`.
- Commit `28b72b62` (the tests commit) touched 89 files. Outside `tests/workers` and `locks/` there are 47. Grouped by which locks protect them (lock JSON at that commit):
  - Lock 6 (14 files): `outside/cases/{pinned-limits,the-build,the-texts,the-third-file-on-shapes}.ts`, `snapshot/{a-file-left-out.test,without-the-bench.test}.ts`, `snapshot/cases/{clean,routines-policies-grants,the-fixture,the-vocabulary-extension-outside}.ts`, `upgrade/cases/{after-c5,the-texts}.ts`, `upgrade/{clean,upgraded}.test.ts`
  - Locks 6+7: `upgrade/expected/{a.rows,b.rows,b.snapshot}.txt`
  - Locks 6+7+8+13+18: `snapshot/expected/{fixture,real}.snapshot.txt`
  - Locks 6+7+8+13+15+18: `upgrade/fixtures/the-roots.ts`
  - Locks 6+7+8+9+10+13+15+16+17+18: `snapshot/fixtures/the-chains.ts`
  - Lock 7: `separation/cases/text-clean.ts`
  - Lock 8: `liveness/cases/the-chain-again.ts`, `liveness/on-a-fresh-instance.test.ts`
  - Lock 1: `bench/the-ceo-step-proves-what-it-binds.test.ts`
  - Lock 10: `clock/on-a-platform-closed-to-public.test.ts`
  - Lock 13: `auditor/cases/{before-the-call,who-it-is}.ts`, `auditor/fixtures/{the-growth,the-lists,the-rows}.ts`, `auditor/without-the-bench.test.ts`
  - Lock 15: `principals/cases/{no-service-row-shadows-him,the-chain-again,the-comparison-goes-red,the-tables-rules}.ts`, `principals/{on-a-fresh-instance,upgraded}.test.ts`
  - Locks 15+18: `principals/expected/real.{clean.rows,upgrade.difference,upgraded.rows}.txt`
  - Locks 1+15+16+17+18: `principals/fixtures/{the-claims,the-principals}.ts`
  - Lock 16: `identity/the-ninth-file-on-a-fresh-instance.test.ts`
  - Lock 17: `shape/cases/{nobody-but-the-owner,the-vocabularies}.ts`, `shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts`
- Total 47, which matches the Done note's file count. But the lock files rewritten in that commit are eleven (1, 6, 7, 8, 9, 10, 13, 15, 16, 17, 18): ten earlier locks plus piece 18's own. That is not "nine" — I did not find what the note counted as nine.
- What piece 19 adds beyond that list, because it brings a door, a trigger function and a vocabulary:
  - `liveness/cases/every-door-in-the-house-form.ts` (lock 8)
  - `auditor/fixtures/the-writes.ts` (lock 13)
  - `snapshot/fixtures/changes.ts` (10 locks)
  - `shape/cases/what-stays-open-until-piece-19.ts` and `neither-without-the-other.ts` (lock 17)
  - `workers/cases/{what-stays-open,what-stays-open-once-written,what-a-job-will-point-at,the-agents-principal}.ts`, `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts`, `workers/fixtures/the-rows-that-stand.ts` (lock 18)
  - `passes/answer.test.ts` spells only a unit fixture and does not move.

**11. The topic and the clock**

Topics today:
- Only test topics: `os:x`, `os:t1-…` (broadcast cases), `` `os:${aTopicName()}` `` = `os:delivery-<mark>` (`broadcast/fixtures/delivery-senders.ts:24`), `os:identity`, `os:no-bench`.
- The read rule matches `realtime.topic() like 'os:_%'` (`0005:14`, `0009:29`).
- No topic names a job. There is no liveness topic: `liveness_beat` broadcasts nothing (`db/functions/liveness_beat.sql`). Grep for `os:job|os:liveness` found nothing.

Time sources in `os`:
- `now()` as the default of `starts_at` on relationships (`0010:73`), contact_authorities (`0010:126`) and channel_uses (`0011:49`).
- `pg_catalog.clock_timestamp()` in `liveness_beat.sql:12`.
- `os` has no clock function of its own.
- `os_clock` (the library) uses `now()` defaults, and `clock_timestamp()` only for `bam.created_on` (`0006:98-101`).
- `foundation/clock/src/index.ts` only opens the library (`CLOCK_SCHEMA = "os_clock"`, version 36). It gives `os` no time function.
- Tests read the server clock through `serverClock` (`chain/fixtures/looking.ts:12`, `select clock_timestamp()::text`).
- The snapshot and the reference pass both fix `timezone = 'UTC'` (`snapshot/read.ts:31`; `reference-pass.ts:17`).
- The broadcast row's day follows the caller's time zone (OPEN row 114). Nothing in the files I read measured it.

**What I read, and what I could not establish**
- Read whole:
  - the brief
  - `db/schema/0001-0005`, `0007-0013`; `db/functions/*.sql`; `db/reference/*.json`
  - `foundation/contracts/the-chain.md`
  - `chain/src/{disk,functions-pass,passes}.ts`, `snapshot/{relation-parts,routines,objects,reference-and-ledger}.ts`
  - the five case files named in (7)
  - `workers/who-works-on-a-fresh-instance.test.ts`, `workers/fixtures/the-root.ts`, `tests/vitest.config.ts`
  - `snapshot/fixtures/{the-chains,changes}.ts`
  - every fixture-chain `.sql` file
- Everything else I read by search or in ranges, including `0006-clock.sql` (header plus grep), `PLAN.md`, `BUILD.md`, `OPEN-CONDITIONS.md`, and the lock JSON files (parsed).
- Not established:
  - what `os.broadcast` does when the day's partition is missing
  - the topic-length limit
  - the event names and characters the realtime service treats specially (OPEN-CONDITIONS rows 113 and 121)
  - what the "nine locks" in piece 18's Done note counted
- I ran no test, bench or database.

**TRAPS**
1. `liveness/cases/every-door-in-the-house-form.ts:70-75` expects exactly four doors, and every `os` function must be a definer with `search_path=pg_catalog, pg_temp` and no PUBLIC EXECUTE. Trigger functions are included.
2. `snapshot/without-the-bench.test.ts:239,246,257` require the schema and reference files to equal the hand lists exactly, and the fixture's function files to equal a 5-name list.
3. A trigger's function cannot be dropped while its trigger stands (`2BP01`, as `0009`'s policy already shows for `fn_is_ceo`), so `dropTheRealChainsDoors` cannot drop it. On a clean fixture build, a function a schema file makes in `os` is an `orphan` unless the fixture chain carries its file (`the-chain.md:337`; `the-chains.ts:16-25`).
4. The auditor (lock 13):
   - plants a row in every table and deletes it by key (`auditor/fixtures/the-rows.ts:98-126`), so an append-only `events`/`alerts` refuses the take-out;
   - expects the owner's `truncate <name> cascade` to be "allowed" (`the-writes.ts:59`);
   - calls every function with NULL arguments (`:79-88`), and a trigger function cannot be called directly;
   - expects no relation of the three schemas to have row security on or forced, and no policy on one (`auditor/cases/before-the-call.ts:66-69`).
5. A BEFORE trigger raises before CHECK and foreign-key checks are evaluated. That is PostgreSQL behaviour, not measured on this bench. These cases expect the constraint's error on a column piece 19 fixes:
   - `shape/cases/neither-without-the-other.ts:109-110` (relationships.kind → `23514`/`23503`)
   - `workers/cases/what-a-job-will-point-at.ts:57` (books.job_type_id → `23503 t1_9_jobs_fkey`)
   - `workers/cases/the-agents-principal.ts:62` and `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts:113` (principals.agent_id null→value → `23514 principals_stands_for_check`)
6. Deletes must stay possible on the guarded tables. Owner deletes of relationships, principals and books are expected in `shape/fixtures/the-shape.ts:134`, `shape/cases/what-stays-open.ts:138-139`, `principals/cases/the-chain-again.ts:47` and `workers/cases/what-stays-open.ts:104`. `bench/src/ceo.ts:94` updates `principals.sign_in`.
7. `os.broadcast` raises `42501` when the caller's session has `row_security = off` (`door-the-callers-session.ts:42`) and raises `22023` on a bad topic, event or payload. The writer must catch these or the caller's work is undone.
8. On a clean build the vocabulary is empty while schema files run (`the-chain.md:172-173`), so no schema file may seed an event. A word an event row names can never be removed: the pass fails `CHAIN_RED reference-failed`.
9. T3's twins copy the whole of `db/` (`the-rows-that-stand.ts:231-238`), so `DELIVERED` (`:84`) and `EQUAL_TODAY` lines=1242 (`:92`) move. If `broadcast.sql` or any existing function or vocabulary file changes, its pinned hash at `:58-66` breaks the file-11 root.
10. Every real function file needs at least two statements (`passes/function-files-hold-their-function.test.ts:81`). Changing the seat-role comments moves one line in each of the three snapshot texts (item 2).