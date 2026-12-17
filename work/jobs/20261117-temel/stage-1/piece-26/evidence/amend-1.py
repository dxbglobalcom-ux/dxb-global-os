"""The lead's corrections after the contract's blind pass; each old text must stand exactly once."""
import pathlib, re
f = pathlib.Path(__file__).resolve().parent.parent / "SPEC.md"
t = f.read_text()
def one(old, new):
    global t
    assert t.count(old) == 1, (t.count(old), old[:90])
    t = t.replace(old, new)
def block(start, end, new):
    global t
    assert t.count(start) == 1 and t.count(end) == 1, (start[:60], t.count(start), t.count(end))
    a, b = t.index(start), t.index(end)
    assert a < b
    t = t[:a] + new + t[b:]

one("A job that puts versions before him, or before its client, stops, and goes on only by that answer.",
    "A job that puts versions before him, or before its client, stops; what was to be built on the answer begins only after a yes, and a no opens the way to a new version.")
one("What is needed is a folder, SHA-256 and a rename, all in Node.", "What is needed is a folder, SHA-256 and a name given once, all in Node.")
one("beside an entry; one index on `os.events`; seven words of the catalogue.",
    "beside an entry, and `os.tool_calls` the version a call measured; one index on `os.events`; seven words of the catalogue.")
one("Three doors of doors, granted to nobody: `fn_approval_give`, `fn_artifacts`, `fn_answers_write`.",
    "Four doors of doors, granted to nobody: `fn_approval_give`, `fn_artifacts`, `fn_gate_met`, `fn_answers_write`.")
one("- Standing functions changed: `job_transition`, `part_transition`, `fn_part_open`, `needs_sweep`, `fn_answers`, `screen_decide`, and the five of the desk: `desk_write`, `fn_desk_write`, `desk_open`, `desk_read`, `desk_headlines`.",
    "- Thirteen standing functions changed: `job_transition`, `part_transition`, `fn_part_open`, `fn_run_over`, `needs_sweep`, `call_start`, `fn_answers`, `screen_decide`, and the five of the desk: `desk_write`, `fn_desk_write`, `desk_open`, `desk_read`, `desk_headlines`. What three of them take anew stands last and may be left out, so `job_open` and `fn_first_parts` stay as they are.")
block("(b) §11 asks for a key", "(c) §11's rows on", """(b) §11 asks for a key from a job's `waits_on` to the record waited for, the guard said again, and a resume that names its wait. The records here are kept whole; only `os.needs_sweep` asks a resume, and it and the law judge under the job's lock that the newest question of that kind is answered. So a late resume meets a job at work (`job.no_such_move`), or a new question without its answer (`job.choice_open`), or a wait that is over in truth. `os.jobs` and `fn_moved` stay as they are.
""")
one("were met by `0020`.", "were met by `0020`.\n(d) PLAN N.9 has the parts that depend on the sample wait for the client: they do, by the gate (decision 11), and the job's own wait stands beside it.")

# the version
one("each piece of `A-Z a-z 0-9 . _ -` and not beginning with a dot or a hyphen. From 1 to 2,000 files, 2 GiB in all; both are starting values.",
    "each piece of `A-Z a-z 0-9 . _ -` and not beginning with a dot or a hyphen; **no path is a folder of another** (`x` beside `x/y`, whatever stands between them in the list). An empty file is a file, its size `0`. From 1 to 2,000 files, 2 GiB (2,147,483,648 bytes) in all; both are starting values. A list longer than 600,000 bytes is refused before it is read.")
block("   - `checked`: of each check part", "   - `chosen`: the newest", """   - `checked`: what checkers said of **this** version. A word counts while the work that said it is finished, as a version does (its run ended `done`, its part is `done`, that run is the latest); `failed` if one that counts is, else `passed` if there is one. So a new version begins unchecked and nobody has to remember it: an earlier check is stale because it names another row. It does not say that every check the job owes was made: the law of mandatory parts does.
""")
one("   - `chosen`: the newest of the job's choices picked it. `approved`: the client's newest answer about it is yes.",
    "   - `chosen`: the newest question of one of the job's gates (decision 11) was answered with it. `approved`: the client's newest answer about it is yes.")
block("   - the run's job and opener without a lock, `run.not_yours`; the job's row; **the run's earlier version", "   - `artifact.not_a_maker`", """   - **the order of every writing door of a worker here**: the service's principal; the run's job and opener without a lock, `run.not_yours`; the job's row; what this run said before, compared in every argument, an empty one equal to an empty one: the same, its answer again and nothing written or sent, also when the run or the job has ended since; another, the door's own refusal; only then `os.fn_run_may_act`. Here: the run's earlier version of this name, `artifact.already_in`;
""")
block("   - `artifact.name_taken`", "   It writes the row, its `version`", """   - `artifact.name_taken`: a version of the name above `base` comes from a run of another part that is **still open**. *Why:* three designers who each call their page `design` would otherwise overwrite one another in silence, and so would two who mend one page at once. What a finished run left is met by `base`; what an ended one left without finishing holds no name.
""")
one("whoever hands a version out reads them against the hash (decision 18).", "whoever hands a version out reads them against the hash (decision 18). Nor that it holds no secret: the files themselves are read where they leave (27).")
one("Both granted to `os_engine`, in the desk's order: job and opener without a lock, the job's row, `os.fn_run_may_act`.",
    "Both granted to `os_engine`, in the desk's order: job and opener without a lock, the job's row, `os.fn_run_may_act`; a run that is over reads nothing.")

# the check
one("`os.artifact_checks`: one check part's word on one version.** `job_id`, `artifact`, key onto `os.artifacts`;",
    "`os.artifact_checks`: one check part's word on one version.** `job_id`, `artifact`, key `(job_id, artifact)` onto `os.artifacts`;")
one("`part_id`, `run_id`, key onto `os.runs`; unique `artifact_checks_run_key", "`part_id`, `run_id`, key `(job_id, part_id, run_id)` onto `os.runs`; unique `artifact_checks_run_key")
one("`checked_by`, `checked_at`.\n", "`checked_by`, key onto `os.principals`; `checked_at`.\n")
block("The shape, `22023`; `law.read_committed`; `check.looks_secret`; the order of decision 5;", "It writes the row and the event `artifact.checked`",
      "The shape, `22023`; `law.read_committed`; `check.looks_secret`; the order of decision 4, another word of this run on this version `check.already_said`; `check.not_a_checker`: the part's kind is neither `check` nor `walk`, or its rule is `halal.screen`, or **the run has no agent**: a judgement is somebody's, and what a machine measured is its tool's row (below); `artifact.no_such`; `artifact.not_in_force`; `check.own_work`: the worker `os.fn_run_may_act` names made a version of this name (principal with principal, `made_by`). ")
block("   That a part is not reported done without such a row,", "### Asking, and the wait", """   **The version a tool measured** (piece 21's row): `os.tool_calls` gains `job_id` and `artifact`, both empty or both given, keys `(run_id, job_id)` onto a new unique of `os.runs` and `(job_id, artifact)` onto `os.artifacts`, both fixed with the rest of the row. `os.call_start` takes `artifact integer default null` last: a version of the run's job, in force or not, else `artifact.no_such`: a maker may measure what it has handed in and not yet finished. The runner says it when it starts the tool, and no worker writes it.
   That a part is not reported done without such rows is 40's.

""")

# asking
one("`job_id`, `part_id`, `run_id`, key onto `os.runs`; unique `asks_run_key (run_id)`; `about`, as in decision 1; `asked_by`, `asked_at`; unique `asks_kind_key (id, kind)` and `asks_job_key (id, job_id)`.",
    "`number bigint` identity, unique, by which the newest is known; `job_id`, `part_id`, `run_id`, key `(job_id, part_id, run_id)` onto `os.runs`; unique `asks_run_key (run_id)`; `about`, as in decision 1; `asked_by`, key onto `os.principals`; `asked_at`; unique `asks_kind_key (id, kind)` and `asks_job_key (id, job_id)`; `asks_part_idx (part_id, number)`.")
one("keys `(ask_id, job_id)` onto `asks_job_key` and `(job_id, artifact)` onto `os.artifacts`.\n",
    "keys `(ask_id, job_id)` onto `asks_job_key` and `(job_id, artifact)` onto `os.artifacts`. That a choice has two to ten and an approval one, in places without a gap, and that none is added later, is the door's, its one writer, and the files are read for it (L).\n")
one("`ask.looks_secret`; the order of decision 5; the run's earlier question, the same again: its id, also after the run's end; another, `ask.already_asked`. Then:\n   `ask.not_the_owner`: the run works neither a part of the job's owner, as `desk_write` judges one, nor one with this question's rule (decision 11); `ask.no_deal`: an approval, and the job's birth names no deal; `artifact.no_such`; `artifact.not_in_force`.",
    "`ask.looks_secret`; the order of decision 4, another question of this run `ask.already_asked`. Then:\n   `ask.no_gate`: the run's part is not the gate of this kind (decision 11); `artifact.no_such`; `artifact.not_in_force`.")
one("   - That the client was sent the version he is asked about is 27's and 41's condition on an approval's question.\n",
    "   - Asking sends nothing to anybody: the client hears from the account's owner alone, through 27. That he was sent the very version he is asked about, that a version sent may still be asked about after a newer one came, and which sending an answer speaks of, are 27's and 41's, whose records say so.\n")
block("   - **The wait is the job's and no part's [choice].**", "10. **A wait begins", """   - **The whole job waits [choice]**, beside the gate that holds what depends on the answer. *Why:* a first delivery stops the job by his wish (wishes §8: the rest follows after the client's approval). What could go on meanwhile stands still: said in §6. A run that was open may finish.
""")
one("From it to `working`: `job.choice_open`, `job.approval_open`, while there is one.",
    "From it to `working`: `job.choice_open`, `job.approval_open`, unless the job's newest question of that kind is answered; a job with none does not pass.")
one("`os.needs_sweep` resumes such a job once its question is answered and no need holds it,", "`os.needs_sweep` resumes such a job once that holds and no need holds it,")
block("11. **A type says by a part", "### His choice, his verdict, the client's approval", """11. **The gate: a part that is done only by a yes.** Two rules of a `class` part: `ceo.choice`, `client.approval`. A type says by such a part that its work needs his choice or its client's approval, and what may begin only afterwards needs that part.
    - `os.fn_part_open` takes the two rules on the kind `work`, the lane `seat` and the owner's own seat role alone, `22023`; it gives the part to the job's owner, as an `own` one; `part.no_client`: `client.approval` on a job without a client, so a type that asks for one bears no such job.
    - **`os.fn_gate_met(part uuid)`**, STABLE, the one place that says so: the part's newest question is answered with a version he picked, or with the client's yes. It answers that version's number, or nothing.
    - **What the end of a gate's run becomes** (`os.fn_run_over`, for the outcome `done`): the gate is met, the part is `done`. It is not met, and this run put a question, or the part has a need that is not done: the part goes back, `waiting` where a need is open, else `ready`; no attempt is counted, and the run stands as `done`. Neither: `part.not_asked`, and nothing is written: else a worker who asks nobody would be taken again for ever.
      `os.part_transition` itself refuses a gate `done` that is not met, `part.gate_open`; and, where it is met, `part.answer_not_handed_on`: a part of the kind `work` that needs this gate has no spec in force with that version among its inputs. *Why:* so the merge names the design he picked and no other by mistake; a second design may stand beside it, for his words may ask for it.
    - **So an answer always finds somebody.** The job resumes, the gate is ready, and the owner takes it again with the answer on his desk. After a yes he writes it into the specs of what follows and ends. After a no he opens the new work **before** his own gate, and ends: `os.fn_part_open` lets `before` name, beside a waiting part, a gate that is working in the very run given. When that work is done the gate is ready again, and asks anew. A worker lost after his question loses nothing: the next one finds the answer, and nobody is asked twice.
    - A delivery needs no condition of its own: a gate is mandatory, and `job.mandatory_part_not_done` speaks.
    - *Why a part and no column of the menu [choice]:* what a class demands already stands as mandatory parts that no caller can forget (30). *Why only a gate may ask [choice]:* a question no part waits for holds nothing back.

""")

# his
one("key `(ask_id, picked)` onto `os.ask_versions`, so only an offered version is picked; empty: none of these;",
    "key `(ask_id, picked)` onto `os.ask_versions`, so only an offered version is picked; empty: none of these, and that key is then silent on purpose;")
one("empty only where he picked; `decided_by`, `decided_at`.", "empty only where he picked; `decided_by`, key onto `os.principals`; `decided_at`.")
one("**`os.verdicts`: what he said of a version.** `number bigint` identity, the primary key; `job_id`, `artifact`;",
    "**`os.verdicts`: what he said of a version.** `number bigint` identity, the primary key; `request_id uuid`, unique; `job_id`, `artifact`, key onto `os.artifacts`;")
one("not blank; `given_by`, `given_at`.", "not blank; `given_by`, key onto `os.principals`; `given_at`.")
one("**`os.verdict_write(job uuid, artifact integer, level text, words text)` returns the number.**",
    "**`os.verdict_write(request uuid, job uuid, artifact integer, level text, words text)` returns the number.**")
one("the newest verdict on this version the same in level and words: its number again.",
    "a request that stands: the same in every argument, its number again, whatever he said since; another, `verdict.request_reused`. *Why a request:* a first call sent again by the network after his second would else become his latest word.")
one("The event `verdict.given` (`artifact`, `level`);", "The event `verdict.given` (`verdict`, the number; `artifact`, `level`);")
block("14. **`os.approvals`: a client's answer", "15. **Every answer reaches", """14. **`os.approvals`: a client's answer about one version.** Nothing in it is empty but `words`, so no key is silent:

    | Columns | Key |
    |---|---|
    | `ask_id` (the primary key), `kind`, always `approval` | `(ask_id, kind)` onto `asks_kind_key` |
    | `job_id`, `artifact` | `(ask_id, job_id)` onto `asks_job_key`; `(ask_id, artifact)` onto `os.ask_versions` |
    | `company_id`, `client_id` | `(company_id, job_id)` and `(job_id, client_id)` onto `os.jobs` |
    | `deal_id` | `(job_id, deal_id)` onto a new unique of `os.job_births` |
    | `source_id`, `use_id`, `channel_id` | as `os.job_births`: the source's channel, the company's use, the use's channel |
    | `authority_id`, `contact_id`, `party_id`, `given_by` | as `os.job_births`: the authority for this client, its contact and party, the contact's principal |
    | `approved boolean`; `words`, the client's, 1 to 4,000, not blank, empty only where it approves | |
    | `source_key`, `digest`, `said_at`, `given_at` | the checks of `os.job_births`; unique `approvals_source_key (source_id, source_key)` |

    **`os.fn_approval_give(ask uuid, artifact integer, deal uuid, approved boolean, words text, source uuid, use uuid, authority uuid, source_key text, digest text, said_at timestamptz)` returns text**, `approved` or `refused`. Granted to nobody: 28 calls it for a message it has recorded and whose origin it has verified; a use says where a message may come from and never who wrote it. Client, company, contact and principal are derived and never arguments.
    The shape, `22023`: a `said_at` ahead of the clock, and a source and a use of two channels, as in `job_open`; `law.read_committed`; `approval.looks_secret`; the locks: the source's row, the question's, the job's. The same source and key: the same in every argument, the same answer again; else `approval.message_changed`. Then `approval.answered`, another message has answered; `approval.job_ended`. Then four conditions, read in one statement after the last lock, and spoken in this order:
    1. `approval.not_authorised`: at `said_at` the authority and the client's relationship are in force, the contact is not erased, the party is the source's where that names one, and the client is the job's; and the contact has a principal;
    2. `approval.channel_not_theirs`: at `said_at` the use is in force, of the job's company, for this client or for none;
    3. `approval.other_deal`: the deal named is the one the job was born on;
    4. `approval.other_version`: the version named is the one the question put, and it was made before `said_at`: an old "looks good" approves nothing that came after it.
    A quick client's yes may be older than the question and counts: that it came after the sending is 41's to say. An interval holds its first instant and not its last.
    It writes the row, the event `approval.answered` (`ask`, `approved`), by the contact's principal, the desk's entry, and wakes the engine. A no is no end of the job (decision 11).
""")
one("then `about`, `words`, `at`, and `rulings` for a screen's, `picked` (the number, or null) and `offered` for a choice, `artifact` and `level` for a verdict, `artifact` and `approved` for an approval.",
    "then `about` (the worker's line, the question's, or the version's for a verdict), `words`, `at`, and `rulings` for a screen's, `picked` (the number, or null) and `offered` (the numbers, by place) for a choice, `artifact` and `level` for a verdict, `artifact` and `approved` for an approval. A refused screening is none of them, as before.")
one("The newest first by the number of the event that told it,", "The newest first by the number of the event that told it, which names the record by its own number or id,")
one("the item says `\"words\": null` and `\"unread\": true` where there are some.", "the item says `\"words\": null`, and `\"unread\"` is true where there are some and false where there are none.")

# desk
block("    `desk_write` and `fn_desk_write` take `artifacts integer[]` after `inputs`", "    The old signatures of the five are dropped", """    `desk_write` and `fn_desk_write` take `artifacts integer[] default null` **last**. Left out, all is as before. Given, the four lists are given, of one dimension from 1 and one length from 1 to 20, and at each place exactly one of `inputs` and `artifacts`; a number once among the entries and once among the versions, so entry 1 and version 1 may stand side by side; the request's replay compares all four. `desk.no_such_artifact`, with the entries' absences; `desk.not_in_force`, with theirs, for a version that is neither in force nor one a gate of this job was answered with (`fn_gate_met`): what he picked may be built on although a newer one came.
    `desk_read` and `desk_headlines` answer one column more, last, `artifact`: on such a row `entry`, `kind`, `body` and `whole` are empty; the headline is the version's `about`; `stands` says whether it is in force now, and `latest` which number is, where it is another: neither says that nothing of that name stands any more. It costs what its line costs and is no entry in `os.desk_reads`' count. `desk_open` answers `artifacts` last, its lists in their order.
""")
one("The old signatures of the five are dropped by `0022`.", "The old signatures of the five and of `call_start` are dropped by `0022`.")
one("and no answer could end it. It locks", "and no answer could end it; and over an open job with a part that bears one of the two rules. It locks")
t = t.replace("It locks `os.jobs`, then `os.desk_entries`, then `os.desk_inputs`.", "It locks `os.jobs`, then `os.runs`, `os.tool_calls`, `os.desk_entries` and `os.desk_inputs`.")

# the store
block("18. **`foundation/store`", "## 3. Measured first", """18. **`foundation/store`: files under their hash, in a folder no seat's box is given.** Its caller is ours and names the folders; it logs in nowhere and knows no job. Every function is asynchronous; a fault is an `Error` whose `code` is one of `store.bad_root`, `store.bad_place`, `store.bad_list`, `store.missing`, `store.damaged`, `store.failed` (the machine's own: no room, no right; its cause kept).
    - **`openStore(root)`**: an absolute path to a folder that exists, is no link, is the process's own and open to nobody else (mode 700). `objects/` and `incoming/` are made in it or found there, and are judged in the same way each time.
    - **`store.take(room, place)`** answers `{ files, hash }`, decision 2's text and its hash, with every byte in the store and durable; or `{ refused: [{ path, why }], more }`, and then no version exists. `room` is the folder of one attempt, absolute, the process's own; `place`, a path by decision 2's rule, is the folder in it that holds what is handed in and nothing else, so what the worker was given is never taken for what it made. **No link is followed on the way either**: `place` and every folder under it are opened as folders and not as links, and what they hold is reached through the open folder.
      **One entry that is not clean refuses the whole**: half a site handed in as a whole one is worse than a refusal. The first 100 are named, `more` counts the rest. `why` is one of `link`, `hard_link` (more than one name), `pipe`, `socket`, `device`, `special_bits` (set-uid, set-gid), `bad_name` (decision 2, a name that is no text too), `unreadable`, `changed` (while it was read), `too_many`, `too_large` (as it says its size, holes too), `empty` (no file in the whole). An empty folder inside is left out.
      A `path` is shown as JSON text: it may hold a line's end. Clean files of a refused whole may lie in the store: no version names them.
    - **How a file gets its name**, so that a crash leaves a whole file or none: opened without following a link and without waiting, judged on the open file; copied and hashed in one pass into a file of its own in `incoming/`, the source the same before and after; every byte written, or it fails; made durable, mode 400; then named in `objects/` by a hard link, which fails where a name stands; then the folder made durable; then its name in `incoming/` gone. **Who finds the name taken** reads that file against its hash and size, through no link, and makes the folder durable too before it answers: two that store the same bytes at once both succeed, and neither trusts what the other has not yet made lasting. One that differs is `store.damaged` and is never mended in silence.
    - **`store.layOut(files, hash, into)`** writes a version out. The list is judged whole by decision 2, and against `hash`, which comes from the database's row (`store.bad_list`); `into` is an absolute path that does not exist yet, in a folder that is the process's own and open to nobody else (`store.bad_place`). Everything is written and hashed beside it and then given the name `into` in one act: it is whole or it is not there. One byte, one size that differs: `store.damaged`; a file that is not there: `store.missing`; what was written is taken away. Two for one `into`: one succeeds, and neither removes anything of the other's. Files are mode 600, folders 700; no file comes out as a program.
      It is the one way out of the store: for a worker's inputs (39), a check, and the sender, who sends that verified copy (41). Room, store and `into` never lie one inside another, but `into` may lie in a room.
    - **Nothing in the package removes or changes a file under `objects/`**, nor one in `incoming/` that this very call did not make: what a killed process left there is no version and waits for stage 5's broom.
    - **It may run only when every box of the part is dead**: after `wall.close()` and never after `wall.still_alive` (32, 39). Against a writer still alive it refuses what it sees change, and that is no wall.

""")
one("the sweep with 2,000 jobs waiting on a choice;", "the sweep with 2,000 jobs waiting on a choice; the list's rule that no path is another's folder, at 2,000 paths;")
one("ten new files in `db/functions/`, eleven changed (§1)", "eleven new files in `db/functions/`, thirteen changed (§1)")

# the cases
one("a check of it by another agent; a second version; the first check speaks for the first alone; the version to be delivered named with its hash by `artifacts_exact_key`, and with another hash refused. Four rows read back, each with its maker, its part and its hash.",
    "a check of it by another agent. Four rows read back, each with its maker, its part and its hash, and the way from the pick to the merge read from the spec. Then, apart: a fifth row, the merge's second version, unchecked, while the first check speaks for the first. A table of the case's own whose key points at `artifacts_exact_key`: the version with its hash taken, with another hash refused by the key. The working file changed after it was handed in: the version is as it was.")
one("a sum over the limit, each wrong path", "a sum at the limit and one byte over, a size of twelve digits, `x` with `x-y` and `x/y`, an empty file, each wrong path")
one("Two parts with one name: the first working, done, broken and back in `ready`; both mending version 1.",
    "Two parts with one name: the first working, done, broken and back in `ready`, and **broken and then done without that name**; taken back and done again without it; both mending version 1. Scenes in which a thing's `version` and its `number` differ.")
one("**C — the check.** Each refusal; by the maker, by the maker of an earlier version of the name; two check parts, one failed and one passed, in both orders: `failed`; the failed one says again `passed` in a later run: `passed`.",
    "**C — the check.** Each refusal; by the maker, by the maker of an earlier version of the name, by a run without an agent; two check parts, one failed and one passed, in both orders: `failed`; the failed one taken back says `passed` in a later run: `passed`; that run breaks: its word counts for nothing. A check whose run broke after a pass. A tool's call with a version, with none, with another job's number, with one this very run handed in; its version changed later by the owner.")
block("Each rule's part `done` without its question;", "**H — his.**", """**The gate.** Its run ended with nothing asked: `part.not_asked`; with a question: back, no attempt counted, nothing that needs it ready. After `none`, and after the client's no: the job resumed, **what needs the gate tried by every lane's claim and not taken**; the owner takes the gate, opens two new designs before it, ends; they are done; he asks anew. After a pick: the merge's spec without the picked version, with another one alone: `part.answer_not_handed_on`; with it, and with two: `done`, the merge ready. The asking run lost before the answer and after it: the next one finds the question and the answer, and no second question stands. `before` naming a gate of another run, a working part that is none. Two gates of one kind, one after the other, each by its own question. A gate in another seat role, on another lane, of another kind; `client.approval` on the company's own job: no birth. `delivered` with a gate open.

""")
one("A verdict with each level and none, twice the same, a second one,", "A verdict with each level and none; one request twice, and again **after a second verdict**: the second stays the newest; one request with other words; the same words as a new request; two at once;")
one("an authority ended a moment before `said_at`, begun after it, of another client, of an erased person;",
    "an authority ended a moment before `said_at`, at that very instant, begun after it, of another client, of an erased person, of another party than the source's; the relationship begun after it; a contact with no principal;")
one("another version. One said before the question.", "another version, one made after `said_at`. A source and a use of two channels: `22023`. A yes older than the question and younger than the version: taken. One key from two sources.")
one("**D — the desk.** An input of each kind in one spec, in their order; both or neither at a place; the same version twice;",
    "**D — the desk.** An input of each kind in one spec, in their order, entry 1 beside version 1; every standing caller without the new list; both or neither at a place; the same version twice; a replay with one version changed; lists of unequal length, from 0, of 21; one that lost its force with none after it;")
one("**F — the store** (no bench). Every entry of M2b's Q4,", "**F — the store** (no bench). `place` a link, and a folder under it; a name that is no text; `objects/` a link; a stored file that is a link to the right bytes. Every entry of M2b's Q4,")
one("A byte changed in a stored file: `layOut` fails and leaves nothing;", "Two `layOut`s for one `into`; `into` standing already, in a folder open to others; a list whose hash is another's; `x` beside `x/y` given to `layOut`. A byte changed in a stored file: `layOut` fails and leaves nothing;")
one("every call of the desk's five; the cases of pieces 20 and 24 that enter a wait for a choice or an approval without a question.",
    "the rows of `os.desk_inputs` and `os.tool_calls`; every case that enters a wait for a choice or an approval without a question: `law`, `birth`, `runs` (its stage, the claims, the races), `halal` (a screening beside a choice's wait), `desk`. Each keeps what it was written to prove. A real birth with a card and first parts, on a clean build and on an upgrade.")

# limits
one("- **A second asker is refused while a question is open**, and its run spends an attempt.",
    "- **One question at a time on a job.** A second gate that asks while the first waits is refused, and its run can end only as broken: a type puts its gates one after another (30).")
one("- **The store only grows.**", "- **A power cut is argued and not tried**: the cases kill processes. A hand's wall lets one file grow to 256 MiB (32); the store's 2 GiB is for what other lanes make.\n- **The store only grows.**")
one("- **That three versions differ,", "- **A designer may check the merge of his own design**: the rule looks at who made a version of that very thing. Checks sit in another seat role than the makers (30); who may be given a check is 40's.\n- **That three versions differ,")

# handed on
one("that an approval is asked only of a version that was sent |", "that an approval is asked only of a version that was sent, also when a newer one is in force by then; which sending an answer speaks of; the released files read for a secret |")
one("| it calls `fn_approval_give`: which question", "| it calls `fn_approval_give` after it has verified the origin: which question")
one("| the site type's two parts with the rules `ceo.choice` and `client.approval`, their place and their needs |",
    "| the site type's two gates in its owner's seat, one after the other, what needs each of them, and the checks in another seat |")
one("which folder of the room holds what is handed in; a refused `take` is told to the worker, all of it; `layOut` before a run that has versions as inputs |",
    "which folder of the room is `place`, apart from what the worker was given; the worker is gone when `take` refuses, so its list is told to the next attempt; `layOut` before a run that has versions as inputs; the version a tool measures, named in `call_start`; a new part opened before the gate in the gate's own run |")
one("| the check's row as the condition of `done`; the tool's own row beside it; where a check's pictures lie |",
    "| the check's row as the condition of a check's `done`, the tool's row as that of a maker's; that a claim gives a check to nobody who made the thing; where a check's pictures lie |")
one("the erasure: `os.approvals`' `words`, `os.verdicts`, and bytes |", "a broom for `incoming/` and for files no version names; the erasure: `os.approvals`' `words`, `os.verdicts`, and bytes |")
t = t.rstrip("\n") + """

## 9. The contract's blind pass, and what was taken (2026-12-17)

GPT-6.3 Astra at max, 17 minutes, 293 thousand tokens (`ASTRA-contract.md`): thirteen A, twelve B. It kept the seven tables, the list as one text, the desk's form and the store as a folder.

**Taken.** A2, A3, B2, B6: an answer is now a gate's (decision 11): a part that is done only by a yes, taken again by the job's owner after every answer; before, a no would have let the rest of the work begin, and a worker's loss would have asked twice. A1: an abandoned try holds no name. A5: a check's word counts as a version does. A6: principals are compared, and a check needs a person. A7: the version a tool measured is in the tool's row. A8: a verdict has a request. A9, B8: the new arguments stand last, so no birth breaks. A10: the approval's keys, one by one. A11: no path is another's folder. A12, A13: the store's ways, its crash and its two writers said step by step; its broom is gone. B1, B4, B7, B9, B10, B11, B12.
**Taken in part.** A4: which sending an answer speaks of belongs to the records of 27 and 41; here a quick yes is no longer refused, and one older than the version is. B3: who adds to a question later is held by its one writer and the reading of the files, as piece 25 does. A6: the makers of a merge's inputs are not barred (§6).
**Not taken.** B5: the key from the wait to its record: adaptation (b) says why nothing is lost; its point about a wait without any question is.
"""
f.write_text(t)
print(len(t))
