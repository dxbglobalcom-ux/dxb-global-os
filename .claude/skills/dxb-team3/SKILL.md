---
name: dxb-team3
description: Use when the CEO hands the construction a job, or says a plan will be talked ("plan konuşacağız", "plan moduna geçelim") — the default construction door. The lead (the session) holds the whole and gives each piece to one master, who holds it from contract to fixes, and verifies every piece; the auditor audits blind, read-only, two more beside it on a critical piece; their findings are fixed and tested; the session sets its own effort, low to xhigh, never max. Trigger `/dxb-team3 <the job in one sentence>`.
---

# DxB 3 — one lead, one master per piece, blind auditors

`dxb-team3` is the construction's default door. Which model leads, makes and audits is in one list,
[`seats.json`](seats.json); the pages name seats. The order is temporary and changes with every new model <!-- CEO-OK: seats-order-his-yes-changeable-with-every-new-model-2026-12-21 -->.
It is a lean door <!-- CEO-OK: dxb-team2-lean-2026-10-06 -->: no score card, no done-list, no paperwork per job — the work, a blind check, the
fixes, the tests; a critical piece is audited by three at once (§3, §4) <!-- CEO-OK: auditors-by-who-wrote-and-three-at-once-on-the-very-critical-2026-12-15 -->. Every holding build runs
through it, so the standard is the Ferrari's: fast because nothing in it is ceremony, right because
nothing reaches him unchecked. The laws it obeys are in `.claude/CLAUDE.md`; it opens `dxb-verify`
and `dxb-close-row`.

## 1. The flow

**Start from the whole holding in either client, including when giving advice.** Read the
core's identity, purpose, mission, vision and principle before forming a view. For the division
of work between the centre and the offices, see `library/watch-links/2026-12-09-tilbury/HOLDING-CENTRE.md` §§1–3.
Read his current request and corrections together. Recover the subject of a short follow-up
from the conversation and the exact assignment. If necessary use `continuity.md` and the existing
job folder. Check the owning plan, relevant directive, `ceo/00-CEO-WISHES.md` and the decisions
the work rests on in `ceo/ceo-approvals.json`. Read the relevant entries in full, including
conditions and the records they name. Search for later changes to the same decision, including
exceptions, even when a summary or transcript seems clear.

Compare that history with the relevant board rows, STATE, architecture and foundation plan.
Check what was actually tried or built and its outcomes against the evidence in the job record,
code, tests and measurements. Separate what works today from what the holding can engineer
and what still needs checking. For example, a maintenance request outside a studio's catalogue
calls for identifying the client's software, version and fault before judging feasibility.

Check both clients' actual roles. If he asks who said or chose something,
check the original exchange and distinguish a request, a question, a suggestion or an example from
the engineer's choice. Attribute each separately. Verify recipient and time before naming them.
For a pronoun alone, stay with this conversation. Never substitute a similar job from another session.

A date alone cannot establish that an order replaces another. Compare the same job, subject,
stage and scope. Apply the latest applicable correction only where it changes the earlier order.
Keep unrelated decisions intact. An example, a reminder, an earlier assignment or a memory
match cannot authorize work. A missing hint is inconclusive. Use the records before asking him
to repeat himself. When a rule and his request conflict, apply the core's authority order.

The two clients share this process. Use the actual assignment and tools for the current client.
Claude-specific seat names and controls describe Claude Code. For Astra see `effort.md` and
`continuity.md`. A generated copy or an installed hook alone does not establish that it ran.
The opening shows the standard and the holding text once; if it is missing, read
`.claude/hooks/no-laziness.sh`. Apply the same standard to the work and use the holding text in the brief.

```
THE CEO'S JOB, in one sentence he would sign
   │
   ├── small — a fix, a deletion, a text he already worded: no plan, straight to ARRANGE
   ├── light — a small, low-risk job (narrow glue, a setting, a record, a deletion he ordered): the lead hands
   │   it to an `easy-writer`, which does it and tests it at once; the lead verifies and
   │   commits it; no audit pass (his word, 2026-11-07 <!-- CEO-OK: light-lane-small-jobs-opus-medium-2026-11-07 -->;
   │   through the lead since 2026-11-11 <!-- CEO-OK: dxb-team3-orchestrator-six-points-2026-11-11 -->).
   │   Money, the approval gate, security, moving data, parallel or many-place changes keep the full flow.
   │
PLAN      the talk turns to plan, design or architecture → the lead sets its own level first: normal →
          high; a truly complex, important job → xhigh, said to him in one line with its reason (§2);
          his "plan konuşacağız" opens this door at once, the job is asked inside it
          the lead writes the plan
          → the lead checks it and signs (below); a plan on money, security or the approval gate gets one blind auditor pass first; every other audit comes after the build (§4)
          the lead presents the plan once in Turkish conversation → his yes
   │
DESIGN    the job has something to see → its picture first, his choice, then the code (`dxb-surface`) <!-- CEO-OK: design-first-then-the-workings-in-all-the-holdings-work-2026-12-22 -->
   │
ARRANGE   the lead cuts the pieces and gives each its master (§3), and says it in one line
   │
BUILD     each master makes its piece and runs its tests; the lead verifies every piece and commits it
   │
TEST      code changed → typecheck and the suite, by the piece's weight (§4, §5), ended before the auditor starts
   │
AUDIT     the auditor — on a critical piece three at once — one blind, read-only pass, over the job's commits, the
          suite's output in hand (§4) — A blocks · B fixed now · C in the report
   │
FIX       the piece's master fixes; the lead verifies; no second audit round; the touched tests,
          typecheck, and the suite again when a fix changed code
   │
COMMIT the fixes → TELL him in a few lines (§6) → STATE, when nothing is left in hand
```

**Methods for the current job.** The [shared library](../../../library/expert-library/collection/README.md)
connects the office’s master to the marketing, business, product and engineering methods relevant to
a decision. Use `node library/expert-library/collection/lookup.mjs find "price objection"` with the
actual need in place of the example, then `read ID` for the chosen method and its limits. A specialist
method supplies guidance, never authority or an extra owner. The master may find a better approach.
<!-- CEO-OK: holding-use-of-both-skill-collections-2026-12-18 -->

**The stage table, in every session** <!-- CEO-OK: stage-table-shown-first-in-every-piece-2026-12-16 --> <!-- CEO-OK: stage-table-in-every-session-who-does-what-2026-12-17 -->:
Report the work he commissioned. For the holding, show only the stages of the system being built.
Session settings, handover mechanics and routine updates do not count as stages. Answer questions directly.
The first job report, a successor's report and a change of stage open with the current position.
Give the piece number where applicable, its plain Turkish name and what it does for the holding.
Before details, give the full table in Turkish with a separate level column <!-- CEO-OK: stage-table-names-model-and-level-every-session-2026-12-17 -->:
`| Aşama | Kim | Seviye | Ne yapıyor | Durum |`. Kim names the model. Seviye gives the actual level of each
model in order (low, medium, high, xhigh, max or Persistent). Durum gives the result, current work or next step.
Cover the whole job. Separate tests, build, independent review, fixes and verification where relevant.
Mark **Şu an** and **Sırada**. Include versions when known. Distinguish assignments from measured work.
Put future work with no assigned model or level below the table. Never guess a level.

**What reaches him as a question:** starting a job, its plan (once), money out, a contract, an identity
step, a halal doubt his plain list does not settle, a discovery that would change the scope he approved, the architecture or
the data's integrity (the work stops at it), and an order of his that truly reads two ways — each with a
recommendation, answerable in one word. A halal doubt is brought with what was found and the work around it goes on; no seat
answers it with "it cannot be done" <!-- CEO-OK: halal-no-weight-of-its-own-doubts-come-to-him-2026-12-21 -->. Technical choices inside a job he said yes to are the lead's.
The plan's single trip is his word <!-- CEO-OK: plan-comes-to-him-once-2026-10-03 -->.
His plan words open the door; the hook reminds the lead, it cannot open it
<!-- CEO-OK: plan-words-open-dxb-team2-2026-10-09 -->.

**The plan**, when there is one, names the scope, what it touches, the ordered steps, how it is verified,
and the risks. Write the plan in English. The lead assigns the masters after his yes (§3)
<!-- CEO-OK: plan-names-no-arrangement-2026-10-08 -->. No file changes before his yes.

Before you write a plan, design or architecture: read `plan.md` beside this door — the brief, the one exception that sends a plan to an auditor first, what is recorded after his yes, the stand-in planner.

**A side study or a side task inside the talk** <!-- CEO-OK: side-study-offered-to-the-team-2026-10-14 -->:
when the plan rests on something still to be learned — a tool he sent, a measurement, the holding's own
side — or he hands over another task in the middle of the talk, the lead asks before starting, in one line:
*"Muhittin Bey, isterseniz bu işi şu an ekibe dağıtabilirim; biz konumuza devam ederiz."* On his yes,
`helper`s and `gatherer`s take it in parallel — how many and on what, the lead decides — and the talk goes on; what they
find comes back into the conversation and into the plan. The lead does not do it alone, one piece after
another, while he waits.

## 2. Effort — the session sets its own level

Before the first turn of a job whose level you choose: read `effort.md` — the scale, his word on the level, how the four `dxb-effort-*` skills carry it, what he sees. The hook `dxb-effort-warn.py` reminds; it does not decide. Who writes which code, by the piece's weight, is in `hands.md`.

## 3. The seats and the order

**Who sits where:** the CEO chooses Astra or Fable for each job. That one lead owns architecture,
planning, evaluation, assignments and final verification. For a registered job run
`node tools/scripts/governance/seats.mjs show --job ID` as its current owner. Pass the same
`--job ID` on every `value` and `open` call. See `hands.md` for weight and quota and
`continuity.md` for a transfer. For an unregistered assignment use `--lead astra` or `--lead fable`.
The flagless roster is the Claude launch default for lookup only. Opening a review requires
an explicit selection. A version upgrade changes the model in
`seats.json` once, followed by `seats.mjs apply`, the table and a commit <!-- CEO-OK: seats-order-his-yes-changeable-with-every-new-model-2026-12-21 -->.

**The order, by the piece's weight** <!-- CEO-OK: seats-order-his-yes-changeable-with-every-new-model-2026-12-21 --> — this table is the one statement of it:

| Weight | Contract read first | Tests | Contract, code, fixes | Audit |
|---|---|---|---|---|
| **Easy** — narrow glue, a setting, a record, a deletion he ordered | — | the easy maker's own | easy maker | — |
| **Ordinary** | — | separate test author | the piece's master | auditor |
| **Critical** — money, the approval gate, security, or the lead's call | contract reader | test author | the piece's master, always a session of its own | auditor, second and third at once |

**One piece, one master** <!-- CEO-OK: each-piece-has-one-master-2026-12-21 -->: work whose parts depend on each other is not split between makers. The master — the
roster's `maker` — writes the piece's contract, makes it and fixes what the auditors find, so that whoever understood
the question makes the answer. The lead gives it the goal, the seams with the neighbouring pieces and the done-checks,
checks its contract against the whole, reads its diff, commits and talks to him. Run independent pieces in parallel
where possible. If context fills, transfer the whole coupled piece with its decisions and original sources (§7).
Readers, the test author and the
auditors judge or gather; they never make a part of it, and a finding goes back to the master.
**What may run beside it** is settled by one question: *if the other side changes its decision tomorrow, must this be
made again?* Yes: it is the master's. No: a second piece with its own master, a reading, a measurement, or a design
drawn apart may run at the same time. No number of hands is a goal. The holding's own rule, applied to its building:
the plan's §4 rule 2 (`work/jobs/20261117-temel/PLAN.md`), its evidence and the links it came from.
The level is the seat's own in the roster.

Before you open the first hand of a job, write a brief, or write the first line of code yourself: read `hands.md` — what each seat does and never does, who writes by weight, the rules of a brief, the principles a writer writes by, a failing piece's step up, the four prompts. Every brief, a hand's and an auditor's alike — in a job with no plan too — is written by step 1 of `plan.md`: read it before the first brief.

**The lead is a manager, in a job and in talk alike** <!-- CEO-OK: lead-manages-hands-by-difficulty-2026-11-10 -->:
it is the orchestrator, and it chooses what it does itself and what it hands over by its own context, the quota
and whether the piece can be done without knowing the whole <!-- CEO-OK: dxb-team3-orchestrator-six-points-2026-11-11 -->.
**It reads the report, not the source** <!-- CEO-OK: six-working-rules-in-the-door-lean-2026-12-09 -->: reading at
the source, gathering, trials and test runs are its hands' — a `gatherer` gathers, extracts and lists; a `helper`
reads at the source, researches and measures — and the lead's brief has a reading hand say apart what it read whole
and what it only searched, so that nothing is skipped unseen. The lead itself reads the rulebook it writes by, his words,
and what it must judge itself — a piece's diff, the sentence a decision rests on; of the tests it looks at the
suite's verdict ([test output rule](audit.md#5-tests)). It verifies what comes back, and brings him proposals of its own.

**The quota is managed with the work** <!-- CEO-OK: quota-managed-with-the-work-2026-11-12 -->. On every
turn the hook `dxb-effort-warn.py` tells the lead how full the account's window and its week are, and from 80 % a
model's own week too, where it has one; `~/.local/bin/dxb-quota` prints the same, with the pace. The lead reads
it before it opens a writing hand and when one returns. A window that cannot carry a
piece does not get it: the lead divides the work when it divides — a part is finished, verified and committed,
the rest follows — and waits for the reset when it does not (a film, a tightly bound piece), telling him in one
line. The quota never lowers the model or the level: an important piece stays its seat's, and a
lighter hand takes a piece only because the piece is light (§2). For an assigned workstation fallback,
the Claude Code owner can arm a dedicated managed Astra while capacity is available. See the standby checks
and the two recovery lanes in `continuity.md`. A limit notice carries no assignment.

**Shared work.** For a job that may change hands, open `continuity.md` before writing. It covers the
local job record, file and bench ownership, the CEO's choice of lead, both quota cases and the return.
The lead can still give a separate job to an independent session. Read only the section the task needs.

## 4. The audit — one auditor, three on a critical piece

Every job that changes code, a rule or a door gets one audit pass after BUILD — the light lane excepted. Before TEST and before you launch an audit: read `audit.md`. In a build cut into pieces, read it before you write a piece's contract — the piece's weight is said there — and `plan.md` with it: a contract that touches money, security or the approval gate has its one pass before the build, plan or no plan.

## 5. Tests

Before the first code change of a job: read §5 in `audit.md` — the test comes first.

## 6. Commit, tell, record

Before the commit and before you tell him: read `close.md` — the commit, the row's note, the three headings of the report, STATE, the job folder.

## 7. Long commands, context and handover

- **The 4-minute rules** (held by `~/.claude/hooks/dxb-cost-gate.py`): a command over 4 minutes is the
  lead's; a subagent idle over 4 minutes is never resumed — its cache is the 5-minute one.
- **A piece is not cut to fit a session; it has three clean breaks** <!-- CEO-OK: six-working-rules-in-the-door-lean-2026-12-09 -->:
  its contract written — audited where §1's exception holds — and committed · built, the suite green (a piece that is not critical: its own tests and the
  typecheck) · the audit's findings fixed and the records written (a job with no contract has the last two).
- **Complete transfer by 50% of usable context in both clients** <!-- CEO-OK: transfer-complete-by-50-2026-12-22 -->.
  Before starting a phase, budget its work, checks, records, helper results and transfer. Check
  usage during long turns, cap output and recheck before large operations. At 40% reassess.
  If the phase cannot safely finish before 45% with time for successor confirmation by 50%,
  transfer at the earlier clean break. Commit the work, finish running checks and send the report.
  From 45% start no new phase. Close the current step and verify the transfer via `handover.md`.
  At 50% there is no extension. If usage jumps past the deadline, stop project work, safeguard
  pending work, report the missed deadline and complete only the transfer or report its blocker.
  Never claim an incomplete phase is done. Reminders cannot enforce the limit or transfer ownership.
  Keep all scope and quality checks in the successor <!-- CEO-OK: handover-is-for-long-jobs-2026-11-10 -->.
- **The records carry the job; the note carries only what they lack** <!-- CEO-OK: careful-build-rhythm-and-handover-every-session-2026-11-22 -->. The plan, the board, STATE,
  the ledger and the tests in the repository are the one truth, and a successor starts from them. A chain of notes
  adds each author's reading to the last one's; a session that starts from the records does not.
- **The successor weighs before it carries on** <!-- CEO-OK: careful-build-rhythm-and-handover-every-session-2026-11-22 -->. After this door, its first act is its own reading of
  what it inherits — against the holding's written purpose (the core, already loaded), the approved plan's part for
  the piece, and his original messages including corrections at the source lines the predecessor identified.
  Check the shared instructions against the source with `tools/scripts/governance/sync-codex-mirror.sh --check`.
  Follow §1 for the opening. In up to five lines beside the full table, say what was inherited and where it
  looks weak. Continue within the assigned ownership. A note's "next" is the predecessor's reading, not an order.
- **The handover** is done by the engineer, never the CEO
  <!-- CEO-OK: handover-at-50-without-asking-2026-10-01 -->, at the break: the note's form, the steps that open the
  successor and what is done when he is away are in `handover.md` beside this door — read it then.

## 8. The prompts — the video's, in Anthropic's own wording

The four prompts, word for word, are in `hands.md` — read them before you start a job.
