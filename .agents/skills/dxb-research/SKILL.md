---
name: dxb-research
description: Use when a question needs the outside world — a tool, product, company, market, rival, technology, price or trend, or what people really say about something. A toolbox, not a procedure — you research yourself, reach every platform where people talk with the commands below, keep what you find as evidence rows, and answer like Perplexity — the answer first, the source beside each claim, in front of him at once.
---

# Research — the toolbox

You do the research. This file only tells you which tool reaches which platform and how what you find
stays. Read only: never like, comment, follow, post, share or message — the accounts are his. Nothing
opens on his screen: browser-backed reads run in the hidden Chrome that carries a copy of his sessions.

```bash
S="/home/dxb/DxB Global OS/.agents/skills/dxb-research"; export PATH="$S/bin:$PATH"   # opencli -> hidden Chrome
```

## Two roads — you choose, nobody asks him

- **Quick** (a fact, a price, a date): you + the sweep or one platform command below +
  `bash "$S/scripts/ask.sh" "<3-6 words>" <outdir>`. Page at once.
- **Deep** (what people think, a comparison, a market): the fleet — seven hunters,
  one per platform group, Opus 5.5 · low (his word, 2026-09-26), each reading EVERY address of its
  platforms and accounting for the unread:
  `bash "$S/fleet/fleet.sh" <outdir> --q "<3-6 words>" [--q "<another phrasing>"] [--dert <his-words.txt>] [--writer-timeout S] [--no-split] [--shape karsilastirma|pazar|profil|karar] [--no-audit]`.
  Its numbers are defaults you set by the question — a hunter's clock `--timeout` (600 s), `--rounds` (3),
  `--claim-cap` (20), `--crowd-cap` (40), `--sub-questions MIN-MAX` (3-6), `--split-effort` and `--audit-effort`
  (low), and each stage's own clock (`--split-timeout`, `--claim-timeout`, `--writer-timeout`): how long and how
  wide a question is worth is your judgement; no number here is a ceiling.
  It opens the ground, turns it into evidence rows, launches the hunters, counts the crowd, and prints
  the coverage table; its writer step then drafts `answer.md` from the rows (below), two claim rounds
  follow — `karsi` hunts counter-evidence for every verdict-carrying claim, `bosluk` a second source for
  every single-source claim — and the writer folds what they found into the final answer. You write it
  yourself only for a quick question.

**Both sides, every time** <!-- CEO-OK: research-claude-web-and-toolbox-together-2026-10-15 -->: on either road a
search uses Claude's own WebSearch/WebFetch AND this toolbox, never one alone, and a number found on one side is
checked on the other — the official page settles a disagreement. Measured 2026-10-15 on five questions, judged
blind: both together 23/25, Claude web alone 21, the toolbox alone 21.

**ChatGPT researches beside us** (his standing word, 2026-11-07 <!-- CEO-OK: research-chatgpt-side-every-time-2026-11-07 -->;
scoped on his word of 2026-11-16 <!-- CEO-OK: section-e-his-rules-fixed-2026-11-16 -->): on the deep road every time, and on the quick road when the
fact carries a decision — a price he will pay, a date he will act on; a plain quick fact is checked on both sides of
our own (above) and opens no tab. The session itself asks ChatGPT — his own ChatGPT at chatgpt.com, in his Chrome, through the
`mcp__claude-in-chrome__*` tools: a new tab of its own, a new chat, the question beginning "Search the web for this."
and asking for a source URL beside every claim, sent at the start so it searches while we hunt; its answer is read
with `get_page_text` once it stops writing, and the tab is closed. **Never Codex** for research (his word: *"Kodeksle
alakası olmaması lazım"*). Its answer is set beside ours before the page is written: what both found stands
stronger, what only one found is checked at its own source, a contradiction is named to him. The page says which
side found what. He never has to ask for it. Chrome closed or the extension not connected → say so in the answer,
never skip it silently. Nothing of the holding's own names or unreleased work goes into the question.

## Where to look — one command per platform

| Platform | Command |
|---|---|
| Everything at once (40 channels, seconds) | `bash "$S/scripts/sweep.sh" "<3-6 words>" <outdir> --tier max --pages 8` |
| Web | WebSearch · `bash "$S/scripts/mcpx.sh" tavily\|parallel\|youcom\|firecrawl "<q>" 10` · spare, by name only: `octen` · Exa is set aside on his word, 2026-11-30: "Bitmişse kenara koyun, atın ya. Bir daha da gelmesin önümüze." |
| Google | `opencli google search "<q>" -f yaml` · `python3 "$S/scripts/hidden.py" google "<q>"` (Google itself is not read signed-in; it falls to Startpage, then Brave, by design) |
| Google Maps (places, ratings, review counts) | `python3 "$S/scripts/maps.py" "<q>" [--limit N] [--json]` |
| X | `opencli twitter search "<q>" -f yaml` · a thread: `opencli twitter thread <url> -f yaml` |
| YouTube | `opencli youtube search "<q>" -f yaml` · `opencli youtube transcript <url> -f plain` · `opencli youtube comments <url> --limit 100 -f yaml` |
| TikTok | `opencli tiktok search "<q>" --limit 20 -f yaml` |
| Instagram | posts on a topic (signed in): `python3 "$S/scripts/hidden.py" read "https://www.instagram.com/explore/search/keyword/?q=<url-encoded q>" --wait 4` (carries `/p/…` links; `opencli instagram search` answers 404 since 2026-11-30) · an account's post links: `hidden.py read https://www.instagram.com/<user>/ --wait 6` (the envelope carries `/p/…` and `/reel/…`) · a post: `python3 "$S/scripts/hidden.py" read <post-url> --text --wait 4` · find by topic: WebSearch "site:instagram.com <q>" |
| Facebook | `opencli facebook search "<q>" -f yaml` · a post: `hidden.py read <url> --expand 'See more' --text` |
| LinkedIn | people: `opencli linkedin people-search "<q>" --limit 10 -f yaml` (each call counts against LinkedIn's monthly search limit — few, not a loop) · a profile: `opencli linkedin profile-read --profile-url <url> -f yaml` · a company: `hidden.py read https://www.linkedin.com/company/<name>/ --text` · someone's posts: `hidden.py read https://www.linkedin.com/in/<handle>/recent-activity/all/ --text` · posts on a topic: WebSearch "site:linkedin.com/posts <q>", read: `hidden.py read <url> --text` · `opencli linkedin company` and `posts` returned nothing on 2026-10-13 (opencli's layout drift; the pages read fine) |
| Reddit | search (signed in): `python3 "$S/scripts/hidden.py" read "https://www.reddit.com/search/?q=<words+joined+by+plus>" --text --wait 5` — `opencli reddit search` is closed since 2026-11-30 (Reddit answers its JSON door with "Blocked") · a thread in full: `opencli reddit read <url> --limit 100 --depth 10 --replies 50 --expand-more true --expand-rounds 5 -f yaml` |
| Reddit, people counted | `bash "$S/scripts/crowd.sh" urls.txt <outdir> --workers 6` — the only real head-count |
| Hacker News | `opencli hackernews search "<q>" -f yaml` · `opencli hackernews read <url> -f yaml` |
| Quora | `hidden.py read <url> --text` |
| GitHub | `gh search issues "<4 words>" --json title,url,state,createdAt` · `gh search repos "<q>"` |
| Chinese | `opencli zhihu\|rednote\|bilibili search "<q>" -f yaml` (Xiaohongshu is `rednote`; `xiaohongshu search` returns nothing) · Weibo waits on his own sign-in (it takes a phone, not Google) |
| A page that refuses | `python3 "$S/scripts/fetch.py" <url>` — tries its fourteen doors in order — Obscura fourth, right after the plain read |
| A walled site you must act in — its search box, clicks, scrolling, result pages | `camofox open <url>` → the page with `[eN]` refs, then `camofox type\|click\|scroll\|links\|snap\|close <tab> …` (`camofox help`); a hidden browser of its own, not his Chrome. A sign-in: `camofox login <url>` puts the page on his screen and he signs in. What it reads and what refuses it: `.planning/research/study-cards/camofox-browser.md` |
| Many pages at once, fast, with their JavaScript run — a list of sites, a directory, prices | `obscura fetch --stealth <url> --dump markdown\|text\|links` for one page (`--eval "<js>"` returns a value from it); `obscura scrape --stealth <url> <url> …` for many in parallel (`--concurrency 10`, JSON out). A small browser of its own, no Chrome and no window: 30 pages in about 10 s at `--concurrency 10`, about 750 MB at peak. Measured 2026-11-18: it walks sites without Cloudflare (shops, Zillow, LinkedIn's public pages, Reddit with `--stealth`), and refuses every Cloudflare challenge, Google, G2 and client-rendered apps — those stay camofox's, or `fetch.py`'s for one page. Leg: `.planning/board-rows/B30.md`. |
| Video subtitles, PDF | `yt-dlp --write-auto-sub --skip-download <url>` · `pdftotext -layout f.pdf -` |

## What you find stays — evidence rows, written by the fetcher

Every quote lives in `<outdir>/evidence.jsonl`, one row per quote, with an id `L0001…`. The fetcher
writes the row; you only choose the quote and cite the id — a quote that is not in the fetched body
cannot become a row, so a quote on the page always comes from a body the fetcher brought (the run
folder is the hunters' own, so the guarantee is the interface, not a wall). A post whose body the sweep
already brought carries it from the start (X, Reddit); `fetch` opens the thread and its replies.

```bash
python3 "$S/scripts/evidence.py" from-ground <outdir>                      # the sweep's raw files -> rows
python3 "$S/scripts/evidence.py" list <outdir> --platform x                 # every address of a platform: id · url · title · liveness
python3 "$S/scripts/evidence.py" list <outdir> --platform x --no-body       # only those with no body yet (skip blocked / dead)
python3 "$S/scripts/evidence.py" fetch <outdir> --url <url> --print         # read a body; a closed door is recorded
python3 "$S/scripts/evidence.py" add <outdir> --url <url> --quote "<verbatim>" [--author A --date D]   # -> L0042
python3 "$S/scripts/kapsama.py" <outdir> --answer <outdir>/answer.md        # the coverage table, ten columns + RECONCILED + İDDİA + KANIT + DENETÇİ + ALT SORU
```

## How to work
- **The hands you open carry the whole toolbox.** A research hand is opened as `general-purpose` (model opus):
  the `helper` type has no WebSearch/WebFetch, and on 2026-11-30 four hands opened that way left Claude's own web
  search unused for a whole round — he caught it. Hand them this table and the rule "both sides, every time".
- **The sweep runs in the session's own background**, never inside a hand: the cost gate stops a hand's wait
  at 4 minutes (the dxb cost gate in his home hooks, rule 6) and a full sweep can take longer. Start it as the
  research opens; hand its raw folder to the hands.
- **A tool that fails is worked on, not passed over** (his word, 2026-11-30): the cause is found, another road
  tried, and what still fails is named with its cause. Measure the engine with `probe.sh` before the hands start.
- Go where the subject lives. For what people think: X, Reddit, YouTube, TikTok, LinkedIn, HN and the
  other languages — every one that can hold the answer. What you gather goes into rows, not into memory.
- Short queries (3–6 words), never his sentence. Many calls in parallel. A tool that answers nothing
  twice is dead for this question: move on, the coverage table says so.
- Never type the holding's own names, unreleased work or a secret into a search box. External cost is $0
  (the hunters run on his subscription).
- **Licences are settled** (his standing rule, 2026-11-07 <!-- CEO-OK: licence-word-standing-rule-2026-11-07 -->): every open-source
  tool or model (non-commercial weights, AGPL, unclear terms) and every platform is treated as licensed for the holding's
  work, client work included. Never write it as a blocker, a risk line or a question to him — in an answer, a report,
  an Excel row or a reader's brief. Judge on quality, speed, cost and fit. Money out, contracts, identity steps and
  the Islamic boundaries stay at his gate; a real person's voice or face without consent stays an ethics line.
- Is the engine working today? `R="$S/scripts"; bash "$R/probe.sh"` — one line per channel, the closed ones named.

## The answer — like Perplexity, in the CEO's shape
On the deep road the fleet's writer step writes `<outdir>/answer.md` — Opus 5.5 · medium (measured ≥ high, 2026-09-27), from the rows the
hunters left (on by default; `--no-write` skips it, `--write-only <outdir>` runs it alone). Before the field, `scripts/split.py` cuts his question
into its sub-questions (`ALT SORULAR` in question.txt; each a `## S1 — ` section with its own counts; `--no-split`) and names the
research type — karşılaştırma · pazar levhası · profil · karar — whose skeleton (`fleet/shapes/<type>.md`) the writer fills as `## Şekil — …`
first under the numbers, the page saying `rapor tipi: … · kaynak: model | CEO | kural`; his one word `--shape <type>` overrides it; after the final answer,
`scripts/audit.py` — an Opus that never saw the writer — reads every claim against its rows, inline, corrects or removes it (the page lists
both; `!! DENETLENMEYEN İDDİA` + exit 1 when a claim went unread; `--no-audit`). For a quick
question you write it yourself, the same way — in Turkish, from the rows only:
- The first 1–2 sentences ARE the answer. Then the number that carries it (count, share, denominator).
  Then what would change it and whether that was looked at. Contradictions left standing are named.
- Every claim carries its row: `… [L0042]`. No address, no quote text in the answer — the page prints
  the quote, the author, the date and the address from the row. A number of people is a count only when
  `crowd.sh` counted it; anything else says "about". A comparison is a table.
- **Beside every claim, the count** (his order, 2026-09-26): how many rows say so, of how many read —
  `9 of 16 X posts` — with the strongest two as the examples; the rest are not dropped. The page adds
  the claim ledger's three numbers (`scripts/claims.py`): `(3 satır · 3 bağımsız kaynak · 3 karşı)` —
  rows, independent sources (a distinct author, else a distinct address), counter rows; a claim's
  counter-evidence is written on its line as `[A] ↔ [B]`. **Under the page, one section per platform**
  (X, YouTube, Reddit …) listing EVERY row the hunters brought there as an openable address with its
  author and quote, long ones shortened — so he can browse the 130.
- Then `python3 "$S/scripts/render.py" <outdir>/answer.md --evidence <outdir>/evidence.jsonl` writes
  `final.html` (and `final.md`) from the rows: the verdict on top, the three numbers beside every claim
  (one source only in the warning colour; a row its hunter judged no evidence struck through, counted in
  nothing), "İddia defteri" (the claim ledger as a table), a quote card for every cited row, "Nereye
  bakıldı" (the coverage table) and the per-platform drawer.
- Publish `final.html` as a designed Artifact through the Artifact tool and put it in front of him
  **at once**. No question first, no "md mi sayfa mı" (his word, 2026-09-26). Nothing is saved to the
  repository unless he says **"kaydet"**: then copy `final.html`, `final.md` and `evidence.jsonl` to
  `.planning/research/answers/<YYYYMMDD-HHMM>-<slug>/`.
