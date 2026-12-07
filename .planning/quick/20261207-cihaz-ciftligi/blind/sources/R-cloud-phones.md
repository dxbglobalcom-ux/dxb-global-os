# B89 device farm: road (3), rented cloud phones (Android in a vendor's data centre)

Research hand for the lead. Read 2026-12-07. Every price below was read on that date from the link given.
Labels: **[V]** = the vendor's own claim · **[U]** = user or operator report · **[M]** = measured by me today · **[3P]** = third-party review or advert (often affiliated) · **[D]** = I derived it from [V] numbers, and the arithmetic is shown.
Hosted real iPhones (iRemotech, 0bull, MKY, phonerent, Prox'Easy) are already in `rivals-hardware.md` and are not repeated here.

---

## 0. The answer in five lines

1. **What the "phone" is.** For almost every vendor it is an **Android container (virtual instance) on an ARM server**, not a phone.
   - VMOS states this in writing: "Virtual Android instances based on ARM servers and container technology" [V].
   - VMOS also sells a separate "Cloud Real Phone" tier, "real physical phones deployed in the cloud", from $0.46/day [V].
   - Others say "real ARM" [V], meaning ARM silicon, not a handset.
2. **Google's device check (Play Integrity).** DuoPlus's own help page says its phones pass only **Basic Integrity** by default. Device and Strong Integrity need a user-supplied `keybox.xml`, and the page lists "Telegram" among the places to buy one [V].
   - GeeLark has an "Upload keybox" API, so it works the same way [V].
   - Real technical risk, one line: leaked keyboxes are revoked by Google, so Strong Integrity on these phones can break overnight.
3. **Network.** No vendor gives a real SIM or mobile line. The phone gets a country only through a **proxy you attach**: bring your own, or buy the vendor's residential, ISP or mobile proxy. The SIM, carrier and GPS are simulated from the proxy's country [V].
4. **Control by our agents.** Best is **GeeLark**: open REST API, ADB, shell, file push, webhooks, an MCP server through its CLI, and a single API call that posts one video to TikTok, Instagram Reels and YouTube Shorts.
   - **VMOS** is next: OpenAPI, ADB, scheduled automation tasks, an MCP server, and SDKs.
   - **DuoPlus**: API (1 request/second), ADB, RPA.
   - **MoreLogin** and **Multilogin**: API (MoreLogin's needs its desktop client open), ADB.
5. **Platform outcomes.** Nobody publishes measured survival or reach numbers. Operator reports are mixed: TikTok bans within minutes, Instagram checkpoints at sign-up, zero-view videos, but also running accounts. Reddit is heavily seeded by vendors (see §5).
   - **First pick for a 3–5 country pilot: GeeLark**, with one VMOS "Cloud Real Phone" beside it as a control arm (§B).

---

## A. Comparison table

"Always-on" = one phone running 24/7 for 30 days. "1 h/day" = 60 min × 30 days. Proxy is excluded unless the row says "incl.". Plan fee is shown separately.

| Vendor | What the phone really is | Android · data centres | Always-on / phone-month | 1 h/day / phone-month | Plan fee | Free trial | Network | Control by our agents | Platform reports 2025–26 |
|---|---|---|---|---|---|---|---|---|---|
| **GeeLark** | "Android device hosted in the cloud" [V]. The doc's example ADB endpoint 124.71.210.176 is a **Huawei Cloud ECS in Guangzhou** (ipinfo lookup) [M], so it is hosted on cloud ARM servers, not handsets (my inference). | 9–16 [V] · API regions `cn`, `sgp`, `us` [V] | **$29.90** monthly rental (unlimited minutes), or per-minute capped at $1.20/day = $36 [V] | **$12.60** ($0.007/min) [V]. Cheaper with "Parallels" at $39.90/slot/month, if time-shared [V]/[D] | Base 20 profiles **$13**/mo, 50 profiles **$19**. Pro 20 $19, Pro 50 $29 (monthly pay; the page's default view shows the annual price, 25 % off) [V]/[D] | Free plan: 2 profiles, 10 opens/day, **no API/ADB**, minutes paid [V] | Bring your own http/https/socks5, or GProxy residential, or a built-in dynamic-proxy list (NodeMaven, Bright Data, Decodo, kookeey mobile…). `LocalNetwork` sends traffic out through our own PC's network [V] | REST API (200 req/min, 24,000/h per API; 2-hour block if exceeded), ADB, shell, file upload, webhooks, RPA, CLI + **MCP server**, Synchronizer. **One call posts a video to TikTok, Reels and Shorts** [V] | BHW (2025–26): new Instagram accounts "instantly checkpointed" even with residential proxies [U]. Reddit: "okay overall" [U]. Many seeded posts [3P] |
| **VMOS Cloud** | Standard: **container on ARM servers** [V, in its own docs]. "High-end real machine": Pixel 7 Pro, Android 13. "Cloud Real Phone": **real physical phones** [V] | 10–15 (standard) [V] · Hong Kong and US shown on the price page; nodes in US, TW, SG and others [V] | Standard V08 **$3.30** ($0.11/day). Pixel 7 Pro **$9** ($0.30/day). Cloud Real Phone **from $13.80** ($0.46/day) [V]/[D] | Timing device **$9** ($0.005/min, cap $1/day) [V]/[D] | none found | "Claim free device"; first purchase 25 % off [V]. Size of trial not stated | Sells proxies: static residential $0.05/day (80 countries), dynamic $1/GB, **mobile 5G $1.15/GB**, static DC $0.11/day [V]. SMS numbers from $0.01 [V] | OpenAPI (AK/SK signing), batch ADB, file upload, screenshots, proxy APIs, **automation accounts and scheduled tasks**, callbacks. MCP server (Product Hunt). Android/H5/PC SDKs. Templates: "Publish Facebook Reels", "YouTube Video Publishing" [V] | Reddit Nov 2026: "TikTok permanently banning new accounts after 3 minutes on VMOS" (post removed; a reply blames the fingerprint or a DNS leak) [U]. One "VMOSCloud is a scam" comment [U]. Homepage claims "Play Integrity Passed, Widevine L1" [V, unverified] |
| **VSPhone** (VMOS sister brand; navbar links VMOS) | "virtual Android phone that runs on cloud servers" [V] | 10–17 [V] · HK, ID, TH, SG, US, VN, DE, BR, JP, TW, KR, IT (16+ claimed) [V] | **$3.99** / 30 days (6-core, 4 GB) [V] | same (rental) | none | "Play for Free" [V] | not stated (gaming focus) | Open API listed in nav [V], not read | none found |
| **DuoPlus** (AdsPower's cloud phone is DuoPlus, per AdsPower's glossary) | "real ARM hardware" [V]; product page also says "ARM high-fidelity **emulation**" [V]. Basic Integrity only by default [V] | 10/11/12/15 [V] · "deployed globally", locations not listed | **$13.94** = device $2 list ($0.085 at deepest volume discount) + "Monthly Startup" $11.94 [V]/[D] | **$10.82** = $2 + 1,800 min × $0.0049 [V]/[D]. Product FAQ instead says $0.0045/min, capped at 200 min/day [V] | none | **1 phone for 30 days + 30 min startup** [V] | **No network without a proxy**, one proxy per phone. SIM and cell-tower data simulated for 150+ countries [V]. "Cloud Number" to receive SMS (Android 12A/15 only) [3P citing V] | API at openapi.duoplus.net: **1 request/second per interface**, batch command on ≤20 phones, commands must finish in ≤10 s [3P citing docs]. ADB with an IP allowlist (≤10 IPs). File push, RPA, "AI-controlled cloud phone API", agent skill [V] | Reddit: DNS leaking through a UK proxy, "toggling proxy DNS keeps the leak" [U]. YouTube: "asked to recharge same day" [U] |
| **MoreLogin** | "Android system on cloud-based ARM servers" [V] | 12–17 [V] · locations not published | **$23–25** / 30 days, or per-minute capped $1.50/day = $45 [V] | **$10.80** ($0.006/min) [V]/[D] | Base $9/mo · Pro $10/mo (Pro: 1,200 bonus min, no idle-storage fee) [V] | Free plan: 2 profiles, no phone time [V] | Proxy separate ("proxy resource center") [V] | Local API (desktop client must be open; a headless flag exists) + Cloud Phone Open API, 120 req/min, ADB with a code, one callback type [3P citing docs] | none independent found |
| **Multilogin** | "real Android devices in the cloud (not emulators)" [V]. Its developer listing says "Android OS instances on ARM-based servers" [3P] | 10–16 [V] · locations not published | **~$2 up to $59** [D]. Billing stops after the **first 180 min of one uninterrupted session**, so one unbroken month costs 180 × $0.011 = $1.98; a daily restart costs $59.40 [V]/[D] | **$19.80** ($0.011/min; bulk from $0.0067) [V]/[D] | Pro 10 $11 · Pro 20 $19 · Pro 50 $29 · Business 100 $40 monthly; −30 % yearly [V] | **Free forever, "No card required"**: 1 cloud phone, 30 min one-time [V] | **Premium residential proxy traffic included** (Pro 2 GB/mo, then from $2.275/GB) [V]. Wi-Fi or "cellular mode" (simulated SIM, LTE/5G) [V] | API "automation-friendly", ADB documented, no published rate limit; Postman docs [V/3P]. Smart auto-stop [V] | Reddit threads recommending it come mostly from one account (Sea-List8906) that posts the same pitch across subs: treat as seeded [U/3P] |
| **Redfinger** (cloudemulator.net) | not stated; gaming product | not read · "server locations" behind a click | **$10.95** new user / $12.95 (VIP 4 GB) … XVIP $33.95 per 30 days [V] | same (rental) | none | **Free trial, no card** [V] | not stated | none found for automation | Reddit: "using 6 months, no problem", the only issue is the phone's region [U] |
| **UgPhone** | not stated; gaming | 10/12/13 [V] · HK, DE, JP, US, SG, TW [V] | official USD price **not read** (pricing page refused). Reseller (Lapakgaming MY): UVIP 30 days RM 44.1 [3P] | — | — | "Get Free Trial" [V] | not stated | none | gaming reviews only |
| **LDCloud** | not stated; gaming | ≥10 [3P] | **not published** (recharge amounts $9.99–$139.99 only) [V] | — | — | 4-hour paid trial [3P] | not stated | none | "majority use LDCloud" for idle gaming [U] |
| **AdsPower** | **no own cloud phone**: it opens DuoPlus phones from the AdsPower client [V, glossary] | — | — | — | — | — | — | — | — |
| **Nox / "Now cloud"** | **no such product found** in English sources. A Chinese vendor article mentions "夜神 + proxy" (NoxPlayer, a local emulator) as the old way [3P] | — | — | — | — | — | — | — | — |
| *Others named in 2026* | **Phonebox** (phonebox.dev): cloud Android for AI agents, MCP with 34 tools, parked phone costs $0, **$0.06/min**, $20/mo minimum, no trial [V]. **CoPhone**: virtual phone $14.90/mo, **$24.90 with a real number (calls)** [V]. **Alibaba Cloud ECP**: enterprise ARM cloud phone, outside China from **$15.35/mo** subscription (2 vCPU/4 GB) plus EIP and bandwidth; regions include Singapore and Frankfurt; has a "Mobile Use Agent" [V]. **Huawei Cloud CPH**: regions include HK and Singapore [V], price not read. BitCloudPhone (BitBrowser), StackPhones, OgCloud, IDCbest: named, not studied | | | | | | | | | |

Sources (all read 2026-12-07):
- GeeLark: https://www.geelark.com/pricing/ (read twice: once through the hidden browser, then again with the 50-profile options selected), https://help.geelark.com/billing-basics, https://github.com/GeeLark/geelark-openapi (docs/en/…), https://github.com/GeeLark/geelark-cli
- VMOS: https://www.vmoscloud.com/price (read twice), https://cloud.vmoscloud.com/vmoscloud/doc/en/system/type.html, https://cloud.vmoscloud.com/vmoscloud/doc/en/server/OpenAPI.html, https://www.vmoscloud.com/help/differences-between-standard-cloud-machine-and-highend-real-machine.html
- VSPhone: https://www.vsphone.com/price
- DuoPlus: https://www.duoplus.net/pricing/ (read twice), https://www.duoplus.net/products/cloud-phone/, https://help.duoplus.net/docs/How-to-Pass-Google-Verification, https://help.duoplus.net/docs/api-reference, https://www.duoplus.net/features/android-adb/
- MoreLogin: https://www.morelogin.com/pricing/
- Multilogin: https://multilogin.com/pricing/ (yearly view, then monthly view with the 10/20/50 profile buttons)
- Redfinger: https://www.cloudemulator.net/pricing/
- UgPhone: https://www.ugphone.com/ ; reseller https://www.lapakgaming.com/en-my/ugphone
- LDCloud: https://www.ldcloud.net/recharge
- AdsPower: https://www.adspower.com/glossary/docs/cloud-phone
- Others: https://phonebox.dev/pricing · https://cophone.io/ · https://www.alibabacloud.com/help/en/ecp/billing-of-cloud-phone
- Third-party: https://dev.to/ashish_mehra_18355b5db141/android-cloud-phone-platforms-with-adb-and-api-access-6-options-compared-for-developers-3edc (on MoreLogin and DuoPlus limits) and https://proxys.io/en/blog/life-hacking/duoplus (on DuoPlus billing). Both are [3P]; the DuoPlus row in the first one is written by a DuoPlus employee.

---

## 1. What each "phone" really is

- **VMOS Cloud** is the only vendor that writes the truth plainly, in its API docs ("Product Type").
  - Cloud Phone: "Virtual Android instances based on ARM servers and container technology", from $0.16/day.
  - Cloud Real Phone: "Real physical phones deployed in the cloud, remotely connected via network", from $0.46/day, with "authentic hardware fingerprint" and Zygisk support.
  - Real Device Testing: $0.20/min.
  - Its help page adds that the Standard machine is "a virtual mobile phone", while the High-end Real machine is "a real physical device". [V]
- **DuoPlus** says "not an emulator; it is a real ARM phone" (help) and "Android 15 + ARM high-fidelity emulation" (product page). [V]
  - Its own Play Integrity page: "By default, cloud devices pass Basic Integrity (except Android 15, which requires keybox.xml)." Passing Device or Strong Integrity requires pushing a `keybox.xml` to `/data/misc/google/`.
  - Sources it names for that file: TrickyStore extraction, a public zip, "Telegram" for scale, or "collaborate with phone manufacturers". [V]
  - Basic-only integrity is the signature of an uncertified virtual instance, not of a certified handset.
- **GeeLark** calls it "an Android device hosted in the cloud" [V]. Two clues in its docs:
  - The API offers "Upload keybox" and Xposed patch endpoints [V], the same model as DuoPlus.
  - The documented ADB example host 124.71.210.176 resolves to `ecs-124-71-210-176.compute.hwclouds-dns.com`, AS55990 Huawei Cloud, Guangzhou [M].
- **MoreLogin**: "Android system on cloud-based ARM servers" [V].
- **Multilogin**: "real Android devices hosted in the cloud (not emulators)" [V]. Not independently confirmed. A third-party listing says "Android OS instances on ARM-based servers" [3P].
- **What this means for us.** On every vendor except VMOS's Real Phone tier, what we rent is the same kind of thing as road (2): Android in a container on ARM. The difference is that it is managed, already fingerprint-tuned, and comes with posting automation.

## 2. Prices

The table in §A carries the numbers. The arithmetic behind the derived figures:

- **GeeLark.** Plan prices on the page default to the annual view.
  - Proof: ticking "Monthly rental" moved the total from $21.75 to $44.17, a difference of $22.42, which is $29.90 × 0.75. So monthly-pay prices are the shown price ÷ 0.75.
  - That gives Base 20 profiles $9.75 → **$13**; Base 50 $14.25 → **$19**; Pro 20 $14.25 → **$19**; Pro 50 $21.75 → **$29**.
  - Base 20 = $13 and Pro 20 = $19 also match two outside reviews.
  - Per-minute $0.007, daily cap $1.20 per device, rental $29.90/device/month, Parallel $39.90/slot/month. Minute packs run from 2,000 min for $14 to 10 million min for $45,500 (−35 %).
- **DuoPlus.** The $2/device/month list price is derived from the page's own volume discount: $0.085 ÷ (1 − 0.9575) = $2.00. G2 and Techjockey list about $2 and $1.40 [3P].
- **Multilogin.** The 180-minute billing ceiling per uninterrupted session is a [V] FAQ statement. Whether a phone really stays in one session for a month is not established and must be measured in a trial.
- **Charged extra, everywhere:**
  - Proxy: always, except Multilogin's included traffic.
  - SMS numbers: VMOS from $0.01, DuoPlus Cloud Number.
  - Storage: VMOS 100 GB for $1; MoreLogin $0.03/device/day after 7 idle days on Free/Base.
  - Automation runs: GeeLark RPA runs on phone minutes; AIGC and AI features are billed separately (not priced here).
  - The API itself is free but **gated behind a paid plan** on GeeLark (Base and up) [V].

## 3. Network: does the phone come with a country?

- **None includes a real SIM or mobile line.** The country is set by the proxy you attach, and SIM, carrier, GPS, timezone and language are generated from the proxy's location. [V: DuoPlus, GeeLark `mobileRegion` "follows the proxy", Multilogin]
- **Which proxy, per vendor:**
  - GeeLark: bring your own http/https/socks5, or its own GProxy residential (sticky or rotating), or one-click partners including **kookeeyMobile** (mobile). `netType` 0 = Wi-Fi, 1 = Mobile on Android 12–16. `LocalNetwork` exits through our own PC [V]. That is how a road-(1) digital line on our own machine could feed a rented phone.
  - VMOS: sells static residential ($0.05/day, 80 countries), dynamic ($1/GB), **mobile 5G ($1.15/GB)** and static DC ($0.11/day) [V].
  - DuoPlus: proxy mandatory, one per phone; recommends residential or ISP [V].
  - Multilogin: residential traffic included in the plan; "cellular mode" is meant for mobile or rotating proxies [V].
- **Real lines with a number:**
  - CoPhone's virtual phone "with number" ($24.90/mo, calls) [V].
  - VMOS's "Cloud Real Phone" is a physical phone, but whether it carries a SIM is **not stated**.

## 4. Control by our own agents

- **GeeLark** [V]. Public docs on GitHub, updated 2026-10-30; CLI updated 2026-12-06.
  - API: `POST https://openapi.geelark.com/open/v1/...` with a Bearer token or app-key signature. "Each API is limited to 200 requests per minute and 24,000 requests per hour. If the limit is exceeded, access … restricted for two hours." Error 47002: "The concurrency limit has been reached."
  - **ADB**: `/adb/getData` returns ip, port and pwd for up to 200 phones; login is `glogin <code>`. Shell: execute a command.
  - **Files**: "Upload files to the cloud phone" (gallery push).
  - **Webhooks**: set a callback URL.
  - **Posting** endpoints:
    - Instagram: "Instagram publish Reels video / image".
    - YouTube: "YouTube publish Short / Video".
    - Facebook: "Facebook publish Reels video".
    - Threads, Pinterest, Reddit, X.
    - **`/rpa/task/multiPlatformVideoDistribution`**: "TikTok/Instagram Reels/YouTube Shorts Video Distribution". It takes `scheduleAt`, a per-platform title, up to 10 videos, and the phone `id`.
    - TikTok has login, warm-up, comment and DM tasks. A TikTok video-posting doc sits under the Browser API; the phone-side TikTok post goes through the multi-platform call.
  - Phone management: bulk create (up to 100 per call, Android 9–16, brand and model, region, language, proxy), screenshot, UI dump, GPS set, "Send SMS to cloud phone", live-stream push.
  - **MCP**: `npx -y geelark-cli@latest mcp`, with "Full API Coverage … Built for humans and AI Agents".
- **VMOS Cloud** [V], OpenAPI with access key / secret key:
  - `/padApi/adb`, `/batch/adb`, `/openOnlineAdb` (an SSH tunnel to an adb-proxy; the key is valid for a set number of minutes up to 7 days).
  - `/uploadFile`, `/batchUploadFile`, `/screenshot`, proxy purchase and config APIs.
  - **`/automation/scheduled-tasks/create`**, `/automation/tasks/batch-dispatch`, account binding, task logs.
  - Callbacks (e.g. an SMS callback, `eventType=69`). Android / H5 / Windows SDKs; an OpenAPI spec and llms.txt "for AI & tools".
  - MCP: Product Hunt says "VMOS Cloud MCP available now", HTTP transport, AK/SK [3P]. Not opened (the console page is script-only).
  - Rate limit: **not found**.
- **DuoPlus** [V / 3P]:
  - API at openapi.duoplus.net with the `DuoPlus-API-Key` header, "1 request/second per interface".
  - Batch ADB command on ≤20 phones (each command ≤10 s). ADB through an IP allowlist (≤10 IPs).
  - File push to the phone, cloud drive, RPA templates, "AI-Controlled Cloud Phone API", an agent skill on ClawHub.
  - Note: H.265/HEVC video does not play on the phone's player; transcode to H.264 before pushing [V].
- **MoreLogin** [3P citing docs]: Local API on 127.0.0.1:40000 (the desktop client must run; a headless flag exists) plus the Cloud Phone Open API, 120 req/min per endpoint, ADB with a code passed through adb shell. Postman docs and a GitHub demo repo.
- **Multilogin** [V]: "automation-friendly API", ADB documented, Postman collection. **No published rate limit**. Auto-stop timer.
- **Screen streaming.** Every vendor streams the screen to its own client or web page. For our own viewer, use ADB plus `scrcpy` over the vendor's ADB endpoint (standard Android tooling). VMOS also ships an H5 SDK for embedding the stream [V].

## 5. What the platforms do: operator reports, 2025–2026

**Measured evidence: none published by anyone.**
- No vendor publishes survival or reach figures. A proxy vendor writing about DuoPlus also notes that DuoPlus publishes no detection or survival figures [3P].
- What exists is anecdote, and Reddit in this niche is visibly seeded by vendors:
  - The accounts GeeLarkOfficial and multilogin_en answer threads.
  - Sea-List8906 opens near-identical "which cloud phone?" threads in five subreddits and always recommends Multilogin.

**Instagram**
- BHW thread 1816762 (2025–26): new IG accounts on GeeLark "instantly checkpointed or asks for verification the second it's created". This happened with Nodemaven residential proxies, non-VoIP numbers and 1:1 isolation. Logging in to healthy existing accounts also threw "account not found" errors. [U]
- r/GeeLark (on a vendor post): "The fingerprint of emulated android is something you can't fix … As far as you do not offer SIM card option, you can get banned." [U]

**TikTok**
- r/TikTokMonetizing and r/TikTokshop, Nov 2026: "TikTok keeps permanently banning my new accounts after 3 minutes on VMOS Cloud". The post was removed; a reply blames the device fingerprint or a DNS leak. [U]
- BHW, Jul 2026: cloud phone + US residential proxy + bought accounts, 1 phone and 1 IP each. Test clips got traffic, then a real video got **0 views**. [U]
- r/TikTok: uploading from desktop gets 0 views while the same clip from a phone gets views [U]. This is not a cloud-phone finding, but it shows TikTok weighs the upload path.
- A Middle-East developer using a real phone with a clean US Verizon mobile proxy got 2 accounts banned within 30 min, before posting anything [U]. So real hardware alone does not save a new account.

**YouTube and Facebook**: no operator reports on cloud phones found.

**Industry claims**
- The founder of an iPhone-farm tool says "Android farms tend to get very easily detected" [U, an interested party].
- A Chinese vendor article claims "TikTok risk-control engine 4.0, emulator weight −50 %, 92 % zero-view for new accounts". It cites an unverifiable newsletter [3P]. **Not fact.**

**Play Integrity**
- DuoPlus: Basic only by default, keybox needed beyond that [V, its own doc].
- VMOS homepage: "Google Play Integrity Passed, SafetyNet Passed, Widevine L1" [V]. Level not stated; **not verified**.
- GeeLark: keybox upload API [V]; no statement on its default level found.

**Reading.** For the holding's own named brand accounts posting original films, the risk is lower than for the bought or bulk accounts in these reports. But no source shows that a cloud container looks "as if in that country" to TikTok or Instagram. A small pilot measuring reach against a real phone is the only honest test.

## 6. The testing use (Web Studio)

From a helper's read of each vendor's pricing page on 2026-12-07; all [V].

| Service | Real / virtual | Free allowance | Cheapest paid | API |
|---|---|---|---|---|
| BrowserStack | Real | Trial: Live 30 min, App Live 30 min, Automate 60 min, App Automate 100 min. Open-source plan is web-only | Freelancer $12.50/mo annual (100 min). Live $39. App Automate $199 | Appium / REST |
| TestMu AI (formerly LambdaTest) | Real + emulators | 5 real-device live sessions/month × 2 min; 100 min automation lifetime | Real Device Live $39/mo. Automation $199/mo (annual) | Appium, Espresso, XCUI |
| AWS Device Farm | Real | One-time 1,000 device-minutes ("limited time"; standard is 250) | **$0.17/device-min**; unmetered slot $250/mo; private devices from $200/mo | API, CLI, Appium |
| Firebase Test Lab | Real + virtual | Spark: **5 physical + 10 virtual runs/day**. Blaze: 30 min physical + 60 min virtual daily free | $5/h physical, $1/h virtual | Cloud Testing API, Robo, XCTest. No manual web browser |
| Genymotion SaaS | **Virtual only**, Android | none found | $0.06/min, or $219/device/mo | gmsaas CLI, HTTP API |
| Samsung Remote Test Lab | Real Galaxy (S26 Ultra and Fold8 listed) | Free: 20 credits/day, 1 credit = 15 min (the page also says max 10 h/day = 40 credits, a contradiction) | none | Manual only; automation not established |
| Sauce Labs | Real + virtual | 28-day trial (locked Settings, 10-min manual sessions) | Live $39/mo annual; automated $166/mo | REST, Appium |
| Kobiton | Real | 120 min or 15 days (from a search snippet) | $83/mo for 500 min | Appium, MCP server |
| BitBar | Real | 14-day trial, no card | Live €40/licence; Unlimited €178 | yes |
| TestingBot | Real iOS + Android | "Start free" (size not stated) | **Live €20/mo unlimited**; automated €50/mo for 1,000 min; 1,000 min once for €60 | yes |

Links: browserstack.com/pricing · lambdatest.com/pricing · aws.amazon.com/device-farm/pricing/ · firebase.google.com/docs/test-lab/usage-quotas-pricing · genymotion.com/pricing/ · developer.samsung.com/remote-test-lab · saucelabs.com/pricing · kobiton.com/pricing/ · smartbear.com/product/bitbar/pricing/ · testingbot.com/pricing

**Cheapest good road for the studio**
- Free now: Firebase Spark (5 real-device app runs a day), Samsung RTL for manual Galaxy checks, and AWS's one-time 1,000 minutes to wire up automated runs.
- Manual real-phone web checks: TestingBot Live at €20/mo.
- Pay-as-used automation: AWS at $0.17/min or Firebase Blaze at $5/h.
- The farm's cloud phones (VMOS Real Device Testing at $0.20/min, GeeLark, DuoPlus) also serve as Android test benches, but they are not certified handsets. Use them for "does it run", not for "does it pass on a real Pixel or Galaxy".

---

## B. First pick for a 3–5 country pilot: **GeeLark**

**Why GeeLark**
1. **Our agents can drive it today without a person.** It has an open REST API with published limits, ADB, shell, file push into the phone, webhooks, and an MCP server in the official CLI. One endpoint schedules the same film to TikTok, Reels and Shorts from a named phone. No other vendor documents that much.
2. **Countries are set per phone.** Each phone takes region, language, brand and model, Wi-Fi or mobile network type, and its own proxy. Pre-integrated mobile and residential proxy sources exist, or `LocalNetwork` can carry traffic out through our own line, which links road (1) to road (3).
3. **Pay-per-minute with a daily cap**, plus flat rental. We can measure cheaply before committing.

**What GeeLark does not fix**
- The phone is a cloud instance, not a handset.
- Operators report Instagram sign-up checkpoints on it.

So the pilot should carry **one control arm**: 1–2 **VMOS "Cloud Real Phone"** units (physical phones, from $0.46/day ≈ $13.80/month [V]). Both arms post the same films to the same kind of new brand account, and we compare reach and account health after 14–21 days.

**Monthly bill, GeeLark only, pay monthly, proxies extra**

| Fleet | Always-on | 1 h a day per phone |
|---|---|---|
| **5 phones** | Base (20 profiles) $13 + 5 × $29.90 rental = **$162.50** (annual pay: $9.75 + 5 × $22.43 = **$121.90**) | $13 + 5 × $12.60 = **$76**; or $13 + 1 Parallel $39.90 = **$52.90** if one slot can serve the 5 phones in turn (verify) |
| **50 phones** | Base (50) $19 + 50 × $29.90 = **$1,514** (Pro 50, which adds bulk create, clone and Synchronizer: **$1,524**; annual Pro 50 ≈ **$1,143**) | $19 + 50 × $12.60 = **$649**; or $19 + 3 Parallels × $39.90 = **≈ $139** if slots time-share (verify) |

- **Proxy line, one per phone.** Reference price only: VMOS static residential at $0.05/day ≈ $1.50/phone/month [V]. Mobile proxies are typically far more; that is for the lead to price in the digital-lines lane.
- **Control arm:** 2 × VMOS Cloud Real Phone ≈ **$27.60/month** [V/D].

**Sign-up need**
- **GeeLark**: register at https://app.geelark.com/#/register. The free plan (2 profiles) has **no API and no ADB**, so the pilot needs Base ($13), which means a payment.
  - **Not established**: whether registration is e-mail only, and which payment methods are accepted (the billing help page would not load past its first section).
- For a no-card first look:
  - **Multilogin** states "No card required" on its free plan (1 phone, 30 min).
  - **DuoPlus** gives 1 phone for 30 days plus 30 min.
  - **Redfinger** offers a free trial with no card.

---

## C. What I could not establish

1. Whether any vendor's phone passes **Device or Strong** Play Integrity without a user-supplied keybox. Only DuoPlus states its default (Basic); VMOS's "Passed" claim gives no level.
2. **Data-centre locations** for MoreLogin, Multilogin and DuoPlus, which publish none. GeeLark exposes only `cn`, `sgp`, `us`.
3. Whether VMOS "Cloud Real Phone" carries a real SIM, and in which countries it sits.
4. GeeLark Parallel semantics: can one slot be time-shared across many phones in sequence? The FAQ says "no-minute-charge slots"; unverified.
5. Whether a Multilogin phone really stays one "uninterrupted session" for a month (the 180-minute billing ceiling).
6. Official UgPhone USD prices (the pricing page refused) and LDCloud prices (not published).
7. GeeLark sign-up (e-mail only or not) and payment methods; the VMOS free-trial size.
8. Rate limits for the VMOS and Multilogin APIs; the full VMOS MCP tool list.
9. Any measured reach or survival data on any vendor for Instagram, TikTok, YouTube or Facebook. None exists in public; operator anecdotes only, many seeded.
10. Full text of the BlackHatWorld threads: Cloudflare wall. Only one thread came through the Tavily extractor, and without its replies.
11. X/Twitter operator posts: the research door's X account was frozen at a verification page at 17:30.
12. Not researched here, one line: for posting alone, the platforms' own publishing APIs need no phone at all. Phones add "lives in the country" and "eyes on that feed and its ads".

---

used: Claude WebSearch · fetch.py reading chain (scrapling and Tavily-extract doors) · hidden.py hidden Chrome · Scrapling MCP stealthy_fetch · camofox (hidden; the GeeLark, Multilogin, VMOS and DuoPlus pricing re-reads) · Parallel · Tavily · reddit-search.sh + opencli reddit read · opencli youtube search/comments · yt-dlp subtitles · opencli bilibili/hackernews · gh api (GitHub docs) · curl ipinfo · one helper for Q6 · failed: X (door account frozen at 403 verification, xgate) · Zhihu and one DuckDuckGo site: query (opencli browser target closed) · BlackHatWorld (Cloudflare: hidden Chrome, scrapling solve_cloudflare 403, camofox stuck on the challenge) · scrapling plain fetch (Playwright Chromium not installed) · hidden.py on VMOS and LDCloud (net::ERR_NETWORK_CHANGED; camofox and scrapling covered them) · Google (captcha, Startpage stood in) · You.com (result format not parsed) · not tried: ChatGPT and the sweep (lead-only), Firecrawl, Exa, Instagram/Facebook/TikTok/LinkedIn/Quora/rednote platform search, Trustpilot
