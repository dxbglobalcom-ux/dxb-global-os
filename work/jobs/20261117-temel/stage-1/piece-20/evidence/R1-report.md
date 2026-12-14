<!-- Reading hand R1's report (Opus 5.5 at high, 2026-12-15), saved whole by the lead from the task's output. -->

Muhittin Bey, bu rapor iş başındaki mühendis için yazıldı. Kısaca: sonraki yapı parçası için gereken bütün yazılı kurallar satır satır toplandı. Yazılı kaynakların birbiriyle çeliştiği ya da hiç karar vermediği yerler aşağıda tek tek listelendi. Sizden beklenen bir şey yok.

# R1 report: what the written sources ask of piece 20

Line numbers are the files' current lines. Paths are relative to `/home/dxb/DxB Global OS/work/jobs/20261117-temel/` unless they start with `/`. A sentence marked "(my reading)" is my inference, not a source's wording.

## §1 The binding sentences

### 1.1 The piece's own text, and the laws above it

| Sentence (verbatim) | File:line | What it asks of piece 20 |
|---|---|---|
| "`jobs`, `parts`, `part_dependencies`; `part_transition` and `job_transition` hold the allowed moves through the one writer; a status column refuses any other write. … `wake_at`, `not_after` as columns. *Tests first:* a job's client of another company refused by the database; each forbidden move; the direct write; the missing reason; a class-fixed part without one, accepted." | stage-1/BUILD.md:388-395 | the three tables, the two doors, the status guard, the two time columns, and these five tests |
| "*Adapted 2026-12-09 …* a job without a client is accepted and its scope is the company's own — an absent client matches no client. The job's key to its line arrives with `lines` (stage 2) and its key to the catalogue with stage 3 … no key built here changes for them. *Tests first, beside the above:* the job with no client; a part of it that names a client's row as its input, refused." | BUILD.md:396-400 | client may be empty; keys must not need to change for lines or catalogue; two more tests |
| "**The law.** `part_transition` and `job_transition` hold the allowed moves; a status column refuses any other write. A job cannot be delivered or closed while a mandatory part or check is open or failed, or while it waits on a choice. A part whose dependency failed is blocked with an event — it does not wait for ever, and a removed dependency never counts as met." | PLAN.md:346-349 | the law, with "or check" and "a removed dependency never counts as met", which BUILD's text leaves out |
| "**State changes pass one door, and the door writes the event** in the same transaction." | PLAN.md:66 | the event is written in the door's own transaction |
| "**The unit of work is the job with its desk.** One `jobs` table, its `parts` … There is no second grouping of work beside it: a line's run, a pattern's run, a studio render and Hermes's task are jobs and parts." | PLAN.md:63-65 | the tables must fit every producer |
| "A restart loses nothing, and a worker that comes back late can change nothing." | PLAN.md:69-70 | stale callers are refused, at the latest from piece 21 |
| "Wherever a rule of the holding refuses — the gate, the law of jobs and parts, a setting's limit, the halal screen — the refusal names its rule; his "go on", after the one warning, is a row that names the rule, the one subject and the warning he was given…" | PLAN.md:485-489 | **every refusal of the law names its rule** (his override door itself is stage 2: BUILD.md:44-45 "relay and override") |

### 1.2 The job's row

| Sentence | File:line | Asks |
|---|---|---|
| "`jobs`: company, client, job type (the menu, with "unclear"), the door it came through, the giver, the owner, the value tier, its priority, the pattern and book versions it started on (fixed for its life), due date, status (…) and what it waits on." | PLAN.md:296-298 | the full column list |
| "**[1c]** A job's client is optional … and its scope is then the company's own (§2 C)." | PLAN.md:299-300 | client may be NULL |
| "A job's client must belong to the job's company, and every row hanging from a job carries the same company — by composite keys, so the database refuses a mismatch." | PLAN.md:141-142 | `clients (company_id, id)`; parts and anything else hanging from a job carry the company |
| "An absent client matches nothing: it is never "any client"." | PLAN.md:272 | NULL is never a wildcard |
| "a composite key under MATCH SIMPLE cannot itself hold "an absent client matches nothing" for rows hanging from a job — piece 20's contract" | piece-17/SPEC.md:402-403; BUILD.md:719 | piece 20 must hold this some other way |
| "a row that may be the company's own says so by an empty client (a job, a desk entry, a memory entry, as PLAN.md §2 D writes them)" | piece-17/SPEC.md:112-113 | "own work" is an empty client, not a word |
| "a job says "unclear" by having no type and then pins no book: its table carries the check `book_id is null or job_type_id is not null` beside the key `books (id, job_type_id)` … who owns a job is a principal chosen at its birth, tied by no key to the menu's column" | BUILD.md:721 | the type column may be empty; the book pin uses that key and that check; the owner is a principal with no key to `job_types.owner_seat_role_id` |
| "Who owns a job is a principal on the job, chosen at its birth: no key ties it to this column, or the menu he may change would be frozen by its jobs." | piece-18/SPEC.md:128-129 | same |
| "A job pins a book under `books (id, job_type_id)`, so the database refuses a job a book of another type." | piece-18/SPEC.md:140-141 | the pin key |
| Probe in `/home/dxb/DxB Global OS/foundation/tests/workers/cases/what-a-job-will-point-at.ts:25-28`: `job_type_fkey … references os.job_types (id)`, `foreign key (book_id, job_type_id) references os.books (id, job_type_id) on delete restrict`, `check (book_id is null or job_type_id is not null)`; the comment at :10 says "The table is whole, as piece 20's job table will hold it." | probe file | the shape to copy |
| "*Why here and not later:* piece 20's actor columns (a job's owner, its giver) already name an agent's principal." | piece-18/SPEC.md:86-87 | owner and giver are keys onto `principals` |
| "a job born of a client's mail has a contact as its giver, so piece 24 meets the `external` principal two pieces before BUILD §11 gives its rule to piece 26" | piece-18/SPEC.md:436-438; BUILD.md:723 | the giver column must later take an `external` principal |
| "Every actor column references it; `on_behalf_of` with the source message where an agent acts on the CEO's word; the run where a run acted." | PLAN.md:261-262 | actor columns reference `principals` |
| "`on_behalf_of` … the piece that first writes a delegated act names the relation and its key, and no delegated act is written before it" | piece-19/SPEC.md:560-562 | piece 20 writes no `on_behalf_of` |
| "**The rule for every later piece: a key onto a table that carries `fn_fixed` is ON DELETE RESTRICT.**" | piece-19/SPEC.md:117; the-chain.md:138-139; BUILD.md:737 | keys onto `principals` (owner, giver), `books`, `tools` and `models` must be RESTRICT |
| "a trigger said again says `enable always` again, and is named in small letters" | BUILD.md:737 | trigger form |
| "**[1c]** … A job that is a line's run names that line by a key that carries the company, and keeps as its own the client the line had at its birth … That key arrives with `lines` (stage 2) and the key to the catalogue row … with stage 3 — each an added, empty-able column over rows that stand" | PLAN.md:306-310 | keys must stay stable for later empty-able columns |
| "`projects` (a company's; they gather jobs and lines under a budget and an objective)" | PLAN.md:138-139 | a project key is a later column (projects are "Not in stage 1", BUILD.md:47) |
| "**What a job starts with is decided from separate inputs** — its type, its value tier, whether a registered pattern exists, the door it came through, whether it goes to a client" | PLAN.md:316-317 | the inputs of a job's "class" |
| "**Not in stage 1** … value tiers above *normal*, … patterns, … projects … Where the story needs a thing of this list to exist as a column or one row, the piece says so and builds no door for it." | BUILD.md:44-49 | value tier (only *normal* used), pattern version and priority: column only, no door |
| "The book in force for a type is its highest version" … "A job type may have no book" | piece-18/SPEC.md:138-140 | the book pin may be empty with a type |

### 1.3 The part's row

| Sentence | File:line | Asks |
|---|---|---|
| "`parts`: one table for what a seat does (plan, work, check, walk), what the studio's hands do and what Hermes does; lane, seat role, the named agent when the call sheet names one, attempts and their cap. `part_dependencies` is the only place a dependency lives." | PLAN.md:321-323 | the part columns and their kinds |
| "a part names its seat role and its named agent under `agents (id, seat_role_id)` and carries its own key onto `seat_roles`" | BUILD.md:721; piece-18/SPEC.md:58-61 | the part keys |
| Probe in `/home/dxb/DxB Global OS/foundation/tests/workers/cases/what-a-part-will-point-at.ts:20-22`: `seat_role_id uuid not null, agent_id uuid`, `foreign key (seat_role_id) references os.seat_roles (id)`, `foreign key (agent_id, seat_role_id) references os.agents (id, seat_role_id)`; :13 "A part's seat role is never empty" | probe file | seat role is NOT NULL |
| "a lane is a part's (piece 20)" | piece-18/SPEC.md:171 | the lane column is piece 20's |
| "the fixture chains own `os.parts` (and `kinds`, `notes`, `parts_view`, `ticket_seq`, `mood`, `next_ticket`, `parts_touch`): the fixture's table is renamed first, in the tests' commit" | BUILD.md:713; piece-17/SPEC.md:201-203; the-chain.md:343-345 | rename the fixture's `parts` in the tests' commit |
| "the job's owner; parts, each with its caller's recorded reason; parts in parallel, a choice that waits on him and a merge part (…); the check path chosen from §2 D's inputs as rules 3 and 5 say; … the book's version on the job; … **[1b]** the inputs a part's spec names…" | PLAN.md:1235-1240 | what the foundation must carry; note "parts, each with" a reason (see §3, C1) |
| "Its screening part is the job's first part after `received`." | PLAN.md:315 (again :533-534; BUILD.md:454-455 "the screening part as the job's first part") | a screening kind of part |
| "The master … calls a specialist with a recorded reason, through the holding's own desk, shown by name with its cost on the job" | PLAN.md:1151-1153 | reason; the part is visible on the job |
| "**The owner of a job chooses each part's model and thinking level and writes the reason in one line**" | PLAN.md:1181-1182 | a second "reason" (the model choice's), piece 37's (BUILD.md:542-543) |

### 1.4 Dependencies

| Sentence | File:line | Asks |
|---|---|---|
| "`part_dependencies` is the only place a dependency lives." | PLAN.md:322-323 | one table |
| "A part whose dependency failed is blocked with an event — it does not wait for ever, and a removed dependency never counts as met." | PLAN.md:348-349 | blocked, with an event, in the same transaction |
| "**A due time wakes the owner; it never satisfies a dependency** — a part becomes ready only when what it depends on is met" | PLAN.md:861-863 | readiness comes only from dependencies |
| "at firing, cancellation and dependencies are read again" | PLAN.md:864-865 | dependencies are re-read at the wake (piece 33) |
| "What code can hold of it is the form — the owner, the declared dependencies, the versions of the inputs a part's spec names, the reason" | PLAN.md:1160-1161 | declared dependencies, input versions, reason |
| "Failed parent: child blocked, nothing raised. Late dependency refused." (pg-boss's native `flow`, rejected) | pgboss-tezgah/REPORT.md:51 | the plan's own `part_dependencies` must raise the event pg-boss did not |
| "On visual work the client's approval of the built sample is recorded on that version and the parts that depend on it wait for it." | PLAN.md:965-966 | a dependency on an approval record (piece 26) |

### 1.5 Statuses and moves

**Job statuses:** "status (`received → routed → working ⇄ waiting → delivered → closed`, or `cancelled`, `failed`) and what it waits on" (PLAN.md:298).

**Allowed job moves the sources name**

- received → routed → working; working → waiting and waiting → working; waiting → delivered (as the arrow is drawn) → closed. PLAN.md:298.
- "(any) → `cancelled`" and "(any) → `failed`": the sources name neither the from-state nor the door. PLAN.md:298.
- "the check runs again at its move into working". BUILD.md:437; PLAN.md:1199.
- A job "is born and waits on the named need with an alert". BUILD.md:436-437.
- "Stopping and restarting one job, one line or one pattern are the same control requests, without code". PLAN.md:398-399. Stage 2: BUILD.md:46 "stop, cancel and his stop".

**Forbidden job moves**

- "A job cannot be delivered or closed while a mandatory part or check is open or failed, or while it waits on a choice". PLAN.md:347-348; BUILD.md:389-390.
- "A delivery release … a signed deal supplies none of them" (passing checks, his choice, his release). PLAN.md:964-965. This binds the outward door, not `job_transition`.

**Part statuses the sources use (no source lists them as a set)**

- ready: "returns the part to ready". PLAN.md:387; BUILD.md:404, :518.
- `blocked`. PLAN.md:388, :348; BUILD.md:405, :391.
- open. PLAN.md:347.
- failed. PLAN.md:347-348.
- done ("a part cannot be reported done"). PLAN.md:481; BUILD.md:565.
- waits: "a part that waits on an approval" (PLAN.md:280); "wait for it" (PLAN.md:966); "a part waiting on the client's approval of the sample" (BUILD.md:465).

**Allowed part moves the sources name**

- An expired lease: back to ready, attempt counted. PLAN.md:387; BUILD.md:404. This is piece 21's.
- At the cap: to `blocked` with an alert. PLAN.md:387-388; BUILD.md:405.
- Dependency failed: to blocked with an event. PLAN.md:348.
- "A failed check returns the part to its owner with its notes". PLAN.md:385-386, :1169; BUILD.md:568.
- Ready only when dependencies are met. PLAN.md:862.
- "Cancelling reaches work in flight the same way". PLAN.md:375 (stage 2).
- "after a handover only the successor can act". PLAN.md:375.
- "a suspended seat's open parts returning to the queue". PLAN.md:1767 (stage 2, lifecycle door).

**Forbidden part moves**

- "No tool lets a seat close a part that waits on an approval". PLAN.md:280.
- "a part cannot be reported done unless its result names what was made, where it lies and how it was checked, and the checks its job's class fixes exist as parts". PLAN.md:481-483. This is piece 40's gate.
- "The author of a piece never approves it." PLAN.md:1169-1170; BUILD.md:569.
- "renewing the lease, writing to the desk, using a tool, requesting an outward act and finishing are accepted only from the part's current attempt". PLAN.md:372-374. Piece 21 onward.
- "A door built after the claim carries its own refusal of a stale attempt." BUILD.md:88. Piece 20 is built *before* the claim.
- "a removed dependency never counts as met". PLAN.md:349.
- "**[1f]** … the seat that checks a piece runs on a model of a different maker than the seat that made it". PLAN.md:1170-1172. Binds the run (piece 37+), not the status.

### 1.6 What a transition must write

| Sentence | File:line | Asks |
|---|---|---|
| "`events`: one row per state change — time, company, job, part, run, actor, a type from the closed catalogue, a small payload without content — written by the door that changes the state." | PLAN.md:353-354 | one event per move |
| "**[1g]** The door writes it through one internal writer, which also says "look" and raises the alert when asked; … An event's job, part and run arrive as columns with their tables (pieces 20, 21)." | PLAN.md:355-357 | add `job_id` and `part_id` to `os.events` |
| "the job's and the part's columns on `os.events` with their composite keys and the check that a job has its company, a job with no client under MATCH SIMPLE; the writer's signature with the job and its topic, a birth said on the parent's topic; the first words of the catalogue, each door spelling its payload's fixed names; in the same file: the event's keys onto a company and a client said RESTRICT, the table's comment on gaps, the word's check written `[.]`; what of `foundation/tests/tells` moves with the signature and the first word (decision 16)" | BUILD.md:738 | the piece-19 hand-over list |
| Same list, plus "whether the writer takes company and client from the job"; "the table's comment on gaps said as §7 says it — a gap is no removal and names no door" | piece-19/SPEC.md:554-559 | — |
| "*The signature changes at piece 20* (the job), again at 21 (the run): a schema file that drops the old one, and the function's file (PLAN.md §2 A). … What else of `tells/` moves at piece 20, by name: the signature in the case of who may call, in the grant fixture and in the source's revoke line; the event's row where a case reads it whole; and "the catalogue is empty" — from the first word on, that case holds the table equal to its file, and the empty catalogue is held on a root of the chain at file 15." | piece-19/SPEC.md:210-216 | `drop function` plus the listed test moves |
| "The job's topic (PLAN.md N.2, "its job's channel") arrives with piece 20. **A birth is said on the parent's topic**: a new company's first event on its own topic would reach nobody — piece 20 keeps this for a job" | piece-19/SPEC.md:225-227 | a job topic; a job's birth said on the company topic |
| "Whether a job's event is also said on the company's topic is piece 20's to decide with piece 35." | piece-19/SPEC.md:531-532 | a decision owed |
| "Topic: `os:company:<the company's uuid>`, or `os:shared` … Formed by the writer from the event's own company, never given by its caller." | piece-19/SPEC.md:217-219 | the job topic is formed by the writer too |
| "The event's keys onto a company and a client are NO ACTION … piece 20, whose file changes `os.events` and brings the first door that writes an event, says them RESTRICT" | piece-19/SPEC.md:537-540, :673-677 | two keys to RESTRICT |
| "**The catalogue starts empty.** … `family.what` … a word arrives with the door that writes it, as a change to the vocabulary's file that is said as such (PLAN.md §2 M). **A word an event names can never leave**" | piece-19/SPEC.md:149-153 | the first words, as a named foundation change |
| "With its first word a door spells its payload's fixed names and takes each value from a typed column of its own rows — that is the door's contract, and its tests'." / "No value of a payload is a person's data or text a human or a model wrote" | piece-19/SPEC.md:162-163, :158 | payload names spelled per word; no reason text in the payload |
| "A door with several ids to tell writes a count and keeps the ids in its own rows: one state change stays one event" | piece-19/SPEC.md:157 | e.g. several blocked dependents |
| "every door write notifies its job's channel "look" … with no content" | PLAN.md:839-840 | the job channel |
| "One send for one event; no window yet." | piece-19/SPEC.md:229 | — |
| "a door that must leave a record of its refusal … answers the refusal and does not raise: a raised refusal takes its event and its alert back with it" | piece-19/SPEC.md:564-566 (given to 25 and 33) | applies to piece 20 only if a refusal must leave a record (my reading; no source says it does) |
| "Every refusal of a guard is `23001` (`restrict_violation`) with a message that opens with the guard's name" | piece-19/SPEC.md:242-244 | the guards' form; no source gives one for a transition refusal |
| "the reading also refuses `format(`, `query_to_xml(` and `ts_stat(` in a function file … a later door that needs `format(` for a message says so in its contract and moves that case" | piece-19/SPEC.md:662-665 | the transition doors' message text |
| "A follow-up … **Alerts at stage 1 are rows the first screen shows**" | BUILD.md:113 | an alert is a row, nothing more |

### 1.7 "Not delivered or closed while…"; "blocked with an event"

Already quoted in 1.5. PLAN.md:347 has "a mandatory part **or check**"; BUILD.md:390 has "a mandatory part". AS A3 (BUILD.md:709), owed to 20: "which class the three designs and the merge after his choice fall in; the input's version in the cases". The source, ASTRA.md:32, asks that "Ayrı yapım işi, üç bağımsız tasarım alternatifi, seçimden sonraki birleşim ve zorunlu denetim açıkça ayırt edilsin. Kod sahiplik, ilan edilmiş bağımlılık, girdi sürümü ve gerekçeyi doğrulayabilir."

### 1.8 The reason, and the rule that made a part

| Sentence | File:line |
|---|---|
| "A *work* part its owner opens for another seat carries the caller's reason and the inputs its spec names, and is refused without the reason; a part the job's class fixes — a check, the screening, a second plan and its judge — carries the rule that made it instead." | BUILD.md:391-393 |
| "A second maker is opened only for work that does not depend on the rest, with the caller's recorded reason; the parts a job's class fixes — a check, the screening, a second plan and its judge (rules 3 and 5) — stand beside this and are not makers called by the master." | PLAN.md:1157-1160 |
| "the caller's reason asked of work parts only" | BUILD.md:678 |
| "a work part handed to a separate hand refused without its caller's reason" | PLAN.md:1358-1359 |
| "When the master cuts a large job, a part's spec carries its inputs — what to read, which section of it, and why" | PLAN.md:1085-1087 |
| "**Checks are parts fixed by the job's class, and they verify.** … a second, blind check is added only on valuable or risky work and on money and contracts." | PLAN.md:1164-1166 |
| "valuable work … gets two plans written independently by two strong models … checked blind and judged by one who does not know which is which" | PLAN.md:1175-1178 |
| BUILD §7: "`[1b]`: … the caller's reason → 20" | BUILD.md:626 |
| Wishes area 5 at PLAN: "the runs opened for a separate hand … each with the caller's reason (§2 D)" | PLAN.md:1029 |

### 1.9 `wake_at` and `not_after`

| Sentence | File:line |
|---|---|
| "A job, a part or a line may carry a due time: `wake_at`, and `not_after` where lateness makes it wrong. **A due time wakes the owner; it never satisfies a dependency** … Each due occurrence is claimed once … Due while the engine was down: fires once on its return if `not_after` has not passed, otherwise returns to its owner unfired." | PLAN.md:861-866 |
| "One due time: it wakes its owner once and advances nothing." | BUILD.md:515-516 (piece 33) |
| "a planned end is a wake of the clock (N.4), not a future `ends_at`" | piece-17/SPEC.md:79-80 |
| "Due times | `startAfter`, an id | `not_after`; re-read at firing | `wake_at`/`not_after` + sweep" | pgboss REPORT.md:78 |

### 1.10 Who may call each door, and as whom

| Sentence | File:line |
|---|---|
| "one login per resident service with EXECUTE on its doors only" | PLAN.md:111-112 |
| "The runner assembles the context (§3), opens the session through the model door, and reports through `part_transition`." | PLAN.md:384-385 |
| "**Every door checks authority, not only identity:** the run is the part's current attempt (F), the agent is active, its seat on that job allows the act, and what it reaches … lies inside that job's company and client or is shared by grant." | PLAN.md:266-268 |
| "Work no model does — the clock, mail intake, code jobs — acts as its service's principal." | PLAN.md:262-263 |
| "A control change (a setting, an owner, a model, a priority, a stop) passes a door that accepts his principal, or Hamza on his behalf bound to his own verified message" | PLAN.md:1045-1047 |
| "*Granted to no one*: the owner's doors call it. *The door says who acted*; the writer refuses an actor that is empty by an explicit test" | piece-19/SPEC.md:202-203 |
| "**A door that needs an actor refuses nobody by an explicit test.** … the door tests `is null` and raises" | the-chain.md:169-172 |
| "No login is granted a table of `os`: a table is reached through a door." | the-chain.md:209-210 |
| "The doors of `os` run as its owner … a grant therefore holds a login and never a door." | piece-19/SPEC.md:53-55 |

### 1.11 Left to later pieces or stages

| Left | Source |
|---|---|
| line key on the job (stage 2), catalogue key (stage 3) | BUILD.md:397-399; PLAN.md:308-310 |
| stop, cancel, his stop; capacity per lane; patterns; value tiers above normal; projects | BUILD.md:44-49 |
| runs, attempts, the claim, the cap, the run column on events | BUILD.md:402-405; piece-19/SPEC.md:142, :560 |
| `on_behalf_of` | piece-19/SPEC.md:560-562 (28/29) |
| a topic's grammar for a direct caller | piece-19/SPEC.md:224-225 (piece 22) |
| the "look" window | piece-19/SPEC.md:229-230 (stage 2) |
| the needs check at birth and at the move into working | BUILD.md:436-437 (piece 24) |
| `external` giver rule | BUILD.md:714, :723 (24/26) |
| the screening's code step | BUILD.md:451-455 (25) |
| his choice, the client's approval | BUILD.md:459-465 (26) |
| the gate, "reported done", the author never approves | BUILD.md:565-569 (40) |
| Area 7 "Tasks … priority, owner, stop, cancel … thin at stage 1, full at stage 2"; area 5's stop at stage 2 | PLAN.md:1031, :1029 |
| "Tried at stage 2: a stop and a restart at the same moment" | PLAN.md:402-403 |

## §2 What later pieces will need of these tables

| Piece | What it will reference or read (quoted) | File:line |
|---|---|---|
| 21 | "`runs`, `run_attempts` … renewing and finishing are accepted only from the part's current attempt; an expired lease returns the part to ready with its attempt counted … at the cap the part is blocked with an alert"; "the run's column; `on_behalf_of` …; the wake". It needs the part's key, ready/blocked, a place for "attempts and their cap" (PLAN.md:322), and the current attempt. | BUILD.md:402-405, :739 |
| 22 | "`desk_read(job, part)` … its part's spec, the short results of what it depends on … a write from a stale attempt"; "a seat on a job with no client asking for a client's desk, refused; a seat on a client's job asking for the desk of the company's own job, refused without a grant". It needs the job's and part's ids, the job's company and client, and `part_dependencies`. | BUILD.md:412-421 |
| 23 | "each with its company, client, kind and source job"; "a job with no client recalling a client's entry, refused". Its source-job key goes onto `jobs`. | BUILD.md:423-430 |
| 24 | "`job_open` takes the source's own key; the job, its brief and its first parts are born together or not at all … A job whose seat lacks a tool its book names **is born and waits** on the named need with an alert; the check runs again at its move into working"; "A job for a client is born only on that client's signed deal"; "a replay of that birth is the same job"; "one master chosen at a job's birth …; the `external` giver". It needs a source-key column (on the job or elsewhere), a deal key, the giver, the owner, "what it waits on", and the move into working. | BUILD.md:432-449, :723 |
| 25 | "the screening part as the job's first part"; "a doubt stops and waits for him". It needs a screening kind and a job waiting on his ruling. | BUILD.md:451-455 |
| 26 | "the function that moves a part's output in at the part's end, from the part's current attempt only"; "a part waiting on the client's approval of the sample". It needs the part key and a part waiting on an approval record. | BUILD.md:459-465 |
| 27 | "asked only by a part's current attempt"; "the row hangs on its job, part and company" | BUILD.md:467-470; PLAN.md:449-450 |
| 28 | "a second mail on that deal goes to the open job's desk" | BUILD.md:100-101 |
| 29 | `conversations`: "the job when there is one"; "turn → run → a job whose brief holds his sentence verbatim" | PLAN.md:847; BUILD.md:488 |
| 30 | "the checks its class fixes as parts, its first parts"; "a job pinned to the book's version it started on"; "the check tool's mark as a column over rows that stand" | BUILD.md:490-495, :724 |
| 31 | "the plan, three designs, his choice, the merge, the check by another seat, his release, the delivery recorded once, the close" | BUILD.md:497-499 |
| 33 | "claims, starts the part's seat …; One due time: it wakes its owner once and advances nothing"; "a crash in the middle of a part — back in ready" | BUILD.md:512-519 |
| 34 | "an open run on it shown as stranded work" | BUILD.md:523-524 |
| 35 | "What his principal reads of jobs, parts, runs, artifacts, alerts and liveness"; the topics, "how many a screen may hold open" | BUILD.md:528-530; piece-19/SPEC.md:568-569 |
| 37 | "the master's choice of brain and effort per part with its reason" | BUILD.md:542-543 |
| 39 | "a part's result, new parts with their specs, inputs and reasons … a job's birth on his behalf"; "a call naming another run, another job, another client" | BUILD.md:559-563 |
| 40 | "the checks its class fixes exist as parts. A failed check returns the part to its owner with its notes. The author of a part never approves it. A handover …" | BUILD.md:565-572 |
| 41 | the delivery recorded once | BUILD.md:574-580 |
| Stage 2 | the line key; capacity per lane; "Stopping and restarting one job…"; "a suspended seat's open parts returning to the queue" | PLAN.md:308; :377; :398-399; :1767 |
| Stage 2 and 3 | projects "gather jobs and lines"; budgets "holding → company → project → job"; revenue rows carry "the job"; expense rows "company, job or line"; N.10 "the signed deal and its version → the job → the invoice"; N.6 "one priced card per job" | PLAN.md:138-139, :593, :577, :586, :979, :912 |
| §13 | "the scope of work with no client \| §2 C \| stage 1 (pieces 20, 22, 23, 24)"; "a job's key to its line \| stage 2" | PLAN.md:1789-1790 |
| Wishes §4 | "see why every task exists, who does it and with which model. He can change … priorities"; per agent "sub-agents, errors, retries, waits and completion"; "go down to a single task"; "stop and restart any workflow without code"; "global pause, maintenance and emergency controls"; area 7 "Tasks" | /home/dxb/DxB Global OS/ceo/00-CEO-WISHES.md:45, :56, :61, :62, :53, :78 |

## §3 Conflicts and gaps

### Conflicts (two sources disagree on the same thing)

- **C1. Which parts must carry a reason.** PLAN.md:1235 says "parts, each with its caller's recorded reason". BUILD.md:678 says "the caller's reason asked of work parts only", and BUILD.md:391 says "A *work* part its owner opens **for another seat**". Also, PLAN.md:1029 cites "(§2 D)" for the caller's reason, but §2 D (PLAN.md:294-349) has no reason in it.
- **C2. The law's wording.** PLAN.md:347 says "a mandatory part **or check** is open or failed"; BUILD.md:390 says "a mandatory part is open or failed". PLAN.md:349's "a removed dependency never counts as met" is missing from BUILD.
- **C3. "Delivered" happens once by the status chain, but deliveries happen many times.** PLAN.md:298 runs "… → delivered → closed". PLAN.md:963 says "every delivery to a client, the built sample and each revision included", and BUILD.md:465 has "a part waiting on the client's approval of the sample" (a delivery before the final one).
- **C4. Born waiting vs born received.** BUILD.md:436 says "**is born and waits** on the named need"; the status chain opens at `received` (PLAN.md:298).
- **C5. Value tier and due date in two places.** Both are on the job (PLAN.md:297) and on the brief, a desk entry (PLAN.md:331-332; BUILD.md:434-435). The time also has a third name: "due date" (:297) beside "due time: `wake_at` … `not_after`" (:861).
- **C6. The part's spec lives on the desk, which comes after piece 20.** "each part's spec" is a desk entry (PLAN.md:332), and the desk is piece 22. Yet piece 20's part "carries … the inputs its spec names" (BUILD.md:392). PLAN.md:1161 also asks for "the versions of the inputs", and the artifacts those versions belong to are piece 26's.
- **C7. The pg-boss report cites older line numbers.** It cites "PLAN 315-316, 341-342" for dependencies (REPORT.md:51); in today's PLAN those are :321-323 and :346-349. The sentences are unchanged.

### Gaps (nothing in the sources decides these)

- **G1.** The set of part statuses, and every allowed part move except those in 1.5.
- **G2.** From which statuses a job may go to `cancelled` or `failed`, and who does it. Cancel is stage 2's (BUILD.md:46).
- **G3.** Who moves a job received → routed, and whether the screening part runs while the job is `received` or `routed`.
- **G4.** What makes a part "mandatory".
- **G5.** What "the job's class" is: a column, or something read from the type, value tier, pattern, door and client (PLAN.md:316-317)? And what "the rule that made it" points at, when the rule table is "Not in stage 1" (BUILD.md:44).
- **G6.** Which kind the three designs and the merge are (AS A3, BUILD.md:709).
- **G7.** Is "another seat" another seat role, or another agent?
- **G8.** "Its owner": is that the part's owner or the job's (BUILD.md:391; PLAN.md:385 "returns the part to its owner")?
- **G9.** How a status column tells "the door's write" from "any other write" when every door runs as the owner (piece-19/SPEC.md:53-55), and how the first status is set at insert.
- **G10.** Which object refuses a missing reason when piece 20 has no birth door: a check constraint, or a door?
- **G11.** Which login, if any, gets EXECUTE on the two transition doors at piece 20, and as which principal the move is made. Piece 19 granted nothing.
- **G12.** At piece 20 `part_transition` can check no current attempt, since runs are piece 21's. Does piece 21 change the door (BUILD.md:88)?
- **G13.** Does the job's move into working call the needs check, given piece 24 comes after piece 20?
- **G14.** Does a part carry the company, the client, or both ("every row hanging from a job carries the same company", PLAN.md:141)? How is "an absent client matches nothing" held under MATCH SIMPLE (piece-17/SPEC.md:402-403)?
- **G15.** Must a dependency stay inside one job? Can one be added after birth (pg-boss refused that: REPORT.md:51)? Can one be removed ("a removed dependency", PLAN.md:349)?
- **G16.** Lane: what values, and where they live (text, a vocabulary, or a row)? Do "attempts and their cap" belong to piece 20 or piece 21?
- **G17.** Do `jobs` and `parts` get `fn_fixed`? Which columns: company, client, type, book ("fixed for its life", PLAN.md:297)? If they do, every key onto them is RESTRICT.
- **G18.** Is the key onto `clients` RESTRICT? `clients` carries no `fn_fixed` (piece-19/SPEC.md:79-89), yet the event's client key becomes RESTRICT.
- **G19.** Is a job's event also said on the company topic (piece-19/SPEC.md:531-532)? Does the writer take company and client from the job (piece-19/SPEC.md:555-556)?
- **G20.** The first event words, and each word's fixed payload names. No source names a word.
- **G21.** The SQLSTATE and the message of a refused move. PLAN.md:486 asks only that it "names its rule".
- **G22.** "The door it came through": what values? PLAN.md:1146-1148 names four doors; PLAN.md:311 lists producers; PLAN.md:302-303 lists inside doors.
- **G23.** "What it waits on": a word, or a key? Sources name a choice, a need, his ruling, an approval and the client's approval.
- **G24.** In BUILD.md:400, what is "a client's row as its input" at piece 20?

### One word, several spellings or meanings

- "status" (PLAN.md:298; BUILD.md:389) vs "state" (PLAN.md:353).
- "open" for a part (PLAN.md:347) and for a job (BUILD.md:101 "the open job's desk") vs the statuses.
- "done" vs "closed".
- `blocked` in backticks (PLAN.md:388) vs plain (:348).
- "waiting" (a job status) vs "waits on" (a column) vs "waiting" (a part).
- "class" means three things: the job's class (PLAN.md:1164), the request's class gated/autonomous/notify (PLAN.md:453-457), and the writer class F-h.
- "owner", "master", "giver", "caller", "author" are all used for people acting on a job or part.
- "reason": the caller's reason (PLAN.md:1158) vs the model choice's reason (PLAN.md:1181).
- "door": a function vs "the door it came through" (PLAN.md:296).
- "routed" appears only at PLAN.md:298.

## §4 The words

- **Job statuses.** `received`, `routed`, `working`, `waiting`, `delivered`, `closed`, `cancelled`, `failed` (PLAN.md:298). Also "the open job" (BUILD.md:101).
- **Part states used in prose.** ready (PLAN.md:387), `blocked` (:388), open (:347), failed (:347), done (:481), waits (:280, :966; BUILD.md:465), stranded (BUILD.md:523, which is the liveness reader's), stale (BUILD.md:463, of a check).
- **Part kinds.** plan, work, check, walk (PLAN.md:321); screening (PLAN.md:315); a merge part (PLAN.md:1236); "a second plan and its judge" (BUILD.md:393); "the studio's hands", Hermes (PLAN.md:321-322).
- **Class and value words.** "a simple job runs its pattern; a normal one gets a plan; a valuable one two plans" (PLAN.md:317-318); *normal* (BUILD.md:47); "valuable work — a deal of 1,000 $ or more, his word, or risk" (PLAN.md:1175-1176); "client-bound work of unknown class" (PLAN.md:320).
- **Event words.** None. "No source names a word" (piece-19/SPEC.md:150), and `/home/dxb/DxB Global OS/db/reference/event_types.json` is `[]`. The form is `family.what` (piece-19/SPEC.md:149-150). Events described in prose only: "blocked with an event" (PLAN.md:348), "closed with its event" (:955), "assigning and muting one leave events" (:1041). The send's own event is `look` (piece-19/SPEC.md:219).
- **Agent statuses that touch parts.** `active`, `suspended`, `archived` (piece-18/SPEC.md:74-76). "the agent is active" is a door check (PLAN.md:267).

## pg-boss report: what binds piece 20 and what does not

The report's verdict: the plan's own engine stays (REPORT.md:7-19).

1. **His stop's lock.** "His stop read as a row `FOR SHARE` starves … A fair advisory lock landed in 5 ms" (REPORT.md:91-92). Binds pieces 21 and 33, and stage 2's stop; his stop is "Not in stage 1" (BUILD.md:46). It binds no table or door of piece 20.
2. **The lane lock.** "Capacity that limits starting needs a per-lane lock" (REPORT.md:93-94). Binds the claim (piece 21) and stage 2's capacity. The trial's lock was `pg_advisory_xact_lock(hashtext('lane:seats'))` (`/home/dxb/DxB Global OS/work/jobs/20261214-pgboss-tezgah/bench/t07-capacity.ts:52`). That needs no lane table, so piece 20's lane column is not constrained by it (my reading).
3. **Renew before sweep.** (REPORT.md:95). Binds pieces 21 and 33 only.
4. **One lock order.** "Two doors that lock two rows need one lock order" (REPORT.md:96). This **binds piece 20's two doors**, by my reading: `job_transition` reads the parts, and `part_transition` can block dependents or touch the job. Note the trial's "job row before part row" (`/home/dxb/DxB Global OS/work/jobs/20261214-pgboss-tezgah/bench/lib.ts:99`) means pg-boss's own job row, not the holding's job. The rule carries over; the order itself is undecided.

Also from the report:
- Demand 15, "State change + event in one transaction" (REPORT.md:53), and demand 14, a failed dependency gives blocked plus an event (:51), restate PLAN rules that bind piece 20.
- Demand 16, "waiting state" (:54, :80), binds a status.
- Demand 13, `not_after` (:50), binds piece 33.

## The chain's rules a door-and-vocabulary piece must obey (the-chain.md)

- **Function files.** A function file is one function per file, of the form `create or replace function os.<name>(`. Only `revoke`/`grant`/`comment` follow it. `security definer set search_path = pg_catalog, pg_temp`; no SQL built from an argument; settings fixed by name (:141-179).
- **Signature change.** "A function removed, or changed in its argument types … is a schema file that says `drop function if exists`" (:103-104). This applies to `os.fn_event`.
- **Triggers and guards.** A trigger's function is made in the same schema file in its first form; a guard's first form is its whole form; a trigger is named in small letters and switched `enable always` (:100-102, :123-131).
- **Keys onto guarded tables** are ON DELETE RESTRICT (:138-139).
- **Vocabularies.** The table carries a comment beginning `vocabulary`; a reference onto it is NO ACTION or RESTRICT; "no schema file relies on a row the reference pass gives, and none seeds a row that names one"; "A word a kept row names cannot leave" (:106-107, :187-192).
- **Fixture chains.** They own the names `parts` and the others; `dropTheRealChainsDoors` drops `os.fn_look` and `os.fn_event`. A door that a schema object rests on is carried as `REAL_FUNCTION_FILES` instead (:343-356). That matters if the status guard is a trigger.
- **Every change** moves the auditor's lists and planted rows, `REAL_SCHEMA_FILES`, the counts, and the rows proof in `principals/` (:333-356).
- **Still open** (§9 row 1): "a file that writes into a table whose row security is forced lifts the force and puts it back in the same file" (:401).

## §5 What I read

- **Read whole.**
  - stage-1/BUILD.md (744 lines)
  - PLAN.md (1–1856, every section)
  - `/home/dxb/DxB Global OS/work/jobs/20261214-pgboss-tezgah/REPORT.md`
- **Read in part.**
  - piece-19/SPEC.md: :1-246 and :481-691, i.e. §1, §2 all decisions, §7–§11. Not §3–§6.
  - piece-18/SPEC.md: :12-191 and :386-628, i.e. §1, §2, §7–§11.
  - piece-17/SPEC.md: :1-209 and :323-490, i.e. §1–§3, §7–§11.
  - `/home/dxb/DxB Global OS/ceo/00-CEO-WISHES.md`: :35-94 (§3, §4). §7–§10, which also speak of masters and tasks, were not read (outside the brief).
  - `/home/dxb/DxB Global OS/foundation/contracts/the-chain.md`: :80-232 and :329-415 (§3, §4, §8, §9).
- **Only searched.**
  - stage-1/ASTRA.md (the A3 row, :32)
  - the three probe cases: `/home/dxb/DxB Global OS/foundation/tests/workers/cases/what-a-job-will-point-at.ts`, `what-a-part-will-point-at.ts`, `/home/dxb/DxB Global OS/foundation/tests/shape/cases/what-later-tables-will-point-at.ts`
  - the pg-boss bench files `lib.ts` and `t07-capacity.ts`
  - `/home/dxb/DxB Global OS/foundation/tests/tells/` (for event words)
  - `/home/dxb/DxB Global OS/db/reference/event_types.json`, and listings of `/home/dxb/DxB Global OS/db/`
- **Not checked.** I ran nothing on the bench. Nothing about how the current schema files actually stand was measured; I take that to be R2's brief. I changed no file anywhere.
