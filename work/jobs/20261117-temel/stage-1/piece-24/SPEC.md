# B85 — stage 1, piece 24: the birth door

**What stands when it closes:** a job is born in one place, whole or not at all. A client's job is born only on that client's
signed deal; the company's own work only from inside. The same message never makes two jobs. The job starts with the giver's
words untouched, what done means, what is remembered of the client, its first parts and its master. A job whose seat lacks a
tool its book names is born, waits on it and says so. Nothing is on his screen yet (35), no mail arrives yet (28), no
conversation yet (29): the callers are the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN pieces=22`, the
new lock `piece-24` among them.

Written 2026-12-16 by the lead (Fable 5.2 at high) from PLAN.md §2 B to §2 D, §3, §4, N.5, N.10, BUILD.md §3, §6 (24 to 31) and
§11, the SPECs of pieces 17 to 23, and the two birth checks of the H9 review. **This contract holds no code.** A sentence marked
**[choice]** decides what no source decides; its reason stands beside it.

**The purpose it is weighed against** (the CEO, 2026-12-16, through Astra's note): later companies, offices, products and ways of earning are fitted
and joined on without the foundation being built again. The subscription (H9) is the example and is not built: no new project, no change of the build's order. What
is missing for it is named in the record that owns it; a change of scope goes to him. A successor keeps this purpose.

## 1. What the piece leaves standing

- Five tables in one schema file, `0020`: `os.deals`, `os.message_sources`, `os.job_births`, `os.job_type_parts`, `os.job_type_part_needs`; a principal that
  stands for someone outside; a need that names its seat role; two kinds of desk entry, `terms` and `card`; two words of the catalogue.
- One door granted to `os_engine`: `needs_sweep`. Four doors of doors granted to nobody: `job_open`, `fn_part_open`,
  `fn_needs_unmet`, `fn_client_card`. One guard: `fn_book_signed`.
- Five standing functions changed: `job_transition`, `run_claim`, `fn_desk_write`, `desk_read`, `desk_headlines`.

Not here, each named with its piece in §7: the record of a message and of a refused birth (28), which deal a mail belongs to
(28), his turn and the master's tool (29), the halal screen (25), the site job's own rows (30), the worker's door onto new parts (30).

## 2. What is decided here [the lead], with the reason

### What a job is born on

1. **`os.deals`: a row is a signed deal.** An offer nobody signed has no row and no word here, so it can never be taken for one.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key |
   | `company_id`, `client_id` | `uuid not null`; key `deals_client_fkey (company_id, client_id)` onto `os.clients (company_id, id)` |
   | `job_type_id` | `uuid not null`, key `deals_job_type_fkey` onto `os.job_types (id)`: what was sold |
   | `output`, `done`, `measure` | `text not null`: what is delivered, when it counts as done, how that is measured; each at most 1,000 characters and not blank as the desk's body says it, by its own list of characters and no locale's class (`deals_words_check`) |
   | `value_tier` | `text not null`, the job's three words (`deals_value_tier_check`) |
   | `due_at` | `timestamptz`, when given from the year 2000 to 9999 in UTC (`deals_due_at_check`), in the door's argument too |
   | `signed_at` | `timestamptz not null`, finite |
   | `ends_at` | `timestamptz`, finite, after `signed_at` (`deals_times_check` holds both): **the deal has ended**, written when it does and never ahead; an agreed last day is stage 3's |

   Unique `deals_scope_key (id, company_id, client_id, job_type_id)`. `deals_fixed` holds every column, `ends_at` as an end; `deals_kept` before delete and truncate.
   - **Why the deal says what was sold [choice]:** stage 1's reception is a rule in code. A mail that says "here is our logo, please begin" holds no done
     criteria, and code can write none. What was agreed stands on the deal, so neither a mail nor a model can widen it.
   - A changed deal is another row (N.10: "the signed deal and its version"); its signer, its document, its lines and its money are stage 3's. No door writes a deal at stage 1: rows are the
     owner's, in the tests and in 30's and 31's data.
2. **Someone outside may be a principal now** (BUILD §11, piece 18, brought forward from 26). `os.principals.contact_id uuid`, unique, key
   `principals_contact_fkey` onto `os.contacts (id)`. `principals_stands_for_check` said again: `external` names a contact and no login, sign-in or agent;
   no other kind names a contact. `principals_fixed` said again with `contact_id`. Unique `principals_id_contact_key (id, contact_id)`.
   - **`contacts_fixed`** holds `id` and `party_id` from here on, not from 26: here a contact is first named by a row that lasts. `contact_authorities_contact_fkey`
     is said again ON DELETE RESTRICT. **`channels_fixed`** holds `id` and `platform`, for an account is first named for good here; its `platform_ref` stays 28's. `channel_uses_channel_id_fkey` is said again under its name, ON DELETE RESTRICT.
   - One person who speaks for two parties is two contacts (`0010`), so two principals: what they ask for one is never the other's.
   - A user of an outside front (PLAN §2 M) **who acts for a client** is the same thing: a contact with an authority for that client. A guest, a list's reader or a client's own buyer is none, and orders nothing here.
   - The row is made by the birth that first needs it. It gives no right: `os.fn_actor()` never answers it.
3. **`os.message_sources`: where a number is unique.** `id uuid`, the primary key; `channel_id uuid not null`, key `message_sources_channel_fkey` onto `os.channels (id)`; `name text not null`, a slug, `account` for the account's own numbering (`message_sources_name_check`);
   `party_id uuid`, key `message_sources_party_fkey` onto `os.parties (id)`, empty exactly where the name is `account` (`message_sources_party_check`): whose own system counts. Unique `message_sources_name_key (channel_id, name)`, `message_sources_channel_key (id, channel_id)`. The row never changes: `message_sources_kept`, `os.fn_keep` before update, delete and truncate, as on the births.
   - A mailbox numbers its messages once for everybody: one source. Two subscribers who send their own systems' order 42 through one entrance are two sources, and two jobs are right. **The numbering is said by a row and never guessed from who the message is later taken to be from**:
     a mailbox's message 42, taken for A's today and for B's tomorrow, is one message. A source outlives its reader's token and its account's use; 28 binds the token to it and gives it its rows.
   **`os.job_births`: one row a job, what it was born on.** The job's row does not take these columns **[choice]**: most of them are empty for the company's own
   work, and a row of their own can be kept whole. *Named adaptation* of piece 20's "arrives as an added column".

   | Column | Type and rule |
   |---|---|
   | `job_id` | `uuid`, the primary key |
   | `company_id`, `client_id`, `own` | `company_id` not null, the rest as `os.memory_proposals` has them, `own` generated; keys `job_births_job_fkey (company_id, job_id)`, `job_births_job_own_fkey (job_id, own)`, `job_births_job_client_fkey (job_id, client_id)` |
   | `came_through`, `giver_id`, `job_type_id` | `not null`; key `job_births_given_fkey (job_id, came_through, giver_id, job_type_id)` onto a new unique `jobs_given_key (id, came_through, giver_id, job_type_id)` |
   | `deal_id` | `uuid`, unique `job_births_deal_key`; key `job_births_deal_fkey (deal_id, company_id, client_id, job_type_id)` onto `deals_scope_key`; given exactly where there is a client (`job_births_commission_check`) |
   | `source_id`, `use_id`, `channel_id` | `uuid`; key `job_births_message_source_fkey (source_id, channel_id)` onto `message_sources_channel_key`; keys `job_births_use_fkey (company_id, use_id)` onto `channel_uses_company_id_key`, `job_births_channel_fkey (use_id, channel_id)` onto a new unique `channel_uses_channel_key (id, channel_id)` |
   | `authority_id`, `contact_id`, `party_id` | `uuid`; keys `job_births_authority_fkey (authority_id, client_id)` onto `contact_authorities_id_relationship_key`, `job_births_contact_fkey (authority_id, contact_id, party_id)` onto a new unique `contact_authorities_person_key (id, contact_id, party_id)`, `job_births_giver_fkey (giver_id, contact_id)` onto `principals_id_contact_key` |
   | `source_key` | `text not null`, 1 to 1,000 bytes, no control character (`job_births_source_check`) |
   | `digest` | `text`, 64 hexadecimal characters in small letters: of the whole message as it came, its attachments too (`job_births_digest_check`) |
   | `said_at`, `born_at` | `timestamptz not null`, finite, `said_at` not after `born_at` (`job_births_times_check`) |

   - `source_id`, `use_id`, `channel_id`, `authority_id`, `contact_id`, `party_id`, `digest` are given all seven where `came_through` is `client` and none of them elsewhere (`job_births_outside_check`, by `num_nonnulls`: 7 or 0).
   - **`job_births_source_key`: unique `(came_through, source_id, source_key)`, NULLS NOT DISTINCT, a constraint and no bare index**: one message, one job, whoever it is later taken to be from, also when the account has passed to another company.
   - **One deal, one job [choice]**, by the unique. A deal of several deliveries comes with its lines (stage 3); a second job for a deal whose first was cancelled or failed, with the controls (stage 2).
   - So the person, the party, the company, the client, the authority and the deal of a birth are read years later, whatever ended since. *It records; it permits nothing today.*
   - **What the rows do not hold is the door's, with its cases**: that a use that serves one client serves this one; that the giver of his order is the CEO's principal; that a source which counts for a party counts for this one; that every job has its birth. The last is kept by the files read, one door that creates a job **[choice]**: a key back from `os.jobs`
     would refuse every row that stood before this file.
   - Kept whole: `os.fn_keep` before update, delete and truncate.

### The door

4. **`os.job_open(actor uuid, run uuid, came_through text, source uuid, use uuid, authority uuid, company uuid, deal uuid, job_type uuid, source_key text,
   digest text, said_at timestamptz, headline text, words text, output text, done text, measure text, value_tier text, due_at timestamptz, budget text,
   assumptions text[])` returns one row: `answer text`, `job uuid`** — `born`, or `again` where this birth had already happened. A word and not a yes or no, so that 25 can add what the halal screen answers without a job.
   **Granted to nobody**, like the law's doors and for their reason (piece 20, decision 14): that a mail really came, and that he really spoke, is
   shown by a row of 28 and 29, whose outer doors call this one and answer for `actor`, `came_through`, `authority` and `said_at`. A grant now would be a login's bare word that a client asked.

   | | By a client's message | By his order, a client's work | By his order, the company's own |
   |---|---|---|---|
   | `came_through` | `client` | `ceo` | `ceo` |
   | `source`, `use`, `authority`, `digest` | all | empty | empty |
   | `actor`, `run` | the service; no run | the master's principal; the answering run, empty until 29 brings it | the same |
   | `deal` | given, or empty (step 5) | given | empty |
   | `company`, `job_type`, `output`, `done`, `measure`, `value_tier` | empty: the deal's | empty: the deal's | given |
   | `due_at` | empty: the deal's | empty: the deal's | given or empty |

   `budget`, what the holding expects it to cost, is empty or 1 to 200 characters in any case; `assumptions`, what was taken for granted, empty (NULL) or a list of one dimension from 1, of 1 to 20 lines of 1 to 300 characters. Every other argument is given. **Empty is NULL and nothing else**: an empty or blank text is a wrong shape,
   every one-line text is in form as the desk wants a headline, and all of it is asked before any row is read. `output`, `done`, `measure`: not blank, at most 1,000. `value_tier` is one of the job's three words, `came_through` one of its five; for the three doors that do not stand yet the arguments are asked as for the company's own work.
   In this order; 4 is for a client's message alone, 5 and 6 for any client's work, the rest for all three:
   1. the shape: `22023`; the isolation, `law.read_committed`; `said_at` later than `clock_timestamp()`, `22023` (*now* is that clock in every step); `birth.door_closed` for `clock`, `revenue`
      and `owner`: their producers do not stand yet (stage 2 to 4), and a closed door is a default and not a decision of his;
   2. **the source's row, `for no key update`**, or the CEO's principal for his orders; no such source, use or authority, or a source of another channel than the use's, `22023`. Two calls with one source and one key meet here. Subscribers who number for themselves never wait for each other;
   3. **the same birth again**, read anew: a row of `os.job_births` with this source and key. Where what was said is the same, its job is answered with `again`, and nothing is written or sent: for a client's message the use, the authority, the digest and the words; for his order every argument but `actor`, `run` and `said_at`,
      each compared with the birth, the deal and the **first** brief and terms of the desk, never with a later change of them. Else `birth.source_reused`, which says nothing of the job that stands.
      **The deal is not compared for a client's message**: our own rule finds it, and at a redelivery finds none, or a later one. Who may be *told* the answer today is asked by the door that tells it;
   then the deal's row, where one is named, `for no key update`; and **after the last lock one statement reads every fact that 4 to 6 judge**. What another session ends after that moment was ended after the birth. No lock is taken on an authority, a use or a contact **[choice]**: it would change no answer, only the order in which the two are told;
   4. `birth.not_authorised`: at `said_at` the authority **or its relationship** was not in force (from its start, up to and without its end), the relationship is no client's, the contact's data has been erased by now, or the source counts for another party. An authority that ended after the message was sent leaves the order standing.
      Then `birth.channel_not_theirs`: the use was not in force at `said_at`, belongs to another company than the authority's, or serves another client of it. A use for the company's own work may carry any of its clients' mail;
   5. `birth.no_commission`: no deal is named, or the one named is no row, is another client's, is signed later than now, or has ended. One answer for all: the code, the message, the detail and the hint are the same; where in the door it was raised is not compared. **A deal signed after the message was sent and before now is good**: that is how 28's second try is born.
      **There is no state to ask for**: an active client without a new deal is refused here, and a first deal opens a job with nothing to set;
   6. `birth.deal_has_a_job`;
   7. `birth.tier_closed`: a value other than `normal`. What a valuable job is owed, two plans and a blind check, is stage 2's, and no job is born under a promise nothing keeps;
   8. a company, a job type, an actor or a run that is no row, or an actor of another kind than the column above says: `22023`. Then `birth.no_master`: no active agent with a principal sits in the type's owning seat role; `birth.no_first_part`: the type has none. **The type's owning seat role, its master, its highest book, its parts and their needs are read in one statement**: a new book and a new check published together are met together or not at all;
   9. *here 25 puts the halal screen, before anything is written*;
   10. the birth, in the order of decision 5.

   An outsider's message that names no client's deal is refused at 5 and never becomes the company's own work: no shape of the call says so, and `jobs_inside_door_check` stands behind it.
   **A refusal raises and keeps nothing.** That the message stays, with its key and the refusal, is its own record's (28).
5. **What is written, in one transaction:** the contact's principal where it has none; the job, `received`, `priority` 0, its giver the contact's principal or the CEO's, read into a variable from `os.principals` and never from an argument, its type the deal's or the
   one named, its book the type's highest version or none; the birth's row; the event `job.opened`; the desk's first entries (decision 7); the first parts (decision 8);
   `job_transition` to `routed`; and where a need is unmet, to `waiting` on `need` (decision 11), each move and each event of the birth by the birth's own `actor` and `run`. A fault at any point leaves nothing of it.
   - **The master**: of the active agents with a principal in the owning seat role, the one who owns the fewest jobs not ended, then the smallest id of the agent. Two types with one owning seat role
     have one master where the office has one, as PLAN §4 means it; where there are two, the work is shared. Promised is one owner for one job, not an even load: two births at once may choose the same.
   - `job.opened` names the actor, the job and the run, its payload `through`, and `look` only where the send failed: **a birth is said on the company's topic** (`os.fn_look`, before the event, its failure's code kept
     there), besides the job's own topic, which `os.fn_event` uses.
6. **The order of locks:** the source's or the CEO's principal's row, the deal's, then the new job's, which nobody else knows. The contact's principal is inserted with `on conflict (contact_id) do nothing` and then read, so that a second birth waits for the first and takes its row (a plain insert answers `23505`, measured). A door that later ends a deal takes the deal's row alone.

### What the desk begins with

7. **Two new kinds of entry**, written like the brief with no run, and by the birth alone: `desk_entries_kind_check`, `desk_entries_run_check`, `desk_entries_body_check` (terms have a body, a card may have none) and `desk_reads_shape_check` are said again with them. One of each that replaces nothing, as the brief's index has it: `desk_entries_one_terms_idx`, `desk_entries_one_card_idx`.
   - **1, `brief`: the giver's words and nothing else**, not trimmed, not cut, its headline the caller's. So what is from outside and what the holding added are told apart by the entry's kind,
     and 38 marks a whole entry as data and never searches inside one. *Named adaptation* of BUILD §6, which puts all of it in one entry.
   - **2, `terms`: what the holding holds itself to.** Its body is the text `json_build_object` makes (`jsonb` would put the names in another order), with these names in this order: `output`, `done`, `measure`, `value`, `due` (UTC, `YYYY-MM-DD"T"HH24:MI:SS.US"Z"`, or null), `budget` (or null),
     `assumptions` (a list, empty where none is named, as `json_build_object` writes a `text[]`: `["a","b"]`, `[]`). The headline: `What is owed, and when it is done`. The job's own columns carry the tier and the due date too, written by the same call from the same values; a door that changes one later writes the other (stage 2).
   - **3, `card`: what is remembered of the client**, for every job of a client, also where nothing is. `os.fn_client_card(company uuid, client uuid)` returns `headline` and `body`, and is
     the one new reader of memory: it stands on `os.fn_memory_in_force` and takes the words by the proposal's id. The headline: `Kept of this client: <n>`, `n` every entry in force, shown or not. The body, empty (NULL) where `n` is 0, is the text of a JSON object: `front`, the kinds of the front in the order
     of decision 1 of piece 23, each with `kind`, `version`, `origin`, `headline`, `body`, `whole`; `names`, the others by `kind`, then `key`, byte by byte, fifty at most, each with `kind`, `key`, `version`; `more`, how many names it left out.
     **The text is never longer than 8,000 characters**: an entry of the front whose body would pass it has `body` null and `whole` false, the names stop at the first that would, and it and the rest are counted in `more`. In-force is asked once, in one statement with the words: the card costs under a millisecond at 55 names, 7 at 2,000, 70 at 26,000 (measured on the real door).
     A worker opens one of them with `memory_recall`. It is the copy of that moment; a job with no client has none.
   - **Why JSON [choice]:** an outsider's sentence kept in memory could hold a line that looks like the next entry. Inside a quoted value it cannot.
   - `fn_desk_write` takes the two kinds without a limit of its own: their one writer keeps them short. `desk_write` refuses both, as it refuses a brief. A worker that replaces neither can do no harm to them.
   - **In the slice** `card` comes straight after `spec`, `terms` after `brief`: **at a job's start the client's front reaches its master whole at every budget**, for a spec and a card are at most 16,000 characters and nothing else is sheltered yet but the brief and the terms. On a very full desk its headline is there, its number opens it, and 38 opens it unasked. Both are sheltered and both are sections of `desk_headlines`. Where a job has none, nothing is said: no job is born without its terms, nor a client's without its card.
     **The sheltered notes of checks become twenty-three [choice]**, so the rows are 69 as before (a spec, a card, a brief, terms, forty decisions, a plan, a handover, twenty-three notes) and decision 11 of piece 22, its floor of 20,000 and its 600 stand. One rule for every desk, also an older one without the two: no desk of the company's stands yet.

### The first parts

8. **`os.job_type_parts`: what a job of this type begins with**, his policy like the menu, seeded by the piece that brings the type. `job_type_id`, `place` (1 to 20) the primary key; `kind`, `origin` (`own` or `class`), `rule`, `mandatory`, `lane`, `cap`
   under the same rules as `os.parts`; `seat_role_id`, empty exactly for `own`, which is the master's; `headline` and `body`, the part's spec, in form and length as the desk wants a spec (`job_type_parts_spec_check`).
   `os.job_type_part_needs (job_type_id, place, needs_place)`, the primary key, two keys onto the first, and `needs_place < place`: so it has a first part and no circle. Their names: `job_type_parts_job_type_fkey`, `_seat_role_fkey`, and the checks as on `os.parts` (`_kind_`, `_origin_`, `_rule_`, `_mandatory_`, `_lane_`, `_cap_check`) with `_place_check` and `_seat_check`; `job_type_part_needs_part_fkey`, `_needs_fkey`, `_older_check`.
   - **Why rows and not an argument [choice]:** the checks a class fixes must not hang on a caller who may forget one. Patterns (stage 2) choose among such rows by value and door. A change touches no job already born: its parts are its own.
9. **`os.fn_part_open(job uuid, actor uuid, run uuid, kind text, origin text, reason text, rule text, mandatory boolean, lane text, seat_role uuid, agent uuid, cap integer, needs uuid[], before uuid[])` returns the part's id.** The one place
   that writes `os.parts` and `os.part_dependencies`. In this order, the job's row taken after the first two:
   - the shape, `22023`: what `os.parts`' checks ask, asked first; an `own` part names no seat role and no agent; no need is NULL; a list, `needs` or `before`, of another dimension, with a part named twice or empty; then `law.read_committed`;
   - the job's row: none, `22023`; `part.job_ended`;
   - an `own` part gets its owner's seat role and agent; **`part.owner_called`**: a `called` part names the owner's agent. A `called` part always names its agent, else `22023`, a fault of shape and asked with it: the claim gives an unnamed one to anybody of its seat;
   - `part.no_such_need`: a need is no part of this job; `part.dependency_broken`: one is `failed` or `blocked`;
   - `before`, the standing parts that shall need the new one: `part.no_such_need`, one is no part of this job; `part.not_waiting`, one is not `waiting`; `part.circle`, the new part needs it, directly or through others;
   - the part, `waiting`, `attempts` 0; its dependencies, and one on it for each part of `before`; the event `part.opened` with `kind` and `origin`; and where nothing it needs is open, `part_transition` to `ready`.
   Dependencies are written only here, at a part's opening: **no circle can be closed**, and a part that is ready, works or is done is given no new need. *Why `before`:* the check a class fixes stands from the birth, and what it must judge, the merge of three designs, is opened while the job runs; without it the check would be ready as soon as the plan is done, and a job could be delivered on a check that never saw the work (BUILD §11, piece 20). A birth names none.
   The spec is the caller's to write after it. At a birth every part of the type is opened in the order of `place`, its spec written by `fn_desk_write`, each under a request of its own, a new uuid. *Named adaptation* of BUILD §11, which would derive it from the source's key: a repeated birth is known by its source before any of this, so no second call ever reaches the desk.

### The needs

10. **A need names who needs it.** `os.book_tools` gains `seat_role_id`, `not null`, key `book_tools_seat_role_fkey` onto `os.seat_roles (id)`; `book_tools_tool_id_fkey` stays as it stands; its primary key becomes `(book_id, seat_role_id, tool_id)`. **The file's first statement that touches a table locks `os.books` and then `os.book_tools`**, the order in which a version is signed, then looks, and refuses itself where a row of `os.book_tools` stands.
    `os.fn_needs_unmet(book uuid)`, in SQL (PL/pgSQL takes no answer column named as an argument is), answers `book uuid, seat_role uuid, tool uuid`: each need that `os.seat_role_tools` does not give to its seat role, of that book, or of every book where none is named. A job lacks what its pinned book lacks.
    **What is lacking hangs on the book and never on the job**, so the claim and the sweep ask it once a call for all books, and not once a job: §3 has what asking by job cost. A job without a book lacks nothing.
    - *Decided with the two seats:* a master without the check tool beside a checker that holds it starts, where the book says the checker needs it, and waits, where it says the master does. "Somebody has it" would let exactly the seat that lacks it begin.
    - **A version's needs are closed when it is signed**: `book_tools_signed`, `os.fn_book_signed()` after insert of each row, takes a need only in the transaction that wrote its book's row, a savepoint of it too, else `23001`. `os.books` says which that was: `signed_in xid8 not null default pg_current_xact_id()`, fixed with the rest by `books_fixed` said again, and the guard compares it with its own transaction's. The same guard hangs on `os.books` after insert, `books_signed`: a number written by hand, and not this transaction's, is refused, `23001` (found by three auditors: a later number kept the list open). *Why not the row's `xmin`:* a rewrite of the row with its own values renews that, and the list was open again (measured); and its number comes round; `book_tools_kept` refuses a change and a removal. An empty list is closed too. A changed list is a new version, and an open job sees its own.
    - A need the seat could never be given, a machine's tool for an unwalled seat role, is refused where the need is written, by the same guard: `23514`. The need does not carry the wall and the reach **[choice]**: rows that are kept whole would freeze both for good, and a wall is changed, a wrongly declared reach corrected, by piece 18's one statement. A need that became impossible later is an unmet one, and the job says so.
11. **The check runs at every move into `working`, and at every claim.** **A job is held by a need where its book lacks something and a part of it is open**, in the law's word for delivery: `waiting`, `ready`, `working` or `blocked`. Work that is finished needs no tool: a tool retired afterwards holds back neither its delivery nor his release. `job_transition`: to `working`, from `routed` and from any wait, `job.need_unmet` where the job is held, after `job.no_such_move`. To `waiting` on `need` it raises the event's alert and adds to its payload `seat_role` and `tool`, the first that lacks by the seat role's id and then the tool's, and `lacking`, how many; 0 and both empty where the tool came in the instant between, and the next sweep resumes; every other move raises none, as before.
    `run_claim`: a job that lacks something is no candidate, whatever its status, before the lock and after it, asked anew for each of the two readings and written in both with the same words, so it holds up nobody else's and no part is ever taken without what the book says it needs. A run already open goes on. A tool taken back in the instant between the second reading and the move refuses that one claim, whole; the next passes the job over. One taken back after the last reading was taken back after the start: no lock is held on a grant, as none on an authority, for it would only change the order in which the two are told.
    What lacks *now* is read from `fn_needs_unmet` (35); what lacked *then* is on the event.
12. **`os.needs_sweep()` returns `answer text, job uuid`**, granted to `os_engine`: one job a call. A job that waits on `need` and is not held (decision 11) goes to `working`, `resumed`; a `routed` one, or a `working` one with no open run, that is held goes to `waiting`, `waits`, with its alert. None such: `nothing`; only such as another session holds: `again`, which ends the caller's pass and is never asked in a closed loop.
    It skips a held row, and reads anew once it holds one. It is asked at every look, idle or not, so it must not read the jobs that have ended: `jobs_open_idx (owner_id, status)` over the statuses that are no end, which also serves the choice of the master. The isolation first, `law.read_committed`; the actor is the service's principal, without one `42501`. **No other wait is ever ended here**: a job that waits for his approval, his choice, his ruling or his release stays, whatever its tools. It asks no engine's life **[choice]**: what it does is true whoever notices it.

### The rest

13. **Keys are ON DELETE RESTRICT; every check is true or false and never unknown; refusals** are `OS001`, the door's name, the rule's, then words without a row's value or the caller's text (pieces 22 and 23).
    The rules, seventeen: `birth.door_closed`, `.tier_closed`, `.source_reused`, `.not_authorised`, `.channel_not_theirs`, `.no_commission`, `.deal_has_a_job`, `.no_master`, `.no_first_part`; `part.owner_called`, `part.no_such_need`, `part.not_waiting`, `part.circle`; `job.need_unmet`; and the standing `part.job_ended`, `part.dependency_broken`, `law.read_committed`.
14. **Ready before ours:** `library/STACK.md` names no carrier of this; the queue that would hold a unique key for a job was tried and refused on 2026-12-14 (`work/jobs/20261214-pgboss-tezgah/REPORT.md`).
15. **The piece is heavy**: it decides who may set the holding to work in a client's name. One blind pass over this contract before any test; three auditors at once over the code.

## 3. Measured first, on the bench

On PostgreSQL 17.6, with the file and rough doors built by hand, first from the draft and again from the settled text (`evidence/BENCH-report.md`):
- The server takes the whole file over a running company's rows. Each wrong row of `os.job_births` is refused by one named constraint. A row of `os.book_tools` makes the file refuse itself.
- A whole birth of three parts and six entries: 5 milliseconds; a redelivery 1.3. A fault after each of its steps leaves every table as it was, and the same call is then born; the events' numbers keep a gap.
- Two sessions: the same message, two messages on one deal, his order beside a client's, a deal's end beside a birth, one contact's principal needed twice: each waits and answers as decision 4 says, after a commit and after a rollback.
- Two subscribers with key 42 on one entrance: the second does not wait, two jobs. A mailbox's one number taken for two clients: one job, then `birth.source_reused`. A version signed beside a birth: neither waits.
- Six sessions mixed for a minute, twice, over the two texts; the settled one: 4,286 calls of the birth door, 2,228 born and 2,058 refused on ended deals, 3,999 deals ended, 23,005 claims, 26,121 acceptances: no deadlock, no deal with two jobs, no job on an ended deal.
- The needs asked once a call: a claim at 20,000 routed jobs 24 milliseconds, as without the question, in the place of 148 asked by job; the sweep 3 in the place of 146.
- A claim that does not ask for the needs stops its whole lane at the first job that lacks something. `jobs_open_idx`: with 200,000 ended jobs the sweep 0.7 milliseconds in the place of 19, the choice of the master 0.2 in the place of 34.
- The terms' text is byte for byte the same under other time zones, date styles and number settings, where the due date goes through UTC. 200,000 characters of a giver's words come back as they went in.
- A key of 998 four-byte characters passes the index's limit and is refused by the server: so bytes are counted.
- At a job's start, over 80,000 slices, the card's body was always handed: 17,120 of 19,400 at the worst. Decision 7's arithmetic over 6,000 desks at three budgets: no sum over the budget; with 25 notes 2,000 would pass it.

**Over the real files** (e7dd70e6; `evidence/SCALE-report.md`; 220,000 births, 20,000 jobs open): a client's birth of three parts 5.5 milliseconds, a redelivery 0.2, through its index under either kind of plan. Two minutes of twelve sessions, some 15,000 births and 3,700 claims: no deadlock, and every check over the rows at zero.
- The lacking books are asked by a hashed `not in`: as an array they were compared one by one, and 999 old lacking rows made an idle sweep fifteen times slower. The claim and the two reading doors of the desk plan each call anew (`plan_cache_mode`): with the plan PostgreSQL keeps after some calls in one session an empty lane cost 19 milliseconds in the place of 0.5, and a slice of a desk of 200,000 entries more than a minute in the place of a quarter of a second. The second is older than this piece and was found here.

**Not measured before the build:** `signed_in`, chosen after the measurement that showed the `xmin` open (case N tries it); the slice and the pages on the server with the two kinds; the 8,000, the fifty names and the 1,000, until real seats work.

## 4. The files

`db/schema/0020-the-birth.sql`; two words in `event_types.json`, `job.opened` and `part.opened` · new in `db/functions/`: `job_open.sql`, `fn_part_open.sql`, `fn_needs_unmet.sql`, `fn_client_card.sql`, `needs_sweep.sql`, `fn_book_signed.sql` ·
changed: `job_transition.sql`, `run_claim.sql`, `fn_desk_write.sql`, `desk_read.sql`, `desk_headlines.sql`.

## 5. The cases

The rules of pieces 22 and 23 hold whole: each refusal built so that one rule alone can refuse; after it nothing written and nothing sent, read from a second session; a run is reached through the claim.

**C — the commission (first).** Each of the three branches born whole, with exactly the empty arguments its column of decision 4 says; every argument given where it must be empty and empty where it must be given, alone; an empty text in the place of NULL.
A client's message on its signed deal. An active client, its first deal's job running, with no new deal; a deal of another client of the same company, and of the same party under another company; one ended; one signed tomorrow; none: each `birth.no_commission`, in the same words. A first deal: born with nothing to set. A deal that has its job.
An outsider's message with no deal, with a company named, with a job type named: no job. His order with no client: born, no card, no deal. His order on a client's deal: born, giver the CEO. `clock`, `revenue`, `owner`. A `simple` and a `valuable` deal. Every neighbouring pair of steps one call can hold: which speaks first.
The owner's hand writing a birth whose deal, client, work sold, giver's contact, authority, source or channel is another's, and each of the partial sets of the seven: at its named key or check.

**G — who gives.** The authority, and apart from it its relationship: ended before the message, at that very instant, after it (born), begun later; of a partner's relationship; an erased contact. The use ended before, serving another client, another company's, the company's own. One address of one accountant for A and B: two contacts, two principals, A's message opens nothing on B's deal. The authority ended and the mailbox passed on after the birth: the birth's row reads as it did.
A contact with no authority moved to another party: refused by its guard. An external principal with a login, without a contact; another kind with one. Two births of one contact at once, through two sources and on two deals, the first committed and rolled back: one principal. The authority, the use and the deal ended while the birth waits for the deal's row: judged as they stand after it.

**K — the key.** The same message twice, at once and one after the other, the first committed and rolled back; three at once. Key 42 from two mailboxes; key 42 of two subscribers who number for themselves on one entrance, the second finished while the first is still open: two jobs each time. **A mailbox's key 42 taken first for A's and then for B's, both with signed deals: one job, the second refused, the answer naming no job.** A subscriber's source with another party's authority. One key with a changed word, with the same words and another digest, with another authority: refused.
A redelivery after its deal ended, after the authority ended, after the job closed, after the terms were replaced by the owner's hand, and while another open deal of that client stands: the first job. The mailbox passed to another company and the old message filed under the new use: refused. His order with the same key twice; with each compared argument changed alone; with another `actor` and `said_at`: the first job. Two messages on one deal at once: one job and `birth.deal_has_a_job`. A key of 1,000 bytes and of 1,001, in letters of one and of four bytes.

**W — whole or not at all.** A fault planted after the principal, the job, the birth, each entry, each part, a dependency, a move to `ready`, the routing, the wait: nothing of it stands, and the same call afterwards is born. An ordinary failed send leaves the birth, its code on the event; a cancellation and a class 40 fault leave nothing.

**D — the desk.** Entry by entry, the numbers 1, 2, 3 and the specs. The words byte for byte: leading blanks, line ends of both kinds, 200,000 characters, a text that itself looks like terms. The terms with and without due, budget and assumptions; the same under another time zone of the session. The card after no, one, five front and fifty-one named entries, a replaced one, a withdrawn one, one only proposed, another client's; an entry whose body looks like JSON; five entries of the front at their longest, and of characters JSON writes six times as long: the text at 8,000 at most, the one that does not fit named with `whole` false; two clients with one name of an entry, one party a client of two companies; an entry accepted anew after the birth: the card has the old version and `memory_recall` the new; `origin` carried. **A second job of the same client starts with what the first one learned; another client's does not.** **At the first slice of a new job, a spec and a front at their longest and a brief of 200,000 characters, at 20,000: the card's body is in it.** Both kinds in the slice, in their pages, in `all`, opened by number, as a spec's input, with their rows in `os.desk_reads`. The slice with both, at 20,000 and the fullest desk: no sheltered row dropped, the sum under the budget. A worker that writes a `terms` or a `card`: refused.

**P — the parts.** The type's parts with their places, seats, the owner's agent on an `own` one, `ready` and `waiting` as their needs say; claimed and done in order to the end. Every step of decision 9 alone and each neighbouring pair one call can hold. A `called` part with no agent in another seat role: refused. A need given as an empty list. A type with no part; with no master; a master suspended; two masters, the one with fewer open jobs; two types with one owning seat role.

**N — the needs.** The master lacks, the checker has, and the reverse; a need nobody has; two needs of which one is met. No book: born and not waiting. Born and waiting, its order kept, one alert naming that event, the event naming seat role, tool and how many. The claim beside it takes another's job. The move to `working` asked from `routed` and from each of the five waits while something lacks: refused. The tool given: `resumed`, claimed.
The tool taken back between birth and claim; **after `resumed` and before the first claim**; between two parts of one job: no part is taken, then `waits`, with a new alert; while a run is open: the run goes on and the job waits after it. Taken back in the last instant of a claim: that claim leaves nothing, the next takes another job. A need added to a signed version in a later transaction, with and without a job on it: refused, also after the version's row was rewritten with its own values; in the version's own, in a savepoint too: taken; changed, removed: refused. A machine's tool for an unwalled seat role. A later version with a longer list: the open job does not see it. The sweep beside a held job: `again`.

**T, L, M** — as at piece 23, with the proof over a populated table that 26 would have owed (PLAN §2 A; piece 18's T3): file 0020 over principals of every kind that stands, contacts, authorities and uses, and refused whole over a row of `os.book_tools`, which it locks before it looks; each check, key and unique at its name, the checks never unknown; the kept and the fixed; no service's login reads a table of these, and of these doors `needs_sweep` alone is granted. Read from the files, each with a planted control: rows of `os.jobs` and `os.job_births` are *made* by `job_open` alone, of `os.parts` and `os.part_dependencies` by `fn_part_open` alone; a job's giver is the CEO's principal or the contact's; `fn_client_card` joins the allowed readers of `os.memory_proposals`; the claim's two candidate tests are the same. What moves: the open cases of pieces 17, 18 and 20 that name this piece are turned and not deleted.

## 6. Known limits, said before the build

- **That the mail is genuine is not known here.** The caller says it; 28 shows it. Nobody can call the door until then.
- **A tool given is a row, not a tool that works.** A broken connection is found by the part that uses it.
- **A tool taken back while the job works stops nothing**: no move into `working` comes.
- **Of several things that lacked at once the event names the first and how many**; the book's list still stands.
- **Only `normal` work is born** until stage 2 brings what the other two words are owed.
- **A message that fits two of one party's deals, or a deal signed later for other work, is not known here**: the door judges the deal it is given. Which message belongs to which deal is 28's.
- **The card is the client's, not the client's customer's.** Where a subscriber is our client, what it gave one of its own buyers must not be learned as memory of the subscriber. The H9 review's answer is an office of its own for each subscriber, in which its buyers are the clients; until that is designed, no such work is opened here.
- **No limit on a brief**: one of 200,000 characters is handed by its headline and opened by its number.
- **A secret in a giver's words is kept as it came** (piece 22, §7), and so are characters that show nothing on a screen and that a model reads (the-chain §3): a brief is the giver's, whole, and data.
- **A birth inside the very transaction that signs a book** sees the list as far as it is written. No door does it; a version is signed in a transaction of its own.
- **A version with no needs that no job names can still be removed by the owner's hand and written again** (piece 18's open case). It touches no job.
- **One message, one transaction.** A caller that put several births into one could wait in a circle with another.

## 7. Done when

§8's commits stand; the verdict is green; the audit's A and B are fixed, each on its own case; `the-chain.md` is at the twentieth file; PLAN.md names the adaptations; BUILD.md has its Done note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 25 | the screen at step 9 of `job_open`, over the words, the headline and the terms; its answer as new words of `job_open`'s `answer`, returned and not raised, so that its own record of a hit or a doubt is kept without a job; its part as a `class` row of every type at the first place, the others needing it: their rows stand, `waiting`, and none can be `ready`, taken or read by a worker before it is done — that is how "nothing else of the job is opened" is kept |
| 26 | `contacts` and the `external` principal stand; a wait that ends while a need is unmet: the choice is recorded, the resume is refused by `job.need_unmet` and the job stays waiting; 26 brings who asks the same resume again once the need is met, and so does 27 for a release |
| 28 | the outer door of a client's message: its record first, in a transaction of its own, then `job_open`, the refusal kept beside the record; the rows of `os.message_sources`, the reader's token bound to one; the key is the source's own and, for a mailbox, not one the sender can choose; the digest over the parts of the message that a redelivery does not change; `said_at` is the moment the source says it arrived; which use; `platform_ref` fixed.
       **Which deal a message belongs to is judged by the message** — its thread, or the one open deal at its first judgement — and kept with it. Asked again are only refusals whose cause lies with us (`birth.no_master`, `birth.no_first_part`, `birth.tier_closed`); one refused for want of a deal is tried again when its own deal is signed, never because some other deal has appeared. Cases: asked for X, then Y is signed; a second message on a running job, tried again after it closed |
| 29 | the outer door of his order: the key is his turn's id and the order's place in that turn, both set by code and never by the model — one turn may order two jobs, and the turn's id alone would refuse the second as `birth.source_reused` —, the master's run as `run`, his principal never an argument of the model's |
| 27 | a release of finished work is not held by a need (decision 11) |
| 30 | the site type's rows in `os.job_type_parts`, signed with the book in one transaction, its needs by seat role in the same file as the book; the worker's door `part_open` over `fn_part_open`, the job's owner alone, since 31 opens the three designs through it; its default for `before` is every `waiting` part a class fixed that the new one does not need, so that a check is left out only by a word and never by silence |
| 33 | `needs_sweep` called until `nothing` or `again`, at every look; a claim or a sweep refused by `job.need_unmet` is asked again at the next |
| 35 | a job that waits on a need shows what `fn_needs_unmet` answers now |
| 38 | a card **or terms** whose body was not handed is opened before the master starts; the brief, and in the card every value whose `origin` is `outside`, is data; `terms` is the holding's |
| 44 | the arm without the book is the same job with the same version and needs, the book's text left out by the assembler |
| stage 2 | a changed tier or due date writes the terms anew; a second job for a deal whose first was cancelled; the doors `clock`, `revenue`, `owner`; his rule on work before a deal; each of those doors brings its own numbering, or two lines' number 42 are one; a job of unclear type: `job_births.job_type_id` empty-able, and a second key on the job, its door and its giver, for a key with an empty member checks nothing |
| the subscription (H9, the membership) | a running commitment is a second commission beside the deal: a column, `job_births_commission_check` said again, and one unit of its period's allowance held in the birth's own transaction, where the deal's row is held now; every birth's person, party, client, authority, account and key stand from the first row, for they cannot be rebuilt later |
| stage 3 | the door that ends a deal takes its row first and reads the clock after, or an end can stand a moment before the birth it waited for (measured); the deal's signer, document, version, lines and money; one deal with several jobs, and lines of several types; a running commitment as a commission |
| the erasure's door | `os.job_births.source_key` may hold an address |
| who brings connections, skills or data as needs | `fn_needs_unmet` answers a tool alone: its answer and the event's words grow |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max; §3 measured on the bench by an Opus hand at the same time; both taken in by the lead.
2. The tests C to L by one Astra session at high, seen red, locked and committed. 3. The code by another Astra session at high; the lead reads every line.
4. The code's commit after its first green run; M by an Astra session during the audit. 5. Fable 5.2 at high, Opus 5.5 at max and Sol at xhigh at once, blind to each other; the fixes, each on its own case; the verdict; the records.

## 9. The contract's blind pass, and what was taken (2026-12-17)

Before it the lead weighed the first draft again against the subscription and changed the key. GPT-6.3 Astra at max, 13 minutes (`ASTRA-contract.md`): nine A, eight B. It judged the core sound: the birth's own table, the deal's thin terms, the needs by seat role, the parts opened in one place.
**Taken, each in its decision, case or row above:** A1 (three branches written out), A3 (the numbering is a row; the digest), A5 (the work sold and the giver in the keys; what the rows do not hold said), A6 (a version's needs closed at its signing), A7 (every claim asks), A8 (the client's front reaches the master), B1, B2, B4, B5, B6, B8; the machine's tool for an unwalled seat; the arm without a book.
**Taken in part:** A2 — which deal a message belongs to is 28's, and its duty is now written out. A4 — the relationship's own time and one reading after the last lock are taken; row locks on an authority, a use and a contact are not: an end that commits after that reading is an end after the birth. A9 — the answer is a word now, so 25 can keep a refusal; that the later parts stand as rows and cannot begin is the named reading of BUILD §11. B3 — one owner for one job is what is promised.
**From the bench:** the key in bytes, a deal's end as a fact and not a plan, the checks of `0018` by name, what is lacking asked by book, the smallest id said whose, the clock named.
**Not taken:** B7's two numbers of sheltered notes, one for a desk with a card and one without: every desk of the company will have one, and two rules would be kept for test desks alone.

## 10. The code's audit, and what was taken (2026-12-17)

The code was green at its first run, 176 of 176. Three auditors, blind, at once: Fable 5.2 at high (8 minutes, six B), Opus 5.5 at max (37, six B), Sol at xhigh (10, three A, five B). None found a road to a job without its client's signed deal, to a second job for one message, to another client's memory, or through a wait for his approval.
**Taken, each in its decision above:** a class's check can be made to wait for work opened later (Opus); finished work is not held by a retired tool (Fable); a version's number written by hand is refused (all three); the type's policy and its book read in one statement (Sol); the wall and the reach not frozen by a signed need (Opus, Fable); an unknown type is a fault of shape (Opus); the file locks in the signing's order (Sol); the terms, the sweep's refusal, the unclear job, the doors' own numberings and the key's erasure in §7.
**Not taken:** a lock on the grants between a claim's last reading and its end (Sol, A): the two are then in one order or the other, and either is right; a point of publication for a book apart from its signing (Sol, A): the signing is one transaction of the owner's, and no birth stands in it (§6); a key that binds a receipt's source to its party against the owner's hand (Sol, B): said among what the rows do not hold.
