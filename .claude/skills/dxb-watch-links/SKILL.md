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

## 1. Gather the links

- **One or a few links in the conversation** → write them to `$J/items.tsv` yourself.
- **His WhatsApp group** → his Chrome's WhatsApp Web (claude-in-chrome), the chat opened by click.
  Paste `$K/collect.js` (set `SINCE`) into `javascript_tool`; poll `window.__st`; read `window.__m` out in
  ~850-character slices (the tool cuts longer output). Never type keys into WhatsApp — a key lands in his
  message box; scroll only with the script or the wheel. Image-only messages: ask him whether they matter.
- `$J/items.tsv` columns: `id date links ceo_note` (tab-separated; `ceo_note` = his own words with the link).
- `bash $K/context.sh $J` → `$J/context.md`: the holding, what we already have, the open board rows.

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

**A reader that hears** <!-- CEO-OK: astra-6-3-video-reader-medium-never-high-2026-12-14 -->: GPT-6.3 Astra, through Codex, takes a
video's sound itself — voice, tone, music — and its picture as sampled frames (measured 2026-12-14 on an 18.6 s reel at
`medium`: 156 s, 44K tokens, the speech right where the small local transcriber was wrong). It reads at `medium` or `low`,
never `high`, and only where the sound carries what a transcript loses; Gemini stays the cheap lane, and Astra's
allowance is kept for code (his order, 2026-12-14).

Other links: Instagram image posts → `python3 $K/carousel.py <url> $J/carousel/<id>` and read every
slide · GitHub → `gh api repos/O/R` and the README · X → `opencli twitter thread` · pages → the
dxb-research `fetch.py`. A tool a video names is looked up for real; the creator's hype is not repeated.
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
- Claude Code can dispatch via `Agent`; on Codex use an assigned worker, or a Claude reader via
  `claude -p --model opus --effort high` with the filled brief. Give only the needed source access
  and job subfolders. Helpers return evidence to the owner, never the workbook. Use the same §4
  export path in either client. A hand unable to access the folder returns evidence to its owner.
- The gatherer retrieves the material and the relevant records, and may read whole what carries its
  content in plain words: an article, a README, a price page, a short talk that shows nothing
  <!-- CEO-OK: link-review-the-lead-sees-for-itself-and-weighs-the-whole-line-2026-12-21 -->.
  What the picture carries, a taught method and anything whose quality must be judged go to the reader.
  Where a tool fails, the reader takes that fetch. Astra and its hands can also gather material or check a technical claim against original
  documentation, a repository or a local trial. Reuse the files already gathered.
- The reader, opened at high, normally reads the source. Astra or a Codex hand can read assigned material under
  the same evidence brief. Keep the specific effort limits above when Astra reads video or audio.
  Give the reader `$K/reader.md` with {IDS}, {JOB}, {OUTFILE} filled in. Use a fresh job folder.
  Keep earlier verdicts and `plan.jsonl` out of the reader's context. Any supporting hand returns
  observations to the assigned reader. Only the final reader writes each evidence record. When
  reading directly or taking back a failed item, the lead becomes its reader first. Write
  `rows/lead.jsonl` and `notes/<id>.md` using reader.md. Replace a retried record, never append
  a duplicate. Include failed attempts even when unread. Answer stand-alone CEO text questions
  in the reply outside items.tsv. Keep notes attached to actual links with their source.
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

**Told one at a time, in this order:** the link and his note · what it is · how good its result really is · what we
already have · what we take and where it goes · one question with a recommendation. The next on his word.

**A working thing is used; a better one is built only when it pays** (his order, 2026-12-07). When a link
shows a repository or tool that works well and is free, the design uses it as it is. We build our own only
when it is poor, or wants money (we do not pay; we build the better one), or ours would clearly be better —
and that is weighed in time, quota and quality, with the weighing written down.

Before recommending, check the question and your proposed method separately. In this checkout use
`python3 -B tools/scripts/ops/dxb_project_memory.py --proposal` with a JSON object on stdin containing
`question` and `proposal`. Follow relevant pointers to current records for both the holding and its
construction. A missed match or timeout does not establish absence. Search the relevant subjects
and related decisions directly when needed.

The lead alone evaluates each item at high (xhigh for complex design, per dxb-team3). Form your own
assessment from the evidence before seeing anyone else's judgement. No reader score, recommendation,
second judge or referee round. Independent checks of a resulting implementation still apply.
<!-- CEO-OK: watch-links-opus-reads-fable-judges-2026-11-11 -->

For a workbook, the lead personally writes one decision in `$J/plan.jsonl` for every read item. Keep the original string
`id`. Supply integer scores from 0 to 3 (none, minor, material, strong) and explain each separately:
`holding_puan` / `holding_neden`, `teknoloji_puan` / `teknoloji_katki`, `gelir_puan` / `gelir_katki`,
`oturum_puan` / `oturum_neden`. Include `zaten_var`, `tahta` and `oneri` (Kur, Dene, Araştır, İzle,
Gerek yok). State what already exists and what remains unproven. For action include `plan` (first
trial and measure), `nerede`, `kim`, `onay`, `risk` and optional numeric `sira`. Partial scores appear in amber. Use Turkish for workbook
values. If the evidence is partial, qualify the conclusion. If unreadable, preserve the reader's
failure record, omit that decision and leave scores blank. Never turn a missing decision into zero.
Use a new job folder for this format. Keep historic reviews unchanged.

## 4. Give it to him

Many links → a new tab in his ONE workbook, never a new file <!-- CEO-OK: new-links-a-dated-tab-in-his-one-workbook-2026-10-19 -->,
every link scored and explained for technology and for revenue <!-- CEO-OK: link-tabs-carry-technology-and-revenue-2026-10-19 -->:
the master is `library/watch-links/2026-10-08-whatsapp/turbo/Excel-turbo.xlsx` (committed), his
copy `~/Desktop/İNCELEMELER/Excel-turbo.xlsx`. In this order — his unsaved edits are never overwritten:
(1) while `~/Desktop/İNCELEMELER/.~lock.Excel-turbo.xlsx#` exists his LibreOffice holds the file — ask him to save
and close it, and wait; (2) compare the two (`sha256sum`): if his copy differs it holds his edits — stop and ask
him; (3) note his copy's hash, then `<venv>/bin/python -I "$K/xlsx.py" "$J" <master> "<dates> <title>"` (the tab
named like "Ekim 9-15 linkleri", ≤ 31 characters) and commit; (4) right before copying the master over his copy,
check again that no lock file exists and his copy's hash is the one noted — if not, stop and ask him; then copy,
`SendUserFile`, and a short word in Turkish: how many, which few are worth acting on, what waits on his
yes. A new file (`xlsx.py "$J" <file.xlsx>`, no tab name) only when he asks for one.
A few links → answer in the conversation, plainly. Nothing is installed or started without his word.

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
