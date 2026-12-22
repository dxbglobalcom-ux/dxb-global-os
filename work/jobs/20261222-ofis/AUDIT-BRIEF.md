# Blind audit: the CEO's office, the screen of his open jobs

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients in the world.

You read; you change nothing. The system is built from zero: nothing of an earlier build is opened, read, compared with or drawn on. Work in the background only, never the owner's screen, his Chrome, his VS Code or port 8197. No real session is started.

## What he asked (2026-12-22, dictated, in English)
He forgets what was begun and left half-way across many sessions. He wants one beautiful screen, truly easy to understand, tied to the holding's own files. In the morning he chooses what to begin with. He clicks a job and its session opens in VS Code. He refused a list page. He wants the dashboard INSIDE an office and himself in it: he turns all the way round, walks to the glass, picks a job by hand and it comes to him; "Bitti" takes it away and its neighbours close the gap. The things on his computer's Desktop are there too, to open and to throw away. An icon on his Desktop opens it, and it opens by itself when he signs in. Today he said: complete it. He is a CEO, not an engineer; he reads Turkish and dictates.

## What to audit
`git show 6338df99` and `git show 0b14ff8a`; the files stand in the tree as committed. The older contract of the server: `work/jobs/20261222-acik-isler/CONTRACT.md`. Its list page is refused and removed on purpose; notes, reading a talk and taking a job off the list are not on the new screen, on purpose. Tests: `tools/tests/open-jobs/`; the trials with a real mouse and with a real VS Code: `work/jobs/20261222-acik-isler/looks/ofis3d/src/office-hand.mjs`, `vscode-trial.mjs`. Closed on purpose: one record file in git, only his click finishes a job, a local server on 127.0.0.1, Turkish only for now, the room's large files outside git, his own Chrome profile for the window.

First question: **does this do what he asked?** Then:
1. The page's own state: a card that melts, is called, is moved or thrown away while a new state of the server arrives; two quick clicks; a job finished or changed by another writer while it stands before him; undo after a while; a reconnect; an empty record; many Desktop things; very long or empty texts.
2. The door: the new file route and its folder, the policy header, the opening of VS Code (`askWaking`, `openWindow`), `open.sh`, `install.sh`, the extension's button.
3. Lies: a card, a word or a light that says something that is not so.
4. His machine: memory over a day (textures, listeners, animations), work at rest, two windows, a restart, sign-in before the network or the service is up.
5. The tests: what could never go red, what is missing.

## The form
For each claim: Claim · Verdict (REFUTED | STANDS AFTER ATTEMPTED REFUTATION | UNVERIFIED) · Finding (`file:line`, scenario, impact) · Evidence · Correction required. Sort: **A** blocks its use · **B** to be fixed now · **C** older than this work or a wish. Say only what you have measured or read; mark the rest UNVERIFIED. No praise, no list of what you did.
