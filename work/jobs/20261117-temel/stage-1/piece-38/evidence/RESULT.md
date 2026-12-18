# Piece 38 · Final verification

**The registered run passed 71 of 71 cases across 12 files.** The [assembler](../../../../../../foundation/assembler/src/index.ts) prepares separate work, conversation, order and delivery contexts. It keeps the run and its exact reading outside the prompt, preserves the standing text and bounds what reaches the worker.

## Independent result

The chain lead ran the following against the committed correction, using the existing registration.

```sh
pnpm -s foundation:verify piece-38 --rev 2e848ecff603444592052387bc1d6e29c5e2ef6a
```

[Full output](verify-2e848ecf.out) ends with the following line.

```text
LOCK_GREEN piece=piece-38 lock=77dac81886380ac10fb3dcbd2c567a3b6ad1b6f4 candidate=dde276dbca1db7fe19fd162e4fa28b52e17bd8c8 cases=71
```

The assembler lead independently compared the log digest, the registered blobs, the case identities and the Git tree. The result matched `git rev-parse '2e848ecf^{tree}'`. The output SHA-256 was `ee4d939088c4012870f79a0d71c9746875e73bf03bb4fe3f91fcb22eea53ed5b`. Both file manifests below matched the working files and the blobs in the tested commit.

```sh
P=work/jobs/20261117-temel/stage-1/piece-38
sha256sum --quiet -c "$P/evidence/final-source.sha256"
sha256sum --quiet -c "$P/evidence/final-tests.sha256"
```

## From first build to correction

The [one simultaneous review](../SPEC.md#9-implementation-and-independent-review--18-december-2026) started at 23:54:51 UTC on 17 December. Sol at xhigh returned in 4m 12s, Fable at high in 9m 34s and Opus at xhigh in 15m 24s. All three returned normally. The existing credit route estimated USD 3.899203 for Fable. No credit was purchased or reloaded. Their reports are preserved with portable source links.

The [comparison of each case](review-cases.json) uses the **same 71 tests** on the initial source and its correction. The test hand preserved all 51 prior identities, added 20 and strengthened assertions that could otherwise match the general instructions. The reviewed source gave 53 passes and 18 failures. The separate repair writer and the lead each obtained 71 passes. There were no retries, repetitions, unhandled errors or skipped cases in the lead's final execution. The chain lead registered the tests before the source commit.

| Independent check | Observed on the correction |
|---|---|
| Both typecheck commands in [the test account](TESTS.md#how-this-was-measured) | Both exited 0 in the isolated copy. The explicit source check covers all ten files. |
| Six [related files](BUILD.md#results) at the pinned dependency revision | The same 73 cases passed before and after the correction. No shared instance was used for these checks. |
| [Transport probe](transport.mjs) | 129 of 129 inputs, 101 marks and 2,976 applicable ruling rows. Output was byte-identical to [the first result](transport-initial.log). No provider calls. |
| [Schema and report preparation](BUILD.md#independent-edge-checks) | Ajv 8.20.0 compiled the emitted schema. Across 1,600 combinations there were 25 valid shapes for their respective readings, zero schema mismatches and zero binding mismatches. Required-key omissions were checked separately. |
| Answer history, brief and recall | The three-opening history retained both applicable allowances across the repeated omission count. The 200,000-character order remained intact. The 999,003-character brief used 334 pages and one opening. A later exact-name recall preserved its own version. |

The large-input check ran in three fresh Node processes per revision with a 384 MiB heap ceiling. It supplied a turn limited to 20,000 characters with an array of one million references to one valid short message. Each attempt returned `context.limit`. The next valid turn was number one. Median time between submitting the request and its refusal fell from 807.673 ms to 0.204 ms. The median increase in the process peak resident set during that interval fell from 144,632 KiB to no measurable new peak. This is a local stress case, not a capacity estimate for the service.

## Remaining integration

The assembler is verified at the service interface with scripted reads. The chain owner confirmed the active-job answer history invariant for 0023. Its live database proof belongs to that owner. The first client card can lack an older front value. The assembler names the omitted entry, kind and version. The underlying historical value cannot be recovered by asking for today's entry.

Piece 39 must supply the actual permissions, verified delivery, recorded inspection and prompt carrier, bind the latest delivered receipt, persist measurements and handle retries and outages. Its validator must preserve Unicode regular expressions. The actual reader trial, rendering and live delivery have not been performed. E1 remains for the CEO's eye. These checks do not authorize a live seat or release.
