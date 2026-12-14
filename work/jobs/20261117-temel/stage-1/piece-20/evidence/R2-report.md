<!-- Reading hand R2's report (Opus 5.5 at high, 2026-12-15), saved whole by the lead from the task's output. -->

# R2 report: what piece 20's contract has to be written against, measured in the files

The tree I read is at HEAD `f38940ee`. Nothing under `db/` or `foundation/` changed between `228545f8` and HEAD (`git diff --stat 228545f8 HEAD -- db foundation` printed nothing), and nothing there is uncommitted (`git status --porcelain -- db foundation` printed nothing). I changed no file. I ran no test, no bench and no database. My only scratch file is `/tmp/r2-p20/whichlock.py`, which maps a test file to the locks whose `protected` list names it.

---

## §0 What looked wrong or contradicts `the-chain.md`

1. **`the-chain.md` §3 line 135 says `os.fn_fixed(...)` is hung `after insert or update … for each row`.** Only three of the nine fn_fixed triggers are hung that way. The other six are `after update` only: `0014:77` principals, `:81` tools, `:85` books, `:89` model_makers, `:93` models, and `0015:76` alerts. The locked list `fixed/cases/always.ts:18-26` spells it the same way ("INSERT OR UPDATE where the table has an end"). The text should say: "after update, and also insert where it names an `end=`".
2. **The writer fixture's header overstates.** `tells/fixtures/the-writer.ts:4` says the signature change at piece 20 "moves this file alone". It doesn't. The six-argument signature is also spelled at:
   - `tells/cases/nobody-but-the-owner.ts:29`, `:141`, `:146`
   - `tells/without-the-bench.test.ts:173`, `:238`
   - outside `tells/`: `snapshot/fixtures/the-chains.ts:111-112`, `liveness/cases/every-door-in-the-house-form.ts:77`, `:123`, `auditor/fixtures/the-lists.ts:100`, and 32 lines of `real.snapshot.txt`

   SPEC §2 decision 16 (`piece-19/SPEC.md:212-216`) does name several of these.
3. **SPEC decision 16 speaks of "the grant fixture"; no such fixture exists.** The files in `tells/fixtures/` are `reading-a-function-file`, `the-keeper`, `the-looks`, `the-root`, `the-rows` and `the-writer`. The grant of fn_event sits in a case (`tells/cases/nobody-but-the-owner.ts:141`) and in a matcher's instrument (`tells/without-the-bench.test.ts:238`).
4. **A stale header in the fixture chain.** `snapshot/fixtures/chain/schema/9003-inside.sql:2` says "The real chain's 0001 and 0002 stand before it". Fifteen do: `snapshot/fixtures/the-chains.ts:3`, and 9003 sits at ledger 16.
5. **Two lists of the fixture's names disagree.** `BUILD.md:713` (§11) lists seven of them. `the-chain.md:343-345` and `workers/without-the-bench.test.ts:22` list eleven; BUILD leaves out `code`, `bytes` and `count_parts`.
6. **The events table comment** (`0015:59`, and the snapshot texts at `real:297`, `fixture:311`, `b:314`) says "a gap in its numbers is a door that was undone". SPEC §8 (`:558`) asks for "a gap is no removal and names no door". This is already known as piece 20's job.
7. Everything else I checked agrees with `the-chain.md`:
   - separation text 238 lines (`separation/cases/text-real.ts:133`)
   - outside text 26 lines (`outside/cases/the-build.ts:116`)
   - upgrade delivery `applied=8` (`principals/upgraded.test.ts:35`)
   - anchor `a32292c9…` (`upgrade/real/from.txt`)
   - `db/reference/event_types.json` = `[]`; `.gitkeep` present in `db/functions` and `db/reference`

---

## §1 The fixture chains' names

**How I mapped a file to its lock:** the union of the `protected` keys over `foundation/locks/piece-*.json`. A lock protects its own directories plus everything its tests import.

**What I searched for:** `\bos\.parts\b|\bparts_[a-z0-9_]+|\bcount_parts\b|"parts"|\bon parts\b|\btable parts\b|\bparts\.(id|code|qty|kind)\b`, across `foundation/tests` without `node_modules`. A plain-word search for `parts` also hit the English word in 15 files (`bench/*`, `roles/*`, `identity/*`, `auditor/cases/who-it-is.ts`, `tells/fixtures/reading-a-function-file.ts`, `workers/cases/the-tools.ts`, `broadcast/*`). Those are not the fixture's table and are left out below.

**Occurrences by name:** os.parts 235 · parts_touch 57 · parts_view 38 · count_parts 36 · parts_id_seq 23 · parts_read 11 · parts_pkey 7 · parts_kind_idx 7 · parts_write 6 · parts_qty_check 6 · parts_kind_fkey 6 · parts_size_check 3 · parts_code_idx 3 · `"parts"` 3 · parts_grade_idx 2.

| File (under `foundation/tests/`) | Occurrences / lines | Locks protecting it |
|---|---|---|
| outside/cases/the-build.ts | 14/11 | 6 |
| outside/cases/the-texts.ts | 2/1 | 6 |
| outside/expected/fixture.outside.txt | 1/1 | 6, 7 |
| outside/expected/further.outside.txt | 1/1 | 6, 7 |
| separation/cases/text-check-pure.ts (made-up lines, no database) | 5/5 | 7 |
| separation/cases/text-real.ts (made-up line) | 2/1 | 7 |
| snapshot/a-file-left-out.test.ts | 8/8 | 6 |
| snapshot/cases/owners-roles-structure.ts | 35/21 | 6 |
| snapshot/cases/routines-policies-grants.ts | 35/29 | 6 |
| snapshot/cases/the-audit-grants-publication-large-object.ts | 5/5 | 6 |
| snapshot/cases/the-audit-triggers-indexes-policies.ts | 24/14 | 6 |
| snapshot/expected/fixture.snapshot.txt | 87/69 | 6, 7, 8, 13, 18 |
| snapshot/fixtures/chain/functions/count_parts.sql | 3/3 | 6 |
| snapshot/fixtures/chain/functions/parts_touch.sql | 1/1 | 6 |
| snapshot/fixtures/chain/schema/9003-inside.sql | 21/15 | 6 |
| snapshot/fixtures/chain/schema/9004-outside.sql | 3/3 | 6 |
| snapshot/fixtures/the-chains.ts (`:127 LEFT_OUT_FUNCTION = "parts_touch.sql"`) | 1/1 | 6, 7, 8, 9, 10, 13, 15, 16, 17, 18, 19 |
| snapshot/without-the-bench.test.ts (`:258`) | 2/1 | 6 |
| upgrade/cases/after-c5.ts | 16/15 | 6 |
| upgrade/cases/the-texts.ts | 18/10 | 6 |
| upgrade/clean.test.ts | 4/4 | 6 |
| upgrade/expected/a.rows.txt | 6/6 | 6, 7 |
| upgrade/expected/b.rows.txt | 6/6 | 6, 7 |
| upgrade/expected/b.snapshot.txt | 94/73 | 6, 7 |
| upgrade/fixtures/chain-b/functions/count_parts.sql | 3/3 | 6 |
| upgrade/fixtures/chain-b/schema/9005-grade-size-notes.sql | 11/9 | 6 |
| upgrade/fixtures/rows.sql | 6/6 | 6, 7, 8, 13, 15, 18 |
| upgrade/fixtures/the-roots.ts | 4/2 | 6, 7, 8, 13, 15, 18 |
| upgrade/fixtures/variants/9005-not-null-no-default.sql | 6/6 | 6 |
| upgrade/fixtures/variants/9006-rows-decide.sql | 7/6 | 6 |
| upgrade/upgraded.test.ts | 5/5 | 6 |
| workers/without-the-bench.test.ts (`:22` the list, `:68` a title) | 7/2 | 18 |
| **Total: 32 files** | **443 / 343 lines** | |

**What the fixture makes.** `9003-inside.sql:5-41` makes, inside `os`:
- the table `parts`, with identity (so `parts_id_seq`) and `parts_pkey`
- `parts_qty_check`, `parts_kind_fkey`, the index `parts_kind_idx`
- the trigger `parts_touch` and its function
- the policies `parts_read` and `parts_write`
- the view `parts_view`, the sequence `ticket_seq`, the enum `mood`, the domain `code`, the collation `bytes`

`9005:14-15` adds `parts_size_check` and `parts_code_idx`; `9006-rows-decide.sql:11` adds `parts_grade_idx`. The function files are `count_parts.sql` (twice) and `next_ticket.sql`, and chain B's `9005:17` makes `os.notes`.

**Collisions with piece 20's names.** The fixture chain is the 15 real schema files followed by 9003/9004 (`the-chains.ts:164-166`), so a real file runs first.
- **A real `os.parts` collides.** 9003's `create table os.parts` would then fail. So would its derived names in the same namespace: `parts_pkey` (an index), `parts_id_seq` if the real table uses identity, and any real index named `parts_kind_idx`, `parts_code_idx` or `parts_grade_idx`. Check and foreign-key constraint names are per table and do not collide.
- **`jobs`, `part_dependencies`, a `job_statuses`-like name and any `part_…` name** collide with nothing. No fixture name starts `part_`; they all start `parts_`.
- **Names that collide only if piece 20 happened to use them:**
  - `kinds` or `notes` (relations)
  - `mood` or `code` (types; every table also makes a row type of its own name)
  - `parts_view` (relation)
  - `ticket_seq` (sequence)
  - `next_ticket`, `parts_touch`, `count_parts` (functions)
  - `bytes`, which is a collation and only collides with a collation
- **No locked guard catches a new real file taking a fixture name.** `workers/without-the-bench.test.ts:69-76` checks only `0012` and `0013` (`SCHEMA_FILES`, `:10`).

**Hashes that move if a fixture file's bytes change** (sha256 searched across the tests):
- 9003 → `fixture.snapshot.txt`, `b.snapshot.txt`
- 9004 → those two, plus `snapshot/a-file-left-out.test.ts:55`
- 9005 → `upgrade/cases/the-texts.ts:37`, `b.snapshot.txt`
- 9006 → `upgrade/fixtures/the-roots.ts:40`

**What a rename costs:**
- **Table only.** Rename `os.parts` and let the derived `parts_pkey` and `parts_id_seq` follow, plus the server's `"parts"` messages: 25 files, 242 lines. Locks 6, 7, 8, 13, 15 and 18 are made again (union of their `protected`).
- **Every `parts_*` name too.** 32 files, 343 lines. `the-chains.ts:127` then also moves locks 9, 10, 16, 17 and 19: 11 locks in all.
- **Either way:** the two `9003`/`9005` hashes, the re-sorted byte-ordered texts, and the spelled order at `upgrade/cases/the-texts.ts:74-75` (`"row os.parts"` ×5 before `"row os.principals"`).

---

## §2 What a new schema file, new function files and a new vocabulary move

The T2-report lists 56 files under 11 locks at piece 19 (§1, `:63-121`). Below is the measured skeleton for piece 20. "Real" means the real chain. "Stays" means a root at an earlier file, or a model.

**The real chain's lists and constants**

| File:line | Today | Lock(s) |
|---|---|---|
| snapshot/fixtures/the-chains.ts:43-59 `REAL_SCHEMA_FILES` | 15 names | 6–10, 13, 15–19 |
| the-chains.ts:66 `REAL_REFERENCE_FILES` | 4 names | same |
| the-chains.ts:73 `REAL_FUNCTION_FILES` | fn_actor, fn_fixed, fn_is_ceo, fn_keep | same |
| the-chains.ts:111-114 `THE_WRITER_DOOR(_IDENTIFIED)`, `THE_LOOK_DOOR…` | six-argument fn_event | same |
| the-chains.ts:3, 9-28, 42, 160 | titles saying "fifteen" / "four" | same |
| snapshot/fixtures/changes.ts:37 `dropTheRealChainsDoors` | broadcast, liveness_beat, fn_event, fn_look | 6–10, 13, 15–19 |
| liveness/cases/every-door-in-the-house-form.ts:74-83 and :120-144 | 8 functions / 8 + 15 planted, sorted by bytes | 8 |
| separation/cases/text-definer.ts:39, :47, :52 | `14` SECURITY DEFINER routines; four held by name | 7 |
| separation/cases/text-real.ts:133 | `238` (moves only if the separation text moves) | 7 |
| auditor/fixtures/the-lists.ts:37-85 `RELATIONS` | 40 (os: 27 tables, 1 view, 1 sequence) | 13 |
| the-lists.ts:93-111 `FUNCTIONS` | 13; `:100` fn_event's arguments | 13 |
| the-lists.ts:155 | "forty-three" shared dependencies | 13 |
| auditor/fixtures/the-writes.ts:58 `REACHING_THE_LOG` | 10 tables | 13 |
| the-writes.ts:61-64 `KEPT_FROM_ITS_OWNER` | events, alerts, the 10 | 13 |
| the-writes.ts:120-130 `ITS_OWN_ANSWER` | `:122` fn_event's `22023` answer; one entry per function | 13 |
| auditor/fixtures/the-rows.ts:44-69, 71ff | the plant: one row in every table; event, alert, the word `aud.planted` | 13 |

**Spelled chain verdicts (`applied=` / `standing=` / `functions=` / `reference=`)**

| File:line | Today |
|---|---|
| snapshot/cases/clean.ts:72-73 | 15/15/8/4 |
| snapshot/cases/the-fixture.ts:63 | 2/17/7/5 |
| snapshot/cases/routines-policies-grants.ts:80 | 0/17/7/5 |
| snapshot/cases/the-vocabulary-extension-outside.ts:13 | 0/17/7/5 |
| snapshot/a-file-left-out.test.ts:48, :82, :89 | 16/16/7/5 · 0/17/7/4 · 0/17/7/5 |
| upgrade/clean.test.ts:58-59, :71-72 | 18/18/7/5 · 1/19/7/5 |
| upgrade/upgraded.test.ts:87, :138, :146 | 17/17/7/5 · 1/18 · 1/19 |
| outside/cases/the-build.ts:111, :133, :148, :153 | 13/15/8/4 · 2/17/7/5 · 1/18 · 1/19 |
| outside/cases/the-third-file-on-shapes.ts:148 | 13/15/8/4 |
| outside/cases/pinned-limits.ts:49 | 1/20/7/5 |
| separation/cases/text-clean.ts:16-17 | 15/15/8/4 |
| liveness/on-a-fresh-instance.test.ts:71-72 | 15/15/8/4 |
| liveness/cases/the-chain-again.ts:33, 53, 66, 75, 86 | 0/15/8/4 |
| principals/upgraded.test.ts:35 `THE_UPGRADE` | 8/15/8/4 (files after the anchor's seven) |
| principals/cases/the-chain-again.ts:20 | 0/15/8/4 |
| principals/on-a-fresh-instance.test.ts:71-72 | 15/15/8/4 |
| clock/on-a-platform-closed-to-public.test.ts:131, :135 | 10/15/8/4 |
| identity/the-ninth-file-on-a-fresh-instance.test.ts:123, :125 | 6/15/8/4 |
| bench/the-ceo-step-proves-what-it-binds.test.ts:96, 98, 102, 120 | 7/15/8/4 · 0/15/8/4 |
| shape/cases/the-vocabularies.ts:25 | 0/15/8/4 |
| shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts:64-65 | 15/15/8/4 |
| workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts:61-62 | 15/15/8/4 |
| workers/fixtures/the-rows-that-stand.ts:84 `DELIVERED` | 4/15/8/4 |

Many "on a fresh instance" files match `/^CHAIN_GREEN applied=(\d+) standing=\1 /` and do not move. Examples: `fixed/…:55`, `tells/…:53`, `:67`, `shape/…:50`, `broadcast/…:59`.

**Stays** (earlier roots or models):
- `principals/upgraded.test.ts:52` (7/7/2/0)
- `bench/the-ceo-step-proves-what-it-binds.test.ts:76`, `:78` (8/8/3/0)
- `identity/…:108-110`, `clock/…:117-120`
- `workers/fixtures/the-rows-that-stand.ts:82`, `:86`, `:90`
- `separation/cases/the-third-file.ts`, `outside/cases/the-third-file*.ts` (applied=2 roots)
- `bench-command/fixtures/the-run.ts:222-241` and `the-ways.ts:31-43` (model counts 656/24/234)

**Snapshot texts and their line counts**
- `snapshot/expected/real.snapshot.txt`: 1443 lines. `fixture.snapshot.txt`: 1476. `upgrade/expected/b.snapshot.txt`: 1492.
- `workers/fixtures/the-rows-that-stand.ts:92`: `EQUAL_TODAY = "SNAPSHOT_EQUAL lines=1443"`.
- **Every vocabulary row is a line of all three texts**, so each first word of `event_types` adds a `row` line to each. `event_types_slug_check` is at `real:392`, `fixture:409`, `b:412`; the events comment is at `real:297`, `fixture:311`, `b:314`.

**Ledger positions and file lists**
- `snapshot/without-the-bench.test.ts:237` ("ledger 10 to ledger 15") and `:249` ("…17")
- `:258` and `upgrade/cases/the-texts.ts:111`: the fixture's function-file lists, 7 names
- `:262` and `the-texts.ts:112`: reference lists, 5 names
- `a-file-left-out.test.ts:55`: ledger 17 for 9004
- `upgrade/cases/the-texts.ts:37` (ledger 18) and `:95`
- `upgrade/fixtures/the-roots.ts:40` (ledger 19)
- `workers/the-rows-that-stand-without-the-bench.test.ts:81-84` ("ledger 12…15")

**The rows' texts.** These move only if a new table has an identity sequence or seeds rows:
- `upgrade/expected/a.rows.txt:17-19`, `b.rows.txt:18-20`
- `principals/expected/real.clean.rows.txt:12`, `real.upgraded.rows.txt:12`, `real.upgrade.difference.txt:7`
- `principals/cases/the-rows-after-a-clean-build.ts:19`
- `principals/upgraded.test.ts:88` (kinds)
- `upgrade/clean.test.ts:39-41`
- `upgrade/cases/after-c5.ts:73-75`, `:129` (`ROWS_KEPT rows=23 sequences=3`)
- `upgrade/upgraded.test.ts:118, 132, 141, 142` (`expectKept(…, 15, 3)`)
- `liveness/cases/the-chain-again.ts:53`, `:69` (`sequences=1`)
- `principals/cases/the-chain-again.ts:26`, `:37` (`sequences=1`)
- `workers/the-change-over-rows-that-stand-on-a-fresh-instance.test.ts:51`

With uuid keys and no seeded rows, none of these move.

**Other places that spell the set**
- `outside/cases/the-third-file-on-shapes.ts:157-160`: the set of changed routines.
- `outside/cases/the-build.ts:110`: the "eight functions" title.
- Titles saying "fifteen", "eight", "four": 25 lines in `.ts` files; the grep is in my run.

**Locks to make again** if only these move: the 11 of piece 19, namely 1, 6, 7, 8, 9 (through `the-chains.ts`/`changes.ts`), 10, 13, 15, 16, 17, 18, plus 19.

---

## §3 `tells/` and `fixed/` (lock `piece-19`)

**(a) The writer's signature gains a job (later a part)**
- `tells/fixtures/the-writer.ts:18-21`: the call, six parameters.
- `:12` the `Told` type, and `:39-48` `asWritten`, the event's row spelled whole.
- `tells/cases/nobody-but-the-owner.ts:29` (`THE_THREE_DOORS`), `:141` (grant), `:146` (expected sweep line).
- `tells/without-the-bench.test.ts:173`: the revoke line, which must equal the `fn_event.sql` text.
- `tells/without-the-bench.test.ts:238`: the matcher's instrument.

**(b) Events gain columns; two keys go to RESTRICT** — these read an event's row whole:
- `asWritten` (above), used at `a-send-that-fails.ts:38`, `:180-181`, `the-writer.ts:35`, `:52`, `:56`, `:116`, `a-word-an-event-names.ts:29`, `a-failed-send-committed.ts:34`, `a-stand-in-sender.ts:79`, `:95`
- `tells/cases/the-triggers.ts:68`: a row spelled with exactly these columns
- `tells/cases/an-events-rules.ts:186`: `{ ...itsOwn, payload, company_id, client_id }`

`the-log-kept.ts:74`/`:95` compare a row read before and after, so they need no change.

The keys are named at `an-events-rules.ts:165` (`23503 events_company_id_fkey`) and `:166` (`23503 events_client_fkey`). Today `events_company_id_fkey` is the server's automatic name (`0015:42`). A RESTRICT rewrite must keep both names. The snapshot lines that move: `real:395-396`, `fixture:412-413`, `b:415-416`.

**(c) The catalogue gets its first words**
- `tells/cases/the-catalogue.ts:85-89`: "after a clean build the catalogue is empty"; `expect(theFile).toEqual([])`. SPEC decision 16 moves this to a root at file 15.
- `tells/cases/the-catalogue.ts:40`: `TAKEN` = `job.started`, `run.part_done`, `job.step2`, `job2.done_3`, `a.b`, `delivery.look.sent`, each inserted as "taken". `:75` expects `job.started` again to be refused `23505`. **A real word equal to any of these makes the "taken" act fail `23505` on a clean build.**
- `tells/cases/a-word-an-event-names.ts:22`: the title says "whose event_types.json holds no word". `:17` the expected `FAILED` line, `:28` the table expected to hold only the test's two words.
- The test words are `t4.happened` and `t4.never_named` (`tells/fixtures/the-rows.ts:23`, `:26`), plus `t4.unused`, `t4.read` and `t4.no_such_word`; the auditor's is `aud.planted` (`auditor/fixtures/the-rows.ts:68`).

**Trigger and key lists, and keys onto guarded tables**
- `tells/cases/the-triggers.ts:18-22`: the three triggers, read on event_types, events and alerts only (`:31`). A new trigger on `os.events` would show here.
- `fixed/cases/always.ts:18-27`: eight triggers, read only on the eight tables (`:36`). New tables do not reach it.
- `fixed/cases/a-removal.ts:25-31` (`THE_SIX`, by name) and `:35-42`.
- **`fixed/cases/a-removal.ts:51-54` and `:162`** read *every* foreign key in the database onto a table carrying `os.fn_fixed()`, and expect all of them to be `r` (RESTRICT). Any new key onto principals, tools or books, or onto a new table that gets fn_fixed, that is not RESTRICT turns this red.
- `tells/cases/the-catalogue.ts:63`: the exact list of keys onto `event_types`, `["os.events events_type_fkey on update a on delete a"]`.
- `tells/cases/the-log-kept.ts:24`: `REACHING_THE_LOG`, the same ten as the auditor's, spelled by hand. `:25-35` builds an event that rests on a row of each of those ten.

---

## §4 The tables a job and a part will point at

| Table | Primary key | Unique keys | Carries `os.fn_fixed`? |
|---|---|---|---|
| os.companies | `id` (0010:16) | `slug` (:17); `companies_id_kind_key (id, kind)` (:22); partial `companies_one_root` (:30, cannot be referenced) | no |
| os.clients | `id` (0010:90) | `clients_company_id_key (company_id, id)` (:94) | no |
| os.job_types | `id` (0013:16) | `slug` (:17) | no |
| os.books | `id` (0013:30) | `books_job_type_version_key (job_type_id, version)` (:35); `books_id_job_type_key (id, job_type_id)` (:36); `books_path_key (path)` (:37) | **yes**, 0014:85, `after update`: id, job_type_id, version, path, hash |
| os.seat_roles | `id` (0012:36) | `slug` (:37); `seat_roles_id_wall_key (id, wall)` (:41) | no |
| os.agents | `id` (0012:65) | `slug` (:66); `agents_id_seat_role_key (id, seat_role_id)` (:71) | no |
| os.principals | `id` (0008:12) | `login` (:14); `sign_in` (:15); partial `principals_one_ceo` (:27, cannot be referenced); `principals_agent_id_key (agent_id)` (0012:81) | **yes**, 0014:77, `after update`: id, kind, login, agent_id |
| os.departments | `id` (0012:14) | `slug` (:15) | no |
| os.tools | `id` (0012:26) | `slug` (:27); `tools_id_reach_key (id, reach)` (:29) | **yes**, 0014:81, `after update`: id, slug |

**ON DELETE RESTRICT is required** on any key onto books, principals or tools; `fixed/cases/a-removal.ts:162` enforces it. Today's events keys are `actor_id` RESTRICT (0015:41), `company_id` NO ACTION (:42), `events_client_fkey` NO ACTION (:46) and `type` NO ACTION (:40).

**The shape of table the probes already assume:**
- **A job** (`workers/cases/what-a-job-will-point-at.ts:25-29`):
  - `job_type_id uuid` (may be empty) and `book_id uuid`
  - `<name>_job_type_fkey` onto `job_types (id)`, NO ACTION
  - `<name>_fkey (book_id, job_type_id)` onto `books (id, job_type_id) ON DELETE RESTRICT`
  - the check `<name>_book_needs_a_type_check: book_id is null or job_type_id is not null`
  - no company or client columns in this probe

  The same `aJobsTable` is reused by `fixed/cases/the-constraint-speaks-first.ts:67` and `workers/cases/what-stays-open-once-written.ts`. The file is protected by locks 18 and 19.
- **A part** (`workers/cases/what-a-part-will-point-at.ts:20-22`): `seat_role_id uuid not null` with its own key onto `seat_roles (id)`, and `(agent_id, seat_role_id)` onto `agents (id, seat_role_id)`, both NO ACTION.
- **A company and client** (`shape/cases/what-later-tables-will-point-at.ts:26-31`):
  - `company_id not null` with its own key onto `companies (id)`
  - `(company_id, client_id)` onto `clients (company_id, id)`, the client allowed to be empty; this is MATCH SIMPLE, with the `:37-46` case showing why the own key is needed
  - keys onto `channel_uses (company_id, id)` and `contact_authorities (id, relationship_id)` said ON DELETE RESTRICT (`:81`, `:107`)
- `BUILD.md:719` and `:721` give piece 20 three things to settle: MATCH SIMPLE does not hold "an absent client matches nothing" for rows hanging from a job; the job's check and the `books (id, job_type_id)` key; and the part's key onto `agents (id, seat_role_id)` plus its own key onto seat_roles.

---

## §5 The house's form for a door a login may call

**Where grants are written today**
- **In function files:**
  - `fn_actor.sql:44` → os_engine, os_executor, os_intake
  - `liveness_beat.sql:21` → the same three
  - `fn_is_ceo.sql:12` → authenticated
  - every file revokes PUBLIC (`fn_event.sql:40`, `fn_look.sql:36`, `fn_fixed.sql:61`, `fn_keep.sql:22`, `broadcast.sql:30`)
- **In schema files:** `0009:22-23` (fn_is_ceo's first form), `0014:62`, `0015:28` (revokes only).
- **Schema USAGE on os:** `0004:34` gives it to os_engine, os_executor and os_intake; `0009:16` to authenticated. **os_reader has no USAGE on os**, which `principals/cases/the-door-answers-the-caller.ts:68` shows as a refusal at the schema.
- **The functions pass takes back** every EXECUTE except the owner's before it applies each file (`the-chain.md:151-156`).

**How the tests hold a grant**
- **Snapshot:** `real.snapshot.txt:871-885`, one `grant function … to <role>` line per grantee, os_owner included.
- **Separation text:** a grant to a role outside the chain appears there. `real.separation.txt:100` is the grant to authenticated and `:11` its `definer` line. A grant to a chain login does not appear (fn_actor's grant to os_engine is absent).
- **Who may call:** `liveness/cases/who-may-call.ts:29-30` and `principals/cases/the-door-answers-the-caller.ts:38-40` (`has_function_privilege` per role).
- **His other doors over HTTP:** `identity/cases/nothing-else-of-os.ts:17-21` spells the three other doors he is refused at; its relations check reads the catalogue (`:24-30`).

**`os.fn_actor()`** (`db/functions/fn_actor.sql:20-42`, `language sql stable security definer`)
- If `session_user` is `authenticator` or `supabase_admin`: the human principal whose `sign_in` equals `request.jwt.claims ->> 'sub'`. This holds only when the current role is `authenticated`, the setting is JSON, the claim's role is `authenticated`, and `sub` is a valid uuid. Otherwise it answers NULL.
- On any other session: the principal whose `login = session_user`.
- Seeded keys (`0008:29-34`): os_engine `…0011`, os_executor `…0012`, os_intake `…0013`, os_reader `…0014`. os_reader cannot call it: no USAGE, no EXECUTE.
- The installer (`postgres`) has no row, so NULL.
- His sign-in answers the CEO row `…0001` once `foundation:instance ceo` binds it.
- `the-chain.md:169-172`: a door tests the actor `is null` and raises.

**What the house-form case checks** (`liveness/cases/every-door-in-the-house-form.ts:18-61`), for every function in `os`:
- SECURITY DEFINER
- `proconfig` search_path exactly `search_path=pg_catalog, pg_temp`
- no EXECUTE for PUBLIC (a NULL ACL counts as PUBLIC)
- no grant option
- where a login (not a superuser) holds EXECUTE: no pseudo-type, no `reg*`, no `refcursor` argument, with domains and arrays unwrapped to their base

The expected lists are `:74-83` and `:120-144`, sorted by bytes. A `job_transition` would sort after `os.fn_look(text)` and before `os.liveness_beat()`. A `part_transition` would sort after `liveness_beat` and before `os.planted_*`.

**Precedent for a signature change**
- **None in the real chain.** `grep 'drop function'` over `db/` returns nothing.
- **One in a fixture chain:** `upgrade/fixtures/chain-b/schema/9005-grade-size-notes.sql:19-22` says `drop function if exists os.next_ticket(text, double precision)` and makes a first form; `chain-b/functions/next_ticket.sql` is the new file. What it moved:
  - the four `next_ticket` lines each in `b.snapshot.txt` and `fixture.snapshot.txt`
  - `upgrade/cases/the-texts.ts:91` (A_ONLY/B_ONLY lists)
- **Without the drop**, the pass ends `second-signature` (`passes/cases/functions-manifest.ts:27-34`).
- **A `begin atomic` body is refused** as a function file (`passes/function-files-hold-their-function.test.ts:111`).

---

## §6 Can `fn_fixed` or `fn_keep` make a status column "refuse any other write"?

**`os.fn_fixed()`** (`db/functions/fn_fixed.sql:15-60`)
- Arguments are column names. A name prefixed `end=` marks a row's end.
- It refuses unless hung as an AFTER, per-row trigger on INSERT or UPDATE with at least one argument (`39P01`, `:25-28`). A named column missing from the row fails `42703` (`:37-40`).
- **Plain column:** on UPDATE, refused `23001` if old and new differ as JSON (`:42-45`). On INSERT nothing is checked.
- **`end=` column:**
  - once non-null, it cannot change or be cleared (`:47-50`)
  - when first written, on insert or update, it must not be later than `clock_timestamp()` (`:51-55`)

**`os.fn_keep()`** (`fn_keep.sql:10-21`)
- It refuses unless hung BEFORE, per statement, on UPDATE, DELETE or TRUNCATE (`39P01`).
- Otherwise it always raises `23001`. It takes no arguments and has no conditions.

**The fact:** both are SECURITY DEFINER and run identically for every caller. Neither reads the session, the calling function or any setting, and neither takes an argument that could tell a door's statement from any other statement by the owner. A door runs as os_owner (`the-chain.md:203`), and the owner holds every privilege on its tables (`SPEC.md:52-54`). So, as written:
- fn_fixed on a status column freezes it after insert for everyone, doors included;
- fn_keep refuses the whole UPDATE for everyone;

and neither can hold "this column changes only inside a transition door".

---

## §7 What a bench run costs

**Whole-check timings**

| Run | Start → end | Minutes | Outcome |
|---|---|---|---|
| 17 locks made (`verdict.log:1-18`, `verdict-3.log:1-18`) | 17:41:54→17:42:51; 22:09:15→22:10:12 | ≈1 | each about 3 s |
| Red checks at the tests' commit (`verdict.log:20-22`) | piece-19 / -17 / -6 | 1.65 / 1.63 / 3.5 | LOCK_RED |
| `--only proof` (`verdict.log:23`) | | 1.2 | `BENCH_PROOF_GREEN … steps=24 seconds=72` |
| verify --all, 1st (`verdict.log:26-27`) | 17:50:57→18:34:22 | 43.4 | `LOCKS_RED pieces=17 red=1` |
| verify --all, 2nd (`verdict-2.log:5-6`) | 18:36:03→19:19:10 | 43.1 | `LOCKS_GREEN pieces=17` |
| battery `foundation:test` (`verdict-2.log:7`) | 19:19:10→20:01:22 | 42.2 | 3750/3750 |
| tools:test (`verdict-2.log:9`, `verdict-3.log:25`) | | 8.0 ×2 | 990/990 |
| verify --all, 3rd (`verdict-3.log:22-23`) | 22:10:17→22:53:07 | 42.8 | `LOCKS_GREEN pieces=17` |
| Whole verdict script, rounds 1 / 2 / 3 | | 52.5 / 93.4 / 51.9 | |

The T2-report §3 times add up to 2552.9 s, about 42.5 minutes, for 135 files and 3,750 cases. That is consistent with files running one after another.

**Per lock.** Cases and protected files come from the lock JSONs; test-file counts from each lock's `cases[].file`; seconds are the T2 per-file times summed by directory.

| Lock | Directories | Test files | Cases | Protected | Seconds (T2) |
|---|---|---|---|---|---|
| piece-1 | bench | 22 | 316 | 89 | 517 |
| piece-2 | lock | 17 | 300 | 45 | 206 |
| piece-3 | chain | 4 | 138 | 61 | 65 |
| piece-4 | passes | 4 | 251 | 81 | 63 |
| piece-5 | roles | 2 | 55 | 74 | 48 |
| piece-6 | outside, snapshot, upgrade | 11 | 464 | 131 | 312 |
| piece-7 | separation | 4 | 179 | 118 | 131 |
| piece-8 | liveness | 1 | 32 | 92 | 34 |
| piece-9 | broadcast | 3 | 78 | 105 | 122 |
| piece-10 | clock | 2 | 32 | 82 | 76 |
| piece-11 | additions | 17 | 242 | 43 | 10 |
| piece-13 | auditor, bench-command | 24 | 1302 | 156 | 331 |
| piece-15 | principals | 2 | 29 | 104 | 66 |
| piece-16 | identity | 4 | 67 | 103 | 131 |
| piece-17 | shape | 4 | 79 | 108 | 98 |
| piece-18 | workers | 9 | 114 | 134 | 237 |
| piece-19 | fixed, tells | 5 | 78 | 144 | 107 (before the fix round) |

**The slowest test files** (T2 §3; seconds and cases):
- `bench/planted-on-the-make` 123.1 s, 4 cases
- `outside/on-a-fresh-instance` 106.2 s, 28
- `broadcast/delivery-on-a-fresh-instance` 80.5 s, 23
- `bench-command/the-proof-on-a-real-instance` 73.0 s, 2
- `bench-command/the-guard-on-a-real-instance` 71.3 s, 2
- `bench/the-ceo-step` 70.4 s, 18
- `chain/on-the-bench` 63.6 s, 76
- `bench-command/a-failed-proof-on-a-real-instance` 63.3 s, 3
- `passes/on-the-bench` 62.5 s, 125
- `separation/the-text-on-a-fresh-instance` 62.1 s, 45
- `identity/the-topic` 61.3 s, 9
- `snapshot/on-a-fresh-instance` 55.8 s, 68
- `auditor/on-a-fresh-instance` 47.2 s, 698

---

## §8 Traps

1. **The fixture table collides with a real one.** A real `os.parts` makes 9003's `create table os.parts` fail on every fixture-chain road: snapshot, upgrade, outside, and every test that imports `the-chains.ts`. BUILD §11 (`:713`) says to rename it in the tests' commit. No test catches a new real file taking a fixture name (§1).
2. **A rename re-sorts the hand-written texts.** `upgrade/cases/the-texts.ts:74-75` spells the order of the rows' kinds. The hashes of 9003 and 9005 also move.
3. **Identity keys cost far more than uuid keys.** An identity column on jobs or parts adds a `sequence-position` line in about 10 locked places across locks 6, 8, 15 and 18 (§2), and an `S` relation to the auditor's lists. uuid keys move none of these.
4. **New doors must be dropped or carried by the fixture chains.** A door no schema object rests on joins `dropTheRealChainsDoors` (`changes.ts:37`). A function a trigger rests on, such as a status guard, cannot be dropped (`2BP01`) and must join `REAL_FUNCTION_FILES`. Both files are protected by 11 locks.
5. **fn_event's signature changes only by a schema file.** It must say `drop function if exists os.fn_event(text,uuid,uuid,uuid,jsonb,boolean)`. On a clean build fn_event does not yet exist while schema files run. Without the drop the pass ends `second-signature`.
6. **The "one writer, one sender" reading** (`tells/without-the-bench.test.ts:178-217`) constrains every function and schema file:
   - no function file may contain PL/pgSQL `execute`, `format(`, `query_to_xml(`, `ts_stat(` or `U&"`, so no `format(` for messages
   - only `fn_event.sql` may write into `os.events` or `os.alerts`
   - no function file may write into `os.event_types`
   - no schema file may write into any of the three: no seeded or backfilled events
   - only `fn_look.sql` may call `os.broadcast(`
7. **The catalogue's test words collide.** `the-catalogue.ts:40` uses `job.started`, `run.part_done` and others; a real word equal to one fails a "taken" act with `23505`.
8. **Key names must survive the RESTRICT rewrite.** `events_company_id_fkey` and `events_client_fkey` are spelled in `an-events-rules.ts:165-166`.
9. **Every key onto an fn_fixed table must be RESTRICT** (`a-removal.ts:162`). That covers books, principals and tools, and jobs or parts if they get fn_fixed.
10. **`create or replace trigger` comes back `enabled O`.** Say `enable always` again.
11. **fn_fixed checks no plain column on INSERT,** and `end=` is a reserved prefix that no column name may start with.
12. **The tables whose cascade reaches the log are spelled by hand** in two places (`tells/cases/the-log-kept.ts:24`, `auditor/fixtures/the-writes.ts:58`). With events keyed onto jobs, a `truncate … cascade` of jobs, job_types, books and parts (and anything that reaches them) reaches the log.
13. **The auditor's plant** must put a row in every new table and take it out again. A status guard can refuse that take-out.
14. **The CEO's row stops being removable.** A locked case removes and puts back his row (`principals/cases/the-chain-again.ts:43`). Once an event or job naming him stands on the same instance, RESTRICT refuses it (SPEC §7 `:500-501`).
15. **What a grant costs depends on whom it goes to.**
    - A door a login may call is checked for argument types (the house form).
    - Granting to os_reader also needs USAGE on os, a new schema grant, which changes `the-chain.md` §4.
    - Granting to `authenticated` adds two separation lines, which moves `text-definer.ts:53` (named list `[THE_CEO_DOOR]`), `text-real.ts:133` (238) and the premise of `identity/cases/nothing-else-of-os.ts`.
    - `text-definer.ts:47` counts every definer routine (14).
16. **The auditor spells each function's answer to a NULL call** (`the-writes.ts:120-130`). A new door needs its own entry.
17. **A schema-file statement that names `os.events` after a write verb is read as a write.** The matcher (`reading-a-function-file.ts:182-191`) treats `update <relation>` that way. `alter table os.events …` is not caught.
18. **The fixture's ledger positions move** by one for each new real schema file: 16, 17, 18 and 19 are spelled at `a-file-left-out.test.ts:55`, `the-texts.ts:37` and `the-roots.ts:40`.

---

## §9 What I read

**Whole:**
- the brief; `foundation/contracts/the-chain.md`; `piece-19/evidence/T2-report.md`
- `db/schema/0015-what-the-system-tells.sql`
- all of `db/functions/` except `broadcast.sql`: `fn_actor`, `fn_is_ceo`, `liveness_beat`, `fn_fixed`, `fn_keep`, `fn_event`, `fn_look`
- `snapshot/fixtures/the-chains.ts`, `snapshot/fixtures/changes.ts`
- the fixture files 9003, 9004, chain-b 9005, `count_parts.sql`, `next_ticket.sql` (both), `parts_touch.sql`
- `workers/without-the-bench.test.ts`, `workers/cases/what-a-job-will-point-at.ts`, `shape/cases/what-later-tables-will-point-at.ts`
- `tells/fixtures/the-writer.ts`, `liveness/cases/every-door-in-the-house-form.ts`
- `verdict.log`, `verdict-2.log`, `verdict-3.log`, `verdict-run-3.sh`

**In part:**
- `piece-19/SPEC.md` §2 (`:38-245`, decisions 7, 10, 16, 17 included) and `:349-691` (§5–§11)
- `BUILD.md` `:360-419` (piece 19's Done note, §6 piece 20) and `:697-744` (§11)
- `db/schema/0014` `:1-14`, `:63-113`; `0012` `:13-90`; `0013` `:1-60`; `0008` `:11-35`; `0010` `:15-30`, `:89-110`
- `workers/cases/what-a-part-will-point-at.ts:1-40`, `what-stays-open-once-written.ts:1-40`
- `fixed/cases/the-constraint-speaks-first.ts:55-80`, `fixed/cases/a-removal.ts:33-62` and `:155-171`, `fixed/cases/always.ts:1-52`
- `tells/cases/the-triggers.ts:1-75`, `the-catalogue.ts:20-100`, `nobody-but-the-owner.ts:20-60` and `:100-160`, `an-events-rules.ts:105-118` and `:140-195`, `the-log-kept.ts:15-35`, `a-stand-in-sender.ts:25-45`
- `tells/without-the-bench.test.ts:150-241`, `tells/fixtures/reading-a-function-file.ts:170-230`
- `auditor/fixtures/the-lists.ts:24-173`, `the-writes.ts:55-64` and `:105-135`
- `outside/cases/the-third-file-on-shapes.ts:145-175`, `outside/cases/the-build.ts:100-160`
- `identity/cases/nothing-else-of-os.ts:1-80`
- `snapshot/without-the-bench.test.ts:236-266`, `upgrade/cases/the-texts.ts:88-112`
- `passes/cases/functions-manifest.ts:20-40`

**Searched only:**
- `foundation/tests/` (without `node_modules`) for the fixture names, chain verdicts, `ROWS_KEPT`/`sequence-position`, `*_EQUAL lines=`, number words, the six-argument signature, `has_function_privilege`, and the fixture files' sha256
- `foundation/locks/*.json` (`dirs`, `protected`, `cases`)
- `db/` for grants, `drop function`, and the piece-20 names
- `auditor/fixtures/the-rows.ts`, `separation/cases/text-definer.ts`, `principals/cases/the-door-answers-the-caller.ts`, `liveness/cases/who-may-call.ts`, `clock/cases/the-logins-rights.ts`, `passes/function-files-hold-their-function.test.ts`

**Not opened:**
- git history, per the boundary
- SPEC §1, §3, §4; the rest of BUILD
- piece 19's `R1`/`R2`/`T1`/`T4`/`FIX` reports and trial files
- the bodies of the other `tells/` and `fixed/` cases not named above
- `broadcast.sql`

**What I could not do:** every timing comes from the logs and reports. I measured no run, by design. Whether an identity or uuid key, a given grantee, or a given word choice turns a specific case red I inferred from the case's text. None of that was run. It is UNVERIFIED until a test hand runs it.
