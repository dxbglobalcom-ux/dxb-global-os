# B85 · Stage 1 · Piece 27 — permission to send one exact delivery

A client orders a site. The CEO picks one design. A worker builds the sample. Another worker checks it. The account
owner asks to send that sample to that client. The CEO sees the exact files and destination and may release or
reject that sending. A release puts **one** item in the outbox. The client's answer can count only for a sample
that actually reached the client. A changed sample goes through the checks and the CEO again.

**Heavy** under BUILD §6 and the construction door. This piece controls the approval gate. One blind review of this
contract before any tests. Three independent reviews after the build. The three [implementation reviews and corrections](evidence/REVIEW.md) are recorded separately. The proof of the build will be `pnpm foundation:verify piece-27 --rev <code-commit>`, typecheck, affected
older tests and regenerated locks under BUILD §3.12. This document contains no implementation.

## 1. Scope and commitments

The governing sources are wishes §§8–9 and 12, PLAN §2 A, C, D, F, H, N.2–3, N.5, N.8–9, N.13 and §§4–6, BUILD §§1, 3–4,
6 (27, 28, 30, 31, 35, 39–41), 7–8 and 11, the stage audit's A1 on the order of proofs, the standing chain through
0022 and the handoffs in pieces 19–26. A **[choice]** is a design within that cut. The live comparison is the thin
one-page site. PLAN [1n] adds the client and internal software cases to piece 31 (§7.1).

- 27 owns the database path from a current run to an immutable request, classification, one decision under the CEO's sign-in when
  gated, the outbox entry and its eligibility. It owns the link a verified receipt must have to the release and the
  question that uses it. All outcomes here are database records for a test receiver. No external service is contacted. An outbox entry proves enqueue only.
- 41 owns dispatch, verification of the released files again, the receiver and its receipt writer, the outcome of
  an interrupted effect and real receipt evidence for the common completion law. 31 can script the database facts with a
  test fixture. 27 exposes no production path to invent a successful receipt.
- Only a fixed harmless probe and a client delivery to the stage's test receiver. One handler vocabulary. Full
  policy, notify, standing grants, a lift, relay, overrides, money, identity, other card actions, expiry and
  retries belong to their later stages. No class expires. No new ruling, time limit on his answer or inferred
  consent. An identifier shown in a conversation has no power to decide (N.3).
- **Ready before ours.** STACK §§1–3 fixes PostgreSQL, the existing chain, the outbox and the clock's limited use.
  The prior pg-boss trial (`work/jobs/20261214-pgboss-tezgah/REPORT.md`) concerns work ownership. The gate uses
  existing relational keys, transactions, locks, SHA-256, store, event writer, matcher and kept rows. No new queue,
  scheduler, matcher or package to select.

## 2. What is kept

One schema change `0023`. All database objects below are in `os`. UUIDs identify rows unless specified. Artifact and desk
entry numbers are job-local integers. Rule revisions use integers. All times are timestamptz. Each reference
restricts deletion. Require finite times, default every field to required except the stated absences, use explicit true checks on
nullable shapes, a lower-case 64-hex digest and bytewise equality. Apply the chain's RLS, ownership, comments,
grants and always-enabled guards. Keep every new fact against update, delete and truncate, including owner writes,
with `fn_keep`. Mutable progress consists of additional facts. The handler vocabulary follows the reference pass.
Index the lookups below by their leading job, part or request and number in the order used.

### 1. Handlers and rules

`action_handlers(slug)` is a marked vocabulary with just `test`, in `db/reference/action_handlers.json`.
`action_rules` is seeded at installation, keyed by effect and revision, with the two closed tuples (delivery, 1,
locked, gated) and (probe, 1, ordinary, autonomous). A schema seed never references a vocabulary row. No policy
writer here. Keys and a tuple check bind the effect, rule revision and class on each request. Evaluate locked
delivery first. A missing, conflicting or unknown rule fails closed. An editable label, handler, channel, seat or
tool never supplies authority.

### 2. `action_requests`

One UUID `id` minted by the door is also the stable provider key, plus unique identity `number` (bigint). Record
`job_id, company_id, part_id, run_id, requested_by, requested_at`, effect, rule revision, class, handler,
`action_hash`, the expected predecessor (nullable), and the reviewed desk slice id and the event watermark
(bigint). Add a unique parent key on desk_reads(job_id,part_id,run_id,id) to enforce the binding. Enforce the slice
kind inside the writer. The run has the composite key (job, part, run), the part and company point to the same job.
The worker's principal comes from that run. Unique per originating run, one new act per run here. Unique (job,
part, id), (id, action_hash, class), and all tuples referenced below. The row starts submitted. **[choice]** Drafts
stay on the desk. There is no mutable draft row, so no column can change even before decision.
- A delivery carries the purpose (sample or final), client, deal, contact, party, authority, channel, channel use,
  endpoint digest, artifact number and manifest hash, screening id and ruling number, the evidence format number
  (1) and the digest of the evidence in §4. All are absent on a probe. No optional payload, free-form destination,
  subject, worker-supplied link, amount or attachment. Bind client, deal, authority, contact and channel by the
  composite keys used in 0022's approvals and the birth's job and deal. Add a unique parent key where needed. Bind
  the exact version to `artifacts_exact_key(job_id,number,hash)` and the report to that job, version, hash and
  ruling number. No partial nullable key can turn a delivery into a probe.
- One ordered line of requests per job for delivery, a separate one per part for the probe. A request explicitly
  names the preceding id on its line, null only at the root. Use an immutable line id equal to the job for a
  delivery and the part for a probe. Require unique (effect, line, previous) with nulls equal, and (effect, line,
  id) for the self-reference. Check non-self and that an existing predecessor has a smaller number. Its first row
  cannot appear later in the same statement. The job lock orders them. Only a **different eligible proposal** after
  a terminal predecessor can create the next link (§5). An earlier run never acquires the successor's key.

### 3. `releases`

One row per request at most, its request id the primary key. Hold the job, exact artifact number and hash (direct
FK to `artifacts_exact_key`), action hash, gated class, approved boolean, `decided_by` principal, `decided_at` and
optional words. Require a composite FK onto (id, job_id, artifact, manifest_hash, action_hash, class) of the
request. Also expose a unique (request_id, approved) parent key. Only `action_decide` writes. Include the event and
desk keys of decision 14 and a nullable outbox request id, equal to the request exactly on yes. Use a deferred reverse FK
to `outbox` to forbid a committed positive decision with no item. Give an autonomous request the analogous deferred
outbox requirement, absent for a gated one. An approval and a refusal are equally final. The disposition of a later
invalidation sits beside the decision.

### 4. `outbox`

One row per request at most, keyed by request id. Queue by unique bigint identity, keep the same action hash and
class by FK, handler bound to the request, and finite enqueue time. A gated row must carry its own release id equal
to that request and a true approval flag with a matching FK to `releases`. Both fields must be absent for
autonomous. The probe's classification is its recorded decision. The request has a matching unique (id,
action_hash, class, handler) key. The outbox exposes unique (request_id, action_hash, class) to receipts. No
arbitrary status update or claim grant. A voided item remains visible and can never be claimed.

### 5. `action_voids`

One row per request, keyed to its id, with finite time, actor and a closed reason (version, check, choice, screen,
desk, authority, job). An approved but void act stays approved in history and is ineligible forever. Decisions and
queue rows are never erased. No void of a sent request or one whose outside outcome may be unknown.

### 6. `delivery_receipts`

One successful sending per delivery, keyed by request, with job, part, exact artifact, manifest hash, action hash,
actual `sent_at` and receiver's unique receipt id. Composite keys require its own gated outbox by (request_id,
action_hash, class) with class fixed gated, and its request by (id, job_id, part_id, artifact, manifest_hash,
action_hash), with that parent key added. The outbox already requires a matching approval. A database guard rejects
a voided item. 41 will serialize receipt and void with the job lock and write only the receiver's confirmed result.
A test receiver's receipt is evidence only for the test job. The client question uses §7. History includes the
exact recipient through the request.

### 7. Permissions

`os_engine` may execute `action_request`, `actions_read`, `delivery_unreadable`, §7.1's `program_report` and the changed worker doors below.
`authenticated` alone may execute `action_decide`. No table access or new grant for the executor or another
service. Helpers and guards execute for no caller directly. Use one function per name, no shadow overload, SECURITY
DEFINER and the chain's exact search path. Shape faults use 22023, missing identity 42501, ordinary business
refusals OS001 with the named reason and a short safe sentence. A state change such as voiding returns its outcome
normally so the change can commit.

## 3. Read the actual delivery

### 8. A separate subject

Keep the order's `halal.screen` part and its existing first-place rule. A mandatory class check on the seat lane
with rule `delivery.screen` reads one delivery version per run. It is an independent reader, with an active agent
who made no version of that name. Each reading belongs to a directly required producing part of this job. 30 orders
this check before the matching gate. It cannot replace the quality check. Exclude both screening rules in
`artifact_check`. The delivery reader cannot be its maker, the account owner or the quality check run. The same
independent checker may occupy a separate reading run. Make this shape mandatory in `fn_part_open`. The reader
needs the producer, and the owner's asking part needs the delivery check. A repeat can use a fresh check and a
fresh run. The order never has to reopen to let the delivery be read.
- `screenings` gains `subject` (order on standing rows, or delivery), artifact number and manifest hash, present
  together exactly on delivery, FK to that exact version. Give the delivery the composite key §2 needs. Keep
  `screenings_run_key` because each run reads one subject. The unique report, signed rulings and links remain
  immutable. A subject never inherits the order's permission.
- Extend `rulings_read(run)` and `screen_report(run,answer,ruling_at,ruling,about,quote)` with trailing optional
  `artifact integer, contents bytea[]`, both absent for order and both required for delivery. Drop old signatures
  in 0023. Resolve subject from the part and require the matching shape. Keep `order_read` strictly order-only. Use
  the same authority and job-first procedure as §5. No second route via defaults. The delivery must be in force at
  reading and report. Both doors check each byte against the manifest again. For report replay compare subject,
  artifact and original report arguments with the kept row, reverify the immutable manifest, and return the
  original result before testing current eligibility. A changed input cannot replay. `rulings_read` always needs a
  live run. No bytes in the report.
- **Bind before reading.** On the first successful delivery `rulings_read`, insert exactly one kept
  `delivery_reads` row for this run with job, part, reading principal, artifact number and manifest hash, ruling
  revision and time. Use the job/part/run FK and `artifacts_exact_key`. The chosen version must come from this
  reader's direct producing prerequisite. A reading retry may return marks only for the same binding and revision
  after reverifying the same bytes. Before model access 39 prepares one copy, verifies the reading binding, shows
  that copy to the reader and records the tool use on the same number. Refuse substitution even if the two
  manifests are byte-identical. In delivery `screen_report` require the kept binding, enforce equality by a
  composite FK using a nullable delivery-only run key and repeat the complete byte checks. A later ruling requires
  a fresh run. There is no order-mode bypass. Give `delivery_reads` and
  `delivery_faults` their order by a job-local bigint ordinal allocated as one beyond the highest in either table
  under the job lock, with indexes on (job, artifact, ordinal). A successful reading that has not yet produced a
  valid report cannot fall back to an older pass.

### 9. [choice] Bounded input for the trial deliveries

The trusted caller uses 26's `store.layOut` into a fresh private directory and reads that verified copy in manifest
order. Pass all file contents as bound binary parameters, never literal SQL. Before allowing any real input prove
that client, server and error logs do not echo parameters. The request owner cannot submit a second body to send.
No worker path or worker summary is evidence. Match one dense, one-based array of non-null bytes to every path,
size and SHA-256 in the manifest, including empty files. Refuse omissions, additions, reordering that changes a
digest, damaged bytes and a different job. Bound this database reading to 2,000 files, 16 MiB total and 200,000
decoded text characters in total. Check the manifest and byte limits first, then the decoded limit before matching.
The store's 2 GiB limit stays. Oversize returns `screen.too_large` without a partial pass. Measure these starting
bounds before live use.
- Read the full UTF-8 of each text file separately, strictly, with no truncation. For each file also check its
  ASCII projection, bytes 32–126 unchanged, other bytes represented as spaces, and a second pass after discarding
  zero bytes. Scan the entire file without a gap between chunks. Prevent a whole batch of bytes or their textual
  projection from reaching the sort, temporary output or error message. Check paths, all text and all files with
  the existing secret predicate, never print the value. Treat undecodable, zero-containing or unsupported files as
  opaque. An undecodable file declared as text is a technical failure. Malformed input, a scanner error or a hit
  refuses the operation, never falls back to empty text. Do not persist a second copy of the input bytes. Keep them
  out of exceptions, traces, events and desk rows. Only synthetic fixtures may stand in tests. A secret test uses a
  generated canary. This detector cannot establish absence of concealed secrets.
- Apply `fn_screen` to all verified texts, one field per file, preserving boundaries. Never pass an opaque file as
  an empty text. With no usable text, read the current reaching rulings and their revision without calling the
  matcher with an empty array. A picture, film, mixed opaque bundle or empty input gets no automatic clearance.
  **[choice]** Allow a text-only clear for the trial only for strict nonempty UTF-8 without NUL in the closed set
  of plain text, HTML, CSS and JavaScript files (.txt, .html, .css, .js). The reader must have access to the actual
  rendered copy too. If any file falls outside this set, a visual is embedded, external content is needed to
  interpret it, the reader cannot examine the rendering, or all forms lack letters and digits, a clear is refused.
  Require a doubt with the reason and the exact version for his inspection unless a validated quotation from
  another file already establishes refusal. Empty bundles or a version containing no substantive work at all are
  ineligible. An unreviewable file stays stopped. The database enforces the manifest, text, form and encoding
  checks. 39 and 40 enforce the rendered and network-dependent checks on the identical verified copy. No inference
  about rendered content from syntax alone. The report can never turn an opaque file into a text quotation. The
  reader also inspects the rendered work through 39. Interpretation of a picture is never inferred from its name.

### 10. His boundaries remain his

Apply 25's normalization, marks, coverage, named ruling, exact single-field quotation and two-witness test. With no
ruling in reach refuse the operation (`screen.no_rulings`). A term alone never refuses. Marked but clear needs a
reason. A plain refusal with both witnesses in one readable text stops this delivery, even in a bundle containing a
picture. Preserve the refusal when extra files are added. On fully verified bytes the order of outcomes is
validated plain refusal, then mandatory doubt, then a supported clear. A technical fault before verification blocks
the whole submission without a content judgement. A valid quotation without the second witness or a reader's doubt
asks him. A fabricated quotation fails validation. The order's previous work and answers do not turn a delivery
into a previously allowed order. The newest delivery report on that exact job, artifact, hash and ruling revision
must be from the latest successful run of a finished reader. A refusal or his no bars another attempt to pass the
same subject under the same ruling set. A changed version or a changed ruling requires a new reading. A yes on a
doubt clears only its named screening. No answer here releases files. The authorization of a doubt cannot cure
missing bytes, a secret, a failed quality check or an unverified rendering.
- Scope the original-job tests in `screen_report` (prior allowance, duplicate question and prior work),
  `screen_decide`, `part_transition` (the latest run's matching report), `job_open` (returning a deal),
  `job_transition`, both passes of `needs_sweep` and `fn_answers`. A delivery refusal and a delivery no never
  cancel a job, return a deal or prevent a later order question. Only a delivery question may be answered while
  that exact delivery question is the job's wait, apart from exact replay. A `delivery.screen` part needs a report
  or the technical record below for the latest run and may end done even when it refused. Refuse an ordinary worker
  failure like the order screen. If a reader breaks after reporting, its unanswered question still requires a
  reply. Give its successor the previous answer. A fresh reader reports again under its own binding. A previous
  allowance supplies context, never a clearance for another report. `screen.answered_already` and the previous-work
  test of 25 continue to apply to the order only. The request door checks the actual answer again.
- For a doubt enter `ruling` from working, one open question per job. Bind the subject and screening id to the
  job's waiting event. Resolve **that** question, preserving the existing all-allowed rule for order questions
  only. For a delivery either answer ends the doubt, by sweep. If a ruling changes meanwhile, the answer stays on
  its original report and a new reading is necessary. A caller cannot start a second wait over it. Write his
  delivery answer to the desk under its own subject. No real terms in the chain or the cases.
- **When the files cannot be read.** A shape mistake or substitution is a caller error and never records a reading.
  The trusted runner reports an actual inability to read or verify a delivery via
  `delivery_unreadable(run uuid, artifact integer, reason text)` with a closed reason (missing, damaged, oversize,
  secret, unreadable, stale_ruling). Check decision 16's authority, reading role, producer and exact existing binding if
  any. Record a kept `delivery_faults` row keyed by run, referencing the same job, part, run and exact artifact,
  reason, actor and time. One terminal report **or** one technical failure per reading run, never both. Serialize
  on job and run and test both directions. Exact replay returns `unreadable`. No content or matched text is echoed.
  Raise `delivery.unreadable` with an alert to the owner, wake the engine and permit recorded completion of that
  reading part under the law. This is completion of an attempted inspection only. No fault can satisfy a delivery
  precondition. A later fault cannot expose an older pass. The gate sees the failure in the desk result and takes
  the rework path below. Missing rights or a broken seat follow their existing retry rules. A fresh reader may try
  the identical version after a technical repair. A changed file always needs a new version. The newest delivery
  reading attempt is ordered by the shared job-local ordinal of reader bindings and technical faults, never by wall
  time. A newer fault on that artifact invalidates the old clearance. A subsequent successful new report is needed.

## 4. Which delivery can be proposed

### 11. [choice] Who can ask

The mandatory owner part `client.approval` handles any version submitted for acceptance. The purpose `sample`
includes a working program, a first sample and each correction pending acceptance. It requires no design choice
unless the pinned type calls for one. The owner asks to release that version before the client sees it.
For a distinct final delivery it is a terminal mandatory class work part `delivery.final`, pinned by `fn_part_open`
to the same owner and seat as the existing two gates. Only the client's account owner, represented here by the job
owner, can act. At most one owner part of each purpose per job in the trial. Enforce on the trial type at birth and
opening under the job lock. Reject a duplicate trial gate without imposing new uniqueness on unrelated jobs. On a
delivery run refuse the request if it has already put a version. Refuse a new delivery while a different version
from that gate is awaiting publication. Existing non-delivery gate runs in 26 keep their hand-in capability. This
prevents a final requester publishing unreviewed output as it finishes. A final step has no dependents, cannot be
added as the prerequisite of a later part and cannot succeed through ordinary `run_end` without its own recorded
request. Never send the one-page sample a second time just to mark the job delivered. Only the latest confirmed
sample receipt with its own affirmative answer can serve §7.1 on the one-page job, once that gate and
all other mandatory work are done and no newer unresolved delivery exists.
- For this trial take a client-originated job on its recorded deal, active from signing through the check instant,
  strictly before an end. Resolve its **one** recipient and route from `job_births`, the contact and its authority,
  the client relationship, channel and use. Require those exact records to be present, current at the check instant
  (inclusive start, exclusive end), non-erased, for this client, party and company. Use a sending-capable mail
  channel (owner, manager or staff, never reader), a nonempty contact email and account reference. No holding or
  internal job, other contact or fallback address. The test receiver is fixed. Hash both current endpoints under
  decision 15. Do not store their text in the action or display them in an event. Recheck before release and dispatch. A
  changed address needs fresh review even for the same file.
- **[choice] One voice in this trial.** On a client birth whose type includes `delivery.screen`, after the existing
  source and deal locks, lock this company's client row FOR NO KEY UPDATE, then read the current assignment afresh.
  A kept `delivery_accounts` row keyed by (company, client) references that client and records the owning principal
  and seat. On first such birth choose the owner by 24's current active-seat and load rule and record the
  assignment atomically with the birth. Later births use that same principal in the owning role even if a different
  master is less busy. Require a live agent in that role or fail `birth.no_master` to await a valid assignment.
  Keep the single snapshot of type, book, master and initial graph. No re-election or new assignment on a replay.
  Check the assignment on request and dispatch. Other types retain their existing birth rule. This is the
  one-office trial binding, not a holding-wide reassignment policy.

### 12. Which work

Only a version in force on that job, named by its exact number at the request door and already named by the checks
below. [choice] A gate's starting spec precedes creation of the version. A working gate cannot rewrite its own spec
(`fn_desk_write`). Bind the number to the request and its evidence directly. Use the verified reader's immutable
artifact binding in §3 and the owner's explicit selection at proposal, under the job lock. Reject a mismatching
number. The owner never needs to write into a working part's spec. The quality result in `fn_artifacts` must be
`passed`. Require a matching positive check on this exact number by a finished independent check part, other than
either screening, and no counting negative. For the site 30 and for the software fixtures 31 make each mandatory quality check or walk for that
purpose a direct class prerequisite of the sending part, one distinct rule per required check. A revision repeats
those rules on its new producer, keeping the previous rows. Use the set of direct mandatory quality rules,
including earlier rounds. For each require a direct prerequisite with that rule, kind and seat that directly
depends on the named producer and whose latest successful run passes this exact artifact. Repeat instances of a
rule cannot change its role or kind. A mandatory direct check tied to this producer must itself pass this version.
Tests use a fresh producing part per revision. Never require a historical checker on a different producing part to
pass a future artifact. Exclude the two screening rules. No other mandatory check on the current output can be
incomplete. Checks behind the sample gate cannot hold the sample. A previously finished sample's checks are not
tests of the final. Require at least one such quality dependency and a successful, independently read delivery
screening under §3. Recheck the order screen. A pending question or a withdrawal cannot count. No check by the
maker and no permission supplied by a deal, verdict, choice or client approval.
- **[1n]** The pinned type and mandatory graph decide whether the choice proof applies. No caller flag or
  missing part can disable a required choice. For the client program verify the actual checked producer and
  its instructions directly. No `ceo.choice` part, alternative, ask or pick is permitted on either software
  example. Encode zero choice rows in the evidence group. Preserve the client acceptance proof on the
  commissioned program. The internal case takes §7.1 without requesting an outward act.
- **[choice]** For this site, require a completed mandatory `ceo.choice` in the producer's dependency ancestry and
  its newest positive answer. Bind the actual picked number and question. For the trial the merged sample's
  producer directly needs the choice part and names its pick in the effective spec. A distinct final's producer
  directly needs the completed sample gate and names the approved sample. Follow that receipt and immutable request
  back to the sample's recorded pick, including when a later version stands. Never infer lineage from equal hashes,
  a name or an unrelated gate. The merged version may differ from the pick. A sample need not already have its own
  client's approval. A final derived after approval must similarly carry the gate's exact approved sample in its
  ancestry and the gate must be done. On both paths test the newest answers. 30 supplies the order and
  dependencies. 40 is responsible for the quality of the comparison and the proof that a sample really runs.
- **How the next round starts.** With no valid candidate after a fault, refusal, technical invalidation, definitive
  non-send or the client's no, the owner takes the gate in a fresh run. The two delivery parts may open work before
  themselves only in their own current run with no unresolved sending. Extend the working-gate exception in
  `fn_part_open` and the progress test in `fn_run_over` to `delivery.final` for that purpose. Open the revised
  producer if needed, matching quality checks and reader with their specs and dependencies in order, naming this
  gate in `before`. 39 owns the outer call and 27 the private law. A site merge names the standing pick, a distinct
  final the approved sample. A program revision uses the pinned brief, prior version, findings and all open
  corrections (§7.1), with no choice or prior approval. The reader and checkers need the producer. This new work is recorded by the existing opening
  events. The owner's run ends as preparation, never as final completion, leaving the gate waiting on new
  dependencies or ready if they already finished. Like 26's gate, no cap charge for recorded progress and no
  progress-free return to ready. The claim that follows takes a fresh slice, sees the exact checked number, and
  binds it by `action_request`. 27 proves this entire path through the real private doors. A partial failure rolls
  back the new group. A renewed reading alone can replace a stale report without changing valid quality evidence.
- **[1n]** Pin the site's browser check, four distinct first-user walks and visual comparison rules in 30.
  Compare to the pick and any applicable approved visual reference. Require all applicable results even if a
  part was omitted. A completed inspection with negative findings ends `done` with `artifact_check(false)`
  and notes, bars that version and allows owner rework. A failed checking process still blocks pending repair.

### 13. The slice

Bind the exact latest `desk_reads` row for this run with `what='slice'`, checked by id and run. Add a unique
`slice_key uuid` and `event_at bigint` on new slice rows (both absent on other readings and historical rows, never
eligible when absent). `desk_read` makes one UUID before its first returned row, returns it last on every row
including notices and stores it on the slice under the job lock. In the same reading record the maximum job event
id visible under that lock, or zero. The runner passes back only the key of the slice it actually handed over,
never a later lookup's. Require a nonempty delivered slice. 39 proves delivery to the worker, 27 proves the chosen
record. Index by run, what and id. Apply decision 14's event test between that slice and the request, then between
submission and dispatch. A change followed by restoration in either interval requires a new review. Require a
current spec. No later spec for this part or change of a decision, brief, terms or answer since its `desk_at`. A
later headline lookup or opening one entry does not refresh the slice. Check every named input against the desk
now, including replacements, closures, a result whose part or latest run no longer stands, and the precise version
of each artifact. Use 26's allowance for a gate's exact chosen or approved historical input, never for the outgoing
version. Require a fresh slice and reconsideration after drift (`action.desk_moved`). A fresh slice is a new
`desk_read` by the acting run. The runner must give it to the worker before a new proposal. Validate again under
the lock even if no entry number changed. Do not invalidate the request just because a worker recorded its own
result.

### 14. Evidence changes and invalidation

Compute an ordered evidence digest of the standing spec, input identities and their producing runs, currently
effective decision numbers, choice and prior required approval keys, producer, upstream check and reader run ids
and status event ids, exact report and ruling revision. Compare again at decision and eligibility. Derive each list
in identifier order. Count new requirements too. Exclude the asking part's own normal pause or finish. Record the
`release.answered` event id and the exact answer entry number by request in the same transaction, as keys on the
release row. This permits exactly this entry to follow the bound slice without invalidating the act. Reserve the
event and write the answer with the signed decision available to `fn_answers`, using a deferred FK for the
predetermined answer number under the job lock. Keep all other relevant answers. Check the original slice, final
result if applicable and identities as facts, never trust a supplied digest.
- **[choice]** A disappearing version can later be in force again. A durable change since submission must still
  break permission. Store a per-job event watermark taken under the job lock. Reject a later prerequisite inserted
  into the reviewed dependency graph (`part.opened` linked by dependency), a withdrawal from done of a relevant
  producer, gate, reader, checker or named input, or another part finishing with a new version of an input or
  output name or a check of this output, including a change subsequently reversed. Join finishing events by run to
  immutable artifacts and checks. Unrelated new parts alone do not void a release, except where a final requires
  all work complete. Use the job's event order only. A newer decision, spec or input replacement has its own
  increasing desk number. Compare the latest relevant number even if its text was restored. Other order or delivery
  answers after the request also break permission. A change to contacts.email or erased_at, or
  channels.platform_ref or the channel holder, including change back, advances that row's `route_generation`
  (nonnegative bigint, initially zero, increment exactly once per changing update by an always-enabled trigger, no
  explicit change allowed). Reject overflow. Retain all fixed-column guards. This tracks edits until 28 fixes
  platform_ref. Include both generations in the endpoint digest. An end to an authority or use is final. A higher
  global ruling number requires rescreening even if the ruling was later withdrawn. Treat loss of relevance
  conservatively. No process may dispatch on an old positive decision alone.
During a delivery wait, any superseding relevant answer or decision, loss of a required tool-independent check or
report, or new requirement invalidates it. An equipment shortage alone does not.
## 5. Request, replay and voiding

### 15. `action_request(run uuid, label text, artifact integer, previous uuid, slice_key uuid)` returns the request UUID

`label` is an untrusted hint, a slug of 1–64 under the existing rule grammar. A supplied artifact always means
delivery even under `test`, `reply` or `probe`. It must be positive. With no artifact only literal `probe` is
legal, and only on a designated machine-lane class part `test.probe` with no agent. The receiver has exactly one
fixed no-content test operation. No label reaches it. Derive the handler, purpose, class, subject, route and all
keys on the server. An ordinary operation cannot carry delivery data. Mislabelled delivery without authority is
refused.
- **[choice]** The hash is SHA-256 of an unambiguous canonical sequence. Each field is UTF-8 preceded by its byte
  count in shortest decimal and a slash, absent encoded as a single minus. UUIDs in canonical lower case,
  nonnegative integers without padding, no locale-dependent strings. Start with `action-v1`, then effect, purpose,
  handler, class, rule revision, company, job, part, client, deal, authority, contact, party, channel, use,
  endpoint digest, amount (always absent), artifact number, manifest hash, screening id, ruling number, evidence
  digest. Endpoints use the same framing on `route-v1`, platform, account reference, account generation, contact
  email, contact generation. Evidence starts `evidence-v1`, decision 14 groups in the stated order, each preceded by its
  count and tagged by type. Neither a label, run id of a retry, clock, caller key nor a different serialization of
  a row changes an act. For duplicate detection use the immutable tuple (job, artifact number, manifest hash,
  contact id) in that order, independent of purpose, part, address edits and their generations. Also forbid a
  second send of that version to the same actual endpoint under a different contact by comparing a digest framed as
  `destination-v1`, platform, account reference, contact email, without generations. Store this digest on
  deliveries only. No fallback to a different contact in the trial. A row is already sent once it has a receipt. A
  new approved version has its own identity even when its bytes happen to match.

### 16. Serialization

Require read committed and shape. Resolve service and only the job and opener before locks. Reject a foreign
opener. Hold the job FOR NO KEY UPDATE, then use a new statement. A lost reply to the originating run with
precisely the same normalized input, slice key and predecessor returns the original id, even after it ended, with
no side effect. A different act from the same run fails `action.already_asked`. Every new worker act, another run's
retry and every worker read checks `fn_run_may_act` under that job lock. It must still serve the same part and
principal. Never infer current authority from a UUID, lease time alone or a result returned before waiting. The
evidence group order is `spec` (effective entry number), `inputs` (position, entry or absent, artifact or absent,
producing run or absent), `decisions` (numbers), `gates` (part, ask, version, sending or absent), `work` (part,
run, status event), `checks` (part, run, status event), `reading` (part, run, status event, screening, ruling
number), `corrections` (correction id, sending, message digest, producer spec number) and `executions`
(case id, call, report digest). Order the last two groups by correction id and call respectively. Compare all
open corrections to the producer's covered set at proposal, decision and dispatch (§7.1). Frame each group
tag, row count and each field separately, including zero counts. Sort inputs by position,
decisions numerically, remaining work and gate groups by part UUID then run UUID where present. Hash this sequence once. Use the same
evidence for the frozen proposal and its recheck.
- For an authorized repeat of an existing submission by its part, the same normalized effect, exact artifact number
  and original predecessor return that request, in any disposition, without another wait, event, enqueue or charge.
  This includes a probe retry. A successor supplies its own newly delivered slice. Check its authority before
  disclosing the earlier id. Never treat a retry as consent to changed evidence, even where an address changes and
  returns. No implicit replacement. A stale base or different content under an occupied predecessor fails
  `action.conflict`. An explicit new proposal must name the current head. One root per line. A new review after
  conclusive non-send must name that predecessor with its conclusive outcome on record, with the same delivery
  checks performed again. A new probe is never needed on the same part. A sent destination and version cannot be
  sent again under another name, part or purpose. Check this by job, exact version and contact independent of the
  part and the review evidence. A new review of identical content is possible after a void for changed evidence,
  with newly verified evidence and a new release. His rejection or the client's no requires a revised version.
  Reject any earlier rejected submission of this job and exact version, including a return to it after an
  intervening proposal. An open client question, a confirmed sample awaiting a question, or a yes still being
  handed on cannot be displaced by another sample. A verified correction under §7.1 withdraws the yes for
  handoff and permits a corrected successor after reset. An unknown, executing, pending or queued predecessor blocks a
  new sending. Never invalidate the current act just because a conflicting call arrived.
- For new work require a working job and part, no competing job question and all dependencies done. Also apply
  §§3–4 to delivery. For the two client trials require no other open run on that job at delivery submission.
  Return a retryable `action.busy` before any write, while the other run can still finish. This does not limit
  concurrent work on other jobs. A probe requires its current slice and fixed harmless shape. Write request and
  `action.requested` by the acting worker. A probe immediately writes its outbox row with `outbox.queued` in that
  transaction and leaves the worker to finish normally. A delivery uses that request event as its one question and
  alert, ends the run as in §6 and enters `waiting/release` in the same commit. A rejected precondition writes
  nothing.

### 17. Eligibility and void

One private evaluator reads facts for a given request and stage (question, enqueue or dispatch). Require its
recomputed hash, active head, exact rule and handler, living job, no void, rejection or prior receipt. For delivery
require §4 and no competing question for that sending. For a probe check only its fixed empty shape, provenance and
rule, living job and lack of an earlier dispatch. The delivery-only route, evidence and artifact predicates never
run on a probe. No employee can convert a probe to a send. For a confirmed receipt or an effect in progress,
reconciliation has priority over the eligibility calculation. For dispatch require an actual outbox row, its own
approval if gated and no earlier execution. The original run need not be alive. A still-valid approved release may
dispatch while the sweep is pending or equipment is missing. Do not execute anything under an unresolved unrelated
wait except a need that does not affect the completed delivery. Separate temporary deferral from permanent loss of
eligibility. If a delivery is ineligible for a permanent reason before any request exists, report the reason and
allow the owner to prepare corrections. Do not enter a question wait.
- A private, job-locked recheck records the first permanent loss as one void, event and wake. It runs before a
  decision, on a job ending before delivery, in the engine's sweep path and in 41's pre-claim path. Between checks
  decision 14's durable evidence makes a changed proposal ineligible. Worker and desk writers never recurse into the sweep.
  A new ruling or contact edit never locks every job. The sweep finds affected pending and queued heads too, takes
  one job with SKIP LOCKED and rechecks in a fresh statement, with bounded progress past unaffected entries. Select
  only possible invalidations by indexed differences from the stored facts. A fixed prefix of healthy actions must
  never hide a later stale one. An absent receipt alone cannot trigger a retry. An approved item that permanently
  ceases to qualify is immediately ineligible even before its void is materialized. An interrupted or possibly
  accepted effect goes to 41's reconciliation instead. Return `void` to a stale decision, never roll the record
  back by raising after writing it.
- **`actions_read(run uuid)`** uses job then run authority. Return only this job's requests in number order with
  request UUID, part, effect, purpose, artifact and its hash, action hash, predecessor, status, closed reason if
  present and receipt time. No addresses, customer words, file text or hidden terms. No write on read. 35 exposes
  the facts behind a decision to the CEO in plain language and lets him inspect the exact version before signing.
- **Outcome contract with 41.** Use one private projection of durable facts for all callers including the gate,
  sweep and read. 27 supplies request, decision, void, queue and confirmed receipt. 41 supplies durable execution
  and reconciliation facts, before any dispatch is enabled. Until then only test fixtures may supply those
  additional facts to the decision logic. An execution fact takes precedence over changes to eligibility. The cases
  below give the precedence in descending order.

| Status | Effect on readiness and retries |
|---|---|
| `sent` | Verified receipt for this exact sending, including a late confirmation. Resolve the matching part wait once and allow the client question. Changes after actual sending never erase it. No repeat. |
| `not_sent` | 41 has established that the receiver did not accept the act. Release the matching part for fresh review, reopen a final, preserve evidence and require a new explicit request and permission. Never retry by itself. |
| `unknown`, `executing` | Preserve the item and any part pointer through block, repair, rule change or cancellation. No void, claim, replacement, client question or repeat. Unknown is parked with an alert. Only a conclusive reconciliation moves it to one of the first two states. A terminal job records the late outcome without moving a part. |
| `rejected`, `void` | No dispatch. Record the invalidation before resolving its wait. Never reassign a key. |
| `queued`, `deferred` | Release is recorded where required. Only a currently eligible queued item may be claimed. Temporary deferral makes no new item. |
| `pending` | Delivery question awaiting the CEO's decision. No item. |

Only the latest matching request can resolve a wait. Never infer non-send from absence of a receipt. A confirmed
sample cannot make a newer client answer unnecessary. The present executor login has no way to supply any of these
facts.

## 6. The two waits and the decision

### 18. Pause for a sample

Add a nullable request id on `parts`, a composite FK onto this job and part's request. Permit it only on a waiting
part or carried by the same part into a propagated block. Add `paused` to `runs_outcome_check`. Give private
`fn_run_over` and `part_transition` one trailing request UUID each, default null. Only the requesting transaction
can pass it to close this run paused. For a terminal delivery the same private argument instead witnesses the
requesting run's normal done. Reject a mismatched purpose, run, actor, process or outcome. Refuse a withdrawn or
job-ended result before commit. For a pause require that very run's just-recorded sample and the owner's matching
part. The pause ends the run with no counted loss, even one below the cap. The part moves working → waiting with
the request on its event and row. No work of a paused run counts as finished. Attempts and calls that consumed
resources stay recorded. 39 records `call_start`, the request and `call_end` in separate transactions in that
order. Never hold a call or run lock going into the job lock. Late `call_end` and `attempt_end` already report past
use without opening further worker authority. A lost reply leaves a reconcilable call and the durable request. The
runner must not end the run a second time. A late ordinary end is refused. `run_end` still takes only done, failed
or broken.
- Rewrite `fn_moved` in 0023 and its function file together. Tie the request's appearance and removal to the same
  transaction, correct part and transition event, using the existing transaction and nested-block test. A first row
  cannot have a request. No in-place switch or clearing. Preserve old event shapes when no request exists. Direct
  and cascading readiness and both claim scans must respect this wait. Refuse insertion of a new prerequisite
  before a paused sending, even via `fn_part_open`. On terminal rejection, void or confirmed send, wake the part
  through the law only when dependencies permit. If a dependency is taken back, keep waiting until it is met too. A
  propagated block preserves the pointer on the blocked part, including while its effect is uncertain. On repair
  carry it back to waiting, and clear it only on a resolving move to ready. The guard checks the exact request id
  on each such event. A pre-dispatch loss of eligibility prevents dispatch at once. A possibly sent act stays
  unresolved under decision 17. 41 parks an unknown effect until reconciliation.
- **[choice] Final output already finished.** A terminal `delivery.final` requires all other mandatory work done
  and no other open part. Require an unreplaced result from the run itself, then check in the same transaction that
  it stands by 22's last-run rule after the normal end. Never ask an open run to have already ended. The request
  transaction ends that run and part done via the usual law, with the request as proof and without a pause. No
  orphan result or extra gate completion. Once the corresponding response is recorded, the job-locked sweep on
  rejection, void or confirmed non-send returns that terminal part through done → waiting → ready under the law,
  observing dependencies and only on a living job. It must take a fresh run for corrections. On a contested
  dependency, first invalidate and return the terminal part under the law before reopening a prerequisite. Failed
  and blocked dependencies keep their normal effects. A late negative result of an older request cannot reopen the
  next one.

### 19. The job waits for a decision

From working alone, after inserting the gated request and before commit, call `job_transition` to wait on
`release`. A probe, a routed job, no matching open request, a different run, a second question or an answered one
fails. One outstanding question per job. Bind the exact request id in the job's wait event, traceable through
`status_event_id`. When resolving a wait, consult that immutable event and the newest delivery request under the
job lock. Require agreement. **[choice]** As in 26 the job keeps no second mutable pointer. Add the event's request
or screening identifier to the guard's checks for the corresponding waits. An old resume cannot clear a later wait.
The reply-only work in §7.1 preserves the approval wait until there is an answer.
- A release yes, no or definitive void ends the decision wait. A yes alone leaves the sample part waiting for the
  receipt. Only `needs_sweep` resumes a job. Its candidate query, locked second look and `job_transition` use the
  same predicate. No need holds the CEO's decision or dispatch of finished work. If an open part lacks equipment
  the answer stands and the sweep retries once equipped. A finished final resumes despite missing equipment. A
  refusal, confirmed non-send or void cannot strand its part behind a sweep that has already resumed the job.
  Process resolved part waits independently, including while a job is working. Reopen a rejected final before
  judging whether it still lacks equipment. A repair can release a resolved pointer once. A pending pointer never
  moves to ready. Retain `needs_sweep`'s replies understood by `foundation/engine/src/loop.ts`. Entering or
  leaving a job wait returns `waits` or `resumed` as today. For §7.1 closure, part-only progress or materializing a void, notify
  once and return `again`. No work left returns `nothing`. Never return progress merely for finding a pending
  request.

### 20. `action_decide(request uuid, action_hash text, approve boolean, words text)` returns text

Check `fn_is_ceo` and remember `fn_actor` before any lookup. Check form and isolation, require nonblank words on a
no, optional on yes, at most 1,000 characters with 25's answer and secret checks. Find the immutable job key, take
the job and recheck all facts under decision 21. Only a gated request with that hash and that open release wait can acquire
a decision. No voice, agent, service, other sign-in or relayed message. A byte-identical repeat by the same
principal returns `void` if the accepted decision has since been invalidated, otherwise the historical `approved`
or `rejected` without side effects. An old answer never changes the current head. A different hash, words or
decision cannot amend it (`action.wrong_hash`, `action.decided`). A void cannot be approved. A previously unsent
stale question is voided instead of being decided. Check identity again even on replay before returning any result.
- Create `release.answered` through `fn_event`, then insert the one release row with the returned event id and the
  next desk number, then write the protected answer via `fn_answers_write`. Check actual entry and number on
  return. A deferred link to that exact desk entry must hold at commit. On yes insert the single outbox row with
  its event. Rejection cannot produce a queue entry. Notify `os_wake` once on commit. Return `approved`, `rejected`
  or `void`. A fault at any step rolls the whole decision back including the event, desk, row and wake. No door
  directly updates a job to working.
- Extend the existing `answer` entry via `fn_answers` and `fn_answers_write`. Distinguish release, delivery
  screening, order screening, choice, verdict and client approval. A release entry carries its request, version,
  result, time and his words. A negative delivery answer is visible. Keep order-only behaviour, newest-first event
  order, absolute count of omissions, complete newest entry, no raw client words, no term or matched quotation.
  Reuse the protected section and its existing budget. A run cannot create, replace or close it. The release's own
  desk entry must not void it.

### 21. Order of locks

One job per transaction. Resolve immutable keys without a lock, then hold job, worker's run when present, request
and outbox when present, affected parts in id order, the contact, relationship, authority, channel and use in that
fixed order, then the CEO principal and the deal in that order FOR SHARE when deciding, authoritatively evaluating
a delivery or recording its reading. Read-only projections take no extra locks and cannot authorize a dispatch.
Re-read all eligibility facts in a fresh statement after waiting, including the same signed-in CEO on his doors.
Take the reference rows FOR SHARE too. These shared locks are never upgraded. Active job, run, request, outbox and
part locks are FOR NO KEY UPDATE, under the chain's engine-first order where the engine row is needed. A ruling
writer locks the CEO row FOR NO KEY UPDATE, so a key-share lock alone would not sequence a ruling with a release.
Keep a ruling write in its own transaction. A fresh post-write identity check on the CEO door must also succeed
before return, including after any unique-key wait. No branch holding the job takes a conflicting lock on an
existing source, ask or screening that another door takes before the job. Use ordinary FK protection of immutable
parents. Avoid any new blocking wait in the engine's nonblocking sweep. Skip a busy job or resource and return
`again` when appropriate. Keep `fn_event` the only event writer. New words are `action.requested` (alert for a
delivery), `release.answered`, `outbox.queued`, `action.voided` and `delivery.unreadable`. Use ids and small
reasons, never bytes or words. Reuse 25's screening events, alerts and look, and the chain's bare wake. Preserve
the existing rule on a failed look.

## 7. A client can answer only for what was sent

### 22. The sending behind the question

Extend `artifact_ask` by a trailing `sending uuid default null`. A choice forbids it and still needs current
versions. An approval requires the one confirmed receipt on this job, this gate, its client, deal and offered
version. Only its owner asks. Reject missing, void, probe, queued-only, another part or job, duplicate use or a
superseded sending. A newer unsent artifact can stand. The question still names the **sent** number, never the
latest by accident. A later receipt for a revision supersedes the older sending for a new question. A lost reply
compares the sending too.
- Store the id on `asks`, unique where present, and enforce approval versus choice shape. Add a composite receipt
  reference including job and gate, and enforce the offered artifact against the receipt in the sole writer and the
  receiving door. `fn_approval_give` (private) also receives required trailing
  `sending uuid, received_at timestamptz`. `sending` always means the request UUID in `delivery_receipts`, never an
  event number or a client-supplied reference. `received_at` is the trusted ingress time from 28, stored on
  `approvals`, finite, mandatory, compared on replay and never passed through from message text. A replay compares
  the sending against the original immutable ask before returning the original result. A new reply is valid only
  for the latest outstanding question at that gate. Require the exact ask, version, deal and sending together
  before counting the message. For the stage's single contact require the same contact, party and channel use as
  the confirmed sending, reauthorized at message time. Keep all four standing authority tests, newer contrary
  answers, deduplication and the worker's reading in 28. Require
  `made_at <= sent_at < said_at <= received_at <= given_at` in comparable trusted time. Retain the strict 26 test
  of made-at before said-at. The reply can precede recording the question. If timing or the reference is uncertain,
  28 holds the message. A message at an ambiguous time or about another sending cannot answer it. A yes opens work
  only on its named input through 26. A no allows a revised sample on this job, never a repeated identical send. No
  automatic decision from praise or a keyword in this piece.
- **`fn_gate_met` for `client.approval`.** Compute the newest confirmed sample of this gate by its request number.
  Return a number only if its own unique question is the gate's newest, the receipt and offered version agree, and
  the authorized answer to that question is yes. Return nothing for a held reply or unresolved correction
  affecting this gate, including one received after a yes. Test §7.1's resolution directly from the later
  producing instructions, receipt and answer, without requiring the gate to be done first.
  No confirmed receipt, unanswered latest sending, no, or a more
  recent unresolved sample request gives no result. Submission of another sample before resolution of the previous
  question is closed by decision 16. Check the newest confirmed sending independently even over a planted or future
  two-sending history. A newer artifact alone changes nothing. `fn_run_over`, `part_transition`, `fn_desk_write`,
  the delivery ancestry check and §7.1 all consume this rule. Keep the choice branch as in 26.
  `fn_artifacts.approved` remains a historical per-version fact, never evidence for a newer sending.

### 7.1 When the job can end · [1n], 2026-12-17

This is PLAN §2 N.13 items 3–4 in the common law. It changes the conditions for the two terminal moves.
A delivery receipt is evidence for one act. **Writing it never sets the job to delivered.** The current
`job_transition` admits only closed after delivered. Keep that protection and the guards on opening parts,
moving them and taking client answers. All work and answers must therefore precede the terminal moves.

**Obligations at birth.** Piece 27 creates the kept stores below under §2. Pieces 30 and 31 install the
test definitions and inputs with the type, before birth. `completion_profiles` is keyed by company, type and
book version, with the required graph and check rules, choice, acceptance, final act, and settlement condition.
Bind the signed trial terms in `commission_terms` by deal and profile, including the agreed output, checks and
correction rights. For the internal profile fix the recipient principal, active seat and company purpose at
installation. No worker selects a profile. In `job_open`'s single snapshot, match the actual birth, terms and
mandatory graph, including the recipient assignment. Copy the obligations once into `job_completion_terms`
keyed by job with profile, company, book, type, client and deal where applicable. A replay uses that copy.
Reject mismatches on trial births. Unconfigured types retain their birth path with an explicit unconfigured
terms state that cannot complete. Stage 3 takes the terms per commissioned unit.

| Trial | Choice | Required result |
|---|---|---|
| One-page site | Pick | Checked merge tracing to the pick, screened, released, sent and accepted for that sending. |
| Client program | None | Checked program with the same screen, exact release, receipt and acceptance. |
| Internal program | None | Checked program and distinct verified use by its assigned recipient. |

For the two client trials a verified yes to the latest required sending settles the agreed round only when all
covered corrections are satisfied. This is a fixture term. Missing or ambiguous terms, silence, elapsed time
and a CEO verdict never establish client acceptance.

**Receiving a reply.** Piece 28 owns `inbound_receive` and `inbound_messages`. Before acknowledging ingress,
retain the source key, digest and trusted receipt time. Atomically put each matching message in 27's
`reply_holds` keyed by (source, message key), with job, client, deal, sending and ask where known. Hold a
possible reply on the identifiable job even before the question exists. Resolve uncertain routing at intake,
without assigning it to a guessed job. A hold blocks settlement, dependent claims, proposal, release and dispatch pending interpretation.
Keep holds
and append one `reply_dispositions` row per hold on resolution with evidence, reader and time. A changed
replay fails. An exact replay returns the retained disposition or pending hold even after closure. The account owner reviews superseded and post-close messages against the terms via 28's scoped
intake record, escalating disputes to the CEO. Never alter a closed job, use its spent deal again or answer
a different question. Further work outside the agreement takes the offer path.

- **Lock order.** Take source, existing ask if present, then job, then the run and remaining locks of 21.
  Recheck after each wait. If an ask appeared, retry from the source in a new transaction. Never hold a job
  while acquiring a conflicting source or ask lock. The sweep reads committed holds under the job lock.
  A winning intake blocks closure, a winning close leaves the incoming record for late review.
- **28's restricted work.** On a live job only the private intake path may create a reserved class check
  `reply.read` bound one-to-one to a hold and its authorized reader seat. In both `run_claim` scans and
  `part_transition` allow this ready part during approval or release waits without changing them. Require the exact
  hold, job, seat, active agent, lane, dependencies and grants under lock. Also process holds while working.
  Allow the owner to ask about a confirmed sending if the message preceded its question. No ordinary claim
  during a wait. Reject ordinary uses of this run in `fn_run_may_act` and every independent worker check.
  28 grants only `os_engine` the scoped reply read and report calls, checking current opener, engine life,
  agent and binding on every act. Permit
  only that message's screening, interpretation, required run accounting and end. The reader login can file
  intake only. Preserve normal lease loss, retry, cap and repair. Rescan unfinished holds after restart.
- Screen the message separately before interpretation. Store a screening doubt on that message for the CEO,
  without taking a second job wait. Refusal quarantines it without answering or cancelling the order.
  Read free wording in context. A request for changes even with praise is no acceptance. Keep unclear meaning
  for the CEO's interpretation or clarification from the client. Keep his reading separate from the screened
  original. Neither doubt gives an answer. Persist the reader's finding keyed by hold and run before
  ending that run. 28 adds `reply_reconcile()` for `os_engine` alone. Its engine loop calls this on wakes
  and ordinary passes including restart, in a separate transaction before `needs_sweep`. Apply a completed
  finding once the question and any clarification exist. Recheck the authorized binding and lock in the
  order above. A pending hold alone never counts as progress.
- **One answer.** For acceptance and every correction enforce decision 22's verified source, actual contact,
  party, principal, authority, channel use, client, deal, sending, version, trusted time chain and contrary
  message checks. Hold uncertain ordering. An unanswered question gets its one answer through
  `fn_approval_give`. For a covered change write its no and one linked `job_corrections` row in the same
  transaction as the disposition. Key a correction by id and unique hold, referencing that answer, job,
  gate, sending, version and verified message facts. After an answer append only the later correction
  referencing the existing answer. Preserve the yes as history. Never count the no and its correction twice.
  Piece 27 supplies the private correction writer and guarded reads, 28 invokes it. Wake on commit.

**Return to work.** From the hold onward, block dependent claims in both scans, new dependent effects and
completion. A confirmed correction invalidates the gate immediately. After an answer the ordinary sweep can
resume the job even on a no. Drain active affected runs without allowing stale publication. Preserve any
unresolved request pointer through reconciliation. Under the job lock `needs_sweep` returns completed
dependents in reverse dependency order, then the completed gate, through `part_transition` to waiting.
A gate already ready stays available. Return a waiting gate to ready once its prerequisites and any request
wait permit. Recheck after losses or repairs. Track the reset once per correction by linking its id to the
gate's reset or existing ready event in `correction_returns`. Keep the owner assignment. Only its fresh gate
run opens the next producer, checks and reader through decision 12 with `before` set to this gate. Rebind
dependent specs to the new accepted number before finishing the gate.

- The private opening path records each covered correction in `correction_inputs` keyed by job, producer
  spec number and correction id. Require exactly the open set in the effective instructions and preserve the
  previous rounds. A correction is satisfied only by a later producer naming it, a fresh checked, screened,
  released and confirmed version from that producer and its own verified yes after that correction. Compute
  this from the immutable chain. A new correction after release changes decision 16's evidence and prevents
  dispatch. Apply decision 17 to void or reconcile. An already sent successor still needs its own answer.
  A yes to work missing a late correction cannot clear it or prevent another revision. When the evidence
  is otherwise unchanged, releasing a hold as unrelated leaves the original gate and permission intact.

**Execution proof.** 27 defines `program_cases` keyed by case id with profile, purpose (check or use), revision
instructions, expected recipient for use, authorized tool, fixture and independently fixed expected report.
31 installs the invented cases including the corrected expectation. The private spec writer binds the case to the effective
producer instructions and purpose in `program_inputs` keyed by job, spec and purpose before execution. The trusted runner in 31 and later 39–40 verifies the
program copy against the manifest, supplies that exact fixture in isolation and captures the actual output
itself. The worker cannot provide a report, select the expectation or call the database directly.

- Under `os_engine`, call `program_report(run uuid, call uuid, case_id uuid, output bytea)` returning the
  report digest after `call_end` commits and before `run_end`. Check decision 16's holder and current run,
  job, exact assigned check or recipient part, actor, purpose, case, tool grant, successful call on that run
  naming that program and its still-effective version. Require a separate current recipient run and call after
  the independent pass, on its own use fixture. Keep `program_executions` keyed by call with these identities,
  program number and manifest hash, exact input, expected and actual bytes and their digests, time and computed
  match. Use bounded invented reports only. Return the original on exact authorized replay. Reject replacement.
  This is the report's publication path. Keep `artifact_put` for work parts only.
- Require the independent check's `artifact_check` to agree with its own execution comparison. A wrong total
  is a successful execution with a negative check. Require the latest successful run of each required part
  with a matching report at proposal and completion as applicable. A plain tool outcome proves neither.
  For internal use require the effective checked version and the distinct successful use record, scoped to
  the intended recipient and company. Internal completion needs no client receipt or release and creates none.
  A legitimate completed external act is allowed. Open requests still block.

**Who closes.** The existing `os_engine` grant on `needs_sweep` is the only runtime entry to private
`fn_job_complete`. Extend both the candidate query and locked second look independently of need shortages
and answered waits. On wakes and ordinary sweeps including startup, consider working jobs whose last part
has finished, plus pending resets separately. Recheck after any wait under 21's nonblocking job lock. Resume
answered waits first and revisit on the next pass. Skip ineligible rows without starving other jobs or
reporting progress. On closure notify once and return `again` under decision 19. No executor is needed.

- Require configured terms, the complete mandatory graph, no open part or run, no failed mandatory part and
  no unresolved question, hold, correction, claim, dispatch or contractual obligation. For a client derive the
  contracted result from its latest required confirmed receipt, exact release and applicable acceptance chain,
  including the checks for that version. A newer unsent artifact alone neither replaces nor disqualifies it.
  A real withdrawal or unresolved successor request blocks. A distinct `delivery.final` also needs the
  completed sample gate and its own receipt. Use it only where no further acceptance or correction right attaches
  to that final act. Otherwise use `sample`. Never resend an accepted result to close.
- Insert one kept `job_completions` row keyed by job with company, version, manifest hash, proof kind and
  references, actor and time. Enforce same-job composite keys throughout. In the same transaction call
  `job_transition` for client `working → delivered → closed` with two events or internal `working → closed`
  with one. Require that transaction's matching proof on each move and preserve the existing event guard.
  Roll back proof and moves together. Exact replay returns the original, other evidence cannot replace it.
  27 tests through the sweep with fixtures only for unavailable writers. 28 supplies real ingress and 41
  the receipt writer. 31 proves the complete scripted paths through the authorized doors.

### 23. Upgrade and ownership

Apply with services stopped, lock the affected tables in the chain's order, fail before change over an existing
release wait without its record, an open screening question without a usable binding, an unbound approval question
or a colliding new reserved class rule. Never fabricate a receipt or approval for old rows. Preserve all valid
earlier order rows, choices, runs and events. Test refusal over incompatible data with the original rows and schema
intact. Preserve standing order reports with a literal order backfill. Old choice asks have no sending. Historical
incompatible approval rows require evidence and an explicit migration decision before installation on such an
instance. Drop replaced signatures before installing the new ones, including `desk_read` whose return shape
changes. Include `delivery.screen`, `test.probe` and `delivery.final` in reserved-rule collision checks. Preserve
the unchanged `client.approval` rule on old completed jobs without an approval ask. Repeat changed checks in full
under their names. Write the new vocabulary and event types in the reference pass. Regenerate the door types,
snapshot, privileges, lists, kept-row proofs, anchor-relative upgrade, fixture texts and affected older locks per
`foundation/contracts/the-chain.md` §§3, 6–9, leaving the anchor where it stands. When moving a former positive
case, supply the missing evidence and a negative twin. Do not waive it.

**[1n] Existing jobs.** Preserve terminal rows and their events without inventing retrospective terms or
completion records. Reject a stranded pre-upgrade `delivered` row. For live jobs with no terms, require a
reviewed one-to-one mapping from the existing birth, book, graph and signed scope or internal assignment to
an evidenced profile. Install that mapping with the upgrade before enabling closure. If evidence is missing,
ambiguous or conflicting, refuse the upgrade atomically. Prove an empty anchor, a compatible populated 0022
upgrade with later completion by sweep, unchanged terminal history and refusal without partial changes.
Never infer completed work or default to internal use. Leave earlier migrations untouched.

### Files and interfaces for the two writers

- `db/schema/0023-the-outward-path.sql`, `db/reference/action_handlers.json` and `db/reference/event_types.json`.
  New tables are `action_handlers`, `action_rules`, `action_requests`, `releases`, `outbox`, `action_voids`,
  `delivery_receipts`, `delivery_reads`, `delivery_faults`, `delivery_accounts` and §7.1's `completion_profiles`,
  `commission_terms`, `job_completion_terms`, `reply_holds`, `reply_dispositions`, `job_corrections`,
  `correction_returns`, `correction_inputs`, `program_cases`, `program_inputs`, `program_executions`
  and `job_completions`.
  28 links inbound messages to the hold keys and owns its restricted run bindings. The two classifier rows are
  installation data. The handler is reference data. Supply the seed and reference proofs independently.
- `db/functions/` holds the five new public doors in §§3, 5, 6 and 7.1. `delivery_unreadable` returns text.
  `actions_read` returns the columns in §5 order, with text for effect, purpose, hashes, status and reason, integer
  for artifact, UUIDs for keys and timestamptz for receipt time. Use private helpers for the single classifier,
  byte checks, evidence calculation, eligibility, wait resolution, guards and voiding. No alternate writer. Revise
  `rulings_read`, `screen_report`, `screen_decide`, `job_open`, `artifact_check`, `artifact_ask`,
  `fn_approval_give`, `fn_gate_met`, `fn_answers`, `desk_read`, `fn_desk_write`, `fn_part_open`, `job_transition`,
  `part_transition`, `fn_moved`, `fn_run_over`, `run_claim` and `needs_sweep`. Add private
  `fn_job_complete` called by the sweep, the completion guard, the correction writer and reset logic, and
  engine-only `program_report`. Keep the old public `run_end` interface. Prove the existing order-only read, protected answer writer and input keeper still work. Leave
  `run_end`'s earlier lock-order issue at BUILD §11.
- `foundation/tests/outward/` and the piece-27 lock. Include the real signed-in route and the standing upgrade and
  permission proofs. Regenerate `foundation/chain/src/doors.ts` from the measured catalogue. Check the engine's
  existing replies in `foundation/engine/src/loop.ts` and the former approval, release-wait and desk-read cases in
  artifacts, runs, law, birth, desk and snapshot. Do not touch the live bench while the nightly run owns it.

## 8. Proof before implementation

No database run is authorized while the nightly run holds the bench. First measure the new assumptions when free,
then write the failing tests independently before the code. Use service logins, a real signed-in non-CEO and the
test CEO, two connections with barriers and checks of actual persisted state. Privileged planting is restricted to
prerequisites with no writer yet and negative guard tests in transactions that roll back. Pair each failure with a
working control that differs by one fact. Assert the exact rejection layer and reason, counts, principal, event and
absence of side effects. One continuous story must pass from first request through refusal, revision, receipt,
client yes and distinct final before the proof is complete. Use invented terms and synthetic content only.

| Group | Cases the tests must distinguish |
|---|---|
| A · Installation | Fresh and upgrade from the anchor and 0022, second application identical, incompatible wait and approval fail atomically. Schema, roles, RLS, dropped signatures, references, missing handler and removal of a used word. Every keeper against update, delete and truncate, including a decision field changed after yes. Mismatched and partially empty composite keys, false or absent release, wrong job, part, run, hash and company. |
| B · Authority | A valid account owner asking for an artifact with label `probe` reaches the gated delivery rule. Separately test a truly empty autonomous probe through dispatch eligibility. Give a foreign opener actual execution rights for the `run.not_yours` test, and prove lack of execute independently. For each worker door and both new subject branches, unknown, foreign, ended, old engine, inactive actor and terminal job. Another service writing directly. Forged classification, probe with an artifact, no recipient, arbitrary label, missing rule, missing handler, wrong seat and owner, other client, reader-only use, ended authority, erased contact, changed address. Distinguish real sign-in from CEO sign-in and revoke it while blocked. |
| C · Content | Read A then report B in the same ruling period, including equal hashes. Reject either reader writing a check of B. Two-witness refusal with and without a picture, strict UTF-8 visual and mixed content. Fault → owner alerted → corrected version read again. Order passed then changed delivery refused. Omitted, empty, swapped, damaged and foreign bytes, wrong digest, size boundaries, undecodable data, a picture alone and next to text, hidden canary in last file, no leakage. Named mark, unmatched quotation, different file boundaries, marked clear with reason, no terms in logs, no rule, changed ruling before report, before decision and after yes. Prior order allowance, delivery doubt allowed or refused, later independent order question, no deal reuse and no job cancellation on delivery refusal. |
| D · Quality | Two active masters, two concurrent same-client births on different deals and a later birth after the load shifts. No check, wrong or partial check, failing check, latest run lost, reader also maker, retracted result, class check missing, pick absent, stale pick, pick versus merged work, sample before approval, work behind it held, latest gate answer negative, revision after a yes. A new in-force version even with identical bytes is a different version. |
| E · Desk | Change and restore an input between read and request, again between request and dispatch. A different slice of the same run and a later lookup cannot stand for the delivered slice. No slice, wrong run, spec or decision replaced, entry closed, result loses force without a new desk entry, input version superseded, re-read and retry. A release must survive its own desk line. Very long escaped answer, client words withheld, newest whole, omission count correct, protected against worker replacement. |
| F · Identity | Independent hash vectors with multibyte and delimiter-containing fields, framing and null versus empty. Original replay after a lost response and after the run ends. Successor retry, two concurrent submits, stale predecessor after a revision, same effect under another label, repeated receipt, changed content under previous id, rejected then revised, void and fresh permission. Destination restored with changed generation, same version under a different purpose, prior receipt still stops the send. Exactly one outbox and one event sequence per authorization. |
| G · Transaction | Probe auto-enqueues only its fixed empty effect. No delivery queue before yes. Real signed-in stranger, forged actor and hash, wrong request, refusal then yes, yes then refusal, two yes calls, many callers, loss of response and exact replay. Force failure separately at decision, event, desk and enqueue, roll back after a success and retry. Assert no partial record, alert, look or wake. |
| H · Waits | Routed or missing question, wrong job, unrelated wait, stale resume, concurrent answer and sweep, missing tool before and after decision, last finished part and lost tool. Cap minus one, pause, late end, dependency wake, extra prerequisite, block and repair, no pointer switch. A pause never makes a result stand. No, void or definitive non-send permits rework. A terminal result must belong to this run and stand after finish, never before. Rejected final opens corrections and can reach a fresh request. Yes alone never frees the receipt wait. Event guard in a savepoint and with an old event. |
| I · Voids | At proposal, decision and next eligible dispatch test authority expiry, address changed and restored, replacement and retraction, failed check, cancelled job, later ruling and old facts restored. Decision versus cancellation in both orders. Stale observation cannot reactivate approval. Exercise contention and forward progress with many unrelated jobs. Reject a receipt for a void or an unapproved row. Simulate executing → unknown while blocked, repair before and after each conclusive outcome, late confirmation after a change, no repeat while parked. |
| J · Client | Seed confirmed receipts only under fixture authority. S1 yes with S2 confirmed before its question cannot close the gate. S2 unsent alone leaves S1 intact. S1 check does not need to name S2 or final F. Reject an answer later than verified receipt by intake. Asking too soon, later version now in force, another deal, recipient, job, part, version or sending, lost reply, old message, tie, quick answer before question, newer contrary message, second use of a receipt. A refused revision stays on this job. 31 proves the complete scripted story. 41 proves the test receiver count and bytes, deaths on either side, unknown parked, disabled executor and restart. |
| K · Regression | All touched doors retain their prior refusal, successful and replay cases except the tightened prerequisites named here. Test the one writer of each protected fact, indexes, fresh application and real upgrade proof, older locks and generated types. No second queue or credential. |

**L · Completion [1n].** Exercise the following through the actual grants, with the receiving and dispatch
fixtures replaced in 28 and 41. The extra rounds are separate from 31's two-sending control.

- Omit each site check, rule or pick individually. Prohibit choices on both programs. Isolate the negative
  total check, then prepare its repair through the owner gate. Contrast a broken checker.
- Verify the reply-only run during an approval wait, wrong actor, ordinary work denied, lost worker and
  restart, early message, screening doubt, unclear meaning and later clarification. Reject wrong sender, use,
  authority, deal, sending, version, time and changed replay separately on corrections too.
- Replay a correction and count one no and one linked record. Repeat after a yes with a dependent running.
  Show immediate gate failure, reverse return, owner claim, replacement and rebind. Cover two successive
  correction rounds and a second late correction between release and dispatch. Reject stale or incomplete
  inputs at each step. A newer unsent file alone still lets the accepted version close.
- Race source, answer and sweep in both orders. Verify no deadlock, post-close account review without a new
  job and no lost hold. Race two sweeps and interrupt between proof and events. Restart after the last fact
  with no wake or executor. Assert one proof and exact moves on both paths. Try a bare terminal move and
  the pre-upgrade cases in 23.
- Substitute job, program, fixture, expectation, report, checker, recipient, run, tool and call independently.
  Refuse a late or failed call, the independent check reused as use, stale proof, a client on the internal
  path and any unresolved request. Permit an internal finish after an unrelated authorized act settles.

**Measurements when free.** Record actual timings and query plans for the byte and text limits, repeated marks and
a large rejected input, both normal and busy sweep with many unaffected jobs, effective evidence over a large desk,
real sign-in timeout, lock order and interrupted waiting. Test rollback and a nested write. A timeout, quadratic
growth, exposure of contents or starvation is a reason to correct the design before relying on it. Do not present
any of these as measured in this contract.

## 9. Handoffs and limits

- **28–29** bind inbound origin, time, meaning and sending to the recorded client question. An ambiguous reference
  waits for clarification. An order, a delivery and a message have distinct screening subjects. A chat turn is
  never an approval.
- **30–31** fix the trial's class graph, account owner, choice → merge → independent check and delivery screening →
  sample gate. The one-page story uses its single successful sample receipt. Fixture release and receipt must
  follow the actual order. No real send.
- **31 [1n]** also runs the small order-file program in both forms under BUILD §6. The release-free internal
  order and the commissioned revision both close by §7.1. No choice question is asked for software.
- **35–36** show the reviewed version, source of the request, exact recipient and full decision context from the
  held records in the CEO's language. Show a rejection, a void and an uncertain dispatch distinctly. No decision
  through a preview.
- **39–40** give the reader the verified files in isolation, identify the production attempt, enforce trusted
  rendering, the quality and handover checks, and handle an ended or paused run without a second end. A failed
  screening leads to a corrected version through the owner. Never put a secret in a model input. This database
  cannot establish what a worker actually saw, what a file depicts or the fidelity of a human judgement.
- **41** checks registry equality, claims one eligible row under the job lock, commits executing before I/O,
  verifies the exact route, manifest, every file and absence of detectable secrets on the copy actually sent. No
  changed bytes sent. Uses this request's key at the receiver. Durable outcomes, unknown parked, no automatic
  repetition, confirmed receipt and one wake. The engine sweep alone applies §7.1. An executor must never consider a raw
  outbox row sufficient authorization.
- **Stage 2 and later** retain N.8's expiry boundary and reconciliation, the wider policy and payment controls,
  approved changes as new acts, a trusted relay, erasure and backup. A new channel, media limit, alternate
  recipient or act needs its own concrete authority and input proof. No provider behaviour or real delivery is
  established here.

**Exit.** One contract review and its dispositions, then the tests and lock at red, the implementation at green,
affected tests and typecheck, the three independent code reviews and verified corrections, chain proofs and locks,
records in the existing plan and BUILD. Only the CEO's own review can settle his acceptance.

## 10. Blind contract review and changes before tests · 2026-12-17

A separate GPT-6.3 Astra session at max examined [the frozen input](blind/SPEC.md) in 554 seconds. [The
report](ASTRA-contract.md) rejected that first draft. The changes below are the lead's treatment of every finding.
These are requirements to prove. The later reviews below cover the [1n] amendment. Fable's separate review of the build
remains outstanding.

| Finding | Change in this contract | Proof group |
|---|---|---|
| A1 | §7 takes the latest confirmed sending's own question and answer. A newer unsent file alone has no effect. | J |
| A2 | §4 binds each quality obligation to a producer and round. The sample checker never owes a check on a future final. | D, J |
| A3 | §§4–6 bind the version in the owner's act after the checks, without rewriting the instructions of a working gate. Rework is available before either gate. | D, H |
| A4 | §3 fixes the reader, run, version, manifest and ruling revision on first reading. | C |
| A5 | §3 specifies technical failure, mixed-content refusal, doubt and the restricted clear path. | C |
| A6 | §3 excludes both readers from the quality check door. | C |
| A7 | §§5–6 give interrupted effects precedence over invalidation and preserve the matching part wait through repair. | H, I |
| A8 | §4 starts the change check at the identified slice and tests both intervals. | E, I |
| B1 | §4 keeps the same owner across this trial client's jobs, with serialized assignment. | D |
| B2 | §5 separates the endpoint generations in the permission from the stable test for prior delivery. | F |
| B3 | §7 binds the actual sending and trusted time of intake. | J |
| B4 | §3 gives a technical failure its record, alert, completion and return to the owner. | C, H |
| B5 | §6 checks the final result's own run before completion and standing after completion. | H |
| B6 | §5 separates probe eligibility from delivery proof. | B, G |
| B7 | §8 pairs refusals with working controls and distinguishes authorization layers. | A–K |
| C1 | Pre-existing `run_end` ownership lookup remains in BUILD §11, already identified by piece 22. No change to that door in 27. | K |

**[1n] Amendment reviews.** [Astra](evidence/change-1n/ASTRA.md) and
[Fable](evidence/change-1n/FABLE.md) reviewed the same amendment before these corrections. Both held it.
The following are design changes and pending proofs, separate from the build review.

| Findings | Disposition and proof |
|---|---|
| Astra A1, C1 | §7.1 and BUILD 28, §11 separate reply-only claims, screening and interpretation. L covers recovery. |
| Astra A2, Fable A2, B1–3, B8 | Decisions 16, 21–22 and §7.1 bind the refusal, late correction, gate, permission, lock order and owner return. J and L include late review. |
| Astra A3, C2–3 | Decision 12 and BUILD 30–31 specify negative checks, producer inputs, site coverage and lesson order. D and L. |
| Astra A4, B4, Fable B4–5 | §7.1 and BUILD 31 separate execution and recipient use. L tests substitutions. PLAN N.13 defers the revenue assertion to stage 3. |
| Astra A5, B3, Fable A1 | Decisions 19, 23 and §7.1 assign sweep closure, contractual version and upgrade proof. A and L. |
| Astra B1–2, Fable B6–7, B9 | PLAN N.13, §6 and the revenue list assign B85 the project and installation trials and retain the accounting gap. |

**Additional choices.** Only changes affecting the reviewed work invalidate it. The restriction on simultaneous
runs is bounded to this trial's submission. The trial's byte and text limits, owner assignment, route and media
handling need proof before wider use. No quota, billing or provider decision is made here.

The lead used the [Opus 5.5 reading at high](evidence/opus-audit.md) for the standing interfaces and a separate
xhigh reasoning hand for the two waits. The reading was advisory. The blind review used the same model family as
the lead. It does not discharge the different-maker code reviews.
