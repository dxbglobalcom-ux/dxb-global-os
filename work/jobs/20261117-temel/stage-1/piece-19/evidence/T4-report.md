Piece 19's T4 test directory, `foundation/tests/tells/`, is written: 19 files covering all ten items. Every test passes: 21/21 and 22/22 on two fresh instances, and 4/4 without the bench. I saw every item go red and then green again, and no instance is left standing.

# Report: piece 19, T4 (`foundation/tests/tells/`)

## §0 Decisions, what looked wrong, stale sentences

**Decisions the contract did not make**

1. **How the cases are split across instances.**
   - *First instance* (`what-is-kept-on-a-fresh-instance.test.ts`): nothing is committed into the catalogue there. It carries T4.1, T4.2, T4.3's first half, T4.4, T4.9 and the §7 limits of the log. Each case writes its word inside its own transaction and rolls it back.
   - *Second instance* (`what-the-system-tells-on-a-fresh-instance.test.ts`): words are committed first. It carries T4.3's second half, T4.5, T4.6, T4.7 and T4.8. Its only `chain up` after the words is T4.3's.
   - *No instance* (`without-the-bench.test.ts`): T4.10 and T4.9's source half.
2. **Two words are committed on the second instance, not one.** `t4.happened` is named by events; `t4.never_named` is named by none. So "the table as it was" also shows the failed pass took nothing, not even the word it would remove. The same step commits a principal of the test's own, `00000000-0019-4004-8000-000000000001` (a human that is nobody's sign-in). It is the actor of every committed event, so no committed event names a seeded row.
3. **The one fixture for the writer** is `theWriterCalled(told)` in `fixtures/the-writer.ts`. `told()` runs it and returns the number. Owner calls, login calls, bursts and refusals all go through it; a search shows `select os.fn_event(` nowhere else.
4. **Reading a look:** only `realtime.messages` rows on the topics a case names, read by the installer on the case's own session (`reset role` → read → `set local role os_owner`), before and after the act.
   - A read, or a send that was written, holds a lock until the transaction ends. So the lock cases read and send only after the other session has let go; otherwise the two sessions wait on each other for ever.
5. **Keys** carry T4's own mark, `IIIInnnn-0019-4004-8000-…`. The §7 limit cases use item number 11.
6. **T4.1's ten tables** are spelled from SPEC §3, and each is truncated with `cascade`. I did not add a catalogue reading of which tables' cascade reaches the log: it would move again at piece 20, and decision 16 wants that change to move one file.
7. **T4.6's bounds.** Under a held lock the writer must be back in at least 250 ms and at most 2,000 ms (the session's own bound is 3 s). With the actor's row held for 1 s, the writer must take at least 900 ms.
8. **T4.9's sequence** is read with `pg_get_serial_sequence` and held equal to `os.events_id_seq`. The SPEC only calls it "the identity's sequence".
9. **T4.10's reading of the files:** comments (`--` and `/* */`) are removed where no quoted text is open; string literals are kept, so a statement built in a literal is still found. Beyond the item's text, it also holds that no schema file writes into `os.events`, `os.alerts` or `os.event_types` (decisions 10 and 11).
10. **Imports** come from `fixed/`, `shape/`, `workers/`, `broadcast/`, `liveness/`, `roles/`, `separation/`, `chain/` and `bench/` fixtures. If T2 changes one of those exports, this lock moves with it.

**What looked wrong:** nothing in the seven files. Every expectation I wrote by hand matched the server, except one set-up error of mine (the first fact below).

**Facts measured that a later piece or the T2 hand needs:**
- **`55006` before any guard.** In a transaction that has just written a client relationship, a `truncate … cascade` reaching `os.relationships` is refused `55006 cannot TRUNCATE "relationships" because it has pending trigger events`. The cause is the deferred `relationships_client_fkey`. Running `set constraints all immediate` first clears it. My first run hit this on the cascades of clients, companies, parties, relationship_kinds and relationships. The auditor's plant-then-truncate may meet the same thing.
- **`create or replace trigger events_kept` brings the trigger back `enabled O`.** Under a replication role set aside, the log's UPDATE and DELETE are then taken. With `events_kept` off, the cascades were stopped only by `alerts_kept`.
- **With `fn_look`'s `timezone` reset**, a look sent at UTC+14 landed in `realtime.messages_2026_12_15` at local time.
- **When nothing stops the reference pass**, `chain up` answers `CHAIN_GREEN applied=0 standing=15 functions=8 reference=4`. That is SPEC §1's count.
- **Not measured, only a reading:** the event's keys onto companies, clients and event_types are NO ACTION. Decision 7 makes only keys onto `fn_fixed` tables RESTRICT. So a company an event names could probably be removed and written again in one statement with another slug or kind. Plain removal is refused (T4.4).

**Stale sentences**
- SPEC line 280: "`os:company:<uuid>` and `os:holding`". Decision 17 and the files say `os:shared`.
- `the-chain.md`:
  - Lines 3–4: "True of the tree at the commits of stage 1's piece 18". The chain is now fifteen schema files.
  - Line 170: "holds three vocabularies since piece 17". There are four, with `event_types`.
  - Line 302: "`0013` (`applied=6`)". The upgrade now delivers 0008–0015.
  - Line 337: "`REAL_FUNCTION_FILES`: today `fn_actor.sql`, `fn_is_ceo.sql`". `fn_fixed.sql` and `fn_keep.sql` join it.
  - §3 does not yet say "a word a kept row names cannot leave", nor that a guard's first form is its whole form. Both are owed by SPEC §8.
- The brief's `.planning/quick/` note: the SPEC holds no such path (search finds none).

## §1 Files (all under `foundation/tests/tells/`)

| File | Bytes | Holds |
|---|---|---|
| `what-is-kept-on-a-fresh-instance.test.ts` | 4,292 | first instance: fresh, chain up, logins; 18 cases; down |
| `what-the-system-tells-on-a-fresh-instance.test.ts` | 6,690 | second instance: fresh, chain up + logins + ceo, keys read, words and actor committed; 17 cases; down |
| `without-the-bench.test.ts` | 10,296 | T4.10 ×3, T4.9 at the source ×1 |
| `fixtures/the-root.ts` | 845 | the root (`db/`) and `CHAIN_UP` |
| `fixtures/the-writer.ts` | 3,408 | `Told`, `theWriterCalled` (the one call), `told`, `theEvent`, `itsAlerts`, `asWritten` |
| `fixtures/the-rows.ts` | 4,378 | T4's keys, the two words, the actor, the brand/legal company/client set-up, `committedByTheOwner` |
| `fixtures/the-looks.ts` | 3,113 | the two topic forms, reading rows on a topic, `writtenOn`, `theDaysPartition` |
| `fixtures/the-keeper.ts` | 1,813 | `fn_keep`'s words; `saidWhole` (a refusal with its detail) |
| `cases/the-log-kept.ts` | 15,007 | T4.1 ×3 |
| `cases/the-triggers.ts` | 7,092 | T4.2 ×2 |
| `cases/the-catalogue.ts` | 6,957 | T4.3, first half ×3 |
| `cases/a-word-an-event-names.ts` | 2,622 | T4.3, second half ×1 |
| `cases/an-events-rules.ts` | 16,189 | T4.4 ×4 |
| `cases/the-writer.ts` | 11,308 | T4.5 ×5 |
| `cases/a-send-that-fails.ts` | 15,196 | T4.6 ×7 |
| `cases/a-burst.ts` | 4,758 | T4.7 ×1 |
| `cases/delivery.ts` | 6,140 | T4.8 ×3 |
| `cases/nobody-but-the-owner.ts` | 12,161 | T4.9 ×3 |
| `cases/what-the-owner-can-still-do.ts` | 6,744 | §7 limits of the log ×3 |

**The ten items and the cases that carry them**

- **T4.1**
  - The log kept: an event resting on a row of each of the ten tables. UPDATE and DELETE (each also where no row matches), INSERT … ON CONFLICT DO UPDATE, MERGE's update and delete, and truncate cascade of events, of events with alerts (with and without cascade), and of each of the ten tables — each refused `23001` by `os.fn_keep`. `truncate os.events` alone is refused `0A000 … (Table "alerts" references "events".)` before the guard. Every row is read back.
  - The alert: DELETE and TRUNCATE refused `23001` by `fn_keep`; its `id` and `event_id` refused by `fn_fixed`; an update that changes nothing is taken.
  - `fn_keep` hung wrongly (`39P01` three ways, a direct call `0A000`), and hung rightly as the instrument.
- **T4.2**
  - The three triggers read whole, each `enabled A`; instrument: said again with `create or replace … when (false)` reads `WHEN (false) … enabled O`.
  - Under a replication role set aside: keys stop being checked, the guards still refuse; instrument: said again (`O`), the UPDATE is taken.
- **T4.3**
  - The comment begins with `vocabulary`; an ordinary table with one column, `slug`, its primary key; the one key onto it, `events_type_fkey`, is NO ACTION both ways.
  - Six words of the form taken, fourteen refused `23514`, one repeated refused `23505`, none refused `23502`.
  - Empty after a clean build and equal to its file `[]`.
  - Second instance: `chain up` → `FAILED reference/event_types.json … "events_type_fkey" …`, then `CHAIN_RED reference-failed applied=0`, exit 1; both words still there; the event read back.
- **T4.4**
  - Who, what, where, when: no type, a type that is no word; no actor, an actor that is no principal; a company no row holds; a client with no company, a client of another company; a time that is not finite; `look_failed`'s form; a number given without overriding (`428C9`).
  - The payload: 7 forms taken, 15 refused `23514`, none `23502`; instrument: the server's own count of 1,024 / 1,025 / 1,104 bytes (592 characters).
  - Alerts and removals: a second alert, an alert naming no event, an alert with no key or no event; the actor removed, and removed and written again, refused `23503 events_actor_id_fkey`; company, client and word refused at their keys; a word nobody names may leave.
  - The limit: the owner writes event number 1,000,000 under `overriding system value`, with a time and a `look_failed` of its choosing — taken.
- **T4.5**
  - Plain road: the number answered; the row as written; its time between two clock readings and after the transaction's start; the alert row; one look on `os:company:<key>`, none on `os:shared`.
  - Topics: no company → `os:shared`; a client's event → the company's topic, not the client's.
  - Each empty argument refused `22023` by name; six refused events leave no look; instrument: the plain one's look is read.
  - `fn_look` called alone: answers nothing and writes its row; five topics that are not of `os` are raised `22023`.
  - Limits: an event's time is its row's own; a door undone leaves a gap in the numbers.
- **T4.6**
  - Send policies dropped → `look_failed 42501`.
  - Day's partition detached → `23514`; control: the installer's own row is refused.
  - Platform table locked by another session → `55P03` within the bound, the session's `3s` reading `3s` after; a `100ms` caller waits the quarter second (the limit); then the plain road.
  - Not caught: a 100 ms statement timeout → `57014`, next statement `25P02`, commit answers `ROLLBACK`; the brand, the event and the look are all gone.
  - The actor's row held 1 s → the writer waits it out.
  - Row security off → the look lands; instrument: `os.broadcast` said directly in that session is refused `42501`.
  - UTC+14 and UTC−12 → the look lands in the UTC day's partition at UTC time.
- **T4.7:** 300 events, 300 numbers, 300 looks, every `look_failed` empty; RowExclusiveLock on `realtime.messages` and on the day's partition, read from inside the transaction and from another session.
- **T4.8**
  - On a company's topic he receives the look (payload: its id only); an anonymous client on the same topic gets `CHANNEL_ERROR` "may not read" and holds nothing.
  - On `os:shared` he receives the look.
  - After 300 in one commit, a later single look still arrives.
- **T4.9**
  - The sweep over every login role and `os_owner`: tables, columns, sequence, the three functions.
  - The four logins refused the tables, a write, the writer, the look and the guard, each `42501`.
  - Red apart: a grant made in a rolled-back transaction shows, then is gone; plus the source half (no grant anywhere; each file revokes PUBLIC).
- **T4.10:** one sender; one writer (also: no schema file seeds an event, an alert or a word); `fn_keep`'s first form in 0015 is byte-equal to its file.

**§7's limits and their cases**

| Limit | Case |
|---|---|
| What the owner can still do | §7 case 1 (switch off and on), T4.2 instruments; dropping the table or replacing the function: no case |
| Switched off and on in one transaction | §7 case 1 |
| Installer sets the replication role aside | T4.2 case 2 (T1.7 for `fn_fixed`) |
| A table made to inherit from the log | §7 case 2 |
| Column dropped or retyped, unlogged table, a superuser, a partitioned log | no case |
| TRUNCATE CASCADE held by no RESTRICT key | §7 case 3, and T4.1 case 1 |
| A principal an event names cannot be removed | T4.4 case 3 |
| A shorter caller waits the quarter second | T4.6 case 3 |
| A direct write by the owner (the limit T4 names "with its case") | T4.4 case 4 |
| An event's time; gaps in the numbers | T4.5 case 5 (and case 1) |
| One event, one send, one block | T4.7 (the subtransaction cost itself is not measured) |
| The service's own limit | T4.8 case 3 |
| `lock_timeout` bounds a wait, not a send's time | T4.6 case 4 |
| The alert has no column of its own | T4.5 case 1, T4.1 case 2 |
| The topic is the company's or the holding's | T4.5 cases 1–2 |
| Tests leave rows | said in the second test file and in `delivery.ts` |
| Added column free; row before its guard; compared as JSON | T1's |
| Install step writes no event; standing condition has no mark; a word's form; erasure | no case |

## §2 How each item went red

Each red trial edited only files in `tells/`, ran once, and was restored. All 19 files were byte-equal to the green record afterwards (sha256 diff empty).

- **First file, 8 failed / 13 passed** — exactly the targeted cases:
  - T4.1: `events_kept` switched off after the write. The log's statements were "accepted" or "accepted, but touched 0 rows"; DELETE got `23503 alerts_event_id_fkey`; the cascades were stopped only at `os.alerts`.
  - T4.2: a plain `enable` → `enabled O`. Under the replication role, after the trigger was said again, the UPDATE and DELETE were "accepted".
  - T4.3 (forms): the slug check dropped → all 14 refused forms were "accepted".
  - T4.3 (empty): a word written first → `[{slug:'red.trial'}]` instead of `[]`.
  - T4.4: the payload check dropped → the refused payloads were accepted.
  - T4.9: the sweep read after `grant select on os.alerts to os_reader`.
  - §7 limit: a plain `enable` → `expected 'O' to be 'A'`.
- **Second file, 5 failed / 17 passed** (T4.3's case moved last for this run only):
  - T4.3: `events_type_fkey` dropped → `CHAIN_GREEN applied=0 standing=15 functions=8 reference=4`, and the words were gone.
  - T4.5: `os.broadcast` replaced in the transaction → the look's payload carried `"by": "red trial"`.
  - T4.6: `fn_look`'s timezone reset → `realtime.messages_2026_12_15 at UTC false`.
  - T4.7: send policies dropped → no RowExclusiveLock was held.
  - T4.8: **this red is test-side.** The look was committed on another brand's topic → "did not receive "look" … within 3000 ms". I found no break of the database within a case's reach that leaves a look written but not delivered.
- **Without the bench, 4 failed / 4:** a scratch copy of `db/` with four planted defects, and `THE_ROOT` pointed at it:
  - `fn_event.sql` naming `os.broadcast(`;
  - `liveness_beat.sql` deleting from `os.alerts`;
  - `fn_keep.sql`'s errcode changed;
  - a grant on `fn_look`.

  Restored, and the copy removed.

## §3 Every test file's result (final runs)

- `tells/what-is-kept-on-a-fresh-instance.test.ts`: Test Files 1 passed (1), Tests **21 passed (21)**, 31.47 s.
- `tells/what-the-system-tells-on-a-fresh-instance.test.ts`: Test Files 1 passed (1), Tests **22 passed (22)**, 42.98 s. The slowest case is delivery on a company's topic, 5.8 s.
- `tells/without-the-bench.test.ts`: Test Files 1 passed (1), Tests **4 passed (4)**, 148 ms.

Earlier runs: the first file's first run was 20/21, red on my `55006` set-up, then fixed. The second file's first run was 22/22. The red-trial runs were 13/21, 17/22 and 0/4.

## §4 Still red, or not written

Nothing is red, and nothing of T4's ten items is unwritten. Nothing outside `tells/` needs to change for this work. The §7 limits without a case are listed in §1.

**Smell check on my own lines**
- *Fixed:* the brand/legal company/client set-up was duplicated in two case files and now lives in one fixture; four unclear names were renamed (`text`, `NONE`, `KEPT`, `party_`).
- *Kept, with reason:* `keysOf`, `namedWith`, `theKeepersText`, `hungAndTouched` and `committedByTheOwner` repeat shapes that already exist in locked files, where they are not exported or are local to a test. `the-rows.ts` also holds one session helper, the commit that both delivery and the word's case use.

## §5 Final checks

```
git status --porcelain -- db foundation
?? db/functions/fn_event.sql
?? db/functions/fn_fixed.sql
?? db/functions/fn_keep.sql
?? db/functions/fn_look.sql
?? db/reference/event_types.json
?? db/schema/0014-what-stands-fixed.sql
?? db/schema/0015-what-the-system-tells.sql
?? foundation/tests/fixed/
?? foundation/tests/tells/
foundation:instance status → INSTANCE_ABSENT
foundation:typecheck → exit 0
```

The seven chain files still carry the brief's SHA-256 values, and nothing in `fixed/` changed.

## §6 What I read

**Read whole:**
- The brief, `the-chain.md`, `SPEC.md`, the seven chain files, `TRIAL-2.md`, `R2-report.md`, `T1-report.md`, `codebase-design.md`.
- `broadcast.sql`; schema files `0005`, `0008`, `0009`, `0010`.
- All of `fixed/`.
- From `workers/`: `without-the-bench`, `the-owner-alone…`, `the-workers.ts`, `rows-a-case-commits.ts`, `the-root.ts`, and both `nobody-but-the-owner` cases.
- From `broadcast/`: both test files, `the-door.ts`, `delivery-subscriber.ts`, `delivery-scene.ts`, `delivery-listeners.ts`, `delivery-senders.ts`, `the-clients.ts`, `delivery-watch.ts`, and seven cases.
- From `shape/`: `the-owners-acts.ts`, `the-shape.ts`, `the-vocabularies.ts`.
- `roles/`: `the-run.ts`, `catalogue.ts`, `bench-command.ts`; `chain/`: `throwaway-database.ts`, `looking.ts`, `command.ts`; `separation/attempts-forms.ts`; `liveness/`: `the-callers.ts`, `the-table.ts`; `bench/ordered-steps.ts`; `snapshot/superuser.ts`.
- `vitest.config.ts`, the tests' `package.json`, `tsconfig.json`; `trial-2/raw/n6a.out` and `n6a-holder.out`.

**Read in part or searched:** `real-bench.ts` (exports, lines 40–100); `text-check.ts` (head); `the-runs.ts` (`expectTheChainSaid`); the separation text's `power` lines; schema files `0004`, `0011`–`0013` (tables and keys); `TRIAL.md` and `trial-1/raw/m4c12.out` (detach and lock holder); the bench package's exports; `lock/src` (the import rule).

**Not opened:** `fable-audit.md`, `blind/`, `ASTRA.raw`, the git history.

result: Piece 19's T4 test directory `foundation/tests/tells/` is written: 19 files covering all ten items, all green (21/21 and 22/22 on two fresh instances, 4/4 without the bench), every item seen red and green again, no instance left standing.
