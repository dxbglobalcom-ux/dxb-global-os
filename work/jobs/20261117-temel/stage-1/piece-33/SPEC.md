# B85 — stage 1, piece 33: the engine

**33a signed by the lead, 2026-12-17**, after its measurements (`measure/RECEIPT.md`); 33b (§4) is a proposal and waits for pieces 28 and 29.

**What stands when it closes:** the holding's work hands itself out. A job that is ready is taken within a second by the engine, which starts a worker for it, watches that the worker lives, and gives the work to another when it does not. Nobody presses anything. When the engine itself dies, its workers die with it, it stands up by itself, and no work is lost and no worker blamed. With no work it rests without a single call of a model, and its beat goes on.
Nothing of it is on his screen yet (35); the workers are scripted until 39.
**Which command proves it:** `pnpm foundation:verify piece-33 --rev <the code's commit>`, on the bench.

Written by the lead of the second lane (Fable 5.2, thought at xhigh, written at high) from PLAN.md §2 F, §2 G, N.1, N.4; BUILD.md §3 (5, 9, 10), §6 (33, 34, 37, 39), §11; piece 21's SPEC (decisions 9 to 17, §7, §8), piece 20's and 24's §8, piece 25's §7, piece 32's SPEC. **This contract holds no code.** A sentence marked **[choice]** decides what no source decides; its reason stands beside it.

## 1. The cut [the lead]

Two halves, each with its own lock, because the second cannot be written yet and the first waits for nothing:

- **33a, the process** — `foundation/engine`, over the doors that stand today: `engine_start`, `engine_sweep`, `needs_sweep`, `run_claim`, `run_renew`, `run_end`, `liveness_beat`. **No file under `db/`.** The bench is needed to run its cases and is taken in turn.
- **33b, what the database must say for it** — one schema file and its doors (§4), after 31. It moves the chain's texts and locks, so it is the chain lane's order that gives it its place.

What 33a leaves open is named in §6 and shown by nobody as finished.

## 2. What is decided here for 33a, with the reason

### The process

1. **One process, one loop, one call at a time.** The loop holds one connection and asks the doors on it one after another; each call is a transaction of its own (piece 21, decision 17). A second connection only LISTENs, and never inside a transaction, for it would hear nothing until that ends (measured). There is no pool of the engine's own. *Why:* capacity is counted by the one loop that claims (21, decision 22), and two calls at once would need a rule for what each may assume of the other. So the pool's ceiling is a question of the clock's library alone (decision 9) and of how many seats live: two, the clock's two and one for each seat; the bench's server gives 97 to all that are no superuser, the platform's own parts among them.
2. **`runEngine(ask)`** answers `{ stop(), ended }`. `ask` holds exactly: `name`, 1 to 24 small letters and digits, the engine's or the bench run's own (the wall's `owner`, 32); `connection`, the login's address; `seats`, whole, 1 to 16, how many seats may live at once; `program`, the absolute path of the seat's program; `window`, a function that answers the subscription's last reading (decision 7). `src/main.ts` is the same as a program for the machine's unit.
3. **One engine of one name.** Before anything else it takes its name on this machine, an abstract unix socket `dxb-engine-<name>` that the kernel gives to one process and takes back at its death **[choice]**: where it is taken, the process ends with 4 and has touched nothing. *Why:* its next act ends every seat under that name, and a second engine started by mistake would end the first one's.
4. **The start, in this order:** its name; **every scope `dxb-seat-<name>-…` ended whole, and `/tmp/dxb-seat-<name>-…` taken away**; the database, waited for as long as it takes, asked after one second and then at twice the distance up to thirty; the clock (decision 9); LISTEN `os_wake`; `engine_start`, whose `life` goes with every claim and sweep; the first round. *The dead engine's seats end before the new life begins* (21, §8): from its commit their runs are an outage's, and a successor may start.

### The round

5. **A round is this, in this order:** `engine_sweep(life)` until it answers anything but `ended`; `needs_sweep()` until it answers `nothing` or `again`; `run_claim('seat', life)` while a seat is free, until it answers `nothing` or `again`; last `liveness_beat()`. *The beat stands last,* so it says that a whole round was done and not that a process breathes.
   - A run the sweep ended whose seat lives here: **that seat is ended, and its end waited for, before the next claim** (21, §8).
   - `taken`: the claim has committed, and only then its seat is started (decision 8); the loop does not wait until it stands.
   - A refusal `job.need_unmet` ends the asking of that door for this round (24, §7).
   - Lanes `studio` and `machine` have no program in stage 1 and are not asked.
6. **When the next round comes:** at once on a wake, at the earliest 200 milliseconds after the last one ended; one second after a round in which a door said `again`, then at twice the distance up to thirty; in any case thirty seconds after the last one began. A wake that comes during a round is kept as one more round. *Why 200 ms* **[choice]**: a hundred parts made ready in one transaction are one wake, in a hundred transactions at most five rounds a second. *Why thirty and not the plan's minute*: the lease is counted in looks of thirty seconds (21, decision 12). **A lost wake costs thirty seconds and never a part.**
7. **How many seats.** A seat is free while fewer than the allowed number of seat processes live; one counts until its process is gone, not until its run has ended. Allowed is `seats` where the window reads `free`, none where it reads `full`, and **one where there is no reading or it is older than ten minutes [choice]**: never zero, never all. *Why it heals itself:* the only reading of a subscription's window without a session is what a running seat reports (M1); so a `full` that nobody can refresh turns old, one seat is let in, and it brings the next reading. **Nothing running is ever cut for a window.** The reading is a function the caller gives until 37 writes it as the lane's readiness.
   - *Adapted from PLAN §2 F,* "raises an alert": an idle night makes every reading old, so an alert at each would call him every morning for nothing. It is raised when the unknown window **held a ready part back for five minutes**; its row is 33b's.

### A seat's process

8. **A seat is a process of its own for one run**, started by the engine and never by a hand of it: the program in a scope `dxb-seat-<name>-<twelve of chance>-run` of the wall's slice, its memory 512 MB **[choice]**, no swap, and the kernel's own order that it dies with the engine (`setpriv --pdeathsig KILL` inside the scope: 160 deaths in four ways, gone within 7 milliseconds, a box under it too). **For the 23 milliseconds before that order stands** — 21 of 120 children outlived an engine killed in them — the process asks first of all whether its parent is the engine that started it, by the number it was given, and ends where it is not (0 of 60). The wall's boxes die with it (32). So of an engine that dies in any way nothing lives on, whether or not a unit stood round it.
   - Its variables are `PATH`, `LANG` and nothing else; its command line names the program alone. **What it is given comes by its channel, once: the run, the job, the part, the agent, the engine's name and the login's address.**
   - **The frame of a seat** is this package's too (`serve(work)`); 39 fills `work`. It renews at its start and every thirty seconds, on a connection of its own, whatever `work` does; calls `work` with the claim and a signal of ending; and says `run_end` with what `work` answered, `done` or `failed`, or `broken` where it raised. Then it ends with 0.
   - Refused a renewal, it stops `work` by the signal: `run.not_current` and `run.not_yours` end it without another word; `run.job_ended` and `run.agent_not_active` with `run_end`, so that no row is left open (21, decision 15).
   - **A database that does not answer stops no work.** It asks again, at one second and then at twice the distance up to thirty, and so for `run_end`, until it is answered; a `run.not_current` to a repeated end is the first one's echo and is taken for done. What may act is held by the doors, never by the seat's own belief.
   - **A process that ends with anything but 0**, or that could not be started, is told by the engine: `run_end(run, 'broken')`. After one that could not be started no claim is asked for thirty seconds **[choice]**: a machine that can start nothing would otherwise burn a part's three losses in a second.
   - Asked to stop by the engine, it signals `work` and ends **without** `run_end`; ten seconds later its scope is ended whole.

### The clock, the end, the loss of the database

9. **The clock is started by the engine through `foundation/clock` and carries nothing yet**: stage 1 has no routine of the system's own. It gets a pool of two connections: at rest it holds two, ran without an error at one, and writes its version's row some eleven times a minute whether or not there is a routine. **A refused start ends the process with 3**; it is not tried again in place, for the library keeps a connection open behind a refusal that its own `stop` does not close. Only `foundation/clock` imports the library: a case reads the imports of every package.
10. **Asked to end** (`stop()`, SIGTERM, SIGINT): no claim any more, every seat asked to stop, at the latest ten seconds later all ended, the clock stopped, the connections closed, 0. **Nothing is said of their runs**: they are the next life's outage and count toward nobody. *Why not `broken`:* it would count a restart of ours against the part.
    - `engine.life_over` at any call: another engine has begun; all seats ended, 5.
    - Any error that is not a refusal named here: told on the error stream, 1. The kernel ends the seats.
11. **The database lost** — an error of the connection on either, or no answer within thirty seconds **[choice]**: both are dropped and made anew as at the start, **the same life goes on**, LISTEN stands before the next round, and that round is whole. The seats go on. **The listening connection is asked a small question at every round, with two seconds to answer**, beside the driver's own keep-alive at ten: an ended or restarted server is heard at once, a line that fell silent by the keep-alive after twenty seconds at the earliest, a server that stands still by nothing but the question (measured). What was notified in the meantime is lost; the round covers it. A server without a free place answers `53300` in two milliseconds and the driver does not ask again: it is a database that is away, like any other. *Why not simply end:* every restart of the database would throw away every worker's work in hand. *What a lost answer may hide:* a claim that committed — its run has no seat, is lost after four looks and counts (21, §7).
12. **The unit** `foundation/engine/unit/dxb-engine.service` is written and tried here, and installed on the company's machine with the company's instance (stage 5): started after the database's own service, `Restart=always` with a growing distance up to a minute, the wall's right to start scopes, its memory's ceiling, and no secret in it: the address is read from a file of mode 600 named on its command line.
13. **What it says of itself** goes to its output as one JSON line each: begun with its life, taken, a seat ended and how, refused, the database lost and back, ended. Identifiers alone; never an address, an order's text or a client's name.
14. **The types of the doors** are generated from the catalogue, committed, and owned by `foundation/chain` (piece 18, decision 20): a case is red when the committed file differs from the bench's catalogue. **The road: a small generator of our own** over the catalogue, some seventy lines, as the hand's trial of it was (`measure/m5/gen-ours.ts`, 62 lines, the composite types still to be covered), and nothing installed. *Why not a ready one, each tried:* the platform's own types a `bigint` as a number and every column of an answer as never empty, both untrue of what the driver delivers, and draws an image from the internet; kysely-codegen 0.20.0 knows no functions; kanel 4.0.6 makes of an answer's columns arguments; pgtyped 2.5.0 sees only the queries one has written. A function's answers are said to be possibly empty, for the catalogue knows no better. STACK.md names the choice when it is built.

## 3. The cases of 33a

The seat's program in them is a script of the tests: it tells its test what it was given, waits at barriers the test holds, and answers as told. A moment between two processes is made by a barrier and never by counting milliseconds. After each file no scope, process, socket or connection of it stands.

- **Alone:** a ready part is taken and its seat started, with nobody asking; the claim is committed before the process exists; the part ends `done`, `failed`; the next one behind it runs. A wake lost (a part made ready with the listening connection cut): taken within the next round. A hundred parts made ready at once: none twice, never more than `seats` alive.
- **Capacity:** each reading, and each reading's age on both sides of ten minutes; `full` while seats run: none is cut; unknown: one, and when it ends the next.
- **Death:** the engine killed with -9, ended by SIGTERM, by its own error, in the middle of a part, between the claim's commit and the seat's start, and while a seat is being started: no process of it lives on; the next engine finds nothing left, the part is ready again, **its count unchanged**, and it is done once. A seat process planted under the dead engine's name is ended before the new life begins; one under another name is not touched. Two engines of one name; two of one login and two names.
- **A seat's end:** raised, killed, ended with another number, not startable: `broken`, counted once; the third time `blocked` with its alert. One that hangs and does not renew: lost after four looks, its process ended before a successor starts. The job ended under it; its agent suspended; its run taken away.
- **The database:** stopped and started while two seats work: both finish, neither counted; away at the start; a connection that is silent and not closed. An answer lost after the claim committed.
- **The rest:** `again` for a whole minute is asked fewer than ten times; with no work, for five minutes: the beat advances, no seat, no claim more than one a round, nothing written but the beat and the looks; the clock refused; who imports the clock's library; the unit, under a name of the test's own: killed, it stands again by itself. No address in any output, command line or variable of any process.

## 4. What 33b asks of the database [to be settled after 28 and 29]

One schema file, its doors granted to `os_engine`:

1. **When it wakes next**: a column of `os.engines`, written with the round's end, so that his screen can say it (34, 35).
2. **What stands still**, one door that moves or tells at most one at a call, by the standard of `needs_sweep`: a `waiting` part whose needs are done is asked to `ready`; a `blocked` part whose dependencies are whole again, and whose own losses are not at their cap, goes back to `waiting` and on (20, §8; 21, §8). **Told once, by one alert each**: a ready part nobody can take; a screening part blocked or without an agent (25, §7); a job he allowed that a need still holds; a ready part held back by an unknown window (decision 7). *Once* is held under the job's row: the alert's event names the status event since which it stands, and one that stands for the same is not raised again.
3. **The due time.** Each occurrence is taken once, under the job's row, and read again there; behind `not_after` it goes back to its owner as missed. It moves no part and satisfies nothing. **What "wakes its owner" needs is not there yet:** an owner acts only in a run, a run is a part's, and a job that waits for its client gives no part away (21, decision 11). **Proposed to 29:** the run it makes for a turn, which has no part, is made so that it can also answer a due time: one word for what called it, `turn` or `due`.
4. **Reception's rule** (BUILD §3, choice 5) as a door over 28's record, asked in the round: exactly one open signed deal without a job opens its job through `job_open`; a second mail goes to the open job's desk; all else opens nothing.

## 5. The order, the hands and the commits [the lead]

1. The measurements; this contract corrected by them and signed. Done. 2. The cases of §3 by one Astra session at high. 3. The code by another. 4. The audit: piece 33 carries no money, gate or security of its own, but it decides what runs; Opus 5.5 at xhigh (his order of 2026-12-17), and Fable 5.2 beside it on the loop and the deaths **[choice]**. 5. 33b when the chain lane's order has reached it.

## 6. Known limits of 33a, said before the build

- A claim whose answer was lost costs the part one of its three losses (decision 11).
- A `waiting` part that nobody asks, a part blocked by a failure since repaired, a due time and a mail wait for 33b: until then nothing wakes them.
- The window's reading is the caller's until 37.
- A seat that renews while it does nothing is kept: the watcher is stage 2's.
- His stop is stage 2's; until then the unit's stop is the one act that ends everything, and it loses no work.
