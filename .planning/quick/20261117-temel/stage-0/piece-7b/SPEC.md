# B85 — stage 0, piece 7b: the old definer functions closed to PUBLIC, by the chain

The contract of the piece BUILD.md §6 cut after piece 7's audits. Written by the lead (session 30d46df7, Fable 5.2)
on 2026-11-28, after its own weighing of the cut and after the measurements of §3. Marks: **[lead]** a choice of
the lead's; **[adaptation]** where an earlier sentence of the stage's records changes.

## 1. What the piece leaves standing

1. **One file of the real chain, `db/schema/0003-old-definer-functions-closed.sql`** — the first that changes
   anything outside `os`. After it, on any database the chain is applied to: PUBLIC may execute no SECURITY
   DEFINER routine outside the new side, or the file has failed and named what it could not close.
2. **Nobody of the old system loses a call, nobody gains one:** for every role that is neither a predefined role
   (`pg_…`) nor the chain's (`os_…`), `has_function_privilege` on every definer routine outside the new side is
   the same before the file and after it. For the chain's four logins it is false on all of them.
3. **Piece 7's path is refused:** `os_engine` makes its temporary table and is refused the trigger (42501).
4. **The texts say it:** the 22 `grant function … to PUBLIC` lines leave the real separation text; the real
   outside text is the file's 352 lines and no other; the real snapshot gains the file's ledger line.
5. **The fixture chains' own files leave the real chain's numbers for good** (§5 T1.1) [lead].

## 2. The carry list (PLAN.md §2 K) — read once

The old part this file does again for the new system is one block of the old system's one-way window
(`scripts/b36/company-one-way-window.sql` lines 300-343) and its proof (`scripts/b36/prove-window-preserves.mjs`,
`tests/b36/company-is-read-only.test.ts` case 1).

| Old contract | Here | Why |
|---|---|---|
| EXECUTE on every definer function is taken from PUBLIC and handed by name to every role that held it — measured per function, never "every role" | **kept**, as the file's rule | on 2026-08-24 the blanket hand-back gave `anon` the right to call `control_records_purge` and `decide_approvals` on the company; the old system's own correction is the rule |
| Installing changes nothing for any role but the one walled off (`prove-window-preserves`), on a mixed shape — some functions open, some restricted | **rewritten** as §5 T2.5: the whole privilege matrix before and after, on the bench's own mixed shape (22 open, 68 restricted in `public`) | the bench is the mixed shape; no fixture has to overwrite real grants |
| The proof first re-runs the old broken rule and requires it to be caught | **rewritten** as §5 T2.5's red half: a blanket grant planted by the test turns the matrix case red | a guard never seen catching is no guard |
| The static test that greps the SQL for the per-object capture | **dropped** | the matrix proves the behaviour; a grep proves a spelling |
| The window also takes TEMPORARY on the database, USAGE on every schema but two, the large-object family and named catalogue functions from PUBLIC | **not carried** | they wall a read-only window; a service login makes temporary tables, and what a new login reaches is the separation text's to say (piece 7 §9) |
| Default privileges rewritten to name every role | **not carried** | a function the installer makes later is born closed on this bench (§3 fact 7); the separation text is the standing guard (§8.2) |

## 3. Measured facts (2026-11-28) — not to be re-litigated

Raw outputs: `evidence/` (the helper's `m1…m9`, on two fresh instances; the lead's `company.*`, `old-bench.*`,
`lead-final-*`).

1. **The opening is this bench's alone.** On the company's database, read with SELECT only as `dxb_gateway`: 96
   definer routines outside the system schemas, PUBLIC may execute **0**; PUBLIC holds neither TEMPORARY on the
   database nor USAGE on `net` (`company.out`). On the old bench, as `sol_reader`: the same three answers
   (`old-bench.out`). Both carry the old system's one-way window; the foundation's bench carries the old chain
   without it. **On the company this file changes nothing.**
2. **What the company holds for the same 22 functions:** EXECUTE by name for the same 16 roles the file hands it to
   on the bench — `anon`, `authenticated`, `authenticator`, `dashboard_user`, `pgbouncer`, `postgres`,
   `service_role`, `supabase_admin`, `supabase_auth_admin`, `supabase_etl_admin`, `supabase_functions_admin`,
   `supabase_privileged_role`, `supabase_read_only_user`, `supabase_realtime_admin`,
   `supabase_replication_admin`, `supabase_storage_admin` (`m4b-setdiff.txt`: no difference). Grantors and grant
   options on the company were not compared.
3. **Before the file, on a fresh instance with the real chain's two files:** 22 definer routines PUBLIC may
   execute, all in `public`, all owned by `postgres`, all with a NULL ACL; 20 return `trigger`, and
   `fn_org_actor()` and `fn_setting_numeric(text, numeric)`. The six definer routines of `net`, `pgbouncer`,
   `supabase_functions` and `vault` are not PUBLIC's (`m1-before.out`). The 22 by name: `the-22.txt`.
4. **The file through the chain's own runner:** `CHAIN_GREEN applied=1 standing=3`; each file runs in a session
   of its own as `postgres` (0002's `set role os_owner` does not reach it). After it: 0 open; each of the 22 has a
   stored ACL of exactly the 16 roles of fact 2, each `=X/postgres`. `snapshot --check` on the real text:
   `SNAPSHOT_RED expected_only=0 database_only=1`, the one line the file's ledger row. `separation --check`:
   `SEPARATION_RED expected_only=22 database_only=0`, each `grant function public.<name> to PUBLIC EXECUTE option
   f by postgres default`. `outside --before <the inventory before it>`: 353 lines — the first, 22 `removed acl
   pg_proc function <identity> has =X/postgres`, 330 `added acl pg_proc function <identity> has <role>=X/postgres`
   (15 roles: the 16 without `postgres`, whose item stood); no `row`, `owner` or `held` line
   (`lead-final-outside.txt`, byte for byte the helper's `m4c-outside.txt` and its second instance's).
5. **Run again it changes nothing** (`outside` answers its first line alone). **Run as `os_owner` it fails**:
   `PUBLIC may still execute a SECURITY DEFINER routine outside the new side: public.broadcast_approvals(), …`
   (`lead-final-try.out`) — as `os_owner` it may act as the owner of none of them.
6. **The old system after it:** an INSERT into `public.hook_violations`, as the installer and as `service_role`,
   fires `fn_hook_violation_alert` (a row in `alerts`) and through it `fn_alerts_broadcast` (a row in
   `realtime.messages`, topic `dxb:alerts`); `fn_org_actor()` and `fn_setting_numeric('no.such.key', 42)` answer
   `anon`, `authenticated`, `service_role` and the login `authenticator` as before (`m6a.out`, `m6b-*.out`).
   **A trigger fires without EXECUTE** — PostgreSQL asks it when the trigger is made (`m6a.out`, mode
   `revoked-rollback`): the hand-back of the twenty keeps who may *bind* one, not who may fire one.
7. **Born closed:** a definer function the installer makes in `public` or in a new schema is born
   `{postgres=X/postgres}` — the old chain's `20261014030000` gave `postgres` a global default row (`m8.out`).
   `supabase_admin`, `pgbouncer` and `supabase_functions_admin` have none: a function one of them makes in
   `net`, `vault`, `pgbouncer` or `supabase_functions` would be born open (read from `pg_default_acl`, not made).
8. **The company's old chain is behind the repository's:** `public.actor_effective_role()` does not stand there
   and `postgres` has no global default row (`company.out`) — the b64 files are not applied. There an old function
   made after this file would be born open to PUBLIC.
9. `as os_engine`: `create temporary table` succeeds; `create trigger … execute function
   public.fn_task_awaiting_approval_bridge()` → `42501 permission denied for function
   public.fn_task_awaiting_approval_bridge`; `select public.fn_org_actor()` → 42501. For the four logins,
   `has_function_privilege` on the 96 definer routines outside the new side: 22 true before, 0 after (`m7-*`).
10. Roles of the cluster not beginning `pg_`: 21, five of them the chain's. `fresh` takes about 53 s; the file
    0.15 s.

## 4. The file **[lead]**

`db/schema/0003-old-definer-functions-closed.sql`, 3 kB, one `do` block; written by the lead before the tests
because the real snapshot's ledger line carries its hash:
**sha256 `32b32b875a217131066cbcab125a5e8f87bb1767d71ce5a31c66cb29763e6ce7`**. While the tests are written it
stands outside the repository; it is committed after the lock commit, byte for byte.
**After the audits** (§9.1) it says `on procedure` or `on function` by the routine's kind where it said `on
routine`: sha256 `1715c0fbe63a088172dda1d1846c6a9b0159d6f967f0c6108b8752c9fd7498ce`, committed `2e5007ff`. It
stands in no database that is kept, so it was corrected in place and `from.txt` did not move (6b §7 forbids
editing a file the chain at `from.txt` holds; this one it does not hold).

- **Which routines:** `prosecdef`, in a schema that is not the system's (`pg_…`, `information_schema`) and not the
  new side's — `os`, `os_chain`, a schema `os_owner` owns: the snapshot's own `coveredBy` — and whose effective
  ACL (stored, or the owner's default when NULL) gives PUBLIC EXECUTE. Functions and procedures alike, each
  spelled as its own kind.
- **To whom:** each role that holds EXECUTE on that routine at that moment (`has_function_privilege`), unless its
  name begins `pg_` or `os_`. Then EXECUTE is taken from PUBLIC. Where PUBLIC held it every role held it, so the
  measured set is every such role — and it is still measured, per routine: the rule stays exact on a database
  where the reading of "open" and the holders ever part.
- **What it cannot close fails it:** after the loop the same selection is read again; a routine still open — one
  the installer may not act as the owner of — raises, by name. The file never passes having closed less than its
  sentence says, and run by the wrong role it closes nothing and fails.
- **Not a list of names.** It holds on the company's database, where it meets nothing to close (§3 fact 1).

**The alternatives not taken [lead].** *Making the bench like the company by installing the old window on it:*
the new system's separation would then rest on a script of the system it replaces, and BUILD.md §1 keeps that
installer off the foundation's bench for a measured reason. *Closing at stage 5 only:* stages 1-4 would be built
on a bench where PLAN.md's sentence is false. *Handing back to the three API roles only, or to nobody for the
twenty trigger functions:* it would change who may call or bind an old function — the old system's behaviour is
not this piece's to change, and the measured set is what the company already holds.

## 5. The tests, written before the code is committed

Two hands, each a lock's directories; neither writes the file. Every run goes through
`evidence/bench-run.sh <red|green> <command…>`, which holds the bench for one hand at a time and puts the file
into `db/schema/` for `green` and takes it out again — so a hand sees its cases red without the file and green
with it. Every case and step carries an assertion (`--expect.requireAssertions`).

### T1 — piece 6's lock: `foundation/tests/snapshot`, `upgrade`, `outside`

1. **The fixture chains' files move to 9003-9006** [lead] — `9003-inside.sql`, `9004-outside.sql`,
   `9005-grade-size-notes.sql`, `9005-not-null-no-default.sql`, `9006-rows-decide.sql`,
   `9006-further-outside.sql` — in file names, in every case, fixture and expected text that names them; their
   bytes do not change, so their hashes do not. The real chain then grows without meeting them again; only the
   ledger positions move when it does.
2. `REAL_SCHEMA_FILES` is the three files; every count of what the real chain applies follows (`applied=3
   standing=3`, the fixture chain's `standing`, …).
3. `expected/real.snapshot.txt` gains exactly `ledger 3 0003-old-definer-functions-closed.sql schema
   32b32b87…6ce7 runner 1`. The fixture's, `a`'s and `b`'s expected snapshots: that line, and their own files'
   new names and positions; no other line changes.
4. `expected/real.outside.txt` is the 353 lines of §3 fact 4, written from `evidence/the-22.txt` and the 15 roles
   — and equal, byte for byte, to `evidence/lead-final-outside.txt`. The locked case that held it to its first
   line alone now holds: every line after the first is a `removed acl … has =X/postgres` or an `added acl … has
   <role>=X/postgres` of one of the 22, for one of the 15; 22 and 330. B.2 answers `OUTSIDE_EQUAL lines=353`.
5. **Piece 6c §7's debt, for every accepted line:** a case that reads the final state by a query of its own —
   the stored ACL of each of the 22 from `pg_proc`: exactly the 16 roles, each EXECUTE alone, granted by
   `postgres`, no grant option, no item of PUBLIC — and that no other routine's ACL differs from the fresh
   instance's.
6. The fixture's and the further outside texts gain the same 352 lines and nothing else.
7. **Again, nothing:** the file's text run a second time by the installer; `outside` against the inventory taken
   just before answers its first line alone.
8. **The wrong role fails and changes nothing:** the file's text run as `os_owner` (in a transaction rolled back)
   raises `PUBLIC may still execute a SECURITY DEFINER routine outside the new side: ` and names
   `public.fn_task_awaiting_approval_bridge()` — on an instance that holds the first two files only.
9. `upgrade/real/from.txt` does not move: the file is new, no applied file is edited.

### T2 — piece 7's lock: `foundation/tests/separation`

1. `expected/real.separation.txt` loses exactly the 22 lines of §3 fact 4 (373 lines); nothing enters.
   `text-measured.ts` and the real text's own cases follow: in `public` the 23 invoker functions of the old
   application, no definer function.
2. C.5: for each of the four logins no definer routine outside is open to it or to PUBLIC; on its own
   connection, after a permitted statement, `select public.fn_org_actor()` and
   `select public.fn_setting_numeric('no.such.key', 7)` are refused with 42501. **A first is red:** EXECUTE on a
   closed definer function granted to PUBLIC by the installer is one open function, named; taken back, none, its
   ACL as it was.
3. **The path, refused:** `os_engine`, refused a direct INSERT into `public.approvals`, makes its temporary
   table (allowed) and is refused the trigger — `42501 permission denied for function
   public.fn_task_awaiting_approval_bridge`; the installer sees no row with the test's objective in
   `public.approvals` and none in `realtime.messages`.
4. The sweep's counts and every case that named a definer function as *held* follow (the other databases' control
   takes an invoker function of the old application).
5. **The carried contract (§2) — nobody loses, nobody gains.** On an instance that holds the first two files:
   the matrix of `has_function_privilege` for every role of the cluster and PUBLIC × every definer routine
   outside the new side. After the real chain: for a role that begins neither `pg_` nor `os_` the row is the
   same, cell for cell; for PUBLIC and for the four logins every cell is false; a `pg_…` role holds none of the
   22. **Its red half:** `grant execute on function public.resolve_setting(text, uuid) to anon` planted by the
   test — a function the old chain restricts — makes the comparison name that cell; taken back, equal.
6. **The old system still works:** as `service_role`, an INSERT into `public.hook_violations` leaves its alert
   and the alert's broadcast (§3 fact 6), removed again and seen gone; `fn_org_actor()` and
   `fn_setting_numeric` answer `anon`, `authenticated` and `service_role` as before.
7. **Born closed, and red when not:** a definer function the installer makes in `public` after the chain gives
   PUBLIC nothing and adds no line to the separation text; made open, it is a `grant function … to PUBLIC` line
   and `SEPARATION_RED`.
8. **Piece 7's debt (its SPEC §10.3 item 2):** a foreign key from a table of `os` to `public.agents` is two
   `depends` lines — the constraint on the referenced index and on the referenced column — and no line for the
   two internal triggers.

### 5a. What the tests pinned beyond §5

The two hands' own readings, read and accepted by the lead. 435 cases in piece 6's lock (8 new), 170 in piece 7's
(11 new).

1. **T1.** A file a case writes after the fixture chain is `9007-…` (a 0007 after a ledgered 9006 would be
   `before-applied`). In the outside suite the real chain is built in two steps — `--root <0001, 0002>`
   (`applied=2 standing=2`; a root of `schema/` alone counts no other pass), then `chain up` (`applied=1
   standing=3`) — so that the wrong role's failure is tried on the state before the file; `applied=3 standing=3`
   is pinned in the snapshot's B.1. "No other routine's ACL differs" reads every routine outside the new side,
   `pg_catalog` included, stored-or-default and item for item. The wrong role's case holds the message's first
   words and `public.fn_task_awaiting_approval_bridge()`, not all 22 names.
2. **T2.** The matrix changes in exactly 462 cells: the 22, lost by PUBLIC, by the chain's five (`os_owner`
   too) and by the 15 predefined roles; the 16 of the old system keep every cell. The 96 definer routines
   outside are pinned by schema (net 2, pgbouncer 1, public 90, supabase_functions 1, vault 2). The planted
   cell is `anon` × `public.resolve_setting(text, uuid)`, false before and after. T2.5 and T2.6 stand in a
   module of their own with its own instance; its real-chain step matches any count, so that its red is the
   matrix's. The path's statements run outside a transaction — an open path really writes — after a control
   that binds an invoker trigger function (`public.fn_chat_touch_session()`, allowed). The other databases'
   control is `public.fn_risk_rank(text)`. No line of any kind in the real text names one of the 22.
3. **T2.6 draws one number from the identity of `public.hook_violations`** — against piece 7 §6's "advances no
   sequence it did not make", said in the module's header: the old trigger cannot be seen firing without a row.
4. **T2.8:** `depends table constraint sep_text_refers_fk on os.sep_text_refers on index public.agents_pkey` and
   `… on table column public.agents.id`; the key is added by the bench's superuser (the owner of `os` holds no
   REFERENCES on the old table; the installer's own refusal was not tried).
5. **Red, as it was seen.** The ordered steps of a module stop at the first red, so "the rest green" cannot be
   shown inside one run without the file: each hand saw its changed cases red one by one in a run of its own
   with the stop taken out, then put back. T2.6, T2.7 and T2.8 are not red by the file's absence — they guard
   against a wrong file, not a missing one; the pure text cases were seen red against the old texts.
6. **Left as it is:** the comments inside the renamed fixture files still say the old numbers (`9003-inside.sql`
   "0001 and 0002 stand before it", …) — a changed byte would change their hashes in four expected texts. Piece
   7's SPEC §6a.2 says the sweep's counts in prose (936 statements, 837 refused); they moved by the 22 and no
   case pins the totals.

## 6. The lock and the order of commits **[lead]**

1. One lock commit: T1's and T2's tests and expected texts, with piece 6's lock made again over its three
   directories and piece 7's over its one — nothing else. No new lock name; `foundation/locks/inventory.json`
   has no row for 7b and gets none: the piece is held by the two locks its cases live in.
2. The code commit: the file alone.
3. `pnpm foundation:verify --all --rev HEAD` — every lock, since the real chain every suite builds on has grown.
4. The real chain's upgrade (6b §7, 6c §7), by the lead's hand: an instance built at `from.txt`, `chain up`,
   then `snapshot --check`, `outside --check` and `separation --check` on the three real texts.

### 6a. What the lead ran at the file's commit (`4a745c77`)

- `pnpm -s foundation:typecheck` 0; `verify --all --rev HEAD`: `LOCK_GREEN` for pieces 1-7 (piece 6: 435 cases,
  piece 7: 170), `LOCKS_RED pieces=7 red=0 owed=5` — the five owed are the pieces not built yet
  (`evidence/verify-at-the-code-commit.log`).
- **The real chain's upgrade** from `from.txt` (`evidence/real-upgrade-and-shapes.out`): the chain at `from`
  leaves the outside text at its first line; `chain up` applies the third file alone; `SNAPSHOT_EQUAL lines=60`,
  `ROWS_KEPT`, `OUTSIDE_EQUAL lines=353`, `SEPARATION_EQUAL lines=373`.
- **Shapes the bench does not hold**, planted on an instance at the first two files (the same output): a definer
  *procedure* with a quoted name, a quoted INOUT argument and a VARIADIC one, in a schema with a space in its
  name; a function overloaded twice, one form open with an argument of a type of `public`, the other restricted
  to `authenticated`; a definer function owned by the bench's superuser. With the last standing the file fails —
  `PUBLIC may still execute a SECURITY DEFINER routine outside the new side: public.sep7b_not_ours()`, that one
  alone — and nothing it did stays (25 open before and after). With it dropped: both open forms closed and
  handed to the old roles, the restricted form still `authenticated`'s alone, the procedure still callable as
  `authenticated`. **No locked case holds these shapes yet** — taken with the audit's corrections (§9).

## 7. Done when

The tests are committed with the two locks alone and were seen red without the file for the right reason; the
file is committed apart with the hash of §4; `pnpm -s foundation:typecheck` is 0; `verify --all` says
`LOCK_GREEN` for pieces 1-7; §6.4's proof is kept in `evidence/`; one blind audit pass (GPT-6.2 and Fable 5.2
beside it) is weighed and its corrections taken tests-first; BUILD.md carries the Done note.

## 8. Known limits, and what is carried

1. **[adaptation] BUILD.md §1 and piece 6c.** "No old file, test or installer is edited" stands. "A build of
   the real chain changes nothing outside `os`" (piece 6c) no longer does, on purpose: on the foundation's bench
   the chain now changes the ACL of 22 functions of the old system — 352 lines, each accepted in the lock commit
   with its case. On the company's database it changes nothing (§3 fact 1).
2. **Applied once.** A definer routine made open after the file is closed by nothing: the standing guard is the
   separation text, where it is a `grant function … to PUBLIC` line (T2.7). On this bench the installer's are
   born closed; the platform's own roles' are not (§3 fact 7).
3. **A role made later** holds none of the 22 until it is granted one. The old chain is frozen; a new role of
   the old system is not expected.
4. **A predefined role** (`pg_monitor`, `pg_read_all_data`, …) loses the EXECUTE it had through PUBLIC; nothing
   logs in as one, and its members hold their own item. As on the company.
5. **`anon` keeps the 22** — as it held them, and as the company holds them. Whether the browser that has not
   signed in should hold any is the old system's question (B73), not changed here.
6. **Not closed here:** `net` on this bench (the installer cannot; on the company PUBLIC holds no USAGE on it —
   §3 fact 1), the signing setting, the 34 old views, what the old system's own code may do to the new side
   (piece 7 §9.1).
7. **The bench is more open than the company** in what the old window closes and this file does not: PUBLIC's
   TEMPORARY on the database, USAGE on `net` and on other schemas. Piece 7's real text is the bench's; the
   company's own is written at stage 5.
8. **For stage 5:** piece 7's "PUBLIC holds EXECUTE on no definer function of the old schemas" and "the
   platform's superuser takes PUBLIC's USAGE on `net` back" are both already true on the company (measured
   2026-11-28, SELECT only) and are **measured again there, not done**; they hold while the old window stands.
   The company's old chain lacks the b64 files (§3 fact 8): an old function made there after this file is born
   open and is seen by the company's separation text only. The old window's re-seal names every existing role in
   two default-privilege rows (BUILD.md §1) — read before the chain's roles are made there.

## 9. The blind audit

**Who audited, said plainly.** GPT-6.2 Astra's run ended on the Codex usage limit with no finding
(`ASTRA-quota.raw`, on the disk); after the account's included reset the same brief went to **GPT-6.2 Sol** at
xhigh (`SOL.md`): the bench does what was asked, no locked case of an earlier piece weakened; **2 blocking for
stage 5, 4 to fix now**. **Fable 5.2** in its walled box, from the same brief (`fable-audit.md`): **no blocking
finding, 6 to fix now**. Neither found a way the file leaves a routine open or changes a call of the old system
on the bench.

### 9.1 Taken — tests first, then the code

| # | Finding | Correction |
|---|---|---|
| Fable B2 · Sol B1 | The file's generality rests on 22 plain functions of `public` with a NULL ACL: a file that read `public` alone, skipped a procedure, misquoted a name, read only NULL ACLs, or whose last check saw only the owner's item would stay green. | **C1 — a module of its own on an instance at the first two files** (`foundation/tests/outside`): planted by the test, then the file — a schema with a quoted name; a definer procedure with a quoted name, a quoted INOUT and a VARIADIC argument; a procedure with an OUT argument alone; one name with an open form (an argument of a type of `public`) and a form restricted to `authenticated`; an open function whose ACL is stored and carries another role's item with its grant option; a role whose name needs quotes; an open *invoker* function and an open definer function in a schema `os_owner` owns (both untouched); the installer's `search_path` set against it. Read before and after by the test's own query — oid, owner, each item with grantor and grant option. |
| Sol A1 · Sol §4 | What the installer cannot close: a routine another role owns, and PUBLIC's item granted by a role that holds a grant option. | **C2**, same module: with either standing, `chain up` answers `CHAIN_RED file-failed` naming that routine alone; the ledger holds two rows and no ACL moved — the routines it could have closed among them; with it gone, `CHAIN_GREEN`. |
| Fable B3 | "The separation text is the standing guard" (§8.2) did not hold for one road: an invoker function PUBLIC may execute, altered to SECURITY DEFINER later, adds no line — a `grant function` line does not say how the routine runs. | **C3 — a line of the separation text [lead]:** `definer <function\|procedure> <identity> owner <role>`, one for each SECURITY DEFINER routine that a `grant` line of the text names. None stands today (373 lines, unchanged). Cases: `alter function public.fn_risk_rank(text) security definer` → `SEPARATION_RED` by exactly that line, back → equal; a definer function of `os` granted to a role outside → its line; a definer routine no `grant` line names → none. Then the code (`foundation/chain/src/separation`). |
| Sol B3 | T2.6 draws a number from the old system's `hook_violations` identity. | **C4:** the row is given an id of the test's own (`overriding system value`); the sequence's state is read before and after and is the same. §5a.3 goes. |
| Fable's unverified | A function and a procedure of one name. | Planted in C1; what the server answers is pinned — closed, or the file failing by name. |

### 9.2 Taken — the records

- **Stage 5 (Sol A1, A2; Fable B4)** — §8.8 is rewritten below as §9.4: the measurement comes *before the
  chain's first file* (a failure of 0003 leaves 0001 and 0002 committed); the old window is not re-sealed with
  its present SQL once the chain's roles stand; `dxb_gateway`; what the old window closes that the new logins
  will need.
- **Sol B2:** the company's comparison is redone on the 22 exact signatures (`evidence/company-22.*`); "the b64
  files are not applied" becomes "their effects are absent" — the gateway cannot read the old ledger.
- **Fable B5:** BUILD.md's "the by-name lines enter the snapshot" was wrong — they are the outside text's; the
  Done note says so. **Fable B6:** the helper's `m3`-`m7` ran the candidate (`0003-candidate.sql`, no last
  check; its hash is in `m4c-snapshot.diff`); the final file's own runs are `lead-final-*`,
  `real-upgrade-and-shapes.*` and the locked cases. **Sol B4:** the shapes run's broken ACL query is corrected
  and run again.
- **§8.3, as Sol asks:** a role made later holds no *item* of its own on the 22; it may still call one as a
  superuser or through a membership in a role that does.

### 9.3 Not taken, with reasons

- **Sol A1 and A2 as blocking for this piece.** Both are true of stage 5 and neither is a defect of the file: it
  fails by name where it cannot keep its sentence, by design, and the old window's re-seal is the old system's
  installer (BUILD.md §1 already keeps it off this bench and carries it). They are conditions of the move,
  written in §9.4 and into BUILD.md's stage-5 list; the default privilege of an old schema that names a chain
  role is a line of the snapshot (piece 7 §10.2), which is checked beside the separation text.
- **The PostgREST half of T2.6 (Sol, unverified):** no HTTP call is made; the piece says what the SQL roles
  hold. The first screen's stage tries the API.
- **`anon` still walks piece 7's path by direct SQL (Fable C1), holds 36 definer functions on the company
  (C2):** the old system's own, older than this work — B73's subject.
- **An old role named `os_…` would be handed nothing (Sol §3):** none stands on the bench or the company; piece
  6c already carries "a role named `os_…` that stood before the chain is read as the chain's" to stage 5.

### 9.4 For stage 5 — replaces §8.8

Measured on the company's database on 2026-11-28, SELECT only (`evidence/company.out`, `company-2.out`,
`company-22.out`), and **measured again there before the chain's first file, never assumed**:

1. **The file's own selection, with who may close each routine** (`evidence/stage-5-premeasure.sql`): today 0
   rows, and no definer routine in `pg_catalog` or `information_schema`. If it is not 0 the chain is not
   started: 0003 would fail after 0001 and 0002 are committed, or — where the installer may close it — hand the
   routine to `dxb_gateway` by name, which the old window never does.
2. **PUBLIC there holds less than on this bench, and the new logins will hold exactly that:** no TEMPORARY on
   the database, USAGE on `public` alone (not `net`, `pgboss`, `auth`, `realtime`), and no EXECUTE on 109
   functions of `pg_catalog` — **all 21 advisory-lock functions and `pg_notify()` among them**. Whatever the
   new system's logins need of these is granted to them by name by the chain, and tried on this bench with
   PUBLIC's taken away first — a matter for the pieces that use them (the clock, the broadcast, the queue).
3. **The old window is not installed or re-sealed with its present SQL after the chain's roles stand:** it
   names every existing role but `anon` and its own windows in the default privileges of `postgres` and
   `supabase_admin` for `public` and `pgboss` — the four logins and `dxb_gateway` among them (its window list
   knows `dxb_reader` only) — and makes a new `dxb_reader`. An old routine made afterwards would be born theirs.
4. **After the move:** for the four logins and `dxb_gateway`, EXECUTE held directly, by inheritance and through
   SET ROLE on every routine outside the new side; the default-privilege rows of the old schemas; the
   company's own separation text and snapshot.
5. On the company `postgres` has no global default row for functions and `public.actor_effective_role()` does
   not stand — the effects of the b64 files are absent: an old function made there is born open to PUBLIC.

### 9.5 What the corrections' cases pinned, and what the code settled

Read and accepted by the lead. 443 cases in piece 6's lock, 178 in piece 7's.

1. **C1 changes 28 routines and no other:** the 22, four planted shapes and the pair of one name, each keeping
   its oid; on that instance each is handed to 17 roles, the quoted role among them. The stored ACL keeps the
   other role's item with its grant option; the restricted form of the overloaded name, the invoker function,
   the function in `os_chain` and the one in a schema `os_owner` owns are untouched. `os` itself cannot hold a
   planted routine — the chain's functions pass would name it an orphan. The installer's `search_path` is set by
   `alter role postgres set search_path` (never the ALL form).
2. **Fourteen wrong files, each caught by a named step** (the table in `cases/the-third-file-on-shapes.ts`; each
   was run once by a probe that is not kept): reading `public` alone, `on function` for a procedure, skipping
   procedures, `%s` for `%I`, reading only a NULL ACL, handing to `pg_…`/`os_…`, handing back where PUBLIC did
   not hold, rewriting an ACL instead of granting, touching an invoker function, dropping `os_chain` or the
   `os_owner` clause from the new side, a name without its schema, a last check that skips what it does not
   own or reads only the owner's item to PUBLIC — and, since the correction, `on routine`.
3. **C2:** with a definer function the bench's superuser owns, or PUBLIC's item granted by a role holding a
   grant option, `chain up` answers `FAILED 0003-old-definer-functions-closed.sql PUBLIC may still execute a
   SECURITY DEFINER routine outside the new side: <that one>` and `CHAIN_RED file-failed applied=0`; the ledger
   holds the first two files, no ACL moved.
4. **A function and a procedure of one name** — `f(integer)` beside a procedure `f(integer, OUT integer)`
   cannot stand (the server refuses it); `f(integer, integer)` beside it can, and the file as first committed
   failed there by the server's words (`routine name … is not unique`). Corrected (§4): both are closed.
5. **C3, the code** (`separation/grants.ts`, `text.ts`; `snapshot/grants.ts` lends its FROM and WHERE as
   `itemsWhere`, the snapshot's twenty statements byte for byte what they were): a `definer` line is asked of
   the grant lines' own rows with the one predicate that makes a grant line (`isAGrantLine`), once a routine.
   A routine named only by an `owner` line gets none. The judge refuses a bare `definer`; a mis-shaped one is
   a difference, like its neighbours (piece 7 §6b.9). On the bench the flip of `public.fn_risk_rank(text)` was
   `SEPARATION_EQUAL` before the code — the audit's finding, seen.
6. **C4:** the row's id is 7007007007007, shown unused first; the identity's `last_value` and `is_called` are
   the same before and after.
7. `text-real.ts` passed the repository's size limit: its B.3 block moved word for word into
   `text-real-public-outside.ts`, `grantsOf` into the fixture both read. **[lead]** — the one change to tests
   made by the lead's hand: no case, name or expectation changed (91 pure cases before and after).
8. Every lock at the corrections' commit, and the upgrade and the shapes run again:
   `evidence/verify-at-the-corrections-commit.log`, `evidence/real-upgrade-and-shapes.out`.
