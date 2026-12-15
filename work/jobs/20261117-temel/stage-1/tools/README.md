# move-texts.py — the mechanical lines a chain file moves in `foundation/tests/`

`python3 move-texts.py --from REV [--root DIR] [--write | --check]`. `REV` is the revision the tests were last true for;
its `db/` and `foundation/tests/` are read with `git archive` from `--root` (or from this repository when `--root` is a copy).
The default is a dry run: each change as `<class> file:line old -> new`, then every `BY HAND` place with its reason, then
`MOVES … BY_HAND … UNSETTLED …`. `--write` writes, and a second run changes nothing. `--check` exits 1 when anything would move
or a spelled value fits no rule (`UNSETTLED`). Python 3, standard library only. It writes nothing outside `foundation/tests/`.

**What it moves.** A: every `applied=` `standing=` `functions=` `reference=` that a file's registered runs fix (`RUNS`, read
from each case: fresh, again, over a fixed root, a fixture root, fixed). B: `SNAPSHOT_EQUAL lines=` and `OUTSIDE_EQUAL lines=`,
equal to the real snapshot's and the real outside text's own lines. C: the fixture files' ledger positions, in the three
snapshot texts and in the cases. D: each real schema file's ledger line, with its position and SHA-256. E: each db function's
body, comment and argument lines in each text that carries it; on a changed signature, its other lines carried over when its
header and grants did not change. R: every vocabulary's rows. Each text derivation first rebuilds the texts at `REV` from the
files at `REV`. If it does not give them back byte for byte, nothing of that kind moves.

**What it does not move (it lists them under `BY HAND`).** The catalogue's lines of new tables, columns, constraints,
indexes, triggers, policies and grants. The `function`, `function-setting` and `grant` lines of a new function. A function
whose argument types are not text, uuid, jsonb or bool. The hand lists: `REAL_SCHEMA_FILES`, `REAL_FUNCTION_FILES`,
`REAL_REFERENCE_FILES`, `THE_WORDS`, the auditor's lists and plant, the keepers, the house-form, definer and signature
spellings. The rows texts and sequence counts. Counts spelled as words, which are listed only beside the noun they count.
A spelling in a file with no registered runs. B follows the real snapshot as it stands: run it again after the hand's lines
are in.

**A new case that spells a count** gets a line in `RUNS`; until then the script names it and does not move it.
