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

## Correction, 2026-12-24

Measured again on the same eleven transcripts by a reader of the successor session (its scripts: `/tmp/skill-loop-read/`), before the method was made a skill. The result above stands; three of its figures do not say what they seemed to.

- **The gatherer belongs to old run 3 and is part of that run.** With it old run 3 is 104 actions (59 + 45) and 4 hook refusals, and its spend index is 1498.6 (949.0 + 549.6; the sum mixes a Sonnet child with a Fable run: a direction, not a price). The table's 59 and 949 are the run without its child.
- **The spend index overstates the gain.** It weights a cache read at 0.1 of an input token; Fable 5.2's list price is 0.20 against 8 per million (0.025). In dollars at list price (platform.claude.com pricing page, read 2026-12-24): old 5.78, 4.81, 4.79 (5.72 with the child) · new 3.27, 3.04, 3.20. Median 4.81 → 3.20, −34 %, without the child; 5.72 → 3.20, −44 %, with it. Priced as if no run had read a prefix a sibling run had cached: −32 % and −39 %. He was told "close to half"; the corrected range was told to him on 2026-12-24.
- **Nothing shows the judges' measure was fixed first.** `judge/CRITERIA.md` was last saved after new runs 1 and 2 had ended (the reader's reading of the file times).
- **What stands, recomputed:** the action counts 72, 68, 59 / 36, 38, 41; minutes; refusals 2, 3, 2 / 0, 0, 0; the judges' means 7.50 / 7.58 through the key; and the dearest new run is cheaper than the cheapest old run by every measure above.
- **The loop's own cost:** about $26.6 at list price for six runs, the child and two judges ($0.74); the lead's own work is not in it.

The skill made from this method (`dxb-skill-loop`, contract in `CONTRACT.md` beside this file) measures in dollars at dated list prices with children counted, and does not carry the index.

## The skill's audit and its fixes, 2026-12-24

One blind pass by GPT-6.2 Sol at high over `a72e64b2f`; its report is `SOL.md` beside this file. Eight blocking findings (A), four to fix in the pass (B), one older (C). The lead weighed each; seventeen decisions went into `CONTRACT.md` (§11 lists them with their cases), the test author (GPT-6.3 Astra, high, blind to the code) rewrote the tests from the contract, and the piece's master (Opus 5.6, high) changed the tool and the pages. The lead's own run after the fixes: 16 files, 201 tests, 201 passed. There is no second audit round.

What was closed, by finding:

- **A paired result or an A/B order changed after the packets were drawn** still got an offer. Now `pairs` records what each judge was given and `verdict` refuses when it differs (`E_JUDGED_CHANGED`); the measure is locked before the first run of the loop, not before the first new one.
- **Blindness.** A judge's path that climbed out of its folder passed; `result` printed an unseen run that `actions` refused; one judge who read both jobs could carry the unseen job into the seen job's reasons. Now paths are resolved before the check, `result` refuses like `actions`, and each job has its own two judges (four a round), so the seen judges' closing lines can go to the correcting hand.
- **Counting.** A helper started with a run's own prompt was a run of its own and also in its parent's cost; a parent's helpers were lost when the parent stood in two session copies; a finished run's helper still at work did not hold the verdict. A run is now the agent the session started, once, with its helpers gathered over every copy.
- **Replies and limits.** A reply with one key `"plain,true"` passed as two scores; `0.90 ×` and `1.05 ×` were a micro-dollar off at the boundary. Criteria are compared id by id and the limits are computed exactly.
- **A run that never opened its own side's skill** counted. It is invalid now (`unopened`).
- **The copy and the folder that will stand.** A copy that lacks a file of the old skill, or holds a symbolic link, is refused at its seal.
- **B:** the pages led a session into `E_LOCK_LATE` in its second round and did not say how to go on after `E_REPLY`; `marks` let a ruling move to a page nobody opens; "cheaper" could hide a dearer sum of the two jobs; the tests compared the tool with itself in one place. All corrected; a cap (`init --cap`) bounds a loop's spend.

Where the lead narrowed a finding, and why:

- The tool does not wall in a run or the correcting hand: the session's Agent tool has no such switch. What keeps a run harmless is the job's cut and the holding's own hooks; the pages say so.
- A result that says of itself which version made it is not checked by words: both sides get the same brief and a runner cannot know its side. The pages forbid the copy to call itself corrected.
- The two boundary lines in the templates stay (owed in every brief by `dxb-team3`), and so does the `cd` line (a fact of this machine a fresh agent lacks).
- The side-by-side for his eye stays in the loop's folder and goes to his Desktop only when he asks.

**`install` is a critical piece of its own.** The audit passed it with a ledger entry that was not his yes to the offer at hand (any entry naming the skill with a date of the day counted). It decides whether he said yes, so it is rebuilt from a contract of its own (`CONTRACT-INSTALL.md`), read blind before any test, with three auditors. Until that lands, `install` is not run on a real skill. Finding C stands as the correction above already says: the first, hand-run loop does not show that its measure was fixed first.
