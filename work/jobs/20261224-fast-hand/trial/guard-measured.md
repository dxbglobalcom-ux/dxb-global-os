# The guard: measured on the hidden desktop

2026-12-24, 08:11 to 08:28, by the master of the piece. Hidden GNOME desktop behind `bwrap`, 3440x1440, real hand, the tests' fake brain unless said. Repeat with
`hidden-desktop/guard-checks.py stopped held unguarded others load`. Text: 94 letters into the text editor. "Unasked" = letters that came although nobody asked for them,
always the last letter again. After each freeze one plain `z` was pressed by another session: it arrived as `z`, once, every time, so nothing was still down.

## Frozen runs, all ended, 17 of 17

| How it was frozen | Runs | Freeze to the end of the process | Unasked letters | Ended because |
|---|---|---|---|---|
| SIGSTOP, a key was down | 3 | 1.3, 1.2, 1.3 s | 25, 25, 26 | the letter did not come up within 1 s |
| SIGSTOP, no key was down | 5 | 3.2, 3.1, 3.2, 3.1, 3.2 s | 0 | no sign of life for 3 s |
| interpreter held for good while `u` was down (as in the freeze of the trial) | 3 | 1.2, 1.3, 1.3 s | 25, 26, 26 | the letter did not come up |
| the same with ctrl down for a paste | 1 | 3.2 s | 0 | no sign of life |
| the same with a second key down while `hold shift` held | 1 | 1.3 s | not counted (`right`) | the key did not come up |
| the same with the mouse button down (a drag) | 1 | 3.1 s | 0, no selection dragged on afterwards | no sign of life |
| **without a guard**, then `stop` 1 s after the freeze | 3 | 6.1 s each, so 5.1 s after `stop`, exit 0 | 0, 187, 188 | `stop` |

Every one: exit status -10 (138 in a shell), the last two log lines `error` `frozen` and `end` `frozen`, no guard left. With the guard the stack file had 8 threads each time
and named the line in which the hand stood. Without a guard the run is not armed, so there is no stack file.

An example of the last two lines (shortened):

    {"ev": "error", "code": "frozen", "message": "the run stood still and was ended from outside: u was put down and did not come up in time (0.2 s over);
      the last sign of life came 1.3 s ago", "stacks": ".../logs/20261224-082326-489435.stacks"}
    {"ev": "end", "outcome": "frozen", "exit_code": 138, "message": "the run stood still ...", ...}

**Why 25 letters and not fewer.** The desktop waits 0.5 s, then repeats a key every 0.03 s. The bound for a key is 1 s, and the guard wants to see it passed on three looks (0.2 to 0.3 s). Before: over four minutes.

## Healthy runs, none ended, 8 of 8

One run: a typed text of 60 letters, Return, `hold shift` over a `wait 4000`, a paste, a click, a drag, a scroll. The text arrived exactly.

| Machine (24 processors) | Runs | Signs of life, longest apart (bound 3 s) | A key down, longest (bound 1 s) | A modifier or button, longest (bound 5 s) |
|---|---|---|---|---|
| idle | 2 | 0.210 s | 0.044 s | 0.579 s |
| 48 busy processes | 2 | 0.265 s | 0.109 s | 0.791 s |
| 192 busy processes | 2 | 0.563 s | 0.289 s | 1.103 s |

Real brain (`gpt-6.1-terra`), `logs/20261224-082353-490332.jsonl` and `...-082412-491294.jsonl`: a text of 67 letters, exit 0 in 9.0 s; a text with a Return, asked about, left open for
40 s (the task was parked meanwhile), then answered yes: exit 0, both lines in the file. One guard during each run, none after.

Not measured: a machine short of memory, the real desktop, a compositor that itself does not answer.
