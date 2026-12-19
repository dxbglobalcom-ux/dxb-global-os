# The three excuse notes — the blind audit and what was taken (2026-12-19)

His order: `ceo/ceo-approvals.json`, `three-guards-yes-two-dropped-excuse-notes-fixed-levels-by-quota-2026-12-19`.
First corrections: 71d21aff (tests, locks), 31f78869 (lock tool), 0bfdda19 (wall), a54e7e40 (seat), 11ebd940 (29 locks).
Three auditors read c9fd98d5..11ebd940 at once, blind to each other: GPT-6.2 Sol at xhigh (`SOL.md`),
Fable 5.2 at high (`fable-audit.md`), Opus 5.5 at xhigh (`opus-audit.md`). The writers were Opus 5.5 hands.

## One list, and what was done

| # | Finding (who) | Class | Done |
|---|---|---|---|
| 1 | Wall: a removal that fails at a refused opening is still dropped under a note; the path is released (all three) | A | 501af3e8: `wall.not_cleared` names what was left; the path stays taken until the folder is gone; the notes are gone |
| 2 | Wall: no test has a removal that leaves anything; none raises `still_alive` over `not_started` (all three) | B | ec870326: eight trials, a removal refused before the system is asked; the sign-in case |
| 3 | Wall: the contract's cases and the rows of 33, 39, 40 not amended (Fable, Opus) | B | 501af3e8: decision 3 rewritten, §5, §7 |
| 4 | Lock: imports still missed — a string name over a line continuation, a comment before a path holding an apostrophe, an effect import without a semicolon before another import (Sol, Fable, Opus) | A | ed63e6ef: one pass over the code from each keyword |
| 5 | Lock: paths found wrongly — `let from "…"`, a keyword inside a string — refusing a lock (Sol, Opus) | A | ed63e6ef |
| 6 | Lock: time grows with the square of the text (all three) | B | ed63e6ef: 40,000 lines in 40 ms, was 54 s; a bound in the tests |
| 7 | Lock: the parser test asserted its own helper, not the search (Sol, Fable) | B | ec870326: parsed ⊆ searched on the spelled texts; the tree case shown red on a planted file |
| 8 | Lock, seat: the decisions stood in no contract (Fable) | B | ed63e6ef (piece 2 §4, §10), f24ba160 (piece 12 §4) |
| 9 | Seat: a file gone between its time and its reading answered a count of 0 under a note (Fable, Opus) | B | f24ba160: `absent`; two cases |

After the corrections every lock was made again (d7ff91f9); the proof on a clean copy is in `blind/`.

## Left, older than this work (C) — not changed, for the pieces that own them
- Wall `close()`: a failed removal in its `finally` can mask `wall.still_alive`; `void closing.catch(() => {})`
  leaves a caller that never calls `close()` untold; whether an empty scope still registered with the service
  manager is seen at a refused opening is not measured.
- Wall: the launch's words are cut to 300 bytes before whole sign-in forms are redacted, so a tail of one could
  survive in `wall.not_started` if a launch ever carried it (the probe box is not given the sign-in today).
- Wall, not assigned to anybody in the contract: who takes away a folder a refused opening left; who ends a box
  not seen gone before the engine's next start; what 40 does on `wall.not_cleared`.
- Lock tool, literals still not found: `import /* c */ ("./x.ts")`, `import f = require("./f.ts")`,
  `vi.importActual` / `vi.importMock`, a specifier written with unicode escapes; a `/` after a closing bracket is
  read as division.
- Seat: its test is run by no script and is outside the common typecheck; a `~/.claude/` that does not stand
  answers like an empty one.
- The whole-foundation run (`verify --all`) on the new locks is the night's.
