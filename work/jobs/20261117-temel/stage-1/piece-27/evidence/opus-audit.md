Reading is finished; I'm setting down the map now.

# Piece 27: integration map (facts only)

Paths: `S21` = `db/schema/0021-the-halal-screen.sql`, `S22` = `db/schema/0022-what-a-job-makes.sql`, `F/` = `db/functions/`.

**No release, request or outbox object exists in `db/`.** `release` is only a word allowed by `jobs_waits_on_check` (`0016:43-45`) and by `F/job_transition.sql:24`.

## 1. Signatures

| Function | Granted to | Evidence |
|---|---|---|
| `screen_report(run uuid, answer text, ruling_at int8, ruling text, about text, quote text) → text` | `os_engine` | `F/screen_report.sql:3-4,197` |
| `screen_decide(screening uuid, allow bool, words text) → text` | `authenticated` | `F/screen_decide.sql:3-4,87` |
| `fn_screen(words text[], own bool) → (reaches, ruling_at, rulings uuid[], terms int4[])` | nobody | `F/fn_screen.sql:3-4,68` |
| `order_read(run)`, `rulings_read(run)` | `os_engine` | `F/order_read.sql:2,46`; `F/rulings_read.sql:3,64` |
| `fn_order_texts(job)`, `fn_answers(job) → (headline, body)`, `fn_answers_write(job, actor)` | nobody | `F/fn_order_texts.sql:3`; `F/fn_answers.sql:3-4`; `F/fn_answers_write.sql:3` |
| `artifact_put(run, name, base, about, files) → int4` | `os_engine` | `F/artifact_put.sql:3-4,145` |
| `artifact_open(run, artifact) → (hash, files)`, `artifacts_read(run)` | `os_engine` | `F/artifact_open.sql:2,44`; `F/artifacts_read.sql:2,43` |
| `artifact_check(run, artifact, passed, words) → text` | `os_engine` | `F/artifact_check.sql:3,89` |
| `artifact_ask(run, kind, about, artifacts int4[]) → uuid` | `os_engine` | `F/artifact_ask.sql:3,108` |
| `choice_decide(ask, picked, words)`, `verdict_write(request, job, artifact, level, words)` | `authenticated` | `F/choice_decide.sql:3,87`; `F/verdict_write.sql:3,84` |
| `fn_approval_give(…11 args)`, `fn_artifacts(job)`, `fn_gate_met(part) → int4` | nobody | `F/fn_approval_give.sql:3-5,148`; `F/fn_artifacts.sql:3,47`; `F/fn_gate_met.sql:3,13` |

## 2. Keys and stored invariants

**Screening**
- One report per run: `screenings_run_key` (`S21:109`). Answers are `passed`, `asked` or `refused` (`S21:115`).
- `ruling_at` is a key onto `rulings(number)` (`S21:110`). The table has no subject, artifact or hash column (`S21:95-126`).
- Only an `asked` screening can be answered, once (`S21:149-158`).
- A named ruling under `refused` must carry a term (`S21:142-144`). At most one ruling is named (`S21:147`).

**Versions**
- The primary key is `(job_id, number)`. **`artifacts_exact_key (job_id, number, hash)`** is the key intended for the release (`S22:40,43`; `piece-26/SPEC.md:46`).
- `hash` is the SHA-256 of the file *list*, not of the bytes (`S22:61-62`). The database holds no bytes and does not prove they are stored (`piece-26/SPEC.md:65`).
- `asks.kind` allows only `choice` and `approval`, with one question per run across kinds (`S22:110,115`).
- `choices` and `approvals` key onto the versions offered (`S22:158-159,201-202`).

**Immutability**
- `os.fn_keep` refuses UPDATE, DELETE and TRUNCATE for everyone, the owner included (`F/fn_keep.sql:18-19`). It covers all five screening and all seven artifact tables (`S21:168-192`; `S22:67-261`).

**In force**
- The highest version of a name whose part is `done`, and whose run is that part's latest and ended `done` (`F/fn_artifacts.sql:12-21`).
- Check results count under the same "finished" test (`:22-25`).
- A run's own new version is therefore not in force until that run and its part are done.

## 3. Guards a worker door follows

Order in `artifact_put`, `artifact_check`, `artifact_ask` and `screen_report`:
1. Shape (`22023`), then read-committed. The secret test comes here in the artifact doors, but after the part test in `screen_report:92`.
2. `fn_actor`, then an unlocked look-up of the run's job and opener, giving `run.not_yours`.
3. The job row `FOR NO KEY UPDATE`.
4. The replay comparison, *before* eligibility, so a lost reply is answered after the run has ended.
5. `fn_run_may_act`, then the domain checks (`F/artifact_ask.sql:20-88`; `F/screen_report.sql:32-94`).

`fn_run_may_act` locks the run. It requires the same service, an open run, the current engine life, an unfinished job and an active agent (`F/fn_run_may_act.sql:26-51`). One open run per part is held by `runs_one_open_idx` (`0017:71`). It does not refuse a waiting job.

CEO doors check `fn_is_ceo()` first. After the last lock they check again, in a new statement, that the same principal is signed in (`F/choice_decide.sql:17-20,42-50`; `F/screen_decide.sql:17-20,42-50`).

## 4. Locks and races

| Door | Order |
|---|---|
| Worker doors | job → run |
| `screen_decide` | screening → job → principal (key share) (`:36-42`) |
| `choice_decide` | ask → job → principal (`:36-42`) |
| `verdict_write` | job → principal (`:32-36`) |
| `fn_approval_give` | source → ask → job (`:48-53`) |
| `ruling_write` | CEO's principal only (`F/ruling_write.sql:68`) |

- **`ruling_write` takes no job lock.** A ruling can commit while another door holds the job. Current protection is the `ruling_at` comparison inside one statement's snapshot, `screen.rulings_moved` (`F/screen_report.sql:118-133`).
- The decision doors' `KEY SHARE` does not conflict with `ruling_write`'s `NO KEY UPDATE`, so that lock does not order them either.
- `artifact_put` and `part_transition` take the job lock, so in-force status is stable while a door holds it.
- A part can be taken back from `done` unless a dependent is `working` or `done` (`F/part_transition.sql:92-97`). Taking it back ends its version's in-force status.
- `fn_moved` ties a job's status and wait to its event, not to the record waited for (`F/fn_moved.sql:45-56`). Piece 26 kept that deliberately (`piece-26/SPEC.md:23`).

## 5. Invalidation today

- **New version:** it starts unchecked, and the old check stays on the old number. `artifact_ask` refuses a version not in force (`:86-88`).
- **Gate:** only its newest question counts (`F/fn_gate_met.sql:6-11`). A gate's run may still hand in a newer version after a yes: "in force is not approved" (`BUILD.md:990`).
- **Client answer:** a contrary answer said at the same time or later wins (`F/fn_approval_give.sql:90-94,120`).
- **New ruling:** an order's earlier pass is *not* invalidated (`piece-25/SPEC.md:204`). A delivery's pass must be, by hash and `ruling_at` (`:220`).

## 6. Extension points: screening

Required by `piece-25/SPEC.md:220` and `BUILD.md:966`:

| Today | Where |
|---|---|
| The text judged is always `fn_order_texts(job)` | `screen_report:97`; `rulings_read:51`; `order_read:42` |
| `screen.other_part`: only the `halal.screen` part | `screen_report:89`; `order_read:39`; `rulings_read:42` |
| Any allowance on the job blocks a refusal; `screen.answered_already` is job-wide | `screen_report:149-158` |
| `refused` only if no other part ever had a run | `screen_report:161-164` |
| `asked` moves the job to wait on `ruling`; `refused` cancels it | `screen_report:185-190` |
| His no cancels the job; his yes writes the desk answer | `screen_decide:77-81` |
| `part.not_screened` | `part_transition:82-87` |
| `job.no_question`, `job.ruling_open`: every question of the job | `job_transition:52-64` |
| Sweep: the same job-wide test, twice | `needs_sweep:27-31,57-61` |
| `fn_answers` includes every allowed screening, with no subject | `fn_answers:22,26-35` |
| A deal's turn reads any refusal or no on the job | `job_open:183-191` |

Two consequences of the current code:
- `ruling_open` needs *all* questions allowed. A delivery no left on a live job would hold every later `ruling` wait.
- `fn_part_open` refuses a second `halal.screen` part, `part.screen_stands` (`:90-94`). The SPEC row does not name this one.

## 7. Extension points: artifacts and release

From `BUILD.md:612-619,990`, `piece-26/SPEC.md:213` and other §11 rows:

- **Request:** a key stable across retries and a hash of the act; frozen after draft; asked only by the current attempt. The class comes from the rule table, and a client delivery is gated whatever its name. Decision and enqueue are one transaction, a duplicate joins the first, and a change after approval voids it (`BUILD.md:612-619`).
- **Release record:** its one writer is the decision door, keyed onto `artifacts_exact_key`.
- **`release` wait:**
  - It must begin from `working`, on an unanswered recorded question. Today `routed → waiting` on `release` is also legal, and no record is required (`job_transition:43-45,52-83`).
  - The sweep does not resume it (`needs_sweep:26-36`).
  - `delivered` is reachable only from `working` (`:45`), with all mandatory parts done and none open (`:95-101`).
- **Needs:** finished work is not held by a need (`BUILD.md:953`). The law already allows that resume when no part is open (`job_transition:84-91`).
- **Approval after sending:** it may concern a sent version that a newer one has overtaken. `artifact_ask:86` refuses that today.
- **Freshness:** 27 also asks, before an outward act, whether the spec, an input or a decision in force has changed since the run's slice (`BUILD.md:937`).
- **Pause:** an uncounted end word, plus one more argument each on `part_transition` and `fn_run_over` (`BUILD.md:917`). Another road to `done` restates piece 22's decision 9 (`:930`).
- **Desk:** a new answer type must enter the filter and the `CASE` in `fn_answers` (`:20-60`). The §11 row for a new desk kind is `BUILD.md:929`.
- **Left open for 27:** whether a delivery must be checked; which sending an answer speaks of.
- **Content:** released files are read for secrets. Pictures and films have no text, and "no text" is never a pass.

## 8. Coverage

**Read whole:** `S21`, `S22`; every function in §1; `fn_rulings_in_force`, `ruling_write`, `fn_screen_form`, `fn_run_may_act`, `fn_run_over`, `fn_part_open`, `part_transition`, `job_transition`, `needs_sweep`, `run_claim`, `call_start`, `fn_event`, `fn_moved`, `fn_keep`, `fn_is_ceo`, `fn_looks_secret`; `event_types.json`; SPECs 25 and 26; `BUILD.md` §11.

**Read in part:** `BUILD.md` §6 (lines 555-644), `job_open` (110-309), `fn_desk_write` (95-219).

**Searched only:** `0016`, `0017`, `0020`, `engine_sweep`, `desk_read`, `desk_headlines`; all of `db/` for `release`, `action_request`, `outbox` and `deliver`.

**Not confirmed:**
- `fn_fixed`, `fn_actor`, `run_end` and `fn_needs_unmet` were not opened. Whether `fn_fixed` can express "frozen once it leaves draft" is unknown.
- No rule table for act classes turned up, but I ran no dedicated search for one.
- PLAN.md and the tests were not read. Nothing was executed, so lock behaviour is read from the code, not observed.
