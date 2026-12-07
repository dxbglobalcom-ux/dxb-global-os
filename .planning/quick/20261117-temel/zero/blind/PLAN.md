# B85 — the foundation: the design, and the build from zero

The foundation's plan as rewritten on 2026-12-07 for a build from zero, on his order (ledger
`built-from-zero-nothing-of-the-earlier-build-2026-11-30`; the boundary stands in the core, §2). It replaces the plan
of 2026-11-22, which drew the same target as a new system set beside an earlier one. The target — §1 to §4 — is that
plan's, as he approved it and as its blind audits and the rival synthesis shaped it; what changed is everything that
leaned on the earlier build: nothing is carried, read as a contract, repaired or moved. The blind audits of this
rewrite lie in `zero/`. What is not measured is marked UNVERIFIED and listed in §8. A sentence marked
**[lead, 2026-12-07]** is this rewrite's own addition, listed for his yes in §10.

## 0. What this is, in one paragraph

The holding's operating system is written from zero. There is no earlier code, schema, test or data to read, to carry
or to move, and none is looked for: every contract comes from what he wants of the holding
(`HOLDING-OS-MASTER-PLAN/00-CEO-WISHES.md`, his directives, the ledger of his decisions), from this design, and from
what the build itself measures. Three roots hold nearly every table and every writer, and the design is drawn from
them whole: **the holding has a shape in the data** — every business row knows its company and, where there is one,
its client; **everyone who acts is somebody** — one principal per actor, known to the database and allowed at the
door it passes; **the unit of work is the job** — with its owner, its client, its company, its desk and its money. On
these: one door for each kind of act, an engine that wakes on events and keeps no truth in memory, state changes
written together with their events, and contexts kept small by structure.

**What stands today** (stage 0, pieces 1–10; `stage-0/BUILD.md` keeps each piece's record): the foundation's own
bench — a disposable local platform stack with the real sign-in and broadcast; the test lock; the chain's runner with
its schema, functions and reference passes; the five roles and the schema `os`; the snapshot, the rows text, the
outside text and the separation text with their proofs (a clean install, upgraded equals clean, rows kept, nothing
changed outside); `os.liveness` and its beat door; the broadcast's door on a private `os:` topic; the clock in
`os_clock`. Seven schema files and two door functions; ten locks green. Nothing of it is for his eye: the first
living screen is stage 1's.

## 1. The eight decisions everything hangs on

1. **One schema chain, by subject, in a schema of its own.** A baseline written from the target plus versioned
   forward changes, in the schema `os` (the clock's in `os_clock`) inside the one database of each instance — the
   real sign-in and broadcast are present on the bench, and the application's tables stay out of `public` with its
   default grants. The construction runs on the foundation's own bench. The company's instance does not exist until
   the key turn and is then made by the same chain from nothing (stage 5); nothing is moved into it.
2. **Every business row knows its company and, where there is one, its client — and the database keeps them
   consistent.** The holding itself is the root company. Staff, cupboards, the library and the settings are the
   holding's, shared.
3. **Every act is done by a principal the database knows, and is allowed at the door it passes.** One `principals`
   table; the CEO is one row bound to one sign-in; each resident service has its own login; an agent acts only through
   the run the engine opened for it.
4. **The unit of work is the job with its desk.** One `jobs` table, its `parts`, its desk, its versioned artifacts,
   its `runs`. There is no second grouping of work beside it: a line's run, a pattern's run, a studio render and
   Hermes's task are jobs and parts.
5. **State changes pass one door, and the door writes the event** in the same transaction.
6. **One door for each kind of act:** the model door, the outward request door, the tool door, memory's door, the
   prompt assembler.
7. **The machine is code and wakes on events; a model runs only when there is work.** Idle costs no token. A restart
   loses nothing, and a worker that comes back late can change nothing.
8. **A session is disposable; the desk is not — and the desk is written whole and read in slices.** Context stays
   small by structure.

## 2. The target, part by part

### A. The database and its change discipline

- **Chain.** `db/schema/` — the baseline by subject, then forward-only versioned changes; each file and its ledger
  row in one transaction; an applied file is never edited (its hash is in the ledger, and a changed hash stops the
  run). `db/functions/` — one file per door function, so a body has one place; they are re-applied in a fixed order
  after the schema files, and a changed signature is a versioned change, not a silent replace.
- **Reference data is two kinds.** Vocabularies the code owns — event types, the handler registry, tool tags, role
  ceilings: the file is the truth and is re-applied. His policy — approval rules, routing rules, the job-type menu,
  setting values, budgets: the file seeds it once and from then on the database is the truth, changed only through
  his doors; a new default reaches a live database as a versioned change that says what it changes.
- **Logins.** The chain creates the service roles without passwords; an install step outside the repository sets
  them from the secret store.
- **It rebuilds and it upgrades.** One command builds an empty database to the full schema; a test rebuilds from
  nothing and compares with the committed snapshot; a second proves a failed file leaves nothing behind; a third
  upgrades a populated database from one version to the next.
- **Conventions:** uuid keys for entities, identity bigint for logs, numeric money, timestamptz, CHECKed text
  vocabularies, validated FKs with NO ACTION by default. An index goes under a FK where a query or a delete path needs
  it (measured, not by rule). No cascade out of a log or a dedupe record. A jsonb column that carries a contract gets a
  shape check or becomes columns.
- **Append-only is enforced for everyone**, the owner included, TRUNCATE too. Nothing deletes history: "remove from
  my list" hides a row from his list and leaves the record; retention is not built now, and when a log needs it a
  whole period moves to the archive by a versioned change. The one exception is a conversation he orders deleted
  (C52): the conversation, its turns and its share of the day summary are removed, the deletion itself is one audit
  line with its count, and the job with its brief, approvals and money rows stay
  <!-- CEO-OK: board-reordered-on-the-foundation-six-decisions-his-yes-2026-11-22 -->. Tests do not sweep rows: each
  creates a company of its own and asserts inside it.
- **Roles** are created by the chain: an owner role with no login; one login per resident service with EXECUTE on its
  doors only; the dashboard as `authenticated`; the read role. No role with RLS bypass serves at runtime. Set-up acts
  of the owner and the behaviour of service roles are tested apart. *Adapted by what stage 0 measured (piece 10):*
  the clock's library speaks its own SQL to its own tables, so the engine's login holds eighteen narrow rights in
  `os_clock` and nowhere else; in `os` the rule stands whole, and a library upgrade is never a login's.
- **Sign-up is closed on every instance the chain serves** **[lead, 2026-12-07]**. Stage 0 found it open on the bench
  (piece 9): whoever holds the public key and reaches the API would be a signed-in client. One human signs in — he;
  a read policy admits his principal, not "every signed-in client". Stage 1's identity piece closes it and turns the
  case that today holds it as OPEN.
- **Construction and company are separate instances** (wishes §14). The bench's guard refuses every database the
  bench did not make; nothing of the construction — no test, no test row, no stale item — ever connects to the
  company's instance.

### B. The holding's shape

`companies` (the holding as root; beneath it each unit that has its own clients, channels and money — a legal
company or a brand, flagged which; currency, jurisdiction), `clients` (a company's) with their `contacts` (a
client's people, and which of them may speak for it — N.5), `channels` (a company's shop front or account on a
platform — its own site, a marketplace, TikTok, Instagram, a mailbox; each row says its platform, the country it is
opened and run in, whose account it is and who pays — N.6), `projects` (a company's; they gather jobs and lines
under a budget and an objective), the deal's chain (N.10), then the shared org: `departments` (a cupboard of specialists, checklists, examples
and lessons — no head on a job's path), `agents`, the library, tools, settings. The shared org is the holding's and its slugs are unique in the holding; what a company owns —
clients, channels, projects — is unique inside that company. A job's client must belong to the job's company, and every row hanging from a job carries the same
company — by composite keys, so the database refuses a mismatch. One truth each for a tool (one row that pins and library entries point at) and an agent's status. An agent's home
department and an additional assignment in another department are two facts with different meaning and both stay, with
start and the decision they came from.

**His examples, walked through the rows.** The clothing company is a company; each place it sells is one of its
channels; watching and running a channel is a line with a standing owner, whose runs are jobs; a sale books revenue
on the company, the channel's account and the order. The phone-accessory brand is a company row flagged as a brand,
with its own site as a channel. Outlet Euro is a company row flagged as a brand; each of its accounts — one per country and platform, each with its own e-mail — is a channel, and a shop's buyer is a customer on an order in the office's own records (M), not a client with a deal. The web studio, the media studio and the advertising agency are cupboards of staff
(departments) and job types on the menu; the clients they serve and the money they earn belong to the company that
sells — the holding itself today, a company of its own the day he founds one, by one row. A mail to the holding is
an inbound message on a mailbox channel, sorted by Reception to the account's owner, to sales or to Hamza; the job
opens at the signed deal. The client site with three designs is one job with four artifact versions (D).

Per-company row policies for a second human are not built now — there is one human; the columns that make them
possible are there. What is built now is the boundary a seat meets (C).

### C. Who acts, and what a seat may do

- `principals`: kind (human, service, agent, external), the sign-in, database login or agent it stands for,
  one row flagged as the CEO. Every actor column references it; `on_behalf_of` with the source message where an agent
  acts on the CEO's word; the run where a run acted. Work no model does — the clock, mail intake, code jobs — acts as
  its service's principal.
- `fn_actor()` answers the caller's principal; an unknown sign-in is nobody. No code path may set claims to become
  someone.
- **Every door checks authority, not only identity:** the run is the part's current attempt (F), the agent is
  active, its seat on that job allows the act, and what it reaches — a desk, a file, a library item, a memory entry,
  an event — lies inside that job's company and client or is shared by grant. The role ceilings are reference data.
- An agent holds no database login and no credentials. The tool door runs inside the seat runner's own process, bound
  to the run in code the model cannot reach (the session runtime's in-process tool server; documented, tried at
  stage 0 — piece 12). No tool lets a seat close a part that waits on an approval, create a department or name another actor.
- Every child process — a seat's session, the auditor's command-line run — starts from an allow-list of named
  variables: no database URL, no outward key.
- **[0b · B41] A seat's own shell and file tools run inside a sandbox set per seat role:** its part's working folder
  writable, the repository and the construction's home write-denied, secrets read-denied, no route to either
  database. A seat role without the sandbox is given no shell and no file tool. An artifact is a file: without this
  wall a shell reaches it past every door check above. Built at stage 1, before the trial of a seat asking for
  another client's desk; stage 0's piece 12 reports what the bare seat can reach.

### D. The work model

- `jobs`: company, client, job type (the menu, with "unclear"), the door it came through, the giver, the owner, the
  value tier, the pattern and book versions it started on (fixed for its life), due date, status
  (`received → routed → working ⇄ waiting → delivered → closed`, or `cancelled`, `failed`) and what it waits on.
- **One birth door for every producer** — Hamza, Reception, the clock and a line, the revenue engine: `job_open`
  takes the source's own key, so the same mail or the same discovery never opens two jobs, and the job, its brief and
  its first parts are born together or not at all. **[0b · B64]** `job_open` runs the halal screen on the brief
  before anything is born; a hit refuses the birth and records the refusal with its source and key.
- **What a job starts with is decided from separate inputs** — its type, its value tier, whether a registered pattern
  exists, the door it came through, whether it goes to a client — as the rules of work say (§4): a simple job runs its pattern; a
  normal one gets a plan; a valuable one two plans and a blind audit, and plans only its difference when its type is
  known; a registered client's mail reaches the account's owner and a job opens at the signed deal; a routine client
  message, a new site and client-bound work of unknown class get different checks.
- `parts`: one table for what a seat does (plan, work, check, walk), what the studio's hands do and what Hermes does;
  lane, seat role, the named agent when the call sheet names one, attempts and their cap. `part_dependencies` is the
  only place a dependency lives.
- `artifacts`: what a job produces, versioned, with hash and path. A check, the CEO's choice, an approval and a
  delivery each name the artifact version they are about; a changed version is checked again. (Three designs, his pick,
  the merged version, the one delivered: four traceable rows.)
- **His verdict** is a record on an artifact version: his words verbatim, the date, and a level only his word
  sets. A version he has not looked at carries none.
- **The desk**: `desk_entries`, append-only — the brief (the giver's words verbatim, the "done" criteria, the value
  tier, the expected output and its success measure, the budget estimate, the due date), the plan, each decision, each part's spec and result, check notes, handovers, open items. It is written
  whole and read in slices (§3): `desk_read(job, part)` — code, not a model — assembles what a seat needs and is
  allowed, inside a budget.
- `runs` and `run_attempts` (G); `tool_calls` with outcome and duration.
- `job_types`, `job_patterns` (versioned), `inbound_messages`, one conversation store for chat and voice.
- `lines`: the line card — recurring work with its standing owner, schedule or event, budget, target and autonomy
  step; every change a new version, audited, undoable; its owner may change its definition inside the limits he
  drew. A line's run is a job. One engine runs jobs, patterns and lines; there is no second runner.
- **The law.** `part_transition` and `job_transition` hold the allowed moves; a status column refuses any other
  write. A job cannot be delivered or closed while a mandatory part or check is open or failed, or while it waits on a
  choice. A part whose dependency failed is blocked with an event — it does not wait for ever, and a removed
  dependency never counts as met.

### E. What the system tells

- `events`: one row per state change — time, company, job, part, run, actor, a type from the closed catalogue, a
  small payload without content — written by the door that changes the state.
- **The state rows are the truth; the trail is the record and the wake.** Nothing derives state by tailing events:
  the engine is woken and reads the state; a live surface gets a notification that means "look" and, after a
  disconnect, reads the current state again. No replay and no cursor for a live surface; reading a closed
  period's trail in order is a report over finished rows (N.2). If a consumer ever has to
  follow the trail itself, it reads in commit-safe order; that is not built now.
- The engine's own state is rows: open runs, each seat idle or working and on what, when the engine last looked and
  when it wakes next.

### F. The engine (the resident runtime)

- **Three resident processes:** the engine (claims parts, runs seats, the clock), the outbox executor (alone with
  the outward credentials) and the intake (alone with the credentials that read the outside — N.5). The voice daemon stays its own. Each starts after the database and restarts by itself.
- **Wake.** The engine LISTENs; a sweep once a minute covers a lost notification — one query, no model.
- **Ownership protocol.** The first claim is atomic. Every claim creates a new attempt (its run); renewing the
  lease, writing to the desk, using a tool, requesting an outward act and finishing are accepted only from the part's
  current attempt. A worker that returns after its lease passed to a successor is refused everywhere; after a handover
  only the successor can act. Cancelling reaches work in flight the same way. At its start the engine ends the seat
  processes a dead engine left behind, so no part has two sessions.
- **Capacity is per lane, and it limits starting, never running.** Seats: the subscriptions' windows. How a
  resident engine reads them without a session is not measured (§8); an unknown or stale read admits one seat at a
  time and raises an alert — never zero, never all. The studio's hands: the card's real availability, read at the
  claim. Machine work: a number in the settings. Nothing cuts a running job for its turns, tokens or cost; stop and
  cancel are control requests.
  A watcher, in code, wakes and cuts nothing: a seat that spends while its desk and artifacts stand still wakes its
  master; a master that stands still wakes Hamza; he is told only when neither settles it.
- **A seat runs in its own process.** The runner assembles the context (§3), opens the session through the model
  door, and reports through `part_transition`. Checks are parts. A failed check returns the part to its owner
  with its notes on the desk.
- **Crashes and silence.** An expired lease returns the part to ready with its attempt counted; at the cap it is
  `blocked` with an alert. An unreadable switch, an unavailable panel or a failed escalation refuses and alerts.
- **The clock.** pg-boss runs system routines only. A routine is handed the period it runs for, records it, and
  catches up each missed period once — never the same day three times.
- **His stop** **[lead, 2026-12-07]** — wishes §4: "global pause, maintenance and emergency controls are always at
  hand". One row that only his door sets, read by the engine before every claim and by the executor before every
  act: **pause** — no new part starts, what runs finishes; **maintenance** — pause, and every surface says so;
  **emergency stop** — no claim, no outward act, and every running seat receives the same stop request a job's stop
  sends; what was in flight is on the desk and continues when he lifts it. Stopping and restarting one job, one line
  or one pattern are the same control requests, without code.

### G. The model door

Every carrier of a model passes it: the session runtime, the key-holding proxy, embeddings, the auditor's
command-line run. A run is opened before any call — no run row, no call. One router (rules in the database; the
master's choice of brain and effort per part with its reason; the per-employee floor). Each provider attempt is its
own `run_attempts` row with its model, outcome, tokens and cost, so a failed primary's spend and the reason for the
switch are never lost; a model with no price is "cost unknown", never 0 (wishes §10). `is_error` is a failure. The
backup pair is written by role, never a weaker model; both down, a checker's fall-back and Hermes waiting are three
distinct outcomes. The holding works with two model companies, Anthropic and OpenAI (wishes §10): a seat on a
subscription runs through the session runtime, and whatever needs a provider key runs through one proxy that alone
holds the keys and listens on the loopback only — installed new with the door, the tool and its version read from
the stack file at install. A ruler in the battery fails when a model is called anywhere else.

**[0b · B08] One model register.** The router chooses only from it — his policy reference data (§2 A): each model's
status (testing, active, banned, retired) and its tier floor. Routing rules, the per-employee choice and every
attempt name a register row; the model door refuses a model that is not active. The register arrives at stage 1;
the door that adds a model, with B08.

**The model room** (wishes §10) is this register and the seats' assignments read together. When a new model arrives,
one proposal covers every seat — today's model, the proposed one and why, measured on the holding's own test set; big
seats move on his word, mechanical seats by themselves with one line to him; every assignment carries its date, who
decided and why. His own choice for an employee is never overwritten (N.11).

### H. The outward path (the approval gate)

- **The decision and the enqueue are one transaction;** the guard is forward-only with one decision; the act is
  checked again at execution.
- **What he approved is what runs.** Once a row leaves draft every column but the decision fields is frozen; a
  decision requires the deciding principal; an approved row cannot be removed; the row hangs on its job, part and
  company.
- **The request has an identity of its own.** `action_requests`: one row per act a run asks for, with a
  key that is stable across retries and the hash of what is to be done — recipient, amount, content, artifact
  version. The rule table classifies it at that door, in the database; an agent cannot name its class; locked rules
  are evaluated first and cannot be shadowed. Gated: an approval is born for *that* request and *that* hash — a
  second identical request joins the first, and a change after approval voids it. Autonomous and notify: the request
  goes to the outbox on the classifier's decision, recorded. The outbox row hangs on the request; the approval is
  required exactly when the class is gated.
- **One classifier, three ways an act is carried out:** (1) the outbox executor, for acts with a handler — a mail, a
  publication, a delivery; (2) a seat's own step in the world — a browser, Hermes on its registered path — asked
  before each step that acts, with reading, a routine reply, a contract step and a payment step told apart.
  How a click is recognised as a payment or a contract step, and where a browser seat's session credentials live, is
  not designed here: that mechanism is built with Hermes and B41; the foundation gives it the classifier, the
  request record and the stop (§8);
  (3) the CEO himself — at a payment step the work stops and he pays. An offer or a contract inside the price policy
  and the standard contract he approved once runs autonomous and logged, and everything outside them is his (wishes
  §9). Routine outward communication is not gated and money in is not gated; money out, a contract outside the
  policy, ad spend, an identity step and the subjects he marks are (the core, §2).
- **The decision door** accepts the CEO's principal. A delivery release he gives through Hamza is accepted as Hamza's
  act on his behalf, bound to that request and to the verified message from his own channel; nothing else is relayed.
  His word against a rule is one logged override, a row on that one request with the warning he was given (wishes §4); the
  rule stays.
- **The approval card** (wishes §9) carries the requester, the purpose, the risk, the cost, the alternatives, the
  reasoning and the deadline, in plain words about the real work. From it he approves, rejects, approves with
  changes, delegates, asks for information, has it analysed again by a stronger model, or changes the rule — each a
  recorded act at the decision door. For money, a contract or identity his approval is given on the card, never by
  voice.
- **The executor** claims in order, marks the row executing and commits, runs the handler outside the lock with the
  request's key handed to the provider, records the result; bounded retry then an alert; no handler fails at once;
  an act cut mid-way where the provider gives no idempotency is parked for review, never repeated by itself. One
  handler registry; the executor refuses to start when its handlers and the registry differ.
- The quality gate and the halal screen are steps of the seat runner that no flag skips; a failed read refuses.
- **The halal screen — the mechanism** **[lead, 2026-12-07]**; the boundaries are his alone (wishes §12, the core
  §2) and this design neither widens nor narrows them. His categories are policy data that only his door changes. A
  subject that falls clearly inside one is refused where it enters — the birth door, an artifact before delivery, a
  studio-hands argument — with a record, and does not reach him. A doubt stops the act and comes to him as a ruling
  request; his ruling is stored and applied from then on. No model gives a ruling: a screening seat may place a
  subject in one of his categories or raise the doubt, and nothing else. The protection's own term lists live where
  no surface of his shows them. The screen is not switchable. How well it catches is measured before a live job
  rests on it (§8).
- **[0b · B15] Each agent carries an autonomy level** that only his door sets, audited; the classifier reads the
  acting agent's level after the locked rules — a level may relax a class that is not locked, never a locked one.
  Stage 2.
- **[0b · B43] The halal screen's reach** — his yes of 2026-11-22
  <!-- CEO-OK: first-cut-deleted-and-halal-screen-reach-his-yes-2026-11-22 -->: the halal screen runs
  also as a mandatory check on every artifact version before it is delivered or published, and on the arguments of
  every studio-hands part (a prompt, a picked asset, a cut). The runner screens a seat's steps; a render the
  hands make from a prompt passes no seat.

### I. Context, prompt assembly and memory's door

- **One assembler**: what never changes first — identity card, the standing layer, the job book, the fixed tool set;
  then the desk read taken at the start; then conversation, appended only; last what changes per turn — recalled
  memory, new desk entries, the open-items list. No clock in the standing layer.
- **The standing layer is one shared text** **[lead, 2026-12-07]** — the constitutional discipline and the Islamic
  conduct every agent inherits, Hamza included, with the holding's mission and vision (wishes §0, §7, §12). It
  reaches every seat on every model word for word from one source, and a gate fails a run whose context lacks it.
  The text is written from his wishes and directives and shown to him before the first live seat reads it
  (stage 1).
- **Memory's write door**: one door; a fixed table says which kind of thing goes to which store; what came from the
  web, a mail or a video is quarantined until checked; secrets and personal data are redacted at the door; the row
  is the truth and the note file is produced from it, again after a crash; a recall names its kind, and the time and
  cost of what remains on the hot path — the query's embedding — are measured; every entry carries company and
  client, and the recall applies the boundary of C. His personal requests never enter company memory (wishes §11).
  The stores behind the door are the V2 memory's (B87).
- The desk is not memory. At a job's close, lessons are proposed into the book's notes or into memory.

### J. Money records

- **The revenue door:** a request key, so a replay never books twice; a manual entry without a document, by an
  authorised principal; a refund as a reasoned reverse entry.
- Revenue rows carry the company and — where there is one — the client, the job, the line and the channel the sale
  came through **[0b · B83]**, currency, gross, net and tax; uniqueness is on the provider's account and transaction
  inside the company, so two shops with the same order number never collide and a replay never books twice. A sale
  with no client and no job — a shop's order — hangs on its company, line, channel and the provider's transaction,
  and names the order in the office's own records (M).
- **One source for realised spend:** the attempt's cost row (amount and currency; NULL when unknown; subscription
  work as tokens and quota, not a made-up euro). The proxy's own total is a cross-check, not a second sum; an unread
  cross-check is unknown, never zero.
- **Money out that is not a model call** — ad spend, a payment, a marketplace fee: the executed outward act writes
  its expense row (company, job or line, channel, amount, currency, the provider's transaction, the request it came
  from). Realised net is revenue less model spend less these.
- **[0b · B43] Money out tied to no single request** — a membership, a subscription fee, a balance top-up: one
  expense row when it is paid, on the company and the office or line it serves, with no job. A call that draws on
  prepaid credit or a membership records usage on its attempt and books no second amount.
- **Corrections are reverse entries**, never edits. **Each amount stays in its own currency;** a holding total
  converts at a recorded rate for the period and is derived, never stored over the original.
- One `budgets` table: holding → company → project → job, and a line has its own; an employee may carry one.
  Departments have no budget — spend is tagged by department (wishes §9). The per-job cost line warns and never
  stops: past 30 % of the deal he is warned and work goes on (wishes §9). **[0b · B64]** A budget carries the warning
  thresholds he sets — none is fixed here; at 100 % no new non-critical job or part starts under it, nothing running
  is cut, he is told at once and his word stops it (his word of 2026-10-28; wishes §9). Which work is critical is
  his policy.
- **His headline numbers are derived, never stored:** realised net profit, monthly recurring revenue beside it, and
  the earnings per platform (wishes §2, §4) are read from these rows — revenue by channel, less model spend, less
  expense rows.

### K. The tests and the bench

- **Tests come from the contract.** A part's contract — its SPEC, drawn from this plan, his wishes and what the
  piece measured first — is written before its tests; the tests are written from it before the code, by a hand that
  will not write the code, named by subject, and run as the service logins. No test is drawn from an earlier build's
  test, function or behaviour, and none compares with one.
- **A writer cannot change the test that judges it.** The lead commits a piece's tests with their lock in a commit
  that holds nothing else; the lock tool runs the locked tests itself on a clean copy of the candidate, and fails
  the piece when a locked path, a helper, the configuration or the lockfile differs, or a locked case did not run
  and pass (stage 0, piece 2).
- **What is unmeasured is measured first;** a contract is not signed on a guess.
- **Every guard carries its reason.** A limit, a refusal or a monitor that is built says which failure it prevents
  and has a case that goes red without it; one with no such case is not built (B85's leg of 2026-11-18).
- **The bench is disposable by construction:** a clean install is a new instance, never a removal; a database not
  built on the bench from nothing is believed, as to its structure, only when the chain is green and the snapshot is
  equal (piece 6).

### L. The contracts

The spec files of the earlier build are gone and are not rebuilt **[lead, 2026-12-07]**. A part's contract is its
SPEC and its locked tests. When a part reaches its full contract, the lead folds its SPECs into one living text per
subject under `foundation/contracts/` — the chain and its discipline; identity and authority; the holding's shape;
the work model; events and liveness; the engine; the model door; the outward path; context and memory's door; money;
the joining contract — short and current only; the piece SPECs stay beside the build's record as its history. These
texts are what the holding's own later code work (B86) and Hamza read to know the system. The rules of work this
design rests on are stated here (§4) and in the wishes file; where an older record cites a rule by a removed file's
name or number, the rule as it is written here and in the wishes file is what binds.

### M. How an office joins the foundation — the joining contract

His requirement, in his words of 2026-11-22: "Bir temel bir sistem var. Ondan sonra ona eklenecek her program onunla
aynı harmonide çalışıyor … Bize genişleme böyle olur. Ama bize güzel bir operating sistem lazım en başta." The
picture was an analogy — no general application platform is built — and the requirement is real: **the holding's
operating system is one base, and whatever is added to it — an office, a line, a company — joins through the same
doors and works in harmony with the rest, without patching the base.** What is added is what the board holds: the web
studio (B84), the media studio and its platform hub (B43), the revenue lines (B83), the social-media team and the ad
factory (B28), the Trade Office (B88), and the rows after them.

**The harmony rule — what no office ever brings.** No queue and no timer of its own (N.4), no model call outside
the model door, no store of conversation or memory, no credential, no outward call outside the outward door, no
approval rule of its own, no money record outside §2 J, no liveness of its own (N.1), no screen outside B32's
shell. An office that needs one of these needs it *from the foundation*, and says so.
**[0b · B84]** A boxed third-party product an office runs (OpenSEO, Chatwoot, OpenProject) sits behind the tool door:
its own store holds only its craft data, its keys sit with the intake or the executor, its own spending is bounded
by a balance he tops up and booked under §2 J, and the report of additions names it.

**What an office adds, each through a door or the chain the foundation already has:**

1. **Its job types** — menu rows (a card in both locales), the owning seat role, the checks it adds, its
   patterns. The menu is his policy (§2 A): the office's file carries the first defaults only; from then on the
   database is the truth, and a new default reaches a live database as a versioned change that says what it changes
   and never overwrites a row he changed.
2. **Its book** — a row with path, version and hash (B64's content). A job pins the version it started on (§2 D); a
   version stays readable while a job pinned to it is open.
3. **Its seat roles and tools** — inside the foundation's maximum for an agent (§2 C); tools as rows at the tool door.
4. **Its own records** — tables under its own subject in the foundation's chain, company and client carried by the
   composite key (§2 B), written only through door functions under §2 C's authority check — run, role, act, job,
   company **and client**, for reads too. Tried with two clients inside one company, a stale attempt, and a direct
   call under the runner's login.
5. **Its outward acts** — classified operations in the one handler registry (§2 H), written and audited as gate
   code. Office code prepares validated arguments; the foundation makes the call and holds the key. An action under
   a new name keeps the locked class of the effect it performs.
6. **Its area on his screen** — read contracts B32 composes; an interactive choice (B84's three home pages) goes
   through his verdict on an artifact version (§2 D).

**One place per office, and he can see it.** Everything an office declares lives together under its own name — one
folder in the repository, one subject in the chain. From it the surface can show him an office as one card: its job
types, its seats and tools, the outward acts it may ask for, what it spent and what it earned (B32 draws it).

**The test reports; it does not forbid.** When an office is added or changed, a ruler lists every hand-written change
that fell outside the office's own place. Each is then either moved in, or named as a change to the foundation — a
new lane, a new event type, a new kind of artifact, a change to the proxy — versioned and said as such. Known now:
B43's remote lane (provider concurrency, restart and poll) and its pass-through paths in the proxy. So "yama
istemiyoruz" is measured on every addition: nothing reaches the base unseen. The new "media" event channel stays his
open decision at B43's rank (2026-10-26).

**The contract's final form comes from two real offices, not from paper.** The first job type is built at stage 1
with its declarations in its own place; the second office joins with B43 and B84 at their ranks. What both needed in
common is then frozen as the contract — one declaration file per office, if the two show the same shape. No installer
is built before that, and nothing is promised about a third office that two have not shown.

**Two kinds of what joins — said now, so that the upper floor is built knowing both** **[lead, 2026-12-07]**. The
offices above sell *work*: a client, a deal, a job, a delivery, an invoice (N.10). The Trade Office (B88; its first
brand is Outlet Euro) sells *goods*: products and their stock held by partner stores, one product listed on many
channels at once (brand → country → platform, an account each), orders, returns and refunds, payouts — very many
small sales, with no client, no deal and no job per sale. On this foundation that is the same six additions and no
patch. Selling on a channel is a **line** with its standing owner, and the line's runs are jobs (§2 D). Products,
stock, listings, orders and returns are the office's **own records** (item 4), every row carrying its company and
its channel; a buyer is a customer on an order — personal data, kept inside the office's records under §2 C's
boundary. Orders and payouts come in through **intake readers**, one per account (N.5). Publishing, repricing,
answering and refunding are **outward acts** in the one registry (item 5): a publication to many channels is one
request the others join (N.6's card shape), and a refund inside a return policy he approved once runs as an offer
inside the price policy does (§2 H), everything outside it his. The sale books **revenue** on company, line, channel
and the provider's transaction (§2 J). What this kind may ask that the list above does not yet carry — volume (many
accounts, very many small rows), stock that changes outside the holding, an account opened and run as if in its own
country (wishes §1) — is found in the Trade Office's own plan, which is written against this contract and returns
each need here as a named change **before stage 2 signs the full contracts** (§6). The contract is frozen kind by
kind: for the offices that sell work after the joint proof of B43 and B84, as the order has it; for the trade kind
after the Trade Office has joined.

**Switching off.** A job type switched off takes no new job; its open jobs, requests and unsettled charges finish
first. Nothing is dropped (§2 A).

**Mixed work — a site that needs a film.** The example is the board's own (B84's leg of 2026-11-18: the web studio
calls the media studio's generation through one form): a client's site with a short film on its home page. One job,
the site's. The film is a part on it: the site master commissions it through B43's `media_quote` and `media_submit`,
on the job's own card; the part names the media book's version, the checks, the quoted lines and the artifact version
that comes back; the site master integrates and checks the finished site. A request beyond what was sold is a new
offer by sales (wishes §8). *What this leaves out, named:* an order in which the film is large enough
to deserve a master of its own. The evidence in hand (§4: one master did coupled work faster and cheaper in four
studies) speaks for one master; when a trial shows a film too large for a part, it comes back with that evidence.

### N. What the foundation also carries, after the rival synthesis (B22) <!-- CEO-OK: b85-amendment-three-decisions-his-yes-2026-11-22 -->

The design was read against `.planning/research/rival-intel/00-SYNTHESIS.md` and amended; two blind audits and the
synthesis's item-by-item disposition are in `amend/`. Of it stand, since stage 0: the liveness table with its beat
door (N.1, thin) and the broadcast's door (the carrier of N.2).

#### N.1 Life at rest (§2 E, §2 F; answers F1)

One table: a row per resident process (the engine, the executor, the intake, the voice daemon), per lane, per
channel link, connector and tool server, and for the model door. No model writes it, so rest costs no token.

Each row keeps apart: **when it was last observed**, **what was observed** (answers, failed with what, unknown),
**readiness** where the thing has capacity (a lane: free, full), and nothing about work — work in flight is read from
the runs. A process writes its own beat; a clock routine's probe writes what it found for a thing that is not a
process. The engine's beat is written by the loop that claims work, so a dead work loop cannot beat.

What he is shown is derived by the reader, on the reader's own clock, in this order: **stopped** — the beat is
overdue; a run still open on it is shown as stranded work, never as "working"; **failed link** — the process beats
and its probe failed; **working**; **resting**; **unknown** — never observed, or the probe could not tell. Zero and
unknown are different answers. A dead writer sends no last notification: the surface's own timer and its slow reread
find the overdue beat. The attempt row keeps the time of its last lease renewal — a working seat's beat.

*The limit, written into the contract:* with no model call at rest the system knows that its gateway answers and what
the subscription window last read — not that a provider's model would answer. *Unmeasured:* the beat interval; what a
probe costs and how often it may run.

#### N.2 Which writes tell a surface to look (§2 E; answers F2)

`events` stays one row per state change. Beside it every door write notifies its job's channel "look" — a tool
call's start and end, a desk entry, an artifact version, a new attempt, an outbox row's move — with no content,
coalesced to at most one a second per job, **and the last write in a window is always followed by a notification**;
the slow reread stays. The surface re-reads state; nothing follows a live trail. Reading the trail of a closed period
in order (B10's finished night) is a report over finished rows; §2 E's "no replay, no cursor" is narrowed to say so.

#### N.3 The conversation, and the surface that follows it (§2 C, §2 D, §2 I; answers F3)

`conversations`: the company, his counterpart — Hamza, or a job's master (wishes §6) — and the job when there is one.
`turns`: the speaker's principal, chat or voice, the text, the run that answered, where he stood as the surface
reported it (untrusted context; per-turn material, last in the assembler — §2 I), **and where the answer pointed**.

`surface_show` is a foundation tool held only by his counterpart in a conversation. At the door: accepted only from
the run answering the current turn; bound to that turn and to the surface that asked it; its target one of a closed
list named by identifier — a job, a part, an artifact version, a company, a registered page, an approval as a
read-only view — never content, never an address; a seat shows only what its authority lets it read; it can never
focus or press a decision. The surface checks at display that the turn is still the current one of the conversation in
front of him — a late voice answer moves nothing else. A web-page artifact is shown in a sandbox that does not carry
his session (a requirement on B32's shell). Inward, logged, not gated.

#### N.4 Time as something to wait on (§2 D, §2 F; answers F4)

A job, a part or a line may carry a due time: `wake_at`, and `not_after` where lateness makes it wrong. **A due time
wakes the owner; it never satisfies a dependency** — a part becomes ready only when what it depends on is met (a
reminder that comes due while the job still waits for the client's sample wakes the master and advances nothing). The
engine's LISTEN sleeps until the nearest due time, capped at the one-minute sweep. Each due occurrence is claimed once;
at firing, cancellation and dependencies are read again. Due while the engine was down: fires once on its return if
`not_after` has not passed, otherwise returns to its owner unfired. A follow-up before any job exists (B83's customer
desk) is a line's or an owner's wake. This is the only timer work has; pg-boss stays for the system's housekeeping.

#### N.5 Intake — a third resident process (§2 F, §2 C, §2 H; answers F5)

**The engine, the outbox executor, the intake.** The intake is alone with the credentials that read the outside — a
mailbox, a store's orders, a payout feed, advertising and content figures, a calendar, a signed webhook. It is a
supervisor; each reader runs as its own child process with one credential and a database login that can call one
door: `inbound_receive`, the revenue door, or `measurement_record`.

- **The door binds the reader to its source.** Which login reads which mailbox or account, for which company, is the
  foundation's row; the door refuses a record for any other source or company.
- **Before parsing:** the origin is verified (the provider's signature or authentication result) and the source's own
  key makes a replay the same record. Content and attachments are untrusted data, never a command. The provider
  is acknowledged only after the record is durably received.
- **A credential that can also write** (a provider with no read-only access) is not given to the intake: that read is
  a trusted read operation in the executor.
- **[0b · B84] A seat's on-demand read that needs a credential** is a request classified as reading, run by a read
  handler in the intake (a read-only key) or the executor (a key that can also write); its answer returns to the run
  as a desk entry; the key never enters the agents' host.
- **Money in is booked automatically only from an authenticated feed** — a mail never books revenue or marks a deal
  paid. The authorised manual entry (§2 J) stays.
- **A client's acceptance** counts only from an authorised contact of that client, on a verified channel, for that
  deal and that artifact version.
- *What survives a down intake* is claimed per source, and only where that source's redelivery or backfill was tried;
  until then a webhook is named as able to lose.

*Why not inside the executor:* the process that parses what strangers send must not be the one that can send, publish
and pay. *Why not inside the engine:* it is the agents' host and holds no credential
(§2 C). *The cost:* a third thing to keep alive. *Not designed here:* how a webhook is exposed (the server's row).

#### N.6 Paid generation and the job's card (§2 G, §2 H, §2 J; answers F6)

**Every generation is on the record:** a run before the call and one attempt row per render — the engine, the
outcome, the duration, and the usage (seconds on the local card, or the provider's units).

**The authorisation is B43's card** — his decision of 2026-10-18: one priced card per job, naming the routes and a
ceiling; retakes under the ceiling need no second click. The foundation carries it as one gated request (§2 H) and
makes it hold:

- each paid call is a request with a key stable across retries, bound to the provider account, the billing currency,
  the route and that call's **enforceable maximum**; the maximum is reserved once per key, in the database, which
  refuses a reserve past the ceiling; the authorisation is read again at dispatch;
- a call the provider may have accepted while its reply was lost keeps its reservation **until it is reconciled** —
  neither expiry nor the job's close frees it (§2 H: parked for review, never repeated by itself);
- a route with no enforceable maximum cannot go on a card;
- **[0b · B83, B84]** the card's shape is general — one gated request that later requests join, bounded by what it
  names (a template's hash, a daily cap); whether an outreach campaign rides it is decided at those rows' ranks;
- the key stays where B43 put it — in the proxy. The process that may ask the proxy for a paid
  render is not the agents' host. Which process carries the remote lane's submit and poll is tried at B43's rank;
- **one posting per charge:** the money is one expense row, linked to its attempt, its request and the provider's
  transaction (§2 J); the attempt row carries usage, not a second amount; local GPU time is usage and no money;
- a top-up of a provider balance is money out at his click (B43); the job's cost line warns and never stops (his word
  of 2026-10-28) — the ceiling refuses to *start* a call, it cuts nothing that runs (§2 F).

**Where the ceiling comes from:** always a card he clicked. The reserve does not care where its ceiling came from: when he
has seen a run of a service's cards pass without a correction, one word of his may turn that service to a standing
rule; none exists until he says so (§10 decision 9).

A paid call that is not generation (a data service, a scraper) is gated singly, as §2 H has it, until a row brings a
card of its own.

**Advertising spend** follows B28: every launch, every raise and every move of a budget passes the gate. Pausing or
lowering spend is not gated — it stops money and never starts it — and he is told (§10 decision 10). A channel row says whose
account it is and who pays (§2 B gains the two facts): a bill the client pays is not the holding's expense, and an
amount to be reimbursed is recorded as that.

#### N.7 A company's objective (§2 J; answers F7)

An objective is a row of the foundation: its company, currency and period, its target, and its state — proposed,
active, closed. Only he activates one (wishes §1: he sets the objective; Hamza may propose). Progress is derived
from the money records (§2 J), never entered. Hamza and B83's cycle write proposals; B32 reads target, actual and
gap. It arrives with the money records (stage 3).

#### N.8 A request can expire (§2 H; answers F8)

`action_requests` may carry `expires_at`, set by the rule table per class. An expired request is closed with its
event and never executed; a decision after it is refused with a true sentence. No class expires until he says which
and after how long. Tried: a decision just before expiry with dispatch just after — it does not start; expiry after
the provider accepted — it still reconciles.

#### N.9 His release and the client's approval, at the outward door (§2 D, §2 H; found by the audit)

§2 D and §2 H name his verdict and the delivery release, and not the rule that makes them mandatory. Added: **his
rule on deliveries (wishes §9; his word of 2026-11-08) is enforced at the outward door, for the exact artifact
version** — every delivery to a client, the built sample and each revision included, is gated to him until he lifts
it for that job type (B15 carries the lift). Passing the checks, his choice among versions, and his release are
three records, and a signed deal supplies none of them. On visual work the client's approval of the built sample is
recorded on that version and the parts that depend on it wait for it. The account owner stays the client's one voice
(wishes §8).

#### N.10 From the order to the money — the chain's links (§2 B, §2 J; found by the audit)

The owners are rows of the board: sales and the price policy (the offer), the standard contract (deposit, schedule,
rounds), B05 (signing, sending, collection), Reception. What the foundation carries is the chain of references, so
one job is traceable from order to cash: **the signed deal and its version → the job → the invoice or instalment →
the receipt**, a receipt settling one instalment once (a 4,000 job paid in two parts is two receipts on two
instalments). A client's later message is matched by client and thread to the open job's desk. The tables are drawn
new: stage 1 carries a deal as one thin row, and the whole chain arrives with the money records (stage 3). The goods
chain — listing, order, payment, return — is the Trade Office's own (M).

#### N.11 "The important part by the strongest model, the light part by the lighter one" — no new rule (§2 G)

The wish — a seat that needs creativity on the smartest model of the day, each part's model chosen by the job's
owner with its reason (wishes §10) — is met by what stands: the master gives a light part — extracting a client's product list from a file — to a lighter
seat, and a part a human will see — the home page's design — stays on the strongest. The class of the part decides;
a seat's derived brain is a floor and is never lowered. No seat is made weaker to save cost. **The order of
precedence the router keeps:** a model he himself assigned to an employee is selected outright, after the
guardrails — never treated as a mere floor, so of two equally strong models the one he chose runs; then the master's
choice per part, at or above the floor; then the seat's default. Tried at stage 1: creative direction on the
strongest eligible route, one mechanical step on a lighter one, both recorded with the master's reason; and at
stage 2, his explicit choice between two models of equal strength.

#### N.12 The walk — an order from the first message to the money

| Step | Home |
|---|---|
| The client writes: a shoe advertisement / a website | intake → `inbound_receive` → Reception → the account's owner or sales (N.5) |
| The offer, the price, the signed deal | sales, inside the approved price policy and standard contract; outside them his (wishes §9) |
| The job is born | the birth door, from the deal, with its brief and value tier (§2 D; N.10's link) |
| The plan and the parts | the type's master (§4); brain and effort per part by §2 G |
| The film a site needs | a part on the site job, through B43's two tools, on the job's card (M) |
| Paid renders | the job's card — his click once; reserved, settled, one posting (N.6) |
| The checks | the runner's gates (§2 H) and the check path the job's class fixes (§4); a failed check returns to the owner |
| His choice among versions; his release | his verdict on an artifact version (§2 D); his release at the outward door (N.9) |
| The built sample to the client; the client's approval | through the account owner; recorded on the version (N.5, N.9) |
| The delivery | an outward act naming the released version (§2 H) |
| The invoice and the payment | B05; receipts from the provider's feed, on deal, instalment, company, client and job (N.5, N.10) |
| What it cost | attempt rows (usage, model spend) and expense rows; realised net per job (§2 J) |
| Hosting, a domain, a campaign after delivery | a line with its owner and budget (§2 D); ad spend by B28 (N.6) |
| What was learned | proposed into the book's notes and memory at the close (§2 I) |

### O. His control — the nineteen areas, each with its home **[lead, 2026-12-07]**

He sees, inspects, changes and controls each of his nineteen areas from one system (wishes §4). With nothing
earlier to inherit, each area is given its home here; its screen is B32's, drawn when the part is built.

| # | Area | Its home in the foundation | Its change door arrives |
|---|---|---|---|
| 1 | Companies | `companies` — the tree under the holding, a legal company or a brand (§2 B) | stage 2 |
| 2 | Departments | `departments` — the cupboards of specialists (§2 B) | stage 2 |
| 3 | Masters and standing owners | the owning seat role of each job type; the owner of each line (§2 D) | stage 2 |
| 4 | Specialist employees | `agents` — home department, extra assignments, status, model and effort; the lifecycle door HR works through | stage 2 |
| 5 | Sub-agents | the runs a seat opens for a specialist it called, each with the caller's reason (§2 D, §4) — seen, not configured | seen from stage 1 |
| 6 | Projects | `projects` — a company's, over jobs and lines, with budget and objective (§2 B, N.7) | stage 2 |
| 7 | Tasks | jobs and parts — why each exists, who does it, on which model; priority, owner, stop, cancel (§2 D, §2 F) | thin at stage 1, full at stage 2 |
| 8 | Model usage | attempts; the register, the router's rules, the per-employee choice (§2 G) | stage 2 |
| 9 | Costs | attempt cost rows, expense rows, budgets and their thresholds (§2 J) | stage 3 |
| 10 | Decisions | the decisions on a desk; the decision record — his and the machine's, kept apart | stage 2 |
| 11 | Approval processes | the rule table and its locked rules, requests, the decision door, his override (§2 H) | stage 2 |
| 12 | Workflows | patterns and line cards — versioned, undoable, stopped and restarted without code (§2 D) | stage 2 |
| 13 | Skills | the library's books and skills, each with version and hash; who may use which (§2 M, §2 C) | stage 3 |
| 14 | Plugins | the tool register and its grants at the tool door (§2 C) | stage 3 |
| 15 | Knowledge sources | the library; what feeds memory (§2 I; B87) | stage 3 |
| 16 | Memory structures | memory's door and the stores behind it (§2 I; B87) | stage 3 |
| 17 | Errors and risks | alerts; failed attempts; blocked parts; stranded work (§2 E, §2 F, N.1) | stage 2 |
| 18 | Audit records | `events`; the audit of his own changes; the machine area he need not enter | from stage 1 |
| 19 | Background activities | liveness; the clock's routines; the lines' runs; the intake's readers (N.1, §2 F, N.5) | from stage 1 |

**One rule for every change he makes.** It passes a door that accepts his principal alone — or Hamza on his behalf,
bound to his own message (§2 H). It writes the previous and the new value, when, and from which words of his; where
the thing allows, it says what it affects before it is applied, and it can be undone. One sentence of his to Hamza
that changes many things is **one change set**: Hamza says how many things changed and offers to undo it as one
(wishes §4). A change needs his approval card only where §2 H says so — money, a contract, identity.

**Settings** have a register, values and a history: a register row says what a setting is, the shape of its value,
its scope (the holding or one company), its risk and whether a change needs his card; a value is a row that is
never overwritten; every change stands in the history with who and why — so each setting shows its current and its
previous value, what it affects and what it costs (wishes §4). Machine decision records leave his decision view
after 14 days and stay in the record; his own never leave it.

## 3. Context: how the system keeps every seat sharp and cheap

A model weakens as its context fills, and every turn pays for the whole context again — so a long session costs more
with each step and thinks worse. His question, 2026-11-22: is the desk a good thing, or does everyone read a desk that
has grown to a million tokens from its start?

**The judgement.** Keeping a job's state outside any session is right and has no sound alternative: one long session
loses its state when it ends and pays for its whole history at every turn; a summary made by the session loses a
decision at a moment nobody chose; retrieval by resemblance finds what looks alike, not what was decided; agents that
talk to each other fill each other's context and leave no single truth. But a desk that is read whole is the same
decay through another door. The rule "a seat reads only what its work needs" (§4) does not say what enforces it. The
design therefore rests on one rule: **the desk is written whole and read in slices.**

1. **Two layers.** The record layer keeps everything, append-only; nobody reads it in bulk. The current layer is what
   is in force: the brief, the latest plan, the decisions in force, the open items, one short result per part. A new
   plan or decision supersedes the old one in the current layer and leaves it in the record. The current layer grows
   with the number of parts, not with the job's history.
2. **A part leaves two things:** its artifact, as a file, and a short result on the desk — what was made, what was
   decided, where it lies — whose length the door limits. A session's transcript never enters the desk.
3. **The desk read is cut by code, for one part, inside a budget.** A seat receives the brief, the plan in force, its
   own part's spec, the short results of the parts it depends on, and the notes addressed to it. Everything else is on
   the desk by id and is opened one entry at a time when needed. When the slice would pass its budget the assembler
   hands headlines in place of bodies. On a desk of a million tokens a seat still reads a few thousand.
4. **A large job folds.** Parts are grouped; the master sees a group's summary, not a hundred results.
5. **Small start.** Identity card, the job book's short part (its files and examples are opened on need), the tools of
   its own seat role only, the desk read. What never changes stands first and in the same order, so sessions of the
   same job type read it from the cache.
6. **No seat runs full.** A session ends because its part is done, not because its window filled: the master cuts
   the job into parts that finish well inside one session, each part a fresh session; a retry starts fresh with the
   check's notes in its slice; a checker reads the brief and the artifact, not the maker's history. The window's
   threshold is a safety line: at it, or when the subscription changes or the quota ends abruptly, the seat writes a
   handover — the giver's last word, decisions, done and open work, pending outward acts, the next step — the successor
   continues from the last entry the desk holds, and the old session can act no more (F).
7. **Measured, per run:** the standing layer, the slice, recalled memory, history, the model's
   earlier thinking, tool definitions and results, the room kept for the answer; what the runtime does not expose is
   recorded as not observed, never as zero. Also recorded: the slice's size and how often the seat opened further
   entries — many openings mean the slice is too thin, unused bulk means it is too fat.
8. **Hamza** — one append-only session a day, the next day starting from the day's summary. His
   decisions and open items are also entries, each with its message, so the summary is written from records, not
   from recall; he reads a job's current layer when asked and does not carry its detail.
9. **What else keeps the bill down:** each part gets the brain and effort its weight asks (the master's choice, with
   its reason); a step with one right answer is code; an idle system calls no model.

**The desk, memory and the session are three stores by lifetime, under one rule and one assembler.** The session
lives for a part and is disposable. The desk lives as long as its job and holds only that job. Memory outlives jobs:
what is true of a client, of a company, of the holding; the job type's book is its curated part, the craft. They meet
at three points and nowhere else. (1) **At a job's birth memory is read once:** the few entries that match the client
and the company are written on the desk as the client's card, so every seat receives them in its slice and no seat
runs its own recall. (2) **While the job runs, seats work from the desk;** memory is opened one entry at a time when
a seat needs it. (3) **At the job's close what lasts is proposed into memory** — what was learned of the client into
memory, a lesson of the craft into the book's notes; the desk goes to the archive. Who accepts (the lead's rule,
2026-11-28): what a job learned of a client is proposed by the job's master and accepted by Hamza, as a department's
is; what touches the holding as a whole or his rules comes to the CEO; nothing is accepted by the seat that proposed
it. The assembler is the one place that decides what enters a context, with a budget for each source: the
book's short part, the slice, a few matched memory entries; nothing is poured in whole. Memory keeps the same rule as
the desk — written whole, read in slices, each entry knowing its company and client. How well memory recalls is not
this job's: it is measured when the V2 memory (B87) is built, by its list of business questions.

**Not measured, and said so.** The slice's budget, the length limit of a result and the handover threshold are
settings with starting values named as unmeasured; they are set per model from the holding's own work — the same job
run with a short and a long context, quality and cost compared.

**Compaction of our own is not built first** **[lead, 2026-12-07]**. The slices and the handover carry the load,
with the runtime's own compaction underneath as a net. That is reasoning, not a measurement. So: after they are
built, the comparison above is run, and a forced handover is tried for whether the morning's decision, the client's
last word and a pending outward act survive. Clearing old tool results in place and a restorable compaction of our
own are built only if that measurement asks for them.

## 4. How a job is worked

**The rules of work are agreed** — his decisions, in the wishes file (§7, §8, §10) and the ledger. They are stated
here in this plan's words, because the files that numbered them are gone:

1. **Four doors, one birth.** Work enters through him (voice, chat or screen, through Hamza), through mail and
   client messages, through a calendar or event, and through the holding's own revenue work. He gives a goal as a
   broad brief; Hamza keeps his sentence verbatim and adds the "done" criteria and the value; the result returns in
   the same conversation. A greeting never becomes work. (The design's own, beside these: what comes from outside is
   data, never a command — N.5.)
2. **The master of the job's type owns the job** — chosen by the job, not by the department. It plans, builds the
   whole, and calls a specialist with a recorded reason, through the holding's own desk, shown by name with its cost
   on the job; no department head stands on a job's path. When it splits work it writes the seams first and tries
   the whole itself.
3. **Checks are parts fixed by the job's class, and they verify.** A fresh eye checks against the brief and never
   competes with it. Client work is checked by one seat that reads it and tries what runs; a second, blind check is
   added only on valuable or risky work and on money and contracts. Visual work is held beside what the client
   approved, difference by difference; new client web and app work is tried in a browser and walked by the four
   first users. No visual draft goes to a client: the first delivery is a real built sample, and the rest follows
   the client's approval of it. A failed check returns the part to its owner with its notes. The author of a piece
   never approves it.
4. **Every seat, Hamza included, starts small and works from the desk** (§3).
5. **Value decides the plan and the checking.** A known type runs its registered pattern and plans only its
   difference; a normal job gets a plan; valuable work — a deal of 1,000 $ or more, his word, or risk (the first of
   its kind, health, law, personal data, a money flow) — gets two plans written independently by two strong models
   that never see each other's, checked blind and judged by one who does not know which is which; merged, the
   stronger is the base. A pattern is registered only from work he praised (§10, decision 7).
6. **A failed model's work moves to an equal backup brain, by role, never to a weaker one** (§2 G).
7. **The owner of a job chooses each part's model and thinking level and writes the reason in one line;** his own
   assignment stands above it (N.11).
8. **His eye on deliveries** (N.9), and **his word against a rule** — one warned, logged exception, the rule
   unchanged (§2 H).

The job type's book is B64's (`B64.md`, the playbook note): prepared ahead and checked, signed by the type's master,
a liking or a rejection on one job staying that job's feedback. This section adds no mechanism to these rules. It
records what the evidence gathered on 2026-11-22 says about them — `workers/blind/EVIDENCE.md`, audited blind by
Astra and by Fable 5.2 (`workers/ASTRA.md`, `workers/fable-audit.md`) — and what the foundation must carry. The
evidence is about how a model works a job — one master or a team, a fresh checker, a small start — measured on the
construction's own jobs and trials. Grades are the evidence file's.

| The agreed way | Our own record | The maker's current documentation | What it amounts to |
|---|---|---|---|
| One master does the coupled work | The single maker was faster and cheaper in four studies: 16 m 44 s and 1.87 $ against the team's 80 m 33 s and 19.04 $ (18 Nov, job 1; the team's brief was changed mid-trial); 31 m 50 s against 84 m 47 s stopped undelivered (job 2); 1043 s and 135k tokens against 2273 s and 1284k (21 Oct; the team arm a hand-written 9-agent workflow); 37.15 $ against 330.35 $ (28 Oct); 831 s and 3.16 $ against about 100 $ (24 Oct) | "For simple tasks, sequential operations … or tasks where you need to maintain context across steps, work directly"; "Handing the same task to a subagent doesn't make the answer any better." | Speed and cost: an indication, one direction, each study confounded. Quality: shown neither way — his eye has never compared a working team's finished delivery with a single master's, blind; Sol's blind visual ranking of the olive pages put the team's last |
| A specialist is called with a reason | A master left free called none (three runs) — which is why what a job always needs does not hang on the master's choice: the job's class fixes the checks | A subagent serves context isolation, parallelization, specialized instructions, tool restrictions. The Opus 5.5 page: "Teams given a budget kept answer quality comparable to the single agent's while finishing considerably sooner" — our Opus 5.5 trials on coupled work did not show that | The rule is not contradicted |
| An independent check against the brief | 15 construction jobs on record, 14 audited: defects that would have reached him wrong; a second blind auditor found more in 2 jobs of 2. Eye-facing work: judged blind, he put both fix-round arms first (21 Oct, one page) | "A fresh reviewer does help, because it hasn't seen your reasoning"; "A reviewer that's asked to find problems will always find *something*". The Opus 5 page: explicit self-verification instructions can go with no loss. The Sonnet 5.5 page, coding at max: stopping self-started reviewers cut session cost by about a third with no change in quality | Measured for construction work, an indication for eye-facing work. It supports the rule as written: checks are parts fixed by the job's class, and they verify |
| A small start, the desk, fresh sessions | A fresh session cost 5.62 $ where each resumed round of a giant one cost 8–16 $ (a different fix; Opus 5.5) | Context rot is named; the remedies are compaction, structured notes and sub-agents | An indication; §3's own paired measurement stands |
| The book, prepared ahead (B64) | The construction's own doors are prepared, audited skills and carry its daily work. No measurement on a holding job | A skill's name and description are loaded at the start, its body when used | Unproven for our jobs |

**What follows.**

1. **The rules stand as written above.** Nothing in the record contradicts them. A closed list of grounds for
   opening a second worker, a ban on specialists and any new mechanism for lessons are not supported by the evidence
   and are not written.
2. **The workers are agents in seats, without personas** — his order of 2026-11-22 (§10, decision 6; wishes §7). A
   worker is an agent in a seat: what it does, the tools and data it may touch, the skills attached, a model and an
   effort the owner chooses. No character file is written, loaded or shown. Departments stay; what a job needs to
   know stays, as skills. What every agent carries is the one shared standing text (§2 I). The engineers' reading of
   the evidence, said beside his order: no record shows a persona improving a result; none isolates the persona text
   as the cause of bad work either. The order is his.
3. **The foundation carries this and no more:** the job's owner; parts, each with its caller's recorded reason; parts
   in parallel, a choice that waits on him and a merge part (B84 decision 4, "three hands"); the check path chosen
   from §2 D's inputs as rules 3 and 5 say; a seat's tools as part of what it is given (on 18 Nov the first measured
   cause of a failed job was a missing tool); the book's version on the job; his verdict as a record (§2 D).
4. **What is unproven is tried inside stage 1 and called what it is.** On the stage's one live job the same master,
   with the same tools and skills, works twice: without a book for the job type, and with one. He judges the two
   deliveries blind; time, tokens and cost are recorded per arm. One job is an indication, for that job type only.
   After it, the rows every job leaves — who was called and why, what a check changed, his verdict — carry the
   measuring. No standing rule is drawn from the one run.

**Not decided here, because nothing proves it:** whether a working team's result is better than one master's; whether
three hands yields work he praises; whether a one-line order becomes a brief that yields such work — stage 1's test of
the brief (§6) stays a test, and its remedy is untried.

## 5. The parts, and who writes them

Every part is written new, from its contract. Writers by what an error costs (B85.md; his words of 2026-12-07 on who
writes): **F-x** Fable 5.2 at xhigh — what cannot be undone: the approval gate, the money path, the first install;
**F-h** Fable 5.2 at high — weighty parts: identity, the engine, the model door, memory, context; **M** — middle
parts whose contract and tests are fixed first: Fable 5.2 at medium, or Opus 5.5 at high or max, the lead choosing
by the piece; **o** Opus 5.5 at medium — small glue. The lead designs each part's contract and tests, verifies every
piece and commits. The table names the class a part's core falls in; the lead opens each writer at the level its
piece wants.

| # | Part | Where it is drawn | Thin at | Full at | Writer | Carries |
|---|---|---|---|---|---|---|
| 1 | The chain and its discipline; the bench, the lock, the proofs | §2 A, §2 K | stands (stage 0) | grows with every part | F-h | B68 |
| 2 | The holding's shape — companies, clients and contacts, channels, projects, departments, agents, library keys | §2 B | stage 1 | stage 2 | F-h | B67 |
| 3 | Identity and authority — principals, service logins, authority at every door, append-only for everyone, sign-up closed | §2 A, §2 C | stage 1 | stage 2 | F-x | B73 |
| 4 | The work model — jobs, parts, artifacts, the desk, runs; one birth door; the law; his verdict | §2 D | stage 1 | stage 2 | F-h | C60 |
| 5 | The claim and the ownership protocol; the attempt cap | §2 F | stage 1 | stage 2 | F-h | B75 (cap) |
| 6 | Events, and "look" for a surface | §2 E, N.2 | stage 1 | stage 2 | M | — |
| 7 | The engine and the seat runner — wake, capacity, crashes, the watcher, his stop | §2 F, §3 | stage 1 | stage 2 | F-h | B70, B75 |
| 8 | Patterns and lines, run by the one engine; due times | §2 D, N.4 | one due time at stage 1 | stage 2 | F-h | — |
| 9 | The model door — run before call, attempts, the register, the router, the backup pair, the proxy | §2 G, N.11 | stage 1 (a subscription seat) | stage 2 | F-h | B65, B66, B71, B08's register |
| 10 | The outward path — requests, the classifier, the decision door and the card's acts, the outbox, the executor, his release, expiry | §2 H, N.8, N.9 | stage 1 (a test handler) | stage 2 | F-x | — |
| 11 | Paid generation and the job's card | N.6 | — | stage 2, proven with B43 | F-x | — |
| 12 | The tool door and the tool register | §2 C | tried at stage 0 (piece 12); stage 1 | stage 3 | F-h for identity, M for the rest | C31 |
| 13 | The runner's gates — the quality gate, the halal screen | §2 H | stage 1 | stage 3 | F-h | B70 |
| 14 | The assembler, the standing text, context measurement, the handover | §2 I, §3 | stage 1 | stage 3 | F-h | — |
| 15 | Memory's door (the stores are B87's) | §2 I | stage 1 | stage 3 | F-h | — |
| 16 | Money records — revenue, spend, expenses, budgets, objectives, the deal's chain | §2 J, N.7, N.10 | a deal as one row at stage 1 | stage 3 | F-x | — |
| 17 | Settings, his policy doors, change sets | §2 A, §2 O | — | stage 2 | M | — |
| 18 | The records he reads — the audit of his changes, decisions, alerts, tool outcomes | §2 E, §2 O | stage 1 (events) | stage 2 | M | B75 |
| 19 | Liveness — the table and the beat stand; the probe, the reader and its states | N.1 | stage 1 | stage 2 | M | — |
| 20 | The intake | N.5 | stage 1 (one real reader) | stage 2 | F-h | — |
| 21 | Conversations, Hamza's turns as runs, `surface_show` | N.3 | — | stage 3 | F-h | B65 |
| 22 | The clock — it stands; periods and catch-up | §2 F | stands (stage 0) | stage 2 | o | B76 (catch-up) |
| 23 | Process isolation — a child's allow-list; the seat's sandbox | §2 C | stage 1 | stage 2 | F-h | — |
| 24 | The report of additions; the joining contract | §2 M | stage 0 (piece 11) | frozen kind by kind | M | — |
| 25 | The read contracts of his screens | §2 O | with each screen | with each screen | M, after the lead's map | — |
| 26 | The contracts' living texts | §2 L | with each part | with each part | the lead | B74 |
| 27 | The first install and the key turn | §6, stage 5 | — | stage 5 | F-x | — |
| — | The dashboard | not judged here | B32, B81 | | | |

Built by their own rows on these parts, and so not parts of this job (§11): Hamza's hands (B64), the voice line
(B12), HR's daily lines, the revenue cycle (B83), the offices (B43, B84, B28, B88), the V2 memory's stores (B87).

## 6. The order of the build

Each stage ends with something that runs. Before a stage starts it is cut into pieces a session can finish, in a
BUILD file of its own that is audited blind (stage 0's is `stage-0/BUILD.md`); the notes earlier pieces left for it
are read first.

- **Stage 0 — the bench.** Pieces 1–10 stand (§0). Left, in this order:
  - **11 — the report of additions (§2 M), thin.** Given an office's folder and chain subject and a range of
    commits: every path changed outside them. It reports and forbids nothing.
  - **12 — the seat's tool door and per-turn usage, tried live.** One tool served in the runner's process, bound to
    a run the model cannot name; what each turn's usage covers; what a bare seat can reach of the parent's
    environment, the password file and the bench's address. On demand, no locked test; its receipt names the
    revision it ran on.
  - **13 — the bench command and the auditor's reach.** `pnpm foundation:bench`: the typecheck, a new instance, the
    chain, the four texts checked on the real chain, the real upgrade from its anchor with rows, the whole battery,
    every lock → `BENCH_GREEN`. A read-only connection for the stage's audit. It takes what the pieces left it: the
    intermittent connection timeout of a full run (its cause found, or named with what was tried), the bench
    modules' cleanup after a failure, the bench's own connections freed of the driver's environment variables, and
    a way to make a lock anew on purpose.
  - **14 — the stage's verdict.** `BENCH_GREEN` at the final revision; pieces 9, 10 and 12 passed, or each open
    finding named as an open condition; one blind audit pass by two auditors over the stage's commits — it is also
    the pass pieces 1 and 2 are owed, and it answers what piece 8 left open (whether the functions pass strips a
    function's grants before its file runs); the fixes; the bench command again on the fixed revision. Then the
    records: the chain's contract text (§2 L), §8, the board row, STATE.
  - **Beside these, the cut's last stage** — its own plan (`.planning/quick/20261130-kesim/PLAN.md`, stage 5), not
    this one's. The folder's tree is drawn for him before anything moves, so that the foundation's own directories
    (`foundation/`, `db/`) stay where they are and no lock is touched. The history is replaced after piece 14, at a
    clean point, so that every lock and the upgrade's anchor are made again once, on the new root, and
    `foundation:verify --all` from an independent clone is the proof.
- **Stage 1 — one job, end to end, thin.** It opens with two things for his eye: the drawing of the first living
  screen (B32 — each screen is drawn when its part is built) and the shared standing text (§2 I). The story: two
  example companies, each with two clients; a client's mail arrives at one; the right master is given the job; three
  designs are produced (a stubbed model first, then live); the CEO picks; the merged version is checked and
  delivered once. Built for it, each at its thinnest: principals and door authority with his one sign-in, the
  holding's shape, the birth door, jobs, parts, artifacts, desk, runs, events, the engine and a seat runner with its
  identity, its sandbox and the gates that may not be skipped, the model door for a subscription seat, memory's door
  (the read at a job's birth into the client's card, the proposal at the close, the company-and-client boundary),
  the request–decision–outbox path with a test handler, the liveness reader, one intake reader, one due time. Tried
  inside that one job: a lease passing to a successor while the first worker returns late; two events committing in
  reverse order; a crash after the outward act; the same mail twice; a wrong-company client; a seat asking for
  another client's desk and memory; a service login writing a table directly; a decision from someone who is not the
  CEO, with a real sign-in, and a stranger who tries to sign up; a desk grown very large, from which a new seat
  receives a slice under its budget that still carries a decision made at the start; his one-line order for an
  advertisement arriving at the master as a full brief with the creative demands, his turn carrying the page he is
  on; a second job for the same client starting with what the first one learned, no seat having read the first
  job's desk; an idle hour with zero model calls while the liveness rows advance, and a stopped engine with an open
  run shown as stopped; the client's mail read by one real reader under its own login, refused when it files for
  another source; one due time that wakes its owner once and advances nothing. On the live job, §4's two arms —
  without the job type's book and with it — are delivered for his blind judgement, each with its time, tokens and
  cost: an indication, not a proof.
- **Stage 2 — each part to its full contract:** rules and locked rules, the three carriers, relay and override, his
  release at the outward door, the approval card's acts; the executor's retry and park; the proxy, the register,
  the router and attempts; capacity per lane; stop, cancel and his stop; patterns, value tiers and checks as parts;
  lines; the clock's catch-up; the card's reserve, the lost-reply reservation and expiry's two races; the "look"
  notifications with the last write in a window; settings, his policy doors and change sets; the records he reads;
  the read contracts of the screens that stand. **Before this stage's contracts are signed, the Trade Office's plan
  (B88) is read against §2 M,** and what it needs stands in this plan as a named change.
- **Stage 3 — the seams:** the tool door's full set and the tool register, the runner's gates in full, the assembler
  with book and desk read, context measurement and handover with §3's measurement, memory's door to its full
  contract, conversations and Hamza's turns as runs, `surface_show` (a stale turn, another client's object, a
  preview that tries to navigate), money records with budgets, objectives and the deal's chain.
- **Stage 4 — what joins.** Nothing is ported; there is nothing to port. Each of these is new work of its own row on
  the doors that stand, and this stage is where the foundation's side of each is proven: the voice line (B12 —
  spoken and typed words on one path: voice turns in the one conversation store, runs through the model door, the
  voice daemon's own login and liveness row); HR's lifecycle and its daily lines (an agent's whole life through one
  audited door; B67's proof); the revenue cycle (B83 — discovery opening its job once and whole through the birth
  door, each run handed its period). The offices join from stage 2 on, one at a time (§2 M). With B43 and B84, at
  their ranks, the proof the audit named as decisive lands here — one client order for a site with a film, one card,
  one released version, one receipt in two instalments, retries included; one priced remote render through the proxy
  with a restart in the middle — and with it the joining contract is frozen for the offices that sell work.
- **Stage 5 — the first install and the key turn.** Nothing is moved: no earlier data exists.
  - **The company's instance** is made from nothing by the chain — the same command that builds the bench — on a
    platform stack of its own on his workstation (wishes §3), apart from the bench by identity. Its platform is set
    before the chain's first file, each point measured on a disposable copy of that stack first and never assumed
    from the bench — the list stage 0's pieces left (BUILD.md, "For stage 5"): sign-up closed; the API and the
    database bound to this machine and the private way in (B71); the privileged extensions closed in the platform's
    configuration; the three lock-function rights only the platform's superuser can give (piece 10); PUBLIC's USAGE
    on `net` taken back and the signing setting unreadable to a service login (piece 7); who holds REPLICATION; the
    loopback `trust` inside the database container, the installing role and its self-grant, statement logging and
    the secret store for the logins' passwords (piece 5); `session_user` through the chosen endpoint (piece 8);
    whether the installer inherits from the broadcast table's owner (piece 9).
  - **Its expected texts** — snapshot, outside, separation — are written for that platform and held by a lock; the
    instance is believed only when the chain is green and the texts are equal.
  - **His policy starts from the chain's seeded defaults** and from what he then sets on his screens; from the first
    night the database is the truth for it (§2 A).
  - **The backup (B72) covers it from its first night;** the restore drill on a throwaway instance is the rehearsal,
    and a restore is the way back from a bad change. There is no earlier system to fall back to.
  - **The resident services** are installed as units that start after the database and restart by themselves.
  - **The key does not turn before** he has his screens on the foundation (B32), every row's bench proof is in, and
    the whole holding has run once, end to end, on the construction copy (B76). Then it is turned once.
  - That the holding "also lives in the cloud" (wishes §3) is the server's row, after the key; it is not designed
    here.

The board's rows ride on these stages in the order he approved on 2026-11-22: `reorder/ORDER.md`. Its sentences that
speak of a move, of ports and of an existing company database are corrected with this rewrite; the list is
`zero/RECORDS.md`.

The scan of the board's open rows was checked at the source on 2026-11-22 (`stage-0/scan/WEIGHED.md`): eleven needs
entered this plan as sentences marked **[0b]** under the sections that own them, and the twelfth, the halal screen's
reach (§2 H), had his yes the same night.

The first real figure for what a part costs in quota comes from stage 1 and is told to him with the weeks it implies;
the model and the level are not lowered to fit a week.

## 7. How it is verified

- Per piece: its locked tests green as the service logins; the lead reads the diff, runs the lock tool on the
  commit, and one blind audit pass follows, its fixes tested (the construction door's rule).
- Per stage: the bench command — a new instance, the chain from nothing, the texts equal, the upgrade from the
  anchor with its rows kept, the whole battery, every lock — and the stage's story end to end on the bench, stubbed,
  then live; one blind audit pass by two auditors over the stage's commits.
- Nothing is verified by comparison with an earlier build.
- What a terminal cannot observe — whether a surface on these events feels alive — is B32's and is marked so.

## 8. Measured first at the build (UNVERIFIED today)

1. The in-process tool door and per-turn usage in the session runtime (piece 12; documented at
   code.claude.com/docs/en/agent-sdk, read 2026-11-22; not run).
2. The cause of the bench's intermittent connection timeout in a full run (piece 13).
3. How a resident engine reads the subscriptions' windows without a session.
4. The unit of the proxy's recorded spend, once the proxy is installed.
5. The handover threshold per model, and §3's comparison.
6. The time and cost of a recall's embedding on the hot path.
7. The quota cost of a part (stage 1).
8. How a step inside a browser is recognised as a payment or contract step (with Hermes and B41).
9. The slice's budget and the result's length limit (§3).
10. This design's own claims — zero loss across a crash, zero model calls when idle — until stage 1 runs them.
11. Whether a job type's book makes our jobs better (§4; stage 1 gives an indication for one job type).
12. The beat interval, the "look" window, what a probe costs, and whether a "look" can be lost between an
    acknowledged subscription and a live one (piece 9).
13. The intake's isolation with one real reader; its load; a provider that rate-limits; which sources redeliver.
14. That every paid route in use can state an enforceable maximum per call.
15. Which process can carry B43's remote submit and poll without the agents' host holding a spend-capable token.
16. How well the halal screen catches what is clearly inside his categories, and how often it raises a doubt (§2 H).
17. Every point of the company's platform that stage 5 names, on a disposable copy of that stack.
18. What a trading office asks of the foundation at volume — rows, accounts, readers (§2 M; from B88's plan).

## 9. Risks

1. **A build that runs long with nothing alive.** The thin job first; every stage ends runnable.
2. **A rule that lived only in a removed file.** The rules of work are restated here from the wishes file and the
   ledger (a search of both on 2026-12-07 found his decision behind each rule of §4; what this plan adds beside them
   is marked as the design's own). What neither carries is not known to this plan; the net is the wishes file's own
   check at the cut. A rule he misses in the running system comes back as his word,
   not as a search of what was removed.
3. **From zero, every part is written and none is inherited** — settings, the records he reads, his control doors,
   the deal's chain are work the earlier plan counted as carried. Held by the order: thin first, and each at the
   stage that first needs it.
4. **The first install meets a platform the bench does not equal.** Every point is measured on a disposable copy
   first (stage 5); the instance is believed only on the chain and the texts.
5. **The quota.** The irreversible and weighty parts are Fable 5.2's; middle parts go to their writers from fixed
   contracts and locked tests; the build is divided over weeks, and neither the model nor the level is lowered to
   fit one.
6. **Three resident processes.** More to keep alive, against credentials the agents' host never holds; when the
   executor is down, outward acts wait in the outbox and nothing is lost. Their load is measured at stage 1.
7. **Over-building.** Not built now: per-company row policies, event sourcing, replay for surfaces, compaction of our
   own, any queue beyond parts, outbox and the clock, an installer for offices.
8. **More foundation before the first job runs.** Held by the order: stage 1 builds each part at its thinnest.
9. **An office meets a need this list does not carry — the trade kind first of all.** It comes back as a named,
   versioned change, not as a patch; the Trade Office's plan is read against §2 M before stage 2.
10. **The history's replacement cannot be undone, and no copy is taken** (his word of 2026-11-30). It is done at a
    clean point — stage 0 closed, every lock green — and verified from an independent clone before it replaces the
    public history.

## 10. His decisions this design stands on

His yes to the plan was given on 2026-11-22 <!-- CEO-OK: b85-seven-decisions-and-persona-removal-order-his-yes-2026-11-22 -->,
its additions the same night <!-- CEO-OK: b85-amendment-three-decisions-his-yes-2026-11-22 -->; his order to build
from zero on 2026-11-29 and 30 <!-- CEO-OK: built-from-zero-nothing-of-the-earlier-build-2026-11-30 -->. Where the
later order contradicts the earlier yes, the earlier text is gone (LAW A).

1. **Built from zero** — one chain in a schema of its own; nothing of an earlier build is read, carried, repaired or
   moved. This replaces the first decision of 22 November, "a new chain beside the old one".
2. **Two resident processes** — the engine, and the outbox executor alone with the outward credentials. (Three since
   decision 8.)
3. **Nothing cuts a running job** (his word of 2026-10-28): starting is limited per lane, a failed check returns the
   part to its owner, stop and cancel are his and the owner's requests.
4. **One runner.** Patterns and line cards — versioned, undoable — are run by the one engine.
5. **The order: one whole job first, thin**, then each part to its full contract.
6. **The workers are agents in seats, without personas** <!-- CEO-OK: personas-removed-workers-are-agents-2026-11-22 -->;
   departments stay.
7. **Only work he praised may become an example or a pattern.**
8. **A third resident process, the intake**, alone with the credentials that read the outside (N.5); its worth is
   shown at stage 1 with one real reader.
9. **No standing spend rule now; the door is left open.** Paid generation waits for his click on the job's card
   (B43, 2026-10-18); a service turns to a standing rule only by one word of his (N.6).
10. **Pausing or lowering an advertisement's spend does not wait for his click**; launching, raising and moving a
    budget stay gated (N.6, B28).
11. **A conversation may be deleted for good** (C52; §2 A). <!-- CEO-OK: board-reordered-on-the-foundation-six-decisions-his-yes-2026-11-22 -->

**What this rewrite adds or changes beyond the wording — the lead's, for his one yes:**

- a. **Stage 5 is the first install and the key turn.** Nothing is moved; there is no archive and no earlier system
  to fall back to — the way back from a bad change is the backup's restore.
- b. **Stage 4 is "what joins".** The voice line, HR's lines and the revenue cycle are new work of their own rows;
  nothing is ported.
- c. **The contracts live in one short living text per subject, beside the code** (§2 L); the removed spec files are
  not rebuilt.
- d. **His nineteen control areas each have a named home and a stage** (§2 O); every change of his is audited and,
  where the thing allows, undoable, a sentence that changes many things being one change set; pause, maintenance
  and the emergency stop are defined (§2 F).
- e. **The halal screen's mechanism** — refuse what is clearly inside his categories, bring every doubt to him,
  remember his ruling (§2 H). The boundaries themselves are not touched.
- f. **Sign-up is closed on every instance; one sign-in, his** (§2 A).
- g. **The joining contract knows two kinds** — the offices that sell work and the Trade Office that sells goods —
  and the Trade Office's plan is read against it before stage 2 (§2 M).
- h. **The one shared standing text every agent carries** is written from his wishes and shown to him at stage 1
  (§2 I).
- i. **Compaction of our own is built only if §3's measurement asks for it.**
- j. **The folder's tree is tidied beside stage 0's last pieces; the history is replaced after stage 0 closes** (§6).

Not asked now: the order of the board's rows on these stages — `reorder/ORDER.md` stands as he approved it.

## 11. Not in this job

Hamza's hands (B64, B41), the V2 memory (B87), the voice line (B12), the studios' records (B43, B84), the Trade
Office (B88), the revenue cycles (B83), HR's daily lines, Hermes (B09–B11), the backup (B72), the dashboard (B32,
B81), the holding building on itself (B86), the rival synthesis (B22). B69 stays its own row. Each stands on what
this job builds.
