# Offline evidence review

This pilot groups user-supplied prospect records by market and company domain, retains the original rows and returns a localized review checklist. It makes no network requests and contains no sender. It neither finds nor verifies people or mailboxes. Input statuses and public evidence links are assertions for review, not independent confirmations.

Run from this directory with Python 3.11 or later.

```sh
python3 -B qualify.py fictional.csv --as-of 2026-12-26 --max-age 45
python3 -B -m unittest -v
```

All examples are fictional. Five rows produce four groups, two for review and two on hold. Six tests passed on 26 December 2026. The example uses a 45-day cutoff as a test parameter. Dates represent the underlying event in ISO format. The final two CSV fields are optional, but a missing evidence link keeps a claimed verification on hold. No private names, mailboxes or access links are needed. JSON retains the supplied evidence URLs.

Coverage includes England, Dubai, Türkiye and Saudi Arabia. Market aliases are normalized separately from explicit English, Turkish or Arabic display language. A UK label cannot determine England on its own. Localized messages cover the checklist only. Source text stays in its original language. A single company domain covering several branches can produce a conflict for manual review.

## Evidence and limits

- E1. The [workspace inspection](../Summary.md) recorded that a company-domain preview returned role labels. It did not establish the buyer. This pilot tracks role and buyer evidence separately.
- E2. [Nate Herk's published description](https://marketplace.clay.com/skills/clay-lead-gen-machine) distinguishes business details, email verification, relevant context and exported leads. The pilot separates those evidence categories and omits campaign execution.
- E3. The tests establish the independent local processing behavior only. The grouping, time cutoff and conflict checks are experimental choices. No inference about Clay's underlying implementation or its data coverage follows from them.

## Public page pilot and live benchmark

The fictional CLI example above is separate from the 26 December benchmark. From this directory, Python 3 with requests and beautifulsoup4 can run `python3 -B discover.py` to refresh channels.csv from the fixed twelve public sites and one contact link at most per site. This makes network requests. Inspect the URL and meaning of each match. Plain HTML misses dynamic pages. The original observation is in observed.csv. The separate rendered.csv is the dated manual browser observation of one dynamic site. It does not update automatically.

Run `python3 -B compare.py` for the offline join of channels.csv, rendered.csv and trials.csv into review.csv. The input file trials.csv contains 13 minimized observations from the Clay tables. Its validity labels are vendor results. No personal address is retained here. The join compares each business address domain with the target website or a mail link published by the business itself. Role checks catch a few common misleading matches. The resulting review list makes no authorization or sales claim. This is separate from qualify.py, which screens evidence for a dated opportunity. No purchase event is inferred from a booking link. Run `python3 -B -m unittest -v` offline to replay the checks with the original snapshot.
