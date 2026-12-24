---
name: dxb-watch-links
description: Use when the CEO sends links to look at — his WhatsApp group of saved links ("WhatsApp'a attığım linkler", the "Claude Code" group), one video, reel, repo or post ("şunu izle", "bunu incele") — to watch each one from its real content and judge it as the holding's engineer — is it real, is it useful for the holding or for our sessions, where would it go, how would we apply it. Rival systems studied for the Ferrari go through dxb-rival-intel instead.
---

# Watch the links he sends, and judge them as his engineer

**The yardstick is the holding's purpose — `.claude/CLAUDE.md`, its first section; know it before the
first link.** Its founding purposes are technological advancement and revenue generation, and its target
is a digital holding that earns continuously, Ferrari-level, a candidate for first place. "Useful to the
holding" means it advances the machine or makes the holding earn, in any halal way. A money road is never
dropped for a fixable risk; a hollow claim is never let through. <!-- CEO-OK: holding-purpose-tech-and-revenue-2026-10-08 -->

He is the CEO; you are the engineer beside him. For each link the question is his: *what is this, is it
real, is it useful to us — the holding or our sessions — and if so, where would it go and how?* The
caption is bait; the content decides. Every link is opened; nothing is skipped.

`K="/home/dxb/DxB Global OS/.claude/skills/dxb-watch-links"` · one private job folder `J` from `mktemp -d` outside Git, shared by absolute path with assigned hands only.

## 0. The tools — what each takes and gives, so nobody has to read their code

| Need | One command | It gives |
|---|---|---|
| A video's words and facts | `bash $K/watch.sh $J <id> <url> [video]` | `TRANSCRIPT <file>`, `META <file>` (title, channel, date, length, views, then the description with the creator's own links and chapters; for a reel or a post the creator, the date, likes, comments and the caption) and `VIDEO <mp4>` with its length (YouTube: only with `video`; anything else: always); or `RUNNING` — then call the same command again. No second call for a source's facts |
| Frames at chosen seconds | `bash $K/frames.sh $J <mp4> <sec> <sec> …`, every second in one call | sheets of six frames, each 1280 px wide with its time in the corner: one Read per sheet |
| The whole picture | `bash $K/watchall.sh $J <mp4> cuts` (only where the screen changes) · without `cuts`, a frame a second (a short reel) | 4×3 overview sheets in time order; small text is then read with `frames.sh` |
| A GitHub repository | `bash $K/repo.sh $J <id> <owner/repo>` · then `bash $K/repo.sh $J <id> <owner/repo> <path> <path> …` for the documents and code a claim rests on | a digest (what it is, stars, age, last push, licence, commits, contributors, releases, its documents, the newest open issues) and the files on disk |
| What the holding already holds | `bash $K/records.sh $J <id> '<pattern>'` (example under the table) | his rulings, the board's rows, our tools, our own trials and earlier link reviews that match, each with its place |
| One of his rulings, whole | `bash $K/entry.sh <ledger id> <ledger id> …` (the ids `records.sh` prints in brackets) | each entry as it stands in the ledger: date, what, his words, conditions, where. The ledger is never walked with code of your own |
| A page | `python3 "/home/dxb/DxB Global OS/.claude/skills/dxb-research/scripts/fetch.py" <url>` · behind a wall, `hidden.py read <url>` in the same folder | the page's text |
| An Instagram image post | `python3 $K/carousel.py <url> $J/carousel/<id>` | every slide |
| An X post | `export PATH="/home/dxb/DxB Global OS/.claude/skills/dxb-research/bin:$PATH"; opencli twitter thread <url> -f yaml` | the thread |

The pattern of `records.sh` is the subject's own names and three to six words a record about it would use, joined by a bar, case ignored: `bash $K/records.sh $J v1 'skill.?loop|autoresearch|blind judge|keep-if-better'`.

**The order that keeps a review short.** In the first message, start everything that fetches, together: `watch.sh` for each video, `repo.sh` for each repository, each page. While they run, `records.sh` once per link. Then read: the transcript whole, the README whole, the frames from one `frames.sh` call, and the decisive passages of the records at their place — several `sed -n` ranges in one command, not one command per passage. One command's output stays under 30,000 characters: a longer one is put into a file and has to be read a second time. A line of a board row file is a whole paragraph of several thousand characters, so give fewer ranges to a command or cut each line (`| cut -c1-2500`) and open the one you need whole.
Two traps of this machine: a shell call given more than 230 seconds is refused (give `watch.sh` a 230 s timeout — its work runs detached and it is simply called again), and a command line with `cd` in it is refused (absolute paths, always).

## 1. Gather the links

- **One or a few links in the conversation** → write them to `$J/items.tsv` yourself.
- **His WhatsApp group** → `whatsapp.md` beside this page: open it before touching WhatsApp.
- `$J/items.tsv` columns: `id date links ceo_note` (tab-separated; `ceo_note` = his own words with the link).
- `bash $K/context.sh $J` → `$J/context.md`: the holding, what we already have, the open board rows. It is the background a hand's brief points to (`readers.md`, `reader.md`); a lead that tells a few links itself does not need it — `records.sh` brings what the subject touches.

## 2. Watch each one — three steps for a video

1. **Transcript** — `bash $K/watch.sh $J <id> <url>`. YouTube gives its own subtitles; anything else is
   downloaded (720p) and transcribed on this machine. Read all of it. Use the timing to find the evidence on screen.
2. **Frames at the moments that matter** — `bash $K/frames.sh $J <video.mp4> <sec> …`, read the sheet.
   (YouTube: `watch.sh … <url> video` fetches the picture.)
3. **The whole video**, when the screen carries the method or the CEO asks for full coverage — without waste: from
   the transcript make a topic map (second → topic → what is on screen), then take one sharp frame of every
   distinct screen and another only when the screen really changes; zoom where the text is small. A screen
   that stands still for two minutes is one frame (`bash $K/watchall.sh $J <video.mp4> cuts` gives the
   frames where the screen changes). For a short reel, `bash $K/watchall.sh $J <video.mp4>`
   (one frame a second plus every scene cut) is cheaper than choosing; read every sheet.

**A reader that hears** (Astra through Codex, where the sound carries what a transcript loses): `readers.md` beside this page.

Other links: the table in §0. Every slide of an Instagram image post is read; a repository's README is read whole and the documents a claim rests on are fetched; an X thread; a page. A tool a video names is looked up for real; the creator's hype is not repeated.
**When YouTube refuses the downloader** ("confirm you're not a bot"): measured 2026-12-07, the machine's IPv6
address was the flagged one — `--force-ipv4` passes and stands in `~/.config/yt-dlp/config`; if the wall returns,
test `--force-ipv4` / `--force-ipv6` first. A 429 on subtitles is answered by the audio download and the local
transcription (`watch.sh` does it). Everything is read in the background: no window on his screen, no video
aloud; his visible Chrome only when nothing else works, after telling him, your own tab, muted (the core, §4).
A link that still will not open (deleted, private) — the row says so and what was tried. Its content is
never guessed.

**Trial: who reads and who decides** <!-- CEO-OK: watch-links-independent-lead-trial-2026-12-19 -->
<!-- CEO-OK: watch-links-sonnet-fetches-opus-prepares-lead-cooks-2026-12-07 -->
Show the first real batch to the CEO for review. Every link he selects matters. The medium determines how to examine it. One lead per batch: the
session he is talking to, or Astra when he gives it the lead. Which model is the reader and which the gatherer is read from
`dxb-team3/seats.json`, never from this page. Both teams can work together. Use the same handoff in either
direction. Split by item or evidence type, with one owner per source. Never add a second pass just to use both teams.

- For spoken and instructional videos, the lead reads the entire original timed transcript before
  judging. When text is incomplete, report the gap and recover it if possible. Commission additional
  work only for distinct needs. The reader can inspect slides and silent steps, another hand can verify a
  tool or measurement. Recheck uncertain speech at the exact times. Do not have a hand paraphrase
  a transcript the lead can read. A direct review needs no extra hand.
- Dispatching a hand, the gatherer's and the reader's parts and the evidence files a hand returns: `readers.md` beside this page — open it before the first hand of a batch is opened.
- For a short page or post, the lead may read it directly. Keep the same depth and separate facts
  from the decision. For an important architecture, revenue or work-method decision, the lead also
  reads the original relevant passages, including the full transcript when the argument depends on
  it. Reopen key frames, evidence gaps and disputed points. No need to replay an entire talking-head
  video solely to see the speaker. If a necessary source is missing, report that limit.

## 3. Judge independently and show how the holding could use each link

**What he is owed for every link is a way to build it, not a verdict** (his order, 2026-12-07: *"Böyle hüküm
verilmez. Sana getirdiği şeyi nasıl çok güzel bir şekilde yapabiliriz… bu sistemi nasıl kurabiliriz? Önemli
şeyleri veriyorum… 3 cümleyle getirip ondan sonra niye yapılmadı diye peşinden koşuyorum."*). He chose each
link because he saw something in it. So the question is never "is it needed" but "what did he see, and how
would the holding build it at its best" — the creator's version, what a master of that trade would do, our
perfected system, its first trial. A score and a word ("Gerek yok", "Araştır") are a column in his workbook,
never the answer. "We already have it", "ours is better" and "truly not needed" are honest ends when
the analysis behind them is real and shown — where we have it, why ours is better, what was examined and
tested; never as the answer of one who did not look. A risk, a platform rule or the creator's exaggeration is one line beside the design, never
the reason a road is closed; only the constitutional boundaries close a road, and then the row says which
part of the idea still stands and how. Read the CEO's note and `$J/notes/<id>.md` in full before deciding.
For a teaching video, reconstruct the method in order, identify assumptions and missing steps and
check the creator's material claims. Preserve the creator's method separately from improvements
you propose. A short answer to the CEO must still explain how the method would work here.

**Before a link is analysed, two things are known — and the lead finds them without being told** (his order, 2026-12-07 <!-- CEO-OK: link-review-knows-the-holdings-system-and-the-boards-rows-first-2026-12-07 -->). (1) How the holding's system is built: his rulings on how the holding works —
wishes §7, the approved foundation plan's worker section, the ledger — so that no design is told to him in a shape
his own rulings have closed (on 2026-12-07 a studio of "five directors" was told to him against one master per
office). (2) What the board's rows already hold on the link's subject, across the whole board and not only the row
the link lands in: what is built, what is decided, what two rows own twice, what no row owns. The fetcher brings
both lists for the whole batch before the telling starts, not link by link while he waits; the lead reads the
decisive passages at their place, and every item is told with them — each gap with its fix. The turn that analyses
or tells a link runs at `high`.

**The lead sees it for itself, and weighs the whole line** <!-- CEO-OK: link-review-the-lead-sees-for-itself-and-weighs-the-whole-line-2026-12-21 -->. Before a link is told:

- **The maker's result is opened by the lead**: the finished film, site or page, at full size where it matters.
  How good it is, whether it looks real, whether a face changes is said only after that look, with the second or
  the frame. (On 2026-12-21 a reader's "the faces differ" was told to him as fact. He had not seen it, and at full
  size the lead did not either.)
- **An old note is a pointer, not a finding.** A review by an earlier model, or one older than the talk, is opened
  again at the points the judgement rests on. What does not hold is corrected where it stands.
- **Four places are read on the subject, not one row:** his rulings · every board row that touches it · the skills,
  tools and engines already on this machine and the shelf · our own trials with their numbers, the failed ones
  too (`work/jobs/*/` results and recipes, `library/watch-links/*/`).
- **The link is told as a part of that line:** which step of ours it joins, changes or replaces, which tool of ours
  makes it easier, what the whole line still lacks. "Ours is better" needs a measurement; without one it is "not compared yet".
`bash $K/records.sh` (§0) brings the four places in one call; what the telling rests on is then read at its place.

**Told one at a time. The answer to what he asked comes first, in two or three sentences**; then, in this order and each in a few
short sentences: what it is · how good its result really is · what we already have · what we take and where it goes.
It closes with one question and a recommendation where a decision is really his (money, a message that goes out, a new
job, a choice between two roads); where nothing is his to decide, with one line on what happens next, and no question is
made up. The whole telling of one link is about one screen, 250 to 400 words; what does not fit is offered in a line,
not written. The next on his word.

**A working thing is used; a better one is built only when it pays** (his order, 2026-12-07). When a link
shows a repository or tool that works well and is free, the design uses it as it is. We build our own only
when it is poor, or wants money (we do not pay; we build the better one), or ours would clearly be better —
and that is weighed in time, quota and quality, with the weighing written down.

Before recommending, check the question and your proposed method separately. In this checkout use
`python3 -B "/home/dxb/DxB Global OS/tools/scripts/ops/dxb_project_memory.py" --proposal` (the absolute path, no `cd`) with a JSON object on stdin containing
`question` and `proposal`. Follow relevant pointers to current records for both the holding and its
construction. A missed match or timeout does not establish absence. Search the relevant subjects
and related decisions directly when needed.

The lead alone evaluates each item at high (xhigh for complex design, per dxb-team3). Form your own
assessment from the evidence before seeing anyone else's judgement. No reader score, recommendation,
second judge or referee round. Independent checks of a resulting implementation still apply.
<!-- CEO-OK: watch-links-opus-reads-fable-judges-2026-11-11 -->

For a workbook batch, every read item also gets its decision row in `$J/plan.jsonl`: `workbook.md` beside this page.

## 4. Give it to him

Many links → a new tab in his one workbook: `workbook.md` beside this page, opened before the first row is written.
A few links → answer in the conversation, plainly. Nothing is installed or started without his word. The telling is the record of a few links: `rows/lead.jsonl`, `notes/<id>.md` and `plan.jsonl` feed the workbook and are not written for them.

## 5. How closely a link is watched

The links he gives are important ones — he chose them. Each is read this way
<!-- CEO-OK: watch-links-important-review-2026-10-14 -->:

- **His exclusions go into the brief verbatim** ("these are not wanted") and are listed once, never evaluated.
- **Watching follows the content, not one rule:** a short reel, a Short or a carousel carries its content on
  the screen — `watchall.sh` (one frame a second plus every scene cut) and every sheet read, every carousel
  slide read (`carousel.py`); where words or a name flash shorter than a second, that span is stepped through
  densely with `frames.sh` at the seconds that matter. A long talk video carries it in the speech — the whole
  transcript is read, and a frame is taken only where a repo name, code or a table is on the screen. A long
  demonstration whose screen carries the content keeps §2's step 3 (topic map, one sharp frame per screen).
- **One reading, one judge:** the reader of §2 reads it once; the lead judges alone at `high` (§3) — where it
  goes in the holding (board rank or row), how it would be applied, whether the construction team should
  install it. The two blind readers and the referee round of 2026-10-14 are gone
  <!-- CEO-OK: watch-links-opus-reads-fable-judges-2026-11-11 -->.
- **The workbook's mechanical steps go to the gatherer:** the lock and hash checks and `xlsx.py` only. Report any mismatch to the lead, who handles questions and delivery. Never delegate writing the decisions.
- Nothing is installed or started without his word.
