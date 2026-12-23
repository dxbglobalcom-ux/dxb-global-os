# S. The machine: which steps run without a hand, with what, at what cost (read 2026-12-23)
Marks: RECORD official page or law · VENDOR the seller's own words · SAID users · MEASURED by me tonight · ASSUMED. Links at the end; raw copies in `/tmp/yerler/S-data/`. EUR at ECB 22 Dec: 7.1692 CNY, 1.069 USD.

## 0. First ten lines
1. **Does it run by itself?** Own shop: **yes, once ONE thing is confirmed**: that our supplier's wallet pays an order without a click (proven by a documented call at CJ, not yet at the supplier I would choose). Market places: **yes for eBay and Coupang; Qoo10 except messages (no call found); Amazon except reading buyers' messages, which come only by e-mail** (a script can read that). Commission on TikTok: **yes, the shop link IS attached by script, for films and picture posts**, but one tap a post stays in the phone.
2. **By hand, minutes a week (ASSUMED at 15 seconds a post):** 14 for 8 TikTok posts a day, 35 for 20; 5 for his approval of the supplier's top-up; 15-60 for doubtful complaints and papers.
3. **Tools a month, without goods, freight, payment fee, tax adviser:** 0 orders about EUR 150 · 10 a day about EUR 290 · 50 a day about EUR 820 (sums in section 8). With only the own shop and five social accounts: about EUR 5-15.
4. **Three points that could break it:** (a) a supplier who promises "duty paid" and means it only for some countries; (b) TikTok's own posting interface is by invitation, so we begin through an approved service and depend on it; (c) stock running out: Amazon may stop the offers above 2.5 % cancelled orders, eBay judges above 2 % faults.
5. **Door to door, customs paid (his rule).** No supplier I found writes this for ALL our countries, and **fewer than ten pass**. In writing and with clean buyers' ratings: **HyperSKU** (EU duty and fee charged and paid on our behalf; lines to EU, UK, Switzerland, Australia, Saudi Arabia, Canada, USA) and **Portless** (85+ countries, "DDP is built into the model", but for our own stock). Two more wait for one written answer; six make or hold goods inside the country, where no customs exists. That makes ten usable, not ten that pass his rule everywhere. List in section 2.
6. **Warning that changes the plan:** Trustpilot has withdrawn the rating of **CJdropshipping, BuckyDrop, USAdrop, EPROLO, TeemDrop and Sup** "due to a breach of our guidelines" (MEASURED, six pages opened). CJ has the best interface of all, but its contract says "Users are responsible for any tariffs". It fails his rule.
7. **Import tax and sales tax are two taxes.** If we or our carrier owe the import VAT, the sale itself counts as made in Germany and we owe 19 % on it too (§ 3 para. 8 UStG, RECORD). The way out: **our own IOSS number**; then import is VAT-free (§ 5 para. 1 no. 7 UStG; Commission guidance 5 Oct 2026, 9.2.1), the supplier pays only EUR 3 + EUR 2, and we pay the VAT once, monthly.
8. **German stock without buying it (answer 8):** hyped small goods are NOT lying in Germany for single orders: CJ's German warehouse shows **5 goods**, all eyelash kits (MEASURED). Real German stock exists for home textiles, furniture, garden. TikTok accepts other people's warehouses in Germany: it publishes a list of 12.
9. **So a proven good goes:** first lot of 50-200 by air (about EUR 1.63 a piece, 7-12 days) into TikTok's own German warehouse (no minimum, EUR 4.13 an order all in). A good bought at EUR 5 and sold at EUR 30 leaves **EUR 10.3; 7.5 with 10 % and 6.0 with 15 % to outside film-makers**.
10. **Real pictures without touching a good:** the maker sends one piece to a studio in Shenzhen: film with hands EUR 139, written right to use, 3-7 days. **Ten goods: about EUR 1,460.** The shop: our own pages with Stripe's checkout, no shop system.

## The whole line, station by station
| Station | Tool | The exact call | Human part | Cost | Stop alarm |
|---|---|---|---|---|---|
| Find | our script + TokConnect, Keepa, TikTok ad library | `GET /v1/products/top`, `/v1/products/{id}/video-sales`; Keepa best sellers; `POST open.tiktokapis.com/v2/research/adlib/ad/query/` | none | EUR 95 | a source returns under half its usual rows |
| Reckon | our script | freight table + tax table + fees | none | 0 | margin under the gate: not listed |
| Order one real film | mail to maker and studio | none: mail and WeChat | 5-10 min a good | EUR 146 a good | film does not match the maker's pictures |
| Make films, pictures | our card, our models | own | a look at the finished sheet | see Q3 study | size check fails (section 3) |
| Publish TikTok with shop link | CreatOK first, later our own app | `POST /affiliate_creator/202607/videos` and `/photos` | one tap a post: "Disclose commercial content" | $0-39 | error 170001060-62 (quota), 170001014-15 (spam, risk): stop that account |
| Publish elsewhere | our script | Instagram `POST /{ig-id}/media` + `/media_publish`; YouTube `videos.insert`; Pinterest `POST /v5/pins`; Threads `/threads_publish` | app reviews once | 0 | two refusals in a row |
| Sell, own shop | our pages + Stripe Checkout | Checkout Session; webhook `checkout.session.completed` | none | 1.5 % + EUR 0.25 | paid order without supplier number after 30 min |
| Sell, market places | our script | section 5 | papers, letters from the place | EUR 39 Amazon | cancel rate 1.5 % |
| Order from supplier | HyperSKU | `POST /admin/orders/createOrderFromExternal`, `getOrdersStatus`, `/internationalLogisticsInfo/{storeOrderId}` | top-up of the wallet, his approval | 0 | wallet under 3 days of orders; price up 10 % |
| Ship, tracking | same; carrier's number | the place's shipment call | none | in the freight | no first scan after 3 days |
| Answer buyers | our AI | section 6 | doubtful cases | own model | unanswered for 12 hours |
| Returns | rule by value; return houses | Amazon, eBay, Coupang return calls | goods worth over EUR 25 | from EUR 1.65 | over 8 % on one good: good stops |

# 1. Publishing with the good attached
**In one sentence:** TikTok documents the call, for films and pictures, for a seller's official account, four marketing accounts and commission creators; what TikTok gives by invitation, approved services already sell.
- **The call (RECORD, updated 22 Dec 2026):** `POST open-api.tiktokglobalshop.com/affiliate_creator/202607/videos`: "Submit an uploaded video with a product anchor for the authorized creator". Fields `product_link_info.product_id`, `title` to 30 characters, `is_ai_generated`, `music_id`. Pictures: `/202607/photos`. Before it a check, 50 a day per account (`Create Video Precheck Task`).
- **For Germany? MEASURED on the page's own selector tonight:** a firm registered in Germany, target Germany: category "Shoppable Content" is offered, for both calls; registered in Lithuania: not, only for the UK. But "Obtain a platform invitation or approval" (App review, SV-INV-001), and other TikTok pages say affiliate interfaces are "not available in the UK and EU" (21 Sept) and creator collaboration for the EU "Not open" (25 Nov). **The pages contradict; our own app is stage two.** A seller's own app needs an account manager.
- **Now: CreatOK** (VENDOR: "Official TikTok Shop Partner", Germany, UK, USA and 21 more; official, marketing and creator accounts; film and photo; plan 30 days ahead). Free to 5 accounts, $10 to 10, $39 to 50. Its command-line tool publishes from a script at no charge; I read its text, did not run it. Same offer: SocialEcho; Trenz and Moras not checked. The price of it: an outside firm holds the key to our accounts; TikTok lets us withdraw it at any time.
- **The hand that stays:** "TikTok Shop's official API does not support commercial-disclosure fields ... enable disclosure in the TikTok app after publishing" (same tool's help). TikTok demands the setting. About 15 seconds a post.
- **Limits:** Germany 25 films, 50 picture posts a day per account. New commission creator in Germany: 500 followers there, 18 years, 30 days' trial with six films or ten orders (wyrld reading TikTok's policy of 3 Sept 2026).
- **A phone driven by our computer:** Android over USB with adb and uiautomator2, one line per country. TikTok word by word: "We strictly prohibit automation tools, scripts, or other tricks designed to bypass our systems" (guidelines). No sentence names posting by script. Use it at most for the disclosure tap; the interface carries the posts.
| Place | Good attached by script | The hand that remains |
|---|---|---|
| TikTok film, pictures | **yes**, through an approved service now | disclosure tap |
| Instagram | **half**: product tags by script (`product_tags`, 25 tagged posts a day) only for an approved Instagram shop; Lithuania has none, Germany beta (C) | link in the profile changed by hand; or a comment word answered by script: one private message within 7 days, official |
| Facebook Page | **yes** as link in the post; tags as Instagram | none |
| YouTube | **no** for tags: the interface has no field for them; own store only through listed systems (Shopify, Wix, Fourthwall ...) | film and description link by script; tagging in Studio by hand |
| Pinterest | **yes**: `link` on every pin; goods pins from the feed | one review for Standard access; before it pins are visible only to us |
| Threads | **yes**: link in the post, 250 posts a day | none |

# 2. The supplier: order, payment, door to door
**In one sentence:** single parcels with everything paid can be ordered by script, but "duty paid to every country" stands in nobody's published terms; two suppliers come close, and own IOSS and UK VAT numbers of ours do the rest.

### 2a. What door to door costs for 0.3 kg (MEASURED on a public reseller calculator of YunExpress line THPHR, updated 21 Dec 2026, selofy.com; tax column RECORD/MEASURED from H section 13)
| Country | Freight EUR | What the state still takes, billed to us | Days |
|---|---|---|---|
| Germany / France / Lithuania | 6.19 / 6.10 / 6.22 | **+ 5.00** (EUR 3 duty + EUR 2 fee per kind of good) + VAT by our IOSS | 6-10 |
| UK | 5.16 | 20 % VAT, paid by us with a UK number, never by the line | 6-10 |
| Switzerland | 7.95 | none under CHF 62 | 6-9 |
| Australia, main cities | 4.56 | none until A$75,000 a year | 7-12 |
| UAE | 6.00 | 5 % | 6-10 |
| Saudi Arabia | 8.72 | 15 % + RMB 34 | 8-12 |
| Japan / Korea | 4.46 (up to 0.5 kg) / 3.19 | personal import under the limit (O) | 6-8 |
| Canada | 6.11 | 18 % of the value | 7-9 |
| USA | 8.89 | duty 23-37.5 % (H), always due | 6-12 |
This line carries the mark "IOSS paid on behalf" and "claims accepted". It agrees with H's table within 11 %; H used another reseller.

### 2b. Who passes, who nearly passes, who does not
**Group A, goods from China, duty paid, single parcels**
| Supplier | In writing on customs | Countries shown | Solid? | Order, payment, parcel | Verdict |
|---|---|---|---|---|---|
| **HyperSKU** | EU duty and handling fee "appear as separate charges in the cost breakdown", with "refund, or top-up, based on actual customs outcomes" (help page, Oct 2026, VENDOR). Our IOSS number accepted; or its carrier's for +30 % of the goods price. "Not liable for packages seized" | lines active 21 Dec: 25 EU states on one line, UK, Switzerland, Australia, Saudi Arabia, Canada, USA; Japan, Middle East named without a line | 4.7 of 5, 282 reviews, not withdrawn (MEASURED); lost parcel: refund or new one | documented interface; access through the account manager; wallet exists; **automatic payment by call not shown**; own packing; PrestaShop, WooCommerce, TikTok Shop, Etsy links | **start here** |
| **Portless** | "customers in 85+ countries, and DDP is built into the model. Duty is paid per order" (VENDOR) | 85+, list not published | 4.2, 19 reviews. **Named users:** Hello Nancy (100,000 orders a month), Qlear, Cosara, NATPAT (50+ countries; NATPAT also writes on Trustpilot) | our own stock in Shenzhen; made for 1,000+ orders a month; price by quote | second, when a good sells 30 a day |
| **Dropship China Pro** | "You pay exactly what your quote says, with no surprise fees or duties later" | 150+ stated; USA, Canada, UK, Australia, Germany, France, Spain named | 4.8, 127 reviews | REST interface; private label; US stock | replacement for HyperSKU after its written answer |
| **SuperFulfill** | clearest text of all: "DDP is SuperFulfill's standard shipping model, not an add-on"; insurance inside $0.50 an order | 120+, "supported destinations" confirmed in the quote | **no buyer review at all** | our stock or its sourcing; from 10 orders a day at $99 | trial only after references |

**Group B, made or held inside the country: no customs at all**
| Supplier | Carries | Inside | Solid? | Script |
|---|---|---|---|---|
| Printful | our motifs on textiles, cups, posters | USA, Canada, Mexico, Latvia, Spain; partners Japan, Australia, Brazil. From elsewhere duty paid only to UK and Canada | 4.1, 8,072 | order + confirm call, wallet charged |
| Gelato | cards, posters, books, textiles | about 32 countries (third party) | 4.2, 3,590 | interface yes; customs text not found |
| Printify | same, network of printers | several | 4.4, 7,848 | not read |
| AW Dropship | gifts, scent, bath, home | UK stock; Slovakia for the EU; Spain | since 2017 in Europe; hardly rated (1 review) | token interface; **paid "from your balance first, then from a card you saved"**; invoice in our name; unmarked; TikTok Shop link |
| T.M. Textil, Dietzenbach | 900 home textiles, on stock | Germany | since 2007; no rating found | goods file; "blind", tracked, no minimum |
| Ownprint (D) | jewellery with text | EU, UK, USA | D | each order paid by hand: not by itself |

**Nearly pass: good ratings, but no sentence on duty found; one mail each closes it.** Dropshipman 4.9 (373) · FFOrder 4.8 (88) · NicheDropshipping 4.8 (72) · SourcinBox 4.7 (154) · Fulfillman 4.7 (127) · Wiio 4.5 (462). Wefulfil 4.8 (572) says the opposite: "No blanket tax, customs or route guarantee is implied."
**Out.** CJ, BuckyDrop, USAdrop, EPROLO, TeemDrop, Sup: rating withdrawn (line 6). Zendrop 4.6 (20,700): "doesn't ship DDP"; EU $5.90 duty an order. Fulfillmen: advises to declare "less than the Tax slab". NextSmartShip 3.4, ChinaDivision 3.4, Floship 3.1, SFC 1.8, BigBuy 2.8 (4,806). dropXL: "Order payment is not available via API".
**CJ also offers a "private-to-private" route under EUR 45. We are a firm: that would be a false declaration. Not used anywhere.**
**Two per country today:** EU: HyperSKU + Dropship China Pro (AW, Textil, printers for their goods) · UK: HyperSKU + AW · USA, Canada, Australia: HyperSKU + Dropship China Pro, printers · Switzerland, Saudi Arabia: HyperSKU + **gap** · UAE, Japan, Korea: **two gaps**; YunExpress sells the line (its "Middle East Registered DDP" covers UAE and Saudi Arabia, third party), any agent above can book it.
**Who successful sellers really work with:** only Portless could be proven by names. The two shops of over $4M a year in Q1 say "agent in China", no name. Film-makers who recommend one do it by paid link (Austin Rabin: Zendrop; Alex Robinson and Shopioso: TeemDrop). Five Reddit threads named no agent a seller praises.

### 2c. First question to each, in writing
- **HyperSKU:** "Please confirm per country (Germany, UK, Switzerland, Australia, UAE, Saudi Arabia, Japan, Korea, USA, Canada): do you or your carrier pay duty and import tax so that the customer pays nothing at the door, what does a 0.3 kg parcel cost with it, and can an order sent by interface be paid from the wallet without a click?"
- **Portless:** "Below how many orders a month do you take us, and which of these ten countries are duty paid?"
- **Dropship China Pro:** "Is 'no duties later' part of the contract for the EU after 1 November 2026, with our own IOSS number, and for which other countries?"
- **SuperFulfill:** "Name three clients in Europe we may ask." · **The six nearly passing:** HyperSKU's question.

### 2d. Money and daily ceiling
He approves a top-up, not an order. The wallet is the hard limit: it cannot spend what is not in it. On top our script refuses: over the limit per order, per good, per day, or a price 10 % above the reckoned one. CJ shows how it should look: `POST /shopping/order/createOrderV2` with `payType=2`: "balance payment", creates, confirms and pays; code 1604000 = balance too low; code 35 = cost above our own limit (RECORD, developers.cjdropshipping.com). AliExpress: `aliexpress.ds.order.create` with `try_to_pay`, "Please auth your account as DS Before set it true". 1688: `alibaba.trade.pay.protocolPay`, for a Chinese address only.
**Second way if the wallet needs a click:** one batch payment a day, one minute.
**For Amazon:** tracking number and carrier's name are required for each China parcel, two scans from EUR 10 (RECORD, G201817070); invoice in our name: HyperSKU not seen, ask.
**Returns:** CJ and SaleYee refuse a change of mind; HyperSKU's page names only lost, wrong and damaged goods, within 7 days of delivery. So the changed mind is ours: section 6.

# 3. Real pictures without touching a good
**In one sentence:** the maker sends one piece to a studio in Shenzhen, and the right to use the film commercially is given in writing.
| Who | Price | Days | Right | Grade |
|---|---|---|---|---|
| **Heshi, Shenzhen** (heshiphoto.com) | film with hand model CNY 1,000 = EUR 139; photo CNY 50-150; from 10 goods a volume price | 3-7 | "all projects: high-resolution originals + commercial licence" (Chinese page) | VENDOR |
| ShotModo | US$29 a good for pictures, any number; film by quote | by brief | not stated: ask | VENDOR |
| NOVASEA, Shenzhen | quote; shoots the inspected lot | - | "assigns the rights to you in writing", worldwide, all media | VENDOR |
| Importer Visuals / Prodography | film from $450 / $399 | - | page exists | VENDOR |
| CJ | asked in the account, answer in 2 working days; film "with copyright" only visible to us | - | yes | VENDOR |
| Agents' check photos | free to about CNY 5-15 a photo | same day | not written | VENDOR |
| QIMA | $419 a man-day | 2 | report, not advertising | VENDOR: too dear |
**Ten goods:** ten films EUR 1,395 + ten goods about EUR 65 with inland post = **EUR 1,460**; ask for the ten-piece price. Only goods that passed the finder get one. The brief to the studio is Q3's twelve shots, in one film.
**Suppliers' own pictures:** a photo in a shop is no licence. AliExpress gives none; BigBuy only while the paid pack runs (D); Ownprint while we are its merchant (D). Rule: a written "yes, for shop, market places and films, also altered by AI".
**Holding an AI scene to the truth:** (1) reference pictures only from the studio film; (2) one frame with a cup or a hand gives the size; a script measures good against hand in every AI frame and refuses more than 10 % difference; (3) colour distance to the reference; (4) a second model answers "same parts, same number, same writing?"; (5) at least three seconds of the real film in each piece; (6) label AI. Thresholds are mine.

# 4. The shop
| | Pages in 6 languages, 8 currencies | Needs | Payment | Verdict |
|---|---|---|---|---|
| **Own pages + Stripe Checkout** | what we build; one product file feeds pages, Google, Bing, Pinterest, Amazon | our Postgres and Node | cards, Apple Pay, iDEAL; PayPal and TWINT expressly also from a Lithuanian or German account (RECORD, docs.stripe.com) | **take** |
| Vendure 3.9 (18 Dec 2026) | channels with own currency, language, tax | Postgres; its job queue "persisted to the database ... good default for small to medium"; free under GPLv3 | Stripe, Mollie, Braintree parts | **the way back if carts, vouchers, clerks grow** |
| Medusa 2.25 | translations stable since 13 Nov 2026; region prices, tax-inclusive | Redis "highly recommended" for four production parts: against our STACK | Stripe built in | no |
| Saleor | good | Redis as task broker, Celery | app | no |
| WooCommerce | by plugins, some paid | PHP 8.3 + MySQL: a second world; 1,582 open issues | plugins | no |
| PrestaShop | built in | PHP, MySQL; 2,522 open issues | modules | no |
**Recommendation.** Build our own pages on the product file we need anyway for the market places, and let Stripe's checkout take the money. A shop system would be a second truth about stock, price and order beside ours, and the two best ones want what our house forbids. If one day clerks, vouchers and returns desks are wanted, Vendure goes behind the same pages without changing them.
- **Klarna and interest:** Stripe's Klarna shows "Pay in full", "Pay in 3" and "Financing ... which might include interest"; I found no switch for "pay now only", and a plugin's support says it cannot be split. **Leave Klarna out**; iDEAL, PayPal and cards cover it; PayPal's own pay-later offer has to be switched off; whether Stripe allows it: not checked.
- **Taxes:** a table per country in our file (OSS in the EU, IOSS under EUR 150, UK number, H). EUR 3 + 2 is ours, inside the price.
- **By law:** a button "Vertrag widerrufen" in the shop (§ 356a BGB, RECORD).
- **Goods file:** Google's, Bing's and Pinterest's forms are one table with other headings. Hand-over to section 2: paid webhook, limit check, order call, number back, mail.
- **Cost:** 0 a month; 1.5 % + EUR 0.25 for EU cards, 2.5 % + 0.25 UK cards.

# 5. Market places by script
| | List with variants | Price, stock | Orders, tracking | Messages | Returns | Needed first |
|---|---|---|---|---|---|---|
| **Amazon** | `putListingsItem` | same / patch | Orders 2026-01-01, confirm shipment | **no call returns what a buyer wrote** (developers' forum, Oct 2026; model read by AMZLogic 26 Nov). Way: the copy by e-mail, read and answered by our script. New rules-engine: Messaging Automations, 28 Oct 2026 | report `GET_FLAT_FILE_RETURNS_DATA_BY_RETURN_DATE`; approval in Return Settings | Professional account; "Private Developer" profile, Amazon opens a case, no days stated; extra questions for the restricted role that shows addresses |
| **eBay** | `createOrReplaceInventoryItemGroup` | Inventory | Fulfillment `createShippingFulfillment` | **Message API** `sendMessage`, `getConversations` (since 3 Nov 2025) | Post-Order | developer keys, own |
| **Coupang** | product creation | yes | yes | `POST .../onlineInquiries/{id}/replies` | list, confirm receipt, approve | key "only to accounts that are actively engaged in sales" |
| **Qoo10** | `ItemsBasic.SetNewGoods`; options and long text by further calls or by hand | `ItemsOrder.SetGoodsPriceQty` | order and claim calls in the guide | not found | claim calls | key per seller |
- **Human language:** Japanese and Korean product texts once per good by a second model of another maker, and ten goods read by a native at the start; no place demands a human.
- **Out of stock:** Amazon: cancel rate "above 2.5 % may result in deactivation". eBay: a cancellation for lack of stock is a fault; more than 2 % = below standard. Qoo10: sales stop when old orders are under 95 % shipped (O). So stock is read before every price push, one piece is shown for every five at the supplier, and the good is taken down first, asked later.
- **A trap:** a GTIN exemption approved by hand has been refused through the interface (open GitHub issue 5311, July 2026). Buy real GTINs for our own goods.

# 6. Answers and returns
**In one sentence:** the AI answers everything with an order number and a rule behind it; cheap goods are refunded without return.
- **Hours:** Amazon: average under 12 hours counts, return requests within 24 (reading of the German help, 9 Dec 2026). Coupang 24 hours, Korean (O). eBay: no hour found. In the buyer's language everywhere.
- **What the AI may do alone:** where is my parcel, change before shipping, faulty with photo up to EUR 25: refund. To a human: injury, lawyer, press, over EUR 25, third claim of one buyer.
- **Amazon, goods sent from outside Germany (RECORD, since 11 Aug 2025):** over EUR 25 within three days one of: German return address with label, international prepaid label, or refund without return; else Amazon refunds at our cost. To EUR 25 it refunds without return by itself (truebooks, Nov 2026).
| Return address | Who, price | Grade |
|---|---|---|
| Germany | returned.online: EUR 31.50 set-up + 31.50 a month, 1.65 a return, 2.29 with photo · CIRBOXA near Hamburg from 1.50 · SendAgents EUR 1 + 0.50 a piece, no base fee | VENDOR |
| UK | Warehouse Address: GBP 17.99 or 34.99 a month (12 returns); disposal 2.99 | VENDOR |
| Australia | Returns Wharf from A$2 a piece, no base fee; goods stay there | VENDOR, one-person firm |
| Switzerland, UAE, Japan, Australia | **Ezi Returns**, one firm with addresses in 19 countries and Japan; these four in its dearest class, price not shown | VENDOR |
| Japan | Shin Nichiwa Logistics, Osaka: receives, checks, resells, destroys; price on request | VENDOR |
- **A good of EUR 5:** return costs label 4-7 + house 1.65-3 + a second parcel: always more than the good. **Refund without return up to about EUR 12 of purchase price**; above it a local house and resale from there. Limit per buyer: two such refunds.

# 7. The finder every night
| Source | Without account? | Shows ad mark / start day | Cost |
|---|---|---|---|
| **TokConnect** | 50 calls free once; interface from $49 a month, 1,500 credits, **one credit a call**, up to 100 goods a call, 17 countries with Germany; terms bar only bulk resale | ad share and return per film; no start day | $49-99 |
| **TikTok Commercial Content API** | key after application, "the public and researchers", answer in 2 working days | **`ad.first_shown_date`, `ad.last_shown_date`**, reach class, advertiser; EU | free |
| **Meta Ad Library API** | identity check of one person once, some days | all ads shown in the EU and UK within a year: `ad_delivery_start_time`, reach | free |
| **Keepa** | paid | sales rank, bought per month; no ads | EUR 49 |
| Amazon's own | Product Advertising interface is closed; the new Creators API wants 10 sales in 30 days | no | later |
| FastMoss, EchoTik, Kalodata | paid; terms in I | - | not now |
**One night, ten countries (my design):** 2 calls a country (risers, sellers) = 20 + 10 new goods x 3 (films that sell, trend, price) = 30: **50 credits, about $1.60 a night**, 1,500 a month = the $49 plan exactly. EU start days: about 10 free questions to TikTok, 10 to Meta, only for the goods that survive. With 30 goods looked into, the $99 plan.
**The ad mark:** TikTok's page field `isAd` works (N), but TikTok's new EEA terms (from 14 Jan 2027) forbid to "extract any data ... using any automated system" it has not approved. For a nightly machine use the two official libraries.

# 8. German stock for a TikTok Shop; and the monthly sums
**(a) Stock that is not ours.** TikTok's rule: "Store their inventory in the country of registration, ship all items domestically, accept all returns domestically, and provide supporting evidence of inventory location in the form of an address or lease" (Registration Policy 21 Sept 2026); ship "from ... addresses and warehouses located within the country" (Shipping Policy). **No sentence says the warehouse must be ours.** For Chinese sellers it lists 12 outside warehouses in Germany (JD, Goodcang, SF, MIC Logistik ...) and adds that sellers "can also continue to use their own warehouse or other third-party warehouses" (my translation, page of 17 Nov 2026); it lists "fake-warehouse shipping" as a fault. That a DROPSHIPPER's stock counts as "their inventory" is written nowhere: UNVERIFIED; ask seller support before opening, and have the supplier's letter with its address.
Who really holds goods there: T.M. Textil (Dietzenbach, 900) · SaleYee (Dietzenbach, 40,000 m2, 1-3 days, free delivery, pay per order or from balance, medium and large goods; prices behind a login) · Deuba, CLP (furniture, garden; not costed) · 48 wholesalers in Import2Shop's October list, neutral parcels by its word, 10 with automatic order. AW ships from Slovakia: not for a German TikTok shop.
**(b) First lot.** Air, duty and tax in the price: CNY 39 a kg for 21-50 kg, 33 from 100 kg, 4-7 days by the forwarder, 7-12 by another; $5.35 / 4.74 a kg elsewhere: **EUR 1.40-1.65 a piece of 0.3 kg.** Rail $2.50 a kg = EUR 0.70, 15-35 days. 50 pieces = EUR 332, 200 = EUR 1,276 landed (light goods; over 150 kg-volume dearer). All VENDOR.
**(c) Houses that take a beginner**
| | Order 0.3 kg, parcel included | Minimum | Links |
|---|---|---|---|
| **TikTok's own (FBT)**, with Fiege | 1.62 + 2.51 = **EUR 4.13** (smallest size 3.45), box included; storage 0.58 a m3 a day; return 1.92 + 3.99; December + 0.50 | none | TikTok; other shops by its MCF call |
| FLEX | 1.49 with box, parcel extra, return 0.99 | none | TikTok Shop and one more |
| StartFill, Nuremberg | 1.70 + 0.48 + parcel; return 1.99 | none | shops |
| Prephouse, Lemgo | 1.99 + 0.40 + parcel | none seen | Amazon, shops |
| Amazon's (MCF) | 6.91 to 400 g; 35 % off for TikTok orders since 9 Sept 2026 | none | all |
**Worked example, EUR 30, free delivery, purchase EUR 5, 0.3 kg, by FBT:** 30 / 1.19 = 25.21; TikTok 9 % 2.70; goods 5.00; air 1.63; house 4.13; storage 0.05 = 11.70. With 5 % returned and the piece lost:
| | no film-maker | 10 % | 15 % |
|---|---|---|---|
| fee 9 % | **EUR 10.31** | 7.46 | 6.04 |
| first 60 days at 4 % (C) | 11.74 | 8.89 | 7.46 |
Commission taken on the full EUR 30 (careful). Not in it: ads, packaging register, tax adviser.
**From when may own films sell it?** As soon as the shop is approved, one good is listed and the official account is linked (required); up to four marketing accounts by an invitation accepted in the app. No waiting time is written on the pages read; new shops are capped at 50 orders a day (C). Calls: `Get Shop Products`, then section 1.
**Monthly sums (line 3).** Keepa 49, Amazon 39, domain and mail 5 (ASSUMED). 0 orders: + TokConnect 46, posting 9 = 148. 10 a day: + TokConnect 93, posting 37, German return house 32 + 15 returns 34 = 289. 50 a day: + 93, 65, Base.com 93 + 0.46 x 500 orders, houses in Germany and UK 74, 75 returns 172 = 820. Share of orders through Base.com ASSUMED at one third.

# The way back, the hand and the cost, answer by answer
| Answer | If the first way closes | Hand, minutes a week | Tools a month at 0 / 10 / 50 orders a day |
|---|---|---|---|
| 1 Publishing | SocialEcho; then the app itself, which plans films 30 days ahead, 50 at a time (US page; the Irish academy lists the same guide) | 14-35 | EUR 0-9 / 37 / 65 |
| 2 Supplier | Dropship China Pro; Group B for its goods; one batch payment a day | 5 (+7 with batch payment) | 0 / 0 / 0; wallet = about 5 days of orders |
| 3 Pictures | ShotModo; NOVASEA on the first lot | 5-10 a good | EUR 146 a good, once |
| 4 Shop | Vendure behind the same pages | 5 | 5 / 5 + payment fee / the same |
| 5 Market places | Base.com carries eBay, Amazon and others: free to 100 orders a month | 10-20 letters, papers | 39 / 39 / 39 + 322 |
| 6 Answers, returns | refund everything under EUR 12; a fulfilment house's return desk | 5 / 15 / 45 | 0 / 66 / 246 |
| 7 Finder | Keepa and the two free ad libraries alone | 0 | 95 / 142 / 142 |
| 8 TikTok Shop | own stock in an outside house with a TikTok link | 10 on a lot | first lot EUR 332-1,276 |
Minutes ASSUMED, to be measured in the first month.

# 9. Build order: the first good sells soonest
My own writing time is minutes a piece (7 seconds per 1,000 tokens; 30-60,000 tokens with tests, ASSUMED), testing one to two hours; **the waiting is others' answers.**
| # | Piece | Test | Waits for |
|---|---|---|---|
| 1 | Seven mails of 2c; IOSS, UK VAT and OSS question to the tax adviser | written yes per country | suppliers, adviser: days |
| 2 | Product file with price, freight, tax, limits | ten known goods give H's figures | - |
| 3 | Three goods, three studio films | twelve shots there, size readable | 3-7 days |
| 4 | Shop pages + Stripe in test mode, withdrawal button | test order in 3 languages, 3 currencies, refund | Stripe account: his click |
| 5 | Order hand-over with ceiling | sandbox order; double order refused; empty wallet alarms | HyperSKU access |
| 6 | Pinterest, Threads, Facebook, Instagram, YouTube posting | one post each, link opens | Pinterest, Meta reviews |
| 7 | TikTok through the service | one film, one picture post, link and AI mark seen on a phone | an account with shop rights |
| 8 | One real order of our own to Germany, Switzerland, UK | nothing paid at the door, days, packing | 6-10 days |
| 9 | Answers and refunds by rule | 50 old questions, no wrong promise | - |
| 10 | eBay, then Amazon, Qoo10, Coupang | variant, sold-out, tracking, return | Amazon's case |
| 11 | Nightly finder | same list twice; dead source noticed | keys |
| 12 | Own TikTok app; first lot to FBT | invitation; 20 orders in 30 days | TikTok |

# 10. Read, searched, failed
- **Read whole or in the parts that count:** TikTok Shop: post video, post photos, integration guide, creator authorisation, seller-developer page, creator-collaboration rules, review requirements, EU registration and shipping policy, German recommended warehouses, EU marketing accounts, German picture posts; Commission guidance (sections 6.4, 9); UStG §§ 3, 3c, 5; HyperSKU duty, VAT, after-sales, countries; CJ order chapter (payment parts), limits, user agreement (tariff clause); Zendrop, AW, Portless and SuperFulfill duty pages; Heshi prices; TokConnect limits; 33 Trustpilot pages.
- **Searched only:** prices of forwarders, return houses' small print, Gelato and Printify customs, Meta tags for Germany, Klarna through others.
- **Failed:** CJ's freight calculator, UK page and my direct question to its goods list (robot check, stopped); SaleYee's German goods, CreatOK's price page for its interface, 1688 (login); BuckyDrop's further interface pages did not load; FBT's price table is a picture, figures through creator-flow.eu; HyperSKU's published tables show changes, not full prices; YouTube subtitles (too many requests); Parallel search ran out after about 70 questions, Firecrawl and the built-in search took over.
- **Conflicts named:** TikTok's pages on the EU (section 1); CJ's blog "duties included" against its contract.
- **Reopened before handing in:** the posting call and the country selector; CJ `payType=2`; § 3 (8) UStG; SuperFulfill, Zendrop; TikTok's stock rule and warehouse list. All unchanged.

# Links (all opened 23 Dec 2026)
- TikTok calls: partner.tiktokshop.com/docv2/page/ + `post-shoppable-video-202607` (22 Dec 2026) · `post-shoppable-photos-202607` · `ng0l9170` (integration guide, 25 Nov) · `affiliate-creator-api-overview` (21 Sept) · `app-review-requirements` · `seller-developer-onboarding-onepager` (25 Nov)
- TikTok rules: seller-ie.tiktok.com/university/essay?knowledge_id= + `7404160497272608` (registration) · `747772560410389` (shipping) · `7950845455730465` (FBT prices, 7 Dec); seller-de: `851329434224417` (marketing accounts) · `7461774635157270` (pictures); seller.tiktokglobalshop.com `3005192786790152` (12 warehouses, 17 Nov); tiktok.com/legal/page/eea/terms-of-service/en; support faq `7636670088170904085` (disclosure)
- Posting service: creatok.ai/tiktok-shop-video-publisher · npmjs.com/package/@creatok/cli (1.2.34, 21 Dec) · socialecho.net/platforms/tiktok-shop
- Meta, Pinterest, YouTube: developers.facebook.com/documentation/instagram-platform/ (`content-publishing`, `private-replies`, `instagram-api-with-facebook-login/product-tagging`) · developers.pinterest.com/docs/key-concepts/access-tiers · support.google.com/youtube/answer/12258186
- Suppliers: support.hypersku.com/en/hypersku-eu-customs-duty-compliance-2026-june · api.hypersku.com · portless.com/glossary/delivered-duty-paid-ddp · dropshipchinapro.com · superfulfill.com/services/duties-and-customs · developers.cjdropshipping.com/en/api/api2/api/shopping.html · cjdropshipping.com/user-agreement · support.zendrop.com/en/articles/15626451 · aw-dropship.eu/docs/manual-and-api-channel · tm-textil.de/dropshipping · trustpilot.com/review/ + address
- Freight: selofy.com/zh/tools/shipping/products/yunexpress/THPHR · hst56.com/news/business/6093.html (5 June) · ddpchain.com/germany · tonlexing.com/shipping-cost-from-china-to-germany (rail)
- Law: gesetze-im-internet.de/ustg_1980/__3.html, __3c, __5 · bgb/__356a.html · Commission guidance on the EUR 3 duty, 5 Oct 2026 (taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en)
- Pictures: heshiphoto.com/en/pricing · shotmodo.com/pricing · novasea-group.com/en/p/photos-produits · importervisuals.com/pricing · qima.com/pricing
- Shop: docs.stripe.com/payments/klarna, /twint, /paypal · docs.medusajs.com/learn/deployment/general · github.com/vendurehq/vendure (job queue page) · woocommerce.com/document/server-requirements
- Places: developer-docs.amazon/sp-api/docs/register-as-a-private-developer · github.com/amzn/selling-partner-api-models/discussions/5258 · sellercentral.amazon.de help G201817070, G200285210 · developer.ebay.com/api-docs/commerce/message · developers.coupang.com/en/api/cs · api.qoo10.jp (QAPI guide)
- Returns: returned.online/blog/returns-management-germany-international-sellers · cirboxa.com/en/german-returns-address · returnswharf.com.au · ezireturns.com · sncw.co.jp/services/returnservice · Amazon notice of 15 July 2025 (seller forum)
- Finder: tokconnect.com/docs/api/credits-and-limits (2 Nov) · developers.tiktok.com/doc/commercial-content-api-query-ads (16 Dec) · facebook.com/ads/library/api · affiliate-program.amazon.com/creatorsapi
- Fulfilment: creator-flow.eu/ratgeber/fulfilled-by-tiktok-deutschland (27 Oct) · flexfulfillment.eu · startfill.com/de/preise · prephouse.de/preise/fulfillment · supplychain.amazon.de/en/learn/tiktok-shop-promotion
