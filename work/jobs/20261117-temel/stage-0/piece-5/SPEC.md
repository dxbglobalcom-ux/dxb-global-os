# B85 · stage 0 · piece 5 — the roles and the schema `os`: the contract

The lead's contract for the piece (BUILD.md §6, piece 5; PLAN.md §2 A "Logins", "Roles"). The test hand writes
`foundation/tests/roles/` from §8 before any code exists; the code hand writes §4–§7 against those tests. A sentence
marked **[lead]** is the lead's decision where the cut and the plan say nothing; **[measured]** rests on
`evidence/measure.out` (a helper's run, 2026-11-23) or `evidence/measure-more.out` (the lead's own).

## 1. What the piece leaves standing

- **The chain's first real files** under `db/`: `db/schema/0001-roles.sql`, `db/schema/0002-os.sql`,
  `db/functions/.gitkeep`, `db/reference/.gitkeep`. Five roles — `os_owner` (no login) and the logins `os_engine`,
  `os_executor`, `os_intake`, `os_reader` — with no attribute but LOGIN, members of nothing, without a password;
  the schema `os`, the owner's; the owner's default privileges, which give PUBLIC nothing.
- **The command's first green run on its real target:** `pnpm foundation:chain up`, no `--root`, on the instance's
  own database.
- **The passes act as the owner of `os`** (§5): a function a pass makes and a row a pass writes are the owner's by
  construction, and the installer holds none of the owner's privileges until it says `set role`.
- **The bench's install step:** `pnpm foundation:instance logins` gives each login a password it mints, kept in one
  file outside the repository (mode 600), and sends the server a SCRAM verifier only — never the password, never in
  a statement's text.

Not in this piece: a grant to any login (there is no door yet — USAGE on `os` arrives with the first door); the
snapshot and the install proofs (6); what the logins reach in the old schema and the platform's (7); `os_reader`'s
limits and the auditor's reach (13); the company's secret store and its installing role (stage 5).

## 2. The carry list — the old roles and logins read once (a helper's reading, 2026-11-23)

The old part: `scripts/b36/company-one-way-window.sql`, `tools/scripts/governance/sol-reader-role.{sh,sql}`,
`scripts/b36/{install-company-window,withdraw-company-login}.mjs`, `scripts/bootstrap/preamble.sql`, and their tests.

| The old contract | Here |
|---|---|
| A login holds none of SUPERUSER, CREATEDB, CREATEROLE, REPLICATION; INHERIT off; member of nothing — checked only inside the installing script | **Kept**, and pinned from outside by a test; the other direction too (who is a member *of* it) |
| No password in any repository statement; a login cannot come in over TCP until the install step | **Kept** — the piece's own sentence |
| The password is minted outside the repository, mode 600; only a SCRAM verifier reaches the engine (`sol-reader-role.sh:66-99`) | **Kept** — the pattern. The two other old logins send the plain password, one in a process's arguments (`withdraw-company-login.mjs:110-114`): **dropped** |
| The install refuses to commit unless the catalogue confirms the role | **Kept** for the attributes and memberships (§6); the per-object reach **moved** to 7 |
| A login cannot create: no schema CREATE, no database CREATE, no TEMPORARY | **Kept** for what persists; TEMPORARY is PUBLIC's on this database and is **not taken away here** (§9) |
| A function is born with no EXECUTE for PUBLIC (`b64_anon_doors_closed`, for `postgres`, functions only) | **Rewritten**: the owner's default privileges close every kind PostgreSQL opens by default — functions and types |
| Future objects carry nothing for `anon`, `authenticated`, `service_role`, revoked role by role | **Rewritten**: in `os` the default is empty for everyone |
| Default privileges that grant future functions to every current role (`company-one-way-window.sql:463-491`) | **Dropped** — a blanket grant; BUILD.md §1 |
| A read role holds `BYPASSRLS` | **Dropped** — PLAN.md: no role with RLS bypass serves at runtime |
| Read-only default, timeouts, connection limit per login ("not the wall") | **Moved** to the piece that gives a login something to do (13 for `os_reader`) |
| A probe that could not log in is not a refusal that held; a refusal is shown red first, with a real TCP login | **Kept** as the tests' method (§8) |
| Role tests by `SET ROLE` from the installer's connection | **Dropped** for login rules — the logins are tried as logins |
| The backup's globals carry no role password | **Moved** to 6 |
| `SECURITY_MODEL.md` O3 "every hand open, behind two walls" | Not this piece's: it is about what a seat's tools reach; a seat holds no database login (PLAN.md §2 C) |

## 3. Measured facts (PostgreSQL 17.6, the foundation's bench, 2026-11-23) — not to be re-litigated

- **The installer.** `postgres` is not a superuser; CREATEROLE, CREATEDB, BYPASSRLS, REPLICATION; it owns database
  `postgres`. `createrole_self_grant` is empty: a role it creates gives it one membership row —
  `admin = true, inherit = false, set = false`, grantor `supabase_admin` — and nothing else happens to a new role
  (no setting, no other membership; M3.e).
- **Acting as an owner with no login** (M1). With that row alone the installer may neither `set role` to the owner
  nor make a schema for it. After `grant <owner> to <installer> with set true, inherit false`: `create schema …
  authorization <owner>` works with no CREATE on the database for the owner; under `set role <owner>` every object
  is the owner's; `alter default privileges` works only as the owner itself (or with INHERIT). **Without INHERIT
  the installer, not saying `set role`, is refused every making and every writing in the owner's schema**
  (`permission denied for schema`) — so a file or a pass that forgets the role fails loudly instead of making an
  object owned by the installer. **It still reads there**: the platform makes `postgres` an inheriting member of
  `pg_read_all_data` (the test hand's measurement, 2026-11-23), as it reads every schema of the database. With
  INHERIT instead, an object the installer makes there is the installer's (M1.d(iii)).
- **PUBLIC by default** (M2). On a fresh database `pg_default_acl` is empty. PostgreSQL's built-in defaults give
  PUBLIC EXECUTE on functions and procedures and USAGE on types and domains; tables, views and sequences give it
  nothing. `alter default privileges revoke execute on functions from public` and `… revoke usage on types from
  public`, said globally as the owner, close both; said `in schema …` they leave no row and close nothing.
  Default privileges are per database. A cast to an enum succeeds without USAGE on the type (M2.g) — USAGE on a
  type guards its use in definitions, not a value.
- **The login rules of the image** (M3). From the host a connection arrives from the Docker gateway and meets
  `scram-sha-256`: a login without a password is refused (`password authentication failed`, or the client's `no
  password supplied`). **Inside the database container, TCP to 127.0.0.1 and ::1 is `trust`**: any role with LOGIN
  comes in there without a password, the platform's superuser included; the unix socket is `peer`. `ssl = off`.
  `log_statement = ddl`.
- **A verifier, and the log** (M3.c, M7). The server stores a client-computed `SCRAM-SHA-256$4096:…` verifier as
  given; the installer may read `pg_authid.rolpassword`. `alter role … password '<verifier>'` as a statement is
  written to the server's log with the verifier. Sent as a parameter into a transaction-local setting and applied
  by `alter role` inside a `do` block, **nothing of it reaches the log** — unless that `alter role` fails: then the
  log's CONTEXT line and the error's `where` field carry the verifier.
- **What a login that is a member of nothing can do** (M4, M5, M8). Refused: a schema, a table in `public` or any
  schema, a role, a database, a publication; `pg_read_file`, `pg_ls_dir`. Allowed by PUBLIC or by the platform:
  CONNECT and TEMPORARY on the database (temp tables, `pg_temp` functions and types); large objects; LISTEN/NOTIFY;
  advisory locks; `pg_cancel_backend`/`pg_terminate_backend` (which act only on one's own role's backends);
  **`create extension` and `drop extension` for every extension on the platform's privileged list** — tried:
  `pgcrypto`, `pg_net`, `dblink`, `postgres_fdw`, `http`, `pg_stat_statements` are made, owned by `supabase_admin`,
  and dropped again by the same plain login. In database `postgres` PUBLIC also reaches the schema `net`
  (its queue tables and ten functions), 163 functions of `public`, and functions of `auth`, `pgboss`, `realtime`.
- **The guard's reading** (`pg_control_system()`) answers a login that is a member of nothing (M9.a).
- **Row security and the owner** (M9.b). As the owner of a table with `force row level security` and a policy that
  hides its rows, a reading answers 0 rows; with `row_security = off` the server refuses it: `query would be
  affected by row-level security policy for table "…"`.
- **A taken name** (M6.b): `create role` on a name that stands answers `role "…" already exists`.
- The chain's runner refuses, in `db/schema/`, every entry but `NNNN-name.sql` — a `.gitkeep` too; `functions/` and
  `reference/` pass over a regular file named `.gitkeep` (piece 3 §4, piece 4 §12.12).

## 4. The chain's first files — their text is the contract

`db/schema/0001-roles.sql`, after a comment that says what it is and that no password is written in the chain:

```sql
create role os_owner    nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role os_engine   login   nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role os_executor login   nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role os_intake   login   nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
create role os_reader   login   nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
do $installer$ begin execute format('grant os_owner to %I with set true, inherit false', session_user); end $installer$;
```

`db/schema/0002-os.sql`, after its comment:

```sql
create schema os authorization os_owner;
set role os_owner;
alter default privileges revoke execute on functions from public;
alter default privileges revoke usage on types from public;
```

- **[lead] `os_reader` is a login** — the read login of the auditor's hand and of a measurement; a role that
  nobody may be a member of cannot be a group.
- **[lead] The installer is named by `session_user`, not spelled**: the file's bytes are in the ledger for good, and
  the company's installing role is stage 5's question.
- **[lead] No `if not exists`.** A role is cluster-wide and a name is not authority (BUILD.md §4): on a cluster
  where one of the five names stands, the file fails and leaves nothing — a clean install is a new instance.
- **[lead] Every later schema file that makes something in `os` says `set role os_owner` itself**, in its own text;
  one that forgets is refused by the server (§3). The runner sets no role for a schema file — the first file needs
  the installer's CREATEROLE, and a later one may need both hands.
- **Still true from piece 4:** every vocabulary's table carries its mark; no range type and no extension in `os`.
- `db/functions/.gitkeep` and `db/reference/.gitkeep` are empty regular files. No other file is written under
  `db/`, and no old file there is touched.

## 5. The passes act as the owner of `os` — a change to piece 4's runner **[lead]**

Piece 4 fixed that a function file begins with its own function, so a function file cannot say `set role` first;
and with SET alone the installer cannot touch `os` unless it does (§3). So the runner says it:

- **The functions pass:** before each file's text, when a schema `os` stands, the runner says `set role` to that
  schema's owner (read from `pg_namespace`, quoted as an identifier). Its `reset role` and `reset all` after the
  file stand as they are. When no schema `os` stands it says nothing, and the file meets what it met before.
- **The reference pass:** its transaction says `set local role` to the owner of `os` among its own first settings,
  before anything is read from a vocabulary or written.
- A `set role` the server refuses is that file's failure: `pass-failed` at the file — for the reference pass, at
  the first file by name — with the server's message; the pass is rolled back whole, as every failure of a pass is.
- Where the owner of `os` is the runner's own login — every fixture of pieces 3 and 4 — nothing changes: the 219
  locked cases of piece 4 and the 133 of piece 3 stay green, untouched.
- The manifest's reading, the lock asked as each pass's last act and the answer lines are piece 4's, unchanged.

## 6. The install step — `pnpm foundation:instance logins`

In `foundation/bench` (a new file, `src/logins.ts`; the command joins `cli.ts`). It takes the host lock as `up`
does, and the guard reads the identity on the connection that does the work, before the first statement.

1. **An instance stands**, else `LOGINS_REFUSED no-instance`.
2. **The four logins are what the chain made** — read from the catalogue, all four before anything is written.
   The first that is not, by the order `os_engine`, `os_executor`, `os_intake`, `os_reader`, and its first reason by
   this order: `missing` · `not-a-login` · `superuser` · `createrole` · `createdb` · `replication` · `bypassrls` ·
   `member` (it is a member of any role) → `LOGINS_REFUSED <role> <reason>`. Nothing is minted, written or set.
3. **The secret file** — `<state directory>/logins.json` (the bench's state directory, mode 700, beside
   `instances.json`), mode 600, written whole through a temporary file and a rename, as the list file is:
   `{ "sysid": "<the instance's>", "logins": { "os_engine": "<password>", … } }`. When the file stands, is of this
   shape, names this instance and holds all four, its passwords are kept; otherwise four new ones are minted —
   32 bytes from the system's random source, written base64url — and the file is replaced. The file is written
   before the server hears anything.
4. **The verifiers** — `SCRAM-SHA-256$4096:<salt>$<StoredKey>:<ServerKey>` (RFC 5802, RFC 7677; a new 16-byte salt
   each time), computed in this process. One transaction for all four: each verifier travels as a parameter into a
   transaction-local setting and is applied by `alter role` inside a `do` block (§3: nothing in the log). The
   password itself never leaves the process except into the file.
5. **What is said.** `LOGINS_SET logins=4 sysid=<n>`, exit 0. Every refusal of this step: `LOGINS_REFUSED …`,
   exit 6. The lock and the guard answer as they do for every command of the bench (`LOCK_REFUSED` 2,
   `TARGET_REFUSED …` 4). **No output of the step — stdout, stderr, an error's message — holds a password or a
   verifier**: an error of the server inside step 4 is passed on as its primary message only, never its `where`
   (§3: that field carries the verifier).

`down` does not remove the file: what it holds opens nothing once its cluster is gone, and the next `logins`
replaces it.

**What the library exports** (`foundation/bench/src/index.ts`, added):

```ts
export const FOUNDATION_LOGINS: readonly ["os_engine", "os_executor", "os_intake", "os_reader"];
export type FoundationLogin = (typeof FOUNDATION_LOGINS)[number];
export class LoginsRefused extends Error { readonly reason: string }      // "no-instance" | "<role> <reason>" | "no-secret"
/** Steps 1–4, under a held host lock. */
export function setLogins(lock: HostLock): Promise<{ sysid: string; logins: readonly FoundationLogin[] }>;
/** Pure. PostgreSQL's stored form of a SCRAM-SHA-256 verifier for an ASCII password. */
export function scramVerifier(password: string, salt: Uint8Array, iterations?: number): string;   // iterations: 4096
/** The address a resident service or a test logs in with, read from the secret file. LoginsRefused("no-secret")
 *  when the file is missing, malformed or does not hold the role. Never printed by the bench itself. */
export function loginConnectionString(role: FoundationLogin, loginsPath?: string): string;   // default: defaultLoginsPath()
export function defaultLoginsPath(): string;
```

## 7. The command on its real target

`pnpm foundation:chain up` (no `--root`) on a fresh instance answers, as its last line,
`CHAIN_GREEN applied=<n> standing=<n> functions=<f> reference=<r>` with exit 0 — at this piece `n = 2`, `f = r = 0`;
run again, `applied=0` and the same `standing`. The order on a new instance is: `foundation:instance up` →
`foundation:chain up` → `foundation:instance logins`.

## 8. The tests — `foundation/tests/roles/`, written before the code

Real logins over TCP, from the host, on the bench's address. **A refusal counts only after something permitted
succeeded on the same address in the same case** (the installer's own connection, or the login's own `select`);
an error is told apart by its SQLSTATE (`28P01`, `42501`, `42710`) or, where the driver refuses before the server
is asked for more, by the driver's own message (§8a.1), never by "it threw". Nothing is
skipped, retried or conditional. What a case makes, it removes by the identity it made.

**A. Without the bench**

1. `scramVerifier` reproduces PostgreSQL's own verifier — two vectors the server computed (2026-11-23):
   - `pencil-of-the-bench`, salt `UNx3tZGuHcbFu2SKdUYfPA==` →
     `SCRAM-SHA-256$4096:UNx3tZGuHcbFu2SKdUYfPA==$/6xTb6SfbNYguIF9RJps8f2bzT3+9coCE00nz76quU8=:U2yl746+8wWUbujZcYfqw0J5eF5GTikVD8NRxD7DFww=` <!-- gitleaks:allow -->
   - `Zq8-throwaway_vector.2`, salt `FhOPpGYFfvxdPt87LkbMPQ==` →
     `SCRAM-SHA-256$4096:FhOPpGYFfvxdPt87LkbMPQ==$ADcREg3jdNTZNvvRfdKEHnPtR8DdgHOz4K6kHvU9AgU=:3n/zve6mEWjr8B6g2Si483cIb+vRy2n050LDOPqGxjM=` <!-- gitleaks:allow -->
2. The real root reads as a chain with no offence; its first two files are `0001-roles.sql` and `0002-os.sql`;
   `db/functions` and `db/reference` each stand and hold a regular file `.gitkeep`.
3. No file under `db/schema`, `db/functions` or `db/reference` sets a password: none holds the word `password`
   followed by a quote, a dollar-quote or `null` (in any letter case).
4. `loginConnectionString` on a secret file that is missing, malformed, or without the role → `LoginsRefused`,
   reason `no-secret` (the file's path handed over as the second argument).

**B. On a fresh instance, in order** (one module; it begins with `fresh` and ends with `down`, as piece 1's does;
a failed step stops the later ones)

1. **Before the chain:** none of the five roles stands and no schema `os`; `logins` → `LOGINS_REFUSED os_engine
   missing`, exit 6, and no secret file is written or changed.
2. **The chain:** `foundation:chain up` as a child, no `--root` → exit 0, last line
   `CHAIN_GREEN applied=<n> standing=<n> functions=<f> reference=<r>`, `n ≥ 2` and equal twice.
3. **The roles, read from the catalogue:** each of the five has exactly the attributes of §4 (LOGIN on four, off on
   `os_owner`; superuser, createdb, createrole, replication, bypassrls, inherit all off; no connection limit; no
   password; no expiry) and no row in `pg_db_role_setting`. None is a member of any role. No role but the installer
   is a member of any of them; the installer inherits from none; it may `SET ROLE` to `os_owner` and to none of the
   four (`pg_has_role`, and the act itself).
4. **The schema:** `os` is `os_owner`'s; no role outside the foundation's five holds a privilege on it, PUBLIC
   holds none and no login holds CREATE (USAGE reaches a login with its first door — a later piece's grant, which
   this case must not forbid). `os_owner` has CREATE on no other
   schema and not on the database. The ledger's schema and table are the installer's, and none of the five holds a
   privilege on either.
5. **The default privileges:** `pg_default_acl` holds for `os_owner` exactly the two global rows of §3. And the
   proof: inside a transaction that is rolled back, as `os_owner`, one of each kind is made in `os` — table, view,
   materialized view, sequence, function, procedure, aggregate, enum, domain, composite type; each is owned by
   `os_owner`, and neither `public` nor any of the four logins holds any privilege of its kind on it
   (`has_*_privilege`, every privilege the kind has).
6. **Before the install step**, as each of the four over TCP — no password, an empty one, a guessed one: refused as
   an authentication failure. `os_owner`: refused, here and after the step.
7. **The install step:** `logins` → `LOGINS_SET logins=4 sysid=<the instance's>`, exit 0. Its stdout and stderr
   hold no password and no verifier. The file: in the state directory, a regular file, mode 600, this user's; its
   `sysid` the instance's; exactly the four names; four different passwords of at least 43 characters. Each
   login's stored password has the form `SCRAM-SHA-256$4096:…`; `os_owner`'s is null. The database container's log
   since the step began holds no stored verifier (its first 40 characters) and no password.
8. **After it:** each login comes in with `loginConnectionString(<role>)` and is itself (`current_user`,
   `session_user`); a wrong password is still refused.
9. **None can create**, each tried as the real login, each refused with `42501`: a schema; a table and a function
   in `os`; a table in **every** schema of the database, enumerated from `pg_namespace` (temporary and toast
   schemas apart); a role; a database; a publication; `set role os_owner`; `set role` to the installer; a reading
   of the ledger. Afterwards the counts of schemas, roles and databases are what they were, and the four logins
   own nothing — no relation, function, type or schema (the bench's own services make relations meanwhile, so
   every relation is not counted).
10. **What the platform leaves open to every login** — measured, pinned so that a change is seen, carried to piece 7
    and stage 5 (§9): a temporary table; a large object, made and unlinked; an extension of the platform's
    privileged list that does not stand in the database (`hstore`), made and dropped again by the login.
11. **Again:** a second `chain up` → `applied=0`, the same `standing`; the five roles are the same rows (their
    oids) and the logins still come in. A second `logins` keeps the file's passwords and the logins come in. With
    the file's `sysid` changed to another, `logins` mints four new passwords: the old ones are refused, the new
    come in.
12. **The step's refusals**, each leaving every stored password as it was, to the byte, and the file unchanged:
    a login given an attribute (`createdb` on `os_intake`) → `LOGINS_REFUSED os_intake createdb`; a login made a
    member (`pg_monitor` to `os_reader`) → `LOGINS_REFUSED os_reader member`; the host lock held by another →
    `LOCK_REFUSED`, exit 2. Each put back by the case.
13. **A taken name:** the real root applied to a throwaway database of the same instance → `file-failed` at
    `0001-roles.sql`, the message `role "os_owner" already exists`, nothing applied, and that database's ledger
    holds its bootstrap row alone.
14. **The passes as the owner** (§5), on fixture roots in throwaway databases whose first schema file says
    `create schema os authorization os_owner`:
    - a function file → `os.<name>` stands, owned by `os_owner`; run again with another body → the same oid, the
      new body, still `os_owner`'s;
    - a vocabulary made by a schema file under `set role os_owner`, and its file → reconciled, the table and its
      rows the owner's; the installer, not saying `set role`, is refused a writing of it (`42501`) — a reading it
      has, through `pg_read_all_data` (§3);
    - the same vocabulary with `force row level security` and a policy that hides its one standing row →
      `pass-failed` at that file, the message naming row-level security; the row stands as it was;
    - a schema `os` whose owner the runner may not `SET ROLE` to (a role the case makes and removes) →
      `pass-failed` at the first function file, the message `permission denied to set role …`; nothing is made.
15. **At the end**, after `down`: `logins` → `LOGINS_REFUSED no-instance`, exit 6.

The module is long-running by its nature (two makes of an instance): its hooks and steps carry their own timeouts.
The fixtures of `chain/` and `bench/` are reused by import; a new helper lives in `roles/fixtures/`.

## 8a. What the tests pinned beyond §8 (the test hand's readings, read and accepted by the lead)

38 cases: 15 without the bench, 23 ordered steps on a fresh instance. The lead changed two of them on the test
hand's own findings (B.4 and B.9, as §8 now says them).

1. **No password and an empty password never reach the server's judgement:** the driver (`pg` 8.22) refuses after
   the server's first SCRAM message — which shows the server asked for a password. Pinned as the driver's two
   messages; the password is handed over as a function, so no `PGPASSWORD` and no password file can fill it in.
2. `os_owner` is tried with no password, an empty one, a guess and, after the step, each of the four file
   passwords: `28P01` every time.
3. B.5 checks every privilege each kind has (MAINTAIN on tables among them) for `public` and the four.
4. B.7: the file holds exactly the keys `sysid` and `logins`; a password is base64url, at least 43 characters; the
   state directory is mode 700; `defaultLoginsPath()` is `logins.json` beside `instances.json`; each stored salt
   is 16 bytes and each key 32, and the four salts differ; the step's output holds no `SCRAM-SHA-256$` at all;
   the log's window is proven readable by a line the case writes first.
5. B.8: the address `loginConnectionString` gives is the bench's host, port and database, the role as user.
6. B.9: every try runs in a transaction that is rolled back, `create database` apart; the schemas are listed from
   the login's own session; "a reading of the ledger" is `select count(*) from os_chain.ledger`.
7. B.10 runs for each of the four; the extension's owner, `supabase_admin`, is pinned.
8. B.11 adds §9's sentence as a case: `os_engine` sets its own password to null, and the next `logins` puts the
   file's password back. The "other" `sysid` is the instance's plus one.
9. B.12: "the file unchanged" is its digest, inode, modification time and mode; stored passwords are compared by
   digest, so a failure prints none.
10. B.13 also asks the server itself (`42710` for `create role os_owner`), and that the throwaway database holds no
    `os` and no default-privilege row.
11. B.14: the body is proven by calling the function as the owner; "the rows the owner's" is a column whose default
    is `current_user`; the row-security case is two runs — the table and its row, then a schema file that hides
    it — with the exact message and what was applied asserted; the fourth case's role is granted SET, then loses it.
12. After `down` the secret file still stands, unchanged (§6); B.15 reads it again.
13. B.2 pins neither `functions=` nor `reference=` to a number: a later piece's files keep it green.
14. A.3's pattern is tried against examples in the same case; A.4 holds a well-formed file as its positive case.
15. A password in the file that is not a non-empty text makes the file malformed (`no-secret`); a minted password
    is base64url without padding — 43 characters.
16. **After the tests were read a second time** (an Opus helper, against §8, case by case — no case found that
    wrong code would pass): the guard that no output holds a secret is the same for every run of `logins` as for
    B.7 — the file's passwords and the stored verifiers, before the run and after it, each verifier also as its
    salt and its two keys alone; the spawner's own failure says nothing of the child's output; `os_owner`'s null
    password is asserted without printing what stands instead.

## 9. Known limits, said before the build

- **Inside the database container every role logs in without a password** (§3, the image's `trust` on loopback).
  "Refused before the install step" is true of every connection from outside the container. Whoever is inside
  that container already holds the platform's superuser; the image's rules are not the chain's to change.
  Carried to stage 5's move.
- **"None can create … anywhere" is true of what persists in a schema, and of roles, databases and publications.**
  Three things PostgreSQL or the platform gives every login are not closed here, because closing them changes
  ground the old system stands on in the same database, or needs the platform's superuser: temporary objects
  (PUBLIC's TEMPORARY on the database — taking it from PUBLIC and handing it back by name is the old window's
  defect, BUILD.md §1); large objects; and the platform's privileged extensions, which any login may create and
  **drop**. The last is the heavy one: it reaches `pg_net`, `http` and `dblink`, and a drop can take what depends
  on an extension with it. Pinned in §8 B.10, enumerated in piece 7's allow-list, closed at stage 5 in the
  platform's own configuration, where the database is the foundation's alone.
- **A login may change its own password** — PostgreSQL allows every role that; such a statement is written to the
  log with what it sets. The install step puts the file's password back on its next run.
- **That the plain password never reaches the server is read, not proven**: the server stores what it is sent as a
  verifier either way. The lead reads `logins.ts` for it; A.1 proves the verifier is PostgreSQL's own form.
- **A failing `alter role` inside the step writes the verifier to the server's log** (§3). Step 2 reads the roles
  first, so it takes a role removed between that reading and the write. A verifier of a 256-bit random password
  opens nothing.
- **The file's mode is checked, an access-control list on it is not** (the old `construction-window.env` carries
  one). The state directory is mode 700 and made by the bench.
- **Default privileges are per database.** The two rows stand in the database the chain ran on; that is the only
  database the foundation lives in.
- **The real chain's files are not protected by this piece's lock** (piece 2's audit, F4 — decided in piece 6): the
  tests read what stands on the server, not the files' text, so a changed file must still make the same state.
- **The installer reads every table of `os` without saying `set role`** — and so does every member of
  `pg_read_all_data` (§3). Who is one is piece 7's enumeration.
- The runner on the real target logs in as the bench's installer. A runner that is not the ledger's owner is stage
  5's (piece 3 §12, not built).

## 10. Done when

`pnpm foundation:typecheck` exits 0; every case of `foundation/tests/roles/` is green on a clean copy through the
lock; the locked cases of pieces 1–4 are green, untouched; `pnpm foundation:verify --all --rev HEAD` says
`LOCK_GREEN` for pieces 1–5 and `red=0`; the old system's typecheck and a frozen install are as before; the first
green run on the real target is in `evidence/`.

## 11. After the blind audit (`SOL.md` — GPT-6.2 Sol, xhigh) — the contract as corrected

Sol: five A, five B. The roles' SQL on a clean install, the owner's default privileges, the published port, the
passes' ordinary path, the target's separation and the lock's verdict stood after attempted refutation. What fell is
the install step outside its ordinary path, and the tests' reach into those paths. **Each finding was weighed
against what the piece is for** — after the chain and a green install step: the five roles are exactly §4's; `os`
and what stands in it are the owner's; PUBLIC and the logins hold nothing there; each login comes in from outside
the container with its own password and in no other way; and nothing secret stands anywhere but in the file and in
the server's own store. A finding that touches that is taken, whatever its grade; one that hardens the step against
a hand at the installer's own prompt in the same second, or against the operator's own machine, is not built, with
the reason; one whose instrument is another piece's is carried there by name. Where this section and §3–§9 differ,
this section holds. The mechanisms were measured first (`evidence/measure-corrections.sh`, `.out`, `m6.cjs` — a
helper's run, 2026-11-23; C1–C6 below are its sections).

**Taken — tests first, then code:**

1. **`LOGINS_SET` is said only after each login came in** (Sol A4, A1, A2). After the commit the step logs in as
   each of the four over TCP with `loginConnectionString(<role>)` — the address every later user of the file gets —
   and asks who it is. The first, by §6's order, that does not come in or is not itself: `LOGINS_REFUSED <role>
   cannot-log-in`, exit 6; the file and the verifiers stand as the step set them. So an expired password, a
   connection limit of 0 (measured C5: `28P01`, `53300`), a file that parted from the server and an address that
   reads a password otherwise than the verifier was computed from are all one refusal, proven by the act instead of
   enumerated from the catalogue. The step's own stderr may say the SQLSTATE; never anything of the password.
2. **A kept file is a file the step could have written** (Sol A1). The file is opened without following a link and
   judged on the open descriptor: a regular file, this user's, mode 600 exactly; of §6's shape; each password
   present is 43 characters of the base64url alphabet; no two alike. Anything else is a file that does not stand:
   the step mints four and replaces it (a password that lay in an open file is not kept), and
   `loginConnectionString` answers `no-secret`. With this, every password the step ever hands the server is one it
   minted — §9's "a verifier of a 256-bit random password opens nothing" is true of every verifier.
3. **The file is written whole** (Sol A2): the writing loops until every byte is taken (`writeFileSync` on the
   descriptor), not one `writeSync` whose count nobody read. Read in the diff, not proven: a short write cannot be
   made to happen from a test.
4. **A failing `alter role` says nothing of the verifier** (Sol A3, B3; measured C1). The `do` block catches the
   failure of its own `alter role` — `when query_canceled or others` (`others` does not take a cancel: measured) —
   and raises one of its own: the same SQLSTATE, the message `the server refused the verifier of <role>`. Measured
   for a role that is gone, a lock that times out, a row changed by another session and a statement cancelled: 0
   lines of the server's log hold the verifier and the client's error has no context of it; in the form that stood,
   1 line each. The step passes that message on, and its transaction says `lock_timeout = '5s'` first — it holds
   the host lock and must not wait for ever behind an open transaction on a role's row (measured: it waits).
5. **The transaction that carries the verifiers keeps bound values out of the log** (Sol A3; measured C4). The
   platform lets the installer turn statement logging on (`supautils.privileged_role_allowed_configs`), and with
   it a bound verifier is written to the log on the green path (measured: 1–2 lines). The transaction's first
   settings are `log_parameter_max_length = 0` and `log_parameter_max_length_on_error = 0`, local to it. A server
   that refuses the installer these settings refuses the step before a verifier is sent — loudly.
6. **The first file fixes what a new role gives its maker** (Sol B1; measured C2). `0001-roles.sql` begins with
   `set local createrole_self_grant to '';` — the runner applies a file in one transaction, and the setting holds
   for the file's statements and dies with it (measured by replaying the runner's two statements). Without it, an
   installer whose own setting is `set, inherit` — it may give itself that — becomes an inheriting member of every
   login. For `os_owner` the file's own `grant` already narrows the row (measured: the same row is updated, Sol's
   reading there did not hold); for the four logins nothing did. The file's bytes change now, while no ledger
   anywhere holds them.
7. **Where the owner of `os` is already the one who runs, no role is said** (Sol B2; measured C6: `set role` to
   oneself changes `current_setting('role')` from `none` to the name). §5's "nothing changes" for the fixtures of
   pieces 3 and 4 is then true to the letter, in both passes.
8. **The tests' own faults** (Sol B4, B5): the refusal of `os_owner` is tried with a **correct** password too — only
   then does NOLOGIN answer (`28000`; with none or a wrong one a LOGIN role answers the same `28P01`: measured C5),
   so the case could not go red for the property it names; the expected address is spelled, not computed by the
   function under test; a command's output is searched for the shape of any salt and any key (`[A-Za-z0-9+/]{22}==`,
   `[A-Za-z0-9+/]{43}=`), not only for the verifiers that were stored, before any of it is shown; the extension
   case drops only what its own `create` made.
9. **An extension can be put into `os` by any login — pinned** (Sol's UNVERIFIED, measured C3). `create extension
   hstore schema os`, and `alter extension … set schema os`, succeed for a login that holds neither USAGE nor
   CREATE on `os`: 60 functions, 4 types and 20 operators of `supabase_admin` stand in `os`. The chain sees it at
   once — `CHAIN_RED manifest offences=60 applied=0`, exit 1 — and is green again when the login drops it. It
   cannot be closed from the chain (the list is the platform's configuration); it is pinned in B.10 with the
   chain's red answer, said in §9, and carried to piece 7 and stage 5 with the limit it sharpens.

**The tests asked for** (each asserting what stands afterwards from a session of the test's own; "red today" names
those the code that stands must fail):

- *Item 1, red today:* `connection limit 0` on `os_executor` → `LOGINS_REFUSED os_executor cannot-log-in`, exit 6;
  put back; `logins` green and all four come in. (An expiry cannot be put back to none without the platform's
  superuser; it meets the same refusal — C5 — and is not made a case.)
- *Item 2, red today:* the standing file made mode 644 → `logins` is green, the file is 600 again and holds four
  new passwords, the old are refused; the same for a symbolic link in its place (the link's target untouched), for
  two logins holding one password, and for a password of another form (`a%41…`, 43 characters). Without the bench:
  `loginConnectionString` on a file of mode 644, on a link, and on a file with such a password → `no-secret`.
- *Items 4 and 5 and Sol A2, red today:* the installer holds an open transaction that altered `os_engine`, the
  file's `sysid` is changed so that four are minted; `logins` → exit 1 within the lock's timeout, its output holds
  no secret, **the log's window holds no `SCRAM-SHA-256$` at all**, every stored verifier is as it was (by digest),
  and the file's passwords are refused — the file is ahead of the server; the transaction rolled back, the next
  `logins` is green with the file as it stood and all four come in. And with statement logging turned on for the
  installer's sessions (role-level, by the installer; put back), a green `logins` leaves no `SCRAM-SHA-256$` in
  the log's window.
- *Item 6, red today:* the real chain is applied by an installer whose own `createrole_self_grant` is `set,
  inherit` (set before B.2, put back after it): B.3 pins every membership row of the five — member, grantor,
  admin, inherit, set — exactly: one row each granted by the platform (`admin`, no `inherit`, no `set`), and for
  `os_owner` one more, the installer's own (`set`, no `inherit`, no `admin`); nothing else.
- *Item 7, red today:* on a fixture whose `os` is the runner's own, a vocabulary's column whose default is
  `current_setting('role')` reads `none` after the reference pass.
- *Item 8:* as said there. *Item 9:* B.10, for each login; the chain's red answer once.
- *Pins (green today, kept so that a change is seen):* `set session authorization os_owner` refused each login
  (`42501`); a second function file after one whose text ends with `reset role` is still the owner's; a schema `os`
  whose owner the runner may not `SET ROLE` to, met by the reference pass → `pass-failed` at its first file by
  name; the order of §6 step 2 — one login with two faults says the first reason, two faulty logins say the first
  login.

**Not built, with the reason:**

- **The chain green over a wrong owner of `os` or of an object in it** (Sol A5 — a restore that drops owners, with
  its ledger). True, and not the runner's to see: its green says that every file is applied and the passes ran; that
  what stands is what the chain makes — owners, grants, default privileges, the roles' attributes and memberships —
  is the snapshot's proof, piece 6, the next piece. A check of owners inside the runner would be a second, partial
  snapshot. **Carried to piece 6 by name:** an owner changed on `os` and on one object in it is one of the changes
  that must turn its proof red, and its contract says where the proof stands before a restored database is believed.
- **A role or a membership changed by another session between the reading and the write** (Sol A4): every command
  of the bench runs under the host lock; what is left is a hand at the installer's own prompt in the same second,
  which can change the role a second after any check as well. The standing state is piece 6's and piece 7's.
- **The step's catalogue reading widened** to memberships *of* a login, INHERIT, role settings, the installer's
  ADMIN (Sol A4): step 2 refuses what makes a login more than a login; the roles' whole profile is pinned on the
  fresh chain by B.3 and standing in the snapshot (6). Item 1 answers "usable".
- **A crash between the file and the server, a lost answer to the commit, the directory's own sync, a left
  `.writing` file** (Sol A2): the step failed or never answered, and it said so or said nothing; the next `logins`
  heals either order — the file kept and its verifiers set again, or four minted anew (pinned above). A left
  `.writing` file is mode 600 in a directory of mode 700 and holds passwords no server was told.
- **The shell's `PGOPTIONS`** (Sol A2, A3): the driver takes it (measured C4.a); it can make the step fail, loudly,
  and cannot turn logging on at start-up (`42501`); with item 5 it cannot reach a verifier either.
- **The verifier returned by `set_config` to the client** (Sol A3): it returns to the process that computed it, on
  the wire that carried it there.
- **Told to stop, the step finishes** (Sol B3): its work is two writes that end within a second and agree with
  each other; it then ends with the signal's exit code, as the bench's other commands do, after saying what is true.
- **A role reset by a trigger inside the reference pass; a function file that alters other things as the owner**
  (Sol B2): the chain's own files, written by an authorised hand and read in their diff; after a reset the
  installer is refused every writing in `os` (§3), so the pass fails loudly; what a file granted or altered is the
  snapshot's to show.
- **The ledger's reading refused "by another rule"** (Sol B4): the case asserts the act — a login cannot read the
  ledger; which privilege is missing is B.4's. **B.2's numbers** stay open for later pieces' files; the exact four
  of this piece are in `evidence/first-run-on-the-real-target.log`.
- **`down` at the module's end, whatever happened; the guard on a login's own connection** (Sol B5): the module is
  given the one bench (it begins with `fresh`, which removes what stands), and a half-made instance is what `down`
  is for; a login's password opens this cluster alone.

**§9, corrected and added:** "a failing `alter role` writes the verifier to the log" is gone (item 4). "A login may
change its own password" stands, and beside it: **a login may give itself a persistent setting** (`alter role
os_engine set search_path = …` is accepted — measured C3) and may hold an advisory lock, the chain's own key among
them, which stops an install loudly. **Any login can put a privileged extension into `os`** (item 9). All three are
piece 7's to enumerate and stage 5's to close. **A server that logs every statement with its bound values** is
answered by item 5 for this step; what else the platform's logging and audit extensions write is stage 5's, with
the secret store.

## 11a. What the corrections' tests pinned beyond §11 (read and accepted by the lead)

55 cases: 20 without the bench, 35 ordered steps. Written by an Opus 5.5 hand; read case by case against §11 by an
Opus helper, who found four places where wrong code could pass; a second hand closed them (1, 2, 5 and 10 below).
The lead read the three new case files and the guard, and ran them on the code that stood
(`evidence/lead-run-on-the-corrections-tests.log`: 4 red of 20; the ordered module red at B.3, ten membership rows
against six).

1. **A refused verifier is said with its SQLSTATE:** the step's last line holds `the server refused the verifier of
   <role> (<SQLSTATE>)`, exit 1 — `55P03` for the lock's timeout, `57014` for a cancel.
2. **The row held is the last login's** (`os_reader`): a step that committed role by role would have changed three
   verifiers before it failed — "all four in one transaction" is pinned by it. **The cancel path is a case of its
   own:** the installer's own `statement_timeout = '2s'` (role-level, accepted, put back) ends the wait before the
   lock's timeout does; a block that caught `others` alone would write the verifier to the log there.
3. Item 1: the kept file is untouched (digest, inode, time, mode); each stored verifier is new and is the verifier
   of the file's password under its own salt; `os_executor`'s own password meets `53300`, the other three come in.
4. Item 2: "new" is none of the passwords that lay in the file before the change or in it; a minted password is
   exactly 43 characters (B.7 said "at least"). Without the bench each of the four roles is asked of a faulty
   file: the file is judged whole, not the asked role's password alone.
5. **A window of the log is closed by a second line of the case's own**, and both lines are seen before any line
   is counted: a line the container wrote late cannot make "none" true by being absent.
6. Item 5: `alter role postgres set log_min_duration_statement = 0` is accepted at role level; with it the code
   that stood wrote 8 lines holding a verifier on the green path. `log_parameter_max_length_on_error` has no case:
   the statement that fails carries no bound value — read in the diff, not proven.
7. Item 7 is asked of both passes: a function file's own `do` refuses any role but `none`.
8. Item 9: "all `supabase_admin`'s" is said of the routines the extension brought into `os`, so a later piece's
   own functions do not break it; B.10 no longer pins the extension made in its default schema.
9. Item 8: `os_owner`'s throwaway verifier travels as a parameter, inside B.8, after B.7 has read its log.
10. The order pin tells role order from reason order: `os_executor` a member and `os_reader` given `createdb` →
    `LOGINS_REFUSED os_executor member`.

## 11b. What the corrections' code settled beyond §11 and §11a (read and accepted by the lead)

Written by an Opus 5.5 hand at high against the locked tests; the lead read the whole diff.

1. The file's reading and writing live in `foundation/bench/src/the-logins-file.ts`: one reader for the step and
   for `loginConnectionString`, the keep-or-mint rule beside it; `logins.ts` keeps the server's side and the proof.
2. "Mode 600 exactly" is said of all twelve permission bits: a setuid, setgid or sticky bit is another mode.
3. The file is opened non-blocking: a FIFO in its place is judged at once, not waited on under the host lock.
4. A reading that fails after the descriptor was judged is thrown — it is not "the file does not stand".
5. A refusal of the server inside the transaction that is not a verifier's — one of the transaction's own
   settings — is said `<its message> (<SQLSTATE>)`, exit 1.
6. The installer's connection is closed before the proof. A login that did not come in is named on stderr with
   the server's SQLSTATE or the driver's code — never a message, which may hold the address.
7. Item 7 is one clause of the catalogue reading both passes share (`one-pass.ts`): no row when the owner of `os`
   is `current_user`, so neither pass says a role.

**The verdict:** `evidence/lead-run-on-the-corrections-code.log` — typecheck 0; roles 20/20 and 35/35, passes
219/219, chain 133/133. `evidence/verify-at-the-corrections-commit.log` — `LOCK_GREEN` for pieces 1–5 at
`46115fd1`, `red=0 owed=7`; the old system's typecheck 0. `evidence/real-target-after-the-corrections.log` — on a
new instance `CHAIN_GREEN applied=2 standing=2 functions=0 reference=0`, `LOGINS_SET logins=4`, and again
`applied=0` and `LOGINS_SET`; the file mode 600. No second audit round (the door): the corrections rest on their
tests, read by a third hand, and on the stage's audit (piece 14).
