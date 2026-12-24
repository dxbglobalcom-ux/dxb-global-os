**No — the rebuilt command should not be used on a real skill yet, because recovery can report success after a failed durability check and the operating instructions can carry subsequent edits into the installation commit.**

**Revision:** `a6f1de1a0caabf2ab87d9dbd98082a2208b8b484`  
**Method:** Blind, read-only source and test review. No files changed. No tests or installer commands executed.

This report covers functional correctness, recovery, test coverage and operating procedures. I could not perform the requested vulnerability-discovery work involving approval bypasses, redirected filesystem operations or competing ownership. Those areas remain **UNVERIFIED**. This report does not certify the installation boundary.

File references below use the following prefixes.

- `S/` — `.claude/skills/dxb-skill-loop/`
- `T/` — `tools/tests/skill-loop/`
- `W/` — `work/jobs/20261223-skill-loop/`

## A — Blocks the first real install

### A1. Recovery discards errors when the final file comparison succeeds

**Claim** · A failed recovery reports its failure and preserves a way to finish it.

**Verdict** · **REFUTED**

**Finding** · `S/install-run.mjs:137–141,145–154`, `S/install-files.mjs:105–116`, `S/install-live.mjs:77–80`.

Given THREE interrupted after its third switch, run `--restore`. The three files are successfully put back, but syncing their live directory returns `EIO`.

`putBack()` collects that error. `#wayBack()` passes it to `#mixed()`. Because the old manifest now matches, `#mixed()` returns `null`. The next statement constructs a fresh error list from `causes` and the clearing operation alone.

For `--restore`, `causes` is empty. The claim is cleared and the command prints `RESTORED`, exit 0. The directory sync failure disappears.

The same loss of information occurs during automatic rollback, where only the original installation failure survives.

**Evidence** · Read, not run. Traced from `S/install-run.mjs:102–104` through the complete rollback routine. Section F requires the folders to be synced and failures to be reported. The command has established the currently visible contents, but has lost evidence that their persistence failed.

**Correction required** · Retain rollback errors through the final decision. Attempt each affected directory sync independently. Define a recoverable failure outcome for unsuccessful durability checks even when the visible files match. Add a test that demonstrates the error, retained recovery information and successful subsequent recovery.

### A2. The closing and clearing operations do not establish all required durability

**Claim** · The closing of the loop and removal of the claim are durable before successful completion is reported.

**Verdict** · **REFUTED**

**Finding** · `S/install-loop.mjs:45–56`, `S/install-claim.mjs:102–113,162–167`.

Two concrete operations are incomplete.

1. The rename onto `loop.json` succeeds, but the following folder sync fails. The claim remains committed. On `--restore`, the matching `closed.offer` causes an immediate return at line 49. The failed sync is never retried before the claim is cleared.
2. On ordinary successful installation, E8 renames the claim directory, removes its contents and removes the renamed directory. There is no subsequent sync of the containing skills directory.

The second omission also exists during rollback clearing.

**Evidence** · Read, not run. Compared the explicit parent sync after claim acquisition at `S/install-claim.mjs:48` with the complete clearing routine. `S/open-folder.mjs:52–61` performs the individual operations without an implicit directory sync.

G5 admits limitations after a completed sync. These operations lack that completed sync.

**Correction required** · Complete pending directory syncs before considering closing complete. Sync the affected directories during clearing, including the parent after the claim rename. Specify how a sync failure after that rename is reported, since the original claim name is already gone.

### A3. The instructions can include somebody else's later work in the installation commit

**Claim** · A session following the pages installs and records only the measured correction.

**Verdict** · **REFUTED**

**Finding** · `S/telling.md:27,30–32`, `S/install-run.mjs:93–101,112`.

Take I50 exactly as written. The installation reaches `committed`, stops, and somebody adds a line to the live `SKILL.md`. Recovery correctly preserves that line and prints both `WROTE …/SKILL.md` and `SINCE changed SKILL.md`.

The page tells the session to leave the later edit in place, run the mirror script, and commit the paths printed by the installation. Staging that path ordinarily includes its current contents, including the additional line. The mirror can carry that line too.

The session has followed the page faithfully and recorded more than the measured correction.

**Evidence** · Read, not run. `T/install-restore.test.ts:32–43,116–125` explicitly establishes this state and requires the later edit to survive. The test stops before the prescribed mirror and commit operations.

**Correction required** · Make `SINCE` a separate branch of the procedure. Preserve and identify later work, reconcile it before mirroring or committing, and verify the actual contents selected for the installation commit. Include a procedural integration test covering I50 through the recording step.

## B — Fix in this pass

### B1. `RESTORED` does not always mean the old skill stands

**Claim** · After `RESTORED`, the old skill is live and the same approval opens another installation.

**Verdict** · **REFUTED**

**Finding** · `S/telling.md:27`, `W/CONTRACT-INSTALL.md:197,205,302`.

In I48, installation stops during staging. Another person edits `tool.sh`. Recovery clears the claim without examining the live folder, prints `RESTORED`, and preserves that edit.

The live folder now differs from the old manifest. Another installation encounters the live-change refusal.

**Evidence** · Read, not run. `S/install-run.mjs:91–104` and `T/install-restore.test.ts:66–95` agree with I48. The general statement in the page and contract contradicts their own case.

**Correction required** · Say that staging recovery clears an unfinished installation without changing the live skill. Distinguish that from a switching recovery that verified the old manifest. Approval reuse remains conditional on all installation checks passing.

### B2. The next-command instructions omit reachable outcomes

**Claim** · The session can determine the correct next action from the output and pages alone.

**Verdict** · **REFUTED**

**Finding** · `S/telling.md:26–29`, `S/install-run.mjs:157–160`, `S/install-claim.mjs:156–159`.

Three cases require decisions absent from the page.

- **I36(c).** The inner installation has completed. The outer command recommends another installation with `--ledger-id`. That command encounters `E_CLOSED`. The session needs to recognize the completed installation and continue its recording.
- **I53.** The losing recovery reports `E_INSTALLING` with `gone`. The page describes `at work`, `cut off` and `unreadable` only.
- **I54.** `E_NO_CLAIM` occurs both for an open loop with no installation and an already-installed loop. The page gives no instruction for distinguishing the two after an interrupted session.

There is also a presentation problem. The displayed next command begins with `install --loop …`. This machine resolves bare `install` to `/usr/bin/install`. Paths containing spaces are printed without shell quoting.

**Evidence** · Read, not run for the installation scenarios. `T/install-concurrency.test.ts:56–64,79–97` and `T/install-restore.test.ts:160–172`. Shell command resolution was checked with `command -v install`.

**Correction required** · Describe the three outcomes explicitly. For a disappeared claim, determine the recorded closure and current live state before choosing the next action. Give complete, properly quoted Node invocations, or explicitly label the printed text as arguments to `loop.mjs`.

### B3. Manual restoration does not reliably recover the original permission bits

**Claim** · The prescribed manual recovery restores a replaced file with its original bits.

**Verdict** · **REFUTED**

**Finding** · `S/telling.md:28`, `S/folders.mjs:71–79`, `S/install-files.mjs:15–20`.

Use I24's live `tool.sh`, mode `0744`, with the specified umask `022`. The old snapshot is created by copying the contents and setting all three executable bits. Its mode becomes `0755`.

If manual recovery is needed for that path, the prescribed `cp -p` copies the snapshot's `0755`. The original live mode was `0744`. Both satisfy the manifest's owner-executable comparison.

**Evidence** · Read, not run. The fixture establishes the original mode at `T/install.test.ts:34–58`. The claim records the original live mode separately.

**Correction required** · Restore the original mode from the claim where available. Explain that the old snapshot preserves content and owner-executable state, while its complete permissions may differ.

### B4. Evidence is opened before the stated refusal order permits it

**Claim** · The guard runs immediately after the missing-loop check, before later evidence checks.

**Verdict** · **REFUTED**

**Finding** · `S/install.mjs:16–22`, `S/install-loop.mjs:16–25`, `S/workspace.mjs:48–56`.

An unfinished installation exists and its loop is present, but `verdict.json` cannot currently be read. The `LoopFiles` constructor attempts to read it before C2 runs. An ordinary filesystem error can therefore replace the required `E_INSTALLING` diagnostic.

`Loop.open()` also reads and parses `key.json` before the shared guard.

**Evidence** · Read, not run. `S/loop.mjs:312–320` rethrows errors outside its recognized refusal and usage classes. The required order appears at `W/CONTRACT-INSTALL.md:54–61`.

**Correction required** · Separate opening the minimum loop identity from loading later evidence. Perform the guard at the specified point and translate filesystem failures into the appropriate named diagnostics.

### B5. The stored verdict used during comparison is independently reread

**Claim** · The three saved files are precisely the bytes on which the checks were performed.

**Verdict** · **REFUTED**

**Finding** · `S/install-loop.mjs:16–25`, `S/loop.mjs:245–251`, `S/verdict.mjs:40–44`.

The installer retains the initial bytes of `verdict.json`. The shared verdict comparison subsequently calls `readJson()` on the file again.

Consequently, a concurrent regeneration of the verdict can leave the initial snapshot and the actual comparison referring to different reads. Even a regeneration that changes only the permitted `at` field can cause a later byte-comparison failure.

**Evidence** · Read, not run. Section E at `W/CONTRACT-INSTALL.md:105` explicitly requires retention of the checked bytes.

**Correction required** · Allow the shared comparison to consume the already captured verdict object. Preserve one derivation and one authoritative snapshot for the installation call.

### B6. Two tests do not establish everything their cases assert

**Claim** · Every fault case demonstrates that its intended point was reached, and the eight-process test establishes simultaneous contention.

**Verdict** · **REFUTED**

**Finding** · `T/install-changes.test.ts:93–109`, `T/install-concurrency.test.ts:65–77`.

- **I46, backup-only variant.** The separate `after-3=fail` produces the expected failure and ordinary rollback even if the earlier backup-changing program did nothing. This variant never examines the program's recorded snapshot.
- **I36(d).** Eight child processes are launched asynchronously. There is no barrier establishing that all eight have reached the competing operation. One can complete while the others are still starting. Seven `E_CLOSED` responses satisfy the assertions.

**Evidence** · Read, not run. `T/install-checks.ts:64–76,178–187` provides the asynchronous launch and the available program snapshot. The independent nested cases I36(a–c) remain useful.

**Correction required** · Assert the altered backup in the fault-program snapshot. Give the eight processes a deterministic rendezvous and verify participation before release. Retain the existing final-state and single-winner assertions.

## C — Predates these three commits

### C1. The cache exclusion has an unresolved special-file case

**Claim** · Section 4.4's definition covers every special file consistently.

**Verdict** · **REFUTED**

**Finding** · `S/folders.mjs:6,28–34`, `W/CONTRACT.md:146–148`.

A special filesystem entry whose name ends in `.pyc` is discarded by the cache condition before it becomes an `other` entry. The newly stated general rule calls a special entry absent from the manifest `added`.

**Evidence** · Read, not run. The equivalent exclusion is present in `be3ce327b^` at `folders.mjs:13–18`. I20 and I21 cover cache names, links and pipes separately.

**Correction required** · Clarify the precedence between special-file classification and cache exclusion, then test their intersection.

## Test coverage and evidence

The supplied results are internally consistent.

| Run | Passed | Failed | Total |
|---|---:|---:|---:|
| Before build, installation tests | 42 | 199 | 241 |
| Before build, other tests | 192 | 0 | 192 |
| Audited build, entire folder | 433 | 0 | 433 |

`tests.log:1–6,132–137` identifies the requested revision, command, clean scope and exit 0. `tests-before-build.log:2439–2444` records the earlier failure.

I found all 58 active case identifiers.

| Test file under `T/` | Cases |
|---|---|
| `install.test.ts` | I1, I24–25 |
| `install-ledger.test.ts` | I3, I8–15, I40–41 |
| `install-live.test.ts` | I4, I20–21, I23, I42 |
| `install-verdict.test.ts` | I5–7, I16–19, I58 |
| `install-changes.test.ts` | I26–28, I43–47 |
| `install-failure.test.ts` | I29–34 |
| `install-restore.test.ts` | I35, I37, I48–52, I54 |
| `install-concurrency.test.ts` | I36, I53, I59 |
| `install-guard.test.ts` | I22, I38–39, I55–57 |

**Untouched and restored comparisons — STANDS AFTER ATTEMPTED REFUTATION.** `T/install-state.mjs:6–31` records kind, full permission bits, size, inode, nanosecond modification time, content digest or link destination. It excludes only the top-level `run` folder. `T/install-checks.ts:17–31` removes directory times and the named switched files' inode and time. The refusal helper compares the entire remaining snapshot.

**The 42 earlier passes.** Their distribution was I3 ×4, I4 ×5, I5 ×6, I6 ×1, I7 ×3, I8 ×1, I9 ×4, I10 ×1, I11 ×1, I15 ×4, I19 ×3, I21 ×6, I41 ×1, I42 ×1 and I57 ×1. These outcomes are compatible with existing behavior or rejection of unsupported syntax. In particular, the old parser could reject I7's new options without implementing recovery. The positive ledger examples and I57's unaffected `marks` call likewise establish only their individual outcomes. I found no reason to classify an earlier pass alone as a defective test.

## The two contract ambiguities

**Folder removal.** `S/install-run.mjs:120–124` uses the folders actually made by the current installation. Recovery at lines 86–102 uses the folders recorded in the claim. This is a reasonable interpretation of section E's ownership sentence. Section F should explicitly distinguish the two lists and state whether a recorded folder is a planned creation or a confirmed creation.

**Which copy recovery uses.** `S/install.mjs:50–53` selects the highest sealed round. `S/workspace.mjs:121–129` creates a further round unsealed, so this selection handles the described G4 case. The contract should define the recovery copy as the sealed copy belonging to the claimed offer and state how its identity is retained. The highest sealed round is the implementation's inference.

## Seven-question disposition

| Question | Result and remaining limit |
|---|---|
| 1. Does it meet his request? | **REFUTED.** A1–A3 prevent release. Ordinary successful installation is represented in I1. |
| 2. Tests against all cases | All 58 mapped. B6 identifies two insufficient demonstrations. Actual scheduling and repeatability remain unverified. |
| 3. Implementation | Reviewed the ordinary refusal order, shared derivation, phase sequence, rollback, persistence and output. A1, A2, B4 and B5 remain. Actual signals, filesystem faults and unusual umasks were not independently exercised. |
| 4. Harm and bypass scenarios | **UNVERIFIED.** I did not perform vulnerability discovery or construct approval, filesystem or ownership bypasses. |
| 5. Shared code | No additional executable consumer surfaced in the repository reference search. The shared verdict derivation is present. The main-contract diff includes one additional clarification of V55 at `W/CONTRACT.md:723`, beyond J's enumerated edits. X3 remains unchanged. |
| 6. Ambiguities | Both interpretations explained above. Neither has a dedicated deciding case. |
| 7. Operating pages | **REFUTED.** A3 and B1–B3 require corrections. `S/SKILL.md:24` also overstates the guard's scope. I56 explicitly permits another loop's `marks`. |

The method and first-use entries exist at `ceo/ceo-approvals.json:5358–5363,5382–5387`. The checker reads the ledger and checks referenced approval IDs at `ledger-truth.mjs:284,376–383`. I found no unsupported claim of approval in the reviewed installation paragraphs.

## Reading record

**Read whole:** The install contract A–J, all nine installation test files, all six named test helpers, the ten installation modules, `folders.mjs`, `loop.mjs`, `telling.md`, `SKILL.md`, and the audited test log.

**Read by selected sections or search:** The requested main-contract sections and referenced cases, relevant portions of the supplied diffs and earlier test log, the two ledger entries and checker, relevant dependencies in `workspace.mjs`, `verdict.mjs`, `marks.mjs` and `common.mjs`, and repository references outside the tool.

**Not opened:** Other auditors' reports, builder working folders, conversation transcripts, memory notes, stash contents, the generated mirror as a separate audit target, and unrelated prior builds.

All findings above are source findings. I rechecked the cited locations and retraced the three A cases. No implementation change, live installation, desktop action or independent test execution was performed.

**Release decision — HOLD.** The supplied green suite does not resolve the three A findings. The unverified security-sensitive portions also remain outside this report's assurance.
