## Bench hand T: the eight measurements for piece 21

**Summary.** All eight items were measured on a fresh bench. Four facts touch sentences of the contract:
- **T-b:** the claim's single statement can return a part that someone else has already taken.
- **T-b:** an empty answer from that statement cannot tell "nothing" from "all held".
- **T-b:** the statement can leave a second job's row locked.
- **T-g:** if the sweep holds the engine's row `for update`, it deadlocks with a claim.

Nothing in the repository was changed.

**Bench.** The status check said `INSTANCE_ABSENT` before I started. Then I ran:
- `instance up`: `INSTANCE_UP sysid=7719638910781468711 … seconds=30.3`
- `chain up`: `CHAIN_GREEN applied=16 standing=16 functions=11 reference=4`
- `logins`: `LOGINS_SET logins=4`

At the end, `instance down` said `INSTANCE_DOWN` and the status check said `INSTANCE_ABSENT`. The server is PostgreSQL 17.6.

**How I worked.** Every scratch object was made as `os_owner` in a schema `t21 authorization os_owner`. `t21.jobs` and `t21.parts` are `like os.jobs/os.parts including all`, which copies checks and indexes but no keys or triggers. I added `parts_ready_idx (lane) where status='ready'`. The real `os` tables and real doors were not used for T-b, T-c or T-g. The scripts are in `/tmp/t-hand-21/` (`ta.mjs`, `tb.mjs`, `tb-epq.mjs`, `tc.mjs`, `td.sql`, `tf.mjs`, `tg.mjs`, `tg2.mjs`, `th.mjs`, `th-child.mjs`, `house-form.sql`, `snapshot*.txt`).

### T-a. `NOTIFY os_wake` inside a definer function

**Statement.** `t21.wake()` is plpgsql, `security definer`, owned by `os_owner`, with body `notify os_wake;`. EXECUTE goes to `os_engine` only. The caller and the listener are both `os_engine` sessions (`ta.mjs`).

**What the server answered.** The results were identical with PUBLIC's EXECUTE open and with it closed. To close it, the superuser revoked EXECUTE from PUBLIC on the 22 functions (21 advisory-lock functions plus `pg_notify(text,text)`). After that, `has_function_privilege` gave 0 of 22 for public, postgres, os_owner and os_engine.

| Case | Heard |
|---|---|
| commit | 1 |
| before commit (read after 0.6 s) | 0, then 1 at commit |
| rollback | 0 |
| error then rollback | 0 |
| inside a savepoint that is rolled back, then commit | 0 |
| three calls in one transaction | 1 |
| three `notify` statements in one call | 1 |
| notify inside an `exception` block whose error is caught | 0 |

**Only with PUBLIC closed:**
- `perform pg_catalog.pg_notify('os_wake','')` inside the definer gives `42501 permission denied for function pg_notify`, and nothing is heard.
- `pg_try_advisory_xact_lock(1)` called directly gives `42501`.
- A bare `notify os_wake` sent directly by `os_engine` still works.

**Fact.** The `NOTIFY` statement needs no privilege and is delivered once per transaction, only at commit. It is lost if it sits in a subtransaction that is rolled back, including an exception block that is caught. `pg_notify()` fails inside a definer once PUBLIC is closed. This agrees with decision 23.

### T-b. One join, `for no key update of j skip locked`

**Statement** (from `tb.mjs`):
```
select p.id, p.job_id from t21.parts p join t21.jobs j on j.id = p.job_id
 where p.lane='seat' and p.status='ready' and j.status in ('routed','working') and <wake_at / not_after on both>
 order by j.priority desc, j.due_at asc nulls last, p.status_event_id, p.id
 limit 1 for no key update of j skip locked
```

**Plan:** `Limit → LockRows → Sort → Hash Join (Seq Scan parts, Seq Scan jobs)`, carrying `p.ctid` for the recheck.

**Sessions that hold their lock without writing** (60 rounds each; configurations 2×1 job/10 parts, 5×1/10, 2×6/5, 5×6/5, 5×3/4 and 5×20/3; random priorities and due times):
- No session ever got the same job as another.
- No session got a part that was not its job's first.
- The set of jobs taken was never wrong.
- No session answered nothing while a free job stood.
- Seen from outside, the locked job rows were exactly the returned jobs, and no part rows were locked.
- With one job and 5 sessions: 1 taken and 4 nothing in every round.

**Workers that commit** (30 rounds each). "One statement" trusts the first statement; "two statements" re-reads holding the job.

| Run | Stale first answer* | Part taken twice** | Empty while a free job's part stood*** |
|---|---|---|---|
| one statement, 2 workers × 1 job / 20 parts | 5 | 5 | 5 |
| one statement, 5 workers × 1 job / 20 parts | 9 | 9 | 27 |
| one statement, 5 workers × 20 jobs / 3 parts | 4 | 4 | 6 |
| two statements, every configuration | yes | 0 | yes |

\* Its part, read again, was no longer ready.
\*\* Caught only because my update said `and status='ready'`.
\*\*\* A fresh statement in the same transaction found a lockable ready part.

**Forced timing** (`tb-epq.mjs`). A holds J1, writes and commits while B's statement is mid-scan:
- **C1/C2** (A moved p1 to working; job row updated or untouched): B's statement answered p1, already `working`. B's re-read holding J1 answered p2.
- **C3** (A moved J1 to `waiting`): B answered p3 of J2. A third session saw J1 still `55P03 could not obtain lock`, and J1 was free after B rolled back.

**Fact.** The statement never answers a part of a job someone is holding. But it can answer a part whose former holder has just committed it as taken: the recheck re-reads the job row but not the part row. The second statement, run after the lock, does see the commit. Beyond the row it returns, the statement can keep a lock on a job whose recheck failed.

**Sentences this touches** (SPEC decision 11, decision 17):
- "Only if every such job is held … does it wait": an empty answer from the one statement cannot tell "no candidate" from "every job held". Separately, under commits it was empty while a free job's part stood (5–47 times per run). A door that turns that empty answer into `nothing` breaks "`again` is never said as `nothing`".
- "One order of locks … none goes back": the claim can end up holding two job rows (C3).

### T-c. Waiting one second inside a function

The caller is `os_engine` with session `lock_timeout = 5s`. The target row is held by another session (`tc.mjs`).

| Function | Answer | Caller's `lock_timeout` after, same transaction / after commit |
|---|---|---|
| `set lock_timeout='1s'` clause | `caught 55P03 after 1.00s` (1002 ms) | 5s / 5s |
| `set_config(...,'1s',true)` before the block | caught after 1.00s; the handler sees 1s | **1s** / 5s |
| `set_config` inside the block | caught after 1.00s; the handler sees 5s | 5s / 5s |

**Locks inside the failed block.** The job row and the part rows taken inside the block were both free afterwards (`for update nowait` succeeded).

**A lock taken before the block.** The function took the row `for share` before the block and `for no key update` inside it. After the failure, outside sessions were refused `for update` and `for no key update`, but `for share` succeeded. So the parent's share lock stands, and the stronger lock taken inside the block is gone.

**What `os.fn_look` does to the setting:**
- After a function's own `set_config 1s`: `fn_look` answered null and the setting was 1s before and after. The caller kept 1s for the rest of the transaction.
- Inside a function with a `set lock_timeout` clause: 1s before and after `fn_look`, and the caller was back to 5s.
- With the caller at its default: the caller was back to 0.

**Fact.** Both forms bound the wait to 1.00 s and the 55P03 can be caught. Row locks taken inside a caught block are released. Only the clause form gives the caller its own `lock_timeout` back; a `set_config(…, true)` outside a block leaks to the end of the caller's transaction. `fn_look` restores whatever stood before it.

**Not measured:** that a clause bounds every other wait in the function too, such as key checks and part updates.

### T-d. Two `fn_fixed` triggers on one table

**Statement** (`td.sql`): `runs_fixed after insert or update … fn_fixed('id','part_id','lease','end=ended_at')` and `runs_over_fixed after update … when (old.ended_at is not null) … fn_fixed('outcome','renewed_at','lease_until')`, both `enable always`.

**What the server answered:**
- A renewal while the row is open passes.
- The update that ends the row (`ended_at`, `outcome`, `renewed_at` together) passes both triggers.
- After the end, `renewed_at`, `lease_until` and `outcome` are each refused: `23001 … fixed once written`.
- Changing or clearing `ended_at` is refused: `23001 … the end ended_at … is written once`.
- An unnamed column passes, and so does setting a column to its own value.
- An end ahead of the clock is refused: `… never ahead`.
- End, then change `outcome`, in one transaction: refused.
- As the superuser under `session_replication_role = replica`, both guards still refused.
- With `runs_over_fixed` switched to `enabled O`, the same replica update went through (`outcome = lost`).

**Snapshot line** (`snapshot.txt:2109`):
```
trigger t21.runs runs_over_fixed enabled A def CREATE TRIGGER runs_over_fixed AFTER UPDATE ON t21.runs FOR EACH ROW WHEN ((old.ended_at IS NOT NULL)) EXECUTE FUNCTION os.fn_fixed('outcome', 'renewed_at', 'lease_until')
```

**Fact.** The pair holds as decision 4 says, and `enable always` is what holds it under replica mode. The snapshot prints the WHEN clause as `WHEN ((old.ended_at IS NOT NULL))`.

### T-e. A definer function that returns a table

**Snapshot lines** (`snapshot2.txt:682`, `716`, `1447`, `1504`), for an `os.t21_claim(lane text) returns table (answer text, run uuid, job uuid, part uuid, agent uuid, lease_until timestamptz)` committed briefly and then dropped:
- `function os.t21_claim(text) kind f owner os_owner language plpgsql returns TABLE(answer text, run uuid, job uuid, part uuid, agent uuid, lease_until timestamp with time zone) definer t volatility v strict f parallel u leakproof f cost 100 rows 1000`
- `function-arguments os.t21_claim(text) lane text`
- `function-setting … search_path=pg_catalog, pg_temp`
- `grant function os.t21_claim(text) to os_engine EXECUTE option f by os_owner stored`

**House-form judgement**, run by hand: `os.t21_claim(text): in the house form`. In a transaction I rolled back, `returns table (…, rel regclass)` granted to `os_engine` was also judged `in the house form`, while an `inout x regclass` was judged `argument 1 is regclass`.

**Name clashes:**
- Unqualified `lease_until` over `t21.runs` gives `42702 column reference "lease_until" is ambiguous`.
- The same in `returning lease_until` gives 42702.
- These forms work: `#variable_conflict use_column`; an alias with `r.lease_until into <fn>.lease_until`; INSERT column lists; UPDATE `set` targets.
- A parameter `lane` against `p.lane`: `where p.lane = lane` gives 42702, and `<fn>.lane` works.
- A parameter `outcome`: `set outcome = outcome` gives 42702, and the qualified form works.
- The error comes when the statement first runs, not when the function is created.

**Fact.** A `returns table` door is printed with `rows 1000`, and nothing makes it return exactly one row. The house-form judgement looks only at input arguments (`proargtypes`), never at output columns. Every name shared with a column must be qualified or covered by `#variable_conflict`.

The spec's signatures that clash this way:
- `run_claim(lane)`, against `parts.lane`
- `lease_until`, against `runs.lease_until`
- `run_end` and `fn_run_over(…, outcome)`, against `runs.outcome`
- `attempt_end(outcome, failure, *_tokens, cost, currency)`, against the `run_attempts` columns
- `call_end(outcome, failure)`, against the `tool_calls` columns

Only `lane`, `outcome` and `lease_until` were measured; the rest are UNVERIFIED by the same rule.

### T-f. Connections

**Settings:** `max_connections=100`, `superuser_reserved_connections=3`, `reserved_connections=0`.

**At rest:** 8 client backends. Seven are `supabase_admin` (realtime, 5+2) and one is `authenticator` (PostgREST).

**Opened until refused** (`tf.mjs`): with one observer connected, `os_engine` opened 88. Then `53300 remaining connection slots are reserved for roles with the SUPERUSER attribute`, at 97 client backends. The installer was refused the same way.

**Fact.** A test may open at most 89 non-superuser connections on a resting bench, all of its sessions together.

**UNVERIFIED:** how many the auth and realtime services take under load.

### T-g. A key onto a key, and the one-open-run index

**The key chain.** `runs2.opened_by → engines(principal_id)` and `engines.principal_id → principals(id)`, both ON DELETE RESTRICT:
- The keys are created as written.
- Opening a run by a principal with no engine row: `23503 … not present in table "engines"`.
- Deleting the engine, or the principal: `23503 … still referenced`. Note: RESTRICT answers 23503, not 23001.
- A second open run of the same part: `23505 runs2_one_open_idx`.
- After the first run ends, a new open run is accepted.

**Two sessions inserting at once** (`tg.mjs`):

| Case | B answered |
|---|---|
| A commits | B waited 1507 ms, then `23505` |
| A rolls back | B waited 1504 ms, then succeeded |
| B under `lock_timeout 1s` | `55P03` at 1001 ms |

**The engine's row** (`tg.mjs`, `tg2.mjs`):
- Held `for update`: a run insert naming the engine gets `55P03` after 1 s.
- Held `for no key update`, `for share` or `for key share`, or updated in non-key columns only: the insert goes through at once.
- The sweep holds the engine's row `for update` and then waits for a job a claim holds, while the claim inserts its run: `40P01 deadlock detected` at 1001 ms.
- The same with `for no key update`: no deadlock.

**Fact.** The run's key takes KEY SHARE on the engine's row after the job's row is already held. Decision 14 ("holds the engine's row") must hold it `for no key update` or weaker, or the sweep and a claim deadlock. The KEY SHARE is itself a lock taken "back" in decision 17's order.

### T-h. A frozen engine (`th.mjs`)

**Settings:** `idle_in_transaction_session_timeout = 0` on the instance and in the `os_engine` session; only `supabase_auth_admin` has 60000.

**What happened.** An `os_engine` session took a job row `for no key update` through a definer function. It was then frozen for 5 s, once by `SIGSTOP` on the node process and once on the server backend (`docker exec … kill -STOP`). In both cases, the frozen backend stayed `idle in transaction` with `xact_age` growing to 5.0 s. Another session:
- `skip locked`: `[]`
- `nowait`: `55P03`
- a plain wait: blocked by that pid, and got the row 4501 ms later, when the frozen side committed

After being let go, the frozen side committed normally. The node timer gap was 5014 ms when the client was frozen and 101 ms when the backend was frozen.

**Fact.** Nothing on the server ends or releases a sleeping engine's transaction. Its row locks stand for the whole sleep: skip-locked claimers pass over them, and plain waiters wait.

### What I could not do, and anomalies

- **T-b** was measured on copies of the tables without the real keys and the law's triggers, not on `os.jobs`/`os.parts` through the real doors.
- **T-a:** after measuring, I gave PUBLIC its EXECUTE back on the 22 functions as the superuser. The ACL became explicit until the instance was destroyed.
- **Brief vs SPEC:** the brief's letters do not match SPEC §3. There, T-g is the sleep and the key/index item does not appear; the brief has keys as T-g and the sleep as T-h.
- **A secret was printed by mistake.** A catalogue query of per-role settings printed the database setting `app.settings.jwt_secret` into this session. It is the Supabase CLI's public local default on the now-destroyed bench, not a company secret, and I am not repeating it here.
