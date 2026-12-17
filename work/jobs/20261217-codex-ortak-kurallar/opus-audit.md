**Verdict:** Yes, for ordinary and explicit-path commits: a shared rule cannot be committed without its matching Codex copy. No A findings. Three B findings affect repair and other writers' work, and one C leaves a gap through merges. I traced the code by reading and ran nothing; `checks.raw` shows 286/286 passing, 16 of them for this guard.

## A: block
None.
- **Snapshot:** the guard reads index blobs and keeps Git's temporary index (`check-staged-mirror.py:25-27, 41`). The `--only` case is tested (`staged-mirror.test.ts:107`).
- **Edits:** staged, locally edited, untracked and symlinked copies are left alone (tests at 176-220).
- **Unrelated commits:** they never start the guard (test at 83).

## B: fix now

**B1. One unfinished source edit disables every repair**
- **Where:** `check-staged-mirror.py:157-159, 173`
- **Scenario:** Writer X has an uncommitted edit in door `other`. Y commits only door `example`. Y's stale copy is reported "check manually" and not repaired. Running the generator by hand would pull in X's unfinished text and replace all of `.agents/skills` (`sync-codex-mirror.sh:119`).
- **Evidence:** `not dirty` covers all sources, although `expected` comes only from the staged snapshot. Line 158 also lacks `--exclude-standard`, so an ignored file such as `.swp` has the same effect. No test covers a dirty unrelated source.
- **Correction:** Skip only the copies whose own source is dirty, and exclude ignored files. Add a two-door test.

**B2. Deleting or renaming a door leaves an empty folder that fails the official check**
- **Where:** `check-staged-mirror.py:122-125`
- **Scenario:** A door is removed. Repair deletes its copied files but leaves `.agents/skills/<old>/`. The commit then passes, but `sync-codex-mirror.sh --check` reports SYNC_STALE.
- **Evidence:** Repair only calls `os.unlink`. The check uses `diff -rq` (`sync-codex-mirror.sh:100-103`), which reports a folder found on one side only. The test at 169-174 checks only the file.
- **Correction:** Remove empty parent folders up to `.agents/skills`, and assert that `--check` passes.

**B3. Another writer's generator edit blocks correct commits**
- **Where:** `check-staged-mirror.py:94-97`
- **Scenario:** X has an uncommitted generator edit. Y commits a correctly matched source and copy with `--only`. Y is refused with "match the staged and working copies".
- **Evidence:** The staged generator is already written to the sandbox and run there (98-107), so the working copy does not affect the result.
- **Correction:** Remove the comparison. If the working generator differs, disable repair only, not the check.

## C: preexisting

**C1. Clean merges skip the guard**
- **Where:** `tools/scripts/hooks/` has no `pre-merge-commit`.
- **Scenario:** One branch adds hook `foo.sh`; another adds a door mentioning `.claude/hooks/foo.sh`. Each is correct alone. After an automatic merge, the door's copy should say `.codex/hooks/foo.sh` but does not.
- **Evidence:** Git runs `pre-merge-commit`, not `pre-commit`, for automatic merges. The generator rewrites paths according to which hooks exist (`sync-codex-mirror.sh:43-48`). Every existing gate has this gap.
- **Correction:** Add a `pre-merge-commit` hook that runs the same guard.
