Open the construction door first — `Skill("dxb-team3")` — then the research door — `Skill("dxb-research")` — and read both whole. Then this note.

# Hand-over — the research engine that never stops

Written 2026-11-30 about 22:20 by session 8c1c1850 (Opus 5.5). That session redid the Outlet Euro research and repaired several research roads. Its context passed half, so this job is yours, in a session of its own.

**How he is spoken to.** Every reply opens with "Muhittin Bey". Write to him in warm, short, plain Turkish. Leave out file names and tool names; explain each thing through one concrete example. He is on his phone, away from the machine.

## His words of this job (2026-11-30 evening, verbatim)
- "Araştırma araçları tamamıyla en güzel şekilde çalışmalı. Çalışıyorsa bir çalışıyor, bir çalışmıyor. Gidiyorsunuz, veriyorsunuz. Yapılamadı. Bununla çalışmadı. … Ya kardeşim o araçları biz koyduk. Çalışıyorsa çalışıyordur yani. Çalışmıyorsa çalıştırın onu ya. Yani biz bunu holdingde kullanacağız. Öyle atıl bir bozuk bir şeyi niye kullanalım ya?"
- "Holdingde bütün araştırma araçları kullanılacak ya. Cloud web aramadan tut diğer hepsine. Google'dan araştırma."
- "Bu Tell We Firecrawl Ucom ücretsiz hesap gerekiyor. Ya biz bunları açtık zaten ya. Ya bana bir daha gelmeyin. … Bunun bir çözümünü bulun. Gidin ne yapın ne edin. Araçları kullanın ne yüklemişsek ne varsa. … Her seferinde ben bunu mu yapacağım? Telefonla giriş gerekiyor."
- "Bu gerçekten holdinge böyle hiç durmayacak. Ha, şu çalışmadı, bu işte bizi reddetti, şu bizi kapattı. Böyle bir şey olmayacak, olmamalı. Bunun için ne gerekiyorsa düşünülmeli mühendislik olarak. O güzel, o şekilde tasarlanmalı. Bizde başka aletler de var ya. Kurulacak aletler de var holdinge. Belki bunun için o aletler kurulup inşaata onlar tarafından da düzeltilmeli."
- Earlier, about why the tools failed: "Biz dosyaları temizledik diye mi o şeyler giremiyorsunuz artık?" The answer is no. This was measured: the hidden Chrome is active and its sessions are signed in (`profile-sync.sh --check`).

## What the job is
Design and build the research engine so that **no single tool failing ever stops a research, and nothing reaches him.** Each platform must have a road that works today plus at least one backup road that is measured. When a road fails, the engine falls to the next one by itself. A health check keeps every road measured and repairs what it can. Only a step that truly needs his hand (an identity step) ever reaches him, and it reaches him once.

This is a dxb-team3 job: plan it with him in plain words first, then build.

## Where each road stands — measured 2026-11-30 21:40-22:10 (`probe.sh` and direct calls)
- **Works:**
  - Claude WebSearch.
  - Parallel. Its keyless mode answered all evening.
  - X, YouTube search, TikTok, Facebook (hidden.py), LinkedIn (hidden.py and people-search), Zhihu, Bilibili, HN, Bluesky, StackOverflow, DuckDuckGo, Jina.
  - Reddit search through `scripts/reddit-search.sh`, the hidden Chrome reading the search page. This is new tonight; `opencli reddit search` is closed by Reddit.
  - Reddit thread reads (`opencli reddit read`). Under load they sometimes failed with "Failed to fetch".
  - `crowd.sh`.
  - Instagram keyword search through hidden.py. `opencli instagram search` answers 404.
  - Xiaohongshu as `opencli rednote search`. `xiaohongshu search` returns nothing.
  - camofox and obscura.
- **Tavily, Firecrawl, You.com: keyless limits spent tonight.**
  - Tavily's limit is monthly, Firecrawl's daily, You.com's hourly.
  - `mcpx.sh` calls all three keyless (see its own header). Only Exa had a key file (`~/.config/dxb/exa.env`), and Exa is now set aside on his word.
  - **He says accounts were opened before.** Find their keys without asking him.
  - My search for key files was refused by a permission rule. Do not try to get around it.
  - Memory `kept-machine-traps-from-the-2026-11-29-cleanup.md`: Bitwarden reads are blocked by the classifier; a secret comes through a drop file or `wl-paste`, never printed.
  - Then wire each key the way exa.env was wired: a 0600 file outside the repo, passed in a header.
  - If no account exists, other roads have to carry their work. That is a design question.
- **Google:** under load, Google's own page asks a captcha. Solving it is forbidden. `hidden.py google` falls to Startpage, which carries Google's results, by design, and it worked. `opencli google search` returns NOT_FOUND.
- **Weibo:** no session. Weibo signs in by phone, not Google, and he will not do it. Find a road that needs no sign-in, for example site-scoped search through Startpage or DuckDuckGo.
- **YouTube transcripts:** `opencli youtube transcript` fails, and `yt-dlp` gets HTTP 429 (with and without the hidden Chrome's cookies). This is probably this evening's volume. Backup to measure: the Gemini API reads video (free key in `.env.daemon`; memory `gemini-api-reads-motion-at-fps-2026-11-04.md`).
- **The sweep (`sweep.sh`):**
  - Its Reddit and LinkedIn channels were repaired tonight.
  - Many of its fallbacks still name Exa, and Exa is set aside.
  - `evidence.py from-ground` ingests nothing outside a fleet run ("no open research run").
  - A full sweep can pass the cost gate's 4-minute limit, which applies inside a subagent. The door now says the session runs the sweep.
- **Research hands:**
  - The `helper` agent type has no WebSearch. The door now says research hands are opened as `general-purpose` with model opus.
  - Subagents cannot write report files; the harness refuses them. The lead saves their final text.

## What was already done tonight (committed)
- `4a21635c`: Exa out of the opening and the door. The opening drops a bullet cut to a bare dash.
- `7e09d36b`: Reddit through `reddit-search.sh` in the sweep, the probe and the door. LinkedIn probed via hidden.py. Exa out of the probe. Hidden-Chrome channels get 60 s in the probe. The test bench stands in for `reddit-search.sh`. The ruler's guard bait moves to the X line.
- `6163b454`: the door's "How to work" now says hands carry web search, the sweep runs in the session, and a failing tool is worked on. Also the Instagram road and the rednote name.
- Research suite 319/319, ruler 18/18 at each commit.

## Do not
- Never try to get around a permission rule or a secret guard. Never print a key.
- Do not solve captchas. Do not sign in to anything for him. Open no paid plan.
- Do not touch the cut's files. Fable's lead of the cut, stage 4, session a0a520e0 (`dxb-global-os-30`), owns:
  - `.claude/CLAUDE.md` and AGENTS.md;
  - the board, the approvals ledger, and the kesim/temel quick folders;
  - the doors dxb-team3, dxb-team2, dxb-verify, dxb-start, dxb-surface, dxb-close-row, dxb-rival-intel, dxb-calisma1;
  - `~/.claude/agents/*`.

  Tell that session what you touch. Run `scripts/governance/sync-codex-mirror.sh` after a door edit and commit its mirrors. Commit by explicit paths; a peer commits at the same time.
- Nothing of the earlier build is opened or drawn on (core boundary, 2026-11-30).

## The Outlet Euro job itself is finished
The paper is on his Desktop, `Outlet-Euro-ve-Ticaret-Ofisi-2026-11-30.md`, with a copy in `.planning/quick/20261130-outlet-euro/KAGIT-TR.md`. Payment is through the holding's Revolut Business. In his words: approved, the Lithuanian company DXB Global, ready. His open answers are the paper's five questions. STATE's 000h names it. Rewrite STATE's three headings when you finish this job.
