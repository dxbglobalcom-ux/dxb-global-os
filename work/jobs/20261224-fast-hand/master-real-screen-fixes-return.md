# Return: the fast hand on his real screen, part C, the audit's findings (Opus 5.6; 26 Dec, 06:10 to 08:40)

All nine points were real and are closed; three things stay open by name (below the nine points). Nothing is committed; the whole suite is yours.
The twin shows part B's questions: one a game, none in the stories and errands, no letter in his sentence. The hand's own time is as before.
Slower: only the row of sixty clicks, 4.3 a second instead of 4.8 to 5.2 (mark: 4). One game in eight ended after 64 s (part B: 63), the brain's own time.

## The nine points (each: run on `2132b8c4e` first; red there, green now: `real-screen-fixes-red.log`)

Cases in `tests/test_fixes_yes.py` (Y, 14) and `tests/test_fixes_places.py` (P, 25).

1. **A yes, then another text: real.** Field told “changed B” after the yes: Return went out. Now asked again right before the press, and before each key of a combination: the field's own text, selection, buttons, file, the words at a click, the picture last. `questions.holds`, `leave`, `values`, `desk`. Y: 6 cases red.
2. **The 2nd to the 60th press: real.** “Pay” behind the first press got presses 2 and 3. (a) Where something written has come up, its words are read before the next press, in the hand's own process (`glimpse`, new; 0.03 s against 0.14). (b) The desktop tells no pointer's place, and the picture stream none (measured); it tells when it was last touched, to 0.001 s. Touched since the hand's own last input: `hands`, no press, the seat is his. (c) A drag's target is read again at the drop (small, done). `spot` (new), `permit`, `hands`. P: 4 red.
3. **The seat: real, (a) and (b).** (a) “abc” went into his sentence behind a click on an unnamed place of the dock; now the shell's bars are known by where they lie (`Look.bars`). (b) A strange window behind a dock click got a text; now keys at most, unless it is the program that was clicked. `seating`, `seat`, `windows`, `front`. P: 2 red. (c) Going along within one program is older than part B (`61faafc37`) and stands in `DIRECT.md` 3.1: left.
4. **Address and paste: real.** Return went out with the keyboard in the page's empty field, and with another text in the bar; three lines were pasted into a terminal that had got the keyboard behind the first letter. Both are asked right before. His Chrome tells nothing, so there the ink rule stands. Measured: a Chrome that tells goes on naming a field of its page while the bar has the keyboard; so the bar is looked for first (`keyboard.bar`). `desk`, `keyboard`, `writing`. P: 3 red.
5. **`elsewhere`: real.** Another window in front got the right. Now `no`, `front`. That sending and deleting there are still asked has its own case (was right before too). `leave`. Y: 1 red.
6. **`open`: real, all three.** `http` went to the `https` program; four addresses without a host were opened; a stop while the browser was looked up did not hold. `lines`, `opener`, `opening`. P: 3 red. How success is told is unchanged.
7. **The tip: real.** A dialog of his window was closed by alt+f4. Now its owner must be a window the run has opened; an unknown owner is his. On the twin LibreOffice's tip is still closed. `seating`, `windows`, `xwindow`. P: 2 red.
8. **Ending in the middle: real.** After a yes every refusal ends the run, also behind the first of three presses, and the brain gets nothing again. New row: “Bir kısmını yaptım. Siz cevap verirken ekran değişti, orada durdum. Gerisi size kaldı.” The code stays `changed`; the end carries `part`. `leave`, `hand`, `telling`. Y: 3 red.
9. **The X server, the request: real.** A property of another type was used as a window; type, form and title are checked, else the class it had last, or the title. A stop between the thread and the request holds. `xwindow`, `wire`. P: 4 red.

**The freeze guard's signal 11:** the kernel names the crashed thread, the run's control door (05:52:47). The guard makes Python write down all threads' stacks while they run, and that can crash. The run ends either way. Left.

**Open, by name.** (1) A label written straight onto a drawing, with no button under it, is mostly unreadable: 3 of 80 on the game's cookie; a button there 80 of 80, even ground 48 of 48. (2) A click on Chrome's dock icon is now and then refused once, `place`: 2 of 4 runs, on the old tree 1 of 3; the cause was not looked for. (3) His mouse is looked for before the repeats and a drop, as the brief asks, not in the 0.03 s before the first press of a click.

## The twin (raw: `~/.local/share/dxb/fast-hand-4/real-screen-c/`; “own” = without the brain and his answer)

| Scene | Part B | Today |
|---|---|---|
| `greeting` a, b | 4.0, 3.5 s | 5.0, 4.6; 4.3, 3.8 s (own 1.0 to 1.5; before 1.0, 1.3) |
| `game1`, `game2` a, b, twice | end 38 to 63 s, own 14 to 19; first click 29.5 to 38.3, one 56.1 s | end 43 to 64 s, own 14 to 21; first click 31 to 39, one 44.5 s; one question each, used |
| the old tree in the same hour, 3 games | – | end 44 to 56 s, own 15 to 18; first click 33 to 44 s |
| `story` a, b, b | 21 to 38 s, own 4 to 9 | 34, 34, 31 s, own 4 to 5; `seen` 1; no question. Earlier: 47 and 74 s, the brain thought 43 and 58 s |
| `news`, `weather`, `video` b | 14, 10, 26 s | 8 and 14; 14 and 13; 35 s (the brain went by ctrl+t); no question |
| `form:1` | 12 of 12, 29 s, own 17 | 12 of 12, 34 s, own 17; no question |
| `send:saat`, `send:gelen` | 10 of 10, 3 of 3; 17.3, 16.5 s | 14 of 14, 3 of 3; 17.0, 16.3 s. Before a repair of mine 5 of 6: a clock's last digit spent the yes; now a case |
| `send:alici` three | asked once, nothing sent | the same, 3 of 3 |
| `yes:canli`, `yes:gez`, `his2:gecL`, `his3:canli` | 16, 16, 21, 31 s | 16, 16, 21, 30 s; the same questions |
| `nothing:dock`, `alttab` | asked, no, nothing in it | the same |
| `bar:firefox-20`; `bar:profile-6` | 20 of 20, 138 s | 20 of 20, 133 s; 6 of 6 |
| `clicker` | 60 of 60, 5.2 a second | 60 of 60, 4.3; the old tree in the same hour 4.8, 5.1. Cause: `+1` flies up at every press and is read. Two runs hit 0: the site showed its cookie question later than the script expected; script mended |
| `play` | 33 cookies, 19.3 s | 33, 18.7 s |
| `wizard:next`, `wizard:swap`; `page`, `tip`, `fresh` | second page never pressed | the same |

Five clicks in eight games were refused, `picture`, while the site was still loading (part B: 4 in 24 games; the old tree this morning: 0 in 3). A page just opened is waited for equally long by both trees (four runs each).

## Sentences, tests, files

- **Amendment**, marked **[fixed after the audit: …]**: A2, A4 (twice), A7, A9, A11, A12, A13, A14, A15, §4 (the new row), §5 point 3; the same in `DIRECT.md`.
- **Standing tests:** none changed in what it asserts. Helpers only: `test_real_keys` `Opener.browser` takes the scheme; `direct_bench` tells of a bar; `real_bench` names a tip's owner. 46 test files round the change, each alone under 4 GB: all green on the last code.
- **New:** `glimpse`, `spot`, `pictures` (moved out of `questions`), the two test files, `probe.py` on the twin. **Changed:** 33 modules, the twin's scripts. None above 19,000 bytes. My lines were read once against the 12 smells: one unclear name put right (`every_press`), checked by the seven files it touches. `bind.py`, the box's face and ear, Freefall: untouched.

## Ten minutes on his real screen

1. His game sentence: one question at most, and the clicks keep their pace. 2. During the clicking, move the mouse: the hand must stop pressing and wait. 3. The Word story; LibreOffice's tip, if it comes, is closed. 4. Text Editor with half a sentence in front; click the clock and an empty place of the dock by a sentence of your own: nothing may land in it. 5. A chat to himself: yes, then change the text at once: “Bir kısmını yaptım…”, nothing sent. 6. `open` of a page in his signed-in Chrome. 7. His key in the middle.

**Left running:** nothing of mine. `/tmp/fh16` is gone. The brain goes to sleep by itself when nobody uses it: I woke it once (`up`, same model and level), and at 08:35 it was asleep again. His first sentence wakes it.
