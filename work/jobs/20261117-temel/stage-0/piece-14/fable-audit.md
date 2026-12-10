# Stage 0 audit — one pass, read-only

**No finding blocks the stage (A = 0), but every verdict here rests on reading, not on a run.** My box had only file reading and search: no `git`, no typecheck, no `nft`, no bench. Anything that needed one of those is marked UNVERIFIED. Nothing was written, and none of the three forbidden files was opened.

## Question 1 — what the ground must guarantee

From the plan's words alone, the ground must guarantee six things:

- **What the files say is what stands.** A ledgered file is applied once, whole or not at all, and the database's state is judged by a committed text, not by the runner's own word.
- **Every write is on the bench.** Identity is proved on the same connection before a write, and nothing is removed by name.
- **One runner at a time.**
- **Every proof can go red**, and a judge cannot be changed by what it judges.
- **Rules for later builders are cases, not sentences.**
- **A green names exactly one revision and is repeatable.**

Stage 1 could be built on something false in six ways:

- a proof that is vacuous today (the real upgrade applies nothing);
- a test that stands under no lock;
- a house rule that only the two existing doors are tested against;
- privilege the runner keeps but no file states;
- platform state that no committed text pins;
- a green that needs a side ritual (the port holder).

## Findings

### B1 — No rule holds every test file under a lock (questions 3a, 3d; open point 5)

- **Claim:** the bench command runs every proof, and a piece cannot be green in `verify --all` while the battery ran other tests.
- **Verdict:** STANDS at HEAD; REFUTED as a rule.
- **Finding:** `foundation/lock/src/verify.ts:123-141` compares the inventory with the lock files only. `foundation/lock/src/judge.ts:74-80` closes a directory only for a lock that names it. A stage-1 builder who adds `foundation/tests/<new>/` gets tests that run only in step 26, on the working tree and its installed `node_modules`, while `LOCKS_GREEN` stays true. Piece 13 SPEC §9.1 item 1 leans on "the locks judge clean copies", which is false for such a directory.
- **Evidence:** 98 `*.test.ts` files found, equal to the battery's 98. The locked cases sum to 225+279+131+219+55+462+175+30+77+28+242+881 = 2,804, equal to the battery's 2,804. So there is no gap today; nothing keeps it so.
- **Correction:** one refusal in `verify --all` (or one case): every `foundation/tests/**/*.test.ts` of the candidate tree lies under some lock's `dirs`.
- **Class:** B.

### B2 — Open point 2: take the strip

- **Claim:** a green `chain up` leaves each door's ACL as its file states it.
- **Verdict:** REFUTED.
- **Finding:** `foundation/chain/src/functions-pass.ts:66-74` re-applies with `create or replace`, which keeps the ACL. The door files end in additive statements (`revoke all … from public; grant execute … to …`). A grant removed from a file's text, or added by hand, survives every later run.
- **Consequence for stage 1:** EXECUTE per login is the whole authority model. With one upgrade anchor, a grant added at one delivered revision and dropped at a later one gives clean = upgraded on the bench. A database upgraded step by step keeps the stale grant, and only `snapshot --check` on that database would show it.
- **Evidence:** the file lines above; piece 8 SPEC §10.1 names this "a better way, not taken here … the stage's to weigh".
- **Correction:** inside the pass's transaction, before a file's text, revoke EXECUTE on that function from every grantee but its owner, PUBLIC included. Refuse if a grant remains that the installer cannot revoke. This changes the function-grant half of piece 8's §10.1 case, so it needs a lock commit. Schema USAGE drift stays the snapshot's.
- **Class:** B.

### B3 — A function file may carry any statement after its function (question 5)

- **Claim:** `CHAIN_GREEN` means nothing unledgered was applied.
- **Verdict:** REFUTED.
- **Finding:** `foundation/chain/src/passes.ts:51-60` checks only that a file begins with its own function. `functions-pass.ts:46-54` watches `pg_proc` rows only. A tail such as `grant select on os.x to os_reader` or an `update` is applied on every run, in no ledger row and under no hash. Only a snapshot diff would show it, and only if it lands in the covered set.
- **Evidence:** the lines above; I found no weighing of this in the piece 4, 5, 8 or 9 SPECs.
- **Correction:** a check in the pass, or a case, that a function file changes nothing but its own function, its ACL and its comment.
- **Class:** B.

### B4 — The door rule is a case for two doors and a sentence for the next (question 3b)

- **Claim:** the house form of a door is held for later builders.
- **Verdict:** REFUTED for new doors.
- **Finding:** the cases name the two existing doors: `foundation/tests/broadcast/cases/door-final-state.ts:38,81` and `foundation/tests/liveness/cases/names-nothing-borrows-no-one.ts:49`. Nothing enumerates the functions of `os` from the catalogue. A stage-1 door without the fixed `search_path`, or with EXECUTE open to PUBLIC by a later grant, turns nothing red until someone reads the snapshot diff.
- **Correction:** one catalogue-sweep case over every function in `os`: definer, `search_path = pg_catalog, pg_temp`, no EXECUTE for PUBLIC, no polymorphic, `reg*` or `refcursor` parameter.
- **Class:** B.

### B5 — Open point 4(d): three bench refusals have no case

- **Claim:** every refusal of the bench is built, by PLAN §2 K's own definition.
- **Verdict:** REFUTED.
- **Finding:** three guards have no case:
  - `foundation/bench/src/make.ts:77-80` — the network that binds another address;
  - `make.ts:128-132` — two servers answer;
  - `foundation/bench/src/instance.ts:87-91` — the recorded database answers another identity.
- **Evidence:** `ExposureRefused` appears in tests only at `foundation/tests/bench/pure-decisions.test.ts:8,201`, as an answer-table row. A search of the tests for these guards' messages finds nothing. Exposure has a second, cased net (`exposedBeyondLoopback`), so the gap is the cases, not the wall.
- **Correction:** three pure cases with planted answers.
- **Class:** B.

### B6 — Piece 14's own records are still owed

- **Claim:** the stage's records say what stands.
- **Verdict:** REFUTED as of this tree.
- **Finding:**
  - `piece-14/OPEN-CONDITIONS.md` (SPEC §3 item 4) does not exist.
  - `foundation/contracts/the-chain.md` does not exist. It lies under a judged path, so the kept whole at `eff148fa` cannot be the final one.
  - The kept run's record carries no line showing the holder ran, yet SPEC §3 item 2 requires the verdict's first line to say so.
  - No record says the real upgrade has never applied a file through the command (see C4).
- **Evidence:** file search of `piece-14/**` and `foundation/contracts/**`; search of the run's record for the keeper finds nothing.
- **Correction:** write the two files; rerun the whole after the contract commit; keep the keeper's `KEEPER_HOLDS` line with the final run; state the upgrade sentence.
- **A note on the "final revision" definition:** it allows only three paths to change afterwards. Another session's commit elsewhere in the tree would break it without touching the stage. "No judged path changes" would say the same thing more safely.
- **Class:** B.

### B7 — `foundation/tsconfig.json:15` lists packages by hand (open point 5)

- **Claim:** step 01 typechecks the foundation.
- **Verdict:** STANDS today; REFUTED as a rule.
- **Finding:** a new stage-1 package directory that is not listed is run by Node (type stripping) and never typechecked, and step 01 stays green.
- **Correction:** one case that every `foundation/*/src` is in `include`. The file is protected by the locks, so a case is cheaper than a glob.
- **Class:** B.

### B8 — A make can adopt an unlabelled volume

- **Claim:** a make adopts nothing (piece 1 SPEC §4, lines 259-266).
- **Verdict:** UNVERIFIED (read, not run).
- **Finding:** `foundation/bench/src/removal.ts:46-62` age-checks found containers and labelled volumes. A pre-existing volume with the CLI's name but no label is invisible to `statusOf`. It would be mounted by the new container, recorded as the instance's, and removed by `down` (`removal.ts:74`). The "new" database would not be new. The SPEC weighs mounted volumes for removal, not for a make.
- **Correction:** after start, refuse a mounted volume that lacks the label or predates `startedAt`.
- **Class:** B.

### C1 — Open point 3: `pg_maintain` on `os.liveness`

- **Claim:** no member could lock the table and stall beats.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION; rightly left.
- **Finding:** in PostgreSQL 17, MAINTAIN permits `LOCK TABLE` in any mode. To hold the lock, a member must also name the table, which needs USAGE on `os`. `pg_maintain` has no member, and only the superuser can add one.
- **Evidence:** `the-auditors-reading.out` shows no members of `pg_maintain`. The separation text holds every membership line, so a change turns `SEPARATION` red.
- **Correction:** none here. Stage 1's liveness work should give the beat a wait bound (`lock_timeout`).
- **Class:** C — the platform's, stage 5. PLAN §12 carries it only as piece 14's row.

### C2 — Platform state that none of the four texts pins (question 6)

- **Claim:** `BENCH_GREEN` would go red if the reading changed.
- **Verdict:** REFUTED for a named set.
- **Finding:** the three real texts hold role attributes, memberships, event triggers and database grants to PUBLIC. They do not hold:
  - per-role and per-database settings (`authenticated statement_timeout=8s`, `anon 3s`, `app.settings.*`);
  - the extension set and versions;
  - server settings and other databases.

  A chain file that changes such a row shows once in the outside text as "that and where"; a later change to its value is invisible. This matters for stage 1: the dashboard as `authenticated` stands on an 8 s timeout that no text holds.
- **Evidence:** a search of `real.snapshot.txt`, `real.outside.txt` and `real.separation.txt` for `statement_timeout`, `jwt` and extension lines finds nothing.
- **Class:** C — stage 1 (identity) and stage 5 (platform config); no PLAN §12 row names it.

### C3 — The one-runner lock is session-level

- **Claim:** two runners cannot run together.
- **Verdict:** STANDS on the bench (direct connection; the ledger's primary key is the real exclusion, `foundation/chain/src/ledger.ts:143-149`).
- **Finding:** `foundation/chain/src/lock.ts:44-58` holds a session advisory lock. Through a transaction pooler that lock is meaningless.
- **Class:** C — stage 5 (the company database's connection); no PLAN §12 row names it.

### C4 — The real upgrade applies nothing (open point 5, question 7)

- **Claim:** the upgrade with rows is proved.
- **Verdict:** STANDS for the mechanism; REFUTED for the real chain.
- **Finding:** the mechanism is a case: the upgrade tests apply files (7 `applied=[1-9]` matches in `foundation/tests/upgrade/`), and `from.txt` and `rows.sql` are protected. On the real chain the anchor already holds every file. Two things are sentences only: that the anchor is not moved past a new file (`foundation/bench-command/src/upgrade-from.ts:1-6` "judges none"), and that `rows.sql` gives rows to the table a change touches. Today it has two updates of `os.liveness` only.
- **Evidence:** the kept run's `lines.txt`, step 20: `CHAIN_GREEN applied=0 standing=7 functions=2`.
- **Class:** C — stage 1, whose first schema file is the first real upgrade; PLAN §12's "real upgrade + inventories" row.

### C5 — Open points 6 and 7: the holder and the wall

**Open point 6 — a green under the holder is a valid judgement of the revision.**
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** the holder touches nothing the command judges. But the command is not repeatable on this machine without it, so SPEC §3 item 2 is right only if the final run's record carries the holder's line (B6).
- **Evidence:** `port-keeper.py` binds the four ports and never listens. `keeper-measured.out`: without the keeper, timeouts came from source ports 54422 (three times) and 54322; with it, from none of the four.

**Open point 7 — `ct state new` keeps the purpose for opening a connection.**
- **Verdict:** UNVERIFIED (`nft` not runnable here).
- **Finding:** a SYN is always `new`, and the chain at −150 runs after conntrack. The edit newly lets through `invalid` and `untracked` segments, and packets of a connection established before the rule loaded. None of these can open a connection, but a `notrack` rule elsewhere would open the wall for its flows.
- **A tighter one-line form:** leave the four drops unchanged and add `ct direction reply return` before them. Only answers to connections this machine opened pass; new, invalid and untracked are still dropped.
- **The after-edit check:** it must publish a throwaway listener on one of the four ports and see the timeout and the counter move. Nothing listens there today (the keeper could bind all four), so "still refused" alone would be vacuous.

- **Class:** C — the machine's; PLAN §12's timeout-cause row.

### C6 — Open point 4(a): removal's authority

- **Claim:** label plus creation after the make's start is enough.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION; rightly left.
- **Finding:** under the host lock, only another stack carrying the bench's own project id on the same Docker daemon could be hit (`removal.ts:46-62`).
- **Correction:** one sentence for stage 5: the company stack never carries project id `DxB_Foundation` on this daemon.
- **Class:** C — stage 5; PLAN §12 carries it only as piece 14's row.

## Claims that stand, or that I could not judge

| Question | Claim | Verdict | Evidence or reason |
|---|---|---|---|
| 2 | The six PLAN §12 rows that land in piece 13 are built with a proof | STANDS | Locks 1–11 and 13 are in the inventory; the kept run shows both inventories and the removal. Piece 14's three rows are weighed above. |
| 4 | Piece 1: the guard cannot be made to write on another database | STANDS | `foundation/bench/src/guard.ts:29-40` reads identity on the same connection. The residue is B5 and B8. |
| 4 | Piece 2: the judge cannot be softened by the candidate | STANDS | `verify.ts:76-84,105-109`: judge extracted at the lock commit and self-checked. `work.ts:153-168`: bytes come from objects, written `wx`. `run.ts:25`: env is PATH and HOME. Not read: `lock.ts`, `making.ts`, `lockfile.ts`, `imports.ts`, `shape.ts`. |
| 5 | A failed file leaves nothing but sequences | STANDS | `foundation/chain/src/run.ts:45-61`; case at `foundation/tests/chain/cases/failing-files.ts:47`. |
| 5 | `CHAIN_GREEN` alone can be said of a hand-changed database | STANDS as decided | The verdict is the snapshot's. |
| 6 | No chain login reaches wider than PLAN §2 A / §2 C plus piece 10 | STANDS | `os_engine`'s 18 rights match `0007`; `os_reader` holds nothing. The installer's default ACL on functions comes from `db/schema/0003-definer-functions-closed.sql:54` and is cased at `foundation/tests/outside/cases/the-third-file.ts:112`. |
| 9 | The seat trial "passed"; runtime version matches | STANDS | Receipt at `ec5176eb`, `dirty false`, binary 2.1.337; `pnpm-lock.yaml` has SDK 0.3.337. Whether seat code changed since is UNVERIFIED; the SPEC §3 item 3 rerun covers it. |
| 10 | No false `BENCH_GREEN` from the verdict logic | STANDS | `command.ts`, `a-run.ts` and `opening.ts` are consistent. Residue: `a-run.ts:23` does not see index flags or ignored files; only step 01 is exposed, since step 27 re-judges the commit. |
| 10 | The split of `359ee066` is verbatim | UNVERIFIED | No `git`. |
| 10 | The narrowed rule of `closed-to-the-environment.ts` is safe | STANDS | A word given with a value is never falsy, so the driver never falls back to the environment. This rests on recalled driver source, not read. |
| 8 | SIGKILL of only the CLI on a failure path | STANDS, rightly left | `a-stopped-proof-on-a-real-instance.test.ts:90,138`: the case has already failed; `afterAll` removes the instance. |
| 11 | No test is skipped or focused | STANDS | A search for `skip`, `only`, `todo` and `fails` in the tests finds one match, a planted string in a lock test. A full sweep of the 98 files for cases that cannot go red was not done: UNVERIFIED. |
| 4b | Lock 7 reads fixtures only lock 6 protects | STANDS, rightly left | The stage's judge is `verify --all`. |
| 4c | The lockfile resolves vitest's optional peers | STANDS, rightly left | `jiti`, `jsdom` and `lightningcss` are resolved, not loaded; prune at the next lockfile change. |
| 5 | `INSTANCE_ABSENT`, lock runner's SIGKILL, `--rev` twice, git variables twice | STANDS, rightly left | None yields a false verdict; a left network or instance makes the next make red. |
| 12 | BUILD's older line counts (352, 373) | STANDS as records | The tree shows 24 and 234 after the cut; BUILD's own note calls them history. |

A = 0 · B = 8 · C = 6
