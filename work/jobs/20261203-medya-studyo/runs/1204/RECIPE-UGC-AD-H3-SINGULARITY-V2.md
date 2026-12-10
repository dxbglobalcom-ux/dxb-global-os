# The UGC ad recipe on our own machine — MiniMax H3 Singularity v2 (21 GB) + ChatGPT reference images

The way the burger ad of 2026-12-04 was made. He passed it on his phone the same evening ("Bu burger … gerçekten kabul
edilebilir seviyede … okeyliyorum … bu yöntemi ve bu sistemi … bir kenara yazın, koyun"); his look on the big screen is
still to come. Ledger: `ugc-burger-h3-int8-passed-on-phone-2026-12-04`. Measured results: `RESULTS.md` (this folder).

## 1. The prompt
- Start from a prompt that already made a published ad (the 75 MakeUGC prompts with their videos:
  `watch/makeugc/x-prompts-made-on-makeugc.jsonl`). Keep it word for word; the only change is the reference tokens:
  the person → `@[Image 1]`, the product → `@[Image 2]`.
- Under 15 s per pass (the engine's trained range is 124–362 frames at 24 fps). A longer ad is cut into 15 s parts on its
  own shot boundaries, each part keeping the prompt's header, voice, audio and negative sections, and joined afterwards.
- From aiseek's method, added when the prompt lacks it: the first line `Create a photorealistic … video with an f/16
  aperture look and deep depth of field.` and one sentence binding Image 1 to face, hair **and the outfit by name**.
  No skin-texture words.
- Seen on the burger: the engine burns captions and reads on-screen text aloud unless told otherwise — add
  `No subtitles or captions; the end card text is shown, never spoken.` when the prompt has an end card.

## 2. The reference images — ChatGPT, never Flux (his word, 2026-12-04)
In his ChatGPT (Chrome), one chat per image, then downloaded at full size (1536×1024 PNG):
- Character sheet, aiseek's wording: *"a three-panel character sheet in one landscape image, aspect ratio exactly 3:2 …
  one close-up from the neck up, one full-body back view, and one full-body front view. In the front view, the head must
  be completely excluded. Character: … Outfit: … The image must be photorealistic, with detailed, matte skin. Apply a
  Kodak Portra film look. The skin should have no shine and should include subtle natural imperfections."*
  The outfit covers arms and body (the holding's principle).
- Product: *"a photorealistic product photograph, landscape, aspect ratio exactly 3:2 … No text, no logo, no brand name
  anywhere."*

## 3. The engine (ComfyUI v0.47.2 on the office RTX 5060 Ti 16 GB, 30 GB RAM)
Runner: `run_h3.py` (this folder, on disk). The graph, aiseek's one pass:
`UNETLoader Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` → `LoraLoaderModelOnly
minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16` @ 1.0 → `LoraLoaderModelOnly minimax-h3-facial-realism-closeup-cp2000`
@ 1.0 → `SamplerCustomAdvanced` (RandomNoise · `BasicGuider` cfg 1 · `KSamplerSelect euler` · `BasicScheduler beta`, 10
steps, denoise 1.0); text encoder `qwen3vl_32b_minimax_h3_nvfp4_awq` (type `minimax`); `MiniMaxH3ReferenceToVideo`
with `ref_image_size max`, Image 1 = sheet, Image 2 = product; 1248×704; `VAEDecode` + `VAEDecodeAudio` →
`VHS_VideoCombine` 24 fps, h264, crf 10. The voice is H3's own.
Example: `run_h3.py --prompt p3-burger.txt --ref refs/…-sheet.png --ref refs/…-product.png --unet
Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors --w 1248 --h 704 --seconds 15`.
Cost on this card: ≈ 32 min per 15 s; ComfyUI holds ≈ 25 GB RAM. Start only at RAM + free swap ≥ 30 GB.

## 4. Traps met on this machine (2026-12-04)
- One job per ComfyUI process: the next job in the same process died with a CUDA illegal memory access out of
  comfy-aimdo 0.6.0 — restart the service before each job (`coffee-seq.sh` does it).
- A long prompt (≈ 6,600 characters) crashed sage attention (Triton illegal memory access) at the first step: add
  `--attn 'pytorch attention'` (core `ModelAttentionBackend`, per run; the server's sage default stays). Slower:
  ≈ 6 min for the first step.
- Claude Code may stop a waiting background command under memory pressure; the ComfyUI job itself goes on — check
  `/queue` and `/history` before re-queueing.

## 5. Checking a take before it goes to him
**The logic check comes first, and nothing reaches him without it** (missed on 2026-12-04: water poured into a cup that
already held coffee, espresso running into a cup already full, a third arm for a moment in the last shots, the product's
use rushed — he found them, the lead had checked only lines and shot order). Watch it as a viewer first, with or without an original
(his word: "karşılaştırma olmasa bile … kendiniz görsel olarak izlemeniz lazım"): four frames a second at full size, each
action's start, middle and end seen — one frame per 1.5 s is not watching; and a second eye in motion, the Gemini API at
fps 10 (key in `~/.config/dxb/.env.daemon`). Then, where an original exists, every shot ours beside theirs:
- **State before and after:** what each container holds before the action and after it (empty → full, closed → open);
  an action that finds its result already there is a fault.
- **Bodies and objects:** two arms, five fingers, one product, one cup; nothing appears, doubles or vanishes.
- **Product and its use:** the same product shape from shot to shot; it is used the way theirs is used.
- **Pace:** each action's seconds measured on both videos; ours markedly shorter = rushed, the shot is redone.
Faults found go to him named with their second, before he finds them.
The check delivers its findings as a page he opens on the phone: one frame per fault with a red box on it and the
second written, most serious first (he liked this form, 2026-12-04: "bu şekilde bulmak, kırmızıya alma falan
beğendim. Gerçekten önemli."). The first blind run (an Opus at high, told nothing of his faults) found the full cup and
the water into coffee but missed the third arm in the last shots — it had opened hands at full size only at 7.75–11.75 s:
**count arms and hands on every second, the last shots included.** Facial expression notes (a frown on a sip) are not
faults he counts.
One frame per second in a sheet, full-size frames where a beat happens, whisper word timings against the prompt's
lines, ffprobe scene cuts against the prompt's shots; their published video beside ours, the beat table, the defects
named. Shown as a page he opens on his phone (an artifact), clips re-encoded for the phone.

## 6. The kit's road — still first, then motion (FL2VA), measured 2026-12-04 night (`RESULTS.md` run 5)
@traqscales' kit (`../../watch/traqscales/NOTES.md`) run on our machine. Its five rules, now part of this recipe:
approve every still at full size before motion; one simple action per clip; a propped, still camera; the product at
its real size with shape and label named as fixed; real product footage or a composite where the shape will not hold.
- **Engine:** `/home/dxb/tools/h3/workflow.py` (fl2va fp8, fl2v 4-step 768p turbo LoRA at 8 steps), driven by
  `traq/run_fl2va.py`; 9:16 704×1248; 10 s ≈ 15 min, 4.5 s ≈ 5 min. A talking shot takes the same still as first and
  last frame; an action takes its start and end as two stills (the last made as an edit of the first in the same chat).
- **One voice:** the presenter's take carries the whole sound; the product cutaway is cut over it, so the voice never
  changes between clips.
- **No ellipsis in a spoken line:** "stand... and" made the model fill the pause with an unscripted mumble on two seeds;
  write commas, and add "he says only these words … no humming, no filler sounds, no other words".
- **The first picture matches the first line:** a hook line about the problem needs the problem in the picture.
- **Every spoken product claim is checked** like a fact — "right at eye level" was written to fill seconds and is not
  true of a desk stand.
- **A black glossy screen picks up a face reflection** (two seeds, prompt told otherwise): composite the product, or
  show it in a way that has no dark mirror.
- **Cut points come from loudness**, not whisper's word times (0.3–0.5 s early on H3's voice).
