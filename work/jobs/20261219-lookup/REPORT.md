# The lookup of what the holding already decided — where it stands (2026-12-20)

His request and condition: `ceo/ceo-approvals.json`, `three-guards-yes-two-dropped-excuse-notes-fixed-levels-by-quota-2026-12-19`.
His verdict on the result, 2026-12-20: not bad, not yet the result wanted. Nothing here is accepted work.

## What was tried, in order
1. **Cue words** (cd43d148): bilingual word lists that had to stand near each other in a record. On the first small
   unseen set it looked half-way (5 of 15). On 460 independent probe sentences (`probes/`; written by a hand that
   never saw the mechanism; two per board row, one per wishes bullet, 80 unrelated; split by owner into `train.tsv`
   and `held-out.tsv`) it found 10 of 92 direct and 8 of 97 indirect subjects on the held-out half. Removed.
2. **A bench of ready mechanisms** on the same probes (`bench/`, runnable with a Python that has numpy and
   scikit-learn and the workstation's Ollama): a character n-gram baseline 13/92 and 6/97; three local embedding
   models; the pair embeddinggemma + bge-m3 with summed cosine scores best.
3. **The pair, built into the shared reader** (24e108fc), then Sol's blind audit (`SOL.md`) and its fixes
   (11fd5bd0).

## Measured today, held-out half, the prompt path (`tools/scripts/ops/dxb_lookup_measure.py probes/held-out.tsv`)
- direct (he names the subject plainly): 84 of 92 first, 88 of 92 within three
- indirect (he describes the need without naming it): 62 of 97 first, 67 of 97 within three
- unrelated sentences: no owner named on 38 of 40
- about 90 ms added to a prompt; past 250 ms the layer steps aside

## What is open
- **The indirect third.** Sentences that share no subject word with the record. The one lead measured, on 18
  lines only and so not evidence: handing the pair's top ten to a small model to choose ("which of these is this
  about, or none") took indirect from 2 of 7 to 6 of 7 at about 3 s a call — a shape for `--proposal`, not for
  every prompt (`bench/cands/fuse_then_haiku.py`). Next step if he opens it: think the shape through at xhigh,
  measure on the whole held-out half, with fresh probes for anything tuned on it.
- **What is not an owner of this layer:** the ledger's decisions, directives, row-file detail, the foundation's
  plan and contracts. They are reached only by the older literal matching.
- **The older ledger word matching** still gives a pointer on unrelated sentences (23 of 40 clean on the held-out
  half). Sol's least change (two label anchors before body overlap counts) lifted the training half from 31 to 37
  of 40 clean and breaks four pinned cases in `tools/tests/hooks/dxb-project-memory.test.py` (original-commission,
  the catalogue print pointer, scope-change, the document-language question). Not taken; a decision for the lead
  that reopens this.
- A refresh worker killed without warning leaves no failure stamp; a replaced model is noticed at the next refresh.
- The probes are spent for tuning once a writer reads `held-out.tsv`; it has been kept from every writer so far.
