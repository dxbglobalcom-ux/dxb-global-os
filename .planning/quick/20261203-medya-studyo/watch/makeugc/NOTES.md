# @YourAlphaMom and MakeUGC — who earns, and how (read 2026-12-03 23:25, Opus 5.5 lead, at the source)

**@YourAlphaMom** (X profile, read with opencli): "AI Video Creator • Tester • AI Tools Expert — Partner: @makeugc";
7,106 followers, ~4,000 posts, account opened 2026-03-11. Her feed: model comparisons (S16/W10 in EXAMPLES), prompt
tips ("Feed both prompts to your AI…"), "i make my realistic AI videos here 👇" with her makeugc ref link, a second
platform (Wivyai) promoted, and many retweets of other creators' clips. She sells no ads to brands; she earns from the
platforms she promotes.

**MakeUGC** (makeugc.ai, London): "Write your script → pick an actor or model → generate." 1,000+ AI actors, product in
hand, custom avatar, Ad Remake ("remake a winning ad"), motion control, batch mode (10 variations), 50+ languages, the
closed engines inside (Seedance 2.5, Veo 3.1, Kling 4.0, Wan 3.0, Gemini Omni Flash 1.1, Nano Banana Pro, GPT Image 2).
- Prices (pricing page, read 2026-12-03, BFCM offer on): Starter $59/mo (500 credits, 480p/720p, no API/MCP), Growth
  $79/mo (1,000 credits, up to 4K), Pro $149/mo (2,000 credits, API and MCP included); yearly −50 % this week.
- **Enterprise: "Managed by MakeUGC: a strategist runs production for you"** — custom price, a dedicated creative
  strategist, brand review and approval. The tool company itself sells the finished-work service at the top.
- Affiliate page: "Earn 30% on every subscription you bring in… for as long as they stay"; their own simulator shows 50
  referrals a month → $14,220 a month after 12 months. Payout by PayPal or bank; 60-day cookie.

**The lead's reading for B28 / the design (not his decision):** most of the X accounts showing these clips earn from the
tools (affiliate links, partner deals) or from libraries and courses, not from brands. A brand can rent the same engines
for $59 a month; what it cannot rent is the work around them — the script and hook, the many variants, the eye that
throws away the weak ones, running the ad and reading what sold. That is the agency seat (B28); MakeUGC's own top tier
is a managed service for the same reason.

## Real users, not promoters (Opus · medium researcher, 2026-12-03 23:50; the lead checked the sources' shape, not every quote)
**Verdict:** independent users do not describe client-quality ads from one prompt; billing complaints dominate.
- Trustpilot, 196 reviews, 54 % 1-star and 42 % 5-star. Several search sources quote the page as saying the rating is
  "unavailable due to a breach of our guidelines" and that Trustpilot "removed a number of fake reviews". The lead's own
  fetch of the page did not reach that line, so it is UNVERIFIED by the lead.
- Quoted 1-star reviews:
  - "They only do a mouth replacement that matches your script on an actor that they have filmed… The videos are very
    bad and not believable" (15 Dec 2025);
  - "The 'hold the product' feature is broken—it duplicates the product… the voice never syncs" (24 Jun 2025);
  - "video generation failed — even though 1 credit was deducted" (5 Jan 2026);
  - "I HAVE PROOF of cancelling my $150 plan… still subscribed" (9 Oct 2026).
- Strongest praise: "All my winning ads is because I used this platform. Very realistic material." (27 Oct 2026, no
  figures).
- Reddit:
  - r/SaaS: "$1… I only got 1 credit"; "I cancelled twice and they kept charging me";
  - r/FacebookAds: "makeugc and arcads outputs are kinda meh. they might pass if you're targeting an older audience";
  - r/AI_UGC_Marketing: "$112 every third video clip", later moved to calling the model through the Kie API.
- Nobody independent measured generations per usable ad; no brand published ROAS, CPA or spend made with it. Product
  Hunt's only review is the founder's.
- Promoters, not counted above:
  - X accounts posting word-for-word copy with "comment GENZO/UGC" funnels (FynCas, georgesttock, spwfeijen,
    Alexneyef, YourAlphaMom);
  - YouTube "experiments" with discount links;
  - comparison blogs that sell rival tools.
- Ad Remake: no independent step-by-step account. The vendor and promoters describe three inputs (a reference ad, a
  product photo, a prompt), and MakeUGC "rebuilds the same hook, pacing and style".
- Raw notes: `/tmp/claude-1000/s/939596822377/scratchpad/mugc/me/` (scratch, may be cleared).

## The prompt-consistency test (his word, 2026-12-04 00:05–00:12, session dd62f4dc)
What is measured is not picture quality but whether MakeUGC's published prompts are real: the prompt says "she takes the
glass, speaks, drinks" — does the video do exactly that. Two steps, without using MakeUGC and without paying:
1. Their published prompt against their own video, beat by beat (who does what, order, seconds, spoken lines) — the
   product hand of session dd62f4dc collects the community prompts into its scratch `re/b/community.jsonl`.
2. One or two of those prompts, unchanged, on our own machine on the systems installed 2026-12-03 — Singularity v2 (the
   Q4 GGUF low-memory road first) and The AI Brief's H3 board (after the ComfyUI update its board needs). If our clip
   plays the same beats, the prompt is real. If it does not, that alone does not prove them wrong (a weaker engine);
   the report says so. Runs only when RAM + free swap ≥ 30 GB (measured 00:08: 12 + 3 = 15 GB); no process is stopped.

## The product taken apart (Opus · medium hand, 2026-12-04 00:15; the lead re-checked the decisive points at the source)
- **The Community is behind the login** (`app.makeugc.ai/community` → 307 to `/auth/login`, checked by the lead). The
  nearest public equivalent: 74 X posts that publish a prompt beside a clip "made on @makeugc", each verbatim with its
  video link, in `x-prompts-made-on-makeugc.jsonl` (this folder). Median prompt ≈ 5,200 characters, longest ≈ 15,000;
  the common order is CAMERA → LOOK → STYLE → Character → Setting → timed storyboard → audio and continuity.
- **Content Library / Templates** (their API docs, `makeugc.ai/docs/api/v2/features/templates`): you give a product
  image, a name and a script; the prompt stays on their server; six hook types (`question`, `pattern_interrupt`,
  `social_proof`, `pov_grab`, `whisper_secret`, `bold_claim_first`) and hidden `variation_picks` chosen by a seed.
- **Ad Remake** (API docs): `analyze` a public reference video → `suggest` an editable prompt of at most 1,800
  characters → `generate` on `seedance-2.0-fast | seedance-2.5 | kling-video-o3-pro | veo-3.1`. An AI that writes a
  prompt from a winning ad.
- **Motion Control** is rented engines (WAN Animate, Kling Motion Control, MiniMax Recast). **Product in hand** is
  audio-driven animation of one still (Nova V2 up to 90 s, Omi-Human up to 30 s, or Veo). **Talking actors** take an
  actor id, a script and ElevenLabs-style voice settings — no prompt, no camera.
- **Prompt vs video — his question.** In the four clips checked against their own prompts (whisper transcripts, ffmpeg
  cuts, frame sheets) the dialogue matches word for word and the shot order is followed: the prompts are real. But the
  finished ads are not one generation: ZentrixHQ, verbatim at the source (2112572634781130816): "Seedance 2.5 rendered
  it in three parts. CapCut stitched them, added subtitles and covered the cuts with transitions."; YourAlphaMom
  (2113390051358888287): "Three video generations. Two worked, one didn't… I combined the best moments… in CapCut".
- **The home-page showcase is finished ads**: six files of 23–61 s (longer than one 30 s generation), cut, captioned,
  with end cards (N26-style, WellyBox, a supplement brand), one ending on an agency's card "PLUS+ULTRA
  plusplusultra.com" (lead's frame sheet). Not single runs from one prompt.

## For Saturday's design — the lead's reading, not his decision (2026-12-04 00:25)
His question at 00:20: what does taking this site apart give us, and did we not already build a library of what works?
We did: `.planning/research/hook-library/` (his order and build, 2026-11-25) — 1,536 openings that won with proof
(TEST 527 · MONEY 608 · TENFOLD 401; sources by URL: TikTok 316, YouTube 148, Meta ad library 109+21), 627 with their
film on this machine. MakeUGC's "Start from what already works" is the same idea without proof shown ("hundreds of
real, high-performing UGC ads"). What the teardown adds to our line: Ad Remake's three steps (analyze a reference →
an LLM writes the prompt → generate) are the bridge from our proven library to production — a proven film from the
hook library → its beats read → the prompt written in the sectioned form the 74 public prompts share → our engine →
the eye picks among takes → the edit finishes. The design decides it.

## Under the hood (Opus · high hand, 2026-12-04 00:30, public material only; the lead re-checked the marked points)
- **A layer, not a model.** The app is Next.js on Vercel (`app.makeugc.ai`), backend services on AWS, Stripe + Churnkey
  for billing, Tolt for affiliates, Intercom, Sentry, Remotion for the in-browser editor, ElevenLabs voices, Topaz
  upscaling. Seedance goes to ByteDance's BytePlus (the bundle maps `dreamina-seedance-2-5-260628`; lead found it in
  chunk `7805-…js`); Kling, Veo 3.1, Grok Imagine, Gemini Omni, MiniMax, WAN 2.6, FLUX, GPT Image go through fal.ai
  (their request fields are fal's own). Their own: the talking-actor pipeline (MakeUGC 1.0, Nova V2, Omi-Human), Ad
  Remake, server-side prompt and scene planners, a video agent, templates, Shopify, the credit system. No prompt
  template ships to the browser.
- **Price = provider's cost × 1.5**, printed in their own docs: "Credits = ceil to 0.1(provider USD × 1.5 / 2.50)"
  (lead read it). 1 API unit = 100 displayed credits; Seedance 2.5 costs 0.16 units per output second at 720p,
  0.38 at 1080p (`makeugc.ai/docs/api/v2/limits`, lead read it).
- **MCP**: `https://mcp.makeugc.ai`, needs a key (lead: 401 "Missing API key"); REST at `app.makeugc.ai/api/platform`.

## The company and its money (Opus · medium hand, 2026-12-04 00:30; lead re-checked the marked points)
- Cinnamon Technology Limited (15351712), incorporated 2023-12-14, two founders. Companies House today: **"Active
  proposal to strike off"** and **"Accounts overdue"** (2025 accounts were due 2026-09-30) — lead read the register.
  Accounts for 2024 filed as dormant. No funding found by the hand; ChatGPT reports a creator (Jordan Welch) took an
  equity stake announced 2026-11-13 — not checked.
- Traffic about 154 k visits in Oct 2026 (Similarweb estimate). No founder-posted revenue; third-party estimates range
  from $7 k to $583 k a month (ChatGPT's list) — none reliable.
- Growth: X promoter accounts — an agency's own case study says it ran 11 accounts for them ("4 cartoon accounts and 7
  made up guys", not checked by the lead) — and the 30 % affiliate program. Meta Ad Library: no active ads; 18 of the
  23 old ads loaded say they ran from an account Meta later disabled for its Advertising Standards (hand's reading).
- **Per 15 s Seedance 2.5 clip at 720p**: the customer pays $28.32 on Starter, $17.88 on Pro (240 displayed credits);
  the same clip at the source is about $4.7 (Kie.ai), $4.5–7.1 (fal.ai), ≈ $2.3–3.5 (BytePlus, resellers' figures).
  Failed takes are on MakeUGC's side and are not in this arithmetic.
- **Who sells finished work**: agencies selling AI ads to brands publish $27–1,200 per ad (EditClub from $1,600/month,
  EzUGC $4,000/month for 50 videos, Admiral Media €6–16 k/month), against $2–7 of engine cost per clip.
