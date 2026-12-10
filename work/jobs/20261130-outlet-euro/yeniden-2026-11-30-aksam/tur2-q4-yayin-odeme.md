# Q4, round 2: publishing everywhere, synced stock count, payment links

Your two corrections are applied. Each product has thousands of units, so the stock count syncs everywhere and an item leaves a channel only at zero. No platform is judged on single- versus multi-quantity.

REPORT.md was not written. The harness blocks subagents from writing report files, so the full text is below.

The biggest correction: Stripe lists unauthorised brand-name sales as **prohibited**, not restricted. On review, Stripe and Shopify Payments ask for a written brand letter, which the CEO does not want to provide. Telr and Tap ask for no brand paperwork at sign-up.

## 1) Confirmed / Corrected / Still one source

**Shopify as the one stock count: Confirmed that resellers run it. Also confirmed that the sync can lag or break.**
- Shopify's own help page says Marketplace Connect can set a fixed value, a buffer or a maximum quantity per eBay listing. For example, 5 in store with a buffer of 2 shows 3 on eBay. https://help.shopify.com/en/manual/online-sales-channels/marketplace-connect/products/manage/ebay
- reddit.com/r/shopify/comments/1xeyi45 (read in full): a seller with about 400 eBay.de listings plans to use Shopify "as source of truth".
  - He cites cases where the eBay listing came back live after a Shopify sale. He also cites Aug–Sep 2026 app reviews reporting oversells and sync taking days.
  - One reply says sold items are removed "pretty efficiently", but only when every item has a SKU. Another says to test with cheap items before relying on it.
- Shopify Community threads say the same:
  - "Marketplace Connect not syncing inventory": community.shopify.com/t/406378 and /t/311671.
  - Sync delays of "up to an hour": /t/306835.
  - Sold-out items getting re-listed: apps.shopify.com/reviews/2124052.
- **Still one source:** one app review says eBay caps a listing at 99/100 units and Shopify support raised the cap.
- Sellbrite's Shopify app reviews (apps.shopify.com/sellbrite/reviews):
  - It let Amazon oversell for over a month (May 2025).
  - It kept showing stock on items that were at 0 in Shopify.
  - Other reviews call it "very fast".
- Linnworks' "updates within seconds" is only the vendor's own claim.
- **Conclusion:** the setup works if every variant has a SKU, each channel has a stock buffer, and an alarm warns when the sync fails.

**Meta "out of stock" complaints: Confirmed.** Round 1's single source is now three threads plus Meta's own documentation.
- reddit.com/r/FacebookAds/comments/1w22bth (comments read): the Shopify link to the Meta catalog had dropped. Every product showed out of stock for 2 days with no alert. A full resync takes "a few hours, up to 24".
- reddit.com/r/FacebookAds/comments/1y4aeqf (comments read):
  - Suggested causes: a sold-out size variant, the Shopify location not set to "fulfil online orders", or an old pixel or feed overwriting the count.
  - The fix was reinstalling the app, which dated from 2021.
- community.shopify.com/t/590214: a store with a single location saw quantity 0 on Meta.
- Meta's documentation says the catalog value is the source of truth, a sale lowers it, and the item shows out of stock at 0. https://developers.facebook.com/documentation/ads-commerce/catalog/guides/inventory

**Stripe and brand goods: Corrected.**
- The paper says "restricted".
- Stripe's page lists "unauthorised sale of brand-name or designer products" under **Prohibited** businesses, next to counterfeits. https://stripe.com/legal/restricted-businesses

**Telr fees: Confirmed on its own page.** https://telr.com/pricing

| Plan (UAE) | Monthly sales | Monthly fee | Per sale |
|---|---|---|---|
| Startup | AED 0–9,999 | AED 249 | 0% |
| Entry | AED 10,000–24,999 | AED 199 | 2.45% + AED 1 |
| Small | AED 25,000–49,999 | AED 99 | 2.35% + AED 0.50 |
| Medium | AED 50,000+ | AED 0 | 2.25% + AED 0.50 |

- Foreign cards add 0.50%, and 5% VAT comes on top.
- **Wording fix for the paper:** the AED 249 fee applies only to the first tier, not every month.
- Older third-party pages show AED 349/149/99 at 2.69%/2.49%. Telr's live page wins.

**Tap fees: Still one source type.**
- Tap publishes no UAE rate card.
- The 2.75% + AED 1 figure appears only on third-party guides: ziina.com, checkoutflow.pages.dev, startupik.com.
- kredit.ae shows 2.8875% + AED 1.05. My reading, not stated there: that is the same rate with 5% VAT added.

**Gulf cash on delivery: Corrected.**
- Checkout.com's own MENA report: preference for cash on delivery fell from 41% (2020) to 20% (2023), and UAE use fell 53% since 2020. https://www.checkout.com/newsroom/checkout-coms-4th-annual-mena-report-finds-cash-on-delivery-usage-halved-amongst-maturing-digital-economy
- A breakdown citing Worldpay puts cash at 7% of UAE online payments in 2025.
- The paper's "UAE still 30–40%" (bimogroup) is not backed by these stronger sources.
- The Saudi "72% prefer cash on delivery" figure appears only on vendor blogs. I could not trace it to a survey.

**WhatsApp's own payments, countries: Partly confirmed.**
- India (UPI) and Brazil (Pix, links): every source agrees.
- Singapore: businesses only, cards and PayNow through Stripe (9to5mac 2023; sg.finance.yahoo.com).
- Mexico and Indonesia: "limited testing" per cm.com/en-sg/blog/whatsapp-payments.
- WhatsApp's own FAQ did not render this round. The paper's "own page says India, Brazil, Mexico, Indonesia" is therefore unverified.

**Telegram's full provider list: Still open.**
- core.telegram.org/bots/payments names only Stripe. It says "more than 20 providers", over 200 countries, and 0% commission.
- telegram.org/tos/third-party-payments names only Smart Glocal (Hong Kong, UK and US companies).
- A 2024 blog (blog.invitemember.com) lists Stripe, YooMoney, Sberbank, PSB, Tranzzo, Payme, CLICK, LiqPay, LeoGaming, Cascad, Portmone, Paymega, ECOMMPAY, PayMaster and Global Pay UZ.
- A GitHub reference (github.com/rossaddison/invoice) adds Cryptomus and **Telr**.
- The live list exists only inside BotFather (/mybots → Payments). That needs a signed-in Telegram, which the brief forbids.

## 2) Freeze counts, and the paperwork each provider asks for

Only distinct people who sell branded goods and were frozen or asked about the brand are counted. crowd.sh counted 0 because Reddit was blocking by then. I counted by hand from the threads I read.

| Provider | Branded-goods sellers frozen or asked (distinct people) | Paperwork asked of a branded-goods seller |
|---|---|---|
| **Stripe** | **4 people in 4 threads:** Dell/HP seller paused for brand authorisation (r/stripe o5tgfa); game reseller closed with a 120-day hold (1jh96ii); vintage Nike/Adidas store closed (1hjzgd8); "popular brand" seller asked for permission and stock source, then closed (1jqsazr). 3+ commenters say "not an authorised reseller → shut down every time". | At sign-up: nothing brand-specific seen. On review: a **written letter from the brand or an authorised distributor**; invoices alone were refused (1jqsazr). |
| **Shopify Payments (runs on Stripe)** | **4–5 people in 3 Community threads:** comic seller, plus one commenter's client store and another's several clients (/t/62069); Japanese vintage designer reseller closed: "selling goods that designers authorize is prohibited" (/t/247321); Jake007k (/t/235748). | On review: "written authorization from all brand(s)" **plus** supplier invoices. Distributor invoices were judged not enough. |
| **PayPal** | **1 person on Reddit:** shoe seller asked for vendor/supplier info (r/paypal 12dh8ic). Plus 1 off Reddit: a designer-resale partnership limited (moneysavingexpert forum). | On review: **supplier invoices with contact details** (PayPal's limitations page). No brand letter seen. |
| **Airwallex** | **0 branded cases.** 1 unexplained 180-day freeze (r/PaymentProcessing 1t02r7f). | Its rules ban "counterfeit or unauthorised goods". On review: invoices and source of funds (offshorecorptalk.com, 2026). |
| **Telr** | 0 found | At sign-up: trade licence, passport and visa, company articles, bank proof. **No brand or invoice item.** https://telr.com/documents-checklist |
| **Tap** | 0 found | At sign-up: licence, IDs, bank proof, a live site. "Additional documents based on risk/activity" are not named. |
| Checkout.com, Adyen, Network International | 0 found; not measured | Not public; priced and approved by risk category. |

**Ranked by least paperwork, as measured:**
1. Telr and Tap: licence and ID only on paper; zero reports, but also little public discussion.
2. Airwallex: no brand clause on its eligibility page.
3. PayPal: supplier invoices, only on review.
4. Stripe and Shopify Payments: a brand letter on review, and brand sales listed as prohibited.

A zero for the Gulf providers means nothing was found. It does not prove they never ask.

## 3) Tools

| Tool | Result |
|---|---|
| WebSearch / WebFetch | Decisive. Gave Telr's tiers, Tap's and Telr's sign-up documents, the corrected Stripe wording, Meta's documentation, the Checkout.com cash-on-delivery report and the third-party Telegram lists. |
| sweep.sh ×3 (Stripe reseller freeze, multichannel oversell, PayPal sneaker holds) | Ran, but returned only generic material; evidence.py found 0 rows. |
| Reddit search (hidden.py) | About 40 threads found. |
| Reddit thread reading | opencli read 6 threads in full, then failed with "Failed to fetch"; fetch.py read 7 more; 2 were blocked. |
| crowd.sh | 0, because Reddit was blocking. People counted by hand instead. |
| X | Generic Stripe-closure posts (e.g. Perch AI, 29 Nov 2026); no branded case. |
| YouTube | Generic "Stripe frozen" guides only. |
| TikTok | Shopify–TikTok sync promotions only. |
| Facebook | Groups selling Stripe accounts; noise. |
| Instagram | 404, not signed in. |
| LinkedIn people-search | 1 call, irrelevant profiles. |
| Xiaohongshu | Empty. |
| Zhihu | Telegram-bot blog titles only; no provider list. |
| mcpx (Tavily) | Monthly limit reached. |
| camofox | Not used. The only walled page needed was the BotFather list, which requires a Telegram sign-in. |
| Exa | Not used, as ordered. |

Raw files are in `/tmp/claude-1000/-home-dxb-DxB-Global-OS/8c1c1850-8f07-4f7c-9d93-ee79715e65e4/scratchpad/oe2/q4/` (the `threads/` and `sweep-1` to `sweep-3` folders).