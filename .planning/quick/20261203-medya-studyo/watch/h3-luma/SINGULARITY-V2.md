# MiniMax H3 Singularity V2 — the method of aiseek's video "New MiniMax H3 V2: Super Realistic AI Videos… for $0?"

Written 2026-12-03 by a hand of the lead of the Media Studio job. Companion to `METHOD.md` (same folder), whose §A2 holds the v1.3 system installed tonight.

**First correction to the brief:** this video is **not** from The AI Brief. It is from the channel **aiseek** (https://www.youtube.com/channel/UC4H90i3457E6N0oGU-Oh8Dg, "AiSeek · AI video tutorials"). It is a different creator with a different method: one sampling pass, a different LoRA, a different scheduler, and a different way of writing prompts.

Marks used: **SEEN** means read from a full-size frame or from the workflow file. **SAID** means spoken in the video (YouTube's own en-orig subtitles). **FILE** means read from his free workflow JSON or prompt page. **INFERRED** means deduced and not shown.

---

## 1. What was done

| Item | Value |
|---|---|
| URL | https://www.youtube.com/watch?v=YsPVEOQ8kE0 (the CEO's link had `&t=29s`) |
| Title / channel | "New MiniMax H3 V2: Super Realistic AI Videos… for $0?" · aiseek |
| Upload / length / views (yt-dlp, 2026-12-03) | 2026-11-03 · 11:42 (701.9 s) · 113,861 views · 2,515 likes |
| Source file | Best offered was **1440p** (2560×1440, AV1, 60 fps). No 4K exists. Downloaded to `~/.cache/link-watch/s2v2/YsPVEOQ8kE0-1440.mkv` (257 MB). |
| Transcript | YouTube's own `en-orig` subtitles, read whole (`~/.cache/link-watch/s2v2/transcript.txt`, 332 timed lines; my first conversion dropped 4 lines, I found that and rebuilt it). No local transcription was used. The `en` track returned HTTP 429; `en-orig` is the original. |
| Scene-cut sheets | 146 cuts on 13 sheets, all read (`frames/S2-sheets/cuts-*.jpg`). This video is a motion-graphics edit, so many cuts are transitions. |
| One frame per second | The **whole video** at 1 fps (702 frames, `frames/S2-1fps/`). Result and comparison passages are on 4×3 sheets: 0:00–1:26, 2:05–2:36, 3:50–5:20, 6:15–6:35, 9:24–10:08 (25 sheets, `r1…r5-*.jpg`). Every other passage is on 6×4 sheets (21 sheets, `w1…w5-*.jpg`). All were read. |
| Full-size crops | 50 full 1440p frames and crops in `frames/S2-full/`. Every node value below was read there. |
| Description links | All were opened. **Free workflow + prompts:** Patreon post 174282441 is public (`is_paid=false`, `min_cents_pledged_to_view=0`). Its two attachments were fetched over plain HTTPS **with no login, form or checkout**: `Super Realistic Minimax H3 Workflow - AiSeek.json` (72,102 B, sha256 `957998ae…5387479`) and `AISEEK_Minimax_H3_Singularity_V2_Prompts.html` (22,395 B, sha256 `26dc2be0…1f02`). Both are in `~/.cache/link-watch/s2v2/patreon/` and both were read whole. The post's 29 comments were also read through Patreon's public API. **One-click installer:** behind paid Patreon membership; not obtained. **Licence links:** the H3 LICENSE and QA were read. **"4K upscaling" link** (youtu.be/eYxjvYuLMbU): metadata only; see §3.9. |
| Model pages | Hugging Face API (files, sizes, sha256, licence, downloads) and the cards were read for WarmBloodAban/Minimax-h3_Singularity, prithivMLmods/MiniMax-H3-Facial-Realism-CloseUp, Abiray/Minimax-h3-Singularity-V2-Pruned-GGUF, lightx2v/Minimax-h3-Turbo and Comfy-Org/MiniMax-H3. The Singularity repo's own prompt spec (19.8 kB) was also read. |
| Local checks (read only) | The turbo LoRA on disk was hashed: same sha256 as both repos. The local ComfyUI core (0.34.0) contains every core node the workflow uses. Local GPU: RTX 5060 Ti, 16 GB. |

Nothing was downloaded except the video, the subtitles and the two free text attachments. No model was downloaded, nothing was generated, nothing was bought, and no account was opened.

---

## 2. Topic map

His own chapters are 0:00 · 0:36 · 1:46 · 2:32 · 2:54 · 3:28 · 5:20 · 6:31 · 7:40 · 8:37 · 10:20 · 10:44.

| Time | What is on screen / said |
|---|---|
| 0:00–0:09 | Result A: the "desk vlog". A woman at a desk talks to camera, 16:9, in a houndstooth jacket, lavender top, lime scarf and red flower. She touches her cheek. Sunlight hits her face at about 0:06. An "INPUT IMAGE" inset shows his 3-panel character sheet. |
| 0:10–0:29 | Two 9:16 results side by side. Left (B): a mirror selfie in a dressing room with a second character (brown halter top, bun), with its own sheet inset. Right (C): a walking selfie vlog outdoors with the houndstooth character. Right is frozen until about 0:21, then plays. |
| 0:30–0:36 | Result D: the "memories" montage. Seaside at sunset (0:30–0:32), then a train window (0:33–0:36). Inset: the face close-up only. |
| 0:37–0:47 | Motion graphics. 0:42–0:44: the desk clip again. **0:45–0:46: two women toasting with glasses**, from the same montage. |
| 0:47–1:01 | Hugging Face page of WarmBloodAban/Minimax-h3_Singularity, with v2_pruned_int8 (21 GB) circled. Abiray GGUF page with "MINIMUM · Q3_K_M · 8.9 GB · MINIMUM REQUIREMENT 8 GB". A "Downloading…" animation. |
| 1:02–1:05 | Full graph overview, "Super Realistic Minimax H3 Workflow - AiSeek". |
| 1:06–1:10 | The same desk clip labelled "PLASTIC SKIN / AI SLOP / PLASTIC SHINE" (a shiny-face frame). |
| 1:16–1:19 | "UNLIMITED VIDEOS" grid: 9 thumbnails with lengths 0:10, 0:10, 0:11, 0:10, 0:10, 0:15, 0:10, 0:15, 0:11. |
| 1:28–1:36 | Advert for the one-click installer. |
| 1:46–2:31 | **Tip 1, workflow & sampler.** The old KSampler graph at 2:05–2:07 (SEEN, §3.6). Old output ≠ input (2:09–2:14). New SamplerCustomAdvanced graph at 2:15–2:20. New output = input (2:25–2:30). |
| 2:32–2:53 | **Tips 2–3.** The model dropdown, "ORIGINAL MINIMAX H3" vs "SINGULARITY V2" (2:38–2:42). The turbo LoRA "4-STEP LORA · V0.1" (2:45). The LoRA dropdown and the facial-realism LoRA, "MORE REALISTIC SKIN" (2:50–2:53). |
| 2:54–3:27 | **Tips 4–5.** Sampler dropdown "EULER" (2:56–2:57), scheduler dropdown "BETA" (2:58). A "SAMPLER TESTS · REALISM" card (3:00–3:08). Steps: "10 steps · Best results / 4 steps · Works on less powerful PCs" (3:21–3:27). |
| 3:28–5:20 | **Tip 6, prompting.** "I RAN A LOT OF TESTS": his output folder (3:36–3:41). The skin-detail prompt and its "plastic skin" result (3:51–4:26). "THE SOLUTION", first line (4:27–4:35). Long-skin vs short-line results side by side (4:36–4:44). An f-number animation (4:49–5:01). A "DEPTH OF FIELD for AI video prompts" table (5:03–5:06). "DON'T ADD MORE SKIN DETAILS" (5:07–5:15). |
| 5:20–6:31 | **Tip 7, resolution.** The resolution note table (5:23–5:37). "MY RANGE · 0.7–1.5 MP" (5:37). A grid of outputs "1.5 MP · 10 STEPS" (5:38–5:42). Timing cards (5:47–6:03). "WEAKER PC · 0.8 MP OR BELOW" (6:08–6:10). "0.7 MP · UP TO 2× FASTER" (6:15). GGUF output "SMALLER MODEL · GGUF … ACCEPTABLE QUALITY" (6:16–6:30). |
| 6:31–7:40 | **Tip 8, character sheet & prompt.** The 3-panel sheet (6:35–6:53). "THE RESULT I GOT · FACE · OUTFIT · FULLY PRESERVED" (6:54–7:00). The prompt's reference sentence highlighted (7:07–7:26). **Failure shown, "PROMPT WITHOUT CLOTHING": "SLEEVES ARE GONE" (7:28–7:35).** |
| 7:40–8:37 | **Tip 9, number of input images.** "2 OR 3 CHARACTERS" (7:47). Alt-drag to copy the Load Image node (7:50–7:58). "≥ 1.2 MP · MORE INPUT IMAGES · 2+ images: Much more demanding", "3×" (8:01–8:09). "THE MODEL RE-READS THE REFERENCES EVERY STEP" (8:10–8:20). Cat + woman pasted into one image, "IMAGE 1 · BOTH SUBJECTS", and the prompt sentence (8:24–8:36). |
| 8:37–10:19 | **Final tip, GGUF.** Abiray repo; put it in `ComfyUI/models/unet` (8:41–8:55). Wire the Unet Loader (GGUF) to the turbo-LoRA node (8:59–9:10). "LIVE TEST · BOTH MODELS". Test 1: Q3 8 GB, 1.0 MP, 10 steps, 10 s (9:12–9:39), "QUITE DECENT FOR 8 GB". Test 2: main model 21 GB, "ONLY CHANGE · 1.5 MP" (9:40–10:03). The Singularity repo page again (10:05–10:19). |
| 10:20–11:42 | Installation (download the JSON, drag it into ComfyUI, update ComfyUI first). One-click installer advert; installer console with VRAM menu (11:15–11:21). Outro. |

---

## 3. The exact method

### 3.1 The whole method in one table — what he adds on top of plain H3

| # | Part | Exact name / value | Source | Mark |
|---|---|---|---|---|
| 1 | Base checkpoint (fine-tune, not stock H3) | `Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors`, node "Load Diffusion Model" (UNETLoader), weight_dtype `default` | https://huggingface.co/WarmBloodAban/Minimax-h3_Singularity — 20,967,647,456 B, sha256 `d7637c2c35cd30fa…` | SEEN 2:35, 2:50 · FILE |
| 2 | Turbo LoRA | `minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safetensors`, "Load LoRA" (LoraLoaderModelOnly), strength_model **1.00** | His note links lightx2v/Minimax-h3-Turbo. The same file (sha256 `5b9ab5ade15d0775…`, 1,956,193,000 B) is in Comfy-Org/MiniMax-H3 and **already on our disk** (hash checked). | SEEN 2:35 · FILE |
| 3 | Face-realism LoRA | `minimax-h3-facial-realism-closeup-cp2000.safetensors`, a second "Load LoRA", strength_model **1.00** | https://huggingface.co/prithivMLmods/MiniMax-H3-Facial-Realism-CloseUp — 74,570,624 B, sha256 `df2e588dee147f58…` | SEEN 2:35, 2:50 · FILE |
| 4 | Sampler | **One pass.** SamplerCustomAdvanced ← RandomNoise + **BasicGuider** + KSamplerSelect `euler` + BasicScheduler **`beta`, steps 10, denoise 1.00** | ComfyUI core | SEEN 1:04, 2:18 · FILE |
| 5 | Reference handling | Node "MiniMax H3 Reference to Video", **ref_image_size = `max`** | ComfyUI core | SEEN 1:04, 2:50 · FILE |
| 6 | Size | "Resolution Selector (Size)": aspect `16:9 (Widescreen)`, megapixels **1.5** in the file (on screen **2.0** at 1:04), multiple 32. 1.5 MP = **1664×928**. | core | FILE · SEEN 1:04 · SAID 5:36–5:43 |
| 7 | Length | "Length" (PrimitiveFloat) **10.0** s → ComfyMathExpression `max(5, round(a * 24)) + (5 - (max(5, round(a * 24)) % 17)) % 17` → **243 frames** | core | FILE · SEEN 1:04 ("10.0") |
| 8 | Text encoder | "Load CLIP" `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`, type `minimax`, device `default` | Comfy-Org/MiniMax-H3 (15,687,142,551 B; **on our disk**) | SEEN 2:06, 2:50 · FILE |
| 9 | VAEs | `minimax_h3_video_vae_fp16.safetensors`, `minimax_h3_audio_vae_fp32.safetensors` | Comfy-Org (on our disk in `unsloth/vae`) | SEEN 2:50 · FILE |
| 10 | Prompt style | Plain prose, **first line "Create a photorealistic … video with an f/16 aperture look and deep depth of field."**, then one sentence binding `@[Image 1]` to face, hair **and outfit**, then timed blocks. **No skin words.** | his tip 6 + prompt page | SAID 4:28–5:13 · FILE |
| 11 | Reference image | One 3-panel character sheet: front full body **with the head excluded**, back full body, face close-up | made by him with GPT Image (his Patreon reply, §3.7) | SEEN 6:35–6:53 · FILE |
| 12 | Output | "Video Combine" (VHS): frame_rate 24, loop_count 0, prefix `AnimateDiff`, `video/h264-mp4`, `yuv420p`, **crf 10**, save_metadata true, trim_to_audio false, pingpong false, save_output true | ComfyUI-VideoHelperSuite | SEEN 1:04 · FILE |
| 13 | Memory helper | `easy clearCacheAll` (comfyui-easy-use 1.3.1) sits **in the latent path** between the reference node's LATENT and the sampler's latent_image. It only passes the value through and clears the cache. | comfyui-easy-use | FILE |
| 14 | Low-VRAM option | "Unet Loader (GGUF)" `Minimax-h3-Singularity-ref2va-v2-Pruned-Q3_K_M.gguf`. It sits unconnected in the file; to use it, you wire its MODEL into the turbo-LoRA node in place of UNETLoader. | https://huggingface.co/Abiray/Minimax-h3-Singularity-V2-Pruned-GGUF + https://github.com/city96/ComfyUI-GGUF | SEEN 9:03 · SAID 8:42–9:05 · FILE |
| 15 | Optional frame interpolation | A group "2 - Increase FPS": VHS_LoadVideo → RIFE VFI (`rife47.pth`, clear_cache 10, multiplier 2, fast_mode true, ensemble true, scale 1, float32) → VHS combine gif. **Bypassed (mode 2)** in the file. | comfyui-frame-interpolation | FILE |

There is **no** latent upscaler, **no** second pass, **no** LMS LoRA, **no** fal Realism People LoRA, **no** attention/KJNodes nodes and **no** negative prompt. BasicGuider has no CFG, so this is a cfg-1 run, which is what a turbo LoRA expects. His LoRA dropdown at 2:50 shows he *has* `h3-realism-people-t2v-i2v-r2v.safetensors`, but he chose the facial-realism close-up LoRA (SEEN).

### 3.2 The graph, node by node (FILE, links traced from the JSON; layout SEEN at 1:04)

1. `UNETLoader` (Singularity v2 pruned int8) → MODEL
2. → `LoraLoaderModelOnly` turbo 4-step v0.1 @ 1.0 → `LoraLoaderModelOnly` facial-realism cp2000 @ 1.0 → MODEL to **both** `BasicScheduler.model` and `BasicGuider.model`
3. `CLIPLoader` (qwen3vl nvfp4_awq, minimax) → `MiniMaxH3ReferenceToVideo.clip`
4. `VAELoader` video → reference node `vae` and `VAEDecode`; `VAELoader` audio → reference node `audio_vae` and `VAEDecodeAudio`
5. `LoadImage` "Photorealistic character sheet, espresso lob 3.png" → `ref_images.ref_image_0` (the only reference; ref_image_1, ref_videos and ref_audios are empty)
6. `PrimitiveStringMultiline` "Prompt" → reference node `prompt`
7. `ResolutionSelector` width/height → reference node; `PrimitiveFloat` "Length" → `ComfyMathExpression` → `length`
8. `MiniMaxH3ReferenceToVideo` (ref_image_size `max`): `positive` → `BasicGuider.conditioning`; `LATENT` → `easy clearCacheAll` → `SamplerCustomAdvanced.latent_image`
9. `RandomNoise` (control `randomize`) → noise; `KSamplerSelect` euler → sampler; `BasicScheduler` beta/10/1.0 → sigmas; `BasicGuider` → guider
10. `SamplerCustomAdvanced.output` → `VAEDecode` (images) + `VAEDecodeAudio` (audio) → `VHS_VideoCombine`

Groups: one group, "Super Realistic Minmax Workflow" (sic). Notes: "Links" (download list), "Note: Size Settings Reference" (megapixel table), "Note: MiniMax H3" and "Note: Model Links" (Comfy-Org's stock template notes, left inside his file). 35 nodes, 31 links, frontend 1.57.4, core nodes stamped `comfy-core 0.43.2`.

What the stock template note inside his file says, and he did not follow: *"Sampler: `res_multistep`. `beta` or `normal` scheduler tends to outperform `simple` for reference-heavy prompts"*. He kept `beta` and changed the sampler to `euler`. The same note also says of `ref_image_size`: *"`max` keeps up to a 2048px short edge for stronger identity fidelity, at the cost of speed since reference tokens ride along every sampling step"*. Our local core node's tooltip says the same: "'max' can be several times slower" (`comfy_extras/nodes_minimax_h3.py:263`, read).

### 3.3 Values by moment (where screen and file differ, both are given)

| Widget | File (saved state) | On screen | Spoken |
|---|---|---|---|
| megapixels | 1.5 | **2.0** at 1:04 (SEEN); 1.0 in live test 1 (9:21, "1.0 MP" badge); 1.5 in live test 2 ("ONLY CHANGE · 1.5 MP", 9:48) | "I always choose between 0.7 and 1.5 … All the videos you saw at the beginning were generated at 1.5 megapixels with 10 steps" (5:36–5:43) |
| noise_seed | 19863877129956, randomize | 908918009631779 (1:04), 1018580266221799 (2:18), both randomize (SEEN) | — |
| steps | 10 | 10 (SEEN 1:04, 2:18, 3:21) | "better to use 10 steps … four steps also work … slightly lower audio and video quality" (3:20–3:28) |
| VHS last-run preview inside the JSON | `AnimateDiff_00029-audio.mp4`, **1920×1088, 243 frames, 10.125 s, 24 fps**, path `E:\ComfyuiNunchaku\ComfyUI-Easy-Install\…`, plus a RunningHub storage URL (`rh-hk-images.xiaoyaoyou.com`) | `AnimateDiff_00029-audio.mp4` is in his test folder at 3:36 (SEEN) | — |

So the saved run 00029 was made at **2.0 MP (1920×1088)**, not the 1.5 MP he speaks of. Whether the intro desk clip is that run cannot be told from a 1440p YouTube re-encode.

### 3.4 Hardware and time (SEEN 5:48–6:03; SAID 5:49–6:00)

| Card | Model | GPU | Resolution | Duration | Steps | Generation time |
|---|---|---|---|---|---|---|
| MAIN MODEL | "MiniMax original · 21 GB" (his label; the 21 GB file is the Singularity v2 *pruned* int8) | RTX 5090 · 32 GB | 1.5 MP | 10 sec | 10 | **6 min 51 sec** |
| GGUF MODEL | GGUF Q3_K_M · 8 GB | RTX 3060 · 12 GB | 1.0 MP | 10 sec | 10 | **13 min 10 sec** |

Also: "0.7 MP · up to 2× faster" (6:13–6:15, SAID/SEEN). "≥ 1.2 MP, 2+ input images: much more demanding … the generation time suddenly triples" (8:00–8:09). Description: "Minimum 8 GB VRAM (GGUF models) · Tested on RTX 5090 and RTX 3060". Installer console at 11:17 (SEEN at 1280 px): `GPU 0: NVIDIA GeForce RTX 5090 | 31.8 GB VRAM | driver 617.14`, and its VRAM menu: `1) 8 GB – Q3_K_M, experimental, CPU offload · 2) 10 / 12 GB – Q3_K_M · 3) 16 GB – Q4_K_M · 4) 20 / 24 GB – Q5_K_M · 5) 32 GB – Singularity V2 pruned INT8 · 6) 48 GB+ – Singularity V2 pruned INT8 · 7) Enter a different amount in GB`.

### 3.5 The prompt method (his "main secret", 3:28–5:20)

1. **What fails** (SAID 3:47–4:28; slide SEEN 3:55): long skin descriptions. The slide excerpt of the failing prompt is: *"She speaks warmly to the camera… the realism of her skin. Close-up framing reveals fine pores, subtle facial hair and natural variations in skin texture. Soft daylight. Preserve fine skin detail without excessive sharpening or exaggerated pores. Natural facial asymmetry, subtle expression lines and believable skin response to touch. Handheld, natural motion…"* He says: "it increases the skin detail while also making the skin look oily and plastic" (4:20–4:28).
2. **What works** (SAID 4:28–4:45; SEEN 4:31–4:35): put only this as the **first line**: `Create a photorealistic video with an f/16 aperture look and deep depth of field.` (in his prompts it reads e.g. "Create a photorealistic 10-second horizontal 16:9 talking-to-camera vlog video with an f/16 aperture look and deep depth of field."). On the slide: "F/16 = OPTIONAL · DEPTH OF FIELD". "Don't add any more descriptions of skin detail" (5:08–5:10).
3. **The aperture table** he shows (SEEN 5:03–5:06, "DEPTH OF FIELD for AI video prompts"):

| Your goal | Suggested prompt |
|---|---|
| Cinematic portrait with a very blurred background | f/1.4. extremely shallow depth of field |
| Cinematic video with bokeh | f/2.8. shallow depth of field |
| YouTube video in a studio | f/4. moderate depth of field |
| Natural vlog or selfie | f/8. deep depth of field |
| Clear environment and characters | f/16. deep focus, minimal background blur |
| Sharp focus from foreground to background | f/22 Deep focus, foreground and background in sharp focus |

4. **The reference sentence** (SAID 7:02–7:37; SEEN 7:07–7:26): `@[Image 1] is the sole character identity reference. Preserve her exact facial identity, hairstyle, outfit with long sleeves, body proportions and appearance throughout the entire video.` He says to name the clothing explicitly, otherwise "it might give me a different outfit … because it assumes I've left that choice up to it". He shows that failure (§5.6).
5. **Two subjects**: put them side by side in **one** image and say so: `The cat character is in @Image 1, and the woman character is also in @Image 1.` (SEEN 8:34–8:36).
6. **Structure of his prompts** (FILE): opening line → reference sentence → setting → camera sentence (one continuous take, eye level, "face and the background in focus") → timed blocks `0–2 seconds — INTRO`, `2–7 seconds — …`, `7–10 seconds — OUTRO`, each with one physical action and one quoted line → `DIALOGUE AND AUDIO` (speak only the quoted lines, once each, lip-sync, voice type, ambience, "No music") → `CAMERA AND CONTINUITY` (what is forbidden: "No zoom, pans, orbiting, cuts, repeated cheek gestures, extra fingers, duplicated limbs, subtitles or on-screen text"). Lengths: 2,971 / 2,953 / 4,682 / 4,436 characters, all under the Singularity card's "~5,000 characters". This is **not** the H3 structured-caption format (`subject_definitions/summary/retention_analysis…`) that The AI Brief used and that the Singularity author's own spec recommends.
7. **Trigger word**: only prompt 03 begins with `Facial Realism` (the LoRA card's trigger). The workflow's own prompt (01, the desk clip) does **not** carry it (FILE).

**The four prompts, verbatim** (FILE; copied from his free prompt page; prompt 01 is byte-identical to the workflow's Prompt node after whitespace normalisation; on screen SEEN 7:01–7:26):

<details><summary>PROMPT 01 — "1-Talking girl sitting" (the desk clip 0:00–0:09, and the main live test)</summary>

```
Create a photorealistic 10-second horizontal 16:9 talking-to-camera vlog video with an f/16 aperture look and deep depth of field.

@[Image 1] is the sole character identity reference. Preserve her exact facial identity, hairstyle, outfit with long sleeves, body proportions and appearance throughout the entire video.

The girl is seated behind her desk in a home workspace.

Use one continuous take from directly in front of her, approximately at her seated eye level. The slightly wide-angle landscape composition shows her face, shoulders and upper body, with a small portion of the desk along the bottom edge. Keep the view of her unobstructed, with her face and the background in focus.

0–2 seconds — INTRO

Already seated, she briefly reaches forward, just beyond the frame, to make a small framing adjustment. The view shifts slightly, centers on her and settles into a stationary composition.

She brings her hand back, looks into the lens and says with an impressed smile and slightly raised eyebrows:

“This method is incredible!”

2–7 seconds — DEMONSTRATION AND SUNLIGHT REACTION

She leans closer while keeping her entire face inside the frame.

As she speaks, she places her right index finger against her cheek, gives it one small, gentle sideways pull, then immediately releases it and lowers her hand to the desk. This is a single gesture performed only once.

She says conversationally, looking directly into the lens:

“Look at my skin—it’s so real. No plastic skin at all.”

Around the middle of this explanation, direct sunlight suddenly shines through the window onto her face. She instinctively squints and tilts her head slightly in reaction, with a small amused smile, while continuing her sentence without stopping. The sunlight remains for the rest of the shot.

7–10 seconds — OUTRO

Her expression shifts into amused disbelief. Her eyebrows rise, and she briefly lifts one hand in a small palm-up gesture beside her shoulder.

With a soft, breathy exhale of amazement, she says:

“Pff… this can’t be real!”

She finishes with an incredulous smile and a tiny head shake, beginning to ease back into her seat. End with natural movement.

DIALOGUE AND AUDIO

Speak only the quoted dialogue, once each, in the order shown. Accurate lip-sync, clear articulation and a natural conversational pace that fits the 10-second duration.

Low female voice with a casual creator tone. Clear, close speech with quiet indoor ambience and subtle clothing movement. No music.

CAMERA AND CONTINUITY

Horizontal 16:9 framing throughout, viewed directly from the front at her seated eye level.

One small framing adjustment at the beginning, followed by a stationary shot. The close-up comes entirely from her leaning forward.

Keep her whole face visible and her finger away from her mouth. Maintain consistent identity and continuous, anatomically correct movement.

No zoom, pans, orbiting, cuts, repeated cheek gestures, extra fingers, duplicated limbs, subtitles or on-screen text.
```
</details>

<details><summary>PROMPT 02 — "2- Girl Taking Mirror Selfie" (clip B, 0:10–0:29 left)</summary>

```
Create a photorealistic 11-second vertical 9:16 mirror-selfie video featuring one woman, with an f/16 aperture look and deep depth of field.

@[Image 1] is the sole character reference. Use the facial close-ups for her exact facial identity and hairstyle. Use the full-body view for her exact outfit, footwear, accessories and body proportions. Preserve these consistently throughout the video.

SETTING AND COMPOSITION

She stands in front of a full-length mirror in a dressing room with neutral walls, a wooden floor and daylight entering through a side window.

She is filming herself through the mirror. Compose the shot vertically around her reflection, beginning with her full body and complete outfit visible.

Use a slightly wide-angle mirror-selfie perspective with natural handheld framing. Her recording arm is raised beside her shoulder, leaving her face unobstructed. She addresses the reflected lens position.

0–2 seconds — FULL-BODY INTRO

Looking toward the reflected lens with a confident presenter expression, she makes an open-palm gesture with her free hand and says:

“This model is completely free.”

Her entire outfit is visible in the reflection.

2–5 seconds — APPROACHING THE MIRROR

Continuing to speak, she walks toward the mirror. Her forward movement brings the composition into a waist-up view.

She says:

“And it can create videos this realistic.”

She raises her eyebrows with an impressed expression, maintaining her attention toward the reflected lens.

5–9 seconds — THE SECRET

She stops in the waist-up composition and raises her free index finger to emphasize the key point.

She says:

“But the secret is in the prompting and settings.”

She lowers her finger and gives a knowing smile.

9–11 seconds — FACE CLOSE-UP

A continuous zoom tightens the mirror view onto her reflected face while she says:

“The details are really impressive.”

Keep her entire face inside the frame, including her forehead and chin.

She finishes with a smile. The view remains a mirror reflection through the final frame.

DIALOGUE AND AUDIO

Use a clear female voice with confident, engaging creator delivery and accurate lip-sync.

Speak each quoted line exactly once, in the order shown. No additional dialogue, improvised words or repeated sentences.

Room ambience, footsteps during her approach and clothing movement. No music or background conversation.

CAMERA AND CONTINUITY

One continuous shot lasting exactly 11 seconds, framed vertically in 9:16.

Progress from a full-body mirror view to a waist-up composition through her forward movement, followed by a zoom onto her reflected face.

Maintain consistent mirror geometry and synchronized reflected movement. Keep her face, outfit and surroundings in focus.

Preserve the same facial identity, hairstyle, clothing and accessories throughout.

No cuts, switching away from the mirror view, extra people, identity changes, duplicated reflections, extra limbs, extra fingers, subtitles or on-screen text.
```
</details>

<details><summary>PROMPT 03 — "3- Girl walking in the street taking selfie vlog" (clip C; also the prompt in the old KSampler graph at 2:06)</summary>

```
Facial Realism
@[Image 1] is the sole character identity reference. Preserve her exact facial identity, hairstyle, outfit with long sleeves, body proportions and appearance throughout the entire video.

Create a photorealistic 10-second vertical 9:16 vlog video. The girl is walking slowly, vlogging and talking directly to the camera like a YouTuber. The footage is a continuous handheld selfie-style shot. She holds the camera herself with one hand at arm's length, with part of her extended holding arm clearly visible along the lower edge of the frame. The phone itself remains outside the frame. The camera stays on her face and upper body the entire time.

Use a wide-angle selfie perspective with an f/16 aperture look and deep depth of field. Keep her face, upper body, visible holding arm, and the background scenery all clearly in focus simultaneously. Preserve clear, natural detail from foreground to background throughout the shot. No shallow depth of field, no bokeh, no artificial background blur, and no focus hunting.

The footage should look like a real outdoor vlog recorded in natural daylight, with lifelike skin texture, realistic colors and exposure, subtle handheld movement, and natural motion blur while walking. Maintain natural sharpness without excessive digital sharpening, artificial HDR, or beauty filters.

The framing is slightly wide-angle, filmed from arm's length, with her face, upper body and part of her camera-holding arm clearly visible. The background is a pleasant outdoor travel setting that stays behind her. The camera never turns toward the scenery or the sides.

0-3 seconds - INTRO

She walks slowly and comfortably while holding the camera in one hand and looking into the lens. Her eyes widen and her eyebrows lift in delighted disbelief as she clearly says, “Oh MY GOD!” She then breaks into an amazed smile and says, “I was shocked!” Her delivery is measured and clearly articulated rather than rushed. Her facial expressions and vocal emphasis stay naturally synchronized with her words.

Her face stays centered in frame.

3-7 seconds - TOPIC

She continues walking slowly and talking directly to the camera in a friendly, conversational way, pronouncing each word clearly: "This new method is great for realism..."

She then says with gentle excitement, looking straight into the lens: "It's MiniMax H3 Singularity Version 2!"

Natural facial expressions, small head tilts and expressive eyebrows while she speaks. She raises her free hand in a casual excited gesture while her other hand continues holding the camera.

7-10 seconds - OUTRO

The framing settles into a close selfie composition, with part of her extended camera-holding arm still visible. She looks directly into the lens, gives a genuine relaxed smile and says warmly and clearly: "I'll teach you how to use it!"

She finishes with a small friendly wave using her free hand, or a nod, while continuing to walk slowly. End with subtle natural handheld movement rather than freezing the frame.

DIALOGUE AND AUDIO

Full spoken line: "Oh MY GOD! I was shocked! This new method is great for realism. It's MiniMax H3 Singularity Version 2! I'll teach you how to use it!"

Accurate lip-sync on every spoken word. Her mouth movement must match the speech precisely. Use a calm, measured conversational delivery with clear articulation and natural phrasing. Avoid rushed speech or exaggerated pauses.

Low female voice with a casual conversational tone, recorded as if through a smartphone microphone, with light wind, slow footsteps and subtle ambient sound.

CAMERA

Handheld selfie-style camera held by the girl herself in one hand at arm's length. Part of her extended holding arm remains naturally visible along the lower edge of the frame, with anatomically correct perspective and foreshortening. Her holding hand and the phone remain beyond the frame at the camera position.

Natural subtle shake, gentle walking bounce and small framing corrections consistent with her slow walking pace. The camera always stays on her face and upper body. No selfie stick, no mirror reflections of a phone. No pans toward the scenery, no side views, no orbiting, no cuts.

VLOG STYLE

Authentic modern creator footage, spontaneous talking-to-camera vlog, smartphone camera aesthetic, natural autofocus, realistic exposure adaptation, photorealistic skin and environment.

Maintain perfect identity consistency and temporal continuity.

No phone in frame, no camera turning to the sides, no impossible camera movement, no sudden cuts, no teleportation, no face distortion, no identity drift, no mismatched lip-sync, no warped hands, no extra fingers, no duplicated limbs, no unnatural body movement.
```
</details>

<details><summary>PROMPT 04 — "4- Memories Video" (clip D, 0:30–0:36 and 0:45)</summary>

```
Create a photorealistic 15-second horizontal 16:9 personal memory-recap montage with an f/16 aperture look and deep depth of field.

@[Image 1] is the sole facial identity reference for the main woman. Preserve her exact facial identity and recognizable facial features across every shot.

Each scene has its own clearly different outfit, specified below. Follow these scene-specific wardrobe descriptions. Clothing changes instantly at each hard cut and remains consistent within each individual shot.

The montage captures personal memories with varied emotions: happiness with friends, exhaustion, sadness, affection and reflection. Keep her behavior natural and engaging.

Use only medium shots, medium close-ups and close-ups. Keep her face clearly recognizable in every scene. Supporting friends have distinct appearances.

EDITING AND TIMING

Create exactly five shots, each lasting three seconds.

Make an immediate hard cut at exactly 3, 6, 9 and 12 seconds. Each cut switches instantly to a different location, moment and outfit.

Total duration: exactly 15 seconds.

No dissolves, fades or morphing between scenes.

0–3 seconds — UNIVERSITY WITH A FRIEND / HAPPINESS

OUTFIT: A forest-green varsity jacket with light beige sleeves over a plain white crew-neck T-shirt, with silver stud earrings. Her hair is loose.

Selfie-style medium close-up from a slightly elevated, arm's-length viewpoint.

She walks beside a female friend through a university courtyard in afternoon sunshine. Her friend leans into the frame, and they exchange a spontaneous laugh before looking into the lens. Campus buildings and passing students remain visible behind them.

The framing follows their walking movement with a bounce and sideways drift.

HARD CUT.

3–6 seconds — LATE-NIGHT CAFÉ / EXHAUSTION

OUTFIT: A charcoal-gray hoodie, with her hair gathered into a low bun.

Medium close-up at a café table after dark, with an open notebook and a coffee cup in front of her.

She rests her elbow on the table and supports her temple with one hand. She looks down at the notebook, blinks and exhales. Her expression conveys fatigue after a long day.

Table lamps and café lights illuminate the scene. The camera moves toward her.

HARD CUT.

6–9 seconds — SEASIDE AT SUNSET / SADNESS

OUTFIT: A deep burgundy knitted cardigan over a cream scoop-neck top. Her hair is loose and moves in the breeze.

Close-up from a frontal three-quarter angle on a seaside promenade.

She looks toward the water with a sad, distant expression. Her lips press together, and her gaze drops before returning to the horizon.

Late-afternoon sunlight illuminates the scene. The camera moves laterally while keeping her face visible, with the sea behind her.

HARD CUT.

9–12 seconds — GATHERING AT HOME / AFFECTION

OUTFIT: A dark-green satin blouse with a gold necklace. Her hair is styled half-up.

Medium close-up in a living room during an evening gathering.

A friend leans into the frame beside her. They bring their glasses together in a toast. She looks at her friend, smiles and laughs.

Household lamps illuminate the room. The camera moves sideways, as if another friend is capturing the moment.

HARD CUT.

12–15 seconds — TRAIN WINDOW / REFLECTION

OUTFIT: A beige trench coat over a black turtleneck, with her hair in a low ponytail.

Close-up of her seated beside a train window in daylight.

She watches the passing scenery, then turns toward the lens with a thoughtful expression. Her gaze stays on the camera through the end of the shot.

Sunlight enters through the window. Camera vibration follows the train's movement, accompanied by a forward drift. End while the moment is still in motion.

CAMERA AND CONTINUITY

Every shot includes camera movement appropriate to its setting. Keep the main woman's face clearly recognizable throughout.

Maintain the same facial identity across all five scenes. Follow each scene's distinct wardrobe and hairstyle instructions.

Keep her face and the surrounding environment in focus. All changes of location and clothing happen at the specified hard cuts. Movement remains continuous within each shot.

AUDIO AND STYLE

Natural location sounds: campus chatter and laughter, café ambience, an exhale, sea breeze, glasses touching and the movement of the train.

No scripted dialogue, voiceover or music.

Candid moments with varied expressions and emotions. No wide shots, full-body shots, identity changes, duplicated people, subtitles or on-screen text.
```
</details>

His prompt page states (FILE): "These Prompts are based on Minimax h3 model. Cant use for other models like Seedance 2.5 or Kling".

### 3.6 Tip 1 in detail — "SamplerCustomAdvanced instead of KSampler"

The old graph at 2:05–2:07 (SEEN, `frames/S2-full/c-old-left.png`, `c-old-ksampler.png`) has: Load Diffusion Model `Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` · Load CLIP `qwen3vl_32b_minimax_h3_nvfp4_awq` · "Power Lora Loader (rgthree)" with turbo v0.1 1.00 and facial-realism cp2000 1.00 · Pixaroma nodes "3. Longest Side" **1536, 9:16 (864×1536)** and "2. Set Duration" **10s → "243 frames (really 10.13 s)"** · Load Image `Photorealistic character sheet, espresso lob.png` · prompt = PROMPT 03 ("Facial Realism …") · **KSampler: seed 411312472810430 fixed, steps 10, cfg 1.0, sampler euler, scheduler `simple`, denoise 1.00** · reference node's `ref_image_size` widget reads "…ch" (the only options are `match`/`max`, so this is **`match`**; the letters "ch" are SEEN, the word is INFERRED).

He says: "workflows that use K sampler are very weak at preserving the original appearance … In 99% of my generations, the character, clothing … were reproduced … with remarkable accuracy" (1:59–2:31).

**What the screen shows actually changed between "old" and "new":** (a) KSampler → SamplerCustomAdvanced + BasicGuider, (b) scheduler `simple` → `beta`, (c) `ref_image_size` `match` → `max`, (d) a different prompt (walking vlog → desk vlog), (e) a different size node and orientation (864×1536 9:16 → 16:9 Resolution Selector). The model, LoRAs, steps and cfg-1 are the same. See §8 for which of these is likely to matter.

### 3.7 Character sheet (tip 8) — how he makes it

On screen (SEEN 6:35–6:53): three panels on one image. **1** = front full body with the head cut off (it shows the outfit: houndstooth blazer, lavender top with white lace collar, lime scarf, red flower brooch, olive satin shorts, brown loafers, a brown shoulder bag). **2** = back full body. **3** = face close-up from the neck up on grey. Captions: "FACE CLOSE-UP", "FRONT", "BACK", "3 IMAGES ARE ENOUGH". File names: `Photorealistic character sheet, espresso lob 3.png` (new graph), `… espresso lob.png` (old graph). The mirror-selfie character (clip B) uses a different sheet layout: face top, mirror-selfie full body and back view below (SEEN 0:13–0:29).

His own written recipe (Patreon reply, 2026-11-06, verbatim; FILE): *"The best tool right now is GPT Image 2.6 … If you have a ChatGPT Plus account, go to the Work section and select GPT-6.1 Sol Max … Then upload a photo of your character's face and send this prompt: 'Create a three-panel character sheet: one close-up from the neck up, one full-body back view, and one full-body front view. In the front view, the head must be completely excluded. Outfit: [Describe the outfit here, or upload an additional clothing reference photo and say: "Use the outfit from the reference photo I uploaded."] The image must be photorealistic, with detailed, matte skin. Apply a Kodak Portra film look. The skin should have no shine and should include subtle natural imperfections.'"*

### 3.8 GGUF route (final tip)

Put the `.gguf` file into `ComfyUI/models/unet` (SAID 8:42–8:48; slide "ComfyUI/models/unet"). The Abiray card says `models/diffusion_models`; both folders work with ComfyUI-GGUF (INFERRED). Restart ComfyUI once, then connect "Unet Loader (GGUF)" MODEL → the turbo-LoRA node (SAID 8:58–9:05; SEEN 9:00–9:03). His GGUF dropdown also lists `flux-2-klein-9b-Q8_0.gguf` and `qwen-image-edit-2511-Q4_K_S.gguf` (SEEN 9:03). He tested Q3_K_M (8.9 GB) at 1.0 MP. The installer's menu maps 16 GB → Q4_K_M.

### 3.9 Things in the description that are not the method

- "One-Click Installer" — paid Patreon tier, a Windows `.bat` + PowerShell (SEEN 11:15). It "installs ComfyUI, … around six or seven models, … custom nodes" (SAID 10:57–11:02). Not obtained; not needed (§4 lists everything).
- "My Recommendation for 4K Video Upscaling" → his video eYxjvYuLMbU, "Nvidia PID 4K Video Upscaling + 50 FPS - Comfyui + RunPod Installer" (2026-09-25, 16:07; metadata read, not watched). His model dropdown at 2:38 lists `pid_flux1_1024_to_4096_4step_bf16` and `pid_flux1_512_to_2048_4step_bf16` (SEEN), so he has an upscaler. **Whether the results in this video were upscaled or frame-interpolated is not stated.** His test folder (3:36–3:41, SEEN) holds sub-folders `DLSS5_Enhancer`, `Upscale`, `Old Generations`, `Minimax` and many `Higher FPS_000NN.mp4` files beside `Super Realistic Video_000NN.mp4` / `AnimateDiff_000NN.mp4`.
- **Licence notice** (description, verified against the LICENSE file): "Excluded Territories means the European Union, the United Kingdom, the Republic of Korea and the United States of America" (§I.5). "You may not use, reproduce, modify, distribute, or display the MiniMax H3 Works **or any of their Outputs** … outside the Applicable Territory" (§IV.4). Commercial revenue over US$20 M a year needs prior written authorisation from api@minimax.io (§IV.1). Authorisation form: https://platform.minimax.io/h3-license. This applies to Singularity and every LoRA here, because they are derivatives of H3.

---

## 4. What changes against the v1.3 system installed tonight

| Part | v1.3 (METHOD.md §A2, The AI Brief) | This video (aiseek, V2) | What we would download or change |
|---|---|---|---|
| Checkpoint | `Minimax-h3_Singularity_ref2va_v1.3_int8` (34.0 GB) — on disk; pruned v1.3 also on disk | `Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` | **Download 20,967,647,456 B** (sha256 `d7637c2c35cd30fa…`). The full v2 int8 is 34,004,507,622 B; v2 bf16 is 66,280,498,488 B. He says the 34/66 GB are "truly exceptional" quality for 32–70 GB cards (10:09–10:17, SAID, not shown). |
| Low-VRAM checkpoint | — | GGUF Q3_K_M 8,902,845,536 B · **Q4_K_M 11,564,180,576 B** · Q5_K_M 14,068,966,496 B · Q6_K 16,730,301,536 B (+ `adaln_affine.safetensors` 96,960 B, a LoRA-compatibility basis) | Optional. For our **16 GB RTX 5060 Ti** the installer's menu and the Abiray card both point to Q4_K_M. Needs the **ComfyUI-GGUF** node pack (not installed). |
| Turbo LoRA | ref2v turbo 4-step v0.1 @ 1.00 | the same file @ 1.00 | Nothing: **on disk, sha256 matches**. |
| Realism LoRA | fal Realism People 1.0 + Alissonerdx LMS 0.5 | **prithivMLmods facial-realism close-up cp2000 @ 1.00**; no fal, no LMS | **Download 74,570,624 B** to `loras/`. Rank 16, 2000 steps, trained at 480×832, trigger `Facial Realism`, "experimental and may generate artifacts" (its card). |
| Text encoder | `qwen3vl_32b_minimax_h3_int8_convrot` (27.1 GB) | `qwen3vl_32b_minimax_h3_nvfp4_awq` | Nothing: **on disk** (15,687,142,551 B). Select it in the CLIP node. |
| VAEs | video fp16, audio fp32 | same | Nothing: on disk (`unsloth/vae`). |
| Sampling | 2 passes + re-noise + Final AV sampler; 6 steps `simple`, ExtendIntermediateSigmas, SplitSigmas, euler | **1 pass**, SamplerCustomAdvanced + BasicGuider, euler, **`beta`, 10 steps**, denoise 1.0 | Change graph (his JSON does it). |
| Latent upscaler | ×1.25 between passes | none | — |
| ref_image_size | max | max | — |
| Size | 9:16, 0.5 MP (544×960) first pass, ×1.25 | 16:9 **1.5 MP (1664×928)** spoken; 2.0 MP (1920×1088) in the saved run; range 0.7–1.5 | Choose per GPU; at 16 GB, 0.7–1.0 MP is what he recommends for weaker cards. |
| Length | 15 s (362 frames) | 10 s (243 frames), same 17n+5 formula | — |
| Prompt | H3 structured caption, many skin words, no trigger | prose, **f/16 first line, no skin words**, explicit outfit sentence | Writing rule change; no file. |
| Attention nodes | KJNodes MemEff / Sparse / Chunk FF | none | — |
| Memory helper | `easy float` (Easy-Use, not installed) | `easy clearCacheAll` (Easy-Use) in the latent path | **comfyui-easy-use is not installed** (the lead declined it). Replace the node with a direct wire LATENT → latent_image. It is a pass-through (INFERRED from its name and wiring; the pack's code was not read). |
| Output | crf 19 | crf 10 | One widget. |
| Node packs needed | rgthree, VHS, KJNodes, LBH upscaler, Easy-Use | VHS (installed); Easy-Use (replaceable); ComfyUI-GGUF (only for GGUF); ComfyUI-Frame-Interpolation (only for the bypassed RIFE group) | Core nodes: the local 0.34.0 core has `ResolutionSelector`, `ComfyMathExpression`, `PrimitiveStringMultiline`, `MiniMaxH3ReferenceToVideo`, and the `beta` scheduler (grepped; nothing run). |

**Total download for the exact main path: 21,042,218,080 B ≈ 21.0 GB** (v2 pruned int8 + facial-realism LoRA). With the GGUF Q4_K_M instead of the int8: about 11.6 GB plus the node pack.

---

## 5. The results he shows, shot by shot

Every clip is **one take shown once, with no seed shown for it**. The clip lengths are from his prompts and thumbnail badges (§2). Frames were read at 1440p (YouTube re-encode).

### 5.1 Desk vlog (prompt 01) — 0:00–0:09, again at 0:42–0:44, and as "main model" live test 9:51–10:03
- **Skin**: matte, very even, soft; no pores visible even at full size (`S2-full/q-desk-2.5.png`). It reads as a phone front camera **with beauty smoothing**. It is not glossy "AI plastic", but it is not textured skin either. Under the sudden sunlight (0:06–0:09) the lit side blows out to flat white-pink and the skin looks waxy (`q-desk-6.5.png`).
- **Eyes**: lashes and eyeliner clean; squint on the sunlight cue is natural.
- **Mouth/teeth**: teeth regular and plausible; lip-sync matches the quoted lines (subtitles burned in by him).
- **Hands**: one index finger on the cheek, long lime nails, plausible; the "reach forward to adjust the camera" at 0:01 and 9:51 is a large motion-blurred hand, plausible.
- **Hair**: layered bob with bangs, strands move; matches the sheet.
- **Identity/outfit**: matches the sheet (jacket, collar, scarf, brooch), "FULLY PRESERVED" (his caption 6:57).
- **Light**: the prompted "sunlight suddenly shines" happens — a real event in one take.
- **Would it pass as filmed?** As a smartphone creator vlog, mostly yes at phone size. On a large screen the skin is too uniform.
- The "main model live test" output at 9:51–10:03 is the **same clip** as the intro (same room, actions and lines), so the live test does not show a fresh run.

### 5.2 Mirror selfie (prompt 02) — 0:10–0:29 left, 9:16, 11 s
- A different character (brown halter top, white lace shorts, bun, pink phone with grip). Full body → waist-up → face close-up as prompted.
- Skin: smooth with slight sheen on the forehead; makeup heavy; teeth plausible (0:19).
- **Breaks**: at the close-up (0:19–0:29) the frame no longer reads as a mirror reflection. The phone sits at the frame edge as if the camera were in front of her; mirror geometry is lost. She also wears **lightning-bolt earrings like the desk character's** (0:19–0:29), which her own sheet does not clearly show (INFERRED cross-character leak; not checked frame-by-frame against her sheet at full size).

### 5.3 Walking selfie vlog (prompt 03) — 0:10–0:29 right, 9:16, 10 s
- Frozen on one frame (mouth "O", eyes closed) until about 0:21, then plays (0:22–0:29). Only about 7 s is shown moving.
- Deep focus background (palm trees, buildings) sharp as asked; hair moves; outfit matches; head bob plausible. The holding arm is visible at the lower left as asked.
- Skin: smooth, slightly glossy on the nose and forehead.

### 5.4 Memories montage (prompt 04) — 0:30–0:36 and 0:45–0:46, 16:9, 15 s
- **Seaside** (0:30–0:32): face in 3/4, burgundy cardigan, wind in the hair, sea behind; cinematic low-contrast grade; skin soft, no pores; lips glossy. Would pass as a graded commercial shot.
- **Train** (0:33–0:36): profile then turn to lens; trench coat buttons and turtleneck detailed; window reflection of her face present and plausible; background blurred **despite "f/16 deep focus"** (the window scenery is soft).
- **Two people (0:45–0:46)**: green satin blouse and a friend in a beige sweater clink glasses. **Four glasses held by two people**, hands and glasses crowd and overlap (`q-toast-hands.png`). The drink is dark red (wine-like; the prompt says only "glasses"). The two faces are plausible but this is the only two-person shot, about 2 s long.
- Only 2 of the 5 montage shots are shown in full (seaside, train), plus 1 s of the toast. University and café appear only as thumbnails in the "UNLIMITED VIDEOS" grid.

### 5.5 "Plastic skin" before/after (tip 6) — 3:51–4:26 vs 4:36–4:44
- "Before" (long skin words): a close-up, shallow depth of field, freckles visible, a few pores and fine texture on the nose, **sheen on the cheek and nose** (`q-plastic-face.png`). His bars "Skin detail ↑ / Oily · plastic ↑" are motion graphics, not a measurement.
- "After" = the desk clip (§5.1).
- **It is not a controlled pair.** The scene, framing, lens/depth of field, light, prompt length and probably the seed all differ. Read at full size, the "before" actually has *more* real skin texture (freckles, pores) than the "after"; it is only shinier. What the "short line" fixes in the frames shown is the **shine and the shallow-focus "AI portrait" look**, at the cost of texture.

### 5.6 KSampler vs SamplerCustomAdvanced (tip 1) — 2:09–2:14 vs 2:25–2:30
- Old output: a different woman (South-Asian-looking, longer face), a houndstooth turtleneck instead of the blazer, no brooch, a lime scarf over the shoulder. Identity and outfit are lost ("OUTFIT ≠, PERSON ≠" his captions).
- New output: the desk clip, identity and outfit kept.
- Not single-variable (§3.6): the prompt, scheduler, ref_image_size and size node also differ.

### 5.7 Failure shown on purpose — "PROMPT WITHOUT CLOTHING" (7:28–7:35)
A 9:16 outdoor selfie with the same character: when the prompt did not name the outfit, **the jacket's long sleeves are gone** ("SLEEVES ARE GONE"). This is the only failure he shows from the new workflow.

### 5.8 GGUF Q3_K_M at 1.0 MP — 6:16–6:30 and 9:26–9:39 (the same clip twice)
- Different room (cluttered studio with a desk lamp, a laptop and an air conditioner), harsher light, face slightly different from the sheet (wider, hair more voluminous), lips glossy; a big blurred hand at the start (6:17, 9:26). He calls it "acceptable quality" / "quite decent for 8 GB" (SEEN).

### 5.9 Not shown
- No product in hand, no full-body motion beyond walking a few steps, no fast action, no sport, no men, no older people, no children, no dark-skinned subject.
- No more than 2 people in a frame, and the 2-person shot is 1–2 s.
- No output longer than 15 s; no clip with a cut list proven frame-exact (the montage cut times were not measured).
- No same-seed A/B of any single setting: not for the LoRA, f/16, beta vs simple, match vs max, steps 4 vs 10, or Q3 vs int8.
- No full-resolution raw file: everything is inside his edit, scaled into motion-graphics frames (some tiles carry a "1080p" player badge).

---

## 6. How many takes

- "I ran a lot of tests until I fully understood how the model interprets our prompts" (3:36–3:44, SAID). The folder `ComfyUI › output › MiniMax H3 tests` (SEEN 3:36–3:41) shows at least `AnimateDiff_00026…00029` (four desk-scene runs, each `.mp4` + `-audio.mp4` + `.png`), `Super Realistic Video_00004…00006`, `Higher FPS_00003…00006` (other characters: a woman with a grey cat, a woman on a bed, a woman at a microphone with a purple bedroom), and more rows below. The saved workflow's last run is `AnimateDiff_00029-audio.mp4` (FILE). **So the desk clip is at least the 26th–29th run of that one prompt** (INFERRED from file numbering; the prefix counter could also count other prompts).
- "In 99% of my generations, the character, clothing and other elements … were reproduced … with remarkable accuracy" (2:23–2:31, SAID). This is about identity, not about a whole clip being usable. No count or failure rate is given for anything else.
- "SAMPLER TESTS · REALISM: euler + beta (Best), dpmpp_2m + karras, heun + normal, uni_pc + simple, res_multistep + sgm" (SEEN 3:00–3:08). Only the euler+beta output is shown; the others' results are not.
- Failures shown: the KSampler identity loss (2:09–2:14), the plastic-skin clip (3:51–4:26) and the missing sleeves (7:28–7:35).
- Seeds: randomize everywhere (three different seeds seen at different moments, §3.3). Cherry-picking is not admitted and not ruled out.

---

## 7. Not known / could not read

- **4K**: not offered by YouTube (max 1440p). Every node value was still readable at 1440p and checked against the JSON.
- The exact run behind each shown clip: seed, megapixels (1.5 spoken vs 2.0 on screen and in the saved run), and whether it was **upscaled or frame-interpolated** afterwards. His folder has `Upscale` and `Higher FPS` outputs; nothing says which clips went through them.
- The prompt behind the "plastic skin" clip: only a slide excerpt with ellipses (3:55).
- Prompts for the extra thumbnails (cat + woman, microphone, bed, café) — not published.
- Whether `easy clearCacheAll` does anything besides pass the latent through: the pack's code was not read.
- Whether the facial-realism LoRA helps at all in this graph: it is trained at 480×832 and used at 1664×928+, and its trigger is absent from the main prompt. He shows no with/without pair.
- The one-click installer's contents (paid). A Patreon commenter names a "v2_pruned_w4a8 11.8GB" file; **no such file is in WarmBloodAban's repo listing** (only v1.3 w4a8), so its source is unverified.
- The audio quality was not judged: I read subtitles and frames and did not listen.
- The installer VRAM menu was read from a 1280-px cut frame (11:17); my full-size crop caught the window mid-animation.

---

## 8. My own reading (the hand's, not the creator's)

1. **His sampler claim is very likely misattributed.** With cfg 1.0, KSampler and SamplerCustomAdvanced+BasicGuider run the same euler math on the same sigmas. The changes that plausibly fixed identity are the ones he did not mention: **`ref_image_size` `match` → `max`** (ComfyUI's own tooltip: "'max' uses the reference pipeline's 2048px short edge for best identity fidelity") and **`simple` → `beta`** (the stock template note: "beta … tends to outperform simple for reference-heavy prompts"). His "the model re-reads the references every step / 3× slower" remark (8:10) is also exactly what `max` costs. For us this means `max` + `beta` is the part to keep. The v1.3 system already has `max`; the scheduler there is `simple`.
2. **The realism gain he demonstrates is "no shine, deep focus, phone look", not "skin texture".** At full size his outputs are smooth and beauty-filtered; the "plastic" example has more real skin detail than the "fixed" one. For the CEO's bar ("her şeyiyle tam gerçek"), this method moves away from glossy AI skin but does not reach filmed-skin texture. A texture pass (e.g. the LMS second pass the right way, METHOD.md §A3) is still a separate question.
3. **The f/16 line is a cheap, testable idea**, and it agrees with the Singularity card ("explicitly include the desired style keywords … photorealistic, natural lighting, realistic textures"). It costs nothing to adopt in our prompt template and to test against the structured-caption format with the same seed.
4. **The first-take question** ("ilk shot'ta"): his own numbering suggests about 26–29 runs of the desk prompt; the one two-person shot multiplies glasses; the mirror shot loses mirror geometry. Nothing here shows first-take reliability.
5. **What to install**, if the lead wants this variant: only two files are missing (v2 pruned int8 ≈ 21.0 GB, facial-realism LoRA ≈ 75 MB), plus removing `easy clearCacheAll`. At 16 GB VRAM the 21 GB int8 needs offload, as the v1.3 pruned file already does; the Q4_K_M GGUF (11.6 GB) + ComfyUI-GGUF is the variant sized for our card.
6. **Licence**: §IV.4 forbids using or displaying H3 *outputs* in the EU, UK, South Korea and the US without MiniMax's authorisation. A holding aiming at the world's largest clients will meet this on the first such client. I am stating it once; whether to request authorisation is the lead's and the CEO's call.
7. **Not for us as shown**: the toast scene's wine-like drink, and the "AI influencer / brand" framing of the video. The method itself is neutral.

---

## Check — ten values re-read against the frames and file after writing

| # | Value in this file | Checked against | Result |
|---|---|---|---|
| 1 | unet `Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` | `S2-full/c-models.png` (2:35) + JSON node 127 | match |
| 2 | turbo LoRA name, 1.00 | `c-models.png` + JSON node 204 (1.0000000000000002) | match |
| 3 | facial-realism `…-closeup-cp2000.safetensors`, 1.00 | `c-models.png`, `c-dd-170.5.png` + JSON 199 | match |
| 4 | scheduler beta, steps 10, denoise 1.00, euler | `c-1m04-noise.png` (1:04) + JSON 123/124 | match |
| 5 | ref_image_size max | `c-1m04-refsize.png`, `c-dd-170.5.png` + JSON 136 | match |
| 6 | megapixels 2.0 on screen at 1:04, 1.5 in file | `c-1m04-res.png` + JSON 115 | match (they differ, as written) |
| 7 | old KSampler seed 411312472810430 fixed, cfg 1.0, simple | `c-old-ksampler.png`, `c-old-left.png` (2:05–2:06) | match |
| 8 | timing 6 min 51 sec (5090, 1.5 MP) / 13 min 10 sec (3060, Q3, 1.0 MP) | `c-timing.png` (6:01) | match |
| 9 | VHS crf 10, 24 fps, h264-mp4, yuv420p | `c-1m04-vhs.png` + JSON 169 | match |
| 10 | GGUF dropdown `Minimax-h3-Singularity-ref2va-v2-Pruned-Q3_K_M.gguf`, with flux-2-klein and qwen-image-edit entries | `c-543.png` (9:03) | match |

(2026-12-03, download done: `Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` 20,967,647,456 B in /home/dxb/tools/ComfyUI-models/comfyorg/diffusion_models/ (WarmBloodAban rev 1259cf16); `Minimax-h3-Singularity-ref2va-v2-Pruned-Q4_K_M.gguf` 11,564,180,576 B in /home/dxb/tools/ComfyUI-models/unsloth/ (Abiray rev 8aaf218a); `minimax-h3-facial-realism-closeup-cp2000.safetensors` 74,570,624 B in /home/dxb/tools/ComfyUI-models/comfyorg/loras/ (prithivMLmods rev c89656bd); size and sha256 matched the Hugging Face API for all three; aiseek workflow.json, prompts.txt/.html (plus post1.json, comments.json) copied unchanged to workflow-v2/. ComfyUI-GGUF node pack is not installed, so the GGUF cannot load yet; nothing was loaded or run.)

- 2026-12-03 22:27 — downloaded on his word ("Onu indir ya"): v2 pruned int8 (20,967,647,456 B, sha256 d7637c2c…), Q4_K_M GGUF (11,564,180,576 B, 3ea569ae…) and the facial-realism LoRA (74,570,624 B, df2e588d…), each matching the publisher's Hugging Face size and LFS hash; under `/home/dxb/tools/ComfyUI-models/`. Not yet run (RAM 30 GB).
