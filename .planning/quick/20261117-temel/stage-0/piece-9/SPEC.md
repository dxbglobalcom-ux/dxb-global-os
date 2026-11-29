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
