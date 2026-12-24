# The return of the master of the box's face (Opus 5.6, high; saved word for word by the old lead session aeba0af1 at its arrival, not checked by it)

The box's face is built. All six moments run as real windows on the hidden desktop, with Astra's own glass, knot, icons and motion. One mistake of mine reached his real machine; it comes first.

**Side effects on his machine**
- **Memory:** my camera probe filled memory three times (22:41:19, 22:41:53, 22:44:06). At 22:41:19–21 the machine's memory guard ended 3 `memory-mcp` and 6 `playwright-mcp` helpers of other sessions; those sessions may miss these tools. Swap is full (16 GB); I don't know how full it was before. The camera is now capped at 1 GB.
- **Crash report:** `/var/crash/…timeout.1000.crash` (22:18:03) is probably mine, so a crash window may have appeared on his screen. I did not look.

**1. Files and road**
- `tools/fast-hand/face.py`: the client, without GTK or Qt.
- `tools/fast-hand/facewindows.py`: the resident process. `python3 facewindows.py end` ends it.
- `tools/fast-hand/ground.py`: one picture of the ground, taken before a window shows.
- `tools/fast-hand/face/`: `art.js`, `look.css`, `moments.js`, `face.html`, `windows.qml`.
- `hidden-desktop/direct/face/`: `show.py`, `properties.py`, `edges.py`, `flash.py`, `cost.py` and a README with the commands.
- **Qt 6 WebEngine, not WebKit.** `webkit://gpu` reports "never" for the card, and forcing it drew nothing usable. Without the card the box costs 59–62 % of a core. Qt draws on the card, at the price of three C++ calls through `ctypes`.
- Qt WebEngine is only on this machine as a dependency of other packages. Mark `qml6-module-qtwebengine` as manually installed so a clean-up cannot remove it.

**Calls for the contract**
- `Face(lang, stop_key, brain, switch, deliver)`; `deliver` puts callbacks on the caller's thread.
- `on_text(sentence, Choice(brain, to))`, with brain `fast`, `astra` or `sol`.
- `box.level(0..1)`: "Dinliyor" appears with the first level, so send it only when the microphone is open.
- `working(seconds)` with every new number; without one no number is shown.
- `question(..., kind="")` picks the icon.
- The box and the question leave by themselves; `gone(then)` says when.

**2. The windows** (X11, 32 bit, titled `dxb-fast-hand`; checked with `xwininfo`, `xprop`, the tool's own window list and real clicks)

| Moment | Window, place | Kind | Keyboard | Clicks through |
|---|---|---|---|---|
| Sor, Dinliyor | 818x300 +1310+469, grows with long text | ordinary | yes | no |
| Çalışıyor | 356x102 +2825+0, in the top bar | override-redirect | never | 15 of 15 |
| Soru | 630x322 +1404+568 | ordinary | yes, on Hayır | no |
| Bitti, Yapamadı | 401x174 +3055+1306 (Bitti) | override-redirect | never | 15 of 15 |

Pictures are in `/home/dxb/.local/share/dxb/fast-hand-3/box-face/`:
- `<editor|page|wallpaper>-<1-sor … 6-yapamadi>.png`, with `-frames.png` and `.mp4` for the motion.
- `ekran-*.png` for the whole screen, `en-*` for English, `uzun-*` for long texts.
- The logs `properties.txt`, `edges.txt`, `cost.txt` and `flash.txt`.

**3. Numbers**
- **Show to first letter:** median 0.05 s, longest 0.05 s (12 runs), no letter lost or doubled. The box is first seen after 0.12 s; a cold start takes 2 s.
- **Keyboard back** after Enter or Escape: median 0.22 s, longest 0.24 s (0.18 s of it is the way out).
- **Black boards:** a window flashed black before its first picture. Fixed: 0 in 1353 pictures.
- **Focus:** GNOME refused the box the keyboard when he was typing at that instant. Fixed: 60 of 60 runs.

| | Processor (one core) | Shell + X | Card | Frames/s |
|---|---|---|---|---|
| Sign (was 14 %) | 6.7 % | 1.3 % | 0 % | 31 |
| Box (was 62 %) | 10.2 % | 2.1 % | 1.0 % | 60 |
| Box, he speaks | 16.3 % | 3.0 % | 3.3 % | 60 |
| Question | 9.7 % | 2.3 % | 1.4 % | 60 |
| Nothing shown | 0.1–0.5 % | 0.2 % | 0 % | 0 |

Frames are the compositor's own count. Memory is 470–550 MB, plus 70–140 MB on the card.

**4. What differs from the drawing**
- **Light or dark glass** follows the real ground. Over bright pictures the pane is dyed deeper so white letters stay readable. A light question did not exist, so I made one.
- **Font:** Ubuntu Sans, as in her `box.png`. Her page names Lato first, so opened in his browser it may look different.
- **The sign** moves at 30 pictures a second to halve its cost. It stands left of the bar's icons and hangs 6 px below the 32 px bar.
- **Ways out are shorter** (0.18 s for box and question). The question comes in 0.8 s instead of 0.96 s.
- **The level** shows what the caller sends, newest at the right, instead of a loop.
- **"E" is a yes only as a single press after a silence,** so typing "hemen" into the question answers nothing. Enter and space need the same silence.
- **After choosing a brain** the keyboard returns to the sentence, so Enter sends.
- **The file icon** shows the file's own ending; other questions get the hand or the bubble, with her "?" badge.

**5. Suite, leftovers, open points**
- **The tree as it stands now:** 524 tests, 5 failures, in `test_audit_look` (A3) and `test_audit_target` (A1). Another master is changing those modules at this moment.
- **The last commit plus my files:** 524 tests, OK.
- Nothing of mine is running, `/tmp/fh5` is removed and nothing is committed.
- **Known limits:** the ground is one picture and goes stale if it moves. The sign is not visible in the overview. A click in the first 0.2 s of a question can land in the window beneath.
- **Not tried:** typing Turkish letters on a Turkish keyboard; Turkish words were only put in by `add`.
- **Only his screen can show:** smoothness on his monitor, his real bar with its extensions, and his key binding. GNOME also shows a small orange dot for an instant at each ground picture, and its orange "sharing" field during a run.
