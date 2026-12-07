# The device farm — Jermaine Francois's iPhone farm taken apart, and the build for ours

Read and measured on **2026-12-07**. Nothing was bought, installed outside the scratch folder, signed up for, or
run against a phone. "Claim" means the speaker's or vendor's own words, not verified. "Inference" means my
reading of evidence, labelled as such. Working folder (clones, frames, site copies, helper notes):
`/tmp/claude-1000/s/853872002895/scratchpad/wl1207/farm/`. This file extends `analysis/CHANNELS.md` §8 and
`th-ch/farm.md`; corrections to them are in §7.

---

## BRIEF FOR THE LEAD

**How his farm really works.** Jermaine Francois does not own a rack of phones. In his own YouTube video
("Real iPhones vs Cloud Phones", IAtL2eO8mSQ) he says the iPhones are "all in warehouses", "our supplier takes
care of all of that. We literally just come in, utilize the phones. We built our AI infrastructure over the
top", and that "a very good developer… absolutely cracked it" (he is "not a technical person"). He rents
remote real iPhones (iPhone SE and above, each with its own 4G/5G data plan, "no Wi-Fi, no VPNs, no proxies"),
runs up to five Instagram accounts on each, and sells distribution of clients' reels through them. The live
phone screens in his demos give the mechanism away: every phone shows the iOS **Screen Mirroring** icon in its
status bar, an **AssistiveTouch** button and a round **mouse pointer** — that is a hardware mouse/keyboard (HID)
box per phone plus AirPlay mirroring to a PC, the iMouse-XP type of rig sold in China. In his VSL the video
arrives in the phone's Photos library **while Instagram stays in front** (the Reel picker shows "You have no
media", then the clip appears), which matches the iMouse method: a Shortcut on the phone, fired by the HID box,
fetches the file from the PC and saves it to the album in the background. The "AI" is an agent that drives
the posting flow through those taps (45–80 s a post, then it deletes the clip from Photos), plus a warm-up
routine and account creation from aged Gmail addresses (his words). Instagram only; no TikTok.

**What @Scale is and how it is built.** @Scale is **his own company** — the VSL on automaticscaleup.com opens
"My name is Jermaine. My co-founder and I…". It is a web app, not hardware: Next.js hosted on **Railway**
(Paris edge) behind Cloudflare, uploads go to **Cloudflare R2**, one separate deployment per client on
`<client>.atscaleup.com` (seen: `onlygoddess`, `jermaine`, `app`; domain registered 2026-11-02, the marketing
domain 2026-11-25, same Cloudflare account). The client code shows a device wall, a post composer
(reel/story/carousel, caption, on-video text, trending sound, location "Random US", trial reel, off-grid,
link-a-reel), a schedule, insights, competitor research, and an AI assistant (`/api/ask`, streaming, with
"confirm" cards before it acts). Two measured facts cut his claims down: the device wall's code renders a
number of tiles computed from the real phone list and fills them with **generated names** mapped back onto the
real phones, and his own demo account says **"Select all 39"** under a header of "3939 phones" — the real fleet
on that account is 39 iPhones (~195 account slots), not 3,939. 39 phones × 5 accounts × 3 posts is 585 posts a
day, not 12,000.

**The build for us, in its simplest working form.** iPhones on **iOS 27** (every iPhone 11 or newer and the SE 2
/ SE 3 run it) plugged by USB into one Linux computer, driven by **pymobiledevice3** (GPL-3.0, pushed today):
on iOS 27 it taps, swipes, types, takes screenshots, sets the clipboard and launches apps through Apple's own
developer services — **no Mac, no Xcode, no Apple developer account, no WebDriverAgent, no box**. The video
goes onto the phone the way the shipping iMouse product does it: a one-time **Shortcut** on each phone ("Get
Contents of URL" from our computer → "Save to Photo Album", and the caption to the clipboard so Turkish letters
and emoji paste correctly), started by the worker. Posting is a short Instagram recipe (open → + → Reel → first
tile → Next → paste caption → Share) with a vision model for the screens that differ, a screenshot as proof,
and the clip deleted afterwards. The queue is the holding's own job runtime, fed by the studio's films; the
panel is a living device wall in the OS. Androids are the cheaper, fully-proven second lane (adb push + one
media-scan command + uiautomator2, STF for the wall). **Pilot: 2 refurbished iPhone SE 2022 ($126 each,
Back Market US) + cables on the machine we already have ≈ $260 one-time**; 10 phones + one 12-port farm hub
≈ $1,400–2,000, plus about £5–10 a month per SIM (§5.3–5.4, every price with its link). The market's other
routes cost more: the iMouse box route needs a $38 board per phone and a Windows PC; the WebDriverAgent route
needs a Mac ($899) and re-signing.

**The repositories that carry it.** pymobiledevice3 (hands and eyes on iOS 27), the iMouse/EasyClick docs (the
Shortcut delivery method, proven in shipping products), annayal-consumerxai/prod-FARM-IOS-Core (a complete
open farm: Postgres scheduler, per-phone workers, humanizer, and a 60-line WebDriverAgent patch that saves a
video into Photos — the fallback for phones below iOS 27 if we accept a Mac), onehumanbeing/esp32-iphone-agent
(a $7.49 HID + AirPlay board — the no-Mac fallback below iOS 27; its descriptor already declares mouse
button 3, the iMouse trigger), DeviceFarmer/STF + uiautomator2 + taktik-bot's posting flow (the Android lane).
We write: the per-phone worker, the Instagram recipe, the media endpoint, the queue jobs and the panel.

**What I could not solve, and what solves it.**
1. *Whether the iOS-27 path holds for many phones on one computer and whether a Shortcut launched by the
   worker fetches a 50–200 MB reel without a prompt.* Every piece exists in code or Apple's docs; nobody has
   published the joined chain. **The pilot's first day measures it**: one iPhone on iOS 27, one Shortcut, one
   real reel — time, prompts, file size limit.
2. *Who Jermaine's phone supplier is.* The carrier on his phones reads "Tu Operador" — the name of a
   white-label carrier app of a Spanish MVNO platform (BB Phone Levante SL, Elche), so Spanish SIMs; the rig
   matches iMouse-type hardware; iRemotech (Spain, $50 + $15 SIM a month) fits best, but no page proves it. It does not
   change our build. The logged-in @Scale pages (`https://onlygoddess.atscaleup.com/devices`,
   `https://jermaine.atscaleup.com/devices`) would show the device list, account map and live-view source; they
   need an invite, which we do not have.

---

## 1. Evidence: what his screens and his own words show

### 1.1 His own words (transcribed today)

| Source | What he says (verbatim) |
|---|---|
| @Scale VSL, `https://automaticscaleup.com/media/vsl/master.m3u8` (8 m 31 s; transcript `farm/site/media/vsl.txt`) | [00:13] "My name is Jermaine. My co-founder and I have been in the digital marketing space for the last nine years" · [00:27] "That's why we launched AI remote farms with iPhones… none of this cloud phone stuff" · [00:36] "a completely unique setup for every single device that goes through Apple ID, that goes through SIM cards and phone data… email setups… iCloud setup" · [02:47] "This is with real iPhones, iPhone SEs and above. This is completely remotely, so you don't need to order a box" · [03:03] "We then plug our AI system on top" · [03:11] "a year and a half worth of virtual system data and actions… trained our AI to… mimic the exact behavior of a real human going ahead, creating accounts, posting" · [06:01] "I ideally recommend that you guys would have a Google Drive" · [06:45] "The first thing it's gonna do is upload the content to the device itself because obviously I upload it from my computer" · [07:31] "done in approximately 45 seconds to one minute" · [07:34] "It's also gonna delete the content from the library so it doesn't duplicate" · [08:04] "There is a monthly cost… to not only rent the phone but to have the AI infrastructure built on top… as well as the data plans" |
| YouTube IAtL2eO8mSQ "Real iPhones vs Cloud Phones" (channel @jermainefrancoiss, UC9e4EX99HmFi8v-kSVTrieg) | [2:41] "all the phones in our farm actually have its own 5G data plans… no Wi-Fi correlations, there's no VPNs, there's no proxies" · [3:55] "there are… suppliers out there that sell iPhone farms… But there's no AI built on top of it" · [4:24] "You can have a physical rig… Our supplier takes care of all of that. We literally just come in, utilize the phones. We built our AI infrastructure over the top" · [5:53] "I got a very good developer and he absolutely cracked it… I'm not a technical person at all" |
| YouTube sagHJ_gKUdo "How We Post 12,000 IG Reels A Day" | [0:58] "It's all in warehouses and we have remote access" · [1:28] "We had real virtual assistants logging on to the phones remotely… we tracked all that data… fed that data into our AI" · [7:24] "It literally goes through the camera roll to post" · [7:57] "It's been uploaded to the camera roll. We are now uploading it onto the reels tab" · [8:59] "This is really only for Instagram right now. If you're looking for TikTok, this is not going to be for you" · [9:40] "the AI is now going to go ahead and delete the content from the phone" |
| YouTube u3jUcuWtoig "I Posted 500+ AI Videos in 30 Days" | "We use actual aged Gmails. We don't use iCloud anymore… We don't use SMS phone numbers anymore" (account creation) |
| YouTube Qmvw9IZ0WDo | "we've been running this for about eight months"; "a phone is, I don't know, $100… price this to someone at $200 a phone" (his resale example, not a quoted price) |

Subtitles: `farm/yt/*.txt` (7 videos); the channel lists 35 videos (`farm/yt/list.txt`), 7 about the farm.

### 1.2 What the live phone screens show (frames I looked at)

VSL, 06:20–07:40, phone VQ-4613 (crops `farm/frames/vsl/phrow00-02.jpg`, `status378.png`, `status455.png`):

- **Status bar:** carrier "Tu Operador", **5G**, time 18:22–18:25, then the rotation-lock icon, the **Screen
  Mirroring** icon (screen with a triangle) and a charging battery. → The screen reaches the panel by AirPlay
  mirroring; the phone is on cellular and on a charger.
- **Status-bar layout:** carrier name on the left and time in the centre — the Home-button iPhone layout (SE /
  8), consistent with "iPhone SEs and above". On FD-3963 in sagHJ_gKUdo the layout is the modern one (time on
  the left) — the fleet is mixed.
- **A round dark pointer with a red centre** moves over every screen, and a **grey AssistiveTouch button** sits
  on the right edge. → Input is a mouse (HID) through AssistiveTouch, not WebDriverAgent (WDA taps leave no
  pointer).
- **Idle state:** the phone rests on FaceTime's welcome screen. Instagram later shows the back-link "◀
  FaceTime", and Photos shows "◀ Instagram" — apps are opened by a URL/launch from the front app, not by
  tapping icons (inference).
- **Sequence:** profile of @2.scaletest ("Scale test account - ignore") → New reel picker **"You have no
  media. Your photos and videos will appear here."** → seconds later the picker shows one 0:05 clip → editor →
  caption "Website test xo" → Share → feed shows "Posting to 2.scaletest…" → **Photos "Library · 1 Video"** opened
  to delete it → status back to Ready. → The clip was written into Photos **in the background while Instagram
  was in front**. That rules out a Safari download or a foreground app, and matches a Shortcut run from
  AssistiveTouch (the iMouse way, §3.2) — inference, strong.
- **Home screen of FD-3963** (sagHJ_gKUdo 6:06): stock apps plus **Shortcuts**, **Gmail**, **Telegram** and
  Instagram; Passwords app present → iOS 18 or newer.

### 1.3 The @Scale panel as filmed

- URL (sagHJ_gKUdo 6:06, crop `farm/frames/sag/url3.png`): **`onlygoddess.atscaleup.com/devices?reel=1&when=now&keep=FD-3963`**.
- Sidebar: Home · Operate: Devices, Accounts, Posts, Comments · Create (Beta): Library, Templates, Carousels,
  Videos, Remix, Review · Insights: Insights, Research, Activity · Help · **"Back to admin"** · user card
  "Jermaine Franc… / Customer" (`farm/frames/side_bottom.png`). He is an admin viewing a customer tenant.
- Header: "3939 phones · 16059 of 19695 slots used" (VSL), "15150…", "15352…" in other reels — but the same
  page says **"Select all 39"** (VSL 05:35, `farm/frames/vsl/upd335.png`) and the sidebar badge reads 39. §2.3
  explains the gap.
- Tiles: code names (VQ-4613, FD-3963, LD-1091…), status Ready / Posting / Connecting, accounts on the phone,
  "0 posted · 0 next", "Live is off" until "Live on for all".
- Post form (VSL and sagHJ_gKUdo): tabs Reel · Story · Carousel · Schedule · Accounts; Video "Upload / Drive link /
  Library" ("MP4 or MOV up to 200 MB, or paste a Google Drive link to a video or a folder (a random video is
  posted)"; "Or post a video from a Library folder. Each account gets one it has not posted before"); caption;
  Sound Original / Trending / Search / Link; Text on the video, Top / Upper third; Location None / Random US /
  Type a place; Trial reel, Off the grid, Link a reel, "% of reels"; When: Post now ("within a minute") /
  Schedule. Notice after saving: "Reel saved. It starts now for 1 account: the phones take it within a minute."

---

## 2. @Scale taken apart (site code, panel code, infrastructure)

### 2.1 The marketing site — automaticscaleup.com

- Next.js (Turbopack chunks), Cloudflare in front; CSP allows `connect.facebook.net` (Meta pixel), Cloudflare
  Stream (`upload.videodelivery.net`, `iframe.videodelivery.net`) and `tally.so` (the "Free Audit Call" form
  `https://tally.so/r/5XZ6Pv`). Copy: `farm/site/home.html`, text `farm/site/home.txt`.
- **REA** (`npx rea-agents@6.7.0 analyze-javascript-application`, evidence
  `ev_54a25fcdfa4f6616a089b00122ebf455a9111978b4915f681c270883145ac5e8`, 7 files parsed, one exhausted the
  worker heap): the only network request in the site code is its own analytics beacon `POST /api/e`
  (`2vevqp9jfnhz2.js`, col 36018; it skips `navigator.webdriver` visitors). No panel code lives on this domain:
  `/devices`, `/login`, `/admin`, `/dashboard` all return 404.
- Sections are CMS-driven (`{"id":"vsl","type":"vsl","hidden":false,…}`); all 11 sections are visible; none
  hidden. Editor field labels leak into the page text ("Step 1 label", "Small note (leave empty to hide)").
- Claims on the page: "Each account runs on a real iPhone, up to five accounts per iPhone"; "We create the
  accounts: number, bio and photo"; "Watch any iPhone live, view only"; "Each client gets their own invite-only
  app"; "Connect Claude, Codex or your own tools to your private @Scale app"; "Not an API. Not an emulator. An
  iPhone." No price.
- RDAP: registered 2026-11-25. robots.txt blocks every AI crawler and `/media/`, `/results/`.

### 2.2 The panel — `<client>.atscaleup.com`

- **DNS:** `onlygoddess.atscaleup.com`, `app.atscaleup.com`, `jermaine.atscaleup.com` resolve; random names and
  the bare domain do not (no wildcard). atscaleup.com: registered **2026-11-02** at Cloudflare Registrar; name
  servers `harlan` + `maleah.ns.cloudflare.com` — the same pair as automaticscaleup.com (same Cloudflare
  account, inference).
- **Hosting** (response headers of `/login`): `x-railway-edge: cdg1` → **Railway**, Paris region; Cloudflare
  in front; `x-robots-tag: noindex`; CSP `connect-src … https://f783a72f811466769cb30660c5704b5c.r2.cloudflarestorage.com`
  → browser uploads go straight to **Cloudflare R2**; `frame-src https://www.instagram.com` → posts shown as
  Instagram embeds.
- **One deployment per client:** `onlygoddess` and `app` serve different build hashes of the same app
  (`layout-532d…` vs `layout-b34d…`) — "their own invite-only app" is literal.
- **Login:** e-mail + password, "Ask for a link; it lets you choose a new one". `/devices` → 303 to `/login`.
- **REA on the public client chunks** (evidence `ev_cc7f14929d4cb4f265510df15a295b6c96c0352ca78a94d2befe2562569da624`,
  9 files, 61 modules): requests `GET/POST /api/ask` (assistant, **server-sent events** with event types
  `text`, `status`, `confirm`, `chat`, `done` (carries `used` = quota), `error`), `POST /api/ask/confirm`
  `{id, yes}` (the assistant proposes, the user confirms), `/session-check`, `/version`. Everything else is a
  Next.js **Server Action** (`queuePostsAction`, `savePostOptionsAction`).
- Assistant prompts shipped in the client: "How many accounts can I still make today?", "Which phones have
  free account slots?", "Move my next post to tomorrow at 18:00", "Which competitor reels are taking off now?"
  (`app__layout-532d96b3553f6eb5.js`).
- Post options in code (`8711-…js`, `6057-…js`): "Trial reel: shown to non-followers first (needs the account's
  Trial switch)"; "Off the grid: the reel shows in the Reels tab only"; "Link a reel: links the newest reel";
  "Sound from a link"; per-phone `reelText` lines/niche; "Each post rolls its own dice"; "If a phone cannot do
  one of these, the post goes out without it and says which."
- Live view state per phone: `{online, paused, limited, minutesLeft}` (`5012-…js`) and the notice "Live turned
  off because you left this page" — live viewing is metered in minutes (inference: the supplier's mirroring is
  rationed).
- An onboarding tour with a voice ("Welcome to @Scale… Your N accounts are on M real phones").
- Raw copies: `farm/panel/`.

### 2.3 The "3,939 phones"

`5012.626678701db87d1d.js` (the device wall) does, in its own code:

```js
let E=(0,r.iO)(p.length)                                   // number of tiles from the real phone count
,N=(0,l.useMemo)(()=>(0,r._B)(Math.max(E,1),2026,p.map(e=>e.name)),…)  // E names generated, seed 2026
…l=p[(0,r.vz)(t,p.length)]                                  // tile t shows real phone vz(t, count)
```

and passes `realShown` to the page. The helper functions sit in a chunk only served after login, so their
bodies are not seen. Read with "Select all 39" and the 39 badge: the wall shows each of 39 real phones many
times under generated names, and 3,939 = 39 × 101, 19,695 = 3,939 × 5. **Measured:** the tile count is computed
and the names generated; **inference:** the real fleet on that account is 39 phones.

### 2.4 Who runs it

- Jermaine Francois (VSL "My name is Jermaine. My co-founder and I…"; the admin card "Jermaine Franc…";
  test accounts `@farm.erjermaine`, `@1.scaletest`, `@2.scaletest`; tenant `jermaine.atscaleup.com`). The
  co-founder and the developer are not named anywhere I reached.
- Privacy page: UK ICO as the complaints authority (earlier note). Companies House: officer "Jermaine Bernard
  FRANCOIS", Salford — INVOGUE MARKETING LIMITED (13349446) and HRJF CONSULTING LTD (17129932) (earlier note;
  that it is the same man is likely, not proven).
- His supplier is not named. Candidates and their mechanisms: §3.

---

## 3. How iPhone farms are driven — the routes, with proof

### 3.1 The five ways to drive an iPhone

| Route | Hands (tap/type) | Eyes (screen) | Needs | Video into Photos | Proof |
|---|---|---|---|---|---|
| **A. HID box + AirPlay** (iMouse XP, EasyClick boards, esp32-iphone-agent; **Jermaine's supplier**) | a USB/BT mouse+keyboard via AssistiveTouch | AirPlay Screen Mirroring to a receiver | a box per phone; no Mac, no signing | a Shortcut fired by mouse button 3 fetches from the PC (iMouse) | shipping products; his screens |
| **B. CoreDevice on iOS 27** (pymobiledevice3) | `core-device hid tap/drag/button`, keyboard reports | `display serve-web` / screenshots | iOS 27, Developer Mode, DDI mounted; Linux OK; **no Mac, no account** | not by itself; clipboard text+images; a Shortcut does it | code read (§4) |
| **C. WebDriverAgent / Appium XCUITest** | WDA taps, `/url` opens any URL | MJPEG / screenshots | a Mac with Xcode to build+sign; free signing ≈ 7 days | **patched WDA `/wda/import-media`** (prod-FARM) | open code + author's 9-phone production write-up |
| **D. Our own signed helper app** | — | — | Mac/Xcode signing | app saves from its Documents | pieces proven, chain not |
| **E. Host-only copy (AFC into DCIM, iTunes/ATC sync)** | — | — | — | **does not work** (Photos keeps its own DB; ATC photo sync undocumented) | maintainer statements (§4.3) |

### 3.2 The delivery method that ships: iMouse XP's Shortcut

From the official iMouse XP help (`https://www.iosautot.cn/XP版帮助文档/功能操作指南/添加快捷指令`) and API docs
(`https://bestmoon-doc.gitbook.io/bestmoon/xp-tool-ios/xp-api-documentation/shortcuts`), read by the helper today:

- "通用控制里面除了按键之外所有的功能都是基于快捷指令的" — every General Control function except key presses
  is built on Shortcuts.
- Setup per phone: the HID box types an iCloud shortcut link into Safari → add the "超级捷径" (Super Shortcut) →
  enter the PC's IP (screenshot shows `192.168.9.9`) → Settings → Shortcuts → Advanced, allow all → Settings →
  Accessibility → Touch → AssistiveTouch → Devices → iMouse → Customize Additional Buttons → **Button 3** = that
  shortcut. First use: tap Allow / Always Allow.
- API: `/shortcut/album/upload {id, album_name, zip, files:["D:\\…mp4"]}`, plus album get/down/del/clear,
  `clipboard/set|get`, `exec/url`, airplane-mode/cellular/Wi-Fi toggles.
- The box presses mouse button 3 → AssistiveTouch runs the shortcut → it fetches from `PC-IP:9911` and saves to
  the album. (The shortcut's exact actions are not published; the reading is the helper's inference from the
  docs.)
- EasyClick iOS does the same through a signed on-phone agent app: `POST /openapi/uploadInsertVideo
  {deviceId, path}` "Agent上传视频到相册" (`https://ieasyclick.com/iosdocs/advance/openapi/album`); its blog: "USB
  HID that can tap still cannot do the album or a custom keyboard without the main program".
- Apple's own building blocks: URL scheme `shortcuts://run-shortcut?name=[name]&input=[input]&text=[text]`
  (`https://support.apple.com/guide/shortcuts/apd624386f42/ios`); "Save to Photo Album" action
  (`https://support.apple.com/guide/shortcuts/apdaf74d75a5`); "Allow Sharing Large Amounts of Data"
  (`https://support.apple.com/guide/shortcuts/apd961a4fc65/ios`).

### 3.3 The delivery method proven in open code: patched WebDriverAgent

`annayal-consumerxai/prod-FARM-IOS-Core` (1,944★, Apache-2.0, pushed 2026-11-28),
`Patches/appium-webdriveragent-8.9.1-absolute-touch.patch` lines 33–77 and 151:

```objc
[[PHPhotoLibrary sharedPhotoLibrary] performChanges:^{
  PHAssetChangeRequest *request = [mimeType hasPrefix:@"video/"]
    ? [PHAssetChangeRequest creationRequestForAssetFromVideoAtFileURL:fileURL]
    : [PHAssetChangeRequest creationRequestForAssetFromImageAtFileURL:fileURL];
  identifier = request.placeholderForCreatedAsset.localIdentifier; } ...
[[FBRoute POST:@"/wda/import-media"].withoutSession respondWithTarget:self action:@selector(handleImportMedia:)]
```

Host side `src/tiktok/post.ts:21-47` posts base64 to `${wdaUrl}/wda/import-media`; 350 MB cap. Author's
write-up: "TikTok on 9 real iPhones", iOS 16–18, one Mac mini, free developer team
(`https://gethandler.ai/tiktok-iphone-farm`) — the author's claim.

---

## 4. The code, brought and read

All cloned `--depth 1` under `farm/repos/` (44 repositories); helper notes with file:line detail:
`farm/notes/ios-code.md`, `farm/notes/android-panels.md`. Nothing was run against a device.

### 4.1 iPhone

| Repo | ★ · licence · last push | What it does — what was seen in the code | Run / needs |
|---|---|---|---|
| **doronz88/pymobiledevice3** https://github.com/doronz88/pymobiledevice3 | 3,167 · GPL-3.0 · 2026-12-07 | Linux/Windows/macOS client for Apple's device services. **iOS 27:** `remote/core_device/hid_service.py` (`com.apple.coredevice.hid.indigo`; `tap()` l.498, `drag()` l.503, keyboard reports l.331, multitouch l.383); `app_service.py:58 launch_application(bundle_id, arguments, environment…)`; pasteboard `pasteboard_service.py:131`; `docs/guides/screen-mirroring.md`: `display serve-web` = live screen, touch, keys, audio, **clipboard text and images both ways**, "iOS 27 or later". `amfi enable-developer-mode` (no passcode), `mounter auto-mount` (after every reboot). House_arrest push into app Documents. No Photos import. | `pip install pymobiledevice3`; Developer Mode + DDI; iOS 17+ tunnel. Multi-phone: one RSD/udid each — not measured at scale |
| **annayal-consumerxai/prod-FARM-IOS-Core** https://github.com/annayal-consumerxai/prod-FARM-IOS-Core | 1,944 · Apache-2.0 · 2026-11-28 | The most complete open iPhone farm: device registration, WDA/Appium supervisor, live MJPEG + remote input, **PostgreSQL scheduler**, recurring jobs, per-device queue, TikTok plugin, humanizer (Gaussian taps ≤6 px, 60–160 ms holds, Bezier swipes, chunked typing — `src/tiktok/humanizer.ts`), OCR account switching, `/wda/import-media`. TikTok only, no Instagram plugin. | Node 22+, Postgres, Xcode, signed WDA, Appium XCUITest; `npm run appium / wda:service / worker / web` |
| onehumanbeing/esp32-iphone-agent https://github.com/onehumanbeing/esp32-iphone-agent | 5,947 · MIT (AirPlay part GPL-3.0) · 2026-12-07 | $7.49 XIAO ESP32-S3: BLE/USB absolute mouse + keyboard and an AirPlay receiver on the board. Mouse descriptor declares **buttons 1–3** (`hardware/hid_bridge/ble_hid.cpp:62`, `abs_mouse.h:61`) — the iMouse "button 3 → Shortcut" trigger fits; its command set presses only the main button today (we add one command). ASCII typing; no file push. | Flash from Chrome; AssistiveTouch on; one board per phone |
| appium/appium-ios (WDA) + appium-xcuitest-driver | 30 / 908 · Apache-2.0 (WDA BSD) · 2026-12-07 | WDA `POST /url` → `fb_openUrl` (`FBSessionCommands.m:54`, iOS 16.4+) opens `shortcuts://run-shortcut?…`; no PHPhotoLibrary in stock WDA; real-device `pushFile` only into `@bundle:documents`. New `packages/media-proxy` for iOS 27 HEVC screen stream. | Mac + Xcode signing |
| danielpaulus/go-ios | 2,370 · MIT · 2026-11-20 | AFC, app-container `file push`, tunnel, WDA launch; no photo import; open issues on iOS 26/27 (#875, #881, #852) | `sudo ios tunnel start` |
| alibaba/taobao-iphone-device (tidevice) | 2,605 · MIT · 2025-11-21 | README: maintenance paused, no iOS 17 support — dead for us | — |
| tddworks/baguette | 2,366 · Apache-2.0 · 2026-12-07 | CoreDevice control + web device UI; photo import is `simctl addmedia` (simulator only) | Apple Silicon, Xcode 26 |
| VKCOM/devicehub | 263 · Apache-2.0 · 2026-11-23 | STF fork; iOS through WDA or an ESP32 BT mouse (`doc/ios-docs/esp32.md`) | Docker |
| zhoujun94511/WebAppFlaskauto-iOS | 10 · MIT · 2026-10-27 | Flask iOS group-control panel on WDA; AFC push to media root only | WDA |
| YannisKiefer/octagon | 1 · MIT · 2026-09-21 | Mac speaks Voice Control commands, one phone at a time; posting "not implemented" | — |
| Jacaerys-CN/iphone-phone-farm, yimudi003/qunkong-ios, MxyEI/cloudphone-ios, bemighft/IOSClusterControl | 0–3★ | **Adverts with images, no code** (paid 群控 products: "220-iPhone farm", USB HID "无风控") | — |
| LeoHChen/iSync, fbiba/rustunes, faeton/mediaporter | 0–19★ | ATC (iTunes sync) reimplementations: Music/TV only; photos "reached ReadyForSync, then stopped" | macOS |

### 4.2 Android and fleet panels

| Repo | ★ · licence · last push | Role for us |
|---|---|---|
| DeviceFarmer/stf | 4,713 · Apache-2.0 · 2026-12-07 (v3.11.0) | Live wall + inventory + REST reserve/release + new fenced automation leases; their own build serves **28 phones per PC** on powered USB 2.0 hubs (README l.401-457) |
| openatx/uiautomator2 | 8,575 · MIT · 2026-12-07 | The per-phone driver |
| masterFuf/taktik-bot | 186 · GPL-3.0 · 2026-11-29 | **The only open, maintained code that posts an Instagram reel and a TikTok video from the real apps on a real Android** (`post_workflow.py`, `upload_workflow.py`, `media_store.py`); pinned to Instagram 410/447, TikTok 43.1.4/47.0.3 — our reference |
| droidrun/mobilerun + mobilerun-portal | 10,222 MIT / 429 AGPL-3.0 | LLM fallback lane when selectors break |
| mobile-next/mobile-mcp (+ mobilecli FSL-1.1) | 11,171 · Apache-2.0 | Agent tools by device id; mobilecli is not OSI-open |
| NetrisTV/ws-scrcpy, yiyifred/Cloud-Phone, viarotel-org/escrcpy, barry-ran/QtScrcpy | 2,636 / 80 / 12,577 / 33,201 | Live views; no queue |
| shonngithub/autojs-web-control, langgithub/CloudControl, openatx/atxserver2, Sonic (archived), appium-device-farm | — | Chinese 群控 web panels and QA allocators — none is a queue worth building on |

**Android video into the gallery (Android 10–16)** — `farm/notes/android-panels.md` §3, AOSP `MediaProvider.java:7047`:

```sh
adb -s SERIAL push clip.mp4 /storage/emulated/0/DCIM/Camera/VID_20261207_150000.mp4
adb -s SERIAL shell touch /storage/emulated/0/DCIM/Camera/VID_20261207_150000.mp4
adb -s SERIAL shell content call --uri content://media --method scan_file --arg /storage/emulated/0/DCIM/Camera/VID_20261207_150000.mp4
# wait ~5 s, then open the app's picker
```

taktik-bot's `media_store.py` does these steps before posting (production use by its author).

### 4.3 Routes that do not work (so nobody spends a day on them)

- AFC copy into `/DCIM/100APPLE`: libimobiledevice maintainer, ifuse#74 (2022-04-25): "Apple has an additional
  database file structure… that's why just copying a file there will not work."
- ATC/iTunes photo sync: no open code adds a photo; iSync "Handshake passed. No photo added."
- tidevice: no iOS 17+. Stock WDA: no photo import. go-ios / Appium real-device push: app containers only.

---

## 5. THE BUILD — the shortest road to our own farm

### 5.1 Parts per layer

| Layer | Pilot (2 phones) | 10 phones | Which repo / what we write |
|---|---|---|---|
| Phones | 2 × used iPhone that runs **iOS 27** (SE 2nd/3rd gen, 11, 12) | 10 × same; optionally 5 iPhone + 5 Android | — |
| Host | the holding's existing Linux machine | one small Linux PC with a PCIe USB card (one controller per port, STF's advice) | — |
| Connection | 2 USB cables to the host's own ports | 2 × 7-port powered **USB 2.0** hubs (STF's tested model: Plugable 7-port 60 W) | — |
| Hands + eyes | pymobiledevice3 `core-device` (tap, type, screenshot, launch, clipboard) | same, one tunnel per phone | pymobiledevice3 |
| Video onto the phone | one Shortcut per phone "dxb-fetch": Get Contents of URL → Save to Photo Album; caption → clipboard | same | Apple Shortcuts + our 30-line media endpoint |
| Posting | Instagram recipe + vision model for odd screens; screenshot proof; delete clip | same | **we write** (taktik-bot as the screen-flow reference; prod-FARM's humanizer numbers) |
| Network | Wi-Fi for the pilot; then one data SIM per phone | one SIM per phone | SIM purchase stops at the CEO |
| Queue | the holding's job runtime: job "farm.post" | same | **we write** the job types |
| Panel | the device wall in the OS (live screenshots, status, posted/next, problems first) | same | **we write**; STF only if Androids join |
| Fallback below iOS 27 | ESP32 board per phone (+ button-3 command) **or** prod-FARM's WDA patch on a Mac | — | esp32-iphone-agent / prod-FARM |

### 5.2 The exact step that puts a video on an iPhone and posts it

1. **Once per phone** (by the worker or by hand at setup): Developer Mode on (`pymobiledevice3 amfi
   enable-developer-mode`, no passcode set), `mounter auto-mount`, Instagram signed in, AssistiveTouch not needed.
   Build the Shortcut **dxb-fetch**: *Get Contents of URL* `http://<host-LAN-IP>:9911/next/<phone-id>` → *Save to
   Photo Album* (Recents) → *Get Contents of URL* `…/caption/<phone-id>` → *Copy to Clipboard*. Settings →
   Shortcuts → Advanced → *Allow Sharing Large Amounts of Data* on. Run it once and tap *Always Allow* for
   the local network and Photos prompts. Pin the shortcut to the first Home Screen slot.
2. **The job** (`farm.post {phone, account, film, caption, at}`) arrives; the media endpoint now serves that
   film for that phone (from the studio's storage).
3. Worker: `launch-application com.apple.shortcuts` (or tap the pinned icon) → tap *dxb-fetch* → screenshot
   until the Shortcut banner finishes → open Photos or the Instagram picker and check that cell 0 is the new
   clip (Recents is sorted by date added).
4. Instagram: + → Reel → first tile → Next → caption field → **paste** (the clipboard carries ç, ş, ğ and emoji;
   HID typing cannot) → Share → wait for "Posting to …" to clear → screenshot of the profile as proof.
5. Photos → Select → the clip → Delete (Recently Deleted cleared weekly).
6. Ledger row: phone, account, film id, start/end, proof screenshot, post URL.

**Proof level, said plainly:** steps 1–3 are the iMouse XP method (shipping product, docs read) and Apple's
documented actions; the triggering by pymobiledevice3 instead of a mouse button is mine and **untested**;
step 4–5 are what Jermaine's demo shows, done by his agent. If the Shortcut trigger fails on iOS 27, the two
proven fallbacks are prod-FARM's `/wda/import-media` (needs a Mac for signing) and the ESP32 board pressing
mouse button 3 (needs one firmware command).

### 5.3 Prices (listings read 2026-12-07 unless dated)

| Item | Listing | Price |
|---|---|---|
| iPhone 12, used, unlocked 64 GB (US) | https://swappa.com/prices/apple-iphone-12 (updated 20 Nov 2026) | avg **$187**, best **$140** |
| iPhone 12, refurbished (UK / DE) | https://www.backmarket.co.uk/en-gb/search?q=iphone%2012 · https://www.backmarket.de/de-de/search?q=iphone%2012 | from **£171** / **€185** |
| iPhone SE 2022, refurbished 128 GB (UK / DE) | same Back Market pages | from **£119** / **€167** |
| iPhone 11, refurbished 128 GB (UK / DE) | same | from **£182** / **€166.99** |
| Pixel 7a, used (US) | https://swappa.com/prices/google-pixel-7a (5 Dec 2026) | from **$163** |
| Seeed XIAO ESP32-S3 (fallback board) | https://www.seeedstudio.com/XIAO-ESP32S3-p-5627.html | **$7.49** |
| Powered 20-port USB 2.0 data hub | Amazon ASIN B078NLLNMT | **€82.40** |
| Phone-farm 20-port hub with fans | Amazon ASIN B0HFPYMXP1 | **€203.77** |
| Prepaid SIM UK / US | https://www.giffgaff.com/sim-only-plans · https://www.mintmobile.com/plans/ | **£10/mo** (60 GB) / **$10–15/mo** |

(Further hardware rows from the rival/hardware hand are in §5.4.)

The bills are at the end of §5.4. Model tokens are extra. Buying stops at the CEO's gate.

### 5.4 More listings (rival/hardware hand, `farm/notes/rivals-hardware.md` §4, read 2026-12-07)

| Item | Listing | Price |
|---|---|---|
| iPhone SE 2022, refurbished unlocked 64 GB (US) | https://www.backmarket.com/en-us/search?q=iphone%20se%202022 | **$126** |
| iPhone 11, used (US) | https://swappa.com/prices/apple-iphone-11 (27 Nov 2026) | from **$115**, unlocked 64 GB avg $156 |
| iPhone 12, refurbished unlocked (US) | https://www.backmarket.com/en-us/search?q=iphone%2012 | from **$166** |
| USB-C-to-Lightning cable, 5-pack (MFi) | Amazon B0DYJMWTDK | **EUR 7.94** |
| 12-port farm hub, charging + data | https://some3c.com/products/12-port-usb-hub-phone-farm | **$107.90** |
| 10/20-port hub + stand | https://some3c.com/products/20-port-acrylic-rgb-phone-farm-charging-hub | **$105 / $146.87** |
| 2U 20-slot rack chassis | https://some3c.com/products/2u-rack-mount-phone-farm-chassis | **$148.65** |
| iMouse OTG HID board (1 per phone; their route) | https://some3c.com/products/iphone-ios-automation-control-board-otg | **$38.33**; licence 5 free, then $0.75/phone/month (claim) |
| Windows mini PC (iMouse route only) | Amazon, Beelink MINI S12 N95 | **EUR 258.60** |
| Mac mini (WDA route only) | https://www.apple.com/shop/buy-mac/mac-mini | from **$899** |
| Wi-Fi 6 access point | Amazon, TP-Link EAP720 | **EUR 97.31** |
| 4G/5G router with SIM | Amazon, GL.iNet GL-X750V2 / GL-X3000 | **EUR 116.78 / 352.20** |
| Prepaid SIM UK | https://www.lycamobile.co.uk/en/bundles/ | **£5 / 30 days, 30 GB** |
| Prepaid SIM DE | https://www.lebara.de/de/prepaid.html | from **€4.99 / 4 weeks** |
| Prepaid SIM TR, 20 GB / 4 weeks | https://www.habergazetesi.com.tr/2026-sim-kart-fiyatlari (secondary) | Türk Telekom 480 TL, Vodafone 520 TL, Turkcell 900 TL |
| Hosted iPhone + SIM (rent instead of build) | https://iremotech.com/faq | **$50 + $15 SIM = $65 / phone / month** |

**Bills on our route (iOS 27 over USB, no boards, no Mac):** pilot 2 × SE 2022 $126 + cables ≈ **$260**
(iPhone 12s: ≈ $340–380), host already owned. Ten phones: 10 × $126–187 + one 12-port farm hub $108 + cables
≈ **$1,400–2,000**; ten UK SIMs ≈ £50 a month. For comparison the hand priced the iMouse route at ≈ $2,150–2,650
and the Mac/WDA route at ≈ $2,400–2,900 for ten, and renting ten hosted iPhones with SIMs at ≈ $650 a month.

### 5.5 How the farm joins the holding

- **Feed:** the Media Studio's finished films land in the holding's storage; a publishing decision (which
  account, which hour in the target country's time zone — he posts US content on Eastern time) creates
  `farm.post` jobs in the existing job runtime (no second runtime — STACK.md).
- **Workers:** one worker per phone holds a lease on its phone (STF's lease shape: id, TTL, renew, release
  receipt), runs §5.2, writes the ledger.
- **Health:** per phone and account — online, battery, last success, challenge or login asked, posts today; a
  phone that hits a challenge stops itself and shows first ("problems first", as @Scale sorts).
- **Panel:** a living wall — every real phone once (no multiplied tiles), status that moves with the work
  (Ready → Fetching → Posting → Proof), "posted · next", the last screenshot, a live view on click; Hamza takes
  "post this film on these accounts tomorrow evening" and shows a confirm card before acting (the
  `/api/ask/confirm` pattern @Scale uses).
- **Boundary (B89):** only accounts that carry the holding's or a named client's own name; no bulk account
  creation, no fake engagement.

---

## 6. Rival services — how they describe the mechanism

Full verbatim table: `farm/notes/rivals-hardware.md` §1. There are four mechanisms on the market:

| # | Mechanism | Who | Media onto the phone (their words) |
|---|---|---|---|
| M1 | USB-OTG HID chip per phone + AirPlay (or own-app) mirroring, **Windows** host | iMouse XP ("需要用户购买硬件… 使用airplay镜像功能进行屏幕传输无需手机安装任何APP", iOS 13.4–26.4, never Android), Some3C ("One piece of this hardware corresponds to one mobile phone"; "only a Windows version"), TIDE ("A control chip per phone… The controlling software is Windows only"), WangzhaPro, Chinese 群控 sellers | Shortcut pulls from the PC over LAN (`/shortcut/album/upload`), or the "iMouse投屏" App Store app (`/plugin/imcast/photo/upload`); SIM internet by setting Wi-Fi to a manual IP with an empty router field |
| M2 | Mac (some say Windows) + Xcode + signed WebDriverAgent over the cable | Profit Phones ("for iPhones that computer has to be a Mac"), tame.so ("There is no unsigned path…"; "4 to 10 iPhones per Mac"), ScalyX, AutoGrowth, Warmer, Yapster | "Send to phone… The files land in the Photos app… up to 250 MB per file" (Profit Phones); "Send to Device… Saved to Photos" (tame) |
| M3 | iOS 17+ HID over the plain data cable through the developer disk image (no board) | EasyClick iOS USB 10.7.0+ ("不买蓝牙板，也不买 OTG 板… sessionStart 可能会卸掉并重新挂上较新的开发者镜像") — the same Apple service pymobiledevice3 drives (§4.1) | via their signed agent app |
| M4 | ESP32 Bluetooth HID board per phone | EasyClick "方案 B"; esp32-iphone-agent | not stated |
| Hosted | Real iPhones in the vendor's rack, browser control | iRemotech (Spain, $50 + $15 SIM), 0bull (€90, residential IP, no SIM), MKY Remote ($65 incl. 150 GB SIM), ScalyX hosted (€449), VisionRemotech (Spanish, $1,000 with AI), phonerent.app ($120, US SIM), Prox'Easy ($119.99) | "Drop a video and it lands in the camera roll" (0bull); "the iPhone downloads them straight into its gallery" (MKY); phonerent: no upload, use iCloud/Drive |

**Jermaine's supplier, best reading:** the screen pattern is M1. "Tu Operador" is also the name of a
white-label carrier app published by BB PHONE LEVANTE SL, Elche, Spain
(https://apps.apple.com/es/app/tu-operador/id1622688072) — a Spanish MVNO platform, so his phones very likely sit
on Spanish SIMs. Of the named suppliers **iRemotech** (Linkejat SLU, data centres "in Spain and Europe", SIM
add-on) fits best; its control method is not public, so this is **not proven**. No public mention of @Scale or
automaticscaleup.com outside its own site was found (Tavily, DuckDuckGo, Reddit).

Rival panels, for our own panel (their pages): Profit Phones — device tiles with "Agent · posting a video",
Pause/Resume/Stop, sticky notes per phone, bulk post with random spacing, auto-pause after 3 failures; tame —
posting *windows* not exact times, two alert levels ("Needs attention", "Account exposed"); TIDE — fleet and
account health scores, one job per phone; Some3C's web panel on the iMouse API — airplane-mode IP rotation,
macro recorder.

---

## 7. Corrections to earlier notes

- `farm.md` job 2 / CHANNELS §8: "@Scale's owner: not named… circumstantial" → **named**: his own VSL says "My
  name is Jermaine. My co-founder and I". The panel domain is **atscaleup.com** (`<client>.atscaleup.com`), not
  automaticscaleup.com.
- "His screen shows 3,939 phones and 19,695 account slots of a vendor's fleet" → the same screen says "Select
  all 39"; the wall's code generates tiles and names over the real list (§2.3).
- "The panel is ours/bespoke, unknown hosting" → Next.js on Railway + Cloudflare + R2, one deployment per client.
- "No open tool puts a video into an iPhone's camera roll" → two proven ways exist: a Shortcut (shipping
  products) and a patched WebDriverAgent (open code, Apache-2.0); host-only copying is the one that does not
  work.
- "WebDriverAgent needs a Mac; ESP32 is the only no-Mac road" → on **iOS 27**, pymobiledevice3 drives taps,
  typing, screen and clipboard from Linux with no Mac and no developer account.

## 8. What I could not establish

- The joined chain pymobiledevice3 → Shortcut → Photos → Instagram on a real iOS 27 phone (untested; §5.2).
- Whether pymobiledevice3's CoreDevice HID works on several phones at once from one host, and over Wi-Fi.
- The bodies of @Scale's `iO/_B/vz` wall functions (behind login).
- Jermaine's supplier by name (best fit iRemotech, §6), and the "◀ FaceTime" back-link on his phones.
- Whether EasyClick's claim (iOS 17+ HID over the plain cable via the developer image) means pymobiledevice3's
  HID works below iOS 27 too — it would widen our route to iOS 17–26 phones.
- The logged-in panel pages: `https://onlygoddess.atscaleup.com/devices`, `/accounts`, `/posts`;
  `https://jermaine.atscaleup.com/devices` — they would show the real device list, account map and the live
  view's source URL (whether it is the supplier's stream). Needs an invite.

Tools: REA (`rea-agents@6.7.0`, two analyses), curl, dig, RDAP, crt.sh (empty), yt-dlp + subtitles, local
Whisper (Speaches) for the VSL, ffmpeg frames and crops, gh + git (44 clones by me and two hands), WebSearch,
the research toolbox (fetch.py, tavily, opencli). Failed: crt.sh returned nothing; Gitee search unreachable
for the Android hand; the URL bar of the 30 Nov reel unreadable (the YouTube demo gave it). Not tried: the
Instagram comments under his reels; a sign-up to @Scale (invite-only).
