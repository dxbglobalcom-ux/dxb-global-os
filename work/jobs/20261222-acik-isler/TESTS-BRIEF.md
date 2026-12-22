# Test author's brief: the tests of "İşlerim", before its code

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients in the world.

The CEO asked tonight (2026-12-22) for one screen of the jobs that were begun and left half-way, tied to the holding's files: he picks in the morning what to begin with, clicks a job and its
session opens in VS Code, only his own click finishes a job, and what was written in each talk is kept word for word in a dated file without his asking. Another maker (Opus 5.6) writes the code; you
write the tests of the parts the contract names, from the contract alone.

**The contract:** `work/jobs/20261222-acik-isler/CONTRACT.md`, read whole, twice, its last section "Changes after CONTRACT.ready" too. It is your only source for what the code will do. You do not open `tools/scripts/open-jobs/` or
`tools/vscode-open-jobs/`: the maker is writing there now.

**What you write:** `tools/tests/open-jobs/*.test.ts` (vitest, as the neighbours in `tools/tests/`), one file for each part (record, command, talks, live, talk files, Markdown, editor and decisions, server), helpers in `tools/tests/open-jobs/support/`.
Every numbered case 1 to 56 has at least one test that names its number in its title. Import a module inside the test or a `beforeAll`, so that a missing file is a red test and not a crash of the whole run. Expected values are written out by hand, never
worked out the way the code would. A behaviour the contract leaves open is not tested, but named in your report. Think hardest where a mistake would hurt him: lost entries, a finished mark he did not give, a page that could start a session for a
stranger, a secret in a file, an answer cut or attributed to him.

**Bounds**
- You touch nothing but `tools/tests/open-jobs/`. Other sessions work in this tree now: you commit, stage, stash, reset and check out nothing.
- Fakes and temporary folders only: never the real record, `~/.claude`, `~/.codex`, port 8197, VS Code, a real session, his screen or his browser. Invented words only; no real secret, and fake ones built from pieces in the code so that the secret scan of the commit stays quiet.
- The server's tests need a loopback port. If your sandbox refuses one, say so; write them all the same.
- The holding's system is built from zero: nothing of the earlier build is opened, read or drawn on. Everything is in English but the Turkish sample texts.
- Each test file stays under 20,000 bytes; no fixed waits longer than a case needs; the whole folder should run in about a minute.

**Before you finish:** run your files (`pnpm -s exec vitest run --config tools/tests/vitest.config.ts tools/tests/open-jobs`): red for the missing code and for nothing else (some of the code may stand by then: a test green already is fine). Your final message: the files, the count of tests, the cases
with their tests, what the contract left open and what you assumed, any case you hold to be wrong.
