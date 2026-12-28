# Agency rehearsal bench: contract

One module, `bench.py`, Python 3 standard library. Six pure functions: no files, network, clock or input mutation.

```python
check_sources(evidence: dict) -> dict
compare_reading(evidence: dict, reading: dict) -> dict
build_handoff(evidence: dict, choice: dict, reading: dict) -> dict
studio_packet(evidence: dict, choice: dict, reading: dict, check: dict) -> dict
route_comments(review: dict, batch: dict) -> dict
bind_correction(review: dict, correction: dict) -> dict
```

## Common rules

- Every key shown is required; `null` only where stated. Unknown keys, wrong types, empty strings, invalid ISO dates (`YYYY-MM-DD`) and repeated ids raise `ValueError` starting `malformed:`. Business failures are returned, never raised.
- Lists keep input order. `errors` holds every applicable code once, sorted.
- **Match**: an exact, case-sensitive substring. A letter or digit at its edge may not touch another letter or digit; a digit at its edge may not continue through `.` or `,` into another digit. `10 L` does not match `110 L`; `6` does not match `6.90`.
- **Hash**: `"sha256:"` + hex SHA-256 of UTF-8 `json.dumps(x, sort_keys=True, separators=(",", ":"), ensure_ascii=False)`.

## Stage 1: source check

```json
{"job": {"client_id": "alder", "job_id": "J1", "as_of": "2026-12-28",
  "scopes": {"BC10": "10 L", "shop": null},
  "required": [{"field": "price", "scope": "BC10"}]},
 "sources": [{"source_id": "S1", "client_id": "alder", "kind": "page",
  "captured_on": "2026-12-20", "text": "Compost 10 L costs €6.90. Pickup only."}],
 "facts": [{"fact_id": "F1", "kind": "fact", "field": "price", "scope": "BC10",
  "value": "€6.90", "source_id": "S1", "quote": "Compost 10 L costs €6.90",
  "limits": ["Pickup only."], "valid_from": null, "valid_to": null, "support": null}],
 "corrections": [],
 "excluded_claims": [{"claim": "Best in town", "reason": "no proof"}]}
```

`scopes` maps each allowed scope to text its quotes must contain, or `null`. `value` is a string or non-empty list of strings, as written in the source. Source kinds: `page`, `note`, `review`. Fact kinds: `fact`, `promise`, `promotion`, `review`. `support` is `null` or `{"source_id", "quote"}`. A required scope must exist in `scopes`.

A correction is `{"source_id": "S2", "supersedes": "S1", "field", "scope", "quote"}`. It works only if both sources exist and belong to the client, S2 is dated no earlier than S1 and no later than `as_of`, the quote matches S2, and it is not in a cycle for that field and scope. Otherwise it is ignored and its zero-based index is reported.

Each fact gets the first applicable rejection:

1. `unknown_source`
2. `foreign_client`: the source belongs to another client
3. `foreign_scope`
4. `future_source`: captured after `as_of`
5. `superseded`: by a working correction of its source, field and scope
6. `quote_not_found`
7. `scope_unproven`: scope text absent from the quote
8. `value_not_in_quote`: any listed value absent
9. `limit_not_found`: any limit absent from the source. Next, `invalid_support` if a non-promise cites supplementary evidence that fails the independent support check
10. `unsupported_promise`: no matching support from a different, same-client source dated by `as_of`; `undated_promotion`: null `valid_to`; `unsupported_review`: source kind is not `review`
11. `not_yet_valid` or `expired`; both boundary dates are valid
12. `conflict`: remaining facts share field and scope but differ in value (list order ignored); all are rejected

Returns `status`, `client_id`, `job_id`, `as_of`, `evidence_id` (hash of the whole input), `accepted` (facts unchanged), `rejected` (`fact_id`, `reason`), `missing` (required pairs without an accepted fact), `bad_corrections`, `excluded_claims`. Status is `blocked` if anything is missing, otherwise `ready`. Optional rejections and excluded claims never block.

**Tests:** ready shop; same-trade shop with foreign and 25 L facts; service with a missing area; expired offer; conflict, then correction; every rejection code.

## Stage 2: handoff

```json
{"client_id": "alder", "job_id": "J1", "evidence_id": "sha256:...", "on": "2026-12-28",
 "buyer": "Balcony gardeners", "purpose": "Store visits", "claims": ["F1"],
 "proof_moment": {"text": "Bag beside price tag", "fact_id": "F1"},
 "next_action": {"text": "Visit the shop", "fact_id": "F1"},
 "delivery": {"due": "2027-01-05", "format": "9:16"}}
```

The function reruns Stage 1, including compare_reading. Any errors from the reading are included unchanged in the handoff errors. `claims` is non-empty; `delivery` needs `due` and accepts only format, seconds, language and captions as optional attributes. Format and language are nonblank strings, seconds a positive integer and captions a boolean.

Failure returns only `{"status": "rejected", "errors": [...]}`:

- `not_ready`
- `identity_mismatch`: client or job differs
- `stale_evidence`: `evidence_id` differs, or `on` is not `as_of`
- `unsupported_claim`: a claim is not accepted, or a proof/action fact is not in `claims`
- `expires_before_delivery`: a carried fact's `valid_to` precedes `due`

Success returns `status: "ready"`, `client_id`, `job_id`, `as_of`, `evidence_id`, `claims` (full accepted facts, in chosen order), `must_respect` (accepted facts for required pairs not chosen), `direction` (`buyer`, `purpose`, `proof_moment`, `next_action`), `delivery`, and `handoff_id` (hash of the record without that key). Carried facts are claims plus `must_respect`. `direction` is creative intent, never evidence. Rejected and excluded claims are not exposed.

**Tests:** success; each error; edited evidence with an old id; an unchosen required fact still carried.

## Stage 3: review

```json
{"review": {"client_id": "alder", "job_id": "J1", "handoff_id": "sha256:...",
  "current_cut_id": "C1", "cuts": [
   {"cut_id": "C1", "sha256": "aa", "frame_count": 250, "fps": [25, 1]},
   {"cut_id": "C2", "sha256": "bb", "frame_count": 250, "fps": [25, 1]}],
  "seen": {}, "revisions": []},
 "batch": {"batch_id": "B1", "handoff_id": "sha256:...", "client_id": "alder", "job_id": "J1", "comments": [
  {"comment_id": "N1", "client_id": "alder", "job_id": "J1", "cut_id": "C1", "cut_sha256": "aa",
   "author": "Reviewer", "text": "Hold the price longer", "start_frame": 50, "end_frame": 74}]}}
```

The two values are separate arguments. Cuts run oldest to newest. Frames are zero-based integers and ranges include both ends. Two nulls mean a general note; a null end alone means one frame. Repeated comment ids in a batch are allowed.

Each comment is set aside for the first applicable reason, otherwise accepted:

1. `identity_mismatch` (batch or comment)
2. `unknown_cut`
3. `duplicate` (id in `seen`, identical comment) or `changed_content` (id in `seen`, any difference)
4. `stale_cut` (not current)
5. `out_of_bounds` (outside the cut, end before start, or end without start)

Accepted comments enter `seen` immediately as `comment_id: comment plus its batch_id`. [cut_id, batch_id] enters `revisions` once, only if a comment was accepted.

Returns `rows` (accepted comment plus `batch_id`, `cut_sha256`, `fps`, and `kind`: `general`, `frame` or `range`), `set_aside` (`comment_id`, `reason`), `revision_count` (length of `revisions`), and the updated `review`. Pass that review to the next call.

`bind_correction` takes:

```json
{"client_id": "alder", "job_id": "J1", "handoff_id": "sha256:...", "from_cut_id": "C1", "to_cut_id": "C2",
 "items": [{"comment_id": "N1", "before": [50, 74], "after": [50, 99]}]}
```

`items` is non-empty. Errors use the Stage 2 failure shape: `identity_mismatch`, `unknown_cut`, `stale_cut` (non-current source), `not_newer` (target is not later), `unchanged_cut` (same sha256), `unknown_comment` (not in `seen`), `wrong_cut` (comment not made on the source cut), `out_of_bounds`, `range_misses_comment` (`before` does not cover the comment's frames; general notes are exempt). Checks needing an unknown cut or comment are skipped.

Success returns `{"status": "bound", "client_id": "...", "job_id": "...", "handoff_id": "...", "checks": [...]}`. Each check has `comment_id`, `before` and `after`, each with `cut_id`, `sha256` and `frames`.

**Offline check (lead):** confirm both file hashes, decode the listed frames, and compare before with after. Where timing did not shift, also confirm that frames outside the ranges are unchanged. A difference proves change, not that the request was met.

**Tests:** general, frame, range and same-frame notes; every reason; batch replay; one revision for many notes; valid binding; each binding error.

## Manual assumptions

- A person curates the sheet and judges meaning, omitted context, fact kind, scope, validity dates, and whether support or a review is genuine. A match proves only that the text is present.
- A person checks `direction` for unsupported claims.
- The lead supplies true cut hashes, frame counts and frame rates, and maps `rows` to FreeFrame's `CommentRow`, whose fields were not inspected here.

## Trial details
- Empty or whitespace-only identifiers, invalid date intervals, impossible frame-rate/count metadata and booleans as numbers are malformed. A required fact is identified by its (field, scope) pair. Lists of string values are compared as sets. No semantic inference is performed. A support quote must include the supported value in full and the scope marker (if any), and use a distinct valid same-client source. A correction must name two different sources and the correcting quote must include the scope marker if any. Correction cycles are ignored in full.
- The trial uses an explicit delivery date on or after the check date (earlier is malformed). Action and proof copy remain proposed direction under studio review. Handoffs are local records, not approvals.
- Review input is the authoritative manifest of this handoff. Cut identifiers must be unique within the job and immutable. The current cut and any seen comment references must be present. New corrections bind only from the current cut to a newer cut. Non-current source returns stale_cut. Duplicate item ids are malformed. Use a single comment id per job. Frame ranges are inclusive here. Convert end to exclusive for FreeFrame.

## Three source-check refinements after the first experiment

A supplementary citation from the wrong client could survive on a non-promise. A cross-sell could also pass the literal check when its exact words appeared on the page. These are test observations, not changes to the advertising guide.

1. For a non-promise with non-null support, apply the same citation checks as for independent support on a promise. Reject invalid support as `invalid_support` immediately after checking limits. Require a non-empty list of required fields.
2. In the actual three-order experiment the second reading is mandatory. The ordinary `check_sources` test alone still measures literal presence only. Add `compare_reading(evidence, reading)`. The reading has `client_id`, `job_id`, `evidence_id` and `confirmed`, a list of {field, scope, value} from the independent reader. Return only {"status":"ready","errors":[]} when the literal check is ready, identity and evidence match and the confirmed set exactly equals the accepted field/scope/value set. Otherwise return {"status":"blocked","errors":[...]} using all applicable sorted unique codes not_ready, identity_mismatch, stale_evidence, meaning_mismatch. A missing confirmation for any accepted item, an extra confirmation or conflicting confirmations are disagreements. Value arrays compare as sets. No client content in these errors. The full trial will pass only checked jobs to the handoff. The reader judges meaning and source relevance. Neither the reader nor this comparison proves a real-world claim independently of the supplied records.
3. Match decimal boundaries even if a quoted fragment ends just after the decimal separator or starts just before the fractional digits. Truncating €6.90 to a quote ending in €6. cannot justify a €6 value. These tests are for decimal punctuation between digits.

## Stage 2b. Compare the actual handoff to the order

The first studio exercise showed a structural check could not tell that a new free-lid promise in a direction text contradicted the offer. An independent editorial reader therefore compares the entire candidate packet with the original order, dates, source limits and corrections. Only a comparison of the exact candidate counts in this simulation. No sending or approval decisions.

`studio_packet(evidence, choice, reading, check)` calls `build_handoff` (which prepares a candidate for this reading). The check is an exact object with `client_id`, `job_id`, `handoff_id` and `discrepancies` (a list of non-blank strings). Invalid shape is malformed. Return an earlier rejected result unchanged for a well-formed check. For a ready candidate, return the candidate with the additional field `stage: "editorially_checked"` if its references match and the discrepancies are empty. Otherwise return only {"status":"rejected","errors":[...]} with every applicable sorted unique error. Use identity_mismatch for wrong client or job, stale_handoff for a different handoff_id and editorial_conflict for any discrepancy. Keys are local correlation identifiers. No authenticity or independent judgement is inferred from a hash.

## Timed review experiment details

The upstream marker builder, when fed mixed versions, combines both cuts' comments on the same frame and skips untimed notes. The local wrapper will never send it that mixed set. The FreeFrame application normally filters by version earlier. This experiment examines just the export module.

In addition to the Stage 3 example, the batch and correction each carry a required handoff_id, and each comment a required cut_sha256 from the viewed file. A wrong handoff_id is identity_mismatch. A wrong hash on a current-cut comment is stale_cut. Returned rows carry handoff_id too. A seen entry must be an in-bounds accepted comment for the same job with its key matching comment_id and its hash matching that cut. A replayed batch id may receive more notes in that same round on the same cut. A batch id already used on an earlier cut must never suppress counting a new round on another cut. Use a fresh batch id per cut. In this experiment a revision key is the pair [cut_id, batch_id] in revisions, stored once in first-acceptance order. Dates and amounts are outside the counter.

Malformed inputs include non-integer frame numbers and ranges not exactly two integers in a correction. For a known source and target check both ranges. Each range is inclusive. Skip only checks needing an unknown element. An out-of-bounds source range does not also produce range_misses_comment. A general note can map to any valid range. A comment without a time remains in the list even when the editor cannot show a marker.

## Step 3 repeat after damaged-record probes

- The retained comment in seen has one extra required field, batch_id, for the first batch in which the comment was counted. A later replay compares just the original comment, never the incoming batch id. The set of [cut_id, batch_id] pairs in seen must equal the set in revisions with no repeated revisions. Missing, orphan or changed pairs are malformed. Existing input comments still have no batch_id. The batch supplies it.
- A bound comparison carries client_id, job_id and handoff_id from the review, in addition to status and checks. The recorded candidate has no stage field. A checked packet has stage "editorially_checked" and keeps the candidate id for correlation. Its proposed direction is still subject to production checks. No independent review can be inferred from mere presence of that tag.

## Corrections from the independent review

A delivery instruction about how to present a term is itself material. In the trial a curator captures it once from the original client order. Optional job.on_screen is a nonempty list of {field, scope, source_id, quote}, each pointing to a distinct required pair, a same-client note from no later than as_of and the client's exact quoted instruction. No foreign, missing or invalid references. A malformed instruction is a malformed input. When present carry the list in delivery.on_screen automatically, before fingerprinting the candidate handoff. This list cannot be supplied or overridden in choice.delivery. When absent, keep the same record as before. An independent editorial check still compares the packet with the entire order for omissions. No assumption of generic semantic detection.

A retained comment also stores its original handoff_id from the review, in addition to batch_id. A mismatch or absence makes the review malformed. Neither field is accepted from a raw comment. Replays compare only the original comment. Both routing and binding check the retained record. The test for a new note on the second cut covers native export too.
