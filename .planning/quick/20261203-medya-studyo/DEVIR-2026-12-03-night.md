Open the door first: `Skill("dxb-team3")` — you carry this job on as its lead, the orchestrator, not as a fresh session.

# Hand-over — DxB Media Studio job, night of 2026-12-03 (third lead of the day, session e2fce2d0, Opus 5.5)

**The job and its place.** The DxB Media Studio's production system (board rows B43, B28). The design of the studio world
is Fable 5.2's, written Saturday 2026-12-05 when Fable's week resets (STATE.md, Next 000h). Until then the lead watches,
measures, installs and answers him from the files. Read `LEAD-CHECK-2026-12-03.md` first. It holds what was checked
tonight at the source, the two open questions for the design, our three Halde clips, and his words on creativity. Then
read `DEVIR-2026-12-03-evening.md`, the second lead's note.

## His words to this session (verbatim, this conversation)
- 22:20, session-only order: "yonetım sende yonetırken xhıgh". The lead managed at xhigh. It is not a standing rule.
- 23:05, on creativity: quoted whole in LEAD-CHECK.
- 23:20, on YourAlphaMom: "Yani bu ne yapıyor? Amacı ne? Yani kendini benim yerime koyma deneyelim. Mesela şey olarak
  düşün kendini. Stüdyo başkanı ve reklamcılık başkanı biz para kazanamayız galiba ya. Herkes başlamış işi yapmaya."
- 23:28: "Ya sen siteyi inceledin mi? Orada zaten bir şey var. Start from what already works. Bunlar gerçekten tek bir
  kere prompt yazmada kaliteli bir şey veriyor mu? Araştırsana."
- 23:30: "Ben bu kadar uğraşıyorum. Meğer let the sistemi kurmuş ya. … Mükemmel şeyler yapıyor ya, çıkıyor. Nasıl
  yapıyor bunları ya?"
- **23:33, THE NEW ORDER, yours to run: "Bu siteyi tersine mühendislikle bir Tersine mühendislik, araçlarımızın hepsiyle
  bir araştırın bakalım neymiş, ne değilmiş."** The site is https://makeugc.ai.

## Done (a command's output or a file shows it)
- Every file of tonight was checked at the source: see LEAD-CHECK. Commits 785af8f3 through 87c40ba4, plus the two below.
- Singularity v2 is downloaded; all three files match the publisher's Hugging Face hashes. The ComfyUI-GGUF node pack is
  installed, and `/object_info` lists the v2 Q4 GGUF and the H3 Q4 text encoder. Nothing has been run (RAM is 30 GB).
- frames.sh now gives each run its own sheet: test red → green (520026d9). The cupboard page is back inside its opening
  budget (3da6d530). The tools' suite showed 966/967 green before the cupboard fix; the one red was that budget.
- MakeUGC, read by the lead from its own pages (`watch/makeugc/NOTES.md`):
  - plans at $59, $79 and $149 a month; API and MCP only on Pro;
  - an Enterprise tier "a strategist runs production for you";
  - affiliates earn 30 % recurring;
  - "Start from what already works" = Content Library ("No prompting: add your product image and dialogue"), Community
    ("Open any video… get its exact prompt and model, swap in your product and hit Recreate"), and AI Flows (a node canvas
    run on every SKU);
  - the ROAS cases on the home page (3.73×, 3–4×, +5.4 %) are vendor-chosen.
- @YourAlphaMom is a MakeUGC partner who earns by affiliate, not an agency (same file).

## Said (told to him, not yet done)
- MakeUGC's real-user reviews: arrived, told to him, filed in `watch/makeugc/NOTES.md` (independent users: not
  client-quality from one prompt; billing complaints dominate; nobody measured retakes).
- YourAlphaMom's prompts and method (how she makes her clips — his question "Nasıl yapıyor bunları?"): a hand was
  running at hand-over. If `watch/alphamom/METHOD.md` does not exist, run it again (the brief is in this session's
  transcript, the Agent call at about 23:31) and tell him the answer first.
- The reverse-engineering of makeugc.ai with every tool: not started.
  - The shelf: `~/.local/share/dxb/skills/reverse-engineer-anything/` (REA) and `craft-anything/`.
  - The research door: sweep, fetch.py, opencli.
  - Public pages, JS bundles, API docs, the MCP server, the Content Library formats, the Community's published prompts,
    AI Flows, and the credit-per-video arithmetic.
  - REA needs every script origin listed, or it misses the real code (memory `rea-web-capture-needs-allowed-origins`).
  - A sign-up ($1 trial) is money out and an identity step: bring it to his click; never sign up for him.

## Unsure
- The researcher's sweep for MakeUGC writes into `/tmp/claude-1000/s/939596822377/scratchpad/mugc/sweep/`. The scratchpad
  may be gone; run it again if so.
- Whether his "Meğer let the sistemi kurmuş" means MakeUGC (the platform) or YourAlphaMom: I read it as the platform's
  "Start from what already works" line together with her clips.

## Do not
- Do not bring him techniques or a price table as the answer. Bring one client's story, what the thing really is, and
  what we do with it.
- Do not write the studio design. It is Fable's, Saturday.
- Do not buy, sign up or top up anything.
- Do not run a local generation under 30 GB RAM + free swap, and never kill a process.

If anything here is unclear, read the part you need in this session's conversation:
`~/.claude/projects/-home-dxb-DxB-Global-OS/e2fce2d0-dc38-4941-a616-21cb210feceb.jsonl`
