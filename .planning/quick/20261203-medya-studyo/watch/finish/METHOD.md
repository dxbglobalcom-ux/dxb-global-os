# Finish pass: realism fixes, flat-then-grade, the edit of an AI film, and the synthetic-person kit

Written 2026-12-03 for the DxB Media Studio job (brief: `briefs/COMMON.md`). Four uploads, each watched to the end with the picture.
Job folder: `/home/dxb/DxB Global OS/.planning/quick/20261203-medya-studyo/watch/finish/`.

## 0. What was done, and how far it can be trusted

| # | Video | What I did |
|---|---|---|
| 1 | **Artlist, "Why Your AI Video Looks Fake (and How to Fix It)"**, https://www.youtube.com/watch?v=VHEWQVyA1f0, @artlist_io, uploaded 2026-11-26, 17:04, 43,222 views on 2026-12-03. Presenter: "Jordan" (name on his Claude screen). | **Watched.** Read the whole English transcript and the description. Read all 14 scene-cut sheets (213 frames); every graphic passage at one frame per 2 s (19 sheets); the 1:23 opening short film at one frame per second (6 sheets); four recap sheets; the end reveal. Downloaded nine 4K passages and read sharp crops of every prompt, settings bar and comparison. **Downloaded and read his two free Claude skills** from the public Drive folder in the description (copied to `artlist-skills/`). |
| 2 | **Onur Naci Öztürkler, "Claude'a videomu editlettim, ve benden de iyi yaptığı şeyler var... (Seedance 4K LOG video)"**, https://www.youtube.com/watch?v=XObWXCyDrlY, uploaded 2026-11-21, 18:09, 60,297 views. | **Watched.** Read the whole Turkish transcript (`tr-orig`). Read all 11 scene-cut sheets, 11 sheets at one frame per 3 s over every screen passage, the comparison passage 14:00–15:19 at **one frame per second** in 4K (4 sheets + raw clip sheet). Downloaded 4K passages and read sharp crops of the Claude Code prompt, the three Seedance prompts, Claude's status messages, the file properties, the cost table and the effect stack. |
| 3 | **Onur Naci Öztürkler, "SIFIRDAN YAPAY ZEKA FİLMİMİ KURGULADIM, VE SONUÇ... 🔥 (Premiere Pro Dersleri)"**, https://www.youtube.com/watch?v=4LkdNZOORhM, uploaded 2026-11-27, 47:42, 33,300 views. | **Watched.** Read the whole Turkish transcript. Read all 17 scene-cut sheets (270 frames) **plus one frame every 10 s across the whole 33-minute editing passage (02:40–36:20, 13 sheets)**, plus one frame per second over both grain before/after passages (02:52–03:15, 12:28–13:10). Read ~25 full-size 1080p frames of every panel that mattered (effect controls, reverb editor, Lumetri, keyboard map, speed dialog, scene-edit dialog, translate dialog, Adobe Stock SFX browser, audio gain, Warp Stabilizer, file browser). **4K was refused** ("confirm you're not a bot") at 15:3x; all reads here are from the 1080p file, which was sharp enough for every panel value quoted. The finished 9-minute cut (36:18–46:25) was read from the scene-cut sheets (one frame per shot). |
| 4 | **Onur Naci Öztürkler, "BU YAPAY ZEKA İNFLUENCERLARI İŞSİZ BIRAKACAK... 🤯"**, https://www.youtube.com/watch?v=PgyZdNthPjI, uploaded 2026-11-07, 19:56, 36,604 views. | **Watched.** Read the whole Turkish transcript. Read all 15 scene-cut sheets (235 frames) and ~35 full-size 1080p frames of every panel, result and reference. 4K refused (same bot wall); 1080p was legible. |

**Audio-track trap (worth a line in any watch skill).** The three Turkish uploads carry YouTube's **auto-dubbed English audio as the default track** and an `en-orig` caption that is a translation. I took the Turkish original audio (`-f "bv*+ba[language=tr]"`) and the `tr-orig` captions. The `en-orig` files are kept beside them in `transcripts/` as a cross-check.

**Speech-to-text mishearings** (frames give the real names): "Cloud" = Claude; "Siden's / Sea dance / Cance" = Seedance; "Cream 5.5" = Seedream 5.5; "Hicksfield / Fix yer" = Higgsfield; "Magix" = MAGI-2; "Splice Crime Library" = Spunkram Library; "Gen Jutsu" = Genjutsu; "Artless MCP" = Artlist MCP.

**Exclusions kept.** MAGI-2 is not evaluated: video 3's film was generated with MAGI-2 on Higgsfield (seen at 02:50, `higgsfield.ai/ai/video?model=magi_2`, Model MAGI-2, 1080p, 1920x1080, created November 26, 2026). I report only the edit and finish, and say nothing about the model's quality. Higgsfield sponsor material (video 2 description link; video 4 is built around a Higgsfield product with a sponsor link) is not pitched here; what the creator himself does on the platform is reported.

**Honest re-framing of two briefs.**
- **Video 2 is not "ask a video model for LOG, then grade it".** The LOG footage is **his real camera footage** (a Lumix file `PS5M2272.MOV`, graded with Dehancer Pro + Lumetri). Claude Code used Seedance 2.5's *edit* mode to **re-shoot his real LOG clip from three invented camera angles at 4K**, with each prompt ending "same flat low-contrast log color as the source", and then **copied his existing grade onto the AI clips**. That is the LOG method shown, and it is reported exactly as shown.
- **Video 4 is not "how a consistent invented person is designed".** It is how he cloned **himself** (a real person, with consent) for reels: a three-view sheet made from his own home photos, a cloned voice, and Higgsfield's "Genjutsu for Reels / Shorts Studio", which copies the format of any reel. No invented person, no LoRA, no face tool is shown. The invented-person half of the kit is filled from video 1 (Artlist's character-sheet method and its published skill).

**Files.** `transcripts/` (VTT + timed TXT + descriptions), `frames/` (sheets and full frames; `frames/4k/` sharp crops), `artlist-skills/` (the two SKILL.md files from Artlist's public Drive folder, dated 2026-11-26 inside the zip). Video files are in `video/` (large; delete when the lead is done).

---

# VIDEO 1 — Artlist: "Why Your AI Video Looks Fake (and How to Fix It)"

## 1.1 Topic map

| Time | Topic (chapters from the description, checked against the picture) |
|---|---|
| 00:00–01:23 | The short film, all Seedance 2.5 at 4K on Artlist: a night-shift exam room (Black doctor in his fifties, white coat, **green tie**; red-haired nurse in **rose scrubs**; patient in cap) shot down a dark hallway; low angle on the doctor with a clipboard under a fluorescent; nurse in tears; then the patient (the presenter) in a grimy green-tiled bathroom peels a **plastic face mask** off in the mirror, drops it in the sink. Over it, voices recite the classic magic words ("ultra realistic 8K… Unreal Engine 5… flawless skin… trending on ArtStation… not AI") and end "Plastic, plastic, fake." |
| 01:24–02:20 | Seedance went 4K on Artlist. "4K is an amplifier": a right shot looks more real than anything; a wrong one magnifies every error. Four fixes, easiest to hardest; all help at 1080p too. |
| 02:21–03:16 | Why it looks plastic: (1) what you don't tell the model it guesses, and it guesses "the safest, most average version" = the plastic look; (2) like real shooting, shots look off when light and scenery lack **motivation and direction** (flat light on a cloudless sunny day looks wrong even IRL). |
| 03:17–03:35 | The whole game: stop making Seedance guess; motivate lighting and scenery in every shot. |
| 03:36–04:22 | Fix 1 starts: organise an Artlist project with sub-folders (character refs, location refs). Artlist MCP lets Claude/ChatGPT generate straight into a named folder. |
| 04:23–07:23 | Character sheets for **invented** people: Seedream 5.5, 3K, 16:9; close-up 3/4 + standing 3/4 + back, grey neutral backdrop, neutral light. Larger head = more detail. Headless-wide trick is for consistency, not realism. Four takes from Claude's description; favourite starred. A Claude skill does all this (published, read in §1.5). |
| 07:24–08:26 | **Real people: photograph them, don't generate them.** Phone is fine; grey or neutral wall; 3/4 face close-up + full body front + back. "No AI model's skin is going to beat your actual skin." |
| 08:27–09:24 | Location references with motivation: same request, generic vs directed prompt; one ceiling tube; thriller atmosphere; anamorphic lens imperfections; a little overexposure and glow. Fixed an over-strong flare by one follow-up. |
| 09:25–09:54 | Check characters **in their room**: nurse in blue scrubs vanished against the blue room → re-made in rose scrubs. |
| 09:55–10:45 | A composited starting frame usually makes it **worse**: any imperfection in the generated start image is magnified; Seedance 2.5 combines separate references better. |
| 10:46–12:40 | Fix 2: cheap storyboards before any video — ~10 frames at 50 credits each (whole clinic scene < 500) vs 6,000 credits for one 30 s 480p Seedance draft. Caught a chart behind his head; re-blocked close-ups with the clipboard in the foreground at low angle. Storyboards are for "framing and staging only, never as a starting image". |
| 12:41–14:03 | Fix 3: **the detail budget** — every shot has a budget of detail and attention. Slow reveal + precise camera move + mask peel + identical face in one shot fell apart → split the 30 s scene into three 10 s generations. 4K gives pixels, not attention. |
| 14:04–14:55 | Detail shots carry realism: close-ups of one thing (handwriting, hair and skin as the mask peels) plant texture the viewer carries into the wides. The glossy plastic close-ups make the real skin contrast harder. |
| 14:56–15:29 | The 480p test: if the 480p draft already reads crisp, it will hold at 4K. Sharpness comes from references, direction and budget, not resolution. |
| 15:30–16:20 | Fix in the edit: very subtle film grain over everything — "you just don't want anything on screen to be perfectly still"; it hides micro-errors (a ghost of the plastic hands lingering in the background blur for a few frames after a cut). |
| 16:20–17:04 | Final tip: the characters' humanity — **act the performance out yourself** (he was AI-acting this whole video: the presenter footage in the loft and home office is itself generated; seen at 16:32–16:53 the room and angle change). Points to a separate video on this. Outro, free Claude skills. |

## 1.2 Method, step by step (every prompt and setting copied as seen)

**Tools on screen:** Artlist web app ("Artlist Business"), Seedream 5.5 (image), Seedance 2.5 (video), Claude desktop on **Opus 5.5** with the **Artlist MCP** connector. Editing: Premiere Pro + After Effects (description). Music/SFX from Artlist.

**Step 0 — Organise (03:36).** New Artlist project, sub-folders "character references", "location references". With the MCP connected, tell the LLM once: generate everything into project X, folder Y, until told otherwise. Connector (description): Claude → Settings → Connectors → Add custom connector, name "Artlist", URL `https://mcp.artlist.io/mcp`.

**Step 1 — Character sheet, invented person (04:23–07:02).**
- Model/settings bar (4K crop, 08:10): `Image · Seedream 5.5 · 16:9 / 3K / Auto · Style kit`. Graphic 04:50: `SEEDREAM 5.5 · 3K · 16:9 · GREY NEUTRAL BACKDROP`, panels labelled `CLOSE-UP · 3/4`, `STANDING · 3/4`, `BACK`.
- His request to Claude (06:36, exact): *"Use Seedream 5.5 at 3K, 16:9 and give me four different takes on what this doctor should look like: a doctor in his fifties, no specific ethnicity — I want options. Make him authoritative but kind, and have him look overworked."* He adds it must not be "comically over-the-top", and describes how the person feels/thinks/acts, not only looks.
- Why the large head (05:30 graphic): `CLOSE-UP · DETAIL HOLDS` vs `PULLED BACK · DETAIL LOST` (magnifier on cheek pores).
- The full Claude skill he uses is published; its rules and template are in §1.5 and are the strongest single artefact of this video.

**Step 2 — Character sheet, real person (07:24).** Photograph, don't generate: 3/4 face close-up + full body front + back; grey backdrop or neutral wall; phone is fine; unprocessed.

**Step 3 — Location plate with motivation (08:27–09:24).**
- Bar: `Image · Seedream 5.5 · 16:9 / 3K / Auto`.
- His Claude request (09:00, read from the 4K frame; last words cut, completed from speech): *"Please give me a hospital waiting room shot from down a hallway looking with a patient table in the very middle. The dark hallway frames the room to direct the viewer's eye. The room is lit with fluorescent light from the ceiling with primarily blue hues. The environment is dark and primarily lit by one tube light from the ceiling which has the atmosphere of a thriller film, shot on an anamorphic lens, with slig[ht imperfections towards the edges of frame]."* Speech adds: "a little bit of overexposure, a little bit of glow around the lights. Real cameras do stuff like that and the video will carry that straight through."
- Correction loop (09:22, exact): *"This is literally flawless, but I just need the anamorphic flares to be wa[y more subtle]"*.

**Step 4 — Check the person in the room (09:25).** Graphic: `FINAL SCRUBS` (rose) vs `BLUE SCRUBS` (navy, disappears into the blue-teal room). Re-made the same sheet with only the scrub colour changed.

**Step 5 — No composited start frame (09:55).** Give Seedance the separate sheets + the empty plate; do not build a still of the people in the room first.

**Step 6 — Cheap storyboard (10:46–12:40).** `REFERENCES · ON HOLD` → `STORYBOARD · 10 FRAMES`, "super cheap, super basic frames of every beat… who's there, how big are they in frame, and where is the camera". 50 credits/frame; scene < 500; vs 6,000 credits for one 30 s 480p Seedance draft. Revision shown at 12:15: `SAME BEAT · NEW FRAMING` — "Correct, but empty." → "Clipboard in the foreground." (low angle, clipboard partly in foreground).
- Hand-off message to Claude (12:40, exact): *"I've got storyboard frames for this scene. Use them for framing and staging only. Never as a starting image. Combine them with my character sheets and the hallway location."* Claude's reply: *"Got it. The storyboards only set framing and staging, never the start frame. Your character sheets and the hallway carry the look. The Seedance prompt is written. How do you want to run it?"* with two buttons: "Generate it here with the Artlist MCP" / "Give me the prompt to paste into Artlist".
- Resulting Seedance prompt in the Artlist bar (12:40, visible part): *"Hospital hallway, night shift. The doctor and nurse from the character sheets walk toward camera side by side, unhurried. Low angle, the nurse's clipboard partly in the foreground, soft focus. Cool fluorescent overheads hum and flicker faintly; warm practical…"* Bar: `Image Reference · Video Reference`, `Video · Seedance 2.5 · 16:9 / 480p · Style kit · Unlimited (off) · Generate`.

**Step 7 — Detail budget: split and isolate (12:41–14:55).**
- Failure shown (12:50, `ONE GENERATION · ALL AT ONCE`, `FIX 03`): the bathroom beat in one 30 s take — face smeared in the plastic film.
- Fix (13:30, `SAME SCENE · SPLIT INTO THREE`): `GENERATION 1 · 10s` "The reveal", `GENERATION 2 · 10s` "The face peel", `GENERATION 3 · 10s` "Sink to the new face".
- Detail-only shot prompt (15:10, exact visible part): *"Bathroom at night, one bare bulb above the mirror. Extreme close-up, 100mm macro: a fingernail lifts the edge of the plastic face mask at the jawline and peels it back, revealing real stubble and pores underneath. Shallow depth of field, the latex catches the…"* — `Video · Seedance 2.5 · 16:9 / 480p`.

**Step 8 — 480p test (14:56).** Draft at 480p; if it already reads crisp and detailed, render at 4K.

**Step 9 — Grain in the edit (15:30).** "A really subtle film grain over the top of everything. Less is more." Grain plug-in and amount **not shown**.

**Step 10 — Performance (16:20).** Act the performance out yourself; details are in another video (not watched here; end screen).

## 1.3 Each cause of the fake look and its fix, with the shown result

| Cause he names | Fix | Shown result (as I saw it) |
|---|---|---|
| Unspecified = average = plastic | Specify age, mood, wear, light, lens, flaws | Doctor sheet: pores, grey stubble, under-eye bags, uneven tone at 3K (05:30 magnifier). |
| Unmotivated, everywhere-light (HDR look) | Name the practical sources; let darkness stay dark | Hallway plate (09:00 "The result"): one ceiling tube, dark corridor framing, cool blue — reads as a real set. Opening film keeps that light. |
| Clean perfection | Ask for small camera faults: slight overexposure, glow, anamorphic edge imperfections (then dial back) | Flare toned down after one follow-up; no before/after frame of the flare change shown side by side. |
| Wardrobe merges with the set | Contrast wardrobe against the room (60-30-10 in the skill) | Rose scrubs vs navy scrubs comparison (09:35). In the film the nurse reads clearly. |
| Composited start frame | Separate references, no start still | Claim with reasoning; no side-by-side shown. **CLAIM ONLY**. |
| Too much asked of one shot | Split into 10 s generations; isolate detail shots | One-take bathroom failed (12:50) vs split result (film 00:44–01:22) holds the face and the peel. |
| Resolution mistaken for detail | 480p test | 480p vs 4K wipe on the peel close-up (14:58–15:05): both read detailed; 4K resolves individual stubble hairs, follicles and the scalloped latex edge. |
| Perfectly still surfaces betray texture; cut ghosts | Subtle grain over everything | Demonstrated with the plastic hands ghost in the nurse shot's blur (16:00–16:08); "without grain it's easier to notice" — **no without/with frame pair shown**; CLAIM-supported only by the circle annotation. |
| Lifeless acting | Act it yourself | Not shown in this video. **CLAIM ONLY** here. |

## 1.4 The evidence, strictly

- **Opening film (4K frames read at 00:29, 00:37, 01:13).** Skin: the nurse's close-up holds freckles, pores, wet lower lids and a tear track; the doctor's skin shows grain-sized texture, grey stubble and a natural specular on the forehead — not waxy. Hair: nurse's flyaway red hairs in the bun read real. Eyes: wet, with real catchlights from the tube. Light: single cool overhead with fall-off; the bathroom has one bare warm bulb and green tile; motivated. Colour: teal/green night palette, consistent across shots.
- **Would it pass as filmed?** The clinic shots largely would, as a short-film still. **Seams that remain:** the nurse's crying face is very symmetric and "beautiful sad"; the doctor's low-angle shot has slightly over-clean coat folds; the presenter's own face in the mirror shot (00:44) has smooth, slightly waxy cheeks compared with the nurse — the generated presenter is the least convincing person in the film. The plastic hands (deliberately glossy, 14:45) show how the "plastic" look is *made on purpose*: specular streaks on knuckles, no creases.
- **Motion:** read only from frames; the frame sheets show walking and head turns without visible warping. I did not judge motion at full frame rate.
- **The presenter is AI.** From 16:32 the presenter switches rooms and angles; he says he has been "doing that throughout the duration of this entire video" (acting the AI). The talking-head shots look convincing at a glance; the end-screen loft is clearly a generated set (the wall "Artlist" lettering re-forms at 16:41).

## 1.5 The published Claude skills (read in full; from the description's public Drive folder)

Both are 2026-11-26 zips with one `SKILL.md` each, now at `artlist-skills/character-sheets.SKILL.md` and `artlist-skills/location-plates.SKILL.md`. Key rules, quoted or close to quoted:

**character-sheets** — one 16:9 image, three panels on one continuous mid-grey seamless backdrop, no borders/labels: LEFT 3/4 headshot turned 30–45°, CENTRE 3/4 full body head to toe, RIGHT reverse full body at the same scale. "Why 3/4 and not straight on: a front-on face flattens the nose, cheekbones and jawline." Reverse shot exists because "over-the-shoulder shots are where identity drifts most". Flat, soft, even light ("A flat sheet takes on the scene's light cleanly"). "The enemy is the AI beauty face: symmetrical, poreless, waxy, too young for the stated age, perfect hair": give a specific age; name one or two specific imperfections; real fabric creases. **Neutral expression, mouth closed** ("A smiling sheet produces a character who can't stop smiling"). Lock exact garments and colours; wardrobe colour is often the scene's 10% accent. No text anywhere. Real person → photograph, don't generate or "fix". Variants (aged, heavier, plastic-skin) → image-to-image from the sheet, change one variable described as material or measurement. Template:
```
Character reference sheet, one 16:9 photograph made of three panels side by side on one continuous mid-grey seamless paper backdrop, no borders, no gutters, no labels.
LEFT PANEL: 3/4 headshot of [WHO: specific age, heritage if relevant, build, hair, facial hair], head turned about 35 degrees to camera [left/right], head and shoulders filling the panel from just above the hair to mid-chest, neutral expression, mouth closed.
CENTRE PANEL: the same person, full body head to toe at the same 3/4 turn, standing relaxed, arms at the sides, hands visible, both feet flat on the floor with a soft contact shadow.
RIGHT PANEL: the same person, full body from directly behind at the same scale, showing the back of the head, hair and the back of the wardrobe.
WARDROBE: [exact garments and exact colours, fit, length, any always-carried prop].
SKIN AND DETAIL: [visible pores, age-true texture, 1–2 specific imperfections], real fabric creases at elbows and knees.
LIGHT: flat, soft, even frontal light with fill, identical in all three panels, no directional key, no rim light, no coloured light.
CAMERA: real full-frame photograph, 85mm for the headshot and 50mm for the full-body panels, chest height, sharp focus, natural colour. Photographed, not generated: real camera, real materials, no CGI, no AI smoothness.
Avoid: text, logos, name tags, labels or numbers anywhere; panel borders; smiling or posed expressions; beauty retouching or poreless skin; props other than those listed; dramatic or coloured lighting; cropped feet; different scale between the centre and right panels.
```
Checks before use: same person in all panels (hairline, ear shape, beard line, build); headshot really 3/4; both feet in frame; five natural fingers; back matches front; no text; wardrobe reads against the location. "If something's off, regenerate from the prompt rather than chaining edits." In the video prompt: "match the face from the left panel of @img1, build and wardrobe from the centre and right panels".

**location-plates** — empty always (no people, hands, silhouettes); "Light the action, not just the room" (named practical over the action spot; light the faces' side; keep real exposure, let corners go dark); colour 60-30-10 tied to physical objects, warm/cool separation; foreground/midground/background; one plate per camera setup (a recentred crop is not a reverse); era and budget named; wear where hands and feet go; mirrors told what they reflect; "Hold up at 4K": no readable text, no fine repeating patterns (moiré), texture matched to distance. Template ends `CAMERA: real cinema camera, [lens] at [aperture], natural exposure, subtle film grain. Photographed, not generated…` and an Avoid list. Recommended model: Seedream 5.5 at 3K, 16:9.

## 1.6 Claimed, not shown (video 1)
- That a composited start frame is worse (no A/B).
- That grain hides micro-errors (no grain on/off pair; grain settings not given).
- Acting it out yourself (separate video).
- Cost figures (50 credits/frame, 6,000 credits per 30 s 480p draft) are his numbers on screen; not checked on a price page (see §5).

---

# VIDEO 2 — Seedance 2.5 Edit at 4K on real LOG footage, then the grade copied

## 2.1 Topic map

| Time | Topic |
|---|---|
| 00:00–01:38 | Premise: editing with Claude is boring talk, but Seedance 2.5 now makes 4K and can *edit* video — something no editor can do. |
| 01:38–02:34 | Premiere project "2027" (actually CC2027 naming); a 37-minute to-camera recording with silences and retakes. Opens PowerShell, runs Claude Code, connects it to the project folder. |
| 02:34–03:13 | Claude connects to Premiere through **"MCP for Adobe Premiere Pro"** (panel visible); offers: cut silences, make verticals, or apply "your edit recipe". |
| 03:13–04:20 | Seedance 4K price on Higgsfield: 10 s = 280 credits; Ultra = 3000 credits for $99 outside campaigns. |
| 04:20–06:21 | Normal manual jump cuts in Premiere (Q, his "1" key = add edit to all tracks). The source carries **Dehancer + a light Lumetri move** (05:01). |
| 06:21–08:00 | Punch-in/out: 110% scale on every second segment so a single camera "feels like two"; cinema rarely holds a frame > 4 s. Use `/model`, effort high/medium. |
| 08:00–09:10 | The Claude Code instruction (exact, §2.2). |
| 09:10–10:40 | Claude's silence analysis: 229 s total, 63 cuts, 137 s of silence; snapped to 25 fps frame boundaries; 36:32 → 34 min in about a minute. |
| 10:40–13:05 | Claude plans the Seedance edit: video_edit mode, 4 s minimum, 5 s windows from the raw source; "the image is in log profile… AI outputs will come flat, then I'll copy the same grade"; uploads via curl; 173 credits per clip, 519 total; 9 m 39 s. |
| 13:05–15:15 | Result: three AI angles; a "credit"/label added; files 3842×2158, 24 fps, ~8 Mb/s; playback comparison; his verdict: slight softness, hair detail weaker than real 4K. |
| 15:15–17:45 | Cost of doing the whole video this way (~25–32 k credits at 4K, ~18.5 k at 1080p, ~$120); use it only for the first 30 s; "%60 very good… hair detail is missing, I take 30–40 points off… when it makes LOG it does not make exactly our camera's LOG, only a similar LOG image." |
| 17:45–18:09 | Outro. |

## 2.2 Method, step by step (exact)

1. **Source**: real camera footage, LOG profile, 4K 25 fps (Claude: "projemiz zaten 25 FPS 4k"), file `PS5M2272.MOV`, sequence `Uzun Video - jumpcut v2`, project `20 Ekim_cc2027`. Effect stack on the clip (4K crop, 05:01): `Motion: Position 1920,0 1017,4; Scale 105,8` · **`Dehancer Pro v7.4.1`** · **`Lumetri Color`** (both collapsed — **their settings are never shown**).
2. **Claude Code in PowerShell**, connected to the folder and to Premiere through the **MCP for Adobe Premiere Pro** panel; Higgsfield account connected (Higgsfield MCP). Mode line: `auto mode on (shift+tab to cycle)`; model choice said: Opus, effort high ("Fable 5.2… su gibi içer", i.e. it burns quota).
3. **The instruction (08:37, exact):** *"kardeşim sadece "Uzun Video - jumpcut v2" sekansımda çalışacaksın. buna jumpcut işlemleri yap, sessiz bölümleri kes. her bir cut sonrası adjustment layer kullanarak %110 punch in işlemi yapacağız. higgsfield hesabıma bağlan, videonun ilk 30 saniyesindeki karelere higgsfield hesabım üzerinden "seedance 2.5 edit" video modeliyle 4k kalitede farklı kadrajlar üretmeni istiyorum. mesela: 1. sahne orjinal kameram olsun, sonra sırasıyla "sağ kadraj-sol kadraj-sağ üst geniş açı-orjinal video" gibi bir sıralamayla video sanki başka kameralarla da çekilmiş gibi…"* (He adds by voice: export those sections and give them as references.)
4. **Claude's plan (frames 11:19–11:50, exact):** *"Seedance 2.5'in video_edit modu bu iş için doğru, ama 2.6 ve 3.04 sn'lik parçalar minimum 4 sn sınırının altında kaldığı için her referansı ham kaynaktan 5 sn'lik pencereyle çıkarıp Premiere'de gerçek uzunluğa kırpacağım."* And: *"Görüntü log profilinde, renkleri Premiere'deki Lumetri ve Dehancer veriyor; AI çıktıları da düz gelecek, sonra aynı grade'i kopyalayıp renkleri eşleştireceğim."* It cut 5 s windows from the **raw, ungraded** source (`ref_1_sag.mp4` etc.), uploaded them with curl PUT to Higgsfield's upload host.
5. **The three Seedance 2.5 Edit prompts** (read from the 4K frames 12:25–13:04; model `Seedance 2.5 Edit`, `4k`, `6.0s`, the reference clip thumbnail attached):
   - RIGHT: *"Re-shoot this exact same moment from a second camera placed to the RIGHT of the subject: medium close-up, camera about 35 degrees off-axis from the subject's left side (viewer's right), subject seen in three-quarter profile turned slightly toward the original camera. Keep the same man, same glasses, same black-and-white striped jersey, same handheld microphone, same room, same purple-blue lighting and softbox. Keep every lip movement, head motion, gesture and blink in perfect sync and timing with the source, frame for frame. Static locked-off tripod camera, no camera movement, no zoom. Photorealistic, same flat low-contrast log color as the source."*
   - LEFT: *"Re-shoot this exact same moment from a second camera placed to the LEFT of the subject: medium close-up, camera about 35 degrees off-axis from the subject's right side (viewer's left), subject seen in three-quarter profile turned slightly toward the original camera, the desk and gaming chair in the background now partly hidden behind him. Keep the same man, same glasses, same black-and-white striped jersey, same handheld microphone, same room, same purple-blue lighting. Keep every lip movement, head motion, gesture and blink in perfect sync and timing with the source, frame for frame. Static locked-off tripod camera, no camera movement, no zoom. Photorealistic, same flat low-contrast log color as the source."*
   - UPPER RIGHT WIDE: *"Re-shoot this exact same moment from a high wide-angle camera mounted in the UPPER RIGHT corner of the room, looking down at the subject: wide shot showing the whole seated man, the desk, gaming chair, softbox light on the left and more of the room. Keep the same man, same glasses, same black-and-white striped jersey, same handheld microphone, same room, same purple-blue lighting. Keep every lip movement, head motion, gesture and blink in perfect sync and timing with the source, frame for frame. Static locked-off camera, no camera movement, no zoom. Photorealistic, same flat low-contrast log color as the source."*
   - (In the same history list an older "Relight" job reads "genel tonu mor yerine kırmızı yap", 13 Nov 2026 — not part of this run.)
6. **How LOG is requested:** **by prompt phrase only** — "Photorealistic, same flat low-contrast log color as the source", with the LOG source itself as the video reference. No platform switch, no colour-space setting. Model: Seedance 2.5 Edit on Higgsfield, 4K.
7. **Return and conform (13:2x–13:42):** outputs `AI_1_sag_kadraj.mp4`, `AI_2_sol_kadraj.mp4`, `AI_3_…` in `O:\20 Ekim\Higgsfield Kadrajlar\`. File properties (4K crop 13:42): `00:00:05`, **`3842 x 2158`**, **`8252 kb/s`**, **`24.00 fps`**, 4.94 MB. Placed on **V2**, original audio left on **A1**; trimmed to real length.
8. **The grade:** Claude **copied the Lumetri + Dehancer effects from the original clip onto the AI clips** (paste attributes). Claude's report (15:28, exact): *"AI klipleri V2 izinde, orijinal ses A1'de aynen duruyor. Lumetri ve Dehancer grade'ini AI kliplerine de kopyaladım, renkler orijinalle eşleşiyor. Timeline'dan aldığım karelerde kontrol ettim."* Its warnings: lip sync — AI clips 24 fps vs 25 fps sequence, "ağız hareketlerini oynatıp kontrol et"; left angle started 1 frame early to avoid a one-frame flash of the original; cuts kept "agresif".
9. **No CST, no LUT name, no wheels/curves values, no grain/halation/sharpen step and no export settings were shown.** The grade chain as far as visible: Dehancer Pro v7.4.1 → Lumetri Color, on each clip, identical for real and AI.
10. **Cost (Claude's table, 15:31):** 33 segments; ~920 s (15.3 min) of AI angles; ~51 generations (min 4, max 30 s each); 4K ≈ 31,300–32,600 credits; 1080p ≈ 18,500 credits; 5.08 s = 173 credits ≈ 34 credits/s; balance ~4,140. He: "~$120" for 18,000 credits; use it only for the first 30 s.

## 2.3 Evidence (1 fps over 14:00–15:19 in 4K; raw clip at 16:44)

- **Raw AI output (frame 16:48, ungraded):** genuinely flat — lifted blacks, low saturation, violet-grey cast, soft contrast; it does look like a LOG clip, and the room, lights, jersey sponsors, glasses and microphone are reproduced from new angles. The "upper right wide" invents parts of the room it never saw (it guessed the cables: "sen benim kablomun böyle karmakarışık olduğunu nereden anladın?").
- **Graded AI angles vs graded original (14:04 vs 14:09/14:14):** colour matches well after the copied grade (same blue wall, same skin tone). Skin: the AI right angle shows pores and a mole, natural; slight smoothing on cheeks. **Hair:** the real 4K shows individual strands; the AI angle is softer and clumped — his own verdict, confirmed in my crops. **Glasses:** frame shape consistent; lens reflections plausible. **Motion/lip sync:** he plays it as synced; 24 vs 25 fps mismatch noted by Claude; I could not verify sync from stills. Sponsor text on the jersey is slightly re-lettered on some frames (e.g. "beko" partly hidden/warped by the mic in the wide).
- **Would it pass as filmed?** As a 2–3 s cutaway inside a real multicam talking head, yes for most viewers; on a 4K screen, hair softness and slightly over-even skin give it away (his "%60… I take 30–40 points off for hair").

## 2.4 Claimed or not shown (video 2)
- Dehancer and Lumetri settings — never opened.
- That the AI "LOG" matches the camera's LOG — he says it does **not** ("sadece onun benzer bir log görüntüsünü üretiyor"); the match was achieved by the copied grade looking right by eye.
- Lip-sync accuracy, export, final render settings — not shown.

---

# VIDEO 3 — The full edit of an AI film in Premiere Pro (47:42)

## 3.1 Topic map

| Time | Topic |
|---|---|
| 00:00–00:22 | Cold open (montage of moments from the edit). |
| 00:22–01:15 | Why: he re-does from zero the edit of **episode 2** of his AI series "The Billionaire's Gardener" (sequence `Ep2 - The Billionaire's Gardener (ilk 10 dk)`), because a friend said he uses "key moves" he never explains. |
| 01:15–02:00 | Uses Premiere **2026** (2027 slower at jump cuts). Claude generated and named the clips (`clip01_scene1.mp4`…) and laid them on the timeline, but left odd gaps — Claude edits "by code", it can't watch, so it misses visible errors. |
| 02:00–02:47 | YouTube Studio for the series channel: ~576 k views, ~4,700 subscribers, mostly US/Canada/UK/India/Australia; average view ~3 min. |
| 02:47–03:20 | Generation panel shown (MAGI-2 on Higgsfield, prompt starts "STRICT RULE: Absolutely no music, only diegetic sounds. Realism cinematic, real skin with pores and small marks, natural eyes, people and set lit only by this place's named sources…"). **Grain demo**: uni.Grain16 rescues "the oil-paint texture" before upscaling; too strong, will be reduced. |
| 03:20–04:05 | **Music hides the generated-audio transition faults.** |
| 04:05–05:02 | Keyboard shortcuts. |
| 05:02–06:20 | Start: unlink audio/video ("linked selection" off), music in, `G` → +10 dB. |
| 06:20–07:05 | Studio Reverb on a line ("like a trailer"), wet lowered. |
| 07:05–08:50 | **Riser**: Spunkram Library cinematic hit + its reversed copy before it. |
| 08:50–10:44 | Music entry points, −10 dB, removing junk AI sounds. |
| 10:44–11:57 | **Scene Edit Detection** to split shots; **slow down + Optical Flow** to stretch a too-short look. |
| 11:57–13:15 | Music looped to a logical point; **adjustment layer: Lumetri Look "Fuji ETERNA 250D Kodak 2395 (by Adobe)" + grain** over everything. |
| 13:15–14:15 | Captions: Transcribe → Translate captions (English → Turkish, "translated by Google"). |
| 14:15–16:30 | Delete a bad audio transition; re-order split shots; **reverse a head-raise** to make a reaction; riser again. |
| 16:30–20:50 | Trimming (`W`), speed ramps at both sides of a bad transition, emotional music when he stands, −10 dB on background chatter. |
| 20:50–23:00 | Comic music for the comic character (like Feyyaz Yiğit); fades. |
| 23:00–24:20 | **Reverb send**: empty track A6 with Vocal Reverb (medium) for a scene tail, −10 dB. |
| 24:20–25:34 | Subtitle translation errors (sentence-by-sentence). |
| 25:34–27:50 | **Hide defects with any b-roll** ("re-generating would bankrupt us"); trim stuttering frames; paper-money sound noise — Premiere 2027 audio separation costs credits, Adobe Podcast as alternative. |
| 28:28–28:52 | **Warp Stabilizer** on a shaky generated shot. |
| 28:52–29:48 | **Restaurant ambience from Adobe Stock SFX** in Essential Sound. |
| 29:48–34:53 | More cover cuts, reaction inserts, emotional music; "8 minutes of edit, many errors fixed"; −15 dB. |
| 34:53–36:18 | Zoom on a reaction; "we're in this editing business". |
| 36:18–46:25 | **The finished ~9-minute cut plays** (with Turkish subtitles). |
| 46:25–47:42 | Verdict: someone who knows Premiere gets a better result than "AI chop-chop" because the music cut and timing come from instinct; final colour and SFX pass, packaging and upload still to do. |

## 3.2 Method, step by step (every value read from the frames)

**Workspace (1080p frames):** Premiere 2026, project `L:\Spo Film Studios\1. Bölüm\Untitled.prproj`; panels open: `Film Impact Dashboard`, `MCP for Adobe Premiere Pro`, `CopyPasta Clone`, `Lumetri Color`, `Essential Sound`, `FireCut`, `Spunkram Library`. Sequence total 00:36:16:09 before the cut; target ~9 min.

**A. Selects and assembly.**
1. Claude (via the Premiere MCP) generated the clips and laid them out with names `clipNN_sceneN.mp4`; he starts from that rough assembly, not from bins.
2. **Scene Edit Detection** (11:00): right-click the clip → Scene Edit Detection → ☑ "Apply a cut at each detected cut point" (☐ subclip bin, ☐ clip markers) → Analyze. Multi-shot generations become separate shots he can re-order or drop.
3. Takes are chosen by watching each in context and dropping beats that are wrong: "Niye mesela kameraya bakarak konuşuyor?" (looking at camera → cut or regenerate), "Gazeteyi atması çok garip… o çok saçma bir gazete fırlatma sahnesi oldu" (start later), "Bir kaç frame takılıyor. Kes ucundan" (trim stutters).

**B. Building the cut.**
4. Shortcuts (Keyboard Shortcuts, 04:10, custom preset): **1 = Add Edit to All Tracks**, **2 = Ripple Delete**, **3 = Enable**, **4 = Nest**; Q/W = ripple trim previous/next (defaults); `A` = Track Select Forward; `G` = Audio Gain; `R` = Rate Stretch; `Ctrl R` = Speed/Duration; Alt-drag = duplicate.
5. Linked selection **off** so sound and picture are cut separately (J/L-cuts possible).
6. **Hiding defects by cutting:** cut on the moment before the error; insert any neutral b-roll or an "empty look" from another shot over a bad transition ("araya bir tane saçma sapan bir b-roll atarak kurtarıyoruz" 25:34; "Elemanın boş boş baktığı bir şey varsa araya atalım" 29:48); re-order split shots so the wide comes after the close (15:08); **reverse** a head-raise (`Ctrl R` → Reverse speed) to manufacture a reaction (15:50); zoom-in on a reaction (35:48).
7. **Speed:** a too-short look slowed with `R` and Time Interpolation **Optical Flow** (frame shows Frame Sampling / Frame Blending / ✓ Optical Flow, 11:40) — "the stutters in between get fake frames"; a bad transition fixed by small speed-ups/slow-downs on both sides (18:24). Speed dialog seen at 100 %, Frame sampling (16:00).
8. **Stabilise:** Warp Stabilizer, Result `Smooth Motion`, Smoothness `50 %`, Method `Subspace Warp` (28:28) on a shaky generated shot; he notes the first try was "too much".

**C. Sound design (layers and sources).**
9. **Dialogue:** the generated clips' own voices (Essential Sound → Dialogue, `Enhance Speech` on, Mix Amount `7,0`; Loudness, Repair, Clarity toggled on, 06:20 frame). Background chatter of a crowd lowered `−10 dB` (19:42).
10. **Reverb on dialogue** (clip FX Studio Reverb, 06:40): Room Size `70`, Decay `2500 ms`, Early Reflections `52 %`, Width `25`, High Frequency Cut `13800 Hz`, Low Frequency Cut `880 Hz`, Damping `50 %`, Diffusion `50 %`, Dry `75 %`, Wet lowered to `8,9 %`. A **reverb send track** (A6, Track FX Studio Reverb, preset **Vocal Reverb (medium)**, Wet `25 %`, Low Frequency Cut 880→350 Hz in the mixer) for scene tails so the sound doesn't stop dead; that clip `−10 dB` (23:10–24:00). Essential Sound Creative → Reverb preset **"Large Reflective Room"**, Amount `5,0` on a diner line (27:20).
11. **Music** (his own library tracks, e.g. `M01_Main_Theme_Witness.mp3`, `M02_Graces_Roses.mp3`, `M03_Danny_…`): placed under scenes to **mask the audio jumps between generated clips** ("Müzik bunların hatasını örtüyor", 03:51); entries moved before the cut, fades in; looped by copying a later section at a musical point; comic theme for the comic character; emotional theme when the old man stands; stopped hard at a dramatic beat. Gains via `G` (+10 dB, −10 dB, −15 dB).
12. **Riser** (07:30): `Spunkram Library - PR > Previews > Sound FX > Cinematic Hits > Hits 2 > Cinematic Hit t2_01.wav`; duplicate with Alt-drag, reverse the copy (`Ctrl R`), put the reversed copy ending exactly where the forward hit begins → a whoosh-into-hit.
13. **Ambience/foley** (29:00): Essential Sound → Browse → **Adobe Stock**, SFX, search "restaurant" (190 results): `Local Restaurant` (Ambience / Restaurant & Bar, Crowds / Walla, 0:54), `Large Restaurant Walla Busy Murmurs Shuffling` (Crowds / Walla, 0:27), `Silverware Restaurant Activity 07` (Food & Drink / Tableware). Dragged under the diner scene.
14. Noise in a generated line (paper-money rustle): Premiere 2027's source separation costs credits; **Adobe Podcast** as the alternative (CLAIM, not done).

**D. Colour and texture.**
15. **Adjustment Layer** on V4 across the whole sequence (12:30): Lumetri Color → Creative → Look **`Fuji ETERNA 250D Kodak 2395 (by Adobe)`**, Color Space `Rec. 709 (Scene)`, Intensity **`100,0`**, later **`56,0`** (12:58); Basic Correction Input LUT `None`, **Exposure `−0,4`** (other sliders 0, Saturation 100). Other Looks visible in the list: Fuji F125 Kodak 2393/2395, Fuji REALA 500D Kodak 2393, Kodak 5205 Fuji 3510, Kodak 5218 Kodak 2383/2395, Monochrome variants, RedLogFilm to Rec709, `SL …` creative looks.
16. **Grain:** Red Giant **`uni.Grain16`** (Effects → Video Effects → RG Color → uni.Grain16). Demo on a clip (03:00): Grain Type **`7207 D250`**. On the adjustment layer (12:52): Grain Type **`8673 T500`** (= Fujifilm Eterna 500T 16mm scan; 7207 = Kodak Vision3 250D 16mm), Blend Mode **`Overlay`**, Grain Opacity **`75`**, Grain Saturation `0,0`, Grain Exposure `0,0`. His words: grain "biraz böyle görüntüne hafif aydınlık bir gran atmış olursun… yağlı boya hissiyatından biraz daha kurtarır", and "upscale etmeden önce o yağlı boya dokusunu hafif böyle bir sinematik grain atarak kurtarıyoruz".
17. **Upscaling:** mentioned as a later step ("upscale etmeden önce"); tool and settings **not shown**. (In video 4 he names Topaz Video AI as his upscaler.)

**E. Captions.** Text → Transcript → Create captions from transcript (English); `…` → Translate captions → Source English (auto-detected) → Target **Turkish** → Translate ("Feature requires cloud processing", "translated by Google"). Two caption tracks (C1 English, C2 Turkish). Weakness: sentence-by-sentence translation errors; his conclusion: export the SRT to Claude, which knows the script context, for better translation (CLAIM).

**F. Export.** **Not shown.** He says he will apply an overall colour and some SFX, then package and publish.

## 3.3 Evidence as seen

- **Grain before/after (02:56–03:07 at 1 fps; 12:52–13:01):** with uni.Grain16 7207 D250 the gardener close-up gains a visible, fairly coarse luminance grain; skin that looked smooth and slightly "painted" picks up texture; at this strength it is obviously over-done (he says so). The adjustment-layer pass (8673 T500, Overlay 75, plus the ETERNA look at 56 and −0.4 exposure) gives a warmer, lower-contrast, filmic image with finer grain — the maid and the old man read more like a film print than a render. The improvement is real but moderate; it does not change faces.
- **The finished cut (36:18–46:25, one frame per shot):** the pacing is TV-drama standard — establishing wide, singles, over-shoulders, inserts (wedding ring on a cane, scissors cutting a rose stem, coffee pot), reaction shots and b-roll; music and ambience bridge the generated-audio seams (heard as described; I confirmed the cuts and inserts from frames, not the audio). Faces: weathered old-man close-ups with wrinkles and pores; young characters smoother. **Seams that remain:** the newspaper in 44:45 has garbled letters ("Are DoxdS Brsts"); a "POWER OF ATTORNEY" folder label reads clean but the diner neon sign text is garbled; occasional over-symmetric, glossy young faces. MAGI-2 output quality itself is not judged (excluded).
- **What the edit demonstrably fixes:** gaps Claude left, a looking-at-camera line, a stuttering shot end, a bad transition (covered by a "blank look" insert), an awkward newspaper throw (start moved), audio jumps (music under), a dead scene end (reverb tail).

## 3.4 Claimed, not shown (video 3)
- Upscaling (tool/settings), final colour pass, final SFX pass, export settings.
- Adobe Podcast clean-up; Claude-made SRT translation.
- That Premiere 2026 is faster than 2027 for jump cuts.

---

# VIDEO 4 — Cloning himself for reels ("Genjutsu for Reels" / Shorts Studio)

## 4.1 Topic map

| Time | Topic |
|---|---|
| 00:00–00:43 | Intro: a tool that takes any creator's reel and remakes it with *your* photo, voice and language. |
| 00:43–01:14 | Higgsfield renamed "Genjutsu for Reels" to "Shorts Studio" after recording; same panel. |
| 01:14–02:30 | The Explore feed: reels made by people who uploaded one photo and stole another reel's style (e.g. "Bonsai Patience", "Speak with Confidence", "Talking Head Setup 006", "Starting a Clothing Brand", "The Film Look"). Each shows the INPUT REFERENCE (reel + character) and buttons "Recreate in Claude" / "Recreate in Higgsfield". |
| 02:30–02:56 | How: paste any video from the internet as the reference. |
| 02:56–03:43 | **Recreate template → Reference → Character**: his three-view sheet. |
| 03:43–04:13 | **Voice**: Male / Female / Custom; "Upload voice sample — Duration 10–30 seconds" or "Record the voice"; he gave a 24 s recording. |
| 04:13–05:05 | **Script**: "Type your topic, then we write script"; Antalya example; it writes reels well in English, weaker in Turkish. |
| 05:05–06:07 | Better: write the script in Claude via the Higgsfield MCP (connector) — "Recreate in Claude". |
| 06:07–06:36 | Quality: **Basic 354 credits** vs **High 944 credits** for a 59 s script; Basic is enough, he upscales with **Topaz Video AI**; reels show flaws anyway. |
| 06:36–07:40 | Result 1: the "Grid Cut" reel (preset voice, not his). |
| 07:40–08:20 | Behind the scenes: the job generates its own intermediate images and b-roll, visible in his history (Wan 3.0 Prime 720p clips, Soul Cinema / Seedream / GPT Image stills). |
| 08:20–09:55 | Result 2: "equipment behind my video" in fish-eye style, **his own cloned voice**. |
| 09:55–10:53 | Result 3: "Evini Çiz" (listing reel, 10 items; no on-screen items — would add in edit). |
| 10:53–12:05 | Result 4: "1 million dollars a month" parody — mouth/teeth wrong: his photos show no teeth; give smiling references with teeth. |
| 12:05–12:56 | Result 5: "Was Atatürk a Beşiktaş fan?" podcast — Turkish mispronunciations ("kurtuluşundan" for "kuruluşundan"); ElevenLabs v4 works better. |
| 12:56–13:37 | Result 6: Colosseum, English — mouth fits better, but "nobody would watch this". |
| 13:37–14:57 | Result 7: "10 tanışma cümlesi" — better reference → better teeth/mouth. |
| 15:13–16:52 | Result 8: "2 GB RAM beleşe" — copies his own reel's format and subtitle style from his real reel; "%95". |
| 16:52–17:47 | Cost: a long script = 456 credits; he says Ultra is $99 for 3,000 credits on yearly billing. **The pricing page read 2026-12-03 says otherwise: $99 is the first month, then $129/mo or $540/yr (§5).** Free tries are included in the plans. |
| 17:47–19:56 | Opinion: if everyone can do it, it loses value; he would not publish these, he can shoot himself; great for people without equipment. |

## 4.2 Method, step by step (as shown)

1. **The identity sheet (03:10–03:24).** He took real photos at home (front full body, profile, close-up face, against a curtain/grey wall; phone photos shown at 03:15–03:19) and had an image model make "a three-view character template" from them ("benim böyle bir üçlü şekilde karakter şablonumu oluştur… benim fotoğraflarım da bu"). Result: `261105_0002_image_edit_7400.png`, **2736 × 1536 PNG**, 5.1 MB: full body front · full body profile · face close-up, light grey studio backdrop, same jersey and jeans. **The image model and exact prompt are not shown** (he says he will put it in the description; it is not there). A second, worse sheet was used by mistake in some runs (the jersey sponsor wrong).
2. **Recreate template (02:56):** `Reference` (upload a reel, or Presets/Uploads) → `Character` (Uploads / **AI Influencer Free** / Generations / Liked; he drags in the sheet) → `Voice` (Male / Female / **Custom**: upload 10–30 s sample or record) → `Script` ("Type your topic, then we write script", or paste your own; quality Basic/High; destination "In Higgsfield"/"In Claude").
3. **What the platform does (from his history, 07:40–08:20):** it writes a shot-by-shot prompt ("SHOT 1 (0–3s) — close-up, high angle looking down over a laptop keyboard…", "a moody dark room lit by saturated electric-blue and magenta neon, shallow focus, crisp contrast, deep blacks"), generates b-roll (**Wan 3.0 Prime, 720p, 768×1344**), stills (**Soul Cinema 2k 2048×1152**: *"Ultra-realistic editorial photograph of an empty street corner in an old red-brick city centre on an overcast late-autumn day, in 16:9. An ordinary exterior photograph at standing eye height…"*; Seedream / GPT Image stills on the contact sheet, not read sharp), clones the voice, lip-syncs the character, adds animated captions and transitions. Output details e.g. `Model Genjutsu for Reels · Duration 34s · Quality 1080p · Created November 5, 2026 at 10:51 AM`. "It takes about 20 minutes."
4. **Scripts actually given** (copied from the SCRIPT panels):
   - Grid Cut (Turkish, 34 s): "Bu geçişin adı Grid Cut. Premiere Pro'da tek tıkla yapabiliyorsun. Eskiden bu efekti yapmak en az 20 dakikanı alırdı ve çok hassas çalışman gerekirdi: klibini gerektiği kadar çoğaltman, kesmen falan... Şimdiyse tek ihtiyacın bu efekt. geçiş yapmak istediğin iki klibin arasına sürüklüyorsun ve bu kadar. Geçişin tam istediğin gibi olsun diye birkaç seçenek arasından da seçim yapabiliyorsun. Sen de istersen yapman gereken tek şey yoruma "geçiş" yazmak, ben de sana mesaj olarak göndereyim."
   - Parody (12 s): "ben Onur Naci Öztürkler. Türkiye'de yaşayan bi içerik üreticiyim ve ayda 1 milyon dolar kazanıyorum. Sen de ayda 1 milyon dolar kazanmak istersen 200 tl karşılığında eğitimimi kredi kartından taksitli satın alabilirsin."
   - RAM (40 s, from his own reel): "2 gb ram almak için iyi bi yatırımcı olmanıza gerek kalmadı çünkü bilgisayarınıza beleşe ram gelmiş olabilir! …"
5. **Upscale:** Topaz Video AI after Basic quality (CLAIM — not shown).
6. **Labelling:** nothing said or shown about labelling these reels as AI. (In video 2, Claude on its own added an on-screen credit marking the AI clips: "Aa burada mesela yapay zeka videosu olduğunu credit olarak eklemiş", 13:30.)

## 4.3 Evidence as seen (full 1080p frames)

- **Identity hold:** strong. Across eight outputs in different rooms (wood office, studio with monitors, red neon bar, NYC street, brick alley in fish-eye B&W, purple room), the face, the specific glasses, hair and the jersey design stay recognisably him. Weak points: jersey sponsor letters get reversed/garbled ("bked" for "beko" in several), and an "içerik" word appears printed on the shirt in one (it copied a caption).
- **Skin/hair/eyes:** at 1080p in a vertical frame the skin is plausible with some pores; hair is a little helmet-like; eyes fine. The NYC walk shot (07:01) is the weakest — the body and gait read like a composite.
- **Mouth and expression:** his own verdict and the frames agree — when the references show no teeth, the smile is wrong and expressions are harder than his ("Ben bu kadar sert mimikler yapmam"); with a better reference (14:57) "teeth are better".
- **Voice:** English clean; Turkish has word-level mistakes. Format copying: very close to the source reels (subtitle style, cuts, fish-eye).
- **Would it pass?** As a scrolling reel, several (RAM, "Evini Çiz") would pass for most viewers; he rates the best at "%95" and still would not publish.

## 4.4 Claimed, not shown (video 4)
- The tool and prompt that made his three-view sheet.
- Topaz upscaling; ElevenLabs v4 being better for Turkish (no A/B here).
- The Higgsfield MCP "Recreate in Claude" flow beyond the connector screen.

---

# 5. Tools, plug-ins, LUT packs and sites — looked up

(Filled from a research pass on 2026-12-03; see table. "Seen" = on screen in the videos.)

Read on 2026-12-03 by a research helper (WebFetch, with the Scrapling stealth fetcher where WebFetch got 403). Nothing behind a sign-up was opened.

**Corrections to what the videos say:**
- **Seedance 2.5 4K on Artlist is Enterprise-only.** Other plans get up to 1080p (Artlist model page).
- **Higgsfield Ultra is not "$99 a year for 3,000 credits".** $99 is the first month; after that it is $129 a month, or $45 a month billed at $540 a year (pricing.md, "Last updated 2026-12-03").
- **Grain16 stock 8673 is Fujifilm Eterna 500T 16mm**, not a Kodak stock. 7207 is Kodak Vision3 250D 16mm. 2395 is a Kodak low-contrast print stock.
- **Film Impact is now built into Premiere** (since 25.5); filmimpact.com redirects to Adobe.

| Tool (seen where) | URL | What it is | Version / last update | Licence | Price (read 2026-12-03) |
|---|---|---|---|---|---|
| Artlist AI, Seedance 2.5 (V1) | artlist.io/ai/models/seedance-2-5 | Seedance 2.5 inside Artlist. Clips of 4–30 s, up to 50 references, Video Edit on a chosen time window, a 480p draft then the final render. **True 4K (3840×2160) is for Enterprise only.** | Page undated | Proprietary | EUR, before VAT: AI Starter €11.99/mo yearly (16,500 credits); AI Core €23.99 (40,000); AI Pro €59.99 (120,000); Business custom. **No per-second credit cost is published.** |
| Artlist MCP (V1) | artlist.io/mcp; connector `https://mcp.artlist.io/mcp` | Generates images, video, music and voice from Claude, ChatGPT or VS Code. Also drives After Effects 2026 (v26.0+). | Help pages from Aug 2026 call it beta | Proprietary | Connecting is free. Generations use credits. |
| Seedream 5.5 (V1) | seed.bytedance.com/en/seedream5_5 | ByteDance image model | Released 2026-11-09 | Proprietary | No credits on Artlist AI Core and AI Pro. Also on Dreamina, CapCut and BytePlus. |
| Seedance 2.5 / Edit (V1, V2) | docs.byteplus.com/docs/en/modelark/seedance-2-5.md | ByteDance video model: 4K 10-bit output, 4–30 s. **The edit input video must be 4–30 s**, which confirms Claude's 4 s minimum in V2. The Flash variant is 480p/720p only. | Announced 2026-07-31 | Proprietary | Not stated per second. Higgsfield cost seen in V2: 173 credits for ~5 s at 4K. |
| Higgsfield: Shorts Studio / Genjutsu, Video Relight, MCP (V2, V4) | higgsfield.ai/pricing.md | **Shorts Studio** turns a talking video, a script and references into a reel. **Genjutsu** swaps a character, object or location in a 4–30 s clip. **Relight** re-lights existing footage (15 s = 135 credits). The MCP is at mcp.higgsfield.ai/mcp and needs a paid plan (help page seen via search). | Pricing last updated 2026-12-03 | Proprietary | Starter $19/mo (270 credits). Plus $59/mo, or $360/yr (1,200 credits). Ultra 3,000 credits: $99 the first month then $129/mo, or $540/yr. Free and unlimited generations do not apply through the MCP. |
| Dehancer Pro (V2) | dehancer.com | Film-emulation plug-in | **Premiere/AE 7.4.1 (2026-06-30)**, the same version as on screen in V2 | Proprietary, subscription | Studio $49/mo ($588/yr). Production $184/mo. |
| Red Giant Universe Grain16 / uni.Grain16 (V3) | maxon.net/en/product-detail/red-giant/universe/grain16 | 16mm grain from 4K scans of stocks 7207, 7219, 8622, 8653 and 8673 | Not shown | Proprietary, subscription | EU prices incl. VAT: Universe €244.77/yr; Red Giant €736.77/yr; Maxon One €1,425.57/yr. |
| Adobe Premiere (V2, V3) | helpx.adobe.com | Version 27.0 released 2026-11-10 (V3 used 2026). Translate captions uses Google Translate and Microsoft Translator. Enhance Speech and Scene Edit Detection are in the 27.0 notes. **The look "Fuji ETERNA 250D Kodak 2395 (by Adobe)" is not listed on the help page, but it is on screen in his 2026 install (V3 12:30).** | 27.0, 2026-11-10 | Proprietary | US$22.99/mo, annual plan billed monthly (from a search result) |
| Film Impact (V3 panel) | filmimpact.com → adobe.com | Transitions now built into Premiere | Redirect seen today | Part of Premiere | Free |
| FireCut (V3 panel) | firecut.ai | AI editing panel: silence cuts, captions, zooms, B-roll | – | Proprietary | $11–39/mo on yearly billing; 7-day trial |
| CopyPasta Clone (V3 panel) | **not found** | Only aescripts "Copy Pasta" turned up (After Effects, discontinued) | – | – | – |
| MCP for Adobe Premiere Pro (V2, V3 panel) | github.com/leancoderkavy/premiere-pro-mcp (another: github.com/hetpatel-11/Adobe_Premiere_Pro_MCP) | A local MCP server over a CEP bridge. **Which repo he uses is not shown.** | Last commits 2026-12-01 and 2026-11-28 | MIT | Free |
| Spunkram Library (V3) | spunkram.com → motionflow.pro | The creator's own Premiere pack: transitions, titles, presets and "250+ Sound FXs". Needs AtomX and Premiere CC23+. | Premiere v4.8, 2026-11-23 | Proprietary | $75 personal licence; free demo packs on Gumroad |
| Topaz Video, formerly Video AI (V4) | topazlabs.com/pricing | Upscaling and frame interpolation | 1.7.2 (Nov 2026) | Proprietary, subscription | $59/mo, or $299/yr; Pro $699/yr. The standard licence allows commercial use only for organisations under $1M revenue. |
| ElevenLabs v4 (V4) | elevenlabs.io/blog/eleven-v4 | Voice model, plus a v4 Turbo | Released 2026-09-28 | Proprietary | Not checked |
| Adobe Stock SFX in Essential Sound (V3) | in-app | Library SFX inside Premiere | – | Adobe Stock licence | Not checked |
| Wan 3.0 Prime, Soul Cinema, GPT Image 2 (V4, used inside Genjutsu) | Higgsfield model pages | Seen only as model names on the job-detail panels | – | – | Not checked |

**What failed:**
- Artlist pages gave 403 to WebFetch; the stealth fetcher got through. toolkit.artlist.io shows only an app error page.
- No public Higgsfield MCP page was found.
- Adobe's release-notes page gave 403, and the plans page served Indonesian prices.
- Kodak's spec page returned 404, so Wikipedia's film-stock list was used.
- Maxon showed EU prices only.

---

# 6. Skill-ready procedures

Marks: **SEEN** = shown on screen in these videos; **INFERRED** = my engineering inference, not shown.

## 6(a) Realism check-and-fix pass (from video 1, with the published skills)

**Input:** a brief, the cast, the locations, the shot list.

1. **Real or invented person?** Real → photograph three views (3/4 face close-up, full body front, full body back) on a neutral wall, flat light, phone OK, unretouched. Invented → step 2. *(SEEN)*
2. **Character sheet** with the template in §1.5 (Seedream 5.5, 3K, 16:9, mid-grey seamless, neutral mouth-closed expression, specific age and 1–2 named flaws, exact wardrobe colours, no text). Ask for **four takes**, star one. *(SEEN)*
   - **Check:** same person across panels; 3/4 really 3/4; feet in frame; five fingers; no text; zoom to 100 % on the face: pores and age-true texture present, no beauty skin. Fail → regenerate from the prompt, never chain edits. *(SEEN in skill)*
3. **Location plate per camera setup** with the location template (empty; named practical over the action zone; corners dark; 60-30-10 tied to objects; foreground frame; era and wear; no readable text; no fine patterns). Add one or two camera faults: "slight overexposure, a little glow around the lights, slight imperfections towards the edges of frame". *(SEEN)*
   - **Check:** can you point at what lights the faces? Is the 10 % accent free for wardrobe? Is any effect too strong (flare)? Correct with one targeted sentence. *(SEEN)*
4. **Person-in-room check:** place the sheet beside the plate; wardrobe must contrast with the dominant colour. Fail → change only the wardrobe colour. *(SEEN)*
5. **Storyboard at image cost:** one cheap frame per beat (who, size in frame, camera). Fix blocking here (foreground element, low angle, nothing growing out of heads). *(SEEN)*
6. **Video prompt** — hand storyboard + sheets + plate to the LLM with: "Use the storyboards for framing and staging only. Never as a starting image. Combine them with my character sheets and the location." Each reference gets one job; say which panel carries the face. No composited start frame. *(SEEN)*
7. **Detail budget per shot:** one hard job per generation (reveal **or** camera move **or** a material action **or** identity). Split long beats into ~10 s generations. Plan at least one **macro detail shot** per scene (skin, hair, hands on a texture, product material). *(SEEN)*
8. **480p draft first.** Pass = reads crisp and detailed at 480p, motion clean, identity held. Then render final resolution. *(SEEN)*
9. **Edit pass:** subtle grain over the whole cut (amount: small; see 6(c) for real values from video 3); check cut points frame by frame for ghosts of the previous shot in the blur. *(SEEN for the rule; values INFERRED from video 3)*
10. **Performance:** for acted beats, record a human reference performance (the studio's own staff or the client) and drive the character with it. *(CLAIM in this video — method not shown here)*

Prompt template for a detail shot (built from 15:10, SEEN wording in quotes): `"[Place] at night, one [named source]. Extreme close-up, 100mm macro: [one physical action on one material], revealing [real texture words: stubble, pores, fibres]. Shallow depth of field, [material] catches the [source]…"`

## 6(b) Request-flat-then-grade (from video 2)

Use when the studio has a real graded master (client footage or a shoot) and needs extra angles, or when generated inserts must cut with real LOG footage.

1. **Grade stays on the real clip; feed the model the raw LOG.** Export the needed moments **ungraded**, each ≥ 4 s (Seedance 2.5 Edit minimum per Claude; export a 5 s window and trim later). *(SEEN)*
2. **Prompt per angle** (template from SEEN prompts):
   `Re-shoot this exact same moment from a [second camera placed to the RIGHT/LEFT of the subject | high wide-angle camera mounted in the UPPER RIGHT corner of the room, looking down]: [shot size], camera about [35] degrees off-axis from the subject's [side], [what is now visible/hidden]. Keep the same [person], same [glasses/wardrobe/props], same room, same [lighting]. Keep every lip movement, head motion, gesture and blink in perfect sync and timing with the source, frame for frame. Static locked-off tripod camera, no camera movement, no zoom. Photorealistic, same flat low-contrast log color as the source.` Model: Seedance 2.5 Edit, 4K. *(SEEN)*
3. **Check the raw return** before grading: flat (lifted blacks, low saturation) like the source; resolution (seen 3842×2158), frame rate (seen 24 fps vs 25 fps sequence) and bitrate (~8 Mb/s, low). *(SEEN)*
4. **Conform:** place on V2 above the original, keep original audio, trim to the real length, start one frame early to avoid a flash of the source. Retime to sequence fps if needed. *(SEEN; retime INFERRED)*
5. **Grade by copying the real clip's chain** (here Dehancer Pro v7.4.1 → Lumetri Color) onto the AI clips (paste attributes). *(SEEN)*
6. **Match check:** A/B stills from the timeline at the same moment: skin tone, black level, wall colour; then play for lip sync. Fail on sync → regenerate that angle. *(SEEN as Claude's checklist)*
7. **Hair/edge check at 100 %:** AI angles are softer in hair; keep them short (2–3 s) and between real shots; add the same grain as the master to bind them. *(Softness SEEN; grain-bind INFERRED)*
8. **Cost gate:** ≈ 34 credits per second at 4K on Higgsfield (his account, Nov 2026); use for the opening 15–30 s, not the whole piece. *(SEEN numbers)*

**For fully generated films (INFERRED, not shown in any of these videos):** the same principle — prompt for "flat, low-contrast, log-like color, no grade" and grade in the edit — is the brief's hypothesis; none of the four videos shows it on a pure text/image-to-video shot. Test before writing it as a rule.

## 6(c) Edit-and-finish pass of an AI film (from video 3)

1. **Ingest and split:** lay all generated clips in story order; run **Scene Edit Detection** with "Apply a cut at each detected cut point". *(SEEN)*
2. **Watch every shot once; mark** looks-at-camera, stutters, garbled text in frame, wrong props, bad transitions. Decide per mark: trim, cover, reverse, or regenerate (last resort — cost). *(SEEN)*
3. **Cut** with linked selection off; ripple trims; cut just before a defect; cover bad joins with an insert, a "blank look" from another take, or b-roll; manufacture reactions by reversing or slowing a look (Optical Flow); stabilise shaky shots (Warp Stabilizer, Smooth Motion, 50 %, Subspace Warp). Hold no shot longer than it earns (he cites ~4 s as cinema norm in video 2). *(SEEN)*
4. **Sound, in layers:**
   - Dialogue: Essential Sound Dialogue, Enhance Speech (mix 7.0), Loudness/Repair/Clarity. *(SEEN)*
   - Room: light Studio Reverb on dry lines (Room 70, Decay 2500 ms, ER 52 %, Width 25, HF cut 13.8 kHz, LF cut 880 Hz, Dry 75 %, Wet ~9 %); a reverb **send track** (Vocal Reverb medium, wet 25 %) for scene tails. *(SEEN)*
   - Ambience/foley: library beds per location (Adobe Stock: "Local Restaurant", "Large Restaurant Walla…", "Silverware Restaurant Activity 07"). *(SEEN)*
   - Music: under scenes to mask generated-audio seams; enter before the cut; per-character themes; stop hard on dramatic beats; ±10–15 dB moves. *(SEEN)*
   - Transitions: riser = hit + reversed copy butted to its start. *(SEEN)*
   - **Check:** play every cut with eyes closed — no audio jump, no dead stop. *(INFERRED)*
5. **Colour and texture on one adjustment layer over the whole sequence:** Lumetri Creative Look `Fuji ETERNA 250D Kodak 2395 (by Adobe)` at Intensity ~56, Exposure −0.4; grain `uni.Grain16`, `8673 T500`, Overlay, Opacity 75 (tune per show). Per-shot fixes underneath if needed. *(SEEN)*
   - **Check:** grain visible at 100 % but not at fit; skin no longer "oil-paint"; blacks not crushed. *(SEEN as intent)*
6. **Upscale** after grain (his order: grain "before upscaling" to kill the painted texture) — tool not shown here; Topaz Video AI named in video 4. *(Order SEEN as speech; tool INFERRED)*
7. **Captions:** transcript → captions → translate; then fix translation with an LLM that has the script (CLAIM). *(SEEN for Premiere steps)*
8. **Garbled text** in frame (newspapers, signs): cut away, crop, or cover with an insert. *(Problem SEEN; fix INFERRED)*
9. **Export:** not shown — use the studio's delivery spec. *(INFERRED)*

## 6(d) Synthetic-person kit (videos 4 + 1)

**A. For a real person (talent, client, staff) — consent and contract first (INFERRED; approval gate).**
1. Photograph: full body front, full body profile/back, face close-up; neutral wall, flat light; **add a smiling-with-teeth close-up and a talking frame** (his failure: no teeth in the sheet → wrong smiles). *(Photos SEEN; teeth lesson SEEN)*
2. Build the three-view sheet from the photos (2736×1536 seen); keep wardrobe exact; check sponsor/logo text — the models garble it, so prefer plain wardrobe. *(SEEN)*
3. Voice: 10–30 s clean sample (he used 24 s); for Turkish, test the platform clone against ElevenLabs v4 on 3 sentences with names and numbers. *(SEEN limits; test INFERRED)*
4. Script: write it in Claude with brand context, not the platform's auto-writer, especially in Turkish. *(SEEN as his recommendation)*
5. Generate at Basic, judge, upscale the keeper. *(SEEN as claim)*
6. **Checks per output:** identity (glasses, hairline, ears), mouth on plosives, teeth on smiles, wardrobe text, pronunciation of names/numbers, captions spelling. *(SEEN failure list)*

**B. For an invented person:** use the character-sheets skill (§1.5) — specific age, named flaws, neutral mouth-closed sheet, exact wardrobe, mid-grey backdrop, four takes; then location plates; then 6(a). Keep a "bible" per person: the sheet PNG, the prompt, the voice ID, the wardrobe colours, the do-not list. *(Sheet SEEN; bible INFERRED)*

**C. Labelling:** none of the four videos labels AI people. Studio rule must come from the CEO/legal and each platform's policy (INFERRED); note that video 2's Claude added an AI credit unasked.

---

# 7. What I could not do
- **4K for videos 3 and 4**: YouTube returned "Sign in to confirm you're not a bot" at ~15:30 after nine successful 4K section pulls; I used the 1080p files, which were legible for every value quoted. Retry later would likely work; not needed for the values above.
- Dehancer and Lumetri settings in video 2, export settings in all, the image model used for his own sheet in video 4: never on screen.
- I did not judge motion at full frame rate (stills only) and did not listen critically to the audio mixes beyond the transcript.
