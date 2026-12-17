# Audit of piece 26b, the ready copy for daytime tests

**Verdict:** Yes, it does what he asked. Copies took 4.0 s and 4.8 s against 28.7 s cold (`verify.out:24-30`), and the nightly path stays cold. I found no A. There are four B findings to fix before the gate opens, and two evidence gaps. Everything here comes from reading; I ran nothing.

## Findings

### B1. A half-present cache cannot be removed by any command
- **Where:** `foundation/bench/src/warm-cache.ts:97`, `:103`, `:108`, `:122-125`; `foundation/bench/src/warm.ts:44-45`, `:55`
- **Scenarios:**
  - **Manifest without volume:** `docker volume prune -a` removes the retained volume, or `forget` is killed between lines 122 and 125.
  - **Volume without manifest:** `golden` is killed between creating the volume and publishing. The same happens if `docker volume create` is stopped after the daemon has acted, because `retained` is not set yet.
  - **Two links:** a kill between `linkSync` and `unlinkSync` (`:67-70`) leaves two links, which `:49` rejects.
- **Impact:** `golden`, `warm` and `forget` all refuse until someone repairs it by hand. In the trial namespace, the nightly piece-26b lock would stay red every night.
- **Evidence:** `requireEmpty` refuses if either half exists. `forgetCache` needs both halves to match. No test covers this.
- **Correction:**
  - Write a private pending manifest (generation and digest) before creating the volume.
  - Let `forget` finish from either half, still refusing a volume whose labels do not match.
  - Sync the manifest to disk, as `instances.ts:73` does.
  - Test both halves.

### B2. `warm` does not recover what `fresh` recovers
- **Where:** `foundation/bench/src/warm.ts:71-75`, compared with `foundation/bench/src/cli.ts:69-70`
- **Scenario:** A make dies from SIGKILL or a closed terminal and leaves a pending record, or a recorded container has stopped.
- **Impact:** `statusOf` calls both cases "foreign" (`instance.ts:58-62`, `:79-82`). Cold `fresh` removes them through `destroyInstance`, but `warm` refuses. The next daytime file goes red for a reason unrelated to its subject, until its own `afterAll` runs `down`.
- **Correction:**
  - After validating the source, call `destroyInstance` for anything a record explains. `selectRemovalTargets` still refuses the rest.
  - Make `checkDestinations` accept the explained containers and volumes.
  - Add a killed-make case.

### B3. Cold host settings are dropped without notice
- **Where:** `foundation/bench/src/warm-stack.ts:77-81`, `:140-145`
- **Scenario:** The Supabase CLI sets a host option beyond network, privilege, mounts and ports, now or after an upgrade. `golden` accepts it and the copy omits it.
- **Impact:** Daytime suites could run on a different stack from the nightly one with no warning. The equivalence test compares database state only.
- **Evidence:** `capture` reads only `Privileged`, `NetworkMode`, the networks and the mounts. `cold.out:13-17` does not record the restart policy or extra hosts. From memory, the CLI adds `host.docker.internal` on Linux. That instance is **UNVERIFIED**, because the CLI is not in the archive.
- **Correction:** At capture, compare the security, resource, host-name and restart settings with what `definition` writes. Rebuild each one from constants or refuse, and assert it in the equivalence test.

### B4. Every cache refusal hides its reason, and the tests accept any failure
- **Where:** `foundation/bench/src/cli.ts:91`; `foundation/tests/warm/equivalence.test.ts:44-48`
- **Scenario:** A missing cache, changed config, changed image, occupied port and a code fault all answer `WARM_REFUSED`. A held port gives up to 75 silent seconds, then that word. This is the incident BUILD §6 describes.
- **Impact:** SPEC §4's "fails explicitly" is only half met, and `refused()` cannot tell the right refusal from a wrong one.
- **Correction:** Use a typed refusal with fixed safe words, such as `WARM_REFUSED stale-config` or `port-54522`, following `LOGINS_REFUSED <reason>` (`decisions.ts:25`). Assert the word in each negative case.

## Claims

| Claim | Result |
|---|---|
| Nightly, `bench/`, `bench-command/`, `upgrade/`, `up` and plain `fresh` stay cold | STANDS AFTER ATTEMPTED REFUTATION (`making.ts:11`, `runner.ts:114`, `real-bench.ts:49-63`) |
| Environment variables and lookalike paths cannot select a copy | STANDS AFTER ATTEMPTED REFUTATION |
| `command()` really starts `warm` under `day.config.ts` | UNVERIFIED: only the pure mapping is tested; the daytime comparison is due after the gate |
| The port wait precedes any creation, is bounded at 75 s and can be interrupted | STANDS AFTER ATTEMPTED REFUTATION (`make.ts:229-237`); run only through `up` |
| The source is mounted read-only, each copy has its own identity, and planted changes do not carry over | STANDS AFTER ATTEMPTED REFUTATION |
| Database state matches cold, with volatile fields handled by type | STANDS AFTER ATTEMPTED REFUTATION |
| The container setup is shown to match cold | REFUTED (B3) |
| `forget` can always clear its own leftovers | REFUTED (B1) |
| `warm` is a full daytime replacement for `fresh` | REFUTED (B2) |
| Refusals are explicit | REFUTED (B4) |
| Changing calls hold the host lock, and private data stays out of arguments and output | STANDS AFTER ATTEMPTED REFUTATION |
| 23 old locks keep every case, path and script | STANDS AFTER ATTEMPTED REFUTATION: each diff changes only the fixture hash and the reason, and no old hash remains |
| No regular suite depends on copies yet | STANDS AFTER ATTEMPTED REFUTATION |
| The audited revision is the verified one | UNVERIFIED: `verify.out:58` names `c50332bc`, the archive is `780999a5`, and `typecheck.out` names none |
| Older suites pass with the changed make and CLI | UNVERIFIED: their locks were remade, but no run is shown; `four-before.out` is a baseline at `2d566e32` |

**To close the two evidence gaps:** show that `foundation/` is identical between `c50332bc` and `780999a5`, or verify again at `780999a5`. Then attach the full cold run.

## What I read
- **Whole:**
  - the spec, the brief, the full diff and all raw outputs;
  - the five files in `tests/warm/`, `real-bench.ts`, and the new cache and port sources;
  - the bench's make, instance, removal, Docker, run, lock, CLI and identity code;
  - the lock runner, the configs, the inventory, and the older bench tests closest to this change.
- **Searched or in part:** BUILD §6 26b, the one ledger entry, the old lock files (through the diff and hash searches), other suites' use of `fresh`, and older tests that scan source files.
- **Not read:** the internals of the `logins`, `ceo`, `auditor` and guard steps, the chain's source, and most fixtures of other suites.
