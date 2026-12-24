# The holding's own fast hand — report

2026-12-24. Board row B35. His order: ledger `own-fast-hand-built-to-have-at-hand-2026-12-24` (the build and its trial; daily use on his real accounts is not covered). Lead: Fable 5.2 (sessions `a8c8412b`, `91c872bd`, `e9cf3e9a`).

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

## Open, worst first

1. **The freeze's cause is unknown.** The guard bounds it: up to about 26 repeated letters can still reach the focused window before the run is ended. A caller that sees an exit status above 128, or `frozen` as the last outcome, looks at the screen before it goes on and reports the `.stacks` file.
2. **The scene guard refuses often among his windows.** In the last delete run 7 lines were refused because "the front window changed" while the pictures show the same window in front (earlier runs: 0 to 2). Safe, but each refusal costs 4 to 5 s. Cause not looked for yet; the next step is to log which window the signal named.
3. **Saving a file needs the way spelled out.** The request as written failed on the real desktop. On the hidden desktop with 71 folders this wording saved 3 of 3 (35 to 68 s, the master's measurement, `trial/hidden-after-fixes.md`): "Kaydetme penceresinde ad kutusuna yalnız not.txt yaz; sonra Ctrl+L'ye bas, /home/dxb/dxb-bench yaz, Enter'a bas; klasör açılınca Kaydet'e tıkla."
4. **A program it opens comes back with its last session.** Chrome reopened his tabs and the text editor his unsaved note, and their picture went to the model on his ChatGPT account. For daily use the tool needs a rule about what may be open, or a desktop of its own.
5. **Files' icon view:** a click on a file's drawing is not asked under `--approve unnamed` (the name stands 60 pixels lower); the deletion itself is asked every time. Using the accessible name needs a new design (the elements report no position).
6. A run ended in the middle of a pasted text loses what was on the clipboard before; a run whose guard is killed says "stopped by the caller" in its log.
7. `sil-beni.txt` at 11 to 12 pixels in one font is still misread (4 of 240 in the master's measurement). Without Turkish and German reading data a Turkish or German button is read with the English data only.
8. **Weight.** The piece ran as ordinary because it touches only a test folder and a test page. The two commits after the audit were not audited (one audit round). Before daily use on real accounts it is critical: three auditors read it, those two commits first.
9. The speed against our own `operator` hand was not measured side by side in this job.

## What happened that was not planned

- Starting Chrome for the test page restored his last Chrome session (two windows); starting the text editor restored his note "Bazı notlar.txt" with its unsaved draft. Nothing was typed into either; the draft file is byte for byte what it was (`cmp` before and after). Both are left open on workspace 4, so that nothing of his is closed by us.
- The rehearsal's helper took a port that belongs to his video library, so that page stood in the hidden browser and one picture of it went to the model.
- The master's first note runs on the hidden desktop wrote `not.txt` into the real `~/dxb-bench` (the hidden desktop shares the file system; its README now says so and gives the walled command). The file is removed.

## Waiting on him

- His eye on this result.
- Yes or no to downloading the reading data for Turkish and German (recommendation: yes; his desktop is English, but Turkish pages and programs are read with the English data until then).
- Whether the tool goes on to daily use; that opens items 1, 2, 4 and 8 as work.
