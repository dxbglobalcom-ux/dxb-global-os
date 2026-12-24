# Return: the fast hand used by the CEO himself, piece A built

2026-12-25, 00:40. Nothing is committed. The session was cut at 23:35 and resumed at 00:16; nothing was lost.

## 1. The seam, and what was built otherwise than written

**§6 is untouched.** Two readings of it [B] should know: `cut` counts the lines begun and not finished *since the last one carried out* (counting all would make a run that recovered say "Son adım yarım kalmış olabilir"); `clear null` comes only once a later click has gone somewhere else, so it may never come before `end`.

| § | What | Built instead, and the sentence I would change |
|---|---|---|
| 3.8 | `FREEFALL_CODEX_EFFORT` always in the brain's environment | Given only for a level other than `low`, which `brain.toml` sets already. Else the standing test **`test_audit_process.py` `test_B5_the_brain_gets_only_what_it_needs`** fails; §9 does not name it. It is unchanged; yours to rule |
| 2.2 | another front ends a double click | As written. But a double click on a window *behind* always ends after its first press, because that press brings the window up; it cost a turn in all 3 real chat-scene runs. I would add: "but the window that was under the point" |
| 3.4 | `Devam` near a weak word takes that word's kind | As written. With "Gönder" near and nothing typed, the run ends `left` and he is not asked. I would make it `risk_name` there |
| 3.1 | after `open` a text goes only into an empty field | Also into a text field of Files (its address box holds a path, never a note of his). And a click that brings up *another* program's window gives only the right an `open` gives |
| 3.5 | what stands beside a text before it is sent | A single text is read 40 pixels to its left and 24 above and below (2.5 says 10 and 8), to see his draft. A label close to the left of a lone field then ends in `left` |
| 3.3 | Return where a window asks | Asked as `window_asks`, not `send`, which would have ended in `left` |
| 2.2 | own rows after a Tab | Also the outline of the field it went to; without it 1.5 % of the window was passed in 2 of 3 forms |
| 2.2, 3.9 | strict comparison under a question | Ground our windows cover, before or after, is left out: the sign goes and comes with the question |
| 2.5 | values that count | A text used up by a Return or by a click that changed the page is no longer in `typed`; after a scroll it is `unseen` |
| 4 | the picture | A red ring marks where a click would land |

**One slip of mine.** At about 23:01 a test window (red, 300 x 80) of mine opened for some seconds on X display `:3`, which belongs to the other master's hidden desktop `/tmp/fh5`, because I tried display numbers instead of naming my own. A measurement taken there at that minute may show it. It did not reach the CEO's screen.

## 2. The cases

T = `tests/test_direct.py` and, since the split, `test_direct_guard.py`, `test_direct_keys.py`, `test_direct_run.py` (85 together), C = `tests/test_direct_cli.py` (9), D = `hidden-desktop/direct-checks.py`. All green.

| Case | By | Result |
|---|---|---|
| ZA1 | T, D `chat`, `realchat` | shown |
| ZA2 | T, eight tests | shown, all eight |
| ZA3 | T, D `form` | shown: 24 of 24, no standing-still wait at a Tab or the text behind it |
| ZA4, ZA6, ZA7, ZA8 | T; ZA8 also D `form … beside` | shown |
| ZA5 | T | shown; where the last Tab went round, the `order` rule stops the new text after one letter, and the first value is named |
| ZA9 | T | shown for the headline and the box; **not shown by itself:** the list one row lower, and a text as the refused line |
| ZA10 | T, with 3 s set to 0.6 and 0.3 | shown |
| ZA11 | T, D `sign` (a real X11 window: found by title, grey, not in front) | shown; the real sign of [B] not tried |
| ZA12 | T | shown for the arrows; **not shown:** shift held, Escape, Tab right after ctrl+f |
| ZA13 | T | shown, with `saves` and `chooses` as pure rules |
| ZA14, ZA15, ZA17 to ZA23, ZA25 | T | shown |
| ZA16 | T | shown; the reading of the 900 letters was a made-up one |
| ZA24 | T, with the 10 s set to 0.5 | shown |
| ZA26, ZA27 | C | shown, with the tests' brain |
| ZA28 | C, and T for the stop inside a text | shown |
| ZA29 | T, with shorter times | shown |
| ZA30 | T, against Freefall's own expression | shown |
| ZA31 | T, nine kinds | shown |

## 3. The measure (hidden desktop, behind the wall, `gpt-6.1-terra low`, the tool as built)

| Scene | `done` after | Lines | Questions | Values |
|---|---|---|---|---|
| Plain sentence, twelve fields, five runs | **18.3, 16.6, 17.3, 17.1, 17.2 s** | 24 in the first answer, none refused | 0 | 12 typed, 12 read back, each run; I looked at all five pictures: each in its field |
| The same beside streaming text, two runs | **17.8, 16.9 s** | 24, none refused | 0 | 12 and 12, each run |
| Tonight's lines in the chat box, fake brain | ended by a no | `ctrl+l` refused, then asked `elsewhere` | 1 | no letter in the box, nothing sent |
| The same task, real brain, chat box with the keyboard | 21.7 s | the folder was made | 0 | no letter in the box, nothing sent |

- Logs: `~/.local/share/dxb/fast-hand/logs/`, `20261225-002304` to `002804`.
- **Beside streaming text it took 23 to 31 s in seven earlier runs.** Chrome's own "translate this page" bubble stood in the window and went away at the first click; the guard took that for news, once a run. I started Chrome in Turkish so that no bubble came. On his screen a bubble that goes at the first click costs the same: one refusal, one more answer of the brain.
- `realchat` ran three times. In the second the folder was still there from the first, so it proves only that nothing was typed.

## 4. The standing suite

- `python3 -B -m unittest discover -s tools/fast-hand/tests -p <pattern>`, in pieces: **524 standing tests, all green, 181 s** together. With mine (94) and [B]'s (101) green too: 719.
- The four of §9, changed to what the new sections say: `test_audit_target.py` `test_A1_another_window_ends_the_rest_of_a_gesture`; `test_audit_look.py` `test_A3_the_flag_for_return_does_not_cover_it`, `test_A3_open_does_not_start_something_else`, `test_A3_a_wrong_result_of_open_is_refused_whatever_the_flags`. **No other standing test was touched.**

## 5. Files

- **New, pure:** `seat` (where the run put the keyboard), `ink` (new writing, does a value stand), `target` (what a key or click does), `veil` (our windows out of a look), `about` (the question's fields).
- **New, taken out of `work` and `scene`** (last section): `leave`, `handling`, `alongside`, `overview`, `steps`; `grid`.
- **New, inner:** `desk` (all of §3 the run keeps), `typist` (field to field), `pagewords` (what the page speaks of), `hands` (his input), `choice` (the brain).
- **New, real desktop only:** `keyboard` (accessibility, idle clock), `ownwindows` (our windows by title; the shell calls each of them "X11 window").
- **Changed:** `work` (one line's way, now part by part), `questions`, `asking`, `scene`, `permit`, `hand`, `watch`, `run`, `runlog`, `wire`, `client`, `story`, `places`, `eye`, `front`, `names`, `clipboard`, `control`, `locks`, `guard`, `brain`, `ways`, `ways.txt`, `windows`, `desktop`, `tree`, `fasthand`. `CONTRACT.md` has its *(direct)* marks.
- **Tests and probes:** `direct_bench.py`, `direct_desktop.py`, `test_direct.py`, `test_direct_guard.py`, `test_direct_keys.py`, `test_direct_run.py`, `test_direct_cli.py`; `hidden-desktop/direct-checks.py`.
- Smells: `work.py` was long (663 lines); it is divided now.

**Not done, and worth doing before he uses it:**
1. **The older tasks with the real brain on this build** (`finishing.py`, `finishing2.py`: save, open, replace, delete, folder from the menu). Return, `open` and the file window go another way now; only the tests with made-up desktops cover them.
2. On a real desktop, of 7.3: the four blind cases and `tabs.py` on the tool itself, a native form, a drag over a folder that opens, a terminal, a level other than `low` in seconds. `direct-checks.py` has only `form-fake`, `chat`, `sign`, `form`, `realchat`.
3. [A] and [B] together: no run was started by the real box; no question was answered through its window.
4. The codes `signed_out` and `model` out of the brain's own refusal: read from Freefall's text, never seen happen.

**A program that opens slower than 2.5 s after `open`:** the next line is refused as `front` and the brain plans again; he is not told that he changed the window.

**⚠ UNVERIFIED, only his real screen shows it:** his mouse in the idle clock; the 130 x 40 corner of his windows; the name of an empty tab in his Chrome; the seconds there; how often his own pages bring a question.

Left as found: Freefall at `9c4912d`, clean; the brain off; `/tmp/fh6` and `/tmp/fh6w` ended and removed; nothing installed.

## After the return: the split

2026-12-25, 00:50. The code was moved as it stood; no behaviour, no text and no test changed. Not cut at "with and without `keyboard`": the two ways share every step of a line, so it is cut by job.

| File | Bytes | Holds |
|---|---|---|
| `work.py` | 18,361 | a line from its arrival to its result |
| `leave.py` | 8,381 | may a step be done now: judged, asked, and what a yes was given for |
| `handling.py` | 3,232 | what the hand is given, and what came of it |
| `alongside.py` | 3,862 | the user's own hands, and our windows, meanwhile |
| `overview.py` | 1,987 | the way through GNOME's overview, the first half of `open` |
| `steps.py` | 908 | what a step is, and the steps a run makes itself |
| `scene.py` / `grid.py` | 17,856 / 2,782 | the guard / a picture as a grid of cells |
| `run.py` | 7,887 | also `Stale` and `Parked`, which several of these raise |
| `tests/test_direct.py`, `_guard`, `_keys`, `_run` | 7,439, 7,623, 10,359, 15,076 | ZA1 to 6, 7 to 12, 13 to 18, 19 to 31 |

- **Had to change with the move:** private names that now cross files lost their underscore (`_Stale` is `Stale`, `_ask_first` is `leave.ask_first`); two local names that had become the names of functions (`parts`, and `box` in `seen_of`); one test now patches `HANDS_AT_MOST_S` in `alongside`; `with_client` and `CLICK` went to the tests' bench. `CONTRACT.md` 0 names the new files.
- **Checked by a script:** every comment of the two old files stands in the new ones (but one heading, and with the changed names), and the 85 tests have the same names.
- **The suite:** 710 tests, OK, 273 s, in six pieces (186, 148, 197, 56, 79, 44).
- **The form once, real brain, hidden desktop:** `done` after **17.9 s**, 24 lines in one answer, none refused, 12 typed, 12 read back, no question; I looked at the picture, each value is in its field (`20261225-004711-857313.jsonl`).
- **Not mine, for the commit:** `tools/fast-hand/facewindows.py` has 22,154 bytes, also over the hook's 20,000. I left it alone.
- The hidden desktop is ended, `/tmp/fh6` and `/tmp/fh6w` are removed, the brain is off, nothing is committed.
