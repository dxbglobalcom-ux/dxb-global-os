# Two videos, their methods: MiniMax H3 "on Steroids" (The AI Brief) and Luma Ray3 Modify (AI Savvy)

Written 2026-12-03 by a hand of the lead. Job folder: `.planning/quick/20261203-medya-studyo/watch/h3-luma/`.

## What was done (evidence rule 1)

| Item | Video A — HJteqahyEKM | Video B — YlVi6tjJZnw |
|---|---|---|
| URL | https://www.youtube.com/watch?v=HJteqahyEKM | https://www.youtube.com/watch?v=YlVi6tjJZnw |
| Channel | The AI Brief — https://www.youtube.com/channel/UCfAQJuY0GyhZLDaVLEydOyA | AI Savvy — https://www.youtube.com/channel/UCCMAr8fQ_WdYxDSSEvg_52A |
| Upload / length / views (yt-dlp, 2026-12-03) | 2026-09-21 · 9:33 · 60,292 | 2026-01-24 · 5:25 · 13,598 |
| Transcript | read whole (`transcripts/yt-HJteqahyEKM.txt`, local Whisper; matches the earlier reader's copy) | read whole (earlier reader's copy `.planning/research/watch-links/2026-12-03-master-realism/transcripts/yt-YlVi6tjJZnw.txt`; a fresh local transcription is in `transcripts/`) |
| Scene-cut sheets | 8 sheets, 86 cuts, all read (`frames/yt-HJteqahyEKM-cuts/`) | 3 sheets, 34 cuts, all read (`frames/yt-YlVi6tjJZnw-cuts/`) |
| One frame per second | 0:00–5:36 at 1 fps (22 sheets, all read, `frames/A-cmp-1fps/`); 5:36–9:05 workflow tour every 2 s (12 sheets, `frames/A-workflow/`) | the whole video at 1 fps from the 1080p file (21 sheets, all read, `frames/B-1fps/`) |
| Sharp text frames | **4K (3840×2160) source** downloaded for 1:00–9:05; every node, value, prompt and model page below was read from full-size 4K crops (`frames/A-4k/`) | 1080p source; UI text read from full-size crops (`frames/B-hd/`) |
| Extra watched | fal's own 197 s before/after video of the Realism People LoRA (19 same-seed pairs) — sampled every 5 s + 3 full-size pairs (`frames/fal-realism-ba/`) | — |

Offsets used: 4K section files start 330.17 s (workflow) and 55.21 s (comparisons) into the video; calibrated by matching scene cuts to the 720p cut log to within 0.01 s.

---

# VIDEO A — The AI Brief, "This is how Minimax H3 on Steroids Looks like"

## A1. Topic map

| Time | What is on the screen / said |
|---|---|
| 0:00–0:30 | Showreel: old woman in floral bedroom, intruder with baseball bat, dialogue ("who's there…", "it's MiniMax H3 running fully locally"), phone note close-up. Two people talking in one shot. |
| 0:30–1:05 | Showreel: superhero dialogue scenes (two characters in Homelander / Captain-style suits with faces resembling footballers), warehouse and rooftop, shot-reverse-shot. |
| 1:05–1:09 | "I built this video using two reference sheets": the two character sheets left and right of the rooftop shot. |
| 1:09–1:18 | Side by side: label "Minimax H3 Ref2v int 8" (left) vs "custom workflow" (right), goth woman, wide → face → eye macro. |
| 1:18–1:33 | Baseline only, label "Minimax H3 Ref2v int 8": goth woman night street, extreme macro of cheek, eye, lips. |
| 1:34–1:48 | Label "Secret Workflow": same character. |
| 1:49–2:02 | ComfyUI screens: prompt node, reference images, then the tears prompt full-screen (2:01–2:02). |
| 2:03–2:24 | Test 1 "dialogue and cinematic expression", label **"Minimax H3 t2v int8 pruned"** (baseline): woman in cashmere sweater at a window table, crying, 9:16. |
| 2:25–2:49 | Label "Secret Workflow": same scene. |
| 2:49–2:57 | Graph screen (red "Input Text (Prompt)" node, character sheet of a long-haired man in black T-shirt, "Resolution Selector (Size)" 16:9, 0.8 MP). |
| 2:58–3:22 | Test 2 "feed it a character reference sheet", label "Minimax H3 Ref2v int 8": the man crying at a table, golden backlight. |
| 3:23–3:45 | Label "Secret Workflow": same. |
| 3:46–3:56 | Graph screen: file dialog choosing "ChatGPT Image Sep 21, 2026…" character sheet (man in olive jacket), alley prompt. |
| 3:57–4:21 | Test 3 "intense physical strain under warm lighting", label "Minimax H3 Ref2v int 8": man panting in a night alley. |
| 4:22–4:48 | Label "Secret Workflow": same. |
| 4:48–5:03 | Test 4 "AI influencer", label "Minimax H3 Ref2v int 8": red-haired woman, mirror selfie with phone, talking. |
| 5:04–5:18 | Label "Secret Workflow": same person, front-camera selfie POV, talking. |
| 5:18–5:36 | B-roll (no label): two anime characters as live-action in a village street (Naruto cosplay look), close-ups of armour texture, a young man talking. |
| 5:36–5:52 | Narration "let's break down the entire workflow"; graph overview; Singularity model page; B-roll of an old and a young man talking in a café (two people, dialogue). |
| 5:53–6:06 | Hugging Face page WarmBloodAban/Minimax-h3_Singularity ("Key Improvements & Features"). |
| 6:06–6:19 | Zoom on LoRA nodes: `minimax_h3_lms_v1.…` 0.50 and `h3-realism-people-t…` 1.00. |
| 6:19–6:48 | Hugging Face page Alissonerdx/Minimax-H3-ComfyUI: LMS LoRA "a little more sharpness", before/after meme GIFs (blurry → sharp). |
| 6:49–7:08 | B-roll of the superhero and goth scenes. |
| 7:09–7:30 | Hugging Face page fal/MiniMax-H3-Realism-People-LoRA: trigger word, "same prompt, same seed — base left, adapter right", old fisherman before/after. |
| 7:31–8:20 | Graph tour: LoRA stack, Resolution Selector, Video Duration, Resolution Multiplier, sampling group, "Optional Latent Upscaler" settings. |
| 8:20–9:02 | Final settings repeated ("LMS 0.5, people realism 1.0"), output preview (red-haired influencer), outro. |
| 9:02–9:33 | B-roll (crying man, old woman), end card. |

## A2. The exact method, as seen

### A2.1 What is added on top of plain H3 — the whole answer in one table

| # | Addition | Exact name on screen / in description | Where from | Value on screen |
|---|---|---|---|---|
| 1 | **A different base checkpoint**, not stock H3 | `Minimax-h3_Singularity_ref2va_v1.3_int8.safetensors` (node "MiniMax H3 Diffusion Model", weight_dtype `default`) | https://huggingface.co/WarmBloodAban/Minimax-h3_Singularity | — |
| 2 | Turbo (step-distill) LoRA | `minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safet…` in "Lora Loader Stack (rgthree)" slot lora_02 | https://huggingface.co/Comfy-Org/MiniMax-H3 (`loras/`) | strength_02 **1.00** (slots 1, 3, 4 = None, strengths left at 1.00) |
| 3 | LMS / sharpness LoRA | `minimax_h3_lms_v1.…` (description: `minimax_h3_lms_v1.0_r64.safetensors`) in "Load LoRA" | https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI (`loras/`) | strength_model **0.50** |
| 4 | Realism People LoRA | `h3-realism-people-t…` (description: `h3-realism-people-t2v-i2v-r2v.safetensors`, trigger `r34l1sm`) in a second "Load LoRA" | https://huggingface.co/fal/MiniMax-H3-Realism-People-LoRA | strength_model **1.00** |
| 5 | Two-pass ("Dual Sampling") sampler | Primary Sampler → Second Sampling Pass → Final AV Sampler, sigmas split | built from ComfyUI core nodes | scheduler `simple`, steps **6**, denoise 1.00; SplitSigmas step **2** and step **0**; ExtendIntermediateSigmas steps **2**, start 1.00, end 0.00, spacing `linear`; sampler `euler` |
| 6 | Latent upscaler between passes | node "Optional Latent Upscaler", model `minimax_h3_latent_upscaler …` (pack badge `Comfyui_Minimax_h3_latent_Up…`) | https://huggingface.co/LBH-123-AI/Minimax_h3_latent_Upscaler (description gives `minimax_h3_latent_upscaler_3d_conv_v1/…_bf16.safetensors`) + node pack https://github.com/LBH-123-AI/Comfyui_Minimax_h3_latent_Upscaler | mode `scale by multiplier`; scale = input from "Resolution Multiplier" **1.25**; align 32; enable_temporal_chunking true; force_unload true; device cuda; precision bf16 |
| 7 | First-pass resolution | node "Resolution Selector" | — | aspect_ratio **9:16 (Portrait Widescreen)**, megapixels **0.5**, multiple 32 |
| 8 | Length | node "Video Duration (seconds)" | — | **15.0** |
| 9 | Reference input | group "Image Reference 1": Load Image = 4-view turnaround + 4 head views of the character (file names "ChatGPT Image Sep 9, 2026, 12_47_57 PM.png", "ChatGPT Image Sep 21, 2026, 04…") | made by him with ChatGPT image | Image Reference 2–4 and Video Reference 1–3 groups are **bypassed** (purple) |
| 10 | Attention / memory nodes | "MiniMax H3 Mem Eff S…", "Model Sparse Attenti…", "MiniMax H3 Low VRAM" (**bypassed**), "MiniMax H3 Chunk Fee…" — badge "[BETA] comfyui_fearnworksnodes" | origin not verified (see A5) | — |
| 11 | Structured prompt | "Generation Prompt" node (full texts in A2.4) | — | — |
| 12 | Output | "Preview Output" (VHS Video Combine type) | Video Helper Suite | frame_rate **24**, loop_count 0, filename_prefix `AiBriefYT`, format `video/h264-mp4`, pix_fmt `yuv420p`, crf **19**, save_metadata true, trim_to_audio false, pingpong false, save_output false |

Text encoder and VAEs (stock Comfy-Org files): "Qwen3-VL Text Encoder" `qwen3vl_32b_minimax_h3_int8_convrot.safetensors`, type `minimax`, device `default`; "Video VAE" `Minimax\minimax_h3_video_vae_fp16.safetensors`; "Audio VAE" `minimax_h3_audio_vae_fp32.safetensors`.

His spoken settings (8:50–9:00): *"I'm running the LMS LoRA at zero point five and … the people realism LoRA at one point zero."* First pass: *"for my GPU I've currently configured this around zero point five"* (= the megapixels widget). Upscaler: *"scale by multiply … for precision I'm using BF16."*

**Not stated anywhere (video or description): GPU model, VRAM, generation time per clip, seed policy.** The ComfyUI header shows VRAM 80–86 % in use; the description says "16GB+ recommended; lower VRAM may need turbo / lower megapixels". The node "control after generate" is `randomize`, seed shown `921859404205233`.

### A2.2 The graph, node by node (as far as it can be read)

Groups seen on the overview (5:38, 4K): **ATTENTION BACKENDS** · **MODEL & PROMPT** · **SAMPLING & SIGMAS** · **DECODE, UPSCALE & OUTPUT** · **Image Reference 1–4** · **Video Reference 1–3** · a note panel "… Sampling Workflow" with the line "…ols → MiniMax H3 → Sampling → Upscale →" · a note "ReAttention Backendution Refer…" holding a resolution table. Node count shown in the corner: **N: 87**.

Order and links (SEEN = node and widget values read; INFERRED = the wire direction was not traceable at 4K and is deduced from node types and his narration):

1. MiniMax H3 Diffusion Model (Singularity ref2va v1.3 int8) → MODEL. SEEN.
2. ATTENTION BACKENDS chain on MODEL: "…ntion Back[end]" → MiniMax H3 Mem Eff S… → Model Sparse Attenti… → [MiniMax H3 Low VRAM — bypassed] → MiniMax H3 Chunk Fee… SEEN (the chain is drawn left to right; the MODEL wire from the loader enters it). 
3. Lora Loader Stack (rgthree): model + clip in; lora_02 = turbo 4-step at 1.00. SEEN. → Load LoRA (lms, 0.50) → Load LoRA (realism people, 1.00) → MODEL to the guiders. Order of the three LoRA nodes INFERRED from wire layout (stack MODEL out loops into the first Load LoRA; the second Load LoRA's MODEL out runs to the right).
4. Qwen3-VL Text Encoder → CLIP → the reference node. SEEN.
5. Reference node "MiniMax H3 — Reference to Video" (title partly visible "MiniMax…"; description calls it ReferenceToVideo / Ref2VA). Inputs seen: clip, vae, audio_vae, ref_images.ref_image_0, ref_image_1…ref_image_8, ref_videos.ref_video_0, ref_video_1, ref_video_2, ref_video_audio…, ref_audios.ref_audio_0, ref_audio_1, ref_audio_2, plus width, height, length (all driven by inputs), widget **ref_image_size = max**. The references come in through "Get_Image Reference…", "Get_Video Reference…", "Get_Audio Reference" nodes (frontend_only set/get pairs). SEEN.
6. Width/height from "Resolution Selector" (9:16, 0.5 MP, multiple 32); length from "Video Duration (seconds)" 15.0 through a math node. SEEN values; the frame-count formula is not visible (H3 needs 17n+5 frames, per the Alissonerdx card; 15 s × 24 fps ≈ 362 = 17·21+5 — INFERRED).
7. Basic Guider (model, conditioning) → GUIDER. SEEN (two Basic Guider nodes exist).
8. SAMPLING & SIGMAS: BasicScheduler (scheduler `simple`, steps 6, denoise 1.00) → SplitSigmas (step 2) → high_sigmas / low_sigmas; a second SplitSigmas (step 0); ExtendIntermediateSigmas (steps 2, start_at_sigma 1.00, end_at_sigma 0.00, spacing linear); KSamplerSelect `euler`; RandomNoise (seed 921859404205233, randomize). SEEN. Which sigma piece feeds which sampler: INFERRED — first 2 of 6 steps (high sigmas, densified by ExtendIntermediateSigmas) to the Primary Sampler, the remaining low sigmas to the Second Sampling Pass.
9. "Primary Sampler" (SamplerCustomAdvanced: noise, guider, sampler, sigmas, latent_image → output, denoised_output). SEEN.
10. VAE Decode + VAE Decode Audio after the primary pass → "Preview Output" (preview of pass 1). SEEN.
11. DECODE, UPSCALE & OUTPUT: "Second Sampling Pass" (same inputs) → "Separate AV Latent" (video_latent, audio_latent) → video_latent → **Optional Latent Upscaler** (scale from Resolution Multiplier 1.25) → "Concat AV Latent" (video_latent + audio_latent) → **"Final AV Sampler"** with **DisableNoise** as noise → "Separate AV Latent" → "VAE Decode…" (IMAGE) + "VAE Decode…" (AUDIO) → "Final Video Output". Node names and the DisableNoise node SEEN; wire order INFERRED from his narration ("take that result and process it again… latent upscaler… another stage where we can increase the visual resolution").

What a person needs that the screen did not show: the second pass's sigma values, whether the second pass is a re-noise or a pure continuation, the exact frame-count expression. The free JSON (`MiniMax_H3_Singularity_DualSampling_The_AI_Brief_EN.json`, Gumroad "pay what you want · $0", https://shahzaib632.gumroad.com/l/minimax-h3-plastic-skin-dual-sampling) holds them; **not downloaded** — Gumroad asks for an email at checkout and the machine rules forbid signing up.

(2026-12-03, later the same day: the CEO ordered the whole system obtained and installed locally. The JSON was obtained free from his Gumroad and is at `workflow/MiniMax_H3_Singularity_DualSampling_The_AI_Brief_EN.json` (87 nodes). **Pass order, read from its links:** BasicScheduler `simple` 6 steps → ExtendIntermediateSigmas (steps 2 = one midpoint in every gap, so 12 steps) → SplitSigmas step 2. The **Primary Sampler** (RandomNoise; guider on the model with the turbo LoRA only) runs that split's high sigmas — the first 2 of the 12 — on the reference latent. Its denoised video latent is split off and **upscaled ×1.25** (the "Resolution Multiplier" input overrides the widget's 1.5). The **Second Sampling Pass** runs on the upscaled latent with the second SplitSigmas' high sigmas; that split is at step 0 of the first split's low sigmas, so it holds a single sigma: no model step, only fresh noise (same seed) mixed in at that sigma (core `comfy/samplers.py`, read, not run) — a re-noise, not a continuation. Its output is joined to the primary pass's audio latent, and the **Final AV Sampler** runs with **DisableNoise** on the first split's low sigmas (the remaining 10 steps), guider on turbo + LMS 0.5 + realism 1.0 — the LMS and realism LoRAs act only in this final pass. Frame count = `max(5, round(a*24))` rounded up to 17n+5 (expression `max(5, round(a * 24)) + (5 - (max(5, round(a * 24)) % 17)) % 17`; 15 s → 362). The "[BETA]" attention nodes are kijai/ComfyUI-KJNodes nodes flagged experimental (ComfyUI's `/object_info` gives their module), not a "fearnworks" pack. **Installed on the office machine:** model store `/home/dxb/tools/ComfyUI-models/comfyorg/` — `loras/h3-realism-people-t2v-i2v-r2v.safetensors` (131,229,656 B), `loras/minimax_h3_lms_v1.0_r64.safetensors` (1,239,664,536 B), `latent_upscale_models/minimax_h3_latent_upscaler_3d_conv_v1_bf16.safetensors` (690,592,992 B; size and sha256 match the Hugging Face listing; the workflow's old name `minimax_h3_latent_upscaler_3d_bf16.safetensors` is a symlink to it — the old name at revision 13ccf95d85 has the same sha256, see `README-names.txt` there); `diffusion_models/Minimax-h3_Singularity_ref2va_v1.3_int8.safetensors` (34,004,507,622 B) and `…_ref2va_Pruned_v1.3_int8.safetensors` (20,967,647,456 B) were still downloading at the time of writing (user unit `aibrief-h3-download`, which checks size and sha256 before it renames each `.part`); a `latent_upscale_models` line added to `extra_model_paths.yaml`. Node packs cloned into `custom_nodes`: rgthree-comfy, ComfyUI-VideoHelperSuite, ComfyUI-KJNodes, Comfyui_Minimax_h3_latent_Upscaler, with their pip requirements in ComfyUI's `.venv`; the workflow copied unchanged to `user/default/workflows/AI-Brief-H3-Singularity-DualSampling.json`. **Still owed:** `BlockSparseAttention` is a ComfyUI core node added 2026-09-06 and the checkout is 0.34.0 of 2026-08-29, so the core needs an update; `easy float` (ComfyUI-Easy-Use) is not installed because that pack runs pip installs from inside its modules; the text encoder `qwen3vl_32b_minimax_h3_int8_convrot.safetensors` (27,141,342,152 B, Comfy-Org/MiniMax-H3) waits for the CEO's word (over 20 GB; the nvfp4_awq build of the same encoder is on disk); the video VAE is named `Minimax\…` (a Windows subfolder) — the same file is on disk and must be picked in the node.)

The resolution table in the note (copied exactly, "Output (multiple=32)"): 0.2 → 608×352 · 0.3 → 736×416 · 0.4 → 864×480 · 0.5 → 960×544 · 0.6 → 1056×608 · 0.7 → 1152×640 · 0.8 → 1216×672 · 0.9 → 1280×736 · 0.98 → 1344×768 · 1.0 → 1376×768 · 1.2 → 1504×832 · 1.5 → 1664×928 · 1.8 → 1824×1024 · 2.0 → 1920×1088 (all 16:9). So his 9:16 at 0.5 MP = **544×960** first pass; ×1.25 ≈ 680×1200 after the latent upscale (INFERRED, alignment to 32 not shown).

### A2.3 What each addition is, from its own page (looked up 2026-12-03)

- **Singularity ref2va** (WarmBloodAban): "fine-tuned fusion model" of H3 checkpoints `ref`, `fl`, `b25-49`; claims "HDR image quality & blur reduction", "Distant face restoration", **"Clean & natural aesthetic: reduces excessive skin shine and unnatural glossy textures"**, "Expressive facial dynamics". Files: v1.3_int8 34.0 GB, v1.3 Pruned int8 20.97 GB, v1.3 Pruned w4a8 11.77 GB, **v2 int8 34.0 GB, v2 pruned int8 20.97 GB, v2 bf16 66.28 GB**. Apache-2.0 (as tagged; it is a derivative of H3 whose own licence is the MiniMax H3 Community License). Created 2026-09-05, last modified 2026-10-23, 1,107,326 downloads last month. V2 card: keep prompts under ~5,000 characters; add style keywords ("photorealistic, natural lighting, realistic textures").
- **Turbo 4-step ref2v LoRA** (Comfy-Org/MiniMax-H3, `loras/minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safetensors`, 1.96 GB). Same folder also has `minimax_h3_fl2v_turbo_4step_v1.0_768p`, `…fl2v_turbo_8step_v1.0`, `pika_h3_flex_ref2va_v1_bf16`, `pika_h3_flex_fl2va_v1_bf16`. Repo licence: MiniMax H3 Community License; 32.2 M downloads last month.
- **LMS LoRA** (Alissonerdx, `loras/minimax_h3_lms_v1.0_r64.safetensors`, 1.24 GB, rank 64). Its own guide: *"for sharpening a source video while keeping a natural, photorealistic appearance. It is intended mainly as a second pass over an existing clip."* Use: *"Put the source video into `MiniMaxH3AddGuide`, … `frame_idx = 0`, match the output resolution and frame count to the source. Start with LoRA strength `1.0`."* Fixed caption: *"Enhance this video with sharp, crisp details while preserving a natural photorealistic appearance."* **Finding: in The AI Brief's graph the LMS LoRA is loaded at 0.5 into the generation model with no aligned source guide (all Video Reference groups bypassed) and without the fixed caption — not the way it was trained. What it contributes there is not shown by anyone.** Repo licence "mixed-asset-licenses"; 300,669 downloads last month; last modified 2026-11-16.
- **Realism People LoRA** (fal, `h3-realism-people-t2v-i2v-r2v.safetensors`, 0.13 GB, rank 32, 1,500 steps). Trained on **176 hand-curated live-action clips centred on people**, slow-motion retimed, normalised to 24.000 fps, structured scene captions; 16 configurations compared by same-seed human review; *"training resolution turned out to matter more than [rank or steps]. Skin texture, pores, fine hair and grain live in high spatial frequencies."* Trigger `r34l1sm` (start the prompt with it), scale 1.0 intended, 0.6–0.8 lighter. Works t2v/i2v/ref2v. MiniMax H3 Community License. 140,340 downloads last month, created 2026-08-10. By Lovis Odin at fal. **Finding: the two prompts he shows on screen (A2.4) do not contain `r34l1sm`.** Successor of fal/MiniMax-H3-Realism-LoRA (that repo now returns a login wall — removed or gated).
- **Latent upscaler** (LBH-123-AI): `minimax_h3_latent_upscaler_3d_conv_v1` bf16/fp16 0.69 GB, `…2d_conv_v1` 0.36 GB; node pack MIT, 877 stars, pushed 2026-11-10; HF repo Apache-2.0, 466,790 downloads last month. Description warns the old filename was renamed (old link 404s). Alissonerdx also publishes `latent_upscaler/h3_upscaler_lms_v0.1.safetensors` (0.69 GB) — the same upscaler fine-tuned 2,000 steps on the LMS sharpness data ("may improve perceived detail, but does not reliably reconstruct text, logos or fine structures").

### A2.4 The prompts on screen, copied exactly

**Prompt 1 — the tears/dialogue test (shown full-screen at 2:01–2:02, in the 87-node graph's "Generation Prompt"):**

```
subject_definitions:
<Subject 1> is the adult female character from <Picture 1>, preserving her facial identity, natural skin texture, subtle under-eye shadows, wavy brown hair tied in a loose low ponytail, and wearing a soft beige cashmere sweater.

summary:
[reference generation + audio reference] A 15-second emotional dialogue scene. <Subject 1> is delivering a difficult truth. The performance focuses on the causal chain of emotion: hesitation, physical breathing cues, vocal breaks, and natural eye movements.

retention_analysis:
<Subject 1>: fully_preserved - facial identity, skin texture, and clothing remain consistent.
<Picture 1>: fully_preserved - visual identity reference.

detailed_description:
[Shot 1] From 00:00.000, an over-the-shoulder shot from a low angle. <Subject 1> sits at a wooden table in a softly lit, dusty room. Sunlight streams through a window, creating visible dust motes. She is looking down at her hands. Her breathing is uneven. She slowly raises her head to look directly into the lens. Her eyes are slightly red, and her lower lip trembles just a millimeter.

[Shot 2] At 00:04.000, the camera slowly arcs to a straight-on medium close-up. She takes a shaky, visible breath, her chest rising under the cashmere sweater. She swallows nervously. She opens her mouth to speak, but stops, her jaw tightening as she fights back tears. She speaks in a fragile, breathy voice:
<d>[English] <inhale> I didn't... <pause> I didn't mean to leave it like that.</d>

[Shot 3] At 00:09.000, a single tear escapes, tracking naturally down her cheek without distorting her skin texture. She wipes it away quickly with the back of her hand, a physical gesture of trying to regain composure. Her voice cracks slightly on the next words, dropping to a near whisper:
<d>[English] But I had no choice. <pause> You have to believe me.</d>

At 00:14.000, she holds the camera's gaze, her chest falling as she exhales a long, shaky breath. The camera remains static, capturing the raw, unpolished reality of her micro-expressions until 00:15.000.

Maintain strict lip-sync with the dialogue. Preserve natural skin imperfections, realistic eye moisture, and physically plausible hand movements. Do not exaggerate the crying; keep it grounded and restrained.

overall_soundscape:
Quiet room tone with the faint, muffled sound of distant city traffic. The subtle rustle of her cashmere sweater as she moves her hand to her face.

non_diegetic_music:
N/A.
```

**Prompt 2 — the "tungsten close-up" prompt (2:49 and 3:50, in the red "Input Text (Prompt)" node of the 29-node graph):**

```
subject_definitions:
<Subject 1> is the character from <Picture 1>, preserving their exact facial identity, natural skin texture, visible pores, subtle facial asymmetry, and wardrobe. Their physical proportions and identity remain strictly consistent.

summary:
[reference generation] Create a 15-second intense, close-up cinematic sequence in a dimly lit room. The scene relies on warm tungsten lighting, realistic sweat simulation, subtle muscle twitches, and a slow, psychologically pressing camera movement. No dialogue.

retention_analysis:
<Subject 1>: fully_preserved - facial identity, skin texture, hair, and clothing remain completely consistent.
<Picture 1>: fully_preserved - visual identity reference.

detailed_description:
[Shot 1] From 00:00.000, an extreme close-up frames the right side of <Subject 1>'s face. The lighting is intensely warm and directional: a single 3200K tungsten practical lamp from off-camera right casts a rich amber key light across their cheekbone, leaving the left side in deep, warm shadow. Their skin shows natural texture, fine pores, and a subtle, realistic sheen of sweat forming near the temple. They stare directly into the lens with a cold, unblinking gaze. The camera is locked on a static tripod with barely perceptible handheld micro-vibration.

[Shot 2] At 00:05.000, the camera begins a very slow Push In with small amplitude. <Subject 1>'s jaw muscle twitches subtly. They swallow hard; the movement of their throat is visible, and a single bead of sweat tracks slowly down their jawline, catching the warm light. Their eyes dart to the lower left for a fraction of a second, then snap back to the lens with renewed, intense focus.

[Shot 3] At 00:10.000, the camera is now in a tight macro close-up on their eyes and mouth. The realistic eye moisture reflects the warm amber light. They take a slow, shaky inhale, their nostrils flaring just a millimeter. The warm rim light separates their hair from the dark background with a soft highlight rolloff. The camera holds perfectly still as they exhale slowly, their shoulders dropping a fraction of an inch. The frame freezes on their intense, unblinking gaze at 00:15.000.

Maintain strict identity consistency. Preserve realistic facial asymmetry, natural blink timing, physically plausible skin deformation, and accurate warm-light reflections on moist skin. Do not smooth the skin; retain all natural imperfections.

overall_soundscape:
Dead quiet room tone with a faint, low-frequency electrical hum from the tungsten lamp. The subtle, wet sound of swallowing and the faint rustle of clothing as they breathe heavily.

non_diegetic_music:
A low, sustained, warm cello drone that gradually increases in tension, joined by a single, sparse, dissonant piano note at 00:10.000 that fades out slowly.
```

Note: the man in Test 2 *speaks* the same two dialogue lines as the woman, while Prompt 2 says "No dialogue" — so Prompt 2 is not exactly the prompt behind the Test 2 result. The prompt behind each shown result is therefore **not fully known**.

**Prompt 3 — alley test, tail end only (3:50, 4K):** "…hair lags slightly behind the head movement due to the momentum, then settles. The warm amber light catches the moisture in their eyes and the texture of their jacket as it moves with physically plausible cloth dynamics. [Shot 3] At 00:10.000, the camera pushes in to a tight close-up of their face as they lock eyes with the lens. Their breathing remains heavy but controlled. They wipe a bead of sweat from their brow with the back of their hand. Their expression shifts from exhaustion to cold, determined focus. The warm rim light creates a sharp separation between their silhouette and the dark, out-of-focus background. They take one final, deep inhale as the frame freezes at 00:15.000. Preserve realistic motion blur on the hair and natural weight transfer. Ensure cloth folds react naturally to the body movement. Maintain strict facial identity and realistic skin texture under the warm, high-contrast lighting. overall_soundscape: Heavy, rhythmic breathing. The distant, muffled hum of city traffic. The subtle scuff of boots on wet concrete and the faint rustle of the jacket. non diegetic music: …" (rest scrolled off).

The prompt format itself is the H3 structured-caption format (`subject_definitions` / `summary` with a task tag in brackets / `retention_analysis` / `detailed_description` with `[Shot n] At mm:ss.mmm` / `overall_soundscape` / `non_diegetic_music`; speech as `<d>[English] … <pause> … </d>`, breath as `<inhale>`). It is the same structure Alissonerdx's character-swap template uses (A5), so it is the model's caption language, not this creator's invention.

## A3. The evidence, as seen

**How the comparison is built — read this before the pairs.** "Before" is labelled "Minimax H3 Ref2v int 8" (goth, man, alley, influencer) or "Minimax H3 t2v int8 pruned" (the crying woman) and comes from a second, 29-node graph (node count "N: 29" visible at 3:50) with a red "Resolution Selector (Size)" set to **16:9, 0.8 MP**, duration 15.0. "After" ("Secret Workflow") changes at once: the checkpoint (stock → Singularity fine-tune), three LoRAs, the sampler (single → two-pass + latent upscale), and for the woman test the mode (t2v without the reference picture → ref2v with it). One output per side, no seeds shown. **No single variable is isolated; the video does not show what the LoRAs alone do.** The only isolated test of a LoRA is fal's own page (A3.6).

Every frame below was read at 4K unless marked 720p.

**A3.1 Goth woman (1:09–1:48).** Before: extreme macro (1:24) shows wet, glossy, "lizard-scale" skin — a dense regular grid of raised pores with specular highlights on every bump, bright red dots, a skin surface no camera records; lips glossy lacquer; eye macro wet with blue-white rim light. After (1:39–1:45): matte skin, fine irregular texture, a few faint marks, soft, low contrast, darker grade; lips matte with fine vertical lines; eye natural with lashes clumping. Before reads as "AI hyper-detail"; after reads as a soft film close-up. After is softer than a real 4K close-up — whether that is the model or YouTube compression cannot be separated. Mouth while speaking (1:36–1:38): plausible, no teeth artefacts visible. Would the after pass as filmed: as a dark music-video close-up, plausibly yes; the macro is too smooth for a true macro lens.

**A3.2 Woman crying, 9:16 (2:03–2:49).** Before ("t2v int8 pruned"): harsh sun through window, crushed shadows + blown highlights, saturated; the woman's face is a different person from the reference; violet bruise-like under-eye; tears are thick glossy beads that stand on the skin (a drop hangs at the chin, 2:12–2:15); crying exaggerated (brow furrow, open mouth). Hands to face at 2:10, 2:21 — fingers plausible. After: soft window back-light, muted beige, lower contrast; tear thin and wet-looking on the cheek (2:31–2:37); restrained crying as Prompt 1 asks; matches the reference woman (dark hair, low ponytail, sweater); hand wipe at 2:34 natural, sleeve over hand. Skin matte with a few freckles, but soft — pores not resolved at this framing. After is the more believable of the two, partly because Prompt 1 asked for restraint and the base run was text-only.

**A3.3 Man crying with a character sheet (2:58–3:45).** Before: oversaturated amber backlight, floating particles in the air ("no clue what's flying in the background" — he says it), wardrobe changed from the sheet's black T-shirt to a grey jacket; skin glossy with many dark spots; red swollen eye-rims; tear = one thick milky gel streak from eye to jaw (4K pair `frames/A-4k/pair-man-face.jpg`); beard stubble crisp. After: black T-shirt kept (matches the sheet), warm rim light, dim interior; tear thin, translucent, short; eyes moist with pink rims; skin matte, fine texture, **less micro-detail than before** — cheeks look slightly smeared; stubble beard present but soft, hairs not individually resolved in 4K. Hand wipes at 3:31, 3:40 plausible. Mouth talks; teeth plausible. Would pass as filmed in a fast cut; in a held close-up the softness reads as heavy noise reduction.

**A3.4 Alley, physical strain (3:57–4:48).** Before: cartoon-orange brick wall, over-lit HDR look, face glossy with a sweat patch like a spray of glitter on the forehead (4:10), sweat drops as white beads; motion: head turns, a hand over the forehead at 4:08–4:10 (hand plausible), whip motion at 4:12 with heavy blur. After: dark amber, low key, the wall and walls in shadow, several "shots" within one 15 s generation (wide at the wall 4:23, back view 4:27, medium 4:30, close-up 4:33) — the multi-shot structure of the prompt executed; skin matte with a fine sweat sheen and visible pores on the forehead; beard texture fine; motion blur on fast head turns (4:26, 4:37, 4:41) looks like a 180° shutter. The lowest contrast of all tests; shadows lifted grey. Would pass as a dark indie-film shot.

**A3.5 Influencer (4:48–5:18).** Before: mirror selfie with an iPhone in hand, ceiling decor, talking with big gestures; skin tone even, freckles, hair glossy; looks like a polished influencer. After: front-camera selfie POV (arm out of frame), plain bedroom, flat window light, freckles, matte skin, hair less glossy, talking, head tilts, frown at 5:15–5:18; **logic error at 5:12–5:13: a second phone appears in her hand while the shot is supposedly from her own phone** (`frames/A-4k/c-312.png`). Skin and light would pass as a real phone video; the second phone would not.

**A3.6 The LoRA in isolation — fal's own same-seed video (watched for this report).** 19 pairs, "same prompt, same seed, adapter on vs off, trigger on both sides". Seen at full size (`frames/fal-realism-ba/pairs-full.jpg`): boxer — base wide-angle, glossy red lips, plastic sheen; with LoRA a tight close-up, sweat beads, real stubble, split lip with blood, pores and fine wrinkles, soft cinema light. Elderly woman interview — base already fairly real (blonde bob, wrinkles); with LoRA a different woman (short white hair), deeper crêpe wrinkles, flatter documentary light. **The LoRA changes composition and casting, not only texture** — same seed gives a different framing and often a different face (also visible on the fal page frame at 7:16–7:24: base 3/4 front view vs LoRA a profile macro). Practical consequence: with a reference picture (ref2v) identity is held by the reference; in t2v the LoRA will re-cast.

**A3.7 Two people talking.** The showreel (0:00–1:05, superhero shot-reverse-shot; 0:16–0:25 old woman and intruder in one frame; 5:36–5:52 café, old man and young man at a table) shows two-person dialogue scenes, but **none of them is labelled baseline vs workflow and none is shown with its graph** — they are evidence that the creator made them, not of what the method changes. Faces of real celebrities are used in the superhero scenes; the studio must not use that.

## A4. What is not shown (A)

- Not shown: any before/after with only one variable changed; the effect of the LMS LoRA in this graph; the effect of the latent upscaler alone; the turbo LoRA's cost in quality (4-step turbo is on in the "after" — it usually loses texture, yet the after looks better, so other parts must compensate — untested); seeds; generation times; the GPU.
- Not shown: product in hand (the only hand-held object is a phone, and it duplicates in one test); fast full-body motion (only head turns, a hand wipe, a small run-stop); long takes beyond 15 s; three or more people; lip-sync accuracy checked against audio (audio was in the video but not judged by me — I read transcripts and frames, I did not listen frame by frame).
- Proven by the frames: with this stack, the four test characters lost the glossy "AI-skin" and exaggerated tears of the stock int8 runs and gained a matte, restrained, film-graded look, and the multi-shot structured prompt was obeyed. Not proven: which component did it. The Singularity card itself claims "reduces excessive skin shine and unnatural glossy textures" — the checkpoint alone may be most of it.
- Also note for us: our local runs use "a compressed build, no LoRA". The baseline here ("Ref2v int 8") is close to that. The beards in his after are present but soft; nothing here shows a fix for "weak beards" specifically.

## A5. Tools, models, repos named — looked up (2026-12-03)

| Thing | Exists? | URL | Size | Licence | Activity / downloads |
|---|---|---|---|---|---|
| Minimax-h3_Singularity | yes | https://huggingface.co/WarmBloodAban/Minimax-h3_Singularity | v1.3 int8 34.0 GB; pruned int8 20.97 GB; pruned w4a8 11.77 GB; v2 int8 34.0 GB; v2 pruned int8 20.97 GB; v2 bf16 66.28 GB | apache-2.0 tag (base H3 community licence applies) | created 2026-09-05, modified 2026-10-23, 1.11 M dl/month, 955 likes |
| Comfy-Org/MiniMax-H3 (base weights, text encoder, VAEs, turbo LoRAs) | yes | https://huggingface.co/Comfy-Org/MiniMax-H3 | turbo LoRAs 1.96 GB each | MiniMax H3 Community License | modified 2026-11-15, 32.2 M dl/month |
| LMS LoRA + Alissonerdx pack | yes | https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI | LMS 1.24 GB | mixed per asset | modified 2026-11-16, 300,669 dl/month |
| Realism People LoRA | yes | https://huggingface.co/fal/MiniMax-H3-Realism-People-LoRA | 0.13 GB | MiniMax H3 Community License | created 2026-08-10, 140,340 dl/month |
| Latent upscaler | yes | https://huggingface.co/LBH-123-AI/Minimax_h3_latent_Upscaler · nodes https://github.com/LBH-123-AI/Comfyui_Minimax_h3_latent_Upscaler | 3d 0.69 GB, 2d 0.36 GB | HF apache-2.0; nodes MIT | nodes pushed 2026-11-10, 877★; 466,790 dl/month |
| rgthree-comfy (Lora Loader Stack) | yes | https://github.com/rgthree/rgthree-comfy | — | MIT | pushed 2026-10-30, 3,728★ |
| Video Helper Suite | yes | https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite | — | GPL-3.0 | pushed 2026-11-24 |
| "comfyui_fearnworksnodes" (badge on the H3 attention nodes) | **not confirmed** | the GitHub repo fearnworks/ComfyUI_FearnworksNodes (last push 2024-08-05) lists token-count nodes, not H3 attention nodes; a fork coolrna/ComfyUI-FearnworksNodes-v2 exists (2026-09-10). The source of "MiniMax H3 Mem Eff S… / Model Sparse Attenti… / Chunk Fee…" is UNVERIFIED. | | | |
| His workflow JSON | exists (Gumroad page) | https://shahzaib632.gumroad.com/l/minimax-h3-plastic-skin-dual-sampling | | "pay what you want · $0" | not downloaded (needs checkout email) |

### Other H3 realism / skin / amateur / phone LoRAs published since (searched HF API + Civitai API, 2026-12-03)

Hugging Face (filter `base_model:adapter:MiniMaxAI/MiniMax-H3` + name searches; "dl" = last 30 days):

| Repo | What it says it does | dl | Created |
|---|---|---|---|
| https://huggingface.co/Efficient-Large-Model/Open-H3-Regenerate-2K | NVIDIA Sana team; open replacement for the closed "H3-Regenerate-2K" API: 3-step refinement that regenerates a 768P H3 draft (1344×768, 121 frames) at **2560×1440**; 87 s per 5 s clip on one B200 (22 s with their engine) | 3,277,377 | 2026-10-26 |
| https://huggingface.co/prithivMLmods/MiniMax-H3-Facial-Realism-CloseUp | close-up facial realism LoRA, trigger "Facial Realism:", examples at 4–6 steps with H3 Fast; "experimental, may generate artefacts" | 36,014 | 2026-08-31 |
| https://huggingface.co/Pika-Labs/Pika-H3-Flex | post-trained H3, 6 steps, up to 12 references, native 480p/768p; 1080p–4K only via Pika API | 146,677 | 2026-10-29 |
| https://huggingface.co/siraxe/3d_to_real_detail_slider_H3 | "detail slider test, turned more into 3d > real slider" | 494 | 2026-08-16 |
| https://huggingface.co/neph1/minimax_h3_handheld_shaky_camera | handheld shaky-cam LoRA (Civitai mirror) | 523 | 2026-09-26 |
| https://huggingface.co/Imagineer13/H3-Anti-Burn-LoRA | for chained continuation clips: stops faces "burning"/crunchy skin from clip to clip; start 0.5; not for clip 1; measured face burn +61 % → +4 % | 10,293 | 2026-10-14 |
| https://huggingface.co/speach1sdef178/MiniMax-H3-X2-Detail-VAE | 2× decode VAE + detail node (research release) | 40,941 | 2026-09-30 |
| https://huggingface.co/S3ckn11g0r/CROWN-H3-InstaGirl-TikTok-DeepFocus | social/phone look | 758 | 2026-11-11 |
| https://huggingface.co/Coffmeteor/MiniMaxH3-Realism-Turbo-Remix | realism + turbo remix | 987 | 2026-10-28 |
| RunningHubAI/rh-minimax-h3-digicam-realism-improve-lora · rh-crown-instagirl-tiktok-realism-minimax-h3-ig-lora | RunningHub mirrors, 0 downloads; originals not traced | 0 | 2026-10 / 11 |

Civitai (API, type LORA, base model "MiniMax H3"; "dl" = all-time):

| Model | Says | dl | Published | Commercial flags |
|---|---|---|---|---|
| InstaPic: Ultrareal Authentic Social Media (H3 V3) — https://civitai.com/models/2168120 | candid IG/TikTok look, "destroy the AI look"; file Instapic_M3_V3.safetensors 148 MB | 34,088 | 2026-11-15 | Image, RentCivit |
| Better Human Motion H3/LTX 2.5 — https://civitai.com/models/2734359 | "realistic movement and temporal consistency", 720×1280, 15–30 steps, weight 0.4–0.8 | 21,311 | 2026-08-22 | Image, Rent |
| Natural Face & Speech H3/LTX 2.5 — https://civitai.com/models/2925394 | "full face muscle dynamics with clear English speech", weight 0.6–0.8 | 6,589 | 2026-09-19 | Image, Rent |
| Minimax H3 Cinematic V2 — https://civitai.com/models/2890588 | against "plastic appearance, over-sharpening, harsh lighting"; strength 0.85 (the same channel compared it: video wd5J-fDh3wM) | 10,507 | 2026-10-20 | Rent |
| MMH3 Realism Slider V2 — https://civitai.com/models/3041489 | "less plastic shine, more natural skin"; rank 16 on attention + MLP so it also changes smooth *reference* skin in ref2va (V1 did not) | 5,481 | 2026-11-11 | Image, Rent, Sell |
| Polyhedron: Perfect Eyes // Perfect Skin // Perfect Hands (t2va) — https://civitai.com/models/2899220 | skin/eyes/hands; trigger `perfe8ct`; "might be overtrained, use lower weights" | 4,935 | 2026-08-29 | none listed |
| FaceSwap – MiniMax REF2VA — https://civitai.com/models/2940916 | swaps the reference video's face with the reference image's; trigger `Faceswap`, strength 1 | 3,976 | 2026-09-15 | Image, RentCivit |
| Candid Amateur iPhone (**H3 Image**, not video) — https://civitai.com/models/3012015 | removes golden-hour/DSLR look: sharp background, flat everyday light, real clutter | 11,121 | 2026-11-27 | Rent, Image |

None of these was tested by me; only fal's LoRA has a published same-seed comparison that I looked at.

## A6. Skill-ready procedure — "H3 ref2v, matte-skin dual sampling" (from The AI Brief)

Steps marked **[seen]** were read on screen or in his description; **[inferred]** were not.

1. Install ComfyUI with native MiniMax H3 nodes, rgthree-comfy, Video Helper Suite, the LBH latent-upscaler node pack. **[seen, description]**
2. Download into ComfyUI: `diffusion_models/Minimax-h3_Singularity_ref2va_v1.3_int8.safetensors` (or the v2 int8, newer — **[inferred]** choice); `text_encoders/qwen3vl_32b_minimax_h3_int8_convrot.safetensors`; `vae/minimax_h3_video_vae_fp16.safetensors`, `vae/minimax_h3_audio_vae_fp32.safetensors`; `loras/minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safetensors`, `loras/minimax_h3_lms_v1.0_r64.safetensors`, `loras/h3-realism-people-t2v-i2v-r2v.safetensors`; `latent_upscale_models/minimax_h3_latent_upscaler_3d_conv_v1_bf16.safetensors`. **[seen]**
3. Make the character reference: one image with four full-body views (front, three-quarter, profile, back) on grey and four head views below; he made his with ChatGPT image (file names "ChatGPT Image Sep … 2026"). Feed it to Image Reference 1; leave image refs 2–4 and video refs bypassed. ref_image_size = max. **[seen]**
4. Model chain: Diffusion Model → attention nodes (Mem Eff S…, Sparse Attention, Chunk Feed-forward; Low VRAM bypassed) → LoRA stack: turbo 4-step 1.00 → LMS 0.50 → Realism People 1.00. **[seen values; order inferred]**
5. Size and length: 9:16, 0.5 MP, multiple 32 (= 544×960); duration 15.0 s at 24 fps (frames must be 17n+5 — **[inferred]**).
6. Prompt: the structured H3 caption (A2.4 Prompt 1 is the template to copy): subject_definitions tying `<Subject 1>` to `<Picture 1>` with skin words ("natural skin texture, visible pores, subtle facial asymmetry"); summary with task tag `[reference generation]` (+ `audio reference` if audio); retention_analysis; detailed_description as timed shots `[Shot n] At 00:0X.000` with micro-actions (breath, swallow, lip tremble, eye dart, hand wipe); a closing line "Preserve natural skin imperfections… Do not smooth the skin… Do not exaggerate the crying"; overall_soundscape; non_diegetic_music; speech in `<d>[English] … <pause> … </d>`. Add `r34l1sm` at the very start if the Realism People LoRA should work as its author intends (**[inferred]** — he did not, on the prompts shown).
7. Sampling: BasicScheduler simple, 6 steps, denoise 1.0; SplitSigmas at step 2; ExtendIntermediateSigmas (2, 1.00→0.00, linear) on the first part; euler; Primary Sampler (SamplerCustomAdvanced). **[seen values; wiring inferred]**
8. Second pass on the remaining sigmas ("Second Sampling Pass"). **[seen node; inputs inferred]**
9. Separate AV latent → Optional Latent Upscaler (scale by multiplier, 1.25, align 32, temporal chunking on, bf16) → Concat AV latent → Final AV Sampler with DisableNoise. **[seen nodes/values; wiring inferred]** Mute the upscaler if VRAM is short. **[seen, description]**
10. Decode video + audio; save h264-mp4, yuv420p, crf 19, 24 fps. **[seen]**
11. Judge at full size: skin must be matte with irregular texture (no bead-grid, no glitter sweat), tears thin and translucent, no second phone / extra objects. **[our rule, not his]**

Test we should run before adopting (not his): same prompt + reference + seed, adding one component at a time — (a) stock ref2va int8, (b) Singularity, (c) + Realism People 1.0 with `r34l1sm`, (d) + LMS 0.5, (e) + dual pass, (f) + upscaler; and LMS used the right way (second pass with AddGuide of (c)'s output, strength 1.0, fixed caption).

---

# VIDEO B — AI Savvy, "Don't Use Luma Ray 3 Modify Until You Watch This!"

## B1. Topic map (his chapters: 0:00 Intro · 0:38 Setup · 1:12 Modify Video · 3:15 Modify With Keyframes · 3:58 Character Reference · 5:02 Outro)

| Time | Content |
|---|---|
| 0:00–0:11 | Talking head; Luma's promo pairs "Input Video" vs "RAY3 MODIFY" (girl in living room → jungle ruin; car on road → night / autumn / snow; two men in a street → stylised toy-like characters). |
| 0:16–0:27 | His own 9:16 pairs: beach surfboard → cyberpunk hoverboard; yard stick → dojo samurai; towel-cape on broom → quidditch robe; helmet carry → MotoGP rider in a tunnel; garden → ghost rider in flames; kettlebell squat → astronaut on Mars. |
| 0:28–0:38 | "after burning over 50,000 credits" — on screen "51,602/60,000 Credits Used". |
| 0:39–1:12 | Setup: new board; Video → Modify; Ray3; resolution; the four input buttons. |
| 1:13–1:22 | Luma's examples: dancer (Original + Outputs 1–3), backpacker (forest / desert / snow), yoga room (fire). |
| 1:23–1:41 | Text-only test "Turn me into Spider-Man climbing a sky scraper" → result. |
| 1:42–1:57 | Luma's "Limitations" text (highlighted). |
| 1:57–2:40 | Modify Start Frame (Luma editor "MODIFY V2"), 2 versions; Nano Banana Pro in Gemini as an alternative; upload as start frame. |
| 2:40–3:10 | Strength popover: Adhere / Flex / Reimagine; choose Flex. |
| 3:10–3:15 | Result: crawling on paving → Spider-Man on a glass skyscraper. |
| 3:15–3:58 | Modify with Keyframes: Luma's examples (ballerina → flower dress; ice fist → fire; plane window → balloons); his werewolf: start frame unchanged, end frame "turn me into a werewolf", Reimagine. |
| 3:58–5:02 | Character Reference: Luma's examples (shopper → ogre; girl → hulk; two men → toys); his Shrek test with "USE CHARACTER" in the start-frame editor, prompt "change the character, keep the composition", strength low Flex / high Adhere. |
| 5:02–5:25 | Outro. |

## B2. The exact method, as seen

**Model and settings on screen (0:47–0:55, 1080p):** tabs "Describe · Keyframe · Reference · **Modify**"; Images / **Videos**; for Describe: aspect 9:16 · 3:4 · 1:1 · 4:3 · 16:9 · 21:9, "1080p", "Ray3", "1v", "5s", "SDR", "Cost — 330 credits"; for Modify: aspect greyed out, **"Cost — 170 credits · Modify uses the format and aspect ratio of the attached media"**; Resolution 540p / 720p / 1080p (1080p chosen); model menu "Ray3 — Aesthetic quality and high motion — No queue", legacy "Ray2", "Ray2 Flash". The prompt bar reads "MODIFY · VIDEO · RAY3 · 16:9". After upload, four controls appear: **+ START FRAME / MODIFY FRAME**, **+ 5s FRAME / MODIFY FRAME** (end frame), **CHAR REF**, a text box "Describe your changes…", **STRENGTH**, DRAFT toggle.

**Source footage:** "maximum duration is 10 seconds" (transcript 0:53). His own clips: phone footage, handheld or locked, one person, full body or 3/4, daylight, clear simple motion (crawl, raise arms, roar, frown, head turn). Luma's limitation text (1:42, copied): *"Experiment with the Modify Strength Levels. Depending on what your modification is, you should set the value from adhere to reimagine for the best result. · To ensure the instruction lands properly, make sure the target of the modification is present in the Start or End Frame. · When uploading a video that is not part of the preset aspect ratios, we will crop into one of our preset aspect ratios. Video modification might degrade during this aspect ratio process."*

**Strength (1080p crops 2:43–3:00):** a three-segment slider, each segment with three stops (he: "nine options"). Labels: **"Adhere to structure and performance details"** · **"Flex the structure and performance creatively"** · **"Reimagine performance"** (Luma's own preview thumbnails change with the stop: grey-haired man in an alley at Adhere-1 → corpse-paint rocker at Adhere-3 → cyborg with visor at Flex → horned creature at Reimagine). The text-only test result carries the tag "FLEX 2 · RAY3" (1:32, read at 720p).

**His rules, each with the shown result:**

| # | Rule | Shown result |
|---|---|---|
| 1 | Don't type a prompt and generate. | 1:23–1:41: prompt "Turn me into Spider-Man climbing a sky scraper", no frames, Flex 2 → the man becomes Spider-Man **crawling on the same paving path among the same plants**: costume applied, body and motion kept, the "skyscraper" ignored. He calls it "average at best… movement distorted… background changed"; in the frames the background is unchanged and the motion follows the source. |
| 2 | Put the target of the change in the start or end frame (Luma's own rule). | 1:57–2:18: "Modify Start Frame" opens an image editor (model "MODIFY V2"); prompt "Turn me into Spider-man climbing a s[ky scraper]"; 2–3 versions; the chosen one turns the top-down view of the paving into a top-down view of a glass curtain wall with Spider-Man on it — the ground plane is reinterpreted as a wall. |
| 3 | If Luma's editor fails, edit the frame elsewhere and upload with "+ START FRAME". | 2:22–2:39: download the frame; Gemini "Show thinking (Nano Banana Pro)" with "turn the character into spider-man climbing a wall on a sky scraper" → Spider-Man on a brick wall beside a skyscraper; he names "NanoBanana Pro, CDream 4.5 [Seedream 4.5] or even Photoshop". |
| 4 | Pick strength: Adhere for retexture, Flex for transformation with motion kept, Reimagine for total change. | 3:06–3:15: Flex; result: Spider-Man climbs the glass wall with the source's limb timing (3:12–3:15), sun flare, camera looking down; body motion matches the crawl frame-for-frame. Would pass as a stunt/VFX shot at a glance; suit and wall too clean. |
| 5 | Keyframes for transformations: leave start as is, modify the end frame. | 3:30–3:58: start frame = original, end frame edited "turn me into a were[wolf]", 3 versions, Reimagine ("Reimagine 1" label on the result, his words: "tested different levels of flex and reimagine"). Result: human for the first seconds, then fur spreads over arms and chest and the head becomes a wolf, roaring when he roars (3:56–3:58). The background wall is unchanged throughout. |
| 6 | Character reference: upload the character image, then **open Modify Start Frame and tick "USE CHARACTER"**, prompt "change the character, keep the composition", then go back and set a low Flex or high Adhere. | 4:14–4:58: Shrek image as CHAR REF; start-frame editor with "USE CHARACTER" checked, 7 versions tried; strength popover moved between Flex and Adhere (Adhere at 4:53, back to Flex 4:55–4:56). Result (4:58–5:02, `frames/B-hd/shrek.png`): head replaced by Shrek, green arms, his black Nike T-shirt and grey studio wall kept; head turn and lean kept; **his one-raised-eyebrow expression becomes a symmetric frown; the Shrek head is oversized and floats off the neck when he turns.** |

Prompts typed on screen (exact): "Turn me into Spider-man climbing a sky scraper" · "turn the character into spider-man climbing a wall on a sky scraper" (Gemini) · "turn me into a were…" (cut off) · "change the character, keep the composition".

## B3. The evidence, as seen

- His own 9:16 pairs (0:16–0:27): pose and motion survive every time; identity and body change completely; backgrounds fully replaced. Lighting is re-generated, not matched (Mars astronaut has no shadow consistency with the ground fire). These are transformation/fantasy, not "same person, new wardrobe, filmed look".
- Spider-Man (B2 #1, #4): motion transfer is the strong part — limb timing from a real person reads as human. Surfaces are CG-clean.
- Werewolf: the fur growth is gradual and convincing as a creature effect; face/teeth at the end are creature, not human.
- Shrek: performance survives at the level of head motion and general mood; fine expression (single raised brow, mouth shape) is lost; proportions break. 1080p was enough to see it.
- Luma's promo pairs (dancer, backpacker, yoga, car): not his, no settings, shown for 3–4 s each.
- Not judged: audio (Modify outputs here are silent or muted in the edit).

## B4. What is not shown (B)

- No realistic person → realistic other person (the studio's case: same performance, new face/wardrobe/place, filmed look). Every own test is a costume or creature.
- No dialogue, no lip-sync, no two people (except Luma's toy-characters promo), no product in hand, no clip longer than his ~6–8 s ("1080p · 6s" tag on the first result), no film scene.
- No credits per result, no failure count (only the 51,602 total).
- What it proves: start/end-frame editing + strength choice controls how far Modify departs from the source, and a real body performance carries over. What it does not prove: photoreal identity swaps, facial micro-expression fidelity, or anything about Ray3.14 / Ray 3.2 (the video is Ray3, January 2026).

## B5. Tools named — looked up (2026-12-03)

- **Luma Dream Machine, Ray3 Modify** — https://lumalabs.ai. Since the video: **Ray3.14** ("Ray3Pi") Modify Video supports **up to 18 s**, 540p 120 / 720p 240 / 1080p 960 credits per 5 s, no HDR/EXR with Modify; Ray3.14 has **no character reference**, web/iOS only, not API (https://lumalabs.ai/learning-hub/ray3-faq). **Ray 3.2** V2V on the API: 5 s = 180 / 240 / 360 / 720 credits at 360p / 540p / 720p / 1080p, 10 s double; HDR ×2, HDR+EXR ×3; V2V up to 20 s; source ≤ 30 s; billed per 5 s block (https://lumalabs.ai/api). The API page's own cost table implies ≈ $0.003 per credit (derived, not stated). Plans (https://lumalabs.ai/pricing.md, no date on page): Plus $30/mo (10,000 credits, commercial use), Pro $90/mo (40,000), Ultra $300/mo (150,000). Older help article said ~400 credits / 5 s Modify (https://lumaai-help.freshdesk.com/support/solutions/articles/151000214480-how-many-credits-do-modify-video-use-). The video description's link is an affiliate link (luma.1stcollab.com).
- **Nano Banana Pro** (Gemini app image model) — shown working in the Gemini UI; not looked up further.
- **"CDream 4.5"** = Seedream 4.5 (ByteDance image editor) — named only.

### Local equivalents for the same job (found while looking up; none watched in depth, none tested)

| What | URL | Says | dl (30 d) | Licence |
|---|---|---|---|---|
| Alissonerdx **Character Swap v1.1** (H3 ref2va LoRA, 80 MB) | https://huggingface.co/Alissonerdx/Minimax-H3-ComfyUI (docs/character-swap.md) | replaces the main subject of a guide video with the person in a picture; guide video through `MiniMaxH3AddGuide` frame_idx 0, picture as `<Picture 1>`; keeps "background, environment, lighting, camera, framing, body pose, hand and arm movement, head rotation, gaze direction, lip movement and facial expression"; 8 steps with a DMD turbo LoRA, optional LMS + latent-upscaler second pass at 1280×704; frames 17n+5; a full prompt template is published (`body_swap: …`) | 300,669 (repo) | BFS Character Swap licence: commercial video use allowed without permission; orgs > $1 M revenue must credit; no hosted API/SaaS |
| Alissonerdx Head Swap v1.0, Motion Transfer v1.0 / TARA / FFP, VFX Edit | same repo | head only; pictures perform a guide's motion; TARA keeps the timing of a source performance | — | per asset |
| **Viggle Remake** (two H3 LoRAs, recast / edit) | https://huggingface.co/Viggle/Viggle-Remake | "Remake any video… recast, new outfits, weather… with the original motion, camera, timing and soundtrack"; examples recast La La Land, The Matrix Reloaded scenes; agent/MCP driven; ComfyUI support reported down to 12 GB | 428,580 | weights under MiniMax H3 Community License (third-party sources) |
| Viggle-Animate (33.1 B H3 ref2va fine-tune, character replacement from one repainted frame) | https://huggingface.co/Viggle/Viggle-Animate | per comfyui-wiki 2026-09-05 | — | — |
| FaceSwap – MiniMax REF2VA | https://civitai.com/models/2940916 | face only | 3,976 all-time | — |

These match the CEO's "take a real filmed performance, change the person/wardrobe/place" better than Luma Modify as shown, because they are made for human → human swaps and run on our local H3 — but I have not seen their results; the lead should send a reader to them.

## B6. Skill-ready procedure — "Luma Ray Modify, performance-preserving restyle"

1. Source clip: ≤ 10 s for Ray3 as shown (Ray3.14 now ≤ 18 s, Ray 3.2 ≤ 20 s), already in a Luma aspect ratio (9:16, 3:4, 1:1, 4:3, 16:9, 21:9) so it is not cropped; one main subject, clear body silhouette, steady exposure. **[seen + Luma doc]** Prefer daylight and a simple background **[inferred from his clips]**.
2. Luma → new board → Video → Modify → Ray3 (character reference needs Ray3; Ray3.14 has none) → 1080p. **[seen + doc]**
3. Upload the clip. **[seen]**
4. Never send a text-only Modify. Build the target frame first: Modify Start Frame (Luma editor) — or download the first frame, edit it in Nano Banana Pro / Seedream 4.5 / Photoshop, re-upload with + START FRAME. Iterate the still until it is right; stills are cheap, video is not. **[seen]**
5. For a change that should happen during the clip (transformation), keep the start frame as is and edit the end frame (+ 5s FRAME → Modify). **[seen]**
6. For a fixed new identity: CHAR REF = character image; open Modify Start Frame, tick USE CHARACTER, prompt "change the character, keep the composition", accept a version. **[seen]**
7. Strength: retexture/relight/wardrobe → Adhere (1–3); new character with the same motion → Flex (1–2) or high Adhere when using a character reference; total change → Reimagine. **[seen]** For a realistic person-to-person swap start at Adhere 3 / Flex 1 **[inferred]**.
8. Prompt box: describe the change in one short sentence matching the edited frame. **[seen]**
9. Generate; check face expression fidelity, head/neck proportions, hands, background stability. **[our rule]**

Where it breaks (seen): fine facial expression is flattened (Shrek); head proportions drift on a non-human reference; text-only prompts change the subject but ignore the scene change; any aspect ratio outside the presets is cropped and degraded (Luma's text).

---

# Channels — last uploads (not watched)

Files: `channels/the-ai-brief.tsv` (39 rows — the channel tab gave 39) and `channels/ai-savvy.tsv` (7 rows — the channel has 7 uploads). The plain `--flat-playlist` command returned no upload dates (NA); the files were re-written with `--extractor-args youtubetab:approximate_date`, whose dates are **approximate** (e.g. it gives 2026-10-04 for HJteqahyEKM, whose real date is 2026-09-21). Titles differ between runs (the channel A/B-tests titles).

Worth a deep watch for an AI advertising studio:

**The AI Brief**
- `wd5J-fDh3wM` H3 Cinematic LoRA vs Base MiniMax H3, Same Prompt, 14 Videos (bf16) — the only same-prompt LoRA-vs-base test on the channel; that LoRA targets "plastic look, over-sharpening, harsh light".
- `jKbhJykRoc4` MiniMax H3 Singularity V2 vs V1.3 — the checkpoint that may be doing most of the work in this video.
- `gF9QEfGKR4s` MiniMax H3 on Steroids V2 — Half the Time, Same Prompt — the follow-up of this exact workflow.
- `1x5CmHzce9E` I Tested the MiniMax H3 Merge Everyone's Hyping / TriPrism vs Regular MiniMax H3: 5 Movie Tests — newest (2026-12-02), checkpoint comparison.
- `BsZHh2Aa2fM` HyperFlow vs Pika Flex vs Base MiniMax H3: 6 Tests on a 16GB Card and `YQp50HeZyX0` Is Pika H3 Flex Actually Better? 8 Brutal Tests — model choice on modest hardware.
- `lXSSCwC34Uw` MiniMax H3 RefMod: This Tiny File Keeps Her Face Every Time — identity lock (title says NSFW; watch only for the method).
- `pj6UU2LiUfc` Can MiniMax H3 Keep Multiple Characters and Their Voices Consistent? — two+ people, voices: the CEO's dialogue case.
- `TY8bAoM9jWc` MiniMax H3 on Steroids: Hollywood Multi-Scene Long Videos — long multi-shot.
- `GQNRNhn_xis` How to Make Money With AI UGC Ads / I Made an AI UGC Ad Brands Pay Up to $450 — UGC ad workflow (Higgsfield-centred per title: study the creator's method, not the sponsor).
- `gAm3_1Q3eLU` Stop Paying for Motion Control. Do It Free. — local performance/motion transfer.
- `OCvTf34RlAk` This Workflow Makes Krea 2 Influencers Look Scary Real — realistic people stills feeding video.

**AI Savvy**
- `ldwNEuRRPZc` How to Edit Videos with Seedance 2.5 — video-to-video editing on a current model, the same job as Modify.
- `KWcU4t9ctSo` I Tested OpenArt VFX So You Don't Have To — VFX on filmed footage.
- `T4pt7BCAubA` This AI Knows Your Brand Better Than You Do — brand/ad workflow (topic not verified from title alone).

---

# What I could not do

- His workflow JSON (Gumroad, $0 with email checkout) — not downloaded; second-pass wiring and frame-count formula therefore INFERRED.
  2026-12-03: since obtained (see the dated note under §A2.2): `workflow/MiniMax_H3_Singularity_DualSampling_The_AI_Brief_EN.json`.
- The node pack of the "MiniMax H3 Mem Eff S… / Sparse Attention / Chunk Feed" nodes — badge says comfyui_fearnworksnodes; the public repo of that name does not show them; UNVERIFIED.
- GPU and generation times — never stated.
- Audio and lip-sync were not judged listening frame by frame; transcripts and pictures only.
- Alissonerdx character-swap examples, Viggle Remake examples, Civitai LoRA samples — looked up, not watched.
- fal/MiniMax-H3-Realism-LoRA (v1) — the repo answers with a login wall.
