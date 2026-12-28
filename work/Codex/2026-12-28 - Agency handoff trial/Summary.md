# Why it matters to this holding

The agency sells and the studio makes the film. The same client request must reach the studio with its evidence intact, and a requested change must return to the correct cut. [B28](../../../board/rows/B28.md) gives the agency the client relationship and a separate file per client. [B43 W14-L10](../../../board/rows/B43.md#L154) still describes the client loop as planned. The existing [strategy](../../../library/expert-library/dxb-advertising/strategy.md) already asks for proof, dates and limits.

## Assignment and limits

28 December 2026. The CEO asked Astra to work alongside the director and film trials, check the board first, and demonstrate each step before the next. The CEO confirmed the three-client trial in the agency discussion. Free sign-ins if necessary, no spending and no guide change. This is a separate offline bench with simulated material. No new agency service, policy or studio screen. [The director study](../../jobs/20261228-cekim-tarzlari/PLAN.md) retains all five parts and their order.

## Trial and stopping points

1. Read the actual AdProducer extractor against synthetic shop pages. Compare to the supplied source and account for every omitted or conflicting fact. A claim without support must stay out of the studio's usable material. Repeat after a correction.
2. Only after step 1 passes, transfer each complete job to a studio reader. Check buyer, goal, offer, scope, proof, limits and requested action against the source. Try stale and mixed inputs. Compare the decisions with a reader who gets the raw material alone.
3. Only after step 2 passes, try FreeFrame's own timed-comment handling. Run changes against two edits, test replays, old or unrelated versions, overall comments and timing limits. Check the actual revised artifact. Re-run the chain and give the results to the other two sessions.

One customer desk and one account owner receive any real request. One existing job holds its evidence, versions and feedback. The [foundation](../../jobs/20261117-temel/PLAN.md#L753) owns shared infrastructure. No new queue, client store, login flow, outbound message, charge, publication or change to approval handling is part of the trial.

## What the trial showed

The full source documents and the checked studio packet each conveyed all nine product and service terms. The first handoff still lost a request to display one of them on screen. The [independent review](../../jobs/20261228-agency-handoff/SOL.md) found this and a stale history problem. Both now have failing examples and successful repeats. The product-page extract plus the client notes conveyed one completely. Separate readers caught three planted contradictions. The media exercise preserved four distinct notes per client, counted one round per batch and held comments from another file. These are small, controlled tests. The evidence and comparison are in [Evidence.md](Evidence.md).

**Practical use for the agency.** Keep original client material with the existing job. AdProducer's extractor can help locate details. Give the studio the exact supported claims and the terms that still apply even if none was chosen for the headline. A change to the client's evidence or the proposed wording needs a new check against the whole order. For example, Shore and Pine both sell Trail 10. Only Pine includes a lid. Its local pickup terms must appear on screen. The studio can show the contents of Pine's box once it has actual product evidence. A request to show a capacity mark is not proof that the mark exists.

For the edit, keep all individual notes with the version and the file actually seen. Export the timed subset to the editor. A general note and two same-frame notes remain individually visible in CSV even when the editor displays one marker. The returned comparison locates the frames for inspection, not a customer's verdict.

The final replay ran 23 source tests, 23 studio tests and 12 revision tests. It used the real local extractor and export functions. FreeFrame’s own 21 export tests ran separately. No account or payment was needed.

## Reproduce the experiment

From this folder on the workstation, with Python 3, requests, FFmpeg and ffprobe:

```sh
src="$HOME/.local/share/dxb/agency-1228/upstream"
python3 -B replay.py "$src/product_page.py" "$src/comment_export.py"
```

The two local source files are unmodified copies of the pinned upstream modules linked in [Evidence.md](Evidence.md), outside Git. On a separate machine pass the original paths from those checkouts. The script checks their digests, reproduces the page extraction, replays recorded model judgements and creates fresh temporary video pairs. Each stage stops on failure. [Contract.md](Contract.md) gives the in-memory interfaces. [Examples](examples/) contains only the invented orders, extracted candidates, independent checks and studio readings.

**Integration remains open.** This does not open a job in Hamza, run a live customer portal, replace the account owner, store or bill real revisions, or establish platform delivery profiles. Those belong to [B64](../../../board/rows/B64.md), [H7](../../../board/rows/B83.md) and [W14-L10](../../../board/rows/B43.md#L154). The [CEO's delivery decision](../../../ceo/00-CEO-WISHES.md#L159) still applies. The trial is evidence for later work, not a new agency procedure.
