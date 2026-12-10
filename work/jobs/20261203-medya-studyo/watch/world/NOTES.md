# World piece — two Turkish videos on how a "system's own world" is organised and shown

Written 2026-12-03. English; on-screen text and quotes kept in their original language.

## What was done, exactly
| Item | Done |
|---|---|
| A `wpM7IdjKKYA` (İsa Nurdoğdu, 13:04, uploaded 2026-11-30) | Read the whole transcript (YouTube auto-subs, tr-orig, 365 timed lines). **Watched**: one frame every 3 s over the whole video (261 frames, 22 contact sheets, every sheet read) plus 8 sharp full-size frames. The ffmpeg scene-cut pass found 0 cuts because the edit uses cross-dissolves, so a fixed 3 s grid was used instead. Description read. |
| A's sources | Read the full transcript of the Anthropic talk (AI Engineer, `CEvIs9y1uog`). Read the full transcript of the English video that A is built on (RoboNuggets `IMSYKloMFrE`, see §A2). Read the Boris Cherny YC transcript passages (`qyPCVqFUyDo`). Read a summary of the Anthropic engineering post (WebFetch; the tool paraphrases, so the short quotes below are the only verbatim parts). Checked "Record a skill", skills.sh and grill-me with web searches. |
| B `iJe3c-oD2ic` (Doruk Yalçınsoy, 9:34, uploaded 2026-11-29) | Read the whole transcript (auto-subs, 303 lines). **Watched**: one frame every 3 s (191 frames, 16 sheets, every sheet read), 25 scene-cut frames, and 26 sharp full-size frames and crops from 0:09–2:48, 4:33 and 8:30. Description read. The pinned comment was fetched in full with yt-dlp, because opencli cut it off. The gift repository's file tree, AGENTS.md, README.md and the standard-agent template were read through `gh api`. |
| Files | Transcripts: `watch/world/transcripts/A-wpM7IdjKKYA.subs.txt` and `B-iJe3c-oD2ic.subs.txt`. Frames: `watch/world/frames/A-every3s/`, `A-sharp/`, `B-every3s/`, `B-sharp/`, `B-iJe3c-oD2ic-iJe3c-oD2ic-cuts/`. The videos are in `~/.cache/link-watch/`. |

Tool notes: `watch.sh` timed out twice. YouTube gave `.vtt` subtitles, but the script only looks for `.srt`, so it fell through to Speaches transcription, which is too slow for the 4-minute cap. The timed transcripts were therefore built from the `.vtt` files directly. yt-dlp returned HTTP 429 once on subtitles and succeeded on the next try.

---

# A — "Claude Mühendisleri AI Agent Yapmayı Bıraktı! (Yerine Bunu Yapıyorlar)"

## A1. Topic map (his own chapter list in the description, checked against the transcript and frames)
| Time | Topic | What stands on screen |
|---|---|---|
| 00:00–02:06 | Hook: "Biz artık her iş için yapay zeka ajanları oluşturmayı bıraktık." The computer analogy: model = processor, agent = OS, skills = apps. Promise of "6 levels". Self-introduction. | 0:06 Anthropic slide **"How we used to think about agents"** (Coding / Research / Finance / Marketing Agent, one loop each). 0:09 a mock LinkedIn post: "50 yapay zeka ajanından oluşan ekibimi kurdum". 0:36–0:51 a three-layer stack: MODEL (Gemini/Claude/OpenAI icons), AJAN (Claude Code), SKILL (doc, slides, sheet and mail icons). 1:00 the Anthropic page **"Introducing Agent Skills"** with "Date October 16, 2025", overlaid with "KAS 2026". 1:24–1:30 "Claude Code · sistem talimatı" document shrinking, "-%80". 1:42 a staircase graphic "6 SEVİYE". 1:51–2:03 an ad for his company Operiqo ("130+ şirket", "17+ sektör", "1.500+ öğrenci"). |
| 02:07–04:47 | Why one agent plus skills: the folder, SKILL.md, the three layers, "skill max", open standard | 2:12 a mock post: "Yüzlerce ajandan oluşan filomu yönetiyorum". 2:18–2:21 **b-roll from Anthropic's "Tips for building AI agents" (2025-02-13), captioned "Barry Zhang · Anthropic"**. 2:30 one Claude Code agent with code, web, doc, mail, chart and megaphone tools. 2:42 "100" grey workers vs "A+" four agents each with a briefcase. 2:54 the Anthropic slide **"Skills are just folders"**: `anthropic_brand/ ├ SKILL.md ├ docs.md ├ slide-decks.md └ apply_template.py`, credited "Barry Zhang · Anthropic, AI Engineer (Ara 2025)". 3:00 a SKILL.md mock with frontmatter `ad: teklif-hazirla` / `açıklama: Görüşme notlarını tek sayfalık teklife çevirir.`, both lines highlighted. 3:09 the tag on the toolbox shows the name and description. 3:12–3:15 the agent scans five toolboxes and one lights up. 3:18–3:21 inside the box: "Adımlar · Örnekler · Şablonlar". 3:24–3:48 the "3 katman" stack: SKILL / AGENT HARNESS (Claude Code + "Sistem kuralları" + CLAUDE.md + "Hafıza") / MODEL. 3:36–3:42 the prompt "Bu haftanın içerik planını çıkar" with arrows to "Sistem kuralları" and CLAUDE.md. 4:00–4:03 a folder tree: `Pazarlama/ Muhasebe/ İçerik/ Satış/`, each with `CLAUDE.md` and `hafıza` (the pattern being replaced). 4:06–4:09 "ikinci beyin" folder, "595.200 dosya". 4:12 the words "Skill max". 4:30–4:33 ChatGPT, Cursor, GitHub Copilot, Codex, "70+ platform". |
| 04:47–05:45 | Level 0 (write SKILL.md by hand, "KİMSE ÖNERMİYOR") and Level 1 (Skill Creator) | 5:03 **real GitHub page `github.com/anthropics/skills` → `skills/skill-creator/`**, with folders `agents, assets, eval-viewer, references, scripts`, files `LICENSE.txt, SKILL.md`, last commits 7–9 months old. The left tree lists the other official skills: `academy-guide, algorithmic-art, brand-guidelines, canvas-design, claude-api, discernment-nudge, doc-coauthoring, docx, frontend-design, internal-comms, mcp-builder, pdf, pptx, skill-creator`. 5:06 the prompt "Bundan sonra senden ne zaman yeni bir skill istesem, direkt s[kill-creator kullan]". 5:12 "Doğru klasör yapısı · Net ad ve açıklama · Anthropic'in önerdiği format". 5:18–5:27 "Görüşme notlarımı ya da toplantı transkriptlerimi tek sayfalık teklife çeviren bir skill yap." with `teklif_1.pdf … teklif_3.pdf` attached and "İşte en iyi 3 teklifim, düzenini ve tonunu aynen al." 5:30 the result: `teklif-hazirla/ SKILL.md ornekler/ teklif_1.pdf`. 5:33–5:42 the limit: you rarely know beforehand which skill you need ("Buna dikkat"). |
| 05:45–06:50 | **Level 2 "Skillify"**: do the job once together, then turn the chat into a skill | 5:51–5:54 "Bu teklifi birlikte hazırlayalım." then a correction "Başlığı kısalt, fiyatı en sona koy." 6:00–6:03 "Bu işi şimdi seninle bir kere yapacağız. Adımları ve verdiğim her düzeltmeyi takip et. Bitince bunu skill-creator'[la skill'e çevir]". 6:09 "STAJYER" with "Teklif · taslak 1". 6:12–6:18 tags "Onaylandı · Fiyat en sonda · Başlık kısa · Ton doğru" are pulled into the toolbox, then "KALICI". 6:21 "2. KULLANIM — Yeni istisna: indirimli müşteri". 6:27–6:30 Claude Code `/animate · videolar için animasyon · skill`. 6:33 "Şöyle yapma". 6:36–6:39 three videos in the same style, ruled with one line. |
| 06:50–07:31 | **Level 3 "Record a skill"**: screen recording plus spoken narration | 6:54–6:57 a Claude window, "+" menu "Dosya ekle · Ekran görüntüsü · **Record as skill**". 7:00–7:03 `tedarikci-paneli.com` with "● KAYIT" and a voice waveform. 7:09 "TASLAK" skill. 7:12–7:15 no plug (no MCP), "PZT PZT PZT PZT" (every Monday). 7:18–7:24 the agent drives the browser, "Kendisi yönetiyor". |
| 07:31–09:11 | **Level 4: skills that contain no steps.** (1) Database skill, (2) brand/artifact skill, (3) definition / one-line skills | 7:33 "Çoğu kişi skill'i hâlâ böyle sanıyor" with "1. Adım 1 / 2. Adım 2 / 3. Adım 3". 7:42 "VERİ TABANI SKILL'İ". 7:51–7:54 `musteri-verisi/ geçmiş siparişler · yazışmalar · müşteri yaşam boyu değeri`. 7:57–8:00 an email "Kime: Ayşe Yılmaz · Siparişiniz hakkında · Merhaba Ayşe Hanım, geçen ay ald[ığınız]". 8:06–8:15 "MARKA SKILL'İ" with colour swatches, "Aa", a layout block and "Yazım kuralları". 8:27–8:33 the skill feeding PDF, REHBER, SUNUM and METİN, "Hepsi senin marka kimliğinde". 8:36 "TEK SATIRLIK SKILL". 8:45–8:48 `/wildcard · sıra dışı fikir`, with the file `wildcard / SKILL.md` reading `ad: wildcard`, `tanım: Benden sıra dışı fikir istediğimde: kalıpların dışına çık, kuralları esnet, beni şaşırt.` 8:54 the note "Seviye 6'da buna geri döneceğiz". 8:57–9:03 "Claude · grill me": "Planım hakkında bana tek tek soru sorarak röportaj yap." → "Tamam. İlk soru: Bu planla kime ulaşmak istiyorsun?" 9:06–9:09 "a skill can be a library or a 3-line file". |
| 09:11–10:05 | Level 5: other people's skills (the Anthropic marketplace, open community lists, skills.sh) and a security check | 9:15–9:18 "ÜCRETSİZ" skills. 9:21–9:24 the claude.com connector and skill directory ("claude.com · resmi skill ve bağlayıcı pazarı"): Google Drive, Gmail, Google Calendar, Canva, Notion, Microsoft 365, Figma, Slack, Atlassian MCP, HubSpot, Asana, Linear; "Top plugins": Frontend Design, Superpowers, Code Review, Context7, Code Simplifier, Playwright. 9:30–9:33 Codex → Claude, Cursor → Claude. 9:39 **skills.sh** (sharp frame): "SKILLS — THE OPEN AGENT SKILLS ECOSYSTEM", `$ npx skills add <owner/repo>`, leaderboard "All Time (1,553,674)": 1 `find-skills` vercel-labs/skills 4.6M · 2 `agent-browser` vercel-labs/agent-browser 1.8M · 3 `hyperframes-cli` heygen-com/hyperframes 1.8M · 4 `hyperframes` heygen-com/hyperframes 1.7M. 9:42–9:45 "skills.sh — benim çalışma düzenime göre tara, en işime yarayacakları öner." 9:51 "O da güvenlik." 10:00 "Bu skill'i bir incele: içinde zararlı bir komut ya da veri sızıntısı…" |
| 10:05–11:42 | **Level 6 "Daha akıllı modeller"**: run without skills now and then; the bell-curve meme; the 80 % system-prompt cut | 10:18 **Boris Cherny, "Claude Code'un yaratıcısı"** (b-roll of a live interview with a hand microphone). 10:21–10:24 "Her ay bir kez" with `hooks / skills` being deleted. 10:27 "Ham model". 10:39–10:45 "Claude Fable · Opus 5.5" with a SKILL "Kurallar" page and an "çıktı kalitesi" bar. 10:48–10:51 side by side "Skill ile" vs "Skill'siz · ham model". 10:57 "Maksimum kapasite". 11:03 `/wildcard`. 11:06–11:12 "sabit stil" vs "özgürlük verilince" (colourful cards). 11:15–11:21 bell curve: "basit → kural yığını → yine basit". 11:27 "eski model / yeni model". 11:33–11:42 "Claude Code ekibi — Claude Code · sistem talimatı — yeni modeller geldikçe — -%80". |
| 11:42–13:04 | His own agent folder and how to convert it | 12:06–12:09 his earlier video's thumbnail "AJAN" with the folder `cati-ajan/ icerik-ajani/ reklam-ajani/ satis-ajani/`. 12:54–12:57 "Yorumlar: Ben de ajan ekibimi skill'lere çev". |

All on-screen screens in A are **his own motion-graphics mock-ups**: Claude chat windows, menus, the record UI, the teklif skill. The only real captured product pages are the GitHub page at 5:03, skills.sh at 9:39 and the claude.com directory at 9:21. The Anthropic material appears as slides at 0:06 and 2:54, a blog-page capture at 1:00, and two b-roll clips at 2:18 and 10:18. Nothing is demonstrated working. He says himself that he "will try" Levels 2 and 3 in the coming days (11:50–12:05).

## A2. The argument, exactly, and where it really comes from

### A is a Turkish re-telling of one English video
**"Anthropic's Engineers Stopped Building AI Agents (Here's What They Build Instead)"** by Jay E / RoboNuggets (YouTube `IMSYKloMFrE`, 16:34, uploaded **2026-11-23**, https://www.youtube.com/watch?v=IMSYKloMFrE). The newsletter version, dated 2026-11-24, is at https://robonuggets.beehiiv.com/p/anthropic-s-engineers-stopped-building-ai-agents. I read the full transcript. A follows it point for point and nearly sentence for sentence:
- the same opening and processor/OS/apps analogy;
- the same "LinkedIn flex of a fleet of hundreds of agents" and "A+ team vs 100 digital employees";
- the same "skills are just folders … the name and description is the label on the toolbox";
- the same three-layer chart, "skill max", "600,000 files" (Jay's own "Robo" workspace) and "70+ platforms";
- the same Level 0–6 with the same examples: consultancy one-page proposal with best past proposals attached; "do it once then skillify it"; the `/animate` skill refined by feedback; record-a-skill for a supplier site without MCP; database skill (purchases, communications, customer lifetime value); artifact skill (brand colours, fonts, layouts used to produce PDF guides); definition skill `/wildcard`; GrillMe; skills.sh by Vercel; check before installing; Boris Cherny and deleting skills; Fable and Opus 5.5; the bell-curve meme; the 80 % system-prompt cut.

Jay even says "which we'll get to on level seven" while showing six. **The "600,000 files" and the `/animate` and `/wildcard` skills are Jay's own setup, not İsa's and not Anthropic's.**

### What "they stopped building agents" means, in the original Anthropic words
Source: **"Don't Build Agents, Build Skills Instead" — Barry Zhang & Mahesh Murag (Anthropic), AI Engineer Code Summit; YouTube upload 2025-12-08**, https://www.youtube.com/watch?v=CEvIs9y1uog (talk page https://ai.engineer/talks/agent-skills). These are the slides A shows at 0:06 and 2:54. Key sentences from the transcript (auto-subs, lightly cleaned):
- "In this talk, we'll show you why we stopped building agents and started building skills instead."
- "We used to think agents in different domains will look very different. Each one will need its own tools and scaffolding … a separate agent for each use case … The agent underneath is actually more universal than we thought. … code is not just a use case but the universal interface to the digital world. After we built Claude Code, we realized that Claude Code is actually a general purpose agent."
- "The core scaffolding can suddenly become as thin as just bash and file system."
- "Who do you want doing your taxes? … the 300 IQ mathematical genius, or … an experienced tax professional? … Agents today are a lot like Mahesh. They're brilliant, but they lack expertise."
- "Skills are organized collections of files that package composable procedural knowledge for agents. In other words, they're folders. This simplicity is deliberate … You can version them in Git, you can throw them in Google Drive and you can zip them up and share with your team."
- **Scripts as tools:** "Traditional tools … have poorly written instructions … the model … can't really make a change to the tool … and they always live in the context window. Code … is self-documenting. It is modifiable and can live in the file system until they're really needed." "We kept seeing Claude write the same Python script over and over again to apply styling to slides. So we just ask Claude to save it inside of the skill as a tool for its future self."
- **Progressive disclosure:** "we want to protect the context window so that we can fit in hundreds of skills and make them truly composable. That's why skills are progressively disclosed. At runtime, only this metadata is shown to the model … When an agent needs to use a skill, it can read in the rest of the SKILL.md, which contains the core instruction and directory for the rest of the folder."
- **Three kinds of skills:** foundational (document skills; Cadence's scientific skills), third-party partner (Browserbase/Stagehand, Notion), and enterprise/team ("Fortune 100s … using skills as a way to teach agents about their organizational best practices and the weird and unique ways that they use this bespoke internal software").
- **Trends:** skills grow more complex ("package software, executables, binaries, files, code, scripts, assets … might take weeks or months to build and be maintained"). "MCP is providing the connection to the outside world while skills are providing the expertise." Skills are built by non-technical people (finance, recruiting, accounting, legal).
- **Architecture:** agent loop + runtime (file system, code) + MCP servers + "a library of hundreds or thousands of skills that it can decide to pull into context only at runtime". New verticals (financial services, life sciences) shipped as "a set of MCP servers and a set of skills".
- **Open problems they name:** "treat skills like we treat software": testing and evaluation ("loading and triggering skills at the right time … measure the output quality of an agent equipped with the skill"), **versioning** ("a clear lineage over time"), and **skills that depend on other skills, MCP servers and packages**.
- **Knowledge packaging / learning:** "a collective and evolving knowledge base of capabilities that's curated by people and agents inside of an organization … when someone joins your team … it already knows what your team cares about." "Anything that Claude writes down can be used efficiently by a future version of itself. This makes the learning actually transferable." "They don't capture everything … Just procedural knowledge." "Claude can acquire new capabilities instantly, evolve them as needed, and then drop the ones that become obsolete." "Our goal is that Claude on day 30 of working with you is going to be a lot better than Claude on day one."
- Closing analogy: models = processors, agent runtime = OS, skills = applications. "So we think it's time to stop rebuilding agents and start building skills instead."

### Supporting Anthropic document
"Equipping agents for the real world with Agent Skills" — Barry Zhang, Keith Lazuka, Mahesh Murag, Anthropic Engineering, **2025-10-16**, https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills. Read through a fetch tool that paraphrases, so only the short quotes are verbatim.
- Definition: "A skill is a directory containing a SKILL.md file that contains organized folders of instructions, scripts, and resources". SKILL.md "must start with YAML frontmatter that contains some required metadata: `name` and `description`."
- Three levels of disclosure: (1) name and description of every installed skill are loaded into the system prompt at startup — "just enough information for Claude to know when each skill should be used"; (2) the whole SKILL.md is read when relevant; (3) the other files are read only as needed.
- Worked example: the PDF skill. SKILL.md points to `reference.md` and `forms.md`; form-filling lives in `forms.md` so the core stays lean; a bundled Python script extracts form fields and runs without its code entering context ("Skills can also include code for Claude to execute as tools at its discretion"; code is best for deterministic operations).
- Development practice: **start with evaluation** (run agents on representative tasks, find the gaps, then build skills); **structure for scale** (split a big SKILL.md into referenced files; say clearly whether a script should be *run* or *read*); **think from Claude's perspective** (watch real use; the name and description decide triggering); **iterate with Claude** (have it write successful approaches and mistakes into the skill; ask it to self-reflect when it goes off track).
- Security: "We recommend installing skills only from trusted sources"; audit dependencies, bundled resources and instructions that reach external networks.

### Level 6 source, in Boris Cherny's own words
**"Boris Cherny: We Cut 80% of Claude Code's Prompt"**, Y Combinator (YC Startup School 2026, interviewer Diana Hu), uploaded **2026-07-27**, https://www.youtube.com/watch?v=qyPCVqFUyDo. From the transcript:
- (3:53) "Every time that a new model comes out, we delete a bunch of the system prompt … something that you did for one model maybe 3 months ago, it just might not translate at all to the next model … a lot of the stuff in the system prompt was correcting for these behaviors that the model should have known … Now, Opus 5 just does it. So, yeah, we deleted 80% of the system prompt." He mentions `--system-prompt` and an undocumented "simple mode" environment variable that drops all system prompts.
- (6:03) **Ablation:** "you delete the entire system prompt and then you bring it back line by line to figure out what is the impact of each individual line … ablation essentially is an eval where you delete things."
- (6:35) "**every 6 months** delete your Claude MD. Delete your skills. Delete your hooks. See what the model does and it might surprise you. And actually for Opus 5, this is something we really do recommend."
- (7:41) Rebuild "piece by piece. The first step is you delete. The next step is you use it. And you don't want to guess what's the instruction that the model needs … you want to run it … see where it fails."
- (9:17–10:23) Evals are kept "until we max out the eval"; build the eval set from where the model struggles in real use.
- (10:23) "hobbling is this idea in AI research that the model is doing something and you're just getting in the way."
- (20:11) "the skill nowadays is less about prompt engineering and more about … give Claude a hard task that seems a little bit too hard. And then how do you make it possible for Claude to verify its work along the way? And the verification I think is probably the single most important thing that people do not get right." (23:24) "fix that either with better prompting or with a skill or if the model's missing context … give it an MCP."

**Corrections to A:** İsa says "her ayda bir" (once a month, 10:21); Boris said **every 6 months**. A credits the 80 % cut to "yeni modeller geldikçe"; Boris ties it to **Opus 5**. A also leaves out Boris's method of putting things back line by line, judged by eval. The b-roll at 10:18 is a live interview with a hand microphone; I did not confirm it is the YC talk.

### Other things A names, checked
- **Agent Skills launch**: 2025-10-16 (the Anthropic page at 1:00 shows "October 16, 2025"). "70+ platforms" and "open standard" are CLAIM ONLY: in Jay's and İsa's words, not checked by me.
- **Skill Creator**: real. It is in `github.com/anthropics/skills/skills/skill-creator` (frame 5:03), with sub-folders `agents, assets, eval-viewer, references, scripts`. Jay gives the install line `/plugin install skill-creator@claude-plugins-official` (newsletter).
- **"Record a skill"**: real per several 2026 reports, which say it shipped in the Claude desktop app (Cowork) on **2026-07-21**. It is started from the "+" button in the composer, or Customize > Skills > Add > "Record your screen". Mac asks for Screen Recording and Accessibility permissions. Do not show passwords during a recording. Sources: the-decoder.com, androidheadlines.com 2026-07, support.claude.com article 12512198. A's own window at 6:57 is a mock-up labelled "Record as skill".
- **skills.sh**: real (sharp frame 9:39), Vercel's skill directory, ranked by installs, installed with `npx skills add <owner/repo>`.
- **grill-me**: real. A short skill by **Matt Pocock** (Jay's auto-subs render it "GrillMe by BadPoka"), MIT licence, installed with `npx skills add https://github.com/mattpocock/skills --skill grill-me`. It interviews the user branch by branch down a plan's decision tree and offers a recommended answer for each question.
- **"Skill max"**, the "600,000 files" and Skillify: Jay's coinages and Jay's workspace. Not Anthropic terms.

### Every concrete structure shown in A (nothing else is shown)
1. `anthropic_brand/` → `SKILL.md`, `docs.md`, `slide-decks.md`, `apply_template.py`. This is the Anthropic slide: one entry file, reference documents read on demand, a script as a tool.
2. SKILL.md frontmatter: `ad: teklif-hazirla` / `açıklama: Görüşme notlarını tek sayfalık teklife çevirir.` The two highlighted lines are the trigger label.
3. `teklif-hazirla/` → `SKILL.md`, `ornekler/teklif_1.pdf`. Examples of best past work stored inside the skill.
4. `skill-creator/` → `agents/ assets/ eval-viewer/ references/ scripts/ LICENSE.txt SKILL.md`. Anthropic's own skill carries its own evaluation viewer and sub-agents.
5. `musteri-verisi/` → `geçmiş siparişler`, `yazışmalar`, `müşteri yaşam boyu değeri`. A skill that is only pointers to data.
6. Brand skill: colours, type, layout and "Yazım kuralları", feeding PDF, REHBER, SUNUM and METİN outputs.
7. `wildcard/SKILL.md`: `ad: wildcard` / `tanım: Benden sıra dışı fikir istediğimde: kalıpların dışına çık, kuralları esnet, beni şaşırt.` A whole skill that is one definition.
8. The replaced pattern: `Pazarlama/ Muhasebe/ İçerik/ Satış/`, each with its own `CLAUDE.md` + `hafıza` (one agent workspace per department). İsa's own: `cati-ajan/ icerik-ajani/ reklam-ajani/ satis-ajani/`. His conversion (12:20–12:52): Anthropic's "red line" is building agents inside an `agents/` folder within one agent's folder and piling everything into one folder. Instead, make separate skill folders: "o alt ajan olarak tanımladığımız şeyleri artık skill demek".

How skills are composed: shown only as the agent choosing one lit toolbox out of several (3:12–3:15) and, in the talk, "skills that orchestrate workflows of multiple MCP tools" plus the future "skills that explicitly depend on … other skills". No example of one skill calling another is shown.

## A3. Comparison table (facts only; the lead does the comparing)
| Element described (who) | What a studio organised this way would hold | What is described as important that a team might easily miss |
|---|---|---|
| One general agent; expertise lives in skills, not in more agents (Anthropic talk) | One production agent/runtime; per-craft skill folders (see §A4) | The talk's reason is that the agent underneath is universal and the missing piece is **domain expertise and consistency** ("consistent execution from a domain expert") |
| Skill = folder, SKILL.md with `name` + `description` (Anthropic) | `skills/<craft>/SKILL.md` | The **description decides whether the skill triggers at all**. It is "the label on the toolbox" (A 3:03), "pay close attention to the name and description" (Anthropic post) |
| Progressive disclosure, three levels (Anthropic) | A short SKILL.md that points to `reference/*.md`, read only when needed | Purpose: "fit in hundreds of skills". A large SKILL.md defeats it; **split it into referenced files** |
| Scripts as tools inside the skill (Anthropic) | `scripts/` per skill: a script the agent keeps rewriting is saved once | **Say whether a script is to be run or read.** Code stays out of context until used. The script comes from watching the agent repeat itself |
| Examples and templates inside the skill (A, Jay) | `examples/` holding the best finished pieces | The examples are the **best past work**, chosen so the skill copies layout and tone |
| Skill Creator (Level 1) | New skills always made through the skill-creator procedure | Anthropic's skill-creator ships its own `eval-viewer/` and `agents/` |
| Skillify: do it once together, corrections become the skill; each new exception is added on second use (Level 2, Jay) | A rule that every correction in a job is written back into that craft's skill | **Corrections captured from the session itself**, not described from memory. Anthropic's version: "have Claude capture successful approaches and mistakes into the skill" |
| Record a skill: screen plus narrated voice, for GUI-only tools with no MCP (Level 3) | Skills for GUI-only tools, recorded once with narration | **Narrate why each click is made**, "like training a new hire". Hide passwords and sensitive data while recording |
| Skills with no steps: database pointers, brand/artifact, one-line definitions (Level 4) | Client data pointer skills; brand packs; definition words (e.g. what "wildcard" means) | A skill can be **one sentence**; definitions free the model instead of constraining it |
| Third-party skills, skills.sh, check before installing (Level 5) | Vetted external skills, then adjusted to house rules | "installing skills only from trusted sources"; audit dependencies, bundled resources and network calls |
| Run without skills periodically; ablate (Level 6, Boris) | A periodic with/without comparison per skill, judged by eval | Boris: **every 6 months** (not monthly); delete then **add back line by line, measured by eval**; old rules written for weaker models "hobble" new ones; the wildcard definition is used to let the model exceed the house style |
| Treat skills like software: tests/evals, versioning, dependencies (Anthropic "open questions") | Each skill with an eval set, a version line and declared dependencies | Named by Anthropic as **not yet solved** in Dec 2025: triggering-time tests, output-quality measurement, lineage over time |
| Verification as the core skill (Boris) | Every production skill paired with a way for the model to check its own output | "the single most important thing that people do not get right" |
| MCP for connection, skills for expertise (Anthropic) | Tool wiring via MCP or connectors; craft knowledge via skills | Shipping a vertical means "a set of MCP servers and a set of skills" |
| Skills as organisational memory: the day-30 vs day-1 goal (Anthropic) | The studio's accumulated craft lives in skills, shared by all sessions | "They don't capture everything … just procedural knowledge"; obsolete skills are dropped |

## A4. What this means for a media studio
**Said or clearly implied by the sources:**
- Brand/artifact skill: colours, type, layout, writing rules, so every output "comes out on brand" (Jay's PDF guides; Anthropic's `anthropic_brand/` with `slide-decks.md` and `apply_template.py`). For a studio, that is **one brand pack per client**.
- Jay's `/animate` skill: one skill for his video animations, refined by every "don't do this" until videos keep one design line. With it, the `/wildcard` definition is used on purpose to let the model break the house style when he wants surprise (A 6:24–6:39, 11:03–11:12).
- Anthropic's slide skill: a styling script Claude kept rewriting was saved into the skill (`apply_template.py`). That is tool wiring as a script inside the craft.
- Record-a-skill for any GUI tool with no MCP (A 7:12–7:24).
- Database skill: pointers to each client's history so outreach is personal (A 7:42–8:03).
- Evaluation: Anthropic's skill-creator carries an `eval-viewer/`; the talk names output-quality measurement as the open problem.

**My extension (not in the sources):** a production house in this scheme would plausibly hold:
- `skills/ad-<category>/` (one per ad category: product hero, UGC phone ad, two-person dialogue, cinematic absurd, …), each with:
  - a SKILL.md (when to use it, beat order);
  - `reference/` (the shot grammar for that category, the ban list, the camera-fault list, the body-micro-movement list);
  - `examples/` (the accepted films and their exact prompts);
  - `scripts/` (prompt assembly, render submission, frame-sheet extraction);
  - `eval/` (a checklist plus with/without-skill comparisons).
- `skills/qc-<check>/` for quality gates (skin texture, hands, motion, lip-sync).
- `skills/brand-<client>/` brand packs.
- Definition skills for studio words such as "filmed not generated" and "wildcard".
- Model or tool skills for wiring each generator.

The seven-point local finding in COMMON.md is a ready-made SKILL.md body for one category. The sources' Level 2 is how such a body is meant to grow: corrections from the accepted take become rules.

---

# B — "2027'den önce ajan konusunu çöz (hediye dahil)"

## B5. Topic map
| Time | Topic | Screen |
|---|---|---|
| 00:00–00:08 | "Nereden nereye geldik": his first agent explainer of about a year ago | His old 2D diagram and the thumbnail "Sanal işçiler - Sosyal Medya Ekibimi nasıl Yapay Zeka'dan yaptım (AI Agent Nedir?)" (17:48, 48 B views, 1 yıl önce): Olena Social Media Manager, Megan Content Opportunity Identifier, Atlas Researcher, Nasir Copywriter, Luna Repurposer, "Flux Lora, Photographer" |
| 00:08–02:10 | **The 3D "Galata Ofis"**: he calls it "işin biraz fantezisi … güzel bir şekilde anlatılabilsin diye sizin için hazırladığım bir arayüz … oturup da burada bir ajanın yürümesini falan kimse beklemez. Gerçekçi de değil zaten." | Overhead, inside and close-up views; a voice chat with "Tasarım Sistemi" (0:48–1:06); walking avatars (1:09–1:45) |
| 01:03–01:47 | "bu bilgisayarımda çalışan 25'ten fazla ajan … bütün burada gördüğümüz ajanlar aslında benim bilgisayarımdaki klasörler, MD'lerden gelen" | Named in speech: CFO (investments), Avukat / WhatsApp agent with legal knowledge "kalktı yürüyor", AI Transformer, Operatör WhatsApp agent; company-representing avatars used in decisions ("Evren"); a model-testing agent that logs model performance and resource use on his devices; YouTube |
| 02:10–02:50 | "Doruk bana göster ajanları gerçekten nasıl göründüğünü": the real folders | macOS Finder and AGENT.md in a Quick Look/VS Code window, opened over the 3D view (2:12–2:39, sharp frames below). 2:42–2:48 back to the terrace; **2:45–2:48 is the frame the CEO showed** |
| 02:50–03:45 | Why: independence from any one AI company, flexible, safe, local, low cost; "klasör bazlı ajan yapısı"; other names ("bilgi merkezi, ikinci beyin, Jarvis, bağlam"); places in a company | Animated slides: "bağımsız · esnek · güvenli · uygun maliyet". "Şirket içinde farklı yerler": SATIŞ-PAZARLAMA (Sosyal medya · Web site · Satış), OPERASYON (Müşteri memnuniyeti), FİNANS (Fatura · Strateji · Yatırım). "25+ ajan · Kimisinde yüzlerce" |
| 03:45–04:28 | Case: the 30 April event | "tahmini 20-30 bin $ eskiden, ajanlar yokken" → "ayda 100 $", "1.000+ canlı katılım"; chain LinkedIn → Web sitesi + form → Video → RSVP, one agent per link. CLAIM ONLY (no artefacts shown beyond mock cards) |
| 04:28–05:30 | Prompt engineering is gone; the "bilgi merkezi" holds the prompts; memory = prompts that improve as they learn; "bana video yap dediğimde bana göre video yapabiliyor … Çünkü becerisi var" | A long-prompt mock (4:33–4:39): "Sen deneyimli bir video editörüsün … Video en fazla 8 dakika sürsün … Başlık için 5 seçenek öner … Marka renkleri: siyah, beyaz, coral. Yazı tipi olarak Futura kullan … Dikey sürüm için 9:16 kadraj hazırla …". Robot "beyin" with `.md` prompts, "öğrendikçe gelişiyor · hafıza"; "video yap" → "Galata ofisi" video file → "beceri". MD folders: Instagram/AGENT.md + `görsel üretim`, `reels kurgu`; Muhasebe/AGENT.md + `fatura kesme`; Proje/AGENT.md + `müşteri yönetimi` → "otomatik içerik" |
| 05:30–06:47 | Architecture in layers: **BEYİN** (Claude / ChatGPT / Qwen / "yerel model" / "ücretsiz" — swappable) · **HARİTA** (`AGENTS.md`: genel bilgi · kurallar · ajanlar · şirket) · **BAĞLAM** ("ajanlar ve skill'ler": youtube, instagram, twitter, visuals; "senin cihazında"; "geleceğe yatırım") · **ARAYÜZ** (= uygulama: Claude app with Opus 5.5, ChatGPT, VS Code) → platformlar · bilgisayar · tarayıcı | Animated diagram |
| 06:47–07:50 | Tokens; subscription vs API ("ulaşım kartı" with weekly limit vs "taksimetre"); "100 dolar … neredeyse 5.000 dolarlık kullanım" (CLAIM ONLY) | Slides |
| 07:50–08:21 | How a request flows: "Bu videoya başlık öner" → Claude → AGENTS.md (map) → the `youtube` agent folder | Animated diagram |
| 08:21–09:07 | How to use it: Claude desktop → Code → new environment → pick a folder. Any model that can work in the folder will do | Real Claude desktop app (Turkish UI) at 8:30–8:57 (see B5.4) |
| 09:07–09:34 | Calls to action: comments, subscribe, free Skool community, webinars, paid mentoring | Slides |

### B5.1 What the product is, who built it, with what
- **Who:** Doruk Yalçınsoy himself ("sizin için hazırladığım bir arayüz"). It is not named or published anywhere I found (one web search, no hit). The gift repository does **not** contain it.
- **What it is:** a 3D viewer over his real agent folders. Title bar: **"Galata Ofis — kulenin seyir katı"** (the Galata Tower's viewing floor). Around 25+ desk-worker avatars on an open stone terrace and an inner round room with arched windows, against an Istanbul/Bosphorus panorama.
- **Engine and library: not shown or said.** The facts the video gives:
  - It runs in a window with an HTML-style overlay UI. The control hint reads "Sürükle: döndür · Sağ tık ya da Shift ile sürükle: kaydır · Tekerlek: yakınlaş · Q E: çevir · Birine tıkla, çift tıkla: takip et".
  - The panorama behind the terrace looks photographic: real ships, cruise liner, city. A photo or HDR backdrop is my inference.
  - The avatars are realistic rigged 3D humans in mixed clothes. On screen they type, lean on a hand, scratch the head, turn, stand up and walk (0:36–1:45, 2:00–2:09).
  - His Claude Code sidebar (8:30) lists sessions titled **"AI-powered FPS game in Istanbul"** and **"Graphics realism improvement"**. That suggests, but does not prove, that the office was built with Claude Code as a web/game scene. Three.js, a game engine, Gaussian splats or generated video cannot be told apart from the video; it looks like a real-time rendered polygon scene, not generated video, because the camera orbits freely and it reacts to clicks.
- **Avatars:** origin not said. There is no lip motion during the voice chat. The avatar at 0:48–1:06 shifts posture slightly ("Seni dinliyor" tag above her).

### B5.2 Every screen of the office, exactly (sharp frames 0:49, 0:55, 1:00, 2:09, 2:15–2:39, 2:48)
- **Top-left:** "Galata Ofis kulenin seyir katı".
- **Top-right status pill:** "● Şu an çalışan ajan yok". Throughout the video no agent is working.
- **Toggles:** "Gün | Akşam | Gece" (only "Gün" is ever selected; evening and night are never shown) and "İçeriden | Yukarıdan" (both used).
- **Floating name tags over desks** (overhead, 2:48): YouTube ("Sana bir soru sordu", with a big "?" bubble), Sosyal Medya, Video Editor, Tasarım Sistemi, Instagram, Twitter, Avukat, LinkedIn, Meta Ads, Etkinlik, Website, Topluluk, Ücretsiz Topluluk, Yatırım, Hermes Core, AI Transformer, Evr[en], AI Operator, Yerel Modeller, Kurs, Ana Asistan, Sekreter, Deniz, [WhatsA]pp, [Üye] Yolculuğu. Inside frames add CFO, WhatsApp, "Yerel Model Lab"/"YEREL MODEL LAB" (a glass room), Üye Yolculuğu, Kurs, Website.
- **Agent card** (opens on click; right panel, 2:03–2:48), e.g. **"YouTube — Video konuları, senaryo, thumbnail, SEO ve yorumlar. Şu an: Sana bir soru sordu. Konsol'da son işi 7 saat önce bitti."** with button **"Konuş"**. The "Tasarım Sistemi" card reads "Görsel kimliğin sahibi: renk, font, motion dili, maskot. Şu an: Seni dinliyor. Konsol'da kayıtlı işi yok." with button **"Sohbeti bitir"**.
- **"Pano · 1 seni bekliyor"** panel (Göster/Gizle):
  - "Seni bekliyor — YouTube · Sana bir soru sordu · 4 gün önce: *GPT-6.1 Sol çağrısını sandbox dışında çalıştırmama izin verir misin, yoksa bu deneme için başlıkları çalışan model mi yazsın?*", with a "Cevabın" field, "Gönder", "Sonucu aç" and "Gerek yok".
  - "Sonuçlar — YouTube · 4 gün önce: **Galata Kulesi başlıkları yazar model engeline takıldı** · GPT-6.1 Sol sandbox içinde çalışmadı, sandbox dışı çağrı reddedildi. · Kural gereği başlıkları başka modelle yazmadım, dosya üretilmedi. · Prompt hazır, izin gelince tek çağrıyla üç başlık çıkar. · 44 sn".
- **Bottom command bar:** "→ Ana Asistan | Bir görev ver, örneğin: yarın için bir Instagram reels fikri | Gönder". When an agent is selected the target changes to "→ YouTube"; during a chat it reads "Sohbet: Tasarım Sistemi | Tasarım Sistemi ile konuşuyorsun: konuş ya da buraya yaz".
- **Voice chat panel:** "● Tasarım Sistemi Bağlanıyor… | Kulaklık kapalı | Bitir", then "Seni dinliyor". The transcript reads:
  - Tasarım Sistemi: "Evet. Buradayım, Galata'nın tepesinde masadayım. Ne var, neye bakıyoruz bugün?"
  - Tasarım Sistemi: "Hmm, tamam, anladım. Siyah ekran yine geldiyse, önce hızlıca kaynağı değiştirip bir kabloyu, bir de ekranın güç durumunu kontrol edelim…"
  - Sen: "Burada bir şey var gibi, hata oldu. Neyse burayı bir keserim yani bu siyah ekran çıktı yine."

  The agent's spoken answer is off-topic (it answered a "black screen" it misheard). He cut the segment.
- **How a task is given:** type in the bottom bar (routed to Ana Asistan or the selected agent), speak to an agent ("Konuş"), or answer a waiting question in Pano. **How a result is shown:** the "Sonuçlar" card per agent, with title, bullets and duration ("44 sn"), plus "Sonucu aç". No task was given live in the video.

### B5.3 The real folders behind it (sharp frames 2:15–2:39)
- **Agent root:**
  - folders: `_archive, _sync, adapters, advisory-board, agents, ekip, journal, knowledge, orchestrator, outputs, scripts, ses-ajani` (and more below the fold);
  - files: `AGENTS.md, CLAUDE.md, CONVENTIONS.md, GEMINI.md, QWEN.md, README.md`.
- **`agents/`:** `instagram, social-media, twitter, video-editor, visuals, youtube`. Only six are visible here; the office shows about 25.
- **`agents/social-media/`:** `AGENT.md, data/, ICERIK_TAKIP.md, inbox/, MEMORY.md, outputs/, RULES.md, scripts/, skills/`.
- **`agents/instagram/`:** `AGENT.md, config/, knowledge/, MEMORY.md, outputs/, scripts/, skills/`.
- **`agents/instagram/skills/`:** `CAPTIONS.md, CAROUSELS.md, eval/, OUTLIER_RESEARCH.md, REELS.md, SINGLE_IMAGE.md, upload-reel.md`.
- **Instagram `AGENT.md`** (copied from frames 2:30 and 2:33):
  - `# Instagram Agent`.
  - "**Üretim sırası (KRİTİK):** fikirden ölçüme her video `knowledge/URETIM_HATTI.md` aşamalarıyla yürür; her video `videos/YYYY-MM-DD_kisa-ad/PROJE.md` ile başlar ve takip edilir. Görsel kararlar `agents/visuals/TASARIM_SISTEMI.md`, dosya yerleri `knowledge/CIKTI_YERLESIMI.md`."
  - `## Mission` "Maximize reach, engagement, and follower growth on Instagram by finding outlier content in the AI/tech niche, creating high-performing Reels, carousels, and single images."
  - `## KPIs` (Metric | Target | Floor | Baseline): Engagement rate >5% / >3% / TBD; Reel reach / followers >3x / >1.5x; Carousel save rate >8% / >4%; Follower growth MoM >10% / >5%.
  - `## Skills`: 1 Outlier Research — Find breakout posts in AI/tech niche; 2 Reels — Script and plan Reels (trial first, then publish); 3 Carousels; 4 Single Image; 5 Captions & Hashtags; 6 Upload Reel — Upload video as Trial Reel via API (direct or n8n).
  - `## Content Types`: Reels (Trial Reels first, publish after validation); Carousels; Single Images (quote cards, data visuals, announcements); Stories — "Doruk handles | NOT in agent scope".
  - `## Input Contract`: `knowledge/STRATEGY.md`, `AUDIENCE.md`, `BRAND.md`, `PHOTOS.md` ("Doruk's photo library with mood tags and CDN URLs"), `journal/`, `MEMORY.md` ("what's worked/failed on Instagram (earned, not pre-filled)").
  - `## Output Contract`: `outputs/YYYY-MM-DD_instagram_*_description.md`, daily outliers to `outputs/daily/YYYY-MM-DD/`; journal updates via the journal agent.
  - `## How It Runs`: daily, morning preferred; Monday = weekly review first. A historical launchd inventory from 2026-03-16 listed `com.codex.instagram-outlier-daily` (07:15 Istanbul) and `com.codex.instagram-weekly-review` (Mon 07:30) as not installed; "Check `launchctl list` on the target machine".
  - **Pipeline state table:** Pipeline empty → OUTLIER_RESEARCH deep dive; Topics approved, no Reel script → REELS; … no carousel → CAROUSELS; Content ready, no caption → CAPTIONS; Yayınlama → `../social-media/skills/TELEFON_YAYIN.md` (varsayılan, iPhone Yansıtma); Video ready to trial, Doruk "API ile" dedi → `upload-reel`; Nothing pending → review performance, update MEMORY.md.
  - "Never run all skills in one cycle. If unsure, default to outlier research."
  - **Monday review:** pull engagement, reach, saves and shares from `data/imports/`, score against the KPI table, write what worked and failed into MEMORY.md.
  - **Logged to:** a journal entry per cycle plus a weekly summary.
  - "**Stop and ask Doruk:** before any publish, before creating more Reels while a trial Reel is still unreviewed, and for any strategic direction call."
  - `## Constraints`: no vanity metrics; no publishing without human approval; Stories are Doruk's; Reels go through a trial phase; "No strategic direction decisions — propose, don't decide"; only skills that serve reach, engagement, saves or growth; respect `knowledge/BRAND.md`.
  - Dated change lines written by the agents themselves: "2026-11-09 Codex: Removed the dependency on the retired workspace-root HQ document…"; "## Ortak ses efektleri … `knowledge/SES_KUTUPHANESI.md` ve `skills/real-sfx/SKILL.md` okunur. Kütüphane tek kopyadır; ajan içine kopyalanmaz…"; "2026-11-11 Codex: … Drive arşivi + Real SFX ortak kullanımına yönlendirme eklendi"; "2026-11-13 Claude (Doruk isteğiyle): üretim hattı, tasarım sistemi ve çıktı yerleşimine bağlandı."
- **Social-media `AGENT.md`** (frame 2:24):
  - `## Pillar 1 – Creation / Repurpose`, "Turn every YouTube video into multi-platform content", with a Skill | File | Serves Goal table: Twitter Threads `skills/TWITTER.md`; Twitter Carousel; LinkedIn Posts; Carousel Generation (visual slides via IMAGE_GEN, Codex first, for LinkedIn PDF); Short-Form Scripts; Clip Extraction (identifies video segments worth clipping); Marketing Video `skills/MARKETING_VIDEO.md` (ad-ready promo angle from the same video); Telefondan Yayın `skills/TELEFON_YAYIN.md` (iPhone Yansıtma, "paylaşmadan önce Doruk onayı"); TikTok Upload; Social Audit (ham scrape verisi → müşteri ziyaretine götürülecek teşhis raporu).
  - `## Pillar 2 – Intelligence / Radar`: `skills/COMPETITOR_RADAR.md`, engine in `scripts/competitor-intel/`, a Vercel dashboard `scripts/competitor-intel/dashboard/` that "Irmak + Doruk browse: 2 modes (Rakip Outlier Radar / Haber)".
  - "Proven angles — … Don't guess what to make; copy what is already winning (format, not content)."
  - Goals/KPIs incl. "Maintain voice consistency | Human approval rate on drafts | >80% approved without major edits".
  - `## Non-Goals`: "Does not post or publish anything – human approves and posts (mass-send rule in CLAUDE.md applies to every outbound)"; "Does not do complex video editing (color grading, VFX)"; paid ads → `agents/meta-ads/`; community replies → `agents/community/`.

### B5.4 The work interface he really uses (8:30–8:57, Claude desktop "Code", Turkish UI)
- **Sidebar:** Ara, Projeler (Beta), Yapıtlar, Zamanlanmış görevler, Eklentiler.
- **Pinned:** konsol app, ipad vertical, remote-func, eco-home, huawei watch app.
- **"Agent" sessions:** AI-powered FPS game in Istanbul; Thinking Machines models testing; Self-hosted remote desktop alternative; School pending member automation; Quechua backpack carry-on compatib…; Graphics realism improvement; VideoTurko performance and resource…; Firecrawl Instagram scraper compatib…; Masaüstü örneği Calculator ile; Video animasyon webinar örneği; Fotoğraf üretimi New York'ta yürüyüş; dorukyalcinsoy.com SEO ve analytics; Test. A further group is "agent-workspace", with "Haru-4B model testing" visible.
- **Environment picker:** "Agent ✓ · agents · 192.168.1.108"; status lines "Beklemede Control — Bir soru sordu", "Beklemede Company-based ads". The "Yeni ortam" dialog has tabs Yerel / Bulut / SSH / Remote Control and Klasörler "Agent / Ajanlarım v0".
- **Composer:** "Bir görev tanımlayın veya bir soru sorun"; model "Opus 5.5 · Orta · CVP · Otomatik"; user "Doruk · Ultra".

"Konsol": he says "Bizde mesela konsol var. VS Code üzerinden kullanıyoruz" (6:16). The office cards cite "Konsol'da son işi …", so the office reads job history from this "Konsol". It is his own tool, unpublished.

### B5.5 The "gift" (pinned comment by @dorukyalcinsoy, copied in full)
> Kullanabileceğiniz prompt:
>
> Şu an açık olan klasöre, herkese açık ve MIT lisanslı Türkçe ajan şablonunu kur: https://github.com/drealdeal/yapay-zeka-ajanlarim
>
> Önce ne indireceğini, dosyaları nereye açacağını ve hangi dosya ve ayarlara dokunmayacağını sade Türkçeyle anlat. Açıkça onay iste. Onay gelmeden hiçbir şey indirme. Her komutu çalıştırmadan önce kullanıcıya göster.
>
> Kuruluma başlamadan önce bu klasörü gizli öğeler dahil kontrol et. .DS_Store dosyasını ve aracın kendi oluşturduğu .claude klasörünü boşluk kontrolüne dahil etme. Bunların dışında herhangi bir dosya veya klasör varsa, özellikle AGENTS.md, CLAUDE.md veya merkez.md zaten varsa, dur ve kullanıcıya nasıl ilerlemek istediğini sor. Hiçbir dosyanın üzerine yazma.
>
> Git varsa depoyu önce geçici bir klasöre klonla. Klonlanan deponun içeriğini, gizli dosyalar ve .git klasörü dahil, şu an açık olan klasöre taşı. Git yoksa ana dalın (main) ZIP veya tar.gz arşivini indir ve içeriğini doğrudan bu klasöre aç. Her iki durumda da iç içe ikinci bir klasör bırakma ve hiçbir dosyanın üzerine yazma. Bir dosya çakışması varsa işleme başlamadan dur ve kullanıcıya nasıl ilerlemek istediğini sor. İşlem tamamlanınca varsa arşivi, geçici klasörü ve diğer geçici dosyaları sil. kur.sh ve kur.ps1 dosyalarını çalıştırma. İstersen bu iki dosyayı silebilirsin.
>
> Program kurma, paket yükleme, sistem ayarlarını değiştirme. ~/.claude ve ~/.codex gibi genel klasörlere dokunma.
>
> Kurulum bitince klasördeki dosyaları kısaca listele. Ardından AGENTS.md dosyasını baştan sona oku ve kurallarını izle. Site Ajanı ile tanışmayı başlat, kullanıcıyı tanı ve merkez.md dosyasını onunla birlikte doldur. Her seferinde tek soru sor ve her adımda sade Türkçe kullan.

**The repository** `drealdeal/yapay-zeka-ajanlarim`:
- **Metadata:** created 2026-11-28, 1 star, 0 forks. GitHub reports the licence as "NOASSERTION", although the comment says MIT. Description: "Türkçe yapay zeka ajan şablonu: MD dosyalarıyla hafıza ve beceriler, tek komutla kurulum".
- **Root files:** `AGENTS.md` (the single source; `CLAUDE.md`, `GEMINI.md` and `QWEN.md` only redirect to it), `merkez.md` (who the user is; every agent reads it first), `kur.sh`, `kur.ps1`.
- **`ajanlar/`** (4 agents): site-ajani, kartvizit-ajani, linkedin-ajani, kurucu-ve-guvenlik. The last one builds new agents and vets internet skills with "SkillSpector".
- **`ek-ajanlar/`** (6 more): belge-ve-rapor, icerik, muhasebe-ve-evrak, rakip-ve-pazar-arastirma, sosyal-medya, yazilimci. Some skills are adapted from Anthropic's Apache-2.0 "Knowledge Work Plugins" (per README).
- **Other folders:** `sablonlar/` (standart-ajan, musteri.md, proje.md), `tarayici-icin/` (single-file agents for web chats), `ciktilar/`.
- **Every agent has three parts** (AGENTS.md): `AGENT.md` (identity: task, first output, skill list, "asla" list), `skills/*.md` (one job per file), and `MEMORY.md` (starts empty).
- **Correction rule:** "Kullanıcı tekrar eden bir işi düzeltirse ('böyle yazma', 'hep şöyle yap') düzeltmeyi o işin beceri dosyasına kural olarak ekle … Önce ne ekleyeceğini göster."
- **Routing:** list `ajanlar/`, match the request, read AGENT.md, then "Beceriyi okumadan işe başlama".
- **Skill template sections:** "Ne zaman kullanılır", "Adım 1…", "Bitirince" (merkez update lines), "Kurallar ve geri bildirimler".
- **The gift contains no 3D office.**

## B6. What in the office display is driven by real agent state and what is decoration, as far as the video shows
**Driven by real records (evidence on screen):**
- Agent cards cite real job history: "Konsol'da son işi 7 saat önce bitti" and "Konsol'da kayıtlı işi yok". The two agents differ.
- The "Pano · 1 seni bekliyor" question and the "Sonuçlar" card are specific, dated (4 gün önce) and technical: a GPT-6.1 Sol sandbox refusal and a "Kural gereği başka modelle yazmadım" rule. They match the "Stop and ask Doruk" rules in the real AGENT.md files. These are real agent outputs.
- The red tag "YouTube — Sana bir soru sordu" and the "?" bubble above the YouTube desk follow that same waiting question.
- The global pill "Şu an çalışan ajan yok" is consistent with the cards: no one is working, and it never changes in the video.
- The agent roster and their one-line roles (YouTube: "Video konuları, senaryo, thumbnail, SEO ve yorumlar"; Tasarım Sistemi: "Görsel kimliğin sahibi: renk, font, motion dili, maskot") match the folder names and AGENT.md roles. He says the agents "come from" the folders and MDs.
- The bottom bar sends a task to "Ana Asistan" or the selected agent. Not demonstrated in the video.
- The voice chat is a live LLM voice session with an agent persona ("Galata'nın tepesinde masadayım"). It is real but did not do agent work in the clip; it misheard and he cut it.

**Decoration, or not linked to state as far as can be seen (his own words: "fantezi", "gerçekçi de değil"):**
- The avatars' motion: typing, leaning, head-scratching and walking ("WhatsApp ajanı kalktı yürüyor"). Everyone types while the pill says no agent is working, so **motion is not tied to work state**.
- The Istanbul/Bosphorus view, the Galata terrace, plants and furniture, the Gün/Akşam/Gece lighting (never switched in the video), and the İçeriden/Yukarıdan cameras.
- Avatar appearance: faces and clothes carry no information.
- Desk placement and grouping (e.g. the glass "Yerel Model Lab"): not explained.
- He says plainly that the real system is "son derece sıkıcı" folders and MD files, and the office is an interface made "güzel bir şekilde anlatılabilsin diye".

Tools named in B and looked up:
- Claude, ChatGPT, Qwen (spoken "Q1"), Gemini, Grok, "Meta gözlükler", Mac Mini local models, VS Code, Claude desktop Code: well-known products, no lookup needed.
- n8n (named in the AGENT.md for Reel upload).
- launchd/`launchctl` (scheduling on macOS).
- "GPT-6.1 Sol" (on-screen model name; not looked up).
- Vercel (competitor-intel dashboard).
- SkillSpector (in the gift repo; not looked up).
- **No 3D engine, avatar or animation tool is named anywhere in the video, description or comments.**
