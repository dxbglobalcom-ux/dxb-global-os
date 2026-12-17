**19 new cases across 12 files**, all under `foundation/tests/halal/`. No database files or project records changed. Nothing staged or committed.

### Cases and expected results

Predictions below are against `438aab48`, based on reading the standing SQL. They are **not bench results**.

| # | File and case titles | Expected |
|---|---|---|
| 1 | `cases/stacking.ts` — F5 *Keep the first thirty marks of each run before sorting* · F6 *Every scalar at the cut agrees with the server's canonical sorting* | **RED.** The current form sends unbounded runs to normalization. |
| 2 | `cases/cost.ts` — S9 *Descending marks grow at most sixfold over four times the text* | **RED.** The small timing guard should fail before either large sample runs. Unbounded composition also produces the wrong letter. |
| 3 | `cases/quotations.ts` — W28 *Capital I in the quote* (six variants) · W29 *The first matching place decides* (two variants) | **RED** for both `elsewhere` variants and W29's `asked` variant. The current report combines independent matches from different places. The remaining five controls should be green. |
| 4 | `cases/quotations.ts` — W30 *An order in capitals quoted in small letters* | **GREEN.** The current matching classes admit capital `I` in the order. |
| 5 | `cases/quotations.ts` — W31 *An anywhere term still needs a whole run between signs* | **GREEN.** Both outer blanks are already required for quotations. |
| 6 | `cases/returns.ts` — B24 *A broken screening run still permits refusal and turn two* | **GREEN.** Both doors distinguish another part from another run of the same part. |
| 7 | `cases/returns.ts` — B25 *Completed work taken back still prevents refusal and a new turn* | **GREEN.** Both doors inspect run history even when `attempts` is zero. |
| 8 | `cases/returns.ts` — B22 *A correction cannot spend his pending no* · B23 *An earlier correction reads his no after the deal wait*, each with commit and rollback | **GREEN.** The deal history reads committed answers and cancellation together after acquiring the deal lock. |
| 9 | Existing cases and shared fixtures | No standing expectation required removal or relaxation. |

### Supporting changes

- `cases/form.ts`, `fixtures/vanishing.ts` — shared the existing Unicode range reader.
- `fixtures/answers.ts` — allowed a case to supply its invented term while retaining the existing default.
- `cases/witnesses.ts` — exported the existing quotation assertions, including evidence, events, alerts and replay.
- `cases/turns.ts` — shared the deal fixtures and B23 race, adding a turn assertion before commit or rollback.
- `birth-on-a-fresh-instance.test.ts`, `rulings-on-a-fresh-instance.test.ts`, `worker-on-a-fresh-instance.test.ts` — registered the new cases.

### Verified

| Command | Decisive output |
|---|---|
| `pnpm -s foundation:typecheck` | Exit **0**, no diagnostics |
| `pnpm -s exec vitest run --config foundation/tests/vitest.config.ts halal/without-the-bench.test.ts` | **11 passed (11)** |
| `git diff --check -- foundation/tests/halal` | Exit **0**, no diagnostics |

Independent temporary scripts counted **19 unique new case titles**, confirmed the filename restrictions and measured the largest changed file at **17,943 bytes**. The independent Unicode cross-check found **925 stacking characters**. I reviewed my changes against the twelve design smells.

### Assumptions and outstanding verification

- **F6:** U+0711 is the visible sentinel after thirty U+0334 overlays. A character erased by step 4 still reveals whether it reset the run through the sentinel's survival. A second probe at 29 distinguishes step 1 removal from consuming a slot. PostgreSQL's own `normalize` supplies the actual test oracle.
- **S9:** I chose a **40 ms** safety threshold for the 2 × 2,500 probe. The contract specifies no exact threshold. A trailing blank makes the two equal mark runs plus their initial letter exactly 25,000 and 100,000 characters.
- **B22:** I used the existing deferred-trigger gate on a separate connection, preserving the real HTTP caller's claims. B23 follows the standing race's commit and rollback of the corrected birth.
- **W29:** I added two controls for decision 11's explicit first-occurrence rule.

**Unverified:** All 19 new database cases, their actual red/green outcomes, PostgreSQL's exhaustive Unicode result, timing measurements and transaction cleanup on the live bench. I did not run any instance-dependent command, as instructed.