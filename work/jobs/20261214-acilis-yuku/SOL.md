# The opening's weight — the auditor's one pass (2026-12-14)

Auditor: GPT-6.2 Sol, effort high, blind and read-only, over commit `3264f369` (the door `dxb-team3` split into a
core and five files; three skills out of the model's listing; the opening hook's cut; the cupboard page).
Raw dump: `sol.raw` (on disk, out of git). Author's test output: `tests.out`.

| # | Claim | Verdict | Class | What was done |
|---|---|---|---|---|
| 1 | every line and marker of the old door stands verbatim in exactly one file | STANDS | — | nothing to fix in the move |
| 1 | the split check can go red | partly REFUTED | B | the check now takes its reference from git and counts every sentence of the original across the new set; shown red on a sentence copied into a second file |
| 2 | the core's §2 line gave the decision to the hook | REFUTED | B | rewritten: `effort.md` is read before the first turn of a job; the hook reminds, it does not decide |
| 2 | the seat index dropped two conditions (helper-writer's `medium`, Astra) | REFUTED | B | both conditions written into the index; the auditor's model is named only in the seats table (`hands.md`) |
| 3 | a job with no plan skipped the brief's common line (built from zero) | REFUTED | A | §3 sends every brief to step 1 of `plan.md` |
| 3 | a piece's weight and the one pre-build audit came too late | REFUTED | A | §4 opens `audit.md` and `plan.md` when a piece's contract is written |
| 3 | a lead writing alone met the writer's principles, test-first and the prompts late | REFUTED | B | §3, §5 and §8 pointers fire before the first line of code and before a job starts |
| 4 | the model-switch note named one seat row, now two places | REFUTED | B | the note names the seats table in `hands.md`; `effort.md` says where "Code, below" is |
| 5 | a cut falling exactly after a line's closing period lost that line | REFUTED | B | fixed in `clip()`; `tools/tests/hooks/session-start-clip.test.ts` (6 cases, red on the parent's hook) |
| 6 | the mirror matches its generator | STANDS | — | — |

**C — older than this work, left as found:** `refuter.sh:242` still points to `dxb-team2 §4` when retries run out;
`tools/scripts/ops/dxb-cost-gate.py:937` suggests `builder` in the name of `dxb-team3 §3`; `clip()` with no boundary
at all inside the budget cuts mid-word and can split a multi-byte character, and under `inherit_errexit` a very
large input loses its closing notice.

The auditor could not run the hook suite in its sandbox (no writable temp folder); the lead ran it: 188 passed.
