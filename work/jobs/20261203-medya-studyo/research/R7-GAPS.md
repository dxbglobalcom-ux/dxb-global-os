# R7 — Five gaps the first wave left open (2026-12-03)

Research piece R7 of the DxB Media Studio job. English; names, prompts and on-screen text are left as they appeared.
Frames and crops: `research/r7/frames/` (git-ignored). Subtitles as timed text: `research/r7/subs/`. Helper
transcripts, frames and the Firecrawl output: `research/r7/helpers/`. Videos: `~/.cache/link-watch/r7/` and
`~/.cache/link-watch/r7/helpers/`.

## 0. What was done, exactly

**Watched by me (frames read, crops cut at the file's native resolution):**

| # | Demonstration | Gap | What I looked at |
|---|---|---|---|
| W1 | CyberJungle, "Seedance 2.5 vs MiniMax H3 vs WAN 3.0 (Who WINS?)", https://www.youtube.com/watch?v=zeMp7rLUdRM, video-call test 4:16–5:04 | 5 | passage downloaded at 2160p (the uploader's 4K re-encode of 720p clips); 3 full frames, native beard crops, 6-frame temporal strips at 0.125 s per model (`frames/beard/t2-*.jpg`) |
| W2 | CyberJungle, "Kling 4.0 vs Seedance 2.5 — What Does 5x the Price Get You?", https://www.youtube.com/watch?v=HT22GIMGZrg, Bosphorus dialogue 3:58–4:58 | 5 | 8-frame overview; native 1080p beard crops, 3 frames 0.25 s apart per model (`frames/beard/t3-*.jpg`) |
| W3 | Invideo for Filmmaking, "How to get 100% Product Consistency with AI (Full Guide)", https://www.youtube.com/watch?v=l8laTEDB29M (6:48, uploaded 2026-07-17) | 1 | 45 frames 1:15–6:16 in 4 grids; full-size label crops before/after (`frames/invideo/`) |
| W4 | The Local Lab, "Seedance 2.5 vs MiniMax H3 vs Grok Imagine — Best AI Video Ad Generator", https://www.youtube.com/watch?v=7StsgE96Nn0, round 1 (NEBULA bath bomb) 2:36–4:48 | 1 | 45 frames every 3 s; native crops of the logo on the ball and on the box for Seedance 2.5, Seedance 2.0, Wan 3.0, MiniMax H3 (`frames/nebula/`) |
| W5 | Raph Guilhem, "How To Make Cinematic AI Fashion Videos With Seedance 2.5", https://www.youtube.com/watch?v=LgE0fVBCHig (uploaded 2026-07-23) | 2 | 12 frames 0:01–0:15; full-size crop of the product flat against the generated dress (`frames/fashion/`) |
| W6 | Nari Media, Pomelli re-test on its own site, https://www.youtube.com/watch?v=myIYELIHFE8 (2026-09-08) | 3 | 12 frames 1:32–7:02 (`frames/url/pomelli.jpg`) |
| W7 | Ozan Sihay, "En İyi Türkçeyi Hangi Yapay Zeka Konuşuyor? (7 Model, 42 Video)", https://www.youtube.com/watch?v=DzcGTWtLeiA (2026-12-02, sponsored by fal) | 4 | 6 frames of the prompt, settings, prices and bill (`frames/lang/`); the whole Turkish transcript read. **I cannot hear audio**: the spoken words are YouTube's Turkish auto-captions plus his verdicts |
| (W8) | BytePlus, "Seedance 2.5 in 4K | Take a Closer Look", https://www.youtube.com/watch?v=sF9SexIUUk8 (2026-11-17, 712k views), 2160p | 5 | 1 frame per second, all 65. **No usable bearded close-up in it**; it is a montage of creatures, cars and landscapes. Not used as beard evidence |

**Transcript read, not watched** (YouTube refused all downloads and subtitles from about 15:20 on: "Sign in to
confirm you're not a bot", three retries over ~40 minutes): Lundström, Seedance 2.5 product ads (y6Zw5WFs62k);
Luke Byrne, Creatify label test (8gg_CvICiF0); Skai Generated, Seedance 2.5 + Blender (yQTHc7VkuXM); MotionDaniel,
jewelry 3D+AI (I8ViKxyNeLg); BMF Media, Aisma product swap (yOGheiOOOyw); Cinevo, Seedance 2.5 Edit swap
(MDpPDP6z2vA); ElevenLabs, Aleph 2.0 swap (Y7vmIshLgXs); Shark Numbers, Rodin Gen-2.5 12K (mDs8x8SCQRo); ByteGrad,
Seedance 2.5 4K vs 1080p vs 720p vs 480p (T_7quxtew-8); CG Pixel, RelayVSR for H3 (LJ-jddmGXfk).

**Helpers (Opus · medium, read-only) researched Gap 2, Gap 3 and Gap 4 in parallel**; their findings are marked
VIA HELPER with what they saw versus read. I looked myself at one demonstration of each of those gaps (W5, W6, W7).

---

## GAP 1 — The client's real product, exact

### 1.0 The one thing every source agrees on
Whatever method is used, **big words survive, small print does not.** I saw it in two independent demonstrations
(W3, W4): the brand word is spelled right and stays put; the ingredients block, nutrition panel, tagline under the
logo and box small print come out as either gibberish or blur. Practitioners on Reddit say the same and fix it in the
edit: "rerolling for text is just wasting credits. composite the real label in" (r/AI_UGC_Marketing 1y54ay2);
"a 2-second hold on the real pack at the end reads more honest than 20 gens chasing a readable label" (same thread).

### 1.1 (a) Reference sets fed to reference-to-video

**W3 — Invideo: one crammed sheet against two split sheets (WATCHED; vendor channel, Agent One; model shown below).**
- *Before* (1:32–1:43): one "all-in-one" product sheet; prompt on screen: "Use the product sheet that I've attached
  and generate a cinematic product video. Video should have multiple angles, including close up and production
  rotation. Generate a 16:9 video using seedance 4K." What I saw at 1:43 (full-size crop
  `frames/invideo/inv-label-before-after.jpg`, left): the can back in a hand. The layout is right (INGREDIENTS,
  NUTRITION FACTS box, CAFFEINE CONTENT, WARNING, barcode, recycle mark) but every small line is invented words:
  "Ciodopoxdod, Bantie 9e", "Telerles 110", "Total Fat 3g" (the artwork says 0g), "Shoging Sbe Bedeegtd C8€€". The
  front at 1:40 shows "SHOOTING STAR" warped.
- *The fix* (2:00–5:10): **Sheet 1 = shape only**: "1. FRONT", "2. BACK", "3. TOP", "4. HAND-HELD SCALE", with
  dimension arrows "13.4 cm" and "5.3 cm", the hand holding the can (seen 2:20, 4:15). "The one thing you must
  include in this is a scale reference." **Run a hard dynamic test shot with Sheet 1 only, see what breaks, and
  build Sheet 2 only for that**: for the can, the label wrap laid flat, "FRONT" and "BACK", "LABEL WIDTH: 16.6 cm",
  "HEIGHT: 11.5 cm" (seen 4:15, 5:09). "Do not cram a lot of informations in these sheets because it confuses the
  model" (on-screen PRO TIP, 4:40). Sheet 2 made in Photoshop from the client's own artwork ("ask your client for the
  real artwork", PRO TIP 4:57; Photoshop seen 5:12). The same two sheets shown for a Coca-Cola FIFA can (4:22–4:34).
- *After* (prompt seen at 5:34): "I've attached 4 things. 1. A PDF with All the brand context. 2. Front & back sheet
  of the product 3. Can shape with width & height 4. Reference image. Use the Reference Image I've shared with you.
  Pick the can's geometric shape from the Image 3 and the label from Image 2 while following the context that I've
  shared on PDF. Now make the AD." What I saw at 6:06–6:08 (crop, middle and right): the front ("SHOOTING STAR /
  ENERGY DRINK / OUT OF THIS WORLD / 250 mL · 8.4 FL OZ") is exact and clean; the back keeps the right layout and
  more right words ("NUTRITION FACTS", "Total Fat 0g", "CAFFEINE CONTENT") but the small lines are soft and still not
  readable as the artwork. **"It holds perfectly" is true for shape, front label and layout, not for small print.**
- The UI line under the first run reads "...with Seedance 2.0" (4:46, partly covered by his inset) while the prompt
  says "seedance 4K": the model version is UNCERTAIN.
- Strength: SHOWN once (before/after on the same can).

**W4 — NEBULA, eight models, logo written into a text-to-video prompt (WATCHED).** Prompt (on screen 2:30): "…holds a
deep-purple bath bomb with a small gold "NEBULA" logo… she holds the NEBULA box up next to the glowing tub…". No
reference image. Native crops (`frames/nebula/neb-logo-crops.jpg`):
- Seedance 2.5 (2:51, 3:03): "NEBULA" in clean gold sans on the ball; box front clean; box small print a few tiny
  illegible lines.
- Seedance 2.0 (3:24, 3:36): a serif "N" monogram above "NEBULA" — a mark nobody asked for; box small print mush.
- Wan 3.0 (3:57, 4:06): ball logo right; box "NEBULA" right; small text gibberish ("Mazhe sis lfoueuie caip",
  "Plauky Jace Vaufuens").
- MiniMax H3 (4:30, 4:42): ball "NEBULA" embossed gold with an invented crest glyph; box small text gibberish.
- Reading: **every model spells a short word right, and every model invents its own brand mark around it.** Text in
  the prompt can never give the client's own logo; it gives the model's. Small print on packs fails in all four.
  This is the shown case behind rule (f).

**Lundström, Seedance 2.5 coffee commercial (y6Zw5WFs62k, 2026-08-07, 105k views; Higgsfield-sponsored) —
TRANSCRIPT READ ONLY.** Two assets: "the image of the coffee mug and this reference sheet of the coffee bag"; one
30-s generation, "maybe three or four seconds that were unusable", two more regenerations; claim (6:15): "not a
single frame has mumble text except when the product is moving and that's just natural motion blur." Output "still
only in 720p". The frames were not seen (YouTube block): CLAIM until watched.

**Creatify label check (8gg_CvICiF0, 2026-11-16; sponsored by Creatify) — TRANSCRIPT READ ONLY.** The best written
QC method found: "We'll check in the start, middle and end of each shot, the name, flavor, small print, colors,
shape and any text added over the video. Then, play the movement between those points. If a hand covers the label or
the letters are too small to read, we can't count that as a clean match." Faults he names on Boreal H3 output:
"as the light moves across the can, the orange becomes much more golden"; "a little strip of barcode-like detail
along the side that wasn't in the source image"; "the smaller lettering becomes difficult to read as she stands up";
remedy: "I'd use the original pack shot whatever the viewer needs to read the label." CLAIM (not watched).

**Kapwing guide (2026-08-28):** "One product image works, but three is better: a front, a side, and a detail"; a
black product on a dark wall loses its silhouette. No result shown. CLAIM.

**Hailuo guide "Precision Packaging" (updated 2026-07-27, vendor, "patterns observed across hundreds of commercial
generation attempts (not a controlled lab study)"):** a "Neutral Baseline" master — diffuse light box, mid-grey solid
background, high resolution, no marketing photos with baked-in light; **"Subtractive Prompting"**: do not describe the
label; "A 3D render of a bottle with a red strawberry label rotating" is the risky example, "Slow, steady clockwise
rotation on a turntable, soft studio lighting with subtle rim lights" the effective one; match the focal length of
the product photo; "The 3-Take Rule"; fix seam flicker at the label edge with "a subtle mask and a light blur or
'denoise' pass"; compliance check that "mandatory safety icons (ISO or IEC) were not altered". CLAIM (one split-screen
figure, no measurement).

**Model-to-model on a held product.** Atlas Cloud (reseller) says Seedance 2.5 holds product continuity across angle
changes and Kling 4.0 Flash's "shoe geometry mutated across camera cuts" — CLAIM (reseller page). The Reddit
"product label accuracy across four AI video tools" post (1w77n3y) ranks Tagshop and Creatify above Kling 3.0 and
Veo 3.1 — it reads as a Tagshop placement; not used.

### 1.2 (b) A product LoRA
**NOTHING FOUND that is shown in motion in 2026.** Searched YouTube, Reddit (r/StableDiffusion, r/comfyui,
r/LTXvideo), GitHub, Civitai and the web. What exists: LTX's LoRA trainer and "Ingredients" IC-LoRA (pages render
client-side; content not read), a community "LTX-2.3 Product Ad Style" LoRA on Hugging Face (a style, no
consistency result), Livepeer and Magic Hour guides that recommend product LoRAs without results, and the first
wave's Silverside interview (no recipe). The newest tutorials with product LoRAs are 2023–2025 image-model ones
(FLUX + Runway Gen-3, 2 years old). Magic Hour's own advice is the opposite: "if exact label text or packaging
geometry must be perfect… preserve or composite the real product". No source shows a LoRA rendering a label better
than references do.

### 1.3 (c) Image-to-3D or CAD → Blender
- **Image-to-3D gives the shape, not the label.** Rodin Gen-2.5 "native 12K texture" review (mDs8x8SCQRo,
  2026-08-09, sponsored; transcript): "Some finer details are interpreted rather than reproduced exactly. So, if
  you're looking for a perfect one-to-one recreation, you may still want to make additional refinements." MotionDaniel
  (I8ViKxyNeLg, 2026-09-14, 43k views; transcript): Hunyuan 3D studio from front + side photos ("The more photos that
  you have, the better") → Blender, Decimate 0.1 then 0.5, rebuilt the stones by hand, HDRI + metal with noise
  texture, 120 mm camera, compositor glare. **The practitioner rebuilds the precise parts by hand.** For a label the
  equivalent is: primitive or image-to-3D body + the client's real label artwork as a UV texture (the Invideo "Sheet
  2" flat wrap is exactly that texture). No tester was found who did this and then ran the render through a video
  model with the label surviving: NOTHING FOUND for the full chain.
- **3D blocking as motion reference (the product itself from images):** Skai Generated (yQTHc7VkuXM, 2026-09-21;
  transcript): Claude drives Blender through the Higgsfield bridge; grey shapes, 30 s at 24 fps, 10 markers; viewport
  render "1920 by 1080… 24… MPEG-4… H.264"; then Seedance 2.5 with "our blocking video first and our three images
  after it, in the same order they're tagged in the prompt… the tags are positional"; "every extra reference is one
  more thing for the model to get confused about" (the 12-pack box left out). With a weak prompt the lineup became
  "two identical lime cans" and the pour "milk"; the fix was a second-by-second prompt read off the blocking video.
  The product was a GPT Image can, not a client's: it shows camera control, not label fidelity. Already in the first
  wave (Kieft, Lundström): not repeated.

### 1.4 (d) Stand-in, then the real pack composited or tracked in
- Shown in the first wave's breakdowns (Kieft: the logo asset reused in the pack shot; The RealReal: scenes from
  photographs of the physical bag) and stated as standard by practitioners (Reddit 1y54ay2 replies; Hailuo: mask and
  blur at the seam; Creatify: "the original product image placed into the edit… That's why the label is particularly
  clean here", 5:24, transcript).
- **No 2026 demonstration was found that tracks a real label onto a hand-held AI-generated product in motion with
  Mocha/After Effects/Nuke and shows the result.** The trackers themselves are old and proven on filmed footage
  (Mocha "Track & Replace Logos" tutorials 2019–2025). The risk specific to AI footage — surfaces that shift shape
  from frame to frame — is not tested anywhere I found.
- What practitioners actually ship (Reddit, several voices, CLAIM): generate the scene; **cut to the real packshot**
  (photo or filmed) for any moment the viewer must read; or composite the real product into the start still before
  animating ("create an image where the scene is good, and another where the product is good and then ask Claude or
  Chatgpt to mask the product image on the scene image… then use the final frame for animation").

### 1.5 (e) Product swap on existing video
Transcripts read; results not watched (YouTube block):
- **Seedance 2.5 Edit** (Cinevo, MDpPDP6z2vA, 2026-09-23): "Replace the bottle in video one with the coconut water
  bottle from image one. Keep everything else identical." — "same shot, same hand, a completely different product."
- **Aisma** (BMF Media, yOGheiOOOyw, 2026-11-25, sponsored): MP4/MOV, 2–60 s, ≤500 MB, one product photo; "replace the
  bottle in my hand with the tumbler in the photo one, right? Keep my hand, the movement, the background as well, the
  camera framing, and original audio unchanged"; 1080p; follow-up edits by section.
- **Runway Aleph 2.0 + GPT Image 2** (ElevenLabs channel, Y7vmIshLgXs, 2026-07-02): edit one clean frame first (2K,
  high quality, same aspect), use it as "target look"; "the more blurry the motion is within your video, the harder
  it is going to be".
- **Kling 4.0 Edit** (SYNTX, Q4cBguahKlU, 2026-11-06, Russian; not read beyond the title).
- None of the four shows label small print through motion. Strength for "swap keeps hand and motion": CLAIM ONLY
  here (frames not seen).

### 1.6 (f) Prompt rules
1. **Do not write the label in the prompt; let the reference carry it** (Hailuo "Subtractive Prompting"; W4 shows why:
   a written word becomes the model's own logo design). SHOWN (W4) + CLAIM (Hailuo).
2. **Name what each reference is for, by position** ("Pick the can's geometric shape from the Image 3 and the label
   from Image 2", W3; "the tags are positional", Skai). SHOWN once (W3).
3. **Attach only what is in frame** (Skai; Invideo "do not cram"). SHOWN once (W3 before/after).
4. **Give scale** (hand holding the product, dimensions in cm) (W3). SHOWN once.
5. **Short, front-on hold for the legible moment; motion elsewhere** (helper's Reddit 1w6ejvt practitioner: "keep the
   legible-label shot short and front-on"). CLAIM.
6. **Positive statements, not negatives**: "The model does not reliably parse 'no X'" (same practitioner, A/B on
   Seedance 2.0 and 2.5). CLAIM.
7. **Re-inject the product reference every 6–8 s; "Label drift compounds"** (Reddit 1x9wgvj reply). CLAIM.

### 1.7 (g) What to ask the client for — practitioners' lists, copied
- **Invideo (W3, seen):** Sheet 1: FRONT, BACK, TOP (and bottom in the voice-over), HAND-HELD SCALE with height and
  width in cm, on white. Sheet 2: only what broke — for packaging, the **flat label artwork front and back with
  label width and height**, from the client's own design files.
- **Hailuo:** a neutral master on mid-grey, diffuse light, high resolution, no styled marketing photos; shoot at the
  focal length the ad will use.
- **Kapwing:** front, side, detail (back for garments).
- **First wave (R4, Hailuo/Pencil):** turntable set at several angles and focal lengths when the physical product is
  available.
- **Zalando (corporate, August 2026, https://corporate.zalando.com/en/node/11024):** generative models "infer details
  that are not actually there – a seam, a texture or even a pocket" when the source is thin → more source views.
- **Combined minimum** (my assembly, each item from a source above): (1) the label/pack artwork as vector or print
  PDF; (2) front, back, both sides, top, bottom on plain mid-grey or white, diffuse light, ≥ 2000 px on the long side
  (no source gives a number; this is mine); (3) one photo in a hand (scale); (4) dimensions; (5) close-ups of whatever
  carries identity (logo emboss, cap engraving, shoe side panel — Invideo names "the metallic cap or the brand
  engraving" for lipstick and "the intricate textures or the designs uh on the side of the shoe"); (6) for clothing,
  flat front and back plus on-body photos. When the client has only website pictures, see Gap 3 for pulling the
  originals.

### 1.8 Hard cases — what is shown
| Case | Evidence | Strength |
|---|---|---|
| Small text | W3 and W4 (seen): small print invented or blurred in every model; big words right | SHOWN by 2 independent sources |
| Reflective metal can | W3 (seen): front label held on a tilting can; Creatify (transcript): colour shifts golden as light sweeps | SHOWN once + CLAIM |
| Transparent / liquid | First wave T2 (H3 best at liquid glass, no label); Hailuo: "Glass-refraction shots may yield lower savings" | no label-on-glass test found |
| Clothing print on a moving body | Gap 2 W5 (seen): dot type held, dot scale changed; Jack Vs AI "VS" logo held (helper, seen) | SHOWN once each |
| Shoes on feet walking | Atlas Cloud reseller: shoe geometry mutated across cuts (Kling 4.0 Flash) | CLAIM ONLY |
| Food | Onur Naci local H3 food insert (first wave, seen there); Lundström coffee (transcript) | nothing with a label in motion |

### Gap 1 table
| Method | Exact tool and settings | Evidence (URL + time, what was seen) | Strength | Cost / where | What it can damage |
|---|---|---|---|---|---|
| Split reference sheets (shape + scale; flat label wrap) | Sheet 1 FRONT/BACK/TOP/HAND-HELD SCALE with cm; Sheet 2 flat label from client artwork (Photoshop); positional prompt "shape from Image 3, label from Image 2"; Seedance (2.0 or 4K tier, unclear) via Agent One | l8laTEDB29M 1:43 garbled back label → 6:06 right layout and front; small print still soft | SHOWN once | model API cost + 1 h of artwork prep | small print still not legible; a crowded sheet confuses |
| Keep label text out of the prompt | describe motion and light only; reference carries the label | 7StsgE96Nn0 2:51–4:42: written "NEBULA" → each model invents its own mark; small print gibberish | SHOWN once (failure side) + CLAIM (Hailuo) | free | — |
| Real packshot / real label in the edit | cut to the real pack, or composite into the start still, then animate | Reddit 1y54ay2 (several voices); Creatify 5:24 (transcript); R4 Kieft (seen in wave 1) | CLAIM in 2026; method shown in wave 1 | edit time | a visible seam if lighting differs (Hailuo: mask + light blur) |
| Track real label onto AI motion | Mocha / AE / Nuke | nothing found on AI footage | NOTHING FOUND | edit time | warping AI surfaces may defeat a planar track (untested) |
| Video product swap | Seedance 2.5 Edit ("Replace the bottle in video one… Keep everything else identical"); Aisma; Aleph 2.0 with an edited target frame | MDpPDP6z2vA, yOGheiOOOyw, Y7vmIshLgXs (transcripts) | CLAIM ONLY | credits | small print not shown; blur makes it fail (Aleph) |
| Product LoRA | — | nothing shown in 2026 | NOTHING FOUND | — | — |
| Image-to-3D → render as start frame | Hunyuan 3D / Rodin Gen-2.5 12K for shape; real artwork as texture | mDs8x8SCQRo 7:44 "interpreted rather than reproduced exactly"; I8ViKxyNeLg rebuilt by hand | CLAIM for labels | Rodin credits; Blender free | AI texture redraws text |
| Label QC | start/middle/end of each shot: name, flavour, small print, colours, shape, overlays; then play the motion | 8gg_CvICiF0 3:51 (transcript) | CLAIM (procedure) | review time | — |

---

## GAP 2 — Beauty, skincare, fashion and try-on at premium level

**Short answer: no first-hand premium beauty or fashion breakdown with model, settings and a before/after was found.**
The shown material is creator-level (often sponsored or affiliate) and mostly on Seedance 2.0. (VIA HELPER, unless
marked as mine.)

### 2.1 What is shown
- **Print on a moving body — W5, Guilhem (WATCHED by me; affiliate link to Pletor).** Product flats (two views, white
  ground) + an existing Sézane ad → generated walking/spinning woman in the dress. My crop at 0:09
  (`frames/fashion/guilhem-print-crop.jpg`): the keyhole neckline with tie and the cap sleeves are right (the keyhole
  view is the second flat); **the polka-dot type is held but the dot scale is not** — the flat has small dense dots,
  the generated dress larger, wider-spaced dots. The workflow nodes on screen read "Seedance 2.0" (4:06) and
  "Seedance 2.0 Fast" (5:12), not 2.5 as the title says (helper's frames). Method (transcript, helper): Gemini breaks a
  reference ad "frame by frame with timestamps"; a Claude instruction "senior creative director and prompt engineer
  specialized in Seedance" writes prompts; a storyboard grid from Nano Banana Pro / GPT Image 2 is approved before
  video credits; video-to-video "replace the model in the video by the model wearing this dress". SHOWN once.
- **Logo on a garment across shots — Jack Vs. AI (7lLrBwRwij0, 2026-04-26, 19.7k views; Artlist link).** Nano Banana
  Pro applies the logo to garments; character sheet via Artlist "generate angles"; 4K start frames; Seedance 2.0
  image-to-video; a 15-s multi-shot from a Claude-written prompt. Helper saw the "VS" chest logo with the same glyphs
  in two shots (15:45, 15:50) — a two-letter logo, the easy case. SHOWN once.
- **Cream application — Reddit r/AI_UGC_Marketing 1w6ejvt (Seedance 2.5, date not obtained).** Prompt copied
  verbatim in the post: "Cut to an extreme macro shot of the glossy cream as she scoops a small amount with her
  fingertip, showing its smooth, bouncy texture… realistic pores and skin texture, shallow depth of field…". Helper
  saw: fingertip-scoop macro convincing (5–7 s); the cream vanishes within ~2 s (11 s); the jar is closed again with
  no closing action (13–14 s); the jar has no label. Practitioner reply: "Short numbered beats with one action each
  beat everything else we tried"; positive spec ("real camera footage, visible pores, real fabric weave") instead of
  "no X". SHOWN once (with two visible faults).
- **Lipstick, mascara, perfume spray in motion: NOTHING FOUND first-hand.**

### 2.2 Try-on tools that make video (late 2026, VIA HELPER)
| Tool | Input → output | Print/logo shown in motion? | Where | Price | Date |
|---|---|---|---|---|---|
| FASHN (Try-On v1.6 / Max → Image-to-Video; Agent Videos up to 8 clips 4–15 s, 480p–1080p) | garment + model → still → video | not found | web, API, MCP | app from $19/mo; API from $0.075/credit; video from 1 credit/s at 480p | I2V 2025-10-15; Agent Videos 2026-11-23 |
| Kling Virtual Try-On (Kolors) | model + garment → image (a 5 s video option in the app, UNVERIFIED) | Kling's own guide marks "intricate patterns" ❌ and warns of "inaccuracies with small text and logo details" | app | not found | guide 2025-11-24 |
| Higgsfield Outfit Swap / "Try-on UGC" skill | product + presenter → UGC video | not found | web, MCP | — | live 2026-12 |
| Botika | garment photos → on-model photos and video | not found | web | $20/mo ≈ 80 videos | live |
| MagicTryOn (vivo, open, Wan2.1-I2V-14B) | person video + garment → video | paper demos not checked | self-hosted | free | Turbo 2026-04-19; HF 14B 9,848 all-time downloads |
| Eevee (AMAP, CVPR 2026 Findings, LoRA on Wan2.1-VACE-14B) | close-up video try-on | not checked | self-hosted | free | 2026-09-04 |
| CatV2TON | video try-on | not checked | self-hosted, ComfyUI wrapper | free | HF 1,839 / 30 days |
| Google Doppl | — | — | **shut down 2026-04-30** (Labs help page) | — | — |

**No dedicated try-on tool was found with a print or logo shown holding in motion.** The working route seen in
practice is: try-on still (Nano Banana Pro / GPT Image / Seedream / FASHN) → reference- or image-to-video in a general
model (Seedance, Kling).

### 2.3 Brands and agencies (VIA HELPER)
- **Zalando** (corporate post, August 2026, https://corporate.zalando.com/en/node/11024): building a **"product
  truth" engine** — an AI QA layer that compares generated content with the original product photos for "colour,
  construction and brand marks", because models invent "a seam, a texture or even a pocket". The strongest method
  statement found; no model named. Lounge by Zalando (2026-04-13): production cycle 15 → 3 days; Kids 100 % AI models.
- **Lancôme × Artefact 3000** (Nov 2026): real photographed packshots with AI-generated sets — stills, not video.
- **Impulse Digital, Lakmé-inspired UGC** (2026-05-19, spec work): Seedance 2.0 on Higgsfield; broke on face
  consistency, "unrealistic hand movements", "makeup application realism… required several prompt refinements";
  output "overly polished". CLAIM.
- **Dior holiday film** (Campaign, 2026-11-11): viewers flagged warped lettering and extra fingers; the director
  denies generative AI but admits "automated interpolation" — a trust risk for luxury clients.

### Gap 2 table
| Method | Exact tool and settings | Evidence | Strength | Cost / where | What it can damage |
|---|---|---|---|---|---|
| Product flats → video-to-video model swap onto a reference ad | Gemini shot breakdown → Claude prompt → storyboard grid (Nano Banana Pro / GPT Image 2) → Seedance 2.0 / 2.0 Fast | LgE0fVBCHig 0:03–0:14 (seen: construction right, dot scale changed); 4:05–4:30 stripes through a twirl (helper) | SHOWN once | Seedance credits | print scale and density drift; copying another brand's ad structure |
| Logo applied in the still, then I2V | Nano Banana Pro apply logo → 4K start frames → Seedance 2.0 I2V, 5 s handheld | 7lLrBwRwij0 15:45/15:50 (helper seen) | SHOWN once (simple logo) | credits | complex logos untested |
| Beauty application by numbered beats | one action per beat; positive realism spec; jar as image reference | Reddit 1w6ejvt (helper seen) | SHOWN once | credits | product vanishes, lid continuity |
| Dedicated video try-on (FASHN, Kling, MagicTryOn, Eevee) | as table above | no print/logo motion result found | NOTHING FOUND (for print in motion) | $–free | Kling's own guide: patterns, logos, small text fail |
| Product-truth QA against source photos | Zalando's engine (internal) | corporate statement | CLAIM ONLY | — | — |

---

## GAP 3 — A client who gives only a web address

### 3.1 Seen by me: Pomelli on a real site (W6, Nari Media, 2026-09-08)
Google Labs Pomelli, URL https://narimedia.io (1:56). The "Your Business DNA" page (2:05): **"Add a logo" empty**;
Fonts "Roboto Slab" and "Roboto" (generic Google fonts, not shown to be the site's); **Colors empty**; Tagline
"Nari Media" (the company name, not a tagline); Brand values "Media"; "88% complete". The logo picker (2:30) offers
pine-cone pictures from the site; he uploads the logo himself. Colour palette (2:41): only white; he adds the dark
brown by hand ("I'm surprised it didn't pull this from my site", transcript). Brand book cover (6:40) and book
(7:02) then work from what he typed in. **Logo, colour and tagline all failed on the first pass.** SHOWN once by me,
plus the helper's Linear comparison and own run below.

### 3.2 Tools and what they extract (VIA HELPER, dated)
| Tool | What it extracts | How | Price | Date |
|---|---|---|---|---|
| Google Pomelli "Business DNA" | tone, fonts, images, palette, taglines, values → brand book, website | reads the site; Business Profile opt-in; agent added 2026-05-19 | free beta (US/CA/AU/NZ, English) | 2025-10-28 / 2026-05-19 |
| Firecrawl `branding` format v2 | colours with roles, fonts, typography, spacing, buttons, logo, favicon, ogImage, personality, confidence | `POST /v2/scrape formats:["branding"]`; 2-day cache unless `maxAge:0` | free tier; Hobby $19/mo | 2026-02-06 |
| Brandfetch Brand API / Logo API | logo, symbol, icon, banner in light/dark; SVG/PNG/WebP; colours; fonts; `claimed`; qualityScore | maintained database, not a live scrape; raster "never enlarged beyond its stored size"; missing icon → lettermark | paid API | docs read 2026-12-03 |
| AdCreative.ai Scan My Website API | name, description, logo URLs and raw SVGs, palette | `GET /api/v1/ScanMyWebsite` | Pro $249/mo | docs read 2026-12-03 |
| Creatify URL-to-Video / agent | product name, images, price, bullets, scripts; the agent returns "a table of product claims with the page section beside each one" (8gg_CvICiF0 1:34, transcript) | scrapes Shopify, Amazon, Etsy, eBay, app stores | from $39/mo | 2026 |
| Arcads "Mark", Higgsfield Marketing Studio, Fastlane 2.0, Canva Brand Kit Builder, Google PMax/Demand Gen, Meta Advantage+ | brand memory / product link → ad | vendor docs | various | 2026 |
| Open source: dembrandt (4,148★), OpenBrand (817★), dna-studio (54★, Pomelli clone) | tokens / logos / colours | Playwright computed styles | free | 2026 |

### 3.3 Where it goes wrong (VIA HELPER unless marked)
- **Colour** — wrong or missing: Pomelli (W6, seen by me); on Linear, Firecrawl's primary #E4F222 appeared "in no
  other response for Linear"; the helper's own Firecrawl run on allbirds.com returned primary #1990C6, a blue no button
  uses, and a secondary button #212121 on #212121 (`helpers/h3-url/fc-allbirds.json`). SHOWN by >1 source.
- **Logo** — missing (Pomelli), wrong brand (OpenBrand issue #5 "Wrong Brand extract", 2026-03-15), 88×22 raster
  (Context.dev), favicon or lettermark fallbacks (Brandfetch). SHOWN by >1 source.
- **Fonts** — fallbacks reported as brand fonts: Context.dev listed Roboto, "5 of its 7 fonts were fallbacks". SHOWN
  once (+ Pomelli's Roboto, unverified against the site).
- **Product images** — catalogue-wide grabs, a US-flag icon, a flip-flop pre-selected for a shoe (Promer on Creatify,
  2026-09-23); Amazon A+ content not scraped (Seller Stacked, 2026-08-21: 8/12 URLs usable, ~60 % of 47 videos
  ad-ready). Contrast: the same Shopify store's `/products.json` gave four **1600×1600 PNG originals** (helper
  measured). SHOWN by >1 source.
- **Claims not on the site** — "zero break-in period" and discount captions with promotions switched off (Promer);
  "Ad 47 says the shipping is free and it isn't" (Jon Mac, promotional). SHOWN once.
- **On-pack text rewritten** in generated photos: "gobbledy-gook text replacing actual text on pack… ignores my 'don't
  change any on-pack words'" (r/labsdotgoogle 1rwdk12, 2026-03-17). SHOWN once.

### 3.4 The by-hand pull, as practitioners give it
- Logo order (Aphilio founder, r/SaaS, 2026-03-15): JSON-LD Organization → og:image → `<img>` with "logo" in src →
  header image → favicon, in a real browser using computed styles. Vector: the inline header SVG, Brandfetch `.svg`,
  Wikipedia's SVG logo pages.
- Colours: CSS variables, buttons, CTAs and SVG fills; drop near-neutrals; rank by frequency.
- Product images: Shopify `/products.json?limit=250&page=N` gives original `src` with width and height; the
  storefront `&width=` goes to 5760 px (shopify.dev). Plain curl was walled on four big stores; a browser reader got
  through (helper measured).
- Claims: **only verbatim from the page, with the page section** — the Creatify agent's claims table is the only tool
  that does this; Jon Mac: "Don't clone claims". No practitioner checklist beyond that: NOTHING FOUND.
- Hooks "only with words customers actually used" from reviews (@joeghasbun, 2026-12-03).

### Gap 3 table
| Method | Exact tool and settings | Evidence | Strength | Cost / where | What it can damage |
|---|---|---|---|---|---|
| Automatic brand DNA from URL | Pomelli; Firecrawl `branding` (`maxAge:0`); Brandfetch | myIYELIHFE8 2:05–2:41 (seen: no logo, no colour, name as tagline); Linear comparison; Allbirds run | SHOWN by >1 source (failures) | free–$19/mo | wrong colour, fallback font, missing/wrong logo |
| Deterministic pull | JSON-LD → og:image → header SVG; CSS frequency; Shopify `/products.json` originals | helper's own measurement (1600×1600 PNGs) | SHOWN once (images) | free | walled stores need a browser reader |
| Claims table with page section | Creatify agent "research and a plan only" | 8gg_CvICiF0 1:34 (transcript) | CLAIM | from $39/mo | claims from search snippets, not the page |
| One-click URL-to-ad | Creatify, Higgsfield, Arcads, Fastlane | Promer, Seller Stacked written tests | SHOWN (≈60 % usable) | credits | invented claims, wrong product images |

---

## GAP 4 — Languages: Turkish, Arabic, German

### 4.1 Official language lists (read 2026-12-03, VIA HELPER)
- **Seedance 2.5** (BytePlus ModelArk tutorial, "Last updated December 3, 2026"): "Chinese, English, Spanish,
  Indonesian, Malay, Thai, Arabic, Portuguese, Vietnamese, Japanese, and Korean"; "For non-Chinese dialogue, it is
  recommended to specify the language before the dialogue." **Conflict:** the Runway guide (first wave) lists German
  and not Arabic. Neither lists Turkish.
- **Kling 4.0** (kling.ai user guide): "Chinese, English, Japanese, Korean, Spanish, Portuguese, German New, French New,
  Hindi New". No Turkish, no Arabic. Audio upload is a "voice profile" only, 5–30 s, at most 3.
- **MiniMax H3** (HF card): "Stable support for 11 languages: Arabic, Chinese, English, French, German, Italian,
  Japanese, Korean, Portuguese, Russian, and Spanish. Additional languages are also supported to varying degrees." No
  Turkish. Up to 3 reference audios, 2–15 s each, 15 s total.
- **Wan 3.0**: no language named; reference audio WAV/MP3 1–15 s per clip, 15 s total.
- **Gemini Omni 1.2 Flash**: no list found.

### 4.2 Turkish — W7 (Ozan Sihay, 2026-12-02, fal-sponsored; settings SEEN by me, speech judged by his ear and the captions)
Set-up seen at 3:35–3:42 and 4:05: text-to-video, no references, "Prompttaki Türkçe repliği kesinlikle çevirme,
değiştirme veya kısaltma"; endpoints and settings on screen: `google/gemini-omni-flash/v1.2/text-to-video` 16:9 720p
8 s; `alibaba/wan-3.0/text-to-video` 720p, audio true, enable_prompt_expansion false; `bytedance/seedance-2.5/text-to-video`
720p, generate_audio true; `kling/v4/text-to-video` 720p; `minimax/h3-max/text-to-video` **768P**,
prompt_expansion_mode disabled; `blackforestlabs/flux-3-max/text-to-video` 720p; Grok Imagine Video 1.5. Prices on
the cards: Gemini ~$0.027/s, Wan ~$0.050/s, Seedance ~$0.021/1000 tokens, Kling ~$0.16/s, H3 Max ~$0.050/s, FLUX 3
Max ~$0.085/s, Grok ~$0.010/s. Bill seen at 20:15: 42 generations $55.06 — Seedance 2.5 6 × $16.16, Kling 4.0 $9.11,
Grok $8.12, FLUX 3 Max $6.41, Wan $5.80, Gemini $4.83, H3 Max $4.64.
Six tests (tongue-twister, Turkish letters dialogue, the long word "Çekoslovakyalılaştıramadıklarımızdan", numbers and
dates, Turkish with English terms, whisper-to-shout emotion). His verdicts and the captions:
- **Seedance 2.5:** "Türkçe konusunda çok zayıf. Hatta Türkçe dil desteği yok ama bazen tesadüfen yapabiliyor" (6:00);
  "Türkçe'de rezalet" (10:00); numbers came out "29 Ekim 2028… 13.04.05… Mahmur amcaya" (15:30); best acting and
  cinematics ("sinematik olarak en iyisi").
- **Kling 4.0:** "abey" for "ağabey"; dropped part of the long word; "3.15" for 13.45; "C'dan'sa" for "Seedance'a".
- **MiniMax H3 Max (768p):** "yokasa" for "yoksa"; a stumble at a line end; right words but flat tone on the emotion
  test.
- **Gemini Omni Flash 1.2:** "Türkçe konuşma konusunda kusursuzdu" but "Çok duygusuzdu"; doubled "kuruş kuruş".
- **Wan 3.0:** won test 1; long word "Gemini'dan da bir tık daha iyiydi"; "75 ne kuruş" error; image "plastik dokulu".
- **FLUX 3 Max** (a video model on fal): won tests 2, 4, 5 and 6 in his judgement; **Grok Imagine 1.5** won test 3
  (but burns in subtitles).
- One take per model per test ("ben tekte deniyorum"). SHOWN once (7 models side by side, one native listener).
- Other Turkish evidence (VIA HELPER): r10.net forum users — Seedance 2.5 "turkce gibi" pronunciation; "Türkçe
  seslendirmeyi ayrı olarak üretip videoya sonradan eklemek en temiz çözüm" (CLAIM). reklamuret.com (Sept 2026):
  Veo 3.1 Fast read a Turkish line correctly with `enableTranslation: false` (with translation on, the line was spoken
  in English); ≤ ~12 words per 8 s; judged by an AI (CLAIM-level). Beyond the Pixel (4W15g6RE_0M, 2026-10-28): post
  lip-sync on a mascot — "Sync 3 ikinci cümlede senkronu kaçırdı. Heygen Avatar 4'te ise ağız neredeyse hiç hareket
  etmedi" (SHOWN once, not a human face). Onur Naci (first wave): local H3 Turkish good; ElevenLabs v4 "Faye" as
  voice-over.

### 4.3 Arabic (VIA HELPER; three independent Arabic channels)
- Arabic Future Academy (MAIdwSgnH-A, 2026-08-27), MSA newsreader: Seedance "مقاربة" for "مقارنة", "قماتنا" for
  "قناتنا"; Wan audio "100%" right but lip sync off; **H3 got everything right**; verdict "لازم نستخدم ميني ماكس أش 3
  أو وان 3".
- Baseta Tube (GststEpSltw, 2026-10-28, Higgsfield-sponsored), Egyptian: Seedance 2.5 "ما بيدعمش اللغه العربيه
  نهائي"; H3 "نتيجه ممتازه" and takes voice references; Wan 3 Prime "من افضل النتائج"; Kling 4 "مش بيدعم العربي قوي".
- Hady Raie (eJsHpfV-x8A, 2026-10-29), Egyptian: Seedance "النطق بيتدمر تماما"; Wan 3 Prime first; Kling 4 dropped
  words and gave a line to the wrong person.
- Kling 4 in dialect (two other channels): Gulf "هذا أقوى موديل فيديو قدر ينتج صوت عربي" (fSI-grLTpp4, 2026-10-22);
  Egyptian "لبسينك من غير غلطة" (CsNpvG0fA00, affiliate).
- Gemini Omni 1.2 (MOTALIM, cZ929S1D5Es, 2026-11-06): Egyptian and Saudi speakers in one scene "جاءتا جيدتين".
- **Ranking SHOWN by >1 independent source: Seedance 2.5 worst in Arabic; H3 and Wan 3 Prime best; Kling 4 split.**
  Note the paradox: BytePlus lists Arabic for Seedance 2.5, yet three channels found it the weakest.
- TTS: ElevenLabs v4 Syrian/Gulf/Egyptian voices — dialect improves when the script is written in dialect spelling
  (ePreneurs, zD52UqZ6trM, 2026-11-26). thalam.ai: "Writing 'speaks in Egyptian dialect' does very little. Making the
  speaker *be* Egyptian does everything." (CLAIM).

### 4.4 German (VIA HELPER)
- Calvin Hollywood (DrbWrJ3Ol5o, 2026-10-26, Higgsfield cooperation), Kling 4.0: before Kling 4 only "VO 3.1, aber VO
  3.1 klang halt auch sehr nach VO"; Kling 4: "gut ausgesprochen, aber die Betonung … nicht so geil", "ein bisschen
  verschluckt"; one clip needed three generations; re-voicing with his own dialect recording failed.
- Cinetiq (--9ZTpDQfNw, 2026-10-25): "wirklich deutsche Lippensynchron bei Kling 4.0".
- First wave: Seedance 2.5 German usable, single words caught by native ears.
- r/Seedance_AI (undated): with uploaded German audio "Sometimes Seedance invents words, changes parts of the
  dialogue, or even changes the voice"; "I use Hailuo H3 for lipsync. Works better than seedance." (CLAIM).

### 4.5 The fixes
- **Audio reference alone does not fix Seedance's words.** Hady Raie (ES6gGV3c1E8, 2026-08-16): one audio file per
  scene, line written in Arabic and English in the prompt → the native audio was still garbled ("التحديجات …
  الدخاخ الأصمالي" for "التحديثات … الذكاء الاصطناعي", 5:30); he muted it and laid his own audio; "حركة الشفايف ممكن
  تهرب" on realistic faces. SHOWN once.
- **MiniMax H3: clone or record the line, feed it as reference audio, write the same line in the prompt** —
  "reproduces the line *exactly*" (r/StableDiffusion, CLAIM), with babble after the line and gibberish in long clips;
  voice references shown working in Arabic (Baseta Tube). SHOWN once + CLAIM.
- **Wan 3 Prime with voice references in Arabic:** "النتيجه ممتازه" (Baseta Tube 6:30). SHOWN once.
- **Kling 4.0 voice profiles set the voice, not the words** (Calvin: own recording failed). SHOWN once.
- **Silent generation + post lip-sync:** advised in forums; shown failing once in Turkish (Sync 3, HeyGen Avatar 4,
  on a mascot); Arabic "sync 3 had the best results so far, yet it is not good enough for anything professional"
  (CLAIM). **No good before/after in any of the three languages was found.**

### Gap 4 table
| Method | Exact tool and settings | Evidence | Strength | Cost / where | What it can damage |
|---|---|---|---|---|---|
| Native Turkish speech, model choice | Gemini Omni Flash 1.2 (exact, flat), Wan 3.0, FLUX 3 Max (best overall in one test), Kling 4.0 (small slips); not Seedance 2.5 | DzcGTWtLeiA 5:00–23:30 (settings seen; speech by his ear/captions) | SHOWN once | $0.01–0.16/s at 720p on fal; Seedance $16.16 for 6 clips | one take per model; one listener |
| Native Arabic speech, model choice | MiniMax H3, Wan 3 Prime; Kling 4 for dialect (mixed); not Seedance 2.5 | MAIdwSgnH-A, GststEpSltw, eJsHpfV-x8A | SHOWN by >1 independent source | API | dialect drift; Kling gives lines to the wrong speaker |
| Native German speech | Kling 4.0 (stress off), Seedance 2.5 (single words off), Veo 3.1 (sounds "nach VO") | DrbWrJ3Ol5o, --9ZTpDQfNw, first wave | SHOWN by >1 source | API | stress errors a native hears |
| Reference voice + same line in prompt | H3 `ref_audio` (≤3 × 2–15 s); Wan 3 Prime refs (1–15 s) | Baseta Tube 6:30 (Arabic); Reddit (CLAIM) | SHOWN once | API / local H3 | babble after the line, long clips break |
| Native audio muted, own audio laid on | any model; TTS (ElevenLabs v4, Seed Audio 1.5) | ES6gGV3c1E8 5:30 | SHOWN once | TTS cost | lips drift on realistic faces |
| Post lip-sync | Sync 3, HeyGen Avatar 4, P-Video-2-Pro-Lipsync | 4W15g6RE_0M (failed in Turkish); Reddit Arabic | SHOWN once (failure) | per second | identity, mouth not moving |
| Turn off auto-translation | Veo 3.1 Fast on Kie: `enableTranslation: false` | reklamuret.com (AI-judged) | CLAIM | API | — |

---

## GAP 5 — Beards, stubble and hair

### 5.1 What I saw myself: the same beard in four models (W1, W2)
**W1 — same prompt, same reference, same 720p, three models** (CyberJungle T2 video-call test; clips made on
OpenArt). Native crops at 4:34 / 4:46 / 5:00 (`frames/beard/t2-beard-crops.jpg`) and 6-frame strips at 0.125 s
(`frames/beard/t2-beard-temporal.jpg`):
- **Seedance 2.5:** a soft beard that reads as lens softness; a few single hairs at the edge of the moustache and on
  the jaw outline; texture stable across the strip.
- **MiniMax H3:** moustache and chin patch are **flat, dark, painted masses with soft blurred edges** — no single hair
  inside them; cheek stubble present as speckle; a **hard dark outline along the jaw** in all five frames; the speckle
  pattern changes from frame to frame (the shimmer the CEO sees).
- **Wan 3.0:** **individual strands** along the jaw and neck line, the most "hair-like" of the three; slightly
  over-sharpened; one frame carries a magenta chroma artefact (cut or compression).
- **Measured:** the chin-to-nose region is about 200 px tall in the 720p clip. At that size two of three models
  already draw single hairs; so **resolution alone does not explain the painted beard — the model does.**

**W2 — same characters (from references), same prompt, 1080p, Kling 4.0 vs Seedance 2.5** (CyberJungle T3,
Higgsfield). Crops at 4:10 and 4:54, 0.25 s apart (`frames/beard/t3-beard-kling-top-seedance-bottom.jpg`):
- **Kling 4.0:** single hairs throughout beard and moustache, grey hairs, stray hairs on the cheeks; stable over
  0.5 s. The best beard of the five clips I examined — although testers (first wave T12) call Kling's *skin* the most
  plastic.
- **Seedance 2.5:** the beard is a soft, darker mass with a few edge hairs; consistent and filmic, but no strands.

Caveat: both are YouTube re-encodes of the generations; compression softens all of them equally, not the ranking.
Strength: SHOWN, my own eye on two independent tests.

### 5.2 Why facial hair mats, swims or shimmers — what is documented
- **Latent compression discards it first.** "once motion, identity, or high-frequency detail is discarded in the
  latent space, later modules cannot easily recover it" (survey "Efficient Video Diffusion Models", arXiv 2604.15911,
  2026-04-17, with a Kling Team author). DA-VAE (arXiv 2603.22125): zeroing the detail latent gives "over-smoothed
  images: edges become soft and fine textures disappear". H3AE (arXiv 2504.10567): Cosmos and LTX VAEs give "overly
  smooth reconstruction". A beard is exactly this band. CLAIM for beards specifically (papers measure textures in
  general).
- **Few-step distillation:** "Adaptive Video Distillation: Mitigating Oversaturation and Temporal Collapse in Few-Step
  Generation" (CVPR 2026). Our local H3 runs a turbo 4/8-step LoRA at 768p with an int8 VAE (first wave): all three
  levers that lose this band at once. A Reddit user with the same set-up: "minimax_h3_ref2v_turbo_4step… 768 X 512…
  it has smudges, grainy and nothing close to the desired resolution" (r/drawthingsapp 1whm4cf). CLAIM.
- **Shimmer in upscaling:** per-frame image upscalers re-invent strands each frame — "won't noise pattern be
  different in each frame, causing distracting shimmering?" (r/StableDiffusion 1y6pl2s; the poster's answer is about
  time, not shimmer); "FlashVSR+ being sharp on static heads but shimmering on motion" and SeedVR2 "moving edges still
  smear when tiles can't share enough temporal context" (r/TopazLabs 1xic9wm). First wave R2: RelayVSR keyframe pulse,
  SeedVR2 smear. CLAIM + first-wave SHOWN.
- **Over-smooth training average:** vendor pages say models pull towards retouched imagery that erases stubble
  (CLAIM).

### 5.3 Fixes — what is shown
1. **Choose the model for the beard shot.** From W1/W2: Kling 4.0 (strands, at 1080p) ≈ Wan 3.0 (strands, slightly
   sharpened) > Seedance 2.5 (soft, filmic) > MiniMax H3 at 720–768p (painted). SHOWN (my eye, two tests). For our
   local H3 this means: the beard close-up is the shot to send to a cloud model, or to H3 2K on the API (the 2K module
   is withheld from the open weights; first wave).
2. **Full steps, single pass, face big** (first wave R2 M8/M11; our own liked trial). SHOWN once + our trial.
3. **Pre-blur, then a temporal upscaler; Starlight Precise 2.6 drew natural stubble** (first wave R2, two creators).
   SHOWN by >1 source.
4. **RelayVSR for H3 upscaling with "details level" 0.65 instead of 1 "for people and video close-ups"**, denoise 1,
   CFG 1, then "DLSS 5 enhancer" in "native" mode to add detail without resizing (CG Pixel, LJ-jddmGXfk, 2026-11-10,
   11.5k views; transcript). CLAIM (frames not seen).
5. **Image upscalers draw single hairs but cost time and risk shimmer:** Kandinsky ImageSR 2.0 "draws single brow
   hairs and separate hair strands" at 4× (43 s/frame-sized image on a 16 GB card), SeedVR2 7B fewer, Steppe soft;
   keep "Creativity" 0–4 on real faces (r/StableDiffusion 1y6ic85, JanRT, still images). Frame-by-frame on video:
   "roughly 6x longer for maybe 20% more detail. worth it on a hero shot" (1y6pl2s). SHOWN once (stills); shimmer on
   video untested.
6. **Grain last** (first wave R2 M19/M20) — hides residual speckle; not tested on beards.
7. **Resolution threshold at which stubble becomes hairs: NOTHING FOUND measured.** The 4K-vs-1080p tests found
   (ByteGrad T_7quxtew-8: trolley, keyboard, 2D animation; BytePlus 4K montage) have no bearded face. My own reading
   (§5.1) is that at ~200 px for the lower face, two of three models already draw strands at 720p.
8. **Prompt wording for facial hair with a test: NOTHING FOUND.** Searched YouTube, Reddit, X, Civitai (no video beard
   LoRA; the beard LoRAs on Civitai are SD 1.5/Illustrious image styles). The wording used in the first wave's
   character-swap prompts ("long full beard", "Hair color, hairstyle, length, texture, beard, mustache, and other
   visible facial hair", `research/r5/vids/alis/`) is untested for realism.

### Gap 5 table
| Method | Exact tool and settings | Evidence | Strength | Cost / where | What it can damage |
|---|---|---|---|---|---|
| Pick the model for bearded close-ups | Kling 4.0 1080p or Wan 3.0; H3 at 720–768p drew beards as a painted mass in both tests (H3 stays a method; the holding picks per job) | zeMp7rLUdRM 4:34–5:00 and HT22GIMGZrg 4:10/4:54 — my crops: H3 painted mass + jaw outline + speckle shimmer; Wan/Kling strands; Seedance soft | SHOWN (my eye, 2 tests) | Kling $0.21–0.23/s, Wan $0.14/s (wave 1) | Kling skin smoother elsewhere; Wan over-sharp halos |
| Full steps, single pass, face large | 8 steps for finals (4-step turbo measured oily); head-to-chest framing | R2 M8, M11; our liked trial | SHOWN once + our trial | local GPU time | slower |
| Pre-blur + temporal upscaler | light blur → Starlight Precise 2.6 (4K, BOOST) | R2 D6 + VIDEO LAB (wave 1, seen) | SHOWN by >1 source | Topaz credits | amplifies generator mesh without pre-blur |
| RelayVSR with lower detail level | details level 0.65, denoise 1, CFG 1 (+ DLSS 5 native) | LJ-jddmGXfk (transcript) | CLAIM | local, 2×/4× models | keyframe pulse (wave 1) |
| Image SR on hero frames | Kandinsky ImageSR 2.0, Creativity 0–4 | r/StableDiffusion 1y6ic85 (stills) | SHOWN once (stills) | ~6× time | per-frame shimmer on video |
| Resolution threshold | — | none measured; my ~200 px reading | NOTHING FOUND | — | — |
| Beard prompt wording | — | none tested | NOTHING FOUND | — | — |

---

## What I could not do or confirm

- **YouTube walled this machine from ~15:20** ("Sign in to confirm you're not a bot") after the three helpers and I
  downloaded in parallel; three retries over ~40 min failed; `opencli youtube transcript` returned no data. Browser
  cookies were not used (that would read the user's browser data). Not watched because of it: Lundström's coffee-bag
  label (y6Zw5WFs62k 4:20–6:36), Creatify label test (8gg_CvICiF0), the Seedance 2.5 Edit, Aisma and Aleph swaps, "Only
  One Shot Was Real in This Detergent Ad | AI Hybrid Commercial" (k3-b7DsSuzU), "AI Is the New Render Engine" (SYoGakzBHwM),
  "3D Previs to AI Video: Seedance 2.5 vs Kling 4.0 (7 Scenes)" (ZuAWE_1uCAI). The first three are the most valuable
  re-tries for Gap 1.
- The model behind Invideo's "after" run (Seedance 2.0 vs 2.5 vs a 4K tier) is UNCERTAIN.
- LTX "Gear Productions" case study (2026-09-17, automotive, "3D-level control") and LTX Ingredients pages render
  client-side; only titles read.
- Speech in Gap 4 is judged by the creators' ears and YouTube captions; nobody on this job listened. Captions can hide
  or add errors.
- Helper-side: Looka, Typeface, Icon.me, LatentSync, MuseTalk, Hedra, Captions/Mirage, Rask, ElevenLabs dubbing not
  searched one by one; Reddit and r10.net dates missing; Kling try-on price not found.
- No source anywhere measured: label small print through motion with a numeric score; beard rendering by resolution;
  a product LoRA on a 2026 video model.

**used** · WebSearch, WebFetch, fetch.py (scrapling door), opencli YouTube/Reddit/X, reddit-search.sh, mcpx Parallel and
Tavily, Civitai API, gh, yt-dlp (subtitles en-orig, 2160p sections), ffmpeg, PIL grids and crops, three helpers (Gap 2,
3, 4) · **failed** · YouTube downloads and subtitles after ~15:20 (bot wall, IP rate limit; three retries; not
cookie-bypassed); `opencli youtube transcript` (no data); WebFetch on ltx.io ("Header overflow"; fetch.py got only the
shell); the `frames.sh` sheet for a 12-frame request came out as one unreadable 19200-px row, replaced by my own grid
script · **not tried** · Chrome/camofox for YouTube; the Gemini video API (lead-only); ChatGPT (lead-only); local
speech-to-text on the Turkish and Arabic clips (faster-whisper not installed in the system Python); bilibili/Xiaohongshu.
