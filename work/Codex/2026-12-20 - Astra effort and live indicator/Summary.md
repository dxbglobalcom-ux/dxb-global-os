# Astra effort and live indicator

The CEO asked for effort to follow the difficulty of work and remain visible as the conversation changes. He asked to begin with the workstation. The [memory discussion](../2026-12-20%20-%20Multilingual%20lookup%20comparison/Summary.md) remains separate. Source messages are at lines 354 and 395 of the private dialogue dated 20 December.

## Changes

- [Selection](../../../tools/scripts/ops/dxb_effort.py) and [tests](../../../tools/tests/hooks/dxb-effort.test.py) in aa2715ce, f697d14a and 973abbf3. Ordinary chat starts at Medium. The selector can request Low for trivial work, High for assessments and planning, and XHigh for difficult or important design and evaluation. Automatic Max is deliberately narrow. It requires exceptional difficulty, critical stakes and a design, decision or evaluation together. Direct level requests override inference. A bare name like Max is ambiguous. Explicit requests can override Persistent for a turn. Inference cannot.
- The [workstation footer](file:///home/dxb/tools/astra-workstation/tools/astra-statusline/statusline.py) in cf240ba reads the latest configuration event for the exact active thread. It bounds reads and caches only file information and the level. It labels a selected setting separately when idle or when observation is unavailable. The project's existing Medium default stayed in place. The transferred conversation started at XHigh and now has Medium saved for subsequent turns. No other thread's saved selection was changed.
- The installed Python provider now runs in UTF-8 mode. Reloading the registry with an unchanged launch command left the old process attached. With the updated arguments, the same running conversation used the new provider. No conversation or app server restart was required.

## Checks

Private fixtures and test output are under `~/.local/state/dxb/effort-1220-01a2909e/` on the workstation. No customer data or real model endpoint was used for the fixtures.

- Before implementation the new selection cases failed in 16 places and all four footer tests failed. Follow-up prompts exposed seven more planning cases and three speech variants. `python3 -B tools/tests/hooks/dxb-effort.test.py` passed 30 tests before review and 33 after corrections. `pnpm -s tools:test hooks/ governance/` passed 294 tests in 18 files, with `pnpm -s tools:test hooks/continuity` rerun after the speech corrections, 9 passed. `pnpm -s foundation:typecheck` exited 0.
- `python3 -BI checks/hook.py` ran Codex 0.179.0 with a fresh temporary home, an enabled copy of the real prompt hook, a private socket and an isolated local Responses fixture. Nine turns made 18 requests. The second requests used Low, High, explicit Max in dictation, Medium, High, XHigh, inferred Max, explicit Max and Medium. The fixture echoed the outgoing effort as a configuration event. All nine readings matched. Without that event the reader returned unknown in six of six cases.
- `python3 -B tests/test_effort.py` in the workstation checkout passed 4 tests. `tests/check.py`, 6 quota checks, 7 launcher tests and 13 handoff tests also passed. `python3 -BI checks/terminal.py` read the installed provider over stdio. The model and level took at most 31 columns, within both 52 and 120 columns.
- On the attached conversation, `thread/read` confirmed Medium. Three successive `~/.local/bin/dxb-astra ctx` readings showed High, XHigh and High during controlled transitions. The separately recorded configuration events match. The indicator reflects the reported effort of a step. It cannot measure answer quality.

## Limits

The first request can already be in progress when the hook runs. In the fixture it always started at Medium. A one-step answer can finish at its initial level. Ambiguous speech can still be misclassified. The terminal reports the selected setting if current evidence is absent. The CEO saw the indicator working and requested it in every project session (source line 1328). <!-- CEO-OK: astra-visible-effort-every-session-2026-12-20 --> The managed server's config/read and hooks/list for a fresh checkout conversation returned Medium, step switching on, the installed footer and a trusted prompt hook.


## Independent review and corrections

The read-only Opus 5.5 review at XHigh identified the first-request limit and four routing issues. Its original report, before corrections, is retained privately as `opus-audit.md`. The selector now handles spoken requests that follow a task object, raises difficult and important execution work to XHigh, evaluates difficulty in its own sentence, and reserves automatic Max for exceptional wording together with critical work. The [new cases](../../../tools/tests/hooks/dxb_effort_review_cases.py) cover these corrections. Ordinary coding and substitute leads keep their previous policies.

- The one-step control `python3 -BI checks/singlestep.py` confirmed the initial Medium request in all nine cases. This CLI limitation remains. The [session guidance](../../../.claude/skills/dxb-team3/effort.md) describes how to use the first step to check the source before giving a higher-effort assessment. The hook cannot force a second step. In the actual dialogue the CEO's status question was observed at Medium and the following review at High.
- After review, `python3 -BI checks/hook.py` again matched 9/9. `pnpm -s tools:test hooks/continuity hooks/effort-warn records/` passed 130 tests. Typecheck and ledger passed. The committed instruction mirror was checked independently of another session's unfinished handover edit.
- The wider tools run had 1,018 passes and two failures. The records check caught an outdated B41 note for the earlier lookup report. The note now reflects that measurement (43545317), and the records suite passed 25/25 when repeated. The B43 still-image comparison measured 3 instead of 2 at 64 samples, also recorded in the pre-change baseline at dbe1d6ce. No film code or foundation component changed. The full tools run was not repeated after corrections. The separate foundation bench was held by another job.
