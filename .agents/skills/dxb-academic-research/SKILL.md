---
name: dxb-academic-research
description: Use when he says "derin araştır" or asks for an academic or long study — the seven-layer research: sub-questions, seven platform hunters, evidence rows, counter-evidence and second-source rounds, an audited report page. Ordinary research is dxb-research.
---


# DxB Academic Research — the long study

Opened when he says "derin araştır" or asks for an academic or long study (his word, 2026-12-01). Ordinary
research is `Skill("dxb-research")`; its tool list, `.agents/skills/dxb-research/TOOLS.md`, is the same toolbox.
Every path below is in the dxb-research folder.

You do the research. This file only tells you which tool reaches which platform and how what you find
stays. Read only: never like, comment, follow, post, share or message — the accounts are his. Nothing
opens on his screen: browser-backed reads run in the hidden Chrome that carries a copy of his sessions.

```bash
S="/home/dxb/DxB Global OS/.agents/skills/dxb-research"; export PATH="$S/bin:$PATH"   # opencli -> hidden Chrome
```

## The run

- **The fleet** — seven hunters,
  one per platform group, on the model and level of the roster's `research-hunter` (`dxb-team3/seats.json`), each reading EVERY address of its
  platforms and accounting for the unread:
  `bash "$S/fleet/fleet.sh" <outdir> --q "<3-6 words>" [--q "<another phrasing>"] [--dert <his-words.txt>] [--writer-timeout S] [--no-split] [--shape karsilastirma|pazar|profil|karar] [--no-audit]`.
  Its numbers are defaults you set by the question — a hunter's clock `--timeout` (600 s), `--rounds` (3),
  `--claim-cap` (20), `--crowd-cap` (40), `--sub-questions MIN-MAX` (3-6), `--split-effort` and `--audit-effort`
  (low), and each stage's own clock (`--split-timeout`, `--claim-timeout`, `--writer-timeout`): how long and how
  wide a question is worth is your judgement; no number here is a ceiling.
  It opens the ground, turns it into evidence rows, launches the hunters, counts the crowd, and prints
  the coverage table; its writer step then drafts `answer.md` from the rows (below), two claim rounds
  follow — `karsi` hunts counter-evidence for every verdict-carrying claim, `bosluk` a second source for
  every single-source claim — and the writer folds what they found into the final answer.

**Both sides, every time** <!-- CEO-OK: research-claude-web-and-toolbox-together-2026-10-15 -->: on either road a
search uses Claude's own WebSearch/WebFetch AND this toolbox, never one alone, and a number found on one side is
checked on the other — the official page settles a disagreement. Measured 2026-10-15 on five questions, judged
blind: both together 23/25, Claude web alone 21, the toolbox alone 21.

**ChatGPT researches beside us** (his standing word, 2026-11-07 <!-- CEO-OK: research-chatgpt-side-every-time-2026-11-07 -->;
scoped on his word of 2026-11-16 <!-- CEO-OK: section-e-his-rules-fixed-2026-11-16 -->): on every academic study, and on an ordinary research when the
fact carries a decision — a price he will pay, a date he will act on; a plain fact is checked on both sides of
our own (above) and opens no tab. The session itself asks ChatGPT — his own ChatGPT at chatgpt.com, in his Chrome, through the
`mcp__claude-in-chrome__*` tools: a new tab of its own, a new chat, the question beginning "Search the web for this."
and asking for a source URL beside every claim, sent at the start so it searches while we hunt; its answer is read
with `get_page_text` once it stops writing, and the tab is closed. **Never Codex** for research (his word: *"Kodeksle
alakası olmaması lazım"*). Its answer is set beside ours before the page is written: what both found stands
stronger, what only one found is checked at its own source, a contradiction is named to him. The page says which
side found what. He never has to ask for it. Chrome closed or the extension not connected → say so in the answer,
never skip it silently. Nothing of the holding's own names or unreleased work goes into the question.

## Where to look
The tools, grouped with their equivalents and today's commands, are in `.agents/skills/dxb-research/TOOLS.md` —
one list for both skills. The hunters are handed the fleet's own `fleet/ARSENAL.md`.

## What you find stays — evidence rows, written by the fetcher

Every quote lives in `<outdir>/evidence.jsonl`, one row per quote, with an id `L0001…`. The fetcher
writes the row; you only choose the quote and cite the id — a quote that is not in the fetched body
cannot become a row, so a quote on the page always comes from a body the fetcher brought (the run
folder is the hunters' own, so the guarantee is the interface, not a wall). A post whose body the sweep
already brought carries it from the start (X); Reddit's search gives addresses, and `fetch` opens each thread and its replies.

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
On the deep road the fleet's writer step writes `<outdir>/answer.md` — the roster's `research-writer`, from the rows the
hunters left (on by default; `--no-write` skips it, `--write-only <outdir>` runs it alone). Before the field, `scripts/split.py` cuts his question
into its sub-questions (`ALT SORULAR` in question.txt; each a `## S1 — ` section with its own counts; `--no-split`) and names the
research type — karşılaştırma · pazar levhası · profil · karar — whose skeleton (`fleet/shapes/<type>.md`) the writer fills as `## Şekil — …`
first under the numbers, the page saying `rapor tipi: … · kaynak: model | CEO | kural`; his one word `--shape <type>` overrides it; after the final answer,
`scripts/audit.py` — the roster's `research-checker`, another model that never saw the writer — reads every claim against its rows, inline, corrects or removes it (the page lists
both; `!! DENETLENMEYEN İDDİA` + exit 1 when a claim went unread; `--no-audit`). The page's shape:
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
  `library/answers/<YYYYMMDD-HHMM>-<slug>/`.
