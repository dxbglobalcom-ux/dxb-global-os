# R2 — Why AI people look plastic, and the tested methods that remove it

Researcher: R2 hand · written 2026-12-03 · English, names and on-screen text unchanged.
Question: what exactly makes a generated person look plastic, and which methods — in the start still,
in the generation, in the finish — have been **shown** (before/after) by people who published results.

---

## 0. What I did, exactly

**Frames looked at by me (picture read, not only words)** — each video downloaded at 1920×1080 with yt-dlp
into `$J/watch/r2/video/`, frames cut with ffmpeg into labelled grids and full-resolution crops in
`$J/watch/r2/frames/` (both git-ignored):

| # | Demonstration | What I looked at |
|---|---|---|
| D1 | Studio Seki, "Why MiniMax H3 Video Skin Looks Oily (and the 3-Step Fix)", https://www.youtube.com/watch?v=ZadT8iNcP1Q (8:32, ~1 month old) | 14 frames 0:03–7:20 + full transcript |
| D2 | fal, "MiniMax H3 Realism People LoRA" 19-pair comparison, https://huggingface.co/fal/MiniMax-H3-Realism-People-LoRA (before-after-comparison.mp4, 197 s, 1920×1080) | 8-frame grid + matched before/after panels of pairs 12 and 14 at native resolution |
| D3 | "Agentic Film Lab / open-weight test log" — paired H3 base vs Realism People, https://youtu.be/a7yomfeSEH8 (file from the earlier reader) | earlier contact sheet + two full-res frames (3:04, 4:02) |
| D4 | 535gfx, "Best MiniMax H3 4K Upscaler? FlashVSR vs SeedVR2 vs LTX vs H3 Latent", https://www.youtube.com/watch?v=ZsBhA2_RvH0 (11:33, 3 weeks old) | settings card 1:02, 4 comparison frames, full-res inset crops at 8:00 and 8:20 + transcript |
| D5 | JanRT, "Kandinsky VSR vs SeedVR2 vs ReCaVSR vs RelayVSR", https://www.youtube.com/watch?v=ba7CW7z8610 (6:28, 14 h old) | 6 frames incl. the ground-truth method card and the sharpness chart + transcript |
| D6 | JSFILMZ, "Seedance 2.5 480P to 4K: Topaz Starlight Fast 3 vs Precise 2.6", https://www.youtube.com/watch?v=T5O_rdLQGRg (9:11, 2 months old) | 20 frames + full-res face crops at 7:10 and 7:40. **Subtitles refused (HTTP 429) — no words, picture only** |
| D7 | Frenchie Color Grading, "Your AI Footage Looks Fake? Try This" (Toyota commercial, AI shot matched to ARRI), https://www.youtube.com/watch?v=2MfHGhqzMN4 (18:30) | 8 frames incl. Diaphanie settings panel + transcript |
| D8 | Prompt Mastery (Reno), "Best MiniMax H3 Realistic Skin Workflow — No More Plastic Skin", https://www.youtube.com/watch?v=wtHrJ4qb_Wc (14:16, 48k views, 1 month) | 16 frames + full-res crops of the workflow note (4:50) and the Do/Don't list (11:30) + transcript |

Also looked at as pictures: fal blog upscaler portrait outputs (5 full-size images, my own same-region crops);
getimg.ai 25-model portrait test (8 of the beauty close-ups, 900 px); Reddit "photorealistic" word test image;
ComfyUI-H3-FaceRefine before/after stills; VIDEO LAB "Starlight Precise 2.6 vs Mesh Skin"
(https://www.youtube.com/watch?v=qWHQKZHOy_A, 9 frames, no speech); Curious Refuge relighting
(https://www.youtube.com/watch?v=19ngvIWpK_U, 9 frames + transcript); the earlier reader's CodeFormer contact sheet
(https://youtu.be/yrmNQR1NAZU).

**Transcript only (not watched):** AI Samson "I Tested 12 Ways to Spot Fake AI Video" (cRO15-KsJ0E); Kristian Jennings
"I stopped using seedance and now my AI UGC looks 100% real" (kvf2lRSGixg, 166k views); Ads with Cami "This Is The Only Way
To Make Realistic AI UGC" (6zeremfeank, 148k); kaye.creatives "3 Steps to Master AI Realism" (mJUULemmPV8 — mostly a
Higgsfield tour, little skin method); Loop Forge "SeedVR2, LTX 2.5, Topaz + 5 more" (M1PT3KICSfg); The AI Blueprint
"MiniMax H3 vs. Realism People LoRA" (bzWzGZAfDTQ); the earlier reader's H3 custom-workflow transcript (HJteqahyEKM).

**Pages read:** Comfy blog upscaling handbook (6 Feb 2026); fal upscaler blog (11 Nov 2025); HF model cards (fal Realism
People LoRA, prithivMLmods Facial-Realism-CloseUp, RunningHub digicam LoRA); pixlstash.dev H3 Image A/B write-up (rev 2,
24 Nov 2026); getimg.ai realism test (21 Aug 2026, updated Oct 2026); GitHub README of ComfyUI-H3-FaceRefine;
17 Reddit threads (listed where used).

Dates: all model names (MiniMax H3, Seedance 2.5, Starlight Precise 2.6, Fast 3, GPT Image 2.5, Nano Banana 2.1, Seedream 5.0,
FLUX 3, Gemini Omni, Kandinsky VSR, RelayVSR, LTX-2.5) are taken from dated pages and screens of Aug–Dec 2026, not memory.

---

## 1. What makes a generated person look plastic — mechanisms that someone measured or showed

1. **Specular highlights baked into the start still become a moving wet sheen.** Studio Seki measured it (D1, 0:47–1:32):
   the oily look was *already in the first frame*; "image generators love flash photography"; >¼ of the forehead skin
   was brighter than surroundings; an i2v model "treats the first frame as ground truth… keeps redrawing them". The same
   mechanism is stated independently by Kristian Jennings (kvf2lRSGixg, 11:25–13:35): "overexposed highlights… there is
   actually no data there… when you go to animate that, it's just dead space, which makes your AI avatar look glossy and waxy".
2. **Few steps / distillation ("turbo") LoRAs.** Prompt Mastery's on-screen note (D8, 4:50): `ref2v_turbo_4step_v0.1:
   native speed LoRA. Fastest, but skin comes out a bit oily.` and transcript 5:04 "four steps always going to be oily".
   Seki's whole test is on an 8-step distilled checkpoint — the sheen is present there too. Our own CEO-liked local
   trial also ran full steps where rejected ones ran half steps (COMMON.md).
3. **Second pass / latent upscale on a small face magnifies the defect, it does not add pores.** Prompt Mastery (D8,
   2:45–4:17): "upscaling will kill the skin, no matter what… If your first pass does not have skin textures… you're not
   going to get skin texture"; note on screen: "Render in a single pass. A second pass makes skin more oily or fake."
   535gfx measured the H3 latent upscaler as the softest of four (D4).
4. **Face too small in frame.** Head size, not output resolution, decides whether the model renders a real face:
   ComfyUI-H3-FaceRefine README "a property of head-size-in-frame, not of output resolution, so it persists at 720p and
   above"; Prompt Mastery note "Skin detail only shows when the face is big in frame. In wide shots, judge logic and motion,
   not pores." Reddit 1wbq3bk: "distant faces… even at 1.0MP they turn out Bad."
5. **Training/latent resolution.** fal's model card: "training resolution turned out to matter more than either [rank or
   steps]. Skin texture, pores, fine hair and grain live in high spatial frequencies, and at a lower training bucket the
   latents barely carry them". (Author's mechanism claim, consistent with 4.)
6. **The wrong sampler can etch instead of smooth.** pixlstash (H3 Image, 24 Nov 2026): official euler/simple/6 steps gives
   "Etched skin, blotchy freckles, wiry hair and oversaturated colour"; more steps / 16 MP / other text encoder did not fix
   it; SamplerLCM did. Plastic is not only "too smooth" — over-sharpened "Halloween wig" hair is the other face of it.
7. **Words.** "photorealistic" pulls toward CG (Reddit 1xndpzm image, seen: bottom row = game-character faces); "flawless",
   "glow", "dewy", "shimmer", "highlighter", "wet skin" ask for the sheen (Prompt Mastery list, Seki 5:53); "clean smooth skin"
   → "a blank plastic face" (Prompt Mastery list).
8. **Beauty-type realism LoRAs and face restorers are beauty filters.** Seki 5:06–5:30: "Facial Realism CloseUp" LoRA cost
   15–32% fine detail and blind reviewers sorted clips exactly by it — "It's a beauty filter." CodeFormer on video: "Useful
   polish, not a rescue tool" (earlier contact sheet).
9. **Upscalers invent texture; diffusion upscalers can exaggerate it.** JanRT measured SeedVR2 7B at 4.4× the real frame's
   sharpness on a dark profile (D5); Loop Forge: SeedVR2 "a tad more aggressive at picking up skin blemishes and exaggerates
   them"; 535gfx: SeedVR2/FlashVSR add "black dots" filling pores and bundle eyelashes "like plastic pieces" (D4).
10. **"Too perfect" optics and grade.** Uniform creamy bokeh, Rec.709 clean digital, symmetric composition: Frenchie (D7,
    0:02) "full Rec. 709. It looks like AI. It's all plasticky"; r/generativeAI 1y93c6r top reply: "Ultra-creamy bokeh is
    basically the default AI portrait uniform now… 28mm or 35mm at f/5.6–f/8". AI Samson (transcript 9:11): "porcelain,
    almost waxylike skin… AI simply does not add [moles, scars, pimples] unless you explicitly tell it to".
11. **Perception drift of the operator.** r/StableDiffusion 1vzfwl9 (score 20 reply): long sessions of AI material cause
    "AI-blindness"; compare against real footage, mirror the image, look again after a break. (Not a method on pixels, a QC rule.)

---

## 2. The start frame

### 2.1 Which image models give skin that survives — the one broad comparison found
getimg.ai "AI Realism Test: Comparing 25 AI Image Generation Models" (21 Aug 2026, updated Oct 2026), same prompt, one
generation each, prompt enhancement off, judges unnamed. Beauty close-up verdicts (quoted): GPT Image 2.5 Flare **Top**
"Natural pores and freckles, convincing wet hair"; Nano Banana 2.1 **Top** "Photographic skin, believable flash"; GPT Image 2.5
Sunburst **Top**; GPT Image 2 **Top**; Nano Banana 2 **Top**; Seedream 5.0 Flash Strong; Grok Imagine Image 2.0 Strong "Dense
freckles and pores, slightly heavy"; Nano Banana Pro Strong "Detailed but a bit over the top"; Seedream 5.0 Pro Strong
"Atmospheric, wet sheen, a touch soft"; FLUX 3 **Fair** "Clean texture, unrequested blue liner"; Qwen Image 3.0 Pro Strong
"Smooth but believable".
**What I saw** in 8 of the images (900 px webp — pore-level judgement is limited by size/compression): Nano Banana 2.1 is the
most photographic — asymmetric face, flash shine on nose tip, uneven tone; GPT Image 2.5 Flare and Sunburst show freckles,
pores, wet strands; Seedream 5.0 Pro has smoother cheeks; FLUX 3 reads doll-like (symmetric, enlarged eyes, pale, smooth) —
the least real of the eight; Qwen 3.0 Pro smooth. Note that **every one of these has strong specular highlights** (the
prompt asked for wet/flash) — exactly what D1 says to remove before animating.
Practitioner counter-opinion (claim only): Kristian Jennings (Sept 2026) prefers **Nano Banana Pro** over Nano Banana 2 and
says "do not use GPT-2… too good at making everything look too perfect"; Ads with Cami says Nano Banana Pro "was trained on
iPhone images from the iPhone 10, 11, 8" — **hype, unverifiable; do not repeat as fact.** Curious Refuge (1 month ago) calls
GPT Image 2.5 Sunburst "the most intelligent" for relit stills (claim). Runway's model menu (seen in D-relight at 3:20) dates
the field: GPT Image 2.5 Sunburst, Nano Banana 2.1, Muse Image, Seedream 5.0 Pro, Grok Imagine Image 2.0, FLUX 3 Image.
**Evidence strength: SHOWN once (single-generation multi-model test), no controlled skin test across models.**

### 2.2 Clean the still before it moves — de-shine (strongest single start-frame method found)
Studio Seki (D1, 2:22–3:30): a local, non-AI filter — "A face mesh builds a skin mask, the face minus the eyes, brows, lips,
and nostrils. Inside that mask, it subtracts bright, colorless glints and the broader sheen and pulls the color back to the
surrounding skin. The face shape isn't touched and nothing is regenerated." Strength on screen: `DE-SHINE 0.9` ("full
strength"); "half strength… was the wrong knob. Full strength didn't cost any texture."
Measured: forehead −29% (on screen), nose about −20%; clip shine score 0.169 → 0.123 (−28%) with no LoRA, no prompt change.
**What I saw:** frame 3:05 BEFORE/AFTER de-shine 0.9 — the hot specular patches on forehead and nose are reduced, freckles
intact, face identical. Shine metric shown on screen: "Share of skin pixels more than 5% brighter than the skin around ·
every 4th frame · 48 per clip".
Tool: the filter itself is not named as a product — it is reproducible with MediaPipe Face Mesh mask + highlight
compression inside the mask (my description of what he showed; **the exact code is not published in the video**).
Equivalent without code: frequency-separation / highlight reduction in a photo editor.
Same principle, independent: Kristian Jennings chooses reference frames whose forehead shine is "borderline… you can go right
up to that line so long as you don't cross it" (claim, consistent).
**Strength: SHOWN with measurement by one source; mechanism agreed by a second.**

### 2.3 Prompt wording for an unretouched, camera-true still
- **Drop "photorealistic".** Reddit r/StableDiffusion 1xndpzm (seen): same LoKr, 25 steps, "An image of a young woman…"
  vs "A photorealistic image of a young woman…": top row reads as real yearbook/phone photos; bottom row is uniformly CG.
  Top reply (149): "Photorealistic is an art style for non-real content". pixlstash confirms on H3 Image: "drop
  'photorealistic'… Less airbrushed skin". **SHOWN by two independent sources.**
- Name the medium instead: "a Kodachrome photo…", "a movie still…", "UGC iPhone footage" (Reddit reply; Jennings uses
  "handheld UGC iPhone shot" / "static locked off shot" for video, 22:28).
- Skin words that work (Prompt Mastery list, on screen 11:30): "dry matte skin, visible pores, peach-fuzz, faint freckles,
  slight unevenness"; "forehead, nose, cheeks and chin are matte and dry". Seki: "natural soft matte skin texture, fine pores
  and zero oily shine".
- Ban words: flawless, dewy, glow, shimmer, highlighter, wet skin, "clean smooth skin" (Prompt Mastery; Seki "avoid words like
  dewy or glowing"). And for H3: **no negative instructions in the positive prompt** — "`NOT kneeling`, `no wide shot`. H3
  treats them as things to do" (on screen). Contrast: kaye.creatives puts "No camera movement and no zoom" in Seedance prompts
  with success (claim) — the no-negation rule is shown for H3 only.
- Lens: avoid "50mm f/1.2 wide open"; prefer 28/35 mm f/5.6–f/8, "flat window light, slightly clipped highlights, off-center
  framing"; do lens faults (aberration, vignette, grain) in post, not in the prompt — "prompted grain always turns into weird
  skin texture" (r/generativeAI 1y93c6r replies). **CLAIM ONLY (no shown pair).**
- Do not over-correct: Prompt Mastery 10:46 — piling blemishes into the prompt "is you try to fix one problem by introduce
  another problem". The Reddit 1x47z40 thread shows the same: "too far the other way… plasticy and smoothed out wrong way".

### 2.4 Real photographs as base or reference
- **Real-camera still as the base, person changed** (Kristian Jennings 6:16–15:02; Ads with Cami 5:10–6:41): take a frame from
  real UGC for framing, light, background, sensor noise and pores; regenerate the person in Nano Banana Pro with *one* edit
  prompt ("you need to one-shot the prompt… when you change something, it… works as like an overlay and then it feathers the
  edges"). Shown only as finished ads, no controlled before/after. **CLAIM with result shown, no ablation.**
  **How they source the base still:** both creators take a frame from another person's real TikTok video (the real
  camera's light, noise and pores come with it) and replace the person in it with a new one; their stated reason for
  always changing the person: "it is illegal to deepfake someone, so you have to change the avatar". The same method
  also runs on stills the studio owns or licenses (own phone shoots, licensed stock). Fact beside it: the source frame
  belongs to its maker (copyright), and the person shown is a real person. Kept as a method; whether it is used is
  decided per job by the holding (CEO, 2026-12-03).
- Nano Banana Pro / Gemini edits for start frames, Luma's advice to edit the start frame externally (earlier transcript
  YlVi6tjJZnw 2:23): CLAIM ONLY.

### 2.5 Skin enhancers and upscalers for stills
fal blog (11 Nov 2025), same portrait through five upscalers. **My own crops of the nose/cheek region** (downloaded full-size
outputs, scaled to 2912 px width, same 640×480 crop):
- **Topaz** — freckles softened, skin smoothed, strong specular glare added on nose: *waxes*. (fal: "softens freckles,
  increases skin glare… the lips appear overly smooth".)
- **SeedVR** — densest freckles and pores, slightly gritty: *adds real-looking texture, slightly over*.
- **Recraft** — pores and freckles kept; nostril rim shows a serrated edge artefact.
- **Simalabs** — fine cross-hatched micro-pattern on the cheek (reads generated), freckles fainter.
- **Clarity** — freckles kept, skin smoother/blotchier.
(The input image URL on the page was truncated — I could not compare to the original.) **SHOWN once (vendor blog).**
Comfy blog (Feb 2026): Magnific Image Skin Enhancer "far outperforms the rest" for portraits — **CLAIM** (no images in the
text). Magnific API: Faithful mode, `skin_detail` 0–100 (higher keeps more texture). Enhancor: no independent comparison
found. Krea 2 / Z-Image-Turbo low-denoise i2i "fix plastic skin" workflows (Reddit 1x47z40, score 195; GitHub
H2logs/Fix-plastic-skin-improve-realism) — gallery not inspected by me; commenters: "Generate at 3MP with Krea instead of 1MP".

### 2.6 H3 Image specifically (open model, also used for character sheets)
pixlstash rev 2 (24 Nov 2026) — one change at a time, same seed/canvas, 1:1 crops, InsightFace likeness:
- `SamplerLCM, s_noise 1.10 easing to 0.90, simple scheduler, 6 steps, CFG 1` → "Removes most of the crunch. Less noise
  made skin blotchy; more was no better."
- Blank picture: `32 x 32 EmptyImage into image_1, no VAE, for step 1 only (ConditioningSetTimestepRange 0 to 0.1)` →
  "Removes more crunch"; on all 6 steps it collapses variety (cross-seed similarity 0.21 → 0.54), step 1 only keeps ~70%.
- LCM keeps likeness slightly better (0.64–0.73 vs 0.60–0.70, all 16 pairs) but Euler keeps crisper freckles/pores.
- Failed: more steps, 16 MP, nvfp4 encoder, dpmpp_2m / res_multistep ("picture broken").
**SHOWN with measurement by one source** (images in the PDF, not inspected by me).

### 2.7 Character sheets without the face going smooth
- pixlstash: one photo vs four passport photos vs six gave similar likeness (median 0.44–0.51); six photos fixed the worst
  face (0.32 vs 0.25). Measured once.
- Two sheets per character for two states (clean / scraped) — kaye.creatives, claim.
- FaceRefine for small faces (see 3.6).
- Gap: no shown test of "character sheet in → skin smoother out" vs "single real still in". The Realism People LoRA video by
  The AI Blueprint (bzWzGZAfDTQ) uses r2v with one portrait and claims the face holds after leaving frame — transcript only.

---

## 3. In the generation

### 3.1 Steps, distillation, passes, resolution (H3 local — the studio's local model family)
Prompt Mastery note at 4:50 (read at full resolution, quoted exactly):
```
The 4 LoRAs
ref2v_turbo_4step_v0.1: native speed LoRA. Fastest, but skin comes out a bit oily.
ref2v_turbo_8step_v1.0_768p: the "Reference" speed LoRA.
turbo_v4_step600_ema: EMA-600 speed LoRA. Best skin, weakest scene logic.
minimax-h3-people: People Realism LoRA (skin texture).
Golden rule: one speed LoRA at a time. Never stack two of the first three.
Tier 1 · Max Realism: EMA-600 @ 1.0 + People @ 1.0 · 8 steps
For locked-off close-ups and skin/beauty shots. Backgrounds go soft, and fast motion can break.
Tier 2 · Balanced (default): Ref 8-step @ 1.0 + People @ 1.0 · 8 steps
For talking heads with light staging. Good skin, and the scene holds together.
Tier 3 · Max Intelligence: Ref 8-step @ 1.0 only · 8 steps
For action, movement, props, or complex prompts.
```
Further lines visible at 7:50–8:20: "Fast · Speed Draft: Ref 4-step v0.1 @ 1.0 · 6 steps. For quick tests and drafts. Fastest
option, but skin looks oilier." "Always: Using People? Put r34l1sm at the very start of the prompt, or the LoRA won't fire.
Render in a single pass. A second pass makes skin more oily or fake. Resolution: 1.2–1.4 MP. Skin detail only shows when the
face is big in frame. In wide shots, judge logic and motion, not pores."
Files on screen: base `Minimax-h3_Singularity_ref2va_v1.3_int8.safetensors`; LoRAs
`minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16`, `minimax_h3_ref2v_turbo_8step_v1.0_768p_comfyui_bf16`,
`minimax_h3_turbo_v4_step600_ema_comfyui`, `minimax-h3-people.safetensors` (strength 1.00). Ran on RunningHub.
Do list (on screen 11:30): "Keep the camera still and let only the person move. Keep the face big in frame (head-to-chest or
closer). Put dialogue inside `<d>[English] …</d>`, about 3 short lines per 12 seconds. Render at 1.2–1.4 MP in a single pass. If
a result looks wrong, change the seed and run the same prompt again." Don't: "Don't use a side key light. It puts half the face
in shadow. Don't let colored background lights fall on the skin. … Don't [judge] skin detail in wide shots."
**What I saw:** finished close-ups (0:10, 4:05) have visible pores, freckles, fine baby hairs; lips stay glossy (lipstick).
The video is ~200 generations of tuning, but **no matched-seed side-by-side pair was on screen in the frames I sampled** — the
tier claims are his conclusions. "Model becomes really dumb" with Tier 1 (8:07) — his warning.
**Strength: SHOWN once (results, not controlled pairs).**
Supporting: the earlier reader's H3 custom workflow video (HJteqahyEKM) — Singularity + LMS LoRA 0.5 + People LoRA 1.0 + 4-step
turbo first pass at 0.5 + latent upscale second pass — *contradicts* Prompt Mastery on the second pass. Earlier review already
noted it is not a controlled ablation. Treat the single-pass rule as stronger (two sources: Prompt Mastery + FaceRefine/535gfx
showing latent upscaler softest).
Sampler claims (Reddit 1wbt2ey, 1wbq3bk): `res_2s` family fixes plastic at ~2× cost; euler+beta57, er_sde+beta etc. — **CLAIM
ONLY**. "Lower contrast node between SamplerCustomAdvanced and VAE Decode" (1wbt2ey, score 152) — gallery exists; top reply
"I see no additional detail only slightly less contrast… Upon second look there is more detail" — **disputed, not inspected**.
The AI Blueprint (bzWzGZAfDTQ) baseline settings for quality comparison: `res_multistep, simple, 20 steps, 1.6 MP, no Sage
attention / turbo` — transcript only.

### 3.2 Realism / skin LoRAs on video — what the pairs actually show
**fal MiniMax-H3-Realism-People-LoRA** (created 2026-08-10, 140,340 downloads, 573 likes on 2026-12-03; trigger `r34l1sm`;
rank 32, 1500 steps; 176 live-action clips at 24.000 fps; scale 1.0, 0.6–0.8 lighter; works t2v/i2v/r2v).
- **D2 (vendor's own 19 pairs, same prompt/seed, trigger on both sides) — what I saw:** pair 12 (farmer monologue): base is
  saturated warm brown, rosy-red face, commercial contrast; LoRA is desaturated, overcast, flatter, more documentary — the
  change is mostly **grade, contrast and framing**, skin detail at that size similar. Pair 14 (boxer): base is a wide low
  angle, saturated, cartoonish expression; LoRA is a tight film-still close-up with sweat beads, broken capillaries, believable
  skin — but **the shot itself is different** (framing, lens), so it is not a skin-only change.
- **D1 Seki (independent, measured):** LoRA alone 0.169 → 0.155 shine (−8%) on this face; on his earlier character the bigger
  lever; cost "about 8% [fine detail] at .5 and 12% at .75"; side effects "the camera moves in… skin gets a little darker and
  slightly redder… about 12% less fine detail". I saw the push-in (7:20 frame: "The camera moves in.").
- **D3 Agentic Film Lab (independent, same prompt core, same seed) — what I saw at 3:04:** "H3 BASE • CRISPER" has dense pores,
  freckles, water beads; "REALISM PEOPLE • SOFTER" has a shallower focus, softer surface, fewer visible pores. On-screen:
  "OBSERVED IN THIS RUN • SAME PROMPT CORE • SAME SEED"; at 4:02 "THREE-QUARTER CAMERA + SMALLER SMILE".
- **Synthesis:** the LoRA reliably changes the *film language* (less glossy commercial look, more documentary grade,
  handheld, closer framing) and reduces sheen; it does **not** reliably add pores — two independent tests show it softens or
  costs 8–12% fine detail. Use it for "reads as filmed", not as a pore generator, and expect framing drift.
**Strength: SHOWN by three sources (one vendor, two independent) — with mixed effect on pore detail.**

**prithivMLmods MiniMax-H3-Facial-Realism-CloseUp** (36,014 downloads; rank 16, 480×832, 2000 steps, trigger `Facial Realism`):
Seki measured it as "a beauty filter in disguise" — fine detail lost vs no LoRA: Realism 0.5 → 8%, Realism 0.75 → 12%,
+Facial 0.6 → 22%, +Facial 0.6·0.75 → 32% (chart I saw at 5:30); shine unchanged (0.100 with and without); blind reviewers
split exactly by it. I saw the 5:12 pair: with Facial LoRA the skin is smoother, cheeks rounder, lips glossier.
**Measured loss: SHOWN, one independent source.** Kept as a method; whether it is used is decided per job by the holding (CEO, 2026-12-03). (Note it was trained at 480×832 — consistent with fal's "training
resolution matters most".)
RunningHub "rh-minimax-h3-digicam-realism-improve-lora" ("Camera simulation Real noise", 2026-10-02): no examples found — CLAIM.
Wan: no Wan 3.0 / Wan 3.0 Prime skin LoRA found (search 2026-12-03); Wan 2.2 skin LoRAs exist, a commenter says "not a total
game-changer anymore". Gap.

### 3.3 Image-to-video vs reference-to-video vs text-to-video
- i2v copies the still's defects (D1 mechanism) — so i2v is only as good as the still; that is why §2.2 matters.
- r2v with a still + a **real motion video** (Seedance 2.5, Ads with Cami 3:19–7:47): claim, finished result shown, no ablation;
  the same rights fact as above applies when the motion video is someone else's; kept as a method, used per job as the
  holding decides (CEO, 2026-12-03).
- T2V: ZerOne82 (r/StableDiffusion 1vzfwl9, H3 T2V, same settings, only the actor's name changed) — "some characters look
  noticeably less plastic, even at close range… At a distance, all of them look good" — the prior the model has of a face
  matters. Method: put a known actor's name in the prompt to borrow the model's prior for that face (it changed skin
  quality in his test). Fact beside it: the name is a real person's identity. Kept as a method; whether it is used is
  decided per job by the holding (CEO, 2026-12-03).
- r2v body parts not in the reference come out plastic (Reddit 1wbq3bk): "When it creates body parts that are not in the
  reference, it always ends up making plastic skin" — claim; answer given: turnaround character sheet.
- Seedance 2.5 vs H3 on skin: community consensus (1y8zwma, 1w4bxn8, 1wbq3bk) is that Seedance 2.5 is better on skin; claim.

### 3.4 Prompt structure that measurably helped in video
- Studio-internal finding (COMMON.md) + r/Seedance_AI 1w5v1p6 (Seedance 2.5, 1080p, 15 s, 9:16 — prompt published in full,
  starts: "A 15-second vertical (9:16) ultra-photorealistic close-up vlog clip, filmed on a phone held at arm's length. Not an
  ad. A girl talking to her own camera at the end of the day, the way people actually film themselves." … "a few strands stuck to
  her cheek… bare face… The styling stays casual and slightly imperfect." with four timed beats). A reply with paid-run numbers:
  "seedance reads at roughly 2 words per second… 2.5 will do a genuine 30s continuous take with no cut (we measured 30.08s,
  zero scene changes)… Two separate 15s prompts stitched together drifted to a different room, different light". Claim with
  measurement, not inspected.
- Time-coded action per second (The AI Blueprint, H3): claim.

---

## 4. In the finish

### 4.1 Video upscalers — what each does to skin (the best-evidenced part of this study)
**D5 JanRT — ground truth test (picture + words):** real 4K → 1080p answer key → shrunk to 270p → each ×4, 73 frames compared;
PSNR and sharpness (Laplacian variance ÷ real). Card seen: "1.0 = as sharp". Frame 36 profile: **SeedVR2 7B 4.4× sharper than
real**, Kandinsky 2.2×. "Seed VR2 goes over four times the real sharpness here. Fine grain that just isn't there." "Closest to
the real footage, ReCaVSR on **Wavelet** [colour fix]… On the default, it darkens dark shots. This one lost a quarter of its
brightness." RelayVSR: "only every 15th frame goes through the big model… a little jolt" (keyframe step 1.36 vs ~1.05–1.11 for
others, chart seen). Small faces (~25 px): "Relay VSR rolls her eyes back. ReCa VSR reshapes them. SeedVR2 draws the cleanest
eyes, but Kandinsky's face feels the most like the real one." Speed on 16 GB, 3 s 270p→1080p: RelayVSR 9 s, ReCaVSR 11 s, SeedVR2
~2.5 min, Kandinsky ~5.5 min (Kandinsky node needed his patch to fit 16 GB). 3B oversharpens more than 7B.
**D4 535gfx — H3 renders to 4K, makers' settings (card read at 1:02):**
FlashVSR 1.1 — 16.6 min/15 s, 3.9 GB, from 960×540, ×4, `FlashVSR1_1 bf16, streaming_faithful_full, Sparge attention (LCSA),
sparse_ratio 2, local_range 11, cache_format float, Wan 2.1 VAE decode`, out 3840×2160.
MiniMax H3 latent — 37.1 min, 124.3 GB, from 1344×768, `minimax_h3_ref2va_bf16, the card as reference, res_multistep, cfg 1,
shift 12/3, sigmas 0.6316·0.2·0, tiles 1344×768`, 3776×2144, 2 steps.
SeedVR2 3B — 55.5 min, 4.0 GB, from 1344×768, `seedvr2_3b_int8_convrot, seedvr2_ema_vae_fp16, frames_per_chunk 17–21, overlap 2,
1 step, cfg 1, color_correction lab`, 3780×2160.
LTX-2.5 Refine — 100.5 min, 39.7 GB, `22b distilled int8, Refine Details strength 1.0, 8 sigmas, euler, cfg 1, tiles 1024×576,
overlap 0.5, tile_frames 97`, 3808×2176, 8 steps.
His verdicts: FlashVSR "washes it like she has foundation" on skin; SeedVR2 and FlashVSR "black dots in the skin… they fill the
pores"; LTX keeps feathery lashes and lip lines but "a refined look… soft filmy grade"; SeedVR2 "draws a thin bright halo around
hard edges… On a still frame, you would never see it"; H3 latent "not worth its time".
**What I saw in the full-res insets (8:00 eye, 8:20 cheek):** FlashVSR smoother cheek, clumped lashes; H3 latent softest; SeedVR2
the most pore texture with darker dots and thick lashes; LTX softest on the cheek, finest lashes. YouTube 1080p of a 4-inset row
limits fine judgement; the halo is temporal and cannot be seen on stills.
**Loop Forge (transcript):** SeedVR2 3B default batch (4 frames) ghosts; "bumped… to 21 frames. This greatly reduced the
ghosting"; A100 80 GB allowed 77–121 frames per window and 7B; "recommended solution is to blur or smoothen the video as one pass
before going through the seed VR2 upscaler" (not tried by him); Topaz Starlight Precise "does a really good job. Seed VR2 is
actually not too far off if you could solve the skin texture exaggeration"; "Flux 3.0 upscaler… API only… the most expensive".
**Reddit:** 1x6jx3m (768p→2K, 16 s, RTX 5090 laptop 24 GB): SeedVR2 34 min "adds real detail: skin pores, fabric, hair strands";
RTX VSR 20 s "faithful… doesn't hallucinate… close-ups look more 'upscaled'"; reply: "Some videos also need the denoise reducing
otherwise the skin texture goes crazy"; "SeedVR2 to upscale to 1080p and RTX to push to 4K". 1xha6jy: SeedVR2 7B fp16 1080p→4K
"doesn't mess up colors or shapes… adds nice detail, it just has kinda bad and noticeable smear… around moving objects… (euler,
simple, 1.0 denoise, lab color correction, split latent true: 4)". 1xph4o1: RelayVSR pulses ("in some frames, it's there; in some
frames, it's not"), adds contrast.
Comfy timing table (10 s 720p): FlashVSR 1080p ~41 s, 4K ~52 s; SeedVR2 1080p ~312 s on a 5090; Topaz Astra 1080p ~374 s, 4K
~560 s; HitPaw 2K ~80 s. Comfy guidance: "Run a fix or cleanup pass first, then upscale to 1080p, then upscale gradually to 4K."
**Synthesis for skin:** SeedVR2 7B > 3B; it adds pores but over-sharpens (up to 4.4× real) and can halo edges — run it with long
temporal windows, lab/wavelet colour fix, reduced denoise on close-ups, after a light pre-blur, and at ×2 not ×4; LTX-2.5 Refine
for a filmic look at huge cost; FlashVSR for speed/stylised; RTX VSR as last-mile 1080p→4K (faithful, adds nothing);
ReCaVSR (Wavelet) closest to truth; Kandinsky VSR most natural faces to JanRT's eye but slow. **SHOWN by 3+ independent sources.**

### 4.2 Topaz Starlight (paid, cloud/desktop)
**D6 JSFILMZ (picture only):** Topaz web app model menu (Starlight Precise 2.6, Starlight Fast 3, Starlight Precise 2.5, Starlight
Fast 2, Proteus), settings bar `Starlight Precise 2.6 · 4k · 24 FPS · SDR · H.264`, "Precise Upscale", ~98 credits shown. Source:
Seedance 2.5 480p draft. **What I saw (full-res face crops 7:10/7:40):** 480p draft is soft, eyes undefined; Fast 3 4K crisp eyes,
moderate skin texture; Precise 2.6 4K (BOOST) adds forehead pores, sharp mole, upper-lip stubble, identity kept. YouTube
compression of a split frame limits pore judgement. Note: this is an *upscaled 480p draft*, the "draft then upscale" economy.
**VIDEO LAB (2026-09-05, picture + description):** Grok Imagine 720p had a faint "mesh-like" high-frequency skin pattern;
"direct Starlight Precise 2.6 enhancement" made it "much more visible"; workflow "Grok Imagine 720p → CapCut pre-blur → Topaz
Starlight Precise 2.6 → Proteus Natural → 5K 60FPS". Seen: final frames show natural stubble and clean skin; the mesh itself is
not clearly visible to me at 1080p. **SHOWN once**, and it independently agrees with Loop Forge's "blur first" and Comfy's
"cleanup pass first".
fal portrait test: Topaz (image) "softens freckles, increases skin glare" — seen by me (§2.5). Topaz markets Starlight Precise 2.5
as "designed to improve realism in AI-generated video by reducing plastic or artificial artifacts" — vendor claim.
**Rule from the evidence:** a diffusion upscaler amplifies whatever high-frequency pattern the generator left (mesh, dots, sheen):
**suppress first (pre-blur / de-shine), then enhance.**

### 4.3 Face restoration on video
- **CodeFormer** (earlier contact sheet, fidelity 0.7, 60% blend, frame by frame; seen): close face — "Small texture defects are
  reduced, but watch the mouth and eyes for temporal flicker"; parkour — "restoration cannot recover identity that was never
  stable"; two moving faces — "edge seams, false detail and inconsistent sharpening". Verdict on screen: "Useful polish, not a
  rescue tool." **SHOWN once; why it hurts: per-frame, no temporal model, it paints a generic face.**
- **ComfyUI-H3-FaceRefine** (Carasibana, created 2026-08-12, pushed 2026-09-13, 660 stars; Reddit 1vn4uho score 457): track the
  face per frame, crop so it fills the canvas, regenerate with H3 at LOW denoise, composite back (modelled on Impact Pack
  FaceDetailer). **What I saw (README stills):** a smeared, melted distant face becomes a coherent face with eyes, nose, mouth —
  but the refined face has an oily specular sheen on cheeks/chest (the de-shine problem returns), on an illustrated scene. Watch
  "the box has to sit still… or the refined face boils". **SHOWN once (author).** This is the right kind of face fix (same
  generator, temporal, low denoise), not a GAN restorer.
- Seki: the "facial realism" LoRA — a beauty filter (§3.2).

### 4.4 Frame interpolation
No shown before/after found for AI people. Practitioner text: interpolation "has to invent detail for fingers and mouths…
hands go rubbery and lips go soft" (soundverse blog); RIFE fails on very fast motion (Practical-RIFE issue #34). The VIDEO LAB
chain ends at 60 fps (Proteus) — no comment on artefacts. **CLAIM ONLY. Default: deliver 24p for cinema/brand, interpolate
never on faces unless tested.**

### 4.5 Grain, texture, film emulation, the "AI colour" — what was shown
**D7 Frenchie Color Grading (colourist, real Toyota commercial; seen + transcript):** AI car shot cut between ARRI raw shots.
Chain, in order, as she showed it in DaVinci Resolve 20 (timeline DaVinci Wide Gamut):
1. CST in: Rec.709 → DaVinci Wide Gamut (AI clips are Rec.709 display-referred). CST out: DWG → Rec.709 gamma 2.4.
2. Look LUT: her "Moon Dust" LUT and an ARRI look ("311B" as heard).
3. Group: overall vignette + slight radial blur on all AI shots "to have something a bit more organic".
4. Clip: exposure down with the global wheel (match the neighbouring night/phone shot); temperature via gain wheel in linear
   gamma towards warm; ColorSlice yellow hue −0.26 (greens went yellow).
5. **Diachromie** (look plugin): preset "digital muted", contrast curve, **black offset up** ("next to an ARRI shot, the blacks
   shouldn't be too deep"), mid push, shoulder/toe roll-off, a little flare, split-tone highlights to cyan, shadows a bit blue
   then magenta-compensated, 3D vertex hue/saturation density on reds/yellows/greens.
6. **Diaphanie 1.1.5 [beta-251027]** (texture plugin), resolution "HD 2K" to match ARRI. Spatial equalizer read from the 14:40
   frame: `frequency threshold 5.267 · (fine) zone #1 gain −0.202 · zone #2 0.131 · zone #3 0.104 · zone #4 0.000 · zone #5
   0.000` — i.e. **finest frequencies softened, next two lifted**; no halation (none on the ARRI grade); "I should have put a
   bit of diffusion"; grain preset "35 mm", unmodified.
**What I saw:** before (12:40): bright, crisp, saturated green-yellow hills, clean digital edges; after (16:55): darker, cooler,
lower contrast, softer micro-edges, grain — reads like the ARRI plates. Her words: "by modifying the texture, we are able to
sell our image next to the ARRI shot." **SHOWN once by a working colourist; subject is a car, not a face** — the principle
(soften the finest band, lift mid bands, raise blacks, grain at delivery resolution) transfers; skin-specific proof is missing.
Order evidence: grain after upscale (otherwise "stretched into mush"), upscale before grade (invideo.io FAQ — vendor, claim);
Comfy: cleanup → upscale; Frenchie: texture/grain last, at delivery resolution. Halation position: no source tested it.
**Strength: order = consistent across sources but not shown as A/B; texture pass = SHOWN once.**
- Dehancer (halation, bloom, gate weave), FilmConvert, "Spektrafilm / grain bridge" (r/captureone) — named, not inspected.
- Bit depth: Curious Refuge (10:09) — AI video colour depth is "pretty slim", which "makes color grading kind of challenging" →
  heavy grades band; make large light/colour changes at the still/regeneration stage instead (relighting, §6).

### 4.6 The UGC opposite — phone processing
No shown before/after found for added compression, rolling shutter or auto-exposure pumping in post. What exists: write them
into the generation prompt (our own liked trial; r/Seedance_AI prompt "filmed on a phone held at arm's length"; Jennings
"handheld UGC iPhone shot"); audio logic (a visible mic or phone close to mouth because generated audio is clean — Jennings
18:45); invideo's phone recipe "heavier grain at 30–40% in Soft Light, skipping halation, subtle motion blur and chromatic
aberration" — vendor CLAIM ONLY. **Gap: nobody showed a post-only phone-camera emulation that helped.**

---

## 5. Hair and beards
- **Why they mat or crunch:** wrong sampler on H3 Image gives "wiry hair… poor quality plastic wigs you buy for Halloween"
  (pixlstash) → SamplerLCM fixes "most of the crunch" (§2.6); hair is "not measured" there.
- **Why they shimmer:** diffusion upscalers re-invent strand detail per window: RelayVSR keyframe pulse (D5, 1xph4o1), SeedVR2
  smear/halo around moving edges (D4, 1xha6jy), lashes bundled "like plastic pieces" (D4); "mushy hair" (1xha6jy). Wan 2.2 upscale
  "generated different skin moles" (1xha6jy).
- **Beard:** VIDEO LAB pre-blur → Starlight Precise 2.6 gave clean, natural stubble (seen at 1:36, one source); Starlight
  Precise 2.6 on Seedance 480p rendered upper-lip stubble crisply (D6, seen). The CEO's complaint "sakallar çok şey değil" matches
  the matted/painted beard of low-step, low-res generations; the shown remedies are (a) a face big in frame (Prompt Mastery,
  FaceRefine), (b) full steps single pass, (c) pre-blur then a temporal upscaler with long windows.
- AI Samson (transcript 14:53): hair that "moves too fast away from her head" is a tell.
- **Gap:** no published A/B isolates beard shimmer in video; no temporal hair-specific tool was found (only research papers).

---

## 6. Light and colour as a realism lever
- **Light that matters for skin:** flash/overhead hard light produces the sheen the video then exaggerates (D1; Prompt Mastery
  intro "Overhead light, harsh light, instant oil slick"). Prompt Mastery's rule "large soft light from the front, face evenly lit;
  don't use a side key light; don't let colored background lights fall on the skin" (H3-specific, on screen). **Contradiction:**
  vendor blogs (invideo) say directional/side light reveals pores and flat front light reads plastic. Both are claims for
  different goals: the H3 rule is about avoiding sheen/half-face shadow artefacts in a local model; the cinematic rule is about
  modelling. The studio's own liked trial used **two practical sources of different colour temperature** — mixed, motivated light.
- **Relighting generated or real footage (D-relight, Curious Refuge, seen + transcript):** relight the start frame with an image
  model (GPT Image 2.5 Sunburst, "Use image 2 as a lighting and style reference", 4K) then Seedance 2.5 video-to-video with the
  relit frame as reference ("change the lighting and style in video one and use image one as the lighting and style reference").
  Shown: day office → night; greybox runner → flashlight/daylight/sunset; skin and hair detail survive (I saw skin texture in the
  540 s frame). Faults he names: "slight variation in the exposure… noticeable diagonal banding", Seedance 2.5 outputs 1080p only,
  "slight deviations between these shots". **SHOWN once.** Luma Ray3 Modify (earlier reader) is the equivalent; Beeble (Nuke) and
  Magnific Relight named, not inspected.
- **The "AI colour" look and its removal:** Frenchie (§4.5): Rec.709-clean, too-deep blacks, saturated greens/yellows, crisp
  finest band. Remedy shown: raised black offset, muted look preset, hue-specific density, fine-band softening, 35 mm grain.
  The fal Realism People pairs (D2) show the LoRA moving away from saturated, high-contrast "commercial AI" colour toward muted
  documentary — the same direction.

---

## 7. The tells viewers still catch (late 2026) and the counter where one is shown

| Tell | Source | Counter (evidence) |
|---|---|---|
| Waxy/porcelain skin; no moles, scars | AI Samson 9:11; veed/HuffPost lists | §2.2 de-shine + §2.3 words + §3.1 full steps single pass (shown) |
| Wet sheen moving across the face | D1 | de-shine still, Realism People 0.5–0.75, "matte" prompt (shown, measured) |
| Eyes: no blink or too many; looking through each other in dialogue | AI Samson 3:53–4:37 | write blinks/eyeline beat by beat (our liked trial; claim elsewhere) |
| Teeth fused into one block / changing | AI Samson 6:10; WSJ/HuffPost | none shown — keep mouths at moderate opening in close-ups (gap) |
| Earrings, glasses, jewellery changing shape | techcabal / veed | none shown; Jennings adds asymmetric accessories for life (claim) |
| Ears/eyebrows changing between frames | veed | FaceRefine on small faces (shown once) |
| Distant/background faces melted, crowds moving in unison | AI Samson 1:35–2:44; FaceRefine README | FaceRefine crop-regenerate-composite (shown); avoid wide crowds with H3 |
| Hands on objects, object state after interaction (bite, pour, write) | AI Samson 0:27–1:13 | not this study's scope (motion) |
| Cyclical/looping motion, "float" | AI Samson 1:35 | not shown; one-take full-steps generation (our own) |
| Too-perfect symmetry, creamy bokeh, no text where text should be | AI Samson 3:07, 10:39–12:34; r/generativeAI | 28–35 mm f/5.6–8, off-centre framing; real signage in the still (claims) |
| Shadows appearing/disappearing, light not matching | AI Samson 12:58–14:07 | relight the still, then v2v (shown once) |
| Hair moving too fast, wig-like | AI Samson 14:53; pixlstash | LCM sampler (images), temporal upscaling with long windows (shown) |
| Clean studio audio from a phone | Ads with Cami 0:46; Jennings 18:45 | room echo / visible mic (claim) |
Detectors: no 2026 accuracy study found. All sources say tells come in clusters.

---

## 8. Method sheet

Strength key: **S2+** = shown before/after by more than one independent source · **S1** = shown once · **C** = claim only.
Cost/where: API · L24 = local ComfyUI on a 24–32 GB card · BIG = 48–80 GB+ or rented.

| # | Stage | Fixes | Exact tool and settings | Evidence (URL, time, what I saw) | Str. | Cost / where | Can damage |
|---|---|---|---|---|---|---|---|
| M1 | Start frame | Moving wet sheen | De-shine filter: face-mesh skin mask (minus eyes, brows, lips, nostrils), subtract colourless glints + broad sheen, pull colour to surrounding skin, **strength 0.9 (full)** | ZadT8iNcP1Q 2:44–3:30; forehead −29%, clip 0.169→0.123; seen BEFORE/AFTER 3:05 | S1 (measured) + mechanism echoed by kvf2lRSGixg 11:25 | free, CPU | Nothing measured; over-strength untested |
| M2 | Start frame | CG look from wording | Drop "photorealistic"; name the medium ("an image of", "UGC iPhone footage", "a movie still") | Reddit 1xndpzm image (seen); pixlstash rev 2 | S2+ | free | — |
| M3 | Start + generation prompt | Sheen, blank face | Use "dry matte skin, visible pores, peach-fuzz, faint freckles, slight unevenness"; ban flawless, dewy, glow, shimmer, highlighter, wet skin, "clean smooth skin"; H3: no negations | wtHrJ4qb_Wc 11:30 (list read); ZadT8iNcP1Q 5:53 | S1 (Seki tested only with LoRA) + C | free | Too many blemishes → "yucky" skin |
| M4 | Start frame | Which model | Nano Banana 2.1 / GPT Image 2.5 (Flare, Sunburst) / Nano Banana 2 top; FLUX 3 ranked lower for faces in that test | getimg 25-model test (8 images seen) | S1 | API | Strong specular highlights in all → needs M1 |
| M5 | Start frame | Real sensor noise & pores | Real phone still as base (as shown: a frame from someone else's TikTok; or owned/licensed); one-shot person edit in Nano Banana Pro | kvf2lRSGixg 8:28–20:36; 6zeremfeank 5:10 | C (results shown, no pair) | API | Legal/likeness if not owned; stacked edits add AI artefacts |
| M6 | Start frame (H3 Image) | Crunchy skin, wiry hair | SamplerLCM s_noise 1.10→0.90, simple, 6 steps, CFG 1; EmptyImage 32×32 step 1 only | pixlstash rev 2 (tables read) | S1 (measured) | L24 | Euler keeps crisper pores; blank on all steps collapses variety |
| M7 | Start frame (stills) | Plastic still | SeedVR (image) for pores; Topaz image softened freckles and added glare on faces in the fal test | fal blog; my crops | S1 | API/L24 | SeedVR gritty; Recraft edge serration |
| M8 | Generation | Oily skin from distillation | 8 steps for finals (4-step turbo measured oily skin in the source); one speed LoRA; single pass, no latent second pass; 1.2–1.4 MP | wtHrJ4qb_Wc 2:22–4:40, note 4:50 | S1 + our own trial | L24 | Tier 1 (EMA-600) "model becomes dumb", soft backgrounds |
| M9 | Generation | Commercial-AI look, sheen | fal Realism People LoRA, trigger `r34l1sm` first, 0.5 normal light / 0.75 flash (Seki) or 1.0 (fal) | HF card + D2 pairs seen; Seki 3:53–4:42; a7yomfeSEH8 3:04 seen | S2+ (effect mixed) | L24 / fal API | −8–12% fine detail, softer, camera pushes in, darker/redder |
| M10 | Generation | Beauty look on purpose | Facial-Realism-CloseUp LoRA (trigger `Facial Realism`), measured smoothing; kept as a method, used per job as the holding decides (CEO, 2026-12-03) | Seki 5:06–5:30, chart seen | S1 (measured, blind) | — | −15–32% detail, beauty filter |
| M11 | Generation | Face big enough to render | Head-to-chest or closer for skin shots; keep camera still, only the person moves | wtHrJ4qb_Wc list; FaceRefine README | S1 + C | free | Limits shot design |
| M12 | Generation / repair | Melted small faces | ComfyUI-H3-FaceRefine: track, crop to fill, H3 regenerate LOW denoise, composite (per shot, PySceneDetect cuts) | GitHub README stills seen; Reddit 1vn4uho (457) | S1 | L24 | Box jitter → "face boils"; returns sheen |
| M13 | Finish | Generator mesh / dots amplified by upscaler | Light pre-blur (tested values, not one number) before diffusion upscaler | qWHQKZHOy_A (seen); M1PT3KICSfg 2:57 (C); Comfy "cleanup first" | S1 + 2 C | free | Too much blur loses real detail |
| M14 | Finish | Low-res, missing pores | SeedVR2 **7B** (not 3B), long windows (21+ frames; 77–121 on 80 GB), `color_correction lab`, reduce denoise on close-ups, ×2 to 1080p | D4 card + insets seen; D5 chart seen (4.4×); 1x6jx3m; 1xha6jy | S2+ | L24 slow (≈34 min/16 s 768p→2K on 24 GB); BIG for long windows | Over-sharpen, black pore dots, edge halo in motion, smear |
| M15 | Finish | Faithful upscale without invention | ReCaVSR with **Wavelet** colour fix (closest to ground truth); RTX VSR for 1080p→4K last mile | D5 (seen); 1x6jx3m | S2+ | L16+, seconds | Softer; RTX adds no detail |
| M16 | Finish | Filmic refine | LTX-2.5 Refine Details strength 1.0, 8 sigmas | D4 card + insets | S1 | BIG (39.7 GB, 100 min/15 s) | "Refined" grade, regenerates (consistency) |
| M17 | Finish | Paid upscale of AI drafts | Topaz Starlight Precise 2.6 (4K, BOOST) after pre-blur; Fast 3 for speed | D6 crops seen; qWHQKZHOy_A | S2+ (two creators) | API/desktop, credits | Amplifies source mesh; Topaz image model softens freckles |
| M18 | Finish | Small faces after the fact | CodeFormer/GAN per-frame (fidelity 0.7, 60 % blend seen) — "useful polish, not a rescue tool"; temporal alternative M12 | yrmNQR1NAZU sheet seen | S1 | — | flicker, seams, identity drift |
| M19 | Finish | Digital "AI colour", too-crisp texture | DWG CST; look LUT; raise black offset; muted look; texture EQ: finest zone ≈ −0.2, zones 2–3 ≈ +0.1; 35 mm grain at delivery res; vignette + slight radial blur | 2MfHGhqzMN4 12:28–16:54 (seen; panel read) | S1 (colourist, real ad, car not face) | Resolve + Diachromie/Diaphanie (paid plugins) | Over-soft; banding on 8-bit AI clips |
| M20 | Finish order | Grain mush, grade reinterpreted | cleanup → upscale → grade → texture/grain last at delivery res | Comfy blog; invideo FAQ; Frenchie | C (consistent, not A/B) | — | — |
| M21 | Light | Wrong light on generated shot | Relight the still with an image model + reference, then v2v (Seedance 2.5) with the relit frame | 19ngvIWpK_U 2:42–9:24 (seen) | S1 | API | Exposure drift, diagonal banding, 1080p cap |
| M22 | Finish | Interpolation | Frame interpolation on faces (blogs report rubbery lips/hands); native 24p delivery as the alternative | blogs only | C | — | rubbery lips/hands |
| M23 | QC | AI-blindness | Compare with real reference footage; mirror; re-look after a break; blind ranking (Seki) | 1vzfwl9; ZadT8iNcP1Q 7:03 | C / S1 (blind ranking used) | free | — |

---

## 9. Default finishing chains — only as far as the evidence goes

### (a) Phone-style UGC
1. Still: real phone reference for framing/light (M5; source chosen per job by the holding) **or** Nano Banana 2.1 / GPT Image 2.5 with medium words
   ("UGC iPhone footage", no "photorealistic") (M2, M4). No blown highlights on skin.
2. De-shine the still at 0.9 (M1).
3. Generation: phone faults + ban list written at length (our liked trial); one continuous take at full steps (M8); face
   head-to-chest; for H3: Ref 8-step + Realism People 0.5–0.75, `r34l1sm` first, matte words, no negations (M3, M9).
4. Upscale: usually **none** for 9:16 1080p delivery; if needed ×2 with ReCaVSR-Wavelet or RTX VSR (M15) — SeedVR2 adds a
   polish that phone footage does not have (inference from M14, not shown).
5. Grain/phone processing: **GAP** — no shown method; keep it in the generation prompt.
6. Audio logic: room echo / visible mic (claim).

### (b) Cinematic brand film
1. Still: GPT Image 2.5 / Nano Banana 2.1; lens 28–35 mm, real light sources of mixed temperature; de-shine (M1); relight the
   still if the light is wrong (M21).
2. Generation: full steps, single pass, faces large (M8, M11); Realism People for documentary film language if H3 (M9); FaceRefine
   for any secondary face that melts (M12).
3. Pre-blur (M13) → SeedVR2 7B ×2 to 1080p with long windows, lab colour fix, reduced denoise on close-ups (M14) **or** Starlight
   Precise 2.6 (M17) → RTX VSR / ReCaVSR to 4K (M15). LTX-2.5 Refine if budget allows a filmic regenerate (M16).
4. Grade in DWG, raise blacks, muted look, texture EQ (fine band down, mid up), 35 mm grain last at delivery resolution (M19, M20).
   Halation: **GAP** (untested position). 24p, no interpolation (M22).

### (c) Product with person
1. Product from real photographs, separated from the person (our liked trial, point 7); person still as in (b).
2. Generation as in (b); keep the face big when the product is near it.
3. Upscale: SeedVR2 keeps reflections and lettering best but halos hard edges in motion (D4: the "A" on the car) — **check every
   product edge in motion**; for packaging text ReCaVSR/RTX (faithful) is safer. Topaz/LTX regenerate and may alter label text
   (inference; fal blog: "Recraft… slightly better" at small text in stills, no model perfect).
4. Grade: Frenchie's chain was shown on a product (car) beside real plates — the strongest evidence in this study for product
   shots (M19).
**Gap:** no shown test of skin + product label together through an upscaler.

---

## 10. Contradictions found (named, not resolved silently)
1. Second pass / latent upscale: Prompt Mastery (single pass, shown results) vs AI Brief HJteqahyEKM (second pass part of the
   "secret workflow"). 535gfx and Loop Forge find the H3 latent upscaler the weakest → evidence favours single pass.
2. Realism People LoRA: fal says "Skin keeps its texture"; Seki (−8–12% detail) and Agentic Film Lab ("softer") say it softens.
   Both can be true: less sheen and more film language, fewer crisp pores.
3. Front-even light (Prompt Mastery, H3) vs side light reveals pores (vendor blogs). Different goals; no A/B found.
4. SeedVR2 "horrible" (1xha6jy first pass, 3B int8 default) vs "way better, not in the same league" (1x6jx3m). Model size and
   window length explain most of it (7B fp16 + longer windows fixed the poster's complaints except motion smear).
5. "Draft at 480p then upscale" (JSFILMZ, kaye.creatives) vs "upscaling kills skin; first pass must already have it" (Prompt
   Mastery). JSFILMZ's Precise 2.6 result looked good on a medium shot; Prompt Mastery is about H3's own latent pass. Unresolved for
   close-up skin.

## 11. What I could not do
- JSFILMZ (T5O_rdLQGRg) subtitles refused with HTTP 429 three times; watched picture only. The 'en' translated track 429'd for
  several videos; the `en-orig` track worked when requested alone and slowly.
- The local transcription queue (Speaches) was locked by other processes; my watch.sh run for wtHrJ4qb_Wc finished only after the
  report was drafted (transcript in `$J/watch/r2/transcripts/`); I had used YouTube's own subtitles instead.
- reddit.com refuses WebFetch; opencli reddit read worked. Reddit galleries/videos (1wbt2ey contrast trick, 1x47z40 Krea fix,
  1vzfwl9 T2V clip) were not inspected.
- pixlstash PDF images, fal blog input image (URL truncated), getimg aging set — not inspected.
- fal LoRA pairs 37/60 matched frames missed (my timing); pairs 12 and 14 inspected.
- No source tested halation position, phone-camera emulation in post, interpolation on faces, or beard shimmer specifically.
- No Wan 3.0 / Wan 3.0 Prime skin LoRA found.
- Google search answered through Startpage stand-in (STANDIN); DuckDuckGo worked; WebSearch worked.
