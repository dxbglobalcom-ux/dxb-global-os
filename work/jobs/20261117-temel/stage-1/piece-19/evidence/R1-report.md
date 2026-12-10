**R1 report: what the written sources ask of piece 19 (events, alerts, the one writer)**

Every source the brief named exists and none was missing. Path aliases used below:
- **BUILD** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-1/BUILD.md (read whole, lines 1–700)
- **PLAN** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/PLAN.md (read whole, lines 1–1827, in chunks; a keyword sweep then found no line I had not read)
- **WISH** = /home/dxb/DxB Global OS/HOLDING-OS-MASTER-PLAN/00-CEO-WISHES.md (read whole, lines 1–232)
- **OC** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-0/piece-14/OPEN-CONDITIONS.md (read 1–30 and 140–174; the rest by keyword search)
- **S17** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-1/piece-17/SPEC.md (read 60–144, 280–294 and 323–490; the rest by keyword search)
- **S18** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-1/piece-18/SPEC.md (read 1–192 and 386–628; §3–§6 not read)
- **CHAIN** = /home/dxb/DxB Global OS/foundation/contracts/the-chain.md (read whole)

Pointers I followed, all inside the allowed folders:
- **BC** = /home/dxb/DxB Global OS/db/functions/broadcast.sql (whole)
- **S9** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-0/piece-9/SPEC.md (lines 84–124, 195–211, 375–429; §2 "the old system's broadcast" was skipped under the boundary)
- **FA** = /home/dxb/DxB Global OS/.planning/quick/20261117-temel/stage-1/fable-audit.md (lines 30–45)
- the create-table blocks of db/schema/0010, 0011, 0013, the agent_id lines of 0012 and the kind lines of 0008
- the case titles in foundation/tests/shape/cases/what-stays-open-until-piece-19.ts, foundation/tests/workers/cases/what-stays-open-once-written.ts and foundation/tests/workers/cases/what-stays-open.ts

---

**A1 — `events`**
- PLAN:344-345 — "`events`: one row per state change — time, company, job, part, run, actor, a type from the closed catalogue, a small payload without content — written by the door that changes the state." → the columns, the type from the catalogue, payload without content.
- PLAN:61 — "**State changes pass one door, and the door writes the event** in the same transaction." → the event is written in the door's own transaction.
- PLAN:32-33 — "an engine that wakes on events and keeps no truth in memory, state changes written together with their events" → the event and the state change are written together.
- PLAN:87 — "uuid keys for entities, identity bigint for logs, numeric money, timestamptz, CHECKed text vocabularies, validated FKs with NO ACTION by default." → identity bigint key, timestamptz, NO ACTION keys.
- PLAN:89-90 — "No cascade out of a log or a dedupe record. A jsonb column that carries a contract gets a shape check or becomes columns." → no cascade; the payload gets a shape check.
- PLAN:251-253 — "Every actor column references it; `on_behalf_of` with the source message where an agent acts on the CEO's word; the run where a run acted." → the actor column references `principals`.
- PLAN:132-133 — "every row hanging from a job carries the same company — by composite keys, so the database refuses a mismatch." → a composite company/job key, if the event hangs on a job.
- PLAN:258-259 — "what it reaches — … a memory entry, an event — lies inside that job's company and client or is shared by grant." → an event is scoped by company and client.
- PLAN:199-200 — "each event keeps the client of the use in force at its time." → the event records the client of its moment.
- PLAN:346-350 — "**The state rows are the truth; the trail is the record and the wake.** Nothing derives state by tailing events … No replay and no cursor for a live surface … If a consumer ever has to follow the trail itself, it reads in commit-safe order; that is not built now." → no replay and no cursor; commit-safe order is not built now.
- PLAN:826 — "`events` stays one row per state change." → one row per state change.
- PLAN:1029 — "| 18 | Audit records | `events`; the audit of his own changes; the machine area he need not enter | from stage 1 |" → events are his audit record from stage 1.
- S17:138-139 — "The history of a change is the event log's (piece 19) and its doors'" → events carry the shape rows' change history.
- S18:69-70 — "its start and the decision are the event of the door that sets it (piece 19's log, stage 2's lifecycle door)" → events carry an agent's home-department change.
- PLAN:1511-1512 — "Not built now: per-company row policies, event sourcing, replay for surfaces …" → no event sourcing.

**A2 — the catalogue as a vocabulary; every event type or state change the sources name**
Rules of the catalogue:
- PLAN:77-78 — "Vocabularies the code owns — event types, the handler registry, tool tags, role ceilings: the file is the truth and is re-applied." → event types are a code-owned vocabulary file.
- PLAN:723 — "a new lane, a new event type, a new kind of artifact, a change to the proxy — versioned and said as such." → a new type is a named change to the foundation.
- PLAN:727-728 — "The new "media" event channel stays his open decision at B43's rank (2026-10-26)." → the CEO's open decision; not piece 19's.

State changes and type candidates named in the sources (no source gives a type name as a slug):
- PLAN:289 — job status "`received → routed → working ⇄ waiting → delivered → closed`, or `cancelled`, `failed`"
- PLAN:339 — "A part whose dependency failed is blocked with an event"; BUILD:353-354 says the same
- PLAN:374-375 — the part returned "to ready", and "`blocked` with an alert"
- PLAN:941-942 — "An expired request is closed with its event"
- PLAN:435 — a request "leaves draft"; PLAN:464 — "marks the row executing"; PLAN:466 — "parked for review"; PLAN:382-383 — "to be reconciled"
- PLAN:461-462 — the card's acts: "approves, rejects, approves with changes, delegates, asks for information, has it analysed again …, or changes the rule — each a recorded act"
- PLAN:383-384 — "**pause** … **maintenance** … **emergency stop**"
- PLAN:151-152 — the home department's start and decision "are the event of the door that sets it"
- PLAN:199-200 — a use that ends and a new use that starts
- PLAN:1028 — "alerts (assigning and muting one leave events)"
- PLAN:826-827 — the "look" writes: "a tool call's start and end, a desk entry, an artifact version, a new attempt, an outbox row's move"
- PLAN:94-95 — "the deletion itself is one audit line with its count" (C52)
- PLAN:411 — model status "(testing, active, banned, retired)"
- S18:74-77 — agent status `active`, `suspended`, `archived`
- PLAN:934-935 — objective "proposed, active, closed"
- PLAN:351 — "each seat idle or working"
- S18:119-120 — a grant change: "who changed it and when is the event of the door that did (stage 2)"
- PLAN:180 — client state "prospect, active, former — is read … never set by hand" (so it is no event)
- PLAN:814-816 — liveness states, "derived by the reader" (not written)

**A3 — `alerts`**
- BUILD:30-31 — "What the system tells: events; a "look" for a surface; liveness read with its states; an alert as a row (§2 E, N.1, N.2; parts 6, 18, 19, 28)." → an alert is a row.
- BUILD:113-114 — "**Alerts at stage 1 are rows the first screen shows**, with when the screen last could read. The phone and the watch outside the database are stage 2's." → rows only; the phone and the watch are stage 2's.
- BUILD:86-87 — "events and alerts before the law" (also BUILD:635-636) → the table stands before piece 20.
- PLAN:1277 — "| 28 | Alerts and the path that reaches him — an alert is a row; it reaches his screen and his phone; and a watch outside the database tells him when the database or the engine itself is dead | §2 E, §2 O | stage 1 | stage 2 | M | B75 |" → part 28, thin at stage 1.
- PLAN:1028 — "| 17 | Errors and risks | alerts (assigning and muting one leave events); failed attempts; blocked parts; stranded work; and `risks` … | stage 2 |" → assigning and muting are stage 2's and leave events.
- PLAN:1574-1575 — "alerts and the path that reaches him" (a new row of the plan, §10 l).
- PLAN:365-366 — "an unknown or stale read admits one seat at a time and raises an alert" → raised later by piece 33.
- PLAN:374-376 — "at the cap it is `blocked` with an alert … A control row that cannot be read, or an escalation that fails, refuses and alerts." → raised later by pieces 21 and 33.
- PLAN:465 — "bounded retry then an alert" → the executor's retry ladder (stage 2).
- WISH:105 — "On mobile he gets only the summary, alerts, approvals, live status and emergency controls." → stage 2 (the phone).
- WISH:88 — "17. Errors and risks" → his control area 17.
- FA:42 — "17a events, append-only, the one event writer that also sends "look", alert rows" → the audit's origin of this piece's grouping.

**A4 — append-only for everyone**
- PLAN:91-101 — "**Append-only is enforced for everyone**, the owner included, TRUNCATE too. Nothing deletes history: "remove from my list" hides a row from his list and leaves the record; retention is not built now, and when a log needs it a whole period moves to the archive by a versioned change. The one exception is a conversation he orders deleted (C52): the conversation, its turns and its share of the day summary are removed, the deletion itself is one audit line with its count, and the job with its brief, approvals and money rows stay … A person's data … sits in columns that can be blanked by one audited door while the row and its money stay (a tombstone)" → the whole rule, with its exceptions.
- BUILD:345 — "append-only enforced for everyone, the owner and TRUNCATE included, as one mechanism every later log reuses." → one mechanism, reused by every later log.
- PLAN:1253 — "| 3 | Identity and authority — … append-only for everyone, sign-up closed | … | F-x |" → append-only is part 3's, of writer class F-x.
- PLAN:98-99 — "Tests do not sweep rows: each creates a company of its own and asserts inside it." → tests cannot clean logs.
- Logs and history named elsewhere:
  - PLAN:322 — "`desk_entries`, append-only"; BUILD:376 says the same
  - PLAN:1065 — "The record layer keeps everything, append-only"
  - PLAN:1093 — "one append-only session a day"
  - PLAN:578 — "**Corrections are reverse entries**, never edits."
  - PLAN:862-863 — "a new row that supersedes, never an edit"
  - PLAN:1043 — "a value is a row that is never overwritten"
  - PLAN:435-436 — "an approved row cannot be removed"
  - PLAN:217-218 — "a price change is a new row and the old one stays"
- The archive: PLAN:92-93 (above) and PLAN:1110 — "the desk goes to the archive."
- The tombstone:
  - S17 decision 10, lines 93-95 — "`parties.name` and a contact's name and e-mail are the columns an erasure blanks, and `erased_at` says so … The door is stage 2's."
  - S17 decision 11, lines 106-108 — "the erasure door overwrites `platform_ref`"
- WISH:63 — "its items can be selected and bulk-deleted" → read under PLAN:92 as hiding from his list.
- WISH:65 — "Machine decision records leave his decision view after 14 days; his own never do." (also PLAN:1044-1045) → they leave his view, not the record.
- WISH:48 — "machine records … serve as evidence in a dispute." → why the trail is kept.

**A5 — the one writer**
- BUILD:345-348 — "One internal writer that every door calls: it writes the event of a state change in the door's transaction and says "look" on the job's topic through the broadcast's door, with no content — a failed send never undoes the door's work." → the core sentence.
- PLAN:826-829 — "every door write notifies its job's channel "look" — a tool call's start and end, a desk entry, an artifact version, a new attempt, an outbox row's move — with no content, coalesced to at most one a second per job, **and the last write in a window is always followed by a notification**; the slow reread stays." → the full design (its window is stage 2's, see B6).
- PLAN:347-348 — "a live surface gets a notification that means "look" and, after a disconnect, reads the current state again." → "look" only means look.
- CHAIN:190-191 — "`os.broadcast(text, text, jsonb)` is granted to no one; doors call it." → the writer calls the broadcast's door.
- BC:2-4 — "Only the owner's own doors call it — it is granted to no one — for the state the calling door has just changed, in that door's transaction: a "look" for work that was rolled back is never sent."
- BC:5-6 — "It writes the row itself and fails when the row is refused … The message's id is the row's, always" → the send raises on failure.
- BC:7 — "A row written is not a message delivered; a surface reads the state again on a clock of its own."
- BC:16-18 — the topic is refused unless it starts with `os:` and is at least 4 characters long; the event must be non-empty; the payload must be a JSON object.
- S9:109-110 — "Whether a door of `os` lets that failure undo its own work is decided with the first door that sends (stage 1)." → piece 19 decides it.
- S9:407 — "a door that sends holds a lock on `realtime.messages` until its transaction ends — doors stay short and send last"
- S9:409-411 — "the row's day is the caller's session's … so the logins' time zone is fixed before the first door sends"
- S9:382-384 — "`os.broadcast` does not fix `row_security` or the time zone itself … both are settled with the first door that sends."
- S9:201-202 — "the envelope; whether a failed send undoes the door's work (§4.2); a wake is sent with the statement `NOTIFY`, never `pg_notify()`, and is a hint — any role may send one"
- The topic's form: BUILD:347 "the job's topic"; PLAN:826 "its job's channel"; PLAN:1695 and 1710 "topics by principal"; BUILD:221 "a private `os:` topic is read by him alone".
- What is piece 21's:
  - BUILD:370-371 — "The wake is a statement NOTIFY and only a hint. What a login needs of the lock functions and `pg_notify()` is granted by name by the bench's privileged set-up and tried with PUBLIC's taken away."
  - BUILD:373 — tests "two events committing in reverse order, a lost and a false wake"
  - PLAN:358 — "The engine LISTENs; a sweep once a minute covers a lost notification"
- What it returns: no source says (C).

**A6 — the mechanism that holds columns fixed once written and an end set once**
- BUILD:679 — "beside append-only, the one mechanism holds named columns fixed and an end set once — `channel_uses` (channel, company, `serves`, client, role, start), `contact_authorities` (contact, relationship, party, start), `relationships` (company, party, kind, start) — and each case of `foundation/tests/shape` named OPEN for it is turned | 19"
- BUILD:684 — "the one mechanism also holds fixed once written: a book's row whole (job type, version, path, hash), a model's maker and the maker's name for it, a tool's slug, a principal's kind and agent — and each case of `foundation/tests/workers` named OPEN for it is turned"
- BUILD:277-279 and BUILD:320-323 — the same, in the Done notes of pieces 17 and 18.
- S17:115-116 (decision 12) — "A use's channel, company, `serves` and client are never changed after it is written; only its end is set, once."
- S17:79-80 (decision 8) — "**An end is written when it takes effect and never ahead**: a planned end is a wake of the clock (N.4), not a future `ends_at`"
- S17:342-345 — "a use's client, channel or role and an authority's contact changed; an end written ahead, changed or cleared; a closed row beside an open one … closed by piece 19's mechanism (named columns fixed, an end set once) before pieces 26 and 28 … and by stage 2's ending door for overlaps."
- S17:445-451 — "the keeper is the database, through the one mechanism piece 19 builds for "enforced for everyone, the owner included" … overlaps and backdating are stage 2's ending door's … a trigger is a function of `os`, and a fifth function moves every count and text"
- S17:477-478 — "piece 19's mechanism keeps what it reads fixed."
- S18:398-401, superseded by S18:569-570 — "piece 19's one mechanism holds a book's row whole — job type, version, path, hash — fixed once written"
- S18:578-580 — "a model's maker and the maker's name for it, and a tool's slug … fixed once written by piece 19's mechanism, before pieces 21 and 37 store a model's or a tool's key"
- S18:603 — "signing and withdrawal of a version (19, 30, stage 3)"
- PLAN:157-158 — "a row is fixed whole once written, and a changed list of needs is a new version."
- PLAN:1663-1664 and PLAN:1716-1717 — the same lists, with the pieces they must stand before: 26 and 28; 20, 21 and 37.
- The physical columns, read in the schema files:
  - `channel_uses`: channel_id, company_id, serves, client_id, role, starts_at, ends_at (0011:44-50)
  - `contact_authorities`: contact_id, relationship_id, party_id, starts_at, ends_at (0010:123-127)
  - `relationships`: company_id, party_id, kind, client_id, starts_at, ends_at (0010:69-74)
  - `books`: job_type_id, version, path, hash (0013:31-34)
  - `models`: maker_id, maker_ref (0013:60-61)
  - `tools`: slug (0012:27)
  - `principals`: kind (0008:13), agent_id (0012:80)
- The OPEN cases to be turned. I counted 9 cases titled "OPEN until piece 19", plus comment lines:
  - shape/cases/what-stays-open-until-piece-19.ts:16 — a use's client changed
  - shape/cases/what-stays-open-until-piece-19.ts:48 — an authority's contact changed
  - shape/cases/what-stays-open-until-piece-19.ts:65 — an end written a year ahead, giving two uses in force
  - shape/cases/what-stays-open-until-piece-19.ts:85 — a written end changed, then cleared
  - workers/cases/what-stays-open-once-written.ts:19 — a pinned version renumbered, and an unpinned version moved to another type
  - workers/cases/what-stays-open-once-written.ts:49 — a model's maker and its maker_ref changed
  - workers/cases/what-stays-open-once-written.ts:68 — a tool's slug changed
  - workers/cases/what-stays-open.ts:61 — a version's path and hash changed
  - workers/cases/what-stays-open.ts:132 — a principal's agent re-pointed, and an agent's principal turned human

**A7 — the two comments to be said again with "declared"**
- BUILD:684 — "the same chain file says the comments of `os.seat_roles` and `os.seat_role_tools` again with "declared" (the database holds what the rows declare of a wall, not what a seat reaches)"
- S18:597-600 — "**The catalogue comment of `os.seat_roles` and of `os.seat_role_tools` says "is given no shell and no file tool" where the database holds only what the rows declare** (#1): a committed file is not edited for a comment — the next chain file says both comments again with "declared""
- The comments standing today:
  - 0012-who-works.sql:47 — `'the kinds of seat: what a seat of this role does, and whether it is walled — an unwalled seat role is given no shell and no file tool'`
  - 0012-who-works.sql:62 — `'the tools a seat role is given: a row is the grant, and no row pairs an unwalled seat role with a tool whose reach is the machine'`

**A8 — the tests the sources name for this piece**
From the build cut, the plan and stage 0's open rows:
- BUILD:348 — "the owner's UPDATE, DELETE and TRUNCATE of a log"
- BUILD:348 — "a send that fails"
- BUILD:348 — "the envelope"
- BUILD:348-349 — "a burst"
- BUILD:349 — "the event names and characters the service treats specially"
- BUILD:349 — "the topic's length" (S9:407-409: "5,000 repeated characters landed, 6,400 that do not compress failed at the table's index (`54000`, loud)")
- BUILD:349 — "the row's day"
- BUILD:349-350 — "the lock a sending door holds"
- BUILD:350 — "a client's "ok" is no proof of delivery"
- PLAN:1695 — "the tenant's limits" (S9:404: "100 events a second, 3,000 KB a payload")
- PLAN:1710 — "a wake is the statement NOTIFY and a hint"
- PLAN:1710 and BUILD:601 — "a read policy that looks into a table of `os` is evaluated as `authenticated`" (BUILD:601 gives it "19, 16")
- BUILD:70 — "whether a "look" is lost between an acknowledged and a live subscription (19, 34, 35)", listed as measured before the contract is signed (but see B9)

From the fixed-columns rows:
- BUILD:679 and BUILD:684 — each of the 9 OPEN cases in A6 turned into a refusal

Rules every test of this piece must meet:
- PLAN:660-663 — "it has a case that goes red without it; one with no such case is not built" (every guard)
- PLAN:98-99 — each test makes a company of its own and sweeps no rows

**A9 — what later pieces demand of piece 19**
- **20:**
  - BUILD:353 — "`part_transition` and `job_transition` hold the allowed moves through the one writer"
  - BUILD:353-354 — "a part whose dependency failed is blocked with an event"
  - PLAN:1717 — the book's and the principal's columns must be fixed before piece 20 stores keys
- **21:**
  - BUILD:369 — "at the cap the part is blocked with an alert"
  - BUILD:370 — "The wake is a statement NOTIFY and only a hint"
  - BUILD:373 — "two events committing in reverse order … the reader of state missing nothing"
  - BUILD:686 — "an attempt and a tool call name `models (id)` and `tools (id)` only after piece 19 fixes what those rows are known by"
- **22:** BUILD:376 — "`desk_entries`, append-only" (reuses the mechanism).
- **24:** BUILD:400-401 — a job "**is born and waits** on the named need with an alert".
- **26:**
  - BUILD:423 — "`artifacts` versioned and immutable"
  - S17:344-345 and PLAN:1716 — piece 26 stores an authority's key only after piece 19
- **27:**
  - BUILD:432 — "frozen once it leaves draft"
  - BUILD:437 — test "an approved row removed or edited"
  - No source says this reuses the mechanism.
- **28:** S17:344-345 and PLAN:1716 — piece 28 stores a use's key only after piece 19.
- **29:** `turns` and `conversations` are subject to C52's deletion exception (PLAN:93-95).
- **33:** BUILD:480-481 — "An unknown or stale window admits one seat and raises an alert."
- **35:**
  - BUILD:492 — reads "alerts"
  - BUILD:494 — "the subscription to his topics"
  - BUILD:496-497 — "a "look" from a later writer — a tool call, the executor — reaches the same topic; whether a "look" is lost … (measured)"
- **36:** BUILD:501 — "re-reading state on every "look""; BUILD:503 — "a "look" carries no content".
- **37:** PLAN:1717 and S18:578-580 — a model's identity must be fixed before piece 37 stores it.
- **39:** BUILD:525 — "Every tool call leaves its row." (N.2 also wants a "look" on a tool call's start and end).
- **Stage 2:**
  - PLAN:1028 — assigning and muting an alert leave events
  - PLAN:1356-1357 — "the "look" notifications with the last write in a window"
  - PLAN:1036-1037 — his changes write "the previous and the new value, when, and from which words of his"

**CHAIN — sections and quotes the brief asked for (listed, not interpreted)**
- Sections: §1 What the chain is · §2 The commands · §3 What a file obeys · §4 The roles the chain makes · §5 The platform's facts a builder writes by · §6 The four texts · §7 The proofs · §8 Changing the chain, and how the change is judged · §9 What is open, and binds.
- On a vocabulary the code owns:
  - CHAIN:14 — "`db/reference/<table>.json` — one file per code-owned vocabulary `os.<table>`; made equal on every run."
  - CHAIN:106-107 — "A vocabulary's table carries a comment that begins with the word `vocabulary`, set by the file that makes it. A reference onto a vocabulary is NO ACTION or RESTRICT."
  - CHAIN:167-168 — the reference pass "removes those whose key the file does not hold"
  - CHAIN:172-173 — "**no schema file relies on a row the reference pass gives, and none seeds a row that names one**"
- On function files and their order:
  - CHAIN:13 — "one file per function `os.<name>`; every file is applied again on every run."
  - CHAIN:26 — "The functions pass, then the reference pass"
- On a trigger:
  - CHAIN:100-102 — "What needs a function when it is made — a trigger, a policy, a default, a view — gets it from the same schema file, in its first form, and the function has its file in `db/functions/` from the same commit. While schema files run, the functions are whatever stood before the run."
  - CHAIN:156-160 — every function of `os` is read by a locked case for "SECURITY DEFINER; its `search_path` setting exactly the one above; no EXECUTE for PUBLIC"
- On a change to a table that already holds rows (§8 item 2):
  - CHAIN:329-331 — "**A column added to a table that holds rows** moves every exact shape of a row a case spells and every rows' text that prints the table … and a fixture used on a root of the chain at an earlier file is told which chain stands"
  - CHAIN:320 — "every `applied=`, `standing=`, `functions=` and `reference=` a case spells"
  - CHAIN:382 — "not proven there: a table changed while a door writes it, a change that rewrites a value, the company's instance"
- On a comment on a table: CHAIN:106 (above). No other rule on comments of ordinary tables.
- On what a lock commit may hold:
  - CHAIN:344-348 — "the tests and expected texts with each lock made again … and nothing else. A new lock's row in `foundation/locks/inventory.json` rides in the same commit … A chain file never rides in it."
  - CHAIN:350 — "Beside another session, stage and commit in one command, by explicit paths."

---

**B. Conflicts and gaps (named, not resolved)**
1. **Writer class.** BUILD:344 marks piece 19 "[F-h]". PLAN:1256 (part 6, events and "look"), PLAN:1268 (part 18) and PLAN:1277 (part 28, alerts) mark it "M", and PLAN:1253 gives "append-only for everyone" to part 3, "F-x".
2. **Columns of `events`.** PLAN:344 lists no client. PLAN:199-200 says "each event keeps the client of the use in force at its time", and PLAN:258-259 scopes an event by "company and client".
3. **Keys that cannot exist yet.** `events` names job, part and run (PLAN:344), and the "look" goes on "the job's topic" (BUILD:347). But `jobs` and `parts` arrive at piece 20 (BUILD:352) and `runs` at piece 21 (BUILD:366). No source says how those keys reach `events` later.
4. **The topic.** It is per job in BUILD:347 and PLAN:826. It is by principal or "his topics" in PLAN:1695, PLAN:1710, BUILD:221 and BUILD:494. No source says which topic carries a state change that has no job (a shape row, a principal).
5. **"Look" with no event.** PLAN:826-827 wants a "look" on writes that are not state changes (a tool call's start, a desk entry), beside the rule of one event per state change. BUILD:346-347 ties the "look" to the event's write. Unsaid whether a "look" without an event goes through the one writer.
6. **The "look" window.** PLAN:827-828 coalesces "at most one a second per job". BUILD:47 puts "the "look" window" outside stage 1 and PLAN:1356-1357 puts it in stage 2, yet BUILD:348-349 tests "a burst". The tenant's limit is 100 a second (S9:404).
7. **A failed send.** BC:5-6 says the send "fails when the row is refused" (it raises), and BC:3-4 says it is sent "in that door's transaction". BUILD:347-348 says "a failed send never undoes the door's work". OC:158 (row 119) leaves the choice to piece 19.
8. **The wake.** S9:201-202 and OC:159 (row 120) say "the statement `NOTIFY`, never `pg_notify()`". PLAN:1693, BUILD:370-371 and CHAIN:383 grant "`pg_notify()`" by name. OC:262 (row 1259) names the clash. Unsaid whether the one writer sends the NOTIFY or piece 21 does.
9. **The lost "look".** BUILD:70 lists "(19, 34, 35)" as resting on a measurement taken before the contract is signed. BUILD:601 and BUILD:497 give it to piece 35.
10. **Is `alerts` a log?** BUILD:345 makes append-only the rule for "every later log". PLAN:1028 has an alert assigned and muted (changes to its row, stage 2). No source gives the columns of `alerts`.
11. **The fixed-column lists differ.**
    - `channel_uses`: BUILD:679 adds "role" and "start"; S17:115 has channel, company, `serves` and client only; S17:342 has "client, channel or role".
    - `relationships.client_id` (0010:72) is named in no list.
    - No OPEN case exists for a use's channel, company, serves, role or start, for an authority's relationship, party or start, or for anything of `relationships`. The 9 turned cases cover only part of what BUILD:679 and BUILD:684 name.
12. **"An end written ahead."** S17:342-345 and the case at what-stays-open-until-piece-19.ts:65 give it to piece 19. BUILD:679 says only "an end set once". S17:448 gives "backdating" to stage 2.
13. **Versions.** S18:603 gives "signing and withdrawal of a version" to piece 19 (as well as 30 and stage 3); BUILD:684 does not carry it.
14. **The tombstone and the deletion of a conversation against "for everyone".** The tombstone door blanks columns (PLAN:99-101; S17:93-95, 106-108), and C52 removes the conversation, its turns and its share of the day summary (PLAN:93-95). No source says how the one mechanism lets these two doors through.
15. **"The owner included."** `os_owner` owns every table (CHAIN:184). No source says what holds the owner against changing the guard itself. What the platform permits here is UNVERIFIED; I did not measure it.
16. **The vocabulary against seeded rows.** A schema file "seeds" no row that names a vocabulary row (CHAIN:172-173). So a seeded row (for example 0010's holding) can have no event. Also, an event type that log rows already name cannot be removed from the file (S17's T1.10 at line 286, with CHAIN:168), and append-only forbids removing those rows. Neither consequence is said anywhere.
17. **Company on shared-org events.** No row of piece 18's ten tables carries a company (S18:37), yet `events` carries "company" (PLAN:344), and a home-department change must be an event (S18:69-70). Unsaid which company it is.
18. **The audit of his changes.** It writes "the previous and the new value" (PLAN:1036) and is "from stage 1" (PLAN:1029), against "a small payload without content" (PLAN:344).
19. **The broadcast's `event` argument.** It is required non-empty (BC:20-21). Unsaid whether it is the catalogue's type or a fixed word "look" (PLAN:826); the "envelope" (BUILD:348; S9:201) is defined nowhere.
20. **Existing doors.** "Every door calls" the writer (BUILD:345-346). Unsaid whether `os.liveness_beat` calls it. No door that changes state exists before piece 20 (compare S9:114-117, where the cases made their own door).

**C. Not found** (each searched for at the line ranges and keywords above)
- The columns of `alerts`: nowhere in PLAN, BUILD, WISH, S17 or S18.
- A list of event type names or slugs: none anywhere. The catalogue is only described as "closed" (PLAN:344).
- What the one writer returns: nowhere.
- The content of "the envelope": named at BUILD:348, S9:201 and PLAN:1710, never defined.
- The topic's form beyond the `os:` prefix and at least four characters (BC:16): nowhere.
- §2 H writes no "event": it says "each a recorded act at the decision door" (PLAN:461-462) and "bounded retry then an alert" (PLAN:465).
- WISH contains no sentence "nothing is deleted" (that is PLAN:91-92), no "event", and no notification to the phone other than WISH:105 "On mobile he gets … alerts". "History" appears only at WISH:59 (settings) and WISH:122 (the chat).
- What "muting" an alert means: only the parenthesis at PLAN:1028.
- A named list of which tables are "logs": PLAN only says "identity bigint for logs" (PLAN:87). Desk entries (PLAN:322) and the record layer (PLAN:1065) are called append-only.
- How "enforced for the owner" is to be done: no source says.

**Not read:** S18 §3–§6, and parts of OC, S17 and S9 beyond the ranges named in the header (each searched by keyword). I wrote no file.