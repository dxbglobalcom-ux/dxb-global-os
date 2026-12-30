---
name: dxb-4
description: Use only on the CEO's explicit /dxb-4, $dxb-4 or plain-language choice of DxB 4, including verified continuation of the same job. A quote, question or other job never switches the DxB 3 default.
---

# DxB 4 — Astra leads, an Opus deputy briefs, a separate engineer builds

DxB 4 is an optional way to run one job the CEO has explicitly placed under it. It adapts
[DxB 3](../dxb-team3/SKILL.md), which remains the default. Every DxB 3 step applies unless this page
changes it, and each change holds only for the selected job.

## 1. Check the selection first

Use this skill when the CEO invokes `/dxb-4` in Claude Code, `$dxb-4` in Codex, or explicitly
asks in ordinary language to use DxB 4. No special syntax is required. Resolve a short instruction
against the current conversation. For an instruction to act, ask which job only when the target is unclear. A call alone
is not a new job or permission to start work.

Discussion, inspection, a quote, a model name or a selection for another job never opts a job in.
A routed lead or successor verifies the original choice and corrections for this same job.
The CEO need not repeat them. A worker follows its assigned role only, never the entry steps.
For information only, answer and stop. For a different job use the normal default. The selection
travels with this exact job and its corrections until closure or the CEO changes it. Do not
change any defaults. A trial or a successful result cannot replace DxB 3.

**Inherit the system.** Open [DxB 3](../dxb-team3/SKILL.md) and follow §§1–8, with the role and
effort substitutions below. Apply the same core, ownership, decision and correction checks on
both clients. Read the shared procedures at their usual stages. Do not run a second workflow
or commission the job twice.

## 2. Enter from either client

Astra is the single general manager. Check the actual client, model, effort, job status,
writers, paths, bench and [lead location](../dxb-team3/continuity.md#where-the-lead-works) before assigning anything. Keep the existing owner until a verified
transfer. Use [continuity.md](../dxb-team3/continuity.md) for claims, checks and handoffs.

- **Codex with Astra.** Continue an owned job from the last verified step. Claim only the
  resources of a new job. Do not reclaim an existing job.
- **Claude Code or a different model.** Load the same skill and serve as the CEO's entry
  point. Route general management to the actual assigned Astra. For a new job with no
  owner use the fresh start below. If a verified Astra thread already owns the job, use the
  exact-ID channel in [hands.md](../dxb-team3/hands.md) and verify receipt. If another lead owns
  it, that owner stays until the checked transfer in [continuity.md](../dxb-team3/continuity.md)
  is accepted. For a Claude-to-Astra transfer needing a recipient, use the authorized route in
  [handover.md](../dxb-team3/handover.md) and the identity checks below. Send a review-only
  request to that recipient. Use ready, offer and accept in place of a new claim. Never use a
  fresh start to bypass a live owner, a stop or a required handover location.
  Carry only this job's intent, corrections, sources and explicit selection, in English. A queued
  message, a second view of a conversation or a skill invocation grants no ownership.
  Keep the CEO informed in the calling client. Never present Claude as Astra.
- On a switch, pause at the appropriate clean break, preserve verified work and reconcile active
  writers before continuing. Use only the authorized terminal route. No desktop takeover.
  If a required participant is unavailable, follow the shared recovery and quota procedure.
  Report a remaining blocker accurately. Do not silently substitute a team or a lead.

### Fresh Astra start from Claude Code

Use this for a new, unowned assignment authorized by the CEO. Respect any location he specified.
A skill lookup or a question never starts a thread.

1. Run `python3 -B tools/scripts/ops/dxb_continuity.py status` per [continuity.md](../dxb-team3/continuity.md).
   Confirm that the job has no owner. If an assigned thread exists for the job, verify its ID
   and continue at step 3. Do not select an unrelated thread by recency.
2. Resolve the lead with `node tools/scripts/governance/seats.mjs value lead --lead astra`
   and the CEO's level or [effort.md](../dxb-team3/effort.md). Use a VS Code editor terminal
   in the same group and `~/.local/bin/dxb-astra-placement open new LEVEL` at the checkout root.
   Identify the exact new UUID. Follow [handover.md](../dxb-team3/handover.md) for a job-specific
   background exception. Never use a server-only thread as a substitute for the editor terminal.
3. Check [lead location](../dxb-team3/continuity.md#where-the-lead-works) for that exact ID.
   On the managed server at `~/.codex/app-server-control/app-server-control.sock`, call
   `thread/read` with `includeTurns` false. Confirm ID, checkout, model, effort, idle status
   and `canAcceptDirectInput`. Resolve mismatches before dispatch. Report any blocker where
   the CEO gave the job.
4. Send one message to that exact ID with
   `codex queue --remote "$endpoint" --thread "$id" --message "$text"`, where the endpoint
   is `unix://` plus the absolute socket path and the ID is the verified thread ID.
   In English, tell it to open this skill and give the CEO's explicit selection, the conveyed
   meaning, corrections and source line pointers. Include no secrets or copied transcript. A
   successful command shows queuing only. Confirm arrival and the reply on the same thread.
   Before claiming work, the new lead checks its own exact ID and editor placement again.
   A failed check goes back to the caller for reporting, without starting production.
5. Astra checks the sources and claims the job under its own ID. The caller confirms that owner with
   `status JOB` and does not claim or write the job itself. Work starts after the owner check.

If delivery is uncertain, inspect that thread and the claim before any further send. Never open a
second lead to work around it. If the server or Astra is unavailable, use DxB 3 recovery and report any remaining blocker.

## 3. Who does what

| Role | Does | Does not |
|---|---|---|
| **Lead**, Astra | Conveys the outcome, facts, corrections, real constraints and the job’s stated quality requirements. Follows progress, checks quality and fidelity, runs the independent checks, commits, speaks with the CEO | Narrow or coach the solution, write or embellish the engineer's brief, choose or hint at the engineer's level or method, write the piece |
| **Deputy**, Opus | Supplies the plan's technical approach, writes the detailed brief, chooses the engineer and the level, hands over the brief, works with the engineer through delivery and corrections | Write the piece, commit, claim the job, widen the scope, act as an independent reviewer |
| **Engineer**, a separate Opus or Sonnet session | Holds one coupled piece from contract to fixes, with technical freedom inside the brief | Lead, assign staff, commit, weaken a test, accept its own work |

One deputy holds the job. Independent pieces may each have their own engineer, under the parallel work
rules in DxB 3 §3.

### Two separate effort decisions

**Astra chooses the Opus deputy's effort — High or XHigh — according to the difficulty of the job.**
Set it before opening the deputy. The deputy does not choose its own effort.
The lead's personal setting, including Persistent, is a separate matter.
Use the explicitly selected levels in §3 for production instead of the DxB 3 fixed levels.

**The Opus deputy chooses the engineer and the engineer's effort** for each piece from the table
below. Neither Astra nor a fixed seat preset selects this level. A change to the deputy's effort
does not change any engineer's effort, or vice versa.

| Difficulty | Engineer | Level, chosen by the deputy |
|---|---|---|
| Easy | Sonnet | Medium or High |
| Ordinary | Opus | Medium or High |
| Hard (DxB 3 Critical) | Opus | High or XHigh |

The deputy assesses the work, selects the engineer and chooses the level in the applicable row.
Astra independently sets the required checks under DxB 3 §3 and audit.md §4. It has the final
call on risk and can raise the review weight. No one can waive a mandatory floor. Money, security
and approval gates require Critical checks. Apply all exclusions from light work. Where the
assessment changes the applicable row, return that fact to the deputy for a valid selection.
A risk finding is not an effort recommendation. The deputy cannot reduce review depth.
Hard work at High still gets every Critical check. High effort alone never sets the review weight.

## 4. From request to delivery

1. **Astra conveys intent.** Follow the opening and source checks in DxB 3 §1 and
   [plan.md](../dxb-team3/plan.md) step 1. In English, relay his intended outcome, current
   corrections, evidence, actual limits, dependencies and the specific quality expectations for this job. Keep the
   holding reminder, relevant mission, safety, privacy and working boundaries. Relay every
   choice the CEO made as his requirement, with its source, including any method, style,
   technology or quantity he specified. Mark his examples and open suggestions as such. If the status of a remark is
   unclear, check the source under DxB 3 §1. Add no methods, style, technical choices, examples
   or quotas of your own, and leave the detailed production prompt to the deputy. Pass every later correction to the deputy
   promptly. Never let a superseded brief reach an engineer.
2. **Open the deputy before planning.** Astra starts a distinct Opus deputy at the level
   it chose in §3, with the intent, this skill and the deputy role. Where a plan is required,
   the deputy first supplies its technical
   approach. Astra assembles the single plan under [plan.md](../dxb-team3/plan.md). Astra checks the approach against
   the request and sources, returns any gap to the deputy, arranges the required
   independent pre-review for money, security or approval gates, signs and presents it once.
   No project changes before the CEO's yes where a plan is required. Keep light work light.
   Follow [dxb-surface](../dxb-surface/SKILL.md) for visible work. Keep both design eyes,
   independent tests, readers and auditors in their existing roles.
3. **Opus prepares the work.** The same deputy now prepares production from the approved
   plan, or from the conveyed intent where no plan is required.
   Apply [effort.md](../dxb-team3/effort.md) to the unchanged roles. For the two production
   choices, §3 replaces inherited fixed levels and brief-writing defaults. The deputy arranges pieces at
   real seams, writes each complete working brief under [hands.md](../dxb-team3/hands.md)
   and the shared brief rules, and conveys it to a separate engineer. Keep the engineer free
   to solve the task. Include the relevant inputs, the CEO's own choices unchanged,
   required checks and actual constraints.
   The deputy reviews delivery, owns follow-ups and preserves the same coupled piece through fixes.
4. **Engineer delivers.** Keep contract, work and fixes together. For work requiring a contract,
   deliver it and pause for the applicable pre-build checks. Independent pieces may run in
   parallel with distinct ownership. Apply the same library access, limits on readers, scope,
   source discipline and evidence requirements as DxB 3. Do not add a role per skill.
5. **Astra verifies.** Apply [dxb-verify §1](../dxb-verify/SKILL.md) to the combined delivery.
   Check the quality and purpose of each current requirement. Pass a gap to the deputy with the requirement,
   evidence and what falls short. Leave the remedy to the deputy and engineer. Review again against
   the same requirement. Do not privately rewrite their result, coach the solution, insert a bypass,
   add an approval of their creative choices or make the CEO manage routine decisions.

## 5. Carry the deputy's decision into the actual launch

The current owner uses `node tools/scripts/governance/seats.mjs show --job ID` and passes
`--job ID` on all registered lookups and audits. Use `--lead astra` only for an unregistered
assignment. [seats.json](../dxb-team3/seats.json) remains the sole source of model versions.
The deputy is a separate Opus invocation, never an additional lead or registry owner.
For a registered job the owner resolves model IDs for the deputy. Worker sessions do not
run owner-only commands or impersonate the lead.

- Resolve Opus through `value maker` and Sonnet through `value easy-maker` with that same
  selection. For these production launches use the model ID from the first field. The second
  field is the DxB 3 default. For the engineer use exactly the deputy's level from §3.
  Keep the full standard assignments and levels for independent checks.
- The deputy passes the chosen class, model family and level with the complete brief. Verify
  the combination against §3 and the current roster. If invalid or absent, return the gap to the
  deputy. Never infer a level from quota, an agent preset or an example. Never change the roster.
- Use an available launch mechanism that honors the selection. For a fresh local worker the
  existing CLI form is `claude -p --model "$model" --effort "$effort" < "$brief"` with the
  verified model, level and private file. For the deputy use Astra's selected level and the
  intent. For the engineer use the deputy's selected level and unchanged working brief.
  Use the lowercase CLI argument for the chosen level. Never fall back to a preset when it
  differs from the choice. Keep distinct session IDs and do not pass through a lead's identity.
  Before starting, a hand knows it is a worker rather than the job owner. Its output returns to
  the assigning role. Work in the background with no desktop actions or access to other jobs.
- A plain CLI launch omits the worker's seat file. The deputy includes the applicable body
  of `~/.claude/agents/easy-writer.md` for Sonnet or `~/.claude/agents/helper-writer.md` for
  Opus in English, without seat metadata, fixed levels or wider permissions. Carry the proof, full completion
  and failed-tool instructions in [hands.md](../dxb-team3/hands.md) §8 and the writer files,
  including the full two prompts in `helper-writer.md` where they are not already supplied.
  Keep all scope and test boundaries. Check the actual input before launch. Only the deputy
  repairs a missing part of the production brief. Keep both Opus roles in separate contexts. Keep permissions intact.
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

### When a piece fails

Keep the coupled piece with its engineer under the reuse rules in
[hands.md](../dxb-team3/hands.md). The deputy runs the path below, which replaces that page's
sequence of an XHigh retry, the step-up maker and then the lead.

1. Find the cause from the evidence. The deputy corrects the brief or inputs where needed.
   The same engineer retries once. The deputy chooses within the row, using the higher option
   when a stronger attempt is needed. A High Ordinary attempt can retry at High with the cause
   addressed. Never force XHigh outside the Hard row.
2. If that fails, the deputy handles the DxB 3 step-up within the row. Transfer the whole
   piece once to a fresh engineer chosen by the deputy within that band, with the original
   request, brief, contract, work, tests and failure evidence.
3. If the evidence at any point shows that the piece was classified too low, stop and reclassify
   it. Before more production, complete the new row's required checks through
   [audit.md](../dxb-team3/audit.md) §5. Hard work starts with the contract reader. Never
   reclassify only to obtain a stronger model or level.
4. If the fresh engineer also fails and the classification is right, stop retrying. The deputy
   reports the cause, attempts and options to Astra. Astra takes any choice outside these bands
   to the CEO, and independent work continues. Do not open the step-up maker. Astra does not
   write the piece.

Escalate a conflict that cannot be resolved within the mandate instead of silently changing it.

### Close

Astra reads the actual diff or deliverable and verifies the checks. Follow
[dxb-verify](../dxb-verify/SKILL.md), [close.md](../dxb-team3/close.md) and, when closing a row,
[dxb-close-row](../dxb-close-row/SKILL.md). Keep the same scoped commits, records and concise
Turkish reporting, with actual roles and measured levels. The CEO alone decides acceptance.

## 7. Stop, continuity and handover

Use DxB 3 §7 and its [handover](../dxb-team3/handover.md) and [continuity](../dxb-team3/continuity.md)
procedures unchanged. Keep their context budget, clean breaks, ownership and recovery checks.
Use recovery or standby only when compatible with the selected lead. If no verified Astra is
available, preserve the last safe state and report the gap. A different lead requires a new
CEO decision. Quota or technical trouble alone does not move the job back to DxB 3.
A stop applies to the whole assignment, including outstanding hands. Confirm what actually stopped.
Preserve partial work and never repeat an uncertain effect.

At transfer include the source of the CEO's choice for this job, the latest intent, deputy's brief
and selection, worker identities, evidence and unresolved gaps. The successor checks the originals,
opens DxB 3 and this page, verifies ownership and resumes only this job. Preserve the deputy and
engineer's continuity under the same reuse rules. A fresh worker inherits its whole coupled piece
without the lead rewriting the brief. A later selection by the CEO always governs.
