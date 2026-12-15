# B85 — stage 1, piece 20: jobs, parts and the law

**What stands when it closes:** a job and its parts are rows, and a job's or a part's status changes in one way
only — through a door that knows the allowed moves and writes the event of the move in the same transaction. A
status written without the event of exactly that move is refused by the database, for everyone, the owner
included; that no other code writes one is held by reading the files (decision 9 says where that line runs). Nothing of it is on his
screen yet: the first screen (piece 35) reads these rows.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN
pieces=18`, the new lock `piece-20` among them.

Written 2026-12-15 by the lead (Fable 5.2 at high) from PLAN.md §2 C–§2 E and §4, BUILD.md §6 (piece 20) and §11,
piece 19's SPEC §8 and §11, and the two reading reports (`evidence/R1-report.md`, `evidence/R2-report.md`). **This
contract holds no code** (his yes of 2026-12-15, `hands.md`): it names every table, column, constraint, trigger,
function, word and refusal, and lists the cases; the tests are written from it by one Astra session, the code by
another that sees this contract and the tests, and a fresh Fable 5.2 audits — the tests against §5, then the code.
A sentence marked **[choice]** decides what no source decides; its reason stands beside it.

## 1. What the piece leaves standing

- Three tables — `os.jobs`, `os.parts`, `os.part_dependencies` — in one schema file, `0016`.
- The law, in two doors: `os.job_transition` and `os.part_transition`. Each holds its table of allowed moves and
  the conditions of a move, refuses everything else by a named rule, and writes one event for every row whose
  status it changes.
- One new guard, `os.fn_moved()`: a status changes only together with the event of that move; and a job's and
  a part's row never leaves.
- `os.events` given its job and its part; the writer `os.fn_event` taking them; the catalogue's first thirteen
  words.
- What piece 19 handed this file (its SPEC §8, §11): the event's keys onto a company and a client said ON DELETE
  RESTRICT, the table's comment on gaps, the word's check written `[.]`.
- **No grant.** Neither door is granted to a login, and no login is granted a table (§2, decision 14).

Not here, each named with its piece in §8: the birth (24), runs and the claim (21), the desk and a part's spec
(22), artifacts, his choice and the client's approval (26), a gated act (27), stop and cancel as his controls
(stage 2).

## 2. What is decided here [the lead], with the reason

### The tables

1. **`os.jobs`.** No column has a default: a row says what it is.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key |
   | `company_id` | `uuid not null`, key onto `os.companies (id)` |
   | `client_id` | `uuid`, empty for the company's own work; key `jobs_client_fkey (company_id, client_id)` onto `os.clients (company_id, id)` |
   | `own` | `boolean`, generated and stored: `client_id is null` (decision 4) |
   | `job_type_id` | `uuid`, empty for "unclear"; key `jobs_job_type_id_fkey` onto `os.job_types (id)` |
   | `book_id` | `uuid`; key `jobs_book_fkey (book_id, job_type_id)` onto `os.books (id, job_type_id)`; check `jobs_book_needs_a_type_check`: `book_id is null or job_type_id is not null` |
   | `came_through` | `text not null`; check `jobs_came_through_check`: one of `ceo`, `client`, `clock`, `revenue`, `owner` |
   | `giver_id` | `uuid not null`, key onto `os.principals (id)` |
   | `owner_id` | `uuid not null`, key onto `os.principals (id)` |
   | `value_tier` | `text not null`; check `jobs_value_tier_check`: one of `simple`, `normal`, `valuable` |
   | `priority` | `integer not null` |
   | `due_at` | `timestamptz`, finite when given (`jobs_due_at_check`) |
   | `wake_at`, `not_after` | `timestamptz`; check `jobs_due_time_check`: each finite when given, `not_after` only with `wake_at`, and not before it |
   | `status` | `text not null`; check `jobs_status_check`: one of `received`, `routed`, `working`, `waiting`, `delivered`, `closed`, `cancelled`, `failed` |
   | `waits_on` | `text`; check `jobs_waits_on_check`: one of `need`, `ruling`, `choice`, `approval`, `release`, and given exactly when the status is `waiting` |
   | `status_event_id` | `bigint`, key onto `os.events (id)` (decision 9) |

   Unique: `jobs_company_id_key (company_id, id)`, `jobs_id_own_key (id, own)`, `jobs_id_client_key (id,
   client_id)`. Two more checks: `jobs_routed_has_a_type_check` — a status other than `received`, `cancelled` or
   `failed` only with a job type; `jobs_inside_door_check` — `client_id is not null or came_through <> 'client'`.
   - *The five doors a job came through* **[choice]**: PLAN.md §4 rule 1 names four — him, a client's mail or
     message, the clock (a calendar, an event, a line's run), the holding's own revenue work — and §2 D a fifth
     inside door, an owner's part (work a part or a tool's check opens). `jobs_inside_door_check` is §2 D's
     sentence held by the database: an outsider's request never passes as the company's own work.
   - *`value_tier`* **[choice]**: PLAN.md §2 D's three words. Stage 1 writes `normal` only; no door of this piece
     reads it. It is the value the doors will read; the brief on the desk keeps the giver's words (piece 22).
   - *An unclear job is not worked* **[choice]**: routing is deciding the type, so a job with no type goes from
     `received` only to `cancelled` or `failed`. The type and the book are fixed once written (decision 3), the
     empty value too: the door that later gives an unclear job its type (not in stage 1 — stage 1's reception opens
     nothing unclear, BUILD §3 choice 5) says the trigger again with a write-once form.
   - *The owner is a principal chosen at birth, tied by no key to the menu* (piece 18's SPEC). It may change
     (a control change, stage 2), so it is not fixed. The giver is fixed.
   - *No pattern column, no line, no project, no deal, no source key*: each arrives with its table, as an added,
     empty-able column over rows that stand (PLAN.md §2 D; piece 19, decision 10: a bare column that waits for
     its key is a column nothing checks).
   - *`due_at` is what was promised; `wake_at` and `not_after` are the clock's* (PLAN.md N.4): three columns, three
     meanings. No door of this piece reads them.
2. **`os.parts`.** No default.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key |
   | `job_id`, `company_id` | `uuid not null`; key `parts_job_fkey (company_id, job_id)` onto `os.jobs (company_id, id)` |
   | `kind` | `text not null`; check `parts_kind_check`: one of `plan`, `work`, `check`, `walk` |
   | `origin` | `text not null`; check `parts_origin_check`: one of `own`, `called`, `class` |
   | `reason` | `text` — the caller's reason |
   | `rule` | `text` — the rule that made it |
   | `mandatory` | `boolean not null` |
   | `lane` | `text not null`; check `parts_lane_check`: one of `seat`, `studio`, `machine` |
   | `seat_role_id` | `uuid not null`, key onto `os.seat_roles (id)` |
   | `agent_id` | `uuid`; key `parts_agent_fkey (agent_id, seat_role_id)` onto `os.agents (id, seat_role_id)` |
   | `wake_at`, `not_after` | as a job's (`parts_due_time_check`) |
   | `status` | `text not null`; check `parts_status_check`: one of `waiting`, `ready`, `working`, `done`, `failed`, `blocked` |
   | `status_event_id` | `bigint`, key onto `os.events (id)` |

   Unique: `parts_job_id_key (job_id, id)`. Six checks hold who made a part and why, each written so that an
   empty value is refused and never passes as unknown:
   `parts_called_has_a_reason_check` — `origin = 'called'` only with a reason that holds a character that is no white space and is
   500 characters at most, and with no rule; `parts_called_is_work_check` — `origin = 'called'` only with `kind =
   'work'`; `parts_class_has_a_rule_check` — `origin = 'class'` only with a rule, in the form of a catalogue word
   or a single such name, 64 characters at most, and with no reason; `parts_own_has_neither_check` — `origin =
   'own'` with neither; `parts_class_is_mandatory_check` — a part its job's class fixed is mandatory; and
   `parts_check_is_mandatory_check` — so is every part of kind `check` (PLAN.md §2 D: "a mandatory part or
   check").
   - *Three origins* **[choice]** — this answers the audit's A3 (BUILD §11) with what code can hold, the form
     (PLAN.md §4 rule 2): `own`, a part the job's owner does itself; `called`, a *work* part the owner opens for
     another seat — a separate hand, with the caller's recorded reason; `class`, a part the job's class fixes — a
     check, the screening, a second plan and its judge — with the rule that made it and never a reason. The three
     designs are work parts, `own` or `called` as their maker is; the merge after his choice is the owner's `own`
     work part. That an `own` part's seat is truly the owner's, and that a `called` part is truly independent, are
     the opening door's check and the master's judgement (pieces 24, 39; §8). "Another seat" is another agent
     than the owner's.
   - *The rule is a name nothing keys yet*: the rule table is stage 2's. Until then a `class` part carries a
     word in the right form — a form is no rule: the names stage 1 uses are fixed where they are first written
     (piece 30), and the rule table takes those names when it arrives.
   - *A part carries its company and never a client*: its scope is its job's, read through the key. A row that
     has no client column has nothing to mismatch.
   - *`mandatory` is fixed* (decision 3): a part that could be made optional after it was opened would open the
     law's own gate.
   - *The lane's three words* are PLAN.md §2 F's three capacities. Attempts and their cap arrive with the runs
     (piece 21), as columns over rows that stand.
   - *A part is born `waiting`* and is made `ready` by a move, so that "became ready" is an event like every
     other.
3. **Fixed once written** — `os.fn_fixed`, hung `after update … for each row`, `enable always`:
   `jobs_fixed` on `id`, `company_id`, `client_id`, `job_type_id`, `book_id`, `came_through`, `giver_id`;
   `parts_fixed` on `id`, `job_id`, `company_id`, `kind`, `origin`, `reason`, `rule`, `mandatory`, `lane`,
   `seat_role_id`. A named agent may change (a suspended seat's part goes back to the queue, stage 2). Kept from
   removal: `jobs_kept` and `parts_kept` (decision 9).
   **Every key this file writes is ON DELETE RESTRICT** — onto a guarded table by the-chain §3's rule, and onto
   the others **[choice]** so that one sentence holds for the whole file: a row a job, a part or an event names
   is not removed.
4. **"An absent client matches nothing", held by keys** (BUILD §11, piece 17 §9 C). Under MATCH SIMPLE a key
   `(job, client)` is not checked when the client is empty, so a row hanging from a client's job could say it is
   the company's own. `os.jobs.own` is a stored, generated `client_id is null`; a row that hangs from a job and
   carries a client carries the same generated column and **two** keys — `(job_id, own)` onto `jobs (id, own)`,
   never empty, and `(job_id, client_id)` onto `jobs (id, client_id)`: the first holds that the row is the
   company's own exactly when its job is, the second that a client named is the job's. `os.events` is the first
   such row (decision 8); the desk and memory's store take the same pair (pieces 22, 23; §8). A part, the desk and the tool door read a scope through the job; a dependency's key says
   nothing of an input that comes from another job — that is by equal scope or by grant, at its door.
5. **`os.part_dependencies`** — `part_id`, `needs_id`, `job_id`, all `uuid not null`; primary key `(part_id,
   needs_id)`; keys `part_dependencies_part_fkey (job_id, part_id)` and `part_dependencies_needs_fkey (job_id,
   needs_id)` onto `os.parts (job_id, id)`; check `part_dependencies_other_check`: `part_id <> needs_id`.
   **It is kept**: `part_dependencies_kept`, `os.fn_keep`, before UPDATE, DELETE or TRUNCATE of the statement,
   `enable always`.
   - *Inside one job, by the keys.* This is also the answer to BUILD's "a part of a job with no client that
     names a client's row as its input, refused": at this piece the one input a part can name is a part it
     depends on, and a part of another job — another client's, or a client's where its own job has none — is
     refused at the key. It is the piece's analogue and no more: the inputs a spec names beyond that, with their
     versions, arrive with their tables, and pieces 22 and 26 owe one shared case of a stale and of a wrong
     client's version (§8).
   - *Kept* **[choice]**: "a removed dependency never counts as met" (PLAN.md §2 D) is held by the row that
     cannot be removed. A dependency declared wrongly is not corrected at stage 1; the recorded replacement of a
     dependency, and the cancelling of a part, arrive together with stage 2's controls (decision 11).
   - *Written only while its part is `waiting`, under the job's lock, never onto a part that is `failed` or
     `blocked`, and never closing a cycle* — the opening doors' (24, 39), each with its case. The law's own second
     line stands beside them: no move into `ready` or `working` passes with a dependency not done.

### What the system tells of them

6. **Thirteen words** enter `db/reference/event_types.json`, one for each status a move can arrive at:
   `job.routed`, `job.working`, `job.waiting`, `job.delivered`, `job.closed`, `job.cancelled`, `job.failed`;
   `part.ready`, `part.working`, `part.waiting`, `part.done`, `part.failed`, `part.blocked`. The word of a move
   is the family, a dot, the status arrived at; its meaning is that move of that row and nothing else, for good —
   a word an event names never leaves. A birth's word is its door's (24) and is none of these.
   **The payload's fixed names**: `from` — the status left — in every one; `on` — what the job waits on — in
   `job.waiting` only; `after` — the id of the part whose move caused this one — in a part's event that a door
   wrote unasked (decision 11), and in no other. Every value is a status word, a `waits_on` word or a uuid read
   from a typed column. No reason, no rule, no text a human or a model wrote. Only the two doors write these
   words (L9).
7. **No move of this piece raises an alert.** No source asks one: a dependency that failed blocks "with an
   event"; the cap's alert is piece 21's, raised with its own event; what asks for his eye beyond that is his
   policy (stage 2).
8. **`os.events` gains** `job_id uuid`, `part_id uuid` and the generated `own` of decision 4 (on an event it says
   only that no client is named — true also of an event with no company), with: key `events_job_fkey
   (company_id, job_id)` onto `os.jobs (company_id, id)`; `events_job_own_fkey (job_id, own)` onto `os.jobs (id,
   own)`; `events_job_client_fkey (job_id, client_id)` onto `os.jobs (id, client_id)`; `events_part_fkey (job_id,
   part_id)` onto `os.parts (job_id, id)`; checks `events_job_check` — a job only with its company — and
   `events_part_check` — a part only with its job. Every key of this file is immediate and not deferrable. In the
   same file: `events_company_id_fkey` and `events_client_fkey` said ON DELETE RESTRICT **under those names**; the
   table's comment ends "…a gap in its numbers is no removal and names no door"; `event_types_slug_check` says the
   same form with `[.]` for the dot.
   **`os.fn_event(type text, actor uuid, company uuid, client uuid, job uuid, part uuid, payload jsonb, alert
   bool) returns bigint`** — the old signature dropped by `0016` (`drop function if exists`), the new one in the
   function's file; after a clean build and after an upgrade one signature stands.
   - *The caller names the narrowest row and nothing above it.* With a part: `job`, `company` and `client` are
     given empty and the writer reads them from the part's job. With a job and no part: `company` and `client`
     are given empty and read from the job. With neither: as piece 19, its three scopes. A caller that names a
     row and also anything that stands above it is refused (`22023`) even where the two agree, and so is a part
     or a job no row holds — the writer reads the row before it sends, so nothing is sent. Its refusals open with
     `os.fn_event:`, as they do now.
   - *The topic of an event that names a job is `os:job:<the job's uuid>`* — a part's event too: PLAN.md N.2's
     "its job's channel". One send for one event, as before. **Nothing of a job is said on its company's topic by
     the writer** **[choice]**: a job's birth is — by its own door, which calls `os.fn_look` on the company's
     topic itself and keeps what that send answered where a reader finds it (piece 24; "a birth is said on the
     parent's topic", piece 19 decision 17). A screen that shows a company's jobs opens the topics of the jobs it
     shows and learns a new one from the company's topic; what a list that a job newly enters needs, and whether
     the open topics fit the tenant's limit, are piece 35's measurements — if they do not fit, the writer's rule
     changes there.
9. **The status guard: `os.fn_moved()`** — what the database holds of "a status column refuses any other write".
   Every door runs as the owner, and neither standing guard can tell a door's write from another
   (`R2-report.md` §6); a setting a door sets for its transaction could be set by any other code; and a second
   authority that alone may write a status would end "everything of `os` is its owner's" (the-chain §4) — a
   change of the architecture, weighed with the company's install (stage 5), not made here. So the line runs in
   two parts, said plainly. **The database holds:** a status, and what a job waits on, change only in the
   statement that also names, in `status_event_id`, the event of exactly that move, written in the same
   transaction. **Reading holds:** no file but the two doors writes a status or names one of the thirteen words
   (L9). Hung `after insert or update … for each row`, `enable always`, with two arguments — the family and the
   status a row is born with: `jobs_moved ('job', 'received')`, `parts_moved ('part', 'waiting')`.
   - *On INSERT*: the status is the one a row is born with, and `status_event_id` is empty.
   - *On UPDATE*: where none of `status`, `status_event_id` and — on a job — `waits_on` differs, nothing is
     asked. Otherwise `status` and `status_event_id` both differ, and the event `status_event_id` now names
     (a) is of the word `<family>.<the new status>`; (b) names this row — a job's event names the job and no
     part, a part's names the part; (c) carries in `from` the status the row had; (d) on a job, carries in `on`
     what the row now waits on, and carries no `on` where it waits on nothing — the name absent, an `on` whose
     value is null refused; (e) has a number greater than the
     one the row named before, any number where it named none; (f) was written by this transaction — read from
     the event row's own transaction, which is still in progress, a savepoint's and a nested block's included;
     never from its time alone, which a concurrent transaction and a forged row both pass (`evidence/TRIAL.md`
     §0.1). The row keeps only the low half of that transaction's number, so one line closes what a wrap of those
     numbers would open: an event whose time lies more than a day before this transaction began is not its own.
     A day, not the exact moment, so that a clock set back a little refuses no right move.
   - *A number no event holds* is refused before the guard is asked, by the row's own key (`23503`,
     `jobs_status_event_id_fkey`, `parts_status_event_id_fkey`): the server fires a row's triggers in the order of
     their names. Either way the status does not move.
   - *Refused* with `23001`, the message opening `os.fn_moved:` and naming the table — never a value of a row. Hung
     wrongly (no AFTER trigger of each row on INSERT or UPDATE, or not exactly two arguments): `39P01`.
   - *A row of these two tables never leaves*: `jobs_kept` and `parts_kept`, `os.fn_keep`, before DELETE or
     TRUNCATE of the statement, `enable always` — so a row cannot be removed and written again in its first
     status.
   - *A guard's first form is its whole form* (the-chain §3): `0016` makes it with the text of `fn_moved.sql`,
     byte for byte, after the tables and the event's columns it reads stand, and a case holds the two equal. The
     fixture chains carry it (a trigger rests on it).

### The law

10. **A job's moves.** `os.job_transition(job uuid, status text, actor uuid, waits_on text) returns bigint` — the
    number of the move's event.

    | From | To |
    |---|---|
    | `received` | `routed` |
    | `routed` | `working`, `waiting` |
    | `working` | `waiting`, `delivered` |
    | `waiting` | `working` |
    | `delivered` | `closed` |
    | `received`, `routed`, `working`, `waiting` | `cancelled`, `failed` |

    - *`routed → waiting`* **[choice]**: a job whose seat lacks a tool "is born and waits" (BUILD §6, piece 24)
      before it has worked; the arrow PLAN.md draws between `working` and `waiting` does not carry that.
    - *Delivered only from `working`* **[choice]**: `delivered` is the job's last delivery; a sample or a
      revision sent before it is an outward act of a job that works or waits (26, 27, 41).
    - *What a job waits on changes only through `working`*: there is no move from `waiting` to `waiting`. A door
      that ends one wait and opens the next makes both moves in its one transaction; no other session sees the
      job between them.
    - **Conditions.** To `routed`: the job has its type (`job.type_unknown`; the table's own check stands behind
      it). To `delivered`: every mandatory part of the job is `done` (`job.mandatory_part_not_done`) and no part
      of the job is `waiting`, `ready`, `working` or `blocked` (`job.part_open`) — an optional part that failed
      does not hold a delivery, an open one does, and is finished or failed first. To `waiting`: `waits_on`
      given, a word of the list; to any other status: `waits_on` empty.
    - **A wait ends only by its record — the binding hand-over.** `waiting → working` is asked by the door that
      resolved what the job waited on. At this piece no such record stands, and the move is taken for every
      word. Each piece that brings a record brings its condition into this door, as a rule of its own name, with
      the case "resumed without the record, refused": the need (24), his ruling (25), his choice and the client's
      approval (26), his release (27). Piece 26 also brings "a job whose class asks his choice is not delivered
      without it", and 41 the receipt a delivery is recorded on. Until 26 stands, "not delivered while it waits
      on a choice" is held as far as rows exist to hold it: no delivery from `waiting`.
    - *From `delivered` on, the parts are frozen* (decision 11): `delivered`, `closed`, `cancelled` and `failed`
      are a job's ended statuses for its parts. That a cancellation reaches work in flight is stage 2's control;
      here a part of an ended job is a row nothing can move, and a screen shows it as ended work (35).
11. **A part's moves.** `os.part_transition(part uuid, status text, actor uuid) returns bigint` — the number of
    the asked move's event.

    | From | To | Condition |
    |---|---|---|
    | `waiting` | `ready` | *may be ready* |
    | `ready` | `working` | the job is no longer `received` (`part.job_not_routed`); then *may be ready*, read again |
    | `working` | `ready` | *may be ready* |
    | `working` | `done`, `failed`, `waiting`, `blocked` | — |
    | `failed` | `waiting` | no part it depends on is `failed` or `blocked` (`part.dependency_broken`) |
    | `done` | `waiting` | no part that depends on it directly is `working` or `done` (`part.result_in_use`) |
    | `blocked` | `waiting` | no part it depends on is `failed` or `blocked` (`part.dependency_broken`) |

    *Why a part is not worked under a `received` job:* routing is deciding what the job is (decision 1), and a part
    worked before it spends on a job nobody has understood. Such a part may be made `ready`; it is not worked.
    *Why `failed → waiting` asks what `blocked → waiting` asks:* a failed part whose own dependency broke after it
    would otherwise wait behind a failure that has already spoken, and nothing would ever block it again.

    **One predicate, *may be ready***: every part it depends on is `done` (`part.dependency_not_done`). Every
    road into `ready` — asked or unasked — and the move into `working` pass through it and through nothing else;
    a piece that gives a part another thing to wait on (26, 27) adds it to this one predicate.
    **What the door does unasked, in the same transaction, each with an event of its own that carries `after`
    — the id of the part asked about:**
    - a part becomes `failed` or `blocked` → every part that depends on it, **directly or through others**, and
      is `waiting` or `ready` becomes `blocked`: nothing behind a failure waits for ever unseen;
    - a part becomes `done` → each part that depends on it directly, is `waiting` and now *may be ready* becomes
      `ready`;
    - a part leaves `done` → each part that depends on it directly and is `ready` goes back to `waiting`.
    So this holds after every move: **a part is `ready`, `working` or `done` only while every part it depends on
    is `done`** (given dependencies written as decision 5 says).
    - *There is no `cancelled` for a part at stage 1* **[choice]**: cancelling is stage 2's control (BUILD §1),
      and a cancelled part that others depend on, or that is mandatory, needs the recorded replacement that
      arrives with it. The status word and its catalogue word arrive then, by a check said again.
    - *`working → blocked`, asked* is the cap's (21): piece 21's outer door asks it with the attempt it counted
      and raises its alert. A part blocked by a dependency carries `after` in its event; one blocked by the cap
      does not.
    - *`working → ready`* is the part given back — a lease that ran out, a handover (21, 40); *`working →
      waiting`* a part that pauses (27). *`done → waiting`* and *`failed → waiting`* are "a failed check returns
      the part to its owner" (PLAN.md §2 F, §4 rule 3): the checked part goes back only while nothing that
      consumed its result runs or stands done — the failed check itself is `failed`, so it does not hold it —
      and a deeper return is made from the last part upward. Who then works it is the claim's and the handover's
      (21, 40).
    - *An ended job freezes its parts*: every asked move of a part whose job is `delivered`, `closed`,
      `cancelled` or `failed` is refused (`part.job_ended`).
    - *An unasked move's actor is the asked move's*: who acted caused it. The asked move's event is written
      first and has the smallest number; the unasked events follow in the order of their parts' ids.
12. **A refusal names its rule** (PLAN.md §2 H). A refusal of the law is SQLSTATE **`OS001`** **[choice]** — a
    class of the holding's own, so that a caller tells "the law said no" from a fault — and its message opens
    with the door's name, then the rule's name: `os.job_transition: job.no_such_move: …`. The rules, eleven:
    `job.no_such_move`, `job.type_unknown`, `job.mandatory_part_not_done`, `job.part_open`; `part.job_ended`,
    `part.no_such_move`, `part.job_not_routed`, `part.dependency_not_done`, `part.dependency_broken`,
    `part.result_in_use`; and
    `law.read_committed` (decision 13). A call that is no question is `22023`, the message opening with the
    door's name: an empty job, part, status or actor; a status that is no word of the table; a job or a part no
    row holds; `waits_on` given or missing against decision 10. **The order a door judges in**, so that one call
    has one answer: the call's shape (`22023`); the isolation, before any row is read; the row (`22023`); for a
    part, its job ended; the
    pair (`no_such_move` — a move from a status to itself and from an end among them); then the conditions in
    the order decision 10 and 11 list them. A refusal leaves nothing — no row changed, no event, no send. No
    message's text holds a value of a row; after the rule's name a door's message holds no status word and no
    `waits_on` word but those the caller gave — so a text that only explains is never read as the row's (the server's own DETAIL of a key's refusal names the key's values). A later override (stage 2) names the rule by this name, never by a message
    read apart. A door that must keep a record of a refusal is an outer door, which answers and does not raise
    (piece 19 §8).
13. **One lock, one order, fresh eyes.** Every move of a job or of any of its parts first takes the job's row —
    with the lock a key onto the job does not wait for (`for no key update`) — then a part's rows in the order of
    their ids, and **judges only what it reads after it holds the job's row**. A door called in a transaction
    that is not READ COMMITTED is refused (`law.read_committed`) — READ UNCOMMITTED too, though this server runs it
    as the same: one level is named and no other: under an older snapshot it would judge parts as
    they were. So the moves of one job run one after another, `job_transition` judges the parts under that one
    lock, and two doors cannot hold two rows in opposite orders (pg-boss trial, finding 4). **The protocol binds
    every later write the law judges:** a part's opening, a dependency's writing, a wait's resolving and an
    attempt's change take the job's row first (24, 26, 27, 39, 21); the claim, which finds a part before its job,
    never waits for a job's row while it holds a part's (21). One transaction moves one job's rows, or takes its
    jobs in the order of their ids: both orders tried against the protocol deadlocked (`40P01`, TRIAL §4). No row
    lock is held across an act outside the database (41). The other three findings of that trial are the claim's and the stop's (21, 33).
14. **Who may call: nobody yet** **[choice]**. Both doors are, like the writer, doors of doors: granted to no
    login, called by the owner's doors, and told who acted. *Why:* a door a login may call must say for whom the
    session acts — the run that is the part's current attempt, the agent that is active, his recorded decision
    on a choice (PLAN.md §2 C) — and neither the attempt nor a decision's record stands before pieces 21 and 26.
    A grant given now would be a permission with no authority check behind it. Each of those pieces brings its
    own outer door, checks its authority there and calls the law — the runner still "reports through
    `part_transition`", by way of the door that knows its attempt; the law stays in one place. The doors refuse
    an empty actor by an explicit test; the event's key refuses one that is no principal. This piece adds no
    grant, no USAGE and no default privilege.
15. **Ready before ours** (`plan.md`): a ready carrier of jobs, dependencies and their law was tried on the bench
    on 2026-12-14 and refused (`work/jobs/20261214-pgboss-tezgah/REPORT.md`: a failed dependency raised nothing,
    a state change and its event were not one transaction). No other candidate stands in `library/STACK.md`.
16. **How a later piece extends the law.** By the doors' bodies: a condition added to a move as a rule of its
    own name, a table the door reads, an argument the writer gains (the run, 21 — a signature said again by that
    piece's schema file). Never by a second door for the same table, and — inside stage 1 — never by a status
    word: the eight and the six are meant to carry the stage's whole story (§5, L12 walks it).

### The build

17. **The piece is heavy** (`audit.md` §4): it is the base the approval gate stands on. Its contract had one blind
    pass by the auditor before the build (`plan.md`; §9); the build is audited by a fresh Fable 5.2 at high, Sol
    beside it; the whole check runs at this piece.
18. **The fixture chains give up their names first.** `os.parts` and everything named for it in the fixture
    chains (`R2-report.md` §1: 32 files) become `os.widgets`, `widgets_…`, `count_widgets` — every name, so that
    no relation of the fixture's can meet one of this file's. BUILD §11 said "in the tests' commit"; it is a
    tests' commit **of its own**, before any new test, seen green by itself on the directories that hold the
    fixture chains — a rename judged together with new tests would hide which of the two broke a text.
19. **The order of the texts** — a named deviation from the-chain §8, written into it at the close: the cases of
    behaviour are written, locked and seen red before any file of §4 exists; the hand-written texts that carry a
    file's hash or the catalogue's lines are bound after the files stand, by the session that wrote the tests
    and no file. The chain's own proof (`pnpm foundation:bench --only proof`) runs on the tree with the files
    before the code's commit.

## 3. Measured, and not

**Measured** (the two reports, each with its lines): what every source asks; the keys a job and a part point at;
that neither standing guard can hold a status; the fixture's names and what a rename moves; what a new schema
file, function files and words move in the locked directories; the house's form for a door; what a whole run
costs. The bench's server is PostgreSQL 17.6 (the-chain §4). Every test file of the battery stands under a lock
(135 of 135, read from the locks on 2026-12-15).

**Tried on the bench before this contract was signed** (`evidence/TRIAL.md`, a hand's, four fresh instances
with the real chain, 2026-12-15; its rough statements are no part of the contract and are not given to the
writers). Every sentence of §2 behaved as written but three, taken into it: the guard's sixth condition read
from the event's time (decision 9), a truncate without `cascade` (L3, L4) and two transactions that cross two
jobs (decision 13). Measured beside: the upgrade over 100,238 committed events in 0.1 s, the old rows and the
alerts byte-equal; seventy parts blocked in 19 ms and three hundred in 62 ms, every send written; the
separation text unchanged at 238 lines. What was tried:

- T-a. Decision 4: a stored generated column on both sides of a key; the matrix of an event's job, company and
  client. The generated column, the columns and the keys added to an `os.events` that holds committed rows and
  an alert, `events_kept` standing: the old rows as they were, the time it took, what a writer at that moment
  meets.
- T-b. The two standing keys of `os.events` said again RESTRICT under the same names; the word's check said again.
- T-c. Decision 9: the guard's six conditions, each alone; the insert's two rules; `waits_on` changed alone;
  beside `jobs_fixed` and the keys — which speaks first; under a replication role set aside; an upsert, a MERGE
  and COPY; `jobs_kept`.
- T-d. Decision 13: the job's row held while another session writes an event that names the job; two moves of
  one job; a part's `done` and its job's `delivered`, committed and rolled back; two completions at once; a
  REPEATABLE READ caller.
- T-e. `OS001` raised, caught by name in PL/pgSQL and read through the tests' driver; the old writer dropped on a
  clean build and on an upgrade from the chain at `0015`, one signature after each.
- T-f. Seventy and three hundred parts blocked by one failure in one transaction.
- T-g. Which tables' `truncate … cascade` now reaches a kept table.
- T-h. The catalogue's lines for the constraints of the four tables and for `own`; the snapshot's kinds of line.

**Not measured, and said as that:** the time a move takes; the tenant's limit of open topics and how a list
learns of a job that newly enters it (35).

## 4. The files

`db/schema/0016-jobs-parts-and-the-law.sql` · `db/functions/fn_moved.sql`, `job_transition.sql`,
`part_transition.sql` · `db/functions/fn_event.sql`, changed · `db/reference/event_types.json`, thirteen words.
`foundation/contracts/the-chain.md` is brought up to them at the close (§8). All by the code's writer, from this
contract and the committed tests; none stands in the tree while the first tests are written. They obey
the-chain §3 whole — among it: `set local role os_owner` in the schema file; one function to a file, SECURITY
DEFINER with the house's search path, every relation and type named with its schema, no EXECUTE for PUBLIC;
static SQL only — the reading case refuses `format(`, `execute`, `query_to_xml(`, `ts_stat(` and `U&"` in a
function file, so a message is built with the placeholders of `raise`; `enable always` said with every trigger; the one bare name is a recursive query's own, which has no
 schema;
the thirteen words in the JSON file alone, and no event written or filled in by the schema file.

## 5. The cases

The rules of piece 18's §5 hold whole (every case carries an assertion; a refusal is accepted only with its
SQLSTATE and the name of its guard, constraint or rule; no test sweeps rows or asserts on the count of a table; a
committed text is written by hand from this contract). A case that needs a job needs its company, type, book,
principals, seat role and agent: one fixture writes them, on rows of the test's own. A row is born by a direct
write in its first status; **every other status a case starts from is reached through the doors** — `blocked`
by a dependency's failure. A case of one refusal is built so that only that rule can refuse. Where a move
writes several events, a case holds the set, each event's `after`, and the order decision 11 fixes.

**L — the new directory `foundation/tests/law/`, lock `piece-20`.** On a fresh instance with the real chain and
the logins, as the owner's acts unless a case says a login.

- **L1 — a job's row.** Accepted: a client's job; a job with no client; an unclear job (no type, no book); a job
  with its type and no book. Refused, each at its named constraint: a client of another company, and a client of
  the same company's that is no row (`23503`, `jobs_client_fkey`); a book of another type; a book with no type;
  each word list with a word outside it (`came_through`, `value_tier`, `status`, `waits_on`); `waits_on` without
  `waiting` and `waiting` without it; a job with no client that came through `client`; `not_after` without
  `wake_at`, before it, and equal to it (accepted); a time that is not finite; no company, no giver, no owner.
  `own` reads true exactly where the client is empty, and cannot be written.
- **L2 — a part's row.** Accepted: an `own` part with neither reason nor rule; a `called` work part with its
  reason, of one character and of 500; **a `class` part with its rule and no reason** (BUILD's "a class-fixed
  part without one, accepted"); a part with a named agent of its seat role. Refused, each at its constraint:
  **a `called` part with no reason** (BUILD's "the missing reason"), with one of spaces, of a tab, of a line
  break alone, with one of 501 characters, with a rule; a `called` part that is no work part; a `class` part with
  no rule, with a reason, with a rule in no form, that is not mandatory; an `own` part with a reason, with a
  rule; **a check that is not mandatory**; an agent of another seat role; no seat role; a part whose company is
  not its job's (`23503`, `parts_job_fkey`); each word list with a word outside it — `cancelled` among them.
- **L3 — dependencies.** Accepted: one part needing another of its job. Refused: a part needing itself; **a part
  of a job with no client needing a part of a client's job**, a part of a client's job needing one of an own
  job, and a part needing a part of another job of the same client (`23503`, at `part_dependencies_needs_fkey`);
  the same pair twice. Kept: an UPDATE, a DELETE (each also where no row matches), a TRUNCATE of the table itself, and
  `truncate … cascade` of `os.parts` and of `os.jobs` — refused, `23001`, by `os.fn_keep`, in whichever kept table's
  sentence the server reaches first; the trigger read whole from the
  catalogue, `enabled A`.
- **L4 — fixed, and kept.** For each column of decision 3's two lists, the one column changed to a value the
  table's own rules accept, on a row nothing names where a key would speak first: refused, `23001`, `os.fn_fixed`
  naming that column — one case per table over a list the case spells. Left alone, each accepted and read back:
  a job's owner, value tier, priority and three times; a part's agent and two times. A job and a part removed —
  where no row matches too — refused by `os.fn_keep`; truncated with `cascade`, the same; truncated alone,
  refused by the keys onto it (`0A000`), said as that. The six triggers read whole from the
  catalogue, `enabled A`. Every key of `0016` reads ON DELETE RESTRICT, immediate and not deferrable, in the
  catalogue, against a spelled list.
- **L5 — the status guard**, by direct writes as the owner, the events written through the writer. Refused,
  `23001`, `os.fn_moved`, for a job and for a part, each built so that the one condition alone fails: born with
  another status; born with a `status_event_id`; **a status changed with no event** (BUILD's "the direct
  write"); `status_event_id` changed with the status left; a job's `waits_on` changed alone; an event of another
  row; a job's event named by its part and a part's by its job; an event of another word; an event whose `from`
  is not the status left; a `job.waiting` event whose `on` is another word, and a `job.working` event that
  carries an `on`; the event the row already names; an event of the right word, row and `from`
  written and committed by an earlier transaction, by a concurrent one, and by a direct write with a time ahead;
  one written by this transaction that says a time two days back; one whose savepoint was rolled back and any
  number no event holds (both `23503` at the row's own key, decision 9);
  taken: the right event written inside a savepoint and inside a nested block of this transaction. The same through an upsert's update arm and through MERGE. An UPDATE that
  touches none of the three, accepted. With the replication role set aside, still refused. **Said as the limit
  of decision 9, with its case:** the right event written through the writer in the same transaction by the
  test's own statements, then the row — taken. Hung wrongly on a table of the case's own (`39P01`): a BEFORE
  trigger, a trigger of the statement, one argument, three. The function's text in `0016` equals `fn_moved.sql`
  from the word `function` to the closing tag. Granted to no one.
- **L6 — a job's law.** *Every pair*: over the eight statuses, each of the sixty-four pairs — the fifteen of
  decision 10 accepted, the forty-nine others refused `OS001` `job.no_such_move` — against a table the case
  spells, each source reached through the door. For an accepted move: the row's status, `waits_on` and
  `status_event_id`; the event — its word, the actor, the job, no part, the company and the client read from the
  job, the payload's names exactly (`from`; `on` for `job.waiting`); the number answered; no alert. *Conditions*:
  `routed` on an unclear job, `job.type_unknown`; `delivered` with a mandatory part `waiting`, `ready`,
  `working`, `blocked` and `failed` — each `job.mandatory_part_not_done`; with every mandatory part `done` and an
  optional part open, `job.part_open`; with every mandatory part `done` and an optional part `failed`, accepted;
  with no part at all, accepted — said as the limit of §7. **A job that waits on a choice**: `delivered`
  refused; resumed and delivered — accepted, said as the hand-over of decision 10 that piece 26 turns. *The
  order of refusals*: a call that breaks two rules is answered by the first of decision 12's order — one case
  for each neighbouring pair that one call can break together (a row that is absent breaks nothing after it); every
  kind of malformed call against the isolation and against the pair; the pair before `job.type_unknown`. *No question*, each `22023` and nothing written: an empty job, status, actor; a
  status that is no word; a job no row holds; `waiting` with no `waits_on`, with a word outside the list;
  `working` with one. An actor that is no principal, refused at the event's key. After every refusal: the row
  as it was, no event of the job, no row of `realtime.messages` on its topic — read from a second session.
- **L7 — a part's law.** *Every pair* over the six statuses: the ten of decision 11 accepted, the twenty-six
  others `part.no_such_move`, each source reached through the door. *May be ready*: `ready` asked, `working`
  asked and `working → ready` asked with a dependency `waiting`, `working`, `failed` and `blocked` — each
  `part.dependency_not_done`; a dependency written by the case after its part became `ready` — `working`
  refused, said as the law's second line behind the opening door. *Return*: `done → waiting` with a direct
  dependent `working`, and `done` — `part.result_in_use`; with it `failed`, `waiting`, `blocked` — accepted;
  `blocked → waiting` and `failed → waiting`, each with a dependency `failed`, and `blocked` —
  `part.dependency_broken` — and accepted once that part is `waiting` again. *A job not routed*: a part of a
  `received` job made `ready`, accepted; `working` asked, `part.job_not_routed` — with a dependency not done
  beside it, still that rule; after `routed`, accepted. *An ended job*: every asked move of a part whose job is `delivered`, `closed`,
  `cancelled`, `failed` — `part.job_ended`. *Unasked*: in a chain A ← B ← C with a side branch D ← A, A
  `failed` — B, C and D that were `waiting` or `ready` are `blocked`, each event carrying `from` and `after` = A,
  in the order of their ids after A's own; a dependent attached to two parts, one `done` — stands until the
  second is `done`, then is `ready`; a part `done → waiting` — its `ready` dependent is `waiting` again;
  `working → blocked` asked — its event carries no `after`, and what depends on it is `blocked` with one; **a second failure over a chain
  already blocked** — A fails, is returned, works and fails again: taken, A's one event and none for what stands
  `blocked`; a direct dependent that stands `failed` left as it is, with no event. After
  each: the sentence of decision 11 read over every part of the job. Every unasked event's actor is the asked
  move's. *No question* and *the order of refusals*, as L6.
- **L8 — at once**, with two sessions held at a barrier and the wait read from `pg_blocking_pids`: a job's row
  held by a move that has not committed — an event that names the job is written by the other session without
  waiting; a second move of the job waits and then judges what the first left, committed and rolled back (a
  part's `done` first → `delivered` accepted; rolled back → refused); two parts' `done` at once on the two
  dependencies of one part — the dependent is made `ready` once, by the second, one event; a move asked inside a
  REPEATABLE READ transaction, `law.read_committed`; no deadlock where one session moves a part and the other its
  job.
- **L9 — one law, read from the real files:** the four files of §4 stand (a scan of none is red); no file of
  `db/functions/` but `job_transition.sql` changes `status`, `waits_on` or `status_event_id` of `os.jobs`, none
  but `part_transition.sql` those of `os.parts`; none but those two names one of the thirteen words — or has
  `job.` or `part.` alone as a literal, the way a word is built from its family (a sentence that ends in "job." is none) — and neither
  a word of the other's family; every other call of `os.fn_event` gives its word as one plain literal, so that a
  word put together at run time is seen; no schema file changes those columns of a row. Each with a planted control that
  turns it red, in every spelling the server takes (piece 19's Done note).
- **L10 — the writer with a job and a part:** by a job — company and client read from it, the topic
  `os:job:<id>`, the "look" a row of `realtime.messages` on that topic with the message's id and nothing else;
  by a part — its job, company and client; for both, with nobody holding a lock, exactly one "look" and
  `look_failed` empty — a send that timed out is a case of its own; an own job's event carries no client and `own` true; the three old
  scopes as they were. Refused `22023`, nothing sent: a job with a company given, with a client given — also
  the job's own; a part with a job given, with a company, with a client; a job and a part no row holds. By
  direct writes as the owner, each refused at its named key or check: an event of a client's job with no client,
  with another client of that company; of an own job with a client; of a job with another company; a part of
  another job; a part with no job; a job with no company. One signature of the writer stands, the eight-argument.
- **L11 — nobody but the owner:** on the three tables, the three functions and the writer, read from the
  catalogue: no privilege for PUBLIC, for the four logins, for `authenticated`, `anon` and `service_role`, none
  with a grant option; each of the four logins calling each door and reading each table, refused (`42501`, at
  the schema or at the object — the case says which); his sign-in over HTTP, the API's cache fresh, refused both
  doors by their names and arguments.
- **L12 — the stage's story through the law**, one case, rows of its own: a job born, routed, working; a
  screening part, a plan, three designs side by side, the job waiting on his choice, resumed; a merge that
  depends on the three; a mandatory check that depends on the merge and fails; the merge returned and done
  again, the check done; the job waiting on his release, resumed, delivered, closed — every move taken, every
  event in its place, the parts' sentence true at each step; and beside it the cap's road: a part given back
  twice, then `working → blocked`.

**M — what moves in the locked directories** (the worklist is the test hand's first act; `R2-report.md` §2, §3
and §8 and the auditor's list — `SOL.md`, B11 — are the forecast, not the list): the fixture's rename (decision
18), first and alone, over the clean, the upgrade and the outside roads; then, with the files of §4 present in
the tree — `REAL_SCHEMA_FILES`, `REAL_FUNCTION_FILES` (gains `fn_moved.sql`), `dropTheRealChainsDoors` (gains the
two doors), every spelled `applied=`, `standing=`, `functions=`, `reference=`, the three snapshot texts, the
house-form list, the auditor's lists, its plant — in the order
of the keys, a kept table's row inside a transaction never committed — and each door's answer to a NULL call,
the tables whose cascade reaches a kept table (two spelled lists, followed through every key), the fixture's
ledger positions; in `tells/`: the writer's signature wherever it is spelled, the event's row wherever a case
reads it whole, the two keys now RESTRICT, and "the catalogue is empty" moved to a root of the chain at file 15
with the table held equal to its file from here on; **an upgrade over rows**: on a root of the chain at file 15
that holds a committed event and its alert, `0016` applied — the old event's columns and the alert as they
were, the new columns empty, `own` as its client says. None of the thirteen words may equal a word
`tells/cases/the-catalogue.ts` takes. Three stale texts the reports name are put right in passing
(`R2-report.md` §0.2–§0.4).

## 6. The order, the hands and the commits [the lead]

1. The contract's blind pass (§9) and the trial (§3); what they showed is taken; signed by the lead on
   2026-12-15; the contract's commit.
2. **The first Astra session** (GPT-6.3 Astra at high, in the tree): the rename, committed alone by the lead once
   the fixture chains' directories are green; then `law/` and the lock `piece-20`, from this contract — committed
   by the lead with its lock alone, **seen red on a clean copy before any file of §4 exists**, and red for more
   than their absence: the session hands over, beside the tests, a list of which cases a wrong law of each kind
   would leave green, and the auditor reads it.
3. **A fresh Fable 5.2 at high** reads `law/` against §5, while —
4. **the second Astra session** writes the files of §4 from this contract and the committed tests, until `law/`
   is green. The lead reads every line.
5. **The first session's seat again** (a session that wrote no file of §4): §5 M with the files present, every
   moved lock made again; `pnpm foundation:bench --only proof` on that tree; the lead commits tests and locks
   alone, then the code — one named revision.
6. The verdict at that revision, one background command: `pnpm foundation:typecheck`, `pnpm foundation:verify
   --all --rev <rev>`, `pnpm tools:test`. Then the build's blind pass — Fable 5.2 at high over the commits, Sol
   beside it — the fixes verified each on its own case, the records.

If Astra's sandbox cannot reach the bench, it writes and a hand of the lead's runs. A hand's run on the bench is
one at a time, under the shared tree's reservation.

## 7. Known limits, said before the build

- **What the database does not hold of "any other write"** (decision 9). Code that runs as the owner can write
  the right event through the writer and then the status, in one transaction; it can write a transition's word
  through the writer and move nothing; and a direct write into `os.events` is the owner's still (piece 19 §7).
  The guard holds that a status never moves without the event of exactly that move; that only the two doors do
  either is held by L9's reading, at every verification — not at the moment of the write.
- **The owner can still change the table itself** — a trigger dropped or switched off (piece 19 §7, whole). With
  the replication role set aside — the installer's alone — the keys are not checked: the guard still fires and
  checks the row its event names, not that event's company and client.
- **A row's first writing is free**: any code of the owner's can write a job `received` or a part `waiting`. Who
  may open one, on what commission and with which event is the birth's (24) and the tool door's (39).
- **An event is written before its row changes**, in one transaction: no other transaction sees one without the
  other.
- **The law judges what rows exist.** A job with no mandatory part is delivered; that a job's class fixed its
  checks as parts is the gate's (30, 40). A check that stands `done` is counted as done whatever was reworked
  around it outside decision 11's return — the artifact version a check names is 26's.
- **A wait is ended by whoever asks**, until the piece that brings its record brings its condition (decision 10).
- **A part of an ended job stands in the status it had** — also `working`. Its late report is refused; that the
  work itself is stopped is stage 2's.
- **`origin` is what the opening door said**, and `came_through` too: the database holds each one's form — an
  own job that claims `client` — not its truth. A verified source is the birth's (24).
- **A rule is a name with no row** until the stage that brings the rule table; the names stage 1 uses are fixed
  where they are first written (30).
- **A dependency declared wrongly, and a part opened wrongly, stay**: stage 1 has no correction but the job's
  end. A job's company, client, type and giver can never be corrected either.
- **One event, one send**: a failure that blocks more than sixty parts in one transaction passes the server's
  cache of subtransactions (piece 19 §7); T-f measures seventy and three hundred, and the "look" window that
  ends it is stage 2's.
- **The guard's sixth condition across a wrap of the server's transaction numbers** is held by the event's time
  (decision 9), tried by a row that says an old time; a real wrap was not run. Only code of the owner's that writes
  a false time, four thousand million transactions later to the number, would pass.
- **A view over a job's or a part's row, and a statement built at run time, are not seen by L9's reading**; the
  guard still asks such a write for its event.
- **While `0016` is applied over a standing database**, a caller of the old writer is answered "no such
  function" until the functions pass has run: an upgrade runs with the resident services stopped (the install's).
- **`truncate … cascade`** of any of the three tables, or of any table a job names, is refused; a test's own
  instance is thrown away, never swept. A restore writes these rows with their triggers set aside by the
  installer, and is verified after it — the restore's own contract (stage 5).

## 8. Done when

The commits of §6 stand; the verdict green; the audit's A and B findings fixed, each verified on its own case;
`the-chain.md` brought up to the sixteenth file (the guard `fn_moved` and its first form in §3, what a fixture
chain carries and decision 19's order in §8, the thirteen words, `OS001`); PLAN.md brought up to what this
contract decided, as a named adaptation — "a status column refuses any other write" said as decision 9's two
parts, the reason asked of called work parts only (R1's C1), the wait that ends by its record; BUILD.md's piece
20 with its Done note and what it cost — Astra's tests told in numbers — and §11's rows:

| For | What this contract hands it |
|---|---|
| 21 | its outer door checks the part's current attempt, takes the job's row before a part's (decision 13) and calls `os.part_transition`; `working → blocked` at the cap, asked once, with its attempt counted and one alert in the same transaction; `working → ready` for a lease that ran out, an outage counting no attempt; attempts and the cap as columns; the run on `os.events` — a part blocked unasked carries the run that caused it, which may be another part's, so no key ties an event's run to its part; the trial of five workers on one job, and one failure over five hundred parts timed; the run in the writer and in the doors' signatures; findings 1–3 of the pg-boss trial |
| 22, 23 | a row that hangs from a job and carries a client takes decision 4's pair of keys; scope is read through the job; a part's spec and the inputs it names — with 26, one shared case of a stale version and of another client's |
| 24 | the birth: the job and its first parts written in their first statuses under the job's lock and moved through the doors; the birth's word, and the "look" on the company's topic by its own call, its answer kept; the `external` giver — that principal's rule brought forward from 26, the key of `os.jobs` standing; a source verified against `came_through`; `own` checked against the owner's seat; a dependency written only onto a `waiting` part, never onto a failed one, never closing a cycle; no part and no dependency opened on an ended job; the needs check before `routed → waiting`, with its alert, and its condition on **every** move into `working` |
| 25 | `waits_on = 'ruling'` and its condition on the resume; the refusal before a birth, recorded |
| 26, 27 | the conditions on `waiting → working` for a choice, an approval and a release, each by its record; "no delivery without the choice its class asks"; what a part waits on, inside *may be ready*; the key from a job's `waits_on` to the record waited for, and with that column the guard said again — in its schema file and in `fn_moved.sql` together — so that the record cannot be changed while the job waits; a resume names the very wait it ends (`status_event_id`), not only its word; the input's version in the cases (A3) |
| 30 | the checks a class fixes, as mandatory `class` parts with their rules' names |
| 31 | the story's own case "a choice pending, a resume tried, nothing delivered" |
| 33 | the sweep asks `ready` for every `waiting` part that may be ready, and finds every `blocked` part whose dependencies are whole again — nothing else will wake either, with its case; an event's number is no order of commits between jobs, so no cursor rests on it alone |
| 34, 35 | a `working` part of an ended job shown as ended work; the topics a screen opens and what a list needs (decision 8); beside a status, as separate facts: who opened the row, who works it, the last mover and when — the event `status_event_id` names — and what it waits on |
| 39 | the tool door's outer doors for a part's result and new parts; `called` and its reason checked there |
| 40 | "a failed check returns the part" as `done → waiting` of the checked part, from the last part upward, and with it everything its failure had blocked, asked back to `waiting` from the top down — the law does not do that unasked — with the case "a repaired check, and what stood behind it runs"; whose it then is |
| 41 | the delivery's receipt as the condition of `working → delivered`; a late outcome after a wait changed |
| stage 2 | a part's `cancelled`, with the recorded replacement of a part and of a dependency; cancel reaching the parts of an ended job; the rule table and the key from `parts.rule`; the doors that change an owner, a tier, a priority, an agent, each keeping what stood before; the door that types an unclear job; his override of a refusal by its rule's name; the "look" window |
| stage 5 | a second authority that alone may write a status, weighed with the install |

## 9. The contract's blind pass, and what was taken (2026-12-15)

One pass by Sol at xhigh over a copy that named no model (`SOL.md`; 163k tokens): "hold the tests" — nine A, and
thirteen B. **Taken:** the guard's promise said as what it holds, and the binding made exact — the status left,
what a job waits on, the same transaction, `waits_on` under the guard, the rows kept (A1); the wait that ends by
its record as a binding hand-over to the pieces that bring the records, and no part moving after a delivery
(A2, A3); every check mandatory; a failure reaching everything behind it, one predicate for every road into
`ready`, a result returned only while nothing consumed it, and no cancelling of a part at stage 1 (A4);
`working → blocked` and `working → waiting` in the table, and decision 16 on how the law is extended (A5); the
protocol of the lock — fresh reads, READ COMMITTED, who else takes the job's row (A7); the cases built so that
one rule alone refuses, the order of refusals and of events fixed, the story walked (A8); the order of the texts
as a named deviation (A9); the checks' wording, the writer's whole matrix, the privileges read from the
catalogue, the upgrade over rows (B). **The trial, after it** (`evidence/TRIAL.md`): the corrected contract built and walked on the bench, L12
included; three sentences corrected (§3). **Not taken, with the reason:** a second database authority for the status
— it changes the architecture every earlier piece stands on, and is handed to stage 5's weighing (A1); the
records behind a wait, a check's version and a class's recipe — their tables are later pieces', and a column
that waits for its key is a column nothing checks (A2, A3); the external giver built here — it is piece 24's by
BUILD §11, named again in §8 (A6); a bound on how many parts one failure may reach — measured instead (B7).

**The tests' audit, and what was taken (2026-12-15, the successor lead).** A fresh Fable 5.2 read `law/` against §5
(`fable-audit.md`): no A, seven B. **Taken by the test side:** F1 (a second failure over a blocked chain, a `failed`
dependent left alone — now in L7), F2 (the order of refusals — L6), F3 (a word built from its family — L9), F6, F7
(no status word or `waits_on` word of the row in a message), F8 (the writer's own opening). **Settled here:** F4 — both
stricter readings are the contract's (decisions 9 and 13), the two lines stay; F5 — the cascade's sentence is not
fixed (L3). **Handed on:** F9, "the writer reads the row before it sends", is read in the code's audit. **Said as
the limit of L9:** a word built by `concat()`, `chr()`, `U&'…' UESCAPE` or at run time, and an update through a view,
are not seen by its reading; the code's audit reads for them.

**The build's audit, and what was taken (2026-12-15).** Fable 5.2 at high and Sol at xhigh read the two commits blind
from one brief (`build-audit/fable-audit.md`, `build-audit/SOL.md`). **Fixed in the code:** a failed part returned
while its own dependency stands broken (Sol A2); a part worked under a job never routed (Fable 2); an old event
taken for this transaction's after a wrap (Sol A1 — classed B by the lead: it needs an event of that very move that
moved nothing, and the exact distance of four thousand million transactions; one line closes it). **Fixed in the
tests:** the "look" counted exactly where nobody holds a lock (Sol B2); a case that claimed one condition and held
three, and the rolled-back savepoint (B3); a number no event holds (B5); a word built at run time, seen at the
writer's call (B1). **Handed on in §8:** who wakes what a repaired failure left behind (Fable 1), the record a job
waits for under the guard (Fable 3). **Not taken, with the reason:** the view in L9's reading (B1) — a view that shows
a status is a right thing to build, and the guard holds its writes; the chain's full count spelled in `law/` too
(B4) — `snapshot/` holds it, and a second place would move this lock with every later file. **C1**, the writer's
comment that promised more than its "look" does, is put right with the rest.
