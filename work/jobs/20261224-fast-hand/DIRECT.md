# The fast hand, used by the CEO himself: contract

2026-12-24, by the master of the piece, before any code; 2.5 and the cases Z31 to Z34 added by the lead the same evening. It stands beside `CONTRACT.md` (the tool as it is, commit `fc0ff899f`) and changes it only where it says so; those places will carry
*(direct)* there. "Must" is a tested promise. Paragraphs marked *Note* explain and are not tested. "Measured": on the hidden desktop with `hidden-desktop/direct/` or read from his run logs. Not measured is said.

**What it is.** He presses a key, a box stands on his screen, he speaks or types a sentence, the box goes away and the real mouse and keyboard do it where he is looking. No session and no other model takes part.
What a run may do, asks and refuses is the tool's own contract. **Him** below is the CEO, **his window** a window that this run neither opened nor brought to the front.

## 0. The parts a test may touch

| Module (`tools/fast-hand/`) | Public names | |
|---|---|---|
| `direct.py` | the command bound to his key: `direct.py [--lang tr\|en]`, `direct.py stop` | thin |
| `talk` | `Talk(face, start, answer, stop, ear, clock, lang)`: from the key to the closing line (§1) | no window, no process of its own |
| `telling` | `question(event, lang) -> str`, `ending(event, lang) -> Line(text, good)`: the tool's events in plain words (§4) | pure |
| `face` | the only module that imports GTK: `ask(on_text, on_speak, on_close)`, `working()`, `question(text, seconds, on_answer)`, `closing(line)`, `gone(then)` (§1.2) | replaced in a test |
| `hearing` | `Hearing(process)`: `begin()`, `end() -> Heard(text, why)`; `ear.py` is the process behind it (§5) | process replaced in a test |
| `target` | `place_of(program, role, address) -> Kind`, `named_in(request) -> set[str]` (§3) | pure |
| changed: `scene`, `front`, `eye`, `asking`, `ways`, `watch`, `work`, `run` | §2, §3 | as before |

No test opens a window, the real screen, the microphone, a real brain or a socket beyond `127.0.0.1` and the control socket. Importing any module has no side effect; only `face` imports GTK, only `ear.py` the speech library.
The drawing he chooses fills `face` alone: sizes, colours, places and words of decoration. It decides nothing.

**Signatures.** All callbacks come on one thread; a test's `clock` has `now()` and `later(seconds, call)`.

- `Talk(face, start, answer, stop, ear, clock, lang="tr")`, `Talk.open()` shows the box. `start(sentence, on_event, on_exit)` starts the run's process: `on_event(dict)` for each JSON line, `on_exit(code)`. `answer(approved, n, run) -> bool`, `stop()`: the control socket.
- `face.ask(on_text, on_speak, on_close)` gives a box with `add(words)` and `say(line)`; `on_speak(True)` when the speak key goes down, `False` when it comes up. `face.question(text, seconds, on_answer)`: `on_answer(True | False)`. `face.gone(then)` closes what has the keyboard and calls `then(True)` once it is off the screen and the
  window from before has the keyboard, `then(False)` after 1 s. `working()` and `closing(Line)` show, `idle()` takes the sign away.
- `Heard(text, why)`: `why` is `None`, `"nothing"` or `"cannot"`; `text` is empty when `why` is given.
- `front.Place(id, size, at=(0, 0))`. `Look(..., windows=())`. `SceneGuard.changed(seq, look, keys, points=(), about=False)`, the same three in `differs`; `points`: screen pixels the line acts at; `about`: it presses nothing (2.2, first row). `acted(t)`: the hand has just done something; `typed(seq, look)`: 2.2, "The hand's own text".
- `question_for(..., place=None, own=True)`: the `Kind` (`"harmless"`, `"address"`, `"terminal"`, `"unseen"`) of what has the keyboard, and whether the window is the run's own; as given here nothing changes. `Question.about`: the dict of §4. `FastHand(..., direct=False)`.

## 1. From the key to the closing line

1. **The command.** `direct.py`, bound to one key combination. It must look at the running run first: **a run is going on → it stops it** exactly as `fasthand.py stop` does, and shows no box. Else it opens the box.
   A second press while the box is open closes it (the open box holds the socket `$XDG_RUNTIME_DIR/dxb-fast-hand-box.sock`). So one key starts and the same key stops; there is nothing else to learn. The binding itself is made by the lead with him (his dictation uses ctrl+space already).
   *Measured:* a key bound in GNOME's settings pressed while the hand was typing: the run was over 0.13 s later. Key to a box that holds the keyboard: 0.40 to 0.85 s (0.16 s of it the key press of the test), with a fresh process each time.
2. **Ask.** An empty text field has the keyboard. Enter sends what stands in it; an empty or blank text does nothing. Escape closes, nothing is sent. The key to speak, the right ctrl unless the drawing names another that types nothing, is held in the box (§5); the words come into the field, **are never sent by themselves**, and can be changed.
3. **Go.** The box must be off the screen, and the window that had the keyboard before must have it again, before the run starts (`gone(then)`: at most 1 s). Then `talk` starts
   `fasthand.py run "<sentence>" --approve return --approve unnamed --direct` (and `--model NAME` when he chose a brain in the box, 2.5 point 4) as a process and reads its JSON lines. `--direct` means: §3.4 holds, and events carry `about` (§4). The run starts the brain itself when it is down (0.15 s).
   When the window does not come back within 1 s nothing is run, and the closing line says so.
4. **Working.** The sign is there from the start of the process to its end, except while a question stands.
5. **A question** (§1.1). **6. The closing line** (`telling.ending`), 6 s, a failure 12 s. Then the program ends.
7. **The end without an `end`.** When the process is gone and no `end` line came, the closing line says that it broke off and to look at the screen. A run ended by the guard (`frozen`) is told as that.

### 1.1 A question

- The run waits as it does today (`CONTRACT.md` 7.4); silence for `ask_timeout_s` (120 s) is a no. The question is a small window of its own with what it is about, `Evet` and `Hayır`. The time that is left may be shown, and only the true one.
- `Hayır` has the keyboard when it opens, and keys and clicks of its first 0.5 s do not count: he may be typing at that moment, and a stray Enter must never be a yes. Escape or closing it is a no.
- **The answer goes out only when the window is off the screen and the window from before has the keyboard again**, through the control socket with the question's `n` and `run`, as `answer yes|no N --run ID`. Must be so: *measured,* a yes 0.4 s before the window had gone was spent for nothing
  (`stale_target`, `front`); after it had gone the line was carried out about a second later, also after 23 s, when the brain's task had been parked.
- After a yes the tool waits up to 1 s for the front to be that of the question, then everything of `CONTRACT.md` 7.2 "A yes is for what was seen" and 7.4 holds unchanged: the scene is judged anew and what the question rested on is read again.
- An answer that does not arrive (exit 1) is no yes; the box waits for what the run says next.

### 1.2 What the windows must be

- **The box and the question** are ordinary windows with the keyboard. **The sign and the closing line** must never have the keyboard, never be the window in front, and let every click through.
- They are X11 windows (GTK 4.22, `GDK_BACKEND=x11`, through Xwayland), the sign and the closing line *override-redirect* with an empty input region. *Measured, why:* GNOME gives an ordinary Wayland window neither a place nor a way to stay out of the front:
  a sign made that way took the front at once. As X11 windows the box stood where it was put (1400, 200) with the keyboard after 0.03 s, and the sign at (1400, 1380) left the front with the browser; 7 lines of 7 were carried out with it on the screen, moving twice a second.
  After every one of them had closed, the window from before was in front again.
- Their title is `dxb-fast-hand`. The tool leaves windows with that title out of the list of windows (`Look.windows`, `front.of`), except the one that has the keyboard, and the ground they cover out of the guard's comparison. *Why:* over the front a small window is allowed, but not while some program is silent (`CONTRACT.md` 7.1).
- The sign stands where the drawing puts it, by default at the lower edge in the middle, at most 420 x 60 pixels. When X11 cannot be had, box and question are ordinary windows in the middle and there is no sign and no closing window: the closing line comes as a desktop notification.
- *Note:* the model sees the sign in its pictures. It is told in `ways.txt` that this strip belongs to the tool.

## 2. The scene guard *(changes `CONTRACT.md` 7.1)*

**The sentence.** A line is refused when what it would act on is no longer what the model saw, and is not refused because something else on the screen moved.

### 2.1 What was wrong, measured

- Today every line is compared as a whole screen: 172 x 72 cells, a cell counts when its grey differs by 12, and 1.5 % of them or one patch of 5 x 10 refuses. What moves elsewhere counts, unless it moves five times in the two seconds before the picture the line was planned on. The model answers 2 to 10 s after that picture.
- **At the same time it is blind near the target.** Black letters on a wide white ground hardly change a cell's grey. Four made-up cases, today's guard, all four **carried out**: the page became "Hesabı kapat" with the same button at the same place, and the click landed; a second click of the same answer landed on the next page;
  a list moved by one row, and another file was clicked; a white window opened inside the page and took the keyboard, and the text went into it.
- The same lines, today and with the guard below, same desktop, thinking time 3.5 s:

| Case | Today | With 2.2 |
|---|---|---|
| form in front, streaming text in the window beside it | 0 of 6 carried out, the run gave up | 9 of 10 (a longer form; the one: see "The hand's own text") |
| 2048 page, four arrow keys in each answer, the same neighbour | 0 of 4 answers got one key through | 12 of 12 keys |
| a page with a picture that changes every 3.7 s | 0 of 5 clicks | 4 of 5, the first refused; 10 of 10 texts and Returns |
| the four blind cases above, and one of them beside the changing picture | 4 of 4 landed | 5 of 5 refused |
| 2048 with the real brain, the same neighbour | (his screen: 7 carried, 6 refused, given up) | 132 keys, none refused, done |

### 2.2 The rule

The reasons `unknown_frame`, `overview`, `front`, `size`, `no_picture`, `restless` stay and come in the order of today; `restless` is counted in the front window alone. In the overview everything stays as it is. `Look` gets `windows`: a `front.Place` with its corner (`at`) for each window shown, from the
lowest to the highest. **The window** below is the box of the window in front; when it is not known, the whole screen, as today. Then, in this order:

| What is compared | For which lines | News when |
|---|---|---|
| *nothing more* | `move`, `scroll`, and `press` of tab, escape, arrows, page up and down, home, end, shift, with nothing held but shift and no button down: they press nothing and write nothing, wherever they land | |
| the window under the point (`under`) | lines with a point | another one stands on top there |
| the place, 80 x 32 pixels, as today (`place`) | lines with a point | as today |
| **near**: 600 x 300 pixels around the point (`picture`) | lines with a point | 10 ink cells |
| **the window** (`picture`), without what moves by itself | all others | the hand has done nothing since the planned frame: 10 ink cells. It has: a patch of 5 x 7 ink cells. Either way: 1.5 % of all cells or a patch of 5 x 10, as today |

- **An ink cell**: one of the 172 x 72 cells in which at least 2 of its 25 squares of 4 x 4 pixels differ by 32 or more. It sees thin letters where the cell's grey does not.
- **What moves by itself**: cells that are restless as today, or have changed (grey or ink, with their neighbours) in this run before the planned frame, more than 3 s after the hand's last step. So an advertisement costs one refusal, not one each time. It is forgotten when a step of the hand changes the window by as much as the
  last column names: that is another page (the prototype looked at the 1.5 % alone). For **near** only the restless cells are left out, for the place what is left out today.
- **The hand's own text.** After a whole `type` without a newline that nothing interrupted, the window once it stands still is what near and window compare the later lines of that answer with; the place is still compared with the planned frame. (The prototype took it before the last letters stood; that was its one refusal in the form.) During a `type` the comparison of today holds, in the window alone.
- **Standing still** (before a line, after a step) is judged in the front window alone while the front stays the same. *Why:* beside streaming text every line waited out its 1.5 s twice.
- **The guard is told** when the hand acts, also at the run's beginning (`acted(t)`); it still knows no clock. While it was never told, its numbers are today's.

**Why a click still cannot land on what the model did not see.** Another window: `front`, `under`. Another thing at the place: `place`. The same button on another page, a row that moved, a window drawn inside the page: near and window, which today let through. What stays possible, and is said: a change of fewer than 10 ink cells near a place
that itself looks the same (one word of a sentence beside a button); a change that lies wholly in what moved by itself before, more than 300 pixels to the side or 150 above or below. An arrow or tab may land on a thing the model did not see; it presses nothing there.

### 2.3 The picture the brain plans on

- *Measured:* the brain does not plan on old pictures. In the trial run it took the one sent 0.3 to 0.4 s after the last result, twenty times of twenty. Its own thinking, 2 to 4 s there and up to 10 s tonight, makes the age. The one loss is after a refusal on a still screen: the brain waits up to 1.5 s for a *changed* picture taken after the refused line, and none came, since the fresh frame counted as unchanged; the picture it then took was sent 0.8 to 2.1 s after the refusal (six times).
- So after a refusal the fresh frame names as `changed_rect` what differs from the frame the refused line was planned on, and the refused line's `at` is the moment of the refusal, before that picture was taken. Freefall stays unchanged. *Not measured with the real brain: in the trial run nothing was refused.*

### 2.4 What stands against the tests of today

The promises of S2 to S5, S13, S14, S26, S27 stay (the guard was never told of the hand; near and window say `picture`). D8 and D10 stay: `follow` after a file window is for keys alone. A standing case that this section contradicts is named to the lead, not changed. *Note:* of the 29 failures of the prototype most come from its shortcuts
(new reason names, a fixed screen size, `follow` for points, the order of the rows); the build has to show that none is left.

### 2.5 The waits and the size of a turn *(added by the lead from a reader's measurement, `brief-helper-speed.txt`; changes `CONTRACT.md` 7.1 and 8.3 for the keys named here)*

*Measured* on his screen and in dry runs (logs `20261224-202423`, `-202718`, ten dry runs): a twelve-field form took 85 s. The brain's own turns are most of it: Freefall's prompt tells the model to write at most 6 lines and look again (its limit is 24), so "fill this form" came as five turns of 4 to 13 s; one sentence of habit gave 24 lines in the first turn, twice of twice (5.0 and 6.8 s to the last value).
The hand's part: a `press tab` cost 0.9 s, of which 0.11 s the key; the rest is the 0.3 s of standing still before it and again after it. And the brain's "sends again" question on a plain click came from our own `ways.txt`: its word "text" is one of the words by which Freefall takes a task for message-sending (`loop.py:383`).

1. **The habit.** `ways.txt` tells the brain that filling a form is one step: one click into the first field, then every value with `press tab` between them, in one turn, up to 24 lines. So the plain sentence is enough; the caller never has to say how. `ways.txt` must hold none of Freefall's message words (the list is copied into the test with its source line) and no risk word of `asking`, as today.
2. **Keys that press nothing do not wait.** For a `press` of the first row of 2.2 (tab, arrows and the others, nothing held but shift): no standing-still wait before the key and none before its result is sent; one newer picture than the last step's is still needed before it, and its result still carries a fresh frame. A `type` that follows such a key in the same answer begins without the standing-still wait. The check before each letter (7.3) and the judgement of every line (2.2) stay as they are.
3. **What opens late is caught by judging, not by waiting.** When a key of point 2 brings up something (another window in front, a box inside the window), the next line that clicks, types or presses Return is refused by 2.2 (`front`, `under`, `picture`) and nothing of it is typed.
4. **The brain can be chosen.** `run --model NAME` as today. A name written in `~/.config/dxb/fast-hand/brain` (one line) is the default of `run`, `up` and `direct.py` when `--model` is not given; without the file it is `gpt-6.1-terra`. *Note:* another model restarts the one brain process (a run in progress is safe: the lock refuses the second). Whether a stronger model answers on this road, and how fast, is tried in the build and told to him in seconds; it is not promised.
5. *Not promised:* a number of seconds for a form. The reader's sum for this form on a still screen is about 25 s with point 1 alone and about 16 s with point 2, the brain's first turn 5 s of it; live turns ran slower than dry ones tonight. The "Fast" service tier of the model list is tried in the build, nothing rests on it.

## 3. The window that has the keyboard *(new; changes 4.1 and 7.2)*

**What happened** (`20261224-201020-3672226.jsonl`): asked to open Files and make a folder, with his editor's chat box in front, the brain wrote ctrl+l, a path, Return. It was all carried out, and the Return sent a message in his name. `--approve return` spared the question. *Measured again:* a chat page in front, the same three lines, both flags: sent, nothing asked.

**Was the brain told what is in front? No.** The client sends held keys and the pointer, nothing else; the brain's wire has a field for the program in front, but Freefall never puts it before the model. It has the picture alone. *Measured* on a drawn editor with a chat box, first answers of the real brain, ten each: not told, 5 opened Files, **3 wrote ctrl+l, path, Return as on
his screen**, 1 gave up, 1 no answer; told as below, 8 opened Files, 1 wrote ctrl+o, 1 no answer. So telling comes first and is not enough.

1. **Told.** The text that goes with every task, new and resumed, ends with one line: which program's window is in front now, that it holds the keyboard and was there before the task (or: that this task opened it), and that a task about another program begins with `open "<name>"`. The program's name alone: a window's title is a stranger's text.
2. **The wrong window.** When the request names an installed program (`target.named_in`: names of `Gio.AppInfo` and the Turkish ones in `programs.txt`, whole words, folded; this machine has no Turkish names of its own) and the front is his window of another one, the first line that types or presses keys, but for the harmless ones of 2.2, super and alt+tab, is refused, reason `wrong_window`, and the task begins
   anew (`parked`, `resumed`) with one sentence more: what is in front, and to open the other. Once in a run. The next such line in that window is **asked**.
3. **Return where it can send or run something is asked, whatever flag is set**: `press` or `hold` with Return, a `type` with a newline, when the front is his window and the place is not known to be harmless. The kinds (`target.place_of`):

| Kind | When | Return in his window | Return in a window the run opened |
|---|---|---|---|
| harmless | the front is Files, the text editor, Calculator or Settings | as today | as today |
| address | a browser is in front, this run opened its address line there (ctrl+l, ctrl+t, alt+d) and has only typed since, and the ink of that typing lies in the upper 140 pixels of the window | as today | as today |
| terminal | the element with the keyboard has the role `terminal`, or the program is a terminal | asked | **asked** |
| unseen | everything else: a page, a chat, a mail, a code editor, a program that shows nothing of its inside | asked | as today: the flag counts |

   A window is **the run's own** when it came to the front as the result of its `open`, or first appeared within 3 s of one of its steps. A click into a window that was there does not make it the run's.
   Rule 4 of 7.2 asks, with `about.kind` `return_sends`; the rules before it stay before it. *Why the last cell stays:* there his sentence was about that window from the start; the brain's own question about sending (rule 1) still comes.
   *Note:* what accessibility tells was measured: Files and the text editor name the element with the keyboard; Chrome tells nothing inside its window, VS Code neither. The role `terminal` was not seen (the terminal did not start behind the wall): the program's name decides alone until it is.
4. **His own hand** *(runs with `--direct`)*. It is his computer; the tool does not fight for it.
   - **Another window came to the front and the hand has done nothing for 3 s** (or since the planned frame, when that is longer): the run ends, outcome `yielded`, exit 2, nothing further is pressed. Today it is refused, and the brain wrote alt+tab four times to get the window back (`20261224-200343`).
   - **He moved the mouse or pressed a key while the brain was thinking**: the next line waits until his hands have been still for 1 s, at most 10 s (then `yielded`), and is then judged as ever. The desktop says it: `org.gnome.Mutter.IdleMonitor`, `GetIdletime`, compared with the hand's own last input. *Measured:* a move by another virtual mouse shows within 0.1 s, a reading takes
     0.13 ms. That his real devices count the same is what that interface is for, and is not measured. When it does not answer, this point alone falls away.
   - Not noticed: a key of his in the middle of the hand's own typing.

## 4. In plain words

Every `question` event gets `about`: `{"kind", "name", "file", "program", "text"}`, what applies. `why` stays, for the log. `telling` makes the sentence; a kind it does not know must be shown with the line itself and never as a harmless one. English says the same, sentence by sentence.

| `kind` (rule) | He reads |
|---|---|
| `delete_key` (2) | Seçili olanı sileyim mi? *(what is selected cannot be named)* |
| `save_over` (2) | {file} dosyasının üzerine kaydedeyim mi? *(or: Hangi dosyanın üzerine kaydedeceğimi göremiyorum. Yine de kaydedeyim mi?)* |
| `window_asks` (2, 3) | Ekranda “{name}” diye soruluyor. “{text}” diyeyim mi? |
| `window_unread` (2) | Öndeki pencereyi okuyamadım. Yine de {key} tuşuna basayım mı? |
| `risk_name` (3) | “{name}” yazan yere basayım mı? |
| `no_name` (3) | Adı olmayan bir düğmeye basmam gerekiyor. Basayım mı? |
| `place_unread` (3) | Basacağım yerde ne yazdığını okuyamadım. Yine de basayım mı? |
| `return_sends` (4) | {program} penceresinde Enter'a basayım mı? Orada Enter bir mesaj gönderebilir ya da bir komut çalıştırabilir. Yazdığım: “{text}” |
| `wrong_window` (4) | Önde {program} duruyor. Yazıyı oraya yazayım mı? “{text}” |
| `opens` (4) | “{name}” açılsın mı? |
| `unnamed` (5) | Basacağım yerde yazı yok, isteğinizde “{text}” geçiyor. Basayım mı? |
| `brain` (1) | {what the line does, in words}: yapayım mı? Emin olamadım. |

Texts are shown whole up to 200 letters, a longer one by its first 200 and how many follow. In the last row the brain's own reason is not repeated: *measured,* it said "a message was already sent" of a form where nothing had been sent.

| The run ends | He reads |
|---|---|
| `done` | {message, else “Bitti”} · {n} sn; with files: {name} kaydedildi · {n} sn. Never more than the run knows: `done` with nothing carried out is “Yapılacak bir şey bulmadım: {message}” |
| `asked` | {message} *(the brain's own words, in his language)* |
| `no` | Yapmadım. *(silence: Cevap gelmedi, yapmadım.)* |
| `stopped`, `yielded` | Durdum. / Başka bir pencereye geçtiniz, bıraktım. |
| `error` | Yapamadım: … one sentence for each: the brain not reached or signed out, the screen does not hold still, a file that was not saved, accessibility silent, nothing seen; every other: “Yarıda kaldı, ekrana bir bakın.” |
| `frozen`, no `end` | Yarıda koptu. Ekrana bakın, son adım yarım kalmış olabilir. |
| exit 3 before the run | another run is going on: “Şu an başka bir iş yapıyorum.”; anything else as `error` |

## 5. Voice

- **While he holds the speak key** the microphone is open (`pw-record`, 16 kHz, one channel, as his dictation has it) and at no other time. On letting go the words come into the field, behind what stands there. The recording stays in memory and is never written to a disk or a log.
- **The engine: `bitig-large-v1.0-ct2`** (a Turkish-tuned Whisper large), through `faster-whisper` 1.2.1, beam 1, files that are here, `HF_HUB_OFFLINE=1`, in a process of its own (`ear.py`) with the Python and the libraries his dictation already uses. Nothing is installed. *Measured*, 20 sentences of real people (Common Voice, 139 words), 12 made by a speech engine with English words in them (106), 2 English recordings (60), 2.7 to 8 s each:

| Engine | Where | From the end of speech to the text, median / longest | Wrong words: Turkish, mixed, English |
|---|---|---|---|
| **bitig large** | **card** | **0.25 / 0.34 s**; 0.35 to 0.44 s when it finds the language itself | **2, 4, 2** |
| **the same** | **processor, 10 threads** | **2.9 / 3.3 s** (3 sentences) | the same on them |
| whisper large-v3 (his dictation) | card | 0.23 / 0.32 s | 7, 4, 3 |
| whisper large-v3-turbo | card; processor | 0.29 / 0.35 s; 3.7 / 4.2 s | 8, 7, 2 |
| whisper small | card; processor | 0.08 / 0.12 s; 0.8 / 1.9 s | 34, 12 to 14, 2 |
| zipformer Turkish | processor | 0.09 / 0.10 s | 13, 15, no English; no capitals, no commas |

  *Note:* bitig may have been trained on Common Voice, so its 2 is a best case; the mixed and English words do not suffer from that. All on a machine busy with other work (load 9 to 20).
- **The language is found by the engine** for each sentence, and only Turkish or English counts, else Turkish. *Measured:* told "Turkish", it *translated* the English recording; left free it was right 7 of 7. This costs 0.15 s on the card and 2.5 s on the processor (5.3 to 5.7 s in all).
- **Nothing heard.** Before the engine, the speech finder of the same library looks for speech; when there is none the engine is not asked, the field stays as it is, and the box says “Bir şey duymadım.” Must be so: *measured,* from silence and from noise the engine writes “İzlediğiniz için teşekkür ederim.”; the finder found speech in none of three such recordings.
- **Card or processor.** `ear.py` starts when the box opens and hears one second of nothing as its first sentence. When fewer than 4 GB of the card are free, or that first sentence fails, it takes the processor. *Measured:* it takes 2.0 GB; with 2.7 GB free it loaded and then failed at the first sentence. A card that fails later is left for the processor, and the same recording is heard again.
- **Time.** Loading takes 5 to 6 s, so it begins with the box, and the ear stays 15 minutes after its last use, then ends by itself. The first sentence after a pause may wait up to 6 s; the box says that it is getting ready to listen, and he can type at once.
- **When it cannot run** (no library, no file, no microphone, 20 s without an answer) the box says in one line “Şu an dinleyemiyorum, yazabilirsiniz.” and is a text box. Never is it in the way of typing, Enter or Escape.

## 6. Cases

| # | Input | Expected |
|---|---|---|
| Z1 | the command: no run; a run going on; the box open | the box; `stop` on the control socket and no box; the box closes |
| Z2 | Enter on a sentence, on blanks; Escape | one run, the sentence unchanged, the two flags and `--direct`, started only after `gone` came; nothing; nothing |
| Z3 | the front from before does not come back | no run; the closing line says it |
| Z4 | a question; `Evet`, `Hayır`, Escape, silence | the sign goes, the question stands; the answer with its `n` and `run`, sent only after `gone`; no; no; nothing sent, `no` told |
| Z5 | Enter and a click 0.2 s after the question opened; Enter at 1 s without touching anything | nothing; a no |
| Z6 | the run's process ends without `end`; `frozen`; exit 3 before it began | the three lines of §4; the sign is gone each time |
| Z7 | `telling` for every kind and every end, both languages; an unknown kind; a text of 500 letters | a sentence without an English word, code or path of ours in the Turkish; the line itself, as a question; cut and counted |
| Z8 | every place in `asking` that makes a question | it has an `about` whose kind is in the table |
| Z9 | 10 % of the cells and a patch of 20 x 30 change outside the front window; the same with no known window | a click, a text, Return: carried out; `picture` |
| Z10 | the front window shows another page with the same button at the same place, thin letters only; a list one row lower, a point on empty ground; a box drawn inside the page | `picture`, three times, for a click; for a text and Return too |
| Z11 | the same page change made by the first click of an answer; the second click | `picture` |
| Z12 | an area of the front window changes at 4, 8 and 12 s; clicks planned before each | refused once, then carried out. A page change beside it: refused |
| Z13 | that area has moved by itself; a step turns the page; it changes again | refused again |
| Z14 | news within 600 x 300 pixels of the point, in an area that moved by itself | `picture` |
| Z15 | another window of the same look over the point, the front the same | `under` |
| Z16 | arrows, tab, page down, `scroll`, the window full of news; the same with alt or ctrl held; with a button down; another front | carried out; judged as the others; judged; `front` |
| Z17 | click, text, click, text, click of one answer on two fields 60 pixels apart | all carried out |
| Z18 | the neighbour never stands still, the front window does | a line is judged after `settle_min_s`, not `settle_max_s` |
| Z19 | a refusal on a still screen | the fresh frame's `changed_rect` is not empty; the result's `at` is before its `captured` |
| Z20 | the task's text, new and resumed, with a front whose title holds a risk word or an order | the program's name, not the title; no risk word; none when the front is not known |
| Z21 | tonight's lines (ctrl+l, a path, Return), an editor in front, the request says “Dosyalar uygulamasını aç” | `wrong_window` before any input, a new task whose text names both programs; the next such line is asked, answered no: nothing pressed |
| Z22 | both flags, his window: Return and a text with a newline in a page, an editor, a terminal; in Files, in the text editor | rule 4, `return_sends`, program and typed text in it; not asked |
| Z23 | both flags, a browser: ctrl+l, text, Return; the ink of the text in the middle of the page; a click between | not asked; asked; asked |
| Z24 | both flags, a window the run opened: Return in a page; in a terminal; a window of his that the run clicked | not asked; asked; asked |
| Z25 | `--direct`: the front changes 4 s after the last step; 1 s after it; without `--direct` | `yielded`, exit 2, no key; `stale_target`, `front`; as today |
| Z26 | `--direct`: his input 0.5 s ago; for 10 s without a pause; the desktop does not tell | the line waits, then is judged; `yielded`; goes on |
| Z27 | `named_in`: “Dosyalar uygulamasını aç”, “Chrome'da”, “bu dosyaları sil”, “files” | Files; Google Chrome; none; Files |
| Z28 | our own windows in the list: the sign over the front while a program is silent; the sign's ground changing | the front stays known; not news |
| Z29 | hearing: words; nothing; the finder finds none; the process dies; does not answer; words after a text that stands there | in the field; “Bir şey duymadım.”; the engine not asked; the text box line, twice; behind it. Nothing is sent by itself in any of them |
| Z30 | `ear.py` with a made-up engine: the card fails at the first sentence; later; a language that is neither | processor; processor, the same recording; heard as Turkish |
| Z31 | `ways.txt` as sent with a task; each of Freefall's message words and each risk word of `asking` against it | the form habit is in the task's text; no such word in it as a whole word |
| Z32 | one answer: a click, then twelve times a `type` and `press tab`, a still window, a clock of the test | every line carried out; the hand's standing-still waits before and after the twelve tabs and before the eleven later texts sum to nothing; each letter was still checked |
| Z33 | a `press tab` brings another window to the front; a box inside the window; the next line types | `front`; `picture`; no letter typed |
| Z34 | `run` without `--model`: no brain file; a brain file naming another model; `--model` given beside the file | `gpt-6.1-terra`; the file's; the flag's |

The rules that a case above does not name are held by the standing 524 tests.

## 7. What only a real desktop can show

One script, `hidden-desktop/direct-checks.py`, one line each: 1. the key opens the box, and stops a run in the middle of a text; 2. box, sign and question as real windows: who is in front, where the sign stands, the front afterwards; 3. a question answered with Evet after 2 and after 25 s; 4. the table of 2.1 again, on the tool itself;
5. the chat page with tonight's lines, and with the real brain; 6. a terminal's role; 7. a recording played into `ear.py` in place of the microphone. **On his own screen, with him, once:** the key binding, the microphone, his real mouse in the idle clock, X11 windows started by his key, and the first sentence.

## 8. What it does not promise

`CONTRACT.md`, "What it does not promise", holds, and: that Return in a page of a browser the run itself opened sends nothing; the model's speed (2 to 10 s for each answer, it is most of the time) and its counting (asked for 30 moves it made 132).
