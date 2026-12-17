**Verdict: every behavioural check in the diff is preserved, with no A finding. I can't confirm the lock requirement: reads of `runner.ts` and `foundation/tests/store` were denied for lack of permission.**

**A:** none found in the diff.

**B: the passing run doesn't show the strict setting.** `store-before.raw:25` fails with "expected any number of assertion, but got none". `store-after.raw:22-23` shows 140 passes, but neither file records its command. If `runner.ts` passes the setting as a flag and the second run omitted it, a case without `expect` would still pass. Save the strict run's command and output. If the setting is in `vitest.config.ts`, whose hash is unchanged (`change.raw:25`), this closes.

**C:** none.

**Why the change stands** (`change.raw` lines; matcher semantics from knowledge, not checked in source)
- **No weakening:** 23 assertions are replaced one for one, with no token `expect`. `toBe` and `toStrictEqual` are as strict as before for these plain values.
- **Refusals (79-85):** `assert.rejects` still fails if nothing rejects, and a failed `expect` in its validator propagates.
- **Throws (64-65, 183):** the patterns are kept. The bare `toThrow()` accepts any error, as before.
- **Missing trace (192):** `toContain` fails on `undefined`, so it isn't vacuous.
- **Redirect race (234-237):** all three branches reach an `expect`, one through `refused` (92).
- **Loop (264):** empty results would make no `expect` call there, so strict mode would fail the case unless another ran.
- **Subprocesses:** `trial.ts` already imported Vitest (73). The only other files changed are `*.test.ts`, so no other helper gains the import.
- **Lock (9-24, 32-35):** all six new hashes match the diff's blob prefixes. No case entry is removed.

**Not verified**
- How `runner.ts` enforces assertions, and whether it accepts the new `remade` key.
- Whether cases outside the hunks, including unchanged `damage.test.ts`, reach an `expect` on every path. A timing-dependent branch without one could fail intermittently.

**Coverage:** I read `change.raw`, `store-before.raw` and `store-after.raw` whole. I listed only the `blind` folder and searched no file contents. To finish, I need read access to `runner.ts` and `foundation/tests`.
