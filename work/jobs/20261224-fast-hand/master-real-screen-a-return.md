# Return: the fast hand on his real screen, part A (Opus 5.6; 25 Dec, 19:35 to @@END@@)

The contract's amendment: `DIRECT-AMENDMENT-REAL-SCREEN.md`. No file under `tools/fast-hand/` and no test was changed; nothing is committed.

## 1. Why it failed in his hands

The tool took every movement on a page for another situation, and it looked for its first letter in the wrong place. A living page moves always, so his Chrome was “not the place it decided on” again and again: a line was refused, the refusal took the window away from the run, the run asked him for a window it had opened itself, and his yes was then thrown away because the page had moved once more, or because his own mouse had shaded something on its way to “Evet”.
In Writer the letter “B” came where it belonged, at the top of the page; the tool looked beside its last click, further down, did not find it and stopped. All of this is new since the audit fixes of the night (`c23ba4163`); nobody saw it, because the bench had only pages that stand still. On the hidden twin of his desktop I now have his three runs again, each fault switched on and off, and with the changed rules, tried on a copy, his sentences go through.

**Worst finding, not in his runs:** a click on an empty place of the dock gives the run *his own window*. `type "abc"` behind it wrote “abc” into his half-written sentence, without a question, 3 of 3 (scene `nothing:dock`). It is the incident of `201020` again, open on the tree as it is.

## 2. The faults

| He saw | Cause (tree `0924fec5e`) | On and off | DIRECT.md |
|---|---|---|---|
| `press ctrl+t` refused `picture`, then asked in a Chrome the run had brought | `desk.py:304` `refused`: any news after a step loses the seat; `seat.py:52` then says “never” | page that redraws itself 1.7 s after its window comes: his run line for line; the same page still: five of five carried | 3.1 “It is lost … `picture`”: wrong rule |
| his yes spent, nothing pressed | `scene.py:171` `same`: 10 ink cells anywhere in the window, also what moves by itself | still page: used; page whose cards shade under the mouse: spent, 226 cells, by the way of his own mouse to “Evet”; living page: spent 5 of 5 | 2.2 last row, 3.7: wrong rule |
| the same question again | `leave.py:67-69`: the seat is given only after the yes was used | as above: up to five times in one run (`weather:b`) | 3.1, 3.7: nothing said |
| a yes to send does not send | the same row; the question's own window still fades over the page 0.2 s after the yes; Chrome's red spelling line under the text goes and comes; the clock's cells are taken for letters of the text (`typist.py:175`) | chat page with and without clock; pictures `spy/…asked`, `…now` | 2.2, 3.7: wrong rule |
| one letter “B” in Writer, `no_ink` | `typist.py:181` `_near_the_field`: ink counts beside the last click only; without a click, only when nothing else in the window changes. Writer lights its save icon and counts words | his two clicks: letter at y 268, looked for at y 770 to 850, 2 of 2; after ctrl+n 4 of 4; on the copy all whole | 2.4 *(after the audit)* “near the place the run has clicked”: wrong rule |
| `https://orte` in the bar, `no_ink`, `picture` | the same; and `permit.py:43`: a change of the window between two letters stops the text. Chrome draws its list into its own window, so `doing.lists` does not see it | the list opens: 22 to 33 patches at the first letter; copy: 20 of 20 | 2.2 “During a `type`”: wrong rule |
| a new tab not known as empty | `seat.py:78`: his titles end in “- Google Chrome - dxb” | Chrome with one profile, with two | 3.3 `address`: right rule, wrongly carried out |
| “mutter-x11-frames” | `windows.py:123`, `keyboard.py:158`: the frame's drawer, not the program. The seat went along to any X11 window, `open "LibreOffice Writer"` did not know its own window | the X server's `WM_CLASS` tells it | 4 `program`: wrongly carried out |
| Ctrl+A a riddle | `desk.py:156`: LibreOffice tells no field, and no ink of the run was “proven” | with the letter seen it does not come | 2.4 last part: right rule, no word on a fresh document |
| *(not yet met by him)* every line break of the story asked “göndereyim mi?”, then the run breaks off | `target.py:109` knows Return in the text editor alone; `watch.py:163` `None + float` when a line that has typed a part is refused | `story` a, b: 2 of 2 | 2.2 “every Return inside a `type`”: wrong rule; a plain defect |
| *(not yet met)* a window behind his refuses lines | `eye.py:34` `area`: Chrome and VS Code count 12 and 16 pixels of shadow to their window; the page behind shows through | living page behind the editor: first click refused; editor over the whole screen: carried | 2.2: wrongly carried out |

## 3. The scenes on the tree as it is (box, hand, brain `gpt-6.2-sol medium`, real Chrome)

| Scene | Seconds | Carried, refused | Questions, yeses spent | End |
|---|---|---|---|---|
| greeting a, b | 3.9, 3.6 | – | 0 | done |
| game 1 a, b | 197, 72 | 17, 2 · 2, 9 (6 `picture`) | 2, 0 · 2, 2 | silence · “the screen does not hold still” |
| game 2 a, b | 184, 80 | 13, 2 · 2, 9 | 3, 1 · 3, 3 | silence · the same |
| story a, b | 59, 75 | 5, 2 · 3, 6 | 1, 1 · 1, 1 | broken off, twice |
| news, weather, video b | 88, 114, 69 | 1, 10 · 2, 13 · 1, 8 | 4, 4 · 5, 5 · 2, 2 | the same as game 1 b, three times |
| form | 42 | 26, 1 | 0 | done, 12 of 12 |
| `elsewhere` on a living page, on one with cards | 26, 18 | 0, 4 · 1, 3 | 2, 2 · 2, 1 | – |
| send with a clock; another recipient | 14, 22 | 2, 0 · 2, 2 | 0 · 2, 2 | left unsent · the same question twice |

No page was opened, no story written. A letter reached his sentence in `nothing:dock` only. On the copy: @@COPY@@

## 4. Where I differ from the outcomes, or found a better way

1. *The lead's reading* (identity, not pixels) holds for keys, texts and the yes. It is not all of it: the first letter was looked for in the wrong place, and the seat was given where nothing had been opened.
2. *Outcome 2* is stricter in the amendment: a yes that is truly spent ends the run with a plain line. Asking again would be the same question with another picture.
3. *Outcome 5:* what still shows a place in a page that moves all the time are the cells that have not moved by themselves before the brain's picture. In the clicker game 7 of 9 cells move; the rest shows a page that has become another every time (32 to 97 % of what is written there), and the game itself changes 0 to 4 %.
4. *Outcome 6:* `open "https://…"` is the first way: Chrome in front after 0.11 s, no picker, no overview, no question. It needs a start notice dated now; without one the page opens behind his window and never comes forward.
   Line breaks are pasted with the text, not pressed: a story needs no Return at all.
5. *Outcome 7:* closing a tip or a greeting of a window the run opened was refused as “his window”, four rounds; now allowed.
6. *Untouched, but it fails in daily browsing:* the word list asks at “Confirm choices” of a cookie notice (`confirm`), once in every game run. His to loosen or not.

## 5. Outcomes 8 and 9

@@INSIDE@@

**Seconds.** @@SPEED@@

## 6. Read, and left behind

- *Whole:* the four logs of tonight without frames; `DIRECT.md`; all code the brief names and `desk`, `writing`, `leave`, `work`, `watch`, `handling`, `alongside`, `permit`, `target`, `moving`, `grid`, `hand`, `windows`, `keyboard`, `wire`, `names`, `values`; both bench READMEs. *Searched only:* `CONTRACT.md` (its first 140 lines), `REPORT.md` (last sections), `talk.py`, `telling.py`, the tests, Freefall.
- *Not closed on the bench:* a real monitor, a signed-in profile, his windows, his voice. `scenes.py` pastes the sentence into the box.
- *Slips:* twice I ended my own scene processes with numbers a name search gave me instead of numbers I had read; they were mine alone. Two of my scenes overlapped once and were run again. An old look at the hidden desktop's own keyring window typed one letter there.
- @@LEFT@@
