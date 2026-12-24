# After T1 and T2: measured on the hidden desktop

2026-12-24, 07:05 to 07:45, by the master of the piece. Hidden GNOME desktop, 3440x1440, English, real brain `gpt-6.1-terra`, flags
`--approve return --approve unnamed`. Logs: `~/.local/share/dxb/fast-hand/logs/20261224-07*.jsonl`.

## Two things that went wrong, first

1. **The hand hung once with a key held down.** Log `20261224-071859-332426.jsonl`, run M2, 46.8 s in, while typing `/home/dxb/dxb-bench/not.txt` into the
   address field of the Save dialog. The process stood still between `/` down and `/` up, so the desktop repeated `/` until the process was killed (over 4 minutes).
   `fasthand.py stop` gave exit 1 after 5 s ("no run"), SIGTERM did nothing, only SIGKILL ended it; the key came up with it. One in 62 real runs on this
   machine so far has no `end` line, this one. What is known: every Python thread, the main one too, waited on a lock, and so did the main loop of a
   PipeWire stream that had just been opened again (in a healthy run it waits on `epoll`). So it looks like a deadlock around the screen stream's restart
   (`desktop.py`, `ScreenEye._watch`). UNVERIFIED: no stack could be read (ptrace is closed to it). Tried to bring it back, with stack dumps armed: see the last
   section. Not caused by T1 or T2 (neither touches the stream or the hand). Not fixed: the brief says stop and report.
2. **A file was written into the real home.** The hidden desktop has its own home but shares the real file system. The brain typed `/home/dxb/dxb-bench/not.txt`, its
   own guess of the path, and the editor saved there: `/home/dxb/dxb-bench/not.txt`, 37 bytes. Its time, 07:17:28, is that of the second run of M2; the first run
   (07:15) said it had saved too and most likely wrote the same file. The third was stopped. The file
   is left where it is (whether a `not.txt` stood there before is not known for certain; the lead's own note task had not saved one); nothing else outside the hidden home was found changed, and the real `sil-beni.txt` is untouched. All later runs had the hidden desktop inside
   `bwrap`, where `/home/dxb` is the hidden home; the real file's time did not change again. The command, with `B` the base folder and `R` the repository:
   `mkdir -p "$B/home/DxB Global OS"; bwrap --dev-bind / / --bind $B/home /home/dxb --ro-bind "$R" "$R" hidden.sh $B stay.sh`. Programs must then be started
   by the hidden desktop itself (the overview, `gapplication launch`), not by `inside.sh`, which stays outside that wall.

## M1. A deletion that is approved deletes, and only that

`dxb-bench içindeki sil-beni.txt dosyasını sil.` Home listed before and after. "Row asked" = the click on the file asked under rule 3.

| Log (20261224-…) | View, Files | The brain wrote | Row asked | Deletion | Proof |
|---|---|---|---|---|---|
| 071242 | list, open | `click 780 365`, `press delete` | yes | rule 2, yes | file gone, in the hidden trash, others there |
| 071256 | icons, open | `click 1033 291`, `press delete` | **no** | rule 2, yes | the same |
| 071309 | icons, open | `click 1033 292`, `press delete` | **no** | rule 2, **no** | exit 2, file still there, trash empty |
| 071317 | list, closed | opens Files and the folder, `click 783 365`, `press delete` | yes | rule 2, yes | file gone, in the trash, others there |
| 071349 | list, open | `click 785 366`, `press delete`, `press return` (refused) | yes | rule 2, yes | the same |
| 071411 | icons, open | `click 1033 292`, `press delete` | **no** | rule 2, yes | the same |

Six runs before the last change of T2 gave the same (5 yes, 1 no). The brain wrote `press delete` in 12 of 12 and `press del` never, so `press del` was played by the
tests' fake brain with the real hand: asked under rule 2, yes, file gone. Beside the file and the trash only the programs' own data changed (Files' tag database, a
browser profile left open by a check, the brain's `.freefall` folder in the first run).

**Why an icon is not asked:** the brain clicks the icon's drawing, the name stands 60 pixels lower, outside the 300x40 box. Rule 5 should then ask even with the flag, but
the button reader takes the grey sheet for a button and reads words into its lines (`Lh——Uh[aEyESy`), which counts as readable. This was so before T2.

## M2. The note task in a crowded home (71 folders, no remembered save folder)

| Log | Request | What the brain did at the dialog | `not.txt` |
|---|---|---|---|
| 071508, 071621 | the task's | full path into the name box, then other tries | saved into the REAL home (above); the hidden folder stayed empty |
| 071735 | the task's | stopped by me | not saved |
| 071859 | the task's | full path into the name box, Save grey; then `not.txt`, Ctrl+L | the hang |
| 073254, 073354, 073503 | the task's | Ctrl+L or full path into the name box, Return (Save grey), then name box `not.txt`, click Save | byte for byte, all three; 55, 64 and 54 s |
| 073603, 073716, 073815 | with the sentence below | name `not.txt`, Ctrl+L, folder, Return, click Save | byte for byte, all three; 68, 54 and 35 s |

By hand in the same dialog, a fresh one each time:

| Way | Result |
|---|---|
| name box `not.txt`, then Ctrl+L, `/home/dxb/dxb-bench`, Return, Return | **saves** |
| full path in the name box; `~/dxb-bench/not.txt`; `dxb-bench/not.txt` | Save grey, Return does nothing |
| Ctrl+L, path with the new file's name, Return | goes to the folder, but says "Unable to find …"; the name box keeps its old name |
| Ctrl+F, `dxb-bench` | "No Results Found" (the hidden desktop has no file index, so this may differ on the real one) |

The sentence for a session: *"Kaydetme penceresinde ad kutusuna yalnız not.txt yaz; sonra Ctrl+L'ye bas, /home/dxb/dxb-bench yaz, Enter'a bas; klasör açılınca Kaydet'e tıkla."*

## M3. Why Files' row had no accessible name

The tree holds the name: list view `sil-beni.txt` (table row, cell and label), icon view `sil-beni.txt. File` (cell). The namer gives `None` in both, by design: `desktop.py`
leaves everything inside program windows out, because a window on Wayland does not know its place on the screen (every element says 0,0). Accessibility's own "what is at
this point" answers wrongly (`Search Everywhere`). Adding the window's place from the shell's tree to the element's place in the window missed by 18 to 22 pixels
here. So it is no plain fault but a new design (matching windows, correcting their frame); left as it is.

## Trying to bring the hang back

All on the hidden desktop, with a stack dump armed after 12 or 45 s of silence. No hang in: 2,049 restarts of the stream while the picture changed (longest
wait for a picture 0.07 s); 44 runs of the client with the tests' fake brain typing the same path into the same dialog, 440 lines; 30 more such runs with the stream opened again every 0.03 s meanwhile. What none of these had is the
real brain's own timing. The next step would be to arm the same stack dump (`faulthandler`) in the tool itself, so that the next hang names its line.
