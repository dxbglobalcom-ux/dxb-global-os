# 2026-12-04 — his two runs on the local Singularity v2 (Opus 5.5 lead at high, session c9cf7581)

Graph: aiseek's "Super Realistic" workflow (`watch/h3-luma/SINGULARITY-V2.md` §3.1) sized for the office card —
`Minimax-h3-Singularity-ref2va-v2-Pruned-Q4_K_M.gguf` (UnetLoaderGGUF) → turbo ref2v 4-step v0.1 @ 1.0 →
facial-realism close-up cp2000 @ 1.0; text encoder `qwen3vl_32b_minimax_h3_nvfp4_awq`; one SamplerCustomAdvanced pass,
euler, beta, 10 steps, denoise 1.0, BasicGuider (cfg 1); ref_image_size max; 1120×640 (0.72 MP, 16:9); VHS 24 fps crf 10.
Runner: `run_h3.py` (this folder). Outputs: `/home/dxb/tools/ComfyUI/output/dxb-1204/`.
RAM before the first run: 19 GB available + 15 GB free swap = 34 GB (the floor is 30).

## Run 1 — MakeUGC's published prompt, unchanged except two sentences (`p1-makeugc-jumprope.txt`, `p1-CHANGES.md`)
Source: YourAlphaMom, x.com status 2122401762636132653, "Made with Seedance 2.5 on @makeugc (native 15-second video,
no editing)". Their file: `theirs/2122399972817559553.mp4` (1920×1080, 60 fps, 15.09 s).
Ours: `p1-jumprope-s20261204_00001-audio.mp4`, text only (no reference image), seed 20261204, 362 frames (15.08 s),
**28.7 minutes** on the RTX 5060 Ti 16 GB.

Spoken lines (whisper small, word timing):

| Line in the prompt | Prompt's time | Theirs | Ours |
|---|---|---|---|
| "This looks easy." | 0–2 s | 0.0–1.1 | 0.0–0.9 |
| "Okay. Rude." | 7–9 s | 7.8–9.1 | 7.1–8.5 |
| "Still counts." | 11.5–15 s | 14.1–14.8 | 14.2–14.7 |

Shots (hard cuts by ffprobe scene > 0.2 — theirs 1.57 / 4.65 / 6.23 / 11.28; ours 3.29 / 5.25 / 6.83):

| # | The prompt asks | Theirs | Ours |
|---|---|---|---|
| 1 | 0–2 s arm's-length selfie, both rope handles in the free hand, "This looks easy." | yes (0–1.6) | yes (0–3.3); a handle-pair held up to the lens |
| 2 | 2–5 s propped camera, full body, small two-foot hops, bottle at the frame edge | yes | yes (3.3–5.25); bottle at the edge; she hops on alternate feet, not two-foot |
| 3 | 5–7 s crop on lower legs, socks, rope under the feet | yes | yes (5.25–6.8); rope beside her feet rather than under them |
| 4 | 7–9 s rope catches the toes, stops, "Okay. Rude." | yes | yes (6.8–); she stops, slack rope, line said |
| 5 | 9–11.5 s jump cut, crouched by the bench, rope down, picks the bottle, flips the spout | yes (cut at 11.3) | partly: no cut — one continuous move; she bends over standing, rope handles still in hand, then sits by the bench and opens the cap |
| 6 | 11.5–15 s one sip, swallow, "Still counts.", half-smile | yes (as a selfie, which the prompt did not ask) | yes, camera stays propped as asked |

The lead's eye on ours at full size: the order of every beat and all three lines hold; the asked DV-tape softness is
missing (sharp, clean digital — theirs misses it too); skin glossy with heavy glam make-up (the prompt asks for "glowing
skin with a light sweat sheen, glossy lips, soft glam makeup"); the face drifts between shots (text only, no reference);
hands, rope handles and the bottle hold shape; no extra limbs seen in the 1-per-second sheet.
**Reading for his question:** the published prompt is real — on another engine (H3, not Seedance) it plays the same
beats in the same order with the same words on the clock.

## Run 2 — our ad in aiseek's method (`p2-ad-tumbler.txt`, reference `ref-sheet-s13-headless.png`)
Character sheet: Flux Krea dev, local, three seeds (11, 12, 13) of `sheet-prompt.txt`; seed 13 chosen (the most natural
face, front and close-up agree); the head in the front panel painted out, as aiseek's recipe asks ("In the front view,
the head must be completely excluded").
Ours: `p2-tumbler-s20261204_00001-audio.mp4`, seed 20261204, 243 frames (10.13 s), **17.7 minutes**.

| The prompt asks | Ours |
|---|---|
| 0–2 s lifts the empty tumbler beside her face, "Okay, this is my new favourite thing." | yes, words 0.0–2.0 |
| 2–6 s pours tea into the tumbler, steam, lid on with a click, "It keeps my tea hot until lunch. Actually hot." | yes, words 3.6–6.8; the stream lands in the tumbler, the lid goes on; the teapot's level does not drop after the pour |
| 6–10 s sip with both hands, satisfied breath, "Yeah. Worth it." | yes, sip ≈ 8 s, words 8.6–9.8; the nod does not fit before the end |
| one continuous take, no logo or text, no extra hands | holds (no cut found by ffprobe scene > 0.2) |

The lead's eye at full size: kitchen, light, the knit and the hands read as filmed; identity and outfit follow the sheet;
freckles render as dark dots up close; the open-mouthed surprise at 6.4 s is over-played; the teapot level is the one
continuity slip a careful eye catches.

Shown to him: `~/Desktop/Stüdyo Denemeleri 2026-12-04/index.html` (both clips, theirs behind a click, the beat tables),
opened in his Chrome 11:27. Not accepted until he looks (LAW B).

## ComfyUI updated on his word (11:45, "Config niye güncellenmedi? Onu güncelleyin")
- 0.34.0 (commit 8a33128) → **v0.47.2** (99f408ea), `uv pip install -r requirements.txt` in its venv: frontend 1.51.9 → 1.59.15,
  comfy-kitchen 0.2.31 → 0.2.42, comfy-aimdo 0.4.15 → 0.6.0, templates and docs; torch 2.13.0+cu130 untouched.
  Rollback: `/home/dxb/tools/h3/rollback-2026-12-04/` (the old commit, the venv's package list, the five node packs' commits).
- `/object_info` now has `BlockSparseAttention` (The AI Brief's board needs it), and still `UnetLoaderGGUF`,
  `CLIPLoaderGGUF`, `MiniMaxH3ReferenceToVideo`, `VHS_VideoCombine`, `PrimitiveFloat`, `ComfyMathExpression`.
- The H3 set-up still runs: a 3 s smoke clip (Q4 GGUF, 640×384, 6 steps) in 1.3 min, picture clean, line heard as written.
- The AI Brief's board, copy `watch/h3-luma/workflow/…_EN-dxb.json` (also in ComfyUI's workflow list as "The AI Brief H3
  DualSampling (DxB)"): `easy float` → core `PrimitiveFloat` (Resolution Multiplier 1.25); the video VAE's Windows path
  `Minimax\…` → `minimax_h3_video_vae_fp16.safetensors`. Every model file it names is on disk; the only node types not in
  `/object_info` are `SetNode`/`GetNode` (KJNodes' front-end nodes) and `MarkdownNote`. Not run yet.

## Afternoon, his second order (17:40): two more MakeUGC ads, sheets from ChatGPT (no Flux), the 21 GB model
His words: "Flux'ı kullanmayacaksınız… ChatGPT'ye yaptırın… Karakter kartını… 2 tane daha video… 15 saniyelik… Make
UGC'den… hazır… çalışanlardan… 2 tane güzel reklam… Bu 21 GB'lık… Belki çalışır. Çalışmazsa tek tek… onların hazır
promptlarına bakalım… gerçekten çıkartıyor mu?" and later "mükemmelleştirmek için bir şeyler koymak istiyorsan onları da
ekleyebilirsin". No street-interview prompt is among the 75 collected.
Images: ChatGPT (his Chrome, four chats), aiseek's sheet recipe — `refs/dxb1204-coffee-sheet.png`,
`refs/dxb1204-espresso-product.png`, `refs/dxb1204-burger-sheet.png`, `refs/dxb1204-burger-product.png` (1536×1024 each).
Model: `Minimax-h3_Singularity_ref2va_v2_pruned_int8.safetensors` (21 GB, UNETLoader), 1248×704, 362 frames, same LoRAs
and sampler as the morning. It runs on the 16 GB card, holding 25 GB of RAM (peak 25.6 GB + 4.9 GB swap).

### Run 3 — Burger Night (Just_sharon7, status 2112510453436084719, 24 k views), `p3-burger.txt`, `p3-CHANGES.md`
Theirs: `theirs/2112510031614939136.mp4` (1280×720, 15.1 s). Ours: `p3-burger-int8_00001-audio.mp4`, ≈ 32 min (17:55–18:27).
Lines (whisper): theirs "Burger night!" 0.6 · "Mmm, okay, that's incredible." 7.8 · "You need this." 14.2;
ours "Burger night." 0.0 · "Okay, that's incredible." 4.3 · "You need this." 11.3 · then a garbled reading of the
overlay text at 12.7.
Beats: selfie with the box, box opened, burger close-up, both hands lift it with the cheese running, the bite, the
reaction line, fries b-roll, the toast "You need this", the end card "burger cravings = solved" — all present in order.
Defects: captions burned in that the prompt never asked for; the overlay sentence spoken aloud as nonsense; a strawberry
in place of the 🍔; at 0 s the burger is already in her hand before the box is opened. Hands, cheese, light and the face
read as filmed. Theirs: a pink-wigged doll-like character, very long decorated nails, its fries shot shows two
bear-shaped buns the prompt never asked for.
ComfyUI aborted (core dump) right after this run, while loading the next queued job; systemd restarted it and the two
queued coffee jobs were lost. The coffee parts now run one at a time with `/free` before each (`coffee-seq.sh`).

### Run 4 — The Morning Coffee Fix, 30 s (Just_sharon7, status 2114344359600566303, 58.7 k views), `p4-CHANGES.md`
Theirs: `theirs/2114320710311251968.mp4` (1280×720, 30.1 s). Ours: `p4a-coffee-int8_00001-audio.mp4` +
`p4b-coffee-int8_00001-audio.mp4` joined end to end with ffmpeg → `p4-coffee-int8-joined.mp4` (30.17 s); 62.0 + 62.3 min
(pytorch attention, each in a fresh ComfyUI process).
Lines (whisper small), theirs · ours: "Okay, I seriously need coffee." 0.6 · 0.0 — "But honestly, this little thing" 2.8 ·
2.7 — "it's been saving my mornings" 5.1 · 4.3 — "Just add your coffee, super easy" 6.5 · 6.0 — "A little hot water, and
that's pretty much it" 9.4 · 9.4 — "Okay, watch this" 12.1 · 10.4 — "Oh, look at that" 15.7 · 16.2 — "Mm, that's actually
so good" 19.6 · 19.8 — "And I don't even have to leave my kitchen" 21.9 · 22.1 — "Yeah, I'm keeping this" 24.4 · 25.0 —
"Morning officially saved" 27.5 · 27.6.
Shots (one frame per 1.5 s): all ten in order — sleepy hand through hair, product picked up and shown, grounds added,
water poured, button pressed, espresso macro with crema, first sip, leaning with the cup, product close-up with her hand
taking the cup, cup and machine in hand with a nod. The join at 15 s falls on the prompt's own cut (button → pour).
Defect seen: the machine's shape drifts between shots, most when she holds it in the last shot.
Shown: the same phone page, section 4 (theirs behind a click: a low-cut top), 20:40.

### Blind watch of the coffee ad (his order, 21:10: an Opus at high, told nothing of the faults he found, no original)
Opus 5.5 · high helper, 121 frames (4 fps) in order, 18 at full size, whisper, audio levels; 12 faults with a marked
frame each (page section "Kahve reklamı — kör kontrol"; images in the session scratch `blind/marked/`):
clear — cup already full 0–6 s before anything is made; one product as three machines (4.25 / 24.5 / 28.5 s); the "hot
water" amber and the water chamber already brown (8–9 s); she sips at 14.75 s, then the espresso is first poured from
15 s (the join of the two parts); coffee keeps pouring with no cup under it (14.5 s); dripping onto the empty tray beside
the full cup (25 s); the kitchen changes after 22 s; a black coffee chamber that belongs to no machine (7 s).
likely — grounds heap in half a second (6.75–7.5 s); a frown that reads as disgust on the sip (19.5 s); white bars
through the cup (19–20, 27, 30 s); silent brewing 11.5–16 s (from levels, not listened to).
Of the faults he named: the full cup and the water into coffee are found; the rushed use is found in part (the
half-second fill); the third arm he saw in the last shots is NOT in its list — it checked hands at full size only at
7.75–11.75 s. Verdict: "would a careful viewer accept it as filmed? No."

## Run 5 — a 10 s product ad by @traqscales' kit (his word, 21:40), the FL2VA road (`traq/`)

The kit's own worked example, a folding phone desk stand; 9:16 at 704×1248. Four stills from ChatGPT in his Chrome
(`traq/s1…s4-*.txt` → `traq/stills/`, 941×1672): product; presenter (a fictional man, long sleeves); the cutaway's first
frame (hand holding the phone above the stand) and last frame (phone seated, hand letting go, an edit in the same chat).
Each looked at full size before motion. Engine: `/home/dxb/tools/h3/workflow.py` build() through `traq/run_fl2va.py` —
fl2va fp8, the fl2v 4-step 768p turbo LoRA at 8 steps, SigmaShift 12/3, euler/simple, cfg 1, one job per process.

| Take | First / last frame | Seconds | Minutes | Result |
|---|---|---|---|---|
| A (seed 20261204) | presenter / same | 10.125 | 14.8 | picture clean; an unscripted mumble 5.46–6.90 s ("I don't know garming from in our region") |
| A2 (seed 77) | same | 10.125 | 14.8 | picture clean; 5.0–6.9 s filled with undecoded voice at the same place |
| A3 (`clipA3-presenter.txt`) | same | 10.125 | 15.0 | **clean**: every word in order, breaths only between phrases |
| B (seed 20261204) | held above / seated | 4.458 | 5.3 | lands at 1.5 s, five fingers every second; a face reflection on the black screen 1.5–1.9 s while the phone is still |
| B2 (seed 78, "no person reflected") | same | 4.458 | 5.3 | the reflection moved to 0.7–1.5 s, longer — B kept |

Cause of the mumble, measured on two seeds: the spoken line's "stand... and" — the model fills the ellipsis with voice.
A3 removed it and lengthened the line to fill 10 s, plus "only these words, no filler sounds".

Edit `traq/edit/edit-v3.sh` → `traq/out/traq-desk-stand-v3.mp4` (10.125 s): B 0.2–1.2 as the visual hook (the phone
coming down, cut before it lands) | A3 1.0–3.8 | B 1.2–4.45 | A3 7.05–10.125; A3's sound uncut (lips in sync); captions
placed off the product and face; "AI-generated ad" label (the kit's rule); −14 LUFS.

Check (recipe §5): 4 fps frames with hands counted every second; whisper (its word times run 0.3–0.5 s early on H3's
voice — cut points taken from loudness); Gemini 3.8 Flash at fps 10 (`traq/gemini_watch.py`, `traq/check/gemini-v3.txt`),
every claim tried on frames: four refuted (hand "inverted", phone "hovering" = the hook, thumb "vanishing", neck "rubbery").
Faults left, most serious first (marked frames on his phone page, section 5): (1) the hook line says the phone is flat
on the desk, the picture never shows it; (2) a face reflection appears and vanishes on the still black screen
4.1–4.5 s; (3) "right at eye level" — the lead's own wording, untrue for a desk stand of this height; (4) fingertips fade
at the release 5.8–6.1 s; (5) the thumb hooked back over the edge 4.3–5.4 s; (6) teeth too uniform 9.2–9.6 s; the
setting-down on its cue lasts 0.3 s. Next take, one change each: an opening still of the phone flat on the desk; a true
line; the product composited for the reflection.
