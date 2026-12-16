# B85 — stage 1, piece 22: the desk

**What stands when it closes:** a job has a desk. What its giver asked, what its owner planned and decided, what each
part is to do and what came out of it are written there, and nothing written ever changes or leaves. A worker that
takes a part is handed what that part needs and nothing more, inside a budget, however large the desk has grown; what
was not handed is said, and can be opened one entry at a time. No worker reaches another job's desk, whichever client
it belongs to, and one whose run is over neither reads nor writes. Nothing of it is on his screen yet (35), and no
model reads it yet (38, 39): the actors are the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN
pieces=20`, the new lock `piece-22` among them.

Written 2026-12-16 by the lead (Fable 5.2 at xhigh, his word of that day) from PLAN.md §2 C, §2 D, §3 and §4, BUILD.md
§6 and §11, piece 21's SPEC §8, and two reading reports. **This contract holds no code.** A sentence marked
**[choice]** decides what no source decides; its reason stands beside it.

## 1. What the piece leaves standing

- Three tables — `os.desk_entries`, `os.desk_inputs`, `os.desk_reads` — in one schema file, `0018`; and the unique pair
  `runs_job_id_key (job_id, id)` on `os.runs`.
- Four doors granted to `os_engine`: `desk_write`, `desk_read`, `desk_headlines`, `desk_open`; and one door of doors
  granted to nobody, `fn_desk_write`.

Not here, each named with its piece in §8: who writes the brief and the client's card (24), artifacts as inputs (26),
the order and the form in which a model is given the slice (38), the tools a seat calls (39), the handover's protocol
and the gate on a result (40), any grant from one desk to another, two planners blind to each other (stage 2), a group
of parts folded into one summary (stage 2), his screens (35).

## 2. What is decided here [the lead], with the reason

### The record

1. **`os.desk_entries` is the record.** No column has a default.

   | Column | Type and rule |
   |---|---|
   | `id` | `bigint generated always as identity`, the primary key and the order of writing |
   | `job_id` | `uuid not null`, key `desk_entries_job_fkey` onto `os.jobs (id)` — whose desk |
   | `kind` | `text not null`, `desk_entries_kind_check`: one of `brief`, `plan`, `decision`, `spec`, `result`, `handover`, `note`, `open_item` |
   | `part_id` | `uuid`, key `desk_entries_part_fkey (job_id, part_id)` onto `os.parts (job_id, id)` — the part the entry is for: the one a `spec` describes, a `result` or a `handover` comes from, a `note` is addressed to; given exactly for these four (`desk_entries_part_check`) |
   | `run_id` | `uuid`, key `desk_entries_run_fkey (job_id, run_id)` onto `os.runs (job_id, id)` — the run that wrote it; empty only on a `brief` or a `spec` (`desk_entries_run_check`), which the birth of a job writes with no run (24) |
   | `actor_id` | `uuid not null`, key `desk_entries_actor_fkey` onto `os.principals (id)` |
   | `replaces_id` | `bigint`, decision 3 |
   | `closes` | `boolean not null`, decision 3 |
   | `headline` | `text not null`, one line that says the thing itself: 1 to 200 characters, no control character, no white space at either end (`desk_entries_headline_check`) |
   | `body` | `text`, not blank when given; empty where the headline says it all; a `brief`, a `plan` and a `spec` always have one (`desk_entries_body_check`) |
   | `written_at` | `timestamptz not null`, finite (`desk_entries_time_check`) |

   - *A number and not a uuid* **[choice]**: a model copies an entry's id to open it, and a short number is copied
     rightly and costs little. It opens nothing by itself (decision 12). Numbers have gaps and follow the writing, not
     the commit.
   - *An entry carries no company and no client*: its scope is its job's, read through the key, as a run's is (piece 21,
     decision 4). So piece 20's pair of keys, which a row needs when it carries a client, has nothing to hold here.
   - *The author's part* is the run's, and is stored nowhere a second time.
2. **`os.desk_inputs`: what a part's spec tells its worker to read.** `spec_id bigint` and `number integer`, 1 to 20
   (`desk_inputs_number_check`), the primary key; `job_id uuid not null`; `entry_id bigint not null`; `place text` —
   which section of it, 1 to 200 characters, or empty for the whole; `why text not null`, 1 to 300 characters; both
   one line, as a headline is (`desk_inputs_words_check`). Keys `desk_inputs_spec_fkey (job_id, spec_id)` and
   `desk_inputs_entry_fkey (job_id, entry_id)` onto the unique pair `desk_entries_job_id_key (job_id, id)`; unique
   `desk_inputs_once_key (spec_id, entry_id)`. That the spec is a `spec` is the writer's (decision 7), with a reading
   case that nobody else writes the table.
   **An input names an entry of the same desk, and the key holds it.** BUILD §6 asks for "a named input of another
   client's, left out" of the slice. Here it cannot be named at all: the door refuses it and the database refuses the
   row, so there is nothing to leave out. *Named adaptation.* The case "left out" is real once an input can name
   something that outlives its job, an artifact, and goes to 26 with the stale version (BUILD §11).
3. **What is in force is read, not stored.** An entry is **in force** while no entry replaces it and it does not itself
   close. A newer entry names the one it replaces; the older stays in the record, untouched.
   - *Why no second table that points at what stands* **[choice]**: a pointer is a second truth that can disagree with
     the record, and a guard would be needed for the agreement. Read from the record it cannot be wrong.
   - **One replacer at most**: unique `desk_entries_replaces_key (replaces_id)`. Same desk and same kind: key
     `desk_entries_replaces_fkey (job_id, kind, replaces_id)` onto the unique `(job_id, kind, id)`; same part: key
     `desk_entries_replaces_part_fkey (part_id, replaces_id)` onto the unique `(part_id, id)`, silent where the kind has
     no part — and then neither entry has one. So what replaces one another is a line and never a tree.
   - **One first entry where only one may stand**: unique indexes over the entries that replace nothing —
     `desk_entries_one_brief_idx (job_id)` for `brief`, `desk_entries_one_plan_idx (job_id)` for `plan`,
     `desk_entries_one_of_a_part_idx (part_id, kind)` for `spec`, `result` and `handover`. With the rule before it, a
     job has at most one brief and one plan in force and a part at most one spec, one result and one handover — held by
     the database, for the owner of the tables too.
   - Any number of `decision`, `note` and `open_item` lines stand side by side.
   - **`closes` ends a line without a successor**: a decision withdrawn, a note dealt with, an open item settled; the
     closing entry says how. Only on those three kinds and only with `replaces_id` (`desk_entries_closes_check`).
4. **`os.desk_reads`: what was handed to whom.** PLAN §3.7 asks for the slice's size and how often a seat opened
   further entries; that is a count of rows, and the row also says who saw what. `id bigint generated always as
   identity`, the primary key; `job_id`, `run_id` `uuid not null`, key `desk_reads_run_fkey (job_id, run_id)` onto
   `os.runs (job_id, id)`; `what text not null`, one of `slice`, `headlines`, `entry` (`desk_reads_what_check`);
   `entry_id bigint`, key `desk_reads_entry_fkey (job_id, entry_id)`, given exactly when `what` is `entry`; `budget` and
   `left_out`, `integer`, given exactly when it is `slice`; `entries` and `characters`, `integer not null`; none of the
   four below zero (`desk_reads_shape_check`); `read_at timestamptz not null`, finite. It says what was handed, never
   that it was understood.
5. **All three tables are kept whole**: `desk_entries_kept`, `desk_inputs_kept`, `desk_reads_kept` — `os.fn_keep` before
   update, delete and truncate, `enable always`. No column changes, so `os.fn_fixed` has nothing to hold. Every key is
   ON DELETE RESTRICT, immediate. Index `desk_entries_job_kind_idx (job_id, kind, id)`; what else earns its place is
   measured at scale (§3).

### Writing

6. **`os.desk_write(run uuid, kind text, part uuid, headline text, body text, replaces bigint, closes boolean,
   input_entries bigint[], input_places text[], input_reasons text[])` returns the entry's id.** A worker writes to
   its own job's desk and names no job: the run says which. In order: the call's shape; the job's row, `for no key
   update`, its id read from the run without a lock; `fn_run_may_act`; who may (below); then `fn_desk_write`.
   **Every write takes the job's row** **[choice]**: a worker writes a few times in its life, and one writer at a time
   makes "in force", the one that stands and the count of decisions true until the commit. A claim does not wait for
   it (piece 21, decision 11).

   | Kind | Who writes the first | Who replaces or closes | `part` in the call |
   |---|---|---|---|
   | `plan`, `decision` | the job's owner | the job's owner | empty |
   | `spec` | the job's owner | the job's owner | the part it describes |
   | `result`, `handover` | a run, for its own part | a run of that part | empty; the door writes the run's |
   | `note` | any run of the job, to another part than its own | a run of the part that wrote it | the part it is addressed to |
   | `open_item` | any run of the job | a run of the part that wrote it, or the job's owner | empty |

   - *The job's owner* is the run whose actor is `os.jobs.owner_id`, on whatever part it works.
   - **A `note` is closed by its author's part alone** **[choice]**, not by the owner: a check's note is most often
     about the owner's own work, and the author of a piece never approves it (PLAN §4, rule 3). When the work comes
     back, the check runs again and says whether its note still stands.
   - *What a worker wants to tell the owner is an `open_item`*; what it wants to tell its own successor is a `handover`.
     So a note has one kind of address, a part.
   - A `brief` is no word of this door (`22023`): it is the giver's, and 24 writes it.
   - Inputs go with a `spec` alone, and a spec that replaces another gives its inputs anew, whole.
7. **`os.fn_desk_write(job uuid, part uuid, run uuid, actor uuid, kind text, headline text, body text, replaces bigint,
   closes boolean, input_entries bigint[], input_places text[], input_reasons text[])` returns the id**, and is the one
   place that writes `os.desk_entries` and `os.desk_inputs`; 24 calls it for the brief. It takes the job's row itself —
   who holds it already waits for nothing — and judges what does not depend on who writes, in this order:
   - the shape (`22023`): a kind that is no word; a part, a body, `closes` or inputs where the kind has none, or
     missing where it has; `replaces` missing where the entry closes; three arrays not of one length, one of more than
     one dimension, more than twenty, an entry named twice or empty; words not in form; a `replaces` of another kind or
     another part;
   - **`desk.too_long`**: the body is longer than its kind allows (decision 8);
   - **`desk.not_on_this_desk`**: the part, the entry replaced or an input is not this job's — **or does not exist: one
     answer, the same words, for both**, so that a number or an id tells nothing of another desk. *Here an id no row
     holds is not `22023`* as in piece 21, decision 21, and this is why;
   - **`desk.part_worked`**: a `spec` for a part that is `working` or `done`. Its worker holds the old one, or has
     answered it; who wants it changed takes the part back first. The claim takes the job's row too, so the two cannot
     pass each other;
   - **`desk.not_in_force`**: the entry replaced has been replaced, or it closes. Two who replace the same entry: one is
     taken, and the other learns it has not seen the newest;
   - **`desk.one_stands`**: nothing is named as replaced and one stands where only one may. *The door never replaces
     unasked* **[choice]**: a plan written over one its writer has not seen would be lost without a word;
   - **`desk.too_many_decisions`**: forty decisions are in force and this would be one more (decision 10).
   Then it writes the entry and its inputs and says "look" on the job's topic through `os.fn_look`. What that send
   answered is kept nowhere, as in piece 21, decision 19. **No event word** **[choice]**: an entry changes no state, and
   the entry is its own record.
8. **How long a body may be**, in characters (`char_length`): `result` 2,000 · `decision` 1,000 · `open_item` 1,000 ·
   `note` 4,000 · `handover` 8,000 · `spec` 8,000 · `plan` 16,000 · `brief` 64,000. A result says what was made, what was
   decided and where it lies; the thing itself is the artifact. **Starting values, unmeasured** (PLAN §3). They stand once, in `fn_desk_write`, and the
   refusal says the limit, so that the worker shortens its text. A giver's words are not to be refused: the brief's
   limit is only there to stop what is no brief.

### Reading

9. **`os.desk_read(run uuid, budget integer)` hands a worker its slice.** PLAN writes `desk_read(job, part)`. *Named
   adaptation:* the run already says which job and part, and a question with one permitted answer is not asked. **So a
   seat has no way to ask for another desk's slice at all**; what is left to refuse is an entry asked by its number
   (decision 12) and a run that is not the caller's. `fn_run_may_act` first; the job's row is not taken, for a reader changes nothing.
   Everything the slice says of the desk is read **in one statement**, so that it is one moment of it: of a plan that is
   being replaced the worker gets the old or the new, never both and never neither.
   - **The answer, one row for each thing:** `section`, `entry`, `part`, `headline`, `body`, `whole`, `place`, `why`,
     `left_out`. `whole` is false where a body exists and was not handed. `place` and `why` are an input's.
   - **The sections, in this order**, which is also the order in which the budget is given out (decision 10):

     | `section` | What |
     |---|---|
     | `spec` | its own part's, in force |
     | `brief` | in force |
     | `decision` | every one in force, the oldest first |
     | `plan` | in force |
     | `input` | what its spec names, by number; where the entry named has been replaced since, the last of its line, with that one's number — a closing one too, for it says how the matter ended |
     | `handover` | its own part's, in force |
     | `own_result` | its own part's, in force: a worker that does a part again sees what was there |
     | `note` | addressed to its part, in force, the newest first |
     | `open_item` | in force, the oldest first — only where the run is the owner's (decision 6) |
     | `result` | of each part its part needs, directly, in force; by the part's id |

   - **What should stand and does not is said**: no spec, no brief, or a needed part without a result is a row of that
     section with no entry, the part named for a result. A worker that is told nothing would guess.
   - **An entry's body is handed once.** One that comes a second time, as a decision that is also an input, is a row
     with its headline, and `whole` is false where its body was held back in both.
   - *Own previous work is no reason to hide it from a check*: a check's part needs the maker's, and gets its short
     result, not its history (PLAN §3.6).
10. **The budget is counted in characters** **[choice]**: the database knows no model's tokens. A row costs its headline,
    its `place` and its `why`, its body where handed, and 32 for the rest; 256 are set aside for what decision 11
    adds. **The sum never passes the budget.** `budget` is the caller's, 16,000 to 400,000, else `22023`: PLAN sets it
    per model, and the caller that knows the model is the assembler (38). The starting value is 24,000, about a "few
    thousand" tokens, unmeasured.
    - **Never dropped: `spec`, `brief`, every `decision`, `plan`.** Each is there at least with its headline. That this
      always fits is arithmetic, and the write door keeps it true: at most 43 such rows of at most 232 characters are
      9,976, under the smallest budget less what is set aside. That is why forty decisions is the limit: an owner that
      needs more brings several together in one.
    - **How it is given out:** the rows are walked once, in the order of decision 9. A row gets its body if, after it,
      there is still left what the rows behind it need: the headlines of those never dropped, and at least the smaller
      of all headlines behind it and half the budget. Otherwise it gets its headline. A row that is not of the never
      dropped and whose headline no longer fits is left out, and the walk goes on. *Half* **[choice]**: so that a long
      brief does not hide the notes, and five hundred results do not hide the spec.
11. **What was left out is said**: for each section that lost rows, one last row with no entry and the number in
    `left_out`. The worker finds them with **`os.desk_headlines(run uuid, after bigint)`**: what is in force on its
    job's desk, by number, above `after` — zero for the beginning —, fifty at a time: `entry`, `kind`, `part`,
    `headline`, `written_at`. *Not in the plan's words* **[choice]**: PLAN says everything else "is on the desk by id and
    is opened one entry at a time", and an id nobody can learn opens nothing.
12. **`os.desk_open(run uuid, entry bigint)` hands one entry whole**: `kind`, `part`, `written_at`, `headline`, `body`,
    `replaces`, `replaced_by`, `closes`, and its inputs as the three arrays they were written in. One that is no longer
    in force is opened too: the record is there to be read. **An entry of any other desk is refused,
    `desk.not_on_this_desk`, in the same words as one that does not exist** — another client's; the company's own job's,
    asked from a client's; a client's, asked from a job with no client; **and another job's of the same client**. PLAN
    §2 C would let a seat reach what is its client's; §3 says the desk "holds only that job", and stage 1's own trial
    asks that no seat read the first job's desk. The narrower binds; what lasts goes through memory (23).
    **There is no grant here**, and no table for one: the refusal stands alone until a piece needs the other half, and
    that piece changes this one condition.
13. **Each reading door writes one row of `os.desk_reads`**, in its own transaction, with what it handed. `characters`
    is counted as decision 10 counts. A refused question writes none here: the outer door records it (39). Reading says
    no "look".

### Who, and the rest

14. **The four doors are granted to `os_engine` alone.** Each asks `fn_run_may_act`, so a run that is over, or of an
    engine's earlier life, another service's, of an ended job or a suspended agent is refused the same way everywhere,
    in the door's own name. What the login cannot tell — two runners of one engine — is 39's, as piece 21, decision 9
    says.
15. **Refusals** are `OS001` with the door's name, the rule's, then plain words that hold no value of a row and no text
    the caller gave. The order in every door: shape; isolation; who calls; then as its decision says. The rules of this piece, eight: `desk.too_long`,
    `desk.not_the_owner`, `desk.not_yours`, `desk.not_on_this_desk`, `desk.part_worked`, `desk.not_in_force`,
    `desk.one_stands`, `desk.too_many_decisions`. In `desk_write`, `desk.not_the_owner` is asked after the run and
    before `fn_desk_write`; `desk.not_yours`, which needs the entry replaced, is asked only of one that is on this desk
    and of the same kind — else the call goes on and `fn_desk_write` names the fault.
16. **The order of locks is piece 21's**: the job's row, then the run's. The desk adds none: its rows never change.
17. **Ready before ours:** `library/STACK.md` was looked through and names nothing that carries this. What is ours here
    is three tables behind the run's own fence, not a mechanism to buy; outside was not searched.
18. **The piece is heavy** (`audit.md` §4): it holds one client's matter apart from another's. One blind pass over this
    contract before any test; three auditors at once over the code.

## 3. Measured, and not

**Measured:** what stands today, by the two reading reports: no column for a spec, an input or a result; no grant of any
kind; `os.runs` without the pair. **Measured at the build, written and not asserted** (`evidence/scale.md`): the time of
a slice, a page and a write on a desk of 200,000 entries, with a plan replaced 5,000 times; an index is added only where
this shows the need.
**Not measured:** the budget and the lengths, until real seats work (PLAN §3: one job with a short and with a long
context); what a character costs in each model's tokens (38).

## 4. The files

`db/schema/0018-the-desk.sql` · new in `db/functions/`: `fn_desk_write.sql`, `desk_write.sql`, `desk_read.sql`,
`desk_headlines.sql`, `desk_open.sql`. No standing function is changed, no event word, no seeded row. They obey
the-chain §3 whole.

## 5. The cases

Piece 18's §5 and piece 21's rules hold whole: each refusal built so that one rule alone can refuse; a run reached
through the claim; after every refusal nothing written and nothing sent, read from a second session. A `brief` is
written through `fn_desk_write`, by a door the case makes and removes.

**R — the rows.** Each table's accepted and refused rows at their named constraints, one case for each rule alone: every
kind with and without a part, a run, a body; another job's part, another job's run; a replacer of another job, another
kind, another part; a second replacer; a second first brief and plan of a job, a second first spec, result and handover
of a part — and two notes, two decisions, two open items taken; `closes` on each kind, and without `replaces_id`;
headline, place and why at their lengths and one past, blank, with a line break, with white space at an end; a number of
0 and 21; an input of another desk, and the same entry twice; each shape of a read. Update, delete and truncate of each table, the owner's too.
Every key RESTRICT, against a spelled list.

**T — writing.** Each cell of decision 6's table, taken; and refused for every other run: the owner's on another part, a
worker's, a check's. The owner changed between two writes: the new one writes, the old one no longer. A run with no
agent writes its result under the service's name. A note to one's own part. A note closed by its author's next run, and
not by the owner, not by the part it is addressed to. An open item closed by the owner and by its author's part. Each length taken at its limit and refused one past it, counted in letters
of more than one byte. A plan replaced twice: one in force, three in the record. A closed decision neither replaced nor
closed again. A spec for a part in each of the statuses. The forty-first decision; and taken once one is closed.
Inputs: none, twenty, twenty-one, arrays that do not match; a new spec without the old one's inputs. The words of
"not on this desk", equal for another desk's and for none. One "look" for a write, none when it is rolled back.

**S — the slice.** Each section alone, what stands in it and what does not: replaced, closed, another part's, another
job's. Each missing thing said. Open items for the owner's run and for no other. An input replaced since, twice, and
closed. An entry that stands in two sections. An exact slice by hand, row by row, with its count, at a budget where
everything fits; and one for each turn of the walk: the body that just fits and by one character does not; half the
budget kept for those behind; a headline left out and a shorter one behind it taken. The budget's two ends and one past
each.
**A desk grown very large** (BUILD §6): a plan replaced two hundred times, forty decisions of the longest headline and
body, the first made at the start; two thousand notes to the part, three hundred needed parts with results; at 16,000
and at 24,000 the sum is under the budget, the spec, the brief, the plan and every decision are there, nothing replaced
is, and what was left out plus what was handed is what stands. Every left-out entry is found through the pages and opened.

**A — another's desk.** `desk_open`, `replaces`, an input and a note's part, each asked across: from a client's job to
another client's of the same company; to another company's; to another job of the same client; to the company's own; from
a job with no client to a client's. Each `desk.not_on_this_desk`, with no row in `os.desk_reads`. The pages and the slice
of each of these jobs hold only its own.

**E — a run that is over.** Each of the four doors with a run ended, lost and passed to a successor, of an engine's earlier
life, of another service, of an ended job, of a suspended agent. **A worker that returns after its part passed on writes
nothing**, and the successor's result stands as it was.

**C — at once**, sessions held at a barrier, each in both orders, the first committed and rolled back: two who replace one
plan; two who write the fortieth decision; a spec against the claim of its part; a write against the job's cancelling,
against the sweep that ends its run, against the engine's start; a read against a plan being replaced — the old or the
new, one; two acts of one run, a write and a read; five workers writing to one desk while a sixth claims on it.

**P — who may.** The four doors to `os_engine` and no other login, the fifth to nobody; no runtime login reads one of the
three tables; his sign-in over HTTP refused each by its name. On a platform closed to PUBLIC.

**L — read from the files.** Only `fn_desk_write` writes the entries and the inputs; only the three reading doors write
`os.desk_reads`; with a planted control each.

**M — what moves in the locked directories:** piece 21's exact list of the keys of `os.runs` gains one; the lists, the
counts and the texts of the-chain §8 move by the generator where they are mechanical. The upgrade over rows: a chain at
file 17 with a run, `0018` applied, the run as it was.

## 6. The order, the hands and the commits [the lead]

1. This contract, read blind once by GPT-6.3 Astra at max; corrected and signed by the lead (§9).
2. The tests R to L by one Astra session at high, locked and seen red; read against §5 by an Opus hand before any code.
3. The code by another Astra session at high, from this contract and those tests.
4. Fable 5.2, Opus 5.5 at max and Sol audit it at once, each blind to the others; the findings fixed, each on its own
   case; M bound; the chain's proof; the verdict.

## 7. Known limits, said before the build

- **The desk holds what was written, not what is true.** A result that claims more than was made is the check's to find
  (40).
- **A secret written into an entry stays there**: nothing here looks for one, and nothing leaves. The refusal of secrets
  is memory's (23) and the tool door's (39).
- **Text on the desk can come from outside** — a client's words in a brief. It is data and never an order; the one who
  gives it to a model marks it so (38; PLAN N.5).
- **A write that committed and whose answer was lost** is asked again: a result is then `desk.one_stands`; a note, a
  decision or an open item would stand twice until its author closes one.
- **Characters are not tokens**: the same budget is more tokens in one language than in another.
- **On a part that needs hundreds, most results are left out of the slice** and reached by pages. Groups with a summary
  (PLAN §3.4) are not built.
- **A job whose row a hanging door holds takes no write** until that door ends, as every door that takes it.
- **The owner's code can still insert a row**; the keys, the indexes and the checks hold its form, not who may.

## 8. Done when

The commits of §6 stand; the verdict green; the audit's A and B fixed, each on its own case; `the-chain.md` brought up to
the eighteenth file; PLAN.md's named adaptations (`desk_read` asked by run; an input of another desk refused, not left
out); BUILD.md's Done note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 23 | a desk is read by its own job alone, the same client's other jobs included: what lasts reaches them through memory |
| 24 | the brief through `fn_desk_write`, with no run, in the birth's transaction, the giver's words never cut; the first parts' specs the same way; the client's card as a new kind, with its place in the slice among what is never dropped, so decision 10's arithmetic said again |
| 25, 27 | a ruling or a choice of his that is written on the desk has no run: `desk_entries_run_check` said again by the piece that writes it |
| 26 | an input that names an artifact version: a second column and key, one of the two given; "left out" where authority does not reach, said to the worker; the shared case of a stale version and of another client's |
| 35 | the desk of an ended job is read by his door, not by a run; in force is decision 3's sentence |
| 38 | the budget by model, 24,000 to begin with; the slice's rows put in the order its cache wants; outside words marked as data; `os.desk_reads` as the slice's measurement |
| 39 | the four doors as tools, the run bound in code and never an argument of the model's, the budget too; a refused question recorded; a part without a spec is the owner's fault and is told to him |
| 40 | `done` refused where the part has no result in force from this very run; the check's notes closed or replaced by its next run; the handover's own rules, and what becomes of an old one when a part is given back: `closes` does not take it here |
| stage 2 | two planners: their entries hidden from each other in `desk_read`, `desk_headlines` and `desk_open` alike until the judging is recorded; more than one plan at a time; groups; the numbers of decisions 8 and 10 as settings |

## 9. The contract's blind pass, and what was taken

To be written when it has run.
