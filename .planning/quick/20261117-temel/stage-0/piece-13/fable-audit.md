# Audit — piece 13 (13a–13d), one blind pass

**How this was done.** This session had read and search tools only. Nothing was run: not the typecheck, no node probe, no `git show`. Everything below is from the files as they stand and the kept records; `node_modules` (the driver's source) was not readable here. Anything that needed a run is marked UNVERIFIED.

## 1. Risks, from the plan and contract alone

- **The command.** A green can be false if a step is judged on something weaker than its named answer, or if the revision named is not the one that ran. It can also be false if the tree moves under a 47-minute run, the removal is reported without being looked at, or a stop still ends green. A repeated red can be normalised into "run it again".
- **The login.** "Reads whole, writes nothing" fails through any attribute wider than its grants (BYPASSRLS is cluster-wide), through PUBLIC's reach, or through a call that says "set" without having granted. The password or verifier can leak through a log, an error or a file race. The role can leak into the chain's texts.
- **The lock tool.** `--anew` moves the lock commit, so it can move past history that should stay judged. A newer file read by an older judge can protect nothing, or everything. A reason can be dropped or disguised.

## 2. Findings

### A1 — `BENCH_GREEN rev=X` can name a revision the locks did not judge · REFUTED · class A
- **Finding.** HEAD and the tree's state are read once, in the opening (`foundation/bench-command/src/command.ts:82`, `:86`). Step 27 passes the word `HEAD` (`steps.ts:116`), which the lock tool resolves when it starts (`foundation/lock/src/cli.ts:52-53`). The verdict prints the opening's id (`command.ts:198`). Nothing re-reads HEAD or the status before the verdict, and `LOCKS_GREEN pieces=N` names no revision (`lock/src/verify.ts:139`).
- **Scenario.** Another session commits during the run. If the 13e lock commit lands while a whole on its parent is in flight, the locks judge the new HEAD (owed=0) and the line says `BENCH_GREEN rev=<parent>`, which has owed=1. Likewise, an untracked file appearing under `foundation/` after the opening is run by the battery.
- **Evidence.** `13d-bench-whole.out:29-30`: the battery took 1,457 s and the locks 1,320 s, so HEAD is re-resolved about 25 minutes after the one look. BUILD.md:788 records "another session's commit hook ran" during runs.
- **Correction.** Give step 27 the opening's id (`--rev <rev>`). Ask the opening's two git questions again before the verdict and go red when either answer differs. SPEC §8.4 row 27 and the tests' written list change with it.

### B1 — a stop (or the bound) during step 27 leaves an instance · REFUTED by reading, UNVERIFIED by run · class B
- **Finding.** The lock tool stops its runner by SIGKILL to its group (`lock/src/run.ts:83-90`, `:102-104`). A module's `fresh` is started inside that group (`tests/bench/fixtures/real-bench.ts:21`) and dies outright. Its make lives on in its own group holding the host lock (`bench/src/run.ts:66`, `make.ts:143`). The removal's `down` does not wait for the lock, because the closed starter gives no `DXB_FOUNDATION_LOCK_WAIT` (`bench/src/cli.ts:19-26`), so it answers `LOCK_REFUSED`.
- **Impact.** This is SPEC §8.9 item 1's measured mechanism, one layer down. The command says it honestly (`removal-failed`), but "removes what it made on every path" does not hold there.
- **Evidence.** No case covers it: B.3 stops at `clean-up` only, and A.9's battery stop is a made program.
- **Correction.** Give the removal's `down` the bench's own lock wait through `env`, at least the make's 180 s, with `down`'s bound raised to match. Add one real case.

### B2 — SIGHUP is not a stop · REFUTED · class B
- **Finding.** `bench-command/src/cli.ts:15` handles SIGINT and SIGTERM only, while every child leads its own group (`starter.ts:81`). A closed terminal ends the command and leaves the battery or the locks running, up to 90 minutes, owned by nobody. The lock tool handles SIGHUP for exactly this reason (`lock/src/cli.ts:62-63`).
- **Correction.** Treat SIGHUP as a stop (exit 129) in `cli.ts` and in §8.4.

### B3 — the last look goes red on the chain's first composite type · REFUTED · class B
- **Finding.** The snapshot's `relation` lines include kind `c` (`chain/src/snapshot/relations.ts:8`). The look owes an auditor SELECT line for every `relation` line (`look.ts:13`, `:64-73`). The auditor's grants (`auditor.ts:117-124`) and the snapshot's grant lines (`snapshot/grants.ts:61`) never cover kind `c`. An honest chain that adds one composite type is called red.
- **Correction.** The look skips kind `c` (it already matches the kind word). §8.5 item 2 says so. Add one case.

### B4 — steps 08, 10, 11 print a line of their kept text · class B
- **Finding.** For step 08 the line is a row's content.
- **Evidence.** `13d-bench-whole.out:11`: `said=row os_clock.version {"bam_on": null, …}`. This goes to stdout, `lines.txt` and the committed evidence. Rows will hold company data in later stages.
- **Correction.** For a step judged by exit alone, say `exit=0` with the kept name and line count, never a line of the text. §8.7's sentence and `greenSaids` change with it.

### B5 — no last-resort handler; one refusal outside the table · REFUTED structurally · class B
- **Finding.** `theBenchCommand` is try/finally with no catch (`command.ts:224-231`), and `cli.ts:16` has none. An unexpected throw leaves a non-verdict last line and Node's exit 1. I found no such throw on the real world after an instance exists: `theSteps` and the starter contain theirs. Import-time `userInfo()` (`starter.ts:31`) is the one concrete path.
- **Also.** `BENCH_REFUSED no-run-directory` (`command.ts:208`) is not in §8.2's closed table.
- **Correction.** Add a catch that runs the removal when a run directory stands and says a verdict. Add the word to the table.

### B6 — `BENCH_ON node=` may not be the node the typecheck and battery ran on · UNVERIFIED · class B
- **Finding.** The line prints the command's own `process.version` (`command.ts:80`). `tsc` and `vitest` are started through their `.bin` shims (`called.ts:16`, `:36`), which, as I recall pnpm's shim, run PATH's `node`. I could not read the shim here.
- **Correction.** Start both with `process.execPath`, or print PATH's node version.

### B7 — the battery runs without the lock runner's guards · UNVERIFIED on the runner's default · class B
- **Finding.** Step 26 is `vitest run --config …` alone (`steps.ts:115`). The lock runner adds `--allowOnly=false --retry=0 --expect.requireAssertions` (`lock/src/runner.ts:120-122`). The closed environment removes `CI`, and as I recall the runner then allows `.only`.
- **Correction.** Give row 26 at least `--allowOnly=false`.

### B8 — the one rule reads an address differently from the driver · UNVERIFIED (driver source not readable) · class B
- **Finding.** The authors named the empty-valued query word (`?options=`). As I recall the driver's parser, a `socket:` address also passes `leftUnsaidBy` (`closed-to-the-environment.ts:24-34`) while the driver takes host from the path and database from `?db=`, leaving port and database to the environment.
- **Reach today.** None: every caller uses the bench's constant (`chain/src/cli.ts:61` and the four commands).
- **Correction.** Refuse any scheme but `postgres`/`postgresql` and any query word the rule answers, with its cases. Pin the refusal's exact words in the same cases.

### B9 — the unchecked-removal reader's misses · class B (small)
- **It misses:**
  - an instance made any other way than `command("fresh"|"up")`: `makeInstance` in-process (`chain/on-the-bench.test.ts:48`, `passes/on-the-bench.test.ts:46`), a fixture's wrapper, `theBenchCommand`;
  - a first argument that is not a literal;
  - a catch with any statement in it, and `finally { return }`;
  - a rejection taken through a variable or `Promise.allSettled`;
  - the helper called but not awaited, or in a dead branch;
  - `command("down")` with its result ignored — it resolves on a refusal (`real-bench.ts:22-23`).
- **Can a cleanup fail and the lock read green?** With the helper awaited in `afterAll`: no, by `judge.ts:47-49` (`file-failed`). Through the first, third and fifth misses: yes.
- **Correction.** Add `makeInstance` and `theBenchCommand` to `makes`, and flag a helper call that is neither awaited nor returned.

### B10 — the timeout: one sentence is wider than the measurement · class B (wording and rule)
- **Supported.** In the strike's seconds (01:06:30–40 UTC, lock 7, case C3, 10,534 ms) every witness try was answered in 1–2 ms, load 1.89–2.06, lag 0–1 (`13d-whole-witness.log:5190-5221`). The run total is `answered=4284 slowest_ms=23 timeouts=0` (`13d-bench-whole.out:31`). Lock 7 alone was green, 175 cases (`13d-verify-7-again.log:79`). So "not the port, not the server's first byte, not the machine's load" stands, for a stranger's connection. I did not check the "load 29 a quarter of an hour earlier" figure.
- **Not supported.** "The stall is in that one connection *after the first byte*". Nothing recorded whether the struck connection finished its own TCP handshake or read any byte. Two per-connection causes before the first byte remain open: that connection's own path through Docker's port publishing, and the proxy's dial for it.
- **Candidates, cheapest first:**
  1. Which path loopback connections take (`docker-proxy` or NAT): one static look.
  2. `conntrack -S` invalid/drop counters before and after a run.
  3. The last protocol event the struck client saw (none / connect / SASL begun / authOk without ready), with `bytesRead` and `localPort`, written into the error in `chain/fixtures/throwaway-database.ts:35` and `real-bench.ts:187`. This one datum splits network, proxy or postmaster, authentication or client crypto, and backend start.
  4. The server's own connection log for those seconds, kept before the removal on a red step.
  5. The test process's event-loop delay maximum.
  6. `pg_stat_activity` and `pg_locks` at the second — only if the third reading points after authentication, since it needs a login the witness must not have.
- **The working rule** can hide a real slow-login defect and any later stage's connection regression. It is safe only if all of these hold:
  - `BENCH_GREEN` comes from one whole run, never stitched from a red whole and a re-judged lock;
  - the signature is checked by a script: only `timeout expired` at the driver's connect and its "not run" dependents, with the witness clean in those seconds;
  - every strike goes into one kept ledger;
  - one retry, and a second strike is a red to explain;
  - the rule ends at the instrument's first reading.
- **Pattern.** The same module has now struck twice (2026-11-30 and 2026-12-08); count its connects against its share of strikes from the logs already kept.

### B11 — BYPASSRLS outside the three schemas is unpinned · UNVERIFIED · class B
- **Finding.** The attribute is cluster-wide. The Done note's "nothing beyond a bare login" is measured for privileges, and for row security inside the three schemas only (`tests/auditor/cases/before-the-call.ts:69`). Wherever PUBLIC may SELECT a row-secured relation outside, the auditor reads what a bare login cannot.
- **Reach today.** Probably empty: PUBLIC's schema reach outside is `public` and `net` (`13d-whole-locks.stderr:484`).
- **Correction.** One case with that list written out (expected empty), and the sentence amended.

### B12 — cases owed before 13e locks the directory · class B
- **Finding.** All five rules of §8.9 item 7 are in the code as written: `command.ts:157`, `:194`, `:64-67`; `run-directory.ts:38-52`; `judged.ts:52-59`. Two of them are verdict rules ("a run told to stop is never green").
- **Correction.** Add their cases now, plus one for `cli.ts`'s usage line and exit 2. After 13e each costs a lock made again.

### C1–C3 — older than this work
- **C1.** No rule that every `*.test.ts` is under a lock; the inventory is kept by hand (`foundation/locks/inventory.json`). A later stage's new directory is judged by the battery alone.
- **C2.** `foundation/tsconfig.json:15` lists packages by hand; a new package's unimported files are not typechecked by step 01.
- **C3.** The lock tool stops its runner by SIGKILL (the cause under B1).

## 3. What stood after attempted refutation

- **Q3, false green.** No path found through:
  - a last line that only begins alike (`judged.ts:26-29`, the near-miss cases);
  - an ignored exit (`judged.ts:64`);
  - empty output (03/17 `no-inventory`, 19 `no-rows-text`, 10/11 judged at 12);
  - a program that did not start;
  - a skipped or reordered step (`steps.ts` is data; A.1 writes all 32 programs out);
  - a verdict after a stop (`command.ts:193-194`);
  - a removal reported unseen (`status` reads Docker and the list, `bench/src/instance.ts:45-67`);
  - a caller's variable (`process.env` appears once, `starter.ts:79`, PATH).
- **Q4, the flip.** Yes, the object's auditor line is enough. A flip keeps grantee, privilege, option and grantor identical, so any real change produces a non-twin line and is red. I did not run the measured pair; two real runs say `explained` (`13d-bench-whole.out:15`, `13d-close.out:44`).
- **Q5, the login.** No write path found beyond SPEC §7.6 item 5. The password reaches no line, argument or child. The file rules hold on both paths (`the-logins-file.ts:66-112`), under the host lock. No committed evidence file holds a password or verifier (searched).
- **Q7, `--anew`.** Every refusal of §5.3 item 5 and §5.4 item 1 is in the code (`lock/src/cli.ts:30-32`, `:46`; `lock.ts:25`, `:43`; `lockfile.ts:91`), each before the write. It heals one piece only. No path found to hide a neighbour's impure commit or to reorder a reason.
- **Q10, the secret files.** The command reads neither: its only file reads are `command.ts:103`, `upgrade-from.ts:30` and `rows-given.ts:50`.

## 4. Question 2 — thinner than its words

- PLAN §12's row "`BENCH_GREEN` shows both" has no proof yet: no `BENCH_GREEN` exists until 13e.
- The real upgrade's first kept run applies nothing (`CHAIN_GREEN applied=0`, `13d-bench-whole.out:23`). It is real, and thin.
- "The four texts checked": three committed texts exist and are checked. The rows text is kept and compared with itself.

## 5. The authors' open points, weighed

| Point | Weighing |
|---|---|
| 13a: format character or lone surrogate in a reason | Left. The lead writes its own record. Refuse `\p{Cf}` the next time `foundation/lock/src/` is touched. |
| 13a: `--rev` twice keeps the last | Left. |
| 13b: empty query word | B8. |
| 13b: the chain's refusal words unpinned | Close with B8's cases. |
| 13b: the two application names unobserved | Left, unless the server-side timeout instrument is taken — it keys on them. |
| 13c: `AUDITOR_SET` without read-back | Left. Step 12 is red by "line missing", and the list-equality case holds today's chain. |
| 13c: a second call removes nothing widened | Left (§7.6 item 7; the look finds it). |
| 13c: `cannot-log-in` | Left. Name it in §7.1. |
| 13d: five untested rules; `cli.ts` | B12. |
| 13d: git variables spelled twice | Left. Export them if a round of locks is paid anyway. |
| 13d: steps 08/10/11 | B4. |
| 13d: the witness's default bound | Left. |

**A 1 · B 12 · C 3**
