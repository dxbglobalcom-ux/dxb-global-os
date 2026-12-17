I read `changes.patch`, the five transcripts, and the current changed lines in the source files (`.claude/skills/dxb-team3/*`, `tools/scripts/ops/*`) and the mirror (`.agents/skills/dxb-team3/*`). Source and mirror match. I had no shell, so I worked through every scenario below by reading the code; none was run.

**Does it do what the CEO asked?** Only in part. The stage-table gate change is correct. A Persistent lead is protected only if Persistent was already selected, and nothing in the changed files selects it for the new lead. Explicit level requests on normal sessions got worse.

## A — blocking

**A1. Nothing turns Persistent on for the incoming lead.**
- **Claim:** "Keep a lead's selected Persistent effort … including its first message" (`effort.md:25-26`, `handover.md:44-46`, `continuity.md:38-39`).
- **Verdict:** not met by these changes.
- **Scenario:** In a handover (`handover.md:38-39`), the engineer opens a new terminal with the Astra launcher and one prompt. New conversations start at Medium (`continuity.md:37`). No step selects Persistent before that prompt is sent, and the hook cannot raise a turn to Persistent: it only allows low to xhigh (`dxb_effort.py:12`, `:241`). It only keeps a `persistent` that is already saved (`:231`).
- **Effect:** The first turn, and every turn after it until someone opens the model picker, runs at Medium and is then re-routed automatically. The check at `handover.md:45` can catch this but not prevent it. The CEO's "O da persistent modu açacak" never reaches the sender or the successor as an instruction.
- **Evidence:** The only places that set Persistent are test fixtures (`dxb_effort_persistent_cases.py:47,61,96`).
- **⚠ Unverified:** whether `~/.local/bin/dxb-astra-cli` sets the effort itself. It is in the user's home folder, which is out of scope. If it does, cite that and this finding closes.
- **Correction:** In step 4 of `handover.md`, in both copies, add a step that sets Persistent before the handover prompt is sent: either a launcher option, or open without a prompt, pick Persistent, confirm it with `thread/read`, then send the prompt. Add what to do if the check fails. Tell each successor to do the same for its own successor. Also say "in the Seviye column", because "the first stage table reports it" could be read as adding a handover row, which `SKILL.md:51` forbids.

## ⚠ Unverified at runtime (must be checked live before acceptance)

**U1. The new code assumes fields that nothing has confirmed exist.**
- `_update` (`dxb_effort.py:219-232`) needs Codex 0.178.0 to:
  - return `thread.reasoningEffort` and `agentRole`;
  - report `status.type=="active"` while the prompt hook runs;
  - accept `sortDirection:"desc"` and `itemsView` on `thread/turns/list`;
  - already list the hooked turn as `inProgress`;
  - spell Persistent exactly as `"persistent"`.
- Only `id`, `cwd`, `status`, `model` and `parentThreadId` are already read elsewhere in the repo (`dxb_standby.py:26-45`). Every test answer is hand-built (`dxb_effort_persistent_cases.py:19-21`).
- **Failure modes:**
  - A missing field, ascending sort order, or a turn not yet listed makes every Astra prompt return False. Routing on normal sessions then stops silently, where the old code always sent the change.
  - If Persistent is stored as an ordinary level plus a separate flag, automatic routing overrides it.
  - If a thread on the default setting reports `reasoningEffort: null`, it is never routed (`:111` tests that as intended).
- **Check:** From inside a real prompt hook on the managed socket, run `thread/read` and `thread/turns/list` for one Medium thread and one Persistent thread, on the first prompt and again after `codex resume`.

**U2. The reconnect test cannot prove what its name says.**
- `test_explicit_change_is_not_sticky_on_reconnect` (`:95-107`) uses a fixture that never changes after an update.
- If `turn/settings/update` saves the new level to the thread, one "Use low effort." replaces Persistent for good.
- **Check:** Run `thread/read` live after an explicit change.

## B — fix now

**B1. Explicit level requests are now often dropped.**
- **Claim:** Normal sessions keep explicit user requests, and an explicit request wins on a Persistent lead (`effort.md:26`).
- **Verdict:** regression.
- **Where:**
  - `dxb_effort.py:42`: `diye` was added, and `dedi\w*` also matches the first person "dedim".
  - `:43-46`: the "other seat" word stems are too broad.
  - `:96-105`: the text checked before the request runs back across commas.
- **Scenarios** (normal session, not a lead), traced through `choose()`, old → new:

| Prompt | Old | New |
|---|---|---|
| `High kullan dedim.` | high | medium |
| `Emin olalım diye x-high'da düşün.` ("diye" here means "so that") | xhigh | medium |
| `Çalışan servisi bozmadan high seviyesinde ilerle.` ("çalışan" here means "running") | high | medium |
| `Yardımcının raporunu oku, high'da düşün.` | high | medium |
| `Raporu yazarken low kullan.` (`yazar\w*` matches "yazarken") | low | medium |
| `Use high effort as I said.` (dictated, no comma) | high | medium |

- **Effect:** The CEO's explicit level is silently lowered on normal sessions. On a Persistent lead it is ignored, and the hint says "No automatic change requested".
- **Evidence:** The old code accepted a request on `_affirmative` alone (`changes.patch:237`). None of these prompts is in the tests.
- **Correction:**
  - Treat only third-person forms as reported speech: dedi, diyor, söyledi, demiş, said, told.
  - Treat first-person forms (dedim, diyorum, söyledim) as reported only next to an example word ("mesela", "örneğin") or another seat, so `Mesela high kullan dedim.` stays medium.
  - Remove bare `diye`; `:100` already handles "X kullan diye" right after the request.
  - Count another seat only when it is the addressee: dative or vocative forms, or "for/to the worker(s)". Possessive, object and participle forms should not count. Narrow `yazar\w*`.
  - Add the six prompts above as tests.

**B2. A Persistent lead is told the wrong level when the turn check fails.**
- **Where:** `dxb_effort.py:226-231` checks the turn before the Persistent branch, and compares `"persistent"` with exact case at `:224` and `:231`. The hint is built at `dxb_session.py:249-250`.
- **Scenario:** A Persistent thread is read successfully. Then one of these happens: the turn is not yet `inProgress`, the 1-second budget runs out on the fourth call, or the runtime spells it "Persistent". The function returns False, and for "Sen yönet." the hint says "Task effort xhigh. No runtime change confirmed. Use a matching … hand".
- **Effect:** The new lead is told it runs at xhigh, while `handover.md:45` says its first table must show Persistent. It is also pushed to start an extra hand it doesn't need.
- **Evidence:** The failure tests keep `reasoningEffort="medium"` (`dxb_effort_persistent_cases.py:109-118`), so this path is never tested.
- **Correction:** Lower-case `selected`. When the thread is Persistent and the request is not explicit, return None straight after the thread check, before `turns/list`. When nothing was applied, word the hint as "X not applied; actual level unknown". Add tests for this path.

## Checked and passing
- **Stage-table gate** (`dxb-table-gate.py:19`): accepts Persistent in any case. It still blocks `nonpersistent`, `PersistentX`, an empty level, and Persistent written outside the Seviye column. The block message lists every level, the other checks are unchanged, and the gate script in the repo is now tested (`continuity.test.ts:15-17`).
- **Unchanged and still working:** worker isolation (`dxb_session.py:212`, `dxb_effort.py:222`), the single 1-second time limit (`:243-257`), the WARM_PING stop marker, and the `choose()` wrapper.
- **Stage reports:** the "holding's own work only" text (`SKILL.md:50-56`) matches in source and mirror.
- **Test transcripts:** 25, 52 and 11+11 Python tests OK and 293 Vitest tests passed. All of them use mocks or fixtures; none talks to a live server.

## C — pre-existing
**C1. One level passes for several models.** At `dxb-table-gate.py:61-63`, the row `| Yazım | Opus, Astra | high |` passes, although `SKILL.md:54-55` asks for one level per model. **Correction:** count the models named in Kim and require at least as many levels in Seviye.
