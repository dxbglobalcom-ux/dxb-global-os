# The chain and its discipline — the source map of the draft

For `the-chain.draft.md` beside this file. Read at `b45c2d5d`, 2026-12-08. No instance was started: every line below
was read in the tree, in a locked test or in the kept measurement `evidence/the-auditors-reading.out`. A test
file cited with a line was opened at that line; one cited by its name alone was read by its header or its case
titles, not case by case. The `evidence/` files the SPECs name were not opened: a measurement is cited by its SPEC.

Short names: `C/` = `foundation/chain/src/` · `T/` = `foundation/tests/` · `D/` = `db/` · `S3` … `S13` =
`stage-0/piece-N/SPEC.md` (`S6` is 6a) · `B` = `stage-0/BUILD.md` · `P` = `PLAN.md` · `AR` =
`piece-14/evidence/the-auditors-reading.out`.

## 1. The map — each paragraph or table row, what it folds, and where it is true today

### §1 What the chain is

| Text | Folds | True by |
|---|---|---|
| the three places | P §2 A (P:60-63); B §4 (B:94); S3 §4; S4 §4 | `C/disk.ts:60` (`schema`), `C/passes.ts:110-111`; `C/cli.ts:28` (the default root) |
| step 1 — the disk, no connection | S3 §6.1, §9a; S4 §6 | `C/run.ts:70-72`; `C/run.ts:33-37` |
| step 2 — the lock, the disk again | S3 §6.2, §12.5 | `C/lock.ts:8-11,49`; `C/run.ts:75-79`; `T/chain/cases/one-runner.ts:47-54` |
| step 3 — ledger, comparison, nothing written | S3 §6.3-6.4 | `C/run.ts:83-88`; `C/compare.ts:41-63`; `T/chain/cases/the-check.ts:65,81` |
| step 4 — the ledger made | S3 §5, §6.5 | `C/run.ts:92-96`; `C/ledger.ts:152-157` |
| step 5 — a session of its own, one transaction, the row first | S3 §6.6, §12.1 | `C/run.ts:45-61` (the row `:52`, the text `:53`); `C/session.ts:65-72`; `T/chain/cases/sessions-and-upgrade.ts:54` |
| step 6 — the passes, as the owner of `os`, no ledger row | S4 §6; S5 §5, §11.7 | `C/run.ts:24-27,121-131`; `C/one-pass.ts:47-61,73-86`; `C/functions-pass.ts:66-74`; `C/reference-pass.ts:148-150`; `T/roles/cases/passes-as-the-owner.ts` |
| the guard; the caller's shell | S3 §6 "The guard", §12.4; S13 §6.2, §9.3, §9.8.1 | `C/session.ts:31,36-38`; `foundation/bench/src/guard.ts:19-39`; `foundation/bench/src/closed-to-the-environment.ts:9-15` |
| the ledger: its place, a row, the hashes, row 0, "unknown" | S3 §5, §12.2 | `C/ledger.ts:18-52` (bootstrap), `:55-56` (row 0), `:103-106` (a row; `session_user`), `:10` (`"1"`), `:119-134` (unknown); `C/disk.ts:45` (SHA-256 of the bytes); `T/snapshot/expected/real.snapshot.txt:599-606,628,647`; AR "os_chain.ledger — every row" |
| a refused file; a failed pass; what `CHAIN_GREEN` says | S3 §6.7; S4 §6, §10; S6 §8; S8 §10.1 | `C/run.ts:109-112,128`; `C/one-pass.ts:73-86`; `T/chain/cases/failing-files.ts:25-34`; `T/liveness/cases/the-chain-again.ts:77`; `T/snapshot/cases/what-the-chain-does-not-see.ts:53` |

### §2 The commands

| Text | Folds | True by |
|---|---|---|
| how it is called; `pnpm -s` | S3 §8, §12.9; S7 §10.2 (Astra B6) | root `package.json:20`; `C/cli.ts:1-12`. The extra line of `pnpm`: measured in S3 §12.9, **no case** |
| `up`: the six rows | S3 §8, §12.1, §12.3; S4 §8 | `C/answer.ts:14-33`; `C/outcome.ts:41`; `foundation/bench/src/guard.ts:5`; `T/chain/answer.test.ts:67-75`; `T/passes/answer.test.ts` |
| the texts printed, exit 0 | S6 §5; S6b §5; S6c §5; S7 §5 | `C/snapshot/command.ts:67`; `C/rows/command.ts:50`; `C/outside/command.ts:27,71`; `C/separation/command.ts:51` |
| `snapshot --check` | S6 §5, §6a.1 | `C/snapshot/command.ts:68-69`; `C/snapshot/text.ts:110-112` |
| `separation --check`, `outside … --check` | S7 §5, §6a.1; S6c §5 | `C/separation/command.ts:15-18`; `C/outside/command.ts:72-73` |
| `rows --kept` | S6b §5 | `C/rows/command.ts:51-54` |
| the refused files | S6 §5; S6b §5; S6c §5; S7 §6a.1 | `C/snapshot/command.ts:45-49,59`; `C/rows/command.ts:27-32,42`; `C/outside/command.ts:49-54,64-67`; `C/separation/command.ts:11-12,40-42` |
| the guard's refusal, per command | the same | `C/snapshot/command.ts:64`; `C/rows/command.ts:47`; `C/outside/command.ts:18`; `C/separation/command.ts:48` |
| usage lines; any other failure | S3 §8; S6 §5 | `C/cli.ts:25,56,84-92`; `C/snapshot/command.ts:14`; `C/rows/command.ts:10`; `C/outside/command.ts:10-11`; `C/separation/command.ts:10`; `T/clock/on-a-platform-closed-to-public.test.ts:105` (exit 1, nothing on stdout) |
| `--root`, `--wait`, the kinds' order | S3 §4, §8, §12.9; S4 §7 | `C/cli.ts:28,50`; `C/lock.ts:19-32`; `C/outcome.ts:4-18` |
| `foundation:instance logins`; the order on a new instance | S5 §6, §7, §11.1 | `foundation/bench/src/cli.ts:48`; `foundation/bench/src/decisions.ts:23`; `T/roles/cases/the-install-step.ts` |

### §3 What a file obeys

| Text | Folds | True by |
|---|---|---|
| every file: UTF-8, not empty | S3 §4 | `C/disk.ts:18,35-46` |
| the text as data; a transaction opened or closed | S3 §3, §6.6 | `C/session.ts:62-72`; `T/chain/cases/failing-files.ts:74-93`. `create index concurrently`: S3 §3 (measured 2026-11-23), **no case** |
| nothing reaches a later file | S3 §6.6; S4 §12.3 | `C/run.ts:45-46`; `C/functions-pass.ts:72-73`; `T/passes/cases/functions-one-session-each.ts` |
| no password; no secret in the catalogue | S5 §8 A.3; S7 §9.6 | `T/roles/without-the-bench.test.ts:55-59`; the second sentence **no case** |
| a schema file's name; other entries; number and content | S3 §4 | `C/disk.ts:11,66-81`; `T/chain/read-chain.test.ts` |
| forward only | S3 §4 | `C/compare.ts:51-55` |
| never edited; "applied"; the anchor and its move | P §2 A (P:61); S6b §7; S8 §7; B:326-331, B:520 | `C/compare.ts:25`; `T/upgrade/real/from.txt:1`; `git diff a32292c9 HEAD -- db` is empty; `T/upgrade/cases/the-texts.ts:118-120`; `T/upgrade/upgraded.test.ts:111`. The move's rule: **no case** (list b) |
| runs as the installer; says the owner's role itself | S5 §3 (M1), §4 | `D/schema/0002-os.sql:5`; `0004-liveness.sql:10`; `0005-broadcast.sql:22,28`; `0006-clock.sql:7`; `0007-clock-engine.sql:3`; `D/schema/0001-roles.sql:12`; `T/roles/cases/passes-as-the-owner.ts:61` |
| a schema beside `os` | S6 §4.1, §11.2 (A3) | `D/schema/0006-clock.sql:6`; `C/snapshot/sql.ts:16-19` |
| a function a schema file needs | S4 §4, §10; S6 §3.9 | `T/passes/cases/functions-built-and-replaced.ts:27` (the trigger's function); the rule itself a sentence |
| removal or a changed signature | S4 §4, §6; S6b §6a.6 | `C/functions-pass.ts:80-85`; `T/passes/cases/functions-manifest.ts` |
| his policy seeded once | P §2 A (P:64-67); B:100; S4 §5 | `C/reference-pass.ts:152-153` (only files' tables are read); `T/passes/cases/reference-reconciled.ts` |
| the vocabulary's mark; NO ACTION or RESTRICT | S4 §12.4, §12.5 | `C/reference-judgement.ts:54,88-97,133`; `T/passes/cases/reference-marked-and-judged.ts:48`; `T/passes/cases/reference-writes-elsewhere.ts:42-43` |
| forced row security lifted and put back | S6b §6a.5; B:336-338 | `T/upgrade/fixtures/chain-b/schema/9005-grade-size-notes.sql` — a fixture; **no rule on real files** |
| a row a login needs | B:526, B:567-568; S8 §4 | `D/schema/0004-liveness.sql:6-8,30-33` — see disagreement 7 |
| no range type, no extension in `os`; no write into `realtime.messages` | S4 §12 "Not built"; S5 §11.9; S6c §9; B:374-375 | `T/roles/cases/what-a-login-can-do.ts:78`; `T/broadcast/cases/door-the-days-partition.ts`; the range type and the file's own write **no case** |
| a function file: its place and name | S4 §4; S8 §4 | `C/passes.ts:64`; `C/passes.ts:12` |
| it begins with its own function | S4 §12.1, §12a, §12b | `C/passes.ts:44,51-60`; `T/passes/cases/functions-begin-with-their-own.ts` |
| exactly `os.<name>`, one signature, its own grants | S4 §6, §12.2 | `C/functions-pass.ts:46-54,97-98`; `T/passes/cases/functions-failing.ts` |
| `security definer set search_path = pg_catalog, pg_temp` | S9 §9 (A1), §10; B:563-564 | `D/functions/broadcast.sql:11`; `D/functions/liveness_beat.sql:8`; `T/snapshot/expected/real.snapshot.txt:418-419`; `T/broadcast/cases/door-final-state.ts:81-85`; `T/liveness/cases/names-nothing-borrows-no-one.ts:52` |
| every relation and type with its schema | S8 §3.3; S9 §9, §10 | `D/functions/broadcast.sql:10,14,26`; `D/functions/liveness_beat.sql:7,11`; `T/broadcast/cases/door-temporary-names.ts`; `T/liveness/cases/names-nothing-borrows-no-one.ts` |
| the foundation's schemas and `pg_catalog` only; no SQL from an argument; no polymorphic, `reg*`, `refcursor`; a setting fixed by name | S9 §10 "The rule for every door, completed"; B:565-567 | **sentences only** (list b, 1) |
| orphan; second signature | S4 §6 | `C/functions-pass.ts:80-85,100-101`; `T/passes/cases/functions-manifest.ts` |
| owner and grants kept; none stripped | S4 §10; S6 §3.4; S8 §10.1 | `C/functions-pass.ts:66-74` (no revoke); `T/liveness/cases/the-chain-again.ts:77`; `T/snapshot/cases/routines-policies-grants.ts:76` |
| reference: the two kinds; a file's form | P §2 A (P:64-67); S4 §4 | `C/passes.ts:15,26-39,66` |
| what the pass refuses, writes, removes, proves | S4 §5, §12.4-12.8, §12.13 | `C/reference-judgement.ts:127-139`; `C/reference-pass.ts:97-130,152-175`; `T/passes/cases/reference-*.ts` |
| `db/reference/` empty on purpose; `os.liveness` no vocabulary | S8 §3.6, §4; B:503-507 | `D/reference/.gitkeep` (the directory's one entry); `D/schema/0004-liveness.sql:8,29`; `T/roles/without-the-bench.test.ts:49-51` |
| `.gitkeep`; a pass without its directory | S4 §10, §12.12 | `C/passes.ts:70,76,86`; `C/run.ts:124`; `T/passes/read-passes.test.ts:305-309` |

### §4 The roles

| Text | Folds | True by |
|---|---|---|
| `os_owner` | S5 §4; S9 §9, §10; S10 §1 | `D/schema/0001-roles.sql:7`; `0002-os.sql:4-7`; `0005-broadcast.sql:15-21`; `0006-clock.sql:6`; `T/snapshot/expected/real.snapshot.txt:198-199,613-616,626-638,642,646-648`; `T/outside/expected/real.outside.txt:2`; `T/broadcast/cases/door-the-owner-outside-os.ts:71-75`; AR "default privileges" |
| `os_engine` and the eighteen | S8 §4; S10 §9.3 | `D/schema/0004-liveness.sql:34`; `D/functions/liveness_beat.sql:21`; `D/schema/0007-clock-engine.sql:4-13` (counted by a probe: 18); `T/snapshot/expected/real.snapshot.txt:420-421,433,437,475-477,486-489,498-499,508-510,527,544,562,569`; `T/clock/cases/the-logins-rights.ts:7` |
| `os_executor`, `os_intake`; `os_reader` | S8 §1 | `D/schema/0004-liveness.sql:34`; `D/functions/liveness_beat.sql:21`; `T/snapshot/expected/real.snapshot.txt:434-435,563-564`; AR "who holds what on each of the three schemas" (no `os_reader`) |
| logins: LOGIN alone, members of nothing; no table granted; `os.broadcast` | S5 §4, §8 B.3; S8 §4; S9 §9 | `D/schema/0001-roles.sql:8-11`; `T/roles/cases/the-roles.ts:92`; `T/liveness/cases/no-login-reaches-the-table.ts:46`; `D/functions/broadcast.sql:30`; `T/broadcast/cases/door-who-may-call.ts:68-73`; AR "who may EXECUTE" |
| the installer | S3 §5; S5 §3, §4 | `D/schema/0001-roles.sql:12`; `T/snapshot/expected/real.snapshot.txt:610,628,647`; `T/separation/expected/real.separation.txt:2,160,184` |
| passwords | P §2 A (P:68-69); S5 §6, §11 | `D/schema/0001-roles.sql:2-3`; `foundation/bench/src/logins.ts`; `T/roles/cases/the-install-step.ts` |
| what PUBLIC lost; what it still holds | S5 §3 (M2); S7b §4 | `D/schema/0002-os.sql:6-7`; `D/schema/0003-definer-functions-closed.sql:19-31,36-54`; `T/outside/expected/real.outside.txt:3-4` (and no `pg_proc` line); `T/separation/expected/real.separation.txt:23-26,119-134,147,150`; `T/outside/cases/the-third-file.ts:89`; `T/outside/cases/the-third-file-on-shapes.ts` |

### §5 The platform's facts

| Text | Folds | True by |
|---|---|---|
| the installer's attributes; acting as the owner; no change of owner; a grant that changes nothing | B §3 (B:59-61); S5 §3; S6 §3.5; S7 §3.6; S9 §3.2 | `T/separation/expected/real.separation.txt:224`; `T/snapshot/cases/what-the-chain-does-not-see.ts:53` (the superuser changes the owner). The warning: measured, **no case of its own** |
| only a superuser grants on `pg_catalog`; the three grants; the stop at `0006` | S10 §9.2.1, §9.6.1; B:616-621 | `T/clock/on-a-platform-closed-to-public.test.ts:98-135` (`:120` `CHAIN_RED file-failed applied=5`, `:135` `applied=2 standing=7`); `C/lock.ts:11`; `D/schema/0006-clock.sql:12` |
| USAGE on `realtime`; the view; the six columns | S9 §3.2, §9 (B1), §10 | `D/schema/0005-broadcast.sql:4-12,21-30`; `T/outside/expected/real.outside.txt:5-21`. The refused retype and drop: measured in S9 §10, **no case** |
| `alter role all … set` | S6 §3.12; S7 §3.11, §9.5 | measured twice (`piece-6/evidence/q6b-segv.out`, `piece-7/evidence/m7a.out` — named by the SPECs, not opened here); **cannot be a case** |
| what every login may do | S5 §3, §8 B.10, §11; S7 §3.10; S8 §3.3; S9 §3.9 | `T/roles/cases/what-a-login-can-do.ts:78,123`; `T/separation/cases/attempts-without-a-privilege.ts:94`; `T/broadcast/cases/door-temporary-names.ts`; `T/broadcast/cases/delivery-wake-by-notify.ts` |
| a sequence on rollback | S3 §12 "A limit" | `T/chain/cases/failing-files.ts:47` |

### §6 The four texts

| Text | Folds | True by |
|---|---|---|
| how each is read; the form; covered; the chain's roles | S6 §4.1, §4.2, §4.4, §11.1 | `C/snapshot/read.ts:21,28-39,60-71`; `C/snapshot/text.ts:6,39-42,81-86`; `C/snapshot/sql.ts:16-19`; `C/rows/text.ts:7`; `C/outside/text.ts:7,10`; `C/separation/text.ts:8`; `T/snapshot/cases/the-audit-reading.ts` |
| written by hand | S6 §6; S6c §6; B:95 | procedure — **no case** |
| the snapshot's lines | S6 §4.3, §11.1; S9b §3 | `C/snapshot/read.ts:42-52`; `C/snapshot/roles.ts`; `relations.ts`; `relation-parts.ts:58-61`; `routines.ts`; `types.ts`; `grants.ts:170-213`; `objects.ts`; `outside.ts:17-47`; `reference-and-ledger.ts:36-48`; `T/snapshot/cases/the-fixture.ts`, `the-tied-relations.ts` |
| what it does not see | S6 §9, §11.2; S9b §4 | `C/snapshot/roles.ts:7`; `C/snapshot/sql.ts:61-63`; `C/snapshot/relations.ts:68`; `C/snapshot/objects.ts:12-17`; `T/outside/cases/pinned-limits.ts:27`; `T/snapshot/cases/the-tied-relations.ts:132` |
| the outside text and the inventory | S6c §4, §10.1 | `C/outside/read.ts:15-21`; `C/outside/catalogues.ts:11`; `C/outside/held.ts:23-35`; `C/outside/text.ts:160-179`; `T/outside/expected/real.outside.txt` (24 lines); `T/outside/cases/the-build.ts:102-108`; `T/outside/cases/the-fifth-file.ts` |
| what it does not see | S6c §7, §9 | `C/outside/text.ts:49-54` (no digest in a line); `T/outside/cases/pinned-limits.ts:27,46` |
| the separation text | S7 §4, §10.1; S7b §9.1 C3 | `C/separation/read.ts:17-24`; `C/separation/roles.ts:19-44`; `C/separation/grants.ts:35-85`; `C/separation/ties.ts:33-67`; `C/separation/text.ts:11`; `T/separation/expected/real.separation.txt`; `T/separation/cases/text-clean.ts:26` |
| what it does not see | S7 §4 "Left out", §9.6-9.8 | `C/separation/grants.ts:24-31,60`; `T/separation/cases/attempts-without-a-privilege.ts` |
| the rows' text and "kept" | S6b §4, §5, §10.1 | `C/rows/read.ts:27-47`; `C/rows/text.ts:112-155,191-195,207-231`; `T/upgrade/cases/kept.ts`; `T/upgrade/upgraded.test.ts:137-145` |
| its limits | S6b §9, §10.2; S10 §6.8 | `T/upgrade/upgraded.test.ts:145`; the engine stopped: **a sentence** |

### §7 The proofs

| Text | Folds | True by |
|---|---|---|
| 1 — clean | P §2 A (P:70-73); S6 §1; S6c §1; S7 §6 B.1; S13 §8.4 | `T/snapshot/cases/clean.ts:72-73`; `T/outside/cases/the-build.ts:90,102-108`; `T/separation/cases/text-clean.ts:17,26`; `foundation/bench-command/src/steps.ts:102-107` |
| 2 — a failed file | S3 §6.7, §12 "A limit"; B:191-192 | `T/chain/cases/failing-files.ts:25,47`; `T/upgrade/upgraded.test.ts:123` |
| 3 — upgraded equals clean | S6b §7; S8 §7; S13 §8.4, §9.6 | `foundation/bench-command/src/steps.ts:130-149`; `foundation/bench-command/src/upgrade-from.ts:33-54`; `foundation/bench-command/src/rows-given.ts:48-78`; `T/upgrade/real/rows.sql`; `T/upgrade/upgraded.test.ts:111-145`; `T/upgrade/clean.test.ts:49` |
| 4 — a database not built here | P §2 K (P:425-427); S6 §8, §11.2; B:306-309 | a rule of reading — **no case**; the bench follows it at `steps.ts:104-105,144-145` |

### §8 Changing the chain

| Text | Folds | True by |
|---|---|---|
| 1 — the file first | S7b §4; B:472-474 | `T/snapshot/expected/real.snapshot.txt:600-606` (the hashes) |
| 2 — what moves | S6 §7, §11.2 (B6); S6c §7; S7 §4 "What a line costs"; S8 §5 T2, §5a E1; S13 §7.4 | `T/snapshot/fixtures/the-chains.ts:22`; `T/snapshot/fixtures/changes.ts:33`; `T/auditor/fixtures/the-lists.ts:1-5`; `T/outside/cases/the-fifth-file.ts:9-16`; `T/upgrade/cases/the-texts.ts:37`; the files that spell `standing=7` or `functions=2`: found by `grep -rl` in `T/` (21 and 11 files) |
| 3 — a kind with no lines | S6 §11.2 (A5); S6b §10.2 (A1) | **a sentence** |
| 4 — every directory | B:569-571 | **procedure** — see disagreement 8 |
| 5 — the lock commit | S6 §7; S2 (by B:163-167); S10 §7.3; B:624-626 | `foundation/lock/src/lock.ts:22-69`; `foundation/lock/src/structure.ts:30` |
| 6 — verify | B §5 (B:111-114); B:896-898 | `foundation/lock/src/verify.ts:44-45,139`; `foundation/lock/src/cli.ts:3-5` |
| the lock | P §2 K (P:416-419); S6 §3.10, §7 | `foundation/locks/piece-6.json` (keys `dirs`, `protected`, `cases`); `foundation/lock/src/making.ts:14,88` |
| `pnpm foundation:bench` | S13 §8.2-8.6, §9.1, §9.8 | root `package.json:15`; `foundation/bench-command/src/steps.ts:100-158`; `command.ts:211-229`; `opening.ts:38-49`; `T/bench-command/fixtures/the-plants.ts:206` |

### §9 What is open

Each row is a row of P §12 (P:1246-1268): the functions pass — P:1257 · the first change to a populated table —
P:1258 · the lock functions and `pg_notify()` — P:1259, P:1263 · what every login may do — P:1267 · the installer's
login and `alter role all … set` — P:1268 · the inventory's digests — P:1264 · the company's platform — P:1263 ·
the clock's upgrade — P:1262 · the wall — P:1252 (with S13 §9.5 item 4 for the working rule).

## 2. (a) Disagreements — a contract says one thing, the tree another

Fifteen. In each, the text follows the tree.

1. **The upgrade's anchor.** `piece-6b/SPEC.md` §7: "It begins at `46115fd119f23b07baef3d462e448c0cdba76f0e`"; B:517
   (piece 8's Done): "`from.txt` moved to `2cbc814f`". Tree: `T/upgrade/real/from.txt:1` is
   `a32292c9d039b0e2f050e7ad57f70037e027dd4b` — moved twice more, by `45bbda0e` and `89a510a9`. 6b §7 asks that a
   move "says why in that piece's record": the reason stands in those two commits' subjects; B names the new anchor
   once (B:822) and records no reason. **UNVERIFIED** whether a record beside BUILD.md holds it — only BUILD.md
   and `git log` were searched. Written: `a32292c9`.
2. **The third file's name and what it holds.** `piece-7b/SPEC.md` §1: "`db/schema/0003-old-definer-functions-closed.sql`",
   §4 "one `do` block", §2 "Default privileges rewritten to name every role — **not carried**". Tree:
   `D/schema/0003-definer-functions-closed.sql`, whose line 54 is `alter default privileges for role %I revoke
   execute on functions from public` — the file itself now sets the installer's default; its hash in the ledger
   line is `3af9f1be…` (`real.snapshot.txt:602`), not the SPEC's `1715c0fb…`. Written: the tree's file.
3. **What the third file closes on the bench, and the texts' sizes.** `piece-7b/SPEC.md` §1.4: "the 22 `grant
   function … to PUBLIC` lines leave the real separation text; the real outside text is the file's 352 lines";
   B:460: "the real separation text is 373 lines … the real outside text is the file's 352 lines";
   `piece-10/SPEC.md` §9.8: "`SNAPSHOT_EQUAL lines=658` … `OUTSIDE_EQUAL lines=374`, `SEPARATION_EQUAL lines=380`".
   Tree: `real.outside.txt` is 24 lines and holds no line of `pg_proc` (`T/outside/cases/the-build.ts:108` pins
   `OUTSIDE_EQUAL lines=24`); `real.separation.txt` 234 lines; `real.snapshot.txt` 656. Written: "on today's bench
   it finds nothing to close"; "24 lines".
4. **The guard's refusals.** `piece-3/SPEC.md` §6: "The company's and the old bench's clusters are refused by the
   bench by name, whatever a list says"; §9a: "each of the bench's four reasons has its line". Tree:
   `foundation/bench/src/guard.ts:5` — `RefusalReason = "not-listed" | "unreadable"`, `:19` "The list is the only
   authority"; `T/chain/answer.test.ts:74-75` pins the two. Written: two reasons, the list alone.
5. **"Leaves nothing behind."** P:72: "a second proves a failed file leaves nothing behind". Tree:
   `T/chain/cases/failing-files.ts:47` — "a failed file that drew from a sequence standing before it leaves it
   advanced, the one thing it leaves". Written: the exception, in §5 and §7.
6. **"Never edited."** P:61: "an applied file is never edited". B:329-330 allows it "unless the lead moves
   `from.txt`", and the tree's history shows six of the seven files changed in place before an anchor held them
   (`git show --name-status`: `46115fd1` 0001 · `2e5007ff`, `07bf5a16` — renamed and changed —, `a32292c9` 0003 ·
   `2cbc814f` 0004 · `ebb62538`, `07bf5a16` 0005 · `671938d2` 0006 and 0007). Written: "applied" means held
   by the chain at the anchor; the lead's move, with its two limits.
7. **Which file writes a login's row.** B:526 and B:567-568: "a row its login needs is written by the schema file
   that makes the login". Tree: the three rows of `os.liveness` are written by `D/schema/0004-liveness.sql:30-33`,
   the file that makes the table (its own comment, `:6-7`: "A row is born with the thing it shows, in the file that
   makes that thing"); the logins are made by `0001`. Written: BUILD's rule for a login made from now on, with the
   three first rows named as `0004`'s.
8. **The directories a new file reaches.** B:569-571: "it reaches `snapshot`, `outside`, `upgrade`, `separation` …,
   `roles`, `liveness`, `broadcast`". Tree, beside those: `T/clock/on-a-platform-closed-to-public.test.ts:120,135`
   spell the chain's counts; `T/auditor/fixtures/the-lists.ts:1-5` — "a relation, function or type the chain adds
   turns the proof red until it is named here"; `T/bench-command/fixtures/the-plants.ts:206` — a fourth schema is
   red at the look. Written: every directory, the auditor's lists named.
9. **"Four case files."** B:571-572: "A function file added changes the chain's verdict (`functions=N`) in four
   case files". Tree: `functions=2` is spelled in eleven files (four of `bench-command/`, two of `liveness/`, two of
   `outside/`, one each of `clock/`, `separation/`, `snapshot/`). Written: "every … a case spells".
10. **A helper's name.** B:523: `dropTheRealChainsDoor`. Tree: `T/snapshot/fixtures/changes.ts:33` —
    `dropTheRealChainsDoors`. Written: the tree's.
11. **How a schema file says the owner's role.** `piece-5/SPEC.md` §4: "Every later schema file that makes something
    in `os` says `set role os_owner` itself". Tree: `set local role os_owner` in `0004:10`, `0005:22,28`, `0006:7`,
    `0007:3`; `set role` only in `0002:5`. Both hold (a file is one session and one transaction). Written: `set
    local role os_owner`.
12. **`os_reader`.** P:88: "the read role". Tree: it holds nothing — `real.snapshot.txt:562-564` grants USAGE on
    `os` to the three other logins only; AR lists it among no holders. Written: "nothing".
13. **The first door's setting.** `piece-8/SPEC.md` §4, never corrected in that file: "`search_path = ''`". Tree:
    `D/functions/liveness_beat.sql:8` — `pg_catalog, pg_temp` (piece 9's correction; B:527-528 says so). Written:
    the tree's.
14. **"The runner reads no environment variable."** `piece-3/SPEC.md` §6. Tree: true of the run; the package's
    `chainAt` hands git the caller's `PATH` (`C/revision.ts:33`), and two leftovers are named by S3 §12a
    (`PGPASSWORD` or `~/.pgpass` for an address without a password; `NODE_PG_FORCE_NATIVE`). Written: "the
    caller's shell chooses nothing of a session" — the code's own sentence
    (`closed-to-the-environment.ts:1-2`) — and nothing of `chainAt`.
15. **"Partitioned tables … none has a case."** `piece-6/SPEC.md` §9. Tree: the real text holds two
    (`real.snapshot.txt:630,634`, kind `p`, with `partition-key` and `partition-of` lines). Nothing was written of it.

## 3. (b) Unpinned — rules of the text that no locked test holds

Sixteen. Looked: `grep -r` over `foundation/tests` for the words named, and the case files listed in the map.

1. **The door rule beyond the two real doors.** "Objects of the foundation's own schemas and `pg_catalog` only",
   "no SQL built from an argument", "no polymorphic, `reg*` or `refcursor` parameter", "a setting fixed by the
   door, by name" live as sentences (B:565-567; S9 §10). `refcursor`, `polymorphic`, `anyelement`: no hit in
   `foundation/tests`. The setting and the schema on every name are pinned for `os.broadcast` and
   `os.liveness_beat` alone (`T/broadcast/cases/door-final-state.ts:81-85`,
   `T/liveness/cases/names-nothing-borrows-no-one.ts:52`); no test reads every file of `db/functions/`. A new
   door's body is held only by the expected snapshot a hand writes for it.
2. **"It says `set local role os_owner` itself."** Held by the server on this bench (the installer has SET without
   INHERIT; `T/roles/cases/passes-as-the-owner.ts:61`), not by a test of the files. Under an installer that
   inherits or is a superuser a file that forgets would pass and make objects of the installer's.
3. **The anchor's move** — only the lead, in a lock commit of its own, with the reason, never once a kept database
   holds the chain. `foundation/bench-command/src/upgrade-from.ts:6`: the step "judges none".
4. **The order of work in §8** — the file written first and kept out of the tree; every directory run before the
   lock commit; expected texts written by hand. Only "nothing else in a lock commit" is code
   (`foundation/lock/src/structure.ts:30`).
5. **`create index concurrently` fails in a chain file.** Measured (S3 §3). `concurrently`: no hit in the tests.
6. **"No secret stands in a body, a comment or a default."** The one test is the `password` pattern
   (`T/roles/without-the-bench.test.ts:55-59`).
7. **Forced row security lifted and put back in the same file.** Obeyed by two fixture files; no rule reads a
   real file (P:1258 carries it).
8. **"A row a login needs is written by the schema file that makes the login."** A sentence.
9. **No range type in `os`.** The extension is pinned (`T/roles/cases/what-a-login-can-do.ts:78`); the range type
   is S4 §12's "not built".
10. **No chain file writes into `realtime.messages`**, and **a schema beside `os` is made `authorization
    os_owner`**, and **a kind without lines gets its reading first** — three sentences (S6c §9; S6 §11.2; S6b
    §10.2). `0006` obeys the second.
11. **The rows' text is taken with the engine stopped.** A sentence (S10 §6.8); nothing runs an engine yet.
12. **`alter role all … set` is never run.** No test can hold it.
13. **The four text commands' `…_REFUSED target-<reason>` lines, and `CHAIN_REFUSED target-moved` as a run's
    ending.** `REFUSED target-` in the tests: `T/chain/answer.test.ts:68-75` (the pure line) and a stand-in model
    only. S7 §6a.1 and S6b §10.2 say so of two of them.
14. **`pnpm` without `-s` adds a line to stdout** (S3 §12.9); **a grant of the installer's that warns and changes
    nothing** (S7 §3.6, S9 §3.2 — the warning's words stand in four test files for other roles and objects, no
    case states the rule); **the platform refused a retype or a drop of the six columns** (S9 §10; `used in a
    policy definition`: no hit). Three measurements, no case.
15. **Proof 4's sentence** — a database not built here is believed only on a green chain and an equal snapshot. A
    rule of reading for stage 5 and the restore drill; the bench command obeys it, nothing tests the rule.
16. **`db/reference/` is empty on purpose.** A test holds that the directory stands with its `.gitkeep`
    (`T/roles/without-the-bench.test.ts:49-51`); none holds that it has no other file.

## 4. (c) Left out — what the SPECs hold and the text does not

1. The column conventions of P §2 A (uuid keys, numeric money, CHECKed vocabularies, no cascade out of a log) —
   the chain judges none of them; they belong to the texts of the holding's shape and the work model.
2. Append-only for everyone, the tombstone, sign-up closed, construction and company apart (P §2 A) — not built
   in stage 0; identity's and stage 5's.
3. Every carry list (§2 of each SPEC) and everything said of the earlier system — the boundary.
4. Piece 7's attempts in numbers (504 objects, 936 statements), the 22 definer functions, `net` as a shared
   outward door, the old runtime logging in as the installer — the bench holds no earlier schema today; what
   stays true stands in the separation text's own lines.
5. The line grammar of each text, kind by kind (S6 §4.3, S6c §4.2-4.3, S7 §4, S6b §4) — the text names what a
   line is of; the grammar is the code's and the expected texts'.
6. The library's exports and types (`applyChain`, `readChain`, `compare`, `snapshotOf`, `keptOf`, `inventoryOf`,
   `outsideOf`, `inLinesOf`, `separationCheckOf`, `chainAt` and its three refusals).
7. The detail of each offence kind (`renamed` only when exactly one new file carries the hash, and the like).
8. The reference pass's finer rules: its judgement's order, its messages, the circle, deferred constraints, row
   security off, `extra_float_digits = 1` (which no locked case pins), the key's included columns.
9. The functions pass's finer rules: the head's exact white space, `reset role` and `reset all`, the message
   `the file did not make or replace exactly os.<name>: …`.
10. The lock's wait as an upper bound; `ledger-moved` and `target-moved` explained; a lost lock thrown (exit 1,
    seen by probes only).
11. The install step's inside: the verifier as a parameter, the log kept clean, `cannot-log-in`, the file's rules.
12. `os.liveness` and `os.broadcast` as subjects — their columns, refusals and delivery belong to "events and
    liveness"; here only what they hold of the chain's rules.
13. The clock's file as the library's text byte for byte, the two CHECKs on `queue`, why each of the eighteen is
    needed — "the engine".
14. The bench's auditor login (`dxb_bench_auditor`) and the look's six rules — the bench's, not the chain's; one
    sentence of §8 names what binds a builder.
15. The bench command's step table, its bounds, its witness, its stop and removal rules, `BENCH_STOPPED`.
16. The lock tool's offence kinds, `--anew`, `--keep`, `NOTE lock-remade`.
17. The limits of each text that no file of the chain can meet today: `fdw` and `server` grants, a large object's
    identity, `money` and `lc_monetary`, a `json` value holding `\u0000`, a partition outside the covered schemas,
    a temporary object of another database, a security label's provider.
18. A refused grant on a language turning its ACL from default to stored (S7 §10.3.4) — true, and no file needs it.
19. The loopback `trust` inside the database container; the platform's statement logging — stage 5's list.
20. Who passes row security on `realtime.messages`, the tenant's limits, a "look" lost, the open sign-up — "events
    and liveness" and "identity and authority".
21. Costs, hands, audits, dates of pieces, commit ids of the build — history.
22. The line counts of the three real texts (656, 24, 234 today) but the outside text's — they move with every
    file and change nothing a builder does.

## Corrected after the audit's fixes — 2026-12-08, at `2c08d132` (the lead, session 10ea15d2)

The draft became `foundation/contracts/the-chain.md`. What changed against the map above, each read at its source:

| Text | Why | True by |
|---|---|---|
| the head — the revision | every lock made again after the fixes | `git log -1 2c08d132` |
| §1 step 3, the ledger's paragraph — positions 0…n, a second `ledger` row | piece 14's SPEC §6.3 item 1, §6.9 | `C/ledger.ts:113-136` (`row.position !== at + 1`); `T/chain/cases/the-positions.ts` |
| §3 a function file — other routines fail the pass; other statements are the case's | SPEC §6.3 item 4, §6.9 | `C/functions-pass.ts` (`notItsOwn`, `EVERY_ROUTINE`); `T/passes/function-files-hold-their-function.test.ts`; `T/passes/fixtures/the-statements-of-a-file.ts:207-225` (`on function os.<name>(…)`) |
| §3 its grants are what its file says; the refusal's sentence | SPEC §6.3 item 2, §6.9 | `C/functions-grants.ts` whole (`THE_REVOKES`, `STILL_STANDING`, `takeBackTheGrants`); `T/passes/cases/functions-grants-taken-back.ts`; `T/liveness/cases/the-chain-again.ts` |
| §3 what a machine judges of the door rule | SPEC §6.3 item 3, §6.9 | `T/liveness/cases/every-door-in-the-house-form.ts:1-17` |
| §5 who can take a grant back | measured by the chain's hand | `evidence/14fix-N-measured.out`, `-2.out`; SPEC §6.9 |
| §8 item 5 — a test reaches product code through its package; one command, explicit paths | met at this piece's re-lock; BUILD's rule for whoever commits beside another session | `foundation/lock/src/making.ts:83`; `evidence/14fix-B2-red-before.log`; B 223–225 |
| §8 the lock — the collection whole; `verify --rev` before the re-lock | SPEC §6.1, §6.9 | `foundation/lock/src/whole.ts`; `T/lock/verify-all-whole.test.ts`, `verify-one-candidate.test.ts` |
| §8 the bench — `BENCH_STOPPED`, `BENCH_INSTANCE …`, the rows' guard | SPEC §6.4, §6.9; piece 13's SPEC §8.2 | `foundation/bench-command/src/command.ts:38,231,261`; `rows-given.ts:89-107` |
| §9 — the strip's row gone; the company's row, the platform's baseline, the first seed, `pg_maintain`, the wall | SPEC §6.5, §6.6, §6.7 | the rows named there |
