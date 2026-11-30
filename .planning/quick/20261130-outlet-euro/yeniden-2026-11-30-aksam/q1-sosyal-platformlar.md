1) **Table**

| Platform | How the sale closes today | What the seller may automate (official) | What gets accounts restricted | Can a business registered abroad open shop/checkout? | Posting / catalog API |
|---|---|---|---|---|---|
| Instagram | No native checkout. Shops send buyers to the seller's own website. Branded resale closes in DMs, or in a Live where the buyer comments "SOLD" and then gets an invoice or payment link | Messaging API, comment-to-DM through ManyChat-type partner tools (private replies), auto-replies. Business may only reply after the user writes, within 24 h (7 d after a click-to-DM ad) | Tools that log in with the password or script the app. DMs people report as spam. Messages outside the window. Brand-protection complaints, even against genuine goods | Shop needs a website domain and a supported country. There is no checkout to open | Yes: Content Publishing API, 100 posts per 24 h |
| Facebook | Same as Instagram: Page plus Messenger DM plus payment link; Live with comments | Messenger API (24 h window, message tags, sponsored messages) | Same as Instagram | Same as Instagram | Yes: Pages API, catalog through Commerce Manager (not re-read today) |
| WhatsApp | Catalog plus chat plus payment link. In-chat pay only in a few countries | Cloud API, templates outside the 24 h window, the seller's own AI agent allowed. Service messages billed since 1 Oct 2026 | High message volume, user blocks and reports, messages without opt-in. Order-update floods have got numbers banned | In-chat payments only in listed countries (they disagree, see below). Elsewhere a payment link | Catalog yes (Meta catalog). No feed posting |
| TikTok + Shop | Native checkout in feed, LIVE and Shop tab. US luxury resale is about 94% live | Content Posting API (posts stay private until the app is audited). DM API limited: not in EEA, UK or CH | Gray-market goods (US), no brand authorisation letter, unofficial auto-posters | Only with a business registered in one of 19–20 seller countries, or through the China/HK cross-border programme | Posting yes (audit needed). Shop product API not checked today |
| Telegram | Bot invoice with a Pay button inside the chat, through a third-party payment provider | Full Bot API: invoice, shipping options, receipt, channel posting | Unsolicited messages, spam | Yes, any country the chosen payment provider serves | Yes: Bot API |
| Snapchat | Store tab (beta) on a verified Public Profile. Whether payment happens in the app or on a website is UNVERIFIED | No consumer DM API found | Ad policy may ask for authorisation documents | Store FAQ says "globally available" (from earlier notes, not re-read: the page did not load today) | Catalog yes. Posting API UNVERIFIED |
| X | No checkout. Payment link in DM. Product Drops are US only | Auto-posting, auto-replies to DMs from people who engage | Scripting the website, unsolicited DMs | No shop outside the US | Yes, paid per call |
| YouTube | Only through a connected store website | Upload API, 100 uploads per day. No DM API | Google Merchant Center reseller rules | Needs a connected store | Yes |
| Pinterest | Website only | Create Pin API, Catalog API | Counterfeits. Resale marketplaces are limited to ads | Catalogs are region-limited | Yes (Pins plus catalog) |
| LINE | Thailand: MyShop "Chat order" sends a payment link inside LINE (PromptPay, cards, LINE Pay, cash on delivery). Elsewhere: chat plus link | Messaging API, including push messages within a monthly free quota per plan | Not measured | MyShop uses Thai payment rails. Whether a foreign entity can open it is UNVERIFIED | Messaging/broadcast yes. Catalog API UNVERIFIED |
| WeChat | Own mini program with WeChat Pay, or WeChat Store (微信小店) | Official Account server API (publishing, messaging) | Not measured | WeChat Store: no, mainland Chinese entities only. Own mini program: yes, cross-border category, positive-list goods | Official Account API yes (seen from the search title only) |
| Xiaohongshu | In-app store, notes, live | No official publishing API found, only third-party scrapers | Not measured | Yes: cross-border store with overseas company, registered trademark and a mainland agent | No official API found (UNVERIFIED) |
| Zalo | Official Account chat plus link. Shop API exists | OA API, ZNS template messages | Not measured | Verifying an OA needs a business registered under Vietnamese law | OA/Shop API yes (third-party listing) |
| VK | Community "Товары" shop with cart, VK Pay or payment link | market.add API, community bots | Not measured | VK Pay needs a Russian ИНН/ОГРН, so effectively no | Yes: Market API |

2) **Claims and their sources**

**Meta (Instagram, Facebook)**
- Meta checkout is gone. Meta's words: "As of September 2025, Shops on Facebook and Instagram now use website checkout… customers are now directed to your own website" — https://www.facebook.com/business/help/1314349509894768 (fetched today, lines 37–41). [2], agreeing with the earlier notes; the Shopify blog of 2026-05-06 still lists "Instagram Checkout" countries. **[!]** The Meta page wins.
- Shops need a single selling domain and a supported country — https://www.facebook.com/business/help/2296757057080455 and /549256849084694 (earlier notes, not re-read today). [1]
- Live "SOLD" comments then an invoice is a real, current practice:
  - https://www.luxlovelouis.com/pages/live-sales-auction-polices (2026-06-23: "Instagram SOLD comments, story bids, invoices")
  - https://therefind.com/pages/faq
  - https://www.whatgoesaroundnyc.com/en-us/liveselling/liveselling.html
  - [2]
- One tool can stream the same live sale to TikTok, Instagram, Facebook and a website at once — https://try.commentsold.com/live-selling [1]
- Content Publishing API allows 100 posts per 24 h; a carousel counts as one post — https://developers.facebook.com/docs/instagram-platform/content-publishing/ (line 235). [1, primary]
- ManyChat runs on the official API and is safe. Restrictions come from password-login tools, DMs reported as spam, and breaking the messaging windows. Limit: 750 comment private replies per hour.
  - https://www.elev8or.io/blog/engage/is-manychat-safe (2026-11-02)
  - A Turkish marketer on X gives the same "ManyChat-type official tools only" advice: https://x.com/i/status/2053883132294611396
  - [2] for the "unofficial tools get banned" claim; [1] for the 750 per hour figure.
- Genuine Hermès listings were removed after reports from brand-protection firms — https://www.thefashionlaw.com/as-ai-reshapes-brand-enforcement-what-does-it-mean-for-resale/ (2026-11-05, earlier notes). [1]
- X posts this week describe business accounts disabled with no human review (e.g. https://x.com/i/status/2126521303884824761). These are anecdotes and are not about resale. [1]
- Reddit could not be read: every fetch method hit a wall, and the Google route failed.

**WhatsApp**
- Where buyers can pay a business inside WhatsApp — **[!]**, the sources contradict:
  - WhatsApp FAQ (read live): "You can pay registered businesses on WhatsApp in India, Brazil, Mexico and Indonesia" — https://faq.whatsapp.com/1293279751500598
  - Meta developer docs (earlier notes) describe the API only for India and Brazil.
  - Sinch (https://sinch.com/blog/whatsapp-pay-mobile-payment-news-statistics-and-developments/, 2026-09-30) and SleekFlow (https://sleekflow.io/blog/whatsapp-pay, 2026-09-21) add Singapore.
  - None of these lists a worldwide option. Everywhere else a payment link is used.
- Numbers get banned for automated message volume and order-update floods:
  - https://dev.to/getdropflow/your-whatsapp-number-got-banned-for-sending-order-updates-here-is-why-f32 (2026-11-29)
  - https://www.infobip.com/blog/has-your-whatsapp-business-account-been-blocked (2026-06-18)
  - [2]
- Service messages are billed from 1 Oct 2026, with 1,000 free per number per month — Meta pricing pages (earlier notes, not re-read). [1]

**TikTok**
- Seller countries — **[!]** on the count:
  - Local sellers can register in 20 countries (US, MX, BR, UK, IE, DE, FR, IT, ES, AT, BE, NL, PL, ID, MY, TH, VN, PH, SG, JP). CZ, GR, HU and PT are shopper-only. Canada and Australia are not open. You need a business registered in a supported country — https://quicksync.pro/blog/tiktok-shop-countries-where-can-you-sell-and-what-you-need-to-know/ (2026-11-17, lines 60, 234)
  - synlighetsverket.se (2026-11-12, earlier notes) says 19.
- China/HK companies can enter through the cross-border programme:
  - https://cnbusinesshub.com/corporate_advisory/article-15-tiktok-shop-registration-english-2026-0817.html (2026-08-14)
  - https://en.link-trans.com/new-tiktok-shop-policy-you-will-have-an-easier-time-registering-for-tiktokshop/
  - [2]
  - The China partner fits this route. Malaysia is a local-seller market. Russia is not on any list.
- US gray-market ban, brand qualification letter, posting audit, DM API not in EEA/UK — TikTok primary pages from the earlier notes, not re-read today. [1]

**Telegram**
- Bot invoice with in-chat payment, more than 20 providers, more than 200 countries, no Telegram commission:
  - https://core.telegram.org/bots/payments
  - https://tiny-shops.com/blog/how-to-accept-payments-in-telegram (2026-11-05)
  - [2]
- Physical goods go through a provider; Stars are for digital goods only:
  - https://moonetix.com/academy/monetization/monetize-telegram-bot
  - https://core.telegram.org/bots/payments-stars
  - [2]

**Pinterest**
- Catalog API with scheduled feeds or real-time batch updates, plus a Shop tab:
  - https://developers.pinterest.com/docs/api-features/shopping-overview/
  - https://newsroom.pinterest.com/news/pinterest-doubles-down-on-shopping-introducing-api-for-shopping-and-product-tagging-for-pins/
  - [2]
- Catalogs are not available in every region — https://help.pinterest.com/en/business/article/before-you-get-started-with-catalogs [1]

**LINE**
- MyShop: Chat order sends a payment link; PromptPay, K PLUS, SCB, LINE Pay and cash on delivery; fee from 3%:
  - https://iplandigital.com/line/line-myshop-guide/ (2026-10-27, lines 25–40)
  - https://lineforbusiness.com/th/learning-hub/MS-B-04
  - https://lineshoppingseller.com/knowledge-hub/increase-sales/chat-shop-order
  - [2]
  - Foreign-entity eligibility: UNVERIFIED.
- Messaging API pricing: every plan has a monthly free message quota, priced by country — https://developers.line.biz/en/docs/messaging-api/pricing/ [1]

**WeChat**
- WeChat Store accepts only mainland Chinese entities (rules in force since 17 June 2026). A foreign company can open its own mini program as an overseas enterprise, in the cross-border category (positive-list goods), with WeChat Pay settled abroad:
  - https://ecommercechina.agency/social-commerce/ (2026-10-06, lines 59, 99, 112)
  - https://www.theredscroll.com/insights/china-social-commerce-compared/ (2026-10-31)
  - [2]
- Official Account API exists — https://developers.weixin.qq.com/doc/subscription/api/?lang=en (title only, page not read). [1]

**Xiaohongshu**
- An overseas company can open a store. It needs a trademark and a mainland agent that accepts joint liability:
  - ecommercechina.agency (line 76–80)
  - https://marketingtochina.com/xiaohongshu-ecommerce-red-note/ (2026-11-02)
  - https://hashmeta.com/blog/fulfilling-xiaohongshu-orders-from-singapore-without-a-china-company/
  - [2]
- No official posting API: the search showed only third-party scrapers (socialcrawl, justoneapi, apify). UNVERIFIED that no official API exists.

**Zalo**
- OA verification may ask for documents proving the business is "registered and operating under the laws of Vietnam" — https://oa.zalo.me/home/documents/vie/policy/xac-thuc-tai-khoan (line 52). [1]
- OA, ZNS and Shop APIs exist — https://apis.io/providers/zalo/ and https://github.com/kyled7/zalo-api [2]

**VK**
- VK Pay can be connected only by sole traders (ИП) and legal entities, with ИНН/ОГРН — https://vk.ru/@vkbusiness_club-vk-pay (lines 53, 246). [1]
- Buyers can also pay by transfer or card — https://blog.promopult.ru/smm/kak-pokupat-i-oplachivat-tovary-v-vkontakte.html [1]
- market.add API — https://vk.com/dev/goods_docs [1]

**Snapchat**
- The Store page did not load today (cookie wall). Everything in the table comes from the earlier notes. [1]

3) **Tools.** What worked: You.com (until its free tier ran out midway), fetch.py (scrapling, obscura, playwright), hidden.py (Google failed, the Startpage fallback worked), opencli twitter and youtube. What returned nothing: Tavily (monthly quota), Firecrawl (daily limit), Exa (skipped as instructed), Reddit (walled on every route), the Snapchat help pages (cookie wall). I could not check X's counterfeit policy or the TikTok Shop product/catalog API, and could not get practitioner ban reports for Telegram, LINE, Zalo, WeChat or VK.

Raw outputs are in `/tmp/claude-1000/-home-dxb-DxB-Global-OS/8c1c1850-8f07-4f7c-9d93-ee79715e65e4/scratchpad/oe/q1/`.