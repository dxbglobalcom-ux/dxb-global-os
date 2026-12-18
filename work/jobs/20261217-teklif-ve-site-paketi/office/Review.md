# Independent review and disposition

One read-only design review ran before implementation because this office touches money, customer data, the approval gate and the holding’s screening rules. The brief gave the corrected remit without the author’s identity, model, effort or private discussions. The reviewer used the clean snapshot and read-only review folder. The private checksums identify the input. [The returned review](review/opus-audit.md) refers to the copy it read. The [single proposal](Office.md) includes the corrections. Its sections below replace the original line numbers for navigation.

**Scope and evidence.** `tools/scripts/governance/fable-audit.sh "$private_review" "$private_review/brief.txt" xhigh opus` ran on the 18 December snapshot `07296d9a` with the H7 plan and local rehearsal evidence mounted separately. It returned `FABLE_AUDIT_DONE exit=0` after 410 seconds. The review client ignored 12 optional permissions in the untrusted review copy. Its read-only tools reached the references it cites. The checked input hashes stayed unchanged. Gitleaks found no leaks in the review folder. There was one pass by Opus 5.5 at xhigh. The reviewer found zero blocking issues, seven changes, one example discrepancy and two pre-existing dependencies. This is a review of a design. The reviewer did not inspect a production implementation.

| Finding | Disposition in the proposal | Check or remaining proof |
|---|---|---|
| B1. Seller could publish its own method | §§7–8 separate proposal, independent scoring, signature and publication. Keep the existing type signature requirement. If no eligible independent signer exists, leave the old version in effect and return the conflict to B64. | Checked the 23 November H7 entry against foundation §4 and the rehearsal’s adoption limit. A self-signing attempt must fail in the build. |
| B2. Pre-sale authority raised too late | §§2 and 8 name the enquiry-only authority as an input **before** the stage 2 contracts are fixed. It is recorded with B83/H7 for B85 and B64. | No foundation file, order, owner or privilege changed. The other owners still have to prove scoped access. Step 5’s technical prerequisites appear in stage 2. The order of B64 steps starts in stage 3 under [ORDER §2b](../../20261117-temel/reorder/ORDER.md). |
| B3. Wrong speech could reach confirmation | §3 requires an independent language signal, holds disagreements, requires explicit confirmation of material facts and proposes a test per language and format. | [Synthetic voice results](Evidence.md#voice) show why. No route qualifies on this evidence. |
| B4. Calling a quote a fact could evade checks | §§5–6 give classification to the outward code. Check every claim and reject a combined commitment without a complete offer. | The store price plus a go-live commitment is the denial case in §5. Production enforcement remains to be built. |
| B5. An absolute ban on acknowledgements | §§2 and 8 stop marketing and route a possible rights response separately, with a specific purpose and no sales text. | For the EU example, the official [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/) in Articles 12(3)–(4) and 21(2)–(3) distinguishes informing a person about a rights request from continuing direct marketing. The [EDPB](https://www.edpb.europa.eu/sme/be-compliant/respect-individuals-rights_en) explains the response process. Scope, identity and local duties still need verification for each channel before activation. |
| B6. Seller decision missing from the overview | Opening and §5 identify the CEO’s stage 3 legal seller decision and hold complete offers until it exists. | Checked foundation §2 B. A public fact also needs current authority even when no sale can be made. |
| B7. Reference request implicit | Opening and §4 explicitly ask for a reference site on a website enquiry unless supplied or declined. | The two cases are represented by R04 and R06. A request to see a reference conveys no reuse right. |
| B8. Eight styles versus twelve | §5 names the eight-style input R04 and links the earlier twelve-style request separately. | Both examples use synthetic data. The earlier one also requires campaign management. The same catalogue bracket applies. No fact or price was changed to reconcile them. |

**Earlier limitations.** C1 is the unproved pre-deal interface. Its requirement is in §2. C2 concerns the local voice tool’s unconfirmed output. It does not send anything to a customer. Its `confirm` status cannot be treated as confirmation by the speaker. Both limitations remain open for the owners of the relevant interfaces.

No acceptance, sending, signature, commercial policy, model appointment, spending or release follows from this review.

## Separate technical contract

The isolated tool needed an exact interface after the CEO’s instruction to proceed. One independent review of that new interface ran on snapshot `a9101ca3`. The office design was context only. The same read-only command as above targeted the specification’s own review folder, with Opus 5.5 at xhigh. The command returned `FABLE_AUDIT_DONE exit=0` after 499 seconds. The input hashes matched. The same workspace warning appeared. No secrets were found. The [technical findings](review/contract-audit.md) retain the reviewer’s text with local folder prefixes shortened. The existing code was visible through the read-only snapshot. The reference to a live tree in the report describes that mounted copy.

| Finding | Change in the [technical contract](trial/SPEC.md) |
|---|---|
| A1 | Separate requested items, essential dependencies and suggestions. A nine-reader guide needs its licence even when extras are off. Additional independent requests may be removed at selection. |
| A2 | Explicitly supply the standard’s prerequisites, exclusions, feedback, revision and acceptance facts. Pin them and the rendered text. |
| A3 | Enumerate allowed events, terminal states, reconciliation, one verified retry, revised choices, receipt matching and exact signature. Unlisted transitions hold. |
| B1–B3 | Give dispositions and reasons, unknown capability versus invalid data, dates for replay and private notice of uncertainty. |
| B4–B7 | Keep the original offer message for replay. Preserve a voice origin through a later text reply. Specify current input hashes, time bounds, exact wording and version in the reference. |
| B8–B10 | Specify missing commercial conditions, expiry and renewal. Keep supplied and declined work separate. Recompute individual option totals and the selected public projection. |
| B11–B13 | Only the controlled draft has been checked. Define website reference handling, supported codes, negotiation, proof scope and digits. |
| C1–C5 | Preserve existing helpers for their original arithmetic tests. The new path orders options by confirmed needs, protects licences, validates before adapting inputs and owns bounded file reads. |

The dispositions above specify what the isolated build must prove. They confer no authority on the rehearsal.
