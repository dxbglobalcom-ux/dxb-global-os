# Piece 38 blind review: no blocking defect, two B corrections

**Verdict.** Piece 38 does what the CEO asked at this interface, and I found no A (blocking) issue. Two B issues should be corrected now, and three assumptions about the doors need the commissioning lead's confirmation. Everything here comes from reading; I ran nothing.

## Findings

**1. B · A repeated entry is labelled "no body" when its body was only deferred** — `foundation/assembler/src/desk.ts:68-69, 88`
- **Scenario:** a dependency result is also named as an input. The door delivers its body at the first occurrence, but the escaped JSON no longer fits the rendered room, so the first heading correctly says `more`. The second occurrence arrives with `whole=true, body=null`, starts as `none`, and line 88 skips it before any correction.
- **Impact:** on a full desk the worker is told a dependency result or decision has no body, contradicting the earlier line for the same entry.
- **Evidence:** `delivered` is only filled when a body is rendered or opened; the door sets `whole` from `remembered_bodies` (`desk_read.sql:232-236`). No test combines the two: `desk.test.ts:21` repeats a body that fit, `desk.test.ts:149` defers one without a repeat.
- **Correction:** remember deferred entries and give later occurrences `more`; add that case.

**2. B · A pinned artifact with a newer version is reported as "Replaced by N"** — `foundation/assembler/src/desk-data.ts:161`, used from `desk.ts:47, 113`
- **Scenario:** an input pins artifact 6 while version 31 exists. The door sends `latest=31, ended=null`; the status reads "Replaced by 31", a bare number that looks like an entry. `stands:false` gets no English at all.
- **Impact:** contract §3 says the newer version need not be the choice and an artifact is never requested as an entry. The worker is nudged to drop the pinned input or look up entry 31.
- **Evidence:** `desk.test.ts:22, 50-56` accepts this, because its status checks are unanchored patterns over the whole `opened` section.
- **Correction:** separate wording for artifacts ("newer version @31 exists; pinned @6 remains the input"), state in-force in words, and anchor the test to the row.

**3. B (minor) · An exact memory miss looks like an outage** — `foundation/assembler/src/reads.ts:42`, `turn.ts:26`
- **Scenario:** the worker recalls a name that is not in force. The door raises `memory.no_such_entry` (`memory_recall.sql:100-102`), which becomes `context.read`.
- **Impact:** an ordinary wrong name ends the turn exactly like a failed read; 39 can only tell them apart inside its adapter.
- **Correction:** give it a distinct outcome, or record it as 39's duty.

**4. B (minor) · The read adapter must be a plain object of own functions** — `foundation/assembler/src/reads.ts:27-30, 39`
- **Scenario:** 39 passes a class instance. Its methods sit on the prototype, so every read fails with `context.read`; own methods are called unbound, so any use of `this` breaks.
- **Correction:** state the requirement in `types.ts` and refuse a missing port at `openContext`.

## Claims

| Claim | Mark |
|---|---|
| Standing-text gate: pin, exact position, no second copy (`fixed.ts:16-35`, `index.ts:55-56`, five Node cases) | STANDS AFTER ATTEMPTED REFUTATION |
| All 69 protected headings reach the worker at 20,000, 24,000 and 400,000 | STANDS AFTER ATTEMPTED REFUTATION |
| Every state on the desk is accurate | REFUTED (finding 1) |
| External words stay data: headline grammar enforced, everything else JSON | STANDS AFTER ATTEMPTED REFUTATION, except finding 2 |
| No cross-job material: bound run on every read, no shared mutable state | STANDS AFTER ATTEMPTED REFUTATION at this interface |
| No invented authority or self-release: `reportFor` checks key, refusability, marks; delivery and order paths separate | STANDS AFTER ATTEMPTED REFUTATION |
| Bounded work: 128 openings, 50 headings, limited encoder | STANDS AFTER ATTEMPTED REFUTATION |
| Door shapes match (`desk_read`, `desk_open`, `desk_headlines`, `memory_recall`, answers projection and its timestamp format, compared field by field) | STANDS AFTER ATTEMPTED REFUTATION |
| Comparator correction at 30e60692 is a runner quirk, not a weakened test (`start.test.ts:40-49` keeps a strict compare and a negative control) | STANDS AFTER ATTEMPTED REFUTATION |
| Tests meet §6 groups A–D | STANDS AFTER ATTEMPTED REFUTATION, with the gaps in findings 1–2 |
| Baseline 51 of 51 failing, then 51 of 51 passing | STANDS on the logged counts only |
| At most 40 current decisions (`desk-data.ts:5-8, 87, 117`) | UNVERIFIED |
| One visible event per answer entry, and never an empty one (`screen.ts:59, 90`) | UNVERIFIED |
| Report schema accepted by a real validator or the provider | UNVERIFIED |

- **Decision cap:** the pinned doors show no cap of 40 and page up to 50. If the writer does not enforce it, a 41st decision refuses every work start for that job.
- **Answer entries:** no caller of `fn_answers_write` is among the inputs. A break here stops order screening for that job.
- **Report schema:** it uses lookaheads, `\p{}` and `oneOf`. The tests use their own evaluator; `schema-matrix.log` shows 1,600 checked with 0 fails but does not name the validator.

## Report

- **Changed:** nothing.
- **Commands:** none; file reads and searches only. Decisive logged lines:
  - `pre-implementation.log`: 51 failed (51)
  - `cases.log`, `comparator-repaired.log`, `formal.log`: 51 passed (51)
  - `comparator-original.log`: 1 failed, at `start.test.ts:39`
  - `neighbours.log`: 73 passed
  - `transport.log`: 129 processed (119 + 10), 0 failures
- **Not verified:**
  - That the checkout equals the named commits; I had no git access. `foundation/chain/src/doors.ts` shows as modified by other work, and the assembler imports it for types only.
  - Both pinned hashes, which rest on the passing logs.
  - The baseline failure reason; I read only the counts.
  - Group E: I judged it from its three case titles and did not open `evidence.test.ts`.
  - The three test helper files, `piece-38.json`, `reader.txt`, the E1 text, and the BUILD and PLAN references, none of which I opened.
  - The handoff excerpts and the four screening door files, which I only searched.
  - The type-check logs, where a search found no error lines but I did not read them.
