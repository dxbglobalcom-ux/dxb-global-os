Reviewed read-only and nothing was run. **Verdict: it fits the clarification, with no A defects.** `portfolio.py` checks every directory row, including new types and sellers. It prices only the requesting seller and holds a main or required item that is held or missing from the catalog. It makes no external calls and wakes no office.

**B — real gaps**
1. **Trial-only isn't enforced.** Directory rows have no source or trial field, so a live directory is accepted like a trial one. The only guard is the catalog's `source` check in offer.py, and that also accepts `"verified"`.
2. **One seller's worksheet shows every seller's IDs.** `portfolio.py:74` copies the full cross-seller discovery into one seller's internal output, including held and skipped items. The command line prints that internal output and has no customer-only option.
3. **Untested guards:** a catalog holding another seller's item should hold (`:58`), and so should any period other than once or month.

**C — limitations**
1. **Holds give no reason.** Both hold outputs (`:43`, `:48`) drop the reason. Case: unknown `main` returns only `{"status":"hold"}`.
2. **Silent drop.** Case: a local ready row `x` is tagged `audio`, the buyer needs `audio`, but `x` has no catalog entry. The draft goes ahead, and `x` appears only in the discovery candidates, with no hold and no skipped entry.
3. **Two match sources.** Directory `tags` decide discovery and catalog `triggers` decide the offer, so a candidate can still come back `no_match`.
4. **No date on the directory,** so the `ready` flag can be out of date.
5. **Test evidence doesn't cover this file.** The tests import `../sales-desk`, not this folder, and `examples/*.json` is missing, so `checks.txt` doesn't prove this copy.
