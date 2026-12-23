# dxb-team3 — the hands

Holds from §3 of the door (`SKILL.md`) the seats table, "The same hand or a fresh one" and the rules of the hands; §2's "Code." bullet; and §8 whole.

Which model and level sits in a seat is in [`seats.json`](seats.json) alone <!-- CEO-OK: seats-order-his-yes-changeable-with-every-new-model-2026-12-21 -->; `seats.mjs show` prints it.

| Seat | Opened by | Does | Never |
|---|---|---|---|
| **Lead** | the session, at the level the turn needs (§2) | holds the whole — his intent, the plan, how the pieces fit — and manages: decides who does what, gives each piece its goal, its seams with the neighbours and its done-checks, checks the contract against the whole, verifies every piece and every fix, puts the pieces together, launches the full runs and reads the verdicts ([`audit.md` §5](audit.md#5-tests)), commits, tells him | approves its own work; commits a piece it has not verified; asks him a technical question |
| **Contract reader** | `seats.mjs open contract-reader <folder> <brief> --job ID --critical` | the other lead model reads the technical contract blind before tests or code | sees the lead's reasoning; writes |
| **Test author** | fresh session using `seats.mjs value test-author --job ID` with the quota choice below | writes tests from the contract's cases alone, red before code | writes the piece's code |
| **Master** (`maker` in the roster), one per piece <!-- CEO-OK: each-piece-has-one-master-2026-12-21 --> | the lead opens a separate session for critical work as described below, or `helper-writer` for ordinary work | writes the piece's contract with its list of cases and no code, makes the piece against the test author's tests, fixes the auditors' findings; when its window fills it hands over at a clean break to the piece's next master | commits; widens the piece; weakens a test <!-- CEO-OK: helpers-write-code-under-lead-verification-2026-10-03 --> |
| **Fork** | the lead's own copy (`subagent_type: "fork"`), its whole context | writes a piece that needs this conversation <!-- CEO-OK: fork-seat-no-size-2026-10-08 --> | commits |
| **Step-up maker** | `builder` | writes a piece that failed at its master | is opened for a routine fix; commits |
| **Easy maker** | `easy-writer` | writes and tests an easy piece the lead specified — narrow glue, a setting, a merge | commits; widens the piece; is given money, the gate, security, data moved or deleted, parallel or many-place work |
| **Reader** | `helper`, read-only — opened at `high` or `xhigh` in the build of the holding's foundation <!-- CEO-OK: foundation-helpers-opus-high-or-max-medium-only-simple-reading-2026-12-08 --> | reads code or documents at the source, measures, researches — from a freer brief | changes a file in the repository or under `~/.claude` (a temporary file for a measurement goes into a temporary folder) |
| **Gatherer** | `gatherer`, read-only | gathers, extracts, lists — from a tight, templated brief | writes; judges; is given a question the template does not settle |
| **Finder** | a one-shot `scout` or `Explore` | a wide search whose text would swell the lead's context | writes; is resumed (its cache dies at 5 min) |
| **Auditor**, second, third | use the launch commands and levels in `audit.md` <!-- CEO-OK: auditors-by-who-wrote-and-three-at-once-on-the-very-critical-2026-12-15 --> | one blind pass over the job's commits (§4): tests against the contract's cases first, then code | writes; audits the same thing twice; sees the lead's reasoning or another auditor's findings |

`design-eye` is not a seat of this door. Reading and gathering move with the quota, the lead choosing: the roster's
model, or Sol at `high` through Codex; Astra is kept for weightier work <!-- CEO-OK: opus-5-5-out-everywhere-and-one-working-order-2026-12-21 -->.

**Independence** <!-- CEO-OK: seats-order-his-yes-changeable-with-every-new-model-2026-12-21 -->.
Use fresh sessions for contract review, test writing and each audit, including when a model also leads.
No session judges its own work. The primary auditor and default test author come from a different
company than the master. The contract reader and the lead come from different companies.
Check available quota when assigning tests. Use Astra first. When its quota is low and Fable is
available, add `--astra-low` to the job's selection. This permits Fable to test Opus's code at High
without changing any other assignment. Record the observed reason. If neither can run, keep the test
step pending. Never infer low quota from a missing reading or reduce effort to save quota.

**Master's brief.** Give Opus its piece's goal, interfaces, constraints, tools, relevant examples,
known failures, untouched areas, expected result and concrete acceptance checks. **The owning lead**
runs `node tools/scripts/governance/seats.mjs value maker --job ID --critical` in the lead session
and uses both returned fields to start the critical master in a fresh background session with
`claude -p --model "$model" --effort "$effort" < "$brief"`. Check that the selected effort is XHigh
and verify the actual model and level before relying on the result. Never pass the lead's identity to
the master. The master controls technical choices inside the brief, including
creative freedom in frontend, visual design, 3D and animation. It cannot change the overall architecture,
plan or evaluate the whole job, assign staff, expand scope or accept its own work.

The maker's seat is on trial: on foundation
piece 28 the master makes the piece from its own contract and Astra makes it apart from the same contract and tests, the
auditors choose blind, and the way of working goes to the better one.

**The month's comparison, to 2027-01-13** <!-- CEO-OK: astra-6-3-writes-heavy-code-different-maker-audits-2026-12-14 -->, runs in five
areas, one after another, on real work, the same brief to both; it is kept in `work/jobs/20261214-astra-karsilastirma/`.
**It is a chosen test, not a log of the work** <!-- CEO-OK: comparison-is-selective-and-astra-is-a-session-in-the-tree-2026-12-14 -->:
only a performance trial goes in — work the lead chose to give both makers under the same brief — never a session's
ordinary jobs. Every session knows the record is there; the lead that runs such a trial writes its measured result
(minutes, spend, faults, the engineer's note, his verdict in his words) into `ekran/veri.json` and embeds it again
into the chosen screen.
**Astra is also a session of its own in the same tree** (the same word of his, the newest): he gives it jobs
himself, beside the lead's; it works in the repository's own files and commits its own job by explicit paths. The lead
and that session speak through `codex queue --thread <its id> --message "…"` using the exact session
confirmed for this job in `continuity.md`. A recent unrelated thread can belong to a different job. As the author of
a lead's tests or piece Astra works in the tree or in a copy apart, the lead's choice, and there the lead verifies and commits.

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
- **On a serious job the lead writes each prompt at `xhigh`, the best it can make** <!-- CEO-OK: lead-writes-the-best-prompts-at-xhigh-on-serious-jobs-2026-12-23 -->
  (about nine tenths of the holding's work is serious; only a simple thing is not): complete,
  detailed and of the highest quality — why the work matters and what is decided on it, what an excellent result looks
  like, the questions, where to begin, the traps, how evidence is weighed, the form of the return and the check before it.
- Each writer gets a spec it can work from alone: the files, the
  behaviour, the measured facts it must not re-litigate, the test it writes first, the expected test scope
  ([`audit.md` §5](audit.md#5-tests)), what it reports.
- Whoever writes — lead, fork or hand — writes by the principles in
  `library/engineering-craft/codebase-design.md` and, before hand-over, checks only its own lines once
  against its 12 smells: fixed there, or named with a reason. No extra agent, no extra round; the lead
  never sends work back on a smell <!-- CEO-OK: ye18-pocock-skills-trimmed-for-both-2026-10-19 -->.
- The lead verifies each piece before it is committed — it reads the diff and the hand's report of its tests — and
  commits only what it verified. Nobody else commits.
- A piece that fails at its master goes to it once more at `xhigh`, then to the step-up maker, then to the lead.

- **Code.** The measure of a piece's weight is what an error costs, not the line count. The order each weight runs
  through is the table in `SKILL.md` §3. Code that deletes or moves data, runs in parallel or changes many places at once is
  never easy. Code the lead or its fork writes itself: very simple code — a line or two that cannot hurt, tried at once — may
  be written at `low`, ordinary code at `medium`, weighty code at `high`. A hand runs at its seat's level.

## 8. The prompts — the video's, in Anthropic's own wording

The system works by the four prompts of the video he sent on 2026-11-10
<!-- CEO-OK: video-prompts-in-the-door-2026-11-10 -->, each word for word from Anthropic's guide.
The first two stand whole in the maker's own file (`~/.claude/agents/helper-writer.md`), so a brief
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
