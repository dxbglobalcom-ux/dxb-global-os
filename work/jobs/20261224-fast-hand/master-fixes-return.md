# The master's return after the fixes (2026-12-24, about 06:15), kept by the lead

The master's own report, not the lead's measurement. What the lead checked itself is in commit `e3bc12617`.

## Per finding

A1 fixed (new refusal reason `place`) · A2 fixed (the overview exemption holds only while the shell's tree says its search has the keyboard; added beyond the decision: once the brain has seen an address bar's suggestion list, that area may keep changing, so an address costs one or two refusals instead of never finishing; **open:** one `type` of about ten or more short lines trips the picture rule on its own text, 8 lines pass, 12 stop after about 9) · A3 fixed (the selected result is read again right before Return; changed → refused with `result`) · A4 fixed · A5 fixed (`Cdpe Tas!` still missed, by the five-letter rule; every word in a file name now counts, so any click on `sil-beni.txt` asks under rule 3 and no flag approves that) · A6 fixed (a stopped drag gets Escape before the pointer goes back) · A7 fixed · A8 fixed (least frame width 800 pixels) · A9 fixed, measured only (the "first type only" claim did not reproduce; the real losses were types missing from a fixed list and everything but one text type once the session closed; a small `clipboard.py` process now holds the content) · A10 fixed (`carried`) · B1 done (`test_audit_more.py`, 32 tests; left out: R51 with small letters and German misreads) · B2 fixed (no fresh picture → the run ends at once with an error) · B3 fixed · B4 fixed (a child in its own session whose parent already ended is not found) · B5 fixed · B6 fixed (`turns` is now `batches`) · B7 fixed · stop during the greeting fixed.

## Measured on the hidden desktop (`hidden-desktop/checks.py`, 25 of 25)

- Place check: 80 x 32 pixels, 4-pixel squares, 32 grey levels, 5 %. A 60 x 60 patch changes 80 % of the squares; a button shading under the pointer and focus or typing in the next row (34 pixels away) change 0 %; `Send` turning into `Save` changes 1 % and is not caught; a ten-line form batch passed.
- Typing 199 letters: no trip, 10.0 s. A dialog during typing: stopped after 38 letters, reason `front`.
- Fresh picture of a still screen: 0.06 s.
- Overview search focus: the tree can tell. Selected result: applications are told apart from a setting, a calculation and Log Out.
- Cancelled drag: going back alone dropped the file into a folder that had opened under the pointer; with Escape first it did not move.
- Clipboard after the session closed: all five types of a copied file still there.
- Closing the session releases held keys and a held mouse button: yes.
- Real brain on the hidden desktop, all exit 0: delete with two yeses 9.1 s · address 9.9 and 10.9 s · form 11.3 s · note 12.4 s · new folder 16.2 and 16.4 s · start Files and go to the folder 23.8 s.
- Real dry-run turns after the environment change: 5.1 s cold (first line 4.1 s), 4.3 s warm (first line 3.2 s).

## Still unproven before the real desktop, worst first (the master's order)

1. Behaviour among his own windows: on his desktop three windows say "active" at once, so `front` may miss a change that alters few pixels.
2. A dialog inside a page that keeps the same front window and covers under 1.5 % of the screen: not noticed during typing.
3. Rule 5 asks only when the request holds a risk word; an unreadable Send button in any other run is clicked unasked (as decided).
4. Escape on a stopped drag in other programs: it could close a page's own dialog.
5. The overview search with his extensions and dock.
6. The clipboard keeper with very large contents: each type gets 1 s to be read.
7. Speed with his real load.

Seen, not fixed (no finding covers them): if the desktop cannot be opened the program likely exits 1 instead of 3 (from reading the code); a caller that closes the output pipe early gets a traceback.

Left behind by an earlier hand: `/tmp/fhsplit`.
