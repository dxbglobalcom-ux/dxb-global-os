# Finishing pass 2: measured on the hidden desktop

2026-12-24, from 16:25. `hidden-desktop/walled.sh`, real brain `gpt-6.1-terra` where a log is named, `--approve return --approve unnamed`. Logs: `~/.local/share/dxb/fast-hand/logs/20261224-<…>.jsonl`.

## A. The freeze

| What | Result |
|---|---|
| `freeze-probe`, the tool at `487563ff3`, widened (its fake `Windows` had to be brought to pass 1's form first) | RED 2 of 2, 0.7 s, the eye at `desktop.py:127` (`sample = …`), all threads in futex |
| the same with `use-bufferpool=false` | GREEN, 198 pictures in 10 s; pictures right 77 of 77 at 3440x1440 |
| E1, hidden desktop, `scenario-files.py` | the compositor sent 26 buffers without a picture in about 15 s |
| E2, the same with the fix under the widener | finished, exit 0, 15.5 s, 19 such buffers |
| `blind.py stop`: the stream does not answer while it is opened | the eye stood 30 s in `set_state(PLAYING)` and about 60 s more in `set_state(NULL)`; `close` came back after 50 s; the rest of the process lived. Not touched by the fix |
| `blind.py kill`: the stream's source is gone | the eye tries again all the time, `close` 0.1 s |

- Read in `gstpipewiresrc.c` 1.6.2: with the pictures copied, a stream buffer is let go in one place only (`dequeue_buffer`, `:873`), by the source's own thread with the loop lock already held. The opposite
  order of the two locks has no road left, neither the loud form nor the quiet one inside `try_pull_sample`.
- The stream that does not answer is another road to a blind eye. Before: a run that needs a picture ends in its log after about 6 s and its process stayed for up to 90 s, with the desktop session and the lock; the guard did not see it.
  Now the eye has a sign of its own (10 s), and the guard ends the run (cases F16, F17).

## B. One window in front

- **The three refusals of the lead's run `162135` were real.** The windows' own titles in the log: `Text Editor` → `Pick Files` (the brain had pressed ctrl+o in the empty editor; its open window is drawn by Files' program) → `Text Editor` (esc closed it) → `Home`, a new Files window. It deleted from
  inside that open window. The same happened here: `164917`, `165206`. They still refuse, and should.
- **The false ones** (this morning, `083756`: 7, every other look while the pictures stood still; those logs name no window) fit the old rule: it joined everybody who says "active", and a claim that comes and goes with a slow program changes the list. The cause of the morning is UNVERIFIED; the road is closed.
- Read only, on the CEO's desktop (sizes and program names, no title, no picture, nothing touched), 16:33: Chrome claims a window of 1440 x 1000; the compositor shows none of that size on any workspace. With the new rule `front-watch.py` there: one window (`code`), 6 s, no change, a reading every 0.17 s at most.

| Log | What | Result |
|---|---|---|
| 163753, 163815, 163835 | an empty editor open, Files in front, delete through the right-click menu | 3 of 3, refusals `front`: 0; 11.5, 9.7, 9.6 s |
| `intruder` (the tests' brain) | the editor brought to the front between the frame and the line | refused, `front`, `dxb-bench` → `New Document (Draft)` |

## C. A save over a file the run did not make

| Log | What | Result |
|---|---|---|
| 164451 | not.txt open, the save sentence | the brain opened a document of its own (the habit of pass 1); "Replace When Saving?" asked, no; the file byte for byte; exit 2. It did not reach the new rule, so: |
| 164559 | not.txt open, "Metin düzenleyicide açık olan not.txt dosyasındaki yazıyı … yap ve kaydet." | `press ctrl+s` asked under rule 2 with the file's path, no; byte for byte; exit 2; 11.4 s |
| 164522 | the save sentence, a fresh editor | saved, no question, 18.2 s |

## D. A run that did what was asked ends as done

| Log | What | Result |
|---|---|---|
| 164917 | only the empty editor open (the lead's scene), before the fix (with the habit "write done at once" already in `ways.txt`) | the file in the trash, then ctrl+h, "sil-beni.txt görünmüyor", `asked`, exit 3: the lead's failure, with the Delete key this time |
| 165206 | the same with the fix | done, exit 0, 26.5 s |
| 165246 | through the menu | done, exit 0, only that file in the trash, 14.7 s |
| 165314 | with the key | done, exit 0, only that file in the trash, 11.9 s |
| 171052 | the lead's scene once more, on the final wording of the text | done, exit 0, 37.8 s. It took the lead's whole road: ctrl+o, esc, two refusals `front` (both real), the menu inside the open window |

In all four of 165206, 165246, 165314, 171052 the brain was given the new task 0.5 s after the deed, and wrote `done` in that one answer.

## E. Turkish

| What | Result |
|---|---|
| buttons drawn by the test, 7 texts, 2 sizes, 2 grounds (R80) | 28 of 28; with the system's English data 12 of 28 (Gonder, Ode, Uzerine, iptal) |
| risk words at 11 and 13 pixels, 13 texts in both languages, 3 fonts | 155 of 156 found (English data: 154); of 96 harmless ones wrongly found: 0 and 0 |
| 170543, 170602: a page with `Sil` and `Gönder`, a click on each | both asked under rule 3 (`Sil Sil`, `Gönder Gönder Gönder`), no, the page got no click |
| time for a click on a button, side by side, the machine at load 19 of 24 | before 0.25 s (longest 0.36); the new data as it comes 0.94 (1.40); with `--oem 1` 0.57 (0.82); and the readings side by side **0.41 (0.50)** |

A click costs about 0.16 s more than before. The files of the `tessdata` repository are the large ones; the small ones of the same project (`tessdata_fast`, what Ubuntu itself ships for English) would probably cost no more than before: not measured.

## F. A scribble is no name

| What | Result |
|---|---|
| 200 points on the drawings in Files' icon view, plain reading | counted as a name before: 55 (English data), 14 (the new data); now 3 and 0 |
| 48 points on names in icon and list view | names, 48 of 48 with either data |
| 170619: icon view, delete | the click on the drawing asked under rule 5; the file in the trash, done, 11.2 s |

## G. The clipboard after a run that was killed

`checks.py crash`: a run killed (SIGKILL) in the middle of a pasted text. Before: the pasted text stood on the clipboard. Now what was copied before, in both its types. `checks.py clipboard`: 5 of 5, as before.

## Seen on the way, not fixed

- A folder typed into a window that asks which file to **open** goes there, but the line is refused (`file_window`, `shown: false`; 164917, 165206, 171052): `filewindow.fill_in` waits for the Open button, which stays grey until a file is selected. Costs about 5 s and one answer.
