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

## 1. What the piece leaves standing

- Four tables in one schema file, `0020`: `os.deals`, `os.job_births`, `os.job_type_parts`, `os.job_type_part_needs`; a principal that
  stands for someone outside; a need that names its seat role; two kinds of desk entry, `terms` and `card`; two words of the catalogue.
- One door granted to `os_engine`: `needs_sweep`. Four doors of doors granted to nobody: `job_open`, `fn_part_open`,
  `fn_job_lacks`, `fn_client_card`. One guard: `fn_book_used`.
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
   | `output`, `done`, `measure` | `text not null`: what is delivered, when it counts as done, how that is measured; each not blank, at most 1,000 characters (`deals_words_check`) |
   | `value_tier` | `text not null`, the job's three words (`deals_value_tier_check`) |
   | `due_at` | `timestamptz`, finite when given |
   | `signed_at` | `timestamptz not null`, finite |
   | `ends_at` | `timestamptz`, finite, after `signed_at` (`deals_times_check` holds the three) |

   Unique `deals_scope_key (id, company_id, client_id)`. `deals_fixed` holds every column, `ends_at` as an end; `deals_kept` before delete and truncate.
   - **Why the deal says what was sold [choice]:** stage 1's reception is a rule in code. A mail that says "here is our logo, please begin" holds no done
     criteria, and code can write none. What was agreed stands on the deal, so neither a mail nor a model can widen it.
   - A changed deal is another row (N.10: "the signed deal and its version"); its signer, its document, its lines and its money are stage 3's. No door writes a deal at stage 1: rows are the
     owner's, in the tests and in 30's and 31's data.
2. **Someone outside may be a principal now** (BUILD §11, piece 18, brought forward from 26). `os.principals.contact_id uuid`, unique, key
   `principals_contact_fkey` onto `os.contacts (id)`. `principals_stands_for_check` said again: `external` names a contact and no login, sign-in or agent;
   no other kind names a contact. `principals_fixed` said again with `contact_id`. Unique `principals_id_contact_key (id, contact_id)`.
   - **`contacts_fixed`** holds `id` and `party_id` from here on, not from 26: here a contact is first named by a row that lasts. `contact_authorities_contact_fkey`
     is said again ON DELETE RESTRICT.
   - One person who speaks for two parties is two contacts (`0010`), so two principals: what they ask for one is never the other's.
   - **A user of an outside front is the same thing** (PLAN §2 M): a contact with an authority, for one client, on the front's channel. A subscription's entrance needs no other kind of giver here.
   - The row is made by the birth that first needs it. It gives no right: `os.fn_actor()` never answers it.
3. **`os.job_births`: one row a job, what it was born on.** The job's row does not take these columns **[choice]**: three quarters of them are empty for the company's own
   work, and a row of their own can be kept whole. *Named adaptation* of piece 20's "arrives as an added column".

   | Column | Type and rule |
   |---|---|
   | `job_id` | `uuid`, the primary key |
   | `company_id`, `client_id`, `own` | as `os.memory_proposals` has them, `own` generated; keys `job_births_job_fkey (company_id, job_id)`, `job_births_job_own_fkey (job_id, own)`, `job_births_job_client_fkey (job_id, client_id)` |
   | `came_through`, `giver_id` | `not null`; key `job_births_given_fkey (job_id, came_through, giver_id)` onto a new unique `jobs_given_key (id, came_through, giver_id)` |
   | `deal_id` | `uuid`, unique `job_births_deal_key`; key `job_births_deal_fkey (deal_id, company_id, client_id)` onto `deals_scope_key`; given exactly where there is a client (`job_births_commission_check`) |
   | `use_id`, `channel_id` | `uuid`; keys `job_births_use_fkey (company_id, use_id)` onto `channel_uses_company_id_key`, `job_births_channel_fkey (use_id, channel_id)` onto a new unique `channel_uses_channel_key (id, channel_id)` |
   | `authority_id`, `contact_id`, `party_id` | `uuid`; keys `job_births_authority_fkey (authority_id, client_id)` onto `contact_authorities_id_relationship_key`, `job_births_contact_fkey (authority_id, contact_id, party_id)` onto a new unique `contact_authorities_person_key (id, contact_id, party_id)`, `job_births_giver_fkey (giver_id, contact_id)` onto `principals_id_contact_key` |
   | `source_key` | `text not null`, 1 to 998 characters, no control character (`job_births_source_check`) |
   | `said_at`, `born_at` | `timestamptz not null`, finite, `said_at` not after `born_at` (`job_births_times_check`) |

   - `use_id`, `channel_id`, `authority_id`, `contact_id`, `party_id` are given all five exactly where `came_through` is `client` (`job_births_outside_check`).
   - **`job_births_source_key`: unique `(came_through, channel_id, party_id, source_key)`, NULLS NOT DISTINCT.** A key is unique where its numbers are given, and an account is often shared: two
     subscribers send their own systems' order 42 through one entrance, and two jobs are right; one subscriber's double click is one. So the numbering is **the account and the party that speaks on it**. Nor can a stranger
     who repeats another's number have that order refused: he speaks for another party, or for none. **It is the account, not its use or a reader's token, and the party, not the client's relationship**: a renewed
     token changes nothing, and a mailbox that passes to another company keeps its old messages' births, for the same outsider is one party in the whole holding. A party with two systems that both count from one on one account has its systems named in the key, by 28.
   - **One deal, one job [choice]**, by the unique. A deal of several deliveries comes with its lines (stage 3); a second job for a deal whose first was cancelled or failed, with the controls (stage 2).
   - So the person, the party, the company, the client, the authority and the deal of a birth are read years later, whatever ended since. *It records; it permits nothing today.*
   - Kept whole: `os.fn_keep` before update, delete and truncate.

### The door

4. **`os.job_open(actor uuid, run uuid, came_through text, use uuid, authority uuid, company uuid, deal uuid, job_type uuid, source_key text,
   said_at timestamptz, headline text, words text, output text, done text, measure text, value_tier text, due_at timestamptz, budget text,
   assumptions text[])` returns one row: `job uuid`, `born boolean`** — false where this birth had already happened.
   **Granted to nobody**, like the law's doors and for their reason (piece 20, decision 14): that a mail really came, and that he really spoke, is
   shown by a row of 28 and 29, whose outer doors call this one and answer for `actor`, `came_through`, `authority` and `said_at`. A grant now would be a login's bare word that a client asked.

   | | By a client's message | By his order, a client's work | By his order, the company's own |
   |---|---|---|---|
   | `came_through` | `client` | `ceo` | `ceo` |
   | `use`, `authority` | both | empty | empty |
   | `deal` | given, or empty (step 6) | given | empty |
   | `company`, `job_type`, `output`, `done`, `measure`, `value_tier` | empty: the deal's | empty: the deal's | given |
   | `due_at` | empty: the deal's | empty: the deal's | given or empty |

   `budget`, what the holding expects it to cost, is empty or 1 to 200 characters in any case; `assumptions`, what was taken for granted, empty or 1 to 20 lines of 1 to 300. The rest is always given.
   In this order:
   1. the shape by the table above: `22023`; the isolation, `law.read_committed`; `said_at` later than the server's clock, `22023`; `birth.door_closed` for `clock`, `revenue`
      and `owner`: their producers do not stand yet (stage 2 to 4), and a closed door is a default and not a decision of his;
   2. **the giver's row, `for no key update`**: the authority's party, or the CEO's principal for his orders; a use or an authority no row holds, `22023`. So two calls with one source and one key meet here, and so do two births that first need one contact's principal,
      while two clients on one entrance never wait for each other;
   3. **the same birth again**: a row of `os.job_births` with this account, party and key. Where what the source said is the same — the use, the authority, the headline and the words; for his orders also
      the deal, and every other word given — its job is answered with `born` false, and nothing is written or sent. Else `birth.source_reused`, which says nothing of the job that stands.
      **The deal is not compared for a client's message**: our own rule finds it, and at a redelivery finds none, or a later one. `actor`, `run` and `said_at` are ours too and are not compared.
      Who may be *told* the answer today is asked by the door that tells it;
   4. `birth.not_authorised`: the authority was not in force at `said_at`, its relationship is no client's, or its contact's data has been erased;
   5. `birth.channel_not_theirs`: the use was not in force at `said_at`, belongs to another company than the authority's, or serves another client of it. A use for the company's own work may carry any of its clients' mail;
   6. `birth.no_commission`: no deal is named, or the one named is no row, is another client's, is signed later than now, or has ended. One answer for all, and the deal's row is held `for no key update` when there is one.
      **There is no state to ask for**: an active client without a new deal is refused here, and a first deal opens a job with nothing to set;
   7. `birth.deal_has_a_job`;
   8. `birth.no_master`: no active agent with a principal sits in the type's owning seat role; `birth.no_first_part`: the type has none;
   9. *here 25 puts the halal screen, before anything is written*;
   10. the birth, in the order of decision 5.

   An outsider's message that names no client's deal is refused at 6 and never becomes the company's own work: no shape of the call says so, and `jobs_inside_door_check` stands behind it.
   **A refusal raises and keeps nothing.** That the message stays, with its key and the refusal, is its own record's (28).
5. **What is written, in one transaction:** the contact's principal where it has none; the job, `received`, `priority` 0, its giver the contact's principal or the CEO's, its type the deal's or the
   one named, its book the type's highest version or none; the birth's row; the event `job.opened`; the desk's first entries (decision 7); the first parts (decision 8);
   `job_transition` to `routed`; and where a need is unmet, to `waiting` on `need` (decision 10). A fault at any point leaves nothing of it.
   - **The master**: of the active agents with a principal in the owning seat role, the one who owns the fewest jobs not ended, then the smallest id. Two types with one owning seat role
     have one master where the office has one, as PLAN §4 means it; where there are two, the work is shared.
   - `job.opened` names the actor, the job and the run, its payload `through`, and `look` only where the send failed: **a birth is said on the company's topic** (`os.fn_look`, before the event, its failure's code kept
     there), besides the job's own topic, which `os.fn_event` uses.
6. **The order of locks:** the party's or the CEO's principal, the deal's, then the new job's, which nobody else knows. No other door takes the first two.

### What the desk begins with

7. **Two new kinds of entry**, written like the brief with no run, and by the birth alone. One of each at most: `desk_entries_one_terms_idx`, `desk_entries_one_card_idx`.
   - **1, `brief`: the giver's words and nothing else**, not trimmed, not cut, its headline the caller's. So what is from outside and what the holding added are told apart by the entry's kind,
     and 38 marks a whole entry as data and never searches inside one. *Named adaptation* of BUILD §6, which puts all of it in one entry.
   - **2, `terms`: what the holding holds itself to.** Its body is the text of a JSON object with these names in this order: `output`, `done`, `measure`, `value`, `due` (UTC, `YYYY-MM-DD"T"HH24:MI:SS"Z"`, or null), `budget` (or null),
     `assumptions` (a list, empty where none is named). The headline: `What is owed, and when it is done`. The job's own columns carry the tier and the due date too, written by the same call from the same values; a door that changes one later writes the other (stage 2).
   - **3, `card`: what is remembered of the client**, for every job of a client, also where nothing is. `os.fn_client_card(company uuid, client uuid)` returns `headline` and `body`, and is
     the one new reader of memory: it stands on `os.fn_memory_in_force` and takes the words by the proposal's id. The headline: `Kept of this client: <n>`. The body, empty where `n` is 0, is the text of a JSON object: `front`, the kinds of the front in the order
     of decision 1 of piece 23, each with `kind`, `version`, `origin`, `headline`, `body`; `names`, the others by `kind`, then `key`, byte by byte, fifty at most, each with `kind`, `key`, `version`; `more`, how many names it left out.
     A worker opens one of them with `memory_recall`. It is the copy of that moment; a job with no client has none.
   - **Why JSON [choice]:** an outsider's sentence kept in memory could hold a line that looks like the next entry. Inside a quoted value it cannot.
   - `fn_desk_write` takes the two kinds without a limit of its own: their one writer keeps them short. `desk_write` refuses both, as it refuses a brief. A worker that replaces neither can do no harm to them.
   - **In the slice** `terms` comes after `brief`, `card` after `plan`; both are sheltered and both are sections of `desk_headlines`. Where a job has none, nothing is said: no job is born without its terms, nor a client's without its card.
     **The sheltered notes of checks become twenty-three [choice]**, so the rows are 69 as before (a spec, a brief, terms, forty decisions, a plan, a card, a handover, twenty-three notes) and decision 11 of piece 22, its floor of 20,000 and its 600 stand.

### The first parts

8. **`os.job_type_parts`: what a job of this type begins with**, his policy like the menu, seeded by the piece that brings the type. `job_type_id`, `place` (1 to 20) the primary key; `kind`, `origin` (`own` or `class`), `rule`, `mandatory`, `lane`, `cap`
   under the same rules as `os.parts`; `seat_role_id`, empty exactly for `own`, which is the master's; `headline` and `body`, the part's spec, in form and length as the desk wants a spec (`job_type_parts_spec_check`).
   `os.job_type_part_needs (job_type_id, place, needs_place)`, the primary key, two keys onto the first, and `needs_place < place`: so it has a first part and no circle.
   - **Why rows and not an argument [choice]:** the checks a class fixes must not hang on a caller who may forget one. Patterns (stage 2) choose among such rows by value and door. A change touches no job already born: its parts are its own.
9. **`os.fn_part_open(job uuid, actor uuid, run uuid, kind text, origin text, reason text, rule text, mandatory boolean, lane text, seat_role uuid, agent uuid, cap integer, needs uuid[])` returns the part's id.** The one place
   that writes `os.parts` and `os.part_dependencies`. It takes the job's row; then, in this order:
   - the shape, `22023`: what `os.parts`' checks ask, asked first; an `own` part names no seat role and no agent; a need named twice or empty;
   - `part.job_ended`;
   - an `own` part gets its owner's seat role and agent; **`part.owner_called`**: a `called` part names the owner's agent, or names nobody in the owner's seat role — the claim would hand it to its own caller;
   - `part.no_such_need`: a need is no part of this job; `part.dependency_broken`: one is `failed` or `blocked`;
   - the part, `waiting`, `attempts` 0; its dependencies; the event `part.opened` with `kind` and `origin`; and where nothing it needs is open, `part_transition` to `ready`.
   Dependencies are written only here, at the part's own opening and onto parts that already stand: **no circle can be closed**, and no part that works is given a new need.
   The spec is the caller's to write after it. At a birth every part of the type is opened in the order of `place`, its spec written by `fn_desk_write`, each under a request of its own, a new uuid: a repeated birth is known by its source before any of this.

### The needs

10. **A need names who needs it.** `os.book_tools` gains `seat_role_id uuid not null`, key `book_tools_seat_role_fkey`, and its primary key becomes `(book_id, seat_role_id, tool_id)`; the file refuses itself where a row stands.
    `os.fn_job_lacks(job uuid)` answers `seat_role uuid, tool uuid`: each need of the job's pinned book that `os.seat_role_tools` does not give to that seat role. A job without a book lacks nothing.
    - *Decided with the two seats:* a master without the check tool beside a checker that holds it starts, where the book says the checker needs it, and waits, where it says the master does. "Somebody has it" would let exactly the seat that lacks it begin.
    - **A version's needs are closed by its first job.** `book_tools_kept` refuses a change and a removal; `book_tools_used`, `os.fn_book_used()` before insert of each row, takes the book's row `for update` and refuses (`23001`) once a job pins it. A birth's key holds that row, so the two cannot pass each other. A changed list is a new version, and an open job checked again sees its own.
11. **The check runs at every move into `working`.** `job_transition`: to `working`, from `routed` and from any wait, `job.need_unmet` where the job lacks something, after `job.no_such_move`. To `waiting` on `need` it raises the event's alert; every other move raises none, as before.
    `run_claim`: a `routed` job that lacks something is no candidate, before the lock and after it, so it holds up nobody else's. A job already `working` is not asked again: it moves nowhere.
    **What is missing is named by reading `fn_job_lacks`** (35), not copied: the need is fixed with the book, and the moment a tool is given the answer is right.
12. **`os.needs_sweep()` returns `answer text, job uuid`**, granted to `os_engine`: one job a call. A job that waits on `need` and lacks nothing goes to `working`, `resumed`; a `routed` one that lacks something, its tool taken back between its birth and its claim, goes to `waiting`, `waits`, with its alert. None such: `nothing`; only such as another session holds: `again`.
    It skips a held row, and reads anew once it holds one. It is asked at every look, idle or not, so it must not read the jobs that have ended: `jobs_open_idx (owner_id, status)` over the statuses that are no end, which also serves the choice of the master. The actor is the service's principal; without one `42501`. It asks no engine's life **[choice]**: what it does is true whoever notices it.

### The rest

13. **Keys are ON DELETE RESTRICT; every check is true or false and never unknown; refusals** are `OS001`, the door's name, the rule's, then words without a row's value or the caller's text (pieces 22 and 23).
    The rules, fourteen: `birth.door_closed`, `.source_reused`, `.not_authorised`, `.channel_not_theirs`, `.no_commission`, `.deal_has_a_job`, `.no_master`, `.no_first_part`; `part.owner_called`, `part.no_such_need`; `job.need_unmet`; and the standing `part.job_ended`, `part.dependency_broken`, `law.read_committed`.
14. **Ready before ours:** `library/STACK.md` names no carrier of this; the queue that would hold a unique key for a job was tried and refused on 2026-12-14 (`work/jobs/20261214-pgboss-tezgah/REPORT.md`).
15. **The piece is heavy**: it decides who may set the holding to work in a client's name. One blind pass over this contract before any test; three auditors at once over the code.

## 3. Measured first, on the bench

To be filled from `evidence/BENCH-report.md` before the tests.

## 4. The files

`db/schema/0020-the-birth.sql`; two words in `event_types.json`, `job.opened` and `part.opened` · new in `db/functions/`: `job_open.sql`, `fn_part_open.sql`, `fn_job_lacks.sql`, `fn_client_card.sql`, `needs_sweep.sql`, `fn_book_used.sql` ·
changed: `job_transition.sql`, `run_claim.sql`, `fn_desk_write.sql`, `desk_read.sql`, `desk_headlines.sql`.

## 5. The cases

The rules of pieces 22 and 23 hold whole: each refusal built so that one rule alone can refuse; after it nothing written and nothing sent, read from a second session; a run is reached through the claim.

**C — the commission (first).** A client's message on its signed deal: born. An active client, its first deal's job running, with no new deal; a deal of another client of the same company, and of the same party under another company; one ended; one signed tomorrow; none: each `birth.no_commission`, in the same words.
A first deal: born with nothing to set. A deal that has its job. An outsider's message with no deal, with a company named, with a job type named: no job. His order with no client: born, no card, no deal. His order on a client's deal: born, giver the CEO. `clock`, `revenue`, `owner`. The owner's hand writing a birth whose deal, client, giver, authority or channel is another's: each at its named key or check.

**G — who gives.** The authority ended before the message, after it, not begun; of a partner's relationship; an erased contact. The use ended before, serving another client, another company's, the company's own. One address of one accountant for A and B: two contacts, two principals, A's message opens nothing on B's deal. The authority ended and the mailbox passed on after the birth: the birth's row reads as it did. A contact moved to another party: refused. An external principal with a login, without a contact; another kind with one. Two births of one contact at once, through two channels and on two deals: two jobs, one principal.

**K — the key.** The same message twice, at once and one after the other, the first committed and rolled back; three at once. Key 42 from two mailboxes; key 42 of two clients through one entrance, one after the other and at once, neither waiting for the other: two jobs each time. Two employees of one client with one key and the same words: refused, for the authority differs. The same outsider's old message under another company of the holding, where it has a signed deal too: refused. One key with one changed word, another headline, another authority: refused, the answer naming no job. A redelivery after its deal ended, after the authority ended, after the job closed, and while another open deal of that client stands: the first job. His order with the same key twice; with each word changed alone. Two messages on one deal at once: one job and `birth.deal_has_a_job`.

**W — whole or not at all.** A fault planted after each step of decision 5: no job, birth, principal, entry, part, event or alert, and the same call afterwards is born. A failed send leaves the birth, its code on the event.

**D — the desk.** Entry by entry, the numbers 1, 2, 3 and the specs. The words byte for byte: leading blanks, line ends of both kinds, 200,000 characters, a text that itself looks like terms. The terms with and without due, budget and assumptions; the same under another time zone of the session. The card after no, one, five front and fifty-one named entries, a replaced one, a withdrawn one, one only proposed, another client's; an entry whose body looks like JSON; `origin` carried. **A second job of the same client starts with what the first one learned; another client's does not.** The slice with both, at 20,000 and the fullest desk: no sheltered row dropped, the sum under the budget. A worker that writes a `terms` or a `card`: refused.

**P — the parts.** The type's parts with their places, seats, the owner's agent on an `own` one, `ready` and `waiting` as their needs say; claimed and done in order to the end. Every step of decision 9 alone and each neighbouring pair one call can hold. A type with no part; with no master; a master suspended; two masters, the one with fewer open jobs; two types with one owning seat role.

**N — the needs.** The master lacks, the checker has, and the reverse; a need nobody has; two needs of which one is met; no book. Born and waiting, its order kept, one alert naming that event. The claim beside it takes another's job. The move to `working` asked from `routed` and from each of the five waits while something lacks: refused. The tool given: `resumed`, claimed. The tool taken back between birth and claim: `waits`. A later version with a longer list: the open job does not see it. A need added to a version a job pins; beside a birth, in both orders, committed and rolled back. The sweep beside a held job: `again`.

**T, L, M** — as at piece 23: each check, key and unique at its name, the checks never unknown; the kept and the fixed; no service's login reads a table of these, and of these doors `needs_sweep` alone is granted. Read from the files, each with a planted control: `os.jobs` and `os.job_births` are written by `job_open` alone; `os.parts`' and `os.part_dependencies`' rows by `fn_part_open` alone; `fn_client_card` joins the allowed readers of `os.memory_proposals`; the claim's two candidate tests are the same. What moves: the open cases of pieces 17, 18 and 20 that name this piece are turned and not deleted.

## 6. Known limits, said before the build

- **That the mail is genuine is not known here.** The caller says it; 28 shows it. Nobody can call the door until then.
- **A tool given is a row, not a tool that works.** A broken connection is found by the part that uses it.
- **A tool taken back while the job works stops nothing**: no move into `working` comes.
- **What lacked is not kept after it is met**: the event says that a need was waited for, and its book's list still stands.
- **The three words of the value tier are kept and not yet obeyed**: two plans for a valuable job are stage 2's rules.
- **The card is the client's, not the client's customer's.** Where a subscriber is our client, what it gave one of its own buyers must not be learned as memory of the subscriber. The H9 review's answer is an office of its own for each subscriber, in which its buyers are the clients; until that is designed, no such work is opened here.
- **No limit on a brief**: one of 200,000 characters is handed by its headline and opened by its number.
- **A secret in a giver's words is kept as it came** (piece 22, §7).

## 7. Done when

§8's commits stand; the verdict is green; the audit's A and B are fixed, each on its own case; `the-chain.md` is at the twentieth file; PLAN.md names the adaptations; BUILD.md has its Done note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 25 | the screen at step 9 of `job_open`, over the words, the headline and the terms; its part as a `class` row of every type in `os.job_type_parts`, at the first place, the others needing it |
| 26 | `contacts` and the `external` principal stand; a wait that ends while a need is unmet: the choice is recorded and the job stays waiting until the same resume is asked again |
| 28 | the outer door of a client's message: its record first, then `job_open` in a transaction of its own, the refusal kept beside the record; `said_at` is the moment the source says it arrived, never one the sender wrote; the key is the source's own, and where one party has several systems on one account their name is in it; a message is judged once, and what was found of it stands at a redelivery; a refusal whose cause can pass (`birth.no_master`, `birth.no_first_part`, `birth.no_commission`) is asked again; which use and which one open deal without a job; more than one: nothing is opened. `channels.platform` and `platform_ref` fixed |
| 29 | the outer door of his order: his turn's id as the key, the master's run as `run`, his principal never an argument of the model's |
| 30 | the site type's rows in `os.job_type_parts`, its needs by seat role in the same file as the book; the worker's door `part_open` over `fn_part_open`, the job's owner alone, since 31 opens the three designs through it |
| 33 | `needs_sweep` called until `nothing`, at every look |
| 35 | a job that waits on a need shows what `fn_job_lacks` answers now |
| 38 | the brief, and in the card every value whose `origin` is `outside`, is data; `terms` is the holding's |
| 44 | the arm without a book: the type with no version, or an argument this door does not have |
| stage 2 | a changed tier or due date writes the terms anew; a second job for a deal whose first was cancelled; the doors `clock`, `revenue`, `owner`; his rule on work before a deal |
| the subscription (H9, the membership) | a running commitment is a second commission beside the deal: a column, `job_births_commission_check` said again, and one unit of its period's allowance held in the birth's own transaction, where the deal's row is held now; every birth's person, party, client, authority, account and key stand from the first row, for they cannot be rebuilt later |
| stage 3 | the deal's signer, document, version, lines and money; one deal with several jobs; a running commitment as a commission |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max; §3 measured on the bench by an Opus hand at the same time; both taken in by the lead.
2. The tests C to L by one Astra session at high, seen red, locked and committed. 3. The code by another Astra session at high; the lead reads every line.
4. The code's commit after its first green run; M by an Astra session during the audit. 5. Fable 5.2 at high, Opus 5.5 at max and Sol at xhigh at once, blind to each other; the fixes, each on its own case; the verdict; the records.
