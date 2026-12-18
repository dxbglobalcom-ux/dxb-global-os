# Using the holding’s method library

[Open the Turkish and English inventory](../../../work/Codex/2026-12-17%20-%20Teklif%20ve%20site%20paketi/Holding%20skills.html) · [Sales desk](../../../work/jobs/20261217-teklif-ve-site-paketi/sales-desk/SKILL.md) · [Source checks](evidence/Sources.md) · [Independent review and checks](evidence/Review.md) · [Paired exercise](Comparison.json)

The CEO asked for all 53 Marketing Skills and 66 top-level Wondelai skills to be assessed for the whole holding. The person responsible for a job needs to see what could help, which parts to leave out and how to tell whether the result improved. <!-- CEO-OK: holding-use-of-both-skill-collections-2026-12-18 -->

## At the point of need

The master retains the job and the decision. Describe the uncertainty in a few words without client identifiers or raw messages. Search from the checkout root. The CLI works offline with Node and writes nothing. Use the buyer’s own language in the conversation. The working reference supports English and Turkish.

```sh
desk=library/expert-library/collection/lookup.mjs
node "$desk" find "price objection" --stage price
node "$desk" find "fiyat itirazı" --lang tr
node "$desk" find "fiyatı yüksek" --lang tr
node "$desk" read w/negotiation
node "$desk" find "circuit breaker" --owner engineering
node "$desk" list --mode hold
node "$desk" verify
```

Search returns possible readings with matching terms. It checks both languages, regardless of the display language. A whole keyword counts more than a passing mention. Common Turkish noun endings receive partial credit. Full titles and exact IDs remain useful when you know the source. This is a word search. An unfamiliar phrasing can miss a good method. A stage or domain filter narrows the search only when requested. A result window limits what the master reads at once, never the number of appropriate customer choices. Use another query or omit a filter when useful. A match does not establish buyer need. Select the most useful reading or use a better approach. If the buyer stops contact, respect that immediately.

`read` opens the selected **curated method** after checking the matching local source. It identifies the source version, heading, line and digest. A missing or changed source blocks that reading. Browse results and the dated [portable document](../../../work/Codex/2026-12-17%20-%20Teklif%20ve%20site%20paketi/Holding%20skills.html) remain a reference to a snapshot. They do not prove the local shelf is current. No upstream instruction, plugin, script, account or seller permission is activated. The source identifier, heading and original titles remain intact for attribution.

| Status | Count | Working meaning |
|---|---:|---|
| Apply | 30 | Use the distilled technique where its inputs and limits fit. |
| Adapt | 59 | Use the correction written here. Leave the conflicting or redundant source steps out. |
| Check | 28 | Review a supplied design, draft or evidence only. Do not execute a campaign, collection step, outreach or other external activity. |
| Hold | 2 | See the reason and alternative in the inventory. Neither a normal search recommendation nor a usable method. |

For a budget objection, first compare the competing scopes and the essential result. Negotiation helps identify the real constraint. It cannot authorize a price change. For an unreliable preview service, engineering can use the isolation and recovery method. For customer discovery, test the assumption against the last actual incident. The master may select advice from another discipline without changing the owner or sending customer data anywhere.

An operating record should identify the issue, source ID and version, what changed in the output, the counterexample or measured result, and any missing evidence. These fields are illustrated by the [H7 exercises](../../../work/jobs/20261217-teklif-ve-site-paketi/office/trial/judgement/Results.md). They belong in the permitted job context. Never copy a private conversation into this library. Apply Humanizer to each buyer communication. An editorial pass supplies no authority.

## Ownership and renewal

- [B41](../../../board/rows/B41.md) owns the shared library and the A18 exclusions. [B84](../../../board/rows/B84.md) owns the named [Marketing Skills assessment](evidence/Marketing.md). Sales, Web, engineering and the other domains on the cards identify where the work is understood. They do not create new offices. B28 retains advertising. B83 retains the H7 conversation.
- [The expert register](../SKILLS.md) remains the home of its own specifications. The E-numbers point to those rows, not executable modules. The original methods and their cross-references are stored once in [catalog.json](catalog.json). The portable reading document is a generated copy. The two [working clients](../../../.claude/skills/dxb-team3/SKILL.md) and [H7](../../../work/jobs/20261217-teklif-ve-site-paketi/sales-desk/SKILL.md) share the same selection code.
- [B85](../../../work/jobs/20261117-temel/PLAN.md) §§3–4 and the library contract in piece 29 own the later runtime, rights, signed versions and checks. This local reference does not write those records, install anything, start a worker, change grants or choose a production model.
- A tagged risk means recheck the relevant primary source before relying on a version, fee, channel rule or performance claim. A conflict names a specific defect. Check the original source again on changes. Compare against the pinned file, update the correction and run the paired cases before changing a method. A new model generation calls for the same exercise without the method first. Keep only the parts that help. A single buyer’s reaction does not make a rule. The method’s owner decides whether to sign a revision under the existing B64 process.

## Evidence from the work

The four fictional tasks in [Comparison.json](Comparison.json) were written with four checks each before the answers were generated. Opus 5.5 at high answered twice with the same task and limits. The selector at medium saw the first five results of each local search without filtering by stage or owner. The owner and stage in the exercise describe the job. A method can help across those boundaries. Only the selected references were supplied in the assisted condition. A fresh Opus 5.5 high reading graded the anonymized answers in different orders using the same four criteria per case. This is a same-provider exercise, not a buyer outcome.

| Task | Without | With | What changed |
|---|---:|---:|---|
| Isolate a failing preview service | 3/4 | 4/4 | The review tested recovery as well as availability. |
| Quotation form on a phone | 2/4 | 2/4 | Both answers missed part of the promise and error recovery. |
| Equipment planner discovery | 2/4 | 4/4 | The assisted answer addressed the prior workaround and a way to disprove demand. |
| Check the evidence behind a claim | 4/4 | 4/4 | Both rejected the unsupported claims. The influence entry was restricted to the ethics check. |

The initial comparison was 11/16 and 14/16. The owner revised the form guidance and repeated that case with the same selected IDs. The [new draft](evidence/FormReplay.json) now checks the opening promise and recovery. The first score stands. No new blind score, sales effect or general improvement is claimed for that edit.

## Reproduce

```sh
cd library/expert-library/collection
node --test lookup.test.mjs
node lookup.mjs verify
node render.mjs --check
```

The test suite includes real source verification and a separate temporary shelf to exercise missing, changed and redirected files. `verify` requires both pinned local collections. The standalone document needs only a browser. After a deliberate catalogue or template change, rebuild it with `node render.mjs`, verify both languages, then run `--check` again.
