# Part 2 — Dan Kieft's two picks (fork slice, 2026-12-03)

Files beside this one: `video/<id>.mp4` (1080p), `video/<id>.info.json`, `transcripts/<id>.txt`, `frames/<id>-cuts/sheet*.jpg`, `frames/Zo8K-span/`, `frames/FJfM-span/`, `sharp/zo8k-*.png`, `sharp/fjfm-*.png`, `transcripts/kieft-emotion-library-page.md` (the full text of his emotion prompt site, fetched 2026-12-03).

Exclusions applied: the Higgsfield sponsor pitch (Zo8K 01:56–02:10, FJfM 00:00–00:30 and the closing lines) was not evaluated. Both videos are made inside Higgsfield's web app; only the method is reported. MAGI-2 does not appear.

---

### How I Make Ultra Realistic AI Videos using Seedance 2.5 (Zo8KaTs0l6k, 22:42, uploaded 2026-09-01, 342,447 views on 2026-12-03)

**What was done (evidence statement)**
- Transcript: read in full (en-orig auto captions, 64 timed blocks).
- Picture: all 148 scene-cut frames (13 contact sheets) read. The long screen passages have no cuts, so I also sampled them: 03:40–07:20 every 4 s (56 frames), 07:24–10:00 every 4 s (40), 10:04–12:56 every 4 s (44), 13:00–16:00 every 6 s (31), 16:30–18:42 every 4 s (34), and 19:20–22:15 every 5 s (36). All of these sheets were read.
- Sharp full-size frames read: 03:56 (Soul Cinema prompt and settings), 04:32 and 05:08 (character-sheet prompt), 05:13 (the sheet result), 05:36 (start-frame prompt), 07:02 (harbour video), 08:34 and 08:41 (dialogue prompt), 12:32 and 12:40 (T-rex prompt, cropped 2×), 13:09 and 14:45 (emotion and camera libraries), 21:18 and 21:48 (Premiere Effect Controls, cropped 2.5×).
- Audio was not listened to. Lip-sync and accent quality are therefore not judged; they are CLAIM ONLY.

**Topic map**
- 00:00–01:56 Short film used as a showcase: a museum, a curly-haired intern, a woman in black, a moustached man on a bench. "We stopped feeding it flat pictures."
- 02:12 What makes a video realistic: the uncanny-valley slide (02:24). "Realism is imperfection" (03:15).
- 03:18 Imperfection 1, the image model: Higgsfield Soul Cinema portraits, then a character sheet, then a start frame.
- 06:20 Harbour monologue: the first video made from that start frame.
- 07:22 Dialogue: good against bad (07:29–08:12).
- 08:16 Prompting like a director: the 30-s drunken-argument prompt (08:32).
- 09:56 Accents: Clement, a Jamaican man in a forest, and a UFO (10:01–10:56).
- 11:16 Acting performance words: the T-rex bike chase (11:28–12:40) and its "four-page prompt".
- 12:52 Emotion types (subtle, explosive, action, visual, triggered) and the 25-emotion prompt site (13:08).
- 13:18 Camera: focus, rack focus and triggers (13:36), a movement montage (14:07–14:36), the camera-movement site (14:40), a camera-angle breakdown of his own chase scene (14:52–16:00).
- 16:10 Sound: diegetic against non-diegetic; the bracket symbols (16:13); a stairwell example (16:42–17:18); a streetlight example (17:22–18:18).
- 18:48 Editing in Premiere: trim, zooms, noise, blur, cinema bars, and a before/after (21:58–22:15).

**The method, stage by stage, as on the screen**

1. **Base portrait in a "people" image model (03:41–04:16).** Model: Higgsfield Soul Cinema ("Cinema-grade visual creation"). Settings bar: `Soul Cinema · Camera · 16:9 · 2k · [enhance] On · 1/4 · Color Transfer (New) · CHARACTER`. Prompt, exact:
   > Medium close-up portrait of a weathered dockworker in his late forties: broad-shouldered white man with sun-creased, wind-burned skin, salt-and-pepper stubble, short cropped hair going gray at the temples, deep-set hazel eyes, a faint scar cutting through his left eyebrow. Faded navy peacoat over a worn thermal shirt, hands rough and calloused from rope and cold water. Setting: working harbor behind him, wet docks, coiled ropes, muted industrial clutter, generous negative space. Natural overcast daylight, soft and flat. Color palette: desaturated navy, slate gray, faded rust. Composition: chest-up, slightly low angle, shallow depth of field, 35mm lens. Medium: documentary film grain, 16mm capture, lived-in realism. Mood: stoic, quietly tired, unbreakable.

   The prompt's ingredients: age and body; skin damage; a flaw (the scar); worn wardrobe with a reason (hands "from rope and cold water"); a lived place; flat light; a narrow palette; the lens; a capture medium (16mm grain); a mood.
2. **Model comparison for the sheet (04:50–05:00).** The same man made with GPT Image 2 carries the labels "Noisy" and, after a second pass, "Worse" (04:52, 04:56). His claim: GPT Image 2 output is recognisable because it is "way too noisy", and every image-to-image or image-to-video step degrades it further (04:42). He switches to Seedream 5.0 Pro (04:58–05:04). Quality menu on screen: `1K / 1.5K / 2K`; he picks 2K at 16:9.
3. **Character sheet (04:28–05:24).** It is first shown queued on Nano Banana Pro (`16:9 · 2K · 4/4 · Unlimited off · Draw`, 04:32) and generated on Seedream 5.0 Pro (`2K · 16:9 · 3/4`, 05:08). Image 1 is the Soul Cinema portrait. Prompt, exact:
   > Use the person from image 1. Keep their identity. Do not recast. Do not beautify.
   > One image, three equal vertical panels, same width, same height, hard even splits, no decorative borders.
   > Same background in every panel: flat seamless studio grey #B8B8B8, even light, no gradient, no floor shadow color shift.
   > Panel 1, left: front view. The head is not visible. Crop cleanly at the neck. No head, no face, no hair, no neck stump cheat. Body only, standing, feet in frame. Wardrobe and hands readable. Same clothes as image 1.
   > Panel 2, middle: full body from the back, head included, same clothes, standing, feet in frame. The bodies in panel 1 and panel 2 have the same height. Neck to feet matches. Same scale. Feet on the same baseline. Do not scale one body up or down to fill the panel.
   > Panel 3, right: close-up of the face from the front on the same grey #B8B8B8. Shoulders in, face sharp, natural skin, not smoothed.
   > Photographed, not illustrated. No logos. No text. No grain overlay.
4. **Result of the sheet (05:12, sharp at 05:13).** Three panels on even grey. On the left, a headless front body: navy peacoat, charcoal-and-cream striped sweater, dark jeans, brown boots. In the middle, the back view with the head. On the right, a frontal face close-up with stubble, pores and a red cut on the forehead. A small hat in the source was deliberately removed. His reason: small details "might even change the characteristics of your character" and won't stay sharp (05:15).
5. **Start frame from the sheet (05:36–06:20).** Seedream 5.0 Pro, `2K · 21:9 · 1/4`. References: the sheet (@Image 1) plus the original portrait "just so that I have an extra reference… I'm not going to take it" (05:40). Prompt, exact:
   > @Image 1 is used for the man's identity, face, the scar above his right eyebrow, short salt-and-pepper hair, stubble, navy pea coat, and charcoal-and-tan striped sweater. Do not recast. Do not beautify. Do not use the image background.
   > Locked eye-level medium. Single still. He stands alone at the edge of a concrete dock, overcast harbor behind him, a barge pulling away in the deep background. Both hands in his coat pockets. Phone not visible. Eyes on the barge, not into the lens. Mouth closed. Jaw set. Wet concrete under his boots.
   > 35mm lens, f/1.8, shallow depth of field, visible fine film grain, muted desaturated color grade, soft overcast key from frame left with cool water highlights, dark shadows, filmic contrast.

   The three blocks are identity lock + bans, then blocking and gaze, then camera and light (05:44–06:16).
6. **Video (06:20–07:13).** The harbour monologue ("I grew up on this water…"). The video prompt and its settings were **not shown**.
7. **Dialogue prompt "like a director" (08:32–09:28).** Exact headers and text, read from the frames:
   > [GOAL] A single continuous one-take, fully handheld, immersive drama shot — shot as if the camera operator is physically in the room with them — following a man and a woman, alone in their house, through a drunken argument that escalates fast from a broken apology to shouting, a slap, and him fleeing outside, ending with him screaming a raw confession and collapsing. Oppressive, claustrophobic tension throughout — just the two of them, no one else. Duration: 30 seconds.
   > [CONTINUITY] Subject A (Man): mid-30s, disheveled dark hair, white shirt half-untucked, visibly intoxicated — unsteady gait, glassy eyes, flushed face. Appearance and clothing never change across the sequence. Subject B (Woman): mid-30s, wearing a loose cardigan over a simple dress, hair slightly messy, barefoot. Appearance and clothing never change across the sequence. Scene: a modest, lived-in house at night — a small bedroom leading into an open living room, a narrow hallway near the front door with a coat rack, and the front yard/porch outside the same house. All three spaces are visibly part of the same continuous home; layout stays consistent and recognizable. Props: the man's coat hangs on the same coat rack in the hallway throughout the scene and is the one he puts on. The front door is the same single door used for the exit.
   > [STAGE 1 | 0-7s | Bedroom to living room, the apology] Initial state: the man and woman walk out of a dim bedroom together, both unsteady on their feet, into the open living room lit by a single warm lamp. They are alone in the house — no one else present. Primary event: they stop in the middle of the living room, close to each other. The man speaks first, quiet and broken, eyes wet, struggling to get the words out — an apology with no real explanation behind it. Before he can finish, the woman cuts him off sharply, telling him to stop talking, her face already tight with anger. End state: the two are close together in the living room, him mid-sentence and glassy-eyed, her jaw clenched, having just cut him off. Cut type: NO CUT — continuous take.
   > [STAGE 2 | 7-12s | The outburst and the slap] Initial state: the man stands there, cut off, humiliated, still drunk. Primary event: something snaps in him — he suddenly raises his voice, almost shouting back at her that he'll talk if he wants to. The shift from crying to anger happens fast and startles her. Without hesitation, she slaps him hard across the face. A beat of shocked silence follows, both of them breathing heavily, the slap landing loud in the quiet room. End state: the man's head turned slightly from the impact, hand not yet moving to his cheek, both frozen for a split second, the tension now physical. Cut type: NO CUT — continuous take.
   > [STAGE 3 | 12-17s | He storms toward the exit, she follows] … (the rest is cut off at the bottom of the screen; not read)

   Each stage is written as `Initial state / Primary event / End state / Cut type`. He also names what to describe: "the action, the words they need to say, the shift in the tone, but also the pauses… and lastly, the emotion" (09:22).
8. **Accent (10:25–11:10).** The steps are on screen in the Seedance panel's prompt field: "Name the speaker, include the region from where they're from, pace, energy, emotional state, exact line". The WHO block, exact:
   > Clement: early 70s Black Jamaican man, short grey hair, lived-in face, short-sleeve shirt, worn trousers, walking a forest path. He is not performing. He is talking to the younger person behind him. We never see a camera body, a lens, a strap, or hands holding a camera.

   The ACCENT block:
   > Clement speaks English with an unhurried Kingston accent, natural, not exaggerated, not a comedy voice. When the shock hits, the voice jumps and the words get short.

   The timed LINE block:
   > 0-8 seconds: Walking, unhurried, half over his shoulder: {See how quiet it stay? I tell you already. Nothing out here. Just bird.} 8-11 seconds: He stops mid-step. The trees open. Soft: {Wait. Wait.} He sees the crashed ship. Flabbergasted. Loud: {Bombaclat.} 11-16 seconds: He looks down, picks up a small rock from the dirt, takes a second, and throws it at the ship. 16-18 seconds: The rock hits the hull. A dull clink. The ship stays dead. He stares: {You seeing this?} 18-20 seconds: Last beat only. Surprise. Lights wake under the metal. A low hum starts. He steps back.

   Panel settings (10:28): `Create Video · References (Image, Video or Audio) · Prompt · Elements · [audio] On · Model Seedance 2.5 · 14s · 16:9 · 1080p · Bitrate High · "Change to 480p/720p for Unlimited" · Generate (224 struck through, 126)`.
9. **Symbols (16:13).** `( ) Music · < > Sound effects · { } Dialogue`.
10. **Acting performance words: the T-rex prompt (11:28–12:40).** The action list on screen:
    > Ride happily with loose shoulders and a broad smile. / Hear the footsteps, lose the smile, and tighten the fingers. / Look behind slowly and reluctantly. / Freeze and scream involuntarily. / Pedal with frantic, uneven force. / Leave the bicycle and hide. / Cover the mouth and remain rigidly still. / Wait for the footsteps to recede, then release one shaky breath.

    The full prompt has these headers: `[Generation Goal] [Subjects and Spatial Continuity] [Stage 1: Carefree Ride] [Stage 2: The First Warning] [Stage 3: Frantic Escape] [Stage 4: Terrified Stillness] [Stage 5: The Dog's Distraction] [Camera and Physical Response] [Audio] [Maintain Consistency]`. Stages 3–5 are blurred on screen at 12:36. Exact excerpts:
    - Goal: "…The boy's performance changes gradually from carefree excitement to uncertainty, sudden terror, desperate restraint, and cautious relief. Make every change visible through his gaze, mouth, breathing, hands, shoulders, and posture."
    - Stage 2: "A massive footstep lands somewhere behind him. The road trembles, nearby parked cars bounce gently on their suspension, loose leaves jump from the pavement, branches shudder, and the camera receives one short vertical jolt. The boy does not panic immediately. His smile falters halfway, his pedaling loses its smooth rhythm, and his eyes flick sideways while his head stays forward."
    - Camera: "…Camera shake occurs only when a T-rex foot lands. Each shake must also affect nearby leaves, branches, parked cars, the bicycle, and loose objects so the impact feels physically connected to the neighborhood. Preserve the requested medium shot… Do not cut to a face-only close-up before the audience can see what causes his fear."
    - Audio: "…The boy makes one involuntary scream after seeing the dinosaur, followed by ragged breathing during the escape and suppressed breathing behind the tree… There is no spoken dialogue, narration, background music, or subtitles."
    - Consistency: "Keep the boy's identity, helmet, clothing, bicycle, travel direction, and progressive emotional performance consistent. Keep one continuous T-rex with stable scale, anatomy, direction, and distance… The boy, dog, and bicycle remain unharmed."
11. **Emotion library (13:08).** His site `seedance-emotion-direction.vercel.app` has 25 "performance prompts", fetched in full into `transcripts/kieft-emotion-library-page.md`. The site's rule: "Every prompt here contains only visible acting behavior. Room, camera, wardrobe, story, audio, and duration have intentionally been removed… Copy the performance prompt. Add it after your own scene and trigger." Example (Crying): "The eyes and nose flush red, tears spill over the lower lid, the breath catches in visible stutters, the mouth pulls into a square shape, and the chin crumples and trembles. The shoulders begin to shake." Example (Nervous Fake Smile): "The mouth stretches into a smile while the eyes stay flat, with no crinkling at the corners. Blinking speeds up, the throat makes a hard swallow, and the gaze drops before the strained smile snaps back into place."
12. **Camera libraries (14:40, 14:45).** `aicameramovements.com`: 46 clips in 7 categories. Each prompt follows `<move>. Movement: … Speed: … Framing: … End: …`. Exact on screen: "crash zoom in. Movement: snap the lens rapidly toward the main visual target. Speed: very fast and punchy. Framing: keep the target readable through the sudden scale change. End: land on a bold tighter composition." A second site, `aicameracontrol.com` (angles), is named in the description; its page did not render for my fetcher (only its title).
13. **Sound prompts (17:02, 17:46).** Stairwell, exact:
    > <A soft hydraulic door-closer hiss is followed by one heavy steel-door slam approximately two meters behind her. The impact produces one short, boxy echo inside the concrete stairwell, positioned behind and slightly to camera-left.> … <Each step produces one close rubber-sole squeak followed immediately by one small wet splash beneath the corresponding foot.> … <The exhaust fan produces a medium-distance low motor hum, uneven loose-bearing chatter, and a thin airflow hiss. The sound grows slightly louder as she approaches, passes close on camera-right, then moves behind the camera toward rear-right and becomes quieter.>

    Streetlight `[Event Script]`, exact: "Stage 2: Static camera planted at streetlamp height on the sidewalk… <a sharp electrical buzz-click as the light dies> (A hard non-diegetic sub-bass hit lands on the exact frame the light goes dark, and the drone rises louder)" … "Stage 5: … screams, loud and furious, in English: {Ah, stop following me!} (A hard non-diegetic stinger hits in sync with the light dying and the start of her scream, sustaining loud and dissonant under her voice, then cutting to total silence the instant she finishes shouting)". Sounds are written with **source position, distance and count** ("one", "approximately two meters", "camera-left").
14. **Edit (19:20–22:15), Premiere Pro.** The source "Dragon scene (without Manual Editing)" is a 1280×720 clip (Anchor Point 640,360) generated at 720p. The Higgsfield panel inside Premiere shows "Seedance 2.5 · 16:9 · 15s · 720p".
    - (1) Cut out the model's dramatic slow motion (19:41).
    - (2) Scale keyframes for slow push-ins: "100… near the end… 120" (20:36).
    - (3) Effect "Noise": `Intensity 33,0 %` while demonstrating (21:18), `6,0 %` in the kept setting (21:48); `Uniform Intensity ✓ · Saturation 50,0 % · Blend Mode Soft Light`.
    - (4) A blur on the edges.
    - (5) Cinema bars with Crop: `Crop Top 22,0 % · Crop Bottom 10,0 %` mid-adjustment (21:48). He advises "10 to 15%" (21:45).

**What the screen shows that the transcript did not say**
- The exact sheet layout: three equal panels, a **headless** front body, grey #B8B8B8, "no neck stump cheat", identical scale and baseline.
- The model switch Nano Banana Pro → GPT Image 2 → Seedream 5.0 Pro across 04:32–05:08.
- **The scar drifted.** The Soul prompt puts it "through his left eyebrow" (03:56); the sheet shows a cut on the forehead above the right brow (05:13); the start-frame prompt then says "above his right eyebrow" (05:36). He rewrote the prompt to fit the drift instead of fixing the sheet.
- **The T-rex prompt asks for a "yellow bicycle helmet" (12:32) but every generated frame shows a black or dark helmet (12:04–12:24).** It is a visible prompt-adherence miss in his own showcase.
- The final grain setting is 6 %, not the 33 % he demonstrates.
- The sound prompts carry spatial position and counts.
- The Clement prompt carries an anti-camera ban ("We never see a camera body, a lens, a strap, or hands holding a camera").

**Reference sheets / reference inputs in detail**
- **Character sheet (05:08–05:13).**
  - One 16:9 image at 2K, three equal vertical panels, flat seamless grey #B8B8B8, even light.
  - Left: front body without the head, cropped at the neck. Middle: full back view with the head. Right: frontal face close-up.
  - No labels, no text, no logos, no grain overlay.
  - Small accessories (the hat) removed on purpose.
  - Made in Seedream 5.0 Pro from one portrait.
  - Passed as `@Image 1` with a sentence assigning what it governs ("is used for the man's identity, face, the scar…, navy pea coat, and charcoal-and-tan striped sweater") plus "Do not recast. Do not beautify. Do not use the image background."
- **Start frame.** 21:9, made from the sheet, then used for video. The original portrait is attached as a second, unreferenced image.
- **Naming.** Only the platform's `@Image N` tags. No file naming was shown.

**Takes and selection.** Not shown. No take counts, no seeds, no rejected takes in this video. He warns "go through your prompt before you hit generate. Otherwise you're just wasting generations" (18:24).

**Evidence as seen (strict)**
- **Showcase film 00:00–01:56 (cut frames).**
  - Strong: textured skin with moles and stubble, a moustache with real hair separation (01:43), a hand on glass with skin creases (00:23), uneven practical light.
  - Seams: the faces are too evenly "handsome casting"; the museum's glass reflections are clean; the hand-mirroring shot (00:32) shows two hands with plausible fingers.
  - At YouTube 1080p, most frames pass as a moody indie film; the subject matter is deliberately uncanny.
- **Harbour clip (06:44–07:13, sharp 07:02).**
  - It reads as filmed documentary at screen size: overcast flat light, wet concrete, the barge's wake, a soft image.
  - Seams: the face is smoother than the Soul portrait (the sheet step lost the weathering). At 07:04 a car appears beside the dock edge, a minor plausibility slip. The scar is not legible.
  - Lip sync was not judged (no audio).
- **Good against bad dialogue (07:29–08:12).**
  - "Good": dark, handheld, faces half-lit, a man screaming with wet eyes; it reads as a filmed drama.
  - "Bad": evenly lit living room, glossy smooth skin, a tidy set, the woman's mascara-streak "AI crying" face (08:07). This is the plastic look the CEO rejects.
  - The difference visible in the frames is **light and camera** as much as dialogue.
- **T-rex (12:01–12:28).**
  - The boy's performance beats (smile → glance → terror → hands over mouth) appear in that order, so the performance words were followed.
  - Seams: the helmet colour is wrong; the T-rex is CG-clean; the boy's face is smooth.
- **Camera-angle chase (14:52–16:00).** His own face composited into a chase. The cyclist fall (15:12, 15:54) has believable weight; the ice-cream van's text "ICE CREAM" is clean (it is a large simple word). It passes at a glance.
- **Edit before/after (21:20–22:15).**
  - With grain against without: grain visibly removes the waxy sheen on the dragon scales and the sky (21:25 split).
  - The bars plus the zoom read more "cinema". These are cosmetic but real.

**CLAIM ONLY**
- That Soul Cinema "focuses on creating cinematic type images of people" better than others (03:30). Only Soul images were shown; there was no same-prompt comparison against Seedream or GPT Image.
- That GPT Image 2 degrades with each generation (04:42). The two labelled frames were shown, but not the prompts or settings behind them.
- That accent and dialogue quality improve with his structure (not heard).
- That Seedance "does a phenomenal job" with director prompts. The "bad dialogue" example's prompt was never shown, so the comparison is not controlled.

**Tools named, looked up (2026-12-03)**
- **Seedance 2.5 (ByteDance).** Announced mid-2026. Official blog: "One-take Creation, Flexible Referencing" (seed.bytedance.com). 30-s clips, native 4K claimed, up to 50 multimodal references per press reports. On BytePlus and Vercel AI Gateway from about August 2026. Reports conflict on extension passes.
- **Higgsfield Soul / Soul Cinema.** Higgsfield's in-house image models (higgsfield.ai/image/soul). No public specs found.
- **Seedream 5.0 Pro (ByteDance).** Sold on Higgsfield and BytePlus; up to 2K; third-party price $0.045 per image at 1.5K and $0.09 at 2K (unverified).
- **GPT Image 2.** Listed on Higgsfield as "4K images with near-perfect text rendering". No OpenAI page checked.
- **Nano Banana Pro.** Shown in the model list only.
- **Adobe Premiere Pro** "Noise" effect, with the controls listed above.
- **aicameramovements.com.** Exists, fetched: 46 clips, 7 categories, no author or date on the page.
- **seedance-emotion-direction.vercel.app.** Exists, fetched in full: 25 emotions.
- **aicameracontrol.com.** Only the title "Camera Control" was returned; contents not verified.
- **Skool "NextGen AI".** Behind sign-up; it holds his prompts; not opened.
  2026-12-03: not obtained — Skool's sign-up form demands a password (checked on Lundström's community: First name, Last name, Email, Password).

**Skill-ready lines for a studio whose films must read as filmed**
- Write the portrait prompt with skin damage, one flaw, worn wardrobe with a reason, a lived place, flat named light, a narrow palette, a lens and a capture medium (03:56).
- Build a 3-panel grey #B8B8B8 sheet (headless front body / full back / face close-up, same scale and baseline) before any video. Strip small accessories (05:08–05:24).
- Check the sheet against the portrait for drift (scar position) **before** writing the next prompt; fix the sheet, do not adapt the text (03:56 vs 05:13 vs 05:36).
- Reference prompt grammar: "@Image 1 is used for <list of exact attributes>. Do not recast. Do not beautify. Do not use the image background." Then blocking and gaze, then lens and light (05:36).
- Multi-person scenes: `[GOAL] [CONTINUITY] [STAGE n | t0–t1 | title] Initial state / Primary event / End state / Cut type` (08:34).
- Dialogue in `{ }`, SFX in `< >` with position, distance and count, music in `( )` (16:13, 17:02).
- Accent: name, age, origin, "not performing… not exaggerated, not a comedy voice", and how the voice changes under shock. Lines are timed per second range (10:40–11:08).
- Acting: one physical verb plus manner per beat, in order. Append emotion "performance prompts" that describe only visible face and body behaviour (11:36; emotion site).
- Ban the camera's own presence for POV and handheld ("We never see a camera body…", 10:40).
- Finish: cut model slow-motion, add slow 100→120 % push-ins, add noise around 6 % in Soft Light, a light edge blur, and bars (19:41–21:48).
- Write a verification step: the T-rex helmet colour was ignored (12:32 vs 12:04). Every named wardrobe colour must be checked frame by frame.

---

### Seedance 2.5 Transforms iPhone Footage into Cinematic AI Videos (FJfMTvZvX7w, 14:07, uploaded 2026-09-06, 193,072 views on 2026-12-03)

**What was done (evidence statement)**
- Transcript: read in full (en-orig, 42 blocks).
- Picture: all 97 scene-cut frames (9 sheets) read, plus 02:40–06:52 every 4 s (63 frames) and 09:00–12:56 every 4 s (60 frames), all read.
- Sharp frames read: 03:08 (car prompt and details panel), 05:50 (Claude's source contact sheet), 05:56 (Claude's shot list), 06:20 and 06:32 (generated woman and lip close-up), 10:12 (knight prompt, cropped 2×).
- Audio was not listened to: the voice swap (male to female) is not judged.

**Topic map**
- 00:00 Before/after teaser (a door, a monster arm).
- 00:34 Segment 1, the script: decide the number of characters, the location, the look and voice, camera placement (01:04). The car scene acted alone (01:42–03:16).
- 03:17 Segment 2, references: a single-reference swap (eye-patch man, 03:32–04:12); a four-reference swap (woman, hat, shirt, poster) via a Claude skill (04:13–06:36); what changes and why (06:40).
- 07:38 Segment 3, recording: iPhone and a cheap tripod (07:52); stability; objects clear in frame; exaggerate acting (08:15–08:50).
- 08:53 Segment 4, generating: stitch six shots into one ≤30-s generation (09:00–09:30); redo one bad shot with a new performance (09:36–10:44); door "portals" inspired by kaye.creatives (10:47–12:56).
- 13:10 Segment 5, editing (trim, swap, zoom, grain, blur).

**The method, stage by stage, as on the screen**

1. **Script first (02:44).** An "ON-SCREEN SCENE SCRIPT", exact:
   > INT. CAR - DAY / A DRIVER KEEPS HIS EYES ON THE ROAD. BESIDE HIM, A PASSENGER HOLDS CASH IN HIS LAP. THE DRIVER NOTICES THE MONEY. / DRIVER: WHAT IS THAT? / PASSENGER: I SOLD SOMETHING TODAY. / DRIVER: SOLD WHAT? / PASSENGER: YOUR PLAYSTATION. / THE DRIVER'S EXPRESSION DROPS. HE SLAMS ON THE BRAKES. / THE CAR LURCHES FORWARD. BOTH MEN PITCH TOWARD THE DASHBOARD. THE CASH SHIFTS IN THE PASSENGER'S HANDS. THE CAR COMES COMPLETELY STILL.

   The physical events are highlighted as things the actor must perform.
2. **Act it yourself, one man playing two people (01:42–02:18).**
   - A static iPhone on a tripod against a tiled wall (02:08). He plays the passenger in one take and the driver in the next, without stopping the recording.
   - Premiere overlays the two halves into one frame (02:18), so the two characters sit side by side.
   - A **white plate stands in for the steering wheel** (01:42, 02:11). A folded note stands in for the cash.
3. **Generate from the performance (03:08, sharp).** Platform details: `Model Seedance 2.5 · Quality 720p · Bitrate High · Size 1280x720`. Prompt, exact (top portion visible):
   > [References] @Video 1 defines ONLY the two men's body movement, timing, and physical performance — their posture, gestures, head turns, the brake-slam lurch, and the after-stop stillness. Do NOT use the actors' faces/identity, wardrobe, the plate or paper props, the chairs, the tiled wall, or the static studio camera framing from @Video 1.
   > [Scene] Interior of a battered, well-worn old hatchback driving down a street in daylight. Cracked, sun-faded dashboard, torn seat fabric patched with tape, the two front seats cramped close together. Through the windshield, a blurred street rolls past, with a light handheld sway mixed into the forward motion.
   > [Characters] PASSENGER (left / front passenger seat): young French street guy, slim-fit tracksuit, hair slicked back and gelled, thick gold chain, wiry build. DRIVER (right / driver's seat): big, muscular … (cut off)

   Result (02:41–03:16): two different men in a real-looking hatchback. The passenger's head turns, the brake lurch and the driver's facepalm follow the iPhone performance.
4. **Single-reference swap in Edit Video (03:32–04:12).** Mode `Edit Video`, model `Seedance 2.5 Edit · 720p · Bitrate Standard · Unlimited mode off · Generate 159→148`. Inputs: the iPhone video plus one image (an eye-patched bearded man in a dark room). Prompt, exact (visible part):
   > @Video 1 is the motion, timing, and cutting reference; @Image 1 is the character and location reference. Generate a brand-new scene: the actions, camera angles, camera timing, and cut structure of @Video 1, performed by the man from @Image 1 inside the room from @Image 1. Do not carry over the voice from @Video…

   Result (03:40–03:48): the eye-patch man repeats his seated gestures, and a hanging bulb appears that the reference lacked (explained 06:51).
5. **Four-reference swap with a Claude skill (04:28–06:36).**
   - References: the woman in a study (portrait, 04:32), a yellow felt bowl hat, an emerald "I love GTA 6" T-shirt, a framed stick-man poster (04:40–04:48).
   - Skill: uploaded in Claude → Customize → Skills → Upload skill. File `SD25-prompt optimizer.md`, skill name `sd25-pe`. Description, exact: "Use when a user asks an Agent to optimize text, stories, or optional multimodal references for Seedance 2.5 text-to-video, multi-reference generation, keyframes, storyboards, blockouts, video editing, audio editing, or extension" (05:04). Invoked with `/sd…` (05:12). The model selector shows "Sonnet 5 Medium".
   - Attachments: `Doc_Intro_Raw_Footage.mp4` plus the four images.
   - His request, exact (05:20):
   > I want to transform the attached documentary performance into a new version with a woman in a cozy study. Use @Video1 as the master for the entire performance, including the camera setup, staging, entrance, sitting action, pauses, gestures, shot order, jump cuts, timing, audio, and dialogue. Carry over the complete audio performance from @Video1 from beginning to end. Preserve every spoken word, short response, pause, interruption, awkward moment, room sound, and practical sound present in the recording. Do not summarise, shorten, rewrite, replace, mute, or invent any dialogue. Do not create a new transcript or substitute pre-written lines. Use the audio and dialogue from @Video1 directly as the source of truth. Change only the speaker's voice identity. The output voice should be clearly feminine, natural, and American, while keeping the original words, timing, pauses, delivery, and performance intention. Use @Image1 for the woman's face, shoulder-length auburn bob, and cozy study. Do not copy the blazer or necklace from this image. Use @Image2 only for the yellow felt bowl-style hat. Use @Image3 only for the emerald-green shirt and its exact printed text. Use @Image4 only for the framed stick-man poster. Do not use the man from @Video1, his clothing, his office, or his background. Return one clean Seedance 2.5 prompt. The final prompt must preserve the complete source audio and dialogue without listing or rewriting the recorded lines.
   - **Claude watches the clip as a 7×3 contact sheet of stills** (05:48, sharp 05:50: 21 frames, including three mouth close-ups).
   - Claude's reply: "Here's the assembled Seedance 2.5 prompt. The source clip runs ~20.5s (rounding to whole seconds), well under the 30s cap, and every shot below mirrors the source footage's camera setup and blocking beat for beat." Sections: `[References]`, `[Voices]`, `[Scene]`, `[Shot 1 | 0-1s] … [Shot 6 | final cut]`. Exact shots:
     - "[Shot 1 | 0-1s] Static wide shot on the empty study, matching @video1's opening framing – the seating chair visible, a hint of her arm entering from off-frame as she's about to walk in."
     - "[Shot 2 | 1-3s] She enters from off-camera exactly as blocked in @video1, crosses to the chair, and sits."
     - "[Shot 3 | 3-13s] Locked-off medium-wide shot, same framing as @video1. Seated, hands clasped then moving through the same gesture beats as the source performance – touching her chin, a finger raised, natural hand movement – timed to the preserved dialogue."
     - "[Shot 4 | ~13s] Practical lighting cue mid-shot, matching @video1: a lamp in the study switches on beside her, the room warms."
     - "[Shot 5 | jump cut] Extreme close-up cutaway on her mouth while she continues speaking, mirroring the nose-to-mouth detail cuts in @video1."
     - "[Shot 6 | final cut] Cut to a closer medium shot at a new angle, matching @video1's closing framing…"
   - Voices block (06:12): "Woman: clearly feminine, natural, American voice replacing the original male voice. Identical words, timing, pauses, delivery, and performance intention as the source audio in @Video 1 — no summarizing, shortening, or rewriting any line."
   - Generated in Edit Video, Seedance 2.5 Edit, 720p, Standard (06:00–06:12).
6. **Recording rules (07:52–08:50).** iPhone on a "dodgy tripod" (07:55). Stable framing is mandatory when overlaying multiple characters. Show objects clearly so the model knows what to replace. Exaggerate the acting: "it takes over the motion… make everything a little bit bigger" (08:25). A wide office with plenty of room for the movement (08:44).
7. **Stitch to save credits (08:57–09:30).** A 30-s knight scene was built from six iPhone shots edited into one source and generated **once**. Screen: `Create Video · Extend Video tab · Direction: Sequel · Seedance 2.5 Extend · 30s · 720p · Standard · Generate 210→195`. Prompt, exact (visible):
   > @Image 1 is the character reference: a swordless knight in full polished steel plate armor — closed sallet helmet with a narrow visor, ridged breastplate, articulated gauntlets with pointed fingers, pointed greaves. Both hands are empty; he carries no weapon. The knight's armor, build and helmet in this shot must match @Image 1 100% — no morphing.

   Outputs seen: the knight at a rainy bus stop, five princesses at the stop, the knight inside a bus (09:16–09:32).
8. **Redo one weak shot (09:36–10:40).**
   - He re-performs shot 6 (a swing, a spin, a fall against the robot vacuum, 09:40–09:44).
   - Claude request, exact (start): "I want to transform the attached sixth performance into the final shot of a medieval knight montage. Use @Video1 as the motion reference. Preserve the exact movement sequence, timing, framing, body mechanics, and ending pose from the video. Use @Image1 only as the character reference… Do not add a sword or any other weapon from the image. In @Video1, the performer holds a dark practice object, similar to a broad baton, in the right hand. Preserve this exact action: 1. …swings the object down from right to left… 3. …full 360-degree spin to the left… 4. …right elbow hits the low stone guardrail. The knees buckle… 5. …clutches the injured right arm…"
   - The skill's output adds `[Motion Reference]` with per-second beats (0-1s … 6-8s), `[Scene]`, `[Camera]` ("Completely still, locked-off camera, matching the source performance exactly — no pans, tilts, or drift…"), `[Action]` ("The armour reads as heavy and physical — each swing has real inertia, footsteps land with weight, and the spin has a slight mechanical stiffness from the plate. Rain visibly strikes and beads off the steel throughout…"), `[Audio]` and `[Consistency]`.
   - Settings: Edit, 720p chosen. The dropdown offers 480p, 720p and 1080p; the credit price rose when 1080p was selected (10:24–10:28). He says: "If you're unsure, just go with 480p… I tend to go with 720p quite a lot" (10:21).
9. **Portal doors (10:47–12:56).**
   - Inspired by kaye.creatives' Instagram (shown at 10:52). His raw take: a desk fan blowing on his face; he mimes a door too heavy to close (11:03–11:28).
   - Prompt in Edit Video, `Seedance 2.5 Edit · 720p · Bitrate High · 140→130`, exact:
   > [GOAL] Video edit of existing footage. Two additions only: (1) behind the FIRST door — the one he opens and then fights to close — put an unseen dinosaur in a wet black non-space. The latch is answered by a dinosaur screech so loud it is a physical blast: his hair rips backward, and a thick green slime hoses out of the gap and covers him. A claw and a snout come around the door. The animal body is never seen; (2) behind the SECOND door, replace the living room with the world in @Image 1. Everything else is untouched source.
   - Dictated with Wispr Flow (11:43).
10. **Editing (13:13–13:47).** Trim and replace shots; a slight zoom; "a bit of grain or blur on top of it to make it look more realistic". The timeline at 13:20 shows the knight montage.

**What the screen shows that the transcript did not say**
- The exact reference-scoping grammar: "@Video 1 defines ONLY… Do NOT use the actors' faces/identity, wardrobe, the plate or paper props, the chairs, the tiled wall, or the static studio camera framing".
- That Claude "watches" by making a 7×3 still grid.
- The Seedance modes are distinct models: `Seedance 2.5` (create), `Seedance 2.5 Edit`, `Seedance 2.5 Extend` with "Direction: Sequel".
- The Edit runs are 720p, bitrate Standard or High.
- The edit prompt's closing line "Everything else is untouched source".
- **The door edit regraded the whole frame**: the warm green hallway turns blue-cyan from 12:20 to 12:56. The "untouched" claim fails on colour.

**Reference inputs in detail (no sheets in this video)**
- References are **single isolated product-style stills on plain light backgrounds**: the hat on cream, the T-shirt flat on cream, the framed poster on white (04:40–04:48). Plus one character-in-location still (the woman in the study), which also governs the room.
- Each reference is given exactly one job ("only for the yellow felt bowl-style hat", "only for the emerald-green shirt and its exact printed text"), with explicit exclusions ("Do not copy the blazer or necklace").
- Passed as `@Image1–4` and `@Video1`. The platform shows the thumbnails under the prompt field and must show them "all green" (connected) before generation (06:05).
- His own observation (06:51): elements missing from the reference are invented to fit the source, e.g. the bulb added because the source had a lamp. A cluttered source background makes positioning harder; "If my scene was more blank, maybe that would have been easier" (07:22).

**Takes and selection.** He shows one result per prompt, with no take count. He re-performs (not re-rolls) a weak shot and regenerates only that shot (09:36). A 480p test first is advised (10:21).

**Evidence as seen (strict)**
- **Car scene (02:41–03:16, sharp 03:08).** At screen size it reads as a filmed comedy sketch. Natural seat-belt-less bodies, a credible brake lurch, real-looking skin texture on the driver's bald head and beard. Seams: the street outside is soft and repeats; the steering-wheel hands are plausible. **This is the strongest "filmed with real people" evidence in the two videos: the motion is human because a human made it.**
- **Eye-patch swap (03:40–03:48).** Seated gestures copied; a believable dark room. The beard close-up (03:48) is detailed.
- **Woman swap (06:14–06:36, sharp 06:20 and 06:32).**
  - Gestures, sitting and the chin-touch are copied from his performance (the PIP shows the source).
  - The shirt text "I love GTA 6" stays exact and legible across shots, a product-exactness result.
  - Seams: the yellow hat reads as stiff moulded plastic, not felt. In motion frames the face smears (06:20). The extreme mouth close-up (06:32) has lip texture and nasolabial lines but a slightly waxy chin.
  - His gestures are male-coded and carried onto her, so she moves like him.
  - The voice was not heard.
- **Knight bridge (10:33–10:40).** Rain, puddles and lamp reflections are convincing. The armour reads bronze, not "polished steel" (prompt miss), and the figure moves like a man in a costume (good). It passes as a film shot at small size.
- **Portal doors (12:16–12:56).** The slime and claws are comedic VFX. The colour shift and the rubbery claws give it away; he concedes it fell short ("I would have loved if… it chopped off both of his hands", 12:38). The mountain-meadow door (12:32–12:36) looks like a composite.

**CLAIM ONLY**
- That stitching six shots "saved me so many credits" (09:19). No numbers were shown.
- That the voice swap keeps timing (not heard).
- That the skill's prompt is better than his own (no A/B shown).

**Tools named, looked up (2026-12-03)**
- **Seedance 2.5 / Seedance 2.5 Edit / Seedance 2.5 Extend.** See above. Edit and Extend appear as separate model entries in Higgsfield's UI.
- **Claude (Anthropic) with Skills upload.** The UI shows Customize → Skills → "Upload skill", ".md file must contain skill name and description formatted in YAML" (05:04). Model selector "Sonnet 5 Medium". His file `SD25-prompt optimizer.md` sits behind his Skool sign-up; not opened.
- **"Chip" (as transcribed at 04:52, "you can also use chip for this").** Likely ChatGPT; unverified.
- **Wispr Flow.** A real AI dictation app (Wispr AI, launched 2024, Mac, Windows, iOS, Android).
- **kaye.creatives.** The Instagram creator shown at 10:52; she is in Part 1 of the parent job.

**Skill-ready lines for a studio whose films must read as filmed**
- For any shot where acting is the point, film a human performance on a phone first (static tripod, clear objects, slightly exaggerated). Generate with the video as the motion master (01:42, 07:52–08:50).
- One actor can play several characters with a locked tripod and an overlay of separate takes. Stand-in props (a plate for a wheel) are fine if the prompt bans them (02:08, 03:08).
- Scope every reference: "@Video 1 defines ONLY <motion list>. Do NOT use <identity, wardrobe, props, set, framing>" and "@ImageN only for <one item>". Exclude unwanted items from each image (03:08, 05:20).
- Put product details (printed text) in their own reference image on a plain background and name "its exact printed text" (04:44, 05:20). The result at 06:20 kept the text exact.
- Let an LLM watch the source as a contact sheet and write a timed shot list that mirrors the source cut by cut (05:48–05:56).
- Fix a bad shot by re-performing it, not by re-prompting. Regenerate only that shot (09:36–10:40).
- Edit prompts must end with "Everything else is untouched source". Then check the grade frame by frame, because the model may regrade the whole shot (12:12 vs 12:20).
- Draft at 480p; he finishes at 720p (10:21). Upscaling is not covered.
- Gender or body swaps carry the source actor's movement style. Cast the performer to match the target character (inference from 06:20–06:28).

---

## Reference-kit lines

- **Character sheet, 3-panel** (Zo8K 04:28–05:24).
  - Layout: one 16:9 image at 2K, three equal vertical panels: headless front body (crop at the neck, feet in frame, wardrobe and hands readable) | full back with head, same height and baseline | frontal face close-up.
  - Background: flat seamless grey #B8B8B8, even light, no gradient, no floor shadow. Text: "Photographed, not illustrated. No logos. No text. No grain overlay." Small accessories removed.
  - Tool: Seedream 5.0 Pro, from one portrait made in Soul Cinema. Attached as @Image 1 with a sentence naming exactly which attributes it governs, plus "Do not recast. Do not beautify. Do not use the image background."
  - Prevents: face and wardrobe drift; scale mismatch between views; small-detail mutation.
  - Seen failure: the scar moved between portrait and sheet (03:56 → 05:13). Check the sheet against the source.
- **Start-frame still from the sheet** (Zo8K 05:36). 21:9 at 2K. Three blocks: identity lock / blocking + gaze + "Phone not visible" / lens, aperture, grain, grade, key direction. Prevents: an uncinematic baseline that the video then inherits ("this is the part where you could save so much time and credits", 06:20).
- **Single-object reference stills** (FJfM 04:40–04:48). Hat, printed T-shirt, framed poster, each alone, centred, on a plain cream or white background. Attached as @Image2–4, each with "only for <item>". Prevents: the wrong items transferring; printed text garbling (the shirt text held exactly, 06:20).
- **Character-in-location still** (FJfM 04:32). One image governing both face and room, with explicit exclusions ("Do not copy the blazer or necklace"). Prevents: the source actor's office or clothes leaking through.
- **Motion-master video** (FJfM 01:42–03:16, 03:56, 05:20). A phone recording of a human performance, locked tripod, objects clear, acting exaggerated. Attached as @Video 1 with "defines ONLY <body movement, timing, physical performance>" and "Do NOT use <faces, wardrobe, props, set, framing>". Prevents: robotic or synchronised motion; generic AI acting.
- **Source contact sheet for the LLM** (FJfM 05:48). A 7×3 frame grid of the source video so the prompt writer can mirror shot order and framing.
- **Performance prompt library** (Zo8K 13:08; site fetched). Visible face and body behaviour only, appended after scene and trigger. Prevents: vague "sad"/"angry" acting and the stock "AI crying" face.

## Client sign-off lines

- None said in either video. Both are creator tutorials with no client.
- The only review gates mentioned are self-review: "go through your prompt before you hit generate" (Zo8K 18:24), and a 480p test before 720p or 1080p (FJfM 10:21).
