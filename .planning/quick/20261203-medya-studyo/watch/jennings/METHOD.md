# Kristian Jennings: his AI UGC method, from the three videos not yet studied plus T10

**Written by** a hand of the Media Studio lead on 2026-12-03, for the lead who writes the studio design.

**Channel:** Kristian Jennings, https://www.youtube.com/channel/UC8VRgXieJluA-EENLZoKPvA (@Kristian_Jennings). The CEO's screenshot showed it as "ECom Talent". Ecom Talent is a Whop community that Jennings links to with an affiliate code (§6), not the channel's name.

**Scope**
- **Studied here** (in upload order):
  1. "How I make winnings ads with my 100% real AI UGC workflow (copy me)", 6rW-sH74A64, 2026-09-27, called **Part 2**.
  2. "My AI UGC looks 100% real because I don't use Seedance (copy me)", TeZ6m024RTE, 2026-10-05, called **Part 3**.
  3. "How to storyboard Winning Ads (copy me)", LWlW_Nap1s0, 2026-10-12, called **Storyboard**.
- **Part 1** is kvf2lRSGixg (2026-09-17). It was already studied as test T10 in `research/R1-MODELS.md` and `research/r1/NOTES.md`, and was not re-watched. Its written version, the creator's own free `ai-ugc-workflow-guide.md`, was read here in full, so the closing section can quote Part 1 from his own text.
- **Left out on the CEO's word:** "Use these 5 music techniques in your ads to increase your ROAS" (ibr_NYgUKVY). It was not watched and is not written up. Only its subtitle file and description were fetched, by the first batch command, before the order arrived. Nothing was deleted.

**How to read this file**
- **SEEN** means read from the picture or a downloaded document.
- **SAID** means taken from his own words in YouTube's en-orig subtitles, with the timestamp.
- **INFERRED** means my reading, with the reason given.
- Timestamps are mm:ss into the video named in the section heading.
- **Sound and lip-sync cannot be judged from frames.** No audio was transcribed locally. Where sound matters, his words are reported and the point is marked UNVERIFIED.

**Free resources** (one page, all downloaded and read): https://kristianjennings.com/resources/ai-ugc/
- The downloads need no form. The page's two forms are a newsletter pop-up (name and email), which I did not fill.
- Files: `/assets/downloads/ai-ugc-workflow-guide.md` (16.5 KB, Part 1 written out for an AI assistant), `ai-ugc-cheat-sheet.pdf` (Part 1), `ai-ugc-part-2-cheat-sheet.pdf`, `ai-ugc-part-3-cheat-sheet.pdf`, `ai-ugc-part-3-reference-image-examples.pdf`, `ai-ugc-part-3-reference-image-to-avatar.pdf`, `ai-ugc-before-after.pdf`.
- The PDFs are one-page images with no text layer. They were rendered at 120 dpi and read by eye.
- Local copies are in the scratchpad: `/tmp/claude-1000/s/445568313710/scratchpad/jn/res/`.

---

## 1. Part 2: "How I make winnings ads with my 100% real AI UGC workflow (copy me)" (6rW-sH74A64, 9:18, uploaded 2026-09-27)

### 1.1 Evidence and topic map

| What | How | How densely |
|---|---|---|
| Video | yt-dlp, 1920×1080 h264, 557.8 s, `~/.cache/link-watch/jennings/JN-6rW-sH74A64.mp4` | — |
| Words | YouTube en-orig subtitles (`.en-orig.vtt`), 2,321 words | all read |
| Scene cuts | ffmpeg scene > 0.25 over the whole video | 29 cuts, 2 sheets |
| Frames | one per second at 0:06–0:14, 1:45–3:32, 3:38–4:28, 5:50–7:05 and 7:28–8:35 | 1 fps |
| Full-size crops | B-roll previews (1:47 / 1:58 / 2:05 / 2:20); Premiere sequence panel (1:47, 3:40); hair-loss ad frames (2:45–3:30); his Part 1 storyboard document (4:27); kie.ai Nano Banana Pro panel (6:14, 8:29); kie.ai Gemini Omni video panel (5:57, 7:01); coffee B-roll result (6:52) | read |
| Description | read; one link, the free cheat sheet `#part-2` | downloaded and read |

| Time | Topic | On screen |
|---|---|---|
| 0:00–0:14 | Viewers' AI UGC made with his Part 1 workflow | Three viewer clips (0:07 blonde woman, 0:08 man in a kitchen, 0:09–0:11 woman "feel like me / after I moved / all my stuff in") |
| 0:15–0:37 | Contents | Talking head, "PART 1 / AI UGC Creation" cards |
| 0:37–1:13 | Mistake 1: shipping the A-roll alone | "MISTAKE 1 Don't" card |
| 1:13–2:30 | B-roll style follows who the avatar is | Premiere Pro with the fitness/sleep ad: A-roll avatar (navy tee, notebook, AirPod) and B-roll (laptop on sofa, protein shake, gym curls, yawn) |
| 2:30–3:33 | Retention hack: a scene change partway through | Premiere with the 2-minute hair-loss ad: bedroom, then biomedical animation, then walking on the street, then a park bench |
| 3:43–4:28 | Structure: full A-roll underneath, B-roll stacked on top; the cheaper ElevenLabs path | A-ROLL / B-ROLL block animation (4:04–4:17); YouTube page of Part 1 showing his storyboard document (4:26) |
| 4:45–5:30 | "Stare long enough and it looks weird": come back to the A-roll often, never for long | Talking head |
| 5:30–7:00 | Creating the B-roll: same base reference, new scene, change the clothes | kie.ai Gemini Omni page with a file picker (5:57); kie.ai Nano Banana Pro with the result (6:14–6:42); full-screen result clip (6:43–7:00); Omni video page with the still loaded (7:01) |
| 7:00–8:30 | "Prompts are not that important"; the prompt shown | Minecraft and cartoon cutaways; kie.ai prompt field (8:29) |
| 8:30–9:18 | Cheat sheet, Discord, outro | — |

### 1.2 The method, step by step

1. **The A-roll is made first, for every line of the script** (SAID 3:58–4:15): "I create every single line of dialogue with the A-roll underneath and then I stack my B-roll on top… if you were to remove the B-roll track, you could have AI UGC from the first frame to the last frame."
   - Why: "best way to do it for quality and… the fastest way."
   - How each A-roll line is made is Part 1 / T10: a real reference still, the avatar made with Nano Banana Pro, and Gemini Omni with a locked prompt (§2 and §5).
2. **The cheaper road** (SAID 4:15–4:45): plan A-roll and B-roll carefully. For the lines covered by B-roll, "go to Eleven Labs, clone the voice of your A-roll and have them speak the dialogue."
   - He says it "will take longer and the quality won't be quite as good".
   - The Part 2 cheat sheet shows both timelines (SEEN): "Generating the full A-roll as AI UGC then putting B-roll over the top is faster and better quality" versus "Only generating necessary A-roll then cloning the voice in Eleven Labs for the B-roll is cheaper but takes longer".
3. **Decide the B-roll style from who the avatar is** (SAID 1:13–1:45). A young creator shoots aesthetic, staged clips; a 60-plus creator's B-roll is "just not going to be as aesthetic".
   - Cheat-sheet questions (SEEN): "How asthetic/professional is the content? Where are they filming? Where is the phone (handheld, tripod…)? Think about the reality of them filming that content."
   - His example (SAID 2:00–2:30, SEEN 1:47–2:28): the young fitness avatar "has taken the time to position his phone". There is a phone-eye shot through dumbbells at the gym, and a protein-shake shot that is "a little bit awkward, but it's awkward on purpose because he is a content creator".
4. **A scene change partway through** (SAID 2:30–3:30). In the 2-minute hair-loss ad the avatar "sits in his bedroom for like first 60% of the video", then walks outside on the street, then sits in a park, which is where the product is introduced.
   - In his words, it "open[s] a curiosity loop by changing the scene".
   - SEEN: bedroom at 2:31–3:04, biomedical follicle animation at 3:05–3:07, suburban sidewalk walk-and-talk selfie at 3:08–3:09, park bench at 3:24–3:40.
5. **Come back to the A-roll often, never for long** (SAID 4:45–5:30): "if you stare at your AI UGC for long enough, you will start to see the imperfections… we lay out our B-roll in a way that we constantly come back to the A-roll… but never for long periods of time."
   - Cheat sheet (SEEN): "Cut often to engaging B-roll, only show the UGC talking head for short bursts" and "Staring at anything (AI or real) too long starts to look 'off'".
6. **Each B-roll shot is made from the same base avatar still** (SAID 5:55–6:45). The cheat sheet's four steps (SEEN):
   1. "Start from base: Base every B-roll shot off the same reference image/avatar from Part 1"
   2. "Set the scene: Place avatar into new scenes based on storyboard and logic"
   3. "Create the still: Add activity of avatar and outfit (you should change the clothes in every shot)"
   4. "Generate clip: Animate the final image with a simple prompt in Omni (same process as Part 1)"
7. **Change the clothes, keep the small fixed details** (SAID 6:18–6:42): "One huge tell of AI UGC is that even when you add B-roll, if they're always just in the same outfit… it just looks fake… keeping the details that do match like he's got a ring on his finger and he's still wearing the same watch."
   - SEEN, full-size crops at 1:47–2:20: across the A-roll (navy tee), the kitchen (grey tee), the gym (teal tee) and the yawn (grey tee), the gold watch, the ring, the gold pendant necklace and the arm tattoos hold.
   - The face is the same person in every shot at the preview size.
8. **The B-roll still is made in Nano Banana Pro on kie.ai** (SEEN 6:14 and 8:29, URL `kie.ai/nano-banana-pro`).
   - **image_input:** one file, the A-roll avatar still (navy tee, at a desk with a notebook).
   - **Settings:** aspect_ratio **9:16**, resolution **1K** (2K and 4K offered), output_format **PNG**.
   - **Prompt, verbatim** (SEEN 8:29; 145/20000 characters): "The guy sits outside at a cafe drinking a cup of coffee wearing a turtleneck. looking off into the distance, happy, without a care in the world"
   - **Page price** (SEEN 8:29): "Pricing: 18 credits (~$0.09) for 1K/2K and 24 credits (~$0.12) for 4K—flat rate up to 50 % below official pricing." The status monitor is dated 2026-09-27.
   - His words (SAID 7:31–7:50): "It's two sentences, it's simple, and I just trusted the AI to go and cook. I didn't try and micromanage anything. I didn't say sat in Europe and there's two people behind him on the left, there's a bike coming behind him."
9. **The B-roll clip is animated in Gemini Omni on kie.ai** (SEEN 7:01, URL `kie.ai/gemini-omni?model=gemini-omni-video`).
   - **image_urls:** File 1 is the café still. The panel reads "Reference images. Available image slots: 7/7. Video uses 2 slots and each character_id uses 1 slot."
   - **audio_ids:** 0/3, "Audio ID list. Up to 1 ID is allowed."
   - **video_list:** an upload box.
   - **The video prompt itself was not shown.** The box is scrolled out of view; its counter reads 100/20000 characters (SEEN 7:01), so the prompt was 100 characters long. He only says: "all I do is the same as in part one. I take that image and then I animate it" (SAID 6:42).
   - The text visible in the Omni prompt box at 5:57 ("Add harp sounds synchronized to when I… structure to all resemble semi translucen[t]… bioluminescent fireflies flying around it…") is left over from another job, not this B-roll (INFERRED: it does not match the scene).
10. **Prompting rule** (SAID 7:00–8:30). "AI UGC and AI animation all comes down to the reference images. The prompts themselves are really not that important. There's no magic word."
    - He warns against "mega prompts" written by Claude that say "Make sure you can see the pores in the skin… it's the human equivalent of basically saying like, 'Act natural'".
    - Cheat sheet (SEEN): "Don't over-direct, keep the prompts simple and trust the AI to cook. Don't use Claude or other AI models to write prompts, they are too specific."
11. **Edit** (SEEN 1:47 and 3:40). Adobe Premiere Pro, with panels "Impact Dashboard" and "Film Impact Dashboard" (Film Impact transitions plug-in, INFERRED from the panel name).
    - Sequence: **1080 × 1920, 24.00p, 44100 Hz stereo**; the hair-loss ad sequence "V2" runs 00:02:00:17.
    - Tracks: subtitle track C1, video tracks V1–V6 (A-roll on V1, B-roll and animations above), audio tracks A1–A4.
    - Captions: white upper-case words, one to three at a time, centred low (SEEN: "TRAINING HARDER", "MIGHT BE DISRUPTED", "GENETICS").
    - **Music:** the subtitles mark "[music]" under the hair-loss A-roll (2:45, 3:00, SAID as a subtitle tag). He does not say what the music is or where it comes from.

### 1.3 The results he shows

All of these clips are Premiere program-monitor previews about 470 × 830 px inside the 1080p recording, so **full-screen quality cannot be judged**. The verdicts are at phone size only.

| Clip (time) | Length seen | People · speaking | My eye | Passes as filmed? |
|---|---|---|---|---|
| Fitness/sleep ad A-roll, 1:46–1:52 | ~6 s | 1 man, speaking (subtitle "HAVE YOUR MONEY") | Real desk light, notebook and marker in hand, AirPod, ring and gold watch; skin has texture | Phone: yes |
| B-roll laptop on sofa, 1:53–1:57 | ~4 s | same man, silent | Grey hoodie, laptop; natural living-room light | Phone: yes |
| B-roll protein shake, 1:58–2:01 | ~4 s | same man, silent | Scoop, tub, shaker and granite counter coherent; the tub label is blurred, so no readable text | Phone: yes |
| B-roll gym curls, 2:02–2:19 | ~17 s on screen | same man, silent; gym-goers behind | Phone-eye view through dumbbells; weights and machines coherent; teal tee | Phone: yes |
| B-roll yawn at the kitchen counter, 2:20–2:28 | ~8 s | same man | Hand over mouth, eyes closed; tattoo, watch and ring hold | Phone: yes |
| Hair-loss ad A-roll, bedroom, 2:29–3:04 | ~35 s on screen | second avatar (glasses, AirPod, navy tee, gold pendant), speaking | Bedroom wall panelling, soft window light; a big smile at 2:29 with very even white teeth | Phone: yes |
| Walk on a suburban sidewalk, 3:08–3:09 | ~2 s | same avatar, selfie walk-and-talk | Houses, lawn and sky are right; handheld framing | Phone: yes |
| Scalp close-up "CAUCASIAN GENES", 3:10–3:18 | ~8 s | a different man, hand on scalp | Real-looking skin and hairline. He does not say whether this is AI or stock (UNVERIFIED) | — |
| Long-haired Asian man "THEY DID", 3:19–3:23 | ~4 s | a different man, pencil in mouth | Real-looking; source not stated (UNVERIFIED) | — |
| Products on a sink "FOR A FAIR PRICE", 3:26 | ~1 s | none | Biotin, Minoxidil and Zinc bottles, Vitamin C and a blister pack. The labels are readable and correct-looking, which is more likely a real photo or stock (INFERRED) | — |
| Park bench, 3:24–3:40 | ~16 s | the glasses avatar, speaking, hands moving | Dappled sun, wooden table, trees | Phone: yes |
| Café B-roll (Omni), 6:43–7:00 | ~17 s at full height | the fitness avatar, silent, drinking coffee | European street, café chairs, people behind and a cyclist passing (he points it out at 6:50). Skin is a little smooth. The teeth are very even and white in the big smile (6:52), which fits the Omni teeth problem he named in T10. Watch holds; the ring is not visible | Phone: yes. Full screen: the smooth skin and perfect teeth are the weak points |

- **Hands:** in every frame I checked, the hands are correct (the scoop grip, the curl grip, the hand over the mouth, the coffee cup). I saw no extra fingers.
- **Sound and lip-sync are UNVERIFIED** from frames. He gives no verdict on the sound in this video.

### 1.4 Takes, failures, fixes, cost, time

- **Takes:** not stated in this video.
- **Failure he names:** viewers who used Claude-written "mega-long prompts" for the avatar image ("Make sure you can see the pores…") got worse results (SAID 8:08–8:30).
- **Cost:** "At the agency, we are doing so much volume with such high budgets that what we are optimizing for is quality and for speed. We're not so price sensitive" (SAID 3:43–4:00). Nano Banana Pro on kie costs ~$0.09 per 1K/2K image (SEEN 8:29).
- **Time:** not stated.

### 1.5 What changed from Part 1

- **New:** the B-roll is also generated (the same avatar still, re-staged in Nano Banana Pro, then Omni); the clothes change in every shot; there is a scene change partway through; the A-roll is a full-length base track; and ElevenLabs voice cloning is the cheaper option.
- **Prompting:** he shifts his stress from prompts to reference images ("the prompt themselves is not that important", SAID 7:55).

### 1.6 Sponsors and affiliate links

- None spoken (no sponsor read in the subtitles).
- The description links only his own cheat sheet.
- Tools he uses but has no link to: kie.ai, Nano Banana Pro, Gemini Omni, ElevenLabs and Adobe Premiere Pro.

---

## 2. Part 3: "My AI UGC looks 100% real because I don't use Seedance (copy me)" (TeZ6m024RTE, 13:11, uploaded 2026-10-05)

### 2.1 Evidence and topic map

| What | How | How densely |
|---|---|---|
| Video | yt-dlp, 1920×1080, `~/.cache/link-watch/jennings/JN-TeZ6m024RTE.mp4` | — |
| Words | YouTube en-orig subtitles, 3,279 words | all read |
| Scene cuts | the whole video | 51 cuts, 4 sheets |
| Frames | 1 per second at 1:04–1:40, 1:42–3:15, 3:15–4:30 and 9:20–10:40; 1 every 2 s at 5:35–8:35, where each still gallery image holds for 2–6 s | read |
| Full-size crops | kie price panel (1:14); the locked video prompt (1:33); Finder with his job files (1:51); the base reference and the three avatars (1:51, 2:13, 2:19, 2:23); Premiere "V1 - White" (2:40); viewer's reference vs avatar (3:46, 4:20); Nano Banana Pro prompts and results (9:40, 10:00, 10:13, 10:15) | read |
| Description | three resources at `#part-3` | all downloaded and read |

| Time | Topic | On screen |
|---|---|---|
| 0:00–0:50 | "Better results than Seedance… so much cheaper"; viewer questions | Viewer YouTube comments on Part 1 (0:16) |
| 0:51–3:12 | 1. Voice consistency: lock the prompt | 50% pie (1:00); kie Omni price panel (1:14); the locked prompt with a padlock (1:31–1:37); Finder showing the base reference and three avatars (1:50–2:35); Premiere showing the shipped ad (2:36–3:10) |
| 3:12–9:14 | 2. Image-to-image: what a good reference is | Reference vs avatar (3:15–3:17); a viewer's good reference and bad avatar (3:45–4:30); "Framing / Background / Lighting"; good/bad gallery of 9 TikTok stills (6:15–8:24) |
| 8:24–8:50 | The legal point: change something genetic | "IT IS ILLEGAL TO DEEPFAKE" (8:35) |
| 9:14–11:15 | Prompting: the two image prompts | kie.ai Nano Banana Pro (9:36–10:28) |
| 11:43–12:48 | Getting top-tier results: follow the recipe 1:1 | Talking head |
| 12:48–13:11 | Outro; X profile; Discord | X profile card (12:56); Discord card (13:01) |

### 2.2 The method, step by step

1. **Split of effort** (SAID 0:52–1:00; SEEN pie 1:00): "half of this process is spent just on dialing in that first reference image". Of the remaining half, half goes on getting the first video right.
2. **Get the first video right by regenerating** (SAID 1:00–1:20): "You're going to change their energy… their delivery… tweak their accent… Omni is so cheap. You can just keep regenerating and tweaking and tweaking and tweaking until you're happy with it."
3. **Test the same take about three times** (SAID 1:20–1:27): "You can just regenerate the same take maybe like three times and make sure you're happy with the output."
   - Cheat sheet (SEEN): "Regenerate the same take ~3 times to check the voice stays consistent."
4. **Lock the prompt** (SAID 1:27–1:50): "the prompt that you have written, you are not going to change anything else other than the dialogue… Omni gets the reference image and then the exact same prompt every single time other than the lines that the avatar says… it will keep that same energy, that same register, and that same accent."
   - Cheat sheet (SEEN): "Same reference image 🔒 + Same prompt 🔒 + New dialogue line → Consistent voice".
5. **The locked video prompt, verbatim** (SEEN 1:33, full-size crop; identical text is published as "Prompt used in the video" on the resources page and appended to his storyboard at Storyboard 10:46):

   > Static locked-off shot, UGC iPhone footage of a confident American man in his bedroom. He stays still, mouth moving naturally as he speaks, direct eye contact with camera, no camera movement. He has SUPER high energy as this is for a youtube video. The man says:
   >
   > "so weak follicles wake back up and stay in the growth phase longer instead of shedding early."
   >
   > Pace: SUPER High energy, confident tone.  Fast pacing. Smiling at the camera, he seems very friendly. One take, no jump cuts. Same avatar, same location, same camera framing. Do not recompose the shot.

6. **Gemini Omni Video on kie.ai, prices on the page** (SEEN 1:14–1:16; zoomed, so the left edge of each line is cut off). Tabs: "Gemini Omni Audio | Gemini Omni Character | Gemini Omni Video".
   - **Without video input:** "…/1080P: 4s 63 credits ($0.315), 6s 84 credits ($0.42), 8s 105 credits ($0.525), 10s 126…" and on the next line "…4s 147 credits ($0.735), 6s 168 credits ($0.84), 8s 189 credits ($0.945), 10s 210 credits…". The first line is probably 720P/1080P and the second 4K (INFERRED: the left edge is cut).
   - **With video input:** "…/1080P: 168 credits ($0.84) per generation" and "…52 credits ($1.26) per generation" (252 credits, INFERRED from $1.26 at $0.005 a credit).
   - "…top-ups include 10% bonus credits, making the effective cost approximately 90% of…".
   - **Clip lengths:** 4, 6, 8 and 10 s. The workflow guide confirms: "Omni generates 4, 6, 8 and 10 second clips."
7. **One prompt, three people** (SAID 1:50–2:30; SEEN 1:51–2:35). The base reference is a real TikTok mirror selfie ("IMG example BASE.png": a man with glasses and a shearling jacket in a hotel corridor).
   - From it he made three avatars in the same pose, place, phone case and black tee: a Black man, an Indian man with glasses and a beard, and a White man with glasses and a receding hairline.
   - "the next three videos… had the exact same prompt. The only thing that was different was the reference image… Omni actually takes into account like who is speaking on screen and gives them an accent based on the reference image."
   - All three say "I am actually having more hair fallout than I was before, but apparently this is expected." The accents are UNVERIFIED (sound not judged).
8. **Same voice across a whole shipped ad, with clothes changed** (SAID 2:30–3:10): "this is the actual brief that shipped yesterday… the exact same prompt all the way through, just with a different reference image where I just changed his clothes out."
   - SEEN at 2:36–3:10, Premiere sequence "V1 - White", about 1:04 long on the ruler (INFERRED): the White avatar in a black tee (mirror selfie), then a blue shirt in the mirror (2:57), then a navy shirt in a selfie close-up, touching his temple with "My girlfriend says" (3:00–3:10).
9. **His job folder shows the production pattern** (SEEN 1:51, Finder, files "Today" and "Yesterday"):
   - Ethnicity variants of one ad: "Year 1 White.mp4", "Year 1 Indian.mp4", "Year 1 Black.mp4", "Month 6 B roll Black.mp4" ×3, "Month 6 B roll Indian.mp4" ×2, "Month 6 b roll white.mp4", "Month 6 indian.mp4", "Month 6 Black .mp4".
   - Each generated clip is about 2–4.5 MB.
   - Final exports "V1 - Black.mp4", "v2.mp4" … "v8.mp4" and "v7_1.mp4" are each about 106–114 MB.
   - "HL146 endcard.mp4".
   - "ElevenLabs_2026…s50_sb75_v4.mp3" (158 KB): an ElevenLabs voice file. "s50_sb75" is ElevenLabs' usual file naming for stability 50 / similarity boost 75 (INFERRED from the name).
   - "avatar-10.png", "real_UGC.png", "Prompt example 1/2/3.mp4", three "image_…png" files and "IMG_2390–2400.PNG".
   - INFERRED: one avatar is re-rendered as White, Indian and Black versions, so the same ad can be shipped to different audiences. Combined with "Year 1" and "Month 6" this looks like a timeline-testimonial ad (month 6, then year 1 of hair regrowth).
10. **Choosing a reference image: framing, background, lighting** (SAID 3:12–8:24).
    - **Framing:** "personal preference… make sure they're not right up close to the camera. If you can just bring them back a little bit, you'll buy yourself a little bit of a margin of like imperfection" (SAID 5:00–5:15).
    - **Background:** "neutral… could be pretty much anyone's home and it's also not distracting". Anything specific to that creator must be removed; someone sent him a reference with "the creator's name like on the wall behind them, which is an absolute nogo" (SAID 5:15–5:55). A plant may be added.
    - **Lighting**, "arguably the most important": "overexposed parts on his nose… they do not animate well and then you end up with just like glass waxy effect on the skin… Even Omni still sucks at it… AI models, especially GPT2, loves adding just too much light to the skin" (SAID 6:00–7:00).
      - "I would always take a reference image that is too dark over one that's too light" (SAID 7:15).
      - Cheat sheet (SEEN): "No overexposure: shine on the nose or forehead, glints in the eyes. Too dark beats too light."
    - **His gallery** (SEEN 6:15–8:24; reference-examples PDF):
      - **BAD:** "Over exposed on the end of her nose / Visible white reflection in her eyes"; "Over exposed spots on his forehead and his nose"; "Over exposed spots on his nose and on the side of his face"; "Visible light reflection in his eyes / Harsh light on his hair".
      - **GOOD:** five stills with muted, even light. One is a man with a mic already in hand ("He's even already got a mic baked in", SAID 7:30). One is a woman in golden light whose "fuzziness of her hair" is captured (SAID 8:00).
    - **A viewer's failure** (SEEN 3:45–4:30): a good reference (a woman in a grey sweater leaning forward, neutral room, soft light) turned into a new image (a dark-haired woman in a beige top, a different room with window glare). Zoomed (4:18–4:24), the face is smooth and waxy with a red patch on one cheek.
      - His diagnosis (SAID 4:00–4:25): "there is literally nothing that is shared between the two images… This has just been generated afresh. And then that resulted in just like really fake waxy AI UGC."
11. **Change something genetic, by law** (SAID 8:24–8:50): "it is illegal to deep fake someone. So, you need to make some kind of change to them genetically. Something that they couldn't just go to like the hair salon and change… eye color… facial structure… ethnicity."
12. **Image-to-image prompts, verbatim** (SEEN 9:40 and 10:13, full-size crops; identical in the "Reference image to avatar" PDF). Model: **Nano Banana Pro on kie.ai**; image_input is the base reference; aspect_ratio 9:16; resolution 1K (SEEN 10:20).
    - Avatar 1 (245/20000 characters): "Change this avatar so she is now a big strong Norwegian man with a top knot. He wears a black singlet and wears a set of apple earphones with only one bud in his ear, talking into the mic attached to them. He wears an axe pendant around his neck"
    - Avatar 2 (129/20000 characters): "Change this avatar to a young latina girl with hair up in a bun, airpods in her ears, wearing a gold necklace and rose gold watch"
    - His rule (SAID 9:00–9:30): "the problem with using AI to write your prompts for you is AI always overincludes things… keep it realistic, add pores to the skin, natural lighting… if you do include them into your prompt, you will completely ruin it."
    - Cheat sheet (SEEN): "✗ TOO MUCH 'Keep it realistic, add pores, natural lighting…' (like asking a human to act natural) ✓ SIMPLE 'Change this avatar to a young Latina girl…'"
13. **Follow the recipe one to one before iterating** (SAID 11:43–12:15): "after speaking to them, it turned out they were either just like missing the reference image step or even using different models… if you change the recipe, you're going to bake a different cake… Use the exact same process with the exact same reference images and the exact same models."

### 2.3 The results he shows

| Clip / image (time) | People · speaking | My eye | Passes? |
|---|---|---|---|
| Base reference "IMG example BASE.png" (1:51) | real man, mirror selfie | Real phone noise, hotel-corridor light | (real photo) |
| Avatar videos ×3, "Prompt example 1–3" (2:12–2:35) | 1 man each, speaking the same line | Same corridor, same green phone case with a sticker, same black tee. Distinct faces: a Black man; an Indian man with beard and glasses; a White man with glasses and a thinning crown. Hands and phone grip right; mouths mid-word | Phone: yes. Full screen: the previews are ~600 × 1000 px; at that size no breaks are visible |
| Shipped ad "V1 - White" (2:36–3:10) | 1 man, three outfits, speaking | Mirror selfie in a black tee; blue shirt touching his hair (2:57); selfie close-up in a navy shirt (3:00–3:10). The face holds across all three | Phone: yes (~480 × 860 px preview) |
| Viewer's failed avatar (4:18–4:24) | 1 woman | Waxy, smooth skin; red cheek patch; light from a new window | No. It reads as AI at once |
| Nano Banana Pro avatar 1 "Norwegian man" (9:57–10:05) | 1 man, still image | Kept: the room, the door, the framed picture, the pose and the light. Added: wired earphones, axe pendant, top knot, beard and singlet. Skin has texture; no blown highlights | Yes, as a still. He was not shown animated |
| Avatar 2 "Latina girl" (10:07–10:28) | 1 woman, still image | Same room, pose, sweater and hand position; AirPods, gold name-necklace, rose-gold watch and ring | Yes, as a still. Not shown animated |

**Sound:** UNVERIFIED. His claims: "the voice is super consistent" (SAID 3:00), and the accent follows the face (SAID 2:00).

### 2.4 Takes, failures, fixes, cost, time

- **Takes:**
  - The first video of an avatar is regenerated "until you're happy". There is no number; "Omni is so cheap" (SAID 1:12).
  - Then about three runs of the same take, to check consistency (SAID 1:20).
  - After the prompt is locked, each line is generated with the dialogue swapped in. He states no reject rate for those.
  - The guide (Part 1) adds: about 1 in 10 references never animate realistically, so "go back and build a new reference image".
- **Failures he names:** an overexposed reference gives "glass waxy" skin; regenerating the avatar from scratch instead of editing the reference (the viewer's case); AI-written over-long prompts; using other models.
- **Cost:** see §2.2 step 6. A 6-s Omni clip without video input costs 84 credits (~$0.42) on kie.ai; a Nano Banana Pro image ~$0.09. He says the workflow is "so much cheaper" than Seedance (SAID 0:04) but gives no Seedance figure.
- **Time:** not stated.

### 2.5 What changed from Parts 1–2

- **New:**
  - the voice-lock procedure (regenerate, test ×3, lock, swap only the dialogue);
  - the first public view of his image-to-image prompts;
  - the reference-image lighting rule ("too dark beats too light");
  - the legal "genetic change" test;
  - "follow it 1:1".
- **The Seedance stance hardens:** "This workflow produces so much better results than seed dance, and it's so much cheaper as well" (SAID 0:04).
- **He is already testing other models:** "I'm already trying different models and seeing if I can get even more realistic results than this" (SAID 11:48). His bookmark bar now holds "Minimax" and "Seedance 2.5" beside "NB-Pro", "Gemini Omni" and "ElevenLabs" (SEEN 9:40). In the Part 1 footage replayed in Part 2 at 4:26 the bar held "Kling 3.0", "Veo 3.1" and "Gemini Omni".
- **A viewer disputes the model name** (SEEN 0:16): "I think there are not two separate video models named 'Omni' and 'Omni Flash!'". kie.ai's page names the tabs "Gemini Omni Audio / Character / Video" (SEEN 1:14). Which Omni tier he ran is therefore not certain from his own screens.

### 2.6 Sponsors and affiliate links

None spoken. The description links only his own free resources and his X account (https://x.com/kristian_jennin).

---

## 3. Storyboard: "How to storyboard Winning Ads (copy me)" (LWlW_Nap1s0, 11:45, uploaded 2026-10-12)

### 3.1 Evidence and topic map

| What | How | How densely |
|---|---|---|
| Video | yt-dlp, 1920×1080, `~/.cache/link-watch/jennings/JN-LWlW_Nap1s0.mp4` | — |
| Words | YouTube en-orig subtitles, 2,646 words | all read |
| Scene cuts | the whole video | 17 cuts, 2 sheets |
| Frames | 1 every 2 s at 3:20–6:40; 1 every 3 s at 6:40–11:45. The storyboard document stands still for several seconds each time it is shown | read |
| Full-size crops | the storyboard document: rules and hooks (3:29, 3:36); body (3:40, 7:56); appended locked prompts (10:40–11:04, seven frames) | read |
| Description | no resource links; Discord handle @kristian_jennings; X | read |

| Time | Topic | On screen |
|---|---|---|
| 0:00–0:22 | Effectiveness beats volume | Talking head |
| 0:22–1:49 | 1. Understand the brief: who the avatar is and what their world looks like | Meme cutaways |
| 1:49–5:09 | 2. Set rules before visuals; watch references; the two-column Google Doc | The storyboard document "HL 112" (3:28–4:56) |
| 5:09–6:34 | 3. Winning visuals: read the copy and jot down what you see | Document (5:12–6:14); "bank of millions of ideas" graphic |
| 6:34–7:37 | Curiosity, not confusion | Apple-chopping finance TikTok (6:46); explainer cards |
| 7:37–9:11 | Depict what the avatar should understand, not what the script says | Document rows (7:52–9:04); Japanese dutasteride box (8:40) |
| 9:11–10:35 | Depict emotion, not action | AI "cheating" story-ad stills (9:31–10:07) |
| 10:35–11:05 | Bonus: paste the locked prompts at the bottom of the storyboard | Document with "Bedroom prompt" and "Park prompt" (10:43–11:04) |

### 3.2 The method, step by step

1. **Read the brief, then think about who the script is for** (SAID 0:22–1:49). "Whether or not they relate to this ad relies heavily on whether or not this ad feels like it's already a part of their world… it will just bypass their ad filter."
   - Example: an organic ad for a granny at home gets no "LEDs behind big computer screens and monster cans and esports".
2. **Watch references before storyboarding** (SAID 2:45–3:25). For an iteration of a winner, watch the winning ad and "pick out themes, repetitive themes… parts of the ad that make you feel a certain way". For a new concept, scroll winning ads and "start searching things that are organic to your avatar… the content that they're consuming".
3. **Write rules at the top of the document before any visual** (SAID 3:45–5:09): "this is your intent engine behind the ad". He stopped "retention maxing" because "using those retention techniques are actually going to repel your audience" unless the audience is a young TikTok one (SAID 2:15–2:45).
   - **His rules for the hair-loss ad, verbatim** (SEEN 3:29; also in Part 2 at 4:27):
     > Rules:
     > Relaxed pacing
     > Conversational AF
     > Slower cuts (1.5 second hook vs 2 second hold)
     > The guy is present throughout the entire video (Lots of frequent touch points)
     > Filming himself on location to give proof
     > His UGC uses a DJI mic mini
     > HE introduces the product
     > B roll feels real but it's not tiktok meme style OR studio shots
     > Biomedical animations are cohesive art style with each other
     > Show what he's saying, KISS
4. **The template: a Google Doc with a two-column table** (SAID 3:25–3:45; SEEN 3:29–4:56). The left column holds the script, broken into each hook and then each body line that needs a visual. The right column holds the visual, as a checkbox list with "AI UGC" wherever the face is shown. The document is titled "HL 112", in Arial 12 (SEEN in Part 2 at 4:27).
   - **The rows, verbatim** (SEEN 3:29, 3:36, 3:40, 7:56). Script on the left, then "→", then the visuals:
     - **Hook 1:** "The more European your blood, the more likely you are to go bald. The ones least likely? They're not just lucky. They've got something we don't. My best friend's one of them. Japanese. Lucky bastard hasn't lost a single hair." → "1: Old money european b roll" / "2: AI UGC, in his bedroom or actually Outside talking ugc style to the camera Push in for last line" / "3: Shot of him and his best friend"
     - **Hook 2:** "There's a line you could draw across the world map for hair loss. On one side, men go bald earlier and harder than anywhere else. On the other, guys hitting 50 with full heads of hair like it's nothing. My best friend grew up on the other side of that line." → "Literal world map >> literal line is drawn and on the right, there is a Ryan Trahan style headshot of the guy with luscious long hair and on the right, the same guy bald and sad" / "Show his Japanese friend"
     - **Hook 3:** "Every white guy I know is losing his hair. Not one of my Japanese friends is. The oldest one just turned 51 with a stronger hairline than I've got at 34." → "World map >> zoom in on US" / "show bald meetup" / "Flight to Japan (Ryan Trahan)" / "~~Same thing but Japan shot~~" (ticked and struck out) / "Cut to B roll of Japanese guys with sick hair like example"
     - "So one day I finally asked him straight." → "Feed style shot going up to his friend with outstretch arm and mic in hand (Street interview)"
     - "How tf do you still have all your hair?" → "Literally ask him (continuation of above)"
     - "He looked at me like it was obvious. It's not just genetics." → "AI UGC in bedroom" / "Cut to Japanese dutasteride"
     - "He told me about 'dutasteride'. Something guys back home have been on for years." → "Japanese authority shots Maybe japan desired reality"
     - "So I looked into it. And what I found pissed me off." → "Time montage of TA searching on laptop on his bed, moving ADHD style" / "Throws laptop onto bed next to him or close lid of laptop"
     - "Minoxidil opens up blood flow to the follicle. More blood means more oxygen and nutrients, so weak follicles wake back up and stay in the growth phase longer instead of shedding early." → "Bio medical of blood being restored to the hair follicle, it lighting up and then growing"
     - "But that only matters if the follicle is still alive." → "Japanese authority shot - dr teaching about hair"
     - "Finasteride keeps it alive by blocking DHT, the hormone that shrinks your follicles until they die." → "Show american FIN" / "Cut to Biomedical of DHT strangling hair follicle, it gets smaller at the root and then comes out of the skin entirely (it sheds)"
   - Colour code (SEEN): the script lines are highlighted yellow; some visual cells are highlighted blue, green or beige to match a hook. He does not explain the colours.
5. **Fill the right column by reading the copy and jotting whatever comes to mind** (SAID 5:15–6:30): "It's shorthand… this might change 2 3 4 5 six times… I don't think there's a single ad where I've stayed fully strict to the entire column."
6. **Three rules that "dramatically changed my hit rate"** (SAID 6:27–10:35; SEEN recap 10:25–10:34):
   1. **"Curiosity not confusion."** An odd image whose link to the message the viewer wants to resolve is good (an apple chopped while giving finance advice). A screaming man or an explosion with no resolution is confusion.
   2. **"Depict what you want the avatar to understand"**, not what the script literally says. For "It's not just genetics" he did not show a DNA helix; he cut to Japanese dutasteride. "I've shown them a product… and they're like, 'Okay, so I know what the solution is, but I don't know what that is yet.' And now it rehooks them in" (SAID 8:30–9:10).
   3. **"Focus on the emotion and not the action."** In story ads ("my wife cheated on me…"), show the husband's face, "the hurt in his eyes", not the act. "Customers buy based on emotion and not logic" (SAID 9:11–10:25).
7. **Bonus: append the locked AI UGC prompts to the storyboard** (SAID 10:35–11:05): "whenever I'm doing an AIGC once I've locked in a prompt is I just add it to the bottom of the script just in case you want to do an iteration and you need to use that exact character in the exact voice." SEEN 10:43–11:04: a two-column table at the end of the document.
   - **"Bedroom prompt":** the same text as Part 3's locked prompt (§2.2 step 5).
   - **"Park prompt",** verbatim as far as shown (SEEN 10:46–11:04; the rest is below the visible area in every frame):
     > UGC iPhone footage of a confident American man Sitting at a park bench as he explains something. He's sat down, mouth moving naturally as he speaks, direct eye contact with camera. He has SUPER high energy as this is for a youtube video. The product (See the tub in reference image 2) sits next to him on the table whilst…
   - INFERRED from "reference image 2": the park scene gets two reference images in Omni (slot 1 the avatar still, slot 2 the product tub photo). This is how he puts the product in the A-roll while keeping the avatar.

### 3.3 The results he shows

No new generated clips. The visuals are the document, an apple-chopping TikTok (6:46–6:49), the Japanese dutasteride box (8:40; a carton labelled "attiéa" with Japanese text; real-product photo or AI is not stated) and AI "cheating"-story ad stills (9:31 black-and-white bedroom, 9:34 man in a car at night, 9:43 and 10:07 Pixar-style 3D). Those stills are other people's ads; he does not say who made them or with what (INFERRED: examples of the genre).

### 3.4 Takes, cost, time

Not discussed. The only process number is the hook/hold timing in his rules: "1.5 second hook vs 2 second hold" (SEEN 3:29). He describes it as "Their hooks were about 1.5 seconds and then in the hold they were changing the clip sort of every 2 seconds or so" (SAID 4:15).

### 3.5 What changed

This is not a model video. It shows the layer above generation: brief, rules, then the two-column storyboard, with the locked prompts kept inside the storyboard. The ad shown is the same hair-loss/dutasteride ad that Part 1, Part 2 and Part 3 draw from ("my very first breakthrough ad", SAID 3:20).

### 3.6 Sponsors and affiliate links

None spoken. The description holds no affiliate link: only "Send me your script on Discord: @kristian_jennings" and X.

---

## 4. Sponsors and affiliate links across all four of his workflow videos (named plainly)

- **The Part 1 / T10 description** carries two referral links:
  - **Ecom Talent** on Whop, `https://whop.com/ecomtalent/ecomtalent?a=kjenn`. The `a=kjenn` parameter is an affiliate code.
  - **Ad Creators Lab** on Skool, `https://www.skool.com/adcreatorslab/about?ref=a8e84246e06049948f431ffde8301424`. The `ref=` parameter is a referral code.
- His channel also carries "Is Ad Creators Lab Worth It (My Honest Review)" (WuuwxFvfdSQ) and "How are so many people making money from EcomTalent??" (e4u8LQrUysM). He promotes both communities.
- His own guide says: "Credit for the original reference-image approach goes to Ad Creators Lab" (workflow guide, Caveats).
- **No video sponsor** was read in any of the three subtitle files: I searched for sponsor, affiliate, discount, whop and skool.
- **kie.ai, Nano Banana Pro, Gemini Omni, ElevenLabs and Premiere Pro** appear with no affiliate link in any description.

---

## 5. His whole system across the five videos (T10/Part 1 + Part 2 + Part 3 + Storyboard; the music video excluded on the CEO's word)

### Sources
- Part 1 / T10 is taken from our NOTES and his own `ai-ugc-workflow-guide.md` and cheat sheet.
- The other steps come from §§1–3.
- **Music** is a gap: the three studied videos and the guide say nothing about choosing music, and the one music video was excluded. Music is present under his ads ("[music]" subtitle tags, Part 2 2:45).

### The ordered workflow

| # | Step | What he does | The template or prompt he uses |
|---|---|---|---|
| 0 | **Brief → script** | The script comes from the creative strategist. "Format cannot save a bad script" (guide Part 0) | — |
| 1 | **Rules** | Analyse the winner or references in the avatar's own feed. Write the ad's rules at the top of the storyboard (pace, tone, cut lengths, who is on screen, mic, B-roll style, animation style, KISS) | The "Rules:" block in §3.2 step 3 |
| 2 | **Storyboard** | Google Doc table: script by hook and line on the left, visuals as checkboxes on the right, "AI UGC" where the face shows. Apply curiosity-not-confusion, show-what-they-should-understand and emotion-not-action. Plan a scene change partway through and frequent A-roll touch points | The HL 112 table in §3.2 step 4 |
| 3 | **Choose the avatar** | Match the product and angle; ideally someone who has solved the problem. Never a real person, never a fake doctor (guide; cheat sheet) | — |
| 4 | **Reference still** (about 50% of the effort) | Find a real UGC creator's video: TikTok for younger avatars, Instagram for millennials, Facebook for older ones. Download it and export a frame in Premiere (Shift+E). Screen it for framing (not too close), background (neutral, nothing creator-specific) and lighting (no blown highlights; "too dark beats too light"). Hands natural, no captions over the face if avoidable | Rules only; no prompt |
| 5 | **Avatar still** | Nano Banana Pro (the original, not NB 2; not GPT Image) on kie.ai: the reference as image_input, 9:16, 1K, PNG. One prompt holding every change: a genetic change (eyes, facial structure, ethnicity), background interest (a plant), outlier accessories (one earbud, jewellery) and audio logic (a DJI Mic Mini, earphone mic, or phone close). Regenerate the whole prompt rather than stacking edits. Discard about 1 in 10 references that never animate | "Change this avatar so she is now a big strong Norwegian man with a top knot. He wears a black singlet and wears a set of apple earphones with only one bud in his ear, talking into the mic attached to them. He wears an axe pendant around his neck" / "Change this avatar to a young latina girl with hair up in a bun, airpods in her ears, wearing a gold necklace and rose gold watch" |
| 6 | **A-roll video** | Gemini Omni Video on kie.ai: avatar still in image_urls; length 4/6/8/10 s. Three-part prompt: (1) camera movement explicit, shot type, scene, behaviour, energy; (2) the dialogue line in quotes; (3) fixed rules stacked from harsh review. Regenerate line 1 "until you're happy", then run the same take about three times, then **lock**: only the dialogue changes for the rest of the script. Pad a line with throwaway words to reach the next length and cut it in the edit; CAPITALISE a word to move the stress. Every line of the script is generated as A-roll | The locked "Bedroom prompt" (§2.2 step 5). For a product in shot, a second reference image: "Park prompt… The product (See the tub in reference image 2) sits next to him on the table whilst…" |
| 7 | **Variants** | The same locked prompt over avatars of different ethnicity made from one reference gives same-script versions (files "Year 1 White / Indian / Black"). Outfit changes are done on the still, not in the video prompt | Same prompt; a new still |
| 8 | **B-roll** | Decide the B-roll from who the avatar is: how aesthetic they are, where they film, where the phone sits. Re-stage the same avatar still in Nano Banana Pro with a two-sentence prompt, changing the clothes in every shot and keeping fixed details (watch, ring, necklace, tattoos). Animate in Omni "same process as Part 1". Biomedical animations share one art style | "The guy sits outside at a cafe drinking a cup of coffee wearing a turtleneck. looking off into the distance, happy, without a care in the world" (the image prompt; the 100-character video prompt was not shown) |
| 9 | **Voice** | The voice is Omni's own native audio, held steady by the locked prompt and the same reference image. **Cheaper alternative:** generate only the A-roll that is on screen, and clone that voice in ElevenLabs for lines under B-roll ("cheaper but takes longer", lower quality). An ElevenLabs file "…s50_sb75_v4.mp3" sits in his job folder | — |
| 10 | **Music** | Not covered (see Sources above) | — |
| 11 | **Edit** | Premiere Pro, 1080 × 1920, 24p, 44.1 kHz stereo. A-roll on V1 for the whole ad; B-roll stacked above, cutting back to the A-roll often but briefly; hook clips ~1.5 s, then holds ~2 s; white upper-case word captions; Film Impact transitions panel; an end card (file "HL146 endcard.mp4") | Rules block (step 1) |
| 12 | **Keep the recipe** | Paste every locked prompt at the bottom of the storyboard, so iterations reuse "that exact character in the exact voice". Follow the recipe one to one before changing models | Storyboard appendix (§3.2 step 7) |

### What he says decides realism, in his own words
- "AI UGC and AI animation all comes down to the reference images. The prompts themselves are really not that important" (Part 2, 7:05).
- "an iPhone breaks in… granularity and noise… tiny pores… wrinkles under the eye… if you're missing that baked-in noise… it won't animate them" (T10, 8:38–9:47, from our NOTES).
- His named weak points:
  - Omni gives every avatar the same teeth (T10 24:34; the guide);
  - blown highlights become "glass waxy" skin (Part 3, 6:15–6:45);
  - any face stared at too long looks off, so cut away often (Part 2, 4:45).
- His named limit: about 1 in 10 references never animate realistically (guide).

### What is not known from his material
- the Omni prompt for B-roll clips;
- the full park prompt;
- the clip-level reject rate after the prompt is locked;
- total cost or time per finished ad;
- how he picks music;
- whether his "Gemini Omni" is the full or Flash tier (a viewer disputes the distinction, Part 3 0:16).
