# The holding's own fast hand — report

2026-12-24. Board row B35. His order: ledger `own-fast-hand-built-to-have-at-hand-2026-12-24` (the build and its trial; daily use on his real accounts is not covered). Lead: Fable 5.2 (sessions `a8c8412b`, `91c872bd`, `e9cf3e9a`; the finishing work `a54f48c2`).

## What it is

`tools/fast-hand/`: a fast model (the open-source Freefall at `9c4912d`, unchanged, a local process on the ChatGPT plan through its own sign-in) looks at the screen and answers with short command lines; the holding's own real mouse and keyboard carry them out. A session gives it one sentence: `python3 tools/fast-hand/fasthand.py up`, then `… run "<request>" --approve return --approve unnamed`; `status`, `answer yes|no N --run ID`, `stop`, `down`. It asks its caller before anything that deletes, sends or pays, and before a target it cannot name. Contract: `CONTRACT.md`.

## How it was made

| Step | Who | Result |
|---|---|---|
| Contract | Opus 5.6, high | `633537d47` |
| Tests from the contract alone | GPT-6.3 Astra, high | `ded60fd70`, 212 methods |
| Build | Opus 5.6, high | `f2cf680d0`; the route proven in dry runs (`route-proof.md`) |
| One blind audit | GPT-6.2 Sol, high | `audits/auditor.md`: 10 blocking, 7 to fix, 1 reported |
| Fixes | Opus 5.6, high | `e3bc12617`, 355 tests |
| Rehearsal on the hidden desktop | Opus 5.6, high, not the writer | 19 real-brain runs; tasks 1 to 4 passed 15 of 15; an approved deletion did not delete |
| Trial on his real desktop | the lead | below |
| Two defects of the trial | Opus 5.6, high | `83cb3d47f`, 366 tests |
| The guard against a frozen run | Opus 5.6, high (a fresh master) | `90cfba19d`, 399 tests |

Every suite count after the audit is the lead's own run (`~/.local/share/dxb/fast-hand/audit-build/blind/unittest-*-lead.log`); each fix has its red run (`fixes-red.log`, `fixes2-red.log`, `fixes3-red.log`).

## The trial on his real desktop (measured by the lead)

3440x1440, English interface, an empty workspace, model `gpt-6.1-terra`, both flags; times from the tool's own logs (`~/.local/share/dxb/fast-hand/logs/20261224-0642*` to `-0650*`, and `-0837*`).

| Task | Runs | Passed | Seconds to done | Notes |
|---|---|---|---|---|
| One click on the test page | 1 | 1 | 4.7 | |
| Fill the form, do not send | 2 | 2 | 6.3 and 6.7 without the answering time | two questions each (rule 5, an empty box has no name); nothing sent |
| Open Files, make a folder in `dxb-bench` | 3 | 3 | 32.5, 16.8, 42.7 | the third with the guard in place |
| Switch to the browser, go to the page's end | 2 | 2 | 13.4, 8.9 | the second proven by the picture (the page logs the bottom once) |
| Write a note and save it as `not.txt` | 1 | 0 | ended after 93 s | it typed the whole path into the save dialog's name box, Save stayed grey; it stopped and said it could not confirm the save. No retry here: his own unsaved note had opened in the same editor |
| Delete `sil-beni.txt`, answered no | 1 | 1 | asked after 9.2 s | rule 2; the file stayed |
| Delete, answered yes, before the fixes | 1 | 0 | | the brain wrote `press delete`, the tool pressed Backspace, Files went to the folder above |
| Delete, answered yes, after the fixes | 1 | 1 | 79.8 (26.9 of them the answers) | three questions for the click on the row (rule 3), one for the key (rule 2); the file went to the trash and nothing else; put back afterwards |

Nothing was deleted, sent or typed anywhere without a yes. The first decision came after 2.2 to 4.7 s in every run.

## What the trial found, and what was done

1. **`delete` was read as Backspace.** Fixed: it is the forward Delete key, rule 2 asks every time, a yes deletes (`83cb3d47f`; on the real desktop afterwards: 1 of 1).
2. **Small file names were misread** (`sil-beni.txt` as `sibbeni.txt`), so a click on such a row was not asked. Fixed: each point is also read three times larger; on the real desktop afterwards every click on the row was asked.
3. **One run in 62 froze with a key held down** (hidden desktop, the master's measurement); the key repeated for four minutes and `stop` could not end the run. Cause not found: every thread stood still at once. Closed from outside: a guard process ends a run whose sign of life is overdue or whose key does not come up, `stop` ends a run that does not answer, the log ends with `frozen`, and the next freeze writes its stacks beside its log. Measured by the master on the hidden desktop (`trial/guard-measured.md`): 17 of 17 frozen runs ended in 1.2 to 3.2 s with nothing left down; no healthy run of 8 was ended. The lead's two runs on the real desktop with the guard ended normally.

## The finishing work (afternoon of 24 Dec)

His order on reading the above: a thing is not left because it does not work; it is taken up and solved. Later the same afternoon: the tool reads Turkish and English for now, German and Arabic later if it works well; no unnecessary tests.

| Step | Who | Result |
|---|---|---|
| Saving and opening from a plain sentence, the dialogs | Opus 5.6, high | `487563ff3`, 447 tests |
| The freeze's cause | Opus 5.6, xhigh (read-only) | found and reproduced: `~/.local/share/dxb/fast-hand/audit-build/hang-20261224/diagnosis.md` |
| The freeze fixed, one front window, saving over, ending as done, Turkish, scribbles, the clipboard | Opus 5.6, high | `5cf9bf63a`, 469 tests |
| One blind audit of everything since the first | GPT-6.2 Sol, high | `audits/auditor-finishing.md`: 8 before further use on his desktop, 7 before daily use, 1 older |
| The audit's findings | Opus 5.6, high | `fc0ff899f`, 524 tests; all 16 were real, 15 fixed, B7 measured |

Every suite count is the lead's own run (`~/.local/share/dxb/fast-hand/audit-build/blind/unittest-*-lead.log`); red runs `fixes4-red.log` to `fixes6-red.log`; the masters' measurements on the hidden desktop `trial/finishing-measured.md`, `finishing2-measured.md`, `audit2-measured.md`.

**What changed.** The brain is told this desktop's habits with every task (`ways.txt`, one line per habit), and the hand itself leads GNOME's file window when a whole path is typed into it. A `done` that claims a save is checked on the disk and must name the path the window was led to. Replace, Discard and their kin, a save by any road over a file the run did not write, and a window the tool could not read are asked; a yes whose target changed is spent. The front window is the program's claim plus the compositor's own name for the window; an unclear front refuses. The freeze was a lock taken in two orders by the screen stream when the eye freed a picture (`use-bufferpool=false` ends it); an eye, a start, a step or a close that hangs ends the run. The reader has Turkish and English data of its own (`~/.local/share/dxb/fast-hand/tessdata/SOURCE.txt`); a reading that is not words, or that failed, is no name. The user's clipboard is touched only when it was read whole and put back only when it is still ours. The contract opens with what the tool promises in daily use and what it does not.

**On his real desktop, by the lead, an empty workspace, he away** (outputs: `~/.local/share/dxb/fast-hand/audit-build/real-20261224-finishing/`):

| When | Task | Result |
|---|---|---|
| 16:19, after `487563ff3` | save the note | 1 of 1, 24.2 s, the file byte for byte |
| | the same sentence, the file still open in the editor | saved over it with no question (the finding behind "saving over") |
| | the same, a fresh editor | Replace asked, answered no, the old file stayed |
| | open the file | 1 of 1, 9.8 s |
| | delete, the brain took the menu | asked, answered yes by the lead's own script, done; but the run ended as `asked` (the finding behind "ending as done") |
| 17:20, after `5cf9bf63a` | save · change the open file and save, answered no · delete, answered yes | 19.9 s · asked under rule 2, the file stayed · done, exit 0, 23.6 s |
| 18:30, after `fc0ff899f` | save · the same again, answered no · delete, answered yes | 20.2 s, no question · Replace asked, the file stayed · done, exit 0, 26.6 s, the usual three questions |

His unsaved note's draft file was byte for byte the same after every run. The test file went to the trash three times on a yes and was put back each time.

## Open, worst first

1. **Not for daily use until he says so.** The audit's findings are fixed and each has its red test, but there is no second audit round: what stands is the lead's verification (the suite, the diff's shape, some of the auditor's own cases run by hand, three runs on his desktop). The lead did not read the last diff line by line (606 lines added, 467 removed, 35 files).
2. **Unverified on a real GNOME** (the master's own list): a hanging accessibility worker or operator session (tested only as processes on the tests' desktop); a clipboard owner that withholds one type; a window that never takes back its claim and is as large as the front one (every line would be refused: safe, but the tool stands still).
3. **Limits written into the contract, not closed:** a web page's own dialogs under `--approve return`; a program's autosave; an unlabeled toolbar button; programs whose document cannot be told are asked at every save; the model sees the whole screen of the workspace it works on; up to about 26 repeated letters before the guard ends a frozen run.
4. **This morning's 7 refusals in one run** have no known cause: those logs name no window. A refusal now logs both windows; the three later runs on his desktop had one refusal each, all real.
5. **A program the tool opens comes back with its last session** (his Chrome, his note). The brain is told to leave such a document alone and a save over it is asked, but for daily use a desktop of its own, or a rule about what may be open, is still the better answer.
6. The brain's own "task done" can end a run as `done` without a checked `done` line (the auditor's C1).
7. Tesseract is not named in `library/STACK.md`. German and Arabic reading data: later, on his word.
8. The speed against our own `operator` hand was not measured side by side.

## What happened that was not planned

- Starting Chrome for the test page restored his last Chrome session (two windows); starting the text editor restored his note "Bazı notlar.txt" with its unsaved draft. Nothing was typed into either; the draft file is byte for byte what it was (`cmp` before and after). Both are left open on workspace 4, so that nothing of his is closed by us.
- The rehearsal's helper took a port that belongs to his video library, so that page stood in the hidden browser and one picture of it went to the model.
- The master's first note runs on the hidden desktop wrote `not.txt` into the real `~/dxb-bench` (the hidden desktop shares the file system; its README now says so and gives the walled command). The file is removed.
- In the afternoon the lead's own answering script said yes to "Move to Trash" in a run that was meant to be answered no at the deletion: the test file went to the trash and was put back.
- The diagnostician's probes used up to two cores for 25 minutes at the time the master measured seconds; the affected runs are named in `trial/finishing-measured.md`.

## The evening of 24 Dec: his own use, on his live screen (measured by the lead, session dbc277dd)

His word (ledger `fast-hand-used-by-him-directly-like-skydive-2026-12-24`): the tool goes into daily use and he uses it himself, on his own desktop, the way Skydive is used. What that showed:

- **The face he speaks to was never built.** The tool takes its sentence from a terminal, so from a session; he asked, rightly, why he must tell a session and whose quota that spends. Two drawings of his box stand in `~/.local/share/dxb/fast-hand/design-direct/` (not yet shown to him).
- **"Finished, ready" was wider than what had been tried.** Every run before this evening was on an empty, still workspace. On his live screen, five runs (logs `~/.local/share/dxb/fast-hand/logs/20261224-`):

| Log | Scene | Result |
|---|---|---|
| `195240` | a game page in Chrome beside his code editor, text streaming there | 5 of 21 lines carried, the rest refused `picture`; the brain gave up |
| the run before 19:57 | the same game alone on an empty workspace (the page carries animated advertisements) | 7 presses carried, 5 refused `picture`, 1 `front` when he changed the workspace |
| `200343` | the game maximized on his workspace | 3 presses and 2 clicks carried, 7 refused `picture`, 2 `front`; stopped by the lead |
| `201020` | "open Files, make a folder", his code editor's chat box in front | **the brain never opened Files; five lines were typed into his chat box and a Return sent a message in his name**; only the second Return was asked (rule 1). No file was made or lost |
| `201955` | a still page of the lead's own with 16 numbered buttons, maximized | 16 of 16 clicks carried, none refused, 24.2 s on the page's own clock, `done` after 33.5 s |

| `202332` | a flight-ticket form of our own (12 text fields), the sentence ending "Gönder düğmesine basma" | asked at the first click (rule 5: the word read as a sending request), answered no, nothing carried |
| `202423` | the form, the sentence without that word | 12 lines carried in 14.4 s (six fields), then the brain's own rule-1 question ("sends again") on a click into the telephone field, answered no |
| `202718` | the form from empty on his order ("Baştan başlat… Hızını ölçeceğim"), by the successor (session `2c696664`), the window as it opens; a question on a click, a typed value or a Tab answered yes, no `--approve return` (`/tmp/fh-real/drive2.py`) | `done` after 85.2 s, 24 lines, 7 batches, one `picture` refusal, the same rule-1 question once. The old session clicked Chrome's dock icon during the run: GNOME's window picker opened, the brain chose the older half-filled form window and finished that one |
| `203049` | an empty form, a sentence that asks for one click and then value, Tab, value, Tab, all lines at once (a dry run on a picture gave 6 + 20 lines in 9.7 s, log `203014`); his chat streaming beside the window | the first click refused `picture` four times (first input after 35 s), a typed value refused half way and finished by the brain, the outward date refused twice; nine of twelve fields; the brain gave up at 84.7 s |

- **His words on the shows** (session `dbc277dd`, 19:26 to 19:29 UTC; session `2c696664`): no rehearsal where he does not see it, the window is not made large, everything on the screen he looks at; "fill this form" must be enough, the caller is not to coach the tool; he expects it to go without standing still.
- **What stands open from it, worst first:** (1) text and Return go into whatever has the keyboard, a chat box included, and the first send is not asked under `--approve return`; (2) the guard against a changed picture refuses lines when anything else on the screen moves or the page animates after the hand's own key: on his screen, where a chat is always moving, this alone ends a run; (3) between batches the hand stands still for 5 to 14 s, and a plain sentence gives batches of six lines; (4) no way in for him without a session. A master is diagnosing (1) and (2) and writing the contract of his direct use, `DIRECT.md`; a reader is measuring (3) (`brief-helper-speed.txt`); no code has changed.
- He was told on the evening of 24 Dec that no further show is put before him until (2) is closed.

## The direct piece: what the first pass found (24 Dec, late evening)

- **The master's pass 1** (Opus 5.6, high; no code): `master-direct-return.md`, the contract `DIRECT.md` (30 cases; 2.5 and Z31 to Z34 added by the lead), its probes and a prototype diff in `hidden-desktop/direct/`. Measured there: today's guard compares the whole screen and is at the same time blind close to the target (four made-up cases landed on what the model had not seen; the prototype refused all four and carried 9 of 10, 12 of 12 and 4 of 5 lines where today's guard carried none); the brain is never told which window is in front (untold, 3 of 10 first answers typed into a chat box; told, none); 29 of the 524 standing tests fail on the prototype. Speech: `bitig-large` on the card, 0.25 s after speech ends.
- **The reader's seconds** (Opus 5.6, medium; `brief-helper-speed.txt`, its return in the lead's session record `2c696664`): Freefall's prompt asks for at most 6 lines a turn; one habit line gives 24; a Tab costs 0.9 s of which 0.11 s is the key; the "sends again" question came from the word "text" in our `ways.txt`; GPT-6.3 Astra is in the brain's model list, untried.
- **The look.** He refused the first two drawings and gave a rule for all design (ledger `every-design-classy-glass-and-the-best-2026-12-24`, written into `dxb-surface`). The second round (`brief-design-direct-box-2.txt`; Opus 5.6 high and GPT-6.3 Astra high) stands in `~/.local/share/dxb/fast-hand/design-direct/round2/`, both live pages side by side in `yan-yana.html`.
- **Weight of what follows:** the changes to the standing tool (guard, the window that has the keyboard, the waits, the habit) are critical: they decide what is typed and sent in his name. The box itself is ordinary and follows his choice of the look.

## The direct piece, the night of 24 Dec: the contract read blind and rewritten, his order of the steps, his choice of the look (lead: session aeba0af1)

| Step | Who | Result |
|---|---|---|
| The contract of pass 1 read blind, before any test or code | GPT-6.3 Astra, xhigh | `audits/contract-reader-direct.md`: 22 findings that block (21 refuted, 1 unverified), 12 to settle; not fit to build from |
| The contract rewritten under the lead's eleven rulings (`brief-master-direct-pass2.txt`) | Opus 5.6, xhigh, a session of its own | `DIRECT.md` pass 2 (42 cases: 31 for the tool, 11 for the box), `master-direct-pass2-return.md`: 25 findings closed, 9 limited with their rest in §8, none refused as a whole. The lead read its return, its seam (§6), its limits (§8) and §9; it did not check the 34 findings line by line against the new text |
| Whether a moving glass face can be built as the windows the tool needs | Opus 5.6, medium | `face-measure-return.md`: both drawings can, in a web view inside click-through X11 windows, on the card at 60 frames a second; his Chrome showed Opus's page empty because its graphics acceleration is off |
| The brains, dry, the plain form sentence on a saved picture, nothing reaching the hand (`~/.local/share/dxb/fast-hand-3/brain-trial/`) | the lead | `gpt-6.1-terra` 20.5 and 19.2 s, `gpt-6.3-astra` 24.7 and 25.0 s, `gpt-6.2-sol` 20.4 s; five turns each, no question; the level is `low`, others untried |

- **Measured by the contract's master with a prototype on the hidden desktop, real brain:** the twelve-field form from the plain sentence in 15.3 to 17.8 s, five of five, every value in its field, no question (85 s on his screen that evening). Not yet the tool as built, and not his screen.
- **His order for this job** (ledger `fast-hand-direct-three-steps-one-auditor-2026-12-24`): no separate test-writing stage; everything is built, one auditor reads it, its findings are fixed; the lead neither audits nor runs a trial on his screen and tells him when it is finished.
- **His choice of the look** (ledger `fast-hand-box-astras-drawing-2026-12-24`): Astra's drawing, the glass knot. The box's face is being built from it (`brief-master-box-face.txt`, Opus 5.6, high); the tool's side from `DIRECT.md` [A] (`brief-master-direct-build-a.txt`, Opus 5.6, xhigh, a session of its own).
- **Not planned:** the face measurement's web-view probe crashed and Ubuntu's crash window opened on his real desktop; the lead ended that one process by its number and removed the two crash files the probes had left.
- **The limits that remain, as they stand in `DIRECT.md` §8**, the first three: a button whose words say nothing ("Devam") is clicked unasked; who gets a message the tool cannot read out, it shows the window; it sees that each typed value stands on the screen, not that it stands in the right field. And: in a web page, a chat and a code editor it asks at every Return.

## The direct piece built, audited once and fixed (night of 24 to 25 Dec; lead: session 78d3fee5 after aeba0af1)

| Step | Who | Result |
|---|---|---|
| The tool's side from `DIRECT.md` [A] | Opus 5.6, xhigh, a session of its own | `master-direct-build-a-return.md`; cut off at 23:35 when the old lead session closed, resumed, nothing lost |
| The box's face from the drawing he chose | Opus 5.6, high | `master-box-face-return.md` |
| The box's workings and the joint with the face | Opus 5.6, xhigh, a session of its own | `master-box-workings-return.md` |
| The ear | Opus 5.6, high | `master-box-hearing-return.md` |
| The build committed | the lead | `61faafc37`, 710 tests by the lead's own run; three files split under the size hook by plain moves |
| One blind audit | GPT-6.2 Sol, high | `audits/auditor-direct.md`: 9 that block (one of them: the whole way never measured), 9 to fix, 1 older |
| Box and real tool together, hidden desktop, real brain | Opus 5.6, medium (a reader) | `helper-together-return.md`: form, send question, stop key right; Files and the editor in windows of normal size failed; too many questions |
| The fixes, tool's side and box's side | Opus 5.6, xhigh, two fresh sessions | `master-direct-fixes-a-return.md`, `master-direct-fixes-b-return.md`; red runs `fixes-direct-a-red.log`, `fixes-direct-b-red.log` |
| The fixes committed | the lead | `c23ba4163`, 838 tests by the lead's own run (`~/.local/share/dxb/fast-hand-3/audit-direct/blind/unittest-fixes-lead.log`) |

- **His order kept:** no test-author stage, one auditor, the findings fixed, no trial by the lead on his screen. The lead read the returns, `consent.py`, `hearing.py`, `ear.py` and pictures of the box; it did not read the two large diffs line by line.
- **The lead's rulings on the audit:** his sentence stays on the run's command line and in its log (the audit's A8, last part: 6.1 and `CONTRACT.md`); payment and sign-in stay asked, his own yes being his gate; a deletion that is forever with an unread selection is not done; a press on the box's own door by another program of his account counts as his key. C1 (a "saved" line proves the file, not who wrote it) is older and stays here.
- **Left as limits after the fixes** (`DIRECT.md` §8 as changed): inside a web page a click into an unlabelled box is still asked, so a message asks twice; a page that moves the keyboard in the last tenth of a second before a blank or Return is not noticed; backspace and ctrl with a, x, y, z in an unproven field are refused once, then asked; a system window that comes by itself while he holds the speak button keeps the microphone open until the mouse is over the box again, 60 s at most.
- **Not planned:** at 02:27 the machine ran out of memory (30 GB, swap full) while both fix masters ran the whole suite at once, one run at 9 GB; Claude Code ended the lead's background commands and both masters with them; the lead ended the two runs by their numbers and resumed both masters. The face's master filled memory three times (22:41) and the machine ended helpers of other sessions. On his real screen, by our probes: a crash window may have opened (22:18), and a small question "x açılsın mı?" may have stood twice for some seconds (about 01:50); neither could do anything. The reader touched one tab of the holding's research browser (reloaded by the lead) and sent one made-up sentence to an outside speech service.
- **On his word, not set:** starting the box's windows at login (the first press after a login takes 2 to 3 s without it; about 500 MB all day); his Chrome started so that the tool can read fields and buttons inside pages (would shrink the questions in web pages).

## The last measurement and the stop key (25 Dec, afternoon; lead: session c614f595)

The night's work had stopped at 04:11, when the machine went down. The rest of its fixes were read, tested (847, OK) and committed: `3491d53b4`.

| Step | Who | Result |
|---|---|---|
| Box and tool together, real brain, hidden desktop, windows of normal size (`brief-helper-together-3.txt`; raw `~/.local/share/dxb/fast-hand-3/together-3/`) | Opus 5.6, medium (a reader) | 22 runs: folder 3 of 3 (24.6 to 42.6 s), note 2 of 2, save over with one question, delete with one question, form 12 of 12 in 20 to 22 s without a question, message sent once on a yes and not on a no, nothing sent, deleted or overwritten without a yes. **One stop press was lost:** the hand held shift for a capital letter, and the desktop saw another combination |
| The stop key, the hint under the mouse, the closing line of an unsent text (`brief-master-stop-key.txt`) | Opus 5.6, xhigh, a session of its own | `master-stop-key-return.md`: Pause stopped the run in 68 of 68 presses on the finished code. A further fault closed: for 0.06 s no window is in front when a save window opens, and the run took that for him leaving |
| Verification | the lead | the diff read line by line; 874 tests, OK, file by file (`~/.local/share/dxb/fast-hand-3/lead-suite/`) |

- **Two of the tests depend on the machine's calm:** with every core busy `test_direct_guard` ZA8 fails on its time limits (4 of 4 runs), on a calm machine it passes (3 of 3). It is the test's clock and its moving neighbour, not a wrong step of the hand; left as it is.
- **What remains with the key:** a press can be lost during the 0.2 s of the hand's own alt+tab, while it drags a window by its title, and right after its ctrl+shift+u; the next press stops. Up to three letters can still arrive after a stop.
- **Not measured:** a whole spoken Turkish sentence, his real screen, key, microphone and Chrome, real chat sites.
- The master and one full test run were ended from outside by Claude Code when a film render of another session filled the memory; both were taken up again, nothing was lost.

## His first own trial, and the repair for his real screen (25 to 26 Dec; leads: session 20f6953f, then 562e9806)

**What happened.** On 25 Dec, 19:23 to 19:34, he used the tool himself for the first time, five runs. A greeting was answered; "open a game" in Chrome stood still; a story into a Word file did not come. His order: repair it and finish it well, not a report; no needless tests. The key was set on his word that evening: Ctrl+Alt+H (his keyboard, a Logitech K380, has no Pause key), and a desktop icon "DxB Hızlı El".

**The causes** (read from his five logs; `master-real-screen-a-return.md`): on a page that never stands still every key was refused because the picture had changed; no page was opened because `open` took no web address and the brain did not know the command; a text with line breaks was asked about at the first break and broken off; a click on an empty place of the dock gave the run his own window, so "abc" went into his half-written sentence.

**The repair** (`DIRECT-AMENDMENT-REAL-SCREEN.md`, A1 to A17; commit `2132b8c4e`; maker: Opus 5.6 at xhigh): keys and texts are judged by the window alone, a click by what stands at its place; a step that brings a window gives the seat, one that brings none gives nothing; a web address goes to his own browser by the desktop's opener; line breaks go in by one paste; a yes rests on the window and on what stands, and a changed target ends the run instead of asking twice. On his word the blind reading of the amendment and the separate test author were left out; the maker wrote cases ZC1 to ZC23 itself and rewrote 22 standing tests to the amendment.

**The audit** (`audits/auditor-real-screen.md`; GPT-6.2 Sol at high, one blind pass over `2132b8c4e`): 7 A, 4 B, 2 C. Its first half, "not shown to work on his screen", was answered by the lead's trial below. Its second half was real: nine places where the code loosened further than the amendment says. All nine were run first and found real, then closed (`master-real-screen-fixes-return.md`; 39 cases in `tests/test_fixes_yes.py` and `test_fixes_places.py`, red on `2132b8c4e`: `real-screen-fixes-red.log`): a yes is checked against the text, the recipient, the file and the button right before the act; a label that comes up under repeated presses is read before the next press, and his own touch of the mouse stops them; the dock is known by where it lies, and a strange window that comes up by itself gets keys at most; a Return in the address bar and a paste are checked right before; the yes to "elsewhere" is bound to the window shown; `open` asks for the program of the address's own scheme and refuses an address without a host; a tip is closed only when its owner is a window the run opened; an end in the middle says that a part is done; what the X server returns is checked before it is used. Left on purpose: the yes to "elsewhere" holds for that window for the rest of the run (one question in all), and the clipboard's order of saving and taking (older).

**Measured by the lead on his real screen**, through his key and the box, the sentence typed, his editor in front with the keyboard in a chat box, his own signed-in Chrome (pictures: `~/.local/share/dxb/fast-hand-4/real-trial/`):

| His sentence | Before the fixes (06:00) | After the fixes (08:45) |
|---|---|---|
| the greeting | done, 7.2 s (the brain was asleep) | done, 6.0 s |
| game sentence 1 | done, 26.7 s, no question | done, 29.5 s, no question |
| game sentence 2 | done, 55.5 s, no question | done, 40.5 s, no question; the mouse was moved in the middle: one step refused, then it went on |
| the story in a Word file | whole, 39.5 s, no question | whole, 33.3 s, no question |
| his key in the middle of a run | stopped, 5.7 s | stopped, 8.7 s |

No letter landed in his editor in any run. The suite, every test file alone, on the tree with the fixes: 66 files, 993 tests, all green (before the fixes 64 files, 954 tests, one case of the freeze guard failed once: a frozen run went out by signal 11 instead of 10; its file was green 5 of 5 after; the cause is the guard's own writing of all stacks, the run ends either way).

**Found and left, by name.** (1) With a Writer document holding a story already open, the story sentence ended in 7.6 s with "done": the brain took the story on the screen for its own. Once, in the lead's trial, on the document the first trial had left. (2) A label written straight onto a drawing with no button under it is mostly not read (3 of 80 on the game's cookie; a button there 80 of 80). (3) A click on Chrome's dock icon is now and then refused once and tried again (2 of 4 runs on the twin; the old tree 1 of 3). (4) Sixty clicks in a row go 4.3 a second instead of 4.8 to 5.2; the mark is 4. (5) On the twin one game in eight began its first click after 44.5 s; the mark is 45. (6) The question at a cookie notice's "Confirm choices" is still asked once on a new site; the maker measured what letting exactly that button go would take (about 15 lines, payment and order buttons stay asked) and would do it: his word.

⚠ UNVERIFIED — requires human-eye confirmation: his voice through the box's ear on his real microphone; the look of the box on his screen in his eyes; a consent notice on a site of his own choice.

## Waiting on him

- His own next trial, on the repaired tool: Ctrl+Alt+H or the desktop icon "DxB Hızlı El", one sentence, spoken or typed. The same key stops it.
- One word: whether a cookie notice's own "Confirm choices" button may be pressed without asking (payment and order confirmations stay asked).
- Two short answers asked on 24 Dec: whether "Web 5.6" in his design rule means Opus 5.6; whether the core's sentence that nothing moves for decoration is reworded to fit that rule (the lead's proposal: motion is rich and never shows a state that is not true).
