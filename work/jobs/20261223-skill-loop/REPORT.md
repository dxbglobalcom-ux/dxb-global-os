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

## The install step: its audit by three and the fixes, 2026-12-24

`install` was rebuilt as a critical piece: contract `be3ce327b` (read blind by GPT-6.3 Astra before any test, [READING-INSTALL.md](READING-INSTALL.md)), tests `e601d7d98` (GPT-6.3 Astra at high, from the contract alone), build `a6f1de1a0` (Opus 5.6 at xhigh; a first build that ran at high was set aside and is in no commit). Three auditors then read all three commits blind, at once, in one pass, each at high: GPT-6.2 Sol ([AUDIT-INSTALL-SOL.md](AUDIT-INSTALL-SOL.md), 6 minutes), GPT-6.3 Astra ([AUDIT-INSTALL-ASTRA.md](AUDIT-INSTALL-ASTRA.md), 5 minutes), Fable 5.2 ([AUDIT-INSTALL-FABLE.md](AUDIT-INSTALL-FABLE.md), 18 minutes, reading tools only). The lead's run before the audit: 24 files, 433 tests, all passed.

**None of the three found a way to install without his yes to the offer at hand.** Sol graded 7 findings A, Astra 3, Fable none; they overlap. Astra declined the part of the brief that asked it to construct ways to do harm (question 4) and marked it unverified; Sol and Fable answered it. The lead made one list and ruled thirteen times; the contract carries them in its section K (`4142fede0`), Astra wrote the tests of the three new and fourteen changed cases blind to the code (`cef7e2f19`: 30 tests, 24 red against the audited build), and the piece's master changed the code and the pages (Opus 5.6 at xhigh, two sessions). The lead's run after the fixes: 25 files, 463 tests, all passed. There is no second audit round.

What was fixed (ruling, who found it):

- **R1** A step of the way back that failed was dropped when the live folder looked right, so `--restore` could print `RESTORED` after a failed sync or a folder it could not take away. Now it is said, and the claim stays for another `--restore` (all three; case I60).
- **R2, R3** The loop's folder was not synced when the closing had already been written, and the clearing of the claim was not synced at all (all three; no case can see it, read in the code and in the master's traces).
- **R4** `verdict.json` was read before the guard, so a verdict the system refused to read hid a standing claim behind a stack trace; a cut `loop.json` or `key.json` ended every command in a stack trace. Now the guard stands first and such a loop is `E_NO_LOOP … unreadable` for every command (all three; I19, I22, I61).
- **R5** Any error reading a process's `stat` made a living install look cut off, which would let a `--restore` run beside it. Now it is cut off only on positive evidence (Sol; I52 for the state `Z`, the rest read in the code).
- **R6** An install that had lost its claim went on switching until its next record. Now it looks before every switch (Sol, Fable; I59).
- **R7** A new file's place in a folder just made is looked at once more before the rename (Sol).
- **R8** A file named `constructor` or `toString` crashed the planner and was called `changed` when it was added (Sol, Fable; I62).
- **R9** `2026-99-99` passed as a date (Sol; I9, I10).
- **R12, R13** The clause V55 gained in the build is registered in section J; seven cases were sharpened so that they can go red (I36 (d) held at the claim until all eight stand there, I45, I46, and new states in I34, I37, I44, I56).
- **The pages.** `telling.md` step 2 is short now and names a new page, `when-install-stops.md`: for every line the command can end in, what happened and what comes next; what to do with someone's work (`other`, `missing`, `SINCE`), so that the install's commit holds the measured bytes alone; and the hand procedure for what no command ends (all three found a session left without a next step).

The two places the builder had marked `CONTRACT?` stand as built and are in the contract now (R10): an `install` takes away the empty folders it made itself, `--restore` those the claim names; under a claim `<copy>` is the last sealed copy, which is the claim's own because only `brief` seals and the guard refuses it.

What the lead dropped or narrowed, and why:

- *Bytes of the way back* (Sol 1): the way back knows a file it wrote by its bytes; a file somebody else put there with exactly the copy's bytes goes with the rest. Said in G9; those bytes are in `<copy>`.
- *A `key.json` repaired wrongly by hand under a claim; a loop pointed by hand at another checkout* (Sol 2, 12): section A, forged together. The claim's record was not given a field for the copy.
- *A folder exchanged for a link while a look walks it* (Sol 3, Fable 3): the tool is run by cooperating sessions; the window is said in G1.
- *Run records changed between C7 and the end; minutes not part of the offer's id* (Sol 4): the contract compares the loop's three files (G10), and §4.9 was decided when the contract was read.
- *Permission bits beyond the executable ones; other umasks* (Sol 5): §4.4 decides what the same file is.
- *Duplicate keys in the ledger's JSON; an empty fault variable* (Sol 10): the parsed object is what D reads; an empty variable acts on nothing.
- *The stored verdict read a second time at C7* (Astra B5): a change in between is caught at E3, before any switch.
- *The success helper takes its manifest from `key.json`* (Sol 11): the sealing is the measuring part's, audited before.

Older than this work, left as found (C): `copyOver` reopens by path after it classified (Sol); a special file with a cache name is skipped by the look (Astra); a `key.json` that is a JSON object without its fields still ends in a stack trace, and a loop's folder that may not be entered is refused with the words of a missing one (the master, after the fixes).

What no test sees and stays so: a real power cut. The master's traces show that the syncs are called and in which order, not what a disk keeps.

**State.** `install` ran for the first time on a real skill on 2026-12-24 (session 4e2d1911): the first loop's offer, on his yes, `INSTALLED` ([its report](../20261224-skill-loop-dxb-watch-links/REPORT.md), State).

## The second loop, on the research skill: round 1, 2026-12-24

The second real use, on `dxb-research` ([its report](../20261224-skill-loop-dxb-research/REPORT.md)): ten runs by Fable 5.2 at high, four judges of Opus 5.6 at medium, 49.33 dollars at list price of a cap of 120. **Lost, by quality.** The corrected copy (a table of what the two scripts take and give, the researchers started after the sweep, two new scripts for subtitles and for saved pages) is cheaper on both jobs (cold dollars −13.8 % and −9.9 %); its score stood on the seen job (7.36 against 7.36) and fell on the unseen one by 0.46, where the rule allows 0.25. No offer; the live skill is unchanged; the loop is open.

What the skill itself showed in its second use:

- The rule held where a reading by feel would not have: cheaper and equal on the job the copy was corrected on, and still not offered.
- Two new runs of the unseen job reached the live skill; the verdict warns of it. While the loop is open the tool keeps those runs closed (`E_UNSEEN`), so what they reached is not known before `close`.
- A run of a loop is a helper: the holding's cost gate refuses what the skill tells the leading session to run in its own background (here the sweep), on both sides alike. A skill whose first step is such a command is measured with that step refused.
- Said to him before the loop: about a tenth of the week's quota. Measured: the first three runs (15.57 dollars) moved the week by about one point, so the whole loop is three to four points.

**State.** The first loop's offer `fe73081daa833c5f` is installed (2026-12-24). The research skill's loop is open and at rest: session 4e2d1911 opened round 2 (`round`, a correcting hand) on its own reading of his words and stopped it at his "dur" the same hour, before any run or judge; the round's copy stands half corrected and unsealed. Whether it goes on or is closed is his to say.

## Removed, 2026-12-24

REMOVED — the CEO ordered it, 2026-12-24 <!-- CEO-OK: own-heavy-skill-loop-taken-out-2026-12-24 -->. `dxb-skill-loop` (36 files), its mirror (36) and its tests (`tools/tests/skill-loop`, 31) are out of the tree and remain in Git history. Nate Herk's `skill-loop` is the holding's one skill loop.
