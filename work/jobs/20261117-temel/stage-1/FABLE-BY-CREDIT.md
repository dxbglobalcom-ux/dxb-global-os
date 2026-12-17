# Fable by the API credit — the command

**State, 2026-12-17, 20:00: USABLE.** The key is in place, the command's tests pass (53 of 53), and Fable 5.2 has written
a file and run commands by it. The Console's billing page went from $199.95 to $199.19 over the trials, so the credit
pays for this road. No payment method is on file there, so nothing can be charged beyond it.

**The credit ends on 2026-12-22 at 18:18** (the Console's billing page); what is not spent by then is lost.

**How long (his word, 2026-12-17):** Fable's background work is paid from the credit, after Saturday's reset too, until it
is spent or ends. Then Fable goes on by the normal subscription, not by this command; nothing is bought.
<!-- CEO-OK: fable-by-the-credit-until-it-is-spent-then-the-subscription-2026-12-17 -->

His word: `ceo/ceo-approvals.json`, `astra-leads-the-foundation-until-fables-week-resets-fable-by-the-credit-2026-12-17`.

## Use

    "/home/dxb/DxB Global OS/tools/scripts/ops/dxb-fable-credit" run --brief FILE --effort high --budget 10

- `--effort` low, medium, high or xhigh. `--budget` is the most the run may spend, in dollars (default 10; Claude Code
  can pass it a little). `--out FILE` is where the answer goes (default `<brief>.fable.md`; an existing file is refused).
- `--read-only` gives reading tools alone. `--resume SESSION` sends a second brief to the same worker.
  `--timeout` is in seconds (default 5400).
- One JSON line comes back: `ok`, `cost_usd`, `session`, `models`, `out`, `reason`. Exit 0 done, 1 failed, 2 refused
  before any spending.
- `status` shows the count. Every run is a line in `~/.local/share/dxb/fable-credit/ledger.jsonl`.

## What the caller must know

- The worker knows only the brief: it gets neither the project's instruction file nor the memory. Name the files to
  read, the paths it may write, and the tests to run.
- It writes in this same tree and does not commit (denied, with push, stash, reset, checkout and switch). The caller
  measures what comes back and commits it.
- `~/.config/dxb`, the subscription's sign-in and the count are closed to it by permission rules, not by a wall; a test
  that needs a value from there is run by the caller. In its shells a variable that looks like a credential is removed,
  a `DATABASE_URL` with a password too, and host processes cannot be seen or stopped.
- A credit worker [verified a throwaway database and its cleanup](credit-bench/RESULT.md) on a bench the lead started
  and removed. The worker's own Vitest setup could not reach the Docker socket, so the selected case never ran.
- In its shells `git status` can show `.bashrc` and the like: placeholders of its sandbox, not files in the tree.
- It has no subscription sign-in: with a wrong key it stopped and did not fall back (measured 2026-12-17).
- The command needs the network and writes under `~/.local/share/dxb`; a caller's own sandbox must allow both.
- The count is Claude Code's estimate; it stood at $1.04 when the Console showed $0.76 gone. The Console is the truth.
