# The piece's second round: the auditors' findings, and one more wish of his

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients in the world.

You take the piece over from its first master, whose window is full: you own it now, contract, code and fixes. Read, in this order: `BRIEF.md` (his request, the lead's seams, the bounds: all still hold), `CONTRACT.md` with its last section, then the code: `tools/scripts/open-jobs/`,
`tools/vscode-open-jobs/`, the tests in `tools/tests/open-jobs/` (another maker's; a test you believe wrong is named, never weakened; you may add tests of your own in files of your own). The code is good and stands at commit 79f3297f: change what is named here and no more.

## A. Findings the lead takes (the two reports themselves: `audits/`)
1. **Nothing already kept is lost.** When a session file is replaced, cut or rewound, the talk's Markdown file must not lose what it held: earlier entries stay (joined by their `uuid`), or the earlier file stays beside the new one; choose the simpler that is sure.
2. **Spoken secrets, wider:** digits only (4 to 12) within three words of the word for a password or pin; and any value given to it directly (`parolam: zorblat`, `şifre "zorblat"`, `şifresi = zorblat`). A value learned later is hidden on an open page and in the kept files too, also in those whose session file is gone.
   Ordinary talk about passwords (`şifre ekranı`, `parola istemeyen`) stays readable.
3. **A row with `isMeta` is never an entry**, the engineer's too.
4. **A broken record opens nothing:** `open {job}` is refused while the record is broken. What the server ties by itself is written in the log as the session's id, not as the ceo's act.
5. **Connection lost:** nothing goes on moving or saying "çalışıyor"; the page says since when it has not been able to look.
6. **Words:** "4 iş bitti, bakmanız için hazır" is confused with his own "Bitti": say that they are ready for him to look at. 7. `mailto:` links open from the VS Code tab too. 8. Borders of buttons and fields reach 3:1 against the ground, in both looks.
9. A writer that was killed leaves no temporary file for good: a later writer clears such leftovers beside the record. The server never stands still for a lock: at most two seconds, then `busy`. 10. The state, request and answer folders are set to 0700 at every start.
11. `keepFrom` is `2026-11-30`: Claude Code deletes session files after thirty days, and what is not kept now is gone.

## B. His wish of tonight, 01:28 (dictated; in English): "I want to see everything in one place"
He is clearing his Desktop and said: the Pharmacy Assistant page and the program DxB Video that stand on his Desktop should be on this screen too, he wants to see them when he opens it; and there should be a place to delete, "so that I delete when I want".
1. **A view of its own, "Masaüstüm"** (or a better plain word of yours): what lies on `~/Desktop` now (top level, hidden ones left out), read live: programs (`.desktop`, by their `Name` and `Comment`), pages, films, documents, folders, each with a plain kind, size where cheap, date. One click opens it the way his
   Desktop would (`gio launch` for a program, `gio open` for the rest, no shell); a second, quieter control puts it in the trash (`gio trash`) after which "Geri al" brings it back (`gio trash --restore`). Never a permanent deletion, never anything outside the top level of that folder, never a path from the page: the page names an
   item by a name that is in the server's own listing at that moment. Folder sizes are not worked out on a timer (one of his folders holds 241 GB). The Desktop can hold private things: nothing of the listing goes into the record, a log or git.
2. **Taking a job off the list.** Beside "Bitti", in the job's own sheet, a quiet "Listeden çıkar": for something he no longer wants. It leaves the record whole (what he drops is not written down), with "Geri al" while the page is open. Only his: a session's command refuses it.
Put both into the contract with their cases first, then tests, then code, then look at it with your own eyes at every width as before (invented files on a made-up Desktop; renew the pictures that changed).

## Done when
Every point above is in the code with a test that was red before it (points 5 to 8: seen in a picture or measured); the tests of `tools/tests/open-jobs/` are green; no file over 20,000 bytes (split where a responsibility ends, `server.mjs` stands at its limit); the bounds of `BRIEF.md` held: only this piece's paths, nothing committed, nothing of his screen, his Chrome or his
VS Code, no real record, no real Desktop, no real session, never port 8197.

## Report
Point by point: done, or not and why. The tests' decisive output. What you saw and corrected. What is not proven.
