"""Synthetic probe for AdProducer. Set PYTHONPATH to the pinned inference/adproducer directory."""
import json
from unittest.mock import patch

import product_page as pp

SPEC='<table><tr><th>Capacity</th><td>10 L</td></tr><tr><th>Not included</th><td>No lid</td></tr></table>'
PROMO='<li>Summer sale: 20% off until 31 August 2024, order now</li>'
CROSS='<li>Customers also bought: AquaPure 25 L steel canister</li>'
GOOD='<li>Food-grade steel body that keeps water cool all day</li>'
SHORT='<li>Holds 10 L</li>'
DELIV='<p>Delivery limit: we ship to mainland Germany only.</p>'
OG='<meta property="og:title" content="AquaPure Canister"><meta property="og:description" content="Steel water canister for camping.">'
BODY=f'<h1>AquaPure Canister</h1><ul>{GOOD}{SHORT}{PROMO}</ul>{SPEC}{DELIV}<ul>{CROSS}</ul>'
AZB=f'<span id="productTitle" class="a"> AquaPure Canister </span><div id="feature-bullets"><ul>{GOOD}{SHORT}{PROMO}</ul></div>'
G="https://shop.example/p/1"; A="https://www.amazon.de/dp/TEST"
cases={
"G1 generic": (G, f'<html><head>{OG}</head><body>{BODY}</body></html>'),
"G2 generic, same page plus <link> tag in head": (G, f'<html><head>{OG}<link rel="stylesheet" href="/a.css"></head><body>{BODY}</body></html>'),
"G3 generic, facts moved into <li> of 30+ chars": (G, f'<html><head>{OG}</head><body><ul><li>Capacity: 10 L, measured to the brim</li><li>Not included: the lid is sold separately</li><li>Delivery limit: mainland Germany only</li></ul></body></html>'),
"G4 generic, meta content before property": (G, '<title>AquaPure</title><meta content="Holds 10 L." property="og:description">'),
"G5 generic, 12 menu items ahead of product bullet": (G, f'<head>{OG}</head><ul>'+''.join(f'<li>Menu entry number {i:02d} leading to a category</li>' for i in range(12))+f'</ul><ul>{GOOD}</ul>'),
"A1 amazon": (A, f'{AZB}{SPEC}{DELIV}<ul>{CROSS}</ul>'),
"A2 amazon, own table lacks Capacity, cross-sell table has it": (A, f'{AZB}<table><tr><th>Color</th><td>Silver</td></tr></table><h2>Also bought: other canister</h2><table><tr><th>Capacity</th><td>25 L</td></tr></table>'),
"A3 amazon, 'Capacity' in bullet, table has only Color": (A, '<span id="productTitle">AquaPure</span><div id="feature-bullets"><ul><li>Capacity: 10 L</li></ul></div><table><tr><th>Color</th><td>Silver</td></tr></table>'),
"A4 amazon, no productTitle -> generic fallback": (A, f'<head>{OG}</head>{BODY}'),
"A5 amazon, label Volume instead of Capacity": (A, f'{AZB}<table><tr><th>Volume</th><td>10 L</td></tr></table>'),
}

if __name__ == "__main__":
    with patch.object(pp.requests.sessions.Session, "request", side_effect=AssertionError("unexpected HTTP")):
        for name, (url, markup) in cases.items():
            facts = pp.product_facts(url, markup)
            print(name, json.dumps(facts, ensure_ascii=False))
