# Lead check of tonight's files — 2026-12-03, Opus 5.5 lead (session e2fce2d0), for Saturday's design

The CEO gave this session the management of the job tonight while Fable's week is at 99 % ("yönetim sende,
yönetirken xhigh" — a session order). The design itself stays Fable's, Saturday (hand-over note, 22:10 addition).

## His words to this session at 23:05 (verbatim, this conversation) — read before writing the design
> "Biz ne yapmak istiyoruz? Biz bu stüdyo ile bir DxB Medya'nın içerisinde stüdyo dünyası. Şeyden korkuyorum yani
> tabii ki. Böyle sürekli bir şey yaptığımızda hani düzgün yapabilecek miyiz, yapamayacak mıyız? … Bu yöntemler mesela
> videoların nasıl oluşturulduğu falan. Sizin eğitiminizde bunlar en mükemmel şekilde var mı? Bu yani birçok reklam
> çeşidi, birçok video çeşidi, Çok senaryo, farklı senaryolar falan, farklı tarzlar düşünmek, çeşitli şeyler yapmak
> bunlar. engel yapacağımız şey engel olmasın yani. Creativity'ye, işte imagination'a, mükemmel mükemmel tasarımlara
> engel olmasın yani istiyorum."

What the lead answered him, as a proposal for the design and not his decision: **two layers** — the idea layer (script,
story, style, characters, ad kind) is free and new on every job, with no template; the production layer (what makes it
read as filmed: character sheet, light, phone-camera feel, a locked voice, the eye's check before delivery) is fixed, so
quality does not vary. "Deterministic" belongs to the second layer only. Film language, advertising and storytelling
are deep in the models' training; how the newest engines (Seedance 2.5, Wan 3.0 — released after Opus 5.5's training)
obey a prompt is learned only by measuring and from practitioners. A clip whose maker shared no method is still a
target: its frames are read for light, camera and what was put in the scene.

## His question at 23:58 on the Blender video (verbatim) — raw material, weighed below; his later word: "benim vurgum önemli değil … doğru mu değil mi bilmiyorum. Sizin bilginiz önemli."
> "O hani Blender'da önce yapıyor … hazırlıyor her şeyi önceden … Her şeyi önceden hazırlayıp vermek netleştirir. … Ama
> onda bile 2-3 defa mı ne denemiş?"

The video and its tries are in `watch/artlist/METHOD.md` §3.3–4 (and PLAN.md §3.3 branch D); not repeated here.
The one new point (lead's reading): the motion comes from a reference we make — a phone clip for people and talk
(Simone), a Blender grey-box for cars, camera paths and many moving parts (Artlist) — and the engine only paints it.
Weighed against the evidence: preparing the REFERENCE first is measured to work (Artlist's same prompt without the
grey video failed; Simone's and Jennings' realism rests on the reference). Preparing MORE PROMPT is measured not to
(Artlist tip 3: doubling the prompt made it weirder; Jennings: over-directed prompts get worse). A lone talking head
needs no Blender. So: the reference is prepared in full; the prompt stays focused.

**His words of 2026-12-04, 00:50 (this conversation, session dd62f4dc), on what the reports are for:** "yöntemi söyleyen kişiler videoları oluşturuyorlarsa onların yöntemi ve videoları tutarlılıklı olmalı ve biz de yöntem ve stratejilerini workflow'sal şekilde sokmalıyız ki … mükemmel bir stüdyo oluşturalım … yaratıcılığı creativity, taste falan, bunlar hep böyle açık kalmalı." At 00:55 he rejected the lead's reading of it as "fixed lines per job kind": "Kurulacak düzen öyle değil … biz boğmak istemiyoruz … Burası bir creativity dünyası … En önemli nokta Her çeşit video üretiminin en kaliteli şekilde çıkmasını sağlamak."

**His words of 2026-12-04, 01:05, on the studio's place (this conversation):** "Koskoca zaten bir holding kuruyoruz. Sadece gelir kapılarından bir tanesi olacak. Yani bir ofis olacak. Bu medya ofisi. İçinde de ajans reklam ajansı olacak. Ama başka şeyler için de bu video üretimleri olacak. Web stüdyomuz var. … orayla da ortak kullanılacaktı."

## Our own three Halde clips (`~/Desktop/Suluk-UGC-Halde/`) — what really separates them (lead, 23:15)
His eye tonight: 1 (tek-1) and 2 (ekip-1) were fine, "mimikler gerçekçiydi"; 3 (ekip-1-solo, the swaying parked car) was
bad. A session's "seven prompt differences make tek-1 better" was checked against the delivered prompts
(`local/STUDIO-STANDING.md` §Part 2) and the frames (lead, six stills each):
- The seven differences are real in the prompts, with two errors: "His face stays relaxed and still" is in the retired
  takes D2/D3 (`/home/dxb/deneme-2/kosu/ekip-1/calisma/prompt-D2.txt`, `prompt-D3.txt`, `mkprompt.py`), not in the
  delivered H/C1/E2/E3; and ekip-1's pieces are 2.3 + 3 + 3.75 + 4.46 s, not four of 3 s.
- The conclusion does not fit his verdict: ekip-1 lacks most of the seven and still passed his eye. What the two good
  clips share and the bad one lacks: **8 sampling steps against 4**, and **no moving-vehicle setting** (the prompt put the
  man in a parked car; the car sways as he talks).
- Three clips with many variables changed at once prove no single cause. The ablation prepared today
  (`local/ablation/`, A–D) is the measurement; it waits for RAM. Outside evidence supports writing concrete
  micro-behaviour (Simone's and Tilbury's prompts do it), so it stays a strong candidate, not a proven cause.
- All three were stock H3 at 640×1152 on the office card — the engine the public comparisons rank last.

## What a lead has now read, and how far it was checked at the source

| File | Read by the lead | Checked at the source |
|---|---|---|
| `research/EXAMPLES-SEEDANCE-WAN.md` | whole | S1 (EXM7777 text and date), S16/W10 (YourAlphaMom: Seedance first try, Wan 2nd of 3), S17/W9 (jambenok: Wan 13 min $1.20 vs Seedance 58 min $8.57), W2 (brainextends: "wan 3.0 prime, 720p, $2.90 for 20 sec"), W1 (post text) — all hold, read through api.fxtwitter.com |
| `watch/jennings/WAN3-STREET-INTERVIEW.md` | whole | the post and the prompt reply (2128205522012868998) hold verbatim |
| `watch/jennings/METHOD.md` | whole | not re-fetched; quotes carry timestamps and the free resources are downloaded |
| `watch/heatscales/METHOD.md` | written by the lead | the CEO's link: no method beyond a 6-view character sheet and a 4-view product sheet; the linked reply promotes the DarkUGC library of real creator ads (affiliate ref) |
| `watch/h3-luma/SINGULARITY-V2.md` | helper's report | an Opus · medium helper checked 13 decisive claims against the subtitles, the Patreon API, the workflow JSON and Hugging Face: all hold. Two cautions: the Singularity repo is tagged apache-2.0 on Hugging Face, so "the H3 licence covers it" is the file's reading of "Model Derivatives"; the saved run is a RunningHub cloud run, which weakens the "26th–29th run" inference |
| `watch/breakdowns/LlhTEttKcwQ.md` | helper's report + the 17:28 frame by the lead | claims hold except one: the 19 s three-reference prompt is the drawing-room reel, not the jet clip — corrected in the file (C6), its "TOP PRIORITY" opening block quoted there. The file's "few retakes" guess is unproven either way: at 8:27–8:37 he only picks the Ultra plan because "there's over 100 videos here on this ultra one" — the plan's allowance, not a count of his takes (re-read in his subtitles 2026-12-04) |

## Engine question: four more same-prompt comparisons watched tonight (Opus · medium reader; verdict quotes checked by the lead in the transcripts)

| Video | Channel interest | Same inputs | Result |
|---|---|---|---|
| SbBaAsgvSIY, Magic Hour AI, 2026-11-21 — 5 models, 30 s UGC (unboxing, coming home, acne patch), one take each | platform selling its tool | yes (one 4-view creator sheet + product refs, 9:16, 720p, audio on) | Wan 3.0 wins two scenes ("completed every action", 7:21; "most natural day in the life", 9:40); Seedance 2.5 wins the patch ("real selfie video", 16:29); stock H3 repeats the script three times in every scene (5:34, 11:29, 17:28). Credits per 30 s clip: Seedance 10,080, Wan 2,880, Kling 2,400, H3 1,440 (19:35) |
| xHWy8HbB5yA, DarensV, 2026-10-31 — 8 models, 10 s selfie talking head, his own face and voice | made on Higgsfield, a campaign link (inferred) | yes | Seedance 2.5 "comes out on top… wins on every single metric" (8:58–9:08); Wan 3.0 A tier for price (5:55); Omni **Flash** 1.1 B tier: wrong face but "washed out like a real video would" (7:38); stock H3 D tier, "face is completely wrong" (3:59) |
| Cfy3nuVW9ys, Dzine, 2026-09-01 — Seedance 2.5 / 2.0 / stock H3, same start frame + text, first take | platform | yes (resolutions differ) | Seedance 2.5 wins 2 of 3 ("softer… more believable"); H3 harsher colour and audio, product drawn too large |
| pUWvcEJJqd0, 2026-10-31 — 8 models, text only, ski-trip phone clip | Higgsfield sponsor (7:41) | text yes, settings not | maker's favourite Flux 3; not a talking-head test |

**What this adds:** for phone-style UGC, Wan 3.0 (standard) and Seedance 2.5 stay on top and stock H3 last — the same as
R1 §2.4–2.5, now with three more same-prompt tests. **Still no evidence** for (a) full Gemini Omni (only Omni Flash 1.1 was
tested), (b) Wan 3.0 Prime on a same-prompt UGC test (only the pair S10/W7, where the maker kept Seedance), (c) a
fine-tuned H3 such as Singularity against the closed engines. (c) can only be closed by our own run on the same scene.
Three of the four channels sell the platform they test on.

## A finding for the connection design (checked by the lead at the source)
Higgsfield's own pricing page (`higgsfield.ai/pricing.md`, "Last updated: 2026-12-03", line 38): **"Unlimited access and
free generations are not available in MCP/CLI, Canvas, or Supercomputer."** A subscription driven over MCP spends
credits; the plan's unlimited generations work only on the website. The design's "subscription over MCP first" has
to weigh this per platform (for Higgsfield: the website, driven like a person, for unlimited runs; MCP for paid,
metered runs).

## Two open questions the design has to settle (the lead's reading, not his word)

1. **Short human prompt or long machine-written prompt.** Jennings (Omni): "keep the prompts simple… don't use Claude
   or other AI models to write prompts", the reference image carries the realism, lock the prompt after ~3 runs.
   Simone (Wan 3.0) and maxxmalist (Seedance 2.5): a long, sectioned prompt, written by an LLM from a real reference
   video (Simone's reverse-prompt meta-prompt, verbatim in WAN3-STREET-INTERVIEW.md §7). Both get real-looking clips.
   The likely resolution: it depends on the engine and on whether a reference VIDEO carries the performance —
   to be decided per job kind with a same-scene test, not by either creator's say-so.
2. **Which engine for UGC.** Side-by-sides found: S16/W10 and S10/W7 (both makers pick Seedance for realism; Seedance
   first try, Wan 2nd of 3), S17/W9 (Wan 4x faster, 7x cheaper, "competitive"). No same-scene test found yet with
   Gemini Omni or a tuned open H3 beside them (search below).

## What every strong clip shares, added from tonight's three files
- A still reference first: a 6-view character sheet (Simone, Heatscales) or a frame from a real creator's phone video
  re-cast by an image edit (Jennings: "too dark beats too light", no blown highlights).
- The product as its own reference sheet (Heatscales: a 4-view product sheet; the label came out clean).
- The performance borrowed from a real filmed clip where people interact (Simone's street interview); our clean road
  is to film our own reference on a phone (his own words: "you can record one yourself").
- The sheets fix the face and the packaging only; scene, wardrobe details and props come from the prompt
  (Heatscales' clip added a lavalier mic, a ring and a peach concealer the sheets do not carry).

## Downloads (Singularity v2, on his word "indir")
All three finished 22:27 and match the publisher's own size and LFS sha256 on Hugging Face (`paths-info` API,
checked by the lead):
- `comfyorg/diffusion_models/Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` — 20,967,647,456 B, d7637c2c…
- `unsloth/Minimax-h3-Singularity-ref2va-v2-Pruned-Q4_K_M.gguf` — 11,564,180,576 B, 3ea569ae…
- `comfyorg/loras/minimax-h3-facial-realism-closeup-cp2000.safetensors` — 74,570,624 B, df2e588d…
(paths under `/home/dxb/tools/ComfyUI-models/`). Nothing has been run with them: RAM is 30 GB.

**The GGUF can now load (22:35).** The ComfyUI-GGUF node pack (city96, commit 6ea2651) is in
`/home/dxb/tools/ComfyUI/custom_nodes/`; its two packages were added to ComfyUI's venv (`gguf 0.19.0`, `protobuf 7.36.2`;
the dry run showed no other package changed). ComfyUI was restarted with an empty queue; every node pack imports, and
`/object_info` shows `UnetLoaderGGUF` listing `Minimax-h3-Singularity-ref2va-v2-Pruned-Q4_K_M.gguf`, and `CLIPLoaderGGUF`
(type `minimax`) listing the H3 text encoder as `qwen3vl_32b_minimax_h3-Q4_K_M.gguf` (18.2 GB, already on disk since
2026-08-30). That is the low-memory road for this 30 GB machine: an 11.6 GB model and an 18.2 GB encoder instead of
21 GB + 27 GB in int8. Whether it fits is a measurement still to be made — only when RAM + free swap is ≥ 30 GB, never
by stopping a process.
