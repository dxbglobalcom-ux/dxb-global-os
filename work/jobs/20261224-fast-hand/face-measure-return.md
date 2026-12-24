# The reader's return: can a moving glass face be built as the windows of DIRECT.md 1.2 (saved word for word by the lead, 2026-12-24; probes in ~/.local/share/dxb/fast-hand-3/face-measure/)

**Side effect on his real screen, please check first.** At 21:42:37 an Ubuntu crash window (`apport-gtk`, pid 185342, `DISPLAY=:0`) started on his real desktop. The likely cause is my WebKit probe, which crashed at 21:39:39 (`/var/log/apport.log`); I cannot see whether the window is visible. I did not close it, because that is his screen. My probes also wrote `/var/crash/_usr_bin_gnome-shell.1000.crash` (the hidden desktop's shell) and `..._WebKitWebProcess.1000.crash`. From 21:50 I ran everything with `prlimit --core=1:1`, and no new report was written.

## 1. The answer
**Both drawings can be built as click-through X11 windows with real transparency, on the card, at about 60 frames a second.** I measured this on a hidden GNOME drawn by the RTX 5060 Ti, not on his screen. The best road is one resident **Qt 6 WebEngine** process that shows and hides its windows.

- **Astra** can be built as drawn. **Opus** needs one change: its shader must output transparency. As drawn it paints an opaque copy of the ground, and a seam shows around the window when the ground moves.
- Neither drawing's **"Esc stops"** can work on the sign as drawn: the sign never has the keyboard, so Esc goes to his window. §1.1's same-key stop still works.
- DIRECT.md needs the changes in section 5.

**Technique.**
- Astra is CSS and SVG. Its knot is computed in JavaScript into 192 pictures and played as a strip, with no WebGL.
- Opus is a WebGL2 fragment shader for glass and hand, with CSS 3D text over it and a second WebGL2 canvas for the icons.

## 2. Roads (hidden desktop, card drawing)
| Road | Draws Astra / Opus | Transparent | WebGL2 | Override-redirect, clicks through | What failed |
|---|---|---|---|---|---|
| WebKit2 4.1, GTK 3 | yes / yes | yes, pattern seen | yes; reports "Apple GPU", but its process has NVIDIA EGL loaded | yes; 15 of 15 clicks beneath | **Opus page crashes in the NVIDIA driver at every normal end (3 of 3)**; Astra 0 of 3; 0 of 3 with `terminate_web_process()` first |
| Qt 6.10 WebEngine | yes / yes | yes, pattern seen | yes, "ANGLE (NVIDIA … RTX 5060 Ti)" | yes; 15 of 15 | No Python binding here; three C++ calls through `ctypes` worked |
| Chrome `--app` | Opus sign only tried | **no**: white ground, title bar | runs at 60 | flag can be forced from outside; clicks not tested | Unusable |
| GTK 4 + OpenGL | Opus sign only | yes, pattern seen | not needed (GLES on the RTX 5060 Ti) | same settings as the sign; clicks not tested | Opus shader ran unchanged; text, icons and poses must be rewritten; needs its own 60 Hz timer |
| WebKit 6.0, GTK 4 | not tried | | | | Needs `gir1.2-webkit-6.0`: 70 KB, 440 KB installed. apt would also update the installed WebKit libraries (25 MB) |

- **Click control:** without the empty input region, 0 of 15 clicks got through, so the test can fail.
- **Electron:** only other products' programs are here; not tried.
- **Silent fallback:** without `GDK_BACKEND=x11` the GTK 3 window did become a Wayland window.

**Cost while animating.** Processor is % of one core over 8 s. Frames are the compositor's own count (`CLUTTER_SHOW_FPS`). "Shell + X" is hidden gnome-shell plus Xwayland.

| | Processor | Shell + X | Card share | Card memory | Memory (PSS) | Frames/s |
|---|---|---|---|---|---|---|
| WebKit, Astra sign | 14.0 | 6.6 | 0 | 2 MiB | 249 MB | 62 |
| WebKit, Opus sign | 22.5 | 7.0 | 4.2 | 28 MiB | 388 MB | 62 |
| WebKit, Astra box | **62.5** | 6.8 | 0 | 2 MiB | 256 MB | 53–65 |
| WebKit, Opus box | **78.7** | 8.1 | 13.8 | 43 MiB | 287 MB | 61–66 |
| Qt, Astra sign | 13.5 | 2.9 | 1.2 | 75 MiB | 473 MB | 60 |
| Qt, Opus sign | 13.4 | 2.3 | 0.2 | 36 MiB | 463 MB | 60 |
| Qt, Astra box | 13.5 | 2.3 | 2.2 | 96 MiB | 441 MB | 60 |
| Qt, Opus box | 35.6 | 2.5 | 15.5 | 610 MiB | 417 MB | 60 |
| GTK 4 + GL, Opus sign | **6.0** | 2.8 | 3.8 | 13 MiB | 96 MB | 62 |
| Plain GTK 4 sign, 2 changes/s | 0.2 | 0.8 | 0 | 6 MiB | 61 MB | 4 |

Card shares are coarse: four one-second `nvidia-smi pmon` readings.

**Box: seconds from process start (or "show") to the first letter in the field.** This excludes his key press and GNOME's launch. Four runs each, letters sent throughout.

| | Fresh process | Resident process | His window has the keyboard back |
|---|---|---|---|
| WebKit, Astra | 0.47–0.50 | 0.03–0.14 | 0.03–0.05 |
| WebKit, Opus | 0.62–0.70 | 0.04–0.07 | 0.03–0.08 |
| Qt, Astra | 0.66–0.71 | 0.03–0.12 | 0.03–0.11 |
| Qt, Opus | 1.11–1.15 | 0.03–0.18 | 0.03–0.11 |

- **Keys and place:** Enter and Escape reached the box in every run listed. The box stood exactly where asked (+1260+300).
- **First Opus window with an empty shader cache:** about 4 s in both web roads.
- **WebKit, resident:** the second "show" got no keyboard until the window was stamped with X server time.
- **Qt, fresh:** the page could hang when letters arrived while it loaded. Giving it focus only after loading fixed it (8 of 8).

**Sign:**
- The window in front stayed in front, by its own focus events and by the tool's own window list.
- The sign never took the keyboard. It stayed above a newly opened maximised window and drew over the top bar.
- **It disappears while GNOME's overview is open**, and the hand uses the overview.

## 3. Findings
**Why Opus's page was empty (cause found).** His Chrome has graphics acceleration switched off: `hardware_acceleration_mode: {'enabled': False}`, and its GPU process runs with `--use-gl=disabled`. Chrome then gives no WebGL2, not even in software, and the page stops at line 377 (`Cannot read properties of null (reading 'createProgram')`). On the hidden desktop the same page drew with the setting on and was empty with it off. The holding's own window is not affected by that setting.

**Glass, three ways:**
1. **One picture before the box opens:** 0.06–0.10 s, then no further cost. It goes stale when the ground moves.
2. **Live, 10 pictures a second:** Astra's box rises from 58% to 116% of a core in WebKit, and Opus's box measured 127%. It must stream his window (`RecordWindow`), not the screen: a screen picture contains our own box, and the colours ran away to solid purple. **Danger:** when my probe opened that stream just after showing our box, the hidden GNOME crashed (segfault in mutter 50.1). On his desktop that would end his session. Opened before the box, it ran without a crash.
3. **GNOME's own blur, through a small shell extension (best live result):** true live frost for about 8% more shell processor and 2% card. It leaves square corners outside the rounded glass, cannot bend light as Opus does, needs an extension installed, and probably a new sign-in (UNVERIFIED).

**Sizes and places as drawn** (share of 3440 x 1440):

| | Astra | Opus |
|---|---|---|
| Sign, glass only | 265 x 37 (0.20%), top right in the bar | 250 x 84 (0.42%), lower right, about 30 px in |
| Sign window with shadow (and finger) | about 327 x 99 (0.65%) | about 346 x 186 (1.3%) |
| Question | 534 x 198 (2.1%), centre | 800 x 276 (4.5%), centre |
| Done / could not | 305 x 66 / 406 x 66, lower right | 440 x 96 / 560 x 96, lower right |

- Window sizes are calculated from the shadow values, without the arrival movement.
- At 420 x 60 Astra keeps its glass but loses most of its shadow. Opus does not fit: the glass alone is 84 high.
- Astra's 37 px sign overhangs the hidden desktop's 32 px bar. His real bar was not measured.

## 4. Hidden desktop against his real screen
- **Same here:** graphics card, driver, mutter and Xwayland versions.
- **UNVERIFIED on his screen:** smoothness on the physical monitor, behaviour with his extensions and dock, and cost beside his open windows. The software-drawn desktop was not measured, because the card was reachable.
- **Check still needed:** show the chosen sign in its corner for 10 s, then the box for 5 s while he types one word.

## 5. What to change in DIRECT.md
- **§0:** `face` is no longer "the only module that imports GTK". It becomes a client of a resident face process, and the tests' replacement stays as it is.
- **§1.2, window kind:** drop "GTK 4.22" and keep X11, override-redirect and the empty input region. Require the X server time stamp if GTK is used, and focus only after loading if Qt is used.
- **§1.2, size and place:** replace "420 x 60, lower middle" with the chosen drawing's window size and corner.
- **§1.2, new lines:** the sign is not visible in the overview. The ground picture is taken before the box is shown; `RecordWindow` is never started on our own window.
- **Drawing against contract:**
  - Stop is the same key, not Esc.
  - The speak key is F8 (Astra) or Alt (Opus), against right ctrl.
  - The question counts down about 15 s (Astra) or 20 s (Opus), against 120 s.

## 6. Record
- **Read whole:** the brief, DIRECT.md, both pages, the hidden-desktop README, the four named probes, `windows.py`, `sign.py`, `core.py`. **Partly:** `desktop.py` (output was cut).
- **Files:** all in `/tmp/fh3-face/` (16 MB). Main ones: `build.py`, `gtk3.py`, `qt6.py`, `native.py`, `measure.py`, `latency.py`, `passes.py`, `ext/`, `pics/`.
- **Change to `hidden.sh` (my copy only):** removed `--no-x11`, `LIBGL_ALWAYS_SOFTWARE`, the Mesa EGL line and `GSK_RENDERER=cairo`; added the frame counter and the core limit.
- **Clean-up:** my desktop is gone, `/tmp/fh3` is removed and nothing of mine is running. `/tmp/fh4` belongs to someone else.
- **Not done:** the question and closing windows were sized but not run. A corner mask for the GNOME blur was not tried; it is worth a try if he wants live frost.
