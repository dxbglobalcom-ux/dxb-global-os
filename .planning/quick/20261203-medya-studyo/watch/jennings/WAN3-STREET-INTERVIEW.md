# How @simonecanciello's Wan 3.0 street-interview clip was made

Hand of the Media Studio lead, 2026-12-03. The clip: https://x.com/simonecanciello/status/2128204209787220363 (posted 2026-12-02 19:06 UTC; 342 likes, 29,924 views when read on 2026-12-03).

## 0. The answer in five lines

1. **It is not text-to-video, and it is not built from nothing.** It is a **video-to-video re-cast**. A real, filmed street-interview clip (`{video1}`) fixes the camera, the walk, the hard cut, the mic choreography, the timing and the street. Two AI **character sheets** (`{image1}` Santa, `{image2}` the interviewer) replace the people. A new script replaces the speech. The maker published the prompt in his own reply (§2), and the prompt says this plainly: "Use {video1} as the strict visual reference for movements, facial expressions, microphone handling, camera angles, framing, editing, background and overall aesthetic… Ignore the original dialogue."
2. **Platform:** Arcads (arcads.ai), model "wan 3.0" (his words). Settings beyond "13-second vertical 9:16" are not stated.
3. **Takes:** he names one price, "$1.59", and says nothing about how many generations he ran. No evidence was found for or against the CEO's guess of 20–30 tries (§5).
4. **Sponsorship:** the "try it yourself" link carries his tracking code (`arcads.ai/?comet_custom=simonecanciello`), and the post advertises Arcads' "50% off for cyber monday". The post has no #ad label. It is an affiliate-style promotion of Arcads, not a Wan/Alibaba programme as far as found (§6).
5. **What we do not have:** the reference video `{video1}` (the real interview he re-cast), the script he used, the image model for the sheets, the Arcads settings, and the number of takes.

---

## 1. Sources

| What | URL | Read how |
|---|---|---|
| The post (text, video, 2 images) | https://x.com/simonecanciello/status/2128204209787220363 | `opencli twitter thread` 2026-12-03, all 18 replies read |
| His reply with the full prompt | https://x.com/simonecanciello/status/2128205522012868998 (19:11 UTC, 11 likes) | same thread fetch; quoted whole in §2 |
| His reply "try it yourself" (Arcads link) | https://x.com/simonecanciello/status/2128205623200530809 | t.co resolved with curl → `https://www.arcads.ai/?comet_custom=simonecanciello` |
| His answer on character sheets | https://x.com/simonecanciello/status/2128453964383613142 | "they're pretty easy to create, i shared some prompts a few days ago! check my profile" |
| His answer on organic use | https://x.com/simonecanciello/status/2128454239127257235 | "sure, just make sure to warm up your account before posting!" |
| Character sheet 1 (interviewer) | https://pbs.twimg.com/media/HYjmaPHWUAA0ITM.jpg (1448×1086) | downloaded `?name=orig`, looked at full size |
| Character sheet 2 (Santa) | https://pbs.twimg.com/media/HYjmaPIWsAIPqJX.jpg (1448×1086) | same |
| The clip | `~/.cache/link-watch/ads/W-simonecanciello-2128204209787220363-0.mp4` (1080×1920, 24 fps, 13.08 s, stereo 48 kHz) | ffprobe; 1 frame/s (13 frames); 6 frames/s over 5.5–7.7 s; cut detection (`scdet`); full-resolution crops of faces, hands, mic and signs; audio silence map |
| His timeline, 2026-10-05 → 2026-12-03 | https://x.com/simonecanciello | `opencli twitter tweets --limit 80`: 80 posts read |
| Profile | same | bio "building mobile apps & posting app + marketing ideas everyday."; 31,038 followers; verified; joined 2024-03-21 |
| Quote-posts | X search `quoted_tweet_id:2128204209787220363` and "simonecanciello street interview" | none found |
| Alibaba Wan 3.0 guide | https://help.aliyun.com/en/model-studio/wan3-video-generation-guide | full page saved via dxb-research `fetch.py` (scrapling door); quoted in §8 |
| Alibaba prompt guide (Wan 3.0/2.7/2.6 formulas) | https://help.aliyun.com/en/model-studio/text-to-video-prompt | same; quoted in §8 |
| Arcads model list | https://intercom.help/arcads/en/articles/17350002-ai-video-models-in-arcads (dated 2026-10-14, author Romain Torres) | WebFetch |
| Arcads home (offer) | https://www.arcads.ai/ | WebFetch 2026-12-03: "Cyber Week", "Up to 50% off", "Ends Dec 6, 23:59 ET" |

---

## 2. The post and the prompt, verbatim

**The post** (2026-12-02 19:06 UTC):
> this AI street interview costs $1.59.
>
> wan 3.0 + 2 character sheets on arcads (50% off for cyber monday).
>
> save this workflow:
>
> 1. download the video & characters
>
> 2. upload them to arcads & paste the prompt from the comments
>
> 3. replace the script with your own
>
> lmk if you want more workflows.

**The prompt**, his own reply https://x.com/simonecanciello/status/2128205522012868998, copied whole:

> Create a hyper-realistic 13-second vertical iPhone street interview featuring Santa Claus from {image1} and the female interviewer from {image2}.
>
> Use {video1} as the strict visual reference for movements, facial expressions, microphone handling, camera angles, framing, editing, background and overall aesthetic.
>
> CHARACTER IDENTITY:
>
> Strictly preserve both characters' exact facial features, hairstyles, skin tones, body proportions and outfits from their respective character sheets.
>
> Santa wears his original red velvet outfit with white fur trim and black shoes. The interviewer wears her original brown off-the-shoulder sweater, oversized charcoal jeans and brown shoes.
>
> Never modify their outfits. Preserve the microphone and black handbag from {video1} as scene props.
>
> SCENE & BACKGROUND:
>
> Recreate the exact urban environment from {video1}, including the concrete sidewalk, metal shutters, graffiti, convenience store windows, reflective storefronts and beige stone facade.
>
> Preserve natural daylight, background activity, realistic reflections and spatial continuity.
>
> PERFORMANCE:
>
> The interviewer has authentic Gen Z street interview energy: expressive, charismatic, slightly anxious and naturally funny.
>
> Include spontaneous eyebrow movements, awkward smiles, natural blinking, head tilts, brief glances toward the camera and expressive free-hand gestures.
>
> Santa behaves like an ordinary stranger approached on the street. He is relaxed, friendly and slightly amused.
>
> Precisely reproduce the interviewer's microphone handling from {video1}, including finger placement, wrist rotations, elbow movements and arm extensions. She keeps it near her mouth while speaking, extends it toward Santa during his answer and naturally retracts it afterward.
>
> CAMERA & EDITING:
>
> 00:00–00:05.80 — Recreate the handheld side-angle walking shot, preserving her walking rhythm, spontaneous gestures, microphone movements and facial expressions.
>
> 00:05.80–00:07.50 — Reproduce the abrupt hard cut to the wide two-person interview shot. She asks her question and extends the microphone toward Santa.
>
> 00:07.50–00:11 — Santa answers naturally while the interviewer listens. The camera gradually moves closer, matching the reference's framing.
>
> 00:11–00:13 — She retracts the microphone, looks toward the camera and reacts with a spontaneous smile.
>
> Use authentic handheld iPhone footage, vertical 9:16, natural camera shake, realistic skin texture, visible pores, natural shadows, smartphone compression and subtle motion blur.
>
> EXACT SCRIPT:
>
> "{script}"
>
> VOICE & DELIVERY:
>
> Generate two original, realistic voices: a casual, expressive young female voice and a deep, slightly textured male voice.
>
> Both characters must sound conversational and spontaneous, not scripted or promotional.
>
> Synchronize facial expressions, gestures and microphone positioning with each speaker's dialogue. Preserve natural street ambience, distant traffic, footsteps and realistic microphone audio.
>
> STRICT REQUIREMENTS:
>
> * Exactly 13 seconds.
> * Preserve both character sheet identities and outfits.
> * Match the reference's movements, microphone choreography and hard cuts.
> * Speak only the provided script, word for word.
> * Ignore the original dialogue.
> * Start speaking immediately.
> * Accurate lip sync and speaker separation.
> * No invented, repeated or skipped words.
> * No subtitles, captions or text overlays.
> * No additional cuts, transitions or B-roll.
> * No background music.
> * No beauty filters or artificial stabilization.
> * No identity drift or distorted hands.
>
> The result must feel like an authentic, spontaneous Gen Z street interview recorded by a real camera operator.
>
> Prioritize character consistency, natural microphone movements, spontaneous expressions, conversational chemistry and imperfect smartphone recording quality.

**What the prompt leaves out:** the script he actually used. `{script}` is a placeholder, and the post tells the reader to "replace the script with your own".

**What "download the video" means, INFERRED:** step 1 tells the reader to download *the video* (his posted clip) and *the characters* (the two sheets). The reader then uses his AI clip as their own `{video1}`. For his own generation, `{video1}` was a different, earlier video. The prompt's words "Ignore the original dialogue" and "the reference's framing" show that video had its own speech and framing, so it was most likely a real, filmed street interview. It is **not identified** anywhere in the post or the replies. Every one of his earlier workflows starts with "download a viral tiktok… without the watermark" (§7).

---

## 3. The references: two character sheets

Both are 1448×1086. Each is a six-panel turnaround on a flat grey studio background: a top row of full body front, side and back, and a bottom row of head close-ups front, side and back.

- **Sheet 1, the interviewer** (`HYjmaPHWUAA0ITM.jpg`):
  - a woman of about 25 with long, straight dark-brown hair parted in the centre;
  - freckles, and a thin gold chain with a small "B" initial pendant;
  - a camel off-the-shoulder knit sweater, washed charcoal wide-leg jeans and brown boots.
- **Sheet 2, Santa** (`HYjmaPIWsAIPqJX.jpg`):
  - a heavy-set man of about 45 with a long grey-brown beard and grey hair in a man-bun;
  - tattooed hands and wrists;
  - a red velvet Santa suit with white fur trim and black boots;
  - no hat, and no glasses.
- **The prompt he points to for making such sheets:** "i shared some prompts a few days ago" (https://x.com/simonecanciello/status/2128453964383613142). The prompt he posts every time, verbatim from https://x.com/simonecanciello/status/2125353217693208876 (2026-11-24) and https://x.com/simonecanciello/status/2127077071276982544 (2026-11-29):
  > "Character turnaround sheet of the person from the reference photo, six views: full body front, side and back + super close-up front, side and back. Strictly keep 100% of face, hair, body, clothing and all details from the reference.
  > Clean gray background, consistent and natural lighting."
- **Which image model made these two sheets: not stated.** In the same weeks he names Seedream 5.5 (https://x.com/simonecanciello/status/2120237536836518377), GPT Image 2.6 (https://x.com/simonecanciello/status/2125999824369528973) and Nano Banana 2.1 (https://x.com/simonecanciello/status/2120567673482543108).
- **Where the face starts from:** his other posts say "find a pic of a girl on pinterest & ask chatgpt for a prompt to create a new character" (https://x.com/simonecanciello/status/2120237536836518377).
- **Product sheets:** for objects he posts a 2 × 4, 45°-step product turnaround prompt (https://x.com/simonecanciello/status/2124527658172088468). This clip uses none.

---

## 4. Platform and settings

| Item | Value | Status |
|---|---|---|
| Platform | Arcads (arcads.ai) | SEEN, post text |
| Model | "wan 3.0". Arcads lists "Wan 3.0 and Wan 3.0 Prime" at "24 to 2,040" credits a generation, "up to 30 seconds", with keyframes and image, video and audio references (Arcads help, 2026-10-14) | SEEN in post; whether Prime was used is unknown |
| Inputs | 1 reference video + 2 images (`{video1}`, `{image1}` Santa, `{image2}` interviewer) | SEEN, prompt |
| Duration | "Exactly 13 seconds"; the clip measures 13.08 s | SEEN + measured |
| Aspect ratio | "vertical 9:16"; the clip is 1080×1920 | SEEN + measured |
| Resolution | 1080×1920 as served by X. His Prime "yapping" clip of 2026-12-01 is 720×1280, so this one was probably generated at 1080p | INFERRED |
| Frame rate | 24 fps. Alibaba's API says "MP4, 30fps". His 720p Prime clip (2127898999416045731) is 30 fps; his 1080p Prime clip (2115467971996914053) is 24 fps. So this clip was either re-exported after generation or the Arcads route outputs 24 fps | measured; cause unknown |
| Audio | native audio from the prompt (two "original" voices, ambience, "No background music") | SEEN, prompt; not heard |
| Seed, negative prompt, prompt-extend | not stated | unknown |
| Price | "$1.59" with "50% off for cyber monday" | SEEN. Full price was therefore about $3.18 for 13 s (≈ $0.24/s), INFERRED |

For scale (not Arcads): fal.ai lists Wan 3.0 at "$0.05 480p, $0.10 720p, $0.20 1080p per second" and Prime about 40 % higher. This figure comes from a search summary, not from the fal page itself. At 1080p, 13 s ≈ $2.60.

---

## 5. How many generations? The CEO's question ("Belki 20-30 tane üretmiş. Ondan sonra seçmiş")

- **What he says:** only the price, "this AI street interview costs $1.59". He gives no take count for this clip.
- **What he says elsewhere:**
  - "this video was made in one shot using a reference video + character sheet. $0.80 for a 15s video." (https://x.com/simonecanciello/status/2113661709760311501, 2026-10-23)
  - "you need a good character sheet to avoid wasting credits on failed generations… less failed generations = less wasted $$$." (https://x.com/simonecanciello/status/2124527658172088468)
  - "if your character sheet is bad, you'll just waste tokens." (https://x.com/simonecanciello/status/2111099437065855376)

  So he admits that failed generations happen and blames them on a bad character sheet.
- **What the price tells us:** $1.59 for 13 s is in the range of one Wan 3.0 generation at 1080p on a discounted plan (§4). If he had made 20–30 takes, his true cost would be $30–50, and the post's "costs $1.59" would be the price of the kept take only. **This cannot be settled from public material.**
- **Why few takes are plausible here (engineering reading, not his words):**
  - The real reference video carries everything that usually fails in text-to-video: blocking, camera path, the hard-cut timing, the mic choreography and the street.
  - The model only has to re-cast two identities and lip-sync a new 13-second script.
  - That is the narrowest job a video model can be given, so the hit rate is far higher than for a scene invented from text.
- **Commenters' view of the result:**
  - @defido: "looks absolutely nothing like the reference" (https://x.com/defido/status/2128424363536089280).
  - @magsimich: "This looks so real not gonna lie" (https://x.com/magsimich/status/2128530153554981272).
  - @egert15284168 mocks it as "PRESS GENERATE ASSETS THEN PUT IN REFERENCE AND PRESS GENERATE" (https://x.com/egert15284168/status/2128314663091761247). Whether he meant it so, this is a fair summary of how few steps it takes.

---

## 6. Sponsorship and affiliation

- **Arcads, an affiliate-style promotion.** His reply "try it yourself" links to `https://www.arcads.ai/?comet_custom=simonecanciello`, a per-creator tracking code. The same link appears on his Flux 3 Max post (https://x.com/simonecanciello/status/2119093835179401479). The post repeats Arcads' current offer: the Arcads home page shows "Cyber Week… Up to 50% off… Ends Dec 6, 23:59 ET" (read 2026-12-03). Arcads runs a referral programme (https://arcads.notion.site/Welcome-to-the-Arcads-affiliate-program-7e8c7051f2314491bb53b470e3f4839f). The post has no "#ad" or "sponsored" label. Whether Arcads pays him per post or per sign-up is **not shown**.
- **Other tools he promotes with links in the same weeks:**
  - FunnelFox (https://x.com/simonecanciello/status/2126339059551506901);
  - Picsart, with "here's a ref link for picsart" (https://x.com/simonecanciello/status/2124945299164823707);
  - Clueso (https://x.com/simonecanciello/status/2123161834236657992);
  - several Higgsfield retweets.

  His account is a marketing feed for AI-ad tools.
- **Wan or Alibaba creator programme:** nothing found that links this post to one.
- **Is he Arcads staff?** His bio says "building mobile apps & posting app + marketing ideas everyday." Nothing shows that he is an Arcads employee or founder.

---

## 7. His other Wan 3.0 clips, and his published method

He has published his method in pieces, as prompts inside posts. There is **no single guide, thread, course or article**. All of it is "reference video + character sheet + replace prompt":

| Date | Post | Model and cost (his words) | Method published |
|---|---|---|---|
| 2026-12-03 | https://x.com/simonecanciello/status/2128527676818256022 | model not named; "$0.67 with 2 character sheets and 0 video references. 100% AI from a single prompt" | no prompt |
| 2026-12-01 | https://x.com/simonecanciello/status/2127898999416045731 | wan 3.0 prime, $1.05 / 15 s | full prompt (EXAMPLES-SEEDANCE-WAN.md W3). Same skeleton as §2, image-only, no `{video1}` |
| 2026-11-30 | https://x.com/simonecanciello/status/2127433739810869387 | wan 3.0 prime, $0.40 | script from "gemini neon", picture from "seedream 5.5" |
| 2026-11-29 | https://x.com/simonecanciello/status/2127077071276982544 | wan 3.0 prime | **the reverse-prompt prompt** (quoted below) + the sheet prompt |
| 2026-11-26 | https://x.com/simonecanciello/status/2125999824369528973 | wan 3.0 prime, $0.20, reaction video | "Replace only the girl's identity in {video1}…" prompt |
| 2026-11-24 | https://x.com/simonecanciello/status/2125353217693208876 | wan 3.0 prime, "$0.03/sec" | sheet prompt + replace prompt with product `{object}` from `{image1}` |
| 2026-11-23 | https://x.com/simonecanciello/status/2124944638163235133 | wan 3.0 prime, $0.30 | GTA 6 "Lucia" lookalike; the workflow is in the video |
| 2026-11-22 | https://x.com/simonecanciello/status/2124595965311209562 | model not named, $0.60 / 15 s | tip: "make sure they're holding the phone & the background moves naturally. add some ambient sounds & SFX." |
| 2026-11-15 | https://x.com/simonecanciello/status/2122063438222663798 | wan 3.0 prime, $1.40 | reverse prompt with Fable 5.2, then Wan 3.0 Prime |
| 2026-11-14 | https://x.com/simonecanciello/status/2121626571387613224 | wan 3.0 prime + 3 references, $1.40 | no prompt |
| 2026-11-13 | https://x.com/simonecanciello/status/2121342149862023444 | wan 3.0 prime, $0.30 | "a good character sheet + a reference video… you can record one yourself and then swap yourself with an AI character" |
| 2026-11-10 | https://x.com/simonecanciello/status/2120237536836518377 | wan 3.0 $0.70 + seedream 5.5 $0.03 | 7-step before/after workflow (concut) |
| 2026-11-06 | https://x.com/simonecanciello/status/2118735207402553412 | wan 3.0 prime, $0.60 | hook + demo, 7 steps |
| 2026-11-04 | https://x.com/simonecanciello/status/2118046947047014616 | wan 3.0 prime, $1.40 / 10 s | "this is the exact prompt i used": replace prompt |
| 2026-11-03 | https://x.com/simonecanciello/status/2117697567098331419 | wan 3.0 prime, $2.00 | full 5-step workflow, including a GPT-Image 2.5 avatar prompt |
| 2026-10-30 | https://x.com/simonecanciello/status/2116268465463976312 | wan 3.0 prime, $0.30 | 8-step hook + demo |
| 2026-10-23 | https://x.com/simonecanciello/status/2113661709760311501 | wan 3.0 prime, $0.80 / 15 s | "made in one shot using a reference video + character sheet" |
| 2026-10-28, 10-31, 11-01, 11-02, 10-20, 10-21 | 2115467971996914053 · 2116597642323280009 · 2116945008842654050 · 2117290437614477519 · 2112565359815356517 · 2112923404823364046 | wan 3.0 prime, $0.20–$2.00 | claims only, e.g. "wan 3.0 prime > seedance 2.5" |

**The reverse-prompt prompt**, verbatim from https://x.com/simonecanciello/status/2127077071276982544. He feeds the real video to an LLM; on 2026-11-15 he names Fable 5.2:
> "Analyze this reference video frame by frame and generate a detailed, ready-to-use prompt to recreate it as closely as possible (1:1) using a provided character sheet.
>
> Custom script: {script}
>
> Include:
> - Output & references: format, duration, character identity and consistency.
> - Scene & background: environment, objects, colors, textures, depth and positioning.
> - Acting & expression map: gestures, posture, facial expressions, eye movements and micro-expressions.
> - Timeline: timestamped breakdown of movements, dialogue, expressions and camera changes, adapted to the custom script.
> - Camera rules: framing, angles, handheld motion, shake, focus and perspective.
> - Lighting & realism: shadows, exposure, skin texture and authentic smartphone quality.
> - Dialogue & voice: use the custom script EXACTLY, word for word, with natural pacing, accurate lip sync and a new voice (never clone the original).
> - Audio mix: ambience, background noise and microphone characteristics.
> - Negatives: no AI artifacts, identity drift, unnatural movements or unwanted text.
>
> Preserve the original video's timing, composition, acting and imperfections while adapting speech and lip movements to the custom script. Be extremely specific, avoid assumptions, and output ONLY the final copy-paste-ready generation prompt."

The §2 street-interview prompt has exactly the shape this meta-prompt asks for: identity, scene, performance, timestamped camera, script, voice, negatives. **INFERRED: the §2 prompt was written by an LLM from the real reference video using this meta-prompt.**

**The short replace prompt he used before the long one**, verbatim from https://x.com/simonecanciello/status/2118046947047014616:
> "Replace the girl in {video} with the girl in {character sheet}.
> Keep the same movements, camera quality, voice tone, background sounds, and hand gestures.
> Remove ALL on-screen text. NO subtitles, NO captions, NO text overlays at any point.
> Replace the original speech with this EXACT script, word for word. Pronounce every word clearly with natural pacing and accurate lip sync. Do not skip, change, rush, or cut off any words. Make sure the entire script is spoken.
>
> {script}"

---

## 8. The clip, second by second

Measured:
- **One hard cut at 5.67 s.** `ffmpeg scdet`, score 15.8; every other frame change is under 8. The prompt asked for 5.80 s.
- **Audio silence map** (silencedetect −35 dB, 0.3 s):
  - sound 0–5.10 s, gap 5.10–5.71;
  - sound 5.71–6.98, gap 6.98–7.67;
  - sound 7.67–10.65;
  - quiet 10.65–12.98.

  This matches the prompt's timeline: she talks from the first frame ("Start speaking immediately"); there is a pause at the cut; her question runs about 5.7–7.0 s; Santa answers about 7.7–10.6 s; her silent smile runs from 11 to 13 s. Mean volume −17.2 dB, peak −0.5 dB.

| s | Shot | What is on screen (my eye, full-resolution crops) |
|---|---|---|
| 0 | A: handheld side-angle walking, close medium | She walks along a rolled-steel shutter with graffiti, a small black lavalier-style mic held to her mouth, rings, a black shoulder bag. Hair strands are clean. |
| 1–3 | A | Convenience-store window: "ATM" sticker, a blue "A" NYC health-grade card, an "OPEN" sign mirrored in the reflection, shelves of goods. All the text is coherent. Rings, a silver watch and bracelets hold. Her free hand gestures with correct fingers (2 s crop). Some teeth visible, natural. |
| 4–5 | A | She turns toward the camera and smiles. Glass-door reflections of brick buildings, a traffic light and a lamp post. Skin is smooth and soft. Freckles from the sheet are not visible (compression or drift). |
| 5.67 | hard cut | |
| 6–7 | B: wide two-shot in front of a beige stone and glass storefront; the camera arcs to her side | Both people full figure. Santa matches his sheet: man-bun, long grey beard, tattooed hands, red suit with fur trim, black boots. Her outfit matches her sheet: camel off-shoulder sweater, charcoal wide jeans, brown boots. |
| 8–10 | B, the camera moves closer (as the prompt asks) | She extends the mic toward Santa; he talks in profile with his mouth open. Through the window, a red store sign, parked cars and pedestrians are fine. Reflections of a fire-escape brick building in the glass are coherent. |
| 11–12 | B | She pulls the mic back and smiles at the camera. A pedestrian and a stroller in the deep background are fine. Santa's hand and cuff hold. |
| 13 | end | |

**My eye:**
- **Phone size:** passes as a filmed TikTok street interview. The walking-shot energy, the hard cut, the wide-angle phone lens distortion at the frame edges, the hard New York daylight and the coherent signs all sell it.
- **Full screen:** mostly passes. The tells are:
  1. Her skin is smooth and soft, with no pores; partly X's re-encode.
  2. Her face has drifted from the sheet: rounder cheeks, fuller lips, freckles gone. It is the same "type", not the same person. I agree in part with @defido.
  3. Santa's mouth during his answer cannot be judged from frames.
  4. The "B" pendant from the sheet cannot be read in the clip.

  No hand or finger errors in the frames looked at.
- **Sound and lip-sync:** they cannot be judged from frames, and no transcription was run. No commenter speaks about the sound.

**What is fixed in this clip** (all of it came from the reference video, by the prompt's own words):
- camera: handheld iPhone, wide lens, side-angle walk, then a wide two-shot that pushes in;
- light: hard natural daylight with storefront reflections;
- wardrobe: from the sheets, plus the bag "from {video1}";
- mic: small black clip-mic held in the hand, "from {video1}";
- one hard cut at about 5.8 s;
- dialogue: about 13 s in total, three beats — her line while walking, her question, his ~3-second answer.

---

## 9. Alibaba's own Wan 3.0 guidance, quoted

From https://help.aliyun.com/en/model-studio/wan3-video-generation-guide (no "Updated at" date shown):
- "wan3.0-video / wan3.0-video-prime is an All-in-One model that covers all the following task types without switching model names."
- "Natively supports up to 30-second multi-shot narratives with auto-generated synchronized dialogue, BGM, and sound effects."
- "Supports single-shot and multi-shot storyboard format (4~6 seconds per shot, with timestamp annotations)."
- Parameters: "`resolution`=480P/720P/1080P (default), `ratio`=21:9/16:9/4:3/1:1/3:4/9:16, `duration`=2~30 seconds or -1 (smart duration)."
- "Provide up to 20 reference materials (images, videos, audio, documents, web pages), and the model automatically understands the reference intent to generate video. In the prompt, use "Image 1" or "Img 1", "Video 1", "Audio 1", etc. to refer to the corresponding materials in the `input.media` array by their order."
- "**Character/object reference**: Provide character or object images to generate video with consistent appearance."
- "**Camera movement/action reference**: Provide a reference video to replicate its camera movements or action choreography."
- Video reference limits: "Up to 5 clips, total duration ≤15 seconds, each file ≤100MB."
- "When video input is provided, input + output total duration ≤30 seconds."

  This explains the 13-second length: a reference clip of ≤15 s plus an output of the same length fits under 30 s. INFERRED.

From https://help.aliyun.com/en/model-studio/text-to-video-prompt:
- **Reference-to-video formula (Wan 3.0/2.7):** "Prompt = Reference identifier + Action + Scene + Lines (optional) + Background music (optional)". "Use 'Image n' or 'Video n' to refer to uploaded files, where n is the file's index within its type. Images and videos are numbered separately." "The model can reference the subject's appearance, motion characteristics, and voice timbre (if present), and also supports referencing the background."
- **Lines:** "When you describe lines in the prompt—for example, 'X says: 'xxx''—the model preserves them exactly. If you do not describe lines, the model adds them freely. To suppress lines entirely, write 'No dialogue.'"
- **Background music:** "When you omit background music in the prompt, the model selects it based on context and content. To suppress background music, write 'No background music.'" His prompt does this.
- **Multi-shot formula (Wan 3.0/2.7/2.6):** "Prompt = Overall description + Shot number + Timestamp + Shot content". Example: "Shot 2 [4–6 s] Hard cut transition, fixed camera position…"
- **Single-shot note:** "To generate a single continuous shot, write 'Generate single shot.'"
- **Sound formula:** "Voice = Character's lines + Emotion + Tone + Speed + Timbre + Accent". Example: "He says, "Study hard and make progress every day," in a relaxed tone, at a moderate speed, with a clear voice, in American English."

**Where his prompt departs from Alibaba's syntax:**
- He writes `{image1}`, `{image2}`, `{video1}` where Alibaba writes "Image 1" and "Video 1". INFERRED: Arcads maps its uploads to these placeholders; no Arcads documentation of this was found.
- He writes timestamps "00:00–00:05.80" where Alibaba writes "Shot 1 [0–3 s]".
- He puts the dialogue in one "EXACT SCRIPT" block, where Alibaba writes "X says: '…'" per speaker.

---

## 10. RECONSTRUCTION — the recipe to reproduce this kind of clip

**This is not his published method.** His published parts are the prompt (§2), the sheet prompt (§3) and the reverse-prompt prompt (§7). The order and the missing pieces below are my reconstruction, marked INFERRED where not his words.

1. **Reference video.** He takes a real, viral 9:16 street interview of ≤15 s: one walking shot, a hard cut, then a two-shot with the mic passed. His own source is unknown. His habit: "download it without the watermark" (https://x.com/simonecanciello/status/2118735207402553412). His clean alternative: "you can record one yourself" (https://x.com/simonecanciello/status/2121342149862023444). For the holding the clean road is to **film our own reference** on a phone: two staff members, one street, one hard cut, 13 s.
2. **Characters.** A face picture, then a six-view turnaround sheet with his verbatim sheet prompt (§3), one sheet per person. He makes them on Seedream 5.5, GPT Image 2.6 or Nano Banana; which one he used here is unknown. The outfit is chosen in the sheet and named again in the video prompt.
3. **Prompt.** Feed the reference video plus the script to an LLM with his reverse-prompt meta-prompt (§7). Out comes a prompt shaped like §2: identity, scene, performance, timestamped camera matching the reference's cut, "EXACT SCRIPT", two voices described by age and texture, ambience, "No background music", strict negatives. INFERRED from the identical structure.
4. **Script.** Fit the reference's beats: about 3 s of opener while walking, about 1.5 s of question, about 3 s of answer, about 2 s of silent reaction. 13 s holds roughly 30–35 spoken words. INFERRED from the silence map.
5. **Generate.** Wan 3.0 (or Prime) with reference-to-video: one video, two images, 9:16, 13 s, probably 1080p, audio on. On Arcads, or on any Wan 3.0 route that takes a reference video. Alibaba's API: `wan3.0-video`, `input.media` with `reference_video` plus two images; in the prompt write "Video 1", "Image 1", "Image 2".
6. **Select.** Check identity against the sheet, the hands, the mic, the signs and the lip-sync of each line. Re-roll if needed. His only stated rule is a good sheet. The take count is unknown.
7. **No edit.** The cut is inside the generation; no music; post the output as it comes. His only finishing step, for hook + demo formats, is concut or CapCut to attach a demo.

---

## 11. What could not be done, and why

- **The reference video `{video1}` was not found.** He never names or links it. A search of his replies and of X turned up nothing.
- **The script he used is unknown.** The prompt holds only `{script}`, and the speech was not transcribed (no transcription allowed in this job).
- **The take count is unknown.** See §5.
- **Wan 3.0 or Prime, the resolution setting, and the Arcads credit cost per second** are not published. The Arcads help page gives only "24 to 2,040" credits a generation, and the Arcads pricing page (`/pricing`) returned 404.
- **Quote-posts:** the X search returned none.
- **The images inside his earlier posts** (other sheets and comparison videos) were not downloaded; only their texts were read.
- **Sound and lip-sync** were not judged. Frames cannot show them. Only the silence map was measured.
- **opencli** printed "Update available: v1.8.7 → v2.0.3" and still worked. No update was installed.
