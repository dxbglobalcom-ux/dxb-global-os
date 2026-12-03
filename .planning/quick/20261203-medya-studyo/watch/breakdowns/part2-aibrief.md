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
