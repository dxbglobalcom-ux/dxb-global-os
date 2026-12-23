# dxb-team3 — effort

Holds §2 of the door (`SKILL.md`), all but its "Code." bullet, which is in `hands.md` — where this text says "Code, below" or "§1, Code", that bullet is meant.

The session sets its own level by the course of the talk and the work; he does not switch it and is never asked to
<!-- CEO-OK: session-sets-its-own-effort-2026-11-10 -->. One scale for talk and work
<!-- CEO-OK: effort-scale-low-medium-high-for-talk-and-work-2026-11-17 -->:

- `low` — a very simple thing: a one-line answer, a simple record, very simple code.
- `medium` — the session's saved default <!-- CEO-OK: effort-default-medium-high-for-design-and-decisions-2026-11-17 -->: normal talk and
  normal work — a question, an exchange of ideas, a fact, a reading, ordinary code.
- `high` — a plan, a design, an architecture; an important decision; a question of how something is done or what the
  session recommends; an evaluation that carries weight (an easy one is the session's call by what an error costs);
  managing — the lead opens a hand, writes a brief or verifies a piece that came back
  <!-- CEO-OK: dxb-team3-orchestrator-six-points-2026-11-11 -->, the holding's build included; weighty code (Code, below).
- `xhigh` in Claude Code — for a design decision <!-- CEO-OK: six-working-rules-in-the-door-lean-2026-12-09 -->: the plan, design or
  architecture of a truly complex, important job — said to him in one line with its reason — and for the prompts of a
  serious job <!-- CEO-OK: lead-writes-the-best-prompts-at-xhigh-on-serious-jobs-2026-12-23 -->: the lead thinks them through and writes them at `xhigh`
  (`hands.md`). Nothing else is written at `xhigh`, and a turn that only manages, reads or verifies does not open it.
- `max` in Claude Code — not used by the lead <!-- CEO-OK: effort-high-xhigh-no-max-2026-11-10 -->; a hand runs at its
  seat's level, and at `max` only for a very important thing, said to him in one line <!-- CEO-OK: opus-max-only-for-the-very-important-otherwise-high-or-xhigh-2026-12-17 -->.

His word on the level overrides: "bunu high'da düşün" is done.

**Codex.** The Astra terminal shows the current step in every project conversation when the
provider has reported it. It labels the saved setting separately. New conversations normally
start at Medium. The selector uses High for evaluation, design and planning, XHigh for difficult
or critical decisions and demanding work, and reserves automatic Max for exceptional cases.
<!-- CEO-OK: astra-visible-effort-every-session-2026-12-20 -->

Keep a lead's selected Persistent effort through automatic routing, including its first
message and a reconnect. An explicit level request for the current turn takes precedence. Give
each worker its own level. On ordinary turns the project hook can request a change for later
steps of that turn only. A one-step answer can finish at the starting level. When a higher
level is requested for advice or a decision, use the first step to check the relevant source
before giving the assessment. The terminal's `~/.local/bin/dxb-astra ctx` reports `step_effort`
when observed. Use the latest observed level for the chat prefix, including after a change. When only the
selection is known, label it as selected. If neither is known, say the level is unknown.
A request alone does not establish which level a step used.
Use judgement before substantial work. If the task changes, the lead can adjust the active
turn using `dxb_effort.apply_turn` with its exact thread and turn. If unavailable, choose a
separate hand at the required level when permitted. The takeover roles are in `continuity.md`.

**Claude Code**

- **How.** Four small skills carry the level — `dxb-effort-low`, `dxb-effort-medium`, `dxb-effort-high`,
  `dxb-effort-xhigh`. Opening one sets the level of the turn it is opened in — nothing is typed into his prompt
  box — and the level ends with the turn; the next turn starts again at his saved default (any session's `/effort`
  rewrites that default for the model).
- **Before the thinking** <!-- CEO-OK: plan-warning-before-the-thinking-2026-10-12 -->. On each of his messages, and when
  a hand's or a background command's report opens a turn, the hook `dxb-effort-warn.py` says the session's own level
  and where the level goes down or up. In a session below `high`, or whose level is not known, opening the skill of
  the level the reply needs is the lead's first action, before it thinks about the substance — verifying a report
  is managing; a design decision of a truly complex, important job opens `dxb-effort-xhigh` first.
- **He sees it.** In the reply where the level changes from the reply before, the lead opens with a few words
  naming it and why ("high: plan"; for `xhigh` one line with the reason); otherwise it says nothing about effort.
