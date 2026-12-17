# B85 — stage 1, piece 26: artifacts, their store, his verdict and his choice

**What stands when it closes:** what a job makes is kept as versions that never change. Each version is a list of files, each file lies in the store under its own hash, and the version's hash is the hash of that list.
A check, his choice, his verdict and a client's approval are four records of four tables, each naming the exact version it is about. A job that puts versions before him, or before its client, stops, and goes on only by that answer.
Nothing leaves the holding yet (27, 41), no seat hands anything in yet (39), and nothing of it is on his screen (35).
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN`, the new lock `piece-26` among its pieces.

Written 2026-12-17 by the lead (Fable 5.2; thought at xhigh) from PLAN.md §2 C, §2 D, N.3, N.5, N.9, BUILD.md §3, §6 (25 to 28, 39 to 41), §11's rows that name 26, wishes §§8, 9 and 12, `piece-25/SPEC.md` §7, `M2b/B/RECEIPT.md` Q4, and the standing files `0010` to `0021`.
**This contract holds no code.** A sentence marked **[choice]** decides what no source decides; its reason stands beside it.

**Heavy** [the lead]: his choice and the client's approval are gates, and the store's reader stands at the seat's wall. One blind pass over this contract before any test; three auditors at once over the code.

**Ready before ours:** `library/STACK.md` names no store of files, and gives the artifact store no tool; the platform's own storage service is no part of the bench and would put a second login and a network address beside the files. What is needed is a folder, SHA-256 and a rename, all in Node. Looked at: STACK.md §§1, 2. No trial was run.

## 1. What the piece leaves standing

- One schema file, `0022`: `os.artifacts`, `os.artifact_checks`, `os.asks`, `os.ask_versions`, `os.choices`, `os.approvals`, `os.verdicts`; `os.desk_inputs` takes an artifact's version beside an entry; one index on `os.events`; seven words of the catalogue.
- Five doors granted to `os_engine`: `artifact_put`, `artifact_open`, `artifacts_read`, `artifact_check`, `artifact_ask`. Two of his, granted to `authenticated`: `choice_decide`, `verdict_write`. Three doors of doors, granted to nobody: `fn_approval_give`, `fn_artifacts`, `fn_answers_write`.
- Standing functions changed: `job_transition`, `part_transition`, `fn_part_open`, `needs_sweep`, `fn_answers`, `screen_decide`, and the five of the desk: `desk_write`, `fn_desk_write`, `desk_open`, `desk_read`, `desk_headlines`.
- One package, `foundation/store` (`@dxb-foundation/store`), with no dependency but Node's own.

**Named adaptations.** (a) BUILD §6 (26) names the release among four records: its table comes with its only writer, the decision door of 27, onto the key this piece gives it (`artifacts_exact_key`); so "the one delivered" is proven here as a version that can be named with its hash, and its delivery at 27 and 41. His verdict is the fourth record here.
(b) §11 asks for a key from a job's `waits_on` to the record waited for, the guard said again, and a resume that names its wait: the records here are kept whole and a wait's end is read from them (decision 10), so nothing can change under a waiting job and a late answer cannot end another wait. `os.jobs` and `fn_moved` stay as they are.
(c) §11's rows on the `external` principal, on `contacts.party_id` and on `channels.platform` were met by `0020`.

## 2. What is decided here [the lead], with the reason

**Every column is `not null` unless it is said to be empty somewhere; every check is true or false and never unknown; every key is ON DELETE RESTRICT; "empty" is NULL.** "In form as a headline" and "not blank" are memory's rules (`0019`), tag characters refused in both. All seven tables are kept whole: `os.fn_keep` before update, delete and truncate. Every time is a finite `timestamptz`.

### The version

1. **`os.artifacts`: a row is one version of one thing a job made.**

   | Column | Type and rule |
   |---|---|
   | `job_id`, `number` | the primary key; `number` from 1 on this job: a worker names a version by it, so another job's cannot be named |
   | `name` | `text`, a slug of 1 to 64: the thing (`design-a`, `home`) |
   | `base`, `version`, `before` | `integer`; `base` 0 or more, the version it was built on; `version` greater than `base`; `before` generated, `base`, empty for 0; unique `artifacts_version_key (job_id, name, version)`; `artifacts_before_fkey (job_id, name, before)` onto it |
   | `about` | `text`, what it is, in one line for whoever chooses: 1 to 200, in form as a headline |
   | `files` | `text`, the list of decision 2 |
   | `hash` | `text`, 64 small hexadecimal digits; `artifacts_hash_check`: it is the SHA-256 of `files`' UTF-8 bytes. A row cannot say a hash that is not its list's |
   | `part_id`, `run_id` | key `artifacts_run_fkey (job_id, part_id, run_id)` onto `os.runs`; unique `artifacts_run_key (run_id, name)`: a run hands in a thing once |
   | `made_by`, `made_at` | key onto `os.principals`: the worker `os.fn_run_may_act` names |

   Unique `artifacts_exact_key (job_id, number, hash)`, for whoever must name the version and its bytes together (27, 41).
2. **The list is one text, and one rule writes it, in the store and in the door alike.** Its first line is `artifact 1`; then a line for each file: its SHA-256, a blank, its size in bytes without a leading zero, a blank, its path; every line ends with one line feed. The lines stand by path, in the order of its bytes, each path once.
   A path is 1 to 200 characters, pieces joined by `/`, each piece of `A-Z a-z 0-9 . _ -` and not beginning with a dot or a hyphen. From 1 to 2,000 files, 2 GiB in all; both are starting values.
   - A thing of one file is a list of one line: one form for a page with its pictures, a film and a text.
   - *Why one text and no table of files:* a list in rows would need a guard that closes it when the version is written, and a key for every line; as one text the check alone holds it to its hash.
3. **In force is the highest version of a name whose work is finished**: its run ended `done`, its part is `done`, and that run is the part's latest. So a version of a run that broke, or of a part taken back, is kept and counts for nothing, and the one before it stands.
   **`os.fn_artifacts(job uuid)`** is the one place that says so. STABLE; by `number`: `number, name, version, about, hash, part, made_by, in_force boolean, latest integer` (the number of the name's version in force, empty for none), `checked` (`passed`, `failed` or empty), `chosen boolean`, `approved boolean`.
   - `checked`: of each check part the newest word on **this** version; `failed` if one of them is, else `passed` if there is one. So a new version begins unchecked and nobody has to remember it: an earlier check is stale because it names another row.
   - `chosen`: the newest of the job's choices picked it. `approved`: the client's newest answer about it is yes.

### Handing in, and reading

4. **`os.artifact_put(run uuid, name text, base integer, about text, files text)` returns the number.** Granted to `os_engine`; called by the runner after the store has the bytes and before `run_end` (39). In this order:
   - the shape, `22023`: name, `base` from 0 to 2,147,483,646, `about`, and `files` whole by decision 2, its order, its sum and its count too; `law.read_committed`; `artifact.looks_secret`, over the name, the line and the paths;
   - the run's job and opener without a lock, `run.not_yours`; the job's row; **the run's earlier version of this name**: the same in every argument, its number again and nothing written, also when the run or the job has ended since; another, `artifact.already_in`; then `os.fn_run_may_act`;
   - `artifact.not_a_maker`: the run's part is not of the kind `work`. *Why [choice]:* who checks does not make, and a plan is the desk's. What a check leaves behind (a picture of a fault) is 40's to place;
   - `artifact.moved_on`: `base` is not the version of that name in force, 0 where none is;
   - `artifact.name_taken`: a version of the name above `base` comes from another part that is `working` or `done`. *Why:* three designers who each call their page `design` would otherwise overwrite one another in silence, and so would two who mend one page at once.
   It writes the row, its `version` the name's highest plus 1, and the event `artifact.added` (payload `artifact`, the number) on the job's topic. It is taken in a waiting job too: a run that was open when the job stopped may finish.
   *What it does not prove:* that the bytes lie in the store. The store says so to the runner; whoever hands a version out reads them against the hash (decision 18).
5. **`os.artifacts_read(run uuid)`** returns what `fn_artifacts` does of the run's job, and **`os.artifact_open(run uuid, artifact integer)`** one row, `hash, files`, of any version of the run's job, an overtaken one too; `artifact.no_such`, the job has none of that number. Both granted to `os_engine`, in the desk's order: job and opener without a lock, the job's row, `os.fn_run_may_act`. Neither says anything of another job. No version of its own job is closed to a run today, so no word for one is brought: it comes with the first wall inside a job (44's two arms).

### The check

6. **`os.artifact_checks`: one check part's word on one version.** `job_id`, `artifact`, key onto `os.artifacts`; `number bigint generated always as identity`, the primary key; `part_id`, `run_id`, key onto `os.runs`; unique `artifact_checks_run_key (run_id, artifact)`; `passed boolean`; `words text`, 1 to 1,000, not blank, empty only where it passed; `checked_by`, `checked_at`.
7. **`os.artifact_check(run uuid, artifact integer, passed boolean, words text)` returns text**, `passed` or `failed`. Granted to `os_engine`. The shape, `22023`; `law.read_committed`; `check.looks_secret`; the order of decision 5; the run's earlier word on this version: the same again, its answer and nothing written, also after the run's end; another, `check.already_said`; `check.not_a_checker`: the part's kind is neither `check` nor `walk`, or its rule is `halal.screen`; `artifact.no_such`; `artifact.not_in_force`; `check.own_work`: the run's agent made a version of this name. It writes the row and the event `artifact.checked` (`artifact`, `passed`), without an alert.
   That a part is not reported done without such a row, and the row of the tool that measured it, are 40's.

### Asking, and the wait

8. **`os.asks`: one question, put once by one run.** `id uuid`, the primary key; `kind`, `choice` or `approval`; `job_id`, `part_id`, `run_id`, key onto `os.runs`; unique `asks_run_key (run_id)`; `about`, as in decision 1; `asked_by`, `asked_at`; unique `asks_kind_key (id, kind)` and `asks_job_key (id, job_id)`.
   **`os.ask_versions`**: `ask_id`, `artifact`, the primary key; `job_id`; `place` from 1 to 10, unique with the ask; keys `(ask_id, job_id)` onto `asks_job_key` and `(job_id, artifact)` onto `os.artifacts`.
9. **`os.artifact_ask(run uuid, kind text, about text, artifacts integer[])` returns the question's id.** Granted to `os_engine`. The shape, `22023`: one dimension from 1, each number once; two to ten for a choice, one for an approval; `law.read_committed`; `ask.looks_secret`; the order of decision 5; the run's earlier question, the same again: its id, also after the run's end; another, `ask.already_asked`. Then:
   `ask.not_the_owner`: the run works neither a part of the job's owner, as `desk_write` judges one, nor one with this question's rule (decision 11); `ask.no_deal`: an approval, and the job's birth names no deal; `artifact.no_such`; `artifact.not_in_force`.
   It writes the question and its versions, the event `choice.asked` with its alert, or `approval.asked` without one (the client is waited for, not he), payload `ask`, and the job's move to `waiting` on that word, by the worker in this run. Where the job is not `working`, the law's `job.no_such_move` speaks and nothing is written: one question at a time.
   - That the client was sent the version he is asked about is 27's and 41's condition on an approval's question.
   - **The wait is the job's and no part's [choice].** PLAN N.9 has the parts that depend on the sample wait; here every part does, for nothing is claimed in a waiting job. *Why:* a first delivery stops the job by his wish (wishes §8: the rest follows after the client's approval), and a wait for one part alone is a second law beside the first. What could go on meanwhile stands still: said in §6.
10. **A wait begins with a question and ends by its answer.** `os.job_transition`, to `waiting` on `choice` or `approval`: `job.no_ask` where the job has no unanswered question of that kind. From it to `working`: `job.choice_open`, `job.approval_open`, while there is one. Asked where piece 25 asks for a ruling: after `job.no_such_move`, before `job.need_unmet`.
    `os.needs_sweep` resumes such a job once its question is answered and no need holds it, in both its readings, as it does a ruling's. So the answer is kept whatever lacks, and the same resume is asked again when the tool is there: §11's row. No answer door resumes a job itself; each wakes the engine.
    A screening taken back while the job waits cannot ask: the answer comes first (piece 25's row).
11. **A type says by a part that its work needs a choice or an approval.** Two rules of a `class` part: `ceo.choice`, `client.approval`. `os.fn_part_open` takes them on the kind `work` and the lane `seat` alone, `22023`. `os.part_transition` refuses such a part `done` where its latest run has not put its question: `part.not_asked`.
    `os.job_transition`, to `delivered`: `job.choice_missing` where the job has a part with the first rule and its newest question of that kind is not answered with a version; `job.approval_missing` where it has one with the second and the newest answer is not yes. Asked after `job.mandatory_part_not_done` and `job.part_open`. A job without such a part is asked for neither.
    - *Why a part and no column of the menu [choice]:* what a class demands already stands as mandatory parts that no caller can forget (30); a second place would have to agree with the first.

### His choice, his verdict, the client's approval

12. **`os.choices`: his answer to one question.** `ask_id`, the primary key; `kind`, always `choice`, key `(ask_id, kind)` onto `asks_kind_key`; `picked integer`, key `(ask_id, picked)` onto `os.ask_versions`, so only an offered version is picked; empty: none of these; `words`, his, 1 to 1,000, not blank, empty only where he picked; `decided_by`, `decided_at`.
    **`os.choice_decide(ask uuid, picked integer, words text)` returns text**, `picked` or `none`. Granted to `authenticated`. Its order, its locks and its second question of his right are `screen_decide`'s (piece 25, decision 13): his right, `42501`; the shape; `law.read_committed`; `choice.looks_secret`; the question's row `for no key update`, none or an approval `22023`; the job's row; his principal's `for key share`; his right anew; a standing answer, the same again, another `choice.decided`; `choice.job_ended`; `choice.not_offered`.
    It writes the row, the event `choice.answered` (`ask`, `picked`; with `lacking` and an alert as there), the desk's entry of decision 15, and `NOTIFY os_wake`.
    - **He chooses what he saw.** A version of the same name that came in meanwhile takes nothing from it, and is shown as newer.
    - A choice is no check, no release and no verdict: no door reads one for another.
13. **`os.verdicts`: what he said of a version.** `number bigint` identity, the primary key; `job_id`, `artifact`; `level`, `praised`, `accepted` or `refused`, or empty; `words`, verbatim, 1 to 4,000, not blank; `given_by`, `given_at`. Any number of rows on a version; the newest speaks. A version he has not looked at has none.
    **`os.verdict_write(job uuid, artifact integer, level text, words text)` returns the number.** Granted to `authenticated`; the same order, without a question; `artifact.no_such`; the newest verdict on this version the same in level and words: its number again. It is taken after the job's end too: that is when he mostly looks. The event `verdict.given` (`artifact`, `level`); on an open job the desk's entry too. It moves no job.
    - **Only his own call sets a level**, and it is empty where he gave none: no code reads one out of his words. *The three words [choice]:* `praised` alone may later become an example or a pattern (PLAN §4, rule 5); that a thing is good enough is not praise.
14. **`os.approvals`: a client's answer about one version.** `ask_id`, the primary key; `kind`, always `approval`, key as above; `job_id`, `artifact`, key `(ask_id, artifact)` onto `os.ask_versions`; `approved boolean`; `words`, the client's, 1 to 4,000, not blank, empty only where it approves; and what it rests on, each by its key, as `os.job_births` has them: `company_id`, `client_id`, `deal_id`, `source_id`, `use_id`, `channel_id`, `authority_id`, `contact_id`, `party_id`, `given_by`, `source_key`, `digest`, `said_at`, `given_at`. Unique `approvals_source_key (source_id, source_key)`.
    **`os.fn_approval_give(ask uuid, artifact integer, deal uuid, approved boolean, words text, source uuid, use uuid, authority uuid, source_key text, digest text, said_at timestamptz)` returns text**, `approved` or `refused`. Granted to nobody: 28 calls it for a message it has recorded, and answers for which question the message speaks of.
    The shape, the source's and the use's, `22023`, as `job_open`; `law.read_committed`; `approval.looks_secret`; the question's row, the job's, the source's; the same source and key: the same answer again, or `approval.message_changed`; `approval.answered`, another message has answered; `approval.job_ended`. Then four conditions, each alone, read in one statement after the last lock, the first two in `job_open`'s own words and at the instant `said_at`:
    1. `approval.not_authorised`: the authority is in force, of a person not erased, for the job's client;
    2. `approval.channel_not_theirs`: the use is in force, of the job's company, on the source's channel, for this client or for none;
    3. `approval.other_deal`: the deal named is the one the job was born on;
    4. `approval.other_version`: the version named is the one the question put;
    and `approval.before_asked`: `said_at` is earlier than the question. An old "looks good" approves nothing.
    It writes the row, the event `approval.answered` (`ask`, `approved`), by the contact's principal, the desk's entry, and wakes the engine. A no is no end of the job: it goes on, with a new version and a new question.
15. **Every answer reaches every worker in one entry.** `os.fn_answers(job)` is said again: each item begins with `of`: `screen`, `choice`, `verdict` or `approval`; then `about`, `words`, `at`, and `rulings` for a screen's, `picked` (the number, or null) and `offered` for a choice, `artifact` and `level` for a verdict, `artifact` and `approved` for an approval. The newest first by the number of the event that told it, for one order must hold over four tables (`events_job_idx` on `(job_id, id)` where `job_id` is given). The cut at 8,000 characters and `more` as before.
    The headline stays `Answered by the CEO: <n>`, all his answers counted; where a client has answered, `, by the client: <m>` follows.
    **A client's words are not in it**: the item says `"words": null` and `"unread": true` where there are some. *Why:* a later message of a giver is read by the screen before it reaches the desk (piece 25's row for 28), and a "yes, and one thing more" is such a message. 28 brings them.
    `os.fn_answers_write(job uuid, actor uuid)` writes the entry as `screen_decide` does today; the four doors call it, and nobody else writes an `answer`.

### The desk

16. **A spec's input names an entry or a version.** `os.desk_inputs`: `entry` may be empty; `artifact integer`, key `desk_inputs_artifact_fkey` onto `os.artifacts`; exactly one of the two is given (`desk_inputs_one_check`); unique `desk_inputs_artifact_key (job_id, spec, artifact)`; `desk_inputs_older_check` said again: no entry, or an older one.
    `desk_write` and `fn_desk_write` take `artifacts integer[]` after `inputs`: the same bounds, at each place one of the two. One to twenty in all. `desk.no_such_artifact`; `desk.not_in_force`, for a version that is neither in force nor the one he chose or the client approved: what he picked may be built on although a newer one came.
    `desk_read` and `desk_headlines` answer one column more, `artifact`: on such a row `entry`, `kind`, `body` and `whole` are empty, the headline is the version's `about`, `latest` is the number in force where it is another, and it costs what its line costs. `desk_open` answers `artifacts` beside `inputs`.
    The old signatures of the five are dropped by `0022`. The sections, the sheltered rows, the floor of 20,000 and the 600 stand: an input's line was counted at its longest already.
17. **`0022` refuses itself over a job that waits on `choice` or `approval`**: today's law lets one begin without a question, and no answer could end it. It locks `os.jobs`, then `os.desk_entries`, then `os.desk_inputs`. Delivered with the services stopped (the-chain.md §3).

### The store

18. **`foundation/store`: files under their hash, in a folder no seat's box is given.** Its caller is ours and names the folder; it logs in nowhere and knows no job.
    - **`openStore(root)`**: an absolute path to a folder that exists, is no link, is the process's own and open to nobody else (mode 700); else it refuses. It makes `objects/` and `incoming/` in it.
    - **`store.take(folder)`** answers `{ files, hash }`, decision 2's text and its hash, with every byte in the store; or `{ refused: [{ path, why }] }`, and then no version exists. **One entry that is not clean refuses the whole**, all named at once: half a site handed in as a whole one is worse than a refusal. Refused: a link, a hard link (more than one name), a pipe, a socket, a device, a set-uid or set-gid file, a name or a depth decision 2 does not allow, too many files or bytes, a file that changed while it was read, an empty folder given whole. A folder inside it is walked; an empty one is left out.
      Each file is opened without following a link and without waiting, judged on the open file and not on its name; hashed and copied in one pass, so what is stored is what was hashed; made durable; and given its name in the store by an act that never overwrites. A file that stands there already is read against its hash before it is believed. A name is shown as JSON text: it may hold a line's end.
    - **`store.layOut(files, into)`** writes a version into an existing, empty folder of the process's own, each file hashed as it is copied: one byte that differs, a size that differs, a file that is not there, and it fails, `store.damaged` or `store.missing`, and leaves `into` empty. It is the one way out of the store: for a worker's inputs (39), a check, and the sender, who sends that verified copy (41).
    - A stored file is mode 400. **Nothing in the package removes or changes one.** A file in the store that no version names is harmless: the bytes go first, the row after.
    - Two that store the same bytes at once both succeed and leave one file. What a killed process left in `incoming/` is no version; `openStore` removes what is older than a day there.
    - **It may run only when every box of the part is dead** (39's condition; 32 ends them): against a writer still alive it refuses what it sees change, and that is no wall.

## 3. Measured first, when the bench is free

`sha256` and `convert_to` in a check over a list of 2,000 lines, its time and its form; the list's shape judged by one pattern at that length; `0022` over rows of `os.desk_inputs`; the sweep with 2,000 jobs waiting on a choice; `fn_answers` with a job of 5,000 events, with and without the index.
Without the bench, now: the store's `take` and `layOut` over one file of 2 GiB and over 2,000 small ones.

## 4. The files

`db/schema/0022-what-a-job-makes.sql`; seven words in `event_types.json`: `artifact.added`, `artifact.checked`, `choice.asked`, `choice.answered`, `approval.asked`, `approval.answered`, `verdict.given` · ten new files in `db/functions/`, eleven changed (§1) · `foundation/store/` (`package.json`, `src/`), its name in `foundation/tests/package.json`, `foundation/tsconfig.json` and `pnpm-lock.yaml` · tests: `foundation/tests/artifacts/`, `foundation/tests/store/`, lock `piece-26`.

## 5. The cases

The rules of pieces 22 to 25 hold whole: run as the service logins and over the data API; each refusal at its own name; each call twice; two at once, the first committed and rolled back; a fault after each write leaves nothing.

**S — the story's rows.** Three designs by three parts; his pick; the merged version, its spec naming the picked one; a check of it by another agent; a second version; the first check speaks for the first alone; the version to be delivered named with its hash by `artifacts_exact_key`, and with another hash refused. Four rows read back, each with its maker, its part and its hash.

**V — the version.** Each column's check alone; a `hash` that is not the list's; a list with a line missing, two in the wrong order, one twice, a leading zero, no last line feed, a carriage return, 2,001 files, a sum over the limit, each wrong path (`..`, `/a`, `a//b`, `.env`, `-a`, a blank, `ş`). A version changed, removed, by the owner too.
In force: a run open, `done`, `broken`, `lost`; the part taken back and done again; version 2 of a broken run, version 1 standing. `base` old, ahead, of a version not in force. Two parts with one name: the first working, done, broken and back in `ready`; both mending version 1. The same call after the run's end and after the job's. A run that is over, of another service, of a suspended agent, of a check, a plan, the screening. Another job's number in every door.

**C — the check.** Each refusal; by the maker, by the maker of an earlier version of the name; two check parts, one failed and one passed, in both orders: `failed`; the failed one says again `passed` in a later run: `passed`.

**A — asking.** Each shape; a version overtaken, of a broken run; a second question of the job while the first waits; asked in a job that is not `working`; a run that asks twice. After it nothing of the job is claimed, an open run may hand in and end. A resume without an answer, by the law and by the sweep. Answered with a tool lacking: the job stays, its alert; the tool given, `resumed`. An answer to the first question does not end the second's wait. `0022` over a job waiting on `choice` without a question: refused whole.
Each rule's part `done` without its question; with another run's; `delivered` with no choice, after `none`, after a pick; the same three of an approval; a job without such a part.

**H — his.** A pick, none with words, none without: `22023`; a version not offered; by another signed-in account, by nobody, by a service; his sign-in taken while each door waits for each of its locks; the other answer after one; after the job's end. A verdict with each level and none, twice the same, a second one, on a delivered job, on a version of another job. No door of a worker writes either table.

**K — the client's approval.** All four conditions true: `approved`, the job resumed. Then **each of the four wrong alone**, with the other three true: an authority ended a moment before `said_at`, begun after it, of another client, of an erased person; a use ended, of another company, another channel, another client; another deal of the same client; another version. One said before the question. The same message again, with another digest; a second message. A no: the job goes on, and the next version needs its own. A question without a deal. Nobody may call the door.

**D — the desk.** An input of each kind in one spec, in their order; both or neither at a place; the same version twice; one chosen and overtaken, one overtaken and not chosen. The slice at 20,000 with twenty versions as inputs. Each item of the `answer` in its order across four tables, two in one millisecond; the cut; the client's words nowhere on the desk, in an event or in a look.

**F — the store** (no bench). Every entry of M2b's Q4, each alone and all together with one clean file: refused, all named, nothing taken as a version. A link to a canary outside: its words stand nowhere in the store or the answer. A folder that is a link; `root` a link, open to others, relative, absent. A file that grows while it is read. The same folder twice: the same hash. Two processes at once. A byte changed in a stored file: `layOut` fails and leaves nothing; `take` of the same bytes refuses to believe it. A process killed in the middle: no file under a name whose bytes differ. A full disk (a small file system of the case's own). **The list and the hash equal the door's** on the same files.

**T, L, M** — as at piece 25. `0022` over standing rows of the desk. Read from the files: each table is written by its one door; `desk_entries` of the kind `answer` by `fn_answers_write` alone; the store's package names no database, no network and no removal under `objects/`. What moves: piece 25's cases that spell the body of an `answer`; every call of the desk's five; the cases of pieces 20 and 24 that enter a wait for a choice or an approval without a question.

## 6. Known limits, said before the build

- **Nothing else goes on while a job waits** for him or for its client, though some of it could. A wait for one part is a later law, when a job shows the need.
- **A client who never answers holds the job for ever**, and a question cannot be taken back: expiry is N.8's (stage 2); 33 finds what stands still.
- **A second asker is refused while a question is open**, and its run spends an attempt.
- **The database believes the runner that the bytes are in the store**; a lost or damaged file shows itself when it is laid out, not before. The store is inside the backup only from stage 5.
- **Who holds the service's account can write into the store's folder.** The hash shows it; nothing prevents it.
- **The store only grows.** Nothing removes a version's bytes, a client's erased ones neither, until the erasure's door says how.
- **Names of files are plain Latin letters**; a worker is told and renames. Two names that differ in capitals alone are two files here and one on some clients' machines.
- **That three versions differ, or that the thing is what its line says, is nobody's here**: the check's (40) and his eye's.

## 7. Done when

§8's commits stand; the verdict is green; the audits' A and B are fixed, each on its own case; `the-chain.md` is at the twenty-second file; PLAN.md and BUILD.md name the adaptations of §1; and §11's rows:

| For | What this contract hands it |
|---|---|
| 27 | the release's record, its key onto `artifacts_exact_key`; `release` as a wait, in the form of decision 10, and the same resume by the sweep; a delivery is asked only for a version in force; whether it must be checked; a picture or a film is text to no code step, and "no text" is never a pass; that an approval is asked only of a version that was sent |
| 28 | it calls `fn_approval_give`: which question a message speaks of, the version and the deal it names, the contact's principal standing; the client's words are screened and then reach the desk, a yes with a wish beside it too; a changed mind is a later message |
| 30 | the site type's two parts with the rules `ceo.choice` and `client.approval`, their place and their needs |
| 32, 39 | the store's folder is given to no box; `take` runs after the part's last box is dead, then `artifact_put`, then `run_end`; which folder of the room holds what is handed in; a refused `take` is told to the worker, all of it; `layOut` before a run that has versions as inputs |
| 35, 36 | his list of questions with the versions offered, a check's state beside each, and what came in since; the verdict's three words on his screen |
| 40 | the check's row as the condition of `done`; the tool's own row beside it; where a check's pictures lie |
| 41 | the sender lays a version out and sends that copy |
| 44 | the word for a version a run may not open |
| stage 5 | the store in the backup; whether every version's files are there, asked regularly; the erasure: `os.approvals`' `words`, `os.verdicts`, and bytes |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max; taken in by the lead. 2. Two Astra sessions at high beside each other: the store's tests, which need no bench, and the chain's; read against the contract by two Opus hands; seen red, locked, committed, the package's empty shell before them.
3. The code by two other Astra sessions: the store's at once, the chain's when the bench is free and `temel-p20` is this lead's. 4. §3's measurement beside the tests. 5. Fable 5.2 at high, Opus 5.5 at max and Sol at xhigh at once, blind to each other; the fixes; the older tests once; the locks; the verdict; the records.
