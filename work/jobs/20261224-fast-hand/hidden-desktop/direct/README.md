# What DIRECT.md was measured with

Probes, not tests. They expect to lie in `/tmp/fhd-work` (paths in them say so) and run behind the wall of `../walled.sh`, on a desktop whose
`hidden.sh` starts the shell without `--no-x11` (our own windows need Xwayland). `prototype.diff` is the guard of DIRECT.md §2 and the told line of
§3 as tried, on a copy of the tool of commit `fc0ff899f`; `FH_TOOL=<that copy>` makes a probe use it. It is a sketch: 29 of the 524 standing tests fail
on it (sorted out in DIRECT.md §2.4), and it is not to be copied as it is.

| File | Shows |
|---|---|
| `living.py`, `forms.py`, `hazards.py` | the lines on a screen that lives; those that must be refused |
| `chat-run.py`, `first.py` | the message sent from a chat box; what the real brain writes first, told and not told which window is in front |
| `windows-of-ours.py`, `question.py`, `keys.py` | our box, sign and question; stop and start by a GNOME key |
| `real-brain.py` | the 2048 page and a form with the real brain |
| `voice-bench.py`, `voice-language.py` | the speech engines; languages, silence |

**Pass 2** (24 Dec, late evening; paths in these say `/tmp/fh4w`, their desktop was `/tmp/fh4`, started by a copy of `../walled.sh` whose `hidden.sh` leaves out `--no-x11`). They load `moving.py` and `rehearse.py` of pass 1.

| File | Shows |
|---|---|
| `evidence.py`, `tabs.py`, `pages/zor.html`, `pages/bilet.html` | whether a picture shows that a Tab has moved the keyboard, on nine kinds of pages; the first letter's ink. Clicks at fixed places of a 3440 x 1440 screen |
| `native.py`, `gtkform.py`, `selected.py` | the same on a native form; what accessibility says has the keyboard in it, in the text editor and in Files; the selected files; a terminal (its shell did not start) |
| `chrome-inside.py` | that Chrome tells nothing of its inside, and the one start flag with which it does |
| `new-tab.py` | what a browser's title says after ctrl+t and ctrl+l, over a page that swallows every ctrl key, and in an app window |
| `read-back.py` | the twelve values read back from the last picture (needs `tabs.py bilet` first); how long a whole window takes |
| `form12.py`, `prototype-form.diff` | the plain sentence, the real brain, the twelve fields: seconds, lines, refusals, questions, on a copy of the tool with the diff laid on. A sketch, not to be copied: no question, seat or check of DIRECT.md is in it |
| `refused.py`, `prototype-refused.diff` | how old the picture is that the real brain plans on after a refused line, with and without a picture in other bytes (`FH_ANEW=1`) |
| `lock.py` | that a lock goes along with an inherited descriptor |
| `ways-draft.txt` | the habits with the two new lines, 1,499 letters, neither of the two word lists in it |

**The stop key** (25 Dec, `stop-key/`; paths in these say `/tmp/fh13`). They stand on the scripts of `~/.local/share/dxb/fast-hand-3/together-3/scripts/` (`bench.py`, `walled.sh`, `in.sh`, `scenes.py`), copied to
`/tmp/fh13/t` with that path in them; what they gave lies in `~/.local/share/dxb/fast-hand-3/stop-key/`.

| File | Shows |
|---|---|
| `roads.py` (`countb.sh`) | which of the 32 bound combinations a press meets while the hand holds this or that, on both layouts; where the desktop gives the key to nobody; how often a key held down starts its command. No box |
| `presses.py` (`direct.sh`, `sayfa.html`) | the real box, tool and hand with a made-up brain: does a press stop the run, how often did the command start, did a box open, what was typed after it |
| `shellkeys.py` | who has the keyboard on an empty desktop and over the desktop's own menus |
| `hints.py` | the hints of Files and the text editor: their windows, their words, and what the program calls the thing under the mouse |
| `held.py` | the key held down and pressed twice: which windows of ours come and go (loads `presses.py`, there `presses2.py`) |
| `rows.py` | where the rows of Files' side list begin and end, by name and by mouse |
| `late.py` | the save window with the hint under the mouse, the real tool and a made-up brain: which line is refused |
| `scenes.py` | the scenes with the real brain, `u` presses the key while the passport number's capital U is down (saved as `scenes3.py` beside the `scenes.py` of together-3) |
