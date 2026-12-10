# Trial 2 — 0012 and 0013 after the contract's blind pass, on fresh bench instances (2026-12-09)

Run by a second measuring hand (Opus 5.5 at high) on the files as they stand; nothing in the repository was
changed. The lead put this file together from the hand's report; its outputs are `trial-2-cases.txt` (every case
with its statements, the expectation and the server's whole answer, then the sessions' readings and a compact
table) and `trial-2-snapshot-check.txt`. The road is the first trial's. Three instances, one at a time, each
removed (`INSTANCE_ABSENT` at the end).

- SHA-256: `0012-who-works.sql` 56576b777dcbe5e9a89a2d9f497c7417bff26f8c198e90b473c90a666ff064a9 (5,807 bytes) ·
  `0013-the-menu-and-the-register.sql` 4ee0a9add32d3dc5d44db5dbf457bfc9494424efb7d94071c089593d0a02fe8e (4,244
  bytes) — byte-equal to the two `.contract.sql` files.
- **The change over rows that stand:** the chain to file 11 (`CHAIN_GREEN applied=11 standing=11 functions=4
  reference=3`), `LOGINS_SET logins=4`, `CEO_BOUND`, a second human's row with a sign-in written and committed, the
  rows' text taken; then `CHAIN_GREEN applied=2 standing=13 functions=4 reference=3` and `ROWS_KEPT rows=11
  sequences=0`. The rows' text before and after differs only by `"agent_id": null` on each principals' line. His
  own session is then answered `200 true` at `rpc/fn_is_ceo`; the anonymous key `401 42501`.
- **The first red twin — a rule a standing row breaks** (`0012` asking an agent of a service's row):
  `FAILED 0012-who-works.sql check constraint "principals_stands_for_check" of relation "principals" is violated by
  some row`, `CHAIN_RED file-failed applied=0` (exit 1; the server's code, read apart, `23514`). After it: the
  ledger holds positions 0 to 11 and no row for `0012`; none of the ten tables stands; `os.principals` has no
  `agent_id` and its rule in the form of `0008`; `ROWS_KEPT rows=11 sequences=0`; `SNAPSHOT_EQUAL lines=1018`
  against the committed text. The true files then go up over it (`applied=2 standing=13`, `ROWS_KEPT`), to a
  snapshot byte-equal to the first instance's.
- **The second red twin — the rewritten check added `not valid`:** `CHAIN_GREEN applied=2 standing=13`, and the
  snapshot is red against the true one (`SNAPSHOT_RED expected_only=2 database_only=2`): the constraint's line
  reads `validated f … NOT VALID`, and the ledger's line carries the other file's hash.
- **The texts:** `SNAPSHOT_RED expected_only=1 database_only=225` — the one line lost is
  `principals_stands_for_check` in its earlier form; the 225: column 41, comment 10, constraint 58 (c 24, f 10,
  p 10, u 14), grant 80, index 24, ledger 2, relation 10; no `reference` line. `SEPARATION_EQUAL lines=238`. No
  form is new to the committed texts: `tier` prints `type integer not-null f`.
- **216 cases: 213 as the contract says, none otherwise, three readings.** Every refusal at its own constraint
  or index, each named. The statements the blind pass asked to be run: a tool whose reach is the machine turned
  `door` together with its grant rows in one statement — accepted; a walled seat role that holds only door tools
  turned `unwalled` together with its grant rows — accepted; the same where it holds a tool whose reach is the
  machine — refused, `23514 seat_role_tools_wall_check`; the tool so turned then given to an unwalled seat role —
  accepted (the known limit); an agent's principal turned into a human's, and re-pointed to another agent — each
  accepted (known limits); a model turned `active` with no tier, and an active model's tier emptied — each refused,
  `23514 models_active_check`; one path twice, under one job type and under two — `23505 books_path_key`.
- **No session is answered an agent's row** (with an agent's principal committed, then removed): `os_engine`,
  `os_executor` and `os_intake` are each answered their own seeded row; `os_reader` is refused at the schema
  (`42501`); **the installer itself is refused the function** (`42501 permission denied for function fn_actor` —
  it is a member of `os_owner` without INHERIT and holds no EXECUTE), and under `set local role os_owner` is
  answered nobody.
- `os_owner` alone holds a privilege on each of the ten tables and on `os.principals`, read from the catalogue.
- Not made in this trial: a clean build straight to file 13 — the first trial made it (`applied=13 standing=13`)
  on the files' earlier form, and here the build over rows and the twin's retry gave byte-equal snapshots.
