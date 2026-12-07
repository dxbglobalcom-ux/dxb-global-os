# Watch-links 2026-12-07 — the lead's judgement, the architectures, and where each goes

His WhatsApp group "Claude Code", from the Charles J Dove reel of Saturday 2026-12-05 23:29 to the last
link of 2026-12-07 08:52: 28 items, every link opened. Readers: three Opus 5.5 · medium and three Sonnet 5.5 ·
high, plus one Opus 5.5 · medium for the YouTube videos; the judgement is the lead's (Fable 5.2, high).
Rows: `rows/*.jsonl` · the lead's verdict per item: `plan.jsonl` · what a builder needs per item:
`notes/A??.md` · his words per item: `items.tsv`. His workbook tab: "Aralık 5-7 linkleri".

Nothing here is accepted by him (LAW B). Nothing is bought, no account is opened, nothing is run. Two things
were put on the shelf as reading copies (§8). Every figure a creator states is his own claim unless the row
says what outside source was checked.

His order for this job (2026-12-07): *"Bizim tahtayla da karşılaştır… Ya tamamlayıcı tarafı ya da eksik kalan
tarafı, yoksa tahtada şey açılsın. Bununla ilgili satır açılsın ve ne yapılması gerektiği senin tarafından
yazılsın."* — ledger entry `watch-links-1207-compared-with-the-board-rows-opened-where-missing-2026-12-07`.

## 0. The verdict in one table

| Order | Item | What it is | Verdict | Where |
|---|---|---|---|---|
| 1 | A22 | Solvias — AI support desk that learns from edits | Build (our own) | B83 H7 leg (§1) |
| 2 | A06 | AI phone farm (Jermaine Francois, 3 reels) | Build, pilot first | **new row B89** (§2) |
| 3 | A23, A20 | Arthur & Bryan — Google Shopping dropshipping | Try | B88 leg (§3) |
| 4 | A10, A03 | Sellbird — open-source client-finding agent | Try | B84 leg (§4) |
| 5 | A05 | PYNK Claude Creative Skill Library | Take in, rewrite as ours | B43 leg (§5) |
| 6 | A11 | Ikai — one-command UGC system | Build (our own skill) | B43 leg (§5) |
| 7 | A04 | Film-frame style template ("Film Kilidi") | Build (a recipe) | B43 leg (§5) |
| 8 | A07 | Isaiah Ross — the realistic-video method; Higgsfield/TopView MCP | Try; the paid arm waits on him | B43 leg (§5) |
| 9 | A26, A15 | Outlier-idea hunt and the long documentary | Try | B83 H4 leg (§6) |
| 10 | A12 | Jamie Nyland — the Shorts formula | Try | B83 H4 leg (§6) |
| 11 | A17 | Digital products on KDP / Gumroad / own store | Try | B83 H3 leg (§7) |
| 12 | A18 | wondelai/skills — business-book frameworks as skills | On the shelf | B41 (§8) |
| 13 | A24, A25, A27 | Channel setup list, outside YouTube data, packaging questions | Into H4's brief | B83 H4 leg (§6) |
| 14 | A21 | Open-source revenue models (Mert Durmazer) | Candidate | B83, revenue list (§7) |
| 15 | A14 | TAAFT free video generator | Try, low | B43 leg (§5) |
| — | A09, A28 | ICM; "build skills, not agents" | Watch; one measurement | B41 leg (§8) |
| — | A08 | instagram-agent-skill | Already in B28 | — |
| — | A13 | Fake-reviewer affiliate video | Refused (deception) | programme table to H4 (§6) |
| — | A16 | Clipping streamers' videos | Refused (others' work, YPP) | — |
| — | A01, A02, A19 | rust-anything; three UI sites; a Figma org map | Not needed | — |
| his idea | — | "Good Friday", a weekly campaign on everything we sell | Build | B83 leg (§7) |

---

## 1. LEG FOR B83 (H7, the customer desk) — the learning layer

**From A22** (Arthur & Bryan reel Dgm8agpI3Ej, 1:04, read whole; the product is Solvias, solvias.io) **and his
note:** a system that gathers every customer's complaints, requests and questions and learns from them — per
office or one pool — and that could itself be sold.

**What the reel really shows:** per Shopify shop — each question type (where is my parcel, return, refund) gets
one path defined once; the AI drafts, the team approves or edits, later the first answer goes out by itself.
"It learns from the edits" is in the speech and a drawing only; the reader did not find it documented on the
site. Nothing is pooled across shops there. So the pooling question is our design.

**Architecture (ours):**
1. **Intake** — one inbox per client (mail, the site's form, WhatsApp through H7's door); every message
   becomes a ticket with client, channel, order or job reference.
2. **Paths** — per client, one path per question type: what to look up, what may be promised, what must stop
   at a person. The policy writer the wishes file names keeps them.
3. **Draft → edit → send** — the agent drafts from the path and the client's own facts; a person (the client's,
   or our seat) edits; nothing outward leaves without the path allowing it.
4. **The edit ledger** — every correction is a row: ticket type, the draft, the sent text, the reason. The next
   draft of that type reads the last corrections as rules. A path that passed N tickets without an edit may be
   switched to send by itself — per client, by the client's own word.
5. **The weekly reading** — complaints and requests grouped into themes (obsei-style pipeline: sources →
   personal data removed → themes), turned into: fix this product or page, add this answer, train this point.
6. **Three layers, never one pool** — (a) the client's own box, isolated (row-level, per tenant); (b) the
   sector layer: lessons with every identity removed, per category (web client, shop, restaurant…), fed only
   where the client's contract allows it; (c) the holding layer: method lessons only. His question —
   per office or all together — is answered: isolated data, shared lessons.
7. **First user: the holding itself** (its own sales and support line, the Web Studio's, the Media Studio's and
   the Trade Office's customers); sold as H7's product after it has run there a month.

**Open-source parts read (stars and licences in `notes/A22.md`):** Chatwoot (inbox), obsei (voice-of-customer
pipeline), Formbricks/Fider (feedback), hay-core (closest Solvias-like agent). The drafting and the edit
ledger are ours, on Postgres and the house bus.
**Stops at him:** the contract clause that allows sector lessons; nothing else.

---

## 2. NEW BOARD ROW — B89 · THE DEVICE FARM

**Board line:** `| B89 | **THE DEVICE FARM — real phones, driven by the holding's agents, that carry the holding's and its clients' own content out to the world.** Opened on his word (2026-12-05: *"bu ai phone farmi da kurmamiz gerekecek"*; 2026-12-07: *"Bizim AI farm oluşturmamız çok önemli. iPhone farm oluşturabilmemiz."*). No ready free whole exists; its parts do. Pilot first: one Android and one iPhone, never his own phone. Nothing is bought or built. Full record: .planning/board-rows/B89.md |`

**Row file `B89.md`:**

- **What was watched:** Jermaine Francois, three reels (A06). Real iPhones, real SIM data and Apple IDs, five
  Instagram accounts a phone, three posts an account a day, a web panel ("Refresh all phones", "Post a reel",
  "15352 of 19695 slots used"); he says 12,000 reels a day for clients. The software's name is never shown —
  kept behind a DM. No outside source confirms the scale.
- **His question — is there a ready free system, as a repository?** Not as one whole. The mature free parts
  (read 2026-12-07, `notes/A06.md`): Android — ADB + scrcpy (already on this machine: the `telefon` command
  drives one Android over Tailscale), uiautomator2, DeviceFarmer/STF or GADS for a fleet, and an agent on top:
  mobile-mcp (Apache-2.0) or droidrun (MIT). iPhone — esp32-iphone-agent (MIT): a ~7 $ ESP32-S3 board acts as
  the phone's mouse and keyboard and sees the screen over AirPlay; no Mac, no jailbreak. The WebDriverAgent
  road needs a Mac and an Apple developer account. Paid twins: cloud phones (GeeLark, Android), hosted real
  iPhones (iRemotech).
- **Architecture:**
  1. *Device layer* — each phone its own line and its own account set; a powered hub; Android over ADB,
     iPhone over the ESP32 board.
  2. *Driver layer* — one "do this on that phone" interface over both (tap, type, read the screen), with a
     vision model deciding the step; human pacing, no fixed scripts.
  3. *The queue and the panel* — a device grid (who is alive, which account, last action) and a queue of jobs
     ("post this reel to this account at this hour"); the jobs come from Hamza and the offices; it is a living
     surface under RULE of the dashboard (motion is state), not a separate product.
  4. *The health ledger* — per account and device: actions a day, warnings, logins asked, bans. A device that
     gets a warning stops by itself.
  5. *The boundary, written into the driver* — only accounts that carry the holding's or the client's own
     name; no fake likes, follows, comments or views; no network of pages that pretend to be independent
     fans; AI content labelled where the platform asks.
- **Three steps:** (1) pilot — one spare Android and one iPhone: one post end to end by the agent, the time
  it takes, the account still healthy after two weeks; (2) ten devices and the panel; (3) scale only after a
  clean month of (2).
- **Who uses it:** the Trade Office (B88 — Outlet Euro "sold on social media… in every rich and developing
  country at the same time"), the holding's channels (B83 H4), the agency's clients (B28). B35's phone arm is
  the sessions' own hand and stays apart.
- **Stops at him:** buying devices, lines and boards (reader's estimate, not measured: pilot ~250–400 $, ten
  devices ~1,000–2,500 $); every account opened (identity).
- **Risk, said once:** TikTok's terms forbid automated interaction outright; Instagram/Meta remove
  "inauthentic behaviour" networks. Account and device bans are the real cost. The design above keeps the use
  honest; it does not make automation permitted by the platforms.

---

## 3. LEG FOR B88 (the Trade Office) — the Google Shopping road

**From A23 and A20** (Arthur & Bryan: the reel, the 65-minute plan IuRanp6_MLM and the 13-minute P&L
Bpuoab3AD0g read whole, the one-store case VWYjPAylg-E read whole) **and his note:** *"tam olarak ne
yaptıklarını çok mükemmel bir şekilde anlamanızı istiyorum… Bunu nasıl biz de gerçekleştirebiliriz? Belki
başka bir ürünle, başka bir şekilde. Hani sürekli satış gelir."*

**What they do:** shops that appear when someone searches a product on Google — Shopify + Google Merchant
Center + Performance Max with shopping listings only; fashion; the goods go from one private agent in China
straight to the buyer; 20-odd shops for spread of risk; ~25 staff. Their own P&L of a 2 M$ month: ads ~40 %
(ROAS 2.5), goods ~30 %, returns ~5 %, chargebacks 1–2 %, payment fees ~4 %, subscriptions ~1 %, team 1–2 %,
net ~18 % ("some months 10–15 %"). Every figure is their own screen. They sell a 249 $/month community.

**How we would do it — our edge is that their 25 people are our AI seats:**
- *Product desk* — sub-categories by demand and season (search trends), entered before the peak.
- *Listing desk* — title, description, image and short video from the Media Studio; our own, never another
  shop's listing imported with one click.
- *Feed loop* — per product, 7/14/30-day return on ad spend: what spends and does not sell leaves, what sells
  is multiplied (their "500 hand-picked beats 1,500 random").
- *E-mail office* — flows and campaigns (they say 20 % of revenue comes from it).
- *Customer desk* — §1's learning layer; first answer within minutes.
- *P&L ledger* — realised net per shop through the revenue engine (G5); returns and chargebacks booked late,
  as they arrive.
- *First trial:* one country, one narrow category, 300–500 hand-picked products, 50 $ a day for 30 days;
  grow or stop on realised net profit.

**Honesty, built in:** real delivery time and origin on the page, no fake urgency, no fake reviews, a real
company and address (Google's own rules ask the same). **Stops at him:** the company and payment account,
Shopify and Merchant Center identity steps, the ad money (~1,500 $ for the trial month, plus the shop), the
supplier agreement. **Risks they themselves lived:** Merchant Center suspension, the payment provider closing
the account, chargebacks arriving one to two months late. The legal study he named for the Trade Office comes
first if he wishes.

---

## 4. LEG FOR B84 (client finding) — Sellbird on the side bench

**From A10 and A03** (two creators, one tool): ethanplusai/sellbird (formerly Harvey), AGPL-3.0, runs on the
Claude subscription; finds businesses, reads their sites, finds and verifies the decision-maker's address,
writes a personal first e-mail, sorts replies; by default no e-mail leaves unapproved. We do not have it; the
work's place is B84's "client finding". **Trial:** one sector × one city, 50 businesses; measured: real
replies and meetings. If it earns, the same six steps are written into our own line (Scrapling, the house
bus, the approval gate). **Stops at him:** a separate sending domain and mailbox (~7 $ a month), each campaign
(B84's rule). **Notes:** AGPL — fine inside, source must be opened if a changed copy is offered as a service;
cold e-mail law differs by country; never from the main domain.

---

## 5. LEG FOR B43 (the Media Studio) — five inputs for the studio design (000h)

- **A05 — PYNK Claude Creative Skill Library.** Found: Vol 3 (5 skills: motion design in code, animated short
  films, fashion campaign director, commercial pipeline, 3D animation) and Vol 2 (cartoon episodes,
  documentary, paper-cut among its 6); eight packs are on the shelf as reading copies
  (`~/.local/share/dxb/skills/pynk-creative/`, never run). Vol 1's nine (an AI UGC studio among them) are
  Notion attachments — one download in his Chrome. No licence file in any pack: used inside and rewritten in
  our own words, never sold as it is; scripts are read before anything runs. The studio's designer reads each
  and writes what holds into our own job-kind skills.
- **A11 — the one-command UGC skill (ours).** Avatar sheet from one photo → the script cut into 8–10 s clips
  with a prompt each → a personality file (energy, humour, pace) for consistency → clips generated → joined,
  subtitled. Into R25. Rule: an artificial person is never presented as a real customer's review.
- **A04 — "Film Kilidi", a small named style.** A film's frame grid → "write a general image-prompt template
  from these frames" (cinematography, light, palette, contrast, lens, framing, grain) → the scene written in
  front. One recipe in the kısayol cupboard, one template file per film, three sample ad frames side by side.
  Film frames are analysis input only.
- **A07 — the realistic-video method (Isaiah Ross, the whole post with its five prompts in `notes/A07.md`).**
  Identity sheet, outfit sheets, empty location plates and props approved and locked one by one; then each
  shot gets only the references it needs, each labelled with its role; 5-second timed action + camera + sound
  + a forbidden list; the next shot starts from an approved frame. The method is written into the studio's
  recipe whatever the model. **The paid arm:** Higgsfield has an official MCP (mcp.higgsfield.ai) and skills;
  TopView has an MCP and an API; both need a paid plan and his sign-in. **Conflict named:** his order of
  2026-11-18 on this row — Higgsfield not used, its system built in the studio — and his note of 2026-12-05 —
  *"mcp ile higgsfield e baglan ayrıca topview e de baglan. elinde olsun."* The newer word stands (authority
  order); the older record is corrected when he confirms the purchase. The lead's recommendation: one
  subscription first (Higgsfield), as the paid twin for the jobs the local line cannot carry.
- **A14 — TAAFT's free video generator** (100 clips a day, 8 s with sound): a free outside fallback, tried
  beside the local line with three prompts; no client work on it until the commercial-use right is read in
  its terms. Needs a sign-in (his click).

---

## 6. LEG FOR B83 (H4, the holding's channels) — what the YouTube links add

His caution governs this leg: *"bunlarınki yüzde elli, yüzde elli… sen onların yerinde olabilirsin."*

- **The one proven case (A26, adavia):** a newspaper checked the payout records — five faceless channels,
  40–60 k$ a month, ~6.5 k$ monthly cost. Two parts for the channel factory: **the outlier hunt** (a script of
  our own: a small channel's video that drew ten times its median) and **the long documentary template** (30+
  minutes; long video earns from ads, Shorts barely). The topic is taken; script, pictures and thumbnail are ours.
- **The Shorts formula (A12, Jamie Nyland — six top Shorts taken apart frame by frame, recipe in
  `notes/A12.md`):** a question or tension in the first second, one small story, a reason to come back, as a
  running series repeated hundreds of times. Tried on one channel. His success rests on a real family; whether
  an artificial cast carries it is not measured. Children as content and alcohol pranks are not taken.
- **The setup list (A24):** eight points, corrected against YouTube's own rules ("a separate account keeps the
  others safe" is wrong: a terminated owner may not run other channels).
- **Outside data for the strategy (A25, `notes/A25.md`):** the Partner Program thresholds, revenue per 1,000
  views by niche, the 2025 rule against mass-produced, templated AI content, the disclosure rule. His question
  — the highest-earning channel kinds and niches — is answered from this data when H4's strategy is written.
- **Packaging questions (A27):** would the viewer want this result this morning; does the thumbnail carry a
  feeling and one thing the viewer recognises.
- **Affiliate programmes (A13):** the table of real programmes (HeyGen, ElevenLabs, Higgsfield, Synthesia,
  CapCut, Amazon — rate, length, terms, each from its own page) joins H4's affiliate leg of 2026-11-18. The
  reel's own method — an artificial "user" praising a product it never used — is deception and is not built.
- **Not proven, not taken (A15, A16):** a "title formula" whose titles drew 522 to 3.7 M views on other
  channels; clipping streamers' videos (others' work, no monetisation under YouTube's reused-content rule).

---

## 7. LEG FOR B83 — H3, the revenue list, and his "Good Friday"

- **H3, digital products (A17, his question: could we make everything in our studios and sell on Amazon and
  the like):** yes, in this order — (1) what we are strongest at: site and shop themes, templates,
  motion-graphics packs, in our own store and on Gumroad; (2) on Amazon KDP not one book but a series made in
  code (puzzles, activity and learning books); (3) print-on-demand. No stock, no shipping. Before the strategy
  is written the official pages the reader could not open are read at the source (Amazon Merch, Etsy fees,
  Adobe Stock's AI rule). KDP requires AI content to be declared. Seller accounts and tax forms are his
  identity step. The reel itself is an advertisement for a tool and misreads its own number (12,600 reviews
  shown as sales).
- **A candidate for REVENUE-OPPORTUNITIES §D (A21, Mert Durmazer — open source as a business):** the code is
  free; the money comes from the hosted version and from enterprise installs and support; AGPL protects against
  copy-and-host. Opened when the market is wide, crowded and expensively closed; not for the vertical work we
  deliver to clients. The two natural candidates of our own: the customer desk's learning layer (§1) and the
  device farm's panel (§2) — each only after a month of running inside the holding. What is opened is his
  decision; the licence goes to a lawyer.
- **"Good Friday" — his own idea (2026-12-06 and 2026-12-07):** *"Herkes kampanya yapıyor Black Friday diye.
  Ben Good Friday diye kampanya yapıyorum. Ürünlerimiz için, satacağımız her şey için… Her hafta."*
  A weekly campaign day across every line that can carry one. **Mechanism:** one campaign calendar in the
  revenue engine; each week each line names one real offer (a product, a package, a bonus — rotated, so a
  buyer does not learn to wait for a standing discount); the offer's page, e-mail and posts are made by the
  studio the same day each week; the result is booked per line (realised net, G5). Real prices and real
  limits only — no invented "was" price, no false scarcity. **Said once, as his engineer:** in English-speaking
  Christian markets "Good Friday" is the name of the holy day before Easter; there the name can be misread.
  The name is tested per market before it is printed — where it misreads, the same weekly day runs under
  another name.

---

## 8. LEG FOR B41 (the supply chain and the shelf) — what the sessions gain

- **On the shelf, 2026-12-07, never loaded at opening:** `wondelai-skills` (wondelai/skills, MIT — 66
  business-framework skills: pricing, negotiation, conversion, the one-page marketing plan; four are tried on
  the Web Studio's and the agency's first real jobs) and `pynk-creative` (§5, reading copies, no licence).
- **A28 and A09 confirm the direction, they do not change it:** Anthropic's talk (read whole) says one general
  agent with skill folders instead of an agent per job — skills opened step by step, the short description
  first. Input for this row's design: AI employees' seats get their skills the same way. ICM (A09) is our own
  law file + doors + state file under another name; the one thing taken is its ruler — measure how many lines
  each door and the always-on layer cost, and shorten what has grown.
- **Machine fact fixed the same day:** YouTube's "confirm you're not a bot" wall was this machine's IPv6
  address; `--force-ipv4` stands in the downloader's config, and the watch-links door says so.
- **Not needed:** rust-anything (A01; its record-and-replay gate is an idea for B86 when the holding writes
  its own code), three UI sites (A02), a 100 $ Figma organisation map (A19).

---

## 9. What waits on him — one list

1. Higgsfield (and TopView) subscription and sign-in — his note of 2026-12-05 against his order of 2026-11-18.
2. The device farm's pilot purchase (one Android, one iPhone, one board, two lines).
3. The Google Shopping trial's money and identity steps (company, payment account, Shopify, Merchant Center).
4. Sellbird's sending domain and mailbox, then each campaign.
5. Vol 1 of the PYNK library — one download from Notion in his Chrome.
6. The name "Good Friday" per market.
7. Not heard: his 13-second voice note of 2026-12-06 17:48.
