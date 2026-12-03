# Lead check of tonight's files — 2026-12-03, Opus 5.5 lead (session e2fce2d0), for Saturday's design

The CEO gave this session the management of the job tonight while Fable's week is at 99 % ("yönetim sende,
yönetirken xhigh" — a session order). The design itself stays Fable's, Saturday (hand-over note, 22:10 addition).

## What a lead has now read, and how far it was checked at the source

| File | Read by the lead | Checked at the source |
|---|---|---|
| `research/EXAMPLES-SEEDANCE-WAN.md` | whole | S1 (EXM7777 text and date), S16/W10 (YourAlphaMom: Seedance first try, Wan 2nd of 3), S17/W9 (jambenok: Wan 13 min $1.20 vs Seedance 58 min $8.57), W2 (brainextends: "wan 3.0 prime, 720p, $2.90 for 20 sec"), W1 (post text) — all hold, read through api.fxtwitter.com |
| `watch/jennings/WAN3-STREET-INTERVIEW.md` | whole | the post and the prompt reply (2128205522012868998) hold verbatim |
| `watch/jennings/METHOD.md` | whole | not re-fetched; quotes carry timestamps and the free resources are downloaded |
| `watch/heatscales/METHOD.md` | written by the lead | the CEO's link: no method beyond a 6-view character sheet and a 4-view product sheet; the linked reply promotes the DarkUGC library of real creator ads (affiliate ref) |
| `watch/h3-luma/SINGULARITY-V2.md` | helper's report | an Opus · medium helper checked 13 decisive claims against the subtitles, the Patreon API, the workflow JSON and Hugging Face: all hold. Two cautions: the Singularity repo is tagged apache-2.0 on Hugging Face, so "the H3 licence covers it" is the file's reading of "Model Derivatives"; the saved run is a RunningHub cloud run, which weakens the "26th–29th run" inference |
| `watch/breakdowns/LlhTEttKcwQ.md` | helper's report + the 17:28 frame by the lead | claims hold except one: the 19 s three-reference prompt is the drawing-room reel, not the jet clip — corrected in the file (C6), its "TOP PRIORITY" opening block quoted there. Ignore the file's "few retakes" guess: he says the Ultra plan shows "over a hundred videos" (8:37) |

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
