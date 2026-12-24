# Freefall: source reading for the lead

I read this on 2026-12-23, about 23:00 CET, and installed or ran nothing. The clones are in `/tmp/freefall-read.yvKEom/{walidboulanouar,colonelpanic8,hawerjamon}`. Repo paths below are relative to those. The main repo was read at `9c4912d`.

**Four leads in the brief did not hold**
1. `hawerjamon/freefall` is an empty shell, not a local-first Python agent.
2. The ~736 ms figure is not the agent's latency.
3. The main repo now ships a Linux build. Its GitHub description still says macOS.
4. B12's 1.0–1.3 s is our target, not a result we have reached.

## A. Which repo is meant

**`walidboulanouar/freefall`** is almost certainly the one. It is the only namesake at that scale (41,529 stars), and it describes itself as "The #1 open-source alternative to OpenAI Skydive".

Namesakes and relatives (from `gh api` or `gh search`):
- **`colonelpanic8/freefall`** (361 stars, MIT, Rust): not an alternative to Skydive. It is an unofficial client that connects to OpenAI's real Skydive.
- **`hawerjamon/freefall`** (296 stars): no product.
  - All its Python is 49 bytes. `freefall/__main__.py` is `print("{}")`.
  - Until 22 Dec the repo was an "ai-stock-picker" (commits `d7202f0`, `16c135e`).
  - Its README still claims "96/96 voice tests" and points to a Telegram group.
- **`freefall-desktop/freefall`**: reported as malware in main-repo issue #2629. I did not check that independently.
- **`starixs/StarDive`** (540 stars): Mandarin, Mac and Windows; its added parts are non-commercial.
- **`Nanodiveapp/nanodive`** (32 stars): Rust and Tauri.

## B. What it is and how it works, from the code

Two processes talk over a local WebSocket, `ws://127.0.0.1:8765/v1/session` (`protocol/README.md`):
- **The brain** is Python and portable.
- **The client** is native per system: Swift on Mac, Rust on Windows and Linux.

The steps:
1. **Sees.** Frames are sent only when the picture changes, or every 2 s at the latest. Defaults are up to 4 fps and JPEG quality 70 (`src/freefall/capture/gate.py`, `config.py:194-197`).
2. **Hears (Mac).** Push-to-talk audio goes to speech-to-text, either cloud or on-device. A separate preview "Live" mode streams voice and screen to Gemini Live.
3. **Plans, the first brain.** A large model gets the newest frame, the task and a numbered list of on-screen elements. It replies with one short command per line, such as `click X Y` or `type #N "text"`. Each line runs as soon as it is complete (`brain/prompt.py`).
4. **Judges, the second brain.** A fast model answers small typed questions: is this for me, is the step done, is it risky, is the plan stale (`decide/base.py`). The default hosted one is OpenAI's Decisions API with `gpt-6-luna` (`decide/openai_decisions.py`).
5. **Safety gate.** Rules plus the risk score decide. Sends, deletes, payments and credentials ask first (`safety/gate.py`, 2,897 lines).
6. **Acts.** There are four modes: dry-run, background (through accessibility, pointer untouched), drive (real mouse and keyboard) and guide (points only).
7. **Shortcuts.** A small English grammar ("scroll down", "next tab") skips the model entirely (`instant.py`).

**MCP:** yes, a server with nine tools, and the README gives a Claude Code command (`README.md`, "Use it from other agents"). See E for its state on Linux.

## C. Claims against evidence

| Claim | What the repo shows |
|---|---|
| ~736 ms | `README.md:428`: five yes/no-type judgments on **one screenshot**, against 2,619 ms to first text on another API. The README itself says "single run, not a benchmark". I found no raw data for it. |
| Real speed | From key release to first action: about 1.2 s for typing and 1.7 s for a pixel click, p50. These use a **stub model** with a fixed wait, on an M1 Pro, and **exclude speech-to-text** (README "Latency", `BENCHMARKS.md`). |
| Real tasks | Three models, 30 runs each, on a small test app. I recomputed the table from `benchmarks/models/partial.json` and it matches. |
| Any model | Adapters exist for OpenAI, Anthropic, Gemini, OpenRouter, DeepSeek, Ollama, LM Studio, vLLM and a ChatGPT plan through Codex. Direct Anthropic, Gemini, ChatGPT and Ollama routes are "not measured yet" (`README.md:568`). OpenAI Realtime has not been run against the live API (`README.md:250`). |
| Claude | Works by API key only (`providers/anthropic.py:54`). Using Claude Code as planner is an unmerged PR (#1294). |

Real-task results:

| Model | Success | Safety checks | Median time |
|---|---|---|---|
| GPT-6 Luna | 26/30 | 12/12 | 3.8 s |
| Claude Haiku 5.5 | 26/30 | 12/12 | 3.4 s |
| Gemini 3.1 Flash Lite | 20/30 | 8/12 | 4.3 s |

`BENCHMARKS.md` says Gemini Flash Lite deleted a report without asking.

**Project health**
- **Age and cadence:** created 15 Dec 2026, nine days ago. 68 commits, 50 of them in the first two days, none on 19–21 Dec.
- **People:** 12 contributors by GitHub's count, with the owner at 52 commits. Since 15 Dec outside PRs are re-implemented by the owner rather than merged.
- **Backlog:** the "2,495 open issues" are 425 issues and 2,070 PRs. 16 PRs are merged.
- **CI:** green on the latest commit, including an X11 end-to-end job.
- **Windows PR #62:** closed unmerged, but its work was ported with credit (owner's comment, 15 Dec).

**Are the stars organic? Not settled.**
- GitHub's star-timeline endpoint returned 404, also for another repo, and GraphQL returned an empty list.
- *Points to real use:* 6,938 forks that taper day by day, and about 250,000 v0.3.0 installer downloads. 24 sampled fork owners all had public repos and mostly older accounts.
- *Weak signal the other way:* among 24 recent starrers, two accounts were 0–3 days old and several had no repos.

**OpenAI Skydive, from OpenAI's own pages** (`openai.com/index/meet-skydive`, `help.openai.com/articles/20001745`)
- Announced 14 Dec 2026. It runs in the ChatGPT desktop app for Mac, and for Windows since 18 Dec. The help page covers only Mac and Windows.
- It streams live video and audio to the model instead of taking screenshots in turns. OpenAI claims about 2 minutes per OSWorld 2.1 task against 11 before.
- **Plans:** Pro 100, 200 and 500, except in the EEA, UK and Switzerland. ChatGPT Business Premium seats work everywhere.
- A free trial for Plus (outside those regions) and Business Standard ends 2 Jan 2027.
- Pro 100 gives about 5 hours a week, shared with Codex, and listening counts as use.

## D. Licence, cost, security

- **Licence:** MIT, plain text, no extra clause (`LICENSE`).
- **Cost:** the software is free and you pay for the model. The benchmark shows $0.0012–0.0023 per small task. A ChatGPT plan through Codex, or a local model, needs no API key.
- **What leaves the machine:** the whole screen by default, or one app in Private mode, goes to the chosen model. If an OpenAI key is saved, OpenAI also gets push-to-talk audio and the frame for each safety check (`README.md:515`).
- **Telemetry:** none stated (`README.md:529`). The hard-coded addresses in the Python code are model providers, Hugging Face and GitHub, plus one domain-list link. I did not capture traffic.
- **Local logs:** `runs/*.jsonl` keeps your requests and the model's output. Typed text is masked.
- **Mac permissions:** Screen Recording, Accessibility and Microphone. The Mac app is not signed with an Apple Developer ID.
- **Linux Wayland gap:** password-manager windows are **not** hidden from the frames (`clients/README.md:59`, `SECURITY.md`).
- **Turkish gap:** I found no Turkish words in the offline risk list. PR #2217 (Turkish stop words) is open.

## E. On our Linux Wayland machine

**Measured here:** Ubuntu 26.04.1, GNOME 50.1, Wayland, portals ScreenCast v5, RemoteDesktop v2 and GlobalShortcuts v1, PipeWire library present, RTX 5060 Ti 16 GB. `pacat` is missing. Ollama lists one 4.7 GB checker model and three embedding models; I saw no vision model.

**Main repo: it would probably start, but as a much smaller product.**
- **No voice.** "The Linux client sends no voice" (`clients/README.md:91`). It is a terminal command with typed requests and no window.
- **No real mouse or keyboard.** Drive mode is refused (`clients/core/src/runner.rs:80`). It can only press, focus or fill elements in one named app (`clients/linux/src/input.rs:81`).
- **Reports from setups like ours:**
  - #820 (GNOME 50.1, Ubuntu 26.04): background mode never started. It is fixed on main but **not in the v0.3.0 release**, and the maintainer says they have not tried it on real GNOME.
  - #2867 (Ubuntu 26.04, v0.3.0): with a workaround it started, then stopped at the first pointer or key command.
- **Reported on X11:** typing into Chrome pages fails (#2112), and GTK4 apps give an empty element list (#2418).
- **Screen capture** on GNOME Wayland is confirmed by two users on v0.3.0 (#848, #1185).
- **MCP on Linux** lists its tools, but observing fails with a missing Mac module unless a client is attached, and the client exits after each task (#848). The fixes are unmerged (#1685, #2359).

**What a port would take** (my reading):
- a voice path in the Linux client
- a consent flow, so Drive can be switched on
- a client that stays attached for MCP
- a GNOME overlay

The Drive code for the RemoteDesktop portal already exists but is locked. Our `operator` already moves the mouse and types on this desktop, so it could serve as the hands behind the same protocol.

**`colonelpanic8/freefall`: technically the closest fit.**
- It ships a `.deb`, supports GNOME Wayland through portals, has a GNOME extension for versions 45–51, and does voice, real mouse and keyboard.
- **Needs:** a ChatGPT account with Skydive access, plus `pacat` for sound. It accepts no other model.
- **Fragile:** it uses an undocumented OpenAI endpoint. A server-side version check already broke it with 403 errors (#73).
- **Maturity:** 476 commits, 97 merged PRs, no open issues, v0.18.1 released today. I found no GNOME job in its CI.
- **Not checked:** which plan and region the CEO's ChatGPT account has. The machine clock is CET; inside the EEA, only the Business seats qualify.

**`hawerjamon/freefall`:** nothing to run.

**Two Linux siblings, README only:** `saadkamal/opensky` (7,828 stars, MIT) has a GNOME Wayland setup section. `lymvista/DeskDive` (5,822 stars) states Wayland support and a Claude Code MCP connector.

## F. What we already hold

| Where | What it holds |
|---|---|
| `~/.claude/skills/operator/SKILL.md:25-28` | Our mouse, keyboard and screen driver for GNOME Wayland. About 0.27 s per command, 0.16 s per screenshot. The service is running now. It has no voice and no model of its own. |
| **B35** | `operator` is proven on his screen. Still open: the holding's own agents cannot reach it (board line 103), and it has no hand on the hidden display (`B35.md:43`). Trials waiting: agent-desktop (`:49`) and Midscene.js (`:61`). |
| **B12** | Target 1.0–1.3 s. Measured 20 Aug: hearing 1.87 s plus speaking 0.86 s, so **2.73 s before any thinking** (`B12.md:16`). Tonight the speech container still has no graphics card attached. Talking over Hamza is listed only as something to look into. |
| **B03** | Machine blocks are done. It waits on the CEO's five-minute ear test. |
| **B25** | Kelam (dictation), stages 1–2 of 6 built. To be measured beside Handy and OpenWhispr (`B25.md:38`), with Wispr Flow as the paid twin (`:52`). |
| **B30** | camofox, the hidden browser that acts in walled pages, is installed (`B30.md:34`). agent-browser is noted at `:68`. |
| **B89** | Virtual Android phones; one measured at about 1 GB of memory. No plan yet. |
| **B42** | The tool watch is planned, not built. Two-weekly version checks are his word (`B42.md:34`). |
| `library/STACK.md` | The voice line's tools are left to B12 (`:44`). A second agent framework is excluded (`:8`, `:61`). |

**Earlier trials**
- My name search found no earlier record of Skydive, Freefall or the siblings in `work/jobs`, `watch-links`, the board or `ceo`.
- UI-TARS Desktop was read on 18 Nov and found archived (`2026-11-18-recheck/rows/k3-h.md:132`).
- I found no measured trial of a voice-driven screen agent. My search for timing numbers was blocked by the cost hook, so I searched by tool name instead; a trial under another name could be missed.
- I left out the old system's voice notes in the `yedek/memory` backup because of the built-from-zero rule.

## G. Open questions and a first small trial

**Open questions**
1. Is the use his own (he speaks, the desktop acts), or hands for the holding's agents? The first touches B12 and B25, the second B35.
2. Which ChatGPT plan and region does he have? That decides whether the real Skydive is reachable at all.
3. Does main at `9c4912d` start background mode on GNOME 50.1? The maintainer is asking for exactly this test.

**What a trial would have to measure**
- The same five tasks with Freefall (built from main), `operator`, and one Linux sibling: success, seconds, steps and cost.
- At least one Chrome form and one GTK4 app, since those are the reported failures.
- Time from the end of a **Turkish** sentence to the first action, speech-to-text included. No published number covers this.
- Whether it stops on command, and whether it asks before a send or delete when spoken to in Turkish.
- What is in the frames when a password window is open.
- A test account and a non-private screen, because full frames go to the model provider.

**Not read or not verified**
- Star timeline (404, see C).
- The Skydive system card: opened, only its contents list read.
- The code of `opensky`, `DeskDive`, `StarDive` and `nanodive`.
- The third-party title that quotes 736 ms. The same figure does appear in `sleep2agi/Awesome-SkyDive`'s README, as "736ms Decision Model".
- Every runtime behaviour on our machine is **UNVERIFIED**.

**Tools:** `gh`, `git clone` and `fetch.py` worked. The star endpoints failed. No browser or screen was needed.