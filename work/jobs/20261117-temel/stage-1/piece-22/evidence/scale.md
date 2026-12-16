# Piece 22 — what the desk's doors cost (bench, 2026-12-16)

The true doors, PostgreSQL 17.6, one session as `os_engine`, each call ten times and rolled back; median in ms. Whole tables:
`scale-1.table` (the code as it was audited, 7e029fca), `scale-2.table` (after the audit); the script `scale.test.ts.txt`, run by
`../scale-run.sh`. *Small*: 400 entries, 100 open items in force. *Large*: 200,000 entries, 20,000 open items in force, a plan replaced
5,000 times whose first version the spec names as an input, 500 needed parts, 200 notes of a check.

| Call | small | large, as audited | large, after |
|---|---|---|---|
| slice of the owner, 24,000 | 2.7 | 521 | 251 |
| slice of the owner, 400,000 | 6.1 | 483 | 259 |
| slice of a check, 24,000 | 2.3 | 1.9 | 3.5 (now with its own 200 notes) |
| a page of `decision`, `plan`, `result`, `check_note`, `all` | 1.3 to 1.7 | 1.3 to 2.2 | 1.3 to 2.3 |
| the page of `input`, behind 5,000 replacements | 1.3 | 6.4 | 6.5 |
| the first page of `open_item`, behind 175,000 replaced ones | 1.6 | 79 | 106 |
| one entry opened; a write | 0.7 to 0.9 | 0.6 to 0.7 | 0.6 to 0.7 |
| temporary files, one owner's slice | 0 | about 350 MB | about 39 MB |

**What it says.** Only the owner's slice grows with the open items in force, for it counts and orders all of them to say how
many were left out; no other worker's does. A quarter of a second with the job's row held, at twenty thousand items that nobody has
settled: accepted. No index is added — nothing here shows the need of one. The temporary-file figures are the instance's counter divided by the
thirty slices of the owner.
**Not measured:** competing sessions on the large desk; a generic plan forced; the company's own machine.
