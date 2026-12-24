# The return of the master of the box's workings (Opus 5.6, 2026-12-25, about 00:40)

## 1. What is not as written, and what was made
**The seam (§6) is built as written; nothing of it was impossible.** The joint with the face is made. Step 3 is made with the made-up run program. **The run with the real tool and the real brain is not made:** `master-direct-build-a-return.md` was not there at the end.

Built otherwise or beyond the text, each with the sentence I would change in `DIRECT.md`:
- **§1.3 `on_speak(False)` when the box loses the keyboard.** §5 wants that recording thrown away, and `False` alone cannot be told from letting go. The face says `None` for it. Sentence: "`on_speak(None)` comes when the box loses the keyboard or closes while he holds the key."
- **§1.3 `question(asked, until, on_input)`** gives something back: `stand("yes"|"no")`, by which the caller shows which button has the keyboard. `on_input(what, …)` names the call of `Consent`: `shown(t, long)`, `end_seen`, `key`, `button`, `closed`. `Consent` got `shown()` because keys come before the question stands, and `key(…, repeat=False)` for a key held down since another window.
- **§1.2, a key held with another:** while a dead key or one that means nothing (ctrl, a letter) is still down, everything is dead. ctrl+Enter on `Evet` is no yes.
- **§4, `cut` "adds to every line":** not to “Yarıda koptu …”, which says the same already.
- **§4, `brain` with `drag` or `open`:** the table would say “basayım”. I say “Buraya bırakayım mı?”, “… yazan yere bırakayım mı?”, “… açılsın mı?”.
- **§5 `not_ready`** has no sender in the ear. `Talk` says it when words take longer than 1 s after he lets go; on the processor (3 to 5 s) it will be said each time.
- **§1.1, lines after our own stop** (`yes_unused`, `not_known`) come when the run has ended, so “durdurdum” is true when he reads it. If the run ended as `done` meanwhile, its own line is told instead.
- **§5, 60 s of holding:** as the ear's master says, “Bir şey duymadım.” is untrue there. Not changed.

## 2. The cases
| Case | Shown by | Result |
|---|---|---|
| ZB1 | `test_direct_talk` (9 tests `ZB1`), `test_direct_command` (two presses 0.05 s apart, silent holder, a session's run); on the desktop `way.py states session` | OK |
| ZB2, ZB11 | `test_direct_talk`; `brains` and `choose` as processes in `test_direct_command` | OK |
| ZB3, ZB4 | `test_direct_talk`; a missing reply in `test_direct_command`; on the desktop `way.py whole no states` | OK |
| ZB5 | `test_direct_consent`, line for line | OK |
| ZB6 | `test_direct_talk`; `frozen` after the exit and an output held open in `test_direct_command` | OK |
| ZB7 | `test_direct_telling`: 29 questions and 24 endings, both languages, two unknown forms and missing keys | OK |
| ZB8 | `test_direct_talk`; `way.py clear`: off after 0.35 s, back 0.03 s after `null` | OK |
| ZB9, `Talk`'s side | `test_direct_talk` (7 tests); the whole voice way once on the desktop, below | OK |

I broke `consent` and `talk` in 16 places. 10 turned a test red at once; the other 6 did after I added checks.

## 3. The whole way on the hidden desktop
Output: `hidden-desktop/direct/box/way.txt`; `way.py` and its README are beside it. The key was GNOME's own binding (Ctrl+Alt+J) to the real `direct.py`.

| Moment | Seen |
|---|---|
| Key to the box with the keyboard | 0.09 to 0.14 s; **2.08 s when the process of the windows is not there yet** (first press after a login) |
| Typing on while the box comes, 30 times (`edges.py`) | first letter 0.06 s after the call; none lost or doubled, keyboard each time |
| Enter to the run's start | 0.24 s, only after the box was off |
| Yes after 2 s (Tab, Enter); after 25 s (a click) | at the run after 0.21 s; 0.26 s, each after its window had gone |
| No (Escape) | at the run at once; closing line after 0.06 s |
| The key: box open · process not begun · working · question · line stands · a session's run | gone 0.26 s · line 0.41 · 0.42 · 0.10, no answer sent · new box 0.09 · line 0.10, `stop` with its home |
| In front | before: the program beneath; box and question: ours; sign, closing line and afterwards: the program beneath |
| The box's process ended; killed | its run gone after 0.01 s; after a kill the run lives on without a sign, and the next press ends it in 1.07 s |

**Voice, once, all three pieces together:** F8 held in the real box, a made-up recorder playing `cv05.wav`, the real ear on the card: “Tekrar üzüntülü bir tereddüde düştüm.” stood in the field and went to the run. His microphone was never opened.
**With the real tool:** not run, see 1.

## 4. The joint: what changed in the face
- It decides nothing now: keys and buttons go out with their own time. With the page stalled for 1.2 s, a click still carried the time it was made. A window goes only when told. `gone` means off the screen, no longer "the window from before has the keyboard".
- New: `clear`, the list of models, a new mark in the titles with every box, and the way without an X server (tried: box and question work; I did not look at the notification itself).
- **The look:** glass, knot, type, colours and motion are untouched. Changed because the joint forces it:
  - The brain button shows name, number and level. The menu is a grid of all models with a row of levels under it. Luna got a moon in the same glass.
  - “Hızlı” is now “Terra 6.1”, the model's own name.
  - `Evet` shows Tab, then ↵, instead of E: **E is no longer a yes** (§1.2).
  - A question can show the whole text and the window's picture. A long one is scrolled; `Evet` is dim until its end, with “Sonuna kadar inin”. If the picture cannot be opened, `Evet` cannot be given.
- **Two faults found by looking, both fixed:** the box slid up by 67 pixels while he typed, and in a fresh process a long question was only 12 pixels high.
- **Pictures:** `~/.local/share/dxb/fast-hand-3/box-workings/`: `editor-*`, `page-*`, `wallpaper-*` for the look, `way-1` to `way-10` for the whole way.
- The face's old probes use the old calls and no longer run; its README says so. Processor and card shares were not measured again.

## 5. Suite, files, leftovers
- `python3 -B -m unittest discover -s tools/fast-hand/tests`: **709 tests, OK**, 274 s. After it I changed three small things (the mark, two long lines). My four files were run again after them: 13, 3, 36 and 10 tests, OK. The full suite was not.
- **Added:** `consent.py` (what is a yes), `telling.py` (the sentences), `talk.py` (key to closing line), `direct.py` (the command, lock, door, run), `tests/test_direct_consent.py`, `_telling.py`, `_talk.py`, `_command.py`, `tests/made_up_tool.py` (the run program after §6), and in `hidden-desktop/direct/box/` `look.py`, `way.py`, `edges.py`, `pw-record`, `way.txt`, README.
- **Changed:** `face.py`, `facewindows.py`, `face/moments.js`, `look.css`, `art.js`, `hidden-desktop/direct/face/README.md`.
- **Left running:** nothing; `/tmp/fh7` is removed, nothing is committed. `tests/oycw11h8/` is not mine.
- **Left in the page on purpose:** the drawn switch “Oturuma ilet”, not reachable, for the pass that builds it.
- **For the lead to decide:** starting the windows at login would take away the 2 s of the first press; that process holds about 500 MB.
- **Known limit:** a mouse that is plugged in after the windows' process has started may give no wheel there (seen on the hidden desktop); PageDown works.
- **⚠ UNVERIFIED, only his real screen can show:** the key he chooses and its name on the sign, his own windows and top bar, his microphone, his mouse wheel over a long question.

## After the return: the split (2026-12-25)
| File | Its job | Bytes |
|---|---|---|
| `facewindows.py` (was 22,154) | the process: started by `face.py` as before, its caller, which window shows what, the X server | 11,912 |
| `pane.py` (new) | one window: which moment stands in it, where, how it comes and goes; and `end_process`, which a broken page needs | 10,666 |

- **Moved word for word:** a line-by-line comparison with the old file shows only the import lines and the new file's head as different. Two names lost their underscore because they now cross files: `_Pane` is `Pane`, `_end` is `end_process`. `pane.py` does not import `facewindows.py`. One comment in `face/windows.qml` names the new place. `moments.js` is untouched.
- **Tests:** consent 13, telling 3, talk 36, command 10, hearing 30, all OK. The full suite was not run again.
- **Hidden desktop, `way.py whole no`:** the box came (0.10 s; 2.14 s with the windows' process not yet there), the sentence started the run, two questions were answered yes (0.22 and 0.27 s) and one no, the closing lines stood, the lock was free. I looked at the pictures: the same as before.
- **Two earlier tries stopped, both by my own set-up:** the new picture folder had no `window.png`, so `Evet` could rightly not be given; then the key rightly stopped that run, which was still standing.
- Nothing is left running, `/tmp/fh7` is removed, nothing is committed.
