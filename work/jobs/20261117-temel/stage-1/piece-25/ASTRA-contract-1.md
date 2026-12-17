# Blind contract audit — Piece 25, the halal screen

**Verdict — A · Do not start the tests against this contract yet.**

The design has a sound core. The separation of the owner's decisions from a worker's report, the single birth door, the first mandatory screening part and the reuse of the matching function at delivery are worth keeping.

I found **11 blocking findings, 9 corrections to make now and 3 inherited limitations**. The most immediate failure is deterministic under the standing schema. The proposed event payload can undo the very refusal it is required to preserve. There are also paths to an agentless screening, a decision against a different version of a ruling, and a silent failure that leaves an honest customer's job stranded.

This is a contract audit. No database was used, no implementation was assumed to exist, and nothing was written into the repository. No religious ruling is proposed or changed.

## Evidence and scope

| Item | Evidence |
|---|---|
| Revision | `git rev-parse --short=8 HEAD` → `facf5450` |
| Knowledge graph | `GRAPH_REPORT.md` → `Built from commit: facf5450` |
| Audited document | [Blind SPEC.md](work/jobs/20261117-temel/stage-1/piece-25/blind/SPEC.md), 191 lines |
| Document fingerprint | `sha256sum` → `e4dfb526aa636cfee92290697337b19bbdac99b6c82824927fe1081e22c8f773` |
| Standing database | 20 schema files and 39 function files |
| Relevant BUILD §11 rows | Line search → `852 859 874 887 907` |
| Source integrity | `git diff --stat HEAD` over the plan, build cut, standing database, chain contract and pieces 18–24 → no differences |

The owner's full `halal-verdicts-come-to-him-2026-10-26` ledger entry agrees with the brief. The right to rule belongs to him. The earlier reviewer has no such authority. The separate decision of 2026-10-14 permits a warned, one-time exception and leaves the rule standing.

The audit uses the following references.

- [P — PLAN.md](work/jobs/20261117-temel/PLAN.md)
- [B — BUILD.md](work/jobs/20261117-temel/stage-1/BUILD.md)
- [S — the blind contract](work/jobs/20261117-temel/stage-1/piece-25/blind/SPEC.md)
- [C — the-chain.md](foundation/contracts/the-chain.md)
- [Standing SQL functions](db/functions/) and [schema](db/schema/)
- The applicable sections of the standing contracts of pieces 18–24.

Numbers following P, B, S and C are line numbers. D followed by a number means a decision in S §2.

# Part 1 — Before opening the contract

I recorded the following 32 failure hypotheses before reading the blind copy. They are reproduced here so the initial risk inventory and the subsequent findings can be compared.

| # | Failure hypothesis |
|---:|---|
| 1 | Another signed-in account writes a ruling. |
| 2 | A service supplies the owner's identity or sets its own session claim. |
| 3 | An exposed helper, old overload or direct grant changes terms. |
| 4 | An edit, withdrawal or replacement changes the historical basis of a refusal. |
| 5 | A worker calls a resemblance an exact match and refuses the job. |
| 6 | A worker's silence or ordinary successful run ending acts as consent. |
| 7 | An answer for one message serves another message, company or version. |
| 8 | An answer silently becomes a standing rule or bypasses a later rule. |
| 9 | An empty, withdrawn or unreadable list admits work. |
| 10 | An inside order or an order against a deal omits screening. |
| 11 | A headline, sold term, budget or assumption escapes matching. |
| 12 | A replay changes the subject, loses a refusal or consumes a second commission. |
| 13 | Raising after recording a refusal rolls the evidence back. |
| 14 | A retry following a lost response commits a second conflicting outcome. |
| 15 | A type lacks a screen, duplicates it, makes it optional or places work first. |
| 16 | A late part, dependency change or repair bypasses the first part. |
| 17 | A claim checks eligibility on only one side of its lock. |
| 18 | A worker reads waiting parts through a desk page, input or direct entry. |
| 19 | A screening run uses an ordinary work, memory or delivery tool. |
| 20 | A failed, withdrawn, lost or exhausted seat leaves work blocked without a decision. |
| 21 | A generic resume or needs sweep ends a ruling wait. |
| 22 | An answer arrives during a tool outage and nothing retries it. |
| 23 | A rule changes between reading, birth, reporting and dispatch. |
| 24 | A sweep, report, cancellation and answer disagree about the current run. |
| 25 | Opposite lock order or a stale snapshot loses a committed decision. |
| 26 | A nullable foreign key or three-valued check admits an incomplete record. |
| 27 | A substring, joined field or discarded punctuation refuses unrelated work. |
| 28 | Unicode case, combining marks, script boundaries or invisible characters hide a term. |
| 29 | A long brief is cut, times out or is read only in part. |
| 30 | A match reaches a title, link, alert, database error, log or fixture. |
| 31 | An extra protected desk entry overflows the slice or a worker supersedes it. |
| 32 | A changed artifact, second message or renamed outward act inherits the first pass. |

# Part 2 — The audit

## 2.1 Does each requirement have a home?

### BUILD §6, piece 25

| Requirement | Contract's answer | Verdict |
|---|---|---|
| B562. His rulings are rows | D1–3, `rulings`, `ruling_terms` | Partial. A2, A3 |
| B562. Only his door writes them | D3, authenticated grant and `fn_is_ceo()` | Correct at the proposed public door. A2 concerns the version's integrity |
| B562. Test rows until E1 | S6, 13, 135, 160, 183 | Correct for stage 1. B9 concerns the later installation |
| B563. One matching function | D5–6, `fn_screen` | Correct division. A4–A6 |
| B563. Birth call site | D7, `job_open` step 9 | Present |
| B563. Outward call site by content hash | S177, piece 27 | Correct owner. Incomplete handoff under A11 |
| B564. Nothing born or sent unscreened | D4, D7, D9, D12 | Refuted. A6–A9, A11 |
| B564. A hit refuses and records source and key | D7–8 | Refuted by the event constraint. A1, A10 |
| B565. Doubt stops and waits for him | D7, D11, D13, D15 | Partial. A6, A9, A10 |
| B565. Screening is the first part | D9 | Correct dependency design for compliant new jobs. A7, A8 |
| B565–566. Matching brief case | §5 B | Present, with an impossible assertion under B7 |
| B566. Changed delivery after a passed brief | S177 | Explicitly handed to 27, correctly |
| B566. Doubt case | §5 B, W, A | Present, with missing interleavings |
| B566–567. Refusal shows the ruling and never matched words | D8, S151, 181 | Partial. A1, B3, B7 |
| B567–568. Measure catches and wrong refusals before live use | S133–135 | Correct timing. Actual result UNVERIFIED |

### PLAN §2 H, the screen's paragraph

| Requirement | Contract's answer | Verdict |
|---|---|---|
| P547–548. Boundaries remain his alone | S12–13 | Intent preserved. Matching choices still need correction |
| P548. Only his door writes a ruling | D3 | Public authority stands. A2 |
| P549. His wording and scope | D1 `covers`, `reach` | Partial. Conditional applicability remains unsafe under A6 |
| P549–550. First set shown before live work | S135, 183 | Stands |
| P550–552. Every entering and leaving subject | D7, S177–179 | Incomplete for changed inbound material and non-text content. A11 |
| P551–552. Content hash, listings and pictures | S177–178 | Hash named. No satisfactory treatment of content without text |
| P552–553. His own terms alone | D5–6 | Refuted by unspecified matching effects. A4–A5 |
| P553–554. Screening part after `received`, with a run | D9–12 | Partial. A7 |
| P554–555. Exact reference to a ruling in force or doubt | D11 | Safe direction, incomplete binding. A6 |
| P555–556. Separate outcomes with the subject's own source key | D8 | Partial. A10, A11 |
| P556. Refusal names the ruling and what matched | `screening_rulings.term` | Good representation if its evidence cannot be changed and identifies the winning effect |
| P556–557. No unsolicited refusal, list available | D7, S181 | Correct intended behaviour. A1 presently prevents the record |
| P557–558. Overturn through the override door | S184 | Correct later stage. Its identity must be narrower |
| P558. Interpretation stops at him | `screen.asked`, `screen_decide` | Partial. A6, A9 |
| P559. An answer becomes a ruling only on his word | D13 | Stands. Separate `ruling_write` is appropriate |
| P559–560. One subject's answer stays there | D11, D13, S177 | Correct for distinct job IDs. Too broad within a job and unresolved at delivery |
| P560–561. One exception, never a ruling | S184 | Correct handoff in principle. A11 |
| P561. No model rules | D11–12 | Worker cannot write a formal refusal or ruling. A6, A7 and A9 leave practical bypasses |
| P561–562. Lists and fixtures in one protected place | D2, S135, 143 | Partial. B3 |
| P562–563. Refusal record shows the ruling without matched words | D8, S181 | Partial. B3 |
| P563. Cannot be switched off | D4, D9, D12 | No proposed switch. A6–A8 identify other bypasses |
| P563–564. Measure catches, false refusals and doubts | S135 | Correctly named. UNVERIFIED |

### All five applicable BUILD §11 rows

| Row | Binding obligation | Result |
|---|---|---|
| B852, piece 19 | Return a durable refusal, read the committed record from another session, deduplicate a standing alert | Returning the refusal is correct. The second-session proof and the standing-alert cases are missing. A1, B5, B7 |
| B859, piece 20 | `waits_on='ruling'`, resume condition and recorded pre-birth refusal | D7, D15 provide the intended locations. A1, B5 |
| B874, piece 21 | Route the job before the screening run. Nothing else opens before it finishes | Automatic dependencies protect ordinary claims. They do not prevent reading another part. A7–A8 |
| B887, piece 22 | A separate, protected, no-run desk kind, outside the forty, with correct accounting | D14 has the right shape and heading arithmetic. The body guarantee and all necessary checks are incomplete. B1–B2 |
| B907, piece 24 | Step 9, all relevant texts, returned outcomes, durable hit or doubt without a job, first class part, no other part ready, taken or read | Step and most inputs are right. The born-doubt reading conflicts with the explicit handoff. The read prohibition fails. A8, A10 |

## 2.2 Blocking findings

### A1 — The proposed event invalidates the transaction

**Claim.** Every refusal, question and answer can record the proposed event and commit.

**Verdict — REFUTED.**

**Finding.** S125 requires the three screen events to carry `screening` and `rulings`, the ruling keys.

1. Two rulings refuse the same brief.
2. The birth writes its screening and the two evidence rows.
3. `fn_event` receives the ruling keys as a JSON list.
4. The standing `events_payload_check` rejects the event.
5. The transaction loses the refusal, evidence and notification.

Even a one-element JSON array is rejected. Joining the keys into one string also fails for legitimate combinations longer than 64 characters. Generating one property per key eventually exceeds 1,024 bytes.

**Evidence.** [0015, lines 49–56](db/schema/0015-what-the-system-tells.sql#L49) rejects nested objects, arrays, long string values and oversized payloads. [fn_event, lines 54–62](db/functions/fn_event.sql#L54) inserts that payload directly. Piece 19 D12 says, “A door with several ids to tell writes a count and keeps the ids in its own rows.”

**Correction required.** Keep the screening UUID and an integer ruling count in the event. Keep the ruling IDs and term numbers in `screening_rulings`. Add `allowed` and `lacking` only where applicable. Require a real committed refusal read from another session.

### A2 — An existing ruling can acquire new terms without acquiring a new version

**Claim.** The ruling and the list that prevailed at `ruling_at` are immutable.

**Verdict — REFUTED.**

**Finding.** D1 makes a ruling a version. D2 puts its terms in child rows. D8 protects all five tables against update, deletion and truncation.

An additional `INSERT` into the terms of a previously committed ruling remains legal under the specified keys and guards.

1. Version 1 is committed with term 1.
2. A job is screened at ruling number 12.
3. Owner-authorised SQL adds term 2 to version 1.
4. The watermark remains 12.
5. The same historical version now describes a different list.

The same issue affects additional evidence rows appended to an already completed screening. Direct insertion of a new answer also needs to be considered separately from calling `screen_decide`.

This is a privileged integrity path. I found no proposed runtime table grant that exposes it to an ordinary worker.

**Evidence.** [fn_keep, lines 13–18](db/functions/fn_keep.sql#L13) handles three operations and never judges an insert. [0020, lines 28–65](db/schema/0020-the-birth.sql#L28) already solves the corresponding problem for the needs of a signed book. `0001` makes the installer able to assume `os_owner`. Piece 20 §7 explicitly distinguishes privileged first writes from guarded changes.

**Correction required.** Seal the terms to the transaction that creates their ruling version, following the existing signing mechanism. Seal the evidence to its screening. Make the CEO identity and sole-writer guarantees explicit for first writes, with negative cases for owner-context direct DML wherever the guarantee is claimed at database level. Preserve the existing division between protection against row writes and protection against privileged DDL.

### A3 — The proposed constraints do not yet define a valid answer and evidence chain

**Claim.** The keys alone ensure that a complete screening exists and only an actual question can be answered.

**Verdict — REFUTED.**

**Finding.** S82–96 leaves important nullability and actor constraints unstated.

For example, the following combination is possible if the answer discriminator is merely checked against its permitted value.

1. Insert an answer row with a valid-looking `screening_id`, a NULL discriminator and `allowed=true`.
2. `CHECK (answer = 'asked')` evaluates to unknown.
3. PostgreSQL accepts an unknown check.
4. The composite foreign key under `MATCH SIMPLE` skips a row with an empty member.
5. The promised restriction to questions has disappeared.

Several other constraints have the same exposure. A NULL `what`, `answer`, `screened_by`, `written_by`, phrase, match or effect must never pass through an ordinary comparison. `decided_by` and `decided_at` are named without a complete type, key and time rule. An evidence row with no term is legitimate for a worker's doubt and insufficient for a code refusal.

**Evidence.** S33–43, 82–97. Compare [0019, lines 84–101](db/schema/0019-memory.sql#L84), which states the decision's mandatory columns, actor key and finite time. Piece 24 D13 requires every check to return true or false.

**Correction required.** Specify the complete column contract, including mandatory columns, null-safe shape rules and actor keys. Require a winning term for each code refusal or code question, and forbid a fabricated term on a worker's report. Establish which cross-row facts are held by keys, by the writer or by a guard, and give each its own case.

### A4 — `clear` can erase an independent hit

**Claim.** A clear phrase silences only the meaning the owner intended to exclude.

**Verdict — REFUTED.**

**Finding.** D2 describes a longer qualifying phrase. D6 accepts any matching phrase with effect `clear`, removes it first and only then searches the remainder.

Invented examples under one ruling follow.

| Terms | Input | Failure |
|---|---|---|
| `zorblat` word/refuse, `orb` anywhere/clear | `zorblat` | Removing the short interior substring destroys the complete refusal |
| `zorblat` word/refuse, `zo` start/clear | `zorblat` | Removing the prefix and the rest of its word consumes the refusal |
| `ziv quennit` word/clear, `quennit torva` word/refuse | `ziv quennit torva` | One overlapping word removes a separate, longer refusal |
| `ziv` word/clear, `zorblat` word/refuse | `ziv zorblat` | Removing padded blanks can destroy the boundary of the next word |

A different implementation that inserts spaces around the removal mark can create a whole-word hit where only a substring existed.

The ordering by longest form and term number does not resolve these questions. It also leaves occurrence overlap within one phrase undefined.

**Evidence.** S42–45, 59–65. The asserted “longer phrase” is absent from the shape and matching rules. The §5 S cases do not require these counterexamples.

**Correction required.** Define matches as intervals in the original normalized text, with padding excluded from the interval. Identify which hits a clear phrase may suppress. Suppression must require complete coverage of the intended hit, preserve independent overlapping hits and never manufacture a boundary. Specify repeated occurrences, equal lengths, prefix extensions and a deterministic tie order. Reject a list whose clear relationship is ambiguous.

### A5 — The normalization rule changes the effective boundary without a reproducible definition

**Claim.** D5 preserves the distinctions the list needs, and two writers will implement the same comparison.

**Verdict — REFUTED.**

**Finding.** The proposed mapping deliberately merges `ı` and `i` across all languages. The claim that the resulting pairs can be corrected by the list is false for some pairs.

Suppose two invented words are `zırpu` and `zirpu`. They become identical. A word/refuse entry for one and a word/clear entry for the other cannot coexist because D3 rejects equal forms with the same match type. The original distinction has already been lost.

There is a second contradiction. S58 says, “No other letter loses its mark.” D5 explicitly strips combining marks after NFKC. Consider `q` followed by U+0301, which has no corresponding precomposed form. It becomes plain `q`. A mark separated from its base by an invisible character may also fail to compose before both characters are removed.

Other distinctions are unresolved.

- Removing U+200B can join two independent words.
- U+FE0F is outside the removal list and can divide a visually continuous word.
- NFKC expands some compatibility characters considerably.
- Simple lowercasing cannot be assumed to provide full Unicode caseless equality.
- A Unicode letter and digit definition is required for scripts outside Latin. The word “digits” alone leaves several possible interpretations.

**Evidence.** S55–59. The duplicate-form prohibition is at S47. An independent Unicode calculation reproduced the collapse of `zırpu` and `zirpu`, the loss of the combining mark after `q`, and the expansion of 100 U+FB03 ligatures to 300 letters. These are Unicode examples, not PostgreSQL measurements.

**Correction required.** Fix the exact comparison semantics and their scope before writing the tests. Preserve distinctions that the owner may need to express, or make each intentionally folded equivalence visible in the list's review. Define the character classes, boundary rules, exact whitespace padding, length after expansion, and the treatment of every remaining combining or formatting character relevant to the chosen algorithm. Require cross-language collision cases.

### A6 — A worker can report against a different ruling from the one it read

**Claim.** The report identifies the actual ruling considered, and a change of policy cannot silently pass work.

**Verdict — REFUTED.**

**Finding.** D10 returns `key, version, covers`. D11 accepts only the key. Neither a version nor the policy snapshot read by the worker is carried back.

1. The worker reads ruling `ziv`, version 1.
2. The owner replaces it with version 2.
3. The worker reports a doubt based on version 1.
4. The report resolves `ziv` against version 2.
5. The recorded question and later answer concern words the worker never read.

A worse case requires no ruling key at all.

1. A job passes the birth step.
2. The owner withdraws the last applicable ruling.
3. The screening worker receives an empty list or uses its earlier list.
4. It reports `clear`.
5. D11 provides no corresponding no-rulings check, snapshot check or proof that the relevant material was supplied. D12 sees a report and permits completion.

The contract also contradicts itself. S167 says a later ruling touches no existing job. S103–105 and W156 require current versions and permit a new question after replacement.

The termless conditional case in S41 makes this serious. A worker can report `clear` without showing that a condition was established. That makes its interpretation the practical decision.

**Evidence.** S40–41, 51, 60–65, 103–108, 156, 167. P553–560 permits the worker to identify evidence or raise uncertainty. [The E1 draft](work/jobs/20261117-temel/stage-1/E1/RULINGS.md) distinguishes conditions and matters awaiting an owner's ruling.

**Correction required.** Bind the report to the exact applicable ruling version and the policy snapshot supplied to the seat. Define one consistent temporal rule. I recommend retaining the immutable birth assessment, validating the worker's supplied snapshot at reporting and requiring a fresh reading when it changed. An empty applicable set must stop progression. A conditional matter without established evidence must remain a question. A report of no concern must remain a worker observation.

Also require `fn_rulings_in_force` to use the calling statement's snapshot. A nested volatile reader can otherwise defeat D6's promised single reading under READ COMMITTED.

### A7 — The screening part can run with no agent

**Claim.** Every job receives the independent screening work described in PLAN §2 H.

**Verdict — REFUTED.**

**Finding.** D9 requires a different seat role, kind `check`, origin `class` and the unique rule `halal.screen`. It does not require `lane='seat'`.

1. Register a compliant-looking template on lane `machine`.
2. Birth passes D9 and opens the part without a named agent.
3. `run_claim('machine', …)` accepts an unnamed non-seat part without an available agent.
4. `fn_run_may_act` supplies the engine's own principal.
5. The engine can report `clear`, satisfying D12 without a screening agent.

**Evidence.** [0020, lines 228–253](db/schema/0020-the-birth.sql#L228), [job_open, lines 282–284](db/functions/job_open.sql#L282), [run_claim, lines 48–55 and 97–113](db/functions/run_claim.sql#L48), [fn_run_may_act, lines 30–38](db/functions/fn_run_may_act.sql#L30). Piece 21 D9 explicitly allows the service to act for an unnamed non-seat part.

**Correction required.** Require the screening template to use the seat lane. Require an actual active agent with a principal on that run at both new worker doors. Test both other lanes, an unavailable screening agent and an agent withdrawn during the run. Hand the actual seat binding and mandatory report tool to 38–39.

### A8 — Dependencies prevent work but do not prevent reading waiting parts

**Claim.** No other part can be ready, taken or read by a worker before screening finishes.

**Verdict — REFUTED.**

**Finding.**

1. Birth writes the screening part and the specifications of the other waiting parts.
2. The screening run calls `desk_headlines(run,'all',0)`.
3. That page includes other parts' specifications.
4. `desk_open(run,entry)` returns their bodies.
5. The worker has read the material that B907 expressly withholds.

The only general restriction for a check reading another part here concerns its handover. D9's dependency does not participate in that check. `desk_open` is absent from S19's changed functions.

**Evidence.** [desk_headlines, lines 86–94](db/functions/desk_headlines.sql#L86), [desk_open, lines 44–77](db/functions/desk_open.sql#L44), [desk_read, lines 112–156](db/functions/desk_read.sql#L112). B907 says, “none can be `ready`, taken or read by a worker before it is done.”

**Correction required.** Define what the screening seat may read while screening stands open. Enforce it consistently in the slice, every page, direct opening and input resolution. Include `desk_open` among the affected functions. Give 39 an explicit restriction on tools available to an unresolved screening run. A note or result must not become an alternative work path.

### A9 — A worker can end a lawful job's only route forward without raising a question

**Claim.** A worker cannot practically refuse a job, and an unsuccessful screening will either retry or become visible.

**Verdict — REFUTED.**

**Finding.** D12 protects only `working → done`.

1. The screen is claimed.
2. The worker ends the run as `failed`, before or after a report.
3. `fn_run_over` passes `failed` through to the part.
4. `part_transition` blocks its descendants.
5. This failure raises no cap alert. No open run remains for `engine_sweep`. Nothing is eligible for `run_claim`.
6. The job can remain `working` indefinitely, with no pending question and no route defined here to the owner.

A broken or lost run at its attempt cap raises an alert, which is better, but still needs a defined recovery owner. A screening run that tries `done` without a report encounters an exception which rolls back its run closure too. Repeating that operation while renewing the lease can keep it open indefinitely.

**Evidence.** [fn_run_over, lines 72–98](db/functions/fn_run_over.sql#L72), [part_transition, lines 79–104 and 129–137](db/functions/part_transition.sql#L79), [engine_sweep, lines 50–61](db/functions/engine_sweep.sql#L50). B878 assigns stranded-work detection to 33. B866 assigns failed checks to 40, but this first check has no completed maker's part to return.

**Correction required.** Distinguish inability to screen from a subject's refusal. Define the consequence of `failed`, exhausted attempts and completion without a report. A terminal screening failure must have a durable visible owner and a named recovery path. Preserve the existing outage and lease semantics. Specify the responsibility of 33, 39 and 40 explicitly.

### A10 — The born-doubt choice consumes a signed deal and contradicts the handoff

**Claim.** BUILD §11 leaves both pre-birth doubt and a born waiting job equally open.

**Verdict — REFUTED.**

**Finding.** S70 calls this a named reading. B907 and piece 24 §7 expressly say that “its own record of a hit or a doubt is kept without a job.”

The difference has a real consequence.

1. An authorised customer has one signed deal.
2. A message on that deal raises a doubt.
3. D7 creates a job and its unique `job_births.deal_id`.
4. The owner declines the subject. D13 cancels the job.
5. The customer sends a corrected, lawful request on the same deal.
6. Piece 24's `birth.deal_has_a_job` rejects it. The prior birth cannot be removed.

The work that would allow another job after cancellation is expressly deferred to stage 2.

There is a second identity defect. S89 hashes an ordered list of judged texts. With an optional budget followed by optional assumptions, a budget of `zorblat` and no assumptions can have the same text list as no budget and one assumption of `zorblat`. A refused message leaves no `job_births` row for the existing replay comparison, and the proposed refusal index omits the original external message digest.

**Evidence.** S68–73, 86–96, 114, 166. [Piece 24, lines 75–83 and 261](work/jobs/20261117-temel/stage-1/piece-24/SPEC.md#L75). [0020, lines 195 and 210–219](db/schema/0020-the-birth.sql#L195). [job_open, lines 112–155 and 192–194](db/functions/job_open.sql#L112).

**Correction required.** Keep a code-step question as a pre-birth record, with its source identity and a deterministic continuation after allowance. Apply the same authority and commission checks when continuing. The alternative requires an explicit adaptation and a solution to the consumed commission in this stage. Merely renaming the choice is insufficient.

Separately, define a canonical, field-labelled subject representation. Keep the original message digest and the screening digest distinct. Resolve repeated refused messages under the same source lock, including changed contents under the same key.

### A11 — The future outward and inbound records cannot safely use the contract as written

**Claim.** Pieces 27–29 can reuse the screen without losing subject identity or allowing work on changed content.

**Verdict — REFUTED.**

**Finding.**

- S86 requires `job_id` to be empty exactly for a refusal. An outward refusal normally belongs to an existing job.
- S94 applies its refusal uniqueness rule to **every** refusal. A future outward row with empty message fields can collide with another job's row under `NULLS NOT DISTINCT`.
- S177 leaves open whether a job's allowance covers a later delivery. P559–560 already requires a new subject to be screened anew.
- S184 says the matching step asks for an override. The specified function receives only texts and an ownership boolean. They cannot establish a source, request, ruling, exact subject or whether an exception has been used.
- B100–101 sends the second message on an open deal directly to its desk. S179 names the birth response and attachments but gives no rule for changed subject matter arriving through that route.
- Pictures and films are acknowledged at S178, yet no decision states what prevents absent text from becoming an affirmative pass.

**Evidence.** P550–561, P982–995, B98–101, B578–600, S82–96, 164, 177–184.

**Correction required.** Scope the present uniqueness and shape rules specifically to the birth assessment. Reserve the distinct outward subject identity for 27, with request, job, immutable version or content hash and policy snapshot. A fresh subject requires a fresh screen. The exact override is evaluated by the subject-owning door, leaving the matcher pure.

Hand changed inbound contents to 28 and 33 explicitly. An unavailable representation of required content must have a named unresolved outcome. Its absence cannot constitute evidence of a match-free subject.

---

## 2.3 Corrections to make now

These are class B findings. The requested read-only scope means the corrections below have not been applied.

### B1 — The eleventh desk kind needs more than a place in the slice

**Claim.** The named changes are sufficient for an `answer` entry.

**Verdict — REFUTED.**

**Finding.** A literal addition to `fn_desk_write` and `desk_read` leaves the new entry rejected by standing checks or unprotected against a second initial line.

**Evidence.** [0018, lines 33–72](db/schema/0018-the-desk.sql#L33), [0020, lines 276–301](db/schema/0020-the-birth.sql#L276), [fn_desk_write, lines 29–49 and 168–185](db/functions/fn_desk_write.sql#L29).

**Correction required.** Name the changes to `desk_entries_kind_check`, `desk_entries_run_check`, `desk_entries_body_check`, `desk_reads_shape_check`, the unique initial-answer index, the no-run writer, the single-line check, the `desk_headlines` section list and its `all` path. Keep the public `desk_write` rejection and existing protections against cross-kind replacement and closure.

### B2 — The full answer is not guaranteed to reach every worker

**Claim.** D14's complete answer is always shown in every slice.

**Verdict — REFUTED.**

**Finding.** The protected heading calculation is right.

| Calculation | Result |
|---|---:|
| Single protected rows including `answer` | 7 |
| Decisions | 40 |
| Protected check notes | 22 |
| Total protected rows | 69 |
| Maximum heading cost | 19,320 |
| Available at minimum budget | 19,400 |
| Maximum cost of seven omission notices | 560 |

The body has a different rule. Forty decision headings and twenty-two check headings of maximum length consume 17,360 characters. Even allowing only 80 characters for each of the other seven rows leaves at most 1,480 for bodies. Two permitted 1,000-character answers already exceed that, before JSON, the worker's question or ruling references.

The JSON list also grows with every answer and is copied into every subsequent answer.

**Evidence.** S117–119, 158. [desk_read, lines 180–220](db/functions/desk_read.sql#L180). Piece 22 D11 explicitly allows a protected row to lose its body. Piece 24 D7 gives card and terms a recovery through 38.

**Correction required.** Guarantee the current answer's presence by heading and number. Require 38 to open the full answer whenever `whole=false`, before the worker relies on it. Specify how historical answers are bounded or retrieved and how a worker handles replacement after assembly. Preserve the existing automatic recovery of a missing card or terms body.

### B3 — The promise about matched words is wider than its protection

**Claim.** A protected phrase cannot appear in a record or message the owner can encounter.

**Verdict — REFUTED.**

**Finding.** The term number is a good way to keep match evidence. It does not protect the other channels.

An invented phrase accepted as a slug can also be the ruling key. S50 copies that key into an event. S125 copies ruling keys into more events. `covers` can contain the same phrase. `about` can quote the brief, and D14 puts that text in a desk entry headed as the owner's answer. `source_key` is arbitrary outside text and may itself contain sensitive words.

The blind contract also contains real list examples at S44 and S58–59. I have deliberately not repeated them.

**Evidence.** S33, 42–50, 88–96, 103–106, 117, 125, 143, 151, 168, 181. The owner's wishes §12 reserve the protected vocabulary to the protection's own lists. Piece 19 D12 excludes human and model content from immutable event payloads.

**Correction required.** Use opaque ruling identifiers and numeric counts in events. Treat every human-readable field as independently capable of disclosure. Provide 35 with a safe display representation and a closed list of permitted fields. Keep source material and evidence in their correct protected stores. Remove real list examples from the contract and general fixtures. Include copied answer bodies in the later erasure inventory.

### B4 — A ruling key is not enough to distinguish two questions

**Claim.** `screen.answered_already` prevents unnecessary repeated questions without losing a real doubt.

**Verdict — REFUTED.**

**Finding.** A job can raise two materially different questions under the same ruling version. A job-wide lookup by ruling version rejects the second. Conversely, an unkeyed doubt can be raised repeatedly by successive runs with no equivalent identity check.

**Evidence.** S104–107, 115–117, 156–158. P559–560 scopes a decision to its subject.

**Correction required.** Define the question's scope and stable evidence identity. Bind an allowance to that question and subject. Refuse an exact repeated question or reuse its recorded answer. Preserve a new doubt under the same ruling. Test both keyed and unkeyed cases.

### B5 — Resume and alert conditions need both sides of the lock

**Claim.** The new sweep resumes only an answered wait and cannot lose a newly missing tool.

**Verdict — REFUTED as a complete contract.**

**Finding.** D15 gives the intended condition but leaves the two sweep predicates and the edge between answer and sweep unspecified.

1. The owner allows the question while the tool is present.
2. The tool is withdrawn before the next sweep.
3. The job remains waiting on `ruling`, although all its questions are answered.
4. The old needs sweep handles ordinary need waits. Unless the new branch explicitly handles this state, the tool shortage can remain without the promised alert.

A private caller can also ask to enter a `ruling` wait without an open question. D15 prevents a resume when no question exists, leaving that job without an exit. Historical answers alone must not justify a newly invented wait.

**Evidence.** S116, 120–121. [needs_sweep, lines 22–54](db/functions/needs_sweep.sql#L22). B852, B859 and B860.

**Correction required.** State the candidate condition and the repeated post-lock condition. Enter a ruling wait only for an outstanding question belonging to that job. Require all applicable questions to be answered and allowed. Handle a need discovered after allowance with one deduplicated alert and a retriable resume. Preserve the separation of `choice`, `approval` and `release`.

### B6 — The run named by the completion guard needs to be the actual ending run

**Claim.** A row in `screenings` for the supplied run is sufficient proof of completed screening.

**Verdict — REFUTED as stated.**

**Finding.** S108 says that the named run must have a row. The standing law verifies the opening run when entering `working`. When leaving, it verifies that the part has no open run. It does not independently establish that an arbitrary supplied run is the latest run of the same part with the right outcome.

The ordinary `fn_run_over` path supplies the right run. An internal caller passing an old run with a report must still fail.

**Evidence.** [part_transition, lines 59–72](db/functions/part_transition.sql#L59), [fn_run_over, lines 62–95](db/functions/fn_run_over.sql#L62). S154 already asks for another run's report to fail.

**Correction required.** State the exact predicate over the same job, part, actual ending run, screening kind and report. Include an earlier run of the **same** part that reported and broke. A report on a different job is a separate case.

### B7 — Several §5 assertions cannot establish what they claim

**Claim.** The cases give the test writer an unambiguous red and green result.

**Verdict — REFUTED.**

**Finding.**

- S151 demands that no row in any table hold the matched phrase. The ruling term itself necessarily holds it. A signed deal may already hold it.
- S158 expects `cancelled`, “the open run over”. The proposed answer door invokes no operation that ends an open run.
- S158 asks for a resume after his refusal. Once cancelled, the status pair is already illegal. That case alone cannot prove the unresolved-ruling guard.
- S154's “another run's report” is insufficient if tested only against a different part. The last-run defect requires a previous run of the same part.
- S160's textual test that the matching call precedes the first insert passes a call hidden behind an always-false branch or one made only on one road.

**Evidence.** S143–160, [job_transition, lines 39–47](db/functions/job_transition.sql#L39), [fn_run_over, lines 54–69](db/functions/fn_run_over.sql#L54).

**Correction required.** Separate permitted original storage from forbidden propagation. Test cancellation immediately and run cleanup after the responsible sweep. Plant independent controls that bypass the screen on each birth road, omit a dependency and suppress a real refusal record. Include the committed second-session observation of B852.

### B8 — The matching result and replay representation are underspecified

**Claim.** Independent implementations produce the same result and evidence.

**Verdict — REFUTED.**

**Finding.** D3, D5–6 and D8 leave the following observable choices open.

- NULL arrays versus zero-length arrays, NULL members and nonstandard array bounds.
- The initial version when no prior key exists and the base after withdrawal.
- A second withdrawal with no intervening reactivation.
- The return for `fn_screen_form(NULL)`.
- Leading and trailing separator runs and normalized forms with no letters or digits.
- Ordering by key under the database collation versus byte order.
- Whether `terms` selects the lowest term of the **winning effect** or the lowest of every effect that matched.
- Empty `rulings` and `terms` results, and `ruling_at` with no historical rows.
- The exact bytes hashed by “the JSON list”, including the serialization and UTF-8 conversion.

For example, term 1 asks and term 2 refuses. Recording term 1 against a refusal supplies the wrong evidence.

**Evidence.** S46–49, 55–64, 89–96. Piece 24 D7 already distinguishes the text produced by `json_build_object` from the different representation produced by `jsonb`.

**Correction required.** Publish one exact return and replay contract. Require null-safe shape checks and a deterministic sort. Select the lowest matching term number of the winning effect in each winning ruling. Specify one canonical byte representation and include hand-calculated expected examples.

### B9 — The handoffs for installation, the story and future answers are incomplete

**Claim.** §7 names everything later pieces need to preserve the mechanism.

**Verdict — REFUTED.**

**Finding.** S183 assigns entry of the real lists to the owner's sign-in. P1454–1457 and C105, 284 describe a versioned installation seed for policy. This needs one reconciled installation method so no future seed becomes a second authority.

Piece 31 is missing from §7 despite the story depending on the new first run and its result. Pieces 26 and 27 are told to reuse a desk JSON body shaped only for a screening answer. It has no discriminator for a choice or release, no subject identifier and no version identifier.

**Evidence.** S117–119, 173–186, B570–585, B608–612, P1454–1457, C103–105.

**Correction required.** Keep the stage-1 chain empty of real rulings. Name the later installation adaptation and retained evidence of his authorisation. Give 31 the mandatory screening steps and no-bypass assertions. Define a typed representation for future desk answers or reserve the extension explicitly. Keep the actual choice, release and assessment as distinct records.

---

## 2.4 Claims that survived attempted refutation

These are positive conclusions. They require no additional mechanism beyond the stated corrections.

| Claim | Verdict | Evidence and consequence |
|---|---|---|
| A signed-in stranger cannot rule merely by being signed in | STANDS AFTER ATTEMPTED REFUTATION | `fn_is_ceo()` is an explicit existence check. `fn_actor()` binds the sign-in through the existing platform session rules. Both proposed owner doors invoke the check first |
| A service cannot become the owner by setting a JWT claim | STANDS AFTER ATTEMPTED REFUTATION | `fn_actor.sql:23–44` distinguishes the platform's sessions from service logins through `session_user` |
| The ruling version chain can prevent a branch or missing predecessor | STANDS AFTER ATTEMPTED REFUTATION | The proposed `(key,version)` unique and `(key,before)` reference work with a nonnegative base and `version=base+1`. The first empty predecessor is intentional |
| A withdrawal must suppress the previous version | STANDS AFTER ATTEMPTED REFUTATION | D1 chooses the last version before testing withdrawal. This agrees with piece 23 D6 |
| An absent applicable ruling set blocks a new birth | STANDS AFTER ATTEMPTED REFUTATION | D4 and D7 distinguish `none` from `passed`. That distinction should remain |
| All three current birth roads can share one matching call | STANDS AFTER ATTEMPTED REFUTATION | `job_open.sql:195–237` has resolved the sold or supplied terms before the first insert |
| The owner's own client order can be distinguished from the company's own work | STANDS AFTER ATTEMPTED REFUTATION | The resolved client or deal supplies the distinction. `came_through='ceo'` alone must never supply `own` |
| A normal worker cannot write the new desk kind through the current public writer | STANDS AFTER ATTEMPTED REFUTATION | `desk_write.sql:21–30` has a closed permitted-kind list |
| A check cannot propose a durable memory through the standing door | STANDS AFTER ATTEMPTED REFUTATION | `memory_propose.sql:74–80` requires ownership and a non-check part |
| Mandatory dependencies protect both stages of the current claim | STANDS AFTER ATTEMPTED REFUTATION | `run_claim.sql:48–55,97–104` asks both times. This holds when the automatic edges exist |
| A screen cannot finish after a failed `done` operation without leaving the run open | STANDS AFTER ATTEMPTED REFUTATION | `fn_run_over` closes the run and moves the part in the same transaction. The new exception rolls both operations back |
| A separate owner answer need not itself create a ruling | STANDS AFTER ATTEMPTED REFUTATION | D13 has a separate owner-only ruling writer |
| The existing 20,000-character floor can accommodate all protected headings | STANDS AFTER ATTEMPTED REFUTATION | The arithmetic in B2 holds |
| Matching the client's historical card at birth is unnecessary | STANDS AFTER ATTEMPTED REFUTATION | It is remembered context. The screen must judge the submitted subject, while 35 and 38 must still treat remembered material safely |

## 2.5 Decisions and named adaptations

| Decision | Assessment |
|---|---|
| D1–2. Versioned rulings and three effects | Keep the three effects. They express a useful distinction. Repair the immutable version boundary and clear semantics |
| D3. Serialise the owner's ruling writes on his principal | Sound, provided version validation follows the lock in a fresh statement |
| D4. Fail closed without applicable rulings | Keep |
| D5. Treat the two forms of `i` as one everywhere **[choice]** | Reject the unrestricted equivalence. A5 shows an uncorrectable collision |
| D6. Match against the ruling's own terms | Keep. Define interval behaviour and a single policy snapshot |
| D7. Birth on a code doubt **[choice]** | Reject as currently justified. A10 identifies the lost commission |
| D8. Evidence by term number | Keep. Protect the referenced version and winning effect |
| D9. A screening role different from the owner's **[choice]** | Keep. Require lane `seat` and a real screening agent |
| D9. Automatic dependencies, including late parts | Keep. Use a null-safe comparison because an `own` part's rule is NULL. Add the read restrictions |
| D10–11. Worker asks and never refuses **[named adaptation]** | Keep the removal of machine refusal authority. Bind the evidence to a version and preserve unresolved doubts |
| D12. Completion requires a report | Keep. Bind the ending run and cover unsuccessful outcomes |
| D13. The owner's answer is local and separately recorded | Keep. Correct question granularity and cancellation cases |
| D14. One protected desk kind, twenty-two protected notes | Keep the heading budget. Correct the body guarantee and future representation |
| D15. The needs sweep resumes answered waits | Keep. Repeat the full predicate after locking |
| D16. New event types | Keep the words. Replace the incompatible payload |
| D17. Stable refusal names | Keep. State precedence with existing errors, especially `part.not_waiting` and `part.circle` |
| D18. Lock order | Sound in its stated direction. Add the snapshot and pre-lock authority requirements |
| D19. Avoid dictionary stemming | Sound for a literal owner-defined vocabulary. There is no need to introduce a separate search service |
| D20. Critical review weight | Appropriate |

The worker adaptation deserves particular care. Preventing the worker from issuing a religious verdict is correct. A worker's suggestion must remain a suggestion. The contract cannot guarantee that something missed by the lists “comes to him once”, as S107 promises. It can be missed, raised repeatedly or raised against a different version.

## 2.6 PostgreSQL 17 — The matching operation

### Required order of evaluation

| Step | PostgreSQL consequence | Contract judgement |
|---|---|---|
| Argument validation | NULL, zero-length arrays, nonstandard bounds and NULL elements have different behaviours | Fix the exact accepted shapes |
| NFKC | Requires UTF-8. Compatibility composition can expand text and merge spellings | Appropriate only with documented consequences |
| Lowercase | `lower` uses the selected collation. It is not full Unicode case folding | Name the exact collation on the actual operation |
| Special substitution | Mapping `ı` to `i` destroys the original difference | A5 |
| Removed characters | NFKC runs first. Some marks compose, others remain and are then deleted | The current explanation is incorrect |
| Letter and digit recognition | POSIX classes depend on the chosen collation and its implementation | State exactly which classes define a word |
| Separators | Replacement must collapse runs, trim the core and add exactly one outside blank | Present wording admits multiple implementations |
| `word`, `start`, `anywhere` | Work on the same complete normalized representation | Sound after boundary definitions |
| `clear` | Destructive text replacement can change the remaining matches | A4 |
| Winning effect | `refuse` dominates `ask` across the applicable set | Sound. Select evidence from the winning effect |
| Empty result | No applicable ruling and an applicable ruling with no matches have different meanings | Preserve both explicitly |

The tests must cover Arabic letters and decimal digits, Cyrillic, Greek, CJK, a script with combining vowel signs, supplementary characters, compatibility forms and all four forms of `i`. A Latin-only successful result proves very little for this holding.

A phrase across punctuation or a sentence boundary is currently a match by design. An invented pair `ziv torva` will consequently match `ziv. Torva`. That needs to be visible in the false-refusal measurement. It may be semantically unrelated.

### Immutability

A pure text normalization function can be immutable when its operations and collation are fixed and supported by the server.

`fn_rulings_in_force` and `fn_screen` read tables. They must not be immutable. They need a consistent statement snapshot, with `STABLE` semantics for the read-only policy work. The outer writing doors must retain their ability to see fresh statements after lock waits.

### Length and time

The proposed 20 rulings with 100 terms give 2,000 phrases. An implementation scanning the complete 200,000-character text separately for each phrase may examine hundreds of millions of character positions. The accepted maximum is twenty times more terms per ruling. Repeated clear replacements can add copying and further scans.

The birth holds the message-source row or the owner's principal, and often the deal row, during this work. A slow matcher can therefore delay unrelated mail in the same mailbox or delay an owner's ruling write.

The contract must preserve these properties.

- Normalize each input once per assessment.
- Avoid repeatedly materialising a complete brief.
- Keep long text out of sorting and evidence aggregation.
- Exercise dense matches, dense clears, misses and long combining sequences.
- Measure both initial and repeated calls in one session, including lock-holding time.
- Never silently shorten the submitted text to meet a timing target.

**Verdict — UNVERIFIED** for the actual server's Unicode outputs, available catalogue entries, volatility flags and performance. Exact probes are given below.

## 2.7 Walk through time and locks

The following analysis assumes READ COMMITTED, a transaction per door, the existing `FOR NO KEY UPDATE` discipline, and the corrections to the event shape.

| Concurrent operations | First operation commits | First operation rolls back | Finding |
|---|---|---|---|
| Two ruling writes on the same base | The second reads the committed version and returns the identical retry or `ruling.moved_on` | The second can write the original base | Sound if the version read follows the lock |
| Owner's inside birth beside ruling write | Both take the CEO's principal. The later holder reads after the wait | The waiting transaction sees no rolled-back change | S127 should acknowledge the existing principal lock |
| Client birth beside ruling write | A single assessment snapshot sees the old set or the committed new set | The uncommitted ruling is excluded | Sound only if all policy reads share that snapshot |
| Birth waits on a deal while a ruling changes | The later screen statement sees the newly committed policy | It sees the prior policy | Correct intended §5 B case |
| Duplicate refused birth | The source lock serialises the attempts. A fresh lookup can return the original result | The next attempt writes its own result | Explicit refusal lookup and content identity required |
| Report beside another report | The later report reads the earlier one and returns the same result or refuses a conflict | The later report can become the first | Sound with job then run lock |
| Report beside an answer to its newly generated question | An answer attempted before the question commits cannot see it. After commit it can acquire the job and decide | No question exists | Treat early absence separately from a conflicting answer |
| Report beside an answer on an earlier question | The holder of the job determines which answer is visible | The other action uses the prior state | Version and question identity still required |
| Two contradictory answers | One wins. The second must see `screen.decided` even if the first cancelled the job | The other answer can proceed | D13's replay-before-ended ordering is correct |
| Needs sweep beside allowance | A locked candidate is skipped. A later sweep can resume it | The unresolved question continues to hold the job | Repeat both eligibility predicates after the lock |
| Tool disappears after allowance | No claim may proceed without the tool | The subsequent reading sees the existing grant | B5 requires a visible, retriable wait |
| Successful run end beside owner refusal | End first can finish the screen while the job remains waiting. Refusal then cancels it | Refusal or end is retried against the durable state | No other claim may begin in the interval |
| Owner refusal beside run end | The later end records `job_ended`. The part remains in its historical status | The worker can finish normally if the answer did not commit | S158 currently expects immediate closure incorrectly |
| Engine sweep beside report | Sweep first makes a later report stale. Report first holds the job or run and the sweep skips it | The surviving side acts on the last committed state | Require lost, withdrawn, outage and cap cases |
| Policy replacement beside `rulings_read` and `screen_report` | The two calls can see different versions | No replacement should be observed | A6 |

### Deadlock assessment

**Claim.** The proposed ordering introduces no unavoidable lock cycle with the standing doors.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION**, subject to the missing lock details below.

The established paths are:

- Birth takes source or CEO principal, then deal, then its newly created job.
- Run end takes job, run, then affected parts in ID order.
- Engine sweep takes engine, job, run and affected parts, with `SKIP LOCKED` and `NOWAIT` at the standing points.
- The desk takes job then run.
- Renewal and the first attempt or tool-call operations take only the run before their own records.
- Memory decision takes proposal then company or client.

Ordinary foreign-key checks use compatible key-share locks against the existing no-key-update locks. A new stronger row lock can change this conclusion.

Two implementation errors would introduce genuine cycles.

1. `rulings_read` takes the run through `fn_run_may_act`, then tries to take the job. A concurrent `run_end` already holds the job and waits for that run.
2. A report takes the job and subsequently tries to acquire an engine lock while another operation holds the engine and waits for the job.

D18 must explicitly prohibit both orders. It must also state the pre-lock opener check for `rulings_read`, which is currently specified only for reporting.

No live deadlock or timing result is claimed.

## 2.8 Whole or nothing — Statement and constraint walk

| Operation | Necessary condition under the standing database |
|---|---|
| Create `rulings` | Non-null actor and finite time. `(key,version)` must be a non-deferrable unique target. A generated predecessor can be empty only at base zero |
| Write a ruling | Authenticate and capture the deciding principal in one reading. Serialise on that principal, then reread the highest version. Never use an update half of an upsert against `fn_keep` |
| Write ruling terms | Parent first, contiguous positive numbers, defined phrase/match/effect and unique raw and normalized identity. Seal after the creating transaction |
| Write `ruling.written` | `fn_event` only, shared topic, flat payload. A human-chosen key must be safe for that channel |
| Read policy | Rank versions before filtering withdrawn or out-of-scope rows. Filtering first can restore an older version |
| Refused birth | Persist the screening and term references before the event. No job-dependent foreign key may be required on this branch. Leave no extraneous principal or desk entry |
| Passed birth | Check before the first insert. Insert the job before any screening row with an immediate job reference. Insert birth, evidence, entries and parts in one transaction |
| Code doubt | The present proposal can write a waiting job only after creating that job and routing it. A10 requires a different pre-birth shape for the corrected design |
| Existing-job scope | Preserve the three keys `(company_id,job_id)`, `(job_id,own)`, `(job_id,client_id)`, with generated `own`. The second one prevents the nullable-client key from silently bypassing scope |
| Part report | The target `runs(job_id,part_id,id)` already exists through `0018:7`. All three members must be present for a part assessment |
| Evidence | A bare ruling ID key remains necessary even when the optional term reference is empty. The writer must prove the term belongs to the applicable ruling and actual winning effect |
| Answer | The composite reference to `(id,answer)` works only with a non-null discriminator fixed to `asked`. The deciding principal and finite clock must be explicit |
| Desk answer | One initial line, later entries replace the current one. No run, no part, no closure, no other kind, no count against forty. Use `fn_desk_write` |
| Waiting move | Write `screen.asked` with one alert. Call `job_transition` for `job.waiting`. Do not manually update status or duplicate the alert |
| Successful screening end | Close the run and check its matching report in the same transaction before the transition commits. The existing propagation may ready its descendants while the job remains waiting |
| Refusal after birth | Record the answer and event, then call `job_transition` to `cancelled`. The remaining run is closed through its authorised end or sweep |
| Resume | Check the outstanding subject and every applicable answer before missing tools. Repeat through the normal law. Preserve the existing wake |
| Upgrade to `0021` | Deal with pre-existing, open, unscreened jobs and already-running parts. A literal `where the job has one` leaves them uncovered |
| Guards and grants | `set local role os_owner`, `ON DELETE RESTRICT` where required, statement-level keepers enabled always, no runtime table grants, no public helper execution |
| Chain proof | Move the real and fixture catalogues, expected texts, earlier-root files, auditor lists and keepers, privileges, public API assertions and inventory. The new identity sequence must also be counted |

### Additional upgrade finding — B10 classification clarification

The upgrade issue in the table belongs with **A8's unscreened path**, not a separate finding in the totals.

A valid `0020` job can already be `routed` with a ready work part and no screen. The proposed `0021` file does not describe any upgrade refusal or conversion. `run_claim` remains unchanged and can take that part after upgrade.

C112–115 explicitly requires a file to look and refuse when existing rows would make its guarantee untrue. The thin correction is an atomic upgrade precondition over incompatible active rows, plus a case over a populated `0020` root. There is no need to invent historical religious decisions for existing rows.

## 2.9 The words that matched — Complete disclosure inventory

| Possible route | Present protection | Required treatment |
|---|---|---|
| `ruling_terms.phrase` | Intended private store | Keep private. No general table access or catalogue comments with examples |
| `rulings.key` | Slug syntax | Syntax does not establish safety. Use an opaque public identifier |
| `rulings.covers` | Owner wording and secret check | Separate exact private wording from anything safe to display |
| `screening_rulings` | Term number | Good once immutable and correctly bound |
| `screenings.source_key` | Message identity | Private raw identity, safe label or opaque reference on display |
| `screenings.about` | One-line worker statement and secret check | Untrusted content. It can quote the submitted words |
| `screening_answers.words` | Owner wording | Keep its origin and exact question. Protect display and copies |
| Original deal and desk brief | Authentic source material | Preserve the original. Never assume a raw field is safe to show |
| Desk `answer` | JSON containing multiple origins | Preserve each field's origin. A worker's `about` remains worker content |
| `rulings_read` | Omits phrase rows | Keys and covers can independently disclose the same vocabulary |
| Event payloads | Standing flat-shape check | UUIDs, counts and flags. No free text or supplied list |
| Alerts | Event reference only | Remain content-free through the event |
| Broadcast `look` | `fn_look` sends `{}` | Correct. Test actual committed messages, including failed sends |
| Custom refusals | Stable codes and fixed wording | Check message, detail, hint and context independently |
| Native FK, unique and check errors | PostgreSQL can include key values or failing rows | Validate before writes. Exercise constraint failures and inspect the actual client-visible error |
| API, server and statement logs | No logging contract in S | Bind parameters. Inspect error logging and active-query exposure with invented canaries |
| Tests, snapshots, failure diffs and reports | Invented test names required | Restrict real vocabulary to the designated protected materials. Make test diagnostics safe |
| Erasure | S186 names three raw fields | Include propagated copies, especially the cumulative desk answer |
| Owner display and conversation navigation | Deferred to 35 and the later `surface_show` work | Sanitise every endpoint and representation. Use identifiers as navigation targets |

A secret detector is useful here but has a different responsibility. It does not prove that protected vocabulary is absent.

C256 also requires permanent text checks and rejects invisible tag characters. [0019, lines 66–73](db/schema/0019-memory.sql#L66) contains that protection. The older desk headline check does not. Merely saying “in form as a headline” does not import the stronger memory rule.

## 2.10 What later pieces need

| Piece | Required handoff |
|---|---|
| 26 | Immutable artifact version, exact input identity and a typed owner choice distinct from screening |
| 27 | The shared matcher, immutable content identity, request, job, applicable policy snapshot, fresh assessment on changed content, and no inherited subject allowance |
| 28 | Durable authenticated source record, stable original digest, precise refusal or pending-screening identity, attachment handling and explicit repeated-message rules |
| 29 | The verified turn and order position, a binding to the answering run, and the same pending or refused subject behaviour |
| 30 | Exactly one independent first screen on lane `seat`, a real worker route, and the normal productive first parts |
| 31 | The screen, successful report, unresolved question, prohibited early claim and resumed progression in the locked story |
| 33 | Retry of causes belonging to the holding, missing-tool waits after allowance, exhausted screening, inactive screening seats and stranded work |
| 35 | Private refusal list, safe historical ruling description, safe question context, a separate indication of a standing need, one answer per API call |
| 38 | Complete answer, complete applicable ruling material and complete subject context. Explicit handling of `whole=false`, outside words and unrepresentable material |
| 39 | Run binding for both screening doors, only the screening capabilities while unresolved, recovery after a lost response, and no ordinary work before completion |
| 40 | A failed screening has no preceding maker to return work to. Name its recovery and the evidence expected of its result |
| 41 | Recheck the exact assessed artifact bytes and applicable policy before dispatch. Preserve the existing unknown-outcome protections |
| Stage 2 | Warn once, record the exact subject and ruling, consume the exception once, and leave the ruling intact |

The five proposed tables are reasonable for the thin stage. I would avoid adding a separate policy engine, a second matcher or a new general-purpose workflow. I would also avoid copying an unlimited history of all owner decisions into every succeeding desk body when a protected current entry plus explicit retrieval can satisfy the requirement.

## 2.11 Cases missing from §5

The following are the behaviour cases that should be added or made precise before the test writer starts.

| Group | Missing or insufficient case |
|---|---|
| R | Unknown sign-in, anonymous client, forged service claim, null actor, two different answers on the same base in both commit orders |
| R | NULL list member, empty array, non-one lower bound, multidimensional array, blank coverage, terminal version arithmetic, repeated withdrawal |
| R | A further term added to a committed version. A term added to a withdrawal. A changed historical assessment |
| F | Internal invisible character immediately before a combining mark, variation selector, non-ASCII digits, combining vowel signs and compatibility expansion |
| F | Two distinct permitted spellings that the proposed mapping makes identical |
| S | Short interior clear, broad prefix clear, overlapping independent refusal, adjacent clears and adjacent matching terms |
| S | Lowest-numbered matching term asks while a higher-numbered one refuses |
| S | One committed policy snapshot while another session replaces or withdraws a ruling |
| B | Actual refusal event with zero, one and several ruling references, including maximum-length keys |
| B | A committed refusal read from a second session. A rolled-back first refusal followed by a retry |
| B | Same source key with changed original contents, same visible texts with different field identities, two sources with the same local number |
| B | Code doubt, owner refusal, corrected lawful message on the same signed deal |
| B | Existing `0020` routed, working and waiting jobs during the upgrade |
| P | `machine` and `studio` screening templates, absent active agent, type containing only a screening part |
| P | An `own` part with a NULL rule, an explicitly repeated dependency, a late part, and a before-edge naming the ready or completed screen |
| P | Screen returned to waiting after earlier completion. Recheck all dependent statuses |
| P | Read another part's specification through `all`, direct opening and an input while screening is unresolved |
| W | `rulings_read` with an ended, foreign, inactive or earlier-life run. Pre-lock refusal while another session holds the job |
| W | Report after its list was replaced, withdrawn, reduced to no applicable rows or changed in scope |
| W | Report without receipt of applicable context. A conditional matter without its required evidence |
| W | `failed`, last `broken`, last `lost`, `outage`, `withdrawn`, successful end without a report, and a report from an earlier run of the same part |
| A | Two different questions about the same ruling version and the same unkeyed doubt raised repeatedly |
| A | Allowance before and after the screening run ends. Denial before and after it ends. Each first writer rolled back |
| A | Tool withdrawn between allowance and sweep, restored after the sweep, and no duplicate alert |
| A | A real pending question with no answer versus a cancelled job versus a wait that has no question |
| A | Complete answer recovery at 20,000 with forty long decisions, twenty-two long notes and two long owner answers |
| T | Each nullable foreign-key member empty in isolation. Every check evaluated for unknown. Every keeper enabled always |
| L | An omitted matching call on one branch, an unused matching result, an unguarded screening insert and an altered status writer |
| M | Upgrade on valid populated rows, refusal over incompatible active rows, the changed API privileges and all changed desk checks |

A useful case must fail on an implementation that makes the particular mistake. Counting a call or finding a function name in a file cannot independently establish that its answer controls the birth.

## 2.12 Consistency with the preceding contracts

| Source | Standing wording | Piece 25 wording or effect | Judgement |
|---|---|---|---|
| PLAN D, P321–323 | “before anything is born” | S66, “before anything is written” | Consistent for the matching call |
| PLAN H, P554–555 | “a ruling in force that the subject matches word for word, or raise the doubt” | S107, “A worker never refuses” | Sound authority direction. Version and uncertainty binding needed |
| PLAN H, P559–560 | “a new subject is screened anew” | S177 leaves coverage of delivery open | Resolve under A11 |
| BUILD, B907 | “a hit or a doubt is kept without a job” | S70, “the job is born whole” | Direct conflict, A10 |
| Chain, C112–115 | A file that standing rows would make untrue “locks the table, looks and refuses itself” | S102, “where the job has one” | Upgrade omission under A8 |
| Chain, C229–238 | “A worker's act asks `os.fn_run_may_act(run)` first” and one lock order | S103 names only the screening part's run | State the complete reader authority path |
| [Piece 18, lines 74–85](work/jobs/20261117-temel/stage-1/piece-18/SPEC.md#L74) | “one truth for an agent's status” | S101 requires a role, without requiring the lane and actual agent | A7 |
| [Piece 19, lines 155–163](work/jobs/20261117-temel/stage-1/piece-19/SPEC.md#L155) | “no object and no list inside” | S125, “`rulings`, the keys” | A1 |
| [Piece 20, lines 263–272](work/jobs/20261117-temel/stage-1/piece-20/SPEC.md#L263) | “A wait ends only by its record” | S120 requires all questions allowed | Good direction. B5 |
| [Piece 21, lines 241–265](work/jobs/20261117-temel/stage-1/piece-21/SPEC.md#L241) | “the one place a run ends” | S158 expects an open run immediately over after cancellation | B7 |
| [Piece 22, lines 265–285](work/jobs/20261117-temel/stage-1/piece-22/SPEC.md#L265) | “a sheltered row always” may be handed without its body | S119, “is always shown” | Headline stands. Body needs B2 |
| [Piece 23, lines 158–174](work/jobs/20261117-temel/stage-1/piece-23/SPEC.md#L158) | “its last version, unless that one withdraws” | S40 uses the same rule | Consistent |
| [Piece 24, lines 109–121](work/jobs/20261117-temel/stage-1/piece-24/SPEC.md#L109) | The same birth is read before a new commission is judged | S69 makes a refused message a fresh judgement after a ruling change | Compatible only with separate refusal identity and original-message protection |
| [Piece 24, lines 149–150](work/jobs/20261117-temel/stage-1/piece-24/SPEC.md#L149) | The client front reaches the master whole at the start | S119 withdraws that guarantee when an answer exists | Acceptable adaptation only with automatic retrieval |
| [Piece 24, line 261](work/jobs/20261117-temel/stage-1/piece-24/SPEC.md#L261) | No other part can be “read by a worker before it is done” | S102 relies on dependencies alone | A8 |

## 2.13 Inherited limitations — Class C

These are existing limitations, named for their consequences. They are not requests to reopen the preceding pieces.

| ID | Claim and verdict | Evidence and consequence | Correction owner |
|---|---|---|---|
| C1 | Two runners under one engine login can be distinguished by the database. **REFUTED** | Piece 21 D9 expressly says they share a principal. A run UUID is therefore insufficient proof of runner isolation | Pieces 32 and 39 |
| C2 | Cancellation immediately changes all parts and terminates the seat process. **REFUTED** | Piece 20 D10 and `fn_run_over` preserve a part's historical status after the job ends | Existing sweep, 34–35 and stage 2 cancellation |
| C3 | A ready part without an available agent or a permanently unavailable provider is automatically recovered by the standing claim. **REFUTED** | Piece 21 §7 names both the silent ready part and provider failure consuming attempts | Pieces 33 and 37 |

## 2.14 PostgreSQL measurements still required

**UNVERIFIED — no PostgreSQL server was available to this audit.** These statements are for the existing disposable bench. They have not been executed here.

### Catalogue and Unicode semantics

```sql
SELECT version(),
       current_setting('server_encoding'),
       current_setting('lc_ctype');

SELECT n.nspname, c.collname, c.collprovider,
       c.collisdeterministic, c.collversion
FROM pg_catalog.pg_collation c
JOIN pg_catalog.pg_namespace n ON n.oid = c.collnamespace
WHERE c.collname IN ('pg_c_utf8', 'C');

SELECT p.oid::pg_catalog.regprocedure,
       p.provolatile, p.proisstrict
FROM pg_catalog.pg_proc p
WHERE p.pronamespace = 'pg_catalog'::pg_catalog.regnamespace
  AND p.proname IN
      ('normalize', 'lower', 'regexp_replace', 'translate', 'btrim')
ORDER BY 1;
```

```sql
WITH samples(s) AS (
  VALUES ('I'), ('i'), ('İ'), ('ı'),
         ('Ş'), (U&'S\0327'), (U&'q\0301'),
         (U&'s\200B\0327'), ('Σ'), ('ς'),
         ('Ж'), ('漢'), ('ش'), ('क'),
         ('5'), ('٥'), ('۵'), ('５'),
         (U&'\FE0F'), (U&'\200B'), (U&'\+0E0001')
)
SELECT s,
       pg_catalog.normalize(s, 'NFKC') AS nfkc,
       pg_catalog.lower(
         pg_catalog.normalize(s, 'NFKC')
         COLLATE pg_catalog."pg_c_utf8"
       ) AS lowered,
       (s COLLATE pg_catalog."pg_c_utf8")
         ~ '^[[:alpha:]]$' AS alpha,
       (s COLLATE pg_catalog."pg_c_utf8")
         ~ '^[[:digit:]]$' AS digit,
       (s COLLATE pg_catalog."pg_c_utf8")
         ~ '^[[:alnum:]]$' AS alnum
FROM samples;
```

After the function exists, verify its actual registration and outputs.

```sql
SELECT p.oid::pg_catalog.regprocedure, p.provolatile,
       p.prosecdef, p.proconfig
FROM pg_catalog.pg_proc p
WHERE p.pronamespace = 'os'::pg_catalog.regnamespace
  AND p.proname IN
      ('fn_screen_form', 'fn_rulings_in_force', 'fn_screen');

SELECT s, os.fn_screen_form(s)
FROM (VALUES
  ('zırpu'), ('zirpu'),
  (U&'q\0301ur'), ('qur'),
  (U&'zos\200B\0327'), ('zoş'),
  (U&'zo\FE0Frblat'),
  ('  zorblat...  '),
  ('---'), ('')
) AS samples(s);
```

### Standing event constraint

This reproduces the relevant predicate without writing an event.

```sql
WITH examples(payload) AS (
  VALUES
    ('{"rulings":["ziv"]}'::jsonb),
    ('{"rulings":[]}'::jsonb),
    ('{"ruling_count":2,"allowed":true}'::jsonb)
)
SELECT payload,
       NOT pg_catalog.jsonb_path_exists(
         payload,
         'strict $.* ? (@.type() == "object" || @.type() == "array")'
       ) AS accepts_flat_shape
FROM examples;
```

The predicted first two results are false. The last is true.

### Matching time and repeated-session behaviour

Use the proposed artificial 20-by-100 list on the isolated bench. Measure misses, hits near the end, frequent clears, and non-Latin text separately.

```sql
EXPLAIN (ANALYZE, BUFFERS, TIMING ON, SUMMARY ON)
SELECT n, s.answer, s.ruling_at,
       pg_catalog.cardinality(s.rulings)
FROM (VALUES (1000), (20000), (200000)) AS sizes(n)
CROSS JOIN LATERAL os.fn_screen(
  ARRAY[pg_catalog.repeat('v', n) || ' zorblat'],
  true
) AS s;
```

```sql
PREPARE screen_bench(integer) AS
SELECT *
FROM os.fn_screen(
  ARRAY[pg_catalog.repeat('ziv ', $1 / 4)],
  true
);

EXECUTE screen_bench(1000);
EXECUTE screen_bench(20000);
EXECUTE screen_bench(200000);
EXECUTE screen_bench(200000);
EXECUTE screen_bench(200000);
EXECUTE screen_bench(200000);

EXPLAIN (ANALYZE, BUFFERS, SUMMARY ON)
EXECUTE screen_bench(200000);

DEALLOCATE screen_bench;
```

Measure again with the maximum supported term count, unusually long normalized forms and concurrent births on the same source. The result to record includes wall time while holding the source, deal or principal row.

### Logging exposure

Use only invented canaries on the disposable bench.

```sql
SHOW log_statement;
SHOW log_min_error_statement;
SHOW log_min_duration_statement;
SHOW log_parameter_max_length;
SHOW log_parameter_max_length_on_error;
SHOW log_error_verbosity;
SHOW track_activities;
```

A successful custom refusal with a clean message does not establish that the database log, API log or test failure output is clean. Inspect those paths separately after both successful and rejected artificial calls.

### Transaction ordering and committed evidence

Once the corrected functions exist, use real bench roles and fixture identifiers. The following are the critical calls for the barrier tests. The `psql` variables hold IDs of disposable fixtures.

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT id
FROM os.jobs
WHERE id = :'job_id'::uuid
FOR NO KEY UPDATE;
```

While that job is held, the engine session calls:

```sql
SELECT * FROM os.needs_sweep();

SELECT os.screen_report(
  :'screen_run'::uuid,
  'doubt',
  'ziv',
  'Verify the submitted condition'
);
```

Exercise the report and sweep independently, releasing the first lock with `COMMIT` and then with `ROLLBACK` on a fresh fixture. The owner decision must use the existing authenticated API route.

For the other competing engine calls:

```sql
SELECT os.run_end(:'screen_run'::uuid, 'done');

SELECT os.run_end(:'screen_run'::uuid, 'failed');

SELECT os.run_end(:'screen_run'::uuid, 'broken');

SELECT * FROM os.engine_sweep(:'engine_life'::bigint);
```

Use separate runs for incompatible outcomes. In the independent observing session:

```sql
SELECT j.status, j.waits_on, p.status, p.attempts,
       r.ended_at, r.outcome
FROM os.jobs j
JOIN os.parts p ON p.job_id = j.id
LEFT JOIN os.runs r ON r.part_id = p.id
WHERE j.id = :'job_id'::uuid
ORDER BY p.id, r.number;

SELECT s.id, s.what, s.answer, s.ruling_at,
       count(sr.ruling_id) AS evidence_count
FROM os.screenings s
LEFT JOIN os.screening_rulings sr
  ON sr.screening_id = s.id
WHERE s.id = :'screening_id'::uuid
GROUP BY s.id;

SELECT e.type, e.payload, a.id IS NOT NULL AS alerted
FROM os.events e
LEFT JOIN os.alerts a ON a.event_id = e.id
WHERE e.payload ->> 'screening' = :'screening_id'
ORDER BY e.id;
```

The critical proof is the state visible after the other transaction has ended. A row observed only inside the writing transaction proves no durability.

# Part 3 — What the brief still needs

The contract does not yet deliver the following guarantees.

1. A refusal, question and answer that can actually commit under the standing event constraint.
2. A ruling whose complete term set cannot change after publication.
3. A mandatory, null-safe chain of question, evidence, actor and decision.
4. Matching semantics that cannot erase an independent hit or silently merge a distinction the list needs.
5. A worker report bound to the policy it actually received.
6. A screening run that necessarily has an independent active agent.
7. Protection of other parts against premature reading as well as premature claims.
8. A visible recovery path for an unsuccessful screening and every waiting state.
9. A doubt that preserves the customer's commission and an exact identity for refused or corrected messages.
10. Safe treatment of changed inbound content, outward versions and content without an adequate textual representation.
11. Complete delivery of the owner's answer within the desk budget and safe handling of every copy of protected material.
12. Cases that independently falsify each of those guarantees.

## The three things I would change first

**1. Make the records trustworthy.** Fix the event payload, mandatory answer keys, version sealing and subject identity. These determine whether there is reliable evidence to inspect after anything goes wrong.

**2. Close the paths around screening.** Require the independent seat, bind its report to the exact policy it read, prevent premature desk access, and define the handling of failed runs and pre-birth doubts.

**3. Specify the matching operation precisely.** Replace destructive clearing with deterministic interval rules, settle Unicode distinctions and give the test writer exact expected results for overlaps, equivalent spellings and policy changes.

The shared matcher, ordinary job dependencies, existing run protocol, existing desk and separate owner decision door can all remain. The corrections fit the thin stage. They do not require another workflow system or any decision about which subjects the owner forbids.

**Final disposition — Contract blocked before tests.** The source-level contradictions are sufficient for that conclusion. PostgreSQL measurements, implementation behaviour and the actual live-screen accuracy remain unverified.