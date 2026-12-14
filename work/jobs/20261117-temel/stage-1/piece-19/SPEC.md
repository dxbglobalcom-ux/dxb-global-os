# B85 — stage 1, piece 19: what is written stays, and what the system tells

The contract of the piece, by the lead (Fable 5.2, session 36774e77, 2026-12-09). From PLAN.md §1, §2 A (the
conventions, append-only for everyone), §2 E, N.2, §12 rows 17 and 18; `stage-1/BUILD.md` §6 (piece 19) and §11 (the
rows pieces 17 and 18 gave this piece); `foundation/contracts/the-chain.md` whole; `db/functions/broadcast.sql` and
stage 0's piece 9, whose open points on the first sender land here. Two reading hands brought every binding
sentence at its line and the facts at the files (`evidence/R1-report.md`, `evidence/R2-report.md`); what the
sources do not say is §7. Class F-h: the lead writes the chain files in this contract; the tests are written by
hands that did not write them. An important piece — every later log, every later door and every later key onto
pieces 17's and 18's tables rests on it: audited blind by Fable 5.2 and by Astra, on the contract before a test and
on what is built.

## 1. What the piece leaves standing

**Two guards, three tables, the guarded "look" and the one writer** — in two chain files under one build
(decision 1):

- **`0014-what-stands-fixed.sql`, with `db/functions/fn_fixed.sql`.** The guard `os.fn_fixed()`: the columns a
  trigger names never change once their row is written — the row's own key among them — and a row's end is written
  once, never ahead. Eight tables of pieces 15, 17 and 18 are given it (decision 6), and the six keys that stand onto
  them are said again ON DELETE RESTRICT (decision 7); the nine cases held as "OPEN until piece 19" are turned. The
  comments of `os.seat_roles` and `os.seat_role_tools` are said again with "declared".
- **`0015-what-the-system-tells.sql`, with `db/functions/fn_keep.sql`, `fn_look.sql`, `fn_event.sql` and
  `db/reference/event_types.json`.** The guard `os.fn_keep()`: the statement its trigger names — UPDATE, DELETE,
  TRUNCATE — is refused for everyone, the owner included: the one mechanism every later log is given.
  `os.event_types`, the closed catalogue, a vocabulary the code owns — empty until a door brings its word.
  `os.events`: one row for one happening a door records, kept whole. `os.alerts`: a row that names the event his
  eye is asked for; it never leaves and what it names is fixed. `os.fn_look(topic)`: the guarded "look" — one
  private broadcast with no content, which never undoes its caller's work and answers the code of a send that
  failed. `os.fn_event(type, actor, company, client, payload, alert)`: the one writer every later door calls — it
  says "look", writes the event and raises the alert when asked.

After it the real chain is fifteen schema files, eight functions and four vocabularies. No function of this piece
is granted to anyone; no table of it is granted to anyone; no row is seeded. The first callers of the writer are
piece 20's two transition doors; the first later log to take `fn_keep`, and the first "look" that is no event, are
piece 22's desk.

## 2. What is decided here [the lead], with the reason

1. **One build, two chain files, one round of the hand-written texts — and the build's session may hand over at
   its green verdict.** The contract's first form cut the piece into two builds, because one build with its blind
   pass would have been handed over in its middle (BUILD §4; piece 18's build took a lead from 10 % to 49 %). The
   cut's price was the whole fixed cost twice: every spelled count and three snapshot texts moved twice, about
   fifty locked files under eleven locks made again twice, the whole checks twice more. A build has a clean break
   the earlier pieces did not use: the tests' commit and the code's commit stand, the verdict is green, nothing
   runs. A lead past 45 % there hands over, and the build's blind pass with its fixes and the records is the
   successor's first unit. If the test hands' work shows the build cannot reach its verdict inside one session, the
   lead cuts at `0014` | `0015` — the files, the functions and the two test directories already lie on that line —
   and says so in BUILD.md. One lock, `piece-19`, over `foundation/tests/fixed/` and `foundation/tests/tells/`.
2. **This session writes the contract of both, tries the six files on fresh instances and takes their blind pass;
   the builds are the next sessions'.** As pieces 17 and 18.
3. **The one mechanism is a trigger that calls a guard, and there are two guards because there are two questions.**
   The doors of `os` run as its owner, and an owner holds every privilege on its tables whatever is revoked — it can
   grant itself what was taken; a grant therefore holds a login and never a door. A trigger fires for whoever says
   the statement, the owner too. `os.fn_keep()` answers "may this statement run at all" for a table whose rows are
   kept (a trigger of the statement: it refuses before a row is touched, and where no row would have matched);
   `os.fn_fixed()` answers "may this row become that" (a trigger of each row, which sees both). One function that
   did both by looking at how it was called would read as neither. Both are SECURITY DEFINER with the house's
   search path, as every function of `os` (the locked case `liveness/cases/every-door-in-the-house-form.ts` reads
   every function, a trigger's too); neither takes an argument a caller gives, and a direct call is the server's to
   refuse.
4. **"For everyone, the owner included" is held over every statement that writes rows — UPDATE, DELETE, TRUNCATE,
   a TRUNCATE that arrives through another table's CASCADE, an INSERT that turns into an UPDATE — and the triggers
   are `enable always`**, so a session whose replication role is set aside (a restore's setting, which the
   platform lets the installer say) is held too. **It is not held over a statement that changes the table itself**
   — its trigger dropped or switched off, the table dropped: PostgreSQL gives that to the owner, and nothing a
   chain file can make takes it away (an event trigger is a superuser's; §7). What keeps it: no function file holds
   such a statement and none builds SQL from an argument (the-chain §3); the trigger and its `enabled` letter are
   lines of the snapshot; the installer's login is the chain's alone.
5. **`os.fn_fixed()` is an AFTER trigger.** A check and a key speak before it, under their own names — so every
   refusal a locked case holds today at a constraint stays that constraint's (four such cases stand in
   `foundation/tests/shape` and `workers`; the foreign keys' own triggers are named `RI_…` and sort before a name
   in small letters) — and it judges the row as it would stand, after every BEFORE trigger a later file may add.
   It compares the two rows as the server prints them into JSON, column by named column: no SQL is built, and a
   column the row does not have stops the statement (`42703`), so a misspelled guard is loud. It judges a change,
   never a row that stood before its trigger did.
6. **What is fixed, table by table** (the trigger's arguments, in this order; `end=` marks a row's end):

   | Table | Fixed once written | From |
   |---|---|---|
   | `os.relationships` | `id`, `company_id`, `party_id`, `kind`, `starts_at`, `end=ends_at` | BUILD §11 (piece 17, §11) |
   | `os.contact_authorities` | `id`, `contact_id`, `relationship_id`, `party_id`, `starts_at`, `end=ends_at` | BUILD §11 |
   | `os.channel_uses` | `id`, `channel_id`, `company_id`, `serves`, `client_id`, `role`, `starts_at`, `end=ends_at` | BUILD §11; piece 17, decision 12 |
   | `os.principals` | `id`, `kind`, `login`, `agent_id` | BUILD §11 (piece 18, §7); `login` **the lead's**, below |
   | `os.tools` | `id`, `slug` | BUILD §11 (piece 18, §11) |
   | `os.books` | `id`, `job_type_id`, `version`, `path`, `hash` | BUILD §11; PLAN.md §2 B "a row is fixed whole once written" |
   | `os.models` | `id`, `maker_id`, `maker_ref` | BUILD §11 |
   | `os.model_makers` | `id`, `slug` | **the lead's**, below |
   | `os.alerts` (in `0015`) | `id`, `event_id` | decision 15 |

   - *A use's `role` and `starts_at`* are named by BUILD §11, written after piece 17's audit, and not by piece 17's
     decision 12: the later text binds. A use that changes its role is a use that ends and a new one that starts.
   - *`model_makers.slug`* is in no source's list. A model is known by its maker and the maker's name for it; a
     maker renamed moves every model of it exactly as a changed `maker_id` would, and piece 37 stores `models (id)`
     on the strength of what that row is known by. Asked of each column as piece 18's Done note asks — "can it
     still be changed after it is written" — this one could.
   - *`principals.login`* is in no source's list. `os.fn_actor()` answers a service's session by its login: a
     login moved to another row re-points who every later act of that session is, exactly as a changed agent
     would (the trial changed one freely). A human's sign-in is not named: the install step binds it once into an
     empty row, and his way back into a lost sign-in (stage 5) may have to bind another.
   - *`relationships.client_id`* is not named: `relationships_client_id_check` binds it to `id` and `kind`, and
     `kind` is fixed.
   - *A row's own key, `id`,* is named on every guarded table: with the key free, a row something names could be
     moved aside and another written under its key in one statement (decision 7).
   - *Asked of the tables around these, and left to the piece that first stores their key, each by name* (§8):
     `channels.platform` — a use is known by its channel — to piece 28; `contacts.party_id` to piece 26, whose
     `external` principal names a contact; `principals.is_ceo` to stage 5, with his way back into a lost sign-in;
     a company's and a party's kind and a job type's slug to their doors (stage 2).
   - *Not taken from the lists the audits made, each still its door's:* an agent's seat role and status, a model's
     status and tier, a tool's reach, a book's needs, a principal's sign-in (piece 18 §7).
7. **A row's removal is the keys', and a key onto a guarded table is ON DELETE RESTRICT.** Under NO ACTION — the
   house's default — a key is judged at the statement's end, so a row something names can be removed and written
   again under the same key, with other values, in one statement: no UPDATE fires, and "fixed once written" is
   walked round (the contract's blind pass, §9; the second trial ran it). RESTRICT refuses the removal at once.
   `0014` says the six standing keys again — `clients_relationship_fkey`, `contact_authorities_relationship_fkey`,
   `seat_role_tools_tool_fkey`, `book_tools`' two, `models_maker_id_fkey` — and `0015` writes the actor's so.
   **The rule for every later piece: a key onto a table that carries `fn_fixed` is ON DELETE RESTRICT.** What is
   left, said as that: a row nothing names yet may be removed, and written again; nothing then rests on it. That a
   relationship's, a use's or an authority's own history is never removed is the rule of the doors that end them
   (stage 2).
8. **An end is written once and never ahead** (piece 17, decision 8): empty → a moment not later
   than the server's clock at that statement (`clock_timestamp()`, so a door that reads the clock inside a long
   transaction is not refused for it), and from then on never changed and never cleared. It holds at a row's
   writing too: a row is not born with an end ahead. A row may be born with an end already past — a history
   written in. What is still stage 2's ending door's: an end written in the past — "when it takes effect" is held on
   one side only — and an overlap. A door takes an end from the server's clock, never from its own process's: a
   host whose clock runs ahead would be refused.
9. **A guard's first form is its whole form.** A trigger needs its function when it is made, so `0014` makes
   `os.fn_fixed()` and `0015` makes `os.fn_keep()` (the-chain §3). A first form that refused everything — as
   `os.fn_is_ceo()`'s answers `false` — would refuse, on a clean build, the rows a later schema file seeds into a
   guarded table, while an upgrade, whose functions pass has already run, would take them: two databases from one
   chain. So the schema file carries the function's text as its file has it, and **a locked case holds the two
   byte-equal** — from the word `function` to the closing tag, in the last schema file that makes the function. A
   guard changed later is a schema file that says it again and its function file, in one commit; until the
   upgrade's anchor passes `0014`, a correction is that file's own.
10. **`os.events`** — `id` (identity, always generated: a log's key, and no caller chooses it), `happened_at`
    (the server's clock at the row's writing; no caller gives it), `type` (a word of the catalogue), `actor_id` (a
    principal, always: the chain seeds no event, and a door acts for a session's principal or for the agent a run
    serves; the one act that changes a row and has no principal is the install step's, as the installer — it writes
    no event, §7; the key is ON DELETE RESTRICT), `company_id` and `client_id` (each empty where the change has none; a client only
    with its company, under `clients (company_id, id)` as a use's), `payload`, `look_failed`.
    - **No job, part or run column yet.** Those tables are pieces 20 and 21. A key onto a table that does not
      stand cannot be written, and a bare column that waits for its key is a column nothing checks. Each arrives
      with its table, as an added, empty-able column over the rows that stand, with the composite key the plan
      asks (PLAN.md §2 B) — and no event written before that piece could have had one.
    - **The client is here now** (PLAN.md §2 B "each event keeps the client of the use in force at its time", §2 C
      "an event — lies inside that job's company and client"): a kept row can never be given later what it was
      written without.
11. **The catalogue starts empty.** `os.event_types` holds one column, the word, in the form `family.what`
    (small letters, digits and single underscores; one dot or more). No source names a word, and this piece
    brings no door: a word arrives with the door that writes it, as a change to the vocabulary's file that is said
    as such (PLAN.md §2 M). **A word an event names can never leave**: the reference pass fails, loudly
    (`CHAIN_RED reference-failed`), and the table keeps its rows — held as a case. The tests commit a word of their
    own on their own instance, and say so.
12. **The payload is small and flat, by a check**: a JSON object whose values are text of sixty-four characters
    at most (a uuid, a hash, a slug, an instant fit; a sentence does not), numbers, true, false or null — no object
    and no list inside — and 1,024 bytes at most as text. A door with several ids to tell writes a count and keeps the ids in its own rows: one state change stays one
    event (PLAN.md §2 E). **No value of a payload is a person's data or text a human or a model wrote** — the rows can never
    be erased. "Without content" (PLAN.md §2 E) cannot
    be read off a value; that a payload has no room for a document and no depth to hide one in can. **What the
    check holds is a shape and no more**: a short sentence fits sixty-four characters, and a member's name is
    bounded only by the whole. With its first word a door spells its payload's fixed names and takes each value
    from a typed column of its own rows — that is the door's contract, and its tests'. The audit of
    his own changes — "the previous and the new value" (PLAN.md §2 O) — is a record of its own (stage 2), not this
    payload.
13. **`look_failed`**: empty when the row of the "look" was written; else the server's five-character code for
    why it was not. A send that fails is caught so that the door's work stands (decision 16); caught and left
    unsaid, a broken path — a policy dropped, a day's partition missing — would be silent for good, which is the
    one thing `os.broadcast` was written not to be.
14. **`os.alerts`** — `id` and `event_id`, one alert for one event. What is wrong is the event's type, where and
    for whom are the event's company and client, when is its time, who is its actor: an alert that repeated them
    could disagree with them. A happening that asks for his eye and changes no state row — a control row that
    cannot be read, a window that is unknown — is an event all the same, under its own word. No kind, no
    severity, no text: no source gives an alert a column, and what reaches his phone is his policy (stage 2's
    path, part 28). Assigning and muting (PLAN.md §2 O, area 17) arrive as columns over the rows that stand, each
    change with its own event.
15. **An alert never leaves and never changes what it names**: `fn_keep` on DELETE and TRUNCATE, `fn_fixed` on
    `id` and `event_id`. It is not a log — it will be assigned and muted — so UPDATE is not refused as such.
16. **`os.fn_look(topic text) returns text` — the guarded "look", a function of its own.** N.2's list of writes
    that tell a surface to look holds four that are no event — a tool call's start and end, a desk entry, an
    artifact version, an outbox row's move (pieces 22, 26, 27, 39). Each would have had to copy the writer's
    protections or reshape the writer under this piece's lock. So the send with its protections stands alone, and
    the writer calls it as every such door will.
    - *It answers nothing when the row of the "look" was written, and the server's code when it was not.* The
      refusal is caught inside a block, so the caller's work stands. **Stage 0's open question — "whether a door
      of `os` lets that failure undo its own work" (piece 9 §4.2) — is answered: no, with the exceptions that are
      not the send's to forgive:** a failure of class `40` (a serialization failure, a deadlock) is passed on; a
      cancellation — a statement's time run out, a cancel — and a failed assertion (`P0004`) are caught by no
      handler of this kind and undo the door, as they must; a session that ends and an error raised at commit
      are outside any block. Every other error of the send — a mistake of configuration or of code among them —
      is answered as `look_failed`, which is why that column has a reader (§8, piece 35). `fn_look.sql`'s header
      still says "two failures"; it is said right when the file is next said (§8, piece 22).
    - *Two settings are fixed by name on the function* (the-chain §3), which settles piece 9's two open points
      without touching `broadcast.sql`, whose bytes the workers' root of the chain at file 11 pins:
      `row_security = on` (a session that switched it off made every send fail `42501`) and `timezone = 'UTC'`
      (the platform's table takes the row's day, and its time, from the session).
    - *The send is bounded*: inside the block the wait for a lock is set to a quarter of a second and given back
      after the send. A "look" is never worth a door's wait, and a wait given up is a send that failed.
    - *The topic is the caller's to form from its own rows* — a caller is an owner's door — and a topic that is no
      topic of `os` is the caller's fault and is raised (`22023`), not answered as a send that failed.
    **`os.fn_event(type text, actor uuid, company uuid, client uuid, payload jsonb, alert bool) returns bigint`.**
    - *Granted to no one*: the owner's doors call it. *The door says who acted*; the writer refuses an actor that
      is empty by an explicit test (the-chain §3) and the key refuses one that is no principal. Who can lie about
      the actor is an owner's door, which is the right boundary for a function granted to no one.
    - *It answers the event's number* — what a door needs to name the event in a row of its own.
    - *The look first, then the event's row, then the alert.* So the row can say what became of its "look"
      (decision 13), and an event that is itself refused undoes the send with it. The event's own row waits for a
      lock as the caller's session says — the first trial had the bound on the whole function, and a held row of
      `os.principals` then failed the event, and the door with it.
    - *The signature changes at piece 20* (the job), again at 21 (the run): a schema file that drops the old one,
      and the function's file (PLAN.md §2 A). Nothing can be keyed before its table stands. So that the change
      moves one file of the calls, every call of T4 goes through one fixture function. What else of `tells/` moves
      at piece 20, by name: the signature in the case of who may call, in the grant fixture and in the source's
      revoke line; the event's row where a case reads it whole; and "the catalogue is empty" — from the first word
      on, that case holds the table equal to its file, and the empty catalogue is held on a root of the chain at
      file 15.
17. **The envelope.** Topic: `os:company:<the company's uuid>`, or `os:shared` where the event names no company —
    the shared org's; the holding as a company has its own row and its own topic, so the word is not `holding`.
    Formed by the writer from the event's own company, never given by its caller. Event: `look`. Payload: the
    empty object, to which `os.broadcast` adds the message's own id — nothing of the change. So no caller's text
    reaches the service as a topic or an event name, and "the event names and characters the service treats
    specially" (BUILD §6) is held as that **for the writer**: two fixed forms, small letters, colons, a uuid, forty-seven characters
    at most. `os.fn_look` itself takes any text that begins `os:` (the second trial wrote one with a line break):
    a direct caller forms its topic from typed rows of its own, and piece 22 — the first — says the grammar of a
    topic and holds it (§8). The job's topic (PLAN.md N.2, "its job's channel") arrives with piece 20. **A birth is said on the
    parent's topic**: a new company's first event on its own topic would reach nobody — piece 20 keeps this for a
    job (§8). "Topics by principal" (PLAN.md §12) landed at piece 16, where a private `os:` topic is read by him
    alone, and returns at piece 35 with the screen's subscription.
18. **One send for one event; no window yet.** The plan's "at most one a second per job, and the last write in a
    window is always followed by a notification" is stage 2's (BUILD §2). Until then a transaction of n events
    sends n rows and opens n blocks; §7 names what that costs and where it stops.
19. **A "look" that is no event** — N.2's other writes — calls `os.fn_look` from its own door. A locked case
    holds that no function file but `fn_look.sql` names `os.broadcast(`, and none but `fn_event.sql` writes into
    `os.events` or `os.alerts`, and none writes into `os.event_types`. When assigning and muting arrive (stage 2),
    their door changes an alert's own new columns: the rule then reads "none but `fn_event.sql` writes an event or
    raises an alert", and that piece moves the case.
20. **`os.liveness_beat()` does not call the writer**: a beat changes no state a surface shows as one — liveness
    states are derived by the reader (PLAN.md N.1). The wake of the engine — a statement NOTIFY — is piece 21's.
21. **The writer's class is the cut's, F-h** (BUILD §6). PLAN.md §5 marks parts 6, 18 and 28 `M` and gives
    "append-only for everyone" to part 3, `F-x`: the cut gathered them into this piece under one class, and the
    piece is audited as an important one — Fable 5.2 and Astra — which is what `F-x` adds.
22. **Every refusal of a guard is `23001`** (`restrict_violation`) with a message that opens with the guard's name
    and names the table and, for `fn_fixed`, the column — never a value of a row. A guard hung wrongly is `39P01`.
    A case accepts a refusal only with its code and the guard's name in the message.

## 3. Measured, and not

**Measured 2026-12-09 on three fresh bench instances, the six files in chain roots outside the repository, in
their first form** (`evidence/TRIAL.md`, the measuring hand's report whole; every statement with the server's
answer in `evidence/trial-1/raw/`, the whole difference against the committed snapshot in
`evidence/trial-1/snapshot-check.txt`). **Three things were corrected after it and are not yet tried** — the second
trial, after the blind pass, tries the files as they then stand:

- *The payload's check took a list as a value* (`{"a": [1, 2]}` accepted): the path ran in the server's lax mode,
  which opens a list before the filter sees it. It now says `strict`; the hand measured that form on eight
  payloads, each as intended.
- *The lock's bound was on the whole function* (decision 16): now on the send alone.
- *A service principal's login changed freely* (decision 6): now fixed.

What stood as the files say:

- **The build.** `0014` and its function alone: `CHAIN_GREEN applied=14 standing=14 functions=5 reference=3`; then
  the rest over it: `applied=1 standing=15 functions=7 reference=4`; again: `applied=0`. All six from nothing:
  `applied=15 standing=15 functions=7 reference=4`; the two roads' snapshots byte-equal. One trigger that names
  UPDATE, DELETE and TRUNCATE of the statement is legal; the server prints it `BEFORE DELETE OR UPDATE OR TRUNCATE`.
- **The texts.** Against the committed snapshot: 2 lines leave (the two comments) and 187 arrive — function-body 89,
  grant 30, column 14, constraint 14, trigger 11, comment 8, function-setting 6, index 4, relation 4, function 3,
  ledger 2, function-arguments 1, sequence 1; no `reference` line. Kinds of line the real text has none of today,
  and the fixture texts have: `trigger`, `sequence`. New values of known kinds: a relation of kind `S` with its
  three columns and three grants, `identity a`, a `bigint` column, a function that `returns trigger`, a
  `function-setting` that is not the search path. `SEPARATION_EQUAL lines=238`. The rows' text prints the
  sequence's position.
- **The fixed columns.** Every pair of decision 6's table as that first form had it (a row's own key and a
  principal's login were not yet named: each changed freely in this trial, and is held since by the second trial
  and T1) refused `23001` with the guard's message naming the
  column — but three, which have no change of one column alone that the table's own rules accept, and where the
  constraint therefore answers first: an authority's `party_id` (`23503`; under a replication role set aside, the
  guard), a use's `serves` (`23514`; changed with its client, the guard), a principal's `kind` (`23514`; changed
  with its agent emptied, the guard). The same value written again, `col = col` over every row, the same instant
  written under another offset, and every unnamed column: accepted. An end: at the clock and at `now()` accepted;
  a second or a year ahead, changed, cleared — refused; written again as it stands, accepted; a row born with an
  end past accepted, with an end ahead refused. A removal accepted on each. The four standing cases whose refusal
  is a constraint's: still the constraint's, each. The nine OPEN scenarios: each refused at its change.
- **A guard hung wrongly** is taken by `create trigger` and speaks when a row is touched: `42703` for a column
  the table lacks, `39P01` for the wrong moment, level or operation. A `when` clause on the trigger silences it —
  T1.7 and T4.2 therefore read each trigger's whole definition against a spelled one.
- **Always.** The owner is refused the replication role (`42501`); the installer may say it, and under it the
  guards still fire while every key stops being checked — older than this piece, and the installer's alone (§7).
- **The log.** UPDATE and DELETE of `os.events`, each also where no row matches; an INSERT that would turn into an
  UPDATE; MERGE's update and delete; `truncate … cascade` — `23001` by `os.fn_keep`. **A TRUNCATE without
  `cascade` is refused before the guard, by the key the alerts hold** (`0A000`). An alert's DELETE and TRUNCATE
  `23001`; its `id` and `event_id` `23001` by `os.fn_fixed`. The cascade that now reaches a kept table, refused:
  `agents`, `clients`, `companies`, `departments`, `event_types`, `parties`, `principals`, `relationship_kinds`,
  `relationships`, `seat_roles`. A direct call of either guard: `0A000`. Each login refused the three tables and
  the writer (`42501`).
- **The writer.** The plain road as decision 17 then said: `os:company:<uuid>` and `os:holding` (the word in that
  first form; `os:shared` since the blind pass, and so in the second trial and the files), the event `look`, a
  payload that holds the message's id alone, private, in the day's partition. Each refusal at its own key or
  check; each empty argument `22023` by name. **A send that fails:** the two policies dropped — the event written
  with `look_failed = 42501`; the day's partition detached or dropped — `23514`; the table locked by another
  session — the writer back after 0.252 s with `55P03`; in each the door's earlier work stood. A session with row
  security off: the look sent, the session's setting untouched. A session at UTC+14 and at UTC−12: the writer's
  row in the day the platform keeps, at the true time — where a send without the fixed zone landed in the next
  day's partition, or twelve hours off. Serializable: the same.
- **A burst** in one transaction: 100 events 6.6 ms, 300 in 13.8 ms, 1,000 in 46 ms, every "look" written; the
  same thousand without the inner block 25 ms. The sending transaction holds a row-exclusive lock on the
  platform's table and on the day's partition until it ends.
- **Delivery, once:** a subscriber signed in as him on a company's topic received `look` with the message's id and
  nothing else, at 325 ms on the subscriber's own clock (the commit's time on that clock was not kept: receipt is
  measured, the delay is not); the instance's first message to its first client ever was not received,
  as the broadcast's own fixture already says.
- **A word an event names:** with the file emptied, `FAILED reference/event_types.json … violates foreign key
  constraint "events_type_fkey"`, `CHAIN_RED reference-failed applied=0`.

**The second trial, 2026-12-09, on the seven files as they stand after the blind pass** (`evidence/TRIAL-2.md`;
the statements and answers in `evidence/trial-2/raw/`, the whole difference in `evidence/trial-2/snapshot-check.txt`):
`CHAIN_GREEN applied=15 standing=15 functions=8 reference=4`, again `applied=0`; against the committed snapshot 8
lines leave and 209 arrive (function-body 101, grant 31, constraint 20 for 6, column 14, trigger 11, comment 9 for
2, function-setting 6, relation 4, index 4, function 4, ledger 2, function-arguments 2, sequence 1);
`SEPARATION_EQUAL lines=238`. **Every key onto one of the eight guarded tables reads RESTRICT — the six and the
actor's, and no other exists.** Removed and written again in one statement, a row something names is refused at
its key (`23503`), seven of seven; its key moved aside is refused `23001` where the writing reads the moving, and
by the table's own primary key (`23505`) where it does not — refused in every form; a row nothing names is removed
and written again, as decision 7 says. **The standing flows, said again by hand in that trial, still pass** (the test files themselves were not run
there — §10's battery ran them; the list of removals was read, not run): the auditor's plant and take-out, the
shape's and the workers' removals, the install step's binding, the CEO's row removed and put back (no event names
it there; once one does, that removal is refused, §7). The payload's check refuses a scalar, a list and `null`
as itself and never as a path's error; sixty-four characters taken and sixty-five refused, with a line break
inside too. `os.fn_look` answers nothing and writes the row; a wrong topic raises; with the policies dropped it
answers `42501` and the caller goes on. The bound: a caller's `lock_timeout` of three seconds reads three seconds
after the call, on the plain road and after a send given up at 0.252 s; the actor's row held by another session is
waited out and the event written; a statement's time run out during the send is `57014` and the door's work is
gone, as said. `truncate os.events, os.alerts`: `23001`.

**Not measured:** the test files themselves against the six files (their root is the repository's `db/`); a token
through the data API against the new tables (a session in the platform's role was refused them); the topic's
length and the service's special characters — the writer says two fixed forms of at most forty-seven characters
(decision 17).

## 4. The files [the lead]

Their bytes are in `evidence/`: `0014-what-stands-fixed.contract.sql` → `db/schema/0014-what-stands-fixed.sql`;
`0015-what-the-system-tells.contract.sql` → `db/schema/0015-what-the-system-tells.sql`; `fn_fixed.contract.sql`,
`fn_keep.contract.sql`, `fn_look.contract.sql`, `fn_event.contract.sql` → `db/functions/` under their names;
`event_types.contract.json` → `db/reference/event_types.json`. While the tests are written the seven stand in the
working tree, uncommitted; the tests' commit does not hold them, and the lead sees the locks red at that commit on
a clean copy.

## 5. The tests, written before the code is committed

Test hands that did not write §4, one after the other on the one bench. The rules of piece 18's §5 hold whole
(every case carries an assertion; a committed text is written by hand from this contract and settled at the
catalogue; a refusal is accepted only with its SQLSTATE and its guard or constraint named; no test sweeps rows or
asserts on a count of a table; the names a file may not hold; a hand-written code file under 20,000 bytes; a
restore inside `finally`). A case that reads "the tables this piece's files made" is bounded on both sides, by its
first and its last file.

**T1 — the new directory `foundation/tests/fixed/` (lock `piece-19`).** On a fresh instance with the real chain
and the logins, as the owner's acts, on rows the case writes:

1. **Every pair of decision 6's table** (`os.alerts` apart, T4's): the one column changed to another value the
   table's own rules accept — refused, `23001`, the guard's message naming that column and that table. One case
   per table over a list the case spells, so that a column dropped from a trigger's arguments turns its own line
   red. The three columns that have no change of one column alone (§3) are held under a replication role set
   aside, where the keys do not speak first and the guard names the column itself — and, for the two a check
   binds, changed together with their pair.
2. **What the guard leaves alone**, beside each: the same value written again; another column of the row changed
   (a model's status and tier, a tool's reach, a principal's sign-in, an agent's status), each accepted with the
   row read back.
3. **An end**, on each of the three tables that have one: written as the server's clock reads and as `now()`,
   accepted; written ahead, refused; written, then changed, refused; written, then cleared, refused; a row born
   with an end past, accepted; a row born with an end ahead, refused; an end written in the past, accepted and
   said as stage 2's.
4. **A removal**: a row nothing names, removed — accepted, said as the limit of decision 7. **A row something
   names, removed and written again under its key in one statement** — for each of the six keys of decision 7 —
   refused, `23503`, at that key; and the same row's key moved aside with another written under it — the writing
   reading the moving, so that the move runs first — refused, `23001`. Each of the six keys reads ON DELETE RESTRICT in the catalogue, against a spelled list.
5. **The constraint speaks first**: a fixed column changed to a value a check or a key refuses is refused at that
   constraint, not at the guard (the four standing cases stay as they are; this case says why).
6. **The guard hung wrongly**, on a table the case makes inside a transaction it rolls back: a column the table
   does not have (`42703`); no argument, a BEFORE trigger, a trigger of the statement (`39P01`); a direct call
   (`0A000`).
7. **Always**: each of the eight triggers, read from the catalogue against a spelled list — its whole definition
   (so a `when` clause is seen), `enabled A`. With the session's replication role set aside, a fixed column is
   still refused.
8. **The first form is the whole form** (decision 9): the function's text in `0014` equals `fn_fixed.sql` from the
   word `function` to the closing tag, read from the real files.
9. **A row that stood before its guard**: inside a transaction that is rolled back — the trigger switched off, a
   use written with its end ahead, the trigger switched on — the row stands as it was, and its end can no longer
   be given another value. (This takes the place of a proof over a root of the chain at an earlier file: making a
   trigger touches no row, so "the rows are kept" could not have failed.)
10. **Nobody but the owner**: the function is granted to no one, and PUBLIC holds no EXECUTE.

**The turned cases (locks `piece-17`, `piece-18`, made again).** The nine cases named "OPEN until piece 19" —
four in `shape/cases/what-stays-open-until-piece-19.ts`, three in `workers/cases/what-stays-open-once-written.ts`,
two in `workers/cases/what-stays-open.ts` — each now holds the refusal, under a name that says what is held; the
half of a case that is stage 2's stays, named for it. The files keep their names unless the test hand shows a name
now lies.

**T4 — the new directory `foundation/tests/tells/` (lock `piece-19`).** Two fresh instances: on the first,
nothing is committed into the catalogue (items 3's first half and 2); on the second, a word of the test's own is
committed first, said as that — every later `chain up` on that instance is red by item 3's second half, so none is
run there but that one. Every call of the writer goes through one fixture function.

1. **The log is kept**: as the owner, an UPDATE and a DELETE of `os.events`, each also where no row matches; an
   INSERT that would turn into an UPDATE; MERGE's update and delete; `truncate … cascade` of `os.events`, of
   `os.events` and `os.alerts` named together, and of each table whose cascade reaches it (the list is §3's); each
   refused, `23001`, by `os.fn_keep`, the rows read back — and a TRUNCATE without `cascade`, refused by the
   alerts' key before the guard is asked, said as that. An alert's DELETE and TRUNCATE refused; its `id` and
   `event_id` changed, refused by `os.fn_fixed`. `os.fn_keep` hung wrongly on a table of the case's own (`39P01`).
2. **The triggers**, read from the catalogue against a spelled list, whole: `events_kept`, `alerts_kept`,
   `alerts_fixed`, each `enabled A`; kept under a replication role set aside.
3. **The catalogue**: a vocabulary by its comment; the word's forms, taken and refused; empty after a clean build
   and equal to its file. On the second instance: a word an event names cannot leave (`CHAIN_RED
   reference-failed`, the table as it was).
4. **An event's rules**, by direct writes as the owner: no type, a type that is no word; no actor, an actor that
   is no principal; a company no row holds; a client with no company, a client of another company; the payload's
   forms — an object inside, a list inside (empty too), a text of sixty-five characters, 1,025 bytes, a list, a
   scalar, none; `look_failed`'s form; a time that is not finite; a second alert for one event, an alert that names
   no event; a principal an event names removed and written again in one statement, refused at the key; a company,
   a client and a word an event names cannot be removed. **Said as limits, each with its case:** the owner's
   direct write is taken, with a number of its choosing under `overriding system value`.
5. **The writer, the plain road**: the event's row as written; the "look" as a row of `realtime.messages` read by
   the installer — the topic in each of its two forms, the event `look`, a payload that holds the message's id and
   nothing else, private; the number answered; with the alert asked for, the alert's row; each empty argument
   refused by name (`22023`); a refused event undoes its send. `os.fn_look` called alone: nothing answered and the
   row written; a topic that is no topic of `os`, raised.
6. **A send that fails** — each on its own, the door's earlier work in the same transaction standing after it and
   `look_failed` saying the server's code: the send's policies dropped (`42501`); the day's partition detached
   (`23514`); a lock on the platform's table held by another session — the writer back within the bound
   (`55P03`), and the session's own `lock_timeout`, set to three seconds before the call, reading three seconds
   after it, on this road and on the plain one. **What is not caught:** a statement's time of 100 ms with the
   platform's table locked — `57014`, and the door's work undone. **The event's own row is not bounded:** the
   actor's row held by another session for a second — the writer waits it out, the event written, `look_failed`
   empty. A session with row security switched off, and sessions at the two far time zones: the send lands, in the
   day the platform keeps.
7. **A burst**: three hundred events in one transaction, three hundred "look" rows, every one written; the lock the
   sending transaction holds on the platform's table, read from the catalogue and said in the case.
8. **Delivery**: a subscriber signed in as him on a company's topic and on `os:shared` receives a "look" after the
   commit — the event name and a payload with no content; **after a burst of three hundred in one commit a later
   single "look" still arrives**; the anonymous role is refused the topic.
9. **Nobody but the owner**: the three tables, the sequence and the three functions, over every role that can log
   in; each of the four logins refused the tables, the writer and the look (`42501`).
10. **One writer, one sender**, read from the real files: no file of `db/functions/` but `fn_look.sql` names
    `os.broadcast(` (and `broadcast.sql`, which makes it); none but `fn_event.sql` writes into `os.events` or
    `os.alerts`; none writes into `os.event_types`; `fn_keep`'s text in `0015` equals its file from the word
    `function`.

**T2 — what moves in the locked directories.** The worklist is the test hand's first act
(`evidence/R2-report.md` items 1, 2, 10 and its TRAPS are the forecast, not the list): the three snapshot texts gain
the two ledger lines, four functions' lines (each body whole, in each text), eleven `trigger` lines, the three
tables, the identity's sequence, and move two `comment` lines and six keys' lines; `REAL_SCHEMA_FILES`;
`REAL_REFERENCE_FILES` (`reference=4`; no `reference` line, the file is empty); **`REAL_FUNCTION_FILES` gains
`fn_fixed.sql` and `fn_keep.sql`** — a trigger rests on each, so a fixture chain cannot drop them and carries them
(the-chain §8 item 2) — while `os.fn_event` and `os.fn_look` are dropped by the fixture chains
(`dropTheRealChainsDoors`); every `applied=`, `standing=`, `functions=`, `reference=` a case spells; the snapshot's
line count the workers' fixture spells; the house-form case's list of doors; the rows' texts, which gain the
sequence's position (`principals/expected/`, `upgrade/expected/`); the principals' upgrade count. **The auditor's
fixtures change in kind, not only in length:** its kinds of relation gain a sequence; a planted row of a kept
table cannot be taken out — the plant of `os.events`, `os.alerts` and `os.event_types` stands inside a transaction
that is never committed, or the fixture says another way that holds "every table at one row or more"; the owner's
UPDATE and DELETE "where false" and `truncate … cascade` are no longer "allowed" on the kept tables, nor the
cascade on the tables §3 lists; a guard called with NULLs answers `0A000`, the writer and the look their own
`22023`; a guard's drop is refused while a trigger rests on it. The separation text is measured unchanged (§3);
the outside text is expected unchanged and `--only proof` says. **First of all** the hand reads whether any
fixture chain's own file updates, removes or truncates a row of a table now guarded, or removes a row under a key
now said RESTRICT. The hand runs every directory of `foundation/tests` with the files present and reports each
with its counts.

## 6. The lock and the order of commits [the lead]

As piece 18's §6: the tests' commit — the new directory with the lock `piece-19` (with its row in
`foundation/locks/inventory.json`), the turned cases and what moved with each moved lock made again, and
nothing else — seen red on a clean copy for the right reason (the piece's files absent); `pnpm foundation:bench
--only proof` on the tree with the files; the code's commit, byte for byte the contract's; the verdict as one
background command that names the revision it judges (`piece-18/evidence/verdict-run-2.sh`): `pnpm
foundation:verify --all --rev <rev>`, `pnpm foundation:typecheck`, `pnpm foundation:test`, `pnpm tools:test` — the
two hook cases of the opening first (piece 18's Done note); the build's blind pass by Sol and Astra over the
commits; the fixes verified on each finding's own case; the records.

## 7. Known limits, said before the build

- **What the owner can still do** (decision 4): change the table — drop or switch off a guard's trigger, drop the
  table, replace a guard's function. No door does; the snapshot says it the next time it is read; nothing stops it
  at the moment it is done. An event trigger that refused such a statement is a superuser's to make: the company's
  install (stage 5) is where it is weighed.
- **Switched off and on inside one transaction** — the trigger disabled, a row changed, the trigger enabled
  again, committed — leaves no line of any text different. It is the same act as the one above, and held by the
  same three things.
- **The installer may set the replication role aside**, and under it no key is checked — an authority naming a
  contact no row holds was accepted. Older than this piece; the guards fire all the same; the installer's login is
  the chain's alone (the-chain §9).
- **Also the owner's, by changing the table and not a row:** a column dropped or retyped; the table set unlogged,
  which a crash then empties; a table made to inherit from the log, whose rows read as the log's and are free; and
  a superuser, whom nothing here holds. A log that is ever partitioned gives each part its guard — a trigger of
  the statement is not handed down.
- **TRUNCATE with CASCADE is not held by a RESTRICT key**: the owner's `truncate … cascade` of a guarded table
  takes the rows that name it along, and is refused only where the cascade reaches a kept table — today from
  `relationships` and `principals`; from piece 20 on, wherever a job hangs.
- **Once an event names a principal, that row cannot be removed** — the CEO's among them: two locked cases that
  remove and put back his row do so on instances that hold no event.
- **A caller whose own wait for a lock is shorter than the quarter second** waits the quarter second for the send.
- **A column added later to a guarded table is free** until its trigger is said again; the piece that adds it
  says which.
- **The install step binds his sign-in as the installer** — a change of a row with no principal, and so no event.
- **A direct write by the owner into `os.events`** — a row not written by the writer, with a time or a
  `look_failed` of the writer's choosing — is not refused by the database: the owner's doors are the only code that
  runs as the owner, each is a file, and T4.10 reads them.
- **A row that stood before its guard** is not judged: on the bench only, a use written with an end ahead before
  `0014` keeps it and can no longer be given another. No instance that is not disposable holds the chain.
- **Compared as JSON**: two numbers equal in value and different in scale read as unchanged; a float prints as
  the session's digits say; a JSON column's empty value and its `null` read alike. No fixed column is a number
  with a scale, a float or JSON today.
- **The time of an event is the server's clock at the row's writing** — not its transaction's start and not its
  commit. Two doors at once can hold numbers and times in opposite orders, and a door that is undone leaves a gap
  in the numbers: a gap is never a removal. Nothing tails the log (PLAN.md §2 E).
- **A standing condition has no mark**: a window that stays unknown would alert at every claim. The door looks
  for its own earlier alert; a column that says "the same as" can be added over the rows that stand (§8).
- **One event, one send, one inner block** (decision 18): each block that writes is a subtransaction; past
  sixty-four in one transaction the server keeps that transaction's subtransactions outside its fast cache, which
  costs other sessions' reads for as long as it is open; each block that writes also takes a transaction number of
  its own. A door changes one state; the first transaction that
  writes events by the hundred is the one that brings stage 2's window with it. §3 gives the measured time of a
  burst.
- **The service's own limit** — a hundred events a second for the tenant (piece 9) — is the delivery's, not the
  row's: every "look" is written; what the service sends on past its limit is not held here. A surface reads the
  state again on a clock of its own.
- **`lock_timeout`** bounds a wait, not a send's own time.
- **The alert has no column of its own**: the first screen (piece 35) reads an alert with its event. Which events
  ask for his eye is each door's to say, by the writer's last argument, until stage 2's path makes it his policy.
- **The topic is the company's or the holding's**: a surface that shows one job listens, until piece 20, to its
  company. Whether a job's event is also said on the company's topic is piece 20's to decide with piece 35.
- **A word's form says nothing of its meaning**, and nothing ties a word to the payload its events carry: that is
  each door's contract.
- **An event holds keys, not what the rows it names said then.** A company's name and kind, a client's party, a
  principal's sign-in can change under an event that names them (each by its own door, with its own record,
  stage 2); a screen that shows an old event beside a row's present values shows them as present. The event's
  keys onto a company and a client are NO ACTION — only its actor's is RESTRICT, the one target that carries
  `fn_fixed`: piece 20, whose file changes `os.events` and brings the first door that writes an event, says them
  RESTRICT (§8). No event exists before that door.
- **An insert with an update half** (`insert … on conflict do update`, a MERGE with an update or a delete arm)
  into a kept table is refused whole, also when that half would touch nothing: the guard judges the statement.
- **Tests leave rows**: an event written and committed by a test stays — the instance is the test's own.
- **Deleting a conversation he orders deleted (C52) and a person's erasure (the tombstone)** are doors of stage 2:
  neither touches `os.events` or `os.alerts` — a payload has no content to erase, and an event names a contact by
  key at most. The logs they do touch are given their guard, and their exception, where they are built.

## 8. Done when

The tests' commit and the code's commit stand; §6's verdict green; the audit's A and B findings
fixed and each verified on its own case; `the-chain.md` brought up to the file — the trigger and the guard's first
form in §3, the functions a fixture chain carries in §8, the fourth vocabulary and "a word a kept row names" in
§3; BUILD.md's piece 19 with its Done note and what it cost, and §11's rows for the pieces this contract gives
something to — every piece that makes a key onto a guarded table (ON DELETE RESTRICT); 20 (the job's and the part's columns on
`os.events` with their composite keys and the check that a job has its company; whether the writer takes company
and client from the job; the writer's signature with the job and its topic, a birth said on the parent's topic;
the first words of the catalogue; the event's keys onto a company and a client said ON DELETE RESTRICT, the
table's comment on gaps said as §7 says it — a gap is no removal and names no door — and the word's check
written `[.]`, each in the file that changes `os.events` anyway; a job with no client under MATCH SIMPLE), 21
(the run's column; `on_behalf_of` with the source message, PLAN.md §2 C — the tables a source message lives in
arrive at 28 and 29, so the piece that first writes a delegated act names the relation and its key, and no
delegated act is written before it; the wake), 22 (the desk takes `fn_keep`, and `fn_fixed` on what must not change; a "look" that is no event calls
`os.fn_look` — its contract says a topic's grammar, what its door does with a send that failed, and says the
function's header right; a desk row that is kept cannot also be the row that holds the choice in force), 25 and 33 (a door that must leave a record of its refusal — "refuses and alerts", "records the
refusal" — answers the refusal and does not raise: a raised refusal takes its event and its alert back with it;
a standing condition looks for its own earlier alert before it raises another — under a lock or a key, where
two callers can see the same condition; the refusal that must stay is read, committed, from a second session), 26 (`contacts.party_id`), 28
(`channels.platform`), 35 (an alert read with its event; the topics, and how many a screen may hold open — the
tenant's limit read first; the latest `look_failed` shown as "the last event's send", with its time, unknown before the first — a send
that is no event leaves no row, and a row written is no message delivered; a report sorts by
time, then number), stage 2
(the window; an alert's assignment and muting, with decision 19's rule read as it then must be; his policy of what alerts; removal of history rows held by the
ending doors); PLAN.md brought up to what this contract decided, as a named adaptation.

## 9. The contract's blind pass, and what was taken (2026-12-09)

One auditor's pass — Fable 5.2 at high (`fable-audit.md`); Astra was launched beside it and stopped at the GPT
side's quota, which opens again on 2026-12-10 at 09:00 (`ASTRA.raw`): the build's pass by Sol and Astra over the
commits stands as §6 says. One blocking finding and twenty-seven smaller; what follows is by the audit's own marks.

- **A1, blocking — taken whole.** "Fixed once written" held against UPDATE alone: under a key with NO ACTION a row
  something names could be removed and written again under its key in one statement. The row's own key is now in
  every trigger's list; the six standing keys are said again ON DELETE RESTRICT and the actor's is written so; the
  rule for later keys is decision 7's; T1.4 holds each.
- **Taken into the files:** the guarded send as a function of its own, `os.fn_look` (G5), with the two cases the
  bound owed (G2) and the two failures that are not caught said and held (G1); the topic `os:shared` (G6); the
  payload's check written so that no order of evaluation matters, with a bound on each text (D5); the comments
  that said more than the object does (A3, B4, F4, I2).
- **Taken into the contract:** the first form's sentence, which no case could have met (C1); the stale line on a
  principal's login (B5); what the owner can still do, completed by kind (A3); partitions, added columns and logs
  with a lawful removal (A4); the time's meaning and the gaps (D3); the install step (D4); the hand-overs of §8 —
  the half-empty pair (D2), `on_behalf_of` (D4), a refusal that must not raise (F2), a standing condition (F3),
  births on the parent's topic (G6), a reader for `look_failed` (G8), the calls through one fixture (G7); the
  cases that could not go red or green and the ones that were missing (J2 to J5, H); the proof over an earlier
  root given up for a case that says the one thing it held (J6).
- **Decided otherwise, with the reason:** *B3's columns are named and left to the piece that first stores their
  key* — a channel's platform (28), a contact's party (26), the CEO's flag (stage 5): each of those pieces is
  already told by BUILD §11 to settle what its key rests on, and guarding a table here means saying its keys
  again here. *B4's lower bound of an end is not held*: backdating is stage 2's ending door's by piece 17's
  contract; the three texts no longer say "when it takes effect". *F5, the alert's fixed columns, stays*: equal
  in cost either way. *J1, the cut:* the audit held the two builds right against a piece handed over in its
  middle; decision 1 now takes the third road — one build with a hand-over at its green verdict — and keeps the
  cut as the fallback.
- **Not run by the auditor, run by the second trial:** A1's statements; `truncate os.events, os.alerts`; a scalar
  payload against the check; the bound's two cases.

## 10. What the build decided and corrected (2026-12-14)

The tests were written by three hands that did not write the files (`evidence/T1-report.md`, `T4-report.md`,
`T2-report.md`; each report's §0 says what its hand decided that this contract did not). The seven files were
committed byte for byte as §4 names them; no file of the piece changed in the build.

- **The guards' own road.** The house's road (`shape/fixtures/the-owners-acts.ts`) says a refusal as its SQLSTATE
  and its constraint; a guard names no constraint. `fixed/fixtures/the-guards-road.ts` says the server's message
  where no constraint is named, and the nine turned cases of the locks `piece-17` and `piece-18` go through it — so
  those two locks now protect that file.
- **§5 T2, "four functions' lines (each body whole, in each text)"** is true of the real text alone: the fixture
  chains carry the two guards and drop `os.fn_event` and `os.fn_look`, as the same paragraph says further on.
- **§5 T2, the auditor's plant.** "A transaction that is never committed" cannot hold "every table at one row or
  more": the counts are read by other sessions. The plant of `os.event_types`, `os.events` and `os.alerts` is
  committed — a word of the plant's own, an event acted by the plant's own principal, its alert — and taken out by
  the owner in one transaction: each keeper's trigger switched off, the row deleted by key, the trigger said
  `enable always` again. This is §7's limit ("switched off and on inside one transaction") used on purpose, on an
  instance that is the test's own, and said in the fixture's header. No door and no file of `db/` does it.
- **§5 T2, "UPDATE … where false no longer allowed on the kept tables"** is not true of `os.alerts`: decision 15
  leaves an alert's UPDATE to `fn_fixed`.
- **T1.11's half that is stage 2's changed form**: with an end ahead refused, a second open use of one identity is
  refused at `channel_uses_one_open`; what stays open is an overlap of two rows of one identity in time, named as
  stage 2's.
- **Two exports renamed** (`heldSincePiece19`, `heldOnceWritten`); the two files that hold them keep names that
  now say less than they hold (`shape/cases/what-stays-open-until-piece-19.ts`,
  `workers/cases/what-stays-open-once-written.ts`).
- **T4 commits two words and a principal of its own on its second instance**; every call of the writer goes through
  `tells/fixtures/the-writer.ts`.
- **Measured by the hands, for later pieces:** `create or replace trigger` brings a guard back `enabled O` — a file
  that says a trigger again says `enable always` again; a guard's trigger whose name sorts before `RI_` answers
  before the keys (decision 5 rests on the small letters); in a transaction that has just written a client
  relationship a `truncate … cascade` that reaches `os.relationships` is refused `55006` by the deferred key before
  any guard, and `set constraints all immediate` clears it.
- **The first whole check was red at `7d91e253`** on one step of `tells/` that read the instance without an
  assertion — the lock's runner refuses a case without one; made a case and the lock `piece-19` made again at
  `49bace27`, where the typecheck, `LOCKS_GREEN pieces=17`, the battery (3,750) and the tools' suite (990) stand
  (`evidence/verdict.log`, `verdict-2.log`).

## 11. The build's blind pass, and what was taken (2026-12-14)

Sol and Astra (GPT-6.2, each at xhigh) read the three commits side by side from one brief, blind to the contract's
own audit (`SOL-build.md`, `ASTRA-build.md`; eleven minutes, 250k and 242k tokens). Both found the guards, the
seven RESTRICT keys, the writer's order, the moved texts and counts, the nine turned cases, the order of the
commits and the red and green outputs to stand after trying to refute them; neither found a row of the log that an
ordinary statement can change. No file of `db/` changes for this pass.

- **Taken into the tests** (the fixing hand, Fable 5.2 at high; each finding on its own case):
  the reading of the function files that holds "one writer, one sender" saw only plain spellings — it now reads
  quoted and spaced names, a write through the message relation itself and SQL built at run time, with a negative
  control for each route (both auditors, blocking); the quarter-second bound proven by a stand-in sender that
  reads the setting inside the send, where the elapsed band could not; `40001` and a failed assertion passed on,
  an ordinary error answered; the waits of T4.6 observed in the server before the holder lets go; the day's
  partition read inside the transaction under test; a failed send seen through a commit from a second session; a
  large number judged as text; one affected row asked of an accepted update that is read back; the auditor's
  take-out by the event's key; a test's own key onto a guarded table said RESTRICT.
  The hand's report is `evidence/FIX-report.md`. What it decided: the reading also refuses `format(`,
  `query_to_xml(` and `ts_stat(` in a function file — each can run or build a text as a query (measured: a
  "look" was sent through each of the last two) — so a later door that needs `format(` for a message says so in
  its contract and moves that case; a name left bare is read as the name asked. §5's T4.6 and T4.10 are read
  with this: the holder lets go once the writer is seen waiting, and the bound's proof is the stand-in's.
- **Taken into this contract's text:** §3's three sentences that said more than their outputs (Trial 1's pairs,
  the 325 ms, "every standing flow"); decision 12 — the check holds a shape, the content is each door's; decision
  16 — the failures that are passed on, by kind, and what moves at piece 20 beyond the one fixture; decision 17 —
  the two forms are the writer's; decision 19 — the rule as stage 2 will read it; §7 — an event holds keys, an
  insert with an update half; §8 — the hand-overs to 20, 21, 22, 25, 33, 35 and stage 2. `the-chain.md` §3 says
  the guard's prefix `end=` is its own and its column a `timestamptz`.
- **Decided otherwise, with the reason.** *The event's keys onto a company and a client are not changed here*
  (Sol held it blocking; Astra found no basis to change them): what a company's row says is free to change by
  UPDATE by decision 6, so RESTRICT alone would hold nothing more of "what the event meant"; no event exists
  before piece 20's first door; and piece 20's file changes `os.events` and moves every text anyway — the two keys
  are said RESTRICT there at no cost, where here they would move three texts and eleven locks a second time. *The
  table's comment on gaps and the word's `\.`* wait for the same file, for the same reason (the earlier files
  write `\.` too; the server's default reads it as meant, and the snapshot's reader pins that setting).
  *Not written as cases:* an alert's insert refused after its event (no installed path makes it; the transaction
  is the server's); delivery "not before the commit" (not claimed); event numbers past 2^53 in the fixture (no
  instance of a test reaches them); a quoted column and an ambiguous `end=` name for `fn_fixed` (the rule is in
  the chain's text; no installed argument has either).
- **The verdict's revision** (Astra, blocking): the tools' suite of the first verdict ran at `167c95b4`, not at
  `49bace27` — `db/` and `foundation/` equal between the two. The verdict after these fixes is one run at one
  named revision.
- **Older than this piece, named only:** the house's own road (`shape/fixtures/the-owners-acts.ts`, lock
  `piece-17`) drops its one-row requirement for an UPDATE that is read back, as the guards' road did — left for
  the piece that next moves that lock. `os.broadcast` answers nothing and does not count its row — a platform
  that silently dropped the insert would read as a send made; the sender's cases read the row back, and that
  control is run again at every platform upgrade.
