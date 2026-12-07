# B89 — The device farm: how much needs NO phone

Research hand report, 2026-12-07. Read-only. Every limit carries its source and the date it was read (all official pages were read 2026-12-07 unless another date is given). Operator reports are marked as such; vendor pages that sell phone-farm services are marked as interested parties.

---

## 0. The answer in five lines

1. **All daily posting can go out with no phone at all.** Instagram, Facebook Pages, YouTube Shorts, Threads, LinkedIn, Pinterest and X have official publishing doors that serve accounts we own. Meta and (since 2026-11-02) YouTube need **no review** for our own accounts.
2. **TikTok is the one hard door.** Its API puts an unaudited app's posts in private-only mode, and TikTok explicitly refuses to audit "a utility tool to help upload contents to the account(s) you or your team manages". The no-phone ways around this are: TikTok Studio on the web, driven by a hidden browser; an already-audited third-party scheduler; or building our publisher as a real product for the agency's clients and getting that audited.
3. **Reach:** no platform says API or web posts are ranked lower. The controlled tests that exist found no penalty on Instagram and Facebook. On TikTok, operator reports say API and web uploads lose reach, but none of them is a controlled test. This is the one fact the farm must measure itself.
4. **The "country" of an account:** Meta and X infer it from devices, connection (IP) and activity. TikTok's own help pages name SIM card region, IP address and device settings, and "the country in which the content was published" is a ranking input. So a SIM is a TikTok question. For the other platforms it is not.
5. **What only the phone app gives:** TikTok's full trending-sound library (brand Business accounts get only the Commercial Music Library, even in the app), Instagram Story stickers, the manual graduation of an Instagram trial reel, in-app effects and templates, LIVE, account creation and SIM verification, and in-country "normal use" viewing. Most of these matter mainly for TikTok.

---

## 1. Official publishing doors, per platform (as of today)

### Instagram (Graph API content publishing)
- **What it carries:** single images (JPEG only), videos, **Reels** (`media_type=REELS`), **carousels** of up to 20 items (no reels inside a carousel), **Stories** (`media_type=STORIES`) and **trial reels** (`trial_params.graduation_strategy` = `MANUAL` or `SS_PERFORMANCE`). Source: https://developers.facebook.com/docs/instagram-platform/content-publishing/
- **Settable fields** (media reference): caption (2,200 characters, 30 hashtags, 20 @-tags); `collaborators` (up to 3, not on Stories); `location_id`; `user_tags`; `product_tags` (up to 5); Reels `cover_url`, `thumb_offset`, `audio_name`, `share_to_feed`; `is_ai_generated`; poll and comment-prompt attachments; the paid-partnership label (Facebook Login only). Source: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media
- **Music, new on 2026-06-01:** the **Instagram Audio API** searches licensed music and original sounds and attaches them to a Reel through `audio_configuration{audio_id, audio_volume, video_volume}`. "If no search query is provided, trending audio is returned." Limits:
  - Facebook Login only, not Instagram Login.
  - "returns audio that has been authorized for third party use".
  - "selection may vary from what appears in the native app".
  - Sources: https://developers.facebook.com/docs/instagram-platform/content-publishing/audio-api/ and the changelog entry of 2026-06-01, https://developers.facebook.com/documentation/instagram-platform/changelog
- **Cannot do:**
  - Filters, and Story stickers (link, poll and location stickers are not supported on Stories).
  - Alt text on Reels.
  - Music tagging on non-original audio, outside the Audio API.
  - Graduating a `MANUAL` trial reel; that is done "manually in the native app".
  - **Shopping tags: the docs conflict.** The publishing guide says "Shopping tags are not supported", while the media reference lists `product_tags` for images and videos.
- **Account type:** Instagram **professional** account (Business or Creator).
- **Instagram Login vs Facebook Login:**
  - *Instagram Login:* scopes `instagram_business_basic` and `instagram_business_content_publish`, host `graph.instagram.com`. No Facebook Page needed.
  - *Facebook Login:* scopes `instagram_basic`, `instagram_content_publish` and `pages_read_engagement`. A Page access token, resumable uploads and the Audio API come with it, along with the partnership label and comment prompts.
  - Source: the content-publishing page above.
- **Review for our own accounts:** Meta's App Review table says: "My app is only for a business I own or manage" → **Standard Access, App Review "Not required"** (both logins). A Tech Provider serving many businesses needs Advanced Access and App Review. Source: https://developers.facebook.com/docs/instagram-platform/app-review
  - Accounts are added through App Roles or the API-setup page; "Multiple accounts can be added for multiple testers"; an account must be public. Source: https://developers.facebook.com/docs/instagram-platform/create-an-instagram-app
  - The same page says Business Verification is needed before the app is *published* and before it can access live data.
  - **Agency clients' accounts:** a person with a role on a client's business/Page fits "a business I own or manage". The point where it turns into "Tech Provider" for many outside businesses is **not established** (§d).
- **Daily limit:** "Instagram accounts are limited to 100 API-published posts within a 24-hour moving period" (the carousel section of the same page says 50; Meta does not reconcile the two). An account can create 400 containers per 24 hours. Rechecked 2026-12-07.
- **Video limits:**
  - Reels: MOV/MP4, 3 seconds to 15 minutes, up to 300 MB, up to 1920 px wide, 23–60 fps, 9:16 recommended.
  - Story video: 3–60 seconds, up to 100 MB.
- **Scheduling:** none in the API. The app (or our scheduler) holds the post and publishes at the time.

### Facebook Pages (Reels and video)
- **Permissions:** `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, from a user who can do `CREATE_CONTENT` on the Page. Source: https://developers.facebook.com/docs/video-api/guides/reels-publishing
- **Limit:** "Reels API is limited to 30 API-published posts within a 24-hour moving period" per Page.
- **Video limits:** 3–90 seconds, 9:16, 540×960 minimum, 24–60 fps.
- **What it carries:**
  - Native **scheduling** (`scheduled_publish_time`, from 10 minutes to 29 days ahead).
  - **Collaborator** invites: 10 per Page per 24 hours.
  - Custom cover.
- **Cannot do:** Reels go only to Pages, never to personal profiles; privacy is always public; copyright checks run at upload.
- **Review:** same Meta access levels as Instagram. Pages we own or manage → Standard Access.

### TikTok (Content Posting API)
- **Two modes:**
  - **Direct Post** (`video.publish`): posts to the profile.
  - **Upload** (`video.upload`): sends the video to the creator's TikTok inbox; the user "must click on inbox notifications to continue the editing flow in TikTok". That is a phone tap, so this mode does not remove the phone. "At most 5 pending shares within any 24-hour period."
  - Sources: https://developers.tiktok.com/doc/content-posting-api-get-started (updated 2026-11-26), https://developers.tiktok.com/doc/content-posting-api-get-started-upload-content (2026-11-26), https://developers.tiktok.com/doc/content-posting-api-reference-photo-post (2026-11-25)
- **Unaudited app** (rechecked 2026-12-07; page last updated 2026-11-30, https://developers.tiktok.com/doc/content-sharing-guidelines):
  - "Unaudited API Clients can allow up to 5 users to post in a 24 hour window."
  - "All user accounts using the API client to post must be set to private at the time of posting."
  - "Unaudited API Clients can only post contents in `SELF_ONLY` viewership."
  - So an unaudited app's posts are invisible to the public.
- **The audit refuses our own-accounts case:**
  - "API Clients must not be limited to test applications and should be intended for a wide audience, not limited to internal groups/private use."
  - "Not acceptable: A utility tool to help upload contents to the account(s) you or your team manages."
  - Required UX: show the creator's nickname, a privacy choice with no default, a consent declaration, a preview, and no added watermark.
  - The audit form collects estimated usage, which sets the app's daily "active creator cap".
- **Audit time:** TikTok gives no figure. One operator report says "approved in about 10 hours" (r/smallbusiness, 2026-05-29: https://www.reddit.com/r/smallbusiness/comments/1tqxweq/). It is unclear whether that covered the scope review or the Direct-Post audit.
- **Limits:**
  - Posts: "typically around 15 posts per day/ creator account" across all Direct-Post clients.
  - Requests: 6 init requests per minute per token. Error `spam_risk_too_many_posts` when the cap is hit. Source: https://developers.tiktok.com/doc/content-posting-api-reference-direct-post (updated 2026-11-25)
  - Video: the example shows `max_video_post_duration_sec` = 300.
- **Settable fields:** title (2,200 characters), privacy level, duet/stitch/comment toggles, cover frame (`video_cover_timestamp_ms`), paid-partnership and own-brand toggles, the `is_aigc` label. `auto_add_music` exists only for **photo** posts ("recommended music will be automatically added").
- **Cannot do:** pick a sound (or a trending sound) for a video; location; product or Shop anchors (not documented — §d); scheduling (the API has none; our scheduler holds the post).

### YouTube (Data API `videos.insert`, Shorts)
- **The 2020 private-only rule is gone.** Revision history, 2026-11-02 (rechecked 2026-12-07): "Videos uploaded through the videos.insert method from unverified API projects are no longer restricted to private viewing mode". The default privacy is public. The `videos` resource page now says the same. Sources: https://developers.google.com/youtube/v3/revision_history, https://developers.google.com/youtube/v3/docs/videos
- **Quota:**
  - `videos.insert` costs 1 unit, "with default limits of 100 uploads per day". Since 2026-06-01 it has its own quota bucket.
  - The other methods share 10,000 units per day; `thumbnails.set` costs 50.
  - More quota is asked for through the Quota Extension Form.
  - Sources: https://developers.google.com/youtube/v3/docs/videos/insert, https://developers.google.com/youtube/v3/determine_quota_cost
  - Per Google Cloud project: **100 uploads a day across all channels**, unless extended.
- **Channel cap:** YouTube does not publish a number. It "limit[s] how many videos a channel can upload in a 24-hour period across desktop, mobile and YouTube API"; the cap rises with channel history or identity verification. Sources: https://support.google.com/youtube/answer/10383400 and https://support.google.com/youtube/answer/9890437
- **Shorts:** a video of 3 minutes or less with a square or vertical frame becomes a Short (https://support.google.com/youtube/answer/15424877). Custom **Shorts thumbnails** through the API since 2026-11-03.
- **Settable fields:** `status.publishAt` (scheduling, for a private never-published video), `selfDeclaredMadeForKids`, `containsSyntheticMedia`, `defaultAudioLanguage`, `localizations` (per-language title and description).
- **Cannot do:**
  - `recordingDetails.location` is "cleared on videos.insert".
  - Shorts audio-library music and remix are app tools. Whether YouTube Studio web can add Shorts library music is **not established** (§d).
- **Video size:** up to 256 GiB.

### Threads
- **Carries:**
  - Text, image and video posts.
  - Carousels of 2–20 items.
  - Video: 5 minutes, 1 GB.
- **Limit:** 250 published posts per profile per 24 hours.
- **Access:** without Advanced Access, an app "can only post for Threads testers", which covers our own profiles.
- Source: https://developers.facebook.com/docs/threads/posts

### X
- **Price:** pay-per-use, $0.015 per post ($0.200 with a URL). Source: https://docs.x.com/x-api/getting-started/pricing
- **Limits:** `POST /2/tweets` allows 100 per 15 minutes per user and 10,000 per 24 hours per app. Media upload allows 1,875 per 15 minutes per user. Source: https://docs.x.com/x-api/fundamentals/rate-limits
- **Review:** none beyond a developer account and credits.

### Pinterest
- **Trial access:** "all Pins and Boards created with Trial access are only visible to their creator as Sandbox entities".
- **Standard access:** needs a demo video of the OAuth flow, "even if you are the only intended user". Review takes "a few days"; no fixed time is given.
- **Video pins** go through the media-upload flow.
- Source: https://developers.pinterest.com/docs/key-concepts/access-tiers/

### LinkedIn
- **Access:** the Community Management API.
  - Development tier: 500 calls per app per 24 hours, 100 per member; build within 12 months.
  - Standard tier: no restrictions, through an application.
  - Source: https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access (updated 2026-10-19)
- **Video:** 3 seconds to 30 minutes, MP4, 75 KB–500 MB (the schema says up to 5 GB). Captions: one file, English only. Custom thumbnail allowed. Source: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/videos-api

### Snapchat
- The Public Profile API has POST endpoints for **Stories, Spotlights and Saved Stories**. Video: MP4, 5–300 seconds, up to 1 GB. Source: https://developers.snap.com/api/marketing-api/Public-Profile-API/ProfileAssetManagement
- **"The Public Profile API is currently allowlist only."** Access: e-mail a Snap point of contact with the OAuth client ID. No time estimate. Source: https://developers.snap.com/api/marketing-api/Public-Profile-API/GetStarted

### Other short-video places
- Postiz's code also carries Bluesky, VK, Telegram, Reddit, Tumblr, Mastodon, Kick/Twitch and others (list of providers in `libraries/nestjs-libraries/src/integrations/social/`, read 2026-12-07).
- Douyin, Kuaishou, Xiaohongshu, WeChat Channels and Bilibili are covered by the web-door tool `social-auto-upload` (§5).
- Their own limits were **not researched** in this pass.

---

## 2. Reach: API or web vs the phone app

| Evidence | Date | What it shows | Weight |
|---|---|---|---|
| Platform statements | — | No official Meta, TikTok or YouTube statement found saying API or web posts rank lower, or the same. TikTok lists "Sounds … and the country in which the content was published" and the viewer's "device type" as ranking inputs (https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content, read 2026-12-07). | Official, indirect |
| Hootsuite Instagram test | 2025-04-30 | 5 native vs 5 scheduled posts (feed, carousels, Reels) plus Stories, one account. Scheduled: reach 10,122 vs 7,189; engagement rate 8.19% vs 6.44%. Too small to be significant. https://blog.hootsuite.com/experiment-third-party-scheduling-instagram/ | Controlled, tiny |
| Buffer, 200+ posts, 35 profiles (FB, IG, LinkedIn) | 2018 | Roughly even. https://buffer.com/resources/3rd-party-social-media-tools/ | Controlled, old |
| Agorapulse Facebook | older | Scheduler posts reached 9–22% more. https://agorapulse.com/social-media-lab/re-test-facebook-scheduling-apps | Controlled, old |
| Operator, "2,000+ short-form accounts" (r/NewTubers) | 2026-12-07 | Upload method logged per post. After a wave of shadowbans, "posts uploaded through an API lost reach", while hand uploads in the TikTok app kept views. Makes no claim about Shorts or Reels. https://www.reddit.com/r/NewTubers/comments/1yf59zb/ | Operator, not controlled |
| Operator, 3 TikTok accounts with 100k+ followers (r/socialmedia) | 2026-11-10 | TikTok's own scheduler: 1k–10k views; manual posting: 100k+. Confounded by different niches. https://www.reddit.com/r/socialmedia/comments/1xspwq3/ | Operator, confounded |
| BlackHatWorld, one account, Playwright on TikTok Studio web | 2026-05-02 | Web uploads got 0 views, a phone post got 87. The account reposted other creators' content, which confounds it. https://www.blackhatworld.com/seo/0-views-on-tiktok-when-uploading-from-pc-automation-but-mobile-posts-get-views-anyone-else.1813686 | Anecdote |
| r/InstagramMarketing thread | 2026-11-27 | Commenters (two of them scheduler vendors) say the API gets no penalty; the gap comes from missing features such as music. https://www.reddit.com/r/InstagramMarketing/comments/1y75lcj/ | Opinion |
| TokPortal (sells real-phone, local-SIM TikTok posting) | 2026-09-30 and 2026-07-08 | Claims API posting "can" lose distribution context and that datacenter IPs differ from carrier and home IPs. Gives no test data. https://www.tokportal.com/learn/tiktok-native-posting-vs-api-reach | **Interested party** |

**Reading:**
- **Instagram and Facebook:** no measured penalty. The music gap is now closable through the Audio API.
- **TikTok:** the only platform with repeated 2026 operator reports of lower reach for API and web uploads. None is controlled. That makes TikTok the one platform where the farm must run its own A/B test before deciding (§c).

---

## 3. What makes an account "of a country"

- **TikTok** (official, https://support.tiktok.com/en/account-and-privacy/account-privacy-settings/location-services-on-tiktok, read 2026-12-07):
  - With Location Services off, "we will continue to estimate other approximate location information based on your device or network information, such as **SIM card region, IP address, and device system settings**."
  - For You ranking uses "the country in which the content was published" plus the viewer's location, language and device settings.
  - Operator reports (2026): the region comes from SIM, IP, device region, language and timezone together (r/SocialMediaMarketing, 2026-01-21, https://www.reddit.com/r/SocialMediaMarketing/comments/1qivh3l/). Many 2026 reports of videos becoming "not available in your country/region" after the first hour, appealed one by one (r/TikTokMonetizing 2026-01-25, https://www.reddit.com/r/TikTokMonetizing/comments/1qmnksk/; r/TikTokLounge 2026-12-05, https://www.reddit.com/r/TikTokLounge/comments/1ydaav4/).
  - Whether a "no SIM" device with an in-country ISP IP is treated as local: asked (r/socialmedia, 2026-02-25, https://www.reddit.com/r/socialmedia/comments/1ref6dv/), **no answer that holds**.
  - **Does the API or the web escape the SIM signal?** A web or API upload sends no SIM at all. For it, TikTok has the account's history and region and the uploader's IP. Which one sets "the country in which the content was published" for an API post (TikTok's server sees *our server's* IP) is **not established**. This is exactly what the A/B in §c must measure.
- **Instagram and Threads** (official, https://help.instagram.com/998434327197383, read 2026-12-07): "Your primary country or region is determined based on your information and activity … including the stated location on your accounts, **devices and connection information**." The country label is shown on posts of certain accounts "based outside the location where the majority of their audience is from". The signals are IP and device, not SIM. A home or residential IP in the country, used for the login sessions, plus a stated location covers it.
- **X:** "About this account" (launched 2025-11-21/22) infers the country "based on aggregated IP addresses", and flags VPNs and proxies with "Country or region may not be accurate" (https://www.privacyguides.org/news/2025/11/26/x-twitter-now-shows-your-accounts-country-region/, https://www.socialmediatoday.com/news/x-formerly-twitter-clarifies-location-sharing-information-accuracy/806328/). The signal is IP, not SIM.
- **YouTube:** the channel's country/region is a setting in YouTube Studio, and it decides Partner Program eligibility (https://support.google.com/youtube/answer/2976814). API fields `defaultAudioLanguage` and `localizations` place each video's language. No SIM.
- **Conclusion:** a phone line or SIM is a **TikTok-only** question. Everywhere else, "as if there" = a residential or ISP IP in the country for the account's sessions, plus a stated location, language and channel country.

---

## 4. Free self-hosted schedulers that already carry these APIs

| Tool | Platforms (from code or docs) | Own developer apps? | Agent door | Licence | Last release |
|---|---|---|---|---|---|
| **Postiz** (`gitroomhq/postiz-app`, 43,249★) | Instagram (Facebook Login *and* Instagram Login), Facebook, TikTok, TikTok Business, YouTube, Threads, X, LinkedIn and LinkedIn Page, Pinterest, Bluesky, VK, Telegram, Reddit, Mastodon and ~20 more (provider files, read 2026-12-07) | **Yes**: self-hosted needs our own app per platform. TikTok: "requires that you have a TikTok developer account"; until audit Postiz forces `SELF_ONLY` (https://docs.postiz.com/providers/tiktok) | Public API, n8n node, MCP server, agents CLI (README) | AGPL-3.0 | **v2.26.2, 2026-12-07** (pushed today) |
| **Mixpost Lite** (`inovector/mixpost`, 3,998★) | Lite: Facebook Pages, X, Mastodon (third-party summaries; official list not readable). Instagram, TikTok, YouTube and others are in paid Pro | Yes | Pro/Enterprise API | MIT (Lite) | 2.6.0, 2026-03-16 |

**What Postiz already does (read in its code 2026-12-07):**
- Instagram: trial reels, collaborators, Stories, cover and thumb offset.
- **Instagram Audio API, including trending audio** (`audio_configuration`, Facebook Login only).
- TikTok: Direct Post and Upload, `auto_add_music`, and a handled "5 pending per 24 h" inbox error.
- YouTube: Shorts thumbnails, with a note that custom thumbnails need a phone-verified channel.

**Choice:** **Postiz** would carry most of tomorrow's posting: every platform except TikTok-public and Snapchat. It has an agent door and is actively released. A known 2026 gap: its generic composer failed TikTok's UX audit (issue #1362, opened 2026-04-02, closed as stale 2026-09-24).

---

## 5. The web doors (hidden browser, signed-in profile per account)

| Tool | Stars, last push (read 2026-12-07) | What works today | What breaks |
|---|---|---|---|
| `dreammis/social-auto-upload` | 17,336★, pushed 2026-11-27, MIT | Playwright with a cookie per account. Video posting on Douyin, Kuaishou, Xiaohongshu, WeChat Channels, Bilibili and YouTube. TikTok ("Chrome version, no `sau` CLI"). Instagram Reels, Facebook and Facebook Page. Scheduling on several platforms (on YouTube still "in development"). Ships agent skills | Each platform's web UI changes |
| `makiisthenes/TiktokAutoUploader` ("autotok") | 1,247★, pushed 2026-11-05, AGPL-3.0 | CLI, Python, TypeScript and Go; upload and schedule TikTok; **a proxy per account**; several accounts | Open issue 2026-11-04: "Upload rejected with 'Invalid parameters (status_code=5)' on 2.0.1 and 2.1.0" |
| `wkaisertexas/tiktok-uploader` | 787★, pushed 2026-02-12, MIT | Selenium/Playwright on TikTok Studio | Open issues 2026: modal overlays, a silent "Something went wrong" on Post (2026-04-28), auth errors; a PR "Fix the TikTok Studio upload form" (2026-11-04) is still open |
| `subzeroid/instagrapi` | 7,243★, pushed 2026-12-04 | Emulates the Instagram *mobile* private API with no phone | Not needed now that the Graph API carries Reels, Stories, trial reels and music. Risk, one line: private-API sessions are challenged and locked more often than official-API tokens (reported widely; not measured here) |
| `linouk23/youtube_uploader_selenium` | 667★, last push 2023-02-12 | Stale | Not needed: the YouTube API is open since 2026-11-02 |

**Per-account profiles:**
- One persistent browser profile (cookies and storage) per account.
- One fixed residential or ISP proxy in the account's country per profile (autotok supports this natively).
- Timezone and language of the profile set to that country.

**What breaks:**
- UI selectors after TikTok Studio changes (the 2026 issues above).
- Login challenges.
- The TikTok web-upload reach question (§2).

---

## 6. What ONLY the phone app does, and whether it matters

| Platform | Phone-only | Evidence it matters |
|---|---|---|
| TikTok | The full sound library and trending sounds on a video. The API has no sound field for video. | TikTok lists "Sounds" as a For You ranking input (official, read 2026-12-07). **But a Business account sees "only sounds from the Commercial Music Library" even in the app** (https://ads.tiktok.com/resources/help/article/how-to-use-the-commercial-music-library), so for brand Business accounts the phone adds little here. Sound can also be baked into the file. |
| TikTok | Device, SIM and IP "publishing country" signals; in-country viewing (warm-up) | Official: SIM region, IP and device settings estimate location, and publishing country is a ranking input. Warm-up's effect: operator lore only (r/SocialMediaMarketing 2026-01-21; r/NewTubers comment 2026-12-07) |
| TikTok | LIVE, the in-app editor and effects, Shop product anchors | Shop anchors through the API: **not established**. LIVE: out of scope for daily films |
| TikTok | Finishing an "Upload"-mode post (inbox) | Official: the user must tap through in the app |
| Instagram | Story stickers (link, poll, location), filters and AR effects; graduating a `MANUAL` trial reel | Official (media reference, publishing guide). Use `SS_PERFORMANCE` to avoid the manual step |
| Instagram | Music outside the "authorized for third party use" set | Official: the Audio API selection "may vary from what appears in the native app" |
| YouTube | Shorts audio library and remix inside the app | Studio web's Shorts music: **not established** |
| Facebook | Reels on a *personal profile* (the API serves Pages only) | Official. Brands use Pages, so this does not bind us |
| All | Account creation and phone/SIM verification; Live | Platform sign-up flows; out of the daily posting job |

---

## (a) Table per platform

| Platform | Door | What it carries | Requirement, time to get it | Daily limit | Cannot do |
|---|---|---|---|---|---|
| Instagram | **API** | Reels, carousels (≤20), Stories, trial reels, collaborators, location, cover, licensed and trending audio (Facebook Login) | Professional account. Meta app in Standard Access with our accounts added: **no App Review** for a business we own or manage. Same day | 100 posts per 24 h (50 in the carousel text) | Filters, Story stickers, manual trial graduation; music outside the licensed set |
| Facebook Page | **API** | Reels (3–90 s), schedule (10 min–29 days), collaborators, cover | Page role + `pages_manage_posts`. Standard Access, no review. Same day | 30 Reels per 24 h per Page | Personal-profile Reels |
| YouTube Shorts | **API** | Upload (≤3 min vertical = Short), schedule (`publishAt`), language, Shorts thumbnail, AI label | Google Cloud project + OAuth. **No audit needed since 2026-11-02**. Same day | 100 uploads per day per project (extendable by form); unpublished per-channel cap | Location; Shorts library music |
| TikTok | **Web** (TikTok Studio, hidden browser), or **audited third-party API**, or our own app audited as a client-facing product | Public post with caption and cover; scheduling in Studio web (≤10 days per secondary sources) | Own-accounts API app is **refused audit** ("utility tool … accounts you or your team manages"); unaudited = 5 users and private only | ~15 posts per day per creator (API) | API: choose a sound, location, Shop anchors (unverified). Reach of web/API posts unproven |
| Threads | **API** | Text, image, video (≤5 min), carousel | Our profiles as Threads testers. Same day | 250 per 24 h | — |
| X | **API** | Post plus video | Developer account and credits | 100 per 15 min per user | — |
| LinkedIn | **API** | Video (3 s–30 min), English captions, thumbnail | Community Management API, Development tier (500 calls per day); Standard on application | Development tier only | Captions in other languages |
| Pinterest | **API** | Video pins | Standard access via a demo video; "a few days" | Not read for the media category | Trial pins are sandbox-only |
| Snapchat | **API (allowlist)** | Stories, Spotlight, Saved Stories (5–300 s) | Allowlist through a Snap contact; no time given | Not stated | Without the allowlist: web or phone (not established) |

---

## (b) The split

- **Posting:** about **100% of the daily posting can go through no-phone doors.**
  - All platforms except TikTok and Snapchat go through the official API with our own app. Snapchat too once allowlisted.
  - TikTok goes through TikTok Studio web, driven by a hidden browser: one profile per account, one in-country residential or ISP IP per account.
  - Upload-mode TikTok (needs a tap in the app) is never used.
- **The smallest set of phone-only jobs left:**
  1. **TikTok account birth and verification** (SIM or phone number) and the first in-country warm-up. This applies only if the A/B shows web-posted TikToks from an IP-only account lose reach or are region-locked.
  2. **TikTok posts that must carry a non-commercial trending sound.** This only exists on personal or Creator accounts; brand Business accounts are limited to the Commercial Music Library even in the app.
  3. **Instagram Story stickers** (link, poll, location), only for campaigns that need them. Trial-reel graduation is avoided with `SS_PERFORMANCE`.
  4. **LIVE** on any platform, if the holding wants it (not a daily-film job).
- **So the farm can be:** a handful of TikTok devices (real or virtual) for TikTok only, sized after the A/B. For Instagram, Facebook, YouTube, Threads, X, LinkedIn and Pinterest, no phone.

---

## (c) First step tomorrow morning, with accounts we own

1. **Postiz.** Install it self-hosted (v2.26.2) on the holding's server. Create one Meta app (Facebook Login for Business, so the Audio API works), one Google Cloud project with the YouTube Data API, and a Threads app. Add one owned brand's Instagram professional account, Facebook Page and YouTube channel through app roles. No review is needed. Post one real film per platform that day through the API, with a trending audio from the Audio API on the Reel.
2. **TikTok.** Same brand's TikTok account: a hidden-browser profile with an in-country residential or ISP IP, uploading through TikTok Studio web (autotok or social-auto-upload, run headless).
3. **The one measurement that sizes the farm: a 14-day A/B on TikTok.**
   - **Arms:**
     - (i) a phone or virtual-phone app post;
     - (ii) a TikTok Studio web post through the in-country IP profile;
     - (iii) if a public API route is available, an audited third-party scheduler post.
   - **Rules:** the same film quality, alternating day by day; at least 10 posts per arm.
   - **What to compare:** For You share, non-follower reach, 1-hour views, and the viewer-territory split in TikTok analytics. Also log every "not available in your region" event.
   - **Instagram:** run the same alternation (API vs app) cheaply alongside, to close the Instagram question with our own data.

---

## (d) What I could not establish

- Whether TikTok's "country in which the content was published" follows the **uploader IP**, the **account region** or the **device/SIM** for API and web posts. Only the A/B can settle this.
- Whether a TikTok account with **no SIM** but an in-country ISP IP gets local For You distribution in 2026. There is no reliable report either way.
- **Audit status:** whether Postiz Cloud's (hosted) TikTok app is audited for public Direct Post, and which mainstream schedulers (Buffer, Metricool, Later) currently post TikToks publicly. Metricool's 2026 TikTok study claims you can "add music directly from the trending songs library" when scheduling (https://metricool.com/wp-content/uploads/tiktok-study-2026-EN.pdf); how, given the API has no video-sound field, is not established.
- **Meta Tech Provider boundary:** where an agency managing *client* businesses turns into a "Tech Provider" that needs App Review and Business Verification, and how many accounts or testers one Standard-Access app may hold.
- **TikTok audit time** for Direct Post: no official figure (one operator report says 10 hours, scope unclear).
- **TikTok details:** whether TikTok Studio web's own scheduler is limited to Business accounts or by follower count (secondary sources disagree), and whether its sound picker is available to Business accounts. Also TikTok Shop product anchors through the API.
- **Rate-limit gaps:** Pinterest's media-endpoint rate category; Snapchat's rate limits and allowlist time; YouTube's per-channel daily upload number (YouTube does not publish it).
- **Shorts music:** whether YouTube Studio web can add Shorts audio-library music.
- **Mixpost Lite's** official platform list (third-party only).
- **Other short-video places:** Douyin open-platform publishing rules, and VK and Bluesky video limits (not researched).
- **The Instagram shopping-tag conflict** (guide says no, reference lists `product_tags`), and the Instagram 100-vs-50 daily figure. Meta's pages conflict on both.

**Rechecked today, 2026-12-07** (the three most decisive limits, re-opened on the official pages):
1. YouTube unverified projects are no longer private-only (revision history 2026-11-02; the `videos` resource agrees).
2. The TikTok unaudited rules, the refusal of own-accounts tools, and the ~15 posts per day cap (content-sharing guidelines, updated 2026-11-30).
3. Instagram's 100 posts per 24 h and "Shopping tags are not supported" (content-publishing guide); Meta Standard Access needs no App Review for a business we own or manage.

---

used: Claude WebSearch + WebFetch, Parallel, Tavily, Google→Startpage stand-in, DuckDuckGo, Hacker News, Reddit (reddit-search.sh + opencli reddit read + hidden Chrome for thread dates), the fetch.py chain (scrapling, tavily-extract), hidden Chrome (Instagram help, TikTok help), GitHub API (gh), curl + pdftotext · failed: opencli reddit search (Reddit blocks search.json, "Failed to fetch"); WebFetch on Meta/TikTok help pages (JavaScript shells; hidden Chrome read them); WebFetch on BlackHatWorld (403; the fetch.py chain read it); Google itself (captcha wall; Startpage answered); one TikTok help FAQ (hidden Chrome got "Something went wrong" twice); `gh search repos` (empty results; individual repos read directly); probe showed X, TikTok and Instagram search channels FAIL · not tried: X/Twitter search (FAIL at probe), TikTok and Instagram platform search, YouTube search and subtitles, Firecrawl, You.com, camofox, ChatGPT and the sweep (lead only)
