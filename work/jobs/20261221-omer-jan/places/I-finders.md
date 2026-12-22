# I. How the paid product finders work, and what ours needs

Measured and read 2026-12-22. Grades as in the brief: MEASURED, RECORD, OWN NUMBERS, SAID, VENDOR. "Infer" marks my own conclusion. Raw pages: `~/.local/share/dxb/factory-evidence-20261222/I/p/`, searches `~/.local/share/dxb/factory-evidence-20261222/I/s/`, data and scripts `~/.local/share/dxb/factory-evidence-20261222/I/d/`, `~/.local/share/dxb/factory-evidence-20261222/I/*.py`. /tmp does not last.

## 0. Short answer
1. **No finder sees a sale.** Three machines stand behind all of them: (a) read a public "sold" counter daily and subtract yesterday; (b) copy the ad libraries, and turn EU reach into money with a flat price; (c) guess shop revenue as visits x conversion rate x price. (a) is useful, (b) is useful as days running, (c) is close to worthless.
2. **Their one real asset is time:** stored daily counts. For TikTok Shop we cannot rebuild the past, and their contracts forbid copying it in bulk.
3. **For Amazon the past can be had lawfully:** Keepa, EUR 49 a month net, with a contract that expressly permits storing the data and training models on it.
4. **Two free sources the finders' sales pages do not mention, and I had not seen in our papers:** Google Merchant Center's Popular Products (most-bought goods by country, weekly, 2 years back, **Germany, UAE and Saudi Arabia included**) and Google's ad archive as a free daily file (EEA, Türkiye, Brazil, dates back to March 2023).
5. Recommendation: **build, plus Keepa. No Kalodata, FastMoss, Minea or TrendTrack subscription now.** About EUR 49 a month.
6. Nothing found supports a promised 80 % hit rate. Best measured set in F: 78 % (62-88), still on sale, not profit, chosen after seeing the data.

## 1. The products taken apart

### Data source and method
| Tool | Where data comes from | Refresh | How sales are made | Score / formula |
|---|---|---|---|---|
| **Kalodata** | "publicly available TikTok Shop data"; Amazon and Shopee too (VENDOR, homepage FAQ) | not stated | "model estimates based on public information, not actual transaction data" | rankings by estimated revenue; no published formula |
| **FastMoss** | public TikTok Shop signals: LIVE sales, views, likes, comments (VENDOR) | "every hour" (developer page); a user guide says about 24 h, slow goods later (SAID) | LIVE: change of sold count during the session x price, shared with other channels by weight. **Video: creator's revenue per 1,000 views** (VENDOR, its blog citing its user guide) | growth rate, "popularity score", no formula |
| **EchoTik** | own collection, plus live TikTok pages through its API | product list "T+1"; other tables "offline, with delay" (API docs) | period increase of the sold count (`total_sale_cnt` in rank list) | `sales_trend_flag`: 7-day flat, up, down; `is_hot`; no formula |
| **Charm** (stronger, for enterprises) | daily crawl of "every product and video", in priority tiers | daily | difference of daily units sold; machine learning splits sales over videos, live, shop tab; back-tested against real sales, error not published (VENDOR) | Growth and Success score |
| **Dropship.io** | Shopify shops, TikTok Shop, Meta library | daily | TikTok: yesterday's total minus today's, x average variant price, returns adjusted. Shopify: method not disclosed | flags an estimate when revenue per unit is over 3 x price |
| **WinningHunter** | ads collected daily; traffic from Similarweb (own homepage) | daily | **visits x conversion rate x average price** (its own blog) | Ad score from spend, days running, scaling: Testing / Scaling / Winning |
| **Trendtrack** | Meta, TikTok, Google libraries, shops, mails | "under 24h" | sales tracker; `unitsSold` "a floor" | **estimated spend = EU reach x 9 / 1000**, EUR 9 CPM by default (API docs). Docs: "winners typically stay live > 14 days" |
| **Minea** | Facebook, TikTok, Pinterest ads | reviewers say 8 h, 3 h and "8x daily": they contradict each other | none found on its own pages | Success Radar 0-100 from "25 metrics": reviewers only, ORPHAN |
| **PiPiADS** | TikTok and Facebook ads | "100K new ad data daily" (VENDOR) | none; an ad archive | none published |
| **Sell The Trend** | AliExpress orders, shops, ads (VENDOR) | not found | supplier's order counts over 7, 14, 30 days | "26 factors": third party only, ORPHAN |

- Charm is Kalodata's "exclusive enterprise distribution partner": two brands, one dataset (reported by ecomtoolbench.com from Charm's page; Kalodata's own terms name Charm).
- Trendtrack and a rival card showed identical visit figures to the single visit (1,805,616 and 192,951): both are Similarweb (OWN NUMBERS of budgetadspy.com, itself a VENDOR). Infer: buying two shop tools buys one guess twice.

### History, price, programs, licence
| Tool | Records go back | Price a month | Interface | Licence for the data |
|---|---|---|---|---|
| Kalodata | "2,000+ days"; Starter 90, Professional 180 (reported) | $59.90 / $119.90 (its own blog, US) | API: $0.01 a detail; $0.01 per 100 ranking rows; exports $0.001 a row. Rank by month or spans up to 31 days, 15 countries with Germany (read in its published client code) | **Unusable for us without written consent**: terms section 14 below |
| FastMoss | 1,500+ days on MCP and Ultimate; 90 / 180 below | US $49 / 89 / 139 (first month less); EU page EUR 76 Pro, 118 Ultimate | MCP $19 / 59 / 129 for 500 / 1,800 / 5,000 credits; API $0.01 per 10 rows; 3-day trial | no bulk download or copying, no sharing, confidential |
| EchoTik | API "up to 1,000 days"; product trend at most 180 days; plans 30 / 90 / all | $13.90 / 29 / 57 | API, MCP, 100 free test calls. Same tables through KeyAPI: $59 for 10,000 credits | copying, redistribution and commercial resale barred; use "within authorisation". Mildest of the four, but vague |
| Dropship.io | "Since" date per shop | $39 / 59 / 99 | none found | not found |
| WinningHunter | not found | $30 / 49 / 150, billed yearly | MCP reported by third parties | terms page 404 |
| Trendtrack | **shop sales history starts 18 Sep 2026** (its API docs) | about $49 / 89 / 159 (third party) | API and MCP; shop row 4 credits, ad 1.5; 10,000 credits | no bulk extraction, no competing database, no AI model |
| Minea | not found | $49 / 99 / 199 | none found by ad-radar.dev | not found |
| PiPiADS | not found | $49 / 99 listed | API and MCP package, 73 tools | not found |
| Sell The Trend | not found | $49.97 / 99.97 | none found | not found |

**Kalodata, terms of service section 14** (read today, `p/kalo-tos.txt`): use only inside the country of the head office (14.1); no combining of countries (14.2); no database or warehouse (14.3-14.5); **no use in "any artificial intelligence ... including large language models", prompts included** (14.6), unless in a Charm enterprise contract or with written consent. Its homepage sells an AI skill all the same; the terms do not say whether the API is exempt.

## 2. How accurate are they?
**No independent audit against real sales was found for any TikTok Shop or Shopify finder.** What exists:

| Test | Result | Grade |
|---|---|---|
| Kalodata against TikTok's own Top 200, 10 countries, 9-15 Nov 2026 | Kalodata had 57.5 % of the real top 200, FastMoss 44.2 %. Right revenue band: 39.6 % and 29.4 % of positions. Within 5 places: 11.2 % and 7.0 % | VENDOR (Kalodata's own test); no European country in it |
| Infer from the same table | once a product is in both lists the two are equal: 69 % and 67 % in the right band. The difference is coverage, not the estimate | ARITHMETIC |
| FastMoss, 182 US products | median gap 0.7 % between its count and the count TikTok shows | VENDOR. It proves copying, not sales |
| Shop revenue, PPSPY against Trendtrack, same shops, Nov 2026 | **317 times and 284 times apart** ($80.9K against $23M) | OWN NUMBERS of a VENDOR |
| "25-40 % gap over five weeks" (SellersStacked), "12 %", "15-40 %" | origin not reachable or absent | ORPHAN, not used |
| ShopHunter "95 %" on a friend's shop | one shop, one day, a reseller of tool access | SAID |
| WinningHunter's review of Kalodata: accuracy 5/10 | competitor's opinion | VENDOR |
| **Amazon's own badge**, sellers comparing with their orders | 6K+ shown as 3K+; about 1,000 as 400+; 120-170 as 50; "more than twice" 300+ | OWN NUMBERS, few complaints |
| Sales rank turned into units, about 900,000 badges | within 2x of the badge 73.5 % of the time | OWN NUMBERS of a VENDOR |
| A model with full sales data of TikTok videos, tested on later weeks | AUC 0.711: better than chance, far from sure | OWN NUMBERS, retrospective |

So: trust order and direction, never an amount. Correction for F: treat Amazon's badge as a floor, often near half.

## 3. The stored years

### Tried for real today
**A. Internet Archive, Amazon.de best sellers (free) - WORKS.** Kitchen list, one capture a month: 36 usable months, January 2021 to July 2024, 50 goods each (30 in the last), 602 different goods; I stopped there. Rows:

`B00VF9BJBE Jura Claris filter: 2021-01 rank 1 EUR 33.41; 2021-02 rank 2 32.90; 2021-10 rank 35 36.50; 2022-01 rank 1 33.99`

What it already teaches (MEASURED; one category, one capture a month):
| Product on the list this month | Still there next month |
|---|---|
| not there last month | 138/448 = **31 %** |
| there last month, not the month before | 65/128 = 51 % |
| there three months running | 237/324 = **73 %** |
| any | 728/1,410 = 52 %; twelve months later 227/1,050 = 22 % |

**A newcomer on a best-seller list is gone next month two times out of three.** "This product is a hit" is weak by itself. Garden: 72 capture days in 38 months. Archive searches are slow and sometimes answer 504. Shop catalogues there: one query, 504, not proven. Common Crawl: index answers and holds Shopify pages, but its catalogue query timed out.

**B. Google's ad archive as a file (free) - WORKS, no login.** `storage.googleapis.com/ads-transparency-center`, 5,000 files, 684 GB, renewed today 17:44. One row: `De Hypothekers Associatie B.V., VIDEO, NL, first shown 2026-02-02, last 2026-03-01, 80,000-90,000 times, YouTube / Shopping / Search apart`.
- Fields: advertiser, country, first and last day, impressions band per surface **including Shopping**, topic. **No landing page and no product name:** it tells who keeps paying, not for what.
- Two of 5,000 files read whole: 885 ads for product topics begun in Germany 22 Jan-22 Apr 2026. 73 % ran 14+ days, 59 % 30+, 44 % 90+, 34 % 180+. In F, Meta: 35 % and 18.5 % for 14+ and 30+ days. **So the 14-day rule from Meta must not be carried to Google.** The two files differ in make-up; not a proven random sample.
- One file took 9 s; the whole about 10 h on one line (ARITHMETIC). BigQuery holds the same table; its free monthly amount and the size of a query are UNVERIFIED.

**C. Free TikTok Shop samples (Hugging Face, `tikultra/tiktok-shop-products`) - open, weak.** 3,500 goods, 2-13 Dec 2026. Germany: 247 goods, 154 with any sale; monthly sales 0 for every one. Best German row: `Kurkuma body oil, EUR 9.31, 4,976 sold`. Licence CC BY-NC: **not for business.** A snapshot, not a history. `everyinfra` has a CC BY sample of 2,410 rows. A Kaggle set of "100,000 transactions, 180 features" states no source; not opened, not usable as evidence.

### What else exists
| Source | Holds | Dates, countries | Cost | Licence |
|---|---|---|---|---|
| **Keepa API** | price, sales rank, "bought in past month" with its history, page views since Nov 2026, best-seller lists **by past month** | since about 2011 (third party); 11 Amazons: DE UK FR IT ES US CA JP IN MX BR. **No Gulf** | EUR 49 net, 20 tokens a minute = 864,000 in 30 days | its terms of 27 Aug 2026, section 18: store, process, **train own models: allowed**; no passing on. **Other companies of the group count as third parties.** After cancelling, stop using it as a source within 60 days |
| **Google Merchant Center, Popular Products** | rank of goods and brands, price range, demand class | weekly and monthly, **2 years back**; 36 countries with DE, AT, FR, IT, ES, PL, UK, US, TR, **AE, SA** | free, needs a verified shop | own internal use; not pooled across businesses. When a new account sees it: UNVERIFIED |
| Amazon Reviews 2023 (academic) | 571M reviews, 48M goods, May 1996-Sep 2023 | mostly amazon.com | free, 377 GB seen for the raw folder | authors say they cannot give a licence: **do not use for business** |
| Ready-made TikTok lists | datasets.lat: 15,309 US goods, one day | US | $499 | internal use; one day is not history |

### What one month of calls would bring (ARITHMETIC from their price pages)
| Purchase | Brings |
|---|---|
| FastMoss API | Germany, weekly top 500 since TikTok Shop opened there (about 90 weeks): 45,000 rows, **$45**. Six countries, two years: $312 |
| FastMoss MCP Max, $129 | 50,000 ranking rows, about the same German history |
| Kalodata API | 15 countries, 24 months, top 1,000 a month: 360,000 rows, **about $36** |
| KeyAPI / EchoTik, $59 | 100,000 ranking rows; Germany's 90 weeks need 4,500 of 10,000 credits |
| **Keepa, EUR 49** | five countries x 30 categories x 24 past months of best-seller lists (180,000 tokens) **and** the full history of about 680,000 products |

The first three are astonishingly cheap and **contractually closed**: FastMoss bars bulk copying, Kalodata bars database, several countries and AI. Whether the depth offered by monthly lists really reaches 24 months is stated for none of them; try it with one call. If the German TikTok history is wanted later: ask for written consent first (one mail, his approval). It covers TikTok goods only, and F found a crowd to be a reason to stay out.

## 4. Our own daily record
### Signals tried today
| Source | Result |
|---|---|
| Amazon.ae search | opens, badges read: `300+ bought, AED 35.99`; `600+, AED 25.17` |
| Amazon.sa best sellers | opens, ranked, prices in SAR |
| noon.com (UAE) | opens: rank label ("#1 in Facial Tissues") 54 times, "Selling out fast" 32 times on one page. No counts |
| TikTok Commercial Content Library | opens without login; two loads gave "Total ads: 0" without a search being run; the stealth browser met a picture puzzle. Stopped, not solved. Its API is open to "the public and researchers" by application, answer in about 2 working days; third parties disagree whether business use passes |
| Google Ads Transparency Center | website gave only its frame; the bulk file above replaces it |
| TikTok Shop product pages, DE and US | puzzle on both. **So the one counter that all TikTok finders live on is not lawfully open to us by page reading.** TikTok's affiliate API returns units sold, but reportedly not in the UK and EU |
| Allegro, Etsy, idealo list, AliExpress | refused, refused, dead address, page without counts. Not pursued |
| Official interfaces with counts, not tried (account needed) | eBay Browse: `estimatedSoldQuantity`, 5,000 calls a day; AliExpress affiliate: `lastest_volume` |

### Smallest first version
| Source | What | How much a day | Pace |
|---|---|---|---|
| Keepa | best sellers DE UK FR IT ES, 30 categories; then product histories | 150 lists = 7,500 of 28,800 tokens; about 15,000 products | its own meter |
| Amazon.ae, Amazon.sa | best-seller pages, 20 categories each | 40 pages | one page each 20-30 s |
| noon AE | 20 category pages | 20 | same |
| 300 watched own-name shops | catalogue and best-seller order | 600 pages | one request to a shop each 10 s, shops in rotation |
| Google Trends | 12 months for the shortlist only | 20 words | slow, hidden browser |
| Meta library | is this shop still advertising this product | shortlist only, 30 lookups; safe number UNKNOWN | F's throttle came at about 16 minutes |
| Google ad file | days running of watched advertisers | once a week | — |
| Merchant Center | popular goods DE, AE, SA and others | weekly, once the shop exists | — |

**One table, one line per product, place and day:** `day · place · country · product id · shop · title · category · price · currency · rank · sold badge (floor) · badge window · reviews · in stock · first seen · ad first day · ad last day · picture fingerprint · source address · read OK / failed`. Two rules: a failed read is written as failed, never as zero (F lost 77 results to that); badges stay raw, estimates go in another column.

- **Runs:** one a night, a weekly one on Sunday. **Storage** (estimate): 25,000-30,000 lines a day, about 2 GB a year without pictures. **Machine:** the existing one.
- **What breaks:** page layouts, silent throttling, 429, Amazon's layout per country, shops renaming goods. Guard: every run reads three known goods; if they fail, the run is void.

**From which day is our own record useful?**
- *Day 1:* Keepa and the archives bring years; ad libraries carry the start date in each ad.
- *Day 14:* our own proof that an ad and its product are still there (F's strongest signal).
- *Day 30:* first true movement of ranks and badges in the Gulf, where nobody sells us history.
- *Day 60-90:* newcomer separated from stayer (31 % against 73 %).
- *Day 365:* seasons in the Gulf.

### As good or better: where, where not
Better: several markets joined; margin, supplier, twin on Amazon and halal check behind each find; our own results feed back; no crowd reading the same list. Equal: Amazon, Meta shortlist. **Worse, and it will stay so:** TikTok Shop units, creators, video sales. For commission goods TikTok's own affiliate market inside the app shows the seller's commission and is free; what counts it shows a German account I did not see.

## 5. Recommendation, piece by piece
| Piece | Do | Monthly |
|---|---|---|
| Amazon Europe and US, history included | **buy Keepa** API, one plan, contract in the name of the company that uses it; load the past in month one | EUR 49 net |
| Most-bought goods by country, Gulf included | **free**: open Merchant Center with the shop (already planned for free listings) | 0 |
| Gulf daily record, watched shops, one table | **build** | 0 beyond the machine |
| Who keeps advertising | **build**: Meta shortlist slowly; Google file weekly | 0 |
| Shop revenue estimates | **neither** | 0 |
| TikTok Shop numbers | **not now**. Trigger: the commission account exists and TikTok's own list proves too thin. Then one month of EchoTik through KeyAPI ($59) after its answer on storage; FastMoss second. Kalodata only with a written AI and multi-country consent | 0 now |
| Minea, WinningHunter, Trendtrack, Dropship.io, PiPiADS, Sell The Trend | **do not buy**: their inputs are the libraries and shop pages we read, plus a guess | 0 |
| **Total** | | **EUR 49 net**, a purchase, so his approval |

**First proof before trusting it:** take Keepa's past, choose with our rules as of January 2026, look at what those goods did until December. That tests the finder on a new sample without waiting and without Meta. No finder's own test did this in public.

**His "we certainly do not lose":** the finder raises the odds; the customer-pays-first shop, no stock and unpaid posts are what caps the loss.

## 6. Not done, failed, unverified
- **Job adverts and founders' interviews:** one round of searches each, nothing usable on methods. Kalodata's founders come from ByteDance, Alibaba, Lazada (partner page, SAID).
- **Changelogs:** only Keepa's was seen. **Page code:** only Kalodata's published client was read; PiPiADS's was fetched, not studied. The REA tool was not needed: no shipped program was the question. Of its guide I read the first 14 of 23 KB.
- Login-only, left alone: Kalodata plan page, FastMoss product numbers, EchoTik API price.
- Keepa's price: four third parties agree, two dated Oct and 10 Dec 2026; its own price page is not readable without a browser session. How far back its month lists go: UNVERIFIED.
- Google's page says the rank follows how often people buy and, in another line, how often they search; its API text says "estimated units sold".
- WinningHunter's, Dropship.io's, Minea's and KeyAPI's terms: addresses dead or not found.
- Read whole: Dropship.io's two help pages, FastMoss developer terms and price page, Kalodata price page and section 14, EchoTik's rank and trend pages, Charm's method, Google's dataset notes. All other pages: searched for the point.
- Meta's library was not touched.
- The law of copying public pages in Germany was only skimmed: the federal court (I ZR 224/12, 2014) did not call reading free pages unfair by itself; taking a substantial part of a database remains a risk. Reported from summaries, not the judgment.
