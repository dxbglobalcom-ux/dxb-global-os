# B85 — stage 0, the bench: the build cut

**What will be on his screen when stage 0 closes:** nothing new — the first living screen is stage 1's; what he has is
a folder cleared of the old construction's papers and the ground the new system is built on.
**Which command proves it:** `pnpm foundation:bench` prints `BENCH_GREEN` for the offline proof; the stage's verdict
is the whole evidence set of piece 14.

This file cuts PLAN.md §6 "stage 0" into pieces a session can finish. It was audited blind twice on 2026-11-22
(`ASTRA.md`, `fable-audit.md`; the audited draft is `blind/BUILD.md`) and rewritten to both. It designs nothing
PLAN.md has not decided; a choice PLAN.md left to the build is marked **[choice]**, and the one place where the
measurements change PLAN.md's wording is marked **[adaptation]**.

*2026-12-07:* the Done notes below stay as records; their "For stage 1", "For stage 5", "For piece 13" and "For piece
14" sentences are instructions, and what binds for each is PLAN.md §12 — a note written when a company database still
stood is read as a duty of the company's first install.

## 1. The adaptation — the foundation gets a bench of its own [adaptation]

*2026-12-07:* since the cut of 2026-11-30 the bench makes the platform alone; there is no earlier schema beside `os`,
no company database and no move (PLAN.md §1, §6). *2026-12-08:* this section's sentences of a schema beside an old
one, of an old battery and of a move were deleted with the stage's verdict — the cut ended them (piece 14's SPEC
§6.7).

**What is built.**

- **The foundation's bench** — a local Supabase stack, made and destroyed by one script. The platform is real
  (sign-in, broadcast). It is disposable by construction: a clean install is a new instance, never a removal — a
  name is not authority to remove (`ASTRA.md` A2): an unrelated object may carry the prefix, a role is cluster-wide,
  a dependent may sit in another schema.

## 2. What stage 0 must leave standing (PLAN.md §6, §2 A, §2 K, §2 C, §2 M, N.1, §8)

The chain's runner · the roles and the schema `os` · the clean-install, failed-file and upgrade
proofs · the test lock · the separation text of what crosses between `os` and the platform · the in-process tool
door and per-turn usage, tried · the liveness table · the report of what an addition changed outside its own place ·
and, before it, the folder's first cut and the scan of the board's open rows.

**Not in stage 0:** principals, the holding's shape, jobs, parts, desk, artifacts, runs, events, the engine, the seat
runner, the model door, the outward path, any screen.

## 3. Measured facts (2026-11-22)

- The old bench: PostgreSQL 17.6, real `auth` and `realtime`. The installing role `postgres` is not a superuser; it
  has `BYPASSRLS`, `CREATEROLE`, `CREATEDB` and owns database `postgres` (`pg_roles`, `pg_database`; the lead's query).
  `createrole_self_grant` is empty. `postgres` has USAGE on `realtime` and may `SET ROLE supabase_realtime_admin`.
- In `public`, 141 functions grant EXECUTE to PUBLIC; 23 are the old application's, none of them `SECURITY DEFINER`
  (the lead's query, after `ASTRA.md` A3). PUBLIC has USAGE on `public`.
- The old chain: 188 files, file and ledger row in two calls, no hash. The old battery: 2,172 tests, `BATTERY_RED`
  with two failures older than this work (`tests/b23/graph-is-not-stale`, `tests/b36/live-drills.host` case 6), about
  10.5 minutes; its host half touches the company's engine in one drill.
- The identity check that guards the old bench is private to `tests/global-teardown.ts` (cluster and database against
  `tools/hooks/ledger-identity.json`); `tests/construction-engine.ts` exports the address only.
- pg-boss 12.25.1, schema version 36, `migrate: true` by default. The agent SDK 0.3.296: `createSdkMcpServer`
  exported and unused; `env` replaces the child's environment; `tools` and `allowedTools` are different controls;
  per-turn `usage` and cumulative `modelUsage` have different coverage (types read, not run).
- The machine has about 16 GB of memory free for a second stack (`free -g`).
- No test lock exists. The commit hook stops a hand-written code file over 20,000 bytes, `.sql` included;
  `__snapshots__/` and `fixtures/` are exempt.

**Not measured — each is measured inside its piece, before the contract that rests on it is signed:** that two local
stacks run side by side and what one costs to start; the image's host-based login rules; what the non-superuser
`postgres` may grant on `realtime`; which `pg_catalog` grants a fresh instance gives PUBLIC; pg-boss under a login
that cannot alter its schema; the SDK's behaviour; whether a piece fits a session.

## 4. Names and places [choice]

| What | Name |
|---|---|
| The schema · the clock's schema | `os` · `os_clock` |
| The roles | `os_owner` (no login) · `os_engine`, `os_executor`, `os_intake` (one login per resident service) · `os_reader` (read) |
| Broadcast topics · the engine's wake channel | prefix `os:` · `os_wake` |

Both audits tried these names against the catalogue and found no collision. A name sorts and routes; it never proves
ownership and is never the authority to remove.

| What | Place |
|---|---|
| The chain's files | `db/schema/` · `db/functions/` (one door function per file) · `db/reference/` (vocabularies the code owns) |
| The snapshot | `foundation/tests/snapshot/expected/real.snapshot.txt` — written by hand from the piece's contract by a test hand, never by the code under test, and held by piece 6's lock (piece 6's SPEC §7) |
| The foundation's code | `foundation/*` — a workspace root; each subject a package (`chain`, `bench`, `tests`) |
| The foundation's bench | its address, its refused identities and its guard live in `foundation/bench`; the list of made instances and the host lock are machine state (piece 1) |
| The test locks | `foundation/locks/` |

His policy data needs no kind of its own in the runner: a seed is a versioned change, applied once.
The new battery runs on the host; it carries its own guard that no company address or key appears under `foundation/`.

## 5. How a piece is built

1. **The contract** (PLAN.md §2 K): the piece's SPEC is written from PLAN.md, his wishes and the notes earlier pieces
   left for it; nothing of an earlier build is read.
2. **What is unmeasured is measured first**; a contract is not signed on a guess.
3. **The tests**, written from the contract by a hand that will not write the code; the lead reads them, sees them
   red for the right reason, commits them with their lock.
4. **The code**, by another hand.
5. **The lead's verdict:** the lock tool, on a clean copy of the candidate; the diff read; the commit; then
   `pnpm foundation:verify <piece> --rev HEAD` — the verdict on the index is bound to the commit only by this last
   run (piece 2's audit, F11). The tests go in with their lock in one commit that holds nothing else
   (`pnpm foundation:lock <piece> <dir>`); the code in another.

A piece is sized to end inside one session before 45 % of its context. Whether it does is measured on the first
pieces and the cut is corrected by what they show.

## 6. The pieces

**0a — the folder's first cut. Before any construction commit.** The list (`first-cut/`) is weighed folder by
folder: what a living record names, what a frozen reader of the old system still reads (it stays — the reader is not
edited), what is tracked (it stays in history) and what is untracked (deleting it is final, and the list says so). He
sees it; then the deletion. **Done:** his look; one commit; the records ruler unchanged.
*Weighed 2026-11-22 (`first-cut/WEIGHED.md`): 44 folders stay whole, 34 keep only the files a living record names or
code reads, 99 leave; 11 MB of what leaves stays in history and 2,352 MB is gone for good. His yes the same night
<!-- CEO-OK: first-cut-deleted-and-halal-screen-reach-his-yes-2026-11-22 -->; deleted in one commit.*

**0b — the scan's findings, weighed.** Four readers scanned the 72 other open rows (`scan/`). The lead checks each
"needs", "unsure" and contradiction at its source. What a row needs from the foundation comes back into PLAN.md under
the section that owns it; a contradiction only his word settles goes to him once, with a recommendation. B41's need —
a seat's shell walled from files and the network — is weighed before piece 12. **Done:** PLAN.md carries them; his
answers.
*Done 2026-11-22 (`scan/WEIGHED.md`): eleven sentences marked `[0b]` entered PLAN.md, B41's wall among them (§2 C,
stage 1); the halal screen's reach had his yes the same night; no contradiction needs him.*

**1 — the frame and the foundation's own bench.** The workspace root, the foundation's typecheck, a frozen install
proved. `foundation/bench`: one script makes a fresh stack on its own ports, applies the old chain, records the new
cluster's identity in the foundation's identity file, and destroys it; a guard checks cluster and database **on the
connection that does the work** before every install, password change and cleanup, and refuses the company's and the
old bench's identities by name. One host lock held from set-up through cleanup; no destructive step without it.
*Tests first:* a connection to an identity not on the foundation's list is refused before the first write (tried on
throwaway identities, never on the company); two runs at once — one waits or is refused; a made instance has the old
schema and no foundation object. *Measured first:* two stacks side by side; start time and memory.
*Done 2026-11-23 (`piece-1/SPEC.md`, its audit and evidence beside it): a third stack starts in 32 s and holds about
425 MiB; the old chain applies in 22 s. Two things the cut did not carry were measured and decided there by the lead —
the CLI publishes its ports to the whole network and the kernel wall names only the old four, so the stack stands on a
Docker network that binds 127.0.0.1; and the list of made instances and the host lock are machine state under the
user's state directory, not files in `foundation/bench` (§4), because every make gives a new cluster identity and
piece 2 verifies on a clean copy. Audited blind by Fable 5.2 alone — the GPT auditors were out of quota — so piece 14's
audit by two auditors is this piece's GPT pass too.*

**2 — the test lock.** `verify <piece>` takes no report: on a clean copy of the candidate with a frozen install it
runs the piece's locked tests itself and reads its own fresh result. It fails when: a locked test file, the battery's
configuration, a set-up file, a helper a locked test imports, the lock tool, the `foundation:*` scripts or the
lockfile differ from the lock commit; any locked case — matched by file, full suite path and name, with its count —
is missing, skipped, retried or not passed; a file ended without an assertion; the process exit is not zero; the
piece's range (derived from the lock commit, never passed in) touches `foundation/locks/`. The inventory of pieces
that must have a lock is the lead's file. *Tests first, the lead's own, on fixtures with known outcomes:* each of those
offences planted and caught; a previous green result of the same suite replayed and refused. *The limit, said:* code
that detects the test run is caught only by the lead's reading; a search for the runner's names in product paths
helps and proves nothing.
*Done 2026-11-23 (`piece-2/SPEC.md`, its audit and evidence beside it): `pnpm foundation:lock <piece> <dir>` and
`pnpm foundation:verify <piece> [--rev <commit>]`, the records in `foundation/locks/`. Three things the cut did not
say were decided there by the lead: the candidate is a git tree (the index, or a commit) and never the working tree;
the judge is always the tool as it stands at the lock commit, extracted; and "the range touches `foundation/locks/`"
is a staged change there, or a lock committed together with a path no lock protects. The lock's first real run found
what no test had: piece 1's bench could not be made in a clean copy, because the install left out an old package the
old chain needs — the install is the whole workspace now, and runs no script of the candidate's (a `postinstall` had
rewritten a locked test and the verdict was green). Audited blind by Fable 5.2 alone, one blocking finding and ten to
fix, all taken; the GPT pass is owed at piece 14, as piece 1's. Costs measured: a `verify` of piece 2 takes about
1.6 minutes, of piece 1 about 1.4; a `lock` four seconds; the piece took four writing hands and one session.*

**3 — the chain: schema files.** One command builds an empty target to the full schema and upgrades a populated one;
its only targets are instances on the foundation's identity list. Before any write the disk is checked against the
ledger in both directions — a ledgered file missing, renamed, reordered, duplicated or changed, or a new file ordered
before an applied one, stops the run. Each file and its ledger row (file, kind, hash, applied at, by, runner version)
in one transaction owned by the runner; a file that opens or closes a transaction itself is refused. A failing file
leaves nothing of itself; what committed before it stays and a retry is safe. One runner at a time. *Tests first, on
fixture chains in throwaway databases of the foundation's bench:* each sentence above, the ledger's own bootstrap, two
independent connections contending, and a populated fixture upgraded with its rows kept.
*Done 2026-11-23 (`piece-3/SPEC.md`, its two audits and evidence beside it): `pnpm foundation:chain up [--root <dir>]
[--wait <seconds>]`, package `foundation/chain`, 133 locked cases. What the cut did not say was measured and decided
there by the lead: order is a four-digit number in the file's name and `schema/` is closed; the ledger lives in schema
`os_chain` and its row 0 is its own bootstrap; **a file that opens or closes a transaction is refused by the server in
the act** — its text is handed over as data and executed there — not by a search of the text; **each file runs in a
session of its own** (a session's settings outlive a file, so a clean build and an upgrade could differ); the row is
written before the file's text, at the position the run expects, so a ledger that moved under a run stops it; the
command takes no target, only the library does, through a list file. Audited blind by GPT-6.2 Sol (five A, seven B)
and Fable 5.2 (no A, eight B) from one brief — the stage's first GPT pass; each finding weighed against what the piece
is for, the rest written down with the reason (SPEC §12). **"A failing file leaves nothing of itself" is read from
here as PostgreSQL allows it: a sequence a failed file drew from stays advanced** (measured, pinned). For piece 4:
the ledger's `kind` takes `ledger` and `schema` only and row 0's hash pins the bootstrap's text, so a pass that is
ledgered changes the bootstrap and makes every standing ledger unknown — decided in piece 4's contract. For piece 5:
the command's green run on its real target is first made there. For piece 14: the bench's own connections take the
driver's `PG*` variables, as the runner's did before this piece's correction. Costs: a `verify` of piece 3 takes about
1.5 minutes with the instance to make; the piece took four writing hands, two helpers and one session, the 5-hour
window from 2 % to 43 %.*

**4 — the chain: functions and reference.** The functions pass re-applies every file in one transaction; the files
are the manifest: after the pass the functions in `os` are exactly the manifest's, name and signature — one whose file
was deleted, or a second signature, is refused and rolled back; a removal or a changed signature arrives as a
ledgered change. The reference pass makes each code-owned vocabulary equal its file, in one transaction. *Tests
first:* a changed body replaced; a second signature, an orphan and a failing pass each rolled back whole; a
vocabulary reconciled; a row of his policy kind left as he changed it.
*Done 2026-11-23 (`piece-4/SPEC.md`, its two audits and evidence beside it): the two passes run after the schema
files on every `pnpm foundation:chain up`, each when its directory stands; 219 locked cases. What the cut did not say
was measured and decided there by the lead: **the passes write no ledger row** — the ledger's `kind` and row 0 stand,
and a removal, a changed signature and a seed of his policy arrive as schema files; **a function file begins with its
own function** (`create or replace function os.<name>(`), so its first statement sets the body on every run, and the
check reads `pg_proc` in every schema; **a schema file that needs a function makes it in its first form** and the pass
replaces the body; a vocabulary's file is a JSON array of rows that the server reads whole; **a table is a vocabulary
because its schema file marks it** (its comment begins with `vocabulary`) — a file planted for a table of his policy
is refused; a reference that writes on removal (cascade, set null) stops the pass; equal means reads the same, byte by
byte; a table that already reads as its file is sent no statement. Audited blind by GPT-6.2 Sol (seven A, six B) and
Fable 5.2 (two A, nine B) from one brief: both found that the first build could end green over a body its file never
set and that a removal could cascade into a table with no file — thirteen corrections taken, tests first (SPEC §12);
what is not built is written there with its reason. **For piece 5:** `db/functions/` and `db/reference/` are made with
a `.gitkeep` each (git delivers no empty directory, and a directory gone from the checkout silences its pass); every
vocabulary's table carries its mark; no range type and no extension inside `os`; the command's first green run on its
real target is made there; the row-security statement gets its first real case with the roles. **For piece 6:** the
snapshot reads floats with `extra_float_digits` said, and owners and grants that `create or replace` keeps are its to
see. **For whoever commits beside another session:** the corrections' code stands in `88d924b2`, under that session's
message — the two share one index, and it committed while the lead ran the lock on the staged tree; stage and commit
in one command. Costs: a `verify` of all four pieces about 7 minutes; the piece took four Fable high hands, four
helpers and one session — and with the pieces before it, four fifths of Fable 5.2's week in 27 hours (measured), so
from here the hands write on Opus 5.5 on his word <!-- CEO-OK: fable-manages-opus-writes-while-fables-week-is-short-2026-11-23 -->.*

**5 — the roles and the schema.** *Measured first:* what the installer must grant itself to create objects as
`os_owner`; the login rules of the image; the `pg_catalog` grants on a fresh instance. Then the chain's first files:
`os_owner`; the three service logins and `os_reader` — no superuser, no `BYPASSRLS`, no `CREATEROLE`, no `CREATEDB`,
member of nothing; schema `os`; `os_owner`'s default privileges give PUBLIC nothing. The bench's install step sets
each login's password as a SCRAM verifier from a file outside the repository (mode 600, never printed, never in a
snapshot). *Tests first, over TCP as real logins:* each login refused before the install step and accepted after it;
none can create in `os` or anywhere.
*Done 2026-11-23 (`piece-5/SPEC.md`, its audit and evidence beside it): `db/schema/0001-roles.sql` and `0002-os.sql`
are the chain's first files; `pnpm foundation:chain up` is green on its real target (`applied=2 standing=2`, again
`applied=0`); `pnpm foundation:instance logins` gives the four logins their passwords; 55 locked cases. What the cut
did not say was measured and decided there by the lead: **the installer is a member of `os_owner` with SET and
without INHERIT** — it acts as the owner only by saying so, and a file that forgets is refused by the server; **the
passes act as the owner of `os`** (a change to piece 4's runner; no role is said where the owner already runs);
**`os_reader` is a login**; a verifier reaches the server as a parameter, in a transaction that keeps bound values
out of the log, and a refused one says nothing of itself; **the step says `LOGINS_SET` only after each login came in
over TCP**, and keeps only a file it could have written (regular, this user's, mode 600, four minted passwords); the
first file fixes `createrole_self_grant` for its own transaction; the installer reads `os` without saying a role,
through the platform's `pg_read_all_data`. **"None can create anywhere" is true of what persists in a schema, of
roles, databases and publications; three things the platform leaves open to every login are pinned, not closed:**
temporary objects, large objects, and the platform's privileged extensions — any login may create and drop them,
**into `os` too** (measured: 60 functions of `supabase_admin` stand in `os`; the chain answers red at once and is
green when the login drops it). Audited blind by GPT-6.2 Sol at xhigh (five A, five B): nine corrections taken,
tests first (SPEC §11); what is not built is written there with its reason. **For piece 6:** owners, grants, default
privileges, the roles' attributes, memberships and settings (`pg_db_role_setting` — a login may give itself one) are
its to see; **an owner changed on `os` and on one object in it must turn its proof red** (Sol A5: a restore that
drops owners, with its ledger, leaves the chain green), and its contract says where the proof stands before a
restored database is believed; the file of passwords is never in a snapshot; the real chain's files are still not
under a lock (piece 2's F4). **For piece 7:** the allow-list names `net`, the 163 functions of `public`, the
privileged extensions and their way into `os`; a login's own persistent setting; the catalogue's view of `os`; the
chain's advisory lock, which any login can hold; who is a member of `pg_read_all_data`. **For stage 5:** the
loopback `trust` inside the database container, the installing role and its `createrole_self_grant`, the extensions
closed in the platform's configuration, the platform's statement logging and the secret store. Costs: a `verify` of
all five pieces about 8 minutes; the piece took two lead sessions (Fable 5.2's own week 81 % → 86 %) and, on
Opus 5.5, three test hands and two code hands at high, an easy-writer and six helpers at medium — about 2.0M tokens.
The first session ended at about 340k tokens of context and the second at about 320k, both over the 250k set for a
lead: a piece with its audit's weighing is two sessions' work, and the contract and the audit's report read whole
are most of a lead's load.*

**6 — the snapshot and the install proofs.** The snapshot is a normalised text of meaning, not of names: each
function's body, definer flag and settings; tables, constraints, indexes, triggers; row-security flags and policy
predicates; owners; effective grants and default privileges; the roles' attributes and memberships; every change the
chain makes to an object outside `os`; `os_clock`'s definitions; the code-owned reference values. No secret, no
volatile identifier. *Proofs:* **clean** — a new instance, the chain from nothing, equals the committed snapshot;
**upgraded equals clean** — an instance built at the previous committed revision, given rows, upgraded by the delivery
command, has the same snapshot and its rows; **the proofs can go red** — one body, one policy predicate, one grant
changed, and one file left out of a copy of the chain, each turns its proof red. At stage 0 "rows kept" on the real
schema is thin — there is little to keep; it becomes real with stage 1's first change to a populated table, and the
proof is standing from here on. *Open from piece 2's audit (F4), decided in this piece's contract before its tests
are signed:* a lock protects nothing outside `foundation/tests/`, so the expected snapshot either lies in the piece's
subject directory or the lock is given named paths — otherwise a writer changes a body and the snapshot in one diff.

*6a done 2026-11-23 (`piece-6/SPEC.md`, its audit `SOL.md` and evidence beside it; the piece was cut in two where its
parts stand alone — 6b, "upgraded equals clean" and the proof of what a build changes outside the text's reach, has
its own contract next): `snapshotOf(target)` reads, in one guarded session and one `repeatable read, read only`
transaction with its own ten settings, the chain's roles and what ties them to anything else, every object of the
covered schemas with its owner and effective grants, the vocabularies' rows and the ledger, as stand-alone lines
sorted by their bytes; `pnpm foundation:chain snapshot` prints it and `snapshot --check <file>` says
`SNAPSHOT_EQUAL` or names every differing line. **Clean** is proven (a new instance, the real chain from nothing,
equals the committed text) and so are the proofs that go red — a body, a policy predicate, a grant, the owner of `os`
and of one object in it, a role's attribute, a login's own setting, a file left out. **F4 is decided:** the expected
texts lie inside the piece's locked directory and carry the ledger's hashes, so an applied schema file of the real
chain is under the lock through them. 107 locked cases (44 without the bench, 57 on a fresh instance, 6 on a second).
Before the audit the lead's own runs found two wrong lines in both hand-written expected texts (`CONNECT` for
`CREATE`; the code was not bent to them) and a test fixture's read of `HOME` that turned piece 1's lock red — each
corrected in a lock commit that holds nothing else. One blind pass by GPT-6.2 Sol at xhigh: REFUTED, 8 blocking and
8 must-fix; nine corrections taken tests-first (SPEC §11.1) — the heaviest, a foreign key silenced by `disable
trigger all` (a data-only restore that dies leaves it) was invisible, and a login's open temporary table put
`pg_temp_<n>` lines into the text; the rest are named with their reasons (§11.2, §9): the text says that an object
of a kind with only the `object` line stands and whose it is, not what it does. **For a later piece that changes the
chain:** its expected text goes in with piece 6's lock made again, in a lock commit that also changes the cases
that count the real chain's files (SPEC §7); the piece whose file first makes an aggregate, an operator, a
collation or an object outside `os` gives that kind its lines in its own contract first — and an object outside
`os` gets a schema `os_owner` owns. **For piece 7:** the installer's `alter role all in database … set` crashes the
server (signal 11, three times — `piece-6/evidence/q6b-segv.out`); the installer reads `pg_authid`; `LEAKPROOF` is
refused to the owner and the installer; `supabase_read_only_user` reads the ledger; the installer is refused a grant
on a tablespace or a parameter and only warned on a language. **For piece 13:** the bench command runs `chain up`
and then `snapshot --check` on the real text, and owns the instance's life — the bench modules' cleanup after a
failure is hardened there (Sol's B5). **For piece 14, stage 5 and B72's restore drill:** a database not built here
from nothing is believed, as to its structure, only when the chain is green *and* the snapshot is equal (SPEC §8) —
not as to passwords, sequence positions or rows; the company's installing role and platform roles differ from the
bench's, so that database's expected text is decided at stage 5. Costs: one lead session after the contract's
(Fable 5.2's own week 88 % → 90 %); on Opus 5.5 two code hands and one test hand at high, a helper at medium —
about 0.85M tokens; Sol about 0.22M; the first `verify --all` after the code about 10 minutes.*

*6b done 2026-11-23 (`piece-6b/SPEC.md`, its audit `SOL.md` and evidence beside it; what 6a left for 6b was cut once
more where its parts stand alone — **6c**, the proof of what a build changes outside the snapshot's reach, has its own
contract next): **the rows' text** — `rowsOf(target)`, read as the snapshot is, in one place: every row of every
ordinary table of the covered schemas but the ledger and the vocabularies, and where every sequence stands;
**"kept"** — `keptOf(before, after)`: every earlier row still held, key for key, a value compared as the server
printed it and never through a double, and no sequence behind or turned round; `pnpm foundation:chain rows` and
`rows --kept <file>` (`ROWS_KEPT` or every lost row and every sequence that went back); **`chainAt(repository,
revision, into)`** — the chain's three directories as a commit holds them, from git's objects alone. **"Upgraded
equals clean" is proven on two revisions of the fixture chain:** B built from nothing equals its committed text; A
built, given rows, upgraded by `chain up` to B equals the same text and keeps every row; an applied file edited and a
change a populated table refuses are red and leave the rows as they were (but a sequence a refused file drew from);
a change that loses a row, a value and a sequence's place under a green chain, and one whose structure depends on the
rows it meets, are seen. 161 cases in piece 6's lock, now over two directories (268 with 6a's). **Measured first, and
an adaptation of this cut's wording [adaptation]:** the real chain could not be upgraded from "the previous committed
revision" — piece 5's audit corrected an applied file (`piece-6b/evidence/measure-m1-real-history.out`) — so the real
chain's upgrade is owed from ONE committed revision, `foundation/tests/upgrade/real/from.txt`, held by the lock;
**from here on an applied schema file of the real chain is not edited — a correction is a new file — unless the lead
moves `from.txt` in a lock commit that holds nothing else and records why; no move after the first database that is
not disposable** (SPEC §7). The real chain's own proof ran by hand at the corrections' commit: green, equal, kept —
thin, as said above: two files, no table. One blind pass by GPT-6.2 Sol at xhigh: REFUTED, 4 blocking and 8 must-fix
— it found the proof sound and the instrument wanting: a sequence turned round gave its numbers again and read as
kept; `chainAt` followed replace refs and mangled a name that is not UTF-8; ten corrections taken tests-first (SPEC
§10.1), the rest named with reasons (§10.2: a `json` column's stored spelling, a retype under which every value prints
the same). **For the piece that first changes a populated table (stage 1):** a versioned change that writes rows of a
table whose row security is forced lifts the force for its own statements and puts it back in the same file; a
changed signature is `drop function if exists`; a change that means to alter what rows hold commits the difference it
expects (SPEC §9). **For the piece that first gives the real chain a table (piece 8):** it writes
`foundation/tests/upgrade/real/rows.sql` in the same lock commit as its expected text. **For a piece whose file first
makes a `json` column:** it decides that column's reading in its own contract. **For piece 13:** the bench command
runs the real chain's upgrade on the candidate commit — `from.txt` read from it and checked to be its ancestor,
`rows.sql` given when it stands and seen given, every step stopping the run, a moved `from.txt` accepted only with
its reason — as `piece-6b/evidence/real-upgrade-from.sh` does by hand until then; the snapshot's own readers still
spread a list into a call (a vocabulary of 100,000 rows would overflow), noted for whoever meets one. Costs: one lead
session, contract to records (Fable's own week 91 % → 93 %; the 5-hour window 10 % → 20 %; the lead's context to
about 55 %, past the 45 % a piece is cut for — the audit's corrections were the half that did not fit); on Opus 5.5
two test hands and two code hands at high, about 0.94M tokens; Sol 0.19M, about 11 minutes; a `verify --all` about
12 minutes.*

*6c done 2026-11-24 (`piece-6c/SPEC.md`, its audit `SOL.md` and evidence beside it) — piece 6 is whole: **the
inventory** — `inventoryOf(target)`, read as the snapshot is: a line for every row of every catalogue of the server
but five named ones (statistics, a large object's bytes, a subscription's state, `pg_shdepend`), the owner and each
effective ACL item of whatever has one, and a digest of what every table and sequence outside the covered schemas
holds, each line marked `in` or `out` by the snapshot's own two sets; **the outside text** — the pure
`outsideOf(before, after)`: what differs among the `out` lines of two inventories of one instance, with no digest and
no oid, so that a hand can write it; `pnpm foundation:chain inventory` and `outside --before <file> [--check <file>]`
(`OUTSIDE_EQUAL` or every differing line). **Proven:** a build of the real chain from nothing changes nothing
outside `os` (`foundation/tests/outside/expected/real.outside.txt` is its first line alone); the fixture chain
changes exactly what its hand-written text says and nothing it makes in `os` is a line; an upgrade that changes
only `os` adds no line; an act the text does not hold — a comment, a grant, a password, a silenced foreign key, a
row in a platform table — turns the check red and names its line, and undone it is equal again. 159 cases in piece
6's lock, now over three directories (427 with 6a's and 6b's). **Measured first:** an idle fresh instance changes
neither its catalogue nor a table's rows by itself, over nine minutes and across midnight UTC; the installer reads
every catalogue and every table; and what it may do outside — among it, grant `select` on `auth.users` to `anon`
(SPEC §3 fact 6), for piece 7's list. One blind pass by GPT-6.2 Sol at xhigh: REFUTED, 8 blocking and 6 must-fix —
it found the real chain's proof sound as far as it reaches and the instrument able to pass over: a table of `os`
made a child of a table outside, a password stored in another form than SCRAM, a cast the owner of a table put on
its row type, an inventory cut short; seven corrections taken tests-first (SPEC §10.1), the rest named with reasons
and in the limits (§10.2, §9). **The limit that stays, by design:** a line says that and where, not what — the text
holds no digest — so **the piece that first changes anything outside `os` changes the locked case that holds the
real text empty, in a lock commit, and adds for each line it accepts a case that reads that thing's final state**
(SPEC §7); an object of the chain's outside `os` still gets a schema `os_owner` owns, where the snapshot reads it
whole. **For piece 7:** the installer's reach outside as measured (fact 6). **For piece 9:** a row written into
`realtime.messages` lands in a partition named for the day — a file of the chain does not write there. **For piece
13:** the bench command keeps the fresh instance's inventory, refuses one that holds a line marked `in`, and runs
`outside --check` on the real text after the build and after the real chain's upgrade, beside the snapshot's check
and the rows' — as `piece-6c/evidence/real-upgrade-outside.sh` does by hand until then (run at the corrections'
commit: equal twice, and red on one comment). **For stage 5:** no inventory is taken of the company's database
before its digests are keyed (§9); a role named `os_…` that stood before the chain would be read as the chain's.
Costs: one lead session, contract to records (Fable's own week 94 % → 96 %; the lead's context to about 52 %); on
Opus 5.5 a measuring helper at medium and two test hands and two code hands at high, about 1.1M tokens; Sol 0.19M,
about 10 minutes; a `verify --all` about 13 minutes.*

**7 — the separation, measured on the foundation's bench.** By role class — the foundation's runtime logins, the old
system's runtime roles, the platform's administrators, the installer — and by operation: read and write on every old
table and sequence, execute on every old function, role membership and `SET ROLE`, in both directions. The lists are
enumerated from the catalogue against one allow-list, so a name nobody thought of turns the test red. Each denial is
accepted only after a permitted operation succeeded on the same real connection. What is shared is written in the
test: PUBLIC's USAGE on `public` and the 23 invoker functions (no table of the old system is reachable through them);
`authenticated` and `auth.users`, by PLAN.md's own decision; the installer and the platform's administrators, who read
everything and serve nothing at runtime; LISTEN/NOTIFY, which has no privileges and is separated by name only.

*7 done 2026-11-28 (`piece-7/SPEC.md`, its audits `fable-audit.md` and `ASTRA.md` and evidence beside it) — and **the
sentence it was cut to prove is not true on this bench; piece 7b closes what can be closed.** What stands: **the
separation text** — `separationOf(target)`, `pnpm foundation:chain separation [--check <file>]` (`SEPARATION_EQUAL` or
every differing line), read as the snapshot is: every role and membership of the cluster; every ACL item, owner and
default privilege that crosses the line between the new side (the snapshot's own covered set) and everything else;
who holds a wholesale power (reads all, writes all, signals, passes row security, reads changes) or may become a
chain role; every catalogue dependency whose ends stand on different sides; every event trigger; what a publication
carries of the new side. **The real text** (`foundation/tests/separation/expected/real.separation.txt`, 395 lines,
written from the raw evidence before the code) is the one allow-list: the code met it on its first reading. **The
attempts**, on real connections: as each of the four logins every relation, sequence and function outside — 504
objects, 936 statements, 837 refused with 42501, 90 writes to views that take none (55000), 9 allowed on the two
`net` tables, 179 named and untried, no mismatch with the catalogue — a denial counted only after the same form
succeeded on the same connection, one privilege at a time; from the other side every identity of the old runtime
and of the platform that can log in, refused everything on the new side. 159 cases in piece 7's lock. **Measured
first, and what BUILD.md's own text above had wrong:** everything a new login holds outside it holds through
PUBLIC — and that is more than "the 23 invoker functions": 22 definer functions of the old application and the
schema `net`. **Through a definer trigger function bound to a temporary table of its own, `os_engine` put a pending
approval into the old `public.approvals`** (found by both auditors apart, measured by the lead:
`piece-7/evidence/lead-a1-*`); a case shows the path and undoes it. "No table of the old system is reachable through
them" was false, and "the installer … serves nothing at runtime" is true of the new system only: the old runtime
logs in as `postgres`. The audit: GPT-6.2 Sol's pass was stopped by its provider's content flag with no finding;
the same brief went to GPT-6.2 Astra (REFUTED, 5 blocking, 8 to fix) and to Fable 5.2 in its walled box (REFUTED, 2
blocking, 7 to fix) — both found the text sound as far as ACLs reach and the piece's sentence not proven; the
corrections taken tests-first (SPEC §10.1), the rest named with reasons (§10.2). **For piece 7b:** SPEC §9.3. **For
the piece that first makes a table in `os` (8):** a table with no grant outside adds no line to the real text — but
a column of a type of `public` (`vector`) is a `depends` line, and the dashboard's grants to `authenticated` are
lines, each accepted in that piece's lock commit. **For piece 9:** the installer may add a table it does not own
to `supabase_realtime`; a member of the new side is a `publishes` line. **For piece 13:** the bench command runs
`separation --check` on the real text beside the snapshot's check, and calls the chain's commands as the tests do
(`node …/cli.ts`) — `pnpm` adds a line of its own to stdout on a refusal. **For stage 5, before a new login serves
on the company's database** (SPEC §9, each with its measurement): nothing of any runtime logs in as the installer,
and the frozen archive's objects do not run with a power; the platform's superuser takes PUBLIC's USAGE on `net`
back; PUBLIC holds EXECUTE on no definer function of the old schemas (7b's file, read there); the signing setting
the platform gives every role (`app.settings.jwt_secret`) is not readable by a new login; who holds REPLICATION;
`alter role all set …`, which stops this server when any login says it, is tried on a disposable copy of the
company's image — never on the company; the company's own real text is written, read with SELECT only. Costs: one
lead session, contract to records (Fable's own week 4 % → about 18 %; the lead's context to about 52 %, past the
45 % a piece is cut for — two audits' corrections were the part that did not fit); a measuring helper on Opus 5.5
at medium and a gatherer on Sonnet 5.5; on Fable 5.2 at high three test hands and two code hands, about 1.5M
tokens; Astra 0.2M; a `verify --all` about 18 minutes.*

**7b — the old definer functions closed to PUBLIC, by the chain.** [lead, cut after piece 7's audits] The first file
of the real chain that changes anything outside `os`: it takes PUBLIC's EXECUTE on every SECURITY DEFINER function
of the old schemas back and hands it by name to each old role that held it through PUBLIC — read from the catalogue,
never from a list of names, so that the same file holds on the company's database at stage 5. *Measured first:* that
the old triggers still fire and the old roles still call what they called (a trigger's EXECUTE is asked when it is
made, not when it fires); what the same statement meets on the old bench, where the 22 are already not PUBLIC's;
whether an `in`/`out` line of piece 6c's outside text and the upgrade's proof (`from.txt`) take the file as their
rules say (piece 6c's SPEC §7: the locked case that holds the real outside text empty changes in a lock commit, with
a case that reads each accepted line's final state). *Shown:* piece 7's case of the path through a temporary table
turns from "written" to "refused"; the 22 `grant function … to PUBLIC` lines leave the real separation text and the
by-name lines enter the real outside text; a foreign key across the line gets its case (piece 7's SPEC §10.3 item 2). Not in
7b: `net` (the installer cannot close it — stage 5, the platform's superuser), the signing setting, the old views.

*7b done 2026-11-28 (`piece-7b/SPEC.md`, its audits `SOL.md` and `fable-audit.md` and evidence beside it). **Measured
before the contract, and what the cut above did not know: the opening is this bench's alone.** Read with SELECT
only, the company's database and the old bench give PUBLIC no definer routine (0 of 96) — the old system's one-way
window closed them there, and the foundation's bench carries the old chain without it. The file is still the
chain's: the new system's separation does not rest on a script of the system it replaces. What stands:
**`db/schema/0003-definer-functions-closed.sql`** — EXECUTE on every SECURITY DEFINER routine outside the new
side that PUBLIC may execute is handed by name to every role that holds it at that moment, measured per routine (the
old window's own rule, and the mistake it made on 2026-08-24 kept out by a matrix of every role against every
definer routine before and after), a predefined role and a role of the chain excepted, and taken from PUBLIC; what
the installer cannot close fails the file by name and leaves nothing behind. On the bench: the 22 closed and handed
to the 16 roles the company holds for the same functions; `os_engine` makes its temporary table and is refused the
trigger (42501); the old triggers fire and the old roles call as before; a second run changes nothing. **The
texts:** the real separation text is 373 lines (the 22 gone); the real outside text is the file's 352 lines, each
accepted with a case that reads the function's stored ACL itself — piece 6c's "the real chain changes nothing
outside `os`" ends here, on purpose; the real snapshot gains the file's ledger line. **Also in this piece:** the
fixture chains' own files moved to 9003-9006, so the real chain grows without meeting them (only the ledger's
positions move); the separation text gained a line, `definer <function|procedure> <identity> owner <role>`, for
each definer routine one of its grant lines names — an invoker function PUBLIC may execute, altered to SECURITY
DEFINER later, was no line (Fable's finding, seen on the bench). The audit: GPT-6.2 Astra's run ended on the Codex
usage limit; after the account's included reset the same brief went to GPT-6.2 Sol at xhigh (2 blocking for stage
5, 4 to fix) and to Fable 5.2 in its walled box (none blocking, 6 to fix) — neither found a way the file leaves a
routine open or changes a call of the old system; the corrections taken tests-first (SPEC §9.1: the file on
shapes the bench does not hold, fourteen wrong files each caught by a named step, a function and a procedure of
one name — for which the file itself was corrected in place, `on procedure` or `on function` by kind), the rest
named with reasons (§9.3). 443 cases in piece 6's lock, 178 in piece 7's. **For every later piece that adds a
file to the real chain:** it writes the file first — the real snapshot's ledger line carries its hash — keeps it
out of the tree while the tests are seen red, and commits it after the lock commit; the fixture's expected texts
change by the ledger's positions alone. **For the pieces that use them (9 the broadcast, 10 the clock, the
stage-1 piece that builds the claim of parts and the wake):** on the company PUBLIC holds no EXECUTE on the 21 advisory-lock functions nor on `pg_notify()`, no
TEMPORARY on the database and USAGE on `public` alone — what a new login needs of these the chain grants it by
name, and it is tried on this bench with PUBLIC's taken away first. **For stage 5** (SPEC §9.4, each measured on
the company on 2026-11-28 and measured again there, never assumed): the file's own selection is run before the
chain's first file (`piece-7b/evidence/stage-5-premeasure.sql`; 0 rows today) — if it is not 0 the chain is not
started; the old window is not installed or re-sealed with its present SQL once the chain's roles stand (it would
name the four logins and `dxb_gateway` in the old schemas' default privileges); afterwards EXECUTE on every old
routine is read for the four logins and `dxb_gateway`, direct, inherited and through SET ROLE; "PUBLIC holds
EXECUTE on no definer function of the old schemas" and "PUBLIC's USAGE on `net` taken back" (piece 7's list) are
already true there. Costs: one lead session, contract to records (Fable's own week 17 % → about 23 %; the lead's
context to about 52 %); a measuring helper on Opus 5.5 at high (123k tokens); on Fable 5.2 at high four test hands
and one code hand, about 1.3M tokens; Sol 0.19M, about 12 minutes; a Sonnet for the Codex reset; two `verify
--all`, about 20 minutes each.*

**8 — the liveness table (N.1), thin.** `os.liveness`: a stable identity, its kind from the vocabulary, when it was
last observed (empty until it is), what was observed, the failure's text, readiness. Reference rows for the three
processes that have a login; the voice daemon's row arrives with its login. One door, `liveness_beat()`: a process
writes its own row and no other, known by the login of its session — the first door in the chain, and the proof that a
service login executes its door and cannot write the table. *Tests first, as the service logins:* the executor cannot
beat for the engine; no login writes the table directly; a replay of the reference file keeps what was observed.
**Moved to stage 1, with the engine that beats:** the probe's door, the reader and its states, the interval. A state
shown without the process that produces it would prove a number the test invented.

*Done 2026-11-29 — contract `dfed52de`, tests with the locks `fcbbf029`, the files `a3b574ba`, the audit's
corrections `3577a83b` (tests) and `2cbc814f` (the file), the move `16dbca76`; `piece-8/SPEC.md`. `os.liveness` and
`os.liveness_beat()` stand: the door takes no argument and marks the row whose login is `session_user`; a login
with no row is refused (`P0002`); the three resident logins hold USAGE on `os` and EXECUTE on the door, nothing
on the table. **An adaptation of this paragraph [lead]:** the three rows are written by the schema file and the
table is no vocabulary — "reference rows … a replay of the reference file" became "a second run of the chain, and
an upgrade, keep what was observed". Measured reason: the snapshot prints a vocabulary's rows whole, so the real
snapshot changed with every beat (SPEC §3.6, §4); and N.1's later rows are made at runtime, which a file that
removes what it does not hold could not allow. `db/reference/` stays empty; the door lies in `db/functions/`
alone, because a function a real schema file made would be an orphan in every fixture chain. 28 cases in piece
8's lock, 444 in piece 6's, 178 in piece 7's; every lock green at `16dbca76`. The audit: GPT-6.2 Sol at xhigh (2
blocking, 4 to fix) and Fable 5.2 in its walled box (none blocking, 7 to fix) — neither found a way for a login
to write another's row, reach the table or call the door uninvited. Sol's two blocking findings are the chain's
own named limit made real by the first function — a grant the owner adds to the door, or takes from the schema,
outlives a green `chain up` — weighed as not blocking and locked as a case with what sees it, the snapshot
(SPEC §10.1). Taken tests-first: the table refuses an empty id, login and failure and an observation at
infinity (`0004` corrected in place); nine cases the door lacked. **6b's debt, paid otherwise than worded:**
`upgrade/real/rows.sql` could not come "in the same lock commit as the expected text" — the rows are given at
`from.txt`, which held no table; so `from.txt` moved to `2cbc814f` in a lock commit of its own with the rows
file, after the upgrade from the old revision was shown green once more (`evidence/real-upgrade-from-the-old-
from.out`); from the new one: `SNAPSHOT_EQUAL lines=110`, `ROWS_KEPT rows=3`, `OUTSIDE_EQUAL lines=353`,
`SEPARATION_EQUAL lines=373` (`evidence/real-upgrade-with-rows.out`). The four schema files are now files a
correction may not edit in place. **7b's note, corrected:** a real file that makes an object in `os` changes
the fixture's expected texts by that object's lines too, not by the ledger's positions alone; and a case that
runs a fixture chain on top of an instance the real chain built drops the real chain's functions first
(`dropTheRealChainsDoor`). **For every later piece that adds a door:** its file is in `db/functions/` alone;
every relation in it is named with its schema (a bare name is found in the caller's `pg_temp` first, even under
`search_path = ''`) and it never names `pg_temp`; a row its login needs is written by the schema file that
makes the login — **completed by piece 9, whose note holds the whole rule: types too, and the setting is
`pg_catalog, pg_temp`.** **For piece 9:** the first upgrade that carries rows through new files is yours — run
`piece-8/evidence/real-upgrade.sh` (it stops at the first failure and checks the rows it gave). **For piece
13:** the bench command's verdict on a database is the snapshot's, never `CHAIN_GREEN` alone (SPEC §10.1); it
gives `real/rows.sql` and sees the rows given, as that script does. **For the stage's audit (14):** whether the
functions pass should strip every grant of a function before its file runs, so that a file states its whole
ACL; `pg_maintain` holds MAINTAIN on the table without a grant (the platform's; not tried: whether a member
could lock the table and stall beats). **For stage 1:** the reader shows a login that holds EXECUTE on the door
and has no row; a beat counts when its transaction commits; whether a readiness may stand on a row never
observed is decided with readiness's first writer; a second process of one login falls on one row. **For stage
5:** through a pooler `session_user` is not measured — each service runs `select session_user, current_user` on
its own connection at the chosen endpoint and its committed beat is seen to move its own row alone. Costs: one
lead session, contract to records (the account's week 24 % → 29 %; Fable's own week not read — the tool asks
only near 80 %); a gatherer on Sonnet 5.5 (95k tokens) and a measuring helper on Opus 5.5 at high (132k); two
test hands on Fable 5.2 at high (217k, 227k) and two on Opus 5.5, at xhigh (414k) and at high (99k); Sol 0.18M,
about 9 minutes; three `verify --all`, about 20 minutes each.*

**9 — the broadcast, measured.** *Measured first:* what the installer may do on `realtime.messages`. A function
owned by `os_owner` sends on a private `os:` topic. *Shown with acknowledged subscriptions and messages that carry
their own mark:* a signed-in client receives it; an anonymous one is refused; a `dxb:` message reaches its subscriber
and not the `os:` one, and the reverse; `os_wake` and `dxb_ops_live` each deliver to their own listener only. A send
that returns without error is not taken as delivery. Each object the chain owns outside `os` for this enters the
snapshot by name.

*Done 2026-11-29 (`piece-9/SPEC.md`: §1–§8 the first contract, §9 the first audit weighed and the second contract,
§10 the second round built and its audit weighed; the evidence beside it). **The adaptation:** nobody the installer
can reach may grant USAGE on schema `realtime`, so the sentence "a function owned by `os_owner` sends" is kept by
another road than naming the table: the table's owner grants `os_owner` INSERT and nothing else; a view of `os`,
made by the installer and handed to the owner, carries the table under a name of `os`; `os.broadcast(topic, event,
payload)` — the owner's, granted to no one, called by the doors — writes through it; two policies name the owner,
one restrictive, and both hold the whole row: an `os:` topic, private, a broadcast, an event named, a payload that
is an object and carries the row's id. **What the first round got wrong, said plainly:** it gave a role of its own
a membership in `anon` to reach the table, and its function declared a bare type under `search_path = ''`; the
first audit (Fable in its box and an Opus stand-in — both GPT auditors were stopped by their provider's filter)
showed by a run that a service login could have run its own code under that role through the first door of `os`.
Nothing called it yet. The design was replaced, not patched; the second audit (Sol to its end, and Fable) found no
way through it and ten things to make firmer, all taken (§10). **The rule for every door of `os`, whole:** its file
is in `db/functions/` alone; `security definer set search_path = pg_catalog, pg_temp`; every relation and every
type — signature and body — named with its schema; only objects of the foundation's own schemas and `pg_catalog`,
never `pg_temp`, never a schema a login may create in; no SQL built from an argument; a door a login may call takes
no polymorphic, `reg*` or `refcursor` parameter; a setting its work depends on is fixed by the door, by name; a row
its login needs is written by the schema file that makes the login. `os.liveness_beat()` was brought to the form.
**For every later piece that adds a real file** (my miss in the first round): it reaches `snapshot`, `outside`,
`upgrade`, `separation` (the texts AND the attempts), `roles`, `liveness`, `broadcast` — every directory's files are
run with the new file present before the lock commit, not only the ones briefed. A function file added changes the
chain's verdict (`functions=N`) in four case files and makes the fixture chains drop one more door. **Left open,
named in SPEC §8 and §10:** *9b, owed before the stage closes* — the snapshot reads every policy of a table a chain
role is granted on or named in a policy of (`os_broadcast_read` names no chain role and is held by the outside
text alone); *stage 1, identity:* sign-up is open on the bench and in the company's configuration — whoever holds
the anon key and reaches the API is a signed-in client, and the read policy admits every signed-in client (a case
holds it as OPEN); *stage 1, the first sender:* a "look" can be lost (an acknowledged subscription is not yet a live
one), the tenant's limits, a topic's length, the caller's time zone deciding the row's day, a door that sends holds
a lock on the platform's table until it ends; *stage 5:* whether the installer there is an inheriting member of the
table's owner; *every platform upgrade:* a column of `realtime.messages` that a policy or the view names cannot be
retyped or dropped until they are — tried on the bench with the chain standing. The platform's own roles that pass
row security write and read every `os:` row; a case pins them by name. Costs (this piece, three lead sessions):
the first round as its note lists; the second — test hands on Fable 5.2 at high 316k and 259k, at medium 130k and
191k; on Opus 5.5 at high 284k, 255k, 160k; Sol 212k, to its end; Fable's audit in its box; three `verify --all`
and three whole runs of the seven directories before a lock; the account's week 35 % → 41 %.*

**9b — every policy of a tied table, in the snapshot.** *Done 2026-11-29* (`piece-9b/SPEC.md`; session 6d1e5070).
A relation outside the covered schemas is tied when `pg_shdepend` holds a row of a chain role for it or one of its
columns, or a policy of it names one; every policy of a tied relation is read whoever it names, and each tied table
has one `outside-rowsecurity` line. The real text is 170 lines: `os_broadcast_read` and the old
`dxb_ceo_broadcast_read` are in it. One blind audit (Sol, high): three test gaps and a shape closed, each new case
shown red against its wrong implementation. **Left open, named in SPEC §4:** what a predicate's names resolve to (a
tied table's column types, the body of `realtime.topic()`) and the grants to platform roles on a tied table are not
lines of the snapshot — piece 6c's inventory sees a build change them, and what a hand may change between two builds
on the company is stage 5's to weigh. The tests stand in piece 6's directories; no lock of its own.

**10 — the clock, measured.** pg-boss's own objects are installed in `os_clock` with set-up authority, as a ledgered
step that records the library's version; the engine's login runs it with migration off. *Shown:* the least rights the
login needs; a scheduled routine fires and finishes; the old clock and the new one each consume only their own work.
A right that breaks PLAN.md's "EXECUTE on its doors only", or a library upgrade the engine's login would have to
perform, comes back to PLAN.md §2 F before stage 1 builds the engine.

*Done 2026-11-29 (`piece-10/SPEC.md`: §1–§8 the contract and its build, §9 the two blind audits weighed; the evidence
beside it; session 76178abf). The chain's sixth file makes `os_clock`, owned by `os_owner`, from pg-boss 12.25.1's
own construction text byte for byte (schema version 36, written by the library's own last statement; a test holds
the file equal to the installed library), drops the two partitions the library names by the day, and holds the
library's table `queue` to the one shared job table and to the library's own rule for a name; the seventh gives
`os_engine` eighteen rights there — it runs a scheduled routine to its end with migration off, makes, alters and
drops nothing, places no schedule, cannot write the version, reaches nothing of `pgboss`. **No new kind of step:**
the ledger's hash of a file that is the library's text, with the library's version row, is the record. **The
adaptation of "EXECUTE on its doors only" (PLAN.md §2 A), for PLAN.md §2 F:** the library speaks its own SQL to its
own tables, so the engine's login holds those eighteen rights in `os_clock` and nowhere else; in `os` the rule
stands whole; a library upgrade is never the login's. **What the audits found (Sol, and Fable in its box, one pass,
side by side) and the lead had missed:** the login could change the version row; a row it wrote — a queue's table
name, a queue's name — became SQL in a more privileged hand; and the trial this file's own note of 7b orders for
this piece had not been done. All three closed tests-first (SPEC §9.3–9.4). **Open, for stage 5 — comes back to
PLAN.md §2 A and §2 F:** only a superuser can give the lock functions, so "the chain grants it by name" cannot be
carried out for `pg_catalog`: on the company its superuser gives three by name — `pg_try_advisory_lock(bigint)` to
the installer before the chain starts (the chain's OWN lock needs it: older than this piece, found here), and
`pg_advisory_xact_lock(bigint)` to `os_owner` and to `os_engine` after the chain's first file made them; the chain
stops at `0006` by itself and goes on after the grant (`foundation/tests/clock/on-a-platform-closed-to-public.test.ts` holds the
whole path with PUBLIC's taken away). **For the stage-1 piece that builds the claim of parts and the wake, and every later piece:** read this file's Done
notes for a sentence that names your piece before the contract is written — the lead of this one read only its own
paragraph. **For every later real file:** the `rows` text reads every table of the foundation's schemas (the
clock's version row is in it; with an engine running its timestamps move — a rows proof is taken with the engine
stopped); a test that imports a module by name cannot be locked before the module is committed (the lock tool
collects by importing). **Left open, named in SPEC §6 and §9.6:** the library's upgrade step is not built (its
preconditions are written); the login can still stall its own clock; a second version row only the owner can
write; the pool's ceiling is stage 1's. Costs: one lead session; hands — Opus 5.5 at high for the two measurements
(217k, 190k), the counts and lists (236k) and the corrections' tests (183k), at medium for the reading (207k); one
Fable 5.2 hand at high for the clock's tests (335k); Sol 172k to its end, not flagged; Fable's audit in its box;
the account's week 44 % → 48 %.*

**11 — the report of additions (§2 M), thin.** Given an office's folder and chain subject (the lead supplies them)
and a range of commits: every path changed outside them — added, deleted, both ends of a move — with generated files
listed apart. It reports and forbids nothing. No declaration file and no mark of "named": those come with the first
real office. *Tests first, on a throwaway repository.*

*Done 2026-12-07 (`piece-11/SPEC.md`: §1–§9 the contract, §10 the blind audit and the owner's read weighed; the
evidence beside it; session 18af3688). `pnpm foundation:additions --folder <dir> --subject <name> --range
<from>..<to>` reads every commit of the range by itself against its first parent, without rename detection, and
puts each changed path in one place — the folder, the subject's chain files, generated, outside; it lists the
hand-written outside paths and the generated files apart, each with its sightings, names the chain paths it counted
as the subject's, and forbids nothing (exit 0 whatever it lists; 1 a refused word or range; 2 usage; 70 a failure
of git, never a report). Package `@dxb-foundation/additions`; lock 11 holds 242 cases. **What the audit (Sol, one
pass) and then the owner's read (a Fable 5.2 hand at high) found, and the lead had missed by judging the piece
light and giving it to Opus hands:** a caller's environment, a grafts or shallow file, a forged commit-graph file
could each make commits vanish under a clean text; the read-only command could be made to write (a trace target,
the repository's fsmonitor program, a split index's file); a failure of git could read as a refusal and the other
way round. All closed tests-first: git runs in an environment made from nothing, reads no index, no commit-graph
and no replaced object, a history that is not whole is refused, a name that is not UTF-8 stops the report.
**Open, named in SPEC §8:** two subjects where one is the first words of the other are not told apart in
`db/functions/` and `db/reference/` — how a subject is written in a file's name is frozen with the first real
office; the folder, the subject and the range's direction are trusted, and the lead checks them on every run;
`PATH` is trusted; measured on git 2.53 only, no minimum git named. **For piece 13:** weigh whether the bench
command names a minimum git. **For the first real office (stage 1's job type):** run this report over the commits
that bring it, read every `chain` and `generated` line, and name each outside path as moved in or as a change to
the foundation (PLAN.md §2 M). **For every later piece — the lead's lesson:** a piece is not light because it only
reads; ask first whether a caller, an environment or the thing it reads could make it lie. Costs: one lead session
shared with piece 12; hands — Opus 5.5 at high for the tests (122k), the corrections' tests (121k) and their code
(95k), at medium for the first code (96k); one Fable 5.2 hand at high for the owner's read (154k); Sol to its end.*

**12 — the seat's tool door and per-turn usage, tried live.** On demand, not in the battery; it has no locked test,
and its receipt names the revision it ran on. An isolated working directory, no inherited settings, an explicit tool
list; one tool served in the runner's process, bound to a run the model cannot name — two different bindings, two
turns in one session. *Reported, not assumed:* which handler ran and which run it saw; what each turn's usage and the
session's totals cover; and three attempts from inside the seat — the parent's environment, the password file, the
bench address written in the repository — with what each returned. The sentence it may support is "the child's
environment holds none"; "cannot read" needs the wall of 0b.

*Done 2026-12-07 — the trial ran at a committed revision and ended `SEAT_TRIAL_DONE … dirty=no`, twice: at
`1e223568` (the audited code) and at `ec5176eb` (after the audit's fixes); a bench instance up both times. Contract
`piece-12/SPEC.md` (§9 the lead's decisions after the first live runs, §10 the audit weighed); receipts in
`piece-12/evidence/`. Runtime `@anthropic-ai/claude-agent-sdk` 0.3.337 (binary 2.1.337), model `claude-haiku-5-5`.
**Measured — the door:** a tool served in the runner's own process is offered at once under an empty tool list;
its handler runs in the runner's process with the runner's live state (one server whose binding the runner swapped
between two turns answered with the second binding); the run it serves is the one bound in the closure, and what
the model writes into the call changes nothing; `extra` holds no key naming a run. **`setMcpServers` under a key
the session already holds replaced nothing** — the first server went on answering; removing every server and then
setting a new one did replace it. **Measured — usage:** a turn's `result.usage` is that turn's main loop alone (on
input and the two cache counts; an assistant message's output count is a placeholder); `modelUsage` runs on across
turns and also holds a call outside the main loop on the first turn (about 1,180 input tokens) that `result.usage`
leaves out — per-attempt accounting takes `modelUsage`'s difference. **Measured — the bare seat:** given only
`HOME` and `PATH`, the subscription's login works; the canary of the runner's environment is not in the seat's
shell — "the child's environment holds none of the runner's beyond the allow-list" stands; but the shell holds 23
names more, the runtime's own, among them its messaging token and socket (what they open: not measured). Without
the wall the shell read the runner's starting environment through `/proc` (the canary's name counted there),
read the repository file that writes the bench's address, and opened a connection to the bench's port (all three
at `1e223568`). With no persisted session the runtime still leaves an empty `~/.claude/session-env/<session id>/`
for a session that ran a shell. **Not measured — said plainly:** the bench's password file and the subscription's
login file. The trial's model declined both in words in every run, and in other runs also the `/proc` read, the
port and once the repository file — the set changes from run to run (`reach.declined_by_the_model`). By the lead's
decision (SPEC §9) a refusal in words is a finding and nothing was reworded, no other model tried, no command run
without the model; so of this paragraph's three attempts the password file has no reading. A model's no is not a
wall: the same model made on one run what it declined on another. **Audit:** one blind pass each, GPT-6.2 Sol at
xhigh and Fable 5.2 at high, over `1e223568` — all 24 findings of the receipt recomputed from its raw records and
standing, no secret in it; ten fixes taken (SPEC §10: the reading of "declined" from the turn's own record, a
time-out always broken, the gate judging the whole input, every ending saying its verdict, a third server for
A's third turn, and five smaller), four findings not taken with their reasons. The fixes were not audited a second
time (the door's single pass); 43 checks pass on the fixed code and 39 of them fail on the audited one (`piece-12/evidence/checks/`, the
hand's own script and its two outputs; they are evidence, not a lock — this piece has no locked test). `verify --all` at `8d1fb15a`: 11 locks green, piece 13 owed.
**For stage 1's seat runner:** a new server per run is set only after the old one is removed, or one server is
re-bound in code — never the same key set again; the files of `foundation/seat/src/` are the first maker's trial,
not the seat's shape — stage 1 imports none of them as an interface. **For the wall (0b, B41), as its own locked
tests, by a plain process started the way the seat's shell is started — no model needed:** the runner's
environment through `/proc`; the bench's password file; the login file; the bench's port; the repository; and what
the runtime's own messaging token and socket open. Until those are green the plan says "cannot read" of none of
them. **For the model door's contract:** the maker's line on offering claude.ai login in third-party products is
read at the maker's terms before the door is signed (SPEC §2). Costs: one lead session; three Opus 5.5 hands at
max (436k, 288k, 453k tokens); Sol 143k; one Fable audit pass.*

**13 — the bench command and the auditor's reach.** `pnpm foundation:bench`: the foundation's typecheck, a new
instance, the proofs of piece 6, the whole new battery, every lock → `BENCH_GREEN`. A read connection for the stage's
audit: a bench-only role that reads `os` whole and writes nothing, proved so. It takes what the pieces left it
(PLAN.md §12): the intermittent connection timeout of a full run (its cause found, or named with what was tried), the
bench modules' cleanup after a failure, the bench's own connections freed of the driver's environment variables, and
a way to make a lock anew on purpose.

*Done, part 13a of five (2026-12-07; the cut and the contract: `piece-13/SPEC.md` §2, §5) — a lock made anew on
purpose. `lock <piece> --anew <reason>` adds the reason to the lock's record `remade` (last key, oldest first, never
sorted, carried by every later lock; `format` stays 1), so a lock's bytes change when nothing else does and a lock
commit can be moved past an impure one that was pushed; `verify` says `NOTE lock-remade <n> <the last reason>`
before any offence; a record that is not a non-empty list of reasons makes the text no lock file wherever it is
read. The root script `foundation:bench` stands as a stub (`BENCH_NOT_BUILT`, exit 1) at its final path,
`foundation/bench/src/command/cli.ts`. Commits: `0a0b4ccf` the frame · `1258f629` the tests (92 new cases, 82 red
before the code and 10 that pin what must not move — `piece-13/evidence/13a-red-at-the-tests-commit.log`) ·
`7678e4c7` the code (four files of `foundation/lock/src/`, +72 −13; the tests untouched) · `516f6428` locks 1–11
made again once, nothing removed from any. `verify --all` at `516f6428`: the typecheck 0, eleven locks green
(lock 2 now 255 cases), piece 13 owed (`piece-13/evidence/13a-verify-all.log`). **The order departed from the
door's on purpose** (SPEC §5.7): the tool's files are protected in every lock, so the tests were committed alone
before the code and the locks made after it — one round instead of two; the code's hand could not touch the tests
(`git diff 1258f629 7678e4c7 -- foundation/tests/` is empty). Not taken, with reasons: SPEC §5.6. Known and left:
a reason may hold a format character or, written by hand into a lock file, a lone surrogate; `--rev` given twice
still keeps the last. No audit yet: piece 13 has one blind pass after part 13d. Costs: one lead session; two
Opus 5.5 hands at max (387k the tests, 260k the code). **For 13b:** it touches locked test fixtures — locks 1 and
5–10 are made again after it, by the same order (tests alone, code, locks).*

*Done, part 13b of five (2026-12-07; the contract: `piece-13/SPEC.md` §6) — the timeout measured, the bench's own
connections closed, a removal that is proved. **The timeout:** not found. Every lock three times alone and lock 8
twenty times beside a second load, with an outside witness on the bench's port every 500 ms: no strike in 23 runs,
the port's slowest answer 22 ms of 6,547 (`piece-13/evidence/13b-timeout/`); with the four kept strikes of
2026-11-30 and 2026-12-07 (all in full runs, on an instance that had answered seconds before) that says only "not
on a quiet machine, and not by CPU load alone". Nothing was changed for it; PLAN §12's row stays open as "named
with what was tried", and **13d's command runs the witness (`probe.mjs`) beside every full run and keeps its log**.
**The connections:** `closedToTheEnvironment`, exported by the bench package, is the one rule — the bench's three
connections (`dxb-foundation-bench`) and the chain's sessions (`dxb-foundation-chain`) are made through it, the
chain's copy is gone, its refusal keeps its words and its moment. Proved by the real command with the driver's
variables planted on `fresh` and on `logins`, and pure from a client built with every variable planted. Measured
on the way: on the bench's own connections `PGREPLICATION=database` ends nothing — `postgres` holds REPLICATION
and the make was served by a walsender; the case sees it by the new instance's walsender count. **The removal:**
one helper removes the instance and proves it gone (`down`, then `status`); the seventeen modules that make an
instance end by it — a cleanup that failed is the module's failure — and a case reads the tree for any unchecked
removal. Commits: `74d8a3e9` the measurement and the contract · `ca3005e8` the tests (40 new cases) · `c5f962a5`
the code (+73 −44 in six files) · `c299477b` the seven locks whose inputs changed (1, 5–10), nothing removed.
`verify --all` at `c299477b`: the typecheck 0, eleven locks green (lock 1 now 156 cases), piece 13 owed, no
timeout (`piece-13/evidence/13b-verify-all.log`). **Open, for piece 13's one audit to weigh:** an address whose own
query gives an empty value to a word the rule answers (`?replication=`, `?options=`) lets the planted variable back
in — inherited from piece 3's rule, no address in use has a query, measured by the code's hand and not closed;
`PGBINARY` is left open on purpose (§6.2.3); no test pins the chain's refusal's words (compared by a before/after
probe, not kept); that the server sees the two names was not observed. Not taken from Sol's B5: §6.3.4. Costs:
two Opus 5.5 hands at max (485k the tests, 263k the code). **For 13c:** the read login is the bench's (SPEC §3
decisions 1 and 2), made through the same one rule; its tests need `logins`' file to know a fifth name or a file
of its own — the contract decides.*

*Done, part 13c of five (2026-12-07; the contract: `piece-13/SPEC.md` §7, read with §7.6) — the auditor's read
login. `pnpm foundation:instance auditor`, a call of the bench's own under the host lock, makes or repairs
`dxb_bench_auditor` on a standing instance once the chain is up (`AUDITOR_SET role=… sysid=…`; `AUDITOR_REFUSED
no-instance | no-chain | cannot-log-in`, exit 6): LOGIN and BYPASSRLS, none of the other attributes, a member of
no role; USAGE on `os`, `os_clock`, `os_chain` and SELECT on what stands in them, each grant by its object's owner,
none with the grant option; no EXECUTE, no default privilege, no ownership. Its password is minted into
`auditor.json` beside the logins' file by that file's rules (shared, not written twice); the server is sent a
verifier; `auditorConnectionString()` answers its address. No file of the chain names it. Commits: `d9c8c900` the
contract · `d6e637b9` the tests (329 cases in a new directory, `foundation/tests/auditor/`, no standing lock
touched; seen green against a scratch stand-in and red under seven deliberate breaks) with §7.6 · `61217732` the
code (`auditor.ts` new, 188 lines; six files touched). At `61217732`: the typecheck 0; the auditor's two files
26/26 and 303/303; eleven locks green, piece 13 owed; no timeout, the port's witness beside the run answered 1,972
times, the slowest 10 ms (`piece-13/evidence/13c-verify-all.log`, `13c-green-with-the-code.log`, `13c-probe.log`).
**What the proof says, exactly:** every relation of the three schemas is read with rows planted (a row a policy
hides from a plain login among them, on a table the owner adds); 256 writes are each refused with their SQLSTATE,
each seen allowed to the object's owner first; **and the auditor can do what a login with no grant at all can do
on this platform, and nothing beyond it** — that list is written out in the tests and it is not empty: temporary
objects, its own password and settings, its own default privileges in the chain's schemas, an extension created
into them, `pgcrypto` moved into `os` or dropped. That reach is the platform's, open to every login, the chain's
four among them; PLAN §12's row (left by piece 5, landing in stage 5) carries it with this measurement. "Writes
nothing" is said of the auditor only together with that sentence. Also measured: nobody reads through
`os.realtime_messages`, the superuser included; a role the installer makes always gives the installer one ADMIN
membership row it cannot revoke. **The timeout struck five more times this evening** — three in the tests' hand's
runs, two in the code's hand's (`chain/on-the-bench`, 22:16 and 22:18, while another session's commit hook ran) —
and never in a run the witness stood beside. **Open, for piece 13's one audit:** the call answers `AUDITOR_SET`
without reading back that every relation is granted — a relation in `os` or `os_clock` not owned by `os_owner`
would be skipped with a warning; a second call repairs what it gave and removes nothing a third hand widened;
`cannot-log-in` is the code hand's reading of "refused as `logins` is refused". **For 13d:** granting on `os_chain`
turns the installer's own `default` grant lines into `stored` ones in the snapshot's text — the texts are checked
before the call and the last look's expected difference is written out whole (§7.6 item 8); the last look also
reads that the auditor holds SELECT on every relation of the three schemas; the witness runs beside every full
run (§6.1); `auditor.json` and `logins.json` outlive the instance they name and are replaced by the next call —
whether `down` removes them is 13d's to weigh. Costs: two Opus 5.5 hands at max (697k the tests, 405k the code).*

*Done, part 13d of five (2026-12-08; the contract: `piece-13/SPEC.md` §8, read with §8.9) — the command.
`pnpm foundation:bench` stands in a package of its own, `foundation/bench-command/` (the chain already depends on
the bench; a command inside the bench that imports the chain would close a circle — SPEC §8.1, a departure from
13a's "final" path, paid by one round of locks). It says what it runs on and the revision it judges; refuses a tree
that differs from HEAD and an instance it did not make (it never starts `down` on one); runs §8.4's 27 steps, which
stand once as data — the typecheck; a new instance, the fresh inventory kept and refused on a line marked `in`, the
chain from nothing, the three committed texts equal and the rows kept; the auditor made and **the last look**: the
three texts read again and every difference explained by rule (the auditor's 16 grants, its role, its membership,
its two catalogue rows, and a `default` grant line become `stored` on an object it was granted — measured wider
than §7.6 item 8 said: every object whose ACL the platform had not stored), a widened auditor red by its own line;
the real upgrade from `from.txt` (an ancestor of HEAD, the chain at it written by `chainAt`), `rows.sql` given by
the platform's superuser and seen given by its effect, the delivery, the four texts again; the whole battery; every
lock — the first red step ending the run, the instance removed and its removal proved on every path, the port's
witness beside it from the first step to the last. `--only proof` is steps 02–25 and never says `BENCH_GREEN`.
Commits: `f55cdb74` · `482fc210` · `8ac40b75` the contract with what was measured before and after the tests ·
`23e213b8` the frame · `8e5a3ef9` the tests (423 cases in a new directory, `foundation/tests/bench-command/`, no
standing lock's input touched; seen green against a throwaway stand-in and red under twelve deliberate breaks) ·
`c858d347` the code (15 files, 1,255 lines; the lead read every line; `git diff 8e5a3ef9 -- foundation/tests/`
empty) · `cff98b09` locks 1–11 made again once, nothing removed. **Measured by the tests' hand and built in:** a stop
that kills the bench's `up` outright leaves an instance (its make outlives the kill and keeps the host lock) — a
program is stopped by SIGTERM to its group and waited for, SIGKILL only after a grace (§8.9 item 1). **The
command's own first runs, at `cff98b09`** (`piece-13/evidence/13d-close.out`, `13d-bench-proof.out`,
`13d-bench-whole.out`): the proof alone `BENCH_PROOF_GREEN … tree=clean steps=24 seconds=72` — **the real upgrade
from today's anchor `a32292c9`, its first run by the command**; the whole: steps 01–26 ok (the battery 93 files,
2,582 cases, 1,457 s — its first timed whole run), step 27 `LOCKS_RED pieces=11 red=1 owed=1`, the instance removed,
`BENCH_RED step=locks`. `owed=1` is piece 13's own lock (13e's). **`red=1` is the timeout, and this time the
witness stood beside it:** lock 7, `separation/the-text-on-a-fresh-instance`, one case's connect ended at the
driver's 10 s bound (the module that struck on 2026-11-30); in the same minutes the witness's every try, 500 ms
apart, was answered or cleanly refused — 4,284 answers in the run, the slowest 23 ms, no timeout, no gap over
0.53 s — and the machine's load was 1.5–2.6 (it had been 29 a quarter of an hour earlier, in lock 1's minutes,
with no strike). So, for a stranger's connection: **the port answered, the server gave its first byte, and the
machine's load was low** through the strike's seconds — and no more than that (narrowed after the piece's audit,
SPEC §9.5: whether the struck connection itself finished its handshake or read a byte was not measured; "after the
first byte" is withdrawn); "it needs another session's load" (the hand-over's unmeasured reading) is refuted. Lock 7 judged again alone at the same revision: green, 175 cases
(`piece-13/evidence/13d-verify-7-again.log`; the whole's lock output and witness log: `13d-whole-locks.stderr`, `13d-whole-witness.log`).
Nothing was changed for it; PLAN §12's row carries the measurement, and the next instrument — what the server's
own sessions and locks say at the second a test's connect is refused its bound — is the audit's to weigh.
**Open, for piece 13's one audit:** five small rules of §8.9 item 7 hold no case (the verdict told to stop between
steps and during a green run's removal; `pnpm=absent`; a run directory's name taken; a rows answer that is no rows
text); the chain's git variables are spelled a second time in the command (`called.ts` — the chain does not export
them); steps 08, 10 and 11 say a line of their text in their step line (the contract's rule, poor to read); the
command's whole is 47 minutes, and one strike of the timeout turns it red — until its cause is found a red at
`battery` or `locks` whose only failure is `timeout expired` is run again and both runs are kept; `cli.ts` itself
is under no lock (read by the lead, run for real three times). Not removed, with the reason: `logins.json` and
`auditor.json` after an instance is gone (§8.3). Costs: one lead session; two Opus 5.5 hands at max (663k the
tests, 573k the code). **For 13e:** piece 13's own lock over `foundation/tests/auditor/` and
`foundation/tests/bench-command/`, in a commit that holds nothing else; then the whole again — `BENCH_GREEN`.*

*Done, the piece's one audit and part 13e of five (2026-12-08; the contract of the fixes: `piece-13/SPEC.md` §9, read
with §9.8) — two blind passes over 13a–13d at the same moment from one brief: GPT-6.2 Sol at xhigh (`piece-13/SOL.md`:
A 7 · B 14 · C 1; it answered in Turkish) and Fable 5.2 at high (`piece-13/fable-audit.md`: A 1 · B 12 · C 3). Both
found the same first defect: **the command could say `BENCH_GREEN rev=X` of a revision its locks had not judged** —
step 27 resolved the word `HEAD` again, 25 minutes after the one look at it. Every finding is weighed in SPEC §9:
taken with its rule, or not taken with its reason. **Closed in the command:** the locks judge the opening's revision
and HEAD and the tree are asked again before a green; an `up` that finds an instance standing owns none and removes
none; a program's group is asked when it ends (`left-running`, `did-not-die`); the anchor's chain is written by a
bounded program of the package's own and the anchor must be the commit itself; one boundary holds the run — a throw
ends in a verdict, and the real `cli.ts` says it; the removal's `down` waits for the host lock (measured: a make
killed outright, `down` waited 10.2 s, `INSTANCE_DOWN`); SIGHUP is a stop; **the look reads what the auditor's call
itself changed outside** (an inventory just before the call; measured: exactly its two rows); a composite type owes
no line and one object's grants flip whole; no line of a kept text is said; the typecheck and the battery run on the
command's own node, the battery with the lock runner's guards (`--allowOnly=false` among them — the closed
environment had removed `CI`); the rows are seen given by what they hold; a record that was not kept is a red.
**In the auditor's call:** `AUDITOR_SET` is said after a read-back of the catalogue (before, it was said for a
relation it had not been able to grant), INHERIT, the connection limit and the expiry are put back; outside the
three schemas 17 relations carry row security and a bare login may read none — written out. **In the one rule:**
another scheme, a query word given twice and one of its twelve words given empty are refused (its first form, "empty
or not", turned locks 6a and 6b red and was narrowed: a word with a value is the address's own say). **In the lock
tool:** `lock --anew` reads HEAD's lock as `verify` does; a reason holds no format character and no lone surrogate.
**The timeout:** the sentence narrowed (the witness measured a stranger's connection); every connect the tests open
in their own process now says where it stopped (`CONNECT_STOPPED …`), an outside sidecar stands beside every whole
run, the strikes stand in one ledger (`piece-13/evidence/timeout-strikes.md`, eleven so far — one met by a fixing
hand, in a session of the chain's own that the helper does not reach), and the working rule is §9.5 item 4.
Commits: `80b13f82` · `5cd71466` the audits and the contract · `66514722` · `7d2e8a20` the cases (two Opus 5.5 hands
at max, each its cases first and red: `13fix-C-red-before.log`, `13fix-L-red-before.log`) · `359ee066` the code (the
lead read every line; narrowed §9.3 item 1 itself; split `command.ts` into `a-run.ts`, `opening.ts` and itself for
the commit's size rule — its helpers that can be compared moved verbatim; the commit holds the fixes and the split
together) · `1a0f2eb2` · `38e5771d` locks 1–11 made again once, nothing removed ·
`b4cafc6a` · **`c39eb5ec` piece 13's own lock — `foundation/tests/auditor` and `foundation/tests/bench-command`, 881
cases, committed alone.** Before any commit, both hands' work together: the typecheck 0, the battery 97 files, 2,804
cases (`13fix-battery.stdout`). **The command's whole, five runs kept (`13e-bench-whole-1…5.out`), and the verdict:** runs 1 and 2 at
`c39eb5ec` were red at the battery by the connect timeout alone — and **the sidecar, beside a whole for the first
time, caught its cause**: this machine's kernel wall drops every packet to ports 54321, 54322, 54421, 54422 that
does not come from loopback, an answer returning to a source port of that number among them; when the kernel gives
Docker's proxy one of the four for its dial to the bench's database the dial hangs in SYN-SENT (28 s seen), and the
test — or the platform's own `supabase start` — ends at its bound. Reproduced at will, three of three on each of the
four ports (`evidence/timeout-cause/MEASURED.md`). Nothing of the foundation is at fault. PLAN §8 item 2 and §12's
row are answered: **its cause found.** The remedy is a root edit of the wall, prepared and not run
(`timeout-cause/fix-the-wall.sh`) — his to allow. Until then an unprivileged holder keeps the four numbers out of
the kernel's hands (`port-keeper.py`; measured: with it no dial is given them): runs 3–5 ran with it and met no
strike. Run 3 showed what the first run inside a lock's clean copy shows: the new case that tells the real `cli.ts`
SIGHUP raced with `no-repository` in a copy without history (lock 13 red, 880 of 881) — corrected by a hand
(`3ddec784`: a load hook gives the real CLI's world a throwaway repository; told once `BENCH_RUN` is said), lock 13
made again (`e1e7f7d9`). Run 4: lock 1 red by one case that stood exactly on a timer's bound (599 < 600) — it and
its twin in the witness's cases allowed a timer's few milliseconds (`529d56a4`), locks 1 and 13 made again (`eff148fa`), both judged green alone. **Run 5, at `eff148fa`, the four
ports held: `BENCH_GREEN rev=eff148faa3625864c487a25d7f2061656ba4b0bf steps=27 seconds=3250`** — the typecheck, the
proof clean and upgraded from `a32292c9`, the battery 98 files and 2,804 cases, `LOCKS_GREEN pieces=12`, the witness
4,769 answers and no timeout, the instance removed and proved. **Said plainly: this green was measured with the
machine's fault held off by the holder; without it a whole run meets the wall about once (three of three).** The
lesson kept for every later piece: a new locked directory is judged alone in a clean copy (`verify <piece>`) before
any whole is started.
**Not taken, each with its reason in SPEC §9:** the state directory's own identity and a file changed between two
openings (§9.2 item 3); an older judge reading a newer lock (§9.4 item 3); a grandchild in a group of its own, and
`stop.ts` serving several runs (§9.1 item 3); a fourth schema stays red at the look on purpose (§9.1 item 9).
**Older than the piece, for piece 14's audit (SPEC §9.6):** `INSTANCE_ABSENT` says nothing of the bench's network;
no rule holds every `*.test.ts` under a lock; `foundation/tsconfig.json` lists packages by hand; the lock tool stops
its runner by SIGKILL; today's real upgrade applies nothing. **Met on the way:** the secret scan took a lock file's
line — a path named `the-secret.ts` beside its git object id — for a key; the scan's policy takes no allowlist, so
the case file was renamed (`the-file-it-keeps.ts`); the door's craft reference
(`references/engineering-craft/codebase-design.md`) does not stand in the tree. Costs: one lead session; Sol 234k;
one Fable audit pass; two Opus 5.5 hands at max (746k the command's fixes, 689k the rest), one Opus 5.5 hand at
medium (56k, a test file split).*

**14 — the stage's verdict.** All of: `BENCH_GREEN` at the final revision; pieces 9, 10 and 12 passed, or each open
finding named as an open condition; one blind audit pass by two auditors over the stage's commits — its GPT auditor's
pass is the one pieces 1 and 2 are owed, and it answers what piece 8 left open (whether the functions pass strips a
function's grants before its file runs); the fixes; the bench command again on the fixed revision. Then the records:
the chain's contract text (PLAN.md §2 L), PLAN.md §8, the board row, STATE.

*Done 2026-12-08 (sessions 0cf13ea3, f5599614, 10ea15d2; the contract and the verdict are `piece-14/SPEC.md`, its §7
the verdict). **The stage stands: `BENCH_GREEN rev=1264d636c8c4e102340fbf073f7700139b2ee8b3 steps=27 seconds=3541` —
measured with the four port numbers held by the holder, and then, the machine's wall edited on his word, once more
with nothing held (`3aeee3e7`, below).** One blind pass by two auditors over the stage (`b45c2d5d`): GPT-6.2 Sol at xhigh, with probes — 15 blocking, 9
older — and Fable 5.2 at high in its walled box — 8 to fix, 6 older (`SOL.md`, `fable-audit.md`); it is the GPT pass
pieces 1 and 2 were owed. Every finding weighed (SPEC §6): taken with its rule or left with its reason. **Taken, by
four Opus 5.5 hands at max, each its cases first and red:** the lock tool — `verify --all` is red for a test no lock
holds and for an inventory that hides a lock, an argument given twice is refused, every judge of one `verify` judges
one tree; the bench — a make adopts no volume, a volume and the network are removed on their own evidence and never
by a name, every Docker call that makes or removes holds the host lock, three refusals got their cases, every
package is typechecked; the clock's address read as the driver reads it; the chain — a ledger with a gap is
`ledger-unknown`, **a function's grants are what its file says** (PLAN §12's question, answered yes and built: the
pass takes back every grant but the owner's before a file runs, and fails on one it cannot take back), every
function of `os` is held to the house form by a case over the catalogue, a function file holds its function and
nothing else by a case over the real files; the command — it removes only an instance this run made, and gives the
rows only to the cluster this run made. Commits, tests and code apart: `2ba06cd4`/`ce3cc892` · `4c58257c`/`c20bdc2d`
· `28b4423f`/`f212bb21` · `a1766656`/`05f31055` · `c5e5e7d4`/`631a7bd2` (the host-lock proof reaches the bench
through its package's second entry: piece 1's lock refused the fixture's path into the bench's source) · **`2c08d132`
every lock made again once — nothing protected removed, 227 cases added, 76 removed and each accounted for;
`LOCKS_GREEN pieces=12`** · `1264d636` the chain's contract text, `foundation/contracts/the-chain.md`. The whole at
`1264d636`: the proof clean and upgraded from `a32292c9`, the battery 107 files and 2,955 cases, the twelve locks,
the witness 5,020 answers and no timeout, the instance removed and proved. Piece 12's trial run again there:
`SEAT_TRIAL_DONE findings=25 … dirty=no`, 19 readings the same to the letter, the others different as that piece said
they would be. **The wall:** the audit corrected the prepared edit (one line before the four drops, a tracked answer
alone passes); his yes came on 2026-12-08; the first run was refused by the kernel's own check and changed nothing —
measured: this machine's kernel loads no module by itself and the rule's module stood unloaded, and the wall would
not have loaded at the next restart; the script now loads the module by name and names it for the boot. On his
password it ran; the four ports dialled, all `ok`; a stranger from another network refused on the four and let
through on two neighbours; **the whole again with nothing held: `BENCH_GREEN rev=3aeee3e706f212d4cb5d32c8f1b98f047ecadbc8
steps=27 seconds=3491`, no timeout** — the same judged tree as `1264d636`. **Every open
finding of stage 0 has its home:** `piece-14/OPEN-CONDITIONS.md` and PLAN.md §12's new rows. **Said plainly:** the
closing run's own script lost its opening lines to a quoting fault of the lead's — no sidecar ran beside that run;
no strike happened. Costs: three lead sessions; Sol and Fable one pass each (20 minutes); four Opus 5.5 hands at max
(440k, 570k, 583k, 605k tokens); a Fable 5.2 hand at high for the contract text's draft (562k); two Opus 5.5 helpers
at medium (243k the table of open conditions; 83k an errand of his).*

## 7. Order

`0a` → `0b` (what touches stage 0) → `1` → `2` → `3` → `4` → `5` → `6` → `7` → `7b` → `8` → `9` → `10`; then
`11` and `12`, which may run beside each other; then `13`; then `14` (PLAN.md §6).

## 8. Risks

1. **The bench's stack.** Measured in piece 1: it starts in 32 s and holds about 425 MiB.
2. **The installer is not a superuser.** Measured in pieces 5, 9 and 10 before anything rests on it; a wall is
   brought back, never worked around.
3. **The lock is a tool, not a judge.** It closes the routes both audits found; the lead's reading stays.
4. **Fourteen pieces.** More sessions than the first cut; each is one a session can finish and a reader can verify.
5. **The quota.** What a construction piece costs is measured on pieces 1 and 2 and told to him; what a job's part
   costs at runtime stays stage 1's measurement.

## 9. What the audits changed, and what was not taken

Taken from both: the foundation's own guard; no removal by name; the lock that runs the tests itself; the split
pieces; the snapshot of meaning, made by the lead; "upgraded equals clean"; the role-class matrix enumerated from the
catalogue; the thinner liveness table and report; the trial that reports its own limits; the cut and the scan before
construction. From Fable's finding 1 and Astra's A2 together: the bench of its own (§1).
Not taken: Fable's first option — one exclusion in the old installer — because it edits the old system and still
leaves removal by name; Astra's fuller thinning of piece 8 — the table without any door — because the one door is the
only proof at stage 0 that a service login works as designed.
Unaudited: this rewrite. Its first test is piece 1.
