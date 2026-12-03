# R4: How the best AI advertising makers produce a spot, and how the work divides into kinds

Researcher: R4 hand. Date of work: 2026-12-03. Everything here is dated. Model names come from the screen or a dated page, not from memory.

## How to read this file: what was done

**What the verbs mean.**
- **WATCHED**: I looked at the picture, as frame or contact sheets read with my own eyes.
- **TRANSCRIPT READ**: I read the subtitle text only.
- **PAGE READ**: I read the web page myself.
- **VIA HELPER**: a helper agent read the page; I did not re-open it.
- **CLAIM ONLY**: the maker says it, and no result is shown.
- **[INFERENCE]**: my own reasoning, not a source.

**Where the evidence is.** Everything is under `$J/research/r4/`:
- `frames/`: every contact sheet referred to below.
- `pages/b1`, `pages/b2`: trade pages, maker pages, Runway and Comfy case studies.
- `pages/awards/`: the helper's award and campaign pages.
- `pages/courses/`: course pages.
- `transcripts-yt/`: timed subtitle text for 14 videos.
- Video files are in `~/.cache/link-watch/r4v-<id>.mp4`.

**The eight behind-the-scenes or breakdown videos I watched (frames plus transcript):**

| # | Video | Maker | Date |
|---|---|---|---|
| 1 | "How I Make Cinematic AI Ads with Fable 5.2 & Seedance 2.5" (jeMl0OSwDss) | Dan Kieft | ~2026-11-19 |
| 2 | "Restonic, AI & VFX Breakdown" (L69mm2oOM8M) | JCL Aragón | 2026-11-12 |
| 3 | "How to use AI with Real Filmmaking: Hybrid Production Workflow Breakdown" (alo8neh1sOA) | Preview Studio / Kyle | ~2026-10 |
| 4 | "How To Create Hybrid A.I. Films" (jV9ixGz187A) | Simon Meyer | 2026-09-25 |
| 5 | "Inside the Production of a High-End AI Commercial" (LxwHrJA3vM4) | TapNow, director Ouyang | 2025-11-17 |
| 6 | "Coca-Cola, Behind the Scenes" (K8QN0XlePfU) | Secret Level | 2025-01-01 |
| 7 | "Coca-Cola, Holidays are Coming, Behind the Scenes" (URT_pX74_qA) | Coca-Cola | 2025-11-03 |
| 8 | "L'Ultimo Uomo Reale, Case Study" (SVf5yIkPJ3w) | Campaign Unpacked | 2026-09-21 |

The video in row 8 turned out to be the film itself with a short coda. It is not a real breakdown, so row 8 counts as a watched spot. That leaves seven true breakdowns watched.

**Transcripts read only (picture not watched):**
- Thomas Lundström, "Claude + Blender Is The Best Way To Make AI Commercials" (jc0Qh09Qrlo, ~2026-11-21)
- kaye.creatives, "How I Made a $1M Red Bull F1 Commercial With AI + Blender" (zZ1bgIaoPas, ~2026-10)
- Jack Vs. AI, "How to Make Studio-Quality AI Commercials in 4K" (7FjbGrBvKnQ, ~2026-11-22)
- Lume Media, "Claude + Seedance Made 2 AI Films With 26 Million Views" (KqRQEx8jbq4, 2026-11-24)
- Silverside AI's Johnny Rohrbach interview (1NOmqdRRCs8, 2026-02-06). I read it by grep only, not in full.

**Finished spots watched (every scene cut read):**
- The RealReal, "L'Ultimo Uomo Reale" (m0PudxvAU5c, 2026-04-01)
- Portugal FPF, "Vai Dar Portugal" (EE0yQb7IcB4, 2026-06-10)
- Dan Kieft, "DTaxi" spec ad (first 60 s of jeMl0OSwDss)
- Restonic: real-client hybrid, seen through its breakdown montage
- Simon Meyer, "cookingclasses24" spot. Only 4 frames of the finished spot were read.

**Not watched:**
- The Coca-Cola 2024 and 2025 films themselves. I saw only the shots that appear inside their BTS films.
- The Svedka Super Bowl spot.

**Excluded per the CEO.**
- Higgsfield sponsor segments were skipped: Dan Kieft at about 04:00, Jack at about 04:00, kaye throughout.
- Where a maker works inside Higgsfield, I report only the method, never the pitch.
- MAGI-2 does not appear in this file.

---

## PART 1: Who is best, and what they show of their process

### 1.1 Makers and campaigns (21 entries; at least 12 required)

| # | Maker | Spot (URL) · client · date | Recognition / reception | How it was made, as published (source · date) |
|---|---|---|---|---|
| 1 | **Team One LA** (agency), director **Sebastian Strasser**, production **Lipstick**, AI director **Mads Roikjær** | "L'Ultimo Uomo Reale / The Last Real Man", The RealReal, 2026-04-01. youtube.com/watch?v=m0PudxvAU5c | Most-awarded AI-made film of 2026 (VIA HELPER, Ciclope page checked by helper): Cannes Lions 2026 Silver (Film, Consumer Goods) and Bronze (new Film Craft, AI Craft); Ciclope 2026 Gold (AI in Film Production) and Silver (AI in Post Production); LIA 2026 two Golds (CLAIM ONLY, roikjaer.com) | "Created almost entirely with AI. The only real thing on screen was the ever-present leather bag" (teamone-usa.com, 2026-04-01). "Every scene originated from photographs of the physical bag, the same one used in the live-action green screen sequence… converted into digital assets, then extended… using compositing, VFX, CGI and AI" (Muse by Clio, 2026-04-09). Kling for "the majority of its shots" (Kling on X, 2026-07-01; CLAIM ONLY, vendor). Strasser: "You don't believe a face because of high resolution. You believe it because of great acting" (Kling blog, 2026-08-20). Team size, days and generation count not published. |
| 2 | **Silverside AI** (PJ Pereira, Johnny Rohrbach) | "Shake Your Bots Off", Svedka/Sazerac, Super Bowl LX, 2026-02-08 | First "primarily AI-generated" Super Bowl ad (per Adweek, cited by Comfy). Reception: last or near-last on USA TODAY Ad Meter school panels (VIA HELPER). Called "odd/disturbing". | PAGE READ, comfy.org/customers/svedka-silverside: original CGI files lost; started "with paper, pencil, and industrial design". Three groups ran in parallel (character models trained, world models trained, stories developed). "Component-based ComfyUI workflows: characters, world, and choreography as separately controllable elements, built for progressive changes." "A dedicated final pass cleaned remaining hallucinations." 12 robot actions in the first 10 s. Under one month of production, but about four months including the character rebuild (TechCrunch via 1stdecember). A crowd-sourced TikTok dance was "plugged into our workflow" in hours. Silverside page: "Real human dance performances formed the foundation, with AI used in controlled, iterative passes" (VIA HELPER). Remley: "Nothing is locked ever." |
| 3 | **Secret Level** (Jason Zada) + Silverside + Wild Card | "Holidays Are Coming" remake, Coca-Cola, Nov 2024 | Mocked ("soulless", wheels sliding, faces) | WATCHED BTS K8QN0XlePfU: "17 artists spanning three continents produced over 18,000 images and 34 shots totaling more than 85 minutes of content all created in under 3 weeks"; "original music… performed by a real choir and cast real people as the likeness for our characters"; "45 unique versions… over 16 markets". On screen: illustrated B/W storyboards per sequence with written action notes (00:14); grids of dozens of Santa and polar-bear stills (00:09, 00:50); many takes of one hero hand-and-bottle shot against different backgrounds (01:20–01:24). |
| 4 | **Secret Level + Silverside** with VML/WPP Open X | "Holidays Are Coming" 2025, Coca-Cola, Nov 2025 | Still criticised ("shape-shifting trucks"). Coke's 2026 Christmas ad went back to live action because of "consumer pushback and data showing negative sentiment" (Atlanta Business Chronicle, 2026-11-24, VIA HELPER). | WATCHED BTS URT_pX74_qA: "five specialists… over 70,000 video clips. In just 30 days"; "Post-production is the new pre-production"; "Last year… wheels looked like they were sliding… logos had to be adjusted and repositioned. Now… what used to be patching at the end is now designing at the start." On screen: 2024-vs-2025 side-by-sides, Santa generated from Sundblom archive paintings (01:26), a green-screen billboard plate later filled with the Santa art (01:32), and animals instead of human faces. Music "performed and sung by real artists" (Coca-Cola, via 1stdecember). Conflict: WSJ via Sprites says about 100 people worked on it (VIA HELPER). Topaz Proteus 4K upscale (topazlabs.com, 2025-11-13, CLAIM ONLY). |
| 5 | **The Sweetshop / The Gardening Club**, TBWA\Neboko | "It's the Most Terrible Time of the Year", McDonald's NL, 2025-12-06, pulled 2025-12-09 | Pulled after backlash: cynical concept plus "AI slop"; the "hours of craft" defence drew mockery ("This isn't really a field where you get points for effort", HN) | Melanie Bridge: "generated what felt like dailies, thousands of takes, then shaped them in the edit just as we would on any high-craft production"; "Ten people, five weeks, full-time" (NBC). A first statement said seven weeks; the two figures conflict. The directors reportedly left (VIA HELPER). |
| 6 | **PJ Accetturo / Genre.ai** | Kalshi NBA Finals, 2025-06; IM8 (David Beckham's company) "Matrix" ad, 2025-08; Popeyes "Wrap Battle", 2025-07 | Kalshi and IM8 viral (IM8: "35M views in one day… 120M in two days", CLAIM ONLY) | Kalshi: Veo 3; script, then Gemini/ChatGPT turns each line into a prompt "5 prompts at a time"; "300–400 generations to get 15 usable clips"; about 2–3 days and about $2,000 (The Verge, 2025-06-12). Rule: "Each prompt should fully describe the scene as if Veo 3 has no context of the shot before or after it" (BI). IM8 (PAGE READ via WebFetch, pjace.beehiiv.com, 2025-08-27): Figma board; director's shot list with a reference image per scene; "Digital DPs" use the references as style refs in Midjourney/Gemini and have Gemini write each prompt; key frames in Midjourney Omnireference; "digital twin" of Aryna from one photo in Ideogram; final line by ElevenLabs voice clone; animation in Veo 3 + Kling; "no on-camera lines… easier to avoid the AI look"; "your video lives or dies in the opening shot". Pods of five: writer, director, cinematographer, animator, editor (BI). |
| 7 | **Unveil** (Paris; Tom-Jacques Perret, Alexis Foucault) | Salomon global brand campaign, launched at the Milan Olympics opening, 2026 | Global roll-out plus print extension | PAGE READ, runwayml.com customer story (May 2026): pitched with a full Runway-made storyboard ("what we ultimately delivered was very close to that initial treatment"); "the full storyboard, which was 30 shots, all with precise angles and framing"; "two days of shooting near Paris with a team of 60"; green screen with real humans placed inside AI-generated environments; Runway Aleph to "swap an object or replace an environment from an existing video"; casting found a model who looked like the generated concept. |
| 8 | **Trópico** (Santiago, 3 people) with agency Simple | Under Armour Chile national hockey spot, 2025 | Won the pitch at "one-fifth the cost of competitors" (CLAIM ONLY) | PAGE READ, runwayml.com: pitched with Aleph-transformed reference stills (day to night, fire added); iPhone tests at the real stadium; one night shoot, 80 people, 40 players; "around 500 shots total across different iterations"; pre-treated plates (pitch lines highlighted) so Aleph could add fire; "You still need to get as close as possible to the final result from the camera. Especially with product shoots." |
| 9 | **Erica Gorochow** (director) at Google | Google holiday social ad ("elves podcast"), early 2026 | Internal Google work, published as a playbook | PAGE READ, Medium, 2026-02-03: team of animator, designer, writer, producer; two-week deadline. ImageFX to explore, Flora with Nano Banana/Nano Banana Pro to refine and up-res, Photoshop to deconstruct and recompose, After Effects to composite. The "Canon": a fresh board where "set, characters, and props were all generated from locked targets", "bluescreened character start (and some outro) frames… organized into labeled shot folders"; only then Flow (Veo 3.1), with several people generating in parallel. "At least a thousand takes." Every prompt started "Locked off camera" plus a fixed style preamble. Movement described by metaphor. Audio: human actors and the writer recorded VO, ADR to picture, time-remapped footage in AE. Lens blur and chromatic aberration (Red Giant). |
| 10 | **Mohammad Nasravi** (in-house AI CD, FMCG group, Iran; Shirin Asal) | FMCG spots, 2025–26 | Delivered to a real brand (self-reported) | PAGE READ, nasravi.com (Jul 2026): six-day workflow with share of effort: Day 1 brief 15%, Day 2 concept and storyboard 20%, Day 3 visual development and "product reference pipeline" 15%, Day 4 generation 20% ("3 to 5 takes per shot… 45–75 generated clips"), Day 5 edit and compositing 20%, Day 6 revisions and delivery 10%. "Roughly 60–70% of generated takes get rejected." "AI films are made in the edit, not in the prompt." |
| 11 | **1stdecember** (Indian studio; producer Imran Patel, CD Ganesh Pareek) | Air India film (~100 shots in 102 s); Razorpay IPL 2026 founder films (32 × 15 s in five weeks); hybrids for Malaysia Airlines, vivo | Published the most thorough producer's pipeline found | PAGE READ, 1stdecember.com, 2026-10-13: seven steps with sign-offs (brief, script breakdown, world build, **image lock**, generation, edit, finish). "Video generation is production, not the place to redesign a character, a location or a costume." Realism gate on Air India: "walking, hands, faces, eyes, weight, background people, clothing, objects, perspective, texture, light and morphing. One wrong behaviour sent it back." Six-word test: "rooted, Indian, observed, layered, imperfect, human." Notes graded green (motion), amber (action, angle, expression), red (character, costume, location). Labelled and clean masters plus a generation log. |
| 12 | **JCL Aragón** (director, Mexico) | Restonic mattresses, Nov 2026 | 16k views on the breakdown; real client | WATCHED L69mm2oOM8M (25 s, every second). Real actors shot against plain walls in small rooms (clip names like "H01 V2 V1-0004_A001_06231017_C014", 1920×1280, 23.976 fps). Node graph (UI consistent with **Beeble Canvas**, May 2026; [INFERENCE] from the "SwitchX" node, which is Beeble's model). Exact chain at 00:12: background still "Fondo Habitacion C Sice.png" + Erode/Dilate matte → Merge (Normal, Opacity 100%) → **SwitchX** (Model "SwitchX 1.0", 1080p 1920×1080, Seed Random, Generate 30 credits; note on screen "No alpha connected. Source geometry kept, lighting/mood altered") with Text node "Merge WOMAN in background naturally. Do not change camera movement. Keep the details in the bedroom. Change Background, blend seamlessly. Respect the…" plus Extract Frame (frame 33/61) → **Video Upscaler** (Model "Topaz Video Upscaler", Mode "Proteus — Best for most vid…", Upscale 2.5, Codec H264, Target FPS "Keep source FPS", Recover detail / Compression fix / Noise reduction / Dehalo / Grain = Auto) → Export. Labels on screen: CAMBIO DE FONDO, CAMBIO DE ARTE, WORKFLOW CON NODOS, CAMBIO DE FONDO Y MATCH CUT, CAMBIO DE LUZ, ANIMACION 3D + IA. |
| 13 | **Ouyang** (Shenzhen commercial director; Huawei, DJI) and one AIGC artist | Antarctic expedition brand film "Exploring the Extremes", 2025 (client not named in the video) | Billed as ">1 million [yuan] … world's most expensive purely AI branded film" (CLAIM ONLY; platform-sponsored video) | WATCHED LxwHrJA3vM4: research-led authenticity ("skin… more likely to be sunburned than frostbitten"); AI-generated hand-drawn-style B/W storyboards, deliberately rough "to avoid locking in the visuals too early" (01:40; four boards of about 16 panels on screen at 01:45); core team of two; three months; "rerolled tens of thousands of times"; Veo 3/3.1 text-to-video with JSON-structured prompts (on screen at 06:30: "parallax: enabled, strength: 0.35; shot_notes: begin on the same composition/scale… hold 0.5s, then steadily pull back…", negatives "…neon HDR, AI artifacts, duplicated people…", settings VEO3.1, 16:9, 8 s, 1080p, 2×); "color grading must be done up front… we basically finalized the texture at the image stage"; AI dubbing tuned per word. |
| 14 | **78 Films**, three directors (AI/VFX: João Seiça) | "Vai Dar Portugal", Portuguese Football Federation World Cup film, 2026-06-10 | "nearly 100M views" (CLAIM ONLY) | "Around 80% of the film is AI-generated, and more than 80% of those AI shots were created with Kling" (Kling 3.0), with live action of the real players blended in (Kling blog interview, VIA HELPER; CLAIM ONLY). |
| 15 | **Purga Studio** (Argentina) | "Lorem Ipsum", self-promo, 2026 | Cannes 2026 Bronze Film B2B; Ciclope Silver (VIA HELPER) | "The entire film was created with Kling AI" (CLAIM ONLY, Kling on X). |
| 16 | **Robert Gaudette** (solo) | "A Face Only A Mother Could Love", 7:50 short, 2026 | Runway AI Festival 2026 Grand Prix; Reply AI Film Festival winner | About two weeks, mainly Seedance, plus Grok and Nano Banana; about $5k; estimates "$20k for a client, $60–80k for a broadcast finish with hand frame repair"; Magnific under an enterprise agreement for indemnity (Forbes, 2026-09-28, VIA HELPER). |
| 17 | **R/GA** for Google × Moncler | "From the Mountains to the City", 2025–26 | Creative Review Annual Awards 2026, AI category | Four weeks on Veo 2; R/GA built "ShotFlow", a Gemini-powered command centre orchestrating Veo outputs (Creative Review, 2026-05-07, VIA HELPER). |
| 18 | **Promise** (Dave Clark), owns Curious Refuge | Various brand work | — | 35 staff; "Muse" software logs prompts, settings and approvals; "Copyright Guardian" checks IP; some shots blocked in Unreal Engine before generation (Forbes, 2026-07-24, VIA HELPER). |
| 19 | **Dan Kieft** (solo creator) | "DTaxi" spec ad (no real client) | 205k views in two weeks | WATCHED; see 1.2 (A). |
| 20 | **Thomas Lundström / Grove Media** (Helsinki, solo) | Headphones spec spot | 248k views | TRANSCRIPT READ; see 1.2 (I). |
| 21 | **Lume Media** (team of seven) | Two long AI films, 26M views (films, not ads) | — | TRANSCRIPT READ; see 1.2 (J). |

**Praised against mocked, in the sources' words** (VIA HELPER unless marked):

What was praised:
- The idea is about AI, so AI belongs: "A world of fakes. One thing was real" (Team One).
- Real anchors: the real bag, real dance performances, real players.
- Performance over resolution (Strasser).
- Non-human or stylised characters, or no faces at all (Coke 2025 animals, Svedka robots, Jeep "largely avoided humans").
- Honest hybrid credits: Diesel SS26 shot real models in front of AI scenes and drew "no backlash".

What was mocked:
- Remaking a loved ad (Coke 2024 and 2025): "Never remake the thing people love with a tool they distrust."
- Luxury brands automating craft (Valentino Dec 2025, Gucci Feb 2026).
- Boasting about effort (McDonald's NL).
- Cynical concept plus artefacts.
- A spokesperson's moles that came and went (Vodafone DE, Sep 2025).

Audience data:
- DoubleVerify (Aug 2026): 49% of UK consumers would feel negatively toward a brand with low-quality or uncanny AI ads, against 29% when the ads are polished (via 1stdecember).
- Kantar, 356 AI ads (Dec 2025): effectiveness spreads like traditional ads, but "where generative AI feels obvious… that can create a sense of confusion".
- Ipsos: only 25% of viewers were confident a spot was AI-made.
- New York has required disclosure of synthetic performers since 2026-06-09 (search summary; not opened).

**Selection ratios as published** (1stdecember table, PAGE READ):

| Production | Generated | Kept / ratio |
|---|---|---|
| Nasravi, board locked first | 3–5 generations | per kept shot |
| Kalshi | 300–400 | 15 kept (20–27 per kept shot) |
| Secret Level, Coke 2024 | 18,000+ images | 34 shots |
| Toys"R"Us | "hundreds" | "a couple dozen" |
| Coke 2025 | 70,000+ clips | not published |
| Under Armour Chile | about 500 shots | not published |
| Ugaoo (2026) | some shots ">113 versions" | — |
| Lume | — | "30–40%" thrown away |

The reading published by 1stdecember: the ratio falls when design is settled in stills before motion.

### 1.2 The eight watched breakdowns, stage by stage

#### (A) Dan Kieft: "How I Make Cinematic AI Ads with Fable 5.2 & Seedance 2.5" (jeMl0OSwDss, 24:07, ~2026-11-19). WATCHED.

Tools on screen: Claude (Fable 5.2 Medium) for all prompts; image models Seedream 5.5, Higgsfield Soul Cinema, Nano Banana 2 / Pro and GPT 2.6 (tested and rejected); video model Seedance 2.5; Higgsfield as host (sponsor segment skipped).

- **00:00–01:00 Finished spot.** WATCHED, 29 scene cuts read. A suited man (the creator) drinks espresso at the foot of a mountain while two climbers gear up. Ice-wall montage, cave meal, summit. He is already there with a "DTaxi" car, then an app pack shot.
- **01:20 Rule.** "What really gives AI that realistic look is the assets… generating the video is actually the second most important part… Garbage in equals garbage out."
- **Three asset groups:** characters, locations, objects.
- **02:00–05:20 Real person's character sheet.**
  - Model: Seedream 5.5, 16:9, 2K.
  - Grey background, not white ("white… bright studio look… carried into the video").
  - Three panels: a face close-up in three-quarter view as the face reference, plus full-body front and back with the head cropped off "so the AI has only one face to copy".
  - Before and after, shown on screen at 04:20–05:20:
    - GPT 2.6 gave "extra patches of skin" and blurred hair.
    - Nano Banana 2 gave "way too plastic… mannequin… retouches the skin" and invented long hair.
    - Nano Banana Pro was "overly sharp".
    - Seedream 5.5: "the face looks a lot more natural."
  - Prompt fragment on screen (sharp crop at 290 s): "Photorealistic character reference sheet of the [same man shown in @Image 1 (front)] @Image 2 and @Image 3 (profiles). Keep his identity exactly: same face, facial proportions, eyes, eyebrows, hairstyle, hair color and length… gray seamless studio background… left to right: 1) head-and-shoulders close-up portrait… about 30 degrees from the camera… 2) full-body front view, standing straight, arms relaxed at sides… 3) full-body back view… respectable solid black two-piece [suit]… leather oxford shoes. Even soft studio lighting… sharp detail, clean layout, no text, no labels."
- **05:30 Voice-plus-face "video element".** Character asset plus a phone-recorded line of 4–30 s gives his own voice in later generations ("Hi. My name is Dan. This is how I look, and this how I sound").
- **06:20–08:40 Invented characters, in Soul Cinema.** "The faces look real… every face comes out different. So your characters don't all look like they're related." Eight images per credit.
  - "Describe the person… Claude cannot give you some kind of miracle prompt if you can't even picture the characters yourself."
  - Generate one batch at a time and re-run, rather than four variants in one run, for variety.
  - Comic driver: "funny is where AI characters start to look… fake… I gave him personality through small real details instead of a big expression. Like his cap is a bit crooked and his uniform shirt is a little bit too tight… I told the model what I don't want… no caricature or exaggerated cartoon features. That one line is actually making a big difference."
- **09:20–12:20 Locations.**
  - "If the location is slop it will turn your character into slop too. The location… decides where the light comes from, where the shadows fall."
  - Avoid "sunbeams, rain or overexposure… big dramatic light rays because the model will try to keep them in every single shot."
  - Check for stray people or objects in the background.
  - Interiors in three-quarter view, showing two walls.
  - Separate location stills for the exact camera angles needed (top-down ice wall; a flat summit "with enough room for the taxi, the driver and me").
- **12:20–13:20 Objects.**
  - Car on grey at three-quarter view.
  - Logo added to roof sign and door by a Seedream 5.5 edit ("great for edits… where you just want to change one specific part").
  - The logo kept as its own asset for the pack shot.
  - All saved as named "elements".
- **13:20–16:00 Scene 1.**
  - Scene written like a storyboard: camera position, pan, and the moment people enter.
  - Claude plus a prompt skill plus an "acting skill" ("what does each person want, how do they react to the other person").
  - "Specify the camera position, movement and timing for every shot."
  - Prompt structure on screen (sharp crop at 905 s): timed beats ("19.5 — INSERT 4: camera at waist height…", "21.0 — INSERT 7: camera 0.2 m above the sn[ow]…", "HARD CUT", "SEGMENT 9 (21.5–23.6 s) — LOW-ANGLE STEP F[ROM BEHIND]…"), "DIALOGUE (exact, one speaker at a time, no [ad-libs])", "@char_dave: …", "ACTING TASK (each man is fully invested in…)", "SCENE DIRECTION (shared, unspoken): nobody [admits]…", "@char_dave — MOTIVE: the climb was his idea…", "@char_mitchell — MOTIVE: he refuses to be [the one who bails]".
  - Video prompt preamble at 925 s: "…multi-shot sequence of about 24 seconds with hard [cuts]… Deadpan comedy, played [as one] shot with a locked, calm camera; the gear-up in… the MONTAGE GRAMMAR below… (snap zoom)… physical action that begins in its first frame… locked on a tripod and never moves… tight in 3–4 frames… the gear sound hits on the exact frame".
  - Settings: Seedance 2.5, 16:9, 1080p, 24 s = 384 credits, against 72 credits in 480p draft.
- **15:00 Draft first.** 480p draft; when a draft works, re-run the same prompt, references and settings in 1080p.
- **16:20 Re-roll before rewriting.** "These gear preparations… are total slop… before tweaking the prompt, let's roll the dice once more."
- **17:20 Many shots in one generation.** Up to 30 s from one prompt. A location still used as **key frame** fixes where the camera starts. "Seedance filled in the rest from the context."
- **18:40 Story logic fix.** The prompt was changed so the men get behind the rock before the avalanche. Then "you don't need every second of a generation."
- **20:20 Unnatural synchrony fix.** Two characters moved their arms in sync, which looked unnatural. "Give each of them a different action." It looked natural after that.
- **21:00 Pack-shot plate.** Wide, still camera, empty right third for the app. Eight versions generated (64 credits each for 4 s); some ignored the empty side.
- **21:40 App animation.** Phone, then app, then text, made by Seedance from the plate video plus logo, instead of AE/Blender/C4D.
- **22:40 Tag scene.** Fixed camera, eight versions; "the thing I want to keep here is the pause after the question."

#### (B) JCL Aragón: Restonic AI & VFX breakdown (L69mm2oOM8M, 25 s, 2026-11-12). WATCHED every second.

The chain and the exact settings are in table row 12. Stage order as shown:

1. **00:00–00:03** Final hero shot.
2. **00:03–00:08 "Cambio de fondo".** A real actress filmed in a bare room becomes a cheering open-plan office with colleagues. Steps visible: Video Matte (white silhouette at 00:05), Composite Preview on a transparent background, a generated background still, an extracted frame.
3. **00:09–00:11 "Cambio de arte".** A plain wall becomes a dark-blue bedroom set with the Restonic mattress.
4. **00:12 "Workflow con nodos".** Exact chain as in table row 12.
5. **00:13–00:16 "Cambio de fondo y match cut".** A runner filmed against a slatted wall becomes a marathon finish line with Restonic banners, cut to the same pose waking in bed.
6. **00:18–00:19 "Cambio de luz".** The mattress shot relit with sun stripes.
7. **00:20–00:24 "Animación 3D + IA".** Mattress layers peeling in waves on a navy ground: foam, springs, quilted top, eight or more variants.

Lesson [INFERENCE from what is shown]: performance, faces and product are filmed for real; AI replaces only background, set dressing and light; the product cut-away is 3D plus AI.

#### (C) Preview Studio / Kyle: hybrid production (alo8neh1sOA, 15:46, ~2026-10). WATCHED 4 frames, transcript read.

1. **00:40 Shoot.** Two places: a white-cyc stage and his garage. Sony FX3, anamorphic lenses, the actor acting with simple props. "Shot everything… in about 2 hours."
2. **01:00–02:00 Edit the real footage first** in DaVinci Resolve: proxies, LUTs, colour, a string-out, sync, selects. Export selects small enough for model upload limits ("50 megabyte limit") while keeping bitrate.
3. **02:20 Order the shots** in Preview's shot list and pull start frames and mid frames.
4. **02:40–04:40 Character sheets** from on-stage stills (turnarounds, full body, medium, face). "Remove the head from one cuz that seems to be working way better."
   - Wardrobe exploration: "give me 20 variations of the outfit."
   - Alien made in Midjourney, then turned into a sheet with Seedream; lighting flattened on sheets that "came in with harsh shadows".
5. **04:40–06:00 Background plates.** On screen at 395 s: "20 distinct grand-hall designs on Seedream 5 Pro, at 2K — 80 credits total. Each will remove the person and wand, preserve the camera angle and letterbox…" The agent spot-checks the result.
   - Prop trick: a blue-taped black box on set becomes the robot in post.
   - "You take everything, you condense it down to your favorites, and then you pull your new favorites from those favorites."
6. **06:20 Video generation.** Seedance 2.5 with "the reference video as the primary video, referencing its performance, its camera movement, changing only the background, wardrobe, and black blocks". Prompt sections: characters, location, key props, visual style, light and colour, sound design, negative exclusions, shot description, constraints.
   - 480p "discovery", then 1080p once the prompt works.
   - A prompt that works is saved ("perfect reference video prompt") and reused.
7. **09:00 What failed and why.**
   - A walk toward camera on a pure-white stage: "nothing on the stage… to mark depth or distance"; adding a suit-materialising effect "changes the whole walk forward".
   - Rule: "doing your VFX as practically as possible on stage, at least to have element references."
   - Fix: split the action. Generate up to the jump, extract the start-of-jump frame, generate the jump as its own VFX shot, join in post.
8. **11:00 Best shot.** "I can't believe how real this shot looks… it has to do with the lens that we shot on… lens quality and lighting."
9. **14:40 Finish.** Overcut the generated shots onto the original rough cut in Resolve; music and a little sound design.

#### (D) Simon Meyer: "How To Create Hybrid A.I. Films" (jV9ixGz187A, 11:40, 2026-09-25). WATCHED 7 frames, transcript read. Simon Meyer is a commercial director.

1. **00:00 The inverse hybrid.** "A regular hybrid production… real actor… green screen… AI background. I want to try the complete opposite": an AI actor in a real kitchen.
2. **00:20–02:00 Shoot reference stills of his own kitchen** on a Blackmagic Pocket 6K full-frame with vintage Zeiss Contax lenses, under an Aputure light, about 10-second clips to extract one still each. "I always overshoot."
   - He moved to the opposite side because "the window is behind me and the lighting is extremely flat… 100% better."
3. **02:20 Character agent (Invideo).** It asked questions: what film, where he works, what kind of person. Result: overweight, odd hair, lives with his mother, clumsy, lobster apron "from real life… I always try to pull little ideas like that from everyday life."
4. **03:00 Select references.** "What you leave out of a reference is just as important as what you put in."
5. **03:20 Look.** Enhance a few reference frames toward a glossy kitchen-ad look. "Always told the agent to keep the video quality… otherwise… beautiful as a photograph, but does not translate well back into motion."
   - Test the look on one wide shot and one macro (a potato).
   - "I kept some imperfections, like visible cables… to still feel real."
6. **04:20 Casting the guests.** First version "just looked too nice… weakened the joke"; recast as conservative and proper for contrast.
7. **04:40 DOP agent.** First shots "too conservative"; pushed to extreme low angle, macro, anamorphic flares. "Even a metal spoon stirring a soup can suddenly feel epic if you put the camera at the bottom of the pot." Frames at 672 s and 685 s confirm this.
8. **05:20 Performance.** "I really felt like I was directing an actor… you are directing a performance."
9. **05:40 Coverage.** "You can already prompt multi-shot sequences… but I almost always re-edit them… I'm not looking for one perfect finished scene. I'm generating coverage."
10. **06:00–10:00 Sound.**
    - The Invideo agent cut his film into shots and made SFX with ElevenLabs: "not that great".
    - He then had it use "Gen-2 2.5" (as transcribed; probably Runway's video-to-audio, UNVERIFIED) on each muted clip in 480p edit mode, padding clips under 4 s with black handle frames, and keep only the audio. He judged this the best.
    - "Especially with these very epic shots, the sound really has to sell the idea."
11. **10:40 Finished spot.** Voice-over parody for "Book your cooking class. Cookingclasses24.com". Frames at 650 s and 700 s show a real-looking kitchen, a warm golden grade and the guests at the table.

#### (E) TapNow, director Ouyang's Antarctic brand film (LxwHrJA3vM4, 11:11, 2025-11-17). WATCHED 4 frames, transcript read. The channel is a platform promoting itself; its pitch was skipped.

1. **01:00 Research** of real landscape, weather, route, vessel and helicopter model, equipment, skin ("sunburned rather than frostbitten").
2. **01:40 Storyboard.** AI-generated hand-drawn-style storyboards, because rough boards "leave more room for later iterations, avoiding locking in the visuals too early." On screen: four B/W boards of about 16 panels.
3. **02:00 Team and time.** A director and one AIGC artist, three months. "We probably rerolled tens of thousands of times… a single folder contains several hundred pieces of material."
4. **02:40–03:40 Consistency.** "Environment, characters, clothing, and even the details on the shoes." At first solved by "massive rerolls and manual photoshopping", later with platform tooling. "A new model gets released… some of the old work, you might just have to scrap it."
5. **04:00 FPV moves** that no one could shoot: through an ice crevasse; meteor shower, past a satellite, through the atmosphere, down to Antarctica.
6. **05:40 Generation modes.** Image-to-video split into first frame, first-and-last frame, and reference images, against text-to-video. "Text to video… highest image quality" but "expensive" and "hard to control"; he used Veo 3 primarily with JSON-structured prompts. Exact fields are in table row 13.
7. **07:40 Grade at the image stage.** "There's not much room for color grading in the raw output… we basically finalized the texture at the image stage. Yes, color grading must be done up front."
8. **08:00 Voice.** AI dubbing adjusted "speed, emotion, and rhythm of every sentence, even every word"; the client could not tell.

#### (F) Secret Level: Coca-Cola 2024 BTS (K8QN0XlePfU, 2:21). WATCHED all 57 cut frames. Facts are in table row 3.

Stage order seen:
1. Script and illustrated storyboards with written sequence notes.
2. Contact sheets of image variants per character (polar bears, Santa: dozens).
3. Aerial establishing shots.
4. Truck hero shots.
5. A series of hand-on-bottle hero takes; the hand is a real person's likeness ("cast real people as the likeness").
6. A real choir recording.
7. Localisation: 45 versions for 16+ markets.

What the frames make visible [INFERENCE]: the product moment (bottle in hand) got the most takes of any shot.

#### (G) Coca-Cola: 2025 BTS (URT_pX74_qA, 2:42). WATCHED all 42 cut frames.

- Five specialists, 70,000 clips, 30 days.
- "Post-production is the new pre-production."
- Side-by-side 2024-vs-2025 truck and squirrel comparisons show a cleaner 2025 render.
- Santa from Sundblom archive paintings.
- A green-screen billboard plate was composited with the brand art (01:32), so the brand mark is not left to the generator.
- Animals and long shots replace close human faces.

#### (H) "The Last Real Man", the finished film read as a breakdown. See 1.3 (1).

#### (I) Thomas Lundström: "Claude + Blender Is The Best Way To Make AI Commercials" (jc0Qh09Qrlo, 16:50, ~2026-11-21). TRANSCRIPT READ only. Sponsor: Artlist.

1. **Brief.** One product photo (headphones) and a noise-cancelling brief.
2. **02:20 Concept.** "I spend always about 15 to 30 minutes and brainstorm for myself" (dictated), then 45–60 min of back-and-forth with Claude, which gave a "31 shot" shot list.
3. **04:00 Blender blockout made by Claude.** "Mistake number one… the concept was a bit too messy and I didn't specify what kind of style or camera movement." His blockout skill now asks about camera motion, lenses and style.
   - Revise shot by shot ("it didn't make sense to start on the close-up… we need an establishing shot").
   - Comment by exact frame numbers ("between frames 685 and 697").
   - Result: a 50 s animatic.
4. **07:00 Assets.**
   - Claude renders grey-shaded Blender frames of each location; Seedream 5.5 turns them photoreal, so the stills match the blockout cameras.
   - "Specify that you want the apartment to feel lived in" (two versions compared on screen; not seen by me).
   - Separate clean and destroyed versions of the same room.
5. **09:00 Client checkpoint.** "This is the stage where I would strongly recommend you involve the client… feedback… on the assets and the blender sequence before spending all your credits."
6. **09:40 Generation.**
   - The blockout is split into three sections of a whole number of seconds ("13 seconds and not 13 and a half").
   - A "shotlist director" skill writes prompts with a section telling Seedance how to use the blockout video; references are named so they tag automatically.
   - Seedance 2.5 draft mode first.
   - Draft errors fixed in the asset, not by re-rolling: two mice, then fix prompt; missing location gave a grey backdrop, then add asset; diamond-shaped flowers came from the blockout, then fix the blockout.
7. **13:20 Sound.** Seedance's "super annoying piano track": split stems with Ultimate Vocal Remover, keep SFX and vocal reactions, add stock music and SFX.
8. **15:00 Finish.** "A little bit of grain"; motion graphics (liquid-glass notification, end text) made by Claude with HyperFrames after picture lock.
9. **Cost:** "Four draft generations and three generations in 1080p… about $32", for about 50 s.

#### (J) Lume Media: two films, 26M views (KqRQEx8jbq4, 14:52, 2026-11-24). TRANSCRIPT READ.

These are films, not ads, but the consistency system applies.
- **Team and time:** five AI creators, a screenwriter and a director; 5–7 days per 36-minute film; over $1,000 in generation; 30–40% discarded.
- **Character sheets:** more than 100 per film, made in Google Flow with Nano Banana. One per costume state (with jacket, without jacket showing scars), per age, per prop (heater, beacon), per location area (cave entrance, far wall, spring), and per time state (the cave a month later). "Every detail that appears in the film needs a sheet. If it doesn't have one, the AI will invent it, and it will invent it differently every single time."
- **Agents:** Claude agents with one job each (script-to-scenes, sheet prompts, Seedance prompts) plus "skills… written from our own mistakes".
- **Full automation failed:** "It costs and the film it looked bad… somebody has to look at every single shot and say no."
- **Generation:**
  - Seedance 2.5 on Dreamina, up to 30 references called by name in the prompt.
  - Multi-shot generations; scenes continued by using the last frame as the next first frame, "not always… who decides? Well, it's the director."
  - Voices and lip sync come from Seedance itself; the "underwater" voice failure can only be fixed by regenerating.
  - Mostly 720p (21–24 cents a second); Topaz to 4K.
  - Edit in Premiere; Artlist music and SFX.

### 1.3 The finished spots watched: what sells each as real, and where the seams show

**1. The RealReal, "L'Ultimo Uomo Reale" (1:58).** WATCHED, 42 cuts.

What sells it:
- One protagonist (curly hair, moustache) holds across about 40 shots, ages and settings.
- Each section takes on the look of its world: grey NY loft in cool teal (00:04–00:23); flash-lit 35 mm phone-snapshot look, framed as TikTok UI, for the "Ibiza #unfiltered" beat (00:25–00:27); dusk landscapes; a warm therapist's office; a desert festival.
- Faces are wrinkled, freckled, unevenly lit and often partly turned away.
- Performance is broad and comic, so oddness reads as intent.
- The same real woven leather bag sits in almost every scene.
- The ending pays it off: green-screen studio, a grey-morph-suit stand-in, the real bag on a plinth, generated monsters glitching into the studio (01:45), then "Authenticated Luxury Resale" over the real bag (01:54).

Where the seams show:
- 00:48: six identical copies of the hero in one shot (deliberate joke, but a classic AI tell).
- 01:00: a car floating mid-street.
- 01:25–01:27: a melted pile of RVs and an RV with a human face.

Generated chaos is used as a punchline. Every seam sits in a moment the film frames as absurd.

**2. Portugal FPF, "Vai Dar Portugal" (1:22).** WATCHED, 34 cuts.

What sells it:
- Storm-at-sea photography: heavy spray, rope underwater, lightning.
- A low, dark, teal grade with crushed blacks.
- Old fishermen's faces with deep wrinkles and wet curls.
- A real Puma kit with the federation crest on the shirts.
- Handheld-feeling wheelhouse shots.

Where the seams show:
- 00:33–00:34: garbled lettering on the wheelhouse wall ("CUKL8", "2634 20…"). Text is still the weak point.
- 00:42: a speedboat sits a little light on the water.
- The darkness and grade carry much of the realism; detail in hands is rarely shown.

**3. Dan Kieft, "DTaxi" spec (about 55 s).** WATCHED, 29 cuts.

What sells it:
- The same three faces in every shot, with real pores and frost in the beard at 0:46.
- Motivated warm lantern against cold cave light (0:28).
- Snap-zoom and whip-pan montage (0:19–0:21) where motion blur hides detail.
- The roof-sign logo holds ("DTaxi") because it was edited into the still first.

Where the seams show:
- 0:46: two climbers kneel in mirror-symmetrical poses.
- 0:48: the high wide pack shot of the car looks lit like a render.
- 0:55: the driver's face edges toward caricature, the very risk he named.
- A phone UI overlaid on the plate at the end.

**4. Restonic (via its breakdown).** WATCHED.

What sells it:
- Real actors, real lenses and real motion.
- Only the world around them is generated.
- Light matches because SwitchX alters "lighting/mood" while keeping "source geometry".

Where the seams show:
- The 3D-plus-AI mattress cut-away reads as CG. It is meant to.

**5. Simon Meyer, cooking-class spot.** 4 frames WATCHED.

What sells it:
- Every location is his real kitchen, shot with real glass.
- Extreme macro and low angles make banal actions look epic.
- Warm golden grade; imperfections kept on purpose.

Where the seams show:
- Not enough frames read to judge.

---

## PART 2: The production line the best share

**Evidence base.** This part draws on 1stdecember (the most complete published producer pipeline), Nasravi, Gorochow, Silverside/Comfy, Secret Level, Coca-Cola, Unveil, Trópico, PJ Accetturo, Ouyang, and creators A, C, D, I, J. "Best" here means work shown to clients or awarded; creator tutorials are used for method, not for proof of quality.

| Stage | What the best do that the average do not | Tools named now (dated) | Alternatives and how they choose | Where a human decides | Never skipped | Called a waste |
|---|---|---|---|---|---|---|
| **0. Find the constraint / reason for AI** | Name why AI is needed: athlete unavailable, reactive moment, impossible look, lost CGI files | — | — | Client and CD | xmamedia's five-question test (vendor blog): "Is there a real reason this needs AI?… Do any shots depend on one realistic human face staying consistent?" | AI "because it was new" (mocked cases) |
| **1. Brief and strategy** | One page; a "spine" sentence ("After watching, the viewer should think ___", Nasravi); a written list of what must stay identical in every shot (product, face, logo, colour, costume: 1stdecember); markets, ratios and languages decided now, because "9:16 version… is usually a separate generation rather than a crop" (1stdecember) | Claude / GPT for strategy drafts (socialoperator, n.d.) | Nasravi: three messages negotiated to one ("That half-day saved the entire film") | One decision-maker on the client side (Nasravi: "approval loops are the only bottleneck left") | The single message; the invariants list | "Make it cinematic" briefs (1stdecember: "becomes endless versions of nothing") |
| **2. Concept and script** | The human brings the idea, then develops it with an LLM. Lundström thinks alone for 15–30 min, then 45–60 min of back-and-forth. Jack: "the best ones don't come from ChatGPT or Claude." Accetturo: "Most AI filmmakers… without a film background are struggling because they don't understand storytelling" (podcast, Oct 2025). Comedy, absurdity and stylisation forgive the medium | Claude (Opus 5.5 / Fable 5.2), Gemini | Nasravi: three routes (safe, bold, culturally sharp), one chosen; Silverside: animated prototypes of every liked script "within days" | Director, client | A story that works without the technology (Svedka: "The how wasn't as important as the what") | Outsourcing the idea to the LLM |
| **3. Script breakdown / risk map** | Mark each shot generate / shoot / composite before any prompt. Microsoft shot typing hands live. Gorochow, Nasravi and Jack design around weak points: no on-camera text, no long lip-sync dialogue, products out of focus in the background, door handles removed so a sliding door makes sense | Spreadsheet, Claude scene-splitting agent (Lume) | — | Producer, director | 1stdecember: "No generating yet… The hard shot is discovered in week three" otherwise | — |
| **4. Look development and world build ("asset bible", "Canon")** | Every character, costume state, location area, prop and product as reference stills from several angles, plus written scene rules (light, lens, palette, "what this world never shows"). Grey background for sheets. Face close-up in three-quarter view plus headless full-body front and back. Lived-in details. No sunbeams or dramatic light rays in location plates. Locations at three-quarter angle (two walls). Grade decided here (Ouyang). Avoid the "Pixar mean" drift in stylised work (Gorochow). Big studios train **LoRAs or small models on product, character and brand guidelines** (Silverside: "training LoRA models… on products… brand guideline training… regulatory compliance") | Seedream 5.5 (Kieft, Lundström, Jack, Nov 2026); Higgsfield Soul Cinema (Kieft); Nano Banana / Pro (Gorochow, Lume); Seedream 5 Pro (Preview, about Oct 2026); Midjourney Omnireference (PJ 2025); ImageFX, Flora, Photoshop with NB inside (Gorochow); ComfyUI with trained models (Silverside) | Kieft: generate one batch at a time and re-run for variety; Preview: 20 outfit variations, then "favorites from favorites"; Secret Level: 18,000 images for 34 shots; Lume: more than 100 sheets per film | Director picks every sheet; client signs off (1stdecember, Lundström) | Character sheets ("Never ever skip this step… the AI will give your character a completely different face in every single frame", kaye; Lume's mistake #1) | Generating video before the sheets are right ("you only find out when the shots are already generated and already paid for", Lume) |
| **5. Storyboard / shot list** | Timed, shot-by-shot; each shot with a purpose ("every shot must earn its place in the story before it's allowed to be beautiful", Nasravi: 12–18 shots per 30 s); camera position, move and timing written (Kieft). Ouyang keeps boards rough on purpose to stay open; Unveil makes a 30-shot exact board that the shoot matches | Runway (Unveil), Figma board (PJ), Claude shot-list skills | — | Director, client | Shot list | — |
| **6. Previs / animatic / blockout** | 3D blockout of camera and action. Claude writes Blender Python (Lundström, kaye); Unreal blocking at Promise; iPhone tests at the location (Trópico). Revised by frame numbers; becomes the **reference video** that drives camera and physics in generation | Blender + Claude, Unreal (Promise), iPhone | — | Director; **client approval point** (Lundström) | For complex camera or physics: the reference motion (kaye: "it needs a special reference") | Endless re-rolls for a camera move the model cannot guess |
| **7. Image lock / start frames** | Every shot approved as a still before it moves (1stdecember: "the key sign-off"). Start frames bluescreened to "narrow the impact of hallucinations" and keep backgrounds swappable (Gorochow). Wide shots generated horizontally for more pixels | Same image tools; Photoshop for layer control | Gorochow made a fresh "Canon" board once the exploration got messy | Client signs | 1stdecember: change after lock "resets the scene". Opposing view: Silverside, "Nothing is locked ever", suits big-budget, always-on teams | Redesigning in motion |
| **8. Generation** | Generate as **coverage**: several takes, angles and lengths per shot (Meyer, 1stdecember). Draft at 480p/720p, then re-run the winning prompt at 1080p/4K (Kieft, Preview, Lundström, Jack). Prompts describe the full scene each time (PJ); fixed preamble ("Locked off camera", Gorochow); movement by actor's metaphor (Gorochow: "thrusts the lollipop in the air like the leader of a marching band"); acting with MOTIVE per character (Kieft); different actions per character to avoid synchrony (Kieft); 4K from the start beats upscaling (Pencil playbook, CLAIM ONLY) | Seedance 2.5 (most creators, Nov 2026; up to 30 s, up to 30 references, multi-shot, native voice); Veo 3.1 / Flow (Gorochow, Ouyang; 4/6/8 s, 4K on Vertex); Kling 3.0 / 4.0 (The RealReal, Portugal); Runway Gen-4.5 and Aleph (Unveil, Trópico); Beeble SwitchX (Restonic); ComfyUI component workflows (Silverside) | 3–5 takes per shot with a locked board (Nasravi); 8 per shot (Kieft); 20–27 (Kalshi); thousands (Gorochow, Coca-Cola). Choose by "does this take do its job in the story?" (Nasravi), not "is it stunning?" | Director; **no client sign-off on clips** ("approving clips one by one instead of the film", 1stdecember) | Draft pass before full resolution | Rewriting a prompt when the shot is already right: just re-roll and cut between takes (kaye, Kieft); "prompt-and-pray" (Silverside) |
| **9. Selects and edit** | Edit starts while generation runs; the cut asks for the missing shots (1stdecember, Air India). Re-edit multi-shot generations; trim AI "dead space" (Jack: "cut into the shot a touch later"); continuity fixes by editing a frame and regenerating a 5 s insert (Jack) | Premiere, Resolve, CapCut; Invideo editor | Nasravi rejects 60–70%; Lume 30–40% | Editor and director: "AI films are made in the edit" (Nasravi); Silverside's PJ Pereira: the editor now "shapes what gets made" | A realism gate per shot (1stdecember's 12 checks: one wrong behaviour sends it back) | Approving pretty clips the cut cannot use |
| **10. Composite and fix** | Real product renders or photos composited over generated packs; logos, text and hands fixed (xmamedia); a hallucination-cleanup pass (Svedka); layered AE comps (Gorochow); billboard and brand art composited onto green plates (Coca-Cola 2025) | After Effects, Photoshop, Comfy, Runway Aleph, SwitchX | — | Compositor | Product and label accuracy check against the real pack (Nasravi, Hailuo) | — |
| **11. Sound, voice, music** | Usually human or real: real choir (Coca-Cola 2024), real artists (2025), human VO with ADR (Gorochow: "Audio is still a major giveaway"); stems split from Seedance audio (Lundström); per-clip video-to-audio SFX (Meyer); voice clone with consent (PJ IM8); PJ's VO through ElevenLabs Voice Changer | ElevenLabs, Ultimate Vocal Remover, Artlist, Suno (Popeyes) | — | Sound designer | Sound design pass ("night and day", Lundström) | Leaving the model's default audio (the "super annoying piano track") |
| **12. Grade and finish** | Grade at image stage (Ouyang) plus a final match grade across models (1stdecember); film grain and sharpening adjustment layer (Jack: "sells the idea that this was shot on a real camera"); lens blur and chromatic aberration (Gorochow); upscale to delivery (Topaz Proteus; 2.5× in Restonic; 720p to 4K in Lume) | Topaz Video, Resolve, Red Giant | — | Colourist | Upscale and grade | — |
| **13. Versions and delivery** | Hero plus 15 s, 6 s and 9:16 (Nasravi: "a hero film without its cutdowns is half a delivery in 2026"); languages (Secret Level: 45 versions, 16 markets); a labelled and a clean master plus a generation log; consent paperwork (1stdecember) | — | — | Producer, legal | Disclosure decision per market | — |

**Rules collected, verbatim, where published:**
- **1stdecember (2026-10-13):** "Video generation is production, not the place to redesign a character, a location or a costume. Those decisions belong upstream, at the image lock." · "Budget for choosing, not for prompting." · "Speed in an AI film is clarity, early lock and parallel generation, multiplied together." · "am I changing what the scene is, or how it moves?"
- **Nasravi (Jul 2026):** "every shot must earn its place in the story before it's allowed to be beautiful." · "The most expensive mistake is generating without a locked board." · "AI films are made in the edit, not in the prompt." · "Judgment transfers; tool tips expire."
- **Gorochow (2026-02-03):** the "Canon" of locked targets before Flow · "I started every prompt with 'Locked off camera'" · "For physical action, metaphors worked well."
- **PJ Accetturo:**
  - "Each prompt should fully describe the scene as if Veo 3 has no context of the shot before or after it."
  - "your video lives or dies in the opening shot."
  - Viral formula (newsletter, 2025-08-13, VIA HELPER): "1 - Hook people's attention with something surprising · 2 - Ramp up emotion with reaction shots and quick cuts · 3 - Pose a question · 4 - Answer the question with insane, over-the-top visuals · 5 - Close with a clear call to action."
- **Silverside:** "No prompting and praying here." · "Nothing is locked ever."
- **Kieft:** "Garbage in equals garbage out." · "Specify the camera position, movement and timing for every shot."
- **Lume:** "Every detail that appears in the film needs a sheet."
- **Trópico:** "You still need to get as close as possible to the final result from the camera."
- **Preview:** "doing your VFX as practically as possible on stage."

**One-person creator against a studio** (from the evidence):

| | One-person creator | Studio |
|---|---|---|
| Pipeline | One continuous person-plus-LLM pipeline (Kieft, Lundström, Kalshi: 2–3 days, $32–$2,000) | Stages run **in parallel by separate groups**: Silverside's three groups; Gorochow's parallel Flow generation from one Canon; Secret Level's 17 artists on three continents |
| Control | The LLM skill is their control system | They build their own tooling: Promise "Muse" logs prompts and approvals plus "Copyright Guardian"; R/GA "ShotFlow"; Silverside trained LoRAs, brand-guideline and compliance models, deployed later as SaaS |
| Paperwork | Little or none | Consent, labels, indemnity tier (Google indemnity only on enterprise Veo; ElevenLabs free plan "does not include a commercial license", per 1stdecember), generation log |
| Clients and timing | Spec ads with no legal review | Client sign-off points; 2.5 to 6 weeks (Silverside: "sweet spot is like six weeks") |
| Same in both | Asset sheets first, draft-then-final, and the edit decides | Same |

---

## PART 3: The kinds of work

**How the field itself sorts the work:**
- **By what AI did:** fully AI / hybrid / AI-assisted (1stdecember).
- **By format layer:**
  - socialoperator (n.d.): avatar UGC (HeyGen, Creatify); cinematic or product demo; animated or motion graphics; hybrid.
  - Vendor and course lists: UGC-style, product demo, unboxing, testimonial, comparison, lifestyle, voice-over (ImagineArt); talking-head plus Unboxing POV (Arcads); UGC casual, product showcase, split-screen (Creatify).
  - Ad Creators Lab teaches "Singing Ads · Drama Ads · Claymation ads · Zack D Films · AI podcasts · AI UGC that actually looks real".
  - GenHQ teaches "AI Real Estate: Property Walkthroughs", "Product-in-hand realism", "Draw-to-Video: drop the client's real product in".
  - Award shows now split AI craft into AI in Film Production, AI in Post Production, AI in Animation, AI in Sound & Music (Ciclope 2026).

**Cell marks used below:**
- **[S]** = sourced; the source is named.
- **[I]** = my inference from the pipelines above.
- **"Start mode"** is one of: start-frame-first (image-to-video), reference-to-video (named references, multi-ref), text-to-video, or real footage plus modification (video-to-video, matte and relight).

### 3(A) By type of ad

| Type | Pipeline the best use; stages that matter most | Start mode | Lock before generating | Typical shots | What usually goes wrong | What "premium" means | Evidence |
|---|---|---|---|---|---|---|---|
| **Phone-style UGC / testimonial / unboxing** | Character sheet plus product-in-hand sheet, locked by version before any video [S: vendor guide]; script with hook; one continuous take; phone faults written in (our own local trial, COMMON.md); volume: 10-variant batches per product (GenHQ lesson) | Reference-to-video with product photo; avatar tools (Arcads Unboxing POV from product image; Creatify URL-to-video) [S vendor] | Actor face, product exact look, script | 1–3 takes of 8–30 s; batches of 10+ | Plastic skin, label drift in hand, hand–product interaction (Nasravi: "Fingers opening a wrapper exactly right may take many takes or a compositing solution") | Reads as a real person's phone; product label legible; disclosure handled (madgicx: AI UGC without disclosure is a "huge risk") | GenHQ curriculum; Arcads/Creatify docs (vendor); [I] for "one continuous take" from our local trial |
| **Talking founder or expert / avatar spokesperson** | Real founder records a phone clip; consent; voice element from 4–30 s of audio (Kieft); voice clone (PJ IM8, ElevenLabs) | Reference-to-video with voice element; or avatar tools (HeyGen) | Likeness consent, voice | 1–4 shots | Lip sync on long lines (Nasravi: "weakest link"); moles appearing and disappearing (Vodafone DE) | Consent on file; voice indistinguishable (Ouyang's per-word dub control) | [S] Kieft 05:30; PJ IM8; Vodafone backlash; 1stdecember consent step |
| **Product hero / tabletop / macro / liquid / food** | Neutral master product photo (diffuse light, mid-grey, high res); keep label text out of the prompt; match the lens; 3-pass check (shape, legibility, motion) [S Hailuo, 2026-07-27]; "Scene first, product last" [S Pencil, 2026-04-14, summary only]; composite the real pack in finish when it drifts (xmamedia, Nasravi); 3D plus AI for cut-aways (Restonic mattress layers) | Start-frame-first from a real photo; or a 3D render as reference video | Pack geometry, label, true colours ("product reference pipeline", Nasravi Day 3) | 12–18 shots per 30 s (Nasravi) | Label morph, physics of pours | The pack is pixel-true; light behaves physically | [S] Nasravi; Hailuo; Restonic; Secret Level hand-and-bottle takes (01:20–01:24) |
| **Fashion and apparel on a model / try-on** | Flat lay or mannequin garment photos to an AI model; garment-preserving tool then video model (Seedream 4 + Kling 2.5 case) [S vendor/freelance]. Luxury fully-AI was mocked (Valentino, Gucci); praised route is real models on set with AI worlds (Salomon, Diesel SS26) | Hybrid: real models shot, AI environments; or reference-to-video for e-com | Garment texture, fit | — | Fabric and fit untrue; luxury backlash | Real model plus real garment, AI world | [S] Unveil/Salomon; helper (Diesel, Valentino, Gucci); xmamedia on Motorola ("Fashion moodfilms are fine; product-detail ads need real product") |
| **Beauty and skincare** | [I] Real skin is the product promise, so plastic skin is fatal. Use a real face (consent) or a sheet from a model shown to keep pores (Kieft's comparison: Seedream 5.5 over Nano Banana 2, "you want to see the pores"). Claims go through legal (Nasravi). | [I] Hybrid or reference-to-video | Face, product, claims | — | Waxy skin, beauty-filter look | Pores, real texture | Partly [S] Kieft 04:20–05:20; otherwise [I]. No beauty-specific breakdown found |
| **Lifestyle scene with people and product** | Full asset bible; lived-in locations ("specify… lived in", Lundström); light sources concrete; imperfections kept (Meyer's cables) | Reference-to-video multi-shot (Seedance 2.5, up to 30 refs) | Characters, location areas, product | 3–31 shots; 15–30 s generations split into sections | Sterile rooms; duplicate objects (two mice) | Feels observed, not designed (1stdecember's six words) | [S] Lundström, Meyer, Kieft |
| **Conversation / sketch / mini-drama with 2–3 people** | Dialogue written exactly, "one speaker at a time"; ACTING TASK and per-character MOTIVE; shared unspoken scene direction; fixed camera to keep a reaction pause; different actions per person (Kieft). Alternatives: no on-camera lines (PJ IM8); human VO plus ADR and time-remap (Gorochow); native Seedance voice and lip sync with regeneration when the voice goes "underwater" (Lume) | Reference-to-video with voice elements | Each face, each voice | Multi-shot 8–30 s generations | Synchronised gestures; voice artefacts; dead air before reactions (Jack trims) | Timing and performance; the pause lands | [S] Kieft 13:20–23:00; Lume; Gorochow; Jack. The dialogue researcher has more |
| **Cinematic brand film** | Research for authenticity (Ouyang); rough or precise boards; image lock; thousands of takes; heavy edit; real music. Award winners anchor one real thing (the bag) and a strong idea | Text-to-video with JSON fields (Ouyang) or start-frame-first | Look, grade, hero | 30–100 shots (Air India about 100 in 102 s) | Face drift over long runtimes; artefacts in wides | Idea plus craft; one protagonist held across 40 shots | [S] RealReal, Portugal, Ouyang, Coca-Cola |
| **Automotive** | Car on grey at three-quarter view as object asset; Blender blockout for speed and trajectory, used as the reference video ("the camera and physics movement should identically match the blender input reference", kaye); video-to-video morph for match cuts (kaye used Higgsfield Genjutsu, method only). Jeep tire spot "largely avoided humans" with Veo and Luma (single fan-blog source, UNVERIFIED) | Reference video from 3D | Car geometry, livery | — | Sliding wheels (Coca-Cola 2024 trucks), trajectory glitches | Physics of weight and speed | [S] kaye transcript; Coca-Cola BTS; helper (Jeep, UNVERIFIED) |
| **Real estate / hospitality / travel** | Real plates first, then AI extends them so "the AI inherits real light instead of inventing it" (1stdecember on Malaysia Airlines); interiors at three-quarter view (Kieft); property walkthroughs taught as their own module (GenHQ) | Real footage plus modification; or start-frame-first from listing photos | True rooms (no invented features) | — | Invented rooms or features: a truth problem | Real place, better light | [S] 1stdecember; GenHQ module title; [I] on the truth risk |
| **App, SaaS, screen products** | Plate with empty screen space (Kieft: "wide shot… space for the app… on the right"); UI animated separately (Seedance from plate plus logo, or AE / HyperFrames motion graphics added after picture lock, Lundström); Arcads actors "gesture toward an app interface overlaid" [S vendor] | Generated plate plus composited UI | Real UI screens | — | Model-drawn UI text garbled | Pixel-true UI | [S] Kieft 21:00–22:20; Lundström 15:00 |
| **Surreal / VFX / impossible** | AI's strongest ground: FPV through a crevasse, meteor to Antarctica (Ouyang); fire on a pitch over real plates (Trópico); AI chaos as punchline (The RealReal). Practical element references on set (Preview); split complex actions into two generations | Video-to-video (Aleph, SwitchX) over real plates, or text-to-video | — | — | Effect changes the whole performance (Preview) | Impossible but physically lit | [S] Ouyang, Trópico, Preview, RealReal |
| **Animation and stylised (2D, 3D, stop-motion look)** | Control style drift toward the "Pixar mean"; toy or doll proportions; word choice ("doll" vs "puppet" vs "figurines") changes motion (Gorochow); Coca-Cola 2025 animals; Ciclope 2026 AI in Animation winners (PepsiCo "Simply NKD") | Start-frame-first from locked stylised sheets | Style bible | — | Drift back to generic cute | A distinct style held | [S] Gorochow; helper (Ciclope) |
| **Motion graphics / kinetic type** | Not generated by video models: made in code or AE after picture lock (Lundström via HyperFrames). The holding already has a motion-graphics skill | Code (HyperFrames, Remotion) / AE | Brand fonts and colours | — | Model-drawn text is garbled (Portugal "CUKL8"; Jack: "Seedance 2.5 really struggles with text") | Crisp real type | [S] Lundström, Jack, Portugal frames |
| **Music-driven** | Song first (Suno for Popeyes "Wrap Battle", 3 days); real choir or artists for brand warmth (Coca-Cola); a dance performance as the motion source (Svedka: real dance "formed the foundation"); cut to music hits (Jack) | Reference video (dance) or text-to-video | The track | — | Lip sync to song | Real performance | [S] helper (Popeyes); Comfy/Silverside; Coca-Cola |
| **Documentary / historical re-creation** | Archive as reference (Santa from Sundblom paintings); place re-creation (Ugaoo's old Bandra, ">113 versions" for some shots); research of period detail (Ouyang). Under Armour 2024's reuse of uncredited footage drew backlash | Reference-to-video from archive | Period accuracy | — | Anachronism; uncredited source use | Credited sources; truthful re-creation | [S] Coca-Cola BTS 01:26; 1stdecember (afaqs); helper (UA) |
| **Localised versions** | Plan ratios and languages at brief (1stdecember); 45 versions for 16 markets (Secret Level); trivago with Klopp filmed once, AI-translated for "nearly 20 markets" (1stdecember citing Skift, Feb 2025); "a series in one white world" for 32 Razorpay films in five weeks | AI-assisted lip-sync dubbing on a real shoot; or re-generation per market | Master film | — | Lip-sync errors; cultural misreads (1stdecember: "Representation and cultural review") | Native lip sync; culturally right casting | [S] 1stdecember, Secret Level |
| **Out-of-home and static-plus-motion sets** | Same world extended to print (Salomon prints in stores); billboard content composited as brand art (Coca-Cola 2025 01:32); course modules on static ads (Curious Refuge Week 1–2; GenHQ "Static Ad Workflow") | Stills from the locked asset bible | Brand art | — | — | Print-resolution stills from the same world | [S] Runway/Unveil; Coca-Cola BTS; course pages |
| **Added by the field: reactive / newsjacking** | Speed over polish (Popeyes in days; Artlist Super Bowl parodies, 3 spots in 3–5 days); needs a pre-agreed sign-off path (xmamedia) | Text-to-video | — | — | Legal too slow | Same news cycle | [S] helper; xmamedia |
| **Added by the field: hybrid with real hero / AI world** | Shoot the human or product live, generate the environment (Salomon, Restonic, Preview); or the inverse, AI actor in a real location (Meyer) | Real footage plus modification | Real plates | — | Depth cues missing on bare stage (Preview) | Real performance and light | [S] Unveil, Restonic, Preview, Meyer |
| **Added by the field: anti-AI / AI-as-the-idea** | Use AI's tells on purpose (BodyArmor, Zevia), or make the medium the message (The RealReal) | — | — | — | — | The idea | [S] xmamedia; helper |

**Where the kinds truly need different pipelines** [I, built on the evidence above]:
1. **Real footage plus modification** (hybrid, real estate, real hero). It needs a shoot, plates, matte, relight and video-to-video (SwitchX, Aleph, Seedance reference video), and none of the character-sheet machinery for the hero.
2. **Sheet-first reference-to-video** (lifestyle, dialogue, cinematic, UGC). It needs the full asset bible, multi-reference generation and an acting or motive script.
3. **Product-fidelity track** (product hero, beauty, any visible pack). It needs a neutral master photo or a product LoRA, a label-out-of-prompt rule, and compositing of the real pack in finish.
4. **3D-driven motion** (automotive, impossible camera paths, product exploded views). It needs a Blender or Unreal blockout as the motion reference.
5. **Non-generative layers** (motion graphics, type, UI). Code or AE after picture lock.
6. **Volume-and-variant track** (UGC, localisation, performance social). Batching, versioning and per-market labels.

**Where one pipeline serves several:** the same core runs under most kinds: brief, invariants list, asset sheets, image lock, draft-then-final generation as coverage, then edit, composite, sound, grade, versions. The kinds above differ in which branch carries the hero and in what is locked.

### 3(B) By what the client hands over

| What the client gives | What it changes in the pipeline | Evidence |
|---|---|---|
| **A script or only a wish** | Concept stage grows: three routes, one chosen (Nasravi); brainstorm then LLM development (Lundström); story research (Lume). Risk: the one-message negotiation | [S] Nasravi, Lundström, Lume |
| **Product photos** | Build a neutral master reference; if the client's photos have baked-in light or glare, request or create a diffuse mid-grey master (Hailuo, Pencil); keep the label out of the prompt; plan compositing of the real pack shot for label-critical shots; studios train a product LoRA (Silverside) | [S] Hailuo, Pencil (summary only), Silverside interview |
| **Pictures and text from their website** | Same as product photos but usually e-com shots on white with flat light, fine as a master [I]. Website copy feeds the script; URL-to-video tools exist (Creatify, Higgsfield, Fastlane: vendor). Text rendered by the model is unreliable, so overlay real type in finish | [S] vendor pages; Jack and Portugal on text; [I] for the rest |
| **A physical product to film or photograph on request** | Best case for fidelity. Shoot a diffuse turntable master set at several angles and focal lengths matching later shots (Hailuo); film the real product in a hybrid plate (The RealReal: every scene came from photographs of the physical bag; Trópico: "close to the final result from the camera… with product shoots") | [S] Muse by Clio via helper; Runway/Trópico; Hailuo |
| **Existing brand films or raw footage to extend, restyle, re-version** | Video-to-video: background, light or art swap with matte (SwitchX in Restonic); environment or object swap (Aleph: Unveil, Trópico); restyle (vendor claims); localisation dubbing (trivago). Svedka shows the reverse: lost CGI files rebuilt from scratch | [S] Restonic frames; Runway stories; 1stdecember; Comfy |
| **A real spokesperson or founder (phone clip or likeness consent)** | Consent and paperwork before any likeness is generated (1stdecember); voice element from a 4–30 s phone line (Kieft); a digital twin from one photo (PJ IM8, Ideogram); a real person as likeness for a character (Secret Level); New York synthetic-performer disclosure since 2026-06-09 | [S] 1stdecember, Kieft, PJ, Secret Level; NY law from search summary only |
| **Brand guidelines, logo, fonts, music** | Logo as its own asset, edited into stills and reused in the pack shot (Kieft); fonts and motion graphics in code after lock (Lundström); brand-guideline-trained models (Silverside); brand music replaces model audio (Lundström: stems) | [S] Kieft, Lundström, Silverside |
| **Nothing but a URL** | [I] Scrape product images and copy; build the master reference from the best photo; the risk is low-resolution or styled images. Vendors sell exactly this (URL-to-ad: Creatify, Higgsfield, Fastlane), but no first-class breakdown of a premium spot from only a URL was found | Vendor only; [I] |

---

## PART 4: The courses (helper-researched, VIA HELPER; prices seen 2026-12-03; nothing bought, no account made)

**1. Curious Refuge, "AI Advertising"** (curiousrefuge.com/ai-advertising)
- Taught by Dave Clark, co-founder and CCO of Promise (Coca-Cola, Snapchat, HP, Intel spots), plus bonus lessons from Caleb Ward.
- $749 per artist, or $149/mo All Access. Four weeks of weekly-released video modules, 12-month access, homework feedback.
- Lesson titles (verbatim, from the public sidebar; content locked):

| Week | Lessons |
|---|---|
| **Week 1** | How AI is Changing Advertising · The Power of Storytelling · A Brief Overview of AI Tools for Advertising · A Quick AI Workflow · Estimating Your Project Costs · The Beauty of Spec Projects: Adidas Ad Demo · Marketing Strategy 101 · Building an AI Marketing Funnel · Legal Considerations · Creating Custom GPTs · Consistent Product Workflow Timeline · Image Generation 101 (Midjourney & Aggregators) · Brand-Ready AI: Tools for Visual Consistency (Freepik & Nano Banana) · Upscaling Tools · Copywriting for Advertising · Designing a Logo with AI · Graphic Design… + Typography |
| **Week 2** | Real Image or Fake Image · Branding 101 · AI for Branding · Creating Mockups Using AI · Using AI for Illustration (Vectors) · Changing Type with AI · How to Think About Color · Creating Pitch Decks · Simple Video Creation Using AI · Social Content: Ideas & Research / Images · How to Go Viral Without the AI Cringe (with Sora 2) · Social Content: Description & Distribution |
| **Week 3** | How AI Video Projects are Different from Traditional Video Projects · Image to Video Workflows · Directing AI Advertising Characters & Products · Lip Syncing Audio & Driving Performance · Using Google Flow for Ads · Character Consistency Workflow · Tips for Getting Maximum Quality from AI Videos · Relight with Magnific · Simple VFX for Advertising (Rotoscoping) · Sound Effects & Music for Ads |
| **Week 4** | Creating A Commercial · The Anatomy of Great Campaigns · Setting Goals for Campaigns · A/B Testing with AI · How to Create a Killer Portfolio · How to Land More Clients with AI · How to Negotiate Your Rates with AI |

**2. GenHQ (Rourke Sefton-Minns, Skool)**
- $97/mo, $240 per quarter, or $804/yr; no refunds. 1.6k members; 4.9 from 70 reviews.
- 150+ modules plus 4–5 live calls a week. Guest teachers said to be paid "$1,000 an hour", people "charging $100,000 for an AI advert" (NetInfluencer, 2025-12-04).
- AI Advertising track (verbatim): Ad Copy & Hook Writing · Complete Guide: AI Storyboarding · Make: a brand or product image · Make: a 3-shot story clip · Draw-to-Video: drop the client's real product in · Make: a 30-second cinematic trailer · AI Advert: Start To Finish · AI Meta Advert: Start To Finish · Live AI Ad Build (Parts 1–4) · Complete Ad Breakdown, Step By Step · AI Advert Sound Design: Start to Finish · Ad Variations at Scale: Testing Hooks · Make: a 10-variant UGC ad batch for one real product · Automated Ads · AI Real Estate: Property Walkthroughs · 20 Native Meta/TikTok AI Ads.
- Other tracks: "Product-in-hand realism: hands, labels, no morph"; "Commercial product-shot craft + 10-point QC"; Sound, Voice & Music (Audio To Video: the lip-sync method); Claude, Motion & 3D (Blender, agents); skills including "The Storyboard Method", "Visual DNA Extractor", "UGC Style Product Workflow"; Getting Paid (pricing, SOW, retainers).

**3. AI Video Bootcamp (Daniel Riley, Mateo Starcevic Filipovic)**
- $9/mo or $55/yr; "25,000+ members".
- Phases (verbatim): 01 Initiate · 02 AI Images · 03 AI Videos · 04 Sound Effects & Editing · 05 Character Consistency · 06 AI Video Ads · 07 Social Media AI Content · 08 AI Filmmaking · 09 Cloning & Automation.
- Seen: the largest membership; the phase list shows breadth rather than ad-craft depth.

**4. Ad Creators Lab (Camilo Castañeda)**
- $99/mo; 1.2k members. The agency claims "1,000+ ads/month" and "$150M+" ad spend (vendor claims).
- Formats taught: Singing Ads · Drama Ads · Claymation ads · Zack D Films · AI podcasts · AI UGC that actually looks real.
- Plus creative strategy, static templates, media buying, weekly live ad roasts. Performance (Meta DTC) focus.

**5. Thomas Skool Community (Thomas Lundström)**
- Free, or $15/mo paid tier; 4.3k members.
- Curriculum not public. His free workflow:
  1. Assets: product sheet as an "element", headless full-body character sheets, one sheet per outfit, locations.
  2. Claude "shotlist director" skill, at most 3–4 cuts per 15 s generation.
  3. Seedance at 1080p, scene by scene.

**Other courses found (not written up in depth here; each with what was seen). Kept as sources; whether one is used is decided per job by the holding (CEO, 2026-12-03):**
- Runway Academy "AI for Advertising" is free, 10 modules: Build a Campaign Moodboard · Explore a Creative Concept · Creating a Brand Manifesto · Build a Storyboard · Previs Your Spot · Generate Endless Product Shots · Plan a Content Calendar · Cast and Edit Talent · Generating B-Roll and Special Effects · Placing Talent and Product into Scenes.
- Higgsfield Academy is free.
- PJ Accetturo has no paid course (UNVERIFIED that none exists).
- AI Filmmaker Academy covers film, not ads.
- Dan Kieft's community is free; his paid course is unconfirmed.
- Domestika: €25.99, a short course.
- Others are listed in the helper's notes (`pages/courses/`).

**What the syllabi agree are the necessary skills:**
1. Strategy, hook and copy before generation.
2. Storyboard or previs and a shot list, increasingly written by an LLM skill.
3. Consistency locked before video: product sheet, character sheets, locations, props.
4. Directing characters and products image-to-video with camera language.
5. Sound: voice, lip sync, music, SFX.
6. Edit and finish: Premiere or AE, upscaling, relighting, simple VFX.
7. Variations and A/B testing.
8. Business: spec ads, portfolio, pricing, contracts, usage rights.

The tool names that recur: Nano Banana, Midjourney, Seedance 2.x, Kling, Veo 3.1/Flow, Runway, Magnific, Topaz, ElevenLabs, Suno.

---

## Gaps and what could not be confirmed

- **The One Show 2026 AI-film winners:** oneclub.org failed to fetch for the helper. The Cannes AI Craft Gold and Silver list is incomplete.
- **Svedka:** the spot and its BTS film were not watched; the BTS URL was not found.
- **Coca-Cola 2024 and 2025 spots:** not watched in full, only through their BTS films.
- **Team size, days and generation count for The RealReal:** not published. The Kling vendor claims are CLAIM ONLY.
- **Portugal FPF "80% AI / 80% Kling":** vendor interview, CLAIM ONLY. The YouTube video I watched matches the campaign title and channel.
- **Conflicting figures, left as published:**
  - Coca-Cola 2025 team: "five specialists" against "~100 people" (WSJ via Sprites).
  - McDonald's NL: five weeks against seven.
  - Svedka: under one month against about four months.
- **Beauty, fashion try-on and URL-only rows** rest on vendor pages and inference; no premium first-hand breakdown was found.
- **Product LoRA:** Silverside says it trains LoRA and small models on products, but no recipe was published.
- **Watched against read:** Lundström, kaye, Jack and Lume were transcript read only. Their on-screen settings were not seen.
- **Restonic's node UI** is attributed to Beeble Canvas by inference: the SwitchX node is Beeble's model, and Canvas launched in May 2026.
- **"Gen-2 2.5"** for SFX in Simon Meyer's video is as transcribed. Which Runway model this is remains UNVERIFIED.
- **TapNow's Antarctic film:** the client is not named; ">1 million" is the platform's claim.

**Used · failed (why) · not tried**
- **Used:** WebSearch; WebFetch; fetch.py (14-door chain, batches b1 and b2); curl (Comfy .md); opencli YouTube and X search; mcpx Parallel and Tavily; hidden.py Google (fell back to Startpage); yt-dlp subtitles and 720p video for 16 videos; frames.sh and watchall.sh; ffmpeg crops; two helper agents (courses; awards and campaigns).
- **Failed:**
  - watch.sh: its four runs got stuck queued on the shared local transcription service. I did not kill them. I fetched YouTube's own subtitles and video directly with yt-dlp instead.
  - yt-dlp HTTP 429 on three subtitle requests: worked on retry with the en-orig track.
  - The `--print` call showed n-challenge errors but still returned titles; downloads were unaffected.
  - PJ's beehiiv page through fetch.py returned only the header; WebFetch read it.
  - MediaPost (Microsoft) paywalled.
  - Helper side: Parallel rate-limited; oneclub.org not fetchable; WSJ and Adweek paywalled.
- **Not tried:**
  - Gemini video description, which is lead-only.
  - ChatGPT and the full sweep, which are lead-only.
  - Exa, which is off.
  - LinkedIn posts of makers, to save the monthly limit.
  - Reddit for maker threads.
  - The Higgsfield Academy course pages beyond lesson titles.
