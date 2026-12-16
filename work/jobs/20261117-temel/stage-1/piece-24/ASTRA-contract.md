# Piece 24 — The birth door

**Verdict: REFUTED. Do not write the tests against this contract yet.**

The design has a sound core. Its present contract nevertheless permits contradictory interpretations of who commissioned a job, which message it belongs to, and when its workers may begin. Several of those interpretations produce exactly the failures the brief asks this audit to prevent.

I found **nine blocking findings and eight corrections to make now**. The first three changes are at the end of the report.

| Audit evidence | Result |
|---|---|
| Commit examined | `9b116f7e` |
| Blind contract | 240 lines, SHA-256 `ec5023fb735f495c56e974f6402582348f98a95f55fe95eb13569bf1dbe1fe16` |
| Standing inputs | `git diff --quiet HEAD` confirmed the specified plan, build cut, preceding contracts, chain contract and SQL match HEAD |
| BUILD §11 obligations naming 24 | Seven rows, individually examined |
| Explicit `[choice]` decisions | Seven, individually examined |
| Database execution | **UNVERIFIED** — no database was available, as the brief states |
| Repository changes | None |

All references to **S** below mean [the blind contract](work/jobs/20261117-temel/stage-1/piece-24/blind/SPEC.md). **P** means [PLAN.md](work/jobs/20261117-temel/PLAN.md), **B** means [BUILD.md](work/jobs/20261117-temel/stage-1/BUILD.md), and **Chain** means [the-chain.md](foundation/contracts/the-chain.md). Numbers are file lines.

A means the contract must change before the tests are written. B means correct it in this piece. C identifies an older limitation. Nothing has been fixed during this read-only audit.

---

# PART 1 — Failure scenarios written before opening the contract

The following 36 scenarios were recorded before reading the blind SPEC. They are the independent challenges against which I examined it.

| # | Failure scenario |
|---|---|
| 1 | An active client receives new work on an old deal. |
| 2 | A prospect with its first signed deal is refused. |
| 3 | One company uses another company's deal for the same party. |
| 4 | An empty member disables a commission's composite foreign key. |
| 5 | A missing discriminator makes a `CHECK` answer unknown. |
| 6 | A supplier's representative orders work in the party's client capacity. |
| 7 | One accountant represents two firms and the address alone decides which. |
| 8 | An outsider becomes an internal giver by changing the origin or omitting the client. |
| 9 | A CEO greeting becomes an order. |
| 10 | A false or expired run places an order on his behalf. |
| 11 | The channel's holder is mistaken for its dated use. |
| 12 | A transferred mailbox delivers yesterday's order to today's tenant. |
| 13 | Multiple valid uses produce an arbitrary match. |
| 14 | A sender-controlled message number reserves another sender's key. |
| 15 | Two accounts using the same local number lose one order. |
| 16 | A new token, alias or account use makes a replay a new job. |
| 17 | Two simultaneous deliveries both pass an absence check. |
| 18 | Two messages consume the same signed deal twice. |
| 19 | An unauthorized replay learns the original job's identity. |
| 20 | A retry after expiry or revocation loses the original result. |
| 21 | A deal or authority ends between validation and insertion. |
| 22 | A committed reservation survives a failed birth and suppresses retry. |
| 23 | A rollback erases the acknowledged inbound message too. |
| 24 | A standing trigger rejects a late write after earlier writes survive. |
| 25 | A multiline order is shortened, normalized or confused with added instructions. |
| 26 | Two desk entries share a request ID and collapse into one. |
| 27 | A principal and an agent are confused, or another worker takes the owner's part. |
| 28 | A claim sees ready work before its dependencies exist. |
| 29 | A later book or partial list changes an existing job's needs. |
| 30 | Checking only the master misses a checker's requirement. |
| 31 | A waiting job never wakes or starts without a required tool. |
| 32 | A blocked high-priority job prevents another claim. |
| 33 | A card crosses the client boundary or reaches company-only work. |
| 34 | Concurrent memory acceptance gives a card two versions of one fact. |
| 35 | Additional protected rows displace an early decision from the slice. |
| 36 | Opposite lock orders deadlock a birth against an existing door. |

---

# PART 2 — The audit

## 2.1. Does it build everything the cut asks for?

**No.** The following is the requirement-by-requirement examination.

### BUILD §6, piece 24

| BUILD lines | Required behaviour | Contract | Judgement |
|---|---|---|---|
| 528 | `job_open` takes the source's own key | S67–74,81–103 | **Partial.** The namespace is assumed rather than established. A3. |
| 528–529 | Job, brief and first parts are born together | S116–118,153–155,196 | Transaction design sound. Row guarantees and screening integration incomplete. A5, A9. |
| 529 | Brief is the first entry | S127–129 | Yes, as the first entry. The split into two entries is an adaptation. |
| 529 | Exact giver's words | S128,198,214 | Yes for a valid nonblank text accepted by the standing writer. Missing input rules remain. B1. |
| 530 | Done criteria | S37,92,130 | Yes. |
| 530 | Value tier | S38,92,130,212 | Stored. The accepted values exceed the standing stage-1 rule. B5. |
| 530 | Expected output | S37,130 | Yes. |
| 530 | Success measure | S37,130 | Yes. |
| 530 | Estimated budget | S95,130 | Present and optional. Its representation needs a precise empty-value rule. |
| 530 | Due date | S39,93,130–131 | **Partial.** The representation loses precision. B1. |
| 531 | Assumptions as a trial | S95,131,198 | Present. Array shape and provenance need cases. |
| 531 | Thin signed deal | S30–47 | Appropriate for this stage. |
| 531–532 | Read memory once at birth | S132–135 | Correct source specified. A single snapshot must be explicit. |
| 532 | Client card with short front first | S132–139 | Correct stored order. Delivery of the front is not guaranteed. A8. |
| 532–533 | Missing book tool causes birth and waiting | S159–166 | Correct basic sequence. The first claim can bypass it. A7. |
| 533 | Named need and alert | S163–165,211 | Only the current missing set is available. B4. |
| 533 | Check again at entry into working | S163–166 | Job transitions are covered. Actual first work can escape. A7. |
| 534 | Only tools at stage 1 | S159–161,209 | Yes. |
| 534 | Same key twice | S194 | Covered for the assumed namespace. |
| 535 | Failure halfway leaves nothing | S196 | Good case intent. Add precise fault points and commit assertions. |
| 535 | Inbound record and key survive | S115,225 | Handed to 28 appropriately. Its transaction and replay contract need strengthening. A2, A3. |
| 535–536 | Second job receives the first job's accepted lesson | S198 | Covered. |
| 536 | Another client's deal refused | S107,189–190 | Covered at the door. Direct-row cases remain incomplete. A5. |
| 536 | Missing-tool case | S202 | Covered in ordinary circumstances. |
| 537–538 | Commission, independent of client state | S107–109 | Correct principle. |
| 538 | Exactly one matching signed deal | S107,225 | Handed to 28. A standalone matching deal ID is insufficient to identify the message it belongs to. A2. |
| 539 | Pre-deal rule closed until stage 2 | S97–108,232 | Yes, provided a previously refused message cannot be silently reassigned later. |
| 539–540 | Company-only work comes from inside | S87–95,107,114 | **Contradiction.** Step 6 refuses the required empty deal. A1. |
| 540 | Company-only work receives no client card | S132,135,190 | Yes, conditional on correct commission branching. |
| 541–542 | Authorized contact and company channel | S99–107,192 | Partial. Missing relationship-time and concurrency protections. A4. |
| 542–543 | Active client without new deal refused and message kept | S189,225 | Refusal covered. Persistence assigned to 28. |
| 543 | First signed prospect born | S108,190 | Yes. |
| 543–544 | Replay returns the same job | S101–104,194 | Partial. Correct for stable inputs, incomplete under conflicting source attribution. |
| 544 | Outsider requesting work without a client refused | S90–114,190 | Correct intended branch. Verification belongs to 28. |
| 544–545 | His company-only order born without a card | S87–95,190 | **Cannot satisfy the literal step 6.** A1. |

### BUILD §11 — every row naming 24

| BUILD line | Individual obligation | Contract | Judgement |
|---|---|---|---|
| 819 | Decide whose tools count using master and checker | S159–161,202 | Satisfied. |
| 819 | Change the needs key while empty | S159 | Satisfied in intent. Upgrade proof missing. |
| 819 | Needs published with the signed version | S162 | **Refuted.** Closure waits until the first job. A6. |
| 819 | Changed needs require a new version | S162 | Only after a job has pinned it. A6. |
| 819 | Old job does not see a later list | S160,202 | Satisfied for an already pinned job. |
| 819 | One master chosen when two types share a role | S119–120,200 | One per job. It does not ensure the same office master. B3. |
| 819 | External giver established before 26 | S48–55 | Correct direction. Transfer the upgrade obligation too. B6. |
| 843 | First statuses and moves under job lock | S116–118,147–155 | Compatible with the standing law. |
| 843 | Birth event | S117,121 | Yes. |
| 843 | Separate company look and retained answer | S121–122 | Yes for ordinary send failures. |
| 843 | External principal with `jobs.giver_id` unchanged | S48–55,116 | Yes. |
| 843 | Verified source agrees with `came_through` | S84–85,208,225–226 | Properly closed to callers for now. The future binding is incomplete. A2, A3. |
| 843 | `own` checked against owner's seat | S149–151 | Yes if both agent and role are obtained from the owner principal. |
| 843 | Dependencies only onto waiting parts | S153–154 | Yes. |
| 843 | Failed or blocked dependencies refused | S152 | Yes. |
| 843 | No cycles | S145,154 | Yes. |
| 843 | No new part or dependency on ended job | S150–154 | Yes with the four ended statuses of piece 20. |
| 843 | Check before `routed → waiting` | S118,166 | At the birth and sweep callers. The transition itself needs its precise condition stated. |
| 843 | Alert on missing need | S163 | Yes. |
| 843 | Condition on every move into `working` | S163 | Job moves covered. A7 remains. |
| 857 | Candidate condition before job lock | S164,204 | Yes in intent. |
| 857 | Same condition after job lock | S164,204 | Yes in intent. The decisive concurrent case is missing. |
| 858 | Needs condition in claim candidates | S164 | Yes for `routed`. |
| 858 | One blocked job cannot obstruct others | S164,202 | A race between the second candidate check and the transition still needs an answer. |
| 858 | Explicit `cap` and `attempts = 0` | S143,147,153 | Yes. |
| 858 | Own part names owner's agent | S151 | Yes. |
| 858 | Called part names another agent | S151 | **Incomplete.** An unnamed agent in a different role remains possible. B2. |
| 870 | No new dependency on a working part | S153–154 | Yes, by construction. |
| 871 | Brief through `fn_desk_write` without run | S127–128,137 | Yes, specify its exact arguments. |
| 871 | First specs through the same writer without run | S155 | Writer named. Empty run and associated fields must be explicit. |
| 871 | Giver's words never cut | S128,198 | Yes within the accepted text representation. |
| 871 | Separate request per entry | S155 | Explicit for specs only. |
| 871 | UUID derived from source and entry position | S155 | **Different rule.** Random UUID proposed without a named adaptation. B7. |
| 871 | Card as a new protected kind | S127–139 | Yes at headline level. |
| 871 | Recalculate protected-row limit | S139 | Arithmetic sound. Global regression remains. B7. |
| 871 | Owner is an agent's principal | S119 | Implied. State it separately from `parts.agent_id`. |
| 871 | Distinguish original and added words from the beginning | S128–131 | Good named adaptation, subject to input provenance. |
| 882 | Read `fn_memory_in_force(company, client, null, null)` | S132–134 | Correct function. Spell out all four arguments. |
| 882 | Five front entries first | S134 | Yes. |
| 882 | Others by name | S134 | First fifty only. A named adaptation is needed for the remainder. |
| 882 | Words joined through proposal ID | S133,204 | Required by text. Strengthen the source-reading test. |
| 882 | No card for an absent client | S135 | Yes. |
| 882 | Snapshot carries versions | S134–135 | Yes for included entries. Later recall answers the current version. A8. |

---

## 2.2. Blocking findings

### A1 — The CEO's company-only order has no successful path as written

**Claim:** The same algorithm accepts both a signed client commission and the CEO's own company work.

**Verdict: REFUTED.**

**Finding.** S87–95 requires the company-only call to supply no deal. S107 then says:

> `birth.no_commission`: no deal is named

There is no exemption in the ordered steps. The same problem exists at steps 4 and 5 for the absent authority and use.

There is a second contradiction. S95 says:

> The rest is always given.

That includes `run`. Reception opening a job from a client's mail has no pre-existing worker run of that job. By the same contract, the job is about to be born.

**Evidence.**

- B539–545 requires the CEO's order without a deal.
- `db/functions/fn_event.sql:38–40` accepts an empty run and otherwise requires an existing one.
- `db/schema/0017-runs-and-the-claim.sql:88–92` allows a causal run belonging to other work. It does not establish that an arbitrary run caused this order.
- Piece 21 SPEC:149–167 distinguishes service activity from worker activity.

**Correction required.** Write the following three exhaustive branches into decision 4.

| Condition | Client mail | CEO ordering client work | CEO ordering own work |
|---|---|---|---|
| Verified source | Inbound record | His turn | His turn |
| Actor | Reception service | Master's principal | Master's principal |
| Causal run | NULL | Current answering run | Current answering run |
| Giver | Contact principal | CEO principal | CEO principal |
| Authority and use | Required | Absent | Absent |
| Deal | Required before birth | Required | Absent |
| Commission check | Yes | Yes | Internal commission |
| Client card | Yes | Yes | Never |

Steps 4–5 apply only to client mail. Steps 6–7 apply only to client work. The company's own branch must derive its internal authority from the verified order.

Keep `job_open` ungranted.

---

### A2 — A refused or delayed message can acquire an unrelated later commission

**Claim:** A job is born only from the signed deal belonging to that order.

**Verdict: REFUTED.**

**Finding.** S107 establishes that a supplied deal is a valid deal for the client. That is a necessary check. S225 separately allows a `birth.no_commission` refusal to be asked again.

Consider this sequence.

1. An authorized accountant asks for work X. There is no signed deal for X.
2. The message is retained and refused.
3. The same client later signs the unrelated deal Y.
4. Y is now the only open signed deal without a job.
5. The old message is retried and Reception supplies Y.
6. All commission checks of piece 24 pass. X's words become the brief of Y's job.

A similar failure occurs when the second message of an existing job is retried after that job closes and another deal becomes available.

**Evidence.**

- B98–101 says a message must **match** exactly one deal and unclear messages remain inbound.
- P1003–1005 says later messages are matched by client **and thread**.
- S103 deliberately omits the deal from client replay comparison.
- S225 requires both that a message is judged once and that refusals may be retried, without specifying which determination survives.

Ignoring the presently available deal is sensible for the replay of a successful birth. That reasoning cannot be extended to an unsuccessful determination.

**Correction required.**

Give 28 an explicit obligation to preserve the original verified message, its thread or other matching evidence, the initial disposition and the commissioning decision.

A retry may complete a previously established association or use new evidence that connects the same message to its own deal. The mere appearance of a new eligible deal is insufficient.

Add cases for X followed by Y, a delayed signing of X, a second message on an existing job, and an ambiguous message becoming apparently unambiguous through unrelated changes.

Do not simply require `signed_at <= said_at`. The plan permits an initial inquiry before signing.

---

### A3 — The replay key confuses the source with the party later attributed to the message

**Claim:** `(came_through, channel_id, party_id, source_key)` ensures one birth per message across every source in scope.

**Verdict: REFUTED.**

**Finding.** S71–74 makes an attributed party part of every source's numbering namespace.

That works for two independently numbering subscribers. It fails for an entrance that numbers messages once for the whole account.

Consider a mailbox with an account-wide event number 42.

1. Its event 42 is attributed to party A and opens A's job.
2. A later delivery of that same event is associated with party B through changed account configuration, a different contact determination, or a transferred entrance.
3. Both A and B have legitimate relationships and signed deals.
4. The proposed unique keys differ in `party_id`.
5. The database permits both births.

The reverse error is also possible. A single party may operate two systems with independent number sequences behind one channel. Two legitimate orders numbered 42 collide unless the caller constructs a further namespace correctly.

A message's asserted `Message-ID`, an authenticated provider event ID, a mailbox's local message number and a subscriber's order number have different uniqueness domains.

**Evidence.**

- P911–913 requires the source's own key.
- S71–74 assumes the numbering domain is account plus party.
- S194 tests the two-subscriber case and the same outsider changing companies. It omits the same account-wide event reattributed to a different party.
- [The H9 review](work/Codex/2026-12-16%20-%20MyClaw/Rapor.md), lines 17–18, expressly requires the verified numbering domain, stable source identity, original attribution and content fingerprint.

The contract also compares headline and words only. A message with unchanged text and different attachments can receive the previous answer. A reconstructed headline can reject a genuine retry.

**Correction required.**

Represent a stable, verified source namespace and its event number independently of the resolved customer identity. The namespace can be an account, an authenticated subscriber system, or another verified issuer, according to where that issuer guarantees uniqueness.

For a successful birth retain or immutably reference:

- Source namespace and source event key.
- Original verified company, use, party, client, contact and authority.
- Contact principal and effective event time.
- Original content fingerprint covering relevant message components, including attachments.
- The commission and resulting job.

At a collision, compare the original attribution and content. Conflicting attribution must never permit a second birth or disclose the existing job.

The durable inbound record remains piece 28's. Piece 24 owns the birth's unique key and must establish its meaning now.

---

### A4 — The authorization decision can combine facts from different instants

**Claim:** The stated locks make the commission decision safe under READ COMMITTED.

**Verdict: REFUTED.**

**Finding.** S99 and S123 lock the party or CEO, the deal and the new job. The authority, contact and channel use are read without a corresponding mutation protocol.

A possible execution follows.

1. Birth reads an authorized contact and valid use at message time.
2. Birth waits for the deal.
3. The contact is erased, or the authority's end is recorded before the message's effective time.
4. The deal becomes available.
5. Birth continues using its earlier authorization result.
6. The foreign keys accept the rows because their identities have not changed.

There is an additional independent hole. S105 asks whether the authority was in force and whether its relationship is a client's relationship. It does not require the relationship itself to have begun at `said_at`.

An authority may have started before its relationship. The standing schema does not compare the two starts.

**Evidence.**

- Piece 17 SPEC:77–84 defines the half-open interval.
- Piece 17 SPEC:330–331 says the in-force determination reads both authority and relationship.
- `0010-who-is-dealt-with.sql:67–84,121–135` permits separate start instants.
- `0014-what-stands-fixed.sql:65–75` fixes identity and permits an end.
- `fn_fixed.sql:46–54` permits a past end.
- PostgreSQL's foreign-key `KEY SHARE` does not exclude an ordinary non-key update.

A legitimate authority ending **after** the message must remain valid for that message. Testing current authority alone would introduce a different error.

**Correction required.**

Specify the authorization instant and a common lock order for the participating mutable rows. After any wait, read the controlling facts in a fresh statement.

Require the authority, its relationship and the use to contain `said_at`. Require the deal to be signed and in force at the named birth decision instant. Specify how contact erasure interacts with first birth and replay.

Hand the future ending doors the same ordering and the obligation to preserve the historical interpretation of accepted events.

---

### A5 — Several wrong birth rows satisfy every proposed key

**Claim:** The database refuses a birth whose deal, giver, authority or channel belongs elsewhere, as case C requires.

**Verdict: REFUTED.**

**Finding 1 — Client-specific channel use.**

A job and its authority name client A. The supplied use serves client B of the same company. Its `channel_id` agrees with that use.

Both proposed channel foreign keys pass:

```text
(company_id, use_id)
(use_id, channel_id)
```

Neither compares the use's client with the job's client. The door's step 5 would refuse a correctly implemented call. The direct-row promise in S190 is stronger than the proposed keys.

**Finding 2 — Work sold.**

A signed deal is for a website. The job names a different type, with the same company and client. The deal foreign key passes because it contains no job type.

**Finding 3 — Internal giver.**

A job claims `came_through = 'ceo'` and names an external giver. Its birth copies that giver, with no contact. `job_births_given_fkey` agrees with the job. The nullable contact makes `job_births_giver_fkey` inapplicable.

**Finding 4 — Birth existence.**

The proposed birth row must find a job. A job need not find a birth. Direct insertion of a valid `received` job remains possible without a commission record.

**Evidence.**

- S62–70,190.
- `0016-jobs-parts-and-the-law.sql:12–46` checks forms and the prohibition on client-originated own work. It does not check giver kind or deal.
- Chain:224–225 requires reciprocal keys for two rows that must stand together.
- Piece 20 SPEC:607–608 explicitly leaves first insertion to this piece.

**Correction required.**

Make the intended enforcement boundary explicit.

1. Bind sold type to job type wherever a deal stands.
2. Bind a client-specific use to its served client. A company mailbox carrying reception mail must have a separate, explicit case.
3. Establish the CEO giver through a verified principal rule. Never rely on the origin word alone.
4. Either enforce job/birth completeness for new births with a deferred reverse relationship compatible with standing rows, or register an explicit adaptation and prove completeness through the sole-writer rule and transaction tests.
5. Make case C demand exactly what the database enforces. Test the remaining authority rules through the door.

This finding concerns the promised integrity of the contract. It does not establish that a runtime login currently has direct table access.

---

### A6 — The signed book remains editable until its first job

**Claim:** A signed version's tool list is published with the version and changes only through another version.

**Verdict: REFUTED.**

**Finding.** S162 says:

> A version's needs are closed by its first job.

The following sequence is explicitly permitted.

1. Publish signed version 1 with tool A.
2. Commit it.
3. Add tool B before the first job names version 1.
4. Start the first job.
5. The job sees a requirement outside the list published with the signed book.

The hash, version and book row remain unchanged. The meaning of the signed version has changed.

**Evidence.**

- P174–176 says a changed list of needs is a new version.
- B819 requires publication with the version.
- Piece 18 SPEC:566–572 expressly assigns this unresolved defect to piece 24.
- `0014:85–87` protects the book row. Its protection does not extend to children.

The proposed `FOR UPDATE` guard addresses concurrent insertion against an existing pin. It cannot establish the boundary at signing.

**Correction required.**

Close the list when the book is published, including the valid empty list. Publication must contain the whole version and its needs in a single transaction and leave no later insertion route onto that signed version.

At this stage a single controlled publication path with database enforcement is sufficient. There is no need to build the full library lifecycle.

The decisive case must attempt to append a need **after publication and before any job exists**. The current proposed implementation would accept it.

---

### A7 — A job can start its first actual work without a required tool

**Claim:** Every job starts work only after its book's tool requirements are satisfied.

**Verdict: REFUTED.**

**Finding.**

1. A job is born missing a tool. It enters `waiting / need`.
2. The grant is supplied.
3. `needs_sweep` moves it to `working`.
4. No worker has claimed any part yet.
5. The grant is withdrawn.
6. `run_claim` finds a `working` job and skips the needs condition by S164.
7. The part is taken without the tool.

This happens before any actual work has begun. S210's acknowledged limitation for work already underway cannot cover this case.

There is another interval between the claim's second candidate read and `job_transition`. A concurrent grant withdrawal can cause `job.need_unmet` to abort the entire claim instead of letting the claim continue to another eligible job.

**Evidence.**

- P1220–1222 requires the check before work starts.
- S163–167,210.
- `run_claim.sql:44–54,86–108,119–128` checks a candidate twice and moves the job only if it was `routed`.
- The standing `job_transition` and `part_transition` do not independently verify tool grants.

**Correction required.**

The thin solution is to include the needs condition in every new claim, before and after the job lock, with a final consistent check of the grants through the taking of the part.

Already running work can retain the stated stage-1 limitation. A new take must have permission to begin.

Define the answer when the last check loses a grant. The attempted run must disappear and the other eligible jobs must remain claimable.

Add the missing **grant → sweep → revoke → first claim** case and revoke during the claim's final interval.

---

### A8 — The client card can exist without its short front reaching the master

**Claim:** Every new client job starts its master with the client's short front.

**Verdict: REFUTED.**

**Finding.** The new card is one desk entry containing the entire front and up to fifty further names.

The shelter protects its headline. The standing body budget can omit its body.

A master can therefore receive:

> Kept of this client: 55

with no identity, language, brand, preferences or prohibitions.

Even a perfectly valid five-entry front can exceed the minimum available character budget after JSON escaping. A body with one visible character and 999 control characters satisfies the standing nonblank and length rules. An independent JSON calculation for five such entries produced **30,430 characters**.

An ordinary card can also lose its body when the preceding spec, brief, decisions and plan consume the available space.

**Evidence.**

- P1138–1144 says the short front reaches the master at every job's start.
- B722 assigns the front to 24.
- S132–139 promises shelter.
- `desk_read.sql:190–214` hands the body only if the reservation calculation allows it.
- `0019-memory.sql:59–60,70–74` bounds individual bodies, not the serialized card.

**Correction required.**

Give the short front its own delivery guarantee. Either reserve a separately bounded representation for it or require the assembler to retrieve and include the actual front before starting the master when the slice returned only a headline.

Keep the additional names behind that front.

A test must inspect what the master can actually receive on the fullest desk, with a long brief and five nonempty front records.

Also define how a worker handles a named entry that has changed since birth. `memory_recall` returns the version currently in force. It cannot promise the historic version named on the card.

---

### A9 — The contract conflicts with the screening sequence and refusal record

**Claim:** Piece 25 can attach its screen without changing the meaning of this birth contract.

**Verdict: REFUTED.**

**Finding.** S223 requires a screening part at the first place, with all the others depending on it. S155 creates every type part at birth.

B859 says:

> nothing else of the job is opened until it is done

These create different permitted states. A waiting production part with an existing spec and desk entry has already been opened.

There is a second conflict. S115 requires every refusal to raise and keep nothing. B547–551 requires a screening refusal to be recorded with its source, key and ruling. A raised exception rolls back an event written in its own transaction.

S23 and S225 assign refusal recording to 28. Piece 25 arrives before 28, and the CEO route also requires screening.

**Evidence.**

- P321–323 requires the code screen before birth and the first screening part.
- Piece 21 SPEC:466 and B859 require screening before opening other parts.
- Piece 19 SPEC:564–567 and B837 require a refusal that survives to be returned and recorded by an outer door.
- S81–83 provides only `(job, born)`, with `false` already reserved for replay.

**Correction required.**

Specify the two distinct screening steps now.

1. The pre-birth code check has a durable refusal or pending-decision outcome capable of surviving without a job.
2. The screening part is the only initial part permitted by the standing handoff until it succeeds. Preserve the selected production policy so its later expansion cannot silently change.
3. Define precedence where a ruling and a missing tool coexist.

If opening dependent rows before screening is deliberately preferred, register that as an adaptation of B859 and prove why those rows introduce no premature work or disclosure.

No screening implementation is required in piece 24.

---

## 2.3. Corrections to make in this piece

### B1 — Input types, empty values and replay equality are underspecified

**Claim:** A test writer can determine the exact legal input and replay comparison from decision 4.

**Verdict: REFUTED.**

**Finding.** S95 does not settle NULL versus empty text, array dimensions, null elements, lower bounds, or what constitutes one assumption line. A blank brief or malformed headline can reach `fn_desk_write` after earlier work instead of failing at the promised shape check.

S130 formats due dates to seconds. PostgreSQL stores microseconds. A due date of `12:00:00.900000Z` becomes `12:00:00Z` in the terms.

The CEO replay also needs to compare with the immutable original order. Comparing against a later changed tier, due date or latest terms would reject an authentic replay.

**Evidence.** S95–103,130–131,232. Piece 22 SPEC:46–55,161–170. `fn_desk_write.sql:29–77`.

**Correction required.** Specify the complete input shape, timestamp precision, NULL-safe equality and immutable comparison source. Require an exact ordered JSON representation where order is part of the contract. `jsonb` object serialization cannot serve as a promise of insertion order.

### B2 — Part opening permits an unnamed called worker

**Claim:** Every called part is assigned to a specific agent different from the owner.

**Verdict: REFUTED.**

**Finding.** S151 refuses an empty agent only in the owner's role. An empty agent in another role passes. The standing claim can choose any eligible agent in that role. On another lane it can leave the part without an agent.

The template also inherits almost all checks by reference without naming its own foreign keys, nullability and the precise representation of an empty dependency list.

**Evidence.** B858. Piece 21 SPEC:197–200. `run_claim.sql:103–107`. S143–153.

**Correction required.** Require a called part's named agent and matching role, distinct from the owner's agent. Define the root part's no-needs argument, reject a null array member and unmatched role, and name both template foreign keys and both dependency references.

### B3 — The master-selection rule can contradict one office, one master

**Claim:** Least-loaded assignment among agents of an owning role preserves the decided master model.

**Verdict: REFUTED.**

**Finding.** With agents M1 and M2 in the same role, a website can go to M1 and the next related job type to M2. Two simultaneous births can also select the same apparently least-loaded agent.

A job still has one master. The stronger office-level interpretation is unproven.

**Evidence.** P1174–1186. Piece 18 SPEC:125–130. S119–120.

**Correction required.** For stage 1, use one designated active master for the trial's owning role, or explicitly limit the promise to one owner per job. Treat the load calculation as a snapshot choice unless load balancing is actually serialized. Do not introduce a capacity scheduler here.

### B4 — A missing need can disappear from the historical explanation

**Claim:** A job which waited tells the CEO what was missing.

**Verdict: REFUTED.**

**Finding.** A checker lacks the browser tool. An alert is raised. The tool is granted before the CEO opens the alert. `fn_job_lacks` now answers nothing. The historical event tells him only that something was missing.

**Evidence.** B532–533. S163–165,211. The event payload is flat and bounded by `0015:49–56`.

**Correction required.** Keep at least the missing role and tool identifiers that caused the wait, with a count when several were missing. Preserve the live query for what is missing now. Avoid placing an unbounded list into the event payload.

### B5 — Stage 1 accepts value tiers whose required protections it will not execute

**Claim:** Retaining all three tiers while ignoring their operational differences is consistent with the thin stage.

**Verdict: REFUTED.**

**Finding.** A signed valuable job can become a normal production sequence even though its recorded tier calls for additional safeguards.

**Evidence.** B44–49 excludes tiers above normal. Piece 20 SPEC:68–69 says “Stage 1 writes `normal` only.” S38,92,212 allow all three and acknowledge that they are not obeyed.

**Correction required.** Keep the standing three-word database vocabulary. Restrict stage-1 executable births to the supported tier, with an explicit unsupported-class outcome. Never silently downgrade a valuable commission.

### B6 — The chain change lacks the required populated-table proof

**Claim:** S204's general T, L, M cases carry all mechanical and upgrade obligations.

**Verdict: REFUTED.**

**Finding.** Moving the external principal from 26 to 24 also moves its proof. The contract does not explicitly bring the populated-principal upgrade test forward. It changes `book_tools`' primary key and introduces a required column without naming an exclusive preflight lock.

**Evidence.** B810,833,838. Chain:100–113,128–145,396–435. Piece 18 SPEC:350–367.

**Correction required.**

- Carry the populated file-19 upgrade with existing humans, bound CEO, service and agent principals, contacts and standing authorities.
- Preserve the successful and failing upgrade controls of piece 18.
- Lock `book_tools` before determining that it is empty. Refuse a populated incompatible table atomically.
- Define `fn_book_used` in full in `0020` and its function file. Hold both forms equal.
- Re-enable every replaced trigger `ALWAYS`.
- Update fixtures, grants, snapshots, protected lists, reference words, upgrading roots and locks.
- Scope the sole-writer checks to **insertion**, since the standing transition and attempt doors legitimately update jobs and parts.

### B7 — The desk changes weaken existing protection unnecessarily

**Claim:** A permanent reduction to 23 protected check notes is necessary and preserves standing behaviour.

**Verdict: REFUTED.**

**Finding.** The proposed arithmetic is safe. The same reduction applied to older desks changes which existing check notes are protected. The standing tests explicitly require the newest 25.

The proposed random request UUIDs also depart from the specific source-and-position rule in B871.

**Evidence.**

- `foundation/tests/desk/very-large-desk.test.ts:126–130`
- `foundation/tests/desk/cases/budget.ts:180–207`
- Piece 22 SPEC:527.
- S139,155.

**Correction required.** Preserve 25 protected notes on desks without the new entries. Calculate the new allowance for desks that actually carry them. Write the changed expectations as explicit adaptations where necessary.

Use distinct requests for the brief, terms, card and every numbered part's spec. Either retain deterministic source-and-position UUIDs or register the alternative explicitly and prove that repeated outer calls cannot reach the writer again.

### B8 — Two recovery paths can wait indefinitely

**Claim:** A resolved wait always leaves the job with a way back into work.

**Verdict: REFUTED.**

**Finding.**

1. A job waits on a choice.
2. The choice is recorded.
3. A required tool is missing, so resume is refused.
4. The tool returns.
5. The job is still waiting on `choice`.
6. `needs_sweep` considers only `need` waits. Nothing in S224 assigns responsibility for retrying the completed choice.

Separately, S228 says the engine asks until `nothing`. S166 returns `again` while eligible work is locked. A held row can therefore induce a continuous loop.

**Evidence.** S166–167,224,228. B845,863. Piece 21 SPEC:470 explicitly says `again` is never asked in a closed loop.

**Correction required.** Bind the owner of each resolved wait to an autonomous retry keyed to the original wait event. End the current sweep pass on `again` and retry at the next bounded opportunity. Include all the later waits in the handoff, not only choice.

---

## 2.4. The commission and every nullable key

The following is the direct PostgreSQL examination.

`MATCH SIMPLE` does not check a composite foreign key when any referencing member is NULL. PostgreSQL also accepts a `CHECK` whose result is unknown.

| Proposed key | Empty member | Assessment |
|---|---|---|
| `deals_client_fkey` | Neither allowed | Sound. |
| `deals_job_type_fkey` | Not allowed | Sound. |
| `principals_contact_fkey` | `contact_id` | Correct only when the rewritten kind check requires it for `external` and forbids it for every other kind. |
| `job_births_job_fkey` | Neither permitted | Sound if `company_id` is explicitly non-null. |
| `job_births_job_own_fkey` | Neither | Generated `own` closes the absent-client hole. |
| `job_births_job_client_fkey` | `client_id` | Safely backed by the generated-own key. |
| `job_births_given_fkey` | Neither origin nor giver allowed empty | Holds agreement with the job. It does not establish the giver's authority. |
| `job_births_deal_fkey` | `deal_id`, `client_id` | Requires an explicit equivalence of their presence. No sold-type agreement. |
| `job_births_use_fkey` | `use_id` | Requires the complete outside shape. Does not check a served client. |
| `job_births_channel_fkey` | `use_id`, `channel_id` | Agrees on the channel when both are given. |
| `job_births_authority_fkey` | `authority_id`, `client_id` | Sound with the complete outside and job-own rules. |
| `job_births_contact_fkey` | `authority_id`, `contact_id`, `party_id` | Sound when all three are present. |
| `job_births_giver_fkey` | `contact_id` | Sound for an external giver. Skipped on CEO births. |
| Template dependency keys | None when all three columns form the primary key | Sound if the two composite references are explicit. |
| `book_tools` key | No member permitted empty | Correct role-specific identity. |

The five external columns require a real two-branch check. The following condition is insufficient:

```sql
(came_through = 'client') =
(use_id IS NOT NULL AND channel_id IS NOT NULL
 AND authority_id IS NOT NULL AND contact_id IS NOT NULL
 AND party_id IS NOT NULL)
```

An internal row with some external columns present passes that expression. I enumerated all 32 presence combinations. **Thirty partial combinations pass the incorrect internal branch.**

The safe form is equivalent to:

```sql
CASE
  WHEN came_through = 'client' THEN
    num_nonnulls(use_id, channel_id, authority_id,
                 contact_id, party_id) = 5
  ELSE
    num_nonnulls(use_id, channel_id, authority_id,
                 contact_id, party_id) = 0
END
```

The commission rule must independently require:

```sql
(deal_id IS NOT NULL) = (client_id IS NOT NULL)
```

Other nullable checks must expressly handle an absent `due_at`, absent `ends_at`, optional `rule` and optional template role. For example, `isfinite(ends_at) AND ends_at > signed_at` is unknown for an open deal.

**Verdict on the intended job-own pair and external identity keys: STANDS AFTER ATTEMPTED REFUTATION**, subject to the explicit checks above.

**Verdict on the wider direct-row guarantee: REFUTED**, for A5.

---

## 2.5. The key and the subscription

### What survives the attempted refutation

- A non-null unique `deal_id` prevents two successful births against the same stage-1 deal.
- PostgreSQL's ordinary nullable unique deal key permits several company-only births.
- `NULLS NOT DISTINCT` on the proposed source key correctly deduplicates CEO orders with empty channel and party.
- A contact for A and another for B can share an email address under `contacts_party_email_key`.
- Separate principals for those contacts preserve the two represented capacities.
- A contact's party and a principal's contact are correctly identified as facts that must become fixed at first durable reference.
- Looking up a previous birth before rejecting an ended deal is correct. The original result must survive changes in current circumstances.

### What the subscription would inherit incorrectly

| Later requirement | Present foundation | Required change or handoff |
|---|---|---|
| Several clients through one entrance | Supports two party-local numbers | Establish the actual source namespace. A3. |
| One authorized accountant for two firms | Supports separate contacts and principals | Verify which capacity the person is acting in. An address alone is insufficient. |
| A commitment instead of a deal | Present commission check and signature require a deal | Later add an exclusive commission alternative and atomic allowance reservation. |
| Several jobs from one subscription | A deal's unique is unsuitable for a recurring entitlement | Keep the deal rule for stage 1. Do not reuse it for a period allowance. |
| Subscriber's own operational office | Current client memory is shared across that client's jobs | Separate subscriber operations from DxB's client work and its billing relationship. |
| Account transfer | Old use and party are recorded | Stable issuer and immutable first attribution still required. |
| Renewed access credential | A token is absent from the birth key | Good. Preserve the same source identity through rotation. |
| Subscriber leaves | Kept rows and copied card remain | The later erasure contract must reach those copies and any associated content. |

S54 says a user of an outside front is always a contact with authority. P817–826 permits a mapping to a client **or to an office's own record**. A guest, audience member or a subscriber's buyer must not automatically become a holding-wide party.

The contract already recognizes most of the subscriber-office problem at S213. Retain that restraint. It is premature to build tenancy, subscriber authentication, payment processing or a second operating environment here.

### What cannot safely be reconstructed later

The following must be retained at the first durable attribution, either on the birth or through an immutable source reference:

1. Which source actually issued the event number.
2. The source's original event identity.
3. Verified message time and receipt time.
4. The verified company, channel, dated use and represented party.
5. The client relationship, contact, authority and principal under which the request was made.
6. The original content identity, including relevant attachments.
7. Which signed commission authorized it.
8. The original words, agreed work, selected type and book.
9. The original disposition and resulting job.

Today's address, authority, account owner, active deal and current memory cannot reliably supply those historical facts.

---

## 2.6. Walk through time — READ COMMITTED

### Existing lock order

The standing SQL establishes the following order.

| Door | Locks and decisive reads |
|---|---|
| `job_transition` | Job `NO KEY UPDATE`, fresh status read, event, update. Lines 31–35,59–69. |
| `part_transition` | Locate parent, job `NO KEY UPDATE`, fresh state, affected parts in UUID order, event, update. Lines 35–45,91–137. |
| `run_claim` | Unlocked ordered candidates, job `NO KEY UPDATE SKIP LOCKED`, fresh complete eligibility, run insertion, transitions. Lines 38–128. |
| `engine_sweep` | Engine, job, run, affected parts in UUID order. Uses skip or bounded acquisition. Lines 32–119. |
| `fn_run_may_act` | Run `NO KEY UPDATE`, then fresh life, status and principal checks. Lines 26–51. |
| `fn_desk_write` | Job `NO KEY UPDATE`, request lookup, entry and input insertion. Lines 90–200. |
| `memory_decide` | Proposal, then client or company `NO KEY UPDATE`, then fresh version query. Lines 40–85. |
| `fn_event` | Scope read, look, event issuance and optional alert. Foreign-key checks acquire compatible reference locks. |

The birth has no existing job visible to another session. A second session cannot legitimately claim its parts before commit.

### Interleavings

| Race | First transaction commits | First transaction rolls back | Verdict |
|---|---|---|---|
| Same message, simultaneous birth | Waiting caller must read the committed birth in a new statement and return `born=false` | Waiting caller may create the job | Sound with the correct shared lock and fresh lookup |
| Same party, two first births, different deals | One external principal, two jobs | Remaining birth creates the missing principal | Specify the actual lock row |
| Two messages on one deal | One birth, second receives `birth.deal_has_a_job` | Second may consume the deal | Sound with locked deal recheck |
| CEO order and client mail on one deal | Different giver locks meet at the deal | Survivor can consume the deal | Sound with a fresh post-lock query |
| Different parties on one entrance | Both may proceed independently | Neither depends on the other's data | Conditional on A3 and actual lock scope |
| Birth beside deal end | End-first must be refused. Birth-first can validly precede the end | Re-read the unchanged deal | Require a fresh check after locking |
| Birth beside authority end | A past effective end can invalidate the earlier authorization result | Original authorization remains | **A4** |
| Birth beside contact erasure | Earlier contact read can become stale | Original contact is still usable | **A4** |
| Birth beside claim | Precommit scan sees no new job. A later scan sees its complete committed state | No job is claimable | Stands |
| Birth beside engine sweep | No uncommitted run or new part is visible | Nothing of the birth survives | Stands |
| Birth beside needs sweep | Sweep can only examine a committed job | No job remains | Stands |
| Claim beside needs sweep | Job lock serializes changes. Eligibility must be read again | The other caller judges the previous state | A7 and B8 remain |
| Birth beside new book version | A coherent older or newer published version is defensible at a defined selection instant | Uncommitted version is invisible | Define the selection instant and policy snapshot |
| Birth beside insertion of a need | `FOR UPDATE` on the book conflicts with the pin's reference lock | The transaction that continues sees no rolled-back change | Requires fresh reads. A6 remains |
| Birth beside memory acceptance | Card must represent either the complete earlier state or the complete later state | Uncommitted acceptance cannot enter the card | Sound with one snapshot |

### Deadlock judgement

**Claim:** The existing doors inherently deadlock a normal new birth.

**Verdict: STANDS AFTER ATTEMPTED REFUTATION** for the *absence* of such an inherent cycle under the stated single-call transaction discipline.

The new job is private to the transaction. Existing claim and sweep doors cannot hold it while waiting for the giver. Their normal foreign-key checks are compatible with `NO KEY UPDATE`. Memory's acceptance does not need the new job.

The following lock issues must nevertheless be settled before implementation.

1. **S99 versus S123.** S99 names the authority's party. S123 says “the party's or the CEO's principal.” There is no party principal. There may be multiple contact principals, and the required one may not exist yet. Name `os.parties.id` explicitly if that is the intended serialization row.
2. **Waiting inside one statement.** A joined query which waits for a row lock cannot be relied upon to refresh every other relation in the same statement. Acquire the row, then perform a separate query.
3. **Book locks.** `FOR UPDATE` is stronger than the usual chain lock and is needed for the proposed pin interaction. Document the exception. A shared lock later upgraded by two publishers can deadlock.
4. **Future answering run.** An outer worker door that needs an existing job must follow job-before-run. Run-before-job can meet `run_end` in the opposite order.
5. **Multiple births in one transaction.** A transaction taking party A then B can deadlock another taking B then A. Preserve the one-call transaction rule. Apply a consistent order where a later operation really requires multiple existing rows.
6. **Memory.** A new card implementation must not take client-then-proposal locks. `memory_decide` takes proposal-then-client. No such locks are necessary for copying immutable accepted records.
7. **Future authorization writers.** Once authority, use and contact locks are added, their ending and erasure doors must use a consistent order.

The assertion at S123 that no other door takes the first two locks is insufficient as a permanent concurrency contract.

**UNVERIFIED:** actual lock waits, deadlock detection and execution plans need the PostgreSQL bench. No database result is claimed here.

---

## 2.7. Whole or not at all — statement-by-statement walk

| Order | Expected write | Standing rule | Assessment |
|---|---|---|---|
| 1 | Establish or find the external principal | `0012:80–90`, replaced by 0020 | Valid after the change, with correct unique contact and fixed identity. |
| 2 | Insert job | `0016:12–46` | Use `received`, NULL `status_event_id`, valid scope, type/book pair, principal IDs, priority and tier. |
| 3 | Establish job lock | Piece 20 decision 13 | The new row is already transaction-private. All nested doors must take the same job lock when required. |
| 4 | Insert birth record | S61–77 | Correct placement after the job. A5 limits direct-row protection. |
| 5 | Send company look | `fn_look:20–33` | Use `os:company:<uuid>` derived from the job. Retain ordinary failure code. |
| 6 | Write `job.opened` | `fn_event:31–62` | Pass the job alone as scope, optional causal run, flat payload. Do not attach this event to `status_event_id`. |
| 7 | Write brief | `fn_desk_write:29–52,90–108` | Job, actor and unique request required. No run, source part, target part, replacement or closing. |
| 8 | Write terms | `0018:33–41,60–62` | Rejected until the new kind and no-run rules are installed. |
| 9 | Write client card | Same | Same amendments required. A zero-entry card must have a legal body representation. |
| 10 | Insert first part | `0016:50–84`, `0017:17–22` | `waiting`, NULL event, `attempts=0`, positive explicit cap. |
| 11 | Insert dependencies | `0016:88–97` | Both endpoints already exist under the same job. |
| 12 | Write `part.opened` | `fn_event:31–52` | Pass the part alone. The writer derives the job, client and company. |
| 13 | Move eligible part to ready | `part_transition:47–60,112–137` | Legal while job is `received`. Only entry into `working` before routing is refused. |
| 14 | Write that part's spec | `fn_desk_write:110–117,155–158` | Legal in `waiting` or `ready`. No intervening claim can see it before commit. |
| 15 | Repeat in template order | `needs_place < place` | Acyclic if all template references and ordering are enforced. |
| 16 | Route through `job_transition` | `job_transition:37–49,59–69` | Legal when type exists. Event before update. |
| 17 | Check pinned book | S159–166 | Must observe one coherent publication and current grants. |
| 18 | Enter `waiting / need` and alert | Amended `job_transition` | Legal. The same event must own the alert and status move. |
| 19 | Commit | PostgreSQL transaction semantics | Job, entries, parts, events and transactional broadcasts become visible together. |

The standing `fn_moved` guard requires the appropriate first status and an empty first movement event. It then requires the exact event for each transition in the same transaction. The proposed ordering respects this.

**Verdict: STANDS AFTER ATTEMPTED REFUTATION** for atomicity of the ordinary sequence, conditional on the specified changes.

Case W must also distinguish ordinary send failure from a transaction failure. `fn_look.sql:27–33` rethrows class 40 errors. Cancellation and failed assertions also escape. The case “a failed send leaves the birth” is therefore too broad.

A rolled-back sequence number may leave a gap. It is not a surviving event.

---

## 2.8. The desk — arithmetic and compatibility

### The proposed arithmetic

The standing minimum budget is 20,000 characters, of which 600 are reserved for omission notices.

```text
Available                             19,400

Spec                                      1
Brief                                     1
Terms                                     1
Decisions                                40
Plan                                      1
Card                                      1
Handover                                  1
Protected check notes                    23
                                        ───
Total                                    69

69 × (80 + 200)                      19,320
Remaining protected allowance             80

7 omission notices × 80                 560
Maximum charged with those notices   19,880
```

**Verdict: STANDS AFTER ATTEMPTED REFUTATION.**

The number of sections that can lose rows remains seven because terms and card are fully sheltered. There is no eighth omission notice from those additions.

The proof assumes that shelter is implemented for both new kinds in the reservation calculation, not just inserted in the display order.

### A better bound

The new headlines have much shorter fixed forms than the general 200-character maximum.

- Terms headline is 33 characters.
- Card headline with a 19-digit count is at most 40 characters.

With those bounds enforced, 24 protected check notes fit even when both entries exist:

```text
68 × 280 + (80 + 33) + (80 + 40) = 19,273
```

That leaves 127 characters under the same minimum allowance. There is also no reason to reduce the existing 25 on an older desk containing neither new entry.

I independently applied piece 22's walk to its existing 20,001-character fixture.

| Protection | Omitted note | Charged characters |
|---|---:|---:|
| Existing 25 | 45 | 19,401 |
| Proposed blanket 23 | 47 | 19,202 |

The changed algorithm can retain an earlier note while dropping a newer note that the existing case protects. This is a concrete compatibility change.

### Every affected desk rule

| Standing mechanism | Required treatment |
|---|---|
| `desk_entries_kind_check` | Add `terms`, `card`. |
| `desk_entries_part_check` | Both remain job-wide, without target part. |
| `desk_entries_run_check` | Both require empty run and source part. Neither may enter the run-authored branch. |
| `desk_entries_body_check` | Require legal terms. Specify zero-memory card representation. An empty string fails the existing rule. |
| `desk_entries_headline_check` | Both fixed titles fit. Preserve visible-character rules. |
| `desk_entries_request_key` | A separate request for every entry. |
| `desk_entries_replaces_key` and line FKs | Prohibit replacement of a birth card by a worker. Explicitly decide whether birth terms have a later version line. |
| `desk_entries_closes_check` | Neither new kind may close. |
| New single-entry indexes | Specify their predicates. A permanently unique kind per job conflicts with the proposed stage-2 terms replacement unless changed later. |
| `desk_entries_kept` | Remains unchanged. |
| `desk_inputs` | Existing same-job and earlier-entry constraints remain applicable. |
| `desk_reads_shape_check` | Add both section names. Otherwise the page audit insertion fails even if the page query works. |
| `fn_desk_write` | Extend accepted kinds, role shapes, one-standing-entry checks and body rules together. |
| `desk_write` | Existing closed vocabulary already excludes the new kinds. Retain explicit refusal tests. |
| `desk_read` | Add the two single entries, order, protection, reservation, occurrence and cost treatment. |
| `desk_headlines` | Extend section validation and single-entry retrieval. Preserve the empty-page answer and `all`. |
| `desk_open` | Existing implementation is generic enough. Test both new kinds and their measurement. |
| `desk_reads` measurement | Verify charged characters, entry count, omissions, empty page and rollback. |

`desk_write` and `desk_open` need no signature change merely to support these new kinds. Their unchanged behaviour must still be exercised.

### Memory boundary

`fn_memory_last.sql:34–42` compares company, client and proposal ownership. `fn_memory_in_force.sql:8–12` removes withdrawals after determining the latest version.

**Verdict: STANDS AFTER ATTEMPTED REFUTATION** for scope isolation when those functions are used correctly.

Require one invocation of the complete in-force query for the card, with the proposal ID supplying its words. Derive the arguments from the newly inserted job. A company-only job must never call the card reader with a NULL client, since that is a valid request for company memory.

Five more cases are needed:

- Company and client happen to have identical UUID values.
- Two clients of one company have identically named entries.
- The same party is a client of two companies.
- An acceptance commits between the card's selection and its write.
- An entry changes or is withdrawn after the card was written and before `memory_recall`.

The last case must show the old card version and the current recall version separately.

---

## 2.9. The needs

### Outcomes that should be binding

| Situation | Required answer |
|---|---|
| No pinned book | No declared book need. |
| Master lacks checker tool, book assigns it to checker, checker has it | Proceed. |
| Checker lacks its declared tool, master has it | Wait. |
| Several requirements, one missing | Wait, identify the missing requirement. |
| Tool granted during wait | Resume autonomously, subject to the other wait conditions. |
| Tool withdrawn before first claim | Do not start. |
| Tool withdrawn after sweep but before claim | Do not start. A7. |
| Tool withdrawn while a run is doing existing work | Retain the declared thin-stage limitation. |
| New book version published | Old job continues to use its original version. |
| Extra requirement appended to a published version | Refuse, even before first birth. |
| Requirement names a machine tool for an unwalled seat | Detect the unsatisfiable policy before publishing it. |

The last case follows from `0012-who-works.sql:52–61`. The standing grant rule refuses an unwalled role paired with a machine tool. A book can nevertheless require that combination under the proposed key.

A job must not be put into a permanently unresolvable wait through a policy configuration that the standing grant table cannot satisfy.

A second configuration problem is a book naming a seat unrelated to its actual work. The book is a declaration of requirements, so enforce its consistency with the type's actual seats at publication. No new runtime framework is necessary.

### A claim that deserves to stand

**Claim:** Needs belong to the book version and the role using the tool.

**Verdict: STANDS AFTER ATTEMPTED REFUTATION.**

The proposed three-column identity is the right thin representation. The error is in its publication boundary and the time of its enforcement.

---

## 2.10. The rows required by subsequent pieces

| Piece | What it needs from 24 | Assessment |
|---|---|---|
| 25 | Stable commission and source references, durable screening outcome, first screening part | A3 and A9 must be resolved. |
| 26 | External principal, fixed contact identity, separate choice and approval waits, immutable deal reference | Principal work is appropriate. Preserve precise wait identity and autonomous recovery. |
| 27 | Exact job and delivery authority, release wait integration | Job key is sufficient. Recovery must include release. |
| 28 | Genuine source identity, verified effective attribution, intake record and original disposition | Current source namespace is inadequate. A2–A3. |
| 29 | Turn reference, current answering run, CEO giver, delegated actor and source relationship | `run` and text key alone do not prove delegation. Record the typed relationship when turns arrive. |
| 30 | Menu-owned part policy, dependencies, check role, pinned book needs | Suitable substrate. Complete role, template and publication constraints. |
| 31 | Reproducible site job, later parts, second message, accepted memory, second birth | Achievable after the preceding corrections. |

Two points deserve explicit treatment.

**The external account identity.** S225 postpones fixing `channels.platform` and `platform_ref` until 28. Piece 24 already stores the channel key and uses its identity to decide uniqueness. Fix the stable account identity at its first durable use, preserving the later tombstone mechanism of piece 17. Reapply the relevant RESTRICT keys.

**The book comparison at 44.** S231 offers a type without a book or an argument that does not exist. B648–651 and B690–692 require the same starting state, with the book's text alone differing. Keep the same pinned job facts, role grants and needs. Suppress the book's text in the experimental assembler arm. A new production argument on `job_open` would widen the door without satisfying the experiment.

### More than this piece needs

- An unsupported valuable job executable through the normal path.
- Load balancing as a substitute for deciding who the trial's master is.
- A broad assertion that every future outside-front user is a contact.
- Any additional subscription schema, billing, authentication or tenant runtime.
- An argument allowing a caller to suppress a signed book.

The separate birth table, thin deal terms, role-specific needs and centralized part opening are justified.

---

## 2.11. All seven choices and the two named adaptations

| Contract | Decision | Verdict | Reason |
|---|---|---|---|
| S44 | Put the sold work on the deal | **STANDS AFTER ATTEMPTED REFUTATION** | Reception can obtain agreed output and success criteria without inventing them. |
| S56 | Separate `job_births` table | **STANDS AFTER ATTEMPTED REFUTATION** for the separation | Appropriate place for immutable provenance. Complete its relationship to the job under A5. |
| S75 | One deal, one job | **STANDS AFTER ATTEMPTED REFUTATION** for stage 1 | A database unique is appropriate. Stage 2's replacement job and stage 3's deal lines need an explicit later migration. |
| S136 | JSON for terms and card | **STANDS AFTER ATTEMPTED REFUTATION** for structural separation | Quoting protects structure. It provides no authority, trust or delivery guarantee by itself. |
| S139 | Protect 23 check notes | **REFUTED** as a blanket rule | Arithmetic is safe, but the reduction breaks established protection and is larger than necessary. |
| S146 | Type-owned part rows | **STANDS AFTER ATTEMPTED REFUTATION** | Correct place for class requirements. Require a coherent policy snapshot. |
| S167 | `needs_sweep` does not require engine life | **STANDS AFTER ATTEMPTED REFUTATION** for a purely factual, idempotent maintenance action | Keep the grant confined to the engine. Fix the premature `working` consequence and retry behaviour. |

**Named adaptation 1 — Birth provenance beside the job.** Piece 20 SPEC:76–78 anticipates an added column. S56–57 uses a separate relation. This retains the plan's meaning once commission completeness and identity are enforced.

**Named adaptation 2 — Brief and terms as two entries.** B529–531 and piece 22 SPEC:527 describe one brief body. S128–131 separates verbatim content from agreed terms. That is a good engineering decision. Both must remain inseparable at birth and distinguishable in every reading. Terms must contain only trusted additions. A copied outsider instruction must never become trusted merely because it was placed in the second entry.

There are further changes that need to be recorded openly if retained: request UUID generation, fewer protected notes, the fifty-name card limit, and the screening-part ordering.

---

## 2.12. Cases that are missing, ambiguous or cannot establish the claim

| Group | Missing or ineffective proof | Required correction |
|---|---|---|
| C | CEO-only birth contradicts decision 4; malformed requests and valid refusals mixed | Exact branch, SQLSTATE and refusal precedence. |
| C | An owner's wrong-use row can pass all proposed keys | Include a valid use serving another client of the same company. |
| C | Sold type can differ from job type | Alter the type alone while keeping company and client valid. |
| G | Authority ended after the message has no expected verdict | Accept the valid historic authority. Test exact start, exact end and relationship start separately. |
| G | Two capacities of the same person are tested through supplied IDs | Test changed attribution of the same source event. |
| G | Generic “contact moved” can fail at an existing FK | Isolate the new fixed-column guard with a contact having no dependent authority. |
| K | Same mailbox event under a new party is absent | Test account-wide numbering separately from subscriber-local numbering. |
| K | Same words with different attachments | Compare the immutable source content identity. |
| K | “Neither waiting” measured only by two successful results | Hold the first transaction open and establish whether the second completes before release. |
| K | First-ever simultaneous creation of an external principal | Exercise two channels, genuine concurrency, both commit and rollback orders. |
| K | A changed client deal on replay | Require the old successful job, together with the original immutable attribution. |
| W | Failure after “each step” leaves nested writes insufficiently specified | Plant faults after the principal, job, birth, company look, event, each entry, part, dependency, spec, ready move, route, wait and alert. |
| W | Failure of ordinary sending and transaction failure combined | Separate normal failure, class 40, cancellation and commit failure. |
| W | Inbound persistence cannot be proved here | Name the exact integration case at 28 with a committed source row. |
| D | Card with no memory has an ambiguous empty body | Define valid zero-entry JSON or NULL explicitly. |
| D | Presence of the protected row is mistaken for delivery of its body | Assert the actual short front available at master startup. |
| D | Changed terms or brief input after birth | Compare against the original immutable input, including timestamp precision. |
| D | New sections tested only by a slice | Test pages, empty pages, `all`, individual opening, measurement, input references and attempted replacement. |
| P | An empty template dependency list is ambiguous | Decide NULL versus empty array. Test null members and duplicate dependencies. |
| P | A called part without a named agent in another role | Require named-agent refusal or an explicit adaptation. |
| P | No master versus suspended master | A suspended master alongside an active peer has a different expected outcome from the case where none is active. |
| P | Template policy changes during a birth | Require one coherent selected set of parts and needs. |
| N | “No book” appears in a paragraph saying “Born and waiting” | State its expected successful, unblocked outcome separately. |
| N | Unpinned published book can still acquire a need | Add the pre-first-job amendment case. |
| N | Tool removed after sweep before first claim | Add the sequence in A7. |
| N | Only static comparisons of claim candidate clauses | Change a grant between scans and observe actual outcomes. |
| N | Resolved choice with a missing tool | Restore the tool and demonstrate autonomous progress. |
| N | A waiting condition that an unwalled role can never satisfy | Reject the inconsistent publication. |
| T | “Each unique at its name” assumes all can be broken alone | For overlapping unique keys, inspect the catalogue and exercise the referencing key. |
| L | “Jobs and parts written by one door alone” includes legitimate later updates | Require sole creation and retain existing move and attempt writer rules. |
| L | Adding `fn_client_card` to the reader list alone cannot catch an incorrect join | Plant a join by kind/key, missing scope and a second independent memory selection. |
| M | Populated upgrade and the earlier desk expectations unnamed | Carry B6 and B7 explicitly. |

The requirement that every refusal be isolated is good. Some composite keys and redundant unique constraints cannot be independently violated by a valid row. Piece 23 SPEC:308–310 already supplies the correct treatment for those.

---

## 2.13. PostgreSQL statements for the unresolved measurements

**UNVERIFIED.** The following are exact bench probes for the contract once the named objects exist. They are for disposable fixture instances. The `psql` variables stand for the corresponding fixture UUIDs. No commands below were executed in this audit.

### Probe 1 — Source key width

S67 accepts 998 **characters**. A multibyte value can exceed the B-tree entry limit of a conventional 8 KiB PostgreSQL installation even though it satisfies that length check.

This is a B correction if the declared maximum is demonstrated to be unindexable. Use a byte-bounded, source-appropriate representation or a stable fixed-width identity with collision comparison.

```sql
SHOW block_size;

BEGIN;

CREATE TEMP TABLE source_width (
    origin text NOT NULL,
    channel_id uuid,
    party_id uuid,
    source_key text NOT NULL,
    UNIQUE NULLS NOT DISTINCT
        (origin, channel_id, party_id, source_key)
);

WITH sample AS (
    SELECT string_agg(
        chr(65536 + (
            ('x' || substr(md5(g::text), 1, 5))
            ::bit(20)::integer % 780000
        )),
        '' ORDER BY g
    ) AS k
    FROM generate_series(1, 998) AS g
)
INSERT INTO source_width
SELECT 'client', gen_random_uuid(), gen_random_uuid(), k
FROM sample
RETURNING length(source_key), octet_length(source_key);

ROLLBACK;
```

A successful ASCII case alone does not settle the accepted length contract.

### Probe 2 — Nullable CHECK behaviour and legal presence combinations

```sql
SELECT
    (isfinite(NULL::timestamptz)
     AND NULL::timestamptz > clock_timestamp())
        IS UNKNOWN AS open_end_unknown,
    (NULL::uuid = gen_random_uuid())
        IS UNKNOWN AS empty_member_unknown;

WITH masks AS (
    SELECT n,
           (n & 1) <> 0 AS u,
           (n & 2) <> 0 AS ch,
           (n & 4) <> 0 AS a,
           (n & 8) <> 0 AS c,
           (n & 16) <> 0 AS p
    FROM generate_series(0, 31) AS n
)
SELECT count(*) AS partial_internal_rows_accepted
FROM masks
WHERE n BETWEEN 1 AND 30
  AND false = (u AND ch AND a AND c AND p);
```

Expected second result is `30`.

### Probe 3 — Reusable birth call and serialization

Prepare the following in each owner-side fixture connection.

```sql
PREPARE birth_mail(uuid, uuid, uuid, text, timestamptz, uuid)
AS
SELECT *
FROM os.job_open(
    :'service'::uuid, $6, 'client',
    $1, $2, NULL, $3, NULL,
    $4, $5, 'Begin', 'Please begin.',
    NULL, NULL, NULL, NULL, NULL, NULL, NULL
);
```

The last argument is the causal run for the fixture. The corrected reception path must work with NULL.

Session A:

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

EXECUTE birth_mail(
    :'use_a', :'authority_a', :'deal_a',
    '42', :'said_at', NULL
);
```

Session B, before A ends:

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

EXECUTE birth_mail(
    :'use_a', :'authority_a', :'deal_a',
    '42', :'said_at', NULL
);
```

Commit A and record both returned job IDs. Repeat from clean fixture rows with A rolling back. Repeat with key `43` in B and the same deal. Repeat with a third concurrent connection.

Expected outcomes are one original result and its replays, one surviving birth after rollback, and one commission refusal for a distinct message competing for the same deal.

For the independent-source case, change B to another party's legitimate authority and deal while keeping the same shared entrance and local order number. B must complete before A is released where the numbering sources are independent.

### Probe 4 — Deal and authority changes while the birth waits

Session A:

```sql
BEGIN;

SELECT id
FROM os.deals
WHERE id = :'deal_a'
FOR NO KEY UPDATE;
```

Session B begins the birth from probe 3.

Session C:

```sql
SELECT pid, pg_blocking_pids(pid)
FROM pg_stat_activity
WHERE datname = current_database()
  AND cardinality(pg_blocking_pids(pid)) > 0;
```

Once the relevant wait is established, test the deal-ending path in A:

```sql
UPDATE os.deals
SET ends_at = clock_timestamp()
WHERE id = :'deal_a';

COMMIT;
```

Repeat with `ROLLBACK`. Repeat with a separate transaction changing the authority's end to an instant before `said_at` and after its own start:

```sql
BEGIN;

UPDATE os.contact_authorities
SET ends_at = :'effective_end'::timestamptz
WHERE id = :'authority_a';

COMMIT;
```

Repeat with a channel-use end and a contact erasure. Reverse the order of the transactions. Record the blocking direction and the final commission decision. An authority ending after `said_at` must be a separate positive control.

### Probe 5 — Closing the book's list

Against a committed, signed, unpinned test book, using a distinct second tool:

```sql
BEGIN;

INSERT INTO os.book_tools
    (book_id, seat_role_id, tool_id)
VALUES
    (:'book', :'checker_role', :'second_tool');

ROLLBACK;
```

The signed-list requirement demands refusal here. Repeat against a pinned version, then beside an uncommitted birth in both orders, with both commit outcomes.

Inspect the result using:

```sql
SELECT book_id, seat_role_id, tool_id
FROM os.book_tools
WHERE book_id = :'book'
ORDER BY seat_role_id, tool_id;

SELECT *
FROM os.fn_job_lacks(:'job'::uuid);
```

### Probe 6 — The first-claim gap

Use a fixture with one job waiting for a single tool, one ready part and an already started engine.

Owner fixture connection:

```sql
INSERT INTO os.seat_role_tools
    (seat_role_id, seat_role_wall, tool_id, tool_reach)
SELECT r.id, r.wall, t.id, t.reach
FROM os.seat_roles r
CROSS JOIN os.tools t
WHERE r.id = :'role_id'
  AND t.id = :'tool_id';
```

Engine connection, as the real `os_engine` login:

```sql
SELECT * FROM os.needs_sweep();
```

Owner fixture connection, after the sweep commits:

```sql
DELETE FROM os.seat_role_tools
WHERE seat_role_id = :'role_id'
  AND tool_id = :'tool_id';

SELECT status, waits_on
FROM os.jobs
WHERE id = :'job';

SELECT *
FROM os.fn_job_lacks(:'job'::uuid);
```

Engine connection:

```sql
SELECT *
FROM os.run_claim('seat', :'life'::bigint);
```

A `taken` answer for this job refutes the required first-work guarantee.

### Probe 7 — Real desk delivery and memory versions

```sql
SELECT section, ordinal, entry, kind, headline,
       whole, length(body) AS body_characters, left_out
FROM os.desk_read(:'run'::uuid, 20000);

SELECT *
FROM os.desk_headlines(:'run'::uuid, 'terms', 0);

SELECT *
FROM os.desk_headlines(:'run'::uuid, 'card', 0);

SELECT *
FROM os.desk_open(:'run'::uuid, 3);

SELECT *
FROM os.memory_recall(
    :'run'::uuid, 'client-language', 'main', NULL
);
```

Use the maximum protected desk and a fully populated card. Commit acceptance of a replacement before the final recall. Verify both the version in the birth copy and the version returned by recall.

### Probe 8 — Upgrade objects and guards

```sql
SELECT conname, convalidated,
       pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid IN (
    'os.principals'::regclass,
    'os.job_births'::regclass,
    'os.deals'::regclass,
    'os.book_tools'::regclass,
    'os.desk_entries'::regclass,
    'os.desk_reads'::regclass
)
ORDER BY conrelid, conname;

SELECT tgrelid::regclass, tgname, tgenabled,
       pg_get_triggerdef(oid)
FROM pg_trigger
WHERE NOT tgisinternal
  AND tgrelid IN (
      'os.principals'::regclass,
      'os.contacts'::regclass,
      'os.deals'::regclass,
      'os.job_births'::regclass,
      'os.book_tools'::regclass
  )
ORDER BY tgrelid, tgname;
```

Every required guard must show `tgenabled = 'A'`. The populated upgrade, clean build, deliberate failed upgrade, full snapshot and privilege proofs remain separate required measurements.

---

## 2.14. Older limitations — class C

These are named for continuity. They do not independently block this piece.

| Older limitation | Owner |
|---|---|
| Historic effective ends and overlapping closed intervals | Pieces 17 and 19, stage-2 ending doors |
| An agent's lifecycle and permanent office appointment | Piece 18, stage 2 |
| A ready part with no eligible agent can wait without an alert | Piece 21 SPEC:449, piece 33 |
| The desk can retain original words containing a secret | Piece 22 SPEC:501–502, later tool and erasure controls |
| Historical recall is not available through the current-only memory door | Piece 23 decision 9 |
| The installer's ability to bypass ordinary referential checks during special operations | Piece 19 SPEC:490–495, installation discipline |
| Actual provider authentication, delivery recovery and mailbox guarantees | Pieces 28 and 42 |
| Grant administration and independent subscriber operations | Later foundation stages and the first relevant office |

The contract must avoid enlarging these limitations. Resolving their entire original scope here would exceed the thin stage.

---

# PART 3 — What the brief still needs

One consolidated list of the missing or incorrectly settled obligations follows.

1. Three unambiguous commission branches, including a successful CEO-only order.
2. A real distinction between a service-created birth and a delegated worker act.
3. A persistent association between an order and the deal that actually commissions it.
4. A stable source namespace independent of mutable customer attribution.
5. An immutable first attribution and content identity.
6. A replay decision that preserves history and checks present permission before disclosure.
7. A consistent authorization instant covering relationship, authority, contact, use and deal.
8. Database enforcement or an expressly justified enforcement boundary for the remaining wrong-row cases.
9. A needs list closed at publication.
10. A tool check that reaches the first actual claim and survives concurrent changes.
11. Autonomous recovery when a different wait has been resolved while a tool is missing.
12. A bounded sweep that cannot spin on `again`.
13. Delivery of the short client front to the master, including the full-desk case.
14. Compatibility with the existing desk guarantees and the exact first-entry request rules.
15. A single coherent definition of screening, refusal persistence and initial production parts.
16. Explicit type, timestamp, array, template and assignment rules.
17. The populated upgrade proof and the missing adversarial cases.

## The three things I would change first

**1. Establish the original order's identity and commission.**

Rewrite decisions 3–6 together. Define the issuer, event identity, immutable attribution, content comparison, commission branches, authorization instant and replay answer. This prevents a different customer's order, a second job from one message and an unrelated later deal from authorizing old work.

**2. Close the book at signing and protect actual work.**

Rewrite decisions 10–12. A signed list must remain unchanged from publication. A worker must not be able to start through the sweep gap. Every resolved wait must have an automatic route forward.

**3. Settle precisely what is born and what the first worker receives.**

Unify the screening handoff, birth transaction, desk protections, first specifications and actual client-front delivery. Retain the existing standing guards and test their composition through the real doors.

These changes fit the present piece. They require no subscription product, new execution engine, general policy framework or expansion of the build order.

**Final judgement: the contract needs correction before test writing.** The central design is worth retaining. The most consequential remaining faults are in the identity of the original order, the timing of authority, and the gap between a job being marked ready for work and a worker actually beginning it.