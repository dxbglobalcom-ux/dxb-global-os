# D-money: what one order leaves (all read 2026-12-22 unless dated)

Raw page copies: /tmp/yerler/D/*.txt. Script: /tmp/yerler/D/calc.py, output calc-output.txt.

## 0. Findings that change the business
1. Old table's total is right for a PLATED piece without back engraving, by coincidence of composition: 15.00+3.95 = 18.95 = 12.00+6.95; two: 30.00+3.95 = 33.95 = 24.00+9.95. The components were wrong, the sums were not.
2. Ownprint orders are paid one at a time by hand. FAQ: "Currently, each order needs to be paid individually. We're actively working on introducing an automatic payment feature." https://www.ownprint.co/faq . Orders sync by themselves, payment does not; production starts only after payment. No public API found.
3. dropXL (vidaXL) stopped taking change-of-mind returns for Germany: "For order placed in DE, LU and BE from 09-28-2026 onwards, aftersales service request with reason Not As Expected will not be accepted." https://www.dropxl.com/standard-return.html . BigBuy: "BigBuy will not accept the return in any case" (goods in perfect condition) https://www.bigbuy.eu/en/guarantee.html ; terms 4.2 "The right of withdrawal is precluded". NOTE: dropXL T&C art. 9.1 still describes a 14-day return route; the two pages disagree, the dated page is newer. A German consumer keeps the 14-day withdrawal right on such goods; goods made to the consumer's own specification are excluded: BGB 312g(2) no.1 https://www.gesetze-im-internet.de/bgb/__312g.html . Whether a stock design with no buyer text falls under it: UNVERIFIED (likely not: nothing individual is chosen).
4. Ownprint's own showcase German seller: EUR 121,907 over 3,548 orders (3 years) = EUR 34.36 an order, not 59.95. https://www.ownprint.co/print-on-demand-success-stories/andrea . Whether that revenue includes delivery/VAT is not stated.

## 1. Ownprint
| Point | Confirmed | Page |
|---|---|---|
| Steel 11 / plated 12 | YES, "from"; not for every piece (below) | /pricing, /faq |
| Back engraving +3.50 | YES | /pricing |
| Message card free | YES; branded thank-you card 0.35, optional; unbranded one free | /pricing, /faq |
| Delivery 6.95, +3 each further | YES, USA/UK/EU same; tracked PostNL | /pricing, /policies/shipping-policy |
| Making 2-5 working days | YES, + up to 2 working days until carrier scan | /shipping |
| Delivery 1-10 working days | YES overall; after dispatch DE 2-3, AT 3-4, FR 2-4, PL 3-5, LT 6-10 | /shipping-times |
| VAT | "Our prices are net"; added on top. EU business with valid VAT number (not Dutch): 0 %, reverse charge. No number: rate of delivery country. Delivery inside NL: always 21 % | /made-to-order-jewelry-supplier-europe, /blog/vat-print-on-demand-europe (updated 2026-09-23) |
| Returns | none accepted, no refunds; own error remade and resent free; wrong text/address from us or customer: our cost; lost parcel with right address reshipped free | /policies/returns-refunds-policy, /faq |
| Photographs | terms: "Only the Merchants of this website are allowed to use our content. Content that shall be used by merchants are: Photos, descriptions, titles, marketing materials." Right exists only while a merchant with an account. Altering them by AI or using them in paid films: not mentioned, UNVERIFIED | /policies/terms-of-service (updated 2026-10-01) |
| Connections | Shopify, Etsy, WooCommerce, Squarespace. WooCommerce lacks the built-in personalisation: buyer text needs a Product Add-Ons type plugin. Amazon, eBay, TikTok: through Shopify, else manual order or CSV | /faq, /manual-bulk-orders-via-csv |
| White label | sender name ours, no Ownprint mark or invoice; branded box 1.10-1.50, minimum 48 + EUR 30 stamp | /faq |
| Papers | none to open an account; VAT number for 0 %. GPSR person supplied: Print-on-Demand B.V., Rotterdam. LUCID + dual system stay OURS (example: 500 orders = 36 kg = about EUR 41 a year, minimum about 39) | /updates/eu-gpsr-compliance-guide, /german-packaging-law |
| Monthly fee | 0 | /pricing |

Products (54 product pages read, base prices as printed; plated +1.00 on most): 11.00 necklaces (coin, heart, tag, bar, vertical bar, 3D bar in link/Cuban/paperclip chain), keychains/keyrings, coin and bangle bracelet; 12.00 braided cord bracelet; 13.00 bar and Figaro bracelet; 13.50 necklaces with birthstone; 16.00 bracelets with birthstone; 16.50 men's leather bracelet; 17.00 pearl gold coin bracelet; 19.50 pearl necklaces. The pricing page's "Prices apply to all jewelry types" is contradicted by these product pages.

## 2. Sale table
EUR 0.35 card kept as ordered, though it is optional (message card free): without it every cell is 0.35 higher. Not included: ad cost unless stated, LUCID, accounting, marketplace listing/payment/offsite-ad fees, VAT on the commission. Needs a valid EU VAT number.
```
V=.19;R=.05;C=.35
def left(g,goods,ship,fee,card=C,ad=0): 
    return g/(1+V)-goods-ship-card-fee*g-R*g-ad
F='left = G/1.19 - goods - delivery - card - fee%*G - 5%*G - ad'
print(F)
print('CHECK old table: one',round(left(59.95,15,3.95,.03),2),'two',round(left(89.90,30,3.95,.03),2),'| ad 24:',round(left(59.95,15,3.95,.03,ad=24),2),round(left(89.90,30,3.95,.03,ad=24),2))
cases={'steel, front only':11,'plated, front only':12,'steel + back engraving':14.5,'plated + back engraving':15.5}
fees=[('own shop, 3% pay',.03,0),('own shop, ad 24',.03,24)]+[(f'marketplace {int(x*100)}%',x,0) for x in(.10,.13,.15,.20)]
for card in(.35,0):
  print('\ncard',card); print('| row |',' | '.join(f'{k} one / two' for k in cases),'|')
  for n,f,ad in fees: print('|',n,'|',' | '.join(f'{left(59.95,c,6.95,f,card,ad):.2f} / {left(89.90,2*c,9.95,f,card,ad):.2f}' for c in cases.values()),'|')
print('\nworked, plated: one 59.95/1.19 =%.2f; pay %.2f; returns %.2f | two net %.2f pay %.2f returns %.2f'%(59.95/1.19,.03*59.95,.05*59.95,89.9/1.19,.03*89.9,.05*89.9))
print('no VAT number (19% added to goods+delivery+card), plated: ',round(59.95/1.19-(12+6.95+.35)*1.19-.08*59.95,2),round(89.9/1.19-(24+9.95+.35)*1.19-.08*89.9,2))
g=121907/3548; print('Andrea average order',round(g,2),'left on steel one piece, German VAT, 3% fee',round(left(g,11,6.95,.03),2),' plated',round(left(g,12,6.95,.03),2))
for p in(39.95,44.95,49.95): print('sale',p,'plated one',round(left(p,12,6.95,.03),2))
print('break-even ad cost, plated one/two',round(left(59.95,12,6.95,.03),2),round(left(89.9,24,9.95,.03),2))
print('\nOTHER SUPPLIERS: left = G/1.19 - goods - delivery - 3%G - 5%G')
def o(n,g,cost,note=''): print(f'{n}: sale {g} net {g/1.19:.2f} goods+delivery {cost:.2f} left {g/1.19-cost-.08*g:.2f} {note}')
for n,w,m in(('dropXL cat crate',65.70,65.99),('dropXL pet barrier',50.71,51.99)):
  for d in(.12,.20,.23): o(f'{n} discount {d:.0%}',m,w/1.19*(1-d),f'(Amazon price {m}, vidaxl.de {w})')
for n,s,m in(('SONGMICS KKS013 kitchen rack',46.99,46.99),('SONGMICS BSC365 crate rack',64.99,59.99)):
  for d in(.12,.20): o(f'{n} discount {d:.0%}',s,s/1.19*(1-d),f'(floor price {s}; Amazon {m})')
for n,r,mg,m in(('BigBuy Dolver airer',54.90,.19,38.14),('BigBuy Glarisse mirror',59.90,.15,41.23)):
  dp=r/1.19*(1-mg); o(n+' at RRP before delivery',r,dp); o(n+' at market before delivery',m,dp,f'(market {m}, implied DP {dp:.2f} INFERRED)')
  print('   max goods+delivery for zero at market:',round(m/1.19-.08*m,2),' for 15 left:',round(m/1.19-.08*m-15,2))
import re,statistics as s
t=open('/tmp/yerler/D/bb-inno.txt').read(); x=[int(a) for a in re.findall(r'^\s*(\d+)%\s*$',t,re.M)]
print('BigBuy InnovaGoods published margins n',len(x),'min',min(x),'median',s.median(x),'max',max(x))
g=59.95; mg=s.median(x)/100; print('at RRP 59.95, median margin, before delivery:',round(g/1.19*mg-.08*g,2))
--- output
left = G/1.19 - goods - delivery - card - fee%*G - 5%*G - ad
CHECK old table: one 26.28 two 34.05 | ad 24: 2.28 10.05

card 0.35
| row | steel, front only one / two | plated, front only one / two | steel + back engraving one / two | plated + back engraving one / two |
| own shop, 3% pay | 27.28 / 36.05 | 26.28 / 34.05 | 23.78 / 29.05 | 22.78 / 27.05 |
| own shop, ad 24 | 3.28 / 12.05 | 2.28 / 10.05 | -0.22 / 5.05 | -1.22 / 3.05 |
| marketplace 10% | 23.09 / 29.76 | 22.09 / 27.76 | 19.59 / 22.76 | 18.59 / 20.76 |
| marketplace 13% | 21.29 / 27.06 | 20.29 / 25.06 | 17.79 / 20.06 | 16.79 / 18.06 |
| marketplace 15% | 20.09 / 25.27 | 19.09 / 23.27 | 16.59 / 18.27 | 15.59 / 16.27 |
| marketplace 20% | 17.09 / 20.77 | 16.09 / 18.77 | 13.59 / 13.77 | 12.59 / 11.77 |

card 0
| row | steel, front only one / two | plated, front only one / two | steel + back engraving one / two | plated + back engraving one / two |
| own shop, 3% pay | 27.63 / 36.40 | 26.63 / 34.40 | 24.13 / 29.40 | 23.13 / 27.40 |
| own shop, ad 24 | 3.63 / 12.40 | 2.63 / 10.40 | 0.13 / 5.40 | -0.87 / 3.40 |
| marketplace 10% | 23.44 / 30.11 | 22.44 / 28.11 | 19.94 / 23.11 | 18.94 / 21.11 |
| marketplace 13% | 21.64 / 27.41 | 20.64 / 25.41 | 18.14 / 20.41 | 17.14 / 18.41 |
| marketplace 15% | 20.44 / 25.62 | 19.44 / 23.62 | 16.94 / 18.62 | 15.94 / 16.62 |
| marketplace 20% | 17.44 / 21.12 | 16.44 / 19.12 | 13.94 / 14.12 | 12.94 / 12.12 |

worked, plated: one 59.95/1.19 =50.38; pay 1.80; returns 3.00 | two net 75.55 pay 2.70 returns 4.50
no VAT number (19% added to goods+delivery+card), plated:  22.62 27.54
Andrea average order 34.36 left on steel one piece, German VAT, 3% fee 7.82  plated 6.82
sale 39.95 plated one 11.08
sale 44.95 plated one 14.88
sale 49.95 plated one 18.68
break-even ad cost, plated one/two 26.28 34.05

OTHER SUPPLIERS: left = G/1.19 - goods - delivery - 3%G - 5%G
dropXL cat crate discount 12%: sale 65.99 net 55.45 goods+delivery 48.58 left 1.59 (Amazon price 65.99, vidaxl.de 65.7)
dropXL cat crate discount 20%: sale 65.99 net 55.45 goods+delivery 44.17 left 6.01 (Amazon price 65.99, vidaxl.de 65.7)
dropXL cat crate discount 23%: sale 65.99 net 55.45 goods+delivery 42.51 left 7.66 (Amazon price 65.99, vidaxl.de 65.7)
dropXL pet barrier discount 12%: sale 51.99 net 43.69 goods+delivery 37.50 left 2.03 (Amazon price 51.99, vidaxl.de 50.71)
dropXL pet barrier discount 20%: sale 51.99 net 43.69 goods+delivery 34.09 left 5.44 (Amazon price 51.99, vidaxl.de 50.71)
dropXL pet barrier discount 23%: sale 51.99 net 43.69 goods+delivery 32.81 left 6.72 (Amazon price 51.99, vidaxl.de 50.71)
SONGMICS KKS013 kitchen rack discount 12%: sale 46.99 net 39.49 goods+delivery 34.75 left 0.98 (floor price 46.99; Amazon 46.99)
SONGMICS KKS013 kitchen rack discount 20%: sale 46.99 net 39.49 goods+delivery 31.59 left 4.14 (floor price 46.99; Amazon 46.99)
SONGMICS BSC365 crate rack discount 12%: sale 64.99 net 54.61 goods+delivery 48.06 left 1.35 (floor price 64.99; Amazon 59.99)
SONGMICS BSC365 crate rack discount 20%: sale 64.99 net 54.61 goods+delivery 43.69 left 5.72 (floor price 64.99; Amazon 59.99)
BigBuy Dolver airer at RRP before delivery: sale 54.9 net 46.13 goods+delivery 37.37 left 4.37 
BigBuy Dolver airer at market before delivery: sale 38.14 net 32.05 goods+delivery 37.37 left -8.37 (market 38.14, implied DP 37.37 INFERRED)
   max goods+delivery for zero at market: 29.0  for 15 left: 14.0
BigBuy Glarisse mirror at RRP before delivery: sale 59.9 net 50.34 goods+delivery 42.79 left 2.76 
BigBuy Glarisse mirror at market before delivery: sale 41.23 net 34.65 goods+delivery 42.79 left -11.44 (market 41.23, implied DP 42.79 INFERRED)
   max goods+delivery for zero at market: 31.35  for 15 left: 16.35
BigBuy InnovaGoods published margins n 50 min 7 median 24.0 max 35
at RRP 59.95, median margin, before delivery: 7.29
```

## 3. Other suppliers
### dropXL (successor of dropshippingXL; vidaXL goods)
- dropshippingxl.com answers "Site offline". dropxl.com is live: EUR 30/month per delivery country, PayPal only; delivery included in price outside Australia (T&C 4.2.2); prices ex VAT, visible only after sign-up.
- Discount vs vidaXL webshop price ex VAT: Germany "up to 23 %", "not guaranteed for each product"; calculator footnote 12-20 %. https://www.dropxl.com/de/pricing.html
- Papers (T&C 3.1-3.2.2): company or sole trader; tax number validated by VIES; may be asked: photo ID, live face check, register extract, VAT papers, address proof, bank proof, notarised papers. Contract party GRW Trading FZE, Dubai.
- Dispatch within 2 working days (8.1); delivery days only in feed. vidaxl.de itself shows 2-5 Werktage on idealo. Feed + API + automatic wallet payment (6.2). Marketplaces allowed. Brand must be shown as vidaXL (14.4); no own logo; no invoice in parcel. Own photos usable by registered sellers (FAQ).
- Goods: (a) Katzenkiste Sonoma-Eiche 100x49x45, badge Bestseller, vidaxl.de 65.70; Amazon.de vidaXL listing 65.99; idealo/voelkner 65.99. (b) Haustier-Barriere 82.5x125, badge Bestseller, vidaxl.de 50.71; Amazon.de 51.99 (8 other new offers from 51.08). Supplier sells at the same price to the public itself.
### BigBuy (Spain)
- Packs https://www.bigbuy.eu/es/packs-mayoristas.html : B2B 0 (no dropshipping sync), Ecommerce 74.17/month paid yearly (89 monthly per third-party reading 2026-09-22), Marketplace 99.17 (119 monthly, third-party); +89 joining fee each. Connectors extra: https://www.bigbuy.eu/es/integraciones-mip.html shows discounted 49-169 each; WooCommerce 149 is third-party (names are images). Includes Allegro, Amazon, eBay, Kaufland, MediaMarkt DE, ManoMano, Leroy Merlin, WooCommerce, Shopify, Prestashop, Wix. API + CSV/XML from the Ecommerce pack.
- Prices net of VAT; 0 % with VIES-valid number. Preparation 24/48 h. Delivery fee and transit days to Germany: only after login, NOT MEASURED.
- Images only while a pack is active (terms 4.8). Wholesale prices hidden; "Approximate margin" is public. Demo CSV (goods dated 2022) shows PVP_BIGBUY and PVD columns; reading the margin as (PVP-PVD)/PVP is my INFERENCE.
- 50 InnovaGoods (its own brand) items read: margin 7-35 %, median 24 % of recommended price, before delivery.
- Goods: (a) Dolver 24-bar airer, first on its "Winning products" page, margin 19 %; InnovaGoods own shop 54.90; Amazon.de 38.14; idealo 34.54. (b) Glarisse vanity mirror, margin 15 %; own shop 59.90; idealo 41.23. Implied wholesale 37.37 and 42.79 exceeds the net value of the market price (32.05 / 34.65). Implied from the InnovaGoods shop price; true wholesale needs an account.
### SONGMICS HOME (EUZIEL International GmbH, Witten, Germany)
- https://www.songmics.de/pages/business-cooperation : no fee stated; 12 % welcome discount, up to 20 %; VAT-free with VAT number; stock list online, no API stated. NOT sellable on Amazon, eBay, Houzz, Kaufland, ManoMano, Otto and others; resale price may not be under its own site; parcels carry its brand logo. Delivery in Germany free, 4-9 working days (/policies/shipping-policy). Papers: registration form; exact list not shown.
- Goods: kitchen rack KKS013KD02: site 46.99, Amazon.de 46.99. Crate rack BSC365K101: site 64.99, Amazon.de 59.99 ("100+ bought in past month"). The second cannot be sold at Amazon's price under its rule.
### Checked, no pair of goods possible
- CJdropshipping Germany warehouse https://de.cjdropshipping.com/ : public list showed four goods, all eyelash-lift kits, 11.02-17.46 USD, stock 37-64. Category pages gave a robot check (not solved). No monthly fee; API exists. China stock not costed.
- AW Dropship Europe (Trnava, Slovakia) https://www.aw-dropship.eu/ : giftware, 7,500+; free, no subscription; Germany 5.85 (to 1 kg), 5.90 (1-2), 7.55 (2-3), 7.85 (3-30), 2-3 working days; WooCommerce, eBay, TikTok Shop, Shopify, Wix, API; unmarked parcels; accepts 14-day returns from us; EU VAT number for 0 %. Prices after login: margin NOT MEASURED. Best remaining candidate to open an account with.
- Sirocco (Kleve, German wholesaler) https://sirocco.de/dropshipping/ : garden/yard, neutral dispatch, 1-3 working days, 9.95 a parcel, trade registration + VAT ID, API/feed only from 50 orders a month; prices after login.
- Aosom.de B2B page: HTTP 403 to plain fetch; not pursued.
