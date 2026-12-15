<!-- The trial hand's report (Opus 5.5 at high, 2026-12-15), saved whole by the lead from the task's output. -->

## Report: piece 20 mechanisms tried on the bench (2026-12-15)

Scratch folder: `/tmp/claude-1000/-home-dxb-DxB-Global-OS/da1bb3f4-4d15-4907-80b7-d177566e17a1/scratchpad/trial-p20/`. It holds `files/` (my rough files), `hashes.txt` (their SHA-256), `root15/`, `root16/` and `root16-nodrop/` (the chain roots), `sql/` (every statement), `raw/` (the server's whole answers) and `gen/` (helper scripts).

- `db/` was copied at HEAD `5775b772`. HEAD moved to `87c59903` while I worked, but that commit touches nothing in `db/` or `foundation/chain`.
- Four instances were used, one at a time, each removed: A (sysid …6727, the upgrade road), B (…8471, upgrade without the drop), C (…2903, clean build without the drop) and D (…8695, clean build plus every behaviour test).
- Rough 0016 SHA-256: `4e55bd50…2c6eb6144` (full hash in `hashes.txt`). The `fn_moved` text in 0016 is byte-equal to `fn_moved.sql` from `function` to `$guard$` (4,268 characters, checked by a script).
- Repository: `git status --short db foundation` printed 0 lines.

### §0 What contradicts the contract, or cannot be built as it says

1. **Condition (f) read as `happened_at >= transaction_timestamp()` does not hold "written in the same transaction"** (decision 9).
   - **f5, a concurrent transaction:** session B began 0.5 s after A, wrote the right event (908) and committed. A then named it and was answered `UPDATE 1` (`raw/f5-A.out`, `f5-B.out`).
   - **f4, a forged time:** the owner inserted an event directly in an earlier, committed transaction, with `happened_at` a year ahead. A later transaction named it and was answered `UPDATE 1` (`raw/D-f.out`).
   - **f1, an earlier transaction's event:** refused, `23001 … [f-this-transaction]`.
   - **Nearest form that works:** read the event row's `xmin`. The condition is `pg_xact_status(((pg_current_xact_id()::text::int8 >> 32 << 32) | e.xmin::text::int8)::text::xid8) = 'in progress'` (`files/fn_moved.xmin-variant.sql`). Measured inside the guard:
     - refused f1, f4 and f5, each `23001`;
     - accepted an event written inside a released savepoint (f2) and inside a nested PL/pgSQL block with a handler (f3).
   - The plain `xmin = top-level xid` form fails f2 and f3, because those rows carry a subtransaction id.
   - ⚠ UNVERIFIED: the epoch arithmetic across xid wraparound, and with a frozen `xmin`, was not measured.
   - Afterwards the guard was put back from the rough file: `CHAIN_GREEN applied=0 …`, body restored = t.
2. **A plain `truncate os.jobs` or `truncate os.parts` is refused by the key rule, not by `os.fn_keep`.** The answer is `0A000 cannot truncate a table referenced in a foreign key constraint` (`raw/D-kept.out` lines 7 and 10). L3 and L4's "truncated: refused by `os.fn_keep`" holds only with `cascade` (T-g) or in a multi-table truncate. `truncate os.part_dependencies` alone is `23001 os.fn_keep`, since nothing references that table.
3. **The-chain §3 "every relation … named with its schema" cannot be obeyed literally by the recursive query decision 11 asks for.** The query's own name (`behind` in my `part_transition.sql`) is a bare name. The chain accepted it (`functions=11`). The house-form text should name this exception.
4. **§5 M's forecast that "the separation text's count of definer routines" moves did not hold here.** With three more definer routines, all granted to no one, the answer was `SEPARATION_EQUAL lines=238`, twice (`raw/D-separation-check.out`, `-2.out`).
5. **Upgrade with no `drop function if exists`:** 0016 stays applied while the functions pass is rolled back. The old six-argument writer still stands and neither door exists (`raw/B-after.out`). Every later run is red: `OFFENCE second-signature fn_event` / `CHAIN_RED manifest offences=1 applied=1`, then `applied=0` (`raw/B-up16nodrop*.out`). A correction would need a new file. The contract already decides the drop; this is what its absence costs.
6. **Note, not a contradiction:** a key refusal's DETAIL carries the key's values, for example `Key (job_id, own)=(<uuid>, t)` and `Key (actor_id)…`. Decision 12's "no message holds a value of a row" holds for the message text (the driver's `message` has none), not for DETAIL.

### §1 T-a: an absent client matches nothing (`raw/A-*.out`, `raw/D-ta.out`)

- **Generated column as a key:** a stored generated `own` is accepted on both sides — as the target `jobs_id_own_key (id, own)` and as the referencing column of `events_job_own_fkey`, ON DELETE RESTRICT. `jobs_id_client_key (id, client_id)` is accepted as a target, and a job with an empty client is inserted under it.
- **`own` cannot be written:** insert gives `428C9 cannot insert a non-DEFAULT value into column "own"`; update gives `428C9 … can only be updated to DEFAULT`.
- **The matrix, by direct inserts as the owner:**

| Event | Answer |
|---|---|
| Client's job, that client | accepted |
| Client's job, no client | `23503 events_job_own_fkey` |
| Client's job, the company's other client | `23503 events_job_client_fkey` |
| Own job, no client | accepted |
| Own job, a client | `23503 events_job_own_fkey` |
| A job with another company (own job or client's job) | `23503 events_job_fkey` |
| A part of another job | `23503 events_part_fkey` |
| A part with no job | `23514 events_part_check` |
| A job with no company | `23514 events_job_check` |
| A job no row holds | `23503 events_job_fkey` |
| The right part, job and client | accepted |

- **Upgrade over rows** (instance A, chain at 0015, then 100,003 committed events through the six-argument writer, 101 alerts):
  - `CHAIN_GREEN applied=1 standing=16 functions=11 reference=4`, with `events_kept` standing.
  - Old rows' columns: md5 `04e170a0…` before and after, equal. Alerts digest `fa568c0b…`, equal.
  - New columns: job 0 and part 0 filled; `own_null` 0; `own_disagrees` 0.
  - **Time:** the chain reported 0.1 s for 0016 over N = 100,238 rows. Measured statement by statement (rolled back): the stored generated column took 71.1 ms; each key 4.5–5.6 ms; each check 3.9 ms. The table holds an AccessExclusiveLock.
  - **What a writer meets at that moment:** 235 calls passed (about 1.2 ms each). Call 236 waited 117 ms, then got `42883 function os.fn_event(unknown,…,jsonb,boolean) does not exist`, as did all 5,765 calls after it (`raw/A-overlap-writer.out`).

### §2 T-b: the two standing keys and the word's check

- `events_company_id_fkey` and `events_client_fkey` dropped and added under the same names: accepted, both in separate statements (in 0016) and in one ALTER, over 100,238 rows (7.5 ms and 5.3 ms). `confdeltype` reads `r` for both; not deferrable; validated.
- `event_types_slug_check` written with `[.]`: accepted. The reference pass then gave the 13 words plus `trial.happened` under it (`reference=4`). Re-adding it in one statement over 14 words: accepted. `job.Routed` and `jobxrouted` gave `23514`; `job.routed.x` was accepted (`raw/A-tb.out`).

### §3 T-c: the status guard (`raw/D-tc.out`, `D-tc2.out`)

Every guard refusal was `23001` with the message `os.fn_moved: on os.<table> …`.

| Case | Answer |
|---|---|
| The door's order (writer, then status and `status_event_id` in one UPDATE) | accepted |
| No event | refused, "status and event change together" |
| `status_event_id` left as it was (= the event the row already names) | same refusal, so (e) is never reached |
| Another job's event | refused, (b) |
| A part's event named by the job, and the reverse | refused, (b), both |
| Another word | refused, (a) |
| A wrong `from` | refused, (c) |
| `job.working` carrying `on`; `job.waiting` with another `on` | refused, (d) |
| An older event of the right word | refused, (e) |
| `status_event_id` changed alone | refused, "together" |
| `waits_on` changed alone | refused, "together" |
| Born with another status | refused, born-status |
| Born with a `status_event_id` | refused, born-event |
| UPDATE touching neither column | `UPDATE 1` |

- **The same for a part:** no event, born `ready`, born with an event, another part's event — each refused.
- **Who speaks first:** a check (`jobs_status_check`, `jobs_waits_on_check`), then the keys (`jobs_status_event_id_fkey`, `jobs_owner_id_fkey`, `jobs_giver_id_fkey`), then `jobs_fixed`, then `jobs_moved`. The trigger order is in `D-tc2.out`.
- **Replica:** the installer can set `session_replication_role = replica`; the guard still refuses (no event; born routed). A `status_event_id` naming no row gives the guard's own "no row" refusal, because the keys are off. The owner setting replica itself gets `42501`.
- **Upsert, MERGE and COPY:** an upsert's update arm and a MERGE are judged as an UPDATE (refused with no event, taken with the right event). COPY of a row born `routed` is refused, born-status.

### §4 T-d: one lock order (`raw/d1-*`, `d2-*`, `d3*-*`, `d4-*`, `d5*-*`)

- **(1)** A held the job's row inside a move; B wrote an event naming the job through the writer and did not wait (2.75 ms).
- **(2)** A second move waited 2.51 s (observer: B on Lock/transactionid, blocked by A). After A committed, B judged fresh and was accepted (`waiting → working`). After A rolled back: `OS001 job.no_such_move`.
- **(3)** Part `done` in A, job `delivered` in B: B waited, then accepted (A committed) or `job.mandatory_part_not_done` (A rolled back). Reverse order, job `delivered` in A and part `done → waiting` in B: `part.job_ended` (A committed) or accepted (A rolled back).
- **(4)** Two `done` moves at once: the dependent was made `ready` once, by B, the second (event 77, `after` = B's part).
- **(5)** No pair among (1)–(4) deadlocked. Two pairs outside the protocol did, each `40P01`:
  - A took `select … from os.parts where id = P for no key update`, then `job_transition(J)`, while B ran `part_transition(P)`;
  - A moved J42 then J41, while B moved J41 then J42.

### §5 T-e: `OS001` and the writer's change

- **Made and raised:** `using errcode = 'OS001'` is accepted when the function is made. psql shows `ERROR: OS001: os.job_transition: job.no_such_move: …`.
- **Caught by name:** `exception when sqlstate 'OS001'` catches a door's refusal (NOTICE `caught: sqlstate=OS001 …`).
- **Through the tests' driver (pg 8.22.0):** `instanceof DatabaseError` true, `code: OS001`, and `message` exactly the door's text (`raw/D-te-driver.out`).
- **HTTP:** a door cannot be reached as the installer; the API has no installer session. With the public key: `HTTP 401 {"code":"42501","message":"permission denied for schema os"}`; with the admin key: `HTTP 403`, the same body. A probe of mine, granted to `anon` for the reading and then taken away (separation equal after), answered `HTTP 400 {"code":"OS001",…}`. The same probe raising `22023` also got `400` (`raw/D-te-http.out`).
- **Verdict lines:** clean build `CHAIN_GREEN applied=16 standing=16 functions=11 reference=4`; upgrade `CHAIN_GREEN applied=1 standing=16 functions=11 reference=4`. One signature after each (U1). Without the drop, see §0.5; a clean build without the drop is `CHAIN_GREEN applied=16 …` (`raw/C-*`).

### §6 T-f: a failure that reaches many (`raw/D-tf-*-move.out`)

| Dependents | Move took | Blocked | Events | Messages on `os:job:<id>` | Failed looks | Alerts |
|---|---|---|---|---|---|---|
| 70 | 19 ms | 70 | 70 + 1 | 75 (71 + 4 earlier moves) | 0 | 0 |
| 300 | 62 ms | 300 | 300 + 1 | 305 | 0 | 0 |

The server said nothing (no warning). Every unasked event comes after the asked one, in the order of part ids, and each row names its own event.

### §7 T-g: what a cascade reaches (`raw/D-tg.out`, `D-tg-graph.out`)

- **Refused by `os.fn_keep`:** agents, alerts, books, clients, companies, departments, event_types, events, job_types, jobs, part_dependencies, parties, parts, principals, relationship_kinds, relationships, seat_roles.
- **Taken:** book_tools, channel_kinds, channel_uses, channels, company_legal_homes, contact_authorities, contacts, liveness, model_makers, models, platforms, seat_role_tools, tools.
- **Reach, by following the keys:** every refused table's cascade reaches all five kept tables (alerts, events, jobs, part_dependencies, parts), except that alerts reaches only itself and part_dependencies only itself. `jobs.status_event_id` and `events.job_id` make a cycle.

### §8 T-h: the rest of the form

- **Snapshot:** `SNAPSHOT_RED expected_only=36 database_only=430`.
  - Lines only in the database (+): column 38, constraint 50, function-body 270, grant 28, reference 14, trigger 7, index 7, function 4, function-setting 4, function-arguments 3, relation 3, comment 1, ledger 1.
  - Lines only in the committed text (−): function-body 27, constraint 3, comment 2, function, function-arguments, function-setting and grant 1 each.
  - No new kind of line. The generated column appears as a `column` line with `generated s … default (client_id IS NULL)`; the committed text has no line with a generated value.
- **Separation:** `SEPARATION_EQUAL lines=238`.
- **Rules bent:** none besides the recursive query's bare name (§0.3).

### §9 T-i: what the contract gained after its audit

- **Isolation:** `current_setting('transaction_isolation')` reads `repeatable read` and `serializable`; the doors refuse them with `OS001 law.read_committed`, as does a session whose `default_transaction_isolation` is `repeatable read`. It cannot be faked after the first query (`25001`). A function's SET clause cannot carry it (`0A000`) (`raw/D-iso.out`).
- **Kept tables:** DELETE (also `where false`) on jobs and parts gives `23001 os.fn_keep`; UPDATE, DELETE and TRUNCATE on part_dependencies give `23001`; a plain truncate of jobs or parts gives `0A000` (§0.2).
- **The auditor's plant:** a job, two parts and a dependency, committed, then taken out in key order with each keeper switched off and `enable always` said again, committed. All rows left, and the triggers read `A` (`raw/D-kept2.out`). A job an event names, with the keeper off, gives `23503 events_job_fkey`. A rolled-back transaction leaves nothing.
- **The part law** (`raw/D-ti-law.out`):
  - The chain A ← B ← C with D ← A: when A failed, B, C and D became blocked, each carrying `after` = A, in id order after A's own event, with the asked move's actor.
  - `part.dependency_broken`, then accepted once A was waiting again.
  - `done → waiting` with a dependent working or done: `part.result_in_use`.
  - `done → waiting`: the ready dependent went back to waiting with `after`.
  - `working → blocked` asked: no `after` on it; its dependent was blocked with `after`.
  - A dependency added after its part became ready: `working` refused, `part.dependency_not_done`.
  - The sentence of decision 11 is broken by 0 parts.
- **L12 walked** (`raw/D-l12.out`): every move was taken (46 events, listed), the sentence was broken by 0 parts at every step, and three refusals came where expected:
  - `delivered` from waiting: `job.no_such_move`;
  - `delivered` with the check failed: `job.mandatory_part_not_done`;
  - a part of the closed job: `part.job_ended`.
  
  The cap's road (ready and working twice, then working → blocked) was taken. The job ends `closed`.

### §10 T-j: the auditor's own statements (SOL.md §10)

- **U1:** clean build and upgrade over rows give the same output: 56 constraints, keys validated and not deferrable, `confdeltype r` (except `events_type_fkey`, which is `a`); `own` is stored generated (`s`) on jobs and events; the old signature is NULL and the new one present (`raw/A-after.out`, `D-u1-clean.out`).
- **U2:** statement one gives `ERROR: OS001: law probe`; statement two gives `NOTICE: OS001 caught`.
- **U3:**

| Case | Answer |
|---|---|
| Read committed, A committed | B blocked by A, then accepted |
| Read committed, A rolled back | `job.mandatory_part_not_done` |
| The writer in B | not blocked |
| Repeatable read in B (two completions, and deliver) | `law.read_committed` at once, no wait |

- **U4:** as written, its `$1` and `$2` mean the part and the actor in the first statement, then the job and the part in the second; I bound them so. Answers: `part.blocked 70 / 0`, `part.failed 1 / 0`; 0 alerts; 75 looks, all private, on one topic, `os:job:<job>`.

### §11 What I could not measure, and what I read

**Not measured:**
- The guard hung wrongly (`39P01`).
- The logins calling the doors (only the catalogue was read: no EXECUTE for any login or platform role, and no table ACL).
- The locked test files themselves, because their root is fixed to the repository's `db/`.
- `pnpm foundation:bench --only proof`.
- The live screen part of U4.
- `xmin` across wraparound (UNVERIFIED).
- ⚠ UNVERIFIED, not measured: under REPEATABLE READ, the doors' "row" check (22023) runs on the old snapshot before the isolation check.

**Read whole:** TRIAL-HAND-BRIEF.txt, SPEC.md, TRIAL.md, TRIAL-2.md, 0015, `fn_event.sql`, `fn_keep.sql`, `fn_fixed.sql`, `fn_look.sql`, `bench/src/bench.ts` and `cli.ts`.

**Read in part:** the-chain.md §1–§5 and §8, SOL.md §10, schema files 0008/0010/0012/0013/0014, `a-send-that-fails.ts`, `the-rows.ts`, `the-sign-in-exchange.ts`.

**Only searched:** `foundation/tests/tells`, `bench/src`.

### §12 The instance removed

`INSTANCE_ABSENT`
