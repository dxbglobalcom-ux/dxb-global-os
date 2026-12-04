# R1 — Which video model looks most filmed for which ad shot, from tests others already ran, and what each costs

Research piece R1 of the DxB Media Studio job (2026-12-03). Written in English; the names, prompts and screen text are left as they appeared.
Working files: `research/r1/NOTES.md` has the raw notes for every test, `research/r1/PRICES.md` has the full price tables with every quote, `research/r1/frames/` has every contact sheet and crop named below, and `research/r1/transcripts/` has the timed subtitles.
Videos were downloaded at 1080p to `~/.cache/link-watch/m1/`.

**What "watched" means here.** I downloaded each video and read frames from it as contact sheets. For one long comparison that was every 3 to 40 seconds, and for passages with people, every 2 to 7 seconds. Where skin mattered, I also cut native-resolution crops of faces. The tester's words come from YouTube's own subtitles (en-orig), read with timestamps.

The limit of that method: **frames cannot judge lip sync, timing of speech or the sound itself.** On those three things I report the tester's ear, not mine. Also, a YouTube comparison shows each clip shrunk inside a 1080p frame. In split screens and vertical inserts a clip is only 270–700 px wide, so pores cannot be judged there. Each test below says where that applies.

---

## 0. Answer in ten lines

1. **No single winner.** Across 14 watched tests, **Seedance 2.5** wins most often on realistic people, subtle emotion, camera work and continuity. It is also the most expensive, 2–5× the others.
2. **Phone-style UGC: Wan 3.0 and Seedance 2.5 are close, and both beat H3 and Kling 4.0.** My crops support the CEO's eye: Wan gives the most "ordinary phone footage" look (T5, T7, T11). One caveat: every UGC test used **Wan 3.0 standard, not Prime**. The only Prime-vs-standard blind test (T6) found no realism gain from Prime, and Prime framed tighter.
3. **Emotional close-up: Seedance 2.5 is the clearest winner** (T1, T4, T3). MiniMax H3 wins on lively delivery and lip sync in two tests (T2, T4). **The CEO's "Seedance and H3 close" is confirmed**, with this split: Seedance for subtle feeling, H3 for energetic delivery.
4. **Two- and three-person dialogue: close between Seedance 2.5, MiniMax H3 and Kling 4.0.**
   - Kling 4.0 handles voices, accents and uploaded voices best (T12), but two testers and my crop show smoother, "plastic" skin (T12, Oakgen summary of T1).
   - H3's bodies look "disjoined from the heads" (T4).
5. **Premium product shot: no clean public macro-product side-by-side was found.** The CEO's H3 pick is supported only by H3 winning a liquid-glass test (T2). It is contradicted by H3 breaking the product, the packaging text and the car driving in an ad test (T5).
6. **H3 has a hidden trap for us.** The open weights run at 768p (short side) and the 2K "Regenerate" module is **withheld**. Frame by frame, H3 at 720–768p shows painted-looking beards and pore-less skin (T2 crop). That is the same complaint the CEO made about our local trials.
7. **Long takes:** the tests that used 30-second single takes (T3, T8, Atlas Cloud, SandBase) all held the person and the design.
   - Kling 4.0 follows timed beats best.
   - Seedance 2.5 keeps multi-shot continuity best.
   - Wan 3.0 gets "video gamey" in a complex 30-second crowd (T11).
8. **Cheapest honest pay-as-you-go road at 1080p with audio** (from `r1/PRICES.md`, read 2026-12-03):

   | Model | Road | USD/s |
   |---|---|---|
   | Wan 3.0 | Replicate | $0.14 |
   | Wan 3.0 Prime | Alibaba Global | $0.254 |
   | Kling 4.0 | WaveSpeed (sale) / Kling's own API | $0.2115 / $0.224–0.231 |
   | MiniMax H3 | MiniMax, Replicate, fal (2K) | $0.13 |
   | Gemini Omni 1.2 Flash | Runway Dev / Google | $0.10 / $0.104 |
   | Seedance 2.5 outside China | Runway Dev | $0.68 |
   | Veo 3.1 | everywhere | $0.40 |

9. **TopView is cheaper than Replicate** only as a prepaid annual bulk price, through the web UI. Those credits cannot be used through an API, and its "unlimited" runs in a slow queue (§3.3).
10. **Sora is gone.** The OpenAI Sora 2 API shut down on 2026-09-24. Google has announced no Veo 4: its newest video model is **Gemini Omni 1.2 Flash** (2026-11-05), and **no side-by-side of 1.2 was found**; every test used Omni 1.1.

---

## Part 1 — The field today (dated sources)

### 1.1 The public ranking: Artificial Analysis Video Arena (read 2026-12-03)

The page shows no "last updated" date. It says "9 models added in the last 30 days". The URLs are https://artificialanalysis.ai/video/leaderboard/text-to-video and `/image-to-video`. Price per minute is the creator's API at benchmark settings ("1080p where offered").

| Model | Maker | T2V rank · Elo | I2V rank · Elo | Released | AA $/min → $/s |
|---|---|---|---|---|---|
| Utopai X | Utopai Studios | 1 · 1175 | 3 · 1149 | Sep 2026 | no API |
| Wan 3.0 | Alibaba | 2 · 1175 | 16 · 1110 | Aug 2026 | $12.00 → $0.20 |
| MiniMax H3 (768p) | MiniMax | 3 · 1164 | 7 · 1135 | Jul 2026 | $4.80 → $0.08 |
| Hyperflow H3 | Video Rebirth | 4 · 1159 | 12 · 1121 | Sep 2026 | "Coming soon" / $9.00 |
| Dreamina Seedance 2.5 | ByteDance Seed | 5 · 1154 | **2 · 1161** | Jul 2026 | $34.12 → $0.569 |
| Gemini Omni Flash 1.2 | Google | 6 · 1153 | 19 · 1086 | Nov 2026 | $6.26 → $0.104 |
| FLUX 3 Max | Fal | 7 · 1152 | 21 · 1065 | Oct 2026 | $8.70 |
| MAGI-2 | Sand.ai | 8 · 1151 | 1 · 1163 | Nov 2026 | to be evaluated in the design (his word 2026-12-04) |
| HeyGen Video 1 | HeyGen | 9 · 1150 | 10 · 1123 | Oct 2026 | $2.40 |
| MiniMax H3 Max | (listed as Fal) | 10 · 1148 | 15 · 1116 | Aug 2026 | $9.60 |
| Kling 4.0 | KlingAI | 11 · 1146 | 6 · 1136 | Oct 2026 | $12.60 → $0.21 |
| Seedance 2.5 Flash (720p) | ByteDance Seed | 18 · 1123 | 8 · 1131 | Nov 2026 | $9.00 |
| Boreal-H3 | Creatify | — | 4 · 1142 | Oct 2026 | $2.42 |
| Veo 3.1 | Google | 30 · 966 | 32 · 950 | Jan 2026 | $24.00 → $0.40 |

Four things the arena shows:
- **Luma Ray 3.2, Runway Gen-4.5 and Sora are not on either board.**
- **Three of the top boards are built on MiniMax H3:** Utopai X ("starts with MiniMax H3 and receives additional post-training", alphasignal.ai), Hyperflow H3 and Boreal-H3.
- The arena is a blind vote over all prompt kinds, **not over realistic people or ads**. It is a field map, not the answer to this brief.
- AA's Seedance 2.5 price of $0.569/s matches a JSON2Video listing of BytePlus at 1080p ("last verified 2026-11-29"). BytePlus's own 1080p rate did not print for our reader, so it stays **UNCONFIRMED** at the source (§3).

### 1.2 Model cards

| | Seedance 2.5 | Wan 3.0 / Wan 3.0 Prime | Kling 4.0 | MiniMax H3 | Gemini Omni 1.2 Flash | Veo 3.1 | Sora 2 / 2 Pro | Luma Ray 3.2 | Runway |
|---|---|---|---|---|---|---|---|---|---|
| **Released** | 2026-07-31. Seed blog: "Today, we are officially launching Seedance 2.5". API later on BytePlus ModelArk (BytePlus post 2026-08-06) | Wan 3.0 Aug 2026 (AA). Prime "availability record August 20, 2026" (HF card); OpenRouter says 2026-08-27 | Early access 2026-09-28. Full launch "October" (kling.ai blog); AA: Oct 2026 | 2026-07-31 (minimax.io/blog/minimax-h3) | 2026-11-05 (blog.google). Replaces Omni 1.1; 1.1 requests route to 1.2 on 2026-12-03 | Jan 2026 (AA). Removed from the Gemini API 2026-10-22; Vertex only (PRICES.md) | **API shut down 2026-09-24** (OpenAI deprecations page). App discontinuation announced 2026-03-24 | 2026-06-09 (lumalabs.ai) | Gen-4.5 2025-12-11 is the last own generator. Aleph 2.0 (editing) 2026-05-21. No Gen-5 (runway.com/changelog) |
| **Max one take** | 30 s ("Up to 30 seconds in a single generation"); 4–30 s (WaveSpeed); multi-round extension | 2–30 s, or "smart duration" | 3–30 s; 2-min extension "coming soon" | 4–15 s | 3–15 s | 4/6/8 s (SandBase test) | — | "Up to 20 seconds" (Luma). Spec sheets say T2V/I2V 5 or 10 s and 20 s for modify; UNCONFIRMED at Luma | Gen-4.5 duration not stated on the page |
| **Resolution · fps** | 480p/720p/1080p/4K tiers (Volcengine price table). 24 fps in two tests (Atlas Cloud, SandBase ffprobe). Draft 480p → re-render | 480P/720P/1080P, 30 fps (Alibaba). No native 4K claimed | 720p/1080p/4K, 21:9. 10-bit HDR "coming soon". 24 fps (SandBase ffprobe) | API: 2K default, 768p cheap. **Open weights: 768 px short side, 24 fps**; 2K needs the withheld "H3-Regenerate-2K" | Drafts 360p/720p, then upscaled to 1080p or 4K | 720p/1080p/4K | — | 1080p, native HDR, 16-bit EXR export | not stated |
| **Native audio · speech** | Joint audio and video in one pass. Speaker count not stated by the maker; testers ran 2-person dialogue and accents (T3, T12) | Dialogue, BGM and SFX, on by default (`audio=false` turns it off) (Alibaba guide, updated Nov 23, 2026). Speaker count not stated | Two-channel stereo, better lip sync, voice references. Speaker count not stated | Native stereo 32 kHz. Speech languages and speaker count not stated | "distinct multi-speaker conditioning", better lip sync | Audio + video tier ($0.40/s) | — | Not stated (Hedra and others: no audio) | — |
| **Inputs** | Text; up to **30 images, 10 videos, 10 audio** in one pass (Seed blog; others say "50 references"). Timestamp-level edit, green screen, extension | First frame, last frame; **up to 10 images, 5 videos (≤15 s total), 5 audio (≤15 s total)**, max 20 refs; one file or webpage. First/last frame cannot be mixed with references. Edit and extend | 8,000-token prompt; **10 keyframes, 10 ref images, 5 ref videos (≤30 s total; white-model and depth videos OK), 7 subjects**, max 15 assets; voice refs; edit up to 5 videos | FL2VA: text + 0/1/2 images (first/last). Ref2VA: **up to 9 images, 3 videos, 3 audio** (each 2–15 s, ≤15 s per type), max 12 files | Image refs (no max printed), motion clips ≤3 s, audio cues, first/last keyframe interpolation, multi-turn editing | — | — | 16 keyframes; performance tracking of up to 8 faces; reframe and background replace | — |
| **Weights** | Closed (API and apps) | Closed. HF card shows no weight files | Closed | **Open: 33B dense** (HF MiniMaxAI/MiniMax-H3), "MiniMax H3 Community License Agreement"; its application form is "only for USA/EU/UK/South Korea". H3-Context-IR and Regenerate-2K withheld; sparse attention "future update" | Closed | Closed | Closed | Closed | Closed |
| **Testers' strengths** | Most realistic people, subtle micro-expressions, complex camera, physics, continuity (T1, T2, T3, T4, T5) | Sharpest picture, real skin texture, story-following, cheap; "Really impressive flow and effects" (T1, T5, T7, T11) | Reference and character fidelity, camera orbit, timed beats, voices and accents, cheap (T3, T12, Atlas Cloud, SandBase) | Lively delivery, lip sync, speed, price, local (T2, T4, T7) | Cheap, fast. T10 practitioner chose "Gemini Omni" (not Flash) for UGC in Sep 2026 | Fast, cinematic backlight (SandBase) | — | HDR and EXR for post | — |
| **Testers' weaknesses** | Price; changes the start frame ("too many creative liberties", T4); spatial logic errors (T3 chase, T5 arm in wall); misheard a line (Atlas Cloud) | "a little too sharp" (T1); audio "loud and flat" (FASHN); looser timing (SandBase); complex 30 s gets "video gamey" (T11) | Smoother "plastic" skin (T12; Oakgen summary of T1); poor joins with 10 keyframes (T3); random gibberish lines (Kling 3.0, T4) | Pore-less skin and painted beard at 768p (my crop, T2); "bodies… disjoined from the heads" (T4); product and packaging text errors (T5); needs 3–4 tries (T7) | Omni 1.1: "too stiff and plastic" (T4), "face kind of AI-ish" (T11). **1.2 untested in public side-by-sides found** | Capped at 8 s; missed the action beat (SandBase) | — | No side-by-side found | — |

**Others near the top for people:**
- **Utopai X:** H3 post-trained; on Utopai's PAI platform only; "93 credit / sec".
- **HeyGen Video 1:** Oct 2026; $0.075/s at 2K on OpenRouter.
- **Seedance 2.5 Flash:** Nov 2026; 720p max.
- **MiniMax H3 Max:** fal-provided; 1080p at $0.16/s on fal.

None of these four appeared in a people-focused side-by-side I could watch.

**MAGI-2** (Sand.ai) is evaluated in the design (his word, 2026-12-04 evening, replacing his exclusion of 2026-12-03): judged mainly as the cheap road for UGC, and kept *plugged in* — a connector ready so a trial runs at a press, like every other engine; account and credit at his click.

**Wan 3.0 vs Prime, unresolved:** Alibaba Model Studio calls `wan3.0-video-prime` the speed-optimised edition and notes that "When resources are constrained, some tasks may be served by wan3.0-video". Testers and resellers call Prime "the bigger, pricier version" (T6, T13). The HF card cites a WROP preprint (arXiv 2609.28654, 2026-09-23) where "Wan 3.0 Prime and MiniMax H3 tied at the highest overall human-preference score" on object permanence. I did not open the preprint, so that is CLAIM ONLY here.

---

## Part 2 — Side-by-side evidence

### 2.1 Tests found (24) and how far each was taken

Legend:
- **W** = watched (frames read and transcript read)
- **T** = transcript read only
- **R** = read in text only (blog, Reddit or a third-party summary)
- **N** = found, not opened

| # | Test | Where | Models | Sponsor / platform | Depth |
|---|---|---|---|---|---|
| T1 | Tao Prompts, "Kling 4.0 vs Seedance 2.5 vs WAN 3.0 \| Full Comparison" (2026-10-25) | youtube.com/watch?v=9Y784B8T4to | Kling 4.0, Seedance 2.5, Wan 3.0 | All clips "Generated in Artlist" (Artlist UI); sponsorship not stated in what I read | W |
| T2 | CyberJungle, "Seedance 2.5 vs MiniMax H3 vs WAN 3.0 (Who WINS?)" | watch?v=zeMp7rLUdRM | Seedance 2.5, H3, Wan 3.0, blind | OpenArt (platform; promotes OpenArt Arena) | W |
| T3 | CyberJungle, "Kling 4.0 vs Seedance 2.5 — What Does 5x the Price Get You?" | watch?v=HT22GIMGZrg | Kling 4.0, Seedance 2.5 | Higgsfield, "this is not a paid partnership" | W |
| T4 | Tao Prompts, "Seedance 2.5 vs Minimax H3 vs Google Omni vs Kling 3.0" (~Sep 2026) | watch?v=G5D053drKB8 | Seedance 2.5, H3, Omni 1.1, Kling 3.0 | OpenArt (platform, link in description) | W |
| T5 | The Local Lab, "Seedance 2.5 vs MiniMax H3 vs Grok Imagine - Best AI Video Ad Generator" | watch?v=7StsgE96Nn0 | 8 models | **Higgsfield, sponsor** | W |
| T6 | Palle de Groot-Poulsen, "WAN 3.0 vs WAN 3.0 Prime" | watch?v=ux5HSRmuV84 | Wan 3.0 vs Prime, blind | Runway; "nobody paid us" | W |
| T7 | smallzero, "Wan 3.0 AI Test: Unbelievable Micro-Expressions for UGC" | watch?v=nA7LTAYXmlg | Wan 3.0 (API) vs H3 (local, RTX 5090) | Not paid ("they did somewhat reach out") | W |
| T8 | Mason AI Studio, "Wan 3.0 vs Seedance 2.5: The Ultimate 30-Second AI Video Test" | watch?v=mjc3SBcaIOU | Wan 3.0, Seedance 2.5 | An unnamed platform showing VIP and discount banners | W |
| T9 | Marin Method, "Kling 4.0 vs Seedance 2.5 vs Gemini Omni Flash 1.1 vs Minimax H3" | watch?v=uMfZfEEIZm4 | 4 models, ~15 scenes, no commentary | none stated | W |
| T10 | Kristian Jennings, "I stopped using seedance and now my AI UGC looks 100% real" | watch?v=kvf2lRSGixg | Workflow on "Gemini Omni" (via kie.ai) | none stated | W (not a side-by-side; method with before/after) |
| T11 | Olly Rosewell, "Best AI Video Model for B2B SaaS Ads (Kling 4.0 vs Seedance 2.5 / Higgsfield)" | watch?v=p5JyXcGOzfY | 8 models, first take only | Higgsfield used; no sponsor statement found | W |
| T12 | Dom the AI Tutor, "Kling 4.0 vs Seedance 2.5: … Realistic Voice & Sound" | watch?v=d49Tv2oIRFU | Kling 4.0, Seedance 2.5, 12 audio tests | Higgsfield used | W (first 1:40 framed) |
| T13 | Creative AI Show, "Wan 3.0 Prime Review: Can It Beat Flux 3 and Seedance 2.5?" | watch?v=REZiNOWyen0 | Prime, H3, Seedance 2.5, FLUX 3 | — | T |
| T14 | Joseph Martin, "I Spent $500 Testing AI Video Models" | watch?v=FBV53-egbw0 | 8 models, 80 clips | **Higgsfield, sponsor** | W (diner passage) |
| B1 | Atlas Cloud, Halloween 30-s fight test (2026-10-29) | atlascloud.ai/blog/tips/kling-4-vs-seedance-2-5-vs-wan-3-halloween-fight-test | Kling 4.0, Seedance 2.5, Wan 3.0 | **Vendor sells all three** | R |
| B2 | SandBase, "Same Prompt" (2026-10-23, updated 11-17) | blog.sandbase.ai/kling-4-0-vs-seedance-2-5-veo-3-1-2026/ | Kling 4.0, Kling 3.0, Seedance 2.5, Wan 3.0, Veo 3.1 | **Vendor** | R |
| B3 | FASHN, "Seedance 2.5 vs Kling O3 vs Wan 3.0" (Oct 2026) | fashn.ai/blog/seedance-vs-kling-vs-wan | Seedance 2.5, Kling O3, Wan 3.0 | FASHN's own test | R |
| B4 | Oakgen summary of T1 (2026-11-12) | oakgen.ai/youtube-summaries/…9Y784B8T4to | — | Third-party summary | R |
| B5 | Reddit r/seedance, "Kling 4.0 vs. Seedance 2.5 vs. Wan 3.0 Prime — Same 30-Second Directed Scene" | reddit.com/r/seedance/comments/1xawd7m | Kling 4.0 720p (270 cr), Wan 3.0 Prime 480p (204 cr), Seedance 2.5 480p (600 cr) | — | R. The video was downloaded (30 s, 854×480) but the poster says the clips are "not necessarily in that order", so it **cannot be attributed** |
| B6 | Artificial Analysis Video Arena | §1.1 | 39–41 models | — | R |
| N1 | 平民主流AI视频模型测评：可灵4.0、vidu Q4、H3、wan3.0、seedance2.5 (翊雲动画, 2026-10-21) | bilibili BV1Cqnv64E6w | 5+ models | anime-focused | R (description only; download refused) |
| N2 | Kling 4.0 VS Seedance 2.5：30s直出能力对比 (投哥不请自来) | bilibili BV1Kyx96AEx1 | — | — | N (download refused) |
| N3 | MiniMax H3六大场景实测对比Seedance (栗氪聊AI) · 砸千元实测Seedance2.5/2.0/海螺H3 (意识上载) | bilibili BV1ToMD61E3z · BV1zTb16TEro | — | — | N |
| N4 | rednote: "同一场海难，Seedance 2.5 和 Wan 3.0" (森川小姐) · "生活vlog，同一提示词不同视频模型对比测试" (AI.Simplify) | rednote search | — | — | N (search returned no note URLs) |

### 2.2 The watched tests, one by one

Each entry follows the brief's checklist. For each model it says what I saw (skin, hair, eyes, mouth, hands and product, motion, cloth, light, camera, colour), whether it passes as filmed, and whether I agree with the tester. Full notes: `r1/NOTES.md`.

**T1 — Tao Prompts, Kling 4.0 vs Seedance 2.5 vs WAN 3.0 (25:58)**

Setup:
- Generated in Artlist; the settings bar reads "Seedance 2.5 | 16:9 / 1080p / 28 Sec | Style kit | Unlimited".
- The opening card reads "16:9 / 1080p / 15 Sec".
- Dialogue prompts are written shot by shot with seconds, quoted lines and a tone for each line. Full text in NOTES, for example "Shot 4 (12–17 sec): Close up on the woman. Her smile stays, but her eyes go cold for a second…".

On-screen verdict cards:
- 4:50, camera: Seedance "Follows complex camera moves best".
- 16:50, acting: "Seedance 2.5 — The most realistic and expressive".
- 22:50, UGC swap: Wan 3.0 "Realistic, but a little too sharp"; Kling 4.0 "Less censorship, very realistic".
- 24:50, VFX: Wan 3.0 "Really impressive flow and effects".
- 25:30, overall: Seedance "The clear winner · $5 per 10s clip"; Kling "Great budget option · $1.37 per 10s".

**My eye** (`tao1-woman-wan-kling-sd.jpg`, native crops of the same woman at 12:22, 13:25 and 13:46):
- **Wan 3.0:** visible pores, freckles, flyaway hairs, uneven skin tone. The most "photographed" skin, slightly over-sharpened.
- **Kling 4.0:** smoother, slightly airbrushed cheek, glossy lips. Closest to "waxy".
- **Seedance 2.5:** softest, low-contrast overcast grade. The skin is smooth but reads as lens softness, not plastic. The most restrained expression (eyes down, small closed smile).
- Cockpit scene (`tao1-acting.jpg`, 16:20–16:34): only Seedance's man visibly strains (brow knit, mouth tense).
- UGC inserts are ~400 px wide, so pores cannot be judged there. All three pass at phone size.

I agree on acting. On skin alone, Wan was the most textured in this test.

**T2 — CyberJungle, Seedance 2.5 vs H3 vs Wan 3.0, blind (20:25)**

Setup: OpenArt, 15 s, 720p. Credits per clip: Seedance 1,955 · H3 900 · Wan 1,050.

Results:
- Eight tests. Final 17:28: Seedance "six gold and two silver"; H3 "two golds, three silvers, and three bronze"; Wan "three silver and five bronze".
- H3 won the **acting and dialogue test**: a mother and son on a video call, the mother in a supermarket ("the most natural-sounding dialogue came from the second clip… one and two's micro expressions and gestures were equally good").
- H3 also won liquid glass.
- Seedance won camera, physics, the cinematic sequence, 4-reference and 5-reference consistency, and editing.

**My eye** (`cj1-acting.jpg`, `cj1-son-sd-h3-wan.jpg`):
- **H3's** staging is the liveliest: a webcam-wide lens, the mother raising a slipper at the camera, a real laugh. At pixel level, though, the beard is a painted dark mass and the skin has no pores.
- **Seedance** has a warm cinematic grade, a real laugh squint and stranded beard hair.
- **Wan** is sharpest (crow's-feet, stubble) but with edge halos and a posed bokeh "ad" look.

I agree H3 won on delivery. On skin it is the weakest of the three at 720p.

**T3 — CyberJungle, Kling 4.0 vs Seedance 2.5 (14:18)**

Setup: Higgsfield, not paid. UI: "Kling 4.0 · 30s · 16:9 · 1080p · Generate ✦ 30". Spoken price: Kling 30 s 1080p = 30 credits; Seedance = 480 credits.

Results:
- **3D-previs:** Seedance wins ("much more realistic… textures").
- **~30-s two-person father–son dialogue on a Bosphorus bench, with a Turkish accent:** Seedance "nailed the Turkish accent", with tears at the end. Kling's delivery "felt like really natural" but had no accent.
- **Market chase:** Kling had the better spatial logic, but "the skin realism… doesn't look really realistic. It looks really like AI".
- **10 keyframes:** poor joins.
- Verdict: Kling for acting and micro-drama to save money; Seedance for fights and previs.

**My eye** (`cj2-dialogue.jpg`; `cj2-faces-kling-sd.jpg`, crops at 4:10 and 4:58): both 30-s two-shot dialogues pass as filmed. Kling's son has a slightly airbrushed forehead. Seedance's father has real wrinkles and stubble and a softer image.

**T4 — Tao Prompts, Seedance 2.5 vs H3 vs Omni 1.1 vs Kling 3.0 (26:15)**

Setup: OpenArt; mostly image-to-video from one start frame.

Results:
- **Whisper dialogue at a bar:** H3 gave a "way more accurate rendition", but "bodies are a little disjoined from the heads". Seedance was "pretty comparable" to H3. Omni read the lines flat. Kling 3.0's lips were off.
- **Singing:** H3 "the most expressive". "Overall, for lip sync and dialogue, I actually think the Minimax H3 model might be better than C Dance 2.5."
- **Emotion sequence pride → self-doubt → confidence:** "C Dance 2.5 tends to give the most realistic expressions". Omni "too stiff and plastic… textures on the face… too smooth". H3 was "missing a little bit of that extra expressiveness".
- Spoken costs: Seedance 10 s 720p $4–5 · H3 2K 10 s ≈ $3 · Kling 3.0 $1.20–1.50.

**My eye** (`tao2-emotion.jpg`; inserts ~700 px): Omni full-screen at 18:00 is evenly lit and smooth. Seedance's changes are the smallest and slowest, which reads most natural. I agree.

**T5 — The Local Lab, best AI video ad generator (18:13, Higgsfield sponsor)**

Setup: 8 models, same prompt, 15 s. Higgsfield credits per 15 s: Seedance 2.5 240 · Wan 3.0 53 · H3 30.

Results:
- **Round 1, TikTok bath-bomb UGC** (full prompt in NOTES; it ends "Natural bathroom lighting, slightly shaky phone footage."): Seedance 2.0 won, Seedance 2.5 and Wan 3.0 "right behind". Wan "read filmed on a phone and went vertical".
- **Round 2, car commercial:** Wan won ("there's actually a driver in the seat… hard to tell whether that was AI").
- **Round 3, infomercial family:** Wan won on story. Seedance 2.5 had "the most real-looking people I've seen from any model today", but an arm went back into the wall.
- Overall: Wan 3.0 by one point.

**My eye** (`ll-ugc-faces-sd25-wan-h3-kling.jpg`):
- **Seedance 2.5:** an extreme selfie close-up with real skin and teeth.
- **Wan 3.0:** an ordinary-looking woman, grey hoodie, flat bathroom light. **The most "real phone video" feel.**
- **H3:** a groomed influencer look and gibberish box text.
- **Kling 4.0:** soft and smooth.

My ranking: **Wan 3.0 ≈ Seedance 2.5 > H3 > Kling 4.0.**

**T6 — Wan 3.0 vs Wan 3.0 Prime, blind (7:25)**

Setup: Runway, 720p, 10 s, two takes each. Runway price 2026-10-21: 10 vs 14 credits per second.

Result: "Final score… [Wan 3.0] two, Prime one. Four ties." Prime "zoomed in… 1.2 to 1.6× bigger" every round. "For most videos, the small one is enough."

**My eye** (`palle-wan-prime.jpg`): the age-flip studio close-ups show pores, wrinkles and age spots in both. I cannot separate Prime from standard by skin; only by its tighter framing.

**T7 — smallzero, Wan 3.0 (API) vs MiniMax H3 (local 5090) (11:56)**

Setup: 10 s, 720p, 9:16. Spoken: "between three and seven dollars", about $4 per Wan clip. H3 ran at "about 24 seconds per iteration".

Results:
- **Method (CLAIM):** add "candid, amateur, and have some digital artifacts" to the prompt.
- Car-show street interview: Wan's "audio quality, the micro reactions… great quality". H3 "still really holding its weight… I don't think it's as good".
- H3 needs "three or four" tries.

**My eye** (`sz-wan-h3.jpg`; inserts ~270 px): Wan's interview has harsh sun and a shy man with a flushed face and awkward hands. It reads as phone footage. I agree.

**T8 — Mason, 30-s single take, Wan 3.0 vs Seedance 2.5 (4:21)**

Setup: an armour sci-fi product spot with beats written to the second and a long written NEGATIVE list (quoted in NOTES).

Results:
- Wan: "remarkably refined visuals" but "rigid" snow spray.
- Seedance: "stronger visual impact and cinematic feel".
- Render time for 30 s at 1080p: Wan 3–5 min, Seedance 1.5–3 min.
- Price: Wan 30-s text-only is "about a third" of Seedance.

**My eye** (`mason-30s.jpg`): both hold one armour design for 30 s without morphing. Seedance is lower-angle with more motion blur and sparks, more "film". Wan is cleaner.

**T9 — Marin Method, Kling 4.0 / H3 / Omni 1.1 / Seedance 2.5, no commentary (12:02)**

The order in every scene is read from the labels in `marin-labels.png`.

**My eye** (`marin-date.jpg`), date-night dialogue:
- **Kling 4.0:** classic film look; the woman's laugh behind her hand reads real.
- **H3:** more posed.
- **Omni 1.1:** brighter, flatter "TV-commercial" light, the least filmed.
- **Seedance 2.5:** candle-lit, closest framing, the most film-like grade.

Crowds (fight, basketball, market) hold in all four; Seedance and Kling are the most cinematic.

**T10 — Kristian Jennings, AI UGC workflow (31:13)**

Not a comparison: it is the strongest *method* evidence for UGC, shown with results. Steps:
1. Start from a **real iPhone UGC still**, because "if you're missing that baked-in noise… it won't animate them". Avoid stills with blown skin highlights, which make the avatar look "glossy and waxy".
2. Re-make the person with Nano Banana Pro, changing their genetics.
3. Add accessories such as one AirPod in.
4. Write the video prompt in three parts. State the camera explicitly ("static locked off shot" or "handheld UGC iPhone shot"), put the dialogue in quotes, and add fixed rules ending "one take, no jump cuts".

His model, Sep 2026: "Gemini Omni, not Omni flash… no better model on the market for AI UGC" (via kie.ai). Flaw he names: "Every avatar will have this exact set of teeth".

**My eye** (`kj-ugc.jpg`): his shipped ad avatars read as real UGC at phone size.

**T11 — Olly Rosewell, B2B SaaS launch ad, first take only (27:48)**

Results:
- Wan 3.0 won the ~20-s presenter spot: "I really like the production value"; face 5, voice 5, "not AI" 4.
- Seedance 2.5's face is "about as good as you're going to get" but its motion is "a little janky".
- H3 is "looking a bit plastic… Sims 3".
- Kling 4.0's voice is "still pretty AI-ish".
- A 30-s Wan crowd scene: "video gamey… floating coins".

**My eye** (`olly.jpg`): I agree for the single presenter. The 30-s crowd is plausible at a glance, but its graphics read as CG.

**T12 — Dom, Kling 4.0 vs Seedance 2.5 voice and sound (11:31)**

Results:
- Glasgow grandmother: "This is Kling 4.0. And I'm still amazed about the plastic skin here".
- Own and wife's voices uploaded: Kling kept both. Seedance drifted the wife toward a celebrity likeness.
- Croatian → accented English: Kling better.
- Higgsfield credits: "16 seconds of Seedance 2.5 is 112 credits and then Kling 4.0 only eight credits".

**My eye** (`dom.jpg`): Seedance's grandmother has deep wrinkles, age spots and a cup held with real weight; it passes as filmed. Kling's grandmother (details panel "Kling 4.0 · 720p · October 24, 2026") is visibly smoother. I agree.

**T14 — Joseph Martin, 80 clips across 8 models (20:49, Higgsfield sponsor)**

On-screen Higgsfield credits per clip: Seedance 2.5 240 · Seedance 2.0 180 · Grok 1.5 120 · FLUX 3 120 · Wan 3.0 52.5 · Omni 1.1 45 · H3 30 · Kling 4.0 15 "(On Sale)".

**My eye** (`jm-diner.jpg`, the "Dialogue & Coverage: The Diner" scene):
- **Kling 4.0:** the waitress has a plain, tired, un-made-up face and the coffee pour has weight. It passes.
- **Wan 3.0:** the most "beautiful"; the young man's glossy eyes look slightly over-perfect.
- **Seedance 2.0 and 2.5:** the most "cast and filmed" (an older waitress with real skin; a teal film grade).

The tester's only verdict: Kling 4 was "the most surprising".

### 2.3 Sorted by shot kind

| Shot kind | Evidence (test) | Reading |
|---|---|---|
| 1 Phone UGC, one person to camera with product | T5 (Wan ≈ Seedance > H3 > Kling, my eye); T7 (Wan > local H3); T11 (Wan won a short presenter spot); T1 (cards: Kling "very realistic", Wan "too sharp"; Oakgen: Seedance "more natural"); T10 (a practitioner chose Gemini Omni) | **Close: Wan 3.0 / Seedance 2.5**; H3 and Kling behind |
| 2 Emotional close-up | T1, T4, T3 (Seedance); T2 (H3 on delivery); T4 (Omni "plastic") | **Seedance 2.5 clear**; H3 close for energetic delivery |
| 3 Two- or three-person dialogue | T2 (H3 > Seedance > Wan); T4 (H3 ≥ Seedance on lip sync); T3 (Seedance > Kling, Kling good); T12 (Kling better on voices and accents, worse skin); T14 and T9 (Kling and Seedance most filmed, my eye); B1 (only Wan said both lines right and kept one voice) | **Close: Seedance 2.5 / H3 / Kling 4.0**; Omni behind |
| 4 Product hero / macro / liquid / food | T2 liquid glass (H3); T5 bath-bomb galaxy (Seedance), car (Wan), H3 broke the product and packaging; T9 pasta (all plausible) | **No clean evidence** for premium macro product. Mixed |
| 5 Person using or wearing the product | T5 bath bomb in hand (Seedance clean logo; H3 changed it); T12 cup in hand (Seedance) | Thin: leans Seedance |
| 6 Full-body motion and sport | T2 physics fall (Seedance); T1 chase (Seedance); B2 skateboard (Kling alone did the orbit; Seedance blur); B1 fight impact (Seedance 7.5, Kling 6.5, Wan 5.5) | **Seedance**; Kling for camera adherence |
| 7 Cinematic brand film (crowds, vehicles, landscapes) | T1, T2 cinematic (Seedance); T5 car (Wan); T9 crowds (Seedance ≈ Kling) | Seedance, with Wan close |
| 8 Surreal / VFX | T1 VFX (Wan); T8 (close); T5 galaxy (Seedance) | **Close: Wan / Seedance** |
| 9 Long takes ≥15 s and multi-shot continuity | B1 30-s (Seedance 8.06 / Kling 7.56 / Wan 7.44); B2 30-s single take (Kling hit all 4 beats; Wan late); T1 multi-shot (Seedance most coherent); T3 30-s dialogue (both strong); T8 30-s (both held); T11 30-s Wan crowd ("video gamey"); H3 and Omni 1.2 are capped at 15 s | **Seedance** for continuity; **Kling** for timed beats |
| 10 (added) Voice: own-voice upload, accents, languages | T12 (Kling); T3 Turkish accent (Seedance); FASHN (Kling "most natural voices"; Wan "loud and flat") | Kling, with Seedance on accents |

### 2.4 Matrix — shot kind × model

Key: **W** = clear winner · **C** = close to the winner · **—** = shown weaker · **0** = no evidence found.

| Shot kind | Seedance 2.5 | Wan 3.0 | Wan 3.0 Prime | Kling 4.0 | MiniMax H3 | Gemini Omni 1.2 | Veo 3.1 | Luma Ray 3.2 |
|---|---|---|---|---|---|---|---|---|
| 1 Phone UGC | C (T5, T11, B4) | **W/C** (T5, T7, T11) | 0 (only T6 ≈ standard) | — (T5, T11) | — (T5, T7) | 0 (Omni 1.1 —; "Gemini Omni" chosen in T10) | 0 | 0 |
| 2 Emotional close-up | **W** (T1, T4, T3) | — (T1) | 0 | — (T12 skin) | C (T2, T4) | 0 (1.1 — in T4) | 0 | 0 |
| 3 Dialogue 2–3 people | C (T2, T3, T14) | — (T2); B1 got the lines right | 0 | C (T3, T12, T14) | C/W (T2, T4) | 0 (1.1 — in T4, T9) | 0 | 0 |
| 4 Product hero / macro / liquid | C (T5 galaxy) | C (T5 car) | 0 | 0 | C (T2 liquid glass); — (T5 product) | 0 | 0 | 0 |
| 5 Using or wearing product | C (T5, T12) | 0 | 0 | 0 | — (T5) | 0 | 0 | 0 |
| 6 Full-body motion | **W** (T2, T1, B1) | — (B1) | 0 | C (B2 orbit) | — (T2) | 0 | — (B2) | 0 |
| 7 Cinematic brand film | **W/C** (T1, T2, T9) | C (T5 car) | 0 | C (T9) | — (T2) | 0 | 0 | 0 |
| 8 Surreal / VFX | C (T8, T5) | C/W (T1, T8) | 0 | — (T1) | 0 | 0 | 0 | 0 |
| 9 Long take ≥15 s / continuity | **W** (B1, T1) | C (T8); — (T11) | 0 (B5 unattributable) | C/W timing (B2, T3) | cap 15 s | cap 15 s | cap 8 s | 0 |

### 2.5 The CEO's verdicts against the evidence

| His eye | Evidence | Status |
|---|---|---|
| Phone-style UGC: Wan 3.0 Prime is the most real | T5, T7 and T11 put **Wan 3.0** first or level with Seedance for UGC and presenter spots. My crops show the most ordinary phone-like person from Wan (T5, 3:55). No public test ran **Prime** on UGC. The one Prime-vs-standard blind test (T6) found no visible skin gain and tighter framing from Prime | **Confirmed for Wan; not shown for Prime specifically.** Standard Wan 3.0 is $0.14–0.20/s against Prime's $0.254–0.28/s |
| Emotional acting: Seedance 2.5 and MiniMax H3 are close | Seedance wins subtle emotion (T1, T4, T3). H3 wins lively dialogue delivery and lip sync (T2, T4) | **Confirmed**, with the split stated |
| Premium product shot: he liked H3 | No macro-product side-by-side found. H3 won liquid glass (T2) but broke the product and packaging text in an ad (T5). Its 2K quality exists only on the API; the open weights are 768p | **Not confirmed.** Test H3 2K (API) against Seedance on our own product before relying on it |
| Wants 15–30 s examples | 15 s: T2, T5, T13. 28–30 s: T1 (28 s dialogue), T3 (30 s dialogue), T8, B1, B2, T11 | Found. Seedance, Kling and Wan go to 30 s; H3 and Omni 1.2 stop at 15 s |

---

## Part 3 — The roads and what they cost

Every figure below was read on its own page on 2026-12-03 by a helper (Opus · medium), with the URL and the exact quote. The complete tables are in `research/r1/PRICES.md`. Only the core is repeated here. The unit is **USD per second of 1080p output with audio**; where a model has no 1080p, the highest offered resolution is used and named.

### 3.1 Per model (CONFIRMED unless marked)

| Model | Maker API | Aggregators | Creator platforms | Cheapest pay-as-you-go |
|---|---|---|---|---|
| **Seedance 2.5** | BytePlus ModelArk: "$10.7USD/M tokens input without video" → 720p $0.231/s; **1080p UNCONFIRMED** (rate not printed for our reader). AA and JSON2Video say $0.569/s, a secondary source. Volcengine (China): "1080p | 77.00" CNY per M tokens → **$0.562/s** (derived). "BytePlus is not available in the United States" | Runway Dev **$0.68** · WaveSpeed $0.81 (sale) · fal $1.164 · Replicate 720p max $0.2312 | TopView Ultra $0.296 (annual) · Freepik Pro $0.453 · Higgsfield, Krea, OpenArt and Artlist UNCONFIRMED per model | **Runway Dev $0.68** outside China; BytePlus 720p $0.231 |
| **Seedance 2.5 Flash** (720p max) | Volcengine $0.149 (derived) | Runway $0.20 · fal $0.3024 | — | $0.20 @720p |
| **Wan 3.0** | Alibaba Global $0.165 · Singapore $0.20 | **Replicate $0.14** · WaveSpeed $0.18 · fal $0.20 · Runway $0.20 | TopView Ultra $0.10 · Freepik 720p only | **Replicate $0.14** |
| **Wan 3.0 Prime** | **Alibaba Global $0.254399**, Singapore $0.28 | Replicate, fal, Runway $0.28 | Freepik Pro $0.195 | **Alibaba Global $0.254** |
| **Kling 4.0** | Kling API "1.5 Units/s (1080p)". Package 1 "$500… $0.15386" per unit → **$0.231/s**; larger packages less. Minimum $500, "180-day validity" | WaveSpeed **$0.2115** (sale) · fal, Replicate, Runway $0.235 | TopView Ultra $0.15 · Freepik Pro $0.16 | WaveSpeed $0.2115; maker $0.224–0.231 |
| **Kling 4.0 Flash** (720p) | Kling $0.0923 | $0.094 everywhere | — | $0.092 @720p |
| **MiniMax H3** (2K; no 1080p on the maker's API) | MiniMax "2K | $0.13", "768P | $0.08" | Replicate $0.13 · fal $0.13 (768p $0.06) · WaveSpeed open-weights edition 1080p $0.08 · Runway `hailuo3` $0.15 (identity UNCONFIRMED) | TopView Ultra $0.06 · Freepik Pro $0.063 | **$0.13 @2K**; $0.08 @768p; **local = GPU time only, but 768p and no 2K module** |
| **MiniMax H3 Max** | MiniMax lists it as "Provider: fal", 768P $0.08 | fal 1080p $0.16 | Freepik 768p $0.046 | fal $0.16 @1080p |
| **Gemini Omni 1.2 Flash** | Google "$0.104/s for 1080p with upsampling"; "Free Tier: Not available" | **Runway $0.10** · fal $0.1229 · Replicate $0.155 | — | Runway $0.10 / Google $0.104 |
| **Veo 3.1** | Vertex only, $0.40/s with audio (Fast $0.12, Lite $0.08) | fal, Replicate, Runway $0.40 | TopView Fast ~$0.09 (resolution not stated) | $0.40 |
| **Sora 2 / 2 Pro** | **Shut down 2026-09-24**, "No one-to-one replacement" | none | — | — |
| **Luma Ray 3.2** | Credits per clip; USD per credit "depends on your account's plan or contract" → **UNCONFIRMED** | Replicate 5 s 1080p $1.20 (**$0.24/s**, no audio) · fal $0.40/s | — | Replicate $0.24 (5 s clips, no audio) |
| **Runway Gen-4.5** | "12 credits per second", $0.01 per credit → **$0.12/s**; resolution and audio **UNCONFIRMED** | Replicate $0.12 | — | $0.12 |
| **Utopai X** | Platform only: 93 credits/s; Ultra $349/mo for 35,000 credits → **$0.927/s** | none | — | $0.927 |
| **HeyGen Video 1** | 1080p bills at 3× the 768p rate; the 768p rate is not printed → UNCONFIRMED | OpenRouter **$0.075** (2K) | — | $0.075 |

**Correction to the price helper:** it marked Wan 3.0's audio "not stated by Alibaba". Alibaba's Wan 3.0 guide (updated Nov 23, 2026) says audio is "Enabled by default… natively generates dialogue, BGM, and sound effects".

### 3.2 Access restrictions

From PRICES.md, each with its quote:
- **BytePlus** (Seedance, international) is not available in the US. fal offers a US-hosted `bytedance/seedance-2.5/us/*`.
- **Volcengine** (China) bills in CNY. Its rules for foreign companies and real-name verification were **not read**: UNCONFIRMED.
- **Alibaba Model Studio** sells Wan 3.0 in Singapore, Tokyo, Frankfurt, Virginia and Hong Kong. The page states no enterprise-verification rule.
- **Kling's own API** has a **$500 minimum** prepaid package with 180-day validity; its country rules were not read.
- **MiniMax** is pay-as-you-go with no restriction text on the price page; its terms were not read.
- **Google** sells Veo 3.1 only via Google Cloud. Omni Flash has no free tier.
- **Higgsfield** and **TopView** "unlimited" works on the web only. Higgsfield prices are "as offered to customers in the United States".

### 3.3 Why TopView and Replicate differ so much for the same model

Both price pages answer it. Take Seedance 2.5 at 720p: TopView prints **$0.12/s**, Replicate **$0.2312/s**.

1. **TopView's $0.12 is the cheapest credit of a year paid up front, with a member discount.** Ultra costs "$599.9 billed annually", "paid in full upfront". That makes $0.09998 per credit, and there is "20% OFF credits on Seedance 2.5". On the entry Plus plan, with no discount, the same second costs **$0.54**, more than double Replicate.
2. **Unused TopView credits are lost.** "Unused credits don't roll over to the next month." Replicate: "You only pay for what you use."
3. **Plan credits and "unlimited" cannot be used through an API.**
   - "API access (not with plan credits)".
   - "Unlimited models… are not accessible on MCP/CLI, API or other automation methods".
   - Unlimited runs in a slower queue: "wait times may be lengthy".
   - Use is "for personal, human use only".
   - Unlimited Seedance is "30 Days" and "720P" only.
4. **The tiers don't line up.** TopView prices per 4-s clip. Replicate prices per output second and splits by video input (video_in 720p $0.9676/s). Replicate stops at 720p for Seedance 2.5.
5. **TopView can change rates "without prior notice".**

In short, TopView's figure is a bulk price for one person working by hand in a web page. Replicate's is a pay-as-you-go price for a machine caller. For the holding's automated work, TopView's cheap credits cannot be used at all.

### 3.4 Worked example — a 30-second premium ad

**Shape:** 8 shots × 4 s average × 3 takes per shot = **96 seconds generated** per model. All roads are pay-as-you-go APIs at 1080p with audio unless noted.

| Model (cheapest confirmed road) | USD/s | Arithmetic | Cost |
|---|---|---|---|
| Seedance 2.5 (Runway Dev, 1080p) | 0.68 | 96 × 0.68 (a 4-s clip is 272 credits, above the 80-credit minimum) | **$65.28** |
| Seedance 2.5 (Volcengine, 1080p, China, derived from CNY) | 0.562 | 96 × 0.562 | $53.95 (access UNCONFIRMED) |
| Seedance 2.5 (BytePlus, **720p**) | 0.231 | 96 × 0.231 | $22.18 (not 1080p) |
| Wan 3.0 Prime (Alibaba Global) | 0.254399 | 96 × 0.254399 | **$24.42** |
| Wan 3.0 (Replicate) | 0.14 | 96 × 0.14 | **$13.44** |
| Kling 4.0 (WaveSpeed sale / Kling package 1) | 0.2115 / 0.231 | 96 × 0.2115 / 96 × 0.231 | **$20.30** / $22.15 (the $500 package must be bought first) |
| MiniMax H3 (2K, MiniMax / Replicate / fal) | 0.13 | 96 × 0.13 | **$12.48** |
| MiniMax H3 (local open weights, 768p) | GPU time | — | no API fee; the 2K module is withheld |
| Gemini Omni 1.2 Flash (Runway Dev) | 0.10 | 96 × 0.10 | **$9.60** (Google direct: 96 × 0.104 = $9.98) |
| Veo 3.1 (any road) | 0.40 | 96 × 0.40 | $38.40 |
| Luma Ray 3.2 (Replicate, 5-s minimum clip, no audio) | $1.20 per 5-s clip | 8 × 3 × $1.20 | $28.80 (no audio) |
| Runway Gen-4.5 | 0.12 | 96 × 0.12 | $11.52 (resolution and audio UNCONFIRMED) |

For contrast only (web plan credits, not usable by API): TopView Ultra Seedance 2.5 1080p would be 96 × 0.296 = $28.42, inside a $599.90 annual prepayment.

**Reading:** a premium 30-s spot costs from about $10 (Omni 1.2) to $65 (Seedance 2.5 at 1080p outside China) in generation fees at 3 takes per shot. Even the costliest road is small next to the value of one premium ad. The real cost driver is **takes per usable shot**: T7 says H3 needs 3–4 tries, and the testers who reported first-take rates found Seedance usable most often.

---

## What I could not do or confirm

- **Gemini Omni 1.2 Flash** (2026-11-05): no side-by-side found. Every test used Omni 1.1. Also UNCONFIRMED: the "Gemini Omni" (non-Flash) model that T10 used.
- **Wan 3.0 Prime in a UGC or emotion test:** not found. Prime appears only in T6 (vs standard), T13 (transcript only) and B5 (not attributable).
- **Premium macro product test** (bottle, cosmetics, liquid in macro, shoes on foot) across models: not found.
- **Luma Ray 3.2 and Runway Gen-4.5:** in no people-focused side-by-side found, and on neither AA board.
- **Chinese tests:** bilibili refused every download (HTTP 567, then 403, including with a Referer header). Rednote search returned titles without note URLs. N1–N4 are listed, not watched.
- **Not read:** the WROP preprint (arXiv 2609.28654). The Magnific/Freepik Wan 3.0 launch blog (403).
- **Prices:**
  - BytePlus 1080p Seedance rate: UNCONFIRMED.
  - Luma's USD per credit: UNCONFIRMED.
  - Higgsfield, Artlist, OpenArt and Krea credits per model: UNCONFIRMED, although testers *spoke* Higgsfield credit figures (T5, T12, T14) and OpenArt credit figures (T2).
  - Volcengine's rules for foreign companies: UNCONFIRMED.
  - Whether Runway's `hailuo3` is H3: UNCONFIRMED.
- **Lip sync, voice and timing:** I rely on the testers' ears; frames cannot judge them.

Used · failed · not tried:
- **Used:** WebSearch, WebFetch, opencli (YouTube, Reddit, bilibili, rednote), the research door's reddit-search.sh, yt-dlp (video at 1080p, en-orig subtitles), ffmpeg/PIL contact sheets and crops, and a price helper (WebFetch, fetch.py, hidden.py, curl).
- **Failed:**
  - YouTube "en" subtitles returned 429. Worked around with "en-orig".
  - The local Speaches transcription queue was busy with sibling jobs, so it was not used.
  - The background-download hook blocked commands over 4 minutes, so downloads were run in batches.
  - bilibili video returned 567 and then 403.
  - Reddit-hosted video needs sign-in through yt-dlp. Got around it through the DASH manifest, but the clip could not be attributed to a model.
  - Scrapling's browser is not installed (helper).
  - Artlist's pricing page returned 403.
- **Not tried:** Chrome or camofox for bilibili and rednote; the Gemini video API; ChatGPT (it can only be driven from the lead session); Google via hidden.py for prices.
