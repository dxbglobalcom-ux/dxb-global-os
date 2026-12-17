**Reader's report: piece 24 tests, my half (C, G, K, W, P, N)**

I ran no test. The bench was not mine and no code exists yet. Every finding below comes from reading the files. The one count I needed was the key lengths, done by script: 250 × U+1F680 is 1,000 bytes and 250 characters; adding "x" gives 1,001 bytes and 251 characters; 1,000 × U+10000 is 4,000 bytes and 1,000 characters.

### 1. §5 sentences in my half and the case that holds each

| § | Sentence | Case | Verdict |
|---|---|---|---|
| C | Three branches born whole, with exactly the empty arguments their column says | commission.ts:8-50, 56-58 | held |
| C | Each argument given where it must be empty, and empty where it must be given, alone | commission.ts:60-77 | held |
| C | An empty text in place of NULL | commission.ts:79-89 | held (see defect 7) |
| C | No deal / other client / same party under another company / ended / signed tomorrow: one refusal in the same words | commission.ts:107-120 | WEAK (defects 2 and 8) |
| C | A first deal born; a deal that has its job | commission.ts:56, 121-124 | held |
| C | An outsider's message with no deal, with a company, with a job type: no job | commission.ts:71, 111 | held |
| C | His order with no client (no card, no deal); on a client's deal (giver is the CEO) | commission.ts:57-58 (with :13-14, :24, :42) | held |
| C | `clock`, `revenue`, `owner`; a `simple` and a `valuable` deal | commission.ts:130-140 | held (gap c) |
| C | Every neighbouring pair of steps | commission.ts:142-175, :126; givers.ts:86 | held |
| C | Owner-written births onto another's key, and every partial set of the seven | table-births.ts:25-38, 40-97 | held |
| G | Authority and its relationship: ended before, at the instant, after; begun later | givers.ts:28-46, 48-69 | held (G2 drops `relationships_client_check` inside a rolled-back transaction, 0010:113) |
| G | Partner relationship; erased contact | givers.ts:72-75, 78-80 | held (gap b) |
| G | Use ended, serving another client, another company's, the company's own | givers.ts:29-37, 84-91 | held |
| G | One accountant for A and B | givers.ts:94-108 | held |
| G | Authority ended and mailbox passed on: the birth's row reads as it did | replay.ts:39-61 | held |
| G | A contact with no authority moved to another party; external principal shapes | table-rows.ts:153-171, 34-52 | held (read in part) |
| G | Two births of one contact at once, commit and rollback | together.ts:126-139 | held |
| G | Authority, use, deal (and contact) ended while the birth waits for the deal's row | together.ts:155-179 | held |
| K | Same message twice: at once, one after the other, commit and rollback; three at once | together.ts:90-111; replay.ts:17-18 | held |
| K | Key 42 from two mailboxes, and from two subscribers on one entrance | together.ts:140-152; replay.ts:31 | **WEAK (defect 3)** |
| K | One mailbox's 42 taken for A then B; the refusal names no job | replay.ts:19-21; together.ts:114-118 | held |
| K | A subscriber's source with another party's authority | givers.ts:77 | held |
| K | Changed word / digest / authority: refused | replay.ts:22-26 | held |
| K | Redelivery after the deal, authority or job ended, after terms replaced, beside another open deal | replay.ts:36-56 | held (setup depends on gap e) |
| K | Mailbox passed to another company, old message under the new use | replay.ts:57-59 | held |
| K | His order: same key; each compared argument changed; another `actor`/`said_at` | replay.ts:64-92 | held |
| K | Two messages on one deal at once | together.ts:119-125 | held |
| K | Key of 1,000 and 1,001 bytes, 1- and 4-byte letters | replay.ts:94-102 | held |
| K | (implied by decision 4.3) a client's redelivery with another `said_at` | — | MISSING (defect 6) |
| W | Fault after the principal, job, birth, each entry, each part, a dependency, ready, routing, wait | whole.ts:8-34 | held |
| W | Ordinary failed send keeps the birth; cancellation and class 40 leave nothing | whole.ts:36-67 | held |
| P | The type's parts, places, seats, owner's agent on an `own` part, ready/waiting, done in order | parts.ts:22-62 | WEAK on the owner's agent (defect 4) |
| P | Every step of decision 9 and each neighbouring pair | parts.ts:64-108 | held, one pair missing (defect 9) |
| P | A called part with no agent; a need given as an empty list | parts.ts:75-76, 92 | held |
| P | No part, no master, suspended master, two masters, two types on one seat role | parts.ts:110-144 | held |
| N | Master lacks/checker has and the reverse; nobody has it; one of two met | needs.ts:68-112 | held |
| N | No book: born, not waiting | needs.ts:43-50 | held |
| N | Born waiting, order kept, one alert, event names seat role, tool, count | needs.ts:23-30, 71-76, 102-128 | held (gap d) |
| N | The claim takes another's job | needs.ts:77-79 | held |
| N | Move to `working` from routed and the five waits while something lacks | needs.ts:130-145 | WEAK (defect 5) |
| N | Tool given: resumed, claimed | needs.ts:80-84 | held |
| N | Tool taken back: after birth, after resume, between parts, during an open run | needs.ts:147-176 | held |
| N | Taken back in the last instant of a claim | needs.ts:223-242 | held (risk 10) |
| N | Needs added to a signed version, rewrite, savepoint, change, removal | signing.ts:14-67 | held |
| N | A machine's tool for an unwalled seat role | table-rows.ts:114 | held |
| N | A later version with a longer list | signing.ts:60-66 | held |
| N | The sweep beside a held job: `again` | needs.ts:178-206 | held |
| N (12) | The sweep resumes only a job that waits on a **need** | — | **MISSING (defect 1)** |

### 2. Defects

1. **A sweep that resumes any waiting job passes every case. This opens his approval gate.**
   - What is wrong: decision 12 (SPEC.md:179) resumes only a job "that waits on `need`". The only sweep run over jobs waiting on approval, choice, release or ruling is N5 (needs.ts:144), and there all of them still lack a tool.
   - Wrong door that passes: the resume query has no `waits_on='need'` filter. A job waiting for his approval goes to `working` as soon as nothing lacks.
   - Fix: in N5, give the tool back after the deny loop. The sweep must answer `resumed` for the need job only, then `nothing`. The four other jobs stay `waiting` on their own waits.

2. **A deal signed after the message but before now is never born.**
   - What is wrong: every deal is signed 2021-01-01 (scene.ts:45) and `said_at` is 2022-01-01 or 2021-01-01 (scene.ts:154; givers.ts:40). The tomorrow deal (commission.ts:115) is refused under either reading.
   - Wrong door that passes: step 5 compares `signed_at &gt; said_at` instead of `&gt; now` (SPEC.md:116). It would refuse forever the retry that row 28 promises "when its own deal is signed" (SPEC.md:257).
   - Fix: a mail on a deal signed 2023-01-01 must be born.

3. **"Two subscribers' 42, two jobs" is shown only while the first birth is invisible.**
   - What is wrong: `independent` (together.ts:49-69) births B while A is still uncommitted, and nothing is born after the commit. Every committed key-42 case is on another channel (replay.ts:31) or the same source.
   - Wrong door that passes: step 3 looks for "the same birth" by channel and key, which is wrong door #10.
   - Fix: a sequential case. A's 42 is committed on source S_A, then B's 42 on S_B of the same channel must be born. Each redelivery then answers `again` with its own job.

4. **The owner's agent on an `own` part is never told apart from another agent of the seat.**
   - What is wrong: P1 has one agent in the seat. P5 (parts.ts:126-144) has two but checks only `owner_id`.
   - Wrong door that passes: `fn_part_open` gives an `own` part the seat's smallest active agent, not the job owner's (SPEC.md:162).
   - Fix: in P5, the part of the job owned by principal `00000000-…` must have agent `ffffffff-…`.

5. **N5 does not check "every other move raises none, as before" (SPEC.md:176).**
   - Wrong door that passes: a `job_transition` that raises an alert on every wait.
   - Fix: assert that the approval, choice, release and ruling wait events have no alert.

6. **A client's redelivery with another `said_at` is never sent.**
   - Wrong door that passes: one that also compares `said_at` for a client's message. For a client's message, decision 4.3 compares only the use, the authority, the digest and the words (SPEC.md:110).
   - Fix: in K1, `again` with a changed `said_at`.

7. **C5 expects `22023` for `value_tier: "gold"` (commission.ts:93), but step 7 says "`birth.tier_closed`: a value other than `normal`" (SPEC.md:119).**
   - Right door that goes red: one that reads step 7 literally.
   - Fix: the contract must say whether an unknown word is a shape error. The test then follows it.

8. **C6 compares the refusals with `toStrictEqual` over every field the server sends (commission.ts:116, 120, 126; doors.ts:119-125).**
   - That includes the error's context line (`where`), which carries the PL/pgSQL line of the RAISE.
   - Right door that goes red: two RAISE statements with identical text.
   - Fix: say in the contract that there is one raise site, or leave `where` out of the comparison. This is UNVERIFIED on this bench; it is how PostgreSQL normally reports errors.

9. **One neighbouring pair of decision 9 is missing.** Contract order puts `part.job_ended` before "a called part with no agent, `22023`" (SPEC.md:161-162). Fix: a called part with no agent on an ended job must answer `job_ended`.

10. **Risk of false red, never false green: N8 and N9 depend on timing.** `run_claim` runs with `lock_timeout = '1s'` (run_claim.sql:6, 77, 119). If detecting the wait, the revoke and the commit take more than a second, the claim gives up and the "finished before release" assertion goes red. UNVERIFIED (timing).

### 3. Gaps of the contract that the tests reveal (two readings open to the code's writer)

- a. **Isolation for `fn_part_open` and `needs_sweep`.** Decisions 9 and 12 do not place `law.read_committed` among their steps. Piece 20 decision 13 (piece-20/SPEC.md:338-339) makes it a house rule. P2 (parts.ts:78) and N1 (needs.ts:64) need the door's own prefix. A sweep in REPEATABLE READ with nothing to move would otherwise just answer `nothing`.
- b. **Erased contact: now, or at `said_at`?** SPEC.md:114. The tests read "now" (givers.ts:78-80, together.ts:169-171).
- c. **What arguments `clock`, `revenue` and `owner` take.** The shape step comes before `door_closed` (SPEC.md:107), but decision 4's table has no column for them. The tests use the company's-own shape (commission.ts:131, 151-152).
- d. **Who acts on the birth's routing and waiting moves.** Not fixed (SPEC.md:126-128). N2, N3, N4 and N4b assert the service (needs.ts:28).
- e. **Does "one of each at most" allow a replacing terms entry?** `desk_entries_one_terms_idx` (SPEC.md:137) has no stated predicate. The brief's index has `and replaces is null` (0018:67). K2 and K3 (replay.ts:49, 74) fail at setup if the index omits it.
- f. **"Asked once a call" (SPEC.md:172) against "before the lock and after it" (SPEC.md:177).** N8 requires a fresh reading after the lock, which is the safe reading.
- g. **A key name that does not exist.** SPEC.md:56 says `channel_uses_channel_fkey` is "said again", but the standing key is the inline `channel_uses_channel_id_fkey` (0011:217). Rename or keep the name is open; table-rows reads the name from the catalogue.
- h. **"The first that lacks by their ids": seat-first or tool-first?** Unspecified. N4 and N4b deliberately do not depend on it.

### 4. The test writer's own gaps (TG-report §4), judged

- 1 (relationship end): acceptable isolation.
- 2: misread. The contract does say the channel key again on SPEC.md:56. The real gap is the name (gap g).
- 3: correct (0014:107).
- 6, 7, 8, 10, 11: correct readings.
- 4: harmless.
- 5, 9, 12, 13: belong to the D, T and L half; not judged.

### 5. What I read and what I only searched

- **Read whole:**
  - SPEC.md, TG-ASTRA-BRIEF.txt, TG-report.md.
  - The two entry test files; cases commission, givers, replay, together, whole, parts, needs, signing and table-births.
  - Fixtures scene, work, desk (birth) and table-probes.
  - Imported fixtures: runs/fixtures/stage.ts and instance.ts, memory/fixtures/doors.ts, law/fixtures/work.ts, desk/fixtures/barrier.ts.
  - Schema 0003, 0005, 0008, 0010-0016, 0018.
  - Functions fn_look, fn_event, broadcast, job_transition, part_transition, fn_desk_write, run_claim, run_end.
- **Read in part:** desk/fixtures/desk.ts lines 55-125; 0017 lines 1-80; fn_run_over.sql 1-90; table-rows.ts; relationship_kinds.json and event_types.json.
- **Searched only:** pieces 20, 21 and 23 SPEC for `read_committed`; asItself in liveness/fixtures/the-callers.ts; uses of `needs_sweep`, `approval` and `source(w` in the birth tests.
- **Not opened:** 0009, 0019, fn_actor, fn_memory_in_force, the desk readers, the D/T/L files, `/tmp/b24`, ASTRA-contract*, `blind`.

The scratch folder `/tmp/b24-reader-cgkwpn` holds nothing kept.