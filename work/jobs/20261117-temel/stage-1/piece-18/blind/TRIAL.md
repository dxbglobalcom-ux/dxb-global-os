# Trial — 0012 and 0013 on fresh bench instances (2026-12-09)

Run by a measuring hand before the contract's blind pass; nothing in the repository was changed.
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


## Every case, with the server's answer

```
D1 [MATCH] a department · immediate: accepted
D2 [MATCH] same slug twice
   exp refused 23505 departments_slug_key | got refused 23505 departments_slug_key
D3a [MATCH] slug "Web"
   exp refused 23514 departments_slug_check | got refused 23514 departments_slug_check
D3b [MATCH] slug "web_studio"
   exp refused 23514 departments_slug_check | got refused 23514 departments_slug_check
D3c [MATCH] slug "-web"
   exp refused 23514 departments_slug_check | got refused 23514 departments_slug_check
D3d [MATCH] slug "web-"
   exp refused 23514 departments_slug_check | got refused 23514 departments_slug_check
D3e [MATCH] slug "web--studio"
   exp refused 23514 departments_slug_check | got refused 23514 departments_slug_check
D3f [MATCH] slug ""
   exp refused 23514 departments_slug_check | got refused 23514 departments_slug_check
D3g [MATCH] slug "a" · immediate: accepted
   exp accepted | got accepted (rows 1)
D3h [MATCH] slug "web-studio-2" · immediate: accepted
   exp accepted | got accepted (rows 1)
D4a [MATCH] name ""
   exp refused 23514 departments_name_check | got refused 23514 departments_name_check
D4b [MATCH] name " Web"
   exp refused 23514 departments_name_check | got refused 23514 departments_name_check
D4c [MATCH] name "Web\t"
   exp refused 23514 departments_name_check | got refused 23514 departments_name_check
D4d [MATCH] name "Web\n"
   exp refused 23514 departments_name_check | got refused 23514 departments_name_check
D4e [MATCH] name "Web Studio Two" (space inside) · immediate: accepted
   exp accepted | got accepted (rows 1)
D5 [MATCH] two departments, one name · immediate: accepted
   exp accepted | got accepted (rows 1)
T1 [MATCH] desk_read false; shell true · immediate: accepted
   exp accepted | got accepted (rows 1)
   exp accepted | got accepted (rows 1)
T2a [MATCH] slug "desk-read"
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2b [MATCH] slug "Desk_read"
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2c [MATCH] slug "_desk"
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2d [MATCH] slug "desk_"
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2e [MATCH] slug "desk__read"
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2f [MATCH] slug "9lives"
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2g [MATCH] slug ""
   exp refused 23514 tools_slug_check | got refused 23514 tools_slug_check
T2h [MATCH] slug "a" · immediate: accepted
   exp accepted | got accepted (rows 1)
T2i [MATCH] slug "desk_read_2" · immediate: accepted
   exp accepted | got accepted (rows 1)
T2j [MATCH] slug "read2" · immediate: accepted
   exp accepted | got accepted (rows 1)
T3 [MATCH] slug twice
   exp refused 23505 tools_slug_key | got refused 23505 tools_slug_key
T4 [MATCH] needs_wall null
   exp refused 23502 | got refused 23502 - column=needs_wall
R1 [MATCH] walled role with a two-line does; a no-shell role · immediate: accepted
R2a [MATCH] wall none
   exp refused 23514 seat_roles_wall_check | got refused 23514 seat_roles_wall_check
R2b [MATCH] wall Walled
   exp refused 23514 seat_roles_wall_check | got refused 23514 seat_roles_wall_check
R2c [MATCH] wall null
   exp refused 23502 | got refused 23502 - column=wall
R3a [MATCH] does empty
   exp refused 23514 seat_roles_does_check | got refused 23514 seat_roles_does_check
R3b [MATCH] does leading newline
   exp refused 23514 seat_roles_does_check | got refused 23514 seat_roles_does_check
R3c [MATCH] does trailing space
   exp refused 23514 seat_roles_does_check | got refused 23514 seat_roles_does_check
R4 [MATCH] slug twice
   exp refused 23505 | got refused 23505 seat_roles_slug_key
G1 [MATCH] walled role + wall tool (walled,true) · immediate: accepted
G2 [MATCH] walled role + door tool (walled,false) · immediate: accepted
   exp accepted | got accepted (rows 1)
G3 [MATCH] no-shell role + door tool (no-shell,false) · immediate: accepted
   exp accepted | got accepted (rows 1)
G4 [MATCH] no-shell + wall tool truthfully (no-shell,true)
   exp refused 23514 seat_role_tools_wall_check | got refused 23514 seat_role_tools_wall_check
G5 [MATCH] no-shell + wall tool, tool's mark lied (no-shell,false)
   exp refused 23503 seat_role_tools_tool_fkey | got refused 23503 seat_role_tools_tool_fkey
G6 [MATCH] no-shell + wall tool, role's wall lied (walled,true)
   exp refused 23503 seat_role_tools_seat_role_fkey | got refused 23503 seat_role_tools_seat_role_fkey
G7 [MATCH] same grant twice
   exp refused 23505 seat_role_tools_pkey | got refused 23505 seat_role_tools_pkey
G8a [MATCH] G1 standing; role turned no-shell
   exp refused 23503 seat_role_tools_seat_role_fkey | got refused 23503 seat_role_tools_seat_role_fkey
G8b [MATCH] G1 standing; tool turned needs_wall false
   exp refused 23503 seat_role_tools_tool_fkey | got refused 23503 seat_role_tools_tool_fkey
G9 [MATCH] only G2 standing; role turned no-shell
   exp accepted | got accepted (rows 1)
   exp refused 23503 seat_role_tools_seat_role_fkey | got refused 23503 seat_role_tools_seat_role_fkey
G9x [MATCH] (extra) only G2 standing; door tool turned needs_wall true
   exp accepted | got accepted (rows 1)
   exp refused 23503 seat_role_tools_tool_fkey | got refused 23503 seat_role_tools_tool_fkey
G9y [MATCH] (extra) role with NO grant turned no-shell · immediate: accepted
   exp accepted | got accepted (rows 1)
G10a [MATCH] delete a granted tool
   exp refused 23503 | got refused 23503 seat_role_tools_tool_fkey
G10b [MATCH] delete a role that has a grant
   exp refused 23503 | got refused 23503 seat_role_tools_seat_role_fkey
G11a [MATCH] grant naming no role
   exp refused 23503 seat_role_tools_seat_role_fkey | got refused 23503 seat_role_tools_seat_role_fkey
G11b [MATCH] grant naming no tool
   exp refused 23503 seat_role_tools_tool_fkey | got refused 23503 seat_role_tools_tool_fkey
G12a [MATCH] seat_role_id null
   exp refused 23502 | got refused 23502 - column=seat_role_id
G12b [MATCH] seat_role_wall null
   exp refused 23502 | got refused 23502 - column=seat_role_wall
G12c [MATCH] tool_id null
   exp refused 23502 | got refused 23502 - column=tool_id
G12d [MATCH] tool_needs_wall null
   exp refused 23502 | got refused 23502 - column=tool_needs_wall
A1 [MATCH] active, suspended, archived · immediate: accepted
   exp accepted | got accepted (rows 1)
   exp accepted | got accepted (rows 1)
A2a [MATCH] status Active
   exp refused 23514 agents_status_check | got refused 23514 agents_status_check
A2b [MATCH] status retired
   exp refused 23514 agents_status_check | got refused 23514 agents_status_check
A2c [MATCH] status null
   exp refused 23502 | got refused 23502 - column=status
A3a [MATCH] role null
   exp refused 23502 | got refused 23502 - column=seat_role_id
A3b [MATCH] department null
   exp refused 23502 | got refused 23502 - column=home_department_id
A3c [MATCH] unknown role
   exp refused 23503 | got refused 23503 agents_seat_role_id_fkey
A3d [MATCH] unknown department
   exp refused 23503 | got refused 23503 agents_home_department_id_fkey
A4a [MATCH] slug twice
   exp refused 23505 agents_slug_key | got refused 23505 agents_slug_key
A4b [MATCH] two agents: one name, one role, one department · immediate: accepted
   exp accepted | got accepted (rows 1)
A5 [MATCH] probe os.probe_parts (agent_id, seat_role_id) -> agents (id, seat_role_id)
   exp accepted | got accepted (rows 1)
   exp accepted | got accepted (rows null)
   exp accepted | got accepted (rows 1)
   exp refused 23503 | got refused 23503 probe_parts_agent_id_seat_role_id_fkey
   exp accepted | got accepted (rows 1)
   exp refused 23503 | got refused 23503 probe_parts_agent_id_seat_role_id_fkey
   exp accepted | got accepted (rows 1)
A5z [RECORD] after A5's rollback · immediate: accepted
   exp record | got accepted (rows 1) [{"probe_parts":null}]
P0 [RECORD] the seeded rows · immediate: accepted
   exp record | got accepted (rows 5) [{"id":"00000000-0000-4000-8000-000000000001","kind":"human","login":null,"sign_in":"<bound>","is_ceo":true,"agent_id":null},{"id":"00000000-0000-4000-8000-000000000011","kind":"service","login":"os_engine","sign_in":null,"is_ceo":false,"agent_id":null},{"id":"00000000-0000-4000-8000-000000000012","kind":"service","login":"os_executor","sign_in":null,"is_ceo":false,"agent_id":null},{"id":"00000000-0000-4000-8000-000000000013","kind":"service","login":"os_intake","sign_in":null,"is_ceo":false,"agent_id":null},{"id":"00000000-0000-4000-8000-000000000014","kind":"service","login":"os_reader","sign_in":null,"is_ceo":false,"agent_id":null}]
P1 [MATCH] agent principal · immediate: accepted
   exp accepted | got accepted (rows 1)
P2a [MATCH] agent, no agent_id
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P2b [MATCH] agent with a login
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P2c [MATCH] agent with a sign_in
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P3 [MATCH] agent naming no agent
   exp refused 23503 principals_agent_id_fkey | got refused 23503 principals_agent_id_fkey
P4 [MATCH] second principal for one agent
   exp accepted | got accepted (rows 1)
   exp refused 23505 principals_agent_id_key | got refused 23505 principals_agent_id_key
P5a [MATCH] service with agent_id
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P5b [MATCH] human with agent_id
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P6a [MATCH] external with nothing
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P6b [MATCH] external with agent_id
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P7a [MATCH] CEO's row given agent_id
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P7b [MATCH] os_engine's row given agent_id
   exp refused 23514 principals_stands_for_check | got refused 23514 principals_stands_for_check
P8 [MATCH] delete an agent a principal stands for
   exp accepted | got accepted (rows 1)
   exp refused 23503 principals_agent_id_fkey | got refused 23503 principals_agent_id_fkey
P9 [MATCH] is_ceo on an agent's principal
   exp refused 23514 principals_ceo_check | got refused 23514 principals_ceo_check
J1 [MATCH] a type · immediate: accepted
J2 [MATCH] a second type, same owner · immediate: accepted
   exp accepted | got accepted (rows 1)
J3a [MATCH] owner null
   exp refused 23502 | got refused 23502 - column=owner_seat_role_id
J3b [MATCH] unknown owner
   exp refused 23503 | got refused 23503 job_types_owner_seat_role_id_fkey
J4a [MATCH] slug twice
   exp refused 23505 | got refused 23505 job_types_slug_key
J4b [MATCH] slug "Web"
   exp refused 23514 job_types_slug_check | got refused 23514 job_types_slug_check
J4c [MATCH] slug "web_studio"
   exp refused 23514 job_types_slug_check | got refused 23514 job_types_slug_check
J4d [MATCH] slug "-web"
   exp refused 23514 job_types_slug_check | got refused 23514 job_types_slug_check
J4e [MATCH] slug "web-"
   exp refused 23514 job_types_slug_check | got refused 23514 job_types_slug_check
J4f [MATCH] slug "web--studio"
   exp refused 23514 job_types_slug_check | got refused 23514 job_types_slug_check
J4g [MATCH] slug ""
   exp refused 23514 job_types_slug_check | got refused 23514 job_types_slug_check
J4h [MATCH] slug "a" · immediate: accepted
   exp accepted | got accepted (rows 1)
J4i [MATCH] slug "web-studio-2" · immediate: accepted
   exp accepted | got accepted (rows 1)
J5ena [MATCH] name_en ""
   exp refused 23514 job_types_name_en_check | got refused 23514 job_types_name_en_check
J5tra [MATCH] name_tr ""
   exp refused 23514 job_types_name_tr_check | got refused 23514 job_types_name_tr_check
J5enb [MATCH] name_en " Site"
   exp refused 23514 job_types_name_en_check | got refused 23514 job_types_name_en_check
J5trb [MATCH] name_tr " Site"
   exp refused 23514 job_types_name_tr_check | got refused 23514 job_types_name_tr_check
J5enc [MATCH] name_en "Site "
   exp refused 23514 job_types_name_en_check | got refused 23514 job_types_name_en_check
J5trc [MATCH] name_tr "Site "
   exp refused 23514 job_types_name_tr_check | got refused 23514 job_types_name_tr_check
J5end [MATCH] name_en "Site\n"
   exp refused 23514 job_types_name_en_check | got refused 23514 job_types_name_en_check
J5trd [MATCH] name_tr "Site\n"
   exp refused 23514 job_types_name_tr_check | got refused 23514 job_types_name_tr_check
J5en-null [MATCH] name_en null
   exp refused 23502 | got refused 23502 - column=name_en
J5tr-null [MATCH] name_tr null
   exp refused 23502 | got refused 23502 - column=name_tr
J6 [MATCH] delete a role that owns a type
   exp refused 23503 | got refused 23503 job_types_owner_seat_role_id_fkey
B1 [MATCH] v1 and v2 of one type · immediate: accepted
   exp accepted | got accepted (rows 1)
B2a [MATCH] v1 twice for one type
   exp refused 23505 books_job_type_version_key | got refused 23505 books_job_type_version_key
B2b [MATCH] v1 for another type · immediate: accepted
   exp accepted | got accepted (rows 1)
B3a [MATCH] version 0
   exp refused 23514 books_version_check | got refused 23514 books_version_check
B3b [MATCH] version -1
   exp refused 23514 books_version_check | got refused 23514 books_version_check
B3c [MATCH] version null
   exp refused 23502 | got refused 23502 - column=version
B4a [MATCH] hash 63 hex
   exp refused 23514 books_hash_check | got refused 23514 books_hash_check
B4b [MATCH] hash 65 hex
   exp refused 23514 books_hash_check | got refused 23514 books_hash_check
B4c [MATCH] hash uppercase hex
   exp refused 23514 books_hash_check | got refused 23514 books_hash_check
B4d [MATCH] hash 64 hex + newline
   exp refused 23514 books_hash_check | got refused 23514 books_hash_check
B4e [MATCH] hash null
   exp refused 23502 | got refused 23502 - column=hash
B5-a [MATCH] path "/abs/path"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-b [MATCH] path "a b.md"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-c [MATCH] path "../x"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-d [MATCH] path "a/../b"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-e [MATCH] path "a/./b"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-f [MATCH] path "./a"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-g [MATCH] path "a/.."
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-h [MATCH] path ".."
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-i [MATCH] path ""
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-j [MATCH] path "a/b.md\n"
   exp refused 23514 books_path_check | got refused 23514 books_path_check
B5-k [MATCH] path "a" · immediate: accepted
   exp accepted | got accepted (rows 1)
B5-l [MATCH] path "a/b.md" · immediate: accepted
   exp accepted | got accepted (rows 1)
B5-m [MATCH] path "a/..b/c" · immediate: accepted
   exp accepted | got accepted (rows 1)
B5-n [MATCH] path "a/b../c" · immediate: accepted
   exp accepted | got accepted (rows 1)
B5-o [MATCH] path "a/.hidden" · immediate: accepted
   exp accepted | got accepted (rows 1)
B5x1 [RECORD] (extra, recorded) path "a/" · immediate: accepted
   exp record | got accepted (rows 1)
B5x2 [RECORD] (extra, recorded) path "a//b" · immediate: accepted
   exp record | got accepted (rows 1)
B5x3 [RECORD] (extra, recorded) path "."
   exp record | got refused 23514 books_path_check
B5x4 [RECORD] (extra, recorded) path ".hidden" · immediate: accepted
   exp record | got accepted (rows 1)
B5x5 [RECORD] (extra, recorded) path "a/."
   exp record | got refused 23514 books_path_check
B5x6 [RECORD] (extra, recorded) path "a\\b" · immediate: accepted
   exp record | got accepted (rows 1)
B5x7 [RECORD] (extra, recorded) path "a/b/" · immediate: accepted
   exp record | got accepted (rows 1)
B6 [MATCH] probe os.probe_jobs (book_id, job_type_id) -> books (id, job_type_id)
   exp accepted | got accepted (rows 1)
   exp accepted | got accepted (rows null)
   exp accepted | got accepted (rows 1)
   exp refused 23503 | got refused 23503 probe_jobs_book_id_job_type_id_fkey
   exp accepted | got accepted (rows 1)
   exp refused 23503 | got refused 23503 probe_jobs_book_id_job_type_id_fkey
B6z [RECORD] after B6's rollback · immediate: accepted
   exp record | got accepted (rows 1) [{"probe_jobs":null}]
B7 [MATCH] delete a job type that has a book
   exp refused 23503 | got refused 23503 books_job_type_id_fkey
N1a [MATCH] a book names a tool · immediate: accepted
N1b [MATCH] twice
   exp refused 23505 book_tools_pkey | got refused 23505 book_tools_pkey
N1c [MATCH] unknown book
   exp refused 23503 | got refused 23503 book_tools_book_id_fkey
N1d [MATCH] unknown tool
   exp refused 23503 | got refused 23503 book_tools_tool_id_fkey
N1e [MATCH] delete a tool a book names
   exp refused 23503 | got refused 23503 book_tools_tool_id_fkey
M1a [MATCH] a maker · immediate: accepted
M1b [MATCH] maker slug twice
   exp refused 23505 | got refused 23505 model_makers_slug_key
M1c [MATCH] maker slug "Anthropic"
   exp refused 23514 model_makers_slug_check | got refused 23514 model_makers_slug_check
M1d [MATCH] maker slug "open_ai"
   exp refused 23514 model_makers_slug_check | got refused 23514 model_makers_slug_check
M2a [MATCH] claude-fable-5-2 testing tier 3 · immediate: accepted
   exp accepted | got accepted (rows 1)
M2b [MATCH] maker_ref gpt-6.2 · immediate: accepted
   exp accepted | got accepted (rows 1)
M2c [MATCH] maker_ref GPT-6 · immediate: accepted
   exp accepted | got accepted (rows 1)
M2d [MATCH] maker_ref a/b:c · immediate: accepted
   exp accepted | got accepted (rows 1)
M3a [MATCH] maker_ref twice under one maker
   exp accepted | got accepted (rows 1)
   exp refused 23505 models_maker_ref_key | got refused 23505 models_maker_ref_key
M3b [MATCH] same maker_ref under another maker · immediate: accepted
   exp accepted | got accepted (rows 1)
   exp accepted | got accepted (rows 1)
   exp accepted | got accepted (rows 1)
M4a [MATCH] maker_ref ""
   exp refused 23514 models_ref_check | got refused 23514 models_ref_check
M4b [MATCH] maker_ref "a b"
   exp refused 23514 models_ref_check | got refused 23514 models_ref_check
M4c [MATCH] maker_ref "a\tb"
   exp refused 23514 models_ref_check | got refused 23514 models_ref_check
M4d [MATCH] maker_ref "gpt-6\n"
   exp refused 23514 models_ref_check | got refused 23514 models_ref_check
M4e [MATCH] maker_ref null
   exp refused 23502 | got refused 23502 - column=maker_ref
M5a [MATCH] status testing · immediate: accepted
   exp accepted | got accepted (rows 1)
M5b [MATCH] status active · immediate: accepted
   exp accepted | got accepted (rows 1)
M5c [MATCH] status banned · immediate: accepted
   exp accepted | got accepted (rows 1)
M5d [MATCH] status retired · immediate: accepted
   exp accepted | got accepted (rows 1)
M5e [MATCH] status Active
   exp refused 23514 models_status_check | got refused 23514 models_status_check
M5f [MATCH] status stub
   exp refused 23514 models_status_check | got refused 23514 models_status_check
M5g [MATCH] status null
   exp refused 23502 | got refused 23502 - column=status
M6a [MATCH] tier 0
   exp refused 23514 models_tier_check | got refused 23514 models_tier_check
M6b [MATCH] tier -1
   exp refused 23514 models_tier_check | got refused 23514 models_tier_check
M6c [MATCH] tier 32768
   exp refused 22003 | got refused 22003 -
M6d [MATCH] tier 1 · immediate: accepted
   exp accepted | got accepted (rows 1)
M6e [MATCH] tier 32767 · immediate: accepted
   exp accepted | got accepted (rows 1)
M6f [MATCH] tier null
   exp refused 23502 | got refused 23502 - column=tier
M7a [MATCH] unknown maker
   exp refused 23503 | got refused 23503 models_maker_id_fkey
M7b [MATCH] delete a maker that has a model
   exp accepted | got accepted (rows 1)
   exp refused 23503 | got refused 23503 models_maker_id_fkey
setup steps hidden (all accepted): 386
SETUP: insert into os.departments (id, slug, name) values ('10000000-0000-4000-8000-000000000001', 'web-studio', 'Web Studio')
SETUP: insert into os.tools (id, slug, needs_wall) values ('20000000-0000-4000-8000-000000000001', 'shell', true), ('20000000-0000-4000-8000-000000000002', 'desk_read', false)
SETUP: insert into os.seat_roles (id, slug, name, does, wall) values ('30000000-0000-4000-8000-000000000001', 'web-master', 'Web Master', E'Builds one-page sites.\nHands them over.', 'walled')
SETUP: insert into os.seat_roles (id, slug, name, does, wall) values ('30000000-0000-4000-8000-000000000002', 'writer', 'Writer', 'Writes copy.', 'no-shell')
SETUP: insert into os.seat_role_tools (seat_role_id, seat_role_wall, tool_id, tool_needs_wall) values ('30000000-0000-4000-8000-000000000001', 'walled', '20000000-0000-4000-8000-000000000001', true)
SETUP: insert into os.agents (id, slug, name, seat_role_id, home_department_id, status) values ('40000000-0000-4000-8000-000000000001', 'web-master-1', 'Web Master One', '30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'active')
SETUP: insert into os.job_types (id, slug, name_en, name_tr, owner_seat_role_id) values ('60000000-0000-4000-8000-000000000001', 'one-page-site', 'One-page site', 'Tek sayfalık site', '30000000-0000-4000-8000-000000000001')
SETUP: insert into os.job_types (id, slug, name_en, name_tr, owner_seat_role_id) values ('60000000-0000-4000-8000-000000000002', 'logo', 'Logo', 'Logo', '30000000-0000-4000-8000-000000000002')
SETUP: insert into os.books (id, job_type_id, version, path, hash) values ('70000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', 1, 'offices/web-studio/books/one-page-site/v1.md', '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef')
SETUP: insert into os.book_tools (book_id, tool_id) values ('70000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001')
SETUP: insert into os.model_makers (id, slug) values ('80000000-0000-4000-8000-000000000001', 'anthropic')
```
