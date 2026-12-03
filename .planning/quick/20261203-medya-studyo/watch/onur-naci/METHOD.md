# Onur Naci Öztürkler (@spunkram): a multi-clip commercial with reference-to-video, and the Kling-for-Seedance swap

Written 2026-12-03 for the DxB Media Studio job. Sources: two YouTube videos, a file the CEO saved, and pages checked on the day.

## 0. What was done, and how far it can be trusted

| Source | What I did |
|---|---|
| A: https://www.youtube.com/watch?v=KDblJ0H31y0, real title "ARTIK BELEŞE DAHA İYİ VİDEOLAR ÜRETİYORUZ... ✅ (Ekran Kartı vs Ucuz Model Kıyaslaması)", uploaded 2026-11-28, 14:02, 62,639 views on 2026-12-03 | **Watched**: read the whole Turkish auto-transcript, read all 6 scene-cut sheets of the 720p file, and downloaded **09:10–11:05 in 4K (2160p)** and read it at one frame per second (11 sheets). I cut and read about 40 full-size 4K frames of the ComfyUI graph, the queue, the job details, the reference folder, the Higgsfield prompt panels and the local results. I also downloaded **00:44–08:00 in 4K** for the folder and prompt frames. I ran the local speech-to-text again on 13:10–13:19 because the YouTube captions dropped the graphics-card name. |
| B: https://www.youtube.com/watch?v=ZuS6Nx22TH0, real title "PAHALI YAPAY ZEKA KULLANMAMA GEREK KALMADI! (Seedance 2.5'i Bıraktım)", uploaded 2026-10-28, 11:05, 87,083 views | **Watched**: read the whole transcript and all 9 scene-cut sheets, and downloaded **02:25–04:50 in 4K** to read the prompt and the details panels. |
| `/home/dxb/Desktop/onur naci/` | Listed it and read all of it (text and embedded image). See §9. |
| H3 model, nodes and templates | Read the Comfy-Org Hugging Face file list and README through the API, the current upstream template JSON on GitHub, and on our own machine the local template JSON and `comfy_extras/nodes_minimax_h3.py`. |

**Transcripts.** These are YouTube's Turkish auto-captions, converted with timestamps:
- `transcripts/onA-KDblJ0H31y0.txt`
- `transcripts/onB-ZuS6Nx22TH0.txt`

Speech-to-text gets names wrong: "Cloud" means Claude, "Sea Dance", "Cydance" and "Siderance" mean Seedance, "Maggie" means Magi, "fonfi.org" means comfy.org, "Peinere" means Peynere. The frames give the real names.

**Frames.**
- `frames/onA-KDblJ0H31y0-cuts/` and `frames/onB-ZuS6Nx22TH0-cuts/` hold the scene-cut sheets.
- `frames/onA-4k-0910-all/` holds the 4K ComfyUI passage at one frame per second.
- `frames/4k/` holds full-size frames and crops.

**Reading the 4K-passage timestamps.** A time in the 4K passage plus **9:10** gives the time in video A. For example, passage 00:26 is A 09:36.

**Excluded.** MAGI-2 is not evaluated, as he ordered. In video A the cloud half of the commercial was made with MAGI-2 on Higgsfield. From that half I report only the method: the brief, the references, the prompt structure, the voice and the edit. I do not judge the model's output. Higgsfield's sponsor pitch is skipped as well.

---

## 1. Topic maps

### Video A (KDblJ0H31y0, 14:02)

| Time | Topic |
|---|---|
| 00:00–00:45 | Premise: compare a free model on his own graphics card with a cheap cloud model. |
| 00:45–01:15 | His brand workspace for **Peynere**, his own Kars gravyer cheese brand, which Claude runs. Folder `Belgeler/Peynere` contains `CLAUDE.md`, `Müdürün Soruları.html`, `BENİ OKU.md`, and the folders `kampanya-sitesi`, `veri`, `magi vs minimax`, `marka`, `postlar`, `betikler`, `istemler`, `Peynere`, `kaynak`. He says Claude produces posts, video frames, fonts and labels from it. |
| 01:15–01:52 | The reference folder `magi vs minimax/MAGI-2 (Higgsfield)/01_Referanslar` (file list in §2.2). The character is "a Turkish woman average". The kitchen has an Istanbul view, and he jokes that no real Istanbul window has that framing. |
| 01:52–02:00 | His view: he hates AI in TV ads by big brands, but small boutique businesses use it a lot, so he wants to show them the cheapest way. |
| 02:00–03:18 | Higgsfield → Video → References. He selects the references in the order Claude's instructions give, five at a time, then pastes Claude's prompt. Settings: 10 s, 9:16, 1080, sound on. He says the model is weak at Turkish speech for advertising and UGC, and that a voice-over can replace it later. (Model price talk skipped: excluded model.) |
| 03:18–05:05 | All three clips are generated. He writes every prompt from scratch with Claude, feeding it folders and data, because "it does not miss the details you miss". He notes Higgsfield takes up to 10 images, 5 videos and 5 audio files as references. |
| 05:05–08:00 | The cloud results (excluded model). His editor's notes: the text on the pack is kept exactly, and he names which seconds of each clip he would cut out and use. |
| 08:00–09:10 | The finish: Higgsfield Audio, Text to Speech, ElevenLabs v4, voice "Faye", line "Kars'tan peynir sipariş ettim, elime nasıl geçtiğini gösteriyorum.", cost 0.92 credits. He also notes Higgsfield can make music. Then the assembly in Premiere Pro, project "Peynerecom - Edited". |
| **09:10–09:35** | **The local road.** Download ComfyUI Desktop from comfy.org. Open Templates, search "minimax h3", open "MiniMax H3: Referanstan video". The right-hand panel lists the model downloads, about 40 GB. Give it the references. |
| **09:35–10:30** | **The three local H3 results** (§4). |
| 10:30–10:50 | A short-film test, tab `H3_R2V_GulBahcesi…` (rose garden: a gardener and an old man in a wheelchair). His verdict: "kalite düşük", the quality is low. |
| **10:50–11:15** | **Generation times** (§2.6). The cloud renders 50 clips at once; local renders one after another in a queue. |
| 11:15–12:05 | Local and cloud both improve together. In about two years local may reach today's cloud quality. A viewer's comment: AI film pays because it is expensive. |
| 12:05–13:30 | Cloud prices. He calls local "about 70 % successful": not yet for film or ads, fine for small animations. **"Mesela RTX 5080 var. Ona rağmen 17 dakika üretti."** ("I have an RTX 5080, for example; even so it took 17 minutes.") |
| 13:30–14:02 | Why he takes platform sponsors rather than model sponsors, then the outro. |

### Video B (ZuS6Nx22TH0, 11:05)

| Time | Topic |
|---|---|
| 00:00–01:00 | Premise: a cheap model, Kling 4.0, can do most of his work. He says don't buy prompt courses; he shares his prompts free on Drive. |
| 01:00–02:24 | Higgsfield prices on screen in October 2026, with a discount (details in §5). |
| 02:24–04:20 | **The same text-to-video prompt across 7 models** (§5). |
| 04:20–04:45 | His method: a Claude Project with instructions and a context file acts as a prompt generator (list of his Claude projects in §5). |
| 04:45–06:20 | Image-to-video tests on motion-graphics stills: a BJK–GS Champions League match card, "KURA GECESİ", and a GS–FB "19:00 CANLI YAYIN" card, Seedance 2.5 against Kling 4.0. |
| 06:20–07:05 | The "hayalet" (ghost) style still: a UCL face-off image made with GPT Image 2.5 Sunburst, then Seedance 2.5 against Kling 4.0. |
| 07:05–07:45 | "EN UCUZ AI?": a purple price-tag stop-motion, Seedance 2.5 against Kling 4.0. |
| 07:45–08:53 | Text-to-video tests: "Türk yakışıklı bir sinema oyuncusu sokakta koşar ve arkasında dört kişi onu kovalıyordur" (a handsome Turkish film actor runs down a street, chased by four people), and a 1997 Roberto Carlos free kick. Seedance wins both clearly. |
| 08:53–09:28 | Conclusion: Kling 4.0 is bad at text-to-video and very useful for image-to-video. |
| 09:28–10:05 | Cost per clip (§5). |
| 10:05–11:05 | Outro and plug for his Premiere/AE/Resolve plugin, Spunkram Lab. |

---

## 2. Video A: the production of the commercial, step by step

### 2.1 Brief and idea
- **Client:** his own real brand, PEYNERE, Kars gravyer cheese (peynere.com; @peynerecom on the label), 500 g and 1000 g kraft packs. On his channel he talks about his cheese-making (upload ZOHmmezEcLs).
- **Format:** vertical 9:16 UGC-style social ad. He frames it as an ad for small boutique businesses, not TV.
- **Three clips of 10 s each:**

| Clip | Tab name | Content |
|---|---|---|
| 1 | `Klip1_Kutu_Acilisi_B_…` | Box opening: "Kars'tan peynir sipariş ettim. Bakın elime nasıl geçti." ("I ordered cheese from Kars. Look how it reached me.") |
| 2 | `Klip2_Karsta_Paketl…` | Packing in Kars: "Kars'ta seçilmiş, kağıda sarılmış, buz ile yola çıkmış." ("Chosen in Kars, wrapped in paper, sent on its way with ice.") |
| 3 | `Klip3_Kahvalti_B_Fl…` | Breakfast, ending on "Kahvaltı hazır. peynere.com" ("Breakfast is ready.") |

- **Who wrote what:** Claude wrote the whole plan inside the Peynere workspace: the references, the prompts and a closing card (`03_Kapanis_Karti`). Seen at 04:15: folder `magi vs minimax/MAGI-2 (Higgsfield)/` with `01_Referanslar`, `02_Promptlar`, `03_Kapanis_Karti`, `00_OKU.md`. Claude's instructions told him which references to select, in which order, and which prompt to paste (02:00–03:18).

### 2.2 The reference images
The folder `01_Referanslar` (4K frame `frames/4k/b31_crop.png`, at A ≈01:16):

| File | Size on the ComfyUI loader | Real photo or generated (as seen) |
|---|---|---|
| `00_hepsi_onizleme.jpg` | – | A contact sheet of all the references, used for checking. |
| `01_karakter_elif.jpg` | 2688 × 1520 | **Generated** character sheet of "Elif": full body front, full body back, and a head-and-shoulders portrait, on a flat grey background. Cream cable-knit sweater, light jeans, white sneakers, dark wavy shoulder-length hair, small hoop earrings. |
| `02_mutfak.jpg` | 2688 × 1520 | **Generated** empty kitchen: white handleless cabinets, oak counter in the foreground, round table, plants, a big window onto the Istanbul skyline with a mosque. |
| `03_urun_gravyer_paket.jpg` | 1000 × 1000 | Styled product shot of the 1000 g kraft pack with its navy/blue label "PEYNERE / KARS / GRAVYER PEYNİRİ", the cow emblem "TAM YAĞLI İNEK SÜTÜNDEN" and twine, among bread, crackers and olives. Whether it is a real photo or generated is **not stated**. The label is his real label (the same design as file 06). |
| `04_kars_gravyer_delikler.jpg` | – | A 500 g pack standing on a cut gravyer wheel, Kars highland behind. Origin not stated. |
| `05_strafor_kutu_bant.jpg` | 1200 × 1600 | **Real phone photo**: a stack of white styrofoam shipping boxes sealed with his black graffiti-lettered "PEYNERE" tape. At 05:30 he says "kargo yaparken dümdüz üst üste çekmişiz dandik bir fotoğraf" ("a cheap photo we took of them stacked up while shipping"). |
| `06_kutudan_cikan_paket.jpg` | 720 × 1280 | **Real phone photo**: a hand holding the 500 g pack ("500GR") over an opened styrofoam box at his desk, PC lights and monitor behind. |
| `07_kars_yayla_paket.jpg` | – | A pack on a wheel on the Kars plateau, cattle behind. Origin not stated. |
| `08_logo.png` | – | The PEYNERE wordmark: cream serif on dark teal. |
| `09_gravyer_kesik_delikler.jpg` | – | A close-up of cut gravyer with holes. |

- **The tool and prompt for the character sheet are not shown in either video.** The Higgsfield banner at the time advertised Nano Banana Pro and GPT Image 2.5, but nothing links them to these images.
- **Why three views:** not stated. Inferred: the standard identity sheet (front, back, face) gives the model the face, the outfit from both sides and the hair.
- **INFERRED:** the character and kitchen were made with the same image generator, since both are 2688 × 1520 (21:12).

### 2.3 The three clip specifications

**Cloud prompts (Higgsfield).** Claude's prompts, as far as the screen showed. The full text is never shown whole: the panel truncates with "See all", and he scrolls past quickly.
- **Clip 1** (panel at 05:07, created "November 28, 2026 at 6:16 PM"): "Vertical 9:16 user-generated-content style video, natural and authentic, filmed like a smartphone on a light handheld rig, soft warm winter morning light from the window. 10 seconds, three shots, hard cuts. No music, no subtitles, no on-screen text." It continues with "References: @Image 1 is the woman, …" (hidden), and ends (seen at 03:38): "… Sound: quiet kitchen room tone, the soft squeak of styrofoam as the lid comes off, the crinkle of kraft paper. Only one spoken line, in Turkish, by the woman." References in order: character, kitchen, styrofoam-box photo, box-to-pack photo, product pack (5 images; 03:24).
- **Clip 2** (panel at 06:17): "Vertical 9:16 cinematic documentary style, real and tactile, golden early-morning light. 10 seconds, three shots, hard cuts. No music, no subtitles, no on-screen text. No people's faces are shown; only hands. References: @Image 1 is the location, a wide …" (hidden). References seen: `07_kars_yayla_paket`, `04_kars_gravyer_delikler`, `03_urun_gravyer_paket`, `05_strafor_kutu_bant`, and more beyond the panel edge.
- **Clip 3** (panel at 07:55): "Vertical 9:16 user-generated-content style video, natural and appetising, soft warm morning window light. 10 seconds, three shots, hard cuts. No music, no subtitles, no on-screen text. References: @Image 1 is the woman, a …" (hidden). Seen at 04:15: "…unfolding, the clink of the tea glass on its saucer, quiet morning room tone. Only one spoken line, in Turkish, by the woman." References seen: character, kitchen, product pack, `09_gravyer_kesik_delikler`, and more.

**The prompt grammar Claude used,** seen in all three:
1. Format, genre, look and light.
2. Duration, shot count and cut type ("three shots, hard cuts").
3. A ban list.
4. "References:" with each tag given one job (`@Image 1 is the woman…`, `@Image 1 is the location…`).
5. Shot-by-shot action (hidden).
6. "Sound:" with concrete room tone and object sounds.
7. Exactly one spoken line, its language and its speaker.

**Local (ComfyUI, MiniMax H3) per clip:**
- **Clip 1:** the five image boxes are `peynere_01_kara…` (character), `peynere_02_mut…` (kitchen), `peynere_05_stra…` (styrofoam), `peynere_06_kut…` (box-to-pack), `peynere_03_uru…` (product). The same five, in the same order, as on Higgsfield. The prompt box is hidden behind his face-cam bubble in every graph frame: **the local prompt text is not visible.**
- **Width, height, length:** wired in from nodes off-screen, so their values are **not visible**. The output plays as 0:10 in a vertical frame.
- **Length in frames (INFERRED):** the template turns seconds into frames as `max(5, round(s×24)) + (5 − (max(5, round(s×24)) % 17)) % 17`. For 10 s that gives **243 frames at 24 fps**.
- **Frame rate:** `Video Oluştur` fps = **24**, bit_depth 8, color_space sRGB, chroma_subsampling auto.
- **`ref_görüntü_boyutu`** (reference image size) = **match**. The references are shrunk to the output resolution, which is faster. The alternative, `max`, keeps a 2048 px short edge for stronger identity and is several times slower (node tooltip).
- **Clips 2 and 3:** their graphs were not opened on screen, so their references are not shown. Clip 3's result plays in a **different room** from `02_mutfak` (snowy townscape, different window). Either clip 3 had no kitchen reference, or the model ignored it. **Unknown which.**
- **Tag syntax, a warning for us.** The H3 node expects `<Picture 1>`, `<Video 1>`, `<Audio 1>` tags in connection order. His cloud prompts use `@Image 1`. Whether he rewrote the tags for the local runs is **not shown**.

### 2.4 Model files
Read on his screen at A 09:23 (template tab) and A 09:35 (Klip1). Cross-checked against the upstream template and the Hugging Face repository.

| Role | File | Size | Seen how |
|---|---|---|---|
| Diffusion model (reference-to-video, quantised) | `minimax_h3_ref2va_pruned_int8_convrot.safetensors` | 20.97 GB | His loader shows "…onvrot.safetensors"; the template note names this file. |
| Text encoder | `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`, type `minimax` | 15.69 GB | His loader shows "…wq.safetensors". |
| Video VAE | `minimax_h3_video_vae_int8_convrot.safetensors` | 2.81 GB | Read in full at 09:23. |
| Audio VAE | `minimax_h3_audio_vae_fp32.safetensors` | 0.61 GB | Read in full. |
| Lightning LoRA | `minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safetensors`, strength 1 | 1.96 GB | His loader shows "…_comfyui_bf16.safetensors". |

- The total, ≈42 GB, matches his "40 GB falan" (09:31).
- **Our local template is older.** `comfyui_workflow_templates_json` 0.1.61 still names `minimax_h3_video_vae_fp16`. The upstream file was last changed 2026-11-22 and uses the int8_convrot video VAE, as on his screen.

### 2.5 Steps, sampler and scheduler
From the "Switch Model and Settings" and "Sampling" groups of his `Klip1`, 4K frames at 09:35 and 10:36:
- **`Int (Full)` = 25.** The template default is **20**, so he raised it.
- **`Int (Lightning LoRA)` = 4.**
- `If/Else Switch (model)` and `If/Else Switch (Steps)` take the Boolean "Enable Lightning LoRA". Its value is **not visible** in Klip1; the template default is off.
- **Which steps he used.** Each 10 s clip took 19–22 minutes on an RTX 5080, which fits the full-step road (25 steps), not 4. Job `MiniMax_H3_00001_` took only **120.80 s**; its thumbnail is the rose-garden test. That fits a 4-step Lightning run. **INFERRED, not stated.** He never names the switch in speech.
- Sampler (`KSamplerSeç`): **res_multistep**. Scheduler (`Temel Zamanlayıcı`): **simple**. Denoise (`gürültü_azaltma`) 1.00. Seed (`gürültü_tohumu`): **20261128**, a date-like fixed number.
- The template note says "`beta` or `normal` scheduler tends to outperform `simple` for reference-heavy prompts". He kept `simple`.

### 2.6 Generation times, hardware and attempts
The queue (`İş Kuyruğu`, "Bugün") and the job-details pop-ups, A 10:36–10:59:

| File | Time on the queue | Job-details "created" / "total" | What it is (from the thumbnail) |
|---|---|---|---|
| MiniMax_H3_00005_.mp4 | **1304.02 s** | 17:36:18 / 21m 44s | Clip 3, breakfast |
| MiniMax_H3_00004_.mp4 | **1160.03 s** | 17:14:34 / 19m 20s | Clip 2, Kars |
| MiniMax_H3_00003_.mp4 | **1139.20 s** | 16:55:13 / 18m 59s | Clip 1, box |
| MiniMax_H3_00002_.mp4 | **1206.37 s** | 16:19:51 / – | Rose-garden film test |
| MiniMax_H3_00001_.mp4 | **120.80 s** | – | Rose-garden test |

- The job-details "Çalışma Akışı" (workflow) field showed `Klip1_Kutu_Acilisi_B_…` for every job. It probably names the tab that was open, not the source of the job. Not relied on.
- **Hardware:** RTX 5080 (16 GB VRAM), from his speech at 13:13 via my re-transcription; the YouTube captions omit it. RAM and CPU not stated. The ≈36 GB of diffusion model plus text encoder cannot sit in 16 GB at once, so ComfyUI must offload to system RAM. **INFERRED.**
- **Attempts:** locally **one run per clip** (only one queue entry each that day). On the cloud, also one run per clip in "Today".
- **What he rejected:**
  - The whole local road for ads and film: "Yani yeterli değil. Az önceki kadar gerçekçi değil." ("Not enough. Not as realistic as the cloud one.") Also "%70 başarılı".
  - The clip-2 wrapping shot: "O biraz garip olmuş… Abi bu ne alaka ya bu görüntü?… bayağı kötü. Son kısım bir eh gibi. Fena değil." ("That came out a bit strange… what is this shot… pretty bad. The last part is so-so. Not bad.")
  - The film test: "kalite düşük", the quality is low.
  - On the cloud side (method only): the start of clip 2, where he would cut the first seconds, and a strange sound at the end of clip 3, which he would delete.

### 2.7 Sound
- **H3 makes the audio itself:** voice, effects and ambience in the same pass. The template note: "native stereo audio … modeled jointly in a single forward pass". The graph proves it: `VAESesKodunuÇöz` (VAE decode audio) feeds `ses` (audio) into `Video Oluştur`.
- **His judgement:** "sesi bayağı başarılı yapmış" (09:52), "the sound came out pretty well". The ending "peynere.com" was "çok daha iyi söylemiş" (10:28), said much better locally than in the cloud version: "Türkçede bu daha iyi çalışıyor" (it works better in Turkish).
- **Voice-over alternative** (cloud side, 08:00–09:03): Higgsfield Audio, Text to Speech, **ElevenLabs v4**, voice **"Faye"**, batch 2/4, cost 0.92. Other models listed on the menu: Seed Audio 1.0, Eleven v4 Turbo, Eleven v3, Qwen Audio 3.0, MiniMax Speech 2.8 HD, Seed Speech. He laid it under a clip in Premiere.
- **Music:** he mentions Higgsfield can generate it, but "Gerçekçi olursak altına müziği burada ürettirmezsin" ("realistically you wouldn't make the music here"). None was made.

### 2.8 Edit and finish
- **Premiere Pro**, project "Peynerecom - Edited" (08:11–08:55). He cut the three cloud clips end to end and noted that box-opening and packing should not sit back to back in a real cut.
- **Not done:** no upscaling, no colour grade, no subtitle pass, no closing card applied on screen. The local clips were never edited.
- **The "final film"** is a rough assembly of the cloud clips (08:39) plus a voice-over variant (08:53–09:03). No finished local film exists.

---

## 3. The graph explained for the CEO

*What he saw at about 10:37 of video A, in plain words.*

**What ComfyUI is.** A free program that runs AI models on your own graphics card. Instead of a single "Generate" button, it shows the work as a **board of boxes joined by cables**:
- each **box** (a "node") does one job;
- each **cable** carries one kind of thing from one box to the next;
- the work flows along the cables: models in, then references and text, then generation, then the video file.

The tabs along the top are separate boards, one per job:

| Tab | What it is |
|---|---|
| `video_minimax_h3_r…` | The original template from ComfyUI's library. |
| `H3_R2V_GulBahcesi…` | His rose-garden film test. |
| `Klip1_Kutu_Acilisi_B_…` | Clip 1, the box opening. |
| `Klip2_Karsta_Paketl…` | Clip 2, packing in Kars. |
| `Klip3_Kahvalti_B_Fl…` | Clip 3, breakfast. |

He copied the template once per clip and changed the pictures and the text in each.

**The cable colours on his screen:**

| Colour | What it carries |
|---|---|
| Purple | The video model itself (MODEL) |
| Yellow | The text-understanding model (CLIP) |
| Red | The decoders that turn the model's internal numbers back into pictures and sound (VAE) |
| Light blue | Pictures (the reference images, and later the finished frames) |
| Grey-green | Plain values: the prompt text, width, height, length, step count, on/off switches |
| Orange | The "instructions" made from text plus references (conditioning) |
| Pink | The unfinished video while it is being made, as numbers (latent), and the noise schedule |

**The order of the work:**

1. **Load the models** (left column, partly off-screen). Five loaders read the files from disk:
   - the H3 video model (21 GB);
   - a 32-billion-parameter vision-language model that reads the text and looks at the pictures (Qwen3-VL, 15.7 GB);
   - a video decoder and an audio decoder;
   - an optional "Lightning" add-on (LoRA) that lets the model finish in 4 steps instead of 20–25.

2. **"Switch Model and Settings"** (top middle). Two switch boxes, `If/Else Switch`, and two number boxes:
   - `Int (Full)` = 25 steps;
   - `Int (Lightning LoRA)` = 4 steps.

   One on/off switch decides between two roads. With Lightning on, the model runs with the add-on, 4 steps, fast. With it off, the plain model runs 25 steps, slow and more careful. It works like a gearbox with two gears.

3. **"Conditioning"** (middle): the box **"MiniMax H3 Referanstan Videoya"**, MiniMax H3 reference-to-video. This is the heart of the board. Into it go:
   - `clip`: the text-and-picture reader;
   - `vae` and `audio_vae`: the decoders, used here to pack the reference pictures into the model's language;
   - `ref_image_0 … ref_image_5`: the reference pictures. The node accepts up to 9; new inputs appear as you connect them.
   - `ref_video_0`, `ref_video_audio_0`: optional reference clips and their sound. Up to 3; e.g. "move like this", "this camera move".
   - `ref_audio_0 … 2`: optional reference voices or sounds. Up to 3; e.g. "this voice".
   - `prompt`: the written brief;
   - `width`, `height`, `length`: picture size and number of frames;
   - `ref_görüntü_boyutu`: how sharp to keep the references (`match` is fast; `max` gives stronger likeness, slower).

   Out come two things:
   - `pozitif` (orange): the instructions;
   - `GİZLİ` (pink): an empty "canvas" of the right size and length, with the references packed in.

4. **"Sampling"** (top right). Five small boxes:

   | Box | What it does |
   |---|---|
   | `RastgeleGürültü` (random noise) | Starts from TV-static noise. The seed 20261128 fixes which static, so the same seed gives the same result. |
   | `Temel Rehber` (basic guide) | Joins the model with the instructions. |
   | `KSamplerSeç` | Picks the method of cleaning the static (`res_multistep`). |
   | `Temel Zamanlayıcı` | Sets how much static to remove at each step (`simple`) and **how many steps** (25 or 4). |
   | `GelişmişÖzelÖrnekleyici` (advanced custom sampler) | Does the work: step by step it turns static into a video that matches the brief and the references. **This is the 19–22 minutes.** |

   More steps means more small corrections: finer detail and steadier faces and hands, at a cost in time. 25 steps took ≈20 min per 10 s on an RTX 5080. 4 steps with Lightning took ≈2 min, with a known loss of detail and motion quality.

5. **"Decoding and create video"** (bottom right):
   - `VAE Kod Çözme` turns the finished numbers into picture frames (light blue);
   - `VAESesKodunuÇöz` pulls the sound out of the same numbers. Picture and sound are made together, so the lips match the voice.
   - `Video Oluştur` joins frames and sound at 24 fps into one MP4. The file lands in the queue, e.g. `MiniMax_H3_00003_.mp4`.

**Why five picture boxes at the bottom** (`Görüntü Yükle`, "load image"). Each box loads one photo from disk and sends it up a light-blue cable into the H3 box. Each picture fixes one thing the model would otherwise invent:

| Box | Picture | What it fixes |
|---|---|---|
| 1 | `peynere_01_karakter`, the woman's three-view sheet | Who acts: face, hair, sweater, jeans, from the front and the back. |
| 2 | `peynere_02_mutfak`, the kitchen | Where: cabinets, oak counter, window with the Istanbul view. |
| 3 | `peynere_05_strafor`, his real styrofoam boxes with the PEYNERE tape | The parcel as it really arrives, tape lettering included. |
| 4 | `peynere_06_kutudan`, a real hand holding the pack over an open box | What the inside of the box and the pack look like when unpacked. |
| 5 | `peynere_03_urun`, the product shot | The exact pack: label colours, wordmark, cow emblem, kraft paper and twine. |

The prompt then says which picture is which, e.g. "Picture 1 is the woman". That is how the model knows to put the woman from box 1 into the kitchen from box 2, holding the pack from box 5. Without the references the model would invent a different woman, kitchen and pack in each clip.

**The same as a paid "reference board":**
- Seedance on Higgsfield ("Add references: up to 10 images, 5 videos, 5 audio files"), Kling "elements" and Higgsfield "elements" do the same job.
- You upload pictures, the platform gives each a tag (`@Image 1`), you say in the text what each one is, and the model holds them through the shot.
- In ComfyUI the board is the row of `Görüntü Yükle` boxes, and the tags are `<Picture 1>` and so on, numbered in the order the cables are connected.

**What is different:**
1. **Locally you see and set everything:** steps, sampler, seed, reference sharpness (`match`/`max`), the fast add-on, frame rate. A paid board hides these.
2. **The cost is time, not credits:** ≈20 min per 10 s on a 16 GB card, one clip at a time. The cloud did 50 at once in minutes.
3. **Quality.** He judged local "not as realistic" (≈70 %). He was running a pruned, int8-quantised build with `match` references at 24 fps, on a card smaller than the model needs.
4. **Locally you can add things a paid board does not offer:** H3 style embeddings, ControlNet (pose and depth), Pika and turbo LoRAs, and longer prompt control.
5. **Nothing leaves the machine.** Client material stays private, and there is no content filter beyond the model's own.

**What a "more perfect" studio version would add** (engineering view, not his):
- per-clip reference sets written down as data, not hand-wired boxes;
- the prompt and its `<Picture n>` tags generated from one shot list;
- the full-step road on a 48–96 GB card or several cards, with `ref_image_size: max` for identity;
- a fixed seed per take, with a cheap 4-step draft first and the 25-step run only on the chosen take;
- an automatic check of the pack label and the face against the references after each clip;
- the three clips cut, sound-mixed and checked in one pass.

---

## 4. The local results as seen: strict review

4K frames: `frames/4k/res_0.png`, `res_1.png` and `res_2.png`. Clip 1 is 4K passage 00:26–00:43 (A 09:36–09:53); clip 2 is 00:44–01:04 (A 09:54–10:14); clip 3 is 01:05–01:20 (A 10:15–10:30). These are the **local H3 renders**. The MAGI-2 cloud renders are not judged.

**Clip 1, box opening (MiniMax_H3_00003, 1139 s)**
- **Person:** matches the sheet well in the medium shots: face shape, dark wavy hair, cream chunky-knit sweater, small hoops.
- **Place:** the kitchen matches `02_mutfak`, mosque skyline included (A 09:36–09:41).
- **Box:** the PEYNERE graffiti tape is copied from the real photo and is legible on the front.
- **Pack (A 09:50):** "PEYNERE" and "GRAVYER PEYNİRİ" are legible, with the navy/blue label, cow emblem and kraft paper. The small print and nutrition block are mush, readable only as texture.
- **Shots:** three, as asked: medium, insert, medium.
- **Breaks:**
  1. In the insert (A 09:40) a knife cuts the tape while only her left hand is in frame. The knife comes from nowhere, a continuity break.
  2. On the lid insert, some tape letters warp as the lid lifts.
  3. Her skin in the medium shots is clean but smooth, close to the "plastic" look the CEO rejects; hair and knit are good.
- **Motion:** talking gestures are natural and calm, with no visible jitter at this scale.
- **Would it pass as filmed?** As a 9:16 phone UGC clip seen once, the medium shots nearly do. The knife-insert does not.

**Clip 2, Kars packing (MiniMax_H3_00004, 1160 s)**
- **Faces:** none, only black-gloved hands. The cloud prompt asked "No people's faces are shown; only hands", so the local prompt probably did the same. **INFERRED.**
- **Opening shot (A 09:54):** the plateau and pack-on-wheel shot is close to the reference photo. The cheese holes are cartoonishly regular, and a dark red smear sits on the cut face of the wheel.
- **Wrapping (A 09:58–10:05):** the kraft-paper geometry is impossible: the paper folds through the cheese block, and the label sheet appears as a loose card laid on top. He himself called it "garip" (strange) and "bayağı kötü" (pretty bad).
- **Place jumps:** an indoor wood table with breads (lifted from the product photo's background), then outdoors on grass for the box packing.
- **The parts that hold:** in the box-packing shot (A 10:09–10:14) the label is legible ("PEYNERE / GRAVYER PEYNİRİ"), and the tape lettering on the box rim and lid reads correctly. "Son kısım bir eh gibi. Fena değil." ("The last part is so-so. Not bad.")
- **Would it pass as filmed?** The final shot almost. The wrapping shot no.

**Clip 3, breakfast (MiniMax_H3_00005, 1304 s)**
- **Room:** not the reference kitchen. A round table by a window onto a snowy town, which reads as Kars in winter. Either the reference was not used or the model ignored it (unknown).
- **Action:** she unwraps and cuts a kraft pack with a knife; the cutting is plausible. The food insert (simit, Turkish tea glass on its saucer, olives, tomato, cucumber, gravyer slab; A 10:19) is the most convincing shot of the three local clips.
- **Identity drift:** in the close-up bite (A 10:22–10:25) her face differs from clip 1: heavier brows, longer face, different nose. Same hair and sweater. **Not reliably the same person across the three clips** in close-up.
- **Sound:** her "peynere.com" was said clearly. His words: "Bak bu çok daha iyi söylemiş" ("Look, it said this much better").
- **Would it pass as filmed?** The food insert yes. The bite close-up is borderline, with the identity drift and smooth skin.

**Across the three clips:**
- **The same woman?** Yes in the medium shots of clip 1; drifts in the clip 3 close-up. Clip 2 has no face.
- **The pack identical to the reference?**
  - Main text yes ("PEYNERE", "GRAVYER PEYNİRİ").
  - Colours yes (navy/blue label on kraft).
  - Emblem roughly.
  - Fine print no.
  - Weight not readable in the local clips. In clip 1 the pack looks like the 500 g pack from the reference photo; the 1000 g/500 g label itself is not legible.
- **Hands:** mostly fine. The orphan knife in clip 1 is the worst defect.
- **What breaks overall:** object physics (paper through cheese), continuity (knife with no hand, the location jump), identity in close-up, and smooth skin.

---

## 5. Video B: what replaces Seedance 2.5, and what the comparisons prove

**The replacement:** **Kling 4.0** on Higgsfield, for image-to-video. Not MiniMax H3, and not local. Prices on screen and in his words (October 2026, during a discount):

| Model | 10 s | 30 s |
|---|---|---|
| Seedance 2.5 | 160 credits | 480 credits |
| Kling 4.0 | 10 credits | 30 credits |

- Kling 4.0 runs at 1080p and goes up to 30 s; at 01:43 the generate button reads "130 30".
- His own habit for Seedance 2.5: render at **720p** to save credits, then upscale in **Topaz Video AI** (02:00).
- **Pricing (09:28–09:55):** the Ultra plan gives 3,000 credits for $99. At 10 credits per clip that is 300 clips, about $0.30 or ≈17 TL per 10 s at 1080p (graphic "17 TL = 10 Sn").

**Test 1: one text-to-video prompt, seven models** (02:24–04:20)

The prompt is a 68-year-old man from Trabzon drinking from a spring among tea terraces. Visible head:

> "Observational documentary footage, single continuous locked-off shot, no cuts. Shot on a tripod with a 35mm lens at f/2.8, subtle natural handheld micro-drift only. Anamorphic-free, clean, Arri-like color science, gentle film grain, slight highlight roll-off. Natural light only."

Visible tail:

> "…tin roof at the far left edge. Wet slate, dripping ferns, moss on every stone. Light drizzle in the air, visible only against the dark background. Overcast, soft grey diffuse light, no direct sun, cool 6200K white balance with green foliage bounce on his left cheek.
> AUDIO: Ambient only. Running water hitting metal, dripping leaves, distant sheep bells, faint wind through tea bushes, a single crow call, his breathing and swallowing. Absolutely no music, no voiceover, no dialogue, no talking.
> CONSTRAINTS: No dialogue, no lip-sync, no subtitles, no on-screen text, no logos, no camera zoom, no pan, no drone, no slow motion, no color grading LUT look, no cinematic lens flare, no stylization. Realistic documentary, 24fps."

The middle (the action beats) was never shown. This prompt has the same structure as our winning local trial: camera faults written down, concrete sound, a long ban list.

| Model (details panel) | Output | What I saw / what he said |
|---|---|---|
| Wan 3.0 Prime | 1080p, 1920×1080 | Man crouched filling a copper mug at a stone spout. He: "fena olmayan" (not bad), but the AI texture shows in close-up, so not usable. |
| MiniMax H3 | **2K, 2560×1440** | He: the water flow "beni mahvetti" (wrecked it), "pikselleşme" (pixelation). The cloud H3 at 2K pixelates the water. |
| MiniMax H3 Max | 768p, 1366×768 | Very fast, "almost instant". Man crouched by a waterfall spout, mossy rocks, a believable frame. |
| Gemini Omni Flash 1.1 | 720p | "Kullanılabilecek bir şey çıkarmadı" (nothing usable). |
| FLUX.3 Video | 1080p | Not great. |
| Kling 4.0 | 1080p | The water runs badly. He also says Kling produces faces resembling Turkish actors. |
| Seedance 2.5 | 1080p, bitrate High | The best: metal clink of the water, convincing water, skin and texture of the old man, the drinking. "Bunu kullanabilirsin" ("you can use this"). The most expensive. |

**Test 2: image-to-video on his own motion-graphics stills,** made with his Claude "prompt generator" project, image plus video prompt:
- **BJK–GS match card** (04:45–05:40). Seedance 2.5 kept the style but squashed the logo (seen: BJK and GS crests on red with a dashed arc). Kling did one beautiful passage and then broke. He re-ran it because Kling is cheap.
- **"KURA GECESİ" (draw-night live card)** (05:47–06:15). Seedance: logos slightly flat. Kling 4.0: a GS–FB "19:00 CANLI YAYIN" card with a little faceless player figure, "no error in the text, no error in the logos". He preferred Kling.
- **Ghost-style UCL face-off still** (06:20–07:05). The still was made in GPT Image 2.5 Sunburst at 1520×2688. Seedance 2.5 garbled the text ("51-90 something"). Kling 4.0 did "much better".
- **"EN UCUZ AI?" purple price-tag stop-motion** (07:05–07:45). Seedance 2.5: lovely. Kling 4.0: also delivered, text fine.

**Test 3: text-to-video** (07:45–08:53). "Türk yakışıklı bir sinema oyuncusu sokakta koşar ve arkasında dört kişi onu kovalıyordur."
- Seedance 2.5 gave a night alley with a strong grade; he called it "müthiş" (superb).
- Kling 4.0 gave a day street, with the runner and four men in black; he called it "vasat… çok kötü" (mediocre, very bad).
- Roberto Carlos 1997 free kick: Seedance gave a convincing 90s texture; Kling showed two balls.

**What it proves:**
- **For animating his own designed stills** (logos, cards, text), Kling 4.0 at a sixteenth of the credits matched or beat Seedance 2.5 on text and logo fidelity in his three examples. Cheap retries make up for a bad roll.
- **For realistic people and physical text-to-video,** Seedance 2.5 stays clearly ahead, and MiniMax H3 in the cloud at 2K showed water artefacts.

**What it does not prove:**
- one run per model, no seeds, prices from a discount window;
- no test of people in image-to-video, which is the studio's main need;
- no test of reference consistency across shots;
- his verdict on H3 concerns the hosted "MiniMax H3" and "H3 Max", not a local full-step run.

**His Claude projects** (B 04:24, list read at 720p/4K): "Spunkram Reels Videosu", "kırmızı b-roll 16fps üretici", "B-Roll Prompt Üretici", "Peynere içerik yazıcı", "Hayalet Stili", "B-roll üretici", "higgsfield code deneme", "Kırmızı animasyon üretici", "…içerik yazıcı", "Prompt üretimi", "Hayalet Tarzı Prompt üretici", "Spunkram Reels Videoları".

His method is one Claude Project per visual style. Each has **instructions plus a context file**, and turns one plain sentence into an image prompt and a video prompt in that style. (Project names read at 720p; spelling of two names uncertain.)

---

## 6. Every tool, model file, node, workflow and site: looked up

All checked 2026-12-03; HTTP status 200 unless noted.

**ComfyUI and H3 sources**

| Item | Where | Notes |
|---|---|---|
| ComfyUI Desktop | https://www.comfy.org/download | "Run on your hardware. Free forever." He shows Templates (Şablonlar) → "MiniMax H3: Referanstan video". The template list he searched also shows: MiniMax H3 görüntüden video (image-to-video), MiniMax H3 metinden video (text-to-video), MiniMax-H3-Image görsel düzenleme / metinden görsele, FastVideo FastH3 görüntüden video, Pika H3 Flex metinden / referanstan video, LTX-2.3, Wan 2.2 14B, Z-Image-Turbo, Qwen Image 2.5, Krea-2. These names were read at sheet scale. |
| The H3 node | `MiniMaxH3ReferenceToVideo` in ComfyUI core, `comfy_extras/nodes_minimax_h3.py`; added by https://github.com/Comfy-Org/ComfyUI/pull/15224 | Inputs: clip, vae, audio_vae, prompt, width, height, length, `ref_image_size` (match/max; 2048 px short edge for max). Up to 9 `ref_image_`, 3 `ref_video_`, 3 `ref_video_audio_`, 3 `ref_audio_` (autogrow). Prompt tags: `<Picture i>`, `<Video k>`, `<Audio j>`. **It is in core, not a custom node pack.** Our machine has it (`/home/dxb/tools/ComfyUI`, commit 8a33128, 2026-08-29). |
| Official example workflow | https://github.com/Comfy-Org/workflow_templates, file `templates/video_minimax_h3_r2v.json` | Last change 2026-11-22. Defaults: 1344×768 (16:9, 0.98 MP), length 124 (5 s), `match`, res_multistep, simple, 20 steps, Lightning 4 steps off, 24 fps. Sibling templates: `video_minimax_h3_t2v`, `video_minimax_h3_i2v`, `video_minimax_h3_i2v_continuation`, `api_minimax_h3_r2v` / `_t2v` / `_flf2v`. **Our local copy is package 0.1.61 (older video VAE fp16).** |
| Comfy repack of the models | https://huggingface.co/Comfy-Org/MiniMax-H3 | Created 2026-07-30, last modified 2026-11-15. README: "prefer `int8_convrot` if you are able to use pytorch with cu130; `fp8_scaled` should only be used if you cannot"; "This nvfp4 text encoder does not require Blackwell GPU". |
| Original and related models | https://huggingface.co/MiniMaxAI/MiniMax-H3 · https://huggingface.co/lightx2v/Minimax-h3-Turbo (turbo LoRAs) · https://huggingface.co/Kijai/MiniMax-H3-experimental · https://huggingface.co/alibaba-pai/MiniMax-H3-Fun-Controlnet-Union (named in README) | |
| MiniMax blog | https://www.minimax.io/blog/minimax-h3 | Template note: up to 2K, 24 fps, ≈15 s, joint stereo audio. |

**Quantised builds** (file sizes ≈ minimum memory to hold the weights; real VRAM needs are not published, and ComfyUI offloads to RAM)

| Build | Size |
|---|---|
| ref2va bf16 | 66.28 GB |
| ref2va int8_convrot | 34.04 GB |
| ref2va pruned bf16 | 40.23 GB |
| **ref2va pruned int8_convrot** (his) | 20.97 GB |
| ref2va pruned fp8_scaled | 20.96 GB |
| ref2va pruned w6a8 | 15.98 GB |

- **GGUF:** https://huggingface.co/unsloth/MiniMax-H3-GGUF has `minimax_h3_ref2va_pruned`:

  | Quant | Size |
  |---|---|
  | Q2_K | 6.68 GB |
  | Q3_K | 8.72 GB |
  | Q4_K | 11.38 GB |
  | Q5_0 | 13.89 GB |
  | Q6_K | 16.55 GB |
  | Q8_0 | 21.41 GB |

  The text encoder comes as Q2_K_M 13.1 GB or Q4_K_M 18.22 GB.
- Other community builds found on the Hub (not checked further): Abiray/MiniMax-H3-Pruned-GGUF, lightx2v/Minimax-H3-Turbo-Fusion, larryvrh/MiniMax-H3-Turbo-Lora, akatz-ai/MiniMax-H3-Character-Swap-LoRA, LBH-123-AI/Minimax_h3_latent_Upscaler.
- **Text encoders:** bf16 51.51 GB, int8_convrot 27.14 GB, nvfp4_awq 15.69 GB.
- **VAE:** video fp16 5.21 GB, video int8_convrot 2.81 GB, audio fp32 0.61 GB.
- **LoRAs:** `minimax_h3_ref2v_turbo_4step_v0.1`, `minimax_h3_fl2v_turbo_4step_v1.0_768p`, `minimax_h3_fl2v_turbo_8step_v1.0`, `pika_h3_flex_ref2va_v1`, `pika_h3_flex_fl2va_v1` (all 1.96 GB).
- **ControlNet (`model_patches`):** fun_controlnet_union 2.0 pruned, bf16 8.38 GB or int8 4.53 GB.
- **10 style embeddings:** `minimaxh3_*`, e.g. `minimaxh3_truman_show`, `minimaxh3_kiss_camera`, `minimaxh3_bullet_time`.

**What our machine already has** (`/home/dxb/tools/ComfyUI-models`):
- `comfyorg/diffusion_models/minimax_h3_ref2va_pruned_fp8_scaled.safetensors`
- `comfyorg/loras/minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16.safetensors`
- `comfyorg/text_encoders/qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors`
- `unsloth/vae/minimax_h3_video_vae_fp16` and `audio_vae_fp32`
- the GGUF fl2va Q4_K and the TE Q4_K_M

So everything for his reference-to-video graph is present, but the diffusion model is in fp8_scaled rather than the int8_convrot the README prefers.

**Does he share his workflow files?** **No.** Neither description links a workflow, the Klip graphs or the reference set. Both descriptions carry only:
- Higgsfield affiliate links (A: a MAGI-2 Black Friday link; B: a Kling 4 link, campaign ended);
- spunkram.com (his "Spunkram Library" / Spunkram Lab editing plugin);
- his editing-course playlists, forum, Instagram, TikTok and Discord.

A's chapter list: "00:00 Promptları nasıl yazdırdım?", "03:18 Ucuz yapay zekada video üretimi", "09:10 Ekran kartıyla yapay zeka videosu nasıl üretilir?". He says "Bütün detayları açıklamaya bırakıyorum" ("I'm leaving all the details in the description", A 13:28), but the description has none. His prompt templates are shared elsewhere, see §9.

**Other tools named**
- Claude: his production brain, through Projects and a `CLAUDE.md` workspace.
- Higgsfield: video, audio and Marketing Studio.
- ElevenLabs v4, through Higgsfield.
- Premiere Pro.
- Topaz Video AI (B, for upscaling 720p Seedance).
- GPT Image 2.5 (B, the ghost still).
- DaVinci Resolve (named only).

---

## 7. Skill-ready procedure: a multi-clip commercial with reference-to-video, his way

Defaults are his values. Steps marked **[INF]** are inferred, not shown.

1. **The brand folder.** One folder per client, with a `CLAUDE.md` (brand rules), a read-me, the brand data, the logo and label files, and real product photos. Claude works inside it. *(seen, A 00:45)*

2. **The plan from Claude.** Ask Claude for a 3-clip, 10 s each, 9:16 commercial: a story told by beats (arrival or unboxing; origin or making; the product in use and the brand line), one spoken line per clip, a closing card. Output:
   - a reference list with numbered file names;
   - one prompt file per clip;
   - a read-me telling the operator which references go, in which order. *(seen: `01_Referanslar`, `02_Promptlar`, `03_Kapanis_Karti`, `00_OKU.md`)*

3. **The references, numbered.** Use real photos where they exist (shipping box, hand with the pack, the product shot). Generate only what does not exist:
   - the person, as a three-view sheet (front full body, back full body, face close-up) on a neutral grey ground, 2688×1520;
   - the location, as an empty set, 2688×1520.

   Keep a `00_` overview sheet. *(seen; the generator for the sheet is not shown [INF: an image model])*

4. **One prompt per clip, in this order:**
   1. format, style and light ("Vertical 9:16 user-generated-content style video, natural and authentic, filmed like a smartphone on a light handheld rig, soft warm winter morning light from the window");
   2. "10 seconds, three shots, hard cuts";
   3. the ban list ("No music, no subtitles, no on-screen text"; add "No people's faces are shown; only hands" for craft or origin clips);
   4. "References: <Picture 1> is the woman … <Picture 2> is the kitchen …", one job per reference;
   5. shot 1 / shot 2 / shot 3 actions **[INF: hidden on screen]**;
   6. "Sound:" room tone plus 2–3 concrete object sounds;
   7. "Only one spoken line, in Turkish, by the woman:" followed by the line.

   For H3 use `<Picture n>` tags in connection order, not `@Image n`. **[INF: required by the node; not shown]**

5. **Install** (one time). ComfyUI Desktop, then Templates → "MiniMax H3: Referanstan video". Download about 42 GB: `minimax_h3_ref2va_pruned_int8_convrot`, `qwen3vl_32b_minimax_h3_nvfp4_awq`, `minimax_h3_video_vae_int8_convrot`, `minimax_h3_audio_vae_fp32`, `minimax_h3_ref2v_turbo_4step_v0.1_comfyui_bf16`. *(seen)*

6. **One tab per clip.** Duplicate the template once per clip and name it `KlipN_<Beat>`. *(seen)*

7. **Wire the references.** One `Görüntü Yükle` box per reference, in the prompt's order. Clip 1 used character, kitchen, styrofoam box, box-to-pack, product. `ref_görüntü_boyutu` = `match`. *(seen)*

8. **Settings.**
   - Size: 9:16 vertical. **[INF: exact pixels not visible]** Use the Resolution Selector at the megapixels the card allows.
   - Duration: 10 s, which the template turns into 243 frames.
   - fps: 24.
   - Seed: fixed (he used 20261128).
   - Sampler and scheduler: `res_multistep` / `simple`. The template note suggests `beta` or `normal` for reference-heavy prompts.
   - Steps: `Int (Full)` = 25 for the final run; `Int (Lightning LoRA)` = 4 for drafts. **[INF: his 120 s run fits a Lightning draft]**

9. **Queue the clips and wait.** On a 16 GB RTX 5080, about 19–22 min per 10 s clip at full steps. Clips run one after another. *(seen)*

10. **Review each clip** against its references: the person, the pack text, the hands, the location. Mark the seconds to keep; an editor's eye uses parts of a clip, not whole clips. *(seen as his habit on the cloud clips)*

11. **Sound.** Keep H3's native voice if the line is right. Otherwise generate the line as TTS (he used ElevenLabs v4, voice "Faye") and lay it under the clip. No music from the generator. *(seen)*

12. **Edit** in Premiere Pro. Do not put the box-opening and packing clips back to back. Add the closing card with logo and URL. **[INF: the closing card is not shown applied]** No upscale or grade was shown. For 720p sources he upscales with Topaz Video AI (video B).

---

## 8. His channel: last 40 uploads, and which deserve a deep watch

The list is saved to `/home/dxb/DxB Global OS/.planning/quick/20261203-medya-studyo/channels/onur-naci.tsv` (40 rows, from `/channel/UCphOZHNAnM-cL76IR5Qjb3g/videos`).

The flat listing returns no upload dates ("NA"), and the titles come back **auto-translated to English** by YouTube. The originals are Turkish, e.g. KDblJ0H31y0 is "ARTIK BELEŞE DAHA İYİ VİDEOLAR ÜRETİYORUZ…".

Worth a deep watch for an AI advertising studio (not watched):

| Upload | Length | Why |
|---|---|---|
| **XObWXCyDrlY**, "I had Claude edit my video… (Seedance 4K LOG video)" | 18:10 | A flat LOG-profile output graded afterwards: the most direct attack on the "generated look". |
| **4LkdNZOORhM**, "I EDITED MY AI FILM FROM SCRATCH… (Premiere Pro)" | 47:42 | The full finishing pass on an AI film: cutting around defects, sound, pacing. |
| **AoF0ekC0gnQ** and **VPOqA8uy2jA**, AI series episodes 1–2 | 13:57 / 15:03 | Character consistency across episodes, and a cheaper-model swap for episode 2. |
| **P1v616xCBFs**, "AI series channel made 2.5 million ₺ in 3 months… how much does it cost?" | 16:31 | Real production economics of AI series. |
| **PgyZdNthPjI**, "THIS AI WILL PUT INFLUENCERS OUT OF A JOB" | 19:56 | AI influencer / UGC people, the CEO's category of "real people in ads". |
| **F-Ox9-CfWTQ**, "STOP LETTING AI MAKE YOUR VIDEOS! (I'm Sharing the Tactic I Developed)" | 18:00 | The Claude "prompt generator" method. **Its description links the exact prompt doc the CEO saved** (§9). |
| **LTbUAXSWgpM**, "This Code Does After Effects-Level Work" | 13:28 | Motion graphics in code with Claude, beside our dxb-motion-graphics skill. Drive folder of prompts in the description. |
| **utWLx7uAIL0**, "I told Claude 'CREATE A REELS VIDEO WITH MY VOICE'" | 13:03 | Voice-cloned reels pipeline. |
| **JQRIawLPiqc** / **UyYWh2BcZYA** | 20:31 / 27:38 | Claude editing in Premiere / one week of YouTube automation with Claude: agent-driven editing. |
| **8bbih0Oh03E**, "Seedance 2.5 vs 2.0" | 22:02 | A long side-by-side of the top paid model, a reference for what "best" looks like. |
| **-cj5_SN-TbU**, "I had AI shoot my music video, edited it in Premiere" | 31:13 | A multi-shot performance piece with a real person. |
| **K-Hkne-HySE**, "I Tried Every AI Site, I FOUND THE CHEAPEST ONE (Film & Series Production)" | 12:36 | Platform cost comparison for film work. |
| **fUxAUwvFgoQ**, "Sharing my YouTube production strategy (Animating famous YouTubers)" | 17:20 | Style templates. Prompts Drive folder in the description. |
| **PWNHwfrcVLQ**, "The SECRET AI Behind Viral Car Edits" | 8:05 | Short, a fast check of a car-ad style. |

---

## 9. What is in `/home/dxb/Desktop/onur naci`

`ls -la` output:

```
drwxrwxr-x  2 dxb dxb   4096 Sep 20 18:11 .
-rw-rw-r--  1 dxb dxb 374442 Sep  2 23:26 Video ve Gorsel Instructıon Promtu.odt
```

**One file:** "Video ve Gorsel Instructıon Promtu.odt", a LibreOffice document saved 2026-09-02 23:26, 3 pages, 474 words. Read in full.

**Text.** It is Onur Naci's free **"ghost-style" master prompt template**. I fetched his public Google Doc (linked in the description of F-Ox9-CfWTQ, uploaded 2026-08-08, "Prompt burada olacak: https://docs.google.com/document/d/13Sj-yRZkFIb6kUkVf1M_R0XrbjDt0Hq9qM6lS6Gc_68/") and its text is **identical**. It is meant as instructions for a Claude Project. Given one sentence, Claude writes two 16:9 prompts:

- **#### GÖRSEL PROMPT (image prompt, for GPT Image 2):**
  - "[SCENE], ultra-detailed cinematic 3D render … all human figures are semi-transparent frosted glass humanoid silhouettes … no faces … [COLOR_MODE], shallow depth of field … dramatic single-source directional side lighting … fine analog film grain … suspended atmospheric dust … faint aged paper/vellum texture … subtle red classified stamp mark … Unreal Engine photorealism, documentary thriller still frame aesthetic".
  - COLOR_MODE options: WARM / COLD / INFOGRAPHIC, the last with a `[LOGO NAME]` slot.
- **#### VİDEO PROMPT (video prompt):**
  - "[SCENE], cinematic 3D animation short clip, [CAMERA_MOVEMENT], organic paper-shake micro-stabilization (2–3px natural drift…), [COLOR_MODE], atmospheric light dust motes…, 24fps film cadence with intentional motion blur…, semi-transparent glass human silhouette figure performs single deliberate slow-motion gesture, vignette…, 5-second seamless cinematic loop… emotion conveyed through stillness not action, ghost files documentary thriller aesthetic".
  - CAMERA_MOVEMENT options: PUSH / ORBIT / RISE / DRIFT.
- **#### KURALLAR (5 rules):**
  1. Fill [SCENE] in English.
  2. Pick the colour mode and camera move by emotional tone.
  3. Put real logo names in INFOGRAPHIC mode.
  4. Never describe a real face.
  5. Output only the two prompts.

The ODT has one extra line that is **not in his Google Doc**: "Taktik: genelde genel konu videoları genelde çok can alıcı konuyla iligli resimler, benim konuşmam (veya tam benim ai versiyonum) +konuyla ilgili üretilen videolar." It says his general-topic videos are striking topic images, plus his own talking (or his full AI version), plus generated topic clips. Probably a note the CEO typed, or a paraphrase of the video. Its source is not known.

**Embedded image** (`Pictures/100000010000055C000003CADC11A0CB.png`). It is **not Onur Naci material.** It is a screenshot of one of **our own Claude Code sessions**: `/btw` questions about DENİZ (DXB-A-004, sneaker UGC), SAFİYE's rejected face, "PLAN v2", "24 hastalık" (24 failure modes), a "SeedVR2" stack, "205 ajan" (205 agents). It belongs to the holding's own record, not to this study.

**Link to this job:** the ghost style shown in video B (06:20–07:05, 09:27) is this template in use: a GPT Image 2.5 still, then Seedance 2.5 or Kling 4.0.

---

## 10. What I could not do

- **The local prompt text, and the width/height/length values, of his three Klip graphs.** The prompt box sits under his face-cam bubble in every frame, and the size nodes are off-screen. They are not recoverable from the video.
- **The full Higgsfield prompts.** Only the first lines and some endings were on screen ("See all" never opened).
- **The tool and prompt for the character sheet.** Not shown.
- **The Lightning switch state in Klip1.** Not visible. The step road used is inferred from the timings.
- **Graphs of Klip2 and Klip3.** Never opened on screen, so their references are unknown.
- **Upload dates in the channel TSV.** NA in the flat playlist mode; titles came back auto-translated.
- **Downloads.** Nothing failed. YouTube served 4K sections without a bot check, and the Speaches transcription worked on the short passage.
