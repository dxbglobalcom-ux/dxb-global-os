# Dan Kieft — "Claude + Blender Is The Best Way To Make AI Videos (Full Course)"

- URL: https://www.youtube.com/watch?v=OO6J2w_FBnE · channel Dan Kieft (@Dankieft, UCdNj_PP__5kKtjZabuEjbqA)
- Uploaded 2026-11-16 · 22:30 (1349.9 s) · 614,947 views when read on 2026-12-03
- Recorded around 2026-10-20/21. Evidence: the Higgsfield asset card for the terrarium says "Created October 20, 2026 at 1:13 PM" (15:21), and the Claude chat stamp reads "Oct 21" (18:27).
- His own companion page holds every prompt he typed and got back: https://claude-and-blender.vercel.app/. A plain-text copy is beside this file as `source-prompts-page.txt`.
- His skill, as downloaded: `source-seedance-2-5-prompter-SKILL.md` (from the zip he links; see §7).

## What was done (evidence statement)

- **Transcript:** read in full. There are no YouTube subtitles, so the audio was transcribed locally with faster-whisper-small: 0–20 min on the Speaches container, 20:00–22:30 with whisper-ctranslate2 on CPU. The joined file is `transcripts/kieft-OO6J2w_FBnE.txt`, with notes in `transcripts/NOTE.txt`.
- **Picture:** watched in three passes.
  1. Every scene-cut contact sheet (146 cut frames, 13 sheets): `frames/kieft-OO6J2w_FBnE-cuts/`.
  2. Long screen-recording stretches contain no cuts, so the whole span 2:50–22:30 was also sampled every 4 s (to 9:45) and then every 3 s (to the end). That gave 359 frames on 23 sheets: `frames/step3/`.
  3. Both finished example clips were sampled at 1 frame per second: `frames/res/`.
- **Sharp frames:** every prompt, settings panel, add-on panel and Claude conversation was cut as a full-size crop from a separately downloaded 1440p copy and read: `sharp/` (about 70 crops).
- **Prompt cross-check:** every prompt quoted below was read on screen *and* cross-checked against his companion page. Where the two differ, the difference is stated.
- **Not seen:** the full intro short film (0:16–2:34) was seen only at its cut frames, not at 1 fps.

---

## 1. Topic map (second → topic → what is on the screen)

| Time | Chapter / topic | On screen |
|---|---|---|
| 0:00–0:15 | Cold open | Dan and the robot "Bruiser" in the studio. Blender viewport (Blender 5.2.3 LTS) shows a grey-block reptile museum. |
| 0:16–2:34 | **Short film, the finished product.** Reptile museum, then the pair is shrunk into a terrarium and chased by a chameleon, saved, and back to the studio. | Photoreal live-action-looking shots: museum crowd, Dan's face and hands, a chameleon close-up, a hand-grip close-up on a wet robot arm, a POV from inside the chameleon's mouth. Subtitles burned in. |
| 2:36–2:50 | Back in the studio | Talking head |
| 2:51–3:20 | **Why and when Blender** | "Reason 1: consistency", with the hallway render beside the realistic hallway frame (2:58). "Reason 2: better references than prompting": Blender chase viewport (3:05), low-poly Bruiser close-up (3:10), the Seedance 2.5 references panel with the prompt "A cinematic, photorealistic 11-second jungle chase" (3:14), and a "REFERENCE VIDEO" vs "FINAL VERSION" split (3:18). |
| 3:22–3:36 | Course outline | Card: "2 WAYS TO USE BLENDER FOR AI VIDEOS — Workflow 01 Beginner / Workflow 02 Advanced" |
| 3:36–4:27 | **Beginner setup** | blender.org download page ("Blender 5.2.3 LTS, 349 MB"). "HIGGSFIELD PLUGIN FOR BLENDER", "HIGGSFIELD LINK IN THE DESCRIPTION" (sponsor). Higgsfield page "HIGGSFIELD IS NOW INSIDE BLENDER — Download" with tabs After Effects / Premiere Pro / Photoshop / DaVinci Resolve / Figma / Blender. Blender N-panel → Higgsfield → MCP → "Enable MCP control" (4:13–4:25). |
| 4:27–5:45 | **Step 01: creating the first scene** | Scene Builder chat bar. Model dropdown (4:46). Prompt typed (5:06–5:36). Generation running ("STOP") at 5:38–5:42. |
| 5:45–6:25 | First scene generated | Grey low-poly POV: dark front door, then hallway with boxes, then a low-poly wife figure, then office with desk and monitors (5:46–6:22) |
| 6:26–7:45 | Blender navigation basics | Overlays: "Scroll = zoom", "Hold scroll + drag = orbit", "Shift + hold scroll + drag = pan", "Numpad 0 / View → Cameras → Active Camera" |
| 7:46–8:08 | Save the file | Overlay "Save your project — If your PC crashes before you save, everything is gone. You'll have to regenerate it all and spend more credits." File → Save As ("blender pov home scene (1).blend") |
| 8:08–9:05 | **Export the previs** | Output Properties (read in §2.5). Render → Render Animation. "Rendered Version" clips of the hallway and office (8:54–9:02). |
| 9:05–9:39 | Changing the scene | Scene Builder follow-up prompt "The woman is carrying a crying baby…" (9:14–9:22). New result: low-poly wife holding a baby (9:30, 9:42). |
| 9:45–11:30 | **Step 2: creating assets** | Character sheet of the woman, "Visual anchors" (Blender screenshot → realistic still), Nano Banana Pro prompt bar (10:36–11:12), results "Hallway result / Gaming setup result" (11:03–11:15). Diagram: character sheet + two anchors → final video (11:21). |
| 11:31–12:10 | **Prompting skill** | "seedance 2-5 prompter — SKILL · 24 KB". Claude Settings → Customize → Skills → Upload a skill; the preview and SKILL.md are shown (12:00–12:10). |
| 12:10–13:05 | Writing the video prompt with Claude | Claude Desktop "Good afternoon, dan" (Opus 5.5 Medium). Attachments: testqwd0001-0600.mp4, character sheet, two anchors. Prompt (12:27). Claude's structured output (12:51–13:05). |
| 13:06–14:07 | **Higgsfield video generation (beginner)** | Create Video → Seedance 2.5. References dragged in, labelled VIDEO 1 · BLENDER / OFFICE / HALLWAY / WIFE. Wrong tag fixed with "Replace @Image 1 with:". Model list (13:54). Duration 30 s → 25 s. Quality 480/720/1080p. "Generate ✦400". |
| 14:07–14:33 | **Result, beginner (25 s)** | Final clip with the "Reference video" inset in the corner |
| 14:33–14:53 | Recap | Overlays: "1 Follows the exact Blender camera · 2 Adds audio with Seedance 2.5 · 3 Keeps your assets consistent" |
| 14:53–15:12 | **Advanced workflow intro** | Beginner = "Higgsfield MCP inside Blender". Advanced = "Claude connected to Blender through Claude's MCP" + "Assets generated with Higgsfield". |
| 15:12–15:50 | Step 01: location asset | Location sheet (Seedream 5.0 Pro, 2k, 2720×1536). Claude prompt and reply (15:24–15:33). Same prompt on four models (15:42). |
| 15:54–17:26 | **Step 02: connecting Claude to Blender** | Claude Settings → Connectors → Blender (Desktop) → tool permissions list → View details. blender.org "MCP Server" page (Blender Lab). Blender Preferences → Add-ons → "MCP" (Blender Lab 1.0.0) and "MCP for Blender" (BlenderMCP 1.6). System → Network → Allow Online Access. Overlay "Claude MCP connected to Blender". |
| 17:27–17:42 | Connection test | "am i connected to blender mcp", then Claude's reply |
| 17:42–18:52 | Building the location in Blender with Claude | Terrarium prompt, first build (17:54–18:21), fix prompt and reply (18:24–18:30), bare-bones 4× terrarium (18:33–18:51) |
| 18:53–19:42 | Step 02 "Building the scene": two tips | "Tip 1: Don't let AI do the creative work for you — You do the ideation". "Tip 2: Make the storyboard first" (a 12-panel photoreal storyboard grid, panels numbered 01–12) |
| 19:42–20:24 | Claude Code / Desktop builds the chase | Attachments: terrarium, Bruiser sheet, Dan sheet (with height ruler), chameleon sheet. Long prompt (19:57). Claude reply with beat table (20:00–20:09). Two follow-ups (20:09–20:21). |
| 20:24–20:41 | The previs | Low-poly Dan head, Bruiser, green block = chameleon, top-down rocks. "Export the scene". |
| 20:42–21:33 | Higgsfield advanced generation | Seedance 2.5 Draft. Refs @Image1–4 and @Video1, "Dan's voice 0:09", "Bruiser's voice 0:15". Prompt. "Total duration" slider 10→11 s, 480p. "Generate draft ✦30". |
| 21:33–22:02 | **Result, advanced (≈10 s)** | Final with reference inset, then a wipe comparison of previs against final (21:47–22:01) |
| 22:02–22:30 | Outro | Talking head, end screen pointing to his "advanced tutorial" |

---

## 2. The pipeline, exactly as taught

He teaches **two workflows**. Both end the same way: a grey **Blender render (MP4)** becomes `@video1`, the motion and camera reference in **Seedance 2.5 on Higgsfield**, together with image "visual anchors" and, in the advanced workflow, voice clips.

### 2.0 Where he starts

- **Beginner:** from an idea in words: "a tired Asian man that is returning home and it's quite depressing to get home" (4:55). There is no script, storyboard or reference image; the Blender scene comes straight from a paragraph.
- **Advanced:** from an idea *plus a storyboard* (12 photoreal panels, numbered 01–12, shown 19:15–19:39) and generated character/location sheets. His tip 1 (19:00): "don't let Claude do the creative thinking for you … make sure that you have a good idea beforehand". Tip 2: "if you're having trouble trying to visualize … create a storyboard" (19:14). How the storyboard grid itself was made is **not shown**.

### 2.1 How Claude reaches Blender: two different connectors

**A. Beginner: the Higgsfield add-on ("Higgsfield for Blender"), a sponsor product.**

1. Install Blender (free). His screen shows "Blender 5.2.3 LTS".
2. Download the Higgsfield Blender plugin zip from higgsfield.ai/plugins/blender. In his words: "For this, you're gonna need a paid subscription to Higgsfield" (3:55).
3. Drag the zip into Blender, press OK, sign in to Higgsfield.
4. Press **N** for the side panel, then **Higgsfield** tab → **MCP** → tick **"Enable MCP control"** (4:10–4:23).
   - Read on the panel: "Higgsfield PLUGINS · daankieft20@… · Personal · 16.3K · Ultra · v1.5.60". Tabs: "3D · Anima… · Image · Video · MCP".
   - "MCP — Connect Claude or …control this Blender."
   - The tooltip on Enable reads: "Allow connected AI clients and local developer tools to execute Python in this Blender session."
   - "Local execution bridge is off." · "Restart MCP".
   - "How to connect — Pick your AI client and follow the steps: Claude / Codex. 1. Copy the Higgsfield Blender URL … https://bridge.higgsfield.ai/mcp · 2. Open Settings → Connectors".
5. The scene is then built from the add-on's own floating **Scene Builder** chat bar.
   - Tabs: "Scene builder · 3D Model · Character animation · Image · Video · Camera · Assets". Placeholder "Describe the scene you imagine…".
   - The model dropdown (4:46) reads: Free mode · GPT 6 Astra · Claude Opus 5.5 · Claude Fable 5.1 · Kimi K3.1 Pro · Claude Fable 5 · GPT 6 Luna · Kimi K3 · Claude Opus 5. He picks **Claude Opus 5.5** ("if you want to get the best results").
   - While it builds, the log shows "Searching · [loaded] custom_mcp — Post to and…" and "Custom mcp ×10" (9:14). So the LLM drives Blender through tool calls.

**B. Advanced: the official Blender connector in Claude Desktop plus the Blender Lab "MCP" add-on.**

1. Claude Desktop → sidebar → Settings → **Customize → Connectors** → search "blender" → install **Blender** (type "Desktop") (15:59–16:14).
   - His list also shows Figma, 1Password, Claude in Chrome, GitHub Integration, Google Drive, Higgsfield (Web, Custom), **Higgsfield Bridge** (Web, Custom), Gmail and Google Calendar.
2. The connector's tool permissions are shown (16:12–16:21).
   - Read-only tools include "Get Blend-File Data-blocks Summary", "… for Command-Line", "Get Blend-File Missing Files Summary", "Get Blend-File Linked Library Summary", "Get Blend-File Path Info Summary" and more.
   - **Write/delete tools (7):** Execute Python Code · Execute Python Code for Command-Line · Switch to Workspace · Switch to Matching Workspace · Focus on Object · Focus on Object Data · Render Thumbnail to Path.
3. **View details** → "Blender MCP offers a natural language interface with Blender's Python API… An add-on is required to use the MCP Server, please follow the instructions (lab.blender.org)."
4. The page "Blender Lab › MCP Server" (16:33–16:54) shows:
   - "A lightweight MCP (Model Context Protocol) server for Blender…"
   - **Security Warning:** "The MCP server will execute LLM generated code in Blender without any guards in place to protect your data from removal or being sent to a remote location. To keep your data safe it is recommended to use a virtual machine, or a system without access to sensitive information."
   - Requirements: "1. Blender 5.1 or newer 2. Add-on 3. LLM Client 4. MCP Server".
   - Add-on: "Drag and Drop into Blender … If you drag & drop into Blender **you will need to do it twice**. First to add the Blender Lab repository, secondly to install the add-on itself."
5. Blender → Edit → Preferences → Add-ons. **"MCP"** must be there: "MCP server add-on for LLM interaction · Website www.blender.org · Type Extension · Maintainer Blender Lab · Version 1.0.0 · File …/Blender/5.2/extensions/user_default/mcp/__init__.py · Preferences: Host localhost · Port 9876 · Auto Start ✓ · Auto Start Delay 1 s" (17:00–17:03).
   - He *also* has **"MCP for Blender"** installed: "Connect Blender to Claude via MCP · Legacy (User) · Maintainer BlenderMCP · Version 1.6 · …/scripts/addons/blender_mcp.py · Telemetry & Privacy: Allow Telemetry ☐". This is the community ahujasid add-on. He does not say which of the two the Claude connector actually talks to; the narration points at "the mcp".
6. Preferences → **System → Network → "Allow Online Access" ✓** (17:12).
7. Back in Add-ons → MCP → activate and **start the MCP bridge server**.
8. Test in Claude with "am i connected to blender mcp" (17:33). Claude's reply (17:39), read from the frame:
   > "Yes, you're connected through the Blender MCP on your computer. It answered and sent back the full scene list from the file you have open. That's a big scene, about 3,000 lines of objects and collections, so it's clearly a real project and not an empty default file. The Higgsfield Bridge connection to Blender is not connected. Same for After Effects, Premiere and Cinema 4D on that bridge. If you want the Higgsfield bl_ tools too (like generating 3D models straight into the scene), open the Higgsfield panel in Blender and press Connect. For normal blockout work like cameras, objects and animation, the connection we have now is enough."

   The tool line reads "Used Blender, used Higgsfield Bridge".

### 2.2 What he asks Claude to build: every prompt, verbatim

**Beginner scene, Higgsfield Scene Builder with Claude Opus 5.5 (read at 5:34, identical on his page):**
> Make a first person POV scene of us returning home to our asian cramped low budget apartment, unlocking the door and pushing it open.
>
> We enter the cramped hallway and our wife who appears into frame, complaining in Chinese before disappearing out of frame again, still complaining. We continue walking forward and turn to enter our room, pushing open the door and turning the light switch on.
>
> The room is a small office room with our very messy desk and our gaming setup. We slump into our chair and pull the chair forward, getting ready to play some games. The camera movement has to be sluggish replicating our exhaustion and weariness. Create a low poly scene here in blender. The whole duration is 25 seconds.

- He stresses "low poly": "If we don't do that, your computer might get fried" (5:26).
- Time: "around 5 to 10 minutes … for me … 5, 6 minutes" (5:47).
- The credit counter fell from 16.3K to 16.1K between the prompt and the next screen (5:06 → 9:14). This is an observation, not his statement, and the cause is not isolated.

**Beginner change prompt (9:18):**
> The woman is carrying a crying baby, rocking it back and forth in her arms

"After waiting for a few minutes, we have a new variation."

**Advanced location build, Claude Desktop with the Blender connector and the location sheet attached (17:45):**
> Okay, so I want you to build the entire interior of this enormous terrarium, which has a massive ecosystem inside. I attached a reference to it. It should be large enough that the camera can move freely around the entire environment without feeling restricted. Keep the scene low-poly and simple so it doesn't require too much modelling work or computing power. The main goal is to establish the overall layout and scale of the environment without spending too much time on details or using too much computing power.

- Result (17:54–18:21): a glass box with low-poly trees, a grey-rock waterfall, a blue pool and many green icosphere bushes.
- He names two problems: "way too small … how can we build a chase scene in here", and "too many bushes trees … I want this to be a bit more empty" (18:03–18:20).

**Advanced fix prompt (read on screen 18:27, identical on his page):**
> lets remove the top of the terrarium and make the treearium 4x in size, lets make the waterfall and the busines, tress etc a bit more detailed maybe 50% more

Claude's reply (18:27–18:30), as read:

> "Redesigning a terrarium with a larger scale and more detail. I'll rebuild it at 4x scale with the roof removed and about 50% more detail on the waterfall, tree, bushes and plants. The layout stays the same. [Blender: Execute Python Code] The terrarium is rebuilt in your Blender scene at 4x. It's now 320 m wide, 160 m deep and 104 m tall, and the top is open. The roof frame is gone; only a thin black rail runs along the top edge of the glass."

Above it, the earlier turn reads: "…a plain primitive with a flat colour. Each element is its own named object, split into collections: Shell, Terrain, Hero Tree, Waterfall, Rocks, Plants and Vines … The camera is set inside the terrarium at about head height in the front-left … 24 mm lens, and clip distances are raised so nothing disappears at this scale."

> **Discrepancy:** the fix asked for *more* detail, yet the bare-bones terrarium he goes on to use (18:33–18:51: tree trunk without canopy, rocks, waterfall, empty floor) is *emptier*. He says "after I've made all of my changes in Claude … gave me this bare-bone blender asset" (18:28). So at least one more turn exists that is **not shown**.

Key lesson, his words (18:38): "most of the details … we can add that while we are generating our video in an AI tool, so we don't need to be specific on the bushes."

**Advanced chase build, Claude with the Blender connector (19:57, read at 1440p).** Attachments: terrarium image, Bruiser turnaround sheet, Dan sheet (front/back with a height ruler and a face crop), chameleon sheet (side view plus head, foot and tail details). The transcript also says the storyboard was attached.
> Okay, so this is my scene. I'll give you a storyboard so you know the context. So they are on the very edge, on the side opposite the waterfall, like the other side. And so basically Dan and Bruiser are getting chased by a chameleon, and I'll also give you the estimated size of them. But yeah, so they're getting chased, and it is a chameleon chasing them. It's very intense, very fast, and first is the top-down view. So it's a top-down chase. And then I want the camera to be handheld, not fixed. It needs to have movement and needs to be free. The camera goes down to Dan, to a close-up of Dan. It's like tracking backwards, but it cannot be facing me, you know, like a handheld-ish kind of thing. And then he says something to Bruiser, like a one-second line. And then the camera pans to Bruiser, to a close-up of his face. And then Bruiser says a line, like one second, and then it pans to the chameleon behind them. I don't know what camera angle for this. And then the chameleon flicks out its tongue forward. I don't know how many seconds in. Yeah, it shouldn't be too long. Do this for the first scene.

His page notes he dictates with Wispr Flow ("I use Wispr Flow so I can just speak"), which explains the spoken style.

**Claude's reply, what it built (20:00–20:06, verbatim):**
> Used Blender › Scene 01 now has the chase blocked out: the three characters, the run, and a 12-second handheld camera move. It's 24 fps, 288 frames, and the new camera `CAM_Chase_Sh01` is set as the scene camera.
> **Scale:** I made 1 Blender unit = 1 cm, so your reference sizes drop straight in. Dan is 10 tall, Bruiser 5, and the chameleon about 85 long and 38 tall. That makes the terrarium about 6.4 m wide around them, which matches the storyboard: rocks and the waterfall are chameleon-sized and the characters are tiny.
> **Characters** are simple primitives in a new `08_Chase_Sh01` collection, which only exists in Scene 01. Each one has an automatic run cycle: Dan and Bruiser swing their legs and arms and bob, and the chameleon swings its legs diagonally and sways its body.
> **The run:** they start on the right side, opposite the waterfall, with the chameleon right behind them. They run left across the front of the terrarium, past the tree, and end at the stream edge just before the lake. Bruiser runs on Dan's left, and the chameleon closes the gap from about 7 to 6 Dan-lengths over the shot.
> **Camera:** it follows an invisible aim target with a light handheld shake throughout. Each beat is marked on the timeline:
>
> | Time | Beat |
> |---|---|
> | 0–2s | Top-down, tracking the chase from above |
> | 2–4s | Drops down to Dan |
> | 4–6s | Close-up of Dan, tracking backwards from a front-left 3/4 angle (not head-on). Dan's line at 5s |
> | 6–7s | Slides over to Bruiser |
> | 7–9s | Close-up of Bruiser. Bruiser's line at 8s |
> | 9–11s | Swings round low, past Bruiser, onto the chameleon behind them |
> | 11–12s | Chameleon flicks its tongue forward and it slams the ground just behind Bruiser |
>
> Dan's running speed is about 2 body-heights per second, which is set by how far they can run before reaching the lake. If you want it to feel faster, I can speed everyone up and start them further right, or let them reach the lake earlier.

**Follow-up 1 (20:09):**
> Let's do a close-up of Dan for one second and then slide over to Bruiser, so it's faster. Do you think we should go to a close-up of the chameleon or something, so it's more intimidating? What do you think?

Claude's answer ("Recalculating frame counts for the new scene schedule › … Blender: Execute Python Code"):

> "I've tightened that up: the Dan close-up is now 1 second and the slide over to Bruiser is a quick half-second whip. The shot is now 10 seconds:"

| Time | Beat |
|---|---|
| 0–2s | Top-down chase |
| 2–4s | Drops down to Dan |
| 4–5s | Dan close-up, his line |
| 5s | Half-second whip over to Bruiser |
| 6s | Bruiser's line |
| 7–9s | Swings back onto the chameleon |
| 9s | Tongue flick, ending at 10s |

Claude then advised a close-up of the chameleon instead of swinging past Bruiser:

> "After Bruiser's line, cut or whip to a low, tight shot on the chameleon's head, with the camera running backwards just ahead of its snout so it fills the frame and feels huge. Hold one beat on the eye swivelling and locking onto them … Then the mouth opens and the tongue shoots straight past or toward the camera, like storyboard frame 04 … It adds about 1–2 seconds."

**Follow-up 2 (20:15):**
> Do you think it should be a close-up of the chameleon, instead of just swinging back to the chameleon?

Claude: "Yes, I'd go with a close-up. … the chameleon is still 30–40 cm away in frame, so it reads as big but not scary. A close-up makes the audience feel it's right on top of them … So the flow would be: Bruiser's line, a fast whip or hard cut to a tight low shot on the chameleon's face running at camera, the eye locks on, then the tongue shoots forward. Same length as now, roughly 2 seconds. Want me to swap the swing for that?"

**Follow-up 3 (20:18):**
> Yes, and remove the tongue. Only show it when he flicks.

Claude: "Used Blender › Done. The swing-back is replaced with a chameleon close-up, and the tongue is hidden until the flick.

- **7s:** after Bruiser's line there's a half-second whip, the same speed as the Dan-to-Bruiser one, onto the chameleon.
- **7–9s:** a tight, low close-up on its head. The camera runs backwards just ahead of the snout, slightly off to one side, looking up at it.
- **8s:** its eyes swivel from the side to forward, locking onto them.
- **9s:** the tongue appears and shoots forward past the camera, slamming the ground just behind Bruiser. The shot ends at 10s.

The markers on the timeline are updated to match."

### 2.3 What Claude builds in Blender: level of detail

- **Environment.**
  - Beginner: flat-coloured, untextured low-poly geometry. Visible object names include `ENV_window_office_glass`, `HF_Hallway_Props`, `PRP_backpack_hung`, `PRP_breaker_panel`, `PRP_coat_rail` and `PRP_drying_rack_cloth_0/1/2`, plus props such as cardboard boxes, a red breaker box, a coat rail, a desk, two monitors, a purple-lit PC tower and red cans.
  - Advanced: primitives sorted into named collections (Shell, Terrain, Hero Tree, Waterfall, Rocks, Plants, Vines).
- **Characters are not rigged humans.**
  - Beginner wife (9:30, 9:42): a blocky low-poly mannequin, a white box torso with a faceted dark head and bun. A **face is drawn on** it (eyes, brows, red lips), one arm is raised as a block, and a block "baby" is held at the chest.
  - Advanced Dan (20:27): a faceted beige head on a navy box body. Bruiser is a grey faceted body with a green faceted cap and a blue "visor" box. The chameleon is **a single green rectangular block** (20:36–20:39).
  - Motion is an "automatic run cycle" (swinging legs and arms, bob), done procedurally by Claude. **No mocap, no rig, no lip motion.**
- **Camera.** One animated camera (`CAM_Chase_Sh01`) following an invisible aim target with a procedural handheld shake. Timed beats are written as timeline markers. In the beginner scene the camera is first-person at head height.
- **Timing / frame rate.** 24 fps throughout (Output panel "Frame Rate 24 fps"; Claude: "24 fps, 288 frames"). Beginner frames 1–600 = 25 s. Advanced 288 frames = 12 s, later re-timed to 10 s.
- **Detail principle.** Keep it bare; the video model adds foliage, textures and extra events.
  - His companion page: "Me ducking under the tree and the chameleon smashing it aren't in the Blender scene, Seedance added them. As long as it doesn't mess up the camera move, it's fine."

### 2.4 Visual anchors: how the Blender scene is turned into image references

- **Rule (9:41–9:56):** "If you don't create your assets and you use this reference into Seedance 2.5, then it has to come up itself with what your characters look like." On-screen overlay: "AI decides your character's appearance". His page: "If you only give Seedance the Blender video, it just animates the grey blocks."
- **Character sheet (beginner wife):** a universal three-panel prompt is filled by an LLM, then generated. His page says "I tried a bunch of models and went with GPT 2.5 Flare." The result shown is front full body, back full body and face close-up on flat grey. The template he gives (page §04), verbatim:
  > A three-panel character reference sheet composed as one horizontal image, divided into three equal vertical panels side by side with thin clean separations. The same person in the same outfit, rendered identically in all three panels. No text, no labels, no numbering anywhere in the image.
  > The face comes from the attached reference and must match it exactly in every panel: same face shape, bone structure, eyes, brows, nose, lips, skin tone and hair.
  > CHARACTER: [build and height, body type, hair color, length and styling, makeup, piercings, tattoos, nails, overall vibe]
  > OUTFIT: [full outfit head to toe: top, bottom, shoes, jewelry, accessories, with colors, fabrics and fit]
  > LEFT PANEL — full body front view. The figure stands squared to the camera, framed from above the head down to the shoes, arms relaxed at the sides, weight even on both feet. The full outfit is clearly readable.
  > CENTER PANEL — full body back view. The complete figure from above the head down to the shoes, seen directly from behind, standing straight. Hair, back of the outfit and shoes are clearly readable.
  > RIGHT PANEL — tight chest-up face close-up. Framed from just above the head down to the collarbones, the face filling the panel, looking straight at camera, neutral relaxed expression, lips closed. Maximum facial detail.
  > Skin tone is identical in every panel, never darker or tanned on the back view.
  > The background is one flat 18% neutral gray field, identical in all three panels, with no gradient, no floor, no wall and no vignette. Flat shadowless frontal lighting, even on both sides of the face, no cast shadow under the feet and no shadow on the background. Realistic skin with fine soft pore texture and a matte finish, real hair strands, real fabric texture, never plastic, never CGI. Even sharpness everywhere, no blur. Photographed on a 50mm prime, soft natural film grain. Photographed not generated.

  The filled version (wife, mid-30s Chinese woman, cranky, dusty-pink T-shirt, charcoal shorts, blue slippers) is in `source-prompts-page.txt` lines 131–147. He says he does not go in depth on making character sheets (10:14) and refers to an earlier video (card "How To Start Making AI Videos in 2026 (Beginner Guide)").
- **Location anchors (10:27–11:15).** **Screenshot the Blender viewport** at the key spaces (hallway, gaming room), then upload the screenshot to **Nano Banana Pro** (Higgsfield image tab).
  - Settings seen: "Nano Banana Pro · 16:9 · 1K→**2K** · 2/4 · Unlimited off", cost "✦4". His page: "I tried a few models, Nano Banana Pro was the best. Set it to 2K."
  - Hallway prompt: `change @Image 1 this low poly scene of a asian cramped condo hallway into a cinematic and realistic live action still`
  - Room prompt: `change this low poly scene of a very dimly lit cramped room with a messy gaming set up with the monitor turned off into a cinematic and realistic live action still, real gaming chair`
  - Result: photoreal stills that **keep the Blender layout** (door left, boxes, red altar shelf, end door; desk, PC tower, window right). This is the "Visual anchors: In Blender → Visual anchor" diagram at 10:27.
- **Advanced location (15:24–15:45).** A four-panel location sheet, prompt written by Claude from his short request. The same prompt was run on four models: **Seedream 5.0** (his pick; details card "Seedream 5.0 Pro · 2k · 2720×1536"), Nanobanana 2.1, Ideogram 4.5 and GPT 2.5 Flare. His page: "For reference sheets I almost always go with Seedream 5.0." Both prompts (his request and Claude's reply) are verbatim in `source-prompts-page.txt` lines 285–304 and were read on screen at 15:30–15:33.
- **Advanced characters.** Dan's sheet (front/back/face plus a height ruler), Bruiser's sheet (multi-view, 6 panels) and the chameleon's sheet (side view plus detail crops) are shown as attachments. How they were made is **not shown**.
- **Voice references (advanced).** "Dan's voice 0:09" and "Bruiser's voice 0:15" audio clips go into Seedance as `@audio1`/`@audio2` "so it can use that to keep my voice consistent" (20:16–20:26). Where those recordings came from is not shown.

### 2.5 How the previs is rendered

Output Properties, read at 8:18–8:34:

| Setting | Value |
|---|---|
| Resolution | **1920 × 1080 px, 100 %**, aspect 1.000/1.000 |
| Frame Rate | **24 fps** |
| Frame Start / End / Step | **1 / 600 / 1** (25 s) |
| Output path | /Users/daankieft/Downloads/002 |
| File Extensions | ✓ |
| Media Type | **Video** |
| Color | **RGB** |
| Container | **MPEG-4** |
| Video Codec | **H.264** |
| Color Depth | **8** |
| Color Space | sRGB |
| Output Quality | **Medium Quality** |
| Encoding Speed | **Good** |
| Keyframe Interval | 18 |

- Then **Render → Render Animation**. The output file is `testqwd0001-0600.mp4`, as later attached to Claude.
- He says the render is "a bit higher quality than we have in Blender itself… the shadows look a bit more natural" (8:42–8:57).
- **Look:** grey/beige flat-coloured clay with soft shadows, untextured, with a few colour props (purple PC glow, red props).
- **Render engine:** not shown and not named. The shading looks like EEVEE (soft contact shadows, glow), but that is ⚠ UNVERIFIED.
- No depth pass, pose pass or edge pass is made. **The single grey RGB render is the only motion reference.**

### 2.6 How it is given to the video model

- Product: **Higgsfield → Video → Create Video**. Model card "GENERAL · Seedance 2.5". Tabs "References | Extend Video". Sub-tabs "Create Video · Edit Video · Motion Control" (13:06).
- Everything goes into the **References** panel as tagged elements: `@Video 1` = Blender MP4, `@Image 1..n` = anchors and sheets, `@Audio` = voices. **Not** a start frame and not a "Motion Control" slot.
- He fixes tags by clicking a tag in the prompt and choosing "Replace @Image 1 with: Video 1 / Image 1 / Image 2 / Image 3" (13:24–13:36). In his words: "image one is the wife this is incorrect for me it should be image three … make sure this is all matching and consistent before you hit generate because otherwise you're gonna waste … credits" (13:20–13:44).
- **Duration must match the Blender render:** "match the duration of the original reference which in my case was 25 seconds" (13:44).

---

## 3. The video-model side

### Model and product

- **Seedance 2.5** (ByteDance; he calls it Seedance 2.5 and his skill says "(Dreamina)"), run on **Higgsfield**.
- Model list at 13:54, Featured models: Seedance 2.5 (TOP) · Seedance 2.5 Draft · Higgsfield Genjutsu · Higgsfield Genjutsu Lite · Higgsfield Intone (NEW) · Kling 4.0 · Kling 4.0 Flash (NEW) · Gemini Omni Flash 1.2 (NEW) · Wan 3.0 Prime. Each has a sub-line of resolution and duration ranges that is too small to read reliably.

### Settings seen

| Run | Model | Duration | Aspect | Quality | Bitrate | Unlimited | Cost |
|---|---|---|---|---|---|---|---|
| Overlay graphic 9:51 | Seedance 2.5 | 10 s | 16:9 | 1080p | High | off | ✦160 |
| Beginner, first state 13:06 | Seedance 2.5 | 30 s | 16:9 | 1080p | High | off | ✦480 |
| **Beginner, generated** 14:07 | Seedance 2.5 | **25 s** | 16:9 | **1080p** (choices 480p/720p/1080p) | High | off | **✦400** |
| **Advanced, generated** 21:24–21:33 | **Seedance 2.5 Draft** | 10 s, slider moved to 11 s ("Total duration", range up to 15) | 16:9 | **480p** | High | off | **✦30** |
| Advanced, as shown at 3:14 | Seedance 2.5 | — | — | — | — | — | — |

The 3:14 panel shows references Dan photo, Bruiser sheets, terrarium, chameleon and the grey block video, with the prompt "A cinematic, photorealistic 11-second jungle chase". So the clip used in the intro film was most likely a full Seedance 2.5 run, but he does not say so.

- **Audio toggle "On"** is visible next to "@ Elements". Seedance generates the sound: "it has added in audio through seedance 2.5" (14:37).
- **Draft-then-upscale.** "You can also use the seedance 2.5 draft version to try it out first and then upscale it to 1080p" (13:51). His page: "Always generate in Seedance 2.5 Draft first to save credits, then upscale." The upscale step itself is **not shown**.

### Prompt writing

- The prompt is written by Claude with his **seedance-2-5-prompter** skill, invoked as `using /seedance-2-5-prompter …`.
- **Before Claude writes, it reads the Blender MP4 itself:** "Read 4 files, ran 3 commands", with frame contact-sheet thumbnails beside it (12:51). This happened after his instruction "ensure to study the frames in the entire video". It is an important, reusable detail: the LLM looks at the previs frames, then writes timed beats that match them.

**Beginner: his request to Claude (12:27, verbatim):**
> using /seedance-2-5-prompter i want you to write a 25 sec scene prompt.
> the reference is @video1 for the video reference. the camera and physics movements must identically match this. ensure to study the frames in the entire video to understand the full scene context
> @image1 is the character sheet of the woman
> @image2 is the visual reference for the hallway and
> @image3 is the visual reference for the pc room. the pc stays turn off through the video
> This is my scene context: first person POV scene of us returning home to our asian cramped low budget apartment, unlocking the door and pushing it open.
> We enter the cramped hallway and our wife who appears into frame with a crying baby, complaining in Chinese before disappearing out of frame again, still complaining. We continue walking forward and turn to enter our room, pushing open the door and turning the light switch on.
> The room is a small office room with our very messy desk and our gaming setup. We slump into our chair and pull the chair forward, getting ready to play some games.

**Beginner: Claude's output, read on screen 12:54–13:05 and identical to his page lines 219–265.** Reproduced in full because it is the template:
> [GOAL]
> A 25-second first-person POV scene, one continuous take: we get home late to a cramped, low-budget Asian apartment, unlock the front door and go in. In the hallway our wife steps in with a crying baby, complains at us in Mandarin and leaves again, still complaining. We keep walking, push open the door to our small office room, switch the light on, slump into the gaming chair and roll it up to the desk.
>
> [REFERENCES]
> @video1 is the motion and camera reference. Copy its camera path, timing, walking rhythm, head turns, hand actions, door swings, the wife's entrance and exit, and the chair slump and push-forward exactly. Take only motion, camera and layout from @video1. Do not use its grey blockout look, flat materials or simple figure shapes.
> @image1 is the wife. Use her face, messy black bun with loose strands, faded pink t-shirt, dark grey shorts and blue slippers. Do not use the grey studio background.
> @image2 is the look of the hallway: stained, peeling off-white walls, beige doors, a fluorescent tube light, worn beige floor tiles, cardboard boxes, shoes, umbrellas, a small red altar shelf and loose cables.
> @image3 is the look of the office room: a small dim room with a cluttered desk, two monitors, a glass-sided PC tower, energy drink cans, chip bags, crumpled paper, a shelf of books and figurines, a black and red gaming chair and a window to the right.
>
> [CONTINUITY]
> Subjects: us (POV, only our hands and forearms are seen) and the wife from @image1, holding a baby wrapped in a white blanket in both arms. One wife, one baby. Her outfit never changes.
> Scene: the front door opens into a narrow hallway. The boxes are on the left, the wife's doorway is on the right, and our room door is at the far end. Inside the room the desk is straight ahead, the gaming chair sits in front of it on the right, the window is on the right wall and the light switch is on the wall near the window.
> Props: the same key in our right hand at the front door. The same gaming chair that we sit in and pull forward. The PC and both monitors stay switched off the whole time.
>
> [STAGE 1 | 0–25s | first-person POV, one continuous handheld walk, no cuts]
> Camera: eye-level first-person view at natural head height, gentle walking handheld motion matching @video1 exactly. No cuts.
> 0–3s: Night. We face our dark front door in a dim outer corridor. Our right hand comes up from the lower right with a key, unlocks the deadbolt with a twist, and at 3s pushes the door open. It swings inward to the left.
> 3–7s: We step inside and walk forward down the narrow hallway under the buzzing fluorescent tube, passing the stacked cardboard boxes on the left. The camera drifts slightly as in @video1.
> 7–10s: The wife steps out of the doorway on the right, holding the crying baby. She turns to face us and blocks the way. Her brow is pinched, her jaw is tight and her eyes are narrowed. She lifts her free hand and jabs it at us while she complains, bouncing the baby a little.
> 10–11s: She turns away mid-sentence and goes back through the right doorway, out of frame, still complaining off camera.
> 11–15s: We keep walking down the hallway to our room door at the far end. The camera turns slightly left as we reach it.
> 15–17s: Our hand pushes the door open. It swings inward and shows the dark room. The desk is straight ahead, lit only by cool, faint night light from the window on the right. The PC and monitors are off.
> 17–19s: We step in and the camera turns right towards the wall by the window. Our right hand reaches out and flips the light switch. At 19s the ceiling light comes on and the messy room is fully lit.
> 19–21s: The camera turns back left to the desk. We step up to the gaming chair and drop heavily into it. The camera sinks down to seated eye level with a tired slump.
> 21–25s: Seated, we pull the chair forward. The camera rolls closer to the desk until the dark monitors, keyboard, cans and snack wrappers fill the lower frame, settling in front of the screens, ready to play. End of video.
>
> [VISUAL STYLE]
> Photoreal, handheld first-person footage. The hallway has warm, greenish fluorescent light on grimy walls, matching @image2. The room is dim and cool before the switch, then plain warm overhead light, with the cluttered textures from @image3. Natural lens feel, light grain, a cramped, tired, lived-in mood.
>
> [AUDIO]
> <Keys jingle and the deadbolt clunks; the front door creaks open>
> <Fluorescent light hum; footsteps on worn tiles>
> <A baby cries loudly and won't stop>
> Wife, angry and exhausted: {你又这么晚才回来？孩子哭了一整晚，你一点都不管！}
> Wife, off camera as she leaves: {整天就知道打游戏……我真是受够了！}
> <Our room door creaks; the light switch clicks; the ceiling light flickers on>
> <The gaming chair creaks under our weight and its wheels roll over the floor>
>
> [EXCLUSIONS]
> The PC, its fans and both monitors stay off for the whole video: no RGB, no purple glow, no screen light.
> No grey blockout figures or flat untextured surfaces from @video1.
> No cuts, and no extra people besides the wife and the baby.
>
> [MAINTAIN CONSISTENCY]
> One wife, exactly as in @image1, always holding the same white-wrapped baby. She enters from the right doorway and leaves back through it.
> The hallway layout and the room layout stay as described, with the desk ahead and the chair and window on the right.
> The camera and physics follow @video1 exactly as one continuous POV take.

> ⚠ **What was actually pasted into Higgsfield differs from the output above.** The prompt box at 13:18–13:40 reads:
>
> "[GOAL] A cinematic, photorealistic, 25-second first-person POV scene in one uninterrupted take. We return home to a cramped, low-budget Asian apartment, encounter our exhausted wife carrying a crying baby, then enter our small gaming room and slump into the chair. [REFERENCES] @Video1 defines the camera choreography, timing, spatial blocking, and physical interactions. Match its camera path, framing, walking speed … [Do not copy its …] polygonal characters or simplified graphics. @Image 1 defines the wife's identity, facial features, hairstyle, and clothing. All panels represent one woman. She looks exhausted and carries one crying baby. @Image 2 defines the hallway's visual appearance, materials, lighting, and household details. Preserve the corridor layout and walking route from @Video1. @Image 3 defines the small office's appearance, furnishings, messy desk, and gaming setup. Preserve the office entry and desk approach from @Video1. COMPUTER STATE: The PC tower is already powered ON when we enter the office. Purple light glows inside the case, illuminating its internal components, and its cooling fans spin continuously with realistic rotational motion blur. The purple glow softly spills onto nearby surfaces. Only the monitors remain powered OFF: their screens stay black throughout, with no desktop, game, boot logo, or emitted screen light. Faint reflections of the room and purple case lighting may appear on the black screens. …"
>
> The final clip has the PC ON with purple RGB, which matches the pasted prompt and not Claude's shown output. So there was an **unshown extra iteration**: a different prompt version and a reversed decision about the PC. He does not mention it.

**Advanced: his request to Claude (his page lines 370–387; the Claude chat for this step is not shown in the video):**
> Here are the references I gave you for context to my scene.
> @video1 is the video reference, we have to follow the camera movement of the scene
> @image1 is Dan the human
> @image2 is Bruiser the robot
> @image3 we have the forest location reference
> @image4 is the huge chameleon
> @audio1 is the audio reference for Dan
> @audio2 is the voice reference for Bruiser
> Using /seedance 2-5 prompter, generate a 10 second prompt and it's a one continuous shot. Here's the context for the scene.
> So what I want to happen is start off with a top down overhead shot with the chameleon chasing Dan and bruiser. It's a tense chase scene.
> After a few seconds, the camera glides down to a close up of Dan and he ducks a large tree branch. Dan tells Bruiser "Bruiser! Get us out of here!" and the Charmeleon breaks the tree stump. The camera quickly pans to bruiser who replies "I can't! I set a timer, we have to survive five minutes!"
> Then the camera shows the chameleon who shoots out his tongue at bruiser who ducks under it and screams in fear

**Advanced: the Seedance prompt** (page lines 395–466; the opening and the `[REFERENCES]` @video1 lines were confirmed on screen at 20:51–21:30). Key parts, verbatim:
> [GOAL] A cinematic, photorealistic 11-second jungle chase in one continuous shot. Shaky handheld action-thriller horror energy. Dan and Bruiser flee a feral, enormous chameleon that smashes through a fallen trunk, growls and launches its tongue at Bruiser.
> [REFERENCES] @video1 — Camera angles, framing and continuous camera path only: overhead opening, descend toward Dan, pan to Bruiser, then tilt toward the pursuing creature. Add strong handheld energy to this camera path.
> The green block in @video1 marks the pursuing chameleon's position only. Replace it with the fully realised chameleon from @image4. Create its movement independently; do not copy the block's rigid motion or orientation.
> @image1 — Dan's identity and outfit. @image2 — Bruiser's identity, body, legs and green chameleon hat. @image3 — Terrarium jungle, vegetation, roots, soil and lighting. @image4 — Chameleon appearance, anatomy, scales and markings.
> @audio1 — Dan's voice. Match its characteristic pitch, timbre, resonance, texture, accent and pronunciation. @audio2 — Bruiser's voice. … including his startled shout. Preserve both voice identities during breathless dialogue and shouting. Keep Bruiser's voice faithful to the recording without extra robotic processing.
> [SCENE AND FEEL] … Dan is 10 cm tall, Bruiser is 5 cm tall, and the chameleon is approximately 100 cm long, including its tail. … One large, rotten fallen trunk crosses their path, leaving a low opening underneath. …
> [STAGE 1 | 0–11 SECONDS | ONE CONTINUOUS HANDHELD CHASE] Begin directly overhead … Follow the camera path of @video1, with urgent handheld shake, sudden jolts and imperfect framing corrections. Descend and sweep ahead of Dan into a frontal medium close-up, tracking backward as though the camera operator is fleeing with them. … Dan shouts in English, matching @audio1: {Bruiser! Get us out of here!} While speaking, Dan reaches the fallen trunk. He ducks sharply underneath it mid-sentence … During the end of Dan's line, pan quickly sideways and lower toward Bruiser. Bruiser replies urgently in English, matching @audio2: {I can't! I set a timer—we have to survive five minutes!} Behind them, the chameleon SMASHES aggressively through the SAME rotten trunk. … As Bruiser finishes, swing and tilt toward the chameleon, keeping Bruiser low in the foreground. … The predator opens its wet jaws. Saliva stretches briefly between them before its tongue shoots toward Bruiser. Bruiser ducks instinctively. …
> [SOUND] DIEGETIC SOUND ONLY. No music, score, musical stings or added cinematic risers. …
> [STYLE AND CONTINUITY] Photorealistic action-thriller horror. Shaky, urgent handheld camerawork throughout, with readable faces and clear action. One continuous shot.

**Patterns worth keeping from both prompts:**

1. `@video1` is restricted to **"motion, camera and layout only"**, with an explicit "do not use its grey blockout look / simple figure shapes".
2. **A placeholder block is declared as a stand-in.** "The green block … marks the … position only. Replace it with … @image4. Create its movement independently; do not copy the block's rigid motion."
3. Each image is bound to **one role**, with an exclusion ("Do not use the grey studio background").
4. Real-world scale is given in numbers.
5. Timed beats sit **inside one continuous STAGE** for a one-take shot.
6. Audio uses Seedance notation: `<>` effects, `{}` dialogue, `()` music. Dialogue gets a language tag.

### Tries

- **He never states how many generations each result took.**
- About the Blender scene: "after playing around with this I ended up with this video" (20:25).
- About the final: "because I did this in blender and … already know what it looked like … I save myself a lot of credits and a lot of going back and forth with Seedance to generate that type of shot" (21:51–22:04). **CLAIM ONLY**: no count and no failed takes shown.
- The beginner run needed at least one unshown prompt revision (the PC ON/OFF change above).

---

## 4. Evidence: previs against final, as seen

### Example A: beginner POV "returning home", 25 s

Previs frames are from 5:46–9:42 and 14:08–14:32 (inset). Final frames are from 14:08–14:32.

| Beat | Previs (grey Blender) | Final (Seedance 2.5, 1080p) | Kept? |
|---|---|---|---|
| 0–3 s door | Dark green door, block hand (5:46, inset 14:09) | Dark olive door, realistic POV hand with a key on a ring entering lower right (14:09–14:11) | **Kept:** framing and door position. The hand is added by the model, as the prompt asked. |
| 3–7 s hallway | Corridor: door left, boxes left, red box right wall, far door (6:06, inset 14:12) | Stained beige corridor, door left, cardboard boxes, red altar shelf, fluorescent tube, far door (14:12–14:14) | **Kept:** corridor geometry, vanishing point, left/right placement. The look comes from the Nano Banana anchor. |
| 7–11 s wife | Low-poly mannequin enters from the right with a block baby, one arm raised (inset 14:16–14:17) | Woman in a pink T-shirt with a baby in a white blanket enters right, **points her finger** at camera, angry crying face, mouth moving; Mandarin audio (14:16–14:18) | **Kept:** entry side, timing and position in frame. **Not from the previs:** the face, the finger jab and the emotion come from the prompt and the character sheet. |
| 11–15 s walk to door | Hallway onward (inset 14:20–14:23) | Camera walks to and turns at the end door (14:20–14:24) | **Kept** |
| 15–19 s dark room, switch | Office dark then lit (inset 14:25–14:27) | Dark room with purple PC glow, camera turns right to the window and chair (14:25–14:27), room becomes lit (14:28) | **Kept:** turn direction and room layout (desk ahead, window right). **Changed:** PC ON with RGB, against Claude's prompt and per the pasted one. |
| 19–25 s chair, desk | Desk with two monitors and PC (inset 14:28–14:32) | Desk close: PC with RGB fans, two dark monitors, cans and chip bags (14:29–14:32) | **Kept:** desk layout and the final push-in. **Not clearly seen** in 1 fps frames: the "drop heavily into chair" slump. |

His claim (14:33): "it has followed the exact camera reference of our blender file". At 1 fps the camera path, beat order and left/right layout match the inset throughout. "Exact" at frame level was not measured.

### Example B: advanced chase, ≈10–11 s

Previs frames: 20:27–20:39 and the wipe comparison at 21:47–22:01. Final frames: 21:37–21:46 and 21:48–22:01.

| Beat | Previs | Final (Seedance 2.5 Draft, 480p as set) | Kept? |
|---|---|---|---|
| 0–2 s overhead | Top-down: beige ground, grey rock icosahedra, blue/white tiny figures, green block = chameleon (21:47) | Top-down forest floor, two tiny figures, full chameleon behind (21:37–21:39, 21:49) | **Kept:** angle and the relative positions of runners and pursuer |
| 2–5 s drop to Dan | Faceted Dan head close (20:27, inset 21:40) | Dan running toward camera, then **ducking under a fallen log** (21:40–21:41, 21:50–21:51) | **Kept:** camera descent and framing on Dan. **Added by the model:** the log and the duck (prompt, not previs; he says so on his page). |
| 5–7 s whip to Bruiser | Bruiser close (20:30, inset 21:43) | Bruiser close-up, chameleon behind (21:43–21:44, 21:53–21:54) | **Kept** |
| 7–10 s chameleon | Green block close (inset 21:45–21:46) | Chameleon head behind Bruiser, **mouth opens** (21:45–21:46, 21:55–21:56) | **Partly kept.** The Claude previs re-plan specified a low close-up running backwards ahead of the snout; the final shows the chameleon over Bruiser's shoulder. In the 1 fps frames the **tongue strike, the trunk smash and Bruiser's duck are not seen**. The clip shown ends on the open mouth. |

- **His claim (21:45):** "it follows that camera reference exactly. I was unable to prompt this myself". This is a **CLAIM ONLY**. No "without previs" generation is shown for either example.
- The only gesture toward a comparison is the overlay "AI decides your character's appearance" (9:54), which argues for anchors and does not show a result.
- **Failures admitted:**
  - The first terrarium build was too small and too busy (18:03).
  - The Blender scene "might look a little bit glitchy" (6:04).
  - The wrong reference tag was caught before generating (13:26).
  - **Not admitted:** the hidden prompt revision (PC ON) and the hidden extra terrarium revision.
- **The intro film (0:16–2:34)** contains this chase clip (1:12 overhead, 1:22 Dan running, 1:23 POV from inside the mouth) plus many other shots: falling, hands gripping, face close-ups, museum crowd. For those other shots no previs is shown, so they must not be attributed to the Blender method.

---

## 5. People in the shots: is human acting carried from Blender to the final?

This is the question that matters most for us. As seen:

- **What the Blender figure carries:** *where* and *when* a person is in frame (entry side, timing, distance to camera), the *direction* of travel, the walk speed (as a camera rhythm), and a coarse pose (the wife's raised arm, Dan's run cycle). The first-person camera's walking bob is carried too: "walking rhythm, head turns … copy … exactly".
- **What it does not carry, and what the method makes no attempt at:**
  - facial acting
  - lip-sync
  - fine hand acting
  - weight shifts
  - micro-gestures

  The figures are faceted mannequins with a drawn-on face and a procedural run cycle; there is no rig, no mocap and no keyframed performance. All of the above is **generated by Seedance** from the prompt text ("Her brow is pinched, her jaw is tight and her eyes are narrowed. She lifts her free hand and jabs it at us…") and from voice references (`@audio1`/`@audio2` for timbre).
- **Quality as seen.**
  - The wife (14:16–14:18): convincing pointing gesture and angry expression, baby held naturally, mouth moving with Mandarin speech.
  - Dan in the chase (21:40–21:41): believable run and a duck with a strained face.
  - The intro's close-ups (1:42–1:48, hands gripping a robot arm, clenched teeth) look live-action, **but their method is not shown**.
  - At contact-sheet scale no skin, hand or face defects stood out. The beginner final was set to 1080p; the advanced clip's draft was 480p and its upscale is not shown.
- **Hands on a product:** only the POV hand with a key (14:09–14:11) and the light switch. No product handling is shown.
- **Dialogue between two or three people:** Dan says one line and Bruiser one line in a single continuous shot, with voices locked by audio reference. That is the closest he comes. Facial lip-sync for two speakers in one frame is not shown.
- **Conclusion from the frames:** the method controls **camera and blocking**. Acting comes from the model, the prompt's observable cues and the audio references. A studio that wants human acting carried *from* the previs would need a different motion source (filmed performance, mocap or a rigged animated figure), which this course does not cover.

---

## 6. Limits, open questions, upsells

### Limits as shown

- One continuous shot per generation. Duration must equal the Blender render: 25 s at 1080p on full Seedance 2.5, and 10–11 s for the draft. Multi-shot editing is not covered.
- The previs carries camera and layout but not acting. Placeholder objects (the green block) must be explained in the prompt or the model may copy their rigid motion.
- Events not modelled in Blender (log, smash, tongue) are added by the model and are not guaranteed. In the frames shown the tongue strike was not visible.
- Anchors: without character sheets and location anchors, Seedance "animates the grey blocks".
- Hardware: low-poly is required or "your computer might get fried". A beginner scene took 5–10 min to build.
- **Security:** the Blender Lab MCP executes LLM-generated Python without guards. Its own page recommends a VM or a machine without sensitive data. The Higgsfield toggle likewise lets connected clients "execute Python in this Blender session".

### What he skips or edits out

- How the character sheets for Dan, Bruiser and the chameleon were made.
- The storyboard generation.
- The voice clips' origin.
- The upscale from draft to 1080p.
- The number of takes.
- The second prompt version (PC ON) and the extra terrarium revision.
- How the 2:20 short film was assembled (edit, sound, the non-chase shots).
- Which render engine was used.

### Upsells and sponsor

| Item | Kind | What it is |
|---|---|---|
| **Higgsfield** | **Sponsor** | Description: "Black Friday Deal on the MCP You Need 👉 http://dankieft.com/higgsfield". On-screen "HIGGSFIELD LINK IN THE DESCRIPTION". Affiliate parameter `?fpr=dankieft` on his page. The beginner workflow, all images and all video run on Higgsfield. His screen shows plan "Ultra" with 16.3K credits. Prices are not stated in the video or on his page. Higgsfield's own plugin page says a free plan with "limited credits" exists; he says a paid plan is needed. This conflict is unresolved. |
| **"Seedance 2.5 Prompter" skill** | Free download | Dropbox zip, 8.3 KB, containing `SKILL.md` (17 KB) and `agents/openai.yaml`. Its mandatory closing line pushes an affiliate link: "Generate your video in [Seedance 2.5 on Higgsfield](https://dankieft.com/skill)". It also says its own `references/advanced-techniques.md` (templates for blockout re-rendering, first/last frame and similar) is **missing from the archive**. |
| **NextGenAI on Skool** | Free (as of now) | skool.com/nextgenai, by Dan Kieft, about 71k members. "Right now it's free … Might not be free forever." Claims: personal prompt libraries and templates, workflow breakdowns, tutorials, platform comparisons. |
| Companion page | Free | claude-and-blender.vercel.app, "© Dan Kieft · DK Media BV". It holds all prompts. |

The CEO excluded **Higgsfield as a sponsor** from evaluation. The method below is therefore written engine-neutrally. Higgsfield appears in it only as the product he used, and every step has a non-Higgsfield equivalent: the Blender Lab MCP with Claude is free, and Seedance 2.5 is offered by several hosts (see §7).

---

## 7. Every tool, repo, add-on and site named (looked up 2026-12-03)

| Tool | What it is (verified) | Status / licence / price | URL |
|---|---|---|---|
| **Blender** | Open-source 3D suite. His screen shows "Blender 5.2.3 LTS" (download page 3:42). | Free, GPL | https://www.blender.org/download/ |
| **Blender connector in Claude** | Official Claude Desktop connector, "built by the Blender developers" (Claude Academy). Natural-language interface to Blender's Python API. Tools seen: Get Blend-File … summaries (read-only); Execute Python Code, Switch to Workspace, Focus on Object, Render Thumbnail to Path and others (write). | Any Claude plan. **Claude Desktop only**, not claude.ai web; Blender must run on the same machine. The Academy page says Blender ≥4.2, the Blender Lab page (on his screen) says ≥5.1. | https://claude.com/connectors/blender · https://academy.claude.com/tutorials/using-the-blender-connector-in-claude |
| **Blender Lab "MCP" add-on / MCP Server** | Add-on "MCP server add-on for LLM interaction", maintainer Blender Lab, v1.0.0, extension, localhost:9876 (his screen). Installed by dragging the link in twice (repo, then add-on). Security warning quoted in §2.1. | Free. The page returned **HTTP 403 (Cloudflare challenge)** to our fetch, so the licence and date are **not verified**. The content was read from his screen at 16:33–16:54. | https://lab.blender.org/mcp-server/ |
| **MCP for Blender (BlenderMCP)** | Community add-on, also installed on his machine (v1.6, `blender_mcp.py`). He does not use it on camera. | GitHub `ahujasid/mcp-for-blender` (formerly blender-mcp): 36,967★, 3,407 forks, **GPL-3.0**, last push 2026-12-03. "Not affiliated with the official Blender Foundation." | https://github.com/ahujasid/mcp-for-blender |
| **Higgsfield for Blender** (plugin) | Floating bar in the viewport. Tabs Scene builder, 3D Model, Character animation, Image, Video, Camera, Asset. Scene builder makes editable objects, layout and lighting. Bridge MCP at `bridge.higgsfield.ai/mcp`. His version v1.5.60. | Blender ≥5.1, Win/macOS, signed ZIP. Higgsfield account and credits; free plan with limited credits per the vendor page. Digital Production (2026-09-23) notes: inputs/outputs may be used for training under standard terms, Bridge rate limits, integration generations consume credits. | https://higgsfield.ai/plugins/blender · https://digitalproduction.com/2026/09/23/higgsfield-brings-ai-generation-into-blender-oh-goodey/ |
| **Higgsfield** (web) | Hosting of Seedance 2.5, Nano Banana Pro, Seedream 5.0 and the others he uses | Credits. Plans Starter/Plus/Ultra/Team per Digital Production; prices not read. | https://higgsfield.ai |
| **Claude Opus 5.5** | LLM used in Scene Builder and Claude Desktop ("Opus 5.5 Medium") | — | https://claude.ai |
| **Seedance 2.5 / Seedance 2.5 Draft** | ByteDance video model, multimodal references (@image/@video/@audio). His skill (citing Dreamina's guide, checked 2026-09-29) says up to 50 references: images ≤30, videos ≤10 (≤30 s combined), audio ≤10 (≤30 s combined). Not independently verified. | Also hosted by Dreamina/CapCut, BytePlus ModelArk, fal, Runway and others (search results 2026-12-03) | https://dreamina.capcut.com/seedance/seedance-2-5-prompt · https://dreamina.capcut.com/seedance/seedance-2-5-motion-reference-guide |
| **Nano Banana Pro** | Image editing model used to turn Blender screenshots into photoreal stills, 2K | via Higgsfield | — |
| **Seedream 5.0 (Pro)** | Image model, his choice for location sheets | via Higgsfield | — |
| Nanobanana 2.1 · Ideogram 4.5 · **GPT 2.5 Flare** | Compared for the location sheet. GPT 2.5 Flare was his choice for the wife's character sheet. | via Higgsfield | — |
| Kling 4.0 / 4.0 Flash · Wan 3.0 Prime · Gemini Omni Flash 1.2 · Higgsfield Genjutsu / Genjutsu Lite / Intone | Listed in the model menu only, not used | — | — |
| **Seedance 2.5 Prompter** skill | Claude skill, full text read (copy beside this file) | Free (Dropbox) with an affiliate closing line | https://www.dropbox.com/scl/fi/qegr1q1a301fvo2o9i32b/seedance-2-5-prompter.zip?rlkey=3pbs3hy36odcb6yisaell3o7f&dl=1 |
| **Wispr Flow** | Voice dictation (named on his page only) | — | — |
| claude-and-blender.vercel.app | His prompt page | Free | https://claude-and-blender.vercel.app/ |
| skool.com/nextgenai | His community | Free now | https://www.skool.com/nextgenai |
| ↳ 2026-12-03 | not joined | — | Skool's sign-up demands a password (checked on a sibling Skool community the same day) |

---

## 8. Skill-ready procedure: "previs maquette → reference video → final shot"

Written for a digital worker making a new **ad shot**. Each step carries a mark:

- **[SEEN]** — shown in the video.
- **[PAGE]** — on his companion page only.
- **[INFERRED]** — our engineering addition, not shown.

**Engine choice.** We use the Claude Desktop Blender connector with the Blender Lab MCP add-on (his advanced path), because it is free, official and lets the LLM write timed camera beats. The Higgsfield add-on path is optional.

### 0. Brief and creative lock — [SEEN, tip 1 and 2]

- Write the shot as a beat list *before* touching Blender: who and what is in frame, where they enter or exit, what the camera does, the total length, and any dialogue lines with their seconds.
- If the shot is hard to picture, make a storyboard grid first (6–12 panels).
- **Check:** each beat has a time, a camera instruction and a visible action. The total length is ≤ the model's max single-take length (Seedance 2.5 as used: 25 s at 1080p, up to 15 s on the draft slider).

### 1. Visual anchors first, maquette second — [SEEN; order inferred for the advanced path]

1. **Character sheet per person.** Use the three-panel template in §2.4: front full body, back full body, face close-up, flat 18 % grey, 50 mm, "Photographed not generated". [PAGE/SEEN]
2. **Product sheet** for the ad product: multiple views on grey, "only the product is taken from the pictures". [INFERRED; this matches our own finding in COMMON.md]
3. **Location sheet.** Four panels: one wide main plate and three close-ups. Run the same prompt on 3–4 image models and pick the best. [SEEN]
4. **Check:** one subject per sheet, no text in the image, the scale reference noted (heights in cm). [Scale: SEEN in Dan's ruler sheet]

### 2. Connect Claude to Blender — [SEEN]

1. Claude Desktop → Settings → Customize → Connectors → Blender → install.
2. From lab.blender.org/mcp-server, drag the add-on link into Blender **twice** (repo, then add-on).
3. Edit → Preferences → Add-ons: "MCP" (Blender Lab) is present. System → Network → **Allow Online Access** on. Start the MCP bridge server.
4. Ask Claude `am i connected to blender mcp`. Claude must answer with a scene summary.
5. **Safety [SEEN warning / INFERRED practice]:** run Blender on a machine or VM without client data, because the MCP executes LLM-written Python unguarded. Keep the .blend under version control and save often ("Save your project").

### 3. Build the maquette (environment) — [SEEN]

Prompt template, after his terrarium prompt:
```
I want you to build <location> in Blender. I attached a reference to it (<location sheet>).
It should be large enough that the camera can move freely around the entire environment
without feeling restricted. Keep the scene low-poly and simple so it doesn't require too much
modelling work or computing power. The main goal is to establish the overall layout and scale
of the environment without spending too much time on details. Use 1 Blender unit = 1 cm.
Put each element in its own named object and collections (<list>).
```
- The "1 Blender unit = 1 cm" and named-collections lines were said by Claude in the video; asking for them up front is [INFERRED].
- Iterate by plain-language fixes ("make it 4x bigger, remove the roof, make it emptier").
- **Check:** the camera can physically perform every beat. The layout matches the location sheet's left/right placements. Foliage and fine detail are kept minimal (the video model adds them).

### 4. Block the action and the camera — [SEEN]

Attach the storyboard and all character/product sheets. Prompt template, after his chase prompt:
```
This is my scene. <Where the subjects start, relative to landmarks>. <Estimated sizes in cm>.
Camera: <handheld/locked/POV>, <path beat by beat>. <Subject A> says a one-second line at ~<s>.
<Subject B> replies at ~<s>. Then <event>. Total about <N> seconds, one continuous shot.
Use simple primitives for characters with a basic walk/run cycle, 24 fps, a named scene camera,
and mark every beat on the timeline with markers. Then give me a Time | Beat table.
```
- **Expect from Claude** [SEEN]: the scale statement, the collection name, the run cycle, the start and end positions, the camera rig (aim target plus handheld shake), fps and frame count, and a Time/Beat table.
- Refine by asking its opinion ("Do you think it should be a close-up of …?"); it proposes, and you decide. [SEEN]
- For ad shots with a **product**, model it as a correctly sized proxy (box/cylinder of the real dimensions) in a distinct colour, and state it in the prompt as a placeholder. [INFERRED, by analogy with the "green block" rule]
- **Check:** play from the camera (Numpad 0, then spacebar). Every beat lands on its marker, total frames = seconds × 24, and no subject is occluded at its key moment.

### 5. Render the previs — [SEEN]

- Output: 1920×1080, 100 %, 24 fps, frames 1–(s×24), Media Type Video, MPEG-4, H.264, 8-bit, Medium Quality. Then Render → Render Animation.
- The engine is not shown. Use EEVEE for speed. [INFERRED]
- **Check:** the MP4 length equals the intended shot length exactly. Grey clay with readable silhouettes; placeholder colours distinct.

### 6. Location anchors from the maquette — [SEEN]

- Screenshot each distinct space from the shot camera. Then run an image edit model (he used Nano Banana Pro at 2K):
```
change @Image 1 this low poly scene of a <place description> into a cinematic and realistic live action still<, extra specifics: e.g. "with the monitor turned off", "real gaming chair">
```
- **Check:** the still keeps the maquette's layout (doors, sides, props in the same places). Reject any still that moves landmarks.

### 7. Write the video prompt with an LLM that has looked at the previs — [SEEN]

- Use a prompter skill. Our own version replaces his affiliate closing line.
- Attach the MP4 and every anchor, and ask the LLM to *study the frames* first.
- Request template (his, generalized):
```
using /<video-prompter> i want you to write a <N> sec scene prompt.
the reference is @video1 for the video reference. the camera and physics movements must
identically match this. ensure to study the frames in the entire video to understand the full scene context
@image1 is <role> … @imageK is <role>. <state constraints, e.g. "the PC stays off through the video">
@audio1 is <voice of X> (if any)
This is my scene context: <beat-by-beat description with dialogue lines>.
```
- Required structure of the output prompt [SEEN in both outputs]: `[GOAL]`, `[REFERENCES]`, `[CONTINUITY]`, `[STAGE 1 | 0–Ns | …]` with second-by-second beats, `[VISUAL STYLE]`, `[AUDIO]` with `<>` `{}` `()`, `[EXCLUSIONS]`, `[MAINTAIN CONSISTENCY]`.
- Mandatory lines:
  - "Take only motion, camera and layout from @video1. Do not use its grey blockout look, flat materials or simple figure shapes."
  - "The <colour> block in @video1 marks <subject>'s position only. Replace it with … @imageK. Create its movement independently; do not copy the block's rigid motion or orientation."
  - Per image: "<role>. Use <these traits>. Do not use the grey studio background."
  - Acting as observable cues, not emotion words: "brow pinched, jaw tight, eyes narrowed, lifts free hand and jabs it". The cues are [SEEN]; making them a rule is the skill's own [CAMERA AND PERFORMANCE] guidance.
  - For ads, add our realism and ban lines (camera faults, no beauty filter, no plastic skin) from COMMON.md. [INFERRED from our own finding]
- **Check (human):** read the whole prompt. Every tag maps to the right file. Constraints are consistent; his run shows a prompt silently flipping a constraint, the PC ON/OFF. Durations match.

### 8. Generate — [SEEN]

1. Upload the MP4 as Video 1 and the anchors and voices in the **same order** as the tags. Click each tag and verify it with "Replace @Image n with …".
2. Duration = previs length. Aspect 16:9 (or the delivery ratio). Audio On if the model should make sound.
3. **First a draft** (Seedance 2.5 Draft, 480p: ✦30 for 10 s in his run). Then the full model or upscale at 1080p (✦400 for 25 s in his run).
4. **Check after each take [INFERRED]:** compare at 1 fps against the previs inset:
   - camera path and beat timing within about ±0.5 s
   - entry/exit sides
   - identity against the sheets
   - product shape against the product sheet (the floor, per COMMON.md)
   - the hands
   - lip movement against the dialogue

   Log every take: model, settings, credits, pass/fail per check. He does not show takes; we must.

### 9. What this procedure does NOT give you — [SEEN limits]

- **Human micro-acting, lip-sync and hand-on-product performance do not come from the maquette.** They come from the prompt cues and the model.
- For shots where acting is the point (two or three people talking, a product in hand), pair this procedure with a performance source (filmed reference or mocap). The previs then handles camera, blocking and timing only. [INFERRED; outside this course]

---

## 9. Channel: last 40 uploads (`../../channels/dan-kieft.tsv`)

All 40 rows were written. The `upload_date` field came back `NA` in flat-playlist mode; the order is newest first, and this video is #4. Worth a deep watch for an AI advertising studio (not watched):

| Video | Why |
|---|---|
| **miIDu04N7_4** "Seedance + Blender Unlocks Advanced AI Filmmaking Techniques" (9:24) | His earlier Blender-previs video. It may show the previs technique on Seedance 2.0-era tools, and possibly a without/with comparison this course lacks. |
| **FJfMTvZvX7w** "Seedance 2.5 Transforms iPhone Footage into Cinematic AI Videos" (14:08) | Filmed human performance as the motion source. This is the missing half for human acting (gestures, hands, faces). |
| **jeMl0OSwDss** "How I Make Cinematic AI Ads with Fable 5.2 & Seedance 2.5" (24:07) | An ad workflow, directly our category. It appears to be already in the link-watch cache as `r4a-` from another hand; check before re-watching. |
| **kGku3TTiYO8** "Create Cinematic AI Ads with Seedance 2.5 - Full guide" (16:56) | Ad workflow: product consistency, shot design |
| **sMNjQ2Gks_4** "How To Create Cinematic AI Ads - Full AI Video Course" (16:19) | Ad course. Compare against kGku3 for what changed between model versions. |
| **Zo8KaTs0l6k** "How I Make Ultra Realistic AI Videos using Seedance 2.5" (22:43) | Realism of people. Relevant to the CEO's "plastic skin / waxy" complaint. |
| **2hJsvDSPWYM** "How I Make Realistic AI Videos with Seedance 2.5 - Full Guide" (20:27) | Realism settings and prompt patterns |
| **xUdKBqP81k8** "My AI Avatar Clone is So Realistic It Replaced Me" (18:01) | Talking human, lip-sync, voice: dialogue ads |
| **jZJjop9VsxQ** "The Easiest Way To Make AI Influencers That Stay Consistent" (15:15) | Character consistency across shots (UGC-style ads) |
| **KKfaBVM3Jdg** "Stop Wasting Credits on AI Video Generators Like Seedance 2.5" (17:39) | Draft/test discipline and cost control. Likely the draft-then-upscale method in detail. |
| **OBZT227BVUU** "How I Use Seedance 2.5 & Claude Fable 5.2 For AI Filmmaking" (17:24) | LLM-written prompt pipeline (prompter skill) at its newest |
| **7GWd4PV3hoA** "ALL Camera Movement Prompts for AI Filmmaking Explained" (14:14) | Camera vocabulary for control without previs. A baseline to compare against Blender previs. |
| **EXelr2nagZ0** "Can an 0.08$/sec AI Video Generator Beat Seedance 2.5?" (21:45) | A cost/quality comparison with shown outputs, useful for model choice per ad category |
