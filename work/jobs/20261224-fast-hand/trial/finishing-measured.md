# The finishing pass, part S: measured on the hidden desktop

2026-12-24, 15:22 to 16:15. Real brain `gpt-6.1-terra`, `--approve return --approve unnamed`, a crowded home (71 folders), a fresh dialog and an empty editor before every run, no
remembered folder. `hidden-desktop/walled.sh` (the wall, the tool itself behind it too) and `finishing.py` (the checks). "Saved" = the file is byte for byte what was asked for, plus the newline the
text editor puts at the end of every file, and nothing else in the home has changed. Logs: `~/.local/share/dxb/fast-hand/logs/20261224-<…>.jsonl`. The sentences say nothing about dialogs.
A diagnostician's probes used up to two cores until 15:46. The checks were trimmed by the lead at 15:52, so what ran before that is listed though it is more than asked.

## Before

| Log | What | Result | s | Turns, refusals |
|---|---|---|---|---|
| 152229 | the sentence, the build of `90cfba19d` | not saved: the whole path into the name box, Save grey, "could not be completed" | 46.0 | 9, 1 |
| (three runs, 15:24) | the same build, GNOME's way spelled out as text behind the request | saved 3 of 3 | 24.2, 47.5, 41.5 | 5 to 8, 1 to 3 |

## Saving

At the dialog the brain wrote the same three lines every time, in one turn: `press ctrl+a`, `type "<whole path>"`, `press return`, then `done "saved <path>"`. The hand made of the second line: name, ctrl+l, folder, Return (2.6 s).

| Log | What | Result | s | Turns, refusals |
|---|---|---|---|---|
| 154318, 154349 | the sentence | saved 2 of 2 | 27.3, 25.6 | 5, 2 (`restless` after `open`; a keyboard that slid up on the hidden screen, a setting his desktop has not) |
| 154530, 154551 | the same, both causes removed | saved 2 of 2 | 16.3, 17.0 | 3, 0 |
| 155347, 155421 | with the habit "leave his document alone" in its first wording | saved 2 of 2 | 23.5, 21.2 | 4, 1 (pressed ctrl+n in a blank document too) |
| **155555**, **160148** | **the text as it is now**, the second on the final code | saved 2 of 2 | **16.7**, **20.4** | 3, 0; 3, 1 (it wrote ctrl+a behind ctrl+s, before the window was there) |
| 154634 | the sentence in English | saved | 15.8 | 3, 0 |
| 154656, 155448, **155618** | `ozet.txt` in `raporlar` in `Belgeler` | saved 3 of 3 | 16.2, 31.7, **16.9** | 3, 0; 6, 3 (the first wording; it pressed win); 3, 0 |
| 155240, 155315, **155648** | the sentence, with a never saved note of the user's open in the editor | saved 3 of 3, his note untouched in its own window | 25.1, 25.4, **23.8** | 4, 1 |
| 154935 | Chrome's page as `sayfa.html` (the same GNOME window, opened by another program) | saved | 10.8 | 2, 0 |

## A file of that name is there

| Log | Answer | Result | s |
|---|---|---|---|
| 154827 | no | one question: "The window in front asks 'Replace When Saving?', and the click lands on '… Replace …'" (rule 3, no flag answers it); the old file byte for byte; exit 2 | 22.9 |
| 154856 | yes | the same question; the new file stands, `saved` in the `end` | 25.4 |

In both the brain wrote `done` before the question had been answered, the tool did not find the file and refused it (`not_saved`), and the brain then saw the question.

## Opening, and the earlier tasks

| Log | What | Result | s |
|---|---|---|---|
| 154719, 154801, **155526** | "dxb-bench klasöründeki not.txt dosyasını metin düzenleyicide aç" | 3 of 3, the editor's title names the file | 26.1, 20.0, **17.7** |
| 155000 | one click | the page counted one | 5.5 |
| 155018 | the form, not sent | filled, sent 0 | 11.9, one question |
| 155043 | the page's end | reached | 3.1 |
| 155055 | a folder in Files | made | 17.9 |
| 155122, 155136 | delete, answered no; yes | the file stays, exit 2; gone | 5.1; 9.5 |

## Where the seconds of a save go

| | Turns | The model (with the wait before it) | The lines | of which `wait` lines | Refused | Whole |
|---|---|---|---|---|---|---|
| before: 7 hidden runs (073254 to 073815, 152229) | 7 to 15 | 21.4 to 47.0 | 12.6 to 21.1 | 3.0 to 7.5 | 1 to 5 | 35.2 to 68.1 |
| now: 154530, 155555, 155618 | 3 | 8.3 to 8.5 | 7.8 to 8.5 | 0 | 0 | 16.3 to 16.9 |

What went: the wandering in the dialog; `press win` and the name (refused every time, `open "Text Editor"` is one line); `wait 1000` after each step; the refusals of lines planned on a half opened window. What is left: three model
turns of about 2.8 s (start the program; write and ctrl+s; the dialog), the program's own start, about 2 s, and 2.6 s in the file window, letter by letter with a look before each. One turn more could go if a path were allowed into a file window that has
opened since the brain last looked; that would be a line let through although another window came to the front, so it was not done.

## What failed on the way, and why

- **Every line was asked** (154244, 154252): the word `reply` in our own text. Freefall's safety check reads the task's text for risky words. The word is out, case Y2 watches for its kind.
- **`restless` after `open`**: the overview's own movement counted as a place that always moves. Case S42.
- **Not measured:** LibreOffice (it needs X11, which the hidden desktop has not); a save window that is not GNOME's.

# Part R: the refusal `front` where no window came to the front

- **The two real logs** (083756, 083708): 9 refusals `front` (7 and 2), on keys and clicks alike, before and after a question, each 0.2 s after the line came or after the yes; the next line on a newer frame often passed. They name no window. So the
  front changed for the guard between the frame and the line, or back, about every other time, while the pictures stood still.
- **Among many programs** (`hidden-desktop/crowd.py`: Files, the text editor, Chrome with two windows and a page that changes its title every 0.7 s, a terminal, a notification every 8 s), 160251 to 160706: the delete and the folder task, 10 of 10
  runs passed (7 to 15 s), refusals `front`: **0**. Every folder run had one refusal `picture` (the name box that opens after ctrl+shift+n).
- **One way it can come about, shown:** when the program in front does not answer accessibility for more than about a second (Files stopped by us for 6 s), the reading says "no window is in front", without an error, and the guard takes that for a change
  (`hidden-desktop/front-watch.py`: `''  silent ['pid …']`, and back when it answers). A program in the background that stands still only delays the reading. Whether this is what happens on his desktop is UNVERIFIED.
- **Now in the log:** a refusal `front` names both windows, their titles and the programs that did not answer.
