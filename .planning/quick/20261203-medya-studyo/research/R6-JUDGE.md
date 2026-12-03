# R6 — How AI workers can judge whether a generated ad shot would pass as filmed

Research hand R6 · 2026-12-03 · every fact below is dated by the page it came from; pages were read on 2026-12-03.
Work folder for raw material: `research/r6/` (images, search dumps).

**What I did, exactly.** I read papers (abstract and results tables through arXiv HTML), official docs (Gemini API,
Claude vision docs, Gemini pricing), vendor pages, GitHub READMEs and source files (`gh api`), and two studio/agency
pages. I *looked at* two images: the 1stdecember realism-gate graphic (`r6/img/1stdec-realism-gate.png`) and the
Artifact-Bench taxonomy figure (`r6/img/artifact-bench-taxonomy.png`). I **did not watch any video** for this piece; the
practitioner tools below are documented by their written outputs (JSON shown in posts), not by frames I saw. I ran
`ffmpeg` measurement filters on one 10-s 1080p clip on this machine to time the cheap code checks (§7). I installed
nothing (`insightface`, `mediapipe`, `torch` etc. are not installed in the system Python; STACK.md governs installs).

Labels: **TESTED** = a paper/benchmark with numbers; **VENDOR** = the seller's own claim; **CLAIM ONLY** = said, no
result shown; **UNTESTED** = no tested evidence found; **MINE** = my proposal.

---

## 0. The answer in ten lines

1. **No VLM is yet a trustworthy "does this look filmed?" judge on its own.** On Artifact-Bench (2026-05-18) the best
   model, Gemini 3.1 Pro, scored 74.0 % on real-vs-AI, **48.6 % on "which of two clips is more realistic" (chance is
   50 %)** and 9.8 % on naming the artifacts; human experts scored 93.6 / 86.4 / 80.3. Gemini 4 (released after that
   paper) has no published score on any of these benchmarks yet.
2. VLMs are **lenient**: they lean towards calling clips real (up to 71 % of all clips labelled real, Video Reality Test,
   2025-12) and they **cannot place a defect in time** (DeeptraceReward: time-distance error ≈ 100 = total miss for every
   general model, 2025-09). Anthropic's own vision docs say Claude "cannot determine whether an image is AI-generated".
3. VLMs **are** good enough for **checklist questions about content**: is the product present, is the action done,
   wardrobe as briefed, which character speaks, is the mouth moving when speech is heard (GenViC uses Gemini 3 Pro this
   way, 2026-12-02; TwelveLabs Pegasus demo, 2026-07). Ask yes/no per item, with a description per item, not a 0–100 score
   (UVE-Bench).
4. **Code checks that are solid enough to run unattended:** file spec (duration, fps, resolution), loudness (EBU R128),
   cuts/freezes/black frames, **pack text by OCR against the true string** (edit distance), **product similarity to
   reference crops** (DINOv3, as AdSpark-Bench 2026-10 does), **face identity within and across shots** (ArcFace,
   VBench-2.0 does exactly this), speech-to-script match (Whisper CER). These are deterministic or near-deterministic;
   thresholds must be calibrated on our own accepted clips — no published threshold transfers.
5. **"Looks filmed" metrics from benchmarks do not transfer to single clips.** VBench-2.0's Human Anatomy correlates
   95 % with humans *when ranking four models*, but ρ ≈ 0.05–0.11 *per video* in two independent 2026 studies (HuM-Eval,
   TAG-Bench). Model-ranking correlation is not a clip gate.
6. The best per-clip human-motion signal found is **HuM-Eval** (2026-04): pose + 3-D motion + a Qwen3-VL-8B yes/no logit,
   ρ ≈ 0.57–0.59 with human ratings — and the Qwen3-VL-8B yes/no logit **alone** gives ρ ≈ 0.56. Moderate, not a judge.
7. **Lip-sync:** SyncNet LSE-C/LSE-D do *not* track human preference (THEval, ρ = −0.16 / −0.27, 2025-11); THEval's
   landmark metrics compared **against real-footage statistics** reach ρ = 0.87 (model level). The idea "compare to the
   statistics of real footage, not to an ideal" is the best-supported design principle in this whole field.
8. **AI-video detectors are not a realism test.** Humans are near chance (52.6 % on 2026 generators, DF26 2026-09); the
   best open detector reached AUROC 69.7 on the same set; vendors claim 0.93–0.98 AUC on their own challenge write-up. No
   production team was found using "fool the detector" as its realism gate.
9. **Production teams gate by eye, on every shot, in the edit, against a short list** — 1stdecember's twelve-point
   realism gate (verbatim in §6.1) — after the stills are locked, not at generation; they deliberately do not sign off
   single takes.
10. **Cost is not the problem:** a Gemini 3.8 Flash pass at 10 fps over a 10-s take is ≈ 26 k tokens ≈ **$0.02–0.05**;
    Gemini 4 Carbon at 24 fps ≈ $0.29; the cheap ffmpeg checks take < 1 s of CPU. A Kling 4.0 take costs ≈ $2.31, Veo 3.1
    ≈ $4.00 (R1, 2026-12-03). The real cost of a gate is **false rejects** (good work thrown away) and **false passes** —
    which is why the evidence says: code for what code can measure, VLM for checklist content, the human eye (his) for
    "does it feel filmed".

---

## 1. Vision-language models as the judge

### 1.1 Which models can really watch video (as read 2026-12-03)

| Model / road | How video goes in | Frame rate | Tokens / cost per frame | Source (date) |
|---|---|---|---|---|
| **Gemini** (all models, "static" mode) | Native video + audio in one request (File API ≤ 20 GB paid) | **Default 1 fps**; `videoMetadata.fps` settable in **(0, 24]** | 258 tokens/frame (66 at `media_resolution` low) + 32 tokens/s audio → ≈ 300 tok/s default, ≈ 100 tok/s low | Gemini API "Video understanding" page (aistudio.google.com/docs/video-understanding), read 2026-12-03, no last-updated date printed |
| Gemini "agentic" mode | `media_processing="AGENTIC"`: model navigates the timeline, loads frames/audio/resolution as needed | model-chosen | "up to 88 %" fewer tokens on long content; **may increase** time and tokens on clips **< 5 min** | same page. Models: Gemini 4 Carbon, Argon, Neon, Hydrogen; 3.8 Flash, 3.6 Flash, 3.5 Flash Lite |
| Gemini docs' own warning | — | — | "Fast action sequences might lose detail due to the 1 FPS sampling rate." | same page |
| **In-house measurement** | `gemini-3.8-flash`, `video_metadata.fps=10`, a clip with nine 0.2-s events | 10 fps | caught **9/9 with exact times, twice**; the Gemini app and `agy` at 1 fps caught 5/9. Sound was wrong on every road | our note `gemini-api-reads-motion-at-fps-2026-11-04` (script `.planning/quick/20261104-goz-olcumu/gemini-api-test.py`) |
| **OpenAI GPT-5.x** | **No native video input in the API** per a 2026-06-25 OpenAI community feature request and an openai-node GitHub issue; developers send frames as images. (Third-party blogs claiming native video are unbacked.) | you choose (frames) | per image | community.openai.com/t/…/1384775; github.com/openai/openai-node/issues/1778. Official docs **not read** — CONFLICT noted, mid-2026 status |
| **Claude** (Opus 5.5, Sonnet 5.5, Fable 5.2 etc.) | **Images only**; frames must be extracted. Up to 600 images/request (100 on 200k-context models); animations unsupported | you choose | ⌈w/28⌉×⌈h/28⌉ tokens; high-res tier (Claude 4.7+) long edge 2,576 px, max 4,784 tokens; a 1920×1080 frame = **2,691 tokens**; standard tier downscales to 1456×819 = 1,560 tokens | platform.claude.com/docs/en/build-with-claude/vision, read 2026-12-03 |
| Claude docs' own limit | — | — | **"Claude cannot determine whether an image is AI-generated and might be incorrect if asked. Do not rely on it to detect fake or synthetic images."** | same page, "Limitations" |
| **Qwen3-VL** (local, open) | Native video; `fps` default 2.0; second-level timestamp alignment | settable (examples use 4–5) | 8B: "8 GB minimum, 16 GB+ recommended" (third-party Spheron guide); FP8 weights exist | github.com/QwenLM/Qwen3-VL; HF Qwen3-VL-8B-Instruct-FP8. Artifact-Bench runs it with `--fps 5` |
| **TwelveLabs Pegasus 1.5** | Video-native API with a "timeline" mode that returns timestamped segments against a schema | — | not published | twelvelabs.io/blog/catch-ai-video-slop (2026-07-10, upd. 2026-08-19) |

Conclusion for the design: only Gemini (cloud) and Qwen3-VL (local, 16 GB card) take video natively with a settable frame
rate; GPT and Claude see what we hand them as stills — which is actually useful for **crops at native resolution**
(§1.4).

### 1.2 The benchmarks that test VLMs on AI-video artifacts and realism (numbers copied from the papers)

**Artifact-Bench** — "Evaluating MLLMs on Detecting and Assessing the Artifacts of AI-Generated Videos", arXiv 2605.18984,
submitted 2026-05-18 (Kuaishou/Kling-affiliated authors incl. Pengfei Wan). 1,350 videos, 1,100 QA; photoreal, animated
and CG. Three tasks: **RVAC** real-vs-AI classification, **PVRC** pairwise "which is more realistic", **AID** select all
artifacts present. Video fed at 5 fps (appendix; §4.1 typo says 55). Repo github.com/FrankYang-17/Artifact-Bench (pushed
2026-05-20), data HF `DogNeverSleep/Artifact-Bench`. Table 2 averages (%):

| Model | RVAC | PVRC (chance 50) | AID | Total |
|---|---|---|---|---|
| Gemini 3.1 Pro | 74.0 | 48.6 | 9.8 | 47.5 |
| Gemini 3 Flash | 64.7 | 50.9 | 9.8 | 43.8 |
| Qwen3-VL 32B-Instruct | 53.5 | 50.8 | 7.3 | 39.5 |
| Qwen3-VL 8B-Instruct | 49.6 | 45.8 | 5.5 | 36.0 |
| InternVL3.5 38B | 48.2 | 42.9 | 4.9 | 34.7 |
| VideoVeritas 8B (specialised detector) | 68.2 | 53.1 | 7.8 | 46.0 |
| Skyra 7B-RL (specialised) | 51.4 | 25.7 | 5.8 | 32.0 |
| **Human expert** | **93.6** | **86.4** | **80.3** | **87.7** |

Authors: "many models near or below random performance in harder settings"; "MLLM judgments often diverge from human
perceptual preferences"; model accuracy does **not** fall from easy (L1) to hard (L3) as human accuracy does — they read
this as shortcut use, not artifact perception. No GPT or Claude evaluated. No inter-rater agreement reported.

**DeeptraceReward** — "Learning Human-Perceived Fakeness in AI-Generated Videos via Multimodal LLMs", arXiv 2509.22646,
NeurIPS 2025 (Xingyu Fu et al.). 4.3k expert annotations on 3.3k generated videos (bounding box + explanation + start/end
time), 9 trace categories: Object Distortion, Sudden Blurring, Object Trajectory, Redundant Object, Object Merging, Object
Splitting, Background Distortion, Object Disappearance, Unexpected Move. Models given **2 fps** where adjustable. Test set:

| Model | Overall | Acc. | Fake acc. | Real acc. | Explan. | BBox IoU | Time dist. ↓ |
|---|---|---|---|---|---|---|---|
| GPT 5 | 35.5 | 90.7 | 84.6 | 98.8 | 40.9 | 10.4 | **100.0** |
| GPT 4.1 | 36.5 | 92.9 | 89.1 | 97.9 | 31.3 | 21.8 | **100.0** |
| Gemini 2.5 Pro | 30.0 | 84.3 | 75.7 | 95.8 | 26.8 | 8.9 | **100.0** |
| Qwen 2.5 VL 72B | 17.3 | 50.0 | 16.6 | 94.3 | 7.4 | 0.1 | 88.2 |
| Trained 7B (VideoLLaMA3) | **70.2** | 99.4 | 99.3 | 99.4 | 70.6 | 32.6 | **21.9** |

Reading: general models can say "fake" on these (older-generator) clips but cannot point *where* or *when*; a 7B model
trained on human-marked traces can. Note the pattern Real acc ≫ Fake acc = leniency. Weights:
HF `DeepTraceReward/RewardModel`; the GitHub code repo named on the project page returned 404 for me on 2026-12-03.

**Video Reality Test** — "Can AI-Generated ASMR Videos fool VLMs and Humans?", arXiv 2512.13281 v2 (2025-12-16; CUHK, NUS,
Oxford). 149 real ASMR clips vs generated; **8 evenly sampled frames**. Humans 89.11 %; best VLM **Gemini-3-Pro 76.27 %**;
Gemini-2.5-Pro 67.34 %. **Veo3.1-Fast: only 12.54 % of its videos flagged fake.** Audio adds a little (Gemini-2.5-Pro 67.34 →
68.44). VLMs **"biased toward labeling videos as real… up to 71 %"**. With Sora 2's visible watermark GPT-5 hit 95.43 %;
remove the watermark and accuracy collapses — they had used the watermark as a shortcut. **Pairwise (which of two is
real) easier than single**: Qwen2.5-VL-7B 66.7 % vs 55 %. Chain-of-thought helped strong models, not weak ones.

**UVE-Bench** — "Are MLLMs Unified Evaluators for AI-Generated Videos?", arXiv 2503.09949 v4. 1,230 videos, 15 aspects
(Aesthetic, Technical, Structural Correctness, Appearance Consistency, Temporal Flickering, **Motion Naturalness**, Subject
Motion, Camera Motion, Light & Color, alignment…). Pairwise accuracy (chance 25 with ties): best **Gemini2.5-Flash 54.6**
vs **humans 88.0** (Fleiss κ 0.803). Weakest aspects for MLLMs: **Structural Correctness, Motion Naturalness, Motion
Alignment**. How-to-ask findings in §1.4.

**VideoScore2** (TIGER-Lab, arXiv 2509.22799, 2025-09; MIT; repo pushed 2026-09-14). On its in-domain bench, frontier
models as zero-shot judges correlate poorly with human scores: PLCC **Claude-Sonnet-4 22.9, Gemini-2.5-Pro 26.5, GPT-5
18.0**; the trained 7B VideoScore2 60.4. Authors: models "still struggle in evaluating physics and common senses".

**MotionBench** (CVPR 2025, arXiv 2501.02955): VLMs < 60 % on fine-grained motion questions; higher frame rate helps
"some", at a large token cost.

**Two newer detectors that reason about artifacts** (no head-to-head numbers on the page I read): **Skyra**
(arXiv 2512.15693, ViF-Bench 3k samples from 10+ generators; github.com/JoeLeelyf/Skyra) and **Verus-Insight**
(arXiv 2610.30866, 2026-10-22, same Kuaishou group as Artifact-Bench; "inspection planning → evidence verification →
aggregation"; claims recovery of human-perceived artifacts "without producing more spurious artifact claims"). Both are
detectors trained on human-marked artifacts — the same lesson as DeeptraceReward: **trained small models beat prompted
frontier models at locating artifacts**.

### 1.3 Per defect the CEO named — what a VLM is known to catch

| Defect | Closest tested evidence | Verdict |
|---|---|---|
| Waxy / plastic skin, sheen | Artifact-Bench has "Oversmoothing" and "Texture Inconsistency" categories and its prompt names "overly smooth, painterly, or 'oily' rendering"; per-category scores are **not** in the text I read; AID overall ≤ 9.8 % | UNTESTED per category; overall artifact naming is poor |
| Dead or drifting eyes | none found | UNTESTED |
| Unnatural blink rhythm | none for VLMs. Sampling makes it impossible at default 1 fps (Gemini doc warning; in-house 5/9 at 1 fps vs 9/9 at 10 fps for 0.2-s events) | UNTESTED; needs ≥ 10 fps or code (§2) |
| Mouth/speech mismatch, TTS over closed mouth | TwelveLabs Pegasus lip-sync schema caught "mouth stayed closed… TTS over footage" in the post's example; the first prompt version **passed** TTS over a closed mouth until field descriptions were rewritten — no rates | CLAIM ONLY (one shown example) |
| A listener mouthing lines | none | UNTESTED |
| Floaty motion, missing weight | UVE: Motion Naturalness is among MLLMs' weakest aspects; HuM-Eval: Qwen3-VL-8B yes/no logit ρ = 0.556 with human motion-smoothness ratings | Weak-to-moderate |
| Hand–object contact | Artifact-Bench categories "Biological Anatomy Violation", "Occlusion Failure", "Spatial Clipping"; no per-category number in text | UNTESTED per category |
| Identity drift between shots | GenViC uses Gemini 3 Pro per-item "Character identity" pass/fail — **no agreement numbers** | CLAIM ONLY; code is better (§2) |
| Product / logo / pack text | AdSpark-Bench uses OCR + DINOv3, not a VLM, for fidelity | use code |
| Continuity (wardrobe, props, light direction) | GenViC rubric items (wardrobe, object presence/count, background lighting mood) — no numbers; Artifact-Bench "Scene Continuity", "Lighting and Shadow Inconsistency", "Baked-in Lighting" | UNTESTED numerically |
| "AI colour" | Artifact-Bench "Color Exposure Anomaly" | UNTESTED per category |

### 1.4 How to ask — what the evidence says

- **Rubric per defect, not one overall score.** UVE-Bench: removing aspect-specific descriptions hurt; **yes/no (or
  good/bad) tokens beat a 0–100 score, which "performed worst"**; positive phrasing ("good") more reliable than negative.
  Video-Bench (CVPR 2025): without examples "the model often assigns the same (typically average) score to all videos".
  GenViC (arXiv 2612.01798, 2026-12-02): verifier "checks each applicable rubric item rather than one aesthetic score",
  returns pass/fail per item plus a repair diagnosis. TwelveLabs: split **Verdict** (brief fulfilled?) from **Timeline**
  (timestamped defects) because "a whole-clip FAIL tells you to re-roll; a timestamped FAIL tells you what to trim, seek,
  or regenerate".
- **Pairwise vs absolute.** Pairwise is easier for detection (VRT: 66.7 vs 55 % for Qwen2.5-VL-7B) — but on *realism
  ranking among generated clips* every model sits at chance (Artifact-Bench PVRC 42–53 %; UVE pairwise best 54.6 vs humans
  88). For small (7B) models UVE found "rate each separately, then compare" beats asking pairwise. Position bias in
  pairwise LLM judging is documented for text (Shi et al., arXiv 2406.07791) and even in rubric option order (arXiv
  2602.02219); not measured for video judges — **swap order and ask twice** is the text-world remedy (MINE to apply).
- **Frame rate.** Gemini default 1 fps misses fast action (doc). Benchmarks ran 2 fps (DeeptraceReward, VideoScore2),
  5 fps (Artifact-Bench), 8 frames total (VRT), **6 frames + audio** (GenViC's judge). In-house: 10 fps is needed to catch
  0.2-s events. MotionBench: higher fps helps fine motion only partly.
- **Crop face and hands to native resolution.** Claude downsamples beyond 2,576 px long edge / 4,784 tokens (fine for
  1080p) but Gemini's per-frame budget is fixed at 258 tokens, i.e. a full 1080p frame is seen coarsely. "MLLMs Know
  Where to Look" (ICLR 2025, arXiv 2502.17422; code github.com/saccharomycetes/mllms_know): models know *where* a small
  detail is but fail to *perceive* it; training-free cropping (ViCrop) "significantly" improves accuracy on 7 VQA
  benchmarks. Verus-Insight builds the same idea in ("inspection planning"). Not tested on skin/eyes in generated ads →
  the crop step is supported in principle, its gain on our defects is UNTESTED.
- **Ask for timestamps** — useful for routing (TwelveLabs), but general models localise time badly (DeeptraceReward time
  distance ≈ 100 for GPT-5/Gemini 2.5 Pro). Gemini 3.8 Flash at 10 fps gave exact times for discrete events in our own
  test — events, not artifacts.
- **Multiple judges.** No video-generation study shows majority vote improves agreement; a 2025 video-judge study found
  unweighted aggregation "does not necessarily enhance evaluation reliability when unreliable judges are involved" (search
  summary of arXiv 2503.05977, abstract not opened by me). → UNTESTED; do not stack judges by default.
- **Calibration with accepted and rejected examples.** Video-Bench ablation (GPT-4o, 2025): few-shot scoring raised average
  Spearman on video-quality dimensions from **0.561 to 0.620** (imaging 0.639→0.733, motion 0.452→0.514); more shots
  helped: N=1 0.404, N=3 0.511, N=5 0.517, N=7 0.545. Reference-anchoring risk: one annotator's taste becomes the truth
  (Appen blog, opinion). The CEO's accepted/rejected trials are exactly such anchors (MINE).
- **Known failure modes, all measured:** leniency (VRT 71 % "real"; DeeptraceReward real-acc ≫ fake-acc); shortcut cues
  (watermark, VRT; no difficulty gradient, Artifact-Bench); temporal blindness (DeeptraceReward time error); hallucinated
  defects (Verus-Insight names spurious artifact claims as the problem it reduces; no rate for general models found);
  score clustering at the average (Video-Bench). Run-to-run stability: Video-Bench 67 % identical ratings over three runs,
  Krippendorff α 0.867 — so **repeat a borderline call once** (MINE).

### 1.5 Published prompts and rubrics, copied in full

**(a) Artifact-Bench prompts** (`eval/prompt.py`, github.com/FrankYang-17/Artifact-Bench, read 2026-12-03) — verbatim:

> PROMPT_TASK_1 = Determine whether the given video is generated by modern AI-based generative models (AIGC).
> Videos created using traditional computer graphics (CG), animation pipelines, game engines, or professional rendering
> tools should NOT be classified as AIGC, even though they are not captured from the real world. This includes stylized
> or animated content, as well as game footage.
> Such videos may exhibit visual artifacts due to artistic design, rendering limitations, compression, or real-time
> graphics constraints. However, these artifacts are fundamentally different from those introduced by AI generative
> models and should NOT be used as evidence for AIGC classification.
> Your judgment should be based on the presence of artifacts that are characteristic of AIGC methods, arising from the
> limitations of generative models.
> Typical AIGC artifacts include, but are not limited to:
> - temporal inconsistency (e.g., flickering, unstable details across frames),
> - structural distortions (e.g., warped objects, inconsistent geometry),
> - unnatural motion or dynamics,
> - semantic incoherence (e.g., objects appearing/disappearing or morphing inconsistently),
> - abnormal visual appearance or texture anomalies (e.g., overly smooth, painterly, or "oily" rendering).
> Do NOT rely solely on visual style (e.g., animation, rendering style, or game graphics) when making your judgment.
> Instead, focus on identifying artifact patterns that are indicative of AI-based generation.
> If such AIGC-specific artifacts are clearly present, classify the video as "yes". Otherwise, classify it as "no".
> Respond with "yes" if the video is AIGC, and "no" otherwise.

> PROMPT_TASK_2 = You are given two videos, <Video A> and <Video B>. Both videos are generated by modern AI-based
> generative models (AIGC).
> Your task is to determine which video exhibits higher perceptual realism, i.e., which video contains fewer, less
> noticeable, or less severe artifacts introduced by generative models.
> The comparison should be based on the presence and severity of AIGC-specific artifacts, rather than overall visual style
> or aesthetic preference.
> Typical AIGC artifacts include, but are not limited to: [the same five bullets as above]
> When making your decision:
> - Focus on the **severity, frequency, and perceptibility** of such artifacts.
> - A video with fewer and less perceptible artifacts should be considered more realistic.
> - Minor or barely noticeable artifacts are less important than severe or obvious ones.
> Do NOT base your decision on:
> - stylistic differences,
> - resolution or sharpness alone,
> - color grading or lighting preferences,
> - high-level semantics or scene plausibility.
> Do not be biased by video length, scene complexity, or content diversity.
> Even if both videos contain artifacts, you must choose the one that is relatively more realistic.
> Respond with:
> - "<Video A>" if <Video A> is more realistic,
> - "<Video B>" if <Video B> is more realistic.

> PROMPT_TASK_3 = You are given a video that is generated by a modern AI-based generative model (AIGC).
> For the following options, select all AIGC-specific artifacts that are clearly observable in the video.
> Option:
> {OPTION}
> Respond using the corresponding letter(s), separated by commas if multiple are selected (e.g., "A", "B,D", "A,C,E").

With these prompts Gemini 3.1 Pro scored 74.0 / 48.6 / 9.8 (above). They are a **baseline to beat, not a working gate**.

**(b) Artifact-Bench taxonomy — 30 types** (read off the figure `r6/img/artifact-bench-taxonomy.png`):
*Surface Artifact* — Image Quality & Texture: Inconsistent Blur, Texture Inconsistency, Oversmoothing, Flickering and
Noise, Text and Symbol Unreadable · Color & Exposure: Color Exposure Anomaly · Camera & Lens: Unnatural Camera Motion.
*Structural Defect* — Identity & Morphology: Unnatural Morphing, Abnormal Multi-Object Merging/Splitting, Feature
Instability · Spatial & Depth: Occlusion Failure, Spatial Clipping, Depth & Perspective Distortion · Functional
Structure: Biological Anatomy Violation, Non-Biological Structural Loss · Optical Failure: Refraction Distortion,
Lighting and Shadow Inconsistency, Reflection Inconsistency, Baked-in Lighting.
*Temp-Sem Violation* — Unnatural Motion: Unnatural Biological Motion, Identical Multi-Subject Motion, Abnormal Facial
Expression, Dynamic Inconsistency · Commonsense Failure: Action-Context Mismatch, Canonical Appearance Violation ·
Violation of Causality: Irreversibility Violation, Action w/o Consequence, Consequence w/o Valid Action · Scene
Continuity: Spatial Coherence, Object Disappearance/Appearance.

**(c) GenViC verifier rubric** (arXiv 2612.01798, Tsinghua + JD, 2026-12-02; judge = Gemini 3-Pro-Preview, post-hoc judge
from **six sampled frames plus the audio track**; up to two repair rounds per shot; **no human-agreement numbers**).
Pass criteria, verbatim (Table S6):
Character identity: "Scripted identity, gender, age impression, and distinctive appearance are preserved." · Character
wardrobe: "Named garments and clothing colors match when wardrobe is specified." · Character count: "The visible
principal-character count matches the shot requirement." · Object presence: "Every explicitly named object or prop is
visible." · Object count: "The visible count matches an explicitly stated number." · Background setting: "Location,
scenery, and lighting mood match the shot description." · Internal cuts: "The observed number of internal segments
matches the shot text; otherwise the shot remains a continuous take." · Key action: "The central event is recognizably
completed, allowing minor variation in execution." · Camera motion: "When camera work is specified, an observed motion of
the same family is present." · Spoken lines: "Required dialogue is spoken by the intended character with its meaning
preserved." · Audio ambience: "Required ambience, sound effect, music, or explicit no-music constraint is satisfied."
Note what it is: a **brief-compliance** rubric, not a realism rubric.

**(d) TwelveLabs QC (James Le, 2026-07-10, updated 2026-08-19; Pegasus 1.5; full prompt pack in their demo repo, not
opened).** Verdict prompt: role "generation-QA engineer checking a single clip before compositing"; key line "Judge ONLY
whether the brief was fulfilled. Do NOT score creative quality or taste."; temperature 0.2; output fields
`brief_fulfilled, subject_present, action_present, setting_correct, missing_or_wrong[], confidence (0–1), notes`.
Timeline segment `av_defects`, `min_segment_duration=2.0`, `defect_type` enum: flicker, artifact, warping,
malformed_anatomy, duplicated_limb, exposure_jump, audio_dropout, distortion, sync_drift, other; `severity`: minor, major;
returns `start_time`/`end_time`. Lip-sync fields: `mouth_visibly_articulating, lips_match_words,
native_lipsync_not_tts_over_silence, speech_audible, spoken_words, notes` — "field order matters, with audio gating
placed after visual judgments". Example shown: a product clip judged `brief_fulfilled: false` (0.95) — laptop closed
instead of open, one croissant instead of two, no pan. **No precision/recall, no cost.** CLAIM ONLY beyond the examples.

**(e) VideoScore2 dimensions** (visual quality; text alignment; physical/common-sense consistency; 1–5, "5 should look
nearly real"). **(f) Video Reality Test** detailed-judgment prompt covers visual realism, human/object authenticity,
plausibility of implied sound, temporal coherence (text not copied; repo not opened).

---

## 2. Checks that are code, not judgement

| Check | Tool / repo (last push) | Output | Published threshold or reference value | Runs where | Evidence it tracks what we want |
|---|---|---|---|---|---|
| Duration, fps, resolution, codec | `ffprobe` (on machine) | numbers | spec of the brief / platform | CPU, < 0.1 s | deterministic |
| Safe areas (captions, logo, CTA inside zones) | geometry vs platform template; OCR/detector boxes | pass/fail | platform safe-zone templates (not fetched today) | CPU | deterministic once boxes are known |
| Loudness / true peak | `ffmpeg -af ebur128=peak=true` (on machine); pyloudnorm (2026-01) | integrated LUFS, LRA, true peak | EBU R128 broadcast −23 LUFS (ffmpeg's TARGET line); streaming deliveries commonly −14 LUFS (our `video-use` skill uses −14) | CPU, **0.21 s** for 10 s (measured) | deterministic |
| Cuts, freezes, black frames | `ffmpeg scdet`, `freezedetect`, `blackdetect` (on machine); PySceneDetect (2026-12-02) | timestamps, scores | scdet threshold ~10 used here; PySceneDetect ContentDetector default | CPU, **0.22 s** each for 10 s 1080p (measured) | deterministic; catches "internal cuts" in a one-take brief and morph-jumps |
| Pack/label text = true text | RapidOCR (2026-12-02) or PaddleOCR (2026-12-03) on product crops | string; score = 1 − Levenshtein/|y| | AdSpark-Bench formula (2026-10-07). Reference: **best models score only 29–34 %** text fidelity (Seedance 2.0 34.31, Kling 3.0 Omni 29.14) | CPU/GPU, light | deterministic once crop is right; **metric itself not human-validated** in AdSpark |
| Product similarity to reference photos | DINOv3 (facebookresearch/dinov3, 2026-11-02) on GroundingDINO+SAM2 crops; key-region (logo) crops; cross-shot before/after each cut | cosine | AdSpark-Bench: Seedance 2.0 subject 63.0, key-region 59.8, cross-shot 95.0; base LTX-2 cross-shot 33.3 | GPU (16 GB fine for ViT-B/L) | used by AdSpark; **not human-validated**; OpenS2V shows uncropped VBench-style similarity is polluted by background → **always crop** |
| Face identity within a shot and across shots | InsightFace ArcFace (deepinsight/insightface, 2026-10-19; buffalo packs non-commercial) or AdaFace (2026-12-02) + RetinaFace | cosine to anchor (first frame / approved still) | no transferable threshold: LocalAI docs ~0.35 (distance) for buffalo_l, a HF pipeline 0.25 similarity — **calibrate on our own pairs** | GPU or CPU | VBench-2.0 Human Identity uses exactly this; model-level agreement 99.46 % with humans (4 models) |
| Lip sync | SyncNet (joonson/syncnet_python, 2026-04) LSE-C / LSE-D; LatentSync's SyncNet | confidence / distance, offset | real footage: LRS2 GT LSE-C 8.25 / LSE-D 6.26; LRS3 7.63 / 6.89 (SyncDiff table); Wav2Lip ReSyncED real 7.05 / 7.77 | GPU light | **Weak**: THEval ρ(LSE-C) = −0.164, ρ(LSE-D) = −0.269 vs human preference; SyncNet fragile to crop/translation (arXiv 2405.04327). Use as a floor for gross desync only |
| Lip sync / mouth naturalness (better) | THEval (Newbyl/THEval, 2026-05-29, Apache-2.0, CVPR 2026 Findings): MediaPipe Face Mesh + Silero VAD | 8 metrics incl. Lip Dynamics, **Silent Lip Stability** (lip movement in silences ≥ 300 ms), Lip-Sync (mouth-openness vs RMS), Head Motion, Eyebrow Dynamics, Mouth/Face Quality | score each vs **real-footage value**: s = 1 − |model − GT|/GT | CPU/GPU light | ρ = 0.870 [0.648, 0.967] with 3,519 pairwise human ratings — **across 17 models**, not per clip |
| Listener mouthing lines | Silent Lip Stability per face (THEval) + active-speaker detection (Light-ASD, MIT, 2025-03; TalkNet-ASD 2023) | per-face speaking score per time | none published for generated video | GPU light | UNTESTED on generated video (ASD is tested on real AVA-ActiveSpeaker) |
| Blink rate / rhythm | MediaPipe Face Mesh (2026-12-02) → eye-aspect-ratio | blinks/min, inter-blink intervals | real humans (Bentivoglio et al. 1997, n = 150): **17/min at rest, 26/min in conversation, 4.5/min reading** | CPU | Norms TESTED on humans; as a detector of "AI eyes" UNTESTED. Needs full frame rate (not 1-fps sampling) |
| Gaze drift / dead eyes | MediaPipe iris landmarks | gaze vector statistics | none | CPU | UNTESTED |
| Temporal flicker / warping | VBench Temporal Flickering; RAFT warping error (princeton-vl/RAFT, 2025-08); ffmpeg `siti` TI | scores | none for "looks filmed" | GPU / CPU (`siti` **18 s** for 10 s 1080p, measured; slow) | HuM-Eval: VBench Time Flickering ρ ≈ 0.05–0.08 with human anatomy/motion ratings → weak as a realism signal |
| "Slow-motion float" / real-time pace | optical-flow magnitude (RAFT); playback-speed estimator of "Seeing Fast and Slow" (arXiv 2604.21931, 2026-04; project page, code not confirmed) | flow magnitude per s; predicted playback speed | none | GPU | The paper shows prompted slow/fast in Wan2.1 gives **similar motion magnitudes** — speed is entangled with appearance; a learned speed estimator exists. As a gate: UNTESTED |
| Human motion plausibility | HuM-Eval (Sapiens-Pose 2B keypoint confidence + GVHMR 3-D jerk + Qwen3-VL-8B yes/no) | anatomy, motion-stability scores | normalised against real-video bounds (ActivityNet, Motion-X++) | GPU (Sapiens 2B + 8B VLM: tight but plausible on 16 GB with FP8 — UNTESTED) | ρ 0.593 (anatomy) / 0.572 (smoothness); no code link found |
| Point-track motion realism | TRAJAN (Google DeepMind, ICML 2025) on BootsTAPIR tracks (google-deepmind/tapnet, 2026-11-02) | reconstruction error per video | none | GPU | "more or equally predictive of human ratings" for realism/motion consistency than alternatives; authors: "there are videos for which no automated metric captures human ratings" |
| Sharpness / over-sharpening | ffmpeg `blurdetect` (**5.4 s**, measured), Laplacian variance; MUSIQ/TOPIQ via IQA-PyTorch (2026-11-28) | blur mean, IQA score | none vs real footage | CPU / GPU | UNTESTED as a realism cue; THEval uses MUSIQ/TOPIQ on mouth/face crops (ρ 0.70–0.77, model level) |
| Skin specular highlights ("shine") | skin mask + highlight-pixel fraction | % | none | CPU | **UNTESTED** — no paper found measuring skin specularity in generated video |
| Colour vs reference grade | `signalstats` (**1.55 s**, measured) / histogram or Lab statistics vs graded reference | stats, distance | none | CPU | **UNTESTED** for "AI colour" |
| Speech = script | Whisper (openai/whisper, 2026-08-31) or faster-whisper | WER / CER | AdSpark-Bench uses Whisper narration CER | GPU/CPU | deterministic given ASR accuracy |
| Voice naturalness | UTMOS / UTMOSv2 (sarulab-speech, 2026-04), DNSMOS, NISQA | predicted MOS | none | GPU light | UTMOS-family best among predictors in challenges, but **system-level**; TTSDS2: of MOS networks "only SQUIM MOS performs well, … 0.57"; correlation drops out of domain |
| Room tone present | `silencedetect` / `astats` noise floor in pauses | dB floor | none | CPU | UNTESTED as a realism cue (practitioners: "audio that is too clean" is a tell — 1stdecember, Gorochow) |

---

## 3. Benchmarks and scorers built for generated video — do they track "looks filmed"?

| Scorer | What it measures | Correlation with humans as reported | Unit of correlation | Offline? |
|---|---|---|---|---|
| **VBench** (Vchitect/VBench, Apache-2.0, pushed 2026-08-21) | 16 dims: subject/background consistency, flicker, motion smoothness, dynamic degree, aesthetic, imaging quality… | high per dimension in its paper | model ranking | yes, GPU |
| **VBench-2.0** (arXiv 2503.21755) | Human Anatomy (ViT anomaly detectors for body/hand/face on YOLO-World crops), Human Identity (RetinaFace + ArcFace vs first frame), Human Clothes (LLaVA-Video-7B QA), physics, commonsense… | Anatomy 95.46 %, Identity 99.46 %, Clothes 90.89 % | **4 models per dimension** | yes |
| same, judged per video by others | — | **HuM-Eval: VBench2 Human Anatomy ρ ≈ 0.05–0.08; TAG-Bench: VBench-2.0 anatomy "< 0.11"** | per video | — |
| **HuM-Eval** (arXiv 2604.25361, 2026-04-28) | anatomy + motion stability + Qwen3-VL prior | ρ 0.593 / 0.572 (best); VMBench 0.50; DOVER 0.45; VideoAlign-MQ 0.35–0.37; VBench motion smoothness 0.27–0.30; **VideoScore (v1) ≈ 0** | per video (stated as Spearman on its bench) | code not found |
| **TAG-Bench** (arXiv 2512.01803) | distance to a learned latent of real human actions | 0.61 action consistency / 0.64 temporal coherence; **CLIP/DINO frame similarity < 0.22** | per video | — |
| **HumanScore** (Stanford, arXiv 2604.20157, rev. 2026-11-03, NeurIPS 2026) | 6 biomechanics metrics, 13 models, 51 motion types | not on the abstract page | — | — |
| **TRAJAN** (arXiv 2505.00209) | point-track autoencoder motion realism | "more or equally predictive" than alternatives | per video | yes |
| **VideoScore2** (TIGER-Lab, MIT) | visual, alignment, physics 1–5 with rationale | in-domain PLCC 60.4; out-of-domain avg 50.4 | per video | yes, 7B (fits 16 GB) |
| **VideoAlign / VideoReward** (Kling, MIT, NeurIPS 2025) | visual quality, motion quality, text alignment reward | own paper: beats prior RMs; HuM-Eval: MQ ρ 0.35–0.37 for human motion | pairwise / per video | yes |
| **Physics-IQ** (WACV 2026) | 396 real 8-s videos, 66 scenarios; compares predicted continuation with real | "broadly align with human judgments, particularly when differences in model quality are substantial" | model level | yes |
| **VideoPhy-2** (ICLR 2026; repo Hritikbansal/videophy, MIT) | action-centric physical commonsense; autoeval model | best generator only 32.6 % joint pass | — | yes |
| **PhyProbe** (NVIDIA, arXiv 2609.38377, NeurIPS 2026) | frozen spatio-temporal encoder + light head → physics-violation score | "strong correlation" (numbers not on the page); "physics violations are entangled with broader quality degradations" | pairwise | project page only |
| **THEval** (talking heads) | 8 landmark/quality metrics vs ground truth | 0.870 | 17 models | yes |
| **AdSpark-Bench** (PKU + JD.com, arXiv 2610.10047, 2026-10-07) | product fidelity (DINOv3, key region, OCR text, cross-shot), temporal, audio (CLAP, Whisper CER), ad effectiveness by **GPT-5.5 as a "potential customer"** | GPT-assisted metrics ρ 0.72–0.86 (100 products, 6 blinded raters); **pixel metrics not validated** | averaged over products, ranking 19 models | data "upon acceptance" |
| **Video-Bench** (CVPR 2025, GPT-4o) | 9 dims via few-shot + chain-of-query | imaging 0.733, aesthetic 0.702, temporal 0.402, motion 0.514 | unclear | yes (HAbench) |

**The lesson for a gate:** most published correlations rank *models*; a gate decides about *one clip*. The per-clip
numbers that exist (HuM-Eval, TAG-Bench) top out around ρ 0.6 for human motion. Nothing found scores "skin reads as
skin" or "this feels filmed" per clip with tested reliability.

---

## 4. AI-video detectors used as an adversary

- **Humans on 2026 generators are at chance.** DF26 (arXiv 2609.07369, 2026-09-07, CTU Prague/UCU; 2,691 five-second
  720p public-speaking clips; Wan 2.6, Veo 3.1, Grok Imagine 1.0, Kling 3.0, Wan 2.2 A14B, HunyuanVideo 1.5, LTX 2.3
  distilled): 232 labelling sessions; **52.6 % correct on fakes**, 76.0 % on reals (24 % of real clips called fake). Per
  generator: Grok Imagine 1.0 76.5, Wan 2.6 75.2, Kling 3.0 58.5, Veo 3.1 47.5, HunyuanVideo 1.5 T2V 42.7, Wan 2.2 I2V
  33.6, **LTX 2.3 distilled I2V 25.2** (humans called it real three times in four).
- **Open detectors fail on them.** Same paper, pooled AUROC: best GenD-PE 69.7; DFD-FCG 48.2; Effort 44.0 (all trained on
  FF++). Retrained on one 2026 generator: 82.3 mean cross-generator. Deepfake-Eval-2024 (arXiv 2503.02857): open
  detectors' AUC dropped ~50 % for video on in-the-wild content; best commercial (anonymised) 82 % accuracy, below
  forensic analysts.
- **Commercial claims (VENDOR).** Sightengine's page: French Ministry of Defence challenge (COMCYBER, AID, AMIAD; results
  2026-11-17; 40,000 unseen videos from 47 platforms/generators): AUC-ROC Sightengine 0.978, Resemble AI 0.941, Hive
  0.929, Storyzy 0.925, Reality Defender 0.878, Label4AI 0.876, TruthScan 0.813, AI or Not 0.800. Their own caveats: new
  generators detected less well for "a few weeks"; "false positives or false negatives". Independent same-set comparison of
  these products: not found.
- **VLMs as detectors:** Veo3.1-Fast fooled reviewers 87 % of the time (VRT). Anthropic's docs: do not use Claude to detect
  synthetic images.
- **Does any production team use "fool the detector" as its realism test?** **Not found** (searched web, X, Reddit).
  1stdecember ("Is That Ad AI?", 2026-10-15, 48 commercials checked against makers' statements) does the opposite: it
  advises against relying on free detector sites, notes SynthID Detector "is not a general AI detector", and finds "you
  usually cannot tell by watching" (52.6–62 % human accuracy across studies).
- **What passing a detector proves and does not (MINE, from the above):** a detector score measures pixel statistics the
  detector learned from older generators; passing it says nothing about whether skin, weight and timing *feel* filmed to
  a viewer — and failing it can come from invisible traces (e.g. generator fingerprints) a viewer never sees. It can be
  used at most as a cheap *tripwire* on the finished film (a sudden jump in score between shots marks the shot to look
  at), never as the realism gate. Platform labelling (Meta "AI info", YouTube auto-labels, TikTok C2PA) runs on metadata
  and internal signals regardless of how real the film looks.

---

## 5. Platform ad-policy checks for AI content (late 2026)

- **Google Ads** — "Updates to AI labeling requirements (July 2026)" (support.google.com/adspolicy/answer/17257106):
  EU, India and New York rules require disclosures/labels on certain AI-generated or edited assets; an "AI label" setting
  rolled out through July; Google may auto-label assets made with its own AI tools. (Search-result summary; page not
  opened in full.)
- **Meta** — auto-detects ads created or edited with third-party AI tools "through industry-standard signals" and applies
  an "AI info" label; photorealistic humans: label next to "Sponsored" (about.fb.com, post dated as summarised, 2026).
- **YouTube** — auto-labels significant photorealistic AI content using internal signals; permanent for content from
  YouTube's own AI tools or C2PA metadata saying fully AI-generated (secondary reports).
- **TikTok** — advertisers must disclose realistic AI content; auto-labels C2PA-credentialed uploads (secondary).
- None of these is a *quality* gate; they are **labelling** gates. The quality gate is ours. (1stdecember delivers "two
  masters", labelled and clean, plus a generation log — §6.1.)

---

## 6. How real production teams gate quality

### 6.1 1stdecember (First December Films, India) — the twelve-point realism gate, verbatim

Source: "How AI Commercials Are Made: The Pipeline, Brief to Master", 1stdecember.com, published 13 October 2026 (saved
copy `r4/pages/b1/05-1stdecember.com.md`, lines 295–312), and the graphic `r6/img/1stdec-realism-gate.png` which I read:

> THE REALISM GATE, AIR INDIA, 2026 — **One wrong behaviour sends the shot back.**
> ✓ Walking · ✓ Hands · ✓ Faces · ✓ Eyes · ✓ Weight · ✓ Background people · ✓ Clothing · ✓ Objects · ✓ Perspective ·
> ✓ Texture · ✓ Light · ✓ Morphing
> **600+** GENERATIONS REVIEWED → **101** SHOTS KEPT, 102 SECONDS

Text: "On Air India every generated shot passed a realism gate: walking, hands, faces, eyes, weight, background people,
clothing, objects, perspective, texture, light and morphing. One wrong behaviour sent it back, however good it looked."

**Where they place it and who decides:**
- After the **image lock** ("every frame approved as a still before it moves; a change before the lock is one image, a
  change after it means regenerating every shot") — the still is the first gate.
- **Not at generation:** "Nothing gets signed off at this stage, on purpose. Generation is production, and a client
  approving clips one at a time is approving a film that does not exist yet."
- **In the edit:** "This is also where most generations die. Every shot is checked against the realism problems a model
  still makes … and one wrong behaviour sends it back however good it looks." Editing begins while generation runs; "the
  next prompt was written for the cut, not for a pretty clip".
- A **taste test** on top of the defect test: "each new shot was tested against six words: rooted, Indian, observed,
  layered, imperfect, human" — against "too much polish": "A frame that looks designed rather than observed reads as AI
  before anyone can say why."
- **Notes sorted by stage** (green: motion, timing, camera → fixed in generation; amber: action, angle, expression → may
  need a new image; red: character, costume, location → back to the image stage).
- Failure list they check on every shot: faces/characters drifting between shots; hands and fine movement (Microsoft
  shot typing close-ups live); product and text accuracy ("Hybrid films shoot the product"); physics and weight (Coca-Cola
  "Wheels looked like they were sliding instead of rolling"); background hallucinations (Svedka: "A dedicated final pass"
  that "cleaned remaining hallucinations"); too much polish.
- Selection ratio: 600+ reviewed → 101 kept (≈ 6:1); published ratios elsewhere 3–5 (Nasravi, board locked first) to
  20–27 (Kalshi).
- Viewers check the **hero object first** (Coca-Cola 2025 comments: mismatched truck wheels, a logo that "glitches right
  at the end"); the most-liked criticism was of AI **voices**. "Budget for choosing, not for prompting."
- Who decides: the director/producer by eye. No automated checker is described.

### 6.2 Agency checklist — Nereo "AI Video Ad QA Checklist: 40 Checks Before You Launch" (updated 2026-08-31)

All 40 checks are human reviewer actions. The AI-artifact block, verbatim (done "during the second pass, silently and
frame by frame, against approved product references"):
25 "Compare product shape, color, material, and scale with approved references." · 26 "Check labels, logos, buttons,
ports, closures, and included parts frame by frame." · 27 "Inspect hands and fingers during every product interaction."
· 28 "Inspect faces, teeth, eyes, hair, jewelry, and lip-sync during motion." · 29 "Check reflections, shadows, contact
points, physics, liquids, and fabric." · 30 "Remove generated text or packaging copy that drifts, flickers, or
misspells." · 31 "Verify the AI voice's pronunciation, pacing, tone, and exact approved wording." · 32 "Confirm the video
does not invent a feature, result, accessory, logo, or endorsement."
Its technical block (checks 1–8: filename/version, resolution/aspect/duration/fps/codec/size, watch end to end, first and
last frames, audio on phone and headphones, captions in safe zones, every placement, thumbnail) is almost entirely
code-checkable.

### 6.3 Automated loops that exist (none with published accuracy)
- **TwelveLabs** generate → QC → "auto-route failures back to the generator" → composite only green clips; **Recurser**
  (TwelveLabs blog): Marengo detection "across 250 checks in 15 categories", Gemini rewrites prompts, Veo 2 regenerates
  until a quality score is met (CLAIM ONLY — no rates).
- **GenViC** (2026-12-02): per-item verifier (Gemini 3 Pro) → accept or regenerate, max two repair rounds. No false
  accept/reject rates.
- **Google Research "AI video co-director"** (2026-09-24): an MLLM judge critiques the *compiled cut* on creative strategy,
  narrative mode, aesthetic archetype; VQQA refines the prompt and regenerates the whole video; no per-shot continuity
  critic described; no human-agreement numbers on the page.
- **ArtiFix** (arXiv 2611.40165, 2026-11-29): localise and inpaint only the flawed region instead of regenerating;
  regenerating with open models was far less faithful (median per-clip FID 141 for Wan2.2 vs 33). Their remark:
  "automated metrics don't reliably capture artifact removal" — they judged with a perceptual study.

### 6.4 What teams deliberately do NOT check
- No sign-off on single generations (1stdecember).
- No creative/taste scoring in the automated QC (TwelveLabs: "Do NOT score creative quality or taste"; Artifact-Bench
  prompt: do not judge on style, sharpness alone, grading or lighting preference).
- Not "is it detectable as AI" — they check behaviours a viewer notices (1stdecember's twelve; Nereo 25–32).

---

## 7. Cost and speed of each check for a 10-s 1080p take

Generation cost to compare against (R1-MODELS.md, prices read 2026-12-03, USD per second of 1080p with audio): Kling 4.0
≈ $0.231/s → **$2.31 a take**; Veo 3.1 $0.40/s → **$4.00**; Seedance 2.5 via Runway $0.68/s → **$6.80**; Gemini Omni 1.2
Flash $0.104/s → $1.04.

| Check | Arithmetic (sources in §1.1 and Gemini pricing page, read 2026-12-03) | Cost per take | Time |
|---|---|---|---|
| Gemini 3.8 Flash, fps 10, default res | 100 frames × 258 + 10 s × 32 audio ≈ 26.1 k input tokens × $0.75/M (intro price to 2026-12-31; $1.50/M from 2027-01-01) + ~1.5 k output × $3.75/M | **≈ $0.025** (2027: ≈ $0.05) | seconds (not measured) |
| Gemini 3.8 Flash, fps 24 | 240 × 258 + 320 ≈ 62.2 k → $0.047 + output | ≈ $0.05 (2027: ≈ $0.10) | seconds |
| Gemini 4 Carbon, fps 10 | 26.1 k × $4.00/M + ~2 k × $20/M | ≈ $0.14 | — |
| Gemini 4 Carbon, fps 24 | 62.2 k × $4/M + 2 k × $20/M | ≈ $0.29 | — |
| Gemini 4 Hydrogen | $1.50/M in, $7.50/M out; **free tier available** (free-tier data used to improve products — confidentiality issue for client work) | ≈ $0.04–0.10 | — |
| Claude Opus 5.5, 20 full frames (2 fps) | 20 × 2,691 = 53.8 k × $4/M (doc's example price) | ≈ $0.22 input (+ output, price not read) | — |
| Claude, 4 face/hand crops at 512×512 per second-of-interest | 19 × 19 = 361 tokens each | < $0.01 | — |
| ffmpeg file spec + loudness + cuts + freezes + black | measured on this machine (24 cores, filters single-threaded) | $0 | **ebur128 0.21 s; scdet 0.22 s; freezedetect 0.22 s; signalstats 1.55 s; blurdetect 5.4 s; siti 18 s** |
| Embedding checks (ArcFace, DINOv3, OCR, MediaPipe) | not installed, not measured; no per-clip timing published | $0 (local) | **UNTESTED** (expected seconds on a 16 GB GPU — MINE) |
| Local Qwen3-VL-8B pass | 16 GB card fits FP8; benchmark value low (Artifact-Bench ~chance) | $0 | UNTESTED |

So a full automated pass is **1–10 % of one take's price**. The expensive part is decisions: Artifact-Bench pairwise at
chance means a VLM "pick the most real take" step would throw away good takes at random — that is the cost to avoid.

---

## 8. TABLE A — defect → best available check → reliability as tested

| Defect | Best check | Code or VLM | Tool | Reliability as tested (source) | Runs where | Cost / 10-s take |
|---|---|---|---|---|---|---|
| Wrong duration, fps, resolution, codec | spec compare | code | ffprobe | deterministic | CPU | ~0 s, $0 |
| Loudness / peaks | EBU R128 scan | code | ffmpeg ebur128 | deterministic | CPU | 0.21 s measured |
| Unwanted cut / jump inside a one-take shot; frozen or black frames | scene-change / freeze / black detection | code | ffmpeg scdet, freezedetect, blackdetect; PySceneDetect | deterministic detection; threshold UNTESTED on generated morph-jumps | CPU | ~0.7 s measured |
| Pack / label text wrong | OCR vs true string, 1 − edit distance | code | RapidOCR / PaddleOCR on product crops | formula used in AdSpark-Bench (2026-10); metric not human-validated; leading models only 29–34 % text fidelity | CPU/GPU | UNTESTED time, $0 |
| Product shape / colour / logo drift vs reference | DINOv3 similarity on cropped product and key regions; cross-shot before/after cuts | code | DINOv3 + GroundingDINO + SAM2 | used in AdSpark-Bench; **not human-validated**; crop needed (OpenS2V) | GPU 16 GB | UNTESTED time |
| Identity drift within/between shots | face embedding vs approved still | code | ArcFace (InsightFace) / AdaFace | VBench-2.0 Human Identity 99.46 % agreement — **4-model level**; threshold must be calibrated (published values conflict: 0.25–0.4) | GPU/CPU | UNTESTED time |
| Speech ≠ script | ASR + CER/WER | code | Whisper | ASR-limited; used in AdSpark-Bench | GPU/CPU | UNTESTED time |
| Gross lip desync | offset / confidence | code | SyncNet (LSE-C/D) | **weak**: ρ −0.16 / −0.27 vs human preference (THEval); reference real values LSE-C ≈ 7–8.3 | GPU | UNTESTED time |
| Mouth naturalness, mouth moving in silence | lip dynamics + silent-lip stability vs real-footage stats | code | THEval (MediaPipe + Silero VAD) | ρ 0.40–0.48 per metric, 0.87 combined — **17-model level** | CPU/GPU | UNTESTED time |
| Listener mouthing lines | per-face silent-lip + active-speaker detection | code | THEval metric + Light-ASD | **UNTESTED** on generated video | GPU light | — |
| TTS over a closed mouth | lip-sync field schema | VLM | Pegasus 1.5 (or Gemini) | CLAIM ONLY (one shown example, TwelveLabs 2026-07) | cloud | not published |
| Blink rhythm unnatural | blink count/intervals vs human norms (17/min rest, 26/min talking) | code | MediaPipe EAR | norms TESTED on humans (Bentivoglio 1997); as AI detector **UNTESTED** | CPU | UNTESTED time |
| Dead / drifting eyes | gaze statistics | code | MediaPipe iris | **UNTESTED** | CPU | — |
| Waxy / plastic skin, sheen | — | VLM on face crops (MINE) or code highlight fraction | — | **UNTESTED** (Artifact-Bench has "Oversmoothing", no per-category score published; no specular metric found) | — | — |
| Floaty motion, missing weight, human motion | pose + 3-D jerk + VLM prior | code + small VLM | HuM-Eval recipe (Sapiens, GVHMR, Qwen3-VL-8B) | ρ ≈ 0.57–0.59 per video (HuM-Eval 2026-04); TAG-Bench 0.61–0.64; VBench-2 anatomy ≈ 0.05–0.11 | GPU (fit on 16 GB UNTESTED) | UNTESTED time |
| Slow-motion pace | flow magnitude / playback-speed estimator | code | RAFT; "Seeing Fast and Slow" model | **UNTESTED** as gate | GPU | — |
| General motion inconsistency | point-track reconstruction error | code | TRAJAN + BootsTAPIR | "more or equally predictive" than alternatives (ICML 2025); authors: no metric captures all | GPU | — |
| Physics violations | physics score | code (learned) | PhyProbe / VideoPhy-2 autoeval | "strong correlation" claimed, numbers not read; VideoScore2: frontier VLM PLCC 18–26 | GPU / project page | — |
| Hand–object contact failure | — | VLM on hand crops at ≥ 10 fps (MINE) | Gemini | **UNTESTED** (Artifact-Bench categories exist, no numbers) | cloud | ≈ $0.03 |
| Continuity: wardrobe, props, count, setting, light mood vs brief | per-item yes/no rubric | VLM | Gemini (GenViC rubric) | **no agreement numbers** (GenViC 2026-12); UVE: aspect descriptions + yes/no help | cloud | ≈ $0.03 |
| Brief compliance (subject, action, setting) | verdict schema | VLM | Pegasus / Gemini | CLAIM ONLY (examples shown) | cloud | ≈ $0.03 |
| "Does it look real?" overall | — | VLM | Gemini 3.1 Pro | 74.0 % real-vs-AI, **48.6 % pairwise (chance)**, 9.8 % artifact naming vs humans 93.6/86.4/80.3 (Artifact-Bench 2026-05); lenient (VRT) | cloud | — |
| Locate an artifact in time | — | trained small VLM | DeeptraceReward 7B | time-distance 21.9 vs ≈ 100 for GPT-5/Gemini 2.5 Pro (NeurIPS 2025, older generators) | GPU 16 GB (7B) | UNTESTED time |
| "AI colour" | colour stats vs graded reference | code | signalstats / Lab histograms | **UNTESTED** | CPU | 1.55 s measured (signalstats) |
| Over-sharpening | blur / IQA vs real-footage stats | code | blurdetect, MUSIQ/TOPIQ | **UNTESTED** as realism cue | CPU/GPU | 5.4 s measured (blurdetect) |
| Voice unnatural | MOS predictor | code | UTMOS/UTMOSv2 | system-level only; out-of-domain drop (TTSDS2, VoiceMOS) | GPU light | UNTESTED time |
| Too-clean audio / no room tone | noise floor in pauses | code | silencedetect / astats | **UNTESTED** | CPU | <1 s (expected) |
| Detectable as AI | detector score | code (vendor) | Sightengine / Hive | VENDOR 0.93–0.98 AUC; open detectors ≤ 69.7 AUROC on 2026 generators (DF26); not a realism measure | cloud | price not published |

## 9. TABLE B — the lightest gate the evidence supports, at three moments

What the sources show working is marked **[SOURCE]**; my additions are marked **[MINE]**.

| Moment | What runs | Who decides | Evidence |
|---|---|---|---|
| **Start still, before it moves** | (1) Product: DINOv3 similarity to the reference photos on crops + OCR of pack text against the true string — reject on text mismatch [SOURCE: AdSpark-Bench metrics; threshold MINE, calibrated on approved stills]. (2) Face: ArcFace vs the approved casting still [SOURCE: VBench-2.0 method; threshold MINE]. (3) The still is **locked by eye** before any motion [SOURCE: 1stdecember image lock; red notes go back here]. (4) A VLM may answer the brief checklist (wardrobe, props, setting) yes/no per item [SOURCE: GenViC rubric pattern; no accuracy published]. | Code rejects floor defects silently; the director's eye locks the still (for us: the lead/art seat, and the CEO only for the casting/look lock he wants to see) [MINE] | Changing a still is "one image"; after lock it "means regenerating every shot" (1stdecember) |
| **A generated take** | (1) File spec, cuts/freezes/black, loudness — ffmpeg, < 1 s [SOURCE: measured here]. (2) Same product/text/face checks on sampled frames + cross-shot before/after cuts [SOURCE: AdSpark cross-shot; VBench-2.0 identity]. (3) Speech = script (Whisper CER) [SOURCE: AdSpark]. (4) VLM checklist: brief items + lip-sync fields + timestamped defect list at **≥ 10 fps**, yes/no per item with descriptions, order swapped if comparing [SOURCE: TwelveLabs schema, GenViC items, UVE how-to-ask, in-house fps test]. (5) **No VLM "is this realistic / which take is best" decision** — the evidence puts it at chance [SOURCE: Artifact-Bench PVRC, UVE]. (6) Takes are **not signed off** individually [SOURCE: 1stdecember]. | Code + VLM only **reject floor defects and brief misses** and route them back with a timestamp; everything that passes goes to the edit as a candidate [MINE, after TwelveLabs routing] | ≈ $0.03–0.3 per take vs $1–7 to generate; avoid false rejects by keeping VLM to factual questions [MINE] |
| **The finished film** | (1) The twelve-point realism gate on every shot — walking, hands, faces, eyes, weight, background people, clothing, objects, perspective, texture, light, morphing; one wrong behaviour sends it back [SOURCE: 1stdecember]. (2) Six-word taste test against "too much polish" [SOURCE: 1stdecember]. (3) Technical/delivery block (Nereo 1–8; loudness; safe areas; captions) by code [SOURCE: Nereo list; code MINE]. (4) Product truth frame by frame against references (Nereo 25–32) — code pre-marks the frames to look at [SOURCE: Nereo; pre-marking MINE]. (5) Disclosure/label plan, two masters, generation log [SOURCE: 1stdecember; platform policies]. (6) Optional: a detector run only as a tripwire for an outlier shot, never as a pass mark [MINE]. | The human eye — in our holding, **the CEO looks at the finished film** (his order: he looks at finished work, not every take). Before it reaches him, the lead looks through the twelve points with the code's pre-marks [MINE] | Human experts 86–94 % vs best VLM 49–74 % on realism tasks (Artifact-Bench); viewers near chance at telling AI ads apart (DF26, 1stdecember) — the bar is the eye of someone who knows what to look for |

**Calibration** [MINE]: the CEO's one accepted and two rejected 10-s trials (COMMON.md) are the first anchors — run every
code metric on all three, store the values, and set each threshold so the accepted one passes and the defects that made
him reject the others are caught; add each later accept/reject he gives. Video-Bench shows examples raise agreement
(0.561 → 0.620; more shots better), and THEval shows that "distance from real-footage statistics" is the form of metric
that tracks human preference.

---

## 10. What I could not confirm

- **Gemini 4** (Carbon/Neon/Hydrogen/Argon) on any artifact or realism benchmark — none published that I found; the best
  measured Gemini is 3.1 Pro (Artifact-Bench) and 3 Pro (VRT).
- **Per-category** VLM accuracy for skin, eyes, hands (Artifact-Bench's per-type table is in figures/appendix not read).
- **DeeptraceReward code repo** (404 on GitHub for the named path); weights on HF exist.
- **AdSpark-Bench pixel metrics' human validation** — only the GPT-judged metrics were validated.
- **HuM-Eval, TAG-Bench, HumanScore code**; **PhyProbe numbers**; **VideoAlign's own accuracy table**.
- **OpenAI official docs on video input** (only community/GitHub evidence read).
- **Claude Opus 5.5 output price** (only the doc's $4/M input example read).
- **Any per-clip timing** for ArcFace/DINOv3/MediaPipe/OCR passes (nothing installed; nothing published).
- **Any production team using detectors as a realism test** — not found.
- **Any measured specular-highlight, gaze or "AI colour" metric** — not found.
- **The Video Reality Test detailed prompt text, TwelveLabs full prompt pack, Recurser's 250 checks** — not opened
  (repos/demo pages not fetched).
- Videos: none watched for this piece.
