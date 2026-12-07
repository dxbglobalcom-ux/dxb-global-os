# AMAZON TOP SELLERS — who wins the small-publisher book shelves, and exactly how

Research for the lead of the watch-links job (CEO's book order of 2026-12-07). Builds on `PRODUCTS.md` (KDP money,
specs, rules, AI declaration, weekly limit — not repeated here). Nothing here is accepted by the CEO (LAW B); nothing
was bought, signed into or published.

**How it was measured.** Every Amazon figure was read on **2026-12-07** from Amazon's own pages through the research
door (curl_cffi impersonation, the reading chain as fallback), parsed by scripts kept beside the data. "Ratings" is
Amazon's global rating count (it is shared across all editions of one work). "BSR" is the overall Books rank on
amazon.com. "≈ copies/day" is **a model, not a measurement**: Matt Giaro's public print curve (`research-products/h1-kdp.md`
§5), log-interpolated — order of magnitude only. Prices are the selling price Amazon showed that minute (Amazon
discounts; KDP royalty is computed on the publisher's list price). The machine's delivery address read as Germany,
so some product pages show "used from" prices; list prices were taken from the bestseller and search pages.

**Working folder** `A = /tmp/claude-1000/s/853872002895/scratchpad/wl1207/amazon/`:
`data/us-*.json` (29 US bestseller lists, top 60 parsed of each 100) · `data/<cc>-*.json` (non-US lists) ·
`data/s-*.json` (author and keyword searches) · `data/pdp-com-*.json` (product-page teardowns: publisher, pages,
trim, BSR, series, A+ images, Amazon's "Customers say" summary and aspect counts) · `data/titles.tsv`, `data/wide.tsv` ·
`caps/` (captures, all looked at) · `social/SOCIAL.md` (outside-Amazon footprint, 27 brands) · `outside/OUTSIDE.md`
(press, trademarks, practitioner numbers, Associates rates) · `intl/INTL.md` (17 marketplaces) · `scripts/`.

---

# PART 1 — BRIEF FOR THE LEAD

## Who wins

**On amazon.com the small-publisher shelves are won by about a dozen brands that behave like media companies, not
by single books.** In adult colouring one brand towers over everything: **Coco Wyo** (a Vietnamese collective,
trademark owner Coco Wyo LLC of Regina, Canada) has 27 titles on the 29 US lists I read today, its "Cozy Friends" sits
at #196 of all books with 12,813 ratings, and Publishers Weekly (2026-08-14, Circana BookScan) says **a quarter of all
colouring books sold in the US in 2026 are Coco Wyo titles**. Behind it come **Jade Summer** (Fritzen Publishing LLC,
Florida; 25 titles on the lists; "100 Amazing Patterns" 18,536 ratings, BSR #558), **Jeanett Veronica** (Denmark, the
"Cozy Girl" series, 9 titles on the lists), **Vivi Tinta** ("Fuzzy Hygge", 7,904 ratings since February 2026),
**Hikaru Kotz**, **Pixelcolorist** (only 11 listings, yet #426 and #440 with colour-by-number "Mysteries") and
**Amelia Green**. In children's activity books the winners are **TG Edition** (publishing as the pen name "Marlies
Larch": 18 I-Spy titles on the lists, #1 in Hidden Picture, BSR #430), **FairyWren** (BSR #115), **Splendid Youth**,
**Zoey Bird**, **Modern Kid Press** (17,714 ratings), **Humble Math** (12,338), **Lucas & Friends** (an app studio
whose kids' YouTube channel has 3.18M subscribers). In puzzles the field is being remade right now by a **murder-mystery
mechanic**: "Murdoku" (self-published start, now Sterling's Puzzlewright, **#3 of all books** today), "Murdle" (#155),
and the indie **"Kill Grid" (Hazel Woods) at #162 five months after release**. In guided journals: **Hear Your Story**
(Jeffrey Mason, >2 million copies, now a Sourcebooks joint imprint) and **Questions About Me** (7,514 ratings).

**The decisive finding:** the biggest indie winners have all **graduated to the Big Five while keeping their KDP
catalogue live** — Coco Wyo's new titles are published by Random House (9-book deal, Bookseller 2025-10-07), Jade
Summer's "Comfy Series" by Tarcher/Penguin (and Orion UK, Murdoch AU), Hikaru Kotz's by HarperPop, Vivi Tinta's
"Fuzzy Hygge" by Clarkson Potter, Murdoku by Sterling; the French house Dessain et Tolra has licensed Coco Wyo,
Jade Summer and Vivi Tinta; Spanish editions come from Bruguera and Plaza & Janés. The KDP shelf is the **audition**
and the **cash engine**; the brand and the audience are what get bought.

## How they win — the shared rules (each measured in Part 2)

1. **A brand, a house style and a named series, not a book.** Coco Wyo's "Cozy Spaces Coloring (21 books)", Jeanett's
   "Cozy Girl Series", Pixelcolorist's "Quest", Humble Math's "100 Days of …", Hear Your Story's "Mom/Dad/Grandma, I
   Want to Hear Your Story". On the Cozy Friends page, **all 7 "Customers who viewed this also viewed" slots were
   Coco Wyo's own books** (capture `caps/listing-cozyfriends-top.png`) — the series keeps the buyer inside the brand.
2. **One proven idea multiplied by theme, season, audience and language.** Cozy → Christmas, Spooky, Autumn, Winter,
   Japan, Café, Capybara, Planner, Stickers; "Mom" → Dad, Grandma, Grandpa, Sister, Couple, Recipes (in Spanish);
   I-Spy → Monster Trucks, Dinosaurs, Construction, Trains, Emotions. Seasonal titles are **released 2–4 months
   early** (Jeanett's Christmas books came out in September–October; Coco Wyo's Cozy Christmas Dec 2024 still ranks).
3. **A cadence of about one new title every 2–6 weeks per brand, every week for the big houses.** Coco Wyo's 10
   newest dated listings under its name span 43 days (some may be look-alikes, B1); Jeanett Veronica's 16 newest span 221 days (one every ~2 weeks); TG Edition's
   16 newest span 105 days. (Since 2026-09-21 KDP allows two new titles per format per week per account, so the
   cadence of the leaders is still inside the limit.)
4. **The product is a narrow, recognisable format, done consistently.** Colouring: 8.5×8.5 in, 88–106 pages,
   40–50 single-sided designs, thick "bold and easy" lines, a colour-test page, a fully coloured square cover with a
   chunky rounded title and the brand name on top (sheet `caps/sheet-covers-colouring.jpg`). Puzzles: a big number
   promise on the cover ("1000+", "4000", "2000 words", "120 cases"), large print, nostalgia (50s–90s). Kids: age band
   in the title and on the cover ("Ages 4-8"), a single bright hero image.
5. **Titles are written for search, then shortened once the brand is known.** Early Coco Wyo: "Stress Relief: Coloring
   Book for Adults and Kids, Bold and Easy, Simple and Big Designs for Relaxation Featuring Animals, Landscape, Flowers,
   Patterns, Cute Things And Many More" (9,071 ratings); later: "Cozy Season: Coloring Book for Adults and Kids (Cozy
   Spaces Coloring)". Coco Wyo then **trademarked "BOLD-EASY COLORING BOOK", "SIMPLE ART", "COMFY PATTERNS" and "COZY
   SPACES"** (USPTO filings Nov 2024; `outside/OUTSIDE.md` §1).
6. **Every winning page carries A+ content** (49 of the 58 rated product pages I parsed have it): a hero banner with a
   book mock-up, a spec panel ("8.5 inch, single-sided pages"), icons, interior samples, lifestyle photos, and for a new
   mechanic a "how it works" panel (Kill Grid, Pixelcolorist's before/after). Sheets `caps/sheet-aplus-1.jpg`, `-2.jpg`.
7. **They advertise on their own core keywords even when they rank first organically.** In the search "bold and easy
   coloring book", Coco Wyo's "Ocean Scene" and "Simple Art" appear both organically and as Sponsored ads, and Jade
   Summer's "100 Bold Coloring Book" and "Christmas: Bold and Easy" are sponsored; in "coloring book for adults" Jade
   Summer's "Cozy Eras" is sponsored (sponsored cards carry no author line — matched by exact title and rating count;
   `data/s-kw-*.json`, HTML in `html/s-kw-*-p1.html`). Practitioners report ACOS around 25% on activity books
   (`outside/OUTSIDE.md` §2–3).
8. **Short vertical video is the engine outside Amazon, posted daily.** Coco Wyo: 948 YouTube Shorts = 333.8M views
   (24 long videos = 0.24M); 854K Instagram, 599K TikTok, a 206,678-member Facebook group. Jade Summer: 753 Shorts =
   63.1M views. Jade Summer, Hikaru Kotz and Vivi Tinta post every day (`social/SOCIAL.md`). Content is the book itself
   being coloured: close-ups, flip-throughs, "colour with me" ASMR, marker tests.
9. **Free pages for an e-mail address; Amazon links everywhere; sometimes a direct shop and TikTok Shop.** 7 of 15
   leaders run a free-pages e-mail capture; 4 sell direct; Coco Wyo and Hikaru Kotz sell spiral and mini editions only
   on TikTok Shop US; Jade Summer, Pixelcolorist, Amelia Green and Humble Math use Amazon Associates links on their own
   books; colouring creators with 10K–110K subscribers feature these books with amzn.to links.
10. **Reviews and complaints are the same across the category:** buyers praise "cute", "easy", "relaxing", "gift";
    they complain about **thin paper and bleed-through** (Cozy Friends: 152 "thin pages" mentions; Jade Summer 100
    Amazing Patterns: 115 "paper quality", 104 "thin pages"; Pixelcolorist: 34 "bleed resistance"). KDP's paper is
    fixed; the winners answer with single-sided pages, a "put a sheet behind" note, and spiral/thick-paper editions
    sold elsewhere (Coco Wyo's spiral on TikTok Shop; Hikaru Kotz's 100–120 gsm editions).

## Where the ground is open

*By kind (US, measured today):*
- **Murder-mystery puzzles** — the hottest kind: Murdoku #3 of all books, Murdle #155, Kill Grid #162 (247 ratings),
  "The Killer Isn't Alice" #3 in Puzzles; "murder mystery puzzle book" returns 18,024 results against 76,418 for
  "coloring book for adults". Few indie series exist and almost none outside English (Murdoku's own Spanish, Portuguese,
  French and Catalan editions prove the demand abroad). Code makes and proves these puzzles.
- **Colour-by-number "mysteries"** (pixel grids that reveal an image): Pixelcolorist ranks #426 and #440 with only 6
  books; "color by number for adults" has 27,135 results; the interior is pure code; it is language-free.
- **Large-print nostalgia word search for seniors**: TG Edition's "Nostalgic Word Search" #502 at $14.99 (royalty about
  $6 a copy at 104 pages); every country has its own nostalgia.
- **Faith activity books**: the US lists are full of Christian word search, colouring and journals (Publications
  International's Bible word search #2 in Word Search, BroadStreet, DaySpring, Zondervan). The Muslim equivalent is
  thin — see Part 3 for the measured counts.
- **Handwriting workbooks by script** (Sujatha Lalgudi's cursive workbook 15,146 ratings; Khaula Mubasher's new
  "All-in-One Print Handwriting Workbook" #4 in Handwriting, 1,773 ratings) — code-made, per script and curriculum.

*By country (17 marketplaces, Part 3):*
- **UK, Canada, Australia** buy the same English brands as the US; Canada's word-search list is 50 of 60 KDP-style
  (B0) titles with Kill Grid at #1. These markets take our English books as they are.
- **Germany, France, Italy, Spain, Netherlands, Sweden, Turkey, Brazil**: the top of adult colouring is **US KDP brands
  in translations licensed to local publishers** (Coco Wyo #1 or #2 in seven of them). But the **native-language
  generic searches are almost empty**: "bold and easy" colouring has 1,682 results in German with at most 4 reviews in
  the top six, 699 in French (max 13), 632 in Spanish (max 5), 439 in Italian (max 2); German dot-marker books max 7;
  Spanish I-Spy ("veo veo") 28 results; French dot-marker 22; Italian large-print word search 277 (max 113 for one).
- **France is the one non-English market where French-language KDP already leads the puzzle lists** (sudoku 48 of 60
  B0 titles, word games 59 of 60; "Puzzura", published 2026-09-29, is #1 in Crosswords) — proof that native-language
  KDP puzzles sell there.
- **Japan has no US brand at all** and colour-by-number for adults returns 23 results, all with 0 reviews; large-print
  word search 80 results (max 13). One Japanese KDP brand sells senior colouring at #2. KDP prints in Japan.
- **Poland**: the puzzle lists are Polish KDP books with 0–2 reviews — a few sales rank a title.
- **Islamic/Arabic kids' books are weak everywhere** measured: "islamic coloring book for kids" 7,597 results in the
  US with a top of 101 reviews, UK 8,231 (max 24), UAE 7,764 (max 24), Saudi 237 (max 14), Germany max 14 after one
  translated title, France max 29; Ramadan activity books in Germany max 5 reviews, Turkey max 9; Arabic letter
  tracing 114 results on amazon.ae and 63 on amazon.sa. In Arabic, the UAE/Saudi kids'-colouring search returns only
  Indian English books.
- **Where KDP does not reach:** KDP paperbacks are "currently unavailable" on amazon.ae, do not exist on amazon.sa
  (404), and reach Türkiye, India, Mexico and Brazil only as US imports (Cozy Friends: 2,172 TL, ₹1,827, MX$458.93,
  R$83.08). Brazil's lists contain no KDP titles at all. Those markets need a local printer/publisher or a
  licence deal — exactly the route Coco Wyo took (Destek in Türkiye, Pitaya in Brazil).

## The connected system in its simplest working form

What the winners do, reduced to the fewest steps that work for us:

1. **One brand per audience** (e.g. a kids' activity brand; a puzzle brand; a cozy-colouring brand), each with one
   house style, a series name and a site page with free printable pages for an e-mail address.
2. **The studio makes the book and the film from the same files.** Code renders the interior (puzzle, maze, pixel
   grid, tracing) and, from the same vectors, a 20–40 s vertical film ("solve with me", "watch the picture appear",
   page flip). One book → 15–30 Shorts over its first month.
3. **Publish the book on KDP in every marketplace its language allows**, with A+ content made from the same renders.
4. **Post daily on that brand's own YouTube Shorts, TikTok and Instagram channel**, each film ending on the book.
   The link in the description is an **Amazon Attribution tag** (free for KDP authors, measures sales from outside
   traffic) or an **Associates link** (4.5% US books, 5% UK/FR/ES/IT, 8% AU/AE/SA, 10% MX/BR — `outside/OUTSIDE.md` §4),
   via OneLink so a viewer in another country lands on their own Amazon.
5. **Small Sponsored Products campaigns** on each title's own keywords; **send copies to colouring/puzzle creators**
   (no review asked — Amazon permits free copies only without a review condition) who earn through their own
   affiliate links.
6. **A ledger** per title: units, royalty, ad cost, attributed sales per film; the next week's two slots go to the
   siblings of what sells.

The CEO's example — "a channel only about children's books; it presents them; the link is the affiliate, on Amazon" —
already exists at scale: **Lucas & Friends by RV AppStudios** has a toddler-learning YouTube channel of 3.18M
subscribers and 1.886 billion views, and its $3.99 "Scissor Skills" book ranks #437 of all books with 4,913 ratings;
its site links the books in 13 Amazon marketplaces (`social/SOCIAL.md` §16–27).

## The first ten titles/series I would have us make, and why

Two new paperbacks a week per account (KDP's limit) is about 100 a year; these ten are ordered by measured demand
× weakness of the field × how much of the product our code can make and prove.

1. **"Case Files" — murder-mystery word search, Vol. 1 (English, 6×9, ~130 pp, $9.99).** The hottest mechanic on
   Amazon today (Murdoku #3 of all books; Kill Grid indie #162 after five months, #1 in Canada's word search; Murdle #1
   in India and the UAE). Code builds every grid and proves every solution; the story text is ours. Vol. 2 within six
   weeks — series is the rule.
2. **"Case Files" in German, French, Spanish and Italian.** Murdoku's own translations show the demand; no native indie
   series exists. France already buys French KDP puzzles at the top of its lists.
3. **Colour-by-number "Mysteries" (pixel-reveal), English series, 8.5×11, ~200 pp.** Pixelcolorist ranks #426 and #440
   with six books; interior is pure code and language-free; reviews ask for better colour schemes and less black —
   a solver can tune that. Themes by season.
4. **The same colour-by-number line in Japanese, German, Portuguese and Italian titles/covers.** Japan: 23 results, all
   0 reviews; Germany: books max 11 reviews; Brazil: Portuguese titles 1 review (BR only via import or a local deal);
   Mexico max 68.
5. **Large-print nostalgia word search per country** — "Nostalgic Word Search" is #502 in the US at $14.99 (≈$6 royalty).
   First in Italian (277 results, max 113), Polish ("dla Babci, dużym drukiem" lists are 0–2-review KDP titles) and
   Japanese (80 results, max 13); words and decades local, grids by code.
6. **Ramadan activity book for children (English, German, French), out by early January 2027** for Ramadan 1448
   (expected 2027-02-08, PRODUCTS.md). Germany max 5 reviews, France max 43, US/UK led by one traditional publisher
   (Goodword 279–284 reviews). Mazes, dot-to-dot, word search, colouring — mostly code.
7. **Islamic colouring and activity book for kids, all year (English, German, French)** — the Muslim counterpart of
   the Christian activity books that fill the US lists; no title anywhere above 101 reviews.
8. **Arabic letter tracing workbook (Arabic/English) for the diaspora markets KDP prints in** (US, UK, DE, FR, CA, AU);
   Gulf demand is visible (114 and 63 results, almost empty) but needs local print or a licensee to reach it.
9. **I-Spy books for toddlers in Spanish ("Veo veo") and German ("Ich sehe was")** — TG Edition's model (18 titles on
   US lists, #1 Hidden Picture, $14.99); Spanish search 28 results, German 225. One theme per book a child loves.
10. **Handwriting workbooks by script** — English print and cursive first (Khaula Mubasher's 2025 newcomer is #1 in
    Handwriting Reference with 1,773 ratings), then German Grundschrift/Schreibschrift, French cursive, Dutch
    (the only Dutch KDP letter book has 2 reviews), Arabic. Tracing fonts and pages by code.

Not first, but next: a cozy bold-and-easy colouring brand (the biggest money, but won by brand + daily video, so it
starts with the channel), a "Tell me your story" guided journal in French/Spanish/Italian (French guided-journal list
is all indie with double-digit reviews), and kids' math timed tests per country curriculum (Humble Math 12,338 ratings).

## Where I am unsure

- **Copies per day** come from one public rank→sales model (an order of magnitude); no brand publishes unit sales on
  Amazon. The only hard volumes are outside Amazon: Circana (25% of US colouring), NielsenIQ (Australia, Brazil).
- **Ratings are shared across editions.** Trade editions (e.g. Fuzzy Hygge, Clarkson Potter, 7,904 ratings) may carry
  the ratings of the earlier indie edition; I did not separate them.
- **Ads:** only 2 of 10 keyword pages rendered sponsored slots to my session (German delivery address, no JavaScript),
  so "who advertises" is proven for those two searches only; absence elsewhere is not a measurement.
- **Coverage:** each list gave ranks 1–30 and 51–80 (60 of 100). List prices were not read where Amazon showed only a
  discounted or used price, so some royalty lines are "if list = $X".
- **Translations of a language-free interior** (same pages, new title/cover per language) are practised by Anastasia
  Anemone (German edition 411 ratings) but KDP's "not significantly different from another book" rule
  (PRODUCTS.md) has not been tested by us; each language edition also uses one of the two weekly slots.
- **The look-alike "Coco Wyo" listings** (25–51 pages, Nov 2026): who publishes them was not measured.
- **The I-Spy interior ink** (colour or black) of TG Edition was not confirmed, so its print cost is "if premium colour".

---

# PART 2 — THE TEARDOWNS (evidence)

Common sources for every block: bestseller lists `A/data/us-*.json`; author catalogue searches
`A/data/s-<brand>-date.json` (newest first) and `-rev.json` (most reviewed); product pages `A/data/pdp-com-<ASIN>.json`
(URL `https://www.amazon.com/dp/<ASIN>`); covers `A/caps/covers/<ASIN>.jpg`; A+ images `A/caps/aplus/<ASIN>-<n>.jpg`.
All read 2026-12-07. "Search results" is Amazon's count for the author filter and includes every format, translation
and look-alike listing that uses the name — it is an upper bound on titles, not a title count.

## B1. Coco Wyo — adult/teen "cozy" colouring (the category leader)

- **Who:** Vietnamese artists' collective; COCO WYO LLC, Regina (Canada) holds 16 US trademarks; self-published since
  2020; Random House US since 2024 and PRH Children's UK (3-book deal 2024, 9-book deal 2025-10-07, The Bookseller).
  PW 2026-08-14: "A quarter of all coloring books sold in the U.S. this year have been Coco Wyo titles" (Circana).
  Australia 2025: Cozy Corner #4 and Cozy Cuties #6 of all books, 329,220 copies (SMH 2026-01-07).
- **On Amazon today:** 27 titles on the US lists; #1 in Art Therapy and in three adult-colouring sub-lists.

  | Title (ASIN) | Publisher | Pages / trim | Ratings | BSR | ≈ copies/day (model) |
  |---|---|---|---|---|---|
  | Cozy Cuties (B0DQSHRG96) | Random House BYR | 96 / 8.06×8.06 | 6,066 | #50 | ~420 |
  | Cozy Friends (B0D4YLQRMP) | Independently published | 88 / 8.5×8.5 | 12,813 | #196 | ~200 |
  | Little Corner (B0D5HVSW5T) | Independently published | 88 / 8.5×8.5 | 12,565 | #344 | ~140 |
  | Cozy Season (B0GJBW5XX4, 2026-09-08) | Random House BYR | 96 / 8×8 | 143 | #347 | ~140 |
  | Cozy Planner (B0H4T4VS4T, 2026-11-03) | Random House BYR | 204 / 7.25×9.19 | 51 | #1,228 | ~60 |

- **Catalogue:** 397–416 search results for the name. Newest dated listings: 10 in 43 days to 2026-12-02, plus 4
  pre-orders to 2027-03-31 (French editions by Dessain et Tolra, Spanish by Bruguera, a Korean art book, stickers,
  a planner). One idea multiplied: Cozy + {Friends, Corner, Cuties, Days, Vibes, Season, Café, Capybara, Christmas,
  Planner, Stickers}; plus "Bold and Easy" generic titles (Stress Relief, Simple Art, Ocean Scene, Food Drink &
  Sweets, Comfy Patterns, Glow Cosmetics). Series: "Cozy Spaces Coloring (21 books)".
- **Look-alikes under its name:** in November 2026 several "Independently published" listings carry the author name
  Coco Wyo with 25–51 pages (B0HSP1ZJ79 "Cosy season" 31 pp; B0HSK71KQQ French 36 pp; B0HT96524S Dutch 51 pp, author
  "coco coco wyo"; B0HSL72C3P 25 pp). They are not on cocowyo.com; four outside sites also call themselves the
  official store (`social/SOCIAL.md` §1). Who runs them: not measured. A famous name attracts clones.
- **Product:** 40 hand-drawn single-sided pages, 8.5×8.5 in, ~80 gsm (their FAQ), $9.99. Listing bullet: "Single-sided
  pages to prevent bleed-through (if using markers, remember to place a protective sheet behind…)". Amazon's review
  summary (Cozy Friends): cute 515 mentions, quality 463, enjoyment 224, **thin pages 152 negative**; snippet "Please buy
  from website though and not here."
- **Listing:** title = short brand name + "Coloring Book for Adults and Kids/Teens" + series in brackets; older titles
  keyword-stacked. A+ (5–8 images): book mock-up hero, "8.5 inch / single-sided" spec panel, icons "Easy to Color · 40
  Coloring Pages No repeat · For Teens, Adults · Stress Relief", pattern ideas (`caps/sheet-aplus-1.jpg`, row 1).
  "Follow the author" store, "Part of: Cozy Spaces Coloring (21 books)". Sponsored on "bold and easy coloring book"
  while also ranking organically there.
- **Royalty arithmetic (indie edition):** 88 pp, large trim, black ink: print $2.84; at $9.99 → **$3.15** a copy;
  at the model's ~200 copies/day, Cozy Friends alone ≈ $630/day before ads (model, not measured).
- **Outside Amazon:** YouTube 558K (948 Shorts, 333.8M views; top Short 35M), Instagram 854K (+54% in a year), TikTok
  599.2K (+80%), Facebook group 206,678 members (855 posts last month), Pinterest 28.1K, Threads 82K; own Shopify shop
  (direct paperbacks, spiral, minis, stickers, digital pages $1.49–2.99, Ohuhu marker kit); TikTok Shop US (spiral and
  mini editions only there); Etsy digital; free pages for e-mail ("Which Veggie are you today?", capture
  `social/caps/cocowyo-site.png`, looked at: PRH co-branded "Plant your year" banner, pop-up, New Release row with the
  Penguin logo). Creators with Amazon affiliate links feature it (Taylah Maree 145,834 views; Barb's Art Studio 66,519).

## B2. Jade Summer — the roster brand (Fritzen Publishing LLC, Florida)

- **Who:** Eric Fritzen, Apopka FL; trademark since 2019; **named artists** on the site (Alexis Joyce, Candice Janney,
  Krystle Jaey Liu, Maili Taniguchi, Mireya Talavera) — one brand name, many illustrators. Trade deals: Tarcher/Penguin
  (US), Orion/Seven Dials (UK), Murdoch (AU), Dessain et Tolra (FR), Sextante (BR).
- **On Amazon:** 25 titles on the US lists. "100 Amazing Patterns" (1079520015, 2019, 206 pp, 8.5×11) 18,536 ratings,
  BSR #558 (~100/day model); "100 Flowers" 17,619; "Cozy Japan" (Fritzen Publishing LLC, 99 pp, 8.5×8.5) 1,561, #3,511;
  "Cozy Woodlands" (Tarcher, 2026-11-03) #3,315.
- **Catalogue:** 407–417 results; **16 newest listings are all pre-orders up to 2027-08-10** (Tarcher "The Comfy
  Series", "Cozy Mysteries: Logic Puzzle Coloring Book" — e.g. "Murder at Cozy Manor", "Catch the Cozy Killer", 128 pp —
  and French editions). The brand moved from 8.5×11 "100 X" mandala books (2019–2021) to 8.5×8.5 cozy books
  (2023–) and is now joining the murder-mystery wave.
- **Product/reviews:** 100 Amazing Patterns — content 468, design 275, **paper quality 115 mixed, thin pages 104**.
- **Listing:** "100 [Theme]: An Adult Coloring Book with …" then "Cozy [Place]: Cute Coloring Book for Adults and Teens
  with …"; A+ on every page read (4–9 images); two Jade Summer titles sponsored in "bold and easy coloring book" and
  one in "coloring book for adults" (matched by title and rating count).
- **Royalty arithmetic:** 206 pp 8.5×11 black: print $1.00 + 206×$0.017 = $4.50; at a $12.99 list → $3.29; at $9.99 →
  $1.49. List price was not read (street $11.59) — the long 100-page books carry much less margin than the 88-page
  square ones.
- **Outside:** YouTube 122K (753 Shorts, 63.1M views, daily), Instagram 160K, TikTok 117.2K (daily), Facebook group
  63.6K members, site = catalogue → Amazon with "As an Amazon Associate our company earns…" (capture
  `social/caps/jadesummer-site.png`, looked at: filters by Audience/Style/Series/Artists, Coming Soon row). Creator
  Caro's Art Studio (98.4K) "Spooky Moments by Jade Summer" 145,613 views with 4 amzn.to links.

## B3. Jeanett Veronica — "Cozy Girl" (Denmark)

- **Who:** one Danish artist-publisher; site claims "Over a million copies sold… over 75 coloring books, and a new
  title arrives every month" (self-stated). Danish shop, Danish retailer, Swedish publisher.
- **Amazon:** 9 titles on US lists (#1 in Religious & Inspirational colouring, #7 adult colouring overall with Cozy Girl
  Christmas). "Cozy Girl Coloring Book" (B0D7VQXH9Y, 106 pp, 8.5×8.5, indie) 2,400 ratings, BSR #632 (~95/day model).
  Newest: "Cozy Girl Aesthetic" (2026-11-20) #21,126 within 17 days without ratings.
- **Catalogue:** 113 results; 16 newest span 221 days → **about one title every two weeks**; seasonal pipeline
  (Christmas Girl, Christmas Hygge, Advent Calendar Vol. 3 released Sept–Oct; Autumn, Spooky Season in June–July).
  New mechanics on the same style: "One Color Coloring Book", "Combo Swatches … Test Chart Logbook". Also an older
  swear-word line (I Run on Coffee, Curse Words… 2,682 ratings).
- **Listing:** "Cozy Girl [X]: Bold and Easy Coloring Book for Adults & Teens | Simple … (Cozy Girl Series)" — the
  "|" separator packs a second keyword phrase. A+ shows colour-test page and "50 Cozy and Relaxing Coloring Pages"
  (`caps/sheet-aplus-1.jpg`, row 3).
- **Outside:** small — TikTok 14.4K, a personal Danish YouTube; she wins on Amazon search + series, not on social reach.

## B4. Vivi Tinta — "Fuzzy Hygge" (Teecom Nexus LLC)

- **Amazon:** Fuzzy Hygge (B0FXQM2SN8) now a **Clarkson Potter (PRH) edition**, 96 pp, 7,904 ratings, #1,416;
  Christmas Vibes (Clarkson Potter, 2026-10-06) 1,889 ratings; indie "Mindfulness Patterns" (8.5×11, 108 pp) #431,
  1,737 ratings. Catalogue 74 results; Spanish (Plaza & Janés-style ISBN 8401…) and French (Dessain et Tolra) editions
  for Jan 2027; new **3D sticker books** (Dec 2026).
- **Outside:** Instagram 98.8K, TikTok 85K (several posts a day), YouTube 6,910 (590 Shorts), own Shopify shop with free
  digital pages for e-mail.
- **Lesson:** the Coco Wyo visual language copied fast and well (cover sheet) plus daily video took a newcomer to a
  Big Five deal within about two years of its first listings.

## B5. Hikaru Kotz

- **Amazon:** 82 results; "Self-Love: Girl Therapy Coloring Book" (HarperPop, 2026-02-03, 88 pp) #387, 2,704 ratings;
  "Naughty Cats" (indie, 2025-03-17) #630; 12 HarperCollins pre-orders to 2027-09-07 (Mom Life, Dad Life, Goth Cutie,
  Cozy Bookstore; spiral editions) and Ravensburger minis.
- **Product:** "Artist-friendly pages make it perfect for fast-drying alcohol markers" — and spiral/100–120 gsm editions
  sold only on TikTok Shop; reviews still flag page thickness (30 mixed).
- **Outside:** daily Shorts (539, 1.83M views), Instagram 54.4K, TikTok 54.2K; own shop with a gamified "Louder Sound,
  Bigger Discount" voucher (capture `social/caps/hikarukotz-site.png`, looked at); "50 free coloring pages" e-mail.

## B6. Pixelcolorist — colour-by-number "Mysteries" (France, one person: "Éloi")

- **Amazon:** only 11 listings yet two in the top 450 of all books: "100 Color by Number Mysteries" (B0DVQ5ZH66,
  2025-01-29, **209 pp, 8.5×11**, indie) #426, 2,130 ratings; "100 Color by Number Dots Mysteries" (2026-03-20, own
  imprint "Pixelcolorist") #440; series "Pixelcolorist Quest (6 books)" and "Hatch & Fill (3 books)".
- **Product:** each page is a grid (squares, dots, diamonds) with numbers; colouring reveals a pixel image on a black
  background. A+ = before/after panels (`caps/sheet-aplus-1.jpg`, row 2). **Interior is entirely code-generatable and
  language-free.** Reviews: content 157, enjoyment 91; colour scheme 89 mixed, image quality 51 mixed, bleed 34.
- **Outside:** site = SEO engine ("291 free pixel coloring pages", blog, free starter pack for e-mail, Associates links,
  tracked /go/ redirects) (capture `social/caps/pixelcolorist-site.png`); YouTube 4,040 subs but 13.8M Shorts views
  (top 7.0M); each Short names the book and the pen.

## B7. Amelia Green ("Cozy Friends Coloring")

- **Amazon:** own imprint "Amelia Green"; "Cozy Christmas" (1964113326, 2026-06-25, 95 pp, 8.5×8.5) **#287 with only
  134 ratings** (~160/day model) — seasonal timing; Spooky Cozy 1,439 ratings; 107 results. No A+ on the pages read.
- **Outside:** small channels but uses an **Amazon Influencer storefront** and amzn.to links on its own books;
  site says "100% hand-drawn… No AI is used".

## B8. TG Edition = "Marlies Larch" — I-Spy and large-print word search

- **Who:** family-run; self-stated "over one million copies sold, including more than 180,000 word search books"
  (`outside/OUTSIDE.md` §1). Publishes under its imprint and under the **pen name Marlies Larch** for kids' I-Spy.
- **Amazon:** Marlies Larch: **18 titles on US lists**, #1 in Children's Hidden Picture; "I Spy Monster Trucks"
  (B0DJDTB4Z4, 39 pp, 8.5×11) #430, 1,022 ratings, $14.99. 69 results; 16 newest span 244 days (Trains 2026-11-09,
  Emotions 2026-11-30). TG Edition word search: "Nostalgic Word Search for Adults & Seniors" (104 pp) #502, $14.99;
  "Easy Jumbo Word Search for Seniors" 585 ratings; 16 newest span 105 days.
- **Product/listing:** one topic per book that a child is obsessed with (monster trucks, dinosaurs, construction,
  trains, emotions); A+ uses 12 images incl. a photo of a child with the book (`caps/sheet-aplus-2.jpg`). Nostalgia
  word search: "50s·60s·70s·80s·90s", jukebox and diner art, "Large Print".
- **Royalty arithmetic:** word search 104 pp black at $14.99: print $2.84 → **$6.15 a copy**. I-Spy 39 pp — if premium
  colour, print $4.20 → $4.79 at $14.99 (interior ink not confirmed).
- **Outside:** none findable for Marlies Larch; TG Edition has a Shopify store. **Wins on Amazon search alone.**

## B9. Splendid Youth, Zoey Bird, FairyWren — kids' activity at low prices

- **Splendid Youth** (own imprint, UK-style ISBN 1914…): "Dot to Dot for Kids Ages 4-8: 100 Fun Connect the Dots
  Puzzles" (103 pp, 8.5×11) #856, 1,521 ratings, **$6.99** — in KDP's 50% band that is about $0.66 a copy (if list =
  $6.99): a volume play. 77 results, 15 books in 5 series (site). No social presence; site links via champlinks geo-links.
- **Zoey Bird:** "Mazes for Kids … Ages 4–8" (2020, 109 pp) #422, 2,001 ratings; series "Puzzle Books for Kids (5)".
- **FairyWren Publishing** (UK spelling "Colouring" sold on .com): "Big Book of Colouring: Animals" (129 pp, 8.5×11)
  **#115**, 2,174 ratings, $7.99; for Girls / for Boys variants. Reviews praise "realistic animal drawings" and "fun
  facts".

## B10. Modern Kid Press and Humble Math — workbooks

- **Modern Kid Press** (family company, San Antonio; imprint of Paper Peony Press): "Preschool Math Workbook for
  Toddlers Ages 2-4" (83 pp) 17,714 ratings, #16,821 now; "Kindergarten Math Workbook" 16,491; "Number Tracing Book"
  13,368. Newest listing 2025-08-08 — an older catalogue still earning.
- **Humble Math** (Libro Studio LLC): "100 Days of Timed Tests: Multiplication" (108 pp) 12,338 ratings, #4,750;
  reviews: practical 153, effectiveness 39, homeschool-friendly 19; A+ is a grid of the whole series. Newest 2024-02-05.
  Pure code-generatable content (drills + answer key).

## B11. Lucas & Friends by RV AppStudios — the channel that sells books

- App studio with a toddler YouTube channel of **3.18M subscribers, 155 videos, 1.886B views** (`social/SOCIAL.md`).
  Books at **$3.99**: "Scissor Skills Preschool Activity Book" (B0BMSZSBKL, 108 pp) #437, 4,913 ratings; "ABC Coloring
  Book" 4,763; "Word Search for Kids" 2,332. Only 21 listings; site links 13 Amazon marketplaces. Reviews: content 125,
  skills 93, age-appropriate 92; page quality 52 mixed ("not perforated"). **The exact model the CEO described.**

## B12. Murder-mystery puzzles — Murdoku (Manuel Garand), Kill Grid (Hazel Woods), Murdle

- **Murdoku** (1454961791, Puzzlewright/Sterling, 208 pp): **#3 in all Books**, ~1,700/day (model), 1,725 ratings;
  cover/description "more than 1 million copies sold worldwide"; editions in Spanish, Portuguese, French, Catalan;
  site murdoku.com in ~12 languages with free daily puzzles; Book 3 and "Beyond the Grave" pre-ordered to 2027-05-04.
  Reviews: entertaining 269, difficulty 163; clue consistency 37 negative.
- **Kill Grid Volume 1** (B0H7S181HY, Hazel Woods, **indie**, 2026-07-06, 137 pp, 6×9): **#162**, #1 in Word Search,
  247 ratings, $9.99 → royalty $3.35 (print $2.64). Mechanic: each word-search grid is a crime case; leftover letters
  reveal the killer (A+ "how to crack a case", `caps/sheet-aplus-2.jpg`). Hazel Woods' older generic "8000+ Words"
  book sits at #308,526 — **the mechanic, not the brand, made the hit.** Publisher site yourdreampress.com gives free
  bonus puzzles for e-mail.
- **Murdle** (G.T. Karber, Griffin) Vol 2 #155; "Merry Murdle" #2 in adult activity.
- Others in the same wave on today's lists: "The Killer Isn't Alice" (Iris Starling) #3 Puzzles; "Murder Among the
  Stacks" (Rosie A. Point); "CRIMESEARCH" (Kelly A. Mayer); Jade Summer's "Cozy Mysteries" colouring-logic books.

## B13. Large-print and senior puzzles — Nova Publishing XR, Dazzle Mind, Beverly Clark

- **Nova Publishing XR:** "1000+ Sudoku Puzzles for Adults" (2021, 117 pp) #1,074, 5,922 ratings — a big number on the
  cover; 27 results only. **Dazzle Mind:** "Word Search Books for Adults Large Print… 2027" #1,142 — **the year in the
  title** makes a yearly re-edition. **Beverly Clark:** "Remember When? Word Search" ("10,000+ copies sold" printed on
  the cover; "Neuroscientist approved" badge), 168 results, $15.97–17.77 price points.

## B14. Hear Your Story (Jeffrey Mason) and Questions About Me — guided journals

- **Hear Your Story:** 185–190 results; "Mom, I Want to Hear Your Story" (Sourcebooks JV imprint "Hear Your Story",
  2025-11-04, 160 pp) **#278**, 2,397 ratings; the 2019 indie "Grandmother…" 3,745 ratings. Family × relation × language
  (Spanish "Quiero Aprender Tus Recetas" 2027). Mason (YouTube interview 2025-11-23, self-reported): always runs Amazon
  ads "if I can spend a dollar and make two or three", TikTok affiliates brought "7 to 800 orders a day", 300 boutiques.
- **Questions About Me:** "Tell Me Your Life Story, Mom" (122 pp, 7×10) 7,514 ratings, #2,169; Spanish series; sells
  direct. Reviews: gift 132, question quality 95, writing space 31.
- Both are text products (prompts) — any seat-written text is "AI-generated text" under KDP's form (PRODUCTS.md).

## B15. Swear-word and humour colouring — Honey Badger, Pink Stylish Press, SwearyMom

- Honey Badger Coloring: "A Swear Word Coloring Book for Adults" (2017) 18,711 ratings but now #86,904; 423 results,
  newest 2023 — **a saturated kind that has gone quiet**; Pink Stylish Press "Live, Laugh, Fuck Off" #1,922, 252
  results, newest 2023. (The holding would not make this kind; listed to show a declined wave.)

## B16. Others measured (shorter)

- **Kytefox Publishing:** "Stress Relief" #2,566, 4,580 ratings; reviews bleed 59, backing 45 negative; no outside presence.
- **Anastasia Anemone:** "Fairyland" (indie, 104 pp) #2,103, 2,252 ratings; **self-translated German ("Märchenland
  Malbuch") and French ("Pays des Fées") editions** as separate indie listings — the German one has 411 ratings.
- **Coloring Book Kim:** "Simple & Big Coloring Book for Toddler" #4,494, 7,938 ratings; site links 8 marketplaces.
- **IQ Street (Curious Press):** "The Book For Men Who Have Everything" #348; "Ultimate Activity Book for Intelligent
  Men" 2,290 — gift-positioned activity books for adults.
- **Create Calm (Rocket Pants Pty Ltd, Australia):** 385 results, 16 newest in 41 days — high volume, low ranks (#14,802).
- **Khaula Mubasher:** "All-in-One Print Handwriting Workbook for Kids" (2025, 152 pp) #2,434, 1,773 ratings, #1 in
  Handwriting Reference — a new indie entrant winning in workbooks within a year.
- **Southern Lotus:** "Minimal Art" bold-and-easy (98 pp) #19,152; appears in Coco Wyo's "also bought" carousel.

## Visual evidence (looked at)

- `caps/sheet-covers-colouring.jpg` — 21 colouring covers: the square cozy template (Coco Wyo, Jeanett, Hikaru, Amelia,
  Vivi) vs the older 8.5×11 mandala/dark covers (Jade Summer 2019, Kytefox, Anastasia Anemone).
- `caps/sheet-covers-kids-puzzle-journal.jpg` — 19 covers: kids' single-hero covers with age badge; puzzle covers with
  big numbers, large print, nostalgia and "copies sold"/"neuroscientist approved" badges; journals with floral or
  minimal type covers.
- `caps/sheet-aplus-1.jpg`, `caps/sheet-aplus-2.jpg` — A+ modules (Coco Wyo spec/icons, Pixelcolorist before/after,
  Jeanett test page, I-Spy lifestyle photo, Kill Grid how-to, nostalgia word search spread, Hear Your Story lifestyle,
  scissor skills, Humble Math series grid).
- `caps/listing-cozyfriends-top.png` — the full listing: "#1 Best Seller" badge, "Part of: Cozy Spaces Coloring (21
  books)", "Follow the author", A+ thumbnails, the also-viewed carousel all Coco Wyo.
- `social/caps/*.png` — the four brand sites described above.

---

# PART 3 — WHAT IS DIFFERENT BY COUNTRY

Source: `A/intl/INTL.md` (76 bestseller lists, ~35 product pages, ~50 local-language searches, all 2026-12-07
15:23–15:45; every node, query, count and URL there). "B0" = paperback ASIN starting B0, mostly KDP (upper bound).

| Market | Who leads (adult colouring · kids · puzzles) | Language of the leaders | KDP-style share / signal |
|---|---|---|---|
| UK | Coco Wyo #1 (Penguin UK editions); kids: Disney, FairyWren; dot-to-dot: Smart Little Owl #1 (indie); puzzles: Murdoku #1, Iris Starling #2; workbooks: CGP 41 of 60 | English | dot-to-dot 37/60 B0, word games 38/60; workbooks 0 |
| Germany | Coco Wyo 21× #1 (Adrian & Wimmelbuchverlag translation, BSR 29); Elma van Vliet guided journals; Murdoku DE #1 sudoku; German indie "Kritzelbuch ab 1 Jahr" (Bernd Raßtal) #7 kids, BSR 163 | German translations + some German KDP | adult col 23/60 B0 |
| France | Coco Wyo #1 and Jade Summer #7 (Dessain et Tolra); Hachette "Coloriages mystères" (colour-by-number) #5; sudoku/word games/crosswords led by French KDP (La Bibli des Ados, Puzzura) | French | sudoku 48/60, word games 59/60, guided journals 45/60 |
| Spain | Coco Wyo in English #1, #2, #5; Murdoku ES (Temas de Hoy) BSR 1 in Books; Spanish KDP "Libro Preescolar XXL" (Montessori Lab) BSR 194 | English + Spanish | hobbies 34/60 |
| Italy | Coco Wyo Italian (Magazzini Salani) #2; Murdoku IT #1; indie Italian activity (Special Art) BSR 50 | Italian | adult col 38/60 (incl. trad B0) |
| Netherlands | Jade Summer Dutch Advent colouring (Deltas) **BSR 10**; Murdle #1 | English imports + Dutch translation | Dutch KDP thin (2 reviews) |
| Sweden / Poland | SE: Coco Wyo #1, Swedish licences of Coloring Book Cafe (Legind) and Amelia Green (Tukan); PL: puzzles all Polish KDP with 0–2 reviews | local + English | PL crosswords 38/60 |
| Japan | Kawade Shobo, Nikoli, Kumon, Gakken; one Japanese KDP brand (カラークラフトブックス) #2 with senior colouring | Japanese | no US brand at all |
| Canada / Australia | Coco Wyo #1; Jeanett Veronica #3 (BSR 38 in CA Books); CA word search: Kill Grid #1 | English | CA word search 50/60 |
| Mexico | Nueva Imagen, Larousse MX "Arte Antiestrés"; US KDP only as imports (MX$458.93) | Spanish (trad) | — |
| Brazil | Bobbie Goods (HarperCollins Brasil) 10× #1; Coquetel/On Line for puzzles; local "Cozy & Cute" copy at R$6.90 | Portuguese (trad) | **0 KDP titles** |
| India | Wonder House Books at ₹99–159; Murdle, Murdoku | English (Indian trad) | low |
| UAE / Saudi | Coco Wyo Penguin editions, Wonder House, Murdle; Islamic kids thin (KDP "Saleem the Cat" #55 AE) | English | KDP paperbacks unavailable/404 |
| Türkiye | Coco Wyo #1 in Turkish (Destek Çocuk); Johanna Basford TR; puzzles: Kolektif, Murdle TR #1 | Turkish (trad) | KDP only as import (2,172 TL) |

**Language needs, in one line each:** colouring, colour-by-number, mazes, dot-to-dot and I-Spy interiors are
language-free (only title, cover, description and A+ change); word search, crosswords, murder mysteries, handwriting
and journals need native words and native editing; Japanese buyers want Japanese-made senior "脳トレ" framing;
Brazil, Mexico, India, Türkiye and the Gulf are reached through local publishers or local print, not KDP.

**Open ground, measured** (full table with all review counts: `A/intl/INTL.md` §2):

| Market · search | Results | Best of top-6 reviews | Reading |
|---|---|---|---|
| JP · ナンバー塗り絵 大人 (colour-by-number) | 23 | 0 | almost empty, new KDP entrants since Nov 2026 |
| JP · 文字さがし 大きな文字 (large-print word search) | 80 | 13 | weak |
| TR · kelime avı büyük boy | 7 | English imports only | no Turkish supply (KDP not printed in TR) |
| ES · veo veo (I-Spy) | 28 | 31 | almost empty |
| FR · coloriage gommettes (dot marker) | 22 | 82 | almost empty |
| FR · mots mêlés bible | 173 | 32 | weak |
| IT · parole intrecciate caratteri grandi | 277 | 113 | weak |
| IT · colouring "linee spesse" (bold) | 439 | 2 | weak |
| ES · colouring "líneas gruesas" | 632 | 5 | weak |
| FR · coloriage "gros traits" | 699 | 13 | weak |
| DE · bold-and-easy Malbuch | 1,682 | 4 | weak |
| DE · Punktmarker Malbuch | 1,221 | 7 | weak |
| DE · Ramadan Kinder Aktivitätsbuch | 1,030 | 5 | very weak |
| DE · Malen nach Zahlen Erwachsene (books) | 8,084 | 11 (books) | weak |
| BR · colorir por números adultos | 443 | 1 (Portuguese titles) | weak, but BR = import/licence only |
| MX · colorear por números adultos | 9,376 | 68 | weak, import only |
| AE / SA · Arabic letter tracing | 114 / 63 | 40 / 23 | almost empty, KDP unavailable there |
| SA · islamic coloring book for kids | 237 | 14 | weak |
| UK · large print word search for seniors | 55,795 | 3,530 | **saturated** (contrast) |
| FR · mots mêlés gros caractères | 5,089 | 888 | served by established French indies (contrast) |

---

# PART 4 — THE WIDE TABLE (US, 2026-12-07)

Indie and small-press brands seen on the 29 US lists (traditional houses and licensed IP excluded). "On lists" = titles
of the brand among the 60 parsed ranks of each list (deduplicated); "best" = best list position; ratings = the brand's
most-rated title; BSR and publisher where the product page was read; "results" = Amazon search results for the author
name. Data: `A/data/wide.tsv`, `A/data/titles.tsv`, `A/data/brandmetrics.txt`. Outside footprint from `A/social/SOCIAL.md`.

| # | Brand | Kind | On lists · best | Top title (ratings) | BSR | Price | Pages · trim | Publisher line | Results | Outside |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Coco Wyo | cozy colouring | 27 · #1 Art Therapy | Cozy Friends (12,813) | 196 | $9.99 | 88 · 8.5×8.5 | Indep. / Random House | 397 | YT 558K, IG 854K, TT 599K, FB group 207K, shop, TikTok Shop |
| 2 | Jade Summer | colouring | 25 · #2 Fantasy col. | 100 Amazing Patterns (18,536) | 558 | $11.59 | 206 · 8.5×11 | Indep. / Fritzen / Tarcher | 407 | YT 122K, IG 160K, TT 117K, FB group 64K |
| 3 | Marlies Larch (TG Edition) | kids I-Spy | 18 · #1 Hidden Picture | I Spy Monster Trucks (1,022) | 430 | $14.99 | 39 · 8.5×11 | TG Edition | 69 | none found |
| 4 | Jeanett Veronica | cozy colouring | 9 · #1 Religious col. | Cozy Girl (2,400) | 632 | $9.99 | 106 · 8.5×8.5 | Indep. | 113 | TT 14.4K, own shop |
| 5 | Splendid Youth | kids dot/mazes | 8 · #2 Dot to Dot | Dot to Dot 4-8 (1,521) | 856 | $6.99 | 103 · 8.5×11 | Splendid Youth | 77 | site only |
| 6 | Questions About Me | guided journal | 8 · #15 Guided J. | Tell Me Your Life Story, Mom (7,514) | 2,169 | $11.57 | 122 · 7×10 | Questions About Me | 57 | shop |
| 7 | Jeffrey Mason / Hear Your Story | guided journal | 10 · #2 Guided J. | Grandmother, I Want to Hear… (3,745) | 278 (Mom) | — | 110–160 · 6×9 | Indep. / Hear Your Story (Sourcebooks) | 185 | TT 27.7K, shop |
| 8 | Pixelcolorist | colour-by-number | 6 · #3 Mandala col. | 100 Color by Number Mysteries (2,130) | 426 | $11.30 | 209 · 8.5×11 | Indep. / Pixelcolorist | 11 | YT 4K (13.8M views), IG 29K |
| 9 | Hikaru Kotz | cozy colouring | 6 · #4 Humor col. | Self-Love (2,704) | 387 | $8.00 | 88 · 8.5×8.5 | HarperPop / Indep. | 82 | IG 54K, TT 54K, shop |
| 10 | Amelia Green | cozy colouring | 6 · #5 Fantasy col. | Spooky Cozy (1,439) | 287 (Cozy Christmas) | $9.99 | 95 · 8.5×8.5 | Amelia Green | 107 | Influencer storefront |
| 11 | FairyWren Publishing | kids colouring | 6 · #4 Kids col. | Big Book of Colouring: Animals (2,174) | 115 | $7.99 | 129 · 8.5×11 | FairyWren | 75 | — |
| 12 | Vivi Tinta | cozy colouring | 5 · #2 Mandala col. | Fuzzy Hygge (7,904) | 1,416 | $7.08 | 96 · 8×8 | Clarkson Potter / Indep. | 74 | IG 99K, TT 85K, shop |
| 13 | Zoey Bird | kids mazes | 5 · #2 Mazes | Mazes for Kids 4-8 (2,001) | 422 | $10.90 | 109 · 8.5×11 | Indep. | 43 | — |
| 14 | Modern Kid Press | kids workbooks | 4 · #14 Handwriting | Preschool Math Workbook (17,714) | 16,821 | $9.58 | 83 · 8.5×11 | Modern Kid Press | 92 | IG 3.3K |
| 15 | TG Edition | large-print word search | 4 · #4 Word Search | Nostalgic Word Search (620) | 502 | $14.99 | 104 · 8.5×11 | TG Edition | 66 | Shopify |
| 16 | Dan Allbaugh | kids logic | 4 · #4 Mazes | Logic Workbook for Gritty Kids (2,348) | — | $7.99 | — | — | — | — |
| 17 | IQ Street | gift activity books | 4 · #1 Kids Mazes (Smart Girls) | Ultimate Activity Book for Intelligent Men (2,290) | 348 (Men Who Have Everything) | $13.87 | 116–201 · 8.5×11/6×9 | Curious Press | 9 | none |
| 18 | BrainWave Books | kids handwriting | 4 · #11 Handwriting | Cursive Workbook 8-12 (1,141) | — | $11.16 | — | — | — | — |
| 19 | Humble Math | kids math | 3 · #13 Arithmetic | 100 Days of Timed Tests: Multiplication (12,338) | 4,750 | $7.50 | 108 · 8.5×11 | Libro Studio LLC | 43 | site → amzn.to |
| 20 | Nova Publishing XR | sudoku | 3 · #2 Math Games | 1000+ Sudoku Puzzles (5,922) | 1,074 | $9.99 | 117 · 8.5×11 | Indep. | 27 | none |
| 21 | Lucas & Friends (RV AppStudios) | toddler activity | 3 · #1 Dot to Dot | Scissor Skills (4,913) | 437 | $3.99 | 108 · 8.5×11 | Indep. | 21 | YT 3.18M (1.89B views) |
| 22 | Hazel Woods | murder word search | 3 · #1 Word Search | Kill Grid Vol 1 (247) | 162 | $9.99 | 137 · 6×9 | Indep. | 209 | site, e-mail freebie |
| 23 | Manuel Garand (Murdoku) | logic mystery | 3 · #1 Sudoku | Murdoku (1,725) | 3 | — | 208 · 6×9 | Puzzlewright | 26 | IG 15.9K, site 12 langs |
| 24 | Dazzle Mind | large-print word search | 3 · #5 Math Games | Word Search… 2027 (469) | 1,142 | $10.44 | 120 · 8.5×11 | Indep. | 26 | none |
| 25 | Beverly Clark | nostalgia puzzles | 3 · #7 Crossword | Remember When? Word Search (481) | 170,630 | $17.77 | 133 · 8.5×11 | Indep. | 168 | — |
| 26 | Designer Ink. | boomer crosswords | 3 · #3 Crossword | Baby Boomer Crossword Puzzles (753) | — | $16.40 | — | — | — | — |
| 27 | Coloring Book Kim | colouring adult/toddler | 3 · #55 Kids col. | Simple & Big for Toddler (7,938) | 4,494 | $9.99 | 102 · 8.5×11 | Indep. | 66 | dormant |
| 28 | Smart Little Owl | kids activity | 3 · #16 Dot to Dot (#1 UK) | Activity Book 3-4 (1,564) | — | $6.59 | 82 · — | Indep. | — | — |
| 29 | Lodi Publishing | kids search & find | 3 · #14 Dot to Dot | Explore and Find (568) | — | $7.99 | — | — | — | — |
| 30 | Special Art Learning | kids drawing | 3 · #15 Kids activity | How to Draw Everything (924) | — | $9.99 | — | — | — | — |
| 31 | Mickey MacIntyre | kids activity | 3 · #51 Dot to Dot | Really Fun Activity Book 7-9 (1,671) | — | $9.99 | — | — | — | — |
| 32 | Kim Mansamer | mandala colouring | 3 · #65 Flowers col. | Relaxing Mandala Patterns (1,165) | — | $9.99 | — | — | — | — |
| 33 | Sharpness Ink | easy crosswords | 3 · #24 Crossword | Easy Crossword… Seniors (346) | — | $12.88 | — | — | — | — |
| 34 | BJB Publishing | bold & easy | 3 · #20 Mazes | Coloring Book for Adults Relaxation (2,189) | — | $7.85 | — | — | — | — |
| 35 | Kytefox Publishing | colouring, word search | 2 · #10 Mandala col. | Stress Relief (4,580) | 2,566 | $9.82 | 106 · 8.5×11 | Indep. | 65 | none |
| 36 | Martin Littlewolf | large-print word search | 2 · #11 Word Search | Big Book of Large Print Word Search (3,560) | — | $5.99 | — | — | — | — |
| 37 | Jennifer L. Trace | kids dot-to-dot | 2 · #18 Mazes | Dot To Dot Books 4-8 (2,833) | — | $10.97 | — | — | — | — |
| 38 | Coloring Book Cafe | cozy colouring | 2 · #17 Art Therapy | Tiny Gardens (1,606) | — | $9.99 | — | — (Swedish licence: Legind) | — | — |
| 39 | Activity Bandits | kids travel activity | 2 · #30 Mazes | Airplane Activity Book 4-8 (950) | — | $7.99 | — | — | — | — |
| 40 | Little Bigfoot | kids handwriting | 2 · #3 Handwriting | Print Handwriting 8-12 (584) | — | $7.99 | — | — | — | — |
| 41 | LogicKids Publishing | kids sudoku | 2 · #25 Sudoku | Sudoku for Kids 6-8 (454) | — | $6.99 | — | — | — | — |
| 42 | Made Easy Press | dot-marker | 2 · #76 Dot to Dot | Easter Dot Marker (269) | — | $9.99 | — | — | — | — |
| 43 | Pink Stylish Press | swear-word colouring | 1 · #7 Humor col. | Live, Laugh, F*** Off (6,927) | 1,922 | $9.59 | 86 · 8.5×11 | Indep. | 252 | none |
| 44 | Honey Badger Coloring | swear-word colouring | 1 · #55 Art Therapy | A Swear Word Coloring Book (18,711) | 86,904 | $7.99 | 108 · 8.5×8.5 | Honey Badger | 423 | IG 1.5K |
| 45 | Anastasia Anemone | fantasy colouring | 1 · #3 Fantasy col. | Fairyland (2,252) | 2,103 | $9.99 | 104 · 8.5×11 | Indep. | 113 | IG 1.3K |
| 46 | Sujatha Lalgudi | cursive workbook | 1 · #7 Handwriting | Cursive Handwriting Workbook (15,146) | 3,307 | $9.99 | 108 · — | Indep. | — | — |
| 47 | Khaula Mubasher | handwriting | 1 · #4 Handwriting | All-in-One Print Handwriting Workbook (1,773) | 2,434 | $11.18 | 152 · — | Indep. | — | — |
| 48 | YOURnotes Publishing | mindfulness colouring | 1 · #1 Mandala col. | Mindfulness Coloring Book (5,203) | — | $10.99 | — | — (sponsored seen) | — | — |
| 49 | Orion Puzzling | seasonal word search | 1 · #10 Word Search | Christmas Word Search Large Print (331) | 768 | $6.99 | 107 · — | Indep. | — | — |
| 50 | Southern Lotus | bold & easy | 1 · #54 Mandala col. | Minimal Art (350) | 19,152 | — | 98 · — | Indep. | — | — |
| 51 | Create Calm (Rocket Pants Pty) | mindfulness puzzles | 7 · #15 Math Games | Mindfulness Word Search (188) | 14,802 | $9.99 | 132 · 8.5×11 | Rocket Pants Pty Ltd | 385 | none |
| 52 | Still and Slow | monochrome colouring | 1 · #22 Adult col. | Still & Slow (178) | — | $24.90 | 35 illus. · pocket | — | — | shop, TT 3.3K |

Contrast rows (not small publishers, but they set the shelf): Publications International Ltd. ("Brain Games", 67
titles on the lists, #1 in several), New Seasons "Color & Frame" (#53 overall, 37-book series, spiral), Workman,
Highlights, Wonder House Books (India), Murdle (Griffin), CGP (UK workbooks), Nikoli/Kumon/Gakken (Japan).
