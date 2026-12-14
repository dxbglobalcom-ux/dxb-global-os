# dxb-team3 — the hands

Holds from §3 of the door (`SKILL.md`) the seats table, "The same hand or a fresh one" and the rules under the arrangement; §2's "Code." bullet; and §8 whole.

| Seat | Who | Does | Never |
|---|---|---|---|
| **Lead** | the session, at the level the turn needs (§2) | holds the whole — his intent, the plan, how the pieces fit — and manages: decides who does what, writes the brief, verifies every piece and every fix, puts the pieces together, launches the suite and reads its verdict, commits, tells him; writes what it keeps — as a rule the job's spine, the part the rest hangs on | approves its own work; commits a piece it has not verified; asks him a technical question |
| **Fork** | the lead's own copy (`subagent_type: "fork"`), its whole context | writes a piece that needs this conversation <!-- CEO-OK: fork-seat-no-size-2026-10-08 --> | commits |
| **Writing helper** | `helper-writer` (Fable 5.2 · `medium` for an important piece; opened at `high` for a very important one — §2) | writes and tests a piece the lead specified; fixes an the auditor finding | commits; widens the piece <!-- CEO-OK: helpers-write-code-under-lead-verification-2026-10-03 --> |
| **Opus writer** | a `claude` hand opened with `model: opus` at `max`, `xhigh` or `high` — the general writer of code and tests (§2) <!-- CEO-OK: who-writes-by-weight-fable-manages-and-audits-opus-writes-2026-12-08 --> | writes and tests the piece the lead specified | commits; widens the piece |
| **Easy writer** | `easy-writer` (Opus 5.5 · `medium`) | writes and tests an easy piece of code the lead specified — narrow glue, a setting, a merge | commits; widens the piece; is given a piece §2 would write at `high` |
| **Helper** | `helper` (Opus 5.5, read-only) — opened at `high`, or as Opus at `max`, in the build of the holding's foundation; at its own `medium`, or a Sonnet 5.5 at `high`, only for simple reading that brings the lead something <!-- CEO-OK: foundation-helpers-opus-high-or-max-medium-only-simple-reading-2026-12-08 --> | middle-to-hard work: reads code or documents at the source, measures, researches — from a freer brief | changes a file in the repository or under `~/.claude` (a temporary file for a measurement goes into a temporary folder) |
| **Gatherer** | `gatherer` (Sonnet 5.5 · `medium`, read-only) | simple-to-middle work: gathers, extracts, lists — from a tight, templated brief | writes; judges; is given a question the template does not settle |
| **Reader** | a one-shot `scout` or `Explore` | a wide search whose text would swell the lead's context | writes; is resumed (its cache dies at 5 min) |
| **Stand-in planner** | Opus 5.5 · `high` or `max` by the job's importance — the `Plan` agent, opened with that model and level <!-- CEO-OK: dxb-team3-orchestrator-six-points-2026-11-11 --> | writes the plan when Fable 5.2's quota runs short (§1) | is a standing step; audits; writes code |
| **Auditor** | GPT-6.2 Sol by default; GPT-6.2 Astra on a very critical job, the lead's call (`--model astra`) <!-- CEO-OK: auditor-sol-6-2-default-astra-on-very-critical-2026-11-23 -->, through `tools/scripts/governance/refuter.sh` — the default's model is named here and in one line of `tools/scripts/governance/codex-refuter.config.toml`: a switch is that line, `refuter.sh --install-profile` and this row | one blind pass over the job's commits (§4); the one blind pass over a plan that §1's exception names | writes; audits the same thing twice; sees the lead's reasoning or verdict |
| **Second auditor** | Fable 5.2 — `high` — through `tools/scripts/governance/fable-audit.sh` <!-- CEO-OK: fable-audits-opus-second-writer-effort-by-weight-2026-11-09 --> | on an important job, audits what the auditor audits, from the same brief, at the same time, blind (§4) | writes a plan or code; audits twice; sees the auditor's findings or the lead's verdict |

`design-eye` is not a seat of this door.

**The arrangement of 2026-12-14, to 2027-01-13** <!-- CEO-OK: astra-6-3-writes-heavy-code-different-maker-audits-2026-12-14 -->.
GPT-6.3 Astra at `high`, through Codex, is the writer of heavy and important code in Opus 5.5's place — its place of work said below. **The tests are Astra's too, in a session of their own** <!-- CEO-OK: astra-writes-tests-and-code-in-two-sessions-fable-audits-2026-12-15 -->:
the lead's contract carries the list of cases and no code; one Astra session writes the tests from it, before the
code; another Astra session, which sees only the contract and the tests, writes the code; a fresh Fable 5.2 audits —
the tests against the list, then the code. Opus 5.5 does the
research, the documents, the creative work and simple work. The lead writes the most critical piece itself when it judges so, and
reads every line Astra wrote. **Writer and auditor come from different makers:** what Astra wrote is audited by Fable
5.2, Sol beside it as a second eye; what an Anthropic model wrote is audited by Sol or Astra. A seat is a role, not a
model: the model in it changes when a better one is measured. The month's comparison — five areas, one after another,
on real work, the same brief to both — is kept in `work/jobs/20261214-astra-karsilastirma/`.
**It is a chosen test, not a log of the work** <!-- CEO-OK: comparison-is-selective-and-astra-is-a-session-in-the-tree-2026-12-14 -->:
only a performance trial goes in — work the lead chose to give both makers under the same brief — never a session's
ordinary jobs. Every session knows the record is there; the lead that runs such a trial writes its measured result
(minutes, spend, faults, the engineer's note, his verdict in his words) into `ekran/veri.json` and embeds it again
into the chosen screen.
**Astra is also a session of its own in the same tree** (the same word of his, the newest): he gives it jobs
himself, beside the lead's; it works in the repository's own files and commits its own job by explicit paths. The lead
and that session speak through `codex queue --thread <its id> --message "…"` using the exact session
confirmed for this job in `continuity.md`. A recent unrelated thread can belong to a different job. As the writer of
a lead's piece Astra works in the tree or in a copy apart, the lead's choice, and there the lead verifies and commits.

**The same hand or a fresh one.** A next piece that follows from the one a hand just finished goes to that
hand while it is still small — its brief is ready before the hand returns, because a hand idle over 4 minutes
is not resumed (§7). A hand that has grown large is not continued; a fresh one is opened: every step rereads
the hand's whole context. How large is too large the lead judges.

- Parallel writers never touch the same file.
- **A thing that does not work is worked on, not passed over**
  <!-- CEO-OK: a-failing-thing-is-tried-not-passed-over-2026-11-30 -->. A hand of any model and level that meets a tool,
  a source or a step that fails finds out why and tries to make it work, once or twice more, before it
  turns to a lesser road. What still fails comes back in its report by name: what failed, what was tried, the cause
  found, whether another try is worth it. A report that silently took the shallow road is a defect; a tool whose paid
  credit has truly run out is reported at once. Every hand's
  seat says so; the lead reopens the piece at a higher level when the hand's level was the reason.
- A step with exactly one right answer — a mechanical merge, a sort, a count, a comparison against fixed
  criteria — is done by code, never handed to a model or a hand <!-- CEO-OK: team3-one-answer-steps-are-code-handover-done-apart-from-said-2026-11-17 -->; what needs reading or
  judgement goes to the seat the table gives it.
- Each writer gets a spec it can work from alone: the files, the
  behaviour, the measured facts it must not re-litigate, the test it writes first, what it reports.
- Whoever writes — lead, fork, `helper-writer`, an Opus writer, `easy-writer` — writes by the principles in
  `library/engineering-craft/codebase-design.md` and, before hand-over, checks only its own lines once
  against its 12 smells: fixed there, or named with a reason. No extra agent, no extra round; the lead
  never sends work back on a smell <!-- CEO-OK: ye18-pocock-skills-trimmed-for-both-2026-10-19 -->.
- The lead verifies each piece before it is committed — it reads the diff and the hand's report of its tests — and
  commits only what it verified. Nobody else commits.
- A piece that fails goes one step up: an Opus writer's to Opus 5.5 at `max` or to Fable 5.2 at `medium`, then
  to Fable 5.2 at `high` — the lead, its fork or a `helper-writer`. The lead opens each writer at the level its
  piece wants; no Fable 5.2 writer runs at `xhigh` or `max` <!-- CEO-OK: who-writes-by-weight-fable-manages-and-audits-opus-writes-2026-12-08 -->.

- **Code.** The measure is what an error costs, not the line count: very simple code — a line or two that cannot
  hurt, tried at once — may be written at `low`, ordinary code at `medium`; code that deletes or moves data, touches
  money or the approval gate, security or permissions, runs in parallel or changes many places at once is written
  at `high`.
  **Who writes follows the piece's weight** <!-- CEO-OK: who-writes-by-weight-fable-manages-and-audits-opus-writes-2026-12-08 -->: Fable 5.2 manages and audits, and its
  weekly quota is kept for that and for what most needs it. A very important piece is written by Fable 5.2 at
  `high` — the lead, its fork, or a `helper-writer` opened at `high`; another important piece by Fable 5.2 at
  `medium` or by Opus 5.5 at `max`; the rest of the code by Opus 5.5 at `max`, `xhigh` or `high`, the lead
  choosing. The level given when a hand is opened (the Agent tool's `effort`) overrides the seat's own.

## 8. The prompts for Fable 5.2 — the video's, in Anthropic's own wording

The system works by the four prompts of the video he sent on 2026-11-10
<!-- CEO-OK: video-prompts-in-the-door-2026-11-10 -->, each word for word from Anthropic's guide for this model.
The first two stand whole in the Fable writing seat's own file (`~/.claude/agents/helper-writer.md`), so a brief
does not repeat them; the lead and its fork work by all four.

1. **Prove it.**

   > Before you say it's done, run the tests and show me the output. If something is missing or broken,
   > tell me instead of working around it.

2. **Finish the whole task** — the full wording is the seat file's. Work he asked for is not left owed, and no offer
   to wait stands in its place; an ordinary obstacle is diagnosed and worked through; a deliberate blocker is left
   alone and said plainly; a risky or destructive action still waits for its confirmation.

3. **Whose code it is** — for the lead and its fork; the lead reads the diff, not the summary.

   > This codebase is yours: what it's for and how it's built are your call, and you'll keep building on
   > it.

4. **Keep him informed.** The closing recap is the job report of §6.

   > Before you start, say in a line what you're about to do; brief updates while you work help the user
   > follow along. Close with a short recap that stands on its own (what you found, what you did, and
   > what's next), so a reader who only sees the last message has the full picture.
