# Piece 38 · Measured behavior before the independent review

## Revisions and isolation

The [requirements](../SPEC.md) are from `8f52cbd6`. The [test account](TESTS.md) preserves the failing baseline and the comparator correction. A fresh high-effort implementation author worked from the contract and tests. The lead checked every source against the measured copy before committing **8a3a077f**, which contains only ten new TypeScript files in [the assembler](../../../../../../foundation/assembler/src/index.ts). The type import is erased by Node. No package or shared install change was needed.

The two isolated working copies used the [pinned dependencies](INPUTS.md#isolation). The second copy had the committed database files as read-only source material for static neighboring tests. No database or service was started. The scripts reached no provider. The sole model work was for construction and independent review.

## Results

| Check | Command or input | Observed |
|---|---|---|
| Source typecheck | `"$copy/node_modules/.bin/tsc" -p "$copy/assembler-check.json"` as in [TESTS.md](TESTS.md) | Exit 0. A separate `--listFilesOnly` check included the source and tests. |
| Baseline plus the new tests | `pnpm -C "$copy" foundation:typecheck` | Exit 0. This alone does not cover the new source folder until its shared registration. |
| Independent test run | The execution command in [TESTS.md](TESTS.md#how-this-was-measured), with the product present | 51 passed in nine files. Matched all 51 registered identities. No retries or unhandled errors. |
| Surrounding behavior | Same runner, only `{desk,memory,birth,halal,artifacts}/without-the-bench.test.ts` and `wall/table.test.ts` | 73 passed in six files before and after the change. These are source and interface checks only. |
| Independent formal verification | Chain lead ran `pnpm -s foundation:verify piece-38 --rev 8a3a077f5c2c89f48deed12a8deb44d8972ec1b0` | [Full result](verify-8a3a077f.out) ends in `LOCK_GREEN`, 51 cases. The candidate tree matched `git rev-parse '8a3a077f^{tree}'`. |
| Offline reading | `node work/jobs/20261117-temel/stage-1/piece-38/evidence/transport.mjs` | 129 processed, first 119 and 10 later, 91 marked, 101 marks and 2,976 applicable ruling rows. Zero failures. |

The received formal output's SHA-256 is `3b882b3fb737561163168f12fecae15683efb3488a13bb90c82b908a80248962`. The lock is `f159a9fe27348ad1140259e8a124bb1842547aab`. The candidate tree is `cac4886fd1ac853837622bd204956968ad98e55b`.

## Independent edge checks

- The isolated copy's existing Ajv 8.20.0 compiled the emitted schema. A Node probe combined four possible answers, four key states, five line states, five quote states, with and without a forged binding, across marked and unmarked readings. It checked the fixed schema separately from the service's run-specific assessment, including a revision at the signed int8 ceiling. Output `checked=1600, permitted=25, requiredKeys=8, schemaFails=0, bindingFails=0`. These are shape and binding checks. The database still judges quotation and current applicability.
- The same service interface received three successively older answer projections. The first two had the same omitted count, one prior allowance had no words, and the most recent record concerned another decision. Result `SCREEN_CHAIN_OK`, three openings, two distinct allowances, and all 200,000 original order characters. No unrelated choice was passed through.
- A separate desk repeated one note as both an input and the worker's own outgoing note. The two references carried different part identifiers. Result `DESK_REPEAT_OK`, both roles visible, one body, a 999,003-character brief in 334 pages, one opening, unchanged first-page prefix and reading key. Exact recall of a headline-only memory entry succeeded. Missing or inconsistent matches were refused.
- The transport probe used each recorded trial text once with synthetic run identifiers, revisions and accompanying terms. It checked the exact text, applicable rulings, marks, fixed prefix and measures without looking at expected answers. This proves neither a model judgement nor clearance for a real order.

## Limits

Piece 39 must prove the live service binding, the actual carrier and rendered copy, the report and its retries, and recording of the receipt. The source checks do not replace the real database and wall trials. The shared standing draft, signing of the rulings and all real use remain with their designated owners. No production action, purchase, release or change to the CEO's rules was made.
