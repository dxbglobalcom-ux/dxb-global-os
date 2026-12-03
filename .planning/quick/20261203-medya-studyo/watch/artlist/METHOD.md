# Blender grey-box previs → Seedance 2.5 — the method, as watched

Source: Artlist (YouTube channel `@artlist_io`), "How to Control AI Video Camera Moves with Claude + Blender
(Seedance 2.5 on Artlist)", https://www.youtube.com/watch?v=b5RI-tdtyE0 — 17:17, uploaded 2026-11-11,
142,965 views when read on 2026-12-03. Presenter shown in the Claude UI as "Jordan".

## 0. What was done (evidence of the watch)

- Picture: 720p/24 fps file `~/.cache/link-watch/artlist-b5RI-tdtyE0.mp4` (17:17).
- `watchall.sh … cuts` → 206 cut frames, 18 contact sheets — **all 18 read**
  (`frames/artlist-b5RI-tdtyE0-cuts/sheet01–18.jpg`).
- The cut detector missed most screen segments (slow slides on a peach background), so I also extracted
  **one frame per second (1,037 frames)** to `frames/fps1/` and read 9-frame sheets **every 2 s from 01:12 to
  17:16** (`frames/sheets/s*.jpg`, 47 sheets) — the whole screen-content part of the video. Where text mattered
  I read the 1280×720 frame itself or a 3–5× crop (`frames/full/`).
- Transcript: re-made today with `watch.sh` (`transcripts/artlist-b5RI-tdtyE0.txt`, local faster-whisper-small,
  YouTube had no subtitles); identical in wording to the earlier transcript.
- Video description read with yt-dlp (it carries the chapter list, links, costs and the four tips — quoted
  where used).
- Not seen: nothing skipped; but see §5 — the Claude chat screens are re-created animations, not raw
  screen recordings, so "what Claude said" is what the editor chose to show.

## 1. Topic map (time → topic → what is on the screen)

| Time | Topic | On screen |
|---|---|---|
| 00:00–00:14 | Cold open | Clay shots wiping into AI shots (spiral ramp from above, cars, pink-haired girl with bubble gum) |
| 00:17 | Promise | Slider card "BLENDER BLOCKING / AI RENDER" — grey garage vs AI frame |
| 00:21 | — | Claude window with user bubble "Build the Blender blocking for the garage drift shot" |
| 00:25–00:45 | The problem | AI shots of the spiral garage (one overlay "OVERHEAD · SPIRAL RAMP"); Artlist "Start with your idea" box with "Auto / 1080p / 5 Sec", End Frame slot |
| 01:10–01:20 | Setup overview | Diagram: Artlist ⇄ Claude ⇄ Blender, icons image/video/sparkle and cube/camera/light/keyframes |
| 01:22–01:46 | "SETUP · STEP 01 Install Blender + MCP" | blender.org (Blender **5.2.3 LTS**, macOS Apple Silicon download); blender.org/lab/mcp-server page; drag the add-on into Blender twice ("1 FIRST DRAG Adds Blender Lab to your extensions", "2 SECOND DRAG Installs the MCP add-on"); Preferences → Add-ons → **MCP** "MCP server add-on for LLM interaction", Permissions Network, Maintainer Blender Lab, Version 1.0.3, License GNU GPL v3.0 or later, Repository User Default; download `blender-1.0.3.mcpb` ("CLAUDE EXTENSION · A .mcpb file") |
| 01:52–02:00 | Install extension in Claude Desktop | Claude Desktop (account "Jordan · Max") → Settings → Desktop app → Extensions → drop the .mcpb → "Blender — Natural language interface with the Python API and documentation" → Install (warning "Installing will grant this extension access to everything on your computer…"); "then reopen it" |
| 02:04–02:16 | Troubleshooting | Claude: "What do you see in my Blender scene?" → "Blender · Not connected · Looking for Blender tools · I can't"; Blender badge "MCP Bridge Server · not running" → Preferences → MCP → **Start MCP Bridge Server**; "Online access · off" → System → Network → **Allow Online Access** → "Online access · on" |
| 02:21–02:34 | "SETUP · CONNECT ARTLIST" | artlist.io/mcp "Artlist is now inside Claude"; tabs Claude / ChatGPT / VS Code; 01 Copy the MCP URL `https://mcp.artlist.io/mcp`; 02 Connectors → Add custom connector, name it Artlist; 03 Connect and authorize. Claude Settings → Connectors → "Add custom connector: Name / Remote MCP server URL"; Settings → Capabilities → Allowed domains (github.com, pypi.org) → add `*.artlist.io` |
| 02:40–02:46 | Test | "What do you see in my Blender scene?" → "Reading your Blender scene · Found 3 objects · Cube / Camera / Light" |
| 02:48–02:54 | Demo | "Build me a city block scene in Blender" → steps "Planning a city block layout… Creating the ground and street… Blocking out six buildings… Adding rooftops and street lamps… Placing the camera and sun light"; pill "Blender connector · free"; card "Claude TOKEN USAGE Current session 32% used" |
| 03:00–03:06 | Cost teaser | Animated counters (Artlist / Claude cards, numbers rolling, then "$???.??") |
| 03:11–03:14 | "BLENDER · FIRST LAUNCH" | default cube scene, Location 0 m, Scale 1.000 |
| 03:24–03:34 | **Describe as a story** (example template) | Prompt typed (see §2.2 P0) |
| 03:38–03:52 | **His real first prompt** + storyboard | Prompt P1 (§2.2); Claude generates **six storyboard frames with Artlist**, cards labelled "FRAME 01 Getting into the car … NANO BANANA 2", "Frame 02 Orbiting the two cars", "Frame 03 Diving down the spiral", "Frame 05 Cars coming at camera", "Frame 06 Hero shot — cap off on the spoiler"; status "…frames with Artlist · 5 of 6" |
| 04:08–04:24 | **Build prompt** | "Here are six storyboard frames to lock the look before we build. Artlist · Generated 6 images"; prompt P2; Claude "On it — building the scene in Blender now. Blender · create Garage_Spiral — 5 levels; Blender · add Pillars × 24, Rooftop, Finish_Line"; Blender overlay "Claude is building the scene · 7 / 8" |
| 04:28–04:38 | The built world | Blender window title `garage_drift_v5 (C:\Users\Jordan\Documents\Artlist Video 05 - Blender Blocking\garage_drift_v5.blend) - Blender 5.2.0 LTS`; city of grey boxes, two tiny cars, pedestrians as box+sphere figures; timeline camera markers `CAM_01_Open … CAM_04_… CAM_06_W… CAM_07_Near… CAM_11_… CAM_12_To… CAM_13_Elevator CAM_14_Bottle` |
| 04:40 | Clay player | pink box-mannequin girl sitting on a rail with phone and green bottle; player "00:25:02 / 00:30:00 · 480p · CLAY" |
| 04:42–04:58 | Reviewing the blocking | Reel overlay "REEL 01 · GARAGE_DRIFT_V2 BLOCKING · CLAY … SHOT 01 · RUSHES … 24 FPS · 1920×1080"; notes "the driver — WAY TOO FAST 0.5 sec?!", "No human gets in a car th[at fast]", "reads like a ZOOM BLUR not a real ca[mera move]", sketches "BOLT ARM — a re[al…]", "CRANE / DOLLY IN — move the camera — don't zoom", "push-in … needs a real camera path" |
| 05:05–05:14 | What the bad blocking produced | "AI RENDER · SEEDANCE 2.5" with inset "CLAY BLOCKING · BLENDER" (v2): man walking past crowd, getting into the car, wheels smoking, girl between cars |
| 05:21–05:32 | Hidden-car problem | Spiral seen from above, only the purple car visible ("V2 · BLOCKING" player 00:19:22/00:30:00); Blender view of the yellow car hidden under the ramp |
| 05:41–06:04 | **Revision prompts** | P3, P4, P5, P6 and Claude's replies (§2.2) |
| 06:13–06:20 | Artlist generator | "Start with your idea" · Image Reference · Video Reference · `garage_drift_blocking.mp4` attached · "Video ▾ · Seedance 2.5 ▾ · 16:9 / 1080p / 30 Sec ▾ · Style kit ▾ · Unlimited (toggle) · Generate"; presets row (Freeze and Rewind, UGC Product Ad, Extend Video, Explore All Presets, Start Image Editing) |
| 06:22–07:02 | **Prompt request to Claude** | attachments: clay video + Jordan sheet, Curtis sheet, Pink-haired girl sheet ("START LINE · Pink-haired girl · blows the bubble at the start line"), "HERO CAR · Black drift car", "Purple drift car" sheet, + a location image (dark alley); prompt P7; token card "68% used" |
| 06:44–06:48 | "ONE CHAT" side panel | "BLENDER SCENE Built, edited, rendered" → "ARTLIST PROMPT Written in the same chat" → "Same chat, start to finish" |
| 07:07–07:20 | Character tags | Artlist References library (IRIS, HIROSHI, Gerald, RUTH, … "Jordan Sheet B" Character / Male / "Use character"); prompt P8; Claude returns the REFERENCES block (§3.2) |
| 07:21–07:28 | Paste into Artlist | tag chips "@Jordan Sheet B Character · @Artlist Car Prop · @CURTIS SHEET 01 Character · @Curtis Car Prop · @Pink Girl SHEET Character"; overlays "5 REFERENCES TAGGED automatically" → "12 REFERENCES TAGGED automatically"; shot list visible (§3.2) |
| 07:47–08:18 | **First generation (with blocking)** | 30 s AI film (described in §4) |
| 08:22–08:30 | Side-by-side | "AI RENDER · SEEDANCE 2.5" next to "CLAY BLOCKING · BLENDER" for street, spiral, rooftop bottle; the bottle-pop circled |
| 08:37–09:08 | **Same prompt without blocking** | the video reference chip is removed (×) and the generation re-run; 30 s result |
| 09:12–09:48 | Critique of no-blocking run | stamps "FIRST PASS", "getting in BACKWARDS? …he's facing the back of the car", "CAMERA SWEEP · TOP VIEW", "✓ GOOD these two, back to back", "losing control?! ✕ OFF PLAN", "where are they all / too many cars, all in the wrong pla[ce]", "opposite directions??", "the cars aren't even close… popped on its own??" |
| 09:56–10:14 | Fixing only sections | Premiere-style editor "SEEDANCE EDIT", markers "01 BEGINNING / 02 MIDDLE / 03 END"; cards "Prompt problem? QUICK FIX · IN CLAUDE" / "Bigger changes? RE-ANIMATE · IN BLENDER" |
| 10:16–10:42 | Re-animating the ending | "change this ending — bored and on her phone, like at the start"; new storyboard sketch annotated "DISINTERESTED · ON HER PHONE", "SPOILER CLIPS THE CAP", "CASUALLY HOLDS IT UP", "BOOK-ENDS HER CHARACTER"; prompt P9 and Claude's reply (§2.2) |
| 10:54–11:04 | Failure shown | "BLENDER · FOLLOW-UP elbow's all wrong" → "SEEDANCE 2.5 · RENDER …same bend" → "copied it literally" (gazelle-leg sketch) |
| 11:18–11:28 | Geometry rule | "Make the blocking clearer and more exact in its geometry" → "Tightening every edge — real panel lines, wheel arches, spoiler and lights, so Seedance locks onto exact shapes. Rebuilding with exact geometry"; "Make the elements simpler and less defined" → "Stripping it back to one plain block — no detail, so Seedance has room to invent the rest. Simplifying to basic blocks" |
| 11:33–11:48 | Cutting the clay video | Adobe Premiere Pro: right-click → **Scene Edit Detection…** → "Apply a cut at each detected cut point" ✓ → Analyze; sequence `garage_drift_v4_blocking_m…`; three short pieces kept |
| 11:49–12:01 | New 3-scene prompt | attachment `garage_drift_short.mp4 · MP4 · 0:04`; prompt P10; Claude's "3-shot prompt, same references and tags" (§3.2); token card "88% used" |
| 12:10–12:24 | **Draft mode** | settings panel: Aspect ratio Auto / **16:9** / 9:16 / 1:1 · Resolution **Draft** 480p / 720p / 1080p · Duration slider "30 sec"; tooltip "New! Seedance 2.5 Draft Mode — Generate a fast, low-cost 480p draft, then render in 1080p when it looks right."; credits card "SEEDANCE 2.5 · CREDITS Draft 480p · 4 sec 800 credits / Full render 1080p · 30 sec 30,000 credits"; draft card "480P · DRAFT … Render in 1080p"; an unrelated shoe-ad draft costing "1,600" |
| 12:27–12:32 | Swap in | "ARTLIST → PREMIERE Swap in the fixes · ARTLIST · SEEDANCE 2.5 · 3 fixed sections · 6s · Downloaded"; FIX 1/2/3 laid on V2 over V1 |
| 12:46–12:56 | Finished cut (no music) | |
| 13:06–13:44 | Music | Artlist catalog track "Trippin — Song by Yarin Primak, messwave"; Capabilities → Allowed domains `*.artl[ist.io]`; Claude: "Place the perfect Artlist track for this drift scene" → "Artlist · Searching Artlist music: drift, racing, high energy · Ranked 3 tracks against the scene · High End Narcissism (OLLIGAN · Breakbeat · 127 BPM, BEST FIT) / HELL FM (ZISO · Industrial beats · 120 BPM) / Scared Inside (Flint · Hip-hop beats · 140 BPM) · Downloaded High End Narcissism"; audio strip in Blender's timeline; overlay "BLENDER · BLOCKING · TRIPPIN · YARIN PRIMAK, MESSWAVE · 91 BPM · READING AUDIO · BAR 1 · BEAT 4 … trippin.wav → blender project", then "SEEDANCE 2.5 · GENERATED" frames to the beat |
| 14:03–15:12 | Four tips | "TIP 01 · SEEDANCE Look-alikes get mixed up" (✕ Swapped bodies mid-race → ✓ Different colors ✓ + different shapes, "Sloped back · single-stripe tail light"); "TIP 02 Tiny moments get skipped" (✕ First try: drove right past ✓ Cap bigger + bright red ✓ Camera moved in close ✓ Seedance latched onto it); "TIP 03 More prompt isn't better" (12,400 → 24,800 "2× the prompt ✕ Result: weirder" → 12,500 "✓ Sweet spot · 12–13k"); "TIP 04 Crowds steal attention" (✕ Drift in your character's look ✓ Fewer extras · simpler background) |
| 15:20–15:26 | When to use it | "CLAUDE · BLENDER · WHEN TO USE IT — Worth it when these matter: 01 Timing · 02 Lots of moving parts · 03 A specific camera path" |
| 15:40–15:50 | Scope of Claude's build | "Everything Claude built: ✓ Streets ✓ Parking garage ✓ Roof ✓ Both cars animated ✓ Every camera · Rounds of changes ●●●●" |
| 16:04–16:20 | Claude cost | "YOUR PLAN Claude Max 5x $100 / month · MONTHLY USAGE 80% (Nobody uses 100%) · THIS SCENE · ALL THE BLENDER WORK $1.26" |
| 16:28–16:46 | Artlist cost | "SEEDANCE 2.5 · ONE 30-SECOND GENERATION · 1080P … Full scene · 30s at 1080p 30,000 credits · 3 fixes · 6s · run twice 2 × 6,000 = 12,000 credits · Three fixes, about 6 seconds total · Whole scene 42,000 credits" |
| 16:48–17:16 | Unrelated | Subscriber motion-graphics brief challenge ("Built with Claude + After Effects"), winner "Gui Morilha" |

## 2. The pipeline, step by step, exactly as he does it

### 2.1 Tools and connection (seen 01:10–02:46)

1. **Blender** (free) — setup screens show macOS, Blender 5.2.3 LTS; the real working file is on **Windows**,
   Blender **5.2.0 LTS** (window title at 04:28).
2. **Blender Lab "MCP Server"** — https://www.blender.org/lab/mcp-server/ (official, Blender Foundation's Blender
   Lab). Two parts:
   - **Add-on** `mcp-1.0.3.zip` → drag into Blender **twice** (1st adds the Blender Lab extension repository,
     2nd installs the add-on). Shows in Preferences → Add-ons as **MCP**.
   - **Claude extension** `blender-1.0.3.mcpb` (MCP Bundle) → Claude **Desktop** app → Settings → Desktop app →
     Extensions → drop file → Install → **fully quit and reopen Claude**. He says: "This part only works in the
     Claude desktop app and not the browser."
   - If Claude says "Not connected": Preferences → Add-ons → MCP → **Start MCP Bridge Server**; if asked,
     Preferences → System → Network → **Allow Online Access**.
3. **Artlist MCP** — custom connector named `Artlist`, URL `https://mcp.artlist.io/mcp`, sign in to Artlist.
4. Claude Settings → Capabilities → Allowed domains → add **`*.artlist.io`** (needed so Claude can fetch/download
   catalog music into the Blender project).
5. Test: "What do you see in my Blender scene?" → expect Cube, Camera, Light.
6. Model shown in the Claude composer: **"Opus 5.5 · High"**, mode "Manual". Plan: **Claude Max 5x ($100/month)**.

### 2.2 The prompts, in order (every one that is legible on screen, copied exactly)

**P0 — the "describe it as a story" pattern (03:26–03:34, shown as the example of how to write it):**
```
Block out this scene in Blender. Here's the story:
Where: a rain-soaked industrial street lined with orange streetlights.
Opening: two drift cars roll up, headlights side by side, as a pink-haired girl steps between them and counts them down.
Beats: they launch down the street, drift up a spiral parking garage with tires smoking, then burst out onto the rooftop.
Time of day: late night, wet asphalt, neon glinting off the paint.
Feeling: pure adrenaline, then a cool exhale as she blows a bubble.
```
Narration (03:23): "describe it as a synopsis of your story. Where are we? What happens at the beginning? What's each
different beat along the journey? What time of day is it and what's the emotional result you want the audience to
feel? Don't worry about textures … gray boxes are perfect for context."

**P1 — "my literal first prompt" (03:42–03:56):**
```
Let's block out a short film in Blender. Grey boxes are perfect, it's just for context.
Basic idea: somebody getting into a car on a wet industrial street at night.
Camera: impossible, fluid moves over the top, orbiting the two cars, then diving straight down the spiral parking garage.
Intense drift scenes up the ramps, with the cars coming right at the camera.
Hero shot: popping a beer bottle cap on the spoiler of the car, crossing the finish line.
```
→ Claude (via the Artlist MCP) generates **six black-and-white storyboard sketches** with **Nano Banana 2**
("Here are six storyboard frames to lock the look before we build." · "Artlist · Generated 6 images"). Frames:
01 Getting into the car · 02 Orbiting the two cars · 03 Diving down the spiral · 04 (cars on the ramp, rising
arrow; title not legible) · 05 Cars coming at camera · 06 Hero shot — cap off on the spoiler.
**This storyboard step is on screen but never mentioned in the narration.**

**Spoken but not shown typed (04:08):** "give me a very low poly blocked out version of this scene, gray clay render
style, with the only colored elements being for important details and to help distinguish between different cars
and different people."

**P2 — the build prompt (04:12–04:20):**
```
Love these. Use the six frames above as the reference and build the whole thing in Blender for me:
– A spiral parking garage: five levels, concrete pillars, and a rooftop with a checkered finish line.
– Two low-poly drift cars, hero in yellow, rival in purple.
– The driver, plus the girl on the rooftop with a beer.
– An FPV camera that follows the storyboard frame by frame.
Keep it grey-box, name every object, and set it to 24 fps.
```
Claude's report (05:41/06:43):
```
✓ Built Garage_Spiral — 5 levels, 24 pillars
✓ Added Car_Artlist (yellow) and Car_R34 (purple)
✓ Added the driver, the girl and the beer bottle
✓ Set 20 shot cameras from the storyboard frames
Done — the grey-box scene is in Blender: 20 shots, 720 frames at 24 fps. Have a look and tell me what to change.
```

**P3 (05:44):** `Love it. Slow the camera down on the spiral entry and make the drift into the garage tighter.`
→ `✓ Retimed CAM_11_SpiralEntry — frames 420–456 ✓ Tightened the drift line into the garage — frames 385–420 /
Done — the spiral entry holds longer now, and the drift hugs the inside wall.`

**P4 (05:48–05:54):** `Everything is good. But at frame 505 onwards I can't see the yellow car. It needs to be clearly visible and in front of the purple car.`
→ `✓ Moved Car_Artlist in front of Car_R34 — frames 505–720 / Done — Car_Artlist now stays in front of Car_R34 from frame 505 onwards.`

**P5 (05:58):** `Perfect. Now export it.` → `Got it, exporting. ✓ Exported garage_drift_v5_blocking.mp4 — frames 1–720`

**P6 (06:00–06:04, with a folder `garage_drift_v5` attached):** `Render a few stills and a preview into this folder, then check your own work.`
→ `✓ Rendered 4 stills — frames 91, 391, 421, 661 ✓ Exported garage_drift_v5_preview.mp4 / Checked all four stills and the preview — everything looks correct.`

**P7 — asking for the video prompt (06:22–07:02), attachments: clay video, 5 reference sheets, 1 location photo:**
```
Here's the clay render we just exported, plus my reference sheets.
Who's who:
• Jordan is the hero character.
• Curtis is the rival character.
• The pink-haired girl blows the bubble at the start line.
Jordan drives the black car, Curtis drives the purple one.
Look & feel — let's really sell this:
• Moody industrial alley at night, lit only by streetlights.
• Warm sodium glow, deep shadows, wet asphalt, red tail lights.
Match this location:
```
**P8 (07:12–07:20):**
```
Use my Artlist character tags in the prompt:
Jordan (hero)  @character-242323
Curtis (rival)  @character-242319
Pink-hair girl  @character-242313
Artlist car  @character-242139
Rival car  @character-242140
```
(The Seedance prompt Claude returned is in §3.2.)

**P9 — re-animating the ending (10:34–10:42), with a new storyboard sketch attached:**
```
Change the girl's reaction at the end — match this storyboard:
• Frames 602–650: she's disinterested, on her phone, blowing a bubble.
• Frame 653: she casually holds the bottle out for the yellow car.
• Frame 708: the spoiler clips the cap off at the finish line.
Bookend he[r character …]   (rest scrolled off)
```
→ `✓ Posed Girl — frames 602–650: on her phone, blowing a bubble ✓ Frame 653: arm out, holding Beer_Bottle toward
Car_Artlist ✓ Frame 708: Car_Artlist's spoiler clips the bottle cap / Done — she's posed for frames 602–720. Here's frame 653:` + a render of the pink box-mannequin.

**Geometry-control prompts (11:18–11:28, demonstration on a car):**
`Make the blocking clearer and more exact in its geometry` · `Make the elements simpler and less defined`

**P10 — after cutting the clay video in Premiere (11:52–11:56), attachment `garage_drift_short.mp4 · 0:04`:**
```
Here's the shorter version, just 3 scenes now.
Give me a new prompt on the same reference structure, with the same character tags as before.
```

**Music (13:20):** `Place the perfect Artlist track for this drift scene`

### 2.3 What Claude built in Blender (seen)

- **Level of detail:** grey boxes and cylinders only. Streets = flat slabs; buildings = untextured boxes; garage =
  stacked ring ramps, 24 pillars, rooftop with checkered finish line. Cars = box body + box cabin + cylinder
  wheels, flat colour (hero yellow with a red stripe and one round taillight; rival purple with four round red
  taillights). After tip 01 the two car silhouettes were made different (sloped back + single-stripe taillight vs
  trunk + four round lights).
- **People:** mannequins — box torso + **faceted sphere head**, bystanders as box columns with sphere heads; the girl
  is a **pink segmented box figure** (limbs as boxes) holding a phone and a green bottle with a red cap. Posed
  keyframe by keyframe (no rig visible; no facial anything).
- **Colour rule (spoken):** grey clay; colour only for important details and to tell cars and people apart.
- **Cameras:** 20 shot cameras switched by timeline markers (`CAM_01_Open … CAM_14_Bottle` visible); FPV-style
  moves, top-down spiral, "elevator" shot rising in the shaft.
- **Timing:** 24 fps, 720 frames = **30 s**, one continuous world ("an entire world where this all happened in one
  continuous move except for this little jump-start at the very beginning").
- **Versions:** v2 (bad, "way too fast", zoom-like moves) → … → v5 final; he says "four rounds of changes".
- **Self-check:** with a folder shared, Claude renders stills + a preview mp4 and inspects them ("check your own work").

### 2.4 How the previs is rendered (seen + labels)

- Look: flat grey "clay matte" (solid, unlit-looking shading, light-grey/dark-grey faces, flat colours). The render
  engine is **not named on screen** (looks like Workbench/solid viewport — INFERRED).
- Overlay labels conflict: reel slate says "24 FPS · 1920×1080"; the player card says "480p · CLAY". File:
  `garage_drift_v5_blocking.mp4`, frames 1–720 (30 s). In Artlist the attached file is named
  `garage_drift_blocking.mp4`.
- The clay MP4 has **music laid in** only for his review (Artlist track placed into the Blender project); whether
  that audio went to Seedance is not said.

### 2.5 How it goes into the video model

- Artlist web app → Video → **"Start with your idea"** box → **Video Reference** slot = clay MP4
  (`garage_drift_blocking.mp4`). Image references are **not uploaded separately**: the prompt's `@character-…`
  tags auto-attach the saved Artlist reference sheets (chips: @Jordan Sheet B Character, @Artlist Car Prop,
  @CURTIS SHEET 01 Character, @Curtis Car Prop, @Pink Girl SHEET Character; "12 references tagged automatically").
- No depth/pose pass, no start frame, no first/last frame — **only the clay video + tagged sheets + prompt**.
- The generation itself is run in the **Artlist web UI** (he pastes the prompt), not through the MCP.

## 3. The video-model side

### 3.1 Model, mode, settings (seen 06:13–06:20, 12:10–12:24)

- **Seedance 2.5 on Artlist** (ByteDance model). Mode on screen: "Video" with an attached Video Reference =
  Artlist's **Reference-to-Video (multimodal references)** mode per Artlist's help page (not named in the video).
- Settings bar: `Video · Seedance 2.5 · 16:9 / 1080p / 30 Sec · Style kit · Unlimited (toggle, off) · Generate`.
- Settings panel: Aspect ratio Auto / 16:9 / 9:16 / 1:1; Resolution Draft · 480p / 720p / 1080p; Duration slider to
  30 sec; Audio toggle (on) in the draft-mode panel.
- Clip length: **one 30 s clip, one pass, multi-shot** (cuts inside one generation).
- Prompt length: his sweet spot **12,000–13,000 characters**; doubling to ~24,800 "got weirder".
- No other video model is used. Image model for the storyboard: **Nano Banana 2** (via Artlist MCP).

### 3.2 The prompt (as much as is legible)

Header written by Claude (07:20, 11:49):
```
REFERENCES
@character-242323 — the hero driver. Match his face, build and wardrobe exactly to this character sheet. He drives @character-242139.
@character-242139 — the hero car (the Artlist car). Match its body, paint, livery, decals, wheels and windshield banner exactly to this character sheet.
@character-242319 — the rival driver. Match his face, long hair, tattoos, build and wardrobe exactly to this character sheet. He drives @character-242140.
@character-242140 — the rival car. Match its body, paint, livery, stickers and windshield banner exactly to this character sheet.
@character-242313 — the woman. Match her face and exact look to this character sheet in both of her scenes: long straight hot-pink hair with blunt bangs, smoky black eye makeup, nose ring and ear piercings, cropped white [… cut off]
```
Shot list (07:26, 12:01 — shots 10–16 visible; 1–9 and 17+ never shown):
```
Shot 10 — (0:12.5–0:13) Locked ground-level camera on the outside edge of the corner exit. Both cars drift sideways straight at the lens; the flank of @curtis-car slides past within a metre of camera. At 0:13.6 one fast whip pan follows them and stops dead by 0:14; they drift off down the straight toward the spiral parking garage in the distance.
Shot 11 — (0:15–0:16) Camera rigged just outside the driver's window of @character-242139, moving with the car at speed, looking across the cabin: @jordan-sheet-b in sharp profile in the foreground, both hands on the wheel. Through his passenger window, @curtis-car runs alongside at the same speed with @curtis-sheet-01 at the wheel. Both drivers turn their heads and lock eyes across the gap; street lights streak past outside.
Shot 12 — (0:16–0:16.8) High camera behind the cars as they rocket down the straight toward the spiral parking garage ahead, the two concrete entrance beams visible in front of it.
Shot 13 — (0:16.8–0:17.5) Locked camera directly above the narrow gap between the two concrete entrance beams, looking straight down. Both cars flash through the gap beneath at extreme speed, side by side, @artlist-car ahead by only inches.
Shot 14 — (0:17.5–0:19) Inside the garage, camera at ground level in the open central shaft, panning to follow as @artlist-car flicks into a drift onto the start of the upward spiral ramp, @curtis-car right beside it on the inside line.
Shot 15 — (0:19–0:21) Camera in the centre of the open shaft, looking straight down, rising steadily up; only fragments of the cars show through the gaps between ramp levels below as they drift steadily upward around the spiral.
Shot 16 — (0:21–0:25) Elevator shot: the camera in the centre of the open shaft rises perfectly vertically at the same rate as the cars climb, no other motion, looking horizontally across the shaft at the far half of the spiral. The two cars drift into frame side by side, drift out of frame, then drift back into frame on [… cut off]
```
Fix prompt (06:48, 11:58):
```
REFERENCES — same character sheets as the full race:
@character-242323 — the hero driver. He drives @character-242139.
@character-242319 — the rival driver. He drives @character-242140.
@character-242313 — the woman. Same exact look as before.

3 SHOTS · match the new clay video's timing and camera moves
Shot 1 — (0:00–0:01) Match clay shot 1: same camera position, lens and move. @character-242139 and @character-242140 launch [… cut off]
```
Pattern: a REFERENCES block that assigns each tag a role and says "match … exactly to this character sheet",
then **timecoded shots to a tenth of a second**, each written as *camera placement + lens/move + subject action +
what passes the camera*, and for fixes an explicit "match clay shot N: same camera position, lens and move".

### 3.3 Tries (what is said vs shown)

- Shown/said for the final: **1 × full 30 s generation at 1080p** (the "first generation" 07:47–08:18), then **3 short
  sections (~6 s together) generated twice** to get the fixes. That is the "one or two tries" — for this scene it
  is **said and consistent with the cost slide**, not shown as a counted log.
- **Not counted in his 42,000 credits:** the v2-blocking generations he made "so you can see" (05:05–05:14), the
  no-blocking comparison run (08:37–09:08), any 480p drafts, and the 4 blocking rounds' versions.
- Blocking took ≥5 versions (v2 named on the reel, v4 in Premiere, v5 exported).

## 4. Evidence — previs vs final

| Moment | Clay previs (seen) | AI result (seen) | Kept / not kept |
|---|---|---|---|
| Opening, driver (04:42–04:48 clay v2; 05:06–05:08 AI from v2) | sphere-head box man at a car door; v2 too fast (0.5 s entry) | man in tan jacket walks past a crowd, gets into black car | Action and framing kept; the too-fast/zoom-like timing was also kept — he shows it as the reason to fix blocking first |
| Street launch (08:22 side-by-side) | two box cars receding down a grey alley toward the garage block | two cars receding into smoke toward a lit garage | Camera position, direction and composition kept; garage geometry reinterpreted |
| Spiral top-down (08:24; 05:21 clay, 08:07 AI) | top-down rings, cars on the outer ring | top-down concrete spiral, both cars on the outer ring, yellow stripes | **Camera path and car placement kept closely**; after the P4 fix both cars visible |
| Rooftop bottle (08:26–08:30) | green bottle held out at the rail, cars approaching | girl's hand holds beer bottle, cars approach, cap pops | Position/timing kept; the "hit" was weak — he: "the bottle pop didn't quite hit for me" |
| Fixed ending (10:42 clay; 13:58–14:02 AI) | pink box mannequin sitting on the rail, phone, arm out with bottle | girl sitting on the barrier, phone, bubble gum, arm out with green bottle, car spoiler passes, red cap flies | Pose, prop, timing kept — **including a wrong elbow bend copied from the mannequin** (11:00 "…same bend", "copied it literally") |
| Without blocking (09:12–09:48) | — | same prompt, no video ref: hero faces the back of the car, a car "loses control", cars go opposite directions on the spiral, too many cars, cap pops with no car near | Shows the reference video, not the prompt, is what held camera, positions and timing |

Verdict from the frames: the final follows the previs **closely in camera path, framing, object positions and
timing** (he: "beat for beat, frame for frame", 08:24 — my frames agree for street, spiral, rooftop); it **does not
keep** the previs's look (materials, light, crowds, wardrobe, liveries are invented from the sheets/prompt), and it
**over-keeps** errors in the mannequin (elbow). Failures admitted: cars swapping bodies (tip 01), cap moment skipped
on the first try (tip 02), longer prompt worse (tip 03), crowds causing character drift (tip 04), elbow copied.

## 5. Limits and open questions

- **People acting:** only walks, getting in a car, head turns, bubble blowing. No dialogue, no lip sync, no close
  facial performance is directed by the previs — faces come from the character sheets. The method controls
  *blocking*, not *acting*; mannequin pose errors are reproduced literally.
- **Product detail:** cars are matched by "character sheet" references, not by the previs; no product-accuracy test.
- **Fast action:** works for drifting cars at 30 s, but small fast events get skipped unless made big, bright and
  close in the blocking.
- **What he skips over:** render settings and engine, export settings, how cameras were cut (markers), how the
  location image was used, shots 1–9 of the prompt, the exact credit for drafts, whether the clay audio was sent.
- **Edited/re-created screens:** every Claude chat is a re-animated UI on a peach background (greeting
  "Good evening, Jordan", typing animations); Blender screens look like real recordings. Inconsistencies seen:
  the chat says "Downloaded High End Narcissism" but the beat overlay plays **"Trippin · Yarin Primak, messwave ·
  91 BPM"**; setup Blender is macOS 5.2.3 while the work file is Windows 5.2.0; cost counters roll (e.g. 40,758 →
  42,000); the "Seedance's attention" percentages (71% → 28% → 82%) are illustration, not measurement.
- **Cost claim:** "$1.26" is his own estimate (share of a $100 Max 5x plan, assuming 80 % plan use) — CLAIM ONLY.
  Seen token-meter cards during the build rose 32 % → 45 % → 68 % → 82 % → 88 % of a "current session", which does
  not by itself show $1.26.
- **Artlist pricing today:** Artlist's help page (read 2026-12-03) says 1080p/4K are only produced by rendering a
  480p draft (draft 200 cr/s + 1080p 1,000 cr/s), whereas his screen shows 1080p selectable directly and his cost
  slide counts 1,000 cr/s only. Either the product changed after 2026-11-11 or drafts were not counted.
- **"Unlimited" does not apply to MCP:** Artlist pricing page: "Unlimited generations apply to Artlist — MCP usage is
  credit-based."
- **Artlist is a sponsor-owner here:** the channel is Artlist's own; the method is real but the product placement is
  total (Artlist/Seedance/Claude logos on the car livery).

## 6. Tools, repos, sites — looked up (2026-12-03)

| Name | What it is (checked) | Status / licence / price | URL |
|---|---|---|---|
| Blender | 3D suite | Free, GPL. Latest seen in video 5.2.3 LTS; ours 5.2.4 LTS (build 2026-11-10) | https://www.blender.org/download/ |
| Blender Lab MCP Server | Official Blender Lab MCP: add-on (TCP socket, default `localhost:9876`, env `BLENDER_MCP_HOST/PORT`) + stdio MCP server `blender-mcp` (Python ≥3.10, run via `uv`) | Repo created 2026-02-21, last commit 2026-09-29 ("Include GPL3+ license"); releases v1.0.3 (2026-09-11: `blender-1.0.3.mcpb`, `mcp-1.0.3.zip`), v1.0.2, v1.0.0 (2026-04-27); 41 stars / 46 forks; **GPL-3.0-or-later**; free. Requires Blender 5.1+. **Security warning on the page: "will execute LLM generated code in Blender without any guards … recommended to use a virtual machine."** | https://www.blender.org/lab/mcp-server/ · https://projects.blender.org/lab/blender_mcp |
| Its tools | `execute_blender_code`, `execute_blender_code_for_cli` (runs `blender --background`), blend-file summaries (+ `_for_cli`), `get_objects_summary`, `get_object_detail_summary`, screenshots of window/area, `render_thumbnail_to_path`, `render_viewport_to_path`, API/manual doc search, viewport navigation | from `readme_tools.rst` | same repo |
| Artlist MCP | Remote MCP: generate images/video/music/voiceover, search music & SFX catalog; clients listed: Claude, ChatGPT, VS Code (Gemini "coming soon"); models listed: Nano Banana 2.1, Seedance 2.5, Kling 4.0, GPT Image 2.6, Seedream 5.5, Gemini Omni 1.2 Flash, ElevenLabs; also drives an After Effects plugin (AE 2026 v26.0+) | Free account enough; generations use Artlist credits; "MCP usage is credit-based" | https://artlist.io/mcp · `https://mcp.artlist.io/mcp` |
| Seedance 2.5 (on Artlist) | ByteDance video model: T2V, I2V, first & last frame, **Reference-to-Video up to 50 refs (30 img / 10 video / 10 audio; video refs total <30 s)**, native 4–30 s single pass, multi-shot, timestamped edits, extension, native audio, 24 fps 10-bit | Artlist credits: 480p draft 200/s, 720p 500/s, 1080p 1,000/s, 4K 2,000/s; draft→1080p render option expires after 7 days | https://help.artlist.io/hc/en-us/articles/38194082501021-Seedance-2-5 |
| Artlist plans | AI Starter €19.99/mo (16,500 cr), AI Core €39.99/mo (40,000 cr), AI Pro €99.99/mo (120,000 cr, 3 seats); yearly ≈40 % off | His 42,000-credit scene ≈ one month of AI Core | https://artlist.io/pricing |
| Nano Banana 2 | Google image model, used via Artlist MCP for the six storyboard sketches | on Artlist (Unlimited on Pro tier per pricing page) | — |
| Adobe Premiere Pro — Scene Edit Detection | Cuts flattened footage at detected scene changes ("Apply a cut at each detected cut point") | Adobe subscription | — |
| Claude Desktop + Max 5x | Client used; Max 5x shown as $100/month | — | — |
| Artlist music | Track on screen "Trippin" (Yarin Primak, messwave); chat says "High End Narcissism" (OLLIGAN) | Artlist catalog licence | — |

## 7. Could we run this on our machine? (facts measured 2026-12-03, nothing installed)

- **Blender is installed:** `~/.local/bin/blender` → `/home/dxb/tools/blender/blender-5.2.4-linux-x64/blender`,
  `Blender 5.2.4 LTS` (build date 2026-11-10). It **runs headless**: `blender -b --factory-startup --python-expr …`
  returned engines BLENDER_EEVEE / BLENDER_WORKBENCH / CYCLES and fps 24. GPU: RTX 5060 Ti 16 GB.
- **MCP add-on:** not installed here (`~/.config/blender/5.2/` has no extensions). Meets the "Blender 5.1+" rule.
- **Linux / headless per the connector's own docs:** the add-on talks over a TCP socket; the docs say Blender
  "can run in background or with a GUI"; "background mode requires requests to complete synchronously and rejects
  deferred results"; the `*_for_cli` tools spawn `blender --background <file>` themselves (binary from env
  `BLENDER_PATH`, default `blender`). So scene building and rendering can run without a window; the screenshot tools
  need the GUI.
- **Client:** the video uses the Claude **Desktop** `.mcpb`. The repo documents the other route: `pip install
  git+https://projects.blender.org/lab/blender_mcp.git#subdirectory=mcp` → stdio command `blender-mcp`, which any
  MCP client can launch. `claude` (Claude Code CLI) and `uv` are present here. Registering it in Claude Code
  (`claude mcp add blender -- blender-mcp` or `uv run`) is **INFERRED, not tried**.
- **Artlist MCP in Claude Code:** Artlist names Claude, ChatGPT and VS Code, not Claude Code; it is a remote HTTP MCP
  with Artlist sign-in — use from Claude Code **UNVERIFIED**. Needs an Artlist account (account creation is an
  identity step → CEO).
- **Seedance 2.5 is not local.** Our ComfyUI would need a local video-to-video / control model to use the clay MP4
  the same way — not covered by this video (open question for the lead).
- **Security:** the connector executes LLM-written Python with no guard; its own page recommends a VM. On this
  machine it should run in a sandboxed user/container with only the job folder writable (recommendation).

## 8. Skill-ready procedure — "PREVIS-GREYBOX" stage for a new ad shot

Legend: **[SEEN]** done on screen in the video · **[SAID]** narrated only · **[INFERRED]** my rewrite for our stack.

0. **Decide if the stage is worth it** [SAID 15:16]: use it when *timing*, *many moving parts* or *a specific
   camera path* matter. One simple move on one subject → skip and prompt directly.
1. **Story brief** [SEEN P0/P1]: write the shot as a synopsis — `Where / Opening / Beats / Camera / Time of day /
   Feeling / Hero moment`. Template:
   ```
   Let's block out a short film in Blender. Grey boxes are perfect, it's just for context.
   Basic idea: {who does what, where, when}.
   Camera: {the move — e.g. orbit X, then dive Y}.
   Beats: {beat 1}, {beat 2}, {beat 3}.
   Hero shot: {the one moment the ad is for}.
   Time of day / light: {…}. Feeling: {…}.
   ```
2. **Storyboard frames** [SEEN 03:44, via Artlist MCP → Nano Banana 2; our tool: any local/remote image model —
   INFERRED]: one sketch per beat, black-and-white, titled "Frame NN — {beat}". **Check:** every beat has a frame;
   the hero moment is drawn large.
3. **Build the grey-box** [SEEN P2]. Template:
   ```
   Use the {N} frames above as the reference and build the whole thing in Blender for me:
   – {set: dimensions, levels, key structures}
   – {each moving object, low-poly, each a DIFFERENT flat colour AND a DIFFERENT silhouette}
   – {each person as a simple mannequin; props in a bright distinct colour}
   – A camera that follows the storyboard frame by frame ({one camera per shot, named CAM_NN_{name}}).
   Keep it grey-box, name every object, and set it to 24 fps, {seconds × 24} frames.
   Only colour important details and things that must be told apart.
   ```
   **Checks:** (a) object list named; (b) total frames = duration × 24; (c) look-alikes differ in colour *and* shape
   [SEEN tip 01]; (d) the hero prop is big, bright, close to camera [SEEN tip 02].
4. **Self-review by render** [SEEN P6]: `Render stills at frames {…} and a preview MP4 into {folder}, then check your
   own work.` Then a human/agent eye on the preview: is any action physically too fast (e.g. a person entering a car
   in 0.5 s)? does any move read as a zoom instead of a camera move? is every subject visible in every shot where it
   must be (an object hidden from the camera is invisible to the video model)? [SEEN 04:42–05:32]
5. **Fix by frame number** [SEEN P3/P4]: `At frame {n} onwards {problem}. It needs to {fix}.` Repeat until the clay
   cut plays right. **Check:** fix mannequin limb errors now — the video model copies them literally [SEEN 11:00].
   Choose geometry strictness on purpose: more exact geometry = stricter adherence; simpler blocks = more freedom
   [SEEN 11:18].
6. **Export the clay MP4** [SEEN P5]: 24 fps, 30 s max for one Seedance 2.5 reference (Artlist: video refs total
   <30 s) — engine/resolution not shown (INFERRED: Workbench solid, 1920×1080, H.264).
7. **Write the video prompt in the same chat** [SEEN P7/P8]: attach clay MP4 + character/product sheets + location
   photo; state who is who, who drives/holds what, look & feel. Template for the output:
   ```
   REFERENCES
   @{tag} — {role}. Match {face/build/wardrobe | body/paint/livery/decals/wheels} exactly to this {character|product} sheet. {relation}.
   …
   {N} SHOTS · match the clay video's timing and camera moves
   Shot 1 — ({t0}–{t1}) {camera placement + lens + move}. {subject action}. {what passes the lens}.
   …
   ```
   **Checks:** 12–13k characters at most [SAID tip 03]; few extras in the background [SAID tip 04].
8. **Generate** [SEEN]: Seedance 2.5, Video Reference = clay MP4, tagged sheets, 16:9, 30 s. Unsure sections first
   as **480p draft** (Artlist: 200 cr/s), then render 1080p from the same draft [SEEN 12:10–12:24].
9. **Fix only the failing sections** [SEEN 09:56–12:32]: cut the clay MP4 at scene changes (Premiere Scene Edit
   Detection or `ffmpeg` scene detect — INFERRED), keep only the failing shots, ask in the same chat for a new
   prompt "on the same reference structure, with the same character tags", generate (draft first), swap the
   sections into the edit on a track above.
10. **Music / sound** [SEEN 13:06–13:44]: pick the track, place it in the Blender timeline so the blocking is reviewed
    to the beat. (For our holding: licensed source only — INFERRED.)
11. **Record** [INFERRED]: credits per run, number of runs per shot, which tip-rule fired — the video gives no log.

## 9. Channel — last 40 uploads (`channels/artlist.tsv`, channel handle `@artlist_io`; upload dates came back NA in
flat-playlist mode) — worth a deep watch for an AI advertising studio

- `VHEWQVyA1f0` Why Your AI Video Looks Fake (and How to Fix It), 17:04 — straight at the CEO's "plastic/waxy, fake
  motion" complaint.
- `KIZwas7GFB4` How to Make Realistic AI Video That Doesn't Feel Like AI (Artlist Academy x Curious Refuge), 19:26 —
  realism method from a known AI-film school.
- `ugMNzdfBktI` Claude + Blender = Infinite Camera Angles, 13:05 — the sibling of this method, newer; likely camera
  coverage from one grey-box.
- `-EnsQqXsqFk` How to Build a Coffee Brand & Ad in 24 Hours with Claude + Seedance 2.5 on Artlist, 14:25 — a whole
  product ad end to end.
- `Z6YXZdS235M` I Put Seedance 2.5 to the Ultimate Test (Every Prompt I Used), 20:15 — prompts on screen, tested.
- `BycobCP0Y-E` Seedance 2.5 Guide: How to Get Better Results with Fewer Credits, 26:37 — prompt/credit rules for the
  model used here.
- `rSquB0OkKsk` How to Save AI Video Credits with Seedance 2.5 Draft Mode, 5:19 — the draft step in detail.
- `xEBYsOhqtco` How to Replace Green Screen Backgrounds with Seedance 2.5, 21:37 — real filmed people + AI world
  (the "real humans" look the CEO wants).
- `aKHWLGPdbQY` Practical Ways to Use AI Video in Real Film Productions, 12:04 — hybrid production practice.
- `ApDq-_vn7NM` JOVIUM Behind the Scenes: How a Director Made a Full Sci-Fi Series with AI, 10:21 — character
  consistency over many shots.
- `9i-xLIdp53E` How to Automate AI Fight Scenes with Artlist Flows, 11:32 — fast human action, a known weak point.
- `JTfLKHp_tH4` Kuehne+Nagel x Artlist, 2:12 — a real corporate client ad, as a finished-work reference.
- `3AIZ4FT61aw` How to Make Motion Graphics with Claude in After Effects (Artlist MCP Full Setup), 22:53 — Claude
  driving a pro editor; compare with our motion-graphics skill.
- `GHmZ4GDsKQY` How to make UGC with AI, 2:57 · `LP_htskD_N8` How to localize your videos with AI, 2:37 — short
  category recipes (UGC ads, localisation).
