I've finished reading and am writing the report.

# Audit of piece 33a, the engine

**Result: two findings block (A), seven are to fix now (B), seven are named only (C).** The loop, the single `broken` and the deaths are well built. The weak places are three:
- what the engine charges to a part when the machine or the login is at fault;
- waits that have no limit;
- one piece of evidence that compares a file with itself.

**What I could not do**
- I had only read and search tools, so nothing was executed. Every verdict rests on the files' text, and each run still owed has its exact command.
- The libraries' installed source (pg, pg-boss, node) was outside what I could open. Statements about their inner workings are from knowledge and marked.
- There is no git here, so I read the tree as given and could not compare it with `4d0e91e5`.
- I did not open `CE-report.md` or `TE-report.md`. One line of the first came up in a search and is named in F1.

---

## PART 1: ways this code could be wrong with green tests
Written from the contract before the code was opened; the right column is what the audit then found.

| # | Way | Found |
|---|---|---|
| 1 | A wake between computing and arming the sleep is lost | No (R1) |
| 2 | The beat is written after a round cut short | No (R2) |
| 3 | A claim answers during `stop()` and its seat starts anyway | No, `seats.ts:111` |
| 4 | After a lost claim the count of seats is wrong | No; the known limit only |
| 5 | A process's end is heard twice and `broken` is said twice | No (R3) |
| 6 | `broken` is said for seats the engine itself killed | No, `seats.ts:16,118` |
| 7 | `broken` is lost with the database | No, `seats.ts:72`, `loop.ts:90-98` |
| 8 | An owed `broken` holds up everything else | **Yes, F3** |
| 9 | A seat counts as free while its scope has members | No, `seats.ts:60` |
| 10 | A scope stands up after it was "ended" | No, `scopes.ts:50-53` |
| 11 | The 30-second timer hits a good seat | No, `seats.ts:43,56` |
| 12 | A broken delivery and a broken part are confused | **Yes, F2 and F4** |
| 13 | The trials' distance is wrong, or two run at once | Distance resets too early, F4 |
| 14 | A trial takes a seat, or is stopped by the window | No; one process above the limit, F16 |
| 15 | A late answer is taken for the next question's | No (R4) |
| 16 | A connection made as the engine stops stays open | No (R5) |
| 17 | A client's `error` event has no listener | No, `database.ts:51` |
| 18 | Driver errors without a code end the engine | No, `database.ts:26` |
| 19 | Collisions are handled at one door only | No; all doors and the frame |
| 20 | Noise on the channel defeats the back-off | By design (decision 6) |
| 21 | The reconnecting loop ignores `stop()` | No, `loop.ts:167`; no case, F12 |
| 22 | A blocking `work` stops the renewal | **Yes, F5** |
| 23 | The frame says an end after being told to stop | No, `frame.ts:80` |
| 24 | The parent check is wrong or late | Right, but after heavy imports, F15 |
| 25 | The address leaks | No (R7) |
| 26 | The seat inherits the engine's variables | No, `scopes.ts:19` |
| 27 | Any socket error is read as "name taken" | No, `index.ts:48` |
| 28 | Engine `a` ends the seats of `a1` | No (R6) |
| 29 | The types are compared only with themselves | **Yes, F1** |

---

## PART 2: the audit

### Decisions 1 to 14: where each stands

| Decision | In the code | Not there, or otherwise |
|---|---|---|
| 1. One loop, two lines, one call at a time | `loop.ts:124-125`, `database.ts:86`; LISTEN outside a transaction `:83` | |
| 2. `runEngine`, `ended`, `ask`, `main.ts` | `index.ts:13-71`, `contract.ts:15-36`, `main.ts:4-25`, `types.ts:81-90` | |
| 3. The name | `index.ts:45-52`; 4, nothing touched | |
| 4. The start's order | `index.ts:55`, `loop.ts:129-141`, `database.ts:37`; class 28 ends with 1 | Refused login is handled for the engine and not for its seats: **F2** |
| 5. The round | `loop.ts:57-111`; ended seat waited for `:62`; `need_unmet` `:51`; collisions `:52` | A job's lock held long is no `again` but a "lost database": **F3**. The wait for a seat's end has no limit: **F7** |
| 6. The next round | `loop.ts:151-155`, `bell` `:7-28` | Thirty seconds is exactly the sweep's own threshold: **F9** |
| 7. How many seats | `contract.ts:42-51`, `seats.ts:149` | |
| 8. A seat's process | `scopes.ts:13-29`, `seats.ts:6-68`, `frame.ts` | "Whatever `work` does": **F5**. "Costs no part": **F4**. `run_end` said while `work` may live: **F8**. Ending on request: **F10** |
| 9. The clock | `clock.ts`; 3 at `index.ts:34`; errors told `:55`; new clock after a lost start `:56` | |
| 10. Asked to end | `index.ts:22-29`, `seats.ts:28-35,136-144`; 5 at `index.ts:35` | |
| 11. The database lost | `database.ts:21-27,70-84`, `loop.ts:73-87,121-167` | "Made anew as at the start", with growing distance, is not held: **F6** |
| 12. The unit | `unit/dxb-engine.service` | Its own start line was never tried: **F11** |
| 13. What it says | `contract.ts:38`, `index.ts:36,68`, `loop.ts:107,135,140,161`, `seats.ts:59` | |
| 14. The doors' types | `types.ts:20-78` | The file in the tree is not the catalogue's: **F1**. STACK.md does not name the choice |

### Findings that block (A)

#### F1 · A · The doors' types in the tree are not the catalogue's, and the green that says so compared the generator with itself
- **Claim:** `foundation/chain/src/doors.ts` is not what `doorTypes` writes. The audited run could not have noticed.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION for this tree. UNVERIFIED for commit `4d0e91e5`.
- **Finding:**
  1. `doors.ts:4-10` holds seven doors.
  2. The generator takes every function of `os` that is no trigger (`types.ts:53-58`). `db/functions/` has 62 files, five of them triggers, so it should write 57.
  3. The case demands `fn_first_parts` in the committed file (`cases/catalogue.ts:70`). It is not there, so the case must be red here.
  4. The audited run shows it green because `run-engine.sh:16-22`, with `DOORS=1`, writes `doors.ts` anew from the same bench just before the suites.
  - *Impact:* the one case that should catch a stale file was fed a fresh one. A new or changed door would pass unseen, and the piece's lock is red on a clean copy.
- **Evidence:**
  - `Grep "." doors.ts` gives ten lines, seven of them doors.
  - `audited-run.out:16-87` shows an instance made, the chain applied and the instance removed before vitest starts at line 89. That is the `DOORS=1` block.
  - The run's HEAD is `bb9f0002`, with the tree's files laid over it, so nothing in it binds it to `4d0e91e5`.
  - One line of `CE-report.md` (49) says the file is provisional and must be regenerated before committing.
  - Owed: `git show 4d0e91e5:foundation/chain/src/doors.ts | grep -c returns` (57 is right, 7 is this fault).
- **Correction required:** generate the file and commit it. Run the suites from the commit without `DOORS=1`. Keep regeneration and the judging run apart.

#### F2 · A · A refused login in the seats blocks every ready part of the holding
- **Claim:** when the server refuses new logins by name while the engine's own connections still live, each seat is told as `broken`, and parts are burnt to their cap.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. The rate is UNVERIFIED.
- **Finding:**
  1. The engine runs, and somebody changes the password of `os_engine`. Standing connections live on.
  2. A part is claimed. Its seat says `begun` before it has connected (`frame.ts:86-88`).
  3. The first renewal connects and gets `28P01`. That is neither `away` nor a collision (`database.ts:17-27`), so `frame.ts:34` throws and the seat ends with 1 (`:90`).
  4. The seat had begun, so `seats.ts:18` does not mark the program as unable to start. `ready` stays true, no trial is asked, and the run joins `broken` (`seats.ts:118`).
  5. The next round says `run_end(broken)` over the engine's healthy line, the part is ready again and is claimed again at once.
  6. After three losses the part is `blocked`. Then the next part goes the same way.
  - *Impact:* every ready part is blocked, each with its alert, after one ordinary act. Decision 8 says in its own words that this must not happen for a broken delivery. Decision 4 treats a refused login as the machine's fault, but only for the engine itself. §6 does not name it as a limit.
- **Evidence:** the lines above. I looked for anything that would stop it: the trial never connects (`cases/frame.ts:47` asserts that), and no other gate stands before the claim. Owed, as a case:
  1. start the engine with no part and wait for a beat;
  2. set `s.net.refuse = "28P01"`;
  3. make one part ready;
  4. expect no `run_end`, `attempts` 0 and the engine ended with 1.

  Run it with `run-engine.sh refused-login engine/startup.test.ts`.
- **Correction required:** a seat whose connection is refused by name before `work` was called ends with a number of its own. The engine does not say `broken` for it. It ends with 1, as decision 4 says for itself, and the runs become an outage, which counts for nobody. The contract needs that sentence.

### Findings to fix now (B)

#### F3 · B · One held job stops the whole holding's work, and is told as a lost database
- **Claim:** `run_end` from the loop waits without a limit and stands before the claims and the beat.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  1. A seat dies while something holds its job's row for long: a frozen client or an open transaction.
  2. The round asks `run_end(broken)` (`loop.ts:90-98`). That door waits for the job's row with no `lock_timeout` (`run_end.sql:31`); only `run_claim` has one (`run_claim.sql:7`).
  3. After 30 seconds the engine's own timer calls it a lost database (`database.ts:73`). Both lines are dropped, and "database lost" is told of a healthy server.
  4. After the reconnect the same question is asked first and waits again, for as long as the row is held. No claim and no beat is reached.
  5. Each turn leaves one server process still waiting in the lock, holding one of the 97 places (server behaviour from knowledge).
  - *Impact:* piece 21 promises that "one job held by a door that hangs stops no other job" (decision 11). Here it stops all of them. Piece 21 also measured that a frozen client's locks stand for the whole sleep (§3, T-h).
- **Evidence:** `cases/collisions.ts:47-56` already shows the loop waiting inside `run_end` on a row the test holds. It is only freed by a deadlock. Owed, as a case:
  1. kill a seat while its job's row is held;
  2. make another job's part ready;
  3. expect it claimed within two seconds and a beat written.
- **Correction required:** give the loop's connection a `lock_timeout` of one second, so every door answers `55P03`. The code already treats that as `again` and goes on to the claims.

#### F4 · B · Starts that fail together are charged to up to sixteen parts, again and again
- **Claim:** "a program that cannot begin costs no part" holds for one seat and not for many.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION from the code. The load scenario is UNVERIFIED. It is partly the contract's own decision.
- **Finding:**
  1. `seats` is 16 and the window reads `free`. The machine is so loaded that sixteen starts do not say `begun` in 30 seconds, though one alone does.
  2. One round claims sixteen parts (`loop.ts:100-109`) before the first failure is known.
  3. All sixteen are killed at 30 seconds and told as `broken`.
  4. Thirty seconds later one trial runs alone and passes. It sets `ready` and puts the distance back to zero (`seats.ts:97,105`).
  5. Sixteen are claimed again. After three such turns, about three minutes, all sixteen are blocked.
  - The same road is taken when no process can be made at all (`scopes.ts:24-27`, `seats.ts:122-127`).
  - *Impact:* the machine's fall is blamed on parts until they are blocked.
- **Evidence:** the lines above. The only case uses one seat (`cases/ends.ts:107`).
- **Correction required:** after a failed start, let one claim in at a time until a seat with a run has begun. Put the distance back to zero only then, not at a trial's good end. Say in §6 that one part may lose one.

#### F5 · B · The renewal does not stand beside a `work` that blocks
- **Claim:** decision 8 says the frame renews "whatever `work` does". It does not.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `work` and the renewal share one thread (`frame.ts:46-58`). A `work` that waits synchronously for a child process, or computes for some two minutes, lets no timer run. Four looks pass, the sweep ends the run as `lost`, the healthy seat is killed, and the loss counts. Three times, and the part is blocked.
- **Evidence:** there is no thread in `frame.ts`, and no case has a `work` that blocks. Owed: a program mode whose `work` runs `execFileSync("/usr/bin/sleep", ["150"])` and then answers `done`; expect `done` and no `lost`.
- **Correction required:** either renew from a worker thread, as `clock.ts` already does for the clock, or change the sentence: `work` must never block, and 39 is held to it by a case.

#### F6 · B · The reconnecting distance is put back to zero too early
- **Claim:** a database that takes connections and fails in the round is reconnected every second, for ever.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  1. `loop.ts:135-136` tells "database back" and sets `retry = 0` after LISTEN, before any round.
  2. A round that then fails with a connection's class, such as a full disk (`53100`), gives a distance of one second each time (`:161-162`).
  3. Two new connections and two lines of output follow each second, all night, on a server already in trouble.
  - *Impact:* decision 11 says "made anew as at the start", and the start's distance grows to thirty seconds. The false "back" also hides that no round was ever done.
- **Evidence:** the trap in `cases/database.ts:166` fires once, so the second failure is never seen. Owed: the same case with the trap set again at each hit; expect distances of 1, 2, 4 seconds.
- **Correction required:** set `retry` to zero and tell "back" only after the first whole round.

#### F7 · B · The loop waits without a limit for a process that does not go
- **Claim:** `retire` and the first trial can stop the loop for ever, with nothing told.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION from the code. The state itself is UNVERIFIED on this machine.
- **Finding:**
  1. A seat hangs in the kernel, in a read from a failing disk or a driver. SIGKILL does not take it.
  2. `end` resolves only on `close` or `exit` (`seats.ts:50-54`), so `await current?.end` never returns (`:133`).
  3. The loop stands at `loop.ts:62`: no sweep, no claim, no beat, no line of output.
  - The ten-second limit exists only in `removeScope` (`scopes.ts:57-59`), which is reached after the exit.
  - *Impact:* all work stands still. Only the overdue beat shows it.
- **Evidence:** the lines above. `index.ts:60` waits for the same promise, so only systemd's `TimeoutStopSec` ends such an engine.
- **Correction required:** start ten seconds at the kill. If the process has not gone, reject with `ENGINE_SCOPE_STAYS`, so the engine tells it and ends with 1.

#### F8 · B · The frame gives a part back while its `work` may still act
- **Claim:** after `run.agent_not_active` the part can have a second worker while the first still lives.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION, and rare.
- **Finding:**
  1. An agent is suspended, and its seat's renewal is refused.
  2. `frame.ts:60-62` signals `work`, does not wait for it, and says `run_end(broken)`. The database writes `withdrawn`, the part is `ready`, and the engine is woken.
  3. Ordinarily the process is gone within milliseconds.
  4. If the answer to that `run_end` is lost, the frame waits a second and connects again (`:31-35`). With the server's places full it waits far longer.
  5. Meanwhile the engine's healthy lines claim the part for another agent and start its seat. A `work` that does not heed the signal acts beside it.
  - *Impact:* two workers on one part for one client. Piece 21's rule that a seat is ended before its successor covers only runs the sweep ended.
- **Evidence:** the lines above, and `fn_run_over.sql:63-64,102-112` for `withdrawn` making the part `ready`.
- **Correction required:** after the signal the frame ends with 1. The engine then says `broken` once the process and its scope are gone (`seats.ts:116-118`), and the database puts the same word in its place. Decision 8's sentence changes with it. It also removes a path.

#### F12 · B · Sentences of the contract that no case holds
- **Claim:** several decisions could be broken with the suites green.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** no case for:
  - an end the part's law refuses, so exit 1 and one `broken` (decision 8): no test file names `not_asked` or `not_screened`;
  - a seat's refused login (F2);
  - a failing program with more than one seat (F4);
  - a `work` that blocks (F5);
  - a second failure straight after a reconnect (F6);
  - `stop()` during the trial, the clock's start or a reconnect, and a second `stop()`;
  - a collision in the renewals after a reconnect (`loop.ts:73-87`).
- **Finding, the mended case:** the channel's case (`cases/frame.ts:23-38`) now sees the exit but no longer asks with which number, so an end with 0 would pass.
- **Finding, chance failures:** I found no case that must fail by chance. The narrowest is "wake floor" (`cases/round.ts:98`), which allows 120 to 5,200 ms and is sound.
- **Evidence:** searches over `foundation/tests/engine` for `not_asked|not_screened|28P01|execFileSync`. `28P01` occurs only at the engine's own start (`cases/rest.ts:57`).
- **Correction required:** add these cases, the first five before the piece closes.

### Findings named only (C)

#### F9 · C · The idle round has exactly the length of the sweep's threshold
- **Claim:** some looks are not counted, so a silent seat is found after two to four minutes instead of two.
- **Verdict:** UNVERIFIED.
- **Finding:** rounds begin 30,000 ms apart (`loop.ts:152-153`). The sweep counts a look only where 30 seconds have passed by the server's clock (`engine_sweep.sql:42`). The probe stands between the two. If it is a millisecond quicker than last time, the look is missed and the next comes after sixty seconds.
- **Evidence:** the rest case asks only that `looks` grew (`cases/rest.ts:35`). Owed: assert there `states[4].looks - states[0].looks === 4` and run `run-engine.sh looks engine/rest.test.ts`.
- **Correction required:** let the idle round come a little later than the threshold, or the sweep count from a little less.

#### F10 · C · Asked to stop, the frame leaves `work` no time
- **Claim:** the ten seconds of decision 8 are never used by the frame.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION. The sentence can be read both ways.
- **Finding:** `leave(0)` signals and calls `process.exit` in the same breath (`frame.ts:69-72,80`). Nothing asynchronous in `work` runs any more. From 37 on, a model call's spend would go unrecorded at every restart of the engine.
- **Evidence:** the lines above. The "aborted" mark in `cases/death.ts:48` is written synchronously and so cannot show it.
- **Correction required:** settle before 39 whether `work` is awaited for up to ten seconds.

#### F11 · C · The unit's own start line was never tried and names a program that does not exist
- **Claim:** decision 12 says the unit is "written and tried here". Its `ExecStart` was not.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** `cases/unit.ts:21-25` takes out `ExecStart` and `WorkingDirectory` and puts the test's own in. The unit names `foundation/seat/src/main.ts`. That folder holds stage 0's trial and no `main.ts`, and BUILD §6 calls piece 39's package `foundation/runner`.
- **Evidence:** `Glob foundation/seat/**` shows no `main.ts`. Owed: `systemd-analyze --user verify foundation/engine/unit/dxb-engine.service`.
- **Correction required:** name the runner's real path when 39 stands. Let the case keep the unit's own line and exchange only the values.

#### F13 · C · Two units under one login would end each other without end
- **Claim:** status 5 together with `Restart=always` is a loop.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION; it needs two installed units.
- **Finding:** each start begins a new life and ends the other engine with 5 (`index.ts:35`). Both restart (`dxb-engine.service:10`). Every seat dies at each turn, no loss is counted, and long work never finishes. A single engine started by hand heals by itself.
- **Evidence:** the two lines named, and `engine_start.sql:30`.
- **Correction required:** name it in §6.

#### F14 · C · The generator's answer for composite types is not what the driver gives
- **Claim:** for results, composites and arrays of them are typed as objects, but the driver delivers text.
- **Verdict:** UNVERIFIED; the driver's source was out of reach.
- **Finding:** `types.ts:42-49` uses one mapping for arguments and for results. No door today answers such a type. They answer `int8`, `int4`, `bool`, `timestamptz`, `text`, `uuid` and their plain arrays, which are typed rightly. Names and order are sound, with "C" collation throughout.
- **Evidence:** a search of every `returns` in `db/functions`. Owed, in psql as the owner: make a function that returns `os.job_type_parts`, then read `typeof` its value through `pg`.
- **Correction required:** let the generator raise when a result holds a composite, so nobody trusts it in silence.

#### F15 · C · Craft
- **Claim:** two things make a successor's change less safe.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - A seat gets `serve` from `index.ts`, which also loads the loop, the clock and pg-boss into every seat, all before the parent's check.
  - The slice's path and the ending of a scope stand twice, in `engine/src/scopes.ts` and `wall/src/boxes.ts`. A repair in one can miss the other.
- **Evidence:** `index.ts:1-11`, `loop.ts:2`, `clock.ts:2`; `scopes.ts:11,48-64`; `boxes.ts:13,130-151`.
- **Correction required:** give `serve` an export path of its own. Move the scope's handling to one place when either is next opened.

#### F16 · C · Small remainders
- **Claim:** two small sentences are not exactly held.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:**
  - When `ended` answers, the two-second timer of `seats.ts:53` may still stand, so the process can live up to two seconds longer.
  - A later trial runs beside `seats` living ones, so one process more than allowed can live. It calls no model.
- **Evidence:** `seats.ts:53,87-96,149`.
- **Correction required:** clear the timer when the end is known. The second needs only a word in the contract.

### Tried and refuted

| # | Claim | Why it fails |
|---|---|---|
| R1 | A wake is lost around a round | `pending` is cleared only at the round's start (`loop.ts:146`) and read before sleeping (`:14`) |
| R2 | The beat comes without a round | Any lost line or stop throws before `:110` |
| R3 | `broken` is said twice or for the wrong run | One promise per process, one set keyed by run, removed only after a definite answer |
| R4 | A late answer serves the next question | At the time limit the line is destroyed (`database.ts:73`) |
| R5 | A connection outlives the engine | Both lines close at the abort (`loop.ts:127,165`); the clock's thread is terminated (`clock.ts:64,72`) |
| R6 | One engine ends another's scopes | The name has no hyphen and the prefix ends in one (`scopes.ts:67`) |
| R7 | The address or a client's words leak | Only codes and error names are printed (`database.ts:4-9`); the address travels only through the channel and the clock's thread; seats' streams are discarded |
| R8 | A sweep given up after 30 seconds ends a living run unseen | It holds the engine's row, so the new line's sweep waits for it, and the renewals after that find the run over (`loop.ts:73-87`) |
| R9 | A claim whose listener is lost leaves a run without a seat | `loop.ts:106-108` starts it regardless |

---

## PART 3: what is asked and not done, and what to change first

**Asked by the contract, not done by the code:**
1. `doors.ts` as the catalogue's own text (14): F1.
2. No part charged for a delivery that cannot begin, beyond one seat (8): F4.
3. The renewal whatever `work` does (8): F5.
4. The growing distance after a lost database (4, 11): F6.
5. A lock that does not come as an `again` at every door (5): F3.
6. The unit tried as written (12): F11.
7. STACK.md naming the generator's choice (14): a search finds nothing there.
8. The cases listed in F12 (§3).

**Missing in the contract itself:** the seat's refused login (F2), `run_end` from a seat whose `work` still lives (F8), and the limit of the wait for a seat's end (F7).

**The three I would change first:**
1. **F2:** a seat refused by the database's login never costs a part; the engine ends with 1 instead. It is the one fault here that can block the whole holding's ready work after an ordinary act.
2. **F3:** a one-second `lock_timeout` on the loop's connection. It is a small change, and it stops one held job from stopping everything.
3. **F1:** generate and commit `doors.ts`, then run the suites from the commit without regenerating, so the green speaks of what was committed.
