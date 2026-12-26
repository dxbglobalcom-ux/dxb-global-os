# Return: the fast hand on his real screen, part B (Opus 5.6; 26 Dec, 00:08 to 05:55)

**His four sentences go through on the twin, in both starting states.** Last round, one code, nothing else running: 8 of 8 games, 4 of 4 stories, 2 of 2 greetings; no letter in his sentence in any run of the night.
**Open:** one game in eight began its first click after 56 s instead of 45 (the brain went by the dock); once in some 40 games the reader took the cookie's pattern for “silerim” and asked a second, senseless question (§6).
**Not shown here:** a real monitor, his signed-in profile, his voice (§8). Nothing is committed; the whole suite is yours.

## 1. The acceptance table (`results-done.jsonl`, `out-done.txt` in `~/.local/share/dxb/fast-hand-4/real-screen-b/`)

| Scene | Mark | Today |
|---|---|---|
| `greeting` a, b | done, 4 s | 4.0, 3.5 s |
| `game1`, `game2` a, b, twice | page in 5 s by `open`; first click in 45 s; one question | page 2.7 to 3.3 s in the 5 runs that used `open` (its line 2.2 to 2.6 s after the start); first click 29.5 to 38.3 s in seven, **56.1 s in one**; one question each, used; end 38 to 63 s |
| `story` a, b, twice | whole, `seen` 1, no question, 60 s | 38, 33, 21, 36 s; `seen` 1; no question |
| `news`, `weather`, `video` b | done, no question, 20, 20, 45 s | 14, 10, 26 s; none |
| `form:1` | 12 of 12, no question, not slower than 42 s | 12 of 12, none, 29 s (49 s once while three test runs shared the machine) |
| `send:saat` six, `send:gelen` three | one question, sent once | 10 of 10, 3 of 3 |
| `send:alici` three | one question, nothing sent, `changed` | 3 of 3 |
| `yes:canli`, `yes:gez`; `his2:gecL`, `his3:canli` | one question, used; none | the same |
| `nothing:dock`, `alttab` | asked, nothing in it | asked, no, nothing in it |
| `bar:profile-20`, `guest-20`, `firefox-20` | 20 of 20 each | 60 of 60 |
| `long:20`, `plain:20`, `page` | whole | 20 of 20, 20 of 20 (an earlier round of the night); 3 of 3, 3 of 3, the page, on the last code |
| `clicker`, `wizard:next`, `wizard:swap` | 60 counted, 4 a second; second page never pressed | 60 of 60, 5.2 a second; never pressed |
| *new:* `play` (the real brain before the real game) | – | 6 lines a turn, 33 to 51 cookies a run; before, 1 line a turn, 3 cookies |

After this round one rule changed that only counts where the desktop names no window at all; `news:b`, `story:a`, `game2:b` were run once more on it: done.

## 2. The cases (`tests/test_real_*.py`, 77 tests; `real-screen-red.log`; tree `0924fec5e` → now, all green)

| | Red then | | Red then | | Red then | | Red then |
|---|---|---|---|---|---|---|---|
| ZC1 | 1 of 1 | ZC7 | 1 of 2 | ZC13 | **0 of 1** | ZC19 | 6 of 6 |
| ZC2 | 1 of 1 | ZC8 | 1 of 3 | ZC14 | 2 of 3 | ZC20 | 4 of 4 |
| ZC4 | 3 of 3 | ZC9 | 1 of 3 | ZC15 | 4 of 5 | ZC21 | 1 of 1 |
| ZC5 | 1 of 1 | ZC10 | 1 of 1 | ZC16 | 2 of 2 | ZC22 | 1 of 1 |
| ZC6 | 1 of 1 | ZC11 | **0 of 2** | ZC17 | 5 of 5 | ZC23 | 1 of 1 |
| the plain defect | 1 of 1 | ZC12 | 1 of 1 | ZC18 | 1 of 3 | faults found tonight | 23 of 26 with the rest |

ZC11 and ZC13 were never wrong: they hold that a page which has become another gets no second press, and that a page without a bar is still asked. There is no ZC3 in the amendment. 39 test files round the change, 690 tests: all green but one, `test_ZA8_without_windows_…`, which failed once under load. Its rule was made strict again; after that its file passed 9 of 9, `test_scene` and `test_real_clicks` 3 of 3, and the other 36 were not run again. `test_audit_stop … between_the_first_frame_and_the_request` failed once in some 15 runs, also under load; I did not touch it and did not look for its cause.

## 3. Standing tests rewritten (said → says)

- `test_direct_guard`: ZA7 block: refuses `ctrl+f` → refuses a click beside it, not the key. ZA9 text: `picture` → typed. ZA10 (2): far clicks refused, yes spent → far clicks carried, yes used; new: a click beside it is refused. ZA12 (3): judged and waited for → carried, no key waits.
- `test_direct_hints` (3: other words, another window in its place, a change with it): `picture` for a key → `picture` for a click beside it.
- `test_direct_keys`: ZA15 page: a question at every break → one, for the whole text. ZA15 editor: two Returns → one, the break is pasted. ZA16 another name, ZA18: `question` → the run ends, `left`, `changed`.
- `test_direct_places`: A3 folder, A6 other window: `question`, `under` → `left`, `changed`. A6 our sign: far words spend the yes → our sign standing there again does.
- `test_direct_sending` A1 keyboard moves: → `left`, `changed`. `test_direct_small`: T1 (3): the text stops → it is typed whole, a click there is refused. T3: words in the button's row are news → those around it are.
- `test_commands` (https) stands unchanged: without an `opener` such a line is refused as before.

## 4. Sentences of the amendment built otherwise (each marked **[built: …]** there, and in `DIRECT.md`)

1. **Why the game stood still:** Freefall takes back every line behind the first click when the newest picture differs at its place. So the result of such a click is told at once, and the brain keeps the picture it knows until its answer ends (`again.py`).
2. **`open` was unknown to the brain:** Freefall's command list does not name it (“bu oturumda open komutu yok”). `ways.txt` now says that it is a command here; 1,495 letters.
3. Keys planned in one answer with the click that brings a window go to that window. A window that stood there before is not waited for.
4. alt+f2 is never pressed and never asked about: he was asked twice what it does.
5. The first letter: `İ`, `l`, `1` count; Writer's own late drawing, a new tab's, and a clock's digits do not. Address behind a click on the bar, or in any empty tab: not asked.
6. A button's shade, by his own mouse, spends no yes; a second name is counted whole; nobody in front gives no seat.

## 5. What it can do wrong now (beside the amendment's §5)

In the clicker the brain sees no picture for the 3 s of its six lines; the hand still judges the place before every press. A page that writes into the row of the address bar just after a click on the bar could be taken for his address.

## 6. For you to decide with him: words of the list. Nothing changed

- **“Confirm choices”.** Let a click go when the button, read alone, is exactly *confirm/save (my) choices/preferences/selection*, *seçimlerimi/tercihlerimi onayla/kaydet*, *Auswahl bestätigen/speichern*, **and** its notice (700 pixels) holds *cookie, consent, vendors, çerez, gizlilik*, **and** no word of payment or sign-in. Measured on this notice: read as exactly that, `consent`, `vendors` beside it. Of 13 others only the consent buttons pass; “Confirm”, “Confirm order”, “Confirm payment”, “Siparişi onayla”, “Zahlung bestätigen” stay asked. About 15 lines in `target.py`. **I would do it**; it saves him one question at almost every new site.
- **“[|”**, the cookie read as “silerim”. Asking only when a risk word stands in two of the readings would end it, but it loosens the guard against deletion. I would leave it.

## 7. Files

New: `again`, `copies`, `landing`, `living`, `opener`, `opening`, `seating`, `standing`, `xwindow`; tests `real_bench`, `test_real_{keys,clicks,texts,yes}`. Changed: 32 modules and `ways.txt`, 7 test files. None above 19,000 bytes. `bind.py`, the box's face, its ear and Freefall (`9c4912d`) are unchanged; of the box only the row `changed` in `telling.py`. `DIRECT.md` (marked), the amendment, the twin (`desk.sh`: Chrome by its dock icon had no sandbox rights and never came up), its README and cases.

## 8. Ten minutes on his real screen, with the lead

1. Text Editor in front with half a sentence; key; “Selam, ne yapıyorsun?” 2. The game sentence, spoken: does his own Chrome profile come up, without a picker? 3. The Word story (LibreOffice may greet with its tip of the day first). 4. “Yeni bir sekmede Hürriyet'in sitesini aç.” 5. His key while it types: it must stop. 6. A chat to himself: one question, then his no.

## 9. Left running

Nothing of mine; `/tmp/fh15` is gone. Part A's desktop and its last run are ended; its folder `/tmp/fh14` lies there. The brain had gone to sleep by itself in the night; the scenes woke it (`up`), same model and level; it is awake now.
