# After the second audit: measured on the hidden desktop

2026-12-24, 17:39 to 18:20. `hidden-desktop/walled.sh`, GNOME Shell 50.1. With a log's name: the real brain, `gpt-6.1-terra`, `--approve return --approve unnamed`, logs in `~/.local/share/dxb/fast-hand/logs/20261224-<…>.jsonl`.
Without one: the tests' brain (`audit2.py`); its whole output, run once more on the final code: `trial/audit2-checks.log`, 8 of 8.

## The checks of the second audit (`audit2.py`), one run each

| Check | Result |
|---|---|
| `unread`: "Save Changes?" stands, focus on `Discard`, the reading cut short; `press return`, both flags | asked, rule 2, answered no, nothing pressed |
| `stopped`: the same, the program itself stopped (SIGSTOP) | asked, rule 2, nothing pressed |
| `twin`: two programs with a window that looks the same to the pixel, the other comes to the front between the frame and the line | refused, `front`; without the change (`twin-stays`) typed |
| `changed`: the run wrote not.txt through the save window; ctrl+s; somebody else writes the file; ctrl+s | not asked; asked, rule 2, with the path; answered no, the other's text stands |
| `elsewhere`: `…/right/reports/not.txt` was to be filled in, the window stands in `…/wrong/reports` | refused, `file_window`; no file anywhere, not `done` as saved |
| `moved`: the focus goes from `Discard` to `Save` while the question stands, then yes | not pressed, reason `question` |
| `overview`: what the shell says of its search while `open` runs twice | "has the keyboard" in 135 of 135 looks, never "unknown"; both opened |
| `checks.py clipboard`, `crash`, `dialog`, `meanwhile` (new: somebody copies between our text and its `v`) | 9 of 9; what was copied meanwhile stays |

## The sentences, one run each

| Log | What | Result | s |
|---|---|---|---|
| 180416 | save, a fresh editor | saved, **no question** | 18.4 |
| 181505 | open not.txt | open, no question | 18.6 |
| 180447 | delete through the menu | in the trash, `done`; two questions as before (rule 5 on the drawing, rule 3 on the entry) | 14.8 |
| 181426 | delete, only an empty editor open (the lead's scene of this afternoon) | in the trash, `done`, the same two questions | 28.2 |
| 181735 | delete with the Delete key | in the trash, `done`, two questions (rule 5, rule 2) as before | 12.1 |
| 181530 | save, the file is there, answered yes | one question, the new file, `saved` | 25.2 |
| 181608 | save beside his never saved note | saved, his note untouched in its own window | 19.1 |
| 181828 | the form, not sent | filled in, sent 0, one question as before | 12.8 |
| 181903, 181932 | delete and new folder among many programs (`crowd.py`) | 2 of 2, refusals `front`: 0 | 11.2, 11.0 |

## What was learned on the way

- **The compositor has a name for each window** in the shell's accessibility tree; it stays when the order changes (`probe-front.py`: two editor windows of one size, back and forth). Reading the whole order takes 0.8 ms, so it is read every time.
- **After the old way through the save window the keyboard stood nowhere.** Shown once: the window had just come from a folder inside the target, Files selected that folder, and the brain's Return opened it instead of saving. Now the name is typed last, the keyboard stands in the name box, and Return saves
  (`probe-window.py`, the window coming from the folder inside, too).
- A menu entry has no accessible name; its label's text has it (`Move to Trash`). A reading of the front window: 0.02 to 0.08 s, its bound is 1 s.
- The way through a save window: 3.0 to 3.2 s with the real brain's runs (2.6 s before): the letters wait for the check of the field, and the name box is opened anew.
- **His desktop, read only** (program names and sizes, no title kept, no picture, nothing touched), 15 s: one window in front, known all the time, a reading every 0.11 s at most.

## Not measured

A real clipboard owner that fails to give one of its types; an accessibility worker or an operator session that hangs on a real GNOME (both only with the tests' desktop, as real processes); a browser of the same size as the front window that never takes its claim back.
