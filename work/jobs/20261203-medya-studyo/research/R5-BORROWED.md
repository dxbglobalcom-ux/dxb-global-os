# R5 — Borrowed performance: carrying a real filmed human performance into a new person, wardrobe and place (state on 2026-12-03)

Hand: R5. Written 2026-12-03. Builds on `research/r3/B-drive.md`, `R3-MOTION.md` §2 and `watch/h3-luma/METHOD.md` §B5
(read first; not repeated here except where a finding changes). Evidence folder: `research/r5/` — videos in
`r5/vids/` (`alis/`, `viggle/`, `vanim/`, `akatz/`, `yt/`), my frame sheets in `r5/fr/` (same sub-folders).

**What "watched" means here.** WATCHED = I cut frames with ffmpeg and read the sheets as images: a frame per second
for overviews, and 4–8 frames per second (every 3rd–6th frame of 24 fps) across faces and hand-object contact, with the
driving clip cropped beside the result where the source shows both. "transcript read" = I read YouTube auto-subtitles.
READ = page/README only. CLAIM ONLY = no result shown to me. Every timestamp below is in the named file.

---

## 0. The answer in brief

1. **"Kling 4.0 Motion Control" does not exist as a product.** Kling's own Kling 4.0 user guide (kling.ai/quickstart/
   kling-4-model-user-guide, dated "Nov 4, 2026") lists Motion Control only as "Kling VIDEO 3.0 Motion Control". Kling
   4.0's route for a real driving clip is **Omni Reference / video edit** ("Replace Characters and Scenes", "Replace
   Multiple Characters", "Edit @Video1"). Motion Control 3.0 is still the single-person, driver-locked tool.
2. **The talking close-up that holds lips, eyeline and small mouth shapes best, as I saw it frame by frame, is the
   MiniMax H3 family run locally: Viggle Remake `swap` (shown on a photoreal person-to-person vlog close-up) and the
   H3 Character Swap LoRAs (Alissonerdx v1.0/1.1, akatz v1.5).** Viggle's aviatrix example (its own repo) matches the
   driver's mouth openings, smiles with teeth, head turns and downward gaze at 8 fps across 7–10 s.
3. **Knitted brows and extreme mouth shapes are still lost by every tool I could check.** H3 swap v1.0: tongue-out
   became an open smile, a duck-pout became a closed smile (Alissonerdx example 2, 3.5–4.0 s). akatz v1.5: the source's
   knitted frown never appears in the result. Act-Two over-opens the mouth; Kling 3.0 MC under-opens it (Futurelore
   3:35.5–3:36.3). This confirms the first wave's Luma "raised eyebrow" loss as a general limit, not a Luma one.
4. **Product in hand:** H3 swap keeps a phone held, turned and shown to camera (Alissonerdx ex. 2, 1–9 s) and a glass
   with straw raised to the mouth (ex. 3, 2–13 s); **Viggle-Animate keeps a light-up toy that Wan 2.2 Animate turns into
   a glowing cube** (Viggle-Animate `compare-prop`, 1.0–4.5 s). Kling MC keeps grip (first wave, Sahand 2:51).
5. **Two people in one frame now works in four tools as shown:** SCAIL-2 (wide, contact — first wave), Viggle Remake
   (two dancers swapped at once, hand-hold, dip, crossing — `swap-card-royals`), akatz H3 v1.5 (one of two people in
   over-the-shoulder dialogue shots replaced, partner kept), and **H3 / LTX-2.5 driven by a real two-person film
   dialogue (Fuzz Puppy 3:09–3:26) — the first two-person medium shot with facial acting from a real two-person driver
   that anyone in either wave has found.** It is not exact: the result over-animates (a hand leaves the cheek that the
   driver keeps there).
6. **Locally, on our 16 GB RTX 5060 Ti:** H3 ref2va (our fp8 file is already on disk) + Character Swap LoRAs; Viggle
   Remake int8 / GGUF (maker's measured table: 16 GB → 832×480 int8; 1280×736 Q4_K_M 124 frames only); an independent
   tester rendered a 9 s Viggle Remake swap in ~300 s **on a 5060 Ti 16 GB** (AI Ninja 0:41). SCAIL-2 (GGUF Q2…Q8, int8,
   nvfp4 11 GB), Wan-Animate-2 (int8 16.65 GB, GGUFs) have quantised builds. Nothing hosted is needed for the core route.
7. **Seedance 2.5 as "keep everything, change only X":** keeps the performance when the *face stays the same* (Rourke's
   method changes only camera/look). For **changing the person**, users report the original face stays and only hair and
   clothes change (r/Seedance_AI, two threads, CLAIM by users, no result seen). Not shown working for a face swap.
8. **Rights:** Kling's ToS (2026-04-21) §4.6 forbids commercial use of Output "without our written permission" and §4.7
   gives Kling a licence to the Input you upload; Runway's ToS (2026-10-23) allows commercial use of Outputs but uses
   Inputs to train. iStock (July 2026) forbids uploading licensed content to a third-party AI tool that acquires rights in
   it. Local open weights avoid the upload problem; their own licences (BFS, MiniMax H3 Community) bind instead.

---

## 1. Candidates one by one

### a) Kling — Motion Control 3.0 and Kling 4.0 Omni reference / video edit

**What exists (READ, dated).** Kling 4.0 user guide (dated Nov 4, 2026): Omni Reference "Up to 5 videos; 3–30 seconds
per video; ≤ 30 seconds total; ≤ 300 MB per video; aspect ratio: 2:5–5:2"; "Up to 15 reference assets …", "Up to 7
elements, including up to 3 video elements"; video elements "3–8 seconds long"; output 720p / 1080p / 4K, 3–30 s;
prompt must say "Edit @Video1" for editing ("Reference @Video1" may be read as reference-based generation); reference
types "Multi-Character, Action, Camera Movement, Composition, and Storyboard"; sections "Replace Characters and Scenes"
and "Replace Multiple Characters"; "Lip Sync is more accurate". No Motion Control 4.0. Kling 4.0 announced 2026-09-30
(Kling blog). Motion Control 3.0 released 2026-03-04 (Vercel AI Gateway listing).

**Carries / loses — as seen.**
- Motion Control 3.0, face (WATCHED, Futurelore "I Turned Myself Into an AI Creature | Runway Act 2 vs Kling 3.0",
  youtube.com/watch?v=K6W9BlI26jM, 2 months old; three-way crops original / Kling 3.0 / Act-Two at 6 fps,
  `fr/yt/futurelore-3way-6fps.jpg`, 3:31–3:43): head turns and eyes-up are carried (3:34.3–3:36.8); **the mouth is
  under-opened** — at 3:35.5–3:36.3 the driver's "oh" is wide, Kling's creature mouth is a small slit. Lips matched in
  the first wave's Atomic Gains test (8:00–8:06) on a talking profile; so: lip *timing* yes, lip *amplitude* reduced on a
  non-human face. The creator's verdict (transcript 3:22–3:42): Act-Two's facial expressions preferred, Kling preferred
  overall. Setting on screen in Runway's Kling 3.0 panel (2:56): "Facial expressiveness" slider, "Gestures — Use motion
  and gestures from driving performance" toggle.
- Body, hands-on-object, camera: SHOWN in the first wave (Sahand 2:51 tube→can grip; Atomic Gains 9:35 mug) — not
  re-watched.
- Kling 4.0 Omni with two people replaced: first wave D9 (MeenakshiYACS) — the pan hand-over happens but object
  continuity breaks; driver not shown. **No new demonstration of Kling 4.0 Omni "Edit @Video1" face replacement on a
  talking close-up was watched by me** — the two candidate videos (AI Video School 0rNpuQoGSHY, Curious Refuge
  sh4bkvZQ1WE) were found but not downloaded before YouTube's bot wall closed (see §6).

**Inputs.** MC 3.0: 3–30 s, one continuous shot, one person (largest), head and body visible (first wave, Kling guide
2026-03-05). 4.0 Omni: as above.

**Identity / wardrobe control.** MC: one character image (edit the driver's first frame with an image model, "keep
everything else exactly the same" — first wave). 4.0: @Image refs per role, character "elements".

**Price (dated).** MC 3.0 Pro 12 credits/s, Std 9 (Kling guide 2026-03-05, first wave). Kling 4.0 video edit via fal:
$0.141/s 1080p, $0.094/s 720p, billed on input + output with a floor of twice the output (fal developer guide
fal.ai/learn/tools/kling-api, "as of October 2026", search summary, not the live price page). Runs: kling.ai, fal,
Higgsfield, Runway (Kling 3.0 Motion inside Runway, Futurelore 2:31), WizstarAI and others. **Not local.**

**Failure modes seen.** Mouth amplitude reduced; one person per MC run; label smear and identity drift toward the
driver at wide/fast framing (first wave).

### b) Runway Act-Two (no successor found)

**Status.** No Runway performance-capture model newer than Act-Two (2025-07-15) was found (WebSearch 2026-12-03;
Aleph 2 is an editor). API price **5 credits per second, credits $0.01 → $0.05 / s** (Runway API docs
docs.dev.runwayml.com/guides/pricing, via search summary).

**Carries / loses — as seen** (Futurelore, `fr/yt/futurelore-3way-6fps.jpg`): head turn and gaze carried; **mouth
over-opened** — at 3:35.5–3:36.3 the creature's mouth gapes wider than the driver's; the creator: "it also introduced
some hallucinations, especially around the mouth" (transcript 3:22). One character per run; still's head angle must
match the driver's (first wave, Brent Le Blanc). Face-only and gesture mode as in the first wave.

**Inputs.** Driver ≤ 30 s ("First 30 seconds of your video will be used"); character image or video. Hosted only.

### c) Wan Animate — Wan 2.2 Animate (move / mix) and Wan-Animate-2

**What exists (READ).** Wan 2.2 Animate: Mix (replace — reference replaces the person, scene kept) and Move (animate
the reference image) — Comfy docs. **Wan-Animate-2** (repo pushed 2026-08-08, Apache-2.0; Comfy blog 2026-08-08):
driving video consumed directly, no pose extractor; text-driven viewpoint; a Lite real-time variant; ComfyUI nodes
`WanAnimate2ToVideo` and `WanAnimate2Cache`. **No replace/mix mode is described for v2** in the Comfy post or the
README (READ) — v2 is animation-only. Comfy-Org/Wan-Animate-2 files: bf16 32.79 GB, int8_convrot 16.65 GB, distill
int8 16.65 GB, lightx2v LoRA; community GGUFs (realrebelai/Wan-Animate-2_GGUFs, Teriks quants).

**As seen.**
- **Product in hand — Wan 2.2 Animate FAILS** (WATCHED, Viggle-Animate model page `examples/media/compare-prop.mp4`,
  columns "driving video / ours 4 steps / Wan2.2-Animate 20 steps", `fr/vanim/compare-prop-2fps.jpg`): a woman picks up
  a light-up Spider-Man toy and sets it on the floor; at 1.0–4.5 s Wan 2.2 Animate turns the toy into a glowing white
  cube and blurs the hands; Viggle-Animate keeps the toy, its red body and glowing eyes, in the hands, then on the floor.
- **Fast dance — Wan 2.2 Animate smears** (same page, `compare-cosplay`, 3.0–4.5 s: body and costume dissolve during a
  jump; Viggle-Animate holds).
- **Wan-Animate-2, talking face** (WATCHED, Fuzz Puppy "AI Face Motion Control — MiniMax H3 vs LTX-2.5",
  youtube.com/watch?v=6yUOv7WrEbM, 3 months old; `fr/yt/panda-4runs.jpg`, row 7–8, 2:19.5–2:22.25 against the driver
  inset — Jack Nicholson, *A Few Good Men*): the shout peak opens the mouth on time; between peaks the panda mouth
  stays nearly closed. Creator: "It got the mouth movements, but really not a believable performance. I will not be
  using much of One [Wan] Animate 2" (transcript 2:30).
- **Wan-Animate-2, two dancers crossing** (WATCHED, Fuzz Puppy "MiniMax H3 vs Wan Animate 2 vs SCAIL 2",
  youtube.com/watch?v=4fT1G7Fhn3g, 3 months old; `fr/yt/fuzz3way-switch-2fps.jpg`, 5:03.5–5:17.5): SCAIL-2 and H3 end
  with the two women swapped as in the driver (5:07); Wan-Animate-2 does not follow the swap cleanly and at 5:15.5 the
  two figures merge. Creator: "One Animate 2 was just really confused. Every now and then it'd just have a third dancer
  appear"; SCAIL-2 "not reliably. Only a few seeds"; H3 "can do the switch but it misses some of the details"
  (transcript ~4:50–5:00).
- Speed on an A40 48 GB (on screen 1:28): "SCAIL 2 (10 steps w/ FusionX LoRA): 19 mins · MiniMax H3 (20 steps w/ First
  Block Cache): 28 mins · Wan-Animate 2 (10 steps w/ Distilled Model): 39 mins", all via Wan2GP with Sage attention.

### d) SCAIL-2 and its ComfyUI nodes

**State (READ, gh/HF 2026-12-03).** zai-org/SCAIL-2 pushed 2026-08-24, 1,343★, repo licence Apache-2.0 (HF card says
MIT); news: model 2026-06-09, Relighting LoRA (replacement mode) 2026-07-15, training code 2026-08-06; end-to-end 512p
and 704p. Comfy-Org/SCAIL-2 (757k downloads): fp16 32.79 GB, fp8_scaled 17.69 GB, int8_convrot 16.65 GB, mxfp8 17.15 GB,
**nvfp4_mxpf8_mix 11.02 GB** (Blackwell — our card), DPO and relight LoRAs 1.23 GB each. GGUF: realrebelai/SCAIL-2_GGUF
Q2_K 6.02 GB … Q4_K_M 10.86 GB … Q8_0 17.67 GB. Node packs: TTPlanetPig/comfyui_scail2_multi_cond (pushed 2026-07-02,
154★); wuwukaka/ComfyUI-WanAnimatePlus (2026-11-20, 428★, "multi-reference … for Wan Animate, Scail-2 and Wan
Animate2"); native ComfyUI since June. README: `latent_faces_mask` / `latent_hands_mask` exist only as training
annotations.

**As seen.** Two-person crossing works on some seeds only (Fuzz Puppy 5:07, above); two-person wide shots with contact
(first wave, project page). Faces "a bit of smearing" for all three at full-body dance (Fuzz Puppy 0:31). **Lips and
close-up facial acting from SCAIL-2: still NOT SHOWN** — the one independent replacement test found (smallzero "ComfyUI
Character Replacement Is Getting REALLY Good", PIXehsclEb0) was blocked by YouTube's bot check twice.

### e) MiniMax H3 routes (open weights, run locally)

H3 itself: `MiniMaxAI/MiniMax-H3` modified 2026-11-24, 5.45 M downloads, "minimax-h3-community-license". **On our disk
already:** `minimax_h3_ref2va_pruned_fp8_scaled.safetensors` 21.0 GB, `qwen3vl_32b_minimax_h3_nvfp4_awq` text encoder
15.7 GB, H3 video VAE 5.2 GB (`/home/dxb/tools/ComfyUI-models/`).

**e1. Alissonerdx "Character Swap" LoRA (BFS) — v1.1 recommended.** (READ docs/character-swap.md; repo modified
2026-11-16.) v1.1: 80 MB SVD extraction, ranks 4–34, "about likeness", strength 1.0. Guide video → `MiniMaxH3AddGuide`
at `frame_idx = 0`; character image → native ref path as `<Picture 1>`; "17n + 5" frames; 8 steps with DMD turbo
LoRA; optional LMS LoRA + latent upscaler second pass at 1280×704; prompt template `body_swap: subject_definitions:
<Subject 1> is the {details} shown in <Picture 1>, … The guide video provides the scene and the performance: its
background, environment, lighting, camera, framing, body pose, hand and arm movement, head rotation, gaze direction, lip
movement and facial expression, frame by frame; …` (full template and the VLM instruction that writes `{details}` are
in `r5/vids/alis/character-swap.md`). "If several people appear, say which guide subject to replace; the most visually
prominent subject may otherwise be selected." Limitations (verbatim): "Results can drift with small faces, occlusion,
fast motion, difficult angles, lighting changes, or long clips." Node pack alisson-anjos/ComfyUI-BFSNodes pushed
2026-11-30 (GPL-3.0).

As seen (WATCHED, maker's own side-by-side "original / references / result" files, v1.0 — the v1.1 page shows only
v1.0 previews):
- `character_swap_v1.0_2.mp4` (NY subway, phone selfie; `fr/alis/cs2-1fps.jpg`, `cs2-face-8fps-2to6.jpg`): phone held,
  turned, raised to the ear, foldable opened and its screen shows the swapped person (7–9 s) — **hand-object contact
  kept**; head turns kept; broad laugh with teeth kept (5.125–5.5 s); **tongue-out became an open smile (3.5–3.625 s);
  duck-pout reduced to a small closed mouth (3.75–4.0 s); a pursed mouth at 5.0 s became a closed smile.** Target is an
  anime-styled person, so skin realism is not judged here.
- `character_swap_v1.0_3.mp4` (`fr/alis/cs3-1fps.jpg`): woman drinks from a glass with a straw through 13 s; the
  creature in a hood holds the same glass, straw to the mouth at 4–12 s — contact kept.
- `character_swap_v1.0_1.mp4` (`fr/alis/cs1-1fps.jpg`): full-body rooftop, sneakers → boots in macro shots, hands up to
  camera — body and camera kept.
- The repo's `comparison-*` files are LMS/upscaler and style-transfer LoRA demos, not swaps (`fr/alis/c638-2fps.jpg`).

**e2. akatz "H3 Character Swap" v1.5** (akatz-ai/MiniMax-H3-Character-Swap-LoRA, HF modified 2026-10-17, 134k
downloads, MiniMax H3 Community License; READ). Recipe on the card (frame `fr/yt/veteran-82.png`): "Replace the
selected person in <Video 1> with the character in <Picture 1>. Keep the reference character's face, hair and
clothing. Follow the source performance's pose, gaze, expression and movement. Preserve the scene and the other
people." — "Ref2VA INT8 base, this character adapter at strength 1.0, and the separate
minimax_h3_fl2v_turbo_8step_v1.0_768p_comfyui_bf16.safetensors at strength 1.0: 8 steps, CFG 1, er_sde, normal."
"Begin with a short continuous shot at 24 fps." Card limitation (verbatim): "Identity, source timing, expressions,
occlusions and cuts can still drift." and "not evidence that the LoRA reproduces audio accurately or that lip sync is
exact."
As seen:
- Maker's `assets/character-swap-lora_v1-vs-v1-5.mp4` (`fr/akatz/v1-vs-v15-1fps.jpg`): **two-person over-the-shoulder
  dialogue shots** — the foreground partner stays the real actor, the replaced speaker keeps the new identity in v1.5;
  **v1 "reverts to the source actor at ~0.6 s" / "~1.8 s"** and after a cut shows the source actor's face. This is
  the main failure mode of the whole family: identity snapping back to the driver.
- Veteran AI "H3 Character Swap 1.5: 2 Workflows for Face Swaps, Expressions & Crowds" (youtube.com/watch?v=LfjGcnkHkjc,
  1 month old; transcript read; frames `fr/yt/veteran-0.2fps.jpg`, `veteran-expr-4fps.jpg`): settings spoken — Ref2VA
  int8, swap v1.5 + Ref2VA acceleration LoRA, "Comfy Kitchen attention … sparse attention to Sol ATN", 9:16, ~0.7 MP,
  5 s, Euler/simple, 8 steps (2:01–3:05). Expression test (4:31–5:10): source and result play as two un-synchronised
  previews in the RunningHub UI, so frame pairing is impossible; over the whole loop the result shows closed eyes,
  side glances, open mouth — **but never the source's knitted frown with fist on cheek (4:59.75–5:01)**. Failures he
  states: frequent cuts → "virtually no change" (6:11–6:52); outfit changes in the source do not carry (4:22). Several
  people: SAM 3.1 mask ("the woman in the long pink dress") feeding a separate latent path (7:00–9:40).

**e3. Viggle Remake (two H3 LoRAs: `swap`, `edit`)** (Viggle/Viggle-Remake, created 2026-10-22, modified 2026-11-07,
428,580 downloads; README, COMFYUI.md, PROMPTING.md READ). Rank-256 LoRAs; inputs = 1–4 "painted frames" (`--ref`,
a source frame repainted in an image editor) optionally pinned to source frame numbers (`--pin`), and a six-section H3
prompt ("Write it as a description of the target video, not as an instruction"; "Say in `retention_analysis` what
changes"); windows of 90–345 frames (17n+5 at 24 fps; "we recommend up to 294"); "About 12 seconds per render"; source
soundtrack carried; "Known failures: a non-humanoid character in one long take; small artifacts in fine detail; shots
drifting in time when a multi-shot clip is rendered without pins." Files: LoRA 2.67 GB (r128 1.34, r64 0.67), int8
merged 20.97 GB, GGUF Q4_K_M 14.33 / Q6_K 17.58 / Q8_0 22.25 GB, node pack `comfyui/ComfyUI-Viggle-Remake` (tested with
ComfyUI 0.42.0), MCP agent that cuts windows, paints keyframes and splices. Maker's VRAM table (measured on B200s capped):
"16 GB | int8. Q4_K_M or Q6_K with `--reserve-vram 6` | [1280×736] Q4_K_M with `--reserve-vram 10`: 124 frames. At 226
frames it aborted even with `--reserve-vram 12`"; "At 832×480 on 16 GB or more, start with int8"; streaming costs "15.9 s
per step against about 14 s" at 832×480. Community single-workflow: vyrekai/Viggle-Remake-Easy-ComfyUI ("12GB VRAM",
1–18 s, optional 1080p upscale). Image painter: Viggle "Image Swap" (Qwen-based LoRA, AI Ninja 4:42).
As seen:
- **`swap-aviatrix.mp4` — the talking close-up (WATCHED, maker's own, `fr/viggle/aviatrix-1fps.jpg`,
  `aviatrix-face-8fps-0to3.jpg`, `aviatrix-face-8fps-7to10.jpg`)**: a real woman's phone-selfie vlog in a forest
  (cap, tinted glasses, headphones) → a photoreal 1930s aviatrix (leather helmet, goggles, sheepskin collar), same
  forest. At 8 fps: lip press at 0.125–0.375 s kept; closed-mouth smiles kept; head tilts and the arm reaching out kept
  (5–13 s); at 7.0–9.875 s every open/closed mouth state and smile-with-teeth matches the driver frame for frame; the
  downward gaze (7.0–7.75) and side gaze (10–13 s) match. Lost: the widest open mouth at 8.875 s is smaller in the result;
  the driver's eyes are hidden by tinted lenses so blinks cannot be compared. **Best talking close-up seen in this
  study.** Maker's example only — no independent photoreal talking close-up found (see §6).
- `swap-card-royals.mp4` (`fr/viggle/cardroyals-1fps.jpg`): **two dancers replaced at once** (Queen and King of Hearts),
  hand-hold at 2 s, close embrace at 4 s, a dip at 8–10 s and crossing at 11 s — contact and identities kept, wide shot.
- Independent: Reddit r/StableDiffusion "Viggle Remake is a beast" (thefi3nd, score 1262; video downloaded through its
  DASH link, `vids/yt/reddit-viggle-beast.mp4`, sheet `fr/yt/beast-1fps.jpg`): *Sherlock Holmes* bare-knuckle scene,
  RDJ recast as an anime girl over 48 s; the other boxer stays real; fist-to-face, hand pressed on his face (10–11 s),
  handkerchief flick (2–4 s) all land. Driver not shown side by side (the film is known). Method he states: the
  included MCP with a custom ComfyUI worker; Codex CLI painted the frames; voice re-done with SAM-Audio + Fish Audio S2
  Pro.
- Independent on **our exact card**: AI Ninja "Best Character Swap for Minimax H3: Viggle AI or Alissonerdx?"
  (youtube.com/watch?v=11uD9yG--Go, 2 weeks old; transcript read, frames `fr/yt/ninja-*.jpg`): "around 300 seconds on my
  5060 Ti 16 GB" for 9 s (0:41); Alissonerdx v1.1 swap shows "lighting mismatches … color discrepancies … edges"; TARA
  workflow needed a flash-attention fallback patch, 400–500 s; verdict "the Viggle Laura worked slightly better" (4:00).
  Painted frames pinned hard can cause "temporal stiffness … unnaturally slows down to freeze into the static key frame"
  (5:20); max "345 frames at 480 pixels", 736 px → 175 frames (8:20). His tests are mascots, not faces.

**e4. H3's own reference-video input / Motion Transfer TARA.** Alissonerdx README (READ): "Native reference conditioning
alone did not reliably reproduce the timing of a source performance in H3, while aligned guide latents (Add Guide) copy
it frame by frame." TARA re-aligns. As seen — **H3 ref-video "animation" route, talking faces (Fuzz Puppy 6yUOv7WrEbM,
WATCHED)**: Wan2GP, "ref to video audio pruned 20 billion parameter model with one reference video and one reference
image"; tips spoken (6:10–7:50): reference video "as small as possible … 480p, 24 FPS … trimmed", reference image "in
the same position as the first frame", "a reference image with the mouth open so you can show the model what the teeth
look like", output length = control length "or else Min Max will make up content", two characters need "very specific"
prompts and "would sometimes confuse the characters"; two-phase (half-res 20 steps + latent upscale + 3 steps) gives
"better performances, but visually … more of a painted look". `fr/yt/panda-4runs.jpg`: H3 1-phase tracks the shout and
the smaller syllables (1:27.5–1:30.25); H3 2-phase re-framed tighter and closed the mouth on a syllable the driver opens
(1:49.25). "Viggle-Animate" (33.1 B H3 ref2va fine-tune, Viggle/Viggle-Animate, modified 2026-11-05) is the animation
sibling (compare clips above).

**Licences of e1–e4** in §5.

### f) Luma Ray 3.2 Modify — what changed since Ray3

READ (lumalabs.ai/api, undated page, 2026-12-03): Ray 3.2 feature list now includes **"Expressive Facial Performance:
Frame-by-frame transfer of expression states for up to 8 faces"**, "Performance Tracking: High-accuracy skeletal pose,
gesture, and posture tracking", "Motion Transfer", and edit controls "video.edit.strength presets and manual signal
conditioning (pose, depth, normals, trajectory, face)"; sources ≤ 30 s; V2V outputs 10, 15 or 20 s; 1080p; V2V 5 s =
180 / 240 / 360 / 720 credits (360p/540p/720p/1080p), HDR ×2, HDR+EXR ×3. **CLAIM ONLY for the face** — Luma's own
tutorial "Luma Ray3.2 Modify and Layers" (jBs1tqBcmWk) and Jon Finger's "Ray 3.2 modify tutorial" (O5ImmUUw5nQ) were
found but YouTube's bot wall blocked both. The only Ray 3.2 result watched (first wave, Tim Nagle) is a creature
transform, no human-to-human face. The raised-eyebrow loss was measured on Ray3 (METHOD.md B2 #6); whether the new
"face" conditioning fixes it is NOT SHOWN.

### g) Seedance 2.5 video reference as "keep everything, change only X"

- Works when the person stays the same (Rourke's method, TOUR.md §B3: "Keep everything in @Video1 the same … his words
  and lip sync … Only the camera changes"; duration = original + 1 s; timing lag on a wave; several attempts).
- **Changing the person — user reports, no result seen (CLAIM):** r/Seedance_AI "Seedance 2.5: how do I get it to swap
  the face …" (1y2libp): "Seedance picks up the hair and the clothes from my character images, but the face stays the
  same as the person in the original video"; reply: "The reference video usually wins on identity" — workaround: swap
  the face on the first frame in an image editor, use it as start image + video as motion reference, put dialogue in
  quotes. r/Seedance_AI 1xtcybw: "Often it only replaces the clothing but leaves the original face … even if you
  explicitly state in the prompt"; "WAN 3.0 … reference-to-video … does a better job of replacing the character as it
  usually includes their face as well, but SeeDance produces a much higher quality video". Runware guide (first wave):
  body should be "structurally close", sources 5–8 s.
- Watched for this: Tricky Prashant "Recreate Any Movie Scene …" (r4DBYSt3c94) — a reseller promo whose shown result was
  made with Wan / "Google Omni" in a third-party app, not Seedance; no usable evidence (sheet `fr/yt/prashant-0.33fps.jpg`).
- Price: fal 2.5 reference-to-video ≈ $0.2205 / $0.4730 / $1.164 per s (480/720/1080), input seconds billed (first wave).

### h) Newer tools practitioners now use for face-and-lip transfer

- **LTX-2.5 (Lightricks, open, 22B distilled) + IC-LoRA Union Control** (the 2.3 adapter reused): WATCHED in Fuzz Puppy
  6yUOv7WrEbM — Marilyn single close-up (0:20–1:00) and the two-person dialogue (3:09–3:21). Settings on screen/spoken
  (3:45–5:45): "LTX 2 raw format" (no pose map, the raw video encoded), "generate video based on control video and its
  audio and text prompt", prompt "the character is speaking … the mouth is moving to the words", 1080p/720p, 16:9, length
  = control length, two phases (distilled), Union Control LoRA multiplier **0.8 in phase 1, 0 in phase 2** (raise to
  1.0–1.1 if the control is too weak, lower to ~0.5 if the driver's own person shows through), 24 fps. Creator: tracks
  "the face, the eyes, the mouth" well; panda "a bit stiff". Lightricks/LTX-2 repo pushed 2026-11-24, LTX-2.5 3.03 M
  downloads. Local-class model; no 16 GB measurement found.
- Viggle Remake (above) — the newest (2026-11-04) and the most discussed (Reddit 1262 score; ≥7 YouTube tutorials in
  2–3 weeks).
- akatz H3 swap v1.5 (above).

---

## 2. The three direct comparisons (from frames only)

### (1) Talking close-up — micro-expression and lips

| Tool | Clip (frames) | Lips | Micro-expression / brows | Eyes |
|---|---|---|---|---|
| Viggle Remake swap (H3) | aviatrix 7.0–9.875 s, 8 fps | every open/close and smile matches; widest opening smaller | smiles, lip press kept; brows not testable (cap) | gaze down/side kept; blinks hidden |
| H3 Character Swap v1.0 | Alissonerdx ex. 2, 2–6 s, 8 fps | laugh kept | **tongue-out, duck-pout lost** | head/gaze kept |
| akatz swap v1.5 | Veteran AI 4:56–5:09 (unsynced) | varied | **knitted frown never appears** | side glances appear |
| H3 ref-video animate / LTX-2.5 | Fuzz panda 1:07–2:22; Marilyn 0:20–1:00 | shout peaks and syllables tracked (H3 1-phase, LTX) | stiff (creator) | — |
| Wan-Animate-2 | Fuzz panda 2:19.5–2:22 | peaks only | "not a believable performance" | — |
| Kling MC 3.0 | Futurelore 3:31–3:43 | timing yes, amplitude under | eyes-up kept | yes |
| Act-Two | Futurelore 3:31–3:43 | amplitude over, mouth artefacts | expressive | yes |

**The frames favour Viggle Remake swap / the H3 swap LoRAs** for keeping the lips on a real person; no tool keeps a
knitted brow or an extreme mouth shape (tongue, pout).

### (2) Person handling a product — hand-object contact

| Tool | Clip | Result |
|---|---|---|
| H3 Character Swap v1.0 | phone selfie + foldable (ex. 2, 1–9 s); glass + straw (ex. 3, 2–13 s) | KEPT (screen content even re-rendered with the new person) |
| Viggle-Animate (H3) | toy pick-up (`compare-prop` 0.5–4.5 s) | KEPT |
| Wan 2.2 Animate | same toy | **LOST — toy becomes a glowing cube** |
| Kling MC 2.6/3.0 | Sahand tube→can, Atomic mug (first wave) | grip KEPT, label smeared |
| SCAIL-2 | pizza boxes/bag (first wave, project page) | KEPT (MoCha dropped them) |

**The frames favour the H3 swap route and SCAIL-2; Wan 2.2 Animate is shown failing.** Labels still need a clean
plate or a composite (first wave).

### (3) Two people in one frame

| Tool | Clip | Result |
|---|---|---|
| H3 ref-video (2-phase) and LTX-2.5 | Fuzz Puppy 3:09.75–3:25.25, *Gentlemen Prefer Blondes* two-shot → two photoreal women on a sofa | WORKS at medium framing: both faces separate, Russell's head turn to Monroe at 3:19.5 carried, mouths open on her lines; **over-animation** — LTX's blonde drops the hand from her cheek and gestures (3:12.75–3:14) while the driver keeps it there; H3 keeps it 3:21–3:23.75 then also drops it |
| Viggle Remake swap | `swap-card-royals` 0–11 s | WORKS, both replaced, contact kept (wide) |
| akatz H3 v1.5 | OTS dialogue, one of two replaced | WORKS in v1.5, v1 snaps back to the source actor |
| SCAIL-2 | lindy hop, lift (first wave); crossing (Fuzz 5:07) | WORKS wide; crossing only on some seeds |
| Wan-Animate-2 | crossing (Fuzz 5:15.5) | FAILS — figures merge / third dancer |
| Kling 4.0 Omni | D9 (first wave) | event happens, object continuity breaks; driver not shown |
| Kling MC 3.0, Act-Two | — | one person per run (by design) |

---

## 3. Filming the driving clip — the practitioners' recipe (each line with who says/shows it)

1. **One continuous shot, no cuts**; split at cuts before swapping — akatz card ("Begin with a short continuous shot at
   24 fps"); Veteran AI 6:11 (frequent cuts → no change); Viggle README (multi-shot drifts without pins); Kling MC guide.
2. **24 fps, length on the H3 grid 17n+5 frames, 5–12 s per window** — Alissonerdx docs; Viggle README (90–345 frames,
   ≤294 recommended, ~12 s); Fuzz Puppy (480p, 24 fps, trimmed driver; output length = driver length).
3. **Frame it as the final shot**; head + upper body visible, subject > 5 % of frame; full body for full-body shots;
   faces not small (small faces drift — Alissonerdx limitations; Kling/Arcads UI, first wave).
4. **Even, steady light helps; dramatic light can be carried** (Veteran AI 5:30–6:10 shows light/dark shifts carried);
   Relighting LoRA exists for SCAIL-2 replacement.
5. **Body and silhouette close to the target**; the new character must be "wider than the original" or the original
   "will poke out" (CottonByte, first wave); Runware Seedance guide "structurally close".
6. **Wardrobe:** don't change outfits inside the clip — changes do not carry (Veteran AI 4:22); close-fitting plain
   clothing makes the silhouette easy to cover (inferred from 5).
7. **Real props of the right size in the hands** (H3/Kling results above), or mime (Sahand, first wave).
8. **Face:** mouth open showing teeth somewhere early, ideally the first frame (Fuzz Puppy 6:31; Sahand 1:54); no
   sunglasses / tinted lenses if eyes and blinks matter (aviatrix: blinks uncomparable); keep the face unoccluded
   (Alissonerdx, akatz limitations).
9. **Speed:** avoid fast spins; if needed, RIFE ×4 + slow to ¼ before H3, speed ×4 after (Fuzz Puppy 3:50–4:28,
   "without/with frame interpolation" shown 4:08–4:28).
10. **Eyeline toward the partner's mark and still head angle = driver head angle** (Act-Two, first wave).
11. **Several people:** say which one in the prompt by place and clothing, or mask with SAM 3.1 (Veteran AI 7:00–9:40;
    Reddit 1xtcybw "locations work best … except when the characters move too much").
12. **Reference image:** same pose/position as the first frame (Fuzz Puppy 6:31; Viggle painted frames "at the canvas
    size or the source's aspect ratio").

---

## 4. Rights — one paragraph of facts (pages read 2026-12-03)

**Kling** Terms of Service (kling.ai/docs/user-policy, "Last Updated Date: 2026/04/21", read verbatim via Scrapling):
§4.3 "You warrant and undertake that you hold the intellectual property rights to the Input or that you have obtained
legal authorization from the relevant owner … (including … personality rights, personal data rights …)"; §4.5 Output
must be labelled with the Kling brand unless Kling permits otherwise; §4.6 "without our written permission, you may not
use, reproduce, distribute, and create derivative works of, and make modifications to, the Output for any commercial
purposes"; §4.7.1 Kling takes "an non-exclusive, royalty-free right and license … to use the Content, which shall
comprise the Input you provide or upload … and Output". (Kling's separate "Terms of Paid Service" may differ — not read.)
**Runway** Terms of Use (runway.com/terms-of-use, "Last updated: October 23, 2026", WebFetch summary with quotes):
§3.1 "You represent and warrant that you have and will maintain at all times all rights, licenses, and permissions
needed"; §4.2 "You may not post … a photograph of another person without that person's permission"; §4.4 "the Company
does not restrict your commercial use of your Outputs", and Inputs/Outputs may be used to train Runway's models.
**Open weights:** Viggle Remake README: "This model exists to re-shoot footage you have the right to change:
recasting a consenting performer … Do not run it on people who have not agreed to it, label what you generate as
AI-generated"; the MiniMax H3 Community License (as summarised in that README, licence itself not read) requires
"MiniMax H3" shown in a commercial product's UI (§IV.2) and **"written authorization from MiniMax first if your
products and services make more than US$20 million a year" (§IV.1)**. BFS Character Swap Community License 1.1 (read):
commercial videos allowed without permission; organisations > US$1,000,000 revenue must credit and link the LoRA; "You
may not offer the covered weights or their functionality as a hosted API, SaaS product, or other remote inference
service". akatz v1.5 is under the MiniMax H3 Community License. **Stock driving footage:** iStock licence ("July 2026",
German edition via WebFetch summary): AI uses are allowed except training, and uploading "in ein KI-Tool eines Dritten,
das Rechte daran erwirbt" ends the licence immediately (§8.1) — which a tool with Kling's §4.7 licence on Inputs would
trigger; sensitive use of models requires the notice "Agenturfoto. Mit Model gestellt." Pond5 licence (pond5.com/legal/
license, read through the reading chain): grants "use, copy, edit, modify, manipulate, couple and synchronize the
Content"; **contains no AI clause** (no "artificial", "machine learning", "generative"); editorial clips may only be cut
for length; "Sensitive Use" banned without a Premium License; "We only have model or property releases where expressly
indicated on the Item Page." Storyblocks EULA 2024 bars use "in machine learning, AI, or biometric technology" (search
summary only, page not opened). Shutterstock, Getty EULA and Artlist licence pages refused every reader (403 / bot
wall) — not read. Practical reading of these facts: footage the holding films itself with signed performer releases
that name AI alteration is the only driver with no third-party licence question; licensed stock raises the fewest questions through a
local model (no upload to a tool that takes rights) and with model releases shown on the item page. Every driver
above stays a method; which is used is decided per job by the holding (CEO, 2026-12-03).

---

## 5. Where it runs — 16 GB local feasibility (from model pages and measured reports)

| Tool | Local? | Weights / quantised builds | 16 GB evidence | Licence |
|---|---|---|---|---|
| H3 ref2va + Alissonerdx Character Swap v1.1 / TARA | yes | our fp8 21.0 GB on disk; int8 convrot; LoRA 80 MB | AI Ninja ran swap + TARA on a 5060 Ti 16 GB (400–500 s) | H3 Community + BFS 1.1 |
| H3 + akatz swap v1.5 | yes | LoRA 0.16 GB | not measured; same base as above | H3 Community |
| Viggle Remake (H3 LoRA swap/edit) | yes | int8 20.97 GB, GGUF Q4_K_M 14.33 / Q6_K 17.58 | maker's table: 16 GB → 832×480 int8; 1280×736 Q4_K_M 124 frames; AI Ninja ~300 s / 9 s on 5060 Ti 16 GB | H3 Community + Viggle attribution |
| SCAIL-2 | yes | int8 16.65, fp8 17.69, nvfp4 mix 11.02, GGUF Q2_K 6.02 … Q8_0 17.67 GB | "6 GB VRAM possible with GGUF Q2, Q8 best" (first wave, Ai Blueprint) | MIT (HF) / Apache-2.0 (repo) |
| Wan-Animate-2 | yes | int8 16.65 GB; GGUFs (realrebelai, Teriks) | not measured | Apache-2.0 |
| Wan 2.2 Animate | yes | QuantStack GGUFs | widely used | Apache-2.0 |
| LTX-2.5 + Union Control IC-LoRA | yes | 22B distilled | not measured | LTX licence (not read) |
| Kling MC 3.0 / 4.0 Omni | no (hosted) | — | — | Kling ToS |
| Runway Act-Two | no | — | — | Runway ToS |
| Luma Ray 3.2 Modify | no | — | — | Luma |
| Seedance 2.5 | no | — | — | ByteDance / reseller |

---

## 6. What I could not do

- **YouTube bot wall** from ~15:20: Luma's own "Ray3.2 Modify and Layers" (jBs1tqBcmWk) and smallzero's SCAIL-2/H3
  replacement test (PIXehsclEb0) refused twice ("Sign in to confirm you're not a bot"); subtitles refused too. Not
  tried: Jon Finger O5ImmUUw5nQ, SECourses "Recast a TV Scene in 1080p" lC_1tQV6M4k, AI Video School 0rNpuQoGSHY,
  Curious Refuge sh4bkvZQ1WE, Bob Doyle "Seedance 2.5 + Character Swapping" D2bf_nFIZKk, Olivio Sarikas Act-Two
  NZERb79Sv7c — worth one more try after the wall lifts.
- Reddit video "Recast a TV scene … original sound kept" needs sign-in; the "beast" video opened through its v.redd.it
  DASH link.
- The akatz expression test (Veteran AI) plays source and result unsynchronised — no frame pairing possible.
- No **photoreal** person-to-person talking close-up from an **independent** tester was found; Viggle's aviatrix is the
  maker's own. Every independent H3/Viggle test watched used mascots, anime or creatures.
- Kling 4.0 Omni "Edit @Video1" face replacement — not watched. Luma Ray 3.2 face transfer — CLAIM ONLY.
- Kling paid-service terms, the MiniMax H3 Community License text, Shutterstock / Getty / Artlist / Storyblocks terms —
  not read (walled or not reached).

---

## 7. Final table — tool × case

Clip references: AV = Viggle `swap-aviatrix`; CR = Viggle `swap-card-royals`; A2/A3/A1 = Alissonerdx
`character_swap_v1.0_2/3/1`; VP/VC = Viggle-Animate `compare-prop` / `compare-cosplay`; AK = akatz v1-vs-v1.5; FF =
Fuzz Puppy 6yUOv7WrEbM; F3 = Fuzz Puppy 4fT1G7Fhn3g; FL = Futurelore K6W9BlI26jM; B-x = first wave B-drive.md.

| Tool | Talking close-up | Product in hand | Two people | Full body |
|---|---|---|---|---|
| Viggle Remake swap (H3) | **SHOWN WORKING** (AV 7–10 s; maker's) | NOT SHOWN (Remake); Viggle-Animate SHOWN WORKING (VP) | **SHOWN WORKING** (CR; Reddit beast, one replaced) | SHOWN WORKING (CR; VC) |
| H3 Character Swap (Alissonerdx v1.0/1.1) | SHOWN WORKING with losses (A2: tongue, pout lost) | **SHOWN WORKING** (A2 phone, A3 glass) | NOT SHOWN for v1.1 (Preprocessor Map CLAIM) | SHOWN WORKING (A1) |
| H3 Character Swap (akatz v1.5) | SHOWN partly (frown lost; unsynced) | NOT SHOWN | **SHOWN WORKING** (AK, OTS dialogue; v1 FAILING) | NOT SHOWN |
| H3 ref-video / TARA (animate) | SHOWN WORKING, stiff (FF panda 1-phase) | NOT SHOWN | SHOWN WORKING with over-animation (FF 3:21–3:25) | SHOWN WORKING (F3) |
| LTX-2.5 + Union Control | SHOWN WORKING (FF Marilyn, panda) | NOT SHOWN | SHOWN WORKING with over-animation (FF 3:10–3:20) | NOT SHOWN |
| SCAIL-2 | NOT SHOWN | SHOWN WORKING (B-7 pizza) | SHOWN WORKING wide; crossing on some seeds (B-7, F3) | SHOWN WORKING (F3) |
| Wan-Animate-2 | SHOWN WEAK (FF panda: peaks only) | NOT SHOWN | **SHOWN FAILING** (F3 5:15.5) | SHOWN WORKING (F3) |
| Wan 2.2 Animate | NOT SHOWN | **SHOWN FAILING** (VP toy→cube) | SHOWN in SCAIL-2's comparison (B-4) | SHOWN smearing on jumps (VC) |
| Kling MC 3.0 | SHOWN WORKING, mouth under-opened (FL; B-1 Atomic) | SHOWN WORKING (B-1 Sahand) | n/a — one person by design | SHOWN WORKING (B-1) |
| Kling 4.0 Omni ref / edit | NOT SHOWN | NOT SHOWN | SHOWN partly, object continuity broke (B-12.4 D9) | SHOWN with white-model plate (B-10) |
| Runway Act-Two | SHOWN WORKING, mouth over-opened (FL; B-2) | NOT SHOWN | n/a — one per run | NOT SHOWN |
| Luma Ray 3.2 Modify | NOT SHOWN (Ray3 lost a brow) | NOT SHOWN | NOT SHOWN | SHOWN WORKING (B-3 dancer) |
| Seedance 2.5 video ref (change person) | NOT SHOWN; users report face not replaced (CLAIM) | NOT SHOWN | NOT SHOWN | NOT SHOWN |

**On a 16 GB card, from the model pages:** H3 ref2va + Character Swap (Alissonerdx / akatz) — yes (our fp8 on disk;
int8 variant); **Viggle Remake — yes (int8 at 832×480; GGUF Q4_K_M at 1280×736 for ≤124 frames, maker-measured)**;
SCAIL-2 — yes (int8 16.65 GB, nvfp4 11.02 GB, GGUF from 6 GB); Wan-Animate-2 — yes (int8 16.65 GB, GGUFs); LTX-2.5 —
quantised use plausible, not measured; Kling, Act-Two, Luma, Seedance — hosted only.
