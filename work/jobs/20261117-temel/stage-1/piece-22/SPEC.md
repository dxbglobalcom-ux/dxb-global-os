# B85 — stage 1, piece 22: the desk

**What stands when it closes:** a job has a desk. What its giver asked, what its owner planned and decided, what each
part is to do and what came out of it are written there, and nothing written ever changes or leaves. A worker that
takes a part is handed what that part needs and nothing more, inside a budget, however large the desk has grown; what
was not handed is said, and can be found and opened one entry at a time. No worker reaches another job's desk, whichever client
it belongs to, and one whose run is over neither reads nor writes. Nothing of it is on his screen yet (35), and no
model reads it yet (38, 39): the actors are the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN
pieces=20`, the new lock `piece-22` among them.

Written 2026-12-16 by the lead (Fable 5.2 at xhigh, his word of that day) from PLAN.md §2 C, §2 D, §3 and §4, BUILD.md
§6 and §11, piece 21's SPEC §8, and two reading reports. **This contract holds no code.** A sentence marked
**[choice]** decides what no source decides; its reason stands beside it.

## 1. What the piece leaves standing

- Three tables — `os.desk_entries`, `os.desk_inputs`, `os.desk_reads` — in one schema file, `0018`; and the unique
  triple `runs_job_part_id_key (job_id, part_id, id)` on `os.runs`. BUILD §11 asked for the pair `(job_id, id)`; the
  triple holds also that an entry comes from the very part its run worked.
- Four doors granted to `os_engine`: `desk_write`, `desk_read`, `desk_headlines`, `desk_open`; and one door of doors
  granted to nobody, `fn_desk_write`.

Not here, each named with its piece in §8: who writes the brief and the client's card (24), artifacts as inputs (26),
the order and the form in which a model is given the slice (38), the tools a seat calls (39), the handover's protocol
and the gate on a result (40), any grant from one desk to another, two planners blind to each other (stage 2), a group
of parts folded into one summary (stage 2), his screens (35).

## 2. What is decided here [the lead], with the reason

### The record

1. **`os.desk_entries` is the record.** No column has a default, the two generated ones apart.

   | Column | Type and rule |
   |---|---|
   | `job_id` | `uuid not null`, key `desk_entries_job_fkey` onto `os.jobs (id)` — whose desk |
   | `number` | `integer not null`, above zero (`desk_entries_number_check`); with `job_id` the primary key. The desk's own count, one more than its last |
   | `request_id` | `uuid not null`; unique `desk_entries_request_key (job_id, request_id)` — decision 7 |
   | `kind` | `text not null`, `desk_entries_kind_check`: one of `brief`, `plan`, `decision`, `spec`, `result`, `handover`, `note`, `open_item` |
   | `part_id` | `uuid`, key `desk_entries_part_fkey (job_id, part_id)` onto `os.parts (job_id, id)` — the part the entry is for: the one a `spec` describes, a `result` or a `handover` comes from, a `note` is addressed to; given exactly for these four (`desk_entries_part_check`) |
   | `run_id`, `from_part_id` | `uuid`, the run that wrote it and that run's part: key `desk_entries_run_fkey (job_id, from_part_id, run_id)` onto the triple of `os.runs`. Both or neither; a `brief` never has them, a `spec` may lack them — the birth of a job writes both with no run (24) —, every other kind has them; on a `result` and a `handover` `from_part_id` is `part_id`, on a `note` that does not close it is another (`desk_entries_run_check`) |
   | `actor_id` | `uuid not null`, key `desk_entries_actor_fkey` onto `os.principals (id)` |
   | `replaces` | `integer`, decision 3 |
   | `closes` | `boolean not null`, decision 3 |
   | `headline` | `text not null`, one line that says the thing itself: 1 to 200 characters, in form (below; `desk_entries_headline_check`) |
   | `body` | `text`, not blank when given; empty where the headline says it all; a `brief`, a `plan` and a `spec` always have one (`desk_entries_body_check`) |
   | `written_at` | `timestamptz not null`, finite (`desk_entries_time_check`) |

   - ***In form***, of a headline, a place and a why: one line, and something to see at both ends. No character of
     U+0001–001F, U+007F–009F, U+2028, U+2029 anywhere; at neither end one of the white space of Unicode — U+0020, U+00A0,
     U+1680, U+2000–200A, U+202F, U+205F, U+3000 — or of the characters nobody sees — U+00AD, U+061C, U+180E, U+200B–200F,
     U+202A–202E, U+2060–206F, U+FEFF. Inside a text these two kinds are taken, for scripts and joined emoji need them. *Not
     blank*, of a body: at least one character outside all of these. **The characters are named by their codes**, never by a class of the server's: what
     `[[:space:]]` holds changes with a database's collation (measured: U+00A0 is in it on the bench and not under libc).
   - **An entry's address is its number on its own desk** **[choice]**. Every door takes a number together with the run,
     and the run says which desk: "17" is always *this* desk's 17. So **another desk's entry cannot even be asked for**,
     and a number tells nothing of what other desks do, as a count over all of them would. A short number is also what
     a model copies rightly and cheaply. The count is right because every write holds the job's row (decision 6), and
     the primary key holds it whatever happens.
   - *An entry carries no company and no client*: its scope is its job's, read through the key, as a run's is (piece 21,
     decision 4). So piece 20's pair of keys, which a row needs when it carries a client, has nothing to hold here.
2. **`os.desk_inputs`: what a part's spec tells its worker to read.** `job_id uuid not null`, `spec integer` and `number
   integer`, 1 to 20 (`desk_inputs_number_check`), the primary key the three; `entry integer not null`; `place text` —
   which section of it, 1 to 200 characters, or empty for the whole; `why text not null`, 1 to 300 characters; both
   in form, as a headline is (`desk_inputs_words_check`). Keys `desk_inputs_spec_fkey (job_id, spec)` and
   `desk_inputs_entry_fkey (job_id, entry)` onto `os.desk_entries (job_id, number)`; unique `desk_inputs_once_key
   (job_id, spec, entry)`; an input is older than its spec (`desk_inputs_older_check`: `entry < spec`). That the spec is
   a `spec` is the writer's, with a reading case that nobody else writes the table.
   **An input names an entry of the same desk.** BUILD §6 asks for "a named input of another client's, left out" of the
   slice. Here it cannot be named: there is no word for it, so there is nothing to leave out. *Named adaptation.* The
   case "left out" is real once an input can name something that outlives its job, an artifact, and goes to 26 with the
   stale version (BUILD §11).
3. **What is in force is read, not stored.** An entry is **in force** while no entry replaces it and it does not itself
   close. A newer entry names the one it replaces; the older stays in the record, untouched.
   - *Why no second table that points at what stands* **[choice]**: a pointer is a second truth that can disagree with
     the record, and a guard would be needed for the agreement. Read from the record it cannot be wrong.
   - **Entries that replace one another are a line**: it never branches, never loops, and a closing one is its end — held
     by the database, for the owner of the tables too. One replacer at most: unique `desk_entries_replaces_key (job_id,
     replaces)`. Only an older one is replaced: `replaces < number` (`desk_entries_older_check`). Same desk, same kind,
     and one that does not close: two generated columns — `stands_open`, `not closes`; `replaces_open`, true where
     `replaces` is given, else empty — and the key `desk_entries_replaces_fkey (job_id, kind, replaces, replaces_open)`
     onto the unique `desk_entries_line_key (job_id, kind, number, stands_open)`. Same part: key
     `desk_entries_replaces_part_fkey (job_id, part_id, replaces)` onto the unique `desk_entries_part_line_key (job_id,
     part_id, number)`, silent where the kind has no part — and then neither entry has one.
   - **One first entry where only one may stand**: unique indexes over the entries that replace nothing —
     `desk_entries_one_brief_idx (job_id)` for `brief`, `desk_entries_one_plan_idx (job_id)` for `plan`,
     `desk_entries_one_of_a_part_idx (part_id, kind)` for `spec`, `result` and `handover`. So a job has at most one
     brief and one plan in force, and a part at most one spec, one result and one handover.
   - **One note in force from one part to another** **[choice]**: a check says all it found in one note and replaces it
     when it runs again. So nobody can bury a finding under many notes. Held by the writer under the job's row, not by
     an index: after a note is closed a new one may begin. *Who* may replace or close an entry is the writer's too: the
     keys hold the part a note is addressed to, never the part it came from (measured).
   - Any number of `decision` (up to decision 8's limit) and `open_item` lines stand side by side.
   - **`closes` ends a line without a successor**: a decision withdrawn, a note dealt with, an open item settled; the
     closing entry says how. Only on those three kinds and only with `replaces` (`desk_entries_closes_check`).
4. **`os.desk_reads`: what was handed to whom**, for PLAN §3.7's count of the slice's size and of further openings. `id
   bigint generated always as identity`, the primary key; `job_id`, `part_id`, `run_id` `uuid not null`, key
   `desk_reads_run_fkey` onto the triple of `os.runs`; `what text not null`, one of `slice`, `headlines`, `entry`
   (`desk_reads_what_check`); `desk_at integer not null`, the desk's last number at that moment, 0 for an empty desk;
   `entries integer not null`, how many rows of the answer name an entry — a missing thing and what was left out are not counted; `characters integer not null`, the answer's
   cost as decision 11 counts it; `entry integer`, key `desk_reads_entry_fkey (job_id, entry)`, given exactly when
   `what` is `entry`; `section text`, given exactly when it is `headlines`, one of decision 12's words; `budget` and `left_out` `integer`, given
   exactly when it is `slice`, `left_out` the sum over the sections; none of the numbers below zero, an opened `entry`
   never above `desk_at` (`desk_reads_shape_check`); `read_at timestamptz not null`, finite. An empty page leaves its row too, `entries` and
   `characters` 0. `id` leaves no door. The row measures: it says
   that this was handed, not that it was understood.
5. **All three tables are kept whole**: `desk_entries_kept`, `desk_inputs_kept`, `desk_reads_kept` — `os.fn_keep` before
   update, delete and truncate, `enable always`. No column changes, so `os.fn_fixed` has nothing to hold. Every key is
   ON DELETE RESTRICT, immediate. **Every check is true or false and never unknown**: a check that answers unknown lets
   the row pass. Written the natural way five of them answer unknown (measured): the older, the run, the body, the
   inputs' words, the reads' shape. So in each, over every choice of its nullable columns that are empty: presence is
   asked first and by itself, for each column alone (`run_id` and `from_part_id` each; `budget` and `left_out` each);
   a part is compared with a part in the way that holds for an empty one; a length or a character is asked only of what
   is there. No index beside the ones the keys bring and decision 3's three, until scale shows
   the need (§3).

### Writing

6. **`os.desk_write(run uuid, request uuid, kind text, part uuid, headline text, body text, replaces integer, closes
   boolean, inputs integer[], places text[], reasons text[])` returns the entry's number.** A worker writes to its own
   job's desk and names no job. In order: the call's shape — an empty run, a `brief`, and all of decision 7's step 1 that the
   arguments alone can say; the isolation; who calls; the run's job and who opened the run, two facts that never change, read without a lock
   — a run no row holds is refused there, `22023`, and one that another service opened, `run.not_yours`, so a call that
   has no right to a job neither waits for its row nor holds it —; **the job's row, `for no key update`**; `fn_run_may_act`; who may
   (below); then `fn_desk_write`. That a note is addressed to the run's own part cannot be seen before the run is known:
   `fn_desk_write` says it, after who may. So an owner that replaces another part's note to its own part hears
   `desk.not_yours`, whatever else is wrong with the call beyond its shape.
   **Every door of the desk, the reading ones too, takes the job's row before it asks** **[choice]**. Nothing is
   written to a desk, no part moves and no run of the job ends without that row; so from the moment the run was found
   allowed until the door commits, the desk stands still. Without it a reader could pass the question, lose its right
   while an engine starts anew, and be handed what another wrote after that. What it costs, measured with five workers
   of one job who did nothing but read: 11 milliseconds a slice in the place of 3; a worker reads a few times in a run of
   minutes. A claim passes the held job over and takes another's part; where no other job has a part for it, it
   waits up to its second, as piece 21's decision 11 says.

   | Kind | Who writes the first | Who replaces or closes | `part` in the call |
   |---|---|---|---|
   | `plan`, `decision` | the job's owner | the job's owner | empty |
   | `spec` | the job's owner | the job's owner | the part it describes |
   | `result`, `handover` | a run, for its own part | a run of that part | empty; the door writes the run's |
   | `note` | any run of the job | a run of the part that wrote it; the job's owner **may close it and not replace it**, where that part is no check part | the part it is addressed to: another than its own, but for a closing one |
   | `open_item` | any run of the job | a run of the part that wrote it; the job's owner **may close it and not replace it** | empty |

   - ***A check part* is a part whose `kind` is `check` or `walk`**, here and everywhere below.
   - ***The job's owner* is a run with an agent, whose actor is `os.jobs.owner_id`, on a part that is no check part.** A
     run with no agent acts under the service's name and is never an owner, whatever the job's row says; who checks,
     judges and does not command.
   - **A check's note is closed by that check's part alone** **[choice]**: it is most often about the owner's own work,
     and the author of a piece never approves it (PLAN §4, rule 3). When the work comes back the check runs again and
     says whether its note still stands. Any other note the owner may settle too, for its author's part may never run
     again — by closing it, also one addressed to the very part the owner works. **It never puts its own words in another
     part's line**: the line would change its author, the first could no longer close it, and two notes from the owner's
     part to one other could stand. What the owner has to say itself it writes as its own.
   - *What a worker wants to tell the owner is an `open_item`*; what it wants to tell its own successor is a `handover`.
   - A `brief` is no word of this door (`22023`): it is the giver's, and 24 writes it.
   - **A check part is never handed the history of who made the thing** (PLAN §3.6: "a checker reads the brief and the
     artifact, not the maker's history"). A `handover` is that history: a spec for a check part cannot name one as an input (`22023`, step 4's end),
     and to a check part's run the handover of another part is in no page, and `desk_open` refuses it with
     `desk.not_yours`. Its own part's it has. The maker's `result`, what was made in short, it is meant to have.
   - Inputs go with a `spec` alone, and a spec that replaces another gives its inputs anew, whole. **None is said by
     three empty (NULL) arrays**; a zero-length array is refused.
7. **`os.fn_desk_write(job uuid, from_part uuid, run uuid, actor uuid, request uuid, kind text, part uuid, headline
   text, body text, replaces integer, closes boolean, inputs integer[], places text[], reasons text[])` returns the
   number**, and is the one place that writes `os.desk_entries` and `os.desk_inputs`; 24 calls it for the brief. It
   takes the job's row itself — who holds it already waits for nothing. Its order:
   1. **the shape** (`22023`), from the arguments alone: an empty job, actor, request, kind, headline or `closes`; a
      kind that is no word; a part, a body, `closes` or inputs where the kind has none, or missing where it has; a note
      to its own part that does not close; `replaces` missing where the entry closes; a number below one; one or two of the three arrays
      empty, or not of one length, of another dimension than one, beginning elsewhere than at 1, longer than twenty,
      an input empty or named twice, a reason empty; words not in form;
   2. **`desk.too_long`**: the body is longer than its kind allows (decision 8);
   3. **the same request again**: a row of this job with this `request` is that write's own answer. Where run, kind,
      part, words, `replaces`, `closes` and inputs are the same its number is returned, and nothing is written or sent;
      where anything differs, `desk.request_reused`. *So a worker whose answer was lost asks again and never writes a
      decision twice*;
   4. what is not on this desk, asked in this order: the part, **`desk.no_such_part`**; the entry replaced, then the
      inputs as they stand in the array, **`desk.no_such_entry`**. A part of another job gets the same words as one that
      does not exist. The message says which of them is meant, in these words: `the part`, `the entry replaced`, or `input` and
      its place in the array in figures (`input 2`). Only after all of this is anything said of what a part or an entry is: a `replaces` of another kind
      or another part, and a handover as an input of a check part's spec, are then `22023`;
   5. **`desk.part_worked`**: a `spec` for a part that is `working` or `done`. Its worker holds the old one, or has
      answered it; who wants it changed takes the part back first. The claim takes the job's row too, so the two cannot
      pass each other;
   6. **`desk.not_in_force`**: the entry replaced, or an input, has been replaced or closes; which, said in step 4's words. Two who replace the same
      entry: one is taken, and the other learns it has not seen the newest;
   7. **`desk.one_stands`**: nothing is named as replaced and one stands where only one may. *The door never replaces
      unasked* **[choice]**: a plan written over one its writer has not seen would be lost without a word;
   8. **`desk.too_many_decisions`**: forty decisions are in force and this would be one more.
   Then it writes the entry and its inputs and says "look" on `os:job:<the job's id>` through `os.fn_look`. A send that
   failed undoes nothing and is kept nowhere, as in piece 21, decision 19; a cancellation, and a failure that dooms the
   transaction itself (class 40), undo all, as `fn_look` has it; so does a failed assertion (`P0004`), which no handler
   of its kind catches — piece 19 left it to this one to say so in `fn_look`'s header (§4). **No event word**
   **[choice]**: an entry changes no state, and the entry is its own record.
8. **How long a body may be**, in characters (`char_length`): `result` 2,000 · `decision` 1,000 · `open_item` 1,000 ·
   `note` 4,000 · `handover` 8,000 · `spec` 8,000 · `plan` 16,000. **A `brief` has no limit here: a giver's words are
   never refused and never cut.** One too long for a slice is there with its headline and is opened by its number. A
   result says what was made, what was decided and where it lies; the thing itself is the artifact. **Starting values,
   unmeasured** (PLAN §3). They stand once, in `fn_desk_write`, and the refusal says the limit, so that the worker
   shortens its text. **The forty-first decision stops, visibly**, and loses nothing: the owner closes one that no
   longer matters, brings together those that belong together, or moves standing detail into the plan.

### Reading

9. **`os.desk_read(run uuid, budget integer)` hands a worker its slice.** PLAN writes `desk_read(job, part)`. *Named
   adaptation:* the run already says which job and part, and a question with one permitted answer is not asked. So a
   seat has no way to ask for another desk at all; what is left is another run's id under the same login, which 39
   binds. The order: the shape; the isolation; who calls; the run's job and its opener, with decision 6's two refusals; the job's row; `fn_run_may_act`; the reading.
   - **The answer, one row for each thing**, its columns in this order. One that has nothing to say is empty.

     | Column | Type | What it says |
     |---|---|---|
     | `section` | text | below |
     | `ordinal` | integer | in `decision`, `check_note`, `own_note`, `note` and `open_item` the entry's own number; in the others its place, from 1 |
     | `entry`, `kind` | integer, text | the entry and what it is; empty for a missing thing |
     | `part` | uuid | of a note, the part it comes from, but in `own_note` the part it is addressed to; of an `open_item`, the part it comes from, so that a later run of that part knows its own; of a `spec`, a `result`, a `handover`, the part it is for; of a missing result, the needed part; else empty |
     | `headline`, `body` | text | as written; `body` empty where it has none or is not handed here |
     | `whole` | boolean | below |
     | `place`, `why` | text | of an `input`, as its spec gave them |
     | `outcome`, `stands` | text, boolean | of a `result` and a `handover`, and `stands` of a `result` alone: below |
     | `latest`, `ended` | integer, boolean | of an `input` that has been replaced: below |
     | `left_out` | integer | only in the rows that say what was left out, which have `section`, this and `desk_at` |
     | `desk_at` | integer | decision 10; in every row |

   - **The sections, in this order**, which is also the order in which the budget is given out (decision 11):

     | `section` | What |
     |---|---|
     | `spec` | its own part's, in force |
     | `brief` | in force |
     | `decision` | every one in force, by number |
     | `plan` | in force |
     | `handover` | its own part's, in force |
     | `check_note` | addressed to its part, from a check part, in force; by number |
     | `input` | what its spec names, in the spec's order |
     | `own_result` | its own part's, in force: a worker that does a part again sees what was there |
     | `own_note` | every note its own part wrote, in force; by number: only that part may replace or close a check's note (decision 6), so its next run is told which still stand, or an order that no longer holds is handed on |
     | `note` | addressed to its part, from a part that is no check part, in force; by number |
     | `open_item` | in force, by number — only where the run is the owner's (decision 6). A choice of what to hand, not a secret: the pages show them to every run of the job |
     | `result` | of each part its part needs, directly; by the part's id |

   - **`outcome` says how the run that wrote it ended**, for every row whose entry is a `result` or a `handover`, an
     `input` among them, and is empty while that run is open: a result whose run broke or was lost is earlier work, not a
     finished thing, and who is handed it sees which. The pages and `desk_open` say it for the same two kinds.
   - **A result *stands*** where it is in force, its part is `done` now, and the part's last run, by `os.runs.number`, wrote
     it and ended `done`. That a run once ended well stays true when its work is taken back; that the result stands
     does not. `stands` says it, true or false, wherever a `result` is named — as an input, a page's row, an opened
     entry — and the word is this sentence's everywhere. A result that does not stand is handed like any other, for
     its reader is told.
   - **A needed part's result is the one that stands.** Anything else — none, or one left by a run before — is said as
     missing: the part was finished without saying what came out.
   - **An input is the very entry its spec names, never another in its place** (PLAN §4, rule 2: "the versions of the
     inputs"). Where it has been replaced since, its row says so — `latest`, the number of the last of its line; `ended`,
     whether that one closes it; both empty where the entry is in force — and its body, where it has one, is held back
     and `whole` is then false: the reason written beside it was about the old one, and a worker must see that it is old
     before it leans on it.
   - **What should stand and does not is said**: no spec, no brief, or a needed part without its result is a row of that
     section with no entry, the part named for a result. A worker that is told nothing would guess.
   - **An entry's body is handed at most once, and in the entry's first row alone**: where it did not fit there, or that
     row was itself left out, a later row has only its headline too. `whole` is true
     where the entry has no body or its body is in this answer, in this row or an earlier; else false; empty where the row names no entry.
   - *Own previous work is no reason to hide it from a check*: a check's part needs the maker's, and gets its short
     result, not its history (PLAN §3.6).
10. **What the slice rests on is one moment**, for the job's row is held. `desk_at` is the desk's last number then.
11. **The budget is counted in characters** **[choice]**: the database knows no model's tokens, and how a row is put
    before a model is 38's. A row costs 80 — its number, its part, its words — and its `headline`, `place`, `why`
    and `body` as handed. `budget` is the caller's, 20,000 to 400,000, else `22023`: PLAN sets it per model, and the caller that
    knows the model is the assembler (38). The starting value is 24,000, about a "few thousand" tokens, unmeasured.
    - Let `A` be `budget` less 600, which is set aside for the rows that say what was left out: seven at most, 80 each.
      `used` begins at 0. The rows, the missing ones too, are walked once in the order of decision 9.
    - **Sheltered** are the rows of `spec`, `brief`, `decision`, `plan` and `handover`, and the twenty-five newest of
      `check_note`, its last twenty-five: a check that has just sent the work back is the last that wrote.
    - For the row at hand: `h` its cost without a body; `b` its body's length, where this is the entry's first row and
      its body may be handed. Over the rows that come after it, itself not counted: `M`, the sum of `h` of the sheltered
      ones; `H`, the sum of `h` of all.
    - It is handed with its body where it has a `b` and `used + h + b + greatest(M, least(H, A / 2)) <= A`, the half cut to
      a whole number.
    - Otherwise without it: a sheltered row always; another where `used + h + M <= A`; else it is left out, and the
      walk goes on.
    - **The sum never passes the budget, and no sheltered row is ever dropped, at any budget.** They are 69 at most — a
      spec, a brief, forty decisions, a plan, a handover, twenty-five notes —, none over 280: 19,320, and the smallest `A`
      is 19,400. As `M` is kept free before all else, nothing can take their place. An older check's note than the
      twenty-fifth is handed as any other row is. *Half* **[choice]**: so that a long brief does not hide what follows it.
    - *On the very fullest desk even the spec's body waits*: forty decisions, twenty-five notes, each with the longest
      headline, leave it 80 characters at 20,000 and 4,080 at 24,000. Its row says `whole` false, and its number opens
      it. A larger budget can hand a body where a smaller handed an unsheltered headline more; that is no fault.
    - What an answer cost is `used` and 80 for each row that says what was left out.
12. **What was left out is said, and every bit of it can be found.** For each section that lost rows, one last row with
    no entry and no ordinal, the number in `left_out`. **`os.desk_headlines(run uuid, section text, after integer)`**
    gives the rows of that section as the slice has them, the missing ones too, without their bodies, whose `ordinal`
    is above `after`, in its order, fifty at a time: `ordinal`, `entry`, `kind`, `part`, `headline`, `place`, `why`, `outcome`,
    `stands`, `latest`, `ended`, `desk_at`, each as in decision 9. Beside the slice's sections it knows `all`: everything in
    force on the desk, its `ordinal` the entry's number.
    - **A page that has nothing more to show answers one row with `desk_at` alone**, all else empty, and only such a page
      does. It names no entry and costs nothing: its row in `os.desk_reads` has `entries` and `characters` 0.
    - **Who asks on from the last `ordinal` it was given, until that row comes, has been shown everything that stood
      all that time** — however the desk was written to between two pages. For an ordinal never moves: where entries come
      and go it is the entry's own number, and the other sections' rows are fixed by the spec and by what the part needs.
      What was written since has a higher number, and comes; what was replaced after it was shown is said by its
      successor. **What was withdrawn after it was shown is in no page**, for a closing entry is never in force, nor is the
      new one of a section that has one row at most: there `desk_at` says it, in every answer of every reading door — who sees it higher than
      on its first page begins again where it matters.
    - An empty `section` or `after`, another word, an `after` below zero: `22023`.
    - *A door the plan does not name* **[choice]**: PLAN says everything else "is on the desk by id and is opened one entry
      at a time", and an id nobody can learn opens nothing.
13. **`os.desk_open(run uuid, entry integer)` hands one entry whole**, in one row: `kind text`, `part uuid` and `from_part uuid`
    as the record has them (decision 1), `outcome text`, `stands boolean`, `written_at timestamptz`, `headline text`, `body
    text`, `replaces integer`, `replaced_by integer`, `closes boolean`, `inputs integer[]`, `places text[]`, `reasons text[]`, `desk_at integer` — the
    three lists empty (NULL) where there is no input, in the spec's order else. It costs 80 and
    its words, and for each input 80 and its words. One no longer in
    force is opened too: the record is there to be read. An empty number or one below one is `22023`; one this desk
    does not have, `desk.no_such_entry`.
    **A desk is read by its own job alone — not by another job of the same client either.** PLAN §2 C would let a seat
    reach what is its client's; §3 says the desk "holds only that job", and stage 1's own trial asks that no seat read
    the first job's desk. The narrower binds; what lasts goes through memory (23). **There is no grant here**, and no
    table for one: with no word for another desk, "refused without a grant" is true of every one.
14. **Each reading door writes one row of `os.desk_reads`**, in its own transaction; an answer counts only once that has
    committed. A refused question writes none here: the outer door records it (39). **A reading says no "look"**: N.2
    asks one for every door's write and names a desk entry; a reading changes nothing a screen shows. *Named.*

### Who, and the rest

15. **The four doors are granted to `os_engine` alone.** Each asks `fn_run_may_act`, so a run that is over, or of an
    engine's earlier life, another service's, of an ended job or a suspended agent is refused the same way everywhere,
    in the door's own name. What the login cannot tell — two runners of one engine — is 39's, as piece 21, decision 9
    says.
16. **Refusals** are `OS001` with the door's name, the rule's, then plain words that hold no value of a row and no text
    the caller gave, and none of the words by which piece 21's refusals are judged (`runs/fixtures/explanation.ts`: a
    status, an outcome), so that no reader takes the explanation for a row's value. A refusal without a rule — `22023`,
    `42501` — carries the name of the door the caller called, also where `fn_desk_write` found it. The rules of
    this piece, ten: `desk.too_long`, `desk.request_reused`, `desk.not_the_owner`,
    `desk.not_yours`, `desk.no_such_part`, `desk.no_such_entry`, `desk.part_worked`, `desk.not_in_force`,
    `desk.one_stands`, `desk.too_many_decisions`. In `desk_write`, `desk.not_the_owner` and `desk.not_yours` are asked
    between the run and `fn_desk_write` (`desk_open` says `desk.not_yours` of one thing: decision 6);
    the second only of an entry this desk has and of the kind named — else the call goes on and `fn_desk_write` names the
    fault. So who may is asked before the same request is looked for: an owner that
    has changed since is refused, though its write stands.
17. **The order of locks is piece 21's**: the job's row, then the run's. The desk adds none: its rows never change.
18. **Ready before ours:** `library/STACK.md`, read whole, names nothing that carries this: the piece stands on its one
    database and on its private broadcast, and it rules out a second store. What is ours here is three tables behind the
    run's own fence, not a mechanism to buy; outside was not searched.
19. **The piece is heavy** (`audit.md` §4): it holds one client's matter apart from another's. A blind pass over this
    contract before any test, and one over its correction; three auditors at once over the code.

## 3. Measured, and not

**Measured before the tests**, on PostgreSQL 17.6 with the three tables built by hand from decisions 1 to 5 and rough
doors (`evidence/T-report.md`):
- The line holds as decision 3 says it: a successor of a closing entry, of another kind or job is refused by
  `desk_entries_replaces_fkey`; itself, a loop, a younger one by `desk_entries_older_check` — alone; a second replacer by
  `desk_entries_replaces_key`.
- Five sessions writing at once: a thousand numbers, no gap, none twice; 8 milliseconds a write in the place of 2. A
  number whose write was rolled back is given again.
- Six sessions — a write, a read, a renewal, a run's end, the sweep, a claim — on one job for a minute: no deadlock and no
  refusal; every door that takes both took the job's row, then the run's.
- Five workers who do nothing but read one job leave its ready parts nearly unclaimed while another job has some (2
  claims of 230 took one); where it is the only job, every claim took its part. A real worker reads seldom; 33 sees it
  where the numbers are real.
- A desk of 200,000 entries, a plan replaced 5,000 times, 30,000 entries in force, on the keys' own indexes alone:
  everything in force 37 milliseconds; a page of a section 37 to 89; a write 3. What was slow was the form of the question
  and not a missing index: the plan in force asked as the newest of its kind 0.03 in the place of 16; a page deep in the
  list, its bound said of the replacer too, 0.1 in the place of 16.
- The three truncated in one statement: the keeper of the table named first speaks, `23001`. `os.desk_entries` alone: the
  keys speak before the keeper, `0A000`.
- `position` cannot be an answer's unquoted name, so it is `ordinal` here. An answer's name that is also a column's is
  ambiguous at the first call, not at the making: in a door every column is written with its table.
- Decision 11's walk over 6,000 desks at five budgets: no sum over the budget, no sheltered row dropped
  (`evidence/slice/sheltered.py`).

**Measured at the build, written and not asserted** (`evidence/scale.md`): the true slice, page and write on those two
desks; an index is added only where this shows the need.
**Not measured:** the budget and the lengths, until real seats work (PLAN §3: one job with a short and with a long
context); what a character costs in each model's tokens (38); the collation of the company's own database, on which
nothing here rests.

## 4. The files

`db/schema/0018-the-desk.sql` · new in `db/functions/`: `fn_desk_write.sql`, `desk_write.sql`, `desk_read.sql`,
`desk_headlines.sql`, `desk_open.sql`. No standing function's body is changed, no event word, no seeded row; the
comment at the head of `fn_look.sql`, and the one the catalogue keeps of it, are said right — a failed assertion too undoes the caller's work, and what fails at
the commit lies outside it —, as BUILD §11 asks of this piece. They obey
the-chain §3 whole.

## 5. The cases

Piece 18's §5 and piece 21's rules hold whole: each refusal built so that one rule alone can refuse; a run reached
through the claim; after every refusal nothing written and nothing sent, read from a second session. A `brief` is
written through `fn_desk_write`, by a door the case makes and removes.

Where a case needs what no door here gives — another service's run, an earlier life — the owner writes it, as piece 21
did, and the case says so. A letter with a number in brackets names the finding of §9 the case answers.

**R — the rows.** Each table's accepted and refused rows at their named constraints, one case for each rule alone: every
kind with and without a part, a run, a body; a run with another part than its own; a result for another part than its
run's; a note to its own; another job's part, another job's run; a number and a request twice on one desk, and on two. **The
line** (A3): a replacer of another job, kind or part; a second replacer; itself; a younger one; two that replace each
other in one statement; a successor of a closing one. A second first brief and plan of a job, a second first spec, result
and handover of a part — and two decisions, two open items taken; `closes` on each kind, and without `replaces`.
Headline, place and why at their lengths and one past, blank, with a line break, with white space at an end; **each character decision 1 names, at either end and, where it is refused anywhere, in the middle; Turkish letters and a
joined emoji taken; a headline, a why and a body of nothing but U+200D or U+2060 refused;** an input's
number 0 and 21, the same entry twice, one younger than its spec; each shape of a read. **Each column a check speaks of,
empty by itself**: refused wherever it must be given; and each check, read from the catalogue and asked over rows with every
choice of its nullable columns empty, answers true or false. A read's row with a budget and no `left_out`, and the other way. Update and delete of each table, the owner's too: the keeper's own
refusal, naming its table; the three truncated in one statement: the keeper's, naming the first. Every key RESTRICT, against a spelled list.

**T — writing.** Each cell of decision 6's table, taken — "a run of that part" by a later run of it than the one that wrote: a
result, a handover, a note, an open item; and refused for every other run: the owner's agent on a check, a
worker's, a check's, one with no agent where the service itself owns the job. The owner changed between two writes: the
new one writes, the old one no longer. A run with no agent writes its result under the service's name. A check's note
closed by its part's next run, and not by the owner, not by the part it is addressed to; the same of a walk's; another's
note and another's open item closed by the owner, **a note to the very part the owner works among them, and neither
replaced by it** (`desk.not_yours`, also where that note is addressed to the owner's own part); **a check part's spec that names a handover
refused, and the same entry taken for a part that is no check part**; a second note from one part to another, and a new one after the first is closed. Each length taken at its limit
and refused one past it, counted in letters of more than one byte; a brief of 100,000. A plan replaced twice: one in
force, three in the record. A closed decision neither replaced nor closed again. A spec for a part in each of the
statuses. The forty-first decision; taken once one is closed; one of forty replaced.
**The same request again** (B2): the same number, one row, one "look"; one word changed, `desk.request_reused`; after the first was rolled back,
written. **Inputs:** none, twenty, twenty-one; each malformed array of decision 7, alone; one replaced already; a new
spec without the old one's. Two faults in one call: the earlier of decision 7's order is named, one case for each
neighbouring pair that one call can hold, step 4's own three among them. (No call holds both `desk.one_stands` and
`desk.too_many_decisions`.) An owner that has changed asks its own request again: `desk.not_the_owner`. Another job's part and one that does not exist: the same code, the same words and every field the server sends. One "look" for a
write, on the job's own topic, none when it is rolled back; **a send that fails leaves the entry written**, a
cancellation — sent once the writer is seen waiting, never by a clock — leaves nothing. A second first brief through `fn_desk_write`: `desk.one_stands`.

**S — the slice.** Each section alone, what stands in it and what does not: replaced, closed, another part's, another
job's. Each missing thing said. Open items for the owner's run and for no other. **A part done again** (A6): the handover
and the result of a run that broke, was lost, was finished and given back, each with its outcome; **a needed part whose
last run ended `done` and wrote no result, with an earlier run's still in force: said as missing.** **An input** (A4) replaced
since, twice, and closed: the named one, its `latest` and `ended`, no body; one with no body to hold back; **a result named as an
input whose run broke, its outcome said. **A result that stands no longer, named as an input** — its part sent back; worked again by an open run, also one whose times lie before the first's; ended
`failed` since; ended `done` since without a word —: `outcome` still `done`, `stands` false, in the slice, a page, `all` and the
opened entry; and true once a new one is written and done, for that one.** An entry in two sections, its body handed above; held back above, or left out there with its whole row, with
room for it below: only its headline.
**An exact slice, row by row, worked out by hand from decision 11 and not by the door**: at a budget where everything fits; and
one for each turn of the walk — the body that just fits and by one character does not; `M` deciding and half of `A`
deciding; an odd `A`; a headline left out and a shorter one behind it taken. The budget's two ends and one past each.
**A desk grown very large** (BUILD §6): a plan replaced two hundred times; forty decisions of the longest headline and
body, the first made at the start; a brief of 64,000; twenty inputs of the longest; twenty checks' notes and fifty others
to the part; five hundred needed parts, half without a result. At 20,000, 24,000 and 400,000: the sum is under the budget;
the spec, the brief, the plan and every decision are there; **so are the handover and the twenty checks' notes** (A8) — and
with twenty-five notes, and a spec of one letter, one of 8,000, and none (and so no inputs); of thirty, at least the newest
twenty-five, the last that was written among them;
nothing replaced is, but as an input that says it; in each section, what was handed and what was left out is what stands.
**Every left-out row, the missing ones too, is found through its section's pages** (A5), and every entry among them
opened. A page after the desk was written to says another `desk_at`. **Fifty-one open items, the first page read, the first
item closed by another run than the reader's: the next page shows the fifty-first**; the same with decisions — the eleven
past forty written by the tables' owner —, notes and `all`; after the last, the row with `desk_at` alone, its other
columns empty. **A decision withdrawn, and a plan replaced, after their page was read: the page after it has that one row, and its
`desk_at` is the new number; so has an opened entry.** **A check's own notes** (the code's audit, Opus B1): a check that runs again is handed the note its first run
wrote, in `own_note`, the part it is addressed to beside it, closes it by that number, and the part it was addressed to is not handed it again; one
closed or replaced is not there; another part's are not; a work part's own the same; `own_note` as a page. An open item names the part it
comes from, in the slice, its page and `all`. **Fifty parts' handovers in force, then a decision: a check's first page
of `all` shows that decision** (B3), and the same beginning opens no handover that was replaced. **What a check is not shown:** the maker's handover in no section, not in `all`, and refused when opened by its
number, the maker's result handed; the check's own handover shown; refused as an input of a check's spec wherever it stands in the list. **Each answer's row in `os.desk_reads`**, read from a second
session: what, entries, characters, budget, what was left out, an empty page's too; none when the reading is rolled back.

**D — one's own desk alone.** Two desks with the same numbers — another client's of the same company, another company's,
another job's of the same client, the company's own beside a client's: on each, every door, every number and every
section answer with that desk's own and nothing else, whichever of the pair asks; a number only the other has is
`desk.no_such_entry`; a number replaced on the one and in force on the other is in force on the other; a note, or the owner's spec, for the other's part is `desk.no_such_part`. Nothing in an answer or a refusal
changes when the other desk is written to. These stand for BUILD §6's four refusals.

**E — a run that is over.** Each of the four doors with a run ended, lost and passed to a successor, of an engine's earlier
life, of another service, of an ended job, of a suspended agent; a run no row holds; one whose engine starts anew while the
door waits for the run's row. **A worker that returns after its
part passed on writes nothing**, and the successor's result stands as it was; nor does its old request answer it.

**C — at once**, sessions held at a barrier, each in both orders, the first committed and rolled back: two who replace one
plan; two who write the fortieth decision; two first entries of one desk; one request twice at the same moment; a spec
against the claim of its part; a write against the job's cancelling, against the sweep that ends its run, against the
owner's change. **A run of another service's, asked at each of the four doors while a second session holds that job's row, is refused at once** (the code's audit, Sol A1). **A reader that waits for the job while the engine starts anew is refused** (A2); one that was found
allowed first holds the desk: what another would write then is not in its answer. A read against a plan being replaced:
the old or the new, one. Two acts of one run, a write and a read. A claim while a writer holds the only job: `again`
after its bound, or the part once the writer is done; with a second job, that one's part at once. Five workers writing to one desk while a sixth
claims on it: the numbers without a gap, none twice, no deadlock.

**P — who may.** The four doors to `os_engine` and no other login, the fifth to nobody; no runtime login reads one of the
three tables; his sign-in over HTTP refused each by its name. On a platform closed to PUBLIC.

**L — read from the files.** Only `fn_desk_write` writes the entries and the inputs; only the three reading doors write
`os.desk_reads`, and each of the four takes the job's row before it asks `fn_run_may_act`; with a planted control each.

**M — what moves in the locked directories:** piece 21's exact list of the keys of `os.runs` gains one; the lists, the
counts and the texts of the-chain §8 move by the generator where they are mechanical. The upgrade over rows: a chain at
file 17 with a run, `0018` applied, the run as it was.

## 6. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max and corrected; measured on the bench and read again by Opus 5.5 at
   max, and corrected by the lead that took the piece over (§10); read blind a second time by Astra at max, and corrected and
   signed by the lead (§11). Done.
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
- **The list of characters nobody sees is a list**: a mark that shows nothing by itself and is not on it passes.
- **Characters are not tokens**: the same budget is more tokens in one language than in another.
- **On a part that needs hundreds, most results are left out of the slice** and reached by pages. Groups with a summary
  (PLAN §3.4) are not built.
- **A job whose row a hanging door holds has no desk** until that door ends, neither to write nor to read, as with every
  door that takes it; other jobs go on.
- **A spec, a note or a decision that comes after a worker has read its slice, or is withdrawn then,** does not reach it by itself: it is in the
  pages, a withdrawal in `desk_at` alone, and a seat is told "look" by nobody yet (38, 39).
- **That a run exists is said to another service that holds its id**: `run.not_yours` and "no row" are two answers, here as at
  every door of piece 21. An id is given to the service that opened the run and to nobody else, and cannot be guessed.
- **The owner's code can still insert a row**; the keys, the indexes and the checks hold its form, not who may.

## 8. Done when

The commits of §6 stand; the verdict green; the audit's A and B fixed, each on its own case; `the-chain.md` brought up to
the eighteenth file; PLAN.md's named adaptations (`desk_read` asked by run; another desk's entry not nameable, as an
input or otherwise; no "look" for a reading; the triple key on `os.runs` in the place of BUILD §11's pair); BUILD.md's Done note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 23 | a desk is read by its own job alone, the same client's other jobs included: what lasts reaches them through memory; a run of a job that has ended is refused at every door of the desk, so what a run has learned it proposes while its job is open, and what is accepted at or after the close needs no run; 31's story, which names the lesson after the close, is told in that order |
| 24, 39 | a part that is being worked is given no new need: the pages and the slice rest on what it needed when it was taken |
| 24 | the brief through `fn_desk_write`, with no run, in the birth's transaction, the giver's words never cut; the first parts' specs the same way; **each entry a request of its own**: a uuid made of the source's key and the entry's place in the birth — the brief, or which part's spec —, for two with one request are one to the desk; the client's card as a new kind, with its place in the slice among what is never dropped, so decision 11's arithmetic said again: a seventieth sheltered row makes 19,600, over the smallest `A` — twenty-four notes sheltered, or a higher floor; the owner of a job is an agent's principal; **a brief is one body**: what is the giver's own words and what the holding added must be told apart in it from the first entry on, or 38 cannot mark the outside words as data |
| 25, 27 | a ruling or a choice of his that is written on the desk is **a kind of its own**, with its place in the slice: no run writes, replaces or closes it, and the forty do not count it; a section of its own that can lose rows is the eighth, and eight notices make 640: decision 11's 600 said again (so for 28's); it has no run, so `desk_entries_run_check` is said again by the piece that writes it |
| 26, 27 | a part reaches `done` only through a run that ends `done`; who adds another road there (a pause, an approval) says decision 9's "its last run wrote and then ended `done`" again, or a finished part's result is said to be missing |
| 26 | an input that names an artifact version: `desk_inputs` given a second column, one of the two given, each with its own unique rule, so `entry` may be empty and `desk_inputs_older_check` is said again without an unknown; one array more in `desk_write`, `fn_desk_write` and `desk_open`, one column more in the answers of `desk_read` and `desk_headlines`, so the old signatures of all five dropped by its schema file; what authority does not reach said to the worker **in a word of its own**, never counted in `left_out`, shown by a page or opened; an old version marked as decision 9 marks an old entry |
| 28, 33, 42 | a later message of the giver's on an open job: a kind of its own, with no run, its source — no column holds it today: one is added, or the request is made of it — and that source's key as the request, its words never cut and marked as from outside; its place in the slice, and how many of them are sheltered: they are never replaced, so they grow without a limit. Never a new brief written by the service. An answer read with a credential (N.5) comes back the same way, to the run that asked: `run_id` names who wrote, so who alone may read it needs a column of its own, or a place outside the desk |
| 32, 39 | "another client's desk" is another run's id under the same login, and nothing else: the runner's binding is its case |
| 35 | the desk of an ended job is read by his door, not by a run; in force is decision 3's sentence |
| 38 | the budget by model, 24,000 to begin with; one under 20,000 is decision 11's sixty-nine rows said again; the text a model really receives counted there, for decision 11 counts what it counts; the slice's rows put in the order its cache wants; outside words marked as data; an input with `latest`, a result with another outcome than `done` and a missing thing said in plain words; a brief opened in pieces where it is long; `os.desk_reads` as the slice's measurement |
| 39 | the four doors as tools, the run bound in code and never an argument of the model's, the budget too; the tool call's id as the `request` — the first call's own id again when its answer was lost, never a new call's, and where one call writes several entries an id made of it and the entry's place —, with the case of an answer lost after the commit; the answer handed on only after the commit; a refused question recorded; a part without a spec is told to its owner |
| 40 | `done` refused where the part has no result in force from this very run; **and where the part's spec, an input, or a decision in force has changed since the slice this run was handed** (`os.desk_reads` has its `desk_at`, and no index by run yet; a result named as an input can lose its standing with no new entry, so its `stands` is asked again and not read from `desk_at`; what a tool's answer really carried to the worker is 39's to record): the worker is shown what changed and says its result still holds or writes it anew — 27 asks the same before an act that leaves the house; a check that sends work back writes its note in that same run, so it is among the newest; what becomes of a note whose check can never run again; a check's note closed or replaced by its next run; the handover's own rules (it stands until replaced: to end one is a change of decision 3's `closes`), and what becomes of an old one when a part is given back |
| stage 2 | two planners: their entries hidden from each other in `desk_read`, `desk_headlines` and `desk_open` alike until the judging is recorded; more than one plan at a time; groups; the numbers of decisions 8 and 11 as settings |

## 9. The contract's blind pass, and what was taken (2026-12-16)

GPT-6.3 Astra at max, read-only, from a copy that named no model (`ASTRA-contract.md`; 184 thousand tokens, 14 minutes): "not ready for
test writing" — eight A, ten B. It let stand what carries the piece: one record nobody changes, what is in force read
from it, a desk for its own job alone, every write under the job's row.
**Taken:** an entry's address is its number on its own desk, so another desk's can neither be asked for nor sensed (A1,
B1); the reading doors take the job's row too (A2); a line that cannot loop or be reopened, held by the keys (A3); an
input is the one its spec named, and an old one is said to be old (A4); each section's pages, the missing things in them
(A5); how the writing run ended, and a needed part's result only from the run that finished it (A6); the walk written as
one formula (A7); the handover and the checks' notes before everything that can crowd them out, and one note from one
part to another (A8); the same request answered once (B2); a brief without a limit, and what an owner does at forty
decisions (B3); an ordinary note settled by the owner (B4); an owner is an agent on a part that is no check (B5); what a
reading's row counts (B6); the order and the empty forms of every call (B7); the rows for 26, 28, 33 and 42 (B8); a claim
does wait where the job is the only one, and no "look" for a reading, named (B9); the cases (B10).
**Not taken as asked, with the reason:** one statement that asks the right and reads the desk together (A2) — the job's
row gives the same for all four doors by a means that stands already; a continuation bound to a fixed state of the
desk (A5) — `desk_at` says that it moved, and who needs the whole begins again.

## 10. The second look, before any test (2026-12-16)

The text after §9 had been read by nobody, and none of its facts had been tried. The lead that took the piece over on the
CEO's word walked decision 11 and found its promise broken; then Opus 5.5 at max read the whole against §9's eighteen, the
plan and the pieces to come (`evidence/C-report.md`: one A, ten B, twelve smaller), and an Opus hand measured the facts
on the bench (`evidence/T-report.md`).
**Taken:** the handover and the first twenty-five checks' notes are sheltered by the formula itself and not by a sum beside
it (A); the order inside decision 7's step 4; a body in the entry's first row alone; "after it" said without a second
reading; the owner closes a note to its own part, and never replaces another part's line; `outcome` on an input; the rows
for 23 to 28, 38 and 40; the characters named by their codes; the five checks that answered unknown; `ordinal` and
`latest` for `position` and `now`; the truncated tables' true answer; the smaller ones each in its place.
**Not taken:** a shared lock for the reading doors, by which they would not wait for each other — a worker that reads and then
writes in one transaction would raise it, and two such would stand in each other's way for ever; one strength everywhere
is what was measured without a deadlock.

## 11. The second blind pass, over the corrected text (2026-12-16)

GPT-6.3 Astra at max, from a copy without §6, §9 and §10 (`ASTRA-contract-2.md`; 205 thousand tokens, 16 minutes): three A, ten B, two
C. It recomputed the budget by a walk of its own and found the same sums; it let stand the keys, the order of locks, the
line, a desk for its own job alone.
**Taken:** a result whose work was taken back says so, by one sentence for every place that names it (A1); an ordinal that
never moves, so that no page hides what moved up (A2); the maker's handover kept from who checks (A3); the newest checks' notes
sheltered and not the oldest (B1); what changed under a worker asked at its end, 40 and 27 (B2); the characters nobody sees
(B3); the order of the outer door's questions (B4); the checks' presence asked first (B5); `fn_look`'s header (B6); every
answer's columns with type and meaning, and every reading's row (B7); the lesson proposed while the job is open (B8); a lost
answer asked again with the first call's id (B9); which of two missing entries is meant, and the cases that were wanting (B10).
**Not taken as asked:** an expected version of the desk as an argument of the pages (A2) — on a busy desk it would send a
reader back to the beginning again and again, and an ordinal that stays where it is loses nothing.
No third reading: the cases are read against this text by another maker's hand before any code (§6, 2).

## 12. The code's audit, three at once, and what was taken (2026-12-16)

Fable 5.2 at high, Opus 5.5 at max and GPT-6.2 Sol at xhigh over 7e029fca, each blind to the others (`build-audit/`). None found a road from one
desk to another; each recomputed the budget and found decision 11's sums. Fable: no A, one B; Opus: no A, four B; Sol: one A, four B.
**Taken:** a part's own notes handed to its next run, and an open item's author named (Opus B1); the last page's `desk_at`, and
an opened entry's (Opus B2, Sol B1); another service's run refused before any row is waited for or held (Sol A1, a B here: an id nobody else is given, no
word of the desk leaves); the bodies kept out of the slice's sorts, for the true doors measured 0.5 seconds and a third of a gigabyte of temporary
files a slice where 20,000 open items stand (Fable 1, Opus B4, Sol B4); the cases that were wanting (Opus B3 and f, Fable 4,
Sol B3's cancellation); two comments (Fable 5, Opus C1, Sol C2); §8's rows.
**Not taken:** one answer for another service's run and for none (Sol A1's second half) — piece 21's rule has one name at every door, and the id is not to be had;
a reader of SQL that proves a lock is reached (Sol B2) — the cases at the barrier prove that, the reading holds the order; a failed
assertion and a class 40 injected here again (Sol B3) — `fn_look`'s own matter, unchanged by this piece. *Older and named only:* `run_end`
(piece 21) also waits for the job of another service's run before it refuses; the piece that next opens that file takes it.
