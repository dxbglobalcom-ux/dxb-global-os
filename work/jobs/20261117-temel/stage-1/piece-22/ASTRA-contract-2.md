# Piece 22 — The desk · Blind contract audit

**Verdict — REFUTED. Three A findings block the test contract.**

The design has a sound core. The job-local addresses, immutable record, replacement keys, lock order and revised budget arithmetic stand up to scrutiny. Three faults remain in what a worker can receive.

1. A result withdrawn for repair can still be presented as completed work.
2. Pagination can silently lose a decision or open item.
3. A checker can receive the maker’s working history through an ordinary spec input.

I found no cross-client disclosure through an otherwise correctly bound run. The binding itself remains an essential security dependency of piece 39.

| Classification | Count | Disposition |
|---|---:|---|
| A | 3 | Resolve before writing the tests |
| B | 10 | Correct in this contract |
| C | 2 | Existing limitations, identified separately |

The audit was read-only. No repository files were written, and no database was available.

**Audited text** — `work/jobs/20261117-temel/stage-1/piece-22/blind-2/SPEC.md`, 458 lines, SHA-256 `93475b737fcb436239b5777de1e9836a85f459ccad305611470d786fd217a35b`.

The standing sources matched HEAD `bd6a46ed`. The knowledge graph was 34 commits behind, so I used the current source texts for the findings.

---

# Part 1 — Before opening the contract

I recorded the following 40 failure scenarios before opening the audited text, using the brief, the specified plan sections and standing SQL.

## Isolation and authority

1. Trust a caller-supplied job alongside a valid run on another job.
2. Resolve a part by its bare ID inside the wrong job.
3. Accept another worker’s run under the shared engine login.
4. Treat an absent client as a wildcard.
5. Assume that sharing a company or client permits reading every job.
6. Follow a spec input, section or nested address into another client’s material.
7. Follow a replacement or note target out of the job.
8. Attach evidence, provenance or a read receipt to another run or job.
9. Reveal whether a foreign ID exists through different errors or lock waits.
10. Reveal foreign work volumes through sequences, counts or pagination.
11. Publish desk text or another job’s identity through an error or notification.
12. Grant direct relation access or access to the private writer.

## What remains in force

13. Let nullable composite keys or a CHECK returning UNKNOWN bypass a bond.
14. Create two concurrent first plans or first results.
15. Branch on a predecessor, change its kind or change its part.
16. Create a self-reference, forward reference or cycle, leaving no current entry.
17. Determine precedence by an unreliable wall clock.
18. Close or resurrect an item through a historical entry.
19. Let a worker bury a check, self-certify or replace the giver’s brief.
20. Let an ownership change orphan a blocker or preserve the former owner’s authority.
21. Give an agentless or disabled seat the owner’s authority.
22. Present a broken, lost, withdrawn or open run’s draft as completed work.
23. Reopen a completed dependency and continue handing out its former result.

## Concurrency

24. Let a sweep or run end win while an earlier validation is waiting.
25. Cross an engine restart between validation and use.
26. Lock the run before the job, or upgrade shared locks in opposite orders.
27. Assemble a slice from different committed versions of the desk.
28. Admit a write after the job ends or the worker loses the part.

## Size, completeness and recovery

29. Spend the allowance on bodies and then add unbudgeted headers or omission notices.
30. Confuse characters, bytes, model tokens and escaped text.
31. Drop the earliest decision or silently shorten the giver’s words.
32. Starve a retry of its check notes or a successor of pending outward acts.
33. Replace bodies with an unbounded list of IDs, or hide how omitted entries are recovered.
34. Present a superseded input as an instruction still in force.
35. Let list or open operations bypass measurement or history warnings.
36. Materialize the entire history to prepare every small slice.
37. Let concurrent pagination skip a still-current entry.
38. Treat a transcript, untrusted inbound text or a hand-written proof as authority.
39. Permit an owner update, truncation or cascading deletion of the record.
40. Make atomic birth, client cards, versioned evidence or handover impossible without replacing foundational keys.

---

# Part 2 — Audit

References to **SPEC** below are to the audited blind copy. PLAN and BUILD are the documents named in the brief.

## 1. Does it build what was asked?

| Requirement | Contract coverage | Verdict |
|---|---|---|
| PLAN §2 C, authority and client boundaries | Decisions 1, 2, 6, 9, 13, 15–17 | Sound within a bound run |
| PLAN §2 D, append-only desk and its kinds | Decisions 1–8 | Sound, subject to B4 and B5 |
| PLAN §2 E and N.2, notifications | Decisions 7 and 14 | B6 |
| PLAN §3.1, record and current layer | Decision 3 | Structural keys sound. A1 affects semantic currency |
| PLAN §3.2, short result | Decision 8 | Sound length limit |
| PLAN §3.3, deterministic bounded context | Decisions 9–13 | Arithmetic sound. A1 and A2 affect completeness |
| PLAN §3.4, group summaries | §8, stage 2 | Correct deferral |
| PLAN §3.5–6, small start, retry, independent check and handover | Decisions 9–13 and §8 | A3 and B1 |
| PLAN §3.7, measurement | Decisions 4 and 14 | B7 |
| PLAN §3.8–9, Hamza and model economy | §8 and later pieces | Correct deferral |
| PLAN §3, memory at birth and close | §8 | B8 |
| PLAN §4, ownership, independence, checks and versions | Decisions 2, 6 and 9 | A1 and A3 |
| PLAN N.5, external data | §§7–8 | Correct allocation to later pieces |
| BUILD §6, piece 22 | Decisions 1–17 and §5 | Substantially covered, with the findings below |
| BUILD §11, row 804 | Decisions 5 and 7 | B6 |
| BUILD §11, row 810 | Decisions 1–2 and §8 | Correct adaptation |
| BUILD §11, row 823 | §1, triple key on runs | Stronger valid key |
| BUILD §11, row 824 | Decisions 6, 9 and 15–17 | Sound protocol |

The contract is appropriately thin in most respects. It should retain the three-table design and the four public doors.

---

## 2. A findings — block the test contract

### A1 — A withdrawn result can still appear current

**Claim** — A worker receiving a result can distinguish completed work from work that has ceased to be valid.

**Verdict — REFUTED**

**Finding**

SPEC lines 194–196, 214–228, 255–269 and 374–378.

The contract distinguishes the outcome of an individual run from whether an entry has been superseded. It misses a third fact — whether the result still represents the completed work of its producing part.

Consider this sequence.

1. Part P finishes run R1, writes result 17 and ends `done`.
2. The owner writes a spec for Q naming entry 17 as an input.
3. Q has no declared dependency on P. The contract permits this.
4. A check fails and P is returned from `done` to `waiting`.
5. P is reclaimed or remains waiting. No replacement result has yet been written.
6. Q reads its slice.

Entry 17 satisfies the desk’s definition of being in force. Its producing run still has outcome `done`. Its `latest` and `ended` fields are NULL. Its body can be handed whole.

The worker receives an apparently valid result that the work model has already taken back.

There is also a version of this defect using a declared dependency. R2 finishes `done` without writing a result, a condition explicitly tested by SPEC lines 375–376. Q can then receive both a missing dependency result and R1’s apparently successful result through its named input.

An additional ambiguity exists for a result written by an open run. The slice has no `kind` column. A NULL outcome can mean either an open result or an ordinary entry for which outcomes do not apply.

**Evidence**

- PLAN 1092–1099 requires a current layer and the results of dependencies.
- SPEC 217–218 correctly requires that a dependency result be the one its last run wrote before ending `done`.
- SPEC 219–223 applies a different freshness rule to named inputs, based only on replacement.
- `db/functions/part_transition.sql:73–78` protects declared dependencies of working or completed parts. It does not inspect desk inputs.
- `db/schema/0017-runs-and-the-claim.sql:75–82` deliberately preserves the outcome of an ended run.

**Correction required**

Give every result-bearing read a common definition of current completion.

A result represents completed work only when all applicable conditions hold.

- Its part currently stands `done`.
- Its producing run is the part’s latest run by `runs.number`.
- That run ended `done`.
- The result is the current result of its line.

Return the underlying entry kind and a separate indication of current validity. Preserve the historical outcome.

Apply this consistently to `desk_read`, `desk_headlines` including `all`, and `desk_open`. A historical result may be opened deliberately, with its status clear.

Add cases for a returned part, a newer open run, a newer failed run and a newer successful run without a result.

This requires no new table.

---

### A2 — An empty final page can conceal a lost entry

**Claim** — Every omitted row can be found through the section’s pages, and a reader can detect intervening changes.

**Verdict — REFUTED**

**Finding**

SPEC lines 255–263 and 389–390.

1. An owner has 51 open items.
2. It requests `desk_headlines(run, 'open_item', 0)`.
3. It receives positions 1–50, together with `desk_at = N`.
4. Another authorised run closes the first item.
5. The former item 51 now has ordinal 50.
6. The owner requests `desk_headlines(run, 'open_item', 50)`.
7. The answer has zero rows.

There is no row carrying the new `desk_at`. The caller sees an apparently complete traversal while one live item was never read.

The same defect applies to other sections whose ordinals are recomputed from a changing set.

I reproduced the positional loss independently in memory. The outstanding item was 51 and the second page was empty.

The second problem is that `desk_at` records the last desk entry number. Run outcomes, a producing part’s status and job ownership can change without appending a desk entry. These changes can affect what a page should contain or how it should be interpreted.

**Evidence**

SPEC 260–261 says that a changed `desk_at` sends the reader back to the beginning. Its proposed response carries the value only on data rows.

Decision 10 defines `desk_at` exclusively as the last desk number.

**Correction required**

Give pagination a completion and freshness rule that works for an empty answer.

The smallest suitable correction is an expected-version argument and an explicit stale-page refusal, checked under the job lock before selecting rows. An envelope carrying the current version even for an empty result is also sufficient for the ordinal-loss case.

Define how changes outside the entry counter affect pagination. Either include the state needed to invalidate the relevant section or use a stable cursor that cannot skip outstanding entries and refresh mutable status at use.

Add a locked test for exactly the 51-to-50 scenario above. Include a final empty page and a producing run ending between pages.

---

### A3 — The maker’s history can be delivered automatically to the checker

**Claim** — A fresh checker receives the work and evidence appropriate to independent checking.

**Verdict — REFUTED**

**Finding**

SPEC lines 62–72, 207, 219–230 and 255–269.

1. A maker writes a handover describing its reasoning, failed alternatives and conclusions.
2. Its owner writes the check part’s spec.
3. The owner names that handover as an input.
4. The handover belongs to the same job, predates the spec and remains in force.
5. Every stated input validation succeeds.
6. `desk_read` can place the maker’s handover body in the checker’s starting slice.

The maker’s working history has entered the independent check automatically.

The same material is discoverable in `desk_headlines('all')` and through `desk_open`, including historical entries.

**Evidence**

PLAN 1112–1113 says:

> a checker reads the brief and the artifact, not the maker's history.

SPEC 229–230 says that the check receives the maker’s short result, “not its history”.

SPEC 207 and 219–223 nevertheless admit every otherwise valid spec input. They contain no exclusion for a maker’s handover.

**Correction required**

Define the checker’s permitted entry classes and apply the same rule wherever a reference is resolved.

At minimum, a maker’s handover and private working history must not enter the checker’s automatic slice through a spec input. Preserve the brief, applicable decisions, the work to check, required evidence and the checker’s own previous notes.

Settle whether deliberate opening of that history is permitted. If independence requires exclusion, enforce it in pages and `desk_open` as well.

Add a check spec that deliberately names the maker’s handover. The case must fail if that material reaches the checker.

This is a stage-1 check boundary. The separate two-planner mechanism can remain in stage 2.

---

## 3. B findings — correct now

### B1 — The actual failed check can fall outside the protected notes

**Claim** — Protecting the first 25 check notes ensures that a retry starts with the findings it must address.

**Verdict — REFUTED**

**Finding and evidence**

SPEC 89–92, 133–145, 206, 238–250 and 456.

Any check or walk can address another part. There is no relationship between the source of a protected note and the check that caused that part to be returned.

Twenty-five earlier checks can leave notes in force. The twenty-sixth can be the check which actually failed the work. On the fullest desk at 20,000 characters, only 80 characters remain after the protected headlines. A full twenty-sixth note is omitted.

The owner cannot close those earlier check notes. The omission is counted, but nothing requires the retry to retrieve the relevant note before working.

PLAN 1112 requires a retry to start with the check’s notes. BUILD 632 requires the failed check to return the part with its notes.

**Correction required**

Prioritise the findings associated with the actual return, or require piece 40 to retrieve the outstanding findings before a retry proceeds. Preserve the rule that the maker cannot close the check.

Specify what happens when the originating check is terminal or unavailable. A remaining note currently has no independently defined blocking effect, so I found no automatic deadlock in the present desk alone.

### B2 — A later decision has no freshness requirement at the point of use

**Claim** — A worker cannot complete work on an order that has ceased to hold.

**Verdict — REFUTED**

**Finding and evidence**

SPEC 231 and 434–435 explicitly acknowledge that later entries do not reach the worker automatically.

A worker reads decision 9, the owner replaces it with decision 31, then the worker submits a result under the former instruction. `desk_write` checks its run and the result line. It has no requirement to reconcile the changed instruction. The planned gate in SPEC 456 checks the producing run.

This is possible with entirely serial transactions. Stronger database isolation around the original read would not solve it.

**Correction required**

Add an explicit obligation to the handoff for pieces 38–40. Before accepting a consequential result or outward request, reconcile changes to the instructions and inputs that governed the work.

Reuse the desk position and relevant entry numbers. Avoid invalidating work merely because an unrelated note appeared.

### B3 — The visible-text rule accepts invisible entries

**Claim** — A headline has something visible at both ends, and a required body cannot be blank.

**Verdict — REFUTED**

**Finding and evidence**

SPEC 50–54 and 349–350.

The revised explicit character list correctly handles its named controls, separators and whitespace. It still accepts an entry consisting solely of U+200D ZERO WIDTH JOINER or U+2060 WORD JOINER.

Both are format characters outside the enumerated exclusions. I independently checked their membership against the specified ranges.

A protected decision headline can consequently consume its slot while conveying no visible instruction.

**Correction required**

Require actual visible content in headlines, places, reasons and required bodies. Reject format-only values and invisible format characters at the ends where appropriate. Retain legitimate internal joiners used by joined emoji and other writing systems.

Add the two negative examples above and retain the joined-emoji positive case.

### B4 — The public and private refusal boundaries need one precise definition

**Claim** — Two implementers will give the same answer to a malformed or unauthorised write.

**Verdict — REFUTED**

**Finding and evidence**

SPEC 115–119, 150–175 and 283–289.

The public door checks “the call’s shape” before establishing the run. The private writer checks another shape after the public authority decision.

A non-closing note to the caller’s own part requires knowledge of the run. An owner attempting to replace another part’s note addressed to its own part can therefore encounter either the self-note rule or the authorship rule, depending on where the implementer puts that check.

The intended test at 359–361 expects `desk.not_yours`.

The same uncertainty exists for malformed inputs combined with insufficient authority.

**Correction required**

Enumerate the public argument-only checks. Put checks requiring the authenticated run in a separately ordered group.

Specify that the existing same-job and same-kind authorship check precedes the private self-note check in the example above. State the expected answer for a wrong target combined with an unauthorised replacement.

Keep foreign-object lookup scoped to the run’s job throughout.

### B5 — Five checks need executable NULL semantics

**Claim** — Every named CHECK is decisively true or false on the combinations the cases require.

**Verdict — UNVERIFIED**

**Finding and evidence**

SPEC 106–110 and 351–353 state the invariant, but provide only the natural-language forms of the checks.

The supplied T-report, lines 22–35, measured UNKNOWN for the natural forms of the older-entry, run, body, input-word and read-shape checks.

In particular, the read-shape rule can easily admit one of `budget` and `left_out` without the other when implemented as a single Boolean equivalence.

The contract also needs to distinguish nullable-column testing from substituting NULL into columns already protected by `NOT NULL`.

**Correction required**

Specify the Boolean conditions, including all of the following.

- `replaces IS NULL OR replaces < number`
- Independent presence equivalences for `run_id` and `from_part_id`.
- Null-safe equality and inequality for the part relationships.
- Explicit presence rules before body and place validation.
- Separate equivalences between `what = 'slice'` and each of `budget IS NOT NULL` and `left_out IS NOT NULL`.

Require the catalogue test to exercise every legal combination of nullable columns and prove no UNKNOWN result. If it also substitutes NULL for non-nullable columns, explicitly require total expressions on that larger domain.

### B6 — The inherited notification obligation is incomplete

**Claim** — Piece 22 satisfies BUILD §11’s complete notification obligation.

**Verdict — REFUTED**

**Finding and evidence**

BUILD 804 explicitly requires that the desk’s notification contract state the topic grammar, treatment of a failed send and “the function’s header said right”.

SPEC 176–179 covers ordinary send failures, cancellation and class 40. SPEC 330–332 says no standing function is changed.

The standing `db/functions/fn_look.sql:4–5` still says there are two uncaught failures. PostgreSQL’s `WHEN OTHERS` also excludes `assert_failure`, SQLSTATE `P0004`. Piece 19 SPEC 184–192 and 562–564 explicitly assign this correction to piece 22.

**Correction required**

Include the header correction in the file list and state the actual failure behaviour. An assertion failure also aborts the caller. A commit failure lies outside the handler.

Keep the job-derived private topic and content-free notification. An ordinary failed notification may continue to leave the entry committed, as intended.

The omission of a notification for read-measurement rows is a reasonable named adaptation to N.2. It needs to stay explicit in the owning plan.

### B7 — The read receipt and return shapes are insufficiently specified for independent tests

**Claim** — The reading doors have one reproducible observable contract.

**Verdict — REFUTED**

**Finding and evidence**

SPEC 96–105, 194–196, 213–228 and 255–275.

The contract names the return columns but leaves several meanings or types to inference.

- The meaning of `part` for inputs, specifications, handovers and `all`.
- The entry kind of a named input in the initial slice.
- Whether an entirely omitted first occurrence prevents a later occurrence from supplying its body.
- The exact contents and counts of an empty page’s read receipt.
- Which section words may be recorded on a headlines receipt.

The `desk_reads` table has a general shape check, but nothing requires coherent relationships such as a recorded opened entry being at or below `desk_at`.

PLAN 1116–1119 requires reproducible measurements per run.

**Correction required**

Publish the result columns with their SQL types, nullable cases and field meanings. Specify that duplicate-body eligibility is determined by the first candidate occurrence, including an omitted one.

Define the receipt of every successful empty and nonempty answer. Count returned entry-bearing rows as stated, and keep missing rows and omission notices separate.

Add direct second-session assertions for the receipt values, including rollback.

### B8 — The proposed timing of learning conflicts with the paper story

**Claim** — The desk’s handoff permits the stage-1 memory story to run in its prescribed order.

**Verdict — REFUTED**

**Finding and evidence**

SPEC 446 says that what is learned is proposed before the job ends.

BUILD 561–564 orders:

> the delivery recorded once, the close, the lesson proposed and accepted

`fn_run_may_act.sql:30–47` rejects a job already delivered or closed. In addition, `job_transition.sql:50–56` requires every part to have ceased working before delivery.

A normal worker run cannot perform the post-close proposal in that story.

**Correction required**

Choose and record one consistent sequence across pieces 23, 31 and 39. My recommendation is to capture the proposal while an authorised owner run is still active, then perform acceptance under its separate authority at close.

An alternative is a specifically authorised close-time operation that reads the record without reopening the worker’s desk.

Keep the ended-run refusal intact.

### B9 — Request replay depends on preserving the original tool-call identity

**Claim** — A lost answer cannot produce a duplicate decision.

**Verdict — REFUTED** for the complete handoff. The local writer’s same-request rule stands.

**Finding and evidence**

SPEC 160–163 and 455 use the tool call’s ID as the desk request.

`db/functions/call_start.sql:40–43` makes a new random UUID on each call.

If the desk write commits, its answer is lost and the runner starts another tool call to retry it, the second request has a new ID. Two independent decision entries can be written.

Likewise, a tool opening several parts cannot use one request ID for all their specs.

**Correction required**

Make the runner retain and reuse the original committed call ID for the same operation. For a tool writing several entries, derive a stable ID for each position, following the birth rule already described at SPEC 447.

Test loss after the desk commit and before the runner receives the answer.

### B10 — Several §5 cases cannot establish the promise they name

**Claim** — The tests as specified can detect an incorrect implementation of every corrected rule.

**Verdict — REFUTED**

**Finding and evidence**

The most concrete example is SPEC 164–167 and 367–369.

A missing replacement and a missing input both produce `OS001 desk.no_such_entry`. The order between two missing inputs is also externally indistinguishable. A writer could reverse the checks and still satisfy the stated observable result.

Other gaps are the absence of an empty-final-page case, a returned producer seen through a named input, deliberate checker-history injection and evidence that each read receipt has the correct counts.

The concurrency results quoted at SPEC 306–307 also overstate what was measured. `run_renew` takes the run alone. T-report 122–131 records that distinction, and lines 157–160 say the real slice was not measured.

**Correction required**

Either collapse the missing-entry checks into one deliberately indistinguishable failure or give them a safe argument locator such as “replacement” or “input position 1”. Do not disclose entry values.

Add the missing cases identified above and correct the description of the existing measurement.

---

## 4. Another job’s desk

**Claim** — A worker with its own correctly bound run can neither read nor write another job’s desk.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

I examined the following routes.

| Route | Result |
|---|---|
| Job ID | No public desk door accepts a job argument |
| Entry number | Resolved in the authenticated run’s job |
| Replacement number | Same-job foreign key and scoped lookup |
| Named input | Same-job foreign key and prior-entry constraint |
| Part ID | Must resolve in the authenticated job |
| Note addressee | Same-job part key |
| Request UUID | Unique within the job |
| Producing run | Triple key fixes job, producing part and run |
| Read receipt | Same triple key, with a job-scoped entry reference |
| Counts and pages | Job-local when the queries follow the stated predicates |
| Global read-receipt identity | No public answer returns it |
| Notification | Derived from the authenticated job, with no desk content |
| Direct table access | No runtime relation grant intended |
| Private writer | No public execute grant intended |

The job-local integer address is a particularly good choice. If both jobs have entry 17, asking for 17 returns the caller’s 17. If only the other job has it, the local answer is `desk.no_such_entry`.

A supplied foreign part and a nonexistent part must have identical observable responses. The lookup must use the job and part together, without first locking or inspecting the foreign row.

### The narrower same-job rule

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

PLAN 272–279 defines company and client scope. PLAN 1126–1128 says the desk holds only its job. PLAN 1365–1366 expressly requires a second job to benefit from what the first learned without any seat reading the first desk.

The narrower rule preserves that intention. Client knowledge crosses jobs through memory. Artifacts and grants can acquire their own explicit rules when their pieces arrive.

The adaptation at SPEC 69–72 is justified. A foreign desk input cannot be represented in the first version. The real foreign-artifact exclusion case remains owed by piece 26.

### The shared-login boundary

`fn_run_may_act.sql:30–47` authenticates the engine service. If that service presents another valid run that it opened, the database accepts that run.

Piece 21 SPEC 157–158 explicitly assigns individual runner binding to piece 39. BUILD 621–627 requires the case.

Consequently, an engine-login test alone cannot establish end-to-end worker isolation. The real runner must prove that a model cannot choose, replace or smuggle the run argument.

---

## 5. What is in force

**Claim** — The structural replacement rules prevent branching, loops, crossing jobs, crossing kinds and crossing addressed parts.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

The key construction at SPEC 73–95 is sound under the stated presence checks.

| Attempt | What stops it |
|---|---|
| Two replacements of the same predecessor | Unique `(job_id, replaces)` |
| Self-reference | Strict `replaces < number` |
| Cycle of two or more entries | Every edge must decrease the entry number |
| Replacement of a later entry | The same strict inequality |
| Replacement across jobs | The job in both composite keys |
| Replacement across kinds | The kind in the line key |
| Successor of a closing entry | Required `replaces_open = true` against `stands_open = false` |
| Replacement across addressed parts | `(job_id, part_id, replaces)` |
| Two first briefs or plans | Partial unique root indexes |
| Two first specs, results or handovers for a part | Partial unique `(part_id, kind)` |

The strict decrease also defeats a mutually referencing multi-row INSERT. PostgreSQL’s statement-level visibility for immediate foreign keys does not bypass the per-row inequality.

For a partless kind, the part key is intentionally silent under MATCH SIMPLE. The independent kind key and kind-to-part presence rule ensure that both entries have no part.

For a run-bearing entry, both `run_id` and `from_part_id` must be present. Otherwise MATCH SIMPLE would silence the entire triple.

There are three important limits to the structural proof.

- The note’s addressee is held by the keys. Its author is held by the writer.
- The forty-decision ceiling and one-live-note-per-source-and-target rule are held by the writer.
- The database keys alone do not prove that `desk_inputs.spec` names a spec.

These limitations are acknowledged by the contract and are acceptable within its private-writer discipline. The exclusive-writer case must remain effective.

The singleton-line proof establishes structural currency. A1 demonstrates why that alone cannot establish the validity of completed work.

---

## 6. Walking the doors in time

**Claim** — The prescribed lock order provides one coherent desk view and prevents a passed-on run from starting another desk act.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**, within piece 21’s authorisation instant and transaction rules.

The relevant standing order is in piece 21 SPEC 262–267 and `the-chain.md:209–213`.

| Operation | Locks or relevant reads |
|---|---|
| Desk write | Job, run, then immutable referenced rows through keys |
| Desk read, headlines, open | Job, run, then receipt |
| Claim | Unlocked candidates, job with skip or bounded wait, fresh eligibility, new run and part |
| Renewal | Run |
| Run end | Job, run, affected parts |
| Sweep | Engine, job and run with skip, affected parts with NOWAIT |
| Engine start | Engine |
| Job move | Job |
| Part move | Job, affected parts in ID order |

### Pairwise conclusions

| Pair | First operation commits | First operation rolls back |
|---|---|---|
| Write / write | Second evaluates the committed line, request and count | Second may take the original opportunity |
| Write / read | Reader sees the complete new state when it follows the writer | Reader sees the former state |
| Read / write | Writer waits. The completed slice contains the earlier state | Writer proceeds. No committed read receipt remains |
| Read / read | Serialised for the same job | Second proceeds independently |
| Desk / claim | Claim skips the held job or uses its bounded wait. A later spec sees the claimed part as working | Claim or spec can proceed against the prior status |
| Desk / renewal | Same-run operations serialise on the run | Renewal or desk operation proceeds after release |
| Desk / run end | End waits behind the desk. A desk call following the end is refused | The previously open run remains eligible |
| Desk / sweep | Sweep skips a busy job or run. A desk call following a successful end is refused | The candidate remains available for rechecking |
| Desk / job move | The job lock orders them. A following terminal state is refused | Prior job status remains |
| Desk / part move | The job lock orders them. Spec eligibility and current results use fresh facts | Prior part status remains |
| Desk / engine start | The fresh authorisation read decides the order | No new engine life becomes visible |
| Claim / claim | Only one takes the candidate. Eligibility is rechecked | The uncommitted claim vanishes |
| Claim / renewal or end | A newly uncommitted run is invisible. Existing candidates follow the ordinary job/run order | The prior candidate remains |
| Claim / sweep or moves | Shared job eligibility is rechecked under its lock | Prior eligibility remains |
| Claim / engine start | Life is checked when the run is inserted | Former life remains |
| Renewal / end or sweep | Run lock orders end. Sweep can skip and must recheck the renewal | Earlier renewal state remains |
| Renewal / job or part move | Renewal does not lock the job. Authority is judged at its fresh read | Previous state remains |
| Renewal / engine start | The authorisation instant governs | Former life remains |
| End / sweep or moves | Job and run order prevents two successful endings | Another ending may proceed |
| Sweep / engine start or sweep | Engine lock serialises the competing operations | Earlier engine state remains |
| Sweep / job or part move | Sweep skips held rows or takes them first | Earlier eligibility remains |
| Engine start / job or part move | Independent rows | No shared change |
| Job / part move, including two moves | Job lock serialises the state decisions | Earlier state remains |

These conclusions depend on using a fresh statement after a lock wait. A joined query that selects the supposedly current facts before waiting would invalidate the argument.

### Engine restart during a desk call

A restart committed before the fresh read by `fn_run_may_act` disqualifies the former run, including a restart while the desk waits for its job or run lock.

A restart committed after that authorisation and before the desk transaction commits can coexist with the earlier desk act.

Piece 21 SPEC 165–167 explicitly defines the earlier act as having come first. The contract must preserve that interpretation. The job lock does not freeze the engine’s life.

The setter at `engine_start.sql:28–32` updates the engine row without needing the desk’s job row.

I found no reason to introduce an engine lock into every desk read. Doing so would create unnecessary contention across jobs.

### Deadlocks

I found no lock cycle among the prescribed individual door calls.

A real cycle becomes possible if a caller combines calls inside one transaction.

1. Transaction A renews R and retains its run lock.
2. Transaction B starts `run_end(R, ...)`, takes the job and waits on R.
3. Transaction A calls a desk door and waits on the job.

This is precisely why piece 21 requires each engine or runner door call to have its own transaction. Preserve that rule at the runner.

A completed slice cannot mix two desk commits while its job lock is held. Different pages can observe different commits, which is the separate A2 fault.

The six-session measurement in the supplied report is supporting evidence for the rough doors. It does not prove the actual implementation.

---

## 7. The budget

### Arithmetic

**Claim** — The corrected walk never exceeds the stated character budget and never drops a sheltered row.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

For budget \(B\), the usable allowance is:

\[
A=B-600
\]

The protected count is:

\[
1+1+40+1+1+25=69
\]

Each protected row costs at most 280 without its body.

\[
69 \times 280=19,320
\]

At the minimum budget:

\[
20,000-600=19,400
\]

There are 80 characters of room beyond the worst protected headlines.

The six sections capable of omission are `check_note`, `input`, `own_result`, `note`, `open_item` and `result`.

\[
6\times80=480
\]

The 600-character reservation therefore leaves an additional 120 characters of safety.

The invariant is that the amount already spent, plus the headline cost of the remaining sheltered rows, cannot exceed \(A\). The body admission condition preserves it because the reserve is at least \(M\).

Every unsheltered row occurs after the sheltered prefix. Its admission cannot consume the allowance of a later sheltered row.

Missing rows cost 80. They preserve the same bound.

### Independent recomputation

I independently implemented the stated arithmetic in memory and compared it with the supplied `sheltered.py` walk.

- The supplied `python3 -B .../evidence/slice/sheltered.py` reproduced `desks 6000 x 5 budgets, broken promises: 0`.
- The independent comparison agreed on all 18 combinations of note count, budget and desk composition.
- The calculation below concerns the contractual cost. It makes no claim about model-token usage.

### Requested large desk

For reproducibility, the following first table uses an 8,000-character spec, a 64,000-character brief, forty 1,000-character decisions, a 16,000-character plan, an 8,000-character handover, 4,000-character check notes and 500 distinct 2,000-character dependency results. Every existing headline has 200 characters. No other sections are populated.

| Check notes | Budget | Final cost | Decision bodies | Check bodies | Result bodies | Rows omitted |
|---:|---:|---:|---:|---:|---:|---:|
| 25 | 20,000 | 19,400 | 0 | 0 | 0 | 500 |
| 25 | 24,000 | 23,400 | 4 | 0 | 0 | 500 |
| 25 | 400,000 | 399,320 | 40 | 25 | 2 | 0 |
| 60 | 20,000 | 19,480 | 0 | 0 | 0 | 535 |
| 60 | 24,000 | 23,480 | 4 | 0 | 0 | 535 |
| 60 | 400,000 | 399,120 | 40 | 23 | 1 | 0 |

At the two smaller budgets, the worker gets the protected headlines, including every decision and the first 25 check notes. It gets neither the spec body nor the brief body, plan body or handover body.

At the starting budget it also gets the first four decision bodies. All 500 dependency results require further reading. With 60 check notes, 35 check notes also require further reading.

At 400,000 the spec, brief, plan, handover and decisions are complete. All dependency-result headlines fit, but only one or two of their bodies do.

### Missing results and the larger §5 fixture

I then added the twenty maximum-size inputs and fifty ordinary notes of the §5 case. Of 500 dependencies, 250 have a result and 250 have none, alternating in part order.

| Check notes | Budget | Final cost | Omitted rows |
|---:|---:|---:|---:|
| 25 | 20,000 | 19,640 | 569 |
| 25 | 24,000 | 23,640 | 569 |
| 25 | 400,000 | 398,920 | 0 |
| 60 | 20,000 | 19,720 | 604 |
| 60 | 24,000 | 23,720 | 604 |
| 60 | 400,000 | 398,720 | 0 |

At 20,000 and 24,000, the remaining 80 characters allow one missing-result row after the expensive rows are skipped. The walk correctly continues.

I also tested all six omission sections together, adding its own previous result and twenty open items. At 60 check notes, the totals were **19,800**, **23,800** and **398,600**.

### Missing and short specs

With no spec, the missing-spec row costs 80 and there can be no named inputs. With a one-character spec body, that body may consume the last space that would otherwise carry a missing-result row. Neither situation breaks the arithmetic.

The §5 fixture should say explicitly that the no-spec variant also removes its inputs.

### Duplicate entries and stale inputs

Decision 9’s corrected rules work together under the following reading.

- An in-force entry encountered twice can supply its body in its first candidate row only.
- An omitted or shortened first occurrence does not give the second occurrence a second chance.
- `whole` is true on a repeated row if the body was already delivered.
- A replaced input retains its original entry number.
- Its `latest` points to the final entry of the replacement line.
- `ended` describes that final entry.
- An old input with a body has the body withheld and `whole = false`.
- An old input without a body can have `whole = true` while `latest` still warns that it is historical.

The last distinction is important. `whole` measures completeness of the entry’s representation. It cannot certify validity.

### Is the slice enough?

The size guarantee holds. The usefulness guarantee remains unmeasured.

At the starting budget the largest desk can provide zero dependency-result headlines and zero spec-body characters. The worker needs reliable, bounded follow-up reading. A2 and B1 therefore matter directly to the intended outcome.

The 24,000-character starting value and the half-budget choice are reasonable provisional choices. Their quality must be judged with the real assembler and model comparison. I found no arithmetic reason to replace them now.

The future client-card problem at SPEC 447 is correctly anticipated. A seventieth worst-case protected row raises the protected cost to 19,600, above the present minimum allowance. Piece 24 must change the arithmetic before adding that row.

---

## 8. Who may write what?

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**, subject to B1 and B4.

| Actor | Plan, decision, spec | Result, handover | Note | Open item |
|---|---|---|---|---|
| Current owner on a non-check part | Allowed | Own part | May write. May close another non-check part’s note | May write and close |
| Ordinary worker | Refused | Own part | May write and maintain its own part’s note | May write and maintain its own part’s item |
| Check or walk | Refused even if its agent is the owner | Own part | May maintain its own findings | May maintain its own item |
| Agentless run | Refused even if the service owns the job | Own part | Ordinary run rights | Ordinary run rights |
| Former owner | Current ordinary rights only | Own part | Rights of its originating part | Rights of its originating part |

The underlying actor must come from `fn_run_may_act`. The request cannot name the actor.

An owner closing another part’s note must create a closing entry. It cannot replace that part’s finding with its own words. An ordinary worker cannot close an incoming check note merely because it was addressed to that worker.

One useful detail is that these rights follow the originating part, so a legitimate successor may continue its part’s line after the previous run ends.

An agent who was formerly the owner can still exercise rights genuinely belonging to its current part. That is consistent with the distinction between job authority and part authorship.

### A result followed by a broken run

If a worker writes its result and subsequently breaks, the result must remain in the record.

The successor receives it as previous work with outcome `broken`. Its own replacement must explicitly name the old result. A dependency cannot treat the broken run as its completed producer.

Those rules are sound. A1 is the remaining defect when an old successful outcome outlives the validity of the work.

---

## 9. Rows, chain discipline and future pieces

### The run key

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

BUILD 823 asks for `(job_id, id)`.

SPEC 18–20 instead provides `(job_id, part_id, id)`.

The triple is the better key here. It validates both the job and the originating part in one relationship. The standing `runs.id` primary key remains unchanged.

### Scope without a copied client

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**

Piece 20 SPEC 135–142 requires the pair of client keys for a row that hangs from a job **and carries a client**.

The desk carries no client. Its job holds the immutable company and client link, as confirmed by `0016-jobs-parts-and-the-law.sql:190–192`.

Duplicating these on the desk would add an unnecessary second representation of scope.

### Append-only enforcement

`fn_keep` on UPDATE, DELETE and TRUNCATE, enabled always, correctly enforces statement-level immutability. `fn_fixed` has no additional work on a table where every update is refused.

The supplied T-report also correctly distinguishes an isolated truncation refused first by foreign keys from a multi-table truncation reaching the keeper.

The chain requires all referenced guarded tables to use `ON DELETE RESTRICT`. Decision 5 meets that requirement.

### Later interfaces

| Piece | Assessment |
|---|---|
| 23 — memory | Sound job boundary. Reconcile proposal timing under B8 |
| 24 — birth | Private writer and runless brief/spec permit atomic birth. Include the client-card budget adjustment |
| 25 and 27 — protected rulings | A separate kind with separate authority is appropriate. Keep these outside the ordinary decision ceiling |
| 26 — artifacts | The planned additional input column and exclusive target rule preserve the present keys. Test unauthorised versions on every read route |
| 28, 33 and 42 — later messages | Preserve source identity, replay protection and external-data status. Do not silently overwrite the original brief |
| 29 — conversation runs | Keep a turn-only run outside job-desk access until it has a legitimate job operation |
| 35 — his reading door | Appropriate separate authority over ended jobs |
| 38 — assembler | Must enforce actual model allowance, bounded long-brief reading and visible status warnings |
| 39 — runner | Must provide the immutable run binding, committed-answer discipline and stable replay identity |
| 40 — check and handover | Must bind evidence to the producing run and handle returned work, relevant findings and old handovers |
| Stage 2 | Planner blindness must cover indirect references and candidate identifiers as well as direct read routes. The judge also requires anonymous plans |

The anticipated signature changes at SPEC 450 are permissible under `the-chain.md:103–104, 171–172, 198–199`, provided the schema file drops the old signatures and the function pass installs exactly one new signature per name.

There is no need to build the artifact tables, memory system, grouping mechanism or planner machinery in this piece.

---

## 10. The cases

The test plan is extensive. Its weakest points are the boundaries between otherwise well-tested rules.

| Group | Required additions or corrections |
|---|---|
| R — rows | Total NULL expressions, invisible format-only text, malformed partial read shapes |
| T — writes | Public/private precedence, changed owner replay, replaced fortieth decision without increasing the count, stable identity after lost answer |
| S — slice | Returned producer through an input, open-result kind, actual failed check beyond 25 notes, omitted first duplicate occurrence |
| D — isolation | Same local number for foreign and local entries, all argument paths, no receipt or notification on a refusal |
| E — ended run | Include a blocked reader whose engine life changes during the run-lock wait |
| C — concurrency | Empty final page after deletion from the current set, outcome change during pagination, authority and commit timing distinguished |
| P — permissions | Prove effective execution privileges and absence of direct access under real runtime logins |
| L — source checks | Deliberately plant a misplaced write, missing authority check or unscoped lookup and establish that the check detects it |
| M — migration | Preserve standing run rows and apply the triple-key change over populated tables |

There is a documentary inconsistency in the blind copy. Lines 341 and 440 refer to §§9 and 6, while the supplied copy contains neither section. I have not treated the omission of operational or prior-audit material from a blind copy as an engineering defect.

---

## 11. C findings — existing limits

**C1 — Shared service identity.** Piece 21 SPEC 157–158 and `the-chain.md:256–257`. The database cannot distinguish two runners using the same login. Piece 39 owns the binding.

**C2 — Claim starvation under sustained contention.** Piece 21’s skip-locked claim and the reported desk measurement can favour other jobs indefinitely while one job remains continuously busy. T-report 89–96 measured two claims out of 230 for the busy job. The production workload and scheduling implications remain to be measured with piece 33.

Neither calls for a redesign of piece 22’s lock order.

---

## 12. Verification still requiring PostgreSQL

**Verdict — UNVERIFIED**

The PostgreSQL evidence supplied with the brief covers rough tables and rough doors. The actual functions do not exist yet. I did not run database statements.

The following are exact acceptance probes for the eventual disposable PostgreSQL 17.6 fixture. The `psql` variables stand for the identified fixture rows. Run each public door in its own transaction unless a session is deliberately held for a concurrency observation.

### Withdrawn producer

Prepare a completed producer whose result is a named input of an active consumer without a declared dependency.

As the owner in the fixture:

```sql
BEGIN;
SET LOCAL ROLE os_owner;

SELECT os.part_transition(
  :'producer'::uuid,
  'waiting',
  :'actor'::uuid,
  NULL::uuid
);

COMMIT;
```

As the engine:

```sql
SELECT *
FROM os.desk_read(:'consumer_run'::uuid, 24000)
WHERE section = 'input';

SELECT *
FROM os.desk_headlines(:'consumer_run'::uuid, 'input', 0);

SELECT *
FROM os.desk_open(
  :'consumer_run'::uuid,
  :'old_result'::integer
);
```

The historical outcome may remain `done`. None of the three answers may represent the withdrawn work as current completion.

### Empty final page

Start with 51 open items and an owner run authorised to close the first.

```sql
SELECT *
FROM os.desk_headlines(:'owner_run'::uuid, 'open_item', 0);
```

Close the first item in a distinct committed call.

```sql
SELECT os.desk_write(
  :'owner_run'::uuid,
  gen_random_uuid(),
  'open_item',
  NULL::uuid,
  'Resolved',
  NULL::text,
  :'first_item'::integer,
  true,
  NULL::integer[],
  NULL::text[],
  NULL::text[]
);
```

Request the next page.

```sql
SELECT *
FROM os.desk_headlines(:'owner_run'::uuid, 'open_item', 50);
```

The corrected interface must detect the change even when no data row follows. Verify separately that the former item 51 is still in force.

### Invisible headline

```sql
SELECT os.desk_write(
  :'owner_run'::uuid,
  gen_random_uuid(),
  'decision',
  NULL::uuid,
  chr(8205),
  NULL::text,
  NULL::integer,
  false,
  NULL::integer[],
  NULL::text[],
  NULL::text[]
);
```

Repeat with `chr(8288)` and with a genuine joined emoji. The first two must be refused and the joined emoji accepted.

### Actual table checks

```sql
SELECT
  c.conrelid::regclass,
  c.conname,
  pg_get_constraintdef(c.oid)
FROM pg_catalog.pg_constraint AS c
WHERE c.conrelid IN (
  'os.desk_entries'::regclass,
  'os.desk_inputs'::regclass,
  'os.desk_reads'::regclass
)
ORDER BY 1, 2;
```

Evaluate the resulting CHECK expressions against the nullable-column grids from T-report T-b. No UNKNOWN result may survive the corrected rules.

### Engine restart while waiting

Session A, installer acting as owner:

```sql
BEGIN;
SET LOCAL ROLE os_owner;

SELECT id
FROM os.jobs
WHERE id = :'job'::uuid
FOR NO KEY UPDATE;
```

Session B, engine:

```sql
SELECT *
FROM os.desk_read(:'old_run'::uuid, 24000);
```

While B waits, session C under the engine login:

```sql
SELECT os.engine_start();
```

Commit C, then release A.

```sql
COMMIT;
```

B must receive `run.not_current` in the desk door’s own name. Repeat while holding the run row instead of the job row. Repeat with the engine start rolled back.

### Actual scale

On the measured-size fixture:

```sql
EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT *
FROM os.desk_read(:'large_run'::uuid, 24000);

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT *
FROM os.desk_headlines(:'large_run'::uuid, 'all', 190000);

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)
SELECT *
FROM os.desk_headlines(:'large_run'::uuid, 'result', 450);
```

Measure the real slice, overflow recovery and concurrent claim progress. The supplied 37–89 ms page measurements do not establish the performance of the final slice.

---

# Part 3 — What remains unmet

The contract needs the following corrections to fulfil the brief.

- A common definition of current result validity across every reading route.
- Typed inputs that distinguish an open result from ordinary content.
- Pagination that cannot silently finish after losing an entry.
- An explicit independence boundary for checker inputs and history.
- Guaranteed delivery or retrieval of the findings that caused a retry.
- A freshness check for consequential work after instructions change.
- Visible-content validation that retains legitimate multilingual text.
- A single observable order for public and private refusal checks.
- Total NULL semantics for the specified constraints.
- Exact receipt and response shapes.
- The outstanding `fn_look` header correction and complete failure behaviour.
- Consistent timing for proposing what the job learned.
- Stable request identity through a lost tool answer.
- Cases that can actually fail when these requirements are violated.

## The three things I would change first

**1. Separate historical success from current validity.**  
A worker must be able to tell immediately that a result once completed has since been taken back. Apply that distinction to all four ways an entry can reach it.

**2. Make omitted work reliably recoverable.**  
Fix empty-page freshness and ensure the actual failed check’s findings reach the retry. A bounded slice is safe only when its omissions can be recovered without losing anything.

**3. Protect the independent check.**  
Close the maker-history route through named inputs and settle the same rule for deliberate openings.

The existing three tables, job-local numbering, replacement keys and corrected budget walk can remain. These changes address the failure modes without expanding piece 22 into a second memory system or a complete assembler.

**Final recommendation — hold the test contract until A1–A3 are resolved.** The remaining corrections can be made in the same revision.