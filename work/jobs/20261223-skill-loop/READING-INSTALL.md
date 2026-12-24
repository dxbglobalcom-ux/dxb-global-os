## 1. Conditions recorded before reading

1. **MISSING** — Round one's approval must never install round two (§4.9/D2 cover it, I12–13 never switch rounds).
2. **MISSING** — Refusals, absent entries and unrelated IDs must never authorize installation (A, D1–3, I3/I8).
3. **MET (D, I8)** — The ledger must accommodate affirmative entries.
4. **MET (C4, §5.7, I16–17)** — Installation must rederive the verdict from measured records.
5. **MISSING** — Installed files must be precisely those measured (I16).
6. **MET (C10, I4)** — A pre-existing live edit must stop replacement.
7. **MET (C7, I18)** — The copy must retain every old path.
8. **MISSING** — Links and path mistakes must never redirect writes (I20/I28).
9. **MISSING** — Concurrent installers must preserve each other's work (I36).
10. **MISSING** — Mid-install edits must survive or be reported (G1).
11. **MET (E2, F1–3, I29)** — Staging failure must leave old files intact.
12. **MISSING** — Interruption must never leave mixed files (I35).
13. **MISSING** — Failures must identify the live version and recovery procedure (F3–4, G2).
14. **MISSING** — Installation must neither commit nor invoke mirroring (E, I1 omits mirror detection).

## 2. Findings

**The contract does not yet satisfy his request.**

**A · Only his yes authorizes installation · REFUTED** · A/D2–3 expressly accept a refusal beside matching `installs`. I8 omits that field from its refusal. `telling.md` line 24 still requires the obsolete date comparison and omits the ID. An operator can attach yesterday's answer to today's regenerated offer. · Capture the ID when asking, record explicit assent against that frozen ID, resolve contradictions and withdrawals before authorization, and test refusal with matching ID. Never retrofit earlier approvals.

**A · Approval identifies the destination · REFUTED** · C10 proves equality without establishing identity. Changing `loop.json.live` to an identical sibling redirects installation. §4.9 uses only the loop basename, so copied workspaces can share approval. E's first `O_NOFOLLOW` protects only the final component. · Bind a unique loop and intended destination, traverse from a trusted root and verify directory identities through publication.

**A · Rechecking proves measurement · REFUTED** · I16(5) allows changed bytes and matching `key.json` to acquire another offer using old runs. Fresh consent cannot make those runs measure those bytes. §4.9 also omits minutes and warnings shown to him, so recomputation can preserve approval despite changed disclosures. · Bind runs independently to sealed manifests, require remeasurement on mismatch and bind material disclosures.

**A · Concurrent changes are detected · REFUTED** · G1 admits lost edits before E4. An edit after E5 checks one file escapes while others are checked. F1 can undo a later edit between comparison and rename. E6 can overwrite a concurrent `close` or `round`. F5 can pass immediately before installation starts. · Require cooperating writers and `init` to share exclusion, revalidate under it and test each interval. For consistent readers, publish whole versions.

**A · Staged bytes remain approved · REFUTED** · E3 ignores temporary files. An edit to `.new` after E2 reaches live through E4. E5 detects it, but F1 leaves those unapproved bytes standing as somebody else's work. · Protect staging, verify its contents before publication and test altered staging and backup files.

**A · Claims and cleanup have owners · REFUTED** · E1 losing exclusive creation enters F2, which says to remove the claim. A loser could remove the winner's lock. E2 requires exclusive creation yet I35 leaves an existing loop temporary. F2 can leave that temporary without F3 reporting it. · Track actual acquisitions, clean only verified owned objects, specify stale-file replacement and report every residue.

**A · Recovery restores the old skill · REFUTED** · After E6 before E7, C1 returns `E_CLOSED` before C9. G2 would undo a committed install and retry a closed loop. Earlier interruption can leave `more.md` with no old counterpart or an empty claim. File `fsync` cannot guarantee directory persistence after power loss. I32/G4 allow `init` to seal a mixture. · Persist recovery state and directory changes, distinguish rollback from committed cleanup, account for additions and retain a marker until verified recovery.

**A · Fixtures determine outcomes · REFUTED** · H counts injections globally. `strace(1)` counts per syscall per tracee. Signal injection alone does not guarantee I35/I38's second rename was suppressed. I28's sleep cannot establish E3 finished. H's snapshots cannot prove absence of transient writes. · Observe exact syscall boundaries, force nonexecution separately, trace writes and assert injection occurred.

**A · File classifications agree · REFUTED** · B skips `__pycache__` yet C8/F5 require every depth. B calls a directory replacing an old file added, §4.4 says changed. §5.2 allows copies introducing reserved claim names. · Define traversal and precedence, reserve names at sealing and add cases.

**C · Ledger compatibility · STANDS AFTER ATTEMPTED REFUTATION** · `ledger-truth.mjs` line 379 and `closure-guard.mjs` line 66 check truthiness of referenced entries. Extra fields pass. · No checker change required.

## 3. Scope

Read fully `CONTRACT-INSTALL.md`, requested `CONTRACT.md` sections, `telling.md`, both ledger checker modules and `dxb-team3`.

Searched `package.json`, the real ledger, referenced cases and Linux manuals. Read relevant approval entries fully.

No files changed. Tool source and tests excluded. Runtime and crash behavior remain unverified.
