# J. First real run of the finder: eight goods, not twenty

Read 2026-12-22, 21:38 to 23:35. Raw data `~/.local/share/dxb/factory-evidence-20261222/J-data/`; one real picture each in `J-data/final/` (sheet: `00-sheet.jpg`), for our own look only.
Grades: MEASURED unless marked. C = calculated. O = my judgement.

## 0. Result
- Eight are given, not twenty. Four pass the gates I could test; four have one named open point. Seven more are a reserve and are NOT recommended.
- Only seven of the eight are not jewellery; twelve were asked. Filling up would have meant goods Amazon.de sells for less.
- Pattern: what survives is made from the buyer's own data (route, course, airport, two countries). A drawing machine makes it, a printer in the EU ships it, nobody can undercut the identical item because there is none.
- No sale, order or margin of any shop was seen. A running ad is a sign, not proof.

## 1. How it was looked for
| Step | Count |
|---|---|
| Meta Ad Library searches that gave ads: US, then Germany, UAE, Australia | 76 (9 more came back empty, listed in `empty.tsv`) |
| Different ads read (active today AND already running on 7 Dec, so 14+ days) | 3,680 |
| Advertiser pages / shops / shop-product pairs | 1,063 / 769 / 2,077 (1,008 with a product page) |
| Goods judged one by one by name, picture or price | 204: 189 dropped (`J-data/dropped.txt`), 15 kept |
| Priced at AliExpress or Amazon.de / shop pages read | about 60 kinds / 76 |
Meta: one page every 15-20 seconds. Each empty answer was checked against a search known to have ads; the check never failed, so no throttle today.
"First seen" is the start date of the oldest ad FOUND, a lower bound. The wording filter is mine; other goods exist.

### Why 189 were dropped (one main reason each; O)
| Reason | Count |
|---|---|
| cheaper twin or crowd on Amazon.de | 49 |
| outside our halal line | 23 |
| health, food, cosmetics, children | 21 |
| several shops with the same thing | 21 |
| no supplier for one piece, heavy, or hand-made in America | 17 |
| sizes or clothing | 15 |
| brand or copied design | 15 |
| radio, mains or dear electronics without papers seen | 14 |
| leaves too little | 14 |

## 2. Money
Script `J-data/bin/left.py`, output `left-output.txt`.
- Germany: price/1.19 - goods and delivery - 3 % payment - 5 % returns (places/calc.py). From China + EUR 3 duty + EUR 2 handling. AliExpress' price includes German VAT, counted as lost. Printful's VAT is counted as recovered (needs our VAT number).
- Switzerland, Australia, UAE: H/calc.py, below the registration limits; Printful's own delivery table; goods from China by H's freight (0.3 kg), goods price split out by me (C).
- No advertising, packaging register, accounting or platform fee inside. Selling prices are my proposals (O).

| # | Goods | Price DE/CH/AU/UAE, EUR | Left DE | CH | AU | UAE |
|---|---|---|---|---|---|---|
| 1 | Race route print 50x70 | 34.95/39.90/39.90/44.90 | 10.19 | 15.02 | 18.82 | 16.39 |
| 2 | Golf course, framed 30x40 | 69.90/79.90/79.90/84.90 | 16.98 | 32.57 | 34.67 | 28.93 |
| 2b | Golf course poster 50x70 | 37.95/44.90/44.90/49.90 | 12.47 | 19.62 | 23.42 | 20.75 |
| 3 | First solo flight, framed 30x40 | 74.90/84.90/84.90/84.90 | 20.78 | 37.17 | 39.27 | 28.93 |
| 4 | Two-homes map 30x40 | 34.95/39.90/39.90/49.90 | 12.23 | 17.07 | 20.87 | 22.79 |
| 5 | Quran verse, framed 30x40 | 69.90/79.90/79.90/79.90 | 16.98 | 32.57 | 34.67 | 24.57 |
| 6 | Bismillah metal sign | 44.90/49.90/49.90/44.90 | 13.95 | 31.30 | 34.18 | 25.89 |
| 7 | Book embosser | 44.95/49.90/40.95/44.90 | 10.89, but 2.49 at Amazon's 33.90 | 28.70 | 23.34 | 23.28 |
| 8 | Handwriting necklace | 49.95 | 15.53 | - | - | - |
At the German rival's 29.99, race route leaves 6.42.

## 3. Suppliers and their written return rules
**Printful (EU, based in Latvia), for 1-5.** Incl. VAT: poster 30x40 EUR 12.08, 50x70 14.51; framed with mat 30x40 36.35. Delivery Germany 4.99 / framed 6.69; Switzerland 9.49 / 10.39; Australia 5.69 / 8.29; UAE ("Worldwide") 10.59 / 14.59. Date shown for Germany: 26-29 December (posters), 28-30 December (framed). Days to UAE, CH, AU not read. printful.com/custom/wall-art , /shipping (rate table).
Rule: "we do not refund orders for buyer's remorse"; it cites the EU exception for goods made to the consumer's wishes; its own faults at its cost (printful.com/policies/returns). So no change-of-mind road; not needed where the buyer gives the data.
Framed 50x70 is a trap: 67.96 + 21.89 delivery.

**AliExpress (6, 7).** Items show "Rueckgabe bis 90 Tage kostenlos" (free return, 90 days) on ordinary goods; on goods with a name only the general policy link, so NO free return.
- "Zoelle werden an der Kasse berechnet" = duty extra at checkout. "Keine Einfuhrkosten" = none; the ones I opened said "Versand von EU" (EU stock), delivery 2-8 days.
- UAE pages say "VAT included" on many, "not included" on some.

**Ownprint (NL, 8):** no returns, own faults remade free (places/D-money.md). Nickel report not seen.

**Not reached:** CJ (robot check, two roads), 1688 (asks for a login), Alibaba and Made-in-China (check page). So the 1688/Alibaba lower mark is MISSING. DHgate opened: embosser USD 21.44-23.83 a piece, dearer than AliExpress.

## 4. The eight
### 1. Race or tour route as wall print (buyer sends the GPS file)
- Sold by: epiclines.de, own-name shop, posters from EUR 29.99, 2 ads in Germany since 29 Nov (23 days). drawscape.io/race-maps, US, since 22 Nov (30 days); price not shown on the page read.
- Amazon.de: no route print found (0 "bought" badges on 40); UAE none; Australia none.
- Crowd: 1 advertiser for "poster strecke marathon" in Germany.
- Commission: no offer found. Papers: ordinary print; no race logo or name mark.
- Content: the red line draws itself across the city, then hangs on the wall with the time beneath.
- Could fail: runners make it free in an app; epiclines is cheaper. **Confidence: middle** (exact goods, twice, one already in Germany; both young).

### 2. The golfer's home course as a print, with name and best round
- Sold by: golfcourseprint.com, own name, 8 ads since 28 Oct (55 days), EUR 27.95-118.95. brushandbirdie.com since 30 Oct.
- Amazon.de, UAE, Australia: no custom course print. Germany: 0 ads for "golfplatz poster".
- AliExpress prints of famous courses from 11.89 (not chosen: club names).
- Papers: ordinary print. The club's logo is never used; whether a club's NAME on a paid print is safe: UNVERIFIED.
- Content: aerial view fades into the drawing: "The 7th, where Dad beat me."
- Could fail: few golfers in Germany. **Confidence: middle** (best margin with 55 days of ads; fits UAE, Australia, Switzerland).

### 3. First solo flight: the airfield's runways, date, aircraft, instructor
- Sold by: skybirdsupply.com, own-name pilot shop, USD 89-299, 1 ad since 2 Oct (81 days), product made Jan 2025.
- Amazon.de, "erster alleinflug": no such print. Commission: none found.
- Papers: ordinary print. Content: the soaked shirt, the runway drawn, the name written in.
- Could fail: tiny market; one ad only. **Confidence: middle to low**; costs almost nothing once 1 and 2 exist.

### 4. Two homes: two countries joined by a line, with a sentence
- Sold by: lotsy.co.uk, map-gift shop, EUR 23.95 up, product made Jan 2024; 14 ads since 17 Nov (35 days), aimed at the US (11), Australia (8) AND the UAE (5).
- Amazon.de: two-CITY posters at 9.90-14.90 (Zoodor, Mountiki). UAE nearest: AED 183 (EUR 46.61). Germany: 0 ads for "poster zwei orte".
- Papers: ordinary print. Content: "Mum in Izmir, me in Dubai": the line is drawn while the phone rings.
- Could fail: German twins at a third of the price. **Confidence: middle for UAE and Australia, low for Germany.**

### 5. Quran verse in a frame, our own calligraphy page (open: return road)
- Sold by: neanour.com, own name, 45 goods, EUR 89-419, 2 ads since 19 Oct (64 days).
- Amazon.de: prints 10.00-113.99; UAE metal and prints median about AED 200.
- Open: not made to order, so a German buyer may send it back and Printful does not take it. Each one costs us about EUR 36. A family name under the verse MAY remove the right: UNVERIFIED.
- Papers: ordinary print; the text checked letter by letter by someone who can read it. The CEO decides whether verses are sold at all.
- Content: an empty wall, the evening before Ramadan (about 8 Feb 2027, O), the frame goes up.
- **Confidence: middle to low.**

### 6. Bismillah wall sign in metal (open: whose drawing is it)
- Sold by: islamicwallartstore.com, own-name niche shop, EUR 66.95-149.95; 27 ads since 12 Oct (71 days), also UAE and Australia.
- Supplier: AliExpress 1005010214919916, EUR 15.19 delivered to Germany 29 Dec-1 Jan, 311 sold, free return 90 days, duty extra; a buyer calls it "a little small". UAE page for it was refused; a similar 20x20 cm sign AED 48.45 shown price (AED 23.25 new customers).
- Amazon.de: iwa concept 39.90-103.90, Tubibu 39.99; no "bought" badge on 40. UAE AED 103-229. Galaxus CHF 139.
- Germany: 0 ads for "islamische wandkunst".
- Papers: none special (iron). Open: the seller's right to the drawing; ask for our own drawing cut instead.
- Commission: Amazon.de lists the iwa signs, household rate 3 % (places/C-social.md).
- Content: hand passes over a bare door frame, the word in shadow appears. Could fail: Amazon.de shows no demand badge. **Confidence: middle to low.**

### 7. Book embosser "from the library of ..." (open: crowded abroad)
- Sold by: mybookembosser.com EUR 40.95, 42 ads since 24 Jul; thewhisperingpages.com 42.95, 60 since 13 May; stampedpages.com 43.95, 47 since 19 May; callie.com since Dec 2024. The strongest advertising seen today.
- Australia already full (94 ads by 5 shops). UAE: 4 ads of one shop. Germany: 0 ads for "praegestempel buch".
- Supplier: AliExpress 1005012968491943 "one set" 18.29; 1005013030167519 17.99, 348 sold, 1-5 Jan. **Trap:** 17.99 is the holder without the plate ("Only Clip"); the full price could not be read. DHgate full piece about EUR 20-22. No free return.
- Amazon.de 14.99-44.90, best seller type 33.90 (100+ a month). UAE AED 53.79-199.99.
- Papers: none special. Content: hands press the page, the name rises from the paper.
- **Confidence: middle for UAE and Switzerland; do not start in Germany.**

### 8. Necklace with a loved one's handwriting (open: nickel paper)
- Sold by: bellaoliviagifts.com, EUR 53.95-106.95, 2 ads since 29 Nov (23 days).
- Supplier: Ownprint (NL): 12 + 3.50 back engraving + 6.95. That it engraves an uploaded handwriting: UNVERIFIED. CH, AU, UAE delivery not confirmed.
- Amazon.de 34.99-59.90. Papers: nickel report before listing.
- Content: grandmother's shopping list becomes the pendant. **Confidence: low to middle.**

## 5. Reserve, with what stops each
| Goods | Signal | What stops it |
|---|---|---|
| Rider key holder with name | zalioe.com, 21 ads since 7 Sep, EUR 35 | Amazon.de same idea 27.99: leaves about 6; general gift shop |
| Floating Saturn lamp | creative.lighting since 7 Aug, in Germany since 24 Sep, EUR 129.95 | mains device, no safety papers seen; AliExpress 59.69, free return; leaves about 26 before unknown delivery |
| Quilted travel bag | maisonginza.com, 35 ads since 11 May, EUR 52.95 | the same bag not found; a similar one 20.19 from EU stock, free return: leaves about 10 |
| Solar wind sculpture | cyanoasis.com since 10 Nov, USD 129.99 | same piece not found; spring goods; similar 17.19, AED 73.99 |
| Voice as wall picture | artsyvoiceprint.com since 4 Sep | sold with songs; voice-only version unproven |
| Arabic name necklace | noorqalb.com since 21 Nov, EUR 39.90 | cut-out name: no EU maker found; nickel |
| Grandson bracelet with card | ziella.com, 40 ads since 27 Oct, EUR 37.95 up | same piece not found; Amazon.de 17.99-19.99; nickel |

## 6. What was not done, and why
- TikTok ad library, Google Ads Transparency, Reddit, Pinterest and Google Trends were NOT searched. TikTok search was tried once and returned an error; Meta stayed open and took the time.
- No TikTok Shop or OTTO offer checked for any candidate.
- CJ, 1688, Alibaba, Made-in-China, Temu: closed to us. AliExpress opened only in the stealth reader and closed near the end; I solved no check.
- Etsy refused (403): it is the main place for made-to-name goods, so "no twin" means none on Amazon and Galaxus.
- Local prices in Switzerland and Australia: Galaxus and Amazon.com.au only, thin (the Australian page was opened from Germany).
- Germany's gap is measured by one or two German words per item, not proven.
- Map data for 1-4 carries a licence duty to name its source: UNVERIFIED, to be read before the first print.
- No piece ordered, no supplier asked.
