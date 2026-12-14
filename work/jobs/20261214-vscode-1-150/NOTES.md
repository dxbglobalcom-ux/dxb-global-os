# NOTES: VS Code 1.150 research, 2026-12-14

## Sources read (all fetched in the background, no window)
| URL | Coverage |
|---|---|
| https://code.visualstudio.com/updates/v1_150 | WHOLE (raw HTML via curl, converted to text, every section read: highlights, Agents, Agent sessions, Agent sandboxing, Editor, Source control, Debugging, Extension authoring, Deprecations, Thank you). Also a first pass through WebFetch. |
| https://code.visualstudio.com/updates/v1_149 | WHOLE (the version he came from; its features are new since 1.147) |
| https://code.visualstudio.com/updates/v1_148 | WHOLE (we upgraded 1.147 to 1.149 directly, so 1.148 is new too) |
| Per-feature docs linked from the notes | NOT read. The notes carry enough for the judgement; every feature marked [N] in SKILL.md rests on the notes page only. |

Release dates per the pages: 1.148 = 2026-11-25, 1.149 = 2026-12-02 (1.149.1 security update), 1.150 = 2026-12-09.

## Measured on the machine
- `code --version`: 1.150.0, c1c08d4bc39acf595a956a93846b9cd257d466af, x64.
- Previous version: `grep` of `/var/log/apt/history.log*` for `code:` upgrades: 1.147.0 -> 1.149.0 (end 2026-12-03),
  1.149.0 -> 1.149.1 (end 2026-12-10), 1.149.1 -> 1.150.0 (log shows end 2026-12-14 10:16). So the version he came from is 1.149.1.
- `code --list-extensions --show-versions`: anthropic.claude-code 2.1.346, dxb.dikte-kilidi 0.0.1,
  ikasann-self.vscode-chat-gpt 1.2.0, ms-azuretools.vscode-containers 2.5.3, ms-kubernetes-tools.vscode-kubernetes-tools 2.0.0,
  ms-vscode-remote.remote-containers 0.489.0, openai.chatgpt 26.1209.41427, openai.codex-audio 26.1209.41427, redhat.vscode-yaml 2.0.0.
- `~/.config/Code/User/settings.json`: commandsToSkipShell (kilo-code, dikteKilidi), Solarized Dark, git.ignoreLimitWarning,
  claudeCode.preferredLocation=panel, claudeCode.allowDangerouslySkipPermissions=true, terminal mouseWheelScrollSensitivity 3,
  terminal gpuAcceleration off, initialHint false, editorAssociations (*.copilotmd, *.mp4), claudeCode.hideOnboarding,
  task.allowAutomaticTasks off, chatgpt.followUpQueueMode steer. No PDF association. `keybindings.json`: shift+enter terminal
  sequence, dikteKilidi enter/backspace. Repo `.vscode/settings.json`: git.ignoreLimitWarning, a long `files.exclude`.
  No `argv.json`.
- Setting keys exist in the installed build (grep -c -F in `/usr/share/code/resources/app/out/vs/workbench/workbench.desktop.main.js`):
  editor.textMateWebAssembly, editor.experimentalGpuAcceleration, keyboard.waylandKeymap, chat.responseStats,
  chat.agentHost.resumeSessionsAfterRestart, sessions.keepAwakeWhileWorking, multiDiffEditor.experimental.variant,
  diffEditor.diffAlgorithm (value `advanced-wasm` present), workbench.editor.newTabButton, workbench.browser.userAgent,
  sessions.list.needsYou.enabled, sessions.workspaces.enabled, chat.agentHost.openOnWebAndMobile.enabled, sessions.list.inboxEnabled.
  `sessions.splitSizing` not in that bundle (count 0; probably in the separate Agents window bundle), so not verified.
- Built-in `/usr/share/code/resources/app/extensions/pdf-preview` v10.0.0, custom editor `vscode.pdfPreview` for `*.pdf`, commands
  pdfPreview.find/goToPage/goToSection/zoomIn/zoomOut/selectZoom. 18 `*.pdf` files in the repo (outside node_modules).
- Keyboard: `gsettings get org.gnome.desktop.input-sources sources` = [('xkb','us'),('xkb','tr')]; mru-sources starts with tr.
  Session type wayland; VS Code GPU process runs with `--ozone-platform=wayland`.
- Agent Host db (`~/.config/Code/User/globalStorage/agent-host.db`, opened read-only): sessions_v2 = 254 provider `claude`
  external (start 2026-08-17 to 2026-09-05) and 2 `copilotcli` (2026-11-24, 2026-11-25). `agent-host-config.json` shows
  sandbox "enabled":"off", keepAwakeWhileWorking whenPluggedIn, telemetryLevel "all" (not changed).
- `bwrap` present at /usr/bin/bwrap; `slirp4netns` absent; `apparmor_restrict_unprivileged_userns` = 1. Only matters if the VS Code
  agent sandbox is ever turned on (it is off). Not part of Claude Code's own sandbox.

## (c) Not for us (one line each)
- Multi-root workspaces in Agents window (1.150): local Copilot sessions only; our work is one repo.
- Remote sessions, BYOK on remote hosts, model routers (1.147-1.150), remote environments editor, troubleshoot connection: we run local only.
- Sandbox repair on Linux hosts and sandbox profiles (1.148/1.150): VS Code agent sandbox is off; ours is Claude Code's.
- Continue on web/mobile (1.150): a remote door; his call (see SKILL C), and he already has the phone path.
- Inbox mode, inbox tabs, high priority, auto-advance (1.148/1.150): for Copilot sessions in the Agents window.
- Keep awake while agent works (1.148): Agent Host sessions only, and only when plugged in; the desktop is not a laptop.
- chat.responseStats (1.149): shows timing in VS Code's own chat; Claude Code/Codex panels not stated to use it (UNVERIFIED).
- Dev Containers for agents, WSL containers, git credential forwarding (1.148/1.149): no Docker-in-agent need; Windows item.
- Worktree cleanup (1.148) and base-branch pick, test-file separation, PR comments in Agents window (1.149): Agents window only.
- Secrets detection in /security-review (1.149): Copilot harness only, costs AI credits.
- Integrated browser (duplicate tab, user agent, Basic auth), MCP Apps fullscreen, comment control: no use; and no browser window may open on his screen.
- SHA-256 git repos (1.150): our repo is SHA-1 (not measured; no sign of otherwise).
- Debug session to chat (1.150): we do not debug in VS Code.
- Modern colour file icons, icon search by meaning, new-tab button, untitled-file hint actions: cosmetic.
- GPU rendering ClearType/fractional-scale fixes (1.150): Windows only.
- Rust WASM CLI 40% smaller, Agent Host Protocol 1.1.0, `workspace.isAgentManaged` API: engineering/extension-author items.

## UNVERIFIED
- Whether any 1.148-1.150 item changes how the Claude Code extension (2.1.346) or the Codex panel behave: the notes do not mention them. Nothing was opened to check.
- PDF preview in use (never opened a PDF, by order).
- Whether the trials (diff wasm, textmate wasm, GPU renderer) help or harm here; none was switched on.
- Whether an update restart keeps Claude Code terminals/tabs alive; notes only describe Copilot-harness resume.
- Why `terminal.integrated.gpuAcceleration` was set to off (no record found in the memory files read).
- Whether the Agents window shows today's Claude sessions (last `claude` external session registered 2026-09-05).
- Notes' performance numbers were measured by Microsoft on a MacBook Pro (M5 Pro) or in early rollout, not on this Linux machine with RTX 5060 Ti.
- The notes do not list the Ctrl+K sessions shortcuts as editor commands; the editor-group `=` binding was not checked in this build.
