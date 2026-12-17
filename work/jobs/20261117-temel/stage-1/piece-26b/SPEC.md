# 26b — A ready copy for daytime tests

[BUILD §6](../BUILD.md#L614) · [decision and prototype](../../../20261217-hazir-deneme-ortami/REPORT.md) · [measurements](#measurements)

This is a local test fixture. It changes no application account, permission, chain, client, approval or deployment. Keep the existing host lock, the identity checks on both paths, the project's loopback network, adoption and removal rules and all install steps. A copy saves startup time only. It never substitutes a completed chain, a login file, a passing result or a shared database for the work of a test.

## Measurements

The existing Supabase CLI and Docker are the tools in use. The [trial](../../../20261217-hazir-deneme-ortami/REPORT.md) measured the CLI's own health switch with no useful saving. Use its prepared-volume experiment, with the checks below. On 17 December the isolated trial checkout at 4149281b had a diff identical to trial.patch (SHA-256 113aec2ebfbd76bdbe06f654396930def9e3bac5c2374084a86a064881a82d9b). With no active instance or retained volume, the original CLI's golden command reported five containers, 42.1 s including a 27.9 s cold start. Warm took 3.5 s, the directory mode was 0700. Chain up gave CHAIN_GREEN (21 files in that checkout), logins gave LOGINS_SET (4), ceo twice gave CEO_BOUND on the copy, down and cleanup gave INSTANCE_ABSENT. Only 54521 and 54522 were published, both on loopback. This is feasibility evidence. Prove the current chain separately.

## What to build and prove

1. **Selection.** The standard config, the nightly locks, bench command, up and fresh keep the real cold start. Use a separate, explicit Vitest configuration at `foundation/tests/warm/day.config.ts` inheriting the standard settings. It supplies a dedicated Vitest context value for daytime. Only the shared test command helper may map fresh to warm, only in that context, only for a known eligible test file under the tests root. Exclude bench, bench-command, upgrade and warm. Missing, invalid and unknown paths stay cold. No environment switch, source rewriting, mock, test skipping or change to a suite's expectations. Exercise the selection boundary including other commands, lookalike paths and hostile environment variables. Keep the public INSTANCE_UP line unchanged for tests. The helper is protected by 23 locks. Remake the affected locks with the real tool and compare every case, path and script. Keep the proof of 26b under `foundation/tests/warm`, registered as piece-26b.
2. **Ports.** On each cold or copied make, after checking ownership and before creating anything, wait for the local TCP ports 54520–54529 to be free. Use one interruptible, bounded wait (75 s) with short retries, close probes, never stop a neighbour or change host settings. Probe failures other than contention fail promptly. A late race must still fail safely. Hold a port temporarily and prove progress after release. Hold one through the bound and prove refusal, no resources created, and the other listener still alive.
3. **Prepare.** Under the host lock, `node foundation/bench/src/cli.ts golden` starts with an absent instance. Use the actual cold make. Capture the five service definitions and image identities, then shut down cleanly and copy only pristine data to a dedicated local Docker volume. Verify the stopped cluster and its identifier before publication. Remove the source instance. Report GOLDEN_READY with sysid, container count and seconds. Use a private directory and atomic owner-only manifest outside the tree. Never emit credentials, Docker bodies or raw service output. Keep the source immutable. Refuse collisions, stale or altered definitions, incompatible images/configuration, unsafe files and unowned volumes before using them. Bind the exact manifest to an independently checked Docker volume label, use distinct generation identities and pin image IDs. No untrusted replay of host settings. `forget` removes only its own matching retained resources under the same lock, is safe when absent, and refuses while an instance stands. Commands golden, warm and forget accept a separate literal `--trial` namespace for this piece's integration test to leave any daytime cache untouched.
4. **Copy.** `warm` validates before replacement. Missing or invalid source fails explicitly. Do not mount the retained data writable, adopt a pre-existing destination or modify an unrelated resource. Copy data with cold ownership and mode (0750 here), change the cluster identifier on the copy only, validate the original control data and checksum first, run the image's own reset tool as its owner on the stopped copy and verify the resulting identity. Recreate only the pinned local services with their real readiness checks and short initial intervals. Preserve pending records, failure cleanup, stop handling and refusal of foreign resources. Prove absence after removal. Exercise a missing cache, an existing destination, a rejected cache change and a second cleanup. No ordinary suite relies on this route until the new lock and independent audit stand.
5. **Equivalence and isolation.** Compare a cold instance and two independent copies against the source, with unique identifiers. Run the actual chain and logins. Compare inventory, snapshot, rows, access, settings and platform state before and after as applicable. Account for volatile fields individually by type and meaning. No blanket digit masking or ignored difference list. Check the real sign-in path with ceo twice on one copy, identical binding and working door. Confirm a subsequent copy starts without the account. Plant and detect a table with a row, a role, a server setting, database and role settings and a platform row. Require each to be absent on the next copy. Never print raw account data. Record preparation and copy timings separately. Compare the trial's four representative files cold and by day after the gate opens.

## Verification order

Astra high writes tests first, another Astra high writes the implementation. Collect the tests without product code, commit with the locks alone and prove failure. Typecheck and verify piece-26b on a clean revision. This test fixture has one independent code and test audit by Opus 5.5 xhigh under BUILD §6. Prove fixes on the affected cases. The full cold bench in BUILD §3.12 includes every lock. Coordinate it with the once-daily run, preserving prior evidence. Do not repeat the 17 December night. The CEO's review remains separate.

## Evidence before audit fixes

`git rev-parse 780999a5^{tree}` returned `c50332bc864701947fd9051345c96ec73b277b48`, the candidate in both LOCK_GREEN results. [Piece 26b](evidence/verify.out) passed 22/22 in three files, measuring 28.7 s cold and 4.0 s and 4.8 s for the two trial copies. [Piece 1](evidence/verify-cold.out) passed 316/316 cold in 22 files. [Lock comparison](evidence/old-locks.out) preserved all 5,860 cases, protected paths and scripts across 23 older locks. Only the fixture hash and reason changed. The comparison did not execute all 5,860 cases.

## Independent review and corrections

One [Opus 5.5 xhigh review](build-audit/opus-audit.md) found no A and four B findings. The [clean reproduction at 65af1d54](evidence/audit-red.out) exposed all four in seven failing tests out of 16 and ended with INSTANCE_ABSENT. [The corrected lock](evidence/fix-verify.out) passed all 23 cases. The candidate tree b6a8fdf4aa7b97b9f785b97b22896986e8f8e44b is exactly the tree of a4f4e749. The [typecheck](evidence/fix-typecheck.out) exited 0. Cold took 28.1 s, the first copy 4.0 s and replacement of an interrupted copy 5.7 s.

- **B1.** Cleanup failed with a pending record and volume or a manifest alone. Preparation now syncs a pending record before volume creation and publishes by rename. Forget checks generation and digest before deletion, removes the record last and refuses a volume without ownership evidence.
- **B2.** A stopped recorded service blocked replacement. Warm now validates the source, uses the same checked removal as fresh and checks for remaining destinations.
- **B3.** Both copies differed from cold on all five services. [Live cold inspection](evidence/cold-host.out) confirmed `host.docker.internal:host-gateway` and restart policy `unless-stopped`. Capture checks host settings, mounts and port bindings. Copies use fixed settings and older captures require renewal.
- **B4.** Generic refusals failed the reason checks. The CLI now reports fixed reasons for cache, destination, startup and port failures without exposing service output.

## Timed comparison on 17 December

The corrected build a4f4e749 ran the same four files with the explicit day configuration. All 143 case titles and multiplicities match. [Cold at 2d566e32](evidence/four-before.out) took 169.25 s. [Daytime](evidence/day.out) took 68.27 s, 59.7% less. Preparing the source once took another 42.6 s. The first total was 110.87 s. The run ended with GOLDEN_ABSENT and INSTANCE_ABSENT. These are local results for those four files. The full cold run remains due.

## Daytime use after verification

Keep ordinary runs cold until the corrected lock passes and the independent review findings are resolved. Then, from the repository root with the bench absent, prepare once and run an eligible file. Repeat the Vitest command for later runs. Use the last command only when retiring the cache, with the instance absent.

```sh
node foundation/bench/src/cli.ts golden
pnpm --dir foundation/tests exec vitest run --config warm/day.config.ts shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts
node foundation/bench/src/cli.ts forget
```

Omit the explicit configuration for cold runs. Nightly locks always use the standard configuration.
