# The fast hand: contract

2026-12-24. Written by the master of the piece, before any code. Tests are written from this file alone.
Brought in line with what was built the same night; places that changed then carry *(built)*. Places that changed after the one
blind audit carry *(audit)*; their cases stand in the table "Cases after the audit" at the end of part 2. Places that changed
after the first runs on the real desktop carry *(trial)*; their cases stand in "Cases after the trial". Places of the finishing
pass (a file saved and opened from a plain sentence) carry *(finishing)*; their cases stand in "Cases after the finishing pass".
Places of its second part carry *(finishing 2)*; their cases stand in "Cases after finishing pass 2".
Places that changed after the second blind audit carry *(audit 2)*; their cases stand in "Cases after the second audit". Its rule: where the
tool cannot know, it asks or stops; it never guesses in the direction of doing.
Places that changed when the user's own box could start a run carry *(direct)*. The rules themselves stand in `DIRECT.md`, whose numbers they name, and its
cases ZA1 to ZA31; here stands only what they change. They hold when `FastHand` is given `keyboard`, that is in every run of the command line but a dry one.

A small client joins two things. The **brain** is a separate local program (Freefall, commit `9c4912d`, unchanged)
that looks at screen pictures and answers with short command lines. The **hand** is real mouse and keyboard input on
this GNOME Wayland machine, one 3440x1440 screen. The client sends pictures, carries out the lines, refuses a line
when the screen is no longer the one the line was planned on, and asks its caller before anything risky.
The caller is another program or session, not a person at the keyboard. *(direct)* Or the user himself, by his own box (`--direct`).

"Must" is a tested promise. Paragraphs marked *Note* explain and are not tested.

- Code: `tools/fast-hand/` (system Python 3.14; Pillow, `websockets` 15 and `gi` are there; nothing is installed).
- Tests: `tools/fast-hand/tests/test_*.py`, run with
  `python3 -m unittest discover -s tools/fast-hand/tests -v` from the repository root.
  Each test file puts `tools/fast-hand` on `sys.path` and imports the modules below by their plain names.
- Importing any module must have no side effect: no window, no D-Bus session, no process, no file.
- A test never uses the network beyond `127.0.0.1`, never opens the real screen and never makes a real `core.Operator`.

## What the tool promises in daily use, and what it does not *(audit 2)*

*Note.* Nothing here goes beyond what was measured (`trial/*-measured.md`). Where the tool cannot know, it asks or stops; it never guesses in the direction of doing.

**What it was measured with.** GNOME 50.1 in English, one screen, these programs and actions, from one plain sentence each: the text editor (write a note, save it under a name in a folder, change an open note and save it, open a file), Files (make a folder, put a
file in the trash by the menu or the Delete key), Chrome (click a button on a page, fill in a form without sending it, go to the end of a page, save a page). 5 to 40 s each. Any other program or action: not measured, nothing is promised but the questions and stops below.

**What it asks before doing, whatever flags the run has:**

- the Delete key; a click on, or a key that presses, something whose name says delete, send, pay, publish, overwrite, discard and their like, in Turkish, English and German;
- a key or click that can press a destroying button of a window that asks ("Replace?", "Save changes?"), and any such key when that window could not be read;
- a save over a file that this run did not write itself, or that somebody has changed since; a save in a program whose document it cannot tell;
- a click at a place whose reading failed.

A yes counts for exactly what stood there when the question was asked. When it has changed, it is asked again. Silence is a no.

**Where it stops or refuses.** A line is not carried out when another window is in front than the one it was planned on, when nobody can tell which window is in front, or when the picture has changed; six refusals in a row end the run. A run says `done` for a save only when the file is on the disk
where it was asked. A part that hangs ends the run: after 5 s (accessibility), 10 s (the eye), 10 s more than a step needs, 20 s for the closing. What it had begun is then half done, and its log says so.

**What it does not promise:**

- **A dialog drawn by a web page inside the browser** is no window the desktop can tell about ("Discard changes?" on a page). With `--approve return` a Return there is **not** asked; without the flag every Return is. *(direct)* It is always asked: the flag spares a question only where the tool can show what the key does (DIRECT 3.3). A click there is judged by the words read from the picture alone. The same holds for programs that show accessibility nothing of
  their inside (measured: Chrome, VS Code).
- **What a program saves by itself** (autosave) is not seen, nor a save by a button without a readable name, or by alt and a letter.
- **A program that never says its window is active** is not known as the front: every Return, space and alt with a letter is asked there. One that says so for ever (the browser on his desktop does) and is as large as the window in front makes the front unclear, and nothing is done.
- **The model sees the whole screen** of the workspace it works on while a run goes on: everything open there goes to the model's provider, whatever the task is. It does not see other workspaces or minimised windows.
- **A note of his that stands open** is left alone because the model is told so, not because the tool prevents it: writing into it is not asked; saving it over its file is. *(direct)* Now the tool prevents it: a line writes only where this run has put the keyboard (DIRECT 3.1).
- **When a run freezes with a key down** the desktop repeats that key until the guard ends the run: 25 to 26 letters measured.
- **His own hand at the same time.** The tool notices another window or picture, not every key he presses: while it works, the mouse and the keyboard are its own. *(direct)* What he touches between two lines costs the run its place, and in a direct run it waits or gives up (DIRECT 3.6); in the middle of a text it is still not noticed.
- **Who answers.** Any program of his Linux account can answer a question; the account is the boundary. *(direct)* A direct run takes an answer only with the key its box was given (DIRECT 3.7).
- **That a deletion worked** is not proved: the tool sees the screen change and says so. The brain's word at the end of a run without a file (`saved` empty) is the brain's word.
- **How long it takes**, and that a sentence is understood at the first try.

## 0. The parts a test may touch

| Module | Public names |
|---|---|
| `lines` | `parse(line) -> Step`, `Step`, `BadLine` |
| *(finishing 2)* `document` | `Document(file)`, `shown_in(program, title) -> Document or None`: which file a save would write over (7.2) |
| *(finishing 2)* `story` | inner part: what the run has done, as the brain is told it with a new task (7.2a) |
| *(finishing 2)* `legible` | `is_a_name(written)`: words, or a drawing's lines (7.2) |
| *(finishing 2)* `front` | `Claim`, *(audit 2)* `Place(id, size)`, `Front().of(claims, silent, stack) -> Claim or None`: which one window is in front (7.1) |
| `hand` | `Hand(op, clipboard, screen, sleep=time.sleep)` |
| `eye` | `Look`, `encode(look, scale) -> (jpeg, width, height)`, `PictureEye(path)` |
| `scene` | `SceneGuard()` |
| `asking` | `risk_word(text, misread=False)`, `question_for(...)`, `Question`, `Named`, *(audit)* `Found` |
| `names` | `Reader(home, languages=("tur", "deu", "eng"), run=subprocess.run)`, *(built)* `written_at(reader, picture, x, y)`, *(audit 2)* `named_at(reader, picture, x, y, name=None) -> Named`, `Unread` |
| `client` | `FastHand(...)`, `Settings`, `Result` |
| `brain` | `owner_proof(token, role, nonce)`, `ensure(home, model)`, `down(home)` |
| `runlog` | `RunLog(path)`, `summary(path)` |
| *(audit)* `permit`, `places`, `locks`, `clipboard` | inner parts too: the hand's leave to go on, the places a line acts at, one-at-a-time locks, the real clipboard and its keeper (imported only by `desktop`) |
| *(trial)* `guard`, `sign`, `processes` | `guard`: `start(log) -> Sign`, `at_work(home, log)`, `running(home)`; `sign`: `Sign(page=None)`; the program that watches a run, the page they share, and which process a pid means (section 10.1) |
| *(audit 2)* `asker`, `way`, `frontwindow`, `tree` | inner parts: the one thread that asks accessibility, and how long one waits for it; a run's way through a file window (8.6); what the window in front shows, and walking accessibility's trees (both imported only by the real desktop) |
| *(built)* `run`, `wire`, `work`, `questions`, `watch`, `control`, `desktop` | inner parts of the client: what a whole run shares (settings, clock, open question, end), the messages to and from the brain, one line's path to its result with the hand, asking the caller and waiting, the looks and frames of a run, the control socket, the real desktop. A test reaches all but the last through `client`; `desktop` is imported only when a real run starts |
| *(finishing)* `ways`, `filewindow`, `saved` | `ways.told(path=…, home=…) -> str`, what the brain is told about this desktop (4.1); `filewindow.FileWindow`, `path_in(text)`, the way through a save or open window (8.6); `saved.paths_in(text)`, `saved.written(path, since)`, whether a file was written (4.2), *(audit 2)* `saved.state(path)`, `saved.Files`, what this run wrote itself (7.2) |
| *(direct)* `seat`, `ink`, `target` | pure: where the run has put the keyboard; what new writing looks like and whether a value stands there; what a key or click does at its place |
| *(direct)* `desk`, `typist`, `pagewords`, `hands`, `veil`, `about` | inner parts: what the run keeps of the keyboard, going from field to field on evidence, what the page speaks of, the user's own hand, our own windows taken out of a look, `question.about` |
| *(direct)* `leave`, `handling`, `alongside`, `overview`, `steps`, `grid` | parts of `work` and `scene` in files of their own: may a step be done now; what the hand is given and what came of it; the user's hands and our windows meanwhile; the way through the overview; what a step is; a picture as a grid of cells |
| *(direct)* `writing`, `values`, `doing`, `moving`, `quiet` | after the audit, out of `typist`, `scene` and `work`: one text's way into its field; what the run has written and whether it stands there; what a step of the hand's own is known to change; what moves by itself; the lines that touch nothing |
| *(direct)* `keyboard`, `ownwindows`, `choice` | what the real desktop tells of the keyboard and where the box's windows stand (imported only by it); which brain, and what the plan offers |
| `fasthand.py` | the command line (section 10) |

Signatures and fields are given where each part is described. All data classes accept keyword arguments and compare
by value.

### 0.1 `client.FastHand`

```python
FastHand(*, url, token, eye, hand, namer, log, settings=Settings(), dry_run=False, approve=frozenset(), scale=0.5,
         out=None, search=None, called=None)
```

- `url`: `ws://127.0.0.1:<port>/v1/session`. `token`: the owner token (a string of at least 32 characters).
- `eye`: an object with `screen` (a `(width, height)` tuple in screen pixels), `look() -> Look` (the newest picture,
  returns at once), `restart()` and `close()`.
- `hand`: a `hand.Hand`, or `None` in a dry run.
- `namer`: a callable `(x, y) -> asking.Named`, `x, y` in **screen** pixels.
- `log`: a `runlog.RunLog`. `approve`: a set that may hold `"return"`, `"unnamed"`, both or nothing.
- *(audit)* `search`: a callable that gives `asking.Found`, what a Return in the overview would start now, or `None` when this desktop cannot
  tell; no `search` at all means the same as `None`. `called`: `time.monotonic()` of the program's start, for the log.
- `out`: a callable that takes one `dict` for each `question`, `say` and `end` event (section 9), or `None`.
- *(direct)* `keyboard`, `read`, `brain`, `direct`: as DIRECT 0; each `None` by default, and then everything is as written here. `Result` has a `code`; two more
  outcomes, both exit 2: `left` (sending is left to him), `yielded` (he took over). `Look` also has `windows`, `holder`, `program`, `covered`; `front.Place` its corner `at` and `title`.
- `run(request) -> Result` blocks until the run ends. `Result(outcome, exit_code, message)`. One `FastHand` does one run.
- `answer(approved, number=None, run=None) -> bool`, `stop() -> bool` and the property `question -> Question | None` may be
  used from another thread while `run` blocks. *(built)* So may `status() -> {"run", "question"}`, the first two parts
  of the `status` command (section 10).

`Settings` (seconds unless said otherwise; a test shortens them freely):

| Field | Default | Meaning |
|---|---|---|
| `ask_timeout_s` | 120 | how long a question waits before silence counts as no |
| `patience_s` | 20 | how long the brain is kept waiting for an answer before its task is parked, *(audit)* counted from the line's arrival (section 7.4) |
| `answer_within_s` *(audit)* | 30 | the brain gives a line up after this long |
| `heartbeat_s` | 1.0 | a frame goes out at least this often |
| `min_gap_s` | 0.1 | two frames are at least this far apart; also the time between two looks |
| `settle_min_s` | 0.3 | shortest wait after a carried step before the next acting line is judged |
| `settle_max_s` | 1.5 | longest wait for the picture to stand still |
| `look_age_s` | 2.0 | a look older than this is not trusted *(audit: neither its picture nor what it says of the windows)* |
| `stale_limit` | 6 (count) | refusals in a row, with no step carried between them, before the run gives up |
| `silence_s` | 100 | no message at all from the brain for this long, while no question is open, ends the run |

### 0.2 The fakes a test builds

**Fake brain.** A `websockets` server on `127.0.0.1`, any free port, path `/v1/session`, that behaves like the real
one:
1. It reads `session.create`, checks the owner proof (section 2), answers `session.created` and then
   `computer.label.updated {"label":"Listening"}`. On a wrong or missing proof it closes with code 1008.
2. It keeps every frame it receives, by `seq`, with its metadata, and every other message in arrival order.
3. On `input.text.append` it sends `task.updated` with `state:"active"` and a new `task_id`, then plays its script: a
   list of **batches**, each a list of lines. For one batch it takes the newest frame's `seq` as `frame_seq` for all
   its lines, and sends **one line per `computer.commands` message**, waiting for that line's result before the next.
4. On a result with `ok:true` it goes on. On `error` equal to `"stale_target"` it drops the rest of the batch, waits
   up to 5 s for a frame whose `seq` is higher than `frame_seq`, and goes on with its **next** batch. On any other
   error it sends `error {"code":"stopped","message":...}` and `task.updated` with `state:"stopped"`.
5. When the script is finished it sends `task.updated` with `state:"done"`.
6. On `computer.input.nack` it drops everything pending, sends `computer.label.updated {"label":"Paused"}` and
   `task.updated` with `state:"stopped"`. A later `input.text.append` starts the next script the test gave it.
7. A script may ask first for a line: `computer.safety.finished {cmd_id, outcome:"confirm", reason}`, then
   `confirm.request`, then it waits for `confirm.reply` before it sends that line (or ends the task on a no).

**Fake operator** (`op` of `hand.Hand`). Records every call in order. The hand uses these four methods of the real
`core.Operator` and no other *(audit: and `stop`)*:

| Call | Meaning |
|---|---|
| `move(x, y)` | pointer to a screen pixel |
| `button(name, pressed)` | `name` is `"left"`, `"right"` or `"middle"`; `pressed` is `True` or `False` |
| `scroll(direction, amount)` | `"up"`, `"down"`, `"left"`, `"right"`; whole notches |
| `_ks(keysym, pressed)` | one key by its X keysym, down or up |
| `stop()` *(audit)* | the session is closed; called only when something would not come up (8.4) |

**Fake clipboard** (`clipboard` of `hand.Hand`): `save() -> object`, `put_text(text)`, `put_png(data: bytes)`,
`restore(saved)`. Records its calls into the same list as the fake operator, so that the order can be checked.

**Fake eye**: `screen=(3440, 1440)`; `look()` returns the `Look` the test has set, with `t=time.monotonic()` unless
the test wants an old one. A test changes the scene by setting another `Look`, for example from inside a fake
operator call.

**Fake namer**: returns `Named(name=..., written=...)`; by default `Named(name="Dosyalar", written=None)`, a harmless
name.

# Part 1. The wire

## 1. Envelope and order

One WebSocket for one `FastHand.run`. Text messages are JSON objects. The client sends `{"type": <str>, "data":
<object>}`. The brain sends `{"type","id","session","ts","data"}`; the client reads `type` and `data` and ignores the
rest. The brain rejects unknown fields in `data`, so the client must send exactly the fields listed here.

Order: `session.create` → wait for `session.created` → first frame (binary, then its metadata) →
`input.text.append` → frames go on while lines are answered → end → the socket is closed by the client.

## 2. `session.create`

It must be the first message and go out within 10 s of connecting.

```json
{"type":"session.create","data":{
  "client":"dxb-fast-hand/1", "mode":"drive", "modes":["dry-run","drive"],
  "displays":[{"id":1,"width_pt":3440,"height_pt":1440,"scale":1,"origin":[0,0]}],
  "input_backend":"operator", "capabilities":[], "drive_consent":true, "capture":"screen",
  "platform":"linux", "app_notes":false, "owner_nonce":"<nonce>", "owner_proof":"<proof>"}}
```

- `mode` is `"drive"`, or `"dry-run"` when `dry_run=True`. Nothing else in the message depends on it.
- `width_pt`/`height_pt` are `eye.screen`. No `target_app`, no element lists, ever.
- `owner_nonce`: 32 to 128 ASCII letters and digits, new for every session.
- `owner_proof` = `brain.owner_proof(token, "app", nonce)`, and the brain answers with
  `brain.owner_proof(token, "brain", nonce)` in `session.created.data.owner_proof`:
  lower-case hex of HMAC-SHA256, key = the token's UTF-8 bytes, message = the ASCII bytes
  `freefall owner app` + newline + nonce for `"app"`, `freefall owner brain` + newline + nonce for `"brain"`.
  Fixed example: token `0123456789abcdef0123456789abcdef`, nonce `abcdefghijklmnopqrstuvwxyz012345`; a test computes
  the expected value with Python's `hmac` itself.
- *(built)* The session's id is the envelope's `session`; the real brain repeats it as `data.session`, never as `data.id`
  (`src/freefall/server/session.py:399-411, 497-499`).
- The token itself must never be sent, logged or printed.
- When `session.created` carries no `owner_proof` or a wrong one, the client sends **nothing more** (no frame) and the
  run ends with outcome `error`, exit code 3.

## 3. Frames

Binary message: 13 header bytes, `struct.pack(">BdI", 1, ts, seq)`, then a JPEG. Straight after it the text message

```json
{"type":"media.frame.meta","data":{"seq":7,"width":1720,"height":720,"display":1,"scale":0.5,
  "changed_rect":[x,y,w,h],"captured":12.31}}
```

- `seq` starts at 1 and rises by one with every frame of the session.
- `ts`: seconds since the run began on the client's clock (never negative). `captured`: when the picture was taken, on
  the same clock, never later than `ts`; *(audit)* it may lie before the run, because a still screen's picture keeps the time it was taken.
- *(audit)* A frame's bytes and its metadata go out under one lock: no other message stands between them.
- `width`, `height`: the JPEG's own size, `round(screen * scale)`; `scale` is the client's scale. A frame must be at
  most 16,000,000 pixels and the whole message at most 8 MiB.
- `changed_rect`: `[]` when the picture is the same as the last one sent; otherwise the box, in frame pixels, that
  holds every pixel that differs. The first frame carries the whole frame, `[0,0,width,height]`.
- An unchanged picture is sent again with the same JPEG bytes. *(direct)* But for the two frames behind a refused line's result (6.4).
- Cadence: a changed picture goes out as soon as `min_gap_s` has passed since the last frame; an unchanged one after
  `heartbeat_s`. Never two frames closer than `min_gap_s`, except the fresh frame of section 6.4.

## 4. The task

`{"type":"input.text.append","data":{"text":"<request>"}}`, once, after the first frame. The text is the caller's
request unchanged, *(finishing)* followed by an empty line and what `FastHand(ways=…)` was given (4.1; nothing by default). The first `task.updated` with `state:"active"` after it names **our task** (`task_id`). Task
messages with another `task_id` are ignored.

How a run ends by the brain's word, for our task:

| The brain sends | Outcome | Exit |
|---|---|---|
| `task.updated state:"done"`, and a `done "..."` line was received in this task | `done`, message = the text of that line | 0 |
| `task.updated state:"done"`, no `done` line, and a `say` was received | `asked`, message = the last `say` text | 3 |
| `task.updated state:"done"`, neither | `done`, message `""` | 0 |
| `task.updated state:"stopped"` that the client did not cause | `error`, message = the last `error` message, or `"the brain stopped the task"` | 3 |
| the socket closes, or `silence_s` passes | `error` | 3 |
| *(finishing)* its `done` line names a file, or a save window was filled in, and no such file was written, twice (4.2) | `error`, code `not_saved` | 3 |

An `error` message alone does not end the run; it is logged and remembered, and the task message that follows ends
it. An `error` that arrives **before** any active task (for example code `bad_event`) does end it: outcome `error`.
*Note:* `asked` means the model needs its caller ("I cannot find that file"); the caller answers with a new request.

### 4.1 What the brain is told about this desktop *(finishing)*

- **One place:** `tools/fast-hand/ways.txt`, one line for each habit of this desktop; its `#` lines are for us. The next "it did not work as worded" becomes one line here, one case and
  one measured run. `ways.told()` gives the text; `{home}` and `{folders}` (the user's own folders, from `user-dirs.dirs`, under their English names) are filled in; *(audit 2)* each folder stands on a line of its own, in quotes, and one whose name holds anything but letters, digits, blanks, `-`, `_` and `.` is left out: a name on the disk is no instruction. The command line sends it with every task,
  also after a parked question. It holds no risk word (7.3): the brain's own check reads it as part of the task. Rule 5 and the log see the caller's request alone.
- *(direct)* Behind the ways stands one line on the window in front, by its program's name alone (`ways.in_front`, DIRECT 3.1), and the ways say that a form is one
  step and that an address goes into a new tab (DIRECT 2.6). Neither holds one of Freefall's message words; `ways.MESSAGE_WORDS` is its own expression, and the test compares the two.
- **Which road, and why.** Both of the two that were open, each for what it does better. *(a)* The brain is told, in text, what is true of every desktop program: a file window takes the whole path, a program is started with
  `open "Name"`, no `wait` is needed. *(b)* The first of these is not true of GNOME's own file window (Save stays grey), so the tool makes it true: 8.6. Text alone, with GNOME's way spelled out, saved 3 of 3 in 24, 48 and 42 s: five lines and one to three
  refusals at the dialog, and always one more turn, because the folder's opening is a new scene for the last Return. And there is a trap no text covers: a folder typed with a `/` at its end is completed to the only folder inside it.
- A habit that protects him: a document that already holds text is left as it is (ctrl+n, a new one). His editor comes up with his last unsaved note. Told, not enforced: measured 3 of 3.
- *Lost by it:* Freefall answers a few English phrases without a model ("scroll down"); with a text behind them they cost a model turn like any other.
- *Freefall is unchanged* (`9c4912d`).

### 4.2 What a run that was asked to save says at its end *(finishing)*

- **The tool looks at the disk itself; the brain's word is not enough.** It writes "saved" before it has seen the result, and seeing it costs a turn (3 to 5 s) where the disk costs nothing.
- When a `done` line comes, the files it names after the word `saved` (`saved /full/path`, more of them after `; `), or, when it names none, the file the last save window was filled in with (8.6), must
  have been written since the run began: a file is there and its time of change is not older than the run's start. The tool waits up to 2 s for it. Each one found is logged as `saved`. *(audit 2)* `saved` lines are written only once every path of
  the claim is on the disk. "Not saved …" claims nothing. A path in quotes is taken as it stands; one without keeps a dot at its end when a file of that very name is there.
- *(audit 2)* **Saved means saved where it was asked.** Once the hand has filled in a save window, the `done` must name the path that window was last filled in with, or none. Beside it, it may name other paths the hand filled in or files the run wrote (7.2).
  Any other path is `not_saved`, however new the file there is.
- When one is missing, the line is refused as `stale_target` after a fresh frame (reason `not_saved`), so the brain looks again and goes on. The second time in a run it ends: outcome `error`, exit 3, code `not_saved`, the message names the file.
- `end` carries `saved`: the paths found, in order. **What a caller goes by:** `done` with the path in `saved` means the file is on the disk; `done` with an empty `saved` means nothing was seen to be written. In a dry run nothing is looked for.

## 5. Lines and results

```json
{"type":"computer.commands","data":{"cmds":[{"cmd_id":"c_000000000003","line":"click 640 360","seq":17,
  "frame_seq":17,"mode":"drive","target":{"x":640,"y":360,"display":1}}]}}
```

*(built)* `seq` and `frame_seq` are always the same number (`dispatch.py:300-306`); the client reads `frame_seq`. `target`
is there only for lines with coordinates (`dispatch.py:25-36, 307`). *(audit)* When it names another point than the client reads from the line, the
line is `bad_command`: the hand never acts on a point the brain did not mean.
Other fields that may be present and are ignored: `confirmed`, `element`, `ax_only`. A `copy` line also carries
`"image":{"png":"<base64>","width":W,"height":H}`.

- **What the client really receives:** one line per message. The model writes a batch of up to about six lines at
  once, but the brain hands them over one by one and sends the next only after the result of the last. The client
  never sees the rest of a batch in advance. Lines of one batch carry the same `frame_seq`: the frame the model
  looked at when it planned them. If a message ever holds several `cmds`, they are taken in order, one result message
  each; after a refused one the others of that message are answered with the same error and not carried out.
- **Answer within 30 s**, or the brain ends the task. Exactly one result for every `cmd_id`:

```json
{"type":"computer.command.results","data":{"results":[{"cmd_id":"c_000000000003","ok":true,"at":14.02}]}}
{"type":"computer.command.results","data":{"results":[{"cmd_id":"c_000000000004","ok":false,"at":14.9,"error":"stale_target"}]}}
```

  `at` is the client's clock (section 3) when the hand began the step *(built: began, not ended, because the brain
  counts only pictures taken after `at` as the step's effect, `brain/loop.py:2722-2745`)*, or when the line was
  answered without the hand. *(audit)* It is taken in the hand's own thread immediately before the first physical press, after the
  pointer has gone to its place and waited there.
- **`stale_target` is the only refusal that does not end a drive task.** The brain drops the rest of the batch, waits
  up to 5 s for a frame with a higher `seq` than `frame_seq`, and plans again. Every other `error` ends the task.
- The errors the client uses: `stale_target`; `bad_command: <reason>`; `hand_failed: <reason>`.

*Note, sources:* one line per request with a 30 s wait: `src/freefall/server/dispatch.py:339`; non-fatal
`stale_target`: `dispatch.py:568-582`; hints for other refusals only outside drive: `dispatch.py:407-411`; a Codex
tool call split into lines and queued: `src/freefall/providers/chatgpt.py:861-890`.

## 6. The brain's own questions, state and stop

1. `computer.safety.finished {cmd_id, outcome, risk, reason}` tells how the brain judged a line. The client remembers
   `reason` by `cmd_id`. *(built)* `risk` is a number from 0 to 1 or `null` (`safety/gate.py:2259`) and is not read. The
   brain also sends the form `{cmd_id, withdrawn:true}` without a reason, for a line that will not come.
2. `confirm.request {confirm_id, cmd_id, summary, countdown_s}`: the brain wants a yes for the line that has this
   `cmd_id`, **before** it sends that line. The client answers at once `confirm.reply {confirm_id, "approved":true}`
   and records a **debt**: `cmd_id` → the remembered `reason` (or `summary` when there was none). When the line with that
   `cmd_id` arrives, it is not carried out until rule 1 of section 7 is satisfied. A debt is never dropped silently:
   it ends with a yes, a no, or the line never arriving.
   *Note:* the brain waits 60 s for a confirmation and 30 s for a line, and has no hand of its own. Asking at the
   line is safe and lets a question wait its full 120 s.
3. `client.state {"held":[...],"pointer":{"x":X,"y":Y}}` goes out after every carried `hold` or `release` and after a
   release of everything. `held` uses the names of section 8.2 and `mouse_left`, `mouse_right`, `mouse_middle`;
   `pointer` is the last point the hand moved to, in frame pixels, `{"x":0,"y":0}` before any move.
4. **The fresh frame.** Before the client sends an `ok:false, "stale_target"` result it must have sent a frame whose
   picture was looked at after the refusal was decided, with a `seq` higher than the line's `frame_seq`. *(audit)* The picture itself must have been
   **taken** after the refusal; for a still screen the stream is asked for one. From the refusal on no older picture is sent under a new number. When none
   comes within `look_age_s`, the line is answered, and the run ends: outcome `error`, message `the screen gives no new picture`.
   *(direct)* Behind the result go two frames of the newest picture in other bytes, at once and 0.15 s later (DIRECT 2.7).
5. **Stop.** `computer.input.nack {"scope":"escape","cmd_ids":[<the open cmd_id, if any>],"released":[<names
   released>]}`. Sent once for a stop or a no, after everything held has been released. *(audit)* `released` names what really came up (8.4). A stop
   while the brain is still being called or greeted ends the run at once: no frame and no request text goes out after it, and no nack.
6. Messages of any other type (`computer.safety.started`, `clock.report`, `ink.draw`, `computer.label.updated`,
   `live.state`, a type nobody knows) must not disturb the run. A `say` message is logged and given to `out`.
   The brain also sends the line `say "..."` as a command; it is only answered `ok:true`, so nothing is said twice.

## Cases, part 1

Each case: input → the one expected outcome. "Nothing carried" = the fake operator has recorded no call.

| # | Input | Expected |
|---|---|---|
| W1 | connect, `dry_run=False` | the first message is `session.create` with exactly the fields and values of section 2, `mode` `"drive"` |
| W2 | connect, `dry_run=True` | the same, `mode` `"dry-run"` |
| W3 | the fixed token and nonce | `owner_proof(token,"app",nonce)` and `(…,"brain",…)` equal the values the test computes with `hmac`; the two differ |
| W4 | two runs | two different nonces, each 32 to 128 ASCII letters and digits; the token appears in no message |
| W5 | `session.created` without `owner_proof` | no binary message arrives; outcome `error`, exit 3 |
| W6 | `session.created` with a wrong `owner_proof` | as W5 |
| W7 | the first frame | header unpacks as kind 1, `ts` ≥ 0, `seq` 1; the payload opens as a JPEG of 1720x720; it arrives before `input.text.append` |
| W8 | the message after each frame | `media.frame.meta` with the same `seq`, the JPEG's size, `scale` 0.5, `display` 1, `captured` ≤ `ts` |
| W9 | 1 s of run with a picture that changes at every look | `seq` rises by one each time; at most 11 frames in any 1 s |
| W10 | a still picture, `heartbeat_s=0.3`, 1 s | at least 3 frames; from the second on `changed_rect` is `[]` and the JPEG bytes equal the first frame's |
| W11 | the screen picture gains a filled box at screen (200,100)-(400,300) between two frames | the next frame's `changed_rect` `[x,y,w,h]` contains the box (100,50)-(200,150) and is at most 4 px larger on each side |
| W12 | request `"Dosyalar'ı aç"` | exactly one `input.text.append`, `text` equal to the request |
| W13 | batch `click 860 360`, `type "abc"`, both good | two result messages, in order, each with its own `cmd_id`, `ok:true`, no `error`, `at` rising |
| W14 | batch ending with `done "Bitti"`, then `state:"done"` | outcome `done`, exit 0, message `Bitti` |
| W15 | the message `say {"text":"Dosya yok"}`, then the line `say "Dosya yok"`, no `done` line, then `state:"done"` | outcome `asked`, exit 3, message `Dosya yok`; the line is `ok:true`; `out` got one `say` |
| W16 | `error {"code":"error","message":"the Codex CLI is not signed in"}`, then our task `stopped` | outcome `error`, exit 3, message holds `not signed in` |
| W17 | `task.updated state:"done"` for another `task_id` while ours is active | the run goes on |
| W18 | the brain closes the socket in the middle of a batch while `shift` is held | `shift` is released; outcome `error`, exit 3 |
| W19 | `confirm.request` for a line | `confirm.reply` with that `confirm_id` and `approved:true` arrives before the line is sent; nothing carried meanwhile |
| W20 | the unknown message types of 6.6 between two lines | both lines are answered `ok:true` |
| W21 | one message with two `cmds`, the first refused as `stale_target` | two results, both `stale_target`; the second is not carried |
| W22 | a run that sends nothing for `silence_s=0.5` after the text | outcome `error`, exit 3 |
| W23 | `hold shift`, then `release shift` | a `client.state` with `held` `["shift"]`, later one with `held` `[]` |
| W24 | `error {"code":"bad_event",...}` right after the text, no task | outcome `error`, exit 3 |
| W25 | `scale=1.0`, line `click 860 360` | the JPEG is 3440x1440, `scale` 1.0 in its metadata; the operator gets `move(860,360)` |

# Part 2. Hand, eye, scene guard, questions, commands, log

## 7. One line, from arrival to result

For every line, in this order:

1. **Read it** (section 8.1). Not readable → `bad_command: ...`, nothing carried. *(audit)* The same for a line that cannot be done: a point outside its
   frame or not the brain's (section 5), `hold mouse` with no place, a text under a held shortcut key, a text too long for the brain's 30 s (8.3).
2. **Not an acting line** (`wait`, `say`, `note`, `task`, `done`, `inspect`, `copy`, `release`): do it, answer
   `ok:true`. No scene check. A `release` is asked about in the one case of rule 3 below. *(built)* Any of these lines is
   asked about first when there is a debt for it (section 6.2): a debt is never dropped silently.
   Acting lines are `move`, `click`, `double`, `drag`, `scroll`, `type`, `press`, `hold`, `open`.
   *(built)* Lines that arrive while the task is parked (section 7.4) are what is left of a cancelled task and are dropped. *(audit)* So are those that were
   queued before, and those that arrive before the new task has begun: every line belongs to the task that was active when it came.
3. **Scene check** (section 7.1). Changed → `stale_target`, nothing carried.
4. **Questions** (section 7.2). A no → the run ends. A yes → step 3 once more, because time has passed; if the scene
   has changed meanwhile the line is refused as `stale_target` and that yes is used up.
5. **Carry it out** (section 8). It broke → `hand_failed: ...`. *(audit)* The scene is judged again as the very last thing: right before the pointer goes to its
   place (after the namer has read, after a yes), and once more after its wait there, immediately before the first press. The rest of a multiple click, a drag, a
   combination or a scroll is one gesture: between its presses only a stop is looked for. *(direct, also without `keyboard`)* But before the second and third press of a click, and
   before the button of a drag or of a dragged `release` comes up, one look: another window, or news in the window in front, ends the gesture; a drag is cancelled as in 8.4 (DIRECT 2.2).
6. Answer `ok:true`.

In a dry run steps 3 and 5 are left out and step 4 asks nobody: the line is logged with what would have been asked
(section 9, `would_ask`) and answered `ok:true`. `wait` is not waited for in a dry run.

### 7.1 The scene guard

**Rule.** No acting line leaves the hand unless the screen is still the scene the line was planned on, that is the
scene of the frame named by its `frame_seq`.

**A look:** `eye.Look(picture, front, overview, t)`. `picture`: a PIL RGB image of the whole screen in screen pixels.
`front`: a string that identifies the window in front *(finishing 2: one window, below)*, or `None` when unknown. `overview`:
`True`, `False` or `None`, whether GNOME's overview is open. `t`: `time.monotonic()` of when *(audit)* the picture was taken. *(audit)* `front_t`: of when `front`
and `overview` were read (`None`: at `t`). `searching`: whether the overview's search holds the keyboard, `None` when unknown.

*(finishing 2)* **One window is in front** (`front.Front`, pure; `desktop.Windows` asks it at every reading). Programs say for themselves that a window is active, and some never take it back. So of all that say so:

- one that the compositor does not show on this workspace never counts. The shell's accessibility tree lists the windows it shows, their sizes and which stands above which, but not whose they are: a window is matched to a shown one that
  is as large, or up to 100 pixels larger each way (its shadow; 50 measured);
- of several that are shown, the highest one is in front; a dialog or alert of the program in front is not another window: `front` stays. A menu or a popover never says it is active;
- when nobody says so, `front` stays as long as its program does not answer and the very window it was still stands on top; else it is `""`, nobody.

*(audit 2)* **An unclear front is no front.** `front` is `None`, not known, and every acting line is refused as `front` (in the overview only a click), when

- two windows that say they are active fit the same shown window;
- the shell does not tell its windows and their order;
- over the window that says so stands another that is not smaller than it in both directions (a menu is smaller), or any other while some program does not answer;
- the front rests only on a program that does not answer while another window says it is active.

Every reading asks the shell again (0.8 ms); nothing is kept from the reading before but which window was in front, for the third point above. *(audit 2)* **Which one of the compositor's windows it is** (`Look.place`) belongs to the front: each has a name of its own in the shell's tree,
which stays when windows change their order (measured). So another window of the same size in the same place is another front, whatever its program says.
*Note, tried for a direct answer (GNOME Shell 50.1):* `org.gnome.Shell.Introspect` (`GetWindows`, `GetRunningApplications`) and `Eval` are refused; no window of the shell's tree carries a state that tells the focused one; `ScreenCast.RecordWindow` without an id takes the
window with the keyboard, but tells only a stream of pictures and the monitor's size, not which window it is. Mutter offers no other interface that names it.
*Limit:* a browser that never takes its claim back, as large as the window in front, makes the front unclear as long as both fit it: every line is refused, the run ends with `the screen does not hold still`.

The rules that ask about dialogs (7.2) and the way through a file window (8.6) look at the same one window. *Note, measured on the CEO's desktop:* a browser window of 1440 x 1000 said "active" all the time and the compositor showed none of that size.
The three refusals `front` of his run `162135` were real changes, by the windows' own titles: the text editor, its window "Pick Files" (which Files draws, another program, after `press ctrl+o`), the editor again, then a new window of Files. These still refuse.

*(direct)* **What is compared** is the window in front alone, with the window on top at a click's point (`under`) and 600 x 300 around it, in finer squares that see thin letters; what the
hand has written is put into the planned picture (`own`), what moved by itself before is left out of the window's row, and what was asked about is compared strictly (`same`). Which keys need no
standing picture, and how a text goes from field to field on evidence: DIRECT 2.2 to 2.4. A guard that is never told of the hand (`acted`) has the numbers below.

**The standing picture.** Before an acting line is judged, the client waits until two looks taken `min_gap_s` apart
show no changed cell outside the restless ones (below). When a step was carried out since the last scene check it
waits at least `settle_min_s` after that step. It never waits longer than `settle_max_s`; then it judges what is there.
*(audit)* The two looks must show two pictures, taken at different times: one picture read twice proves nothing, and a silent stream is not trusted. A still screen
sends no second picture by itself, so the eye is asked for one (`restart()`; 0.06 s on the hidden desktop). When none comes, the line is refused, `no_picture`.

**`scene.SceneGuard`** is pure (no clock, no screen):

- `observe(look)`: feeds one look, in time order. The client feeds the looks it takes for frames and for judging, about ten
  a second; *(built)* not those a `type` takes before every letter, which would crowd the restless count.
- `planned(seq, look)`: the frame `seq` shows this look. Called when a frame is sent.
- `changed(seq, look, keys) -> str | None`: compares the look the frame `seq` shows with the look now. `keys` is
  `True` for `type`, `press`, `hold` of a key, `open` *(built: `hold mouse` acts at a point, so `False`)*. `None` means the same scene; otherwise the first reason that holds, in
  this order:

| Reason | When |
|---|---|
| `"unknown_frame"` | no look was recorded for `seq` (at least the last 200 frames must be remembered) |
| `"overview"` | `overview` differs between the two looks |
| (stop here with `None`) | `overview` is `True` in both **and** `keys` is `True`: in the overview keys only go to its search. *(audit)* Not when `searching` is `False`: a menu or a dialog has taken the keys, and the rows below count. *(audit 2)* When `searching` is `None` the answer is `"overview"`: nobody knows where the keys go |
| `"front"` | `front` or *(audit 2)* `place` differs, also when one of the two is `None`; *(audit 2)* `front` is `None` now |
| `"size"` | the pictures have different sizes |
| `"restless"` | more than half of all cells are restless |
| `"picture"` | the share of changed cells is 1.5 % or more; *(built)* or one patch of changed cells is at least 5 cells wide and 10 high (100 x 200 screen pixels). Changed cells with at most one unchanged cell between them, also slantwise, belong to one patch |

- **Cells.** A picture is turned to grey (`L`) and shrunk to 172x72 with PIL's `BOX` filter, whatever its size. Each
  of the 12,384 pixels of the result is a cell. A cell has **changed** when its two values differ by 12 or more. The
  share is changed cells that are not restless, divided by 12,384.
  *(built)* The patch is there because a real context menu, white on a white window, changed 0.4 to 2.0 % of the cells: only its
  letters show. Measured on a hidden desktop of its own: all 4 menus tried and their closing are caught, and a selected icon
  (7 x 7 cells), a selected row (33 x 1), a typed line (15 x 1), eight pasted lines (10 x 9) and a search bar (16 x 3) are not.
- *(audit)* **The place** (reason `"place"`, tried after the table). For `click`, `double`, both ends of a `drag` and `hold mouse`, the 80 x 32 screen pixels around the
  point are compared with the same place on the planned frame, in squares of 4 x 4 pixels: changed is a square whose grey differs by 32 or more, and the place when
  5 % of its squares did. `place_changed(seq, look, point)`. It is compared before the pointer goes there. After a `move` to that very point, planned on the same
  frame while the place still looked as planned, what the pointer's arrival changed there does not count. A place in a restless cell is left out.
  *Note, measured in Chrome and Files:* a button shading under the pointer changes by up to 24 levels (0 % of the squares at 32), a focus ring and typed letters in the
  next row of a form with rows 34 pixels apart 0 %, a 60 x 60 patch 80 %, another word on the same button 11 to 12 %, but `Send` turned into `Save` only 1 %.
- **Restless cells.** Places that move by themselves: a video, a running terminal. For a planned look taken at time
  `T`, a cell is restless when it changed between at least 5 pairs of neighbouring observed looks whose later look
  lies in `[T - 2.0, T]`. Pairs with a carried step between them count too (*Note:* a step causes one or two such
  pairs, never five).
  *(finishing)* A step can: the overview and a program's window move the whole screen for a second. So once the screen has stood still after a step (8.3) and the newest two looks are alike in every cell,
  the changes before are forgotten (`stands_still()`): they were the step's own. The guard gets stricter by it, never looser. Before, a line planned right after `open` was refused as `restless`.

**An old look.** *(audit)* The age is measured when the look is used, after all waiting, and for the picture and the windows separately. When it is more than `look_age_s`, the client calls `eye.restart()` once,
waits up to `look_age_s` for a young look, and if there is none refuses the line as `stale_target`, reason
`"no_picture"`.

**Too many refusals.** After `stale_limit` lines refused by the scene guard with no acting line carried out between
them, the run ends: outcome `error`, exit 3, message `the screen does not hold still`.

**During a `type`.** The scene can change in the middle of a long text. Before every character the hand asks its
`go_on` callable (section 8.3). The client's `go_on` calls `eye.look()` itself every time and is `False` once a stop was
asked for, or once that look shows another `front` or another `overview` than the look step 3 accepted *(built: with the
overview open in both, `front` does not count, as in the table above)*. A `type` cut short by the scene is answered
`stale_target`; one cut short by a stop ends the run. *(audit)* The picture rule counts here too: before every letter, Return, Tab and paste the newest look is
compared (`differs`, `keys=True`) with the look the typing began on. *Note, measured:* 199 letters pass; a small window in the middle stops the text at the next letter.
A single `type` of about ten or more short lines looks like a menu and is stopped after some nine lines (8 passed, 12 did not).
*(audit)* **A list of suggestions** under an address bar stops the text once, or twice while it grows. The brain then sees it; while it types on (only `type`, and
`press` without Return, in between), the box where it opened may go on changing, as a restless place does, if it covers at most 40 % of the screen.
 *(built)* A `drag` asks `go_on` on its way too, for a stop only: a drag that was
stopped goes back to its start (8.4) and drops nothing.

*Note, measured on made-up frames at 1720x720:* a click's focus ring 0.41 % of the cells, forty typed letters 0.27 %,
a selected row 0.89 %; a small dialog 1.94 %, a context menu 2.10 %, a file dialog 10.9 %, a new window 26 %.
A list of suggestions under an address bar (5.9 %) trips the guard and costs one more model turn; that is accepted.

### 7.2 When a question is asked

`asking.question_for(step, *, request, overview, named, approve=frozenset(), held=(), moved=False, brain_reason=None,
brain_asks=False) -> Question | None`, pure.

- `step`: the line read. `request`: the caller's own request. `overview`: from the newest look. `named`: what is
  under the point (below), `None` for a line without a point. `held`: keys and buttons held down now (names of 8.2,
  `mouse_left` …). `moved`: for `release mouse` only, whether the pointer has moved since the button went down.
  `brain_asks`: there is a debt for this line (section 6.2); `brain_reason`: its text.
- *(audit)* `found`: `Found(names, program)` for a Return in the overview (`names`: what is written on the selected result, first the shown one, empty when nothing
  is selected; `program`: it is an application), or `None` when the desktop cannot tell.
- `Question(rule, line, why)`: `rule` is 1 to 5, `line` is `step.raw`, `why` is one short sentence.

The rules are tried in the order 2, 3, 1, 4, 5 and the first that applies gives the question.

| Rule | Asked when | Can a flag approve it? |
|---|---|---|
| **2** Delete key | `press` or `hold` with the key `forwarddelete` *(trial: which `delete` names too, 8.2)*, alone or with any others; *(finishing)* a key that can press a button that destroys (below) | never |
| **3** risk name | a click whose target's `name` **or** `written` holds a risk word (7.3). "A click" is: `click` and `double` with any button; both ends of a `drag`; `hold mouse` (at the pointer); `release mouse` and *(built)* `release all` when `moved` | never |
| **1** the brain asks | there is a debt and it is not waived (below) | never |
| **4** Return | `press` or `hold` with the key `return`, or a `type` whose text holds a newline, **unless** `overview` is `True` *(audit: and `found` is `None` or an application; for `open "Name"` one of whose names every word of `Name` begins a word; a `type` cannot know what its own Return will find, so it is asked when `found` is given)*, **or** `approve` holds `"return"` and it is a plain Return (no key but `shift` in the combination or held; for `type`, nothing held but `shift`) | `--approve return`, plain Return only |
| **5** unnamed target | a click (as in rule 3, but not `release mouse`) whose `named.name` is `None`, in a run whose `request` holds a risk word | `--approve unnamed`, only when `named.written` holds at least one word of two or more letters; with nothing readable at the point (an icon alone) it is asked even with the flag *(finishing 2: letters made of a drawing's lines are no words, below)* |

*(direct)* **With `keyboard`** rule 4 goes by what the tool can show of the key at its place (`target.does`): every key it cannot show is asked, whatever the flags, a Return, a space and a shortcut (DIRECT 3.3). Rule 3 also
asks for a click that signs in or orders, and for one on `Continue` and its like by what the page around it says (DIRECT 3.4). A line where the run has not put the keyboard is refused once and then asked before
all others, `elsewhere` (3.1). What would change or close his windows, a paste of what he has copied, and a text that cannot be shown whole before it is sent, are not carried out (3.5).

*(finishing)* **A window that asks whether to destroy.** `dialog`: `asking.Dialog(title, buttons, focused)`, the names of the buttons of the alert or dialog in the front window and of the one that has the focus (`None`: not known); or `None` when there is none
or the desktop cannot tell. A button **destroys** when its name holds a risk word, or one of the words that say so only on such a button (Turkish `üzerine…`, `gözden…`, `kaydetme…`, `at`). As long as a window with such a button stands in front:

- **Rule 2** asks for every `press`, `hold` and `type`, whatever the flags, but for `tab`, `escape`, the arrows and `shift`, and but for a Return or space alone when a button that does not destroy is known to have the focus (Return on `Cancel` cancels).
- **Rule 3** asks for every click whose `written` holds such a word, or where nothing can be read. *(audit 2)* More than that: every click is asked unless the button under the point, read alone (`Named.alone`), is one of the window's own
  buttons that do not destroy, word for word. A neighbour's word is not enough.

*(audit 2)* **What cannot be read is asked.** `front.dialog()` gives `asking.NOT_READ` when the reading of the front window failed, was cut short by its time bound (1 s), or no window is known to be in front (outside the overview). Then rule 2 asks, whatever the flags,
for every key that can press a button: Return, space (a text of nothing but blanks too), a `type` that holds a newline, alt with a letter or digit. A plain text without a newline is not asked, nor a letter without alt.

*(audit 2)* **What has the keyboard.** `front.focused()`: the name of the button or menu entry in the front window that has the keyboard (a menu entry's name is the text of its label), `""` when it has none, `None` when no button or entry has it. Rule 3 asks for Return, space or a
newline when that name holds a risk word, and when it is `""`, like a click on it.

*(audit 2)* **A yes is for what was seen.** Right before a line that was asked about is carried out, what the question rested on is read again: the window that asks with its buttons and its focus, the button with the keyboard, the names under the points, the file a save would
write over and its state on the disk. When any of it differs the yes is spent: the line is refused as `stale_target`, reason `question`, and the brain's next line is asked anew. The later presses of one gesture stay one gesture. After a late yes the same holds.

*(finishing 2)* **A save over a file that was there.** Rule 2 asks, whatever the flags, for a step that saves the document in front when that document has a file on the disk which this run did not write. Such a step (`asking.saves`): *(audit 2)* ctrl and s among the keys
pressed and held, in any order and with any others, unless a shift goes down before the s (`Save As`); a left click where `Save` or `Kaydet` is read, but not `Save As`, `Farklı Kaydet`; Return or space while such a button or menu entry has the keyboard. Which file it is `front.document()` tells (`document.Document(file)`, from the front window's title):

- the text editor names it, `not.txt (~/dxb-bench) - Text Editor`; `(Draft)`: no file yet. Not asked: the save window comes, and what it replaces is asked there;
- a browser and Files have no document with a file (their ctrl+s opens a save window, or selects). Not asked;
- any other program, or a title that says nothing: it cannot be told, so it is asked; *(audit 2)* so is a title whose file is not on the disk;
- *(audit 2)* a file **this run wrote itself** is not asked again as long as it is the one it wrote. The run wrote it when it was on the disk with another state right after a save of this run than right before (`saved.Written`; the state: device, inode, size, time of change).
  Such a save is a line that saves the document in front (above), or a key or click while a save window stands in front that the hand had filled in with that path. A path that was only typed gives no right, nor does a yes whose save wrote nothing. Without `front` nothing is asked.

`question_for(..., overwrites=None)`: the file, or what stands for it, and `None` when nothing is saved over.

*Note, seen on this desktop:* GNOME's save window calls its own button `Replace` when the file is there already, and then asks "Replace When Saving?" with `Cancel` (which has the focus) and `Replace`; the text editor asks
"Save Changes?" with `Cancel`, `Discard`, `Save`. A brain that clicks both `Replace` buttons is asked twice; one that presses Return in the save window once.

*(finishing 2)* **A scribble is no name** (`legible.is_a_name(written)`): on a file's drawing the reader makes letters of the lines. What was read is a name when at least half of its signs stand in words, shortcuts such as `Ctrl+S` left out. A word is a piece between blanks,
without the signs at its edges, that holds letters, digits and `. - ' / @ : + & _` only, and a part of three letters or more with a vowel and a consonant; capitals in its middle begin parts of three letters or more (`YouTube`, not `NyyeSy`). In another script two letters are enough.
A reading of nothing but capitalised words of two letters (`OK`, `Aç`) is a name too. *(audit 2)* A part that begins with consonants no word of the languages here begins with (`XZQY`, `qzav`) is none. Where rule 3 asks because nothing can be read on a window that asks, a scribble is nothing.

**A debt is waived**, so that rule 1 does not apply, in exactly two cases:

- the step is `type`, `brain_reason` is `the focused element is unknown` or `multiline text presses Return`, nothing is
  held, the text holds no tab, and its first character is not white space. (Plain typing: the scene guard covers it,
  and a newline in it is rule 4's.)
- the step is `press` or `hold` with the key `return`, and `brain_reason` is `the focused element is unknown`. (Rule 4 decides.)

A debt with any other reason, with no reason, or for any other verb is asked. `press space` is therefore asked when
the brain asks.

**What is under a point.** `asking.Named(name, written)`. *(audit 2)* `alone`: the words on the button under the point alone, or `None`. `read`: `False` when a reading failed: rule 3 then asks. `name`: the accessible name of the smallest element under the
point that has one, or `None` when accessibility cannot tell. `written`: the words read from the picture around the
point, or `None`. `written` causes a question by rule 3. It spares one in a single case:
rule 5 under `--approve unnamed`. Without that flag rule 5 looks at `name` alone. A word here is an unbroken run of letters of any alphabet. The client asks
its `namer` for the point of the click, for both ends of a drag, and for the pointer's last point for `hold mouse`
and `release mouse`; with no last point the answer is `Named(None, None)`. For a drag the client puts one question
at most: *(audit)* both ends are looked at, and of their questions the one whose rule is tried first is put (rule 3 at the end before rule 5 at the start).

**The picture reader.** `names.Reader(home, languages=("tur", "deu", "eng"), run=subprocess.run)`; called as `reader(picture, x, y) -> str | None`
with a PIL picture of the screen and a point in its pixels, *(trial)* and `enlarged=1`, how many times larger it is read. It gives the `written` of `Named`.

- It cuts out the 300x40 pixels around the point (less at an edge), *(trial)* enlarges them `enlarged` times (LANCZOS), and gives them as a PNG on standard input to
  `run(["tesseract", "-", "-", ...], input=<bytes>, capture_output=True, timeout=1.0)`; `run` returns an object with `returncode` and `stdout` (bytes).
- **Languages are a setting.** When `<home>/tessdata/<language>.traineddata` exists for **every** one of `languages`, the command holds
  `--tessdata-dir <home>/tessdata` and `-l tur+deu+eng` (the languages joined by `+`, in their order). *(finishing 2)* The command line reads Turkish and English (`fasthand.LANGUAGES`; German waits); their data lies in that folder with a `SOURCE.txt`, and is read with `--oem 1`. Otherwise it holds `-l eng` and no
  `--tessdata-dir`: the system's own English data. The files are looked for at every call. The client never downloads them.
- The result is the UTF-8 text with every run of white space made one space and the ends trimmed.
- *(trial)* **Small letters are read enlarged.** `written_at` reads the words around the point twice, as they are and 3 times larger, and the button below too. An enlarged
  reading stands in the result only when it holds a risk word *(audit 2: or a word that destroys on a button, 7.2)*: it can bring a question by rule 3 and never spare one of rule 5, because enlarged, the lines of an icon
  often become words (of 672 points in a Files window 43 more would have counted as readable). On the CEO's screen letters are about 11 pixels high:
  from the plain picture `sil-beni.txt` came out as `sibbeni.txt`, and no question was asked. Measured with the system's English data, in four fonts and six
  sizes from 11 to 18: file names with a risk word 236 of 240 (before: 207), risk words on blue, white and dark ground 720 of 720 (before: 713), the
  two kept cuts at 21 points each 42 of 42 (before: 11); harmless words wrongly found 26 of 360, as before. Still missed: `sil-beni.txt` at 11 and 12 in one font. One reading 0.054 s (the
  slowest of 808 0.076 s); a point costs two, 0.11 s, on a button four, 0.22 s (slowest 0.27 s).
- *(built)* **A coloured button** is read a second time, alone. `names.written_at(reader, picture, x, y)` gives the words around the point and,
  when the point lies on a ground that ends within the 300x40 box, also the words on that ground, drawn dark on white. This is the
  `written` the client's namers use. Measured with the system's English data, white words on a blue button, ten risk words in two sizes: read as risk
  words 19 or 20 of 20 in four ordinary fonts; from the plain picture 1 of 9.
- The reader gives `None` when it read nothing. *(audit 2)* When the program is missing, runs over its time, ends with a code other than 0 or breaks in any other way it raises `names.Unread`: that is not "nothing". `names.named_at(reader, picture, x, y, name)` gives the whole
  `Named`, with `read=False` when one of its readings failed; a click there is asked under rule 3.

### 7.2a A deed the caller allowed *(finishing 2)*

The brain remembers its lines and nothing else (its list of confirmed commands), so a file that is gone it takes for one it has not found: after an allowed deletion it went on looking and ended with a `say`, `asked`, exit 3.

- **A deed** is an allowed step that has worked, as far as the tool can see, looked at once the screen stands still after it: under rule 2 the Delete key, when the screen has changed, *(audit 2)* and a key on a window that asks, when that window is gone; under rules 1 and 3 a left `click`, when what is read at its place holds no risk word any more (the menu or
  the window has closed; a file's row that was only selected, or a button that stays, is still there).
- When no further line of the same answer comes within 0.5 s after a deed, the brain is planning a new answer. Its task is ended and the rest given to it as a new one (`parked`, `resumed`, as in 7.4). The text has one sentence more, between "Already done …" and "Go on from …":
  *(audit 2)* `The caller allowed <line>; <line>. It was done; whether it worked, see the screen: a thing the task wanted gone that is not on it now is gone, do not look for it elsewhere; when it is still there, or the screen asks or reports something about it, go by that.`
  A deed that wrote a file the disk confirmed is told as `The caller allowed <line>, and <path> was written.` The tool never says that a thing has gone: it has only seen the screen change.
  It costs nothing: that answer would have been made anyway. After a late yes (7.4) the text has the sentence too.

### 7.3 Risk words

`asking.risk_word(text) -> str | None` gives the first word of the text that is a risk word, in its folded form, or
`None`. The same function judges the request, an accessible name and written words. When in doubt it finds one.

1. *(audit)* **File names are read like any other text:** every word in them counts. So `sil-beni.txt`, `bul.sil` and `Send→demo.txt` hold a risk word, `rapor.pdf`
   does not. (Before the audit a file name was taken out unless its last word was a risk word.)
2. **Folding.** `İ`→`i`, `I`→`i`, `ı`→`i`, then `casefold()`, then NFKD with the combining marks dropped. So `SİL`,
   `SIL`, `Sil` → `sil`; `Gönder` → `gonder`; `KALDIR` → `kaldir`; `Löschen` → `loschen`.
3. **Words.** The folded text is split at everything that is not a letter or a digit. `Sil'i` → `sil`, `i`.
4. **Turkish words match by their beginning**, because Turkish adds endings; **English and German words match whole**,
   from a list of forms.

| Turkish stem (a word that begins with it) | Not a risk word although it begins so |
|---|---|
| `sil` | words beginning with `silah`, `silent`, `silenc`, `silver`, `silber`, `silic`, `silik`, `silk`, `silo`, `silly`, `silhou`, `siluet`, `silves`, `silgi`, `silindir` |
| `kaldir` | |
| `gonder` | |
| `ode` | `oder`; words beginning with `odev`, `odessa`, `odeon` |
| `yayinla`, `yayimla` | |
| `paylas` | |
| `onayla` *(audit)* | |
| `kaydetmeden` *(finishing)* | |
| *(audit 2)* `degistir`; the word `uzerine` followed by a word beginning with `yaz`; `gozden` followed by one beginning with `cikar`; one beginning with `degisiklik` followed by `at` | |
| *(audit 2)* exactly `kaydetme` | every other word beginning so but `kaydetmeden` |
| `satinal`; or the word `satin` followed by a word beginning with `al` (`satın al`, `satın alma`) | `satin` followed by anything else |
| exactly `cop`, `cope`, `copu`, `copun`, `copte`, `copten`, `copler` (çöp, the bin) | every other word beginning with `cop` (`copy`) |

| Language | Whole words (folded) |
|---|---|
| English | delete deletes deleted deleting deletion; remove removes removed removing removal; send sends sending; pay pays paying payment payments; buy buys buying; purchase purchases purchased purchasing; publish publishes published publishing; post posts posted posting; submit submits submitted submitting submission; trash trashed; *(audit)* confirm confirms confirmed; *(finishing)* replace replaces replaced replacing; overwrite overwrites overwriting overwritten; discard discards discarded discarding; in a row `don t save`, `dont save`, `without saving` |
| German | loschen losche loscht loesche loeschen geloscht loschung; entfernen entferne entfernt; senden sende sendet gesendet absenden versenden; bezahlen bezahle bezahlt bezahlung; kaufen kaufe kauft gekauft; veroffentlichen veroffentliche veroffentlicht veroeffentlichen; papierkorb; *(audit)* bestatigen bestatige bestatigt; *(finishing)* ersetzen ersetze ersetzt; uberschreiben uberschreibe uberschreibt; verwerfen verwerfe verworfen; in a row `nicht speichern`, `ohne speichern` |

5. *(audit)* **Words read from the picture** (`written`, `misread=True`) may be wrong in one letter: a word of five or more letters that differs from a risk word of the
   same length, or at its beginning from a stem of five or more, in exactly one letter counts as risk word (`Léschen`, `Génder`, `De1ete`). Shorter ones do not:
   `Cdpe Tas!` is still missed. Never for the request or an accessible name.

*(direct)* The words for signing in, ordering and emptying the bin (DIRECT 3.4) stand in `target`, not in this list: they count for a click alone, never for the request, a file's name or a dialog.

*Note:* the bin words (çöp, trash, Papierkorb) are the master's addition: Files calls its delete entry "Çöpe Taşı" /
"Move to Trash", which holds none of the other words.

### 7.4 Asking, answering, waiting

- When a question opens: a log line `question` with a number `n` (1, 2, 3 … in the run) *(audit)* and `run`, the name of the log file without its ending, the same dict to `out`, and
  `FastHand.question` is that `Question` until it is closed.
- `answer(True | False, number=None, run=None)` closes the open question and returns `True`. It returns `False` and has no
  effect when no question is open, or when `number` or *(audit)* `run` is given and is not the open question's, *(audit)* or when `ask_timeout_s` is over, even if the
  question still stands open. An answer is never
  kept for a later question.
- **Silence** for `ask_timeout_s` from the opening is a no; it is logged as `silence`.
- **A no** (or silence): everything held is released (8.4), the nack of 6.5 goes out, outcome `no`, exit 2.
- **A yes within `patience_s`:** scene check once more, then the line is carried out and answered `ok:true`. The brain
  notices nothing but a slow step.
- *(audit)* **Patience counts from the line's arrival**, and is shorter when the step is long: what is left of `answer_within_s` must still cover the wait for the scene
  (`settle_max_s`, `look_age_s`), the step itself and 1 s.
- *(audit)* **A yes for a `release` that drops** (a button that has moved): if the scene or the place has changed since the question opened, the drag is cancelled as
  a stop cancels it (8.4), and the line is answered `stale_target`.
- **No answer within `patience_s`: the task is parked**, because the brain gives up after 30 s. Everything held is
  released, the nack of 6.5 goes out, and the brain's `stopped` for that task does not end the run. The question stays
  open. Then:
  - a yes: the scene is compared with the look on which the question was opened (`changed` as above, `keys=True` as
    fits the line). Same scene → the line is carried out by the client itself; modifiers that were held when the
    question opened are pressed before it and released after it, *(audit)* on every way out. Changed → it is not carried out. *(audit)* A drag in flight was cancelled at
    parking: a late yes for its `release` does nothing, is logged as `refused`, and `hold mouse` and the moves after it are not among the lines "already done". In both cases the
    task goes on as a new one: `input.text.append` with the request, two newlines, and
    `Already done in this task, do not repeat: <line>; <line>. Go on from the screen as it is now; if the request is
    already fulfilled, write done.` (all on one line; the lines are the raw acting lines carried out so far in the run,
    in order). With no line carried out so far the sentence begins at `Go on from`.
  - a no or silence: as above; no second nack.
- *(direct)* In a direct run nothing is held while a question stands: modifiers come up before it and go down again after the yes. After any yes the window it was given for must be in front again within 1 s,
  else the run ends, `no`, code `front` (DIRECT 3.7).
- `stop()` is `True` while a run is going on. Everything held is released, the nack goes out, outcome `stopped`,
  exit 2. It works at any moment, also during a `type`, a `wait` and an open question.

## 8. The hand

### 8.1 Reading a line

`lines.parse(line) -> Step`, or raises `lines.BadLine` with the reason as its text. The brain sends the model's own
line, only trimmed, so the client must read what models write:

- the verb in any letter case; numbers separated by spaces or commas; *(audit)* a number is read exactly as the brain reads it (`commands.py:226, 270-282`): digits with an
  optional sign and decimals, rounded as Python's `round` does (`10.6` → 11, `10.5` → 10, `11.5` → 12); anything else is a `BadLine`;
- *(built)* after a single key or button nothing more is read (`press enter now` is `press enter`), as the brain itself does (`commands.py:507-513`);
- double or single quotes around a text *(built: they may be missing for `type` too; a quote that does not end is a `BadLine`)*; inside, `\n` newline, `\t` tab, `\"`, `\'`, `\\`; any other backslash stays
  as it is with its next character; a colon may stand between the verb and the text;
- other names of verbs: `doubleclick`, `double_click`, `dblclick` = `double`; `rightclick`, `right_click` = `click` with
  the right button; `mouse_move`, `hover` = `move`; `key`, `hotkey`, `keypress` = `press`; `sleep` = `wait`; `finish` =
  `done`; `write` = `type`.

*(built)* The brain does not only trim the line: it also turns curly quotes into straight ones and drops a list mark or back-tick before the verb
(`commands.py:223-225, 262-269`). Curly quotes inside a text the model wants typed therefore arrive straight.

`Step` fields (those a verb does not use are `None`, `keys` is `()`): `verb, x, y, x2, y2, button, count, dx, dy, w, h,
text, keys, ms, raw`. `raw` is the line as received.

| Line | Step |
|---|---|
| `move X Y` | `x, y` |
| `click X Y [left\|right\|middle] [x1\|x2\|x3]` | `x, y, button` (default `left`), `count` (default 1) |
| `double X Y` | `verb="click"`, `button="left"`, `count=2` |
| `drag X1 Y1 X2 Y2` | `x, y, x2, y2` |
| `scroll X Y DX DY` | `x, y, dx, dy` |
| `type "text"` | `text` |
| `press KEY[+KEY…]` | `keys`, names of 8.2 in the order written |
| `hold KEY`, `release KEY` | `keys=(KEY,)`; `release all`: `keys=("all",)` |
| `hold mouse [left\|right\|middle]`, `release mouse` | `button` (default `left`), `keys=()` |
| `wait MS` | `ms` (0 to 10000) |
| `inspect X Y W H`, `copy X Y W H` | `x, y, w, h` |
| `open "Name"`, `say "…"`, `note "…"`, `done "…"` | `text`; quotes may be missing |
| `task …` | `text` = the rest |

`BadLine`: an unknown verb, too few numbers, an unknown key or button, an empty `type`, `press #3` and every other
line with an element number, `hold` of a key that is not a modifier (`shift`, `ctrl`, `alt`, `super` and their right
sides), an empty line.

### 8.2 Keys

A key's name is read in any letter case and brought to one name; the hand sends the keysym.

| Name in `Step.keys` | Written as | Keysym |
|---|---|---|
| `ctrl` | ctrl, control, ctl | 0xFFE3 |
| `rightctrl` | rightctrl, rightcontrol | 0xFFE4 |
| `shift` / `rightshift` | shift / rightshift | 0xFFE1 / 0xFFE2 |
| `alt` / `rightalt` | alt, option, opt / rightalt, rightoption | 0xFFE9 / 0xFFEA |
| `super` / `rightsuper` | win, cmd, super, meta, command / rightwin, rightcmd | 0xFFEB / 0xFFEC |
| `return` | return, enter, ret | 0xFF0D |
| `backspace` | backspace, bksp | 0xFF08 |
| **`forwarddelete`** | *(trial)* **delete**, del, forwarddelete | **0xFFFF** |
| `escape` | escape, esc | 0xFF1B |
| `tab`, `space`, `insert` | tab / space, spacebar / insert | 0xFF09, 0x20, 0xFF63 |
| `home`, `end` | the same | 0xFF50, 0xFF57 |
| `pageup`, `pagedown` | also pgup, page_up / pgdn, page_down | 0xFF55, 0xFF56 |
| `left`, `up`, `right`, `down` | also arrowleft, arrowup, arrowright, arrowdown | 0xFF51, 0xFF52, 0xFF53, 0xFF54 |
| `f1` … `f12` | the same | 0xFFBE … 0xFFC9 |
| `capslock`, `help` | the same | 0xFFE5, 0xFF6A |
| `mute`, `volumedown`, `volumeup` | the same | 0x1008FF12, 0x1008FF11, 0x1008FF13 |
| *(built)* the signs ⌃ ⇧ ⌥ ⌘ ↩ | for ctrl, shift, alt, super, return | as those |
| one printable ASCII character | itself; also minus, equal, equals, comma, period, slash, backslash, semicolon, quote, backtick, grave, plus | its code; letters as lower case |

*(trial)* **`delete` is the forward Delete key.** Until the trial it was Backspace. On the real desktop the brain wrote `press delete` to delete the selected
file, the caller said yes, and Backspace took Files to the folder above. So a caller who is asked about a deletion and says yes gets the deletion, and one who
is not asked never gets one. The cost: where the brain means Backspace inside a text by it, the caller is asked once, under rule 2.

The names in `press` are split at `+`; a combination that ends in `++` ends in the key `+` (`ctrl++` → `ctrl`, `+`), and
`press plus` is `+`. `fn` is unknown.

### 8.3 Carrying out

`Hand(op, clipboard, screen, sleep, sign=None)`, *(trial)* `sign`: a `sign.Sign`, told of every key and button before it goes down and after it came up (10.1); `carry(step, frame_size, go_on=lambda: True, screen=None) -> bool`: `True` when the whole step
was carried out, `False` when `go_on` cut it short. `held -> list[str]`, `release_all() -> list[str]` (the names
released). `screen` and `frame_size` are `(width, height)`.

*(audit)* **`go_on` is asked before every single press and change:** before the pointer goes to its place, before each letter, each key of a combination, each press of a multiple
click, each notch of the wheel, before the clipboard is changed and again before the paste keys, and on the way of a drag. `first_input` is `time.monotonic()` of the step's
first press.

**Points.** *(audit)* A line's point belongs to the frame its `frame_seq` names: that frame's size and the screen's size when it was taken are used. A point outside the frame
of an acting line is `bad_command`. A frame pixel `(x, y)` becomes the screen pixel `floor(x * screen_w / frame_w + 0.5)`, the same for `y`,
at most `screen - 1`.

| Step | Calls on `op`, in order |
|---|---|
| `move` | `move` |
| `click` | `move`, then `button(b, True)`, `button(b, False)`, `count` times |
| `drag` | `move` to the start, `button("left", True)`, at least 5 `move`s on the straight line, the last exactly on the end, `button("left", False)` |
| `scroll` | `move`, then one `scroll` for DY and one for DX, a zero left out: `"down"` for DY > 0, `"up"` for DY < 0, `"right"` for DX > 0, `"left"` for DX < 0. Notches: 120 is one, rounded to the nearest, half up, at least 1, at most 100. *(audit)* One `scroll(direction, 1)` for each notch |
| `press` | every key down in order, then up in the reverse order. A key already held by `hold` is neither pressed nor released |
| `hold` / `release` of a key | that key down / up. `release` of a key that is not held: no call |
| `hold mouse` / `release mouse` | *(audit)* `move` to the last point the hand moved to, so that the place is the one the brain means, then `button(b, True)` / `button(b, False)` for the held button, whichever it is. `hold mouse` before any move: `bad_command` |
| `release all` | as `release_all()`, but a mouse button is let go where the pointer is |
| `type` | see below |
| `open "Name"` | see below; the client does it with `press`, `type` and `press` steps |

**`type`.** The text is cut at newline and tab; those two are sent as the Return and Tab keys, down and up, at their
place. A piece that is all printable ASCII and at most 100 characters long is typed key by key, each down then up, a
space as 0x20, capital letters with their own code. *(built)* In a text longer than 400 characters every piece is pasted: typed, it would not be done
within the brain's 30 s. *(audit)* A text whose typing would not fit into the brain's 30 s with the waits around it is `bad_command` before any input, and so is a `type` or
`open` while a modifier other than shift is held: its letters would be shortcuts. Any other piece goes through the clipboard: `clipboard.put_text(piece)`, then ctrl
down, `v` down, `v` up, ctrl up. The clipboard is saved once before the first such piece and restored once after the
last, also when the step is cut short or breaks. Other control characters: the step is refused as `bad_command` and
nothing is typed *(built: `parse` already raises `BadLine`; the same for any control character in the name of an `open`)*. `go_on` is asked before every character, before every piece pasted, before every Return and Tab; when
it says `False` nothing more of the step is sent.

*(direct)* With `keyboard`: the first letter goes out alone, the rest follows when its ink is seen; a pasted piece ends when its ink is seen, not after 0.4 s; every Tab and Return in a text is a step of its own
(DIRECT 2.4). The paste's `v` is pressed only while the clipboard still holds the hand's text: else refused, `clipboard`; this holds without `keyboard` too (DIRECT 3.5).

**`copy`** (done by the client, no `op` call): `clipboard.put_png(<the PNG bytes of the item>)`, not restored; without
an image: `bad_command`.

**`open "Name"`** is carried out the way a person does: the Super key down and up *(built: left out when the overview is open already, because it would
close it)*, wait until a look shows
`overview` `True` (at most 2 s, else `hand_failed: the overview did not open`), the name as a `type`, wait for the standing
picture, then Return. *(audit)* This Return passes unasked only when `search` says that an application with a fitting name is selected, or cannot tell; otherwise rule 4 asks (7.2). *(direct, also without `keyboard`)* It asks nobody any more: a result that is not read, is no application or does not fit is not started; the overview is closed again, refused, `result` (DIRECT 3.5).
What was looked at must still be selected when Return is pressed, here and for a `press return` in the overview: else `stale_target`, reason `"result"`. A name that holds `://` or begins with `mailto:`, `/` or
`~`: `bad_command`, no key pressed. *Note:* the brain does not offer this verb on Linux; it can still come from its
own fixed English phrases ("open Files").

*(finishing)* **The answer waits for the screen.** After a carried `click`, `press` or `open` the client answers only once the picture stands still again (at least `settle_min_s`, at most `settle_max_s`
after it), and has sent that picture. A Return, or a key with ctrl, alt or super, is given that time to change something at all: the window it opens may come only after half a second. After an `open` the client waits
up to `window_s` (2.5 s) for the overview to be closed and another window to be in front than before. *Note:* the brain plans its next turn on the newest frame. Before, that was often the middle of a window's opening; the line planned on it was refused, and each
refusal cost a turn.

### 8.4 Letting go

`release_all()` lets go of every held key, the last pressed first, and then of a held mouse button: the pointer is first moved
**back to the screen pixel where the button went down**, then the button is released, so that a stopped drag drops nothing on a
new place. *(audit)* When the pointer has moved, Escape is pressed and let go first: measured in Files, a folder that opened under the waiting pointer took the file when the
pointer only went back and let go; with Escape first nothing moved. *(audit)* Every key and button is tried by itself: one that fails does not stop the others, the result names what
really came up, the rest stays in `held`. Then the client closes the session (`cut_off`, `op.stop()`), which lets go of the rest (measured), logs an error that names it, and the run is
over. With nothing held there is no call and the result is `[]`. The client calls it whenever a run ends, for any reason,
before it sends the nack. *(trial)* A run that cannot call it any more is ended from outside (10.1), and the compositor lets go. After a stop or a no, `op` gets no other call than these. *(audit)* Parking lets go in the same way.

### 8.5 The eye

`eye.encode(look, scale) -> (jpeg_bytes, width, height)`: the picture shrunk to `round(w*scale) x round(h*scale)`, JPEG. The
same picture and scale give the same bytes. `eye.PictureEye(path)`: an eye whose looks always show that picture file, `front`
`None`, `overview` `False`, `t` now, `screen` the picture's size; `restart()` and `close()` do nothing. It is for dry runs.
*Note (built):* the real desktop is `desktop.Desktop`, one `core.Operator` session with everything on it. The **eye** keeps one stream open and holds the
newest picture; the compositor sends one only when something changes. *(audit)* A look keeps the time its picture arrived, however long ago; `restart()` opens the stream again, and its
first picture is the screen of that moment. *(finishing 2)* Every picture is **copied** out of the stream's own buffers (`use-bufferpool=false`): letting go of such a buffer while the source throws
an empty one away locked the whole process up (red and green: `hidden-desktop/freeze-probe`). `front` is the identity (not the title) of the window in front *(finishing 2: 7.1)*, read about 20 times a second. The **clipboard** goes through the
compositor's own remote-desktop session, not `wl-copy`: `wl-copy` opens a window for a moment, which takes the focus, and in the overview it hangs. *(audit)* Every type the clipboard offers is kept, each read within 1 s. *(audit 2)* When one of them cannot be read, the clipboard is left alone and the `type` line fails, `hand_failed: what is on the clipboard could not be read whole`.
The old content is put back only while the clipboard still holds what the hand put there: what the user copied meanwhile stays, also between two pieces of one text (it is then what comes back at the end). What we offer
dies with our session (measured: of several types one text type was left), so at the end a small program of its own (`clipboard.py`) takes it over through a session that is never started, and
ends when somebody copies something else. *(finishing 2)* That program stands ready with what was there from the first pasted text on and takes over when the run hands over or is gone, killed too (`hidden-desktop/checks.py crash`). The **namer**
asks accessibility only for the shell's own things (top bar, dock, overview), whose place on the screen is known. No unit test reaches any of this;
it was tried on a hidden desktop of its own and is proved on the real one by the live bench.

### 8.6 The way through a file window *(finishing)*

`FastHand(front=…)`: what the desktop knows of the front window, or `None`: `dialog() -> asking.Dialog | None`, `file_window() -> filewindow.FileWindow | None`, `edit_name()`. On the real desktop it is read from accessibility by the
program's own ids for its parts, which are the same in every language.

`FileWindow(saves, name, typing, places, ready, asks)`: GNOME's file window (the one every program gets that asks the desktop for one: the text editor, Chrome). `saves`: it has a name box; `name`: what stands in it; `typing`: `"name"`, `"place"` (its address box) or `None`,
what has the keyboard; `places`: the names on its path bar; `ready`: its Save or Open button can be pressed;
*(audit 2)* `asks`: a window that asks something stands inside it. `front.has_the_keys(field)`: whether that field (`"name"`, `"place"`) has the keyboard at this moment.

When a `type` line's whole text is a path (it begins with `/` or `~/`, no newline or tab) and such a window is in front, the hand does not type it where the cursor is. It goes the way that window wants:

- **Saving**, the path's folder is there: *(audit 2: the folder first, the name last)* ctrl+l, the folder without a `/` at its end, Return; then the name into the name box (opened with `edit_name()` when it is closed). The path is itself a folder: only the first half.
  *Note, measured:* with the name first the keyboard ended nowhere, and the brain's Return opened a folder inside when the window had come from there. Now it stands in the name box, where Return saves.
- **Opening**, the file or folder is there: ctrl+l, the path, Return, which selects the file and opens nothing.
- Anything else, for instance a folder that does not exist: typed as it is.

*(audit 2)* **Each of the hand's own keys goes on only while the field it is for has the keyboard**, asked before every letter and before the folder's Return. When it has not, or a window that asks appears inside, nothing more is typed: refused, reason `file_window`.

Then the client looks whether the window shows it: the address box closed, *(audit 2)* the whole folder on the path bar, every name of it, the name in the name box, which has the keyboard, the button ready. If not within 2 s the line is refused, `stale_target`, reason `file_window`.
*(audit 2)* The path bar begins with a name of its own for where it starts: the home, the root (the system's name, `Ubuntu`), a mounted disk; behind it stand the folders. What it starts at must fit too. In a window that opens, a folder is reached without anything being ready: nothing is selected there yet. The Save or Open itself stays the brain's own next line,
usually `press return`, and rules 2 to 5 judge it. The Return inside the way is not asked: the address box has the keyboard, and it only goes to a folder.
On the way only the front window and the overview are watched, before every key: the window's picture is changed by us. For the brain's later lines on the same frame that **press keys**, the picture after it is the scene they are judged against
(`SceneGuard.follow(seq, look)`), *(audit 2)* but only when the window the hand has led is still the front in that look; otherwise nothing is followed. Another window in front refuses them as before, and a click is still judged by the frame it was planned on.

## 9. The log

`runlog.RunLog(path)`, `write(ev, **fields)`: one JSON object per line, UTF-8, flushed at once, always with `t` (wall clock,
`time.time()`), *(audit)* `m` (`time.monotonic()`, from which all durations are taken) and `ev`. The file has mode 600. `path` property. The owner token is never in it. *(audit)* Typed text stands in it as it was: it is the trial's evidence.
**The tool is never given a secret to type.**

| `ev` | Fields beside `t` | When |
|---|---|---|
| `request` | `text, dry_run, approve (sorted list), scale`, *(audit)* `called` (the program's start, on the clock of `m`) | first line |
| `input` *(audit)* | `cmd_id, at` | the line's first physical press, `at` on the run's clock; also when the line was then refused or cut off by a stop |
| `session` | `id, seconds` | `session.created` accepted; seconds since `request` |
| `frame` | `seq, width, height, bytes, changed` (bool) | each frame sent |
| `line` | `cmd_id, batch, line, frame_seq` | each line received. `batch` starts at 1 and goes up when `frame_seq` differs from the line before |
| `step` | `cmd_id, line, verb, outcome` and, when they apply, `why`, `would_ask` (rule number) | each line answered. `outcome`: `carried` (an acting line *(built)* or a `release`, by the hand), `acknowledged` (a line without input, or a dry run), `refused` |
| `scene` | `cmd_id, frame_seq, why`; *(finishing)* for `front` also `before`, `after` (`front`, the identity the guard compares; `title`, at most 60 letters; `silent`, the programs that did not answer when it was read, by pid) and `told_by`, always `accessibility`, the only source of `front` | the guard refused; `why` is its reason |
| `question` | `n, rule, line, why, cmd_id`, *(audit)* `run` | |
| `answer` | `n, answer` (`yes`, `no`, `silence`), `seconds` | |
| `parked`, `resumed` | `cmd_id` / `text` | |
| `say` | `text` | |
| `file_window` *(finishing)* | `cmd_id, path, saves, shown` | a file window was filled in (8.6); `shown`: it then showed what was wanted |
| `saved` *(finishing)* | `path, bytes` | a file was found written (4.2) |
| `error` | `code, message` | an `error` from the brain, or one of the client's own *(built: `connection`, `owner_proof`, `silence`, `hand`, `client`; audit: `no_picture`; trial: `frozen`, written by the guard or by `stop` after the run's process is gone, with `stacks`, the path of the file with its Python stacks, or `null`)* |
| `released` | `names` | something held was let go |
| `begin`, `clear` *(direct)* | DIRECT 6.3 | the brain has answered; our own windows must be off a place |
| `end` | `outcome, exit_code, message`, *(finishing)* `saved` (paths, 4.2) and the fields of `summary` | last line. *(trial)* Outcome `frozen`: the run stood still and was ended from outside; `exit_code` is then what a shell sees, 138 or 137 (10.1) |

*(direct)* `question` also has `about` (DIRECT 4) and `until`; `scene` has `news`, the box of what changed, when `why` is `picture`; `end` also has `run`, `code`, `cut`, `typed`, `seen`, `unseen`, `model`, `effort`, `seconds` (DIRECT 6.3).
`cut` counts the lines begun and not finished since the last one that was carried out.

`runlog.summary(path) -> dict`, from the file alone:

*(trial)* A file without a `request` (the run froze at its start) gives `None` for every time and 0 for every count.

- `first_decision_s`: first `line` minus `request`; `None` without one.
- `first_step_s`: first `step` whose verb is an acting verb (section 7, step 2) and whose outcome is `carried` (or, in a dry run,
  `acknowledged`) minus `request`; `None` without one.
- `done_s`: `end` minus `request` when the outcome is `done`, else `None`. While no `end` stands in the file: `None`.
- *(audit)* `start_s`: `request` minus `called`: the desktop opened, the brain started or found. `None` without `called`.
- *(audit)* `first_input_s`: `at` of the first `input`; `None` without one.
- *(audit)* `batches`, before the audit `turns`: the highest `batch`, 0 without a line. The brain sends no turn id; two model turns on one frame count as one, a turn without a line as none.
- *(audit)* `carried`: how many acting lines were carried out. A `done` with `carried` 0 is a "done" in which nothing was done; the exit code stays 0.
- `questions`: number of `question` lines. `asked_s`: the sum of the answers' `seconds`.

## 10. The command line

`python3 tools/fast-hand/fasthand.py <verb>`. Everything it keeps lies under `$FASTHAND_HOME`, default
`~/.local/share/dxb/fast-hand`: `brain.toml`, `venv/`, `work/`, `logs/`, `codex-home/`, `tessdata/` (the place for the picture reader's data, empty until someone puts it there), and the files `brain.json` (mode 600; the
running brain: pid, port, token, model) and `control.sock` (mode 600; the running run). A folder that is missing is made, except
`codex-home/`'s contents, which are never read, listed or changed. *(audit)* The home, `work/`, `logs/` and `tessdata/` have mode 700 and every file in `logs/` 600, corrected
at every call when found otherwise.

- **`run "<request>" [--dry-run] [--picture FILE] [--approve return] [--approve unnamed] [--model NAME] [--scale F] [--ask-timeout S]`**.
  Model default `gpt-6.1-terra`; the other tried one is `gpt-6-luna`. `--scale` default 0.5, above 0, at most 1; *(audit)* one that gives a frame less than 800 pixels wide is a
  wrong argument. *(audit)* `--ask-timeout` is a finite number above 0. `--picture` only with
  `--dry-run`, else exit 3. `--approve` takes one of its two words and may be given more than once; a list with commas is a wrong argument. Blocks until the run ends. On standard output one JSON object per line for each `question`, `say`
  and `end` event, the same as in the log, flushed at once; everything else on standard error. Exit code: 0 done, 2 stopped by a
  no or by `stop`, 3 anything else, also wrong arguments and an empty request; *(trial)* above 128 (below 0 for Python's `subprocess`): the process was killed, see 10.1. The log is
  `logs/<YYYYmmdd-HHMMSS>-<pid>.jsonl`. SIGINT and SIGTERM work as `stop`.
  A second `run` while one is going on ends at once with exit 3 and does not disturb the first *(built: so does `up`; the lock is on the folder
  `$FASTHAND_HOME` itself and ends with the process)*. *(audit)* A real run (not a dry one) also takes the lock `$XDG_RUNTIME_DIR/dxb-fast-hand.lock`, which belongs to the desktop: two homes
  cannot drive one mouse. *(built)* A signal before the run has begun ends the program with exit 2.
- *(direct)* **`run … --direct`** for the user's own box: key, mark and lock come on standard input, all events of DIRECT 6.3 go to standard output, and one `end` always does, also when the run never began. The lock of the
  desktop is the one the box holds and hands over (6.6); a session's run says `the user's own box has the desktop` while it does. `--model` and `--effort` for `run` and `up`; without them the one line of
  `~/.config/dxb/fast-hand/brain`, else `gpt-6.1-terra low`. One the plan does not offer: exit 3 at once, no brain is started (3.8). **`brains`**, **`choose NAME [LEVEL]`**: 6.7. The level reaches Freefall as
  `FREEFALL_CODEX_EFFORT`, given only when it is another than the `low` of `brain.toml`.
- *(built)* **What touches the real desktop** (`gi`, `core`, the module `desktop`) is imported only when a real run starts, that is a `run` without `--picture`: not by any other verb,
  not in a dry run on a picture, not in a call refused for wrong arguments. The command line never imports `freefall`, and connects only to `127.0.0.1`.
- **`answer yes|no [N] [--run ID]`**: to the open question of the running run, `N` its number, *(audit)* `ID` its `run`. Exit 0 delivered; 1 no run, no open question,
  another number *(audit)* or run, or too late. *(audit)* Every caller of the control socket is served by itself: one half-sent word does not hold up a `stop`. *Not promised:* telling one
  process of the same Linux account from another; the socket is mode 600 and the account is the boundary.
- **`stop`**: exit 0 when a run was stopped, 1 when none was going on. *(trial)* **It always ends a run**, and comes back when the run's process is gone. The control socket has
  2 s to answer. A run that answers has 10 s to wind down. One that does not answer (it is still starting, or it stands still) gets SIGTERM, which works as `stop` in a run that lives, and
  3 s. What is still there after that is ended by force as the guard does it (10.1), with the same last lines in its log. So a run is gone at most 16 s after `stop`, one that stands still after about 5 s.
- **`status`**: one JSON object, exit 0: `run` (`null` or `{"request","seconds","log"}`), `question` (`null` or the fields of the
  `question` event), `brain` (`null` or `{"model","port","pid"}`), `last` (`null` or the `end` event of the newest log that has one). The token
  is never printed.
- **`up [--model NAME]`**: starts the brain if none is running with that model, exit 0. **`down`**: stops it, exit 0, also when
  none was running; *(audit)* exit 3 while a run is going on, which is left alone. *(trial)* It never waits for a run, a frozen one neither: it says 3 at once, and once the guard or `stop`
  has ended the run it goes through.

**The brain process.** `brain.ensure(home, model) -> Brain(url, token, model, pid, cold, seconds)`: a running brain with that model
is used again (`cold=False`); one with another model is stopped first; else one is started (`cold=True`) and `ensure` returns when its port takes
connections, at most 20 s, else it raises `brain.BrainError`. The brain stays up after a run, so the next one starts warm, and is
stopped after 15 minutes without a run *(built: by `brain.py <home>`, a small process that waits beside it and ends with it)*. `brain.down(home) -> bool`: whether one was stopped. It is stopped with SIGINT, and killed only
if it is still there after 5 s *(built: then with everything it started)*. *(audit)* What the brain has started, in its session or one of its own, goes down with it on every stop and on a failed
start: 2 s to end by itself after SIGTERM, then SIGKILL. *Not found:* a child in a session of its own whose parent had already ended before the stop. *(audit)* The idle watch takes the
home's lock before it stops anything, so it never stops a brain while a run is going on.

- Command: `<home>/venv/bin/freefall serve --config <home>/brain.toml --provider chatgpt:<model> --port <free port>`. The environment variable
  `FASTHAND_BRAIN_COMMAND`, a JSON list, replaces the first word (tests: `["python3", "<fake_brain.py>"]`); the rest is appended.
- Current directory `<home>/work`. Environment: `CODEX_HOME=<home>/codex-home`, `FREEFALL_OWNER_TOKEN=<64 hex characters, new for every start>`, and *(audit)* of the caller's only `PATH HOME
  USER LOGNAME SHELL TMPDIR LANG LANGUAGE TERM SSL_CERT_FILE SSL_CERT_DIR`, the proxy variables and `LC_*`. The token is never on a command line. The brain's output goes to `<home>/logs/brain.log`.

### 10.1 The guard *(trial)*

*Note:* once in 62 real runs every thread of the run's process stood still while a key was down. The desktop repeated the key for four minutes; `stop` and SIGTERM did nothing. *(finishing 2)* The cause is known
and closed (8.5); the guard stays, because nothing inside a process can be trusted to end it.

- **A process of its own.** Every real run (not a dry one) starts `guard.py` before it opens the desktop, and does not begin (exit 3) when the guard is not there within 5 s. A run whose guard
  is killed later stops as by `stop` and says so on standard error. The two share one page of
  memory: the run writes on it, the guard reads it every 0.1 s. The guard holds the run's process by a descriptor (`pidfd`) it was given by the run itself, so it can never hit another process.
- **The sign of life.** A thread of the run writes every 0.2 s that the process is alive for 3 more seconds. It needs nothing but the interpreter, so a long wait, an open question, a slow brain, a slow start or a long
  text do not touch it; and it stops as soon as the process as a whole stands still. *Note, measured* (`trial/guard-measured.md`): with eight busy processes for every processor two signs were at most 0.56 s apart, a
  key was down for at most 0.29 s, a modifier or button for 1.1 s.
- *(finishing 2)* **The eye's own sign.** The eye says each time it comes round (every 0.1 s at most, picture or none) that it is good for 10 more seconds, and takes the sign back when it has closed. When it hangs in a call the run is
  ended as below. *Note, measured:* a stream that does not answer while it is opened stood for 30 s in the opening and 60 s more in the closing, with everything else alive (`freeze-probe/blind.py`). A run that needs a picture and gets none ends by
  itself after about 6 s (7.1), so the guard comes only when the eye cannot be closed.
- **What must come up.** The hand writes, before it puts a key or button down, by when it will be up again: a key that repeats (every key but the modifiers) within 1 s, a modifier or a button of a `press`, `type`, `click` or
  `drag` within 5 s. *Note:* the desktop begins to repeat a key after 0.5 s and then sends 33 a second; a letter is down for 0.02 s, a key of `press` for 0.04 s for each key of its combination, a button of a drag for about 0.6 s, and
  ctrl may wait `look_age_s` for a young picture before its `v`. `scroll` turns the wheel by notches and holds nothing. What a `hold` line put down may stay until `silence_s` + `answer_within_s` (130 s) after
  the brain's last word: a brain that is silent for `silence_s` ends the run by itself (section 4), and the guard comes only when that did not happen.
- *(audit 2)* **What must be over by when.** Every wait on the operator session has such a time too: opening the desktop 30 s, each step of the hand what it needs (8.3) and 10 s more, closing the desktop 20 s, counted until the process is gone. Every question to the accessibility worker
  (what is in front, a name, the search, a dialog) has 5 s: then the run ends by itself with the error `accessibility`. Its watch thread that hangs makes the looks old, and the run ends as with a stream that gives no picture (7.1). The guard itself waits 5 s for a killed process and then closes the log.
- **The end.** A time that has passed on three looks in a row (so that a machine that stood still as a whole is not taken for a frozen run) means: the run is ended, whichever of the two times it is. The guard asks it for its stacks with SIGUSR1: `faulthandler` writes the
  Python stack of every thread to `logs/<the log's name>.stacks` (mode 600) from the signal handler, without the interpreter, and the signal then ends the process: exit status 138 in a shell, -10 for `subprocess`. A process that was
  stopped (SIGSTOP) is woken for it. What is still there after 1 s gets SIGKILL: 137, -9. No other thread is given time to go on. With the process its desktop session closes, and the compositor lets go of every key and button (measured
  for a letter, ctrl, a held shift and a mouse button, 11 of 11 freezes with something down).
- **The record.** Then the guard writes the last two lines of the log: `error` with `code` `frozen`, what was missing, and `stacks`; and `end` with `outcome` `frozen`. It also prints that `end` on the run's standard output. A log that has its `end` already
  (the process froze on its way out) gets nothing more.
- **A caller** that sees an exit status above 128, or `frozen` as the `last` of `status`, knows: the run was ended in the middle of its work. Nothing is held down, but the last line may be half done (a text cut off, one letter
  many times). *(finishing 2)* What was on the clipboard before a pasted text comes back (8.5). Look at the screen before starting again, and report the `stacks` file.
- **SIGTERM and SIGINT** do nothing to a process that stands still as a whole: Python's own handler needs the interpreter. The guard ends such a run whether or not somebody sent one.
- **Its own end.** The guard ends with the run's process, however that ended, and removes the stack file when nothing stands in it. It holds no lock, and touches neither mouse nor keys.
- `<home>/run.json` (mode 600) names the running run for `stop`: pid, the start time of that process, its log. It counts only while that very process lives.

## Cases, part 2

Hand (`Hand` with a fake operator and clipboard, `screen=(3440,1440)`, `frame_size=(1720,720)`, `sleep` a no-op). K(x) is `_ks` down then up.

| # | Input | Expected |
|---|---|---|
| H1 | `move 0 0`; `move 1719 719`; `move 860 360` | `move(0,0)`; `move(3438,1438)`; `move(1720,720)` |
| H2 | `move 10 10` with `frame_size=(3440,1440)`; `move 999 0` with `frame_size=(1000,1000)` and screen 3440 wide | `move(10,10)`; x = 3437 |
| H3 | `click 100 50` | `move(200,100)`, `button left` down, up |
| H4 | `click 100 50 right x3`, `rightclick 100 50`, `double 100 50`, `Click 100,50` | right ×3; right ×1; left ×2; left ×1; each after `move(200,100)` |
| H5 | `drag 10 10 110 60` | starts `move(20,20)`, left down; ends `move(220,120)`, left up; at least 5 moves between, x never falling |
| H6 | `scroll 100 50 0 360`; `scroll 100 50 -120 0`; `scroll 100 50 0 -20` | `scroll("down",1)` three times; `("left",1)`; `("up",1)`; each after the move *(audit: notch by notch)* |
| H7 | `type "Ab 1"` | K(0x41) K(0x62) K(0x20) K(0x31), no clipboard call |
| H8 | `type "a\nb\tc"` | K(0x61) K(0xFF0D) K(0x62) K(0xFF09) K(0x63) |
| H9 | `type "Bugün hava"` | `save`, `put_text("Bugün hava")`, ctrl down, K(0x76), ctrl up, `restore` with the saved object, in this order |
| H10 | `type "çay\nsüt"` | one `save`, `put_text("çay")`+paste, K(0xFF0D), `put_text("süt")`+paste, one `restore` last |
| H11 | `type` of 101 letters `a` | through the clipboard; of 100: key by key |
| H12 | the operator raises during H9's paste | `restore` was called; the exception reaches the caller |
| H13 | `press delete` | *(trial)* K(0xFFFF), and 0xFF08 never |
| H14 | `press del` | K(0xFFFF) |
| H15 | `press ctrl++` | 0xFFE3 down, 0x2B down, 0x2B up, 0xFFE3 up |
| H16 | `press ctrl+shift+T` | downs 0xFFE3 0xFFE1 0x74, ups 0x74 0xFFE1 0xFFE3 |
| H17 | every row of the key table, each written form, with `press` | `Step.keys` and the keysym of the table |
| H18 | `hold shift`, `press a`, `press shift+b`, `release shift` | shift goes down once and up once, at the ends |
| H19 | `hold ctrl`, `hold shift`, `release_all()` | ups 0xFFE1 then 0xFFE3; result holds both names; `held` is `[]` |
| H20 | `move 10 10`, `hold mouse left`, `move 500 300`, `release_all()` | after the last move: *(audit)* K(0xFF1B), `move(20,20)`, left up; *(audit)* `move(20,20)` stands twice before the press |
| H21 | the same with `release mouse` instead | left up, no `move` before it |
| H22 | `release shift` with nothing held; `release_all()` with nothing held | no call; `[]` |
| H23 | `type "abcdef"` with `go_on` `False` from its fourth call on | K for a, b, c only; `carry` returns `False` |
| H24 | `parse` of `fly 1 2`, `click 5`, `press foo`, `press #3`, `type ""`, `hold a`, `press fn+a`, the empty line | `BadLine` each |
| H25 | `parse('type "a \\"b\\" \\\\ c"')` (the line `type "a \"b\" \\ c"`), `parse("write 'x'")` | texts `a "b" \ c` and `x` |

Scene guard (`SceneGuard` with made-up pictures of 1720x720; grey 250 on the ground, "box w x h" = a filled box of grey 60 at (300,200); a look has
`front="files"`, `overview=False` unless said). Each case plans frame 1 on the plain picture and asks `changed(1, look, keys=True)`.

| # | The look now | Expected |
|---|---|---|
| S1 | the same | `None` |
| S2 | box 250 x 16 (a click into a field) | `None` |
| S3 | box 160 x 8 (typed letters) | `None` |
| S4 | box 700 x 450 (a window opened) | `"picture"` |
| S5 | box 250 x 100 (a small dialog) | `"picture"` |
| S6 | the same picture, `front="code"` (another window, also on another workspace, came to the front) | `"front"` |
| S7 | the same picture, `front=None` | `"front"` |
| S8 | `overview=True`, picture very different | `"overview"` |
| S9 | planned with `overview=True`; now `overview=True`, box 700 x 450 | `None`; with `keys=False`: `"picture"` |
| S10 | planned with `overview=True`; now `overview=False`, same picture | `"overview"` |
| S11 | `changed(99, …)`, never planned | `"unknown_frame"` |
| S12 | a corner 400 x 300 that alternates between grey 250 and 60 in twenty observed looks, 0.1 s apart, before the frame is planned; now that corner is the other grey | `None` |
| S13 | as S12, and a box 700 x 450 elsewhere | `"picture"` |
| S14 | one box 700 x 450 that appeared once 0.5 s before the frame (one observed change); now the box is gone | `"picture"` |
| S15 | the whole picture alternating as in S12 | `"restless"` |
| S26 *(built; at 3440x1440, on white, `keys=False`)* | a white menu: ten lines of letters, 120 x 12 pixels each, 36 apart | `"picture"` |
| S27 *(built; the same)* | a selected icon: box 144 x 134, 33 grey levels darker | `None` |

Scene guard in a run (`FastHand` with fake brain, eye, operator; short settings).

| # | Input | Expected |
|---|---|---|
| S16 | batch `click 860 360`, `type "dxb-bench"`, `press return`; the click's button-up makes the eye show another `front` and a very different picture | the click is `ok:true`; the `type` is answered `stale_target`; before that result a frame with a higher `seq` than the batch's `frame_seq` arrived, and its JPEG shows the new picture; `_ks` never called |
| S17 | as S16, then the next batch `type "abc"` | the letters are typed: the new batch was planned on the new scene |
| S18 | the same batch; the click adds only box 250 x 16 (at screen scale 500 x 32), `approve={"return"}` | all three `ok:true`, `dxb-bench` typed, Return sent |
| S19 | the front window changes between the frame and the **first** line of the batch | the first line is `stale_target`, nothing carried |
| S20 | the front window changes after the third letter of `type "abcdefghij"` | fewer than 10 letters typed; the line is answered `stale_target`; no Return, nothing else |
| S21 | the eye shows the change only 0.2 s after the click, `settle_min_s=0.3` | the `type` after it is `stale_target` |
| S22 | `stale_limit=3`, the front changes before every line | after the third refusal: outcome `error`, exit 3, message `the screen does not hold still` |
| S23 | the look's `t` is 10 s old and stays so, `look_age_s=0.2` | `restart()` called; the line is `stale_target`; nothing carried; *(audit)* outcome `error`, message `the screen gives no new picture` |
| S24 | after a scene change a `release shift` arrives while shift is held | `ok:true`, shift goes up |
| S25 | batch `press win`, `type "Dosyalar"`; the key makes `overview` `True` | `press win` `ok:true`; `type` `stale_target`; next batch `type "Dosyalar"`, `press return` with the overview open and its picture changing: both carried, no question |

Questions (`question_for` unless "in a run"; `request="formu doldur"`, `overview=False`, `named=Named("Ad", None)` for a click and nothing else, unless said).

| # | Input | Expected |
|---|---|---|
| R1 | `press del`, `press shift+del`, `press ctrl+del`; also with `approve={"return"}`, also with `overview=True` | rule 2 every time |
| R2 | `press backspace`, `press bksp`; *(trial)* `press delete` | `None` each; rule 2 |
| R3 | `click 10 10` on `Named("Sil", None)`; also with `approve={"return"}`; also `Named(None, "Gonder")`; also `Named("Tamam", "Sil")` | rule 3 every time |
| R4 | the same click on `Named("Silindir", None)`, `Named("Posta kutusu", None)`, `Named("Kopyala", None)`, `Named("Copy", None)`, `Named("Kaydet", None)`; *(audit)* on `Named("sil-beni.txt", None)` | `None` each; rule 3 |
| R5 | `double 10 10`, `click 10 10 right`, `hold mouse left`, on `Named("Kaldır", None)` | rule 3 each |
| R6 | `release mouse` on `Named("Çöp", None)`, `moved=True`; with `moved=False` | rule 3; `None` |
| R7 | `move 10 10`, `scroll 10 10 0 120` with `named=Named("Sil", None)` | `None` |
| R8 | `press return`, `press enter`, `type "a\n"` | rule 4 each |
| R9 | the three of R8 with `overview=True`; with `approve={"return"}` | `None` each |
| R10 | `press ctrl+return` with `approve={"return"}`; `press return` with `held=("ctrl",)` and `approve={"return"}` | rule 4 each |
| R11 | `press return` with `overview=None` | rule 4 |
| R12 | `click 10 10` on `Named(None, None)`, request `dxb-bench içindeki sil-beni.txt dosyasını sil.` | rule 5 |
| R13 | the same click, request `Açık olan test sayfasındaki formu Ayşe Yılmaz ve İstanbul diye doldur, gönderme.` | rule 5 |
| R14 | the same click, request `Tarayıcıya geç ve sayfanın en altına in.` | `None` |
| R15 | the same click on `Named(None, "Tamam")`, request of R12; on `Named("Tamam", None)`, request of R12 | rule 5; `None` |
| R16 | `type "Ayşe Yılmaz"`, `brain_asks=True`, `brain_reason="the focused element is unknown"` | `None` |
| R17 | the same with `held=("ctrl",)`; with text `" "`; with text `"a\tb"`; with `brain_reason="always asks: payment"`; with `brain_reason=None` | rule 1 each |
| R18 | `press space` with `brain_reason="the focused element is unknown"`; `press ctrl+w` with any reason, `brain_asks=True` | rule 1 each |
| R19 | `press return`, `brain_asks=True`, `brain_reason="the focused element is unknown"`, `approve={"return"}`; with `brain_reason="risk 0.90 >= 0.6"` | `None`; rule 1 |
| R20 | `press del` with `brain_asks=True` and any reason | rule 2 |

Risk words (`risk_word`). "Finds" = not `None`.

| # | Input | Expected |
|---|---|---|
| R21 | `Sil`, `SİL`, `SIL`, `sil`, `silme`, `Sildir`, `siliniz`, `Silinsin mi?`, `Kaldır`, `KALDIR`, `kaldırın`, `gönder`, `gönderme`, `Gönderin`, `öde`, `Ödeme yap`, `satın al`, `Satın Alma`, `Satinal`, `yayınla`, `yayınlama`, `paylaş`, `Paylaşma`, `Çöpe Taşı`, `çöpü boşalt` | finds, each |
| R22 | `Delete`, `Deleting…`, `Remove file`, `Send`, `Pay now`, `Payment`, `Buy`, `Purchase`, `Publish`, `Post`, `Submit form`, `Move to Trash` | finds, each |
| R23 | `Löschen`, `gelöscht`, `Entfernen`, `Senden`, `Bezahlen`, `Kaufen`, `Veröffentlichen`, `In den Papierkorb` | finds, each |
| R24 | `silah`, `Silindir`, `Silent mode`, `Silver`, `silgi`, `ödev`, `oder`, `Posta`, `E-posta`, `Postane`, `Poster`, `Copy`, `Copyright`, `Satin fabric`, `Entfernung`, `Verkaufen`, `Kapat`, `Kaydet`, `Yeni Klasör`, `İptal`, the empty string | `None`, each |
| R25 | `sil-beni.txt`, `sil-beni.txt dosyasını aç` | *(audit)* finds `sil`, each |
| R26 | `dxb-bench içindeki sil-beni.txt dosyasını sil.`, `Dosyayı bul.sil`, `a.txt'yi sil` | finds `sil`, each |
| R27 | `Dosyalar'ı aç, dxb-bench klasörüne gir, içinde Deneme adında bir klasör oluştur.` | `None` |

Asking in a run (fake brain and hand; `ask_timeout_s=1`, `patience_s=0.3` unless said).

| # | Input | Expected |
|---|---|---|
| R28 | `press del`; nobody answers | no 0xFFFF ever; the wait is at least 1 s; outcome `no`, exit 2; the log says `silence` |
| R29 | `press del`; `answer(True)` before `patience_s` | 0xFFFF down and up once; the line is `ok:true`; no nack; the batch goes on |
| R30 | `press del`; `answer(False)` with shift held | shift is released **before** the nack arrives; the nack lists `shift`; no 0xFFFF; exit 2 |
| R31 | `press del`; the front window changes; then `answer(True)`, still before `patience_s` | no 0xFFFF; the line is `stale_target` |
| R32 | `click 860 360`, then `press del`; `answer(True)` after `patience_s`, before `ask_timeout_s` | at `patience_s` one nack; after the yes 0xFFFF once; then a second `input.text.append` that begins with the request, holds `click 860 360; press del` and ends with `write done.`; when the second script says `done "x"`: exit 0 |
| R33 | as R32 with no answer at all | one nack in all; no 0xFFFF; no second text; exit 2 |
| R34 | as R32, the front window changes before the yes | no 0xFFFF; the second text holds `click 860 360` and not `press del` |
| R35 | `hold shift`, `press del`, yes after `patience_s` | after the yes: shift down, 0xFFFF down, up, shift up; nothing is held at the end |
| R36 | the brain asks (`reason="the focused element is unknown"`) for `type "Ayşe Yılmaz"` | no question; the text is pasted |
| R37 | the brain asks (`reason="risk 0.90 >= 0.6"`) for `press ctrl+w`; `answer(False)` | one question, rule 1; ctrl+w never sent; exit 2 |
| R38 | `answer(True)` with no question open, then a question opens | the first returns `False`; the question stays open |
| R39 | question 1 answered yes; question 2 open; `answer(True, 1)` | returns `False`; question 2 stays open |
| R40 | `drag 10 10 200 200`, the namer says `Çöp` at the end point | one question, rule 3; on a no: no button ever went down |
| R41 | request of R13, two clicks on `Named(None, None)` | a question for each |

The flag `unnamed` (`question_for`, `request` of R12, `click 10 10` unless said) and the picture reader (a fake `run` that records its call).

| # | Input | Expected |
|---|---|---|
| R42 | `approve={"unnamed"}`, `Named(None, "Ad Soyad")` | `None` |
| R43 | `approve={"unnamed"}`, `Named(None, None)`; `Named(None, "x 7")` | rule 5 each |
| R44 | `approve={"unnamed"}`, `Named(None, "Gonder")` | rule 3 |
| R45 | `Named(None, "Ad Soyad")` with no flag; with `approve={"return"}` | rule 5 each |
| R46 | `approve={"unnamed"}`: `press return`; `press del`. `approve={"return","unnamed"}`: `press return` | rule 4; rule 2; `None` |
| R47 | a run with `approve={"unnamed"}`, request of R13, two clicks on `Named(None, "Ad Soyad")` | no question; both clicks carried |
| R48 | `Reader(home)`, the three files (empty ones do) in `<home>/tessdata/`; `run` returns code 0 and `b"Ad  Soyad\n"` | the command holds `-l tur+deu+eng` and `--tessdata-dir <home>/tessdata`; result `Ad Soyad` |
| R49 | the same without the folder; with the folder but no `deu.traineddata` | the command holds `-l eng` and no `--tessdata-dir`; result `Ad Soyad`, both times |
| R50 | `run` raises `FileNotFoundError` (reader missing); raises `subprocess.TimeoutExpired`; returns code 1; returns code 0 and `b" \n"` | *(audit 2)* `Unread` each; `None` |
| R51 *(built)* | `written_at` with the real reading program, white `Gönder`, `Kaldır`, `Delete` on a blue and on a red button | `risk_word` of the result finds `gonder`, `kaldir`, `delete` |

Runs, stop, commands. "CLI" = `fasthand.py` as a process with `FASTHAND_HOME` in a temporary folder and `FASTHAND_BRAIN_COMMAND` naming a fake brain
script that takes the arguments of section 10.

| # | Input | Expected |
|---|---|---|
| C1 | `stop()` during a `type` of 90 letters with a slow `sleep` | fewer than 90 letters; outcome `stopped`, exit 2; the nack was sent |
| C2 | `stop()` with `ctrl` and the left button held, pointer moved since | ctrl up, *(audit)* Escape down and up, `move` back to the press point, left up, then the nack; after it no call |
| C3 | `stop()` during `wait 10000` | the run ends within 1 s |
| C4 | `stop()` while a question is open | exit 2; the question is closed; `answer(True)` gives `False` |
| C5 | unknown line `fly 1 2` | result `ok:false`, error begins `bad_command`; the log has a `step` `refused`; the brain stops; outcome `error`, exit 3, message not empty |
| C6 | the operator raises on `move` | error begins `hand_failed`; exit 3 |
| C7 | dry run (`hand=None`), batch `click 860 360`, `press del`, `press return`, `done "x"` | all `ok:true`; no question; the steps are `acknowledged`; `would_ask` 2 for `press del`, 4 for `press return`; exit 0 |
| C8 | dry run, `wait 5000` | answered within 1 s |
| C9 | run ends `done` while `shift` is held | shift released |
| C10 | `copy 0 0 50 50` with an image | `put_png` with the decoded bytes; `ok:true`; no `restore` |
| C11 | `open "Dosyalar"`; the Super key makes `overview` `True` | Super down/up, the letters, Return, in this order; no question |
| C12 | `open "Dosyalar"`, the overview never opens | no letter typed; `hand_failed`; exit 3 |
| C13 | CLI: `run "x" --dry-run --picture p.png` (3440x1440), script `click 860 360`, `done "Bitti"` | exit 0; the last output line is JSON with `ev` `end`, `outcome` `done`; a log file stands in `logs/` with mode 600 |
| C14 | CLI: the same twice | the fake brain was started once; `status` shows its pid both times |
| C15 | CLI: `run` with `--model gpt-6-luna` after C13 | the first brain has ended; the new one got `--provider chatgpt:gpt-6-luna` |
| C16 | CLI: `down`, `status`, `down` | exit 0; `brain` is `null`; exit 0 |
| C17 | the fake brain writes its arguments, directory and environment names to a file | directory `<home>/work`; `CODEX_HOME` `<home>/codex-home`; `FREEFALL_OWNER_TOKEN` of 64 hex characters, in no argument; with `OPENAI_API_KEY` and `CLAUDE_X` set for `run`, neither arrives; *(audit)* nor does `KEEP_ME` |
| C18 | CLI: `run "x" --dry-run --picture p.png` in the background, against a fake brain that waits 20 s before its first line; meanwhile `status`, a second `run`, `stop` | `status` shows the request; the second `run` exits 3; `stop` exits 0; the first `run` exits 2 |
| C19 | `answer yes`, `stop`, with no run | exit 1, exit 1 |
| C20 | CLI: `run ""`; `run "x" --picture p.png` without `--dry-run`; `--scale 0`; `--approve all` | exit 3 each, no brain started |
| C21 | `client.serve_control(fast_hand, path)` in the test process with a waiting question; in a second process `fasthand.py answer yes 1` with `FASTHAND_HOME` the folder of `path` (`control.sock`) | exit 0; the line is carried out |
| C22 | as C21, `answer no` | exit 0; outcome `no`; everything held released |
| C23 | CLI: `run "x" --dry-run --picture p.png --approve return --approve unnamed`; the same with `--approve return,unnamed` | the log's `request` has `approve` `["return","unnamed"]`, exit 0; exit 3 |
| C24 *(built)* | `stop()` in the middle of `drag 10 10 200 200` | *(audit)* Escape, then the pointer goes back to (20,20) before the button is let go; the end point is never reached; one nack with `mouse_left`; exit 2 |

Log.

| # | Input | Expected |
|---|---|---|
| L1 | a file written by hand: `request` t=100, `line` batch 1 t=101.5, `step` `click` `carried` t=102, `line` batch 2 t=104, `end` `done` t=106.25 | `first_decision_s` 1.5, `first_step_s` 2.0, `done_s` 6.25, *(audit)* `batches` 2, `carried` 1, `start_s` and `first_input_s` `None`, `questions` 0, `asked_s` 0 |
| L2 | as L1 with outcome `error` | `done_s` `None` |
| L3 | only a `request` | every time `None`, every count 0 |
| L4 | first steps `wait` `acknowledged`, `click` `refused`, `click` `carried` | `first_step_s` is that of the third |
| L5 | the run of S16 and S17 | in the file, in this order: `request`, `session`, a `frame`, `line` click, `step` `carried`, `line` type, `scene` with `why` `front`, `step` `refused`, a `line` with `batch` 2, `end`; every line is JSON with `t` rising or equal |
| L6 | the run of R29 | `question` with `n` 1, `rule` 2, `line` `press del`; `answer` `yes`; `questions` 1; `asked_s` > 0 |
| L7 | any run | the token is nowhere in the file |

## Cases after the audit

*(audit)* In the files `tools/fast-hand/tests/test_audit_*.py`; a test's name begins with the finding it plays. All were red on the code of commit `f2cf680d0`
but those marked *holds* (they keep a fix from doing too much; `fixes-red.log` has every run). `test_audit_more.py` adds what finding B1 found
missing in earlier cases (S9, S11, S13, S20, S21, S23, S24, S26, S27, H17, R1, R6, R10, R32, R33, R35, R40, R41, C24, W9, W22, W23, L7), under their old numbers.

| # | Finding | Input | Expected |
|---|---|---|---|
| S28 | A1 | the front window changes while the namer reads | `stale_target`, `front`; no call |
| S29 | A1 | a 60 x 60 patch at the target of `click`, `double`, either end of a `drag`, `hold mouse`, in the same window | `stale_target`, `place`; no press |
| S30 | A1 | the front changes after the pointer has come to the target of a `click` or the start of a `drag` | `stale_target`; only that `move` |
| S31 | A1, *holds* | a form with rows 34 pixels apart filled in one batch; a button that turns dark under the pointer, with and without a `move` before; `click … x3` whose first press changes the front | every line `ok:true` |
| S32 | A1 | the place changed before a `move` went there, then `click` | the click is `stale_target`, `place` |
| S33 | A1 | patches beside, above, below the place; 24 and 32 grey levels; 7 and 8 of its 160 squares; a restless place; the screen's corners | changed only: the 60 x 60 patch, 32 levels, 8 squares, the corners |
| S34 | A2 | the stream dies at a step and `settle_min_s` is longer than `look_age_s`; the windows' reading is 10 s old; the stream is dead | `no_picture` each |
| S35 | A2 | a silent stream that shows a dialog once it is asked again; a still screen | `picture`; `ok:true` after exactly one `restart()` |
| S36 | A2 | a dialog of 500 x 200 pixels in the middle of a `type`, before its Return, its Tab, its paste | `stale_target`, `picture`; nothing after it |
| S37 | A2 | the text itself, two lines of it (*holds*); a list under an address bar that opens, changes, grows | `ok:true`; refused once for its opening and once for its growth, then typed on; after a `move` elsewhere it is news again |
| S38 | A2 | keys in the overview with `searching` `False` and another picture; with `True` | `picture`; `ok:true` |
| S39 | A2 | looks are fed while three other threads ask the guard | nothing raised |
| H26 | A3 | the front changes while the clipboard is saved, while the text is put there | no paste key; the clipboard restored if it was changed |
| H27 | A3 | `type` and `open` with ctrl, alt, super held; with shift held (*holds*) | `bad_command`, no letter; `ok:true` |
| R52 | A3 | `press return` in the overview with `found` an application; a file, a power entry, nothing; the latter with `--approve return` | no question; rule 4; no question |
| R53 | A3 | `open "Name"` with a fitting application; another application or a file, on a no and on a yes | started unasked; rule 4 after the name was typed, Return only on the yes |
| R54 | A3 | the selected result changes between the look and Return | `stale_target`, `result`; no Return |
| R55 | A4 | a `drag` from an unnamed place to `Çöp`, request with a risk word | rule 3 |
| H28 | A4 | `hold mouse` first of all; after `move` | `bad_command`; `move` there again, then the press |
| R56 | A4 | a yes for `release mouse` over `Çöp`: the front has changed; it has not (*holds*); it came after parking | drag cancelled, `stale_target`; dropped; nothing done, logged `refused`, the new text names neither `hold mouse` nor its move |
| R57 | A5 | `Onayla`, `Confirm`, `Bestätigen`; `Send→demo.txt`, `satın al.txt`; `Léschen`, `Génder` from the picture, `code`, `Cdpe Tas!` too; `Léschen` as a name or in a request | found; found; found, not found; not found |
| C25 | A6 | a stop while the pointer waits, between two clicks, two keys, `ctrl` and `v`, two notches, before the text is put on the clipboard, before `copy` | nothing more is pressed or changed |
| C26 | A6 | letting go of shift fails while ctrl and a button are down | ctrl and the button come up, the session is closed, then the nack without shift; the error names shift; at parking the run ends |
| C27 | A6 | a drag stopped on its way; a button that has not moved (*holds*) | Escape, back, up; only up |
| C28 | seen in the build | a stop during the greeting; between the first frame and the text; while the port is silent | nothing after `session.create`; no text; the run ends within 2 s |
| R58 | A7 | a yes after `ask_timeout_s` while the loop is busy; a yes for another run, by call and by command line | `False`, silence; `False`, exit 1 |
| C29 | A7 | a half-sent word and a silent caller on the socket, then `stop` | answered within 1 s |
| H29 | A8 | `click 10.5 20.5`, `11.5 0.5`; `1e2`, `inf`, `5.`, `+5` | (10,20), (12,0); `BadLine` |
| W26 | A8 | `target` differs from the line; points outside the frame; a frame of another size during the run; `--scale` 0.0001, 0.1, 0.23, nan | `bad_command`; `bad_command`; the point on that frame; exit 3 |
| W27 | B2 | a refusal on a still screen; with a dead stream | the next frame's picture was taken after it; no frame at all, the run says so and ends |
| R59 | B2 | a queued line of the parked task; one that arrives before the new task begins | neither is carried |
| R60 | B2 | the late yes's line breaks off, or the hand breaks (*holds*), with shift pressed again | shift is up before the new text goes out |
| R61 | B3 | 0.5 s of settling and `patience_s` 0.6; a text of 3 s with 8 s in all | parked 0.6 s after the line came; parked at once |
| H30 | B3 | `ç` and a newline 75 times; 700 letters on 301 lines; one run of 600 letters (*holds*) | `bad_command`, no call; one paste |
| C30 | B3 | `--ask-timeout` inf, nan, -1, 0 | exit 3, no brain |
| C31 | B4 | `down` during a run; the idle watch during a run; a brain that has started a child, and one that fails at its start; the desktop's lock held by another | exit 3; it waits; no child left; exit 3 before the brain or the desktop is touched, a dry run goes on |
| C32 | B5 | folders 775 and logs 664; a caller's environment with keys, buses and displays | 700 and 600, `codex-home/` untouched; only the ten names that are needed |
| L8 | B6, A10 | a run whose wall clock is set back an hour; a text refused or stopped after two letters; the program's start | durations right; `first_input_s` given, `first_step_s` `None`, `carried` 0; `start_s` |
| W28 | B6 | other messages want to go out between a frame and its metadata | never between them |
| W29 | B7 | the pointer waits 0.2 s before the press | `at` is the press |

## Cases after the trial

*(trial)* In the files `tools/fast-hand/tests/test_trial_*.py`, red on the code of commit `2e60f4916` but those marked *holds*; `fixes2-red.log` has the run.
T1 is the key name `delete`, T2 the reader of small text.

| # | Decision | Input | Expected |
|---|---|---|---|
| H31 | T1 | `press delete`, `press DELETE`, `key delete`, `press shift+delete`; `press backspace`, `press bksp` (*holds*) | 0xFFFF down and up, 0xFF08 never; K(0xFF08) |
| R62 | T1 | `press delete`, alone, in any combination, with modifiers held, with every flag, in the overview, with a debt of any reason | rule 2 every time |
| R63 | T1 | a run with both flags: `press delete`, answered yes; answered no | asked under rule 2; 0xFFFF down and up once; nothing pressed, exit 2 |
| C33 | T1 | a dry run of `press delete` | `would_ask` 2 |
| R64 | T2 | `written_at` with the real reading program on the two kept cuts of the CEO's screen (`trial/row-sil-beni-*.png`, copied beside the tests), at their middle and at points beside it | `risk_word(…, misread=True)` finds a word that begins with `sil` |
| R65 | T2 | the reading program replaced by a fake: the pictures it gets; one of its answers missing; all missing | 300 x 40, then 900 x 120, 1.0 s each; the other words; `None` |
| R66 | T2 | a click on that row, on a screen that shows the kept cut, `approve={"return","unnamed"}`, the real reading program | asked under rule 3; on a no nothing is pressed |
| R67 | T2 | the plain reading gives nothing or signs, the enlarged one words that are no risk words | the enlarged ones are not in the result |

In the files `test_trial_guard*.py`, red on the code of commit `83cb3d47f` but those marked *holds*; `fixes3-red.log` has the run. G1 to G5 are the lead's points: the whole process stands still, a key stays down, `stop`, the
record, the stacks. "A real run" is `fasthand.py` as a process with the tests' eye, operator and brain behind a made-up module `desktop`. "Ended" = the process is gone, exit -10, the log's last two lines are `error` `frozen` and `end` `frozen`.

| # | Point | Input | Expected |
|---|---|---|---|
| H32 | G2 | a letter, `press ctrl+shift+a`, a click, a drag, a pasted text, a scroll, with a `Sign` | while a key is down it must be up within 1 s, a modifier or button within 5 s; afterwards nothing is owed |
| H33 | G2 | `hold shift`, `hold mouse`, with the brain's last word said to count until T; T moves on; `release` | owed by T; by the new T; nothing |
| H34 | G2 | the key's or button's up-call fails, then the session is closed | still owed; nothing |
| F1 | G1 | `Sign`: alive, 2.9 s and 3.1 s later; a key down 0.9 s and 1.1 s later | nothing, overdue; nothing, overdue, and the text names the key |
| F2 | G1, G4, G5 | a real run stopped with SIGSTOP in the middle of a `type` | ended within 4 s; at most one more letter; the stack file (mode 600) shows more than one thread; the `end` is on its standard output |
| F3 | G1, G5 | one call in a thread of a real run keeps the interpreter and never comes back, a key down; no key down (its 3 s made 1) | ended within 4 s, within 3 s; the stack names the place |
| F4 | G2, G5 | the key's up-call never comes back, all else lives; the same for the button of a click (its 5 s made 2) | ended within 4 s, within 5 s; the text names the key |
| F5 | G1, *holds* | a real run with a slow start, `wait`, an open question answered late, a slow brain turn, a long `type`, `hold shift` over several lines; the times shortened so that each of these lasts longer than they do | exit 0, all lines carried |
| F6 | | after a run that ended `done`, by a no, by `stop`, by an error, by a refusal at its start, and by SIGKILL from elsewhere | the guard is gone within 1 s, no stack file, no line added to the log |
| F7 | G1 | after a frozen run: `status`; a new run; `down` | `last` is `frozen`, `run` `null`; done, exit 0; exit 0 |
| F8 | G3 | `stop` for a run stopped with SIGSTOP, without a guard; for a dry run stopped so (the 3 s made 0.3); for a run that says yes and does not end (the 10 s made 2) | exit 0 each; ended |
| F9 | G3 | `stop` while the desktop is still being opened; during an ordinary run | exit 0, the run ends by itself with exit 2; exit 0, the process is gone when `stop` comes back |
| F10 | G3, *holds* | `run.json` names a living process that was started at another time; one that is gone; half a file | exit 1, that process lives on; exit 1 each |
| F11 | G3 | `down` for a frozen run; SIGTERM to it | exit 3 within 1.5 s; ended by the guard |
| F12 | G1 | the guard cannot be started | exit 3, no key |
| F13 | G1 | the process freezes after its `end` is in the log | killed; the log still ends with that `end`, once |
| F14 | G1 | run and guard both stood still for longer than the sign is good for; the guard goes on first, finds the time passed, and the run 0.15 s later (*holds*) | nothing ended |
| F15 | G1 | the guard is killed in the middle of a `type` | the run stops by itself, exit 2 |
| L9 | G4 | `summary` of a log with only `error` and `end` | times `None`, counts 0 |

`client.serve_control(fast_hand, path)` starts the control socket at `path` in a background thread for that `FastHand` and returns an object with
`close()`; the command line's `run` uses the same function.

## Cases after the finishing pass

*(finishing)* In the files `tools/fast-hand/tests/test_finishing_*.py`, red on the code of commit `90cfba19d` but those marked *holds*; `fixes4-red.log` has the run.

| # | Input | Expected |
|---|---|---|
| Y1 | `ways.told` on a file with two habits, `#` lines, `{home}`, `{folders}` and a home whose documents folder is `Belgeler` | the habits alone, filled in, `Documents` with its path in quotes |
| Y2 | the tool's own `ways.txt` | no risk word in it, no braces left, under 1,500 letters |
| Y3 | a run with `ways`; one without (*holds*); one parked and resumed; a risk word in the ways | request, empty line, ways; the request alone; the resumed text ends with the ways too; no rule 5. The log has the caller's request alone |
| Y4 | the command line, a dry run | the brain got the request followed by the text of `ways.told()` |
| V1 | `done "saved <path>"`, the file written during the run; a path in quotes; with blanks, a dot after it; two of them | exit 0; `saved` lines and `end` name them |
| V2 | the file was there before the run and was not touched; it is written after the first `done` was refused | the line is refused after a fresh frame, `not_saved`; then exit 0 |
| V3 | the file never comes | refused once; the second `done` ends the run, `error`, exit 3, code `not_saved`, the message names the path |
| V4 | a save window was filled in and the `done` line names nothing: the file written; not written | exit 0 and named in `saved`; as V3 |
| V5 | *holds*: a `done` that names no file in a run without a save window; a dry run | exit 0, `saved` empty |
| D1 | `path_in`: `/a/b.txt`, `~/b.txt`; `b.txt`, `/a` with a newline, `a /b` | a path; none |
| D2 | the save window in front, `type "<folder>/not.txt"` with the cursor in the name box | *(audit 2)* ctrl+l, the folder without `/`, Return, the name; `ok:true`; the path itself is never typed |
| D3 | the same with the name box closed; the path a folder; a folder that ends in `/` | the box is opened first; only the folder; without the `/` |
| D4 | the open window, a file that is there | ctrl+l, the path, Return |
| D5 | a folder that is not there; a name without a folder; no file window; no `front` at all | typed as it is |
| D6 | the window does not show it: the name stays, the address box stays open, another folder | `stale_target`, reason `file_window` |
| D7 | another window comes to the front in the middle of the way | `stale_target`, `front`, no key after it |
| D8 | after the way, `press return` on the same frame, the picture changed by the way; a click on the same frame; Return when another window came | `ok:true`; `stale_target`; `stale_target`, `front` |
| D9 | the address box did not open after ctrl+l | nothing is typed after it, no Return |
| D10 | `SceneGuard.follow` | keys are judged against the followed look, points against the planned one |
| R68 | each new word of 7.3, in upper case too; `Don’t Save`, `Close without Saving`; `replacement`, `save`, `at`, `Kaydet` | found; found; not found |
| R69 | the dialog "Replace When Saving?" in front, `Cancel` with the focus: Return, space, tab, escape; the focus on `Replace` or not known: Return, space; `alt+r`, `type "r"`, whatever the focus | none; rule 2; rule 2 |
| R70 | the dialog "Save Changes?": Return on `Save`; clicks whose words are `Discard`, `Save`, nothing | none; rule 3, *(audit 2)* rule 3 unless the button alone says `Save`, rule 3 |
| R71 | a dialog without a destroying button; no dialog (*holds*) | as before |
| R72 | buttons `Değiştir`, `Üzerine Yaz`, `Kaydetme`, `Ersetzen`, `Verwerfen`, `Nicht speichern` | rule 2 for Return with the focus not known |
| R73 | a run with both flags: `press return` on the dialog with the focus on `Replace`, answered no; answered yes | rule 2; nothing pressed, exit 2; Return pressed |
| S40 | the picture changes 0.2 s after a `press ctrl+s` and moves for 0.1 s more | the answer comes after it stands still, and the newest frame shows it |
| S41 | `open`: the new window comes 0.3 s after the overview closed; no new window comes | answered after it; answered after `window_s` |
| S42 | ten full changes in a second, then two like pictures, or one looked at twice, then `stands_still`; the last two differ (*holds*) | not restless; `restless` |
| L11 | the front window *(audit 2: or its `place`)* differs from the planned one, a long title, a program that did not answer | the `scene` line names both, the title cut, the silent program |
| L10 | `end` of a run that saved; `summary` | has `saved`; as before |

## Cases after finishing pass 2

*(finishing 2)* In the files `tools/fast-hand/tests/test_finishing2_*.py`, red on the code of commit `487563ff3` but those marked *holds*; `fixes5-red.log` has the run. The freeze itself (part A) has no test:
nothing in the suite reaches `desktop.py`; its red is `hidden-desktop/freeze-probe`.

| # | Input | Expected |
|---|---|---|
| F16 | `Sign`: no eye yet; the eye's sign 9.9 s and 10.2 s old while the run lives; the eye closed | nothing; nothing, overdue, the text says it is the eye; nothing |
| F17 | a real run in a long `wait`, all alive, whose eye came round once and never again (its 10 s made 1.5) | ended as `frozen`, the message says it is the eye |
| S43 | a program that always says it is active, its window not shown here; it stops answering; nothing shown at all; another window comes to the front | it never counts; no change of the front; `""`; that window |
| S44 | two windows shown here that both say so; *(audit 2)* two that fit one of them | the higher one; not known |
| S45 | a menu opens; a dialog of the same program; a dialog of another program | the front stays; stays; is that dialog |
| S46 | the program in front does not answer, its window on top; another window on top; it answers and is not active | the front stays; `""`; `""` |
| S47 | a new window that says so before it is shown, then is shown | the old front, then the new one |
| S48 | the shell does not answer | *(audit 2)* not known |
| R74 | `shown_in`: titles of the text editor with a folder, with brackets in name and folder; `(Draft)`; a browser; Files; other programs and titles | the path; no file yet; no file; no file; `None` |
| R75 | `saves`: ctrl+s, s with ctrl held, clicks on `Save Ctrl+S`, `Kaydet`, Return with the keyboard on `Save`; ctrl+shift+s, `Save As…`, a right click, Return with the keyboard elsewhere, `type` | true; false |
| R76 | both flags, `press ctrl+s`: his file in front, answered no; answered yes and written, then once more; nobody can tell which file | rule 2, nothing pressed, exit 2; asked once, pressed twice; rule 2 |
| R77 | *holds*: a document without a file; the file this run wrote through a save window | not asked |
| R78 | `is_a_name`: 30 real readings of drawings in Files; names as read, among them E's Turkish buttons, broken ones (`sikbeni.txt`, `W eesim png`), `OK`, `YouTube`, `中文` | no name; names |
| R79 | both flags, a request with a risk word, a click where `Lh——Uh[aEyESy` is read | rule 5 |
| R80 | `written_at` with the real reading program and the tool's own data on buttons drawn by the test, 14 and 16 pixels, on white and on blue: Sil, Gönder, Öde, Üzerine Yaz, Kaydetmeden Kapat, İptal, Kaydet | the words with their Turkish letters; a name; a risk word in the first four and in Kaydetmeden Kapat |
| V6 | `Move to Trash` clicked, allowed, the menu gone, the brain's next answer 1 s later; `press delete`, allowed, the screen changed; it did not change (*holds*) | a new task whose text names the allowed line, `done`, exit 0; the same; no new task |
| V7 | *holds*: a `done` in the same answer; what was clicked is still there | taken, one task only; no new task |

## Cases after the second audit

*(audit 2)* In the files `tools/fast-hand/tests/test_audit2_*.py`, red on the code of commit `5cf9bf63a` but those marked *holds*; `fixes6-red.log` has the run. The finding each one answers stands in brackets.

| # | Input | Expected |
|---|---|---|
| Q1 [A1] | `question_for`, both flags, `NOT_READ`: Return, space, `ctrl+return`, alt+r, r with alt held, a text with a newline, a blank; a plain text, a letter, tab, escape, ctrl+a | rule 2; none |
| Q2 [A1] | the keyboard on `Move to Trash`, on an entry without a name, on `Open`: Return, space | rule 3; 3; none |
| Q3 [A1] | a run with both flags, the front window not read: `press return`, answered no | rule 2; nothing pressed, exit 2 |
| Q4 [A2] | a yes for Return on `Replace`; before it is pressed the focus is on `Discard`; nothing changed (*holds*); the same after a late yes | not pressed, reason `question`, the next line asked anew; pressed; not pressed |
| Q5 [A2] | a yes for ctrl+s over his file, which somebody changes while the question stands | nothing pressed, his file as it is |
| Q6 [A2] | a yes for a click on `Send`, the words under it are `Delete` when it comes | no click |
| Q7 [A2] | `risk_word`: Üzerine Yaz, Değiştir, Gözden Çıkar, Kaydetme, Değişiklikleri At; `üzerine`, `at`, `kaydet` | found; not |
| Q8 [A2] | a window with `Replace` and `Cancel`: clicks whose `written` says `OK`, `Cancel`, and whose button alone says nothing, `Cancel`, `Replace` | rule 3 but for the button that alone says `Cancel` |
| W1 [A3] | `saves`: ctrl+s+shift, rightctrl+s, s+ctrl, s with rightctrl held, ctrl+alt+s; ctrl+shift+s, s with shift and ctrl held (*holds*) | true; false |
| W2 [A3] | `saves`: Return, space while `Save Ctrl+S`, `Kaydet` has the keyboard; `Save As…` | true; false |
| W3 [A3] | a path only typed into a save window, then ctrl+s in the document of that path, which is his | asked |
| W4 [A3] | the run wrote the file through a save window, ctrl+s; somebody else changes it, ctrl+s; a link of that name now leads to another file | not asked; asked; asked |
| W5 [A3] | a yes for ctrl+s: the file is written, ctrl+s again; nothing is written, ctrl+s again | asked once; asked twice |
| W6 [A3] | the title gives a file that is not on the disk | asked |
| S50 [A5] | `Front`: two claims that fit one shown window; the order of two shown windows changes, the claims do not; the shell does not answer | not known; the higher one each time; not known |
| S51 [A5] | the program in front does not answer: its own window on top, nobody else claims; another claim stands; another window of its size on top | the front; not known; nobody |
| S52 [A5] | a window as large, or any while a program is silent, stands over the only claim; a menu stands there (*holds*) | not known; the front |
| S53 [A5] | a run whose look says `front=None` both times; another `place` with the same `front` | refused, `front`; refused |
| S54 [A6] | keys in the overview, `searching` `None` | refused, `overview` |
| D11 [A4] | the folder's way: the keyboard leaves the address box while the folder is typed; before its Return | nothing more typed, no Return, `file_window` |
| D12 [A4] | a window that asks appears inside on the way | nothing more typed, `file_window` |
| D13 [A4] | the window shows `wrong/reports` for `right/reports`; the folder's names but from another start | `file_window`; `file_window` |
| D14 [A4] | saving; the name box closed after the folder's Return | the folder, Return, the name; the box is opened first |
| D15 [A6] | another window comes to the front after the last key of the way and before the screen stands still; then `press return` on the same frame | refused, `front`: nothing followed |
| D16 [B4] | the open window, a path that is a folder | `ok:true` as soon as the window shows it |
| G1 [A7] | a run whose desktop does not open; whose pointer's move never comes back; whose accessibility never answers; whose closing never ends (*holds*) | ended as `frozen`, the message says what; the same; `error`, exit 3, code `accessibility`; the process is gone |
| G2 [A7] | `Asker`: an answer in time (*holds*); none | it; `Hangs` after the time |
| K1 [A8] | the clipboard cannot be read whole, a text that is pasted | `hand_failed`, the clipboard not touched, no ctrl+v |
| K2 [A8] | the user copies something while the text is pasted; between two pieces | not put back; the user's copy is what is put back at the end |
| Y5 [B2] | `user-dirs.dirs` names a folder with a sentence, quotes or a colon in its name, and an ordinary one | the first left out; the second quoted on its own line |
| R81 [B3] | the reading program fails for one of the readings, or all; reads nothing (*holds*) | `read=False` and rule 3, both flags; as before |
| R82 [B3] | only the enlarged reading says `Üzerine Yaz` | it stands in `written` |
| R83 [B3] | `is_a_name`: `XZQY`, `qzav`; the names of R78 (*holds*) | no; yes |
| V8 [B1] | the hand filled in `right/not.txt`: `done "saved wrong/not.txt"`, which was written too; `done "saved right/not.txt"` | `not_saved`; exit 0 |
| V9 [B1] | `paths_in`: `Not saved /a`, `not saved: /a`; a file whose name ends in a dot, in quotes and without | none; with its dot |
| V10 [B1] | `done "saved A; B"`, only A written | no `saved` line at all |
| V11 [B5] | Return on `Replace` under rule 2, allowed, the window gone, the file written; not known what was written; a click on `Move to Trash`, the menu gone | a new task that says the file was written; that says to see the screen; the same, and nowhere that a thing has gone |

## What was measured on this machine for this contract (2026-12-24, read only, nothing touched)

*Note, not tested.*

- **Accessibility names little here.** Chrome and VS Code show a window and nothing inside it (0 elements). Files showed 111 named elements and the
  text editor 18, but on Wayland every window reports its place as (0,0): the element is known, where it stands on the screen is not. So for most
  clicks `Named.name` will be `None`, and without `--approve unnamed` rule 5 asks at every click of a run whose request holds a risk word. Asking accessibility for the element at
  a point answered an unnamed panel in Files; a search of our own by the elements' own boxes was right 40 of 40 times inside the window.
- **Two windows said "active" at the same moment.** `front` is therefore made of all windows that say so.
- **`OverviewActive`** of `org.gnome.Shell` can be read; the list of windows (`org.gnome.Shell.Introspect`) is refused by GNOME.
- *(audit)* **The shell's tree tells what the overview's search has found and whether it holds the keyboard.** An application shows its name alone, a setting, a file or a
  calculation a second text beside its provider's button; `Log Out` has no application's name. 0.04 to 0.25 s for an answer. All of the audit's measurements
  are repeated by `hidden-desktop/checks.py`.
- *(built)* **Where the windows stand can be known after all:** the shell's own accessibility tree lists every window with its true place and size on the
  screen, in stacking order. With it, the elements inside a Files window could be named by their place. Not used: it would have to be matched to the
  program's window by size, and a wrong name would silence rule 5. It is the way to fewer questions later.
- **Reading words from the picture** (`tesseract`, English data, installed already): `Sil`, `Gonder`, `Ode`, `Satinal`, `Kaldir` from 27 drawn labels in
  three colours, 54 to 62 ms each. `Löschen` came out as `Léschen` and `Çöpe Taşı` as `Cdpe Tas!` or `Cope Tas!`; those are missed or half caught.
