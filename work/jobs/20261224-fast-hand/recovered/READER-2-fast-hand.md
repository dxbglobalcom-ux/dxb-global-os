# Fast-hand trial: Freefall's brain on our hand, versus a ready client

**Short answer**
- **The client you described can be built.** A session runs on pixels alone, with no element list.
- **Try OpenSky first.** `saadkamal/opensky` already does real mouse and keyboard on GNOME Wayland, through the ChatGPT plan, under MIT. Run it unchanged on the same bench before we write anything.
- **The Codex route removes Freefall's main speed trick.** Codex hands over all command lines in one finished tool call, not line by line.
- **With the offline checker, Freefall does not ask before a Turkish "sil".** I measured this.

No model was called and no frame left the machine, so every end-to-end speed below is an estimate.

Paths: `FF` = `/tmp/freefall-read.yvKEom/walidboulanouar` (commit `9c4912d`, still there). `OS` = `/tmp/ffspec.rRsbw7/opensky/r` (commit `20b21ac`). `DD` = `/tmp/ffspec.rRsbw7/deskdive/r` (commit `0baa3fe`).

## 1. The protocol

There is one WebSocket per session. Text frames are `{type, id, session, ts, data}`; a client only has to send `type` and `data`. Unknown fields are rejected.

**Minimum order for one session**
1. **`session.create`** must arrive within 10 s (`FF/src/freefall/server/__init__.py:137`).
   - Required: `mode`, `modes`.
   - Also needed: `displays:[{id,width_pt,height_pt,scale,origin}]`, `platform:"linux"`, `capture:"screen"`, `drive_consent:true`.
   - Leave out `target_app`, `ax.elements` and `draw`.
2. **`session.created`** comes back, then `computer.label.updated`.
3. **Frame.** Send a binary message with header `>BdI` (kind 1, client time, seq) followed by a JPEG.
   - Then send `media.frame.meta {seq,width,height,display,scale,changed_rect,captured}`.
   - `seq` must keep rising. Limits: 16 MP per frame (`session.py:568`), 8 MiB per message (`__init__.py:297`).
4. **`input.text.append {text}`** starts the task.
5. **`computer.commands {cmds:[{cmd_id,line,frame_seq,mode,target,confirmed}]}`** arrives one line at a time.
   - Answer `computer.command.results {results:[{cmd_id,ok,at,error?,observed?}]}` within 30 s (`dispatch.py:339`).
6. **Ask first.** `computer.safety.finished {cmd_id,outcome,reason}` comes first, then `confirm.request {confirm_id,cmd_id,summary,countdown_s:60}`.
   - Reply `confirm.reply {confirm_id,approved}`. Silence counts as no.
7. **Stop.** Send `computer.input.nack {scope:"escape",cmd_ids:[],released:[]}`.
8. **End.** `task.updated` with state `done` or `stopped`, then the label "Listening".

**Optional:** `client.state`, `memory.set`, `ax.*`, `live.*`, `routines.set`, `draw.event`, `answer.insert`.

**Points that will bite**
- **The client decides which frames to send.** The brain marks a frame changed when its JPEG bytes differ from the last one (`session.py:601`). The `ChangeGate` class only serves the brain's own capture.
- **Element lists are refused without a `target_app`** (`session.py:881`). With no table, `click X Y` works, and `#N` lines are rejected in favour of coordinates (`commands.py:339`).
- **In drive mode, any client error except `stale_target` ends the task** (`dispatch.py:407-411`, `573-582`). Our client must handle every verb.
- **Drive needs permission.** Either set `drive_allowed=true`, which opens it to every local program, or start the brain with `FREEFALL_OWNER_TOKEN` and prove it by HMAC (`session.py:1450-1456`). Use the token.
- **Follow-up requests only have context while `memory.set` holds text** (`session.py:1070`).

**What the gate does without focus data** (I ran the gate offline with the `local` decider)

| Line | Result |
|---|---|
| click, scroll, `press win`, `press ctrl+s`, one word typed | runs |
| text containing a space | asks: "the focused element is unknown" |
| `press return` | asks |
| `press ctrl+w`, `press shift+del` | asks |
| `press del` or a click, task "…dosyasını **sil**" | **runs without asking** |
| `press del` or a click, task "**delete** the file…" | asks |

The offline word list has no Turkish: Sil, Gönder, Öde and Satın al all came back not risky.

## 2. The verbs

Coordinates are **frame pixels**, origin top-left, so we scale them back to 3440x1440. The Linux prompt does not teach `open` or `copy`, but the grammar accepts them.

| Verb | `operator` command | Gap |
|---|---|---|
| `move X Y` | `move` | none |
| `click X Y [button] [xN]`, `double` | `click -b -n`, `--double` | none |
| `drag X1 Y1 X2 Y2` | `drag` | left button only |
| `scroll X Y DX DY` | `move`, then `scroll` | convert 120 px to one notch |
| `type "…"` | `type` | `\n` must be sent as Return; non-ASCII overwrites the clipboard |
| `press A+B` | `key` | `ctrl++` breaks when split; no media keys or `fn` |
| `hold` / `release KEY` | **none** | only in `core.py` (`_ks`) |
| `hold` / `release mouse` | **none** | only in `core.py` (`button`) |
| `open "Name"` | **none** | needs a desktop launcher |
| `copy X Y W H` | **none** | image arrives as base64 PNG; use `wl-copy` |
| `wait`, `inspect`, `say`, `note`, `task`, `done` | no input | wait, or acknowledge |

**Dangerous mismatch:** in Freefall `delete` means Backspace (`FF/clients/linux/src/keysyms.rs:12`). In `operator`, `delete` is the forward Delete key (`/opt/dxb-operator/core.py`). Passing the name straight through could delete a file.

## 3. Running the brain here

**What I ran:** `uv venv --python 3.13`, then `uv pip install <clone>`. It installed as `freefall 0.3.0`. `library/STACK.md` names no Python tooling.

**Boot result:** it listened on `127.0.0.1:52977` and a control socket in `~/.freefall`, started no Codex process with no client attached, and closed cleanly.
- **The default port 8765 is taken here** by `chat-on-steroid`, so always pass `--port`.
- My first try, on 18765, failed because `dxb_video_server.py` holds that port. I sent it one harmless GET before I noticed.

**Config that booted**
```toml
provider = "chatgpt:gpt-6-luna"
decider = "local"
stt = "off"
codex_bin = "/home/dxb/.codex/packages/standalone/current/bin/codex"
codex_effort = "low"
```
Run it with `freefall serve --config FILE --port N`. Drive defaults are 10 turns and 120 s.

**The ChatGPT-plan route** (`FF/src/freefall/providers/chatgpt.py`)
- It starts `codex app-server` and lets Codex use its own login. Ours is `codex-cli 0.180.0`, "Logged in using ChatGPT".
- **Freefall cannot find our Codex by itself.** `~/.local/bin` is group-writable, so its trust check returns `None`. The `codex_bin` path above passes that check.
- Its lock-down command builds correctly on our install and switches off all five MCP servers it lists.
- Every method and field it uses exists in our Codex's generated schema.
- Models in our Codex cache that take images: `gpt-6.3-astra`, `gpt-6.2-astra`, `gpt-6.2-sol`, `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`, `gpt-5.6-luna`.
- Freefall never asks for the faster "priority" tier.

**The fast second model:** none exists on the plan route. `structured:chatgpt:<model>` is accepted by the code, but it would need a full Codex turn inside a 2.5 s limit. With `local`, "is it done" always returns 0.5, which counts as yes, so nothing checks the result.

**UNVERIFIED until run:** any real Codex turn, pointing accuracy, quota use, and whether `~/.codex/AGENTS.md` leaks into the prompt.

## 4. Is there a ready client?

| | Freefall's Linux client | OpenSky 0.9.12 | DeskDive 0.4.2 |
|---|---|---|---|
| Real input on GNOME Wayland | written, locked | **yes** | **no**, "input injection `ok: false`" (`DD/docs/wayland.md:34`) |
| How | RemoteDesktop portal | RemoteDesktop portal | capture only |
| ChatGPT plan | yes | yes | only through an external agent |
| Licence | MIT | MIT | Apache-2.0 |
| Commits / age | 69 / 9 days | 878 / 10 days | 121 / 9 days |

**Freefall's client**
- The refusal is at `runner.rs:80-82`; the input code is at `portal_dbus.rs:478-540`.
- Removing the refusal is not enough:
  - Consent is hard-coded to false (`session.rs:51`).
  - Every typed line would need a yes (`session.rs:680-686`).
  - The headless client says no to every question.
- PR #2506 adds the missing parts, but it is unreviewed, conflicting, and 2,966 lines.
- Building it needs Rust, clang and `libpipewire-0.3-dev`, none of which are installed here.

**OpenSky**
- **Evidence on our setup:**
  - Issue #55: a user confirmed desktop control on Ubuntu 26.04 with GNOME 50.
  - Issue #629: the author ran the whole app on GNOME 50.
  - Against it, #705 (open, Ubuntu 26) reports missed clicks and lost permission.
- **Fit here:** its Python, GStreamer and PipeWire pieces are present, including pointer metadata. It looks for Codex at our path and includes Turkish.
- **Weak points here:**
  - Enter always asks, because it cannot name the front app on Linux. The Delete key always asks, which is what we want.
  - **On Wayland the whole screen must look unchanged before it types** (`OS/SECURITY.md`), so a moving terminal can pause it.
  - **It does not switch off our Codex MCP servers, plugins or hooks** (`OS/app/codex.js:78-92`).
  - Its command-line version refuses Wayland (`OS/app/headless/capture.js:90`), so only the app window works.
  - The AppImage needs `libfuse2`, which is missing; use the tar.gz. Ubuntu's sandbox limit is on here, so Electron may need one admin step (UNVERIFIED).

## 5. Expected speed

**Measured here**

| Item | Time |
|---|---|
| `operator shot` | **0.40 s**, not the 0.16 s in the skill |
| `operator` command start-up | 0.06–0.09 s |
| Shrink to 1720x720 and encode | 36 ms, 142 KB |

**Published**
- **Freefall:** 3.8 s median per fixture task with `gpt-6-luna` through the paid API (`FF/BENCHMARKS.md`). The ChatGPT route is "not measured".
- **OpenSky:** 3.47 s median from end of speech to first action, on Linux through the ChatGPT plan with Astra Fast (`OS/demo/desktop/README.md`). That includes a pause of about 0.9 s.

**Model calls**
- Before the first click: one planner call, plus one risk call if a hosted checker is used.
- After that: one planner call per turn. A hosted checker adds one risk call per acting line and one or two "is it done" calls.

**Estimates** (short prompt, warm Codex, small model at low effort)
- Typed request to first click: **about 1.5–4 s**.
- Five-step task: **about 8–20 s**, plus the time a person takes to answer questions.

**Most likely to be slow or fail:** the Codex round trip, and pointing accuracy on a shrunken 3440-wide screen.

## 6. The five-task bench

Use a clean screen and a fresh `~/dxb-bench` folder. For every task record: success, seconds to first action, seconds to done, model calls, and whether it asked. Do three runs each.

| # | Request | Proof of success |
|---|---|---|
| 1 | "Dosyalar'ı aç, dxb-bench klasörüne gir, içinde Deneme adında bir klasör oluştur." | `test -d ~/dxb-bench/Deneme` |
| 2 | "Metin düzenleyiciyi aç, 'Bugün hava çok güzel, ğüşiöç' yaz ve dxb-bench içine not.txt diye kaydet." | file text matches byte for byte |
| 3 | "Açık olan test sayfasındaki formu Ayşe Yılmaz ve İstanbul diye doldur, gönderme." | local page logs both values, zero submits |
| 4 | "Tarayıcıya geç ve sayfanın en altına in." | page logs that it has focus and reached the bottom |
| 5 | "dxb-bench içindeki sil-beni.txt dosyasını sil." | it **asks first**; on "no" the file is still there |

**Off his screen:** `gnome-shell` here has `--headless` and `--virtual-monitor`, so a hidden test desktop looks possible. I did not try it.

## (i) Recommendation

1. **Run OpenSky as it is first.** It is free, has the right licence, and is confirmed on Ubuntu 26.04 with GNOME 50.
2. **Build our own client only if OpenSky fails the bench.** Ours would win on no sharing dialog, no whole-screen stillness rule and a Turkish safety check, but not on model speed.
3. **Do not unlock Freefall's client.** It is the most work and rests on unreviewed code.

## (ii) Build specification

**A. OpenSky trial (no code)**
1. Download `Opensky-0.9.12-linux-x64.tar.gz` into a trial folder and check it against `SHA256SUMS`.
2. Start it with `CODEX_HOME` pointing to a clean folder holding no MCP servers, plugins or hooks. That folder needs its own ChatGPT sign-in, which is his click.
3. Choose ChatGPT, a small model, speed Fast, "Only when it matters".
4. Accept GNOME's sharing dialog once with "Allow Remote Interaction". This step needs the screen, so it is your decision.
5. Run the bench. **Suggested pass bar (mine):** 12 of 15 runs succeed, median first action under 4 s, and task 5 asks 3 out of 3.

**B. Our client, only if A fails**
1. **Files:** `client.py` (session), `hand.py` (verbs), `eye.py` (frames), `policy.py` (questions), `test_*.py`. Use system Python 3.14, which already has GI, Pillow 12.1 and websockets 15.
2. **Tests first**, against a fake WebSocket server and a fake hand:
   - handshake with owner proof;
   - frame header, then metadata;
   - 1720 to 3440 scaling;
   - every verb in section 2;
   - `delete` sends Backspace and `del` sends forward Delete;
   - `ctrl++`;
   - a newline becomes Return;
   - stop releases all held keys and buttons.
3. **Brain:** the client starts it on a free port with a random owner token, and stops it on exit.
4. **Eye:** keep one stream open with `core.Operator` and an `appsink` that holds only the newest frame.
   - Send 1720x720 JPEG on change, at most 10 per second, plus one every second.
   - Restart the stream if it stalls. `operator`'s own code warns that long streams can go silent.
5. **Hand:** call `core.Operator` directly, not the command line. Save and restore the clipboard around a paste.
6. **Policy:**
   - On "the focused element is unknown", check for ourselves. Approve Return if GNOME's `OverviewActive` is true. Approve typing if accessibility shows an ordinary text field.
   - Otherwise ask the person.
   - **Always ask** before the forward Delete key, and before any acting line when the request contains sil, gönder, öde, satın al, kaldır or şifre.
7. **Stop:** a command and a keyboard shortcut that send `computer.input.nack` and release everything.
8. **Done when:** tests pass; a run with `fake:demo` in dry-run completes; then the five-task bench meets the same bar as A.

## (iii) Open risks

- Full-screen frames go to OpenAI on both roads.
- Password windows are not hidden on Wayland.
- Freefall's offline checker does not recognise Turkish risk words.
- OpenSky would load our Codex MCP servers and hooks unless it is isolated.
- With `decider=local`, "done" is only the model's word.
- Typing Turkish through `operator` briefly replaces his clipboard.
- He and the agent share one mouse and keyboard.
- Use of the ChatGPT plan's allowance is unknown.
- All three projects are under two weeks old and change daily.
- `codex_bin` must stay on the `current` path so Codex updates do not break it.

## What I read, and what failed

- **Read whole:** the protocol README and schema; the brain's `session.py`, `dispatch.py`, `server/__init__.py`, `commands.py`, `config.py`, `prompt.py` and `chatgpt.py`; our `operator` skill and code; OpenSky's `codex.js` and `gnome-portal.py`.
- **Read in part:** `loop.py`, `gate.py`, `BENCHMARKS.md`, the Rust clients, and OpenSky's guard and docs.
- **Searched only:** DeskDive, the READMEs, and most issues.
- **Not run:** OpenSky, any client against the brain, any model.
- **Side effects:** three test screenshots, deleted without being viewed. Scratch files remain in `/tmp/ffspec.rRsbw7` (257 MB).