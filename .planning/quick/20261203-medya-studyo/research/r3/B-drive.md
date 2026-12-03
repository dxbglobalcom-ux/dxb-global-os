# B — Borrowing a real performance: driving-video / performance-capture / motion-transfer (state on 2026-12-03)

Hand: r3/B. Written 2026-12-03. Evidence folder: `research/r3/B/` (videos in `B/vids/`, my own frame grids in
`B/grids/`, contact sheets in `B/frames/`, SCAIL-2 project-page clips and frames in `B/scail2-page/`).

**What "watched" means here.** For every item marked WATCHED I pulled frames with ffmpeg and read them as images
(grids named below). Where I also read the auto-subtitles it says "transcript read". Items marked READ are pages or
READMEs only. CLAIM ONLY = no result shown to me.

**Demonstrations watched (9), five of them side-by-side driver vs result:**

| # | Who / where | Tool | Side-by-side? | Evidence |
|---|---|---|---|---|
| D1 | Sahand, "Stop Making Fake AI UGC Ads - Use Kling Motion Control Instead", youtube.com/watch?v=NgaOsJkeFjw (published ~9 months ago) | Kling 2.6 Motion Control inside Arcads | YES (phone/desk selfie driver vs result at 2:51; TikTok dance driver vs result at 5:45–5:52) | `B/grids/sahand-a.jpg`, `sahand-b.jpg`, `sahand-171-crop.png`, `sahand-349-crop.png`; transcript `B/vids/kling-ugc-sahand.txt` |
| D2 | Atomic Gains, "I Pushed Kling 3.0 Motion Control Further Than Anyone Else", youtube.com/watch?v=TORNN4JPdGM (~8 months ago, 92k views) | Kling 3.0 Motion Control (via Higgsfield UI) | YES ("ORIGINAL VIDEO REFERENCE" vs "KLING MOTION CONTROL VIDEO" overlays, 1:20, 4:22, 8:00, 9:35) | `B/grids/atomic-a.jpg`, `atomic-b.jpg`, `atomic-lips.jpg`, `atomic-270-ui.png`, `atomic-281-ui.png`; transcript `B/vids/kling3-atomic.txt` |
| D3 | SCAIL-2 project page, teal024.github.io/SCAIL-2 (paper arXiv 2606.10804, model 2026-06-09) | SCAIL-2 vs Wan-Animate vs SCAIL vs MultiAnimate vs MoCha | YES (labelled grids: Ref Image / Driving Video / each method) | `B/scail2-page/*.mp4`, frames `B/scail2-page/fr/*.jpg` |
| D4 | The Ai Blueprint, "WAN SCAIL 2 Motion Transfer Tutorial / Animate Multiple People in ComfyUI", youtube.com/watch?v=ux4Xt0aQgkQ (~4 months ago) | SCAIL-2 "Scail 2 Plus" ComfyUI workflow, two people | Driver shown then result (not in one frame) | `B/grids/blueprint.jpg`, `blueprint-res.jpg`; transcript `B/vids/scail2-multi-blueprint.txt` |
| D5 | Tim Nagle, "I Replaced an Actor With an Alien Using AI (Luma Ray 3.2 Tutorial)", youtube.com/watch?v=nVbWw2d8i4M (~5 months ago) | Luma "Ray 3.2 Modify" | YES (source and result tiles side by side at 5:26–5:36) | `B/grids/luma-a.jpg`, `luma-sbs-stack.jpg`, `luma-232-title.png`; transcript `B/vids/luma-alien.txt` |
| D6 | The Ai Blueprint, "I Tested NEW MiniMax H3 Motion Transfer in ComfyUI / TARA LoRA", youtube.com/watch?v=uJ6gZeMuHEU (~3 weeks ago) | MiniMax H3 + "Motion Transfer TARA v1.0" LoRA | YES (IMAGE / INPUT VIDEO / OUTPUT VIDEO, 0:00–0:27) | `B/grids/h3-sbs.jpg`, `B/frames/h3-blueprint-cuts/sheet01-02.jpg` (subtitles refused, HTTP 429) |
| D7 | Brent Le Blanc, "Runway Act 2 AI Mocap Tutorial — Turn Any Video into Animation", youtube.com/watch?v=yAw6gX7AJ0E (~1 year ago, i.e. late 2025) | Runway Act-Two | UI shows performance + result together | `B/grids/acttwo-a.jpg`; transcript `B/vids/acttwo-brent.txt` |
| D8 | AI Madame, "Kling 4 Reference Motion Control Is Better Than Seedance 2.5?", youtube.com/watch?v=ElmVNBad77g (~1 month ago) | 3D-previs plate as driver → Kling 4.0 / Seedance 2.5 | Plate inset over results (0:14–0:35) | `B/frames/kling4-vs-sd25-madame-cuts/sheet01-05.jpg`, `B/grids/madame-133-ui.png`, `madame-337-prompt.png` (subtitles refused, HTTP 429) |
| D9 | MeenakshiYACS on X, x.com/MeenakshiYACS/status/2128435460238364832 (2026-12-03 10:25 UTC) | Kling 4.0 (on WizstarAI) — two people replaced | NO (result only; driver not shown) | `B/vids/x-kling4-twoperson.mp4`, `B/grids/x-kling4-a.jpg`; full prompt copied below |

Also downloaded but used only for its words: CottonByte AI, "1 Video = UNLIMITED Ads/Social Media Posts? (Scail 2
Actor Swap & Motion Transfer)", youtube.com/watch?v=eTlKOdHlFG8 — transcript `B/vids/scail2-cottonbyte-ads.txt`
(read, frames not read). taysthetic, "how i make ads with AI motion control." (faDr6Gc8XlQ) — downloaded
(`B/vids/ads-taysthetic.mp4`), NOT watched, no time left.

---

## 1. Kling Motion Control (2.6 → 3.0) and Kling 4.0 Omni reference

**Versions (dated).** Kling's own guide (kling.ai/quickstart/motion-control-user-guide, article dated 2026-03-05):
"Kling VIDEO 3.0 Motion Control builds upon the Motion Control introduced in VIDEO 2.6". Kling 4.0 (Omni, keyframes,
30 s native) is the current family; reviews of it on YouTube are 2–6 weeks old (D8, AI Video School, Logan Ai News).

**Carries (SHOWN).**
- Body, timing, camera move from the driver: D2 — a gimbal-tracked walk through his own corridor becomes a hazmat
  character in the same corridor with the same camera drift and focus breathing (1:20 overlay "ORIGINAL VIDEO
  REFERENCE" / "KLING MOTION CONTROL VIDEO"); "FILMED ON MY SMARTPHONE" (1:40) driver used directly.
- Hands and grip on a held object: D1 2:51 — his Bull Dog shave-gel tube held at chest becomes a "MATCHA LATTE"
  can in the woman's hand: same finger wrap, same height, same tilt (`sahand-171-crop.png`). D2 9:35 — mug lifted
  off the table, orc result lifts "the mug up perfectly" (frames agree).
- Lips and eye direction: D2 8:00–8:06 — profile talking shot → Fallout "THE GHOUL" makeup character. In
  `atomic-lips.jpg` the mouth is open at 8:01 in both, closed at 8:02.5 in both, slightly open at 8:04 in both;
  head turn and eyeline match frame for frame. (His own words at 7:51: "for lip syncing".)
- Dance timing/hand pose from a found TikTok clip: D1 5:45–5:52 — "Original" bedroom dance vs gym result: hand on
  chest, arm out, hands at waist all match per second (`sahand-b.jpg`, `sahand-349-crop.png`).

**Loses / breaks (as seen).**
- Product label fidelity: the can's top logo is smeared ("PERFECT" mangled) in D1 2:51 crop — the label must come
  from a clean reference or be composited after.
- Identity drift toward the driver: D1 dance result — the generated woman looks very close to the original
  creator (same blonde hair, similar face) although the prompt asked for "a young professional woman wearing a Nike
  tracksuit" — the face swap was weak at that framing (`sahand-349-crop.png`). Hold this as a risk, not a rule.
- Fast motion: D2 4:24–4:44 says the two default-setting driving results "don't look great" and he turned the
  setting off; the "driving fast" advanced prompt was then used (frames at 4:50 show the Mario kart result).
- One person only: official guide — VIDEO 2.6: "the character occupying the largest portion of the frame will be
  used"; VIDEO 3.0: "only one element is supported ... If several people are similar in size, no element is
  selected." (READ, Kling guide 2026-03-05.)

**Inputs / limits (READ + on screen).**
- Kling 2.6 (official guide): driver 3–30 s, "single continuous shot", "short edge must be at least 340px, and the long
  edge must not exceed 3850px", "Ensure the character's entire body and head are clearly visible", match full-body vs
  half-body framing between image and driver; output length = driver length.
- Arcads UI (D1, 2:40 frame): "Character must be clearly visible (head + upper body, no obstructions) and occupy more
  than 5% of the frame in both video and image."; cost chip "0.5 credit".
- Higgsfield UI for 3.0 (D2, 4:30 frames, verbatim): "Add motion to copy / Video duration: 3–30 seconds", "Add your
  character / Image with visible face and body", "Model: Kling 3.0 Motion Control", "Quality: 1080p", "Scene control
  mode" toggle → "Video | Image" — "Choose where the background should come from: the character image or the motion
  video", "Advanced settings → Prompt: Describe background and scene details – e.g., "A corgi runs in" or "Snowy park
  setting". Motion is controlled by your reference video", "Orientation: Video | Image — When Character Orientation
  matches the video, complex motions perform better; when it matches the image, camera movements are ..." (cut off),
  "Generate ✦ 8".
- Kling 3.0 Omni Edit (D2, 8:20 frame): "KLING 3.0 OMNI EDIT — Edit videos with text prompts — Upload a reference
  video — Duration required: 3–10 secs".

**The creators' recipe (SHOWN in D1 and D2, same in both):** take a frame of the driver → edit it in an image model
(Nano Banana Pro) with "keep everything else exactly the same" (D1 1:29; D2 2:09 "keep ... in the prompt") → feed
that edited first frame + the original driver into Motion Control. D1 adds: choose a frame "where the mouth is open
and you can see the teeth" (1:54); if you have no product, mime holding it (2:21).

**Kling 4.0 Omni with a video reference.** Kling blog (kling.ai/blog/kling-4-vs-3, READ): "up to 30-second native
generation, 10 keyframes, richer Omni Reference"; also says a depth-map or white-model video can transfer motion
(search summary of the same blog). Picsart model page (CLAIM): up to 5 clips, 3–30 s each; "Omni tracks up to 7
distinct subjects per generation, including up to 3 taken from video". D8 shows the white-model route in practice
(below, §9). D9 shows two people replaced (§12.4).

**Price (dated 2026-12-03 unless stated).** Official guide 2026-03-05: VIDEO 3.0 MC Professional 12 credits/s,
Standard 9 credits/s; VIDEO 2.6 MC Professional 8 credits/s, Standard 5 credits/s (the page's own example uses
5/s — inconsistency on Kling's page). Resellers: Hedra v3 MC 720p $0.126/s, 1080p $0.168/s; WaveSpeed 2.6 Pro MC
$0.112/s; fal Kling MC from $0.168/s 1080p (search summaries, not opened). Kling 4.0 with video reference: one
reseller $0.1359/s Std / $0.2043/s Pro "when a source video is included"; PiAPI: billed on output +
max(reference, output) duration (CLAIM, reseller blogs). **Where it runs:** kling.ai web/API and resellers (fal,
Higgsfield, Arcads, Freepik/Magnific, Picsart, WaveSpeed, Hedra).

## 2. Runway Act-Two and Aleph 2

**Act-Two** (released 2025-07-15 per aiwiki; Runway help article returned 403 to WebFetch — not opened). No
successor named by Runway found; Aleph 2 is an editor, not a performance-capture model.
- Carries: face expression, lips, head motion; with "gesture control" on and a character *image*, hands and body
  (search summary of Runway help). With gesture control off "Act-Two applies only facial and environmental motion"
  (aiwiki, CLAIM).
- SHOWN (D7, late 2025): one man on a webcam plays BOTH sides of a two-person rooftop dialogue; each character is a
  separate Act-Two shot; voices changed with ElevenLabs; cut as shot/reverse-shot in Premiere (`acttwo-a.jpg`,
  0:02, 2:15, 10:00 "Role Reversal Version"). UI text: "First 30 seconds of your video will be used."
- Breaks (D7 2:15–2:30, transcript + 2:20 frame): when the character image's head angle differs from the webcam
  angle, the neck twists unnaturally — he re-made the character still facing camera ("now he is facing straight
  on") instead of re-recording. Lesson: **the still's head angle must match the driver's head angle.**
- Eyeline across a cut is the operator's job: 7:36 "I want ... what their eye line was" — he records looking slightly
  off-camera toward where the other actor will be.
- Price: 5 credits/s, minimum 3 s (CometAPI/aiwiki; Runway credits are $0.01 on the API per Atlas Cloud → about
  $0.05/s; not verified on Runway's page). Driver ≤ 30 s.

**Aleph 2** (Runway news "introducing aleph 2 and edit studio", dated 2026-05-21; OpenRouter lists
`runway/aleph-2-20260729`). Video-to-video by text: "change what the prompt names while keeping motion, blocking,
and lighting the prompt doesn't mention" (Runway product page via search, CLAIM). Inputs 2–30 s, <16 MB
(RunComfy), up to 30 s 1080p (Runware). Person-swap not specifically documented by Runway; Comfy example swaps
characters into surfers (CLAIM). Price: 28 credits/s, 56-credit minimum ≈ $0.28/s (Runway API docs via search;
OpenRouter $0.28/s). Not watched.

## 3. Luma Ray3 Modify → Ray 3.14 → Ray 3.2 Modify

**Versions:** Ray3 Modify announced 2025-12-18 (BusinessWire/TechCrunch); help centre listed "Ray3.14 Modify" with
native 1080p (search snippet; the help URL now 404s); D5 UI shows the panel title "Ray 3.2 Modify"
(`luma-232-title.png`).
- Claim (BusinessWire 2025-12-18): keeps "the actor's motion, timing, eye line, and emotional delivery".
- SHOWN (D5 5:26–5:36, `luma-sbs-stack.jpg`): a real dancer filmed in an empty concrete room (shot on a real camera,
  "64 files ... not prores", 0:30) → slime/alien creature. Head thrown back, claw hand at chest, shoulder line,
  framing and room all match frame for frame. The room and light are untouched; only the body surface changes.
- **Settings on screen (D5 7:10 frame `luma-a.jpg` t=430, verbatim):** "Keyframes" (three pairs: start, middle,
  end — each a source frame plus the restyled frame), "Adherence AUTO", "Motion" slider at 5, "Structure" slider at
  5, "Instruction: the man electrically transforms through the video", "ENHANCE" on, "Characters: Faces · Bodies ·
  Poses", output "1080p", "Quality", "HDR", "EXR". His method (2:55–3:42): pull 3 frames (first, middle, last) from
  the clip, restyle each in an image model ("Change the man to be ... alien image"), put them back as keyframes so
  the model "know[s] what's happening in the middle"; render at quality over speed, HDR, then film grain in Resolve.
- Loses: identity of a *human* replacement not shown (he only showed creature transforms); body proportions are the
  dancer's (a thin character cannot come out of a broad actor — not shown, structural inference from "Structure").
- Price: Luma API page: video-to-video SDR 180 credits / 5 s, 360 / 10 s; HDR ×2; HDR+EXR ×3 (search summary of
  lumalabs.ai/api; dollar value of a credit not found). Third-party: Ray 3.2 720p ≈ $0.09–0.20/s (json2video).
  Runs on Dream Machine web and Luma API.

## 4. Wan Animate: Wan 2.2 Animate (move / replace) → Wan-Animate-2 (2026-08-07)

- **Wan 2.2 Animate** (2025-09, arXiv 2509.14055): two modes — *Move/Animation* (the reference image's character
  and background, driven by the video's motion and expression) and *Mix/Replace* (the person in the video is swapped
  for the reference, the video's scene, light and camera stay) (Comfy docs, Scenario help, READ). fal price
  (Move endpoint): $0.08/s 720p, $0.06 580p, $0.04 480p (search summary; Replace likely same, unconfirmed).
- **Wan-Animate-2** (github.com/Wan-Video/Wan-Animate-2, README READ; last push 2026-08-08; HF
  `Wan-AI/Wan2.2-Animate-2-14B` created 2026-07-14, Apache-2.0): "directly consumes driving videos in a redesigned
  Diffusion Transformer ... by eliminating intermediate motion extractors" (no skeleton), "text-driven viewpoint
  control to decouple the output camera perspective from the driving video", and "Wan-Animate-2-Lite ... real-time"
  (Lite weights not listed). Releases: Base + Distillation weights 2026-08-07; Diffusers (`WanAnimate2Pipeline`),
  DiffSynth, ComfyUI integration ticked. Defaults "tuned for 8× A800 GPUs ... 720P"; "480P generation on 2× A800".
  Prompt must be a Chinese caption of appearance + background only, made by an LLM (template in the README). Base:
  40 steps; Distillation: 10 steps, guidance 1.0, euler. The README shows no replace mode for v2 — only animation
  (CLAIM gap; community video "Wan 2 2 Animate 2 : Replace ANY Character in Videos up to 24 Seconds!" by AiThatSpeaks,
  jcJ7dbnyG_A, not watched).
- SHOWN only inside SCAIL-2's comparisons (D3): in the two-person lindy-hop clip Wan-Animate kept both characters
  and their hand-hold; in Replacement_Compare_3 it kept the pizza boxes and bag in the hands (`Replacement_Compare_3-
  2.0.jpg`). In Replacement_Compare_1 its replaced robot woman is softer/blurred in the arm compared with SCAIL-2.
- **Wan 3 / 3.0** (fal article 2026-10-26, READ): text-, image- and reference-to-video; video refs "Up to 5, 15 s
  combined, at least 16 fps each"; $0.05/s 480p, $0.10 720p, $0.20 1080p, input video seconds billed. No Animate/
  replace mode documented — the brief's "Wan 3 animate" was not found.

## 5. Seedance 2.0 / 2.5 reference video

- Seedance 2.5 launched 2026-07-31 (ByteDance Seed blog "One-take Creation, Flexible Referencing"; API "coming soon
  via BytePlus ModelArk" at launch; now on fal).
- Runware Seedance 2.5 motion-control guide (READ): the video "hands over motion, camera path, pacing, and lip-sync
  timing"; "up to 10 videos ... combined duration under 30 seconds"; images "supplies identity, up to 30"; "a motion
  signal, not the frame content" — wardrobe comes from prompt/images; target body should be "structurally close to
  the source's"; keep sources "five-to-eight-second". Prompt form: "Replace the woman in @Video1 with @Image1".
- Two leads: a guide's pattern "Using video1 as the base clip, replace the two leads with the characters from image1
  and image2." — CLAIM ONLY (not shown to me).
- SHOWN case (READ, not watched): RuntimeWire 2026-11-10 — Munira Alkharraz (UNTAGD) "kept the actors, the crane move
  and the performances from a live-action bank commercial filmed in Riyadh, then rebuilt the world around them in
  about five days", "planned the AI pass on set ... used Nano Banana and Seedance". Article body cut off after ~3 kB
  (paywall/JS); the Higgsfield case study it cites was not opened.
- Price (fal, search summary): 2.5 reference-to-video ≈ $0.2205/s 480p, $0.4730/s 720p, $1.164/s 1080p; "every
  second of input video you send is a billed second". D8 on-screen: "The plate pays for itself ... the same 8 s costs
  $3.78 at $0.4730/s" — matches fal 720p.
- D8 (§9) compares Seedance 2.5 with Kling 4.0 on a white-model driver.

## 6. MiniMax H3 (open weights) reference video / motion transfer

- `MiniMaxAI/MiniMax-H3` on Hugging Face created 2026-07-28, modified 2026-11-24, 5.45 M downloads, license "other".
  Hosted: fal `minimax/h3/reference-to-video` — "up to 9 images for subject and style, 3 video clips for motion, and
  3 audio clips", 2K, up to 15 s (fal/HF mirrors, READ via search). Price on fal not confirmed; resellers $0.065/s
  480p, $0.13/s 768p (muapi, CLAIM).
- **Community LoRAs** — `Alissonerdx/Minimax-H3-ComfyUI` (created 2026-09-06, modified 2026-11-16, 300k downloads;
  README READ): "Character Swap v1.1 (recommended) — Replace the main subject with the person in a picture
  (`body_swap:`)"; "Preprocessor Map — Swap up to 3 color-marked subjects from normal maps or DWPose
  (`character_swap:`)"; "Head Swap v1.0 — Replace only the head (experimental)"; "Motion Transfer TARA v1.0 — guide as
  a native video reference aligned by TARA; best for several subjects"; "Motion Transfer FFP v1.0 — Edit the first
  frame; the edit follows the whole clip". Key admission in the README: "**Native reference conditioning alone did not
  reliably reproduce the timing of a source performance in H3**, while aligned guide latents (Add Guide) copy it frame
  by frame." TARA re-maps the motion video's temporal RoPE onto the output clock (node `BFSMiniMaxH3NativeTemporal`).
- SHOWN (D6 0:00–0:27, `h3-sbs.jpg`): labelled IMAGE / INPUT VIDEO / OUTPUT VIDEO. Wind-blown hair on a seafront and a
  hand lifting sunglasses on a motorbike are carried with the input's background kept (replace-type); a walking clip
  moves the reference woman into a different hallway (animate-type). Faces hold identity at these sizes. On-screen
  error at 4:51 (log): "Native temporal guide and output must have identical temporal grids. Use the same frame
  window, 24 fps and match ... H3 frame count" — the driver must be conformed to 24 fps and the 17n+5 frame pattern
  (ChatGPT table at 4:21 shows "17 × n + 5" frame counts per duration).

## 7. SCAIL → SCAIL-2 (open, the strongest open answer for two people)

- `zai-org/SCAIL-2` (README READ; last push 2026-08-24; HF created 2026-06-09, MIT): end-to-end, no skeleton;
  modes: Animation (end-to-end), Animation (pose-driven), **Replacement**, and **multi-character** via coloured masks
  ("Color — encodes the correspondence between character regions and the driving motion"); "Without a correct mask
  Animation mode collapse into Replacement-Mode behavior". Multi-reference (back view, close-up, occluded background)
  since 2026-06-13; ComfyUI native since 2026-06-09 (PR 14373) and multi-ref 2026-06-17 (PR 14509); "Relighting LoRA
  for replacement mode" 2026-07-15; Bias-Aware DPO LoRA; 512p/704p ("Pose-driven performs better under 704p").
- SHOWN (D3, project page, `scail2-page/fr/`):
  - Multi_Compare_1 (lindy hop, real couple → fox and rabbit): at 0.3 s/2.0 s all methods follow; at **3.8 s the
    dancers cross and swap sides** — SCAIL (v1) fuses identities (both figures wear the fox's shirt), MultiAnimate
    loses the rabbit's identity, SCAIL-2 keeps fox and rabbit separate with hands joined.
  - Multi_Compare_2 (a dip lift — man holding woman): SCAIL-2 keeps the woman's blue dress and the Iron Man's arms
    around her; Wan-Animate's lift is muddier.
  - Replacement_Compare_1 (stock-style living room, two people, she touches his back): only the woman is replaced
    (robot), his figure untouched, her hand stays on his back in SCAIL-2 and MoCha.
  - Replacement_Compare_3 (delivery man with pizza boxes and bag): **MoCha drops the objects entirely (empty hands)**;
    Wan-Animate and SCAIL-2 keep boxes and bag in the grip.
  - multi.mp4 teaser: a two-person wushu bout (spear thrust, partner flips in the air) → two realistic men in
    mountains, same timing.
- SHOWN (D4, `blueprint.jpg`, `blueprint-res.jpg`): two-women reference photo + two-girls dancing driver → two women in
  the reference's courtyard, each keeps her own dress (green vs blue) through the dance. Settings on screen: node
  "Run SAM3 Video Track" with "detection_threshold 0.50", "max_objects 2", "detect_interval 1", model
  "sam3.1_multiplex_fp16.safetensors", coloured masks (blue/red); workflow name "Scail 2 Plus"; prompt "both the women
  are dancing"; 480p. Transcript (4:02): character count must be set to 2 for two people; 6 GB VRAM possible with GGUF
  Q2, Q8 best (2:32).
- CottonByte transcript (READ, eTlKOdHlFG8): "Wan Animate Plus" + SCAIL-2 nodes; multi-reference "three or fewer gives
  the best results"; colored mask supports "up to [n] people"; "If you have a multi-person image ... it might merge two
  people into one" → use a multi-person image stitching node; in replacement the new character must be "wider than the
  original, so it can cover" the old silhouette or the original "will poke out" (8:12–8:26).
- Community: `wuwukaka/ComfyUI-WanAnimatePlus` (pushed 2026-11-20, 428★) — "Seamless video connection and
  multi-reference image support for Wan Animate, Scail-2 and Wan Animate2"; `FX-FeiHou/ComfyUI-FeiHou-WanAnimate2-Plus`
  (2026-09-03) — long-video context windows and seam correction; `TTPlanetPig/comfyui_scail2_multi_cond` (2026-07-02).
  Long video: "Replace characters in long videos with ComfyUI, Wan 2.1, and my automated SCAIL2 workflow"
  (GeekatPlay, Og-2FWCUy8Q, not watched).

## 8. Other open repos — last commit (gh, 2026-12-03)

| Repo | Last push | Stars | State |
|---|---|---|---|
| zai-org/SCAIL-2 | 2026-08-24 | 1343 | active, current |
| Wan-Video/Wan-Animate-2 | 2026-08-08 | 394 | current |
| kijai/ComfyUI-WanAnimatePreprocess | 2026-05-27 | 556 | in use |
| kijai/ComfyUI-SCAIL-Pose · zai-org/SCAIL-Pose | 2026-04-15 · 2026-06-11 | 328 · 232 | SCAIL v1 tooling |
| ssj9596/One-to-All-Animation (CVPR 2026) | 2026-04-19 | 518 | alignment-free, single person |
| MCG-NJU/SteadyDancer | 2025-12-23 | 654 | first-frame preservation; stale |
| ali-vilab/UniAnimate-DiT | 2025-04-27 | 857 | stale — superseded |
| Wan 2.1 VACE (various ComfyUI tools) | 2026-04 at most | — | no VACE 2 found; in practice replaced by Wan Animate / SCAIL-2 / H3 VFX-Edit-FFP for this job |
| KlingAIResearch/LivePortrait | 2026-06-01 (docs only) | 19.7k | face/expression retarget; code old |
| Fantasy-AMAP/fantasy-portrait | 2025-08-20 | 511 | multi-character portrait expression; stale |
| TMElyralab/MuseTalk | 2026-11-30 | 7126 | lip-sync (dubbing), active |
| MeiGen-AI/InfiniteTalk | 2026-05-22 | 8520 | video-to-video talking (lip) |
| bytedance/LatentSync | 2025-06-20 | 6371 | lip-sync, stale |

## 9. Face-only, lip and expression transfer

- Kling 3.0 Motion Control carries lips and eyeline from a talking driver (SHOWN, D2 8:00 `atomic-lips.jpg`).
- Act-Two: face + lips from a webcam (SHOWN D7).
- H3 Head Swap v1.0 (`head_swap:`, experimental) — CLAIM ONLY.
- LivePortrait (expression/retargeting, stitching), MuseTalk / InfiniteTalk (lip-only re-dub over existing footage) —
  repos dated above; none watched for this piece.

## 10. 3D previs / white-model plate as the driver (D8, SHOWN)

AI Madame's "Animating Studio" (animate.ai-madame.academy, her own tool — exists; not tested): you block mannequin
motion and camera in a 3D stage, "Render plate" (+ "Also render Depth + ID"), then send the plate as Video 1 with an
"Agent brief" to Kling 4.0 or Seedance 2.5. UI text (2:13, `madame-133-ui.png`): "Rendering the plate — 192 frames",
"Lock plate to output length", "Duration 7.88 s", "Cost — billed to you ... Rate (720p, video ref) ... The plate pays
for itself. Without ... reference the same 8 s costs $3.78 at $0.4730/s". Kling 4.0 panel (5:37,
`madame-337-prompt.png`): "Model Kling 4.0 New", "Duration 30s", "Quality 1080p", prompt beginning "Reference
instruction: Image 1 is a character sheet that defines ONLY the runner — his face, ... and exact clothing ... do not
copy its grey ... poses. Image 2 is a ... defines ONLY the [park] path, low stone wall, ... terrace, lamp post ...".
Results seen: a parkour run with first-person hands on the wall (6:44–6:58), a two-fighter MMA bout matched to a
two-mannequin plate (0:21, 9:01). This is the route for motion no one can film; it is **not** human micro-motion —
the mannequin carries no face or finger acting, so faces and hands are invented by the model.

---

## 12. Special focus

### 12.1 A real filmed clip (UGC, film scene) → new person, wardrobe, place, same human motion

**Who does it in ads (found):**
- UGC/performance-ad creators: Sahand on Arcads (D1), "How to Recreate Winning AI Ads with Kling Motion Control"
  (AI Simplified, tjmTBQODVi8, not watched), taysthetic "how i make ads with AI motion control." (not watched).
  Method shown in D1: take a high-performing real clip (his example: a creator's TikTok dance), restyle one frame
  ("Replace this person with a young professional woman wearing a Nike tracksuit in a modern gym setting. Leave the
  pose and composition exactly the same."), then Kling Motion Control with the real clip as driver. Shown result:
  hands and timing exact; face identity drifted back toward the original creator. **Rights note:** using another
  creator's clip copies a real person's performance; the holding's own filmed driver avoids that.
- Agencies: Riyadh bank commercial (Munira Alkharraz / UNTAGD, RuntimeWire 2026-11-10, Nano Banana + Seedance; kept
  actors, crane move, performances; rebuilt world in ~5 days) — READ, partial. Machina / RogerRoger for Choice Home
  Warranty (Retail Dive press release 2026-10-01): live actors on one green-screen day, AI for locations, extras, VFX;
  "Actor performance is the one part of a commercial we won't hand to AI" — performance kept by *not* regenerating the
  actor at all (composite). Ogilvy + CAA licensed likeness partnership (Digiday, not opened).
- Tool choice by what must be kept:
  - Keep the real face too, change only place/wardrobe → Luma Modify (Structure/Motion sliders, keyframes) or Aleph 2 /
    Kling Omni Edit by prompt; Machina-style green screen + generated plate.
  - Change the person, keep the shot's background and camera → Wan 2.2 Animate *Replace*, SCAIL-2 *Replacement*
    (+Relighting LoRA), H3 *Character Swap v1.1*, Kling Motion Control with "Scene control mode → Video".
  - Change person AND place, keep motion → Kling Motion Control with background from the image; Seedance/Kling 4.0
    reference video with a restyled first frame; Luma Modify with restyled keyframes.
- Limits seen: silhouette — the new character must cover the old one or the original pokes through (CottonByte 8:12);
  body type should be close to the driver (Runware Seedance guide); labels smear (D1); identity drift toward the
  driver in wide/fast shots (D1 dance); fast motion needs settings changes (D2).

### 12.2 "Act it out yourself" — a worker films a rough phone performance as the driver

SHOWN side by side: D1 2:51 (desk selfie, product in hand → different woman, different product, same room) and D2
1:40 ("FILMED ON MY SMARTPHONE" → hazmat corridor), D2 4:00 (steering-wheel mime → Mario kart in a city), D2 9:35 (mug
at a table → orc), D2 8:00 (talking profile → Ghoul, lips matched), D7 (webcam, one man plays both roles of a
dialogue). Rules the shown cases teach: frame the driver as the final shot will be framed (head + upper body visible,
>5 % of frame; full-body if full-body); a gimbal or tracked phone move becomes the final camera move (D2 1:45 "I
actually used a gimbal with a tracking ..."); hold a stand-in prop of the same size or mime it (D1 2:21); match the
character still's head angle to the driver's (D7 2:20); record eyelines toward where the partner will be (D7 7:36);
pick a first frame with the mouth open and teeth visible (D1 1:54).

### 12.3 Stock / licensed footage as the driver

SCAIL-2's own replacement comparisons use stock-style clips (living-room couple with vacuum, delivery man with pizza
boxes, `Replacement_Compare_1/3`) and keep the second person and the carried objects. No creator found who states
"licensed stock driver" for an ad; the technique is identical to 12.1. The rights question is the licence's
"modification / AI training / likeness" clauses — not researched here (outside this piece).

### 12.4 Two people from a real two-person reference — does any tool replace both and keep the interaction?

| Tool | Two at once? | Interaction kept? | Evidence level |
|---|---|---|---|
| **SCAIL-2** (open) | Yes — coloured masks per person; SAM3 video track `max_objects 2` | Hand-hold through a partner swap (lindy hop), a dip lift, a touch on the back, spear-and-flip timing | **SHOWN** — project page frames (D3) and tutorial (D4) |
| Kling 4.0 Omni (reference video) | Yes by prompt — "Image 1 ... replace the person on the RIGHT ... Image 2 ... replace the person on the LEFT" | Pan hand-over happens (D9 6–8 s), reaction timing scripted in the prompt | **Result shown, driver not shown** (D9); Picsart: "up to 3 taken from video" (CLAIM) |
| MiniMax H3 + LoRA | Preprocessor Map: "up to 3 color-marked subjects"; TARA "best for several subjects" | — | CLAIM ONLY (README) |
| Seedance 2.0/2.5 | Prompt pattern "replace the two leads with ... image1 and image2" | — | CLAIM ONLY (guide) |
| Kling Motion Control 2.6/3.0 | **No** — largest person only; similar sizes → none | — | Official guide |
| Runway Act-Two | **No** — one character per run; dialogue built as separate shots (D7) | Eyeline/timing by the operator in the edit | SHOWN (D7) |
| Wan 2.2 Animate | Two shown in SCAIL-2's comparison, but the official model is single-subject; identity separation weaker on crossings | — | SHOWN only as a comparison column |

D9 detail (frames `x-kling4-a.jpg`, 10 s, 720×1280, WizstarAI watermark): 0–5 s man flips eggs in a pan, woman
scrolls her phone, then looks up at him (the scripted "confusion" beat reads); 6–8 s the pan passes from him to her
— at 7 s there is a cut, the pan is motion-blurred and her hands are empty and raised; at 8 s she holds the pan; at
9.5 s a pan with eggs is back on the stove while his face is smeared by motion. So the hand-over survives as an
event, but object continuity across the hand-over breaks. The full prompt (verbatim, from the post) is worth
keeping as a template:

> Image 1: Exclusive identity reference for Character A. Completely replace the person on the RIGHT in Video 1, who
> holds the frying pan and performs the cooking actions.
> Image 2: Exclusive identity reference for Character B. Completely replace the person on the LEFT in Video 1, who
> initially uses a phone and later receives the pan.
> Image 3: Background reference for the final video. Follow this image accurately, including the contents inside the
> pan. Do NOT reproduce the original food or pan contents from Video 1.
> Video 1: Strictly reproduce the original storyline, shot sequence, camera work, framing, actions, expressions,
> interactions, and pacing.
> CRITICAL PERFORMANCE AND COMEDIC TIMING: Character A (Image 1) continuously performs the original pan-flipping
> actions with a serious, focused expression. Character B (Image 2) must initially be completely absorbed in scrolling
> on the phone, looking down with full attention. Do NOT look at Character A or the pan prematurely. Then Character B
> casually catches a glimpse of the pan out of the corner of their eye. Briefly looks at it, slowly raises their head,
> and turns toward Character A. Their expression gradually changes from concentration to confusion, surprise, and
> genuine bewilderment ... Hold this puzzled, confused stare toward Character A to create the comedic contrast. Only
> afterward, follow the original sequence of putting down the phone, passing the pan, receiving it, and continuing the
> interaction.
> KEY CONSTRAINTS: - Preserve the complete reaction sequence ... - Never skip or rush these reactions. - Character B
> must not anticipate the action or cooperate too early. - Both characters must maintain their uploaded identities
> consistently throughout every frame. - Follow Image 3 for the background and pan contents. - Do not copy the original
> pan contents from Video 1. - All movements and object interactions must remain physically realistic and continuous.
> - Maintain visual consistency, natural expressions, and smooth transitions throughout the video.

**Answer:** yes — SCAIL-2 (open, local) is the one I saw replace two people at once and keep physical contact
(hand-hold, lift, touch, carried objects) with identities kept apart through a crossing. Kling 4.0 Omni does two
people by prompt and the hand-over happens, but object continuity broke in the one clip I saw and its driver was not
shown. Every other hosted motion-control tool is one person per run; the working fallback is per-person passes
(SCAIL-2 replacement of one person leaves the other untouched — Replacement_Compare_1) or shot/reverse-shot (D7).
Faces in all two-person cases were small/wide; **close two-shot facial acting from a two-person driver was not shown
by anyone.**

---

## 13. Comparison table (dated 2026-12-03)

| Tool | Body | Hands | Face/expr. | Lips | Eyes | Timing | People | Input limits | Price (dated) | Runs | Best shown demo |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Kling 3.0 Motion Control | yes | yes (grip) | yes | yes | yes | yes | 1 (largest) | 3–30 s, one shot, head+body visible | 12 cr/s Pro, 9 Std (Kling 2026-03-05); ~$0.13–0.17/s resellers | Kling, Higgsfield, Arcads, fal… | D2 Atomic Gains 1:20, 8:00 |
| Kling 2.6 Motion Control | yes | yes | yes | mouth shape | yes | yes | 1 | 3–30 s, ≥340 px short edge | 8 cr/s Pro, 5 Std; $0.112/s WaveSpeed | same | D1 Sahand 2:51, 5:45 |
| Kling 4.0 Omni (video ref) | yes | partial | yes (by prompt) | ? | yes | yes | up to 3 from video (CLAIM) | up to 5 clips, 3–30 s (CLAIM) | ~$0.136–0.204/s with video (reseller) | Kling, Higgsfield, WizstarAI | D9 (result only), D8 |
| Runway Act-Two | with gesture ctrl | with gesture ctrl | yes | yes | yes | yes | 1 | first 30 s used | 5 cr/s (~$0.05/s) | Runway | D7 |
| Runway Aleph 2 | keeps source | keeps | keeps | keeps | keeps | keeps | prompt-named | 2–30 s, <16 MB | 28 cr/s ≈ $0.28/s | Runway, OpenRouter, Comfy | not watched |
| Luma Ray 3.2 Modify | keeps | keeps | keeps | keeps (claim) | keeps (claim) | keeps | whole frame | keyframes start/mid/end | 180 cr/5 s SDR, ×2 HDR, ×3 EXR | Dream Machine, API | D5 Tim Nagle 5:26 |
| Seedance 2.5 ref video | yes | ? | ? | lip timing (claim) | ? | yes | 2 by prompt (CLAIM) | ≤10 videos, <30 s total | $0.22/0.47/1.16 per s (480/720/1080, fal) | Dreamina/Jimeng, fal, BytePlus | bank spot (READ only), D8 |
| MiniMax H3 (+TARA LoRA) | yes | yes | yes | ? | ? | yes with TARA (native ref unreliable) | up to 3 (CLAIM) | 24 fps, 17n+5 frames | open; fal ≈ $0.13/s (reseller) | local ComfyUI, fal | D6 Ai Blueprint 0:00–0:27 |
| Wan 2.2 Animate | yes | yes | yes | yes (claim) | ? | yes | 1 | — | $0.04–0.08/s fal | local, fal | in D3 comparison |
| Wan-Animate-2 | yes | ? | ? | ? | ? | yes | 1 | 8×A800 for 720p default | open (Apache-2.0) | local | not watched |
| **SCAIL-2** | yes | yes (objects kept) | yes | not shown | ? | yes | **2+ with masks** | 512/704p, H,W ÷32 | open (MIT) | local ComfyUI | D3 project page, D4 |
| LivePortrait / MuseTalk | — | — | face only | lips (MuseTalk) | — | — | — | — | open | local | not watched |

## 14. What I could not do

- YouTube subtitles refused (HTTP 429) for D6 and D8 → watched by frames only; their spoken settings not captured.
- Runway help article 403; Luma help article 404 (renamed) — Act-Two and Modify specs come from search summaries.
- RuntimeWire bank article cut off after ~3 kB (JS/paywall) on both WebFetch and the fetch chain; the Higgsfield case
  study it cites and the spot itself were not seen.
- Kling credit-to-dollar rate on kling.ai not measured; MiniMax H3 fal price unconfirmed.
- Wan-Animate-2 and Aleph 2 results not watched; Seedance 2.x reference-video result not watched by me (only claims).
- No demonstration of a close two-shot dialogue driven from a real two-person clip was found.
- taysthetic ad workflow downloaded but not watched (time).
- The `watch.sh` run for D4 (Speaches transcription) finished at the end; I had already used the YouTube subtitles
  (`B/vids/scail2-multi-blueprint.txt`); its own transcript is in `B/transcripts/`.
- Section numbers jump from 10 to 12 (no section 11); nothing is missing.
