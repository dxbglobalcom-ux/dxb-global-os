# The CEO's screen of open jobs: the night Dubai in 3D (2026-12-22)

He refused the list page of 9edba594, the four card designs (`looks/h`), the seven of `looks/secim` and six real ones from Dribbble. What he had liked before was in his own reels (28 Nov: code.xr's glassy dashboard, windows bent from both sides; the Taki video's order; cards moved by hand), and he wants better than those. He took the night Dubai look and asked for 3D and animation.

## The trial he has seen and played with
`looks/dubai/` — `src/` (main.js, style.css, the pictures), `build.py` (one HTML file), `look.mjs` (short photo and click checks: open, wall, done, view), `ac.sh` (opens it). The jobs in it are a fixed copy; its "Bitti" is not saved.
- His everyday Chrome has hardware acceleration off, so WebGL is black there. `ac.sh` opens a window with its own profile. His setting was not touched.
- Seen on his screen 02:43: glass that stays glass when moved. Clicks proven by `look.mjs`: all jobs, open a job, finish, undo, area, view, drag.

## The real one, begun: `tools/scripts/open-jobs/page/dubai/`
`main.js` is written against the server's API (state stream, change, open) and passed only `node --check`. **It has never run.** `three.js` is a built part of three (MIT); fonts are Newsreader and Instrument Sans (OFL). Pictures: scene by Astra's picture tool, sharpened and split into room, city and mask.

**Not committed:** `main.js` (41 KB) and `three.js` (540 KB) stand on disk only; the size gate stopped them, rightly. `main.js` is split by responsibility first (scene and lights, drones and fireworks, glass, the record, the windows, hand and mouse); `three.js` is made from the package at install and not kept in git (how: esbuild 0.28.1 over a list of the names `main.js` uses, plus `CSS3DRenderer`).

Missing:
1. `index.html` (key in the meta tag; `#gl`, `#css`, `#toast`, `dialog#yeni` with form, textarea, checkbox, `[data-x]`) and `style.css` (start from `looks/dubai/src/style.css`; add `s` live dot, `.pk`, `.q0`, `--k` on cards, four counts in `.A`, the dialog; fonts as files).
2. `server.mjs`: the files, `font-src 'self'`, pictures sent as bytes (`sendFile` reads utf8 now), `/` = this page. The policy forbids `style=""` inside HTML; `main.js` sets styles from script.
3. Opening VS Code when it is closed, and bringing it to the front, after "Bu işi konuşalım" (not from inside the service's own memory cage: `systemd-run`).
4. The record: load `seed.json` with the short names of `short.json` as titles (`load.mjs` beside this page shows the way through `record.mjs`), into `work/open-jobs.json`.
5. Install: `tools/scripts/open-jobs/install.sh` (service, port 8197) and `tools/vscode-open-jobs/install.sh`. Neither has been run.
6. A fine icon on his Desktop (and opening by itself at sign-in), launching the window with its own profile.
7. Checks: the open-jobs tests, `look.mjs` against a server with a trial record and state, then his screen.

## 03:00–03:25: the card system is drawn anew before any more code (session 527124f2)
- He finds the trial's flat cards too plain ("basit bir kart sistemi olmuş", "daha muhteşem olmalıydı") and wants a picture first ("önce resim olarak göster ki boşuna emek harcama"). Code of the real page stands still until he picks.
- Six pictures wait for his number: `looks/kartlar/index.html` (1 crystal slabs, recommended · 2 vitrines · 3 glass fan · 4 glass ring · 5 glass necklace · 6 mother-of-pearl boxes; prompts in `prompts.sh`).
- Effects he misses, from his own reel (DfKPFDwz2aA): the glass comes empty and frosted, the cards appear in it one by one and sharpen from blur · a light slides under the mouse · numbers count, bars grow, a line is drawn with a lit end.
- `looks/h` is the example of what must never be made again (his word, 03:22): flat boxes with text.
- Missing from the seven points: his Desktop's things on the screen, to open and to throw away (his order in session 45bfcf4e, line 1789; the server has it, the Dubai page does not).

## 03:30: he wants to be INSIDE the office (session 527124f2); this leads now
Everyone makes a dashboard; he wants the dashboard inside an office, and himself in that office. The office turns under his hand, all the way round; he walks to the glass, looks at the view, draws back; he picks a job by hand ("you, come here, let us talk about this job") and it comes to him. The flat Dubai page above is superseded as the look; its server, record and VS Code part stand. He ordered the next session to do it at xhigh.
- The six pictures of `looks/kartlar` did not impress him: cards crowded, running into each other, narrow and thin. Our own airy layout and view he finds better, with cards of more style.
- `looks/kartlar2/1–4.jpg`: four calmer card looks on our own screen, a colour and slow light for each kind of job. He has not seen them.
- `looks/ofis/`: the first trial of the office. `1–3.jpg` three full-circle offices (Astra's picture tool; marble and bronze · pale stone with arches · glass dome), `index.html`, `main.js`, `card.js`, `look.mjs` (photographs), `three.min.js` built from `three-entry.js`. Measured headless at 3440×1285: 60 frames a second; turning, walking to the glass, calling a job and sending it back work. He has not seen it, and it is not fit to be shown: the light inside the cards is broken into shards, resting cards show no text, two of three buttons are blank, the view is soft (1774 pixels for the whole circle).
- A card is designed by the KIND of job, never by hand for one job: a new job gets its kind's glass by itself, a finished one goes to "Bitenler" and its neighbours close the gap. He asked how this would work and was told so.

## 04:15: two offices stand, he chooses (session 8a8db0d6, xhigh); this leads now
- **Open both for him:** `~/.local/share/dxb/ofis-secim/ac.sh`. One page, two pictures, a click walks him into either. He has seen neither.
- **1, the round office** (Opus 5.6, xhigh): glass all round, a different Dubai every way, the jobs as panes of lit glass, his desk under the name "DxB Global", his Desktop's files on that desk. Source, tests and the list of what is missing: [looks/ofis3d/NOTLAR.md](looks/ofis3d/NOTLAR.md).
- **2, the walnut study** (GPT-6.3 Astra, high): library, leather chairs, one window wall on the city, the jobs as bound folders on the desk. `~/.local/share/dxb/ofis-astra/NOTLAR.md`. The view is on one side only; the other walls are books and wood.
- Both came from one brief, [OFIS-BRIEF.md](OFIS-BRIEF.md). He may take a part of one and a part of the other.
- After his choice: tie the chosen office to the server and the record (points 2 to 7 of the list above; its page parts are replaced by the office), keep moved panes and finished jobs in the record, let "Bu işi konuşalım" open VS Code, show his real Desktop files, then the icon and the opening by itself.
- `looks/ofis/` (the trial of 03:30) is superseded by `looks/ofis3d/`.

## 04:30: he has walked through both; the work goes on tomorrow, on his word (session 8a8db0d6); this leads now
His words: `~/.claude/projects/-home-dxb-DxB-Global-OS/8a8db0d6-8665-4c3f-b894-1923cf6357df.jsonl`, line 1403, with two screenshots, kept in `looks/ofis3d/kusurlar/`.

What he found:
1. **Round office:** black bars that tremble, come and go across the cards ([picture](looks/ofis3d/kusurlar/1-yuvarlak-kartlarda-siyahlik.jpg)).
2. **Walnut study:** the same kind of fault on the left and right columns, like a broken television channel ([picture](looks/ofis3d/kusurlar/2-ceviz-sutunlar.jpg)).
3. **Walnut study:** the view is far too artificial and looks blurred.
4. The first, the round office, "can be". Read as: go on with the round one. Not an acceptance of it.
5. The faults could have been checked by Fable 5.2, or the round office by GPT-6.3 Astra. That check is for tomorrow.

Tomorrow, in this order:
1. **See the black bars first, in his own window.** They do not appear in the hidden browser: `looks/ofis3d/src/flicker.mjs`, three runs of 24 moving frames at 3440×1342 from six standing places, 0 black runs. The hidden browser draws through Vulkan (`--use-angle=vulkan`), his window (`ac.sh`) does not: try the hidden one the way his window draws.
   A lead, not proven: his picture has a line of white dots exactly on the horizon, and the bars stand on the same line. One bad point there would spread into blocks in the small blurred copy of the picture that the cards look through (`back` in `main.js`). Places to look: `city()` in `glsl.js` (`smoothstep` with its two edges in falling order has no defined answer) and `pow(1.-max(dot(V,n),0.),5.)` in `room.js` (below zero when the look is square to the glass).
2. The columns of the walnut study, only if he wants that office kept: two surfaces in the same place is the first thing to rule out. Not looked into.
3. Mend, then watch it MOVING in his window, turning and walking. Stills missed this fault.
4. The check by another maker: GPT-6.3 Astra or Fable 5.2 on the round office, from moving frames and with the brief only.
5. Then show him, and after his choice the workings (list above).

## 22 December, 16:25: the round office is his real screen (session 012dd700, Opus 5.6); this leads now
He said: complete it. The round office was taken because he leaned to it the night before; the walnut study stands untouched, and he may still change his mind.
- **Where:** page `tools/scripts/open-jobs/page/office/`, file route `office.mjs`, the room's large files `~/.local/share/dxb/ofis/web/{data,lib,tex}` (outside git, made by `looks/ofis3d/src`). Record `work/open-jobs.json` (31 jobs, loaded by `load.mjs`), command `node tools/scripts/open-jobs/jobs.mjs help`. A job's line on its card is `brief`, at most 90 characters.
- **Installed on his machine:** the service `dxb-open-jobs` on 8197, the icon "DxB Ofisim" on his Desktop, its opening at sign-in (`~/.config/autostart/dxb-ofisim.desktop`), the VS Code extension 'DxB Ofisim' with its button. After a change of the server: `install.sh`; of the extension: its own `install.sh`, then Reload Window.
- **Works, shown by a command:** finish, bring back, pick for today, a new job by voice or hand, his Desktop's things opened, thrown away and brought back, a session's writing seen at once, moved cards remembered, VS Code opened when closed. `looks/ofis3d/src/office-hand.mjs` (real mouse, trial record), `vscode-trial.mjs` (real VS Code on an invisible screen, Claude Code played by a stand-in), `tour.mjs` with `URL=http://127.0.0.1:8197` (his own office in motion), 165 tests.
- **The black bars:** cause and mending in [NOTLAR.md](looks/ofis3d/NOTLAR.md); 216 moving frames of the live office, 0 black.
- **Audit** (GPT-6.2 Sol, [report](../20261222-ofis/audits/auditor.md); the folder is new because the old one held the list page's audit) and a second design eye (Fable 5.2). Mended: a card that left took an unrelated card with it for a moment; a second click added a job twice; another file of the same name thrown away in place of the seen one; two VS Code windows; more than three jobs in a day; long dictation not shown; a silent start; his name cut by a window bar in the sky; small files on the desk; half words beside the called card; the counter; broken lines on the rims.
- **Not taken, with the reason:** cards fade at the glass on purpose, the view is for looking. A closed talk is not reopened: a new talk begins that first reads the old one's last answer, as the contract has it. Any program of his own account that reads the page's key can write as he does. Today's side cards still hang before the columns.
- ⚠ **UNVERIFIED, his own eye or screen:** the look in his own window, whether VS Code comes to the front by itself under GNOME, the opening at sign-in, a day's use of the graphics card.

## 22 December, evening: he has the office open; the next session changes it with him (session 012dd700); this leads now
He opened it on his own screen, thanked for it, and said the next session goes on with corrections: small additions, removals, or a change of style. He names them himself; nothing is started before that. His thanks are not an acceptance of the look.
- **Seen in his own window** (one still, 16:26, the middle of the room): no black bars, his name whole. Not yet seen there: the turning, "Bu işi konuşalım", the opening at sign-in.
- **What stands where:** colours, icons and glass of a kind of job `glass.js` (`KIND`) · what is written on a card and how large `ink.js` · where cards hang `places.js` (`STATIONS`, `SPREAD`, `FRONT`) · the bar and the messages `bar.js`, `style.css` · every sentence `page/strings.mjs` · words in the sky `sky.js` · walking and where he looks `him.js` · furniture and light `room.js`, and Blender in `looks/ofis3d/src/room.py` (a changed shape is baked and packed again).
- **To try a change:** the page is read from the disk at each opening, so a reload shows it; only `*.mjs` of the server needs `install.sh`. Then `looks/ofis3d/src/office-photos.mjs <folder>` photographs his real office and writes nothing, `office-hand.mjs 1720x671` uses it with a mouse on a trial record, `tour.mjs` with `URL` looks for black while it moves. Draw as his window does (`--use-angle=gl-egl`): Vulkan hid the black bars.
- **A change of style is drawn first** and he chooses (`dxb-surface`); a small addition or removal is simply made and shown. A code file stays under 20 KB (the commit gate).
- Left from the second eye, small: wavy lines on the desk's ribbed front, the flat lamp, dark flat cushions, today's side cards before the columns.
- `kare/` holds photographs with the names on his Desktop: never committed, the repository is public.

## 23 December, night: lifted in the same style
Arrival with the lamps coming on, open glass before him, cards no longer before columns, files in brass rails on the desk, new cloth and stone, a living city. "Left from the second eye" above is done. Where cards hang has three places that follow each other ([NOTLAR.md](looks/ofis3d/NOTLAR.md), 23 December). Six pairs before and after: `~/.local/share/dxb/ofis-iyi/once-sonra/`; yesterday's page: `~/.local/share/dxb/ofis-iyi/onceki/`. ⚠ UNVERIFIED, his own eye: the look in his own window. Two proposals wait for his word: the real hour outside; a thread of light from a job being worked on to his desk.
