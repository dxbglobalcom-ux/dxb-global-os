# Skill loop on the link-review skill (`dxb-watch-links`): loop 1, round 1

2026-12-24. The first real use of the skill `dxb-skill-loop`, on his order (ledger `skill-loop-first-uses-link-review-then-research-2026-12-24`). The loop ended in an **offer**; whether the corrected copy takes the live skill's place is his to say, and nothing is installed. The live skill is unchanged.

The loop's folder, outside Git: `~/.local/share/dxb/skill-loop/dxb-watch-links-20261224` (`L` below). Every number here is the tool's, from `L/rounds/1/verdict.md`, `L/rounds/1/next.md` and the run records under `L/runs/`; `node .claude/skills/dxb-skill-loop/loop.mjs verdict --loop "$L" --check` answered `SAME fe73081daa833c5f` on 2026-12-24 after this page's sources were read.

## The two jobs

Both are requests he really made of this skill, in his own words, cut to the reply he would read (nothing written to any record; `L/jobs/<job>/job.md`).

- **Seen**: his message of 2026-12-20, an Instagram reel (`instagram.com/reel/DhGG-MWqxZb`), asking what we think of the method the man describes and whether the holding has it, also as a working principle of the offices.
- **Unseen**: his message of 2026-12-09, a YouTube video (`youtu.be/9AEl1WTpdJ8`) on faceless channels, to be reviewed as a revenue channel.

The measure (`L/jobs/<job>/criteria.md`), locked before the first run: four criteria on both jobs, `true` weight 3, `whole`, `useful` and `plain` weight 2 each. Before the lock the lead of that session opened every fact of both pages at its source and corrected four citations and three facts (its own record: session `c4780d4a`, the locked drafts in `~/.local/share/dxb/skill-loop-build-20261224/loop1-drafts/final/`).

## Who ran and who judged

- **Runs**: Fable 5.2 at high, ten runs, every one valid: three old and three new of the seen job, two old and two new of the unseen.
- **Judges**: four, the `helper` seat, Opus 5.6 at medium, read-only, two for each job, all four replies valid. Another model than the runner's; `verdict.md` carries no warning.
- **Cap** 100 dollars; the loop cost 19.37 dollars at list price (ten runs, four judges). The session's own reading and writing is not in that figure.

## The verdict, round 1

```
OUTCOME offer — better and cheaper — gain certain

| | seen old | seen new | change | unseen old | unseen new | change |
|---|---|---|---|---|---|---|
| dollars | 1.82 | 1.17 | -35.4 % | 2.35 | 2.05 | -13.0 % |
| cold dollars | 2.03 | 1.66 | -18.0 % | 2.65 | 2.34 | -11.5 % |
| actions | 30 | 27 | -10.0 % | 30 | 28 | -6.7 % |
| minutes | 3.74 | 2.75 | -26.5 % | 7.72 | 6.18 | -20.0 % |
| hook refusals | 0 | 0 | n/a | 0.5 | 0.5 | +0.0 % |
| starting load | 36788 | 36744 | -0.1 % | 36745 | 36740 | +0.0 % |
| score of 10 | 6.71 | 7.49 | +0.79 | 7.19 | 7.11 | -0.08 |
| pairs won | 1 | 2 | ties 0 | 1 | 1 | ties 0 |

DECIDED BY cold dollars; the dollars row decides one thing only, that the seen job's must fall.
PAIR p1 old a1f1f5a554733b8e9 new a2997897308bc51ac
OFFER fe73081daa833c5f
LOOP COST $19.37 (10 runs, 4 judges, all rounds; the session's own reading and writing is not in it)
```

The unseen job by criterion, old against new (`next.md`): `true` 7.43 → 6.53 · `whole` 7.95 → 7.33 · `useful` 7.90 → 7.50 · `plain` 5.38 → 7.38. The weighted score held (7.19 → 7.11, inside the rule's limit), and it held because the replies became much plainer while the three other criteria each fell. The tool prints no such table for the seen job.

## The changes, each with its waste row

The waste was read from every action of the three old runs of the seen job (`L/rounds/1/waste.md`, four rows). The copy differs from the old side in four files:

| Change in the copy | The waste row behind it |
|---|---|
| `watch.sh` writes the facts file for every source in the same call; the row of `watch.sh` in `SKILL.md` §0 says what the file holds for a reel or a post and that `VIDEO` is always printed for a source that is not YouTube | row 1: each run wrote its own `yt-dlp --print` call to learn creator, date, likes, comments and caption, because the script gave a facts file for YouTube only |
| new `entry.sh <ledger id> …` prints ledger entries whole; a row for it in §0; `records.sh` names it under its ledger hits | row 2: `records.sh` shows an entry cut at 220 characters, so the runs wrote code to walk the ledger, guessed its shape wrong the first time, and one never read the entry whole |
| §0, "The order that keeps a review short": the bound of 30,000 characters for one command's output, said once, with the form that passes | row 3: several ranges of board row files in one command went over the bound, were put into a file and fetched by a second call |
| §3, the telling: the answer to what he asked first, in two or three sentences; each part in a few short sentences; one screen, 250 to 400 words; a question only where a decision is really his | row 4: the answer came in the fourth block in two of three old results; 560 to 700 words; a question made up where nothing was his to decide |

Each new or changed script was tried by hand on the reel and on a bad input before the runs (the same session's record). `marks` passed: no ruling mark of his missing, unreached or reworded; `name` and `description` unchanged.

## The lines of `lines-not-found.md`

Three lines of the old `SKILL.md` do not stand word for word in the copy. None carries a ruling mark.

- `SKILL.md:24`, the row of `watch.sh`: extended, not cut. The old sentence stands whole inside the new one; what is added is the reel's facts and when `VIDEO` is printed (waste row 1).
- `SKILL.md:129` and `:130`, the telling order: rewritten (waste row 4). The parts and their order are kept ("what it is · how good its result really is · what we already have · what we take and where it goes"); "the link and his note" as an opening part gives way to the answer; "one question with a recommendation" is kept for the case where a decision is his; "The next on his word." stands.

## What the judges name of old and new alike (`CLOSING`, the seen job)

- Judge 1: the replies as a group are too long and dense for a reader who wants the point once. They tend to announce "we have this, and ours is better or bigger" at the top, when what exists is a single trial with an unbuilt scorer, measured on a different test. None mentions that the foundation already has a built measurement record on which the offices' learning could stand.
- Judge 2: nearly every reply blurs our own standing ("we have this", our 63.6 above his 56.5) when ours was a trial on other data and another test and is not yet a working part. None mentions the measurement record already built in the foundation. They remain heavy with figures for a reader who reads once.

In the seen job's pairs the new side's opening sentence carries that overclaim in p1 and p3 ("bizimki daha iyi tuttu", "bizim rakamımız onunkinden yüksek"); the old side carries it in p2 and p3 ("ondan büyüğünü"). The skill's own page already says that "ours is better" needs a measurement (§3); the runs of both sides did not hold to it.

## What this does not prove

- Ten runs, two links (a reel, a YouTube video). Another kind of link, a repository or a batch of links, may behave otherwise.
- The judges are models. The claim is the verdict's title and no more.
- The four changes are proven together, not each alone.
- The dollars row of the seen job (−35.4 %) flatters the copy: runs started together shared a cached prefix. The decision rests on the cold-dollars row (−18.0 % and −11.5 %).
- The gain is about 30 to 40 cents a review; the loop cost 19.37 dollars, so it pays back after some 50 to 60 reviews. What is left to save is about a tenth of a run, the size of the spread between two runs of the same side (`waste.md`).
- **The answer-first telling has a price that the total hides.** On the unseen job the mean of `true` fell by 0.90 while `plain` rose by 2.00. Two old and two new runs are few, and the judges marked wrong statements on both sides; but the direction fits what the judges say of the seen job: a verdict in the first line is where the overclaim now stands. This is the first work of a second round, should he want one.
- Round 1 was corrected by the session that wrote the measure and knew its traps; it kept the criteria's traps out of the copy (its own statement). A later round is corrected by a fresh writing hand from `next.md`.
- Not judged: the frames and the film themselves; only the reply's text.

## State

- Offer `fe73081daa833c5f` is installed on his yes of 2026-12-24 (ledger `link-review-skill-second-copy-installed-2026-12-24`, session 4e2d1911). `verdict --check` answered `SAME fe73081daa833c5f` before the entry was written; `install` printed `WROTE` for `SKILL.md`, `entry.sh`, `records.sh`, `watch.sh` and `INSTALLED`. This is the first run of `install` on a real skill. After it: the Codex mirror synced (`SYNC_OK`), `pnpm verify:ledger` green, and the three changed commands run once from the live folder (`entry.sh` on the new ledger id, `records.sh` on a pattern, `watch.sh` on a YouTube video: transcript, meta and video returned).
- The id was not shown to him in the question; it is the only offer on this skill, and the entry's conditions say so.
- Side by side for his eye: `L/show/`, the two results of pair p1 (`eski-skill-reel-incelemesi.md`, `duzeltilmis-skill-reel-incelemesi.md`).
