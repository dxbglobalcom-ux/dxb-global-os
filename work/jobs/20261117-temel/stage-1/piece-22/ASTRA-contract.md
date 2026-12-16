# Blind contract audit — Piece 22, The Desk

**Verdict — REFUTED. The contract is not ready for test writing.**

I found **eight blocking findings and ten corrections to make now**. The most serious faults concern the authority of a reader, the version of an instruction a worker receives, and the recovery of information omitted from a slice.

The underlying design remains viable. In particular, keeping one immutable record, deriving what is in force, restricting a worker to its own job, and serializing writes through the job row are sound choices. The corrections below stay within that design.

## Scope and evidence

I audited only the supplied [blind contract](work/jobs/20261117-temel/stage-1/piece-22/blind/SPEC.md).

| Check | Result |
|---|---|
| Repository revision | `a0644e0e` |
| Blind contract | 340 lines, 29,700 bytes |
| SHA-256 | `50188f716158d7e2acccd98faddede4691f363f896c9e3c60015efd7e2a8ad6d` |
| Referenced baseline | `git diff --exit-code HEAD` confirmed the specified plan, build, contracts and standing SQL match HEAD |
| Knowledge graph | 30 commits behind HEAD. Used current sources for evidence |
| Failure scenarios recorded before opening the contract | 42 |
| Operation pairs examined | 45, including each operation against itself |
| PostgreSQL execution | **UNVERIFIED**. No database was used |
| Repository changes | None |

The audit is a single read-only pass. The local continuity registration could not be made because its database is read-only and registration requires reading the restricted `STATE.md`. This did not prevent the audit.

### Source references

Throughout the report, line numbers use these abbreviations.

| Reference | Source |
|---|---|
| D | [Piece 22 — blind SPEC](work/jobs/20261117-temel/stage-1/piece-22/blind/SPEC.md) |
| PLAN | [Foundation design](work/jobs/20261117-temel/PLAN.md) |
| BUILD | [Stage 1 build](work/jobs/20261117-temel/stage-1/BUILD.md) |
| P20 | [Piece 20 contract](work/jobs/20261117-temel/stage-1/piece-20/SPEC.md) |
| P21 | [Piece 21 contract](work/jobs/20261117-temel/stage-1/piece-21/SPEC.md) |
| CHAIN | [The chain and its discipline](foundation/contracts/the-chain.md) |
| 0016 | [Jobs, parts and the law](db/schema/0016-jobs-parts-and-the-law.sql) |
| 0017 | [Runs and the claim](db/schema/0017-runs-and-the-claim.sql) |

---

# Part 1 — Before opening the contract

These are the failure scenarios I recorded from the brief, the design and the standing SQL before reading the blind contract. They are hypotheses to challenge, not findings against the contract.

### Isolation and authority

1. A runner accepts a substitute run belonging to another worker of the same engine.
2. A correct run is paired with another job, whose row is locked before checking scope.
3. A correct job is paired with another job's part or a sibling part.
4. An entry opener checks the run but looks up the entry by its ID alone.
5. A replacement, destination or input points across jobs.
6. A NULL client becomes a wildcard or bypasses a composite foreign key.
7. Two jobs of the same client, or two internal jobs, collapse into one scope.
8. Missing, private and disallowed objects give different errors, waits or counts.
9. Global sequence gaps or a foreign cursor disclose another desk's activity.
10. A read record pairs one run with another desk's entry or leaks content through a broadcast.
11. An agent is suspended or loses its principal while waiting.
12. An unattended machine run inherits the engine principal's owner powers.
13. A checker or former owner changes the plan through another permitted entry kind.
14. A worker closes or supersedes the checker's finding before its retry.

### What remains in force

15. A singleton has two roots because NULLs are distinct.
16. A predecessor acquires two successors, including through concurrent inserts.
17. A successor changes job, kind, part or addressee.
18. A single multirow insert creates a cycle or an orphan outside the current layer.
19. A nullable check accepts an invalid row through SQL's UNKNOWN result.
20. Closing or reopening an item deletes history or revives an obsolete version.
21. Timestamps select the wrong winner after a clock reversal or tied writes.

### Time, failures and recovery

22. A read combines an old plan with a new decision across statement snapshots.
23. A run ends while a writer waits and the writer trusts its initial check.
24. A restart changes the engine's life after the check but before publication.
25. Renewal, ending, sweeping and desk operations take the job and run in opposite orders.
26. A part reopens or a job ends while its status is cached.
27. A failed transaction leaves a notification, counter or supersession behind.
28. A broken producer's provisional result passes as its completed result.
29. A dependency reopens and the previous artifact version remains an input.
30. A retry loses the last handover, a failed check or a pending outward act.
31. Blind seats learn about one another through a headline, count or direct open.
32. External mail becomes an instruction or the giver's wording is edited.

### Budget, growth and future integration

33. A long brief and decisions exceed the smallest budget before other rows enter.
34. Headlines, delimiters, escaping or omission notices overflow the final allowance.
35. Characters, UTF-8 bytes and provider tokens are confused.
36. A large first item starves later essentials, or equally ranked items drift between reads.
37. An omitted item has no address, or pages skip or repeat rows after new writes.
38. A million historical rows are loaded, sorted or sent before the slice is cut.
39. Unlimited tiny items or huge results defeat the small start.
40. Missing results, cards or specs are silently counted as present, or an unobserved value becomes zero.
41. Birth, intake, check evidence or handover later requires loosening a key or public grant.
42. A table grant or definer helper bypasses the run-scoped door.

---

# Part 2 — Audit findings

## 2.1 Blocking findings

### A1 — The replacement error order can disclose another desk

**Claim** — A foreign entry and a nonexistent entry always receive the same answer.

**Verdict — REFUTED**

**Finding and evidence**

D124–131 requires this order inside `fn_desk_write`:

1. Shape, including “a `replaces` of another kind or another part”.
2. `desk.too_long`.
3. `desk.not_on_this_desk`.

D129–131 simultaneously requires a foreign entry and a missing entry to have identical answers.

Consider a worker allowed to replace a result on job A.

1. It supplies the number of job B's decision as `replaces`.
2. The writer finds the entry and checks its kind.
3. The candidate receives `22023`.
4. The worker repeats the same request with an unused number.
5. No kind can be compared. The candidate reaches `desk.not_on_this_desk`.

That implementation follows the stated order and exposes the existence and potentially the kind of another desk's entry.

D222–223 protects the preliminary `desk.not_yours` question by limiting it to entries on the same desk. It does not impose that same restriction on the earlier shape comparison inside the helper.

The same concern applies to the destination part, input entries and a replacement's part. A foreign part's status must never determine the answer.

**Correction required**

Separate argument shape from facts about stored rows.

- Validate arguments without inspecting an entry.
- Derive the authorized job.
- Resolve every supplied ID under that job.
- Give foreign and absent IDs the same error, message and observable database effects.
- Only then compare kind, part, authorship, current status and replacement status.

The cases must include foreign replacements of both matching and different kinds and parts. Otherwise the most revealing path remains untested.

---

### A2 — An authorized reader can receive information written after its authority expired

**Claim** — A worker whose run or engine life is over cannot read, and a slice represents one moment.

**Verdict — REFUTED**

**Finding and evidence**

D154–156 promises one statement for everything the slice says about the desk. It calls `fn_run_may_act` first.

The standing [fn_run_may_act.sql](db/functions/fn_run_may_act.sql#L26-L51) takes the run's row and then reads the job, engine life, agent and principal. It does not hold the engine or agent row.

Under READ COMMITTED, its snapshot and the subsequent data statement's snapshot can differ.

A valid schedule follows.

| Step | Session | Action |
|---|---|---|
| 1 | A | Old worker passes `fn_run_may_act`. Its run stays locked |
| 2 | B | `engine_start()` commits a new life |
| 3 | C | A different ready part of the same job is claimed under the new life |
| 4 | C | The new worker writes decision X and commits |
| 5 | A | The original reader executes its one-statement slice and receives X |

There was **no instant at which A was authorized and X existed**.

The same failure needs no restart. Suspend A's agent after its authority check, let another authorized run write X, then let A select the slice.

P21:165–167 deliberately permits an act that was valid at its check to commit beside a restart or cancellation. That allowance cannot explain an act that reads information from a later, unauthorized moment.

The issue applies to `desk_read`, `desk_headlines` and `desk_open`.

**Correction required**

Keep the run lock. Evaluate the live authority facts again in the same statement snapshot that selects each reading door's data, including an empty page or a missing entry. Return and count only that authorized snapshot.

Add the three-session schedule above to §5 C. A two-session restart test alone misses the fault.

---

### A3 — The keys permit replacement cycles and reopening a closed line

**Claim** — Decision 3 makes replacements a line for everyone, including the tables' owner.

**Verdict — REFUTED**

**Finding and evidence**

D69–77 establishes one replacer, matching job, matching kind, matching part and one initial singleton entry.

Those constraints establish the degree of each link. They do not establish that the graph is acyclic.

PostgreSQL permits a self-referencing foreign key to find the row being inserted. It also checks an immediate foreign key against rows produced by the same statement.

Consequently, a table owner can supply explicit identity values using `OVERRIDING SYSTEM VALUE` and insert these shapes.

| ID | Kind | Replaces | Closes |
|---:|---|---:|---|
| 101 | plan | 101 | false |

Or, in one statement:

| ID | Kind | Replaces | Closes |
|---:|---|---:|---|
| 201 | plan | 202 | false |
| 202 | plan | 201 | false |

Both examples can use the same job, valid actor and valid run. Neither contains a root. Neither violates the single-replacer index. Neither has a current entry. A recursive input reader following the second example can loop indefinitely.

There is a separate defect.

1. Decision 301 stands.
2. Decision 302 closes 301.
3. Decision 303 replaces 302 and does not close.

The keys accept all three. Decision 303 becomes current despite D79's “ends a line without a successor”.

The writer's D135 check prevents the ordinary door from doing this. It does not make the claimed database invariant true.

**Correction required**

Require a predecessor to have an earlier immutable order number. With the proposed identity, the simple rule is `replaces_id IS NULL OR replaces_id < id`.

Also enforce that a predecessor is not a closing entry, using a database invariant or a guard. Keep the writer's checks for good refusal messages.

Add direct owner cases for a self-reference, a same-statement cycle, a backwards link and a successor of a closing entry.

---

### A4 — A spec names a version, but the worker receives a different version

**Claim** — The slice carries the inputs its spec names.

**Verdict — REFUTED**

**Finding and evidence**

PLAN:1174–1176 says code holds “the versions of the inputs a part's spec names”.

P20:151–153 explicitly carries “the inputs a spec names beyond that, with their versions”.

D167 instead says:

> where the entry named has been replaced since, the last of its line, with that one's number — a closing one too

Consider the following.

1. An owner writes decision 10, authorizing the use of an agreed design.
2. A spec names 10, section 3, with a reason referring to that design.
3. Decision 11 replaces 10 with different instructions.
4. The worker receives 11 with the original section and reason.

The selected version, section and rationale can now describe three different things.

There is a worse variation.

1. The input is closed.
2. The successor is returned under `section = input`.
3. D157–158's slice columns contain neither `closes`, the original entry ID nor an indication that the version changed.

A worker can mistake the record of a withdrawal for an instruction to act.

Two named versions of the same line can also collapse into one terminal entry despite `desk_inputs_once_key`. A replacement spec can name its predecessor and thereby resolve its own input to itself.

**Correction required**

Preserve the exact version the spec names. Give the worker its current disposition explicitly.

For example, distinguish a current input, a superseded input and a withdrawn input. Keep the original ID, the current successor where relevant, and the reason and section attached to their original version.

An obsolete operative input must require reconsideration before the worker relies on it. Do not silently substitute the latest body.

Apply the same meaning to piece 26's artifact versions.

---

### A5 — Information left out of the slice cannot always be found again

**Claim** — Everything omitted can be recovered through `desk_headlines` and `desk_open`.

**Verdict — REFUTED**

**Finding and evidence**

D174–175 requires a missing dependency result to produce a row naming the part, with no entry.

D191–197 permits that row to be omitted and directs the worker to pages containing current entries.

Suppose the run needs 500 parts whose results are absent. At the smallest budget, under the overlapping-reserve interpretation calculated below, 24 missing-result markers fit and 476 are omitted.

The worker knows 476 things are missing. It cannot learn which 476 parts they are. No entry exists to open, and no headline exists to page through.

Existing results also have a recovery problem. A headline page carries `entry`, `kind`, `part`, `headline`, `written_at`. It does not say whether another part's result is a dependency of this worker. The worker cannot distinguish omitted dependency results from unrelated results using these doors alone.

A closing entry reached through D167 presents another problem. It is absent from the current-entry pages by the definition of D65–66.

Finally, concurrent replacements can make later pages describe a different desk from the original slice. The pages offer no indication of that change.

**Correction required**

Provide a bounded continuation of the worker's eligible sections, including missing-result markers, original input information and the reason each row belongs in that section.

Bind continuation to a stable desk position or explicitly tell the worker when the selection has changed and must be refreshed.

The general desk headline page can remain useful for browsing. It cannot discharge this recovery obligation by itself.

---

### A6 — Provisional results survive failed runs without their disposition

**Claim** — A current result tells a worker what came out of a part.

**Verdict — REFUTED**

**Finding and evidence**

D108 allows a run to write a result before ending. D65–66 makes it current immediately.

Walk the standing protocol.

1. Run R1 writes a result saying the work is finished.
2. Its process dies, or it reports `broken`.
3. [fn_run_over.sql:72–97](db/functions/fn_run_over.sql#L72-L97) increments the attempt count and returns the part to `ready`, assuming the cap has not been reached.
4. R2 claims it.
5. D169 hands R2 the current result.
6. Neither the slice nor `desk_open` tells R2 that R1 broke.

The same issue arises with `lost`, `outage`, `withdrawn`, a failed check, or a previously completed part that has been given back.

There is an important existing protection. A properly declared dependent cannot be claimed while its dependency is unfinished. P20:291–302 and [run_claim.sql:45–51](db/functions/run_claim.sql#L45-L51) hold that rule. A dependent already working also prevents the dependency from leaving `done`.

That protection does not repair the desk record. At the current boundary, R2 can end `done` without replacing R1's result, and the next dependent is handed R1's result. The proposed piece 40 gate will later prevent that particular sequence.

A named input or direct entry opening can reach the provisional result even without that dependency relationship.

**Correction required**

Expose the producing run's disposition and distinguish previous work from a result supporting completion.

- A successor should receive the earlier result as previous work, with its outcome.
- A dependency result should identify the successful run that supports the relevant completion.
- A returned part must invalidate the previous completion for operative purposes.
- A handover needs equivalent provenance.

Keep quality verification and the final `done` gate in piece 40. The desk already has enough information to tell the truth about which run produced a row.

---

### A7 — The allocation rule does not determine one slice

**Claim** — Decisions 9–11 define one deterministic budget walk.

**Verdict — REFUTED**

**Finding and evidence**

D189–193 says to leave:

> the headlines of those never dropped, and at least the smaller of all headlines behind it and half the budget

This admits two materially different readings.

Let:

- `B` be the requested budget.
- `M` be the remaining charge of mandatory headlines.
- `H` be the remaining charge of all headlines.

One implementation reserves:

```text
max(M, min(H, floor(B / 2)))
```

Another reserves:

```text
M + min(H, floor(B / 2))
```

A third implementation can read the second expression as reserving half for the optional headlines alone.

The worked examples in §2.4 show the consequences. At the starting budget, the first reader receives its whole spec and two decision bodies. The second receives only its spec headline and one decision body.

Both can satisfy the wording.

There are additional differences a test author must guess. They include the treatment of the 256 reserved characters, rounding at odd budgets, duplicate bodies, missing markers, the exact charge of a remaining headline and what “oldest” means after a replacement.

**Correction required**

Write one mathematical rule, including the initialization, the charge function, the reserve after each item, the treatment of duplicates and missing rows, and the order of every tie.

I recommend protecting the mandatory reserve through the `max` expression, then reconsidering the positions of retry information as described in A8.

---

### A8 — A retry can lose its check notes and handover despite a valid budget

**Claim** — The worker is handed what the part needs, and a retry starts with its check's notes.

**Verdict — REFUTED**

**Finding and evidence**

PLAN:1111–1115 requires:

> a retry starts fresh with the check's notes in its slice

It also requires the successor to continue from what the desk holds.

D159–172 places every named input ahead of the handover and the notes. D185–193 protects neither handover nor check notes.

Using the maximum-size example in §2.4, add twenty inputs, a handover, an earlier result and 2,000 notes.

At 24,000, the worker can receive the mandatory material and five input headlines, with **no handover and no check note**.

There is a second route to the same failure.

1. A checker writes a note against the worker's part.
2. Another worker cannot replace that note under D109.
3. It can write many newer notes addressed to the same part.
4. D170 orders the newest first.
5. The checker's note disappears from the slice.

Nothing in D157–158, D196–200 or the note's public opening identifies its author as the checker. A retry cannot reliably distinguish a check finding from an ordinary worker's message.

The limit on each note's length does not limit the number of current notes.

**Correction required**

Give applicable check findings and the last usable handover an explicit recovery priority. Identify their provenance from the recorded authoring run and part.

If the entire set cannot fit, provide a mandatory visible summary and a bounded, directly addressable continuation for the outstanding check findings before ordinary work proceeds.

Do not let unrelated notes or named inputs consume that recovery path. Keep the actual handover protocol and independent quality decision in piece 40.

---

## 2.2 Corrections to make now

### B1 — The global number discloses activity beyond the job

**Claim** — The number “tells nothing of another desk” (D129–131).

**Verdict — REFUTED**

**Finding and evidence** — D36 and D48–50 expose a global identity. A worker observing its own two entries numbered 100 and 160 learns that 59 other allocations occurred between them. The allocations may include rolled-back writes. It cannot infer 59 committed foreign entries or identify their clients, but it does learn activity outside its own observed desk.

This matters because the brief explicitly includes inference.

**Correction required** — Keep the internal identity if useful. Expose identifiers that do not reveal global allocation activity, with a job-scoped ordering position for pagination. Prepare this within the job lock already taken by writes.

---

### B2 — A lost answer can create contradictory active decisions

**Claim** — Decisions in force remain a reliable account of the owner's instructions.

**Verdict — REFUTED**

**Finding and evidence** — D315–316 acknowledges that a successful write with a lost answer can create two current decisions.

A retry creates D2 identical to D1. The owner later replaces D2 with a contrary decision. D1 remains active. The next worker receives both instructions. The duplicate can also consume the fortieth and final decision slot.

**Correction required** — Give a logical write a stable request identity passed through retries, scoped to its job and producing authority. Repeating the same request returns its original entry. Reusing the identity with different arguments is refused.

This is especially important before the tool call contract is fixed.

---

### B3 — The brief can be refused, and forty decisions are a hard business limit

**Claim** — The giver's words are never cut, and the complete operative record is retained.

**Verdict — REFUTED**

**Finding and evidence** — D143–147 limits the brief to 64,000 characters and immediately says that a giver's words are not to be refused. D332 repeats “the giver's words never cut”.

A 64,001-character legitimate brief has no specified successful path.

D187–188 also assumes an owner can always combine several decisions into one. Forty independent decisions of 1,000 characters each do not necessarily admit another complete 1,000-character decision within the same forty entries.

**Correction required** — Define a lossless route for an oversized original, with its immutable source and an addressable operative brief. Define what the owner must do when independent decisions no longer fit, preserving their identity and full wording. A visible, recoverable stop is preferable to silent compression.

The starting limits may remain unmeasured.

---

### B4 — Exclusive note closure lacks a recovery path

**Claim** — Only the author's part should close a note, and the work can always continue correctly.

**Verdict — REFUTED**

**Finding and evidence** — D109–117 allows every run to create a note, while only a subsequent run of that authoring part can close it.

An ordinary worker can leave a note and finish. Its part may then be consumed by another working or completed part. P20:283 and [part_transition.sql:73–77](db/functions/part_transition.sql#L73-L77) prohibit reopening the completed producer in that situation.

The owner cannot close the ordinary note. The authoring part may never run again.

This does not currently block the SQL transition law. It leaves an obsolete instruction permanently in force and visible to every retry.

**Correction required** — Preserve independent closure for check findings. Give ordinary notes a defined disposition by the owner or another explicitly authorized successor when the authoring part has finished. Identify the authoring part and note class in the reading interface.

---

### B5 — Owner power needs a precise boundary for service and check runs

**Claim** — D112's actor equality completely describes who may exercise the owner's powers.

**Verdict — REFUTED**

**Finding and evidence** — P20:74–75 says the owner is a principal tied by no key to the menu. Under 0016:19–20, that principal can be a service. Under [fn_run_may_act.sql:30–38](db/functions/fn_run_may_act.sql#L30-L38), an agentless run acts as its service.

If the job owner is the engine principal, every agentless run of that engine on the job satisfies D112. It can replace plans and decisions and write specs.

Likewise, a check run whose actor equals the job owner obtains the full owner powers under “on whatever part it works”.

The normal birth contract may prevent the first condition later. No such restriction is stated here.

**Correction required** — Specify the permitted owner principal and the effect of performing a check role. Either establish an owning agent's authority explicitly or make the dependency on piece 24's owner invariant binding and test the negative case. Agentless runs must retain their intended operational writes.

---

### B6 — The read receipt and return shapes are underspecified

**Claim** — `desk_reads` records what was handed, with a reproducible measurement.

**Verdict — REFUTED**

**Finding and evidence** — D81–88, D157–158, D176–177 and D208–210 leave unanswered:

- Whether `entries` counts rows, non-NULL entry occurrences or distinct entries.
- Whether a missing marker or an omission row counts as an entry.
- How to count the three arrays returned by opening a spec.
- Whether unused reserved room is included.
- What `whole` means on a missing entry and on a duplicate whose body was supplied earlier.
- Whether the scalar `left_out` sums the sections or counts them.

The receipt for a slice stores no entry IDs or desk position. Two different selections with the same counts can produce indistinguishable records.

**Correction required** — Define the exact output types, NULL meanings, counters and charge for each reading door. Record a reproducible selection position if the row is meant to establish what was handed. Otherwise narrow its claim to the aggregate measurements PLAN §3.7 asks for.

The runner must publish an answer only after its transaction succeeds.

---

### B7 — Some validation and refusal outcomes are undefined

**Claim** — One call has one predictable answer.

**Verdict — REFUTED**

**Finding and evidence** — D96–99, D124–131 and D218–223 do not settle several reachable calls.

| Call | Unresolved question |
|---|---|
| A note addressed to its own authoring part | Which rule and SQLSTATE refuse it? |
| An input-free spec | Empty arrays, NULL arrays or both? |
| A non-spec with three empty arrays | Inputs present or absent? |
| Arrays with lower bounds other than one | Rejected or normalized by ordinal position? |
| A NULL input reason | Shape refusal or table constraint error? |
| `desk_headlines` with NULL or negative `after` | Refused or treated as the beginning? |
| `desk_open` with NULL or a nonpositive ID | Shape refusal or an absent entry? |
| A missing run in `desk_write` | When does the job lookup stop? |
| Invalid budget and ended run together | Which is judged first? |

An empty PostgreSQL array can have an undefined first dimension length. Comparing such lengths through ordinary nullable expressions is insufficient.

**Correction required** — Publish one explicit validation order and the accepted representation of absence. Use cardinality and ordinal positions, or specify accepted lower bounds. Require `22023` for malformed arguments and the named `OS001` rules for substantive refusals.

A missing run must fail at the preliminary lookup without proceeding to a path that later acquires the job after the run.

---

### B8 — Two stage 1 integrations do not fit the declared future changes

**Claim** — The handoff table describes the changes later stage 1 pieces need.

**Verdict — REFUTED**

**Finding and evidence**

**Artifact inputs.** D334 proposes a second column and key, with one of two targets given. D55 currently makes `entry_id` non-NULL. Its uniqueness rule concerns desk entries alone. The three arrays accepted by the writer and returned by the opener cannot distinguish an artifact version from an entry without a further representation.

CHAIN:103–104 requires a schema drop when argument types, result types or parameter names change. CHAIN:198–199 forbids a second signature.

**Incoming mail.** BUILD:99–101 says a second mail on the deal goes to the open job's desk. BUILD:584 explicitly tests it. D38–40 has no corresponding source entry kind. An entry without a run is currently permitted only for a brief or spec.

The service receiving a later message cannot legitimately impersonate a worker or replace the giver's original brief.

PLAN N.5:907–909 also requires a credentialed read's answer to return to the requesting run as a desk entry. Its origin and authority must survive that route when introduced.

**Correction required** — Name the exact later migration for typed artifact inputs, including the signatures affected, target exclusivity, uniqueness and version authority. Alternatively use a separate typed link with a shared input order.

Give 28/33/42 an explicit handoff for a source-bound, untrusted incoming message on an existing desk, including source identity and replay protection. Preserve the closed helper and the single birth brief.

No full intake or artifact implementation belongs in piece 22.

---

### B9 — The claim can wait, and notification behavior is incomplete

**Claim** — A claim never waits for a desk writer, and all notification obligations are covered.

**Verdict — REFUTED**

**Finding and evidence**

D101–102 says:

> A claim does not wait for it

P21:188–189 says:

> Where it got no job at all, it waits for the first one's row, one second at most

[run_claim.sql:62–82](db/functions/run_claim.sql#L62-L82) implements that fallback. A sole eligible job held by a desk writer can therefore make a claim wait.

Separately, PLAN N.2:853 says “every door write notifies its job's channel”. D208–210 creates a read receipt and explicitly sends no look. That can be a reasonable telemetry exception, but it is an unnamed departure.

BUILD:804 requires the job topic grammar and failed-send behavior to be held. D266 tests a successful write and rollback, without the failed-send branch.

**Correction required** — Correct the claim statement and its concurrency expectations. Explicitly decide whether read telemetry is exempt from notifications. Lock the exact `os:job:<uuid>` topic and test a failed send, including the distinction between an ordinary send failure and an aborting cancellation or class 40 error.

---

### B10 — Several proposed cases cannot establish their intended result

**Claim** — §5 provides a reliable independent test contract.

**Verdict — REFUTED**

**Finding and evidence**

- D247 requires runs reached through claim. D284–285 requires another service's run. Only `os_engine` can claim under CHAIN:248–257. An ordinary second login fails its grant before `run.not_yours`. P21:341–344 and 405–406 provide the explicit fixture exception needed here.
- D256's `TRUNCATE desk_entries` can fail because its child tables reference it, before the keeper is reached.
- D247's second-session observation of nothing committed is useful, but a function that wrote first and raised later also leaves nothing committed. That observation alone cannot establish the intended check order.
- D277's requirement that every left-out entry be found through the pages cannot cover missing results. They have no entry.
- D91 requests an index on `(job_id, kind, id)` already required as a unique target by D69–70. Building both as separate indexes duplicates storage and write work.

**Correction required** — Name the exceptional fixture. Require the precise keeper SQLSTATE and originating table, with all referencing tables included where necessary. Test error ordering using discriminating inputs and barriers. Repair the recovery contract before writing its case. Reuse the unique index for the identical lookup.

---

## 2.3 Another's desk — complete route review

**Claim** — Restricting the desk to one job is the correct stage 1 boundary.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

PLAN:1365–1366 expressly requires a second job for the same client to start with what the first learned, with no seat reading the first job's desk. Memory supplies that learning.

The narrower boundary also satisfies the internal-job and client-job cases. It does not prevent the stage 1 story, the owner's birth of a new job, the future artifact authority check, or a separate CEO reading door.

| Route | Assessment |
|---|---|
| `desk_write.run` | The run determines the job. The same-login limitation remains piece 39's |
| `desk_write.kind` | Closed vocabulary is appropriate. `brief` must remain unavailable to ordinary runs |
| `desk_write.part` | Same-job foreign key works. Resolve existence before status or other row-dependent messages |
| `headline`, `body`, `place`, `why` | Data must remain data, never interpreted as identifiers or authority |
| `replaces` | Same-job, same-kind and same-part keys are sound. Error precedence fails A1 |
| `closes` | Restrict to permitted kinds and a real predecessor. A3 remains |
| Input entries | Refusing a foreign target at write time is stronger than allowing it into the desk |
| `desk_read.run` | No independently supplied job or part. Authority snapshot fails A2 |
| `desk_read.budget` | Restriction to the assembler is a valid piece 39 obligation |
| `desk_headlines.after` | A numeric boundary must never require resolving the cursor as an entry. Scope before ordering and limiting |
| `desk_open.entry` | Scope before every lookup, including predecessor, successor and input expansion |
| `fn_desk_write` | Keep private. Birth and future intake callers must derive job, actor and source themselves |
| `desk_reads` | Pairing `(job_id, run_id)` and `(job_id, entry_id)` prevents cross-job receipts |
| Counts and pages | Compute eligibility and counts inside the authorized scope. Global numbering still reveals activity |
| Notifications | Derive the topic from the job. `fn_look` already carries no desk text |

### The same-engine limitation

P21:157–158 explicitly says:

> two runners of one engine are one principal here

A call made directly through `os_engine` using a different valid run opened by that same engine is indistinguishable to the database.

D214–217 acknowledges this. It is consistent with the accepted division of work. Piece 39 must prove the model cannot choose the run or budget, and that a server cannot be rebound across runs.

A direct database grant test cannot prove that end-to-end property.

### The two named adaptations

| Adaptation | Verdict | Reason |
|---|---|---|
| `desk_read(run, budget)` in place of `desk_read(job, part)` | **STANDS AFTER ATTEMPTED REFUTATION** | Removes two independently selectable scope arguments |
| Refusing another desk's entry as an input at write time | **STANDS AFTER ATTEMPTED REFUTATION** | Prevents an unauthorized reference from being recorded. Piece 26 still owes the real authority-filtering case for typed external inputs |

---

## 2.4 Budget — independent arithmetic

### The mandatory minimum

**Claim** — Forty decisions, one spec, one brief and one plan always fit as headlines.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

Under the stated accounting:

```text
Maximum ordinary headline charge = 200 + 32 = 232
Mandatory row count              = 1 + 1 + 40 + 1 = 43
Mandatory headline charge        = 43 × 232 = 9,976
Smallest usable budget           = 16,000 − 256 = 15,744
Remaining room                   = 5,768
```

The six optional sections are inputs, handover, own result, notes, open items and dependency results.

Even if all six lose rows, six bare omission notices cost `6 × 32 = 192`. The 256 reserve covers them, provided their other chargeable text is empty.

A missing mandatory row costs 32 under the natural reading, which is less than the maximum 232 already reserved for it.

There is no arithmetic overflow in that minimum.

### The requested long-brief example

Assumptions for this calculation:

- Maximum 200-character headlines.
- Spec body 8,000.
- Brief body 64,000.
- Forty decision bodies of 1,000 each.
- Plan body 16,000.
- Five hundred dependency result bodies of 2,000 each.
- No additional optional sections.
- The 256 reserve is removed once. Actual omission rows each cost 32.
- All entries are distinct.

The mandatory rows with their bodies cost:

```text
9,976 + 8,000 + 64,000 + 40,000 + 16,000 = 137,976
```

The five hundred result headlines alone cost 116,000.

I independently calculated the walk for both readings of D189–193.

#### Interpretation 1 — overlapping reserves

`reserve = max(M, min(H, floor(B / 2)))`

| Material received | 16,000 | 24,000 | 400,000 |
|---|---:|---:|---:|
| Spec | Headline | Whole | Whole |
| Brief | Headline | Headline | Whole |
| Decisions with bodies | 5 | 2 | 40 |
| Decisions as headlines | 35 | 38 | 0 |
| Plan | Headline | Headline | Whole |
| Whole dependency results | 0 | 0 | 72 |
| Dependency result headlines | 3 | 16 | 428 |
| Dependency results omitted | 497 | 484 | 0 |
| **Total charge** | **15,704** | **23,720** | **397,976** |

The larger starting budget supplies fewer decision bodies than the minimum because it admits the whole spec first. That is a consequence of this greedy allocation, not an arithmetic error.

#### Interpretation 2 — additive reserves

`reserve = M + min(H, floor(B / 2))`

| Material received | 16,000 | 24,000 | 400,000 |
|---|---:|---:|---:|
| Spec | Headline | Headline | Whole |
| Brief | Headline | Headline | Whole |
| Decisions with bodies | 0 | 1 | 40 |
| Decisions as headlines | 40 | 39 | 0 |
| Plan | Headline | Headline | Whole |
| Whole dependency results | 0 | 0 | 72 |
| Dependency result headlines | 24 | 55 | 428 |
| Dependency results omitted | 476 | 445 | 0 |
| **Total charge** | **15,576** | **23,768** | **397,976** |

Both stay under budget. They deliver materially different instructions.

### Worst optional sections

Extend the first example with:

- Twenty distinct input entries, each with a 200-character place, 300-character reason, 200-character headline and 4,000-character body.
- One full handover and own result.
- Two thousand full notes.
- An owner-visible open item.

Under the overlapping reserve:

| Material received | 16,000 | 24,000 | 400,000 |
|---|---:|---:|---:|
| Whole inputs | 0 | 0 | 13 |
| Input headlines | 1 | 5 | 7 |
| Handover | Omitted | Omitted | Headline |
| Own result | Omitted | Omitted | Headline |
| Note headlines | 0 | 0 | 839 |
| Open items received | 0 | 0 | 0 |
| Dependency results received | 0 | 0 | 0 |
| Omission notices | 6 | 6 | 3 |
| **Total charge** | **15,900** | **23,828** | **399,824** |

The reserve protects total space. It guarantees no particular optional section its necessary information.

### Missing dependency results

With the original maximum mandatory material and 500 missing dependency results, each costing 32:

| Budget | Missing part IDs handed | Missing part IDs omitted | Total charge |
|---:|---:|---:|---:|
| 16,000 | 24 | 476 | 15,776 |
| 24,000 | 117 | 383 | 23,752 |
| 400,000 | 500 | 0 | 153,976 |

This is the failure in A5.

### The 32-character allowance

**Claim** — The stated budget bounds the characters actually handed to a worker.

**Verdict — REFUTED**

A result row carries a UUID whose conventional text representation alone is 36 characters. The section, entry number, flags, separators and formatting add more.

A simple example uses a one-character headline and body for the spec and brief, then 500 results with one-character headlines and NULL bodies.

At the smallest budget, 475 result headlines can fit the accounting:

```text
68 + (475 × 33) + 32 = 15,775
```

The 475 part UUIDs alone occupy 17,100 text characters.

The proposed arithmetic therefore bounds an **accounting measure**. It cannot guarantee the size of the rendered answer.

The character-based starting measure is reasonable for PostgreSQL. Piece 38 must enforce the model's actual rendered budget, including escaping, identifiers, standing material and tool responses. An opened 64,000-character brief also needs a controlled presentation path when the context allowance is smaller.

Real token cost remains **UNVERIFIED**.

---

## 2.5 Time — every operation pair

The standing protocol matters here. It uses `FOR NO KEY UPDATE`, fresh reads after waits, one call per transaction, and no database lock across a model or external act.

The proposed write follows job → run. The proposed reads hold the run. The sweep holds engine → job → run and skips busy candidates.

### Pair matrix

Each cell covers either start order. The explanation below covers commit, rollback and the relevant intermediate points.

| First / second | Write | Read | Claim | Renew | End | Sweep | Start | Job move | Part move |
|---|---|---|---|---|---|---|---|---|---|
| **Write** | J | R/D | K | R | J | Q | V | J | J |
| **Read** | | R/D | D | R | R | Q | **M** | V | D |
| **Claim** | | | K | D | K | K/Q | V | K | K |
| **Renew** | | | | R | R | Q | V | V | D |
| **End** | | | | | J | Q | V | J | J |
| **Sweep** | | | | | | E | E | Q | Q |
| **Start** | | | | | | | E | D | D |
| **Job move** | | | | | | | | J | J |
| **Part move** | | | | | | | | | J |

| Symbol | Effect |
|---|---|
| J | Same-job operations serialize through the job row |
| R | Same-run operations serialize through the run row |
| D | Different protected resources or a coherent data snapshot |
| K | Claim skips a held job or uses its bounded fallback, then rechecks |
| Q | Sweep skips a busy job or run, with `NOWAIT` for affected parts |
| E | Engine-row serialization |
| V | Authority is judged at the standing protocol's permitted validation instant |
| M | Mixed authority and data moments are possible, as in A2 |

### Walk of the important schedules

**Two writes.** The first writer owns the job. A second writer arriving before or after either run check cannot pass the job lock. After the first commits, the second must read the new replacement or decision count. After rollback, it sees the original. This holds for competing plan replacements and the fortieth decision.

**Write and read.** On the same run the second waits for the run. On different runs a reader can see either committed version. A single statement with the current-entry anti-join prevents seeing both or neither. The read's own foreign keys require compatible key-share locks.

**Write and claim.** If the spec writer holds the job first, the claim skips or waits and rechecks. If the claim wins first and commits, the spec writer sees `working` and refuses. A rolled-back claim leaves the original status. A rolled-back spec write leaves the old spec.

**Write or read against renewal.** The run row serializes the acts. Renewal never requests the job row. A writer holding the job while waiting for renewal does not form a cycle.

**Write or read against ending.** An end takes job then run. A writer arriving after a committed end reaches `run.not_current`. An end arriving behind a reader waits for the reader, and a rollback leaves the run available.

**Against sweep.** A sweep that sees the job or run held passes it over. A sweep that obtains both first can close the run. A later worker rechecks after waiting. A rolled-back sweep restores the original eligibility and ownership.

**Against engine start.** A new life committed before the authority snapshot invalidates the old run. A start committed after a valid write's authority snapshot may coexist with that write under P21:165–167. The writer has protected this job's prior state throughout. A read can combine the old permission with a later entry, which is the separate fault in A2.

**Against a job move.** A writer cannot pass a concurrent job transition. `fn_run_may_act` rejects delivered, closed, cancelled and failed jobs. A waiting job permits already-running work to finish under P21:177–179. No new claim is permitted on it.

**Against a part move.** The job serializes writes and status changes. An open run prevents its part from leaving `working`. A completed dependency cannot be given back while its direct consumer works or stands done. Those rules survive this proposal.

**Claim against claim, end or moves.** `SKIP LOCKED`, the bounded fallback and the second full eligibility check protect the winner. An uncommitted newly inserted run cannot be used by another session.

**Renewal against sweep.** A held run is passed over. With the sweep first, the renewal must recheck the run after the wait. Four elapsed looks alone do not invalidate an unended run, as P21 deliberately specifies.

**Start against sweep or start.** The engine row serializes these operations. The later sweep reads the current life after its wait.

**Job and part moves against one another.** Their earlier contract already serializes the job and takes affected parts in ID order. The desk introduces no reverse request for these rows.

### Deadlock verdict

**Claim** — The proposed ordinary single-call lock order introduces a deadlock.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION for the safety of that order.**

I found **no new lock cycle** within the stated one-call-per-transaction protocol.

A transaction that calls renewal and then invokes a desk write while retaining its run lock can deadlock against an end holding the job and seeking the run. P21:262–267 and CHAIN:209–213 already exclude that composition. The future runner must honor it.

The new `(job_id, id)` key on runs and the desk's foreign keys do not themselves create the reversal. Foreign-key key-share locks are compatible with the specified no-key-update locks.

Actual elapsed waits and PostgreSQL execution remain **UNVERIFIED**.

---

## 2.6 Rows, keys and NULL

| Invariant | Verdict | Reason |
|---|---|---|
| Entry belongs to exactly one job | Stands | Non-NULL job key |
| No-client job cannot reach a client's desk | Stands | Scope derives from the job. No independent nullable client claim exists |
| Part belongs to the entry's job | Stands | `(job_id, part_id)` plus exact presence by kind |
| Producing run belongs to the entry's job | Stands | `(job_id, run_id)` with the proposed unique key on runs |
| Replacement belongs to the same job and kind | Stands | Three-column foreign key |
| Replacement belongs to the same addressed part | Stands | Part foreign key plus exact part presence by kind |
| No branching | Stands | Unique non-NULL predecessor reference |
| One first brief or plan | Stands | Partial unique indexes |
| One first spec, result or handover per part | Stands | Partial uniqueness over non-NULL part and kind |
| No cycle | Refuted | A3 |
| Closed line cannot revive | Refuted | A3 |
| An input belongs to the same desk | Stands | Both composite foreign keys |
| An input's source is necessarily a spec | Writer-only | D59 deliberately delegates this to the sole writer |
| Result belongs to its producing run's actual part | Writer-only | The two foreign keys prove the same job, not the same part |
| Read entry belongs to the reading run's job | Stands | Composite read keys |
| Read receipt truthfully represents the response | Refuted | B6 |
| Immutable record | Stands | Statement keeper on update, delete and truncate, enabled always |

### MATCH SIMPLE and checks

The part replacement key is silent when `part_id` is NULL. That is safe only because the exact-presence rule requires a part for `spec`, `result`, `handover` and `note`. Matching kinds then ensure both ends agree about part presence.

The run foreign key similarly becomes silent when `run_id` is NULL. The permitted runless kinds must therefore be enforced explicitly.

For the writer and test contract, require these predicates to be two-valued:

- Exact presence of part, body, run and replacement where required.
- `closes` requiring both the permitted kind and a non-NULL predecessor.
- Mandatory `why`, optional `place`, nonblank body when supplied.
- Exact presence of `entry_id`, `budget` and `left_out` for each read kind.
- Nonnegative counts and a finite read or write timestamp.
- Non-NULL array elements where required.

A PostgreSQL `CHECK` accepts UNKNOWN. A comparison such as `char_length(body) > 0` alone cannot require a body.

There is no actual proposed SQL to inspect for a particular incorrect NULL expression. These are contractual obligations for the row cases.

### Append-only discipline

D89–91's use of `fn_keep` on all three wholly immutable tables is correct. The additional `fn_fixed` guard would serve no purpose on such tables.

If the design later introduces a mutable pointer or counter, that new table would need the appropriate fixed-column and removal guards.

---

## 2.7 Who may write what

The table below gives the effect of decision 6 as written, assuming valid calls under the intended job lock.

| Actor | Effective permission | Assessment |
|---|---|---|
| Owner on its own or another part | Plan, decision, eligible specs, ordinary run rights | Correct subject to B5 |
| Ordinary worker | Own result and handover, notes to others, open items | Appropriate |
| Checker | Same ordinary run rights, closure of its authoring part's notes | Independence protected at replacement, visibility incomplete |
| Run without an agent | Writes under the service principal | Appropriate for operational work, B5 for owner powers |
| Former owner | Loses owner acts after ownership changes | Correct if re-read under the job lock |
| New owner | Acquires owner acts after ownership changes | Correct |
| Different worker of the same authoring part | Can replace the previous run's result, handover or authored note | Necessary for succession |
| Worker receiving a check note | Cannot close it merely because it was addressed to that worker | Correct |
| Job owner receiving a check note | Cannot close it merely by ownership | Correct for independent checking |
| Job owner receiving an ordinary obsolete note | Cannot resolve it if its authoring part cannot return | B4 |

An owner change is particularly important because `owner_id` is deliberately absent from `jobs_fixed` in 0016:190–192.

The authoring part of a note must always be derived through the predecessor's recorded run. Its `part_id` is the destination. Confusing those two would give the worker under review permission to erase its own finding.

The owner-only filtering of open items in `desk_read` also needs to be understood as a slice selection rule. D11 and D12 allow the job's other runs to browse and open entries. If owner-only confidentiality is intended, it must be enforced at all three reading doors. The present plan does not establish such a general confidentiality requirement inside one job.

---

## 2.8 Every marked choice

| Choice | Verdict | Assessment |
|---|---|---|
| D48 — numeric ID | **REFUTED** | Short addresses help models. Global allocation disclosure remains B1 |
| D67 — derive current entries from the immutable record | **STANDS AFTER ATTEMPTED REFUTATION** | Sound once the replacement invariants are completed |
| D100 — every write takes the job row | **STANDS AFTER ATTEMPTED REFUTATION** | Makes decisions, replacement and part-status judgments coherent |
| D113 — only the author's part closes a note | **REFUTED** as a universal rule | Correct for independent findings. Ordinary notes need B4 |
| D138 — never replace an entry unasked | **STANDS AFTER ATTEMPTED REFUTATION** | Prevents accidental replacement of unseen work |
| D141 — no new event word | **STANDS AFTER ATTEMPTED REFUTATION** | A desk append is its own record. Use the existing look mechanism |
| D180 — characters as the database measure | **STANDS AFTER ATTEMPTED REFUTATION** as preliminary accounting | Rendered context requires separate enforcement |
| D192 — reserve half | **REFUTED** as specified | Ambiguous calculation and no protection of recovery material |
| D197 — headline pages | **REFUTED** as the complete recovery mechanism | Useful for browsing. A5 shows which information they cannot recover |

The decision to defer groups, two independent planners, general grants and per-model measured settings is consistent with the stage's thin scope.

---

## 2.9 Consistency with the controlling documents

| Controlling requirement | Contract | Verdict |
|---|---|---|
| PLAN:272–274, “Every door checks authority, not only identity” | D154, D214–217, `fn_run_may_act` | Partial. A2, B5 |
| PLAN:337–340, “desk_entries, append-only” | D32–46, D89–91 | Stands |
| PLAN:1092–1095, “what is in force” | D65–80, “never a tree” | Partial. No cycle or closure-terminal guarantee |
| PLAN:1096–1097, “one short result” | D108, D143–145 | Length held. Outcome missing |
| PLAN:1098–1105, “the slice is the code's cut above plus those inputs” | D163–172 | Partial. A4–A8 |
| PLAN:1102, “the brief and the decisions in force are never dropped” | D185–188 | Headline minimum stands |
| PLAN:1112–1115, “a retry starts fresh with the check's notes” | D168–170, D191–193 | Refuted |
| PLAN:1116–1119, slice size and additional openings | D81–88, D208–210 | Form present. B6 |
| PLAN:1127–1136, job-only desk and client card | D203–207, D331–332 | Consistent deferral to 23 and 24 |
| PLAN:1145–1147, starting values unmeasured | D143–145, D183–184, D236–237 | Stands |
| PLAN:1174–1176, “versions of the inputs” | D167, “the last of its line” | Refuted |
| PLAN:1183–1185, failed check returns with its notes | D113–115, D338 | Partial. A8 |
| PLAN:1190–1193, independent planners | D25–26, D339 | Correctly deferred |
| PLAN:1214–1221, tool evidence and named inputs | D334, D337–338 | Proper later ownership. Migration incomplete |
| PLAN N.2:853–856, “every door write notifies” | D140–142, D208–210 | Read telemetry exception needs an explicit decision |
| PLAN N.5:902–909, untrusted content and read answers | D313–314 | Content handling recognized. Source route missing |
| BUILD:476–485, budget, early decision, named input, foreign desk, stale attempt | D245–291 | Cases present, insufficient discriminating coverage |
| BUILD:804, `fn_keep`, `fn_fixed`, `fn_look` | D89–91, D140–142 | Correct keeper choice. Missing failed-send case |
| BUILD:810, scope and shared version cases | D51–64, D334 | Scope stands. A4, B8 |
| BUILD:823, unique `(job_id, id)` on runs | D18–19 | Stands |
| BUILD:824, `fn_run_may_act` before every act | D98–99, D154, D214–217 | Present. A2 |
| CHAIN:137–142, append-only statement guard | D89–91 | Stands |
| CHAIN:183–213, definer form, authority and lock order | D214–224, D241–243 | Consistent subject to implementation and A2 |
| P20:135–142, “a row ... carries a client” | D51–52, “no company and no client” | Stands. The paired client keys have no independent value to protect |
| P20:336–347, “judges only what it reads after it holds the job's row” | D98–102 | Stands for writes |
| P21:157–158, “two runners ... one principal” | D214–217, D337 | Correctly assigned to 39 |
| P21:188–189, bounded claim wait | D101–102, “A claim does not wait” | Refuted |
| P21:262–267, “one order of locks” | D224 | Stands |

### Chain impact

The proposed file layout is compatible with the installed chain.

The mechanical forecast is 18 schema files, 27 function files, four reference files and 20 locked pieces after piece 22. The current counts are 17, 22, four and 19 respectively.

The new unique key on `os.runs` is safe over standing valid rows because `id` is already globally unique. Its installation still needs the contract's populated-upgrade case.

The existing signature, grant, fixture, snapshot and protected-directory obligations of CHAIN §8 apply. No new database mechanism is necessary for the basic desk.

---

## 2.10 Cases the contract still owes

These additions are the minimum discriminating cases arising from the findings.

| Group | Required case | What must make it red |
|---|---|---|
| R | Self-link, backwards link, same-statement cycle | A cycle or orphan accepted |
| R | Successor of a closing row | Closed line revived |
| R | Every nullable presence relationship independently | UNKNOWN accepted for a required value |
| R | Truncate through the complete referencing set | Wrong failure source or missing keeper |
| T | Foreign replacement with a different kind and part | Different response from an absent entry |
| T | Same logical write repeated after an answer is lost | Two current decisions or notes created |
| T | Owner change during a waiting write | Former authority used |
| T | Service owner and agentless worker | Unintended owner power |
| T | Finished author of an ordinary note | Permanent, unresolvable operative note |
| T | Empty arrays, non-one bounds, unequal dimensions, NULL elements | Shifted input or unplanned SQL error |
| S | Named predecessor replaced, withdrawn, or resolved to its own spec | Silent version substitution |
| S | Broken run's result, successor and eventual consumer | Provisional output presented as completed |
| S | Five hundred missing results | Missing part IDs unrecoverable |
| S | A check note underneath newer ordinary notes | Retry loses the independent finding |
| S | Twenty maximum inputs before a handover | Handover has no protected recovery path |
| S | Exact independent examples at 16,000, 24,000 and 400,000 | Different valid implementations produce different rows |
| S | Same entry in multiple sections and through two predecessors | Duplicate charge or misleading `whole` |
| A | Foreign IDs of every kind, unused numbers, cursor bounds | Error, count or ordering differs by foreign existence |
| A | Same-service substitute run | Piece 39 fails to bind the runner |
| E | Another service's owner-created fixture | Grant refusal mistaken for `run.not_yours` |
| C | Check passes, authority ends, later entry commits, reader resumes | Unauthorized later information returned |
| C | Sole claimable job held by a writer | Claim incorrectly required never to wait |
| C | Read and replacement during pagination | Unannounced mixed selection |
| P | Unprivileged caller with a positive control | A missing endpoint mistaken for successful authorization enforcement |
| L | Second writer planted deliberately | Source-reading rule misses an unauthorized writer |
| M | Existing run carried over `0018` | Upgrade changes the original run |
| Look | Planned send failure and cancellation | Ordinary failure undoes work or cancellation is swallowed |

Scale evidence should include both long replacement history and a large current population. These exercise different costs.

---

## 2.11 What requires PostgreSQL execution

**UNVERIFIED** — No database or implementation exists for this piece. The following are the exact probes I would use on a disposable PostgreSQL 17.6 instance once the specified doors exist.

The variables below are `psql` fixture variables. Run worker calls under the real `os_engine` login. Use a valid active run with the independently constructed fixture described in §2.4.

### Replacement invariant

As the table owner, with valid `job`, `run` and `actor` fixture UUIDs and unused identity values:

```sql
BEGIN;

INSERT INTO os.desk_entries
  (id, job_id, kind, part_id, run_id, actor_id,
   replaces_id, closes, headline, body, written_at)
OVERRIDING SYSTEM VALUE
VALUES
  (900000001, :'job', 'plan', NULL, :'run', :'actor',
   900000002, false, 'First', 'First plan', clock_timestamp()),
  (900000002, :'job', 'plan', NULL, :'run', :'actor',
   900000001, false, 'Second', 'Second plan', clock_timestamp());

ROLLBACK;
```

The corrected contract must refuse this through the replacement invariant. Repeat with one row replacing itself.

### Independent size measurement

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT
  count(*) AS returned_rows,
  count(entry) AS entry_occurrences,
  count(DISTINCT entry) AS distinct_entries,
  coalesce(sum(left_out), 0) AS omitted,
  sum(
    32
    + coalesce(char_length(headline), 0)
    + coalesce(char_length(body), 0)
    + coalesce(char_length(place), 0)
    + coalesce(char_length(why), 0)
  ) AS charged_characters
FROM os.desk_read(:'run'::uuid, 16000);

ROLLBACK;
```

Repeat independently for 24,000 and 400,000. Compare the returned rows themselves with the hand-calculated expected selection. The sum alone cannot establish correctness.

### Read authority across engine restart

The following two-session demonstration uses a controlled fixture and a barrier in a test-only wrapper at the point between authority and selection. Its purpose is to establish the snapshot schedule, with the production-door version of the case required afterward.

Session A, using the owner-only helper through the test's permitted wrapper:

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT *
FROM os.fn_run_may_act(:'old_run'::uuid);
```

Hold A after that result. Session B, using the engine login:

```sql
SELECT os.engine_start() AS life \gset

SELECT *
FROM os.run_claim('seat', :life)
\gset new_

SELECT os.desk_write(
  :'new_run'::uuid,
  'decision',
  NULL,
  'New-life decision',
  'Written after the restart',
  NULL,
  false,
  ARRAY[]::bigint[],
  ARRAY[]::text[],
  ARRAY[]::text[]
);
```

The fixture must give the new claim a different ready owner part of the same job.

Resume A at its data selection. The corrected production read must refuse the old life; it must never deliver the new-life decision to that run. Repeat with B's relevant change rolled back.

### Claim while the only job is held

Session A, owner fixture:

```sql
BEGIN;

SELECT id
FROM os.jobs
WHERE id = :'job'::uuid
FOR NO KEY UPDATE;
```

Session B, engine login, with that job as the only eligible job:

```sql
SELECT *
FROM os.run_claim('seat', :life);
```

Hold A beyond the bounded wait. Expect `again`. Repeat with A committing and rolling back before the bound to establish the fresh eligibility check.

### Keeper and foreign-key interference

Run the following on an isolated fixture as the owner:

```sql
BEGIN;

TRUNCATE TABLE
  os.desk_entries,
  os.desk_inputs,
  os.desk_reads;

ROLLBACK;
```

The decisive result is `23001` from `os.fn_keep` naming the intended table. A foreign-key refusal alone does not establish the keeper.

### Scale

On the proposed 200,000-entry fixture, using an active valid run:

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT *
FROM os.desk_read(:'run'::uuid, 24000);

ROLLBACK;
```

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT *
FROM os.desk_headlines(:'run'::uuid, 0);

ROLLBACK;
```

Measure the first and later pages, a current decision replacement, and an input whose original version has 5,000 successors. Record wall time, buffers and temporary-file use.

A bounded answer is already achievable on paper. The database work needed to produce that answer remains unmeasured.

---

# Part 3 — What the brief still needs

In one list, the contract must still provide:

1. Indistinguishable foreign and absent references before any row-dependent disclosure.
2. No globally observable desk allocation signal if inference is forbidden.
3. One coherent authority and data moment for every reading door.
4. Acyclic, terminal replacement lines enforceable through the database.
5. Explicit preservation of the input version the owner selected.
6. A way to recognize changed and withdrawn instructions.
7. A recoverable address for every omitted requirement, including a missing result.
8. Protected access to check findings and the last usable handover on a retry.
9. The originating run's disposition for provisional and completed work.
10. One deterministic budget algorithm and explicit receipt semantics.
11. A lossless path for an oversized original or more independent decisions than the starting limit supports.
12. Replay-safe writes after a committed answer is lost.
13. A resolution path for obsolete ordinary notes without weakening independent checking.
14. A precise authority boundary for unattended and owner/check runs.
15. An explicit integration route for typed artifact inputs and later incoming messages.
16. Discriminating cases for the preceding guarantees, including failed notifications and populated upgrades.

## The three things I would change first

**1. Close the authority and replacement boundaries.**  
Resolve everything under the authorized job, use one authority/data snapshot, prevent cycles and prevent reopening closed lines. These are the foundation's correctness guarantees.

**2. Make every operative instruction and result truthful about its version and origin.**  
Preserve named versions, show supersession and withdrawal, identify producing runs and their outcomes, and prevent duplicate decisions after lost replies.

**3. Make the small slice complete in the ways that matter.**  
Choose one allocation formula. Protect check findings and handover information. Make every omitted requirement recoverable, including the ones for which no entry exists.

These corrections retain the three-table design and the existing run protocol. They require no new runtime, general grant system, agent framework or early implementation of the later pieces.

**Final recommendation — amend the contract before the test hand starts.** The desk can stay small on a million-token job. As written, it cannot yet guarantee that the small amount handed to a worker is current, sufficient and authorized.