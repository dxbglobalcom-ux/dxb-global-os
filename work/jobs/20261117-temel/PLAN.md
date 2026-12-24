# B85 — the foundation: the design, and the build from zero

The foundation's plan as rewritten on 2026-12-07 for a build from zero, on his order (ledger
`built-from-zero-nothing-of-the-earlier-build-2026-11-30`; the boundary stands in the core, §2). It replaces the plan
of 2026-11-22, which drew the same target as a new system set beside an earlier one. The target — §1 to §4 — is that
plan's, as he approved it and as its blind audits and the rival synthesis shaped it; what changed is everything that
leaned on the earlier build: nothing is carried, read as a contract, repaired or moved. The blind audits of this
rewrite lie in `zero/` (`ASTRA.raw`, `fable-audit.md`; what each found and what was done with it: `zero/WEIGHED.md`;
the audited draft: `zero/blind/PLAN.md`). What is not measured is marked UNVERIFIED and listed in §8. A sentence marked
**[lead, 2026-12-07]** is this rewrite's own addition, listed for his yes in §10. A sentence marked **[1b]** entered
with the adaptation of 2026-12-08, written before stage 1 was cut: his rulings of 2026-12-07 evening and night, and
what the board's rows ask since the scan of 2026-11-22 (`stage-1/rescan/WEIGHED.md`; listed in §10, landed in §13).
A sentence marked **[1c]** entered with the adaptation of 2026-12-09, written before stage 1's shape was built, on
his order of that night that the board's earning work must fit the foundation: every earning method of the board
and of the revenue list was read at its source against this plan (`stage-1/adapt-1c/`; listed in §10, landed in §13).
A sentence marked **[1d]** entered with the contract of stage 1's piece 17 on 2026-12-09, under the same order: what
the writing of the shape's first tables decided that this plan had left open (`stage-1/piece-17/SPEC.md`; listed in
§10, item u).
A sentence marked **[1e]** entered with the contract of stage 1's piece 18 on 2026-12-09, under the same order: what
the writing of who works, the menu and the register decided that this plan had left open
(`stage-1/piece-18/SPEC.md`; listed in §10, item v).
A sentence marked **[1g]** entered with the contract of stage 1's piece 19 on 2026-12-09, built 2026-12-14, under
the same order: what the writing of the two guards, the events, the alerts and the one writer decided that this
plan had left open (`stage-1/piece-19/SPEC.md`; listed in §10, item w).
A sentence marked **[1f]** entered on 2026-12-14 on his word <!-- CEO-OK: holding-checker-from-a-different-maker-2026-12-14 -->: a piece's
checker comes from a different model maker than its author (§4, rule 3).

A sentence marked **[1h]** entered with the contract of stage 1's piece 20 on 2026-12-15, under the same order: what
the writing of jobs, parts and the law decided that this plan had left open (`stage-1/piece-20/SPEC.md`; listed in
§10, item x).
A sentence marked **[1i]** entered with the contract of stage 1's piece 21 on 2026-12-16, under the same order: the two
words, *run* and *attempt*, and the lease counted in the engine's looks.
A sentence marked **[1j]** entered with the contract of stage 1's piece 22 on 2026-12-16, under the same order: how a
worker asks its desk, and that no other desk can be named. One marked **[1k]** entered with piece 23's the same day: whose memory a job reaches. One marked **[1l]** with piece 24's on 2026-12-17: what a job is born on. One marked **[1m]** with piece 25's the same day: how the halal screen asks and refuses.

**[1n]** is the named change of 2026-12-17 on finishing work and handing it on (§2 N.13 and §10 ac).
**[1o]** is the 2026-12-25 adaptation for professional expertise, visual work and continuity across models (§4.1 and §10 ad).

## 0. What this is, in one paragraph

The holding's operating system is written from zero. There is no earlier code, schema, test or data to read, to carry
or to move, and none is looked for: every contract comes from what he wants of the holding
(`ceo/00-CEO-WISHES.md`, his directives, the ledger of his decisions), from this design, and from
what the build itself measures. Three roots hold nearly every table and every writer, and the design is drawn from
them whole: **the holding has a shape in the data** — every business row knows its company and, where there is one,
its client; **everyone who acts is somebody** — one principal per actor, known to the database and allowed at the
door it passes; **the unit of work is the job** — with its owner, its client, its company, its desk and its money. On
these: one door for each kind of act, an engine that wakes on events and keeps no truth in memory, state changes
written together with their events, and contexts kept small by structure.

**What stands today** (stage 0, its fourteen pieces; `stage-0/BUILD.md` keeps each piece's record): the foundation's own
bench — a disposable local platform stack with the real sign-in and broadcast; the test lock; the chain's runner with
its schema, functions and reference passes; the five roles and the schema `os`; the snapshot, the rows text, the
outside text and the separation text with their proofs (a clean install, upgraded equals clean, rows kept, nothing
changed outside); `os.liveness` and its beat door; the broadcast's door on a private `os:` topic; the clock in
`os_clock`; the report of additions; the seat's trial; the bench command and the auditor's read login; the chain's
contract text (`foundation/contracts/the-chain.md`). Seven schema files and two door functions; twelve locks green;
`BENCH_GREEN` at `3aeee3e7` (2026-12-08, nothing held — `stage-0/piece-14/SPEC.md` §7). Nothing of it
is for his eye: the first living screen is stage 1's.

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
- **It rebuilds and it upgrades.** On the bench one command builds an empty database to the full schema (the
  company's install has its own entry and three steps — §6, stage 5); a test rebuilds from
  nothing and compares with the committed snapshot; a second proves a failed file leaves nothing behind; a third
  upgrades a populated database from one version to the next.
- **Conventions:** uuid keys for entities, identity bigint for logs, numeric money, timestamptz, CHECKed text
  vocabularies, validated FKs with NO ACTION by default. An index goes under a FK where a query or a delete path needs
  it (measured, not by rule). No cascade out of a log or a dedupe record. A jsonb column that carries a contract gets a
  shape check or becomes columns.
- **Append-only is enforced for everyone**, the owner included, TRUNCATE too. **[1g]** The mechanism is a trigger
  that fires always and calls one of two guards: one refuses a log's UPDATE, DELETE and TRUNCATE as a statement;
  the other holds named columns of a row fixed once written and an end written once, never ahead — and a key onto
  a table so guarded is ON DELETE RESTRICT. It holds every statement that writes rows; a statement that changes
  the table itself stays the owner's, and no door holds one. Nothing deletes history: "remove from
  my list" hides a row from his list and leaves the record; retention is not built now, and when a log needs it a
  whole period moves to the archive by a versioned change. The one exception is a conversation he orders deleted
  (C52): the conversation, its turns and its share of the day summary are removed, the deletion itself is one audit
  line with its count, and the job with its brief, approvals and money rows stay
  <!-- CEO-OK: board-reordered-on-the-foundation-six-decisions-his-yes-2026-11-22 -->. **[1b · C52]** What the
  holding learned from it and already keeps as memory stays too, unless he says that goes as well (the same yes;
  the boundary as the order file drew it). Tests do not sweep rows: each
  creates a company of its own and asserts inside it. A person's data — a client's contact, a shop's buyer — sits
  in columns that can be blanked by one audited door while the row and its money stay (a tombstone), so a lawful
  request to erase can be met without breaking append-only.
- **Roles** are created by the chain: an owner role with no login; one login per resident service with EXECUTE on its
  doors only; the dashboard as `authenticated`; the read role. No role with RLS bypass serves at runtime. Set-up acts
  of the owner and the behaviour of service roles are tested apart. *Adapted by what stage 0 measured (piece 10):*
  the clock's library speaks its own SQL to its own tables, so the engine's login holds eighteen narrow rights in
  `os_clock` and nowhere else; in `os` the rule stands whole, and a library upgrade is never a login's. Each
  service holds a connection pool of its own login; the code's types are generated from the schema.
- **Sign-up is closed on every instance the chain serves** **[lead, 2026-12-07]**. Stage 0 found it open on the bench
  (piece 9): whoever holds the public key and reaches the API would be a signed-in client. One human signs in — he;
  a read policy admits his principal, not "every signed-in client". Sign-up is the platform's setting, so the install sets it and every other way an
  account can be made — anonymous, a one-time code, an invitation, the platform's admin key — is closed or held
  by the install step alone. Stage 1's identity piece does it on the bench and turns the case that today holds it
  as OPEN. It follows that a client's own workspace (wishes §7, the social-media department) is not a sign-in to
  this instance; where clients sign in is designed with that office. **[1b · B32]** The guest of the entrance —
  someone who is shown a set dashboard and can press nothing, and later his own staff (his note of 2026-11-28, B32)
  — is designed with the entrance, which is drawn last (B32). A separate copy shown with example data stays inside
  what he approved; a second identity on a real instance, or anyone else's sight of real data, is his decision,
  asked with the entrance. One human signs in.
- **Construction and company are separate instances** (wishes §14). The bench's guard refuses every database the
  bench did not make; nothing of the construction — no test, no test row, no stale item — ever connects to the
  company's instance.

### B. The holding's shape

`companies` (the holding itself, and each unit that has its own clients, channels and money — a legal
company or a brand, flagged which; currency, jurisdiction), `clients` (a company's) with their `contacts` (a
party's people — a client's first — and which of them may speak for it — N.5), `channels` (a company's shop front or account on a
platform — its own site, a marketplace, TikTok, Instagram, a mailbox; each row says its platform, the country it is
opened and run in where that is said, and whose account it is; who pays is a dated fact beside its use — N.6, below **[1c]**), `projects` (a company's; they gather jobs and lines
under a budget and an objective), the deal's chain (N.10), then the shared org: `departments` (a cupboard of skills, checklists, examples
and lessons — no head on a job's path), `agents`, the library, tools, settings. The shared org is the holding's and its slugs are unique in the holding; what a company owns —
clients, projects — is unique inside that company; a channel is one row in the holding, whoever uses it (below). A job's client must belong to the job's company, and every row hanging from a job carries the same
company — by composite keys, so the database refuses a mismatch. One truth each for a tool (one row that pins and library entries point at) and an agent's status. An agent's home
department and an additional assignment in another department are two facts with different meaning and both stay, with
start and the decision they came from.

**[1d]** The holding's own row is a third kind beside the legal company and the brand — `holding`, one row — and
no legal fact is written for it: no record names the holding's legal person, its country or the currency it
reports in. Its legal person, the day he names one, is a legal company's row that the holding's own dated home
points at, exactly as a brand's does; until then what "the holding itself" sells is the holding's row's and names no
legal seller (asked of him with stage 3). No tree is kept: a unit carries no parent, since who sells for whom is never read off one, and a
grouping of units arrives as a column when a screen or a total needs it. A client's relationship and its row of
`clients` stand only together, under one key; a channel's use and a contact's authority each carry a second key
— with the company, with the relationship — so that what later hangs on them is refused a mismatch by the
database (`stage-1/piece-17/SPEC.md` §2).

**[1e]** An agent is one worker in one seat, and a seat role is a kind of seat: two checkers of one office are two
agents of one seat role. An agent's seat role is not meant to change — a part names its seat role and its named
agent under one key — so a promotion, or any move to another kind of seat, is a new agent's row with a new
principal, linked to the old one by the lifecycle door; a transfer, a suspension, an archiving change the row. The
home department is a column, and its start and the decision it came from are the event of the door that sets it;
the additional assignment is a dated table that arrives with that door. A seat role's wall is one of two words,
`walled` or `unwalled`, and a tool says its `reach` — `door`, or `machine` for a shell or a file tool, whoever
serves it: a column of data on the tool's row, beside "tool tags", which stay a vocabulary the code owns. The
database holds that no grant row pairs an unwalled seat role with a tool declared `machine`; what a seat really
reaches is the runner's to hold. "Unclear" is not a row of the menu — a row of the menu has an owning seat role —
and a job says it by having no type, and then pins no book. A book is a job type's, a row is one signed version of
it, and the version in force is the highest; a row is fixed whole once written, and a changed list of needs is a
new version. The register is a maker and its models; "tier floor" is read as the model's tier, a rank given with
gaps in which a floor is said and "equal" and "weaker" are judged, empty until the model has been measured. A name
of the holding's own org — a department's, a seat role's, an agent's — is given once and shown as given; the
menu's card is named in both locales. The code's types are generated at their first consumer (piece 33), by the
package that already reads the catalogue.

**Everyone the holding deals with by name is a party, and an account is one row whoever uses it [1c].** The earning
rows need more outsiders than clients, and more accounts than a company's own (`stage-1/adapt-1c/WEIGHED.md`).
- `parties`: one row in the holding per outside person or organisation it deals with by name and manages a
  relationship or an authority with — a client, a partner store, a supplier, a platform or provider that pays or
  is paid, a programme, a creator, an expert, an adviser, the person or firm in whose name an account is opened.
  The party is the holding's, like the rest of the shared org, because the same outsider meets several of its
  companies: the partner store of a trade brand that orders a site from the holding is one party, and a platform
  is one party for every company that sells on it. **What a company has with a party is a relationship row** that
  carries the company, its kind and its dates; several run side by side, and a contact speaks for a party only in
  the capacity that relationship gives.
- `clients` is the client relationship — one per company and party — and stays the row the boundary hangs on
  (§2 C): every client column points at it, with the company in the key. **A client is a party with whom the
  company has, or seeks, a deal or a commitment in its own name**: a tenant, a sponsor, a chain that buys
  wholesale under a contract are clients though no job is made for them. A prospect is the client record's
  earlier state (the web office's own sentence, `board/rows/B84.md:157-158`), and the state — prospect,
  active, former — is read from the client's deals and commitments, never set by hand, so nothing is copied at a
  signing and nothing can disagree with the deal. `contacts` are a party's people.
- **Not a party: an audience** — people known only through an office's order, subscription or list: a shop's
  buyers, a list's subscribers, a hosted product's users, callers, applicants, and a client's own customers. They
  are personal data in the office's own records (M, item 4), inside the company's boundary and, for a client's
  customers, that client's as it stood at the event; erasable by §2 A's tombstone. One of them with whom a named
  relationship begins becomes a party by a door that opens that relationship and nothing more — it widens nobody's
  reach into the earlier personal data.
- A **channel** is one real account or front on a platform — through which a company sells, publishes, is
  reached, spends, measures or is paid: a site or domain, a marketplace store, a social account, a mailbox, a
  messaging or tracking number, an advertising account, a payment or payout account, a publishing or affiliate
  account, a search or analytics property, a calendar. It is one row in the holding, identified by its platform
  and the platform's own stable name for it, with its kind, the country it is opened and run in, and **its
  holder** — a company of the holding, or a party: the client whose account it is, the partner or the person in
  whose name it is opened. **Who may use it is a separate, dated row — a channel's use:** the company, the client
  it serves where it serves one (or the company's own work, said as such), and what the company is on it — owner,
  manager or staff seat, reader. Every door derives its scope from the use and never from the holder: two clients
  of one company never reach each other's calendar; one payout account that serves three brands is one row with
  three uses, so the same payout cannot be booked twice; a job of one company acts on another company's channel
  only through a use that names it (§2 C: shared by grant); when a lead site's tenant changes, the old use ends
  and a new one starts, and each event keeps the client of the use in force at its time. A reader's source row
  (N.5) and the account an outward act names point at a channel; no credential is in the row. The kinds are a
  vocabulary the code owns.
- **Money on an account is stage 3's, as dated facts beside the use, not columns of the first table:** who pays
  the platform's bill; who collects, and on whose behalf — the company's own takings, the holder's own money
  (a clinic's patients pay the clinic: nothing is owed), or the holder collecting for the company (a partner's
  store: a receivable, §2 J); and who the seller of record is — the company, a partner, a merchant of record, the
  company as publisher. A channel that has no money has none of them.
- A **brand's home legal company** — the one that contracts, invoices and is paid for it — is a dated fact on the
  brand that points at a legal company and never at another brand, and never read off the tree. It may be absent:
  a brand can be planned before the rows say who sells for it (the Trade Office's papers do not yet), and the money
  doors of stage 3 refuse a sale that names no seller. The seller, the publisher and the payee of one sale are
  pinned on that sale's own rows, so a later change of company rewrites no royalty's history.
- With the money records (stage 3), two more rows of the shape. **The catalogue** (`offerings`): what a company
  sells, one row each — a package, a one-time service, a plan, a digital product, a title, goods, the rent of a
  site, a placement, a licence it grants, a service priced by use — with the office it belongs to and its price
  terms (§2 J). His price policy is rows on it — the list price by currency and market, the floor, what a seat
  may discount alone — so "an offer inside the price policy" (§2 H) is checked by code; a price change is a new
  row and the old one stays. An office's own records extend a catalogue row — stock, files, editions, listings,
  a listing's own price — and never repeat it. **The rights a party gave** (`rights`): a licence with or without a
  commercial right, a consent (a voice, a face, the contract clause that lets a lesson be kept), a written
  authority to open and run an account in the party's name, an access as manager — each with its scope, its
  evidence document, its dates and its withdrawal. An act that rests on one names it and is stopped without one in force — at the act
  itself, the cloning of a voice as much as the delivery of the film — by a check the job's class fixes (§4,
  rule 3; gate material, written with part 13), never by a model's impression. Material the holding made itself
  needs no row; a licence the holding grants to others is a catalogue row it sells, not a right it holds. Consent to be contacted and its refusal are one source
  the outward door's classifier reads: an opt-out binds every office and every company of the holding.

**His examples, walked through the rows.** The clothing company is a company; each place it sells is one of its
channels; watching and running a channel is a line with a standing owner, whose runs are jobs; a sale books revenue
on the company, the channel's account and the order. The phone-accessory brand is a company row flagged as a brand,
with its own site as a channel. Outlet Euro is a company row flagged as a brand; each of its accounts — one per country and platform, each with its own e-mail — is a channel, and a shop's buyer is a customer on an order in the office's own records (M), not a client with a deal. The web studio, the media studio and the advertising agency are cupboards of staff
(departments) and job types on the menu; the clients they serve and the money they earn belong to the company that
sells — the holding itself today, a company of its own the day he founds one, by one row. A mail to the holding is
an inbound message on a mailbox channel, sorted by Reception to the account's owner, to sales or to Hamza; the job
opens at the signed deal. The client site with three designs is one job with four artifact versions (D).
**[1c]** An agency client's Instagram and its advertising account are channels whose holder is that client, used
by the selling company for that client; the client pays the platform, so that spend is no expense of the holding
(N.6). A lead site is a channel a company of the holding holds, its tracking number another; the tenant is a
client whose rent is a commitment naming the site, and when the tenant changes the site's history stays on the
channel while each call keeps the tenant of its day. A book is a catalogue row; its sales arrive as the
marketplace's statement on the publishing account, less the withholding that the publishing company's seat brings
(§2 J). A partner's store account that sells Outlet Euro's goods is a channel held by that partner and used by
Outlet Euro: the platform pays the partner, and what the partner owes is a receivable until it is settled. A film
the studio makes for Outlet Euro's own product is Outlet Euro's job with no client.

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
  **[1c] A job with no client has a scope of its own, said once for every door:** it reaches the company's own
  material — rows that carry the company and no client — and what a grant shares, and never a client's desk,
  card, memory, channel or office rows; a client's job reaches the company's own material only by grant. An
  absent client matches nothing: it is never "any client". The same rule holds for a line, a channel's use, a
  money feed, a memory entry and an office's records (M, item 4).
- A seat's runtime starts no worker the run does not record: the runtime's own sub-agents are off, and a separate
  hand — a specialist for a part that does not depend on the rest (§4, rule 2 **[1b]**) — is called through the
  desk, where it shows by name with its cost (wishes §7).
- An agent holds no database login and no credentials. The tool door runs inside the seat runner's own process, bound
  to the run in code the model cannot reach (the session runtime's in-process tool server; tried at stage 0 — piece 12:
  the binding lives in the handler's closure and nothing the model writes moves it; a server is replaced only by
  removing it first, or re-bound in code). No tool lets a seat close a part that waits on an approval, create a department or name another actor.
  A tool answers with a short text, not a whole row. A grant is published whole or not at all — a revoked grant
  cannot outlive an interrupted publish. Work that a tool's check opens (a tool found locked or failing) is born
  at the birth door like any other.
- Every child process — a seat's session, the auditor's command-line run — starts from an allow-list of named
  variables: no database URL, no outward key. Measured at piece 12: the seat's shell holds none of the runner's
  variables beyond the list, the runtime adds its own (a messaging token and socket among them), and the list alone
  does not stop a shell from reading the runner's environment through `/proc` — the wall below must.
- **[0b · B41] A seat's own shell and file tools run inside a sandbox set per seat role:** its part's working folder
  writable, the repository and the construction's home write-denied, secrets read-denied, no route to either
  database. A seat role without the sandbox is given no shell and no file tool. An artifact is a file: without this
  wall a shell reaches it past every door check above. Built at stage 1, before the trial of a seat asking for
  another client's desk; stage 0's piece 12 reports what the bare seat can reach. *Named adaptation, 2026-12-17, piece 32:*
  the repository, the construction's home and the secrets are not denied, they are *not there*; the part's working folder
  is writable by the hands alone, the session itself sees an empty one; a seat role without the wall has a session and no hand.

### D. The work model

- `jobs`: company, client, job type (the menu, with "unclear"), the door it came through, the giver, the owner, the
  value tier, its priority, the pattern and book versions it started on (fixed for its life), due date, status
  (`received → routed → working ⇄ waiting`, then `delivered → closed` for a client or directly `closed` for
  a completed internal order under **[1n]** N.13, with `cancelled` and `failed` available as before) and what it waits on.
  **[1c]** A job's client is optional — a line's run on the company's own channel, a film for the company's own
  product, has none — and its scope is then the company's own (§2 C). **The birth door decides on the commission,
  not on a state:** a job for a client is born only on that client's signed deal or running commitment, or under
  his rule on work before a deal; a job with no client is born only through an inside door — his order, a line's
  run, an owner's part — so an outsider's request never passes as the company's own work. His rule on work before
  a deal is seeded for his look with stage 2's rules from what he already ruled — a writing sample, the
  thirty-seven-dollar sample site and at most five improved photographs are allowed, no trial film (`library/REVENUE-OPPORTUNITIES.md:323`,
  İ6); until then the door stays closed, as a default and not as his decision. A job that is a line's run names
  that line by a key that carries the company, and keeps as its own the client the line had at its birth, so a
  later change of the line moves no old job. That key arrives with `lines` (stage 2) and the key to the catalogue
  row a job makes or serves with stage 3 — each an added, empty-able column over rows that stand, which §2 A's
  discipline carries; no key of the first tables changes for them.
- **One birth door for every producer** — Hamza, Reception, the clock and a line, the revenue engine: `job_open`
  takes the source's own key, so the same mail or the same discovery never opens two jobs, and the job, its brief and
  its first parts are born together or not at all. **[1l]** *Named adaptations, 2026-12-17, piece 24:* a key is unique within the numbering it belongs to (a mailbox's, a subscriber's own system's), said by a row of `message_sources` and never guessed from the sender, so two firms' order 42 are two jobs and one mailbox's 42 is one; what a job was born on (deal, source, use, authority, giver, digest) is a row of its own, `job_births`, kept whole; a type's first parts are rows of the type, so that no caller can forget a check; the giver's words are the brief alone, and what the holding holds itself to (`terms`) and what it remembers of the client (`card`) are entries of their own; a need names the seat role that has it, holds a job only while a part of it is open, and a version's needs are closed when it is signed. **[0b · B64]** The halal screen's part is the
  job's first, and no other part begins before it has said what it found (§2 H). **[1m]** *Named adaptation, 2026-12-17,
  piece 25:* the job is born and then read, for what reads an order is a worker, and a worker has a run, a limit and an end
  only inside a job; a job the screen refused before any work gives its signed deal back, so a corrected order opens another.
- **What a job starts with is decided from separate inputs** — its type, its value tier, whether a registered pattern
  exists, the door it came through, whether it goes to a client — as the rules of work say (§4): a simple job runs its pattern; a
  normal one gets a plan; a valuable one two plans and a blind audit, and plans only its difference when its type is
  known; a registered client's mail reaches the account's owner and a job opens at the signed deal; a routine client
  message, a new site and client-bound work of unknown class get different checks.
- `parts`: one table for what a seat does (plan, work, check, walk), what the studio's hands do and what Hermes does;
  lane, seat role, the named agent when the call sheet names one, attempts and their cap. `part_dependencies` is the
  only place a dependency lives. **[1l]** It is written at a part's opening alone: what the new part needs, and which waiting parts shall need it, so that a check the class fixed at the birth waits for work opened later.
- `artifacts`: what a job produces, versioned. A version is immutable: its bytes are kept under their hash in the
  artifact store and never rewritten — a file changed in a working folder after an approval is another version. The
  sender delivers the bytes of the released hash, verified at sending. A check, the CEO's choice, an approval and a
  delivery each name the artifact version they are about; a changed version is checked again. (Three designs, his pick,
  the merged version, the one delivered: four traceable rows.) *Named adaptation, 2026-12-17, piece 26:* a check, his
  choice, his verdict and a client's approval are the four records of piece 26; the release's record comes with its one
  writer, the decision door of piece 27, keyed onto the version and its hash, so "the one delivered" is proven at 26 as a
  version that can be named with its hash, and its delivery at 27 and 41.
- **His verdict** is a record on an artifact version: his words verbatim, the date, and a level only his word
  sets. A version he has not looked at carries none.
- **The desk**: `desk_entries`, append-only — the brief (the giver's words verbatim, the "done" criteria, the value
  tier, the expected output and its success measure, the budget estimate, the due date), the plan, each decision, each part's spec and result, check notes, handovers, open items. It is written
  whole and read in slices (§3): `desk_read(job, part)` — code, not a model — assembles what a seat needs and is
  allowed, inside a budget. **[1j]** *Named adaptation, 2026-12-16, piece 22:* it is asked by the run,
  `desk_read(run, budget)`: the run says which job and part. An entry is known by its number on its own desk, so another
  job's entry — another client's or the same client's — cannot be named, as an input or otherwise, and "refused without a grant" is
  true of every one; what lasts beyond a job goes through memory. What a slice left out is found by a second door,
  `desk_headlines`, and opened one entry at a time by `desk_open`. A reading sends no "look" (N.2): it changes nothing a screen shows.
- `runs` and `run_attempts` (G); `tool_calls` with outcome and duration.
- `job_types`, `job_patterns` (versioned), `inbound_messages`, one conversation store for chat and voice.
- `lines`: the line card — recurring work with its standing owner, schedule or event, budget, target and autonomy
  step; every change a new version, audited, undoable; its owner may change its definition inside the limits he
  drew. A line's run is a job. One engine runs jobs, patterns and lines; there is no second runner.
  **[1c]** A line carries its company and, where there is one, the client it serves, the channel it runs and the
  catalogue row it sells: a client's monthly package, a store account's selling, a title's weekly radar are each
  a line. His word opens a new way of earning (the core, §2); a line under a way he opened — the package a signed
  deal sold, the next title of a running book line — is born by that deal or by its owner and is not asked again.
  The register of the ways themselves, with what waits for his look, is the revenue cycle's (B83, stage 4), and a
  line names its way once that register stands.
- **The law.** `part_transition` and `job_transition` hold the allowed moves; a status column refuses any other
  write. A job cannot be delivered or closed while a mandatory part or check is open or failed, or while it waits on a
  choice. A part whose dependency failed is blocked with an event — it does not wait for ever, and a removed
  dependency never counts as met.
  **[1h]** "Refuses any other write" is held in two parts: the database refuses a status, for everyone, unless the
  same transaction wrote the event of exactly that move; that no code but the two doors writes one is held by
  reading the files. A wait ends only by the record it waits for: each piece that brings such a record — a need, his
  ruling, his choice, the client's approval, his release — brings its condition into the door. No part is worked
  before its job is routed, and none moves after its job has ended. *Named adaptation, 2026-12-17, piece 26:* a wait on
  his choice or a client's approval begins with a recorded question and ends when the job's newest question of that kind
  is answered, a no too, judged under the job's lock by the law and by the sweep, which alone resumes it; no key ties the
  job's wait to the record and no resume names its wait, for the records are kept whole and a late resume meets a job at
  work, a new question without its answer, or a wait that is truly over. The whole job waits, beside the part that holds
  what depends on the answer. **[1n]** One receipt proves one sending. The completion conditions for the whole
  job and the transfer of accepted work between jobs are in N.13.

### E. What the system tells

- `events`: one row per state change — time, company, job, part, run, actor, a type from the closed catalogue, a
  small payload without content — written by the door that changes the state.
  **[1g]** The door writes it through one internal writer, which also says "look" and raises the alert when asked;
  an alert is a row that names its event and repeats nothing of it. An event's job, part and run arrive as columns
  with their tables (pieces 20, 21). "Without content" is held as a shape — a flat object of short values, 1,024
  bytes at most — and, beyond the shape, by each door's contract.
- **The state rows are the truth; the trail is the record and the wake.** Nothing derives state by tailing events:
  the engine is woken and reads the state; a live surface gets a notification that means "look" and, after a
  disconnect, reads the current state again. No replay and no cursor for a live surface; reading a closed
  period's trail in order is a report over finished rows (N.2). If a consumer ever has to
  follow the trail itself, it reads in commit-safe order; that is not built now.
- The engine's own state is rows: open runs, each seat idle or working and on what, when the engine last looked and
  when it wakes next.

### F. The engine (the resident runtime)

- **Three resident processes:** the engine (claims parts, runs seats, the clock), the outbox executor (alone with
  the outward credentials) and the intake (alone with the credentials that read the outside — N.5). The voice daemon, when B12 builds it, is a process of its own. Each starts after the database and restarts by itself.
- **Wake.** The engine LISTENs; a sweep once a minute covers a lost notification — one query, no model. *Named adaptation,
  2026-12-17, piece 33:* every thirty seconds; the engine has no pool of its own, and an old or missing reading of the window
  lets one seat in and raises no alert by itself (33b raises it where it held a ready part back).
- **Ownership protocol.** (**[1i]** *Named adaptation, 2026-12-16, piece 21: one taking of a part is a* run*, one call of a
  model inside it an* attempt*; where this plan says "the part's current attempt" of a claim, a lease or the cap, it is
  the part's open run. The lease is counted in the engine's looks — four since the worker's last beat — and never in
  time, so a sleep or an outage cannot be taken for a silence.*) The first claim is atomic. Every claim creates a new attempt (its run); renewing the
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
  `blocked` with an alert. Time the engine itself was down or the machine asleep, and time under his stop, count
  toward no attempt. A control row that cannot be read, or an escalation that fails, refuses and alerts.
- **The clock.** pg-boss runs system routines only. A routine is handed the period it runs for, records it, and
  catches up each missed period once — never the same day three times.
- **His stop** **[lead, 2026-12-07]** — wishes §4: "global pause, maintenance and emergency controls are always at
  hand". One row that only his door sets, read by the engine before every claim, by the executor before every act
  and by a seat's own step in the world before each step that acts (§2 H, the second way) — on every way an act
  is carried out the stop applies before the last outward effect, and an act a provider already accepted stays
  "to be reconciled"; the model door, the intake's readers and the clock's routines read it too: **pause** — no new part starts, what runs finishes; **maintenance** — pause, and every surface says so;
  **emergency stop** — no claim, no outward act, and every running seat receives the same stop request a job's stop
  sends; what was in flight is on the desk and continues when he lifts it. Stopping and restarting one job, one line
  or one pattern are the same control requests, without code. A seat that does not end on the request is ended by its
  runner. Any of his channels may set a stop — Hamza on his word too; only his own principal lifts one. And one
  stop needs nothing that can itself be the fault: stopping the services' units on the machine, written down for
  him as one action. Tried at stage 2: a stop and a restart at the same moment; a stop that arrives between a
  seat's classified step and its act.

### G. The model door

Every carrier of a model passes it: the session runtime, the key-holding proxy, embeddings, the auditor's
command-line run. A run is opened before any call — no run row, no call. One router (rules in the database; the
master's choice of brain and effort per part with its reason; the per-employee floor). Each provider attempt is its
own `run_attempts` row with its model, outcome, tokens and cost, so a failed primary's spend and the reason for the
switch are never lost; a model with no price is "cost unknown", never 0 (wishes §10). `is_error` is a failure. The
backup pair is written by role, never a weaker model; both down, a checker's fall-back and Hermes waiting are three
distinct outcomes. The holding works with Anthropic's and OpenAI's models today and is not bound to two — other model companies may be
added, as a brain or as a helper worker, each through the model register (wishes §10; his word of 2026-12-07
<!-- CEO-OK: model-companies-not-limited-to-two-others-may-be-added-2026-12-07 -->): a seat on a
subscription runs through the session runtime, and whatever needs a provider key runs through one proxy that alone
holds the keys and listens on the loopback only — installed new with the door; the stack file names the tool once
that file is rewritten to what stands (`zero/RECORDS.md`). A provider key spends from a prepaid balance with
automatic top-up off: a seat that loops on a key route stops at the balance, and a top-up is money out at his
click (N.6). The door's contract holds on every maker's runtime in use — a run bound in code, isolation, usage, handover —
because a failed model's work moves to another maker's (§8). A ruler in the battery fails when a model is called anywhere else.

**[0b · B08] One model register.** The router chooses only from it — his policy reference data (§2 A): each model's
status (testing, active, banned, retired) and its tier floor. Routing rules, the per-employee choice and every
attempt name a register row; the model door refuses a model that is not active. The register arrives at stage 1;
the door that adds a model, with B08.

**Adding a model or a model company is one act of his** (wishes §10; his word of 2026-12-07
<!-- CEO-OK: models-added-easily-by-him-or-hamza-and-folder-tree-his-yes-2026-12-07 -->; a registered adaptation of this section). The door's code names no company: a maker is a row,
and so is each of its models. A model of a maker already connected is added as a register row — on his screen or by
a sentence to Hamza — and enters as `testing`. A new company is connected once, by one of two connectors that are
configuration and not new code in the door: a key route through the one proxy, or a subscription through that
maker's own session runtime, bound the way the holding's own are. A subscription connector is accepted only when it
holds the door's contract — a run bound in code, isolation, usage, handover — and is measured for the seat it is
meant for before a seat rests on it (§8 item 19); where a maker offers no runtime that can be driven so, its models
come by key. The sign-in or the key is his identity step and a paid plan is his click (§2 H); everything up to that
click is prepared for him. The thin register arrives at stage 1; this adding door at stage 2, with B08.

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
- **The quality gate** is code in the seat runner that no flag skips: a part cannot be reported done unless its
  result names what was made, where it lies and how it was checked, and the checks its job's class fixes exist as
  parts (§4, rule 3); a result without them is refused and the part stays its owner's. It judges nothing itself —
  the judging is the check parts'.
- **His word against a rule has one door** **[lead, 2026-12-07]** (wishes §4: "this covers every rule"; his
  decision of 2026-10-14). Wherever a rule of the holding refuses — the gate, the law of jobs and parts, a setting's
  limit, the halal screen — the refusal names its rule; his "go on", after the one warning, is a row that names the
  rule, the one subject and the warning he was given, done once, the rule unchanged. For money, a contract or
  identity it is given on his card.
- **The standing rule [1c].** The board's rows ask in several places for the same thing: an act that stops at him,
  done many times under one yes of his. It is one kind of row in the rule table, written only by his decision
  door — on his card where it concerns money or a contract. **None ships in force:** the gate stands as the core
  has it until he gives a rule, and nothing in this plan gives one.
  - *What it must name, or the door refuses to store it:* the one effect it covers, by the class the classifier
    gives — launching an advertisement is not raising or moving its budget, drawing on a balance is not topping
    it up; its scope — the company and at least one of line, job type, channel, client or party; for money, a cap
    per act and a ceiling per period that the database reserves against, as the card's is (N.6) — an act with no
    enforceable maximum stays gated; the condition that must hold in the records; its expiry.
  - *What it can never cover:* an identity step; a contract or an offer outside his standard contract or outside
    his price policy; his Islamic boundaries; a subject he has marked. These are locked rules, they are evaluated
    first, and a narrower gate of his beats a wider standing rule. A standing rule repeats an act under his
    policy; it never amends the policy.
  - *How an act runs under it:* still a request with its own record and hash, carrying the rule's version, and
    classified *notify* — he is told and sees the running total. The condition, the cap, the ceiling and what is
    left for that one subject — an order is refunded at most what was received for it, a sale is paid to its
    store once — are checked in one transaction with the reservation, and read again at dispatch.
  - *When he withdraws it, or it expires:* a request not yet dispatched returns to gated and frees its
    reservation; one the provider may have accepted stays reserved until reconciled (N.6) and is never repeated
    by itself; what was executed stands.
  - *Where the rows ask for it:* the lift of the delivery gate for a job type that has settled (N.9; wishes §9);
    a service's paid generation after a run of cards (N.6, decision 9); the Trade Office's payment to a partner
    store, which its own paper proposes as one rule for his one approval, and its refund, which that paper says
    goes out at once on his word with a cap if he wants one (`work/jobs/20261130-outlet-euro/KAGIT-TR.md:194-195`)
    — both stay money out and his until he decides in that office's talk (§10 g), where their conditions are set;
    a balance already bought that scheduled checks draw on (`board/rows/B84.md:90`) — its row brings it
    as a named change, as N.6 has it for a paid call that is not generation, and topping the balance up is another
    effect and stays his. An advertisement's
    launch on an account whose bill the client pays is gated today with no exception
    (`board/rows/B28.md:71`, `:140`; decision 10) and stays so: a rule for it would be a new decision of
    his, for the launch alone. Whether an outreach campaign approved once rides the card or a rule is decided at
    its row's rank (N.6).
  - **The client's own word is a different record and never stands in his place.** A post, a sample and a
    revision need an authorised contact's approval of that version (N.5). A reply path that answers a client's
    customers may run on that client's standing instruction, per client and per path
    (`board/rows/B83.md:212-213`); such a reply is routine outward communication and does not come to
    him — unless it promises money out or a contract, which never sends alone.
- **The halal screen — the mechanism** **[lead, 2026-12-07]**; the boundaries are his alone (wishes §12, the core
  §2) and this design neither widens nor narrows them. His rulings are rows that only his door writes; each says
  what it covers, in his words, and its scope; the first set is written from wishes §12 and shown to him, as the
  standing text is, before a live job rests on it. **Two steps.** A code step at every door a subject enters or
  leaves by — the birth door, and the outward door for whatever is published, sent or listed, by its content's hash
  (an office's listing and a partner's product picture pass there too): it matches the subject against his rulings'
  own terms and nothing else. Then, where the code step is silent, a screening part — the first part of a job
  after `received`, so it has a run like any model work — which may only point at a ruling in force that the
  subject matches word for word, or raise the doubt. **Three outcomes, kept apart, each recorded with the
  subject's own source key:** (1) *refused* — the record names the ruling and what matched; it is not pushed in
  front of him, and it is not hidden from him: refusals are a list he can open, and his overturn of one is the
  override door above; (2) *his ruling asked* — whatever needs interpretation stops and comes to him; what he
  answers becomes a ruling only when he says it is one, and a ruling made for one subject applies to that subject —
  a new subject is screened anew; (3) *his one exception* — the override door: done once for that subject, never
  stored as a ruling. No model rules. The protection's own term lists and their test fixtures live in one named
  place that no surface of his shows, and a refusal's record shows him the ruling, not the matched words (wishes
  §12). **[1m]** *Named adaptations, 2026-12-17, piece 25, by his word of that day*
  <!-- CEO-OK: halal-screen-reads-the-sentence-not-the-word-2026-12-17 -->: **the sentence decides and not the word.** No
  word refuses anybody: the code step marks where a term of his list stands, and a worker reads the whole order for what it
  asks. **Two witnesses make a refusal**: his ruling says that its plain case is refused, and the worker quotes the sentence
  that asks for it with a term of that very ruling in it; where they do not agree, where he has allowed the order before or
  work has been done on it, he is asked. So "no model rules" stands for the rulings, which are his alone and which no worker
  makes, widens or ends; whether an order is the plain case of one is read by a worker, inside the rulings he has marked so.
  What names a forbidden thing only to say that it has none, or how bad it is, is clear, and the reason is kept
  <!-- CEO-OK: harm-awareness-work-on-forbidden-subjects-is-done-2026-12-17 -->. Where no ruling of his reaches a job, none is
  born. "What matched" is kept as a term's number and never as its words.
  The screen is not switchable. Measured before a live job rests on it: what it catches, what it wrongly
  refuses, how often it raises a doubt (§8).

### I. Context, prompt assembly and memory's door

- **One assembler**: what never changes first — the seat's card (its role, its tools and data; no character), the standing layer, the job book, the fixed tool set;
  then the desk read taken at the start; then conversation, appended only; last what changes per turn — recalled
  memory, new desk entries, the open-items list. No clock in the standing layer.
- **The standing layer is one shared text** **[lead, 2026-12-07]** — the constitutional discipline and the Islamic
  conduct every agent inherits, Hamza included, with the holding's mission and vision (wishes §0, §7, §12) —
  **[1b · B64, C41]** and with them, on the lead's proposal shown to him with the text (stage 1, E1), its driving
  force and its principle: the four sentences are his and stand as he wrote them, and his K9 sent them to the site
  and to Hamza's briefing — that every seat carries them is the proposal (his K9 of
  2026-11-02 <!-- CEO-OK: rapor2-decisions-his-yes-and-rulings-2026-11-02 -->; the three rewritten on
  2026-11-23 <!-- CEO-OK: holding-mission-vision-principle-rewritten-2026-11-23 -->). It
  reaches every seat on every model word for word from one source, and a gate fails a run whose context lacks it.
  The text is written from his wishes, his directives and the ledger, and shown to him before the first live seat
  reads it (stage 1). Hamza's own name, character and authority, as the wishes file describes them (§6), are his
  identity card and not part of the shared text; whether anything of them changes is his word (asked on
  2026-11-22, not answered). The discipline is enforced at doors, not only by the text: the quality gate, the law
  that an author never approves its own part, the evidence a part's result must name.
- **Memory's write door**: one door; a fixed table says which kind of thing goes to which store; what came from the
  web, a mail or a video is quarantined until checked; a secret is never stored, and a person's data is kept only in entries of the client or customer it belongs to,
  under C's boundary, and cut from anything shared wider; the row
  is the truth and the note file is produced from it, again after a crash; a recall names its kind, and the time and
  cost of what remains on the hot path — the query's embedding — are measured; every entry carries company and
  client, and the recall applies the boundary of C. His personal requests never enter company memory (wishes §11).
  The stores behind the door are the V2 memory's (B87).
  **[1k]** *Named adaptation, 2026-12-16, piece 23:* no door takes a client: whose memory it is, the run's job says, so another's cannot be offered for or asked
  for, and "refused without a grant" is true of every one until one table of grants stands for the library, the channels and memory. The one read door hands a list of names too, for a
  name nobody can learn opens nothing. What is learned is proposed while the job is open, and answered whenever he likes.
- The desk is not memory. Before closing, the live owner run proposes lessons into the book's notes or memory.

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
  stops: past 30 % of the deal he is warned and work goes on (wishes §9). **[0b · B64]** A budget carries the thresholds he
  sets once — its starting values: a warning at 70 % and at 90 %; at 100 % no new non-critical job or part starts under it, nothing running
  is cut, he is told at once and his word stops it (his word of 2026-10-28; wishes §9). Which work is critical is
  his policy.
- **His headline numbers are derived, never stored** (wishes §2, §4). Realised net profit: revenue less model spend
  less expense rows. Monthly recurring revenue is read from **commitments** — a row for each recurring promise to
  pay (a retainer, a membership, a subscription to the holding): its amount, its period and the dates it is active —
  never guessed from receipts, where a one-time job and a monthly payment of the same sum look alike. Earnings per
  platform: revenue by channel.
- **A sale of goods is several facts, kept apart** (for B88): the sale, a refund, the goods' cost owed to the
  partner, the platform's fee, and the platform's later payout that settles many sales at once. One sale books one
  revenue; a payout settles sales and books none; net profit takes the cost and the fee off.
- **[1c] Who paid, who was paid, and who sold.** A revenue row names, beside its client where there is one, the
  party that paid when it is not a client — a platform, a programme, a partner that collected in its own name —
  the catalogue row that was sold, the country of the market it was sold in, and the seller of record (§2 B):
  whether the company sold as principal and books the whole sale, or as an agent and books its commission, is a
  fact of that selling arrangement and never a guess of the door. An expense row names its payee party and, where
  it serves one, the catalogue row — an advertisement for one title is read on that title. **A sale is one
  transaction with its lines:** a checkout of several things, a bundle, a coupon, one rent for three sites — each
  line names its catalogue row, its quantity and terms and its channel, and a refund names the line it reverses;
  the provider's transaction stays the key that makes a replay book nothing.
- **[1c] Two kinds of tax, kept apart:** the tax of the sale, and a withholding taken from income by whoever pays
  it, each with its country. Net means the same thing on every row, and the tax per country is summed from rows.
- **[1c] Income that arrives as a statement** — a royalty, a share of advertising, an affiliate commission, a
  marketplace's report: revenue is booked from the provider's statement line, keyed by the provider's own
  statement, its revision and its line or, where it gives none, by account, period, market, item and rate — two
  markets of one title never read as a replay — and a revised statement arrives as a reverse entry and a new line. The line writes its own
  rows for the provider's fee and for the withholding. A statement with no item detail books on its account, and
  is spread over the channels or titles behind it only by a measured share, marked as an estimate — otherwise that
  income stays visibly unassigned. **Each account
  has one feed that books its revenue** — its orders or its statement, never both.
- **[1c] Settlement is one record, with a door of its own, for every way money finally reaches the bank:** a
  provider's payout, or a payment from a party that collected in its own name. It settles revenue rows — in full,
  in part, or not yet allocated, each said — less fees, and books no revenue: a bank receipt from a party with an
  open receivable is a settlement. What is booked and not yet settled is a receivable per account or party. A
  transfer made for the company that never touches its bank — a platform paying the partner who holds the store —
  is recorded from that account's statement, so that who has paid whom, who funded a refund and what is still
  owed either way is read. A settlement in another currency than the rows it settles writes the exchange
  difference as its own row. A
  deposit a platform holds is money out at his gate and a receivable, not an expense.
- **[1c] What others take before the money arrives** — a platform's fee, a commission a partner nets off, a
  chargeback's fee, usage billed in arrears — has no outward act of the holding behind it: its expense row is
  written by the statement, the settlement or the provider's invoice feed that reports it, once.
- **[1c] Price terms.** A deal's line, a commitment and a catalogue row price one of four ways: a fixed sum; a
  fixed sum per period; a rate on a counted quantity (per appointment, per call, per ticket, per lead, per film,
  per hour, per minute); a share of a measured base (of advertising spend, of a sale, of a purchase) — each with
  an optional floor, cap and included allowance (revision rounds, slots, a member's one job a month), whose use is
  counted per commitment and period, so a replayed payment grants nothing twice. The quantity or the base is read from
  records the contract names — measurement rows (N.5), an office's counted records — in the state the contract
  calls final (a count the client confirmed at month's end; a spend figure after the platform restated it), and
  the invoice line names them by key; a later restatement is a credit or a further line, never an edit. A
  guarantee written into a contract is a measured term the same way. **What the company agreed to pay a party** —
  a store's price for its goods, a partner's share, a creator's commission, an expert's rate, a licensor's share —
  is a row of the same four forms with its dates and its document; what is owed to a party, and the condition of
  a standing rule that pays it (§2 H), are read from it. Monthly recurring revenue stays the sum of the fixed
  commitments; a variable one stands beside it as its last period's actual, marked as such.
- **[1c] Attribution is a record, not a money movement.** Beside a revenue row, a deal or a new client: what it
  came from — a channel, a post or a film by the office's own key, a campaign, an offer's code — which may belong
  to another company of the holding, with its basis (a tracked link, a code, a click, the client's word). Reports
  credit by it and no money moves by it. A charge between two companies of the holding is not designed here: it
  is the books' question (B05) and his decision.
- **[1c] Every "ledger per thing" is a reading** — per title, per site, per client, per offer: revenue and expense
  rows by catalogue row, channel, line, client and attribution. None is a table of its own, and none spreads by
  guess: a shared cost, a campaign that won three clients or none, a receipt nobody can place stay visible as
  unassigned. The keys these readings need arrive at stage 3 as added, empty-able columns; the expense rows of
  stage 2 stay readable without them.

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
- **Every guard carries its reason.** A limit, a refusal or a monitor answers five questions before it is built:
  which failure it prevents, how often that occurs, what the guard costs, whether it can be simpler, what happens
  without it — and it has a case that goes red without it; one with no such case is not built (B85's leg of
  2026-11-18). The construction's own hooks take the same questions.
- **The bench is disposable by construction:** a clean install is a new instance, never a removal; a database not
  built on the bench from nothing is believed, as to its structure, only when the chain is green and the snapshot is
  equal (piece 6).

### L. The contracts

The spec files of the earlier build are gone and are not rebuilt **[lead, 2026-12-07]**. A part's contract is its
SPEC and its locked tests. When a part reaches its full contract, the lead folds its SPECs into one living text per
subject under `foundation/contracts/` — the chain and its discipline; identity and authority; the holding's shape;
the work model; events and liveness; the engine; the model door; the tool door and the tool register; the outward
path; the intake; context and memory's door; money; the joining contract — short and current only; the piece SPECs stay beside the build's record as its history. These
texts are what the holding's own later code work (B86) and Hamza read to know the system; where a text and the
locked tests disagree, the tests bind and the text is corrected. The rules of work this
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
new lane, a new event type, a new kind of artifact, a change to the proxy — versioned and said as such. **[1b · B86]**
Once the holding writes its own code as a job type, a change to the foundation itself stops at his approval — which changes count as such is B86's own plan's to say (the recommendation he
took on 2026-11-22, B86 <!-- CEO-OK: holding-builds-on-itself-row-opened-2026-11-22 -->). Known now:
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
small sales, with no client, no deal and no job per sale. On this foundation that is expected to be the same six
additions; whether they suffice stays open until the Trade Office's plan is set beside them and the office has
joined — nothing is claimed of it before. Selling on a channel is a **line** with its standing owner, and the
line's runs are jobs (§2 D). The office's **own records** (item 4) keep four things apart: a product is the
company's; its stock is one truth per holder — a partner store's count, never a count per channel; a listing is the
product on one channel; an order belongs to its channel. A buyer is a customer on an order — personal data, kept
inside the office's records under §2 C's boundary. Orders and payouts come in through **intake readers**, one per
account (N.5). Publishing, repricing and answering are **outward acts** in the one registry (item 5): a publication
to many channels is one request the others join (N.6's card shape), each account with its own result and its own
replay key. **A refund is money out and stops at him** (the core, §2) until he decides otherwise in the Trade
Office's talk: his word that a buyer's money goes back at once is the promise to the buyer; who releases the money
is his decision, not this plan's. Paying a partner store its share of a sale is money out too. An outward act about an order, a return or a payout names that record of the
office as its source, so a request that hangs on a line's run still says which order it is about. The sale books
**revenue** on company, line, channel and the provider's transaction (§2 J). What this kind may ask that the list
above does not yet carry — volume (many accounts, very many small rows), stock that changes outside the holding, an
account opened and run as if in its own country (wishes §1), and channels with no interface, where the act is a
seat's own step in a signed-in session (§2 H's second way, whose mechanism is Hermes's and is not designed here) —
is found in the Trade Office's own plan, which is
written against this contract and returns each need here as a named change **before stage 2 signs the full
contracts** (§6). Three cases are set beside it there: the last piece sold on two channels at once; a publication
that fails on some accounts; a payout that settles many sales less fees and the partner's goods. The contract is
frozen kind by kind: for the offices that sell work after the joint proof of B43 and B84, as the order has it; for
the trade kind after the Trade Office has joined.

**A third kind, and a seventh addition [1c].** Many of the board's earning methods are neither. The holding's
**own products** are made once and sold many times: a digital product, a book and its editions, each issue of a
signal sold by subscription, later goods of its own brand. On this foundation: the product is a catalogue row
(§2 B) that the office's records extend; it is sold on channels — a store of the company's own, or a marketplace's
listing; a sale arrives as an order on the company's own store or as a line of the marketplace's statement (§2 J);
the buyer is in the office's records, and a subscription is a commitment keyed by the provider's own
subscription. **His release is given once, on the product's version** (§2 D, N.9), and it covers one thing only:
handing the unchanged bytes of that released version to a buyer of the public edition. The outward door decides
it from the recipient, the obligation and the hash, never from a product's name on the job: whatever is made for
one buyer or from that buyer's own input — a file cut to a customer's measures, a personalised book, a set of
listing pictures from a seller's photograph, a daily brief for one subscriber, a report written for one firm's
decision — is a delivery to a client and passes N.9 until his standing rule lifts it for that product (§2 H); so
is a film that is at once a public edition and the thing a sponsor's deal promised. The Trade Office's goods held
by partners are the kind above with two facts more — the partner's stock and what was agreed to pay the partner
(§2 J); goods the holding owns itself make the company the stock's holder; a buyer under a contract — a chain
that buys wholesale — is a client with a deal. All of this is the starting design for the kind, not a frozen
contract: the rule above stands — what offices have shown in common is frozen, and nothing is promised of what
none has shown; a book office alone proves neither a hosted subscription nor stock.
The seventh thing an office may add is **its outside front**: a surface people outside the holding use — a
client's panel or project room, a members' area, a hosted tool, a shop, a free tool on a site. It is never a
sign-in to this instance (§2 A: one human signs in); where its users sign in, or whether they do at all — a guest
at a checkout, a visitor at a free tool — is designed with that office (§2 A). What the foundation requires of
any front, now: each of its users is mapped to the client, or to the office's record,
that user acts for, with the purpose and the objects the user may act on, and the mapping can be withdrawn; what
a user does reaches the foundation only through the intake, verified there as that user in that capacity, with
the source's own key so a replay is the same record (N.5) — a valid account of one client never approves for
another, and an approval that arrives through a front counts as a client's acceptance only under N.5's own
conditions — an authorised contact, for that deal and that version; and a version is published to a front for a
named recipient scope. A front that itself makes something
for a user is not covered by this: its output is a delivery (above) and its design returns here as a named
change. An instance installed
in a client's own premises is the client's — the holding reaches it through a channel the client holds and a
right, and a client's secrets are never copied into the holding's systems (`library/REVENUE-OPPORTUNITIES.md:108`).
People of his own who would act on an account come with the entrance's design (B32), unchanged.

### N. What the foundation also carries, after the rival synthesis (B22) <!-- CEO-OK: b85-amendment-three-decisions-his-yes-2026-11-22 -->

The design was read against `library/rival-intel/00-SYNTHESIS.md` and amended; two blind audits and the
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
find the overdue beat. The run's row keeps the time of its last lease renewal — a working seat's beat.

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
supervisor; each reader runs as its own child process with one credential and a login that can call one
door: `inbound_receive`, the revenue door, or `measurement_record` — a measurement names its source account, what
is measured, the period it covers and the reader that brought it; a later reading of the same period is a new row
that supersedes, never an edit; its readers are the lines and B32. **[1c]** It also names **the subject it is
about** — a post, a creative, a campaign, a listing, a title, a site, a number — by the source's own key, scoped by its source
account and its kind and part of this record's first contract, which the office's records resolve: the weekly winner among films, a listing's rank, the calls on a tracking number and a
provider balance with its expiry are decided on rows of their own, not on an account's total. A reader of a
statement or a payout calls the statement's and the settlement's door (§2 J) — still one door per reader; and a
reader's scope is its channel's use (§2 B): the company, and the client where the account serves one.

- **The door binds the reader to its source.** Which reader reads which mailbox or account, for which company, is the
  foundation's row; the door refuses a record for any other source or company. A role is made by the chain, so a
  login per account would make every new account a schema file — a trading office has an account per country and
  platform. Decided before stage 1's reader fixes it (§8): the starting design is one class of reader login and a
  source token per reader, the row binding token to source, each reader's liveness row made at runtime.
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
  deal and that artifact version. **[1n]** Match it to the actual sending too. A requested correction inside the
  commission follows N.13 on this job, even after a successful send.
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
amount to be reimbursed is recorded as that. **[1c]** Who pays is a dated fact beside the channel's use (§2 B). Decision 10
stands for every account, the client-paid one too: nothing in force lets a launch, a raise or a move run without
his click (§2 H).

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
recorded on that version and the parts that depend on it wait for it. *Named adaptation, 2026-12-17, piece 26:* they
wait by a gate — a mandatory part of the type under the rule `client.approval`, done only by the client's yes — and the
whole job waits beside it. The account owner stays the client's one voice
(wishes §8). **[1c]** The lift is a standing rule (§2 H), given when a kind of work has settled (wishes §9). The
unchanged public edition of a product is released once, on its version (§2 M); a recurring delivery to one client
— a weekly report, a scheduled post — is a delivery each time and passes this door until he lifts it for that job
type, the client's approval of that version beside it — as the social-media row itself has it: "the client's
approval on that version, his release where N.9 asks it" (`board/rows/B28.md:195`). A lift never
removes his choice among versions on a site job: checks, choice and release stay three records.

#### N.10 From the order to the money — the chain's links (§2 B, §2 J; found by the audit)

The owners are the rows that sell and collect — B05 (signing, sending, collection), B64's Reception, and the
offices' rows for their offers; the price policy and the standard contract are his, approved once (wishes §9). Where
no row owns one of them, it is opened on his word. What the foundation carries is the chain of references, so
one job is traceable from order to cash: **the signed deal and its version → the job → the invoice or instalment →
the receipt**, a receipt settling one instalment once (a 4,000 job paid in two parts is two receipts on two
instalments). A client's later message is matched by client and thread to the open job's desk. The tables are drawn
new: stage 1 carries a deal as one thin row, and the whole chain arrives with the money records (stage 3). The goods
chain — listing, order, payment, return — is the Trade Office's own (M). **[1c]** A deal's lines name catalogue
rows with their price terms (§2 B, §2 J); a client is active from its first signed deal or running commitment —
read, not set (§2 B). A retainer's monthly invoice hangs on its commitment and period, with no job between.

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
| What was learned | the live owner proposes before closure, acceptance follows at or after closure (§2 I) |

#### N.13 Finishing work and handing it on [1n] · 2026-12-17

The four responsibilities below extend the current work model. Their owners build and prove them at the named
stages. The underlying [inspection](../20261217-temel-her-ise-uyar-mi/REPORT.md) was read-only. The trials remain
to be run. The decision covers the four gaps and the additional trial. The division into stages and the evidence
below are the lead's design.

1. **Software on a client's machines (B1).** B85 builds and proves the installation path in stage 4 with a
   test-only software type under §2 M and stage 3's deal and access rights. A future office's master operates it.
   Distinguish source, built package and running installation in the agreed result. Bind source revision,
   dependencies, reproducible build and executable digest to the target, authorized channel and restore point.
   Use §2 H for each effect, with permission specific to the target and operation, including migration and
   restoration. Credentials remain with the client. Keep the installation identity, installed digest, independent
   on-target check and authorized client acceptance together. A file receipt proves only the sending.
   **Trial.** On an isolated target under the test client's control, reproduce the build, deny a wrong target,
   wrong operation and revoked access, interrupt migration, restore program and data, then install and check
   the corrected build. Accept it and bind a dependent job under item 2. Restore again. Invalidate the handoff
   and block new claims even though the accepted file hash still matches. Review work already using it.
   Stage 1 proves file delivery only. B86 still owns changes to the holding's own code.

2. **Dependent jobs of a project (B2).** B85 builds the project dependency and handoff reader in stage 2
   (§2 B, C, D, F) over separately authorized jobs. B85's stage 3 deal chain adds distinct authorized units
   and accounting under one agreement (N.10). Never spend a stage-1 deal twice. Under the project lock, record
   a pending requirement with project, company, client scope, producer and consumer jobs, result and acceptance
   required. Check direction, scope, authority and cycles on the locked graph. No version is needed yet.
   A separate binding names the exact version, hash, acceptance and §2 C grant for that consumer and use.
   Require the client's contractual proof or, for an internal producer, its `job_completions` record. Both
   require the grant. For an installation bind its current accepted installation identity too.
   Serialize changes, withdrawals and dependent claims on the project, then affected jobs in id order.
   Recheck the binding, current acceptance, target and grant before claim and on every read. Only a current
   consumer run may use the handoff reader for that granted input. Keep ordinary artifact, desk and part
   access job-local. A change requires a new binding. Withdrawal blocks further use and flags started work
   for review. A failed prerequisite is visible.
   Close the project only with evidence for all required jobs and handoffs, with no open dispute or blocked edge.
   **Trial.** Training waits for the accepted installation while independent integration proceeds. Acceptance
   releases training once. Test a new build, concurrent opposite edges, withdrawal during use, absent grant,
   missing client or internal acceptance, another company and another client. Use a versioned stand-in in
   stage 2, repeat with one agreement in stage 3 and connect the actual test installation in stage 4.

3. **Internal completion (B3).** The job law owns the internal finish in stage 1. Piece 27 defines the guarded
   move and piece 31 proves it. A job born for the company without a client or deal can go from working directly
   to closed on a kept internal completion record for the exact result. Pin the intended recipient and use at
   birth. The program needs an actual use by that recipient after its independent check. Require the same mandatory
   work, independent checks and absence of unresolved obligations as at client completion. No fictitious
   customer, deal, outward request, client answer, delivery receipt or earned revenue. Real external acts of a
   company job still go through §2 H. **Trial.** Run the small program internally, reject closure with missing,
   stale or wrong-company proof, then close once on the verified result with zero client or sending records.
   B85 repeats this case against the accounting rows in stage 3 and verifies zero revenue.

4. **Corrections and final acceptance (B4, A4).** The job law owns closure. In stage 1, piece 27 defines the
   condition, 28 binds the incoming answer, 31 proves the cycle and 41 supplies dispatch evidence. The
   signed terms and type fix what is owed, whether explicit acceptance is required and when correction rights
   for this delivery are settled. Stage 3's deal chain carries those terms per commissioned unit. Missing or
   ambiguous terms never imply acceptance. A confirmed sending is an immutable fact about one version. Keep the
   job working or waiting while a response, correction or contractual obligation remains. A verified in-scope
   correction continues on the same job, deal and desk. It answers an open question with a refusal. After
   a yes it withdraws that answer's effect while preserving the original. Recheck the new version,
   obtain a fresh CEO release where required, send once and take the client's answer for that sending. Outside
   scope follows the existing offer path. The account owner remains the one voice.
   **Trial.** Send a working version, receive a correction, reject premature closure and a stale yes, then
   send the corrected version and close only on the evidence required by the terms. A duplicate receipt,
   approval or correction creates no second effect. A send alone never moves the job to its terminal state.
   Reserve `delivered → closed` for the whole commission after that check. The delivery of a file and the
   CEO's verdict cannot substitute for the client's contractual acceptance.

### O. His control — the nineteen areas, each with its home **[lead, 2026-12-07]**

He sees, inspects, changes and controls each of his nineteen areas from one system (wishes §4). With nothing
earlier to inherit, each area is given its home here; its screen is B32's, drawn when the part is built.

| # | Area | Its home in the foundation | Its change door arrives |
|---|---|---|---|
| 1 | Companies | `companies` — the tree under the holding, a legal company or a brand, each with its standing owner, schedule, budget and target (§2 B; wishes §3) | stage 2 |
| 2 | Departments | `departments` — the cupboards of specialists (§2 B) | stage 2 |
| 3 | Masters and standing owners | the owning seat role of each job type; the owner of each line (§2 D) | stage 2 |
| 4 | Specialist employees | `agents` — home department, extra assignments, status, model and effort; the lifecycle door HR works through | stage 2 |
| 5 | Sub-agents | the runs opened for a separate hand the master called for an independent part (§4, rule 2 **[1b]**), each with the caller's reason (§2 D) — seen, stopped like any run, and bounded by which hands a job type's master may call | seen from stage 1; its stop at stage 2 |
| 6 | Projects | `projects` over jobs and lines, with budget, objective and accepted dependencies (§2 B, N.7, N.13) | stage 2, multi-job commission in stage 3 |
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
| 17 | Errors and risks | alerts (assigning and muting one leave events); failed attempts; blocked parts; stranded work; and `risks` — a risk that has not happened yet, with its owner and his decision (§2 E, §2 F, N.1) | stage 2 |
| 18 | Audit records | `events`; the audit of his own changes; the machine area he need not enter | from stage 1 |
| 19 | Background activities | liveness; the clock's routines; the lines' runs; the intake's readers (N.1, §2 F, N.5) | from stage 1 |

**One rule for every change he makes — and three kinds of yes, kept apart.** A control change (a setting, an owner,
a model, a priority, a stop) passes a door that accepts his principal, or Hamza on his behalf bound to his own
verified message; a delivery release the same (§2 H); money, a contract and identity are given on his approval card
alone — never relayed, never by voice. The gate's own configuration — approval rules and locked rules, autonomy levels, his rulings, lifting his stop —
is changed by his principal only. A relay that is not bound to his message is refused, and tried so at stage 2. It writes the previous and the new value, when, and from which words of his; where
the thing allows, it says what it affects before it is applied, and it can be undone. One sentence of his to Hamza
that changes many things is **one change set**: Hamza says how many things changed and offers to undo it as one
(wishes §4). A change needs his approval card only where §2 H says so — money, a contract, identity.

**Settings** have a register, values and a history: a register row says what a setting is, the shape of its value,
its scope (the holding or one company), its risk and whether a change needs his card; a value is a row that is
never overwritten; every change stands in the history with who and why — so each setting shows its current and its
previous value, what it affects and what it costs (wishes §4). Machine decision records leave his decision view
after 14 days and stay in the record; his own never leave it.

**Each area's own commands** — what he can say or press, the door that carries it out and the proof — are written in
the contract text of the part that is its home (§2 L). Accepted at stage 2 on three cases among them: he stops one
sub-agent; he names a company's standing owner; he gives a risk that has not happened yet an owner. For the audit
records, control means sight and access.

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
   own part's spec, the short results of the parts it depends on, and the notes addressed to it. **[1b · B41]** When
   the master cuts a large job, a part's spec carries its inputs — what to read, which section of it, and why — and
   the slice is the code's cut above plus those inputs, where the seat's authority reaches them and inside the
   budget; the brief and the decisions in force are never dropped for them, and never another planner's entries
   (§4, rule 5). Everything else is on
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
runs its own recall. **[1b · B87]** The card has a short front — who the client is, its brand, its language, what it
liked, what it does not want — that reaches the master at every job's start; the rest stands behind it by address
(the logo file, approved work, correspondence) and is opened on need; the fixed things are asked of the client once,
at its first job (his yes of 2026-12-07 night
<!-- CEO-OK: three-links-additions-and-the-clients-card-his-yes-2026-12-07 -->; the form is input for B87's design). (2) **While the job runs, seats work from the desk;** memory is opened one entry at a time when
a seat needs it. (3) **The live owner proposes what lasts before closure** — what was learned of the client into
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
last word and a pending outward act survive. The result comes to him: clearing old tool results in place and a
restorable compaction of our own are built, or left unbuilt, on that evidence and his word.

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
   the whole itself. **[1b]** His ruling of 2026-12-07 evening, taken with the engineers on the evidence below
   <!-- CEO-OK: one-master-per-office-a-library-of-skills-no-agent-chains-2026-12-07 --> (wishes §7): work whose
   parts depend on each other stays with that one master from start to end — no chain of agents or specialists is
   put on it, and what a specialist knows reaches the master as a skill from the library. A second maker is opened
   only for work that does not depend on the rest, with the caller's recorded reason; the parts a job's class fixes
   — a check, the screening, a second plan and its judge (rules 3 and 5) — stand beside this and are not makers
   called by the master. What code can hold of it is the form — the owner, the declared dependencies, the versions
   of the inputs a part's spec names, the reason; whether a piece of work is in truth independent is the master's
   judgement, and the check tries it (the lead's, not his sentence). Every office is run by one master; the lead reads "the office's master" and "the master
   of the job's type" as one, an office's job types all having that one owning master (the lead's reading, not his sentence; the row that carries it is decided with the shape's full contract, stage 2).
3. **Checks are parts fixed by the job's class, and they verify.** A fresh eye checks against the brief and never
   competes with it. Client work is checked by one seat that reads it and tries what runs; a second, blind check is
   added only on valuable or risky work and on money and contracts. Visual work is held beside what the client
   approved, difference by difference; new client web and app work is tried in a browser and walked by the four
   first users. **[1n]** The site trial requires separate evidence per walk and browser check, comparison to
   the selected design and, once available, the client's approved visual reference. Omit each applicable
   check in turn and refuse release. No visual draft goes to a client: the first delivery is a real built sample, and the rest follows
   the client's approval of it. A failed check returns the part to its owner with its notes. The author of a piece
   never approves it. **[1f]** And the seat that checks a piece runs on a model of a different maker than the
   seat that made it — the register names each model's maker (§2 G); where only one maker is connected, the check
   still runs and the record says so.
4. **Every seat, Hamza included, starts small and works from the desk** (§3).
5. **Value decides the plan and the checking.** A known type runs its registered pattern and plans only its
   difference; a normal job gets a plan; valuable work — a deal of 1,000 $ or more, his word, or risk (the first of
   its kind, health, law, personal data, a money flow) — gets two plans written independently by two strong models
   that never see each other's, checked blind and judged by one who does not know which is which; merged, the
   stronger is the base. The desk read enforces the blindness (§3): until the judging is recorded neither planner's
   seat can open the other's entries or artifacts, and the judge's slice carries the plans without their writers. A pattern is registered only from work he praised (§10, decision 7).
6. **A failed model's work moves to an equal backup brain, by role, never to a weaker one** (§2 G).
7. **The owner of a job chooses each part's model and thinking level and writes the reason in one line;** his own
   assignment stands above it (N.11).
8. **His eye on deliveries** (N.9), and **his word against a rule** — one warned, logged exception, the rule
   unchanged (§2 H).

The job type's book is B64's (`B64.md`, the playbook note): prepared ahead and checked, signed by the type's master,
a liking or a rejection on one job staying that job's feedback.

**[1b · B41] The book's form and its life** — his yes of 2026-12-07 night to the proposals drawn from the three
system links <!-- CEO-OK: three-links-additions-and-the-clients-card-his-yes-2026-12-07 --> (their full text: `B41.md`,
"A second reading"; a yes to proposals told in plain words, and unaudited until this adaptation's own audit).
(1) Every job type's book starts thin: the bar — his approved examples — the done-checks and the tools' places, and
no steps; steps are written only where a trial showed the bare master failing. (2) At each new model generation a
book is first run switched off, whole, on its trial cases, and only the sections the bare master still needs are put
back. (3) A script the master wrote twice enters the book as a tool, on the lesson path B64 already has (the cause,
a trial case, the master signs). (4) A size limit — a starting value, unmeasured — and no rule standing in two
books, both checked at signing. (5) The trial cases travel with the book's version. (6) The book names what it needs
— tools, connections, other skills, data — and code checks that list before the work starts: the job is born and
its order is kept, it waits on what is missing and says so, and the check runs again at its move into working. (7)
Every done-check that can be measured is a tool, and the part's result carries the check's own record — the tool
door's row for that artifact version, not a text the seat writes. (8) When the master cuts a large job, a part's
spec carries its inputs (§3, item 3). Beside these eight, the lead's candidate, tried at stage 1 and not part of his
yes: the brief lists the assumptions it made. The foundation carries the rows and the checks that are code; the
books' content is B64's and B41's, and where code can hold only a form — that a book has no steps, that a script
was written twice — the judgement stays the master's at signing. At stage 1, on the stage's one book: its thin
form, (6) for tools — connections, skills and data have no rows yet — (7) with one check tool, (8), and the
candidate. With the library's full contract (stage 3): (3), (4) as a count and a textual match that warns, (5), and
the trial contract of (2); its running line is one of HR's lines (stage 4).

This section adds no further mechanism to these rules. It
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

1. **The rules stand as written above** — rule 2 as his ruling of 2026-12-07 sharpened it **[1b]**: tied work is one
   master's, and independence of the rest is the one ground for a second maker. Nothing in the record
   contradicts them. No further list of grounds and no new mechanism for lessons is written.
2. **The workers are agents in seats, without personas** — his order of 2026-11-22 (§10, decision 6; wishes §7). A
   worker is an agent in a seat: what it does, the tools and data it may touch, the skills attached, a model and an
   effort the owner chooses. No character file is written, loaded or shown. Departments stay; what a job needs to
   know stays, as skills. What every agent carries is the one shared standing text (§2 I). The engineers' reading of
   the evidence, said beside his order: no record shows a persona improving a result; none isolates the persona text
   as the cause of bad work either. The order is his.
3. **The foundation carries this and no more:** the job's owner; parts, each with its caller's recorded reason; parts
   in parallel, a choice that waits on him and a merge part (B84 decision 4, "three hands"); the check path chosen
   from §2 D's inputs as rules 3 and 5 say; a seat's tools as part of what it is given (on 18 Nov the first measured
   cause of a failed job was a missing tool); the book's version on the job; his verdict as a record (§2 D);
   **[1b]** the inputs a part's spec names, the book's list of what it needs checked before the work starts (the job is born and waits), a check
   tool's output on the part's result, and the assumptions on the brief.
4. **What is unproven is tried inside stage 1 and called what it is.** On the stage's one live job the same master,
   with the same tools and skills, works twice: without a book for the job type, and with one. He judges the two
   deliveries blind; time, tokens and cost are recorded per arm. One job is an indication, for that job type only.
   After it, the rows every job leaves — who was called and why, what a check changed, his verdict — carry the
   measuring. No standing rule is drawn from the one run.

**Not decided here, because nothing proves it:** whether three hands yields work he praises; whether a one-line
order becomes a brief that yields such work — stage 1's test of the brief (§6) stays a test, and its remedy is
untried. **[1b]** That tied work is one master's is decided (rule 2). The table's own limit stands beside the
decision: the studies show speed and cost in one direction, and no blind comparison of quality by his eye exists.

### 4.1 [1o] What stays with the holding when a model changes

The CEO sets direction. Hamza coordinates. One standing owner follows each company or line across jobs.
On a project, the centre leads mixed engineering work. For other mixed projects, identify the owner of the
main delivery and have that owner check the whole against the original objective. H7 keeps one customer
history. The job type determines its master. These responsibilities can coincide. A change of session,
model or area of attention on the same job preserves the seat and desk (§3). Each job has its own desk.

**Where a job divides.** Reuse a suitable authorized input. Keep decisions that change together on the
same desk. Open another production job only for a different craft with a separately testable delivery.
Link any dependency between jobs through §2 N.13. Leave optional work out until commissioned.
Independent checking remains §4 rule 3. A specialist reading never creates a new worker or grant.

**The six things a master needs.** Keep these in the existing office folder, job book, shared library
and desk. A job starts with the short book under §4. The following are capabilities, not six forms.

| Capability | Where it lives and how to see it work |
|---|---|
| Professional knowledge | B41 holds sources, examples and limits once. Each book points to the relevant material. A Web master can use typography, motion and buyer psychology together. |
| Diagnosis | The master translates everyday language into a question and checks the facts. For missing sales compare actual orders with reported purchases before blaming the page. |
| Methods | A known method opens by ID. Otherwise the master searches by need, tries another wording when useful and checks the selected version and limits. A simple answer may need none. |
| Tools | The book names required tools and their locations. Existing needs checks and seat permissions determine availability. A missing required tool is visible. |
| Experience | Keep the decision, result and relevant version on the job desk. At close use §3 for client facts and B64 for a proposed reusable lesson. Retain the original evidence when the model changes. |
| Quality | Use the job's existing acceptance checks and actual output. When a method affects a decision, the short result identifies its version, what changed and the evidence or remaining uncertainty. |

**Finding the right knowledge.** [The shared collection](../../../library/expert-library/collection/README.md)
already supports direct reading and word search. Its 53 + 66 source entries and the expert register's
overlapping specifications are separate inventories. Neither counts installed workers. Where a book
already identifies a method, use the reference directly. For unresolved questions the stage 3 B87 design
can use meaning and links between a problem, prior result and method to supply relevant references through
§3's existing channels. Scope by company, client and permission before returning matches. Check the
current source before relying on a match. Graphify maps construction files. No extra memory store or
per-seat background recall. Candidate for B87's business questions, subject to his selection:
“Which previous observation explains a sale counted twice, which method checked it, and does it apply here?”

**Visual work.** The current primary and alternative come from the two designer seats. The English brief,
independent alternatives, self-inspection and comparison are owned once by
[the visual procedure](../../../.claude/skills/dxb-surface/SKILL.md). Carry that direction in the visual
job book and brief across both construction and holding work. The designer inspects the rendered result
and improves it. The master preserves the chosen design through implementation. Keep the existing client
sample and review sequence (§4 rule 3). A model replacement changes the assignment, never the professional
standard. Keep visual work at High or higher under that procedure.

**Model refresh.** When a generation changes, §2 G compares candidates for the affected seats as part
of the model room's single proposal. The paired exercise in §4 isolates what help the new model still
needs. Vary only the book text in that comparison. Keep permissions, tools, mandatory instructions and
checks fixed. Preserve the signed book and past evidence. A lighter future version follows the existing
signing process. A change of seat does not erase the craft or rewrite a job's pinned inputs. Important
assignments, mechanical changes and the CEO's own choices keep their existing decision paths.

#### Coverage of the 31 responsibilities

Source: CEO's *DXB-Uzmanlik-Haritasi.pdf*, version 2, pp. 3–10, 21–24, 29–30. The identifiers below
trace its 20 proposed offices, three management decisions and eight embedded capabilities. They are
planning references, not permanent seat IDs or a decision to open twenty offices. Apply §2 M and
[the centre decision](../../../library/watch-links/2026-12-09-tilbury/HOLDING-CENTRE.md). Start custom
work at the centre, specialize repeatable work and revisit a boundary if two masters must continually
revise the same decision. For each critical capability identify the owner, equivalent backup, authority,
outcome measure and workflow in the existing records before use (CEO wishes §7).

| Area | Proposed home of an independently assessable outcome | What stays together |
|---|---|---|
| Management | Y3 Finance (CFO) covers economics, treasury and forecasts. Y5 Marketing (CMO) owns positioning and supporting evidence. | Y1 strategy, portfolio and expansion, Y2 operations (COO) and Y4 growth (CGO) are decisions at Hamza's table. G5 product and pricing sits with Y5 using Y3's economics. |
| Commercial | G1 market and revenue research supplies evidence. G2 is the existing B83/H7 Customer Reception, Sales and Marketing Office, from prospecting to renewal. | G3 customer success, support policy and service, G4 partnerships and revenue operations stay with G2. Y5 supplies market strategy without taking over customer marketing or contact. Keep each client's front office separate from DXB sales. |
| Digital | D1 Web Studio builds the site. D2 combines SEO, AEO and GEO for a separate visibility mandate. D3 manages performance campaigns. D5 investigates measurement reliability. | D4 conversion improvement, UX, visual design, mobile layout, implementation and technical search readiness stay with D1. A page edit alone opens no campaign or visibility job. |
| Media | I1 Media Studio produces the film. I2 channels and community covers strategy, calendar, publishing, inbox and results. I3 editorial owns publications. I4 handles separately commissioned localization and dubbing. | Story, shooting, sound, edit and variants stay with I1. I5 education and digital publishing sit with I3. A sales enquiry reaches G2 through the permitted customer record. |
| Commerce | T2 Commerce owns product, listing, price application, stock promise, order and return. | T1 sourcing and procurement and T3 logistics and returns use the same product and order history. |
| Engineering | S1 is the engineering centre itself for custom software, automation and AI. S2 operates the OS. S3 maintains institutional knowledge and methods. | S4 capability and training sits with S3. HR retains worker creation, evaluation, development and retirement. Each profession supplies its own examples. |
| Assurance | K1 accounting and tax, K2 legal and compliance, K3 information security and continuity, K4 independent quality, risk and audit. | Existing controls apply once. Bring in the relevant expertise for a distinct decision or independent review. Routine work has no four-office queue. |

**Coverage against [the revenue inventory](../../../library/REVENUE-OPPORTUNITIES.md)** (map pp. 11–18).
Candidate standing owners, separate from the makers of individual jobs:
H1 → G2, H2 → G1, H3 → I3, H4 → I2, H5 → D1, H6 → I1, H7 → G2, H8 → I4, H9 → S1.
H9 remains on hold. Outlet Euro, Magicbox and the Sales Factory retain separate objectives, terms and
results while drawing on T2. A commission linked to a film and channel is one economic event (§2 J).
No launch, spending, assignment or change to a venture's current scope follows from this map.

First assessment only, in the inventory's order at 24 December 2026. Preserve deferred and rejected
status. Check the underlying opportunity before routing if the list changes.

| Inventory positions | Suggested first readers, in order |
|---|---|
| 1–8 | T2, I1, G1, G1, Y4, S3, G2, S1 |
| 9–16 | S3, G2, T2, S1, Y3, S1, S1, K3 |
| 26, items 1–11 | T2, G1, T2, T2, S1, T2, S1, G2, Y2, G1, S1 |

#### Evidence in the existing build order

- **Stage 1, pieces 30 and 44.** Use the Web book and its scheduled paired exercise. Keep the design,
  responsive layout and code on one desk. In the trial, let the master interpret an ordinary request
  without being handed search terms or a target card. Check the actual diagnosis and delivered result.
  A useful alternative reading counts. An exact keyword hit alone proves nothing about the work.
- **Stage 2.** Exercise §2 N.13 with the eight-shoe store. A usable existing film opens no Media job.
  A commissioned new film has its own acceptance and version. Withdrawing it affects only its consumers.
  Campaign management remains outside a store-only order. Confirm that a successor sees the current
  choices without having to reconstruct the project from chat.
- **Stage 3.** Connect the signed methods, rights and B87 business questions to the existing agreement,
  separation and economic cases. Distinguish a missing method from missing permission and an obsolete
  version. The same question for two clients must never expose the other's evidence.
- **Stages 4 and 5.** Repeat the integrated service and recovery exercises in §6 with the actual office
  and a replacement model. Inspect omissions of needed expertise and needless splits separately, alongside
  rework, quality, elapsed time and cost per accepted result. Use existing checks and records.

## 5. The parts, and who writes them

Every part is written new, from its contract. **Who sits in a seat since 2026-12-21 is the roster's alone
(`.claude/skills/dxb-team3/seats.json`)** <!-- CEO-OK: opus-5-5-out-everywhere-and-one-working-order-2026-12-21 -->: the letters
below keep a part's weight — F-x and F-h run the critical road, M the ordinary, o the easy — and no longer name its model. A part's contract, code
and fixes are its one master's <!-- CEO-OK: each-piece-has-one-master-2026-12-21 -->; the lead checks the contract against this plan.
Writers by what an error costs (B85.md; his words of 2026-12-07 on who
writes; his word of 2026-12-08: the very important parts are written by Fable 5.2 at high only
<!-- CEO-OK: system-stands-on-the-subscription-and-the-sdk-not-raised-again-2026-12-08 -->): **F-x** Fable 5.2 at
high, with Fable 5.2 auditing beside the GPT auditor — what cannot be undone: the approval gate, the money path, the
first install; **F-h** Fable 5.2 at high — weighty parts: identity, the engine, the model door, memory, context; **M** — middle
parts whose contract and tests are fixed first: Fable 5.2 at medium, or Opus 5.5 at high or xhigh, the lead choosing
by the piece; **o** Opus 5.5 at medium — small glue. The lead designs each part's contract and tests, verifies every
piece and commits. The table names the class a part's core falls in; the lead opens each writer at the level its
piece wants.

| # | Part | Where it is drawn | Thin at | Full at | Writer | Carries |
|---|---|---|---|---|---|---|
| 1 | The chain and its discipline; the bench, the lock, the proofs | §2 A, §2 K | stands (stage 0) | grows with every part | F-h | B68 |
| 2 | The holding's shape — companies, clients and contacts, channels, projects, departments, agents, library keys; **[1c]** parties, the client's states, a channel's holder, a brand's legal company | §2 B | stage 1 | stage 2 | F-h | B67 |
| 3 | Identity and authority — principals, service logins, authority at every door, append-only for everyone, sign-up closed | §2 A, §2 C | stage 1 | stage 2 | F-x | B73 |
| 4 | The work model — jobs, parts, artifacts, the desk, runs; one birth door; the law; his verdict | §2 D | stage 1 | stage 2 | F-h | C60 |
| 5 | The claim and the ownership protocol; the attempt cap | §2 F | stage 1 | stage 2 | F-h | B75 (cap) |
| 6 | Events, and "look" for a surface | §2 E, N.2 | stage 1 | stage 2 | M | — |
| 7 | The engine and the seat runner — wake, capacity, crashes, the watcher, his stop | §2 F, §3 | stage 1 | stage 2 | F-h | B70, B75 |
| 8 | Patterns and lines, run by the one engine; due times; **[1c]** a line's client, channel, offer and state | §2 D, N.4 | one due time at stage 1 | stage 2 | F-h | — |
| 9 | The model door — run before call, attempts, the register, the router, the backup pair, the proxy | §2 G, N.11 | stage 1 (a subscription seat) | stage 2 | F-h | B65, B66, B71, B08's register |
| 10 | The outward path — requests, the classifier, the decision door and the card's acts, the outbox, the executor, his release, expiry; **[1c]** the standing rule | §2 H, N.8, N.9 | stage 1 (a test handler) | stage 2 | F-x | — |
| 11 | Paid generation and the job's card | N.6 | — | stage 2, proven with B43 | F-x | — |
| 12 | The tool door and the tool register | §2 C | its trial at stage 0 (piece 12); stage 1 | stage 3 | F-h for identity, M for the rest | C31 |
| 13 | The runner's gates — the quality gate, the halal screen | §2 H | stage 1 | stage 3 | F-h | B70 |
| 14 | The assembler, the standing text, context measurement, the handover | §2 I, §3 | stage 1 | stage 3 | F-h | — |
| 15 | Memory's door; until B87 brings the stores, one plain store of accepted entries behind it | §2 I | stage 1 | stage 3 | F-h | — |
| 16 | Money records — the attempt's cost row and the expense row first; then revenue, commitments, budgets, objectives, the deal's chain; **[1c]** the catalogue and his price policy, price terms, payer and payee, statement income, settlement, attribution | §2 B, §2 J, N.7, N.10 | a deal as one row at stage 1; cost and expense rows at stage 2, with the card | stage 3 | F-x | — |
| 17 | Settings, his policy doors, change sets | §2 A, §2 O | — | stage 2 | M | — |
| 18 | The records he reads — the audit of his changes, decisions, alerts, tool outcomes | §2 E, §2 O | stage 1 (events) | stage 2 | M | B75 |
| 19 | Liveness — the table and the beat stand; the probe, the reader and its states | N.1 | stage 1 | stage 2 | M | — |
| 20 | The intake; the measurement record, **[1c]** with its subject | N.5 | stage 1 (one real reader) | stage 2 | F-h | — |
| 21 | Conversations, Hamza's turns as runs, `surface_show` | N.3 | stage 1 (one conversation, his turn, the answering run) | stage 3 | F-h | B65 |
| 22 | The clock — it stands; periods and catch-up | §2 F | stands (stage 0) | stage 2 | o | B76 (catch-up) |
| 23 | Process isolation — a child's allow-list; the seat's sandbox | §2 C | stage 1 | stage 2 | F-h | — |
| 24 | The report of additions; the joining contract; **[1c]** its third kind and the outside front | §2 M | stage 0 (piece 11) | frozen kind by kind | M | — |
| 25 | The read contracts of his screens | §2 O | with each screen | with each screen | M, after the lead's map | — |
| 26 | The contracts' living texts | §2 L | with each part | with each part | the lead | B74 |
| 28 | Alerts and the path that reaches him — an alert is a row; it reaches his screen and his phone; and a watch outside the database tells him when the database or the engine itself is dead | §2 E, §2 O | stage 1 | stage 2 | M | B75 |
| 29 | The library — books, skills and examples as rows with version and hash (their content is B64's and B41's); **[1c]** the rights a party gave | §2 B, §2 M, §2 O | stage 1 (the one book of the stage's job type) | stage 3 | M | — |
| 30 | The artifact store — files under their hash, outside every seat's sandbox; the runner moves a part's output in at the part's end; inside the backup | §2 D | stage 1 | stage 2 | F-h | — |
| 27 | The first install and the key turn — the production install entry, his first sign-in, installed closed, restore and reconciliation | §6, stage 5 | his sign-in step from stage 1, on the bench | stage 5 | F-x | — |
| — | The dashboard | not judged here | B32, B81 | | | |

Built by their own rows on these parts, and so not parts of this job (§11): Hamza's hands (B64), the voice line
(B12), HR's daily lines, the revenue cycle (B83), the offices (B43, B84, B28, B88), the V2 memory's stores (B87).

## 6. The order of the build

Each stage ends with something that runs. Before a stage starts it is cut into pieces a session can finish, in a
BUILD file of its own that is audited blind (stage 0's is `stage-0/BUILD.md`); the notes earlier pieces left for it
are read first.

- **Stage 0 — the bench.** Its fourteen pieces stand; its verdict is `stage-0/piece-14/SPEC.md` §7 (2026-12-08), and what it leaves to later stages is §12. The pieces as they were cut:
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
    finding named as an open condition; one blind audit pass by two auditors over the stage's commits — its GPT
    auditor's pass is the one pieces 1 and 2 are owed, and it answers what piece 8 left open (whether the functions pass strips a
    function's grants before its file runs); the fixes; the bench command again on the fixed revision. Then the
    records: the chain's contract text (§2 L), §8, the board row, STATE.
  - **Beside these, the cut's last stage** — its own plan (`work/jobs/20261130-kesim/PLAN.md`, stage 5), not
    this one's. The folder's tree is drawn for him before anything moves, so that the foundation's own directories
    (`foundation/`, `db/`) stay where they are and no lock is touched. The history is replaced after piece 14, at a
    clean point, so that every lock and the upgrade's anchor are made again once, on the new root. Accepted before
    it replaces the public history, in an independent clone of the new root: every new lock holds the same cases
    and the same expected texts as the lock it replaces (compared by content); the real upgrade runs from an
    ancestor revision with its rows; the bench command is green; and the cut plan's own checks pass.
- **Stage 1 — the site end to end and two software cases on paper.** It opens with two things for his eye: the drawing of the first living
  screen (B32 — each screen is drawn when its part is built) and the shared standing text (§2 I). The story: two
  example companies, each with two clients; a client's mail arrives at one; the right master is given the job; three
  designs are produced (a stubbed model first, then live); the CEO picks; the merged version is checked and
  delivered once. Built for it, each at its thinnest: principals and door authority with his one sign-in, the
  holding's shape, the birth door, jobs, parts, artifacts, desk, runs, events, the engine and a seat runner with its
  identity, its sandbox and the gates that may not be skipped, the model door for a subscription seat, one
  conversation with its turns (his order is a turn, the answer a run), memory's door with one plain store behind it —
  accepted entries, each with its company, client, kind and source job, found by exact key with no embedding, and
  accepted on the bench by his principal (Hamza, who accepts in the running holding, arrives at stage 3) — until B87
  brings the stores (the read at a job's birth into the client's card, the live owner's proposal before closure, the
  company-and-client boundary),
  the request–decision–outbox path with a test handler, the liveness reader, one intake reader, one due time. Tried
  in the site story: a lease passing to a successor while the first worker returns late; two events committing in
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
  cost: an indication, not a proof. **[1b · B41, B87]** The stage's one book is written in its thin form; tried with
  it: a job whose book names a tool its seat lacks is born, waits and says what is missing; a part's result carries
  its check's own record; a slice cut from the inputs its part's spec names; a work part handed to a separate hand
  refused without its caller's reason; the brief of his one-line order with its assumptions, as a trial; the client's card
  reaches the master with its short front. **[1c]** The shape is built in the form §2 B now has — the holding's parties, a company's relationships with
  them and the client among these, a channel as one real account with its holder, a channel's dated use by a
  company for a client or for its own work, a brand's home legal company — each thin, and tried with it: one
  store that is a partner of one company and a client of another is one party; two clients of one company and
  the calendar of one refused to the other's job; one payment account used by two brands is one channel; a job
  with no client refused a client's desk, memory and channel, and a client's job refused the company's own
  without a grant; an active client without a new deal, and a signed prospect, at the birth door. The stage's own cut is `stage-1/BUILD.md`.
  **[1n]** Before the first anchor move, piece 31 also runs a small order-file reconciliation program once for
  a client and once as an internal order. Both use a single result per revision with zero CEO choices. The
  client delivery still needs his release. Prove N.13 items 3–4. The live comparison stays on the site.
- **Stage 2 — each part to its full contract.** **[1n]** Prove N.13's project dependencies with separately authorized jobs. This stage covers rules and locked rules, the three carriers, relay and override, his
  release at the outward door, the approval card's acts; the executor's retry and park; the proxy, the register,
  the router and attempts; capacity per lane; stop, cancel and his stop; patterns, value tiers and checks as parts;
  lines; the clock's catch-up; money's first rows — the attempt's cost row and the expense row — with the card's
  reserve, the lost-reply reservation and expiry's two races; the "look"
  notifications with the last write in a window; settings, his policy doors and change sets; the records he reads;
  the read contracts of the screens that stand. **Before this stage's contracts are signed, the Trade Office's plan
  (B88) is read against §2 M,** and what it needs stands in this plan as a named change. **[1c]** With the rules:
  the standing rule, tried on a test class with none in force for any real one — a rule without a cap refused;
  two requests against one subject's remainder; the condition changed between reserve and dispatch; a withdrawal
  with one request queued and one the provider may have accepted; a locked class it is asked to cover — and the
  client's standing instruction for a reply path. With the lines: a line's client, channel and the job's key to
  its line, an old job unmoved by a changed line. With the shape's full contract: the relationships' doors, the
  rule on work before a deal seeded for his look. With the measurement record: its subject.
- **Stage 3 — the seams.** **[1n]** Prove N.13's multi-job deal and acceptance terms. This stage also covers the tool door's full set and the tool register, the runner's gates in full, the assembler
  with book and desk read, context measurement and handover with §3's measurement, memory's door to its full
  contract, conversations and Hamza's turns as runs, `surface_show` (a stale turn, another client's object, a
  preview that tries to navigate), the rest of the money records — revenue, commitments, budgets, objectives and the
  deal's chain. **[1c]** With them: the catalogue and his price policy as its rows, the price terms on both sides, the
  payer, the payee and the seller, the two taxes, statement income, settlement and its door, the money facts of an
  account, attribution, and the rights a party gave. Accepted on the seven walks §13
  names, each calculated on paper before a table is written.
- **Stage 4 — what joins.** **[1n]** B85 proves client-side installation and withdrawal with a test type under N.13 items 1–2. Nothing is ported; there is nothing to port. Each of these is new work of its own row on
  the doors that stand, and this stage is where the foundation's side of each is proven: the voice line (B12 —
  spoken and typed words on one path: voice turns in the one conversation store, runs through the model door, the
  voice daemon's own login and liveness row); HR's lifecycle and its daily lines (an agent's whole life through one
  audited door; B67's proof); the revenue cycle (B83 — discovery opening its job once and whole through the birth
  door, each run handed its period); the tool chain (B31, B41 — the catalogue and the hands on the tool door and its
  register). The offices join from stage 2 on, one at a time (§2 M). With B43 and B84, at
  their ranks, the proof the audit named as decisive lands here — one client order for a site with a film, one card,
  one released version, one receipt in two instalments, retries included; one priced remote render through the proxy
  with a restart in the middle — and with it the joining contract is frozen for the offices that sell work.
- **Stage 5 — the first install and the key turn.** Nothing is moved: no earlier data exists.
  - **The company's instance** is made from nothing by the chain's own files, through an install entry of its own
    **[lead, 2026-12-07]**. The bench's command refuses every target the bench did not make, and stays so; part 27
    builds the production entry — the same runner and the same files, its one target named once and verified on the
    connection that does the work, independently of the bench's list — on a platform stack of its own on his
    workstation (wishes §3). Every point of that platform is measured on a disposable twin of the stack first, never
    assumed from the bench, in this order (the list stage 0's pieces left — §12). *Before the chain's first file:*
    sign-up closed; the API and the database bound to this machine and the private way in (B71); the privileged
    extensions closed in the platform's configuration; the chain's own lock function given to the installer by the
    platform's superuser; PUBLIC's USAGE on `net` taken back; the loopback `trust` inside the database container,
    the installing role and its self-grant, statement logging, the secret store for the logins' passwords. *After
    the chain's first file has made the roles:* the transaction-lock function given to the owner and to the engine's
    login (the chain stops at the clock's file by itself and goes on after the grant — piece 10); then the signing
    setting unreadable to a service login, who holds REPLICATION, `session_user` through the chosen endpoint with
    each service seen to move only its own liveness row, and whether the installer inherits from the broadcast
    table's owner. The server fault stage 0 met (`alter role all … set`) is tried on the twin, never on the
    instance; no inventory of the instance is taken before its digests are keyed (piece 6c).
  - **Closed to PUBLIC, by decision** **[lead, 2026-12-07]**: on the company's platform the lock functions, the
    notify function and temporary objects are taken from PUBLIC and given by name — which is why the install is
    three steps (the superuser's grant, the chain to the clock's file, the second grant and the rest), each proven
    on the bench's closed platform (piece 10's case).
  - **The platform's own secrets are made new** — its signing secret, its public and admin keys, its superuser's
    password; a default value is refused by the install. Each resident service runs as its own system user with
    its own secret file. The platform's version is pinned, and how the platform and the clock's library are
    upgraded on a live instance is rehearsed on the twin before the key.
  - **His first sign-in.** With sign-up closed, one step of its own creates the one sign-in and binds it to the CEO's
    principal: the address is his, the credential and its second factor are set by his own hand (an identity step —
    his, never a session's), and the way back into a lost sign-in is his and written down for him. Shown on the twin first: a
    stranger cannot sign up, he signs in, nobody else becomes the CEO. The same step serves the bench from stage 1,
    with a generated identity.
  - **Its expected texts** — snapshot, outside, separation — are written for that platform and held by a lock; the
    instance is believed only when the chain is green and the texts are equal.
  - **Day one's content comes from the chain, not from his hands:** the workforce and departments, the job types
    and the lines proven on the bench, the model register and the locked rules are seeded by versioned
    files of what the bench proved; from the first night the database is the truth for his policy (§2 A), and he
    changes what he wishes on his screens. **[1m]** His rulings are the exception: no file of the chain holds one or a
    term; they are written over his own sign-in, after his look at them (E1), at the install as on the bench. The real credentials — mailboxes, accounts, provider keys — come to him
    once, as one batched identity list (wishes §9).
  - **Installed closed.** The resident services are installed as units that start after the database and restart by
    themselves — with his stop set (§2 F): before the key no claim and no outward act is possible.
  - **Recoverable before the first real act.** The backup (B72) covers the database, the artifact store, the
    configuration and the list of secrets together from the first night, under a login of its own that reads and
    never installs; a restored database is believed on its snapshot, its rows and its logins; a start copy is taken and restored once on a throwaway instance
    before the key. **A restore is the way back from a bad change, and it never repeats the world:** a restored
    instance starts with his stop set; every outward request its rows show as approved, executing or parked, and
    every act the providers' own records show after the backup's moment, is reconciled with the provider by the
    request's key before the stop is lifted; what cannot be reconciled is parked for him. The rehearsal covers a
    provider that acted after the backup, the first morning after a restore, and the machine waking from sleep.
    There is no earlier system to fall back to. Until the server's row, a reader polls — nothing of this instance
    is reachable from outside.
  - **The key does not turn before** he has his screens on the foundation (B32), every row's bench proof is in, and
    the whole holding has run once, end to end, on the construction copy (B76). Then his word lifts the stop, once:
    that is the key.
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

1. The in-process tool door and per-turn usage in the session runtime — **measured 2026-12-07** (piece 12; its
   Done note in `stage-0/BUILD.md` §6): the door holds; a server set again under a held key is not replaced; a
   turn's usage is its main loop alone and `modelUsage` carries the rest; the bare seat reaches the runner's
   environment through `/proc`, the repository and the bench's port — the wall's own tests are owed at stage 1.
2. The cause of the bench's intermittent connection timeout in a full run — **measured 2026-12-08** (piece 13;
   `stage-0/piece-13/evidence/timeout-cause/MEASURED.md`): this machine's kernel wall drops any packet to ports 54321,
   54322, 54421, 54422 that does not come from loopback, an answer returning to a source port of that number among
   them; when the kernel gives Docker's proxy one of the four for its dial to the bench's database, the dial never
   completes. Nothing of the foundation is at fault. The remedy — one line before the wall's four drops that lets a tracked
   answer to a connection this machine opened pass — was made on his word and measured on 2026-12-08
   (`stage-0/piece-14/SPEC.md` §7).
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
16. What the halal screen catches, what it wrongly refuses and how often it raises a doubt (§2 H).
19. The model door's contract on each further maker's runtime, the second first — a run bound in code, isolation, usage, handover.
20. How a reader is bound to its source at a trading office's number of accounts (N.5).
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
    public history. Commit hashes cited in older records will then name nothing; they are records, not addresses.

## 10. His decisions this design stands on

His yes to the plan was given on 2026-11-22 <!-- CEO-OK: b85-seven-decisions-and-persona-removal-order-his-yes-2026-11-22 -->,
its additions the same night <!-- CEO-OK: b85-amendment-three-decisions-his-yes-2026-11-22 -->; his order to build
from zero on 2026-11-29 and 30 <!-- CEO-OK: built-from-zero-nothing-of-the-earlier-build-2026-11-30 -->. Where the
later order contradicts the earlier yes, the earlier text is gone (LAW A).

1. **Built from zero** — one chain in a schema of its own; nothing of an earlier build is read, carried, repaired or
   moved. This replaces the first decision of 22 November, "a new chain beside the old one".
2. **The resident processes** — the engine, and the outbox executor alone with the outward credentials; three with
   decision 8. (The voice daemon is B12's.)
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

His yes to this rewrite, a to m and k, was given on 2026-12-07 <!-- CEO-OK: b85-plan-from-zero-his-yes-and-board-law-3-reworded-2026-12-07 -->. Item n he asked about
and settled the same day: see n.

- a. **Stage 5 is the first install and the key turn.** Nothing is moved; there is no archive and no earlier system
  to fall back to — the way back from a bad change is the backup's restore, reconciled with the outside before
  anything acts again. The services are installed closed, and the key is his word lifting the stop.
- b. **Stage 4 is "what joins".** The voice line, HR's lines and the revenue cycle are new work of their own rows;
  nothing is ported.
- c. **The contracts live in one short living text per subject, beside the code** (§2 L); the removed spec files are
  not rebuilt.
- d. **His nineteen control areas each have a named home and a stage** (§2 O); every change of his is audited and,
  where the thing allows, undoable, a sentence that changes many things being one change set; pause, maintenance
  and the emergency stop are defined, with one stop that needs no database (§2 F); his word against any rule has
  one door (§2 H).
- e. **The halal screen's mechanism** — refuse only what plainly matches a ruling of his in force, bring every
  doubt to him, keep his one-time exception apart from his rulings (§2 H). The boundaries themselves are not
  touched.
- f. **Sign-up is closed on every instance; one sign-in, his** (§2 A).
- g. **The joining contract knows two kinds** — the offices that sell work and the Trade Office that sells goods —
  and the Trade Office's plan is read against it before stage 2 (§2 M). A refund stays money out, his, until he
  decides in that talk.
- h. **The one shared standing text every agent carries** is written from his wishes and shown to him at stage 1
  (§2 I).
- i. **Compaction of our own is built only if §3's measurement asks for it.**
- j. **The folder's tree is tidied beside stage 0's last pieces; the history is replaced after stage 0 closes** (§6).
- l. **New rows where the earlier plan leaned on tables it meant to carry** — a client's contacts, projects, a
  channel's country, objectives, recurring commitments, risks, change sets, the library, the artifact store, alerts
  and the path that reaches him; and the writer classes follow his words of 2026-12-07 (ledger
  `fable-leads-and-chooses-writers-by-weight-foundation-first-2026-12-07`).
- m. **The company's platform is closed to every login by default** — the lock functions, the notify function and
  temporary objects are given by name to the roles that need them, as stage 0 proved on the bench; this makes the
  first install three steps (§6).
- n. **Settled by him on 2026-12-07** <!-- CEO-OK: model-companies-not-limited-to-two-others-may-be-added-2026-12-07 -->: "two model companies" was an earlier word of
  his and is gone — other model companies may be added, as a brain or as a helper worker (Google's Gemini named as
  one that may come). So the gateway for the small sorting model (his decision of 2026-10-13, B64) stands and is
  installed with the model door; every added company or gateway enters through the model register and the one
  key-holding proxy (§2 G).
- k. **The board's law 3 names a spec that no longer exists.** Proposed wording, his to decide: "New design goes
  into the plan and the contract text that own the part, as a registered adaptation — never into a second plan."

**The adaptation of 2026-12-08 — written before stage 1 was cut.** The 26 board rows changed since the scan of
2026-11-22 were read against this plan and every item that asked something was checked at its source
(`stage-1/rescan/WEIGHED.md`). The adaptation writes into this plan what he had already decided and what the lead
proposes inside the approved scope. It was audited blind by two on 2026-12-08 and corrected to both
(`stage-1/ASTRA.md`, `stage-1/fable-audit.md`). Items o to q rest on words of his already given; item r is the
lead's own and is listed here for his yes, as §10's rule for a lead's addition asks. Its sentences are marked **[1b]**:

- o. **His ruling of 2026-12-07 evening — one master per office, a library of skills, no chain of agents on tied
  work** <!-- CEO-OK: one-master-per-office-a-library-of-skills-no-agent-chains-2026-12-07 --> — §4, rule 2, "What
  follows" 1 and 3, "Not decided here". Gone with it (LAW A): the sentence that left "whether a working team's
  result is better than one master's" undecided for tied work, and "a closed list of grounds for opening a second
  worker, a ban on specialists … not supported by the evidence and … not written" — his ruling gives the one ground
  for a second maker. Wishes §7 still says beside it that the master "calls specialists with a reason" and that a
  specialist shows by name: this plan reads a specialist as that separate hand for independent work, and the two
  lines of the wishes file are named to him once. His confirmation of the same night that the way of
  working of §3 and §4 stands as written <!-- CEO-OK: working-system-as-written-confirmed-again-2026-12-07 --> is
  about the cut into parts, the fresh sessions and the desk, and changes no text.
- p. **His yes of 2026-12-07 night to the eight points of the book's form and life and to the form of the client's
  card** <!-- CEO-OK: three-links-additions-and-the-clients-card-his-yes-2026-12-07 --> — §4, §3, §6 stage 1.
- q. **Three sentences that complete what he had already said:** the driving force and the principle beside the
  mission and the vision in the standing text (§2 I); what the holding learned from a deleted conversation stays as
  memory unless he says otherwise (§2 A); a change to the foundation made by the holding's own code work stops at
  his approval (§2 M).
- r. **The lead's own, for his yes:** the four sentences of the holding in every seat's standing text, shown to
  him with that text (§2 I); the brief's list of assumptions as a trial of stage 1 (§4); the guest of the entrance
  named and left to his decision with the entrance (§2 A); where each later need of the rows lands (§13) — a
  sorting that designs nothing. Where a prospect, a subscriber and a buyer's data live was left open here; it is
  decided by **[1c]** (item s; §2 B). Whether work is made before a deal stays his.

**The adaptation of 2026-12-09 — written before stage 1's shape was built.** His order of that night
<!-- CEO-OK: earning-work-fits-the-foundation-lead-decides-scope-at-xhigh-2026-12-09 -->: the board's earning rows
and revenue projects must fit the foundation, so that what is built on it sits at once; where the reading finds
something that changes the scope or the architecture, the lead thinks it through at xhigh, decides and writes it
into the plan — it is not brought to him as a question; and no revenue method is held up over whether it is
ethical, which is his to decide. Five reading hands read the revenue list and the rows B83, B84, B88, B28, B43,
B05, B04, B17 and B89 whole (`stage-1/adapt-1c/readers/`); what each need became is `stage-1/adapt-1c/WEIGHED.md`.
Its sentences are marked **[1c]**:

It was audited blind by three on 2026-12-09 — Sol, Astra and Fable 5.2, one pass each from one brief
(`stage-1/adapt-1c/SOL.md`, `ASTRA.md`, `fable-audit.md`). None would sign the first draft; what each found and
what was done with it is `stage-1/adapt-1c/WEIGHED.md` §2, and the text here is the corrected one.

- s. **What [1c] decides, as the lead's, under that order:** the holding's parties, a company's relationships
  with them, the client as one of these with a prospect as its earlier state, read and never set; a channel as
  one real account with its holder, and its dated use as the row every scope is derived from; a brand's home
  legal company (§2 B). The scope of a job with no client (§2 C). The birth door deciding on the commission; a
  job's and a line's keys (§2 D). The catalogue with his price policy as rows, and the rights a party gave
  (§2 B; stage 3). The standing rule's mechanism, with none in force (§2 H). Who paid, was paid and sold; the two
  taxes; a sale as a transaction with lines; statement income; settlement; what others take; price terms on both
  sides; attribution; ledgers as readings (§2 J). The starting design of a third kind of what joins and of an
  outside front (§2 M). A measurement's subject (N.5). §13's crosswalk and its seven walks. **Decided here for the
  Trade Office too,** whose own plan is not yet written: an account held by a partner, a transfer the partner
  receives for the company, what was agreed to pay a store — the rest of that office stays its own plan's (§2 M,
  §6). Gone with it (LAW A): §10 r's and §13's sentence that where a prospect lives is undecided.
- t. **What [1c] does not touch:** the approval gate — money out, a contract or an offer outside his standard
  contract or his price policy, advertising spend, an identity step, the subjects he marks and his Islamic
  boundaries stop at him exactly as before; decisions 9 and 10 stand word for word; every standing rule is his to
  give and none is given. One human signs in. His rulings on single methods — which advertising is taken, an
  affiliate product approved one at a time, the five opportunities that wait for his look, what is free before a
  deal — stand in their rows as they are; §13 says where a method's data lives, never that a method is open.
  No table of an office is designed here. The order of the board's rows. §12's new row is no decision of [1c]:
  it carries over what piece 16 left open, as that piece's Done note asked.

- u. **What [1d] decides** (the contract of stage 1's piece 17, 2026-12-09; the lead's, under the same order;
  audited blind before its tests — `stage-1/piece-17/SPEC.md` §9): the kind `holding` for the holding's own row,
  with no legal fact invented for it; no tree of companies; the keys of §2 B's **[1d]** sentence. Gone with it
  (LAW A): the sentence that counted channels among what is unique inside one company — a channel is one row in
  the holding since **[1c]**. **His, with stage 3 and not before:** which legal company contracts and is paid
  for what the holding sells itself.

- v. **What [1e] decides** (the contract of stage 1's piece 18, 2026-12-09; the lead's, under the same order;
  audited blind before its tests and again over its commits — `stage-1/piece-18/SPEC.md` §9, §11): the sentences
  of §2 B's **[1e]** paragraph. Read, not changed: §2 D's "job type (the menu, with "unclear")" — the menu's rows
  and, beside them, a job with no type; §2 G's "tier floor" — the model's rank. **Open after it, each with its
  piece:** whose seat a book's need is (piece 24, before the first row is seeded); the keeper of a signed
  version's needs (piece 24); the columns fixed once written — a book's row, a model's maker and name, a tool's
  slug, a principal's kind and agent (piece 19's one mechanism).

- w. **What [1g] decides** (the contract of stage 1's piece 19, 2026-12-09, built 2026-12-14; the lead's, under
  the same order; audited blind before its tests and again over its commits — `stage-1/piece-19/SPEC.md` §9,
  §11): the **[1g]** sentences of §2 A and §2 E. Read, not changed: N.2's "notifies its job's channel" — until the
  job's table stands (piece 20) the topic is the company's, or the shared one where the event names no company,
  formed by the writer and never given by its caller; a write that is no event says "look" through the same
  guarded send. A send that fails never undoes the door's work — but a failure that dooms the transaction, a
  cancellation and a failed assertion are passed on — and the event says the code of a send that failed. The
  catalogue of event words starts empty: a word arrives with the door that writes it, and a word an event names
  never leaves. **Open after it, each with its piece:** the event's keys onto a company and a client said
  RESTRICT, and the first words (piece 20); a topic's grammar for a direct caller (piece 22); the window of one
  "look" a second (stage 2); assigning and muting an alert (stage 2).

- x. **What [1h] decides** (the contract of stage 1's piece 20, 2026-12-15; the lead's, under the same order;
  audited blind before its tests, its tests audited, and again over its commits — `stage-1/piece-20/SPEC.md` §9):
  the **[1h]** sentences of §2 D. Read, not changed: the caller's reason (§2 D, §4 rule 2) is asked of a *work* part
  opened for another seat, and a part the job's class fixes carries its rule instead; "its job's channel" (N.2) is
  from here the topic of every event that names a job. At stage 1 a part has six statuses and no cancelling: that
  arrives with stage 2's controls and the recorded replacement of what was cancelled. Neither door is granted to a
  login: each piece that lets someone act brings its own outer door, which checks who acts and calls the law.

- y. **What [1j] decides** (the contract of stage 1's piece 22, 2026-12-16; the lead's, under the same order; read blind twice
  before its tests, its tests read, and its code audited by three at once — `stage-1/piece-22/SPEC.md` §9 to §12): the
  **[1j]** sentences of §2 D. The key that holds an entry to its run is the triple `(job, part, run)` on `os.runs`, in the place of the
  pair BUILD §11 had asked for.
- z. **What [1k] decides** (the contract of stage 1's piece 23, 2026-12-16; the lead's, under the same order; read blind before its tests, its facts measured, its
  tests read, and its code audited by three at once — `stage-1/piece-23/SPEC.md` §9 and §10): the **[1k]** sentences of §2 I.
- aa. **What [1l] decides** (the contract of stage 1's piece 24, 2026-12-17; the lead's, under the same order; read blind before its tests, its facts measured twice and once more on the real
  files, its tests read by two, its code audited by three at once — `stage-1/piece-24/SPEC.md` §9 and §10): the **[1l]** sentences of §2 D. It carries the two birth checks of the
  subscription's review (H9, `work/Codex/2026-12-16 - MyClaw/Rapor.md`): later ways of earning join as another commission beside the deal, without these tables being built again.
- ab. **What [1m] decides** (the contract of stage 1's piece 25, 2026-12-17; the lead's, under the same order, its deciding part said again the same day by his word; read blind
  twice before its tests, its facts measured, its code audited by three at once, twice — `stage-1/piece-25/SPEC.md` §9 to §12): the **[1m]** sentences of §2 D, §2 H and §6. The boundaries
  themselves are his and are not touched: no ruling stands in the chain until his look at E1.

- ac. **[1n] Four responsibilities and a second trial type** (2026-12-17)
  <!-- CEO-OK: foundation-carries-every-kind-of-work-four-gaps-into-the-plan-and-a-software-trial-2026-12-17 -->
  §2 N.13 assigns the four gaps. §6 and `stage-1/BUILD.md` §6, piece 31, place the two software cases beside
  the site. No existing piece is rebuilt and no commercial service is opened by this change.

- ad. **[1o] Office expertise and visual production** <!-- CEO-OK: visual-production-and-office-expertise-2026-12-25 --> (2026-12-25, CEO thread
  `01a2a853-7973-7ef2-92e2-084d9712a610`). §4.1 integrates the six capabilities and the office map into
  the existing stages. The proposed office boundaries and line assignments remain subject to the trials.

Not asked now: the order of the board's rows on these stages — `reorder/ORDER.md` stands as he approved it.

## 11. Not in this job

Hamza's hands (B64, B41), the V2 memory (B87), the voice line (B12), the studios' records (B43, B84), the Trade
Office (B88), the revenue cycles (B83), HR's daily lines, Hermes (B09–B11), the backup (B72), the dashboard (B32,
B81), the holding building on itself (B86), the rival synthesis (B22). B69 stays its own row. Each stands on what
this job builds.

## 12. What stage 0's pieces left, and where each lands

The Done notes of `stage-0/BUILD.md` leave work to later pieces. Each has its home here; a note written when a
company database still stood is read as a duty of the company's first install.

| Left by | What | Lands in | Its proof |
|---|---|---|---|
| 3 | the bench's own connections take the driver's environment variables | piece 13 | a case with a planted variable |
| 2 | a lock cannot be made anew on purpose | piece 13 | a lock remade with its recorded reason |
| 6b, 6c | the bench command runs the real upgrade from its anchor with rows; keeps the fresh instance's inventory and checks the outside text after the build and after the upgrade | piece 13 | `BENCH_GREEN` shows both, clean and upgraded |
| 6a | the bench modules' cleanup after a failure | piece 13 | a failed run leaves no instance |
| the cut, stage 3; 13b, 13d, 13e | the intermittent connection timeout of a full run — **its cause found** (2026-12-08, `piece-13/evidence/timeout-cause/MEASURED.md`): the machine's kernel wall drops answers that return to source ports 54321, 54322, 54421, 54422; caught by the outside sidecar in a whole run (Docker's proxy's dial in SYN-SENT for 28 s from port 54322) and reproduced at will, three of three on each of the four ports | the machine, not the foundation — **closed 2026-12-08**: on his word the wall got one line before its four drops (a tracked answer to a connection this machine opened passes; `stage-0/piece-14/evidence/fix-the-wall.sh`), with the module it needs loaded and named for the restart | done (`stage-0/piece-14/SPEC.md` §7): the four ports dialled, all `ok`; a stranger from another network refused on the four and let through on two neighbours; the whole run again with nothing held, `BENCH_GREEN`, no timeout. The chain text's §9 loses its wall row at that text's next change |
| 1, 2 | the GPT auditor's pass on pieces 1 and 2 | piece 14 | the stage's audit names it — done 2026-12-08 (`stage-0/piece-14/SOL.md`); what it found in the bench and the lock tool is taken (piece 14's SPEC §6.1, §6.2) |
| 12 | what the bare seat reaches: the runner's environment through `/proc`, the bench's password file, the login file, the bench's port, the repository, what the runtime's own messaging token and socket open | stage 1, the wall (0b) | the wall's locked cases, by a plain process started as the seat's shell is |
| 12 | a tool server is never set again under a held key; the trial's files are no interface of the seat | stage 1, the seat runner | the runner's case with two runs |
| 12 | the maker's line on claude.ai login in third-party products | stage 1, the model door's contract | read at the maker's terms, and to him if it does not hold |
| 8 | whether the functions pass strips a function's grants before its file runs | piece 14 | the audit's answer, taken or written down with its reason — answered yes and built (piece 14's SPEC §6.3 item 2, §6.9): after a green run a function's grants are what its file says |
| 6b | the first versioned change to a populated table commits the difference in rows it expects; forced row security lifted and put back in the same file | stage 1, the first such piece | the rows proof on that change |
| 7b, 10 | what a login needs of the lock functions and `pg_notify()` is granted by name and tried with PUBLIC's taken away | stage 1, the piece that builds the claim and the wake | the case on a platform closed to PUBLIC |
| 8 | the liveness reader shows a login with no row; a beat counts when its transaction commits; a second process of one login | stage 1, liveness | the reader's cases |
| 9 | sign-up open; a "look" lost between an acknowledged and a live subscription; the tenant's limits, a topic's length, the row's day, the lock a sending door holds | stage 1 — identity, and the first sender | the stranger's case; the sender's cases |
| 10 | the pool's ceiling; the clock library's upgrade step | stage 1 (the engine); stage 2 (the clock) | measured; a rehearsed upgrade |
| 5, 7, 7b, 8, 9, 10 | every point of the company's platform | stage 5 (§6) | each on the twin, then on the instance |
| 6c | no inventory of the instance before its digests are keyed | stage 5 | the keyed inventory |
| 6c, 8 | the bench command refuses a fresh inventory that holds a line marked `in`; its verdict on a database is the snapshot's, never the chain's alone | piece 13 | two cases |
| 8; the cut, stage 3 | `pg_maintain` on the liveness table; the four older findings the cut's status names | piece 14 | the stage's audit — answered (piece 14's SPEC §6.2, §6.5, §6.7): `pg_maintain` has no member on the bench and gets the two rows below; a removal's authority and the two refusals without a case are taken; piece 7's fixtures under piece 6's lock are left with the reason; the lockfile's optional peers are resolved and never loaded |
| 5, 13c | temporary objects, large objects and the privileged extensions open to every login — measured in 13c: a login with no grant sets its own default privileges in the chain's schemas, creates an extension into them, moves `pgcrypto` into `os` and drops it | stage 5 (closed in the platform's configuration, or pinned by a case) | on the twin; the chain's four logins and the auditor each refused |
| 7 | nothing of any runtime logs in as the installer — it can grant on the platform's own tables (measured in 6c: `select` on `auth.users` to `anon`); `alter role all … set` stops the server | stage 5 | the logins' own cases; the fault tried on the twin only |
| 14 | `pg_maintain` on the liveness table: no login is a member on the bench, and a new membership is red at the separation text | stage 1, liveness; stage 5 | the beat's wait bound; the membership read on the twin |
| 14 | the platform's baseline that no committed text holds — per-role settings (`authenticated`'s 8 s statement timeout among them), the extension set and its versions, an event trigger's filter | stage 1, identity; stage 5 | a text or a case that is red when it moves |
| 14; 6b | the first real upgrade: the first schema file that seeds or changes rows brings the real rows' expected text for the clean build and the expected difference for the upgrade, with data in the table it touches, the anchor not moved past it | stage 1, the first such piece | the rows proof on that change |
| 14; 8 | whether a readiness may stand on a row never observed | stage 1, readiness's first writer | the writer's case |
| 14; 10 | the clock's one version row at install, and its two loops, measured and not locked; after a refused start the library's pool stays open — the engine ends the process and does not retry in place; only `foundation/clock` imports the clock library | stage 1, the engine | the engine's cases; the dependency rule kept by a case |
| 10 | a queue is never deleted by a routine: the library's `deleteQueue()` hides a refusal | stage 2, the clock | the routines' cases |
| 14; 11 | the additions report's subject grammar against the chain's file names — two subjects where one opens with the other are not told apart; the first real office runs the report, reads every chain and generated line, and names each outside path | stage 1, the first office (the job type) | the grammar frozen in the joining contract; the report's receipt |
| 9 | the first sender: the envelope; whether a failed send undoes the door's work; a wake is the statement NOTIFY and a hint; a client's send answers before the service has judged it; a burst, the characters and event names the service treats specially; a read policy that looks into a table of `os` is evaluated as `authenticated` | stage 1 — the first sender; topics by principal | the sender's cases; the policy's case |
| 7b | the API half of the stranger's proof — no HTTP call was made on the bench | stage 1, the first screen | the API tried as a stranger |
| 14 | the chain is never run behind a transaction pooler (its session lock means nothing there); a TLS target is verified explicitly, the caller's environment no say; the company's stack never carries the bench's project id on one daemon | stage 5 | each on the twin |
| 5, 6b, 6c, 7, 7b, 9, 9b, 10 | the points of the company's platform no row above names, each read at its source in `stage-0/piece-14/OPEN-CONDITIONS.md`: a login's own persistent setting; the anchor never moved once a database that is not disposable holds the chain; a role named `os_…` that stood before the chain; the texts' reading under a role that may not read every table; where the passwords of the three platform roles that read everything live; the selection run before the chain's first file; what the installer holds on `os` before a file runs; what a policy's names resolve to and who passes row security without a policy; the rows proof with the engine stopped | stage 5 (§6) | each on the twin, then on the instance |
| 14; 13 | the bench's own named limits, none a later stage's: the stop cases and the lock runner do not contain their process trees on a path that is already red; a make that loses the host lock in its middle also answers `LOCK_REFUSED`, and an `up` killed as it is refused dies without its line — what it made stands and the next run refuses `instance-stands`; a cluster made after 2038-01-19 has a signed identifier and the rows' guard fails closed; the lockfile's optional peers (`jiti`, `jsdom`, `lightningcss`) are pruned at the next lockfile change; and the limits each piece named with its reason (`OPEN-CONDITIONS.md`, the rows marked limit) | whoever next changes that part of the bench | read there before the change |
| 16 | what his sign-in left open: the platform's own credentials are the wall of his identity; the broadcast service's login on the company; his way back into a lost sign-in; a token's life and a session's end; the read rule of the broadcast's table **[1c]** | stage 5 (§6); the read rule at piece 35's contract | each as `foundation/contracts/the-chain.md` §9 has it — on the twin, then on the instance; the rule's cases before the screen's subscription rests on it |
| 17 | what the shape's first tables leave open **[1d]**: a use's or an authority's identity changed after it is written, an end written ahead, changed or cleared (closed by piece 19's mechanism, 2026-12-14 **[1g]**); intervals of one identity that overlap, closed or open; the holding's row removed or turned, a client's pair made again under a new key; what proves two parties are one outsider (an identifier row, with the door that opens a party); the kind of a company no home names; what an erasure writes over an account's own name; the rule of the `external` principal; the holding's legal company | stage 2 — the doors that open, end and change these rows; the first piece where a contact acts (24 or 26); stage 3 for the seller | each as `stage-1/piece-17/SPEC.md` §7 has it; the first and the third held today as cases named OPEN |
| 18 | what who works, the menu and the register leave open **[1e]**: a book's row, a model's maker and name, a tool's slug and a principal's kind and agent changed after they are written (closed by piece 19's mechanism, 2026-12-14 **[1g]**); a signed version's needs added to or removed, and whose seat a need is (piece 24's contract, before piece 30 seeds a row); the seat role of an agent nothing names, an agent's status moved in any direction, a model's tier and status; a tool declared `door` that reaches the machine; a row of the menu given the slug `unclear`; a second row for one handler under another slug | stage 2 — the lifecycle door and the policy doors; pieces 19 and 24 for what they are named for; the runner of pieces 32 and 39 for a tool's real reach; stage 3's register | each held as a case named OPEN in `foundation/tests/workers`, turned by the piece that closes it |
| 19 | what the guards, the events and the writer leave open **[1g]**: the owner changing a table and not a row — a trigger switched off or dropped, a function replaced (no door does; an event trigger that refused it is a superuser's); an event's keys onto a company and a client under NO ACTION; what a company's or a client's row says changing under an event that names it; a topic given to the guarded send by a direct caller; one send for one event, with no window; the service's own limit past a burst; a standing condition that alerts again | piece 20 for the two keys and the first words; piece 22 for a topic's grammar; stage 2 for the window, the change doors and an alert's assignment and muting; stage 5 (§6) for the event trigger | each as `stage-1/piece-19/SPEC.md` §7 has it, with its case in `foundation/tests/tells` and `fixed` where §7 names one |
| 20 | what jobs, parts and the law leave open **[1h]**: a wait ended by whoever asks; a job delivered with no mandatory part; what a repaired failure left blocked, woken by nobody; code of the owner's that writes the right event and then the status; a part or a dependency opened wrongly; a part of an ended job still `working` | pieces 24 to 27 for the waits; 30 and 40 for the checks a class fixes; 33 and 40 for what a failure left behind; stage 2 for corrections, cancelling and the stop; stage 5 for a second authority over the status | each as `stage-1/piece-20/SPEC.md` §7 and §8 have it |
| 21 | what runs and the claim leave open **[1i]** (SPEC §7): a runner that renews for a dead seat keeps the part; the database ends a run, not a process; a claim whose answer was lost is a loss four looks later; a provider that is down burns a part's three losses; a ready part nobody can take raises nothing | 32 and 39 for the runner; 33 for the process, the standing part and its alert; 37 for the provider; the watcher, stage 2 |
| 22 | what the desk leaves open **[1j]** (SPEC §7): it holds what was written, not what is true; a secret written there stays; a decision that comes or is withdrawn after a worker read its slice reaches it only if it asks again; on a part that needs hundreds most results are reached by pages; the budget and the lengths are starting values, unmeasured | 40 for what changed under a worker and for what is true; 38 for the outside words, the pages and the budget; 39 for the tool's answer; groups, stage 2 |
| 23 | what memory leaves open **[1k]** (SPEC §6): the net catches what looks like a secret, not every one; whose private matter a sentence is, no code reads; a person's words stay until the erasure's door; a page of a list reads its whole scope; a fact he tells outside any job, his own correction of an entry and the nightly dream have no way in yet | 39 for what a seat is told is no memory; 35 for what he must see before he answers; the erasure's door; B87 |
| 24 | what the birth leaves open **[1l]** (SPEC §6): that a mail is genuine, and which deal it belongs to; a tool given is a row and not a tool that works; only `normal` work is born; a subscriber's own buyers must not be learned as the subscriber's memory | 28 for the mail and the deal; the part that uses the tool, 39; stage 2 for the other two values; the subscription's own design, an office for each subscriber |
| 25 | what the halal screen leaves open **[1m]** (SPEC §6): the code step knows words and not things; the screening part is a model and can miss; a wrong refusal is seen only where somebody opens the list; a list's words are his and are not yet looked at | 38 for what the screening seat is given; 35 for the list of refusals and the questions; 27 for what leaves; stage 2 for his word against a refusal; E1 for the rulings and their words |

## 13. What the board's rows ask since the scan, and where each lands [1b]

The re-scan of 2026-12-08 (`stage-1/rescan/`). What belongs to stage 1 or to a decision of his already given is
written into the sections above. What follows is later stages' and later rows': each has its home here, and nothing
is designed for it before its rank. A row's own state is said, because most of these are designs or ideas their rows
mark as untried.

| Rows | What the row holds | Its state in the row | Lands in |
|---|---|---|---|
| B28 | Postiz keeps the platforms' channel tokens in its own sealed store; its numbers are read while its one key can publish; nine containers with a store, a queue and a workflow engine of their own; comments and messages answered by a boxed tool by itself | Postiz: to be built, on his word; the rest inputs | B28's rank — held against §2 M's boxed-product sentence and the harmony rule, N.5's "a credential that can also write", and the stack's refusals: a named change to the foundation or another hand is decided there |
| B84, B83, B28 | a box or a tool that calls a model itself (a headless session run by the tool); a local trained ranker | not tried | the first such box's rank: how its calls get a run and their attempts at the model door (§2 G) is a named change; until then no such box runs inside a job |
| B43 | paid generation through a subscription connected over MCP first, an API second | in force (his word of 2026-12-07) | B43's rank, with its remote lane (§2 M): where the sign-in lives, its run row, its enforceable maximum (N.6) |
| B30 | a spare search service: spending past its free balance stops at him | in force, at its rank | B30's rank (stage 3): N.6 gates a paid call that is not generation singly until a row brings a card — the row brings its balance as a named change |
| B84 | outreach: an opt-out that stops every later send, the recipient's country and consent as the classifier's inputs, a stop on bounce or complaint rate; public measuring tools a stranger uses | "not now" (the row's decision 9) | stage 2's outward door, at B84's client-finding leg (N.6); the public tools with the server's row (N.5) |
| B83 | the customer desk: every edit a row; sending alone per path and client after a count of unedited sends; a sector lesson only where the client's contract allows; a spoken order from a page | designs; the spoken order an idea | the customer desk's rank (stages 2 to 4): named changes to §2 H and to memory's door (§2 I); the page with the server's row |
| B83 | a measured before and after kept beyond its job; the cost of winning a client; one ledger per title | ideas; the lead's design | stage 3 — the money records and the measurement record's readers, read before that stage's contracts |
| B05 | invoices numbered without a gap, with buyer, country and tax line; received invoices as documents on expense rows; a month closed on a fixed day; tax figures per country | the lead's design, not audited; the row frozen | stage 3, part 16 — read against B05's leg before its contracts are signed |
| B88 | what the goods kind asks — a provision for expected returns and chargebacks entered with each sale (not the refund itself), who releases money per order, volume | nothing planned | the Trade Office's own plan, read before stage 2's contracts (§2 M, §6) — unchanged |
| B89 | the device farm: a pool of devices each holding one lease, acts by driving a phone, a device's own health and stop, some three hundred accounts | the row's own words: virtual phones, fifteen first, for advertising and sales; no plan yet — the talk comes first | nothing enters before his talk, and no place is reserved for it here |
| B64 | the seat's life (HR): a seat role created whole or not at all with its policies; the status moves, a suspended seat's open parts returning to the queue; an autonomy step on a seat; an owner and a deputy per critical capability | the lead's design, not audited | stage 2, the lifecycle door (§2 O, area 4); its daily lines at stage 4. Stage 1 already holds what a first job needs: an active seat, its narrow grant, the company-and-client boundary |
| B72 | a restore clears the image's default privileges on `public`; the vault's root key travels with the backup once the vault is used | measured; open | stage 5 (§6), beside the points of §12 |
| B32 | the guest of the entrance; his own staff later | his note | the entrance's design, drawn last (§2 A) |
| B84, B83, B28, B88 | people and businesses who are neither a client nor a buyer — a prospect approached or given a sample, a list's subscribers, opt-ins | inputs; client-finding is held "not now"; B88 leaves prospects' data to its legal study | **[1c]** decided in §2 B: a prospect is the client's first state; a list's subscribers and opt-ins are an audience in the office's records, promoted to a party when the relationship is named. What may be kept of them per country is the legal study's (B88's leg). Whether work is made before a deal stays his rule, shipped closed (§2 D). Stage 1 bakes in no rule that a client has a deal |
| B28, B84, B43, B30 | of the rows above, what stage 1 already binds | — | two boundaries proven at stage 1 and not waiting for those rows: no model is called outside the model door, and no credential that can write is given to a reader |

### The earning work on the foundation — a crosswalk, and seven walks [1c]

His order of 2026-12-09: the earning work fits the foundation. This is a crosswalk, not a design: it says which
of the foundation's rows a family of earning methods hangs on, so that nothing of it forces a later change to a
key of the first tables. A method's own legs, prices, hierarchies and rules are its row's work at its rank —
examples in the table are examples. **Nothing here opens a method:** each one's status and his rulings on it stand
in its board row and in `library/REVENUE-OPPORTUNITIES.md` (REV) as they are, and sale opens on his
word. The readers' records name every leg at its line (`stage-1/adapt-1c/readers/`).

**What the foundation carries for earning, and when its key first exists:**

| The foundation's row | Drawn in | Its key first exists |
|---|---|---|
| a party; a company's relationship with it; the client among these | §2 B | stage 1 (piece 17) |
| a channel as one real account; its dated use by a company, for a client or for itself | §2 B | stage 1 (piece 17) |
| a brand's home legal company | §2 B | stage 1 (piece 17) |
| the scope of work with no client | §2 C | stage 1 (pieces 20, 22, 23, 24) |
| a line's client and channel; a job's key to its line | §2 D | stage 2 |
| the standing rule; a client's standing instruction for a reply path | §2 H | stage 2 |
| a measurement's subject | N.5 | stage 2 |
| the catalogue and price rows; price terms on the selling and on the paying side | §2 B, §2 J | stage 3 |
| a sale's transaction and lines; payer, payee, seller, market; the two taxes | §2 J | stage 3 |
| statement income; settlement; what others take; the money facts of an account | §2 J, §2 B | stage 3 |
| attribution | §2 J | stage 3 |
| the rights a party gave; consent to be contacted and its refusal, holding-wide | §2 B | stage 3; the refusal at stage 2's outward door |
| an office's own records — audiences, orders, stock, listings, a creative's lineage, a desk's paths | §2 M, item 4 | with each office |
| an outside front's two requirements | §2 M | with the first office that needs one |

| Family (REV, rows) | Hangs on |
|---|---|
| Work sold to a client once or by the month — watches, tender drafts, the second brain, installs and set-ups, training, the web office's sites, repairs and packages, the agency's packages, dubbing (REV:12–104, 202, 226, 262, 271; B84, B28, B43) | the client and its deal; jobs; a line per client where it recurs, born by the deal; commitments with their allowance; channels the client holds, used for that client; the rights the work rests on, checked at the act; each delivery his release until he lifts it for a settled job type, the client's approval of the version beside it |
| Advertising run for a client (REV:216; B28) | the client's advertising account, held and paid by the client — its spend a measurement, never the holding's expense; fees as price terms on the figure the contract calls final; decision 10 as it stands |
| The customer desk and the membership (REV:240, 255; B83) | the client's own number, inbox, calendar and payment link as channels it holds — its customers' payments are its own; its customers an audience inside its boundary; fees by price terms on the desk's counted records; a reply path on the client's standing instruction; a member with a job of its own a client with a commitment and a counted allowance |
| Sites and directories the holding owns (REV:133, 146; B83, B84) | the site and its number as channels the holding's company holds; a tenant a client, its use of the site dated, each call kept with the tenant of its day; rent and per-result terms; what a directory sells as catalogue rows; income by statement where a programme pays |
| Products made once and sold many times — the store, the book line, a signal by subscription (REV:24–30, 163, 177; B83) | the starting design of the third kind (§2 M): catalogue rows the office extends, orders or statement lines with the publisher's withholding, his release once per unchanged public edition, whatever is made for one buyer a delivery |
| The holding's own channels (REV:182; B83, B43) | one channel per real account — languages are tracks of its content, not accounts; income by statement; a sponsor a client with a deal; a programme a party, its commissions by statement, what a film earned shown only where a link or a code proves it |
| The Trade Office (REV:305; B88) | channels by brand, country and platform, the company's own or a partner's used by it; the written authority as a right; what was agreed to pay a store; a transfer the partner receives for the company; refund and store payment his, until his rule; everything else its own plan, read before stage 2's contracts |
| The weekly Friday offer (REV:312; B83) | an offer per line that can carry one; price rows keep the history its rules read; the sale's line names the offer |
| Collection, books and tax (B05) | the seller and the legal company on each sale; the two taxes by country; documents derived from a deal's line, an order or a statement line; settlement; the month's close is B05's own |
| The later list, the university product, the device farm, the standing report (REV:290–303; B04, B89, B17) | nothing is reserved or designed for them; when he opens one, it is read against the rows above first, and the farm's talk comes before any place for it |

**The seven walks — stage 3 is accepted on these, each calculated on paper before a table is written:** what was
earned, what was collected, who still owes whom, and what a replay changes.
1. A book sold on a marketplace: a statement line of 100 gross with 15 withheld, then a payout of 85 — one
   revenue, no second one at the payout; a revised statement; the same sale seen in a second feed.
2. Outlet Euro's goods sold on a partner's store: the platform pays the partner, the buyer is refunded in part,
   the partner remits later, less what it was owed.
3. An agency client who pays its own advertising bill of 10,000 and owes a share of that spend and a fee per
   kept appointment: no advertising expense of the holding; the count the client confirmed; a spend the platform
   restates after the invoice.
4. A lead site let to one tenant, vacant, then let to another: a call of the first tenant's last day reported a
   week late; a call in the vacancy; a rent that fails.
5. A film on the holding's channel that sells another firm's product through a programme: the commission by
   statement; the film credited only on proof; the buyer's 100 never the holding's revenue.
6. A membership with one job a month: a payment replayed; a renewal that fails; a client of long standing who
   joins; the job delivered under his rule.
7. A film the studio makes for the Trade Office's own product: the job with no client, its cost on the brand,
   no revenue and no charge between companies.

**What [1c] found and leaves named, each at its owner:**
- The rows cite a revenue-engine specification and tables — a revenue and a cost ledger, a monetisation table, a
  voice-identity table, the studio's own job tables — that do not exist; the money records are §2 J's and nothing is
  built under those names. The rows keep their wording until their ranks.
- The Trade Office's own list of what it needs of the foundation, asked of that office's session on 2026-12-07, is
  not written (`work/jobs/20261130-outlet-euro/`); §6's condition before stage 2 stands and does not hold
  piece 17 back. Not said in any row: which legal company sells Outlet Euro and owns its payout account; whether
  the office buys and resells or takes a commission; who buys a client's domain and hosting and bills them on.
- Inside the rows, not resolved here: the studio's "no plans or credits are sold" beside the white-label studio
  where clients buy credits (B43) — a credit sold would be a prepaid entitlement and its use, the opposite of the
  holding's own purchase of credit; "no place asks for a tax number" beside the marketplace route that asks for
  one (B88); whether one presenter may serve two competing clients, and whose consent a generated cast voice
  needs (B43).
- Legs the sources name and no row above designs, each its office's at its rank: wholesale to chains under a
  contract; a licence the holding grants; leads sold by the piece; the sale of a site or a directory; a deposit a
  platform holds; a product made per buyer; a pre-sale before goods exist; a tool installed in a client's own
  premises; a real-device test service; the customer desk sold as a product.
- Owed since stage 1's own audit (`stage-1/BUILD.md` §11): the billing of a sold access service — an interface or
  a model rented by use — is a price term on metered use; where it is metered, and how its calls get their runs
  at the model door, is that product's named change (§13's row on a box that calls a model).
- The revenue cycle's own figures — the cost of winning and serving a client, cash in the first thirty days, a
  delivery's before and after read again at ninety days, the standing report of every structure with its status
  each wave — are that cycle's readings and artifacts (B83, B17; stage 4), on the rows above.
- A boxed product's own store stays its craft data (§2 M); a figure he sees from it enters as a measurement row.
