# Plan — the research engine that never stops (dxb-research)

## Scope
The research toolbox under `.claude/skills/dxb-research/` (scripts, config/registry.yaml, the door SKILL.md)
and its tests under `tools/tests/research/`. One new local service (a search engine on this machine) and one
user timer. Nothing in the holding's product code; none of the cut's files.

## Measured tonight (2026-11-30 22:20-22:35)
- `probe.sh` printed tavily, firecrawl, youcom LIVE — while a real search on each answered "limit reached"
  (monthly / daily / hourly). The probe calls `tools/list`, not a search. Reddit LIVE at 44 bytes, LinkedIn LIVE at
  9 bytes: it counts a grep hit, not results. **The health check measures the door, not the work.** Root defect.
- The sweep has a fallback cascade (stage 1b) driven by `registry.yaml`; the registry's chains still name Exa in
  13 places, Reddit's probe is the closed `opencli reddit search`, and the cascade runs only inside a sweep —
  a single command (a hand calling `mcpx.sh tavily`) has no fallback at all.
- `hidden.py google`: Google captcha → Startpage "target navigated or closed" → Brave 4 links → reported FAIL.
- Weibo: DuckDuckGo `site:weibo.com` returns Weibo posts today (no sign-in needed).
- YouTube transcript: `yt-dlp` works again (the 429 was the evening's volume); `opencli youtube transcript` fails
  ("Caption URL returned empty response").
- Parallel keyless answers. Keys exist on disk only for exa (set aside), octen (paid spare), nvidia.

## Design
1. **The road book.** `registry.yaml` is rewritten per NEED, not per tool: web search, Google-type results,
   Reddit search, Reddit thread, X, YouTube search, YouTube transcript, TikTok, Instagram, Facebook, LinkedIn,
   Weibo, Xiaohongshu, Zhihu, Bilibili, HN, page reading. Each need has an ordered list of at least three
   roads (at least two that need no key and no account). Each road carries: the command, a REAL probe
   query, a success test that counts results (≥ N result links/rows, not bytes), and its limit class
   (none · hourly · daily · monthly). Exa leaves every chain.
2. **One caller.** `road.py <need> "<query>" [--n N]` walks that need's roads in order; a road marked resting
   is skipped until its reset; each failure is classified from the answer itself (quota · captcha/blocked ·
   timeout · signed-out · empty · broken) and written to a journal; the walk moves on by itself. Output is one
   uniform shape (url, title, snippet, road used). The sweep's stage 1b, the door's table and the hands all call
   through it — no hand ever calls a single tool with no fallback.
3. **The health check.** `health.py` runs every road of every need with its real probe, writes
   `~/.local/state/dxb/research-roads.json` (works · resting until <time> · broken + cause + since), and repairs
   what code can repair: re-sync the hidden Chrome's sessions (`profile-sync.sh`), restart a dead hidden Chrome or
   SearXNG, retry with backoff. A systemd user timer runs it every 3 hours and once at boot. `probe.sh` becomes
   its short form. A need with fewer than two working roads is an alarm for the engineers (the session's opening
   reads it); a road that needs a human sign-in goes into ONE list for him, once, never per research.
4. **The road that cannot run out.** A SearXNG on this machine (docker, 127.0.0.1 only, pinned version), keyless,
   no quota, aggregating Bing, Brave, DuckDuckGo, Mojeek, Qwant, Startpage, Wikipedia. The registry's
   2026-09 exclusion ("its Google leg returns 0") is measured again, not trusted: if its legs answer, it becomes
   the second road of web search after Parallel; if they do not, it is dropped and said. STACK.md is read before
   installing (gotcha §5); it is not Redis, not a job runtime, not an agent framework.
5. **The three free accounts (Tavily, Firecrawl, You.com).** Their keys are wired the way exa.env was — a 0600
   file outside the repo, sent in a header — only if a key is found through a road no rule forbids. The engine
   does not depend on them: they become extra roads, used while their free credit lasts.
6. **Platform repairs inside the road book:** Google → Startpage, Brave (≥ 1 link counts as an answer), SearXNG,
   DuckDuckGo; Weibo → `site:weibo.com` through DuckDuckGo / Brave / SearXNG, the posts read with `fetch.py`;
   YouTube transcript → yt-dlp, then opencli, then the Gemini API reading the video (free key, `.env.daemon`);
   Reddit search → `reddit-search.sh`, then `site:reddit.com` through the web roads; Instagram → hidden.py
   keyword page, then `site:instagram.com`.
7. **Tests (written first).** Fake roads: quota → next road; resting road skipped until reset; a 9-byte answer
   is not LIVE; the classifier reads each real error text met tonight; the registry ruler fails on Exa in a chain,
   a need with fewer than three roads, or a road without a real probe.

## Steps
1. Tests for road.py and health.py (red). 2. road.py + classifier. 3. health.py + the state file + repairs.
4. SearXNG: measure, then install or drop. 5. Rewrite registry.yaml; sweep stage 1b reads the same book.
6. Door table rewritten from the road book; probe.sh short form. 7. Timer. 8. Suite + research ruler; one real
   research run end-to-end with Tavily/Firecrawl/You.com spent, showing the walk.

## Verified by
`pnpm tools:test` (research suite), the research ruler, `health.py` output with every need ≥ 2 working roads,
and a live query per need through `road.py`.

## Risks
- Hidden-Chrome roads queue and slow under load → the walk prefers HTTP roads first, the browser later.
- SearXNG's upstream engines may rate-limit too → it is one road among several, never the only one.
- A platform that changes its page breaks a road silently → the health check counts results, so it shows.

## After the blind audit (Sol, gpt-6.2, high — 6 A, 4 B, 1 C; all taken)
- A1: the road book decides EVERY call, not only the cascade: sweep's first round, ask.sh, single platform calls
  and page reading read the state file and skip resting roads. Claude WebSearch/WebFetch are a need of their own,
  run by the session or hand; their results enter as evidence rows and the coverage table shows if they ran.
- A2: Exa leaves all 23 chains, the first round, fetch.py's chain, mcpx.sh and the fleet's ARSENAL; paid roads
  (octen) refused by the walker. A test proves no request goes to Exa or a paid road.
- A3: each road records its dependencies (hidden Chrome, a provider, the network). Each need keeps two roads that
  share no dependency, proven by cutting one. hidden.py's Google walk stops dying on the first Chrome error. When
  every road is closed the partial result is kept and the need retried later, said in the coverage table.
- A4: four result contracts — search hit, page body, thread with comments, transcript with timestamps — each
  carrying the platform asked, the road that found it and the source actually read.
- A5: a key never sits in a process argument or a URL (curl reads the header from a 0600 file); provider error
  bodies are cut to safe fields. A road that needs a sign-in goes to the engineers' record and the research
  continues on its other roads; he sees it only if no other road carries that platform.
- A6: every free operation in today's door is in the book (Maps, YouTube comments, LinkedIn people/profile,
  GitHub, Quora…). Google's own result, a Google-indexed result via Startpage, and another engine's result are
  labelled apart.
- B1: one verifier per operation, used by both the health check and the real call; "valid but empty" is not a failure.
- B2: one shared budget per provider, a repair lock, atomic state writes; profile repair never runs during reads;
  the timer measured after reboot and sleep.
- B3: Google's failure and Brave's good answer reported apart; a Gemini transcription is marked as generated.
- B4: the research ruler and the Codex mirror move with the schema; acceptance covers one road down, two down,
  all down and back, the timer during a live research, the Exa/paid refusal and no secret in output.
