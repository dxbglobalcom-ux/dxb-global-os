# R2 report for piece 21: the facts at the files

I measured everything below by reading files and running grep, wc, sha256sum, git and small read-only Python scripts. I ran no test, no bench command, no `foundation:*` script and no database, and I changed no file. My only scratch files are in `/tmp/r2/` and `/tmp/r2_locks.py`. `R` stands for `/home/dxb/DxB Global OS`. Anything not taken from a file or a command is marked **UNVERIFIED**.

What the piece is, at its place: `R/work/jobs/20261117-temel/stage-1/BUILD.md:432-448`. The paragraph of 2026-12-15 is lines 442-448. What piece 20 handed to piece 21 is in the §11 table at `BUILD.md:760, 769, 777, 783`, the same text as SPEC-20 §8, row 21 (`piece-20/SPEC.md:648`).

---

## 1. The law as it stands, for whoever calls it

### `os.part_transition(part uuid, status text, actor uuid) returns int8`
File: `R/db/functions/part_transition.sql`. Signature at :8. SECURITY DEFINER with `search_path = pg_catalog, pg_temp` (:9). EXECUTE is revoked from PUBLIC and the file grants it to nobody (:122).

**What it checks, in this order:**
1. **The call's shape.** A null part, actor or status, or a status that is not one of the six words → `22023` "name a part, a valid status and an actor" (:24-27).
2. **Isolation.** Anything other than `read committed` → `OS001` `law.read_committed` (:28-30).
3. **Finding the row.** It reads the part's `job_id` with **no lock** (:32). It then takes `for no key update` on the job row (:33). If that finds no row → `22023` "the part has no job to lock" (:34-36). It reads the job and part status again after the lock (:37-39). If that finds nothing → `22023` "the job has no such part" (:40-42).
4. **Ended job.** Job is `delivered`, `closed`, `cancelled` or `failed` → `OS001` `part.job_ended` (:44-46).
5. **The pair of statuses.** Allowed: waiting→ready; ready→working; working→ready/done/failed/waiting/blocked; failed/done/blocked→waiting. Anything else → `OS001` `part.no_such_move` (:47-54).
6. **Routing.** `working` asked while the job is `received` → `OS001` `part.job_not_routed` (:56-58).
7. **Taking a result back.** `done→waiting` while a direct dependent is `working` or `done` → `OS001` `part.result_in_use` (:59-64).
8. **Broken dependency.** Leaving `failed` or `blocked` while a dependency is `failed` or `blocked` → `OS001` `part.dependency_broken` (:65-70).
9. **"May be ready".** Arriving at `ready` or `working` with any dependency not `done`. For the asked part → `OS001` `part.dependency_not_done`. A dependent that fails this check is skipped (`continue`) (:97-107).

**Locks, in order:**
- The job row, `for no key update` (:33).
- Then every affected part, `for no key update of p`, ordered by `p.id`, in one statement (:76-90). The set is the asked part plus its dependents. A failure (`blocked`) follows dependents recursively; `ready` or `waiting` follows direct dependents only (:72-88).
- Inside each `fn_event` call there is also the "look" insert, bounded by `lock_timeout = 250ms` (`fn_look.sql:24`).

**Events:**
- One per moved row, written by `os.fn_event('part.'||arriving, actor, null, null, null, moving, payload, false)` (:113).
- Payload: `{"from": <status left>}`, plus `"after": <asked part id>` on the unasked events only (:109-112).
- **The alert argument is always `false`** (:113).
- The asked part's event comes first; the others follow in order of part id (:92-95).
- Each row is then written with `update os.parts set status, status_event_id` (:114).
- It returns **only the asked event's number** (:115-119). The unasked events' numbers are not returned.
- The actor of the unasked events is the asked actor.

### `os.job_transition(job uuid, status text, actor uuid, waits_on text) returns int8`
File: `R/db/functions/job_transition.sql`. Signature at :7. Revoked from PUBLIC and granted to nobody (:67).

**Order:**
1. Shape → `22023` (:16-19).
2. `waits_on` given exactly when the status is `waiting`, and one of the five words → `22023` (:20-23).
3. Isolation → `OS001` `law.read_committed` (:24-26).
4. Job row `for no key update` (:28). No row → `22023` (:29-31). It reads status and type after the lock (:32).
5. The pair → `OS001` `job.no_such_move` (:34-43).
6. `routed` with no type → `OS001` `job.type_unknown` (:44-46).
7. `delivered`: a mandatory part not `done` → `job.mandatory_part_not_done` (:48-50). Any part `waiting`, `ready`, `working` or `blocked` → `job.part_open` (:51-53).

**Locks:** the job row only. Parts are read under the job lock but **not locked**.

**Event:** `fn_event('job.'||status, actor, null, null, job, null, payload, false)` (:60). Payload: `{"from": …}`, plus `"on"` only when `waits_on` is given (:56-59). Alert is always false. It then writes status, `waits_on` and `status_event_id` (:61-63) and returns the event number.

### `os.fn_event(type, actor, company, client, job, part, payload jsonb, alert bool) returns int8`
File: `R/db/functions/fn_event.sql`, signature at :11. Granted to nobody (:59).

**Refusals, in order, all `22023`:**
- A null type, actor, payload or alert (:18-29).
- Both a part and a job given, or a part or job given together with a company or client (:31-34).
- A part with no row (:35-40).
- A job with no row (:41-46).

**What it does:**
- Reads company and client from the job, and the job from the part.
- Sends the "look" on topic `os:job:<job>`; otherwise `os:company:<id>`; otherwise `os:shared` (:47-49).
- Inserts the event (:50-52).
- If `alert` is true, inserts `os.alerts(gen_random_uuid(), made)` (:53-55).

**Refusals at the table, not in the function:**
- Unknown word → `events_type_fkey`. Actor that is no principal → `events_actor_id_fkey`. These are named in snapshot lines 451 and 437; the actor case is SPEC-20 L6, `SPEC.md:503`.
- Payload: an object, flat, no string longer than 64 characters, at most 1024 octets (`0015:49-56`).

**The "look":** `fn_look` raises again only class `40` and a bad topic. Any other send failure comes back as the SQLSTATE stored in `look_failed` (`fn_look.sql:20-33`).

### `os.fn_moved()`, the status guard
File: `R/db/functions/fn_moved.sql`. Its text is byte-equal to its first form in `0016:122-186`. I checked this with a script (`equal: True`, 3106 bytes).

- Hung wrongly → `39P01` (:20-23).
- On INSERT, the status must be the first status and `status_event_id` must be null, or → `23001` (:24-30).
- On UPDATE, nothing is asked unless `status`, `status_event_id` or (on a job) `waits_on` changes (:40-43).
- Otherwise every one of these must hold, or → `23001` (:69-70):
  - the status changed;
  - the new event number is greater than the old one;
  - the event's word is `<family>.<new status>`;
  - the event names this row (a job's event has no part);
  - the payload's `from` is the old status;
  - on a job, `on` matches `waits_on`;
  - `happened_at` is no earlier than 24 hours before the transaction start;
  - the event's inserting transaction is this one or one of its subtransactions, still in progress (:45-67).
- Triggers: `jobs_moved('job','received')` and `parts_moved('part','waiting')`, both `enable always` (`0016:198-212`).

### Facts for an outer door that already holds the job row
- Both doors lock the job with `for no key update` (job :28, part :33). Re-locking inside the same transaction does not wait.
- The callee checks isolation itself: the outer transaction must be READ COMMITTED.
- The **only** status writes allowed are those of the two doors. L9 reads every file of `db/functions` and `db/schema`:
  - Only `job_transition.sql` may assign `jobs.status/waits_on/status_event_id`; only `part_transition.sql` may assign `parts.status/status_event_id` (`R/foundation/tests/law/fixtures/source.ts:100, 119-145`).
  - Only those two files may hold a literal of any of the 13 words, or a bare `'job.'`/`'part.'` literal (:147, 182-189).
  - Every other `fn_event` call must pass a plain single-quoted literal as its first argument (:166-170).
  - A schema file may not write `os.events` (:204-206).
- **No path through the doors raises an alert today** (alert is false at `part_transition.sql:113` and `job_transition.sql:60`).
- A refusal raises. `OS001` can be caught by name in PL/pgSQL and read through the driver (`piece-20/evidence/TRIAL.md:98-102`). The rule "a door that must keep a record of a refusal is an outer door that answers and does not raise" is at SPEC-20 `SPEC.md:333-335`.
- An UPDATE of a part row that changes neither `status` nor `status_event_id` passes `fn_moved` (`fn_moved.sql:40-43`). It must not touch the `parts_fixed` columns (`0016:202-203`).

### A claim that picks a part before its job
- SPEC-20 decision 13: "the claim, which finds a part before its job, never waits for a job's row while it holds a part's (21)" (`SPEC.md:343-346`).
- The door's own way of doing it: it reads `job_id` without locking the part, then locks the job (`part_transition.sql:1-3, 32-33`).
- **Measured deadlock** (`TRIAL.md:94-96`): session A took `select … from os.parts where id = P for no key update`, then called `job_transition(J)`, while B ran `part_transition(P)` → `40P01`. Crossing two jobs in opposite orders also deadlocked.
- Measured non-blocking: an event that names a held job did not wait (2.75 ms) (`TRIAL.md:90`; case at `R/foundation/tests/law/cases/at-once.ts:61-69`).
- **UNVERIFIED** (PostgreSQL's documented row-lock table, not measured by me): `for no key update` conflicts with `for share`, `for no key update` and `for update`, but not with `for key share`, which the foreign-key checks take.

---

## 2. The tables a run, an attempt and a tool call would point at

Columns are from the schema files. Keys and constraints are from `R/foundation/tests/snapshot/expected/real.snapshot.txt` (line numbers given).

| Table | Columns | Primary and unique keys | Triggers, fixed columns |
|---|---|---|---|
| `os.jobs` (`0016:11-47`) | id, company_id, client_id, own (generated from `client_id is null`), job_type_id, book_id, came_through, giver_id, owner_id, value_tier, priority, due_at, wake_at, not_after, status, waits_on, status_event_id | pkey(id); `jobs_company_id_key(company_id,id)`; `jobs_id_own_key(id,own)`; `jobs_id_client_key(id,client_id)` (463-472) | `jobs_fixed` on id, company_id, client_id, job_type_id, book_id, came_through, giver_id; `jobs_kept` refuses delete and truncate; `jobs_moved` (1834-1836) |
| `os.parts` (`0016:50-85`) | id, job_id, company_id, kind, origin, reason, rule, mandatory, lane (seat/studio/machine), seat_role_id, agent_id, wake_at, not_after, status (6 words), status_event_id | pkey(id); `parts_job_id_key(job_id,id)` (513, 518) | `parts_fixed` on id, job_id, company_id, kind, origin, reason, rule, mandatory, lane, seat_role_id; `parts_kept`; `parts_moved` (1840-1842). **No attempt, lease or cap column.** |
| `os.part_dependencies` (`0016:88-99`) | part_id, needs_id, job_id | pk(part_id, needs_id); index (needs_id, part_id) | `part_dependencies_kept` refuses update, delete and truncate |
| `os.agents` (`0012:64-75`) | id, slug, name, seat_role_id, home_department_id, status (active/suspended/archived) | pkey; `agents_id_seat_role_key(id,seat_role_id)`; slug (356-361) | **No trigger.** Its keys onto `seat_roles` and `departments` are NO ACTION (355, 359) |
| `os.seat_roles` (`0012:35-46`) | id, slug, name, does, wall | pkey; `(id,wall)`; slug (551-555) | No trigger |
| `os.tools` (`0012:25-32`) | id, slug, reach (door/machine) | pkey; `tools_id_reach_key(id,reach)`; slug (557-561) | `tools_fixed(id,slug)` → a key onto it must be ON DELETE RESTRICT (the-chain §3:147) |
| `os.models` (`0013:58-69`) | id, maker_id, maker_ref, status (testing/active/banned/retired), tier | pkey; `(maker_id,maker_ref)` (492-493) | `models_fixed(id,maker_id,maker_ref)` → keys onto it must be RESTRICT |
| `os.principals` (`0008:11-27`, `0012:80-90`) | id, kind, login, sign_in, is_ceo, agent_id | pkey; login; sign_in; `principals_agent_id_key(agent_id)`; partial unique `principals_one_ceo` (525-531, 1665) | `principals_fixed(id,kind,login,agent_id)`. Its `agent_id` key onto agents is NO ACTION (524). Seeded rows: CEO `…0001`, engine `…0011`, executor `…0012`, intake `…0013`, reader `…0014` (`0008:29-34`) |
| `os.events` (`0015:37-58` and `0016:101-114`) | id (bigint identity), happened_at (default `clock_timestamp()`), type, actor_id, company_id, client_id, payload, look_failed, job_id, part_id, own (generated) | pkey(id) only (450) | `events_kept`: update, delete and truncate refused for everyone (1833). Keys onto it: `jobs.status_event_id`, `parts.status_event_id`, `alerts.event_id`. **No run column.** The comment at `0015:12` says "the run of an event arrive[s] with [its table]". |
| `os.alerts` (`0015:65-78`) | id uuid, event_id | pkey; `alerts_event_id_key` (364-365) | `alerts_kept`; `alerts_fixed(id,event_id)`. Its key onto events is NO ACTION (363) |
| `os.liveness` (`0004:11-33`) | id, kind, login, observed_at, observed, failure, readiness | pkey; login | No trigger. Rows `engine`, `executor`, `intake` (`0004:30-33`). Comment: "work in flight is read from the runs" (`0004:5`) |

**Composite keys, for a run to carry its part, job and company:**
- **Present:** `parts(job_id,id)`, so a run's (job_id, part_id) can key onto parts. `jobs(company_id,id)` and decision 4's pair `jobs(id,own)` / `jobs(id,client_id)` also stand.
- **Missing:**
  - Any unique key on `parts` that includes `company_id` (only `(company_id, job_id)` reaches jobs);
  - `parts(id, seat_role_id)` and `parts(id, agent_id)`, so a run cannot be tied to its part's seat role or agent by a key;
  - `principals(id, agent_id)`;
  - `agents(id, status)`;
  - on `models` and `tools`, nothing beyond `(id)`, `(id, reach)` and `(maker_id, maker_ref)`.
- SPEC-20 §8 says no key ties an event's run to its part (`SPEC.md:648`).
- Other pointers: an event's number is not the order of commits (`SPEC.md:655`). The identity sequence never gives numbers back on a rollback (the-chain §5:262).

---

## 3. Who may call

**Roles:**
- `0001:6-12`: `os_owner` (no login), plus logins `os_engine`, `os_executor`, `os_intake`, `os_reader`, each with only LOGIN. The installer is granted `os_owner` with SET and without INHERIT.
- `0002`: schema `os` belongs to `os_owner`; its default privileges revoke EXECUTE and type USAGE from PUBLIC.
- `0003`: PUBLIC's EXECUTE on definer routines outside the chain's schemas is closed; the installer's default privileges give PUBLIC no EXECUTE.
- `0004:34`: USAGE on `os` to engine, executor and intake. **`os_reader` has none.**
- `0005`: INSERT on `realtime.messages` to `os_owner`, with the policies.
- `0007`: eighteen clock rights to `os_engine`.
- `0009:16, 23`: USAGE on `os` and EXECUTE on `fn_is_ceo` to `authenticated`.
- Functions: `fn_actor.sql:44` and `liveness_beat.sql:21` grant to engine, executor and intake. `fn_is_ceo.sql:12` grants to `authenticated`.
- The bench also makes the auditor login `dxb_bench_auditor`, with SELECT on every relation (`R/foundation/bench/src/auditor.ts:25, 118-129`).

**Which login the engine uses:** `os_engine`. The only product code that opens a session as it is `openClock` (`R/foundation/clock/src/index.ts:72-75`), and only tests call it (grep). No engine process code exists yet.

**How a caller is known:**
- `liveness_beat` updates the row `where login = session_user` and raises `P0002` if there is none (`liveness_beat.sql:11-17`).
- `fn_actor`: on `authenticator` or `supabase_admin` it looks only for a human, by the JWT `sub`. On every other session it looks only for a service, by `login = session_user` (`fn_actor.sql:23-41`).

**What a first door granted to a login must obey:**
- Its file holds its own grant. The pass revokes every EXECUTE first (the-chain §3:160-165).
- Definer with the house `search_path`; no PUBLIC; no grant option; no polymorphic, `reg*`, refcursor or domain parameters (:166-171, 186).
- It refuses a NULL actor by an explicit test (:178-181).
- The house-form case reads every `os` function (`R/foundation/tests/liveness/cases/every-door-in-the-house-form.ts`).
- Its grant to an `os_*` login is a snapshot line (for example `grant function os.liveness_beat() to os_engine`, `real.snapshot.txt:1235`). It is **not** a separation line: grep finds no `liveness_beat` in `real.separation.txt`. Only `authenticated`'s `fn_is_ceo` grant is there (lines 11, 100).
- SPEC-20 decision 14 (`SPEC.md:348-356`): the door must say for whom it acts (the run that is the part's current attempt). L11 holds that the law doors and the writer stay ungranted (`R/foundation/tests/law/cases/owner.ts:16-22`).

**The lock functions and `pg_notify()`:**
- On a fresh bench instance, PUBLIC and the installer may call all 21 advisory-lock functions and `pg_notify(text,text)`. The case asserts `public 22`, `postgres 22` (`R/foundation/tests/clock/on-a-platform-closed-to-public.test.ts:100`) and `public true`, `os_engine true` (`R/foundation/tests/broadcast/cases/delivery-wake-by-notify.ts:20`).
- Callers today: the chain takes `pg_try_advisory_lock(bigint)` as the installer (`R/foundation/chain/src/lock.ts:11`). `0006:12` calls `pg_advisory_xact_lock` as `os_owner`.
- Any login can take the chain's lock: anon holding it gives `CHAIN_REFUSED busy` (`R/foundation/tests/separation/cases/attempts-without-a-privilege.ts:93-98`).
- **The bench's privileged set-up grants nothing by name today.** The bench calls are `up, down, fresh, status, logins, auditor, ceo` (`R/foundation/bench/src/cli.ts:16`). No `grant execute` on `pg_catalog` exists in `bench/src`, `bench-command/src` or `chain/src` (grep).
- The only superuser hands are test fixtures: `R/foundation/tests/snapshot/fixtures/superuser.ts:34-38` and `auditor/fixtures/the-superuser.ts`. The bench step `rows-given` also runs as the superuser (`bench-command/src/rows-given.ts:26`).
- The company's three grants are described in the-chain §5:248-251 (not measured by me).

**The closed-platform case (T1.9 a–g, `clock/on-a-platform-closed-to-public.test.ts:98-164`):**
- a: the superuser revokes all 22 from PUBLIC.
- b: `chain up` → `42501` at `pg_try_advisory_lock`.
- c: after the grant to `postgres`, the chain stops at 0006 (`CHAIN_RED file-failed applied=5`).
- d: the installer cannot grant to `os_owner` (`42501`).
- e: after the superuser grants `os_owner` → `CHAIN_GREEN applied=11 standing=16 functions=11 reference=4`.
- f: `os_engine`'s clock start is refused.
- g: after the grant to `os_engine`, the clock runs.

All four steps passed in the last full run (`piece-20/evidence/verdict/verify-all.out:10685-10688`).

**The wake:**
- Statement `NOTIFY os_wake` still works when `pg_notify()` is revoked; `pg_notify()` is then `42501` (T2.6, `delivery-wake-by-notify.ts:15-40`).
- Any role can NOTIFY any channel: anon's NOTIFY on `os_wake` reaches `os_engine` (`attempts-without-a-privilege.ts:85-91`).
- Piece-9 SPEC: "a wake is sent with the statement NOTIFY, never `pg_notify()`, and is a hint" (`R/work/jobs/20261117-temel/stage-0/piece-9/SPEC.md:65-68, 201-202`).

**UNVERIFIED:**
- That a statement NOTIFY or an advisory lock inside a definer door is checked against `os_owner`.
- Whether a superuser's grant on a `pg_catalog` function to an `os_*` role becomes a line of the snapshot or outside texts. The-chain §6 says the snapshot covers "whatever a chain role … is granted … anywhere else" and that separation does not see `pg_catalog`. T1.9 checks no text.

---

## 4. How sessions at once are tested today

- **The barrier** (`law/cases/at-once.ts:12-48`):
  - One holder (`w.owner`, an open transaction) and one second session (`other`).
  - An observer (`w.reader`) polls `$holder = any(pg_blocking_pids($waiter))` every 5 ms for up to 8 s. Time only bounds the failure path.
  - An optional `atBarrier` hook runs, then the holder commits or rolls back.
  - The second session has `statement_timeout = '12s'`.
- **Connections per L8 case:** 3 (owner and reader from `withWork`, `law/fixtures/work.ts:58-59`, plus `other`, `at-once.ts:16`). Each comes from `onTheInstance` and is a new `pg.Client` with a 10 s connect bound (`R/foundation/tests/chain/fixtures/throwaway-database.ts:35-54`).
- Test files run one at a time (`R/foundation/tests/vitest.config.ts:14`, `fileParallelism: false`). Each module makes and removes its own instance (`law/on-a-fresh-instance.test.ts:32-42`).
- **Bench `max_connections`: UNVERIFIED.** No file of the foundation sets it. The pooler is off (`R/foundation/bench/supabase/config.toml:65-66`). Piece-13 recorded it as "NOT ESTABLISHED on this bench" (`stage-0/piece-13/FACTS.md:155`). The 100 in `stage-0/BENCH-FACTS.md:26` is the earlier build's engine, so I did not use it.
- **Time and age:**
  - No test moves the server clock.
  - Rows are made old by direct writes as the owner: `insert into os.events(…, happened_at) … transaction_timestamp()+$8::interval` with `-2 days`, `1 day` and `-1 hour` (`law/cases/guard.ts:26-30, 160-185`). Liveness tests write `observed_at` directly (`liveness/cases/a-process-beats.ts:49`).
  - The clock tests wait real time, up to 120 s (`clock/on-a-platform-closed-to-public.test.ts:81`).
  - Case bounds: `LOOK_MS` 30 s, `COMMAND_MS` 60 s (`roles/fixtures/the-run.ts:25-28`).
- **What does not exist:**
  - No helper with more than two contending sessions.
  - No `pg_terminate_backend`, `pg_cancel_backend` or SIGSTOP of a database session anywhere in `foundation/tests` (grep).
  - No frozen-holder fixture. The nearest is a held open transaction (`at-once.ts:50-58`).
  - Five claimers plus the observer plus the owner is at least 7 connections. That is arithmetic, not measured against the limit.
- Measured scale in the piece-20 trial: a failure blocking 70 parts took 19 ms; 300 parts took 62 ms (`TRIAL.md:106-113`). 500 has not been measured.

---

## 5. What a new schema file, 4–8 function files, new words and a changed `fn_event`/door signature move

The skeleton comes from scripts over the three commits:
- `2bd02345`: 75 files, locks 1, 6, 7, 8, 9, 10, 13, 15, 16, 17, 18, 19, 20.
- `277d92a9`: the snapshot texts moved by `piece-20/evidence/move-bodies.py`; locks 6, 7, 8, 13, 18 remade.
- `032e40bc`: one line count; locks 18, 19, 20.

Which lock protects which file comes from `/tmp/r2_locks.py` over `R/foundation/locks/*.json`. **M** marks a purely mechanical change.

**A. Every spelled `CHAIN_GREEN` that holds 0016 (M: standing +1 per new schema file, applied +1 where the run applies it, real roots' `functions=` + number of new files).** 82 such strings are spelled in the tests; today's that move:

| Lock | File:line | Today's value |
|---|---|---|
| piece-1 | `bench/the-ceo-step-proves-what-it-binds.test.ts:96, 98` | `applied=8 standing=16 functions=11` |
| piece-1 | same file `:102, 120` | `applied=0 standing=16 …` |
| piece-10 | `clock/on-a-platform-closed-to-public.test.ts:131, 135` | `applied=11 standing=16 functions=11` |
| piece-16 | `identity/the-ninth-file-on-a-fresh-instance.test.ts:123, 125` | `applied=7 standing=16` |
| piece-8 | `liveness/cases/the-chain-again.ts:30, 50, 63, 72, 83` | `applied=0 standing=16` |
| piece-8 | `liveness/on-a-fresh-instance.test.ts:66-67` | `applied=16 standing=16` |
| piece-6 | `outside/cases/the-build.ts:111`; `the-third-file-on-shapes.ts:148` | `applied=14 standing=16 functions=11` |
| piece-6 | `outside/cases/the-build.ts:133, 148, 153` | fixture roots: `standing=18/19/20 functions=8 reference=5` |
| piece-6 | `outside/cases/pinned-limits.ts:49` | `standing=21 functions=8` |
| piece-15 | `principals/cases/the-chain-again.ts:20`; `principals/on-a-fresh-instance.test.ts:71-72` | `applied=0` / `applied=16`, standing=16 |
| piece-15 | `principals/upgraded.test.ts:33` | `applied=9 standing=16` |
| piece-7 | `separation/cases/text-clean.ts:16-17` | `applied=16 standing=16` |
| piece-17 | `shape/cases/the-vocabularies.ts:25`; `shape/the-owner-alone-…:64-65` | standing=16 |
| piece-6 | `snapshot/a-file-left-out.test.ts:48, 82, 89` | `17/18/18` |
| piece-6 | `snapshot/cases/clean.ts:72-73` | standing=16 |
| piece-6 | `routines-policies-grants.ts:80`, `the-fixture.ts:63`, `the-vocabulary-extension-outside.ts:13` | standing=18 |
| piece-19 | `tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts:39` | `applied=1 standing=16 functions=11` |
| piece-6 | `upgrade/clean.test.ts:58-59, 72`; `upgrade/upgraded.test.ts:87, 138, 146` | `19`/`20` and `18`/`19`/`20`, `functions=8 reference=5` |
| piece-18 | `workers/fixtures/the-rows-that-stand.ts:84` | `applied=5 standing=16` |
| piece-18 | `workers/the-owner-alone-…:61-62` | standing=16 |

How `functions=` is counted:
- Fixture roots: 5 real functions they carry (`REAL_FUNCTION_FILES`) + 3 of their own = 8. A new **door** does not move it; a new trigger function does.
- Real roots: 11 today.

**B. Line count (M):** `workers/fixtures/the-rows-that-stand.ts:92` spells `SNAPSHOT_EQUAL lines=1853` (piece-18), equal to `wc -l real.snapshot.txt` (1853). This is the count piece 20 missed: the lock was red at `b2fd45aa` and fixed at `032e40bc` (`BUILD.md:424-430`).

**C. Ledger positions of the fixture files (M, +1 per new real file):**
- `snapshot/a-file-left-out.test.ts:55`: `ledger 18 9004-outside.sql`
- `upgrade/cases/the-texts.ts:37, 98`: `ledger 19 9005-…`, and the "ledger 10 to ledger 19" wording at :95
- `upgrade/fixtures/the-roots.ts:40`: `ledger 20 9006-…`
- `snapshot/without-the-bench.test.ts`: "ledger 10 to ledger 16/18 stand before ledger 2"
- The `ledger` lines inside `fixture.snapshot.txt` and `b.snapshot.txt`

**D. Hash (M):** one ledger line per schema file in each of the three snapshot texts. Today the 0016 hash `fd5d0f26…5d18` occurs once in each, measured. In real it is at `real.snapshot.txt:1712`.

**E. Body lines (M, by `move-bodies.py`):**
- Door bodies appear only in `real.snapshot.txt`: `fn_event` 46, `job_transition` 58, `part_transition` 112.
- Guards appear in all three texts: `fn_moved` 63.
- The script handles four names (`move-bodies.py:12`) and rewrites 0016's hash (:21).
- Per function the real text also holds one each of `function`, `function-setting`, `comment` and `grant … to os_owner` (and `function-arguments` where it has arguments). Per table it holds a `relation`, a `comment`, 8 `grant` lines, plus `column`, `constraint`, `index` and `trigger` lines (counted by grep).

**F. Hand-written lists (a name added each):**
- `snapshot/fixtures/the-chains.ts`:
  - `REAL_SCHEMA_FILES` at :39-56 (16 names);
  - `REAL_FUNCTION_FILES` at :70 (5) — only a guard joins it;
  - `THE_WRITER_DOOR(_IDENTIFIED)` at :108-109;
  - `THE_TRANSITIONS(_IDENTIFIED)` at :117-121.
  - Protected by 11 locks: 6, 7, 8, 9, 10, 13, 15, 16, 17, 18, 19.
- `snapshot/fixtures/changes.ts:33`: the six doors dropped before the fixture chain (same 11 locks).
- `outside/cases/the-texts.ts:125`: the further root's 19 file names. `outside/cases/the-third-file-on-shapes.ts`: `realFunctions`.
- `separation/cases/text-definer.ts:47`: `definers.length` is 17. Every new SECURITY DEFINER routine moves it.
- `liveness/cases/every-door-in-the-house-form.ts:75-83, 124-132`: one line per function.
- Auditor (piece-13):
  - `auditor/fixtures/the-lists.ts`: RELATIONS 43, FUNCTIONS 16 at :100-112, shared dependencies 46 at :162.
  - The words "forty-three" and "sixteen" in `auditor/cases/before-the-call.ts:57`, `it-reads.ts:83`, `who-it-is.ts:33, 40` and `auditor/without-the-bench.test.ts:29, 35`.
  - `the-writes.ts:108-118`: each door's answer to a NULL call. `:133-136`: guard drops answer `2BP01`.
  - The plant: `the-rows.ts` holds every non-kept table. `the-kept-rows.ts` holds the kept tables, inside a transaction that is rolled back. `it-reads.ts:28-29` spells `EMPTY_WHILE_APART` and `WITH_THE_PLANT="1|2|1|1|1|1|2|1|1|1|1"`.
- Truncate reach, two lists:
  - `auditor/fixtures/the-keepers.ts` (12 tables → first keeper);
  - `tells/cases/the-log-kept.ts` (14 pairs, plus `truncate os.events, os.alerts, os.jobs, os.parts, os.part_dependencies`).
  - Today `models`, `tools` and `model_makers` truncate freely (`TRIAL.md:115-120`). A kept table with keys onto them adds them to both lists.
- Words:
  - `tells/fixtures/the-catalogue.ts` `THE_WORDS` (13, locks 19 and 20), held equal to `event_types.json`.
  - The three snapshot texts carry 13 `reference os.event_types` lines each (measured).
  - `tells/the-log-over-file-fifteen-…`: :39 count and :128 `writers` signature.
- Function files: `tells/without-the-bench.test.ts:60` `THE_ELEVEN`.
- File-11 root: `workers/the-rows-that-stand-without-the-bench.test.ts:85` lists `ledger 16 0016-…` as a line that root must not hold.

**G. Signature spellings of the writer and the doors (a changed signature moves each):**
- `snapshot/fixtures/the-chains.ts:108-120`
- `liveness/cases/every-door-in-the-house-form.ts:75-83, 124-132`
- `tells/without-the-bench.test.ts:173, 238`
- `tells/cases/nobody-but-the-owner.ts:29, 141, 146`
- `tells/fixtures/the-writer.ts:20-21`
- `tells/the-log-over-file-fifteen-…:57, 128`
- `auditor/fixtures/the-lists.ts:104, 110, 112`
- `auditor/fixtures/the-writes.ts:110, 116, 118`
- In law (piece-20): `law/cases/owner.ts:19-22` (signatures with argument names), `law/fixtures/moves.ts:14-15`, `law/fixtures/evidence.ts:107`

A changed signature needs `drop function if exists` in the schema file (the-chain §3:103-104; 0016 did it at :120).

**H. A trap in the guards' first-form case:**
- L5 compares `fn_moved.sql` **only** with 0016's first form (`law/without-the-bench.test.ts:244-249`; `source.ts:3`).
- The fn_fixed and fn_keep cases compare with the **last** schema file that makes the guard (`fixed/without-the-bench.test.ts:46-51`; `tells/without-the-bench.test.ts:219-221`).
- So saying `fn_moved` again in 0017 would turn piece-20's L5 red, while saying the other two guards again would not.

---

## 6. Names the fixture chains own

- **Committed fixture chains:**
  - `os.kinds`, `os.widgets` (with `widgets_id_seq`, `widgets_qty_check`, `widgets_kind_idx`, policies `widgets_read`/`widgets_write`, trigger `widgets_touch`), `os.widgets_view`, `os.ticket_seq`, type `os.mood`, domain `os.code`, collation `os.bytes` (`R/foundation/tests/snapshot/fixtures/chain/schema/9003-inside.sql:5-33`).
  - `os.notes`, `next_ticket`, columns `grade`/`size`, `widgets_size_check`, `widgets_code_idx` (`upgrade/fixtures/chain-b/schema/9005-grade-size-notes.sql`); `widgets_grade_idx`, column `must` (variants).
  - Functions `count_widgets`, `next_ticket`, `widgets_touch`; reference `kinds.json`.
  - Outside `os`: `public.snap_probe`, `snap_elsewhere.*` (`owned`, `linked`, `further_event`), `further_pub`, `further_role`.
- **Nothing a fixture or test creates is named** `runs`, `run_attempts`, `tool_calls`, `claim…`, `lease…` or `wake…`. I checked every `create … os.<name>` and `pg_temp.<name>` in `foundation/tests` with grep. The only "claims" hits are inside `fn_actor`'s body; the "runs" hits are English in comments.
- **Catalogue words the tests take:**
  - `tells/cases/the-catalogue.ts:39` `TAKEN`: `job.started`, **`run.part_done`**, `job.step2`, `job2.done_3`, `a.b`, `delivery.look.sent`. A real word equal to any of these collides; the case asserts that none of `THE_WORDS` is in `TAKEN` (:84).
  - Also used: `t4.happened`, `t4.never_named`, `t4.read`, `t4.no_such_word`, `aud.planted`, `job.routed_later`.

---

## What I read whole, in part, and only searched

- **Whole:** `R/foundation/contracts/the-chain.md`; `R/work/jobs/20261117-temel/stage-1/piece-20/SPEC.md`; `R/db/schema/0001`–`0005`, `0007`–`0016`; `R/db/functions/part_transition.sql`, `job_transition.sql`, `fn_event.sql`, `fn_moved.sql`, `fn_actor.sql`, `liveness_beat.sql`, `fn_look.sql`, `broadcast.sql`, `fn_is_ceo.sql`; `R/foundation/tests/clock/on-a-platform-closed-to-public.test.ts`; `law/cases/at-once.ts`; `law/fixtures/work.ts`; `law/fixtures/source.ts`; `law/on-a-fresh-instance.test.ts`; `chain/fixtures/throwaway-database.ts`; `snapshot/fixtures/superuser.ts`; `broadcast/cases/delivery-wake-by-notify.ts`; fixture files `9003`, `9005`; `piece-20/evidence/move-bodies.py`; the diffs of `2bd02345` (test `.ts` changed lines), `032e40bc`, and the stats of all three commits.
- **In part:** `BUILD.md` lines 390-454 and 640-789; `0006` lines 1-26; `TRIAL.md` §4–§7; `law/cases/guard.ts`, `owner.ts`, `without-the-bench.test.ts`; `separation/cases/attempts-without-a-privilege.ts:80-100`; `auditor/fixtures/the-lists.ts:185-205`; `tells/the-log-over-file-fifteen-…:18-60`; `clock/src/index.ts`; `bench/src/auditor.ts:90-135`; `bench-command/src/rows-given.ts:1-60`; `broadcast/fixtures/delivery-listeners.ts:40-70`; `piece-9/SPEC.md:63-69, 198-204`; `stage-0/piece-13/FACTS.md:150-160`; `bench/supabase/config.toml:50-80`; the verdict files.
- **Only searched (grep or scripts):** the three snapshot texts (line kinds, triggers, constraints, hash, ledger lines, body counts); every lock JSON (which lock protects which file); every `CHAIN_GREEN`, `*_EQUAL lines=` and `ROWS_KEPT` spelled in `foundation/tests`; signature spellings; fixture names; `bench/src`, `bench-command/src` and `chain/src` for grants and the superuser.
- **Not read:** `R/work/jobs/20261214-pgboss-tezgah/REPORT.md` (findings 1–3 of the pg-boss trial). It lies outside the three directories the brief bounds, so I cannot report what those findings are. The files `db/functions/fn_fixed.sql` and `fn_keep.sql` themselves (I read their first forms in 0014 and 0015). Piece-21's `R1-HAND-BRIEF.txt`.
- **Could not measure, and would need the bench:**
  - the bench's `max_connections`;
  - whether a superuser grant on a `pg_catalog` function shows up in any committed text;
  - NOTIFY and advisory locks inside a definer door;
  - row-lock conflict modes beyond TRIAL §4.

  Each is worth measuring by whichever hand next holds the bench.
