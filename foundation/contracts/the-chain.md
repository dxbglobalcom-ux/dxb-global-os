# The chain and its discipline

How the holding's database gets its structure, and how we know it is what the files say. True of the tree at
the commits of stage 1's piece 26 (2026-12-17): stage 0 after its audit's fixes, and stage 1's chain files — `0008`, principals; `0009`, his sign-in; `0010` and `0011`, the holding's shape, with the first three vocabularies; `0012` and `0013`, who works, the menu and the register — `0012` the first file that changes a table holding rows; `0014`, what stands fixed, the first file that hangs a trigger; `0015`, the events, the alerts and the fourth vocabulary; `0016`, jobs, parts and the law; `0017`, runs and the claim, the first doors through which a worker acts; `0018`, the desk; `0019`, memory, with the fifth vocabulary and the first door of his that writes; `0020`, the birth — `os.deals`, `os.message_sources`, `os.job_births`, `os.job_type_parts`, `os.job_type_part_needs`, a principal for someone outside and a need named by its seat role; `0021`, the halal screen — `os.rulings`, `os.ruling_terms`, `os.screenings`, `os.screening_rulings`, `os.screening_answers`, the fifth guard, a kind of desk entry and two more doors of his that write; `0022`, what a job makes — `os.artifacts`, `os.artifact_checks`, `os.asks`, `os.ask_versions`, `os.choices`, `os.verdicts`, `os.approvals`, a version among a spec's inputs, the version a tool measured, and two more doors of his that write — twenty-two schema files, sixty-two functions, five vocabularies. Where this text and the locked
tests disagree, the tests bind and this text is corrected.

## 1. What the chain is

Files under `db/`, applied by one runner (`foundation/chain`), each schema file recorded in a ledger inside the
database.

- `db/schema/NNNN-name.sql` — versioned changes, applied once each, in the order of their four-digit number.
- `db/functions/<name>.sql` — one file per function `os.<name>`; every file is applied again on every run.
- `db/reference/<table>.json` — one file per code-owned vocabulary `os.<table>`; made equal on every run.

A run, in order:

1. It reads the three directories with no connection open. An offence ends the run.
2. It takes one advisory lock on the database — one runner at a time — and reads the disk again under it.
3. It reads the ledger — one whose rows do not stand at positions 0…n without a gap is not the runner's
   (`ledger-unknown`) — and compares disk and ledger in both directions. An offence ends the run with nothing
   written, the ledger's own making included.
4. It makes the ledger when none stands.
5. Each pending schema file runs in a session of its own and in one transaction: the file's ledger row is written
   first, then the file's text is executed.
6. The functions pass, then the reference pass — each when its directory stands, each in one session and one
   transaction, each acting as the owner of `os`. A pass writes no ledger row.

Every session first passes the bench's guard: the database's identity must stand on this machine's list of
instances the bench made. The caller's shell chooses nothing of a session.

The ledger is `os_chain.ledger`; schema and table are the installer's, and the chain gives nobody else a
privilege on them. A row holds `position`, `file`, `kind` (`ledger` or `schema`), `hash`, `applied_at`,
`applied_by` (the session's login) and `runner_version` (`1`). A file's hash is the SHA-256 of its bytes. Row 0
is the ledger's own, its hash that of the text that made it; a ledger of another shape, other constraints,
another row 0, a second row of kind `ledger` or a gap in its positions is unknown to the runner.

A schema file the server refuses is rolled back with its row; the files before it stay and the run stops. A pass
that fails is rolled back whole; the schema files of that run stay. `CHAIN_GREEN` says that every file is applied
and the passes ran. It says nothing of an owner, a grant or an object no file names: that is the snapshot's (§6).

## 2. The commands

`node foundation/chain/src/cli.ts <call>`, or `pnpm -s foundation:chain <call>` — without `-s`, `pnpm` adds a line
of its own to stdout after a non-zero exit. The target is the bench's own instance; no argument and no variable
names another. Progress goes to stderr; the last line of stdout is the verdict.

| Call | stdout | Exit |
|---|---|---|
| `up [--root <dir>] [--wait <seconds>]` | `CHAIN_GREEN applied=<n> standing=<n>`, then ` functions=<n>` and ` reference=<n>`, each when its pass ran | 0 |
| | one `OFFENCE <kind> <detail>` each, then `CHAIN_RED offences=<n>` | 1 |
| | `FAILED <file> <the server's message>`, then `CHAIN_RED file-failed applied=<n>` | 1 |
| | `FAILED <pass>/<file> <message>`, then `CHAIN_RED functions-failed applied=<n>` or `CHAIN_RED reference-failed applied=<n>` | 1 |
| | one `OFFENCE …` each, then `CHAIN_RED manifest offences=<n> applied=<n>` | 1 |
| | `CHAIN_REFUSED <reason>`: `no-chain`, `busy`, `ledger-unknown`, `ledger-moved`, `target-moved`, `target-not-listed`, `target-unreadable` | 2 |
| `snapshot`, `rows`, `inventory`, `separation`, `outside --before <inventory>` | the text, and nothing else | 0 |
| `snapshot --check <file>` | `SNAPSHOT_EQUAL lines=<n>` · or each differing line as `- <line>` (the file's) or `+ <line>` (the database's), then `SNAPSHOT_RED expected_only=<a> database_only=<b>` | 0 · 1 |
| `separation --check <file>`, `outside --before <inventory> --check <file>` | the same with `SEPARATION_` and `OUTSIDE_` | 0 · 1 |
| `rows --kept <file>` | `ROWS_KEPT rows=<n> sequences=<m>` · or the lost rows and the sequences gone back, then `ROWS_RED lost=<n> back=<n>` | 0 · 1 |
| a file absent or misspelled — judged before any connection | `<SNAPSHOT\|SEPARATION\|OUTSIDE>_REFUSED no-expected` or `expected-malformed`; `<ROWS\|OUTSIDE>_REFUSED no-before` or `before-malformed` | 2 |
| the guard refuses the target | `<SNAPSHOT\|ROWS\|INVENTORY\|OUTSIDE\|SEPARATION>_REFUSED target-<reason>` | 2 |
| any other words | the call's usage line | 2 |
| any other failure | nothing on stdout; the error on stderr | 1 |

`--root` defaults to this repository's `db`. `--wait` is a positive whole number of seconds, five digits at most,
to wait for the lock; without it a held lock is `busy` at once. No command writes a file; no difference is cut
short. The offence kinds, in the order they are said: `unknown-entry`, `duplicated-number`, `duplicated-content`,
`empty`, `unreadable`, `changed`, `renamed`, `missing`, `before-applied`, `reordered`, `malformed`, `orphan`,
`second-signature`.

Beside the chain: `pnpm foundation:instance logins` gives the four logins their passwords — `LOGINS_SET logins=4
sysid=<n>`, exit 0, or `LOGINS_REFUSED <reason>`, exit 6. `pnpm foundation:instance ceo` makes the one identity of
the bench with the platform's admin key and binds it to the CEO's row of `os.principals` — `CEO_BOUND
sign_in=<uuid> sysid=<n>`, exit 0, or `CEO_REFUSED <reason>`, exit 6 (`no-instance`, `no-chain`, `no-ceo-row`,
`sign-up-open`, `bound-to-another`, `platform-refused`); it binds an empty row only, on an instance whose sign-up
is closed, and never rebinds; its credential lies in `ceo.json` beside the logins' file (mode 600). On a new
instance the order is `foundation:instance up`, `foundation:chain up`, `foundation:instance logins`,
`foundation:instance ceo`.

## 3. What a file obeys

**Every file.** UTF-8, not empty. Its text reaches the server as data and is executed there inside the runner's
transaction: a text that opens or closes a transaction (`begin`, `commit`, `rollback`, `savepoint`, a block that
commits) fails and leaves nothing, and so does `create index concurrently`. Nothing an earlier file set in its
session reaches a later file. No file sets a password. No secret stands in a body, a comment or a default: every
role reads the catalogue.

**A schema file.**
- Its name matches `^[0-9]{4}-[a-z0-9]+(-[a-z0-9]+)*\.sql$`. Any other entry of `db/schema/` — a `.gitkeep`, a
  link, a directory — is `unknown-entry`. No two files share a number or their content.
- Forward only: a new file's number is greater than every applied one, or it is `before-applied`.
- Never edited once applied: a changed hash is `changed` and stops every run. For the real chain "applied" means
  *held by the chain at the upgrade's anchor* — the commit named in `foundation/tests/upgrade/real/from.txt`,
  today `a32292c9`, which holds all seven schema files. A correction is a new file. Only the lead moves the
  anchor, in a lock commit that holds nothing else, with the reason recorded — and never once a database that is
  not disposable holds the chain.
- It runs as the installer. To make or change anything of `os_owner`'s it says `set local role os_owner` itself; a
  file that forgets is refused by the server.
- A schema beside `os` is made `authorization os_owner`: the texts then cover it whole.
- What needs a function when it is made — a trigger, a policy, a default, a view — gets it from the same schema
  file, in its first form, and the function has its file in `db/functions/` from the same commit. While schema
  files run, the functions are whatever stood before the run.
- **Between a schema file and its functions pass the services are stopped** — by whoever runs the upgrade; the chain
  stops nothing. The file commits in its own transaction and the pass follows in another, or not at all where it fails;
  in that gap the old functions serve the new tables. Over `0021` the old `os.job_open` would bear a job whose
  type need not begin with the screening part, and no later run looks again: the file stands applied. And no one order
  of locks agrees with every door: `0021` locks `os.jobs` and then changes `os.desk_entries`, while `os.job_open` reads
  `os.desk_entries` (its look-up of an order already born) before `os.jobs`, so a birth and the file wait in a circle
  and the server fails one of them whole (the code's audit, `work/jobs/20261117-temel/stage-1/piece-25/build-audit/`).
  `0022` drops the old signatures of `os.desk_write`, `os.fn_desk_write`, `os.desk_read`, `os.desk_headlines`,
  `os.desk_open` and `os.call_start`: until its pass has run, those doors do not exist.
- A function removed, or changed in its argument types, its return type or a parameter's name, is a schema file
  that says `drop function if exists`.
- His policy data is seeded by a schema file, once; from then on the database is the truth. His rulings are the
  exception: no file seeds a ruling or a term, and no default stands for one, at the install neither — he writes them
  over his own sign-in, through `os.ruling_write` (`0021`); a locked case reads every file of `db/` for it.
- A vocabulary's table carries a comment that begins with the word `vocabulary`, set by the file that makes it. A
  reference onto a vocabulary is NO ACTION or RESTRICT.
- A file that writes rows of a table whose row security is forced lifts the force for its own statements and puts
  it back in the same file.
- A `not null` column added to a table that holds rows gives them its value by a default the same file drops
  (`0017`: `attempts` 0, `cap` 3). The one exception is a default that is itself the fact: `os.books.signed_in`,
  `pg_current_xact_id()` (`0020`), by which every version is signed. A file that a standing row would make untrue locks the table, looks and refuses
  itself (`0017`, over a part `working` with no run; `0020`, over a need of a book; `0021`, over any job that has not
  ended, whatever its parts are called — none can have been screened; `0022`, over a job that waits on `choice` or `approval`,
  which no answer could end, and over an open job with a part that bears the rule of a gate); a locked case applies it over such a row and over one it
  takes (`foundation/tests/tells/`, `foundation/tests/birth/`). **A file that changes two tables a standing writer takes in an order locks both
  first, in that order** — `0020`: `os.books`, then `os.book_tools`, as a version is signed; `0022`: `os.jobs`, `os.runs`,
  `os.tool_calls`, `os.desk_entries`, `os.desk_inputs` — or it and the writer wait in a circle.
- A row a login needs — today its row in `os.liveness`, where it is a resident process, and its row in
  `os.principals` — is written by the schema file that makes the login. (The first logins are older than the
  tables: `0004` writes the three liveness rows, `0008` the five principals — the four logins' and the CEO's. A
  service's row in `os.engines` is no such row: its first `os.engine_start()` writes it.)
- No range type and no extension in `os`: their functions have no file and turn every run red. No write into
  `realtime.messages`: the row lands in a partition named for the day.
- A file may set a setting of a platform role, by name, and send the data API its reload notices — `0009` does both
  (`authenticator`'s `pgrst.db_schemas`, `authenticated`'s `statement_timeout`; `notify pgrst`). No text of §6 holds
  a platform role's setting: the baseline text does (§6). A notice is sent at commit and says nothing of whether the
  API has reloaded; no run re-applies a setting once its file is applied, and a setting that is lost stays lost
  until the baseline's case is red (§9).
- A function a file's policy rests on is made by that file in a first form that needs no other function — on a
  clean build no function of `db/functions/` stands while schema files run. `0009` makes `os.fn_is_ceo()` closed
  (`select false`); the functions pass of the same run gives the body.
- **A guard's first form is its whole form.** A function a trigger rests on that judges rows — `os.fn_fixed()`,
  `os.fn_keep()`, `os.fn_moved()`, `os.fn_book_signed()`, `os.fn_ruling_signed()` — is made by its schema file with the text its function file has, byte for byte from the word
  `function` to the closing tag, and a locked case holds the two equal: a first form that refused everything would
  refuse, on a clean build, the rows a later schema file writes into a guarded table, while an upgrade would take
  them. A guard changed later is a schema file that says it again and its function file, in one commit.
- **A trigger** is made by a schema file, named in small letters — a name that sorts before `RI_` answers before
  the keys do — and switched `enable always` in the same file: a restore's session (the replication role set
  aside) is held too. `create or replace trigger` brings a trigger back `enabled O`: a file that says a trigger
  again says `enable always` again. A trigger and its `enabled` letter are lines of the snapshot.
- **The two guards.** `os.fn_keep()`, hung `before update or delete or truncate … for each statement` on a table whose rows never change and
  `before delete or truncate` on a table whose rows change but never leave (`os.alerts`, `os.jobs`, `os.parts`, the
  four tables of `0017`, `os.deals`) — thirty-two tables, eight of the second kind — refuses the
  statement for everyone, the owner included — the one mechanism every log takes; a door never relies on an
  `insert … on conflict do update` into a kept table, whose update half is refused even when unused.
  `os.fn_fixed('<column>', …, 'end=<column>')`, hung `after update … for each row` — `after insert or update` where
  it names an end — holds the named
  columns as written and an end written once, never ahead of the server's clock. The prefix `end=` is the guard's
  own: no guarded table has a column whose name begins with it, and the column after it is a `timestamptz`. **An end
  is stamped by reading the clock after the row is held**: a clock read before the wait can stamp an end ahead of the act it
  waited for (measured: a deal's end 0.06 milliseconds before a birth on it, `work/jobs/20261117-temel/stage-1/piece-24/evidence/SCALE-report.md`). What
  is written up to the end and not after it is held by a second `os.fn_fixed` on the same table, hung `after update
  … for each row when (old.<end> is not null)` and named `<table>_over_fixed` (`runs`, `run_attempts`,
  `tool_calls`); the first holds the end itself.
- **The guard of a status, `os.fn_moved('<family>', '<first status>')`** (since `0016`), hung `after insert or update …
  for each row`: a row is born in its first status with no event; from then on its status, what it waits on and the
  number of its event change only together, and that event must tell this very move and be written by this
  transaction. A table that takes it has `status` and `status_event_id`, its words `<family>.<status>` in the
  catalogue, and one door that moves it; a new column that says what a row waits for is added to the guard in the
  same file.
- **The guard of a signing, `os.fn_book_signed()`** (since `0020`), hung `after insert … for each row` on two tables:
  on `os.books` it refuses a version whose `signed_in` is not its own transaction's, and on `os.book_tools` a need
  written outside the transaction that wrote its version — a savepoint of it belongs to it —, both `23001`; and a need
  its seat role could never be given (a machine's tool for an unwalled seat role), `23514`. With `book_tools_kept`, a version's list of needs is closed when it is signed, an
  empty one too. Not the row's `xmin`: a rewrite of the row with its own values renews it. A version no job names can
  still be removed by the owner's hand and written again.
- **The same guard for his rulings, `os.fn_ruling_signed()`** (since `0021`), hung `after insert … for each row` on
  `os.rulings` (`rulings_signed`) and `os.ruling_terms` (`ruling_terms_signed`): a version whose `signed_in` is not its own
  transaction's, a term written outside the transaction that wrote its ruling — a savepoint of it belongs to it — and a
  term on a withdrawal, each `23001`. A version's list of terms is closed when it is written, an empty one too.
- **The screen's five tables** (`0021`) are kept whole, every key ON DELETE RESTRICT. A key onto a composite unique key
  carries what its row must agree with, and only columns a kept row never changes: an answer names a screening and its
  `asked` (`screening_answers_screening_fkey` onto `screenings_answer_key`), so only a question is answered; a screening's
  ruling carries the screening's `answer` the same way, and a term's number where it was marked
  (`screening_rulings_term_fkey`); a ruling's earlier version is named by `(key, before)`, `before` generated.
  `screening_rulings_shape_check` alone says what a link holds: it is named or marked, under `passed` none is named,
  under `refused` every one is marked. **What the rows do not hold is the doors'**, each with its case, and the files
  read: that the writer of a ruling or an answer is the CEO; that a ruling that refuses says `refuses`; that the quotation
  stands in the order and a term of the named ruling in that place; that a marked order found clear has its reason; that
  `refused` names a ruling; that nothing is added to a screening later; and that no error is raised at a key of
  `os.ruling_terms`, whose detail would print a phrase to the owner.
- **A part works under a run** (since `0017`). In a job that has not ended, a part is `working` exactly while it
  has an open run, and it has one at most (`runs_one_open_idx`): `os.part_transition` refuses a move to `working`
  that does not name it (`part.no_open_run`) and a move out of `working` while it is open (`part.run_open`) — who
  ends a part's work ends its run first, in the same transaction. Only `os.run_claim` opens a run and only
  `os.fn_run_over` ends one; only `fn_run_over` and `part_transition` write `attempts`; a locked case reads the real
  files for it (`foundation/tests/runs/without-the-bench.test.ts`). `os.fn_event`, `os.job_transition` and
  `os.part_transition` take `run uuid` after their row arguments, empty where no run acted.
- **A job is born in one place, a part opened in one place** (since `0020`). Only `os.job_open` inserts into `os.jobs`
  and `os.job_births`, only `os.fn_part_open` into `os.parts` and `os.part_dependencies` — dependencies only at a part's
  opening, so no circle can close; a locked case reads the real files for it (`foundation/tests/birth/without-the-bench.test.ts`).
  A job is held by a need where its book lacks a tool and a part of it is open: the move into `working` and every claim
  ask it (`job.need_unmet`).
- **No work is done on an order that has not been read, and the screen is written in one place** (since `0021`). A job is
  born first; its first part reads the order. Every type begins with the screening part, its first row
  (`birth.no_screening`), and `os.fn_part_open` makes every other part of the job need it, whoever opens it and when; that
  part ends `done` only after its latest run has reported (`part.not_screened`) and never `failed`
  (`part.screen_cannot_fail`). Where no ruling of his reaches a job, none is born (`birth.no_rulings`). Its worker takes
  the order from `os.order_read`, first editions, whole, and nothing else of the desk. **A term is a mark and no
  verdict**: an order is refused only where his ruling says `refuses`, the worker quotes the sentence that asks for it, a
  term of that very ruling stands in the quoted place, he has allowed no question of the job and no other part ever had a
  run; a `refuse` that lacks one becomes a question to him. Only `os.screen_report` writes `os.screenings` and
  `os.screening_rulings`, only `os.ruling_write` `os.rulings` and `os.ruling_terms`, only `os.screen_decide`
  `os.screening_answers`; and `os.ruling_terms` is read by `os.fn_screen`, `os.ruling_write` and the guard alone. A locked
  case reads the real files for it (`foundation/tests/halal/without-the-bench.test.ts`). A wait on `ruling` begins with an
  open question (`job.no_question`) and ends only when he has allowed every question of the job (`job.ruling_open`;
  `os.needs_sweep` resumes it then).
- **A signed deal bears one job at a time** (since `0021`; `os.job_births.turn`, unique with the deal). Another only where
  the screen ended every earlier one before any work: cancelled, with a `refused` report or a no of his, and no part but
  the screening one ever run. `os.job_open` judges all of them in one statement under the deal's lock. The same message is
  the same job for ever, a refused one too.
- **What a job makes is kept in versions, each table written in one place** (since `0022`). Its seven tables are kept whole,
  every key ON DELETE RESTRICT. **A version's row is its own proof**: `artifacts_hash_check` holds `hash` to the SHA-256 of
  `files`' UTF-8 bytes and `artifacts_files_check` holds the list's form, so no row says a hash that is not its list's; whoever
  names a version with its bytes keys onto `artifacts_exact_key (job_id, number, hash)`. A version is named by its number on
  its own job, as an entry is on its desk. Only `os.artifact_put` writes `os.artifacts`, `os.artifact_check`
  `os.artifact_checks`, `os.artifact_ask` `os.asks` and `os.ask_versions`, `os.choice_decide` `os.choices`, `os.verdict_write`
  `os.verdicts` and `os.fn_approval_give` `os.approvals`; a tool call's version is given by `os.call_start` alone. Whether a
  version is in force, checked, chosen or approved is said by `os.fn_artifacts` alone, and whether a gate is met by
  `os.fn_gate_met` alone; nothing of it is stored. A locked case reads the real files for it
  (`foundation/tests/artifacts/without-the-bench.test.ts`).
- **A gate is a part that is done only by a yes** (since `0022`): a `class` part of the kind `work` on the lane `seat`, under
  the rule `ceo.choice` or `client.approval`, given to the job's owner in his own seat role; `client.approval` on a job with no
  client is `part.no_client`. Only a gate asks, a question of its own kind (`ask.no_gate`), and a job has one question open at a
  time. A gate's run ends `done` without a yes only where it asked, opened work the gate needs, or the gate still needs
  something (`part.not_asked`); a gate never fails (`part.gate_cannot_fail`). `os.part_transition` makes it `done` only when it
  is met (`part.gate_open`) and every `work` part that needs it has a spec in force with the answered version among its inputs
  (`part.answer_not_handed_on`); after that, `os.fn_desk_write` refuses such a part a spec that leaves the version out
  (`desk.answer_left_out`). A wait on `choice` or `approval` begins from `working` alone, with a question of that kind
  unanswered (`job.no_ask`), and ends only when the job's newest question of that kind is answered, a no too
  (`job.choice_open`, `job.approval_open`). No answer door resumes a job: each wakes the engine, and `os.needs_sweep` resumes it
  once no need holds it.
- **A refusal of the law** is SQLSTATE `OS001`, its message the door's name, then the rule's name (`os.part_transition:
  part.result_in_use: …`), then words that hold no value of a row. A call that is no question stays `22023`.
- **A key onto a table that carries `os.fn_fixed` is ON DELETE RESTRICT** — under NO ACTION a row something names
  can be removed and written again under its key, with other values, in one statement. A file that hangs
  `os.fn_fixed` on a table says the older keys onto it again, under their names (`0020`: `os.contacts` and
  `os.channels`, fixed once a row that lasts first names them).
- **A key that carries another row's changeable column freezes it** once the row that names it is kept whole: the key
  refuses the change and the kept row cannot follow. So a kept row's key carries what is fixed already, and a column the
  owner must still correct is judged where the row is written and not carried (`0020`: a need does not carry its seat
  role's wall or its tool's reach; `os.fn_book_signed` judges them).

**A function file — the rule for every door of `os`, whole.**
- It stands in `db/functions/` alone. Its name matches `^[a-z][a-z0-9_]{0,62}\.sql$` and is the function's.
- After white space and `--` comments only, it begins `create or replace function os.<name>(` (or `procedure`,
  `aggregate`); otherwise it is `malformed`.
- It makes or replaces exactly `os.<name>`, in one signature. A file that makes, changes or removes any other
  routine, in any schema, fails the pass — the pass watches the routines and nothing else.
- After the function's own statement, whose body is dollar-quoted, every further statement is a `revoke`, a
  `grant` or a `comment` said `on function os.<name>(…)` — that function alone. The pass would apply any other
  statement on every run, under no ledger row, and would not see it: a locked case reads the real files for it
  (`foundation/tests/passes/function-files-hold-their-function.test.ts`).
- **Its grants are what its file says.** Before a file's text, in the pass's one transaction, the pass takes back
  every EXECUTE on `os.<name>` but its owner's — PUBLIC's and every grant option with it. A grant that leaves a
  file leaves the database at the next run; a file that names no grant leaves the function to its owner alone. A
  grant the pass's role cannot take back — one another role made — fails the pass at that file and is named: `the
  pass cannot revoke these grants on os.<name>: [<routine> to <grantee> by <grantor>, …]`. `create or replace`
  keeps the function's owner. Schema USAGE is not the pass's: the snapshot judges it.
- `security definer set search_path = pg_catalog, pg_temp`. No EXECUTE for PUBLIC, and no grant option on it.
- Every relation and every type, in the signature and in the body, is named with its schema. An argument or an
  answer column whose name is also a column's is named with the function's (`run_claim.lane`,
  `fn_run_over.outcome`): unqualified, the statement fails `42702` the first time it runs, not when the file is
  applied.
- It names objects of the foundation's own schemas and of `pg_catalog` only — never `pg_temp`, never a schema a
  login may create in.
- No SQL is built from an argument.
- A door a login may call takes no polymorphic or other pseudo-type, `reg*` or `refcursor` parameter — nor a
  domain or an array of one.
- A setting its work depends on is fixed by the door, by name. A door that waits a bounded time says so in its own
  `set lock_timeout` clause (`os.run_claim`, one second), which gives the caller its own back; a `set_config` in the
  body would stay with the caller's transaction. A door a long-lived session calls, holding a statement whose best plan
  hangs on its arguments, says `set plan_cache_mode = force_custom_plan` (`os.run_claim`, `os.desk_read`,
  `os.desk_headlines`, `os.fn_artifacts`): with the plan PostgreSQL keeps after a few calls in one session, an empty lane's claim cost 19 milliseconds in
  the place of 0.5, and a slice of a desk of 200,000 entries ran past a minute, the job's row held, in the place of
  about 230 milliseconds (measured, `work/jobs/20261117-temel/stage-1/piece-24/evidence/SCALE-report.md`). The one exception is `os.fn_actor()`, whose work
  is to read what the platform set for the session — `role` and `request.jwt.claims` — and which believes them only
  on a session of the platform's own two logins (§4).
- After the pass every routine in `os` has a file, or it is an `orphan`; a name under two signatures is a
  `second-signature`.
- **A door that needs an actor refuses nobody by an explicit test.** `os.fn_actor()` answers NULL for a session
  that is no principal; a comparison with NULL neither matches nor refuses, so the door tests `is null` and
  raises — it never lets a NULL actor fall through a comparison. `os.fn_is_ceo()` is the form for a rule that
  must answer and not raise: `exists (…)` over the actor, true or false, never nothing.
- **A worker's act asks `os.fn_run_may_act(run)` first.** It holds the run's row and answers `job`, `part`,
  `actor`, or refuses (`run.not_yours`, `run.not_current` — the run or its engine's life is over —,
  `run.job_ended`, `run.agent_not_active`); the door says its refusal again in its own name. A door whose effect
  needs the job to stand takes the job's row before it asks. Only a late report of what was spent and used —
  `os.attempt_end`, `os.call_end` — is taken without it.
- **One order of locks, one strength.** The engine's row, the job's, the run's, the parts' in the order of their
  ids, then a run's attempts and calls; a door that needs only a later one takes only that, none goes back, and
  each row is taken `for no key update` — a shared lock raised later in the same transaction deadlocks two acts of
  one run. A door of the law, of a run, of a birth, of the screen, of what a job makes or of his that writes refuses a transaction that is not READ COMMITTED (`law.read_committed`),
  and every call is a transaction of its own: no row is held across a model's call, a tool's or a process's start.
- **A door of the desk takes the job's row first, the reading ones too** (since `0018`), so the desk stands still from
  the question to the commit. It reads the run's job and its opener without a lock, two facts that never change, and
  refuses another service's run there: a call with no right to a job neither waits for its row nor holds it. A door that
  later takes a job by a run does the same (`os.order_read`, `os.rulings_read`, `os.screen_report`, the five of what a job makes; `os.run_end` is older and does not yet).
- **A row is named by its number on its own desk, never by an id of the whole system**: `os.desk_entries` is keyed
  `(job_id, number)`, every look-up carries the run's own job, and what another desk has is answered with the words for what does
  not exist. What is in force is read from the record — no newer row replaces it and it does not close — and stored nowhere.
  Since `0021` eleven kinds: `terms`, what the holding holds itself to, and `card`, what is remembered of the client, are
  written like the brief with no run, by the birth alone, one of each that replaces nothing (`0020`); `answer`, what the job
  was answered — his allowances of the screen's questions, his choices and verdicts and a client's approvals, the client's
  words left out (`os.fn_answers`) — has no run either and is written by `os.fn_answers_write` alone, which `os.screen_decide`,
  `os.choice_decide`, `os.verdict_write` and `os.fn_approval_give` call — one stands at a time, a later one replacing it
  (`desk_entries_one_answer_idx`).
- **Whose a row is, is compared in one place.** Every reading of memory stands on `os.fn_memory_last` (since `0019`): company equal, client equal or both
  absent, in the null-safe way. No door takes a client or a company as an argument: the run's job says it. A column `scope_id`, the client or else
  the company, carries what a nullable client cannot: a unique and a key without an empty member.
- **Two tables that must stand together hold each other by keys**: the one written second closes the pair by a key that is deferrable, initially
  deferred (`memory_decisions_entry_fkey`), refused at the commit. One of the two is added after both tables stand.
- **A door of his** is granted to `authenticated`, asks `os.fn_is_ceo()` before anything else, and takes nothing a run says. It reads his right and
  his principal in one statement, and a door of his that writes **asks both anew after its last wait**, in a statement of its own, the same principal
  as before, else `42501`: a sign-in taken from him while the call waited writes nothing (`os.ruling_write`, `os.screen_decide`,
  `os.choice_decide`, `os.verdict_write` — once more after its insert, which can wait at the key of a request another call holds;
  `os.memory_decide` is older and does not yet). The data API answers earlier than the door for a
  missing argument or a malformed one; every argument is sent, an empty one as `null`; of a list of calls it hands the door the first and drops the rest without a
  word; a GET is refused; a wait ends after eight seconds (measured, `work/jobs/20261117-temel/stage-1/piece-23/evidence/BENCH-report.md`).
- **Words that are kept for good are looked at first**: `os.fn_looks_secret` over each text, and U+E0000 to U+E007F, which show nothing and are read by a model, refused.
- **The order of locks goes on**: after the run's, a proposal's, then a client's or a company's; `os.memory_decide` alone takes these two.
  Before a job's: a message source's or the CEO's principal's, then a deal's; `os.job_open` takes them, and the job
  it takes after them is the one it made. Before those, a question's (since `0021`): `os.screen_decide` takes the
  screening's row, then its job's, then his principal's by a key's share, so that a sign-in being taken from him is
  waited for there and not at the key of the answer; `os.choice_decide` (since `0022`) the question's row in `os.asks`, then
  its job's, then his principal's so, and `os.verdict_write` the job's, then his principal's so. An approval
  (`os.fn_approval_give`, since `0022`) takes the message source's row, then the question's, then the job's, each `for no key
  update`. `os.ruling_write` takes his principal's row alone, so that his
  rulings stand in one order; `os.order_read`, `os.rulings_read` and
  `os.screen_report` take the job's, then the run's, as the desk does.
- **Facts that must belong together are read in one statement**, after the last lock: two statements can each see
  another commit. `os.job_open` judges the authority, the use, the deal and its own clock from one reading, and the
  type's master, book, parts and needs from another. A STABLE function's statements all see the snapshot of the
  statement that called it: `os.fn_screen` reads the highest number of `os.rulings`, the rulings in force and their
  terms so; `os.screen_report` reads that number, the marks of the order and of the quoted place, and the ruling named in one statement.
  `os.fn_approval_give` reads its four conditions and an answer that overtakes the message in one statement after its last lock.
- **A list asked of many rows is a hashed `not in` or `exists`**, never an array compared one by one (`os.run_claim`,
  `os.needs_sweep` over `os.fn_needs_unmet`): as an array, 999 old lacking rows made an idle sweep fifteen times slower
  (measured, `work/jobs/20261117-temel/stage-1/piece-24/evidence/SCALE-report.md`).
- **A column an index serves is never compared by `is not distinct from`**: PostgreSQL 17 takes it as no index
  condition, and the look-up reads every row the index's other columns leave, among the rows of all the years (the code's
  audit, piece 25). It is spelled `(c = x or (c is null and x is null))`, and a door a long-lived session calls plans
  it for each call (`plan_cache_mode`, above). No door has such a look-up today.
- **No text that can be long enters a sort or a materialized step**: the walk carries its length, the row handed is read by its key
  (`os.desk_read`; measured, `work/jobs/20261117-temel/stage-1/piece-22/evidence/scale.md`).
- **A matcher of words against a list** (`os.fn_screen`, since `0021`; the rule of whoever writes one like it). No text
  passes through a recursion, a sort or a join: each text's form is made once a call and held in a variable, and what a
  statement carries beside it is ids and numbers. The cost grows with the text and the terms and never with the square of
  the text. **`normalize` is handed no long run of marks**: it sorts the marks of one letter in time that grows with their
  square, and no cancel, limit or terminate reaches it (measured: 2 × 40,000 marks held the server 34 seconds under a
  limit of half a second); `os.fn_screen_form` cuts such a run after its thirtieth, and so does whoever normalizes a
  giver's words. A test that can only miss goes first (a search with the letters that differ folded), the exact pattern only
  where it found something; and a pattern made from words holds what the form leaves — letters, digits, blanks — and the
  classes the door writes itself, never an operator a phrase brought. Measured: in one recursive statement, 20 rulings of 1,000
  terms over a text of 200,000 characters wrote 820 megabytes of temporary files in one call
  (`work/jobs/20261117-temel/stage-1/piece-25/evidence/BENCH-report.md`).
- **The wake is `NOTIFY os_wake`**, the bare statement — never `pg_notify()`, which is refused where PUBLIC's
  EXECUTE is taken — and never inside a block that catches an error, whose rollback takes the notice with it. It
  is heard once a transaction, at commit.
- **What a machine judges of this rule.** On an instance with the real chain up, a locked case reads every
  function of `os` from the catalogue, none by name
  (`foundation/tests/liveness/cases/every-door-in-the-house-form.ts`): SECURITY DEFINER; its `search_path`
  setting exactly the one above; no EXECUTE for PUBLIC; no grant option; and, where a login that is no superuser
  holds EXECUTE, no such parameter. The rest — names with their schema, no built SQL, the schemas a door may
  name, the settings it fixes — is the writer's and the reader's. Who may call a door is a line of the snapshot,
  written by hand.

**Reference.** PLAN §2 A names two kinds. *Vocabularies the code owns:* the file is the truth — a JSON array of
objects that all carry the same keys: the columns the file owns, the table's primary key among them. The pass
refuses a table that is no ordinary table of `os`, is not marked, or has a reference onto it that writes. It
adds the rows that are not there, changes those that read differently (as text, byte by byte), removes those
whose key the file does not hold (`[]` empties the table) and proves the table equal to its file before it
commits. Columns the file does not name are the table's own. *His policy:* seeded once by a schema file, his rulings
by none (§3); it has no file here, and the pass touches no table that has none. `db/reference/` holds five vocabularies — since piece 17 `relationship_kinds`, `platforms`, `channel_kinds`; since piece 19 `event_types`, empty until `0016` and
since then thirteen words, the moves of a job and of a part, since `0019` three of memory, since `0020` two of a birth, `job.opened` and `part.opened`, since `0021` four of the screen, `ruling.written`, `screen.refused`, `screen.asked` and `screen.answered`, and since `0022` seven of what a job makes, `artifact.added`, `artifact.checked`, `choice.asked`, `choice.answered`, `approval.asked`, `approval.answered` and `verdict.given` — twenty-nine; since piece 23 `memory_kinds`: a word arrives with the door that writes it — beside its `.gitkeep`, which stays. **A word a kept row names cannot leave**: an event's key onto
its word refuses the removal, the pass fails loudly (`CHAIN_RED reference-failed`) and the table keeps its rows. On a clean build a
vocabulary is empty while schema files run — the pass comes after them; on an upgrade it holds what an earlier
run gave — so **no schema file relies on a row the reference pass gives, and none seeds a row that names one**. A row the schema itself names (`client`; `mail` and `web`, in a check) is not the file's to drop: taken out
while no row uses it, it leaves silently, and a locked case holds it present. `os.liveness` is not one — the snapshot prints a vocabulary's rows whole, and
that table changes with every beat. The `.gitkeep` files keep `db/functions/` and `db/reference/` standing: a
pass whose directory is gone does not run and checks nothing.

## 4. The roles the chain makes

From the files, and from the catalogue of a fresh instance read 2026-12-08 (PostgreSQL 17.6).

| Role | What it is | What it holds |
|---|---|---|
| `os_owner` | no login, no attribute, member of nothing | owns `os`, `os_clock` and all that stands in them. Outside them: INSERT on `realtime.messages`, granted by that table's owner, under two INSERT policies that name it — nothing else. Its default privileges give PUBLIC no EXECUTE and no USAGE on a type. |
| `os_engine` | login | USAGE on `os`; EXECUTE on `os.liveness_beat()`, on `os.fn_actor()` and on the nine doors of runs — `engine_start()`, `engine_sweep(bigint)`, `run_claim(text, bigint)`, `run_renew(uuid)`, `run_end(uuid, text)`, `attempt_start(uuid, uuid, uuid)`, `attempt_end(uuid, text, text, bigint, bigint, bigint, bigint, numeric, text)`, `call_start(uuid, uuid, integer)`, `call_end(uuid, text, text)` — and the four of the desk — `desk_write(uuid, uuid, text, uuid, text, text, integer, boolean, integer[], text[], text[], integer[])`, `desk_read(uuid, integer)`, `desk_headlines(uuid, text, integer)`, `desk_open(uuid, integer)` — and the two of memory — `memory_propose(uuid, uuid, text, text, integer, boolean, text, text, text, integer)`, `memory_recall(uuid, text, text, text)` — and the one of the birth, `needs_sweep()` — and the three of the screen — `order_read(uuid)`, `rulings_read(uuid)`, `screen_report(uuid, text, bigint, text, text, text)` — and the five of what a job makes — `artifact_put(uuid, text, integer, text, text)`, `artifact_open(uuid, integer)`, `artifacts_read(uuid)`, `artifact_check(uuid, integer, boolean, text)`, `artifact_ask(uuid, text, text, integer[])`; and eighteen rights in `os_clock`: USAGE on the schema · `version` SELECT, UPDATE of `cron_on` and of `flow_on` · `queue` SELECT, INSERT, UPDATE · `schedule` SELECT · `job_common` SELECT, INSERT, UPDATE, DELETE · `job` SELECT, INSERT, UPDATE · `job_dependency` SELECT, DELETE · EXECUTE on `create_queue(text, jsonb)` |
| `os_executor`, `os_intake` | logins | USAGE on `os`; EXECUTE on `os.liveness_beat()` and on `os.fn_actor()` |
| `os_reader` | login | nothing |
| `authenticated` | the platform's role of every signed-in client — not a chain role | USAGE on `os`; EXECUTE on `os.fn_is_ceo()`, since `0019` on `os.memory_decide(uuid, boolean, text)`, since `0021` on `os.ruling_write(text, integer, text, text, boolean, boolean, text[], text[])` and `os.screen_decide(uuid, boolean, text)`, and since `0022` on `os.choice_decide(uuid, integer, text)` and `os.verdict_write(uuid, uuid, integer, text, text)`; no table, no view, no other door. `anon` and `service_role` hold nothing and are refused at the schema. The installer is a member of `authenticated` with INHERIT and so holds the same EXECUTE: as itself it is answered `false`. |

The four logins have no attribute but LOGIN and are members of nothing. No login is granted a table of `os`: a
table is reached through a door. The doors of doors — `os.broadcast(text, text, jsonb)`, `os.fn_look`,
`os.fn_event`, `os.job_transition`, `os.part_transition`, `os.fn_run_may_act`, `os.fn_run_over`, `os.fn_desk_write`, `os.fn_memory_last`, `os.fn_memory_in_force`, `os.fn_looks_secret`, `os.job_open`, `os.fn_part_open`, `os.fn_needs_unmet`, `os.fn_client_card`, `os.fn_screen_form`, `os.fn_rulings_in_force`, `os.fn_screen`, `os.fn_answers`, `os.fn_order_texts`, `os.fn_first_parts`, `os.fn_artifacts`, `os.fn_gate_met`, `os.fn_answers_write`, `os.fn_approval_give` — twenty-five — are granted to no
one; doors call them, and the doors that will call `os.job_open` answer for who spoke. The five guards are granted to no one either. A service reaches only the runs it opened (`run.not_yours`); two runners under one login are
one principal to the database. Each of the four logins has a row in `os.principals`. `os.fn_actor()` answers a session's principal, or NULL: on a
session of one of the platform's two logins — the data API's (`authenticator`) and the broadcast service's
(`supabase_admin` on the bench) — only a human is looked for, by the `sub` of `request.jwt.claims`, and only when
the session's role is `authenticated`, the setting is JSON, the claim's role is `authenticated` and its `sub` is a
uuid; on every other session only a service, by its login. Whoever holds one of those two logins' passwords or the
platform's signing secret speaks for any sign-in, for as long as a token lives (§9). `os.fn_is_ceo()` says whether
the actor is the row flagged CEO. The data API serves the schema `os` and no other. The
installer (`postgres` on the bench) owns `os_chain`, is a member of `os_owner` with SET and without INHERIT, and
reads every schema through the platform's `pg_read_all_data`.

The chain writes no password. On the bench `foundation:instance logins` mints one per login, keeps them in a file
outside the repository (mode 600) and sends the server a SCRAM verifier; on the company it is an install step
from the secret store.

What PUBLIC lost: whatever `os_owner` makes is born closed to it (`0002`). `0003` takes PUBLIC's EXECUTE on every
SECURITY DEFINER routine outside the chain's schemas and the system's, after handing it by name to each role that
holds it at that moment (no `pg_…` and no `os_…` role) — or it fails and names what it could not close; and what the
installer makes later is born with no EXECUTE for PUBLIC. On today's bench it finds nothing to close. What
PUBLIC still holds on the bench stands line by line in the separation text — CONNECT and TEMPORARY on the
database, USAGE on `public` and `net`, every privilege on the two tables of `net` among it.

## 5. The platform's facts a builder writes by

Measured on the bench — PostgreSQL 17.6, a local Supabase stack — between 2026-11-23 and 2026-12-17.

- **The installer is not a superuser** (CREATEROLE, CREATEDB, BYPASSRLS, REPLICATION). It acts as `os_owner` only
  by saying so. It cannot change an owner. A grant or a revoke of its on what it does not own can be answered with
  a warning and change nothing (seen on `net` and on `realtime`).
- **Only a superuser grants EXECUTE on a function of `pg_catalog`.** Where PUBLIC holds none on the lock functions
  (the company), a superuser gives three, outside the chain: `pg_try_advisory_lock(bigint)` to the installer before
  the chain starts, and `pg_advisory_xact_lock(bigint)` to `os_owner` and to `os_engine` after `0001`. Without
  `os_owner`'s the chain stops at `0006` (`CHAIN_RED file-failed applied=5`) and goes on after the grant.
- **Nobody the installer reaches may grant USAGE on schema `realtime`.** So `os_owner` writes
  `realtime.messages` through the view `os.realtime_messages`, which the installer makes and hands over. The view
  and the three policies rest on six columns of that table: the platform cannot retype or drop one of them until
  a chain file drops the view and the policies.
- **`alter role all … set` crashes the server** (signal 11; by the installer and by a plain login). Nobody runs
  it — not a file, not a test, not a hand.
- **Every login, with no grant, may:** make temporary objects and large objects; create and drop the platform's
  privileged extensions, into `os` too (the chain is then `CHAIN_RED manifest` until it is dropped); change its
  own password and settings; hold the chain's advisory lock (`CHAIN_REFUSED busy`); NOTIFY on any channel. A bare
  name in a door is looked for in the caller's temporary schema first — hence the door rule.
- A sequence does not give its numbers back on rollback.
- **The collation `pg_catalog.pg_c_utf8` stands, with Unicode 15.1**: small letters by the server's own table and no
  locale; under it `[[:alnum:]]` counts no digit but 0 to 9. `normalize`, `lower` and `regexp_replace` are immutable; where `normalize` is named with its schema its form is
  written as a text, `'NFKC'` (`work/jobs/20261117-temel/stage-1/piece-25/evidence/BENCH-report.md`).
- **Who can take a grant back.** A revoke by a function's owner takes a grant the owner made or a superuser made
  (a superuser grants as the owner); where the grantee passed it on, only with `cascade`. A revoke by any other
  role takes nothing — an error when that role holds nothing on the function, a warning when it holds EXECUTE,
  silence when it holds the grant option. An ACL never written reads as NULL and stands for the built-in default,
  PUBLIC's EXECUTE among it.

## 6. The four texts

Each is read in one guarded session, as the login the bench connects with, in one `repeatable read, read only`
transaction with ten settings fixed; it is whole or the call fails. First line `<name>-format 1`; every other
line stands alone; lines sorted by their bytes; no oid. **Covered** means `os`, `os_chain` and every schema
`os_owner` owns; **the chain's roles** are every role named `os_…`. A committed text is written from the contract —
by hand, its mechanical lines by the generator (§8) — never copied from what the code prints; a difference is
settled at the catalogue.

**The snapshot — what the database is.** Committed: `foundation/tests/snapshot/expected/real.snapshot.txt`.
Lines: every object of the covered schemas with its definition, its owner and each effective grant; the chain's
roles, their memberships, settings and default privileges; the database's own grants; whatever a chain role owns,
is granted or is named in a policy of anywhere else — and, of such a table, every policy and its row-security
flags; every vocabulary's rows; the ledger's rows without when and by whom. *It does not see:* passwords; rows
that are no vocabulary's; a sequence's position; the value of a setting whose name holds a dot; what an operator,
a collation or an aggregate does (it says that one stands, and whose); the definition of an object a chain role
owns outside the covered schemas; what the names in a policy of a platform table resolve to; grants to platform
roles on that table; anything outside that names no chain role.

**The outside text — what a build changed outside the covered schemas.** It is the difference of two
*inventories* of one instance — the catalogue's rows (five catalogues left out by name), owners and ACL items,
and a digest of what every outside table and sequence holds — taken before and after. Committed:
`foundation/tests/outside/expected/real.outside.txt`, 26 lines: the installer's default privilege of `0003`, the
three policies and the grant of `0005`, and of `0009` the API login's schema setting and the read policy's
dependency on `os.fn_is_ceo()`. *It does not see:* what was done — a line says that a thing was added,
removed or changed, and where; what a build made and undid; what leaves no catalogue row (a NOTIFY, a lock, a
slot); another database. An inventory is never committed, and none is taken of a database that holds the
company's secrets (§9).

**The separation text — what crosses the line between the covered side and everything else.** Committed:
`foundation/tests/separation/expected/real.separation.txt`, the one allow-list (248 lines). Lines: every role and membership
of the cluster; each grant outside to PUBLIC or to a chain role, and each grant inside to anyone else; owners
across the line; `power` (who reads all, writes all, signals, passes row security, reads changes); `becomes`
(who may SET ROLE to whom); `depends` (a catalogue dependency with its ends on different sides); `event-trigger`;
`publishes`; `definer` (a definer routine a grant line names). *It does not see:* what a permitted function does
when it runs, nor a plpgsql body that names the other side; USAGE on types; `pg_catalog`; other databases; and
what no privilege separates — NOTIFY, advisory locks, the catalogue's visibility.

**The rows' text — what the covered tables hold.** Every row of every ordinary table but the ledger and the
vocabularies, and where each sequence stands. It is taken before a change and compared after (`rows --kept`):
kept means every earlier row is still held, key for key, each value as the server printed it, and no sequence
stands behind or was turned round. New columns and new rows cost nothing. *Its limits:* a column dropped or
retyped, a value rewritten and a table renamed are `ROWS_RED` by design; a retype under which every value prints
the same is not seen; with an engine running the clock's rows move, so it is taken with the engine stopped.

**A fifth text, the tests' own — the platform's baseline.** Committed:
`foundation/tests/identity/expected/platform.baseline.txt` (lock `piece-16`), read by a locked case and not by a
chain command: every per-role and per-database setting outside the chain's roles (the value of one whose name
says a secret is never written), the extensions with their versions and schemas, the event triggers,
`authenticator`'s memberships. *It does not see:* the server-level settings of the platform's own library
(`supautils.*`), and anything on an instance no test runs on.

## 7. The proofs

1. **Built from nothing equals the snapshot.** A new instance whose fresh inventory holds no line marked `in`,
   the real chain, then the snapshot, the outside text and the separation text each equal to its committed text.
2. **A failed file leaves nothing of itself** — no object, no row, no ledger row; the files before it stay and a
   retry is safe. As PostgreSQL allows it: a sequence that stood before the file and that the file drew from stays
   advanced.
3. **Upgraded equals clean, with its rows.** The chain as the anchor holds it is built on a new instance;
   `foundation/tests/upgrade/real/rows.sql` is given; `chain up` delivers today's chain; the same three committed
   texts are equal and the rows are kept. The anchor holds seven schema files; the delivery applies the files after
   them — today `0008`, which seeds five rows, `0009`, `0010`, which seeds one, `0011`, `0012`, which adds a column to the table `0008` filled, `0013`, `0014`, `0015`, `0016`, `0017`, `0018`, `0019`, `0020`, which adds another column to that table, `0021` and `0022` (`applied=15`); the rows' texts print the positions of the events', the desk readings', the memory readings', the rulings', the screenings', the checks', the questions' and the verdicts' sequences. That the rows after it are *exactly* the expected ones — none
   missing, none extra, no earlier value changed — is judged by locked cases against hand-written texts
   (`foundation/tests/principals/`, lock `piece-15`), not by this proof, which holds that earlier rows are kept. The proof's parts, and its ways to
   go red, are locked on two revisions of a fixture chain.
4. **A database not built here from nothing** — restored, copied, left alone for a time — is believed, as to its
   structure, only when `chain up` is green *and* `snapshot --check` on the committed text says `SNAPSHOT_EQUAL`;
   never as to its passwords, its sequences' positions or its rows.

## 8. Changing the chain, and how the change is judged

1. Write the file first: the expected snapshot's ledger line carries its SHA-256. Keep it out of the tree while
   the tests are seen red. Where the tests and the file are two writers' (since piece 20), the cases of behaviour are
   written from the contract, locked and seen red before the file exists; the texts that carry its hash or the
   catalogue's lines are bound after it stands, by the test side, and `foundation:bench --only proof` runs before the
   file's commit.
2. Move what moves. The mechanical lines — every `applied=`, `standing=`, `functions=` and `reference=` a case
   spells, the texts' line counts, the ledger's lines, a function's body, comment and argument lines, the
   vocabularies' rows — are moved by `work/jobs/20261117-temel/stage-1/tools/move-texts.py --from <the revision the
   tests were last true for>`, which lists `BY HAND` what it cannot settle; a new case that spells a count gets its
   line in the tool's `RUNS`. While a vocabulary holds a boolean (`memory_kinds.front`) it settles none of the three
   snapshot texts, `UNSETTLED`, and their ledger, function and vocabulary lines are moved by hand. By hand, always: what is new of the catalogue in `real.snapshot.txt`, `fixture.snapshot.txt` and
   `upgrade/expected/b.snapshot.txt` (the fixture chains open with the real schema files — and, since piece 17,
   carry the real reference files beside their own, read from `db/reference` as the schema files are:
   `REAL_REFERENCE_FILES`; without them a fixture chain built from nothing would leave the real vocabularies empty
   where one built on the real chain finds them full, and one text could not equal both. Its cost: every real
   vocabulary row is a line of three texts); `REAL_SCHEMA_FILES`; a door's signature, in
   `snapshot/fixtures/the-chains.ts` (two spellings each), the house-form list and the definer count of
   `separation/`. The hand-listed roots that stand
   for "the chain as it stood at file N" — the principals' anchor, the bench's first eight, the identity's first
   nine — keep an empty `reference/`; the workers' root of the chain at file 11 (`foundation/tests/workers/`, piece 18) is
   the first that stands after the vocabularies and lists its three by name, as it lists its schema and function
   files, so that a later piece's file does not reach it; the tells' roots at files 15 to 21
   (`foundation/tests/tells/`) list theirs too, and one that stands before a function file changed carries that file
   as it stood (`tells/fixtures/at-file-16/`: the three law doors before `0017`, and `fn_look`; `at-file-19/`: the five
   doors `0020` changed and the catalogue of sixteen words; `at-file-20/`: the eight doors `0021` changed and the
   catalogue of eighteen words; `at-file-21/`: the thirteen doors `0022` changed and the catalogue of twenty-two words). A delivery over a root applies the
   files after it, and each new file moves its count — the anchor's in §7; `applied=11` over file 11, `7` over file 15,
   `0021` alone over file 20 and `0022` alone over file 21. The roots at files 16 to 19 hold an open job: they are delivered to the chain at file 20 —
   `4`, `3`, `2`, `0020` alone — and only once that job has ended is `0021` delivered alone, for it refuses itself over an
   open job, and then `0022` alone; a later file that refuses over standing rows moves them the same way. The fixture chains own names in `os` a real file must not take: `kinds`,
   `widgets` (called `parts` until piece 20 needed the name), `widgets_view`, `notes`, `ticket_seq`, the type `mood`, `next_ticket`, `widgets_touch`, the domain `code`, the
   collation `bytes`, the function `count_widgets`. With a relation, a function or a type: the
   auditor's lists (`foundation/tests/auditor/fixtures/the-lists.ts`, its functions in `the-routines.ts`) — and, with an ordinary table, a planted row
   in `auditor/fixtures/the-rows.ts`, which holds every table at one row or more after the plant (a sequence is a relation kind of those lists; a row of a kept table is never committed: it is planted and read in one transaction that is rolled back, `auditor/fixtures/the-kept-rows.ts`, and no keeper is switched off — a version and its needs, and a ruling and its terms, are planted in one transaction, as the signing guards ask); with a keeper, `auditor/fixtures/the-keepers.ts`; with rows, the rows' texts of
   `upgrade/expected/`. **A column added to a table that holds rows** moves every exact shape of a row a case spells
   and every rows' text that prints the table (`0012`: the principals' five rows in three directories; `0020`: the same
   rows in the five rows' texts that print them; `0022`: the rows of `os.desk_inputs` and `os.tool_calls`), and a fixture
   used on a root of the chain at an earlier file is told which chain stands (`THE_FIVE_BEFORE_0012`). A file that says
   again a check an earlier file's red twin judges moves that twin: it judges the check as it stood, at the file before
   (`workers/`, `0012`'s rule of principals at file 19). **A check said again is said whole, under its name**, by a
   `drop constraint` and an `add constraint` in one `alter table`, and is judged over every standing row; the newest file
   that says it holds its text. Today `0021` holds `desk_entries_kind_check`, `desk_entries_run_check`,
   `desk_entries_body_check` and `desk_reads_shape_check` (`0018` made them, `0020` said them again), and `0022`
   `desk_inputs_older_check` (`0018` made it): a file that adds a
   kind of desk entry or a section of a slice starts from `0021`'s text, adds the kind's own one-of-a-job index where one
   stands at a time, and moves the lists of `os.fn_desk_write`, `os.desk_read` and `os.desk_headlines` with it —
   `desk_reads_shape_check` names the sections `os.desk_headlines` takes. A file that gives `os.screenings` another subject than
   the order (27) brings the column that names it, weighs `screenings_run_key`, one row a run, and says again what today
   means the order by "a question of the job". A value that is a transaction's number (`signed_in`) is never
   written into a text: a case compares it with its own transaction's `pg_current_xact_id()`, and over a delivered root
   with the number of the transaction that applied the file. A case that
   reads "the tables this piece's files made" is bounded on both sides, by its first and its last file, so that a
   later piece's tables move no earlier lock. **Every later schema file also moves the real chain's own rows proof** in
   `foundation/tests/principals/` (lock `piece-15`, made again): the count its upgrade case spells
   (`applied=<files after the anchor's seven> standing=<all>`), and — when the file seeds or changes rows — the
   three texts of `principals/expected/`: the rows after a clean build, the rows after the upgrade, and their
   difference, which is always counted from the anchor's chain, not from the file before. With a door: the fixture chains drop it first (`dropTheRealChainsDoors`) — unless a schema file's own object rests on it (a policy on `os.fn_is_ceo()`: the drop is refused, `2BP01`, and left alone the door is an orphan of the fixture chain); such a door, and every door it calls, is carried by the fixture chains instead, read from `db/functions` as the real schema files are (`REAL_FUNCTION_FILES`: today `fn_actor.sql`, `fn_is_ceo.sql`, and the five guards `fn_book_signed.sql`, `fn_fixed.sql`, `fn_keep.sql`, `fn_moved.sql` and `fn_ruling_signed.sql`, on which triggers rest), and the fixture texts hold its lines; `dropTheRealChainsDoors` drops the others, fifty-five today — `os.broadcast`, `os.liveness_beat`, `os.fn_look`, `os.fn_event`, `os.job_transition`, `os.part_transition`, the eleven doors of runs (`THE_RUN_DOORS`), the five of the desk (`THE_DESK_DOORS`), the six of memory (`THE_MEMORY_DOORS`), the five of the birth (`THE_BIRTH_DOORS`), the eleven of the screen (`THE_SCREEN_DOORS`) and the eleven of what a job makes (`THE_ARTIFACT_DOORS`). With anything
   outside the covered schemas: `real.outside.txt` and the fixtures' outside texts, and for each accepted line a
   case that reads that thing's final state. With a grant, an owner or a dependency across the line:
   `real.separation.txt`.
3. A kind the texts have no lines for — an aggregate, an operator, a collation, a `json` column — gets its
   reading in the piece's own contract first.
4. Run every directory of `foundation/tests` with the file present, not only the ones you expect to move.
5. The lock commit: the tests and expected texts with each lock made again (`pnpm foundation:lock <piece>`, on
   the staged tree; it answers `LOCK_WRITTEN piece=… cases=… protected=…`) and nothing else. A new lock's row in
   `foundation/locks/inventory.json` rides in the same commit: without it `verify --all` answers
   `OFFENCE lock-unlisted` (piece 15 met it). A chain file never
   rides in it. A test that imports a module by name cannot be locked before that module is committed, and a test
   reaches product code through its package: a relative import that leaves `foundation/tests/` is refused by
   `lock`. Beside another session, stage and commit in one command, by explicit paths.
6. The code commit: the file. A piece closes on its own tests, the older ones its change reaches — after the audit's
   fixes, once —, its locks made again and the typecheck: `pnpm foundation:verify <piece> --rev <the code's commit>`,
   `LOCK_GREEN piece=<piece> … cases=<n>` or `LOCK_RED piece=<piece> … offences=<n>`. The run over every lock, `pnpm
   foundation:verify --all --rev HEAD` — `LOCKS_GREEN pieces=<n>`, or the red ones and `LOCKS_RED pieces=<n> red=<r>
   owed=<o>` —, is the day's, once, at night, at a commit where no piece stands half-way, and once more before a stage
   ends (`.claude/skills/dxb-team3/audit.md` §5). The doors' types, `foundation/chain/src/doors.ts`, are generated from
   the catalogue and written again whenever a function is added or its signature changes: `node
   foundation/chain/src/types.ts --address <a file of mode 600 that holds the instance's address>` (`library/STACK.md`); it refuses a door
   that answers a composite, and until it is written piece 33's case is red.

**The lock** (`foundation/locks/piece-N.json`) records every protected file and every case of a piece's test
directories. `verify` runs the locked tests itself on a clean copy of a git tree and is red when a protected
file differs or a locked case is missing, skipped or not passed. The expected texts lie inside locked
directories and the snapshot carries each schema file's hash: a writer cannot change a file and the text that
judges it in one commit. `verify --all` is red, before any piece is judged, when the collection is not whole:
`piece-listed-twice`, `lock-owed`, `lock-unlisted`, `lock-disowned`, and `test-unlocked <path>` — a `*.test.ts`
under `foundation/tests/` that no committed lock's directory holds; a new test directory gets its lock, or joins
a piece's, before the whole can be green. `verify --rev` of a revision before `2c08d132` is `LOCK_REFUSED`: the
tool of those lock commits does not know how today's judge hands it the tree.

**`pnpm foundation:bench`** runs 27 steps and ends `BENCH_GREEN rev=<id> steps=27 seconds=<n>` (exit 0),
`BENCH_RED step=<name> said=<…>` (1), `BENCH_REFUSED <no-repository|tree-differs|instance-stands|no-run-directory>`
(2) or, told to stop, `BENCH_STOPPED signal=<…> step=<name>` (130, 143). Before the verdict it says what became
of the instance — `BENCH_INSTANCE removed=… status=INSTANCE_ABSENT`, `removal-failed said=…`, `not-this-runs
said=…` or `none-made`: it removes only an instance this run made. Of the chain it runs proofs 1 and 3 of §7 on
instances it makes and removes; the anchor must be a full commit id and an ancestor of the judged revision, and
the rows must be seen given — to the instance this run made: the giving session first proves the cluster's
identity and gives nothing otherwise (`said=another-cluster`, `said=no-sysid`). Then the whole battery, then
every lock at that revision. Its verdict on a database is the snapshot's, never `CHAIN_GREEN` alone. `--only
proof` runs the chain's steps on a tree that differs from HEAD — the way to try a file before its commit — and
ends `BENCH_PROOF_GREEN`, never `BENCH_GREEN`. A fourth covered schema is red at the bench's last look on
purpose: its read login reads three named schemas, and a fourth is the lead's decision.

## 9. What is open, and binds

| Open | Until it lands | PLAN §12 row → where |
|---|---|---|
| The first change to a populated table | the seeding half landed with `0008` (the rows' texts of `foundation/tests/principals/expected/`); the changing half with `0012`, which gives `os.principals` a column and rewrites its rule over the rows that stand — the chain as it stood at file 11 built with its rows, the change carried over it, and two red twins (`foundation/tests/workers/`, lock `piece-18`); not proven there: a table changed while a door writes it, a change that rewrites a value, the company's instance. Still open: a file that writes into a table whose row security is forced lifts the force and puts it back in the same file | 6b, 14 → stage 1 (`stage-1/BUILD.md` §11) |
| What a login needs of the lock functions and `pg_notify()` | granted by name, tried with PUBLIC's taken away; on the company a superuser's grant (§5). The doors of runs need neither — `NOTIFY` asks no privilege — and are tried with both taken from PUBLIC (`foundation/tests/runs/`) | 7b, 10 → stage 1; stage 5 |
| Temporary objects, large objects and privileged extensions open to every login | the door rule; a stranger's routine in `os` turns the chain red | 5, 13c → stage 5 |
| Nothing of any runtime logs in as the installer; `alter role all … set` | the installer's login is the chain's alone; the statement is tried on a disposable twin only | 7 → stage 5 |
| No inventory of the company's instance before its digests are keyed | `inventory` and `outside` run on the bench only | 6c → stage 5 |
| The company's own expected texts, its installing role, a pooler in front, TLS to it | the committed texts are the bench's; the chain's session lock means nothing behind a transaction pooler; the bench connects to loopback without TLS and no command takes a target | 5, 7, 7b, 8, 9, 10, 14 → stage 5 |
| The platform's baseline — per-role settings, the extension set and its versions, the event triggers | held on the bench by the baseline text (§6) since piece 16. Still open: the platform library's server-level settings; a living instance — nothing watches a setting between two test runs, and a lost `pgrst.db_schemas` puts `public` back on the API while `os` stops being served | 14 → stage 5 |
| The platform's own credentials are the wall of his identity | on the bench the signing secret is the platform tool's public constant and every database login reads it from the database's defaults (a superuser's step removes it — the installer is refused); the admin key reads every private topic and enters any account; the API's and the broadcast's logins open with the tool's local password. Held as cases named OPEN (`foundation/tests/identity/cases/open-on-the-bench.ts`) | new, piece 16 → stage 5 |
| The broadcast service's login on the company | `os.fn_actor()` names the bench's (`supabase_admin`); another login is a new function file | new, piece 16 → stage 5 |
| His way back into a lost sign-in | the bench closes the one-time code and recovery for his address by a mail hook that refuses every mail of the sign-in service — the admin key's invitation too; behind it a ten-digit code of one second, one request a day. The company needs a real way back that is his (PLAN §6, stage 5): the hook is the bench's answer, not that design; and the gateway applies no rate limit to a code's verification on this stack | new, piece 16 → stage 5 |
| A token's life and a session's end | a door believes a token until it expires — after a sign-out, a changed password or a removed account too; no door looks at the session behind a token | new, piece 16 → stage 5 |
| The read rule of `realtime.messages` | it asks the session's topic, the row's extension and `os.fn_is_ceo()` — not the row's own topic or its private flag — and is permissive: a second permissive SELECT rule beside it would be a second way in. Its cases before the screen's subscription rests on it | new, piece 16 → piece 35's contract |
| `pg_maintain` on the liveness table | no login is a member on the bench and a new membership is red at the separation text; the beat gets a wait bound, and the membership is read on the company's twin | 8, 14 → stage 1; stage 5 |
| The clock library's upgrade | a new schema file carrying the library's migration text, rehearsed | 10 → stage 2 |
| This machine's kernel wall can strike a whole bench run (`timeout expired` at a connect) | until the wall's one line is edited, on his word, a holder keeps the four port numbers beside every run that talks to the bench, and the run's record keeps the holder's own line; no retry and no longer bound is added for it | the cut, 13b–13e, 14 → the machine |
