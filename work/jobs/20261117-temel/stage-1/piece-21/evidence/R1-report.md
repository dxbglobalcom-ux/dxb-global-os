# R1 report: what the written sources require of piece 21 (runs, attempts, the claim)

Abbreviations, all under `/home/dxb/DxB Global OS/`:
- **B**: `work/jobs/20261117-temel/stage-1/BUILD.md`
- **P**: `work/jobs/20261117-temel/PLAN.md`
- **S20 / S19 / S18**: `work/jobs/20261117-temel/stage-1/piece-NN/SPEC.md`
- **R**: `work/jobs/20261214-pgboss-tezgah/REPORT.md`
- **Rb**: `…/pgboss-tezgah/bench/<file>`
- **W**: `ceo/00-CEO-WISHES.md`
- **C**: `foundation/contracts/the-chain.md`
- **A**: `work/jobs/20261117-temel/stage-1/ASTRA.md` (written in Turkish; the English beside each quote is my translation)
- **FA**: `work/jobs/20261117-temel/stage-1/fable-audit.md`

C, A and FA are files the named sources point at (B §11 and §10; S20 and B for the chain).

---

## §1 THE BINDING SENTENCES

### 1a. The run's row
| Verbatim | Where | What it asks of 21 |
|---|---|---|
| "**The run:** runs and attempts, the claim and the ownership protocol, the attempt cap (§2 F, §2 G; part 5)." | B:29 | the stage's run part is this piece |
| "`runs`, `run_attempts` (model — a register row — outcome, tokens, cost: NULL when unknown, never zero), `tool_calls`." | B:432 | three tables |
| "`runs` and `run_attempts` (G); `tool_calls` with outcome and duration." | P:339 | same three; a tool call has an outcome and a duration |
| "One `jobs` table, its `parts`, its desk, its versioned artifacts, its `runs`." | P:67-68 | a run belongs to a job |
| "an agent acts only through the run the engine opened for it." | P:65-66 | the engine opens runs; an agent's acts go through one |
| "`on_behalf_of` with the source message where an agent acts on the CEO's word; the run where a run acted." | P:265-266 | actor columns carry the run that acted |
| "A run is opened before any call — no run row, no call." | P:417 | the run row comes before any model call |
| "The engine's own state is rows: open runs, each seat idle or working and on what, when the engine last looked and when it wakes next." | P:373-374 | a run has an "open" state that can be read |
| "work in flight is read from the runs" | P:832-833 (N.1) | the screen reads live work from the runs |
| "**stopped** — the beat is overdue; a run still open on it is shown as stranded work, never as "working"" | P:836-837 | a run must say which process it is "on" |
| "Measured, per run: the standing layer, the slice, recalled memory, history, the model's earlier thinking, tool definitions and results, the room kept for the answer; what the runtime does not expose is recorded as not observed, never as zero." | P:1111-1113 | per-run measurement (piece 38 fills it); unknown is never zero |
| "a screening part … so it has a run like any model work" | P:542-543 | the screening part gets a run |
| Area 5, Sub-agents: "the runs opened for a separate hand the master called for an independent part …, each with the caller's reason (§2 D) — seen, stopped like any run … seen from stage 1; its stop at stage 2" | P:1038 | a called part's run can be seen from stage 1 |
| `turns`: "the run that answered" | P:857 (N.3) | runs also answer his turns (piece 29) |
| "Every carrier of a model passes it: the session runtime, the key-holding proxy, embeddings, the auditor's command-line run." | P:416-417 | runs exist beyond parts |
| "Live operations show, per agent, what it does, for whom, who asked, model, tokens, cost, time, tools, files, decisions, sub-agents, errors, retries, waits and completion, never as a log list." | W:56 | what the CEO expects to read off runs and attempts |

### 1b. The attempt's row (model, outcome, tokens, cost, unknown never zero)
| Verbatim | Where | Asks |
|---|---|---|
| "Each provider attempt is its own `run_attempts` row with its model, outcome, tokens and cost, so a failed primary's spend and the reason for the switch are never lost; a model with no price is "cost unknown", never 0 (wishes §10). `is_error` is a failure." | P:418-420 | one row per provider call; keep the reason for a switch |
| "The backup pair is written by role, never a weaker model; both down, a checker's fall-back and Hermes waiting are three distinct outcomes." | P:420-422 | outcome words must keep these apart |
| "Routing rules, the per-employee choice and every attempt name a register row; the model door refuses a model that is not active." | P:433-434 | key onto `os.models (id)` |
| "**One source for realised spend:** the attempt's cost row (amount and currency; NULL when unknown; subscription work as tokens and quota, not a made-up euro)." | P:591-592 | cost has a currency; subscription work is usage, not money |
| "A call that draws on prepaid credit or a membership records usage on its attempt and books no second amount." | P:598-599 | usage on the attempt |
| N.6: "a run before the call and one attempt row per render — the engine, the outcome, the duration, and the usage (seconds on the local card, or the provider's units)." | P:918-919 | renders are attempts; they carry duration and usage |
| "the attempt row carries usage, not a second amount" | P:935-936 | — |
| "The attempt row keeps the time of its last lease renewal — a working seat's beat." | P:840 (N.1) | the lease's renewal time lives on "the attempt row" (see §3, C1) |
| "[1f] … the seat that checks a piece runs on a model of a different maker … where only one maker is connected, the check still runs and the record says so." | P:1179-1181 | an attempt's model gives its maker |
| "a turn's usage is its main loop alone and `modelUsage` carries the rest" | P:1487-1488 | what "tokens" can mean |
| "a price with the cost rows (stage 2: "a model with no price is cost unknown, never 0" is the attempt's column, piece 21)" | S18:169-171 | cost is a column of 21's |
| "Whether the bench's stub is a register row of its own, or the real model's row with `stub` written on the attempt … is piece 37's to choose …; every attempt names a register row (§2 G) either way." | S18:171-173 | the model key is NOT NULL either way; the stub form is left to piece 37 |
| "a model's maker and the maker's name for it, and a tool's slug … fixed once written by piece 19's mechanism, before pieces 21 and 37 store a model's or a tool's key" | S18:578-580; B:760 | done: `models_fixed ('id','maker_id','maker_ref')` and `tools_fixed ('id','slug')` (`db/schema/0014-what-stands-fixed.sql:81-94`) |
| Model status words `testing`, `active`, `banned`, `retired`; `models_active_check`: `status <> 'active' or tier is not null` | `db/schema/0013-…:66-68` | status is not fixed: it can change under an attempt |
| "A model with no price counts as 'cost unknown', never 0." / "an unpriced run is only a warning." | W:181, W:180 | — |

### 1c. The tool call's row
| Verbatim | Where | Asks |
|---|---|---|
| "`tool_calls` with outcome and duration." | P:339 | — |
| "A tool call keeps its own row (piece 21), so "was it given at that time" is never read back from here." | S18:120-121 | the row records which tool was used |
| "an attempt and a tool call name `models (id)` and `tools (id)` only after piece 19 fixes what those rows are known by" | B:760 | key onto `tools (id)` |
| N.2: "every door write notifies its job's channel "look" — a tool call's start and end, a desk entry, an artifact version, a new attempt, an outbox row's move" | P:848-849 | tool-call start, tool-call end and a new attempt each send a "look" |
| Piece 19 decision 16: the four "looks" that are no event (tool call among them) call `os.fn_look` | S19:179-183, :232-233 | a tool call's "look" goes through `os.fn_look` |
| "A tool answers with a short text, not a whole row." | P:285 | — |
| "Every tool call leaves its row." | B:599 (piece 39) | — |
| "the tool door's own row of that check, for that artifact version, passed" | B:604-605 (piece 40); P:1209-1210 | later pieces need the tool-call row to name an artifact version and a pass |

### 1d. The "current attempt", and what is refused to any other
| Verbatim | Where | Asks |
|---|---|---|
| "The first claim is atomic. Every claim creates a new attempt (its run); renewing the lease, writing to the desk, using a tool, requesting an outward act and finishing are accepted only from the part's current attempt. A worker that returns after its lease passed to a successor is refused everywhere; after a handover only the successor can act. Cancelling reaches work in flight the same way." | P:381-385 | the ownership protocol |
| "**Every door checks authority, not only identity:** the run is the part's current attempt (F), the agent is active, its seat on that job allows the act" | P:270-271 | the check every door makes |
| "every claim makes a new attempt; renewing and finishing are accepted only from the part's current attempt" | B:433-434 | 21 owns renewing and finishing |
| "A door built after the claim carries its own refusal of a stale attempt." | B:88 | later doors each carry their own stale-attempt refusal |
| "a lease passing to a successor while the first worker returns late \| 21; each later door its own stale case; again in 43" | B:648 | — |
| "its outer door checks the part's current attempt, takes the job's row before a part's (decision 13) and calls `os.part_transition`" | S20:648 | 21 writes the outer door; the law stays in `part_transition` |
| "Each of those pieces brings its own outer door, checks its authority there and calls the law — the runner still "reports through `part_transition`", by way of the door that knows its attempt" | S20:352-354 | — |
| "A part of an ended job stands in the status it had — also `working`. Its late report is refused; that the work itself is stopped is stage 2's." | S20:615 | renewing a part whose job has ended needs its own refusal (see §3, Q21) |
| AS B18: "a door refusing an agent that is not active \| 21 or 39" | B:769 | checking that the agent is active: 21 or 39 |
| "1’de aktif koltuk, yetki ve kart sınırını doğrula" (check an active seat, its authority and the card's boundary at stage 1); "B64 230–244 … sadece askıya alınan koltuğun açık parçalarını kuyruğa verir" (only a suspended seat's open parts go back to the queue) | A:81 | — |
| Agent status words: `active`, `suspended`, `archived` | `db/schema/0012-who-works.sql:74` | — |
| "Tried with two clients inside one company, a stale attempt, and a direct call under the runner's login." | P:731 (§2 M item 4) | there is talk of a "runner's login" (see §3, Q7) |

### 1e. The claim and its order
| Verbatim | Where | Asks |
|---|---|---|
| "The first claim is atomic." | P:381; B:433 | — |
| "Every move of a job or of any of its parts first takes the job's row … then a part's rows in the order of their ids, and **judges only what it reads after it holds the job's row**." | S20:336-338 | — |
| "**The protocol binds every later write the law judges:** … an attempt's change take the job's row first (… 21); the claim, which finds a part before its job, never waits for a job's row while it holds a part's (21)." | S20:342-345 | an attempt's change takes the job's row first; the claim must never hold a part while waiting for its job |
| "One transaction moves one job's rows, or takes its jobs in the order of their ids … No row lock is held across an act outside the database (41). The other three findings of that trial are the claim's and the stop's (21, 33)." | S20:345-347 | — |
| `ready → working`: "the job is no longer `received` (`part.job_not_routed`); then *may be ready*, read again" | S20:279 | the claim's status move and its two rules |
| A door called outside READ COMMITTED is refused, `law.read_committed` | S20:338-341 | the claim runs at READ COMMITTED |
| `part_transition` takes `for no key update` on the job and **waits**: `perform j.id from os.jobs j where j.id = parent for no key update;` | `db/functions/part_transition.sql:32` | the claim cannot lock the part (e.g. SKIP LOCKED) and then call the law |
| "**His stop** … read by the engine before every claim" | P:401-402 | — |
| "Each due occurrence is claimed once" | P:873 (N.4) | — |
| pg-boss trial: "Layer 3000 attempts, max n 1" (one attempt per part under 8 processes) | R:38-39 | — |
| "⚑ **Two doors that lock two rows** need one lock order." | R:96 | — |

### 1f. Lanes and capacity
| Verbatim | Where | Asks |
|---|---|---|
| "**Capacity is per lane, and it limits starting, never running.** Seats: the subscriptions' windows. … an unknown or stale read admits one seat at a time and raises an alert — never zero, never all. The studio's hands: the card's real availability, read at the claim. Machine work: a number in the settings. Nothing cuts a running job for its turns, tokens or cost; stop and cancel are control requests." | P:386-390 | — |
| `lane` one of `seat`, `studio`, `machine` | S20:92, :123-124 | lanes exist as a part's column |
| "Not in stage 1 … capacity per lane, stop, cancel and his stop" | B:44-46 | see the conflict in §3 |
| "An unknown or stale window admits one seat and raises an alert." | B:554-555 (piece 33) | — |
| "The engine reads a window from the runtime's own rate-limit event." | B:156-157 (M1) | — |
| "⚑ **Capacity** that limits starting needs a per-lane lock; counting running rows from each claimer's own snapshot over-admits." | R:93-94; Rb `t07-capacity.ts:44-66` (lane advisory lock, 0/100 over the limit) | — |

### 1g. The lease, its renewal, the sweep, sleep, downtime
| Verbatim | Where | Asks |
|---|---|---|
| "**Wake.** The engine LISTENs; a sweep once a minute covers a lost notification — one query, no model." | P:380 | — |
| "**Crashes and silence.** An expired lease returns the part to ready with its attempt counted; at the cap it is `blocked` with an alert. Time the engine itself was down or the machine asleep, and time under his stop, count toward no attempt. A control row that cannot be read, or an escalation that fails, refuses and alerts." | P:396-398 | — |
| "an expired lease returns the part to ready with its attempt counted — time the engine was down counts toward none" | B:434-435 | — |
| "`working → ready` for a lease that ran out, an outage counting no attempt" | S20:648; S20:309 | |
| "At its start the engine ends the seat processes a dead engine left behind, so no part has two sessions." | P:384-385; B:553 | piece 33 does this |
| "⚑ **After a sleep** the engine must renew its own leases before it sweeps for expired ones." | R:95; Rb `t03-engine.ts:33-43` | — |
| Natively in pg-boss, "2 outages → `failed`; a living lease expired after a 14 s freeze" | R:44 | — |
| "Sleep simulated by SIGSTOP of the engine with Postgres running" | R:103 (UNVERIFIED) | — |
| "Süreyi kontrol eden testte motor kesintisi ve gerçek işçi hatasını ayır." (in the test that controls time, keep the engine's outage apart from a worker's real failure) | A:48 (B6) | — |
| "From Astra alone: … an outage that consumes no attempt" | B:724 | — |
| Piece 33's tests: "a crash in the middle of a part — back in ready, nothing lost, no attempt counted for the outage; a seat process left behind" | B:556-557 | overlaps with 21 (see §3) |

### 1h. What counts toward the cap and what does not
| Verbatim | Where |
|---|---|
| "`parts`: … attempts and their cap." | P:326 |
| "an expired lease returns the part to ready with its attempt counted — time the engine was down counts toward none" | B:434-435 |
| "Time the engine itself was down or the machine asleep, and time under his stop, count toward no attempt." | P:397-398 |
| "attempts and the cap as columns" | S20:648 |
| "Attempts and their cap arrive with the runs (piece 21), as columns over rows that stand." | S20:123-124 |
| "\| 5 \| The claim and the ownership protocol; the attempt cap \| §2 F \| stage 1 \| stage 2 \| F-h \| B75 (cap) \|" | P:1279 |
| "No fixed turn cap and no budget stops a running job" | W:168 |
| "Nothing cuts a running job for its turns, tokens or cost" | P:389 |

### 1i. The cap, the block and its alert
| Verbatim | Where | Asks |
|---|---|---|
| "at the cap the part is blocked with an alert" | B:435 | — |
| "`working → blocked` at the cap, asked once, with its attempt counted and one alert in the same transaction" | S20:648 | the cap blocks from `working` |
| "*`working → blocked`, asked* is the cap's (21): piece 21's outer door asks it with the attempt it counted and raises its alert. A part blocked by a dependency carries `after` in its event; one blocked by the cap does not." | S20:306-308 | — |
| "**No move of this piece raises an alert.** … the cap's alert is piece 21's, raised with its own event" | S20:173-175 | ambiguous (§3, Q11) |
| "beside it the cap's road: a part given back twice, then `working → blocked`" | S20:556-557 (L12) | — |
| "`os.alerts` — `id` and `event_id`, one alert for one event. … No kind, no severity, no text" | S19:170-174 | an alert is a row naming one event |
| "none but `fn_event.sql` writes into `os.events` or `os.alerts`" | S19:233-234 | only the writer raises an alert |
| `part_transition` calls the writer with `alert` hard-coded `false`: `os.fn_event('part.' \|\| arriving, actor, null, null, null, moving, payload, false)` | `db/functions/part_transition.sql:113` | the law today cannot raise an alert |
| "none but those two names one of the thirteen words … every other call of `os.fn_event` gives its word as one plain literal" | S20:533-536 (L9) | 21 cannot write `part.blocked` itself |
| "A standing condition has no mark … The door looks for its own earlier alert" | S19:517-518; S19:564-567 | for repeat alerts (e.g. an unknown window) |

### 1j. The stop
| Verbatim | Where |
|---|---|
| "**His stop** … One row that only his door sets, read by the engine before every claim … **pause** — no new part starts, what runs finishes; **maintenance** — pause, and every surface says so; **emergency stop** — no claim, no outward act, and every running seat receives the same stop request a job's stop sends … Tried at stage 2: a stop and a restart at the same moment; a stop that arrives between a seat's classified step and its act." | P:401-412 |
| "Installed closed. … with his stop set (§2 F): before the key no claim and no outward act is possible." | P:1445-1446 |
| "⚑ **His stop** read as a row `FOR SHARE` starves under steady claiming … A fair advisory lock landed in 5 ms with no claim after it." | R:91-92; Rb `lib.ts:79-112`, `t04-his-stop.ts` |
| "Not in stage 1 … stop, cancel and his stop" | B:46 |

### 1k. The wake
| Verbatim | Where |
|---|---|
| "The wake is a statement NOTIFY and only a hint." | B:436 |
| "a wake is the statement NOTIFY and a hint" (in the row for stage 0 piece 9) | P:1754 |
| "The wake of the engine — a statement NOTIFY — is piece 21's." | S19:238 |
| "**The state rows are the truth; the trail is the record and the wake.** Nothing derives state by tailing events: the engine is woken and reads the state" | P:368-369 |
| *Tests first:* "two events committing in reverse order, a lost and a false wake, and the reader of state missing nothing" | B:438-439 |
| "an event's number is no order of commits between jobs, so no cursor rests on it alone" | S20:655 (handed to 33) |
| "Two doors at once can hold numbers and times in opposite orders" | S19:514-516 |
| "SQL `NOTIFY` bir ipucudur. `pg_notify()` fonksiyonunun yetkisi ayrı konudur ve `pg_catalog` yetkisini burada zincirin kurucusu veremez." (SQL NOTIFY is a hint; the privilege on `pg_notify()` is a separate matter, and the chain's installer cannot grant a `pg_catalog` privilege) | A:49 (B7) |
| "Every login, with no grant, may: … NOTIFY on any channel." | C:258-260 |

### 1l. Grants
| Verbatim | Where |
|---|---|
| "What a login needs of the lock functions and `pg_notify()` is granted by name by the bench's privileged set-up and tried with PUBLIC's taken away." | B:436-437 |
| "\| 7b, 10 \| what a login needs of the lock functions and `pg_notify()` is granted by name and tried with PUBLIC's taken away \| stage 1, the piece that builds the claim and the wake \| the case on a platform closed to PUBLIC \|" | P:1737; B:672 |
| "on the company's platform the lock functions, the notify function and temporary objects are taken from PUBLIC and given by name — which is why the install is three steps" | P:1425-1428; P:1601-1603 |
| "**Only a superuser grants EXECUTE on a function of `pg_catalog`.** Where PUBLIC holds none on the lock functions (the company), a superuser gives three, outside the chain: `pg_try_advisory_lock(bigint)` to the installer …, and `pg_advisory_xact_lock(bigint)` to `os_owner` and to `os_engine` after `0001`." | C:248-251 |
| The separation text "does not see … NOTIFY, advisory locks" | C:303-304 |
| "**Who may call: nobody yet** … Each of those pieces brings its own outer door, checks its authority there and calls the law" | S20:348-356 |

### 1m. The events' run column, the writer, the doors' signatures
| Verbatim | Where |
|---|---|
| "`events`: one row per state change — time, company, job, part, run, actor" | P:362 |
| "An event's job, part and run arrive as columns with their tables (pieces 20, 21)." | P:365-366 |
| "*The signature changes at piece 20* (the job), again at 21 (the run)" | S19:210 |
| "the run on `os.events` — a part blocked unasked carries the run that caused it, which may be another part's, so no key ties an event's run to its part; … the run in the writer and in the doors' signatures" | S20:648 |
| "an argument the writer gains (the run, 21 — a signature said again by that piece's schema file). Never by a second door for the same table, and — inside stage 1 — never by a status word" | S20:360-363 |
| "21 (the run's column; `on_behalf_of` with the source message … the piece that first writes a delegated act names the relation and its key, and no delegated act is written before it; the wake)" | S19:559-562; B:777 |
| "a key onto a table that carries `os.fn_fixed` is ON DELETE RESTRICT … every piece that makes such a key" | B:775 |

### 1n. Tests, measurement, how it is built
| Verbatim | Where |
|---|---|
| "*Tests first:* a lease passed to a successor while the first worker returns late; two claims at once; two events committing in reverse order, a lost and a false wake, and the reader of state missing nothing; the cap; an engine's outage against a worker's real failure. *Measured first, on paper:* whether a model check of the protocol earns its place beside the cases." | B:437-440 |
| "Fable's note that a model check of the claim is more than the stage needs — it stays a question answered on paper in piece 21's SPEC, and nothing is installed without his word." | B:728-729; FA:169 "The TLA+ check in 21 is more than the stage needs; on paper it is harmless." |
| "The trial of five workers on one job, and one failure over five hundred parts timed, are this piece's. What Astra at max proved goes into the door in one sentence, or not at all." | B:446-447 |
| "What the pg-boss trial found for this engine: `…/REPORT.md`, its last table but one." | B:448 |
| "*What the paper pass does not prove* …: whatever lives outside the database — the gates in the runner, the wake, a lease's timing" | B:82-84 |

### 1o. What stage 1 leaves to a later piece or stage
| Verbatim | Where |
|---|---|
| "Not in stage 1 …: … the executor's retry ladder, the key-holding proxy, the router's rules, capacity per lane, stop, cancel and his stop … cost and expense rows" | B:44-47 |
| Stage 2: "the proxy, the register, the router and attempts; capacity per lane; stop, cancel and his stop; … money's first rows — the attempt's cost row and the expense row" | P:1377-1380 |
| "\| 16 \| Money records — the attempt's cost row and the expense row first … \| a deal as one row at stage 1; cost and expense rows at stage 2, with the card" | P:1290 |
| Area 8 "Model usage \| attempts … \| stage 2"; area 9 "Costs \| attempt cost rows … \| stage 3"; area 17 "failed attempts; blocked parts; stranded work … \| stage 2" | P:1041-1042, :1050 |
| "stage 2 \| a part's `cancelled` … the doors that change … an agent" | S20:660 |

---

## §2 WHAT LATER PIECES NEED OF THESE TABLES AND DOORS

- **22, the desk:** "*Tests first:* … a write from a stale attempt." (B:455-456). P:382: "writing to the desk … accepted only from the part's current attempt".
- **23, memory:** "A proposal by the job's master" (B:462). That act needs a run to name, but no source says so.
- **24, birth:** "the needs check before `routed → waiting`, with its alert, and its condition on **every** move into `working`" (S20:650; B:474-476, "the check runs again at its move into working"). The claim's `ready → working` therefore gains a needs condition at 24.
- **25, halal screen:** the screening part "has a run like any model work" (P:542-543). The refusal is recorded and "answers the refusal and does not raise" (S19:564-567).
- **26, artifacts:** "the function that moves a part's output in at the part's end, from the part's current attempt only" (B:498-499).
- **27, outward path:** "`action_requests` … asked only by a part's current attempt" (B:505-506). Also "*`working → waiting`* a part that pauses (27)" (S20:310).
- **29, his turns:** "`turns` — … the run that answered … the door his turn enters by … which wakes the answering run" (B:523-525; P:857). This is a run tied to a turn, possibly with no part.
- **31, story on paper:** "every act through the real doors under the real logins, the actors scripted" (B:79-80). The claim and renew doors must therefore be callable by a real login by 31.
- **33, the engine:** "It LISTENs and sweeps once a minute; claims, starts the part's seat …, renews, and reports. Its beat is written by the loop that claims. At its start it ends the seat processes a dead engine left … An unknown or stale window admits one seat and raises an alert. … *Tests first:* a crash in the middle of a part — back in ready, nothing lost, no attempt counted for the outage; a seat process left behind; … a lost notification covered by the sweep" (B:550-558). Also from S20:655: "the sweep asks `ready` for every `waiting` part that may be ready, and finds every `blocked` part whose dependencies are whole again … no cursor rests on it alone". And "a standing condition looks for its own earlier alert" (S19:564-567).
- **34, liveness read:** "stopped — an open run on it shown as stranded work, never as working" (B:561-562). "The engine's beat is written by the loop that claims work" (P:834). "The attempt row keeps the time of its last lease renewal — a working seat's beat" (P:840).
- **35, the screen's read contract:** "What his principal reads of jobs, parts, runs, artifacts, alerts and liveness … a "look" from a later writer — a tool call, the executor — reaches the same topic" (B:566-571). S20:656 adds: "who works it, the last mover and when".
- **37, model door:** "no run row, no call; each provider attempt its own row, subscription work as tokens and quota, `is_error` a failure; a model that is not active in the register refused; the master's choice of brain and effort per part with its reason … a stub … writes `stub` on every attempt. … *Tests first:* a call without a run; a banned model; a failed attempt's spend kept; a readiness never observed; the two routes of N.11 recorded with the master's reason." (B:579-586). B:766 hands it "the stub as a register row of its own or as a word on the attempt".
- **38, the assembler:** "Per run, recorded: each share; what the runtime does not expose is "not observed", never zero." (B:591)
- **39, runner and tool door:** "the tool door served in the runner's process, bound to the run in code … Every tool call leaves its row. … *Tests first:* two runs and their two bindings; a call naming another run, another job, another client, another actor; a tool the seat role was not given." (B:595-601)
- **40, gates and handover:** "the tool door's own row of that check, for that artifact version, passed … A handover, thin and forced: the successor continues from the desk and the old session can act no more. *Tests first:* … a handover in the middle of a part." (B:604-610). S20:309 adds "*`working → ready`* is the part given back — a lease that ran out, a handover (21, 40)", and S20:313-314 "Who then works it is the claim's and the handover's (21, 40)."
- **41, the executor:** it claims outbox rows, not parts. "claims in order, marks the row executing and commits" (B:613-614); "No row lock is held across an act outside the database (41)" (S20:347).
- **43, the story by itself:** "a locked idle case on the stub's own call counter and the attempt rows, which a planted idle caller turns red" (B:628-629). B:648 adds: "again in 43" for the late-returning worker.
- **44, the story live:** "One hour at rest measured on the carrier's own usage … The quota a part costs; where a money cost is unknown it is written unknown." (B:635-636). P:1252 asks for time, tokens and cost per arm.
- **45, the verdict:** "the first figure of what a part costs" (B:641-642).
- **Stage 2:** capacity per lane, stop, cancel, his stop, the router and attempts (P:1377-1378). The watcher: "a seat that spends while its desk and artifacts stand still wakes its master" (P:391-392). A sub-agent's stop (P:1038). Cost and expense rows (P:1290). The "look" window (S20:660).
- **Pieces 28, 30, 32, 36, 42:** no sentence found that asks anything of runs, attempts, tool calls, leases, the claim, the cap or the wake. 32's "a seat that dies with its runner" (B:545) concerns processes, not rows.

---

## §3 CONFLICTS AND GAPS

**C1. Run and attempt: one row or two, and the two meanings of "attempt".**
- *The claim sense.* P:381 says "Every claim creates a new attempt (its run)", making a claim's attempt the same thing as a run. P:270 says "the run is the part's current attempt". B:433 says "every claim makes a new attempt".
- *The model-call sense.* P:418-419 says "Each provider attempt is its own `run_attempts` row", and B:432 gives `run_attempts` "model … outcome, tokens, cost". N.6 (P:918) has "one attempt row per render". These are calls inside one run.
- *The two cross.* N.1 (P:840) says "The attempt row keeps the time of its last lease renewal". A lease belongs to a claim, so here "attempt row" can only mean the run. If it were the `run_attempts` row, a model switch inside a run would move the lease.
- *Which one the cap counts.* P:326 puts "attempts and their cap" on parts. P:396 counts "its attempt" when a lease expires. Both are claim-sense. Nothing makes a model switch, which is a new `run_attempts` row, count toward the cap. That reading is mine; no source says it.

**C2. Runs without a part.** A run answers a turn (P:857; B:523-525). Other runs belong to the auditor's command-line run and to embeddings (P:416-417). The ownership protocol (P:381) ties runs to parts. Is `runs.part_id` nullable? No source decides.

**C3. Cost.** B:432 makes cost a column, "NULL when unknown, never zero", and S18:170-171 agrees ("is the attempt's column, piece 21"). P:591 instead speaks of "the attempt's cost row (amount and currency …)". B:46-47 says "cost and expense rows" are not stage 1, and P:1290 puts them "at stage 2, with the card". Open: one column with or without currency, or a separate row later?

**C4. Capacity and his stop handed to 21 vs. not in stage 1.** S20:648 hands 21 "findings 1–3 of the pg-boss trial". By S20:342 the lock order is finding 4, so findings 1–3 are R:91-95: his stop's starvation, the per-lane lock, and renewing after a sleep. B:44-46 says "capacity per lane, stop, cancel and his stop" are not in stage 1. B:555 and P:387-388 still ask for "an unknown or stale window admits one seat", which is a limit on starting.

**C5. The pg-boss bench's cap does not fit the law.** The bench checks the cap at the next claim and moves the part from ready to blocked (Rb `lib.ts:119-126`). The law has no `ready → blocked` (`part_transition.sql:48-51`; S20:276-284). S20:648 says "`working → blocked` at the cap". The bench also undoes the count afterwards: "counted_attempts - 1" on the engine's return (Rb `t03-downtime.ts:38-41`).

**C6. The cap's alert.** S20:648 asks for "one alert in the same transaction". The law calls `fn_event(..., false)` (`part_transition.sql:113`). Only `fn_event` writes `os.alerts` (S19:233). Only the two doors may name `part.*` words (S20:533). S20:175 says "raised with its own event", which reads either as "the block's event" or as "a separate event of its own".

**C7. Which downtime counts.** P:397-398 counts no attempt for "Time the engine itself was down or the machine asleep, and time under his stop". B:434-435 names only "time the engine was down". The bench simulated sleep with Postgres still awake (R:103), not a real machine sleep.

**C8. What is protected by "current attempt only".** P:381-383 protects renewing, the desk, tools, outward acts and finishing. B:433-434 gives 21 only renewing and finishing. The rest is handed to later doors by B:88 and B:648. This is consistent, but the line runs at 21.

**C9. Two pieces test the same outage.** B:439 (21: "an engine's outage against a worker's real failure") and B:556 (33: "a crash … no attempt counted for the outage") test the same outcome. What stays in the database at 21 and what is left for the process at 33 is decided nowhere.

**C10. NOTIFY statement vs. pg_notify().** B:436 says the wake is "a statement NOTIFY". C:258-260 says any login may NOTIFY with no grant. Yet B:436-437 and P:1737 ask for `pg_notify()` to be granted by name. A:49 says the installer cannot grant a `pg_catalog` privilege. When a statement NOTIFY is enough is not decided. The function files must be static SQL, with no `format(` or `execute` (S20:424-426), so the channel must be a literal.

**C11. The location of the finding the build points at.** B:448 points at REPORT's "last table but one". REPORT has two tables: the Demands table (R:36-57) and the layer-versus-engine table (R:71-83). The findings "for the plan's OWN engine" are a list at R:90-96. The REPORT's PLAN line numbers are also off from today's PLAN: R:38 cites "361" for the first claim, which is now P:381.

**C12. The cap and his wish.** W:168 says "No fixed turn cap … stops a running job". The cap acts only after a lease expires or a part is given back (P:389, P:396). I read this as compatible, but no text says so.

**Questions no source decides:**
1. Are the claim's attempt and the run one row (C1)? Which columns does it carry: engine or process identity, lease until, last renewal, counted or not?
2. The cap's value, where it is held (on the part, or a default), and from what. B75 carries it (P:1279), and I did not read it.
3. The lease length, the renewal interval, and which clock is used (server time, transaction start).
4. How an outage is told from a real failure in the rows. The bench uses the engine's name on the attempt plus a "return" step (Rb `t03-downtime.ts:34-46`). The liveness row (N.1) is another possibility.
5. How renewing before the sweep is done after a real machine sleep in which the database also slept.
6. When a part goes to `failed` and when back to `ready`. Does a seat's reported failure count toward the cap?
7. Which login calls the claim, renew and finish doors: `os_engine`, or a runner login (P:731 says "the runner's login")? BUILD names five roles only (B:56).
8. Where the NOTIFY lives: in `part_transition` (S20:360 allows extending its body), in `fn_event`, or in 21's outer door. Its channel and payload.
9. How the claim takes a part without holding it while it waits for the job's row (S20:344-345; `part_transition.sql:32`).
10. The claim's order among ready parts: priority, age, or id. `jobs.priority` stands (S20:54). No source orders parts.
11. Which event carries the cap's alert (C6). Does `part_transition` gain an `alert` or `run` argument?
12. After a capped part goes `blocked → waiting`, is its counter reset?
13. Is a handover (40) a new claim, and does it count?
14. The outcome words for a run, for a provider attempt and for a tool call. None is named beyond `is_error`, the three outcomes of P:421 and `stub`.
15. What "tokens" means, given P:1487: the main loop or `modelUsage`.
16. Does a tool call belong to the run or to a provider attempt? Is its artifact-version column added at 26 as an empty-able column?
17. Is the agent's `active` state checked at the claim (21) or at 39 (AS B18)?
18. Is renewing refused for a part whose job has ended (S20:615)?
19. Which statement is "finishing": `working → done` through 21's door, before or beside 26's hand-in and 40's gate?
20. New event words for a claim, a renewal or an expiry, or only the law's `part.working` / `part.ready`? N.2 lists "a new attempt" among the "looks" (P:849).
21. Does `job_transition` also gain the run in its signature ("the doors' signatures", S20:648)?
22. Which run and attempt columns are fixed (`fn_fixed`) and which are kept (`fn_keep`)? Do they carry company and client, or only through the job (S20:141)?
23. What "What Astra at max proved goes into the door in one sentence, or not at all" means (B:447).
24. The timing measures for the five-worker trial and the 500-part failure. S19:519-524 and S20:623-625 warn that more than about 64 subtransactions in one transaction costs other sessions' reads, and they name sixty parts.
25. The model check: if it is to be run, installing a tool needs his word (B:729).

---

## §4 THE WORDS
- **Part statuses:** `waiting`, `ready`, `working`, `done`, `failed`, `blocked`. There is no `cancelled` at stage 1 (S20:96, :303).
- **Job statuses:** `received`, `routed`, `working`, `waiting`, `delivered`, `closed`, `cancelled`, `failed`. `waits_on`: `need`, `ruling`, `choice`, `approval`, `release` (S20:57-58).
- **Event words:** `part.ready`, `part.working`, `part.waiting`, `part.done`, `part.failed`, `part.blocked`, and the seven `job.*` (S20:163-165). Payload names: `from`, `on`, `after` (S20:168-170).
- **Rule names, under OS001** (S20:321-325):
  - `job.no_such_move`, `job.type_unknown`, `job.mandatory_part_not_done`, `job.part_open`
  - `part.job_ended`, `part.no_such_move`, `part.job_not_routed`, `part.dependency_not_done`, `part.dependency_broken`, `part.result_in_use`
  - `law.read_committed`
- **Error codes:** `22023`, `23001` (guards), `39P01`, `23503`.
- **Lanes:** `seat`, `studio`, `machine`. Part origin: `own`, `called`, `class` (S20:87-92).
- **Outcome words in the sources:**
  - "failure" (`is_error`); "cost unknown"; "not observed"; `stub`
  - "a checker's fall-back", "Hermes waiting" and "both down": three distinct outcomes (P:421)
  - N.6: "the outcome, the duration, the usage"
- **Liveness words:**
  - shown: **stopped**, **failed link**, **working**, **resting**, **unknown**; "stranded work" (P:836-838)
  - observed: "answers, failed with what, unknown"; readiness: "free, full" (P:831-832)
- **Stop words:** **pause**, **maintenance**, **emergency stop** (P:405-406).
- **Model status:** `testing`, `active`, `banned`, `retired`. Agent status: `active`, `suspended`, `archived`.
- **Send words:** `look`, `look_failed` (S19:166-168, :217-220).
- **Executor words** (not 21's): "executing", "parked", "to be reconciled" (P:404, :486-488).
- **From the bench's throwaway layer, not binding:**
  - `ended`: `finished`, `engine-down`, `his-stop`; `counts` true or false
  - event kinds: `born`, `claimed`, `renew`, `desk`, `finish`, `blocked-alert`, `attempt-not-counted:engine-down`, `stopped-by-him:not-counted`
  - stop modes: `run`, `pause`, `emergency` (Rb `lib.ts:63-75`, `t03-downtime.ts:38-41`, `t04-his-stop.ts:63-67`)
- **Not named anywhere:** a word for a lease's expiry, a run's status, a run attempt's outcome, or a tool call's outcome.

---

## §5 WHAT I READ
- **Read whole:**
  - B (796 lines)
  - S20 (702)
  - R (116)
  - Rb: `lib.ts`, `t01-claim-once.ts`, `t02-fencing.ts`, `t03-downtime.ts`, `t03-engine.ts`, `t03b-sleep-repeat.ts`, `t04-his-stop.ts`, `t07-capacity.ts`
- **Read in part:**
  - P: lines 1-80, 262-555 (§2 C, D, E, F, G, H), 582-606 (J), 725-734, 820-940 (N.1-N.6 opening), 996-1007 (N.11), 1027-1072 (O), 1074-1313 (§3, §4, §5), 1313-1516 (§6, §7, §8), 1596-1607, 1719-1764 (§12)
  - S19: lines 130-245 (decisions 9-22), §7, §8, §11
  - S18: lines 20-49, 112-177, §7, §8, §11
  - W: lines 43-182 (§4, §9, §10)
  - C: lines 230-309, 398-427
  - `db/functions/part_transition.sql`: lines 1-120
  - A: lines 48, 49, 81 (by grep)
  - FA: lines 160-174
- **Only searched (grep):**
  - P for attempt, lease, claim, cap and notify
  - W for retries, stop and cost
  - `db/schema/0012`–`0014` for status and fixed columns
  - `db/schema/` for notify and advisory
  - `fn_event.sql` and `job_transition.sql`, for their signatures only
- **Not read:**
  - Rb `t01-worker.ts`, `t05`, `t06`, `t07x`, `t08`, `run.sh`
  - `0016-jobs-parts-and-the-law.sql`; the bodies of `fn_event.sql` and `job_transition.sql`
  - `board/rows/B75.md`, which the brief's boundary does not cover; so the cap's source row is UNVERIFIED
  - `piece-21/R2-HAND-BRIEF.txt`
  - the empty `piece-21/evidence/`, which I listed
- **Ran:** nothing. No file was changed.
