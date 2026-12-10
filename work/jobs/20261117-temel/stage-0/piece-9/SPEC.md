# B85 stage 0, piece 9 — the broadcast, measured: the contract

BUILD.md §6, paragraph "9". Written by the lead on 2026-11-29 after two measurements on the foundation's bench
(`evidence/measure-1/`, `evidence/measure-2/`; each a fresh instance, destroyed afterwards). A sentence marked
**[lead]** is the lead's choice or reading; everything else is a measured fact or BUILD.md's own word.

## 1. What this piece leaves standing

- The chain's fifth file, `db/schema/0005-broadcast.sql` (the bytes: `evidence/0005-broadcast.contract.sql`,
  sha256 `b29b56bd7b6d646bc93191716f6e3253d143cef35e079e8017efd94af16faaed`): the role `os_broadcaster`, the schema
  `os_broadcast`, the bridge `os_broadcast.send(topic text, event text, payload jsonb)`, and two policies on
  `realtime.messages` — `os_broadcast_read` and `os_broadcast_send`.
- A locked test directory, `foundation/tests/broadcast/` (piece 9's lock): who may send and what is refused, shown in
  SQL; delivery and refusal shown with real clients, acknowledged subscriptions and messages that carry their own
  mark; the two NOTIFY channels.
- The three real texts and the fixtures' texts carrying the new file (locks 6 and 7), and the first upgrade that
  carries rows through a new file (piece 8's debt to this piece).
- No file in `db/functions/`: nothing in `os` sends yet (§4.3).

## 2. The carry list (BUILD.md §5.1) — the old system's broadcast, read once

| The old part | Where | Here |
|---|---|---|
| The policy `dxb_ceo_broadcast_read` (SELECT, `authenticated`, `dxb:%`, broadcast) | `db/migrations/20260710000013_broadcast_triggers.sql:37` | **Kept, untouched** — the new policies stand beside it; a case holds its text unchanged |
| Three table triggers that send each changed row (`realtime.broadcast_changes`, topics `dxb:task_events`, `dxb:approvals`, `dxb:cost_ledger`), and `dxb:chat` | the same file `:9,18,27`; `20260719004000_ceo_chat_board.sql:46` | **Dropped for the new system**: PLAN.md §2 — a surface is told "look" and reads the state; the doors send, not a trigger per table. The envelope and its first sender are stage 1's, with `events` |
| A definer function that calls `realtime.send` | `20260711002500_api_support.sql:32` | **Rewritten** as the bridge: it writes the row itself, because `realtime.send` hides every failure (§3.4) |
| The test that the policy set is exactly one, and that rows land (it connects no client) | `tests/phase8/broadcast-triggers.test.ts:106-119` | **Rewritten**: delivery is shown with clients. Its "exactly one policy" stays true on the old bench, where nothing of the foundation is installed; on a database that holds `os` the set is three — **stage 5** reads this before the move |
| `pg_notify('dxb_ops_live', …)` from two triggers | `20260713060000_e83_ops_live_triggers.sql:23`, `20260824003000_ops_live_event_receipt.sql:90` | **Kept, untouched**; it retires with its reader (PLAN.md's table, row 6). Here: its channel and `os_wake` do not meet |
| The dashboard subscribes `dxb:<name>` with `{ config: { private: true } }` | `apps/dashboard/src/lib/realtime.ts:236` | **Kept as the form** the cases subscribe with |

## 3. Measured facts (the foundation's bench, 2026-11-29)

1. **`realtime.messages`** is owned by `supabase_realtime_admin`, partitioned by day, row security on and not forced;
   `anon`, `authenticated` and `service_role` hold INSERT, SELECT, UPDATE on it. Schema `realtime` is owned by
   `supabase_admin`; USAGE is held by `postgres`, `anon`, `authenticated`, `service_role` and
   `supabase_realtime_admin`, **none with a grant option** (`measure-1/a1-catalogue.out`).
2. **What the installer may do.** `postgres` creates, alters and drops policies on `realtime.messages` directly
   (`measure-1/b4-policy.out`). It can **not** give a role USAGE on `realtime`: `grant usage on schema realtime to
   os_owner` answers `GRANT` with `WARNING: no privileges were granted for "realtime"`. Membership in
   `supabase_realtime_admin` is reserved to superusers — `postgres` is a member of it and can make nobody else one —
   and the role `postgres` itself may not be granted to another. It holds the admin option on
   `anon`, `authenticated` and `service_role` (`measure-1/b5-grants.out`, `b5c-membership.out`).
3. **So a function owned by `os_owner` cannot write there** — `permission denied for schema realtime` — unless
   `os_owner` becomes a member of one of the three client roles.
4. **`realtime.send()` hides its failures**: its whole body is inside `EXCEPTION WHEN OTHERS THEN RAISE WARNING`.
   A scalar payload, an array payload and a row the policy refuses each return without error and write nothing
   (`measure-1/c-client.out`, `a1-catalogue.out:72-103`). It calls no `pg_notify` and takes no advisory lock.
5. **The drafted file ran unchanged** on three fresh instances: `CHAIN_GREEN applied=5 standing=5 functions=1
   reference=0` (`measure-2/i1-02-chain-up.v1.out`). The contract's bytes differ from the measured draft in two
   characters twice — `'os:%'` became `'os:_%'` in both policies — because the draft's policy accepted the topic
   `os:` alone, which the bridge refuses (§4.2). **The contract's bytes are first run by this piece's tests.**
6. **The bridge's row is the platform's row**: beside `realtime.send`'s row for the same input, only `id`, the two
   timestamps and the `id` inside the payload differ; in both the payload's `id` is the row's, and an `id` the caller
   gives is kept (`measure-2/m2-doors.out`).
7. **Delivery.** A signed-in client on a private `os:` channel received 15 of 15 sends in 1.9–4.0 ms through a door
   of `os_owner` called by a real `os_engine` session. An anonymous client got `CHANNEL_ERROR` — `Unauthorized: You
   do not have permissions to read from this Channel topic` — after about 5 s and was never acknowledged. `os:` and
   `dxb:` subscribers each received their own and not the other's. The tenant is not `private_only`: a client may
   join `os:<x>` as a public channel, anonymous too, and receives nothing the bridge sends (`measure-2/m5-client.out`).
8. **`SUBSCRIBED` is not readiness on the first client.** Before any client has connected the realtime service has no
   publication for `realtime.messages` and no replication slot; the first client is acknowledged at about 18 ms, the
   slot appears at about 70 ms, and a message sent in between is lost though its row is written — on three instances
   of three. Later clients received their first message. Whether the slot goes away after idling or a restart of the
   service was not measured (`measure-2/i2-m6-first.out`, `i3-m6-first.out`).
9. **NOTIFY has no wall**: any login may LISTEN on any channel and NOTIFY any channel; the channels are apart by
   their names only. With PUBLIC's EXECUTE on `pg_notify()` taken away — the company's state, here taken by
   `supabase_admin` — the function is refused to `os_engine` and the statement `NOTIFY os_wake` still works
   (`measure-1/b6d-revoked-as-superuser.out`, `b5-b7-logins.out`).
10. **What the membership in `anon` carries** (`measure-2/m4-inherited.out`, `m4b-detail.out`): 84 tables, 16
    sequences, 25 routines, 7 schemas — in `public` no SELECT, INSERT, UPDATE or DELETE, but REFERENCES and TRIGGER
    on 79 tables and TRUNCATE on 60; EXECUTE on `net.http_get`, `net.http_post` and `supabase_functions.http_request`.
    `authenticated` and `service_role` each carry more (197 objects against 132; SELECT on 91 and on 16 tables of
    `public`). The old system's `dxb_internal` and `pgboss`: nothing for any of the three.
11. **The texts** (`measure-2/m7a-*.diff`, of the draft): the snapshot 110 → 148 lines, the outside text 353 → 362,
    the separation text 373 → 379. `os_broadcast_send` names a chain role and is in the snapshot;
    **`os_broadcast_read` names none and is in the outside text only**, as its `pg_policy` row and three `pg_depend`
    rows. A client's sign-up, its subscription and the messages change the outside text by eight lines more (the
    service's publication, `auth`'s rows, the day's partition) and the other two by none.
12. **The lock** (`measure-1/d-locks.out` and the reading of `foundation/lock/src`): every lock holds
    `foundation/tests/package.json` and `pnpm-lock.yaml`; one lock commit may hold a change of both, the re-made
    locks and a new lock; making a lock runs no case; the install is offline and frozen. `@supabase/supabase-js`
    2.110.0 is the catalogue's entry and is already in `pnpm-lock.yaml` for the old workspace.

## 4. The design **[lead]**

### 4.1 The adaptation of BUILD.md's sentence

BUILD.md: "A function owned by `os_owner` sends on a private `os:` topic." Fact 3 forbids it as worded. The three
ways through, weighed:

| Way | What runs with reach into `realtime` | Verdict |
|---|---|---|
| `os_owner` becomes a member of `anon` | every door of `os`, with fact 10's reach into the old system | refused: it ends the separation stage 0 exists to prove |
| The sending function is owned by the installer `postgres` | one function, with every right `postgres` has and no row security | refused: the widest owner there is, and no second wall |
| **A role of its own, member of `anon`, owns one function** | one function of fixed text, with `anon`'s reach (fact 10 — the narrowest of the three client roles) and a policy that names what it may write | **taken** |

So: `os_broadcaster` never logs in, nobody but the installer may become it, and it owns exactly one function —
the bridge. The owner of `os` holds EXECUTE on the bridge and nobody else does. BUILD.md's sentence becomes: *a
function owned by `os_owner` sends on a private `os:` topic through the bridge*. This changes one sentence of the
lead's own BUILD.md, and adds one role and one schema to §4's names; PLAN.md decides nothing it contradicts. It is
told to him as an adaptation, with the price (fact 10) said.

### 4.2 What may be written, said twice

The bridge refuses (SQLSTATE `22023`) a topic that is not `os:` followed by at least one character, an empty or
missing event, and a payload that is not an object; it always writes `private = true`, `extension = 'broadcast'`.
The policy `os_broadcast_send` lets `os_broadcaster` insert exactly such a row and no other; nothing lets it read,
change or remove one. A fault in the bridge's text therefore still cannot write a `dxb:` topic or a public message.
The bridge writes the row itself and **fails when the row is refused** (fact 4). Whether a door of `os` lets that
failure undo its own work is decided with the first door that sends (stage 1).

### 4.3 What is not built

No door of `os` sends in stage 0: a function a login could call to broadcast would be a right with no use, and a
sender with no state behind it would prove a message the test invented (piece 8's rule). The cases make their own
door of the form every door of `os` has — owned by `os_owner`, definer, empty search path — call it from a real
login's session, and remove it. No wake door either: the engine that listens is stage 1's.

### 4.4 Who may read

`os_broadcast_read` lets every signed-in client read every `os:` topic, as the old policy does for `dxb:`. Narrowing
it by principal belongs to the piece that builds identity and authority; it is an open condition (§8), not a
finding against this piece.

## 5. The tests — written before the file is in the tree, by hands that do not write it

All in `foundation/tests/broadcast/`, on a fresh instance per test file, the chain applied by the chain's own
command. Three hands; the bench is one user at a time (`evidence/bench-run.sh red|green <command>`).

**T1 — the bridge and its walls, in SQL** (`who-may-send`):
1. The final state by the test's own queries: the role's attributes and exactly its three membership rows; the
   schema's owner and ACL (the owner's alone); the function's owner, definer, setting and ACL (`os_owner` and its
   owner, no PUBLIC); the three policies of `realtime.messages` by name, command, roles and text — the two new ones
   as §1 says, the old one as its migration wrote it.
2. `os_broadcaster` holds nothing of its own: every table, sequence, routine and schema privilege it has, `anon` has
   too — the bridge alone excepted.
3. Who may call the bridge: `os_owner` may; each of the four logins from its own real session, and `anon`,
   `authenticated`, `service_role`, are refused; no login may become `os_broadcaster`.
4. Through a door of `os_owner` called by a real `os_engine` session: the row lands, whole and as §4.2 says; beside
   a row `realtime.send` wrote for the same input, only the id, the timestamps and the payload's id differ; a
   caller's id is kept.
5. The bridge's refusals, each with `22023` and no row written: `dxb:x`, `os:`, `OS:x`, NULL topic; empty and NULL
   event; an array, a scalar and a NULL payload.
6. The policy's wall behind the bridge, as `os_broadcaster` itself: an insert of a `dxb:` topic, of `os:` alone, of
   `private` false, NULL and left out, of another `extension` — each refused by row security; a private broadcast on
   `os:x` accepted; it sees no row, changes none, may not delete, may not make anything in `os_broadcast`.
7. `os_owner` cannot write `realtime.messages` nor call `realtime.send`.
8. The bridge is loud where the platform is silent: with `os_broadcast_send` absent (inside a transaction rolled
   back) the door fails with the row-security error, while `realtime.send` for a refused row returns without error.
9. A relation and a function of the bridge's names in the caller's temporary schema change nothing of what is written.

**T2 — delivery, with clients** (`delivery`) — `@supabase/supabase-js` from the catalogue, the instance's address and
keys read at run time from the bench, a user made in the instance's own `auth`:
- A subscriber is **ready** when it is acknowledged and a mark sent after that has arrived (marks repeated, bounded) —
  fact 8. "Not delivered" is said only while a control subscriber received that same message, and the silent
  subscriber then receives one of its own.
1. A signed-in client on a private `os:` topic receives what a door of `os_owner` sent from a real login's session:
   the mark, the event, the payload.
2. An anonymous client on that private topic is refused — the status and the reason — never acknowledged, and
   receives nothing while the control does.
3. A `dxb:` message reaches its subscriber and not the `os:` one; an `os:` message the reverse.
4. A signed-in and an anonymous client that joined the same `os:` topic as a public channel receive nothing the
   bridge sends.
5. A send that returns without error is not delivery: `realtime.send` with a scalar payload returns, writes nothing
   and nobody receives; the bridge for the same input fails.
6. `os_wake` and `dxb_ops_live`: a listener on each, one notification on each — the old one through the old system's
   own trigger where one statement can fire it — each receives its own and only its own. With PUBLIC's EXECUTE on
   `pg_notify()` taken away, as on the company: `NOTIFY os_wake` from a login still arrives; `pg_notify()` is refused.

**T3 — the texts and the chain** (locks 6 and 7): the three real texts written by hand from §1 and §3.11's kinds of
line — the snapshot's ledger line carries the contract's sha256; the locked case that holds the real outside text
changed (6c §7), and for each of its nine new lines a case that reads the thing's final state, or its lines in the
snapshot; the fixtures' chain one position further and their texts with the new file's lines; `REAL_SCHEMA_FILES`.

**T4 — the separation proof meets the sixth role** (lock 7; decided by the lead after T3 stopped at it, rightly):
piece 7's class table knew neither the role nor the schema, and 7b's "nobody loses, nobody gains" forbade a role to
come. What the proof says now: `os_broadcaster` is of the chain and is **not one of the five** — a class of its own,
`bridge` — because the five hold nothing outside and it carries `anon`'s reach; `os_broadcast` is a schema of the new
side. After the real chain exactly one role came; **its row of the definer matrix is `anon`'s, cell for cell**, and no
other cell changed but the 22's losses; "PUBLIC and the chain's five hold no definer routine outside" stays about the
five. No login and no outside role becomes it; the installer may, as it may become the owner.

## 6. The dependency and the lock commit

`foundation/tests/package.json` gains `"@supabase/supabase-js": "catalog:"` — STACK.md's client, the version the
workspace already installs; no other package. Because every lock protects that file and the lockfile, the lock
commit holds: the two files, the new tests, locks 1–8 made again and lock 9, and nothing else. The schema file is
committed after it.

## 7. The upgrade

After the file's commit, `piece-8/evidence/real-upgrade.sh` from the standing `from.txt`: the three rows of
`os.liveness` are carried through `0005`, and the three real texts are equal.

## 8. Open conditions — named, not solved here

- **Stage 1 (surfaces):** an acknowledged subscription is not yet a live one, and a "look" can be lost (fact 8): a
  surface reads the state after it subscribes and again on a slow clock of its own, as the engine sweeps.
- **Stage 1 (identity and authority):** who may read which `os:` topic (§4.4). A public channel named `os:<x>` is
  open to any client of the tenant and carries nothing of ours; a surface subscribes privately, always.
- **Stage 1 (the first sender):** the envelope; whether a failed send undoes the door's work (§4.2); a wake is
  sent with the statement `NOTIFY`, never `pg_notify()`, and is a hint — any role may send one (fact 9).
- **Stage 5:** before the fifth file runs on the company — what `anon` holds there (fact 10 is the bench's), that
  the installer holds the admin option on `anon`, and that the old test's "exactly one policy" is not run there.
- **Piece 13:** the outside check runs before any client connects, or on an instance of its own (fact 11).
- **The stage's audit (14):** the separation text prints the membership in `anon` and not what it carries; whether
  it should; whether the snapshot should read every policy the chain makes, also one that names no chain role.
- **Outside this job, found on the way:** on the bench `anon` holds TRUNCATE on 60 tables of the old `public` —
  the old chain's grants. Not reachable through the API by what was measured here (not tried); to be read on the
  company in stage 5.

## 9. The audit, weighed (2026-11-29) **[lead]**

**Who audited, said plainly.** GPT-6.2 Sol's pass and then GPT-6.2 Astra's, on the same brief unchanged, each ended
with no finding: their provider flagged the content ("possible cybersecurity risk") after about 165k and 170k tokens
and stopped the run (`SOL-flagged.raw`, `ASTRA-flagged.raw`, on the disk). The brief was not reworded to pass the
flag. Fable 5.2 audited in its walled box (`fable-audit.md`), and beside it **Opus 5.5 at high audited instead of the
auditor — read-only by word, not by tool — because both GPT models were stopped** (its report: the session's record).
No GPT auditor has read this piece; the stage's audit (14) is owed that.

**A1 — real, confirmed by a run** (both auditors, independently; `evidence/measure-3/p1b.out`, `p1b-forge.out`). The
bridge declares `made_id uuid` under `set search_path = ''`. A temporary schema that is not listed in the path is
searched first for relations **and types**: a real `os_engine` session made a domain `pg_temp.uuid` whose check calls
its own function, called a door of `os_owner` that calls the bridge, and its code ran as `os_broadcaster` — `ran as
os_broadcaster (session os_engine)` — and wrote a forged `os:` row that landed. With the membership in `anon` (fact
10) that is the old system's tables. Nothing calls the bridge today; the first door would have opened it. **It is a
rule for every door** (measured, `p2c7.out`, `p2c8.out`): a door of `os_owner` whose body declares a bare-typed
variable under `search_path = ''` runs the caller's code as `os_owner`; with `set search_path = pg_catalog, pg_temp`
it does not. A type in a door's signature is fixed when the door is made and is not reachable this way.

**B1 (Fable) — taken, and it replaces the design.** USAGE on a schema is asked when a name is looked up, never when
a row is written. The table's owner may grant `os_owner` INSERT on `realtime.messages` (fact 2's
`os_owner=a/supabase_realtime_admin`), and a view made by the installer — which may say the name — and handed to
`os_owner` carries the table under a name of `os`. Measured whole on a fresh instance (`evidence/measure-3/p2*.out`):
the two draft files ran unchanged; a door of `os_owner` called by a real `os_engine` session wrote the platform's
own row and a signed-in client received it in 3–6 ms; every wall of §5 T1 held on the view; `os_owner` reads,
changes and removes nothing; with a policy `to public with check (true)` added beside them the restrictive policy
still refused a `dxb:` row, and without it the row went in; the same temporary-schema attack with domains named
`uuid`, `text`, `jsonb` and a temp table of the view's name did nothing. **So §4.1's table has a fourth row, and it
is the one taken:** no role of its own, no membership in `anon`, nothing carried from the old system — BUILD.md's
sentence stands as it was written, "a function owned by `os_owner` sends". What the role and the schema were for was
to hold a borrowed reach apart; with nothing borrowed they hold nothing. **Its price, measured (`p2f.out`):** the
view rests on the table — `drop table realtime.messages` is refused, naming the view, until the view is dropped or
the drop cascades; attaching and detaching a day's partition is unhindered. A platform upgrade that drops the table
is tried on the bench first, as every upgrade is.

**The second round's contract** (bytes: `evidence/round-2/`):
- `db/schema/0005-broadcast.sql`, corrected in place — it stands in no kept database (`from.txt` is older): the
  three policies (`os_broadcast_read`; `os_broadcast_send`, permissive, to `os_owner`; `os_broadcast_send_only`,
  restrictive, the same check — Fable's B2), INSERT on `realtime.messages` to `os_owner`, the view
  `os.realtime_messages`. No `os_broadcaster`, no `os_broadcast`.
- `db/functions/broadcast.sql`: `os.broadcast(topic, event, payload)`, the owner's, granted to no one — called by
  the doors. It writes through the view, refuses what §4.2 refuses, and **the message's id is always the row's** (a
  caller's `id` is replaced: two "looks" cannot be made one).
- `db/functions/liveness_beat.sql`: its setting becomes `pg_catalog, pg_temp` and its comment says the rule — the
  door was not open (it names no type), the house form was.
- **For every later door (BUILD.md's rule, corrected):** `set search_path = pg_catalog, pg_temp`; every relation
  and every type — in the body too — named with its schema.

**What the tests owe in the second round** (the four directories of this piece, and locks 5–9):
- T1 again on the new objects (§5 T1's nine items read with `os.broadcast` for the bridge and `os_owner` on the
  view for `os_broadcaster`): item 2 becomes "outside `os` the owner holds INSERT on `realtime.messages` and is
  named by two policies, and nothing else"; item 9 gains the types — domains `uuid`, `text`, `jsonb` in the
  caller's temporary schema whose check would leave a trace, and none fires (A1's missing case); the restrictive
  policy's own case (a wide policy beside it changes nothing); a direct insert into the day's partition is refused
  to `os_owner`, `anon` and `authenticated` (Fable's B7); the id is the row's.
- T2 unchanged in its rules; added (Fable's B3, Opus's B1; the facts in `measure-3/p2de-client.out`): a second
  signed-in client's `channel.send` on the private `os:` topic reaches nobody and writes no row though it answers
  `"ok"`; public sends on `os:<x>` and on `private:os:<x>`, anonymous and signed-in, do not reach the private
  subscriber; T2.4 asks the private control that it did NOT receive the public sends; T2.3's first direction holds
  the `dxb:` reader's readiness marks too.
- T3 again: the three real texts (measured: snapshot 165 lines, outside 368, separation 380 — `measure-3/i2-g-*`),
  the fixtures' texts, the outside text's lines with their final-state case.
- T4 and T5 taken back to what the proof said before the sixth role, with what is now true: the five stay five and
  there is no sixth; the class table has no `bridge` and no `os_broadcast`; "PUBLIC and the chain's five hold no
  definer routine outside" as it was; `os_owner` may create nowhere but `os`, as it was. New and pinned: `os_owner`
  holds one privilege outside `os` — INSERT on `realtime.messages` — where it held none (Opus's B3 falls away with
  the role). The chain's counts: five schema files, **two** function files.
- The trial doors of the tests are written by the rule above.

**Not taken, or carried:**
- Fable's B4 — `os_broadcast_read` is not in the snapshot — is **right and is owed before the stage closes**, as a
  piece of its own right after this one (**9b**): the snapshot reads every policy of a table a chain role is granted
  on or named in a policy of, so that who may hear is held on the company too. It changes piece 6's contract and
  code; it is not folded into a correction of a schema file.
- Opus's fourth way (the platform's superuser grants USAGE in a set-up step outside the chain): not taken — the
  view needs no superuser and carries less.
- Records, corrected in the second round's records commit: fact 2's and 3's refusals are in
  `measure-1/b5b-least-set.out` (`b5-grants.out`'s E1/E2 failed on the instrument's own grant — Fable's B6); fact 10
  did not say `anon` reads `realtime.subscription` and writes `supabase_functions.hooks` — moot for the chain once
  nothing is borrowed, still true of `anon`; §8 gains: the platform's roles that pass row security (`postgres`,
  `service_role`, `supabase_admin` — whoever holds the service key) write and read every `os:` row (Fable's B5,
  Opus's B2), the tenant's limits (100 events a second, 3,000 KB a payload — `measure-1/c8-tenant.out`), and that a
  client's `send` answers `"ok"` when it was refused.
- Older than this work (C): PUBLIC's TEMPORARY on the database — the ground A1 stood on; `anon`'s TRUNCATE on 60
  tables of the old `public`; both read policies ask the session's `realtime.topic()`, not the row's topic — a
  role that speaks SQL as `authenticated` reads every broadcast row, as the old policy already allowed.

## 10. The second round built, its audit weighed (2026-11-29) **[lead]**

**Built.** `adbe32d9` — the tests of the five directories and locks 5–9, alone, while the tree held the first design
(red there: `evidence/round-2/runs/t1/old.out` … `t4/`); `a525398b` — the three files, alone. At the files' commit
every lock is green (5: 55 cases, 6: 445, 7: 179, 8: 30, 9: 51; `LOCKS_RED pieces=9 red=0 owed=3` — 10, 11, 13:
`evidence/round-2/verify-at-the-files-commit.log`), and the real chain's upgrade from the standing `from.txt` carries
the three rows through the corrected file and replaces piece 8's door in place (`SNAPSHOT_EQUAL lines=165`,
`ROWS_KEPT rows=3`, `OUTSIDE_EQUAL lines=368`, `SEPARATION_EQUAL lines=380`: `evidence/round-2/real-upgrade.out`).
The hand-written real texts equal the lead's measured ones but for the two lines that had to differ (the file's hash,
the door's setting). Against §9's bytes two things changed before the tests ran them — §9 said "ran unchanged" of the
draft, and that was the draft: a comment line of `0005`, and `returns pg_catalog.void` in both function files (a test
hand saw the bare `void`; the rule says every type).

**What the hands stopped at, and the lead's judgement.** The separation proof's instrument predicted, from the
caller's half alone, that `supabase_read_only_user` may read the view; the server refused, as the design says it must.
The instrument was taught the server's rule — a statement through a view that is not `security_invoker` also needs
the view OWNER's privilege on what the view rests on — from the catalogue, with no object named; no exception was
written. A door of the old house form cannot be made in a transaction rolled back and still be called by another
session: the control of the temporary-names case is made for its case and removed.

**Who audited.** GPT-6.2 Sol at xhigh, this time to its end (211k tokens; `round-2-audit/SOL.md`) — the brief was a
new one for the new design, in the first round's form, and was not flagged — and Fable 5.2 in its walled box
(`round-2-audit/fable-audit.md`), blind, at the same time, from the same brief. **Both: the design stands.** Neither
found a way for a login, `anon` or `authenticated` to write an `os:` row, for `os.broadcast` to write anything else,
or for a caller's code to run as `os_owner`; both say the restrictive policy is what holds. Fable graded no A; Sol
graded three, all in the tests.

**Taken — fixed in this pass** (the corrections: one more change of the fifth file, three hands' tests):
1. *The second wall said only half* (Sol B1, Fable B3 — both). The two send policies asked the topic, `private` and
   the extension; the event and the payload were said once, by the function. Both policies now also ask `event <> ''`,
   `jsonb_typeof(payload) = 'object'` and `payload ->> 'id' = id::text`: a door that wrote through the view without
   `os.broadcast` is held to the row `os.broadcast` writes — the id too, so that two "looks" cannot be given one id by
   any door. Measured before the tests (`evidence/round-2/corrections/measure-4/run.out`): each wrong row refused by
   row security, the function's rows accepted. The file is corrected in place once more — it still stands in no kept
   database. A break showed the payload's kind is implied by the id term (a payload that is no object has no `id`);
   the kind stays said, by name.
2. *"Not delivered" read at one instant* (Sol A1). The helper asked what had arrived the moment the subscriber's own
   closing message arrived; a forbidden message arriving after it passed. It now watches for a named time after the
   closing message, holds the subscriber's statuses unchanged meanwhile, and is shown red without the bench.
3. *The sender was not asked* (Sol A2): a client's own send on the private topic is now asked of the sender too, with
   `self: true` as well, and a control that an echo is seen where one exists.
4. *A second transport* (Fable B2): a broadcast said over HTTP (`/realtime/v1/api/broadcast`, `private: true`) with a
   user's token and with the anon key does not reach the private subscriber; with the service key it does, and that
   is named below. The service answers `202` to all three: the answer says nothing of delivery.
5. *A locked case that reached one file less* (Sol A3): piece 6a's B.5 stopped at `broadcast.sql` and no longer
   showed `liveness_beat.sql` refused. Both are shown again — in the diverted state `os.broadcast` alone is given to
   the installer, and the pass then stops at the second file. Graded B here, not A: the case's sentence — the
   installer may not replace a door of another owner — was held throughout; a file's evidence was missing, and is
   back.
6. *The door's edges* (Sol B3, part of Fable's §6): a payload's own `private`, `extension`, `topic`, `event` keys
   reach no column; JSON `null` refused; a "look" for work rolled back is not sent; `RETURNING` a constant and
   `ON CONFLICT` on the view pinned as measured; a caller's `row_security = off` fails its own call and silences no
   wall.
7. *Delivery said exactly* (Sol B4): the payload compared for equality; the public channel `private:os:<x>` asked as
   a receiver; a failed clean-up said, not swallowed.
8. *Who passes the wall, by name from the catalogue* (Fable C2, Sol B6): a case reads who holds INSERT (and SELECT)
   on `realtime.messages` and is not subject to its row security, and pins the list: INSERT — `postgres`,
   `service_role`, `supabase_admin`, `supabase_realtime_admin`; SELECT — those four, `supabase_etl_admin` and
   `supabase_read_only_user`. Subject to row security with INSERT: `os_owner` (the two policies) and `anon`,
   `authenticated`, `dashboard_user`, `pg_write_all_data` (no policy lets them in).
9. *An open sign-up* (Fable B1): see §8 below — named, and held by a case in the form of piece 7's OPEN case.
10. *The instrument's reach said* (Sol B5): a comment — table-level privileges of the owner on what the `_RETURN`
    rule rests on; column privileges, views over views, INSTEAD OF and `security_invoker` are not modelled and show
    as a disagreement, never a false agreement (Fable read it the same way).

**The rule for every door, completed** (Sol B2, Fable B5 — both; BUILD.md carries it): `set search_path = pg_catalog,
pg_temp`; every relation and every type named with its schema, signature and body; AND: a door names objects of the
foundation's own schemas and `pg_catalog` only — never `pg_temp`, never a schema a login may create in; no SQL is
built from an argument; a door a login may call takes no polymorphic, `reg*` or `refcursor` parameter; a setting a
door's work depends on is fixed by the door, by name. The snapshot holds every door's body line for line, so a bare
name in a body is a changed text, not only a trap that may fire.

**What the view and the policies cost the platform, measured** (Fable B4; `measure-4/run.out`): `alter column … type`
on a column a policy names is refused — `cannot alter type of a column used in a policy definition` — and that was
already true of `extension` through the old system's own policy; `drop column extension` is refused naming all four
policies and the view; a column renamed is followed by the view; a column added, and `updated_at` dropped, are
unhindered. So a realtime upgrade that retypes or drops `id`, `payload`, `event`, `topic`, `private` or `extension`
stops until the view and the policies are dropped and made again by a new chain file — it is tried on the bench with
the chain standing, as every upgrade is. If the platform ever recreates the table, the grant, the policies and the
view are gone, the ledger still says the fifth file ran, and the snapshot is red: it is seen; a new file brings them
back.

**Not taken.**
- `os.broadcast` does not fix `row_security` or the time zone itself: a caller that turns row security off fails its
  own call, loudly, and gains nothing (pinned); the time zone is §8's. Neither is a wall; both are settled with the
  first door that sends.
- A longer watch for a reconnecting subscriber's "connection identity" (Sol A1's second half): the statuses held
  unchanged through the watch say the same thing with what the client library shows.
- Records, corrected here rather than in the evidence: `measure-3/p2f.out:60`'s label says "inserted_at given" — the
  command gives none and the view has no such column; the row goes to the day's partition (Fable B6). §9's "3–6 ms"
  is `p2de-client.out`'s 3.2–6.2 ms; `p2c6.out` has one malformed statement among the partition attempts — the locked
  case says them cleanly for three roles (Sol B6).

**§8 gains** (open conditions — named, not solved here):
- **Stage 1 (identity and authority) and stage 5 — an open sign-up.** On the bench, and in the company's
  configuration file (`supabase/config.toml`: `enable_signup = true`, confirmations off), whoever holds the anon key
  and reaches the API signs itself up and is a signed-in client: "an anonymous client is refused" stands on the auth
  service's setting, not on a policy. The read policy admits every signed-in client (§4.4). The identity piece closes
  it — sign-up shut, or the policy asking who — and until then the case that shows it open is in the lock. The same
  setting opens the OLD system's `dxb:` topics, which carry whole rows; whether the company's API can be reached from
  outside the machine was not measured here.
- **The platform's own that pass row security** — whoever the catalogue says holds INSERT or SELECT on
  `realtime.messages` and is a superuser, has `BYPASSRLS` or owns the table (row security is not forced): they write
  and read every `os:` row, the service key's role among them, over SQL and over the HTTP broadcast path. The list is
  pinned by a case, by name.
- **Stage 1 (the first sender):** the tenant's limits (100 events a second, 3,000 KB a payload —
  `measure-1/c8-tenant.out`), shared with the old system's topics as far as was measured — whether an `os:` burst
  drops `dxb:` messages was not; a client's `send` answers `"ok"` before the service has judged it; a door that sends
  holds a lock on `realtime.messages` until its transaction ends — doors stay short and send last; a topic is not
  bounded by the function: 5,000 repeated characters landed, 6,400 that do not compress failed at the table's index
  (`54000`, loud); the row's day is the caller's session's — `inserted_at` is `now()` without a time zone — a session
  twelve hours behind UTC wrote into yesterday's partition (five stand: yesterday to three days on), so the logins'
  time zone is fixed before the first door sends; which characters and event names the service treats specially was
  not measured.
- **Stage 1 (topics by principal):** a read policy that looks into a table of `os` is evaluated as `authenticated` —
  the first grant on `os` to a role that is not the chain's, and a line of the separation text.
- **Stage 5:** in place of the old line about `anon` — whether the installer there is an inheriting member of the
  owner of `realtime.messages` (it grants INSERT as that member), and what the installer already holds on `os`
  before the file runs (the file's closing REVOKE takes a grant of the same grantor away).

**The corrections, built.** `d6e101e6` — the corrections' tests with locks 5–9, alone, while the tree held the
uncorrected file (the policy cases red on it: `evidence/round-2/corrections/runs/t1/old.out`, `t3/`); `ebb62538` —
the corrected fifth file, alone (sha256 `52546add…`). At it every lock is green (5: 55 cases, 6: 445, 7: 179, 8: 30,
9: 79; `LOCKS_RED pieces=9 red=0 owed=3`: `evidence/round-2/corrections/verify-at-the-corrected-file.log`) and the
real upgrade with rows is green (`SNAPSHOT_EQUAL lines=165`, `ROWS_KEPT rows=3`, `OUTSIDE_EQUAL lines=374`,
`SEPARATION_EQUAL lines=380`: `corrections/real-upgrade.out`). The hand-written texts equal the lead's measured ones
line for line (`corrections/measure-4/real.*.txt`). No second audit round (the door): the corrections' tests and the
corrected policies are read by the stage's audit (14). Said of the corrections, not hidden: the case of a "look" for
work rolled back and the case of the view's edges were not shown red by a break; a failed clean-up's failing path
was never exercised; under the break that lets `authenticated` insert, the plain own-send case goes red at the first
subscriber and so never reaches the sender's check — the `self: true` case is the one that shows the sender red.
