# Piece 26 — Blind contract audit

**Verdict — BLOCKED BEFORE TEST WRITING**

The contract has a sound starting structure, particularly its immutable artifact records, job-scoped identifiers, separate decision records and use of the existing job lock. It does not yet establish that the work which proceeds is the work that was chosen, checked and approved.

I found **13 blocking findings (A), 12 corrections required now (B), and two older issues (C)**.

The most consequential failure is that a client can refuse a sample, the job can resume, and the parts that were supposed to wait for approval can start.

I would correct the contract before giving it to either test writer.

## Scope and evidence

The audited document is [piece-26/blind/SPEC.md](work/jobs/20261117-temel/stage-1/piece-26/blind/SPEC.md).

Its measured SHA-256 was `e7d8f826361751e5709fc1eb45fd10f09ab32c2351e2a5430b08c7c3b7056edb`, unchanged across the readings.

I used the following references.

| Reference | Location |
|---|---|
| P | [PLAN.md](work/jobs/20261117-temel/PLAN.md) |
| B | [BUILD.md](work/jobs/20261117-temel/stage-1/BUILD.md) |
| S | The blind contract above |
| Chain | [the-chain.md](foundation/contracts/the-chain.md) |
| P18–P25 | The corresponding standing `piece-N/SPEC.md` under `stage-1/` |
| Q4 | [M2b/B/RECEIPT.md, lines 142–157](work/jobs/20261117-temel/stage-1/M2b/B/RECEIPT.md#L142) |
| Wall | [piece-32/SPEC.md](work/jobs/20261117-temel/stage-1/piece-32/SPEC.md) |
| SQL | [db/schema](db/schema/) and [db/functions](db/functions/) |

The graph was three commits behind HEAD at the initial check. I used the actual source for the findings. A separate read-only reasoning hand mapped existing SQL lock paths without seeing the contract.

`find db/functions -maxdepth 1 -name '*.sql' | wc -l` returned `51`. `node --version` returned `v22.23.3`. A source inventory confirmed decisions 1–18 and identified all fourteen BUILD §11 rows containing a reference to 26.

**Verification boundary:** This is a contract audit. There is no implementation of piece 26 to execute and no database was used. I distinguish consequences of the written rules from predictions requiring execution. The latter are marked **UNVERIFIED** with the corresponding probes below.

Nothing was written to the repository. I did not consult the non-blind contract, another auditor's findings, earlier builds, session histories or handover records.

---

# PART 1 — Before opening the contract

These were the thirty-eight failure cases recorded before reading the blind document.

### Version identity and ancestry

1. Two writers both win from the same base.
2. A stale writer silently rebases after waiting for a lock.
3. A broken run displaces a good version.
4. An output remains usable after its part has been taken back.
5. Taking work back resurrects an obsolete approval.
6. A failed first write reserves a name forever.
7. A retry with different bytes returns success for the old request.
8. Equal bytes give two jobs the same authority.
9. A merge claims the chosen design while using a different one.
10. A check of an earlier version qualifies its replacement.

### Who may answer

11. A service supplies the CEO's identifier.
12. A second account answers under an obsolete sign-in.
13. A maker changes seats and checks their own work.
14. A contact for another client answers.
15. An expired authority counts at receipt.
16. A verified mailbox is mistaken for a verified sender.
17. An answer for another deal counts.
18. A replay, unrelated affirmative message or earlier revision answers a new question.

### Waiting, execution and the desk

19. Two questions overwrite one wait.
20. An old resume ends a later wait of the same kind.
21. An active run must answer a question it cannot finish.
22. A restored tool never wakes an answered job.
23. A sweep resumes without the answer after a concurrent change.
24. A ready part bypasses its approval dependency.
25. A release bypasses a required choice or sample approval.
26. A job and a run are locked in opposite orders.
27. A nullable composite key drops the client or version check.
28. A null expression passes a `CHECK`.
29. A desk slice hides staleness or counts a withheld input.
30. A headline, older entry or answer exposes unread client text.

### Files and the store

31. A name escapes through a symbolic link in an ancestor directory.
32. A regular file is exchanged between inspection and opening.
33. A hard link imports another tenant's bytes.
34. A FIFO, device or growing file stalls the worker.
35. A second publisher replaces an existing hash.
36. A short write or crash leaves a committed row without durable bytes.
37. Extraction overwrites a file outside the destination.
38. The sender verifies one file and subsequently opens another.

---

# PART 2 — Audit

## 2.1 Does the contract build what was asked?

### BUILD §6, piece 26 — every obligation

| Required by B592–598 | Where S answers | Assessment |
|---|---|---|
| Artifacts are versioned | D1–4 | Partial. The records exist. A name can become unusable. A1. |
| Versions are immutable | D1–2, D18 | Partial. Database immutability is well directed. Filesystem publication and durability need A11–A13. |
| Files under their hash | D2, D18 | Partial. One manifest can describe an impossible filesystem. A11. |
| Outside every seat's working folder | D18, §7 → 32, 39 | Appropriate division. Directory identity and overlap need explicit enforcement. A12. |
| Output moved in at the part's end | D4, §7 → 39 | Correct intended ordering. Collection failure and retry need B10. |
| Only the current attempt may hand in | D4 | Stands for a new act if the lock and run checks follow the desk. A replay must remain distinguishable from a new act. |
| His verdict on a version | D13 | Partial. Missing explicit keys and unsafe delayed retries. A8, A10. |
| His choice among versions | D8–12 | Partial. Exact offered version is identified. The relationship between the choice and the subsequent work is missing. A3. |
| Choice through his own sign-in | D12 | Stands under the existing identity model. |
| A check names its version | D6–7 | Partial. Check validity and tool evidence are incomplete. A5–A7. |
| A choice names its version | D12 | Stands for the chosen row. The offer itself needs protection. B3. |
| A release names its version | Adaptation (a), §7 → 27 | Correct deferral, subject to A3 and B11. |
| A client's approval names its version | D14 | Partial. The question and offer are linked. The job and delivery are insufficiently bound. A3, A4, A10. |
| A new version makes the old check stale | D3 | Stands for a different artifact number. A5 governs evidence that should never have qualified. |
| Three designs, pick, merge, delivery, four traceable rows | §5 S | Contradictory case and insufficient ancestry proof. A3, B11. |
| A file changed after registration | D18, §5 F | Partial. Stored corruption is covered. Mutation of the original working file after registration needs its own case. |
| Signed-in stranger refused | §5 H | Stands. |
| Checked version subsequently changed | §5 C, S | Partial. Replacement is covered, revocation of the checker's work is missing. |
| A part waiting on sample approval | D9–11, §5 A | **Refuted.** The job stops temporarily. The dependent part has no positive approval condition. A2. |

### PLAN §2 D — artifacts and his verdict

| PLAN wording | Contract wording or mechanism | Assessment |
|---|---|---|
| P333, “what a job produces, versioned” | D1, one row per version | Stands in structure. |
| P333–334, “its bytes are kept under their hash … and never rewritten” | D18, “an act that never overwrites” | Incomplete publication protocol. A13. |
| P334, “a file changed in a working folder after an approval is another version” | D2 manifest and D4 registration | Correct identity principle. Add the actual original-file mutation case. |
| P335, “sender delivers the bytes of the released hash, verified at sending” | D18, §7 → 41 | Correct owner. The store interface lacks explicit verification of the released manifest hash. A12. |
| P335–336, check names its version | `artifact_checks` | Structurally correct subject, incomplete effective check. |
| P335–336, CEO choice names its version | `choices` → `ask_versions` | Structurally correct subject. |
| P335–336, approval names its version | `approvals` → `ask_versions` | Needs the complete scope keys and delivery binding. |
| P335–336, delivery names its version | `artifacts_exact_key`, 27 and 41 | Appropriate deferral. |
| P336, “a changed version is checked again” | D3 and §7 → 40 | Incomplete until the check and its tool evidence have precise validity rules. |
| P336–337, “four traceable rows” | §5 S | Four rows in the intended story, five as the case is currently worded. |
| P338, verdict on an artifact version | D13 | Add the actual composite FK. |
| P338, “his words verbatim” | D13 | Correct intention. Define rejection of unsupported text without truncating or rewriting accepted words. |
| P338, “the date” | `given_at`, D1's general time rule | Stands. |
| P338–339, “a level only his word sets” | D13, explicit nullable level | Stands except for delayed replay. |
| P339, “A version he has not looked at carries none” | D13 | No automatic verdict. Appropriate. His own act is the evidence available to this piece. |

### PLAN N.9 — every delivery rule

| PLAN obligation | Contract disposition | Assessment |
|---|---|---|
| Enforce his rule at the outward door | §7 → 27 | Correct. |
| Exact artifact version | D1 exact key | Necessary and correct. Insufficient for the preceding choice and approval. |
| Every client delivery, including the sample | D9, §7 → 27, 41 | Missing explicit first-sample sequence. A3–A4. |
| Every revision | D3, D14, §7 → 27 | New version starts separately. D11 can still rely on an older approval. |
| Until he lifts it for that job type | 27, standing rules in later stages | Correct stage boundary. No default lift belongs here. |
| Checks, choice and release are three records | D6, D12, adaptation (a) | Correct division. |
| A signed deal supplies none of them | D14 deal requirement | Correct in intent. Keep it as an eligibility condition only. |
| Approval of the built sample recorded on that version | D14 | Partial. A4. |
| Dependent parts wait for approval | D9–11 | Refuted. A2. |
| Account owner remains the client's one voice | D9 owner **or** matching rule | Insufficient outward handoff. B6. |
| Unchanged public product edition released once | No new public-edition mechanism | Correctly outside the thin site job. Preserve the exact version key for its later owner. |
| Recurring delivery is a delivery each time | D3 newest approval on a version | A version-level Boolean cannot establish approval of a particular occurrence. A3–A4. |
| Client approval accompanies the applicable version | D14 | The record exists. The consuming condition does not identify it. |
| A lift never removes site choice | D11 and §7 → 30 | The class requirement survives a lift in principle. A3 prevents an unrelated choice from satisfying it. |

P997–1006 is especially important here. The outward release is allowed to land at 27. The meaning of the choice and approval records that 27 will consume must be settled now.

### BUILD §11 — every row referring to 26

| BUILD line | Obligation | Result |
|---|---|---|
| 841 | Delivered row and release record tried before their permanent door | Adaptation (a) is reasonable. A temporary FK probe is needed. A lookup alone cannot prove the FK. B11. |
| 847 | External principal and populated-table proof | Correctly brought forward into 0020. |
| 849 | Four independent approval conditions | D14 and K intend them. Evidence and isolated error cases need A4 and B4. |
| 851 | Authority and client under `(id, relationship_id)` | Available in 0010:131. Must be explicit in 0022. A10. |
| 856 | External giver before 26 | Already carried by 24. |
| 875 | Fixed contact party and channel platform | Already carried by 0020:130–145. |
| 879 | Stale artifact and another client's artifact in the shared spec-input case | D16 and D are incomplete. B7. |
| 880 | External principal brought forward to the birth | Already carried by 24. |
| 882 | Resume by its record, class choice, part readiness, wait key, guard, exact wait event, versioned inputs | D10–11 cover only some of these. Adaptation (b) drops binding obligations. A2, A3, A9. |
| 893 | Current-run check after the job lock, with each door's ended-run case | D4–7, D9. The replay order contradicts itself. B1. |
| 910 | A finished part's result still comes from its last successful run | Existing rule can remain. The question part's result and retry lifecycle need B2. |
| 911 | Desk input XOR, uniqueness, old check, five signatures, authority and staleness | Structural portion sound. Missing callers, absence semantics and stale-without-successor case. A9, B7–B8. |
| 930 | Tool restored after an answer | D10 correctly assigns the sweep, subject to B5. |
| 945 | Screening conflict, distinct answer types, non-text content | Answer discriminator present, non-text correctly handed to 27. The old screening collision case needs replacement. B12. |

---

## 2.2 Blocking findings

### A1 · REFUTED — A failed version cannot reserve a name indefinitely

**Claim.** D3 says a version from a broken run or withdrawn part “counts for nothing”.

**Finding.** S50–63 gives the name reservation a different predicate from the effective-version predicate.

1. Part A hands in `home`, version 1, base 0.
2. Its run ends `broken`. Its part returns to `ready`.
3. A later run of A finishes successfully without handing in `home`. It may have produced another artifact.
4. No version of `home` is in force. Its correct base is 0.
5. Part B tries to register `home`.
6. D4 finds version 1 above base 0, belonging to another part which is now `done`.
7. B receives `artifact.name_taken`.

The same defect applies when a completed part is taken back and later finishes without replacing its former output.

**Evidence.** S50 requires the version's own successful latest run. S62 examines the current status of the part without requiring that the version came from that current run. `fn_run_over.sql:72–95` and `run_claim.sql:118–136` permit exactly this lifecycle.

An in-memory evaluation of the two written predicates returned `force: 0, blocks: [1]` after the retry ended successfully without `home`.

**Correction required.** Reserve a name only for another active, current run that has registered that name and whose pending output can still become effective. Completed effective versions are handled by the base comparison. Abandoned and superseded attempts must never acquire rights again through their part's later status.

Add the seven-step case above with both an initially broken run and a withdrawn successful run.

---

### A2 · REFUTED — A dependent part waits for the client's approval

**Claim.** S81, “here every part does, for nothing is claimed in a waiting job.”

**Finding.**

1. The sample is ready. A mandatory `client.approval` part asks its question.
2. The job moves to `waiting`.
3. The asking run ends `done`. D11 requires only that the latest run asked.
4. The law makes its immediate dependent ready.
5. The client answers **no**.
6. D10 treats the question as answered. S107 explicitly says the job goes on.
7. The sweep resumes the job.
8. The ready dependent is eligible for `run_claim`.

The remaining site can begin after refusal. The same defect exists for a merge following `choice_decide(..., NULL, ...)`.

There is a second road. A dependent already running when the question is asked can finish under the wait. S63 expressly permits it.

**Evidence.**

- P999–1000 requires that “the parts that depend on it wait for it”.
- CEO wishes §8 requires that “after the client's approval the rest follows”.
- `part_transition.sql:99–135` considers completed dependencies.
- `run_claim.sql:47–55, 94–104` considers the job status and completed dependencies.
- `fn_run_may_act.sql:30–47` refuses ended jobs, without refusing waiting ones.
- S85 asks whether the question was put.

**Correction required.** Give an affirmative decision an enforceable dependency meaning. A refusal must open the revision path while the dependent production remains ineligible.

The thinnest solution is to hold the mandatory gate part short of successful completion until its exact positive answer stands, with the appropriate retry or revision transition. Alternatively, put the positive predicate in the existing readiness and claim rules, including both claim readings.

An ordinary job-wide wait can remain as a scheduling simplification. It cannot replace this condition.

---

### A3 · REFUTED — The choice and approval belong to the work that proceeds

**Claim.** S85–87 delivers only after the choice and approval required by the job class.

**Finding.** The delivery rule selects the newest answer of a kind on the job. It never establishes what that answer authorises.

Three independent counterexamples follow.

**Wrong merge**

1. Designs 1, 2 and 3 are offered.
2. The CEO chooses 2.
3. The merge's spec names 3, which is independently in force.
4. D16 accepts it.
5. D11 finds a successful choice and permits its portion of the delivery condition.

**Wrong sample**

1. The client approves sample 4.
2. A later run produces sample 5.
3. No new approval question is asked.
4. The newest client answer remains yes.
5. D11 accepts the approval condition.

**Wrong question**

1. The mandatory home-page question receives `none`.
2. Another authorised owner run asks about two different artifacts.
3. The CEO picks one.
4. The newest choice now contains a version. The original mandatory question still has no pick.

The same issue arises with two mandatory parts of one rule, or a discretionary question after the mandatory one.

**Evidence.** S52–53, 78, 85–87, 116 and 182. P1193–1195 requires declared, versioned inputs. P1198–1204 requires visual work to be held beside what the client approved. B602 requires his release for the exact version.

**Correction required.**

- Identify the mandatory question by its actual class part and relevant execution, with a precise replacement rule.
- Enforce the selected input of the merge against that question's `picked` value.
- Bind subsequent work to the approved sample and revision it consumes.
- Give 27 and 41 the required choice and approval identities alongside the exact delivery artifact.
- Preserve the difference between authorising a sample as an input to further work and approving the particular deliverable being sent.

The merged artifact may rightly have a different hash from the picked design. Its recorded ancestry must show why it is the eligible successor. Arbitrary visual equivalence remains the independent checker's judgement.

---

### A4 · REFUTED — The client approves the actual delivery being asked about

**Claim.** D9, D14 and §7 together establish approval of the sent version.

**Finding.** There is an unclosed interval between sending and asking.

1. The authorised sample V1 is sent.
2. Its receipt exists.
3. Before `artifact_ask` is called, V2 becomes effective.
4. D9 refuses an approval question on V1 because it is no longer in force.
5. V2 cannot legitimately be offered as the delivered sample because it was never sent.

Even without V2, a prompt client can answer after receipt of V1 and before the holding registers its question. S106 rejects that genuine answer as `approval.before_asked`.

Conversely, an earlier delivery of the same unchanged version provides no identity for deciding whether a later answer is about the first delivery or a subsequent occurrence.

**Evidence.** S78–80, 99–107, 182–183. P997–1005. P472–476 requires a stable identity for the outward act. P20:253–254 correctly distinguishes the last job delivery from earlier outward acts.

**Correction required.** Establish the correlation identity before dispatch. Bind the approval question to the exact outward request, version and delivery occurrence. Make it answerable only when the required send evidence exists. Preserve genuine replies that arrive before the internal processing of the receipt.

Piece 27 should own the outward request and piece 41 its execution. Piece 26 must leave a usable contract for this association. A client approval question cannot depend exclusively on the current effective version at the later instant of asking.

---

### A5 · REFUTED — A check from a failed or superseded run cannot qualify work

**Claim.** D3's `checked` accurately describes the check status of the version.

**Finding.**

1. Check part C records `passed` for artifact 7.
2. C's run breaks before finishing.
3. The run is returned for another attempt.
4. No subsequent check row yet exists.
5. D3 returns `passed`.

A withdrawn check part has the same problem. Worse, a failed check can be cleared by a later passing check whose own run then breaks.

A second issue concerns completeness. When two checks are required and only one has reported, D3 returns `passed` if that one passed.

**Evidence.** S50–53 applies completion validity to artifacts. S52 gives no equivalent condition for `artifact_checks`. P22:245–249 and `desk_read.sql:148–156` already distinguish recorded results from results that stand.

**Correction required.** Define the validity of a check separately from its historical existence.

A qualifying pass must come from the appropriate check part's current successful work and name this exact artifact. Specify when a failed check stops holding the work and how a withdrawn check is displayed. Distinguish a reported pass from satisfaction of all required checks.

The reader, 27 and 40 must use the same definition.

---

### A6 · REFUTED — The maker cannot check their own work

**Claim.** D7's `check.own_work` closes every self-check route.

**Finding.** The rule uses “the run's agent”. The standing system permits a worker without an agent.

1. A machine or studio work part is claimed without `agent_id`.
2. Its effective actor is the engine service. It hands in an artifact.
3. A machine or studio check part is claimed without `agent_id`.
4. The same service calls `artifact_check`.
5. A comparison involving the two empty agent identifiers cannot establish equality.

There is also a type-of-identity ambiguity. `made_by` names a principal. `runs.agent_id` names an agent. They are different identifiers.

A maker of a design can also check an artifact with a different name whose declared inputs contain that maker's design. D7's same-name exclusion does not address this relationship.

**Evidence.** `fn_run_may_act.sql:30–39`, `run_claim.sql:99–112`, `0017-runs-and-the-claim.sql:45–61`. P18:79–85 separates agent and principal identity. P1198–1205 prohibits author approval.

**Correction required.**

- Compare the effective principal returned by `fn_run_may_act` with the maker's principal.
- Decide explicitly whether an agentless check is valid independent judgement. In the thin build, reserve independent judgement for an identified checker and record automated tool evidence separately.
- Apply the author restriction to the declared work being checked, including the relevant merged inputs.
- Require piece 40's claim selection to exclude an ineligible checker so that reassignment can progress.

Add the same agentless service, different principal/agent UUIDs, and merged-input cases.

---

### A7 · REFUTED — The tool's evidence can be attached without ambiguity

**Claim.** S71 and S187 leave a complete interface for the quality gate.

**Finding.** Piece 21 explicitly assigns the artifact-version column of `tool_calls` to 26. The blind contract makes no such change.

Today a run may invoke the same tool multiple times and check several artifacts. Its tool rows contain the run, tool, times and outcome. They cannot establish which bytes a successful invocation examined.

There is a second, circular dependency if “a part is not reported done without such a row” applies to a making part.

- The maker's artifact becomes effective only after `done`.
- `artifact_check` accepts effective artifacts only.
- Consequently a maker cannot require that independent check before its own `done`.

**Evidence.**

> P21:112 — “The artifact version a check names is a column 26 adds.”

> S71 — “That a part is not reported done without such a row, and the row of the tool that measured it, are 40's.”

`0017:144–168` and `call_start.sql:40–42` contain no artifact reference. P1233–1235 requires the tool door's row for that artifact version.

**Correction required.** Settle the evidence identity now. A tool invocation must be bound to the exact job, artifact version and measurement it performed, through a key that cannot be reassigned. A small association table is also acceptable if registered as the adaptation of piece 21's promised column.

Separate the maker's pre-completion deterministic checks on its registered output from the independent check part's judgement of finished output. Piece 40 can enforce both at their respective stages.

---

### A8 · REFUTED — A late retry cannot change his latest verdict

**Claim.** D13's equality with the newest verdict provides idempotence.

**Finding.**

1. The CEO submits `praised`, words A.
2. The reply is lost after commit.
3. He subsequently submits `refused`, words B.
4. The first request is retried.
5. Its words differ from the newest verdict.
6. D13 inserts another `praised`, words A.
7. The machine now presents praise as his latest judgement.

No stranger's credentials were needed. A transmission retry manufactured a later decision.

**Evidence.** S96–98. The existing desk writer uses a stable request identity, `fn_desk_write.sql:94–107`. P23:169–171 returns the original decision even after subsequent work.

**Correction required.** Give a verdict submission a stable request identity. Return its original number on an identical replay, reject changed arguments under the same identity, and use an expected predecessor where concurrent edits of his latest judgement must be detected.

A deliberate new verdict with the same words remains possible through a new request.

---

### A9 · REFUTED — The proposed desk signature change preserves existing job birth

**Claim.** S19, S118, S139 and S163 enumerate the functions affected by the new desk signatures.

**Finding.** The proposed migration removes the fourteen-argument `fn_desk_write` and introduces a fifteen-argument version. Two existing callers absent from the change list still use fourteen arguments.

| Existing caller | Calls |
|---|---|
| [job_open.sql:290–297](db/functions/job_open.sql#L290) | Brief, terms, client card |
| [fn_first_parts.sql:24–25](db/functions/fn_first_parts.sql#L24) | Every first part's spec |

A successful job birth reaches the first missing function call and fails. PostgreSQL can accept a PL/pgSQL function definition without resolving that embedded statement until execution.

The source inventory found exactly four existing callers.

```text
desk_write.sql
fn_first_parts.sql
job_open.sql
screen_decide.sql
```

**Correction required.** Include `job_open` and `fn_first_parts` in §1 and §4 and move their calls explicitly. The initial changed-function count becomes thirteen before any other audit correction.

Add a successful real birth after a clean installation and after an upgrade, each with a client card and first-part specs.

---

### A10 · REFUTED — The new decision records have all the required keys

**Claim.** S28 and D6–14 describe a schema in which all decision subjects and actors are bound.

**Finding.** Several necessary keys are absent or cannot be constructed using the columns as written.

The most serious problem is `approvals`.

1. Job A has an approval question offering artifact number 1.
2. Job B also has artifact number 1.
3. An approval row carries the question of A, `job_id` B, and artifact 1.
4. `(ask_id, artifact)` can hold.
5. Keys concerning B's client and deal can independently hold.
6. No stated `(ask_id, job_id)` key requires the jobs to agree.

The wording “as `os.job_births` has them” also asks for a deal key whose target is `(id, company_id, client_id, job_type_id)`. S99 has no `job_type_id`.

Furthermore, a birth's `(deal_id, turn)` is unique. Neither `deal_id` alone on births nor `(job_id, deal_id)` is presently a declared unique target.

**Evidence.** `0020-the-birth.sql:72–85, 166–222`; `0018-the-desk.sql:7`; S69, 75–76, 91, 96, 99.

**Correction required.**

Specify at least the following keys explicitly.

| Row | Required binding |
|---|---|
| `artifacts` | `(job_id,part_id,run_id)` → runs and `made_by` → principals |
| `artifact_checks` | `(job_id,artifact)` → artifacts, complete run triple and `checked_by` → principals |
| `asks` | Complete run triple and `asked_by` → principals |
| `choices` | `(ask_id,kind)`, `(ask_id,picked)`, `decided_by` → principals |
| `verdicts` | `(job_id,artifact)` → artifacts and `given_by` → principals |
| `approvals` | `(ask_id,kind)`, `(ask_id,job_id)`, `(ask_id,artifact)`, the job's company/client, exact birth deal, and complete source/use/authority/contact/principal bindings |

A direct `(job_id,deal_id)` FK to a newly declared unique pair on `job_births` is a thin way to bind the actual commission without duplicating `job_type_id`.

`approvals.client_id` can be required. With that requirement, the non-null `(job_id,client_id)` FK rejects a clientless job directly. If made nullable, the generated `own` protection of piece 20 is required as well.

The correction should enumerate column types, constraint names and the keys tested independently. The general sentence in S28 cannot supply missing target columns.

---

### A11 · REFUTED — Every accepted manifest represents a possible version

**Claim.** D2 defines a complete, canonical list of files.

**Finding.** Both of these paths satisfy the written grammar and can be listed once in byte order.

```text
x
x/y
```

The first requires `x` to be a regular file. The second requires it to be a directory.

The manifest is impossible to lay out on Linux. A consumer will fail after encountering a valid-looking version.

The issue is independent of whether the database correctly calculates SHA-256.

**Evidence.** S46–49 and S125–127. An in-memory Node evaluation accepted both paths against the stated grammar and confirmed their order. The manifest of two empty files has digest:

```text
2a3a39585826fc914d817f0f03df52e3a256d1dbfa1103fbe2d014d2873481f4
```

**Correction required.** Reject a path that is a complete file ancestor of any other path.

Check all its proper path-component prefixes. A comparison against just the immediately preceding sorted path is insufficient. The sorted list `x`, `x-y`, `x/y` defeats that shortcut.

Also fix the canonical spelling of zero bytes, the per-file hash alphabet and the exact size bounds. Apply the same parser rules on collection, SQL registration and layout.

---

### A12 · REFUTED — The store's reader and writer cannot escape their directories

**Claim.** S123–130 provides a complete filesystem boundary.

**Finding.** The contract protects the final input file more carefully than it protects the route to that file.

A static failure requires no live hostile writer.

1. A part leaves an output directory whose intermediate component is a symbolic link.
2. The runner receives a path beneath that component.
3. The final component is an ordinary directory or regular file.
4. A final-component `O_NOFOLLOW` does not prevent resolution through the earlier link.
5. Collection can reach bytes outside the part.

The same problem exists if:

- `objects/` or `incoming/` already resolves through a link.
- `into` is a link to an empty directory owned by the process.
- An object is itself a link whose target happens to contain the expected bytes.
- `into`, the input directory and the store overlap.
- A malicious manifest is supplied directly to `layOut`, bypassing the SQL parser.

The last case also illustrates a missing trust boundary. `layOut(files, into)` has no expected artifact hash. A different valid manifest and its correct objects can pass every per-file check.

**Evidence.**

> Q4:143–145 — runner-side file reading and directory enumeration reached files outside the room.

> S126 — “Each file is opened without following a link”.

> Wall:37–39, 124, 174 — a new folder per attempt, no hand touching it after collection begins, and collection only after `wall.close()`.

The wall's quiescence provision is valuable and should be retained. It does not invalidate a link already planted before the wall closes.

**Correction required.**

1. Require the runner to supply the established attempt root and a validated relative output location.
2. Verify directory identity and reject symbolic links throughout the traversal, including existing store subdirectories and the destination.
3. Require a private, trusted parent and exclusive operation on the destination. Establish that store, source and destination are disjoint.
4. Inspect the opened source's identity, type, link count, special bits and size. Compare it with the inspected entry.
5. Revalidate the canonical manifest at every public store boundary.
6. Require the expected manifest hash from the authorised artifact record before materialising a version.
7. Require the runner to obtain manifests from the database door or from `take` itself. A worker must never select an arbitrary stored manifest or object hash as material to retrieve.

Use descriptor-relative confinement where the implementation needs protection from live directory replacement. The existing wall allows a simpler trusted, quiescent traversal if that precondition is enforced in code and tested.

---

### A13 · REFUTED — Successful publication guarantees durable, immutable bytes

**Claim.** D18 makes bytes durable before returning and never overwrites an object.

**Finding.** The text says both “SHA-256 and a rename” at S13 and “an act that never overwrites” at S126.

Ordinary Linux rename replaces an existing destination file. Node 22's ordinary rename API does not expose a no-replace flag.

Other unresolved sequences include:

- A temporary file has been completely written but has not been synced.
- It is linked into `objects/` and the process dies before the directory is synced.
- A second writer observes that object, verifies its bytes, returns success and causes a database row to commit.
- A machine crash loses the unsynced directory entry.
- An older-than-one-day temporary file is still used by a running process when another `openStore` removes it.
- A layout writes several files and fails on a later one, leaving an incomplete destination.
- A write reports fewer bytes than requested or fails during final synchronisation.

S129's killed-process case checks for a wrongly named file. It cannot establish that a database-referenced object survived a machine crash.

**Evidence.** S13, S125–130, S161. The installed Node 22.23.3 reported `fs.constants.RENAME_NOREPLACE` as `undefined`.

**Correction required.** Specify the publication protocol, including the loser of a concurrent publication.

One viable Node-only design uses a private temporary file on the same filesystem, complete writes, file synchronisation, immutable permissions, atomic creation of the final name with `link`, verification on `EEXIST`, and directory synchronisation before either publisher reports success.

Temporary cleanup must recognise live work. Failure to publish must not authorise registration.

For layout, stage the entire verified output privately, publish the completed directory under an exclusive destination contract, and define recovery for interrupted operations. Distinguish normal refusal, storage damage, missing bytes, insufficient space, interrupted work and cleanup failure.

A process kill and a loss of power are different cases. The latter remains **UNVERIFIED** until exercised on a suitable disposable filesystem.

---

## 2.3 Corrections required now

### B1 · REFUTED — Retry order is consistent in every artifact door

**Finding.** S59 checks an earlier registration before `fn_run_may_act`. S70 and S77 say “the order of decision 5”, which includes `fn_run_may_act`, followed by the promise to replay the same result after the run has ended.

An ended run reaches `run.not_current` before the stated replay.

**Evidence.** `fn_run_may_act.sql:40–48`. The existing pattern in `screen_report.sql:56–86` resolves this correctly.

**Correction required.** State one order for all three writing doors.

Validate shape and isolation, obtain a real service principal, check the immutable opener, lock the job, examine the original request, then call `fn_run_may_act` for a new act. Compare every argument with null-safe equality. A replay writes and sends nothing.

The reading doors continue to require a current run.

### B2 · REFUTED — An answered question can always lead to completion

**Finding.** A mandatory asking run can commit its question and subsequently break. The answer remains recorded. The next run cannot satisfy D11 using its predecessor's question because D11 requires the latest run's question.

A second failure occurs when the asking run finishes, all parts finish, and the answer is `none` or no. The job resumes with no available work and fails its delivery condition. No writer has been assigned the duty of opening revision work.

**Evidence.** S75, 85, 107, 169. `fn_run_over.sql:72–97` and `part_transition.sql:86–96`.

**Correction required.** Specify recovery of a previously committed question, who accepts its answer on restart, and how a negative answer schedules revision. Preserve a new question for a genuinely changed subject. Never ask the client twice merely because an internal worker died.

S169 should also be corrected. An unsuccessful competing ask does not itself spend an attempt. Only `broken` and `lost` increment the standing counter.

### B3 · REFUTED — Append-only offer rows make an offer immutable

**Finding.** `fn_keep` prevents update, delete and truncate. It does not prevent extending an existing offer using another insert.

The stated keys allow a later extra version or a non-contiguous order. They do not limit an approval offer to exactly one version or enforce the number of options in a choice.

**Evidence.** S28, 75–79, 91. `0015:16–29`. The signing mechanism in Chain:169–178 demonstrates a previous solution for closing a list.

**Correction required.** Explicitly choose the enforcing mechanism. Either close the list at creation as the existing signing guards do, or establish that the sole writer inserts all rows only in the question's creation transaction and test that invariant with a planted violation.

This is an integrity gap in the stated database guarantee. It is not evidence that an unprivileged user can insert directly.

### B4 · REFUTED — The four client conditions have independent and unambiguous tests

**Finding.** S101 calls for the source and use shape “as `job_open`”. `job_open.sql:93–100` treats a source and use of different channels as `22023`. S103 and K could instead expect `approval.channel_not_theirs`.

The authority description must also include the relationship's interval and the party-specific source.

A use of a channel proves its scope. It cannot prove who sent a message.

**Evidence.** P917–924, 932–933. P24:109–115, 263–264. `job_open.sql:160–178`.

**Correction required.** Specify all four conditions and the first failing error.

| Condition | Required evidence |
|---|---|
| Authorised contact | Same contact, party and job client, live authority and client relationship at `said_at`, contact not erased, compatible source party |
| Verified channel | Source and use identify the same channel, scope and interval, with the trusted origin evidence supplied by 28 |
| Deal | Same commission as this job's own birth |
| Version | Same offer and delivery occurrence, with its exact artifact |

Use the source's trusted arrival instant, reject future timestamps and define the boundary at `asked_at`. A replay compares the original ask, artifact, deal, answer, words, source, use, authority, digest and original instant.

The cases must distinguish an invalid source/use pair from a valid pair whose company, client or interval is wrong.

### B5 · REFUTED — The wait has the same identity throughout its life

**Finding.** Adaptation (b), S23, removes the wait key, renewed guard and `status_event_id` argument explicitly required by B882.

Under the present one-question restriction, an old answer cannot simply overwrite a new unanswered question. That specific attack is resisted by the job lock and answer primary key.

The broader claim still fails. A resumption identifies the job and status alone. Two successive, resolved waits of the same kind are indistinguishable to a delayed request. A malformed wait with zero questions can also satisfy an implementation using only `NOT EXISTS(unanswered)`.

**Evidence.** B882 says “a resume names the very wait it ends”. `fn_moved.sql:32–55` protects only the status, event and wait word. The current ruling condition in `job_transition.sql:57–62` deliberately rejects an empty set.

**Correction required.** Bind the active wait to its question and to the transition event. Require the exact wait event on resume. This can use an explicit key or an equivalently enforced immutable association between the transition, its run and the question.

If the job receives a new wait column, update both forms of `fn_moved`, as Chain:140–168 requires.

### B6 · REFUTED — Rule-bearing parts cannot create impossible jobs or acquire another authority

**Finding.** A `client.approval` class part is mandatory, including on a job born without a client if that type is used. D9 refuses it with `ask.no_deal`.

Also, a worker of the matching class part can ask without being the owner. The rule must not confer the ability to communicate with a client independently.

**Evidence.** `job_open.sql:35–47, 221–253`; `0020:231–255`; S78, 85–87. P1000 requires the account owner to remain the client's one voice.

**Correction required.** Reject an impossible gate configuration at birth, or select applicable requirements for client and company work explicitly. Require a rule's exact matching question kind. Decide whether multiple parts with the same rule are supported.

Reserve the client communication to the account owner's authorised outward route. Asking internally grants no send right.

### B7 · REFUTED — A worker is always told when a named artifact is stale

**Finding.** D16 uses `latest` only “where it is another”.

A version can cease to be in force with no replacement. For example, take its producing part back when it owns the only version. `latest` then becomes null. That is also the value given for a current version.

The worker cannot tell these situations apart.

Additionally, an earlier chosen or approved version can be admitted into a spec and subsequently lose the decision that allowed the exception. `desk_at` need not change when an artifact's producing part changes status.

**Evidence.** S50–53, 116–118. P22:245–256, 530, 536. `desk_read.sql:65, 148–156, 235–237`.

**Correction required.** Give every artifact input explicit effective and eligibility information, including the case where no version stands. Re-evaluate the exact input at work completion and before outward action, as pieces 40 and 27 already owe.

The worker may inspect a historical version without mistaking it for a qualifying input.

### B8 · REFUTED — Desk input arrays are sufficiently specified for two independent writers

**Finding.** S116 says matching bounds and one value per position. It does not settle all of the existing array and retry semantics.

**Evidence.** `fn_desk_write.sql:53–76, 94–107, 128–146, 195–199`, `desk_write.sql:41–63`, `desk_open.sql:73–81`.

**Correction required.**

- All four arrays absent for no inputs.
- Otherwise all four present, same one-dimensional bounds starting at 1, length 1–20.
- Exactly one non-null identifier at each position.
- Positive identifiers, unique separately within each identifier family.
- Distinguish `[entry 1, artifact 1]` from a duplicate of either.
- Compare all four arrays in request replay.
- Preserve ordinal order in all aggregate results.
- Retain the existing precedence of absence, part validity and staleness failures.

The authority word promised by B911 can genuinely be deferred while the entire job is one readable scope. Record this as an adaptation and give the 44 boundary its negative cases. A shared file hash must never substitute for read authority.

### B9 · REFUTED — Every answer can be reconstructed in exact event order

**Finding.** `verdict.given` carries `artifact` and `level` without the verdict's identity. Multiple verdicts may have the same artifact and level but different words.

A join on the stated fields yields multiple matches. Matching timestamps is unreliable. A naïve aggregate can duplicate verdicts and inflate the headline and `more`.

**Evidence.** S96–109. P19:155–163 permits typed identifiers in the event payload. `fn_answers.sql:16–35` currently has one unambiguous screening identity.

**Correction required.** Include the verdict number in `verdict.given` or provide an equivalent direct association. Use the event number to order the combined stream within the job.

Define the source of `about` for each kind, the order of `offered`, whether `unread` is omitted or false without words, and whether post-close verdicts participate in `fn_answers` when no new desk entry is written.

Keep screening refusals out of the allowance list.

### B10 · REFUTED — Collection failures have a complete lifecycle

**Finding.** S185 says a refused collection is reported to the worker. S130 and Wall:124 require the worker's boxes to have ended first. That worker can no longer receive a tool response or correct its files in the closed wall.

A further problem is that both output and input folders are described as part of the working directory. Handing in the whole directory can accidentally register supplied inputs, diagnostics or unrelated work.

**Evidence.** S125, 130, 185. Wall:37–39, 124, 174–180.

**Correction required.** Name the output location precisely, make it disjoint from laid-out inputs, and specify the runner's failure record and the next attempt's correction instructions.

Only a fresh wall may perform the correction. `wall.still_alive` must prohibit collection altogether.

### B11 · REFUTED — The story and its exact-hash test can turn red for the intended fault

**Finding.** S145 creates three designs, a merge, and a second version. It then asks for four rows. That story contains five artifact rows.

`artifacts_exact_key` is a unique constraint. A query with an incorrect hash returning no rows does not show that a referencing release record would be refused.

**Evidence.** S45, 145. P336–337 and P1368–1370. B841.

**Correction required.** Split the cases.

- The four-row story ends with the original merge and its checked, selected ancestry.
- A separate mutation case adds the fifth row and proves that neither check nor decision carries over.
- Use a disposable referencing table with an actual composite foreign key to prove `artifacts_exact_key` before 27.
- At 27 and 41, replace the probe with the real release and receiver assertions.

### B12 · REFUTED — The existing tests affected by 0022 have been fully identified

**Finding.** S163 mentions old choice waits in pieces 20 and 24. Existing tests in pieces 21 and 25 also create those waits without any question.

Specific examples include:

- `foundation/tests/runs/fixtures/stage.ts:43–46`
- `runs/cases/claims.ts:172`
- `runs/cases/claim-races.ts:141,153`
- `runs/cases/law.ts:188,220`
- `halal/cases/reports.ts:210–219`
- `halal/cases/decisions.ts:157`
- `desk/cases/rows.ts:222`
- `desk/cases/rows-catalogue.ts:5–35`

The desk row test explicitly requires `entry` to be non-null today.

The existing screening collision test creates a choice wait artificially while screening is running. It will lose its setup once question-backed waits become mandatory.

**Correction required.** Update the affected fixture owners and retain each original assertion's purpose. Include an actual valid setup for the waiting conflict or a deliberately planted internal condition where the natural dependency graph makes it unreachable.

Preserve the previous chain's functions in the upgrade fixture. Move the catalogue, signature and row expectations required by Chain §8.

---

## 2.4 Older issues — named only

### C1 · STANDS AFTER ATTEMPTED REFUTATION — CEO flag lifecycle belongs to the existing identity model

`0008-principals.sql:15–27` gives `sign_in` an ordinary unique key and `is_ceo` a partial unique index. `0020:126–128` leaves both changeable.

`FOR KEY SHARE` protects a change to the sign-in key. It does not freeze a change solely to `is_ceo` through commit.

The proposed fresh check after locking follows the existing rule and protects the decision at its authorisation instant. I found no ordinary service or signed-in stranger route for changing that flag.

P19:107 already places the flag's lifecycle at stage 5. No unrelated identity redesign belongs in piece 26.

### C2 · STANDS AFTER ATTEMPTED REFUTATION — Foreign-run lock behaviour is already assigned

`run_end.sql:27–37` takes the job before refusing another service's run. Chain:285 and the BUILD handoff already identify this older difference from the desk's order.

Piece 26 should use the newer desk order. The existing `run_end` repair remains with the piece that next changes that file.

---

## 2.5 Decisions and named adaptations

This is my judgement on the design choices themselves.

| Decision | Verdict | Reason |
|---|---|---|
| D1 — job-local artifact numbers | STANDS AFTER ATTEMPTED REFUTATION | Consistent with the desk and naturally prevents cross-job addressing. |
| D2 — canonical text manifest | STANDS AFTER ATTEMPTED REFUTATION, subject to A11 | A compact immutable representation is appropriate. A file table is unnecessary for this stage. |
| D3 — derive effective versions | STANDS AFTER ATTEMPTED REFUTATION, subject to A1 and A5 | Avoids an independently mutable current pointer. |
| D4 `[choice]` — only work parts produce artifacts | STANDS AFTER ATTEMPTED REFUTATION | Plans belong on the desk. Independent check evidence needs its own treatment at 40. |
| D5 — historical reading within one job | STANDS AFTER ATTEMPTED REFUTATION | Valid for the current stage's common scope. The later blind arms require a separate access decision. |
| D6–7 — separate independent check record | REFUTED as presently specified | A5–A7. |
| D8 — one question per run | STANDS AFTER ATTEMPTED REFUTATION only with recovery | Simple cardinality is useful. A lost run must not require another client response. |
| D9 `[choice]` — whole job waits | REFUTED as the sole gate | A2. A job-wide pause remains a reasonable additional restriction. |
| D10 — derive wait completion from answer rows | REFUTED as an equivalent replacement for the wait binding | B5. |
| D11 `[choice]` — class parts represent requirements | STANDS AFTER ATTEMPTED REFUTATION in principle | Reuses the existing job-type structure. Its operational predicate needs correction. |
| D12 — choose exactly what was seen | STANDS AFTER ATTEMPTED REFUTATION | A newer version must not silently change the object of the CEO's choice. |
| D13 `[choice]` — praised, accepted, refused | STANDS AFTER ATTEMPTED REFUTATION | Praise has a separate later use under P1213. Keep the level optional and explicit. |
| D14 — internal client-answer function | STANDS AFTER ATTEMPTED REFUTATION as an authority boundary | Appropriate staging with 28, subject to A4, A10 and B4. |
| D15 — one combined answer entry | STANDS AFTER ATTEMPTED REFUTATION | Preserves the already established sheltered desk section. B9 is necessary. |
| D16 — parallel artifact inputs | STANDS AFTER ATTEMPTED REFUTATION in principle | Fits the existing bounded desk API. A9, B7 and B8 remain. |
| D17 — reject orphaned legacy waits | STANDS AFTER ATTEMPTED REFUTATION, incomplete | Also examine existing open jobs whose formerly arbitrary class rule names acquire mandatory meanings. |
| D18 — local Node store | STANDS AFTER ATTEMPTED REFUTATION as a technology choice | Appropriate for the thin local stage. Its detailed safety and crash contract needs A11–A13. |

### Adaptation (a) — release with piece 27

**STANDS AFTER ATTEMPTED REFUTATION.** The release should arrive with its writer. Keep the exact key here and require a real referencing probe. His verdict does not substitute for the release in any test or count.

### Adaptation (b) — no wait key and no guard change

**REFUTED.** The existing restrictions protect the usual happy path. They do not provide the explicit wait identity that BUILD requires. The proposed replacement also leaves the positive dependency problem unresolved.

### Adaptation (c) — external principal and fixed contact/channel columns

**STANDS AFTER ATTEMPTED REFUTATION.** `0020:110–145` already contains the required external principal changes, contact guard and channel guard. Repeating them would add no protection.

---

## 2.6 Walk the transactions in time

The following analysis assumes the normal chain rule of one door call per transaction, READ COMMITTED, and `FOR NO KEY UPDATE` for the job.

The important existing behaviour is documented in Chain:277–315. The job's row serialises changes to the job, its desk, its artifact registrations and its part transitions. A reader must issue a fresh statement after obtaining a lock.

| Competing operations | First commits | First rolls back |
|---|---|---|
| Two puts, same name and base | Second sees the first pending registration and refuses, or sees its completed version and rejects the old base | Second may register |
| Two puts, same run and name | Exact retry returns the original number. Changed arguments refuse | Second becomes the original |
| Put beside run end | Put first may be recorded. Its later effectiveness depends on the end. End first denies a fresh put | The other operation proceeds against the standing state |
| Put beside an engine sweep | Job and run locks prevent two simultaneous decisions about the same run | Skipped work remains available to a later sweep |
| Two askers | The first changes the job to `waiting`. The second cannot make `waiting → waiting` | Second may ask |
| Ask beside its run's end | Ask first permits a subsequent successful end. An end requiring a question must fail if it reaches the law first | No partial question or partial run end survives |
| Choice beside later hand-in | Choice still names the offered row. The later version cannot receive that choice | The committed operation stands alone |
| Choice beside part takeback | Exact offered selection survives as history. Eligibility for subsequent work needs an explicit rule | Original state remains |
| Two answers to one question | Question lock serialises them. Same answer replays, different answer refuses | Second can answer |
| Answer beside `needs_sweep` | A sweep which observes the committed answer can resume, subject to needs. A sweep unable to acquire the job skips it | The unanswered question still holds |
| Answer before asker's successful end | The job may resume while the original run is open. A dependent must still await successful gate completion | No decision authorises further work |
| Answer before asker's loss | The answer survives. The later retry currently cannot inherit it safely | The outstanding question still holds |
| Tool disappears during resume | The law's fresh needs test must refuse while open work needs the tool | A later sweep reassesses |
| Client approval on two jobs using one message key | Source lock and unique key serialise the uses. The second must receive `approval.message_changed` | Second may consume the key |
| Screening question beside an existing choice wait | The existing law refuses `waiting → waiting` | The unanswered choice continues to hold |
| Choice or approval beside terminal job movement | The job lock orders them. New answers after termination refuse. A verdict remains permitted | The surviving transaction sees the previous committed state |

### Lock ordering

I found **no demonstrated deadlock between the proposed normal artifact doors and the existing job/run doors**, provided they preserve their stated single-transaction discipline.

The relevant order is:

```text
Artifact worker act
    immutable job/opener lookup
    → job
    → run
    → write

Choice
    question
    → job
    → CEO principal KEY SHARE
    → fresh identity test
    → write

Existing run end
    job
    → run
    → affected parts in identifier order

Existing engine sweep
    engine
    → job SKIP LOCKED
    → run SKIP LOCKED
    → affected parts NOWAIT
```

There are three matters to settle before calling that proof complete.

**First**, S101 takes question → job → source. Chain:306–310 puts a message source before a job. The current birth door creates a new job after taking its source, so this alone does not demonstrate a cycle with an existing approval job. A future inbound path that holds the source while requesting the existing job would complete the inverse order.

Use one agreed order for the 28 integration. Where possible, take the question, source, then job, and re-read their relationship under the locks.

**Second**, neither the sweep nor the job law should acquire the question's row after acquiring the job when the deciding door takes question before job. Read the immutable question and answer facts without adding that reverse lock.

**Third**, `STABLE` on `fn_artifacts` is correct for one reading. Calling it from the statement that waited for the job would allow the statement's earlier snapshot to govern the result. It must be evaluated through a subsequent statement.

### Exact wait and recovery cases

The test writer needs four different results rather than one general “answered” case.

| Decision state | Further production | Revision work | Delivery |
|---|---|---|---|
| Unanswered | Held | Only deliberately authorised recovery | Held |
| CEO chose a permitted option | Eligible subject to dependencies | As required | Still requires checks and release |
| CEO chose none | Held on the affected merge | Eligible | Held |
| Client refused | Held on the affected dependent work | Eligible | Held |
| Client approved the required sample | Eligible subject to all other conditions | As required | Still requires its own applicable release and receipt |
| Answered, necessary tool missing | Held while unfinished work needs the tool | Held where the tool is necessary | Reassessed under the standing needs rule |

The known possibility of a client never answering belongs to S168 and the later expiry/control work. I do not classify that deliberately deferred capability as a new defect. An answered job that cannot proceed is a defect of this contract.

---

## 2.7 Whole or nothing — proposed PostgreSQL schema

No SQL exists for `0022` yet. The following is the statement-level examination of what the proposed file would need to contain.

| Proposed operation | PostgreSQL 17 assessment |
|---|---|
| `set local role os_owner` | Required by Chain:97–98. |
| Lock jobs, desk entries, desk inputs | Appropriate with the services stopped. Extend the ordered lock set if changing other populated tables. |
| Refuse legacy choice/approval waits | Correct. Test both wait kinds, rollback of the migration ledger row and no partial schema. |
| Create `artifacts` | Supported with explicit UUID/int4/text types, PK `(job_id,number)`, positive number and full run/actor keys. |
| Generated `before` column | `GENERATED ALWAYS AS (NULLIF(base,0)) STORED` is valid for integer base. |
| Self-referencing version FK | Valid after declaring `(job_id,name,version)` unique. `before=NULL` intentionally skips the FK only at base 0. |
| `version > base` | Valid. Together with a nonnegative non-null base it prevents a self-cycle. The door determines the next number. |
| `hash` from `files` | Use a normal `CHECK` with `encode(sha256(convert_to(files,'UTF8')),'hex')`. Do not assume the same expression is permitted in a stored generated column. |
| Manifest validation | Order, distinctness, component ancestry, sum and count require explicit procedural validation or an appropriately defined helper. A `CHECK` cannot directly contain a subquery. |
| `artifacts_run_key` | Valid. Covers one registration per name in a run. |
| `artifacts_exact_key` | Valid. Redundant for lookup uniqueness but justified as the target of an exact-version/hash FK. |
| `artifact_checks` | Valid with the full run triple and the artifact pair. A literal `(part_id,run_id)` reference to runs lacks a matching unique target. |
| `asks` | Valid with explicit UUID and text types and the full run triple. The two composite unique targets are usable. |
| `ask_versions` | The two proposed FKs are valid. Offer closure and cardinality remain B3. |
| `choices` | Valid by separate `(ask_id,kind)` and `(ask_id,picked)` keys. `picked=NULL` intentionally skips the second FK. Require words when no version was picked. |
| `verdicts` | Valid after A10. `level` must explicitly allow null and reject all non-null words outside the catalogue. |
| `approvals` | Incomplete as written. A10 identifies the missing targets and bindings. |
| Alter `desk_inputs.entry` | Dropping its `NOT NULL` is valid over existing rows. |
| Add nullable `desk_inputs.artifact` | Valid. Existing entries have no artifact. |
| `desk_inputs_one_check` | Use `num_nonnulls(entry,artifact)=1` or an equivalent explicit XOR. |
| `desk_inputs_older_check` | Use `entry IS NULL OR entry < spec`, replacing the old named constraint whole in the same `ALTER TABLE`. |
| Existing entry uniqueness | Keep it with PostgreSQL's ordinary distinct-null semantics. |
| New artifact uniqueness | Ordinary unique `(job_id,spec,artifact)`. `NULLS NOT DISTINCT` here would prevent multiple entry-only inputs. |
| Add events index | A normal transactional partial index is supported. `CREATE INDEX CONCURRENTLY` is incompatible with the chain. |
| Seven append-only table guards | Each requires a lowercase, statement-level trigger and `ENABLE ALWAYS`, including truncate. Use existing `fn_keep`. |
| Changed wait guard, if new wait column | Must appear in `0022` and `fn_moved.sql` together with the same guarded body. |
| Drop five old function signatures | Required by Chain:110–111, including the three functions whose return shapes change. |
| Functions pass | One file and signature per routine, qualified types and relations, correct grants and search path. Include the missing callers in A9. |
| Catalogue update | The seven slugs satisfy the standing event grammar. The vocabulary grows from 22 to 29 words before any further changes. |

### Nulls that need individual adversarial cases

The following forms satisfy the intended Boolean discipline.

```sql
CHECK (base >= 0 AND version > base)

CHECK (num_nonnulls(entry, artifact) = 1)

CHECK (entry IS NULL OR entry < spec)

CHECK (picked IS NOT NULL OR words IS NOT NULL)

CHECK (approved OR words IS NOT NULL)

CHECK (passed OR words IS NOT NULL)

CHECK (
  level IS NULL
  OR level IN ('praised', 'accepted', 'refused')
)
```

Each optional text also requires an explicit null branch before the complete nonblank, character and length tests. Boolean columns and all required identifiers must be `NOT NULL` independently.

For `choices`, the two-column offer FK being skipped on a deliberate `none` is correct. The separate non-null question-kind FK is essential.

For approvals, no member of a required contact, source, use, job or commission key should be empty. A general composite FK over nullable members would lose the very protection the row is intended to provide.

### Manifest size and syntax

Two concrete boundaries require correction in the contract.

- Two GiB is **2,147,483,648 bytes**, one more than PostgreSQL `integer` can hold. Parse sizes and sums using `bigint`, or an equivalent bounded wider representation. Reject excess digits safely before conversion.
- PostgreSQL's regular-expression repetition bound cannot express `{1,2000}` directly. A single whole-list regex cannot establish byte ordering, uniqueness or the total file size either.

A maximal canonical list under the proposed size spelling and path length has an upper bound of approximately 554,011 ASCII bytes. A cheap length rejection should occur before extensive parsing or secret detection.

### Guard and authority discipline

The database owner can always exercise its administrative powers. The holding's existing discipline uses database keys and triggers for structural truth, and a single audited writer for facts that cannot be expressed as keys.

Apply that division explicitly here.

`fn_keep` prevents mutation. It does not prove that `made_by` was the worker, that `checked_by` was independent, or that `decided_by` was the CEO. Those are writer tests.

Likewise, avoid `INSERT ... ON CONFLICT DO UPDATE` against kept tables. The update statement trigger can refuse the statement even when the update branch would never be used.

---

## 2.8 The desk and the combined answer

### Arithmetic

**Claim.** D16 preserves the 20,000-character minimum and 600-character notice reserve.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION.**

The current arithmetic holds if artifact inputs remain in the existing `input` section and use the proposed line lengths.

| Measure | Characters |
|---|---:|
| Minimum requested budget | 20,000 |
| Notice reserve | 600 |
| Available budget | 19,400 |
| Maximum sheltered rows | 69 |
| Maximum sheltered line | 280 |
| Maximum sheltered cost | 19,320 |
| Remaining amount at that bound | 80 |
| Seven omission notices | 560 |
| Maximum ordinary input line | 780 |
| Twenty maximum input lines | 15,600 |

The last twenty-two check notes remain sheltered. No eighth lossy section is introduced.

`desk_read.sql:69–70, 171–197, 200–255` already implements the applicable reservation rule. `halal/cases/slices.ts:169–211` provides the existing 603-character boundary case.

Adding another input identifier does not automatically add another eighty-character charge. The row still costs 80 plus the text actually handed.

### What the SQL must change

`desk_read` presently obtains the headline and body only when `item.num IS NOT NULL`. A successful artifact input deliberately has no desk entry number. Simply extending the existing union with an `artifact` column will leave its headline unavailable unless there is a separate artifact path.

The same distinction is needed throughout:

- `desk_read`'s wanted, detailed, shown and charging queries.
- Its `RETURN QUERY` for omission notices.
- `desk_headlines`'s input rows and empty-page sentinel.
- `desk_open`'s ordered arrays.
- `fn_desk_write`'s retry comparison and visibility checks.
- `desk_write`'s outer argument validation.

`desk_reads.entries` currently means rows naming desk entries, as P22:101 and `desk/fixtures/slice.ts:57` explicitly establish. An artifact-only row should not increment that count under its existing meaning. Its character cost must still be charged. If an artifact count is wanted, record it separately.

`desk_open` currently charges `80 + lengths(place,why)` per input. The new identifier replaces the otherwise absent entry identifier. Its existence must not cause double charging.

### The 8,000-character answer cut

**Verdict — STANDS AFTER ATTEMPTED REFUTATION, conditional on B9.**

The existing `fn_answers.sql:21–35` measures the complete escaped JSON and never drops the newest item, even if it alone exceeds 8,000 characters.

That behaviour is important. A 4,000-character verdict can expand well beyond 8,000 characters when encoded. My Node control using one visible character and 3,999 escaped control characters produced a JSON fragment of 24,022 characters.

Preserve the existing oversized-first-item exception and the `more` calculation. Test the first overflow with a later short item that would otherwise fit.

### Unread client words

**Verdict — STANDS AFTER ATTEMPTED REFUTATION for the explicit D15 representation.**

`words:null` and `unread:true` is an appropriate temporary representation. I found no proposed ordinary worker door reading `approvals.words` directly.

Protection still requires tests covering:

1. The active answer entry and every old answer reachable through `desk_open`.
2. Headlines and pages.
3. JSON `about` values, which must come from the trusted question record.
4. Event payloads and private broadcasts.
5. Errors, database details and source-key handling.
6. A later answer replacing the combined desk entry.
7. A client who approves and asks for additional work in the same message.

S110 and §7 correctly assign the client's substantive later message to 28. It must reach the screening path before its words reach the worker. The approval Boolean and the requested additional work have separate meanings.

---

## 2.9 The store — required behaviour under Linux and Node 22

### Collection decisions

| Entry or condition | Required result |
|---|---|
| Regular single-link file | Accept after descriptor checks and complete hashing |
| Empty regular file | Accept with size `0`, if empty files are intended as D2 implies |
| Empty root output folder | Refuse |
| Empty nested directory | Omit |
| Symbolic link | Refuse, including an ancestor and dangling links |
| Hard-linked regular file | Refuse |
| FIFO or socket | Refuse without waiting |
| Device | Refuse without opening it for normal data access |
| Set-user-ID or set-group-ID file | Refuse |
| Sparse file | Judge logical byte size |
| File changed during collection | Refuse |
| Directory inaccessible through permissions | Refuse whole collection with a defined error |
| Invalid filename bytes | Refuse and report an unambiguous escaped representation |
| More than 2,000 files | Refuse whole collection |
| More than two GiB | Refuse whole collection |
| Existing object with different bytes | Fail as damage. Never repair it by silent replacement |
| Existing object with the correct digest but a link or unsafe identity | Refuse |
| Root, destination or store directory reached through an unsafe path | Refuse before reading or writing |
| A wall that did not close successfully | Do not enter the folder |

Q4 already demonstrated a 100-GiB apparent sparse file consuming no allocated data blocks, a FIFO that hung the naïve collector and a file whose size changed during reading. These are valid mandatory controls.

Use byte-preserving directory enumeration for invalid Linux filenames. Converting every name to a JavaScript string before validation can replace distinct invalid byte sequences with the same displayed character.

### Registration and crash sequence

| Interruption | Required durable result |
|---|---|
| During directory validation | No registered version |
| During hashing or copying | A private temporary file at most |
| At a short write | No successful publication |
| After copying, before file sync | No successful publication |
| After file sync, before final name | Unreferenced temporary file |
| After publication, before directory sync | No success returned to either publisher |
| After durable publication, before the next file | Correct unreferenced objects may remain |
| After the last object, before registration | All objects durable, no version yet |
| During `artifact_put` | No partial artifact, event or visible registration |
| After registration, before `run_end` | Historical output only until the run qualifies |
| After `run_end` commits but its reply is lost | Exactly one effective version, recoverable by reading |
| During layout | No partially published checkout visible to its consumer |
| During abandoned-file cleanup | A live publication cannot be removed |

### Two simultaneous writers

For the same bytes, both callers may succeed and only one final object may exist. Both must wait for durable availability.

For different bytes with the same proposed object name, the incorrect bytes must never replace the standing object. A test should inject a deliberately incorrect object to prove the refusal.

For simultaneous layout into the same empty destination, specify an exclusive winner. Neither writer may delete files belonging to the other during cleanup.

### Additional contract precision

The two store writers would currently have to guess:

- Whether APIs are synchronous or asynchronous.
- The package entry point and exported types.
- Whether `take` receives the attempt root or an output subdirectory.
- The exact error vocabulary for `take`, `layOut` and `openStore`.
- Whether a refused collection may already have published unreferenced clean objects.
- How unreadable subtrees and enumeration limits appear in the refusal list.
- The destination permissions and whether executable bits survive layout.
- How an untrusted, oversized refusal list is bounded before returning it to a model.
- Whether `objects/` and `incoming/` are created and verified on every open.
- How publishers and cleanup coordinate.

These are part of A11–A13 and B10. They are observable behaviours, not additional architecture.

The wall also has a 256-MiB maximum file size for a hand and a one-GiB working-folder threshold. The proposed two-GiB store limit is usable for other producers and independent storage tests. It must not be presented as the effective capacity of a wall-produced artifact.

---

## 2.10 What later pieces need

| Piece | Required from 26 | Assessment |
|---|---|---|
| 27 — outward door | Exact artifact/hash key, applicable choice and approval, receipt correlation, effective check, wait identity | Exact key present. Remaining conditions need A2–A7 and B5. |
| 28 — inbound record | Stable source key, verified contact and use, receipt/question identity, answer replay rules | Most fields exist. The trusted arrival and occurrence binding need completion. |
| 29 — conversation | Stable job-local artifact identifier for a future target, no indirect deciding authority | Current job and artifact key is adequate. |
| 30 — site office | Mandatory rule names, matching dependencies, conditional client requirement, independent check tool | Appropriate home. Specify valid gate topology and positive decisions. |
| 31 — paper story | Four-row lineage, independent check, decision and release distinction, once-only delivery | Story needs B11 and a refusal branch. |
| 35 — his reading doors | Offered versions, maker and check facts, latest versus stale, exact current wait, verbatim verdict history, unread status | Rows are mostly available. Missing wait and event associations matter. |
| 36 — display | Sandbox for artifact previews, no decision through viewing, no client text before screening | N.3 and B670–671 already own this. |
| 39 — runner | Current bound run, trusted output location, post-close collection, recoverable registration, authorised input materialisation | A12–A13 and B10. |
| 40 — quality gate | Exact tool invocation and measured version, valid independent check, author separation, stale-input re-evaluation | A5–A7 and B7. |
| 41 — sender | Frozen request and expected version hash, verified controlled copy, receipt identity | D18's current layout signature and §7 need the stronger contract. |

### Unnecessary additions to avoid

The following do not need to be built here:

- A general object-storage service.
- A second version-pointer table.
- A second scheduling engine for approvals.
- The actual mail reader, outward credentials or executor.
- A full client lifecycle, expiry system or backup implementation.
- A separate implementation for every artifact type.
- A speculative permission hierarchy for future blind work.

The partial event index may be useful. S134 already proposes measuring it. Its performance benefit remains **UNVERIFIED**. Retain it when the measurement establishes a useful improvement.

---

## 2.11 Cases — what the test writers cannot safely infer

| Case group | Missing or defective case |
|---|---|
| S | Four-row story separate from fifth-row replacement. Prove wrong merge rejected. Prove the exact FK through a referencing row. |
| V | Broken run followed by successful work without that name. Taken-back part finished without replacement. Base after an effective version disappears. A later successful version with an earlier effective fallback. |
| V | Distinguish job-local artifact number from per-name version number using deliberately different values. |
| V | Manifest `x`, `x/y`, with `x-y` between them. Zero bytes. Two-GiB exact boundary. Invalid oversized decimal. Wrong component hash spelling. |
| V | Actual mutation of the original working file after registration. |
| C | Check `passed` before checker breaks. A later pass that breaks after a standing failure. Taken-back checker. Two required checks with only one reported. |
| C | Agentless maker and agentless checker, different principal/agent identifiers, maker of a declared merged input. |
| C | A correct tool run invoked for the wrong artifact and a wrong tool invoked for the correct one. |
| A | Client no and CEO none, followed by actual attempts to claim dependent work. |
| A | Asking run broken before and after the answer. Restored job with no ready part. Second question after a preceding run's loss. |
| A | Same rule twice. Mandatory question refused, unrelated later question answered positively. Wrong rule for the asking part. |
| A | Clientless job carrying `client.approval`. |
| A | Old resume arriving after a new wait of the same kind, with both unresolved and already resolved variants. |
| A | A grant lost between the sweep's first and second readings and before the law's final needs check. |
| H | Verdict A, verdict B, delayed retry of A. Same request with changed text. Two simultaneous verdicts. |
| H | Two verdicts on the same version with the same level and different words. |
| K | Trusted message received after dispatch but before internal question registration. |
| K | V1 sent, V2 becomes effective, approval of V1 arrives. Same unchanged version delivered twice. |
| K | Same source/key used against another ask, another job or a birth. Different source with the same source-local key. |
| K | Authority starts exactly at `said_at`, ends exactly at it, and ends after it. Relationship interval and source party tested independently. |
| K | Legitimate second authorised contact with no standing external principal yet. |
| K | Source/use mismatch separated from wrong client and wrong interval. |
| D | All four arrays absent, partly absent, lower bound 0, multiple dimensions, mixed null positions, twenty and twenty-one inputs. |
| D | Same request with only an artifact changed. Entry 1 and artifact 1 in different positions. |
| D | Stale artifact with no replacement, chosen then superseded decision, same number on another client's job. |
| D | Twenty artifact inputs through both the slice and pages, original spec opening, empty page sentinel, exact costs. |
| D | Client words absent from active and historical entries, event, look, error and detail. |
| D | Combined answer exact boundary, oversized newest item, repeated verdict levels and event ordering. |
| F | Intermediate path link, store subdirectory link, destination link, overlapping roots, invalid filename bytes. |
| F | Malformed manifest sent directly to `layOut`, including conflicting file ancestors. |
| F | Two layouts to the same destination. Concurrent publication and cleanup. An active older-than-a-day temporary file. |
| F | Fault after each filesystem publication step, including sync errors and disk exhaustion during final publication. |
| F | Winner killed while loser observes the existing object. Verified result must be durable for the loser too. |
| T | Both migration refusal cases, a populated successful upgrade, legacy conflicting rule names, every composite FK with a single mismatched member. |
| L | Planted bypasses of creator, checker identity, gate subject, event correlation, exact run binding and store confinement. |
| M | Execute the planned scale measurements with real decision distributions and historical versions. |

### Cases that could pass without proving their claim

Four particularly misleading cases should be corrected before locking tests.

1. **Another job's number.** If both jobs have artifact 1, calling a run-local door with `1` addresses the calling job's artifact. The correct assertion is that the local bytes and metadata are returned and no foreign information appears. Use a second control where the number exists only in the foreign job.
2. **Wrong exact hash.** Selecting a nonexistent row does not test a referencing FK.
3. **A part waiting on client approval.** Observing that the job is in `waiting` does not establish that the dependent work remains ineligible after refusal.
4. **No bad object after a kill.** An empty store passes this observation. Require controls proving that successful publications remain available, and that no database-referenced publication disappears.

---

## 2.12 Consistency with the standing contracts

The most relevant agreements and conflicts are collected here with both sides.

| Standing source | Blind contract | Judgement |
|---|---|---|
| P18:79, “A principal of kind `agent` stands for exactly one agent's row” | S70, “the run's agent made a version” | Compare principals consistently. A6. |
| P19:155–158, “The payload is small and flat” | S93, S97, S107 | Correct payload design. Add a typed verdict identifier. |
| P19:180–181 describes an artifact version among writes without an event | S63 adds `artifact.added` | A reasonable additional event if its purpose and payload are explicit. `fn_event` already sends the look. |
| P20:291–293, “a piece that gives a part another thing to wait on … adds it to this one predicate” | S81, “The wait is the job's and no part's” | Refuted by the negative-answer case. A2. |
| P20:652, “a resume names the very wait it ends” | S23, “`os.jobs` and `fn_moved` stay as they are” | Unmet. B5. |
| P21:112, “The artifact version a check names is a column 26 adds” | S71 leaves the tool row to 40 | Unregistered missing obligation. A7. |
| P21:178–179, “what runs, finishes” | S63 permits a pending output | Correct scheduling behaviour. Positive dependency must still be protected. |
| P22:245–249 requires the successful latest run | S50 gives the same definition to artifacts | Good reuse. S52 fails to apply appropriate completion validity to checks. |
| P22:252, “the very entry its spec names” | S116 permits the exact chosen or approved version after a newer version arrives | Appropriate historical selection, subject to eligibility and staleness. |
| P22:530 requires a word for an unreachable version | S65 defers it to 44 | Acceptable only while job-local reach is universal, with a registered adaptation. |
| P23:79–81, “The client is never an argument. It is the job's” | S99 supplies `client_id` in the approval row | The client must be derived and held by the keys. A10. |
| P24:113–115 requires simultaneous fact reading and the relationship/source conditions | S101–106 gives the four tests | Correct direction. B4 makes the conditions unambiguous. |
| P24:262 assigns the resume after a restored need | S83 assigns both sweep readings | Correct. Preserve the no-open-part exception. |
| P25:124–126 requires identity before and after waiting | S92 uses `screen_decide`'s order | Correct for both CEO doors. |
| P25:129, “The newest is never left out” | S108, “The cut at 8,000 characters and `more` as before” | Correct if the existing oversized-first-item behaviour is preserved. |
| P25:219 requires a distinct answer type and non-text handling | S108 and S182 | Correctly assigned. |
| Chain:110–111 requires signature drops through schema | S118 drops the five old signatures | Correct migration mechanism. A9 identifies incomplete callers. |
| Chain:145–153 requires always-enabled statement keepers | S28 names the keeper | Explicitly specify trigger form and enabled state. |
| Chain:298–301 requires renewed CEO authority after the last wait | S92 and S97 | Correct intended model. |
| Chain:306–310 establishes source-before-job ordering | S101 places source after job | Correct the order when defining 28's caller. |
| Chain:312–315 requires one post-lock reading for related facts | S101 requires it for the client conditions | Stands. |
| Wall:124, “then nobody collects from the folder” after `wall.still_alive` | S130 requires all boxes dead | Correct principle. Name the exact closing result. |

---

## 2.13 UNVERIFIED — exact execution probes

These are proposed measurements on the disposable bench after the relevant contract corrections and implementation. They were not executed here.

### U1 — PostgreSQL functions in the hash check

```sql
SELECT p.oid::regprocedure, p.provolatile
FROM pg_catalog.pg_proc AS p
WHERE p.oid IN (
  'pg_catalog.sha256(bytea)'::regprocedure,
  'pg_catalog.convert_to(text,name)'::regprocedure,
  'pg_catalog.encode(bytea,text)'::regprocedure
);
```

Then establish the ordinary check on the actual PostgreSQL 17.6 server.

```sql
BEGIN;

CREATE TEMP TABLE artifact_hash_probe (
  files text NOT NULL,
  hash text NOT NULL,
  CHECK (
    hash = pg_catalog.encode(
      pg_catalog.sha256(
        pg_catalog.convert_to(files, 'UTF8')
      ),
      'hex'
    )
  )
);

INSERT INTO artifact_hash_probe
SELECT 'abc',
       'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

SAVEPOINT bad_hash;

INSERT INTO artifact_hash_probe
VALUES ('abc', repeat('0', 64));

ROLLBACK TO bad_hash;
ROLLBACK;
```

The negative insert must fail with `23514`.

### U2 — Exact version and hash reference

With an existing registered version on a disposable instance, as the schema owner:

```sql
BEGIN;

CREATE TEMP TABLE release_probe (
  job_id uuid NOT NULL,
  artifact integer NOT NULL,
  hash text NOT NULL,
  FOREIGN KEY (job_id, artifact, hash)
    REFERENCES os.artifacts(job_id, number, hash)
    ON DELETE RESTRICT
);

INSERT INTO release_probe
SELECT job_id, number, hash
FROM os.artifacts
ORDER BY job_id, number
LIMIT 1;

SELECT count(*) FROM release_probe;

SAVEPOINT bad_release;

INSERT INTO release_probe
SELECT job_id, artifact,
       CASE WHEN left(hash, 1) = '0'
            THEN '1' ELSE '0' END || substr(hash, 2)
FROM release_probe;

ROLLBACK TO bad_release;
ROLLBACK;
```

**Correction to the probe for execution:** PostgreSQL does not permit a temporary table to reference a permanent table by foreign key. Use a disposable **ordinary** probe table in the owner's schema, inside this rolled-back transaction. The executable opening statement is therefore:

```sql
CREATE TABLE os.release_probe (
  job_id uuid NOT NULL,
  artifact integer NOT NULL,
  hash text NOT NULL,
  FOREIGN KEY (job_id, artifact, hash)
    REFERENCES os.artifacts(job_id, number, hash)
    ON DELETE RESTRICT
);
```

Use `os.release_probe` for every subsequent table reference. The positive count must be one and the negative insert must fail with `23503`.

### U3 — Function inventory and grants

After a clean installation and after a populated upgrade:

```sql
SELECT p.proname,
       pg_catalog.pg_get_function_identity_arguments(p.oid),
       pg_catalog.pg_get_function_result(p.oid),
       p.prosecdef,
       p.provolatile,
       p.proconfig,
       p.proacl
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'os'
  AND p.proname IN (
    'artifact_put', 'artifact_open', 'artifacts_read',
    'artifact_check', 'artifact_ask', 'choice_decide',
    'verdict_write', 'fn_approval_give', 'fn_artifacts',
    'fn_answers_write', 'desk_write', 'fn_desk_write',
    'desk_open', 'desk_read', 'desk_headlines'
  )
ORDER BY p.proname;
```

Require one signature per name. Verify direct and effective privileges, including absence of PUBLIC execution.

For the standing birth, use the existing complete client fixture from `foundation/tests/birth/fixtures/scene.ts` through the real `job_open` call. Inspect the result with:

```sql
SELECT e.kind, count(*)
FROM os.desk_entries e
WHERE e.job_id = :'job'::uuid
GROUP BY e.kind
ORDER BY e.kind;
```

The birth must create its brief, terms, applicable card and every first spec through the changed writer.

### U4 — Two competing registrations

Use two actual engine sessions with distinct live work runs of one job. Let `:manifest` be a valid canonical manifest of stored test bytes.

Session A:

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT os.artifact_put(
  :'run_a'::uuid, 'home', 0,
  'First proposal', :'manifest'
);
```

Session B, before A ends:

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT os.artifact_put(
  :'run_b'::uuid, 'home', 0,
  'Second proposal', :'manifest'
);
```

Observe the block independently:

```sql
SELECT pid, wait_event_type, wait_event,
       pg_catalog.pg_blocking_pids(pid)
FROM pg_catalog.pg_stat_activity
WHERE datname = current_database()
  AND wait_event_type = 'Lock';
```

Run the fixture twice, ending A with `COMMIT` and `ROLLBACK` respectively.

The first run must refuse B's competing new output while A's effective attempt still owns it. The second must permit B.

Then test A's successful retry without a hand-in of that name. Under the corrected definition, B must be able to acquire it.

### U5 — Refusal and actual dependent claim

Using the paper-story fixture with an outstanding sample question and the asking run finished, invoke the private approval function under the owner on a disposable instance:

```sql
SELECT os.fn_approval_give(
  :'ask'::uuid,
  :'artifact'::integer,
  :'deal'::uuid,
  false,
  'Please revise the sample',
  :'source'::uuid,
  :'use'::uuid,
  :'authority'::uuid,
  :'source_key',
  :'digest',
  :'said_at'::timestamptz
);
```

In a real engine session:

```sql
SELECT * FROM os.needs_sweep();

SELECT * FROM os.run_claim(
  'seat', :'life'::bigint
);
```

Under the owner, inspect the affected work:

```sql
SELECT j.status, j.waits_on, j.status_event_id,
       p.id, p.rule, p.status
FROM os.jobs j
JOIN os.parts p ON p.job_id = j.id
WHERE j.id = :'job'::uuid
ORDER BY p.id;
```

The following production part must not be taken. The revision path must be demonstrably available. Repeat with a positive answer and with a missing tool subsequently restored.

### U6 — Catalogue consistency and generated columns

```sql
SELECT c.relname, k.conname, k.contype,
       pg_catalog.pg_get_constraintdef(k.oid)
FROM pg_catalog.pg_constraint k
JOIN pg_catalog.pg_class c ON c.oid = k.conrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'os'
  AND c.relname IN (
    'artifacts', 'artifact_checks', 'asks',
    'ask_versions', 'choices', 'approvals',
    'verdicts', 'desk_inputs'
  )
ORDER BY c.relname, k.conname;
```

```sql
SELECT c.relname, t.tgname, t.tgenabled,
       pg_catalog.pg_get_triggerdef(t.oid)
FROM pg_catalog.pg_trigger t
JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'os'
  AND NOT t.tgisinternal
  AND c.relname IN (
    'artifacts', 'artifact_checks', 'asks',
    'ask_versions', 'choices', 'approvals', 'verdicts'
  )
ORDER BY c.relname, t.tgname;
```

Every keeper must report `tgenabled = 'A'`.

### U7 — Scale

With the proposed 2,000 outstanding waits, the separate job with 5,000 events and realistic historical artifact/check rows:

```sql
EXPLAIN (ANALYZE, BUFFERS, SETTINGS)
SELECT * FROM os.fn_artifacts(:'job'::uuid);

EXPLAIN (ANALYZE, BUFFERS, SETTINGS)
SELECT * FROM os.fn_answers(:'job'::uuid);
```

Under the actual engine login on the disposable fixture:

```sql
BEGIN;

EXPLAIN (ANALYZE, BUFFERS, SETTINGS)
SELECT * FROM os.needs_sweep();

ROLLBACK;
```

Measure `fn_answers` with and without the proposed event index on identical fixture data. Also measure nested SQL plans with the bench's available instrumentation. An outer function-scan plan alone cannot establish that the individual statements use the index.

### U8 — Filesystem behaviour

The actual publication protocol, simultaneous process outcomes, short-write handling, disk-exhaustion behaviour, crash durability and two-GiB operating cost remain **UNVERIFIED**.

The installed Node version and arithmetic are measured. No store package presently exists to execute. The exact barrier scenarios in §2.9 should be the basis of its tests. The published package API and failure vocabulary must first be fixed so those tests do not invent the implementation contract.

---

# PART 3 — Missing obligations and first corrections

## One list of what the brief still needs

1. A single consistent rule for active name reservations and effective versions.
2. A declared distinction between a version's concurrency base and the inputs it was actually built from.
3. Positive decision dependencies for merges and post-sample production.
4. A binding from the class requirement to its actual question, answer and consuming work.
5. A delivery occurrence tied to the client's approval question.
6. Recovery of questions and negative answers after a worker loss.
7. Exact active-wait identity and protection against delayed resumes.
8. Completion-aware validity of check evidence.
9. Author exclusion using the effective identity, including machine runs.
10. The missing tool-call association with the measured artifact.
11. Stable verdict request identity and unambiguous event association.
12. Complete subject, actor, job, client, deal, source and contact keys.
13. Explicit verified-inbound responsibilities and trustworthy message timing.
14. All callers of the changed desk signatures.
15. Explicit desk treatment of a withdrawn artifact with no successor and inaccessible inputs.
16. A canonical manifest that always describes a possible filesystem.
17. Confinement of source traversal, stored objects and destination layout.
18. Atomic publication with defined competing-writer, full-disk and crash behaviour.
19. An agreed collection-failure and fresh-attempt protocol.
20. Corrected story, upgrade, regression, concurrency and negative cases.

## The three things I would change first

### 1. Make the decision constrain the actual work

Start with D8–14. Establish the exact gate part, question, decision, sample, dependent work and outward occurrence. Prove the negative paths first.

The decisive case is a client refusing the sample while another production part is ready. That part must remain ineligible, and revision work must be possible without another manual intervention.

### 2. Make every qualifying version and check traceable

Correct D1–7. Settle reservation lifetime, successful-run validity, maker identity, exact tool evidence and the missing composite keys. Correct the desk caller list in the same contract revision.

The decisive case is a broken first maker followed by a successful retry without the artifact, another maker taking the name, and a checker whose own attempt subsequently fails.

### 3. Specify the filesystem protocol completely

Finish D2 and D18 together. Require canonical representability, established directory identities, closed-wall collection, immutable no-overwrite publication, durable success and layout verification against the authorised manifest hash.

The decisive case is two publishers of identical bytes, with one killed at the publication boundary, followed by a layout into a hostile destination.

---

**Final judgement.** Retain the seven-table direction, job-local version addressing, existing SQL law, existing desk section and local store approach. The main work is tightening the relationships between records and defining the failure transitions. None of the blocking findings requires a replacement foundation, a new runtime or another general approval system.

**Piece 26 should remain at the contract stage until the A findings are resolved.** The B findings belong in that same correction. The older C items can remain with their existing owners.