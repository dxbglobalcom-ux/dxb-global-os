# When an install stops, or somebody changed the skill meanwhile

For step 2 of "On his yes" in `telling.md`. `<live>` is the skill's folder in `.claude/skills`, `<claim>` is `.skill-loop-install-<skill>` beside it.

**Whose shell.** Everything here is run from the session's own shell: there `readlink /proc/self/ns/pid` prints `pid:[4026531836]`. A boxed shell has its own list of processes and sees a living install as `cut off`: no `--restore` is run from it.

**The next command.** The last line of a failure says which version stands live (`old`, `copy`, `mixed`) and ends in `next: install --loop …`. That is what follows `node "$T"`. The loop's path is put in quotes when it holds a space. `--skills`, `--ledger` and the other places are given again exactly as in the first call, when they were given there (else `E_LIVE_ELSEWHERE`). First put right what the first line names.

| It says | What happened | What comes next |
|---|---|---|
| `old`, next `--ledger-id` | the old skill stands, nothing is unfinished | that command |
| `mixed`, next `--ledger-id` | somebody changed the live skill before the install wrote there | their change stays and goes into a new loop |
| `copy`, next `--ledger-id` | another call finished the install meanwhile; the next `install` answers `E_CLOSED` | the row below |
| `E_CLOSED` | the loop is closed | `closed` in `loop.json` names this offer: it is installed, step 3 of `telling.md`. It names none: the loop was ended without an install |
| `E_NOT_INSTALLED` or `E_NOT_CLOSED`, next `--restore` | a step at the end failed; the claim stands | `--restore`, as often as it takes |
| `E_LIVE_MIXED` | files of both sides, or someone's work | *Mixed*, below |
| `E_INSTALLING`, `at work` | an install is running | wait for its end, then the same command |
| `E_INSTALLING`, `cut off` | its process is dead | the `--restore` it names, of the loop it names |
| `E_INSTALLING`, `gone` | another `install` or `--restore` held the claim meanwhile | the same command once more; its answer counts |
| `E_INSTALLING`, `unreadable`; or `E_NO_LOOP` from `--restore` | no command ends it | *By hand*, below |
| `E_NO_CLAIM` | nothing stands unfinished on this skill | `closed` in `loop.json` says whether this loop was installed: then step 3, else `install` |
| nothing: it was killed, the power went | unknown | `--restore` |
| `RESTORED` | the unfinished install is ended, nothing of it stands in the live skill | `install` again |
| `INSTALLED` from `--restore` | the install was finished | step 3; with `SINCE` lines first *Since*, below |

After `RESTORED` the same yes still opens `install`. It checks the live skill again and refuses by name when somebody changed it meanwhile: a claim that was still `staging` is ended without a look at the live folder.

## Mixed

The first line names each path with its state and last the old side's folder. `copy`: the copy's file could not be put back; put right what the line names, then `--restore`. `other` and `missing`:

1. What is named `other` is someone's work. Move it out of `.claude/skills`, to `"$L"/moved/<path>`, and never delete it. A folder exchanged for a link is named itself: move the link.
2. Where the old side has a file at that path, `cp` it back from the folder named last, making the folders it needs. Then `chmod` it to the `mode` this file has in the claim's highest record (`<claim>/claim-<number>.json`, under `files`): `cp` alone gives the bits of the loop's folder, not the live file's. A file the record does not name gets the bits of the one that was moved away.
3. `--restore`. After `RESTORED` what was moved goes back to its place: it is a change made meanwhile, and goes into a new loop.

## Since

Somebody changed the live skill after the install. Their change is not part of it: no mirror is synced and nothing is committed until every named path is settled.

1. `changed` or `added`: move their version to `"$L"/since/<path>`; it is never thrown away. `changed` or `removed`: `cp` the measured file to its place, making the folders it needs, from `"$L"/sides/<token>`, the `new` side of the highest round in `key.json` that has `files`. Then `diff -r -x __pycache__ -x '*.pyc'` of that folder and `<live>` says nothing.
2. Steps 3 to 5 of `telling.md`: so the install's commit holds the measured copy's bytes and nothing else.
3. Their version goes back to its place (what they removed is removed again), the mirror is synced again, and it becomes a commit of its own under its owner's name. He is told.

## By hand

A loop's folder that was only moved is moved back to the path the claim's record gives as `loop`; then `--restore`. Otherwise the session ends it itself:

1. Nothing else is run on that skill until this is done, and `pgrep -af '^[^ ]*node .*loop[.]mjs install'` shows no install at work.
2. Compare `<live>` with its last commit (`git status`, `git diff` on that folder) and, where the loop still has it, with the old side's folder (`old` in `key.json`; when that cannot be read, the one under `sides/` that matches the commit). Where commit and old side differ, the old side counts.
3. Put back what is not someone's work: a file the install wrote gets the old one again (the `old-<number>` files in `<claim>` are old ones too), a page only the install brought is moved out. Someone's work stays.
4. As the last act move `<claim>` out of `.claude/skills` into the loop's folder, or into the folder of all loops when that one is gone; never delete it.
5. Tell him what stood and what was done. He is not asked to look.
