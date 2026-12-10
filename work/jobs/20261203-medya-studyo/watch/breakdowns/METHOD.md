# Breakdowns watched with the picture — four commercial makers and four channel picks

Written 2026-12-03 by a hand of the lead, job folder `20261203-medya-studyo/watch/breakdowns/`.
All eight videos were downloaded at 1920×1080 (`video/<id>.mp4`, with `info.json`), their YouTube
`en-orig` auto-captions taken and turned into timed text (`transcripts/<id>.txt`), every transcript read
in full, every scene-cut contact sheet read (`frames/<id>-cuts/sheet*.jpg`), and the screen-recording
passages, where cut detection gives too few frames, sampled at 1 frame per second, de-duplicated and read
as index sheets and full-size frames (`sharp/<maker>/`). Part 2's four videos were watched by two forks of
this hand with the same tools; their sections are folded in below and their raw files are
`part2-kieft.md` and `part2-aibrief.md`.

What "watched" means here: the picture was looked at, frame by frame at every scene change, and every
prompt, sheet, settings panel and reference library quoted below was read on a full-size 1080p frame.
Where a prompt runs past the visible box, the visible part is quoted and the cut is marked "…".

---

# PART 1 — the four breakdowns the first wave only read as transcripts

## 1. Thomas Lundström — "Claude + Blender Is The Best Way To Make AI Commercials"

- URL https://www.youtube.com/watch?v=jc0Qh09Qrlo · channel Thomas Lundström (@thomaslundstrm; business
  mail grovemedia.fi, Helsinki) · uploaded 2026-11-20 · 16:49 · 249,046 views on 2026-12-03.
- Sponsor: Artlist (the whole asset and generation stage runs inside Artlist's web app). The description
  also carries affiliate links (Higgsfield, Magnific, Wispr Flow, Gling, Auphonic); none of them is used
  on screen.
- His prompts, skills and "free setup guide" sit behind a Skool community sign-up
  (`skool.com/thomas-skool-community-6132`) — **not opened** (sign-up gate). Everything below is what the
  screen itself shows.

### What was done (evidence statement)
- Transcript (`transcripts/jc0Qh09Qrlo.txt`) read in full.
- 215 scene-cut frames on 18 sheets read (`frames/jc0Qh09Qrlo-cuts/`).
- The screen passages 02:20–04:47, 07:05–09:10, 09:44–10:30, 12:22–12:32, 15:10 sampled at 1 fps
  (332 frames, 231 after de-duplication) and read as three index sheets (`sharp/lund/idx1-3.jpg`) plus 17
  full-size frames and crops (`sharp/lund/f*.png`, `c*.png`, `g*.png`).
- The finished 47 s spot (00:00–00:46) read at every cut plus four full-size frames for skin, product
  and dog (`sharp/lund/spot.jpg`).

### Topic map
| Time | Topic |
|---|---|
| 00:00–00:46 | The finished spot (47 s, headphones, "noise cancelling"); a corner inset "Everything you see was first made in Blender" |
| 00:47–02:14 | Claim: made with Claude (he says "Claude Fable 5.2"; the chat UI on screen reads **Opus 5.5 · High**) and "only three Seedance generations"; the "slot machine" problem; why this suits client work |
| 02:15–04:03 | Step 1 — concept: own 15–30 min brainstorm, dictated; Claude's three concept routes; his re-direction; the 31-shot list |
| 04:04–07:03 | Step 2 — Blender blockout built by Claude; Blockout v1 (bad) → revised; frame-number notes; 50 s animatic |
| 07:04–09:06 | Step 3 — assets in Artlist with Seedream 5.5: grey Blender stills → photoreal; "lived in" before/after; clean + destroyed room; character sheet; side-character sheets; named references |
| 09:07–09:30 | Client checkpoint |
| 09:30–13:13 | Step 4 — split into sections; the video prompt; Draft 480p → fixes → 1080p, per section |
| 13:14–15:08 | Sound: Ultimate Vocal Remover stems, Artlist music + SFX; A/B of the intro |
| 15:09–15:47 | Grain; motion graphics with Claude + HyperFrames after picture lock |
| 15:48–16:49 | Cost: four drafts + three 1080p ≈ $32; plan prices; outro |

### The method, stage by stage, as it appears on the screen

**Stage 1 — concept (02:15–04:03).**
1. His own dictated idea, typed into the Claude app by voice (02:45, chat composer, model selector
   **"Opus 5.5 · High · Auto"**): "I want to create a commercial concept for a pair of over-air
   headphones. The concept should be a young, beautiful woman having the shittiest day possible, coming
   home super exhausted, laying down on the floor of her apartment with her feet up on the sofa like this
   totally fed up then putting on the headphones she will be transported like the background will
   digitally pixelate apart and shift to something else. She opens her eyes and everything is much
   better and this kind of bliss. Then we need a few beats where everything is amazing. And oh yeah, when
   she comes home, her dog, her small dog is also home greeting her super happy at the door. Then we need
   to somehow have an ending punchline of her being transported back and thinking like the dog has shit
   inside…"
2. Claude answers with numbered routes, each in the same five-field form (03:06, full frame read):
   **"1. Remix — Twist: her paradise is built from the noise she just shut out.** Bad day: a tight
   montage of noise. A drill next door, bass through the ceiling, sirens, and her dog yapping nonstop at
   the door. Headphones on: each noise morphs into something lovely, using match cuts… Bliss beats: soft
   white flakes drift down like blossoms while she floats in a lagoon, and she smiles. Back to reality:
   she takes the headphones off. The 'blossoms' were cushion stuffing. The dog has gutted the sofa and
   sits in the wreckage, proudly wagging. Tagline: 'Your world, minus the noise.' **Why it works:** every
   bliss shot visually echoes something real, so the ending lands as a reveal, not a random gag."
   Then "2. Set change — Twist: the headphones don't change her world. A stage crew packs it away…" and
   "3. Stolen — Twist: the dog wants out of the noise too."
3. He steers (03:18): "Let's have it be that instead of being the shittiest day, she's working at home
   at a workstation until she puts on the headphones to escape it all and then it becomes quiet and the
   environment shifts. And then we can use the concept you suggested with the blossoms that's actually
   cushion stuffing. So build out this concept that I just suggested."
   Claude: "**Remix: a 30 second spot.** She works from home in a noisy flat. With the headphones on,
   every noise turns into something beautiful. Noise: the drill, the dog and the bass stack up. Her clicks
   get harder. Silence: she turns on noise cancelling and the sound drops to nothing. Meadow: her desk
   stands in a meadow above the sea and white blossoms fall. Return: she slides one ear cup off. The
   blossoms were cushion stuffing. End line: 'Hear nothing. Miss everything.'"
4. An animated recap (03:33–03:43) shows the branching he went through: "Super exhausted, then
   transported" → "Working at home, a lot of distractions" → "Ten options for the fourth beat" →
   "Leaf blower outside and kids drum practice" → "Each noise comes from a different direction" →
   "The meadow is full of these white flowers".
5. **The 31-shot list** (03:52, read on a full frame) — four acts with durations:
   Noise montage (about 14 s): 1 Her face as she types fast · 2 Her hand moving the mouse · 3 The dog
   barks at the wall · 4 Laptop screen: "Due in 5 min" · 5 Her eyes snap to the left wall · 6 Her eyes go
   up to the ceiling · 7 Blower man stands outside · 8 "Boss" calling. She declines. · 9 Sweat runs. She
   types harder. · 10 Drill bursts through the wall · 11 The dog grabs a cushion · 12 "Boss" calls again ·
   13 Rapid fire at 6 frames per cut · 14 Grabbing the headphones · 15 She puts them on. She exhales.
   Escape (about 17 s): 16 The camera slowly pulls back · 17 Her desk alone in a meadow · 18 She stands up
   from the chair · 19 She walks into the meadow. · 20 Hand trails through the grass · 21 Fluff floats past
   her face · 22 She breaks into a run · 23 Tracking shot of her running · 24 She falls onto her back ·
   25 Top-down: she lies on her back.
   Back to reality (about 9 s): 26 A shadow sweeps across her · 27 She pulls the headphones off ·
   28 Window plastered with leaves · 29 Stuffing floats. She realizes. · 30 Every cushion ripped open.
   Hero frame (about 3 s): 31 Headphones sit on the desk.
   The screen then dims shots that were later cut (2, 4, 5, 10, 11, 12, 13, 19, 20, 22, 23, 26, 28 are
   greyed at 04:00) — the blockout stage is where the list was thinned.

**Stage 2 — the Blender blockout (04:04–07:03).**
- The request (04:39, full frame): "use the /thomas-blender-blockout to create this commercial blockout
  in blender: Use with caution: headphones spot (about 45 s) Concept: A woman working from home is buried
  in noise. She puts on her headphones, the noise cancelling switches on, and she escapes to a white
  meadow of cotton grass." The skill then asks questions before building: "1. What camera feel? Light
  handheld, heavy handheld, smooth gimbal or locked tripod. 2. Which focal length? 24 mm, 35 mm or 85 mm
  throughout." (04:46).
- **Blockout v1** (04:26–04:36, labelled on screen): a grey room of boxes; the woman is a red-and-black
  striped capsule with two white dots for eyes; headphones a green bracket; dog yellow boxes; phone a
  magenta box. His verdict: "kind of terrible… the concept was a bit too messy and I didn't specify what
  kind of style or camera movement I want."
- **Revised blockout** (04:56–05:17, labelled "Blender blockout"): the same cast of primitives, now with
  an establishing high-wide of the room, the camera dropping to the desk, a top-down on the floor, the
  meadow as a field of white diamond shapes, the capsule flying over it (06:29, Blender UI with timeline
  markers named per camera). Total **50 s** (06:04, "50s" badge).
- Revision dialogue inside Claude, seen beside the Blender viewport (04:12–04:20 frames f0254/f0258):
  "Her headphones and arms are clipping, fix it." · "Her position exactly like in the meadow" → Claude:
  "Overhead camera now matches your meadow still exactly." · "Change the placement and from where the
  camera is coming" → Claude: "The hero is now rebuilt on your Seedance frame." (so a generated frame was
  fed back to Claude to re-pose the blockout — the loop runs both ways).
- Working rule spoken at 06:20: Claude does not render each revision; it opens the scene in Blender and
  he presses space to play it; notes are given by timeline frame ("between frames 685 and 697").

**Stage 3 — assets (07:04–09:06), all in Artlist, image model Seedream 5.5.**
- Project tabs seen at 08:47: project **"CLIENT COMMERCIAL"**, with folders **"CHARACTERS & PROPS"**,
  **"LOCATIONS"**, **"VIDEO"**. Artlist sidebar: Home, Stock Catalog, Library, References; Generate:
  Image, Video, Voiceover, AI Music, 3D; Tools: Agent (NEW), Flows, Studio, Image Editor, Plugins, MCP.
- Location plates are made from the blockout itself. His request to Claude (07:40): "Okay, now we need
  to create the location reference and all the other assets needed for creating the commercial Let's use
  the image prompt helper skill for the prompts. So give me an empty location grayscale image from the
  beginning framing of the room. No people, no dog, just the room with all the furniture and props in
  their place." Claude returns grey renders of the empty room, the meadow and the house exterior.
- The Seedream prompt (07:57, full frame; image reference tagged **@img1 Image Reference** = the grey
  render; settings bar **Image · Seedream 5.5 · 16:9 / 3K / Auto · Style kit · Unlimited · Generate**):
  "Turn this grey blockout into a photorealistic frame from a high-end television commercial. Keep the
  big pieces exactly where the blockout has them and at the same size: the same high wide camera position
  and wide-angle lens, the room's walls, the large window on the left with its white frame and cross
  bars, the desk in the middle with the desk chair behind it, the sofa against the far wall, the
  drum-shaped pendant lamp, and the open laptop, mouse, phone and two mugs on the desk. The small black box
  right next to the laptop in the blockout is the computer mouse: render it in that exact spot as a real
  modern wireless computer mouse, a low, rounded, ergonomic matte black shell with two buttons and a
  scroll wheel, no cable, the size of a real mouse, never a box or a block. Everything else is free: dress
  the room so it feels truly lived in by a busy woman in her thirties who works from home with a small
  dog. Warm, characterful flat with muted sage-green painted walls, old herringbone oak parquet and one
  worn vintage wool rug under the desk and sofa. The sofa is a deep rust-brown velvet with exactly three
  big white cushions grouped together on its left half, slightly squashed, and a rumpled mustard knit
  throw draped over its right half. There is no cushion on the right half of the sofa and nothing else on
  it: no bags, no boxes, no clothes. On the left wall a tall dark-wood bookshelf crammed with books, ring
  binders, storage boxes and trailing pothos, with a small warm lamp glowing on …" (runs on below the box).
- **"Lived in" before/after (08:07–08:11, labelled "Before" / "After"; seen):** Before = white walls,
  grey sofa, empty desk, flat daylight, a show-flat. After = sage walls, rust velvet sofa, bookshelf,
  rug, low sun shafts through the window, warm practicals. Caption on the "after": "Shot on an ARRI Alexa,
  a fine, even film grain over the whole image / a photorealistic frame from a high-end television
  commercial" (08:23). The difference is large and is exactly the "sterile room" failure.
- Variants of the same plate: clean room, **destroyed room** (cushion stuffing everywhere, 08:49),
  exterior wall with window (OUTSIDE), the drummer's room upstairs (DRUMMER-2), meadow above the sea.
- **The hero character sheet (08:51–08:58, read on a full frame) — what is on it:** light-grey seamless
  background, one sheet in landscape. Top row: full body **front**, full body **left profile**, full body
  **back** (feet visible, white sneakers), a large **face close-up front** (smiling slightly, hoops
  visible), a **top-down** view from above (bun from above). Bottom row, each captioned in capitals:
  **HAIRSTYLE DETAIL** (bun with tortoiseshell claw clip), **FABRIC TEXTURE** (cardigan knit + lace top
  edge), **WHITE SNEAKERS** (product-shot of the shoes), **SKIN TEXTURE/FRECKLES** (macro of cheek and
  lips), **DARK BROWN EYES** (macro of both eyes), **COLOR PALETTE** (six swatches: butter yellow, white,
  denim blue, black hair, eye brown, skin tone). A small forearm tattoo is visible in the profile view —
  and it reappears on her forearm in the final film (00:17), i.e. the sheet's details carry through.
- **Side-character sheets (08:55, "simple reference sheets", his words):** each is two panels on a mid-grey
  studio background — full body in costume holding the action prop + a face close-up with the expression
  he will play: drummer (full body at the kit, sticks up; face close-up tongue out); leaf-blower man
  (face close-up with ear defenders; body, headless-cropped, hi-vis vest, blower in hand); dog (front
  close-up + full side view).
- **The reference library and its names (08:59, full frame; each tile has a name and a type):**
  `desk` Prop · `OUTISDE-2` Location (sic) · `DRUMMER-2` Location · `room-destroyed` Location ·
  `leafblower` Character · `MEDOW-1` Location (sic) · `dog` Character · `drummer` Character · `OUTSIDE`
  Location · `ROOM` Location · `Headphone-girl` Character · `Headphones` Prop (a three-view product sheet:
  three-quarter, front, top). "I saved them all as references and gave them clear names, which is
  important when we move on to the next step."

**Stage 4 — client checkpoint (09:07–09:30).** "If you're working with a real client, this is the stage
where I would strongly recommend you involve the client… You now have a rough visual example of how the
video will play out along with all the assets… get some feedback from the clients on the assets and the
blender sequence before spending all your credits." The artefacts at this sign-off are therefore: the
50 s grey blockout animatic + the reference library (sheets and plates).

**Stage 5 — generation (09:30–13:13).**
- Split (09:44, Claude chat): "Split the 50 second Blender render into three separate sections, each an
  exact number of seconds" → "Three separate files, each a whole number of seconds." **19 s · 20 s · 13 s**.
- Settings seen: **Video · Seedance 2.5 · 16:9 / Draft 480p / 10 Sec** for the first draft (09:46), then
  **16:9 / 1080p / 13 Sec** (09:58). The settings popover (09:48): Aspect Ratio (Auto, 16:9, 9:16, 1:1,
  3:4…), Duration slider, Resolution **Draft 480p / 720p / 1080p** with the tooltip "Seedance 2.5 Draft
  Mode — Generate a fast, low-cost 480p draft, then render in 1080p when it looks right", Audio toggle on,
  Output Format MP4 / MOV.
- **The video prompt** (written by his "shotlist director" skill; read on full frames 09:58–10:26).
  Opening blocks, verbatim:
  "Style: High-end television commercial, photorealistic live action shot on ARRI Alexa. No 3D render, no
  game engine, no animation look.
  CRITICAL: @vid1 is a coarse grey blockout. Follow it exactly for camera position, camera movement, lens
  perspective and the timing of every cut, and for where each subject is, how large it is in frame, which
  way it faces and when it moves. Never copy how it looks: no capsules, stripes, white dots, coloured
  blocks or grey geometry may appear in the result.
  Blockout: red and black striped capsule = the woman. Green object = the headphones. Yellow boxes = the
  dog. Orange and black striped capsule with two sticks = the drummer. Blue and black striped capsule =
  the leaf blower man. Magenta box = the phone. Small black box beside the laptop = the one and only
  computer mouse. White boxes = the sofa cushions. The capsules carry no body motion: give every character
  natural human movement that keeps the capsule's position, path, speed and facing.
  NO MUSIC, CRITICAL: there is no music anywhere in this take. No song, no melody, no score, no
  soundtrack, no singing, no humming, no ambient pad, no swell, no drone, no rising tone. Sound design
  only as written in … [dialog]… no voice-over, no subtitles, no on-screen titles or logos.
  Lighting: Low autumn sun … window as soft hazy shafts with soft halation, a fine haze in the air, the
  penda[nt] … Motivated light only. Color: 1970s film palette, dense and matte, soft lifted blac[ks] … and
  teal shadows, warm rust, ochre and tan mid-tones. Camera: Physical cine[ma] … smooth, no handheld. Medium
  shots and close-ups are shot wide open at f/1.2 w[ith shallow] depth of field: the subject's eyes pin
  sharp, foreground and background melting into soft, creamy blur. Wide shot[s] more depth. 180° shutter
  motion blur. Fine film grain. Skin: Pore-level realism, natural texture, a sheen of …"
  Then a sound paragraph ending "…The wall of noise grows from shot to shot and peaks in shots 8 and 9,
  with the blower, the drums and the barking all together at full volume, right before the dead silence of
  shot 10."
  Then **Characters**, each tagged to its reference:
  "THE WOMAN: @headphone-girl. Mid-twenties, dark hair in a messy bun held by a tortoiseshell claw clip,
  wispy fringe, small gold hoop earrings, butter-yellow cropped knit cardigan over a white lace-trimmed
  top, light-wash wide-leg jeans, white sneakers. At breaking point from the very first frame: jaw
  clenched, brow knotted, shoulders up by her ears, pounding the keyboard hard and angrily, a sheen of
  sweat at her hairline that grows as the noise builds. THE HEADPHONES: @headphones. Over-ear, cream-white
  shells and headband with lime-green mesh ear cushions and lining. They lie flat on the desk on her
  right, with nothing beside them, until she picks them up. THE DOG: @dog. A small black Mittelspitz,
  fluffy coat, pricked ears, tail curled over its back. THE DRUMMER: @drummer-2. This one image is the
  reference for him, his drum kit and his room: keep his face, hair and clothes exactly as they are in
  it. About twenty, a wannabe rock star with a wild mane of long dark hair, behind his drum kit, playing as
  hard as he can. He is only ever seen in this room. THE LEAF BLOWER MAN: @leafblower. Chubby, late
  forties, olive cap with orange ear defenders over it, open hi-vis vest over a grey t-shirt that rides up
  over his belly, khaki work trousers, a petrol leaf blower in his right hand. Utterly bored."
  Then **Scene**: "Her ground-floor flat, @room, on an autumn afternoon. She sits in the desk chair at the
  dark wood desk in the middle of the room with her back to the rust velvet sofa, the open laptop in front
  of her, the phone, papers and two mugs on her left. On her right there are only two things: one modern
  matte black wireless computer mouse right beside the laptop, under her right hand, and the headphones
  further out toward the corner of the desk. There is exactly one mouse on the desk in every shot, never a
  second one. The window is on her right, looking onto a lawn buried under a thick carpet of orange autumn
  leaves, where the leaf blower man is at work… Directly above her is the drummer's room, @drummer-2: a
  cramped, lived-in upstairs room in the same building with cream walls covered in tatty concert posters
  that carry pictures only and no text, a small guitar amp with an electric guitar leaning on it, an unmade
  mattress along the wall, a wooden floor. The building seen from the lawn is @outside-2: an ochre rendered
  wall with her white cross-barred window, the whole lawn in front of it covered in orange leaves."
  Then numbered shots, each with a technical header in brackets, e.g.:
  "SHOT 1 (wide establishing shot, high angle, 18mm tightening to 24mm, speed-ramped crane down, f/1.2):
  From high in the corner of the flat: the whole lived-in room, shafts of autumn light through the haze
  with tiny dust particles glinting in them, the dog on the sofa, the leaf blower man working on the
  leaf-covered lawn outside the window with leaves flying up around him, and her hunched over the laptop,
  already furious and frayed, pounding the keys hard and fast with her jaw clenched. The camera hangs for a
  beat, then whips down and to the left and lands just above the far edge of the desk, looking down at her
  over the laptop lid, her face sharp and the sofa and the room behind her falling into soft blur. As it
  lands her right hand leaves the keys, shoves the mouse about impatiently and goes straight back to
  hammering the keys. Sound: hard, angry typing, the leaf blower already loud through the glass, a
  constant grinding engine whine."
  "SHOT 2 (medium shot, profile, eye level, 35mm, slow track, f/1.2 very shallow depth of field): She types
  aggressively, in a panic, fingers hammering the keys and stabbing at the enter key, her profile sharp and
  the window melting into blur behind her, fine dust drifting through the sunlight. Everything plays on her
  face as she reads the screen: her eyes flick from line to line and widen, her brow knots, she stops
  breathing for a second, swallows, her jaw clenches and her lips press thin, and she types even harder and
  faster. With each new thing she sees on the screen the stress climbs another notch. No graphics, bubbles
  or text float in the air: apart from the fine dust in the light, the space between the laptop and her
  face stays clean and empty. Sound: hard, frantic typing, her short tight breaths, the leaf blower whining
  on outside, louder now."
  "SHOT 3 (medium close-up, low angle, 24mm, static, then the camera rises straight up through the ceiling,
  f/1.2 shallow depth of field): A drum fill explodes in from above, shockingly loud. Her head tips back and
  she glares at the ceiling. The camera shoots straight up, through the ceiling and the floor above, into
  his room upstairs, @drummer-2, where the drummer is thrashing his kit as hard as he can among his
  posters, amp and guitar, hair flying, eyes squeezed shut, mouth wide open, completely lost in it, and
  drifts round him in a slow arc. Focus racks from her to him. Sound: the drums go from heavy thuds through
  the ceiling to full, deafening volume in the room, cymbals crashing, with the leaf blower still whining
  underneath." · "SHOT 4 (close-up opening to a wide shot, eye level, 24mm, speed-ramped pull out through
  the window, f/1.2 shallow depth of field): Close on her face, still tipped up at the ceiling. The leaf
  blower revs to a scream; her head drops and snaps toward the window…"
- Section 2 prompt (12:32, read on a crop) adds a stricter cut rule and a blockout key that explains what
  primitives are *not*: "…CRITICAL: @vid1 is a coarse grey blockout… There are exactly 8 shots, in the
  order written below, and each one cuts where @vid1 cuts. Never add a shot, never drop one, and never
  show the landscape without her: she is in frame in every shot. Blockout key: the red and black striped
  capsule is only a marker for the woman. It shows where she is in the frame, how large she is, where she
  is heading and how fast. It says nothing about her pose: the capsule is a rigid stick and she is not. The
  green boxes on the capsule = the headphones on her head. Grey boxes = her desk and chair, which are
  @desk… The blockout shows only a laptop and one mug on the desk, but the real desk ca[rries] everything
  that is on it in @desk. The pale diamond shapes and small white blocks on the ground and in the air are
  only placeholders that mark where flowers and drifting seeds are. The flat grey slabs are placeholders
  for natural weathered rock. Never copy how the blockout looks: no capsules, stripes, white … diamonds,
  tiles, cards, cubes, blocks, slabs or hard straight edges anywhere in the result. Every flower is …".
- **Draft review → fix where the error was born, not by re-rolling (10:44–12:55, seen with insets of the
  blockout beside each draft, labelled "First draft 480p" and "Final 1080p"):**
  - Section 1 draft: two mice on the desk → prompt fix ("exactly one mouse… never a second one" — the line
    seen above); the drummer's room was not defined, so the drummer came out on the **grey background of
    his character sheet** (11:18, seen: plain grey wall, venetian-blind window) → a new location asset
    `DRUMMER-2` (posters, amp, mattress) was made; leaves outside not blowing → the `OUTSIDE` asset edited
    to have more leaves. Then one 1080p generation.
  - Section 2 draft: the meadow flowers came out **diamond-shaped**, exactly like the blockout's diamond
    placeholders (01:04 and 12:11, seen in a grey frame) → Claude asked to change the flowers in Blender:
    "Change it so they look like the real meadow flowers and Re-render" (12:22) + the placeholder sentence
    added to the prompt; one more draft; then 1080p.
  - Section 3 draft: "almost perfect", angles drifted, leaves blowing inside and outside the window → he
    generated it at 1080p anyway and cut the window part.
  - Final count (15:51, tiles labelled): **four 480p drafts + three 1080p** generations.
- The blockout-vs-final comparison closes the video (16:13, "Blender blockout" | "Final").

**Stage 6 — sound (13:14–15:08).** Seedance's audio ("that super annoying piano track") is either muted or
split into stems with **Ultimate Vocal Remover** (13:44: the UVR site shows "Ultimate Vocal Remover 6 —
UVR6 comes to Windows on December 11, 2026. Mac follows shortly after, then Linux. Until then, download
UVR5."). He kept the generated SFX and her vocal reactions in the middle section, added Artlist stock music
and SFX. A/B played: 14:19–14:36 labelled "Seedance", 14:37–14:55 labelled "Music + SFX" ("night and day";
the audio itself was not judged by me).

**Stage 7 — finish (15:00–15:47).** "a little bit of grain". Motion graphics after the picture is locked,
by Claude with HyperFrames (15:10, the prompt): "We now need to use HyperFrames to do two animations. For
when she's typing on the computer there should be notifications animated in kinda like apple liquid glass
pop ups. Then we also need a Professional text animation in the final frame with the tagline: Total noise
cancellation." Edit timeline seen at 13:33/13:47: Final Cut-style timeline, sequence "HEADPHONE-COMMERCIAL",
clips named "VIDEO_…_Seedance_25" with a separate "Seedance audio" lane.

**Cost (15:48).** "Four draft generations and three generations in 1080p comes out to about $32" for the
47 s spot; images free on Artlist's yearly plan ("unlimited generations with a bunch of image models
including Seedream 5.5"). Artlist plan screen (15:56): AI Starter US$11/mo (16,500 credits), AI Core US$23
(40,000), AI Pro US$59 (120,000), Custom Business; model row: Veo, Nano Banana, Kling, Seedance, ElevenLabs,
GPT Image, Lyria (prices as shown, billed annually).

### What the screen shows that the transcript did not say
1. The **concept came from a dialogue in which Claude offered three structured routes** (Twist / Bad day /
   Headphones on / Bliss beats / Back to reality / Tagline / Why it works) and he chose and merged. The
   "why it works" line — every bliss shot echoes something real so the ending is a reveal — is Claude's.
2. The **31-shot list was cut to about half at the blockout**; the greyed shots show which ideas died on
   seeing them move (the drill through the wall, the phone screen "Due in 5 min", the 6-frame rapid fire).
3. The blockout skill **asks camera feel and focal length first** (handheld light/heavy, gimbal, tripod;
   24/35/85 mm).
4. The blockout is **re-posed from a generated frame** ("The hero is now rebuilt on your Seedance frame") —
   the 3D and the generation correct each other.
5. The plates are made **from Claude's grey renders of the empty set**, so every location still shares the
   blockout's camera; the Seedream prompt names which objects are locked (position and size) and which are
   free ("Everything else is free: dress the room…"), and turns a primitive into a precise object ("The
   small black box … is the computer mouse: … never a box or a block").
6. **Counting and exclusion language** everywhere: "exactly three big white cushions… There is no cushion on
   the right half… no bags, no boxes, no clothes", "exactly one mouse… never a second one", "There are
   exactly 8 shots… Never add a shot, never drop one". This is the fix for the duplicate-object failure.
7. The **colour-key legend** (capsule = woman, etc.) and the sentence "The capsules carry no body motion:
   give every character natural human movement that keeps the capsule's position, path, speed and facing"
   — the instruction that turns a stick into an actor.
8. The prompt **bans music in the generation** at length (eleven named forms of music), so the generated
   SFX survive and music can be laid in post.
9. The look block is written in **camera and grade terms**: ARRI Alexa, f/1.2 wide-open for MS/CU, 180°
   shutter motion blur, fine film grain, 1970s film palette with lifted teal shadows, "Skin: Pore-level
   realism, natural texture, a sheen of…".
10. Performance is written **as a chain of visible micro-actions** ("her eyes flick from line to line and
    widen, her brow knots, she stops breathing for a second, swallows, her jaw clenches and her lips press
    thin") with an escalation rule ("With each new thing she sees… the stress climbs another notch").
11. A character reference with **no location given leaks its sheet background into the shot** — seen.
12. The asset names on screen have typos (`OUTISDE-2`, `MEDOW-1`) — names are handles, not labels; the
    prompt uses `@outside-2`, so what matters is that the handle matches.

### Reference sheets in detail — Lundström
| Sheet | Layout and content (as seen) | Background | Labels | How made | Name / type | How passed |
|---|---|---|---|---|---|---|
| Hero character | 5 views top row: full-body front, left profile, back, face close-up front, top-down; 6 detail tiles bottom row | light grey seamless | HAIRSTYLE DETAIL · FABRIC TEXTURE · WHITE SNEAKERS · SKIN TEXTURE/FRECKLES · DARK BROWN EYES · COLOR PALETTE | Seedream 5.5 in Artlist, "more specific character sheet" (prompt behind Skool gate) | `Headphone-girl` · Character | `@headphone-girl` in the Characters block, plus a written description that repeats every visible detail |
| Side characters | 2 panels: full body in costume with action prop + face close-up with the performance expression | mid-grey studio | none | Seedream 5.5, "simple reference sheets" | `drummer`, `leafblower`, `dog` · Character | `@leafblower`, `@dog`; the drummer was replaced by `@drummer-2` (him in his room) after the grey-background leak |
| Product | 3 views: three-quarter, front, top | dark grey | none | (not shown) | `Headphones` · Prop | `@headphones` + "Over-ear, cream-white shells and headband with lime-green mesh ear cushions and lining… lie flat on the desk on her right, with nothing beside them" |
| Prop | the desk with laptop, papers, mugs on grey | grey | none | Seedream | `desk` · Prop | `@desk` ("the real desk ca[rries] everything that is on it in @desk") |
| Locations | photoreal plates rendered over Claude's grey Blender stills at the blockout camera: `ROOM`, `room-destroyed`, `OUTSIDE`, `OUTISDE-2`, `DRUMMER-2`, `MEDOW-1` | — | — | Seedream 5.5, 16:9, 3K, with the blockout still as `@img1` | Location | `@room`, `@outside-2`, `@drummer-2` inside the Scene block |
| Motion | the 50 s grey blockout split into 19/20/13 s files | — | colour key written in the prompt | Claude → Blender Python, skill `/thomas-blender-blockout` | `@vid1` | Video Reference slot; generation length set equal to the file |

### Takes and selection
Seven generations for the whole spot: per section one 480p draft (section 2: two drafts), each draft
reviewed against the blockout, errors fixed in the asset, the blockout or the prompt, then one 1080p
generation per section. No re-roll lottery. Draft-to-final consistency is high — the 1080p shots at 11:45–
12:03 match the 480p drafts at 10:44–11:02 shot for shot (same framings, same performance beats), which is
what makes "fix the draft, then render" work.

### Evidence as seen — would it pass as filmed?
- Room, light and dog (00:01–00:16, 14:19–14:36): the strongest part. Low sun shafts with haze, sage walls,
  worn rug, the velvet sofa with three cushions as specified, a believable black Mittelspitz barking. The
  wide establishing crane shot reads like a commercial.
- Her face (00:14, 00:17, full frames): freckles and some pore texture, glossy lips; skin is clean but not
  waxy at 1080p; the bangs and stray hairs hold. Expressions (wide eyes, open mouth) are a touch
  "performed" — commercial-broad rather than observed. The forearm tattoo from the sheet survives.
- Product: the headphones keep their two-tone (cream shells, lime cushions) through hands, head and desk;
  the 00:17 shot with ear cups held up to the lens is the product hero and reads as a real object.
- Seams: the meadow/flight section (00:20–00:35) is deliberately fantastical; the motion blur on the
  grass in the flying shots is heavy and the body pose is stiff (a capsule path given a body). The
  aerial cliff shot has the over-sweet "AI golden hour" look. At 00:36 the stuffing is cotton-ball
  uniform. Overall: the interior section passes as a well-graded commercial; the fantasy section reads as
  CG-ish, which the concept partly excuses.

### CLAIM ONLY
- "only three Seedance generations" (00:47) — the screen shows seven (four drafts + three finals); "three"
  means three final-quality generations.
- "Seedream 5.5 … the absolute best image model… edit AI images without degrading the quality" (07:25) —
  opinion, no comparison shown.
- "Claude Fable 5.2" (00:47) — the chat UI on screen says Opus 5.5 High.

### Tools named, looked up (2026-12-03)
- **Ultimate Vocal Remover** — real, free, open source (GitHub Anjok07/ultimatevocalremovergui); the site
  on screen announces UVR6 for Windows on 2026-12-11 (dated by the screen itself, 13:44). See the tools
  table at the end for the check.
- **HyperFrames**, **Artlist**, **Seedream 5.5**, **Seedance 2.5** — see the tools table at the end.
- **Blender** with Claude writing the scene — Claude drives Blender (the first wave's Kieft file documents
  the Blender MCP connection); here only the skill name `/thomas-blender-blockout` is seen; the skill
  itself is behind the Skool gate.

### Skill-ready lines (Lundström)
1. Concept: own idea first, dictated; ask the LLM for 3 routes in the form Twist / beats / tagline / why it
   works; steer by merging; get a numbered shot list with act durations (03:06–03:52).
2. Blockout before any credit: a skill that asks camera feel and focal length, builds primitives in Blender,
   is revised shot by shot with timeline frame numbers, and plays in the viewport instead of rendering
   (04:39–06:29).
3. Location plates from grey renders of the empty set at the blockout camera, with a prompt that splits
   LOCKED (positions, sizes, camera) from FREE (dressing), and that names "lived in by <who>" (07:40–08:23).
4. A full sheet for the hero (5 views + 6 labelled details), two-panel sheets for side characters, a
   3-view product sheet; every asset saved under a handle that the prompt calls (08:51–08:59).
5. Client sign-off on animatic + asset library before video credits (09:07).
6. Split the animatic into whole-second files; set generation length = file length (09:44).
7. Prompt order: Style → CRITICAL video-reference rule → colour key → NO MUSIC → Lighting → Color → Camera
   → Skin → Sound arc → Characters (@handle + full description + emotional state from frame one) → Scene
   (@handle + exact counts) → numbered SHOTs with a bracketed lens/move/aperture header, action as
   micro-beats, and a Sound line (09:58–10:26).
8. Draft 480p, review against the blockout, fix at the source (asset / blockout / prompt), then one 1080p
   (10:44–12:55).
9. Kill model music in the prompt; keep generated SFX via stems; music and SFX in post (13:14–14:55).
10. Grain, then graphics in code after lock — never generated (15:00–15:47).

---
## 2. kaye.creatives (Karima / "Kareema") — "How I Made a $1M Red Bull F1 Commercial With AI + Blender"

- URL https://www.youtube.com/watch?v=zZ1bgIaoPas · channel kaye.creatives (@Kaye.creates) · uploaded
  2026-09-26 · 18:00 · 509,232 views on 2026-12-03. An unofficial spec ad ("not affiliated with, sponsored, or
  endorsed by Red Bull", description); real Red Bull Media House footage used in the intro under credit.
- The whole production runs inside Higgsfield (Cinema Studio, its Blender plugin, Genjutsu). Per the CEO's
  exclusion the Higgsfield pitch is not evaluated; her method is. The "full breakdown / prompts + Blender
  file" sits on a Higgsfield blog page (`higgsfield.ai/s/blogpost-kaye.creatives-…`) — **not opened**: the
  prompts that matter were read on screen, and the page is the excluded sponsor's.
- 2026-12-03 (CEO's order to obtain free material): the page is public (no sign-up); its full text (character-sheet prompt, 8 asset images listed, every scene's video prompt, comments) saved to `obtained/kaye-higgsfield-blogpost/`. No Blender file is on the page — two readers ask for it in the comments (29.09 and 04.10.2026).

### What was done (evidence statement)
- Transcript read in full. 232 scene-cut frames on 20 sheets read (`frames/zZ1bgIaoPas-cuts/`).
- Screen passages 03:50–04:30, 05:00–08:30, 08:50–10:40, 10:40–14:10 sampled at 1 fps (570 frames, 277 after
  de-duplication), read as two index sheets (`sharp/kaye/idx1-2.jpg`) and 16 full frames / crops of every
  Claude prompt, sheet and settings bar (`sharp/kaye/`).
- The finished ~40 s spot (00:00–00:41, and again 15:25–15:36) read at every cut.

### Topic map
| Time | Topic |
|---|---|
| 00:00–00:41 | Finished spot: woman driver, white F1 car, Red Bull can poured into the fuel tank, car "supercharges" into a Red Bull livery, overtakes; match cuts car ↔ charging bull she rides |
| 00:41–02:58 | Series premise ("fake commercials for multi-billion dollar brands until they notice me"); the story beat sheet |
| 02:59–08:20 | Step 1 — assets: Pinterest outfit refs → Claude writes the sheet prompt → Seedream 5.0 Pro; white car three-view; livery wrap; bull sheet; location plate with her "optical block" |
| 08:21–11:55 | Step 2 — video prompts written by Claude, Seedance 2.5, low resolution first, revision written as rules; "batch, don't rewrite" |
| 11:56–14:36 | Step 3 — Blender (via a Higgsfield plugin with Claude Opus 5.5 inside) for the high-speed trajectory; render used as the video reference |
| 14:37–16:07 | Step 4 — Genjutsu "Objects swap" for the car→bull match cut |
| 16:07–18:00 | Edit in Premiere; credit tracker; "how to pitch this to brands" ($2,000 per ad, two a month) |

### The method, stage by stage, as on the screen
**Story (02:16).** One sentence of plot spoken; no written treatment shown.

**Character sheet (03:50–05:50).**
1. Pinterest searches "creative gloves", "avant-garde leather motor outfit"; saved images (04:02–04:13).
2. In Claude (title "Red Bull commercial", model **Opus 5.5 · Extra**) she pastes the outfit images, a selfie
   set and the concept: "make a character sheet using photos two and three, tag it as [Kareema], and put her
   in the look from photo one" (04:35).
3. Claude's prompt (05:53, full frame): "Photoreal character wardrobe sheet of Kareema, four areas on pure
   white. Highest priority: exact identity from @Image3 and @Image4, two photos of the same woman. Preserve
   her facial shape, eyes, eyelids, eyebrows, nose, lips, jaw, facial moles, asymmetry, age, skin tone and
   natural hair exactly; no generic model face or beautification. NO HEADWEAR ANYWHERE. Portrait shows her
   natural hairstyle from the identity photos, fully visible and uncropped. Body specifications: 175 cm,
   50 kg, tall slender narrow frame, slim arms, waist, hips and legs; natural anatomy, no extra body volume,
   no muscular or broad build. Keep reference clothing loosely fitted to her slender body, not the male
   model's physique. LEFT: large front outfit view from collar through complete shoes. CENTER: matching back
   outfit view from collar through complete shoes. Both standing views completely OMIT HEAD, FACE AND HAIR,
   clean invisible-model presentation ending at collar with white above, no wound, stump, mask or blank head.
   UPPER RIGHT: large chest-up three-quarter portrait with recognizable face and natural hair, no hat. LOWER
   RIGHT: enlarged standalone close-up of BOTH gloves with exact artwork, seams and material. Copy clothing,
   trousers, shoes and attached hardware from @Image1, excluding hat, sunglasses, phone and person. Gloves
   from @Image2 worn on both hands and separately enlarged. Neutral relaxed stance, arms slightly clear of
   torso, consistent outfit front/back. Calm portrait, closed mouth, unobstructed eyes. Soft neutral studio
   light, natural pores, muted catchlights, detailed materials, subtle contact shadows. No bag, mirror,
   screenshot UI, text, watermark, borders, extra people, extra fingers, plastic skin or headwear."
   Claude adds: "Keep the reference images in the same order when you use this prompt."
4. Generated in Higgsfield image mode, **Seedream 5.0 Pro · 16:9 · 2K · 4/4** (four per run; she says
   "SeaArt 5.0 Pro" — the model menu reads Seedream 5.0 Pro). She runs it several times and picks one from
   a grid of about 24 candidates (05:45, seen).
5. **The sheet as made (05:49, read):** on white — headless front outfit, headless back outfit (invisible-
   model style), a chest-up portrait at three-quarter with natural hair, both gloves enlarged (blue leather,
   a red-yellow thermal print on one). No labels. The point of the headless views, from the prompt: the
   outfit views must not carry a second, competing face.

**Car sheets (06:00–06:56).**
- Her request to Claude (06:05): "Hey, can you write me a prompt for a F1 car character sheet with 3 panels:
  side view, top view, and front view. White car, and absolutely NO brand logos or IP, that's a must."
- Claude's prompt (06:06–06:18, read on crops) has a fixed skeleton seen again in every later prompt:
  title line "CHARACTER SHEET — MODERN FORMULA 1 CAR, WHITE, THREE BLOCKS" · **FORMAT** ("One still image,
  wide format. ONE sheet, THREE numbered blocks of equal width side by side… Plain, seamless, neutral
  mid-grey studio background across all three blocks, identical soft even lighting in every block… only a
  soft contact shadow beneath it, no props, no text, no captions") · **THE ONE TRICK** (one sentence of what
  the image is: "a true side profile, a true plan view from directly above, and a true head-on front view —
  built to current ground-effect-era Formula 1 anatomy") · **THE SIX MOST IMPORTANT RULES ON THIS SHEET**,
  each in capitals with a failure clause ("IF ANY LOGO… APPEARS ANYWHERE ON THE CAR, THE SHEET IS WRONG. HARD
  FAILURE CONDITION.") · **COUNT** ("Exactly three blocks, one car repeated identically in all three, one
  neutral grey background throughout, four wheels with four wheel covers, one halo, one front wing, one rear
  wing, one beam wing, one rain light, zero logos, zero numbers, zero text, zero people, zero props.") ·
  **BANS**, grouped by named "inversions": "Branding inversions… Colour inversions… View inversions:
  three-quarter or angled views; a cropped car; a tilted or perspective-heavy framing; missing or duplicated
  views. Anatomy inversions: bargeboards, high-profile tyres on 13-inch rims, open rims without wheel covers,
  a missing halo… Style inversions: technical drawings, blueprints, wireframes, schematics, exploded
  diagrams, toy or model-kit appearance, sterile CGI, cartoon or illustration rendering. General: no
  background elements, no garage, no track, no people, no pit equipment, no on-screen text, no watermark."
  Closing line: "Check that all three views show the same unmarked white car before moving on to the wrap."
- Result (06:11, read): three panels on mid-grey — side, top (plan), front; unmarked white car.
- Livery (06:56, read): "[Use @image2] as the base image. Apply the livery from @image1 to the existing car,
  keeping the result as the same three-view studio product sheet. Use @image1 only for the painted livery
  and decals: deep navy bodywork, yellow nose and upper intake area, red accents, the large red
  charging-bull graphic… Reproduce the exact visible wording… Transfer each marking to the equivalent surface
  of the base car, adapting its outline to that surface without changing the car's shape… Show one
  consistent finished livery across all three views… Preserve @image2's car geometry, proportions,
  wheelbase, tyres, wheels, suspension, halo, wings, mirrors, cockpit… Keep every camera angle, the grey
  studio background… The finished image remains the original sheet with only its livery changed. Use the
  wrap reference as image 1 and the white car sheet as image 2." Result: the same three-view sheet in
  livery (07:00).

**Bull sheet (07:03–07:10).** Two blocks (front, side) on neutral grey. COUNT: "Exactly two blocks, one bull
repeated identically in both, one neutral grey background throughout, two enormous horns, one western saddle
with two stirrups and one cinch, four cloven hooves, one tail, zero other animals, zero people, zero
additional props, zero text." BANS by inversion: Horn, Saddle, Colour, Identity ("a cow, heifer, steer,
calf, young or slender bull, dairy breed… bison, buffalo or ox"), Anatomy, Attitude ("a calm, grazing,
sleeping, docile or friendly animal"), View, Style ("no CGI fur, no cartoon, no anthropomorphic expression,
no logo or mascot styling"), General. "Keep the bull's build, horns and saddle consistent across both views."

**Location plate with her "optical block" (07:04–08:20).**
- Her request (07:35, read): "Hey, I need an F1 race track location. Evening, deep blue sky, tons of
  floodlights lighting up the track and stands. Huge oval track, packed grandstands, but NO people on the
  track itself. Also no orange tint on the asphalt, that's important. Can you look up online what real race
  tracks actually look like and write me a detailed, realistic prompt? It needs to be breathtaking and look
  expensive, like the F1 movie with Brad Pitt. Check what they shot it on and how it was graded, and put
  that in the prompt too. And use this lens setup: STRONG anamorphic lens character: horizontal squeeze and
  compression, oval elliptical bokeh, horizontally stretched highlights, curved barrel edge distortion,
  chromatic aberration toward the edges. NO lens flares, NO light streaks, NO floating bokeh circles. 2.39:1."
  The last block is her standing "optical block", appended to every location prompt ("It forces the AI to
  render real anamorphic lens distortion, proper color grading, and organic film grain instead of fake
  smoothness", 07:45).
- Claude's plate prompt (07:40–07:55): "LOCATION PLATE — FORMULA 1 CIRCUIT AT DUSK, FLOODLIT, PACKED
  GRANDSTANDS · FORMAT: One still image, 2.39:1 wide cinematic aspect ratio. Full photorealism throughout —
  a real photographed location, not a render, illustration, or painting. Large-format digital cinema
  capture, IMAX-scale detail. · THE ONE TRICK… · THE SIX MOST IMPORTANT RULES ON THIS PLATE — RULE ONE —
  FULL PHOTOREALISM, NEVER ILLUSTRATION OR CGI-CLEAN RENDERING. Every surface reads as really photographed:
  real coarse asphalt aggregate with tyre rubber laid into the racing line, real painted kerb texture with
  chipped edges, real steel and mesh in the catch fencing, real fabric tension in the grandstand canopies,
  real crowd detail with thousands of individual people, real atmospheric haze at distance, natural light
  falloff and honest highlight roll-off on the floodlights. IF THE IMAGE LOOKS PAINTED, ILLUSTRATED,
  CGI-SMOOTH, OR GAME-ENGINE RENDERED INSTEAD OF PHOTOREAL, THE PLATE IS WRONG. RULE TWO — NOT A SINGLE PERSON
  OR VEHICLE ON THE TRACK SURFACE… RULE THREE — THE ASPHALT IS COOL NEUTRAL DARK GREY, NEVER ORANGE OR
  AMBER… RULE FOUR — DUSK WITH A DEEP BLUE SKY, AND HUNDREDS OF WHITE LIGHTS DOING THE WORK…" then COUNT
  ("Exactly one sweeping track, one packed grandstand complex, dozens of floodlight towers, one large video
  screen, thousands of spectators, zero people on the track, zero cars, zero safety vehicles, zero real
  brand marks, zero readable text.") and BANS (Track-occupancy, Colour, Sky, Lighting, Crowd — "repeated
  cloned-looking figures", Scale — "toy-like track", Branding, Lens — "a flat undistorted frame with no
  anamorphic character", Style — "no CGI-clean surfaces, no video-game look, no HDR over-processing, no heavy
  film grain", General). "Keep this track layout and lighting consistent in the following shots." Model for
  this plate: **Higgsfield Soul Cinema** (selector at 09:21: "Higgsfield Soul Cinema · 16:9 · 2K · CHARACTER").

**Video (08:21–11:55).**
- Claude writes each shot from a plain-English description. Seen prompt v2 (10:16, read): title "VIDEO —
  KAREEMA STRANDED ON TRACK, THE CRANE RISE AND THE ARC TO HER FACE (V2)" · SCENE CONTEXT (a one-paragraph
  story of the shot: "…she kicks the tyre three times in fury and plants both hands on her hips; the camera
  cranes steadily up the side of the car revealing the smoking engine, then arcs smoothly around from the
  side to face her head-on as she pinches the bridge of her nose with her eyes shut — and finally she lowers
  her hand, opens her eyes, and her furious expression turns sly as her gaze slides sideways. She has a
  plan.") · FORMAT ("ONE single continuous shot, 13 seconds, with NO cuts, NO dissolves and NO jumps of any
  kind. 2.39:1… No on-screen text, no captions, no subtitles, no watermark, no music baked into the audio.")
  · "THE NINE MOST IMPORTANT RULES ON THIS SHOT": "RULE A — ONE UNBROKEN TAKE. NO CUTS ANYWHERE… IF THERE IS
  ANY CUT, DISSOLVE, JUMP OR VISIBLE EDIT AT ANY POINT, THE GENERATION IS WRONG. HARD FAILURE CONDITION." ·
  "RULE B — THE OPENING IS A WIDE, LOGICAL LOW SIDE SHOT, NOT A CRAMPED MACRO. **THIS IS A CORRECTION.** The
  shot begins at a comfortable, believable camera distance from the car… never a tight macro pressed between
  the tyres where no camera could physically sit. IF THE OPENING FRAME IS A CRAMPED EXTREME CLOSE-UP WEDGED
  BETWEEN THE WHEELS, OR IF THE CAMERA POSITION IS PHYSICALLY IMPOSSIBLE, THE GENERATION IS WRONG." · "RULE C
  — SHE KICKS THE TYRE THREE TIMES IN FURY, THEN PLANTS BOTH HANDS ON HER HIPS…" (rules D–I below the fold).
  A later revision (13:49) ends with BANS by inversion that include **Camera inversions** ("stopping at the
  side instead of arcing to the front, cutting to a frontal angle, a fast or jerky arc, panning, handheld
  shake"), **Expression inversions** ("a fast hand drop, eyes snapping open instead of opening slowly, brows
  that stay tense, a missing sly look, or eyes that do not slide sideways at the end"), Background, **Smoke
  inversions**, Colour, Car, Livery, Lens; and the line "Keep the same character, car and location
  references for this revision."
- Settings (09:41, 11:37, 13:42): **Seedance 2.5 · References (character sheet, car sheet, track plate as
  three thumbnails) · 16:9 · 480p · 13s · 4/4** for testing, then **1080p · 13s** for the final.
- Her revision (10:00): "make the beginning look a bit wider, remove the hand slap, and make her a lot more
  angrier" → Claude turns each note into a capitalised RULE marked "THIS IS A CORRECTION", with its failure
  clause, rather than editing prose.
- "Batch, don't rewrite" (11:13): if camera trajectory and physics are right, re-generate the same prompt
  and cut between take A and take B (her helmet-off slogan shot).

**Blender for speed and trajectory (11:56–14:36).** In Blender a docked panel (tabs **Scene builder · 3D
Model · Character animation · Image · Video · Camera · Assets**; model **Claude Opus 5.5**) takes a plain
description of the action and camera; the visible end of her prompt (13:18): "…review and leave Blender on
the finished scene. Complete the build and rendering autonomously, requesting input only if essential
access is unavailable. Finish with links to the MP4, .blend and build script, plus a brief factual
description of the completed work." The result (13:33, seen): a flat-shaded purple/green F1 car primitive
with "Red Bull" lettering on a striped track among other primitive cars; she renders it and passes it to
Seedance 2.5 as the video reference, with Claude told to state that "the camera and physics movement should
identically match the blender input reference". Results (14:02): four 1080p takes of the low on-board run,
chosen by eye; she compares the look to stills of the F1 film (14:08–14:12).

**Match cut (14:37–16:07).** The finished racing clip is uploaded as "reference video to motion (4–30
seconds)" with the bull sheet as "character, product or clothes (up to 30 images)", mode "Objects swap",
1080p (15:43, seen). The output keeps camera, smoke and sparks and replaces the car with the bull she rides;
the spot intercuts car and bull at 00:36–00:40. (Method: video-to-video object replacement with a sheet as
the new object. The tool is Higgsfield's and is not evaluated.)

**Edit (16:28).** Premiere Pro; no sound design shown.

### What the screen shows that the transcript did not say
1. Every Claude prompt uses the same **five-part skeleton**: FORMAT · THE ONE TRICK · THE N MOST IMPORTANT
   RULES (each with "IF … THE [SHEET/PLATE/GENERATION] IS WRONG. HARD FAILURE CONDITION.") · COUNT · BANS by
   named "inversions". The transcript only says "Claude writes it".
2. **COUNT** lists every countable part including the zeros ("zero logos, zero numbers… zero people").
3. **BANS by "inversion"** — the likely wrong versions of each attribute, by category (horns, saddle, colour,
   identity, anatomy, attitude, view, style; for video: camera and expression inversions). This is a way to
   write negatives that names the model's probable mistake rather than generic "bad quality".
4. Corrections are added as numbered rules tagged "THIS IS A CORRECTION", so the revision history lives in
   the prompt.
5. The character sheet is **headless outfit + separate portrait + accessory macro**, generated from an
   identity selfie set plus garment references with an explicit reference order.
6. Real-world look research is delegated to the LLM: "look up online what real race tracks actually look
   like… Check what they shot it on and how it was graded".
7. Location plates are made in a different model (Soul Cinema) from sheets (Seedream 5.0 Pro).

### Reference sheets in detail — kaye
| Sheet | Layout | Background | Labels | Made with | Passed how |
|---|---|---|---|---|---|
| Character "wardrobe sheet" | 4 areas: LEFT headless front outfit, CENTER headless back outfit, UPPER RIGHT chest-up three-quarter portrait, LOWER RIGHT both gloves enlarged | pure white | none | Seedream 5.0 Pro, 16:9, 2K, 4 per run; identity from 2 selfies, outfit from Pinterest; ~24 candidates, one picked | as a Reference in Seedance 2.5 |
| Vehicle | 3 numbered equal blocks: true side, true plan, true front | neutral mid-grey seamless, soft even light, contact shadow only | none | Seedream; base white sheet first, livery applied in a second edit pass with the wrap as @image1 | Reference |
| Animal / hero prop | 2 blocks: front, side | neutral grey | none | Seedream | Reference + Genjutsu object |
| Location plate | single 2.39:1 frame, empty of people and vehicles | — | — | Higgsfield Soul Cinema, 16:9, 2K | Reference |
| Motion | Blender render of primitives (speed, trajectory, camera) | — | — | Claude Opus 5.5 inside Blender | video reference |

### Takes and selection
Sheets: four per run, several runs (a grid of ~24 seen), one chosen. Video: 480p tests at 4 per run
("4/4"), then 1080p; for the Blender shot four 1080p takes seen side by side; "batch" re-rolls when only a
gesture is wrong, and cut between takes. Credit counter on screen climbs 10 → 20 → 30 → 40 → 40.5 during
assets; the final total is shown only as a yellow counter, not legible as a figure.

### Evidence as seen — would it pass as filmed?
- Strongest: the product beats — the can on ice (00:10), the pour into the fuel filler with her face behind
  (00:12), the glove on the can (00:11): photoreal, lit like a commercial.
- Her face (05:29–05:33, 00:32): photoreal close-ups with pores and freckles; the helmet eye-shot holds.
- Seams: **garbled lettering everywhere text appears** — "Rebll / Eletnalad" on the white car's wing (00:15),
  "SOINCKK" on the helmet (00:32), "s(ue:Uqcr" on a rival car and "HIAS" for Haas (00:34), "NtCISHIRY" on
  hoardings (00:39). Her own COUNT/BANS ("zero readable text") did not stop it in the generated race shots.
  The bull is heavy CG-fur-looking at full frame (00:36–00:40); fine as fantasy, not as filmed.
- Real trademarks (Red Bull, Honda, Oracle, Mobil 1, Haas, Pirelli-like tyres) appear without licence; she made it as a
  spec piece. Kept as a method; whether it is used is decided per job by the holding (CEO, 2026-12-03).

### CLAIM ONLY
- "$1M commercial" / "$50,000 production look" / "one evening" — no cost total legible.
- "saved me over $100 just in failed generations" (14:21) — no count shown.
- "Seedance 2.5 is far the absolute best video model… for action scenes" (09:28) — no comparison.

### Skill-ready lines (kaye)
1. Write every asset prompt in the five-part skeleton FORMAT / ONE TRICK / N RULES with failure clauses /
   COUNT (zeros included) / BANS by inversion category (06:06–07:10).
2. Character wardrobe sheet = headless front + headless back + three-quarter portrait + accessory macro, on
   white, identity from 2 photos, reference order fixed (05:53).
3. Product or vehicle: unbranded three-view first, then a livery/label pass that may change only surface
   graphics ("The finished image remains the original sheet with only its livery changed") (06:56).
4. A standing "optical block" appended to every location prompt (anamorphic character, aspect, what lens
   artefacts are banned) (07:35).
5. Ask the LLM to research the real look and how a reference film was shot and graded (07:35).
6. Corrections become numbered rules tagged "THIS IS A CORRECTION" with a failure clause (10:16).
7. Camera and expression mistakes are listed as inversions too — the acting is specified by what it must
   not do ("eyes snapping open instead of opening slowly") (13:49).
8. For speed and physics a 3D primitive render is the reference video; the prompt says camera and physics
   must match it identically (13:40).

---
## 3. Jack Vs. AI — "How to Make Studio-Quality AI Commercials in 4K (Full Guide)"

- URL https://www.youtube.com/watch?v=7FjbGrBvKnQ · channel Jack Vs. AI (@JackVsAI; "over a decade creating
  visual effects for many of the biggest brands") · uploaded 2026-11-21 · 16:20 · 45,230 views on 2026-12-03.
- Sponsor and generation host: Higgsfield (not evaluated). His prompt skill "Cinematic Prompt Engine.md" is
  behind his Skool sign-up — **not opened**.
- The spot: "grove", a grocery-delivery app, Christmas-morning supermarket stampede (~65 s, 00:00–01:06).

### What was done (evidence statement)
- Transcript read in full. 200 scene-cut frames extracted; sheets 1–5 (the spot and the intro, 00:00–02:36)
  read; the rest of the video (02:30–15:20) was covered instead by 1 fps sampling (770 frames, 455 after
  de-duplication) read as four index sheets (`sharp/jack/idx0-3.jpg`) — every scene change in that span is in
  them — plus 12 full frames and crops of prompts, sheets, settings and the Premiere timeline.

### Topic map
| Time | Topic |
|---|---|
| 00:00–01:06 | The spot |
| 01:07–02:30 | Intro; stages: image generation → video generation → edit; "I'll show you when things go wrong" |
| 02:30–03:13 | Idea and script first: "the best ones don't come from ChatGPT or Claude"; a "Director's checklist" graphic: The story · Characters · Props · Locations; "write some kind of script that includes details like performance, lighting, and camera angles" |
| 03:13–06:20 | The cast: Claude + skill → character sheet prompt → Seedream 5.5; alternate dishevelled sheet; whole cast; two location plates; brand and app assets |
| 06:20–12:30 | Video: Claude writes a 30 s Seedance 2.5 prompt per scene; Draft 480p; fixes in the location still and the prompt; final at high resolution; text avoidance |
| 12:30–15:10 | Edit: trim dead space; music timed to the action, cut by a door slam; continuity insert via edited frame + 5 s generation; adjustment layer with sharpening and grain; audio unlinked and crossfaded |

### The method, stage by stage, as on the screen
**Script first.** The "Director's checklist" (02:45, seen as a graphic) — story, characters, props,
locations — and a written script with performance, lighting and camera per scene. The script's scene text is
later pasted into Claude verbatim (06:30).

**Character sheet (03:30–05:20).**
- Claude chat titled "Jack character sheet prompt", model **Opus 5.5 · Medium · Manual**, with the skill file
  `Cinematic Prompt Engine.md` and two selfies attached (three-quarter left and three-quarter right). His
  message (03:48, read): "Use the attached .md file to write a character sheet prompt for this man.
  Description below... Jack; bearded, in his mid-thirties, wearing a grey fisherman's beanie, rounded
  rectangular glasses, and a black puffer jacket, blue baggy jeans, dark trainers. Ensure all of his clothes
  are unbranded."
- The prompt (03:52, read): "[VIEW 1 — …] …character's costume and body, standing straight-on, arms slightly
  away from the sides. Full body visible from neck to feet — no head, the costume shown as if worn on an
  invisible/absent head. Focus on how the black puffer jacket, baggy blue jeans and dark trainers hang, layer,
  and fit. [VIEW 2 — FULL BODY, REAR] Full-body rear view of the same character, directly from behind,
  standing in the same neutral pose. Full body visible head to feet, including the back of the head, and the
  rear of every garment. The rear of the grey fisherman's beanie is visible, its folded cuff sitting just
  above the ears, with short faded hair showing at the nape of the neck. [VIEW 3 — SLIGHT 3/4 EXTREME
  CLOSE-UP] Extreme close-up of the head in a slight three-quarter view, turned only about 20 degrees from
  camera, halfway between straight-on and a full three-quarter view. Both eyes are fully visible, the far
  cheek and far side of the face are still clearly visible, and the near side of the face reads slightly
  larger. The entire head, face and hair fill the frame, from the top of the hair to the chin, with nothing
  cropped. Sharp, detailed focus on facial features, expression range and realistic skin texture, with
  individual hair fibres, skin pores and fine natural texture clearly visible. Character: Using the attached
  references — the same man, same face, same full auburn-toned beard, same thin gold wire-frame glasses. Jack
  is a man in his mid-thirties, about six feet tall, slim, average build, with fair skin, dark brown eyes, a
  strong straight nose and a defined brow… All clothing is completely plain and unbranded: no logos, labels,
  tags, patches or printed text on any garment or shoe. Style: Photoreal live-action. True-to-life
  proportions, natural skin texture, real fabric weave and wear. Lighting & presentation: Clean, even studio
  lighting — soft key light from the upper left, gentle fill from the right. Consistent character identity,
  proportions, and costume details across all three views. Even, neutral grey seamless backdrop.
  Constraints: No text, no watermarks, no [extr]a figures, no background environment."
- Generation (04:15): **Seedream 5.5 · 2K · 16:9 · Auto · batch 1/4 raised to 2**, the two selfies as
  references. Result (04:35, read): three panels on grey — headless front full body, rear full body with
  head, large 20° three-quarter head close-up with pores and beard hairs visible.
- **Wardrobe/condition state** (04:57–05:18): the first sheet is given back to Claude for "an edit prompt
  that will make me look a little bit worse for wear"; run in Seedream 5.5 with the first sheet as the
  reference. Result (05:21, seen): same three-view layout; jacket half off one shoulder, white T-shirt
  showing, hair escaping the beanie, flushed cheeks. Used for the final scene only.
- **Whole cast** (05:33, seen in his library): every speaking part and every featured shopper has a
  three-view sheet in the same layout — the Sikh grandfather, the girl in the reindeer hat, the woman in the
  pink coat, the two shop workers, the elderly woman in the burgundy beret, etc. (about 30 tiles on one
  screen). The cast is diverse by design and in the prompt ("stressed British shoppers of all ages and
  races").
- **Locations** (05:39–05:50, read on the info panels, Seedream 5.5, 2720×1536, created "November 17, 2026"):
  (1) "Inside a British supermarket just before opening on a freezing winter morning at Christmas time,
  looking out through the main entrance. The camera stands inside the shop facing the entrance straight-on,
  centred on the doors at eye level…"; (2) "Inside a generic British supermarket just before opening on a
  winter morning at Christmas time, completely empty. The camera is high up near the ceiling, about five
  metres above the floor, looking down at a three-quarter angle, about 45 degrees across the front of the
  store…".
- **Brand assets** (05:50–06:00): logo card "grove" on green, end card "Keep it simple, keep it grove", and a
  phone app screen ("Christmas delivered", a basket photo, a green basket button) — generated clean, later
  attached so the model composites them rather than invents them.

**Video (06:20–12:30).**
- Claude (same chat) gets the scene's script text and the relevant images. Its reply (07:00, read): "I've
  written all six of your beats as a 30-second Seedance 2.5 prompt in seven shots, because the opening
  exterior is split into a wide of the crowd and a closer shot of Jack. The image tags assume this
  attachment order: 1 is the doors plate, 2 is Gary, 3 is the teenage worker and 4 is Jack." The prompt,
  titled "VIDEO PROMPT: Scene 1 — Opening the doors, 30s (v1)":
  "CAST & WORLD · CHARACTERS · @[Image 4](image_4) is Jack. @[Image 3](image_3) is the teenage worker.
  @[Image 2](image_2) is Gary, the older worker in the Santa hat. Gary appears in shot 4 only. The crowd is a
  large huddle of stressed British shoppers of all ages and races, bundled in thick winter coats, puffers,
  hats, scarves and gloves. · LOCATIONS · @[Image 1](image_1) is the shop entrance: glass double doors with
  long steel pull handles, frosted corners and Christmas decorations, seen from inside. Environment reference
  only. · AUDIO · Diegetic sound only — realistic, high-fidelity foley and natural ambience. No music, no
  score, no soundtrack. · **CONTINUITY LOCKS** · Early winter dawn. Outside: cold blue-grey light, a wet car
  park, fine sleet, orange streetlights, everyone's breath hanging in clouds. Inside: bright warm-white strip
  lights, red and gold tinsel, hanging baubles, frost in the corners of the glass. The doors stay closed and
  locked until shot 6, then swing inward. Jack's black puffer stays zipped, and his grey fisherman's beanie,
  gold wire-frame glasses and full auburn-toned beard are visible in every shot he appears in. Jack is cold
  but calm in shots 1 and 2; only in shot 7 is he shocked. The teenage worker holds the bundle of keys in his
  right hand from shot 3 to shot 5. Inside, Gary is off-screen to the right of the teenage worker: in shot 3
  the teenage worker looks off to the right of frame, in shot 4 Gary looks off to the left of frame, and in
  shot 5 the doors are on the left of frame and the teenage worker on the right. The crowd's muffled murmur
  through the glass is heard in shots 3 to 5, growing louder nearer the doors. Only the teenage worker makes a
  vocal sound, [in s]hot 6. · [00:00 - 00:04] Wide, 35mm anamorphic, eye-level, slow dolly push, exterior —
  …" (timecoded shots follow). A collapsed Claude step above it reads "Count characters in the draft video
  prompt" — the skill checks prompt length.
- Settings (07:20, read): **Model Seedance 2.5 Draft · Duration 15s → set to 30.0s · Quality 480p · 16:9**;
  the draft result panel offers "GENERATE IN 1080P ✦ 480" (credits) and "Rerun" (09:50, read). He says "4K"
  throughout; the button on screen reads 1080P — the 4K step is not shown.
- **Draft review and fixes** (07:59–10:44, seen): problems named in the draft — the doors slide open though
  they have pull handles; the crowd is too small; snow on the indoor worker's shoes; the name tag and
  branding on the uniform ("Seedance 2.5 really struggles with text"); a cigarette counter in shot (would
  not pass broadcast rules). Fixes: **the location still is edited** in Seedream 5.5 to remove the door
  handles (so sliding doors make sense) and becomes the new location reference; the rest go into the prompt
  via Claude, with a new idea (shoppers banging on the glass "like zombies"). Second draft: "all of those
  tweaks have been applied". Then high resolution.
- **Text avoidance by design** (12:06): branded products are "either really out of focus or so far from the
  camera that we can't see any detail"; the end title and the phone UI are supplied as reference images.
- The end-scene prompt revision (seen at 14:40) shows Claude's "What changed" list ("Shot 6: Light snow
  drifts through the whole frame and catches the streetlights, but every flake melts on contact… there's no
  white on the ground. Locks: These repeat the snowing-but-not-settling rule for shot 6… The title: The snow
  drifts behind and around it, so the title stays readable") and "Notes" ("If the ground turns white: Models
  tend to equate snow with a white ground. If that happens, add 'rain-soaked tarmac, as after a shower' to
  shot 6"). Style footer of that prompt: "…anamorphic lenses: oval bokeh, gentle horizontal flares from the
  streetlights, slightly soft frame edges, fine film grain and soft halation around highlights. Natural,
  true-to-life skin texture and motion, a restrained grade with soft, cool early-morning daylight, consistent
  in every interior shot, and deep but not crushed blacks. The end title stays clean and flat, untouched by
  grain or flare."

**Edit (12:30–15:10), Premiere Pro, project "CHRISTMAS CHAOS"** (bins: RECORDINGS, TEMPLATES, AI REALISM;
clips named `hf_20261117_143108_…`).
- Trim the model's dead time: "cut into the shot a touch later so the action feels more natural" (12:47).
- Music hit-synced to the crowd rush; a car-door slam cuts the music to silence — the calm then belongs to the
  app (13:07–13:49).
- **Continuity insert** (13:49–14:32, seen side by side "new shot / existing shot"): Jack was at the front of
  the queue and then further back; he exported the frame he liked, edited it in Seedream 5.5 (arms folded,
  repositioned), had Claude write a 5-second prompt, generated it in Seedance 2.5 and dropped it in.
- Finish: an **Adjustment Layer across the whole timeline** (V4, seen at 14:52) with sharpening and "pretty
  heavy film grain… sells the idea that this was shot on a real camera" (values not shown); audio unlinked
  from each generation and crossfaded (a fade of 00:00:00:11 visible) "to avoid any nasty pops or clicks".

### What the screen shows that the transcript did not say
1. The sheet layout and its reasoning in the prompt: headless front (no competing face), rear with head
   (hair and hat from behind), and a **20° three-quarter extreme close-up** chosen so both eyes and the far
   cheek stay visible.
2. A **CONTINUITY LOCKS** block that fixes state per shot (doors locked until shot 6; keys in right hand
   shots 3–5; who is calm when) and **screen direction and eyelines per shot** (who is off-screen left or
   right, who looks which way) — the multi-person continuity tool.
3. Image tags bind to the **attachment order**, stated by Claude ("1 is the doors plate, 2 is Gary…").
4. A whole extras cast each with its own sheet.
5. Claude returns a "What changed" log and a pre-emptive "Notes" section of likely model failures and
   their fixes with each revision.
6. Quality button reads 1080P, not 4K.

### Reference sheets in detail — Jack
| Sheet | Layout | Background | Labels | Made with | Passed how |
|---|---|---|---|---|---|
| Character | VIEW 1 headless front full body · VIEW 2 rear full body with head · VIEW 3 20° three-quarter extreme head close-up | even neutral grey seamless; key upper left, fill right | none on image | Seedream 5.5, 2K, 16:9, 2 per run; 2 selfies as identity refs | `@[Image n](image_n)` in CAST & WORLD, order stated |
| Condition/wardrobe state | same layout, edited from the clean sheet ("worse for wear") | grey | none | Seedream 5.5 edit with sheet as ref | for the scene where the state applies |
| Extras | the same three-view layout per extra | grey | none | Seedream 5.5 | per scene |
| Location | single plate per camera set-up: entrance straight-on at eye level; store from 5 m high at 45° | — | — | Seedream 5.5, 2720×1536 | "Environment reference only" |
| Location revision | the plate edited (door handles removed) | — | — | Seedream 5.5 edit | replaces the plate |
| Brand | logo card, end card, app screen | — | — | Seedream 5.5 | attached to the scene that shows them |

### Takes and selection
Per scene: one 480p draft (30 s), fixes, one more draft, one high-resolution generation; individual
continuity fixes by a 5 s insert. No take counts beyond this are shown.

### Evidence as seen — would it pass as filmed?
- Faces are the strongest of the four makers: the teenage worker with braces (00:26), Gary in the Santa hat
  (00:12, 00:32), Jack in the queue (00:40) read as real people with real skin, ruddy cheeks, stubble; the
  British-supermarket light is right (cool strip lights, tinsel, frost).
- Performance is broad comedy (stampede, fire extinguisher), so exaggeration reads as intent. The crowd
  through the glass (00:19) and the tug-of-war over a turkey (00:35) hold up at full size.
- Seams: the app screen in the car (00:56) carries soft, half-legible text ("Christmas delivered" garbled in
  motion); product shelves are deliberately unreadable; the fisheye trolley-into-presents shot (00:46) and
  the extinguisher shot (00:48) look generated (over-clean smoke, sliding bodies).

### CLAIM ONLY
- "could cost traditional studios over $300,000"; "a couple of days".
- "4K" output — the screen shows a 1080P button.

### Skill-ready lines (Jack)
1. Script with performance, lighting and camera per scene before any prompt; a Director's checklist (story,
   characters, props, locations) (02:30–03:13).
2. Three-view sheet: headless front / rear with head / 20° three-quarter extreme close-up, plain grey, no
   text; all clothing unbranded (03:52).
3. Condition/wardrobe states made by editing the clean sheet, never by re-generating the person (04:57).
4. Every extra who reads on screen gets a sheet (05:33).
5. Video prompt blocks: CAST & WORLD (tags bound to attachment order) · LOCATIONS ("Environment reference
   only") · AUDIO (diegetic only) · CONTINUITY LOCKS (state, props in which hand, emotional state per shot,
   screen direction and eyelines per shot, who makes sound when) · timecoded shots (07:00).
6. Fix the world, not the prompt, when the model's physics disagrees with the set (remove the handles) (08:21).
7. Remove text from the world (name tags, branding) and keep products out of focus; supply real brand
   assets as references (09:04, 12:06).
8. In the edit, cut into each generated shot late to remove dead air (12:47).
9. Continuity patch = edited still + 5 s generation (13:49).
10. Whole-timeline adjustment layer: sharpen + grain (14:52).

---
## 4. Lume Media — "Claude + Seedance Made 2 AI Films With 26 Million Views (Full Workflow)"

- URL https://www.youtube.com/watch?v=KqRQEx8jbq4 · channel Lume Media (@lume-ai-yt) · uploaded 2026-11-24 ·
  14:51 · 77,777 views on 2026-12-03. Presenter (the Claude account greets "Dennis") of the team behind the
  film channel "Lumz Cinema" (on-screen spelling; spoken "Loom Cinema"). Films, not ads — but the most
  complete consistency system of the four. Their prompts and agents sit behind "School by Lume" on Skool —
  **not opened** (sign-up gate). Dreamina's Black Friday mention (10:59) is an ad read.
- Films referred to (on-screen YouTube tiles, 00:16–00:17): "A Soldier Gave Birth to an Alien — 48 Hours
  Later, Her Baby Was 8 Years Old | Survival…" (11M, 36:57) and "A Soldier Became Father to an Alien Child —
  Now They Must Survive Something Worse…" (15M, 36:11); counters on screen "15,560,441 views" and
  "11,658,786 views".

### What was done (evidence statement)
- Transcript read in full. 109 scene-cut frames on 10 sheets (sheets 1–5 read: the film montage 00:00–03:15);
  the explanation passages 00:16–02:00, 03:40–06:40, 07:10–10:40 and 10:20–14:20 sampled at 1 fps (715 frames,
  291 after de-duplication) and read as three index sheets (`sharp/lume/idx0-2.jpg`), plus 15 full frames
  and crops of every sheet, the creature scale sheets, the illustrated generation screens and the dialogue
  scene. Film excerpts were judged from the frames, not by playing them.
- Most "screens" in this video are **designed motion-graphics illustrations** of their tools (a stylised
  "Seedance 2.5 · video generation" panel, a stylised Claude sidebar), not screen recordings; marked as such.

### Topic map
| Time | Topic |
|---|---|
| 00:00–01:24 | Film montage; 26M views; "we tried to make a film fully automatic… expensive and it looked bad"; >$1,000 per film; up to 40% thrown away |
| 01:24–03:45 | Step 1 — idea: the screenwriter works with Claude on "what people actually want to watch right now"; Claude offers, she picks and rewrites; the script carries notes for the makers ("don't hold back on her emotion here") |
| 03:45–06:40 | Step 2 — more than a hundred sheets: what a sheet is; per costume state, per pregnancy/age state, per creature, per prop, per location part, per time state |
| 06:40–07:11 | Community ad |
| 07:11–08:29 | Step 3 — Claude as agents with one job each + skills written from their mistakes; full automation failed |
| 08:29–09:44 | Step 4 — Seedance 2.5 on Dreamina; up to 30 references called by name; multi-shot; last frame → next first frame, "not always… it's the director" |
| 09:44–10:29 | Step 5 — voices and lip sync from Seedance; invented language; the "underwater" voice failure |
| 10:29–11:33 | Step 6 — cost: 720p at 21–24 cents/s; 1080p for some scenes; 30–40% waste; Claude Max $200/month each; 5–7 days; five AI creators + a screenwriter + a director |
| 11:33–11:51 | Step 7 — edit in Premiere, Artlist music and SFX, Topaz to 4K |
| 11:51–12:35 | Three costly mistakes |
| 12:35–13:40 | Why two films out of many hit: characters, story fit, the opening hook, fighting artefacts, cuts |
| 13:40–14:51 | One person can do it: start with 3 minutes, one character, one location |

### The method, stage by stage, as on the screen
**Idea and script.** A designed Claude sidebar (07:15–08:00, illustration) shows how work is organised:
Projects "Lumz Cinema", "Screenwriting", "AI Films", "Character sheets", "Seedance prompts"; chats "The Mother
— production", "The Mother — notes pass", "What people want to watch?", "Witch — twist v3", "Giants: act 2
beats", "Eira — backstory", "Cold open ideas", "Retention notes", "Mark — dialogue pass", "Baby scene beats",
"Ending options". The structure: audience research → twist versions → act beats → character backstory →
dialogue pass → notes pass → production chat per film. A contrast graphic (01:50) shows the rejected way: one
"AI Video Generator" box with "epic movie, giant monster attacks city, cinematic, 4k, ultra realistic,
emotional, hollywood, masterpiece, 36 minutes, plot twist, best quality" → four broken outputs.

**Sheets (03:45–06:40) — what is on them, as seen:**
- **"What is a character sheet?" (04:27, Mark, winter jacket):** one wide image on white — a chest-up
  **front close-up** on the left (≈ 30% of the width), then four full-body views: **front, right profile, left
  profile, back**; same lighting; costume details visible (U.S. ARMY tape, flag patch, dog tags, wrist
  bands). The input bar beneath reads "Mark walks into|" with the model chip **"Nano Banana Pro"** (they say
  "Google Flow with the Nano Banana model").
- **Costume/body state:** "Mark · no jacket — old scars → a new sheet" (04:47): a front close-up, a shirtless
  full body, and a **macro of the scarred shoulder**.
- **Story states of one character:** "Eira — under layers of fur" (hooded figure, fur cloak views + face
  close-ups) and "Pregnant" (face close-ups + full-body pregnant in fur) (05:00); later "mother with a baby".
- **Baby:** "Teren · the baby — huge violet eyes" (05:08): large face close-up, profile, and the baby wrapped
  in a blanket.
- **Creatures with a scale reference (05:15, read):** side view on white with a **grey human silhouette and a
  metre ruler** along the bottom; caption on the sheet "THE CUB – shoulder height 1.4 m, body length 2.8 m";
  front and three-quarter views and a head close-up at the right. "Their giant mother — 6 m tall": the same
  layout with "THE MOTHER – shoulder height 3.5 m, total height 5.4 m, body length 8 m" and a vertical metre
  scale. This sheet type fixes size relative to the actor.
- **Props:** "Heater — glows red", "Rescue beacon — blinking light", "Medical device — unfolds like a
  transformer" (05:25): each a product-style sheet on grey with several views, close-ups of the working
  part (glowing element, lit LED), and for the device its unfolded states.
- **Locations by part:** "The cave — each part gets its own sheet" (05:35): one sheet with several panels —
  the entrance, the far wall, the spring (glowing water) — and later "the cave a month later" (plants drying
  on walls) as a new sheet.
- **Ages:** second film — "Amber · born", "Eight years old — two days later", "Thirteen" (06:05): each a
  sheet (face close-ups front/three-quarter + full-body front/side/back), and "Mark's sweater — has to match
  too" as its own garment sheet (06:15), so the 8-year-old wears the same sweater.
- Rule as spoken (06:20): "every detail that appears in the film needs a sheet. And if it doesn't have one,
  the AI will invent it, and it will invent it differently every single time." Count: "more than a hundred"
  per film (on-screen counter 20 → "100+", 04:35).

**Agents (07:11–08:29).** "An agent is Claude with one job and its own rules": one reads the script and
breaks it into scenes; one writes sheet prompts; one writes Seedance prompts. "A skill is a manual Claude
reads before it starts a task… we wrote those manuals from our own mistakes." On screen (07:44, illustration):
a "Fully automatic" toggle switched off. "Somebody has to look at every single shot and say no again."

**Generation (08:29–09:44).** Seedance 2.5 on Dreamina. The illustrated panel (08:46): "REFERENCES" slots
and a prompt with name tags — "Night, ice cave. @Mark sweeps the flashlight across @CaveEntrance. @Eira
presses into the far wall, a sharp stone in both hands. The @Heater glows red on the floor. Slow push-in, 35
mm, cold blue light." · 10 s · 16:9 · 1080p. Multi-shot: one generation returns several shots of one scene.
Continuation (09:15, illustration "Scene 14 · 00:36 · Gen 1 · 10 s", "START FRAME — drop an image", "Mark
walks deeper into the cave. The flashlight finds the far wall."): last frame of generation N → first frame of
N+1, unless the director decides to start fresh.

**Voices (09:44–10:29).** Lines written in the prompt; Seedance generates voice and lip movement, including
an invented language for Eira. Failure: "as if the character is talking underwater… you can't repair that in
the edit. The only fix is to generate the shot again."

**Cost and team (10:29–11:33).** Mostly 720p, "between 21 and 24 cents per second" on Dreamina; some scenes
1080p; 30–40% discarded; "more than a thousand dollars in generation alone" per 36-minute film; Claude Max
$200/month per person; Google Flow subscription not counted; 5–7 days; five AI creators, a screenwriter, a
director (on-screen graphic of 7 person icons, 11:20).

**Edit and finish (11:33).** Premiere Pro; Artlist music and SFX; Topaz upscale of the whole film to 4K —
"cheaper to generate small and then you upscale later." (13:33: "Seedance now has a 4K mode, so we'll test
it soon".)

### What the screen shows that the transcript did not say
1. The **sheet layout** (front face close-up + front/right/left/back full body on white) and that the
   model is Nano Banana **Pro**.
2. **Creature sheets carry a human silhouette and a metric ruler with written dimensions** — the size lock
   that the transcript never mentions.
3. A **damage/condition macro** on the no-jacket sheet (the scar close-up).
4. **Props show their working state** (glowing, blinking, unfolded) on the sheet.
5. The location sheet is **one image with panels per area** of the same cave.
6. Their Claude workspace is organised as projects per function (screenwriting, sheets, Seedance prompts)
   and chats per film task — the "agents" are this structure plus skills (illustration).

### Reference sheets in detail — Lume
| Sheet kind | Layout (seen) | Background | Labels on sheet | Made with | Named / passed |
|---|---|---|---|---|---|
| Hero (per costume state) | front chest-up close-up + full body front, right, left, back | white | none | Nano Banana Pro in Google Flow, prompt by the sheet agent | `@Mark` etc., called by name in the Seedance prompt, up to 30 refs |
| Body/condition state | close-up + full body + macro of the detail (scars) | white | none | same | new named sheet |
| Story/age state | face close-ups + full-body views per state (hidden in fur, pregnant, mother; born, 8, 13) | white/grey | none | same | one name per state |
| Creature | side view with grey human silhouette and metre ruler + front, three-quarter, head close-up | white | dimension caption ("THE CUB – shoulder height 1.4 m, body length 2.8 m") | same | `@…` |
| Prop | product views + working-state close-ups | grey | none | same | `@Heater` |
| Garment | the garment alone, front/back | grey | none | same | — |
| Location | one image, panels per area (entrance, far wall, spring); a "month later" variant | — | none | same | `@CaveEntrance` |

### Takes and selection
Multi-shot generations per scene; a director decides continuation vs fresh start; 30–40% of generated
seconds discarded; any voice artefact means a full regeneration. No per-shot take counts given.

### Evidence as seen — would it pass as filmed?
- Identity holds across the film: Mark's face in the sheet (04:27) matches the crash, cave and fireside
  frames (00:07, 02:49, 09:50–10:20).
- The fireside two-shot (09:46, Mark and Eira across a glowing heater) and Mark's close-ups (09:58, 10:12)
  read as a polished streaming-series still — but skin is smooth and glossy, the beard is soft, and the
  lighting is flawless in a way a cave is not; at full size they look generated, not filmed. Eira reads as
  prosthetic make-up, which helps.
- Expression range is wide (fear, smile, crying in the second film), but faces are "AI-handsome" — the plastic
  quality the CEO rejects shows here more than in Jack's or Lundström's frames.
- Spectacle shots (giants in New York, 00:03–00:08) look like VFX plates; acceptable for genre, not for
  "filmed with real people".

### CLAIM ONLY
- 26M views and $1,000+ per film are shown as counters and graphics, not as invoices.
- "Sounds perfect" for the invented-language voice — not judged (audio not listened to).

### Skill-ready lines (Lume)
1. Inventory every recurring thing in the script and give each its own sheet: character per costume, body,
   story and age state; creature; prop with working state; garment; location per area; location per time
   state (03:45–06:20).
2. Creature and large-prop sheets carry a human silhouette and a ruler with written dimensions (05:15).
3. Detail macros on the sheet for anything that must persist (scars, eyes, devices) (04:47, 05:08).
4. Separate LLM roles: script → scenes; scenes → sheet prompts; scenes → video prompts; each with a skill
   written from failures; a human rejects shots (07:11–08:18).
5. References called by name in the prompt; multi-shot per scene; last frame → next first frame only when
   the director says so (08:46–09:39).
6. Native voice and lip sync from the video model; budget re-generations for voice artefacts (09:44).
7. Generate at 720p, upscale the locked edit to 4K (10:29, 11:33).
8. Budget 30–40% waste (11:51).

---
# PART 2 — four channel picks, watched with the picture

## Which four, and why these and not the others
Candidates were the last sections of `watch/kieft/METHOD.md` (Dan Kieft, 13 uploads) and
`watch/h3-luma/METHOD.md` (The AI Brief, 11; AI Savvy, 3). Chosen for a studio whose films must read as
filmed with real people:
1. **Kieft — Zo8KaTs0l6k "How I Make Ultra Realistic AI Videos using Seedance 2.5"** — the only pick whose
   whole subject is realism of people (imperfection, dialogue, camera, sound, edit); the CEO's plastic-skin
   complaint is its topic.
2. **Kieft — FJfMTvZvX7w "Seedance 2.5 Transforms iPhone Footage into Cinematic AI Videos"** — a filmed human
   performance as the motion source: the most direct route to "human movements must be human".
3. **The AI Brief — wd5J-fDh3wM "H3 Cinematic LoRA vs Base MiniMax H3, Same Prompt, 14 Videos"** — the only
   same-prompt before/after test on either list, on a LoRA built against "plastic look, over-sharpening,
   harsh light", on the local open-weights model class we run ourselves.
4. **The AI Brief — pj6UU2LiUfc "Can MiniMax H3 Keep Multiple Characters and Their Voices Consistent?"** — two
   or more people talking with consistent voices: the CEO's dialogue case, with a public workflow.
Not chosen: jeMl0OSwDss (already watched by the first wave); kGku3TTiYO8 and sMNjQ2Gks_4 (ad courses whose
ground — product sheets, draft-then-final — is covered more deeply by Part 1's four full ad workflows);
2hJsvDSPWYM (same subject as Zo8K, older and shorter on screen); xUdKBqP81k8 and jZJjop9VsxQ (avatar clone and
influencer consistency: talking-head UGC, narrower than pick 4); KKfaBVM3Jdg, OBZT227BVUU, 7GWd4PV3hoA,
EXelr2nagZ0, miIDu04N7_4 (cost, prompting, camera vocabulary, model shoot-out, older Blender previs — process
or model-choice, not realism of people); the H3 checkpoint comparisons jKbhJykRoc4, gF9QEfGKR4s, 1x5CmHzce9E,
BsZHh2Aa2fM, YQp50HeZyX0 (model-news); lXSSCwC34Uw (face lock, but titled NSFW and narrower than pick 4);
TY8bAoM9jWc (long multi-scene — partly covered by pick 4's loop); GQNRNhn_xis (Higgsfield-centred UGC pitch);
gAm3_1Q3eLU and OCvTf34RlAk (free motion control and Krea stills — weaker than pick 2); the three AI Savvy
uploads (video editing and VFX on footage; topic of T4pt7BCAubA not verifiable from its title).

The four were watched by two forks of this hand with the same tools and rules; their full write-ups follow
unchanged (sources: `part2-kieft.md`, `part2-aibrief.md`).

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

---

# Part 2 — The AI Brief: two picks watched with the picture

Watched on 2026-12-03 by a fork of the breakdowns hand. Both videos come from The AI Brief (@TheAIBriefYT20).
The first-wave file `../h3-luma/METHOD.md` (part A) already covers this channel's earlier "MiniMax H3 on Steroids" video. That video's graph used the Singularity checkpoint, the LMS and Realism-People LoRAs, a dual sampler and a latent upscaler. Part A also established the structured H3 prompt format (`subject_definitions / summary / retention_analysis / detailed_description / overall_soundscape / non_diegetic_music`, with speech written as `<d>[English] … </d>`). Neither of those is repeated here. Only what is new is written.

---

### H3 Cinematic LoRA vs Base MiniMax H3, Same Prompt, 14 Videos (bf16) (wd5J-fDh3wM, 14:31, 2026-11-11, 7,958 views on 2026-12-03)

URL: https://www.youtube.com/watch?v=wd5J-fDh3wM. The video says it is a paid partnership with RunningHub (on screen at 00:51: "Paid partnership with RunningHub · ✓ EVERYTHING YOU'LL SEE, I ACTUALLY RAN THERE"). The pitch was skipped. Only the setup and the results were kept.

#### What was done (evidence statement)
- **Transcript:** the YouTube `en-orig` auto-captions were read in full. File: `transcripts/wd5J-fDh3wM.txt`.
- **Scene cuts:** 157 cut frames on 14 sheets (`frames/wd5J-fDh3wM-cuts/`), every sheet read.
- **1 fps:** frames from 01:36 to 12:24, covering all seven tests and both models, on 14 sheets (`frames/wd5J-1fps/`), every sheet read.
- **Sharp frames of the prompts:** the prompt card of every test was fetched again from the highest-bitrate 1080p stream (format 270; YouTube has nothing above 1080p for this video), as `video/wd5J-hq-*.mp4`. Crops were read at full size: 4–5 per test, 29 in all (`sharp/wd5J/p1`, `s198`, `s285`, `s360`, `s475`, `s558`, `s647`).
- **Other sharp frames:** the reference-picture panels (`sharp/wd5J/refs.jpg`); the RunningHub graph, the model page and the task list (`sharp/wd5J/s775/f10, f25, f29, f33, f47r`).
- **Face comparisons:** base and cinematic crops placed side by side at full resolution for tests 1, 2, 3 and 4 (`sharp/wd5J/pairs/`).
- **Sound:** not listened to. Speech was judged from the transcript and from the creator's own on-screen verdicts.

#### Topic map (timestamps)
| Time | Content |
|---|---|
| 00:00–00:20 | Teasers: mascara bridesmaid, puddle splash, wig on fire, camel at the lens, boxer, detective. Each is shown as a split screen of the two models. |
| 00:22–00:42 | Why he did not run it at home: "each one is like 20 gigs. On my 16 gig card, one 15-second clip takes about 25 minutes". Over the speech, a list of new model files "≈20 GB each" (h3_merge_of_a_merge_v3, h3_skin_detail_lora, minimax_h3_ref2va_int8, h3_flex_distill_6step, h3_realism_merge_v2, h3_night_grade_lora). |
| 00:42–01:00 | RunningHub, sponsor (skipped). |
| 01:01–01:35 | The matchup card (copied in the method section below). |
| 01:36–03:04 | Test 1 "Salt & pores" (MACRO SKIN · LIP SYNC · PHYSICS). Prompt card 01:37–01:51; base 01:53–02:07; cinematic 02:09–02:23; verdict 02:24–03:01, point to cinematic. |
| 03:05–03:21 | Side note: INT8 ("what fits my 16 GB") against BF16 ("on RunningHub"), same seed, "pretty close". |
| 03:22–04:44 | Test 2 "Round twelve" (SWEAT · SHOUTED LINE · 2 PEOPLE). Card 03:22–03:34; base 03:36–03:50; cinematic 03:53–04:07; verdict, point to cinematic (0–2). |
| 04:45–06:07 | Test 3 "Mascara weather" (WET SKIN · EMOTION · GAG). Card 04:45–04:56; base 04:58–05:12; cinematic 05:14–05:28; verdict, point to base (1–2). |
| 06:08–07:34 | Test 4 "Bare bulb" (NOIR GRADE · 2 REFS · DIALOGUE). Card 06:08–06:20; base 06:22–06:36; cinematic 06:38–06:52; verdict, point to base (2–2). |
| 07:35–08:01 | Pause. Run-time bar chart ("RUN TIME PER 15 S CLIP · RUNNINGHUB LITE/PLUS · BF16 · 720P", "≈11 min each", "14 clips · ≈80 min", "My PC: ≈6 hours"), then a like/follow request. |
| 08:02–09:27 | Test 5 "Dune line" (SCALE · FLARE · CAMERA MOVE). Card 08:02–08:12; base 08:14–08:28; cinematic 08:30–08:44; point to cinematic (2–3). |
| 09:28–10:52 | Test 6 "Neon getaway" (FIRST + LAST FRAME · ACTION). Card 09:28–09:39; base 09:41–09:55; cinematic 09:57–10:11; point to cinematic (2–4 on screen). |
| 10:53–12:23 | Test 7 "Candlelight toast" (LOW LIGHT · 3 REFS · GAG). Card 10:53–11:06; base 11:08–11:22; cinematic 11:24–11:38; point to base. Final 3–4. |
| 12:24–12:58 | Final verdict: "Want the look? Run cinematic. Following a script? Base model. SINGLE SEEDS · A FIRST LOOK, NOT A BENCHMARK". |
| 12:58–13:41 | Exact setup on RunningHub: the graph, the model library page, the base-model graph, two runs at once. |
| 13:41–14:31 | Cost ("≈160 GPU min · 14 clips · LITE/PLUS tier", "≈80 min waiting · 2 runs at once", Pro Plus plan, coin balance), Gumroad, invite link (pitch, skipped). |

#### The method, stage by stage as on the screen

**1. Matchup card (01:35, copied exactly).**

| | BASE MODEL | H3 CINEMATIC |
|---|---|---|
| CHECKPOINT | Stock MiniMax H3 | Cobijada H3 hybrid |
| WEIGHTS | BF16 | Full BF16 |
| TURBO 8-STEP LORA | 0.75 | 0.75 |
| CINEMATIC LORA V2 | Off | 0.8 |

Footer: "BOTH MODELS · Same sampler · er_sde | 12 steps | 720p | 15 seconds". He says "same picture, same prompt, same seed".

**2. The graph on RunningHub (13:00, sharp frame `s775/f10.png`).** Group "1 · MODELS + LORAS". Node values copied exactly:
- `#127` **Diffusion Model (Cobijada H3 Hybrid FULL BF16)**: unet_name `Cobijada_H3_Hybrid全量BF16.safetensors` (全量 = "full"), weight_dtype `default`.
- `#145` **Turbo 8-step LoRA (Ref2V, 0.75)**: `minimax_h3_ref2v_turbo_8step_v1.0_768p_comfyui_bf16.safetensors`, strength_model `0.75`.
- `#166` **Cinematic LoRA V2 (0.8)**: lora_name `H3电影感V2.safetensors` (电影感 = "cinematic feel"), strength_model `0.80`.
- `#156 [BETA]` **Attention Backend**: att… `comfy kitchen attention`.
- `#165 [BETA]` **Sparse Attention (sol…)**: selection `sol-attn`, selection.tau `1.30`, start_percent `0.20`, end_percent `1.00`, dense_blocks (empty), min_tokens `12288`, extra_tokens `256`, si… `exact_kv_and_rows`, verbose `true`.
- `#232` **Text Encoder (Qwen3-VL 32B nvfp4)**: `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`, type `minimax`, device `default`, into `#233 frontend_only` Set_CLIP.
- `#234` **Video VAE**: `minimax_h3_video_vae_fp16.safetensors`, into `#236` Set_VIDEO_VAE.
- `#235` **Audio VAE**: `minimax_h3_audio_vae_fp32.safetensors`, into `#237` Set_AUDIO_VAE.
- **Output (13:16, `f25.png`):** Decode Video and Decode Audio (`#121`) feed SAVE VIDEO (mp4) with filename_prefix `H3RH_bf16/t7_candlelight_…`. Caption: "No red nodes · nothing to install".
- **Base graph (13:22, `f33.png`):** Diffusion Model (BASE MiniMax H3 Ref2VA pruned BF16) with unet_name `minimax_h3_ref2va_pruned_bf16.safetensors`, the same Turbo 8-step LoRA, and the Cinematic LoRA node **bypassed** (purple). Caption: "Stock H3 BF16 · same turbo LoRA".
- **Task list (13:37, `f47r.png`):** a "Live Sampling Preview" node (`#150 [BETA] KJNod…`) with max_resolution 1024, jpeg_quality 8…, suppress_default_preview, preview_fps `8`, tiny_vae `taeh3.safetensors`. Preview readout: "1024×588 · 12/12 · 41.39s/step". Tasks: "MiniMax H3 Cinematic, 2026-11-06 16:44:06, Runtime Mode: Plus, Run time: 10:58" and "MiniMax_H3_BASE_Run…, 2026-11-06 16:35:59, Run time: 11:17".
- **Not shown on screen:** the sampler node (er_sde and 12 steps appear only on the card), CFG, the seed value, the frame count, and the fps.

**3. Inputs per test.** Five tests are "keyframe completion + reference generation" from one FIRST FRAME picture (tests 1, 2, 3, 5). Test 4 is "reference generation" with two portrait references. Test 6 is "keyframe completion" with FIRST FRAME and LAST FRAME. Test 7 is "reference generation" with three references.

**4. The prompts, copied exactly from the cards.** Lines marked […] scrolled past before they were legible.

*Test 1 "Salt & pores".* `subject_definitions:` […] "weathered sun-browned skin, visible open pores across the nose and cheeks, deep crow's-feet, horizontal forehead creases, a white three-day stubble, a small healed scar on the left cheekbone, pale grey-blue eyes and chapped lips, wearing a faded yellow oilskin jacket. He is (S1), with a low, rough, salt-cracked voice. <Subject 2> is the harbour environment in <Picture 1>, dark rippling ocean water and a weathered blue wooden fishing boat, out of focus behind <Subject 1>. <Picture 1> is the first frame of [Shot 1], an extreme close-up of <Subject 1> in hard low golden-hour side light."
`summary:` "[keyframe completion + reference generation] The target video starts from <Picture 1>. A slow push-in on <Subject 1> holds on his skin in raking sunset light as sea spray drifts across his face; he mutters one tired line about forty years of fishing, and then a wet silver fish tail swings into frame from the right and slaps his cheek, leaving him blinking in deadpan silence while <Subject 2> rocks softly behind him."
`retention_analysis:` "<Picture 1> ([Shot 1] first frame): fully_preserved - the composition, three-quarter angle, golden side light and background are kept as the opening frame. <Subject 1> (appears in [Shot 1]): fully_preserved - identity, pores, wrinkles, white stubble, cheek scar, grey-blue eyes and yellow oilskin are kept. <Subject 2> (appears in [Shot 1]): fully_preserved - the dark water and blurred blue boat remain behind him."
`detailed_description:` "The target video is a photorealistic cinematic drama shot on 35mm film with an 85mm lens, warm golden-hour sunlight, deep natural shadows, fine film grain and true-to-life skin with no smoothing or retouching. [Shot 1] The shot begins from <Picture 1>: an extreme close-up of <Subject 1>, the 72-year-old fisherman, his face filling the frame from forehead to chin at a three-quarter angle facing camera left. Hard, low, amber sunlight rakes across his face from camera right, picking out every open pore on his nose and cheeks, the deep crow's-feet beside his squinting pale grey-blue eyes, the creases on his forehead and the coarse white stubble on his jaw; the far side of his face falls into soft shadow. Tiny beads of sea spray cling to the stubble and his eyelashes and glisten as they catch the light. The camera pushes in very slowly, almost imperceptibly, toward his eyes for the whole shot. Behind him <Subject 2>, the dark ocean and the out-of-focus weathered blue boat, rocks gently, and a fine mist of spray drifts through the backlight in front of his face. He blinks slowly, a single drop runs from his eyebrow down along the scar on his left cheekbone, and his chapped lips part. <Subject 1> (S1) mutters quietly in his low, rough, salt-cracked voice, without looking at the camera, <d>[English] Forty years... and the fish still wins. </d> He exhales through his nose and his cheeks soften with a faint tired smile, the skin around his eyes folding into dense wrinkles. Two seconds later, a large wet silver fish tail swings into frame from the right edge and slaps flat against his right cheek with a loud wet smack, flicking a spray of water droplets across his skin and stubble that sparkle in the sunlight. His head turns only slightly with the hit, his eyes close and then open again, and he stares ahead in total deadpan silence, water dripping off his nose, while the fish tail slides back out of frame and the push-in continues to the final frame."
`overall_soundscape:` "Gentle waves lapping against a wooden hull, a creaking mooring rope, distant gulls and a light sea breeze continue throughout; a loud wet slap and a scatter of droplets land on the fish-tail hit."
`non_diegetic_music:` "[…] sparse, warm solo cello at a slow tempo, holding long notes under the line and [… clap…]"

*Test 2 "Round twelve".* `subject_definitions:` "<Subject 1> is the boxer in <Picture 1>, a 28-year-old heavyweight with a shaved head and dark brown skin glistening with sweat, a swollen purple bruise under his right eye, red gloves and black trunks, slumped on a small corner stool. <Subject 2> is the cutman in <Picture 1>, a bald man with a short grey beard in a black polo shirt, holding a steel ice iron. <Subject 3> is the trainer in <Picture 1>, a wiry man in his fifties with short grey hair in a red satin jacket, leaning over the top rope. He is (S1), with a hoarse, furious, gravelly voice. <Picture 1> is the first frame of [Shot 1], a medium close shot of the three men in the corner under harsh arena light."
`summary:` "[keyframe completion + reference generation] The target video starts from <Picture 1>. In the corner between rounds, <Subject 2> works the ice iron on the swollen cheekbone of exhausted <Subject 1> while <Subject 3> screams motivation into his ear; then the video cuts to a tight close-up as <Subject 1> lifts his head, spits out water and nods, eyes suddenly sharp, as the bell rings."
`retention_analysis:` "<Picture 1> ([Shot 1] first frame): fully_preserved - the corner composition, ropes, lights and dark crowd are kept as the opening frame. <Subject 1> (appears in [Shot 1], [Shot 2]): fully_preserved - identity, shaved head, sweaty dark skin, bruise, red gloves and trunks are kept. <Subject 2> (appears in [Shot 1]): fully_preserved - bald head, grey beard, black polo and ice iron are kept. <Subject 3> (appears in [Shot 1]): fully_preserved - grey hair, red satin jacket and lean build are kept."
`detailed_description:` "The target video is a gritty photorealistic sports drama shot on 35mm film, harsh overhead tungsten arena light, deep blue-black shadows, heavy contrast and real sweating skin with strong specular highlights. [Shot 1] The shot begins from <Picture 1>: a medium close shot inside the corner of the ring. <Subject 1>, the shaved-head heavyweight, sits slumped on the stool, chest heaving, sweat streaming down his temples, neck and shoulders, every droplet catching the hard top light; the purple swelling under his right eye is tight and shiny. <Subject 2>, the bald grey-bearded cutman, presses the steel ice iron firmly against the bruise and then wipes a thumb of vaseline across the eyebrow, leaving a bright greasy sheen. <Subject 3>, the trainer in the red satin jacket, leans over the top rope right beside the boxer's ear, the veins in his neck standing out, and grips the back of his head. The camera holds handheld with small natural shakes. <Subject 3> (S1) shouts hoarsely, spit flying, <d>[English] He's tired! You're not! Hands up and go take it!</d> <Subject 1> breathes hard, eyes half closed, a drop of sweat falling from his chin onto his glove. [Shot 2] At 00:08.500, the shot cuts to a tight close-up of <Subject 1>'s face from slightly below, the arena lights flaring behind his head. Sweat beads cover his forehead and scalp, the skin texture of his cheeks and the bruise are sharp and real. A water bottle enters from the left, he takes a mouthful, swishes and spits it to the side in a spray that glitters in the light. He lifts his head, his breathing slows, his eyes open fully and lock on something off-screen across the ring, and he gives one small slow nod. A sharp boxing bell clangs off-screen and he rises out of frame toward the camera as the video ends."
`overall_soundscape:` "A loud arena crowd roars and chants in the background throughout, with the slap of the ice iron, heavy breathing, rope creaks, the water spit and a sharp bell clang near the end."
`non_diegetic_music:` "[…] and a rising synth drone at a steady tempo, building into […]"

*Test 3 "Mascara weather".* `subject_definitions:` "<Subject 1> is the woman in <Picture 1>, about 30, with wavy wet auburn hair stuck to her forehead and neck, pale freckled skin, two dark streaks of running mascara down her cheeks, wearing a soaked dusty-pink satin bridesmaid dress and holding a wilted bouquet of white peonies. She is (S1), with a soft, cracked, slightly husky voice. <Subject 2> is the night street in <Picture 1>, a broken bus-stop shelter, flooded gutter, wet asphalt, an orange sodium streetlight and a red traffic light reflected in the water. <Picture 1> is the first frame of [Shot 1], a medium shot of <Subject 1> under the shelter in heavy rain."
`summary:` "[keyframe completion + reference generation] The target video starts from <Picture 1>. <Subject 1> stands alone in the rain, looks at her ruined bouquet and starts to laugh at herself; in a closer shot her laugh turns into a defiant line, and then a city bus roars past through the flooded gutter and drenches her in a wall of dirty water, after which she stands frozen, dripping, and laughs even harder."
`retention_analysis:` "<Picture 1> ([Shot 1] first frame): fully_preserved - the composition, shelter, rain, streetlight and red reflections are kept as the opening frame. <Subject 1> (appears in [Shot 1], [Shot 2]): fully_preserved - identity, freckles, wet auburn hair, mascara streaks, pink dress and peonies are kept. <Subject 2> (appears in [Shot 1], [Shot 2]): fully_preserved - shelter, flooded gutter and street lighting are kept."
`detailed_description:` "The target video is a photorealistic indie romantic-comedy shot on 35mm film at night, warm orange sodium light against deep blue shadow, heavy visible rain, glossy wet reflections and natural skin texture with real freckles and pores. [Shot 1] The shot begins from <Picture 1>: a static medium shot of <Subject 1> standing under the broken bus shelter of <Subject 2>. Heavy rain falls in bright streaks through the streetlight, the flooded gutter at her feet shimmers with the red traffic light. Rainwater runs down her face and freckled shoulders, the two black mascara streaks trickling further down her cheeks. She lifts the wilted peonies, looks at them, and one soggy petal drops off. Her lips tremble, then a short disbelieving laugh escapes her, her shoulders shaking. [Shot 2] At 00:05.000, the shot cuts to a close-up of <Subject 1>'s face, water dripping from her eyelashes and the tip of her nose, wet hair clinging to her forehead, raindrops beading on her freckled skin, the mascara smeared under her eyes, catchlights from the streetlight in her green-brown eyes. She smiles through the tears and says in her soft, cracked voice, <d>[English] You know what? I look amazing.</d> The camera slowly pulls back to a medium shot. At about 00:10.000, a large city bus enters from the left behind her at speed, its headlights flaring, and its front wheel hits the flooded gutter, throwing a huge brown wall of water across the shelter that hits her full on from the side. Water explodes over her hair, face and dress. The bus passes out of frame to the right. She stands completely frozen, arms slightly out, water pouring off her chin and bouquet, blinking; then she bursts into loud helpless laughter as the rain keeps falling to the final frame."
`overall_soundscape:` "Constant heavy rain drumming on the shelter roof and asphalt, gutter water gurgling, a distant car horn, then a bus engine roar and a huge water splash slam at about ten seconds."
`non_diegetic_music:` "[…] melancholic acoustic guitar at a slow tempo that cuts out for the […] strum under her laugh."

*Test 4 "Bare bulb".* `subject_definitions:` "<Subject 1> is the detective from <Picture 1>, a heavy-set 55-year-old 1950s police detective with tired hooded brown eyes, a thick salt-and-pepper moustache, pockmarked cheeks with faint stubble, a loosened dark tie, rolled-up white shirt sleeves, brown suspenders, a shoulder holster and a dark fedora. He is (S1), with a slow, deep, gravelly voice. <Subject 2> is the suspect from <Picture 2>, a skinny 35-year-old 1950s con man with slicked-back black hair, a pencil-thin moustache, sharp cheekbones, light olive skin with a sheen of nervous sweat, a shiny grey suit, a loud yellow paisley tie and a red carnation. He is (S2), with a smooth, nasal, smug voice."
`summary:` "[reference generation] In a smoky 1950s interrogation room lit by one bare bulb, <Subject 1> slowly slides a cardboard box across the table toward <Subject 2> as if it holds damning evidence; the box opens to reveal glazed donuts, and <Subject 2> answers with a deadpan line before <Subject 1> takes a donut himself."
`retention_analysis:` "<Subject 1> (appears in [Shot 1], [Shot 2], [Shot 3]): fully_preserved - identity, moustache, pockmarked skin, tie, suspenders, holster and fedora are kept. <Subject 2> (appears in [Shot 1], [Shot 2], [Shot 3]): fully_preserved - identity, slicked hair, thin moustache, grey suit, yellow paisley tie and carnation are kept."
`detailed_description:` "The target video is a classic film-noir drama in rich high-contrast colour, a single bare tungsten bulb as the only light source, deep inky shadows, slow drifting cigarette-free haze from a coffee cup, 35mm film grain and realistic sweaty skin texture. [Shot 1] A wide shot of a cramped interrogation room with grimy green-grey plaster walls and a single bare bulb hanging on a cord above a scratched metal table, swinging very slightly so the hard light and shadows sway. <Subject 2>, the con man in the shiny grey suit and yellow paisley tie, sits on the right side of the table with his hands cuffed in front of him. <Subject 1>, the heavy-set detective in rolled shirt sleeves and fedora, stands on the left, then lowers himself into the chair opposite with a creak and places a plain brown cardboard box on the table. Steam rises from a chipped coffee mug next to his hand. The camera pushes in slowly. [Shot 2] At 00:04.500, the shot cuts to a close-up of <Subject 1> from a low angle, the bulb above him carving deep shadows into his eye sockets and pockmarked cheeks. He slides the box forward with two fingers and says slowly in his deep gravelly voice, <d>[English] Take a look. Then tell me you weren't there.</d> [Shot 3] At 00:09.000, the shot cuts to an over-the-shoulder shot from behind <Subject 1> toward <Subject 2>. <Subject 2> lifts the lid with his cuffed hands; inside are a dozen glazed donuts glistening under the bulb. Sweat beads on his upper lip, he raises one eyebrow and says flatly in his smooth nasal voice, <d>[English] That's not evidence. That's breakfast.</d> <Subject 1>'s hand reaches into frame, takes a donut and pulls it back, and a single sugar crumb falls onto the table as the video ends."
`overall_soundscape:` "A low electrical buzz from the bulb, a slow creak of the swinging cord, a ticking wall clock, chair creaks, the scrape of the box and a soft cardboard lid rustle."
`non_diegetic_music:` "[…] slow, smoky muted-trumpet noir motif over soft brushed snare, pausing for the […]"

*Test 5 "Dune line".* `subject_definitions:` "<Subject 1> is the desert rider in <Picture 1>, a Tuareg man in a flowing indigo robe and indigo face veil that leaves only his dark eyes visible, leading a line of camels. <Subject 2> is the camel caravan in <Picture 1>, three tall tan dromedaries roped in a line, with woven red-and-black saddle blankets. <Subject 3> is the dune landscape in <Picture 1>, enormous red-orange Sahara dunes with sharp wind-cut crests, deep blue shadowed valleys and the sun rising on the horizon. <Picture 1> is the first frame of [Shot 1], a wide sunrise shot of <Subject 1> leading <Subject 2> along the crest of <Subject 3>."
`summary:` "[keyframe completion + reference generation] The target video starts from <Picture 1>. A grand slow crane-down follows <Subject 1> and <Subject 2> along the dune crest at sunrise with a blue anamorphic flare; the video then cuts to a close-up of the lead camel chewing beside the camera, which leans in and spits directly onto the lens."
`detailed_description:` "The target video is an epic photorealistic adventure film shot on 65mm with anamorphic lenses, warm golden sunrise against cool blue shadow, horizontal blue lens flares, drifting sand particles in the backlight and fine film grain. [Shot 1] The shot begins from <Picture 1>: a vast wide shot of <Subject 3> at sunrise, the sun just clearing the horizon behind the dune crest and throwing a long horizontal blue anamorphic flare across the frame. <Subject 1>, in indigo robe and veil, walks steadily along the knife-edge ridge leading <Subject 2>, the three camels, their long shadows stretching down the slope toward camera. Wind lifts a thin golden veil of sand off the crest and it glitters in the backlight. The camera performs a slow, smooth crane-down and gentle push-in, descending from high above the valley to the level of the ridge as the caravan moves from left to right, the flare sliding across the lens as the angle changes. The robe and the camels' blankets ripple in the wind, hooves sink softly into the sand. [Shot 2] At 00:09.000, the shot cuts to a close-up at ground level on the ridge as the lead camel of <Subject 2> stops right beside the lens, filling the right half of the frame, backlit by the low sun so the fine hairs of its muzzle glow. It chews slowly, lips rolling sideways, long eyelashes blinking, sand blowing behind it. It turns its head, looks straight down the lens, pulls its lips back and spits a big wet glob directly onto the camera; the spit splatters across the lens and smears the image as the camel snorts and walks out of frame, leaving the blurry wet lens on the empty sunlit dune to the final frame."
`overall_soundscape:` "Steady desert wind, fine sand hissing across the ridge, soft camel footfalls, a tinkle of saddle bells, then close slow chewing, a loud wet spit hitting the lens and a snort."
`non_diegetic_music:` "[…orchestral] score with a lone oud melody and swelling strings that cuts […]"

*Test 6 "Neon getaway" (first and last frame).* `subject_definitions:` […] "bright yellow rain jacket and a scuffed white helmet, riding a small red scooter with a square insulated pizza box. He is (S1), with a cheerful, breathless, young voice. <Subject 2> is the night-market alley in <Picture 1> and <Picture 2>, a narrow wet stone lane crowded with shoppers holding umbrellas, steaming food stalls, string lights and pink, cyan and amber neon signs with no readable brand names. <Picture 1> is the first frame of [Shot 1], a low ground-level shot of <Subject 1> riding straight toward camera through a puddle. <Picture 2> is the last frame of [Shot 1], <Subject 1> stopped beside the scooter at the far exit under a pink neon arch, holding the pizza box flat on one palm."
`summary:` "[keyframe completion] The target video starts from <Picture 1> and ends on <Picture 2>. <Subject 1> races through <Subject 2> in the rain, splashing through puddles, dodging a falling stack of steamer baskets and skidding to a stop under a neon arch, where he hops off and presents the pizza box perfectly level and announces the delivery."
`retention_analysis:` "<Picture 1> ([Shot 1] first frame): fully_preserved - low angle, rider, splash, crowd and neon are kept as the opening frame. <Picture 2> ([Shot 1] last frame): fully_preserved - the rider beside the scooter under the pink arch holding the box is the final frame. <Subject 1> (appears in [Shot 1]): fully_preserved - yellow jacket, white helmet, red scooter and pizza box are kept. <Subject 2> (appears in [Shot 1]): fully_preserved - the alley, stalls, steam, umbrellas and neon are kept."
`detailed_description:` "The target video is a high-energy photorealistic action-comedy shot at night on 35mm film, saturated pink, cyan and amber neon reflections on wet stone, visible rain, steam, motion blur and realistic water physics. [Shot 1] The shot begins from <Picture 1>: a low ground-level wide-angle shot in <Subject 2> as <Subject 1> rides the red scooter straight at the camera, the front wheel smashing through a puddle and throwing a glittering fan of water that splashes across the lens. Shoppers with umbrellas leap aside on both sides. The camera whips around and tracks backward fast at handlebar height in front of him as he weaves through the crowd, neon signs streaking past overhead, steam from the food stalls bursting around him. At about 00:05.000 a stall worker on the left knocks over a tall stack of bamboo steamer baskets that topple into the lane; <Subject 1> leans hard and swerves under them as they bounce off the stones behind him, dumplings rolling. He grins and shouts over his shoulder, <d>[English] Sorry! Hot pizza coming through!</d> The camera swings around to follow from behind as he accelerates toward the end of the alley, rear wheel kicking up a spray of water. At about 00:11.000 he brakes, the scooter skids sideways with a long screech and stops beneath a glowing pink neon arch at the alley exit. He drops one boot to the wet ground, flips his visor up, lifts the square pizza box from the back and balances it flat on one open palm like a waiter, perfectly level. He says breathlessly with a proud grin, <d>[English] Thirty minutes. Told you.</d> The shot ends on <Picture 2>."
`overall_soundscape:` "Pouring rain, a buzzing scooter engine, water splashes, a busy market crowd with shouts and sizzling woks, clattering bamboo baskets at five seconds and a long tyre skid at eleven seconds."
`non_diegetic_music:` "[… funky] breakbeat with slap bass and brass stabs that hits a final sting as the […]"

*Test 7 "Candlelight toast".* `subject_definitions:` "<Subject 1> is the host from <Picture 1>, a pompous 60-year-old 1770s English aristocrat with a towering white powdered wig with side curls, heavy cracked white face powder, rouged cheeks, a beauty mark on the left cheek and a double chin, wearing an embroidered gold-and-burgundy silk coat with a lace jabot and holding a crystal wine glass. He is (S1), with a plummy, booming, self-important voice. <Subject 2> is the noblewoman from <Picture 2>, a 40-year-old woman with a tall grey-powdered pompadour decorated with pearls and a small feather, pale skin with fine pores under light powder, sharp green eyes, a pale blue silk gown and a pearl choker. She is (S2), with a dry, clipped, cutting voice. <Subject 3> is the young guest from <Picture 3>, a nervous 25-year-old man with brown hair tied back in a ribbon, rosy freckled cheeks and a slightly too-big navy coat with brass buttons."
`summary:` "[reference generation] At a candle-lit 1770s banquet, <Subject 1> rises to give a grand self-congratulating toast while <Subject 2> and <Subject 3> listen; as he raises his glass, the tip of his towering wig touches the chandelier candles and starts to smoke and flame, <Subject 3> stares in horror, and <Subject 2> calmly pours her wine over the host's wig and delivers a dry remark."
`retention_analysis:` "<Subject 1> (appears in [Shot 1], [Shot 2], [Shot 3]): fully_preserved - identity, towering wig, cracked powder, rouge, beauty mark, gold-and-burgundy coat and glass are kept. <Subject 2> (appears in [Shot 1], [Shot 3]): fully_preserved - identity, grey pompadour with pearls and feather, blue gown and pearl choker are kept. <Subject 3> (appears in [Shot 1], [Shot 2]): fully_preserved - identity, ribboned brown hair, freckles and navy coat are kept."
`detailed_description:` "The target video is a lush photorealistic period drama in the style of a candle-lit 18th-century film, lit only by dozens of real candles, warm amber light falling off into deep brown darkness, soft flicker on every face, rich silk textures, fine film grain and real skin texture visible under the powder. [Shot 1] A wide shot of a long banquet table in a wood-panelled dining hall, crowded with silver candelabras, roast fowl, fruit pyramids and crystal glasses, a low brass chandelier full of burning candles hanging just above the head of the table. <Subject 1>, the host in the gold-and-burgundy coat and towering white wig, rises from his chair at the head of the table holding his crystal glass high. <Subject 2>, the noblewoman in pale blue silk, sits on his left with a raised eyebrow; <Subject 3>, the nervous young guest in the navy coat, sits on his right. The camera dollies slowly forward along the table. <Subject 1> (S1) booms in his plummy voice, <d>[English] To me, the most generous host in all of England!</d> [Shot 2] At 00:05.500, the shot cuts to a medium close-up of <Subject 1> from slightly below, the candlelight flickering over the cracked white powder, rouge and beauty mark on his face. He lifts the glass even higher and stretches up proudly; the tip of his towering wig brushes the chandelier candles, and a thin curl of smoke rises, then a small flame catches on the top curls. He does not notice. In the soft background, <Subject 3> freezes, his freckled face going pale, eyes wide, mouth open. [Shot 3] At 00:10.000, the shot cuts to a two-shot of <Subject 1> and <Subject 2>. <Subject 2> rises without hurry, lifts her full glass of red wine and pours it steadily over the burning wig; the flame hisses out in a puff of smoke and wine drips down the white curls onto his face. She sits back down and says dryly in her clipped voice, <d>[English] Generous indeed. You've warmed the whole room.</d> <Subject 1> stands frozen, dripping, glass still raised, as the video ends."
`overall_soundscape:` "Soft candle crackle, clinking silverware and glass, low murmuring guests, the rustle of silk, a faint sizzle as the wig catches, then a liquid pour and a sharp hiss of the flame going out."
`non_diegetic_music:` "[… harpsichord and string quartet at a moderate tempo that stumbles …]"

#### What the screen shows that the transcript did not say
- **The cinematic side uses a different base checkpoint, which is an FL-based merge.** Its own model card (below) says it is the FL (first/last-frame) checkpoint with only the AdaLN projections of blocks 25–49 taken from REF. The base side is the stock **Ref2VA** checkpoint. The test therefore changes **two** variables at once: the checkpoint family and the LoRA. "Cinematic wins on texture, base wins on following the references" fits this exactly. The card says FL has "higher raw visual and audio output quality", while REF carries the reference pathway [INFERENCE: the scorecard is at least partly a checkpoint effect, not only a LoRA effect].
- **The turbo LoRA is an 8-step distillation, run at 12 steps with strength 0.75.** It is RunningHub's file `minimax_h3_ref2v_turbo_8step_v1.0_768p`. The first-wave video used a 4-step file.
- **The actual working resolution is not "720p" as such.** The live preview reads 1024×588 at 12/12 steps and 41.39 s per step. This is 1024 wide by preview `max_resolution`; the true latent size is not shown. Wall time was 10:58 and 11:17 per 15-second clip on RunningHub "Plus".
- **The node chain** is Attention Backend `comfy kitchen attention` → Sparse Attention `sol-attn` (tau 1.30, start 0.20, min_tokens 12288). This is a speed patch, not a quality one.
- **The references are tagged on screen.** Test 4 uses two half-body portraits labelled DETECTIVE and SUSPECT; test 6 uses FIRST FRAME and LAST FRAME; test 7 uses HOST, LADY and GUEST.
- **Every prompt states the camera stock, the light and the skin**, e.g. "true-to-life skin with no smoothing or retouching", "real sweating skin with strong specular highlights", "natural skin texture with real freckles and pores", "realistic sweaty skin texture", "real skin texture visible under the powder". Neither model was asked for "cinematic" in the abstract.
- **None of the 7 prompts carries a ban list** (no "no plastic skin"). The realism words are all positive descriptions.

#### Reference inputs in detail
- **Test 4 (`sharp/wd5J/refs.jpg`, left):** two separate landscape portraits, each half-body, three-quarter to frontal, against a mottled dark-grey studio backdrop with one soft key light. The detective is in full wardrobe (fedora, suspenders, loosened tie) with hands on a table edge. The suspect is in the grey suit with yellow paisley tie and carnation, slight smile. Each is one picture per character, not a turnaround sheet. Each is tied to the text by `<Picture n>` and described again in `subject_definitions`.
- **Test 6 (middle):** two full-scene stills, the FIRST FRAME (low angle, rider through a puddle, crowd, neon) and the LAST FRAME (rider standing beside the scooter under the pink neon arch, pizza box on his palm). Same alley, same lens, same light, so the model only has to invent the path between them.
- **Test 7 (right):** three in-situ portraits lit by the same candlelight as the scene (HOST holding the glass; LADY in the blue gown at a candlelit table; GUEST in the navy coat). The references are made in the scene's own light, not on a neutral background.
- **Tests 1, 2, 3, 5:** one photoreal FIRST FRAME still each (the fisherman close-up, the boxing corner, the bridesmaid at the bus shelter, the dune caravan). The tool that made the stills is never named. He says "every image I used" is on Gumroad (not opened: e-mail checkout).
  2026-12-03: the pack is https://shahzaib632.gumroad.com/l/ksowhr ("$0+", 1 ZIP, 16.5 MB: both workflows, all 7 prompts and images); not obtained — the $0 checkout needs the e-mail address, which the session's privacy guard refused to send.
- **Size and how they are attached:** not shown. In the first wave's graph of this channel, references entered a Ref2VA node with `ref_image_size = max`.
- **Audio references:** none. Voices are generated from the written description, e.g. "(S1), with a low, rough, salt-cracked voice".

#### Takes and selection
- One seed per model per test: 14 clips. "SINGLE SEEDS · A FIRST LOOK, NOT A BENCHMARK" (12:55).
- There is no selection; the comparison is the product. Two jobs ran in parallel in two browser tabs.

#### Evidence as seen
Base and cinematic were watched one after the other at 1 fps. Faces were compared side by side at full size (`sharp/wd5J/pairs/t1–t4.png`).
- **Test 1, skin and physics (base 01:53–02:07, cinematic 02:09–02:23).**
  - Both clips show real-looking pores, deep forehead creases and individual white stubble hairs.
  - **Base:** the wrinkles are very sharp and slightly "carved", an over-crisp HDR texture. The fish tail is a clean white, almost CG object (01:57–02:01) that presses on the cheek. The face stays dry; there is no splash.
  - **Cinematic:** slightly softer, warmer and more contrasty. The tail hits with visible spray (02:18), then a water rivulet runs down the cheek and stays (02:19–02:23).
  - **Verdict:** the cinematic clip would pass as a filmed close-up for a second or two. The base clip's tail gives it away. Neither is waxy.
- **Test 2, sweat and two people (base 03:36–03:50, cinematic 03:53–04:07).**
  - **Base:** the cut to the close-up works. But a white-sleeved extra arm enters (04:13–04:16), a water bottle appears and vanishes, and the boxer puts his glove to his mouth as if it were the bottle (04:19–04:23). These seams are visible at once.
  - **Cinematic:** water sprays from nowhere above the cutman (04:28–04:31). He then really drinks from the bottle (04:32–04:35), water runs down his chin, and he spits to the side. Sweat is grittier.
  - The trainer's shouting mouth and spit read as real in both. Both crowds are soft but plausible.
- **Test 3, wet skin, emotion and continuity (base 04:58–05:12, cinematic 05:14–05:28).**
  - **Base close-up (05:03):** sharp, freckles visible, but the mascara streaks look drawn: two uniform black lines ending in perfect droplets. The teeth are uniformly bright white. A beauty-ad look rather than a filmed one.
  - **Cinematic close-up (05:20):** darker, glossier skin, softer with fewer freckles; the mascara streaks are again stencil-like.
  - After the cut, the cinematic version moves her to a teal park with no shelter, and the bouquet changes colour (05:44–05:52): a continuity break. The base keeps the bus stop, the light and the white peonies.
  - Both have the bus splash and her laughing. The bus physics look real in both.
  - **Verdict:** neither close-up passes as filmed; the mascara is the tell in both.
- **Test 4, two references and dialogue (base 06:22–06:36, cinematic 06:38–06:52).**
  - **Base:** bright and flat grey. The detective's skin has exaggerated pockmark bumps (over-textured). But the blocking is right: the suspect's face is in frame for his line, and he opens the box himself (07:20–07:31), although his handcuffs vanish.
  - **Cinematic:** real noir grade with teal walls, amber bulb and grain, closer to a film still. But the punchline is delivered by a headless torso (07:06–07:13), and the detective's hand opens the box (07:15–07:19).
  - This test shows the cinematic setup losing reference and role adherence.
- **Test 5, scale and camera (base 08:14–08:28, cinematic 08:30–08:44).**
  - Both are beautiful anamorphic sunrise plates. Both add a 4th camel (three were asked).
  - The cinematic rider walks out of frame, leaving the rope "leading nothing" (08:57–09:00). The base camel's tongue is huge and rubbery (09:11–09:13); the cinematic camel spits onto the lens in the last half-second (09:21–09:24).
  - Animal close-ups are the weakest shots; the muzzles look plasticky in both.
- **Test 6, first and last frame (base 09:41–09:55, cinematic 09:57–10:11).**
  - Both hit the first and last frames and both lines.
  - **Base:** the neon arch disappears for about 2 s and pops back (10:34). The basket crash is clearer.
  - **Cinematic:** the splash on the lens at the start (10:12, 10:46–10:49) reads very real. Crowd faces smear in motion (10:39–10:42). Both have garbage text on the delivery box.
  - **Verdict:** fine as fast-cut action; background people fail on a still.
- **Test 7, three references and low light (base 11:08–11:22, cinematic 11:24–11:38).**
  - **Base:** the wig catches fire with nothing touching it (11:53–11:56), but the guest frozen in horror is in frame (12:01–12:03), and the wine runs as red streaks on the powder (12:17–12:20), which reads right.
  - **Cinematic:** richer, and the chandelier really touches the wig. But the guest is missing until the end, and the wine turns the whole face solid red (12:12–12:16), which reads as blood.
  - Neither would pass as filmed in the wine beat.
- **Overall seen:** the cinematic setup is darker, warmer, softer and grainier, with better liquids (splash, drips, drinking). The base is crisper (sometimes over-sharp), flatter and better at who-does-what and location continuity. The final tally on screen is 3–4.
- **Lip sync:** all 14 clips deliver the written lines word for word (transcript; his on-screen ticks "Says the line word for word · both", "Both lines, right words · both"). The base "rushes" the trainer's line. Mouth shapes look plausible at 1 fps; this was not checked frame by frame against the audio.

#### CLAIM ONLY
- The comparison uses the same seed (said; the seed is not shown).
- "Every one of these clips took about 11 minutes on Running Hub", which the task-list times 10:58 and 11:17 support.
- On his 16 GB card: about 25 min per clip and about 6 h for 14.
- About 160 GPU minutes in all.
- INT8 against BF16 is "pretty close". Only one pair of stills is shown (03:05–03:21).

#### Tools named, looked up (2026-12-03)
- **Cobijada MiniMax-H3 Hybrid (Pruned, Uncensored).**
  - Source: Hugging Face `Winnougan/Cobijada_Minimax-H3_Hybrid_Pruned_ComfyUI`, created 2026-09-22, last modified 2026-09-23, tagged apache-2.0, 374,367 downloads.
  - The card: "FL checkpoint as the base … `adaln_proj` weights for transformer blocks 25–49 … taken from the REF checkpoint … No additional training … weight-selection merge". Files are BF16, INT8 ConvRot and W4A8 ConvRot, all pruned. Both source checkpoints were the uncensored variants.
  - RunningHub mirrors it as "Cobijada_H3_Hybrid Full BF16 / H3 Strongest Fusion Model": original author Winnougan, model type Unet, base minimax-h3, updated 2026.10.17, MD5 `87b9229e90bdc6f455b62ee93ccaea73` (frame 13:29).
  - Re-uploads exist: robertbschuette, taurusduan.
  - **Licence:** the base MiniMax H3 is under the MiniMax H3 Community License (first wave), so the "apache-2.0" tag on a derivative is questionable [INFERENCE].
- **Cinematic LoRA V2 (`H3电影感V2`).**
  - Source: Civitai model 2890588, "Minimax H3 Cinematic V2", by TuTu_1018. File `H3电影感V2.0.safetensors`, version created 2026-10-20, 5,114 downloads. v1.0 was `Minimax H3真实电影质感.safetensors` (2026-08-26, strength 0.7, trigger word `DY`).
  - The author's claim: it addresses "a 'plastic' appearance, over-sharpening, harsh lighting, and an artificial 'AI feel'". V2 also targets limb stability, unwanted automatic cuts in long takes, and smearing in fast motion. Recommended strength **0.85** (The AI Brief used 0.8).
  - The page links a RunningHub workflow, with an invite code (not opened).
  - Later re-releases by the same author: 2908686 "Cinematic Look (No Tensor Errors)", 2937713 and 2937734 "Cinematic Version (Official Release)". Not compared.
- **Turbo 8-step LoRA.** Hugging Face `RunningHubAI/rh-minimax-h3-ref2v-turbo-8step-v1.0-768p-comfyui-bf16-lora` (2026-09-24), file `minimax_h3_ref2v_turbo_8step_v1.0_768p_comfyui_bf16.safetensors`, tags comfyui and lora. Its origin is presumably Comfy-Org's H3 turbo family [INFERENCE].
- **RunningHub** (runninghub.ai): it exists ("All-in-One AI Video, Image & Content Creation Platform"), a China-based cloud ComfyUI. Pricing was not found in search; tiers seen on screen are "Lite/Plus" runtime and a "Pro Plus" plan. Sponsor of this video.
- **KJNodes "Live Sampling Preview"** with `taeh3.safetensors` tiny VAE: a preview of the sampling steps. KJNodes is the known kijai pack; this node was not looked up separately.

#### Skill-ready lines for a studio whose films must read as filmed
1. **Run a two-variant test before committing to a stack (12:24–12:55).** Use the same prompt and seed on two model or LoRA setups, write a beat checklist per test (who does what, continuity, physics, lines), and score beat by beat, not by the look of the first frame. The look wins attention; the checklist decides.
2. **Pick the stack by shot type (12:24–12:55).**
   - Look-led shots (liquids, skin in close-up, grade): the cinematic setup.
   - Script-led shots (who is in frame, who acts, the same location after a cut, references obeyed): the stock Ref2VA base.
   - Both sit in one edit; the shot list says which per shot [his rule, 12:36–12:46].
3. **Do not credit a LoRA for what the checkpoint did (13:00, model card).** An FL-based merge trades reference adherence for raw quality. Any A/B must change one variable at a time.
4. **Write realism as positive physical description, per scene (every prompt card).** Name the film stock and lens ("35mm film with an 85mm lens", "65mm with anamorphic lenses") and the one light source ("single bare tungsten bulb as the only light source", "lit only by dozens of real candles"). Name the skin state ("true-to-life skin with no smoothing or retouching", "real sweating skin with strong specular highlights").
5. **Write physical gags as cause, contact and aftermath (test 1).** Example: "slaps flat against his right cheek with a loud wet smack, flicking a spray of water droplets … water dripping off his nose". Even then the base model skipped the aftermath, so check the aftermath beat explicitly.
6. **Expect drawn makeup (05:03, 05:20).** "Two dark streaks of running mascara" produced graphic, stencil-like streaks on both models. Crying or mascara needs a reference image of real smeared makeup, or a softer written description; this is a known tell.
7. **Use first and last frame when the end state must be exact (test 6).** Both models landed on the last frame. Write the timed events in between ("At about 00:05.000 …", "At about 00:11.000 …").
8. **Make character references in the scene's own light when the shot is low-key (test 7).** Use half-body, in costume, lit like the scene, one picture per character, tagged by role.
9. **Never let a model write brand names (test 6).** "Neon signs with no readable brand names" still gave fake text on the box. Product and brand text is composited.
10. **Budget (07:35, 13:37).** Expect about 11 minutes of cloud GPU per 15-second, 720p-class clip at 12 steps on H3 BF16. Run variants in parallel.

---

### Can MiniMax H3 Keep Multiple Characters and Their Voices Consistent? (pj6UU2LiUfc, 9:57, 2026-09-01, 19,696 views on 2026-12-03)

URL: https://www.youtube.com/watch?v=pj6UU2LiUfc. Creator: Shahzaib, The AI Brief. In the workflow the male character is tagged `@shahzaib`; the reference sheet is his own stylised likeness.

#### What was done (evidence statement)
- **Transcript:** read in full (`transcripts/pj6UU2LiUfc.txt`).
- **Scene cuts:** 88 cut frames on 8 sheets (`frames/pj6UU2LiUfc-cuts/`), all read.
- **Demo:** 00:00–01:22 at 1 fps (`frames/pj6U-demo1fps/`, 2 sheets) read.
- **ComfyUI walkthrough:** 02:04–09:28 sampled every 4 s on 5 sheets (`frames/pj6U-ui4s/`), all read.
- **4K passages:** a full 4K download failed with HTTP 403 partway (the partial file was deleted). The UI passages were then fetched as 4K sections (`video/pj6U-hq-126/230/326/416.webm`).
- **Sharp 4K frames read:** model stack (2:34), character references and audio (3:22), scene plan and shared prompt (5:48, 6:36), shared-prompt scroll (7:41–7:47, from 1080p crops), upscale stage (7:56), review gate (8:20), loop start (5:32). Files are in `sharp/pj6U/`.
- **Audio:** voices not listened to; the transcript only.

#### Topic map (timestamps)
| Time | Content |
|---|---|
| 00:00–00:28 | Animated title cards: "build the whole story" (characters · voice · continuity · detail), two character sheets ("character identity", "story world"), "one voice. every scene.", "every shot feeds the next" (GENERATE → REVIEW → SAVE CONTEXT), "approve the story" (DRAFT · REVIEW · SAVE · ASSEMBLE), "finish in 4K-ready detail". |
| 00:29–01:22 | Demo short, about 54 s, 9 scenes: Jinx (the Arcane character) and a male lead in a sci-fi machine hall; dialogue "You get one shot." / "One shot at what?" / "Getting out." … "Jinx." / "Run." … "You really thought that would kill me?" |
| 01:22–02:04 | Recap. B-roll from his earlier video (photoreal man brushing teeth: "TOO REAL? KREA + H3"), viewers' comments, promise of multiple characters and consistent voices. |
| 02:04–02:48 | Model stack. Speed nodes bypassed; only Sage attention kept; no turbo LoRA. |
| 02:48–03:06 | "Model Preview Override": a live preview per step, so a bad take is stopped early. |
| 03:06–04:47 | Asset management: character-sheet Load Image nodes, chained tag nodes (`@shahzaib`, `@steff`→`jinx`), and audio tag nodes for voices. |
| 04:47–05:26 | Loop Start / Resume: start_clip, scene_range. |
| 05:26–06:10 | Sampler (Euler + simple), 24 fps, "H3 Chain Plan V2" (1216×704, default duration 5 s, steps 20). |
| 06:10–07:13 | Shared prompt prepended to every scene; the scene prompt editor with live @tags and dialogue tags. |
| 07:13–07:47 | Using ChatGPT plus his prompt document (in the description) to write the shared and scene prompts. |
| 07:47–08:08 | Final resolution 1920×1080; "leave the spatial upscale and temporal upscale nodes alone". |
| 08:08–09:16 | Review gate: approve, retry or stop; checkpoint history per scene; add a 10th scene later. |
| 09:16–09:57 | Outro and teasers for the next videos (space "Final Countdown", a K-pop-style music video "One Look"). |

#### The method, stage by stage as on the screen
**1. Workflow header (2:34, `a154.png`).** Tab "Short Film Director …". Note text: "Ref2VA multi-reference + Motion Context audio compatibility fix and the six-clip global-reference demo: seitanism, posted in the Banodoco MiniMax H[3 …]". "Recursive GraphBuilder traversal: specialized MiniMax adaptation of Ethanfel's SxCP loop implementation in ComfyUI-Prompt-Builder." "This workflow retains the shot plan, prompts, seeds, model stack, character references, and source-song strategy from giant ref2va wf.json."

**2. Model stack, "MODEL STACK — RETAINED FROM ORIGINAL" (2:34).**
- **H3 REF2VA MODEL — REQUIRED:** `minimax_h3_fl2va_pruned_int8_convrot.safet…`, weight_dtype `default`. Note: the file name says **fl2va** although the node is titled REF2VA.
- **H3 TEXT ENCODER:** `MiniMax\qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`, type `minimax`.
- **H3 Video VAE:** `Minimax\minimax_h3_video_vae_fp16.safeten…`.
- **H3 Audio VAE:** `Minimax\minimax_h3_audio_vae_fp32.safeten…`.
- **Bypassed (purple):** ModelAttentionBackend (`comfy kitchen attenti…`); Patch Sol-Attn (tau 1.70, start_percent 0.20, end_percent 0.90, min_tokens 4096, int8_qk true, sink_conditioning exact_kv, morton false, morton_curve 2d_frame, int8_pv true, verbose false); ModelSamplingMiniMaxH3 (shift_video 12.00, shift_audio 3.00).
- **Active:** `Patch Sage Attention KJ` (sage_attention `auto`, allow_compile `true`), then **Model Preview Override** (max_resolution 904, jpeg_quality 80, suppress_default_preview true, preview_frames 24, preview_fps 12, tiny_vae `taeh3.safetensors`; values from 2:52).
- **No LoRA at all.** "I'm not even using any turbo Laura since they affect the quality" (02:41).

**3. Assets: character references, tags and voice (3:22, `a202.png`).**
- **CHARACTER REF — @shahzaib:** `ChatGPT Image Aug 29, 2026, 04_21_53 PM.png`, 1679×937.
- **CHARACTER REF — @Jinx:** `ChatGPT Image Aug 29, 2026, 04_21_19 PM.png`, 1677×938.
- **Audio loader:** `voice_preview_joshua - calm, casual and confident.mp3`, start_time 0, duration 0. The file name follows the ElevenLabs voice-library preview pattern [INFERENCE].
- **Tag nodes, group "V2 — SCENE-SCHEDULED IMAGE / VIDEO / AUDIO REFERENCES", `[DEPR] comfyui_fearnworksnodes`:** "@shahzaib — IMAGE REF / ALL SCENES" (tag `shahzaib`, scenes `all`) and "@steff — IMAGE REF / ALL SCENES" (tag `jinx`, scenes `all`). They are chained through `previous` → `schedule` into "MiniMax H3 Scheduled Audio Ref" and "MiniMax H3 Sche[dule…]". The tag name is what is typed in the prompt.
- **Note "V2 SCHEDULE DEMO — WHY THE @TAGS MATTER":** "SINGLE-REF CINEMATIC TEST + MMH3 UPSCALE / 1 image on node 5 -> @hero on node 40. audio_mode=generated_audio (no source song required). Flow: draft -> MMH3 latent upscale -> HQ trim/save -> review gate. 2-scene test plan (1:2)."
- **Voices:** a second voice is added by duplicating the audio tag node into the same chain (04:04). For Jinx he then **removed** the custom voice tag, because "the model already has Jinx's audio data set built in" (04:36). CLAIM ONLY; this is also a likeness and IP question.

**4. Loop Start / Resume — Range Options (5:32, `a332c.png`).** Inputs plan, source_audio, external_context, source_timeline; start_clip `1`, scene_range `1:5`, verify_resume_history `true`. "Set the start clip to eight" resumes from scene 8.

**5. Sampler and plan (5:28–6:10).**
- Sampler "Euler with a simple scheduler … in my test, this combo delivers the best output"; frame rate 24.
- **H3 CHAIN PLAN V2** (`a348.png`, `a464.png`): width `1216`, height `704`, default_duration_seconds `5.00`, default_steps `20` ("bumping this to 30 will give you higher quality"), base_seed `15785853178960537600`, segment_crf `20`.
- Plan header: "9 scenes · 1297 delivered frames · 54.042s".
- Scene 1 `clip_01`: "141 raw / 141 delivered · 5.875s", "Exact frames 141", rule on screen **"Must satisfy length % 17 = 5."**
- Per scene: Prompt alternatives "Stable derived"; Scene seed `7758178457739749924`; Scene LoRA route "Base model"; Incoming transition **"Guide - 22-frame RGB continuation"**; Source reference "Off - no source audio ref" (scene 2).

**6. Shared prompt, "automatically prepended to every scene" (copied from `a396.png`, `spx464.png`, `spw462.png`).**
```
subject_definitions:

@shahzaib is the male character defined by the provided character reference sheet. Preserve his facial identity, bone structure, medium-length dark brown hair, light stubble, skin tone, body proportions, and recognizable appearance exactly. His wardrobe remains the black leather jacket, dark red shirt, dark jeans, and black sneakers defined by the reference. Do not redesign his face, hairstyle, body or clothing.

@jinx is the female character defined by the provided Jinx reference sheet. Preserve her recognizable facial features, pale skin, vivid blue hair, extremely long blue braids, tattoos, slim proportions, punk aesthetic and established wardrobe exactly. Do not redesign her face, hairstyle, body proportions or clothing.

<Audio 1> is the dedicated voice-timbre reference for @shahzaib (S1).

Use <Audio 1> as the primary reference for S1's vocal identity: vocal timbre, resonance, pitch range, accent, articulation, breath characteristics, cadence and overall vocal character.

S1 is always @shahzaib.
S2 is always @jinx.

S1 must retain the same fundamental voice identity throughout every scene. Emotional intensity, volume, pacing and delivery may change naturally with the performance, but the underlying voice timbre and identity remain consistent.
[… one line scrolled: "Photorealistic materials and lighting." partly legible …]
Natural skin texture.
Realistic hair strands and cloth behavior.
Detailed leather, metal, concrete and wet surfaces.
Strong volumetric atmosphere.
Deep shadows with motivated practical lighting.
Subtle film grain.
Cinematic contrast.
No plastic skin.
No waxy faces.
No exaggerated anime motion.
No videogame-rendered appearance.

CAMERA:

Use deliberate cinematic camera movement.
Prefer slow dolly, tracking, push-in, handheld tension, controlled crane movement, and motivated close-ups.
Use shallow depth of field for emotional moments.
Use wider environmental shots when establishing geography.
Avoid random camera movement.
Each scene has one primary camera objective.

PERFORMANCE:

Characters behave naturally and physically.
Small facial expressions are preferred over exaggerated acting.
Hands, eyes, posture and body weight should behave naturally.
Characters should interact physically with the environment.

CONTINUITY:

Keep the exact character identities, wardrobe, hairstyles, tattoos, props, environment, lig[hting …]
[…]
audio_mode = generated_audio.
Use realistic environmental sound.
Industrial hum, distant machinery, electrical buzzing, footsteps, metal impacts, ventilation, subtle atmospheric drones.
Dialogue is short and natural.
When @shahzaib speaks, use <Audio 1> = @shahzaib voice reference.
Keep speaker attribution unambiguous.

STORY RULES:

Every scene has one clear cinematic objective.
Keep dialogue short.
Prioritize visual storytelling over exposition.
Build mystery progressively.
Do not reveal the central mystery too early.
End every scene with a visual or emotional handoff into the next scene.

Global settings:
context_length = 22
audio_context_length = 22
audio_mode = generated_audio
```

**7. Scene prompt, in the Scene Prompt Editor (5:48, `a348.png`).** "Auto schema · Sections · @ Reference · Dialogue · Rich text". Tags render as chips; clicking `@jinx` previews the sheet.
```
[Shot 1] Begin immediately with an extreme close-up of @jinx's hand holding a single metallic bullet between two fingers.
Flickering blue industrial light reflects across the bullet.
The camera slowly tilts upward and reveals @jinx's face.
She is unusually serious and completely still.
She looks directly at @shahzaib standing several meters aw[ay in the darkness].
@jinx slowly closes her fingers around the bullet.
@jinx (S2), quietly and seriously:
<d>[English] You get one shot.</d>
A distant metallic alarm suddenly sounds.
@shahzaib looks at her, confused.
Hard cut.
```
End of the same scene (7:47): "This establishes the industrial facility and the bullet as the central prop. @shahzaib remains several meters behind Jinx. End state: Jinx's closed fist holding the bullet fills the frame. Hard cut."

**8. ChatGPT prompt writing (7:20–7:47, `spx463.6`).** He loads his prompt document and both sheets into ChatGPT: "I have loaded both characters give me shared prompt and scene by scene prompts". The output format:
```
2. SCENE-BY-SCENE PROMPTS
SCENE 01 — THE BULLET
Duration: 5 seconds
References: @jinx, @shahzaib, <Audio 1>
Objective: Immediately establish mystery, danger, and the relationship between the two characters.
Camera: Begin with an extreme close-up of @jinx's gloved fingers holding a single old metallic [bullet] … A faint blue industrial light flickers across the bullet. Slowly tilt upward from the bullet to reveal @jinx's face. Keep @shahzaib partially visible deep in the darkness behind her.
Action: @jinx stands completely still. She slowly rotates the bullet between two fingers. Her expression is unusually serious. She closes her fingers around the bullet and looks directly at @shahzaib.
Dialogue: @jinx: <d>[English] You get one shot.</d>
```

**9. Upscale pass, "leave … alone" (7:56, `a476.png`).** This is the second pass that takes 1216×704 to 1920×1080.
- **REF2V COND:** text "segment video which takes <Picture 1> as reference, clear and sharp details", ref_image_size `max`.
- **UPSCALE VIDEO VAE / AUDIO VAE:** fp16 and fp32 files.
- **SCHEDULER:** scheduler `beta`, steps `1`, denoise `0.20`.
- **NOISE:** `1086841137660491`, randomize.
- **SAMPLER SEL:** `sa_solver`.
- **SPATIAL SPLIT:** tile 864×480, spatial overlap 128/128, fade 32/32, min_tile_size 256, overlap_mode `earlier`, overlap_blend `linear`.
- **TEMPORAL SPLIT:** chunk_length `85`, temporal_overlap `17`, anchor_strength `1.00`.
- **UPSCALE PARAMS:** model `minimax_h3_latent_upscaler_3d_bf16.safetensors`, device cuda, precision fp16.
- **MMH3 ULTIMATE UPSCALE:** cfg `1.0`.
- **WIDTH / HEIGHT:** 1920 / 1080.
- Then **DECODE HQ** and **DECODE HQ AUDIO**.

**10. Review gate, "REVIEW GATE — APPROVE / EDIT+RETRY / REROLL / STOP" (8:20, `a500.png`).**
- Settings: enabled true, play_notification_sound true, auto_continue_timeout_minutes `10.0`, unload_models_while_waiting false, assemble_partial_on_stop true, partial_audio_source `checkpointed`, candidate_count `1`, review_each_candidate false.
- Buttons: Approve & continue · Retry scene / seed / length · Reroll seed · Approve & stop. "The loop will pause here after each saved segment."
- "Resume from saved checkpoint" (e.g. "Resume scene 2 — checkpoint 1 · clip_01", "7 saved checkpoints found").
- Checkpoint history per scene, e.g. "Scene 1 Active · 8/30/2026, 2:55:48 AM · f4b1a457 · seed 7758178457739749924 · 549 MB", "Scene 2 … seed 5310027438785972487 · 555 MB".
- Upstream: H3 sampler — SINGLE LOOP BODY → Decode current clip frames/audio → "Trim overlap + frame-lock audio" (fps 24.000, match_tail true, retain_overlap_frames 0) → HQ TRIM (post-upscale) → SAVE HQ SEGMENT.
- Downstream: LOOP END — RECURSE THROUGH 14 SC[ENES] (between_scene_cleanup off) → FINAL ASSEMBLY — DATE + C[…] (audio_source, filename, audio_bitrate, copy_to_output, output_subfolder, blend_schedule).

#### What the screen shows that the transcript did not say
- **The whole loop machinery is Ethanfel's public ComfyUI-MiniMaxH3-Context-Loop**, plus seitanism's Motion-Context MultiRef fix; the header note names both. The creator presents it as "this workflow".
- **The frame rule `length % 17 = 5`** (141 frames = 5.875 s at 24 fps).
- **A 22-frame RGB guide carries each scene into the next** (`context_length = 22`, `audio_context_length = 22`). This is how "every shot feeds the next" is done.
- **The checkpoint file is the FL2VA variant**, int8 ConvRot, not the stock Ref2VA.
- **The upscale is a separate low-denoise latent pass**: 1 step, denoise 0.20, sa_solver, beta scheduler, tiled 864×480 with 17-frame temporal overlap.
- **The shared prompt carries an explicit ban list** ("No plastic skin. No waxy faces. No exaggerated anime motion. No videogame-rendered appearance."), plus PERFORMANCE rules ("Small facial expressions are preferred over exaggerated acting").

#### Reference inputs in detail
- **Character sheets (3:22):** made with ChatGPT image generation (file names "ChatGPT Image Aug 29, 2026 …"). Landscape, about 1680×938, on a light-to-mid **grey** studio backdrop. No labels on the sheet.
  - `@shahzaib`: three full-body views (front; three-quarter walking side; back) of one costume (black leather jacket, dark red shirt, dark jeans, black sneakers). An earlier frame (3:12) also shows a head close-up column at the left edge.
  - `@jinx`: two head close-ups stacked at the left (three-quarter front; profile) plus three full-body views (front, side, back).
- **How they are attached:** one Load Image per sheet, then a tag node (tag = the prompt handle, scenes `all`) chained into the scheduled-reference node. The prompt calls them by `@tag`, and `subject_definitions` restates hair, wardrobe and proportions in words, ending with "Do not redesign his face, hairstyle, body or clothing."
- **Voice reference:** one mp3 for S1 through an audio tag node, named in text as "<Audio 1> is the dedicated voice-timbre reference for @shahzaib (S1)", with a list of vocal traits to keep. Speaker IDs are fixed in the shared prompt ("S1 is always @shahzaib. S2 is always @jinx.").
- **What they prevent:** face and wardrobe drift across 9 separate generations; voice timbre drift between scenes; speaker swap in dialogue. This is his claim. Face consistency is partly visible in the demo; voice consistency was not checked by ear.

#### Takes and selection
- One candidate per scene (`candidate_count 1`). Each segment is reviewed at the gate, with approve, retry (seed or length), or reroll.
- Seven saved checkpoints are visible for the 9-scene run. Every take is kept on disk (about 550 MB each) and can be swapped back in later.

#### Evidence as seen
- **The demo is stylised, not photoreal.** It has a painterly, Arcane-like render with heavy teal and red grading.
- **Jinx stays recognisable across every scene.** Hair, braids, tattoos and outfit stay consistent (00:43–01:11).
- **The male lead also holds** (jacket, hair, stubble), but his face shifts between a painted and a semi-real look from shot to shot (00:39–00:42 against 01:10–01:11).
- **Seams:** the 01:15 explosion is a smeared mush of blue pixels for about a second. The 01:40 close-up (from the earlier video's B-roll, 1:34–1:46) dissolves into motion smear on the ear and hand. Low light hides detail throughout.
- **Would it pass as filmed:** no, and it does not try to; it reads as an animated or game cinematic.
- **Voices:** CLAIM ONLY, from the transcript: "every single line … the voice stays perfectly consistent". The demo's lines transcribe cleanly as two speakers.
- **The photoreal B-roll from his earlier video (01:22–01:23)**, a man brushing his teeth in a bathroom, Krea plus H3: the skin, the toothpaste foam and the mirror read as real at a glance. This is outside this video's method.

#### CLAIM ONLY
- Turbo LoRAs "affect the quality".
- 30 steps give better quality than 20.
- Euler + simple is the best combination "in my test". No comparison is shown.
- The model "already has Jinx's audio data set built in". Not shown. Method as he uses it: drop the custom voice tag and let the model's built-in voice for a known character speak; the voice belongs to a real IP. Kept as a method; whether it is used is decided per job by the holding (CEO, 2026-12-03).
- The voice stays consistent "from start to finish".

#### Tools named, looked up (2026-12-03)
- **ethanfel/ComfyUI-MiniMaxH3-Context-Loop** (GitHub): GPL-3.0, 587 stars, created 2026-08-08, last push 2026-10-14, repo updated 2026-12-03.
  - README (0.7.3): "Build a multi-scene MiniMax H3 video with one reusable sampling graph. Every scene can be reviewed, retried, checkpointed, resumed, and assembled later". Review Gate buttons as seen; "Capture frame… → Save to Carousel" turns a frame of an approved take into a new tagged reference.
  - Install requires `seitanism/ComfyUI-H3-Motion-Context-MultiRef`.
  - Sibling repos by the same author: ComfyUI-H3-Prompt-IDE (the rich scene prompt editor, 47 stars); ComfyUI-MiniMax-H3-Guide (366 stars); ComfyUI-MiniMaxH3-Timed-References; ComfyUI-MiniMax-H3-Edit; ComfyUI-H3-Grok-Bridge; ComfyUI_UltimateSDUpscaleGuider_H3.
  - Hugging Face also has `ethanfel/H3_Cinematic_Multishot_Coverage` (2026-08-24; not opened).
- **"comfyui_fearnworksnodes" badge:** the public repo fearnworks/ComfyUI_FearnworksNodes (Apache-2.0, 25 stars, updated 2026-09-02) holds only token-count and file nodes. The H3 loop nodes carrying that badge are **not** in it. UNVERIFIED: the badge is probably a mis-attributed pack name in his install. The first wave hit the same wall.
- **MiniMax H3 latent upscaler, KJNodes Sage attention, taeh3:** seen on screen. The latent upscaler was looked up by the first wave (LBH-123-AI); the others were not looked up separately.
- **ChatGPT image** (the sheets) and **an ElevenLabs-style voice preview mp3**: named only by file name.

#### Skill-ready lines for a studio whose films must read as filmed
1. **One plan node holds every scene, with a shared prompt prepended to each (6:10–6:32).**
   - It holds identity text per character, voice-to-speaker binding, look rules, a ban list, camera rules, performance rules, continuity rules, story rules and global settings.
   - Scene prompts then hold only that scene's shots.
   - The shared PERFORMANCE block is the closest thing seen to the CEO's "natural movement" ask: "Small facial expressions are preferred over exaggerated acting. Hands, eyes, posture and body weight should behave naturally." Its effect is not shown against a version without it.
2. **Bind each voice to a speaker ID once (6:19, 4:04).** "<Audio n> is the dedicated voice-timbre reference for @x (S1)"; "S1 is always @x". Every line is then written as `@x (S1) … <d>[English] … </d>`. For multi-person dialogue ads this keeps speaker attribution unambiguous.
3. **Generate scene by scene with a 22-frame guide carried into the next scene, and gate every scene (8:08–9:16).** Use Approve, Retry or Reroll with every take checkpointed. Fix one bad scene without re-rendering the film. This is the production structure for longer ads.
4. **Respect H3 frame counts of 17n+5 (5:48).** For example, 141 frames = 5.875 s at 24 fps.
5. **Draft at 1216×704, 20 steps, no turbo LoRA; then upscale (5:50, 7:56).** The upscale is a 1-step, 0.20-denoise latent pass to 1920×1080, tiled 864×480 with 17-frame temporal overlap. Do not change those tiles.
6. **Use a live step preview and stop bad takes early (2:48–3:06).** "Model Preview Override" with tiny VAE taeh3.
7. **Grey-background turnaround sheets plus words (3:22).** Head close-ups in two angles plus full-body front, side and back, one costume per sheet. The same features are restated in `subject_definitions` with "Do not redesign …".
8. **Have an LLM write the plan, then edit it (7:20–7:47).** Give it the sheets and a schema (Duration, References, Objective, Camera, Action, Dialogue, End state). Each scene ends with an "End state" and a handoff.

---

## Reference-kit lines (each kind of reference input seen in these two videos)
| Kind | Content and layout | How made | How attached | Mistake it prevents | Source |
|---|---|---|---|---|---|
| Character turnaround sheet | Landscape about 1680×938, grey studio backdrop, no labels. Two head close-ups (three-quarter, profile) plus full-body front, side, back; one costume | ChatGPT image ("ChatGPT Image Aug 29, 2026 …") | Load Image → tag node (`tag=jinx`, `scenes=all`) → scheduled ref chain; called as `@jinx`; features restated in `subject_definitions` + "Do not redesign her face, hairstyle, body proportions or clothing" | Face, hair and wardrobe drift across 9 separate scene generations | pj6U 03:22, 06:19 |
| Character portrait, one per role | Half-body, in costume, studio grey backdrop, one soft key, labelled by role (DETECTIVE, SUSPECT) | Not stated (on Gumroad) | `<Picture 1>`/`<Picture 2>` + `subject_definitions` with age, face, wardrobe, voice | Identity mix-ups between two people. But the cinematic setup still gave the punchline to a headless torso, so the portrait alone does not fix blocking | wd5J 06:08–07:31 |
| In-situ character portraits | HOST, LADY, GUEST each lit by the scene's own candlelight, in costume | Not stated | `<Picture 1–3>` + role text | Light mismatch between reference and scene in low-key shots. A missing guest still happened in the cinematic setup | wd5J 10:53–12:20 |
| First-frame still | One photoreal still of the exact opening composition | Not stated | `[keyframe completion + reference generation]` + retention line "fully_preserved - the composition … kept as the opening frame" | Composition and light drift at the start | wd5J tests 1, 2, 3, 5 |
| First + last frame pair | Two stills of the same location and lens: start and end states | Not stated | `[keyframe completion]`; "<Picture 2> is the last frame of [Shot 1]"; "The shot ends on <Picture 2>" | The action ending somewhere else. Both models landed it, though a background element (the neon arch) still blinked | wd5J 09:28–10:49 |
| Voice reference | One mp3 voice sample per speaker (`voice_preview_joshua - calm, casual and confident.mp3`) | Voice-library preview file [INFERENCE: ElevenLabs] | Audio tag node in the chain; "<Audio 1> is the dedicated voice-timbre reference for @shahzaib (S1)", with a list of timbre traits; "S1 is always @shahzaib" | Voice drift between scenes; speaker swap. CLAIM ONLY, not checked by ear | pj6U 03:22, 04:04, 06:19 |
| Written voice (no audio) | "(S1), with a low, rough, salt-cracked voice" | Text | In `subject_definitions` | — (all 14 clips spoke the lines correctly; timbre consistency across clips not tested) | wd5J all tests |
| Previous-scene tail | 22 RGB frames plus 22 audio-context frames of the approved previous scene | Automatic | "Incoming transition: Guide - 22-frame RGB continuation" | Jump cuts in motion and sound at scene joins | pj6U 05:48, 07:47 |
| Approved frame as a new reference | A frame captured from an approved take, saved as a new tagged picture | Review Gate "Capture frame…" | Project Asset Carousel tag | Drift of states the sheets do not cover (from the repo README; not shown in the video) | Context-Loop README |

## Client sign-off lines
None said in either video. Both are solo creator tests; no client appears. The only sign-off structure is the creator's own **per-scene Review Gate** (Approve & continue / Retry / Reroll / Approve & stop, with every take checkpointed), pj6U 08:08–09:16.

---

# Tools named in Part 1, looked up (2026-12-03)
| Tool | What the page says (date) | Verdict |
|---|---|---|
| Seedance 2.5 (ByteDance) | Launched 2026-07-31 ("One-take Creation, Flexible Referencing", seed.bytedance.com); on Dreamina, BytePlus, Artlist, OpenArt and others. **Draft mode**: a two-stage workflow, 480p preview then upgrade of the chosen take to 1080p by draft ID — the upgrade re-renders, it does not enlarge; draft and final billed separately; draft ID valid 7 days (Dreamina page; apiyi docs, 2026-10) | Real. Counter-evidence to the "draft saves credits" claim: a third-party test (Atlas Cloud blog) found drafts cut waiting from ~7.5 min to under 2 but upgrades cost almost as much as going straight to 1080p, so a whole film saved ~6% — the saving is in rejected ideas, not in money per kept shot |
| Seedream 5.0 Pro ("Dola Seedream 5.0 Pro") | Announced with Seedance 2.5 on 2026-07-31 (CapCut newsroom) | Real (kaye, Kieft) |
| Seedream 5.5 | Only a third-party page ("Seedream 5.5 is live on Atlas Cloud — native transparent PNG & 80+ round editing"); no official launch post found | Used on screen by Lundström and Jack (model chip reads "Seedream 5.5"); official date unverified |
| HyperFrames (HeyGen) | Open-source framework that renders HTML/CSS/seekable animation to deterministic MP4; CLI, Claude connector and Claude Code plugin (github.com/heygen-com/hyperframes; claude.com/connectors/hyperframes-heygen) | Real. Licence claim (Apache 2.0) seen only on a mirror — check the repo before use |
| Ultimate Vocal Remover | GitHub Anjok07/ultimatevocalremovergui, latest tagged v5.6 / PyPI v5.6.1; Lundström's screen (13:44) shows the maker's site announcing UVR6 for Windows on 2026-12-11 | Real, free; v6 not yet released |
| Nano Banana Pro / Google Flow; Topaz Video; Artlist; Premiere Pro | Established products; not re-checked in depth | Real |
| Claude (Opus 5.5 High/Extra/Medium on screen) | Model labels as seen in the four videos | — |
| Higgsfield Cinema Studio, Soul Cinema, Blender plugin, Genjutsu | Excluded sponsor; existence only as seen on screen | Not evaluated (CEO exclusion) |
Part 2's tools are looked up inside the fork sections above.

---

# A) The reference kit, as the professionals build it
One specification drawn only from what was seen in these eight videos. Source tags: **L** Lundström
(jc0Qh09Qrlo), **K** kaye (zZ1bgIaoPas), **J** Jack (7FjbGrBvKnQ), **Lu** Lume (KqRQEx8jbq4), **Z** Kieft
realism (Zo8KaTs0l6k), **F** Kieft iPhone (FJfMTvZvX7w), **W** AI Brief LoRA test (wd5J-fDh3wM), **P** AI Brief
multi-character (pj6UU2LiUfc).

## A.0 Rules that apply to every sheet
- One sheet = one image, landscape (16:9 at 2K–3K; K 05:53 "16:9 · 2K"; L 07:57 "16:9 / 3K"; Z 04:28 "16:9 at 2K";
  P ~1680×938). Plain seamless background — light grey (L 08:51), mid-grey (J 04:35; K cars 06:06; P 03:22),
  flat #B8B8B8 (Z 04:28), or white (K 05:53; Lu 04:27). Even soft studio light, contact shadow at most
  (K 06:06; J 03:52 "soft key light from the upper left, gentle fill from the right").
- No text on the image except where text is the point (L's detail captions; Lu's dimension caption) — the
  prompts ban it: "No text, no watermarks, no extra figures, no background environment" (J 03:52), "No logos.
  No text. No grain overlay" (Z 04:28), "no props, no text, no captions anywhere on the sheet" (K 06:06).
- Photoreal, not illustrated: "Photographed, not illustrated" (Z 04:28); "Style inversions: technical
  drawings, blueprints… sterile CGI, cartoon" (K 06:18); "natural pores… No… plastic skin" (K 05:53);
  "realistic skin texture, with individual hair fibres, skin pores" (J 03:52).
- All wardrobe unbranded unless the brand is the client's (J 03:48; K car "absolutely NO brand logos or IP").
- Identity comes from real photographs of the person: 2 photos (K 05:53 "@Image3 and @Image4, two photos of
  the same woman"; J 03:48 two selfies, three-quarter left and right) or one portrait (Z). Wardrobe from
  separate garment references (K 04:02 Pinterest). Reference order is fixed and stated ("Keep the reference
  images in the same order", K 05:53; "the image tags assume this attachment order", J 07:00).
- Write the prompt with the LLM in a fixed skeleton (K 06:06–07:10): FORMAT · THE ONE TRICK · THE N MOST
  IMPORTANT RULES, each ending "IF … THE SHEET IS WRONG. HARD FAILURE CONDITION." · COUNT (every countable part,
  zeros included) · BANS grouped by named "inversions" (the likely wrong versions of each attribute). Close
  with a check instruction ("Check that all three views show the same unmarked white car before moving on",
  K 06:18).
- Generate several, pick one by eye against the source photos: 4 per run, ~24 candidates (K 05:45); 2 per run
  (J 04:15). Check the chosen sheet against the source — a scar moved between portrait and sheet and was then
  propagated (Z 03:56 → 05:13).
- Name every saved reference with a handle and a type, and call it by that handle in the video prompt:
  `Headphone-girl · Character`, `Headphones · Prop`, `ROOM · Location` (L 08:59); `@Mark`, `@CaveEntrance`,
  `@Heater` (Lu 08:46); `@jinx` (P 03:22); `@[Image 4](image_4) is Jack` (J 07:00). Handles are not labels:
  typos (`OUTISDE-2`, `MEDOW-1`) are harmless as long as prompt and library agree (L).
- In the video prompt, restate in words what each reference fixes and what it must not pass on: "keep his
  face, hair and clothes exactly as they are in it" (L 10:04); "Environment reference only" (J 07:00);
  "@ImageN only for <item>", "Do not recast. Do not beautify. Do not use the image background" (Z, F); "Do
  not redesign her face, hairstyle, body proportions or clothing" (P).

## A.1 Character sheet (identity + wardrobe)
| Variant | Layout | Source |
|---|---|---|
| Full hero sheet | Top row: full body front · left profile · back (feet in frame) · large front face close-up · top-down view. Bottom row of labelled macros: HAIRSTYLE DETAIL · FABRIC TEXTURE · WHITE SNEAKERS · SKIN TEXTURE/FRECKLES · DARK BROWN EYES · COLOR PALETTE (6 swatches) | L 08:51 |
| Wardrobe sheet (4 areas) | LEFT headless front outfit (collar to shoes) · CENTER headless back outfit · UPPER RIGHT chest-up three-quarter portrait, natural hair · LOWER RIGHT enlarged close-up of the key accessory (both gloves) | K 05:53 |
| Three-view | VIEW 1 headless front full body ("as if worn on an invisible/absent head") · VIEW 2 rear full body with head · VIEW 3 extreme head close-up at ~20° three-quarter, "both eyes fully visible", pores and hair fibres | J 03:52 |
| Three-panel | headless front body cropped at neck · full back with head, same height and baseline · frontal face close-up; small accessories removed | Z 04:28 |
| Five-view | front chest-up close-up + full body front · right profile · left profile · back, on white | Lu 04:27 |
| Two-head turnaround | two head close-ups (three-quarter, profile) + full body front · side · back | P 03:22 |
- **Why headless body views (K, J, Z):** the body panels must not carry a second, smaller face competing with
  the close-up ("Both standing views completely OMIT HEAD, FACE AND HAIR, clean invisible-model presentation…
  no wound, stump, mask or blank head", K 05:53).
- **Why a big face close-up at a slight angle (J):** both eyes and the far cheek visible gives the model the
  face's 3D shape; pores and beard hairs at that size feed skin texture into the video (J 04:35 "this will
  give the AI a lot to work with").
- **Body facts in numbers** when the model drifts the build: "175 cm, 50 kg, tall slender narrow frame… not the
  male model's physique" (K 05:53).
- **Prevents:** a different face per shot (K 03:21, Lu 03:46), wardrobe drift, body-build drift; and with
  L's macros, loss of small persistent details (a forearm tattoo in the sheet reappears in the film, L 00:17).
- **Side characters / extras:** a simpler two-panel sheet (full body in costume holding the action prop +
  face close-up in the expression they will play) (L 08:55); every extra who reads on screen gets the same
  three-view sheet as the lead (J 05:33, ~30 extras).

## A.2 State sheets (the same character changed)
- **Wardrobe/condition state:** made by *editing the clean sheet*, same layout ("worse for wear": jacket half
  off, hair loose, flushed) (J 04:57–05:21); "Mark · no jacket — old scars → a new sheet" with a macro of the
  scarred shoulder (Lu 04:47).
- **Story state:** hidden in fur → pregnant → mother with baby (Lu 05:00); **age state:** born → 8 → 13, each
  its own sheet (Lu 06:05).
- **Named by state** and used only in the scenes where the state applies (J: final scene only).
- **Prevents:** the model "inventing" the change differently each time (Lu 06:20), and continuity errors
  between states.

## A.3 Garment / accessory sheet
- The garment alone, front and back, on grey ("Mark's sweater — has to match too", Lu 06:15); single objects
  alone, centred on plain cream/white, each attached "only for <item>" — hat, printed T-shirt, poster (F
  04:40); gloves enlarged inside the wardrobe sheet (K 05:53).
- **Prevents:** a garment migrating between characters or changing; printed text garbling (the shirt text
  held exactly, F 06:20).

## A.4 Product / prop sheet
- Three views of the product on dark grey: three-quarter · front · top (L `Headphones`, 08:59), plus a
  written description of materials and colours and of where it lies at the start ("They lie flat on the desk
  on her right, with nothing beside them, until she picks them up", L 10:04).
- Hero vehicle: three numbered equal blocks — true side · true plan · true front — unbranded first, then a
  **livery/label pass** that may change surface graphics only ("The finished image remains the original sheet
  with only its livery changed", K 06:06–06:56).
- Story props show their **working state**: the heater glowing, the beacon's LED lit, the device folded and
  unfolded (Lu 05:25).
- Brand assets as their own references: logo card, end card, the app screen to be placed on the phone (J
  05:50; attached in the final scene, 11:45).
- **Prevents:** product shape/colour drift, invented logos, garbled labels; duplicates ("exactly one mouse…
  never a second one", L 10:04 — the draft had two mice).

## A.5 Creature / large-object sheet
- Side view on white with a **grey human silhouette and a metre ruler**, dimensions written on the sheet
  ("THE CUB – shoulder height 1.4 m, body length 2.8 m"; "THE MOTHER – shoulder height 3.5 m, total height
  5.4 m, body length 8 m"), plus front, three-quarter and head close-up (Lu 05:15). Two-block animal sheet
  (front, side) with COUNT of horns, hooves, saddle parts and BANS by Identity/Anatomy/Attitude inversions
  (K 07:03).
- **Prevents:** scale drift against the actor; species drift ("a cow, heifer, steer…", K).

## A.6 Location sheet / plate
- **One plate per camera set-up**, empty of people: entrance straight-on at eye level; store from ~5 m high at
  45° (J 05:39–05:50, Seedream 5.5, 2720×1536).
- **Built from the blockout camera:** Claude renders the empty grey set from the blockout camera; the image
  model photoreals it with LOCKED (positions, sizes, lens) vs FREE (dressing) written out (L 07:40–07:57).
- **"Lived in by <who>"** — the before/after at L 08:07–08:23 is the clearest shown effect in this set (white
  show-flat → sage walls, rust sofa, bookshelf, low sun through haze).
- **Variants of the same plate:** clean / destroyed room (L); the cave "a month later" (Lu 05:50); a plate
  edited to make physics consistent (door handles removed so sliding doors make sense, J 08:21).
- **Areas of one location as panels** of one sheet: entrance · far wall · spring (Lu 05:35).
- **A standing optical block** appended to every location prompt (anamorphic squeeze, oval bokeh, barrel
  distortion, chromatic aberration at edges; "NO lens flares, NO light streaks, NO floating bokeh circles.
  2.39:1") and a research instruction ("look up online what real race tracks actually look like… Check what
  they shot it on and how it was graded") (K 07:35).
- **In-situ character portraits** lit by the scene's own light for low-key scenes (W 10:53–12:20).
- **Prevents:** sterile rooms (L), the sheet's grey background leaking into an undefined location (L 11:18 —
  seen), wrong time of day/colour cast ("THE ASPHALT IS COOL NEUTRAL DARK GREY, NEVER ORANGE OR AMBER", K 07:50),
  people where there must be none.

## A.7 Motion references
- **3D blockout** (primitives: capsule = person, boxes = props; colour key written in the prompt), split into
  whole-second files, attached as the video reference with "Follow it exactly for camera position, camera
  movement, lens perspective and the timing of every cut… Never copy how it looks" and "The capsules carry no
  body motion: give every character natural human movement that keeps the capsule's position, path, speed
  and facing" (L 09:58). Placeholders that leak are named in the prompt ("The pale diamond shapes… are only
  placeholders", L 12:32 — the draft had diamond flowers). For speed and physics: "the camera and physics
  movement should identically match the blender input reference" (K 13:40).
- **Filmed human performance** (phone, locked tripod, the maker acting both parts), attached as "@Video 1
  defines ONLY the two men's body movement, timing, and physical performance… Do NOT use the actors'
  faces/identity, wardrobe… the static studio camera framing" (F 01:42–03:16). The strongest route seen to
  human motion.
- **First frame / first+last frame stills** for composition and ending (W tests 1–6; Z 05:36 start frame with
  identity lock / blocking + gaze / lens-grade blocks).
- **Previous scene's tail** (22 frames picture + audio) for joins (P 05:48); last frame → next first frame,
  director's call (Lu 09:15).

## A.8 Voice reference
- One audio sample per speaker bound to a speaker tag ("S1 is always @shahzaib") (P 04:04) — CLAIM ONLY for
  consistency; or the voice written in words in the subject definition (W). Native voice from the video
  model, regenerated when it goes "underwater" (Lu 09:44).

## A.9 What goes in the video prompt around the kit (seen across makers)
Style line in camera terms (ARRI Alexa, f/1.2, 180° shutter blur, fine grain; "Skin: Pore-level realism",
L 09:58) · the reference handles with what each governs (all) · CONTINUITY LOCKS: state per shot, props in
which hand, emotional state per shot, screen direction and eyelines per shot, who makes sound when (J 07:00)
· exact counts and exclusions (L, K) · NO MUSIC in the generation (L 09:58, J 07:00, K 10:16) · numbered or
timecoded shots with a lens/move header and action as visible micro-beats (L 10:08, J 07:00) · revisions as
rules tagged "THIS IS A CORRECTION" (K 10:16) and a "What changed" log with likely-failure notes (J 14:40).

---

# B) What a client is shown, and when
Only Lundström speaks of a client in these eight videos; kaye's is a spec film for an uninvolved brand; Jack's
brand is invented; Lume make their own films; Kieft and The AI Brief are tutorials ("none said", Part 2).
So the sign-off map below is mostly built from what each maker shows *himself* at each gate.

| Gate | Artefact | Who shows it / when | Evidence |
|---|---|---|---|
| Concept | 3 routes in Twist / beats / tagline / why-it-works form → one chosen and merged; numbered shot list with act durations | Lundström, internal, before any image | L 03:06–03:52 |
| Script | Script with performance, lighting and camera per scene; the screenwriter's notes to the makers ("don't hold back on her emotion here") | Jack, Lume, internal | J 02:53; Lu 03:26 |
| **Animatic / blockout + asset library** | 50 s grey Blender animatic (cut points, camera, timing) + named reference library (sheets, plates) | **Lundström: "this is the stage where I would strongly recommend you involve the client… before spending all your credits"** | L 09:07 |
| Sheets / image lock | Character, state, prop, location sheets | Every maker locks these before video; Lume: one director approves | L 08:59; K 08:24 "all our assets are locked down"; J 06:00; Lu 03:45 |
| Draft clips | 480p drafts reviewed against blockout/references | Internal only — no maker shows drafts to a client | L 10:44; K 09:49; J 07:20; F 10:21 |
| Final | 1080p (upscaled to 4K by Lume), graded, grain, music and SFX, graphics after lock | — | L 15:00; J 14:52; Lu 11:33 |

**What the makers say goes wrong when a sign-off is skipped**
- No pre-generation client gate: "if you're working with a client who gives feedback on the result… you might
  be stuck in regenerating the whole thing from the beginning" (L 01:29–01:50); the blockout lets you "change
  a small detail… while keeping everything else the exact same" (L 06:42).
- No style/camera decision before the blockout: "the first Blender blockout result… is kind of terrible… I
  didn't specify what kind of style or camera movement" (L 04:17).
- No (or bad) sheets: "you only find out when the shots are already generated and already paid for" (Lu
  11:51); "the AI will give your character a completely different face in every single frame" (K 03:21).
- No human gate per shot: full automation "cost more and we got a worse film" (Lu 12:07).
- Undefined location: the character's sheet background appears in the shot (L 11:18, seen).

**Which sign-offs the fastest makers dropped**
- kaye ("one single evening"): no treatment, no storyboard, no animatic for the whole film, no client — story
  in one spoken sentence, then sheets, then 480p tests; a 3D blockout only for the one shot the model could
  not do (K 11:56). Her pitch to brands is the finished spec film itself (K 16:49).
- Jack ("a couple of days"): no animatic or blockout; script → sheets → 30 s drafts; continuity problems
  patched in the edit with a 5 s insert (J 13:49).
- Kieft (Part 2): the 480p test is the only gate named; "go through your prompt before you hit generate" (Z
  18:24).
- Lume: no per-shot client step, but they **added** a human gate after dropping full automation — the
  director decides continuation and rejects 30–40%.
- Kept by everyone, fast or slow: **the sheet/image lock and a low-resolution draft pass**. Dropped by all but
  Lundström: the **animatic** — and he is the only one who builds a client gate around it.

---

# What I could not do
- Gated material not opened: Lundström's prompts and skills (Skool), Jack's "Cinematic Prompt Engine.md"
  (Skool), Lume's agents and sheet prompts (Skool), kaye's prompt blog post and Blender file (on the excluded
  sponsor's site; the prompts that matter were read on screen).
- 2026-12-03: kaye's page obtained (`obtained/kaye-higgsfield-blogpost/`, no Blender file on it). The four Skool communities (Lundström, Jack, Lume, Kieft) and The AI Brief's Gumroad pack were not obtained: Skool's sign-up demands a password; the Gumroad $0 checkout needs the e-mail address, which the session's privacy guard refused to send. See `../../research/TAKEN-ALL-2026-12-03.md`.
- Audio was not listened to in any of the eight: Lundström's Seedance-vs-music A/B, Lume's invented-language
  voices and "underwater" failure, The AI Brief's voice consistency are reported from transcript and screen
  only.
- Some prompt text ran past the visible box and is quoted up to the cut ("…"): Lundström's Seedream plate
  prompt and the end of the style block; kaye's rules D–I.
- Lume's tool screens are designed illustrations, not recordings; their real Dreamina settings were not seen.
- Jack's "4K" step is not on screen (the button reads 1080P); grain/sharpen values in his adjustment layer are
  not shown; kaye's final credit total is not legible.
- Jack's cut sheets 6–17 were replaced by a 1 fps sample of the same span (a superset of the scene changes).
