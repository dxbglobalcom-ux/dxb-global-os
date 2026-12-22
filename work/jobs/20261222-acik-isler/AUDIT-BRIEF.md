# Blind audit: the CEO's screen of open jobs ("İşlerim")

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients in the world.

You read; you change nothing. The system is built from zero: nothing of an earlier build is opened, read, compared with or drawn on. Work in the background only, never the owner's screen, his Chrome, his VS Code or port 8197. No real session is started.

## What he asked (2026-12-22, dictated, in English)
He has a great deal going on with many sessions and forgets. He wants a really beautiful, elegant screen in the maker's own style, truly easy to understand, tied to the holding's own files: everything that was begun and left half-way,
that was talked about, that must still be done or talked about; not the planning board. In the morning he looks and chooses himself what to begin with, then the second, the third. He clicks a job and its session opens in VS Code. A job has no tick
until it is finished. And when he is tired and stops, what the sessions wrote last must be kept by itself as an MD file with date and time, word for word, no summary, to be read on that screen; he no longer wants to ask each session for it.
He is a CEO, not an engineer; he reads Turkish and dictates.

## What to audit
The commit range is given with this brief. The contract with its numbered cases: `work/jobs/20261222-acik-isler/CONTRACT.md` (its last section holds later changes). The raw output of the tests: `work/jobs/20261222-acik-isler/blind/`.
Pictures of the screen: `work/jobs/20261222-acik-isler/shots/`. Closed on purpose: one record file in git, only his click finishes a job, a local server on 127.0.0.1, a VS Code extension of ours that takes requests from a private folder,
the talk files outside the repository, Turkish only for now, no new package.

First question: **does this do what he asked?** Then, in this order:
1. The tests against the contract's list of cases: what is missing, what could never go red.
2. The door: can a web page he visits, or a text inside a talk or an entry, start a session, read his talks, or run anything? Host, Origin, the key, the request folder, the arguments of the launch, the picture path, the Markdown reader, the page's own code.
3. Losses and lies: two writers, a killed writer, a broken record, a session file cut or replaced, a talk growing while it is read, an answer cut or put in another's mouth, a state shown as live that is not measured, a finished mark he did not give.
4. Secrets: a password he typed or dictated must reach neither a talk file nor the screen nor a log.
5. His machine: work done by the server at rest and when large session files move (some are over 30 MB), memory, what happens after a restart, when VS Code is closed, when two VS Code windows are open.
6. The page for a tired CEO: words an engineer would use, a click that leads nowhere, an action with no answer, a cut text, the keyboard, contrast.

## The form
For each claim: Claim · Verdict (REFUTED | STANDS AFTER ATTEMPTED REFUTATION | UNVERIFIED) · Finding (`file:line`, scenario, impact) · Evidence · Correction required. Sort the findings: **A** blocks its use · **B** to be fixed now · **C** older than this work or a wish.
Say only what you have measured or read; mark the rest UNVERIFIED. No praise, no list of what you did.

## The range
`git show 79f3297f` (its parent is 6ca9fe45); the files stand in the tree as committed.
