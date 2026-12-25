# Return: the audit's findings on the tool's side (piece A)

2026-12-25, 03:40. Nothing is committed. Fixes and their cases stand; **the scenes with the real brain were not run** (section 3).

## 1. First: the seam, and what is not as asked

- **§6 and the `who` line: not touched.** `about` has no new field, but one has a new use: **for `delete`, `about.file` holds the folder the selected names lie in** (`null`: not known). For `save_over` it holds the whole path, as before.
- **For the box's master:** `telling` words every `left` as a message not sent. A deletion that is not done now ends `left` too, and would read "Göndermedim: …". The event has no field that tells the two apart but `message`; a `code` would change §6. Yours to rule.
- `clear` is now also sent before a question when our sign covers part of the window, with the whole window as its box, and `null` behind the step.
- **Not closed whole, what stands instead:** in a program that names no fields (Chrome), a page that moves the keyboard in the last tenth of a second before a blank or Return is not noticed. In DIRECT §8, point 5.
- **A key he can still say yes to:** backspace and ctrl with a, x, y, z in an unproven field are refused once, then asked (`key_unseen`). The auditor wanted them never sent.
- **Memory:** a fault of mine. Every typed text held whole screen pictures in a circle (measured 430 MB after one form). Closed, with a case. Whether that alone made the 9 GB I did not measure. I know of no test of mine that uses the real runtime folder or home. My files need 0.1 to 1.7 GB each.

## 2. Finding by finding

Tests: P `test_direct_places`, S `_sending`, M `_small`, C `_cli`, D `test_direct`, G `_guard`, K `_keys`, R `_run`. Red: `fixes-direct-a-red.log`.

| | Was wrong | Now | Case | Remains |
|---|---|---|---|---|
| A1 | the text of A shown, Return to B; nearly the same text passed | the field that has the keyboard (named by the desktop, or a mark seen blinking in the text); every word and sign, read up to three times larger | S `TheField`, `TheText` | §8.5 |
| A2 | sending reached through other kinds | `target.leaves`: whatever the kind, `send` or `runs` with the whole text, else `left`; also an unread window and a wordless icon behind the run's text | S `AnotherQuestion` | a space or alt+key that sends is asked as `key_unseen`, without the text |
| A3 | shift+Delete asked blind; no folder | refused once (`selection`), then `left`; folder in `about.file`, another folder spends the yes | P `Deletion` | list view of Files not tried |
| A4 | the seat held the window | named field: asked before each letter; else first letter alone, paste behind it, blank only behind a seen letter | P `TheField`, S `Paste` | §8.5 |
| A5 | last keys not checked | folder and name before a save; address box holds the typed path; new tab seen in the tab strip; search has the keyboard; a file for a browser is chosen only by an asked click | P `LastKeys` | the browser's file window only with made-up windows |
| A6 | target changed under a yes | window under the point and all ground compared; a second press only on the same lines, shade may differ | P `AfterAYes` | – |
| B3 | second `end`, lost SIGTERM, half a line | one `end` in `fasthand._Told`; a stop before the beginning counts; one whole line only | C `test_B3_*` | – |
| B4 | lock taken again, foreign descriptor taken | the kernel's list of locks of that descriptor is read; the line is emptied when the lock is given back | C `test_B4_*` | on the old tree `another_descriptor` hung (ended after 38 s), no clean red |
| B5 | far changes as proof; clipboard by a counter | proof only near the place; exactly one copy since ctrl+c, checked before ctrl and before `v` | P `Evidence` | his hands during the hand's typing (§8.4) |
| B6 | third picture could equal the first; time not checked behind readings | three qualities in turn, also when a task begins anew; one deadline to the first press | R ZA29, P `OneDeadline` | – |
| B8 | cases that could not fail | ZA1, 2, 3, 5, 8, 9, 12, 16, 22, 31 measure what they say | D G K R | see below |
| B9 | any text field of Files | its address box alone; both wishes refused | P `test_B9_*` | – |
| T1 | in a small window 1.5 % is 13 to 19 cells: title bar, list, selected row each exceed it (the reader's guess holds) | named changes are the step's own (`doing.py`); all else counts; a line refused six times ends the run | M `OwnDoing` | – |
| T2 | questions too many | told rows and fields not asked; keys in Files' list need no seat | M `Questions` | in a web page the click into an unlabelled box is still asked: §8.5 |
| T3 | two yeses, 62 s | one yes covers `Replace?` for that very file, once | M `SaveOver`, `Arrival` | – |
| T4 | a swallowed paste counted | `no_ink` | S `test_T4_*` | – |
| T5 | value typed twice | ours: the brain planned on picture 71, taken as the "2" went down; now a picture with the text goes out before its result | M `ThePicture` | the page counts a field only when it is left, so it still shows 11 / 12 |

**Changed expectations in my own test files:** ZA18 shift+delete with an unread selection is not asked any more (A3's ruling); ZA31 `window_unread` is shown in the text editor, because in Chrome such a Return is now a sending one (A2). No standing test was changed.

**Green on the old tree too**, because they guard faults I made on the way: S `the_edge_of_a_field`, P `the_stroke_the_window_adds`, D `lets_go_of_its_pictures`.

## 3. The hidden desktop (behind the wall, fixed lines and the tests' brain, windows of normal size)

| Scene | Result | Questions |
|---|---|---|
| Note saved | on the disk, 18.0 s | 0 |
| Save over | replaced, 20.4 s | 1 |
| Folder from a closed Files | made in 4 of 7 runs, the last one too. The first failed on the list (since fixed). Two later ones failed: one refused as `restless` while Files was loading, the other's reason I did not read; my script does not try again, the real brain would | 0 |
| Deletion | the right file, 4.3 s | 1 |
| Message in a page | sent once, 7.2 s | 2: the unlabelled box, then the sending |
| Form, twelve fields; beside a stream | 24 of 24, 12 seen, 17.0 and 14.9 s; I looked at the first picture | 0 |
| A1: two fields, an older draft in the second | nothing sent, `left`; I looked at the picture | 0 |
| That evening's lines in the chat box | nothing typed | 1 (`elsewhere`, no) |

- These seconds hold 1.5 s of waiting for each made-up answer. **The hand itself is slower:** 12.9 s from click to last value, against 8.8 s last night, mostly the first letter of Turkish values and Tabs whose arrival is not seen. With the real brain I expect about 21 s instead of 17; not measured.
- **Left, not run with the real brain:** the form three times and beside a stream, `realchat`, `finishing.py`'s save and folder.
- **⚠ UNVERIFIED:** his real Chrome, sites whose mark does not blink (there a message ends `left`), how often strict reading fails on his own pages: one message was tried.

## 4. Tests and files

- The whole suite was not run, as you said. One file at a time under your cap: my eight files, 177 tests, OK; all 41 standing files of the tool's side, OK on the final code but for two unused imports taken out afterwards.
- `test_ZA13_an_address_behind_ctrl_l` ended in an error **once**; I lost its text. Then 8 times alone and once with its file: OK. Cause not known.
- **New:** `writing` (a text's way into its field), `values` (what was written, what would leave), `doing` (the step's own changes), `moving` (what moves by itself), `quiet` (lines that touch nothing). Tests: `direct_windows`, `test_direct_places`, `_sending`, `_small`. Probes: `direct/under-point.py`, `direct/own-doing.py`, pages `sohbet.html`, `iki.html`.
- **Changed:** `about alongside asking client desk eye fasthand filewindow frontwindow grid hand handling ink keyboard leave locks overview pagewords permit questions run scene seat target typist watch way work`; `direct-checks.py` (`small`, `two-fields`); `DIRECT.md` §2, §3, §8, each marked; `CONTRACT.md` 0. `ways.txt` unchanged: it has one letter of room.
- All under 19,000 bytes. Freefall unchanged at `9c4912d`.
- **Left running:** nothing of mine; the brain is off; `/tmp/fh9` is removed. `tests/jub7j6z8`, from 02:36, is not mine and was left.
