# Piece 15 (principals) — fact sheet, read 2026-12-08 at HEAD 781bc822 (working tree)

Paths are under `/home/dxb/DxB Global OS/` unless absolute. `F/` = `foundation/`, `T/` = `foundation/tests/`.
Lock membership measured by reading every `F/locks/piece-*.json` `protected` map (script
`/tmp/claude-1000/s/394634804973/scratchpad/locks.py`). Lock dirs: piece-1 bench · 2 lock · 3 chain · 4 passes · 5 roles ·
6 outside+snapshot+upgrade · 7 separation · 8 liveness · 9 broadcast · 10 clock · 11 additions · 13 auditor+bench-command
(piece-12 has no lock: `F/locks/inventory.json`). No lock protects any `db/` file or `F/bench/src`, `F/bench-command/src`.

Contract anchors: the-chain.md §8 step 2 = `F/contracts/the-chain.md:273-280`; §9 first row = `:320`
("it commits what it expects of the rows — the real rows' expected text for the clean build, the expected difference
for the upgrade, with data in the table it touches; forced row security lifted and put back in the same file").
Also spelled in the contract and moved by a new file: `:88-89` ("today `a32292c9`, which holds all seven schema files"),
`:105-106` ("today its row in `os.liveness`"), `:162-164` (§4 roles table: what each login holds), `:231` ("24 lines").

## 1. What moves

Assumptions behind "moves": 0008 adds one ordinary table in `os` (not a vocabulary), seeds N rows in it, and the
door `fn_actor` is made by the functions pass. Line numbers are where the spelled value stands today.

### 1A. Moves by necessity — 34 files, under 6 locks (6, 7, 8, 9, 10, 13)

| # | File | Line(s) and what is spelled | Locks |
|---|---|---|---|
| 1 | T/snapshot/expected/real.snapshot.txt | 656 lines; ledger lines 599-606 end at `ledger 7 0007-clock-engine.sql`; 13 `relation` lines; 7 `function` lines | 6,7,8,13 |
| 2 | T/snapshot/expected/fixture.snapshot.txt | ledger 659-668: real 1-7, then `ledger 8 9003-inside.sql`, `ledger 9 9004-outside.sql` (both shift) | 6,7,8,13 |
| 3 | T/upgrade/expected/b.snapshot.txt | ledger 673-683: `ledger 10 9005-…`, `ledger 8 9003`, `ledger 9 9004` (shift) | 6,7 |
| 4 | T/upgrade/expected/a.rows.txt | 12 lines; rows of os.liveness, os.parts, os_clock.version (fixture chain = real files + fixture) — principals rows enter | 6,7 |
| 5 | T/upgrade/expected/b.rows.txt | 13 lines, same | 6,7 |
| 6 | T/snapshot/fixtures/the-chains.ts | :22 `REAL_SCHEMA_FILES = [... "0007-clock-engine.sql"]`; :3,:21,:64 "seven"; :29 `THE_REAL_CHAINS_DOOR`, :37-38 `THE_BROADCAST_DOOR(_IDENTIFIED)` (a third door has no constant) | 6,7,8,9,10,13 |
| 7 | T/snapshot/fixtures/changes.ts | :33-37 `dropTheRealChainsDoors` drops `[THE_BROADCAST_DOOR, THE_REAL_CHAINS_DOOR]` | 6,7,8,9,10,13 |
| 8 | T/snapshot/cases/clean.ts | :73 `"CHAIN_GREEN applied=7 standing=7 functions=2 reference=0"` | 6 |
| 9 | T/snapshot/cases/the-fixture.ts | :63 `applied=2 standing=9 functions=3 reference=1` (standing) | 6 |
| 10 | T/snapshot/cases/the-vocabulary-extension-outside.ts | :13 `applied=0 standing=9 functions=3 reference=1` | 6 |
| 11 | T/snapshot/cases/routines-policies-grants.ts | :80 `applied=0 standing=9 …` | 6 |
| 12 | T/snapshot/a-file-left-out.test.ts | :48 `applied=8 standing=8 …`; :55 `"ledger 9 9004-outside.sql …"`; :82, :89 `standing=9` | 6 |
| 13 | T/snapshot/without-the-bench.test.ts | :243 case name "fixture: the real seven, then the fixture's own" (values derived from REAL_SCHEMA_FILES :239,:244) | 6 |
| 14 | T/liveness/on-a-fresh-instance.test.ts | :65 comment, :67-68 `"the real chain is seven schema files and two function files …"` / `toBe("CHAIN_GREEN applied=7 standing=7 functions=2 reference=0")` | 8 |
| 15 | T/liveness/cases/the-chain-again.ts | :18, :28 "seven"/"two function files"; :31, :51, :64, :73, :84 `applied=0 standing=7 functions=2 reference=0`; :51 `ROWS_KEPT rows=4 sequences=0` ("the three of os.liveness and the clock's version row") | 8 |
| 16 | T/liveness/cases/every-door-in-the-house-form.ts | :70 `THE_REAL_CHAINS_DOORS` = broadcast + liveness_beat; :107-109 `THE_VERDICTS_WITH_THE_PLANTED` opens with the same two; :141 case name "the real chain's two doors" | 8 |
| 17 | T/separation/cases/text-clean.ts | :16-17 `applied=7 standing=7 functions=2 reference=0` | 7 |
| 18 | T/separation/cases/text-definer.ts | :37 "of the 8 SECURITY DEFINER routines … the real chain's two doors"; :44 `expect(definers.length).toBe(8)` (fn_actor is a definer → 9); :39 `named.size).toBe(84)` moves only if a grant line names it | 7 |
| 19 | T/outside/cases/the-build.ts | :102-103 `applied=5 standing=7 functions=2 reference=0` + "two doors"; :124 standing=9; :139 standing=10; :144 standing=11; :122 "two doors" | 6 |
| 20 | T/outside/cases/the-third-file-on-shapes.ts | :145-146 `applied=5 standing=7 functions=2`, "the two doors"; :154 `differing(...)` = file's six + the two doors + clock's five | 6 |
| 21 | T/outside/cases/the-texts.ts | :123 the root's file names spelled whole: `["0001-roles.sql", … "0007-clock-engine.sql", "9003-inside.sql", …]` | 6 |
| 22 | T/outside/cases/pinned-limits.ts | :49 `applied=1 standing=12 functions=3 reference=1` | 6 |
| 23 | T/clock/on-a-platform-closed-to-public.test.ts | :131, :135 `["CHAIN_GREEN applied=2 standing=7 functions=2 reference=0"]` (goes on from 0006; :117-120 `applied=5` stays) | 10 |
| 24 | T/upgrade/upgraded.test.ts | :87 standing=9; :118, :132, :141, :142 `expectKept(…, 9, 2)`; :138 standing=10; :146 standing=11 | 6 |
| 25 | T/upgrade/clean.test.ts | :24-33 `CLEAN_B_ROWS` (hand-written rows text holding the real rows); :49-50 standing=10; :63 standing=11 | 6 |
| 26 | T/upgrade/cases/the-texts.ts | :37 `"ledger 10 9005-grade-size-notes.sql …"`; :95-98 "the real seven … ledger 10" | 6 |
| 27 | T/upgrade/cases/after-c5.ts | :45-… `C6_TEXT` (hand-written rows text with the real rows); :119 `"ROWS_KEPT rows=17 sequences=2\n"` | 6 |
| 28 | T/upgrade/fixtures/the-roots.ts | :40 `C_LEDGER_LINE = "ledger 11 9006-rows-decide.sql …"` | 6,7,8,13 |
| 29 | T/auditor/fixtures/the-lists.ts | :35-50 `RELATIONS` ("The thirteen relations"); :58-70 `FUNCTIONS` ("The seven functions"); :112 "these sixteen" | 13 |
| 30 | T/auditor/cases/before-the-call.ts | :57 case name "thirteen relations … the seven functions" (values from the-lists) | 13 |
| 31 | T/auditor/cases/who-it-is.ts | :33, :40 case names "thirteen relations", "seven functions" | 13 |
| 32 | T/auditor/cases/it-reads.ts | :67 case name "seven definitions" | 13 |
| 33 | T/auditor/without-the-bench.test.ts | :29 "the thirteen relations", :35 "the seven functions" | 13 |
| 34 | T/auditor/fixtures/the-growth.ts | :3 comment "relrowsecurity false on all thirteen" | 13 |

Of these, 13, 30-34 change only words (case names/comments); a case name is a recorded case of its lock.
The bench grants its auditor SELECT on every table generically (`F/bench/src/auditor.ts:127-128`) and the look
explains a grant per committed `relation` line (`F/bench-command/src/look.ts:66-70`) — nothing to spell there.

### 1B. The real chain's counts spelled in piece 13's MADE WORLD — do not move by necessity (pure model, measured copies)

All piece-13. `T/bench-command/fixtures/the-model.ts:205` answers `CHAIN_GREEN applied=7 standing=7 functions=2
reference=0` and :236 `ROWS_KEPT rows=4 sequences=0` whatever the repository holds; texts are the measured copies
`T/bench-command/fixtures/measured/{clean,audited}.{snapshot,outside,separation}.txt` pinned by SHA-256
(`fixtures/the-texts.ts:44-52`). Spellings: `the-whole.test.ts:158,166`; `fixtures/the-run.ts:221-241`
(`"04"/"18"/"20"` applied=7…, `"05"/"21"` `SNAPSHOT_EQUAL lines=656`, `"08"` `kept=clean.rows.txt lines=5`,
`"10"` `lines=672`, `"13"/"22"` `ROWS_KEPT rows=4`); `fixtures/the-ways.ts:30-43`; `fixtures/the-texts.ts:131-145`
`CLEAN_ROWS` ("The rows of the clean real chain (measured 2026-12-07)") / `GIVEN_ROWS`. The real-instance tests
(`the-proof-on-a-real-instance.test.ts:117-134`) spell no chain count (files= is computed).

### 1C. Moves only if 0008 / fn_actor reach that far

| Condition | File:line | Lock |
|---|---|---|
| a grant to a non-chain role (e.g. `authenticated`) or a dependency across the line | T/separation/expected/real.separation.txt (234 lines); T/separation/cases/text-definer.ts:39 (84) | 7 |
| anything outside the covered schemas | T/outside/expected/real.outside.txt (24 lines; also fixture.outside.txt 82, further.outside.txt 136) | 6,7 |
| USAGE on `os` to anyone outside the five | T/roles/cases/the-roles.ts:101-106 (B.4 "no one outside the foundation's five holds a privilege on it") | 5 |
| a platform API role may call into `os` | T/separation/cases/attempts-other-direction.ts:18-24, :69 (C.7: authenticator as itself/anon/authenticated/service_role "refused at the schema (42501) every operation") | 7 |
| row security or a policy on os.principals | T/auditor/cases/before-the-call.ts:66-73 (`relrowsecurity or relforcerowsecurity` count `toBe(0)`; policies in the three schemas `toBe(0)`) | 13 |
| os.principals made a vocabulary | its rows go into the snapshot and out of the rows texts (`T/upgrade/fixtures/the-rows-form.ts:13` `NOT_ROWS_TABLES`) | 6,7,8,13 |

Totals: 1A — 34 files under 6 locks (by the lock script: piece-6: 22 files, piece-13: 11, piece-7: 10, piece-8: 8, piece-10: 3,
piece-9: 2 — the two shared snapshot fixtures). 1B — 6 code files + measured texts, all piece-13, not forced.
1C — 7 files under locks 5, 6, 7, 13, conditional.

## 2. The rows proof today

- `T/upgrade/real/rows.sql` — 5 lines, only UPDATEs of os.liveness:
  ```
  -- The rows the real chain's upgrade is owed with (piece 6b §7, piece 8 §7): given by the bench's superuser to the
  -- chain at from.txt, before the upgrade. Of the three rows of os.liveness that 0004 writes, the engine's is observed
  -- answering and the executor's failed with its text, each at a fixed time; the intake's is never observed.
  update os.liveness set observed_at = '2026-11-29 01:00:00+00', observed = 'answers' where id = 'engine';
  update os.liveness set observed_at = '2026-11-29 01:05:00+00', observed = 'failed', failure = 'the socket closed' where id = 'executor';
  ```
- `T/upgrade/real/from.txt` — `a32292c9d039b0e2f050e7ad57f70037e027dd4b`.
- `T/upgrade/expected/a.rows.txt` (whole, 12 lines):
  ```
  rows-format 1
  row os.liveness {"id": "engine", "kind": "process", "login": "os_engine", "failure": null, "observed": "answers", "readiness": null, "observed_at": "2026-11-28T09:00:00+00:00"}
  row os.liveness {"id": "executor", "kind": "process", "login": "os_executor", "failure": "the queue did not answer", "observed": "failed", "readiness": null, "observed_at": "2026-11-28T09:05:00+00:00"}
  row os.liveness {"id": "intake", "kind": "process", "login": "os_intake", "failure": null, "observed": null, "readiness": null, "observed_at": null}
  row os.parts {"id": 10, "qty": 1, "code": "P-1", "kind": "bolt", "amount": 0.3333, "ratio4": 0.1, "ratio8": 0.0000001}
  row os.parts {"id": 20, "qty": 2, "code": "P-2", "kind": "nut", "amount": 12.5000, "ratio4": 0.5, "ratio8": 0.30000000000000004}
  row os.parts {"id": 30, "qty": 3, "code": "P-3", "kind": null, "amount": null, "ratio4": null, "ratio8": null}
  row os.parts {"id": 40, "qty": 4, "code": "P-4 one\\ntwo\\\\three\\rfour ş", "kind": "bolt", "amount": -7.0001, "ratio4": 1.25, "ratio8": -0.000000025}
  row os.parts {"id": 50, "qty": 5, "code": "P-5", "kind": "nut", "amount": 0.0000, "ratio4": -0.75, "ratio8": 100}
  row os_clock.version {"bam_on": null, "cron_on": null, "flow_on": null, "version": 36}
  sequence-position os.parts_id_seq 50 called t ascending t
  sequence-position os.ticket_seq 110 called t ascending t
  ```
  Row line spelling: `row <schema.table> <one JSON object>`; sequence line `sequence-position <seq> <last_value>
  called [tf] ascending [tf]`; first line `rows-format 1`; lines sorted by bytes; final newline
  (`T/upgrade/fixtures/the-rows-form.ts:7-10`, judge `:16-37`; `F/chain/src/rows/text.ts:7`).
- Proof 3 in the bench command: `F/bench-command/src/steps.ts:146-165` — 15 upgrade-from (`upgrade-from.ts:13` reads
  from.txt), 16 up, 17 fresh inventory, 18 `chain up --root <from>`, 19 rows taken → rows.sql given
  (`rows-given.ts:20` `ROWS_SQL = "foundation/tests/upgrade/real/rows.sql"`) → rows taken → seen-given (the two texts
  differ), 20 `chain up`, 21 `snapshot --check`, 22 `rows --kept before.rows.txt` (`:111`, says `ROWS_KEPT `),
  23 outside, 24 separation. The clean leg keeps `clean.rows.txt` (step 08, `:124`) and checks it kept at 13 (`:144`).
  No step compares a rows text to a committed file.
- **A committed "real chain's rows after a clean build": NO** as a file or a bench step. Nearest: `CLEAN_ROWS`
  `T/bench-command/fixtures/the-texts.ts:131-137` (model-only constant); the real rows embedded in fixture-chain
  texts `T/upgrade/clean.test.ts:24-33` (`CLEAN_B_ROWS`), `T/upgrade/cases/after-c5.ts:45-…` (`C6_TEXT`), a/b.rows.txt.
- **A committed "expected difference of an upgrade": NO** — no file, no format, no command. `grep -rn "expected
  difference"` under `F/` finds only `the-chain.md:320`.
- **Can anything today assert "exactly these new rows and no others"? NO via the command.** `rows --kept` reports only
  rows of `before` lost and sequences gone back (`F/chain/src/rows/text.ts:200-230`; `command.ts:51-54`); the count
  it prints is before's (`text.ts:229-230`); the contract says "New columns and new rows cost nothing"
  (`the-chain.md:248-249`). The only exact assertion in use is a test comparing `rows` stdout byte for byte to a
  text: `expectRowsPrinted` (`T/upgrade/fixtures/the-rows.ts:33-37`), used at `upgraded.test.ts:117,131,140`,
  `clean.test.ts:55,65`, `after-c5.ts:85` — all on fixture chains. Piece 15 must make the place/format/command.
- OPEN-CONDITIONS (`.planning/quick/20261117-temel/stage-0/piece-14/OPEN-CONDITIONS.md`), verbatim:
  - :88 `| 49 | 6b | B 336–338 | "For the piece that first changes a populated table (stage 1): … lifts the force … and puts it back in the same file" | HOME §12 | P 1258 "6b \| … forced row security lifted and put back in the same file" → "stage 1, the first such piece" |`
  - :90 `| 51 | 6b | B 338–339 | "a change that means to alter what rows hold commits the difference it expects (SPEC §9)" | HOME §12 | P 1258 "the first versioned change to a populated table commits the difference in rows it expects" |`
  - :91 `| 52 | 6b | B 339–341 | "For the piece that first gives the real chain a table (piece 8): it writes …/real/rows.sql" | CLOSED | B 515–520 "6b's debt, paid otherwise than worded" |`
  - :132 `| 93 | 8 | B 528–529 | "For piece 9: the first upgrade that carries rows through new files is yours — run piece-8/evidence/real-upgrade.sh" | CLOSED | S9 §10 304–306 "the real chain's upgrade … carries the three rows" |`
  - :175 `| 136 | 10 | B 624–626 | "For every later real file: the rows text reads every table … a rows proof is taken with the engine stopped" | RULE | BUILD-only |`
  - :261 `| 1258 | the first versioned change to a populated table … | 6b | yes — B 336–339; but the third item of that sentence, "a changed signature is drop function if exists" (B 338), is left out | — |`
  No row of piece 14 itself (:243-245, rows 204-206) names seeding, the rows proof or row security.

## 3. How a test reaches the database

- Installer: `onTheInstance` `T/chain/fixtures/throwaway-database.ts:50-54` — `connectionString()` (user `postgres`,
  `F/bench/src/bench.ts:16-18`), then `assertFoundationTarget`. Owner: `inTheOwnersSession`
  `T/liveness/fixtures/the-table.ts:29-33` (installer + `set role os_owner`); `asTheInstaller`/`asTheOwner`
  `T/snapshot/fixtures/changes.ts:13-26` (one transaction; owner = `set local role os_owner`). Superuser:
  `asTheSuperuser` `T/snapshot/fixtures/superuser.ts:34-37` (`docker exec … psql -U supabase_admin`).
- Service login: `asLogin(login, work)` `T/roles/fixtures/tcp-logins.ts:41-50` (TCP, own session); address from
  `loginConnectionString(role)` `F/bench/src/logins.ts:65-69` (password from the logins file). `asItself`
  `T/liveness/fixtures/the-callers.ts:19-23` = asLogin + checks `current_user session_user` both the login; `beatBy`
  :26; `ROW_OF`/`CALLERS` :11-13. Other exports of tcp-logins: `whoComesIn` :53, `expectComesInAs` :60,
  `everyLoginComesIn` :65, `expectTheInstallerComesIn` :70, `howRefused` :80, `expectEveryWayRefused` :111,
  `sqlstateOf` :122. the-table.ts: `rowsOn` :37, `theRows` :40, `rowOf` :43, `aReading` :51, `theOwnerSays` :55,
  `theRowKept` :59, `putBack` :65. looking.ts: `valueOf` :6, `columnOf` :15.
- The bench's connection helper logs in only the four: `FOUNDATION_LOGINS = ["os_engine", "os_executor",
  "os_intake", "os_reader"]` `F/bench/src/the-logins-file.ts:11` (type :12); plus `postgres` (bench.ts:16-18).
- **A test opening a session as `authenticator`: YES** — separation only: `asOutside`
  `T/separation/fixtures/attempts-outside.ts:21` (`withTheLocalPassword`) and `:29-33` (asLogin as the platform login,
  then `set role "<as>"`, then checks `${role} ${login}`); used with `{ login: "authenticator", as: "anon" |
  "authenticated" | "service_role" }` at `attempts-other-direction.ts:20-23` and `attempts-without-a-privilege.ts:21`.
  Lists fixed in `T/separation/fixtures/attempts-classes.ts:14` (`api: ["anon", "authenticated", "authenticator",
  "service_role"]`) and `attempts-other-direction.ts:18-27`. Also named in `T/bench-command/the-witness.test.ts:23`.
- **Sets `request.jwt.claims` or calls `auth.uid()`: NO.** `grep -rn -E "request\.jwt|auth\.uid" F/` (excluding
  node_modules, supabase) hits only `T/separation/cases/text-real-public-outside.ts:55`, which lists `auth.uid()` as a
  catalogue object; `grep -i "jwt|claims"` adds only setting names (`app.settings.jwt_secret`, `jwt_exp`).
- Broadcast's signed-in client: `T/broadcast/fixtures/the-clients.ts:49-58` reads API URL + anon and service keys from
  `supabase status -o json` of `F/bench`; `:66-70` makes one test user through `auth.admin.createUser` with the service
  key (email confirmed); `:83-88` `signInWithPassword` on an anon-key client and takes `access_token`; `:91-95`
  `signedIn()` gives it to `client.realtime.setAuth`. HTTP requests carry `apikey` + `Bearer` (`:131-133`). So the
  platform's own auth/API path, not a database session.
- BENCH-FACTS (`.planning/quick/20261117-temel/stage-0/BENCH-FACTS.md`) — CAUTION: its header :1 says "construction
  engine as measured 2026-11-22" (port 54422, `db/migrations` 188 files, :5-11), not the foundation bench (port 54522,
  `F/bench/src/bench.ts:10`). Lines matching the asked words:
  - :19 `- Roles (login, super, bypassrls, createrole): postgres t f **t** t (not superuser; member of anon, authenticated, service_role, authenticator, pg_read_all_data, supabase_realtime_admin…); … authenticator t f f f; …`
  - :21 `- Who connects: tests and seed as `postgres` via DXB_DATABASE_URL (vitest env); tests switch with SET LOCAL ROLE authenticated (9 sites), anon (5), service_role (2). … Live sessions at measurement: supabase_admin (realtime ×7, pg_cron launcher, pg_net worker), authenticator (PostgREST 14.14), postgres (my psql).`
  No line names `auth.uid`, `request.jwt` or `session_user`.

## 4. The house form

`db/schema/0004-liveness.sql` (34 lines):
```
-- Life at rest (PLAN.md N.1): one row for each thing whose life is shown. A row keeps apart when the thing was last
-- observed and what was observed; both are empty until it is observed, and "unknown" is an observation — one that
-- could not tell. A failure carries its text and nothing else does; readiness is said where the thing has capacity.
-- An id, a login and a failure's text are never empty, and the time of an observation is a moment — never infinity,
-- which no reader could find overdue. Nothing about work stands here: work in flight is read from the runs.
-- A row is born with the thing it shows, in the file that makes that thing: here the three resident processes
-- that have a login. A process is the one kind that has a login, and it has exactly one: the door liveness_beat()
-- (db/functions) finds a session's row by it. The rows are data, not a vocabulary — what was observed is theirs.
-- No role is granted anything on the table: a service login reaches os by name, to call its doors, and no further.
set local role os_owner;
create table os.liveness (
  id          text primary key,
  kind        text not null,
  login       text unique,
  observed_at timestamptz,
  observed    text,
  failure     text,
  readiness   text,
  constraint liveness_id_check check (id <> ''),
  constraint liveness_kind_check
    check (kind in ('process', 'lane', 'channel_link', 'connector', 'tool_server', 'model_door')),
  constraint liveness_login_check check (((kind = 'process') = (login is not null)) and login <> ''),
  constraint liveness_observed_check check (observed in ('answers', 'failed', 'unknown')),
  constraint liveness_observed_at_check check (((observed_at is null) = (observed is null)) and isfinite(observed_at)),
  constraint liveness_failure_check
    check (((observed is not distinct from 'failed') = (failure is not null)) and failure <> ''),
  constraint liveness_readiness_check check (readiness in ('free', 'full'))
);
comment on table os.liveness is 'life at rest: a row for each thing whose life is shown, written through its doors';
insert into os.liveness (id, kind, login) values
  ('engine', 'process', 'os_engine'),
  ('executor', 'process', 'os_executor'),
  ('intake', 'process', 'os_intake');
grant usage on schema os to os_engine, os_executor, os_intake;
```
`db/functions/liveness_beat.sql` (22 lines):
```
-- A resident process says it is alive: the row whose login is the login of the calling session is marked observed
-- now, answering, with no failure. The caller names nothing — session_user is the role the session logged in as,
-- which a definer function does not change and a service login cannot set — so a process writes its own row and
-- no other. A login that has no row is refused: a beat that wrote nothing would be taken for life.
-- It runs with the owner's rights, names every relation and every type with its schema, and searches the temporary
-- schema last: a name left bare would be looked for in the caller's temporary schema first.
create or replace function os.liveness_beat() returns pg_catalog.void
  language plpgsql security definer set search_path = pg_catalog, pg_temp
as $door$
begin
  update os.liveness
     set observed_at = pg_catalog.clock_timestamp(), observed = 'answers', failure = null
   where login = session_user;
  if not found then
    raise exception 'liveness_beat: the login % has no row in os.liveness', session_user
      using errcode = 'no_data_found';
  end if;
end
$door$;
revoke all on function os.liveness_beat() from public;
grant execute on function os.liveness_beat() to os_engine, os_executor, os_intake;
comment on function os.liveness_beat() is 'door: a resident process marks its own row observed, answering';
```
`.planning/quick/20261117-temel/stage-0/piece-8/SPEC.md` (392 lines) `##` headings: :6 `## 1. What the piece leaves
standing` · :19 `## 2. The carry list (PLAN.md §2 K) — read once` · :32 `## 3. Measured facts (2026-11-28, the
foundation's bench, PostgreSQL 17.6) — not to be re-litigated` · :73 `## 4. The files **[lead]**` · :121 `## 5. The
tests, written before the code is committed` · :228 `## 6. The lock and the order of commits **[lead]**` · :241
`## 7. The real upgrade carries rows — after the audit's corrections **[lead]**` · :253 `## 8. Known limits, said
before the build` · :270 `## 9. Done when` · :277 `## 10. The blind audit (2026-11-29) — weighed by the lead`.

§5, its first 40 lines (:121-160), verbatim:
```
## 5. The tests, written before the code is committed

Two hands, neither writes the files of §4. Every run on the bench goes through
`evidence/bench-run.sh <red|green> <command…>`: it holds the bench for one hand at a time and puts the two files
into `db/` for `green`, and takes them out again — a hand sees its cases red without the files and green with
them. Every case carries an assertion (`--expect.requireAssertions`). A hand-written file stays under 20,000
bytes (the commit hook).

### T1 — piece 8's lock: `foundation/tests/liveness/` (new)

On a fresh instance, the real chain applied and the logins set; the acts are the service logins' own sessions
over TCP, the reading and the set-up are the owner's (BUILD.md: "tests first, as the service logins"; PLAN.md
§2 A: set-up acts of the owner and the behaviour of service roles are tested apart).

1. **At first:** exactly the rows `engine`, `executor`, `intake`, each `process`, with the logins `os_engine`,
   `os_executor`, `os_intake`; every observation column empty; each login named is a role that can log in.
2. **A process beats its own row:** after the executor's beat its row is observed between two readings of the
   server's clock taken around it, `answers`, no failure, readiness empty — and the engine's and the intake's
   rows are as they stood. *The executor cannot beat for the engine.* Then each of the three: its own row alone;
   a second beat of one moves that row's time forward and no other row.
3. **A beat ends a failure:** the owner marks a process's row `failed` with a text; that process beats; the row
   says `answers` and holds no failure.
4. **The caller names nothing and borrows no one:** `os.liveness_beat('engine')` is `42883`. As a service login,
   `set role` to another login and to `os_owner`, and `set session authorization`, are each `42501`, and a beat
   after each still writes the caller's own row alone. A temporary table `liveness` of the caller's with
   `search_path = pg_temp` is not what the door writes: the real row moves, the temporary one does not.
5. **No login reads or writes the table:** for each of the four logins, SELECT, INSERT, UPDATE, DELETE and
   TRUNCATE on `os.liveness` are `42501`; the rows are as they stood. A login makes nothing in `os`
   (`create table`, `create function`: `42501`).
6. **Who may call:** `os_reader` is refused (`42501`). PUBLIC, `anon`, `authenticated`, `service_role` and the
   installer hold no EXECUTE on the door — shown by an attempt where the bench lets a session become that role,
   by `has_function_privilege` where it does not, and said which.
7. **A login with no row is refused:** the owner removes a process's row; that process's beat is `P0002` with the
   message of fact 4; no row changed; the owner puts the row back.
8. **A second run of the chain keeps what was observed:** after beats, `chain up` answers
   `CHAIN_GREEN applied=0 standing=4 functions=1 reference=0`; every row read whole is as it stood;
   `rows --kept` on the rows taken before says `ROWS_KEPT`.
9. **The table's rules, as the owner:** each of the six kinds is taken; a kind outside them, a process without a
   login, another kind with one, a second row of one login, `observed` without its time and the reverse,
   `observed` outside its three words, `failed` without a text and a text without `failed`, a readiness outside
```

## 5. "A service login writes no table of os" and "the engine's eighteen rights"

- In `T/roles` there is NO per-table DML case for `os`. What roles holds: `cases/the-roles.ts:101` B.4 "the schema:
  os is os_owner's, no one outside the foundation's five holds a privilege on it, PUBLIC none and no login CREATE …"
  (schema-level only; :104-105 comment "USAGE reaches a login with its first door … this case must not forbid it");
  `cases/what-a-login-can-do.ts:123` B.9 "none can create: each login, as itself, is refused with 42501 a schema, a
  table and a function in os, …". Lock 5.
- The table-level refusals are in liveness, BY NAME of `os.liveness` only:
  `T/liveness/cases/no-login-reaches-the-table.ts:46` "T1.5 no login reads or writes the table: SELECT, INSERT,
  UPDATE, DELETE and TRUNCATE on os.liveness are each 42501 for each of the four logins …"; `:58` "T1.5 a login makes
  nothing in os …"; `:73` "§10.2.2 by the catalogue, no login holds a privilege on the table or on a column of it …"
  (has_table_privilege on `'os.liveness'`, :39-42). Lock 8. No case reads every table of `os` generically.
- The snapshot: no `grant relation os.…` line to any login; login grants on `os` are `grant function
  os.liveness_beat()` ×3 (:433-435) and `grant schema os … USAGE` ×3 (:562-564); os_clock grants to os_engine at
  :420-421, :437, :475-544, :569. `relation os.liveness … rowsecurity f force f` :626. The snapshot does not print
  rows that are no vocabulary's (`the-chain.md:222`).
- The eighteen: `T/clock/cases/the-logins-rights.ts:14` `THE_EIGHTEEN`; cases :111 "T1.3 the login's rights are the
  list — exactly: … the only grantee beside the owner is os_engine, and its entries are the eighteen …", :116 "T1.3
  nobody else holds anything …", :122 "T1.3 and nothing is handed out later by a default …";
  `cases/a-routine-fires-and-finishes.ts:39` "T1.4 a scheduled routine fires and finishes under the login's rights …";
  `cases/what-the-login-is-refused.ts:96, :118, :131` (T1.5). All lock 10. Not in `T/roles`.

## Not done / not measured
- Nothing was run (reading job): no counts were measured on a live instance; all values are as spelled in files.
- `T/separation/fixtures/attempts-sweep.ts` / `attempts-catalogue.ts` not read: whether separation's sweep reaches a new
  `os` table generically is UNVERIFIED.
