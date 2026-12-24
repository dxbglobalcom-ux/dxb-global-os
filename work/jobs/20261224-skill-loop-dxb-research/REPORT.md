# Skill loop on the research skill (`dxb-research`): loop 2, round 1

2026-12-24. The second real use of the skill `dxb-skill-loop`, on his order (ledger `skill-loop-first-uses-link-review-then-research-2026-12-24`). Round 1 ended **lost, by quality**: the corrected copy is cheaper on both jobs, its result held on the seen job and fell on the unseen one by more than the rule allows. There is no offer, nothing is installed, the live skill is unchanged. Whether a second round is run is his to say; the lead's recommendation is to close.

The loop's folder, outside Git: `~/.local/share/dxb/skill-loop/dxb-research-20261224` (`L` below). Every number here is the tool's, from `L/rounds/1/verdict.md`, `L/rounds/1/next.md` and the run records under `L/runs/`; `node .claude/skills/dxb-skill-loop/loop.mjs verdict --loop "$L" --check` answered `SAME lost` on 2026-12-24 after this page's sources were read.

## The two jobs

Both are questions he really asked, in his own words, cut to the reply he would read (nothing written to any record; `L/jobs/<job>/job.md`).

- **Seen**: his message of 2026-12-03 on makeugc.ai, a site that makes advertisement videos with AI presenters: whether one written prompt really gives a quality result.
- **Unseen**: his two messages of 2026-12-07 on TikTok Shop: whether the holding would be seen in Germany only or in all of Europe, and whether a service such as a website can stand in the shop beside physical goods.

The measure (`L/jobs/<job>/criteria.md`), locked on 2026-12-24T09:34:53Z before the first run: four criteria on both jobs, `true` weight 3, `whole`, `useful` and `plain` weight 2 each. The lead that wrote the two pages opened their facts at the source the same morning (session `25703985`, Fable 5.2 at high; drafts in `~/.local/share/dxb/skill-loop-build-20261224/loop2-drafts/`, placed unchanged).

## Who ran and who judged

Models and levels are read from the run records (`L/runs/<id>.json`).

- **Runs**: Fable 5.2 at high, agent type `general-purpose`, ten runs, every one valid: three old and three new of the seen job, two old and two new of the unseen. Each run opened researchers of its own, Opus 5.6 at high: two in nine runs, one in one (a new run of the unseen job).
- **The waste and the copy**: the lead of session `61df6c31` (Fable 5.2), who read every action of the three old runs of the seen job.
- **Judges**: four, the `helper` seat, Opus 5.6 at medium, read-only, two for each job, all four replies valid. Another model than the runner's.
- **Cap** 120 dollars; the loop cost 49.33 dollars at list price (ten runs, four judges). The sessions' own reading and writing is not in that figure.

## The verdict, round 1

```
OUTCOME lost — by quality

| | seen old | seen new | change | unseen old | unseen new | change |
|---|---|---|---|---|---|---|
| dollars | 5.06 | 4.29 | -15.4 % | 5.10 | 4.58 | -10.2 % |
| cold dollars | 5.60 | 4.83 | -13.8 % | 5.47 | 4.93 | -9.9 % |
| actions | 86 | 78 | -9.3 % | 94 | 81.5 | -13.3 % |
| minutes | 14.26 | 12.99 | -8.9 % | 11.09 | 13.48 | +21.6 % |
| hook refusals | 3 | 5 | +66.7 % | 3.5 | 6 | +71.4 % |
| starting load | 36719 | 36815 | +0.3 % | 36812 | 36815 | +0.0 % |
| score of 10 | 7.36 | 7.36 | +0.00 | 7.93 | 7.47 | -0.46 |
| pairs won | 2 | 1 | ties 0 | 1 | 1 | ties 0 |

DECIDED BY cold dollars; the dollars row decides one thing only, that the seen job's must fall.
PAIR p1 old aa152f356a30dbaa3 new a787cf515bcb4839e
LOOP COST $49.33 (10 runs, 4 judges, all rounds; the session's own reading and writing is not in it)
WARNING run a06c8c26991673e0f reached the live skill 2 times
WARNING run a9c8688708bb0e355 reached the live skill 1 times
```

The rule that decided (`rules` in `verdict.json`): the unseen job's score may fall by 0.25 at most; it fell by 0.46. The seen job's cost fell by more than the tenth the rule asks, and its score stood exactly where it was.

The unseen job by criterion, old against new (`next.md`): `true` 8.15 → 7.78 · `whole` 7.90 → 7.48 · `useful` 8.33 → 7.73 · `plain` 7.25 → 6.75. All four fell; each side won one of the two pairs. The tool prints no such table for the seen job.

## The changes, each with its waste row

The waste was read from every action of the three old runs of the seen job (`L/rounds/1/waste.md`, four rows, and a list of what was seen and left). The copy (`L/sides/mf0gfzwl`) differs from the old side in two pages and two new scripts:

| Change in the copy | The waste row behind it |
|---|---|
| `SKILL.md` §3: a table of what `sweep.sh` and `probe.sh` take and give; `TOOLS.md` §3: the reading chain's `--out` and `--batch … --outdir` | row 1: every run listed the skill's folder and read the two scripts' source, twice or three times, to learn their flags and what they write |
| `SKILL.md` §3: the sweep ends in one to three minutes, the briefs are written meanwhile, the researchers start when it has ended and get its folder in their brief | row 2: in two of three runs the researchers were opened while the sweep still ran, repeated its searches, and the lead then sent each one the folder by a message |
| new `scripts/subs.py`: several videos in one call, each with title, channel, date and the spoken text, paced against HTTP 429; the subtitles row of `TOOLS.md` §4 names it | row 3: every run's researcher downloaded subtitles with `yt-dlp` in loops of its own, met HTTP 429, and wrote its own script to turn caption files into text |
| new `scripts/text.py`: the readable text of saved pages, `--grep`, `--links`; a row in `TOOLS.md` §3 | row 4: every run wrote its own stripping code and still read pages of 17,000 to 29,000 characters an action, a fifth to a half of them ballast |

Both scripts were tried by hand on the job's own material and on bad input before the runs (the same session's record). `marks` passed: no ruling mark of his missing, unreached or reworded.

In the three new runs of the seen job `text.py` was called in every one (`L/runs/<id>.actions.txt`); the copy changes nothing in how the reply is written, and the replies did not get shorter (old 485, 524, 575 words; new 580, 496, 645).

## The lines of `lines-not-found.md`

Three lines of the old pages do not stand word for word in the copy. None carries a ruling mark.

- `SKILL.md:42`, "Its raw folder goes to the researchers.": extended (waste row 2). The sentence stands, with when the researchers start and that the folder reaches them in their brief.
- `TOOLS.md:42`, the row of the reading chain: extended, not cut (waste row 1). The old sentence stands whole inside the new one.
- `TOOLS.md:54`, the row of the YouTube subtitles: the `yt-dlp` call gives way to `subs.py` (waste row 3). The note that `opencli youtube transcript` fails since 2026-11-30 stands.

## What the judges name of old and new alike (`CLOSING`, the seen job)

- Judge 1: as a group the results tell "a short talking-presenter clip mostly works on the first try" as a finding, though it rests on paid or commission-earning reviewers and nobody has measured it; they are too long for one simple question, with dense tables, many links and a closing inventory of tools.
- Judge 2: the same two points, in nearly the same words.

Both sides carry both defects: in the seen job's pairs the judges marked an unmeasured claim of success ("mostly works", "works on the first try", four clips of four) in five of the six replies, all three new ones and two of the three old. This is the research skill's telling, which this round did not touch.

## What this does not prove

- Ten runs, two questions (a product's quality, a platform's rules). Another kind of research may behave otherwise.
- The judges are models. The loss on the unseen job rests on two old and two new runs, and each side won one pair; the spread between two runs of the same side is as large as the difference between the sides (the old seen runs cost 4.14, 5.06 and 6.37 dollars). The rule's numbers are the tool's and are not argued with after a result: the copy has not shown that it is no worse.
- The four changes were measured together, not each alone.
- **Two new runs of the unseen job reached the live skill** (the verdict's warnings: twice and once). The live skill is the old side, so a part of those runs did not use the copy. What they reached there is not looked at while the loop is open: the tool keeps the unseen job's runs closed until `close`.
- **A run of the loop is not the skill's life.** In life the session that leads runs the sweep in its own background. A run of the loop is a helper, and the holding's cost gate refused the sweep's launch in every run, old and new alike; the new runs tried once more, which is the rise in the hook refusals row. In life the two real researches used one researcher each; nine of the ten runs chose two.
- The minutes of the unseen job rose by a fifth while its cost fell. The loop does not say why.
- Every run wrote an effort label at the head of its reply. That comes from the core's language section, not from the skill, and stands on both sides.
- Not judged: how the site's videos look, whether the holding should build such a tool or open a shop, tax advice (`criteria.md`).

## What it would be worth

The cold-dollar gain, were it accepted, is 0.77 dollars on the seen job and 0.54 on the unseen one, in the loop's form with two researchers. Measured before the loop: in the two real researches the researcher's share was 1.22 and 1.29 dollars at list price (`measure --transcript` on agents `ae457d4672c85936d` and `a69c0918e33271c5b`); a whole research in life is estimated at 2 to 3 dollars, so the gain would be some 25 to 40 cents a research. The skill was opened 9 times in 30 days: about 2 to 4 dollars a month against 49.33 dollars spent, and about 25 more for a second round.

Also measured before the loop, a correction to an earlier statement: the MakeUGC research of 2026-12-03 was led by Opus 5.5 at xhigh, the TikTok one of 2026-12-07 by Fable 5.2 at high.

## Found, not fixed

- `subs.py` met HTTP 429 on one video in two of the new runs, and the researcher fell back to `yt-dlp`: its one retry may be too little. The copy is sealed; this is work for a later round or for the skill's own upkeep.
- The research replies' two defects that the judges name on both sides (above): an unmeasured "mostly works" told as a finding, and too much length for one question.

## State

- No offer. The loop is open: not closed, not installed. `L/rounds/1/next.md` is the work list of a second round, which a fresh writing hand would correct from, never a lead.
- Told to him on 2026-12-24 with one question: close the loop, or a second round at about 25 dollars. His answer is pending. No approval is recorded.
- Side by side for his eye: `L/show/`, the two results of pair p1 (`eski-skill-makeugc-arastirmasi.md`, `duzeltilmis-skill-makeugc-arastirmasi.md`).
