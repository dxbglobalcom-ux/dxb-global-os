# Selling genuine branded outlet / like-new goods worldwide through social channels, run by AI agents: platform by platform (as of 30 Nov 2026)

Method: platform help, policy and developer pages were read first (fetched 30 Nov 2026 with the research toolbox: obscura and the fetch.py chain). Practitioner and press sources come second, through Exa and Parallel search highlights. Each claim carries its URL and the date the source shows. "undated" means the page shows no date. **UNVERIFIED** means no primary source confirmed it.
Channels that did not work: Tavily (monthly keyless quota used up), You.com (rate-limited), Parallel (rate-limited after about 14 queries), Reddit (FAIL in probe). The ChatGPT side-check was not done because this helper has no browser tools.

---

## 1. Instagram (Meta)

**1. How a buyer buys today**
- In-app checkout on Instagram and Facebook Shops is gone. Meta's words: "As of September 2025, Shops on Facebook and Instagram now use website checkout… customers are now directed to your own website to complete the purchase", and "Payment processing has been discontinued for Shops. You can no longer conduct transactions in your Shops". The Inbox for orders is also discontinued. https://www.facebook.com/business/help/1314349509894768 (undated; text dates the change to Sept 2025)
- Shops and product tagging still exist, but only for a business located in a supported country. The full experience is US only. Open beta: CA, BR, MX, DK, FR, DE, IT, NL, NO, ES, SE, CH, UK, AU, IN, JP, KR, SG, TW, TH. Limited: UA, ID. https://www.facebook.com/business/help/549256849084694 (undated)
- Commerce eligibility requires "product listings that are available for direct purchase from your website" and "the single non-shortened domain through which you sell". **A shop on Instagram or Facebook is therefore impossible without a web shop.** https://www.facebook.com/business/help/2296757057080455 (undated)
- Conflict: Shopify's blog, dated 2026-05-06, still lists 22 countries for "Instagram Checkout" (https://www.shopify.com/de/blog/instagram-checkout). Meta's own page decides: checkout is gone.
- What branded and luxury resellers really do is sell live and close in the DMs.
  - The Refind: "comment 'FIND'… The first customer confirmed on our Instagram moderator's Master Screen wins the item". https://therefind.com/pages/faq (undated)
  - What Goes Around Comes Around: ask for "the list" in DMs, then comment "SOLD + item number" in the live chat. It runs a live show schedule on Instagram (shows listed 21–23 Nov). https://www.whatgoesaroundnyc.com/en-us/liveselling/liveselling.html (undated)
  - A Singapore luxury-handbag Instagram live sale drew 16k viewers. https://www.stomp.sg/singapore-seen/heiress-kim-lim-draws-16k-viewers-her-luxury-handbag-livestream-sale-warns-resellers (2025-05-16)
  - How these sellers collect payment after "SOLD" (invoice link vs. website cart): **UNVERIFIED**.

**2. What can be automated**
- **Messaging API** (Instagram API with Instagram Login) https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/messaging-api/ (undated):
  - It sends text, links, images (up to 10), audio, video, files, reactions and replies.
  - Only the user can start a conversation. The business replies within the standard window: "For most user actions, it lasts 24 hours", and up to 7 days after a Click-to-Direct ad.
  - A Human Agent tag gives a separate 7-day window, for human replies only.
  - No group messaging.
  - Advanced Access is needed if the app serves accounts you don't own.
- **Policy overview** https://developers.facebook.com/docs/messenger-platform/policy/policy-overview (undated):
  - Messages inside the window "may contain promotional content".
  - Sponsored Messages and News messaging are not available on the IG Messaging API.
  - Where law requires it, the bot must disclose that it is automated (e.g. "I am an automated chatbot").
  - Using message tags outside their approved use cases leads to restrictions.
- **Private Replies:** one DM in reply to a comment, within 7 days. Same policy page.
- **Posting:** the Content Publishing API covers images, video, reels, carousels and stories. "Instagram accounts are limited to 100 API-published posts within a 24-hour moving period." https://developers.facebook.com/documentation/instagram-platform/content-publishing (undated)
- **Forbidden:** tools that "log in as you and click around the Instagram app or website… (browser automation, scraping, credential-based 'bots')". The practitioner calls this "the actual source of most automation-related suspensions". https://sauzy.app/guides/what-meta-allows-for-instagram-dm-automation (2026-09-13). The primary Instagram Terms wording was not read: **UNVERIFIED** on a primary source.

**3. Payments**
- No native payment remains on Instagram (see 1).
- Sellers send an external payment link or invoice in the DM, e.g. Stripe Payment Links. Stripe describes selling without a website through payment links: https://stripe.com/resources/more/how-to-sell-without-a-website (2026-01-21).
- Stripe card fee: Telegram's page cites "2.9% + 30¢" for US cards. https://core.telegram.org/bots/payments (undated)
- **Stripe's prohibited list includes "Unauthorised sale of brand-name or designer products or services"** (section: Prohibited Businesses). https://stripe.com/legal/restricted-businesses (last updated 2026-09-22). The payment processor, not the platform, may be the harder gate.

**4. Branded goods**
- Meta asks for no authorisation document up front. Enforcement is reactive.
- Commerce policy bans "Counterfeits, knockoffs, or replicas of branded goods, or posts offering goods that are likely to confuse consumers about the source, sponsorship or affiliation". https://www.facebook.com/policies_center/commerce/third_party_infringement (undated)
- Ads policy: ads "may be rejected after being reported to us by an intellectual property rights holder or because there are signs that the ad may infringe". Ads must not be "likely to confuse people about the source, sponsorship or affiliation". https://transparency.meta.com/policies/ad-standards/intellectual-property-infringement/copyright-and-trademarks/ (undated)
- Repeated violations cost commerce access or disable the account. https://www.facebook.com/business/help/2296757057080455 (undated)
- Real risk for genuine resellers: "listings for genuine luxury goods, including Hermès handbags, have been removed from Meta-owned platforms following reports by third-party brand protection companies". AI enforcement makes complaints faster than review. https://www.thefashionlaw.com/as-ai-reshapes-brand-enforcement-what-does-it-mean-for-resale/ (2026-11-05)

**5. Live and drops**
- Instagram Live Shopping (product tags in Live) was removed in March 2023. https://techcrunch.com/2023/02/14/instagram-is-killing-live-shopping-in-march-will-focus-on-ads-instead/ (2023-02-14; read from the title and highlight only)
- Plain Instagram Live with "SOLD" comments is what resellers run today (see 1).
- Broadcast channels: followers get a one-time invite to join, then notifications for each update. Good for drop announcements. https://creators.instagram.com/create/broadcast-channels (undated)

---

## 2. Facebook (Meta)

**1. How a buyer buys today**
- Facebook Shops: same rules as Instagram. Website checkout only since Sept 2025, and a website domain is required. Same sources as Instagram 1.
- Marketplace: shipping and checkout are limited.
  - Meta ended prepaid shipping labels for new listings in Feb 2025, then re-offered them to "select sellers" (Sept 2025). https://www.valueaddedresource.net/facebook-marketplace-ends-pre-paid-shipping/ (2025-02-11, upd. 2025-10-01)
  - From this machine's location the help page reads: "Selling with shipping on Marketplace isn't available in your location right now". https://www.facebook.com/help/657330044729357 (undated)
  - Marketplace now carries eBay and Poshmark "partner listings" that send buyers off-platform to buy. https://www.retailtouchpoints.com/news/facebook-marketplace-beefs-up-fashion-offerings-with-ebay-poshmark-integrations/155511/ (2025-11-17). Glow-up announcement: https://about.fb.com/news/2025/11/facebook-marketplace-gets-a-glow-up/ (2025-11-13)
- In practice: a Page plus Messenger DMs plus a payment link. Facebook Live is available, but the platform has no live-shopping feature (the Live Shopping shutdown date is **UNVERIFIED**; not re-checked).

**2. What can be automated**
- Messenger Platform: same 24-hour standard window, up to 7 days after a Click-to-Messenger ad, and a Human Agent tag for 7 days. https://developers.facebook.com/docs/messenger-platform/policy/policy-overview (undated)
- Unlike Instagram, Messenger also has message tags, utility messages, marketing messages and Sponsored Messages for promotion outside the window. Same page.
- Bots must answer user input within a set time. Same page.

**3. Payments:** none native for Shops (discontinued). External payment link in Messenger. Same sources as Instagram 3.

**4. Branded goods:** same Meta Commerce and Ads policies as Instagram 4.

**5. Live and drops:** Page Live with comment-to-claim works (practitioner pattern, **UNVERIFIED** for Facebook specifically).

---

## 3. WhatsApp (Meta)

**1. How a buyer buys today**
- Product catalog plus chat. The business is "solely responsible for your transactions"; WhatsApp is "not responsible for processing, paying for, or fulfilling any sales". https://www.whatsapp.com/legal/commerce-policy (Business Messaging Policy, last updated 23 Sep 2026)
- Native in-chat payment exists only in two markets:
  - India: UPI, cards, NetBanking and wallets through Razorpay, PayU, Billdesk, Zaakpay or Cashfree; `order_details` messages or Enhanced Payment Links. https://developers.facebook.com/documentation/business-messaging/whatsapp/payments/payments-in/overview (undated)
  - Brazil: Pix or payment links via `order_details`; "WhatsApp doesn't support payment reconciliation". https://developers.facebook.com/documentation/business-messaging/whatsapp/payments/payments-br/overview (undated)
- Everywhere else: a payment link in the chat (practitioner: https://replykit.app/blog/how-to-accept-payments-on-whatsapp, 2026-10-17).
- Singapore WhatsApp Pay status: **UNVERIFIED**.

**2. What can be automated**
- The Cloud API is official.
- A 24-hour customer-service window opens with each user message. Free-form "service" messages go only inside it. Outside it, only pre-approved templates. https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages (undated)
- "You may only initiate conversations using an approved Message Template". You must have opt-in. Meta may "limit or remove your access" for negative feedback or for "messaging people at scale in an unauthorized manner". https://www.whatsapp.com/legal/commerce-policy (23 Sep 2026)
- **AI:** since 15 Jan 2026 the terms bar general-purpose AI assistants offered by "AI Providers". Meta's policy "does not stop businesses from offering their own chatbots, AI-powered or otherwise". https://techcrunch.com/2026/01/13/brazil-orders-meta-to-suspend-policy-banning-third-party-ai-chatbots-from-whatsapp/ (2026-01-13); https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers/ (undated). A seller's own sales agent is allowed.
- **New pricing (changes cost):**
  - "Effective October 1, 2026 – Meta will charge on a per-message basis for all service messages… These messages have not been charged since November 1, 2024."
  - Utility templates sent inside the window are also charged again.
  - "For each business phone number, Meta provides 1,000 free service messages per month."
  - Free-entry-point window: 72 hours free after a Click-to-WhatsApp ad.
  - A new "Meta Business Agent" message category (July 2026) is billed per token.
  - https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing and https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages (both undated; text "effective October 1, 2026")
  - Note: the Exa cache of the older pricing page still said non-template messages are free. The live page wins.

**3. Payments:** native only in India and Brazil (above). Elsewhere a payment link from Stripe or another provider. Per-message rates vary by country and category (47 markets on the rate card). Pricing page as above.

**4. Branded goods**
- Catalogs must follow the Meta Commerce Policy. No document is asked up front.
- Impersonation is banned: you may not "pretend to take on someone else's name, brand… without permission". https://www.whatsapp.com/legal/commerce-policy (23 Sep 2026)
- A seller must not present itself as the brand's account.

**5. Live and drops:** there is no live selling. Channels exist for one-way broadcasts. https://blog.whatsapp.com/helping-you-find-more-channels-and-businesses-on-whatsapp (2025-06-16). Template marketing messages can announce drops to opted-in buyers, at a cost.

---

## 4. Telegram

**1. How a buyer buys today**
- In a bot, natively: "Invoice messages feature a photo and description of the product along with a prominent Pay button". The user enters shipping details and a card, or uses Apple Pay or Google Pay, inside Telegram. "Accept payments from over 200 countries using more than 20 providers." https://core.telegram.org/bots/payments (undated)
- Physical goods must use a third-party provider. Telegram Stars are for digital goods only ("all transactions must be carried out in Telegram Stars" for digital). https://core.telegram.org/bots/payments-stars (undated)
- Telegram Business accounts can connect a bot ("Bots that support integration with your account via Telegram Business"). https://telegram.org/tos/bots (undated). That such a bot replies in the business's private chats is from practitioners: https://telesocial.me/guides/connect-a-bot-to-your-telegram-business-account (2026-11-06), **UNVERIFIED** on a primary source.
- Luxury and brand resale channels exist on Telegram (e.g. https://t.me/handbags_resale, https://t.me/brandsbuyers, both undated). Their volumes and practices: **UNVERIFIED**.

**2. What can be automated**
- The whole flow is in the official Bot API: `sendInvoice` → shipping query (`answerShippingQuery` with delivery options per address) → pre-checkout → `successful_payment` receipt. https://core.telegram.org/bots/payments (undated)
- Channel posting by bot is standard Bot API (**UNVERIFIED** here; not re-read).
- Forbidden for developers: "Your TPA must not harass or spam users with unsolicited messages"; scraping data to build AI datasets; leaking bot tokens. https://telegram.org/tos/bot-developers (undated)
- Telegram may limit bots by region "at any time" without notice. Same page.

**3. Payments**
- "Telegram does not charge any commission"; the provider's fee applies (Stripe US 2.9% + 30¢ cited). Stripe TEST MODE exists for development.
- "You must comply with the rules of the payments provider you choose". The bot owner "has full responsibility" for disputes and chargebacks.
- Source: https://core.telegram.org/bots/payments (undated)
- The full list of 20+ providers is no longer printed on the page (it is shown in BotFather): **UNVERIFIED** which providers serve which seller country.

**4. Branded goods**
- Telegram sets no product rules for bots: "Telegram does not impose any limits on what products or services your bot can offer". https://core.telegram.org/bots/payments (undated)
- The general ToS bans selling "illegal goods". https://telegram.org/tos (undated; read in its German rendering)
- Takedowns run through rights-holder reports (practitioner: https://www.pellonia.io/post/pellonia-guide-to-telegram-dmca-takedown-copyright-infringement-in-24-hours, 2026-02-01).
- The real gate is the payment provider. Stripe prohibits "Unauthorised sale of brand-name or designer products". https://stripe.com/legal/restricted-businesses (2026-09-22)

**5. Live and drops:** channels broadcast drops to subscribers, and a bot can send an inline invoice into a channel or group ("Merchant bots can send specially formatted invoice messages to users, groups or channels"). https://core.telegram.org/bots/payments-stars (undated). Live video streams in channels exist but have no shopping layer (**UNVERIFIED**).

---

## 5. TikTok

**1. How a buyer buys today**
- TikTok Shop has native checkout in-feed, in LIVE and in the Shop tab. "TikTok works with trusted third party payment platforms." https://newsroom.tiktok.com/tiktok-shop-expands-across-europe?lang=en-150 (2026-05-28)
- **Markets:**
  - EU and UK per TikTok: FR, DE, IE, IT, ES, UK, plus AT, BE, NL, PL from 15 June 2026. Same source.
  - Practitioner compilation: "customers can shop on TikTok Shop in 24 markets… local sellers can only register in 19". Not available in the Nordics or Switzerland. https://synlighetsverket.se/en/insights/tiktok-shop-lander (2026-10-14, upd. 2026-11-12)
  - Practitioner list also covers US, UK, SEA (TH, ID, MY, SG, VN, PH), MX, BR and JP. https://socialtale.co/blog/tiktok-shop-countries-live-2026 (Nov 2026)
- A seller needs a local entity or an approved cross-border programme. It is not worldwide.
- **Luxury resale:**
  - "Preowned Luxury" launched in the UK. https://newsroom.tiktok.com/en-gb/tiktok-shop-launches-new-preowned-luxury (2024-04-21)
  - US: the category is invite-only, and sellers "need to work with one of TikTok Shop's five authentication partners". "94% of revenue on TikTok Shop from luxury resale in the U.S. is coming from lives." https://digiday.com/media/nearly-all-luxury-resale-transactions-on-tiktok-shop-us-now-come-from-livestreams/ (2026-09-17)

**2. What can be automated**
- **Posting:** "All content posted by unaudited clients will be restricted to private viewing mode". An unaudited client can serve 5 users per 24 hours. Each token allows 6 requests per minute. https://developers.tiktok.com/docs/en/content-posting-api-reference-direct-post (undated)
- The audit refuses "A utility tool to help upload contents to the account(s) you or your team manages". Apps must not overlay "any brand name, logo, watermark… promotional text". https://developers.tiktok.com/docs/en/content-sharing-guidelines (undated). An in-house auto-poster is hard to get audited.
- **Business Messaging API:**
  - After the user's first message the business may send 10 messages in 48 hours. The window becomes unlimited for 48 hours after each user reply, then 3 more messages once it lapses. https://business-api.tiktok.com/portal/docs/messaging-limits-for-business-messaging-api/v1.3 (undated)
  - "not yet available in the European Economic Area, Switzerland or the UK". Comment-to-Message works only for accounts in US, VN, ID and TH. It needs a data-security review and an 18+ verified or advanced-access business account. https://business-api.tiktok.com/portal/docs/access-to-business-messaging-api/v1.3 and https://business-api.tiktok.com/portal/docs/send-a-message-to-a-conversation/v1.3 (undated; read via Exa highlights)

**3. Payments**
- Only TikTok's own checkout inside Shop.
- US referral fee is about 6% (5–6% by category; 3% for new sellers' first 30 days), per practitioner citing Seller University. https://www.weareuncapped.com/blog/tiktok-shop-fees (2026, undated in snippet). Primary fee page not read: **UNVERIFIED** at source.

**4. Branded goods (the hardest of all platforms)**
- US Prohibited Products lists "Gray market products (items sold outside of authorized distribution channels), counterfeit products…". Penalties: listing removal up to suspension. https://seller-us.tiktok.com/university/essay?knowledge_id=1399532709988097&lang=en (undated)
- Brand Qualification is "a required approval process that proves you have the right to sell branded products… you must provide proof of trademark ownership or official permission from the brand". https://seller-jp.tiktok.com/university/essay?knowledge_id=1074037598471952&lang=en (undated)
- Brand Authorized Seller badge needs an authorisation letter from the brand (1st level) or its distributor (2nd level). https://seller-us.tiktok.com/university/essay?knowledge_id=3559518617437965&lang=en (undated)
- Practitioner: "Buying stock from a retailer and reselling it does not produce a Letter of Authorization, and no amount of invoices substitutes for one." https://wearemada.com/resources/tiktok-shop-documents-checklist/ (2026-08-07, upd. 2026-11-18)
- US pre-owned: a Certificate of Authenticity is required within 24 hours of purchase, and the category is invite-only. https://kolvant.com/news/tiktok-shop-us-pre-owned-coa-24-hours/ (2026-10-30; says it was rebuilt from Seller Center)

**5. Live and drops:** LIVE shopping is the main sales engine wherever Shop exists (newsroom 2026-05-28; Digiday 2026-09-17). Outside Shop markets, or without brand qualification, there is no native buying. Content plus DM is limited by the messaging rules above.

---

## 6. X (Twitter)

**1. How a buyer buys today**
- No native checkout. Product Drops: "Currently available to all eligible merchants and shoppers on iOS and Android in the US". Each drop links to a Product Details Page and requires Shopping Manager. https://business.x.com/en/products/shopping/product-drops (undated)
- X Money launched on 27 July 2026 for US Premium and Premium+ users: deposit account, peer-to-peer payments, Visa card. https://www.engadget.com/2224633/x-money-begins-limited-us-rollout/ (2026-07-27). $1 tipping announced. https://europeanstartupinsider.com/articles/x-money-musk-s-payments-service-adds-1-tips-after-its-us-rollout (2026-11-03)
- No merchant checkout on X Money was found: **UNVERIFIED** that one exists.

**2. What can be automated**
- Allowed: auto-posting helpful information, auto-replies to people who engage, "automatically respond to users in Direct Messages". https://help.x.com/en/rules-and-policies/x-automation (undated)
- Forbidden: "scripting the X website" ("may result in the permanent suspension"), unsolicited DMs, duplicate automated accounts, auto-posting on trends. Same page.
- API is pay-per-use: Post create $0.015; **Post with URL $0.200**; DM create $0.015; DM read $0.010. https://docs.x.com/x-api/getting-started/pricing (undated)

**3. Payments:** external payment link in DM. X Money is P2P only and US only (above).

**4. Branded goods:** the X counterfeit policy page could not be read (two doors returned only navigation). **UNVERIFIED**.

**5. Live and drops:** Product Drops have push reminders 15 minutes before and at drop time, US only. Product Drops page above.

---

## 7. YouTube

**1. How a buyer buys today**
- No native checkout. You must "connect one or more of the supported platforms or retailers" (e.g. Shopify). Clicking a product opens "your shop's own website" in an in-app browser. https://support.google.com/youtube/answer/12258186?hl=en (undated)
- YouTube Shopping is for "your official store… to sell your own products". The affiliate programme runs only in AR, BR, DE, IN, ID, JP, KR, MY, MX, NL, PH, PL, SG, TW, TH, UK, US and VN. https://support.google.com/youtube/answer/13376398?hl=en (undated)
- Without a web shop, YouTube can only drive viewers to DMs on other channels.

**2. What can be automated**
- Uploads: "Videos uploaded through the videos.insert method from unverified API projects are no longer restricted to private viewing mode" (reversal of the 2020 rule; revision entry Nov 2026). https://developers.google.com/youtube/data/revision_history (Nov 2026); https://schedulesocialmedia.com/news/youtube-unverified-api-uploads-public/ (2026-11-04)
- Default quota: 100 `videos.insert` calls per day. https://developers.google.com/youtube/data/guides/quota_and_compliance_audits (undated)
- YouTube has no DM API.

**3. Payments:** none native. Payment happens on the connected store.

**4. Branded goods:** products are reviewed against Google Merchant Center policies. Google: "If you're an official or authorized re-seller… make your relationship clear… If you reference another brand but you're not an official or authorized partner, consider a disclaimer". https://support.google.com/merchants/answer/6149993?hl=en (undated)

**5. Live and drops:** products can be tagged in live streams, but only from a connected store (12258186 above).

---

## 8. Pinterest

**1. How a buyer buys today**
- No checkout: "Pinterest is not involved in facilitating the purchase, sale or delivery of goods".
- Merchants "must have a high-quality website and product pages"; "Resale or consignment marketplaces are only eligible for Ads distribution".
- Source: https://policy.pinterest.com/en/merchant-guidelines (undated)

**2. What can be automated:** official API v5 "Create Pin" ("intended solely for publishing new content created by the user"). https://developers.pinterest.com/docs/api/v5/pins-create/ (undated). Pinterest has no DM commerce API (**UNVERIFIED**).

**3. Payments:** none. All payment happens on the merchant website.

**4. Branded goods**
- Merchant guidelines bar "Imitation or counterfeit products". Shopping ads "may include pre-owned products"; items marked used get a "pre-owned" label. https://policy.pinterest.com/en/merchant-guidelines (undated); https://help.pinterest.com/en/business/guide/shopping-on-pinterest (undated)
- Ad guidelines ban "Goods wrongfully advertised as authentic brand-name". https://policy.pinterest.com/en/advertising-guidelines (undated)

**5. Live and drops:** none relevant.

---

## 9. Snapchat

**1. How a buyer buys today**
- Store tab on a verified Public Profile with a catalog, "currently in beta". https://businesshelp.snapchat.com/s/article/public-profile-shop?language=en_US (undated)
- "Is this globally available? Yes" for verified profiles with a catalog. https://businesshelp.snapchat.com/s/article/public-profile-store-faq?language=en_GB (undated)
- Whether the Store checks out in-app or links to a website: **UNVERIFIED** (the wording suggests product detail pages that lead to the catalog's URLs).

**2. What can be automated:** the Public Profile Messaging API is for "brands to communicate directly with creators", behind an allowlist. https://developers.snap.com/marketing-api/Public-Profile-API/Messaging (undated). No official consumer-DM API was found: **UNVERIFIED** that none exists.

**3. Payments:** none native found.

**4. Branded goods**
- Snap "may require documents evidencing that you hold any license or authorization" for an ad. It bans ads for businesses "principally dedicated to selling counterfeit products, such as imitations of designer". https://www.snap.com/ad-policies (undated)
- Counterfeits are reportable by rights holders. https://help.snapchat.com/hc/en-us/articles/7047521368980-Counterfeit-Goods (undated)

**5. Live and drops:** none found.

---

## 10. Other platforms where this selling is really done

- **Whatnot** (live-auction shopping app; closer to a marketplace than to a social network)
  - Sellers can be in AU, AT, BE, CA, FR, DE, NL, UK and US. Japan is a pilot that includes "Luxury Bags & Accessories". https://help.whatnot.com/hc/en-us/articles/360061195812-Seller-location-currency-requirements (2026-11-26)
  - Fashion is reported as its largest category. https://www.glossy.co/fashion/fashion-is-now-the-largest-category-on-whatnot-as-brands-flock-to-the-platform/ (2026-06-17; highlight only)
  - Automation APIs and brand rules: **not researched**.
- **Xiaohongshu / RedNote** (China)
  - Overseas store needs a registered trademark, an "authorization chain", 12 months of purchase proof, and (since 2 July 2026) a mainland partner. Commission is mostly 2–5% plus a 0.7% payment fee. https://www.thechinapath.com/insights/xiaohongshu-store-setup-overseas-brand (2026-10-11; practitioner)
  - Primary rules not read: **UNVERIFIED** at source.
- **LINE** (Thailand / Taiwan / Japan)
  - MyShop gives a Thai LINE Official Account a product catalog, "Chat Order" and "Checkout Link" even on the free plan. https://lineforbusiness.com/th/learning-hub/MS-B-01 (undated)
  - Brand rules and API limits: **not researched**.
- **KakaoTalk** (Korea), **VK** (Russia; out for sanctions reasons, and Stripe lists luxury-goods export to Russia among prohibited items: https://stripe.com/legal/restricted-businesses, 2026-09-22) and **Douyin**: not researched beyond search listings.

---

## Summary table

| Platform | Native checkout (where) | Automation allowed (what) | Branded-goods hurdle | Verdict for this business |
|---|---|---|---|---|
| Instagram | None since Sept 2025; Shops require own website domain (shop features in US plus about 22 beta countries) | DM API (24 h window; 7 d after Click-to-Direct ad; Human Agent tag 7 d); posting API 100 posts per 24 h; no login-bots | No document up front; reactive takedowns; brand-protection AI hits genuine resellers | Main shop window and live "SOLD" selling. Close in DM with a payment link. Keep authenticity papers ready for appeals. |
| Facebook | None (Shops = website checkout); Marketplace shipping limited to select sellers and countries | Messenger API (24 h / 7 d / tags / sponsored messages) | Same as Instagram | Secondary. Page plus Messenger is the same pattern as Instagram. |
| WhatsApp | Native payment only India (UPI etc.) and Brazil (Pix / links) | Cloud API; free-form only within 24 h of the user's message; templates outside; own AI agent allowed; service messages charged since 1 Oct 2026 (1,000 free per month per number) | Meta Commerce Policy; no impersonating the brand | Best channel to close the order and collect payment in most countries; budget per-message cost. |
| Telegram | Yes, worldwide via bot invoice plus third-party provider (cards, Apple Pay, Google Pay), shipping options in-chat, 0% Telegram fee | Full Bot API: invoices, shipping, receipts, channels, Business-account bots; no spam | Platform imposes none; the payment provider's rules decide (Stripe bans unauthorised brand-name sales) | Only platform where the whole loop (post → answer → order → pay) runs natively and agent-run. Small audience outside some regions. |
| TikTok | TikTok Shop in about 19 seller / 24 buyer markets (US, UK, EU-13, SEA, JP, MX, BR); local entity needed | Posting API private until audited, and the audit refuses in-house tools; DM API 10 msgs per 48 h, not in EEA/UK/CH | Brand qualification / LOA required; US bans gray-market goods; pre-owned luxury invite-only with COA and authenticators | Closed to outlet goods without a brand's authorisation letter. Use for discovery only where DM API works. |
| X | None (Product Drops US only, link out; X Money is US peer-to-peer only) | API pay-per-use, DM auto-replies allowed; post with URL $0.20; no scripting | Counterfeit policy not read (UNVERIFIED) | Low priority. Announcements only. |
| YouTube | None; needs a connected store (Shopify etc.) | Upload API (now public by default, 100 uploads per day); no DM API | Google Merchant counterfeit and reseller-disclosure rules | Not usable for selling without a web shop. Content only. |
| Pinterest | None; website required | Create Pin API | Counterfeit ban; pre-owned allowed in ads; resale marketplaces ads-only | Not usable without a web shop. |
| Snapchat | Store tab beta for verified profiles (checkout mode UNVERIFIED) | No consumer DM API found; ads API | May demand authorisation documents for ads | Not a fit for agent-run DM selling. |
| Whatnot | Yes (live auctions), sellers in 9 countries plus a JP luxury pilot | Not researched | Not researched | Strong for luxury live selling, but it is a marketplace. |

## Three findings that change how this must be built
1. **No social platform lets this business sell inside the app worldwide without a website, except Telegram.**
   - Meta ended in-app checkout in Sept 2025, and even Shops require "the single non-shortened domain through which you sell".
   - YouTube, Pinterest and X send buyers to a website.
   - TikTok Shop checks out in-app but only for locally registered, brand-qualified sellers.
   - So the sale has to close in a chat (Instagram or Messenger DM, WhatsApp, Telegram) with a payment link or bot invoice. At minimum a hosted checkout / payment-link domain is unavoidable.
2. **The authorisation paper is the real gate, and it sits with TikTok and with the payment processor more than with Meta.**
   - TikTok wants a brand or distributor letter and bans gray-market goods in the US.
   - Stripe prohibits "Unauthorised sale of brand-name or designer products".
   - Meta removes genuine luxury listings on brand-protection complaints.
   - The partner stores' purchase invoices and any authorisation chain must travel with every product, and a payment provider that underwrites luxury resale must be secured before launch.
3. **Messaging rules shape the agent design.**
   - Every platform lets the agent answer only after the buyer writes: Instagram/Messenger 24 h (7 d after a click-to-message ad), WhatsApp 24 h then paid templates, TikTok 10 messages per 48 h and not in EEA/UK/CH.
   - WhatsApp service replies became billable on 1 Oct 2026.
   - The account-ban cause on every platform is unofficial automation (logging in as the user, scripting the site), not official-API bots.
   - So the agent must sit on the official APIs, disclose that it is a bot where law requires it, and drive buyers to start the chat (comment-to-DM, click-to-message ads).

## What could not be found or confirmed
- Primary text for: X's counterfeit policy; TikTok's US referral-fee page; Instagram Terms' automation clause; Telegram's current payment-provider list by seller country; whether Snapchat's Store checks out in-app; Singapore WhatsApp payments status; whether X Money has merchant checkout.
- Not researched in depth: KakaoTalk, VK, Douyin, LINE outside Thailand, Whatnot's API and brand rules.
- Legality of selling outlet goods across borders without brand authorisation (trademark exhaustion rules per country): out of scope and not checked. It decides whether "unauthorised" in Stripe's and TikTok's sense applies to this business.
- ChatGPT side-check not run (no browser tools in this helper). Tavily, You.com and Parallel hit quota or rate limits mid-run; Exa (keyless), the Parallel answers it gave, obscura and fetch.py carried the work.
