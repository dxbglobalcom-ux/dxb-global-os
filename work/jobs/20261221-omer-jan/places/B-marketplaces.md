# B: Etsy, OTTO Market, Cdiscount, OnBuy, Fruugo, ManoMano, Galaxus, Temu EU. Read 2026-12-22
Raw page copies: /tmp/yerler/B/ (file named in [brackets]). Quotes are the place's own words unless marked third-party.

## 0. Findings not asked for that change the business
1. **EU packaging rule (PPWR), on every platform.** Since 12 Aug 2026 a producer selling packaged goods direct to consumers in another EU country must register there and appoint an authorised representative (AR).
   - Etsy says both: https://www.etsy.com/seller-handbook/article/1511440488235 [etsy-ppwr].
   - RELIEF: Council "final green light" 17 Dec 2026 to suspend the AR duty until 1 Jan 2032 for EU-established producers placing under 1 tonne of packaging a year in that member state: https://www.consilium.europa.eu/en/press/press-releases/2026/12/17/simplification-council-greenlights-law-to-cut-red-tape-for-small-packaging-producers (read as a search excerpt). Parliament voted 15 Dec.
   - Commission, IP/26/2610 (read whole through its API): small producers still "need to register with and pay contributions to EPR scheme in the Member States where they market their products"; effect comes 3 days after publication in the Official Journal. UNVERIFIED: whether it is published yet.
   - Who counts as "producer" when the supplier packs and ships: not settled here, legal question.
2. **An OTTO or OnBuy account cannot be the first step for a new seller**: OTTO refuses Lithuanian companies; OnBuy wants 50 reviews from an existing sales platform.

## 1. ETSY
**Dropshipping.** https://help.etsy.com/hc/en-us/articles/23948763872151 [etsy-drop]
- "Drop shipping is not allowed on Etsy, with the limited exception of Craft and Party Supplies."
- "Using production partners, including print-on-demand services, to fulfill and ship orders is allowed on Etsy, as long as the items being sold are the seller's original design (or the buyer's customization)."
- Banned example: a card, tag or note added to an otherwise unaltered item.
- Creativity Standards (10 Jun 2025, older than a year) https://www.etsy.com/legal/creativity/ [etsy-creativity]: "Buyer-personalized items produced by a production partner: Items created using a buyer's unique text or image, produced by a production partner." Example: t-shirt, hat, neon sign.
- NOT production partners, "may result in penalties up to and including account suspension": white-label makers without significant design input, OEM, ODM, "commercial retailers and wholesalers". https://help.etsy.com/hc/en-us/articles/360000336547 [etsy-pp]
  => An unbranded gadget from a dropship catalogue is out; the same supplier engraving the buyer's name on it is in.
**Must be disclosed**
- The production partner, on each listing. Its name may be hidden behind a descriptive title such as "Apparel printer"; its location and what it does are public. The ship-from place must be the partner's. [etsy-pp]
- AI, when the item itself is created with AI. Seller Policy (5 Oct 2026) https://www.etsy.com/legal/sellers/ [etsy-seller]
**AI images.** Listing Image Requirements (5 Nov 2026) https://www.etsy.com/legal/policy/listing-image-requirements/253962679005 [etsy-img]
- "For most products, you must include at least one unedited photo of the actual item against a real background." It need not be the first image. An unedited video does not replace it (help 44297885802647 [etsy-imgq]).
- Other images may use AI if they accurately represent the item. "using AI to create fake inventory" is fraud (handbook 1275449912004 [etsy-ai]). Enforcement: listing removal, up to shop closure. User reports of AI misuse "won't result in immediate enforcement action" at first.
- Exception: print-on-demand on a standard base product may use an authorised stock mockup.
- UNSETTLED: the exception speaks of a partner that "prints your original design". Engraved or buyer-text goods are not named. Creativity Standards allow manufacturer images for "sourced" items; the newer image rule does not repeat it. Safe practice: one real unedited photo of a finished personalised piece, taken by the supplier with rights given.
- First image must show a finished customised item, not a blank or "Your Text Here".
**Papers** [etsy-open] [etsy-ver]
- "Etsy doesn't require sellers to have a business license"; individual, sole proprietor or incorporated. (German trade law still applies; not Etsy's rule.)
- All: government photo ID and selfie (Persona), name, birth date, home address, bank account, debit or credit card.
- Company: name, registered address, number, owners of 25% or more, one document. Germany: Handelsregisterauszug under 3 months (or Gewerbeschein etc.). Lithuania: "Detailed Extract with History from RegistruCentras of less than 3 months".
- Germany and Lithuania both on the Etsy Payments list. No minimum turnover, no supplier invoice, no invitation at sign-up.
- For sales to Germany: LUCID number entered in Shop Manager; WEEE/battery numbers if electrical [etsy-eprde]. Etsy collects EPR numbers for Germany, France, Spain.
- GPSR: manufacturer name, address, e-mail on shop or listing, EU responsible person if maker is outside the EU (handbook 1093438529659, search excerpt).
**Cost** [etsy-fees] [etsy-payments], all excluding VAT
- USD 0.20 per listing per 4 months and per sale; 6.5% of price plus shipping; payment 4% + EUR 0.30 (Germany and Lithuania alike). One-time set-up fee, amount shown only at sign-up (UNVERIFIED). No monthly fee. No regulatory fee for Germany or Lithuania; France 1.14%, Italy 0.80%, Spain 0.88% are for sellers located there [etsy-rof].
- Offsite Ads 15% on ad-made orders; may be switched off below USD 10,000 a year, above it compulsory at 12%; cap USD 100 per order.
- Own arithmetic, EUR 60 order: 3.90 + 2.70 + about 0.20 = about EUR 6.80 (11%); with an Offsite Ads sale about EUR 15.80 (26%).
**How seen** handbook 375461474487 (26 Aug 2025, over a year old) [etsy-hs1]
- Query match (title, 13 tags, attributes, first photo, reviews), then likelihood of purchase, listing quality, reviews, reply rate, case rate. Etsy Ads (daily budget, click auction) do not lift organic rank.
- Video: two per listing, 3 to 15 seconds, sound removed (help 360053206073, [etsy-vid]). So a silent cut-down fits, a talking presenter does not.
**Payout** "New sellers generally have funds eligible for deposit 14 days after a sale" (help 115015747228, excerpt). Weekly on Monday by default. Reserve possible; Etsy's own example is 30% for 45 days, variable up to 90 days, holds up to 180 days [etsy-payments].
**Dispatch** within 30 days unless a processing time is stated [etsy-shipping].
**Size** 87.5 million active buyers Q3 2026; 75% of sales from US buyers (third-party reading of filings, listingsafe.app). Etsy's Q3 letter read by keyword gives no Europe or Germany figure.
**API** yes: "Seller App", own shop only, approval "Automated, near-instant for eligible sellers"; listings, orders, inventory [etsy-app].
**VERDICT: OPEN NOW, only for made-to-order personalised or own-design goods.** Closed for ordinary gadgets and home goods.

## 2. OTTO MARKET
**Dropshipping.** Marketplace terms valid from 1 Oct 2026, 164-page PDF https://contracts.platform.otto.de/Nutzungsbedingungen.pdf [otto-raw.txt]: keyword search finds no word "Dropshipping" and no ban by name. What binds:
- Annex 7, 1.1.2: dispatch "hat in einem Mitgliedsstaat der Europaeischen Union ... zu beginnen". FAQ: "Ein Versand aus Laendern ausserhalb der EU akzeptieren wir nicht." => China direct is closed.
- 1.1.6 neutral or own-brand box; other marketplaces' boxes forbidden. 1.1.7 no prices, no reference to other sales channels in the parcel.
- Tracking number out AND return tracking number for each parcel, both given at dispatch. Carriers DHL, DPD, GLS, Hermes, UPS. Return warehouse in DE, DK, FR, IT, NL, AT, PL, ES, CZ.
- On-time rate at least 92% a month; under 85% in a week can switch goods off at once; seller cancellations under 2%, over 4% same result. Made-to-order lead time up to 12 weeks, others up to 6.
- Contradiction: gruenderplattform.de (third-party) says "ein Dropshipping-Modell ist nicht moeglich"; marketplaice.io (third-party) says it can work with a domestic supplier. OTTO's own answer: UNVERIFIED (needs a written question to OTTO).
**Papers** [otto-form] [otto-check] [otto-anm]
- German company (sole trader without register entry allowed; GmbH, UG, etc.) with its own German VAT ID; Kleinunternehmer section 19 excluded. Also NL, PL, AT, FR; DK pilot; those need OSS. **Lithuania: not accepted.**
- Bank account proof, articles, power of attorney if needed; credit check and video identity check of legal representatives; owners over 25%; SEPA account; LUCID/packaging system details; WEEE number if any; German-language customer service; EAN on every product. Individual admission review; identity check up to 15 working days.
**Cost** EUR 99.90 a month + VAT; total commission (payment 2.7% included, on price incl. VAT and shipping, + VAT): kitchen, lamps, decor, home textiles, toys, tech accessories 15%; electronics 7%; bags 15%; shoes 14 to 18%; accessories 15%; jewellery 22% up to EUR 100 [otto-sort, rates of 1.04.26].
**How seen** Annex 11: clicks, baskets, conversion; language match; product data, price, availability. Same article by several sellers: price, shipping cost, delivery time, with an openly declared bonus for OTTO itself. Paid: Sponsored Product Ads, auction, cost per click [otto-golive]. AI pictures: no rule found; each variant needs a cut-out on white. The product API media list has images and documents only, **no video type** (api.otto.market products-v5).
**Payout** "woechentlich immer donnerstags mit einer Faelligkeit von 14 Tagen" [otto-faq].
**Size** "ueber 13,5 Millionen aktiven Kund*innen", more than 3 million visits a day (undated page).
**API** yes, api.otto.market.
**Outlet goods:** 6.8.1/6.10 "nur ungebrauchte, unbeschaedigte und originalverpackte Produkte"; B-Ware "nur nach Ruecksprache mit OTTO". So flawed or unboxed returns are out as "new". Annex 5a gates adidas, Calvin Klein, Lacoste, PUMA, Tommy Hilfiger (authorisation needed); BOSS, Guess (OTTO sells first); Nike (extra requirements). Selective-brand sellers prove authorisation within 2 weeks of request. 6.2.7: within 2 working days on request prove goods were lawfully placed on the EU market. Dispatch from outside the EU is forbidden. => closed.
**VERDICT: OPEN WITH NAMED PAPERS** only with a German (or NL/PL/AT/FR) company, EU-stock supplier able to give return tracking; ask OTTO in writing first. Not the first step.

## 3. CDISCOUNT
Terms dated 04/01/2027 (already published 18 Dec 2026), 88 pages: https://storage.pardot.com/314321/1797595084bOuDVqkv/2027.01.04_CGMAD_FR.pdf [cd-cg.txt]; read by section, not whole.
**Dropshipping.** Annex 1, C1: "Le Vendeur s'engage a ce que tous les Produits qu'il met en ligne sur Cdiscount Marketplace soient dans ses stocks et immediatement disponibles a la vente." Good-practice charter: "Ne mettre en ligne que des Produits que vous detenez effectivement en stock". The word dropshipping does not occur. By the text, no-stock selling is outside the rule; a contract making the supplier's stock "ours" is an argument, not a permission.
- Handling 1 to 5 working days; tracked parcels Europe 2/5 days, outside Europe 10/14; true dispatch country must be shown; on-time at least 96%; acceptance and dispatch rates 97.5%; import duty paid by seller (DDP); Christmas returns 30 days. Penalty: offers refused, account suspended or closed.
**Papers** [cd-pieces]: company or sole trader in a trade register, any country with an equivalent register. Register extract under 3 months which **must expressly name distance selling or e-commerce**; German one with English translation; passport or ID of director, sometimes selfie; bank certificate in company name (Lithuanian bank accepted); VAT ID; register of beneficial owners. French EPR unique identifiers (own or obtained from the supplier); if missing Cdiscount pays the eco-fees and charges them + 7.3%.
**Cost** EUR 39.99 a month excl. VAT; 15% standard on price incl. VAT + shipping; small appliances 10%; IT accessories 7%; jewellery 20%; not-new goods +2 points [cd-tarifs]. Instalment-payment fee extra.
**How seen** Art. 4.3: text match; product popularity; price incl. shipping, delivery time, sheet quality, ratings; seller performance. Sponsored Products and Sponsored Brands Video (price form not on the page read). YouTube video on product sheets since 09/11/2026 (developer.octopia-io.net changelog). AI images: no rule found by keyword.
**Payout** 1st, 11th, 21st; sale held 7 days when shipped from another EU country (5 France, 15 outside EU); first 30 days of activity +21 days; then a statistical reserve.
**Size** "16 millions de visiteurs unique par mois", 7 million active customers (undated page).
**API** yes (Octopia).
**Outlet goods:** states are neuf / occasion / reconditionne. Charter counts as counterfeit "importer des Produits au sein de l'Union Europeenne sans l'autorisation du titulaire des droits" => goods from partner stores outside the EU are closed unless the brand allowed it. Which papers are asked, and brand gating: UNVERIFIED.
**VERDICT: CLOSED for a no-stock seller by its own text.**

## 4. ONBUY (run by OnCommerce)
**Dropshipping.** Seller Terms v3.0.4 [ob4.txt] keyword search: no rule on dropshipping. 6.6.1 seller responsible for "sourcing, storing, selling and delivering"; 6.6.8 "If the Seller uses a third-party to fulfil an Order, the Seller shall select a non-branded packaging option if such an option is available." => third-party dispatch is foreseen. A newer v3.1.0 (19 Oct 2026) is reported by pratienda.com; its PDF address did not open.
- Handling up to 10 days, delivery 1 to 30 days, order not dispatched in 30 days cancelled.
**Papers** https://onbuy.atlassian.net/wiki/spaces/osa/pages/1518370819 [ob-reg]: "Proven sales history: A link to your sales platform, showing 50 4.5 - 5★ reviews"; GTINs; account in the local currency; photo ID; proof of address under 3 months; returns address or prepaid solution per country; VAT details if applicable. Older sell page: 50 reviews in 12 months, 90% at 4/5 stars.
- UK VAT number not needed for German firms; **Lithuania is missing from the exempt list**, so a Lithuanian firm needs a UK VAT number for the UK sites, not for the others [ob-vat, 2 June]. EU sites: VAT number of the country only if based in it or shipping from it. General list of accepted company countries: UNVERIFIED.
**Cost** GBP 25 a month; 15% standard incl. delivery, electronics 7%, tools 13%, jewellery 20%; minimum GBP 0.25 / EUR 0.30; refund fee 20% of order within a min/max; + VAT. https://www.onbuy.com/gb/terms/our-fees/
**How seen** Lead Listing; fast and free delivery named as key factor [search excerpt of Delivery Setup]. Sponsored ads; price form not read. AI or video rule: UNVERIFIED.
**Payout** "about 7 days after the expected delivery window".
**Size** claims "140M+ global customers", 21 countries: a claim, not a buyer count.
**API** yes on the basic plan.
**Outlet goods:** refurbished, damaged or defective must be labelled; law clause names "parallel importation"; suspected fakes: payout held until proven authentic. Brand gating UNVERIFIED.
**VERDICT: OPEN WITH NAMED PAPERS, later**, after 50 good reviews elsewhere.

## 5. FRUUGO
Terms in force 1 Jan 2026 https://sell.fruugo.com/wp-content/uploads/2025/11/Fruugo-Retailer-TCs-NOVEMBER-2025.pdf [fr-tc.txt]
**Dropshipping.** Not named. 9.2.5(a): "it owns the Product or is authorised by the owner to list the Product ..., the Product is in stock and available for prompt delivery, is new, original and authentic". 4.4.4 mentions "the Retailer's warehouse".
- **4.2.7: "The Retailer must ship from the country in which its account is registered ... unless Fruugo UK or Fruugo Ireland ... give express written consent".** => a German firm needs a supplier shipping from Germany, or written consent.
- Dispatch within 24 h or the stated lead time; tracking recommended, not compulsory; delivery 14 days international, 5 domestic (2022 page).
**Papers**: business registered in a listed country; Germany and Lithuania both retailer countries (Lithuania is not a shopper country) [fr-start, 8 Oct]. LUCID + tax number for Germany, UIN for France, registration for Ireland; GPSR contact and EU responsible person per product ("Unbranded" goods cannot use the brand contact); supplier invoice or declaration for toys, cosmetics, supplements [fr-comp, 20 Nov 2025]. Identity document list at sign-up: UNVERIFIED (page 404).
**Cost** 20% flat of price + shipping, payment and marketing included; no monthly fee; 10,000 free listings a month for a new seller; penalty list: tracking GBP 20-30, counterfeit case GBP 100.
**How seen** 2.3: past sales, then "the commission payable to Fruugo", then seller performance. Fruugo buys Google/Bing/Facebook ads at its own cost. No own ad product or video field seen. Images without text or watermark.
**Payout** weekly, "about 4 weeks after you ship an order".
**Size** not published. **API** feed CSV/XML, plugins, Order API.
**Outlet goods:** must be "new, original and authentic", no other condition; seller warrants parallel-import law; "Only officially licensed products ... for which you can prove legitimate distribution rights" (2022 page). Non-EU partner stores break 4.2.7.
**VERDICT: OPEN WITH NAMED PAPERS**: possible second place, cheap to try since costs come only on sale; slow money; same-country dispatch is the lock.

## 6. MANOMANO (short)
- Seller terms are not public; buyer terms (5 Aug 2026) describe goods shipped by the merchants or by ManoMano. Dropshipping rule UNVERIFIED. Merchant page 404, partner site did not open by fetch, hidden browser returned only the cookie notice.
- Selection by application; EUR 100 a month excl. VAT per country, commission 15 to 25% (third-party: lengow.com, iziflux.com).
- Only DIY, garden, decoration, furniture, pets. **VERDICT: NOT WORTH IT**: monthly fee per country, narrow range.

## 7. GALAXUS GERMANY (short)
Terms https://confdg.atlassian.net/wiki/spaces/VG/pages/171092017364 (v1.2, 2 Jan 2023, old) [gx-tou]
- 3.7 only firms "with their registered office and warehouse in the European Union", valid VAT ID; OSS accepted.
- 9.6 goods must be in the seller's possession "or they must be producible or made available by the seller by the time of dispatch" => supplier dispatch and made-to-order are not excluded. 12.5 seller's name on the parcel.
- "We don't open our online shop to just anyone but only to selected merchants"; interface compulsory. No base fee; commission table not public. Tracking for all above letter size.
- **Outlet goods:** 9.3 "only unused and originally packaged products"; 9.6 first EEA sale by the brand owner or with consent, with evidence of "an intra-European supply chain up to the trademark owner". No brands excluded. => closed for non-EEA stores.
- **VERDICT: OPEN WITH NAMED PAPERS, by selection**; later.

## 8. TEMU EU (deepened: small sellers can enter)
EU agreement, release 3 Sep 2026 https://seller-eu.temu.com/policy-page.html?type=10 ; fulfilment policy type=31 ; EPR type=50 ; code of conduct type=38
**Dropshipping.** Keyword search of 13 policy pages: no word on dropshipping or on own stock. 9.1: "You are solely responsible and bear all risks for the source, offer, sale and fulfillment of Your Products". 9.3 (carrier outside its list): be the seller, put a packing list (and invoice where law asks) in each parcel, identify yourself as seller. Silence is not a permission; rules behind login UNVERIFIED.
- Tracking by the ship date; Temu may deduct for late, out-of-stock, false tracking; may fill the order from another seller at our cost. Amounts (third-party, profitkonsole.de): up to EUR 5 late; EUR 10 or 60% for false tracking.
**Papers** [tm-home]: company, partnership, sole trader or individual; registration number, address, ID of owners/representatives; proof of address; card. No fee. Review normally one business day. EPR numbers or Temu's paid service. Company-country list UNVERIFIED (a Lithuanian site exists).
**Cost** third-party (profitkonsole.de, 4 Dec 2026): 11% added on top of seller's base price, 7.5% electronics; shipping free to customer from EUR 30, paid by seller.
**How seen** agreement 2.3(1): match of product features (title, category, price, images, store) to the search, and buyer history; paid ads give "preferential ranking"; ads.temu.com with daily budget and return target. One video up to 60 s per listing (third-party). 10.4: Temu may discount the retail price.
**Payout** 14 days after delivery; new sellers 10% reserve (third-party).
**Size** 124 million average monthly EU users, first half 2026 (third-party quoting Temu's DSA report).
**API** partner-eu.temu.com, listing, stock, price, orders. Whether a single seller gets own access: UNVERIFIED.
**Outlet goods:** second-hand only for registered second-hand shops, books and consumer electronics; genuine branded goods may be titled "Trademark + Product Name" (US academy page). Papers and EEA rule: UNVERIFIED.
**VERDICT: OPEN NOW on paper**, but a price-war shelf; only for cheap goods with EU stock and very low cost. Test last.

## 9. Method notes
- WebSearch tool absent for this seat; Tavily and Parallel used. OnBuy blocks fetch and camofox; the hidden Chrome opened it. WebFetch not used.
- Earlier study corrected: oe `pazaryerleri-giris.md` calls OnBuy, Cdiscount and Fruugo "EASY". OnBuy needs 50 reviews; Cdiscount needs own stock; Fruugo needs same-country dispatch.
