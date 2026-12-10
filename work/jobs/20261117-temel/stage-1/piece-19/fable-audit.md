# Blind audit — stage 1, piece 19 (contract and six files)

**Verdict.** The three tables, their keys and both guards' carriers are sound; no key of `os.events`, `os.alerts` or `os.event_types` has to change for anything pieces 20 to 45 promise. One finding blocks the tests (A1): "fixed once written" can be walked round in one statement, and decision 7 says the opposite. Twenty-seven B findings should be settled before a test hand starts, because most change a byte of `0014`, `0015` or `fn_event.sql`. I had no database: everything below is reasoned from the SQL, PostgreSQL 17 semantics and TRIAL.md, and each point only a run can settle is marked UNVERIFIED with its statement.

File names are short for `…/piece-19/blind/<name>.contract.sql`; `SPEC:n` is the contract's line.

---

## PART 1 — conditions and risks, written before the contract was opened

Drafted from the brief, the PLAN.md sections of fact 1, BUILD.md, `db/functions/broadcast.sql` and `the-chain.md` alone.

**1. What "append-only for everyone, the owner included" can and cannot mean in PostgreSQL.**
- An owner can always change the table itself, so the promise can only be: no statement over rows succeeds while the structure stands, and the structure is a line of the snapshot.
- The carrier must hold all of these:
  - UPDATE and DELETE that match no row.
  - TRUNCATE, which has only a statement trigger, including one that arrives by another table's CASCADE.
  - INSERT … ON CONFLICT DO UPDATE, and MERGE.
  - A session with `session_replication_role = replica`, so `enable always`.
- The usual ways round:
  - A guard that exempts by `current_user`.
  - A row-level-only guard, which is blind to TRUNCATE and to zero-row attempts.
  - A snapshot that prints the trigger's definition but not its enabled letter.
  - A key onto the log with `on delete set null` or `cascade`.
  - An inheritance child or a partition named directly, since statement triggers are not cloned.
  - A rule or a BEFORE INSERT trigger that swallows the writing.
  - The function body replaced.
  - Forged rows appended with a chosen time or id.
- The plan's named exceptions (a conversation he orders deleted; a tombstone) mean a kept log must hold no content and no personal data, and must hold no key onto a row that may lawfully be removed.

**2. A guard of named columns.**
- A generic function fed column names as strings has no catalogue dependency on them. A misspelled, renamed or dropped column must be loud, never a silent NULL = NULL.
- A comparison through text or JSON hides scale, float rounding, and NULL against JSON null.
- BEFORE is blind to a later BEFORE trigger and to generated columns; AFTER costs a queued event per row.
- "Fixed" under UPDATE is not fixed under remove-and-write-again: keys with NO ACTION accept a substitute row in the same statement.
- An "end never ahead" rule breaks on clock skew between a door's host and the server.

**3. An event log that later pieces do not have to break.**
- Job, part and run cannot be keyed before their tables exist. Adding empty-able columns with composite keys is cheap; under MATCH SIMPLE a half-empty pair is unchecked.
- The actor must be given by the door, because an agent acts through a service's session. Some state changes have no principal at all: the installer's.
- Time: clock, transaction start and commit are three different instants; identity numbers have gaps; neither is commit order.
- The catalogue: a word used by a kept row can never leave; test words poison an instance for the reference pass.
- "No content" cannot be read off a JSON value. A kept row can never be erased, so the payload check is the only wall.

**4. Alerts.** A first shape usually lacks: what the alert is about when no state changed, de-duplication of a standing condition, a lifecycle, and survival of the alert when the door refuses by raising (the alert rolls back with the refusal).

**5. "A failed send never undoes the door's work".**
- It costs a subtransaction per send: an extra xid, and the 64-subtransaction cache per transaction.
- It risks a send path that is broken silently for good.
- `when others` does not catch cancellation, so a statement timeout during the send still undoes the door.
- A lock bound set on the whole function also bounds the event's own row.
- `realtime.messages` is partitioned by day on a column without time zone, so the session's zone picks the partition.
- A sending transaction holds a lock on the platform's table until it ends.

**6. Where a first shape goes wrong.** Topic or event name taken from a caller; the type used as the broadcast's event name; a writer whose signature every later piece must change; one send per event with no coalescing against a tenant limit; births announced on a topic nobody listens to yet.

---

## PART 2 — the audit

### First question: is everything owed here, and right?

| Owed sentence | Where | Right? |
|---|---|---|
| "the door writes the event in the same transaction" (PLAN §1.5) | `fn_event` | Yes |
| events: time, company, actor, type, payload (§2 E) | `0015:36-53` | Yes; job, part, run rightly left (D2) |
| "closed catalogue", a vocabulary (§2 A, §2 E) | `0015:30-34`, `[]` | Yes; see E1–E2 |
| "append-only for everyone, the owner included, TRUNCATE too" | `fn_keep`, `events_kept` | Yes for statements over rows; A2–A4 on wording and one trap |
| "no cascade out of a log" | every key NO ACTION | Yes |
| "identity bigint for logs", "a jsonb column … gets a shape check" | `0015:37`, `:48-51` | Yes; D5 |
| "every actor column references it; `on_behalf_of` with the source message …; the run" (§2 C) | `actor_id` only | **Not handed over** (D4) |
| "every door write notifies its job's channel 'look' … with no content" (N.2) | company or holding topic, event `look`, `{}` | Decided deviation, argued; G5–G6 |
| "a failed send never undoes the door's work" (BUILD 19) | `fn_event:36-45` | Yes with three exceptions, one unsaid (G1) |
| "an alert as a row" | `0015:60-73` | Yes; F1–F3 |
| BUILD §11, piece 17's row (three tables, an end set once) | `0014:63-73` | Columns exact; **A1** |
| BUILD §11, piece 18's row (book whole, model, tool slug, principal kind and agent; two comments) | `0014:75-96` | Columns exact; A1, B3 |
| "Tests first" list of BUILD 19 | SPEC §5 | H table |

### a. The guard of a log

**A2 · STANDS AFTER ATTEMPTED REFUTATION · the carrier.** A BEFORE statement trigger with `enable always` is the right carrier. It is the only form that refuses TRUNCATE, refuses an attempt that matches no row, and cannot be skipped by another trigger.

| Way | Result |
|---|---|
| UPDATE, DELETE (also `where false`) | Refused `23001` by `events_kept` (TRIAL M3a) |
| `truncate os.events` | Refused `0A000` by the alerts' key, before the guard (M3a) |
| `truncate os.events cascade`; cascade from ten upstream tables | Refused `23001` (M3a, M3b) |
| `truncate os.events, os.alerts` | UNVERIFIED — the key is satisfied when both are named, then both triggers fire. Run it as the owner; expect `23001` |
| INSERT … ON CONFLICT DO UPDATE; MERGE update or delete | Refused (M3a) |
| A key's action | None declared. A later `on delete cascade` or `set null` onto the log would run as an ordinary DELETE or UPDATE and meet the guard — reasoning, not run |
| COPY; plain INSERT by the owner; MERGE insert-only | Open: appending is allowed, with any `happened_at` and `look_failed` (SPEC §7 says so) |
| `insert … overriding system value` | Open, and **unsaid**: decision 10's "no caller chooses it" is too strong (A3) |
| `session_replication_role = replica` | Held: the owner is refused the setting, the installer may set it and the guards still fire (M2h, M3a) |
| A rule | Cannot lift the guard; can swallow an INSERT. DDL, seen by the snapshot |
| A second trigger first | Cannot suppress a statement trigger. A BEFORE INSERT row trigger returning NULL swallows writings — DDL, seen |
| Replaced body; changed search path | Body pinned three ways: `0015`'s hash, the snapshot's body lines, the byte-equality case. The path is fixed |
| Trigger dropped or disabled; table dropped | Open to the owner; said (decision 4, §7), including the invisible disable-and-enable in one transaction |
| Column dropped or retyped with USING; `set unlogged`; identity changed to "by default"; an `inherits` child | Open to the owner; **not in §7's list** (A3) |
| A login | Refused `42501` on tables and writer (M3d) |
| A superuser | Open; not said |

**A3 · B · REFUTED in wording, not substance.**
- *Claim:* §7's list of what the owner can still do — "drop or switch off a guard's trigger, drop the table, replace a guard's function" (SPEC:402-405) — and decision 10's "no caller chooses it".
- *Finding:* the general sentence of decision 4 is honest. The list omits the ways that remove or rewrite what every row holds without a statement over rows:
  - a column dropped or retyped;
  - the table set unlogged, which a crash then empties;
  - an inheriting child whose rows read as the log's and are free;
  - an id chosen with `overriding system value`;
  - a superuser.
- `fn_keep.sql:5-7` says "the snapshot's line of the trigger goes red". That is false for the disable-and-enable in one transaction that §7 itself names.
- *Correction:* complete §7 by kind; reword the header; give T4.4 a case that the owner's id is accepted with `overriding system value`, said as a limit.

**A4 · B · UNVERIFIED · "one mechanism every later log reuses".**
- *Piece 22's desk:* if "what is in force" is a column, the desk takes the alerts' pattern — `fn_keep` on DELETE and TRUNCATE, `fn_fixed` on every other column. That works.
- *A money log of stage 2 or 3:* takes all three; a correction is a reversing row. A log with columns a tombstone must blank takes the alerts' pattern.
- *Trap 1:* a statement trigger on a partitioned parent is not cloned to its partitions. The first log partitioned for retention is open through any partition named directly unless each partition carries the trigger. To confirm: create a partitioned table with the guard and run `delete from <partition>` as the owner.
- *Trap 2:* `fn_fixed` is open by default — a column added later to a "fixed except one" table is free until the trigger is said again.
- *Trap 3:* a log with a lawful deletion (the turns, for C52) cannot carry `fn_keep` on DELETE. §7 admits it; the cost is a re-hung trigger, no key.
- *Correction:* three sentences in `fn_keep.sql`'s header and in the hand-over to `the-chain.md` §3.

### b. The guard of fixed columns

**A1 · A · REFUTED · "A key with NO ACTION refuses the removal of a row something names" (SPEC:107-110).**
- *Finding:* NO ACTION, unlike RESTRICT, accepts the removal when another row provides the same key by the end of the statement. The guard hangs only on UPDATE (and INSERT where there is an end), and `id` is fixed on no table but `os.alerts`.
- *Scenario 1 — remove and write again:* as the owner, on a tool a grant row names:
  ```sql
  with gone as (delete from os.tools where id = :tool returning id, reach)
  insert into os.tools (id, slug, reach) select id, 'another_slug', reach from gone;
  ```
  By the server's rules this is taken: the unique check treats a row deleted by its own transaction as gone, the key's check finds the substitute, and no UPDATE fired. It is the exact scenario piece 18's audit gave this piece (a tool's slug changed under its grants).
- *Scenario 2 — move the id away:* `with u as (update os.books set id = :new where id = :pinned returning 1) insert into os.books (id, …) values (:pinned, …other path and hash…)`. Books carry no INSERT trigger.
- *Scenario 3 — nothing names the row yet:* DELETE then INSERT in two statements, which TRIAL M2d already measured as accepted. The house's own locked case does it to the CEO's row (`foundation/tests/bench/the-ceo-step.test.ts:195-200`).
- *Impact:* pieces 20, 21, 26, 28 and 37 are told they may store a key "on the strength of what that row is known by". The strength holds against UPDATE only.
- *UNVERIFIED by run:* the statement above on a fresh instance with `0012`–`0014`, plus the same form on a book pinned by a probe table. Expected `INSERT 0 1`, no `23503`, no `23001`.
- *Correction, all before a test:*
  1. Add `id` to every trigger's list; it costs nothing and closes scenario 2.
  2. Write the rule into the contract and `the-chain.md` §3: a key onto a table that carries `fn_fixed` is `on delete restrict`, for every later piece.
  3. Decide in `0014` whether the six standing keys onto guarded tables are said again as RESTRICT: `clients_relationship_fkey`, `contact_authorities_relationship_fkey`, `book_tools`' two, `seat_role_tools_tool_fkey`, `models_maker_id_fkey`.
  4. Rewrite decision 7 and T1.4 to say what is held and what is not.

**B1 · STANDS · the JSON comparison, line by line (`0014:28-55`).**

| Question | Answer |
|---|---|
| Timestamps under another time zone or date style | Safe: both rows are printed in one call, always ISO with the offset; the end is cast back from an ISO text with its offset |
| NULL against JSON null | Safe for every type but `jsonb`/`json`: a column going from SQL NULL to the JSON value `null` is hidden |
| Text | Exact; nothing hidden |
| Numbers | Scale hidden (said). **Unsaid:** a float column under a lowered `extra_float_digits` prints two values alike; array bounds are hidden |
| Generated, dropped or renamed column | Generated: seen, because AFTER. Dropped or renamed: every write to the table fails `42703` — loud |
| Quoted name | The argument is the bare name; `'A'` for `a` is `42703` (M2g) |
| `end=` | A plain column whose name begins `end=` cannot be named. `end=` on a non-time column fails `22007` only at the first non-empty value |

*Correction (B):* add floats and `jsonb` to §7's "Compared as JSON". No fixed column is either today.

**B2 · STANDS · AFTER against BEFORE.**
- BEFORE loses: a later BEFORE trigger changes the row unseen; generated columns are not yet computed; the four locked cases whose refusal is a constraint's would turn.
- AFTER loses: a queued event and two whole-row conversions per row, even when no named column is touched (a cost on a mass update, none at stage 1); and the refusal comes after the constraints, so three columns have no single-column proof (J3).
- AFTER is right.

**B3 · B · REFUTED as complete · "asked of each column as piece 18's Done note asks" (SPEC:92-106).** The question was asked of the tables the audits' lists name, not of the tables around them.

| Column | Why a record's meaning hangs on it | Proposed |
|---|---|---|
| `channels.platform`, `platform_ref`, holder | A use is known by its channel. A channel re-pointed moves every use and every inbound record of piece 28 — the same reasoning the contract applies to `model_makers.slug` | Fix `platform` now; leave `platform_ref` to the erasure door and the holder to its door, each named |
| `contacts.party_id` | Piece 26's `external` principal needs only `contacts (id)`; a contact moved to another party re-points who acted | Fix now, or hand to piece 26 by name |
| `principals.is_ceo` | Every CEO-only door asks the flag; with the flag moved, past decisions read as a non-CEO's | Decide. Fixing it moves the locked case at `the-ceo-step.test.ts:203`, which flips it |
| `companies.kind`, `parties.kind`, `job_types.slug` | "Not meant to change" (piece 17, decision 4) | Name each as its door's in decision 6 |

Sub-verdicts: `model_makers.slug` rightly added; `relationships.client_id` rightly left (bound by its check to `id` and `kind`); `role` and `starts_at` of a use rightly follow the later text. No named column should be free.

**B4 · B · the end's rule (decision 8).** Once, never ahead, also at writing: right against piece 17's decision 8. It refuses three real things:
- A door that takes the end from its process's clock when that clock runs ahead of the server's — invisible on the bench, real at stage 5. Rule owed: a door reads the server's clock.
- `ends_at = now()` after the server's clock stepped back — spurious, a retry passes.
- The correction of a wrong end, by design.

It does not hold "when it takes effect": an UPDATE that writes an end of last year is taken. The contract leaves backdating to stage 2, but three texts say "written once, when it takes effect" (`0014:8`, `fn_fixed.sql:3-4`, SPEC:111). *Correction:* either hold the lower bound on UPDATE now (`end >= now()`), because a guard's body is the costliest thing to change later (C1), or strike "when it takes effect" from the three texts.

**B5 · B · contradiction inside decision 6.** The table fixes `principals.login` (SPEC:83, `0014:76`); the last bullet lists "a principal's login and sign-in" as not taken (SPEC:105-106). The bullet is stale.

**B6 · STANDS · legitimate statements.** All of these pass:
- an UPDATE that touches no named column — the install step's binding of his sign-in among them;
- a later ALTER TABLE (no trigger fires);
- the deferred key of a client's pair;
- ON CONFLICT with the same value;
- a row that stood before the guard.

### c. The first form

**C1 · B · STANDS, with one sentence that cannot be met as written.**
- "The first form is the whole form" is right against `the-chain.md` §3. A closed first form would refuse a later file's seeded rows on a clean build and take them on an upgrade.
- *The walk.* A later file `00NN` seeds a guarded table:
  - *Body unchanged:* both roads run it under the same body.
  - *Body changed through a schema file `00MM` and the function file together:* clean build runs files before `00MM` under the old body and after it under the new; an upgrade does the same. Equal.
  - *Body changed in the function file alone:* the clean build runs `00NN` under `0014`'s body, the upgrade under the new one — two databases. Only the byte-equality case stops this, so it is essential.
- *Cost of any later change:* a schema file, the body's lines in three snapshot texts, and that case rewritten under a remade lock.
- *Defect 1:* decision 9 and T1.8 say "byte-equal (from `create` to the closing tag)". `0014:14` reads `create function os.fn_fixed()`; `fn_fixed.sql:11` reads `create or replace function os.fn_fixed()`. The same holds for `0015:15` and `fn_keep.sql:8`. As worded the case can never be green.
- *Defect 2:* the case names `0014`; after the first body change it must name "the last schema file that makes the function".
- *Correction:* word both now. Until the anchor passes `0014`, a correction is an edit of `0014` (BUILD §3.3), not a new file.

### d. The event's row

**D1 · STANDS.**
- The client now: right. Deals and inbound messages have a client and no job.
- An identity key: right, and it leaves retention a road (partition by id range keeps the key and the alerts' reference).
- No index beyond the keys: right. The first payer is piece 35's read of a job's or a company's events, which brings its index with piece 20's column. Until then only removals of a parent row or a word scan the log.

**D2 · B · the columns left to pieces 20 and 21.** Adding them is as cheap and safe as said: an empty-able column, a validated key, no trigger fired, no rewrite. Three things are owed in §8's hand-over:
- Under MATCH SIMPLE a job with an empty company is unchecked: the check `job_id is null or company_id is not null`, as the client's.
- Nothing ties the event's client to the job's client by two separate keys: piece 20 decides whether the writer derives company and client from the job.
- A reader sees earlier rows as "no job", indistinguishable from an event that has none. That is true only of test instances today, and of the story's rows after the anchor moves at piece 31.

**D3 · B · time.** `happened_at` is the clock at the row's writing — not the transaction's start (which `starts_at` and an end written with `now()` hold) and not the commit. Two concurrent doors can hold ids and times in opposite orders, and identity numbers have gaps after every rolled-back door. None of this breaks piece 21's "two events committing in reverse order", because nothing tails. Owed in words:
- a report sorts by `(happened_at, id)`;
- a gap in `id` is not a removal;
- why the clock and not `now()`.

The table's comment is the place for the second.

**D4 · B · the actor.**
- "Whoever else changes a state is a principal" (SPEC:125-127) misses the install step that binds his sign-in into `os.principals` as the installer. Name it in §7.
- PLAN §2 C's "`on_behalf_of` with the source message" appears nowhere in decision 10 or §8. Hand it to piece 21 or 29 by name, or say it is read through the run.
- Who can lie about the actor: any owner's door, and the installer acting as the owner. For a function granted to no one that is the right boundary.

**D5 · B · the payload's check (`0015:48-51`).**
- The JSON path is right in strict mode (TRIAL D1's table).
- *UNVERIFIED:* with a scalar payload the strict path raises its own error unless the first arm of the AND is evaluated first. The server does so in practice, but SQL does not promise it, and this form was not run. Run `insert into os.events (type, actor_id, payload) values ('<word>', '<ceo>', '5'::jsonb)`; expect `23514 events_payload_check`. *Correction:* write the check as `case when jsonb_typeof(payload) = 'object' then … else false end`.
- *What passes that should not:* one string of about a thousand characters — a client's paragraph, a name and an address. §7's "a payload has no content to erase" rests on the doors alone, on rows that can never be erased. *Correction:* cap each string value (64 characters holds a uuid, a hash, a slug, an instant) and say the rule in `the-chain.md`: no payload value is a person's data or text a human or a model wrote.
- *What is refused that a later door needs:* a list of ids. The answer is n events or a count; say it.

### e. The catalogue

**E1 · STANDS.** Starting empty is right. A word a kept row names never leaving is the right consequence. A mistaken word costs one line of a file forever and a mapping in every reader; a "retired" column is cheap to add later. From piece 31 the story's rows freeze their words through the upgrade proof.

**E2 · B · "closed", and the tests' word.**
- Closed is held by the key, the file and the snapshot. T4.10 does not hold that no function file writes `os.event_types`; add it.
- A word committed by a test poisons its instance: every later `chain up` there is `reference-failed` and the snapshot gains a line. T4.3 needs "empty after a clean build" on the same instance; SPEC:344 plants the word "first". *Correction:* say the order or a second instance; or give all cases but "cannot leave" a root whose file carries the word.
- T5's plant in a never-committed transaction must name `os.event_types` too.

### f. The alert

**F1 · STANDS.** One alert per event and "never leaves" are right. Every promise is carried without a key change:
- the cap, the missing need, the stale window (company empty, topic `os:holding`);
- the first screen, which reads the alert with its event;
- assignment and muting as later columns;
- the phone path, which names `alerts.id`.

**F2 · B · "refuses and alerts" cannot be carried by a door that raises.** PLAN.md:376: "A control row that cannot be read, or an escalation that fails, refuses and alerts." The writer runs in the door's transaction, so a refusal raised as an exception takes the alert back with it. The same holds for piece 25's "a hit refuses and records the refusal". *Correction:* one rule in §7 and §8 — a door that must leave a record of its refusal answers the refusal and does not raise.

**F3 · B · a standing condition.** The shape has no way to say "the same condition as before": a stale window alerts at every claim, a missing tool at birth and again at the move into working. Each door must look for its own earlier alert by type and payload. Later columns close it without a key change. Say it in §7, and hand piece 33 the question.

**F4 · B · PLAN §2 E against decision 14.** "One row per state change" against "a happening that … changes no state row … is an event all the same". Decided openly and rightly. But `0015:54`'s comment still says "one row for one change of state, written by the door that made it" — neither half is held by the database.

**F5 · C (thin).** `alerts_fixed` guards an UPDATE nothing performs before stage 2. Naming UPDATE on `alerts_kept` now and re-hanging at stage 2 is equal in cost; the lead's call.

### g. The writer

**G1 · B · "never" has three exceptions, one named.**
- Class 40 is re-raised (said).
- Cancellation — a statement timeout or a cancel during the send — is not caught by `when others`. Right, and unsaid.
- A deadlock is not "a transaction the server has already doomed" (SPEC:170); re-raising it is still safe.
- No case holds either branch. *Correction:* the sentence, and one case: a statement timeout of 100 ms with the platform's table locked gives `57014`, and the door's work is undone.

**G2 · B · UNVERIFIED · the bound on the send alone (`fn_event.sql:20, 36-45`).**
- *By reasoning it is right:* on success the earlier value is set back; on failure the block's rollback restores it; the event's row waits as the caller says. A function-level setting never outlives its call, so the caller was never harmed — the first form's fault was that it also bound the event's own row (TRIAL §3.1).
- This is the corrected form and was not run, and §5 has no case for it. T4.6 holds only "returns within the bound".
- *Statements:*
  1. `begin; set local lock_timeout = '3s'; select os.fn_event(…); show lock_timeout;` → `3s`, on the plain road and with the platform's table locked.
  2. Session B holds the actor's row `for update` for one second; session A, with `lock_timeout = 0`, calls the writer → it returns after the second, the event written, `look_failed` empty.
- *Correction:* both as cases of T4.6.

**G3 · STANDS · order, settings, envelope.**
- Send, event, alert is right. No path sends for an event that was not written, since they share the transaction. `look_failed` empty means only "the row was written", and the contract says so.
- `row_security = on` and `timezone = 'UTC'` do what is said inside a definer function (M4d). The zone changes nothing the event's row holds.
- No argument reaches the service as a topic or an event name: the company's uuid is cast, the rest is constant. Nothing of the change is in the message.
- The locked house-form case accepts extra settings beside the search path (`every-door-in-the-house-form.ts:88, 131`).

**G4 · B · the subtransaction.** §7's words are right. Add: each sending block takes an xid of its own, and n identical "look" rows from one commit count against the tenant's hundred a second, crowding out other topics' looks in that second. Stage 1's doors stay far below both.

**G5 · B · a "look" that is no event arrives inside stage 1.** N.2's own list is a tool call, a desk entry, an artifact version, an outbox row's move — pieces 22, 26, 27 and 39. Decision 19 leaves "how it is sent" to the first of them. That piece must then copy the four protections (the two settings, the bound, the catch) or reshape `fn_event`, and remake T4.10 under lock `piece-19`. *Correction:* split the guarded send out now as its own function, called by the writer. It answers the code or nothing, and T4.10 reads "no file but that one names `os.broadcast(`". As worded, T4.10 is also false of `broadcast.sql` itself.

**G6 · B · the topics.**
- *Births:* "the narrowest the event names" puts a birth on a topic nobody listens to yet — a new company on its own topic, and at piece 20 a new job on its own. That is the first moment of his acceptance test. Rule owed to piece 20: a birth is said on the parent's topic.
- *Two readings of the holding:* `os:holding` means "no company", while the holding is also a company row (`0010:138-139`) with a topic of its own. Rename it or say the difference; piece 35 subscribes to this name.
- *UNVERIFIED:* the service's limit of channels per client bounds a screen that listens per job. Read the tenant's row on the bench before piece 20 decides.

**G7 · B · the signature.**
- Changing it at piece 20 is sound: nothing can be keyed before its table stands. It changes again at 21 (the run) and perhaps at 29.
- The avoidable cost is the locked cases of `tells/` that call six arguments. *Correction:* every call of T4 goes through one fixture function, and §8 tells piece 20 to append its arguments, so a change moves one file.

**G8 · B · `look_failed` has no reader in stage 1.** By fact 4's letter a column no piece reads is over-design. Its reason is good — a broken path silent for good — but only with a reader. *Correction:* name it in §8 for piece 34 or 35, as the latest value shown as the state of the "look" path.

### h. What stage 0 left to the first sender

| Point | Decision | Measured | Case |
|---|---|---|---|
| Owner's UPDATE, DELETE, TRUNCATE | 3, 4 | M3a | T4.1 (add MERGE and the two-table TRUNCATE) |
| A send that fails | 16 | M4c | T4.6 — make the absent partition unconditional; the installer can detach it (M4c) |
| The envelope | 17 | M4a | T4.5 |
| A burst | 18 | Rows only (M4e) | T4.7 holds rows. **What the service does with 300 in one commit, and whether a later single "look" still arrives, is dropped to a §7 sentence** (B) |
| Special names and characters | 17, by construction | Not measured | None. Acceptable; `os:holding` was never subscribed to — add it to T4.8 |
| The topic's length | 17 (47 characters) | By construction | None needed |
| The row's day | 16 | M4d | T4.6 |
| The lock a sending door holds | 16, 18 | M4e | T4.7 |
| A client's "ok" is no proof | — | M4g, once | T4.8's second sentence asserts the surface's discipline, not the fact; it cannot go red for its claim (J2) |
| "Topics by principal" (PLAN §12 row 9) | — | — | **Not mentioned anywhere**; say it landed at piece 16 and piece 35 (B) |

### i. The SQL and the chain's rules

**I1 · STANDS.** No rule of `the-chain.md` §3 is broken:
- the function files' form; every relation and type named with its schema;
- no SQL built from an argument (the trigger's arguments are JSON keys);
- settings fixed by name;
- everything done as the owner; no row seeded; no grant;
- the vocabulary's comment begins with `vocabulary`.

No statement the server would refuse was found. The trigger forms, `enable always` and the identity column are measured (M1); a parameter named like a column is unambiguous in VALUES (M4a). No CHECK passes on NULL except `events_look_failed_check`, on purpose. The composite key under MATCH SIMPLE is closed by `events_client_check`. No name collides with the fixture chains' list. The two table comments of `0012` now say what the rows declare.

**I2 · B · comments that say more than the object does.** `0015:54` (F4), `fn_keep.sql:5-7` (A3), `0014:8` and `fn_fixed.sql:3-4` (B4).

**I3 · C.**
- `os.broadcast` itself fixes neither setting its work depends on; pinned bytes, rightly worked round, and G5's split gives the fix one home.
- Under the installer's replication role no key is checked (said, older).
- From memory of PostgreSQL 18's release notes, a RESTRICT key's refusal becomes `23001` there too; the cases' rule "code and the guard's name" already tells them apart. Check before that upgrade.

### j. The cut and the tests

**J1 · STANDS · the cut.** The line is right. 19a stands alone, is locked and judged alone, and `0015` needs its function. `fn_keep` cannot move to 19a: it would have no table to guard. The double move costs one more round of every spelled count and three snapshot texts, about fifty locked files again, the whole checks twice more (roughly 95 minutes each by piece 18's figures), and a second build pass. That is cheaper than a piece handed over in its middle.

**J2 · B · cases that cannot go red, or cannot go green.**
- T1.8 and T4.10's byte-equality (C1).
- T4.8's "a client's 'ok'".
- T4.6's conditional partition.
- T4.10 as worded against `broadcast.sql`.

**J3 · B · a case that proves less than its sentence.** T1.1 promises "a column dropped from a trigger's arguments turns its own line red". For `contact_authorities.party_id` the only change the table accepts also changes `contact_id` and `relationship_id`, which are named first, so the message never names `party_id`. Hold that pair under the replication role, as the trial did (M2a).

**J4 · B · no case.**
- The class-40 branch and cancellation (G1); the bound's two corrections (G2).
- `fn_keep` hung wrongly (`39P01`, measured in M2g, absent from T4).
- A second alert for one event; an alert naming no event.
- A company no row holds; an infinite `happened_at`.
- MERGE and the two-table TRUNCATE.
- `os.event_types` in T4.10.

**J5 · B · what T2 and T5 miss.**
- The rows' texts gain `sequence-position os.events_id_seq …` at 19b: the three of `principals/expected/` and those of `upgrade/expected/`. T5 names none of them.
- The outside text is "expected unchanged", not measured; `--only proof` will say.
- The test hand's first act should include whether any fixture chain's own file updates, deletes or truncates a table now guarded.
- T2 rightly carries `fn_fixed.sql`; T5 rightly carries `fn_keep.sql` and drops `fn_event`.

**J6 · B · T3 proves almost nothing the existing proofs do not.** `create trigger` touches no row, so "rows kept" cannot fail. Its one real content is the row with its end ahead that stood before the guard. That fits in T1 inside a rolled-back transaction (disable, write, enable), at a tenth of a root's cost.

### k. Thin, both ways

- **Should wait:** nothing must. `alerts_fixed` (F5) and `events_happened_at_check` are marginal.
- **Missing, at a later cost:**
  - the guarded send for a "look" that is no event (G5);
  - `id` in the guards and the RESTRICT rule (A1);
  - the calls through one fixture (G7);
  - the hand-overs: `on_behalf_of` (D4), the half-empty pair's check (D2), births on the parent's topic (G6), refusals that must not raise (F2), a reader for `look_failed` (G8).

### l. Consistency

| Contract | Against |
|---|---|
| SPEC:83 fixes `login`; SPEC:105-106 lists it as not taken | Itself (B5) |
| SPEC:121-122 "byte-equal (from `create` …)" | `0014:14` against `fn_fixed.sql:11` (C1) |
| SPEC:107 "A key with NO ACTION refuses the removal of a row something names" | The server's NO ACTION (A1) |
| SPEC:169 "answered: never" | SPEC:170 "One class is passed on" (G1) |
| SPEC:179 topic by company or holding | PLAN N.2 "its job's channel"; BUILD 19 "on the job's topic" — decided and argued; owed as a named adaptation |
| SPEC:153-154 an event that changes no state | PLAN §2 E "one row per state change"; `0015:54` (F4) |
| SPEC:125-127 "whoever else changes a state is a principal" | The install step binding his sign-in (D4) |
| Decision 10 and §8: job, part, run | PLAN §2 C "`on_behalf_of` with the source message" (D4) |
| `0014:8` "written once, when it takes effect" | Decision 8: backdating left to stage 2 (B4) |

---

## PART 3

**What the brief needs that the contract does not meet**

1. "What is written STAYS": the named columns hold against UPDATE and not against remove-and-write-again under the same key (A1).
2. "What will hang on it sits at once":
   - the second sender arrives at piece 22 and has no mechanism (G5);
   - births land on unheard topics (G6);
   - a refusal that must alert cannot (F2);
   - the hand-overs D2 and D4 are unwritten.
3. "The record a dispute is settled by": a payload admits a paragraph of content on rows that can never be erased (D5); the time's meaning and the gaps in the numbers are unsaid (D3).
4. The question "can it still be changed after it is written" was not asked of channels, contacts, the CEO's flag or a company's kind (B3).
5. The three corrections made after the trial have no case (G2, D5), and one promised case cannot be green (C1).
6. Stage 0's burst at the service and "topics by principal" are dropped without a word (H).

**The three things I would change first**

1. **Close A1 before any test.** Put `id` in every list, write the RESTRICT rule for keys onto guarded tables, decide the six standing keys in `0014`, and rewrite decision 7 and T1.4. Run the one statement first.
2. **Split the guarded send out of the writer and settle its rules:** the bound and its two cases (G2), births on the parent's topic, the holding topic's name, calls through one fixture.
3. **Tighten what can never be undone:** the payload's check in CASE form with a cap per value (D5), the columns of B3 decided by name, and the byte-equality sentence corrected (C1).
