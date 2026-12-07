# CHANNELS — the deep analysis of A06, A12, A13, A15, A24, A25, A26, A27 (thinker, 2026-12-07)

Theme: the holding's channels — how to earn from YouTube as people who really know do, the affiliate line, and
the device farm. Everything was read or measured on 2026-12-07 unless a date is given. Nothing was bought, no
account was opened, no window was used. A creator's number is his claim unless the line says what outside
source confirmed it. Working files and every page read: `/tmp/claude-1000/s/853872002895/scratchpad/wl1207/th-ch/`
(`pol/` YouTube's own pages, `economics.md`, `affiliate.md`, `farm.md`, `outlier-test.md`, `jf/` the farm reels).

---

## BRIEF FOR THE LEAD

### The three findings that change the plan

**1. YouTube changed the entry bar on 10 August 2026, and the first pass did not know it.** YouTube's own blog
("YouTube Partner Program updates & your channels", published 2026-08-10) says that from **1 February 2027** a
new channel applying for ad revenue needs **8,000 watch hours in the last 365 days, or 20 million Shorts views
in 90 days** — double today's 4,000 hours. Channels already in the programme are not affected. From the same
date a channel earns from the Shorts ad pool only in months when it has **10 million Shorts views in the last
90 days**. Every channel the holding opens will apply after that date. The consequence is plain: Shorts do not
pay a new channel anything; long videos with long watch time are the only road to the ad money, and every
channel must earn from something besides ads (its own services, affiliate, sponsors, products) from the first
day. Real channels show the same: in the creators' own published accounts, ads are only 13–25 % of an
education channel's income (Kurzgesagt 13 %, Ali Abdaal 14 %); their own products are the biggest line.

**2. YouTube's rules now name exactly the "AI channel factory" most of these reels sell, and punish it with
termination, not only with lost ad money.** The monetisation policy (renamed "inauthentic content" on
2025-07-15) refuses money to "AI-generated content made with generic or unoriginal templates giving the
impression of mass production", "videos where characters are put in the same situation over and over again
with the same outcome", and content that "mimics existing formats or stories to a degree that the videos feel
interchangeable". The Community Guidelines' spam policy — breaking it leads to strikes and termination — now
lists "Automated or synthetic mass-production: using automated tools or AI to churn out high volumes of similar
content with minimal changes", with the example "the exact same background music and repetitive AI generated
imagery across many videos, with each video reading out an AI-generated script". At the same time the policy
allows "using AI to visualize a unique character and narrative you invented" and "using AI to edit your video
scripts or generate a unique background visual". So the holding's channels are built as editorial brands — few
videos, each researched and different, a recurring narrator-character — and never as a volume factory. The
holding's strength (real research, its own studio, its own cast, many languages) is exactly what the rules
reward. And the one "proven" faceless case of the first pass is weaker than it looked: the flagship channel
Fortune named for Adavia Davis (@BoringHistoryofficial) returns "not found" today, cause unknown.

**3. The device farm's software is found, and the real business behind the reels is clearer.** In another of
Jermaine Francois's reels (DgXlBwqMx6u, 30 Nov) the panel's sidebar reads **"@Scale"**; the research hand then
found the product: **automaticscaleup.com — "@Scale. Automated attention, at scale."** Its own site says "up to
five accounts per iPhone", "**We create the accounts: number, bio and photo**", "each client gets their own
invite-only app", Claude or Codex connect to it; no price, sold through a "Free Audit Call"; the domain was
registered on 25 November 2026, the same day as his "How to start an AI Phone Farm" reel. His screen shows
"3939 phones · 15150 of 19695 slots used" (3,939 × 5 = 19,695) and "2 accounts could not be made". So the 12,000
reels a day come from a fleet of thousands of phones running accounts the vendor itself creates — the pattern
Instagram's terms ("creating accounts … in an automated way without our express permission") and Meta's
inauthentic-behaviour policy forbid. The holding's farm (B89) keeps its boundary — its own and its clients'
own named accounts — and that boundary is also what keeps its accounts alive. The free parts are mature on
Android and still weak on the iPhone (no open tool puts a video into an iPhone's camera roll; several iPhones at
once is untested or buggy). A pilot costs under 10 $ if the holding has a spare phone, about 310–430 $ for one
new Android and one used iPhone (prices read from today's listings).

### Item by item

**A06 — Jermaine Francois, the AI phone farm (three reels; his note: build it, find a free ready system).**
*What it really is:* a distribution service: client videos (rappers, e-commerce brands, "peptide stores") posted
three times a day from up to five Instagram accounts per real iPhone; the panel is @Scale (above). His three
reels and three more of his (transcribed today: DgXlBwqMx6u, DgVnxmMRObV, DgVeCmZR1CT — "AI iPhone remote farms",
"one device, five accounts, three reels per day", "we've been doing this for our clients over the last year")
say the same thing; the "how to start" reel hides the software behind a
DM word ("scale"). *What he saw in it:* reach multiplied by machines — one operator, hundreds of phones, every
market at once. *The system at its best for the holding* (B89, corrected): Android first, because every part
exists and works today (ADB pushes the video into the phone's gallery, scrcpy/uiautomator2 drive it, STF runs
about 20 phones per computer, droidrun/mobile-mcp let an agent decide the taps); the iPhone through the 7 $
ESP32 board (it receives the screen over AirPlay itself and acts as the phone's mouse and keyboard — one board
per phone, ASCII typing only, no way yet to put a video on the phone, so the pilot must prove the video
delivery road: an iCloud shared album or a Shortcut that downloads the file); the holding builds what no free
project has — the job queue in its own runtime, the account-to-phone map with a consent record per account, the
health ledger, human pacing, and the living panel. *Uses, widened:* the Trade Office's own brand accounts in
many countries with one local SIM each ("every country as if there"); the agency clients' own accounts; a
**real-device test lab** for the Web Studio's sites and the apps it builds (an honest, sellable service — what
BrowserStack sells); and the research door's eyes on what each country's feed and ads show. *What a master
does better than him:* a phone farm multiplies content; it does not make it good — he says it himself ("if you
have shit content, you're just gonna push shit content"); the master spends on the content and the account's
true audience, and posts natively from real phones to real brand accounts. *First trial:* a spare holding
Android on Wi-Fi posts 20 videos to a holding-owned test account through droidrun or mobile-mcp; measured:
posts that went through untouched, minutes per post, failures by cause, the account's health after 14 days;
then the iPhone with one board — can a video reach the camera roll and be posted with a non-ASCII caption.
*Facts and risks, one line each:* TikTok's terms forbid "automated scripts to … interact with the Services" —
automating TikTok on any account carries ban risk; Instagram's own help allows "up to 10 accounts logged in at
one time" per app (the "5" is @Scale's number); the free iPhone tools (WebDriverAgent) need Xcode signing that
lasts 7 days on a free Apple account; mobile-mcp has an open bug where two USB iPhones show the same screen.
*Where I am unsure:* whether @Scale belongs to Jermaine (the domain date and his CTA word are circumstantial; a
Companies House officer "Jermaine Bernard Francois", Salford, runs two marketing companies — not proven to be
him); open `th-ch/jf/xl25-side.png` to see the sidebar, and `farm.md` job 2.

**A12 — Jamie Nyland ("Jamie's Mastery"), the Shorts secret (his note: find the secret by reverse
engineering, it is in his channel).** *What it really is:* a real family's Shorts channel (15.5 M subscribers);
the reel he sent ends "I'm revealing everything". I opened his follow-up reels (2–6 Dec) and transcribed four:
the secret, in his own words, is **"storytelling with a clear call to action"** — "views does not mean more
followers"; "I had a video get 142 million views and I only gained 100,000 subscribers … this video got 53
million views and I gained a million"; "you've got to give people an actual reason … a reward … something away
… part 2 to a series … curiosity, emotion — a reason more than just asking them". In the 53 M Short the reason
is built into the story's end: "We'll have a baby … if everyone likes and subscribes." The two Shorts that had
no text are now transcribed: they are nearly wordless ("Look, look, look, beer! Go get your brother!"; "Yeah!
Take! Oh no! Let's go!") — his two most-watched videos (142 M, 134 M) work without language. In another
follow-up he also teaches the outlier method for long videos (small channels under 50,000 subscribers, a video
of the last 3–6 months that beat the channel's average). *What he saw in it:* one video can make a channel —
how do we do that on purpose. *The system at its best:* the Shorts formula as a written recipe (below, section
5) applied to a recurring animated cast of our own; each episode's last beat gives the viewer a reason to
subscribe (part 2, the next reveal) and the number measured is **subscribers per 1,000 views**, not views. *What
transfers to an AI-made series and what does not:* the structure transfers (first-second action or question,
progression, a known last line, the reason inside the story, numbered series, wordless visual comedy that
travels to every language); the authenticity of a real family's real moment does not — an artificial cast
must earn attachment through writing, like any animated series. *Two rules that bite the copy:* a series where
characters meet "the same situation over and over with the same outcome" is refused money; a reward given in
exchange for subscribing is "engagement manipulation" in the spam policy — a story's next part is a reason, a
prize is not. *Money truth:* that 53.6 M-view Short earned £4.6 k (£0.09 per 1,000 views, his own Studio screen),
and from February 2027 a new channel earns from Shorts only above 10 M views in 90 days — so this formula is a
subscriber engine that feeds long videos and the cast's other income (books, products, licences), not an ad
income. *First trial:* five episodes of one animated cast, cut two ways (with and without the story-reason
ending), published when the animated series opens (before that, the same two endings can be raced on the Shorts
cut from the documentary channel); measured: subscribers per 1,000 views. Our own hook library already measured
the point he makes: on 394 viral TikTok films, the 15 films after a hit drew a median of 1.02 times the views of
the 15 before — a hit alone does not build an audience. *Unsure:* the follow-up reels between 22 Nov and 2 Dec
were not listed by the profile page (only the newest twelve show); the four I read all say the same thing, so I
do not expect a different secret there.

**A13 — Timothy Min, affiliate with an AI presenter (his question: can we do affiliate, is it realistic, can the
holding earn well).** *What it really is:* a five-step recipe shown whole in the reel: an Amazon best-seller →
a ChatGPT-made woman → HeyGen "physically using the product and giving a positive review" → the affiliate link;
"comment FREE" only collects followers. HeyGen's "free" is three watermarked one-minute videos a month.
*Under his ruling of today* (a product we used and tested, advertised through our own presenter, is not
deception) **the answer is yes, and it is built as a line, not dropped.** *The system at its best:* (1) a test
bench ledger — every product or tool is used in real work by the holding before it is promoted; the ledger
keeps who used it, for what job, how long, what was measured, what went wrong, photos and footage of the use;
(2) the presenter's script may say only what the ledger holds (a claim checker refuses any other sentence);
(3) the money road per channel — software with recurring commission (Kit 50 % for 12 months, Synthesia and
ElevenLabs 25 % and 22 % for 12 months, Submagic 30 % for life, Semrush 200–450 $ a sale, Shopify up to 150 $),
YouTube's own Shopping affiliate (open in 26 countries including the UAE, UK, US, Germany; needs the
programme's entry tier), Amazon for physical goods (Amazon.ae pays 9 % on apparel, shoes and luggage against
4 % in the US). *Realistic income* (published rates × published conversion benchmarks, upper bounds): an
AI-tools tutorial audience brings roughly 120–4,000 $ per 1,000 clicks depending on the programme; physical
fashion goods 56–250 $ per 1,000 clicks; so a channel needs tens of thousands of buyer-intent views a month
before affiliate pays a salary. The "millionaires in 2027" of the reel is not real; a steady line of a few
thousand dollars a month on tutorial channels is. *Facts the lead must know, one line each:* the US FTC rule
for ads: "advertisements presenting endorsements by what are represented … to be 'actual consumers' should
utilize actual consumers … or clearly and conspicuously disclose that the persons … are not actual consumers"
(16 CFR 255.2(c) — the "actor portrayal" line television ads carry); the FTC's 2024 rule forbids a consumer
testimonial that misrepresents that the person exists or used the product; the EU bans "falsely representing
oneself as a consumer" outright; New York requires a conspicuous note when an ad contains a synthetic
performer; Amazon requires "As an Amazon Associate I earn from qualifying purchases" and three sales in the
first 180 days. *The design that satisfies his ruling and these facts at once:* the presenter speaks as the
holding's own studio ("we used it for 30 days on a client job") — a company's tested endorsement, like a
brand's spokesperson — and where a script uses a customer-style line ("it arrived today, I love it"), the
same small line a television advertisement carries in that market is added; it says neither "I am AI" nor
"I am a real customer". *Unsure:* Higgsfield's real rate is 10 % until 2,500 $ of referred revenue (its landing
page says "up to 25 %"); Notion's and Canva's programmes are closed; Runway has none.

**A15 — Scott Smith, "is the faceless channel business true?" (his question).** *What it really is:* a real
case told half-way: the channel exists (Psycuro: the winning title 2.0 M views, the "flop" 5,400; 15 of 18
videos under 10,000); the "title formula" fails outside it (the "flop" title drew 3.7 M on another channel, the
"winning" title 522 to 2 M on four others); the "$49,000 from one video" screen shows no channel; the reel ends
in a free course that collects phone numbers for a coaching sale. *The answer to his question:* faceless
channels do earn — Fortune saw one operator's payout records (40–60 k$ a month) — but money is extremely
concentrated (the top 10 % of channels take 58 % of all ad revenue; a small channel's median after monetisation
is 88 $ in its first month and 32 $ in its sixth), the formats are copied within days, and the policy now
terminates mass production. True as a business for a few; not as a template. *What is worth having:* his three
research prompts are good — find new channels in a niche with a 10× video, put the hit beside the most similar
flop and name the one thing that changed, then write 20 untried topics — and they become steps of our outlier
engine (section 4). *What a master does better:* Paddy Galloway and 1of10 hunt outliers too, but treat the hit
as evidence about the *idea*, then add an angle the copies do not have; YouTube's own discovery chief says the
system optimises "long-term user value" measured partly by viewer surveys, so a copy that does not satisfy dies
anyway.

**A24 — Matvey Fedenev, the channel setup (his note: our channels must be set up at Ferrari level; look at
his channel too).** *What it really is:* eight setup steps; his own YouTube is about 148 subscribers (match not
certain); the results he shows are his clients' channels. *Corrections at YouTube's source:* "a separate Google
account per channel keeps the others safe" is wrong — after a termination the rule "applies to all of your
existing channels, any new channels you create or acquire"; "verify your phone and you get links" is half
wrong — the phone gives longer videos and custom thumbnails (intermediate features), but clickable links,
A/B testing, adding channels and **applying for monetisation** need the advanced features (ID or video
verification, or channel history). The full Ferrari checklist, with the account, security, ad-category
(halal) blocks, tax, audience, AI-use field, multi-language tracks and A/B testing, is section 6. His other
reels hold sound basics (first 48 hours, CTR, the three signals); one of his tips, "do not notify subscribers on
a small channel", is contradicted by YouTube's own discovery director: "I wouldn't advise people to turn off
notifying subscribers."

**A25 — Matvey again; his question: is it true, and which channels and niches earn the most.** *Is it true:*
the upload tips are harmless and small; his doubt about the man ("his own channel is small") is right by
measurement. *The answer to the real question:* long-form ad revenue per 1,000 views, from the only dataset with
a stated sample and period (300 channels, May 2025–May 2026): Education & Science median 10.22 $ (middle half
2.31–19.50 $), Lifestyle 2.98 $, Entertainment 2.43 $, Tech 2.33 $, Gaming 2.05 $, Kids 0.33 $; Shorts 0.02–1.48 $;
the viewer's country moves it more than the niche (US 4.31 $ against Türkiye 0.12 $ in one music dataset);
November pays about a third more than January. The highest-paying niche the holding can enter is education and
science (finance and insurance are high-paying and excluded). The channel kinds an AI studio can make, best
first: documentary/explainer, tutorials, then — far behind on risk — sleep content, product reviews, kids
animation, compilations (section 3b; the full table with sources is `economics.md` §5).

**A26 — adavia, "copy a successful video idea" (his note: this could work, I leave it to your strategy).**
*What it really is:* OctoLab remade a small channel's 41.6× video (the orca topic) and drew 4 M views (8.5 M
today) — about 20 k$ at a 5 $ rate; a third channel copied it two days later. *What he saw:* a repeatable way to
pick topics that already proved demand. *What I tested* (section 4; 24 outlier topics, 1,485 later remakes, every remake's channel read): in search results
remakes look like winners, but that is mostly YouTube showing the ones that worked; measured without that
selection, a remake of a ten-times topic reaches twice its channel's usual views 39 % of the time against 29 % for
the same channels' other uploads — a real but small edge, about 3 in 10 becoming 4 in 10. New channels almost
always fail (median 29 views); the reel's own orca topic has 104 later remakes with a median of 74 views and four
winners. Copying the title buys nothing; a longer video does not raise the odds. What predicts a win is a channel
that is already good and a topic several independent channels have hit with. *What is weaker than the
first pass said:* adavia's own flagship history-for-sleep channel is gone today (404), the sleep format is the
most copied and most policy-exposed, and a surviving sleep channel with 720,000 subscribers now draws
7,000–49,000 views per upload while the human-made History Time draws 166,000–1.1 M. *The system at its best:*
the outlier engine (free, ours — the spec is in section 4) shortlists topics and counts how many independent
channels proved each; our angle, research and pictures make the video win on what the copies lack; the long
documentary (20–35 minutes) is the format because long views reach the 8,000-hour bar with the fewest views and
carry mid-roll ads — not because length wins views; a night-listening cut of the same research is an extra
output, never a factory of its own. *What a master does better than adavia:* Galloway and 1of10 treat an outlier
as evidence about an idea and add an angle; adavia sells the copy (and a software partner's subscription).

**A27 — Parfait, "the three mistakes" (his long note: build the whole system of earning from YouTube from the
perfected experts' rules; Meta Ads, Google Ads, YouTube — the best revenue channels).** *What it really is:* a
coach's reel; his three points (the title should promise a result the viewer wants this morning; the thumbnail
needs a feeling and something the viewer recognises; the third "mistake" is the joke — "he doesn't follow
me"). His channel is now found: "Parfait Show" (UCv9m2C1kfCSq-VO-WNEFvCQ), French self-help interviews, 114
videos, median 5,500 views, best 1.0 M, 611 k, 583 k — matching the numbers on his own site. *What he saw:* the
whole craft, not one trick — and he asked me to think as a professor of it. *The answer is the channel system
below:* the masters agree on twelve rules (section 2a) — idea and packaging decided before production; the
video keeps the packaging's promise; YouTube optimises viewer satisfaction, not clicks; the first minute (the
first second in a Short) decides; hook, rising stakes, payoff; outliers for ideas; a format that works becomes a
series; most videos flop, so many ideas and few made; TV is now over half of viewing and favours 20+ minute
videos; originality and brand are the only moat. *On Meta Ads and Google Ads in his note:* paid ads are the
B28 ad office's work and they sell the holding's products and services well; for channels one fact rules —
views and hours from ad campaigns **do not count** toward YouTube's entry bar.

### The channel system — the decision the lead takes to him

**Open three channels first, in this order, each as an editorial brand with its own narrator-character, one or
two long videos a week, never more:**
1. **A science and nature documentary channel in English** (20–35 minutes; topics chosen by the outlier engine,
   angle and research ours; illustrations, motion graphics and public-domain footage; dubbed audio tracks on the
   same channel). It carries the ad income (education and science is the best-paying niche the holding may
   enter) and its research feeds books for H3. Realistic: nothing from ads until 8,000 hours (about 40,000–60,000
   views at 8–12 minutes watched each); then 4–10 $ per 1,000 views; 1–8 k$ a month by month 12–24 if it works;
   a single hit like OctoLab's is worth 20–40 k$.
2. **"DxB at work" — the holding's own channel** (case films of real jobs measured before and after; tutorials;
   the holding's cast as the staff of its offices). Ads are minor here; every viewer is a possible client of
   H5/H6/H7/H9 (a retainer of 1.5–8 k$ a month) and of the website/e-commerce affiliates (Semrush, Shopify,
   Webflow, Kit). It opens when there is real work to show — his order: tested first, promoted after.
3. **"Tested in our studio" — the AI and creator tools channel** (tutorials of the tools the studio really uses;
   affiliate-led, then tool sponsors). Recurring commissions, the test ledger above.
Later, on their own merit: the **animated cast series** (Shorts-first, Jamie's recipe; an IP for books and
products), and the **Trade Office's product channel** (YouTube Shopping on its own goods; B88).

**On his words "we really need a lot of income" (A24):** the channels' own ad money is the slowest money in this
theme — nothing before 8,000 hours, typically 6–12 months for a channel that works. The fastest money from the
same machine is selling it: channel production as a service and the "DxB at work" leads (the table below,
rows 1 and 2), then affiliate. The channels are still opened, because they are the asset, the showcase and the
proof the service is sold with.

**What the holding uses as it is, and what it builds:** YouTube's own scheduler, A/B "Test & compare" and auto
dubbing are free and used as they are; OpenShorts/clip-factory (B28) cut the Shorts; Postiz carries the other
platforms (B28's leg). The outlier engine is ours (a day's work on yt-dlp, free; the paid tools vidIQ, 1of10,
Nichle and OutlierKit stay as fallbacks) because none of them counts the "proven topic" across many channels nor
saturation the way we need. The test ledger, the claim checker and the channel dashboard are ours because no tool
does them.

**What stops at him:** each channel and Google account, the ID verification for advanced features, AdSense and
the tax form (identity); the first three videos of each channel (his eye, ORDER Y8); every affiliate programme
application and every sponsor contract; any spend.

### Further revenue from the same assets, ranked by realistic profit for our effort (my estimates)

| # | Road | Why it earns | First money | Size at 12 months | Effort |
|---|---|---|---|---|---|
| 1 | **Channel production as a service** (done-for-you channels for firms and creators, an H6 package) | Every creator in this batch earns from exactly this (Matvey's done-for-you production, Scott's coaching, Veloscale "from 5,000 $"), and our production costs tokens and card time | first client | 3–10 clients × 1.5–4 k$ a month | medium (sales) |
| 2 | **"DxB at work" leads** into the offices | one retainer outweighs a mid documentary channel's month of ads | first client from the channel | depends on proof; one client ≈ 300 k+ views of ad money | low beyond the channel |
| 3 | **Affiliate + YouTube Shopping** on the tools and website channels | recurring software commissions | ~3 months | 0.5–5 k$ a month at 50–200 k buyer-intent views | low |
| 4 | **Documentary channel ads + dubbing + sponsors + books** | compounding asset; Kurzgesagt's shop was 40 % of income | after 8,000 h | 1–8 k$ a month if it works | high per video |
| 5 | **The outlier engine as a data subscription** (§D #20 already names it) | niche hunters pay 12–50 $ a month (Nichle 12 $) | after it serves us | 1–5 k$ a month | low once built |
| 6 | **Real-device test lab** from the farm (B84's clients, apps) | honest QA on real phones is a known market | with the first app job | per job | low |
| 7 | **Animated cast IP** → KDP books, products, licences (H3) | one cast, many products | after an audience | unknown | medium |
| 8 | **The playbook** ("how a company runs YouTube with AI employees") as an H3 product | the creators' main earner; ours only with our own measured results | after proof | high margin | low |
| 9 | **Selling a grown channel** | online businesses sell for 2.3–3.4× a year's net profit (Empire Flippers, B83 leg) | exit only | — | — |

### Where the lead should open the source himself
1. Section 4's outlier measurement — the verdict rests on how remakes were matched to topics (by title, checked
   by hand; thumbnails and scripts not compared) and on the popularity-neutral sample's definition, which the hand
   had to set twice and recorded both times (`th-ch/outlier-test.md` §0.1; raw lists in `th-ch/outlier/`).
2. The @Scale identification — `th-ch/jf/xl25-side.png` (sidebar) and `farm.md` job 2.
3. The affiliate design against the FTC sentence (255.2(c)) and his ruling — it is his decision whether the
   customer-style line carries the television-style note in the US and EU, or whether the presenter always
   speaks as the studio.
4. One constitutional point for him only: interest-based advertisers (banks, lenders, insurers) can serve ads on
   any monetised channel. YouTube lets a channel block up to 200 general ad categories (Finance among them) and
   blocks gambling and alcohol by default, but says it cannot guarantee categories in the Shorts feed. Whether
   ad income with these blocks on is acceptable is his to say once.

---

## 1. YouTube's rules, as facts (read at the source today; `th-ch/pol/`)

- **Entry to ad revenue, from 1 Feb 2027, new channels:** "New creators applying for YPP will need 8,000
  qualified watch hours in the last 365 days, or 20 million qualified Shorts views in the last 90 days. The entry
  thresholds for our Fan Funding and shopping products remain unchanged." "This update won't impact creators
  already in YPP." (blog.youtube, "YouTube Partner Program updates 2027", 2026-08-10.) Today's page: 1,000
  subscribers with 4,000 hours in 12 months or 10 M Shorts views in 90 days; Shorts-feed hours do not count; ad
  campaigns, private, unlisted and deleted videos do not count (support.google.com/youtube/answer/72851). The
  fan-funding and Shopping entry tier is reported as 500 subscribers with 3,000 hours or 3 M Shorts views (press;
  the page's section was folded).
- **Shorts money from 1 Feb 2027:** "creators who have 10 million qualified Shorts views over the last 90 days
  will be eligible for ads and subscription revenue sharing on Shorts"; below it they keep earning on long-form;
  "new incentive programs" (Shopping bonuses, brand-deal incentives) are promised. Creators keep 45 % of their
  Shorts allocation and 55 % on long-form (same blog; answer/12504220).
- **Review:** reaching the bar is not acceptance; "automated systems and human reviewers will review your channel
  as a whole", typically about a month; refusal → appeal in 21 days or reapply after 30 (then 90) days; a channel
  with no upload or post for 6 months may lose monetisation (answer/72851).
- **What a reviewer looks at:** main theme, most viewed, newest, biggest share of watch time, titles, thumbnails,
  descriptions, the About section (answer/1311392).
- **Inauthentic content (renamed 2025-07-15):** not allowed — "Similar or repetitive content with low educational
  value, commentary, narratives, or minimal variation across videos"; "Videos where characters are put in the
  same situation over and over again with the same outcome"; "Image slideshows, templated storylines, or scrolling
  text with minimal or no narrative"; "AI-generated content made with generic or unoriginal templates giving the
  impression of mass production without adding the creator's original, authentic insights or perspective".
  Allowed — "a series following a set of characters across episodes … in which each video has a distinct
  storyline, focus, or concept".
- **Unsatisfying or off-putting content (same page):** not allowed — content that "mimics existing formats or
  stories to a degree that the videos feel interchangeable"; "repetitive scenarios of animals in exaggerated
  distress"; "videos that stitch together unrelated or inconsistent AI clips"; realistic fakes of disasters or
  deaths. Allowed — "using AI to visualize a unique character and narrative you invented"; "using AI to edit your
  video scripts or generate a unique background visual"; "If you use automated tools or templates … the final
  product must still demonstrate your creative vision".
- **AI personas on sensitive topics:** channels whose AI persona "presents itself as a human expert providing
  advice … on topics such as health, legal issues, finances, or politics" are not monetised.
- **Reused content:** taking others' content with minimal change is refused "even if you have permission"; it
  "applies to your channel as a whole".
- **Spam policy (Community Guidelines — strikes and termination):** "Automated or synthetic mass-production:
  Using automated tools or AI to churn out high volumes of similar content with minimal changes. While testing
  out new creation tools or posting a few variations of a video is ok, we don't allow use of these tools to flood
  our platform with repetitive content." Also "Engagement manipulation … offering rewards in exchange for likes,
  views, or subscribers. It's okay to ask viewers to like, comment, or subscribe." Also "Malicious clickbait"
  (answer/2801973). Three strikes in 90 days may terminate a channel.
- **Termination reaches every channel of the owner:** "This applies to all of your existing channels, any new
  channels you create or acquire, and any channels in which you are repeatedly or prominently featured"
  (answer/2802168).
- **AI disclosure:** required for realistic content — a real person made to say or do what they did not, altered
  footage of a real event or place, "a realistic scene that didn't actually occur", AI music as the focus; not
  required for unrealistic or animated content, scripts, thumbnails, titles, captions, "cloning one's own voice".
  "Disclosing AI content alone won't limit a video's audience or impact its eligibility to earn money." YouTube
  also labels automatically (its own tools, C2PA metadata, detection); creators who "consistently choose not to
  disclose" risk a manual label, removal or YPP suspension (answer/14328491). (His İ5 — the holding adds a label
  itself when needed — meets this: the realistic-scene case is one where the platform needs it, at no cost in
  reach or money.)
- **Feature access:** phone verification → videos over 15 minutes, custom thumbnails, live; advanced features
  (ID or video verification, or channel history) → "Apply for monetization", clickable links, chapters, adding
  channels, **A/B testing**, **multi-language features** (answer/9890437).
- **Ad categories (halal filter):** a YPP channel can block up to 500 advertiser URLs, 200 general categories and
  sensitive categories; "Gambling and Alcohol categories are blocked by default"; blocks may lower revenue; the
  Shorts feed cannot be guaranteed (answer/172795).
- **US tax:** Google withholds US tax on earnings from US viewers; without tax info "the maximum tax rate"; a
  treaty can lower it; tax info renewed every three years (answer/10391362). The holding's entity country decides
  the rate — a tax adviser's question.
- **Shopping affiliate:** open in Argentina, Australia, Brazil, Chile, Egypt, France, Germany, India, Indonesia,
  Japan, Korea, Malaysia, Mexico, Netherlands, Philippines, Poland, Saudi Arabia, Singapore, Spain, Taiwan,
  Thailand, Ukraine, UAE, UK, US, Vietnam; needs YPP; not for made-for-kids channels; sellers' affiliate hub
  shows rates and lets creators "request product samples" (answer/13376398).
- **Multi-language audio:** YouTube says creators who add dubbed tracks get on average over 25 % of watch time
  from the other languages (its own average; blog "multi-language audio"); auto dubbing covers 27 languages.

## 2. What the money really is (from `th-ch/economics.md`, which carries every source)

- **Long-form RPM by niche** (AIR Media-Tech, 300 channels, 3,595 channel-months, May 2025–May 2026; an agency's
  data, the only one with sample and period): all niches 2.30 $; Education & Science 10.22 $ (P25–P75 2.31–19.50 $,
  77 % of views monetised); Lifestyle 2.98 $; Entertainment 2.43 $; Crafting 2.39 $; Gadgets & Tech 2.33 $ (34 %
  monetised); Music 2.28 $; Food 2.25 $; Gaming 2.05 $; Health & Sport 1.23 $; Kids 0.33 $; Business & Finance 2.01 $
  (3 channels — excluded anyway). The top 10 % of channels take 58 % of the ad money.
- **Small channels after monetisation** (297 channels under 10,000 subscribers): median 88 $ in the first full
  month, 32 $ in the sixth; Education & Science RPM for small channels 3.99 $.
- **Country:** US 4.31 $, UK 2.59 $, UAE 1.92 $, Germany 1.05 $, Türkiye 0.12 $ (Dynamoi, music channels only); the
  advertiser CPM spread US-to-India is about 30×. **Season:** January ~34 % below November.
- **Shorts:** 0.02–1.48 $ per 1,000 views by niche; under 2 % of revenue for most channels. Jamie's own screen:
  53.6 M views = £4.6 k.
- **Sponsors:** the only real-deal dataset (4,000+ deals) is ~75 % finance and ≥95 % US — median ~100 $ per 1,000
  expected views, mostly excluded niche; agency guidance for others 20–60 $ per 1,000 views; price = expected
  views × rate.
- **Income mix of real education channels** (their own published numbers): Kurzgesagt 2015–2022 — ads 13 %, shop
  40 %, sponsors 22 %; Ali Abdaal 2022 — ads 14 %, course 38 %, sponsors 15 %; Jenny Hoyos (Shorts) 2025 — ads
  25 %, sponsors 50 %, consulting 25 %.
- **AI channels in practice:** fake-trailer channels Screen Culture and KH Studio terminated in Dec 2025 for "spam
  and misleading metadata"; YouTube's CEO letter (Jan 2026) makes reducing "low quality AI content" a priority; on
  4 Dec 2026 fully AI music was cut from subscription payouts and down-ranked; @BoringHistoryofficial (Fortune's
  "most lucrative" Davis channel) and @snoozetorian return 404 today; Sleepless Historian (720 k subscribers) lives,
  its recent uploads 7–49 k views.

### 2a. The masters' shared rules (quotes and times in `economics.md` §3)
1. Idea and packaging first: decide the title and thumbnail before making the video (MrBeast memo; Galloway: "the
   biggest levers … the title, the thumbnail, and the idea"; Film Booth).
2. The video must keep the packaging's promise (MrBeast: "You'd feel like you were lied to and click off";
   Galloway: "you can't get away with just a great title and thumbnail with no substance anymore").
3. YouTube optimises satisfaction, measured partly by surveys (Beaupré: "our North Star is long-term user
   value"; "20 % CTR and 10,000 views or 5 % CTR and 100,000 views").
4. The audience is the algorithm (Beaupré, Sherman).
5. The opening decides — the first minute of a long video, the first second of a Short (MrBeast; Hoyos).
6. Hook → story with rising stakes → payoff; know the last line before filming (MrBeast; Hoyos).
7. Mine outliers (1of10: 3× the last five videos' average; Galloway: borrow formats across niches).
8. When something works, make it a series (Galloway: "if you don't milk something, someone else will"; 80 % of
   uploads should interest 80 % of the audience).
9. Many ideas, few made; most videos flop (Hoyos says yes to 1 in 50).
10. New videos are shown to new viewers in the first hour but not judged on it (Beaupré).
11. TV is now over half of viewing for Galloway's clients; 20+ minute videos win there and pay more.
12. Originality and brand are the moat; AI adds volume, not value.
Where they disagree: drop or milk a format; editing pace; Shorts loop length; posting volume.

## 3. The channel system for the holding — the perfected design

It refines REVENUE-OPPORTUNITIES §D #20 ("kanal fabrikası", nine stations); it is not a second plan.

### 3a. The principles, each from a fact above
1. **Long videos earn, Shorts recruit.** From February 2027 a new channel gets nothing from Shorts below 10 M
   views in 90 days; long videos reach 8,000 hours fastest when each view is long. 8,000 hours = 480,000 minutes =
   about 60,000 views at 8 minutes watched, about 40,000 at 12.
2. **Every channel has a money line besides ads from day one** (its own services, affiliate, YouTube Shopping,
   sponsors, books) — because ads are 13–25 % even for the masters and zero until the bar.
3. **Editorial brand, not a factory.** One narrator-character per channel; each video a distinct researched
   story; one or two long videos a week; variations tested on packaging, never on a template of the content.
4. **Packaging before production** (title and thumbnail written first, tested with Test & compare), and the
   video keeps the promise; satisfaction is measured (retention, return viewers, survey-like signals).
5. **Topics chosen from evidence** (the outlier engine) with our own angle — "familiar but unexpected".
6. **One research, many outputs:** the documentary; a night-listening long cut; Shorts made from its best
   moments; dubbed tracks on the same channel (their hours count toward the same channel's bar); a book page set
   for H3; a newsletter.
7. **Satisfying the reviewer is the same as satisfying the viewer:** the reviewer reads the main theme, the most
   viewed, the newest and the metadata — so those are exactly where quality is highest.

### 3b. The portfolio — three to open, two later

| | Channel | Niche and format | Cadence | Production line in our studio | Money line | Realistic range (my estimates on the data above) |
|---|---|---|---|---|---|---|
| 1 | **Science & nature documentary** (English, dubbed tracks) | how the natural world works — ocean, animals, earth, space; 20–35 min narrated documentary | 1 long a week, later 2; 3–5 Shorts from each | research door → script → fact-check (sources in the description) → packaging → storyboard → illustrations (ComfyUI), motion graphics in code, a few generated hero shots, public-domain footage (NASA, NOAA) → narration (K8 at setup) → edit (OpenMontage/video-use) → QA (policy, claims, disclosure, halal) → dub tracks → publish | ads (Education & Science), sponsors (learning products, screened), books and posters (H3), later the shop | 0 $ until 8,000 h (typically 6–12 months if it works); then 4–10 $ per 1,000 views; 1–8 k$ a month at 12–24 months; a hit worth 20–40 k$ |
| 2 | **DxB at work** (the holding's own channel) | AI-run work for small and mid businesses — sites, ads, customer desk, automation; case films and tutorials, 12–25 min | 1 a week when real jobs exist | the same line; footage of real jobs; before/after measured (the proof ledger, B83 Hormozi leg); the holding's cast as office staff (his 2026-11-23 idea) | leads to H5/H6/H7/H9; affiliates (Semrush, Shopify, Webflow, Kit, Hostinger); SaaS sponsors later | ads small; one retainer of 1.5–8 k$ a month per signed client is the measure |
| 3 | **Tested in our studio** (AI and creator tools) | tutorials and tests of the tools the studio really uses | 1 a week | screen captures of real use, motion graphics, the test ledger | affiliate (recurring), tool sponsors | 0.5–5 k$ a month affiliate at 50–200 k monthly views; sponsors 20–60 $ per 1,000 views later |
| 4 (later) | **Animated cast series** | an original stylised 3D cast; Shorts-first episodes with part-2 endings, long compilations of our own episodes | 3–5 Shorts a week | the studio's animation line (3D short stories, §D #20, 2026-12-04) | Shorts pool only above 10 M/90 days; books, products, licences (H3) | uncertain; an IP bet |
| 5 (B88's) | **Trade Office product channel** | the goods themselves, shown in use | per launch | studio product films | YouTube Shopping on own goods; Instagram/TikTok through the farm | per sale |

Not opened: kids channels (0.33 $ RPM, no comments, the quality principles name "mass production or
autogeneration"); compilation and reaction channels (reused-content and spam risk); sleep content as a channel of
its own (copied within days; the best-known operator's flagship is gone); anything in finance.

### 3c. Seats and what stops at a person
Per channel an **editor-in-chief seat** (owns the 80/20 identity and the yearly theme); shared seats: researcher,
script writer, fact-checker, packaging designer (titles, thumbnails, the hook library), visual producer, narrator
(voice studio), editor, QA and policy reviewer (originality, claims, AI-use field, ad categories, halal),
publisher, analyst (reads Studio at 48 hours, 7 and 28 days and feeds the outlier engine), affiliate desk (the
test ledger, links, disclosures), sponsor desk (later). Stops at a person: accounts and verification (identity),
AdSense and tax (identity), the first three videos of each channel (his eye), sponsor contracts, programme
applications, spend.

### 3d. Packaging rules (title and thumbnail)
- Written before the script; three candidates; Test & compare runs them (advanced feature).
- The title promises a result or a question the viewer wants answered today (Parfait), plainly; it is true and the
  video delivers it in the first minute (spam policy: "malicious clickbait"; masters' rule 2).
- The thumbnail carries one feeling and one thing the viewer recognises, plus one unknown (Parfait); the thing
  itself or the work under way fills the frame rather than a talking face (the hook library's measured rule 48 —
  "an action already under way in the first second", 61 of 100 against 51; faces to the lens fewer in the films
  that went round); three or four words at most; legible on a television.
- The first 30 seconds restate the promise and start the story; re-engagement at minutes 3 and 6 (MrBeast memo).

### 3e. First trial and its measure
§D #20's trial stands and is sharpened: one 25-minute science documentary made end to end without opening a
channel (0 $), with its 3 Shorts and one dubbed track. Measured: card hours, tokens, fact-check errors found by a
second reader, the policy reviewer's verdict, and his eye. At the key turn the channel opens; at 90 days the
measures are: watch hours against the 8,000-hour path, average minutes watched, subscribers per 1,000 views, the
share of videos at twice the channel's median, and the outlier engine's hit rate.

## 4. The outlier hunt — is it real? (A26, A15) — measured

Measured today by a research hand on YouTube with yt-dlp, design fixed before any result was seen
(`th-ch/outlier-test.md`, raw data and scripts in `th-ch/outlier/`): three niches (ocean and animal documentary,
history explainers, psychology explainers); 24 seed queries → 403 channels → 760 videos at ten times their
channel's median; 24 outlier topics chosen across channel sizes (2,500 to 276,000 subscribers) plus Scott Smith's
Psycuro case; 150 remake searches; 1,982 title matches on 1,763 channels, every channel's list read; 136
off-subject titles rejected by hand; 1,485 later same-subject videos accepted. YouTube refused nothing.

**The result.**
- *What a hunter sees is mostly selection.* In search results, remakes look strong: 58 % of the top-ten results
  reach twice their channel's median, 29 % reach ten times. YouTube's ranking shows the remakes that worked.
- *Measured without that selection, the effect is real but small.* On the 402 remakes whose channel was reached by
  another route (the popularity-neutral sample), a remake of a ten-times topic reaches twice its channel's median
  **39 % of the time against 29 %** for a random upload of the same channels, five times 20 % against 14 %, ten
  times 13 % against 8 %; 56 % beat their own median (p = 0.014). It holds for remakes a month old or more and at
  every title cut-off. In plain words: a proven topic moves the odds from about 3 in 10 to about 4 in 10. It is not
  "the remake will also over-perform". The hand's own pre-set bar (at least double the baseline) is not met.
- *The "outlier" label itself is cheap:* on these small channels about one upload in twelve is a ten-times video
  (29–30 % of uploads reach 2×, 7–8 % reach 10×). One outlier proves nothing about a topic.
- *New and tiny channels fail almost always* — the crowd the reels recruit: 464 remakes on channels with fewer than
  9 long uploads have a median of **29 views**; 73 % stay under 100 views; 1 % reach 10,000. The reel's own orca
  case: 104 later same-subject videos, median 74 views, 56 under 100, four over 100,000 (OctoLab 8.5 M, BeyondTheBlue
  3.4 M, Primal Fase 2.3 M); Scott Smith's case: 56 remakes in five weeks, median 98 views.
- *What predicts success:* the channel's own strength (channels whose median is 1,000 views or more: 46 % of remakes
  at 2× against a 28 % baseline, p = 0.002) and the topic itself (from 16 % to 62 % success between topics that were
  all ten-times outliers). A topic proves itself only when **several independent channels** hit with it.
- *What does not help:* copying the title word for word (near-identical titles did no better than loose ones);
  making it longer than the outlier (no gain in the view ratio). Saturation is immediate (87 same-subject uploads
  in 30 days on the orca topic; 110 on "what did ancient humans do all day") and hurts only a little.

**What it means for the holding.** The method is a topic filter, not a formula: it raises the odds a little and
only for a channel that is already good. So the engine is built (it is free and cheap) but used as one input:
the "proven topic" score counts independent channels that hit, the saturation score warns, and the video wins on
what the copies lack — research, our angle, our pictures and a narrator the viewer comes back to. Length is chosen
for the viewer and for the 8,000-hour bar and the mid-roll ads (longer views earn more hours and more ad slots per
view), not as a growth trick — the measurement shows it does not raise the view ratio.

**The hunting script — the spec (from what was used today, `outlier-test.md` §5):**
1. *Inputs:* 8–15 seed queries per niche and language, run as relevance search and with the "this month" upload
   filter (YouTube has dropped sort-by-date; yt-dlp's `ytsearchdate` fails); optional rival lists.
2. *Channels:* every channel found → its 90 newest uploads (flat list, approximate dates), cached 7 days;
   subscriber counts retried, an empty answer is "missing", never 0.
3. *Outlier score:* views ÷ the median of the 30 uploads nearest in time (not the newest); views per day; filters —
   at least 9 long uploads, channel median at least 300 views, at least 100,000 views or 3,000 a day, at least 14
   days old. The flag only shortlists.
4. *Proven-topic score:* cluster the shortlist by subject; search each subject; count `independent_hits` (distinct
   channels reached by another route whose same-topic video reached 2× their own median) and `neutral_hit_rate`
   (their share at 2× minus their own baseline). Proven = at least 3 independent hits and at least 10 points above
   baseline (today four of the measured topics pass, three fail).
5. *Saturation:* same-subject uploads in 30 and 90 days, the share on tiny channels; crowded above about 60 in 30
   days.
6. *Output, one row per topic:* the seed outlier, independent hits, hit rate against baseline, the best three
   remakes, the median of all remakes, saturation, a like/view warning (under 0.5 % — possibly bought views), the
   language, **a suggested angle (not a copy)**, the date measured.
7. *Rhythm and cost:* a daily month-filter sweep per niche, a weekly rescoring (views settle in 2–4 weeks); free
   with yt-dlp (about 2,400 requests in 25 minutes, no refusals today). Paid twins only as fallbacks: vidIQ 19–49 $
   a month, 1of10 19–89 $, OutlierKit 29–49 $, Nichle 12 $ (prices from search, not the vendors' pages).
8. *Scott Smith's three prompts* become the engine's last two steps for a proven topic: put the hit beside the
   most similar flop and name the one thing that changed; write 20 untried topics in the proven shape — then the
   writers add the angle.
9. *Known failure modes:* walls and rate limits (run slowly, resume from the cache); rounded counts and bucketed
   dates (exact values only for the shortlist); lagging views; bought views; search ranking is itself survivorship
   bias — never score a topic only on the remakes search shows.

## 5. The Shorts formula (A12) — finished

**What was missing and is now read:** the two Shorts without text are transcribed (v4aXRRhE-lo, 142 M: "Look, look,
look, beer! Go get your brother!" · "Yeah! Yeah!" · "Hey, bruv!"; xhoJZv3rW2M, 43 M: "Yeah!" · "Take!" · "Oh no!" ·
"Let's go!") — both nearly wordless. The knock-and-run Short (VZDgno-5ZVA, 69 M) has speech under music that
neither YouTube's captions nor two local Whisper runs could read; its meaning is in the picture and the on-screen
text ("I caught him doing this 😂😂", "PART 2 SOON 😂😂"). His follow-up reels "revealing everything" were opened
through the research door's hidden Chrome and yt-dlp; four were transcribed (`transcripts/A12f-*.txt`):
DgkIwmsxbG0 ("1 million from one video"), DgiOEqJocNq ("Here's how I did it"), Dgnpf7TKEoD ("1 million, then
800k, then 600k"), DglRaMQq4WC ("how to crack long form"). Each ends in "comment the word STORY/LONG FORM" — the
gate leads to his £249 Skool course; the reels themselves give the method.

**The secret, in his words:** "storytelling with a clear call to action … You need to give people reasons to hit
subscribe, not just because you told them to … a reward … something away … part 2 to a series … curiosity,
emotion." His evidence: 142 M views → 100 k subscribers; 53 M views → 1 M subscribers; his top ten subscriber
videos total 5 M. **Our own measurement agrees:** the hook library measured 394 viral TikTok films against the 15
films before and after each — the films after drew a median of 1.02 times the views of those before; one viral
film in five doubled the account's later views (`.planning/research/hook-library/README.md`, "Does a viral film
bring followers?"). A hit alone does not build an audience; a reason to come back does.

**The recipe (reproducible):**
1. Pick a format with a visible rule (a choice between two things, a throw game, a harmless trick); write 4–6
   rounds that escalate; the last round turns (both choices are the same; the trickster is tricked).
2. Second 0: the action is already under way, or the question is on the screen with its two pictures; no
   greeting, no setup.
3. Recurring, known faces (for us: a fixed animated cast); reaction close-ups.
4. Every line as large bold captions; the chosen option turns green; a black-and-white slow beat for the comic
   sadness; colour words for reactions; 20–50 seconds; a cut every 4–7 seconds.
5. The last 3–5 seconds: the reason to subscribe comes from the story (the next part, the promised outcome) and
   is said by a character; a subscribe animation.
6. What works is numbered and repeated as a series — each episode with its own situation and outcome.
7. Measured by subscribers per 1,000 views, then views.

**Does it transfer to an AI-made series?** The structure does, and the wordless kind travels to every language
our dubbing would otherwise have to carry. The real family's real moment does not; an animated cast earns the
same attachment only through character and continuity. Two rules bound the copy: the same situation with the same
outcome episode after episode is refused money, and a prize in exchange for subscribing is engagement
manipulation. Alcohol and children-as-content stay out; a fake beer becomes any harmless trick object. The ad
money is small (the Shorts pool needs 10 M views in 90 days); the series is a subscriber engine feeding the long
videos and the cast's products.

## 6. The setup checklist at Ferrari level (A24 corrected against YouTube Help)

1. **Ownership:** the channel on a Brand Account owned by a holding Google Workspace identity; people work
   through YouTube's channel permissions (roles), never shared passwords (answer/9367690); 2-Step Verification on
   (a YPP condition), security keys for owners.
2. **One owner, honest separation:** a separate account per brand helps against a hacked or locked account; it
   does **not** shield the others from a termination (answer/2802168) — the shield is clean conduct.
3. **Verification:** phone (intermediate: long videos, custom thumbnails, live) and ID or video verification
   (advanced: monetisation application, links, chapters, A/B testing, multi-language audio) — his identity step.
4. **Identity of the channel:** name, handle, a plain profile image, a banner that says what the viewer gets, a
   three-line description (what, which videos, what the viewer gains), links, a business contact e-mail that is
   not the login e-mail, a channel trailer, sections and playlists per series.
5. **Audience setting:** "made for kids" set truthfully by law (answer/9527654); our first three channels are
   general-audience.
6. **Upload defaults:** category, language, caption language, licence, the AI-use field decided per video by the
   policy reviewer (realistic generated scenes → Yes; no penalty in reach or money).
7. **Monetisation preparation:** AdSense for YouTube created only inside Studio; US tax form with the treaty
   claim the adviser confirms; renewed every three years.
8. **Halal ad filter on the first day of YPP:** block the general categories of banking, credit, loans, insurance,
   trading and similar (up to 200), keep gambling and alcohol blocked (default), block listed advertiser URLs;
   the Shorts feed cannot be guaranteed — his constitutional question above.
9. **Paid promotion box** for every sponsored or endorsed video; the affiliate disclosure in the video and the
   description.
10. **Growth tools:** Test & compare for every new video's thumbnail and title; chapters; end screens and a
    playlist per series; notify subscribers left ON (YouTube's discovery director's advice, against the reel);
    dubbed audio tracks (YouTube's auto dubbing for breadth, our voice studio for the top languages if it beats
    auto dubbing on watch time).
11. **Measurement:** Studio read at 48 hours, 7 and 28 days; never judged on the first hour.
12. **Inactivity:** an upload or a post at least every 6 months on every monetised channel (answer/72851).

## 7. The affiliate line (A13) — the build

**The flow:** a tool or product enters the studio's real work → the **test ledger** records the use (who, which
job, dates, measures, defects, footage) → only then may a video be scripted → the claim checker matches every
sentence to the ledger → the presenter speaks for the studio's experience → disclosure in the video and the
description (Amazon's sentence where Amazon is used; YouTube's paid-promotion box for sponsorship) → links:
programme links and YouTube Shopping tags → earnings booked per programme in the revenue ledger (G5) → each
quarter the ledger is re-read: a product that failed later is no longer promoted.

**The programmes that pay best for our channels** (all read at their own pages today, `affiliate.md`):
- *AI and creator tools:* Kit 50 % for 12 months (90-day cookie, 5 $ minimum); Synthesia 25 % for 12 months
  (60-day cookie; "up to 267 $" = the 89 $ plan × 25 % × 12); Envato fixed 20–500 $ by plan; Submagic 30 % for life;
  ElevenLabs 22 % for 12 months (90 days by its own partner guide); HeyGen 20–30 % for 6 months (30 days, 100 $
  minimum, "5K+ followers" as a guideline); ManyChat 30–50 % for 12 months; OpusClip 25 %; CapCut up to 35 % (only
  US/UK/DE/FR subscribers count); Descript 25 $ flat. Higgsfield pays 10 % until 2,500 $ of referred revenue,
  session-only attribution, bank transfer only. Closed: Notion, Canva; Runway has none.
- *Websites and e-commerce:* Semrush 200–450 $ a sale + 10 $ a trial, 120-day cookie (needs about 1,000 followers);
  Shopify up to 150 $; Webflow 50 % for the first year; Hostinger 40 % of the first purchase only.
- *Physical goods:* Amazon.ae 9 % apparel, luggage, shoes and 8 % jewellery and watches; Amazon UK/DE 6 %; Amazon US
  4 % (24-hour session; 3 sales in 180 days or the account is withdrawn); Amazon's on-page video programme pays only
  1 % on fashion. Brand programmes on Awin/CJ/Rakuten keep their rates behind a login.
- *Realistic income* (published rates × published conversion benchmarks, assuming the customer stays the whole
  commission period, so upper bounds): per 1,000 clicks Kit 685–3,063 $, Synthesia 197–4,130 $, ElevenLabs
  201–898 $, HeyGen 120–910 $; Semrush 2,690–5,740 $; fashion on Amazon.ae 126–249 $.

**Facts the lead must know (one line each):** FTC 16 CFR 255.1(c) — the endorser "must have been a bona fide user";
255.2(c) — ads that present "actual consumers" use actual consumers or "clearly and conspicuously disclose that the
persons … are not actual consumers"; 16 CFR 465.2 — no consumer testimonial that misrepresents that the person
exists or used the product (AI-generated named); EU UCPD Annex I point 22 — "falsely representing oneself as a
consumer" is banned outright; UK CMA — do not give the impression you used a product when you have not;
New York GBL §396-b — a conspicuous note when an ad contains a synthetic performer (in force about 2026-06-09);
Amazon — the disclosure sentence and no misleading claims; Amazon's seller rule tags photorealistic AI people in
listings (secondary source).

**The design under his ruling:** the holding is the endorser — it really used and tested the product, which is
what every one of these rules asks for. The presenter speaks as the studio ("we used it for thirty days on a
client's film"), which needs no further note anywhere. Where a script uses the customer-style line of his example,
the market's television convention ("dramatization" / "actor portrayal") is added in the US and the EU; it says
neither "I am AI" nor "I am a real customer". The lead puts the choice to him.

**Halal screen:** the AI-tool and website programmes carry no interest or gambling; Amazon and the networks carry
finance, BNPL and (in the UK) gambling advertisers — products are chosen one by one and no finance offer is
linked; music libraries (Epidemic, Artlist) follow his music ruling.

## 8. The device farm (A06) — finished

**The panel and the business** (`farm.md` job 2): @Scale, automaticscaleup.com, "Automated attention, at scale";
Instagram only; accounts created by the vendor; up to five per iPhone; an invite-only app per client; Claude and
Codex connect to it; no public price. The market beside it (vendors' own prices): Profit Phones 39 $ for 1 phone,
99 $ for 25, 249 $ for 100; AutoGrowth 19.99 $ per phone a month; tame.so 150 $ a month for 50 devices; iMouse XP
(one chip per iPhone) 0.75 $ per device a month after five free; iRemotech hosted iPhones from 50 $ a month;
Veloscale's done-for-you distribution "from 5,000 $".

**The free parts, verified by reading their code and issues** (`farm.md` job 1):
- *esp32-iphone-agent* (5,947★, MIT; its AirPlay part GPL-3.0): the board receives the screen (480×1040, 5 fps)
  and is the phone's mouse and keyboard; one board per phone; boards can join one LAN and one computer can address
  them by id, untested at scale; typing ASCII only (ç → c), no app launch command, no file push; can open Instagram
  and tap through like a person; no Instagram or TikTok posting run is shown anywhere; its free AI line sends data
  to its own server — our own model key avoids it.
- *mobile-mcp* (11,169★, Apache-2.0): real Android and iPhone; telemetry on by default
  (`MOBILEMCP_DISABLE_TELEMETRY=1`); bug #581: two iPhones on USB show the same screen.
- *droidrun/mobilerun* (10,222★, MIT): Android mature, one agent per device in parallel; its iOS bridge is a closed
  binary; TikTok on iOS exposes almost no screen elements, so vision mode is needed.
- *mobile-use* (3,447★): "Physical iOS devices are not yet supported."
- *STF* (4,713★): a browser device lab for Android 2.3–15; about 20 phones per computer before disconnects; iOS
  experimental and needs signed WebDriverAgent.
- *GADS* (441★, AGPL with a proprietary obfuscated UI); *uiautomator2* (8,575★, MIT); *go-ios* (2,369★, MIT; no
  camera-roll import); *WebDriverAgent* (moved to the appium-ios monorepo; free signing lasts about 7 days);
  *scrcpy* (156,783★, already on this machine).
- No open project joins a panel, a job queue, an account-to-phone map and social posting.

**The holding's farm — corrections to B89:**
1. *Device layer:* Android first (content pushed with ADB into the gallery; STF or scrcpy front-ends; one SIM per
   phone); iPhones through one ESP32 board each on one LAN; the iPhone's video delivery is the pilot's open
   question.
2. *Driver:* one interface over droidrun/mobile-mcp (Android) and esp32agent (iPhone); telemetry off; vision mode
   for apps that hide their screen tree.
3. *Queue and panel:* the holding's own job runtime (no second runtime); a job is "deliver this file → open the app
   → post with this caption → prove it with a screenshot and the post's address"; the panel is a living surface
   (device wall, problems first, per-post evidence).
4. *Account map and consent:* each account belongs to the holding or a named client with a consent record; no
   account is created in bulk; no likes, follows or comments by machine.
5. *Health ledger and pacing:* actions a day, warnings, logins asked; a warned device stops itself.
6. *Uses:* the Trade Office's brand accounts per country; clients' own accounts (B28's social-media team); the
   **real-device test lab** for B84's sites and apps; the research door's per-country view of feeds and ads. For
   the holding's YouTube channels the farm carries their Shorts to Instagram and TikTok on the holding's own
   accounts where the API road (Postiz, B28) is refused or weaker; YouTube itself is always uploaded through its
   API or Studio, never through a phone.
7. *Pilot:* (a) a spare holding Android, Wi-Fi only — under 10 $; (b) a used iPhone 12 or SE plus one board —
   about 150–200 $; (c) the bill for 10 devices about 1,550–2,650 $ plus 100–150 $ a month of SIMs. Prices: XIAO
   ESP32-S3 7.49 $ (Seeed); iPhone 12 used 140–187 $ (Swappa), refurbished from £171/€185; iPhone SE 2022 from
   £119/€167; Pixel 7a from 163 $; powered 16–20-port hubs 74–204 €; SIMs £10 a month (giffgaff, 60 GB) or 10–15 $ a
   month (Mint, US).

**Platform rules as facts:** TikTok — may not "use automated scripts to … interact with the Services" or "create a
false identity"; Instagram — may not create accounts or access "in an automated way without our express
permission"; up to 10 accounts logged in at once per app; Meta — "a network of inauthentic assets controlled by
the same individual … with the goal of deceiving Meta or our community" is prohibited; YouTube — no access "using
any automated means … except … with YouTube's prior written permission". Posting from real phones by an agent on
the holding's own accounts still falls under TikTok's and YouTube's automation sentences; the ban risk is a
per-account risk, said once.

## 8b. Further systems of the same kind worth building (each on its own row's rank, nothing started)

- **Channel production for clients (an H6 package, B28).** The same line that makes our channels, sold to firms
  and creators: niche and outlier research, packaging, scripts, production, dubbing, publishing, the monthly
  numbers. Every seller in this batch earns from exactly this, and the holding's cost is tokens and card time.
  It is the best profit for effort of the theme, and it needs no audience of our own — only one proven channel
  to show.
- **The outlier and niche intelligence subscription (§D #20 names it).** The engine of section 4 run weekly per
  niche and language, sold as a report or a small subscription to creators and agencies; the paid tools charge
  12–50 $ a month. Low effort once the engine serves our own channels.
- **Dubbing for other creators (H8).** YouTube's multi-language audio brings, by YouTube's own average, over a
  quarter of watch time from the added languages; creators pay for good tracks. Our voice studio sells dubbed
  tracks per video or per month — the same skill our documentary channel needs.
- **Packaging as a service.** Title and thumbnail sets, tested with Test & compare and the hook library, for
  channels that already have content but not clicks; small tickets, fast delivery, a door to the production
  package.
- **The real-device test lab (from B89).** Sites and apps checked on real iPhones and Androids before delivery —
  part of B84's acceptance and a service of its own for app clients.
- **The per-country observatory (from B89).** One phone per market with a local SIM shows what the feed and the
  ads look like there; it feeds the hook library's collector and B28's weekly loop with what each country really
  sees — the holding working "in every country as if there".

## 9. What the first-pass judgement (JUDGE-AND-ARCHITECTURE.md) should change, item by item

- **Table row A06 / §2 / B89:** the software is identified (@Scale, automaticscaleup.com — vendor-created accounts,
  thousands of phones, multi-client); "No outside source confirms the scale" becomes "his screen shows 3,939 phones
  and 19,695 account slots of a vendor's fleet"; the "five accounts a phone" is the vendor's number (Instagram
  allows ten); the ESP32 description is corrected (the receiver is on the board; one board per phone; ASCII; no
  file push — video delivery to an iPhone is the pilot's open question); WebDriverAgent's free signing lasts about
  7 days; mobile-mcp's two-iPhone bug; Android first; the pilot bill is measured (under 10 $ with a spare phone,
  310–430 $ new); two uses added (the real-device test lab for B84; per-country feed observation for research).
- **Row A26 / §6 "the one proven case":** keep "Try", but say that Davis's flagship channel is gone today (404) and
  the sleep format is the riskiest; add the 8,000-hour bar; the documentary is chosen because long views reach it;
  replace "a small channel's video that drew ten times its median" with the measured result (section 4): a real but
  small edge (39 % against 29 %), worthless for new channels, decided by the channel's strength and by topics that
  several independent channels proved — the engine counts that, and the video wins on its own angle.
- **Row A12 / §6:** add the secret in his own words ("storytelling with a clear call to action"; subscribers per
  1,000 views as the measure); add the two policy limits (same outcome repeated; rewards for subscribing); add that
  from February 2027 Shorts pay a new channel nothing below 10 M views in 90 days.
- **Row A24 / §6:** the setup list is replaced by section 6 (twelve points); "phone verification gives links" is
  corrected (links and the monetisation application need advanced features).
- **Row A25 / §6:** the "outside data" line is corrected — 8,000 hours from February 2027, the RPM table with its
  method, ads 13–25 % of real education channels' income, YouTube's own advice to keep notifying subscribers.
- **Row A27 / §6:** from "İzle / brief question" to the channel system of section 3 (his note asked for the whole
  system); Parfait's channel found and his numbers match his site; the Meta/Google Ads remark is answered (B28's
  ad office; ad views do not count toward YPP).
- **Row A13 / §6:** "Refused (deception)" is withdrawn under his ruling of today; the verdict becomes **Build — the
  affiliate line with the test ledger** in H4; the programme table is replaced by section 7's (verified, extended,
  ranked); YouTube Shopping affiliate added.
- **Row A15 / §6 "Not proven, not taken":** becomes "the method used inside the outlier engine": his three prompts
  are kept as the engine's compare-and-generate steps; the title formula stays unproven (522 to 3.7 M on other
  channels); his question is answered (true for few, not a template).
- **§9 "What waits on him"** gains: the channels' identity steps and ID verification; the choice in section 7
  (studio voice only, or the television-style note on customer lines); the constitutional question of ad income
  with the halal blocks on; the decision on how to treat Shorts given February 2027.

## 10. What I could not finish

- **Jamie's follow-up reels between 22 Nov and 2 Dec:** the profile page lists only the newest twelve; the four
  read (2–6 Dec) agree. His Stan "Blueprint" and the Skool courses need an e-mail or an account — not opened.
- **The knock-and-run Short's words** (VZDgno-5ZVA): speech under music, unreadable by captions and by two Whisper
  runs (the large model's server returned nothing; the small one looped).
- **@Scale's owner:** not named on the site; the link to Jermaine is circumstantial; the Companies House officer is
  not proven to be him.
- **The iPhone video-delivery road** (iCloud shared album, Shortcut fetch, AirDrop, go-ios push): not tested —
  installs and sign-ins are outside this brief; it is the pilot's first measurement.
- **ChatGPT beside us and the sweep** (the research door's rule): not run — the brief forbids his browser; the
  sweep was weighed and left for the lead's own research session.
- **His 13-second voice note on A25** is still unheard.
- **Fan-funding/Shopping entry numbers (500 / 3,000 h / 3 M):** from press, the YouTube page's section was folded.
- **US tax rate for the holding's entity:** depends on the entity's country and a treaty — an adviser's answer.
- **Amazon Influencer onsite eligibility numbers, CapCut's cookie, Framer's terms:** not published or behind logins.
