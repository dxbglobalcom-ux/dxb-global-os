# Skill loop, first run: the link-review recipe (dxb-watch-links), 2026-12-23

His order (conversation of 2026-12-23, after the review of Nate Herk's "Skill Loop" video): run the video's method now on our link-review recipe. The live recipe changes only on his yes. Nothing in `.claude/skills/dxb-watch-links/` was changed by this job.

Everything is in `~/.local/share/dxb/skill-loop-20261223/` (outside Git): `old/` the live recipe as it stood (SKILL.md sha256 1044c1d1…, commit 9e609c8e6), `new/` the corrected copy, `brief-old.md` / `brief-new.md` (identical but for the recipe's path), `runs/` (each run's telling, notes, measures, action list), `judge/` (criteria, key), `scripts/` (actions.py, final.py).

## Method

The same job six times, three per recipe, three at a time: the CEO's note with two links (one YouTube video, one GitHub repository), told in the conversation. Each run was a fresh Fable 5.2 agent at high (model read from each transcript). Measures from the transcripts: minutes, tool calls, and a spend index (input + 1.25 × cache write + 0.1 × cache read + 5 × output, in thousands: a ratio between runs, not dollars). Two blind judges (Opus 5.6, the reading seat) compared pair i (old run i, new run i) by a written measure (true · whole · his language · useful); the A/B order was reversed between the judges.

## Result

| | old (runs 1, 2, 3) | new (runs 1, 2, 3) | median |
|---|---|---|---|
| minutes | 14.0, 11.7, 10.9 | 8.5, 8.4, 9.3 | 11.7 → 8.5 (−27 %) |
| actions | 72, 68, 59 | 36, 38, 41 | 68 → 38 (−44 %) |
| spend index | 1257, 916, 949 | 529, 533, 510 | 949 → 529 (−44 %) |
| commands refused by our own hooks | 2, 3, 2 | 0, 0, 0 | |

The worst new run beats the best old run on all three. Part of the time gain is luck: YouTube gave no subtitles during the old runs (local transcription, queued), and gave them during at least one new run. Actions and spend do not depend on that. One old run used a gatherer agent whose tokens are not in its figure.

Judges: both chose the same winner in every pair. New won pairs 1 and 3, old won pair 2. Mean score old 7.50, new 7.58 of 10: quality held, it did not rise. Pair 2 was lost on truth: the new run said our skill-making tool only tunes a skill's description and does not look at time or spend, and that measuring is free for us; both are wrong. Both judges' closing line, about old and new alike: the replies are too long and dense, the decision comes late, and the holding example is usually an invented minute figure instead of a real measured job of ours.

## What the corrected copy changes (each from waste seen in the old runs' action lists)

1. A table of the tools with what each takes and gives; the old runs read the scripts' source to learn it (12–15 KB each).
2. `repo.sh` (new): a GitHub repository in one call; a second form fetches named files. Old runs wrote 4–6 `gh api` calls from scratch.
3. `records.sh` (new): his rulings, the board, our tools, our trials and earlier reviews on a subject in one call (1.2 s). Old runs used 10–15 searches or a gatherer.
4. `frames.sh`: all seconds in one call, sheets of six readable frames. Old runs read 16–20 single images.
5. `watch.sh`: runs detached and is called again (the 4-minute hook refused it before), writes the video's facts and description beside the transcript, keeps a whole transcript in the machine's cache.
6. The proposal check with its absolute path (the relative one led to a refused `cd`); the exact path of `fetch.py` and `hidden.py`.
7. For a few links told in the conversation, no `context.md`, `rows/lead.jsonl`, `notes/<id>.md`: they feed hands and the workbook.
8. WhatsApp gathering, the workbook and the dispatching of hands moved, word for word, into `whatsapp.md`, `workbook.md`, `readers.md`. All 12 ruling marks of the old page stand in the new pages (compared by code); of the old page's lines only the "Other links" line and the proposal command were reworded.

## Open

- Installed on 2026-12-24 on his yes (ledger `link-review-skill-corrected-copy-installed-2026-12-24`). What was done: copy `new/SKILL.md`, `readers.md`, `whatsapp.md`, `workbook.md`, `repo.sh`, `records.sh`, `frames.sh`, `watch.sh` into `.claude/skills/dxb-watch-links/`, set the scripts executable, run `tools/scripts/governance/sync-codex-mirror.sh --check`, commit by explicit paths.
- Next round, from the judges' reasons: (a) what a tool of ours can do is read on the tool's own page before it is told (the pair-2 loss); (b) the telling itself: the decision first, shorter, and an example from a real, measured job of ours. (b) holds for the old recipe as much as the new.
- Limits of this run: one job (two links), three runs a side, judges of one model. The recipe was not tried on a batch for the workbook or on a reel.
- Not decided: whether this run is entered under board row C40 (the loop system); the row was not touched.
