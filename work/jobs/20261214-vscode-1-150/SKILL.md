---
name: vscode-1-150
description: Open when deciding what VS Code 1.148 to 1.150 (installed on DXB-Center, 1.150.0 since 2026-12-14) offers the holding, before changing any VS Code setting or keybinding, or when a VS Code behaviour (PDF, diff view, shortcuts, update restart, Agents window) looks different after the update.
---

# VS Code 1.150 for the holding (read 2026-12-14)

Machine: VS Code 1.150.0 (commit c1c08d4b), x64, Ubuntu GNOME Wayland (`ozone-platform=wayland`).
Upgrade path measured in `/var/log/apt/history.log`: 1.147.0 -> 1.149.0 (2026-12-03) -> 1.149.1 -> 1.150.0.
So **1.148, 1.149 and 1.150 are all new to us**; this skill covers all three.
Notes: https://code.visualstudio.com/updates/v1_150 , `/v1_149` , `/v1_148` (each read whole).

Status tags: **[M]** measured on this machine (setting key exists in the installed build, or system state read).
**[N]** read from the release notes only, never run here. Nothing below was switched on; no setting was changed.

## What we use VS Code for (so the filter is honest)
Claude Code extension 2.1.346 and terminals in many tabs at once; Codex panel (`openai.chatgpt`); custom
`dxb.dikte-kilidi`; hand-over = new terminal tab. Our settings: `terminal.integrated.gpuAcceleration=off`,
`claudeCode.preferredLocation=panel`, `chatgpt.followUpQueueMode=steer`. Copilot is almost unused [M]: the Agent Host
db holds 2 Copilot CLI sessions (2026-11-24/25) and 254 old external `claude` sessions (2026-08-17 to 09-05).
**Most 1.148-1.150 agent news is for VS Code's own Agents window / Copilot harness, not for Claude Code or Codex
extensions. The notes never mention either extension [N].**

## A. Use now
1. **PDF preview** (1.149). `.pdf` opens read-only inside VS Code, no setting. Built-in extension `pdf-preview` 10.0.0
   is installed and we have no other PDF extension and no `*.pdf` editor association, so it applies [M]. Keys [N]:
   Ctrl+F search, Ctrl+G go to page, Ctrl+Shift+O outline, Ctrl+wheel zoom; commands `pdfPreview.find`,
   `pdfPreview.goToPage`, `pdfPreview.goToSection`, `pdfPreview.zoomIn/zoomOut/selectZoom` [M ids]. Reloads when the file
   changes on disk. Use: reports and PDFs the holding makes (18 PDFs in the repo [M]) open in a tab, no external viewer.
   Opening one is UNVERIFIED (nothing may open on his screen during this job).
2. **Undo switch for the new diff layout** (1.150). Multi-file diff (e.g. a whole commit) now shows one card per file.
   If it reads worse: `"multiDiffEditor.experimental.variant": "noCards"` [M key exists]. Cosmetic; leave default unless he complains.

## B. Worth a trial (one at a time; each reversible by deleting the line)
1. **Faster diffs** (1.148): `"diffEditor.diffAlgorithm": "advanced-wasm"` [M key and value exist]. Notes: >2x faster median
   diff, fewer timeouts, visible when many heavily changed files are open at once. Try on a big agent commit; worked if the
   multi diff of a large commit opens quicker with identical content. Low risk, no reload noted.
2. **Faster syntax colouring** (1.149): `"editor.textMateWebAssembly": true`, then `Developer: Reload Window` [M key].
   Notes: same colours, 2-3x faster, about half the memory per line. Try on a huge `.md`/`.jsonl`/`.ts` file. Worked if
   colours identical and opening is quicker. Reload Window restarts the window's extension host and webviews (UNVERIFIED effect on live Claude/Codex tabs), so do it between sessions.
3. **GPU editor renderer** (1.149/1.150): `"editor.experimentalGpuAcceleration": "on"` [M key]. Notes measured on a Mac only
   (27-57% less CPU per scroll); the 1.150 sharpness fixes are **Windows only**, so 1.150 adds nothing for Linux. Falls back to
   DOM by itself on failure. Our terminal GPU is deliberately off; the reason is not recorded (UNVERIFIED), so this is
   the lowest-priority trial. Only try while no important session is running.
4. **Agents window, as a view of Claude sessions** (1.148-1.150). The Agent Host already lists external `claude` sessions
   [M, but only 254 old ones, none after 2026-09-05, so it does not follow today's sessions as far as measured].
   Keyboard (1.149, Agents window only): Ctrl+K then arrow = swap sessions, Ctrl+K then `=` = equal sizes (also editor groups),
   Ctrl+K Ctrl+M = maximize/restore; `"sessions.splitSizing": "distribute"`. Multi-folder sessions
   (`sessions.workspaces.enabled`, 1.150) apply to local Copilot sessions only. UNVERIFIED whether any of it helps with
   Claude Code tabs; trial = open the Agents window once and see whether live Claude sessions appear.

## C. Do NOT switch on without his word (data leaves the machine)
- `sessions.list.needsYou.enabled` and `sessions.list.inboxPriorities.enabled` (1.150, preview): session titles and the
  last agent message go to a Copilot decision model on the Copilot account [N]. Our session text is private.
- `chat.agentHost.openOnWebAndMobile.enabled` (1.150): shares the machine as a GitHub environment so a session
  can be continued from a browser or GitHub Mobile [N]. A remote door into the work machine; his decision.
- `chat.agentHost.byokModels.directEndpoints.enabled`: sends BYOK provider keys to remote agent hosts [N]. Not needed.

## D. What could break or change our way of working
- **Deprecation:** "Local harness" (Copilot) is removed in February 2027 [N]. No Claude Code/Codex impact is stated or implied;
  we use almost no Copilot sessions [M]. No deprecation is new in 1.148, 1.149 or 1.150.
- **Update restart:** 1.150 resumes active local **Copilot-harness** sessions after a restart
  (`chat.agentHost.resumeSessionsAfterRestart`, default on, `afterShutdown`/`off`) [N]. It does not cover Claude Code or
  Codex tabs. Do not let an update restart VS Code while sessions run; assume nothing is resumed for us (UNVERIFIED).
- **Keyboard layout on Wayland** (1.149, `keyboard.waylandKeymap`): shortcuts now follow the compositor layout only when the
  keymap has ONE layout. Ours is `us` + `tr` (gsettings) [M], so VS Code keeps reading XWayland as before: no change,
  no benefit. If a shortcut ever misfires after switching to Turkish, this is the place to look (`false` restores old).
- **Empty untitled file** now shows an action list instead of inline links (1.150, default on); start typing to dismiss.
  The hint can be turned off with "Don't Show Again". `workbench.editor.empty.hint` is the classic switch [M key].
- Settings of ours not mentioned in any of the three notes [N]: `terminal.integrated.*`, `claudeCode.*`,
  `chatgpt.*`, `task.allowAutomaticTasks`, `commandsToSkipShell`. No documented change to them.

## E. Present but not for us (details in NOTES.md)
Remote/BYOK/router/sandbox-profile/dev-container/worktree-cleanup features, keep-awake, response stats, integrated-browser
items, SHA-256 git, debug-session-to-chat, colour file icons, new-tab button, extension API `workspace.isAgentManaged`.

## How to apply a trial
Edit `~/.config/Code/User/settings.json` only on his word; one key at a time; note the date; remove the key to undo.
Never test with a window opening on his screen while he works (CEO order 2026-12-07).
