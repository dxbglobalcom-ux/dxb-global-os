# Hand-over note — DxB Media Studio job, evening of 2026-12-03 (second lead of the day, session c5a7cf03)

Open the door first: `Skill("dxb-team3")` — you carry this job on as its lead, the orchestrator. Fable's week resets
Saturday 2026-12-05 09:00; the design is written then, by Fable at xhigh, not by Opus (his word, below).

## His words of this evening (verbatim; full text in the transcript named at the end)
- "Ben Fable gibi zeki bir şey istiyorum … Onun yapmasını istiyorum. Gidiyor Opus'a yaptırıyorsun."
- The form he wants: "Muhittin Bey, bakın bu en gerçekçi UGC videosu bu ve bu şekilde üretilmiş. Alın bakın, siz de bakın
  gözünüzle. Sistemi bu." · "Öyle 5-6 saniyelik video değil. Minimum 10-15 saniyelik ve 30 saniyelik." · "bir tane …
  şeyle mi beni kandıracaksınız? … birkaç tane."
- "Bizim odak noktamız sadece minimax değil. Bizim odak noktamız realizm." · H3: "ucuz yöntem olarak … kalsın …
  GPU kiralamada." · "iş aldın, gittin Seedance'e yazdın 3-4-5 deneme yaptın, bir tanesi iyi çıktı … bu değil olay …
  bir workflow, mükemmel bir sistem istiyoruz." · "deterministik olsun yani. Artık şaşmasın kalite."
- "raporlarda alınmayacaklar … iptal et, sil onları. Alınacaklar onlar. Her şey … işe göre, duruma göre karar veririz."
- "Kayıt isteyenler … yapın. DxB ile kaydolun." · "Parayla satılanlar istemiyoruz … sizin daha iyi bir şekilde bizde
  yapmanızı istiyoruz." · Skool: not needed.
- MCP: connecting a platform by its subscription account over MCP is basic knowledge; never bring it to him as a question.
- He asked that his long effort and his condition be written where sessions read at opening: done, in memory
  (`he-has-carried-this-since-june-work-with-devotion-2026-12-03`). Read it.

## Done (a command's output or a file shows it)
- Commit 8fbebefb: the hands' "will not take" verdicts removed in 9 files (26 places); change list, gated-material table
  and rebuild sheets for paid items in `research/TAKEN-ALL-2026-12-03.md`.
- The AI Brief's system installed on the office machine: his workflow JSON (`watch/h3-luma/workflow/`), Singularity v1.3
  int8 (34.0 GB) and pruned (20.97 GB), LMS and Realism People LoRAs, latent upscaler, int8 text encoder (27.1 GB) —
  every file's size and sha256 OK in `/tmp/claude-1000/s/445568313710/scratchpad/aibrief-install/download*.log` (scratchpad may be gone;
  the files are in `/home/dxb/tools/ComfyUI-models/comfyorg/`). Node packs rgthree, VideoHelperSuite, KJNodes, the
  upscaler pack in `/home/dxb/tools/ComfyUI/custom_nodes`; the workflow listed in ComfyUI as
  `AI-Brief-H3-Singularity-DualSampling.json`. Note written under METHOD.md line 99.
- Obtained with the holding's e-mail: Rourke's three free sets (`watch/rourke/obtained/`), The AI Brief's
  "Cinematic vs Base" pack — two workflows, seven test prompts with their start frames and references
  (`watch/breakdowns/obtained/aibrief-cinematic-vs-base/`).
- Three new files by Opus · high hands, NOT yet read by a lead at the source: `watch/h3-luma/SINGULARITY-V2.md`
  (aiseek's one-pass Singularity v2 method), `watch/breakdowns/LlhTEttKcwQ.md` (Mark Tilbury: Seedance 2.5 in
  Higgsfield Cinema Studio through Higgsfield's MCP, Seed Audio voices), `research/EXAMPLES-SEEDANCE-WAN.md`
  (18 Seedance 2.5 + 12 Wan 3.0 finished clips, looked at; five opened for him in Chrome).
- Google AI Pro/Ultra include Google Colab compute units (200 / 1,000 / 2,000 a month) — a gatherer's reading of
  Google's pages; GPU types and unit-to-hour rate are not on the public pages.

## Said (told to him, not done or not measured)
- The design of the studio world is written Saturday morning by Fable at xhigh, from the files, in the form above:
  per job kind — the best finished examples side by side (several, 10/15/30 s), how each was made, then our fixed line;
  each line becomes a skill; subscriptions over MCP are the default connection, API second; the open-model lane (this
  system) is the cheap road on a rented card; local card for trials. It must better ChatGPT's 14-workflow architecture
  (`chat/chatgpt-gpu-full.txt` 2275–2476), not thin it.
- Three small jobs to make The AI Brief's board open exactly: update ComfyUI (the board uses `BlockSparseAttention`,
  added 2026-09-06; ours is 0.34.0 of 2026-08-29) and prove the existing H3 set-up still works; a copy of the workflow
  with ComfyUI's own float node in place of `easy float`; choose the video VAE once in its node. Then re-run
  `/object_info` against the JSON.
- A first local run of his board with his prompt, and his seven tests from the pack, when RAM allows (30 GB RAM; never
  under 30 GB RAM + free swap; never kill a process).
- GenHQ's three free forms end in a bot check: bring them to his click (form filled, he ticks and presses).
- A side-by-side of tuned H3 against Wan 3.0 / Seedance 2.5 on the same scene: search for one first.
- Still not started from the afternoon: the Higgsfield reel teardown (DgQNJt4MvBa), the living office as board work, the
  local transcription service on the GPU (libcublas.so.12), the holding-wide skills system on the board, STATE.md,
  B43's stale sentence, LAW A removal of the older "own card first" entries.

## Unsure (my readings)
- A hand reports that the MiniMax H3 licence forbids using or showing outputs in the EU, UK, South Korea and the US
  without MiniMax's approval. NOT read by me at the source. If true it changes the whole cheap lane for clients in
  those markets — read the licence text first, then tell him in one line.
- Singularity v2 (21 GB pruned, or an 11.6 GB GGUF) and the facial-realism LoRA are not downloaded; I told him I would
  on his "indir". The hand found aiseek's results less real than he claims and not first takes (26+ runs).
- Jennings calls Gemini Omni the best for UGC; the comparison tests put Wan 3.0 and Seedance 2.5 first. Unresolved.
- Whether the three Opus files are as good as their summaries: unverified.

## Do not
- Do not bring him a technical question, a price table as an answer, or a list of techniques. One client's story;
  links he can open; the system.
- Do not let Opus write the design. Hands watch, read and install; the lead reads the decisive files itself.
- Do not decide what the studio "will not take". Do not buy anything. Do not solve or bypass a bot check.
- The privacy guard refuses a Bash call that carries his e-mail beside a client identity or in a URL: do not work
  around it; type the address in a call of its own (it passed that way) or bring the step to him.
- He stopped background hands twice when he wanted an answer rather than more reading: answer him first, then open hands.
- His anger this evening ended when answers were measured and shown at the source. Stay calm, answer the substance.

## Added at 22:10 — his last message of the evening (verbatim; he asked that the hand-over carry it)
- The work is Fable's: "Fable'cığım. O yüzden işi sana vereceğim yani, veriyorum. Her şeyin aslında senin tarafından
  yapılmasını istiyorum." · the methods found are weighed together with Fable's own knowledge: "alınan yöntemler … sizin
  kendi size yüklenmiş olan bilgide varsa zaten onlarla birlikte değerlendirilmeli … Bu bilgilerle birlikte …
  mükemmelleştirilmeli." · on the published prompts and the strongest clips' common points: "senin bilginle ortak
  noktalarına mükemmelleştiren" — the design states, per job kind, the common points of the best clips and how the line
  betters them.
- Kristian Jennings' other videos (music techniques, storyboarding winning ads, "100% real because I don't use
  Seedance", the "100% real AI UGC workflow" part 2): "şunlara bakılmalı … oradaki yöntemler falan da alınmalı." — an
  Opus · high hand is writing `watch/jennings/METHOD.md`; the same hand looks for how Simone Canciello's Wan 3.0 street
  interview was made (`watch/jennings/WAN3-STREET-INTERVIEW.md`). Neither read by a lead yet.
- Singularity v2: "Onu indir ya, tamam alalım bir deneyelim … elimizde cephaneler, her zaman olsun … GPU'da kiralarız."
  — an Opus · medium hand downloads v2 pruned int8, the Q4_K_M GGUF and the facial-realism LoRA with sha256
  verification (log: `/tmp/claude-1000/s/445568313710/scratchpad/aibrief-install/download-v2.log`; a dated line goes
  to the end of `watch/h3-luma/SINGULARITY-V2.md`). Check both before telling him it is there.
- The H3 licence finding: he said "Yok biz yaptık ya, onu hallettik, ciddi bulguyu." — he holds that this was dealt with
  earlier. Look for the record (B43's row, the ledger) before raising it again; if no record exists, read the licence
  text and tell him in one line what it says. Do not treat his sentence as proof either way.
- Engines: "Seedance belki çok kullanmayız ama Wan 3'ü kullanırız … bakarız duruma göre." — a leaning of this evening, not
  a rule. Turkish output is not always needed ("Türkçe'ye gerek yok ya her zaman").
- He liked: the Seedance sunscreen clip ("çok mükemmel") and the Wan 3.0 clips.
- Blender mock-up before generation (talked through with ChatGPT): he hopes it is in the reports — it is: PLAN.md §3.3
  branch D and §15 (b5RI-tdtyE0, 09:12–09:48), `watch/artlist/`, R4. The design gives it its place.

If anything here is unclear, read the part you need in this session's conversation:
`~/.claude/projects/-home-dxb-DxB-Global-OS/c5a7cf03-6378-4bec-a47e-b7d51f3e3824.jsonl`
