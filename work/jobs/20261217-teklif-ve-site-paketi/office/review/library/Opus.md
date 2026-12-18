## Verdict

Mostly yes. The library does what the CEO asked: 119 methods, read-only lookup, holds kept out of recommendations, and reads that refuse to open a changed or missing source. Nothing blocks it (no A findings). Two things need fixing in this delivery (B) before it is fully usable in H7 sales work, and there is one unrelated item (C).

**Necessary conditions I identified first:**
- **Coverage:** 53 + 66 methods, each with purpose, stage, owner, overlap, correction, suitability and measure.
- **A18 limits:** Drive and Predictable Revenue held; Influence limited to the ethics check; the other corrections kept.
- **Safety:** reads fail closed on drift, symlinks or missing files; no paths or raw upstream text in output; no side effects.
- **Language:** English and Turkish equal in search and in the inventory.
- **Use:** H7 and the team doors use the same interface; no script picks persuasion.
- **Evidence:** the claims match the traces.

**Main risks:** an alternative raw-source route that skips the corrections, weak recall in one language, and evidence claims that are only self-reported.

## Findings

### B1 — H7's shelf guide sends a review-only, conflict-flagged source into active use
- **Where:** `sales-desk/SALES.md:16`, framed by `:9`, `:11`, `:23` and `:33`; `sales-desk/SKILL.md:25`.
- **Scenario:** At the question "Would our suggestion help?", the master opens the raw `marketing-psychology` file at "Theory of Constraints, Status-Quo Bias" and applies it to the buyer.
- **Evidence:**
  - The card `m/marketing-psychology` is review-only (`mode: "check"`), flagged as conflicting with its source (`freshness: "conflict"`), and anchored at "Default Effect". Its limit says "a named bias cannot establish a buyer's motive" (`catalog.json:1707-1746`).
  - The README defines check as "review a supplied draft or evidence only", and `SKILL.md:23` says "keep a check-only method within review".
  - The B84 assessment says the own version must come first and lists tactics in that file that fail the İlke (`evidence/Marketing.md:38`, `:152`).
  - `SALES.md:9` says these addresses are "for checking provenance… use the corrected method". However, 9 of the 13 cited sections are not the heading that `read` checks (for example negotiation "§4" against the card's "7. Ackerman Bargaining", and pricing "Three Pricing Axes" against "Choosing Your Value Metric").
- **Impact:** The guide H7 will actually follow bypasses the curated correction and the read check that catches source changes. That undercuts both "keep the corrections for other sources" and "no script chooses persuasion".
- **Correction:**
  - Address each decision by method ID (`read m/…` or `read w/…`).
  - Limit the marketing-psychology row to reviewing defaults in a draft, or point that question to an apply/adapt card.
  - Either align the cited sections with the card anchors, or state that raw passages are for provenance only and never applied beyond the card's method and limit.
- **Caveat:** I had a snapshot of the sales-desk files, not a diff. If these table rows predate this range, the rows themselves are C. The new wording that ties them to the library (`SALES.md:9`, `SKILL.md:23-25`) remains B.

### B2 — Turkish search misses ordinary inflected words, so the two languages are not equal in practice
- **Where:** `library/expert-library/collection/methods.mjs:8-11` and `:25-27` match whole words only, after removing accents. The tests at `lookup.test.mjs:86-97` use only Turkish strings copied word for word from the catalog.
- **Scenario and evidence** (traced by reading the code against the catalog; not run):
  - `find "fiyatı yüksek" --lang tr` ("the price is high"): "fiyatı" matches only m/schema's term "ürün fiyatı" (`catalog.json:2443`). The only result is the structured-data card. `w/negotiation` ("Fiyat itirazına hazırlık", term "fiyat itirazı") gets no match.
  - "Müşteri başka firmanın teklifinin daha ucuz olduğunu söylüyor" ("the customer says another firm's offer is cheaper"):
    - m/sales-enablement scores 2, from "daha" only.
    - Seven cards score 4 or more on "müşteri" alone, so it falls outside the default 6-result window.
    - `w/negotiation` is not matched at all.
  - The English equivalents find both methods through "price" and "quote".
- **Impact:** Turkish adds case and possessive endings to almost every noun in natural phrasing. A Turkish request quietly returns a method from the wrong area, or none. This breaks "both languages equal" and the README's own Turkish example.
- **Correction:**
  - Add a small, deterministic tolerance with a lower weight: match when the two words share a prefix of at least 5 letters and the remaining endings are short. This needs no synonym table.
  - Add CLI tests for inflected Turkish queries: "fiyatı yüksek" should put `w/negotiation` in the window, and "rakibin teklifi daha ucuz" should put `m/sales-enablement` first.
  - Keep the existing checks that nonsense, "the" and "ve" return nothing.

### C1 — The shared test suite fails on an unrelated test
- **Where:** `traces/tools:test.log`. One of 1020 tests fails (B43 motion-graphics: `[1,1,3]` vs `[1,1,2]`), exit code 1, on the build working tree.
- **Impact:** You cannot claim a green full suite for that tree. The library's own tests and the clean H7 tests pass. The owner is B43.

## What held up when I tried to break it
- **Holds:**
  - They never appear in `find`, even by exact ID or title.
  - `read` refuses them.
  - No non-held card lists one as related, and the inventory skips related links to holds.
  - `w/grow-business` is anchored on the Predictable Revenue phase, but its limit removes outbound volume and the held method.
- **Integrity:**
  - Every directory on the path and the file itself are checked so a symlink cannot be followed, and hash, version and heading are all checked.
  - Extra or renamed directories, broken cross-references and count changes all exit non-zero.
  - Errors contain only codes and known IDs, never paths. The ID format prevents path traversal, and there is no flag to change the source location.
- **CLI:**
  - Unknown, duplicate, missing or oversized arguments are rejected, `--limit` must be 1 or more, and `find` does not accept a mode.
  - Stderr is quiet and it runs from any directory. The tests run it with writes and child processes denied.
- **Shared core and rendering:**
  - The inventory embeds the same search code.
  - The embedded data is escaped, the page is built with `textContent` only, and it loads nothing external.
- **Locale:** the interface text tables have the same keys in both languages, and the sampled cards say the same thing in English and Turkish.
- **Counts and evidence:**
  - Modes are 30 apply, 59 adapt, 28 check and 2 hold (119), and 53/66 per collection. Both match the README and the verify trace.
  - The comparison scores (11/16 → 14/16) and the hashes of the methods it opened match the catalog.
  - The clean lookup run passed 7 of 7 with none skipped, so the real-shelf test ran. The first test run failed before the code existed.
- **H7 duties:** preserving custom work, asking permission before an engineering handoff, Humanizer on every buyer message, stopping on refusal or contact limits, and the personal invitation with a verified link at an eligible close are all present.

## What I could not verify
- The real shelf files, which are outside the packet. I relied on the verify trace.
- The self-reported reading claims in `Sources.md`: full reads of all 119, byte-for-byte comparison with the pinned git revision, and the checks of primary web pages.
- Whether the CEO-OK key `holding-use-of-both-skill-collections-2026-12-18` is in the committed ledger at 979c1b62. The ledger file is modified but uncommitted in the build tree, it is not in this change's file list, and no `verify:ledger` trace was supplied.
- The H7 trial results the README cites; that file is not in the packet.
- The B2 search outputs: they are traced from code and data, not run.
- ⚠ UNVERIFIED — requires human-eye confirmation: how the inventory looks and reads in both languages. `visual-complete.log` is an automated check only.

## Reading scope
- **Read in full:**
  - The contract, ownership notes, change list and entry diff.
  - The test file, `methods.mjs`, `lookup.mjs`, `render.mjs`, `reference.html` and the README.
  - `Comparison.json`, `FormReplay.json`, `Sources.md`, `Marketing.md` and `References.md`.
  - The four sales-desk files.
  - All lookup, render, verify, opening, tree and revision traces.
- **Read in part:**
  - `catalog.json`: the header and expert list; all IDs, modes and headings by search; 12 cards in full; targeted word searches.
  - `tools:test.log`: failures and one error-output block only.
  - `inventory.html`: structural check only; I did not re-read the embedded data.
  - Office logs: summary only, since the offer engine is out of scope.
