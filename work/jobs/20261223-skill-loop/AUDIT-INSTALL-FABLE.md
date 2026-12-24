On the code as read, a live file changes only after C12 has matched a ledger entry whose own `installs` is exactly `<skill> <offer derived in this call>`, and every failure after the claim names the standing version and the next command; but three states leave a session that follows the pages with no next step (finding 1).

Nothing here was run: this box has no shell and no git. Every finding is **read, not run**. I found no grade-A defect.

## Findings

### 1 · B · A standing claim the pages cannot end
**Claim**: `--restore` is the way out of every standing claim, and the pages tell the session what comes next.
**Verdict**: REFUTED
**Finding**: three replayable states.
- **Loop folder gone.** THREE killed at `after-1`, then the loop's folder deleted. `init --skill demo` is refused `E_INSTALLING` and names `install --loop <gone> --restore`; that command is refused `E_NO_LOOP` (`workspace.mjs:55`). The live skill stays mixed and `init` and `install` are locked for that skill.
- **Loop folder moved.** Same start, folder moved. `--restore --loop <new place>` is refused as "of another loop", because the record holds the old path (`install-guard.mjs:106`).
- **Unreadable claim.** `telling.md:29` says "look at that folder before anything else" and stops. G6 says "a person has to look"; the holding's only person is the CEO.

**Evidence**: `install-guard.mjs:70-108`, `install.mjs:42-48`, `telling.md:29`, `SKILL.md:24`.
**Correction required**: the contract and `telling.md` name the hand procedure: what is compared (live folder against `<old>` and the commit), who decides, and that taking the claim folder away is the last act. For a moved loop, either `--restore` accepts it or the page says to move it back.

### 2 · B · `cut off` is acted on without a condition
**Claim**: `cut off` means the installing process is dead.
**Verdict**: UNVERIFIED (depends on the sessions' process namespaces; I could not look)
**Finding**: `telling.md:29` says "`cut off`, run the `--restore` it names", unconditionally. G7 admits that a living install outside a sandbox looks cut off. If two sessions' shells have separate process lists, session B takes over session A's living install. A keeps switching until its next record (`install-files.mjs:73-79` has no claim check between switches), so both write the live folder at once. On reading it converges: A ends `E_INSTALLING` with no last line, B ends `E_LIVE_MIXED`.
**Evidence**: `install-guard.mjs:23-39`, `install-claim.mjs:82-87`.
**Correction required**: compare `readlink /proc/self/ns/pid` in two sessions' shells. If they differ, the page must say that `cut off` is acted on only by the session whose own `install` has returned or died, or after asking.

### 3 · B · The deciding looks go by path from the root
**Claim**: no deciding look uses a path from the root (your brief, point 3).
**Verdict**: REFUTED for the whole-folder looks; holds for the E4 checks, the switch and the putting back.
**Finding**: the looks of E3, the proof of E5, step 3 of the way back, the last line's word and `SINCE` all run `lookAt(<live>)`, which walks by `join(folder, path)`. Scenario: during the E5 proof, `pages` is exchanged for a link to a folder with the same files, after its own `lstat` and before its listing. The proof passes, `committed` is written, exit 0, and `<live>/pages` is a link. The window is as small as G1's, but G does not list it.
**Evidence**: `install-live.mjs:44-52`, `folders.mjs:28-38` (`O_NOFOLLOW` covers the last component only).
**Correction required**: walk the look through open folders as `inPlace` does, or add the window to G.

### 4 · B · `--restore` infers the copy; the claim does not record it (your question 6, second place)
**Claim**: `--restore` puts back against the copy the claim is of.
**Verdict**: STANDS in every state I could reach; the contract does not carry it.
**Finding**: the code takes the sealed side of the highest round (`install.mjs:51-54`). Section B's `<copy>` is "the current round's copy". After a `round` that passed the guard before the claim (G4), that copy is unsealed with `files: null`, so the literal reading would crash. The code's reading is the right one, but nothing ties the chosen side to the record's `offer`.
**Correction required**: E1's record carries the copy's token or round; `--restore` takes `<copy>` from the record; section B says so.

### 5 · B · Three sentences of `telling.md` promise more than happens
**Claim**: the pages say what the code does.
**Verdict**: REFUTED
- **`telling.md:28`, "put back with its bits (`cp -p`, from the folder named last)".** The side's files carry default bits plus `x` (`folders.mjs:71-81`), not the live file's. A live `SKILL.md` at 640 comes back as 644, and `--restore` leaves it, because it is no longer the copy's file. The record's `mode` holds the right bits.
- **`telling.md:28`, "moved aside".** It does not say where. Moved inside the skill's folder it is `added`, and `--restore` fails again.
- **`telling.md:27`, "`RESTORED`: the old skill stands".** After a `staging` claim the live folder is not looked at (`install-run.mjs:92`); I48 itself keeps a foreign line there.
- The states `copy` and `gone` have no word on the page; the last line and a second run cover them.

**Correction required**: reword the three sentences; name the bits from the claim record or let the error line print them.

### 6 · B · The clearing is not synced
**Claim**: a folder is synced after something in it is renamed or taken away.
**Verdict**: REFUTED
**Finding**: `clear()` renames the claim away and removes it without syncing `<skills>` (`install-claim.mjs:103-113`; E1 does sync it, line 48). The folders removed in F1 (`install-run.mjs:121-123`) are not synced either. Scenario: exit 0 `INSTALLED`, power cut, and the claim is back; every step refuses until `--restore`. It is harmless (records are removed lowest first, so the phase survives), but it is not what the contract's last line of E asks for.
**Correction required**: sync the holder after the rename and after the removal; sync after F1's folder removal.

### 7 · B · Troubles of the way back are dropped when the look is clean
**Claim**: a failure is said.
**Verdict**: REFUTED
**Finding**: `#wayBack` passes what `putBack` reports only to `#mixed`, which returns null when the look finds no difference (`install-run.mjs:137-142`). Scenario: a copy whose only root-level change is a new `extra/more.md`, killed after its switch, live root at 555, then `--restore`. The `rmdir` of `extra` fails with `EACCES`, the look is clean because an empty folder is no file, and the result is `RESTORED`, exit 0, with `extra/` left. A failed sync is dropped the same way.
**Correction required**: with a clean look and troubles, clear the claim but exit 1 `E_NOT_INSTALLED` naming them; or the contract says they are not failures.

### 8 · B · Cases or states without a test
**Claim**: every case and each of its states has a test that can go red.
**Verdict**: REFUTED for the six below; the other states of the 58 cases are covered.
- **R4, another loop's claim, cut off.** `--restore` of loop 2 must be refused. Only `at work` is tested (`install-concurrency.test.ts:35-45`); `install-guard.test.ts:76-91` tries `install`, not `--restore`. The code holds (`install-guard.mjs:106`), but a regression would roll back with the wrong loop's sides.
- **States `Z` and `X`** of section B: I52 has none (`install-restore.test.ts:145-158`).
- **D4's detail.** I9 and I10 cannot tell the clock's day from the verdict's day, since both are 2027-01-01 (`install-ledger.test.ts:48-64`). That is why three I9 states already passed before the build.
- **E4's own `E_SYMLINK`.** I26's link is caught by the E3 look.
- **Bits under another umask** than 022 (`install-checks.ts:46`).
- **Signals during `--restore`**, and F1 with a failed clearing.

**Correction required**: add these.

### 9 · B · The edit of `CONTRACT.md` is one hunk more than section J
**Claim**: the edit says what J lists, no more and no less.
**Verdict**: REFUTED
**Finding**: V55 gained "(the same results and judges' replies; each loop's prompts name its own folder)" (hunk `-723,7 +720,7` of `build-changed-files.diff`). J does not list it. Everything J lists is there.
**Correction required**: add it to J or register it apart.

### 10 · C · Raw exceptions before the claim
**Claim**: a refusal is `skill-loop: <CODE>: <detail>`.
**Verdict**: REFUTED in two corners; no file changes in either.
- A copy with a new file named `constructor` or `toString`: the lookup is not by own key (`install-files.mjs:16-17`, `install.mjs:37`), so a `TypeError` stack comes out. The lookup pattern was in `folders.mjs:54-56` before; the crash is in the new lines.
- An unparsable `loop.json` or `key.json` ends `--restore` in a stack trace (`workspace.mjs:48-57`, `loop.mjs:316`).

**Correction required**: `Object.hasOwn` lookups; a named refusal for an unreadable loop.

## Tried and held (read, not run)
- **Ledger.** Own keys only; `__proto__`, `constructor`, `toString` and `_…` ids are refused; arrays, nesting, case and a trailing space are refused; D5 counts every own key.
- **Order.** C1 to C12, R1 to R4 and `init` are in order. Nothing is written before C12. The guard is one function, placed after `E_NO_LOOP` and before `E_CLOSED`, and absent from the commands that write nothing.
- **Acts under the claim.** E1 is one rename; later records come by `link(2)`; a loser removes only its own prepared folder; a phase is durable before what it allows.
- **Way back.** Last file first; the place is checked twice; `old-<n>` is verified or staged anew from a verified `<old>`. An unforeseen error after E1 ends with the last line; `--restore`'s way back cannot throw anything but `E_INSTALLING`.
- **Paths.** `..` and absolute paths are stopped by C4, by the record check, and by C7 for manifests.
- **Process and environment.** Field 22 is parsed from the last `)`. The fault variable is read by `install` alone and needs the clock variable. Signals are held from before E1. Bits are set by `fchmod`.
- **Shared code.** `filesOf` still writes `{sha256, x}`; the `differences` strings are unchanged; `verdict --check` keeps its order and is unguarded; `measure --loop` is guarded.
- **Scope of the tests.** It stands: nothing outside the tool calls it. The mirror script's `.claude/skills/*/` skips the claim folder, and the ledger checker reads only `.md`.
- **Before-build log.** Each install test that passed before the build could honestly pass against the old command.

## The seven questions: what stays open
1. Whether the sessions' shells may write `.claude/skills` at all and share one process list: not observable from here.
2. `tests-before-build.log` read to line 1023 of 2445 (the whole pass/fail list; the rest is failure detail). `verdict-helpers.ts` not opened; `fixtures.ts` lines 38-181 and its exports only.
3. Syncs, `link(2)` and `/proc/self/fd` renames judged by reading; power-cut behaviour cannot be judged at all.
4. No scenario was run. I could construct none for a mixed skill with exit 0, or for two holders within one process list.
5. `marks.mjs`, `judging.mjs`, `offer.mjs` and `agents.mjs` not opened: they are untouched by the commit.
6. **First place (folders):** `install` removes only the folders it made (`install-run.mjs:120-123`); `--restore` removes those the claim names (`:102`), each only when empty. The two differ only for an empty folder someone made between the C10 look and the switch. The sense carries; step 2 of F should say both. **Second place:** finding 4.
7. Nothing open. The one approval mark (`SKILL.md:8`) has its ledger entry.

**Read whole**: `CONTRACT-INSTALL.md`, `READING-INSTALL.md`, the ten install modules, `loop.mjs`, `folders.mjs`, `common.mjs`, `workspace.mjs`, `verdict.mjs`, `filing.mjs`, `telling.md`, `SKILL.md`, the nine install test files, `install-checks.ts`, `install-fixtures.ts`, `install-state.mjs`, `workspace.ts`, `tests.log`, `build-changed-files.diff`.
**In part**: `CONTRACT.md` (§1, §4.3-4.9, §5.1, §5.7-5.10, §7, §10-11; of §8 the lines of V2, V8, V30, V43, V55, V57, X3; V36's line and the lines of V54 and V56 not read), the ledger (head and searches), `ledger-truth.mjs`, the mirror script.
**Not opened**: `tests-changed-file.diff`, the `.agents` mirror, any stash, anything outside the repository but `blind/`.

I could not confirm by git that the files stand at `a6f1de1a0`; `tests.log` reports 0 uncommitted paths at that revision, and the diff matches the files I read.
