# Trial — 0012 and 0013 on fresh bench instances (2026-12-09)

Run by a measuring hand (Opus 5.5 at high) before the contract's blind pass; nothing in the repository was changed.
The lead put this file together from the hand's report and its outputs: `trial-cases.txt` (every case with the
server's answer, whole) and `trial-snapshot-check.txt` (the whole difference against the committed snapshot). The
road is piece 17's second trial's: chain roots outside the repository, the installer's session, `set local role
os_owner` in each transaction, each case under a savepoint and rolled back, `set constraints all immediate` at the
end of a case whose steps were all accepted. Three instances, one at a time, each removed (`INSTANCE_ABSENT` at the
end). PostgreSQL 17.6; the database's locale `en_US.UTF-8`.

- SHA-256: `0012-who-works.sql` df3fada415275e13bb78b594526abb556891f9eedf2e0a48d0735ca4186959f2 (5,465 bytes) ·
  `0013-the-menu-and-the-register.sql` 24a53586d1ca0ce00d3cd543a668ab92cc5aa9fdd17af46a9b1f2cd524aabf84 (3,985
  bytes) — byte-equal to the two `.contract.sql` files.
- **Clean build:** `CHAIN_GREEN applied=13 standing=13 functions=4 reference=3`; again `applied=0 standing=13
  functions=4 reference=3`; `LOGINS_SET logins=4`; `CEO_BOUND`.
- **The texts:** `SNAPSHOT_RED expected_only=1 database_only=221`; `SEPARATION_EQUAL lines=238`. The one line the
  committed text loses is `principals_stands_for_check` in its earlier form. The 221: column 41 (one of them
  `os.principals 6 agent_id`), comment 10, constraint 55 (c 22, f 10, p 10, u 13 — the principals' three among
  them), grant 80, index 23, ledger 2, relation 10; no `reference` line. Of the forms: a `boolean` and an `integer`
  column have lines in the committed text already (11 and 43); **`smallint` has none** — it prints
  `column os.models 5 tier type smallint not-null t identity - generated - collation - default -`.
- **The rows' text:** none of the ten tables prints a line while empty. **Each `row os.principals` line gains
  `"agent_id": null` as its last key**, after `"sign_in"`.
- **The first change over rows that stand (twice):** the chain to file 11 (`applied=11 standing=11`), the logins,
  the install step that binds the CEO's row, the rows' text taken; then all thirteen files:
  `CHAIN_GREEN applied=2 standing=13 functions=4 reference=3`, and `ROWS_KEPT rows=10 sequences=0`. The upgraded
  instance's snapshot and separation texts are byte-equal to the clean build's. The server's log during the change
  holds no warning, notice or error (read on the second run; the runner itself shows no notice of the server).
- **Who holds what:** on each of the ten tables and on `os.principals`, `os_owner` alone (eight privileges, the
  default ACL); nothing for the four logins, `authenticated`, `anon`, `service_role`, `authenticator`, PUBLIC. In a
  real session of `os_engine`, `os.fn_actor()` answers its own row and a read of `os.agents`, `os.principals`,
  `os.seat_roles` and `os.models` is refused (`42501`). Read as the installer itself,
  `information_schema.role_table_grants` shows no row at all (it is a member of `os_owner` without INHERIT): a case
  reads the catalogue, not that view.
- **179 cases: 169 as this contract says, none otherwise, 10 readings.** Every refusal at its own constraint. Of
  note: a seat role's wall changed under a grant, and a tool's mark changed under one, are refused by the statement
  itself (the keys are not deferrable) — also where the tool given is a door's; a role with no grant is turned
  freely; a pair's key with an empty agent, or an empty book, is skipped (MATCH SIMPLE), as piece 17 found of its
  own; the CEO's check answers before the one-CEO index.
- **The path's form, as the server holds it** (readings, beyond what the contract asked): `a/`, `a//b`, `a/b/`,
  `.hidden` and `a\b` are taken; `.` and `a/.` are refused with the dotted segments the contract names.
