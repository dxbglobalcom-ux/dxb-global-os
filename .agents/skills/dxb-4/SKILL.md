---
name: dxb-4
description: Use only when the CEO calls /dxb-4 or $dxb-4, or expressly tells you to run a job with DxB 4. Never for similar work, questions or plans about it, quotes, examples, model names or earlier assignments. DxB 3 stays the default.
---

# DxB 4 — Astra leads, an Opus deputy briefs, a separate engineer builds

DxB 4 is an optional way to run one job the CEO has explicitly placed under it. It adapts
[DxB 3](../dxb-team3/SKILL.md), which remains the default. Every DxB 3 step applies unless this page
changes it, and each change holds only for the selected job.

## 1. Check the selection first

Use this skill when the CEO invokes `/dxb-4` in Claude Code, `$dxb-4` in Codex, or explicitly
asks in ordinary language to use DxB 4. No special syntax is required. Resolve a short instruction
against the current conversation. If no single job is identifiable, ask which job. A call alone
is not a new job or permission to start work.

Discussion, inspection, a quote, a model name or an earlier assignment never opts a job in.
For information only, answer and stop. For a different job use the normal default. The selection
travels with this exact job and its corrections until closure or the CEO changes it. Do not
change any defaults. A trial or a successful result cannot replace DxB 3.

**Inherit the system.** Open [DxB 3](../dxb-team3/SKILL.md) and follow §§1–8, with the role and
effort substitutions below. Apply the same core, ownership, decision and correction checks on
both clients. Read the shared procedures at their usual stages. Do not run a second workflow
or commission the job twice.

## 2. Enter from either client

Astra is the single general manager. Check the actual client, model, effort, job status,
writers, paths and bench before assigning anything. Keep the existing owner until a verified
transfer. Use [continuity.md](../dxb-team3/continuity.md) for claims, checks and handoffs.

- **Codex with Astra.** Continue an owned job from the last verified step. Claim only the
  resources of a new job. Do not reclaim an existing job.
- **Claude Code or a different model.** Load the same skill and serve as the CEO's entry
  point. Route general management to the actual assigned Astra. For a new assignment use the
  authorized Astra launch and identity checks in [handover.md](../dxb-team3/handover.md).
  For an existing owner use the checked transfer first. If routing to a verified Astra thread
  is needed, use the exact-ID channel in [hands.md](../dxb-team3/hands.md) and verify receipt.
  Carry only this job's intent, corrections, sources and explicit selection, in English. A queued
  message, a second view of a conversation or a skill invocation grants no ownership.
  Keep the CEO informed in the calling client. Never present Claude as Astra.
- On a switch, pause at the appropriate clean break, preserve verified work and reconcile active
  writers before continuing. Use only the authorized terminal route. No desktop takeover.
  If a required participant is unavailable, follow the shared recovery and quota procedure.
  Report a remaining blocker accurately. Do not silently substitute a team or a lead.

## 3. Who does what

| Role | Does | Does not |
|---|---|---|
| **Lead**, Astra | Conveys the outcome, facts, corrections, real constraints and quality bar. Follows progress, checks quality and fidelity, runs the independent checks, commits, speaks with the CEO | Narrow or coach the solution, write or embellish the engineer's brief, choose or hint at the engineer or level, write the piece |
| **Deputy**, Opus | Writes the detailed brief, chooses the engineer and the level, hands over the brief, works with the engineer through delivery and corrections | Write the piece, commit, claim the job, widen the scope, act as an independent reviewer |
| **Engineer**, a separate Opus or Sonnet session | Holds one coupled piece from contract to fixes, with technical freedom inside the brief | Lead, assign staff, commit, weaken a test, accept its own work |

One deputy holds the job. Independent pieces may each have their own engineer, under the parallel work
rules in DxB 3 §3.

### Engineer and level

| Difficulty | Engineer | Level, chosen by the deputy |
|---|---|---|
| Easy | Sonnet | Medium or High |
| Ordinary | Opus | Medium or High |
| Hard (DxB 3 Critical) | Opus | High or XHigh |

The deputy classifies each piece using DxB 3 §3 and chooses the engineer's level within that row.
Apply the same exclusions from light work and the same Critical floor for money, security, approval
gates and work assessed as critical. The lead flags a missed constraint or risk, without selecting
the engineer or effort. The deputy resolves it before dispatch. High on a Hard job still requires
every Critical check. High on an Easy job does not change the work into a Hard job.

## 4. From request to delivery

1. **Astra conveys intent.** Follow the opening and source checks in DxB 3 §1 and
   [plan.md](../dxb-team3/plan.md) step 1. In English, relay his intended outcome, current
   corrections, evidence, actual limits, dependencies and quality expectations. Keep the
   holding reminder, relevant mission, safety, privacy and working boundaries. Keep examples
   distinct from requirements. Leave methods, style, technical choices, examples of your own,
   quotas and the detailed production prompt out. Pass every later correction to the deputy
   promptly. Never let a superseded brief reach an engineer.
2. **Preserve planning and design.** Astra remains accountable for the single plan and presents
   it once where required. Opus supplies the technical approach. Keep the scope, sign-off,
   review exception, and no-change-before-consent steps of [plan.md](../dxb-team3/plan.md).
   Follow [dxb-surface](../dxb-surface/SKILL.md) for visible work. Keep both design eyes,
   independent tests, readers and auditors in their existing roles.
3. **Opus prepares the work.** Open a distinct Opus deputy with the intent and this skill.
   Apply [effort.md](../dxb-team3/effort.md) to management and brief writing, including serious
   briefs. The engineer's bands apply to the engineer alone. The deputy arranges pieces at
   real seams, writes each complete working brief under [hands.md](../dxb-team3/hands.md)
   and the shared brief rules, and conveys it to a separate engineer. Keep the engineer free
   to solve the task. Include the relevant inputs, required checks and actual constraints.
   The deputy reviews delivery, owns follow-ups and preserves the same coupled piece through fixes.
4. **Engineer delivers.** Keep contract, work and fixes together. For work requiring a contract,
   deliver it and pause for the applicable pre-build checks. Independent pieces may run in
   parallel with distinct ownership. Apply the same library access, limits on readers, scope,
   source discipline and evidence requirements as DxB 3. Do not add a role per skill.
5. **Astra verifies.** Check actual work and evidence against the request, including substantive
   quality and the purpose behind each requirement. Pass a gap to the deputy with the requirement,
   evidence and what falls short. Leave the remedy to the deputy and engineer. Review again against
   the same requirement. Do not privately rewrite their result, coach the solution, insert a bypass,
   add an approval of their creative choices or make the CEO manage routine decisions.

## 5. Carry the deputy's decision into the actual launch

The current owner uses `node tools/scripts/governance/seats.mjs show --job ID` and passes
`--job ID` on all registered lookups and audits. Use `--lead astra` only for an unregistered
assignment. [seats.json](../dxb-team3/seats.json) remains the sole source of model versions.
The deputy is a separate Opus invocation, not an additional lead or a new registry seat.

- Resolve Opus through `value maker` and Sonnet through `value easy-maker` with that same
  selection. For these production launches use the model ID from the first field. The second
  field is the DxB 3 default. For the engineer use exactly the deputy's level from §3.
  Keep the full standard assignments and levels for independent checks.
- The deputy passes the chosen class, model family and level with the complete brief. Verify
  the combination against §3 and the current roster. If invalid or absent, return the gap to the
  deputy. Never infer a level from quota, an agent preset or an example. Never change the roster.
- Use an available launch mechanism that honors the selection. For a fresh local worker the
  existing CLI form is `claude -p --model "$model" --effort "$effort" < "$brief"` with the
  verified model, level and private file. The deputy and engineer have distinct contexts,
  even when both use Opus. A worker receives only its own assignment and reports back.
  It cannot take the lead's identity, start another job or commit. Keep permissions intact.
- When the owner must launch a hand, including the long-command case in DxB 3 §7, it transports
  the deputy's brief unchanged, with the deputy's selection, and returns the result to the deputy.
  Do not execute shell text supplied by a worker. Verify separate identities, input fidelity,
  model, requested effort and result before relying on them. Distinguish observed settings from
  unverified execution. Preserve the evidence privately in the existing job record.

## 6. Keep the DxB 3 checks

Use [audit.md](../dxb-team3/audit.md) §§4–5 for scope, timing, independence, named stand-ins,
failure handling and test evidence. The deputy's quality review cannot replace a required check.

| Piece | Before and during work | Independent review |
|---|---|---|
| Easy | Engineer checks its own work, lead verifies | Same light exception |
| Ordinary | Separate test author from the contract before code | One blind, read-only auditor |
| Hard | Contract reader first, then separate test author before code | All three blind auditors concurrently |

Respect the original scope of each check. Keep tests first for new behaviour, the applicable
rulers, the one-pass audit, findings by severity, fixes and retests. Use `seats.mjs open`
only for its review seats. Keep review inputs independent of the deputy's rationale, the
writer's conclusions and other reviewers. Give findings to the deputy without directing fixes.
Keep the same master, retry and escalation path in [hands.md](../dxb-team3/hands.md), subject
to the explicit engineer bands and role boundaries here. The deputy controls production retries.
Escalate a conflict that cannot be resolved within the mandate instead of silently changing it.

Astra reads the actual diff or deliverable and verifies the checks. Follow
[dxb-verify](../dxb-verify/SKILL.md), [close.md](../dxb-team3/close.md) and, when closing a row,
[dxb-close-row](../dxb-close-row/SKILL.md). Keep the same scoped commits, records and concise
Turkish reporting, with actual roles and measured levels. The CEO alone decides acceptance.

## 7. Stop, continuity and handover

Use DxB 3 §7 and its [handover](../dxb-team3/handover.md) and [continuity](../dxb-team3/continuity.md)
procedures unchanged. Keep their context budget, clean breaks, ownership and recovery checks.
A stop applies to the whole assignment, including outstanding hands. Confirm what actually stopped.
Preserve partial work and never repeat an uncertain effect.

At transfer include the source of the CEO's choice for this job, the latest intent, deputy's brief
and selection, worker identities, evidence and unresolved gaps. The successor checks the originals,
opens DxB 3 and this page, verifies ownership and resumes only this job. Preserve the deputy and
engineer's continuity under the same reuse rules. A fresh worker inherits its whole coupled piece
without the lead rewriting the brief. A later selection by the CEO always governs.
