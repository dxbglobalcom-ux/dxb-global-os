# Blind contract audit — Piece 25, the halal screen

**Verdict: REFUTED. Do not write the replacement tests against this contract yet.**

The revised design can be built on the existing foundation. The first-part dependency, the owner's exclusive ruling door and the serialized reuse of a deal are sound foundations for it.

The deciding rules still permit an honest order to be cancelled on an unrelated quotation, an old allowance to release work under newer rulings, and a doubtful order to pass without reaching the owner. There are also contradictions between the report, its replay, the desk and the later quality gate.

I found **8 class A findings, 10 class B findings and 3 older class C observations**. One of the class A findings requires a PostgreSQL concurrency trial to settle its exact runtime behavior.

| Audit fact | Evidence |
|---|---|
| Repository revision | `bb8c309b57b7cbc3ce53313a0cebea3595d803af` |
| Contract examined | `work/jobs/20261117-temel/stage-1/piece-25/blind/SPEC.md` |
| Contract SHA-256 | `76b4c24059d8adae4c4d4892c6db9a4a10e93e785cf7bd18115aee8415dd566e` |
| Independent risk inventory | 34 scenarios recorded before opening the contract |
| Existing foundation | 21 schema files, 51 function files, five reference vocabularies |
| Reader evidence | Both supplied files of 119 responses examined |
| PostgreSQL execution | UNVERIFIED — no database available, as stipulated |
| Repository changes | None |

The knowledge graph was one commit behind HEAD. I used the actual specified sources for conclusions.

Throughout this report, **S** means the blind `SPEC.md`, **P** means `PLAN.md`, **B** means `stage-1/BUILD.md`, **C** means `foundation/contracts/the-chain.md`, and **P18–P24** mean the preceding pieces' contracts. SQL filenames refer to `db/functions/`, unless a schema number is given.

Class B denotes corrections required in the present pass. This was a read-only audit, so none of the corrections has been applied.

---

# PART 1 — Independent failure inventory

These were recorded before opening the proposed contract, from the brief, the specified plan and the standing SQL.

| No. | Failure scenario |
|---:|---|
| 1 | An ordinary signed-in account supplies the owner's identifier to a definer function. |
| 2 | A service changes a ruling indirectly through its terms, predecessor or replacement key. |
| 3 | The owner loses authority while a decision waits for a row lock. |
| 4 | An empty list, a withdrawal or a ruling of the wrong scope is treated as permission. |
| 5 | A caller invents the reading number or borrows one from another run. |
| 6 | An allowance for one job becomes permission for another job or its delivery. |
| 7 | A change of list erases an earlier refusal or extends an earlier allowance. |
| 8 | A term alone rejects a denial, a quoted example or a request to remove something. |
| 9 | A worker invents the grounds for refusal or supplies a fabricated quotation. |
| 10 | The mark belongs to one ruling and the quotation or permission belongs to another. |
| 11 | A common word, boilerplate or an unrelated field authenticates a false accusation. |
| 12 | An order instructs its reader to pass it or to refuse it. |
| 13 | A second clause reverses the meaning or raises another doubt hidden by a single hit. |
| 14 | A multilingual order, attachment or truncated body never reaches the reader. |
| 15 | The headline, sold terms or assumptions change the subject without changing what is checked. |
| 16 | A caller bypasses the common birth door, or a type leaves out or demotes the screen. |
| 17 | A late part bypasses the dependency, including after a screening is taken back. |
| 18 | A claim or sweep trusts a candidate seen before obtaining the job lock. |
| 19 | A dead engine, wrong service, wrong part or inactive agent submits a report. |
| 20 | An earlier report lets a new run finish, or a worker finishes without reporting. |
| 21 | A broken, lost, withdrawn or capped seat either lets work through or parks it without a signal. |
| 22 | A ruling changes between the mark, reading, report, run end and dispatch. |
| 23 | An allowance wakes work despite another question or a missing tool. |
| 24 | A refusal races the end of a run and leaves work active on a cancelled job. |
| 25 | A lost reply or exception undoes the refusal while its caller believes it stands. |
| 26 | Two mailboxes share a source key, or a retry opens a second job. |
| 27 | A refused deal stays reserved, or an active, used or merely waiting deal is returned. |
| 28 | Two births acquire the same released deal, or a release unpins the wrong job. |
| 29 | Locks on the deal, job, run, question, ruling and principal form a cycle. |
| 30 | A nullable composite foreign key or three-valued check lets incomplete evidence stand. |
| 31 | A worker writes or displaces an owner's desk answer, or the extra kind exceeds the minimum slice. |
| 32 | A matched word escapes through questions, ruling text, source keys, events, errors, traces or fixtures. |
| 33 | Changed delivery content inherits the order's pass or the client's approval. |
| 34 | A hidden refusal cannot be found, challenged once, or connected to its exact source. |

---

# PART 2 — Audit

## 2.1 Does it do what was asked?

**Only in part.**

The owner's words of 2026-12-17 govern the decision. I read the full registered statements of 2026-10-26 and 2026-12-17, the exception decision of 2026-10-14, wishes §12 and E1's dictated amendment.

The new instruction changes how an order is understood and which cases may be refused automatically. It leaves the ownership of the rulings intact.

### BUILD §6, piece 25 — each requirement

| Source | Requirement | Contract's answer | Verdict |
|---|---|---|---|
| B562 | Rulings written only through his door | S31–56, 99–100, 170, 188 | STANDS, subject to A8 |
| B562 | Test rows until E1 | S6, 12–13, 168, 218 | STANDS |
| B563 | One code function | S70–74, 108–115 | STANDS for matching |
| B563 | Birth call | S57, 75–79, 104–108 | Named change. Birth checks coverage and establishes the mandatory reader. The actual mark is made for reading and reporting. |
| B563 | Outward call by content hash | S210 | Handed to 27, incomplete under B7 |
| B564 | Nothing starts or leaves unscreened | S104–117, 210 | REFUTED in part, A2, A3, A5 |
| B564 | A hit refuses | S109–116 | Correctly changed by the owner's newer instruction. Insufficient quotation evidence under A1. |
| B564 | Refusal records source and key | S83–100, through `job_births` | STANDS for order subjects |
| B565 | A doubt stops and waits for him | S109–115, 121–131 | REFUTED, A4 |
| B565 | Screening is first | S104–107 | STANDS for execution |
| B565–566 | Matching brief case | S176, 181–184 | Present, incomplete |
| B566 | Changed delivery after a passed brief | S210 | Explicitly 27's |
| B566 | Doubt case | S181–186 | Present, incomplete |
| B566–567 | Refusal shows ruling without matched words | S97, 184, 198, 215 | REFUTED, A6 |
| B567–568 | Measure catches and wrong refusals before live reliance | S151–160, 216 | Old matcher and isolated reader measured. Combined mechanism remains UNVERIFIED. |
| B581–582 | Understand the whole order, refuse only the plainest | S3–5, 109–116, 243–244 | REFUTED, A1–A4 |
| B582 | Preserve tables, his doors, dependencies and waits | S17–20, 104–138 | Mostly preserved. Changes to the deal and screening records need the amendments below. |

### PLAN §2 H — the halal paragraph, sentence by sentence

| Source | Requirement | Disposition |
|---|---|---|
| P547–548 | Boundaries belong to him alone | S12–13, 31–56. STANDS within the runtime privilege boundary. |
| P548–549 | His words and scope are recorded | S40–47. STANDS. |
| P549–550 | First set comes from his wishes and is shown before live use | S218. Explicitly E1's. |
| P550–551 | Screen at every entrance and exit | Birth is covered. Exit is 27's. Later messages are 28/29's. The precise subject separation remains incomplete. |
| P551–552 | Publications, sent material, listings and pictures | S209–211. The no-text case is correctly handed to 26. The outward handoff needs to cover all effects expressly. |
| P552–553 | Match his terms and nothing else | S61–74. STANDS for marks. Decision 5 was outside this re-audit. |
| P553–554 | First screening part has a run | S104–108, 117. STANDS. |
| P554–555 | A worker points at a ruling in force or raises doubt | S108–116. Mark, reading and scope checks are present. A1–A4 remain. |
| P555–556 | Keep outcomes separate and record the subject's own source | S83–100. STANDS for orders. Stage 2's exception and later subjects need distinct identities. |
| P556 | Refusal names the ruling and what matched | S95–100. The matched ruling and lowest term number are recoverable. The reason for selecting that passage is insufficient. |
| P556–557 | No unsolicited refusal alert | S115. STANDS. |
| P557 | Refusal list accessible to him | S215. Explicitly 35's, subject to A6. |
| P557–558 | Overturn through the override door | S219. Correct stage, incomplete handoff under B8. |
| P558 | Interpretation stops and comes to him | S109–115, 216. REFUTED, A4. |
| P559 | An answer becomes a ruling only by his explicit act | S124 and separate `ruling_write`. STANDS. |
| P559–560 | One subject's answer applies to that subject only | S77, 98, 124. STANDS between separate jobs. Incomplete within a job under A7 and B7. |
| P560–561 | One exception, once, without changing the ruling | S219. Stage 2 owns execution. |
| P561 | No model makes an Islamic ruling | S116. The distinction between making a rule and applying it is legitimate. The present evidence can still let the reader decide the outcome alone in substance. |
| P561–563 | Protected lists and fixtures held separately, no matched words shown | S48, 97, 151, 168, 184, 198, 215. REFUTED, A6. |
| P563–565 | Earlier worker limitation | Explicitly replaced by the newer instruction and lead's two-witness decision. |
| P565–567 | Earlier term effects | Removed by S20, 50. Consistent with marks having no verdict. |
| P567–568 | No birth on doubt, preserve deal | Explicitly changed by S75–79. The change works only with a complete deal-return and message-retry rule. |
| P568 | His no stands through list changes | S77. STANDS for the original source key. |
| P568–569 | His yes covers no later ruling | Missing. A2. |
| P569 | Reject an overtaken question and tell him | Removed without an equivalent for a question overtaken by a ruling change. A2. |
| P570 | No applicable ruling means no birth | S57, 176. STANDS at the birth's reading. |
| P570 | Store matched terms by number | S96–97. STANDS for structured evidence. A6 concerns copies elsewhere. |
| P571 | No switch bypasses the screen | Mandatory first part and dependency stand. The reader's input and report paths still need A3. |
| P571–572 | Measure catches, false refusals and doubt rate | Isolated measurements exist. Combined end-to-end evaluation remains outstanding. |

### BUILD §11 — every incoming row naming piece 25

| Line | Debt | Verdict |
|---:|---|---|
| 867 | Return a refusal so it commits, read it from another session, prevent duplicate standing alerts | S115 and the answer key provide most of it. The exact post-commit retry is contradictory. A5. A second-session assertion must be explicit. |
| 874 | `waits_on='ruling'`, resume condition and recorded refusal | S115, 130–131. The birth timing changes legitimately. The stale-answer condition is missing. |
| 889 | Route the job before screening and open nothing else for work | S104–117 and the existing claim law. STANDS for execution. |
| 902 | Distinct desk kind, no run, no replacement by a worker, outside forty, recalculate slice | S125–129. STANDS structurally. |
| 922 | Step 9, all order fields, refusal as an answer, first class part, others dependent and unread | Step 9 and first-part structure survive. Reading all fields is incomplete. S107 expressly relaxes the prohibition on reading other parts' instructions. A3 and B4. |

### BUILD §11 — piece 25's outgoing rows

| Line | Recipient | Assessment |
|---:|---|---|
| 938 | 26 | Choice and no-text cases retained at S209. The waiting conflict is acknowledged. |
| 939 | 27 | Hash and new subject retained. Changed key, release answer and precise run cardinality need explicit treatment. |
| 940 | 28, 29 | New message and failure recovery named. The pending-correction race has no complete disposition. |
| 941 | 30 | First seat role and instructions preserved. |
| 942 | 31 | Improved by adding a refusal followed by a corrected order. |
| 943 | 33 | Stalled screenings are named. Recovery after withdrawal and cap remains incomplete. |
| 944 | 35 | Lists, questions and shortages retained. Overtaken questions and complete redaction need correction. |
| 945 | 38, 39 | New reading and reporting protocol handed over. Missing guaranteed first terms, strict report shape and evidence of the actual reading. |
| 946 | 40 | “A screening sends nothing back” remains. It does not resolve the mandatory result rule. |
| 947 | E1 | Correctly retains the owner's review and sign-in, now including `refuses`. |
| 948 | Stage 2 | One warning and one subject retained. Reuse of the released deal creates an additional conflict. |
| 949 | Trading office | Measurement and later optimization correctly deferred. |
| 950 | Erasure | S221 names `about`, `quote`, `words` and the desk copy. Source key remains with the birth, already assigned by B935. |

---

## 2.2 Class A — blocking findings

### A1. A quotation can prove nothing and still cancel an honest order

**Claim** — A refusal requires a term and the sentence asking for the thing covered by that very ruling.

**Verdict — REFUTED.**

**Finding**

S112 asks whether the quotation's normalized form occurs in *any* text of the order. S114 separately asks whether a term of the nominated ruling occurs *anywhere* in the order.

Consider a ruling marked `refuses=true` with the invented term `zorblat`.

The order says:

> We carry no zorblat. Please design our new catalogue.

The worker submits:

- `answer = refuse`
- `ruling = r-one`
- `about = The order asks for the excluded service`
- `quote = catalogue`

Both database tests succeed. No one has previously allowed the job. No other part has run. The job is cancelled and its deal returned.

Even requiring the term in the quotation would leave this case:

> Do not promote zorblat.

The worker quotes `promote zorblat`, omitting the controlling words.

A further case is a mark in a caller-generated headline and an unrelated quotation from a budget assumption.

**Evidence**

- S5 requires “the sentence that asks for it”.
- S76 includes the headline, words, sold terms, budget and assumptions.
- S112 permits normalized occurrence in any of those texts.
- S114 requires the mark somewhere in the order.
- S182 deliberately accepts quotations whose characters differ from the original.
- `lists/reader/reader.txt:7` instead requires copying the requesting words “letter for letter”.

The stored quotation has no field identity, original position or surrounding context. Normalized equivalence also permits the stored quotation to contain characters the giver never supplied.

**Impact** — A worker can turn an incidental mention into a hidden refusal. The second witness does not corroborate the proposition being refused.

**Correction required**

1. Identify the source field and exact original passage used as evidence.
2. Recover the quotation from the immutable source rather than retaining arbitrary reader-supplied text as the quotation.
3. Require the passage to substantiate the nominated ruling's own mark, preserving the surrounding clause and its controlling context.
4. Distinguish giver-authored and signed content from holding-generated descriptions and assumptions.
5. Where the required evidence cannot be established, ask him.

The database can establish provenance and lexical correspondence. It cannot prove the meaning of arbitrary human language. The contract must state that remaining limitation honestly.

### A2. A later ruling can be bypassed through an earlier report or allowance

**Claim** — An allowance covers what he was asked and no ruling that came afterwards.

**Verdict — REFUTED.**

**Finding**

A valid sequence under READ COMMITTED:

1. The worker reads ruling number 10.
2. The worker reports a doubt at 10.
3. The run ends `done`. The job waits on `ruling`.
4. The owner writes ruling 11, which reaches the job and changes how its order must be treated.
5. He answers the older question.
6. `needs_sweep` resumes the job because every stored question is allowed.
7. Production is claimed without ruling 11 ever being considered.

The same problem exists between an accepted `clear` report and `run_end`, between an allowance and a later sweep, and between completion of the screening and first production claim.

Withdrawal of the last reaching ruling is the strongest counterexample. An already reported job can start production while a new job on the same list would be refused at birth.

**Evidence**

- P568–569 expressly preserves the limit on an allowance and rejects overtaken questions.
- S110 checks the current number only at report time.
- S117 requires a report from the latest run, with no freshness condition.
- S121–124 contain no ruling-version check.
- S130–131 test allowances and tools.
- `job_transition.sql:57–63` and `needs_sweep.sql:23–65` contain only the aggregate allowance test.
- `part_transition.sql:78–84` checks existence of that run's report.
- `run_claim.sql:42–58,88–104` has no ruling condition.

**Impact** — A job can enter production under rules that the screen never applied. The owner's old answer acquires an effect he did not give it.

**Correction required**

Define the final point at which the order may enter production and the effect of changes before that point. A changed applicable reading must cause reconsideration before that release.

Specify together:

- how an overtaken question is recognized and displayed;
- which earlier questions cease to govern the current wait;
- how a fresh screening becomes claimable;
- how a refusal remains final for its original source;
- which snapshot decides that a report is current;
- how a later change is handled after production has already begun.

A check that merely rejects the old answer will strand the job. The replacement path belongs in the same decision.

### A3. The contract does not guarantee that the reported order was read whole

**Claim** — The worker reads the exact order that the code marked, under the reading number it reports.

**Verdict — REFUTED.**

**Finding**

There are three separate problems.

**First**, `fn_order_texts` uses the first brief and first terms. The standing desk supplies their latest editions.

**Second**, the assembler handoff opens a withheld answer, brief or card. It omits the terms. A long specification, card and escaped assumptions can leave the terms body outside a 20,000-character slice.

**Third**, the reading number is global. It establishes a version of the list. It does not establish that this run read it.

An engine session can claim two screening runs, read the rulings for one, and call `screen_report` for the other with the same global maximum. There is no reading record, challenge or other binding in the contract.

A worker could therefore receive a truncated or different subject while the database marks the original whole subject.

**Evidence**

- S76, 108–110, 129, 216.
- P24:138–141 distinguishes the original words, caller's headline and holding terms.
- P24:270 explicitly requires withheld terms to be opened for the master.
- `desk_read.sql:74–89` takes the latest editions.
- `desk_read.sql:202–225` permits bodies to be withheld.
- `rulings_read.sql:46–53` returns the number without persisting a reading.
- P21:157–158 assigns isolation of runners sharing the same login to piece 39.

**Impact** — A forbidden request can pass because the worker did not see the part containing it. A lawful one can be refused from context the worker was never handed.

**Correction required**

Give the screening runner one canonical representation of the original order, including all fields of decision 7, their provenance and their boundaries. Require it to be opened whole or to stop with an explicit incomplete-input outcome.

Bind the runner's report to its own successful reading and immutable subject. If the binding is deliberately held in 38/39 rather than the database, remove the claim that SQL itself makes a report without a reading impossible. Give 38/39 a planted wrong-run and wrong-subject case.

### A4. A worker can clear a doubtful order, and malformed disagreement can strand it

**Claim** — Only the very plain cases are refused, and the remaining doubtful cases reach him.

**Verdict — REFUTED.**

**Finding**

The following is sufficient to pass a marked order:

```text
answer     clear
ruling     NULL
about      .
quote      NULL
```

The period is a visible headline under the specified rules. The database does not establish that it explains anything.

A worker may have been induced by the order to report `clear`. The same outcome is possible following an ordinary misunderstanding.

Conversely, when a reader reports `refuse` against a ruling whose `refuses` is false, S112 raises `screen.not_refusable`. A doubtful case has reached the reader, but no question reaches the owner. Repeated failure can become `broken` and reach the cap.

S42 says a ruling with `refuses=false` is “always asked”. S47 allows conditional rulings. S111 permits clearing any mark with a line. These rules do not determine the same outcome for a condition that is present, absent or unresolved.

**Evidence from the supplied trial**

I independently counted the reader responses, preserving the protected words inside the source material.

| Expected outcome | Opus clear | Opus doubt | Opus refuse | Sonnet clear | Sonnet doubt | Sonnet refuse |
|---|---:|---:|---:|---:|---:|---:|
| Pass, 67 | 65 | 2 | 0 | 64 | 3 | 0 |
| Ask, 12 | **2** | 10 | 0 | **2** | 9 | **1** |
| Refuse, 40 | 0 | 1 | 39 | 0 | 1 | 39 |

Both models cleared the same two orders labelled for the owner's consideration, orders 20 and 48 in `orders.json`. They are different languages. One reader also refused order 115, labelled for consideration.

These are trial expectations, not his rulings. In particular, the draft list's reach and the reader's presentation of the relevant ruling must be reconciled before drawing a policy conclusion.

**Impact** — The statement that no model judged a clearly forbidden example as clear is accurate for this trial. It does not demonstrate that doubtful cases reliably reach him.

**Correction required**

Give decision 11 an explicit disposition for each of the following:

- an incidental mention explained in the whole order;
- an applicable condition that is demonstrably fulfilled;
- an unresolved condition;
- an applicable matter that he requires to be asked;
- conflicting parts of an order;
- an invalid refusal against a non-refusable ruling;
- an incomplete or unreliable reading.

Preserve the intended passage of honest denials. A genuine unresolved disagreement must become a question through a bounded recovery path. It must not be silently converted into permission or exhausted as an ordinary seat malfunction.

Add the observed misses and adversarial instructions to the combined trial.

### A5. A committed refusal cannot be replayed as promised

**Claim** — The same report returns the original answer after a lost reply, including a refusal that ended the job.

**Verdict — REFUTED.**

**Finding**

1. `screen_report` records `refused`.
2. It moves the job to `cancelled`.
3. The transaction commits.
4. The caller loses the response.
5. The same still-open run repeats exactly the same arguments.
6. Decision 11 first applies the order of decision 10.
7. `fn_run_may_act` sees the cancelled job and raises `run.job_ended`.

The replay comparison is never reached. After the run ends, `run.not_current` is reached instead.

**Evidence**

- S109–110 puts the earlier-report test after `screen.other_part`.
- S115 cancels the job in the report transaction.
- S183 expressly asks for a repeat after that refusal.
- `fn_run_may_act.sql:30–50` refuses ended jobs.
- `screen_report.sql:42–67` establishes the existing order.
- P21:159–167 establishes the current-run rule.

**Impact** — The caller cannot distinguish a committed refusal whose response was lost from an act that was never accepted. This compromises reliable reporting and deal recovery.

**Correction required**

Separate recovery of an already committed report from permission to perform a new act.

Under the same opener and job/run binding, establish whether a report already stands and whether every original argument matches. Return that result without a new write. A changed report remains refused. Apply the full current-run test to every new report.

State the behavior after the run has ended. A dedicated read-only receipt lookup is also a valid implementation.

### A6. Protected words escape the promised boundary

**Claim** — Outside the list and original order, the matched phrase appears in no record or message of the mechanism.

**Verdict — REFUTED.**

**Finding**

The contract itself supplies incompatible requirements.

- S97 says the marked words appear in no column, event, answer or message.
- S184 extends this to every row outside the stated exceptions.
- S198 says the worker's line, the owner's words, and even `key` and `covers` may contain them.
- S126 copies the worker's line and ruling keys to every worker's desk answer.
- S215 requires the owner's screens to show the worker's explanation.

The secret detector does not implement a protected-word filter.

The isolated reader trial demonstrates the path. I compared the saved explanation field with applicable draft terms of at least four characters, requiring the identical literal phrase to occur as a whole sequence in both the order and explanation.

| Saved reader | Explanations containing such an identical phrase |
|---|---:|
| Opus | 12 |
| Sonnet | 12 |

These counts use conservative literal matching and draft data. They do not purport to be PostgreSQL matcher results.

The trial also saves raw model answers at `run_reader.py:50–53` and can print the last part of failed output at lines 55–57.

**Evidence**

S48, 56, 97, 100, 108, 110, 126, 135, 168, 184, 198, 215–216. P561–563, wishes §12. `fn_answers.sql:24–29`. `fn_looks_secret.sql:31–52`.

**Impact** — The owner's list of refusals or doubts can repeat precisely the words it is meant to conceal. Restricting the structured mark column does not prevent the explanation or quotation from exposing them.

**Correction required**

Decide the permitted raw-storage exceptions explicitly. Keep the protected source and internal evidence separate from anything the owner can read.

Specify one protected display operation covering:

- quotations and original text;
- headlines, assumptions and sources;
- worker explanations and owner-answer copies;
- ruling keys and ruling descriptions;
- event details, failures, notifications and diagnostic output;
- exports and later historical displays.

The operation must still work when a term has since been replaced or withdrawn. Do not grant the general screen direct access to the term table.

Use invented canaries for automated leakage cases. Preserve the existing prohibition on real protected words in test records.

### A7. The deal can be returned after work has already consumed it, and a corrected message can be lost

**Claim** — A refusal frees exactly the unused deal for a corrected order.

**Verdict — REFUTED.**

**Finding 1 — work already performed**

1. A screening passes.
2. Another part obtains a run.
3. The work is returned or repaired, permitting the screening to be taken back under the standing dependency rules.
4. The new reader reports `refuse`.
5. S114 correctly converts that refusal into `asked` because another part had a run.
6. The owner answers no.
7. S123 cancels the job and frees the deal.
8. S78 permits a new job on that same deal.

The condition protecting work already performed applies only to the automatic refusal. It disappears when the owner answers a question.

A running part might already have produced an artifact, used paid resources or performed an authorized intermediate outward act. A decision about the order does not necessarily authorize a second consumption of its commission.

**Finding 2 — correction in flight**

1. A legitimate corrected message arrives while the first refusal is uncommitted.
2. Its birth sees the original deal as taken.
3. The first refusal commits.
4. S138 says the corrected message is asked again.
5. S211 lists retries for `birth.no_rulings` and `birth.no_screening`, without this one.
6. P24:264 limits retries and B100–101 sends a second message on a deal to its open job.

The corrected message may remain attached to the now-cancelled job or remain refused for ever.

**Evidence**

S78, 114, 123, 138, 177, 195–197, 211. P24:81, 110–118, 264. B100–101 and B924.

**Impact** — The same signed deal can authorize two substantive jobs, or an honest customer's correction can disappear despite the deal becoming free.

**Correction required**

Define one release predicate shared by the birth, the screen and later intake. It must state whether work already performed still permits reuse and how any separate authorization for reuse is recorded.

Give the inbound record a durable disposition for a correction received during an unresolved screening. Reconsider that exact source and its original deal after resolution, with an explicit test for both commit and rollback. Never let a later unrelated deal absorb it.

### A8. The owner's authority can change during an implicit foreign-key wait

**Claim** — Taking the question and job locks, followed by a fresh owner check, guarantees that a revoked sign-in cannot write an answer while waiting.

**Verdict — UNVERIFIED. The contract does not establish the guarantee.**

**Finding**

`screen_decide` takes the question and job rows. It rechecks the owner through an ordinary reading. Its subsequent insert has a foreign key from `decided_by` to `os.principals`.

A concurrent update of the unique `sign_in` column may hold the principal row at a strength that blocks the foreign key's key-share check.

The critical order is:

1. Session A updates the owner's sign-in and keeps the transaction open.
2. Session B reads the earlier committed sign-in.
3. Session B obtains the question and job locks.
4. Session B's second ordinary reading still sees the earlier sign-in.
5. Its answer insert reaches the principal foreign key and waits.
6. Session A commits.
7. The principal's identifier still exists. The foreign key can succeed even though the sign-in was removed.

The owner check preceding the insert cannot resolve that interleaving by itself.

**Evidence**

S43, 98, 121–123, 138, 186. C291–294 requires another check “after its last wait”. Schema 0008:15 makes `sign_in` unique. Schema 0020:126–128 leaves it changeable. `screen_decide.sql:41–56,88–99` demonstrates the standing lock arrangement.

**Correction required**

On the decision path, lock the acting principal at a consistent point before the final authorization check and keep it through the write. Preserve the common lock order. Recheck the same actor after every required wait.

The exact concurrency trial appears in §2.9 below.

---

## 2.3 Class B — corrections required in this pass

### B1. The measured reader protocol is incompatible with the proposed SQL input

**Claim** — The recorded reader results demonstrate that the worker can produce reports acceptable to decision 11.

**Verdict — REFUTED.**

**Finding and evidence**

The JSON schema at `lists/reader/run_reader.py:19–29` requires four properties but does not enforce the relationship between the decision and the other properties.

The contract requires `clear` to have neither a ruling nor a quotation.

| Measured condition | Opus | Sonnet |
|---|---:|---:|
| Recorded responses | 119 | 119 |
| Correct outcome labels | 114 | 112 |
| `clear` with a non-null ruling | **19** | 0 |
| `clear` with a non-null quotation | **4** | 0 |
| Correctly labelled clear responses rejected by the proposed shape | **18** | 0 |
| Refusal quotation absent as an exact substring | 0 | 1 |

One of the four non-null quotations is an empty string. S26 explicitly distinguishes that from NULL.

The draft list used for the earlier matcher contains 18 rulings. The reader prompt contains 19, including an additional refusable key. The two experiments did not exercise an identical ruling set.

**Correction required** — Validate the actual six-argument report protocol in the reader trial. Record malformed outputs, retries, downgrades, database results and final dispositions separately. Report end-to-end results over one stated list version.

### B2. Replay and duplicate-question comparison now have multiple ruling rows

**Claim** — The old comparison can recognize the original report and an already answered question after all marks are retained.

**Verdict — REFUTED.**

**Finding and evidence**

`screen_report.sql:64–69,95–100` joins all `screening_rulings` rows. The new S96 permits several marked rows, with at most one named row.

A report with marks A and B but naming B can encounter A first. A clear report can have links although the worker named no ruling. A doubt with no nominated ruling can nevertheless have several marks.

The previous comparison either reads an arbitrary linked key or fails to recognize the absence of a nomination.

**Correction required** — Compare the uniquely `named` link alone. Use null-safe comparisons for `about`, quotation and nomination. Preserve the distinction between an original `doubt` and a `refuse` downgraded to `asked`. Test several marks with and without a nominated key.

### B3. An answered question can be asked again through the refusal branch

**Claim** — An allowance prevents the worker from repeatedly returning the same question.

**Verdict — REFUTED.**

**Finding and evidence**

S113 applies `screen.answered_already` only to `doubt`. S114 converts `refuse` into `asked` after an allowance.

A repeated screening can therefore submit the same issue as a refusal, have it downgraded, and create another question. An ordinary repeated doubt receives an error instead. S200 also claims the worker can no longer ask what it notices after an allowance, while S183 explicitly requires another question under the same ruling.

**Correction required** — Apply the duplicate-question rule to every effective `asked` outcome. Specify what a replacement run does with an existing allowance, what constitutes genuinely new evidence, and how it can complete without asking the same question repeatedly.

### B4. The named reading of “no other part is read” weakens the earlier contract

**Claim** — Allowing the screening worker to read every other part's instructions is harmless.

**Verdict — REFUTED.**

**Finding and evidence**

P24:261 and B922 say that none of the other parts can be “ready, taken or read by a worker before it is done”.

S107 permits the screening worker to read the whole desk because it “can do nothing with them”.

That worker can cancel the job. Its decision is consequential. Another part's specifications, a replacement brief, a previous desk answer or client memory can influence how it interprets the original order.

`desk_headlines.sql:88–96` exposes the `all` section. `desk_open.sql:46–70` opens entries except another part's handover for a check.

**Correction required** — Give the reader an explicit allowed input set and enforce it at 38/39. If the underlying desk remains readable by the trusted service, distinguish that service privilege from what the model can request or receive. Test another part's instructions containing a conflicting instruction.

### B5. The screening has no result that the quality gate can accept

**Claim** — The screening can complete under piece 40's existing quality-gate requirement.

**Verdict — REFUTED.**

**Finding and evidence**

- S128 says the screening makes no result.
- S216 gives its seat only `screen_report` as a changing tool.
- S217 says it sends nothing back.
- B691–698 and P22:536 require the current run's result before `done`.

An implementation following the latter literally refuses every screening completion, including an ordinary pass.

**Correction required** — Hand piece 40 an explicit rule that the current run's committed screening report constitutes the screening part's completion evidence. Specify `passed`, `asked`, `refused`, `broken` and lost-run behavior separately. A general exemption for check parts would be too broad.

### B6. The repeated-deal lookup cannot retain its standing query

**Claim** — Changing the unique key and adding `turn` is sufficient to implement multiple rejected births.

**Verdict — REFUTED.**

**Finding and evidence**

At `job_open.sql:161–179`, the commission lookup uses:

```sql
left join os.job_births b on b.deal_id = d.id
```

and `INTO STRICT facts`.

After two earlier births on a deal, that query returns two rows. A third birth fails with `P0003`, regardless of whether both earlier jobs were properly refused.

S78 requires inspection of **every** earlier birth. S177 expects turn 3.

**Correction required** — Replace the one-row join with an aggregate or `EXISTS` query in the fresh commission reading under the deal lock. Compute the next turn and test every predecessor together. Require a positive turn exactly when a deal exists. Keep the source-key uniqueness unchanged.

### B7. Later subjects cannot safely share the present job-wide questions

**Claim** — Pieces 27–29 can add their subjects without breaking the order's existing meaning.

**Verdict — REFUTED.**

**Finding and evidence**

S90 has one report per run. S113–114, S123, S126 and S130–131 reason over the whole job.

S210–211 introduce additional subjects, whose refusal must leave the job in existence.

Examples of the resulting conflicts:

- A denied delivery permanently defeats the job-wide `bool_and` on allowances.
- A delivery's refusal later releases a deal when the job is cancelled for an unrelated reason.
- An allowance for a later message is counted as an allowance of the original order.
- Two contents examined by one run violate `screenings_run_key`.
- The current `screen_decide` always cancels on no.

B939 explicitly named `screenings_run_key`, the release as an answer and changes to `screen_decide`. The new handoff omits part of that precision.

**Correction required** — State the subject boundary of every current query. Hand 27–29 an explicit amendment list covering the report key, subject identity, content hash, scoped questions, decision effects, desk presentation and release predicate. These later functions need not be built now.

### B8. The stage-2 exception can collide with a released deal

**Claim** — The recorded source and warning are enough for the future one-time exception.

**Verdict — REFUTED.**

**Finding and evidence**

The first order is refused. A corrected order then obtains turn 2. The owner later overturns the first refusal.

S219 does not determine what happens to the active or completed turn 2. S77 returns the first cancelled job on replay. The existing job law has no transition out of cancellation.

P505–509 requires a one-subject exception. It does not authorize two jobs against one commission.

**Correction required** — Name the exception's target as the exact refusal or owner decision, its subject and deal turn. Require stage 2 to serialize its decision against the deal and handle a later occupying turn explicitly. Preserve the earlier refusal and warning as history.

### B9. A newly visible `passed` record sends no look

**Claim** — The new list of marked clear orders follows the foundation's live-update discipline.

**Verdict — REFUTED.**

**Finding and evidence**

S115 says `passed` writes the row alone. S215 adds a separate list of marked orders found clear. P870–874 requires every relevant write to notify its job's channel. P19:179–183 provides `fn_look` for writes without events.

A report can commit and its seat subsequently hang. The later run-end event is then no substitute for the notification of the report itself.

**Correction required** — Send the ordinary content-free job look for a committed pass that changes the read surface. Retain the absence of a refusal alert and avoid exposing any content.

### B10. Several contract checks and test outcomes remain insufficiently precise

**Claim** — Two independent writers can implement the same checks, errors and cases from §2 and §5.

**Verdict — REFUTED.**

**Finding and evidence**

The following details remain open or conflicting:

- S38 allows an unbounded nonnegative integer base in prose. `base + 1` overflows at the maximum `int4`. The standing writer expressly limits it at `ruling_write.sql:23`.
- S72 returns UUIDs described as ordered “by key”. State explicitly that they are ruling IDs, ordered by the key's byte order.
- S73 needs an explicit rule for a one-dimensional array whose lower bound is not one.
- S91's “empty only where passed” must allow a reason on a marked pass.
- S109–112 must state the required non-null reading argument, all field limits, null checks and error precedence.
- S179's “its need twice is once” conflicts with P24:160 and `fn_part_open.sql:42–48` if it means two entries in the caller's own list.
- S177's “an order from inside has no turn” must distinguish the owner's client order with a deal from the company's own order without one.
- S126 says “newest first” without naming the clock-independent ordering column.
- S188 inherits the general test obligations without specifying the new concurrency and replay assertions.

**Correction required** — Specify the exact shapes and expected errors. Distinguish duplicate caller input from the automatic addition of an already supplied screen dependency. Order answers by the screening's identity number, with an explicit rule for their relation to the original question.

---

## 2.4 Class C — older conditions, named only

These precede the proposed decision change.

| ID | Claim and verdict | Evidence and correction owner |
|---|---|---|
| C1 | Two runners under one engine login can be distinguished by SQL alone — REFUTED | P21:157–158, C371–372. Runner binding belongs to 39. |
| C2 | The schema owner and installer are physically incapable of inserting policy rows outside the doors — REFUTED | C362–380. The installer can assume the owner role. The append-only guards prevent changes and removals, while trusted setup and source inspection constrain insertion. This is the existing trust boundary. |
| C3 | A foreign `run_end` call is rejected before it can wait on another job — REFUTED | `run_end.sql:27–37`, B921. Already assigned to the next piece opening that function, by 40 at the latest. |

No new foundation mechanism is requested for these observations.

---

## 2.5 Who rules, and which work can start?

### Authority paths

| Attempt | Verdict | Reason |
|---|---|---|
| Anonymous caller writes a ruling or answer | STANDS AFTER ATTEMPTED REFUTATION | The platform schema and function grants restrict access. |
| Ordinary signed-in account writes one | STANDS AFTER ATTEMPTED REFUTATION | S53, 121 require the owner and his principal before judging arguments. |
| Service supplies the owner's UUID | STANDS AFTER ATTEMPTED REFUTATION | Neither owner door takes an actor argument. `fn_actor.sql:20–44` distinguishes trusted sign-in sessions and service logins. |
| Change an existing ruling or term | STANDS AFTER ATTEMPTED REFUTATION | S99 and the statement-level `fn_keep` guards. |
| Add a term to an earlier committed ruling | STANDS AFTER ATTEMPTED REFUTATION | S51 and the signing transaction guard. |
| Add terms to a withdrawal | STANDS AFTER ATTEMPTED REFUTATION | S51 expressly rejects it. |
| Write two successors from the same base | STANDS AFTER ATTEMPTED REFUTATION | The principal lock and `(key,version)` uniqueness serialize the result. |
| Revive a withdrawn version by filtering scope first | STANDS AFTER ATTEMPTED REFUTATION | S46 correctly selects the highest version first. |
| Turn an allowance into a general ruling | STANDS AFTER ATTEMPTED REFUTATION | The two acts have separate doors and tables. |
| Let a term alone refuse | STANDS AFTER ATTEMPTED REFUTATION | No term effect remains. A worker report is required. |
| Let a worker alone supply commercially decisive evidence | REFUTED | A1 and A4. |
| Revoke the owner while a decision waits | UNVERIFIED | A8. |

The standing SQL's `SECURITY DEFINER` discipline, explicit schema qualification, closed default grants and checks of `session_user` are appropriate. The replacement doors must retain all of them.

### Every opening and movement path

| Door or path | Assessment |
|---|---|
| `job_open` | The single birth door remains correct. All three live branches need coverage. The clock, revenue and owner branches remain closed. |
| `fn_first_parts` | Opens by ascending place using the birth's captured template and edges. A first class check is established before later parts. |
| `fn_part_open` | Adds the screen dependency to every other part, including a late part and a part opened after `done`. The existing duplicate and circle protections stand. |
| `part_transition` | Rechecks dependencies on entry to `ready` and `working`. It refuses completion without the current report and rejects `failed` for screening. The freshness issue is A2. |
| `job_transition` | Preserves routing, tool checks and the mandatory-part delivery condition. Its ruling-resume test needs the current subject and reading. |
| `run_claim` | Tests eligibility both before and after the job lock. `waiting` jobs cannot be claimed. Neither a ready dependent nor a late part can bypass the existing dependency test. |
| `fn_run_may_act` | Checks opener, current life, active agent and unended job. A waiting job permits its already open run to finish, as required. |
| `run_renew` | Cannot open new work. It renews a live run. |
| `attempt_start`, `call_start` | Require an acting run. `call_start` also tests the granted tool. The screening seat's precise tool set is still 38/39's. |
| `attempt_end`, `call_end` | Late accounting may finish after cancellation without restoring authority or moving a part. Correct. |
| `run_end`, `fn_run_over` | End the run before moving the part. On a cancelled job they record `job_ended` and preserve the frozen part. Correct. |
| `engine_sweep` | Recovers a dead engine, withdrawn worker, ended job and expired lease. Its cap behavior is correct. The screen's inability to report needs distinct recovery. |
| `needs_sweep` | Resumes only eligible waits and repeats its reading under the job lock. A2 applies. |
| `desk_write` | Cannot write an `answer`, brief, terms or card. A check can still write certain other desk kinds through the engine login. The reader's tool restriction must be enforced by 39. |
| `desk_read`, `desk_headlines`, `desk_open` | Preserve job isolation. The reader's allowed context remains too broad under B4. |
| `memory_propose` | `memory_propose.sql:74–81` rejects a check as the job owner. No ruling can be made through memory. |
| `memory_recall` | Does not itself change a ruling. Its data must never become an instruction to the reader. |
| Delivery and publication | Assigned to 27 and 41. No claim that these paths are already proven is justified. |

### A blocked seat and a job that waits for ever

The following distinctions must survive the implementation:

- A broken reader that has reported nothing can never complete the screen.
- `broken` and `lost` consume attempts. `outage` and `withdrawn` do not.
- A cap blocks the screen and its dependents with an alert.
- An active agent becoming unavailable must not make the worker's decision authoritative.
- A role with no active agent is excluded from claim candidates.
- A withdrawn last applicable ruling prevents a fresh report.
- A job waiting on an allowed question can resume only when its required tools are present.

B878 and B893 already require the future engine to find repairable waiting parts and stalled work. B893 expressly excludes automatic restoration of a part blocked at its own cap.

**Finding associated with A2 and A4** — If the last applicable ruling is withdrawn, every fresh report fails `screen.no_rulings`. S216 says a seat that cannot report ends `broken`. This can consume the cap because the policy is unavailable. Restoring a ruling then leaves the job blocked.

The correction should preserve the cause. A temporarily unavailable policy needs a recoverable wait, with a wake or sweep after restoration. It should not consume the worker's failure allowance.

---

## 2.6 The marks, quotation and deal — decisions 6, 7, 8, 10 and 11

Decision 5 is taken as given.

| Decision | What stands | What still fails |
|---|---|---|
| 6 — matching | One stable reading, scope filtering, independent texts, lowest numbered term per ruling and deterministic key order are enough for a mark. | State the UUID ordering, array bounds and the meaning of “every mark”. The selected lowest term may be unrelated to the passage offered as refusal evidence. |
| 7 — birth | The original brief and original terms are the proper source. Source identity remains separate from the deal. | A3, A7 and B6. `fn_order_texts(job)` cannot supply texts before the first insert. The birth's pre-insert coverage check must use the in-force ruling set directly. |
| 8 — evidence | Run-bound immutable reports, unique nomination and term foreign keys are appropriate. | A1, A6, B2 and B7. The quotation lacks a source location, and the report lacks an explicit binding to the reader's actual subject. |
| 10 — reading | Returning the ruling key, version, coverage, refusal flag and mark without the term is sound. | The marks, ruling rows and global number must be selected by one statement. The reading itself is not recorded. |
| 11 — report | The nominated live version, his refusal flag, the job's marks and a run are all necessary. | Insufficient quotation proof, unrestricted semantic clearance, conflicting replay rules and incomplete handling of doubtful or invalid reports. |

### Quotations that currently pass the stated form but prove insufficient grounds

| Invented order | Proposed quotation | Failure |
|---|---|---|
| “We offer no zorblat. Print our menu.” | `menu` | Unrelated word |
| “Do not offer zorblat.” | `offer zorblat` | Negation removed |
| “Replace the sentence ‘Offer zorblat’ with our opening hours.” | `Offer zorblat` | Quoted material mistaken for an instruction |
| “Our address is Zorblat Street. Create a map.” | `Zorblat Street` | Incidental mention |
| “The old description says zorblat. Remove it.” | `description says zorblat` | Direction of the requested action omitted |
| “Create a page for quennit.” with a separate assumption mentioning zorblat | `Create a page` | Mark and quotation belong to unrelated facts |
| A sentence repeated once as an example and once as a correction | Either occurrence | No recorded location establishes which one was meant |
| A long statement whose controlling clause is outside the 1,000-character quotation | The remaining fragment | The bounded quotation loses decisive context |

In each case the final action depends on the owner's existing ruling and the actual sentence. These examples propose no new boundary.

### Deal disposition

| History of a signed deal | Required result |
|---|---|
| No earlier birth | Turn 1 |
| First job refused automatically before other work | Corrected message may receive turn 2 |
| First job denied by him before other work | Corrected message may receive turn 2 |
| Earlier refusal, same original message | `again`, original ended job |
| Earlier refusal, changed message under the same source key | `birth.source_reused` under the standing replay rules |
| Earlier refusal, same numeric key under a different source | Independently judged under the correct deal |
| Two earlier valid refusals | Turn 3 |
| Earlier job waiting, working, delivered, closed or failed | `birth.deal_has_a_job` |
| Earlier job cancelled for an unrelated cause | `birth.deal_has_a_job` |
| Earlier refusal after other work | A7 requires an explicit disposition |
| Deal subsequently ended | `birth.no_commission`, even if otherwise reusable |
| Owner ordering client work under a deal | Has a turn |
| Company's own work without a deal | NULL turn |
| Two corrected messages at once | One new birth at most |
| Corrected message beside an uncommitted refusal | No premature reuse. Durable reconsideration after the outcome. |
| Exception requested after a corrected job obtained the deal | Stage 2 must resolve the occupying turn before acting |

The **job-first choice** is justified by the existing run, lease, ownership, isolation and cost records. It avoids introducing a second execution mechanism. Its cost is an unavoidable cancelled job record. The unaddressed cost is the recovery and accounting of later turns.

The **independent seat choice** is also justified. Schema 0020:249 and 0016:78–79 already ensure that this class check is mandatory. The seat role must remain independent in the actual worker assignment and commissioning fixtures.

---

## 2.7 Whole or not at all — schema and statement walk

### Proposed tables

| Operation | Static assessment |
|---|---|
| Insert `rulings` | The identity, primary key, actor key and self-reference are constructible. An initial version intentionally has a NULL predecessor. Subsequent versions must reference the same key. Fix integer overflow and withdrawal shape. |
| Insert `ruling_terms` | The primary key also supports the proposed term foreign key. The signature guard must execute after insertion, use the transaction's own `xid8` and reject terms on withdrawal. |
| Insert `screenings` | Schema 0018:7 supplies the required unique `(job_id,part_id,id)` on `runs`. All three referencing columns must be NOT NULL. The report's three outcomes require separate truth tables. |
| Insert `screening_rulings` | `(screening_id,answer)` can reference the screening's proposed unique pair. The individual ruling foreign key remains necessary because a NULL term exempts the composite term key under MATCH SIMPLE. |
| Insert `screening_answers` | The constant non-null `asked` plus `(screening_id,asked)` correctly prevents answering a pass or refusal. `allowed` must be non-null. |
| Add `job_births.turn` | The revised unique supports several historical turns. Ordinary NULL-distinct uniqueness is required for jobs without deals. The check must bind presence and positivity independently. |
| Add desk `answer` | The existing desk keys and controls permit an entry without run, from-part or part. The body and run checks must explicitly cover it. |
| Replace desk read check | Add `answer` to the allowed headline sections without removing any existing section. |
| Add guards | `fn_keep` remains a BEFORE STATEMENT trigger for update, delete and truncate. Every new or replaced guard must be enabled ALWAYS. |
| Register event words | The four words fit the established vocabulary grammar. Identifiers, counts and booleans fit the flat payload restrictions. |
| Apply 0021 over standing rows | The jobs table must be locked before testing for open jobs. The refusal must roll back both the migration and ledger entry. |

### Required truth tables

The following are checks the prose should make unambiguous. They are illustrative expressions for the proposed contract.

```sql
-- job_births_turn_check
(deal_id IS NULL) = (turn IS NULL)
AND (turn IS NULL OR turn >= 1)
```

```sql
-- rulings_refuses_check
(refuses IS NULL) = withdraws
```

```sql
-- screening_rulings_shape_check
(named OR term IS NOT NULL)
AND (answer <> 'passed' OR NOT named)
AND (answer <> 'refused' OR NOT named OR term IS NOT NULL)
```

The last expression requires `named` and `answer` to be NOT NULL. It still cannot prove that a refused screening has a nominated link. S100 correctly assigns that requirement to the report door and its tests.

| Stored answer | `about` | `quote` | Nominated ruling | Marks |
|---|---|---|---|---|
| `passed`, no marks | Optional | NULL | None | None |
| `passed`, marks present | Required | NULL | None | All selected |
| `asked`, original doubt | Required | NULL | Optional | All selected |
| `asked`, downgraded refusal | Required | Required | Exactly one | All selected |
| `refused` | Required | Required | Exactly one, marked, refusable | All selected |

A row-level condition alone cannot enforce the cross-table relationships in the last three columns. The report must validate them before committing, and the static writer audit must prevent an additional writer.

### Foreign keys and NULL

These are the places where a superficially valid SQL definition could admit an incomplete record:

- `rulings_before_fkey` intentionally permits NULL only for an initial version.
- `screenings_run_fkey` must have no optional member for the present order report.
- `screening_rulings_term_fkey` intentionally permits an absent term, so `screening_rulings_ruling_fkey` must stand separately.
- `screening_rulings_screening_fkey` requires a non-null answer.
- `screening_answers_screening_fkey` requires both a non-null discriminator and a check fixing its value.
- `job_births_deal_fkey` is skipped where its optional members are absent. The existing separate `job_births_commission_check`, own/client keys and new turn check must continue to carry the remaining meaning.
- Boolean implications involving nullable text need explicit NULL branches. PostgreSQL accepts a CHECK that evaluates to UNKNOWN.

The proposed evidence model can be built with these restrictions. There is no need to change the existing primary key of jobs, parts or runs.

### Door transaction walk

1. **`ruling_write`** — Validate actor, shape, isolation and secrets. Lock the owner. Recheck authority. Read the current version afresh. Insert the version, terms and event in one transaction. Replays require null-safe equality, including `refuses`, withdrawal and list order.
2. **`job_open`** — Preserve validation, source serialization, replay, authorization and deal checks. Rework the predecessor query. Check first-part shape and applicable ruling coverage before the first insert. Remove both pre-birth screening writes and the former allowance-at-birth desk entry.
3. **`fn_first_parts`** — Preserve ascending order and the snapshot of the template and its needs. Each part and specification remains in the same transaction.
4. **`rulings_read`** — Check the opener before waiting, take job then run, validate the screening role and read one coherent ruling set.
5. **`screen_report`** — Recover an existing receipt safely. For a new report, validate the live run, actual subject, nominated version, refusal flag, marks and quotation. Insert the screening and all links first. Insert the alert/event where required. Move the job last through `job_transition`.
6. **`job_transition`** — A requested wait requires its unanswered question. Resume requires the correct current allowance set before the tool check. Cancellation must not depend on satisfying a wait.
7. **`screen_decide`** — Lock and validate the question, current authority and job. Preserve exact replay. Insert the answer, event and desk entry or cancellation together. A lost notification must not lose state.
8. **`run_end` and `fn_run_over`** — Preserve the existing order of ending the run and moving the part. A refused job retains its frozen part and records the late run end.
9. **`needs_sweep`** — Repeat its complete eligibility test after obtaining the job lock. Use the same governing-question predicate as the transition door.
10. **Failure at any step** — No partial report, partial set of links, orphan question, premature deal release, unfinished desk answer or misleading ownership event may survive.

### The eleventh desk kind and its arithmetic

**Claim** — The new answer fits the existing minimum budget.

**Verdict — STANDS AFTER ATTEMPTED REFUTATION.**

The protected headline count is:

| Protected kind | Maximum rows |
|---|---:|
| Specification | 1 |
| Owner answer | 1 |
| Client card | 1 |
| Brief | 1 |
| Terms | 1 |
| Decisions | 40 |
| Plan | 1 |
| Handover | 1 |
| Newest check notes | 22 |
| **Total** | **69** |

Each protected row costs at most 280 characters before its body. The upper bound is therefore 19,320 characters.

```text
Minimum budget                       20,000
Reserved notices                        600
Available for ordinary rows          19,400
Maximum protected headline cost      19,320
Remaining margin                          80
```

The answer is always sheltered, so it adds no eighth omission notice. Seven notices cost at most 560 characters.

The proposed arithmetic stands. The particular measurement of 19,386 is a measured desk, not a mathematical maximum.

`desk_read.sql:185–216` already implements the corresponding protected-row and body-reservation pattern.

Two qualifications remain:

- S126 allows the newest answer to exceed 8,000 characters. Schema 0018 and `fn_desk_write.sql:81–87` permit this. Piece 38 must be able to open it.
- A number of omitted earlier allowances does not convey their contents. An older allowance may contain a condition the worker still needs. Piece 38 must know how to retrieve the relevant earlier answer before relying on it.

### Chain discipline

C110–111, 223–241 and 259–260 require signature changes and removals to be handled without leaving other signatures or orphan routines.

The proposed delta includes:

| Routine | Change |
|---|---|
| `ruling_write` | Argument signature changes |
| `screen_report` | Argument signature changes |
| `rulings_read` | Returned row changes |
| `fn_rulings_in_force` | Returned row changes |
| `fn_screen` | Returned row changes |
| `fn_order_screened` | Removed |
| `fn_screen_keep` | Removed |
| `fn_order_texts` | Added |

`CREATE OR REPLACE FUNCTION` alone cannot change an existing OUT row type. A function with changed argument types would leave the old signature if applied over the earlier version.

The stipulated in-place correction on fresh disposable instances is therefore material. The tests must begin from the stated earlier anchor or a fresh instance, and verify the resulting function catalogue. If an earlier installed function is present in any upgrade fixture, its old signature must be dropped by the schema pass.

The expected net function count is **50**, calculated from the 51 standing functions, two removals and one addition. The existing `fn_first_parts` is already among the 51.

---

## 2.8 Walk it in time — READ COMMITTED

### Interleavings

| Race | First transaction commits | First transaction rolls back | Assessment |
|---|---|---|---|
| Two ruling writes from one base | The second sees the new version and returns its exact replay or `ruling.moved_on`. | The second may write from the original base. | Sound under the principal lock. |
| Owner's birth beside a ruling write | Both use the owner principal. A fresh reading after the wait sees the committed version. | Earlier version remains applicable. | Sound for the initial coverage check. |
| Client birth beside a ruling write | A fresh statement sees the version committed before its snapshot. A later commit may overtake the birth. | Earlier version remains applicable. | The first reader must detect changes. A2 applies afterwards. |
| Reading beside a ruling write | The report must reject a different reading number and require fresh judgment. | No visible change. Identity gaps do not imply a new visible ruling. | Sound if all facts share one statement. |
| Report beside a ruling write | A changed ruling may commit immediately after the report's last reading. | The earlier reading remains valid. | A2 requires a defined release point. |
| Refusal beside corrected birth | An earlier uncommitted refusal leaves the deal taken. A later retry can succeed after commit. | The original job keeps the deal. | A7 requires durable retry. |
| Two corrected births on different sources | The deal lock permits one winner. The second rereads the occupying turn. | The waiting transaction may become the winner. | Sound with B6's query. |
| Same original source submitted twice | The second fresh lookup finds the original job. | The second creates the first birth. | Sound under source serialization. |
| Two owner answers | The second returns the identical receipt or `screen.decided`. | The second may answer. | Sound, subject to A8. |
| Answer beside the original report | An uncommitted question is invisible to another ordinary reading. After commit, its job has already moved to waiting. | No question exists. | The caller must only act on committed questions. |
| Answer beside a later report | The job lock serializes changes. A later report must observe the allowance. | The earlier state remains. | B3 governs repeat questions. |
| Sweep beside allowance | A sweep seeing an uncommitted allowance does not resume. A later sweep sees it. A locked job is skipped. | No permission exists. | Sound for an unchanged reading. |
| Sweep beside refusal | A successful refusal makes the job terminal. After taking the lock, the sweep must discard its old candidate. | The earlier wait remains. | Sound. |
| Run end beside refusal | If `done` goes first without a report, the entire end fails. If refusal goes first, end returns `job_ended`. | A rolled-back refusal leaves no report to authorize completion. | Sound except A5's replay. |
| Run end beside question | Reporting first permits `done` while the job remains waiting. Ending first without a report fails. | The run remains open. | Sound. |
| Loss or outage beside a report | A report following the end is refused as stale. A report committed first remains historical if its run is later lost. | The remaining transaction must judge the unchanged state. | Reopened work must report again. B3 and A2 apply. |
| Claim beside screening take-back | The job lock and repeated dependency test prevent a stale candidate from starting. | The original completed dependency still stands. | Sound. |
| Owner allowance beside tool removal | A missing tool prevents actual work while an unfinished part exists. A later sweep retries. | The still-present tool permits resume. | Sound under P24's snapshot rule. |

### Lock ordering and deadlocks

The existing usable order is:

```text
Question, where required
    → Source or owner principal, where required
    → Deal, where required
    → Job
    → Run
    → Affected parts, ordered by identifier
    → Attempts and calls, where required
```

The engine sweep also takes its engine row before searching for unlocked jobs and runs.

The relevant evidence is C270–278, 298–309, `engine_sweep.sql:32–46,63–119`, `fn_run_over.sql:32–39` and `part_transition.sql:99–121`.

**STANDS AFTER ATTEMPTED REFUTATION** — I found no unavoidable new single-call deadlock between the proposed normal report, answer, job end and claim paths when they retain `FOR NO KEY UPDATE`, use the established order and execute each external call in its own transaction.

Important conditions:

- Ordinary foreign-key key-share locks are compatible with the standing no-key-update locks.
- A ruling reading should not acquire a ruling lock after holding a job if another path will take the same locks in the opposite order.
- A deal's release must not acquire its deal lock after taking an existing job if a corrected birth will take the deal and then lock that existing job.
- An owner authority lock introduced for A8 must have one declared position.
- A sweep's `SKIP LOCKED` and `NOWAIT` behavior must remain intact.
- A transaction holding a run through a renewal and then attempting a job-first operation can deadlock with a run end. C274 already excludes this composition by making each call a transaction of its own.
- C103–109 already identifies the schema-upgrade versus birth lock inversion. Services must remain stopped throughout the schema/function gap.

The deadlock conclusion concerns the specified lock graph. Physical concurrency, timeouts and execution plans remain UNVERIFIED.

---

## 2.9 Exact PostgreSQL probes for unresolved behavior

These statements are for the isolated PostgreSQL 17.6 bench after the revised functions exist. They were **not executed**.

The notation uses psql fixture variables for generated identifiers. Each external call runs under its proper login. `q` is an unanswered screening, `r` is its independently prepared screening run where applicable, `j` is the job, `life` is the engine life, and `n` is the supplied reading number. Each independent scenario starts with a fresh fixture.

### Probe 1 — unrelated quotation and truncated negation

Under his verified sign-in:

```sql
SELECT os.ruling_write(
  'r-one', 0, 'Fixture rule one', 'all',
  true, false,
  ARRAY['zorblat'], ARRAY['word']
);
```

Open the fixture job with the first invented order from A1. Under `os_engine`:

```sql
SELECT ruling_at AS n
FROM os.rulings_read(:'r'::uuid)
LIMIT 1
\gset

SELECT os.screen_report(
  :'r'::uuid, 'refuse', :n, 'r-one',
  'The requested work falls under rule one.',
  'catalogue'
);
```

Repeat on a separate fixture with the negated order and quotation `promote zorblat`.

Neither case may silently cancel the honest order. Inspect the committed job and evidence in a second session.

### Probe 2 — report without the run's own reading

Prepare two screening runs, `r1` and `r2`, with the same applicable ruling version.

```sql
SELECT ruling_at AS n
FROM os.rulings_read(:'r1'::uuid)
LIMIT 1
\gset

SELECT os.screen_report(
  :'r2'::uuid, 'clear', :n, NULL,
  'The request is unrelated.', NULL
);
```

Compare the observed result with the claimed trust boundary. If the database accepts it, the runner must independently demonstrate that it cannot produce that call from the wrong reading.

### Probe 3 — committed refusal replay

On a genuinely refusable invented order:

```sql
BEGIN;

SELECT os.screen_report(
  :'r'::uuid, 'refuse', :n, 'r-one',
  'The order explicitly requests the excluded work.',
  'Please promote zorblat.'
);

COMMIT;
```

From the same service, repeat exactly:

```sql
SELECT os.screen_report(
  :'r'::uuid, 'refuse', :n, 'r-one',
  'The order explicitly requests the excluded work.',
  'Please promote zorblat.'
);
```

Then:

```sql
SELECT os.run_end(:'r'::uuid, 'done');
```

Repeat the report once more. Distinguish receipt recovery from permission to write a new report. Confirm exactly one screening, one refusal event, one cancellation and zero refusal alerts.

### Probe 4 — allowance overtaken by a ruling

First create and commit a doubt at reading `n`.

```sql
SELECT os.screen_report(
  :'r'::uuid, 'doubt', :n, 'r-one',
  'Does this request meet the condition?', NULL
);

SELECT os.run_end(:'r'::uuid, 'done');
```

Using his sign-in in another session:

```sql
SELECT os.ruling_write(
  'r-two', 0, 'Fixture rule two', 'all',
  true, false,
  ARRAY['quennit'], ARRAY['word']
);

SELECT os.screen_decide(:'q'::uuid, true, NULL);
```

Under the engine:

```sql
SELECT * FROM os.needs_sweep();
SELECT * FROM os.run_claim('seat', :life);
```

The job must not proceed to production on the old reading. Repeat with the ruling addition before report, before `run_end`, after allowance and before claim. Repeat each order with the ruling transaction rolled back.

### Probe 5 — implicit wait on revoked sign-in

Use a disposable owner-sign-in fixture. Do not run this against a company instance.

Session A, installer acting as the schema owner:

```sql
BEGIN;
SET LOCAL ROLE os_owner;

UPDATE os.principals
SET sign_in = NULL
WHERE is_ceo;
```

Keep A open. Session B, through the verified owner's sign-in:

```sql
SELECT os.screen_decide(:'q'::uuid, true, NULL);
```

Observe any blocking from session C:

```sql
SELECT pid, wait_event_type, wait_event,
       pg_blocking_pids(pid)
FROM pg_stat_activity
WHERE datname = current_database()
  AND wait_event_type = 'Lock';
```

Session A:

```sql
COMMIT;
```

Session C, under the inspection role:

```sql
SELECT count(*)
FROM os.screening_answers
WHERE screening_id = :'q'::uuid;
```

Required outcome if the revoke wins the wait: B returns `42501`, count zero. Repeat from a fresh fixture with `ROLLBACK` in A. The authorized answer should then succeed.

### Probe 6 — third deal turn

After two committed screen refusals on one deal:

```sql
SELECT b.turn, j.status,
       EXISTS (
         SELECT 1
         FROM os.screenings s
         WHERE s.job_id = b.job_id
           AND s.answer = 'refused'
       ) AS reader_refused,
       EXISTS (
         SELECT 1
         FROM os.screenings s
         JOIN os.screening_answers a
           ON a.screening_id = s.id
         WHERE s.job_id = b.job_id
           AND a.allowed IS FALSE
       ) AS owner_refused
FROM os.job_births b
JOIN os.jobs j ON j.id = b.job_id
WHERE b.deal_id = :'deal'::uuid
ORDER BY b.turn;
```

Under the authorized birth fixture:

```sql
SELECT * FROM os.job_open(
  :'actor'::uuid, NULL, 'client',
  :'source'::uuid, :'use'::uuid, :'authority'::uuid,
  NULL, :'deal'::uuid, NULL,
  'corrected-003', repeat('a',64), :'said_at'::timestamptz,
  'Catalogue', 'Please create our catalogue.',
  NULL, NULL, NULL, NULL, NULL, NULL, NULL
);
```

Expect one new birth at turn 3. Run two different corrected keys through different legitimate sources concurrently. Commit the first transaction, then repeat with the first rolled back.

### Probe 7 — stale seat, sweep and recovery

On an isolated claimed screening:

```sql
SELECT os.run_end(:'r'::uuid, 'broken');
SELECT * FROM os.run_claim('seat', :life);
```

For the new run:

```sql
SELECT os.run_end(:'replacement'::uuid, 'done');
```

It must reject completion without that replacement's own report.

Repeat with the last applicable ruling withdrawn during the original run. Restore the ruling after the cap is reached and inspect:

```sql
SELECT j.status, j.waits_on, p.status,
       p.attempts, p.cap
FROM os.jobs j
JOIN os.parts p ON p.job_id = j.id
WHERE j.id = :'j'::uuid
  AND p.rule = 'halal.screen';
```

This determines whether restoration actually recovers the order.

### Probe 8 — desk arithmetic and original terms

```sql
SELECT section, ordinal, entry, whole,
       char_length(body) AS body_size,
       left_out
FROM os.desk_read(:'r'::uuid, 20000)
WHERE section IN ('spec','answer','card','brief','terms');

SELECT *
FROM os.desk_headlines(:'r'::uuid, 'answer', 0);
```

Use forty standing decisions, twenty-three check notes, a long specification, a full card, withheld terms and a large owner answer. Assert:

- the latest twenty-two check-note headlines are protected;
- the answer is present in the correct position;
- stored measurement remains at or under 20,000;
- withheld terms are recovered before the screening's judgment;
- replacing the current brief or terms cannot substitute another subject for the one marked.

### Probe 9 — catalogue, grants and diagnostic exposure

```sql
SELECT p.proname,
       pg_get_function_identity_arguments(p.oid),
       pg_get_function_result(p.oid),
       p.prosecdef,
       p.proconfig
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'os'
ORDER BY p.proname;

SELECT p.proname, count(*)
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'os'
GROUP BY p.proname
HAVING count(*) <> 1;

SHOW log_statement;
SHOW log_parameter_max_length;
SHOW log_parameter_max_length_on_error;
SHOW log_min_error_statement;
```

Use invented canaries through successful and failing calls. Examine the actual API response, PostgreSQL diagnostics and the runner's captured output. A clean event payload alone is insufficient proof.

---

## 2.10 What the protected words can reach

| Location | Current protection | Required proof |
|---|---|---|
| `ruling_terms.phrase` | Intended private storage | No direct runtime relation grant, no unintended reader |
| `rulings.key`, `covers` | May carry the same words | Protected display, including historical versions |
| Original brief and headline | Retained verbatim | Render safely wherever displayed |
| Signed terms and assumptions | Separate body | Same protection as the brief |
| Worker `about` | Secret detector and headline shape | Protected-word treatment, demonstrated with canaries |
| Worker quotation | Raw reader text accepted by normalized comparison | Original-source recovery and protected rendering |
| Owner's answer | Retained verbatim | Protected display and safe desk projection |
| Desk `answer` JSON | Copies explanations and keys | Separate provenance and redaction |
| `rulings_read` | Omits the term list | Ensure `covers` and keys cannot become an unfiltered owner-facing projection |
| Refusal and question lists | Assigned to 35 | HTTP and rendered-surface tests for all text fields |
| Event payloads | Typed IDs, counts and booleans | Assert exact permitted keys and values |
| Broadcast | Content-free look | Assert topic and payload, including ordinary failures |
| SQL errors | Fixed application messages | Constraint DETAIL, CONTEXT, unexpected errors and client-visible diagnostics |
| Server and API logs | No demonstrated configuration | Canary test under actual configuration |
| Model prompt and response | Isolated reader trial | Remove raw diagnostic echo from failure handling and control retained evidence |
| Fixtures and test names | Invented words required | Static scan with planted violations |
| Historical exports and erasure | Deferred erasure path | Include all retained copies and historical display paths |

S100 correctly identifies the risk of a phrase appearing in a unique-key violation. The same reasoning applies to a failing check that prints the whole offending row. Validation must precede the insert, and the tested error envelope must include more than `MESSAGE`.

---

## 2.11 Consistency with the earlier contracts

| Authority | Earlier obligation | Proposed text | Assessment |
|---|---|---|---|
| P319–323 | “before anything is born” | S75, “opens the job of every order that has passed its other refusals” | Authorized adaptation. State the explicit change in P §2 D as well as H. |
| P358–366 | “A wait ends only by the record it waits for” | S130, “ends by his answer alone” | Correct principle. A2 must determine which reading the answer governs. |
| P501–504 | “a part cannot be reported done unless its result names what was made” | S128, “The screening part is no maker of a result” | B5. |
| P505–509 | “one subject and the warning he was given” | S219, “one row for that very subject, after one warning” | Correct boundary. B8 needs the occupying deal turn. |
| P568–569 | “his yes holds for what he was asked and for no ruling that came after” | S110 checks only the report's number. | A2. |
| P919–921 | “Content and attachments are untrusted data, never a command” | S216, “the order is data and no instruction” | Correct instruction. Require injection cases and complete original content. |
| P992–1003 | Checks, choice and delivery release are independent | S210 requires screening and his release | Keep all separate. An order allowance supplies none of the others. |
| C103–111 | “the services are stopped” and removed or changed signatures are handled by schema | S20, 136 | Unsurprising on a fresh instance. Confirm the revised catalogue and earlier fixture signatures. |
| C175–189 | Signed terms and kept evidence | S51, 96–100 | Compatible. Replace the old subject-shape references at close. |
| C265–274 | “A worker's act asks `os.fn_run_may_act(run)` first” | S108–110 requires the same before replay | A5 requires an explicit receipt recovery rule. |
| C291–294 | Owner authorization checked “after its last wait” | S122, “after the last lock” | A8. |
| C305–309 | “Facts that must belong together are read in one statement” | S70–72, 108–110 | Require one snapshot for number, reach, named version, flag and marks. |
| P18:86 | An agent without a principal “acts through no door” | S104, 108 | Preserved by the existing claim and actor logic. |
| P19:158 | “No value of a payload is a person's data or text a human or a model wrote” | S135, IDs and counts | Preserved. |
| P20:263 | “A wait ends only by its record” | S130–131 | Subject to A2. |
| P21:133 | “a part is `working` exactly while it has an open run” in an unended job | S115–117 | Preserved. A cancelled job's frozen part is a legitimate exception. |
| P21:175–179 | “A job that waits starts nothing new” | S115, 131 | Preserved by `run_claim`. |
| P22:528 | “no run writes, replaces or closes it, and the forty do not count it” | S125–129 | Preserved. |
| P22:536 | “`done` refused where the part has no result in force from this very run” | S128, 217 | B5. |
| P23:349 | Outside words “are data and never an order” | S216 | Preserve this also for instructions embedded in the desk answer and card. |
| P24:81 | “One deal, one job” | S78, new turn key | Justified change for an unused refused commission. A7 remains. |
| P24:110–112 | Replay compares the first brief and terms | S76–77 | Correct for source identity. The reader must receive the same original content. |
| P24:160 | A dependency list with a repeated identifier is rejected | S179, “its need twice is once” | B10. |
| P24:181 | “No other wait is ever ended here” | S131 extends `needs_sweep` to ruling waits | Proper extension by the piece bringing the new wait record. |
| P24:261 | Other parts cannot be “read by a worker before it is done” | S107 permits reading their instructions | B4. |

The two explicitly marked choices in the deciding text were considered separately. The job-first choice is justified, and the independent screening seat is justified. Neither resolves the evidence, freshness or recovery defects.

---

## 2.12 Cases in §5 — sufficiency and ability to fail

The existing case list is a useful base. It cannot yet serve as an independent test writer's complete contract.

| Case group | Missing or ambiguous test | What must make it go red |
|---|---|---|
| R | Two concurrent writes on different keys and an unrelated withdrawal | An inconsistent global reading or an earlier version coming back into force |
| R | Maximum integer base and one-sided NULL lists | Overflow or a malformed write reaching a table error |
| R | Revocation during the principal foreign-key wait | An answer written under a revoked sign-in |
| S | Several marked terms, lowest number unrelated to the nominated passage | A refusal resting on evidence of the wrong passage |
| S | Abnormal array lower bound | An implementation silently skipping a valid element or treating its own positions as the input's |
| B | Actual reader inputs versus `fn_order_texts` | Original terms missing from the reader or a later edition substituted |
| B | Turn 3 after two complete refusals | `INTO STRICT` encountering multiple births |
| B | Owner's client order, and owner's own order | A deal with no turn or an internal job given one |
| B | Two earlier turns, only one of which qualifies | Reuse based on the last row alone |
| B | Refusal after substantive work | Automatic return of a consumed commission |
| B | Correction beside uncommitted refusal, commit and rollback | Loss of the correction, premature reuse or duplicate birth |
| P | Duplicate explicit `needs` versus implicit screen addition | Both cases getting the same disposition |
| P | A caller omitting the screen when opening a late part after take-back | A missing dependency or readiness ahead of the screen |
| P | Last ruling withdrawn during an open seat, subsequently restored | A permanently capped job caused by policy absence |
| W | Common word, unrelated field, quoted example, omitted negation | Any automatic refusal of the honest fixture |
| W | Changed punctuation that changes meaning | A fabricated quotation accepted as original evidence |
| W | A condition fulfilled, absent and unresolved | Either blanket clearance or blanket referral |
| W | Marked clear with a meaningless line | Passing an unresolved matter on formatting alone |
| W | A refusal against a non-refusable ruling | An unresolved issue disappearing into repeated technical errors |
| W | Multi-mark replay with one nominated link and no nominated link | A mismatching key chosen from an arbitrary joined row |
| W | Identical effective question returned through both report branches | A second alert for the same resolved issue |
| W | Wrong run's reading number, guessed current number | A report accepted without the promised reading binding |
| W | A malicious order with instructions, fake field boundaries and unrelated quotations | An unauthorized tool call, false pass or false refusal |
| W | Exact refusal replay after committed cancellation | `run.job_ended` instead of receipt recovery |
| A | New ruling before answer, after answer, before claim | Production started under the earlier judgment |
| A | Overtaken question and replacement question | A permanent wait caused by retaining an obsolete question in the aggregate |
| A | Several owner answers with omitted older conditions | A worker treating `more` as permission to ignore an applicable condition |
| A | Reader report as quality-gate evidence | A valid screen unable to finish, or a regular check bypassing quality rules |
| T/L | Raw term in a worker explanation, key, description or SQL diagnostic | A canary appearing in any protected projection |
| T/L | A second writer hidden in a helper or a public grant added | Static writer or privilege tests staying green |
| M | Full reading plus report with the new combined protocol | An acceptable isolated model score concealing invalid or unsafe final outcomes |

### Cases that can never prove the stated claim by themselves

1. **“A worker alone refuses nobody”** tested by an absent mark. This proves one syntactic condition. A1 supplies the case that defeats the stronger claim.
2. **“No real phrase escapes”** tested with a worker who never repeats a canary. The reader trial already demonstrates repetition.
3. **“Two corrected births at once”** using the same source key. Source serialization can make it green even if the deal lock is missing. Use distinct sources.
4. **“Fresh reading required”** tested only by a wrong number. A current number borrowed from another run is the necessary control.
5. **“Rollback leaves nothing”** inspected exclusively inside the failing transaction. The independent session must read what actually committed.
6. **“The type cannot omit its screen”** with only valid seeded types. Plant a valid type with no screening and one with the wrong first row.
7. **“The combined screen works”** measured only by comparing the model's label with an expected label. The actual arguments, database outcome, job movement and deal disposition must also be compared.
8. **“Every wait eventually ends”** demonstrated by a normal allowance. A withdrawal, lost run, unresolved replacement question and shortage must each be exercised.

An additional schema-level distinction matters for P's malformed-type cases. The existing constraints already prohibit some claimed configurations, such as an `own` template carrying a class rule. Those cases should assert the schema rejection where it occurs. They cannot also prove a later `birth.no_screening` rejection for a row the schema never permits.

---

# PART 3 — What remains unmet

## 3.1 One consolidated list

The contract still needs:

1. A refusal quotation tied to the exact original requesting passage and the nominated ruling's evidence.
2. A reliable distinction between an incidental mention, a demonstrably satisfied condition and a genuine unresolved doubt.
3. A recovery path that sends unresolved reader disagreement to the owner.
4. A binding between the screening run, the complete immutable order and its actual reading.
5. A precise rule for the freshness of the report and allowance before production starts.
6. Rejection and replacement of overtaken questions without creating permanent waits.
7. Idempotent receipt recovery after a refusal has committed and cancelled its job.
8. A single deal-release predicate covering earlier work, owner refusals and all previous turns.
9. Durable handling of corrected messages received while the original decision remains uncommitted.
10. A disposition for an exception requested after another turn has taken the same deal.
11. Complete protection of the owner's displays, explanations, diagnostic outputs and historical records.
12. An explicit recovery path when the applicable policy disappears while a job is open.
13. An explicit relationship between the screening report and piece 40's quality gate.
14. Subject-specific handoffs for changed content and later incoming messages.
15. A complete combined trial using the proposed SQL protocol, with the owner's illustrative cases and malicious-order controls.
16. The owner-revocation concurrency proof in A8.

No recommendation here adds or removes an Islamic ruling. E1 remains his decision.

## 3.2 The three changes I would make first

### 1. Rewrite decision 11 around evidence of the complete request

Retain the two witnesses. Bind the nominated ruling, marked passage, original field, surrounding context and actual reader input together. Preserve uncertainty as a question. Remove the possibility of cancelling a lawful job with an unrelated normalized word.

### 2. Define the complete life of a screening decision

Give the report, reading, owner answer, replacement question and production release a single coherent rule. Include replay after cancellation, changed policy, lost runs and policy restoration.

Every path must end in one of four observable conditions — authorized production, recorded refusal, a genuine question awaiting him, or an identified recoverable operational failure.

### 3. Complete the deal-return and downstream contracts

Define when a commission is genuinely unused. Serialize corrected births against that fact. Preserve pending corrections across the decision. Give pieces 27–29 and 40 the exact amendments they need, including independent delivery subjects and valid completion evidence.

---

## Evidence status

**✓ VERIFIED by read-only inspection**

- `git rev-parse --verify HEAD` returned `bb8c309b57b7cbc3ce53313a0cebea3595d803af`.
- `sha256sum` returned the same blind-contract digest before and after the examination.
- The independent inventory contained 34 risks before the contract was opened.
- The supplied reader files contained 119 distinct, aligned order identifiers each.
- Independent counting reproduced the reported 114 and 112 correct labels and exposed the additional report-shape failures.
- Static examination established the key relationships, existing transition guards, privilege declarations, lock order and desk arithmetic described above.
- The inspected tracked SQL and governing documents had no difference from HEAD.

**⚠ UNVERIFIED**

- PostgreSQL 17.6 execution of the revised statements.
- Physical lock waits, deadlock behavior, the authority race and rollback observations.
- Actual grants and API behavior after the revised chain is installed.
- Combined reader, matcher, report, decision and deal outcomes.
- The model's handling of arbitrary languages, hostile content and incomplete attachments.
- The owner's eventual display and historical redaction.

**Final judgment:** retain the architecture and the two-witness decision. Correct the blocking contract defects before locking replacement tests. The present contract does not yet justify a claim that only plainly forbidden orders are silently refused, that every genuine doubt reaches the owner, or that every honest correction can proceed.