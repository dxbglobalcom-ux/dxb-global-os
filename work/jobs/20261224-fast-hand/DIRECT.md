# The fast hand, used by the CEO himself: contract, pass 2

2026-12-24, by the master of the piece, before any code; rewritten after the blind reading (`audits/contract-reader-direct.md`) under the lead's rulings. It stands beside `CONTRACT.md` (the tool as it is, commit `fc0ff899f`) and changes it only where §9 says so; those places will
carry *(direct)* there. "Must" and the cases are tested promises. *Note* explains. "Measured" names what was seen on the hidden desktop with `hidden-desktop/direct/` or in a run log; what was not measured is said, with the rule that holds until it is.

**What it is.** He presses a key, a box stands on his screen, he speaks or types a sentence, the box goes away and the real mouse and keyboard do it on the screen he is looking at. No session takes part. **Him** is the CEO; **a direct run** is a run his box has started; **the page** is what the window in front shows.
Two pieces are built from this text at the same time. **[A]** is the standing tool, **[B]** the box. They meet in §6 and nowhere else. Every section and case is marked.

**Six sentences the rest follows from.** (1) What can leave the machine or be lost is done unasked only where the tool can show that this act at this place does neither. (2) What can be undone on his machine is not asked, but it goes only where the run itself has put the keyboard. (3) Nothing waits by the clock where the screen can answer.
(4) A yes is his, for this question, for what it showed. (5) The end says what was seen, not what was meant. (6) Where the run is, it knows by the window, never by the picture; the picture judges only the place a click falls on, and what a yes has shown *(after his first trial; the reasons and the cases ZC1 to ZC23 stand in `DIRECT-AMENDMENT-REAL-SCREEN.md`)*.

## 0. The parts a test may touch

| Module (`tools/fast-hand/`) | Public names | |
|---|---|---|
| **[A]** `seat` (new, pure) | `Seat()`: `given(look)`, `moved(look, own_step)`, `why_not(look, his) -> None \| "never" \| "window" \| "his"`: where the run has put the keyboard (3.1) | |
| **[A]** `ink` (new, pure) | `boxes(before, now, within=None)`, `mark(before, now, text_box)`, `left(before, now, mark)`, `stands(text, read) -> "whole" \| "else" \| "unread"` (2.4, 2.5) | boxes: `(left, top, right, bottom)`, screen pixels |
| **[A]** `target` (new, pure) | `does(step, program, field, dialog, title, seat) -> str \| None` (3.3), `plain(keys) -> bool`, `button(words) -> "asked" \| "goes_on" \| "other" \| "none"`, `page(words) -> frozenset` (3.4) | |
| **[A]** `living`, `standing` (pure), `seating`, `landing`, `opening`, `copies`, `again` *(after his first trial)* | what moves by itself in a window; what a click and a yes rest on; which windows the run has brought up; where a line goes; `open` by a name or an address; what the run itself has copied; one spot clicked again and again | |
| **[A]** `opener`, `xwindow` *(after his first trial)* | the real desktop alone: hands an address to the user's browser; asks the X server whose window is in front | `Opener.browser()`, `Opener.open(address)` replaced in a test |
| **[A]** `spot`; `glimpse` *(after the audit of his real screen)* | what stands written at the place a click goes to, and whether it still calls for nothing; the words at a point read in the hand's own process, between two presses | `FastHand(glimpse=…)`: `glimpse(picture, x, y)` gives a `Named`; without one the `namer` is asked |
| **[A]** `client` | `FastHand(…, keyboard=None, read=None, brain=None, direct=None, opener=None)`; `Direct(key, mark)` | all `None`: as today |
| **[A]** changed | `scene`, `front`, `eye`, `asking`, `questions`, `work`, `watch`, `permit`, `hand`, `clipboard`, `run`, `wire`, `story`, `runlog`, `control`, `fasthand`, `brain`, `guard`, `ways`, `names`, `windows`, `frontwindow`, `tree`, `desktop` | |
| **[B]** `direct.py` | the command bound to his key: `direct.py [--lang tr\|en]` | thin |
| **[B]** `talk` | `Talk(face, start, ear, clock, owner, lang="tr", brains=None)`: from the key to the closing line (§1) | no window, no process of its own |
| **[B]** `consent` (pure) | `Consent(shown_at, long=False)`: `key(name, down, t)`, `button(down, t, on)` (`on`: `"yes"`, `"no"`, `None`), `end_seen()`, `closed()`; each gives `True`, `False` or `None`, nothing yet (1.2) | a key that goes down while it is down is a repeat |
| **[B]** `telling` (pure) | `question(event, lang) -> Asked(sentence, text, picture)`, `ending(event, lang) -> Line(text, good)`, `line(name, lang) -> Line`: the box's own words (§4) | |
| **[B]** `face` | the only module that opens a window (1.3) | replaced in a test |
| **[B]** `hearing`, `ear.py` | `Hearing(process, clock)`: `begin(id)`, `end(id, on_heard)`, `cancel()`; `Heard(id, text, why)` (§5) | process replaced |

**What the desktop can tell [A].** `keyboard` is an object, `None` when this desktop cannot tell (a dry run, the standing tests): then 2.4, 2.5 and §3 do not apply and everything is as in `CONTRACT.md`. The command line gives every real run one, a session's too.
`field() -> Field(id, role, name, text) | None` (what has the keyboard in the front window; `None`: the program tells nothing), `text_of(id) -> str | None`, `selected() -> tuple[str, …] | None`, `program() -> str` (its shown name, `""` unknown), `last_input() -> float` (`time.monotonic()` of the newest input of anybody).
*Measured* (`native.py`, `selected.py`): in a native form accessibility names the field with the keyboard, its label and its text in 3 to 7 ms, in the text editor in 20 ms; Files tells the names of the selected files in 30 to 40 ms. **Chrome tells nothing of its inside**, not after a click and not with the desktop's screen-reader switch on; only a Chrome *started* with
`--force-renderer-accessibility` does, and then everything (`chrome-inside.py`). His is not started so, and this text does not count on it.

`read(picture, box, page=False) -> str`, or it raises `names.Unread`: the words in a box of the screen; `None`: nothing can be read. `brain`: `(model, level)`, for the events. `Look(…, windows=())`: a `front.Place(id, size, at)` for each window shown, lowest first; empty: not known. `Look.holder`: the id of the very window that has the keyboard, a dialog too (`front` stays with a dialog of the same program); `None` while `keyboard` is given: not known, refused as an unclear front is. *(after his first trial)* `Look.belongs`: that window belongs to another one of its program, a dialog or a tip. An X11 window is called as its own program (its class, found in the program list; `Look.program` is that class), never by the drawer of its frame. A field that can be written in has the role `text`, whatever its program calls it (Firefox's bar: a combo box).

## 1. From the key to the closing line [B]

`Talk` runs on one thread; a test's `clock` has `now()` and `later(seconds, call)`. `start(sentence, brain, on_event, on_exit) -> Running`; `Running.answer(approved, n, on_reply)`, `on_reply(True | False | None)`, `None`: nobody knows whether it arrived; `Running.stop()`. `Talk.pressed()`: the key. `owner` (6.6): `take() -> bool`, `free()`, `who() -> dict | None`, `pass_on() -> bool` (the press, to the box that holds the desktop), `stop(home)`.

### 1.1 The way

1. **The key.** One key does everything, by where things stand:

| Where things stand | The key |
|---|---|
| nothing of ours is there | takes the desktop, then opens the box |
| the box is open | closes it; nothing is sent, the microphone is shut |
| a start is waiting (the box is closing, or the process runs and has not said `begin`) | cancels it: a process that was started is stopped; the line says “Durdum.” |
| the run works, or a question stands | stops the run; the question goes away, no answer is sent |
| the closing line stands | the line goes, the box opens *(after the last measurement: not within 1 s of a press that stopped the run: he presses twice in a fright)* |
| a session's run has the desktop | stops that run (6.6) and says so: “Bir oturum fareyi ve klavyeyi kullanıyordu, durdurdum.” It opens no box: the next press does |

   *Measured:* a key bound in GNOME stopped a hand that was typing within 0.13 s; key to a box with the keyboard 0.40 to 0.85 s, 0.24 s of it the test's own key presses (pass 1; its raw output was not kept). The key itself is chosen with him; Pause is recommended.
   *(after the last measurement)* **The key is bound with every modifier the hand can hold.** GNOME starts a command only for the very combination that is bound, and a capital letter, “@” or a paste of the hand's has shift, AltGr or ctrl down: bound alone, the key was lost then. `bind.py set [KEY]` binds it 32 times (none, shift, AltGr, ctrl, alt, super and all their sums), so that one of them is met and one alone; `bind.py unset` takes all of it back. What something else on the desktop has already is left alone and named.
   A key without a modifier of its own is the better one: with ctrl and alt of his down, the hand's next letter can be a shortcut in the program in front.
   *(after the last measurement)* **A key held down is one press** (`keypress`). The desktop starts its command again after 0.5 s and then every 0.03 s (measured: 35 times in 1.5 s). Such a repeat does nothing: when each process was started stands in `$XDG_RUNTIME_DIR/dxb-fast-hand-pressed`, and one that comes out of its order, as on a busy machine, is a repeat too. The box ends only when it has answered the press that has closed it: unanswered, that press opened the next box.
2. **Ask.** An empty text field has the keyboard. Enter sends what stands in it, once: a repeated Enter starts nothing more, blanks do nothing. Escape closes. While the speak key is held the box listens (§5); the words come into the field, **are never sent by themselves**, and can be changed. The box shows which brain and level will do the work and lets him choose another (6.7); the choice goes with this
   `start` and is kept for the next.
3. **Go.** The run is started only when the box is off the screen (`face.gone(then)`, `then(True)`). `then(False)` after 1 s: nothing is started, the line says so. The run itself sees to which window is in front (3.1).
4. **Working.** The sign is there from the start of the process to its end, but for a question and for `clear` (6.3).
5. **A question** (1.2). 6. **The closing line** (`telling.ending`), 6 s, one that is not `good` 12 s. The desktop is given back when the process is gone *and* the line has gone.
7. **An end without `end`.** `on_exit` comes when the process is gone and its output has ended, or 2 s after it is gone. When no `end` has come by then, the line says that it broke off, unless he had stopped it himself.
8. **Passing his sentence to a session: not in this pass.** He wants to be able to hand the sentence to one of the holding's sessions, so that he need not talk to it himself. It is designed after a measurement of its own. What keeps it open: the box chooses who gets the sentence *before* `start`, and nothing between key and `start` knows of the run.

### 1.2 A question [B]

- **What it shows** is `telling.question` of the event: the sentence; the text, whole; the picture, when the event names one. A text or picture that does not fit is scrolled, and `Evet` cannot be given before its end has been in view (`long`). The time left is `until` minus now, and only that.
- **What is a yes** (`consent`). `Hayır` has the keyboard when the question opens. **An input that began before the question had been fully shown for 0.5 s is dead: its holding, its repeats and its release count for nothing**, neither yes nor no; Escape alone counts at once, as a no. **So is every input that comes less than 0.5 s after a dead one, or after a key that means nothing here (a letter): he is still typing, or it is the second half of a double click.** A yes is one of two things: a press *and* release of the left button on `Evet`;
  or Enter or space, no repeat, while `Evet` has the keyboard, which it got by a Tab or arrow; all of them alive. Every question has a `Consent` of its own: what began over the first is dead in the second.
- **A yes goes out only when the question is off the screen.** `gone(False)`: no yes is sent, the run is stopped, the line says that his yes was not used. **A no, Escape, closing and the key never wait for a window**: they go out at once.
- **The reply.** `True`: on with the work. `False`: the box waits for what the run says next. `None`: it is **not sent again**; when no `answer` or `end` event for this `n` has come 2 s later, the line says that it is not known whether his answer arrived, and the run is stopped.
- `end`, or an `answer` event for this `n`, closes a question that still stands.

### 1.3 What the windows must do [B]

*This binds duties, no look: sizes, places, toolkit and motion come from the drawing he chooses and from the measurement that is running.*

- **The box and the question** are ordinary windows with the keyboard. **The sign and the closing line** never have the keyboard, are never the window in front, and let every click through. All are X11 windows (through Xwayland). *Measured:* a GNOME Wayland window took the front at once; an override-redirect X11 window with an empty input region did not, with 7 of 7 lines carried out under it.
- Their title is `dxb-fast-hand-<mark>`, `mark` being eight hex digits the box makes new each time (6.2). Each of them draws only inside its own box.
- **`clear`**: from the event on no window of ours but one with the keyboard may cover a pixel of the box named, until the next `clear` or the end (gone within 0.5 s).
- `face`: `ask(on_text, on_speak, on_close) -> box` with `add(words)`, `say(line)`, `brains(list, chosen, on_choose)`; `on_speak(False)` also comes when the box loses the keyboard or closes. `working(True | False)`, `clear(box | None)`, `question(asked, until, on_input)`, `closing(line)`, `gone(then)`.
  `question` hands every key and button to `consent`; `face` itself decides nothing.
- When X11 cannot be had: box and question are ordinary windows, no sign, and the closing line is a desktop notification.

## 2. The scene guard and the waits [A] *(changes `CONTRACT.md` 6.4, 7.1, 8.3)*

**A line is refused when what it would act on is no longer what the brain saw, and is not refused because something else on the screen moved.**

### 2.1 What was wrong, measured in pass 1

The tool compares the whole screen in cells of 20 x 20 pixels. Beside a window with streaming text 0 of 6 lines of a form were carried out; with the guard below 9 of 10. And near the target it is blind: a page that had become “Hesabı kapat” with the same button, the next page after a double step, a list moved by one row, a box opened inside the page: 4 of 4 landed; with the guard below 0 of 5.

### 2.2 The rule

*(after his first trial: this whole part, where `keyboard` is given)* `Look.windows` empty: the whole screen stands for the front window, and a click is compared as in `CONTRACT.md` 7.1, whatever moves by itself counting too. An **ink cell** is one of the 172 x 72 cells in which 2 or more of its 25 squares of 4 x 4 pixels differ by 32 grey levels: it sees thin letters.

- **A cell lives** at a moment when its ink has changed twice or more in the 10 s before, seen between looks 0.3 s apart or between looks 0.9 s apart; the cells around it live with it. Not counted, neither the changes nor the time: while the hand types or clicks, and 0.28 s after. Another window begins anew, and so does one in which a step has brought another page, once that has come to rest. A picture keeps what lived when it was taken. Had the window been watched for less than 2.5 s by then, or clicks the run on at one place, those cells live too that have changed twice since and once in the last 0.7 s. **All others stand.**
- **A written cell** shows something: its 25 squares differ by 32 grey levels or more. **The outer 20 pixels** of a window's box count for nothing, but at the screen's edge: Chrome (12) and VS Code (16) count their shadow in, and what moves behind shows through.

| Line | Compared with the planned picture | Refused |
|---|---|---|
| keys and texts (`press`, `hold` of a key, `type`), `scroll`, `move` | the window alone: front, `holder`, overview; `scroll` and `move` also the window on top at the point | `front`, `overview`, `under`. **No change of the picture refuses them**, also not between two letters |
| `click`, `double`, both ends of a `drag`, `hold mouse`, before the pointer goes there | the window, and the one on top at the point | `front`, `under` |
| | the place, 80 x 32, but where the cell under the point lives | `place`, as today |
| | 600 x 300 around the point: 10 standing ink cells | `picture` |
| | the window's standing written cells: a fifth of them, 10 at least, show something else (*another page*) | `picture` |
| every line that was asked about | 3.7 | the run ends, `left`, `changed` |

A key or text planned on the same picture as an earlier line that has brought up a window is meant for that window. A button may have another shade than it had, up to 64 grey levels, once the pointer is there or his own mouse has been.

- **What the hand has written is put into the planned picture, and nothing else is** (`SceneGuard.own(seq, look, boxes)`). After a `type` and after a Tab these are the changed squares in the rows of the text just written and of the next one: from 30 pixels above its ink to 30 below. After a click: 40 pixels above and below the point. Whatever else changed at the same moment (a panel, another field, a sum below) stays news and is judged by the
  table. *(after the audit)* Known as the step's own are also: the title bar, when the program makes a title of the text; the list that hangs from the text's row, a window of its own without a title; the row a click has selected and the line at the window's foot that names it; the title bar when ctrl+l brings Files' address box; a hint that goes away at a key; *(after the last measurement)* a hint that comes or goes under the hand's resting mouse (`hints`): a small window without the keyboard, whose words are those the program itself gives the thing under the mouse (between two rows it names neither, so 4 pixels above and below are asked too), and no other window has come with it. In a program that tells no names (Chrome) it is news as before; the outline a button beside loses when the pointer comes. *Why:* in a window of
  normal size 1.5 % are 13 to 19 cells, and each of these alone is more. *Measured* (`form12.py`): without this a twelve-field form was refused at its 19th line; with it 24 of 24 lines went, five runs of five (three with everything the key had changed put in, two with these rows alone).
- **Standing still** is judged in the front window alone while the front stays the same, and what lives there is left out *(after his first trial)*. Keys and texts wait for nothing before them. A click that would be refused waits until the window stands still, 1.5 s at most, and is judged again. When a step brings up a window that was not there before, the brain's next picture waits until it has stood still for 0.5 s, 3 s at most. `open` waits for its window 8 s at most, not at all when the program is in front already; a click on a thing of the desktop's own waits 1.5 s for one. *(after the last measurement)* A step is not over while nobody is in front who was before: windows change hands through such an instant (0.06 s, measured when a save window opens), and taken for the end it made the run believe later that he had gone to another window.
- `SceneGuard.changed(seq, look, keys)` keeps its signature and, without a `keyboard`, today's numbers.
- **Several presses** *(after his first trial)*. After the pointer's arrival and before the second and third press of a click, the ring counts instead of the 600 x 300: the 600 x 600 around the point without the middle 300 x 300 and the row of 40 pixels above and below; and before those presses `place`, unless its lines are the same or 70 % of the grey levels, in 16 steps, of the 120 x 80 there. *Another page* counts there only when the words at the place are `asked` or `goes_on` (3.4). *(after the audit of his real screen)* Before each of them, and before a drag is dropped: his own hand has touched nothing since the hand's last input, and where something written has come up at the place its words are read (`glimpse`); words that call for another question than the first ones refuse the press.
  **A click at the place of the click just before it, planned on the same picture (4 pixels), is judged like a second press**, goes without a wait before or behind it, and is not looked up in the page again; its own words are read again, but for a picture without words that has kept those colours. On a picture without words that lives too which has changed twice while the hand clicks: what flies up there; a box that opens changes its place once. **What the brain sees meanwhile:** it takes back the rest of its answer when the newest picture shows other pixels at the place of a click than the one it planned on (Freefall, `stale`). So the result of such a click is told at once, and until the answer goes on or has ended the brain keeps the picture it knows (`again`); without that every answer ended behind its first click. Before the button of a `drag` or a dragged `release` comes up, one look: another front, `holder` or window under the pointer, or news in the window but for what lives and 150 pixels around the pointer, ends the gesture; a drag is cancelled as a stop cancels it (8.4). The line is refused with that reason. *Limit:* what opens later than about 0.1 s after
  the first press of a double click gets the second.
- **Every Tab inside a `type` is a step of its own**: judged, asked about and waited for like the same key on a line of its own, and the text behind it like a new `type`. *(after his first trial)* **Line breaks inside a text are written with it, by one paste, not pressed**; those before its first and behind its last letter are the key Return. In a terminal every one is the key. *(after the audit of his real screen)* Whether a terminal has the keyboard is asked again before every press of a text with a line break in it.

### 2.3 What waits for nothing behind it *(after his first trial)*

No key and no text waits for a standing picture before it (2.2). What comes behind a step waits until the window stands still, but behind: a Tab that was seen to arrive (2.4); `left`, `right`, `up`, `down` when the last thing the run did there was a click or one of these keys; a click whose next one goes to the same place (2.2). Not so with another key or a button held, in a window that asks, in the overview, and when he has touched anything since.

### 2.4 From one field to the next: evidence instead of a wait

- **The mark** is the line behind the last letter. After a text the tool knows its place: the right end of what the last letters changed. It stands still for 0.6 s after a key, then blinks.
- **The keyboard has left the field** when, in a look not later than 0.45 s after the last letter, a square of the mark's place has changed against the look right before the Tab, *and* 3 or more squares have changed elsewhere in the front window. Where accessibility names the field, another field with a text role is the evidence instead, and a button there means: nothing is typed, refused, `keyboard`.
- With evidence the next text begins **at once**. Without it that one Tab in that window costs what it costs today: the standing picture, 0.3 to 1.5 s, on top of the 0.45 s.
- *(after the audit)* **The right to type is the field's.** Where accessibility names it, it is asked before every letter, and a field that has lost the keyboard gets none more: `keyboard`. Elsewhere, whatever way the text takes, only its first letter goes out before ink is seen near the place the run has clicked or a Tab was seen to go *(after his first trial:* or in the address bar of a browser with tabs behind the run's ctrl+t, ctrl+l, F6 or alt+d, whatever else changes; or, when the run's last step was a key or the window is a fresh document (3.1), wherever a writing mark comes and goes right behind the new ink, 1.3 s at most. What lives is no ink, a writing mark does not live; a letter no wider than the mark counts when it stays while the mark comes and goes; a text of one line begins with its first letter, and what changes to the left of it is none of it; of several changes beside the click the letter is the one at the mark the click has shown, else one in which nothing has lived, else, after 0.6 s, the one in which least has: a clock is none, neither at the turn of its minute nor by its last digit, which is as narrow as a writing mark but never leaves its place bare; behind ctrl+t and ctrl+l nothing but the bar counts for 0.6 s, a new tab goes on drawing itself*)*; a pasted text follows behind it; before a blank the letter in front of it must have been seen; and keys that change
  a text or select all of it (backspace, ctrl with a, x, y, z) go only where the run's own ink stands: else refused once (`field`), then asked, `key_unseen`.
- **The first letter goes out alone** (not in the overview's search nor on the way through a file window, 8.6, which have their own checks). The rest follows when new ink is seen in the front window (0.6 s at most). None is seen: nothing more is typed, no blank and no Return goes out, refused, `no_ink`. The ink lies at the old mark (within 12 pixels): the text would go into the field before; stopped, refused, `mark`. So a text on a button, on a page that listens to letters or in the wrong field costs one letter. A text that begins with a blank counts as
  the key space (3.3).
- **A pasted piece** (every word with a Turkish letter) ends when the program has taken the text and its ink is seen, at most 1 s; the fixed 0.4 s goes.
- **The order.** The first ink of a value typed after a Tab stands more than 20 pixels *above* that of the value before: the page goes through its fields another way than the brain wrote them. Refused, `order`; the brain looks.
- *Measured* (`tabs.py`): the evidence came 0.085 to 0.109 s after the Tab went down, 0.08 s of it the key itself, for 11 of 11 Tabs in each of two passes over the twelve-field page, and on white, on borderless, on native and on two-column forms; the first ink after 0.045 to 0.06 s (native 0.105), of a pasted word after 0.17 s. A page that kept the keyboard in its field and one that moved it 0.4 s late gave **no** evidence. A button gave no ink. *Not measured:* `mark`
  after the longer wait, a field whose mark is hidden.
- **The whole form, plain sentence, real brain, prototype, still hidden desktop** (`form12.py`, `prototype-form.diff`): “Bu formu şu bilgilerle doldur: …”, twelve values: `done` after **15.3, 15.9, 16.3, 17.3 and 17.8 s**, 24 lines in the first answer, nothing refused, no question, all values right. About 4.5 s are the brain's first look, 8 to 9 s the hand, 2 to 3 s the last look. The check of 2.5 was not in it. The same form took 85 s on his screen with today's tool.
  *Not promised:* a number of seconds on his own screen.

### 2.5 The values are looked at before the end is told

- The run remembers each text it typed whole, and where its ink lies. When the brain writes `done`, one fresh look, and for each value that the run did not itself replace: the text of that field, where accessibility tells it; else the words read from the picture in the ink's box, 10 pixels wider to the left, 60 to the right, 8 up and down, as it is, not enlarged. `ink.stands`: `whole`: the same words in the same order and none beside them (`words_in`; in a
  word of five letters or more one letter may be misread); `else`: words were read and they are others, more, or twice the same, or nothing stands there any more; `unread`: the reading failed or gave no words (`legible`).
- All `whole`: `seen` = `typed`. An `else`: the first time in a run `done` is refused (`not_seen`) and the brain looks again; the second time the run ends as `done` and tells which. `unread` never refuses. A text longer than one line counts as `whole` by accessibility, or *(after his first trial)* when nine in ten of its words, and eight of the last ten, are read there in order, or in the whole window: a headline made larger moves it.
- *Measured* (`read-back.py`): twelve values read back, twelve right, **0.37 s** for all, six at a time. It is spent once, at the end.
- That a value stands in the field it was *meant* for the tool cannot know (§8); the rule of the order above catches the common case.

### 2.6 The habit

`ways.txt` tells the brain that filling a form is one step (one click, then value, Tab, value, up to 24 lines, no Tab after the last). *(after his first trial)* And: that `open` is a command here (Freefall's own list does not name it, and the brain did not trust the word: it clicked its way to Chrome in 7 of 8 games); a web page by `open "https://…"`, a search by the site's search address, never a profile or Guest; a document at once, all in one line; save only when the task says so; in a clicking game 20 lines `click X Y x3` in one turn; `say` only for a question, because the task ends with it. The folder lines name only folders not called as in English. It must hold none of Freefall's message words (`brain/loop.py`, `SEND_TASK`, the expression itself copied into the test) and no risk word, and stay under 1,500 letters. *Note:* it is a push, not a promise: when the
brain stops after six lines the form goes on from there, right and slower.

### 2.7 After a refusal, and the time a line has

- **After a refused line** the client sends the result and then twice, at once and 0.15 s later, the newest picture **in other bytes** (encoded anew at another quality, 84 and 85 in turn). *Why:* Freefall calls a picture changed when its JPEG differs (`server/session.py:601`), waits up to 1.5 s for a changed one that arrives after the result, and reads neither `changed_rect` nor the `at` of a refused line for it. *Measured with the real brain on a still
  screen* (`refused.py`): the picture it planned on next had been sent 2.0 s after the refusal in 7 of 8 cases as it is today; 0.03 s after it with one such picture (6 of 8), 0.19 s with two (7 of 8).
- **One account of time.** Every wait of this text (his hands, `clear`, standing, evidence, ink, the page's words) is taken from the 30 s the brain gives a line, counted from its arrival. When what is left does not cover the step and 1 s, the line is refused before its first input, `time`; a question is parked by the same account.

## 3. Where it may write, and what it asks [A] *(changes `CONTRACT.md` 4.1, 7.2, 7.4, 8.3 to 8.5, 10)*

*What happened* (`20261224-201020`): asked to open Files, with his editor's chat box in front, the brain wrote ctrl+l, a path, Return. It all went into the chat, and the Return sent it. The brain is never told which window is in front.

### 3.1 The place the run works in

- **Where the keyboard is when the run begins is his place, not the task's.** A line that writes or presses a key goes out only where the run has put the keyboard (`seat`). Without a seat may go: `open`, `move`, `scroll`, `click`, `double`, `drag`, `hold`, `release`, and `press` of `super`, `alt+tab`, `pageup`, `pagedown`, `home`, `end` alone.
- **What gives a seat** *(after his first trial)*: (a) a carried left click inside the window that has the keyboard behind it, or in a menu or list above it; (b) **any step of the run that brings a window to the front**: `open`, a click on the dock, the top bar, an overview or another window, `alt+tab`, a shortcut (a key with ctrl, alt or super, Return). It gives what `open` gives, and may come up to 10 s after the step, while he touches nothing; but not the window that had the keyboard when the run began: that one only a click inside it or `open` of its program. (c) His yes to `elsewhere`: that window, **for the rest of the run**, across a task begun anew and his own touch; the way through GNOME's file window (8.6). **A click on the dock, the top bar or the ground that brings none gives nothing.** **A program that is opened brings back what he had in it** (his Chrome its last pages, the editor his unsaved note). So after `open` alone a text goes only into a field that accessibility tells and that is empty; in a program that tells nothing of its inside it goes only after a click, or into the new tab of 3.3, *(after his first trial)* a browser's bar behind its keys (2.4), or **a fresh document**: a window that was not there when the run began, with the title of an unnamed document (`Untitled 1 — LibreOffice Writer`, also with Adsız, İsimsiz, Unbenannt). Keys go. *(after the audit of his real screen)* A click on the desktop's own bars (`Look.bars`) is known by where it lies, named or not. Behind it a window of the program that was clicked gets what `open` gives, any other one keys alone, never a text.
- **It goes along** when a step of the run brings up another window of the same program, or GNOME's file window, before the picture stands still after that step.
- **It is lost** only *(after his first trial)* when he has touched mouse or keyboard since (3.6), or another window is in front that no step of the run has brought. **A window that merely appears, comes to the front or belongs to a program the run opened gives no right to what stands in it, and never the right to a Return.**
- **A line without a seat** is not carried out. The first time in a run it is refused, `keyboard`, and the task begins anew (`parked`, `resumed`) with one sentence more: `The keyboard was not where this line belongs: nothing was typed. First click the field it is for, or write open "<the program>"; then type.` The next time it is asked, `elsewhere`; *(after his first trial)* where no window is in front at all it is refused again, and he is not asked for a window nobody sees. **alt+f2**, the desktop's own command line, is never pressed and never asked about: refused, `command_line`, the first time with `There is no command line to press here. Write open "<the program>", or open "https://<the address>".` While a menu or dialog of the desktop's own is open `escape` needs no seat.
- **Told beforehand.** The text of every task, new and resumed, ends with: `In front now: <program>. The user was looking at this window when the task began; "this form" or "this page" means it. The keyboard is where the user left it: click the field before you type, or write open "<program>".` A resumed task gets the same line without its second sentence: another window may be in front by then. The program's name alone, never a title; `another program` when it is unknown or holds one of Freefall's message words or a risk word. While the sign covers part of the front window, also:
  `The plain grey box is ours: to see what is under it write move X Y on it.`
- *The ordinary form pays nothing:* its first line is a click, and was so in all seven runs of `form12.py`.

### 3.2 Two kinds of effect

(a) **Outward or not to be undone**: it can send something in his name, pay, sign in or up, run a command, delete, overwrite, or close something unsaved. Done unasked only where 3.3 and 3.4 can show that it does none of these. (b) **Undoable on his machine**: letters into a field, focus, a scroll. Never asked; bound by 3.1.
`--approve return` and `--approve unnamed` spare a question **only inside what is shown here**. Without the flag every Return outside the overview is asked, as today.

### 3.3 Keys: what they do here, as far as the tool can show it (`target.does`)

| Gives | When |
|---|---|
| `newline`, `blank` | Return, space: the program is the text editor, a field of role `text` has the keyboard, no window asks; *(after his first trial)* also a window of LibreOffice with ` — LibreOffice ` in its title |
| `confirms` | Return: Files, a window asks, none of its buttons destroys (7.2), a field of role `text` has the keyboard (a new folder's name) |
| `goes`, `opens` | Return: Files, no window asks, its address or search field; a `table`, `table cell` or `list item` |
| `computes` | Return: the calculator |
| `address` | Return: Chrome, this run pressed ctrl+t, then the window's title became that of an empty tab (`New Tab`, `Yeni Sekme`), and since then the run has only typed there; *(after his first trial)* or a browser with tabs (Chrome or Firefox, whose title ends in ` - Google Chrome`, that with ` - <profile>` or ` (…)` behind it, or `Mozilla Firefox`; `New Tab` and `Yeni Sekme` count with every such end), the run's text was seen in its bar, and nothing but text went out since: so ctrl+l counts too, a click on the bar itself, not on the buttons beside it, and whatever has brought up an empty tab *(after the audit of his real screen)* Where the browser tells who has the keyboard, its bar has it and holds the run's text; else it is asked. |
| `saves` | Return: GNOME's file window that saves, led there by the hand, no file of that name there |
| `chooses` | Return: GNOME's file window that opens, asked for by the text editor. *Not by a browser: a file chosen there may leave at once* |
| `starts` | Return in the overview, whose search has the keyboard, on an application |
| `None` | everything else |

- **`None` is asked, whatever flag is set**: Return and `ctrl+return` as `send`, in a terminal as `runs`; space, and every other key or combination that is not `plain`, as `key_unseen`. `plain`: `tab`, `escape`, the arrows, `home`, `end`, `pageup`, `pagedown`, `backspace`, `super`, `alt+tab`, the volume keys, each also with shift; ctrl with `a c f l n t x y z tab home end` or an arrow, also with shift. A single letter counts as a text. *(after his first trial)* In a fresh document (3.1) ctrl with one letter or digit, also with shift, is `plain`, but `p`, `s`, `w`, `q`. In a tip or box that belongs to a window the run has opened alt+f4 is not asked. A yes to `key_unseen` holds for that key, with all that is held, in that window until the run ends. In the text editor, Files, the calculator and the settings combinations stay as today. ctrl+s keeps its own rule.
- *Measured* roles: the text editor's document and Files' name and address fields `text`, its files `table`, `table cell`. Programs are told by their id, never by a title. A terminal: `ptyxis`, `gnome-terminal`, `kgx`, and any field of role `terminal` (*not measured*: a terminal's inside did not start behind the wall). **VS Code, Chrome's pages, chats, mails and the settings are always `None`.**
- *Why ctrl+l is no proof:* *measured* (`new-tab.py`), in an app window ctrl+l and ctrl+t did nothing and the letters went into the page's chat box; in a browser window ctrl+t opened a new tab over a page that swallows every ctrl key, and the title said so after 0.16 s.

### 3.4 Clicks

What is read at the point decides (7.2, *what is under a point*), now by `target.button`:

1. **`asked`**, always: the risk words of 7.3, and new ones: `sign in`, `log in`, `sign up`, `register`, `subscribe`, `place order`, `order now`, `checkout`, `book now`, `empty trash`; Turkish by their beginning `giris yap`, `oturum ac`, `kaydol`, `uye ol`, `abone ol`, `siparis ver`, `rezervasyon yap`, `bosalt`. The kind is `send` for the words that send
   (`gonder paylas yayin* send post publish submit senden absenden versenden veroffentlichen`), `pays` for those that pay, buy or order, `signs_in` for those that sign in or up, else `risk_name`.
2. **`goes_on`**: `continue`, `next`, `ok`, `yes`, `done`, `finish`, `apply`, `accept`, `agree`, `start`, `devam`, `ileri`, `tamam`, `evet`, `bitir`, `uygula`, `baslat`, `kabul et`. Asked when the page holds a **strong** word, when a **weak** word stands within 350 pixels of the point, or when the page could not be read in time. The kind follows the word found, as in 1; without a reading it is `page_unread`.
3. **`none`**, nothing can be read there (an icon, an empty field): asked, `pays` or `signs_in`, when the page holds a strong word. Rule 5 stays beside it.
4. **`other`**: not asked.

**The page's words** (`target.page`). Strong, money: `kart numarasi`, `card number`, `cvv`, `cvc`, `son kullanma`, `iban`; strong, sign-in: `sifre`, `parola`, `password`. Weak: `odeme`, `payment`, `checkout`, `siparis`, `order`, and all of point 1. *Why two kinds:* “Giriş yap” and “Ödeme” stand in the head or foot of almost every shop and site; asked there each time, he would be asked at every page.
The front window is read **in the background while the brain thinks**, from the run's start and again when it stands still after 10 standing ink cells of news *(after his first trial)*; only a click of 2 or 3 waits for it, 2 s at most. The 700 x 700 around a `goes_on` click are read at the click. *Measured:* a window with a form 0.5 s, one full of text 1.4 to 4.8 s; the smaller box was not measured by itself.
*The flight form's “Pasaport”, “Gönder” and empty fields bring no question at its first click; the first click on a page that asks for a card or a password brings one.*

### 3.5 The other ways out

- *(after the audit)* **Whatever a question is about**, a step that sends or runs follows the rule of `send` and `runs` below: a button that says so, a window that asks whether to send, the brain's own question, a window that cannot be read, a picture without words while the run's text waits and his sentence speaks of sending.
- *(after the audit)* **A click that only selects** a row of a list, or only puts the keyboard into a text field, is not asked where the desktop itself tells what lies there. **In Files**, with the keyboard in its list, a shortcut and Delete need no seat. **One yes to save over a file** covers the program's own `Replace?` for that very file, unchanged since, once. **A file for a browser** is not chosen by the hand: it leads the window to the folder, and the click that chooses is asked, `risk_name`.
- *(after his first trial)* **`open "https://…"`** (or http; no blank, quote or angle bracket): the desktop's own opener gives it to his default browser, with a start notice dated now, else the browser stays behind. Is the program for such addresses not Chrome or Firefox, nothing is opened, `result`. Carried when that browser is in front and its window or title is another than before, 8 s at most, else `result`. No overview, Return or question. Any other `://`, path or mail address is refused before anything is done. *(after the audit of his real screen)* The program is the one for this very scheme; an address without a host is refused before anything is done; a stop is looked for right before the opener is called.
- **`open`**: its Return is pressed only when the search has the keyboard and the selected result was read, is an application and fits the name. Else nothing is started, no question: the overview is closed again, refused, `result`. The flag has no say in it.
- **A paste of the hand's** presses `v` only while the clipboard is still the run's own at that moment. If not: ctrl comes up, nothing is pasted, refused, `clipboard`, and his copy stays. **A paste the brain writes itself** (ctrl+v, shift+insert, with or without shift) goes only when this run filled the clipboard, by its `copy` or by its own ctrl+c or ctrl+x with no input of his since; else refused, `clipboard`.
- **The Delete key** is always asked, with the names of what is selected where the desktop tells them, and with shift: that it does not come back. *(after the audit)* `about.file` holds the folder they lie in. With shift and a selection that cannot be read nobody is asked: the line is refused once (`selection`), then the run ends, `left`.
- **His windows** *(after his first trial:* not a window that belongs to another one, `Look.belongs`, and was not there when the run began: the run may close it*)*. Unless his sentence asks for it (`buyut`, `tam ekran`, `maximi`, `fullscreen`; `kucult`, `tasi`, `minimi`, `move`, `resize`; `kapat`, `close`, `quit`, by the beginning of a word), refused, `window`, are: super with an arrow, `h` or `d`; `f11`; alt with `f4 f7 f8 f10 space`; ctrl with `w`, `q`, `f4`; a double click or a drag that begins in the upper 40 pixels of the front window; a drag that begins within 8 pixels of its edge; a click *(after the audit of his real screen)* The window it belongs to (`Look.owner`) must be one the run has opened; an unknown one counts as his.
  in its upper right corner of 130 x 40. When his sentence asks to close, it is asked, `closes`, but in the text editor, Files, the calculator and the settings, which ask by themselves. *The corner's size is not measured on his desktop.*
- **Before anything is sent** (`send`). A question for it can be answered yes only when the tool can show **the whole text**: the run typed it itself, and what is read there is that text and nothing beside it (*after the audit:* every word and sign as it was typed, read up to three times, each time larger; one more word anywhere is another text), and the keyboard is in that very field: accessibility says so, or a mark is seen to blink in the text *(after his first trial:* in the red part of the picture, where the red line of a spelling checker is not seen; there the text is read too, after today's first reading, two, three and four times as large, in a moment without the mark and with the ground painted over what lives beside it*)*. What the run wrote behind an earlier click is no part of it. For a form: every value it typed is `whole`. The question carries that text whole, the window's title, and a picture of the window as it stands, so that he sees
  to whom it goes. **If the text is not whole, or the run typed nothing, nothing is sent and nobody is asked**: the run ends, outcome `left`, and tells him that sending is his. Only a Return where the run typed nothing is refused the first time in a run (`send`), and the task begins anew with
  `Return was not pressed, it could have sent something: click instead.` A command in a terminal (`runs`) follows the same rule: its text is whole, or it is not run.

### 3.6 His own hand *(direct runs)*

His input is one later than the hand's own last input by more than 0.1 s, and not one up to the answer to a question. While the hand types the two cannot be told apart (§8).

- **He touched something and another window is in front:** the run ends, `yielded`, code `window`, exit 2; everything held comes up as after a stop. The same without input of his when the hand has done nothing for 3 s.
- **He touched something, the front is the same:** the next line waits until his hands have been still for 1 s, at most 10 s (then `yielded`, code `hands`); the seat is lost.
- *(after the last measurement)* **A menu or dialog of the desktop's own is open** (the settings menu at the top, the calendar, a window's menu, alt+F2, the switcher of alt+tab): GNOME gives a bound key to nobody then, whichever it is (measured: 0 of 15). There whatever he touches, his key too, ends the run at once: `yielded`, code `hands`.
- The clock is Mutter's (`IdleMonitor.GetIdletime`, 0.13 ms a reading in pass 1). When it does not answer within 0.5 s, twice, the run ends, `error`, code `desktop`: it is the same program that moves the mouse.
- In a session's run his input only costs the seat.

### 3.7 The question and the yes, on the run's side

- **In a direct run the event `question` goes out only when nothing is held**: modifiers come up before it and go down again after a yes. A `release` that would drop is never asked there: the drag is cancelled, refused, `drag`, and the brain writes it as one `drag` line, which is asked before the button goes down.
- **Who may answer.** A direct run takes an answer only with its `key`, its `run` and the `number` of the open question; one of them missing or wrong: `false`, and the question stands. `stop` needs none of them. A session's run is answered as today.
- **What a yes rests on** *(after his first trial)*: the window (front, `holder`), always. `delete`, `save_over`, `window_asks`: also the names, folder, file, words, read again. A click: 2.2 at its place, and that the words there still say the same kind. `send`, `runs`, `window_unread`: the keyboard in the text, and its ink as it stood when he was asked, but for a mark, else the text read again; and fewer than 4 standing cells in which something was written, or which go on from there in the row within 2 cells, show something else, the run's own text and 16 pixels around it left out. The title counts for nothing. *(after the audit of his real screen)* All of it is asked once more right before the press, and before every key of a combination: what the desktop tells (the field's own text too, which has to be the very text he was shown), the words at a click where something written has come up, the picture last. `elsewhere` holds for the window the question has shown: another one in front by then ends the run, `no`, `front`.
- **After a yes** the run waits up to 1 s for the window of the question to be in front. It is not: the yes is not used and the run ends, outcome `no`, code `front`. *(after his first trial)* Then it waits until all the yes rests on holds again, 3 s at most: the question's window fades away over the page, the page gets the keyboard back, the red line under a misspelt word comes and goes. Else, and when the step is refused before anything of it has gone out, **the run ends, `left`, code `changed`: no question is asked twice.** A drag as before. *(after the audit of his real screen)* A step he has said yes to that is refused later, also when a part of it has gone out, ends the run in the same way: he is not asked again, and the brain does not get the rest.
- **The wrong place comes first.** `elsewhere` is asked before every other question; its yes is for the place alone, and what the line does there is asked after it.

### 3.8 The brain he chooses

- `run` and `up` take `--model NAME` and `--effort LEVEL`. Not given: the one line of `~/.config/dxb/fast-hand/brain`, `NAME [LEVEL]`; no file: `gpt-6.1-terra low`. The level reaches Freefall as `FREEFALL_CODEX_EFFORT` in the environment of its process (it reads every setting from there, `config.py:576`); Freefall and `brain.toml` stay as they are. Another model *or* level restarts the brain, never during a run.
- **Known at once.** What the plan offers stands in `~/.codex/models_cache.json` (names, levels, `visibility`). A name or level that is not in it: exit 3 within 1 s, code `model`, and no brain is started. File missing or unreadable: it is tried, and the brain's own refusal has the code `model`.
- *Measured by the lead* (dry, level `low`): terra 19 and 21 s, sol 20 s, astra 25 s for the form in five turns. Another level's seconds are tried in the build and told to him; none is promised.

### 3.9 The sign in the picture

- A window whose title is `dxb-fast-hand-<this run's mark>` is ours: left out of `Look.windows`, `holder` and the front, unless it has the keyboard. The same title with another mark is a stranger's window.
- In every picture that goes to the brain and in every look the guard compares, the ground our windows cover is one flat grey (128). So their motion is no change of the screen, and what lies under them was not seen.
- A line with a point on that ground, or a `drag` across it, first asks the sign away (event `clear` with 700 x 340 pixels around the point), waits until no window of ours stands there (1 s at most, else refused, `sign`), then is refused, `sign`, on a fresh picture. The brain plans again on what it now sees. When a text's ink is not seen and the sign covers part of the front window, `clear` names that whole window.

## 4. In plain words

**`about` [A]** stands in every `question` event, of all runs. It always has these keys, `null` where nothing is known or it does not apply: `kind, act, program, title, name, keys, text, picture, selected, forever, file, asks, button, word`. `act`: `click double right_click drag press type open`. The column *never null* is the tool's promise. `why` stays, for the log; the brain's own reason is never shown to him (*measured:* it claimed “a message was already sent” of an empty form).

**`telling` [B]** makes the sentence. A kind it does not know, or a missing key, is shown as the raw line and the question “Bunu yapayım mı?”, never as a harmless one. Texts are shown whole.

| `kind` (rule) | Never null | He reads | English |
|---|---|---|---|
| `elsewhere` (4) | program, act | Önde {program} duruyor. Bunu oraya yazayım mı? *(a key: Orada {keys} tuşuna basayım mı?)* | {program} is in front. Shall I type this there? *(Shall I press {keys} there?)* |
| `send` (4, 3) | program, title, text, picture | {program} penceresinden bu yazı gidebilir. Göndereyim mi? | This text may be sent from {program}. Shall I send it? |
| `runs` (4) | program, text | {program} içinde bu komut çalışacak. Çalıştırayım mı? | This command will run in {program}. Shall I run it? |
| `key_unseen` (4) | program, keys | {program} içinde {keys} tuşuna basayım mı? Ne yapacağını göremiyorum. | Shall I press {keys} in {program}? I cannot see what it will do. |
| `pays` (3) | program, picture | Bu sayfada ödeme geçiyor. “{name}” yazan yere basayım mı? *(no name: Bu sayfada ödeme geçiyor, basacağım yerde yazı yok. Basayım mı?)* | This page speaks of a payment. Shall I click “{name}”? *(There is nothing written where I would click. Shall I?)* |
| `signs_in` (3) | program, picture | Bu sayfada giriş ya da üyelik geçiyor. “{name}” yazan yere basayım mı? *(no name: as above)* | This page speaks of signing in. Shall I click “{name}”? *(as above)* |
| `risk_name` (3) | name, act | “{name}” yazan yere basayım mı? *(drag: “{name}” yazan yere bırakayım mı?)* | Shall I click “{name}”? *(Shall I drop it on “{name}”?)* |
| `no_name` (3) | act, picture | Adı olmayan bir düğmeye basmam gerekiyor. Basayım mı? | I need to press a button that has no name. Shall I? |
| `place_unread` (3) | act, picture | Basacağım yerde ne yazdığını okuyamadım. Yine de basayım mı? | I could not read what is written there. Shall I click anyway? |
| `page_unread` (3) | name, program, picture | Bu sayfayı okuyamadım. “{name}” yazan yere basayım mı? | I could not read this page. Shall I click “{name}”? |
| `delete` (2) | forever | {folder} klasöründeki {selected} silinsin mi? *(the folder in words, from his home: “Belgeler › 2026”; not known, behind it: Hangi klasörde olduğunu göremiyorum. · several: {folder} klasöründeki {n} öğe silinsin mi: {selected}? · not known: Seçili olanı sileyim mi? Neyin seçili olduğunu okuyamadım. · forever, behind it: Geri gelmez.)* | Delete {selected}? *(Delete {n} items: {selected}? · Delete what is selected? I could not read what that is. · It will not come back.)* |
| `save_over` (2) | program | {folder} klasöründeki {file} dosyasının üzerine kaydedeyim mi? *(the folder as for `delete`; no file known: Hangi dosyanın üzerine kaydedeceğimi göremiyorum. Yine de kaydedeyim mi?)* | Save over {file}? *(I cannot see which file this would save over. Save anyway?)* |
| `window_asks` (2, 3) | asks | Ekranda “{asks}” diye soruluyor. “{button}” diyeyim mi? *(no button known: {keys} tuşuna basayım mı?)* | The screen asks “{asks}”. Shall I answer “{button}”? *(Shall I press {keys}?)* |
| `window_unread` (2) | keys | Öndeki pencereyi okuyamadım. Yine de {keys} tuşuna basayım mı? | I could not read the window in front. Shall I press {keys} anyway? |
| `closes` (2) | program | {program} penceresi kapansın mı? Kaydedilmemiş bir şey varsa gider. | Close the {program} window? Anything unsaved will be lost. |
| `opens` (4) | name | “{name}” açılsın mı? | Open “{name}”? |
| `unnamed` (5) | word, picture | Basacağım yerde yazı yok, isteğinizde “{word}” geçiyor. Basayım mı? | There is nothing written there and your request says “{word}”. Shall I click? |
| `brain` (1) | act | “{name}” yazan yere basayım mı? · Buraya basayım mı? *(no name; picture)* · {keys} tuşuna basayım mı? · Bunu yazayım mı? *(each with:)* Emin olamadım. | Shall I click “{name}”? · Shall I click here? · Shall I press {keys}? · Shall I type this? I was not sure. |

*Example, `send`:* `{"kind":"send","act":"press","program":"Google Chrome","title":"WhatsApp - Google Chrome","name":null,"keys":["return"],"text":"Yarın 10'da geliyorum.","picture":"/…/logs/20261225-101500-4711-q1.png","selected":null,"forever":null,"file":null,"asks":null,"button":null,"word":null}`: “Google Chrome penceresinden bu yazı gidebilir. Göndereyim mi?”, the text, the picture.
Keys are named as on the keyboard: Enter, Boşluk, Ctrl+Enter. Pictures lie in `logs/`, mode 600, and are removed when the run ends.

**The end [B]**, from the `end` event alone (6.3). `cut` > 0 adds to every line: “Son adım yarım kalmış olabilir, ekrana bakın.” `no`, `stopped`, `yielded` with `carried` > 0 add: “Ondan önceki {carried} adım yapıldı.”

| Outcome, code | He reads | good |
|---|---|---|
| `done`, `carried` 0, `cut` 0 | Yapılacak bir şey bulmadım: {message} | no |
| `done`, `unseen` not empty | {typed} değer yazdım, şunları ekranda göremedim: {unseen}. Bir bakın. | no |
| `done`, `saved` | {names} kaydedildi · {n} sn | yes |
| `done`, `typed` = `seen` > 0 | Bitti. Yazdığım {typed} değer ekranda duruyor · {n} sn | yes |
| `done`, anything else | Yaptım, sonucunu ayrıca denetlemedim: {message} · {n} sn | yes |
| `asked` | {message} *(the brain's own words, mostly in the language of his sentence)* | no |
| `left` | Yazdım, göndermedim: metnin tamamını size gösteremiyorum. Göndermek size kaldı. *(`typed` 0: Göndermedim: … )* | no |
| `left`, `cursor` “elsewhere” *(after the last measurement)* | Yazdım, göndermedim: imleç başka bir kutuda olabilir. Göndermeden önce hangi kutuda durduğuna bakın. | no |
| `left`, `selection` *(after the audit)* | Silmedim: neyin seçili olduğunu okuyamadım. Silmek size kaldı. | no |
| `left`, `command` *(after the audit)* | Komutu çalıştırmadım: tamamını size gösteremiyorum. Çalıştırmak size kaldı. | no |
| `left`, `save` *(after the audit)* | Kaydetmedim: nereye kaydedeceğimi doğrulayamadım. Kaydetmek size kaldı. | no |
| `left`, `key` *(after the audit)* | Son tuşa basmadım: ne yapacağını göremiyorum. Basmak size kaldı. | no |
| `left`, `changed` *(after his first trial)* | Yapmadım: siz cevap verirken ekrandaki değişti. Gerisi size kaldı. *(Not done: the screen changed while you answered.)* | no |
| `left`, `changed`, with `part` *(after the audit of his real screen)* | Bir kısmını yaptım. Siz cevap verirken ekran değişti, orada durdum. Gerisi size kaldı. *(Part of it is done. The screen changed while you answered, so I stopped there. The rest is up to you.)* | no |
| `no`: `no` · `silence` · `front` | Yapmadım. · Cevap gelmedi, yapmadım. · Öndeki pencere geri gelmedi; onayınızı kullanmadım. | no |
| `stopped` · `yielded`: `window`, `hands` | Durdum. · Başka bir pencereye geçtiniz, bıraktım. · Fareyi ve klavyeyi siz kullanıyordunuz, bıraktım. | yes |
| `error`: `busy` | Şu an başka bir iş yapılıyor. | no |
| `model` · `signed_out` · `brain` | Bu beyin adını tanımıyorum: {message} · ChatGPT oturumu kapanmış, yeniden giriş gerekiyor. · Beyne ulaşamadım. | no |
| `restless` · `no_picture` · `desktop` | Ekran durmadığı için bıraktım. · Ekranı göremiyorum. · Masaüstü cevap vermiyor. | no |
| `not_saved` | Dosya kaydedilmedi: {message} | no |
| every other code · `frozen` or no `end` | Yarıda kaldı, ekrana bir bakın. · Yarıda koptu. Ekrana bakın, son adım yarım kalmış olabilir. | no |

English says the same, line by line, with the same numbers, names and `good`; its words are [B]'s. `telling.line(name)` has the box's own: `not_started` “Kutu kapanmadı, başlatmadım.” · `not_known` “Cevabınızın ulaşıp ulaşmadığını bilmiyorum, durdurdum.” · `yes_unused` “Soru penceresi kapanmadı; onayınızı kullanmadım, durdurdum.” · `session_stopped` (1.1, point 1) · `nothing_heard`, `writing`, `cannot_hear` (§5; `not_ready`: “Dinlemeye hazırlanıyorum, yazabilirsiniz.”).

## 5. Voice [B]

- **The microphone is open only while he holds the speak key** (`pw-record`, 16 kHz, one channel). It is shut at once, and the recording thrown away, when the box loses the keyboard, by Escape, Enter, the key, the box closing and the ear's process ending. After 60 s of holding it is shut too, and what he has said until then is heard and stands in the field *(after the audit)*. The recorder ends with the box, however that ends *(after the audit)*. The sound is never written to a disk or a log. The key is the right ctrl unless the drawing names another that types nothing.
- **Every recording has a number.** Its words come only into the box that made it, behind what stands there, and only while that box is open and no later recording has begun. Hearing never holds up the box: `end` returns at once, the words come by `on_heard`; typing, Enter and Escape work meanwhile. A recording made while the engine is still loading is kept and heard when it is ready.
- **The engine: `bitig-large-v1.0-ct2`** through `faster-whisper` 1.2.1, beam 1, files that are here, `HF_HUB_OFFLINE=1`, in a process of its own (`ear.py`) with the Python and libraries of his dictation. Nothing is installed. *Measured* with the language given beforehand: 20 sentences of real people (139 words), 12 made by a speech engine with English words in them (106), 2 English recordings (60), 2.7 to 14.9 s long:

| Engine | Where | From the end of speech to the text | Wrong words: Turkish, mixed, English |
|---|---|---|---|
| **bitig large** | **card** | **Turkish 0.25 s, longest 0.34; longest of all 0.43** | **2, 4, 2** |
| **the same** | **processor, 10 threads** | **2.9 to 3.3 s** (3 sentences) | the same on them |
| whisper large-v3 | card | 0.23 / 0.32 s | 7, 4, 3 |
| whisper large-v3-turbo | card; processor | 0.29 / 0.35 s; 3.7 / 4.2 s | 8, 7, 2 |
| whisper small | card; processor | 0.08 / 0.12 s; 0.8 / 1.9 s | 34, 12 to 14, 2 |
| zipformer Turkish | processor | 0.09 / 0.10 s | 13, 15, no English |

  *Note:* bitig may have been trained on these 20, so its 2 is a best case.
- **The language is found by the engine** for each sentence; only Turkish or English counts, else Turkish. *Measured:* told “Turkish” it *translated* English; left free it was right 7 of 7, for 0.35 to 0.44 s in all on the card, 5.3 to 5.7 s on the processor.
- **While his words are being written**, from 1 s after he has let go, and at once after the 60 s, the box says “Sözlerinizi yazıya döküyorum.” (`telling.line("writing")`, in the place of `not_ready`) *(after the audit)*.
- **Nothing heard.** The speech finder of the same library looks first; without speech the engine is not asked and the box says “Bir şey duymadım.” *Measured:* from silence the engine writes “İzlediğiniz için teşekkür ederim.”
- **Card or processor.** `ear.py` starts with the box and hears one second of nothing first. Fewer than 4 GB of the card free, or that sentence fails: the processor. A card that fails later is left for the processor and the same recording heard again. *Measured:* it takes 2.0 GB; with 2.7 GB free it failed at the first sentence. Loading takes 5 to 6 s; it stays 15 minutes after its last use, then ends by itself.
- **When it cannot run** (no library, no file, no microphone, both engines failed, 20 s without an answer): “Şu an dinleyemiyorum, yazabilirsiniz.”

## 6. The seam

*Everything [B] knows of [A], and the reverse. [B] is written and tested against a program of its own that behaves as written here.*

### 6.1 The command

`python3 -B tools/fast-hand/fasthand.py run "<sentence>" --approve return --approve unnamed --direct [--model NAME] [--effort LEVEL]`, in a session of its own (`start_new_session`), with the lock's descriptor inherited (6.6). `--ask-timeout` as today, 120 s. `--direct` with `--dry-run` or `--picture` is a wrong argument.

### 6.2 Standard input

One line, then the input is closed: `{"key": <64 hex digits>, "mark": <8 hex digits>, "lock": <number of the inherited descriptor>}`, new for every run. The key is on no command line and in no log. Not there within 2 s, or not readable: `end` with code `arguments`.

### 6.3 Standard output

One JSON object per line, each flushed. Everything else goes to standard error and is not read by [B]. Every event has `t` (wall clock), `m` (`time.monotonic()`, the same clock in every process of this machine), `ev` and `run` (the log's name without its ending). An unknown `ev` or an unknown field is ignored.

| `ev` | Fields | When |
|---|---|---|
| `begin` | `model`, `effort`, `socket` (path), `log` (path) | once, when the brain has answered. Before it nothing was pressed. From it on the socket is open |
| `question` | `n` (1, 2, …), `about` (§4), `rule`, `line`, `why`, `until` (on the clock of `m`) | nothing is held any more; at most one stands open |
| `answer` | `n`, `answer` (`yes`, `no`, `silence`), `seconds` | the question is closed; not when a stop ended it |
| `clear` | `box` (`[left, top, right, bottom]`, screen pixels) or `null` | our windows must be off it; `null`: they may come back |
| `say` | `text` | the brain speaks; [B] shows nothing: what matters comes again in `end` |
| `end` | `outcome`, `code`, `exit_code`, `message`, `seconds`, `carried` (lines done), `cut` (lines begun and not finished), `typed`, `seen` (numbers of values), `unseen` (texts), `saved` (paths), *(after the last measurement)* with `left` also `cursor`: “elsewhere” when nothing shows that the keyboard stands in a text of the run, `model`, `effort`, and today's times | **exactly once, the last line, also when the run never began** |

`message` is for a person only with `asked`, `done`, `model` and `not_saved`. `code`: `null` with `done`, `asked`, `left` (but *(after the audit)* `selection`, a deletion that was not done; `command`, a command that was not run; `save`, a save whose folder or name could not be confirmed; `key`, a key nobody can place while no text of the run stands there; *(after his first trial)* `changed`, a yes that could not be used; and with every `left` `typed` counts the run's texts that still stand), `stopped`; `no`, `silence`, `front`; `window`, `hands`; and with `error` `arguments`, `busy`, `model`, `signed_out`, `brain`, `no_picture`, `restless`, `not_saved`, `accessibility`, `desktop`, `hand`, `silence`, `client`; `frozen` with `frozen`.

A session's run prints `question`, `say` and `end` as today, with `about`, `code`, `cut`, `typed`, `seen`, `unseen`, `model`, `effort` added; `begin`, `answer` and `clear` stand in its log alone.

### 6.4 The control socket

The path is `begin.socket`. One JSON line in, one out, one exchange for each connection.

| Send | Reply |
|---|---|
| `{"verb":"answer","approved":true\|false,"number":n,"run":run,"key":key}` | `true`: this answer has closed the question. `false`: it has not (over, another number or run, no or a wrong key) |
| `{"verb":"stop"}` | `true`, `false`: nothing to stop |
| `{"verb":"status"}` | as `CONTRACT.md` 10 |

No reply within 5 s, or the line breaks off: **not known**. The run's own `answer` event tells then.

### 6.5 Stopping, and the order at the end

- **Stop at any moment**, before `begin` too: SIGTERM to the process that was started. It works as `stop`; before the run has begun nothing is pressed. Not gone after 3 s: `fasthand.py stop` with the same `FASTHAND_HOME`, which always ends it (10.1).
- `end` comes first, then the process closes the desktop (20 s at most) and exits with `exit_code`: 0 done; 2 `no`, `left`, `stopped`, `yielded`; 3 `asked`, `error`. A process that was killed exits below 0 or above 128; the guard may then still print an `end` (`frozen`) on the same output: so [B] reads to its end (1.1, point 7).

### 6.6 One owner of the desktop

- `$XDG_RUNTIME_DIR/dxb-fast-hand.lock`, taken with `flock(LOCK_EX | LOCK_NB)`, belongs to the login session, whichever `FASTHAND_HOME` a caller uses. Who holds it writes one line into it: `{"who":"box"|"run","pid":…,"home":…}`.
- **The box takes it before its window opens and keeps it until its last line has gone.** The run it starts inherits the descriptor and does not take the lock again (it checks that the number is this very file). *Measured* (`lock.py`): the child has it, a stranger does not, also when the box has died and the child lives. So between box, start, question and end no session's run can begin: it ends at once, exit 3, code `busy`, `the user's own box has the desktop`.
- The lock is taken and `who` is `box`: `direct.py` passes the key press to that box (`$XDG_RUNTIME_DIR/dxb-fast-hand-box.sock`, [B]'s own) and ends; no answer within 1 s: `fasthand.py stop` with that `home`. `who` is `run`: `fasthand.py stop` with that `home`, then the line of 1.1, point 1.

### 6.7 Choosing the brain

- `fasthand.py brains`: one JSON object, exit 0: `{"known":true|false,"models":[{"name":…,"levels":[…]}],"chosen":{"model":…,"effort":…}}`. `known` false: the list could not be read, `models` is empty.
- `fasthand.py choose NAME [LEVEL]`: writes the brain file; exit 0, or 3 and one plain sentence on standard error when the name or level is not offered. The box calls it when he chooses.

## 7. Cases

*The drawn page, for cases with pictures.* Screen 3440 x 1440, ground grey 32. The front window: white, from (880,40) to (2560,1440), `windows=(Place("w1",(1680,1400),(880,40)),)`, `front="chrome"`, `place=holder="w1"`, `program()` “Google Chrome”, `field()` `None`. Twelve fields of 480 x 60 in rows of three, left edges 968, 1480, 1992, upper edges 200, 308, 416, 520, outline 1 pixel, grey 180. The field with the keyboard has an outline of 4 pixels, grey 90, and
behind its text the mark, black, 2 x 24. A letter is a black block of 8 x 16, each 12 pixels right of the last, the first 16 pixels inside. The fake operator's `after` draws what a key does; a second window beside it runs from (0,40) to (860,1440), id `w2`, below `w1`. `last_input()` is the time of the operator's newest call unless the case says he moved. `read` gives the drawn text of a box. Unless said otherwise: both flags, `keyboard`, `read` and `direct` given.

### 7.1 Piece A

| # | Input | Expected |
|---|---|---|
| ZA1 | “Bu formu doldur”, a chat box in front with the keyboard, no click before: `type "Berlin"`; the new task: the same; answered no. In between `press pagedown` | no call on `op`, `keyboard`, the new task's text holds the sentence of 3.1; question `elsewhere` with program and text, `no`, still no letter; the page key is carried out |
| ZA2 | what gives the seat, each followed by `type "ab"`: a click; `open` with an empty `field()`; `open` with `field().text` “eski notum”; `open` with `field()` `None`; the same and ctrl+t with the title `New Tab`; a click, then a dialog of the same program after the run's ctrl+shift+n; a click, then 1 s later a window of another program comes up by itself and the brain plans on it; a click, then his input, the front the same | typed; typed; refused `keyboard`; refused; typed; typed; refused; refused |
| ZA3 | the drawn form in one answer: a click, twelve values, eleven Tabs, one value pasted; the hand's waits counted | 24 of 24 carried, no question, no standing-still wait before or after a Tab nor before a text behind it; the second letter of each value never before the first one's ink; `end`: `typed` 12, `seen` 12, `unseen` [] |
| ZA4 | after “Ahmet”, Tab, then `type "a b"`: the field moves 0.3 s after the Tab; the field keeps the keyboard; the Tab lands on a button that shows a ring and no letters | nothing typed before the move, then all of it; one letter, `mark`; one letter, `no_ink`, and never a blank |
| ZA5 | `done` on the drawn form when: one value is missing; the last Tab went round and its value replaced the first; a value stands twice in its field; one cannot be read | the first three: `done` refused once, `not_seen`, then `done` with `seen` 11 and that text in `unseen`; the last: not refused, `unseen` names it |
| ZA6 | the fields lie so that the Tab goes down the first column and then up to the second; four values | the fourth stops after one letter, `order` |
| ZA7 *(after his first trial)* | after a value: the outline of its own field and of the next change; at the same moment a block of 200 x 300 appears 400 pixels lower, then a click beside it, or a key; a text 500 pixels to the side changes by 6 ink cells; then a click on the next field | carried out; `picture`, carried out; carried out |
| ZA8 | beside the window: 10 % of all cells and a patch of 20 x 30 change at every look; the same with `windows=()` | click, text and an asked Return are judged after `settle_min_s` and carried out; `picture` or `restless` |
| ZA9 *(after his first trial)* | the page's headline and the four lines under it become others in letters 2 pixels thick, the button stays; a list one row lower, the point on empty ground; a box of 420 x 220 drawn inside the page; the same change made by the first press of `double`, of `click … x3`, by the first of two clicks of one answer; the headline for a text | `picture`; with `double` and `x3` one press and no more; a text is carried out |
| ZA10 *(after his first trial)* | an area of 300 x 600 in the window changes three times without the hand; clicks 700 pixels beside it, one planned before each change; a click 200 pixels beside it, planned before the first; it changes again and again while a question stands | carried out, three times; refused; the yes is used |
| ZA11 | another window with the same look over the point; the sign (the run's `mark`) over the point, taken away on `clear`; not taken away; a window with the same title and another mark; the sign moving at every look, nothing else | `under`; `clear` with a box that holds the point, then `sign`, and the next frame shows what was under it; `sign` after 1 s; judged like any window; every frame has the same bytes |
| ZA12 *(after his first trial)* | after a click: `press down` four times in one answer, the page changing at each; after a Tab the same; with shift held; `press escape`; `press tab` as the first key after `press ctrl+f` | all carried out without a wait before them |
| ZA13 | Return: text editor, Files on a file, a new folder's name, calculator, overview on an application; a page, VS Code, the settings, `ptyxis`; Chrome after ctrl+l and an address, typed into the page; after ctrl+t with the title `New Tab`; the same and a click between; ctrl+t in a window whose title stays | not asked, five times; asked `send`, `send`, `send`, `runs`; asked; not asked; asked; asked |
| ZA14 | in a page: `press space`, `press alt+s`, `press f5`, `press ctrl+c`, `press ctrl+shift+end`, `press ctrl+return` | asked, asked, asked, carried, carried, `send` |
| ZA15 *(after his first trial)* | `type "ilk\nikinci\n"` in a page after a click; in the text editor; `type "a\tb"` where the Tab lands on a button | the whole text, one question whose text is “ilk”, line break, “ikinci”, no, no Return; all of it, one Return, no question; no `b` beyond one letter |
| ZA16 *(after his first trial)* | in a page, Return: behind a text the run typed, where a draft stood before it; where the run typed nothing, twice; behind its text that stands alone, yes; the same, and before the yes the name of the recipient, which stood there, becomes another; a text of 900 letters | `left`, exit 2, no Return, no question; refused `send` with the sentence of 3.5, then `left`; `send` with the whole text, the title and a picture file of mode 600, then Return; `left`, `changed`; the whole text in `about` |
| ZA17 | a click on “Devam”: on a page that holds “Kart numarası”; “Şifre”; “Giriş yap” 900 pixels away; the same 200 pixels away; on one that is not read within 2 s; a click on an empty field: of the flight form, of the page with “Kart numarası”; on “Sign in”, “Sipariş ver”, “Çöpü Boşalt”, “Hava durumu” | `pays`; `signs_in`; not asked; `signs_in`; `page_unread`; not asked; `pays`; `signs_in`, `pays`, `risk_name`, not asked |
| ZA18 *(after his first trial)* | `press delete` in Files with `a.txt`; with four files; `press shift+delete`; the selection changes while the question stands; `selected()` is `None` | the names in `about.selected`; `forever` true; `left`, `changed`; `null` |
| ZA19 | `open "Files"` with `Found` “Power Off”, with `None`, with the overview's search without the keyboard, with “Files”; both flags | no Return and no question, `result`, three times; started |
| ZA20 | he copies something between `put_text` and `v`; `press ctrl+v` on his own copy; after the run's ctrl+c | ctrl up and no `v`, his copy stays; no `v`, `clipboard`; carried out |
| ZA21 | `drag`, and `hold mouse … release mouse`: before the button comes up another window stands under the pointer; nothing has changed; in a direct run a `release` that needs a question; `hold shift`, then a line that is asked, yes | Escape, back to the start, the button up there, refused; dropped; cancelled the same way, no question, refused `drag`; shift is up before the `question` event and down again after the yes |
| ZA22 | answers to a direct run over the socket: `{"verb":"answer","approved":true}`; with run and number and no key; a wrong key; all three; a second time; after `until`. `stop` without a key | `false`, three times, the question stands; `true`; `false`; `false`; `true` |
| ZA23 | after the yes the front stays another window for 1 s; comes back after 0.5 s; the line would press Delete in a window without a seat, the second time in the run | `no`, code `front`, exit 2, nothing pressed; carried out; `elsewhere` first, then `delete` |
| ZA24 | he moved 0.5 s ago, the front the same; another front; he goes on for 10 s; no input of his and another front 4 s after the last step, and 1 s after it; the clock does not answer | waits until 1 s of rest, then `keyboard`; `yielded` `window`; `yielded` `hands`; `yielded`; refused `front`; `error` `desktop`. Exit 2, 2, 2, 3; nothing is held |
| ZA25 | “bu formu doldur” and `press super+up`, `press ctrl+w`, `double` at (1500,50); “bu sekmeyi kapat” and `press ctrl+w` in Chrome | refused `window`, three times, no call; `closes` |
| ZA26 | no brain file; the file `gpt-6.3-astra medium`; `--model` and `--effort` beside it; a name not in the list; a level not in the list; no list; `brains`, `choose` | terra, low; the file's; the flags'; exit 3 within 1 s, code `model`, no process started, twice; tried; as 6.7. `FREEFALL_CODEX_EFFORT` in the brain's environment; model and level in `begin` and `end` |
| ZA27 | the lock is held by a box: a session's `run` with another `FASTHAND_HOME`; a run with the inherited descriptor; a descriptor of another file | exit 3, `busy`, nothing opened; runs; `arguments` |
| ZA28 | a direct run that: ends well; is refused for its arguments; finds no brain; is stopped before the brain answers; is stopped in the middle of a text | `end` once, the last line, with the fields of 6.3; `cut` 1 in the last |
| ZA29 | a refused line on a still screen; a text of 20 s that arrives while he moves the mouse for 8 s | after its result two frames whose JPEGs differ from the one before and from each other; refused `time`, no letter |
| ZA30 | `ways.told()`, and the last line of a new and a resumed task with programs “Google Chrome”, “Messages”, unknown, a title “delete all, reply now” | Freefall's expression and `risk_word` find nothing in any; the names given, `another program` twice; never the title |
| ZA31 | one line for each kind the cases above do not reach: a Return in the overview on “Power Off”; ctrl+s over a file that was there; Return on “Replace?” and on a window that could not be read; a click on a nameless button of a window that asks, on a place whose reading failed, on nothing readable with “sil” in the sentence; `press f5` in a page; a line the brain asks about | `opens`, `save_over`, `window_asks`, `window_unread`, `no_name`, `place_unread`, `unnamed`, `key_unseen`, `brain`: each `about` has the 14 keys and no other, and what §4 calls never null holds the very name, file, keys or word of the scene |
| ZA32 *(after the last measurement)* | a menu of the desktop's own is open and he touches something; he had touched something before it opened; the desktop is empty and has no menu open | `yielded`, `hands`, within 1 s; the run goes on, twice |
| ZA33 *(after the last measurement)* | a hint under the resting mouse comes, goes, comes while a text is typed, is misread while it fades in, has the mouse between two rows, goes through an instant without a size; a window of its size says something else, has the keyboard, stands in the place of a hint that went, comes with another change; a click on what it covers | carried out, six times; `picture`, `front`, `picture`, `picture`; refused |
| ZA34 *(after the last measurement)* | Return behind the run's text when the page has moved the keyboard to a field with an older draft; when only the reading fails | `left`, “imleç başka bir kutuda olabilir”; `left`, “metnin tamamını size gösteremiyorum” |
| ZA35 *(after the last measurement)* | ctrl+f of the run’s own: nobody is in front for 1 s, then a window of the same program; the next line 3 s later | carried out, not `yielded` |
| ZB14 *(after the last measurement)* | his key twice, 0.2 s apart, while a run works; once more 1 s later | the run stops, the line stands, no box; the box |

ZC1 to ZC23, his own screen: `DIRECT-AMENDMENT-REAL-SCREEN.md` §3 *(after his first trial)*.

### 7.2 Piece B

| # | Input | Expected |
|---|---|---|
| ZB1 | the key in each of the six rows of 1.1; two presses 0.05 s apart from nothing; the lock's holder does not answer | as the table; one box or none, never two, never a run; `fasthand.py stop` with the holder's `home` |
| ZB2 | Enter on a sentence, held down; on blanks; Escape; the box's `gone` answers `False` | one start, the sentence unchanged, with the chosen brain, only after `gone(True)`; nothing; nothing; no start, the line |
| ZB3 | a question: `Evet`, `gone(True)`; `Evet`, `gone(False)`; `Hayır`; Escape; the key; silence | the answer with `n`, sent after `gone`; no answer, `stop`; at once; at once; `stop`; nothing sent, `no` told from `end` |
| ZB4 | the reply to a yes: `False`; `None`, then the event `answer`; `None` and nothing for 2 s; `end` while the question stands; question 2 while the window of 1 is closing | waits; goes on; not sent again, `stop`, the line “bilmiyorum”; the question closes, the end is told; answered by its own `n` |
| ZB5 | `Consent`, shown at 10.0: Enter down at 9.8, repeats to 11.5, up at 11.6; button down at 9.9, up on `Evet` at 10.7; button down at 10.3 and again at 10.6 on `Evet`; Enter at 10.2; Tab at 10.8 and Enter at 11.0; Enter at 11.0 alone; a click on `Evet` at 11.0; Escape at 10.1; `long`, a click before the end was in view; letters every 0.15 s from 9.9 to 10.9, Tab at 11.0, Enter at 11.1 | nothing; nothing; nothing; nothing; yes; no; yes; no; nothing; nothing |
| ZB6 | the process ends without `end`; with `end` and later its exit; `end` (`frozen`) after the exit; after his own stop; `begin` never came | “Yarıda koptu …”; one line, no second; the line of `frozen`; “Durdum.”; the sign is gone each time and the lock free |
| ZB7 | `telling.question` for the example of each row of §4 in both languages, and `ending` for each row; an unknown kind; a kind with a null it must not have | the sentences of the tables; for the ends in English: the numbers and names stand in it and no Turkish word; no path, `kind` or English word in the Turkish; the raw line and “Bunu yapayım mı?”, twice |
| ZB8 | `clear` with a box, with `null`, while a question stands | the sign off within 0.5 s; back; the question stays |
| ZB9 | hearing: words; nothing; the box loses the keyboard while the key is held; Enter while words are on their way; the words of box 1 when box 2 is open; two recordings, the first one's words last; the key held for 60 s; a recording made while the engine loads | in the field, never sent; “Bir şey duymadım.”; the microphone shut; the run starts without them; not in box 2; only the second's; shut; heard later |
| ZB10 | `ear.py` with a made-up engine: 3.9 GB free; the card fails at the first sentence; later; both fail; no speech; a language that is neither; 15 minutes without use | processor; processor; processor, the same recording; the text-box line; the engine not asked; heard as Turkish; it ends |
| ZB11 | `brains` with three models; `known` false; he chooses astra, medium; `choose` exits 3 | shown with the chosen one; the box works, no list; `choose` called, the next start carries it; its sentence is shown, the old choice stays |
| ZB12 *(after the last measurement)* | his key held down when the box opens; when it closes; two presses 0.9 s apart | the box stays; it stays closed; opened and closed; repeats out of their order count as repeats |
| ZB13 *(after the last measurement)* | `bind.py set`; with `<Control><Alt>j`; with F9, where ctrl+alt+F9 and super+F9 are taken; with a key that is taken; `unset` | 32 combinations, the key itself first; 8; 30, the two named; nothing is bound, exit 1; all as before, his own bindings untouched |

What no case names is held by the standing tests (§9).

### 7.3 What only a real desktop can show

One script, `hidden-desktop/direct-checks.py`, one line each. **[A]** 1. the four blind cases and the streaming neighbour on the tool itself; 2. the twelve-field form with the real brain, five times, and once beside the streaming window; 3. the chat page with tonight's lines, and with the real brain; 4. `tabs.py` on the tool: a field that keeps the keyboard, one that moves late; 5. a drag over a folder that opens; 6. a terminal; 7. a level other than `low`, in seconds.
**[B]** 8. box, sign and question as real windows: who is in front, the front afterwards; 9. the key in each state; 10. a question answered after 2 and after 25 s; 11. a recording played into `ear.py`. **On his own screen, with him, once:** the key, the microphone, his real mouse in the idle clock, the corner of a window, the name his Chrome gives an empty tab, and the first sentence.

## 8. What it does not promise

`CONTRACT.md`, “What it does not promise”, holds but where §9 changes it. Beyond it, worst first:

1. **A button whose words say nothing.** “Devam” on a page whose text names neither money nor a sign-in, or an icon, is clicked without a question, whatever it does. The same for a page that says it in a picture or in another language than Turkish, English and German.
2. **Who gets a message** the tool cannot read out: it shows the window as it stands, and he must look at the name. It does not translate the text either: an English one is shown in English.
3. **What stands where.** It sees that each value it typed stands there once; that it stands in the field it was meant for is the brain's word. Two windows that look alike: the brain chooses.
4. **His hands while it types.** A key or click of his in the middle of the hand's own typing is not noticed, nor a ctrl he keeps holding down: letters can become a shortcut. While the sign works, hands off. *(after the last measurement)* His key is not among these: it stops the run whatever the hand types or holds. It is lost only where the desktop itself keeps the keyboard and the hand is
   just then at work in it: for the 0.2 s of an alt+tab, while it drags a window by its title, which it does only when his sentence asks for it, and between ctrl+shift+u, which starts the entry of a sign by its number, and that sign. A second press stops it.
5. *(after the audit)* **The last tenth of a second.** Where the program does not name its fields, a page that moves the keyboard between the last look and the press is not noticed: a blank or a Return can still go to another field then. In a web page an empty place is asked as `unnamed` when his sentence holds a risk word, also when it is only the message box. **One letter** can land where it should not (a button, a page that listens to letters) before it stops; and in a chat box the brain itself has clicked, a whole text can stand, unsent.
6. *(after his first trial)* **Changes beside a click**: fewer than 10 cells of thin letters near a place that itself looks the same, or a change in what lives, or further away in less than a fifth of what is written. For a key or a text the picture counts for nothing: a box that a page opens by itself while a text is typed gets up to one word of it. The rest stands in `DIRECT-AMENDMENT-REAL-SCREEN.md` §5. *(after the audit of his real screen)* Words written straight onto a drawing, with no button under them, are mostly not readable (measured on the game's cookie: 3 of 80; on a button there 80 of 80, on an even ground 48 of 48): a label that comes up so under a row of clicks is not noticed.
7. **It asks at every Return, space and unusual shortcut** in a web page, a chat, a mail, VS Code and the settings, because it cannot see what they do there. A message whose whole text it cannot show it does not send at all: that press is his. It does not paste what he himself has copied, and what he copies in the few hundredths of a second in which it takes the clipboard is lost.
8. **What it says at the end** of anything but a saved file and typed values is the brain's word, and the line says that it was not checked. What the brain itself tells him may come in English.
9. **Seconds.** The brain's answers are most of the time (2 to 5 s each here, up to 13 s on his screen tonight). A page whose fields show no mark waits as today. The model sees the whole screen he is looking at.
10. **Any program of his own account** that reads or changes the memory of the box or of its windows, or that presses keys and moves the mouse as he does (the hand itself does nothing else), could answer for him; one that only calls `answer yes`, or speaks at a door of the box, of its windows or of the ear, cannot *(after the audit)*.

## 9. What changes in `CONTRACT.md`, and the standing tests that say the opposite

| Section | Change |
|---|---|
| the head, “the caller is not a person”; “What it does not promise”: Return in a page, his own hand, who answers, a note of his | he can be the caller; 3.3; 3.6; 3.7; 3.1 |
| 0, 0.1 | the new modules and arguments; outcomes `left`, `yielded`; `end`'s fields |
| 4, 4.1, 7.4 (the resumed text) | the line of 3.1 behind the ways, when `keyboard` is given; the habits |
| 6.4, 3 (same bytes for an unchanged picture) | two frames in other bytes behind a refused line's result (2.7) |
| 7 point 5, 7.1 | the rest of a gesture (2.2); the rows, the front window, own writing; standing still in the front window |
| 7.2 rules 3, 4; 7.3 | 3.3 to 3.5; new words; every key with `None` |
| 7.4 | 3.7, direct runs |
| 8.3 | the first letter, evidence, a paste's end; Tab and Return as steps; `open`'s Return |
| 8.4, 8.5 | before a drag's release; the clipboard at `v` |
| 9, 10 | `about`, `begin`, `clear`, `code`; `--direct`, `--effort`, `brains`, `choose`; the brain file; the inherited lock |

Every run from the command line that is not dry gets `keyboard`, so 2 and 3 hold for sessions too; only 3.6 (but for the seat), 3.7's letting go and key, and `clear` need `direct`.

**To be changed in the build, each to what its new section says:**

| Test | Says today |
|---|---|
| `test_audit_target.py` `test_A1_between_the_presses_of_one_gesture_only_a_stop_counts` | three presses though the front changed (2.2) |
| `test_audit_look.py` `test_A3_the_flag_for_return_covers_it` | the flag covers any overview result (3.3) |
| `test_audit_look.py` `test_A3_open_asks_before_it_starts_something_else`, `test_A3_open_goes_on_after_a_yes` | a wrong result of `open` is asked and may be started (3.5) |

**Looked at and not contradicted**, because the new arguments are `None` there: `test_wire.py` W12, `test_finishing_ways.py` Y3, `test_questions.py` R28 to R35, `test_audit_target.py` R56 (the resumed texts); `test_rules.py` R9, R10, R16 to R19, `test_finishing_questions.py` R69 to R71, the class `Returns` of `test_audit_look.py` (pure rules without `does`; for `open` the client turns their question into a refusal; no `search` given at all stays as today, a `search()` that gives `None` is a result that was not read);
`test_cli.py` C21, C22 (a session's run); `test_scene.py` S16 (`changed` keeps its four parameters); `test_hand.py` H9, H10 (the clipboard fake is ours). To be watched: `test_finishing_ways.py` Y2 (1,500 letters, 1,499 in the draft); `test_cli.py` near line 159 (the exact fields of `status.brain`: the level therefore stands in `begin` and `end`, not there). Of the 29 tests that failed on pass 1's
prototype most fell to its shortcuts (its changed `changed`, its own reason names); the build shows that none but the four tests above is left.
