# H1 — the texts and what moves for piece 17 (0010 + 0011 + the first vocabularies)

Read-only report. Repository: /home/dxb/DxB Global OS (paths below relative to it). Nothing in the repo or ~/.claude
was changed. No database, container or test was started. One measurement ran outside the repo: gitleaks 8.28.0 on a
probe file in my scratchpad (Q6). Everything else is reading at the cited line.
(Regex text is described in words here: this machine's command gate refuses a command that quotes repetition windows.)

## Findings first

1. **The fixture snapshot text would be reached two ways that disagree once a real vocabulary holds rows.**
   `fixtureRoot()` copies the real *schema* files (REAL_SCHEMA_FILES) and two real *function* files, but only the
   fixture's OWN reference directory (foundation/tests/snapshot/fixtures/the-chains.ts:103-111; line 107 adds
   REAL_FUNCTION_FILES to functions only). The reference pass touches only tables that have a file
   (foundation/chain/src/reference-pass.ts:152-175 iterates `files`). So:
   - Road B (snapshot/on-a-fresh-instance.test.ts runs `clean(step)` then `theFixture(step)` on one instance): the real
     chain runs first with db/reference (snapshot/cases/clean.ts:73), filling the real vocabularies; then the fixture
     chain runs on top (snapshot/cases/the-fixture.ts:63) and leaves those rows alone; fixture.snapshot.txt is checked (:64).
   - Road C (snapshot/a-file-left-out.test.ts:46-91) and the upgrade (upgrade/upgraded.test.ts:87-90) build the fixture
     chain FROM NOTHING: the real vocabulary tables exist (0010/0011 make them) but stay empty.
   - The snapshot prints every marked table's rows (snapshot/reference-and-ledger.ts:43-44). Road B would print
     `reference os.<vocab> …` lines, road C would not: one committed fixture.snapshot.txt cannot equal both.
   Neither the-chain.md §8 item 2 (lines 311-313) nor the code says what a fixture chain does with real reference
   files. This needs a line in the piece's contract (no design proposed here).
2. **No step of the bench command spells a file or line count.** Every `says` in foundation/bench-command/src/steps.ts
   is a prefix ("CHAIN_GREEN ", "SNAPSHOT_EQUAL ", …: steps.ts:108-111, 120, 149, 160). The bench goes red with the new
   files only through step 26 (the battery = the locked tests below) and step 27 (locks), until those are moved.
3. **Hand edits without a seeded row: 28 locked test/text files under 8 locks** (pieces 1, 6, 7, 8, 10, 13, 15, 16),
   plus 7 files whose only stale text is a case title or comment (Q3).
4. **Forms printed for the first time** (no committed line in any chain, real or fixture): a `date` column, a
   `character(3)` column, a composite UNIQUE constraint, a composite FOREIGN KEY, any MATCH clause, a COALESCE over a
   uuid in an index. Every other planned kind already has a committed line (Q1).
5. **A row seeded by 0010/0011 that references a vocabulary row fails that file on a clean build and on the upgrade**:
   schema files run before the passes (foundation/chain/src/run.ts:103-131); the vocabulary is empty then (Q4).
6. **Names:** none of `parties`, `channels`, `contacts`, `clients`, `companies`, `relationships` trips the scan
   (measured, Q6). Also: a new `db/schema/*.sql` is "code" to the size ratchet and may not enter above 20,000 bytes
   (scripts/hooks/file-size-ratchet.mjs:44-55); 0006-clock.sql is 18,977 bytes today (wc -c).
7. **the-chain.md §8 item 2 (line 313) lists "every `applied=`, `standing=` and `functions=` a case spells" — not
   `reference=`**, which moves for the first time with this piece (Q2 lists every real-chain `reference=0`).
8. **Name collisions to avoid in 0010/0011**: the fixture chains make `os.kinds`, `os.parts`, `os.parts_view`,
   `os.notes`, `os.ticket_seq`, type `os.mood`, functions `os.next_ticket`, `os.parts_touch`, schema `snap_elsewhere`,
   `public.snap_probe` (grep of `create …` in foundation/tests/snapshot/fixtures/chain/schema/*.sql,
   upgrade/fixtures/chain-b/schema/*.sql, upgrade/fixtures/variants/*.sql, outside/fixtures/chain-further/schema/*.sql).
   The fixture chains run after the real files, so a real object of one of these names makes a fixture file fail.

---

## Q1. Snapshot line forms

Generator: foundation/chain/src/snapshot/. Readers in order: read.ts:42-52. Lines escaped and sorted by bytes
(text.ts:40-45). Booleans print `t`/`f` (sql.ts:66), empty `-` (sql.ts:69). The read fixes `search_path = ''`
(read.ts:29): names carry their schema; pg_catalog names print bare (e.g. `isfinite(...)`, real.snapshot.txt:177).
"real:" = foundation/tests/snapshot/expected/real.snapshot.txt; "fixture:" = …/fixture.snapshot.txt.

| kind | generator | printed form | committed example | status |
|---|---|---|---|---|
| relation | relations.ts:19-26 | `relation <regclass> kind r owner <role> persistence p rowsecurity f force f replident d options -` | real:690 `relation os.liveness kind r owner os_owner persistence p rowsecurity f force f replident d options -` | exists |
| column | relations.ts:55-66: position = rank among live columns; `format_type(atttypid, atttypmod)`; `pg_get_expr` of the default | `column <rel> <n> <name> type <type> not-null t/f identity - generated - collation - default <expr or ->` | uuid pk, no default: real:9 `column os.principals 1 id type uuid not-null t identity - generated - collation - default -` | exists |
| timestamptz not null default now() | same | `type timestamp with time zone not-null t … default now()` | real:47 `column os_clock.job 18 created_on type timestamp with time zone not-null t identity - generated - collation - default now()` | exists |
| text with constant default | same | `default '<c>'::text` | real:32 `column os_clock.bam 4 status type text not-null t identity - generated - collation - default 'pending'::text` | exists |
| boolean | same | `type boolean` | real:13 (`default false`); without default real:110 | exists |
| date | same | expected `type date` | none in real, fixture or upgrade/expected/b.snapshot.txt | **first time** (UNVERIFIED) |
| char(3) | same; the type modifier IS passed (atttypmod, relations.ts:58) | expected `type character(3)` | modifier printing shown by fixture:17 `column os.parts 6 amount type numeric(12,4) …`; no `character` column anywhere | **first time** (exact spelling, and any `'…'::bpchar` default or CHECK, UNVERIFIED) |
| constraint (all) | relation-parts.ts:12-18 | `constraint <rel> <conname> type <p,u,c,f> deferrable f deferred f validated t def <pg_get_constraintdef>`, the server's deparse unchanged (relation-parts.ts:2-3) | — | — |
| p single / composite | same | `PRIMARY KEY (id)` / `PRIMARY KEY (a, b)` | real:179; composite real:194 `constraint os_clock.job job_pkey type p deferrable f deferred f validated t def PRIMARY KEY (name, id)` | exists |
| u single | same | `UNIQUE (login)` | real:176 `constraint os.liveness liveness_login_key type u deferrable f deferred f validated t def UNIQUE (login)` | exists |
| u composite | same | expected `UNIQUE (a, b)` | grep for a UNIQUE with a comma in the three texts: none | **first time** |
| c value list | same | `CHECK ((kind = ANY (ARRAY['process'::text, …])))` | real:174 | exists |
| c regex `~` | same | `CHECK ((name ~ '<pattern>'::text))` | real:189 (ledger hash), real:203 `constraint os_clock.queue queue_name_plain type c … def CHECK ((name ~ …::text))` | exists |
| c non-empty | same | `CHECK ((id <> ''::text))` | real:173 | exists |
| c multi-column | same | real:181 `def CHECK (((kind = 'human'::text) OR (NOT is_ceo)))`; real:177 `CHECK ((((observed_at IS NULL) = (observed IS NULL)) AND isfinite(observed_at)))` | form exists; a `date` comparison inside is first time (UNVERIFIED) |
| c holding a column to its constant | same | `(col = '<c>'::text)` | real:202 `… def CHECK (((NOT partition) AND (table_name = 'job_common'::text)))` | exists |
| f single, NO ACTION, nullable column, MATCH SIMPLE, **self-referencing** | same. NO ACTION and MATCH SIMPLE print nothing; confupdtype/confdeltype have no field of their own — only an `ON DELETE …`/`ON UPDATE …` clause when not NO ACTION; deferrability sits in the `deferrable`/`deferred` fields | real:201 `constraint os_clock.queue queue_dead_letter_fkey type f deferrable f deferred f validated t def FOREIGN KEY (dead_letter) REFERENCES os_clock.queue(name)` (queue onto queue; dead_letter nullable, real:109 `not-null f`) | exists |
| f with an action | same | `… ON DELETE CASCADE`; `… ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED` | real:206; real:195 | exists |
| f onto a vocabulary in os | same | `FOREIGN KEY (kind) REFERENCES os.kinds(name) ON DELETE RESTRICT` | fixture:201 | exists (RESTRICT; the NO ACTION form is real:201's) |
| f composite (2 or 3 columns) | same | expected `FOREIGN KEY (a, b) REFERENCES os.t(x, y)` | none in any committed text | **first time** (UNVERIFIED) |
| MATCH clause | same | MATCH SIMPLE prints nothing (real:201); MATCH FULL would print | no `MATCH` in any committed text (grep) | **first time** if MATCH FULL is used |
| index | relation-parts.ts:22-28, `pg_get_indexdef` verbatim | `index <table> valid t replident f clustered f def CREATE [UNIQUE ]INDEX <name> ON <table> USING btree (…)[ WHERE …]` | — | — |
| index behind a p/u constraint | same: every p or u constraint gives a constraint line AND an index line | real:631 `index os.liveness valid t replident f clustered f def CREATE UNIQUE INDEX liveness_login_key ON os.liveness USING btree (login)` (with real:176) | exists |
| partial unique index (no constraint line) | same | real:634 `index os.principals valid t replident f clustered f def CREATE UNIQUE INDEX principals_one_ceo ON os.principals USING btree (is_ceo) WHERE is_ceo`; no constraint line for it in real:181-187 | exists |
| expression + partial unique index | same | real:644 `index os_clock.job_common valid t replident f clustered f def CREATE UNIQUE INDEX job_common_i1 ON os_clock.job_common USING btree (name, COALESCE(singleton_key, ''::text)) WHERE ((state = 'created'::os_clock.job_state) AND (policy = 'short'::text))` | exists for text; `COALESCE(col, '0000…'::uuid)` **first time**; parenthesising of `WHERE (ends_on IS NULL)` UNVERIFIED |
| plain non-unique index | same | real:651 `index os_clock.job_dependency valid t replident f clustered f def CREATE INDEX job_dep_parent_idx ON os_clock.job_dependency USING btree (parent_name, parent_id)` | exists |
| comment | objects.ts:63-67 (`pg_identify_object` type + identity, one numbered line per line of text, sql.ts:122-128) | `comment table os.<t> 00001|<text>` | real:169; two-line fixture:187-188 | exists |
| grant | grants.ts:148, 167-168: a NULL ACL prints the owner's default items, marked `default`; a stored ACL `stored` | **8 lines per table** | real:492-499 `grant relation os.liveness to os_owner {DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE} option f by os_owner default` | exists. Any GRANT/REVOKE in the file stores the ACL; the 8 lines then end `stored` (fixture:518-525) |
| ledger | reference-and-ledger.ts:36-38 | `ledger <pos> <file> schema <sha256> runner 1` | real:670 | exists; new `ledger 10 0010-…`, `ledger 11 0011-…` |
| reference (vocabulary rows) | Q2 | `reference os.<t> <to_jsonb(row)>` | fixture:765 | fixtures only |

No other line per table: its row type and array type get no `type`/`grant type` line (types.ts:13-15); pg_class,
pg_type and pg_constraint rows get no `object` line (objects.ts:10, 32); FK triggers the server makes print nothing
unless disabled (relation-parts.ts:38-48). real.snapshot.txt holds no `object` line although os holds tables.

**os_clock (0006) in real.snapshot.txt, as asked:** foreign keys — yes (real:195, 198, 201, 206, 208; real:201 is
self-referencing, quoted above); partial indexes — yes (real:641-649); expression indexes — yes (real:644-648, COALESCE).

The committed texts' form judge (foundation/tests/snapshot/fixtures/the-form.ts:19-21, 54) admits all the new forms
(its `column` shape takes any type text, `constraint`/`index` any def, `reference` any braces): read, not run.

## Q2. Vocabularies

**Line form.** Every ordinary table of a covered schema whose comment begins with the word `vocabulary` (followed by a
non-letter/digit/underscore or nothing; reference-judgement.ts:54) has its rows read as
`'<head> <regclass> ' || to_jsonb(t.*)::text from only <t> t` (reference-and-ledger.ts:15-22, 40-45): ALL columns of the
row, also those the file does not name, in jsonb's key order. fixture:765
`reference os.kinds {"name": "bolt", "label": "Bolt", "weight": 0.1}`. A marked table with no rows prints only structure.

**What the pass requires** (reference-judgement.ts, reference-pass.ts, passes.ts):
- File name: a lowercase letter, then up to 62 of lowercase/digit/underscore, then `.json` (passes.ts:66); the table is
  `os.<name>` (passes.ts:12). Read with no connection: not JSON, not an array, an element no object, an object with no
  keys, a key off the same letter pattern, or two objects with different key sets → offence `malformed` (passes.ts:15,
  26-39, 97-98) → `CHAIN_RED offences=…` before any connection (run.ts:71-72). An empty file is `malformed` (passes.ts:66).
- An ordinary table (relkind 'r') in schema `os`, else `os.<t> is not a table` (reference-judgement.ts:36-49, 131-132).
- Marked, else `os.<t> is not marked as a vocabulary` (:133).
- Rows: no column named twice (:110-111); every key is a column (:112-113); the table has a primary key (:114); every
  primary-key column is carried (:115-116) — the file does not name its key, the key is read from the catalogue
  (:42-47); no key twice (:117-118). Same keys in every object: passes.ts:37-38.
- **"A reference onto it that writes"** (:85-97, 136-137): any FK onto the table, from any table of any schema itself
  included, whose `confdeltype` OR `confupdtype` is not 'a' (NO ACTION) or 'r' (RESTRICT). CASCADE, SET NULL,
  SET DEFAULT on delete OR on update are refused: `the reference <name> on <schema.table> writes when a row of os.<t> is removed or changed`.
- Vocabularies referencing each other in a circle are refused (reference-pass.ts:155-159); a self-reference orders nothing (:25-34).
- **A marked table with NO file**: never seen by the pass — it iterates the files only (reference-pass.ts:152-153,
  164-175; the-chain.md:169-170 agrees). The snapshot still prints whatever rows it holds.
- **A file with no table**: `FAILED reference/<f> os.<t> is not a table`, `CHAIN_RED reference-failed applied=<n>` (answer.ts:27-30).
- **`[]` is accepted** (passes.ts:34): judged for table, mark and writing references only (reference-judgement.ts:134-135);
  it deletes every row (reference-pass.ts:114-118).
- **`reference=<n>` counts FILES, not rows**: `return ended ?? files.length` (reference-pass.ts:177), printed at answer.ts:20.
- Compared as text, byte by byte, in the file's columns only (reference-pass.ts:83-88, 120-130).

**Fixture chains carrying a vocabulary**: foundation/tests/snapshot/fixtures/chain/reference/kinds.json (table `os.kinds`,
comment `vocabulary: kinds of parts`, fixture:185) and foundation/tests/upgrade/fixtures/chain-b/reference/kinds.json —
the only `reference` directories under foundation/tests (find).

**Locked cases exercising the pass** (located by their messages, not read one by one): foundation/tests/passes/cases/
reference-*.ts and passes-in-one-run.ts (lock piece-4) — reference-failing.ts:94-147, reference-marked-and-judged.ts:27-85,
reference-order.ts:104-141, reference-writes-elsewhere.ts:42-59 (CASCADE / SET NULL / SET DEFAULT on delete and on update,
and from another schema); foundation/tests/roles/cases/passes-as-the-owner.ts:51-217 (piece-5); snapshot the-fixture.ts:63,
a-file-left-out.test.ts:48 and 79-90 (C.3 leaves kinds.json out → `reference=0`), owners-roles-structure.ts:79-83 (mark taken
away), the-vocabulary-extension-outside.ts:19-24 (piece-6); the upgrade's A→B kinds.json (piece-6).

**Real-chain cases that assume `reference=0` / no vocabulary** (each red once the real chain carries N≥1 reference files):
- principals/cases/the-chain-again.ts:19 `const THE_RUN_AGAIN = "CHAIN_GREEN applied=0 standing=9 functions=4 reference=0";`
- principals/upgraded.test.ts:32 `const THE_UPGRADE = "CHAIN_GREEN applied=2 standing=9 functions=4 reference=0";`
- principals/on-a-fresh-instance.test.ts:71-72 `… CHAIN_GREEN applied=9 standing=9 functions=4 reference=0`
- liveness/on-a-fresh-instance.test.ts:68-69 (same string)
- liveness/cases/the-chain-again.ts:31, 64 (asserted), 51, 73, 84 (titles) `applied=0 standing=9 functions=4 reference=0`
- snapshot/cases/clean.ts:73 `"CHAIN_GREEN applied=9 standing=9 functions=4 reference=0"`
- separation/cases/text-clean.ts:16 (title `applied=9 standing=9`), :17 (asserted, `reference=0`)
- outside/cases/the-build.ts:111 and outside/cases/the-third-file-on-shapes.ts:146 `"CHAIN_GREEN applied=7 standing=9 functions=4 reference=0"`
- clock/on-a-platform-closed-to-public.test.ts:131 (title), :135 `"CHAIN_GREEN applied=4 standing=9 functions=4 reference=0"`
- identity/the-ninth-file-on-a-fresh-instance.test.ts:121 (title), :123 `"CHAIN_GREEN applied=0 standing=9 functions=4 reference=0"`
- bench/the-ceo-step-proves-what-it-binds.test.ts:96 (title), :98 `applied=1 standing=9 functions=4 reference=0`; :102 (title), :120 `applied=0 standing=9 …`
- Stay (their roots make an empty `reference/` by hand): principals/upgraded.test.ts:48-49 (anchor root,
  principals/fixtures/the-runs.ts:42-47); bench/the-ceo-step-proves-what-it-binds.test.ts:76-78 (first eight,
  bench/fixtures/the-ceo-step-proved.ts:25-31); identity/the-ninth-file-on-a-fresh-instance.test.ts:107-109 (nine, :39-47).
- Comment only: principals/fixtures/the-runs.ts:40 "as db/reference/ holds no vocabulary".

**The `.gitkeep`**: roles/without-the-bench.test.ts:49-52 requires `db/reference/.gitkeep` as a regular file; :78 expects
`reference/.gitkeep` among the files read. Keeping it beside the first `.json` keeps both green — the pass skips it
(passes.ts:70, 86); removing it turns both red. the-chain.md:170-171 ("only a .gitkeep today, on purpose") becomes untrue.

## Q3. The worklist — 0010, 0011, N reference files, nothing else

Lock per directory (foundation/locks/piece-*.json `dirs`): bench→piece-1; outside, snapshot, upgrade→piece-6;
separation→piece-7; liveness→piece-8; clock→piece-10; auditor, bench-command→piece-13; principals→piece-15;
identity→piece-16. chain (3), passes (4), roles (5), broadcast (9), additions (11), lock (2): nothing to edit.

All 123 `applied=`/`standing=`/`functions=`/`reference=` hits in foundation/tests, foundation/bench, foundation/bench-command
are in /tmp/claude-1000/s/460565692458/scratchpad/counts.txt (path:line: text). Below, only those that move. New values
assume a real chain of 11 schema files, 4 function files, N reference files; fixture chains as today (own kinds.json only).

**piece-6 — 17 files**
- snapshot/expected/real.snapshot.txt — the new structure lines (Q1), `ledger 10`, `ledger 11`, the real vocabularies' `reference` lines.
- snapshot/expected/fixture.snapshot.txt — the same structure lines; real vocab rows only if roads B and C are made to
  agree (Finding 1); ledger renumbered 9003 → `ledger 12`, 9004 → `ledger 13` (today 10/11), plus ledger 10/11 for 0010/0011.
  It moves because the fixture chain opens with the real schema files read at run time (the-chains.ts:3-7, 32, 83-86, 103).
- upgrade/expected/b.snapshot.txt — the same, and 9005 → `ledger 14`.
- snapshot/fixtures/the-chains.ts:32 `REAL_SCHEMA_FILES` (held to db/schema at snapshot/without-the-bench.test.ts:237-240).
- snapshot/cases/clean.ts:73 → `applied=11 standing=11 functions=4 reference=N`.
- snapshot/cases/the-fixture.ts:63 `applied=2 standing=11 functions=5 reference=1` → `standing=13`.
- snapshot/cases/routines-policies-grants.ts:80, snapshot/cases/the-vocabulary-extension-outside.ts:13 `applied=0 standing=11 …` → `standing=13`.
- snapshot/a-file-left-out.test.ts:48 `applied=10 standing=10` → `12/12`; :55 `"ledger 11 9004-outside.sql …"` → `ledger 13`; :82, :89 `standing=11` → `13`.
- upgrade/upgraded.test.ts:87 `applied=11 standing=11` → `13/13`; :138 `standing=12` → `14`; :146 `standing=13` → `15`.
- upgrade/clean.test.ts:54-55 `applied=12 standing=12` → `14/14`; :67-68 `standing=13` → `15`.
- upgrade/cases/the-texts.ts:37 `"ledger 12 9005-grade-size-notes.sql …"` → `ledger 14`; :98 builds `ledger 12 ${B_SCHEMA_FILE}` → `ledger 14`; :95 title.
- upgrade/fixtures/the-roots.ts:40 `C_LEDGER_LINE = "ledger 13 9006-rows-decide.sql …"` → `ledger 15`.
- outside/cases/the-build.ts:111 `applied=7 standing=9 functions=4 reference=0` → `applied=9 standing=11 functions=4 reference=N`;
  :133 `applied=2 standing=11` → `standing=13`; :148 `standing=12` → `14`; :153 `standing=13` → `15`.
- outside/cases/the-third-file-on-shapes.ts:146 → `applied=9 standing=11 functions=4 reference=N`.
- outside/cases/pinned-limits.ts:49 `applied=1 standing=14` → `standing=16`.
- outside/cases/the-texts.ts:125 — the further root's file list names 0001…0009 → add 0010, 0011.
- outside/expected/*.outside.txt: no change (rule below).

**piece-7 — 1:** separation/cases/text-clean.ts:16-17 → `applied=11 standing=11 functions=4 reference=N`. real.separation.txt: no change.
**piece-8 — 2:** liveness/on-a-fresh-instance.test.ts:68-69; liveness/cases/the-chain-again.ts:31, 51, 64, 73, 84 (`standing=11 … reference=N`; comment :17-19).
**piece-10 — 1:** clock/on-a-platform-closed-to-public.test.ts:131, 135 → `applied=6 standing=11 functions=4 reference=N`
  (:117-120 `applied=5` stays — it stops at 0006).
**piece-13 — 2:** auditor/fixtures/the-lists.ts — `RELATIONS` (:35-51) gets one entry per new table
  `{name, schema, bare, word, kind, column, owner}`; `column` feeds the UPDATE and CREATE INDEX attempts
  (auditor/fixtures/the-writes.ts:56, 66). Rule (the-lists.ts:2-5): RELATIONS equals the `relation` lines of
  real.snapshot.txt by name, kind, owner (auditor/without-the-bench.test.ts:29-31) and, on the bench, the catalogue
  (auditor/cases/before-the-call.ts:57-60). auditor/fixtures/the-rows.ts — `plantARowInEveryTable` must plant a row in
  each new ordinary table (AS_THE_OWNER :19-34, TAKEN_OUT_BY_THE_OWNER :41-53, plantedStillStanding :94-106), because
  auditor/cases/it-reads.ts:36-38 wants every relation but the view to count at least 1 after the plant. A vocabulary
  holding ≥1 row from its file needs no plant; a `[]` one would. Planted rows must pass the new CHECKs and FKs.
  bench-command: nothing moves — its counts are canned stubs of a throwaway model (bench-command/fixtures/the-run.ts:221-241,
  old `applied=7 …`, `SNAPSHOT_EQUAL lines=656`), and group B copies the candidate's db/ whole
  (bench-command/fixtures/the-candidates-repository.ts:20-31; `files` counted at :54).
**piece-15 — 3:** principals/on-a-fresh-instance.test.ts:71-72; principals/cases/the-chain-again.ts:19 (→ `applied=0 standing=11 functions=4 reference=N`);
  principals/upgraded.test.ts:32 (→ `applied=4 standing=11 functions=4 reference=N`: the files after the anchor's seven, the-chain.md:317).
  principals/expected/*.txt: no change with empty tables (rows rule below).
**piece-16 — 1:** identity/the-ninth-file-on-a-fresh-instance.test.ts:121-123 → `applied=2 standing=11 functions=4 reference=N`
  (the run before it, :107-109, applies a hand-listed nine and stays `applied=9`).
**piece-1 — 1:** bench/the-ceo-step-proves-what-it-binds.test.ts:96-98 → `applied=3 standing=11 functions=4 reference=N`; :102 (title), :120 → `applied=0 standing=11 …`.

**Count: 28 locked test/text files under 8 locks** (piece-6: 17, piece-15: 3, piece-8: 2, piece-13: 2, piece-7: 1, piece-10: 1,
piece-16: 1, piece-1: 1). Stale only in a title or comment (green either way): snapshot/without-the-bench.test.ts:243
("ledger 10 and ledger 11 stand before ledger 2"), auditor/without-the-bench.test.ts:29, auditor/cases/before-the-call.ts:57,
auditor/cases/who-it-is.ts:33 and 40 ("fourteen relations"), auditor/fixtures/the-lists.ts:35, principals/fixtures/the-runs.ts:40.
If the fixture chains are made to carry the real reference files (Finding 1), add: every fixture `reference=1` (→ `1+N`):
snapshot/cases/the-fixture.ts:63, routines-policies-grants.ts:80, the-vocabulary-extension-outside.ts:13,
a-file-left-out.test.ts:48, 82 (`reference=0` → `N`), 89, upgrade/upgraded.test.ts:87, 138, 146, upgrade/clean.test.ts:55, 68,
outside/cases/the-build.ts:133, 148, 153, outside/cases/pinned-limits.ts:49; snapshot/without-the-bench.test.ts:255 and
upgrade/cases/the-texts.ts:112 (`["kinds.json"]`); the reference lines in fixture.snapshot.txt and b.snapshot.txt.

**The rows' texts** (chain/src/rows/read.ts): one `row` line per ROW of every ordinary covered table except the ledger and
the vocabularies (:32-35), and one `sequence-position` line per sequence (:15-21, 36-37). A table with zero rows prints
nothing; no table is named on its own. New EMPTY tables with uuid keys and no sequence add no line to
principals/expected/*.txt or upgrade/expected/*.rows.txt. Vocabulary rows never enter a rows text.

**The outside text**: the difference of two inventories, `out` lines only (chain/src/outside/text.ts:125-144, 166-179). A
catalogue row is `in` when every object it belongs to stands in a covered schema (outside/sql.ts:62-78); toast parts are
dropped (outside/catalogues.ts:143; outside/sql.ts:100-104). Tables, constraints, indexes, FK triggers, comments and
pg_depend rows of objects in `os` are `in` → no line. Already measured: today's tables in os and os_clock add none of the
26 lines (outside/expected/real.outside.txt; piece-16 evidence bench-2.out:9 `OUTSIDE_EQUAL lines=26`).

**The separation text**: on the covered side a grant is a line only when its grantee is NOT a chain role
(chain/src/separation/grants.ts:42-46, 52); an owner line only when the owner crosses (:55-58); `depends` only when a
pg_depend row's two ends stand on different sides (separation/ties.ts:30-40). os_owner's tables with only the owner's
default grants and FKs inside `os` add no line. Evidence: real.separation.txt names no os.liveness / os.principals /
os_clock table (grep of `os.`/`os_clock.` → only lines 11-18 and 100: fn_is_ceo and realtime_messages).

**If ONE row is seeded by 0010 into an ordinary table** (referencing no vocabulary row): +1 line in
principals/expected/real.clean.rows.txt, real.upgraded.rows.txt, real.upgrade.difference.txt; principals/upgraded.test.ts:80
("five rows of os.principals, and nothing else") → six; principals/cases/the-chain-again.ts:25, 36 and
liveness/cases/the-chain-again.ts:51, 67 (`rows=9`, `expectKept(…, 9, 0)`) → 10; upgrade/expected/a.rows.txt and b.rows.txt +1
(the fixture chains open with the real files); upgrade/cases/the-texts.ts:74-75 (kinds lists); upgrade/clean.test.ts:24-39
(CLEAN_B_ROWS); upgrade/cases/after-c5.ts:46 onward (C6_TEXT) and :125 `ROWS_KEPT rows=22` → 23. Bench step 13's
`rows=9` would say 10 (not spelled anywhere). Snapshot, outside, separation texts: no change (no rows of an ordinary
table are snapshot lines, the-chain.md:250-251). principals/cases/the-comparison-goes-red.ts holds real row literals
(:12, :16): whether it moves is UNVERIFIED (not read past those lines). A seeded row that references a vocabulary row: Q4.

## Q4. The runner's refusals

- Name: four digits, a dash, lowercase/digit words joined by dashes, `.sql` (disk.ts:11); any other entry of db/schema is
  `unknown-entry` (disk.ts:69-71). Content: UTF-8 or `unreadable`; empty or white space only is `empty` (disk.ts:35-46).
  One number or one content shared: `duplicated-number` / `duplicated-content` (disk.ts:80-81). Against the ledger:
  `changed`, `renamed`, `missing`, `before-applied` (a new number not above the greatest applied), `reordered`
  (compare.ts:14-62). 10 and 11 are above 9: no offence. Nothing else in foundation/chain/src reads a schema file's
  content — no size limit, no statement filter. The server refuses transaction control and `create index concurrently`
  because the text runs inside plpgsql `execute current_setting('os_chain.file')` (session.ts:62-72).
- The manifest (`orphan`, `second-signature`) reads routines of `os` only (functions-pass.ts:28-31, 81-86): tables cannot trip it.
- **Two pending files**: each in its own session (`inASession` opens a new Client per call, session.ts:24-43) and its own
  transaction, ledger row first, text after (run.ts:45-61, 103-115); positions 1 + stood + applied → 10, then 11 (run.ts:107).
  A refused 0011 leaves 0010 applied: `FAILED 0011-… <message>`, `CHAIN_RED file-failed applied=1` (answer.ts:25-26).
  Nothing an earlier file set in its session reaches the next (the-chain.md:84-85). Two files behave as one file, twice.
- An FK from 0011 onto a table of 0010, or onto a vocabulary table: fine as DDL — 0010 commits before 0011's session opens.
- **Run order, plainly: all pending schema files, THEN the functions pass, THEN the reference pass** (run.ts:98-131;
  PASSES run.ts:24-27), each pass in its own session and transaction. While 0010 and 0011 run, a vocabulary holds only
  what a schema file itself wrote into it; on a clean build and on the upgrade the new vocabulary tables are new, so
  empty. A row seeded by 0010 that references a vocabulary row violates the FK inside 0010's transaction and the file is
  refused (`FAILED 0010-… …`, `CHAIN_RED file-failed applied=0`). A deferrable FK does not change it: it is checked at
  0010's commit, still before the reference pass. (Order read in code; the server's message not measured.)
- Later runs: the pass removes rows whose key the file no longer holds (reference-pass.ts:114-118, 171) under
  `set constraints all immediate` (:16); a NO ACTION/RESTRICT reference from an ordinary row then fails the pass whole
  (`CHAIN_RED reference-failed`), the schema files of that run staying (run.ts:117-120).
- A vocabulary outside `os` (e.g. os_clock) or a partitioned one is refused (reference-judgement.ts:49: schema `os`, relkind 'r').

## Q5. The bench command

Script `"foundation:bench": "node foundation/bench-command/src/cli.ts"` (package.json:15). Steps: bench-command/src/steps.ts:116-169 (27).
- Steps that read the chain's counts or texts: 04 and 20 `chain up` (prefix "CHAIN_GREEN " only, :120, :160); 18 the chain
  at the anchor (:149); 05/21 `snapshot --check` real.snapshot.txt (:108); 06/23 outside check (:109); 07/24 separation
  check (:110); 08 rows kept, 13 and 22 `rows --kept` ("ROWS_KEPT " prefix, :111); 09-12 the auditor and the last look — the
  look derives the auditor's owed grants from the COMMITTED snapshot's `relation`/`schema` lines (look.ts:64-100, 179-186)
  and the auditor grants SELECT on all tables of os/os_clock/os_chain (foundation/bench/src/auditor.ts:119-138), so new
  tables need nothing there; 15 the anchor (from.txt); 26 the battery (all the locked cases above); 27 `verify --all`.
- No step spells a schema-file, function-file, reference-file or line count (judged.ts:27-30: a word ending in a space is
  a prefix). The one red-by-design rule: a fourth covered schema at the last look (the-chain.md:357-358; THE_THREE at
  foundation/bench/src/auditor.ts:95) — tables in `os` add no schema.
- `--only proof`: steps 02-25 (steps.ts:174). The opening refuses `tree-differs` only for the whole (opening.ts:44), so a
  tree that differs runs and ends `BENCH_PROOF_GREEN rev=<HEAD> tree=differs steps=24 seconds=<n>` (command.ts:250); after
  the run only "HEAD moved" is asked in proof mode (command.ts:210-211). "Differs" = `git status --porcelain
  --untracked-files=all -- foundation db package.json pnpm-lock.yaml pnpm-workspace.yaml` not empty (a-run.ts:16, 23):
  untracked files there count. The committed texts are read from the judged repository (steps.ts:24-31).
- Last whole runs: .planning/quick/20261117-temel/stage-1/piece-16/evidence/bench.out:33 `BENCH_GREEN rev=3bf24ac6… steps=27 seconds=4248`
  (battery 2075.1 s, locks 2088.3 s, :29-30); bench-2.out:33 `BENCH_GREEN rev=c4adf0e8… steps=27 seconds=4526` (battery 2211.6 s,
  locks 2234.6 s, :29-30). Steps 02-25 together about 80 s (each instance up 31-34 s, bench-2.out:5, 19).

## Q6. The secret scan and names

- Hook: scripts/hooks/pre-commit:116 `exec gitleaks git --pre-commit --staged --redact --verbose`; policy .gitleaks.toml:8-9
  `[extend] useDefault = true` — the default rulepack, no allowlist of ours. Installed: ~/.local/bin/gitleaks 8.28.0.
- Recorded refusal: .planning/quick/20261117-temel/stage-1/piece-16/evidence/verdict-2.log:49-61 — `RuleID: generic-api-key`,
  `File: foundation/locks/piece-1.json`, `Line: 77`, and piece-16.json; finding `…/identity/fixtures/the-apis-fallback.ts": "REDACTED"`.
- The rule (read from the binary's embedded default config with `strings`): rule `generic-api-key`, keywords access, api
  (case-sensitive: api/Api/API), auth, credential, creds, key, passwd/password, secret, token; the keyword, then up to 20
  word/dot/dash/space characters, then a quote and a separator such as `:`, then a value of 10+ characters with entropy
  at least 3.5; plus an allowlist (author, primary/foreign key, keyboard, monkey, capital, rapid, accessibility, …).
  Reading of it: the word must sit in the LAST path segment (`/` breaks the window) near the closing quote; the 40-hex
  git id beside it in a lock file is taken for the secret.
- **Measured** (gitleaks 8.28.0 `dir` on a lock-shaped probe, /tmp/claude-1000/s/460565692458/scratchpad/leakprobe/, same
  default rules): NOT flagged — `parties`, `channels`, `contacts`, `clients`, `companies`, `relationships`,
  `the-parties-and-their-roles`, `the-channels`, `the-companies-and-clients`, `relationships-between-parties`; also
  `monkey`, `author`, `keyboard`, `primary-key`, `foreign-key`, `capital`, and a keyword in a DIRECTORY only
  (`tests/api-keys/cases/the-rows.ts`, `tests/secret/the-rows.ts`). Flagged — `the-apis-fallback`, `the-api`, `the-secret`,
  `the-token`, `the-key`, `keys`, `the-auth`, `access-rules`, `credentials`, `creds`, `password`, `passwd`, `hockey`,
  `therapist`, `shaping`, `escaping`, `accessible`, `landscaping` (an `api` substring counts: sh-api-ng, esc-api-ng, ther-api-st).
  `the-keyed-rows` was not flagged in this probe — that hash's entropy; do not rely on it.
  Keep out of a test FILE name: api (also inside a word), key, secret, token, auth, access, credential, creds, password, passwd.
- Other commit traps: the size ratchet counts `.sql` as code (file-size-ratchet.mjs:48) and exempts only db/migrations/,
  db/seed/, any `fixtures/` directory, .planning/ and a few more (:49-52): db/schema/0010 and 0011 are judged; a new file
  above 20,000 bytes is refused (:44-46). Files under `fixtures/` (the-lists.ts 16,800 B, the-rows.ts 6,478 B) are exempt.
  The lock tool refuses while a lock file is staged (DEVIR-2026-12-09-b.md:53 — a record, not read in code).

## Where the-chain.md and the code differ or are silent
- the-chain.md:313 names `applied=`, `standing=`, `functions=` — not `reference=` (Finding 7).
- the-chain.md:311-312: the fixture chains open with the real schema files — code agrees (the-chains.ts:103) and shows
  they carry NO real reference file (the-chains.ts:105-111); the contract does not say so (Finding 1).
- the-chain.md:164-168 names three refusals of the pass (no ordinary table of os, not marked, a writing reference); the
  code also refuses a column named twice, a key that is no column, no primary key, a key column not carried, a key twice,
  a circle, and not-equal-after (reference-judgement.ts:108-119; reference-pass.ts:155-175); and shape faults are a disk
  `malformed` offence before any connection (passes.ts:26-39, 66), not a pass failure.
- the-chain.md:170-171 "db/reference/ holds only a .gitkeep today, on purpose" turns untrue with this piece.
- The brief says the-chain.md is 380 lines; `wc -l` says 378.

## Not measured / UNVERIFIED
- Exact deparse of a `date` and a `character(3)` column, a bpchar default or CHECK, composite UNIQUE and FK defs,
  MATCH FULL, `WHERE (ends_on IS NULL)` parenthesising, `COALESCE(col, '…'::uuid)`. No database was started (brief); none
  has a committed line. They need a bench reading before the expected text is written by hand.
- The locked cases of foundation/tests/passes were located by message, not read line by line.
- principals/cases/the-comparison-goes-red.ts under a seeded row.
