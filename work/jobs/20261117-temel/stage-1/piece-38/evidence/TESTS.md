# Piece 38 · The tests before implementation

The signed [contract](../SPEC.md) is at `8f52cbd6`. The independent high-effort test author wrote the cases without an implementation. The same test author resumed after a server interruption. No authority or file claim changed. The [12-file manifest](tests.sha256) was taken from the isolated copy and compared byte for byte with every file committed in **99d504ec**. Only those test files changed in that commit. The tests reach the fixed entry from inside each case. The test directory contains nine suites and three local support modules.

## Observed baseline

| Suite under `foundation/tests/assembler` | Cases | What is exercised |
|---|---:|---|
| start | 7 | Fixed material, reader isolation, immutable packet, permissions, malformed input, diagnostics |
| desk | 12 | Exact reading identity, decisions, 69 protected headings, references, outcomes, overflow, openings, birth versions |
| lookups | 6 | Page seams, later reads, historical briefs, permission checks before I/O |
| turns | 6 | Append and recovery, concurrent runs, page scope, bounded memory, cursors |
| reader | 6 | Full order, applicable rulings, marks, revision, answer projections and outage |
| delivery | 4 | Independent verified subject, same-hash replacement, capability limits and report binding |
| reports | 2 | Combinations of fields under the declared schema and the prepared call, length and permission edges |
| evidence | 3 | Exact sizes, reserves, unknown observations, measured zero |
| node | 5 | Direct Node delivery, missing, altered, ambiguous and truncated E1 |
| **Total** | **51** | **All 51 reached the absent entry. No assertion passed by default.** |

The initial staged scan classified a synthetic UUID as a possible key. The author replaced that fixture with a repeated-digit example, with no exception to the scan. The following evidence is from the final bytes after that change. The pre-commit scan then reported `no leaks found`.

## How this was measured

Start with the [isolated copy](INPUTS.md#isolation) of the foundation at `1ee521d5`, plus the fixed contract inputs at `8f52cbd6` and the test directory at `99d504ec`. No product directory was present. The private check configuration extends `./foundation/tsconfig.json` with includes `foundation/assembler/src/**/*.ts` and `foundation/tests/assembler/**/*.ts`. The shared file does not yet list the new source folder.

- `pnpm -C "$copy" foundation:typecheck` and `"$copy/node_modules/.bin/tsc" -p "$copy/assembler-check.json"` both exited 0. The independent lead used a different copy from the writer.
- The existing lock tool's pure import analysis returned `reached=12, leaving=[], unresolved=[], globbing=[]`. This was a read, not a formal registration.
- From the copy's `foundation/tests` directory, the lead ran the following command twice with different output paths. The first run used `--passWithNoTests --testNamePattern` with an unmatched name for collection only. The second used `--passWithNoTests=false` without any name filter.

```sh
"$copy/node_modules/.bin/vitest" run --config "$copy/foundation/tests/vitest.config.ts" \
  --retry=0 --expect.requireAssertions --allowOnly=false --no-color \
  --reporter=default --reporter="$copy/foundation/lock/src/reporter.mjs" \
  --outputFile="$out" --passWithNoTests=false "$copy/foundation/tests/assembler/"
```

Collection exited 0 with 51 distinct cases across nine files. Execution exited 1 with `Tests 51 failed (51)`. A machine comparison of the two reports found identical case identities and exactly one error message in each execution, the missing `foundation/assembler/src/index.ts` imported by the public test entry. No module errors, unhandled errors, retries or repetitions. Result `RED_ENTRY_ONLY 51/51 COLLECTION_IDENTICAL`. Only later execution against the actual product can prove the assertions.

The separate [transport probe](transport.mjs) was also written before the implementation by an independent test hand. `node --check` passed. `node work/jobs/20261117-temel/stage-1/piece-38/evidence/transport.mjs` exited 1 with `processed=0, failures=1, missingEntry=1`. Its local corpus is deliberately outside Git. It checks transport and isolation only.

The chain lead registered the sole test directory at **86b82d88**. The registration reported `LOCK_WRITTEN piece=piece-38 cases=51 protected=34`. An independent comparison of `git show 86b82d88:foundation/locks/piece-38.json` with `git rev-parse 99d504ec:<path>` for each protected path found 34 identical blobs. Comparing the complete case names, suites, paths and multiplicities with the red run matched 51 of 51. The chain lead retains the common instance, formal lock and nightly run.

## One comparator correction before the product commit

The first product snapshot produced 50 passes and one failure at `start.test.ts:39`. The two authors independently reproduced the mismatch without the assembler. In the copy, Vitest 3.2.6 compared two independently parsed objects with identical own JSON properties named `constructor` and `__proto__`. The former's value was itself an object. The strict matcher failed with `Compared values have no visual difference`. Three controls passed, including Node's strict structural comparison and Vitest's strict matcher on an ordinary nested field.

The separate [test correction](../../../../../../foundation/tests/assembler/start.test.ts) at **30e60692** uses `deepStrictEqual` from `node:assert/strict`. It also checks the actual prototype and both own keys. Changing the nested constructor value must raise `AssertionError`. A separate Node probe accepted reordered keys and rejected all three adversarial changes, namely a different constructor field, a missing own prototype key and a changed object prototype. No product file changed in this commit.

Using the same commands as above, the corrected files collected all 51 original cases. With the product removed from the verification copy, all 51 failed only on the absent entry. Restoring the identical first source snapshot gave 51 passes. Both typechecks exited 0. No assertion depended on changing production behavior to accommodate the test runner.

The chain lead registered the correction in **f159a9fe**. The first manifest linked above remains evidence of the original baseline. The [51-case manifest](registered.sha256) identifies the test files after this repair. Compare the two lock JSON records at their respective revisions. Their case paths, suite names, test names, order and multiplicities are identical. Only `foundation/tests/assembler/start.test.ts` changed among 34 protected inputs. All 34 matched the blobs at `30e60692`. No shared lock was edited by the assembler team.


## Fix verification

The final registration is [the 71-case set](final-tests.sha256). The earlier manifests are historical. The test-only commit `667feaf8` retained all 51 case identities, strengthened two test files and introduced 20 cases in three files. The [case-by-case comparison](review-cases.json) records the result against `8a3a077f` and the result against `2e848ecf`. Independent collection found 71 distinct names in 12 suites. The initial result was 53 passed and 18 failed. After the fixes 71 passed. The chain lead made register `77dac818` with 37 protected files. Its entries matched both the test commit and the corrected product revision.
