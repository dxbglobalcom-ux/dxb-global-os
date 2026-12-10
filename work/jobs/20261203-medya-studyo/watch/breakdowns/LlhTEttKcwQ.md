# LlhTEttKcwQ — Mark Tilbury, "I Tried The LAZIEST Way to Make Money With AI" (watched 2026-12-03)

Breakdown for the DxB Media Studio job. The CEO found the clips from about 13:00 on, and around 27:32 (the timestamp in his link), very realistic. He wants to know four things: how real they are, which model and method made them, how many tries they took, and how the sound was made.

Labels: **SEEN** means read on screen in a frame I extracted. **INFERRED** means my reading of what is shown. **SAID** means it comes from the maker's own words in the subtitles.

---

## 1. What was done (evidence)

| Item | How | Density |
|---|---|---|
| Video | `yt-dlp` format 401 (AV1, **3840×2160**, 25 fps) + 251-14 (the original English audio track; the video also carries 14 dubbed tracks) → `~/.cache/link-watch/LlhTEttKcwQ/LlhTEttKcwQ-2160.mkv` (661 MB, 33:19) | Whole file |
| Subtitles | YouTube's own subtitles: `en-US` (uploaded by the channel, human) and `en-orig` (auto), as json3, converted to timed text | **en-US read in full, 0:00–33:17** (949 lines). en-orig read over 13:00–19:10 and 26:41–30:10 to catch the clips' own speech, where en-US abbreviates |
| Whole video | Scene-cut detection (`select=gt(scene,0.25)`), 500 cut frames | 17 contact sheets (30 frames each), all read |
| 13:00 → end (33:18) | One frame per second at 1280 px | 61 sheets of 20 frames (1,219 frames), **all read** |
| Generated clips | Native 4K frames cropped to the clip insert. Then full-size crops of face, eyes and mouth, plus hands, objects and jewellery, stepped at 0.2–1.5 s inside each clip | 11 clips, ~25 crop sheets |
| Tool screens | Full 4K frames of: the Higgsfield Cinema Studio prompt box and settings (16:43–16:57, 17:26–17:29); the Higgsfield Audio TTS panel and its model list (14:41–15:18); Claude prompts and image results with model labels (09:42, 10:01, 10:17, 10:34, 10:56, 11:38); the MCP connector (09:08); skills folder (12:16); pricing (31:38) | Each read at full size |
| Description and links | yt-dlp metadata. Higgsfield pricing fetched today (`higgsfield.ai/pricing.md`). The cheat-sheet page fetched | Cheat sheet is **email-gated** (newsletter sign-up), so it was not opened, per the rules |

Working files, temporary: `/tmp/claude-1000/s/445568313710/scratchpad/LL/` (`sheets-cuts/`, `sheets-fps/`, `k/` crops, `subs.en-US.txt`).

**Limit:** frames cannot judge lip-sync, voice quality, timing or room sound. On sound I report what is on screen (models, prompts) and the maker's words. I did not listen to the audio track.

---

## 2. Who, when, what

- **Maker:** Mark Tilbury, channel @marktilbury (9.52 M subscribers). Category "Education", personal-finance and side-hustle channel. Published **2026-09-21**. 11.3 M views and 195 k likes at the time of reading.
- **What the video is:** a 7-day challenge to build three AI "influencers" with Claude and Higgsfield, post on Instagram, and sell a digital product. It is a money-content video, not a production-technique video. The clips are a by-product of the challenge.
- **Sponsor / affiliate, plainly:** the description opens with **"Get an EXTRA 20% OFF Higgsfield with code TILBURY … *This is an affilliate link."**
  - 7:36–8:18: he shows the code redeemed on screen.
  - 0:43, 14:16, 15:38: Higgsfield's home page is on screen with "SEEDANCE 2.5 · 1080P · EARLY ACCESS ONLY ON HIGGSFIELD" and "EXCLUSIVE SEEDANCE 2.5 AT 1080P WITH PERSONAL 55% OFF".
  - 27:24: he says Stan Store "isn't sponsored"; he says nothing of the kind about Higgsfield.
  - **Higgsfield is the paying partner here. That is not evidence that it is the best road.**
- **31:59 (SEEN):** "* All sales have been refunded after the experiment". The $276 revenue was refunded.

**Topic map** (his chapters plus what is on screen):

| Time | Topic | On screen |
|---|---|---|
| 0:00–1:13 | Intro, rules ($99 budget, no own face or voice, first influencer in a day) | Other creators' revenue claims, chalkboard |
| 1:14–4:22 | Spy on competitors | Lil Miquela, "Mother Satori", AI veteran, AI granny (others' accounts) |
| 4:23–6:35 | Character ideas in Claude (free plan, "Sonnet 5 Medium") | Amos 101, Vivienne 82, Sienna 22 |
| 6:36–11:56 | Higgsfield sign-up, Ultra plan, MCP connector into Claude, character sheets and locations generated from Claude | Prompts and results with model labels |
| 11:57–14:07 | "Content engine" Claude skill → content ideas and scripts | Scripts with Setting / PROPS / Script |
| 14:08–15:21 | Voices: Higgsfield Audio → Text-to-Speech, model **Seed Audio 1.0** | Voice-details prompts written by Claude |
| 15:22–19:06 | Videos: Higgsfield **Cinema Studio**, model **Seedance 2.5**, 9:16, 1080p; the "sneak peek" of finished clips (17:41–18:48) | Prompt box, settings, project grids, **the clips** |
| 19:07–21:25 | Captions in Instagram Edits, Instagram accounts set up | Profile pictures (generated stills) |
| 21:28–22:33 | Unplanned check-in: commenters argue with Sienna and don't notice she is AI | Vivienne b-roll (21:30) |
| 22:37–23:28 | Winner: Amos (3,699 followers) > Sienna (2,643) > Vivienne (359) | Profile screens |
| 23:29–29:04 | Monetise: digital workbook built by a Claude skill, sold on Stan Store at $12 | **27:32 = the Stan Store dashboard, no video** |
| 29:05–33:18 | Results: 23 sales = $276; Vivienne's jet clip went viral (253 K views); costs $118.52; profit $157.48 (refunded) | Reels with view counts, montage of all posted clips (32:17–32:30) |

**On the CEO's timestamp:** at 27:32 the screen shows the Stan Store dashboard ("Hey Amos Oldways — welcome back!"). Around it are generated **stills**, not videos:
- the "THE OLD WAYS" book cover with Amos (26:52–27:27);
- Amos profile pictures in the file picker (27:53–27:59).

The realistic **videos** are at 17:00–18:48, with three more at 21:30, 25:20 and 29:20.

---

## 3. Every generated clip shown from 13:00 on

All of his clips are 9:16. Durations are the time each is on screen (scene-cut times); the generated file may be longer.

Common facts:

| What | Status | Where |
|---|---|---|
| Model: **Seedance 2.5** on **Higgsfield Cinema Studio** | SEEN | 15:55–16:12, 16:43, 17:26–17:29 |
| Settings: "References", 9:16, 1080p, 9 s (19 s for one Vivienne clip), batch "1/4", "High", audio "On", "Unlimited" | SEEN | Same frames |
| Credit cost per press: "~~135~~ 117" for 9 s; "~~285~~ 247" for 19 s | SEEN | Same frames |
| References: a white-background **character sheet** (@image1) and, for some, a **location still** (@Image 2) | SEEN | 17:28, 17:29 |
| An **audio reference** chip (waveform icon) next to Vivienne's images | SEEN | 17:28 |
| That audio reference is the Seed Audio voice he made at 14:20–15:18 | INFERRED | — |

### C1 — Sienna, "the flop" b-roll (17:00.4–17:09.8, shown twice as a loop inside the Higgsfield result card)

- **People and speech:** one woman, silent, by design (a text-over clip).
- **Action:** walks into a bedroom holding her phone, stares at the ceiling, falls back onto the bed, lies with phone on chest.
- **Model:** Seedance 2.5 (SEEN, 16:43). **References:** @image1 = Sienna's three-panel white-studio sheet (Soul Cinema, SEEN 11:38).
- **Prompt (SEEN, read in parts as he scrolled, 16:43–16:57; the top lines were never on screen):**
  > "window daylight as key from screen-right, warm bounce from the cream bedding onto her face, airy natural fill, realistic contact shadows as she lands on the duvet. - She must look PHYSICALLY PRESENT and photographed inside the room — same light as the window — NOT composited from a white sheet. Skin tones, white-balance and contrast graded to the daylight. Identity, face, hair and outfit from @image1 preserved 100%.
  > Style: 8K photorealistic — authentic UGC smartphone aesthetic, shot like a real phone SHE propped at the foot of her bed, NOT cinematic, NOT polished commercial. A "processing something" bedroom clip in the genuine social-media creator register. NO IP, no real brands, no logos, no real place names.
  > Cinematography (CRITICAL — phone PROPPED by her at the foot of the bed; NO CUTS; one static candid frame): the entire 10 seconds is ONE continuous no-cut take from the propped phone — a locked frame at mattress height with a slight casual tilt, framing the bed and the wall behind it. She never touches the recording camera; it is never visible. 9:16 vertical framing.
  > Lighting: Soft window daylight key, warm bedding bounce, airy fill, gentle natural shadows re-derived for every beat. NONE of the character-sheet's white-studio light.
  > Color: Bright soft afternoon grade — creamy whites, the lilac lounge set reading gentle against warm bedding; realistic smartphone color science graded to the room.
  > Camera: Simulated modern smartphone front camera (~24mm feel), propped static at the foot of the bed — dead-still frame with subtle sensor breathing, one soft autofocus breath as she lands. 30fps, real-time, natural AF/AE.
  > Skin: Pore-level realism — natural skin per @image1, relit to the daylight. No airbrushing, no beauty-filter smoothing.
  > Acting / Performance (CRITICAL — NO dialogue): she never speaks — lips never move in speech; this is a text-over clip. The register: overwhelmed-but-amused processing — a stare at the ceiling, a slow blink, a helpless little smile creeping in, one hand over her face. Contained, relatable, no big performance.
  > Physics: Real flop physics — she falls backwards with believable weight, the duvet puffing up around her and settling, hair strands bouncing once, the mattress absorbing the landing, phone frame unmoved.
  > Composition: 9:16. The bed fills the lower two thirds of frame; the wall above the headboard stays clean and calm — TEXT-SAFE upper third for the overlay added in post.
  > Editing: NONE — one continuous 10-second no-cut take from the propped phone. Clean end at 10s, loop-friendly (ends settled on the bed).
  > Technical: 9:16. Authentic smartphone-video character — natural sharpness, realistic AE/AF, honest daylight exposure, no cinematic grade, no film grain.
  > ON-SCREEN TEXT: NONE — no subtitles, no captions, no logos, clean frame. (Text will be added in post by the team.)
  > Audio (ambient only — NO dialogue, no music): - SOUND DESIGN: quiet room tone, the soft whump of the duvet on landing, a muffled sigh through her hand, faint birdsong through the window. - Fully original — NO IP, no copyrighted music.
  > The girl (per @image1, relit): early-20s blonde in a lilac lounge set, walking in, giving up on the day, and letting the bed catch her.
  > Location (described, generic): bright afternoon bedroom — neatly made bed with cream bedding, soft window light, a plant on the nightstand in soft focus; no brands, no signage.
  > Mood & tempo: overwhelmed-but-amused surrender; 10 seconds, 9:16, one continuous no-cut propped-phone take, no subtitles. Authentic social-media UGC — subject fully relit into the daylight room.
  > THE SHOT (single continuous no-cut take, 10s, 9:16, propped phone, relit, no text): 0.0–3.0s — she walks into frame holding her phone loosely, stops at the edge of the bed, and stares at the ceiling for a beat like she is processing something. 3.0–6.0s — THE FLOP: she lets herself fall backwards onto the bed in one dramatic surrender, hair strands bouncing, duvet puffing up around her and settling. 6.0–10.0s — lying still, phone pressed to her chest, she blinks slowly at the ceiling — then a helpless little smile creeps in and she covers her face with one hand as the take ends. Loop-friendly. End."
  - The order of the parts above follows his scrolling, not necessarily the file order.
  - **The prompt says 10 s; the duration control reads "9s" (SEEN 16:43).**
- **My eye:**
  - Seen only inside the UI card, about 1,150×2,020 px of the 4K frame.
  - Light: soft, real daylight; the lilac ribbed fabric reads true.
  - Face: matches the sheet, with eyes rolled up (17:01–17:07).
  - The flop happens between 17:03.6 (standing) and 17:04.4 (lying), so I cannot judge the fall's weight at 1 fps.
  - Lying: the duvet indents plausibly and the phone stays in hand.
  - **Break:** her hair is loose and down. The sheet's hair is up in a claw clip, and the prompt says "hair … preserved 100%".
- **Verdict:** phone size, yes, filmed footage. Full screen, yes, as far as the card shows. The hairstyle drift is invisible to a viewer who never saw the sheet.

### C2 — Amos on the porch, "There's a quote I live by…" (17:41.4–17:48.6, ~7 s)

- **People and speech:** one man, speaks to camera with a mug in hand. SAID line: "There's a quote I live by. Early to bed and early to rise makes a man healthy, wealthy and wise."
- **Model:** Seedance 2.5 (INFERRED: the same project type; the prompt for this exact clip was not shown).
- **References:** Amos sheet (Soul Cinema 10:17 → aged with **GPT Image 2** at 10:34) plus a porch location still (generated via the Higgsfield MCP, "Soul Cinema · General · 16:9", 10:53–10:57). The location reference is INFERRED from the 17:29 prompt pattern "Location (per @Image 2, reference only)".
- **My eye** (4K crops 17:42–17:48.4):
  - *Skin and age:* deep forehead furrows that change with the brow (17:42 vs 17:43.6, flat vs raised), crow's feet, sun-reddened scalp with a soft sheen, age spots, a ruddy nose. Very convincing for an outdoor phone selfie at dawn.
  - *Eyes:* blue-grey, wet highlights, natural squint and widening. A blink falls between samples, so I cannot judge blinking.
  - *Mouth and teeth:* hidden by the moustache and beard. Only a dark gap and lower teeth at 17:46.4. The beard hides most lip-sync errors, which is a gift for this character.
  - *Hair:* the beard is wispy, with individual stray hairs against the light and no clumping.
  - *Hands:* the mug hand is excellent (veins, hairy forearm, grip). The gesturing right hand (17:44.5–17:47.5) is plausible in shape (correct fingers, a pointing pose), but **its skin is smoother and younger than the forearm and face.**
  - *Cloth:* the mustard linen shows weave and creases; the wooden-bead necklace is consistent.
  - *Light:* low misty sunrise behind, warm key on the face. Consistent.
  - *Camera:* handheld selfie with slight drift.
  - *Background:* a field and fog, no people.
  - *Steam:* he says "even the coffee steam" (17:49, SAID). I see no visible steam in my 1-fps crops; it may be too faint for the samples.
- **Verdict:** phone size, yes, filmed footage. Full screen: yes for most viewers. The weak point is the slightly young, smooth gesturing hand.

### C3 — Amos in his kitchen, "Number one longevity food… beans" (17:51.2–17:59.4, ~8 s, one take)

- **People and speech:** one man, speaks to camera. SAID line: "Number one longevity food in the world? Beans. It's the cornerstone of every long-lived culture out there."
- **Action:** an arm's-length selfie (17:51–17:54), then the camera **whips away** from his face across the kitchen to an enamel stove with a pot of bean stew (17:55–17:59). His free hand enters from the top at 17:57.4.
- **Model and references:** as C2 (INFERRED); kitchen location still SEEN at 10:53–10:56.
- **My eye:**
  - Face: same identity as C2 (scalp creases, beard, eye colour); the identity lock across clips is strong.
  - Kitchen: whitewashed walls, shelves with crocks, a hanging herb bundle, a net curtain. Reads like a real cottage.
  - Motion: the whip-pan has real motion blur and a believable arc.
  - **Break (stepped at 0.2 s): the pot changes material mid-move.** At 17:56.0–17:56.8 it is a **copper** pot with a wooden spoon. By 17:57.0 it is a **steel/aluminium** pot of the same size, with no cut (the scene detector found none between 17:51.24 and 17:59.40).
  - The stew itself (beans, carrot, parsley, glossy broth) is very real.
- **Verdict:** phone size, yes; nobody notices the pot at scrolling speed. Full screen, watched twice: **the copper-to-steel swap is a clear generation tell.**

### C4 — Sienna, green cardigan, "I can't turn water into wine, but I can turn you into mine" (18:03.7–18:09.0, ~5 s)

- **People and speech:** one woman, speaks to camera, flirty.
- **Model:** Seedance 2.5 (INFERRED from the Sienna project, 17:26–17:27).
- **My eye** (face crops 18:04.9–18:07.6):
  - *Skin:* freckles across the nose, visible pores, forehead creases when she raises her brows, fine peach-fuzz in warm side light. Excellent.
  - *Eyes:* green-hazel, lashes separate. **Her left eye reads clearly greener than her right in 18:06.7 and 18:07.6.** This may be the low sun from frame-left, but it shows in both samples.
  - *Mouth and teeth:* lip shapes for "oo" and "ee" are plausible. The teeth at 18:07.6 are white, even and uniform, the "same set of teeth" look T10 also names, but not wrong.
  - *Hands:* the right hand rests on her chest with a thin gold ring and five correct fingers, then points (18:07.6). Plausible.
  - *Hair:* pin-curled blonde, a tortoiseshell clip, flyaways in the backlight.
  - *Cloth:* a ribbed pink camisole with lace and a bow; the knit cardigan has visible texture.
  - *Light:* golden low sun through a window, a monstera behind, a sofa. Very natural.
- **Verdict:** phone size, yes. Full screen: yes. Only an eye-colour check would catch it.

### C5 — Sienna, grey sweatshirt on the sofa, "She's your friend, but whenever she gets a boyfriend… Babe, she was using you." (18:14.0–18:24.4, ~10 s)

- **People and speech:** one woman, speaks to camera. Advice register: open-palm gestures, then a finger-counting gesture; at 18:21–18:24 she leans in toward the lens for the punchline.
- **My eye:**
  - Skin: freckles and pores at the push-in (18:23.2).
  - Eyes: steady eye contact with natural lid tension.
  - Hair: the claw clip from the sheet is back, matching the reference.
  - Hands: stepped at 18:19.6–18:24.2. Five fingers, nails consistent, rings stay on the same fingers, and the counting pose is believable.
  - Sweatshirt: heavy cotton that bunches correctly at the cuffs.
  - Room: blue dusk through a sash window against warm interior lamps; the two colour temperatures are mixed correctly. A mug and notebook sit on the table.
  - Lens: wide, from a low propped phone; the lean-in distortion is right.
- **Verdict:** **the most convincing Sienna clip.** Phone size and full screen: yes. I found no break in the frames.

### C6 — Vivienne at the private jet, "Excuse me, ma'am, how did you get rich?" (18:26.4–18:43.7, ~17 s) — **the clip that went viral (253 K views, 29:25)**

- **People and speech:** one woman on screen. **Two voices:** an off-screen interviewer asks the question, and she answers: "Buy the ugliest property on the nicest street, fix it up properly, rent it or sell it. Take that money, do it again and again for 40 years. Don't touch it. Let it buy the next one." (SAID, 18:26–18:42).
- **Script source (SEEN 13:55, Claude content-engine output):** "Setting: stepping off a private jet, oversized sunglasses, caught by a mic and an interviewer as she walks … Script: Interviewer: Excuse me, ma'am. How did you get rich? Vivienne: (pulls sunglasses down slightly) Buy the ugliest property…" The small text was read off the 1-fps sheet; treat the wording as near-verbatim.
- **Model:** Seedance 2.5. How this jet clip was made is **not shown on screen**. (Corrected by the lead 2026-12-03, from the 4K frame at 17:28: the 19 s, 1080p, 247-credit Vivienne generation with character image + location image + audio chip is the **drawing-room** reel — its @Image 2 reads "THE SCENE (elegant old-money drawing room… coffee table… porcelain tea service…)", sunglasses "WORN INDOORS" — not this clip. That prompt opens with a "TOP PRIORITY (read first): 1) She speaks ONLY English. 2) The phone is casually propped against a vase on the coffee table, NOT a tripod… 3) Direct to camera THROUGH her sunglasses… 4) The pause before the twist is the whole joke — let it sit a beat and a half. 5) Real aged skin texture; waxiness and smoothing strictly forbidden." block, then "=== REFERENCE KEY (attach in this order) ===".)
- **Structure (stepped at 0.4 s):**
  - 18:27.0–18:28.2: wide, walking down the jet stairs.
  - ~18:28.4: a hard change to a medium shot at the foot of the stairs.
  - 18:31–18:43: closer medium, she lowers her sunglasses (18:32–18:37) and pushes them back up (18:38).
  - **So it is several shots, or one generation with internal cuts.** The scene detector at 0.25 did not mark the change, so it is a same-set cut.
- **My eye:**
  - *Skin:* crêpey neck, deep lip lines, eye bags and crow's feet at the sunglasses drop (18:33–18:37). Make-up sits in the creases.
  - *Eyes:* blue-grey, wet, focused on the lens.
  - *Mouth and teeth:* orange-red lipstick stays on the lips. Teeth are slightly ivory, not toothpaste-white, which suits her age.
  - *Hands:* aged, with veins, pink nails and a gold dome ring. The hand lowering the sunglasses holds the frame correctly; there is no fusion between fingers and glasses.
  - *Jewellery physics, a strong point:* her stacked gold bangle sits at the wrist with the hand low (18:30.2). It **slides down the raised forearm** when she lifts her arm (18:32.2, 18:38.4), then returns to the wrist (18:43.4). That is correct gravity, not a swap.
  - *Cloth:* the cream faux-fur coat has fibre detail; the paisley silk scarf keeps its pattern through the motion; olive trousers.
  - *Bag:* **a beige quilted bag with "D.I.O.R."-style charms**, a recognisable luxury design. This is a brand-likeness risk for a client job. His prompts say "no brands", and the model drifted toward one anyway.
  - *Background:* a jet, stairs and a grey apron, no people. Light is flat overcast, consistent across shots.
- **Verdict:** phone size, yes. Full screen: yes. The only tells are the shot changes, which read as editing, and the very "movie-star" styling. **253 K views is real-world evidence that viewers took it as a person.** Viewers commented on clothes and argued with the AI characters (21:49–22:23, SAID) despite the "AI-generated profile" label.

### C7 — Vivienne on the terrace with tea (18:45.2–18:48.2, ~3 s; also posted as "Take notes, darling", 11.7 K views, 29:20)

- **People and speech:** one woman, speaks; hands clasped over a wrought-iron table with a teapot. A stone urn and a hedge are behind her.
- **My eye:**
  - Same identity and the same bangle stack as C6.
  - Fluffy pale-blue mohair cardigan with real halo; layered gold chains and pearls; a gold ring on the clasped hand.
  - Plausible lip shapes.
- **Verdict:** yes at both sizes; too short to find a break.

### C8 — Vivienne at a red sports car, "Mark's crush?" (21:29.6–21:34.8, ~5 s, silent b-roll on screen)

- **People and speech:** one woman, no speech. She closes the door of a red supercar with a gloved hand, then walks toward camera in front of a grand stone entrance.
- **My eye:**
  - Gait: natural heel-toe walk; the long coat swings with weight; brown leather gloves; the bangle again.
  - The car: a generic Ferrari-like design (brand risk again). Its door glass at 21:29.8 is an odd frameless sheet.
  - The **Lady-Dior-style bag again.**
- **Verdict:** phone size, yes. Full screen: plausible; the car door glass is the only odd detail.

### C9 — Amos posted reels, three side by side (25:20.4–25:25.3)

Captions SEEN: "Give me 60 seconds… / You wake up… straight to the phone."; "Health starts to really show at around age 23-27. People that are unhealthy age HORRIBLY in those years."; "Pour boiling water over an apple."

- **My eye** (4K, each reel ~1,050 px wide):
  - Left: kitchen table, phone on the table, warmer and more cinematic light.
  - Middle: low-angle garden shot. A **beetroot is pulled out from under a leaf plant** that looked like chard or cabbage a moment before (25:20 → 25:24). Plausible-ish.
  - Right: the apple is covered with a cloth and the room fills with dense steam. The steam volume is exaggerated for one kettle pour.
  - Amos' identity is stable across all three. These reels are more "graded" (shallow depth, golden light) than the porch selfie.
- **Verdict:** phone size, yes. The steam and the beet are physics-light.

### C10 — Vivienne posted reels with view counts (29:20–29:30; inserts ~600 px wide)

"Take notes, darling" 11.7 K (terrace); a drawing-room reel 23.9 K; "Excuse me, ma'am" 253 K (= C6).

- The drawing-room still/clip (green satin blouse, gilt armchair) is SEEN full size at 17:28.6 in the Higgsfield grid. Its hand has a fat ring and ribbed cuff; plausible.
- Too small to judge further.

### C11 — Montage of all posted reels (32:17–32:30)

A grid of about 40 tiles: Amos, Vivienne, Sienna. Too small to judge per clip.

It confirms the volume: **10 posts per account** (SAID 21:17; SEEN on the profiles at 22:47 and 23:07).

### Others' clips shown after 13:00 (not his, not judged in depth)

- 13:31–13:33: a podcast-style blonde ("Olivia", another account).
- 16:20–16:27: TikTok examples from other accounts (a girl in a car, a girl walking, a gym clip).

He shows them as format examples ("I've seen these types of videos do really well", 16:20, SAID).

### Generated stills (references; not videos)

- **Amos sheet:** "Soul Cinema · General · 16:9" (Higgsfield's own image model, SEEN 10:17). Aged version: **"GPT Image 2 · 16:9"** with the first sheet as reference (SEEN 10:34).
- **Locations:** "Higgsfield AI generate_image … Soul Cinema · General · 16:9", generated from Claude via MCP (SEEN 10:53–11:33).
- **Sienna sheet:** three panels, Soul Cinema (SEEN 11:38). **Claude's own text under it says "olive skin, auburn hair, hazel eyes, late 20s"; the image is a pale blonde.** Claude's description and the generated image disagree, and nobody fixed it.
- **Profile pictures:** Amos with a lamb, Amos in a hat (20:18–20:27, 27:53–27:59); Vivienne with cigarette holder (21:06). Made "in the Claude chat" (SAID 20:05); the model is not stated.

---

## 4. The method as a whole (his steps, in order)

1. **Spy and pick a niche:** health, wealth, relationships (1:14–4:22).
2. **Character ideas in Claude:** "create a character profile … name, backstory, distinct look, USP" (4:39–6:26, Sonnet 5 Medium, free plan).
3. **Connect Higgsfield to Claude:** Customize → Connectors → Add custom connector → `https://mcp.higgsfield.ai/mcp` (SEEN 09:08). From here Claude calls Higgsfield's `generate_image` itself.
4. **Character sheet before anything moves:**
   - His request (SEEN 09:42): "two panels - full body on the left, a close chest-up portrait on the right … White studio background, photorealism, real unretouched skin, a calm serious gaze, no smile, the same identical face in both panels".
   - Claude expands it (SEEN 10:01): "Two-panel character reference sheet, 16:9, clean pure white seamless studio background … photorealistic matte unretouched skin with visible pores … no celebrity likeness. Same identical man with same exact face in both panels…"
   - Generated with Soul Cinema. Corrected once ("make him a few years older", 10:28) with GPT Image 2.
5. **Location stills:** porch, farmhouse kitchen, vegetable garden, yard; jet, sports car, drawing room, terrace. Each a "Realistic smartphone photo, 16:9 framing … empty scene with no people" (SEEN 10:56, 11:27–11:33).
6. **Scripts:** a Claude skill **content-engine** gives ideas with Hook / Format & hold / Setting / Why it works (SEEN 13:01–13:34). Then "Generate scripts for 1, 2 and 7" gives per-clip Setting, **PROPS NEEDED** and Script (SEEN 13:40–14:00).
7. **Voice per character, fixed before video:** see Sound below.
8. **Video prompt by a Claude skill:** the skills folder (SEEN 12:16) holds `base-character-prompt`, `content-engine`, `digital-product`, `scene-still-prompt`, `silent-scene-prompt`, `talking-scene-prompt`, `voice-prompt`. He says the skill "takes a really simple idea and generates a prompt for getting the best video outputs" (16:28, SAID).
9. **Generate in Cinema Studio:** one project per character, Seedance 2.5, References, 9:16, 1080p, 9–19 s, batch 1, "High", audio On (SEEN 15:41–16:12, 17:26–17:29).
10. **Captions in post:** CapCut / Instagram Edits (19:12, SAID). He posts 10 per account.

**His prompt structure** (SEEN, the talking-scene and silent-scene skill output):

1. `=== REFERENCE IMAGE KEY (attach in this order) ===`. Each reference is described and given a role. "CHARACTER reference (identity, face, hair, outfit ONLY — NOT lighting)" (17:26). "@Image 2, reference only" for the location (17:29).
2. **CRITICAL — RELIGHT:** "DISCARD the character reference's lighting entirely … RELIGHT the girl from scratch so she is natively lit by…". "She must look PHYSICALLY PRESENT … NOT composited from a white sheet" (16:55, 17:26, 17:28).
3. Style: authentic UGC smartphone, "NOT cinematic, NOT polished commercial", "NO IP, no real brands, no logos".
4. IMAGE QUALITY "clean but ALIVE": "a slight tilt, imperfect headroom, one autofocus breath, subtle sensor breathing … real skin texture, no smoothing, no beauty filter, no grade" (17:28).
5. Cinematography (CRITICAL): propped phone or handheld selfie, NO CUTS, the camera never visible.
6. Lighting / Color / Camera ("~24mm feel … 30fps, real-time, natural AF/AE").
7. Skin: "Pore-level realism … No airbrushing".
8. Acting / Performance (CRITICAL): register in visible behaviour.
9. Physics.
10. Composition, with a text-safe area.
11. Editing: NONE.
12. Technical.
13. ON-SCREEN TEXT: NONE.
14. Audio: dialogue or ambient spelled out, "Fully original — NO IP".
15. Character line, Location line, Mood & tempo.
16. **THE SHOT** as timed beats ("0.0–3.0s — …; 3.0–6.0s — …"), ending "End."

**How the character and product stay the same:**
- The white-studio sheet is always attached as @image1, with the instruction to keep identity, face, hair and outfit but take nothing of its lighting.
- A location still is attached as @image2 for light and set.
- A voice clip is attached as the audio reference.
- There is no "product" in his clips except props (mug, pot, sunglasses, bag, car). The props came from "PROPS NEEDED" in the script and from the prompt, **not** from a product reference image. The pot in C3 shows what that costs.

**How the SOUND is made:**
- **Voice design, SEEN 14:20–15:18.** Higgsfield → Audio → Text to Speech:
  - **Upload media**: the character sheet image ("Up to 3 Voices/Audios or Image").
  - Script: "Hi, my name is Vivienne. Use this sound so the character speaks like this."
  - Model **Seed Audio 1.0** ("Multi-speaker scenes with speech and …"). Other models in the list: ElevenLabs v3, Qwen Audio 3.0 TTS, MiniMax Speech 2.8 HD, Seed Speech.
  - Batch 1/4. **Voice details** written by Claude. Generate costs 0.5 credits (Vivienne) or 3.1 credits (Sienna).
- **Vivienne's voice details (SEEN 14:50):** "[voice: elderly woman, early 80s, refined aristocratic British accent (classic RP, genuinely posh, finishing-school diction), low velvety slightly smoky timbre with a natural light rasp of age — strong and controlled, never frail or shaky; slow deliberate pacing, entirely comfortable with pauses, every word placed with intention; dry amused delivery with a permanent hint of a knowing smirk in the voice; a signature drawled "darling" — warm, indulgent and faintly condescending at once; the wisdom of old money: she never rushes, never raises her voice, never explains twice.]"
- **Sienna's voice details, end (SEEN 15:17):** "…voice, one light natural giggle, brisk natural pacing with quick breaths and no long pauses, **recorded on a smartphone propped a few steps away across the room, voice distant and off-axis from the mic, obvious small-room echo and wall reflections, lo-fi phone-mic texture**". The room sound is written into the voice itself.
- **Amos's voice details (SEEN 15:15):** "unhurried pacing with real breath between phrases, never rushed. A warm, weathered timbre — rich in the chest, softened at the edges by age, with a faint natural tremor on longer vowels. Rural, homespun accent, plainspoken and unpolished — no urban inflection, no…"
- **Into the video:** the Vivienne Cinema Studio prompt at 17:28 has a **waveform chip** beside the two image references. Seedance 2.5 is then run with **audio On**. So the voice is a reference sample and **Seedance generates speech and lip movement together in one pass** (INFERRED from the chip and the On toggle; he does not say it).
  - No separate lip-sync tool appears anywhere.
  - No voice clone of a real person is used.
  - Ambient sound is written into the prompt ("SOUND DESIGN: quiet room tone, the soft whump of the duvet…", 16:44).
- **What he says about sound:** only "Well that sounds good. It actually sounds like one of my old school teachers." (15:06), and "you'll get a chance to hear all of their voices very soon" (15:23).
- **Lip-sync and voice quality: not judged by me (frames only).**

---

## 5. Takes

- **How many generations per kept clip: not stated.** He never says how many tries any clip took.
- **What is visible:**
  - Each Generate press is set to "1/4" (INFERRED: one output per press, up to 4 possible).
  - The project grids (17:26–17:29) show many *different* scenes per character (at least six Sienna clips on screen at once, an Amos column, a Vivienne column) and one job still "Processing".
  - I see no repeated attempts at the same scene, but the grids were only shown for about a second each, so retakes cannot be excluded.
  - He says: "I've made a lot of these videos now and I have to say **some of them** are pretty impressive. Let me give you a sneak peek at some of my favorites" (17:32–17:41). So the eight clips shown were **picked** from a larger set. He also says the first b-roll was "not bad, nothing crazy" (17:00).
- **Image retakes, SEEN:** the Amos sheet once ("make him a few years older", 10:28). The "Recreate" button sits under every image result.
- **Failures shown:** none. He shows no failed video.
- **Cost, SEEN:** 117 credits per 9 s 1080p Seedance 2.5 generation, 247 per 19 s (discounted from 135 / 285). Voice generation 0.5–3.1 credits. Plan: Ultra, 3,000 credits/month; he counts it at **$99** in the totals (31:23–31:53).
  - At 117 credits per 9 s clip, 3,000 credits ≈ **25 nine-second clips per month**.
  - 30 clips were posted (10 per account), so some posted reels were probably shorter, cheaper, or made in Higgsfield's "Unlimited" mode (the toggle is visible, SEEN 17:26). INFERRED; **not stated**.
- **Time:** "made our AI influencers within one day" (18:57, SAID), covering characters, voices and the first videos. Per-clip generation time is not stated.

---

## 6. Against the makers already studied

What I read: R1-MODELS §0, §2.3 and T10; R3-MOTION §0; h3-luma METHOD §A3.

- **R1 §0 says Seedance 2.5 wins most often on realistic people and subtle emotion.** This video is consistent with that.
  - Its best clips (C5 Sienna on the sofa, C6 Vivienne at the jet) have pore-level skin, freckles, aged hands and correct accessory physics (the sliding bangle) at 1080p.
  - At phone size I put them **equal to the best single-person UGC in R1** (T5 Wan / Seedance, T11 Wan presenter).
  - They are **more real than** Kling 4.0's "plastic" grandmother (T12) and Omni 1.1's "stiff" faces (T4).
  - Unlike R1's tests, this is a *practitioner's* result with real-world proof: 253 K views and commenters arguing with the AI characters.
- **R1 §2.3 row 1, phone UGC with one person:**
  - R1 had Wan 3.0 and Seedance 2.5 close.
  - This video adds a Seedance 2.5 result where the UGC look comes **from the prompt**: "propped phone, slight tilt, imperfect headroom, autofocus breath, sensor breathing, no grade". It does not come from a real phone still.
  - The skin is as good as T5 and T10. The lighting is more varied: golden hour, dusk window, overcast tarmac.
- **T10, Kristian Jennings (Gemini Omni via kie.ai, a real iPhone still as start frame):**
  - **Equal at phone size; different road.**
    - Jennings bakes realism in from a *real phone photograph*.
    - Tilbury starts from a *white-studio sheet* plus a *generated location still* and asks the model to **relight**.
  - On screen, Tilbury's relight works: none of the clips shows studio light or the cut-out look.
  - Jennings names "every avatar will have this exact set of teeth". Tilbury's Sienna (C4) shows the same uniform white teeth; Vivienne's are age-appropriate.
  - Tilbury shows a wider range than T10: two ages, golden hour, dusk, overcast, a whip-pan, a walk, a fall.
- **R3 §0, motion and dialogue:**
  - Tilbury does **not** attempt an on-screen two-person dialogue. His only "conversation" is an **off-screen interviewer voice** plus one person on screen (C6). That is a cheap and effective way round R3's open problems: listener speech leakage, turn-taking and pauses.
  - Hand–object contact in his clips: mug, sunglasses, car door, bag, spoon.
    - Simple contact holds (sunglasses lowered and raised, door closed).
    - **Object identity under camera motion fails** (C3: copper pot → steel pot). This matches R3's finding that touching or moving things is where takes break.
  - C6 is cut into several shots inside 17 s, which matches R3's point 1 that the convincing scenes are *coverage*, not one locked take.
- **h3-luma A3, MiniMax H3 "on steroids" local workflow:**
  - The "after" clips there look matte and soft: "the softness reads as heavy noise reduction", with no pores at 4K.
  - Tilbury's Seedance 2.5 clips at 1080p carry **more fine detail**: freckles, peach-fuzz, scalp creases, beard strands. Their light reads as ordinary phone light, not "dark indie film".
  - **More real than H3-after on skin and on everyday believability.**
  - Equal on one count: identity lock to a reference is good in both.
  - Behind on one count: H3 runs locally; Tilbury pays per clip on a closed platform.

**Overall:**
- At phone size, his best clips are **as real as anything in our evidence set**; C5 and C6 are the strongest single-person examples we have.
- They are **not more real than Seedance 2.5 itself**. This is plain Seedance 2.5 used with a very disciplined prompt and reference set.
- The weaknesses are the known ones: object continuity under camera motion, cuts within a "one take", drift toward luxury-brand designs, uniform teeth, and hands younger than faces.

---

## 7. What the studio can take — as a fixed line

**The line, step by step** (all of it seen working in the video):

1. **Character sheet first, on white:** two panels (full body + chest-up) or three (body, profile, front).
   - "real unretouched skin, visible pores, matte, no celebrity likeness, same identical face in all panels".
   - Fix age and look on the *still* (his "make him older" retake) before any video is made.
2. **Location stills next, empty of people:** "Realistic smartphone photo, 16:9 … empty scene with no people". One per set.
3. **Voice per character, fixed once:**
   - A designed voice (Seed Audio 1.0 or another TTS) from a written voice brief: age, accent, timbre, pacing, verbal signature.
   - **Write the recording room and mic distance into the voice brief** ("propped a few steps away … small-room echo … lo-fi phone-mic").
   - Keep the short sample as the character's audio reference.
4. **Script with PROPS NEEDED and Setting per clip** before the video prompt.
5. **Video prompt in his fixed sections:**
   - Reference key with roles.
   - **CRITICAL RELIGHT** (discard the sheet's light, natively lit by the location).
   - Style "NOT cinematic"; IMAGE QUALITY "clean but ALIVE" (tilt, imperfect headroom, AF breath, sensor breathing).
   - Camera with lens feel and fps; Skin; Acting as visible behaviour; Physics; Composition with a text-safe area; Editing NONE.
   - Audio spelled out (dialogue or ambience), "no IP".
   - **THE SHOT in timed beats.**
6. **Generate with references: character + location + voice, audio on, 9:16, 1080p.** One output at a time.
7. **Our own gate, which he does not show:**
   - Step every kept clip at 0.2 s for object continuity (C3's pot), brand-likeness (C6/C8's bag and car), hand age, teeth and eye colour.
   - For a client product, add a **product reference image**; he never does.
8. **Dialogue between two people:** use his off-screen-voice trick (one person on camera, the other a voice) wherever the brief allows. Otherwise use R3's coverage method.

**What would have to be subscribed to or installed** (nothing done; prices from the vendor page fetched 2026-12-03):

- **Higgsfield** (Seedance 2.5 at 1080p, Seed Audio 1.0, Soul Cinema, GPT Image 2, MCP connector `https://mcp.higgsfield.ai/mcp`). `higgsfield.ai/pricing.md`, "last updated 2026-12-03", US prices excluding VAT:

  | Plan | Price | Credits / month | Video models |
  |---|---|---|---|
  | Starter | $19/mo | 270 | Seedance 2.0 Fast and 2.0 Mini only |
  | Plus | $59/mo, or $30/mo billed $360 yearly | 1,200 | "All Seedance models" |
  | **Ultra 3,000** | **$99 first month, then $129/mo**, or $45/mo billed $540 yearly | 3,000 | All Seedance models |
  | Ultra 6,000 | $175 first month, then $250/mo, or $80/mo billed $960 yearly | 6,000 | All Seedance models |
  | Ultra 9,000 | $259 first month, then $375/mo, or $115/mo billed $1,380 yearly | 9,000 | All Seedance models |
  | Business Scale | $119.99/seat/mo, 5–15 seats | 2,500 per seat | Seedance 2.5 "unlimited" for 7 days (monthly) or 30 days (annual), only "up to 720p and 25s" |

  - The page gives **no per-generation Seedance 2.5 price** and does not mention Seed Audio.
  - From the screen (SEEN 16:43): a 9 s 1080p Seedance 2.5 clip costs 135 credits at list price (117 with his discount), about **15 credits/s**.
    - Ultra monthly: $129 / 3,000 credits ≈ **$0.65/s**.
    - Ultra annual: $540 / 36,000 credits ≈ **$0.23/s**.
    - Compare R1's Runway Dev at $0.68/s for Seedance 2.5.
  - **Higgsfield is the video's affiliate.** Our R1 roads (Runway Dev, BytePlus, WaveSpeed and others) should be priced against it before choosing.
- **Claude:** he used the free plan (Sonnet 5 Medium) with custom skills and the Higgsfield MCP connector. **We already have Claude**; nothing to buy.
- **His seven skills / "all seven Vivienne video prompts":** behind an email sign-up on `cheatsheet.marktilbury.com/ai-influencer` ("You'll also be signed up to my Wealth Weekly newsletter"). **Not signed up**, per the rules. The prompt structure is already readable from the screens (§1, §4).
- **Captions:** CapCut or Instagram Edits (free); not needed by us.

---

## 8. Not known

- How many generations each kept clip took, and how many were discarded.
- Whether any clip was edited (trimmed, joined, re-timed) before posting. C6's shot changes could be Seedance's own multi-shot output or his edit.
- The exact prompts of C2–C8 (only C1's prompt is shown in full, plus the openings of three other Sienna, Vivienne and Amos prompts).
- Whether the audio reference was really the Seed Audio sample, and whether Seedance's own audio was used unchanged. No separate lip-sync step is shown or mentioned.
- Lip-sync quality and voice naturalness (I did not judge sound).
- What "Unlimited", "High" and "1/4" do in Cinema Studio; none is explained on screen.
- Generation time per clip.
- The source of the profile-picture stills (model not shown).
- Whether "Seed Audio 1.0" is ByteDance's model. The name and its Higgsfield description are SEEN; the maker is not stated.

## 9. My own reading (mine, not the maker's)

- **The realism is the model's, not the maker's.** Tilbury is not a production expert; he says so. What he shows is that **Seedance 2.5, given a strict reference set and a long structured prompt that Claude writes from a skill, delivers filmed-looking single-person phone UGC most of the time.**
  - The prompt's real work: the relight instruction, the "NOT cinematic" phone-camera imperfections, and the timed beats.
- **The CEO's question "kaçıncı denemede" cannot be answered from this video.**
  - He picked "some of my favorites" from "a lot of these videos". He also generated about one clip per idea in a fast one-day run.
  - My guess, marked as a guess: not many retakes per clip, because his credit budget (about 25 nine-second clips a month on Ultra) does not allow many. Whether that holds is **not stated**.
- **For "everything right on the first shot"**, the lesson is what he fixed *before* generating:
  - character, location, voice and script with props;
  - every reference given a written role;
  - a fixed prompt skeleton.
- **What he did not fix, and we must:**
  - a product reference;
  - an object-continuity check;
  - a brand-likeness check (the Dior-style bag and the Ferrari-style car would be refused in a client job);
  - a teeth and hands check.
- **The sound method is the most useful single takeaway:**
  - Design each voice once, with the recording room written into it.
  - Attach it as the audio reference.
  - Let Seedance speak with it.
  - That is a fixed line we can test on one character at low cost before adopting it.
