# The stop key, and three small faults beside it: return of the master

2026-12-25. Brief: `brief-master-stop-key.txt`. Nothing committed, nothing bound on his desktop.

**Every press now stops the run.** Pause: 384 of 384 in the table and 68 of 68 in a last round on the finished code, whatever the hand typed or held, on both layouts; one command for each press and no box opened. The run had ended 0.06 to 0.19 s after the key; at a machine load of about 30 (a film render beside it) up to 0.6 s.
**Still open:**
- While a menu or dialog of GNOME's own is open (settings menu, calendar, alt+F2, alt+tab) GNOME gives no bound key to anybody. There the tool now takes any touch of his for the stop (13 of 13, within 0.3 s; his line then reads “Fareyi ve klavyeyi siz kullanıyordunuz, bıraktım.”).
- One press can be lost, and the next one stops, only while the hand itself is at work in such a place: the 0.2 s of its own alt+tab, a window it drags by its title (only when his sentence asks to move one; 1 of 3 presses arrived), and right after its own ctrl+shift+u (2 of 4 arrived).
- Up to 3 letters (mostly 0 or 1) still arrive within 0.15 s after the key. With Pause they are plain letters: no ctrl or alt of his can turn them into a shortcut.
- ⚠ UNVERIFIED, needs him: that his keyboard has a Pause key and sends it. Two are connected: a full USB one (Semico), which reports the key, and a small Logitech K380, which to my knowledge has none.

## Presses, as a person presses (50 ms apart, 60 ms down)

| The hand | Ctrl+Alt+J alone, before | Pause, us | Pause, tr | F9, us · tr |
|---|---|---|---|---|
| types an e-mail address | 20 of 20 | 40 of 40 | 40 of 40 | 7 · 7 of 7 |
| types mixed text | 19 of 20 | 40 of 40 | 40 of 40 | 7 · 7 of 7 |
| types all capitals | 12 of 20 | 40 of 40 | 40 of 40 | 7 · 7 of 7 |
| types Turkish capitals (pasted) | not measured | 40 of 40 | 40 of 40 | 7 · 7 of 7 |
| holds “U” · “@” | 0 · 0 of 8 | 8 · 8 of 8 | 8 · 8 of 8 | 2 of 2 each |
| holds ctrl+v · a `hold shift` line | 8 of 8 · not measured | 8 · 8 of 8 | 8 · 8 of 8 | 2 of 2 each |

“Before” is `keyrace.py`: the command alone, no box. The rest is the real `direct.py`, tool and hand with a made-up brain. Also: Caps Lock on 5 of 5. The main table was measured before the last fixes (below); the last round of 68 is on the code as it stands.

## Point 1: the road
**The same command is bound with all 32 sums of the modifiers the hand can hold** (none, shift, AltGr, ctrl, alt, super). Whatever is down, one combination is met, and one alone, so nothing counts twice. It rests on GNOME's own mechanism and needs no right. Not taken: *no modifier in the letters*: everything would go by paste, which holds ctrl itself, is slower and costs his clipboard; *a listener*: needs his account in the group that reads all keyboards, or a program that passes itself off as the screen reader.
Found on the way and closed, all part of “one press is one press”:
- **A key held down** starts its command 35 times in 1.5 s. A repeat now does nothing (`keypress.py`), also when repeats arrive out of order on a busy machine.
- **The press that closes the box** could open the next one on a busy machine; the box now answers before it ends (`direct.py`).
- **Two presses in a fright**: the second opened a box; within 1 s of a stop it now opens none (`talk.py`).

Cases: `test_stop_key.py`, 12 red, now 12 green; one in `test_direct_talk.py`.

**The key: Pause.** One key, one hand, alone at the upper right; the same on both layouts; free on his GNOME; neither his VS Code key file nor the hand's own key table has it, so the brain cannot press it. Second-best: **F9**, which both keyboards have; but VS Code sets a breakpoint with it, it lies beside F8, the speak key, ctrl+alt+F9 is GNOME's own (left alone, named), and on the K380 it probably needs Fn. Ctrl+Alt+J with all modifiers was not measured: ctrl and alt of his would still turn the hand's next letter into a shortcut.

    python3 -B "/home/dxb/DxB Global OS/tools/fast-hand/bind.py" set          # Pause; another key: set F9
    python3 -B "/home/dxb/DxB Global OS/tools/fast-hand/bind.py" unset        # takes back exactly that

GNOME's settings then list 32 entries “Hızlı el”. Tried on the hidden desktop alone; a key that is taken is refused.

## Points 2 to 4

| | What was wrong | What is done | Case | What remains |
|---|---|---|---|---|
| 2 | a hint under the resting mouse counted as a change | it is none when its words are what the program itself calls the thing under the mouse (`hints.py`); any other small window still stops the step | `test_direct_hints.py`: 5 of 11 red, now 11 green | Chrome tells no names: there it stops the step as before |
| 3 | the line hid that the cursor may stand elsewhere | “Yazdım, göndermedim: imleç başka bir kutuda olabilir. Göndermeden önce hangi kutuda durduğuna bakın.” (`end` has `cursor`) | `test_direct_cursor.py`: 1 of 2 red, now 2 green | where the cursor is seen in the text, the old line stands |
| 4 | 5 to 6 s after “New Folder”; 12 s at “Replace?” | **left.** The brain needs its next look either way; only typing into a window it has not seen would save it, and that loosens a guard. At “Replace?” 2 of the 12 s could be had | none | as it was |

**A further fault, closed because the note failed by it** (the lead's word on resuming): in `note-1` the run said “Başka bir pencereye geçtiniz” though nobody had. When a save window opens, for 0.06 s no window is in front; the run took that for the end of its step. The old tool does the same. It now waits until a window has the front (`watch.py`; case in `test_direct_run.py`, red and green).

## With the real brain, through the real box

| Scene | Result |
|---|---|
| form, key on the “U” of the passport number, 3 times | stopped 3 of 3; “U” stands there, no letter after it, unchanged 4 s later |
| form undisturbed | 12 of 12 right, 22 s; again after the later fixes: 12 of 12, 27 s beside the render |
| note saved | `note-1` failed (above); `note-2` right; `note-3`, `-4` saved, but the hint still refused steps: two causes found (mouse in the gap between two rows, a closing window without a size). After that `note-5`, `-6`: right, nothing refused, 29 and 27 s beside the render |
| two fields | not sent; the new line |

In `note-5` and `-6` the brain's click left no hint in the way. That the hint no longer stops a step is shown with the real tool and window and a made-up brain: 6 of 6 (`out-hint-runs.txt`).

## Files
New: `bind.py`, `hints.py`, `keypress.py`; tests `test_stop_key.py`, `test_direct_hints.py`, `test_direct_cursor.py`; `stop-key-red.log`; probes in `hidden-desktop/direct/stop-key/` with their README lines.
Changed: `direct talk alongside client watch windows eye desk keyboard scene typist writing work values leave telling` (.py); cases added in `test_direct_run.py`, `test_direct_talk.py`; the three made-up keyboards got one method; `DIRECT.md` (marked). No standing test was changed or weakened. No file above 19,000 bytes. The 12 smells: one stays, the small windows over the front are picked out in `doing.py` and in `hints.py`, by different measures.
Tests: 22 files of what was changed and what calls it, green under 3 GB each. The whole suite was not run.
Raw: `~/.local/share/dxb/fast-hand-3/stop-key/`. **Left running: nothing**; the brain is off, the hidden desktop has ended, `/tmp/fh13` is gone. `tests/145uwgvf` was gone already; `tests/jub7j6z8` (02:21, before this piece) is not mine and stays.
