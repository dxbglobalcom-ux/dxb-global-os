# The fourth guard: a command that would destroy uncommitted work is stopped

2026-12-21 · ordinary piece · contract and code: the lead (Opus 5.6) · tests: GPT-6.3 Astra, from this page alone, before it sees code · audit: GPT-6.2 Sol

## Why

Several sessions work in one tree at the same time. `git reset --hard`, `git checkout -- .` and `git clean -fd` were given to the
two existing Bash guards on 2026-12-21 (fed to the hook, not run): all three passed. Any one of them erases what a neighbouring
session has written and not yet committed, and git keeps no copy. In the last 30 days of session records the destructive forms were rare
(a few `checkout -- <paths>` and `checkout <commit> -- <paths>`); `restore --staged` (27) and `worktree remove --force` on a session's own
throwaway worktree (14) were ordinary work and must stay free.

Ready ones looked at: Claude Code's own `permissions.deny` patterns (the guide of 2026-12-16). They match the text of a command, so they
would stop harmless uses and a throwaway repository alike, and they miss other spellings. Not taken.

## The rule

The guard does not judge a command by its name. It asks git whether something would really be lost, and refuses only then.
It is a third shape inside `dxb-command-gate.py` (PreToolUse, Bash): exit 2 with a reason on stderr refuses; exit 0 with no output passes.

**R1 Shared tree.** Only the main working tree of a repository is guarded. A linked worktree (`git worktree add`), and any repository whose top
directory is under `/tmp` or `/var/tmp`, is a session's own and passes. No repository, or a bare one: passes.

**R2 Which directory.** The event's `cwd`; changed by a plain `cd DIR` earlier in the same command line and by `git -C DIR` (repeated `-C` add up).
A variable assigned a literal value earlier in the same command line is resolved (`R="/a b"; git -C "$R" …`, `export R=…`), and `$HOME`.
A directory that cannot be resolved (`$(mktemp -d)`, an unknown variable), or `--git-dir` / `--work-tree`: passes.

**R3 What would be lost.**

| Command | Lost when this is not empty |
|---|---|
| `checkout -- P`, `checkout P` (P is not a branch or commit), `checkout .`, `restore P`, `restore -W P`, `restore -s TREE P` (the staged version stays) | content of tracked files under P that differs from the index |
| `checkout TREE -- P`, `checkout TREE P` | content of tracked files under P that differs from HEAD, staged or not; a file TREE does not hold is left alone by git and is not counted (unless `--no-overlay`) |
| `restore -S -W P` (also `-SW`), with or without `-s TREE` | content of tracked files under P that differs from HEAD, staged or not |
| `reset --hard [COMMIT]`, `checkout -f [BRANCH]`, `switch -f`, `switch --discard-changes` | any tracked file's content, or a newly added file, that differs from HEAD, in the whole repository |
| `rm -f P` without `--cached` | as the line above it for `restore -S -W` |
| `clean -f [-d] [-x or -X] [P]` | untracked files the command would delete: untracked directories only with `-d` or a pathspec, ignored files only with `-x` / `-X` |
| `stash drop`, `stash clear` | any stash entry |

A file that is only deleted in the working tree has no content to lose: bringing it back passes.
A path that is a variable that cannot be resolved, a brace list, or `--pathspec-from-file`, stands for the whole tree.
Long options count in every unambiguous abbreviation git accepts (`--har`, `--forc`); short ones in a bundle (`-qf`, `-fdx`).

**R4 What always passes.** Switching branches without force (`checkout main`, `checkout -b x`, `switch x`; git itself refuses there), `restore --staged P`,
`reset` without `--hard`, `clean -n` (also with `-f`) and `clean` without force, `stash`, `stash push`, `stash pop`, `stash apply`, `stash list`, `worktree remove`,
`rm --cached`, `-p` / `--patch`, any read command; the same words as data (an echo, a commit message, a heredoc body, a grep pattern); a script file that is run.

**R5 The reason** is at most three lines: the command, how many files and the first few by name, and a rewrite that reaches the same end without loss:
- paths: `git stash push -m '<why>' -- <paths>` (same clean files, the content stays retrievable), and "if the change is not yours, leave it";
- whole tree: commit or stash your own paths by name, or work in your own worktree (`git worktree add`);
- clean: `git clean -n` to look, then `rm` the literal paths that are yours;
- stash: leave the entry.

**R6 Wrapped and nested** commands are read as the guard already reads them for `rm` (`sudo`, `env`, `timeout`, `bash -c`, `eval`, `$(…)`, after `&&`, `;`, a newline).

**R7 Fail open, and quickly.** Any error, a git that does not answer within 3 seconds in total, or a line bash cannot parse: passes. The guard changes nothing:
no index refresh, no lock file, no command that writes. A command without the word `git` costs no git call. The two existing shapes keep their behaviour.

The two lines on `restore -s TREE` and on a file TREE does not hold were corrected on 2026-12-21 from the test author's measurement with real git.

## Known and left out, on purpose

Overwriting by other means (`>`, `cp`, an editor, `git show X:f > f`), `git read-tree -u`, `checkout-index -f`, `reset --merge`, aliases, `xargs git …`, commands inside a script file;
an untracked file overwritten by `checkout TREE -- P`; branches and pushes (the commits stay reachable).
