# dxb-team3 — the plan's writer

Holds from §1 of the door (`SKILL.md`): "The plan's writer" with its steps 1–5, and "When Fable 5.2's quota runs short".

**The plan's writer** — every plan, design or architecture of a board row, before it goes to
him; not a small job. The lead writes it: the stronger side plans, and a second planner is not a standing
step <!-- CEO-OK: dxb-team3-orchestrator-six-points-2026-11-11 -->. **No plan, design, architecture or piece's contract
goes to an auditor before it is built** <!-- CEO-OK: plans-and-architecture-are-not-audited-before-the-build-2026-12-10 -->: what is built is tested, and the
independent auditors read it then (§4). **One exception** <!-- CEO-OK: plan-audit-kept-only-for-money-security-gate-and-halal-2026-12-10 -->: a plan, design,
architecture or contract that touches money, security, the approval gate or the halal boundary gets one blind pass by
the auditor before it goes to him — the brief and the plan, no model or effort named, go into `<job>/blind/`; the
auditor runs through `tools/scripts/governance/refuter.sh` with the lead's scratchpad, the transcripts and its memory
denied (`--deny-read`); it first writes, from the brief alone, the conditions and risks the job carries, then the
plan's errors and what it lacks. The lead fixes what it found and signs; no second round.
1. The lead writes the brief once. It opens with the holding reminder — THE HOLDING text in `.claude/hooks/no-laziness.sh`
   <!-- CEO-OK: holding-reminder-every-turn-and-brief-2026-11-09 --> — and, when the
   job belongs to a business line, that line's mission and vision. In English, give his request including corrections,
   the scope and the measured facts. Identify the exact source by ledger entry or relevant message lines where
   accessible. Keep original wording at its source. Give a blind reviewer the full request in English without
   exposing private conversations or granting access outside the review. Include the core's background-work instruction.
   Every brief, a hand's and an auditor's alike, carries the boundary in one line: the system is built from zero, and
   nothing of the earlier build is opened, read, compared with or drawn on (the core, §2)
   <!-- CEO-OK: built-from-zero-nothing-of-the-earlier-build-2026-11-30 -->.
2. The lead writes its plan in its scratchpad.
3. The lead checks each unmeasured claim at its source, and signs.
4. **What he says yes to is what is recorded.** A change to the scope, the money or the architecture goes
   back to him first, marked as the writer's, with its reason; nothing is written into the row or the ledger
   as his decision after his yes. An improvement found inside the scope during the work is the lead's: it is
   made, and named in the report.
5. **The measure:** the job folder keeps the audits that ran; one line per job goes into
   `work/jobs/20261019-degerli-is-danisma/MEASURE.md` — where Fable audited and what it found that Sol
   did not, the minutes, the quota. After three or four jobs the lead tells him the table.

**Ready before ours** <!-- CEO-OK: ready-tool-tried-on-a-bench-before-we-write-ours-2026-12-14 -->: before a plan or a
piece's contract has the holding write a mechanism of its own, the lead asks whether a ready one carries it —
`library/STACK.md` first, then outside. A real candidate is tried by a hand on a bench, against the demands the plan
puts on that mechanism, before the contract is written; it is taken or refused on what the trial showed, and the
reason is written where the plan says which. Taking one changes the plan and goes to him (step 4). No candidate: one
line in the contract saying where it was looked for. First run: `work/jobs/20261214-pgboss-tezgah/REPORT.md`.

**When Fable 5.2's quota runs short**, Opus 5.5 writes the plan in the lead's place — at `high` or `xhigh`,
the lead choosing by the job's importance <!-- CEO-OK: dxb-team3-orchestrator-six-points-2026-11-11 -->:
the lead opens it as a hand — the `Plan` agent with `model: opus` and `effort: high` or `xhigh` — and gives it
the same brief. The lead checks its plan like its own.
