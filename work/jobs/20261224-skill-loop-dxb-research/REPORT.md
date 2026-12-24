# Skill loop on the research skill (`dxb-research`), 2026-12-24

Two loops ran on this skill on the same day. The first, with our own heavy tool, lost and was closed on his word (below, "Loop 2, round 1"). The second, with Nate Herk's `skill-loop`, won its one round and **its copy is installed on his yes** <!-- CEO-OK: research-skill-loop-copy-installed-2026-12-24 -->.

## The loop with Nate Herk's skill: one round, installed

Folder, outside Git: `~/.local/share/dxb/skill-loop/dxb-research-20261224-1505` (`W`). Every number is from `W/LOOP.md`, `W/results.json`, `W/reply-times.json` and `W/verdicts/`. Before-and-after page: `W/report/index.html`.

- **Job**: his question of 2026-12-03 on makeugc.ai, one job. **Runs**: five, `general-purpose`, Sonnet 5.6 medium on both sides, the same prompt; two of the skill as it was, three of the copy.
- **Judges**: two, the `helper` seat, blind, one pair (before-1 against after-1), read in opposite order.

| run | reply written, min | researcher, min | actions | cost |
|---|---|---|---|---|
| before-1 | 4.36 | 3.39 | 49 | $0.764 |
| before-2 | 7.86 | 4.36 | 50 | $0.720 |
| after-1 | 3.61 | 1.61 | 25 | $0.679 |
| after-2 | 3.63 | 2.17 | 33 | $0.699 |
| after-3 | 3.97 | 1.84 | 38 | $0.836 |

Middle of the runs: reply written 6.11 to 3.63 minutes, actions 49.5 to 33, cost $0.742 to $0.699 (inside the noise). The loop cost $4.05 at list price; a web search's own fee is not in it.

**The judges**: both handed over the copy, each about 65 % sure. Judge 1: 7.11 to 7.67 (true 8 to 7, whole 7 to 8, useful 7 to 8, plain 6 to 8). Judge 2: 7.33 to 8.00 (true 8 to 8, whole 7 to 8, useful 7 to 8, plain 7 to 8). The one point lost on `true` by judge 1: the copy's reply took the price of a video from the pricing page alone (100 credits, about 4 dollars) and did not name the documentation's other figure (160 credits).

**What the copy changes** (one theme, the gather): `scripts/read.py` (new: several addresses read together, saved whole, only the lines asked for printed), `scripts/open.sh` (new: the sweep and its one-screen view in one command), `scripts/fetch.py` (says that it showed 1,500 of N characters; an error text of a door no longer counts as a read page), two bullets in `SKILL.md` §3, three lines in `TOOLS.md`. No old line changed; every `CEO-OK:` mark stands the same number of times (`diff` of the two counts: same).

**What this does not prove**
- One job, one judged pair. `after-2` and `after-3` were not judged.
- The old skill was not always slow: before-1 wrote its reply at 4.36 minutes. The gain is that the slow case (before-2, the researcher waiting behind the sweep) did not appear in three runs of the copy.
- The cost is not lower.
- Not cut, named in `W/LOOP.md`: the lead waits with one long `sleep` that closes a run 0.7 to 1.5 minutes after the reply.

**The install, 2026-12-24** (session 01B1e4Gf, Fable 5.2, on his yes after his question on quality and on Sonnet was answered from the record above)
- The live skill was compared with `W/before` first: `diff -rq` empty.
- The old skill is kept whole at `~/.local/share/dxb/skill-loop/old/dxb-research-20261224`. **To go back**: copy that folder over `.claude/skills/dxb-research` and run the mirror sync.
- Copied in: `SKILL.md`, `TOOLS.md`, `scripts/fetch.py`, `scripts/open.sh`, `scripts/read.py`. The `S=` path line (`SKILL.md:36`, `TOOLS.md:8`) set back to the live path; no other path of the work folder is left (`grep`: none).
- One command run from the installed skill: `read.py https://example.com https://www.iana.org/help/example-domains --find "domain|example" --dir <tmp>` answered `read 2 of 2 in 1 s`, exit 0, both pages saved.
- **The commit and the research suite.** The commit hook's own run of `tools/tests/research` stopped the commit twice (19:50 and 19:56): 23 files and 327 tests passed, and Vitest added one unhandled error, `Timeout calling "onTaskUpdate"`. The same suite run by hand on the same staged content at 20:02 ended 23 of 23 files, 327 of 327 tests, exit 0, no error. The research ruler answered 18 of 18 both times. The commit was then made with `DXB_SKIP_B46=1`, the hook's own named skip for that suite, on the strength of the hand run.
- **Found, not fixed** (the suite, not this install): `no-green-on-a-failure.test.ts`, "leaves with a non-zero code and names the hunters that failed", runs `fleet.sh` in one blocking call and took 56.9 s in the hand run; Vitest's worker stops answering its main process at 60 s, which is the error above. `fleet.sh` does not call the three scripts this install changed (`grep`: a comment only). The suite as a whole takes 310 to 318 s here; the hook's comment says about 75 s.
- **Fixed the same evening** (on his word, by the session that took the leftovers over): that test now runs `fleet.sh` without blocking its worker (`execFile`, awaited; the same assertions). The whole folder afterwards: 23 of 23 files, 327 of 327 tests, exit 0, no unhandled error, 277 s (`~/.local/share/dxb/skill-loop/slow-test/research-suite.log`). Seen and left: the test bench still reaches three real sites in the sweep's last-resort step (about 38 s of the test), and `runSweep` in `engine-copy.ts` blocks the same way.

## Loop 2, round 1 (our own heavy tool): lost, closed on his word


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

- This loop made no offer and installed nothing. It was closed on his word on 2026-12-24 after the lost round; no second round ran.
- The tool it ran with, `dxb-skill-loop`, was taken out of the skills on his order on 2026-12-24 <!-- CEO-OK: own-heavy-skill-loop-taken-out-2026-12-24 -->; the commands named in this section are in Git history only.
- Side by side: `L/show/`, the two results of pair p1.
