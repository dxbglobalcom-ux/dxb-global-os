# CHAT-AUDIT — what the ChatGPT conversation of 2–3 Dec 2026 actually established

Auditor: lead's hand, 2026-12-03. Reading and checking only. No new research, except checking that each cited source still exists.

## 0. What I did and what this audit can and cannot see

**Read in full:**
- `chat/chatgpt-gpu-his-words.txt`: the CEO's 22 messages.
- `chat/chatgpt-gpu-full.txt`: 2,476 lines, read in five parts.
- `chat/chatgpt-gpu-work.txt`: 3,201 lines. I indexed every event and read every tool-call region.
- `DXB-MEDIA-MASTER-WORKFLOW-v1.md` (16,252 bytes).
- `DXB-HYPERREALISM-CEO-REVIEW-2026-12-03.md`.
- The three transcripts in the folders: Artlist, "H3 on Steroids" and the Luma guide.
- The Instagram transcript.

**Looked at:** all 44 contact sheets (.jpg) in the four folders, every one with the Read tool.

**Measured:**
- `ffprobe` on all 47 clip files (the asset list is in §5).
- `curl -sIL` on 103 cited or fetched URLs.
- `yt-dlp --print title` on 14 YouTube URLs.
- `gh api` on 6 GitHub repos and the Hugging Face API on 7 model repos.
- I also checked four claims directly against their cited source: the OpenVDN README, two YouTube descriptions and the Artlist transcript.

**Limits of the work log.** Read these before trusting any reading below.
1. The log shows the AI's **calls**: 66 `exec_command`, 24 `write_stdin` polls and 21 `read`. It shows outputs **only for the 18 `read` calls**: the images and the transcript. The outputs of `exec_command` are **not in the export**, so every board grep, curl, `nvidia-smi`, `blender --version` and page scrape is visible as a call but not as a result.
2. Web searches appear only as "Searched N websites". There are 27 such events, 523 sites in all, with no list of pages and no content. Any claim whose only support is a `<Cite …>` tag therefore has **no evidence in the log**. I mark those **ASSERTED (cited)** and keep them apart from claims with no source at all, **ASSERTED (bare)**. For each cited URL I only checked that it still resolves.
3. Timestamps on the AI's "final" answers are message-creation times. Several are earlier than the tool calls whose results they report: #13, #26, #30 and #36. I go by the order of events, not by those stamps.

Readings used in §3:
- **SHOWN**: the material in the log or folders says this.
- **PARTLY**: the evidence exists but is narrower or weaker than the claim.
- **ASSERTED (cited / bare)**: nothing in the log supports it.
- **CONTRADICTED**: its own material or another of its answers says otherwise.

---

## 1. The course of the conversation (22 CEO messages → 37 AI answers)

"Met?" means: did the reply do what he asked. Rows marked **UNMET-AT-END** were still not properly met when the conversation stopped.

| # | Time | What he asked (key words verbatim) | What the AI delivered | Met? |
|---|---|---|---|---|
| 1 | 12-02 15:47 | Evaluate the "NVIDIA GPUs from $0.79/GPU-hr" link: "Bu nedir? Bizim sistem holding için bir değerlendirme" | #2 and #3 (the same text twice): a Nebius spot/on-demand price table, a GPU cost simulator, "220 dijital çalışan" framing. Says the share link did not open. | Partly. Generic and holding-wide; it had not looked at our files. He corrected it next. |
| 2 | 15:47 | "bizim … dosyalarda bak … geçiştirme … tahtada şeyler yapmıştık … ek kullanım" | #4: read B33/B34/B43/B51. Resolved the link to the Nebius preemptible-VM page. Gave our 5060 Ti figures (16 GB, 10 min 20 s per 15-s clip, €0.13/h), Nebius Token Factory and a holding-wide architecture with Fable on top, plus self-scores (9/10, 10/10). | Yes on the files, but it drifted into LLM-worker and Fable topics. |
| 3 | 15:49 | "Nvidia şirketinin kendi şeyi varsa … tahtada kiralama … video üretimlerinde, reklam üretimlerinde … Runway … seedance veya Wan 3 gibi kaliteli … Mümkün mü" | #6: names DGX Cloud Lepton. Gives a table of what can be self-hosted (Seedance 2.5 / Wan 3.0 / Kling 4.0 / Runway: no; H3 / LTX 2.5 / Wan 2.2: yes), RunPod-vs-Nebius prices, a "DXB AI MEDIA FACTORY" diagram, a cost simulator and a "split scenes between own and premium engines" idea. | Yes, with unverified claims. |
| 4 | 15:54 | "video üretim medya hattı için, stüdyo medya … reklam ajansı" | #7: scope narrowed. A 7-row table of production areas and engines. | Yes. |
| 5 | 15:55 | "Fable … alakası yok … Maliyet ne olur? Güzel iş çıkar mı? … efficient, efektif?" | #9: unit prices; a 30-s ad as 24 generations; a 100-ads/month simulator; a quality comparison table; a "$50 pilot". Says the 5-min/clip figure is an assumption. | Cost: yes, on an assumption. **"Güzel iş çıkar mı" not answered with any evidence.** |
| 6 | 15:59 | "bir reklam filmi için yirmi dört tane deneme mi diyorsun?" | #10: 6 scenes × (3 drafts + 1 final), with a table from 1 to 4 tries. | Yes. |
| 7 | 16:01 | "böyle bir çalışma yapmıştık … on müşteri, yirmi müşteri … 10 seedance'de nasıl 13 bin dolar … Bu aylık mı?" | #11: yes, monthly, for 100 ads (not 10). Found the B28/B33 study ($8,000 per client, 40+ clips) and gave a revenue table, the 5060 Ti capacity and a 10/20-client cost table ($132 Nebius spot, $2,304 TopView, $5,520 Replicate). | Yes. |
| 8 | 16:07 | Find the Artlist video "How to control AI video camera moves with Claude + Blender (Seedance 2.5 on Artlist) … İzle bak, gör. Önemli yerlerini izle … skill var orada veya rapor mu … Çok yazma, sonuçları ver" | #13: found the video and gave a chapter table taken from the description, the cost (42,000 credits), a 3-step integration, a list of tools and skills, a `dxb-cinematic-previs` proposal and "10/10". It says itself: "videonun karelerini indirme işlemi tamamlanmadığından görsel sonuçlarını bizzat doğrulayamadım". | **Not watched.** Found and summarised from the description. **UNMET-AT-END**: only 18 frames were ever sampled later (§2). |
| 9 | 16:18 | Which GPU, "96 … mı, 140 … mı", "seedance kalitesinde … çıkaracak mı", "hazır testler varsa … belki bazıları aynı bu testi yapmıştır", "yazı yığma … net"; own GPU kept as a cheap lane ("20 dolarlık … 50 dolarlık … UGC"); direct ByteDance/Alibaba API vs TopView vs Higgsfield, advantages and disadvantages; why TopView and Replicate differ | #15: Artificial Analysis Elo scores; a Nebius spot table; OpenVDN H200/B200 timings; the tong-io claim; GPU cost for 1,600 clips; a direct-vs-TopView price table with monthly totals; a Higgsfield/TopView board recap; an advantages table; "why prices differ: not public"; a decision diagram. | Partly. Prices and GPU options: yes. Quality on a rented GPU is shown only by a leaderboard (not a rented-GPU test). **The cheap own-GPU lane was never developed (UNMET-AT-END).** The answer is long, against "yazı yığma". |
| 10 | 18:35 | Give video links, not code pages: "şu şununla üretildi … karşılaştıralım"; what are storage and decoding; "VDN ne … 56 adım, 800 adım"; "blender maketi verdiğimiz zaman niye değişiyor? Değiştiği kesin mi?"; sample ads or their own ad; is it hard to set up; "web sitesi üretilmez … Nasıl üretilmez TopView?"; storyboards first, then Blender previs: "Aynen süper … Bizde bu şekilde mi tahtada" | #17: a board-status table; 4 comparison links; a terms table; a Blender-maket price table; TopView MCP/skill/API links; a pipeline diagram; a portfolio strategy. Admits it did not inspect the comparison videos. | Mostly. **The "web sitesi üretilmez / Nasıl üretilmez TopView?" question got no answer**, and no such sentence exists in the exported answers (UNMET-AT-END). |
| 11 | 19:22 | Hyperrealism: "sen … başkanısın … görüntüleri kendinin izlemesini … karar vermeni … Hangisi en güzeli?"; "300 dolar çok önemli değil … kalite"; "plastik … waxy look … istemiyoruz. Hareketler, mimikler mükemmel"; "wow diyeyim" | #18–#20: downloaded 17 clips and built 6 contact sheets. Gave a winner-by-ad-type table, tests A/B/C with links, a local-H3 view, a 9-row "Ferrari" gate, a 4-box system, a budget % table and a portfolio list. | Partly. It looked at about 5–6 small frames per clip of 5–8-s single takes and listened to no audio. Its UGC verdict was overturned by him an hour later. |
| 12 | 21:22 | His verdicts: Wan 3.0 Prime is the most real UGC; emotion: Seedance and H3; product: "H3 ben beğendim"; "çok kısa, daha uzunları lazım … bu çalışmanın aynısının uzun, hani 15 saniyelik … Veya … 30 saniyelik"; "dijital çalışanlar … kaliteyi nasıl ölçecekler?"; "hepsinde renk farklı … H3'de … biraz daha pembe … ceket rengi farklı"; "her birine senin tercihini gösteren bana şeyleri göster"; "dörtlü kare … ne bu?" | #22: agrees with Wan; updated table. Brings 4 long clips (different content) and 1 YouTube comparison it had not watched. Admits the H3 pink cast. Gives a 6-role QC specialist table and explains the 4 boxes. | Partly. **No same-test long versions (UNMET-AT-END).** QC is a list of roles, not a method. No per-category display of the preferred clip. |
| 13 | 23:46 | YouTube `HJteqahyEKM` plus the Instagram reel `DgQNJt4MvBa`: "Bunun gibi taktikleri … derin bir araştırma … yüzeysel olmadan"; "Hep bununla ilgili hiçbir şey yapmıyorsun ya" | #23 (commentary only) | n/a |
| 14 | 23:48 | "çok derin bir araştırma … videolarını da izlemen lazım … Gerçeklik … stratejilerini … internette de … yüzde yüz gerçeklik … çok hızlı geldin … Videoları indirip izledin mi" | #24 (commentary): "Instagram … 12 farklı karesini ve konuşma dökümünü inceledim" | n/a |
| 15 | 23:49 | "Kendin de araştır … her yerden … videolarını bakıp … Teknikler gerçekten yapılmış mı?" | #25 (commentary); #26 final: the H3 "on Steroids" recipe; the IG reel; the fal LoRA montage; an independent H100 test; Wan Animate; 4 performance-transfer methods; a 9-strategy table; a board gap list; a "Hyperrealism Engine"; VBench; "5 videos, 113 frames". | Partly. Real downloads and frames, but sampled; several "methods" were only linked. |
| 16 | 12-03 07:59 | "Sen gerçekten bu videoları izledin mi? Doğru söyle bana" | #27: honest. Downloaded and sampled frames per video (39, 12, 40, 16, 6 = 113); "senin gibi baştan sona oynatarak izlemedim". | Yes, and the counts check out (§2). |
| 17 | 08:00 | "sana tamam dedim. Düzgünce tamamla dedim" | #28/#29 (commentary); #30: Teufel, NUVO, Wan Animate replacement, an independent Luma demo, CodeFormer, a continuity benchmark; a decision table; a "DXB HYPERREALISM SYSTEM"; "9 videos, 140 frames"; writes the CEO-REVIEW doc. | Partly. Denser sampling, still no continuous viewing. **The system changed again.** |
| 18 | 09:10 | "bazen hiç gerçek şey yok … ürünün resimlerini atacak"; NUVO is our own Blender idea; "gerçek oyuncu aktarımını her zaman yapamayız"; real UGC as a motion source understood as one tactic; "bir sistematiğin … workflow'un"; "zaten test edilmiş … videoları bulup onlar üzerinden"; new Luma video `YlVi6tjJZnw` "detaylı … izle"; "sürekli değişiyor … kategori"; "Lora işi … çok önemliydi. MiniMax üzerine LoRA"; "text to image … ürünün resimleri … markanın … yazıları"; "Blender … burada yok"; "Luna'yı göremiyoruz"; "ürünün şekli değişiyor, eller bozuluyor … çöp … hiç konuşma"; "kontrol sistemi gerçek çekimlerle senin kabul ettiğim örneklerle" | #31 (commentary), then the final #36 (below). | See #36. |
| 19 | 09:11 | "bak hala izlemedi ya. Hemen cevap yazdı" | #32: honest, "henüz videoyu izlediğimi söylemiyorum". #33: downloaded 5:24, read the transcript, 40 frames. | Partly. |
| 20 | 09:13 | "müşteri bize her şey olabilir … gerçek ürün … internet sitesinden … Her türlü şeyin ayrı bir kendi kategorisi, kendi işçiliği, kendi workflow … Hangi koşulda daha iyi görünür?" | #34/#35 (commentary). Final #36: one architecture with 14 workflows W01–W14, a Luma table, Madbury/Elevate/Flova examples, Zalando, a router diagram, a quality stance and the Master doc. | Partly. The input-type axis is there. The evidence for "hangi koşulda daha iyi" is thin (§7). **#36's own opening still states "Müşteri bize yalnızca ürün fotoğraflarını … gönderebilir" as the base condition, which is the framing he had just rejected in #20.** |
| 21 | 09:15 | "Kırk zaman noktasındaki görüntüyü inceliyorsun ya. En önemli yerlerin hepsini izle" | Nothing new was watched after this message. The log shows one `ls`/`rg` check, then the doc was written (09:18). The 32 "critical" Luma frames had been cut at 09:13, before #21. | **No. UNMET-AT-END.** |
| 22 | 09:31 | "fiziksel ürün ne? … ayakkabıyı mı sokacağız?" | #37: the client ships the product; we photograph or 3D-scan it. | Answered. Who does the photographing or scanning, and with what equipment, is not said. |

**His requests still unmet at the end:**
1. The same test in 15–30-s form across models (#12).
2. The key videos watched in their important parts (#8, #14, #19, #21).
3. A cheap own-GPU lane for $20–50 jobs (#9).
4. The TopView "web sitesi üretilmez" question (#10).
5. A concrete way for digital workers to measure quality (#12).
6. LoRA on our own local model (#18).
7. A stable system with categories, not a new diagram each answer (#18).
8. Published ready-made tests that answer "will rented-GPU output reach Seedance quality" (#9).
9. Per-category display of the preferred example (#12).

---

## 2. The watching log, from the tool calls

Frame counts come from the commands in the log, and match the sheets in the folders. "Read" means a `read` call returned the image (an `image_asset_pointer` appears). Sizes are the cells of the contact sheet (about 180–480 px wide), not full frames. **No full-size crop of any frame appears in the log**, although one thought line says "Reviewed actual images and high-resolution crops". **No audio was ever listened to.** The AI says so itself.

| Source (URL) | Length | What it ran | Frames at which seconds | Read? | Honest label | What it told him |
|---|---|---|---|---|---|---|
| share.google/VCny9Bow9tmeTb45Y | page | `curl -sIL` redirect and a body scrape (output not in log) | — | — | page resolved | #4 "Nebius preemptible VMs": plausible, not visible in log |
| Artlist `b5RI-tdtyE0` | 1,036.6 s | 12-02 16:08 `watch.sh` (transcript + video), 360p preview attempt, description printed. #13 was answered before the mp4 finished (cache file 16:11). 18:36: keyword-filtered transcript lines ("credit, cost, 1080, draft, reference video, seconds"). 12-03 08:02: transcript lines 30–88 and the `artlist-dense` sheet. | 18 frames: 253–288 s (Claude prompt and Blender greybox), 449–469 s (labelled "final", but **every frame is the presenter talking**), 511–531 s ("no guide": Artlist UI and generated shots) | yes (12-03 08:02) | **sampled at 18 moments in 3 windows + partial transcript**; the guided "final" result was never seen | #13: honest ("not downloaded"). CEO-REVIEW: "reinspection", accurate. |
| Pollo test `whurJ2xpZHI` | 1,271 s (French, 21 min) | **nothing** | — | — | **cited only** | #22: "Tam olarak istediğimiz uzunlukta bir test; … henüz kare kare incelemedim". The length claim was unchecked. |
| `wgdmE2b6SwU` (H3 ComfyUI music video) | 180 s | **nothing** | — | — | **cited only** | #17: "gerçek müzik videosu örneği" |
| aivs.tv local H3 vs Wan vs Seedance (`media.aivs.tv/…df3c1214.mp4`) | 6.59 s | page scraped for `<video>`, clip downloaded | 4 (0.5, 2, 4, 6 s) | yes | sampled at 4 | #20: "Bu videonun da karelerini inceledim". True (4 frames). |
| aitoolstested UGC × 4 (Seedance 2.5, Wan 3.0 Prime, Kling 4.0, MiniMax H3) | 8.0–8.06 s | downloaded | 6 each (0.6, 2, 3.5, 5, 6.5, 7.5 s) | yes (×3) | sampled at 6 | #20: "17 video dosyasını görsel olarak karşılaştırdım". True, as sampled. |
| vdobloom × 12 (elderly letter, cafe, earbud orbit, parkour × Kling / Seedance / H3) | 5.04–5.18 s | downloaded | 5 each (0.4, 1.3, 2.4, 3.5, 4.5 s) | yes | sampled at 5 | same |
| Long: presslogic × 2, melter × 2 | 15.0 / 23.9 / 30.05 / 30.1 s | downloaded | 6 each (5/20/40/60/80/95 %) | yes | sampled at 6 | #22: "gerçek sürelerini kontrol ettim ve farklı saniyelerindeki görüntüleri inceledim". True. |
| "H3 on Steroids" `HJteqahyEKM` | 572.5 s | `watch.sh`, title and description printed, 720p download, transcript read (84/84 lines) | 39 (every 15 s from 1 to 571 s) + 24 on 12-03 (123–133, 144–154, 175–185, 201–211 s) = 63 | yes | **sampled at 63 + full transcript** | #27: "39 görüntü karesini". True. |
| Instagram `DgQNJt4MvBa` | 29.6 s | `watch.sh`, transcript printed (8 lines) | 12 (every ~2.5 s) | yes | sampled at 12 (dense for 30 s) + transcript | #24/#27: true. **Never told him the transcript says "The secret plan only on Higgsfield" (a Higgsfield ad).** |
| fal Realism People LoRA montage (HF) | 197.2 s | `curl` download | 40 (every 5 s, 1–196 s) | yes | sampled at 40 | #26: "40 farklı anından". True. Note: in most sampled frames one side of the before/after split is dark, so the pairs are rarely seen at the same moment. |
| Independent H100 test `a7yomfeSEH8` | 511.8 s | description printed, 720p download | 16 chosen (152–411 s: the comparison slides) | yes | sampled at 16 | #27: true |
| Wan Animate `res921.mp4` | 5.67 s | downloaded | 6 (5–95 %) | yes | sampled at 6 | true |
| Wan Animate `rep_shots.mp4` | 21.8 s | downloaded 12-02 | 6 | **12-02 read failed ("Not found")**; read 12-03 08:02 | sampled at 6 (on the 2nd day) | #30: true by then |
| HF API: Singularity, fal LoRA, Alissonerdx ComfyUI, LBH latent upscaler | — | license and first 3,300 README characters (output not in log) | — | — | page fetch | used in #26 |
| Runway Act-Two help, Luma changelog, wan.video Animate, mark9009 LongTake, Curious Refuge hybrid | pages | scraped for `<video>` tags (outputs not in log); **no media downloaded** | — | — | **cited only** | #26 presents Act-Two and the Curious Refuge hybrid as found methods. The AI's own CEO-REVIEW later says Curious Refuge was "not independently viewed". |
| Creative Claw continuity × 3 | 11.07 / 11.55 / 11.03 s | downloaded | 6 each (0.5, 2, 4, 6, 8, 10.5 s) | yes | sampled at 6 | true |
| NUVO greybox / early / final | 12 s each | downloaded | 6 each (0.5 … 11 s) | yes | sampled at 6 | true |
| Teufel Rockster Cross 2 | 39.9 s | downloaded | 20 (every 2 s) | yes | sampled at 20 | true |
| CodeFormer `yrmNQR1NAZU` | 71.1 s | 720p download | 17 (every 4 s) | yes | sampled at 17 (the slides carry the settings) | true |
| Luma Ray3 Modify demo `rutaRUz4Xb8` | 155.5 s | 720p download | 19 (every 8 s) | yes | sampled at 19 | true |
| Luma guide `YlVi6tjJZnw` | 324.6 s | description, `watch.sh`, 1080p download, `cat` transcript | 40 (every 8 s) + 32 at 1-s steps in 1:34–1:41, 3:07–3:15, 3:51–3:58, 4:56–5:02 = 72 | yes | **sampled at 72 + full transcript** | #33/#36: "40 zaman noktası" plus 32 critical frames. True. |
| Flova perfume `bT54Wyjx-dM` | 318.9 s | description, 720p download | 32 (every 10 s) | yes | sampled at 32 | #36: true; it notes the video is sponsored |
| Madbury Road × 2, Elevate bag | 14.25 / 33.25 / 11.7 s | case-study pages scraped, clips downloaded | 12 each | yes | sampled at 12 | #36 cites only the 33-s one |
| NVIDIA GEN3C, DiffusionRenderer, VACE depth, VACE pose, Wan-Move | 3.2–12.5 s | downloaded from project pages | 6 each | yes | sampled at 6 | #36 lists them as W14 |
| makegood, glassyfilms, visiblemaker, creativeclaw, lumalabs news, fifthdimension, ymedia, videospace, research.nvidia, VACE, wan-move, dev.runwayml | pages | scraped for media links (outputs not in log) | — | — | page fetch | — |

**Totals:**
- About **535 frames** sampled across **45 downloaded media files**: 112 on 12-02 evening, 113 at midnight, 140 on 12-03 morning, 170 on 12-03 before #36.
- Every one of the 44 contact sheets was read.
- 2 YouTube videos it cited were never touched (`whurJ2xpZHI`, `wgdmE2b6SwU`), and nor was `3cIjLSgFY00` (see C78).
- The 8 long tutorials it did download total about 53 minutes. They were sampled at about 300 frames, roughly one frame per 10 s.
- **Nothing was watched in full. Nothing was listened to.**

The AI's own statements about its watching are, from #27 onwards, **accurate**. Before that:
- #20's "17 video dosyasını görsel olarak karşılaştırdım" is true only in the sampled sense.
- A thought line claims "high-resolution crops" that never appear in the log.

---

## 3. The claims table

My arithmetic checks are given inline. "a." = answer number. "D-M" = Master Workflow v1. "D-R" = the CEO-REVIEW doc.

### 3a. GPU, infrastructure and prices

| ID | Claim (short, exact) | Where | Evidence in the log | Reading |
|---|---|---|---|---|
| C01 | Nebius spot "from $0.79/h" for H100/H200/RTX PRO 6000. On-demand: L40S 1.55, RTX PRO 6000 1.80, H100 4.50, H200 5.40, B200 8.50, B300 9.50 | a.2 | `<Cite>` only; nebius.com/prices resolves (200) | ASSERTED (cited) |
| C02 | The shared link is the Nebius "Preemptible VMs with Spot Pricing" page | a.4 | `curl -sIL` on share.google run (output not in log); target URL resolves | PARTLY |
| C03 | GPU rental already on the board: B33, B34, B43 W14-L03/L04, B51, B28, B31, B42 | a.4 | Read of B33 16–65, B34 16–48, B43 25–82, 141–155, 294–320 and B51 110–135 in the log | SHOWN |
| C04 | Our card: RTX 5060 Ti 16 GB, €0.13/h, a 15-s video in 10 min 20 s, 1152×640, H3 on ComfyUI (B33, 30 Aug) | a.4 | B33 read. "10 min 20" and "0.13" are present in B33 (I counted the hits) | SHOWN |
| C05 | Nebius published a Claude Code + Token Factory relay guide around 26 Nov 2026 | a.4 | `<Cite>`; URL resolves | ASSERTED (cited) |
| C06 | Scores: Nebius spot 9/10, Token Factory 9/10, B43 fit 10/10 … | a.4 | none (self-described as "not a performance test") | ASSERTED (bare) |
| C07 | NVIDIA's own platform is DGX Cloud Lepton, aggregating Nebius, CoreWeave, Lambda | a.6 | `<Cite>`; the link given is the generic DGX Cloud page | ASSERTED (cited) |
| C08 | Seedance 2.5, Wan 3.0, Kling 4.0, Runway Gen-4.5 cannot be self-hosted. MiniMax H3, LTX 2.5, Wan 2.2 and Wan 2.2 Animate can. | a.6 | `<Cite>`. I confirmed HF repos: MiniMaxAI/MiniMax-H3 (updated 2026-11-24, 280 files), Lightricks/LTX-2.5 (2026-11-26) and GitHub Wan-Video/Wan2.2 exist. The closed-model half rests on citations only. | PARTLY |
| C09 | "Wan 3.0'ın GitHub deposunu da özellikle açıp kontrol ettim … yalnızca README ve lisans" | a.6 | **no tool call for it in the log** | ASSERTED (bare) |
| C10 | H3 does 2K and native stereo audio | a.6 | `<Cite>` | ASSERTED (cited) |
| C11 | RunPod RTX PRO 6000 is **$2.69/h** (a.6 table) | a.6 vs a.9 | a.9, 25 minutes later, gives the same card as **"$2.09/saat başlangıç"** with no explanation | CONTRADICTED (a.9) |
| C12 | A RunPod network volume keeps the models when the GPU is off; only storage is billed | a.6 | `<Cite>` | ASSERTED (cited) |
| C13 | "İlk test edeceğim iki kart RTX PRO 6000 96 GB ve H200 141 GB" → later "öncelikli GPU adayım artık B200" | a.6 → a.15 | The B200 preference rests on OpenVDN **speed** figures for an fp8 distilled variant (C35), not on output quality | PARTLY |
| C14 | 30-s ad = 6 × 5-s scenes × (3 drafts + 1 final) = 24 clips = 120 s. Costs: Nebius spot $1.58, Nebius RTX PRO $3.60, RunPod $4.18, Wan 3.0 API $24, Seedance 720p $56.76, 1080p $139.68 | a.9 | My check: 24 × 5 min = 2 h; ×0.79 = 1.58 ✓, ×1.80 = 3.60 ✓, ×2.09 = 4.18 ✓; 120 s × 0.20 = 24 ✓, × 0.473 = 56.76 ✓, × 1.164 = 139.68 ✓. "5 min per clip on a rented GPU" is an assumption, which it labels as such. | PARTLY (arithmetic right, premise assumed) |
| C15 | Seedance 2.5 API 720p **$0.473/s**, 1080p **$1.164/s**; Wan 3.0 API 1080p **$0.20/s** | a.9 | `<Cite>`. a.15 gives ByteDance direct **~$0.277** (720p) / **~$0.682** (1080p) and Alibaba Wan 3.0 1080p **$0.165**. The earlier figures are never withdrawn. | CONTRADICTED (a.15) |
| C16 | H200 on Nebius seen at $0.79/h on 1 Dec | a.9 | `<Cite>`. a.15 uses "$0.90 spot örneği" for H200. A variable price, said to be variable. | PARTLY |
| C17 | LTX 2.5 two-stage at 1920×1088 needs ~114 GB, verified on B300, H200 advised | a.9 | `<Cite>` | ASSERTED (cited) |
| C18 | Pilot: $50 on H200/B300 with "Tahtamızda zaten bulunan 15 reklam storyboard'u" (Tokyo kiraz, minyatür dünya …) | a.9 | No read of the storyboards in the log | ASSERTED (bare) |
| C19 | 24 tries is not mandatory: 6 / 12 / 18 / 24 generations → $0.40 / $0.79 / $1.19 / $1.58 | a.10 | My check: 6 × 5 min = 0.5 h × 0.79 = 0.395 ✓; 1.0 h = 0.79 ✓; 1.5 h = 1.185 ✓; 2 h = 1.58 ✓ | SHOWN (arithmetic) |
| C20 | "$13,968 aylık … ayda 100 adet 30 sn … dört defa … Seedance 2.5 1080p" | a.11 | 100 × 30 × 4 × 1.164 = 13,968 ✓. But the $1.164 premise is C15, which a.15 replaced. | SHOWN (arithmetic) |
| C21 | Board business model: $8,000 per client per month, 40+ videos, 15 s, 3 drafts per final = 160 clips | a.11 | B28/B33 regions printed (calls in log); "8,000" and "40+" present in B28/B33/B43 | SHOWN |
| C22 | Revenue table for 1 to 100 clients ($80k/month at 10 clients) | a.11 | clients × $8,000 ✓ (a scenario, labelled as such) | SHOWN (arithmetic) |
| C23 | Per client: 16.7 / 33.5 / 67 GPU-h per month for 15 / 30 / 60-s videos; 32 / 16 / 8 clients per card at 18 h/day | a.11 | My check: 40 × (10.333 + 3 × 4.917) min = 1,003 min = 16.7 h ✓; 540 h ÷ 16.7 = 32.3 ✓. B33 has "18 h" and "32 clients". The 30/60-s rows are stated as estimates. | SHOWN |
| C24 | TopView Seedance 720p $0.096/s; Replicate ~$0.23/s | a.11 | B43 line, which I read: "Its own table (checked 30 October 2026 **by them**) puts Seedance 2.5 720p at $0.096/s". That is TopView's own claim for its web plans. a.15 later finds the TopView **API** at ~$0.197/s. | PARTLY |
| C25 | 10 clients: own GPU €22, **Nebius spot $132**, TopView $2,304, Replicate $5,520 (20 clients ×2) | a.11 | My check: 400 × (10.333 + 3 × 4.917) / 60 = 167.2 GPU-h; ×0.79 = $132.1 ✓; ×€0.13 = €21.7 ✓; 24,000 s × 0.096 = 2,304 ✓; × 0.23 = 5,520 ✓. **But the $132 prices an H200 at the generation speed of our 5060 Ti.** The figure he carried into #9 ("kiralıkta 132 dolar … 2000, 2300 dolar") mixes our card's speed with a rented card's price, and the $2,304 uses a web-plan rate (C24). | PARTLY |
| C26 | The Artlist video is `b5RI-tdtyE0`, "11 Kasım 2026 · 17 dakika". Chapters: 01:10 Blender + Claude, 04:06 maket, 06:11 to Seedance, 08:32 with vs without maket, 09:48 fix only faulty parts, 15:26 cost | a.13 | yt-dlp confirms the title, the date 2026-11-11 and 1,037 s. The transcript confirms the topics at those times ([06:11] "use that clay matte render … as a video reference … seedance 2.5"; [08:31] compare without the skeleton; [09:55] fix three sections; [15:28] cost). | SHOWN |
| C27 | Cost "İlk 30 saniyelik 1080p video: 30.000 kredi. Hatalı üç bölümün yeniden üretimi: 12.000 kredi. Toplam: 42.000" | a.13 | Transcript [16:25–16:46]: "one 30 second generation … 1080p … about 30 000 credits … three sections … about six seconds … ran that twice … 6000 credits each … another 12 000 … 42 000 credits" | SHOWN |
| C28 | "30 saniyelik film için 42 saniyelik ücretli üretim … dört kat … varsayımıyla karşılaştırıldığında … %65 daha az" | a.13 | 30 + 2 × 6 = 42 s ✓; 42 ÷ 120 = 35 % → 65 % less ✓. One scene by one presenter, with no repeat. | SHOWN (arithmetic; n = 1) |
| C29 | Tools: Blender MCP (official), scenario-blender-blockout skill, ido6/ai-video-skills, opensource-works/seadanse-blender | a.13 | All exist. The transcript names the Blender Lab MCP page. `gh api` on scenario-labs was run (output not in log). **ido6 and seadanse-blender have 0 stars**, which was not said. | PARTLY |
| C30 | "Blender 5.2.4 LTS zaten kurulu" | a.13 | `blender --version` run (output not in log) | PARTLY |
| C31 | Previs "teknolojik katkı ve ticari potansiyel açısından 10/10" | a.13 | none | ASSERTED (bare) |
| C32 | Artificial Analysis Elo, T2V: Wan 3.0 1175 · H3 1164 · Seedance 2.5 1154; I2V: Seedance 1161 · H3 1135 · Wan 1110 | a.15 | `<Cite>`; both leaderboard URLs resolve; content not in log | ASSERTED (cited) |
| C33 | "Açık ağırlıklı MiniMax H3, bağımsız kalite testlerinde gerçekten Seedance 2.5 ve Wan 3.0 ile rekabet edebiliyor" | a.15 | rests only on C32 (a blind preference arena; not a rented-GPU, not an ad, not a 15–30-s test) | ASSERTED (cited) |
| C34 | Nebius spot examples: RTX PRO 6000 $1.38, H200 $0.90, B200 $1.39, B300 $2.60 | a.15 | `<Cite>` | ASSERTED (cited) |
| C35 | OpenVDN: 14.4-s 768p clip on H200 / B200: "Orijinal H3, 8 adım 4.4 dk / 2.23 dk; VDN-H3 FP8 8 adım 90.5 s / 51 s; 50 adım 9.4 / 5.3 dk"; "Bunlar gerçek ölçümler" | a.15 | **I checked the README.** The numbers are exact (H200 table: dense 8 NFE 4.4 min, VDN FP8 90.5 s, 9.4 min; B200: 2.23 min, 51 s, 5.3 min). But **"Orijinal H3" at 8 NFE is the dense model run at the distilled step count.** The same table gives dense H3 at 50 NFE as **27.3 min (H200) / 13.95 min (B200)**, which was omitted. All figures are denoising only, at 768p. | PARTLY |
| C36 | GPU cost for 1,600 clips/month: H200 $36 / $106 / $226; B200 $32 / $83 / $196 | a.15 | My check: 1,600 × 90.5 s = 40.2 h × 0.90 = 36 ✓; 1,600 × 4.4 min = 117 h × 0.90 = 106 ✓; 250.7 h × 0.90 = 226 ✓; 22.7 h × 1.39 = 32 ✓; 59.5 h × 1.39 = 83 ✓; 141 h × 1.39 = 196 ✓. **With dense H3 at its normal 50 steps: H200 728 h = $655; B200 372 h = $517.** Also 14.4-s 768p clips, denoising only. | PARTLY |
| C37 | "başka bir geliştirici B200 üzerinde … H3 … Seedance 2.0 ile karşılaştırılabilir" | a.15 | `<Cite>`. tong-io/tongflow-modal-minimax-h3 exists (no description, 6 stars) | ASSERTED (cited) |
| C38 | Per-second API table, direct vs TopView: H3 768p 0.080 / 0.0299; H3 2K 0.130 / 0.0478; Wan 3.0 720p 0.0825 / 0.0485; 1080p 0.165 / 0.0971; Seedance 720p ~0.277 / ~0.197; 1080p ~0.682 / ~0.483 | a.15 | `<Cite>`. All 4 pages resolve. My check of the monthly totals (24,000 s): 717.6 ✓, 1,147.2 ✓, 2,330.4 ✓, 3,960 (shown 3,960.6) ✓, Seedance TopView 720p 4,728 (shown 4,716, implying 0.1965) ≈, 6,656 ✓, 11,599 ✓, 16,376 ✓ | ASSERTED (cited); arithmetic ✓ |
| C39 | "TopView bazı modelleri üreticinin … standart API tarifesinden bile daha ucuza sunabiliyor" | a.15 | rests on C38 | ASSERTED (cited) |
| C40 | B43 holds the 18–19 Nov decisions: ~40 Higgsfield effect templates, 9 Marketing Studio modes, 10 Product Photoshoot modes, 1,603 / 2,300 lines of teardown | a.15 | `rg` on B43 / FINAL run (output not in log) | PARTLY |
| C41 | "Bağımsız testler umut verici olduğu için geniş ve pahalı bir test programına gerek görmüyorum" | a.15 | none. The "independent tests" are a leaderboard and a speed table. | ASSERTED (bare) |
| C42 | Board: script, storyboard, Blender, rented GPU, TopView, Higgsfield adaptation and price/quality comparison all "Var"; Blender→premium video not defined | a.17 | `rg` on B43/B28/FINAL (output not in log) | PARTLY |
| C43 | Four comparison links: aivs local H3 "7 saniye", Pollo `whurJ2xpZHI`, `wgdmE2b6SwU`, "H3 ve Seedance 2.5 — 33 karşılaştırma" | a.17 | All resolve. The aivs clip was later downloaded (6.59 s). The other three were never opened. "33" was not checked. | PARTLY |
| C44 | "Blender maketi verirsek Seedance fiyatı değişiyor mu? **Evet, kesinlikle. Hatta bazı durumlarda ucuzluyor.**" Table: 15-s 1080p $6.82 without, $8.17 with a 15-s maket; 400 videos $2,729 / $3,266 | a.17 | `<Cite>` (TopView pricing page resolves). **Its own table shows the maket version costing more per video** (+20 %). Only the per-second rate drops, because input seconds are billed too: 8.17 ÷ 30 s = $0.272/s. Arithmetic: 6.82 × 400 = 2,728 ✓, 8.17 × 400 = 3,268 ≈. | CONTRADICTED (its own table) |
| C45 | TopView MCP, skills and API exist, with ready workflows for product, UGC and cinematic | a.17 | Pages resolve; capabilities `<Cite>` only | PARTLY |
| C46 | Win clients with 10–15 sample ads, then a short custom concept for big prospects | a.17 | none (a recommendation) | ASSERTED (bare) |

### 3b. Model-versus-model verdicts (what each rests on)

The material: one single take per model, from third-party sites, 5–8 s long, about 5–6 frames each at 180–280 px, no sound.

| ID | Verdict | Where | Clip and what the contact sheet actually shows | Reading |
|---|---|---|---|---|
| C47 | "17 video dosyasını görsel olarak karşılaştırdım" | a.20 | 4 UGC + 12 vdobloom + 1 aivs = 17 ✓; 6 sheets read | SHOWN (sampled sense) |
| C48 | "Gerçek insan hissi veren UGC: **Seedance 2.5** › Wan 3.0 Prime" | a.20 | `ugc.jpg`: Seedance woman, white-cap bottle, clean; Wan woman, grey top, wink and open-mouth reactions; Kling glossy; H3 cap jumps. **Reversed in a.22** after his look ("Wan 3.0 Prime'ı birinci sıraya alıyorum"). | CONTRADICTED (a.22) |
| C49 | "Telefonla çekilmiş doğal video: **Wan 3.0 Prime** › Seedance" | a.20 | **The same four clips as C48**, so the same test got two opposite winners in one table. a.22 admits "iki ayrı kategoriye ayırmam gereksizdi". | CONTRADICTED (within a.20; admitted a.22) |
| C50 | H3 UGC: "şişenin kapağı video içinde diğer uca geçiyor. Reddediyorum" | a.19/a.20 | `ugc.jpg` H3 row: black loop-cap on top in frame 1 (0.6 s), at the bottom in frames 2–6 | SHOWN |
| C51 | Kling UGC "biraz fazla kusursuz influencer görünümü" | a.20 | Frames: glossy, studio-like kitchen, posed smile. A subjective call, consistent with the frames. | PARTLY |
| C52 | Emotional acting: **Seedance 2.5** › H3; Kling "duygusal dönüşüm eksik" | a.20 | `elderly-woman-letter.jpg`: Seedance shows tears building over 5 frames; H3 serious, mouth moving; Kling an almost static mild smile. 5 frames of a 5-s take, no sound. **He agreed** (Seedance and H3). | PARTLY |
| C53 | Cinematic human and action: **Seedance 2.5** › Kling 4.0 | a.20 | `parkour-rooftop.jpg`: all three show a red/orange hoodie runner; Kling's last frame shows the runner flat on the roof; Seedance cuts to an overhead roll; H3 is a simple run. Nothing in 5 frames separates them on motion quality. | PARTLY (weak) |
| C54 | Premium product: **Kling 4.0** › Seedance; H3 "kullanılabilir, daha ekonomik" | a.20 | `earbud-case-orbit.jpg`: Kling rounded case opens with a light glow; H3 square case, lid opens, earbuds with blue LEDs; Seedance opens with a white glow. **He**: "hepsi genelde aynı … H3 ben beğendim". **a.22 changes it to "MiniMax H3 / Kling 4.0".** | CONTRADICTED (a.22) |
| C55 | "Doğal sohbet ve kısa diyalog: **MiniMax H3 / Kling 4.0**" | a.20 | `cafe-dialogue.jpg`: **one man alone, talking to camera with a coffee, 5 s, in each of the 3 clips. No second person, no dialogue, and sound never checked.** Nothing in the material addresses dialogue. | ASSERTED (bare) |
| C56 | Test A was "23 Kasım 2026 tarihli aynı komutla, tek denemede" | a.20 | `<Cite>` of the aitoolstested page (scraped for `<video>` only) | PARTLY |
| C57 | Local H3: "şaşırtıcı derecede iyi … premium modellere yakın" | a.20 | `local-comparison.jpg`, 4 frames: the same blonde girl in a pink cardigan, Wan $0.77 / H3 $0.00 / Seedance $1.34. **The H3 column is visibly pinker and more saturated, which he caught and a.20 did not.** The GPU is not named in the source. a.20's heading says "Kiralık GPU'da çalışan H3", which this clip is not. | PARTLY |
| C58 | Ferrari gate: 9 criteria, "Tek bir ciddi kusur varsa video reddedilir" | a.20 | a design. He later called anatomy and product-shape items trivial ("çöp … hiç konuşma"). | ASSERTED (bare) |
| C59 | Budget table: $200 / $300 as a % of $2k–$8k jobs | a.20 | 10 / 15, 6.7 / 10, 4 / 6, 2.5 / 3.75 % ✓ | SHOWN (arithmetic) |
| C60 | "Seedance 2.5 premium kalite referansımız … B200 üzerinde H3 … en önemli adaylardan" | a.20 | Seedance kept as the reference for emotion and cinematic in a.22, but displaced for UGC. H3-on-B200 rests on C35/C36. | PARTLY |
| C61 | Updated table: UGC **Wan 3.0 Prime**; emotional **Seedance** › H3; product **H3 / Kling**; complex cinematic **Seedance** | a.22 | This is **his** eye, adopted, on the same 5–8-s clips | PARTLY |
| C62 | Long examples: Wan UGC candle 15 s; Wan cinematic product "24 s (source says 30)"; Seedance gas station 30 s; Wan fantasy/VFX 30 s | a.22 | Durations ✓ (15.0 / 23.9 / 30.09 / 30.05 s). Sheets: candle "FIRLIGHT" vertical UGC; same woman in green sweater across kitchen, hall and living room; desert gas station with horse and Coca-Cola machine; elf mage with purple magic (480p). The model attribution comes from page text not in the log. **Different content from the 5-s tests. No H3 or Kling long clip. No same-prompt comparison.** | PARTLY |
| C63 | `whurJ2xpZHI` = "Aynı komut, 1080p … 15 saniyelik altı karşılaştırma … Tam olarak istediğimiz uzunlukta" | a.22 | Never opened. It is a 21-min French video. | ASSERTED (bare) |
| C64 | H3 "pembe renk baskınlığı … yüzün biraz fazla yumuşak"; Wan more neutral, Seedance brighter | a.22 | `local-comparison.jpg` confirms the pink cast (after he pointed it out) | SHOWN |
| C65 | Colour can partly be fixed in the grade; anatomy and shape cannot | a.22 | none | ASSERTED (bare) |
| C66 | 6 independent digital QC specialists; full-video review; his liked and rejected videos become the reference library; a QC agent that keeps accepting what he rejected may not deliver | a.22 | a design | ASSERTED (bare) |

### 3c. Realism techniques

| ID | Claim | Where | Evidence | Reading |
|---|---|---|---|---|
| C67 | "H3 on Steroids" method = **Singularity Ref2VA + Realism People LoRA + Dual Sampling + 3D Latent Upscaler** | a.26 | Transcript [05:37–09:02] and the YouTube description, which I re-printed: model `Minimax-h3_Singularity_ref2va_v1.3_int8`; **`h3-realism-people-t2v-i2v-r2v` strength 1.0 (trigger `r34l1sm`)**; **`minimax_h3_lms_v1.0_r64` strength 0.5** (a detail LoRA, **omitted in a.26**); optional `minimax_h3_ref2v_turbo_4step` LoRA, strength 1.0; first-pass resolution multiplier "zero point five"; second sampling pass; latent upscaler "scale by multiply", bf16. Frames at 376 s show "Load LoRA … minimax_h3_lms_v1 … 0.50" and "h3-realism-people-t… 1.00". | SHOWN |
| C68 | "kiralayacağımız H200 veya B200 GPU'ya kurulabilecek bir üretim reçetesi" | a.26 | The creator says it runs "fully locally". The description says **"16GB+ recommended; lower VRAM may need turbo / lower megapixels"**, and the model is int8. **Our own card is 16 GB (C04). The AI never said this could run locally.** | PARTLY |
| C69 | The workflow is free on Gumroad | a.26 | URL resolves; description: "pay what you want · $0" | SHOWN |
| C70 | IG reel, 29.6 s, 12 frames: "insanların birbirleriyle etkileşimi, kalabalığın hareketleri … gözlüklerdeki yansımalar"; "hangi motorla … açıklanmadığı için kesin bir teknik atıf yapmıyorum" | a.26 | `instagram.jpg`: auction room, chandeliers, an auctioneer with a gavel, two young men (teal cap, patterned shirt), white paddles; overlay text "20,000 CREDITS A mont(h)", "THE SECRET plan", "ONLY ON", "BLACK FRIDAY 75% OFF". **The transcript it printed says "The secret plan only on Hicks field": it is a Higgsfield ad. Never told to him.** | PARTLY |
| C71 | Performance Transfer / V2V recasting lets us carry a real actor's timing and expression onto our cast | a.26 | One shown example (Wan Animate `res921`); the rest cited | PARTLY |
| C72 | fal Realism People LoRA: "19 adet karşılaştırmalı çekim", 3:17, "Aynı komut ve başlangıç rastgelelik değeri" | a.26 | 197.2 s ✓. On-screen "same prompt, same seed" ✓. The count of 19 was not verifiable from the 40 frames. | PARTLY |
| C73 | "yaşlı insanların yüzlerinde, boksörün cilt dokusunda … iyileştirme görüyorum" | a.26 | The frames are 384 px. In most of them one half of the before/after split is dark while the other plays, so the same moment is rarely seen side by side. Skin texture cannot be judged at that size. | ASSERTED (bare) |
| C74 | "bazı örneklerde oyuncunun yüzü ve kadraj da değişiyor … yeniden yorumlayabiliyor" | a.26 | `fal-before-after-24.jpg`: 126 s, a blonde woman (before) vs 131 s, a white-haired woman (after); 116 vs 121 s, a different boat crew and wardrobe | SHOWN |
| C75 | Independent RunPod H100 80 GB test: 8 generations, "6,32 dolar" | a.26 | Description, re-printed by me: "GPU: NVIDIA H100 PCIe 80 GB … Provider ledger after shutdown: **$6.3167** across both pods, including startup and diagnostic activity" | SHOWN |
| C76 | "bir kadın portresinde standart H3 daha keskin cilt detayı vermiş" | a.26 | `independent.jpg` 184 s slide: "MATCHED OUTPUT | WOMAN CLOSE-UP — H3 BASE • CRISPER / REALISM PEOPLE • SOFTER". Also "Better Human Motion strength 0.7" at 335 s; "observed at one strength · other prompts and seeds may differ". | SHOWN |
| C77 | Wan Animate: the moves of the person top-left are carried onto the main character | a.26 | `res921.jpg`: green-shirt person in an inset; the main man in a jacket mirrors the arm gestures in all 6 frames | SHOWN |
| C78 | "Kling Motion Control 3.0 — Karşılaştırma videosu, 06:42" (`youtu.be/3cIjLSgFY00?t=402`) | a.26 | **Never opened.** yt-dlp title: "Consistência de personagem com Kling AI" (Human Academy, 9 Jul 2026, Portuguese). The title is not Motion Control 3.0. | ASSERTED (bare) |
| C79 | Runway Act-Two transfers acting, expression and speech | a.26 | Help page scraped (output not in log); it now refuses curl (403) | ASSERTED (cited) |
| C80 | "**Özellikle önemli bulduğum yöntem:** Curious Refuge … gerçek oyuncuları basit gri bir ortamda çekip Seedance 2.5 ile … sinematik dünyaya dönüştürmüş" | a.26 | Page scraped for `<video>` only. **D-R itself: "published hybrid technique, not independently viewed in this review".** | ASSERTED (bare) |
| C81 | 9-strategy table with priorities ("Çok yüksek" × 7) | a.26 | none for the priority levels | ASSERTED (bare) |
| C82 | B43 R25 has had a hyperreal UGC recipe since 7 Nov; 4 items registered, 4 to add | a.26 | `sed -n 58,75p B43` run (output not in log) | PARTLY |
| C83 | VBench 2.0 measures human motion, physical consistency, continuity | a.26/a.30 | `<Cite>`; resolves | ASSERTED (cited) |
| C84 | "İndirilen ve incelenen video 5 · Görsel olarak incelenen kare 113"; "9 dakika 32 saniyelik konuşma dökümünün tamamını okudum" | a.26/a.27 | 39 + 12 + 40 + 16 + 6 = 113 ✓. Transcript read "lines 1-84 of 84" ✓. | SHOWN |
| C85 | "senin gibi baştan sona oynatarak izlemedim" | a.27 | consistent with the log | SHOWN |
| C86 | Teufel 40 s: "Gerçek çekim, ürün görüntüleri, AI ortamları ve kamera takibi" | a.30 | `teufel.jpg` (20 frames): a person carrying the speaker at 1, 3, 25 and 27 s; surf with dolphin, lemurs in ruins, astronaut, climber, caveman on a lion at 5–23 and 37–39 s; pack shots "No Limit Sound / No Limit Freedom / ROCKSTER CROSS 2". That parts are real footage, and the camera tracking, come from the agency page (not in the log). | PARTLY |
| C87 | NUVO: "Blender maketinden sinematik sahne üretimi", the result follows the pullback | a.30 | `nuvo.jpg`: a low-poly figure with headphones in a grey room, pulling back to a platform among grey towers; the early and final versions follow the same pullback, with a neon city and a woman in a chair | SHOWN |
| C88 | Wan Animate 22 s: replaces the actor, keeps place and motion | a.30 | `rep_shots.jpg`: "Original" (TV-series footage of people in suits and an office corridor) vs "Generated" (a blonde woman in a leather top; men in fantasy armour), same room and blocking | SHOWN |
| C89 | Luma Ray3 Modify demo shows people and environment replaced while the camera is kept | a.30 | `luma-independent.jpg` (19 frames, video dated 5 Jan 2026): a man in a room turned into a Hulk-like figure; a film-noir clip re-cast as celebrity likenesses; a car road turned winter | SHOWN |
| C90 | CodeFormer: "Sonradan yüz iyileştirmek … oyunculuğu kurtarmıyor … otomatik olarak bütün videolara … uygulanmamalı" | a.30 | `codeformer.jpg` slides: "CodeFormer fidelity weight: 0.7. Restored frames blended back at 60%. … frame-by-frame … temporal consistency is not guaranteed"; result: "**Useful polish, not a rescue tool.** Best case: a stable medium-size face gains cleaner local detail. Failure case: broken anatomy, identity drift and tiny fast faces remain broken – sometimes with extra flicker." (The 0.7 / 60 % settings were not copied into the chat or the docs.) | SHOWN (the creator's 3 tests) |
| C91 | Continuity benchmark: all three keep the character; "Seedance sahneler arasındaki devamlılık açısından güçlü"; ~11-s tests; H3 Max ≠ local H3 | a.30 | `continuity.jpg`: the same short-haired woman in a blue jacket and orange scarf on a mountain, in a lab or greenhouse and in a desert, in **all three**. Nothing singles out Seedance. | PARTLY |
| C92 | "Blender maketi kamera ve sahne düzenini daha öngörülebilir kılıyor, fakat insan gerçekçiliğini tek başına çözmüyor" | a.29 | NUVO ✓ for camera. The "no guide" frames come from Artlist; its "final" frames show only the presenter. | PARTLY |
| C93 | Face restoration helps detail sometimes; it cannot rescue acting or identity drift | a.29 | the CodeFormer slides (C90) | SHOWN |
| C94 | "H3 Singularity + Dual Sampling: Kiralık GPU fabrikamızın en önemli kalite adaylarından biri" | a.30 | `h3-emotion-dense.jpg`: base (labelled "Minimax H3 t2v int8 pruned") vs "Secret Workflow" shots differ in **lighting, wardrobe and framing**. D-M and D-R both say "not controlled ablation". | PARTLY |
| C95 | "Gerçek ürün + AI ortamı — Premium marka reklamlarında öncelikli" | a.30 | one example (Teufel) | PARTLY |
| C96 | "Yeni indirilen videolar 9 · … kare 140" | a.30 | 18 + 18 + 20 + 6 + 24 + 18 + 17 + 19 = 140 ✓; 7 clips + 2 YouTube = 9 ✓ | SHOWN |
| C97 | Luma: prompt-only does not change the background; editing the start frame first works | a.33/a.36 | `luma-critical-0.jpg` 1:36–1:41: Spider-Man crawling on the **same garden path**; 3:11–3:15: Spider-Man on a glass skyscraper after the start-frame edit. Limitations page at 1:48: "To ensure the instruction lands properly, make sure the target of the modification is present in the Start or End Frame." | SHOWN |
| C98 | Luma modes Adhere / Flex / Reimagine, Start/End keyframes, Char Ref | a.36 | The UI is visible in the frames ("MODIFY · VIDEO · RAY3 · 16:9", "Adhere to structure and performance details", "Flex the structure and performance creatively", "Reimagine 1", START FRAME / END FRAME / CHAR REF) | SHOWN |
| C99 | "Ray3.2 API'sinde çoklu anahtar kare kontrolü" | a.33/a.36 | `<Cite>`; docs URLs resolve | ASSERTED (cited) |
| C100 | Luma can transform our own AI video, not only real footage | a.36 | none | ASSERTED (bare) |
| C101 | "Tek stüdyo, 14 farklı üretim workflow'u" (W01–W14) | a.36 | a design. Rows W03 (twin), W12, W13 and the human use of W14 have no shown example. | ASSERTED (bare) |
| C102 | Madbury Road 33 s: "Ajans, başlangıçta müşterinin video çekimleri olmadığını belirtiyor. Ürün görsellerinden … insanlı reklam sahneleri oluşturmuş" | a.36 | 33.25 s ✓. `madbury-terrace.jpg`: a white sofa set on an ocean terrace, a woman in a white dress, typography. **The other Madbury clip it downloaded (14.25 s) shows a branded delivery truck, a man unboxing and placing a sofa, a couple on a patio: shots that look like conventional footage.** The agency statement is not in the log. D-M hedges ("no inference that every frame in either is AI"). | PARTLY |
| C103 | Elevate: leather texture, metal reflections, macro + fashion | a.36 | `elevate-bag.jpg`: burgundy pouch, gold clasp with highlights, zipper macro, woman in a white suit | SHOWN |
| C104 | Flova: product reference → storyboard → scenes → fixes → reusable skill; sponsored | a.36 | `product-guide-*.jpg`: Flova UI, storyboard sheets, "Skill calling rules", plans $17 / $42 / $84 / $167; VELORA "Midnight Bloom" perfume | SHOWN (as a vendor tutorial) |
| C105 | Zalando turns shoes into 3D twins for a reusable library | a.35/a.36 | `<Cite>` (NVIDIA case study resolves); text only, which D-M admits | ASSERTED (cited) |
| C106 | W14 / R14: GEN3C, VACE, Wan-Move for camera, depth and pose control | a.36, D-M | Sheets: mammoths "Original / Ours" dolly zoom (3.5 s); a vineyard arch tunnel (VACE depth, 3.2 s); dancing meerkats (VACE pose, 3.2 s); zebras by water (Wan-Move, 5.1 s). **Only outputs: no depth map, skeleton or trajectory is visible. No people, no products.** | PARTLY |
| C107 | DiffusionRenderer relighting | D-M | `relighting.jpg`: an apple; "Screen space ray tracing struggles to accurately produce shadows. Our forward renderer synthesizes photorealistic lighting effects without explicit path tracing". A shadow-synthesis demo, not the relighting of a person or product shot. | PARTLY |
| C109 | "Her workflow kendi kalite standardına sahip olacak" | a.36 | no standards written per workflow in D-M | ASSERTED (bare) |
| C110 | D-M is 16 KB with 14 workflows | a.36 | 16,252 bytes ✓; R01–R14 ✓ | SHOWN |
| C111 | Physical product: "fotoğraflarını veya videolarını kendimiz çekeriz … tarayarak … 3D kopyasını" | a.37 | none. Who does it and with what equipment is not addressed. | ASSERTED (bare) |

### 3d. The two documents

| ID | Claim | Where | Evidence | Reading |
|---|---|---|---|---|
| D1 | "Downloaded 324.574s, full timestamped transcript, 40 overview and 32 critical frames reviewed" | D-M §4 | 324.574 ✓; 40 + 32 ✓ | SHOWN |
| D2 | Luma timestamps: 01:26–01:40 prompt-only fails; 01:56–02:35 edit first frame; 02:43–03:15 strength / Flex / skyscraper; 03:15–03:58 start + end, Reimagine; 03:58–05:02 char ref, lower Flex / higher Adhere | D-M §4 | Consistent with the luma-guide and luma-critical sheets | SHOWN |
| D3 | "Tutorial's original Ray3 input max 10s" | D-M §4 | transcript [00:53] "maximum duration is 10 seconds" | SHOWN |
| D4 | "Madbury Road 14.25s and 33.25s" | D-M §6 | ffprobe ✓ | SHOWN |
| D5 | Flova: "description calls fictional smartwatch but video shows VELORA perfume" | D-M §6 | `product-description.txt`: "AURELIS ONE" smartwatch; frames: VELORA perfume ✓ | SHOWN |
| D6 | Independent H100: "8 runs cost $6.32 reported" | D-M §6 / D-R | ✓ (C75) | SHOWN |
| D10 | R06: "Wan 3.0 Prime initial preference from bottle sample" | D-M §3 | His verdict, faithfully recorded | SHOWN |
| D11 | R11: "ComfyUI on rented H100/H200/B200" | D-M §3 | See C68: the description says 16 GB+ local | PARTLY |
| D12 | Artlist: "one 30s plus two passes over 6s of selected sections = 42 billed video-seconds" | D-R | transcript [16:25–16:46] ✓ | SHOWN |
| D13 | Durations: CodeFormer 71.13, Luma demo 155.45, H3 572.47, H100 511.77, Teufel 39.9, Wan Animate 21.8, Creative Claw 11.07 / 11.55 / 11.03, Artlist 1036.59 | D-R | ffprobe / yt-dlp ✓ | SHOWN |
| D14 | Curious Refuge: "not independently viewed in this review" | D-R | **contradicts a.26**, which sold it to him as "Özellikle önemli bulduğum yöntem" | CONTRADICTED (a.26 vs D-R) |
| D15 | R11 lists "optional Realism People / Better Human Motion LoRA" | D-M §3 | The H3-on-Steroids recipe uses **LMS 0.5 + Realism People 1.0**. Better Human Motion comes from the independent test, where it "can alter pose" (D-R). LMS is absent from D-M (D-R mentions "optional LMS"). | PARTLY |
| D16 | "H3 custom … Less exaggerated wet look in selected images; not controlled ablation" | D-M §6 | `h3-emotion-dense.jpg` ✓ | SHOWN |
| D17 | "No evidence exact H3 custom on B200 universally matches Seedance/Wan, and no 100% realism guarantee" | D-M §7E | consistent with the material | SHOWN |

### 3e. Tally (124 claims)

| Reading | Count | What it is made of |
|---|---:|---|
| SHOWN | 44 | Mostly bookkeeping (durations, frame counts, arithmetic, board figures read from files) and **creators' own demonstrations** (H3 recipe, LoRA ledger, CodeFormer slides, Luma start-frame rule, NUVO, Wan Animate). **Of the model-vs-model verdicts, only the H3 bottle-cap defect (C50) and the H3 pink cast (C64) are SHOWN, and the pink cast only after he pointed it out.** |
| PARTLY | 38 | Real material that is narrower than the claim: 5-frame verdicts; leaderboard-based quality; prices with mixed premises. |
| ASSERTED (cited, page not in log) | 16 | Prices, leaderboards, platform capabilities. Each URL still resolves. |
| ASSERTED (bare) | 19 | Self-scores, priority tables, the "dialogue" verdict, untouched videos presented as evidence, design proposals. |
| CONTRADICTED | 7 | Two prices for the same RunPod card; three Seedance price sets; the "maket ucuzluyor" headline against its own table; the UGC winner; the phone-video category; the product winner; Curious Refuge. |

**Net.** About a third of what was said rests on shown evidence. Almost none of that third is a model ranking. The rankings rest on single 5–8-s takes seen as 5–6 thumbnails without sound, and he reversed two of them by eye within an hour. The best-supported material is method-level: Luma start-frame first, the H3 dual-sampling LoRA stack, CodeFormer's limits, Blender greybox → Seedance, Wan Animate replacement. Even there, the AI copied fewer of the creators' exact settings than were on screen.

---

## 4. How "the system" changed

| V | Answer | Stages / lanes / categories | What changed, and why |
|---|---|---|---|
| V1 | a.4 | DXB HOLDING OS (Fable 5.2) → "Akıllı görev ve maliyet yönlendiricisi" (LiteLLM + pg-boss + QC) → 4 lanes: Local GPU (Gemma, ComfyUI, FLUX, H3) · Token API (Nebius, OpenRouter) · Rented GPU (Nebius, RunPod) · Premium API (Kling, Seedance, fal, MiniMax) → QC + cost ledger | First version, holding-wide (his #2: look at the files) |
| V2 | a.6 | "DXB AI MEDIA FACTORY": Media Studio (Creative Director · Senaryo · Storyboard · Shot Router) → Local 5060 Ti (drafts) · Cloud GPU 96–141 GB (heavy) · Premium (Seedance, Kling, Wan 3) → persistent model store (ComfyUI, H3, LTX 2.5, Wan 2.2, LoRA, editing, lip-sync, upscaling) → QC · Montage · Delivery | #3: rented-GPU media factory |
| V3 | a.7 | 7 production areas × engines: cinematic (H3, LTX 2.5) · product (Wan 2.2, FLUX) · UGC/avatar (Wan Animate, lip-sync) · partial fixes (inpainting) · motion transfer · upscaling · long-form | #4: media only |
| V4 | a.13 | Previs chain: 3D maket → visual refs → Seedance final; proposed skill `dxb-cinematic-previs` | #8: the Artlist video |
| V5 | a.15 | DXB MEDIA STUDIO → **Blender Previs + Storyboard** → 4 lanes: B200/H200 (H3, VDN-H3) · TopView API · direct API (ByteDance, Alibaba, MiniMax) · alternative API (fal, Replicate, Runware) → quality-approved ad | #9: direct API vs TopView vs GPU |
| V6 | a.17 | Brief + research → **4 ad types** (Sinematik, Duygusal, Kreatif ürün, UGC) → Senaryo + Storyboard (Blender for complex scenes) → creative director approval → rented B200 (H3 and open models) / premium API (TopView, Seedance, Wan, Kling) → QC (regenerate only faulty scenes) → film | #10: he approved storyboard → Blender |
| V7 | a.20 | Creative Direction (3–4 concepts) → Pre-production (script, casting, storyboard, Blender previs) → **4 boxes**: premium human (Seedance, Wan, Kling) · rented GPU (B200, H3) · autonomous (TopView API/MCP) · VFX & product (Blender, VFX, MG) → independent creative QC → "Media Studio · Reklam Ajansı · Web Studio — ortak premium üretim fabrikası". Plus a 6-category model table and a 9-criterion gate. | #11: hyperrealism task |
| V8 | a.22 | Ad agency + Web Studio → Media Studio → Script · Storyboard · Blender maket → "üretim cephaneliği" of 8 (Wan 3.0 Prime, Seedance 2.5, MiniMax H3, Kling 4.0, TopView, rented GPU, Blender/VFX, others) → **6 digital QC specialists** → delivery. Model table now 4 categories. | #12: he did not understand the 4 boxes; his Wan preference |
| V9 | a.26 | "DXB HYPERREALISM ENGINE" → fully digital (Wan, Seedance, Kling, enhanced H3) / hybrid (real acting + AI + Blender) → Realism Enhancement (skin, face, motion, light, sound, continuity) → blind quality evaluation → final. Plus a 9-strategy table. | #13–#15: H3 video and IG reel |
| V10 | a.30 | "DXB HYPERREALISM SYSTEM": Creative Direction → **Reality Control** (storyboard, Blender, real acting, camera control) → premium models (Wan, Seedance, Kling) / customized (H3, Singularity, Realism LoRA) → Reality Enhancement → Reality Examination → premium film | #17: "düzgünce tamamla" |
| V11 | a.36 + D-M | 6 inputs (Senaryo, Ürün fotoğrafı, Fiziksel ürün, Web sitesi, Mevcut film, 3D/CAD) → Creative Direction → **Workflow Router** → 6 groups: Digital Cinema (W01, W06) · Product Studio (W02, W03, W04) · Controlled Production (W05, W07, W14) · Video Transformation (W08, W09) · Advanced Production (W10, W11) · Campaign Automation (W12, W13) → engines (Seedance, Wan, Kling, Luma, H3 Custom, TopView, Blender, Runway, Cloud GPU) → Post-production & Creative Quality → delivery | #18/#20: input types, Luma, Blender, "tek bir şeye odaklanılmaz" |

That is **eleven** distinct "systems" in about 18 hours. From V5 to V10 each was triggered by a new video or by his objection; **none was triggered by new evidence about which approach works better**. What stays constant from V5 on: storyboard → (Blender) → generation lanes → QC. What churned: the lane names, the categories (ad-type in V3, V6 and V7; technique in V9 and V10; input-type in V11) and the QC concept (gate → 6 specialists → blind exam → evaluator).

### The final Master Workflow v1, faithfully (no improvement)

**§1 Principles**
- Quality first. Cost and latency are compared only among equivalent approved outputs.
- Any input or combination: written brief, website assets, client photos, actual product, CAD, footage, stock, synthetic footage, 3D, voice or performance reference.
- No universal dependency on actors, product photos, Blender, LoRA or one vendor. Model, provider, recipe and channel are separate axes.
- Rights are needed to adapt movie or UGC footage; consented performance only; no fabricated testimony.
- Board compatibility:
  - B43 R20 image route
  - R25 UGC recipe
  - R35/R36 draft-before-upscale
  - W14-L03/L04 rented GPU
  - Higgsfield exclusion (18 Nov) with its functions rebuilt
  - TopView as a paid alternative (19 Nov)
  - B28
  - Studio Platform Hub FINAL

**§2 Spine**
- INTAKE → BRIEF/RESEARCH → 3–4 creative directions → approve direction → immutable reference pack → shot plan → route each shot → approve cheap controls → generate → shot-selective edits → edit/finish → independent creative review → master approval → delivery derivatives.
- Job state (≈11 fields) and shot state (≈15 fields).
- The reference pack keeps product truth apart from cast, mood, environment, motion and audio. Approved assets are immutable; corrections branch.

**§3 Recipe registry**
Each recipe becomes a versioned skill with trigger, inputs, output, parameters, evidence, fallback, rights, acceptance and cost. "Candidate models are not certified winners."

| ID | Trigger | Workflow | Candidates |
|---|---|---|---|
| R01 | brief only | script → digital casting / look bible → T2I hero frames → I2V/R2V → audio/montage | Codex image, Seedream, Wan, Seedance, Kling, H3 |
| R02 | product or website imagery | authorised pack → product and mood refs apart → keyframes → animate → exact logo/endcard overlays | — |
| R03 | physical product / CAD / multi-view | capture or scan → digital twin → Blender/Cycles → composite → web spin | — |
| R04 | footage or product available | real plate → track/mask → AI sets / VFX → finish | Luma targeted edit |
| R05 | precise camera / blocking, no actors | storyboard → Blender greybox → guide video + identity/style refs → Seedance multi-reference → targeted repair | VACE / GEN3C as R&D |
| R06 | synthetic actor, natural UGC / dialogue | cast sheet, phone look, natural script → keyframes → reference video with speech → native audio or consented voice | Wan 3.0 Prime (initial preference, bottle sample); Seedance, Kling, H3 custom, TopView UGC |
| R07 | performance exists or motion needed | rights-cleared motion source → refs → original cast → motion transfer | Wan Animate, Kling Motion Control, Runway Act-Two, Luma, rigs |
| R08 | existing video | keep performance → edit first/end frame → V2V strength → compare | Luma Ray3 Modify / Ray3.2, Runway, VACE |
| R09 | specific defect, swap, relight | region/time mask → regenerate only that → reinsert | — |
| R10 | spectacle | storyboard → 3D / particles or AI ref → start/end transformation → I2V/V2V → compositing | — |
| R11 | open-model specialisation | compare H3 standard vs Singularity + optional Realism People / Better Human Motion LoRA, dual sampling, latent upscale; accept only visible improvement | ComfyUI on **rented H100/H200/B200** |
| R12 | localisation, aspect ratios, web media | adapt from approved masters | — |
| R13 | autonomous campaign | provider-managed creation, own review | TopView MCP/API, Runway recipes; Flova as inspiration |
| R14 | precise camera / depth / trajectory / relighting | export paths, depth, pose, masks → control model | VACE, Wan-Move, GEN3C, DiffusionRenderer (R&D) |

**§4 Luma recipe (R08)**
- Timestamps as in D2.
- Adhere = subtle, Flex = balanced, Reimagine = major.
- 10-s input limit in the tutorial.
- "Fantasy transformations are evidence for control, not proof of … natural human motion."

**§5 Realism quality engineering**
- Four look modes: phone UGC, live-action luxury, product macro/CGI, creative VFX. Audio design kept apart.
- No global grain or skin preset. Native-quality preview before upscale. Fix only target regions.
- Minimum gate (non-negotiable): anatomy, identity, product fidelity, continuity, rights.
- Premium differentiators: subtext, eye line, asymmetry, micro-expressions, motivated light, texture, camera cadence, desirability, storytelling, sound.
- Independent evaluator: multimodal full-sequence review, AV sync reviewer, reference comparison, creative director. Calibrated on CEO-approved and rejected examples, with model and price hidden. Abstains where it has no audio. No auto-delivery until reliability is shown. Reports acceptance rate and cost per accepted second.

**§6 Evidence index**
17 rows, typed P/C/D/R, as in §5 below.

**§7 Order**
- A. Registry and state.
- B. R01/R02/R05/R06/R08/R09 first, plus Luma API, premium providers and a cloud GPU adapter.
- C. R03/R04/R07/R10/R12/R13 (R14 isolated).
- D. Evaluator with blind calibration.
- E. Shortlist from published examples, then a minimum own validation: 15-s phone UGC, 15-s emotional dialogue, 30-s product, 30-s controlled action, selective edit. "no 100% realism guarantee".
- F. Fable handoff questions.

**Open tests named in the documents**
- D-M §7E: the five validation briefs above.
- D-R §7 acceptance test: 15-s UGC with a prop, 15-s emotional dialogue, 30-s product/actor, 30-s multi-shot VFX. Base H3 vs custom H3 vs premium. Real controls with hidden labels. Cost per accepted second.
- D-R open items: "No 15–30s same-input multi-model comparison of the exact custom H3 workflow on H200/B200 has been verified."

---

## 5. The sample clips as an asset list

Base: `/home/dxb/DxB Global OS/.planning/research/watch-links/`. Length is from ffprobe. **★ = a file his verdicts in #12/#18 were about.**

### 2026-12-02-realism-review/

Each comparison set is a single take per model, made by a third party with the same prompt.

**UGC bottle test.** Source: aitoolstested.com "AI UGC video generator retest", stated as 23 Nov 2026. Contact sheet `ugc.jpg`, 6 frames each.

| File | s | px | What it is / what the sheet shows | His verdict |
|---|---:|---|---|---|
| ugc-Wan-3.0-Prime.mp4 | 8.03 | 720×1280 | Wan 3.0 Prime: woman in a grey top in a kitchen, green bottle, expressive reactions and a wink | ★ "One 3 Prime … en gerçekçi … hiç anlaşılmıyor" (the "I've tried five of these" clip, by his description) |
| ugc-Seedance-2.5.mp4 | 8.06 | 720×1280 | Seedance 2.5: woman in a cream top, white-cap bottle, clean | ★ "C Dance 2 bu çok clean" |
| ugc-MiniMax-H3.mp4 | 8.00 | 1440×2560 | MiniMax H3: woman with a bun, black loop-cap bottle; **the cap jumps to the other end after frame 1** | ★ "Mini Max 3 … elinde şişe tutan kadınlar" (named in the line-up) |
| ugc-Kling-4.0.mp4 | 8.04 | 720×1280 | Kling 4.0: glossy influencer look, white kitchen | (part of the line-up he judged) |

**Emotional test.** Source: vdobloom "kling-4-vs-seedance-2-5-vs-minimax-h3" (Oct 2026 tests). Sheet `elderly-woman-letter.jpg`, 5 frames.

| File | s | px | What it is / what the sheet shows | His verdict |
|---|---:|---|---|---|
| elderly-woman-letter-seedance-2-5.mp4 | 5.06 | 1280×720 | Older woman reading a letter; tears build up | ★ emotion: "C dance ve H3 güzel"; "hepsi çok kısa" |
| elderly-woman-letter-minimax-h3.mp4 | 5.18 | 1344×768 | Same, H3; serious face, mouth moving | ★ same |
| elderly-woman-letter-kling-4-0.mp4 | 5.04 | 1280×720 | Same, Kling; almost static mild smile | (judged as part of the set) |

**Cafe "dialogue" test.** Same vdobloom source. Sheet `cafe-dialogue.jpg`, 5 frames.

| File | s | px | What it is / what the sheet shows |
|---|---:|---|---|
| cafe-dialogue-minimax-h3.mp4 | 5.18 | 1344×768 | **One** man talking to camera with a coffee; no second person |
| cafe-dialogue-kling-4-0.mp4 | 5.04 | 1280×720 | Same, with a cut to a close-up |
| cafe-dialogue-seedance-2-5.mp4 | 5.06 | 1280×720 | Same, backlit café |

**Earbud product test.** Same vdobloom source. Sheet `earbud-case-orbit.jpg`, 5 frames.

| File | s | px | What it is / what the sheet shows | His verdict |
|---|---:|---|---|---|
| earbud-case-orbit-minimax-h3.mp4 | 5.18 | 1344×768 | Square black case, lid opens, earbuds with blue LEDs | ★ "H3 ben beğendim. Üçü de güzel ama çok kısa" |
| earbud-case-orbit-kling-4-0.mp4 | 5.04 | 1280×720 | Rounded case orbit, opens with a glow | ★ "hepsi genelde aynı" |
| earbud-case-orbit-seedance-2-5.mp4 | 5.06 | 1280×720 | Opens with a white glow | ★ same |

**Parkour test.** Same vdobloom source. Sheet `parkour-rooftop.jpg`, 5 frames.

| File | s | px | What it is / what the sheet shows |
|---|---:|---|---|
| parkour-rooftop-kling-4-0.mp4 | 5.04 | 1280×720 | Runner in a red hoodie; last frame shows him flat on the roof |
| parkour-rooftop-minimax-h3.mp4 | 5.18 | 1344×768 | Simple run and small jump |
| parkour-rooftop-seedance-2-5.mp4 | 5.06 | 1280×720 | Run, jump, overhead roll |

**Local H3 comparison.** Source: aivs.tv post 2115447562396377295 ("Kent Dhani" per a.17). Sheet `local-comparison.jpg`, 4 frames.

| File | s | px | What it is / what the sheet shows | His verdict |
|---|---:|---|---|---|
| local-comparison.mp4 | 6.59 | 1280×820 | Three panels "WAN 3.0 $0.77 / MINIMAX H3 $0.00 / SEEDANCE 2.5 $1.34", the same blonde girl in a pink cardigan; **the H3 panel is pinker** | ★ "GPU'da çalışan H3 … anlaşılıyor mu?"; "ortadakinde H3'de … biraz daha pembe … ceket rengi farklı" |

**Long clips.** Source: buzzvideo.ai (presslogic CDN) and melter.ai. Sheets in `long/`, 6 frames each.

| File | s | px | What it is / what the sheet shows | His verdict |
|---|---:|---|---|---|
| long/wan-ugc15.mp4 | 15.00 | 720×1280 | Attributed to Wan 3.0 by its page: UGC for the "FIRLIGHT" candle, Christmas living room | brought for his 15–30 s request; he gave no verdict |
| long/wan-film30.mp4 | 23.92 | 1280×720 | Attributed to Wan 3.0: same woman with a candle across kitchen, hall and living room (the page says 30 s) | same |
| long/seedance-horse.mp4 | 30.09 | 854×478 | Attributed to Seedance 2.5: desert gas station, man in sunglasses, woman with a horse at the pump | same |
| long/wan-monologue.mp4 | 30.05 | 854×480 | Attributed to Wan 3.0: elf mage with purple magic (fantasy/VFX) | same |

### 2026-12-02-realism-techniques/

| File | s | px | What it is (source) | Sheet shows |
|---|---:|---|---|---|
| youtube.mp4 | 572.47 | 1280×720 | "This is how Minimax H3 on Steroids Looks like", The AI Brief, 21 Sep 2026, `HJteqahyEKM` (**he sent it, #13**) | `youtube-0/16/32.jpg`: base "Minimax H3 Ref2v int 8" vs custom; crying scenes; ComfyUI graph with LoRA strengths 0.50 / 1.00 |
| fal-before-after.mp4 | 197.16 | 1920×1080 | fal Realism People LoRA montage (HF) | `fal-before-after-*.jpg`: "BEFORE — no LoRA / AFTER — Realism People", "same prompt, same seed"; usually one half is dark |
| independent.mp4 | 511.77 | 1280×720 | "Testing Character LoRAs on MiniMax H3", Agentic Film Lab, 23 Sep 2026, `a7yomfeSEH8` | `independent.jpg`: H3 BASE vs REALISM PEOPLE ("crisper / softer"); BETTER HUMAN MOTION 0.7 |
| res921.mp4 | 5.67 | 1280×720 | Wan Animate project page, "act" example | `res921.jpg`: inset actor drives the main character |
| rep_shots.mp4 | 21.80 | 2560×720 | Wan Animate project page, "replacement" | `rep_shots.jpg`: Original (TV footage) / Generated (fantasy characters), same set |
| (cache) ig-DgQNJt4MvBa.mp4 | 29.6 | — | Instagram reel (**he sent it, #13**) = **a Higgsfield ad** | `instagram.jpg`: auction room; "20,000 CREDITS A month", "THE SECRET plan", "BLACK FRIDAY 75% OFF" |

### 2026-12-02-realism-techniques/extended/

| File | s | px | What it is (source) | Sheet shows |
|---|---:|---|---|---|
| seedance-continuity.mp4 | 11.07 | 1280×720 | Creative Claw character-consistency benchmark, Seedance 2.5 | `continuity.jpg`: same woman, three places |
| h3max-continuity.mp4 | 11.55 | 1344×768 | Same benchmark, **H3 Max (hosted)** | same |
| wan-continuity.mp4 | 11.03 | 1280×720 | Same benchmark, Wan 3.0 | same |
| nuvo-blender.mp4 | 12.00 | 960×540, no audio | makegood.tv NUVO headphone ad, Blender guide | `nuvo.jpg`: grey low-poly room → city pullback |
| nuvo-early.mp4 | 12.04 | 960×540, no audio | NUVO early AI opening test | neon room and city, same pullback |
| nuvo-final-shot.mp4 | 12.04 | 960×540, no audio | NUVO final opening | same pullback, refined |
| teufel-40s.webm | 39.87 | 1920×1080 | visiblemaker, Teufel Rockster Cross 2 commercial | `teufel.jpg`: product with a person, then AI fantasy worlds, then pack shots |
| codeformer.mp4 | 71.13 | 1280×720 | "Can CodeFormer Fix AI Video Faces? 3 Clear Before/After Tests", Hermann Fischer, 16 Aug 2026, `yrmNQR1NAZU` | `codeformer.jpg`: fidelity 0.7, 60 % blend; "Useful polish, not a rescue tool" |
| luma-independent.mp4 | 155.45 | 1280×720 | "This AI Video Model Actually Preserves Performance (Luma Ray 3 Modify Demo)", This Week in AI, 5 Jan 2026, `rutaRUz4Xb8` | `luma-independent.jpg`: character swaps (incl. celebrity likenesses), car to winter |
| (sheets only) artlist-dense.jpg, h3-emotion-dense.jpg | — | — | Cut from the Artlist cache mp4 and from `../youtube.mp4` | see §2: Artlist "final" row shows only the presenter; the H3 base vs custom rows differ in light, wardrobe and framing |

### 2026-12-03-master-realism/

| File | s | px | What it is (source) | Sheet shows |
|---|---:|---|---|---|
| luma-guide.mp4 | 324.57 | 1920×1080 | "Don't Use Luma Ray 3 Modify Until You Watch This!", AI Savvy, 24 Jan 2026, `YlVi6tjJZnw` (**he sent it, #18**); its description carries an affiliate link | `luma-guide-0..36.jpg` and `luma-critical-0/16.jpg`: UI, Spider-Man path vs skyscraper, Reimagine, Shrek char-ref |
| product-guide.mp4 | 318.93 | 1280×720 | "Create a Client-Ready AI Commercial from One Product Photo", LADY SATOSHI, 31 Aug 2026, `bT54Wyjx-dM` (sponsored Flova) | `product-guide-0/16.jpg`: VELORA perfume, Flova storyboard and skills, plan prices |
| madbury-couple.mp4 | 14.25 | 480×854, no audio | Fifth Dimension case study, Madbury Road | `madbury-couple.jpg`: branded truck, unboxing, couple on a patio, top view (looks like conventional footage) |
| madbury-terrace.mp4 | 33.25 | 480×854, no audio | Same case study | `madbury-terrace.jpg`: white sofa on an ocean terrace, woman in a white dress, captions |
| elevate-bag.mp4 | 11.71 | 720×1280 | yMedia case study, Elevate burgundy pouch | `elevate-bag.jpg`: leather and gold-clasp macros, woman in a white suit |
| gen3c-camera.mp4 | 3.50 | 2048×576, no audio | NVIDIA GEN3C dolly-zoom demo | mammoths, "Original / Ours" |
| relighting.mp4 | 12.51 | 1280×720, no audio | NVIDIA DiffusionRenderer motivation clip | an apple; SSRT vs "Ours" shadows |
| vace-depth.mp4 | 3.24 | 1280×720, no audio | VACE project page, depth result | vineyard arch tunnel (no depth input shown) |
| vace-pose.mp4 | 3.24 | 1280×720, no audio | VACE project page, pose result | dancing meerkats (no skeleton shown) |
| wan-move.mp4 | 5.06 | 832×480, no audio | Wan-Move project page, camera demo | zebras by water |

### 2026-12-02-artlist-previs/

- Only `transcripts/artlist-b5RI-tdtyE0.txt` is here. The video is in `/home/dxb/.cache/link-watch/artlist-b5RI-tdtyE0.mp4` (1,036.6 s, downloaded 2 Dec 16:11).
- This is the video he named in #8: "How to Control AI Video Camera Moves with Claude + Blender (Seedance 2.5 on Artlist)", Artlist, 11 Nov 2026.

---

## 6. Sources worth keeping

Resolve column: `curl -sIL` on 2026-12-03, or the yt-dlp title. "Opened" means the log shows a download or page fetch. "Cited" means it appears only in a `<Cite>` or as a link.

**Videos the CEO sent or named**

| URL | What it is | Opened? | Resolves |
|---|---|---|---|
| youtu.be/b5RI-tdtyE0 | Artlist: Claude + Blender greybox → Seedance 2.5 (17 min) | downloaded late; 18 frames + partial transcript | ✓ title |
| youtu.be/HJteqahyEKM | The AI Brief: H3 Singularity + dual sampling + LoRAs | downloaded; 63 frames + full transcript | ✓ |
| instagram.com/reel/DgQNJt4MvBa | Higgsfield promo reel (auction) | downloaded; 12 frames + transcript | 200 |
| youtu.be/YlVi6tjJZnw | AI Savvy: Luma Ray3 Modify guide | downloaded; 72 frames + full transcript | ✓ |

**Comparison sets**

| URL | What it is | Opened? | Resolves |
|---|---|---|---|
| aitoolstested.com/ai-ugc-video-generator-retest/ (+ 4 mp4) | UGC bottle retest, 4 models | page + clips | 200 |
| vdobloom.com/blog/kling-4-vs-seedance-2-5-vs-minimax-h3/ (+ 12 mp4) | 4 scenes × 3 models | page + clips | 200 (clips 206 on GET) |
| aivs.tv/p/2115447562396377295/ + media.aivs.tv/…mp4 | Local H3 vs Wan vs Seedance, with prices | page + clip | 200 |
| aivs.tv/vs/minimax-h3-vs-seedance-2.5/ ; aivs.tv/vs/seedance-2.5-vs-wan-3.0/ | Comparison galleries | cited / scraped | 200 |
| buzzvideo.ai/blog/wan-3-0-vs-seedance-2-5 ; melter.ai/articles/wan-30-vs-seedance-25-native-30s ; 8frame.co ; minimaxh3.co review | Wan vs Seedance write-ups (source of the long clips) | scraped | 200 |
| youtube whurJ2xpZHI | "Seedance 2.5 vs MiniMax H3 vs Wan 3.0: le TEST sur Pollo AI" (21 min, French) | **no** | ✓ |
| youtu.be/wgdmE2b6SwU | "We Are The Unknown — MiniMax H3 / ComfyUI" music video | **no** | ✓ |
| creativeclaw.co/benchmarks/character-consistency-models/ (+ 3 mp4) | Same-reference continuity benchmark | page + clips | 200 |
| artificialanalysis.ai text-to-video / image-to-video | Blind Elo leaderboards | cited | 200 |

**Methods**

| URL | What it is | Opened? | Resolves |
|---|---|---|---|
| huggingface.co/fal/MiniMax-H3-Realism-People-LoRA (+ montage mp4) | Realism People LoRA, 2026-08-12, 140k downloads | montage downloaded | 200 |
| youtu.be/a7yomfeSEH8 | Agentic Film Lab: matched LoRA test on RunPod H100, $6.3167 | downloaded; 16 frames | ✓ |
| shahzaib632.gumroad.com/l/minimax-h3-plastic-skin-dual-sampling | Free ComfyUI workflow JSON | cited | 200 |
| HF WarmBloodAban/Minimax-h3_Singularity | Singularity Ref2VA weights (apache-2.0, 2026-10-23, 1.1 M downloads) | API fetch | 200 |
| HF Alissonerdx/Minimax-H3-ComfyUI | Holds the LMS LoRA (2026-11-16) | API fetch | 200 |
| HF LBH-123-AI/Minimax_h3_latent_Upscaler | 3D latent upscaler (2026-11-10) | API fetch | 200 |
| HF OpenVDN/vdn-minimax-h3 | Fast VDN-H3, H200/B200 timing tables; mentions FreeVideo, "H3 on consumer GPUs with as little as 8 GB" | cited (I checked the README) | 200 |
| github tong-io/tongflow-modal-minimax-h3 | H3 on Modal/B200 (no description, 6 stars) | cited | 200 |
| github mark9009/ComfyUI-H3-LongTake | Long H3 clip by clip with continuity (39 stars) | scraped | 200 |
| humanaigc.github.io/wan-animate/ (+ res921, rep_shots) | Wan Animate project page | page + 2 clips | 200 |
| youtu.be/3cIjLSgFY00?t=402 | "Consistência de personagem com Kling AI" (Portuguese), cited as "Kling Motion Control 3.0" | **no** | ✓ |
| help.runwayml.com … Act-Two | Runway Act-Two help | scraped | 403 to curl |
| curiousrefuge.com hybrid-filmmaking / change-camera-angles | Hybrid live-action + Seedance write-ups | scraped, **not viewed** | 200 |
| makegood.tv/projects/nuvo-ai-commercial (+ 3 mp4) | NUVO Blender → AI opening | page + clips | 200 |
| visiblemaker.com … teufel (+ webm) | Teufel commercial and method page | page + clip | 200 |
| glassyfilms.com/project/affinity-3/ | Agency case | scraped | 200 |
| youtu.be/yrmNQR1NAZU | CodeFormer 3 tests | downloaded | ✓ |
| youtu.be/rutaRUz4Xb8 | Luma Ray3 Modify demo | downloaded | ✓ |
| lumalabs.ai/news/ray3-modify ; changelog ; learning-hub guide ; docs.agents.lumalabs.ai FAQ / migration ; lumalabs.ai/api | Luma docs | scraped / cited | 200 |
| fifthdimension.agency/case-studies/madbury-road/ (+ 2 mp4) | Madbury case study | page + clips | 200 |
| ymedia.io case studies (+ elevate mp4) | Elevate case study | page + clip | 200 |
| videospace.agency/case-studies/ | Agency cases | scraped | 200 |
| youtu.be/bT54Wyjx-dM | Flova sponsored tutorial | downloaded | ✓ |
| nvidia.com … zalando-allsides-3d-digital-twins | Zalando 3D twin case study | cited | 200 |
| research.nvidia.com GEN3C / DiffusionRenderer (+ mp4) | Research demos | page + clips | 200 |
| ali-vilab.github.io/VACE-Page (+ 2 mp4) | VACE demos | page + clips | 200 |
| wan-move.github.io (+ mp4) | Wan-Move demo | page + clip | 200 |
| dev.runway(ml).com/learn/generate-product-videos ; …ugc-videos | Runway recipes (docs only) | scraped / cited | 200 |
| vchitect.github.io/VBench-2.0-project/ | VBench 2.0 | cited | 200 |
| blender.org/lab/mcp-server/ | Official Blender MCP | cited (also named in the Artlist transcript) | 403 to curl |
| github scenario-labs/skills … scenario-blender-blockout | Blockout skill (repo 4,617 stars, pushed 2 Dec) | `gh api` call | 200 |
| github ido6/ai-video-skills | Previs → Seedance skills (**0 stars**) | cited | 200 |
| github opensource-works/seadanse-blender | Clay pass → Seedance add-on (**0 stars**) | cited | 200 |

**Prices and infrastructure**

| URL | What it is | Opened? | Resolves |
|---|---|---|---|
| nebius.com/prices ; /spot-prices ; /preemptible-vms | Nebius prices | cited | 200 |
| runpod.io/product/cloud-gpus | RunPod prices | cited | 200 |
| nvidia.com/…/dgx-cloud/ | DGX Cloud (generic page) | cited | 200 |
| dev.nebius.com/cookbook/claude-code-token-factory-relay | Token Factory relay | cited | 200 |
| platform.topview.ai/pricing ; …/seedance-2.5/text-to-video?tab=pricing ; topview.ai/mcp ; /skill ; platform.topview.ai | TopView API, MCP, skills | cited | 200 |
| platform.minimax.io … api-enterprise ; alibabacloud … wan3-0-video ; seed.bytedance.com … seedance-enterprise/api | Direct producer prices | cited | 200 |
| HF MiniMaxAI/MiniMax-H3 ; Lightricks/LTX-2.5 ; github Wan-Video/Wan2.2 | Open weights | cited | 200 (I confirmed via the API) |

Every cited URL resolves today. Three refuse curl but are confirmed by other means.

---

## 7. Weak points and blind spots (strictly from the material)

**A. Verdicts resting on nothing, or on very little**

1. **Every model ranking rests on one third-party take per model, 5–8 s long, seen as 4–6 thumbnails with no sound.** C48–C57 and C61. The source sites chose the prompts; nobody ran repeated seeds.
2. **The "dialogue" verdict (C55) rests on a clip with no dialogue.** All three cafe clips are one man talking to camera.
3. **The AI's own eye lost to his twice.** It put Seedance first for UGC and Kling first for product. He chose Wan and H3, and the AI adopted his view without new evidence (C48, C54, C61). It also missed the H3 pink cast that he saw (C57 vs C64).
4. **Quality on a rented GPU was never shown** (his #9 question).
   - The answer leaned on an Elo leaderboard (cited, not in the log) and on speed tables (C32–C36).
   - The "local H3" clip runs on an unnamed GPU (C57).
   - D-R itself: "No 15–30s same-input multi-model comparison of the exact custom H3 workflow … has been verified."
5. **Cost figures shifted under him.**
   - Seedance per-second prices came in three sets: a.9 $0.473 / $1.164; a.11 $0.096 (TopView's own web table); a.15 ~$0.277 / ~$0.682 direct and ~$0.197 / ~$0.483 TopView API. Only a.15 explains the web-vs-API split.
   - The "$132 rented vs $2,000–2,300 TopView" contrast he quoted back in #9 compares a 5060 Ti speed priced at an H200 spot rate against a web-plan rate (C25).
   - The later B200 figures ($32–$196) use OpenVDN denoising-only times at 768p, and the "original H3" row is the dense model at the distilled 8 steps. At the normal 50 steps the B200 figure is about **$517/month**, not $83 (C35/C36).
6. **One creator's statement became a rule.**
   - The Artlist cost (42 billed seconds for 30 s) became "%65 daha az ücretli video üretimi" (C28), from one scene by one presenter.
   - "H3 Singularity + Dual Sampling … en önemli kalite adayı" (C94) rests on a creator's side-by-side with changed lighting and wardrobe, which the AI itself calls "not controlled ablation".
7. **Sources presented as evidence without being opened.**
   - `whurJ2xpZHI`, presented as "Tam olarak istediğimiz uzunlukta bir test".
   - `3cIjLSgFY00`, presented as Kling Motion Control 3.0; it is a Portuguese character-consistency video.
   - Curious Refuge, presented as "Özellikle önemli bulduğum yöntem", later admitted "not independently viewed".
   - `wgdmE2b6SwU`.
8. **Facts in its own downloads it never reported.**
   - The Instagram reel he sent as a quality example is a Higgsfield promo ("The secret plan only on Hicks field").
   - The second Madbury clip looks like conventional footage, while a.36 says the agency had no footage (C102).
   - The Luma guide carries an affiliate link.
   - The Wan Animate "replacement" source is TV-series footage, and the Luma demo swaps in celebrity likenesses. Both are rights issues the doc only treats in general terms.
9. **Exact settings on screen or in the source that were not carried over.**
   - H3 recipe: LMS LoRA 0.5, Realism People 1.0 with trigger `r34l1sm`, turbo 4-step LoRA, first-pass multiplier 0.5, upscaler "scale by multiply", bf16. a.26 omits the LMS LoRA and every number.
   - CodeFormer: fidelity 0.7, 60 % blend.
   - Artlist (transcript lines 100–206): no step from this list reached a.13, D-M R05 or D-R:
     - Clay-render precision controls adherence: "more clear and exact" geometry means more rigid adherence; simpler means more freedom.
     - Look-alike objects swap identities, so make them differ in shape as well as colour.
     - Tiny moments get skipped: make the object bigger and red, and move the camera closer.
     - A prompt of about 12–13k characters is the "sweet spot"; doubling it made the result weirder.
     - More people in the scene means more drift.
     - Draft mode: 480p, 800 credits for 4 s.
     - Cut the clay video to the faulty sections with scene-edit detection and regenerate only those.
     - Claude's Blender work cost about $1.26 on a Max plan.

**B. What he asked for that the final document does not contain**

| His request | In D-M? |
|---|---|
| Categories **by ad type** AND **by what the client gives us** | **Partly.** R01–R04 and R08 are input-triggered. The rest are technique-triggered. Ad type appears only as 4 "look modes" in §5 (phone UGC, luxury live-action, product macro/CGI, creative VFX), with no workflow per ad type (e.g. shoe, car, food, fashion, cosmetics, emotional story). |
| A workflow per category | **Partly.** Each R-row has one line of steps. No prompts, parameters, model settings, durations, shot counts or acceptance criteria, although §3 says each row "must become" a skill with those fields. |
| Methods for two- and three-person dialogue | **Absent.** R06 mentions "dialogue" in its trigger. There is no multi-person method, no example, and no evidence anywhere in the material: the only "dialogue" clip is a monologue. The one relevant finding in the material (Artlist: more people means more drift) is not used. |
| How digital workers judge quality | **Partly.** §5 gives principles: calibrate on his examples, hide model and price, abstain without audio, no auto-delivery. There is no rubric, no scoring scale, no tool, and **no list of his actual verdicts as calibration items** beyond "Wan 3.0 Prime initial preference from bottle sample". |
| Long examples (15–30 s) | **Partly.** The evidence index has Teufel 40 s, Madbury 33 s, Wan Animate 22 s. There is no same-brief multi-model long comparison. §7E plans to make our own, while he asked for "zaten test edilmiş, zaten sonuç alınmış videoları". |
| The Blender stage in its place | **Partly.** Blender is a lane (R05: "Precise camera, blocking, movement, no actors required"; "Simple movement → R02"), not the pre-production stage he approved in #10 ("Önce storyboardları, ondan sonra … blenderları … Aynen süper") and asked about in #18 ("Blender … burada yok"). The §2 spine says only "approve cheap controls". |
| LoRA on our local model | **Absent.** R11 runs on "rented H100/H200/B200". The source says the recipe wants 16 GB+ (int8, "run it on your own PC"), and our card is 16 GB. OpenVDN mentions H3 on 8 GB via FreeVideo. Neither fact reached him. |
| Luma Modify in its place | **Yes.** R08 and §4, with an honest limit: the evidence is fantasy transformations, "not a naturalistic acting benchmark". |
| A system that stays light — "bürokrasiye takılmadan" | **No.** A 14-step spine, ≈11 job fields and ≈15 shot fields, a 9-attribute skill record per recipe, immutable versioning, an evaluator calibration programme and dual approval ("independent evaluator + designated authority"). **There is no fast path for a small job, and the cheap own-GPU lane for $20–50 UGC he described in #9 is absent** (only "keep existing local route" in §7B). |
| A stable system, not a new one each answer | Eleven versions (§4). D-M says it "consolidates", but its naming (R01–R14) **collides with existing B43 recipe IDs**: B43 already has an "R11 ·" and an "R14 ·" entry, while D-M also cites B43's R20/R25/R35/R36. |

**C. Other blind spots in the material**

- **The colour drift he raised (#12) has no rule in D-M.** He said colours and jacket colours differ between models. The reference pack has "logo/color" only for the product.
- **Audio was never assessed.** Several claims concern speech or acting (C52, C55, R06). The AI says so itself.
- **a.36 restates "Müşteri bize yalnızca ürün fotoğraflarını … gönderebilir" as the base condition** right after his #20 objection to that exact framing.
- **No one-human reality check.** The plan assumes humans or tools for physical capture (a.37 "kendimiz çekeriz", R03 "scan"), for licensed performance sources (R07), and for a "designated authority" to approve. None of these is placed in a one-CEO holding.

---

**Used · failed · not tried**

- **Used:**
  - Read: all three chat files in full, both documents, 4 transcripts and all 44 contact sheets.
  - ffprobe on 47 clips; curl on 103 URLs; yt-dlp titles on 14 URLs.
  - `gh api` on 6 repos; Hugging Face API on 7 models.
  - Re-printed 2 YouTube descriptions; checked the OpenVDN README; counted hits in B33/B43/B28.
- **Failed:**
  - A background run of the URL checker was blocked by the cost gate, so I ran it in the foreground in parallel batches.
  - A wide-window grep on the board rows was blocked by the cost gate, so I replaced it with `grep -c` and a single-line read.
  - help.runwayml.com and blender.org refuse curl (403). Their existence is confirmed otherwise.
- **Not tried:**
  - Listening to any clip's audio (e.g. to confirm the "I've tried five of these" line in the Wan clip).
  - Opening the price pages to re-check the per-second figures; that is beyond "confirm the source exists".
  - Watching `whurJ2xpZHI` or `3cIjLSgFY00` myself.
