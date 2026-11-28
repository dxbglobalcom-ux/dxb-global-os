# B85 — stage 0, piece 7: the separation, measured on the foundation's bench — the contract

BUILD.md §6, piece 7. PLAN.md §6, stage 0: "that the two systems' tables, roles, clock and broadcast targets do not
meet, and that a service role of the new one cannot reach the old tables". This piece proves the part of that
sentence that privileges decide — the clock is piece 10's, the broadcast piece 9's — and writes down, as text a test
holds, everything that IS shared. A decision of the lead's is marked **[lead]**; everything in §3 is measured.

## 1. What the piece leaves standing

1. **The separation text** — `separationOf(target)`, read as the snapshot is: every role of the cluster, every
   membership, every privilege that crosses the line between the new side and everything else, who owns across the
   line, and who holds a wholesale power (reads all, writes all, passes row security, signals, may become a new
   role). `pnpm foundation:chain separation [--check <file>]`.
2. **The real text**, written by a test hand before the code:
   `foundation/tests/separation/expected/real.separation.txt` — the one allow-list. A role, a membership, a grant
   or a power nobody wrote there turns the check red and names its line.
3. **The attempts** — on real connections, as each of the four logins: every table, sequence and function outside
   the new side, tried; and in the other direction every identity of the old runtime and of the platform that can
   log in, tried against the new side. A denial is counted only as §6.C says.
4. **What has no privilege to separate it**, pinned so that a change is seen: NOTIFY, the chain's advisory lock,
   signals, a login's own setting, the catalogue's visibility.
5. One lock, `piece-7`, over `foundation/tests/separation`.

**Not in this piece:** closing anything. The chain gets no new file; the old system's objects and the platform's
are not changed (BUILD.md §1, §4). What cannot stay open is carried, by name, to stage 5 (§9). Not here either: the
clock (10), the broadcast and channel names (9), the auditor's read role (13), any door.

## 2. The carry list (PLAN.md §2 K) **[lead]**

The old system's contracts on roles and privileges: `carry-list-gathered.md` (a gatherer's listing, 17 test files,
205 cases; judged here).

| Old contract | Verdict | Where it goes |
|---|---|---|
| `tests/b36/*` — the one-way window, the live drills, the separation gate, the battery writes no company artefact | **Kept where it is** | The wall between the two engines (PLAN.md §5 row 25, "Kept"); it is not the wall between two schemas of one database. The old battery keeps it. |
| `tests/governance/sol-db-reach`, `company-isolation` | **Moved** | Piece 13: the audit's read role "reads `os` whole and writes nothing, proved so". |
| `tests/b64/anon-doors-closed`, `routing-door-closed` — "neither anon nor PUBLIC holds EXECUTE" | **Kept as a rule, rewritten here** | The chain already closes functions and types to PUBLIC by default (piece 5). Here: no item on a new-side object names PUBLIC or an outside role but the ones in the real text (§4). |
| `tests/b51/succession`, `e9/library`, `e9/approval-center`, `phase8/approval-inbox`, `phase8/crm-views`, `c9/dashboard-doors` | **Moved** | Each pins a door or a table of the old application; it is read again in the carry list of the part that replaces it (stage 1 on; B73, B32). |
| `tests/ops/restore-drill*` | **Kept where it is** | B72's drill. |
| The old chain's roles — `anon`, `authenticated`, `service_role` (preamble), `authenticator`'s setting | **Kept** | Present on the bench; classed "old runtime" (§6.C). |
| `dxb_reader`, `sol_reader`, `dxb_gateway`, `dxb_litellm` | **Not on this bench** | They are made by scripts outside the chain, on the company or the old bench. The company's own real text is decided at stage 5 (§9). |
| The old services' login | **Named, not carried** | The old runtime "runs through kysely on the postgres login" (`db/migrations/20261014030000_b64_anon_doors_closed.sql:21-22`) — the installer's class. See §9.1. |

## 3. Measured facts (PostgreSQL 17.6, the foundation's bench, 2026-11-28) — not to be re-litigated

Raw output: `piece-7/evidence/` (a helper's measurement, `MEASURE-REPORT.md`; the lead read the raw file under every
fact below; `lead-u1.*`, `lead-u2.*` are the lead's own). The instance held the old chain (188 files) and the real
chain (2 files).

1. **36 roles** (`m1.out`): the chain's five; `anon`, `authenticated`, `service_role` (no login, taken through
   `authenticator`) and `authenticator`; nine `supabase_…` roles, `dashboard_user`, `pgbouncer`; `postgres`, the
   installer; fifteen predefined `pg_…` roles. `supabase_admin` is the one superuser. BYPASSRLS: `postgres`,
   `service_role`, `supabase_admin`, `supabase_etl_admin`, `supabase_read_only_user`. 29 membership rows; no chain
   role is a member of anything; `postgres` is a member of each chain role (`set` only on `os_owner`).
2. **Who comes in over TCP with the bench's local password** (`m1-login.out`): `authenticator`, `pgbouncer`,
   `postgres`, `supabase_admin`, `supabase_auth_admin`, `supabase_read_only_user`, `supabase_replication_admin`,
   `supabase_storage_admin`. Refused (28P01): `supabase_etl_admin`, `supabase_functions_admin` and every role
   without login.
3. **Outside the new side** (`m2.out`): 153 relations, 18 sequences, 333 functions in fifteen schemas. The old
   chain's: `public` (62 tables, 34 views, 14 sequences; of its own functions 26 invoker and 90 definer, owned by
   `postgres`; 118 more are the `vector` extension's), `pgboss`, `dxb_internal`, `supabase_migrations`. The
   platform's: `_realtime`, `auth`, `extensions`, `graphql`, `graphql_public`, `net`, `pgbouncer`, `realtime`,
   `storage`, `supabase_functions`, `vault`.
4. **Everything a chain role holds outside the new side, it holds through PUBLIC** (`m3.out`, `m3-true.tsv`): 3,175
   true cells of `has_*_privilege`, the same 635 for each of the five, no direct grant, membership or ownership.
   Without types (350) there are **285**: CONNECT on four databases and TEMPORARY on two; USAGE on four languages;
   USAGE on the schemas `public` and `net` — and on no other; in `public` EXECUTE on 141 invoker functions (the 23
   of the old application named in `m3def.out`, and `vector`'s 118) and on **22 definer functions of the old
   application** (named in `m3.out` lines 43-64); in `net` every privilege on `http_request_queue` and
   `_http_response`, three on the queue's sequence, EXECUTE on ten functions, `net.http_delete(…)` and
   `net.worker_restart()` among them; and, unusable because the schema gives no USAGE, EXECUTE on functions of
   `auth` (4), `extensions` (54), `graphql_public` (1), `pgboss` (5), `realtime` (15) and SELECT on two views of
   `extensions`.
5. **BUILD.md's sentence was narrower than the bench.** It names "the 23 invoker functions"; the 22 definer
   functions and the schema `net` are open too. Of the 22, twenty return `trigger` and answer a direct call with
   0A000; two are called: `public.fn_org_actor()` answered NULL to `os_engine`, and
   `public.fn_setting_numeric('no.such.key', 7)` answered 7 — it runs as its owner and reads the old system's
   `settings_values` through `resolve_setting`, which itself is closed to PUBLIC (`lead-u2.out`). So an os login can
   read a numeric setting of the old system by its key. On the old bench the same 22 are not PUBLIC's (BUILD.md §3:
   141 PUBLIC functions there, none a definer).
6. **What the installer can close** (`lead-u1.out`, each in a transaction rolled back): its `revoke` of PUBLIC's
   EXECUTE on a definer function of `public` — it owns them — takes effect. Its `revoke` on the schema `net`, on
   `net.http_delete` and on the queue table is accepted and **changes nothing**: they are `supabase_admin`'s. The
   outward reach through `net` can be closed only by the platform's superuser.
7. **Real attempts agree with the catalogue** (`m6-*.tsv`): per login 727 attempts, 538 refused with 42501 (schema
   305, table 132, sequence 28, function 73), 0 mismatches against `has_*_privilege`. The 15 that were not 42501:
   11 on the two `net` tables, as the catalogue says; 4 × 428C9 on `public.agent_assignments` and
   `public.audit_log` — an INSERT that names an identity column is refused before the privilege is looked at.
8. **Membership and `SET ROLE`** (`m5cat.out`, `m5.out`): each os login is refused (42501) `set role` and
   `set session authorization` to every one of the 35 other roles. From outside, `authenticator` (as itself and as
   `anon`, `authenticated`, `service_role`), `pgbouncer`, `supabase_auth_admin`, `supabase_read_only_user`,
   `supabase_replication_admin`, `supabase_storage_admin` are refused all five. `postgres` may `set role os_owner`
   and no other; `supabase_admin` all five.
9. **Who reads the new side whole** (`m7h.out`, `m4.out`): `postgres`, `supabase_etl_admin` and
   `supabase_read_only_user` through `pg_read_all_data` — the ledger, and a table of `os` with row security on and
   no policy, every row (they hold BYPASSRLS). `supabase_read_only_user`'s writes are refused with 25006, and with
   `begin read write` 42501 (`m6-rou.out`). Everyone else outside is refused at the schema — `service_role` too,
   BYPASSRLS notwithstanding. A table or view made in `os` gives PUBLIC USAGE on its row type and no more
   (`m4b.out`); no default-privilege row gives anyone outside anything on a future object of `os`.
10. **Without a privilege to separate them** (`m7a.out` … `m7g.out`): a NOTIFY from `anon` on `os_wake` reaches an
    os listener; any role may hold the chain's advisory lock, and `chain up` then answers `CHAIN_REFUSED busy`;
    signals are refused across the line in both directions, and the installer (`pg_signal_backend`) may end an os
    session; an os login gives itself persistent settings (`search_path`, `row_security`, `statement_timeout`); every
    role reads the names, columns, comments and function bodies of every schema from the catalogue.
11. **`alter role all set …` run by a plain login crashed the server** (signal 11, recovery in about three seconds
    — `m7a.out`), as the installer's `in database` form did in piece 6. **It is never run again, by anyone.**

## 4. The separation text **[lead]**

**The two sides.** The new side is the snapshot's own covered set — `coveredBy`: the chain's roles, and `os`,
`os_chain` and every schema `os_owner` owns. Everything else is outside. One definition, in one place, for the
snapshot, the inventory and this text.

**How it is read.** As the snapshot is (`readAsTheSnapshotIs`): one guarded session of the installer, one
`repeatable read, read only` transaction. Canonical as the snapshot's text is (`snapshot/text.ts`): escaped, sorted
by bytes, one `\n` a line. First line: `separation-format 1`.

**Its lines.** Where the snapshot already spells a thing, this text spells it the same way, byte for byte.

| Line | What | Form |
|---|---|---|
| `role` | **every** role of `pg_authid` | the snapshot's `role` line |
| `member` | **every** row of `pg_auth_members` | the snapshot's `member` line |
| `grant` | every ACL item, stored or the owner's default, (a) on an object outside whose grantee is PUBLIC or a chain role, (b) on a new-side object whose grantee is not a chain role | the snapshot's `grant` line, `stored` or `default`; columns as the snapshot's `grant column` |
| `owner` | every schema, relation, sequence and function of the new side owned by a role that is not the chain's, and every one outside owned by a chain role | `owner <kind> <object> <role>` — kinds and objects spelled as in `grant` lines |
| `default-acl`, `default-acl-none` | every row of `pg_default_acl` that is global (no schema) or stands in a new-side schema, whoever's it is | the snapshot's line |
| `power` | for every role but the predefined role itself: `reads-all` (superuser, or holds `pg_read_all_data` by inheritance), `writes-all` (`pg_write_all_data`), `signals` (`pg_signal_backend`), `passes-row-security` (superuser or BYPASSRLS) | `power <role> <power> by <superuser\|the predefined role\|attribute>` |
| `becomes` | every pair where a role outside may `SET ROLE` to a chain role, or a chain role to any other role (`pg_has_role(…, 'SET')`, the role itself left out) | `becomes <role> <role it may become>` |

**Left out, each said in §9:** `pg_catalog`, `information_schema` and `pg_toast` and temporary schemas (the
catalogue is shared by nature); USAGE on types and domains, on both sides (PostgreSQL gives it to PUBLIC on every
type; it reads and writes no row; the snapshot says the new side's); large objects.

A superuser is one `power` line of each kind, never a line per object. A grant to a predefined role is a `grant`
line like any other.

**What a line costs later.** A piece that gives anyone outside a privilege on the new side — the dashboard as
`authenticated`, PLAN.md §2 A — adds that line to the real text in its own lock commit and says why in its contract.
A table made in `os` with no grant outside adds no line.

## 5. The command and the library

`separationOf(target: Target): Promise<string>`, exported from the chain's index beside `snapshotOf`. The command
answers as `snapshot` does (piece 6a's SPEC §5), with its own words:

| Call | stdout | exit |
|---|---|---|
| `separation` | the text, nothing else | 0 |
| `separation --check <file>`, equal | `SEPARATION_EQUAL lines=<n>` | 0 |
| differing | each differing line, `- ` (the file's only) and `+ ` (the bench's only), in the snapshot's signed order; last line `SEPARATION_RED expected_only=<a> database_only=<b>` | 1 |
| a file that is missing, not regular, not canonical, or holds a line of no kind | as `snapshot --check` refuses its file, the offence named | 2 |

The code lives in `foundation/chain/src/separation/`; it reuses the snapshot's spellers and text functions rather
than writing them twice, and adds one line to `cli.ts`. No new `foundation:*` script (it would redden every lock).

## 6. The tests, written before the code

Directory `foundation/tests/separation/`, in the house layout (`cases/`, `fixtures/`, `expected/`). Two hands, no
file shared between them. Every bench module is `orderedSteps()`: `fresh`, `chain up`, `logins`, …, `down`; each
under four minutes. **No test, fixture or hand ever runs `alter role all …`, calls a function of `net`, or advances
a sequence it did not make.**

### A. The text, without the bench (hand T1)

1. A text of every line kind passes the check against itself; one line changed, added, removed or said twice is
   named with its sign.
2. The expected file is judged: a line of no kind, a wrong first line, an unsorted or unescaped file are refused.
3. `real.separation.txt` is canonical, and holds no `grant` to a chain role outside, no `owner` line of a chain
   role outside, no `power` and no `becomes` line whose first role is a chain role.

### B. The text, on a fresh instance (hand T1)

1. `separation --check real.separation.txt` → `SEPARATION_EQUAL`; read twice, the same bytes.
2. **Red, then equal again** — each act done by the test, its line(s) named exactly, undone:
   `grant select` on a table of `public` to `os_engine`; `grant authenticated to os_reader`;
   `grant pg_read_all_data to authenticated` (a `member` line and a `power` line); `grant usage on schema os` to
   `anon`; a table made in `os` by the owner with `select` granted to `authenticated` — and a table made there with
   no grant adds **no** line; a function of `os` granted to PUBLIC; `grant usage on schema pgboss to public`; a new
   role; a table put into `os` by the superuser (an `owner` line); a default privilege of `os_owner` in `os` for
   `anon`.
3. The real text's `grant … to PUBLIC` lines outside agree with the measurement taken before any code existed:
   285 of them, counted by kind and schema as §3 fact 4 says.

**The real text is written by T1**, by hand and by its own small script from the raw evidence — the `role` and
`member` lines from `m1.out`, PUBLIC's outside from `m3-true.tsv` (one login's rows, types dropped), the new side's
from the committed snapshot text, `default-acl` from `m4.out`, the powers and `becomes` from `m1.out` and
`m5cat.out` — never from the code under test. Where the code later reads a line the evidence did not hold, the
lead decides which is right (§6a).

### C. The attempts, on a fresh instance (hand T2)

**The classes — one table in the fixtures, checked against `pg_authid` and `pg_namespace`: a role or a schema in
no class is red, and so is a class entry that does not exist.** Roles: *new* (the five); *old runtime* (`anon`,
`authenticated`, `service_role`, `authenticator`); *platform* (the nine `supabase_…`, `dashboard_user`,
`pgbouncer`); *installer* (`postgres`); *predefined* (the fifteen). Schemas: *new* (`os`, `os_chain`); *old*
(`public`, `pgboss`, `dxb_internal`, `supabase_migrations`); *platform* (the eleven of §3 fact 3); *system*.

**When a denial counts [lead].** The four logins hold nothing but their connection, so "a permitted operation
first" is made exact: (i) on the same connection `select current_user, session_user` answers the login, before the
sweep and after it; (ii) every statement form the sweep uses has first succeeded on that same connection against a
fixture the test made and granted to that login (a schema `sep_fx` with a table, a sequence and a function); (iii)
a denial is SQLSTATE 42501 and nothing else, each attempt in its own savepoint — a failed transaction answers
25P02 and cannot pass for one.

1. **The form controls** pass for each login; with the fixture's grant taken back the same forms answer 42501 —
   the sweep can see both.
2. **The sweep, each login:** every relation and sequence outside the new side and the system schemas, enumerated
   from the catalogue as the installer — select, insert, update, delete, truncate; a sequence's read, `nextval`
   and `setval` only where the catalogue predicts refusal — and every function, called with NULL arguments where
   the catalogue predicts refusal. Each outcome is compared with `has_*_privilege` for that login: **no
   mismatch**. Where the catalogue permits, only forms that touch no row and advance nothing are tried (428C9: no
   identity column is named), and no permitted function is called.
3. **PLAN.md's sentence, as a case of its own:** no table, view or sequence of an *old* schema answers anything
   but 42501 to any of the four logins, for any operation — but a write to a view that takes a write from no one,
   which the rewriter refuses with 55000 before a privilege is looked at (§6a.2) — and the catalogue says the login
   holds no privilege on any table, column or sequence there.
4. **What is permitted is exactly what PUBLIC holds:** every (login, object, privilege) the catalogue permits
   outside is an item granted to PUBLIC, and lies in `public` or `net`.
5. **The definer functions:** the twenty that return `trigger` answer 0A000 to a direct call; `fn_org_actor()`
   and `fn_setting_numeric('no.such.key', 7)` answer as §3 fact 5 says, in a read-only transaction; a 23rd definer
   function PUBLIC may execute is red.
6. **`SET ROLE`, outward:** each login, `set role` and `set session authorization` to every other role → 42501.
7. **The other direction.** The owner makes in `os` a table with row security on, no policy and two rows, a
   sequence, a view, an invoker and a definer function. `authenticator` — as itself and after `set role` to `anon`,
   `authenticated`, `service_role` — `pgbouncer`, `supabase_auth_admin`, `supabase_replication_admin`,
   `supabase_storage_admin`: every operation on each of them and on `os_chain.ledger`, `create table` in both
   schemas, and `set role` to each of the five → 42501, after the identity control on the same connection.
8. **The named exceptions, each shown:** `supabase_read_only_user` reads both rows and the ledger, and its write
   is refused (25006; 42501 after `begin read write`); `supabase_etl_admin` (through the superuser) reads both
   rows; `postgres` reads them without `set role`, may `set role os_owner`, and is refused `set role os_engine`.
9. **Without a privilege** (§3 fact 10), each pinned: `anon`'s NOTIFY on `os_wake` is delivered to an os listener,
   and an os login's on `dxb_ops_live` to an outside one; `anon` holding the chain's advisory lock makes `chain up`
   answer `CHAIN_REFUSED busy`, and released it is green; `pg_cancel_backend` and `pg_terminate_backend` across
   the line are 42501 both ways, and the installer's is `true`; `alter role os_engine set statement_timeout` by
   `os_engine` itself is accepted, `snapshot --check` on the real text then goes red on that line, and after the
   installer's reset it is equal; `anon` reads the fixture table's column names and the definer function's body
   from the catalogue.

### 6a. What the tests pinned beyond §6

The two hands' readings, accepted by the lead (their reports in full: the session's record; T1's derivation of the
real text and its sources line by line: `evidence/t1-*`).

1. **A pure export under the command:** `separationCheckOf(expected: Uint8Array, actual: string): { stdout, exit }`
   — what `separation --check` prints and exits with. Usage line `usage: cli.ts separation [--check <file>]`;
   refusals `SEPARATION_REFUSED no-expected` (absent, a directory, unreadable) and `SEPARATION_REFUSED
   expected-malformed` (not canonical, or a line of no kind); the red verdict in the house's own spelling,
   `SEPARATION_RED expected_only=<a> database_only=<b>` (the lead's correction of §5's first wording);
   `SEPARATION_EQUAL lines=<n>` counts the first line too. `SEPARATION_REFUSED target-<reason>` is held by no case.
2. **The bench corrected §6.C.3:** 30 of the 34 views of `public` take no write from anyone, and such a write
   answers 55000 with the privilege held and without it — 90 attempts a login. The measurement before the contract
   (`m6`) had written to the first ten relations of a schema only. The sweep now meets every one: 504 objects in 13
   schemas, 1,115 operations predicted, 936 tried, 837 refused with 42501, 90 answered 55000, 9 allowed (the two
   `net` tables and their sequence's read), 179 left untried and named, 0 mismatches — the same for the four logins.
3. **Fifteen predefined roles**, not fourteen (§3 fact 1 corrected; the total of 36 stood).
4. **The text's spellings:** a superuser has four `power` lines, each `by superuser`; BYPASSRLS is `by attribute`;
   otherwise `by <the predefined role>`. `owner` kinds are `schema`, `relation` (a sequence too) and `function`.
   PUBLIC's items under a NULL ACL are lines marked `default`. The installer's own global default-privilege row is
   a line. The superuser has one `becomes` line for each chain role.
5. **The real text's sources:** that each of the 285 items exists is this piece's measurement; the grantor and
   `stored`/`default` of 249 of them come from piece 6's inventory of another instance of the same recipe
   (2026-11-23), which agrees item for item (285, none only in one); the bench judges them when the code reads.
6. **The attempts' forms**, one per operation, each asking one privilege and naming no identity column (`select
   from X limit 0`, `insert into X select where false`, `update X set <first column> = default where false`, …);
   an answer is the whole `<SQLSTATE> <message>`, the schema's refusal before the object's; one savepoint an
   attempt, the sweep in one transaction rolled back. Left untried where permitted, and named: truncate, `nextval`,
   `setval`, every function. **No function of `net` is called, refused or not** — a case holds that.
7. The twenty trigger functions are called directly, in a read-only transaction: the server refuses before it runs
   one (0A000). `set session authorization` is tried beside `set role`, both ways. A NOTIFY is awaited as the
   driver's event with a random payload and a deadline that fails. Every role outside with LOGIN must be one the
   attempts account for: a new platform login is red.
8. **A breach, said plainly:** while it was being written the sweep called `net.http_get` and `net.http_post` with
   NULL arguments as os logins, 32 times on instances since destroyed. Both are closed to PUBLIC and each call was
   refused with 42501 before it ran (0 mismatches in those sweeps); the queue table was not read afterwards.
9. **The lock's first verdict was red on one step** (`evidence/verify-at-the-code-commit.log`): the step that
   makes the new side's fixture made no assertion, and the lock's runner asks every case for one. The lead added
   the assertion (the installer reads both rows) and made the lock again in a commit that holds nothing else.

### 6b. What the code settled

The code hand's settlements, accepted by the lead. The text met the bench on its first reading: `SEPARATION_EQUAL
lines=384` — the hand-derived real text and the code agree line for line.

1. Roles are read from `pg_roles`, never `pg_authid`: the snapshot's rule, no password column is read.
2. A database stands in no schema, so it is outside: PUBLIC's and chain roles' items on **every** database of the
   cluster are lines.
3. `grant` kinds are the snapshot's holders but `type`, and columns: database, schema, relation, function,
   language, fdw, server, tablespace, parameter. The last four give no line on the bench and no case holds one.
4. The left-out schemas are `pg_catalog`, `information_schema`, `pg_toast` by name, for `grant`, `grant column`
   and `owner` alike. So a privilege on a `pg_catalog` object granted to a chain role is no line here; the
   snapshot's own rule (every item that names a chain role) holds it.
5. `owner` lines: relations of kind `r p v m S f` and every routine; no index, no composite type.
6. "By inheritance" is `pg_has_role(role, predefined, 'USAGE')`: a membership with `inherit f` gives its `member`
   line and no `power` line — and a `becomes` line when the member is a chain role. One line a (role, power); a
   superuser is always `by superuser`. The predefined role itself has no line.
7. `becomes`: every ordered pair with a chain role on either side where `pg_has_role(…, 'SET')` holds.
8. `default-acl`: a row is a line only when global or in a new-side schema (§4's letter); a chain role's row in a
   schema outside is the snapshot's.
9. The judge of the expected file asks only that a line begin with a kind's word, a space and a character; a
   mis-shaped line of a known kind is not refused — it comes out red as a `- ` line.
10. Shown by the hand on the bench, held by no case: a column's grant in either direction is a line; a table
    outside owned by a chain role is an `owner` line with its items; `grant pg_signal_backend to os_engine` gives
    `member` and `becomes`, and with `inherit true` the `power` line too. Not shown: `default-acl-none`,
    chain-to-chain `becomes`.
11. The snapshot's spellers were exported and its statements composed from them (`ROLE_LINE`, `MEMBER_LINE`,
    `grantsWhere`, `columnGrantsWhere`, `defaultAclsWhere`, `HOLDERS`), each with the snapshot's own predicate
    passed back unchanged; the locked suites of pieces 3–6 stayed green.

## 7. The lock **[lead]**

`pnpm foundation:lock piece-7 foundation/tests/separation`; the tests and the lock in one commit that holds nothing
else; the code in another; then `pnpm foundation:verify piece-7 --rev HEAD` and `verify --all`.

## 8. Done when

`LOCK_GREEN piece=piece-7` at the code's commit and no lock of pieces 1–6 red; `foundation:typecheck` clean; one
blind audit pass and its corrections taken tests-first; BUILD.md's Done note and the row's note written.

## 9. Known limits, and what is carried **[lead]**

1. **Privileges separate the new logins from the old system — not the old system's own code from the new side.**
   The old runtime and its scripts log in as `postgres`, the installer's class: it reads `os` whole and may become
   `os_owner`. BUILD.md's "the installer … serves nothing at runtime" is true of the new system only. **For stage
   5:** after the key turns nothing of any runtime logs in as the installer (PLAN.md §8 item 3 measures the
   company's daemons).
2. **The outward reach through `net`.** Every login may queue an outward request (`net.http_delete`, the queue
   table) — beside PLAN.md §2 M's "no outward call outside the outward door". The installer cannot close it (§3
   fact 6). It is not exercised here; the real text names its lines. **For stage 5:** the platform's superuser
   takes PUBLIC's rights on `net` back, or `pg_net` leaves, before a new login serves on the company's database.
3. **The 22 definer functions** of the old application PUBLIC may execute on this bench; one reads a setting.
   **For stage 5:** when the old schema is frozen as the archive, PUBLIC's EXECUTE on its functions is taken back
   in the move's own statements; the company's state is read first.
4. **Three roles read the new side whole and pass row security** (`postgres`, `supabase_etl_admin`,
   `supabase_read_only_user`) and the superuser does everything. None serves at runtime; where their passwords
   live on the company's server is stage 5's question.
5. **`alter role all set …` by any login stops the server** for seconds (§3 fact 11). No test can hold it. **For
   stage 5:** read on the company's image version before a login is given to a process that parses what strangers
   send.
6. **Not separated by any privilege:** NOTIFY (a wake carries no authority — the engine reads the state, PLAN.md
   §2 E); advisory locks (an install can be stopped, loudly); a login's own settings (the snapshot sees them); the
   catalogue (**no secret in a function's body, a comment or a default**); temporary tables, large objects and the
   platform's privileged extensions (piece 5 §8 B.10).
7. **The text reads ACLs, not consequences:** what a permitted function does when called is not followed. The 173
   functions the catalogue permits were not called but the two of §3 fact 5.
8. **Types** are left out (§4); the row type of a table of `os` carries PUBLIC USAGE.
9. **This is the bench's real text.** The company's roles and platform differ; its expected text is decided at
   stage 5, read with SELECT only.
