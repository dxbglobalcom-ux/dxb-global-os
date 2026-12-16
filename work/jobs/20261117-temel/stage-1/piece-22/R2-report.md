**Report for the B85 piece 22 desk: what the chain gives it to stand on today**

The desk would be the first door that reads content for a caller. The chain has no place to put that content yet: no column for a spec, its version, its inputs or a result. No read door exists, there is no row-level security, and there is no grant of any kind to another client's data. The most binding traps are locked cases in pieces 20 and 21 that list exact row shapes, keys and event words.

**What I read and what I only searched.** I read whole: `foundation/contracts/the-chain.md`, schema files 0001, 0002 and 0008–0017, and function files fn_run_may_act, fn_run_over, fn_look, fn_keep, run_claim, part_transition, fn_actor, fn_event, fn_is_ceo and run_end. I diffed fn_moved against 0016 (same body). Partly read: the openings of attempt_start, call_start and job_transition, the openings and closings of fn_fixed and fn_moved, and the three piece-21 commits (file lists only, plus parts of the 6e12126f diff). Searched only: the test fixtures and cases named below, the lock files, `real.snapshot.txt` and `move-texts.py`. Not read: the runner's source (`foundation/chain/src`), the snapshot generator, schema 0003–0007 beyond a search for grants, engine_sweep, the job_transition body, attempt_end, call_end, run_renew, engine_start, broadcast and liveness_beat. Nothing failed. I started no server and changed no file.

## 1. Tables

- **os.jobs** (`db/schema/0016-jobs-parts-and-the-law.sql:11-47`)
  - Columns: id (primary key), company_id (not null, key onto companies, RESTRICT), client_id, own (generated as `client_id is null`), job_type_id, book_id, came_through, giver_id, owner_id, value_tier, priority, due_at, wake_at, not_after, status, waits_on, status_event_id.
  - Unique: (company_id, id), (id, own), (id, client_id) (:29-31).
  - Keys: (company_id, client_id) onto clients(company_id, id); (book_id, job_type_id) onto books (:32-33).
  - Checks on came_through, value_tier, status, waits_on and the times (:34-46).
  - Triggers: jobs_fixed holds id, company_id, client_id, job_type_id, book_id, came_through and giver_id (:190); jobs_kept refuses delete and truncate (:194); jobs_moved is fn_moved('job','received') (:198). All are `enable always`.
- **os.parts** (`0016:50-85`, plus `0017:18-23`)
  - Columns: id (primary key), job_id, company_id, kind, origin, reason (≤500 characters when called), rule (≤64), mandatory, lane, seat_role_id, agent_id, wake_at, not_after, status, status_event_id. 0017 added attempts and cap as int4, not null, with no default left (`0017:19-22`).
  - Unique (job_id, id) (:66). Keys: (company_id, job_id) onto jobs(company_id, id); (agent_id, seat_role_id) onto agents (:67-68).
  - Index parts_ready_idx on (lane) where status = 'ready' (`0017:23`).
  - Triggers: parts_fixed holds id, job_id, company_id, kind, origin, reason, rule, mandatory, lane and seat_role_id (:202); parts_kept refuses delete and truncate (:206); parts_moved is fn_moved('part','waiting') (:210).
- **os.part_dependencies** (`0016:88-99`)
  - Columns: part_id, needs_id, job_id. Primary key (part_id, needs_id).
  - Both ends are keyed by (job_id, x) onto parts(job_id, id), so a dependency stays inside one job. A check refuses part_id = needs_id. Index on (needs_id, part_id).
  - Trigger part_dependencies_kept refuses update, delete and truncate (:214).
- **os.runs** (`0017:45-86`)
  - Columns: id (primary key), job_id, part_id, number, agent_id, opened_by, life, claimed_at, renewed_at, renewed_look, ended_at, outcome.
  - Keys: (job_id, part_id) onto parts(job_id, id); agent_id onto agents; opened_by onto engines(principal_id). All RESTRICT.
  - Unique: only (part_id, number) (:61), plus the partial unique index runs_one_open_idx on (part_id) where ended_at is null (:71).
  - **There is no unique (job_id, id) on os.runs**, and no company_id or client_id column.
  - Triggers: runs_fixed (insert or update; holds id … claimed_at and `end=ended_at`) (:75); runs_over_fixed (when old.ended_at is not null; holds outcome, renewed_at and renewed_look) (:80); runs_kept (:84).
- **os.events** (`0015:37-63`, plus `0016:101-114` and `0017:90-92`)
  - Columns: id (bigint identity), happened_at, type (key onto event_types), actor_id, company_id, client_id, payload, look_failed, job_id, part_id, own (generated), run_id.
  - Payload check: a flat object, strings of at most 64 characters, at most 1024 bytes (`0015:49-56`).
  - Keys: (company_id, job_id) onto jobs(company_id, id); (job_id, own) onto jobs(id, own); (job_id, client_id) onto jobs(id, client_id); (job_id, part_id) onto parts(job_id, id); (company_id, client_id) onto clients; run_id onto runs(id) (`0016:107-112`, `0017:92`).
  - Trigger events_kept refuses update, delete and truncate.
- **os.companies** (`0010:15-30`): id (primary key), slug (unique), name, kind, currency, jurisdiction. Unique (id, kind); one holding row (companies_one_root). **No trigger.**
- **os.clients** (`0010:89-101`): id, company_id, party_id, kind = 'client'. Unique (company_id, id). Its key onto relationships was remade with ON DELETE RESTRICT (`0014:97-99`). **No trigger.**

**The key pattern for a table that hangs from a job, by the events example:** (company_id, job_id) onto jobs(company_id, id), plus (job_id, own) onto jobs(id, own), plus (job_id, client_id) onto jobs(id, client_id), plus (job_id, part_id) onto parts(job_id, id). Why the own pair is needed is written at `0016:4-5`: a key on client_id says nothing when client_id is null. A run can only be keyed by run_id alone. Today's events_run_fkey is (run_id) only, and the comment says an event may name a run of another job (`0017:88-89`).

## 2. Functions

Every function below is `security definer set search_path = pg_catalog, pg_temp`. Every file revokes all from public. Grants are what each file says.

- **fn_keep() returns trigger** (`fn_keep.sql:10-23`). Granted to no one. It raises `trigger_protocol_violated` unless it hangs BEFORE, per statement, on update, delete or truncate; otherwise it always raises restrict_violation. It takes no lock.
- **fn_fixed() returns trigger** (`0014:16-63`, the same text as `fn_fixed.sql`). AFTER, per row, on insert or update. A column named plainly may not change; an `end=` column is written once and never ahead of `clock_timestamp()` (restrict_violation).
- **fn_moved() returns trigger** (`0016:122-188`, `fn_moved.sql:8`). A row is born in its first status with a null event. After that, status, event number and waits_on change only with an event of the right type, job and part, whose payload carries the matching `from`, written by this transaction within 24 hours. Otherwise restrict_violation.
- **fn_look(topic text) returns text** (`fn_look.sql:14-37`). Also sets `row_security = on` and `timezone = 'UTC'`. Granted to no one. It raises 22023 when the topic is not `os:_%`. It sends through os.broadcast under a 250 ms lock timeout and catches every error except class 40, answering the error code, or null on success. **Its header already names "a desk entry" as a write that is no event and calls fn_look for itself (:6-7).**
- **fn_run_may_act(run uuid) returns table(job uuid, part uuid, actor uuid)** (`fn_run_may_act.sql:6-56`). Granted to no one.
  - Raises 22023 for a null run or a run with no row. Raises OS001 `law.read_committed`. Raises 42501 when there is no principal.
  - Locks **the run only**, `for no key update` (:26), and does not touch the job.
  - Then raises OS001 `run.not_yours` (opened_by ≠ caller), `run.not_current` (ended, or the engine's life has changed), `run.job_ended`, `run.agent_not_active`.
  - The actor it answers is the agent's principal, or opened_by when the run has no agent (:30).
- **fn_run_over(run uuid, outcome text) returns table(ended_as text, became text)** (`fn_run_over.sql:3-103`). Granted to no one.
  - Lock order: reads the job key without a lock, then the job `for no key update`, then the run (:36-37).
  - Raises: 22023, read_committed, 42501, `run.not_yours`, `run.not_current`.
  - Writes ended_at and outcome, then calls part_transition, then adds to attempts when the outcome is broken or lost.
- **run_claim(lane text, life int8) returns table(answer, run, job, part, agent)** (`run_claim.sql:4-137`). Also sets `lock_timeout = '1s'`. Granted to os_engine.
  - Raises 22023, read_committed, 42501, OS001 `engine.not_started`, `engine.life_over`.
  - Locks the job with `skip locked`, falling back to one bounded wait. Answers `nothing`, `again` or `taken`.
  - Inserts the run, then may call job_transition(…, 'working'), then part_transition(…, 'working').
- **part_transition(part uuid, status text, actor uuid, run uuid) returns int8** (`part_transition.sql:8-147`). Granted to no one.
  - Lock order: the job, then the affected parts in order of id (:36, :104).
  - Refusals: OS001 `part.job_ended`, `no_such_move`, `job_not_routed`, `no_open_run`, `run_open`, `result_in_use`, `dependency_broken`, `dependency_not_done`.
  - Writes status, status_event_id and (on a reset) attempts. Sends `notify os_wake` when a part becomes ready. Returns the requested move's event number.

## 3. How identity and authority reach a door today

- `fn_actor()` (`fn_actor.sql:20-45`, granted to os_engine, os_executor and os_intake): the platform's two logins (authenticator, supabase_admin) map a JWT `sub` to a human principal. Every other login maps `session_user` to a service principal.
- Seats (agents) have no login. A seat acts only through os_engine's run. Its identity is `runs.agent_id`, joined to its principal (`fn_run_may_act.sql:30-38`). From the run come the job and the part; from the job come company_id and client_id (`fn_event.sql:49`).
- Grants (`grep grant`, and contract §4): os_engine holds the 9 run doors, fn_actor and liveness_beat. os_executor and os_intake hold fn_actor and liveness_beat. os_reader holds nothing. authenticated holds fn_is_ceo only.
- No login holds any os table. Row security is off on all 36 os relations (snapshot: `grep -c "rowsecurity t"` gives 0). The only policies are on realtime.messages (`0005:13-18`).
- **Nothing like a grant to another client's data, or to the company's own job, exists.** The closest things are `jobs.own` (`0016:15`), `channel_uses.serves 'own'|'client'` (`0011:46-54`) and `contact_authorities`, which is about a contact speaking for a party (`0010:121`). The 34 `create table os.*` statements include no access or grant table.
- No door today reads content back to a caller. run_claim returns ids only.

## 4. Spec, version, named inputs, result

**None of these exists.** os.parts has no column for a spec, its version, its inputs or a result (`0016:50-85`, `0017:18-21`). A search of db/ for "spec", "desk" and "result" finds only comments and variable names.

The only versioned text is the job's pinned book: `jobs.book_id`/`job_type_id` onto `books(id, job_type_id)`, where books holds version int, path text and hash text (`0013:29-41`).

The closest "result" is `runs.outcome`, a word from a closed list (`0017:67-68`). An event payload cannot carry content (1024 bytes, flat, 64-character strings; `0015:49-56`).

No door inserts jobs or parts. Only test fixtures do (`grep insert into os.(jobs|parts)` over db/ finds nothing).

## 5. Files a new chain piece touches (by piece 21)

- **Code commit 08c98a8f:** `db/schema/0017-runs-and-the-claim.sql`, plus one `db/functions/&lt;name&gt;.sql` per new or changed door (11 new, 3 changed).
- **Contract:** the-chain.md is updated in the records commit fcaf13a0, not in the code commit.
- **Cases commit 1b987b23, before any file:** a new directory `foundation/tests/runs/` holding `on-a-fresh-instance.test.ts`, `without-the-bench.test.ts`, `five-workers.test.ts`, `cases/*.ts` and `fixtures/{instance,source,stage,explanation}.ts`. Also `foundation/locks/piece-21.json` (dirs `["foundation/tests/runs"]`, 213 cases) and its row in `foundation/locks/inventory.json`.
- **Moving commit 6e12126f, every lock made again (89 files):**
  - `snapshot/expected/real.snapshot.txt` and `fixture.snapshot.txt`; `upgrade/expected/b.snapshot.txt`.
  - `snapshot/fixtures/the-chains.ts`: `REAL_SCHEMA_FILES` (:39-57), plus a door list like `THE_RUN_DOORS` (:125-151) in two spellings.
  - `snapshot/fixtures/changes.ts` `dropTheRealChainsDoors` (:32-36).
  - Auditor fixtures: `the-lists.ts` (relations), `the-routines.ts`, `the-rows.ts`, `the-kept-rows.ts`, `the-keepers.ts`, `the-writes.ts` (each door's refusal to a null call).
  - `liveness/cases/every-door-in-the-house-form.ts`; the definer count in `separation/cases/text-definer.ts` (17 became 28).
  - `principals/upgraded.test.ts:33`, today `CHAIN_GREEN applied=10 standing=17 functions=22 reference=4`.
  - The `applied=`/`functions=` counts across the directories.
  - All 21 lock JSON files.
- Mechanical lines are moved by `work/jobs/20261117-temel/stage-1/tools/move-texts.py` (its `RUNS` table is at :37).

## 6. Traps, as facts from the code

1. **A unique (job_id, id) on os.runs breaks piece 21.** `runs/cases/structure.ts:117-135` lists every primary, unique and foreign key on runs exactly. The same case lists the keys onto runs' run_id from events. The columns case also checks parts' attempts and cap and events.run_id by name.
2. **Any new key or unique on jobs, parts or part_dependencies, any trigger on them, or any new key on events breaks piece 20.** `law/cases/fixed.ts:114-133` holds the exact triggers, keys and uniques of those tables, and every events key except type and actor.
3. **Any new column on os.parts or os.jobs breaks piece 20, even a nullable one.** `law/fixtures/work.ts:103-109` compares the whole `to_jsonb(row)` with the expected row. A not-null column with no default also fails the column-explicit part inserts in `auditor/fixtures/the-kept-rows.ts:47`, `tells/the-claim-over-file-sixteen…:101` and `law/fixtures/work.ts:96-100`.
4. **A new event word breaks piece 20.** `law/without-the-bench.test.ts:270-273` holds that event_types.json has exactly the 13 move words. Also, any literal in another file that spells one of those 13 words (for example `'part.done'`) is an offence (`law/fixtures/source.ts:164, 222, 227-236`), and a fn_event call outside the law doors must name its type as a plain literal (:199-203).
5. **Writing parts or runs from a desk door is refused.** Readers scan every file in db/functions and db/schema: only run_claim inserts runs; only fn_run_over writes ended_at and outcome; only part_transition writes status; and so on (`runs/fixtures/source.ts:14-24`, `runs/without-the-bench.test.ts:164-172`). In a function file, `execute` (other than `execute on`), `format(`, `query_to_xml(`, `ts_stat(` and `U&amp;"` are offences (`tells/fixtures/reading-a-function-file.ts:210-220`). A schema file may not write os.events (`law/fixtures/source.ts:240`).
6. **A table named `os.notes` is not allowed.** The fixture chains own `notes`, as well as `kinds`, `widgets` and the rest (contract `the-chain.md:402-404`).
7. **The "what is in force" layer cannot be an update of a kept log.** fn_keep on update refuses the statement for everyone, and `insert … on conflict do update` is refused even when the update half is unused (contract :137-141).
8. **fn_run_may_act refuses a run that has ended** (`run.not_current`). A seat therefore reads only during its own open run. The runs of the parts it depends on are all ended. A run with no agent (studio or machine lane) acts as the service principal (`fn_run_may_act.sql:30`).
9. **The lock order is fixed:** engine, job, run, parts by id, then attempts and calls. A door whose effect needs the job takes the job before it calls fn_run_may_act (contract :204-213). fn_run_may_act itself locks only the run (:26).
10. **A door granted to authenticated becomes a second definer line.** Today fn_is_ceo is the only one (`separation/cases/text-definer.ts`). A door granted to any login may take no reg*, pseudo-type or domain parameter (contract :191-192, :217-223).
11. **jsonb is the only JSON column kind with snapshot lines.** A `json` column, or any kind the texts have no lines for, must first get its reading in the piece's own contract (contract :419-420).
12. **Every grant comes from the file.** The functions pass takes back every EXECUTE before applying a file (contract :177-182). An os.liveness or principals row is written only for a new login (contract :114-117).
