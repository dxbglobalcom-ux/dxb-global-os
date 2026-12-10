# AI video model prices by road — read 2026-12-03

All pages were read on **2026-12-03**. "Figure as printed" is copied from the page. The USD/s column is
normalised to **one second of 1080p output with audio**. Where a road doesn't offer 1080p, the highest
resolution it offers is used and named. Arithmetic is shown.

**CONFIRMED** means the figure was read on that road's own page today. **UNCONFIRMED** means it could not
be read there, and no estimate was put in its place.

Conversion rates: ECB reference via frankfurter.dev, dated 2026-12-02. 1 USD = 6.6605 CNY, 1 USD =
0.92115 EUR, so 1 EUR = 1.0856 USD.

Plan credit prices used below:

| Platform | Plan | Price | Credits | USD per credit |
|---|---|---|---|---|
| TopView | Ultra (annual) | $599.9/yr | 500 × 12 = 6,000 | **$0.09998** |
| TopView | Team (annual) | $672/seat/yr | 6,000 | $0.112 |
| TopView | Business (annual) | $528/yr | 3,000 | $0.176 |
| TopView | Plus (annual) | $432/yr | 1,200 | $0.36 |
| Freepik | Premium | €144/yr | 240,000 | €0.0006 |
| Freepik | Plus | €324/yr | 600,000 | €0.00054 |
| Freepik | Pro | €792/yr | 1.5M | €0.000528 |
| Utopai PAI | Ultra (annual) | $349/mo | 35,000 | $0.00997 |
| Runway Dev | API | — | — | "$0.01 per credit" |

### Seedance 2.5: the token rule

Seedance 2.5 is billed per token. The rule below is printed on fal's Seedance 2.5 page:
`tokens = (output_height * output_width * duration_seconds * 24) / 1024`.

For 1920×1080 that gives **48,600 tokens/s**; for 1280×720 it gives 21,600 tokens/s.

Neither BytePlus nor Volcengine showed its own formula on the pages that could be read. Every USD/s
figure below that was converted from tokens on a maker page is therefore marked *derived*.

---

## 1. Seedance 2.5 (ByteDance)

Audio: Replicate's page says "generates video with synchronized sound"; WaveSpeed's says `generate_audio` "Defaults to true".

| Road | URL | Read | Figure as printed | Unit | USD/s 1080p + audio | Status | Notes |
|---|---|---|---|---|---|---|---|
| BytePlus ModelArk (maker, intl) | https://www.byteplus.com/en/product/modelark/pricing | 2026-12-03 | "Dreamina-Seedance-2.5 \| $6.4USD/M tokens input with video $10.7USD/M tokens input without video" | per 1M tokens | 720p-tier: 21,600 × $10.7/1M = **$0.231/s**. 1080p: BytePlus 1080p rate not printed → **UNCONFIRMED** | price CONFIRMED; 1080p rate UNCONFIRMED | $10.7 ≈ Volcengine's 70 CNY (480p/720p tier) ÷ 6.6605 = $10.51; Volcengine charges more per token at 1080p (77 CNY), so BytePlus's 1080p rate cannot be assumed. The page doesn't list Seedance 2.5 Flash |
| Volcengine Ark (maker, China) | https://www.volcengine.com/docs/82379/1544106 | 2026-12-03 | "Seedance 2.5 \| 480p、720p \| 70.00 \| 42.00"; "1080p \| 77.00 \| 46.00"; "4K \| 31.00 \| 19.00" (元/M token; without video input \| with video input); per-video range 1080p "20.12～78.25" 元/个 | CNY per 1M tokens | 48,600 × 77/1M = 3.742 CNY/s ÷ 6.6605 = **$0.562/s** (*derived*) | CONFIRMED (CNY); USD derived | 1080p per-video range 20.12–78.25 CNY is printed as is |
| Runway Dev API (reseller) | https://docs.dev.runwayml.com/guides/pricing/ | 2026-12-03 | "`seedance2_5` (1080p) \| 68 credits per second of output, plus 34 credits per second of input and reference video … (80 credit minimum per generation)" | credits/s ($0.01/credit) | 68 × $0.01 = **$0.68/s** | CONFIRMED | Reference audio and images are free |
| fal.ai | https://fal.ai/models/bytedance/seedance-2.5/text-to-video | 2026-12-03 | "for 1080p, roughly $1.164 per second of generated video"; "$0.0234 per 1,000 tokens for 1080p" | per 1k tokens / ~per s | **$1.164/s** | CONFIRMED | A US-hosted variant (`/us/`) has the same prices. fal's 480p/720p token price ($0.0214/1k) is exactly 2× BytePlus |
| Replicate | https://replicate.com/bytedance/seedance-2.5 | 2026-12-03 | non_video_in 480p "$0.1028", 720p "$0.2312"; video_in 480p "$0.4304", 720p "$0.9676" "per second of output video" | per s | **No 1080p tier listed**; highest is 720p at **$0.2312/s** | CONFIRMED | Read from the page's embedded billingConfig |
| WaveSpeed | https://wavespeed.ai/models/bytedance/seedance-2.5/text-to-video | 2026-12-03 | "1080p \| ~~$0.90~~ $0.81" (per second) | per s | **$0.81/s** (sale; list $0.90) | CONFIRMED | 10% discount shown struck through |
| Vercel AI Gateway | https://vercel.com/ai-gateway/models/seedance-2.5 | 2026-12-03 | ByteDance route "From $10.70 per 1M generated tokens" (+1 more price); Tencent Cloud route "$0.34/sec \| $0.10/sec+5 more" | per 1M tokens | Same as BytePlus. **1080p tier UNCONFIRMED** (the "+1 more" price was not expanded) | CONFIRMED at "from" price | `resolution` accepts '1920x1080' |
| kie.ai | https://kie.ai/pricing | 2026-12-03 | "bytedance/seedance-2-5 \| ab $0.085 pro Sekunde \| ab 17 pro Sekunde" | from-price/s | 1080p row not in the page text → **UNCONFIRMED** | UNCONFIRMED (1080p) | — |
| TopView Ultra (annual) | https://www.topview.ai/pricing | 2026-12-03 | "Seedance 2.5 1080p 14.8 credits/4s"; Ultra "11.84 credits/4s 20% OFF"; "507 videos" | credits/clip | 11.84/4 = 2.96 cr/s × $0.09998 = **$0.296/s** | CONFIRMED | 30-day unlimited applies at 720p only, see TopView vs Replicate |
| TopView Plus | same | 2026-12-03 | "14.8 credits/4s", "81 videos" | credits/clip | 3.7 cr/s × $0.36 = **$1.332/s** | CONFIRMED | — |
| TopView Business / Team | same | 2026-12-03 | "11.84 credits/4s 20% OFF" | credits/clip | Business 2.96 × $0.176 = **$0.521/s**; Team 2.96 × $0.112 = **$0.332/s** | CONFIRMED | — |
| Freepik/Magnific Pro | https://www.freepik.com/pricing | 2026-12-03 | "Seedance 2.5 1080p 3,160 credits/4s", "474 videos" | credits/clip | 790 cr/s × €0.000528 = €0.417 → **$0.453/s** | CONFIRMED (EUR) | Premium €0.474 → $0.515/s; Plus €0.4266 → $0.463/s |
| Higgsfield | https://higgsfield.ai/pricing.md | 2026-12-03 | Plans only; the page shows no credit cost per model | — | **UNCONFIRMED** | UNCONFIRMED | Scale plan: "Unlimited up to 720p, up to 25s" Seedance 2.5 for 7 or 30 days |
| Krea | https://www.krea.ai/pricing | 2026-12-03 | "5,000 units / month … ~16 Seedance 2.5 videos" | units/video | Resolution and duration not given → **UNCONFIRMED** | UNCONFIRMED | "Unlimited relaxed generations" |
| OpenArt / Artlist / Atlas Cloud / Segmind | see the failed-reads list | 2026-12-03 | No figure readable | — | **UNCONFIRMED** | UNCONFIRMED | — |

### Seedance 2.5 Flash

Top resolution is 720p. Volcengine and Runway say 1080p is not supported ("不支持").

| Road | URL | Figure as printed | 720p USD/s with audio | Status |
|---|---|---|---|---|
| Volcengine | (as above) | "Seedance 2.5 flash \| 480p、720p \| 46.00 \| 28.00" 元/M token | 21,600 × 46/1M = 0.994 CNY/s → **$0.149/s** (*derived*) | CONFIRMED (CNY) |
| Runway Dev | (as above) | "`seedance2_5_flash` (720p) \| 20 credits per second … (52 credit minimum)" | **$0.20/s** | CONFIRMED |
| fal.ai | https://fal.ai/models/bytedance/seedance-2.5/flash/text-to-video | "for 720p … roughly $0.3024 per second" | **$0.3024/s** | CONFIRMED |
| WaveSpeed | https://wavespeed.ai/pricing | "Seedance 2.5 Flash $0.108/second ~~$0.12~~" (starting price) | 720p row not read → **UNCONFIRMED** | UNCONFIRMED |
| Runware | https://runware.ai/pricing | "Seedance 2.5 Flash … 480p \| $0.06781/ second" | 480p only → **UNCONFIRMED at 720p** | — |
| kie.ai | (as above) | "ab $0.0575 pro Sekunde" | **UNCONFIRMED** | — |

---

## 2. Wan 3.0 (wan3.0-video) and Wan 3.0 Prime (wan3.0-video-prime), Alibaba

**Audio.** Alibaba's pages list audio as an *input* modality; output is "Video". Neither page says whether
sound is generated. WaveSpeed's page says "`generate_audio` … Include audio in the output. Default: `true`".
Audio-in-output is therefore **UNCONFIRMED at the maker**.

### Wan 3.0 (standard)

| Road | URL | Read | Figure as printed | Unit | USD/s 1080p | Status | Notes |
|---|---|---|---|---|---|---|---|
| Alibaba Model Studio, Singapore (Intl) | https://www.alibabacloud.com/help/en/model-studio/model-pricing (Last Updated Dec 02, 2026) | 2026-12-03 | wan3.0-video "480P 0.05", "720P 0.1", "1080P 0.2"; free quota "30 s" | per s | **$0.20/s** | CONFIRMED | Billed per video second; failed requests are free |
| Alibaba Model Studio, Global (Virginia, Frankfurt, Tokyo, HK) and Beijing | same | 2026-12-03 | "480P 0.041256", "720P 0.082513", "1080P 0.165025" | per s | **$0.165/s** | CONFIRMED | Same figures for China (Beijing) |
| Replicate | https://replicate.com/alibaba/wan-3 | 2026-12-03 | "1080p $0.14 per second of output video" (480p $0.035, 720p $0.07) | per s | **$0.14/s** | CONFIRMED | Cheaper than the maker's own list |
| fal.ai | https://fal.ai/models/alibaba/wan-3.0/text-to-video | 2026-12-03 | "$0.05 480p, $0.10 720p, or $0.20 1080p" | per s | **$0.20/s** | CONFIRMED | — |
| WaveSpeed | https://wavespeed.ai/models/alibaba/wan-3.0/text-to-video | 2026-12-03 | "1080p \| ~~$1.00~~ $0.90 \| ~~$0.20~~ $0.18" (per 5 s, per s) | per s | **$0.18/s** (sale) | CONFIRMED | — |
| Runway Dev | (as above) | 2026-12-03 | "`wan3` (1080p) \| 20 credits per second" | credits/s | **$0.20/s** | CONFIRMED | — |
| kie.ai | (as above) | 2026-12-03 | "wan 3.0 video \| ab $0.04 pro Sekunde" | from-price | **UNCONFIRMED** (1080p) | — | — |
| TopView Ultra | https://www.topview.ai/pricing | 2026-12-03 | "Wan 3.0 1080p 4 credits/4s" | credits/clip | 1 cr/s × $0.09998 = **$0.100/s** | CONFIRMED | Ultra/Team also include "Wan 3.0 720P 365 Days Unlimited", web only. TopView doesn't say whether this is standard or Prime |
| TopView Plus / Business / Team | same | 2026-12-03 | same | — | $0.36 / $0.176 / $0.112 per s | CONFIRMED | — |
| Freepik | https://www.freepik.com/pricing | 2026-12-03 | "Wan 3.0 720p 200 credits/2s" (no 1080p row for standard) | credits/clip | 720p only: 100 cr/s × €0.000528 = €0.0528 → $0.057/s (Pro) | CONFIRMED (720p) | 1080p not offered for standard |

### Wan 3.0 Prime

| Road | URL | Figure as printed | USD/s 1080p | Status |
|---|---|---|---|---|
| Alibaba, Singapore | model-pricing page (as above) | "480P $0.068/ s", "720P $0.14/s", "1080P $0.28/ s"; free quota "None" | **$0.28/s** | CONFIRMED |
| Alibaba, Global / Beijing | same | "1080P $0.254399/ s" | **$0.254/s** | CONFIRMED |
| Replicate | https://replicate.com/alibaba/wan-3-prime | "1080p $0.28 per second" | **$0.28/s** | CONFIRMED |
| fal.ai | https://fal.ai/models/alibaba/wan-3.0-prime/text-to-video | "$0.28 at 1080p" | **$0.28/s** | CONFIRMED |
| Runway Dev | (as above) | "`wan3_prime` (1080p) \| 28 credits per second" | **$0.28/s** | CONFIRMED |
| WaveSpeed | https://wavespeed.ai/pricing | "WAN 3.0 Prime $0.0675/second ~~$0.075~~" (starting price) | 1080p **UNCONFIRMED** | — |
| Freepik Pro | https://www.freepik.com/pricing | "Wan 3.0 PRIME 1080p 680 credits/2s" | 340 cr/s × €0.000528 = €0.1795 → **$0.195/s** (Plus $0.199; Premium $0.221) | CONFIRMED (EUR) |

Alibaba also notes: "Under resource constraints, some wan3.0-video-prime tasks may be degraded to wan3.0-video."

---

## 3. Kling 4.0 and Kling 4.0 Flash (Kuaishou)

Audio is included. Runway Dev: "Kling 4.0 includes audio and has no audio toggle"; "`kling_4_flash` includes audio at the same price on every endpoint".

| Road | URL | Read | Figure as printed | Unit | USD/s 1080p + audio | Status | Notes |
|---|---|---|---|---|---|---|---|
| Kling API (maker) | https://kling.ai/dev/pricing (read via hidden.py; WebFetch got a JS stub) | 2026-12-03 | "Kling 4.0 \| No Input Video \| 1.0 Unit/s (720p) \| 1.5 Units/s (1080p) \| 3.5 Units/s (4K)"; "Standard Package 1 $500 … discounted unit price $0.15386 3250 units, 180-day validity, no rollover"; Pkg 2 "$2000 … $0.15229, 13135 units"; Pkg 3 "$8000 … $0.14915, 53640 units" | units/s | 1.5 × $0.15386 = **$0.231/s** (Pkg 1); 1.5 × $0.14915 = **$0.224/s** (Pkg 3) | CONFIRMED | Minimum buy $500; units expire after 180 days; HDR adds "+ 0.3 Units/s" at 1080p. The Flagship/Advanced *trial* package tabs did not render |
| fal.ai | https://fal.ai/models/kling/v4/text-to-video | 2026-12-03 | "$0.157 at 720p, $0.235 at 1080p, or $0.549 at 4K" | per s | **$0.235/s** | CONFIRMED | HDR "+$0.047" at 1080p |
| Replicate | https://replicate.com/kwaivgi/kling-v4.0 | 2026-12-03 | "$0.235 per second at 1080p" (no video input); "$0.141 … 1080p" (with video input) | per s | **$0.235/s** | CONFIRMED | — |
| WaveSpeed | https://wavespeed.ai/models/kwaivgi/kling-v4.0/text-to-video | 2026-12-03 | "1080p \| ~~$0.235~~ $0.2115" | per s | **$0.2115/s** (sale) | CONFIRMED | — |
| Runway Dev | (as above) | 2026-12-03 | "`kling_4` (1080p) … List price: 23.5 and 14.1 credits per second"; "List prices apply from December 1, 2026 UTC" | credits/s | **$0.235/s** | CONFIRMED | The 20%-off promotion ended Nov 30 |
| kie.ai | (as above) | 2026-12-03 | "kling 4.0 \| ab $0.0425 pro Sekunde" | from-price | **UNCONFIRMED** (1080p) | — | — |
| TopView Ultra | https://www.topview.ai/pricing | 2026-12-03 | "Kling 4.0 Omni 1080p 6 credits/4s" | credits/clip | 1.5 cr/s × $0.09998 = **$0.150/s** | CONFIRMED | Listed as "Kling 4.0 Omni". Ultra/Team: "Kling 4.0 Omni 720P 30 Days Unlimited" |
| TopView Plus / Business / Team | same | 2026-12-03 | same | — | $0.54 / $0.264 / $0.168 per s | CONFIRMED | — |
| Freepik Pro | https://www.freepik.com/pricing | 2026-12-03 | "Kling 4.0 1080p 840 credits/3s" | credits/clip | 280 cr/s × €0.000528 = €0.148 → **$0.160/s** (Plus $0.164; Premium $0.182) | CONFIRMED (EUR) | — |

### Kling 4.0 Flash (720p only)

| Road | Figure as printed | 720p USD/s | Status |
|---|---|---|---|
| Kling API (maker) | "Kling 4.0 Flash \| No Input Video \| 0.6 Units/s", 1080p "-" | 0.6 × $0.15386 = **$0.0923/s** | CONFIRMED |
| fal.ai | "Video costs $0.094 per second at 720p" | $0.094 | CONFIRMED |
| Replicate (kwaivgi/kling-v4-flash) | "720p $0.094 per second" | $0.094 | CONFIRMED |
| WaveSpeed | "Kling 4.0 Flash $0.094/second" | $0.094 | CONFIRMED |
| Runway Dev | "`kling_4_flash` (720p) \| 9.4 credits per second … 29-credit minimum" | $0.094 | CONFIRMED |

---

## 4. MiniMax H3 and H3 Max

**1080p is not offered by MiniMax for H3.** It offers 768P and 2K, and 2K is the highest; it is used
below. Audio is included: the MiniMax blog (2026-07-31) says "native stereo sound, up to 15 seconds at
2K resolution".

| Road | URL | Read | Figure as printed | Unit | USD/s (2K + audio) | Status | Notes |
|---|---|---|---|---|---|---|---|
| MiniMax API (maker) | https://platform.minimax.io/docs/pricing/overview | 2026-12-03 | "MiniMax-H3 \| 2K \| $0.13"; "768P \| $0.08" (Output Video per second); Highspeed 768P $0.06; Lite 768P $0.04 | per s | **$0.13/s** (2K); 768P $0.08 | CONFIRMED | Input video is billed per second; the first 5 input images are free |
| Replicate | https://replicate.com/minimax/h3 | 2026-12-03 | "768P outputs cost $0.08 per second, and 2K outputs cost $0.13 per second" | per s | **$0.13/s** | CONFIRMED | h3-highspeed 768P $0.03/s, "50% off list price through December 31, 2026" |
| fal.ai | https://fal.ai/models/minimax/h3/text-to-video | 2026-12-03 | "$0.05 per second at 480p, $0.06 per second at 768p, $0.13 per second at 2K and $0.16 per second at 4K" | per s | **$0.13/s** (2K) | CONFIRMED | fal's 768p ($0.06) is below the maker's $0.08 |
| Runway Dev | (as above) | 2026-12-03 | "`hailuo3` (2K) \| 15 credits per second, plus 2 credits per reference image…" | credits/s | **$0.15/s** | CONFIRMED | Runway names it `hailuo3`. **That this is H3 is UNCONFIRMED** |
| WaveSpeed ("Open Weights edition") | https://wavespeed.ai/models/wavespeed-ai/minimax-h3/text-to-video | 2026-12-03 | "1080p \| ~~$0.16~~ $0.08" | per s | $0.08/s at 1080p | CONFIRMED | WaveSpeed's own deployment of the open weights, **not MiniMax's API**; only this edition offers 1080p |
| TopView Ultra | https://www.topview.ai/pricing | 2026-12-03 | "MiniMax H3 2K 4 → 2.4 credit/4s 40% OFF" (scraped as "42.4"); "500 videos" on Plus checks out at 2.4 credits | credits/clip | 0.6 cr/s × $0.09998 = **$0.060/s** | CONFIRMED | Ultra/Team: "MiniMax H3 2K 768P 365 Days Unlimited" (web only) |
| TopView Plus / Business / Team | same | 2026-12-03 | same | — | $0.216 / $0.106 / $0.067 per s | CONFIRMED | — |
| Freepik Pro | https://www.freepik.com/pricing | 2026-12-03 | "MiniMax H3 2K 550 credits/5s" | credits/clip | 110 cr/s × €0.000528 = €0.0581 → **$0.063/s** | CONFIRMED (EUR) | — |

### MiniMax H3 Max (exists; MiniMax lists it as an extended model with "Provider: fal")

| Road | Figure as printed | USD/s at highest resolution | Status |
|---|---|---|---|
| MiniMax API | "MiniMax-H3-Max Provider: fal \| 768P \| All \| $0.08" (output/s), 480P $0.05 | 768P (highest listed): **$0.08/s** | CONFIRMED |
| fal.ai (minimax/h3-max) | "From November 16, 2026, standard rates are $0.05, $0.08, and $0.16 per second at 480p, 768p, and 1080p" | 1080p: **$0.16/s** | CONFIRMED |
| Runway Dev | "`h3_max` (768p) \| 8 credits per second" | 768p $0.08/s | CONFIRMED |
| Freepik Pro | "MiniMax H3 Max 768p 400 credits/5s" | 80 cr/s × €0.000528 → $0.046/s (768p) | CONFIRMED (EUR) |

Audio for H3 Max was not stated on the pages read: **UNCONFIRMED**. H3 Max Turbo is fal
$0.025/s (pricing page) and MiniMax 768P t2v $0.04.

---

## 5. Google: Gemini Omni 1.2 Flash and Veo 3.1

### Gemini Omni 1.2 Flash (audio included)

Vertex: "video outputs (with audio)". The Gemini API page says "native audio".

| Road | URL | Read | Figure as printed | Unit | USD/s 1080p + audio | Status | Notes |
|---|---|---|---|---|---|---|---|
| Gemini API (maker) | https://ai.google.dev/gemini-api/docs/pricing (redirects to aistudio.google.com/docs/pricing) | 2026-12-03 | "$12.00 (video)" per 1M tokens; "$0.104/s for 1080p with upsampling at 8,688 tokens/s"; "$0.209/s for 4K" | per 1M tokens | 8,688 × $12/1M = **$0.104/s** | CONFIRMED | "Free Tier: Not available". 1080p is upsampled, not native. Omni 1.1 requests "automatically route to gemini-omni-1.2-flash" from Dec 3, 2026 |
| Vertex / Gemini Enterprise Agent Platform | https://cloud.google.com/gemini-enterprise-agent-platform/generative-ai/pricing | 2026-12-03 | "Gemini Omni 1.2 Flash \| Video Output \| $12.00"; "8688 tokens per second of 1080p video … (with audio)" | per 1M tokens | **$0.104/s** | CONFIRMED | — |
| Runway Dev | (as above) | 2026-12-03 | "`gemini_omni_flash_1.2` (1080p) \| 10 credits per second, plus 1 credit per reference image or keyframe and 1 credit per second of input video" | credits/s | **$0.10/s** | CONFIRMED | "6-credit minimum per request" |
| fal.ai | https://fal.ai/models/google/gemini-omni-flash/v1.2/text-to-video | 2026-12-03 | "for 1080p, $0.1229 per second" | per s | **$0.1229/s** | CONFIRMED | Plus input tokens at $1.50/M |
| Replicate | https://replicate.com/google/gemini-omni-1.2-flash | 2026-12-03 | "1080p $0.155 per second of output video" | per s | **$0.155/s** | CONFIRMED | — |
| Runware / kie.ai | runware.ai/pricing; kie.ai/pricing | 2026-12-03 | Runware "360p \| $0.02/ second"; kie "ab $0.02 pro Sekunde" | from-price | **UNCONFIRMED** (1080p) | — | — |
| Freepik | https://www.freepik.com/pricing | 2026-12-03 | Only "Gemini Omni 1.1 720 credits/3s" | — | **UNCONFIRMED** for 1.2 at 1080p | — | — |

### Veo 3.1

**Veo 3.1 is no longer on the Gemini API.** Google's Veo page says the preview models
(`veo-3.1-generate-preview`, `-fast-`, `-lite-`) "was shut down on October 22, 2026". It recommends
"Migrate to Gemini Omni Flash". The GA models are only on the Gemini Enterprise Agent Platform (Vertex).

| Road | URL | Read | Figure as printed | Unit | USD/s 1080p + audio | Status | Notes |
|---|---|---|---|---|---|---|---|
| Vertex / Agent Platform (maker) | https://cloud.google.com/gemini-enterprise-agent-platform/generative-ai/pricing | 2026-12-03 | "Veo 3.1 \| Video + Audio generation \| … \| 720p, 1080p \| $0.40 / 1 count"; "4k \| $0.60 / 1 count"; video only "$0.20" | "/ 1 count" as scraped | **$0.40/s** | CONFIRMED (figure) | The unit renders as "1 count"; every reseller prices the same $0.40 per second |
| fal.ai | https://fal.ai/models/fal-ai/veo3.1 | 2026-12-03 | "$0.20 without audio or $0.40 with audio for 720p or 1080p" | per s | **$0.40/s** | CONFIRMED | — |
| Replicate | https://replicate.com/google/veo-3.1 | 2026-12-03 | "with_audio $0.40 per second" | per s | **$0.40/s** | CONFIRMED | — |
| Runway Dev | (as above) | 2026-12-03 | "`veo3.1 (audio)` \| 40 credits per second" | credits/s | **$0.40/s** | CONFIRMED | — |
| **Veo 3.1 Fast**: Vertex | same Vertex page | 2026-12-03 | "Veo 3.1 Fast \| Video + Audio … 1080p \| $0.12 / 1 count" | — | **$0.12/s** | CONFIRMED | fal "$0.15 with audio for 720p or 1080p"; Replicate "$0.15"; Runway 15 cr = $0.15 |
| **Veo 3.1 Fast**: TopView Ultra | topview.ai/pricing | 2026-12-03 | "Google Veo 3.1 Fast w/ audio 3.6 credits/4s" | credits/clip | 0.9 cr/s × $0.09998 = $0.090/s | CONFIRMED, **resolution not stated** | — |
| **Veo 3.1 Lite**: Vertex | same Vertex page | 2026-12-03 | "Veo 3.1 Lite \| Video + Audio … 1080p \| $0.08 / 1 count" | — | **$0.08/s** | CONFIRMED | fal "$0.08 for 1080p with audio" |

---

## 6. OpenAI Sora 2 / Sora 2 Pro: shut down

| Road | URL | Read | Figure as printed | Status |
|---|---|---|---|---|
| OpenAI deprecations | https://developers.openai.com/api/docs/deprecations | 2026-12-03 | "Videos API" and "sora-2, sora-2-pro … sora-2-2025-10-06, sora-2-2025-12-08, sora-2-pro-2025-10-06": Notice "Mar 24, 2026", Shutdown "Sep 24, 2026", replacement "No one-to-one replacement" | CONFIRMED: **shut down 2026-09-24** |
| OpenAI pricing | https://developers.openai.com/api/docs/pricing | 2026-12-03 | No Sora rows on the page | No current price |
| Aggregators | fal / Replicate searches | 2026-12-03 | No Sora endpoint found on fal's model search | n/a |

---

## 7. Luma Ray 3.2

Ray 3.2 renders 1080p in **5 s or 10 s clips only**. Audio is **not stated on any page read**; it has no
audio parameter. The figures below are therefore video-only: **audio UNCONFIRMED (likely absent)**.

| Road | URL | Read | Figure as printed | Unit | USD/s 1080p | Status | Notes |
|---|---|---|---|---|---|---|---|
| Luma API (maker) | https://lumalabs.ai/api/pricing and https://docs.agents.lumalabs.ai/guides/pricing/ | 2026-12-03 | "T2V/I2V (5s) … 1080p 400"; "(10s) … 1,200" credits; HDR "2× SDR"; "HDR + EXR … 3×" | credits/clip | **UNCONFIRMED**: "The dollar value of a credit depends on your account's plan or contract"; usage page: "Do not assume a default rate" | UNCONFIRMED (USD) | Pay-as-you-go "No minimum commitment" |
| Replicate | https://replicate.com/luma/ray-3.2 | 2026-12-03 | "sdr, 1080p, 5 s: $1.20 per output video"; "10 s: $3.60" | per clip | 5 s: $1.20/5 = **$0.24/s**; 10 s: $0.36/s | CONFIRMED | HDR 1080p 5 s $2.40 |
| fal.ai | https://fal.ai/models/luma/agent/ray/v3.2/text-to-video | 2026-12-03 | "A 5-second video costs … $2.00 at 1080p; a 10-second video costs … $4.00" | per clip | **$0.40/s** | CONFIRMED | — |

---

## 8. Runway (current: Gen-4.5)

| Road | URL | Read | Figure as printed | USD/s | Status | Notes |
|---|---|---|---|---|---|---|
| Runway Dev API (maker) | https://docs.dev.runwayml.com/guides/pricing/ | 2026-12-03 | "`gen4.5` \| 12 credits per second"; "Credits can be purchased for $0.01 per credit … Sales tax may apply" | **$0.12/s** | CONFIRMED | **Output resolution and audio not stated** on the page → 1080p and audio UNCONFIRMED. `aleph2` is 28 cr/s with a 56-credit minimum |
| Replicate | https://replicate.com/runwayml/gen-4.5 | 2026-12-03 | "$0.12 per second of output video" | $0.12/s | CONFIRMED | Same resolution and audio caveat |

Runway Dev also resells Seedance, Wan, Kling, Veo, Omni and H3 at the rates given in the tables above.

---

## 9. Utopai X

| Road | URL | Read | Figure as printed | USD/s 1080p | Status | Notes |
|---|---|---|---|---|---|---|
| Utopai PAI (maker, platform only) | https://www.utopaistudios.com/pai | 2026-12-03 | "93 credit / sec" (1080p); Basic "$15 /month … 1000 credits"; Plus "$49 /month, $45 /month Annually, 3500 credits"; Pro "$129 /month, $119 /month Annually, 10000 credits"; Ultra "$379 /month, $349 /month Annually, 35000 credits" | Ultra annual: 93 × ($349/35,000) = **$0.927/s**; Ultra monthly $1.007/s; Pro annual $1.107/s; Basic $1.395/s | CONFIRMED | No API is mentioned on the page; no aggregator sells it. Audio cost not stated ("generate video and audio directly" in Timeline mode) |

---

## 10. HeyGen Video 1

HeyGen's docs say it is "built on MiniMax H3 and post-trained". Audio is included: "Audio \| AAC, 32 kHz stereo, generated dialogue and effects".

| Road | URL | Read | Figure as printed | USD/s 1080p + audio | Status | Notes |
|---|---|---|---|---|---|---|
| HeyGen API (maker) | https://www.heygen.com/ai-video-api; https://developers.heygen.com/heygen-video-1.0-catalog | 2026-12-03 | "$0.02 per second" ("from 480p to 2K"); docs: "`resolution` defaults to `768p` (`1080p` and `2k` bill at 3× the `768p` rate)" | 768p rate not printed on HeyGen's pages → **UNCONFIRMED at 1080p** | CONFIRMED (480p $0.02) | — |
| OpenRouter | https://openrouter.ai/heygen/heygen-video-1 | 2026-12-03 | "from $0.02/second at 480p to $0.075/second at 2K for Video Output"; reference-to-video "$0.025 … to $0.095" | 1080p = 2K by HeyGen's 3× rule → **$0.075/s** | CONFIRMED (2K figure); 1080p = 2K by rule | — |
| Runware | https://runware.ai/pricing | 2026-12-03 | "HeyGen Video 1.0 \| 480p, from text or an image \| $0.02/ second" | 480p only | — | — |

---

## Access restrictions (maker APIs)

| Maker road | Restriction | Source and quote | Status |
|---|---|---|---|
| **BytePlus ModelArk** (Seedance, intl) | **Not available in the United States** | https://byteplus.com/en/blog/dreamina-seedance2-5 (Aug 6, 2026): "(Note: BytePlus is not available in the United States)" | CONFIRMED |
| BytePlus: US workaround | fal hosts Seedance 2.5 on US infrastructure | fal endpoint ids `bytedance/seedance-2.5/us/*`, described as "US-hosted ByteDance Seedance 2.5" (fal models API) | CONFIRMED |
| **Volcengine Ark** (China) | Chinese site, billed in CNY; account and real-name rules **not read** | — | UNCONFIRMED |
| Vercel ByteDance route | Vercel shows ByteDance and Tencent Cloud routes with Headquarters "CN China" | vercel.com/ai-gateway/models/seedance-2.5 | CONFIRMED |
| **Alibaba Model Studio** (Wan 3.0) | Open international regions: Singapore (International), Tokyo, Frankfurt, Virginia, Hong Kong (Global), plus Beijing. The wan3.0 page mentions no enterprise verification or mainland-only rule | https://www.alibabacloud.com/help/en/model-studio/wan3-0-video-prime ("Last Updated: Nov 26, 2026") | CONFIRMED (no restriction stated) |
| **Kling API** | Prepaid packages: **minimum $500**, "180-day validity, no rollover or extension", "20 concurrency" (Pkg 1); a "Business Inquiry" link; no country restriction seen on the pricing page | https://kling.ai/dev/pricing | CONFIRMED (minimum and validity); country rules UNCONFIRMED |
| **MiniMax API** | Pay-as-you-go ("Recharge Now"); plan tiers Starter to Business; no country or verification text seen on the pricing page | https://platform.minimax.io/docs/pricing/overview | No restriction stated (terms not read) |
| **Google** | Veo 3.1 only via Gemini Enterprise Agent Platform (Google Cloud billing); Gemini Omni Flash is paid tier only ("Free Tier: Not available") | aistudio.google.com/docs/veo; aistudio.google.com/docs/pricing | CONFIRMED |
| **OpenAI** | Videos API and Sora 2 models shut down 2026-09-24 | developers.openai.com/api/docs/deprecations | CONFIRMED |
| **Luma API** | Pay-as-you-go "No minimum commitment"; USD rate per credit set by plan or contract; Scale tier "Minimum 4 units" | lumalabs.ai/api/pricing; docs.agents.lumalabs.ai/guides/usage/ | CONFIRMED |
| **Runway Dev** | "$0.01 per credit … Sales tax may apply depending on your location" | docs.dev.runwayml.com/guides/pricing/ | CONFIRMED |
| **Utopai** | Platform only (PAI); no API mentioned | utopaistudios.com/pai | CONFIRMED (no API on the page) |
| **TopView / Higgsfield** (resellers) | Unlimited works only on the web: TopView "not accessible on MCP/CLI, API or other automation methods"; Higgsfield "Unlimited & free gens work only on higgsfield.ai … not available in MCP/CLI, Canvas, or Supercomputer". Higgsfield: prices are "as offered to customers in the United States. Prices in other regions can differ" | topview.ai/pricing; higgsfield.ai/pricing.md | CONFIRMED |

---

## TopView vs Replicate: why they differ so much for the same model

Take the same model at the same resolution: **Seedance 2.5 at 720p**.

- **TopView** prints **$0.12/s**: "Seedance 2.5 -20% : 720P $3.60/30s" and "Seedance 2.5 at $0.12/s — about half the price of Higgsfield".
- **Replicate** prints **$0.2312/s**: "non_video_in, 720p: $0.2312 per second of output video (or around 43 seconds for $10)".

That is nearly 2×. At 1080p TopView Ultra comes to $0.296/s. Replicate has no 1080p tier for this model.
Both pages explain the gap.

**1. The $0.12 is the cheapest credit of a year paid upfront, after a member discount.**

- The figure assumes Ultra's credit price: $599.9 ÷ 6,000 credits = $0.09998 per credit. TopView prints "$599.9 billed annually" and "Annual plans are paid in full upfront."
- It also assumes the tier discount: "Discount for this tier … **20% OFF** credits on Seedance 2.5". 720p is "6 credits/4s" at list price and "4.8 credits/4s" on Ultra; 4.8 ÷ 4 × $0.1 = $0.12.
- On the entry Plus plan ($432/yr for 1,200 credits, so $0.36 per credit) with no discount, the same 720p second costs 1.5 × $0.36 = **$0.54/s**, more than twice Replicate.
- TopView's own comparison table says it uses "Prices from each site's cheapest credit plan. Checked 30 October 2026."

**2. Credits you don't use are lost; Replicate bills only what runs.**

- TopView: "Ultra Annual monthly credits expire at the next monthly grant and cannot be used for API calls." Also "Unused credits don't roll over to the next month."
- Replicate: "You only pay for what you use on Replicate." It is billed "per second of output video", with no subscription or minimum.
- So TopView's per-second price only holds if all 500 credits are used every month. At Replicate's rate, a user making 2 minutes of 720p a month pays about $28. On TopView Ultra the same user still pays $50 a month, spread over the year.

**3. The plan credits can't be used through the API, and "unlimited" is web-only and slower.**

- Plan cards: "API access (not with plan credits)" (Ultra and Team).
- "Unlimited models and Free Generations on plans are accessible only via topview.ai and are not accessible on MCP/CLI, API or other automation methods."
- "Can I use the Unlimited plan with the API? No."
- "Unlimited — wait times may be lengthy." "Unlimited defines credit-free access, not priority speed." "Unlimited generations run in the standard queue, while credit-based generations always run in the priority queue." "Generating videos exclusively in Unlimited Mode may lower the priority of your Unlimited tasks and result in longer queue times."
- Caps and use rules: "Ultra annual plan: … video generation supports up to 6 [concurrent unlimited tasks]", and "Fair Use: This feature is designed for personal, human use only - automation tools, credential sharing, or reselling access are strictly prohibited." "Account Review: If unusual activity is detected, Unlimited access may be temporarily paused."
- Unlimited Seedance 2.5 runs only for "30 Days" and only at "720P". Unlimited Wan 3.0 720P and H3 run for 365 days.
- Replicate is an API, so none of these rules apply.

**4. Resolution and duration tiers don't line up.**

- TopView quotes per 4 s clip ("credits/4s"). Replicate quotes per output second, split by whether a video is given as input. On Replicate, "video_in, 720p" is **$0.9676/s**, four times the plain rate.
- Replicate's Seedance 2.5 stops at 720p. TopView sells 1080p (14.8 credits/4s list; 11.84 on Ultra).

**5. TopView can change the rate at any time.** "We reserve the right to update credit costs at any time, without prior notice."

**In one line:** TopView's low number is a bulk-buyer's price. It applies to someone who prepays $599.90 for a
year, uses every credit through the web UI, and accepts a slow queue for "unlimited". Replicate's
number is pay-as-you-go for a machine (API) caller with no commitment. For automated holding use
(API), TopView's unlimited tier and Ultra plan credits **cannot be used at all**.

---

## Summary: cheapest CONFIRMED road per model (USD per second, 1080p with audio)

| Model | Cheapest CONFIRMED road | USD/s | Caveat | Cheapest pay-as-you-go API road |
|---|---|---|---|---|
| Seedance 2.5 | TopView Ultra (annual) | **$0.296** | $599.90 upfront, web or credits only, monthly expiry | Volcengine 77 CNY/M → **$0.562** (*derived*, China); outside China: Runway Dev **$0.68** (WaveSpeed $0.81, fal $1.164). BytePlus 1080p USD rate UNCONFIRMED |
| Seedance 2.5 Flash (720p max) | Volcengine → $0.149 (*derived*, CNY) | 0.149 @720p | 1080p not offered | Runway Dev **$0.20** @720p |
| Wan 3.0 | TopView Ultra | **$0.100** | Audio not stated by Alibaba | **Replicate $0.14** (Alibaba Global $0.165, Singapore $0.20) |
| Wan 3.0 Prime | Freepik Pro → $0.195 (EUR) | **$0.195** | Annual plan | **Alibaba Global $0.254** (Singapore, Replicate, fal, Runway: $0.28) |
| Kling 4.0 | TopView Ultra ("Kling 4.0 Omni") | **$0.150** | Same plan caveats | **WaveSpeed $0.2115** (sale) / Kling own $0.224–0.231 ($500 minimum) / fal, Replicate, Runway $0.235 |
| Kling 4.0 Flash (720p max) | Kling API | **$0.0923** @720p | $500 package | fal / Replicate / WaveSpeed / Runway $0.094 |
| MiniMax H3 (no 1080p; 2K used) | TopView Ultra | **$0.060** @2K | Plan caveats; also 365-day unlimited on web | **MiniMax / Replicate / fal $0.13** @2K |
| MiniMax H3 Max | fal (1080p) | **$0.16** @1080p | Audio UNCONFIRMED | Same; 768p $0.08 (MiniMax, Runway) |
| Gemini Omni 1.2 Flash | Runway Dev | **$0.10** | +1 credit per reference; 6-credit minimum | Google Gemini API / Vertex **$0.104** (upsampled 1080p) |
| Veo 3.1 | Vertex / fal / Replicate / Runway | **$0.40** | Gemini API preview shut down 2026-10-22 | Same. Fast: Vertex $0.12; Lite: Vertex / fal $0.08 |
| Sora 2 / 2 Pro | — | — | **Shut down 2026-09-24** | — |
| Luma Ray 3.2 | Replicate (5 s clip) | **$0.24** (no audio stated) | Luma's own USD per credit UNCONFIRMED | fal $0.40 |
| Runway Gen-4.5 | Runway Dev / Replicate | **$0.12** | Resolution and audio not stated → 1080p UNCONFIRMED | Same |
| Utopai X | Utopai PAI Ultra (annual) | **$0.927** | Platform only, no API | — |
| HeyGen Video 1 | OpenRouter (2K = 1080p tier) | **$0.075** | HeyGen's own 768p rate not printed | HeyGen 480p $0.02 |

### UNCONFIRMED and failed reads

- **BytePlus:**
  - 1080p token rate and video token formula: docs.byteplus.com pricing tables are JS-rendered and came back empty through WebFetch and fetch.py.
  - hidden.py hit its 20-reads-per-15-minutes budget before a retry.
- **Volcengine:** account rules not read.
- **Luma:** USD per credit is not published.
- **Higgsfield:** credit cost per model is not on pricing.md, the video page or the Seedance page.
- **Artlist:**
  - /ai/pricing is 404 and /page/pricing returned a 404 page.
  - /page/pricing/max gave 403 on WebFetch and "This page couldn't load" on fetch.py.
- **OpenArt:** plan prices were read ($13 / $27 / $44 / $175 per month for 4k / 12k / 24k / 106k credits), but no credit cost per model was in the text.
- **Krea:** units per video are given, but not resolution or duration.
- **Atlas Cloud and Segmind:** no figures in the scraped text.
- **kie.ai and Runware:** only "from" prices (lowest tier) were in the scrape.
- **OpenRouter:** the video filter didn't apply; only HeyGen was read.
- **Runway Gen-4.5:** resolution and audio not stated.
- **Wan 3.0:** audio output not stated by Alibaba.
- **H3 Max:** audio not stated.
- **Runway `hailuo3`:** not confirmed to be the same model as H3.
