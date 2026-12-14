# Bench trial: can pg-boss 12.25.1 carry the holding's work? (2026-12-14)

Written by an Opus 5.5 hand at high (the trials, the reading, the verdict); saved by the lead, who re-ran all nine
trial files on a fresh throwaway database the same day: `RUN_EXIT 0`, `TRIAL_GREEN` ×9, the observed values below
reproduced. His word for the trial: "Bunu biz niye deniyoruz? Tamam, dene bakalım."

## Verdict
1. **No, not as the carrier of work.** pg-boss can be made to hold every hard demand (every trial passes with a layer
   of ours above it), but that layer is the plan's own engine minus about three SQL statements, plus a reconciler.
2. **Strongest reason:** pg-boss changes job state by itself, on its own connection, with no `db` handle: lease
   expiry, flow unblocking, retention deletes and `stop()`'s `failWip`. Decision 5 (PLAN:63, the state change and its
   event in one transaction) and "the state rows are the truth" (PLAN:348) then hold only by reconciling a second
   state machine afterwards (T02b, T03a, T08).
3. pg-boss carries only the easy part: the SKIP LOCKED pick, `startAfter`, the heartbeat sweep and NOTIFY. Every hard
   demand had to be written in the layer. Two features the recommendation counted on were measured wrong for us:
   `groupConcurrency` over-admits (T07c) and `flow` leaves a failed parent's child blocked silently (T06d).

The recommendation of 2026-12-14 (session 17d4279e: "let pg-boss carry the work, a thin layer above") was made from
documents; this trial does not bear it out. The plan's text (STACK.md:23, PLAN:376-380, :856) stands unchanged.

## Bench setup
- **Database:** a throwaway container of the bench's own image, `public.ecr.aws/supabase/postgres:17.6.1.140`
  (PostgreSQL 17.6), named `pgboss-tezgah-20261214`, started with `--rm` on `127.0.0.1:55499`. Not
  `foundation/bench fresh`: that takes the host lock and removes whatever instance stands.
- **Versions:** pg-boss 12.25.1 and pg 8.22.0, measured from `foundation/tests/node_modules/pg-boss/package.json`;
  imported by relative path, read only.
- **Schemas:** each trial creates its own `t0N_boss` and `t0N_layer` schemas and drops them at the end.
- **The layer** (`bench/lib.ts`): tables `part`, `attempt`, `stop_row`, `desk`, `event`, and three functions —
  `claim` (his stop lock, then `fetch({db})`, then the attempt row and its event, in one transaction), `door`
  (`touch`/`complete` with `{db}` first, then the current-attempt check, then the act and its event), `birth`
  (`send({db})` together with the part row).

## Demands
Key: N = native, L = possible with our layer, F = fights the design.

| # | Demand | PLAN | Docs/source | Trial | Observed |
|---|---|---|---|---|---|
| 1 | First claim atomic | 361 | N, SKIP LOCKED (plans.js:1164-1283) | T01a | 3000 jobs / 8 processes: 3000 claims, all distinct |
| 2 | Each claim a new attempt; one row per attempt | 361-362, 328, 397-400 | L: one row per job, same id across retries, output overwritten | T01b, T02a | Layer 3000 attempts, max n 1; natively A and B had the same id |
| 3 | Fencing at every door | 361-364, 259 | F natively (complete/touch match `id AND active`; fail matches `< completed`); L | T02a/b/c | Natively stale touch=1, complete=1, output "A, stale". Layer refused A everywhere; 200/200 races, 0 deadlocks |
| 4 | Cancel reaches work in flight | 364 | N for the row | — | not run |
| 5 | Capacity limits starting, never running | 366-370 | N per fetch | T07a-d, T07x | Sequential ok, nothing cut. 8 simultaneous: over limit 100/100, up to 8. Lane lock: 0/100, max 2. `insert()` drops `group` |
| 6 | Expiry counted; cap → blocked + alert | 376-377 | L: pg-boss goes to `failed`/dead letter at its limit; `touch` doesn't extend `expireInSeconds` | T02d, T03a2 | Heartbeat lease works (10 s). Layer cap blocks, alerts and cancels |
| 7 | Downtime, sleep, his stop count no attempt | 377-378 | F: wall-clock expiry; `failWip` | T03a/b/c, T04c | Natively 2 outages → `failed`; a living lease expired after a 14 s freeze; `stop()` fails `work()` jobs. Layer: 0 counted |
| 8 | Unreadable control row refuses + alerts | 378 | L | — | not run |
| 9 | His stop before every claim | 381-392 | L; `work()` can't be hooked | T04a/b/c | ⚑ Row `FOR SHARE` starves the stop (420 ms, 891 claims slipped; once never landed). Advisory lock: 5 ms, 0 after |
| 10 | LISTEN + sweep | 360, 853 | N | — | not run |
| 11 | Due time never satisfies a dependency | 850-852 | N | T06a | Child unblocked only after parent completed and the resolver ran |
| 12 | Due occurrence claimed once | 853-854 | N while the row exists | T06b | 2nd send returned null; 8 fetchers → 1 claim |
| 13 | Due while down: once, unless `not_after` | 854-855 | N / L | T06c | A fired once; B handed out by pg-boss, refused by the layer |
| 14 | Ready on dependencies; failed dependency → blocked + event; one place for dependencies | 315-316, 341-342 | F: born-together only; failed parent → child blocked forever; resolver async | T06a/d/e, T05b | Failed parent: child blocked, nothing raised. Late dependency refused. 15-day blocked child deleted |
| 15 | State change + event in one transaction | 63, 346-348 | F: `supervise`/`resolveFlow`/retention take no db | T02b, T03a, T08 | No expiry event written; part `working` vs job `retry` |
| 16 | Wait days for him, no worker, no attempts | 291, 435 | L (a parked job is possible) | T05a/b | Layer: 0 jobs, 0 burned, released in the decision's transaction. Parked job safe (retention counts from `start_after`) |
| 17 | Decision + enqueue one transaction; birth together | 435, 304-306 | N via `{db}` | T08 | send, fetch, complete, fail, flow commit/rollback together; without `{db}` they commit apart |
| 18 | Step memory | 324-328 | absent | T02a | Output overwritten each attempt |
| 19 | Nothing cuts a running job | 369, 1535 | F (mild): `expireInSeconds` < 24 h; `work()` aborts | — | not run |
| 20 | Restart loses nothing; late worker changes nothing | 66-67 | — | T02, T03c | Holds only with the layer; `work()` loses an attempt on stop |

## Commands
```
docker run -d --rm --name pgboss-tezgah-20261214 -e POSTGRES_PASSWORD=tezgah -p 127.0.0.1:55499:5432 public.ecr.aws/supabase/postgres:17.6.1.140
bench/run.sh                                   # all nine, ~125 s; each prints PASS / FAIL / NATIVE lines and TRIAL_GREEN
node bench/t03b-sleep-repeat.ts sleep-native|sleep-layer 8   # PHASE_MS=1500 fixes the freeze phase
STOP_LOCK=row node bench/t04-his-stop.ts       # the starving stop
docker stop pgboss-tezgah-20261214
```
Paths are relative to this folder. The decisive lines are the Observed column.

## The layer versus the plan's own engine

| Responsibility | pg-boss carries | Layer must write | Plan's engine |
|---|---|---|---|
| Pick a part | `fetch` | claim transaction: stop lock, lane lock, attempt, event | one SKIP LOCKED UPDATE |
| Attempts, fencing | nothing | attempt table, door, lock order (job row before part row) | same, one row |
| Lease | heartbeat + supervisor | drives `supervise()` itself; renews after a sleep before sweeping | `lease_until` + sweep |
| Expiry → ready | yes, no event | a reconciler | one UPDATE with its event |
| Count and cap | `retry_count` (counts downtime) | own counter; `retryLimit` set high | own counter |
| Due times | `startAfter`, an id | `not_after`; re-read at firing | `wake_at`/`not_after` + sweep |
| Dependencies | `flow` (limits above) | `part_dependencies`; send when ready, so `flow` goes unused | `part_dependencies` |
| Waiting | nothing | waiting state; job born at release | same |
| Capacity | `groupConcurrency` (over-admits) | lane lock | same |
| His stop | nothing | stop lock; claims by `fetch` only | same |
| Retention | deletes rows | configure so nothing needed is deleted | none |

- **Saved:** the SKIP LOCKED pick, `startAfter`/backoff, the heartbeat sweep's SQL, NOTIFY, cleanup.
- **Added:** a second state machine (the two disagree in T03a); two attempt counters; a lock-ordering rule; pg-boss's
  supervisor and flow resolver scheduled by us; reads of pg-boss's internal `job` table, tied to its schema version; a
  second pg-boss schema with its own login rights; a rule that no other process supervises the work schema.

## What the trial found for the plan's OWN engine (for the contracts of the claim and the stop)
- ⚑ **His stop** read as a row `FOR SHARE` starves under steady claiming (waited 420 ms, 891 claims went through; once
  it never landed before the queue emptied). A fair advisory lock landed in 5 ms with no claim after it.
- ⚑ **Capacity** that limits starting needs a per-lane lock; counting running rows from each claimer's own snapshot
  over-admits.
- ⚑ **After a sleep** the engine must renew its own leases before it sweeps for expired ones.
- ⚑ **Two doors that lock two rows** need one lock order.

## UNVERIFIED
- Demands 4, 8, 10 and 19 (source and docs only).
- Once-only due ids being reusable after `deleteAfterSeconds` (7 days by default).
- The cause of the sleep-race difference between the two scripts, and a sweep already in flight at the moment of
  freezing.
- Sleep simulated by SIGSTOP of the engine with Postgres running; 2 and 15 days simulated by moving row times back.
- "About three statements saved" is a judgement, not a count.
- Concurrency tried at 8 processes only. Not run under the foundation's real logins.

## Read whole / searched (the hand's own account)
- **Read whole:** PLAN.md §1, §2 C/D/E/F/G/H, N.1-N.4, §8, stage-1 trials, parts rows 1-12;
  `foundation/clock/src/index.ts`, `foundation/tests/clock/on-a-fresh-instance.test.ts`, the package files,
  STACK.md:21-24; pg-boss `types.d.ts`, `index.d.ts`, `navigator.js`; `manager.js` 390-524 and 700-1339; `plans.js`
  1097-1845 plus the resolver, deletion and retry functions; `boss.js` 120-231; `index.js` 60-194.
- **Searched or read in part:** `how-it-is-opened.ts`, `bench/src/bench.ts`, `bench/src/cli.ts`; pg-boss `attorney.js`
  and `updateJob`; Context7 excerpts of pg-boss's `adapters.md` and `jobs.md`. `codebase-design.md` not read.

## Left behind
Nothing runs: the container is stopped and removed after each run, port 55499 free. Files: this report and `bench/`.
