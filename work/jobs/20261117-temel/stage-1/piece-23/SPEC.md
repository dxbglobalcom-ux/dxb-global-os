# B85 — stage 1, piece 23: memory's door and the plain store

**What stands when it closes:** what a job learned of its client, or of the company it was done for, outlives the job.
The job's master proposes it, the CEO accepts or refuses it, and only what he accepted is ever handed to a worker. A
later job for the same client finds it by its exact name. A job for another client, or for the company itself, cannot
ask for it. A text that looks like a secret is refused. Nothing of it is on his screen yet (35), no job's birth reads it yet
(24), and no model calls it yet (39): the actors are the tests'.
**Which command proves it:** `pnpm foundation:verify --all --rev <the code's commit>` prints `LOCKS_GREEN pieces=21`,
the new lock `piece-23` among them.

Written 2026-12-16 by the lead (Fable 5.2 at high) from PLAN.md §2 A, §2 C, §2 I, §3, BUILD.md §6 (23) and §11, piece 22's
SPEC §8 and B87's row. **This contract holds no code.** A sentence marked **[choice]** decides what no source decides;
its reason stands beside it.

## 1. What the piece leaves standing

- One vocabulary, `os.memory_kinds`, and four tables — `os.memory_proposals`, `os.memory_decisions`, `os.memory_entries`,
  `os.memory_reads` — in one schema file, `0019`; three words of the event catalogue.
- Two doors granted to `os_engine`: `memory_propose`, `memory_recall`. One granted to `authenticated`: `memory_decide`.
  Three doors of doors granted to nobody: `fn_memory_last`, `fn_memory_in_force`, `fn_looks_secret`.

Not here, each named with its piece in §7: the client's card at a job's birth (24), the list of what waits for him (35), the
tools a seat calls (39), Hamza as the one who accepts, the note files, search by meaning and the V2 stores (stage 3, B87),
any grant from one scope to another, the erasure of a person's data.

## 2. What is decided here [the lead], with the reason

### What may be remembered

1. **`os.memory_kinds` is the fixed table that says what may enter and where it goes.** A vocabulary (the-chain §3), its
   file `db/reference/memory_kinds.json`. Columns: `slug text` the primary key, in the form of `relationship_kinds`' slug;
   `about text not null`, `client` or `company` (`memory_kinds_about_check`); `front boolean not null`, whether it belongs
   to the short front of a client's card, true only where `about` is `client` (`memory_kinds_front_check`); `store text not
   null`, today only `plain` (`memory_kinds_store_check`). Unique `memory_kinds_about_key (slug, about, front)`.

   | `slug` | `about` | `front` | What |
   |---|---|---|---|
   | `client-identity` | client | true | who the client is |
   | `client-brand` | client | true | its brand |
   | `client-language` | client | true | its language |
   | `client-likes` | client | true | what it liked |
   | `client-dislikes` | client | true | what it does not want |
   | `client-material` | client | false | where its logo, approved work or correspondence lies |
   | `client-fact` | client | false | anything else that lasts and is true of it |
   | `company-fact` | company | false | what lasts and is true of the company itself |

   - **A kind of the front has one name, `main`, and a body of at most 1,000 characters [choice]**: so the front of a card is five
     entries at most, whatever was learned, and what is new is brought together with what stood. Others take any name and 4,000.
   - The five of the front are his yes of 2026-12-07 (PLAN §3). **There is no kind for a personal request of his, and none
     for a lesson of the craft**, which goes to the job type's book (PLAN §3). A word outside the table has nowhere to enter.

### Proposing

2. **`os.memory_proposals`: everything that was ever offered, with its words.** No column has a default, the generated
   ones apart.

   | Column | Type and rule |
   |---|---|
   | `id` | `uuid`, the primary key, made by the door |
   | `job_id`, `part_id`, `run_id` | `uuid not null`: the run that proposed; key `memory_proposals_run_fkey` onto the triple of `os.runs` |
   | `request_id` | `uuid not null`; unique `memory_proposals_request_key (job_id, request_id)` |
   | `proposed_by` | `uuid not null`, key `memory_proposals_actor_fkey` onto `os.principals (id)` |
   | `company_id` | `uuid not null`; key `memory_proposals_job_fkey (company_id, job_id)` onto `os.jobs (company_id, id)` |
   | `client_id` | `uuid`; key `memory_proposals_job_client_fkey (job_id, client_id)` onto `os.jobs (id, client_id)` |
   | `own` | generated, `client_id is null`; key `memory_proposals_job_own_fkey (job_id, own)` onto `os.jobs (id, own)` |
   | `about` | generated: `company` where `client_id` is null, else `client` |
   | `kind`, `front` | `text not null`, `boolean not null`; key `memory_proposals_kind_fkey (kind, about, front)` onto `os.memory_kinds (slug, about, front)`; where `front` is true the `key` is `main` and the body at most 1,000 characters (`memory_proposals_front_check`) — for the owner of the tables too |
   | `key` | `text not null`, the exact name under its kind: 1 to 64 characters, `a-z`, digits and single hyphens between them (`memory_proposals_key_check`) |
   | `base` | `integer not null`, 0 or above (`memory_proposals_base_check`): the last version accepted under this name when it was proposed, **a withdrawing one counted**; 0 where the name never was. The door writes it, no caller |
   | `replaces` | `integer not null`, 0 or `base` (`memory_proposals_replaces_check`): the version the proposer was shown in force, as the call said it. The same request asked again is compared with it, and no history is walked |
   | `withdraws` | `boolean not null`: what stands under this name is no longer true and nothing takes its place; only with a `base` above 0 (`memory_proposals_withdraws_check`) |
   | `headline` | `text not null`, one line, in form as piece 22's decision 1 says it (`memory_proposals_headline_check`). **None of the characters U+E0000 to U+E007F anywhere**, in a headline, a body or a reason: they show nothing on a screen and a model reads them; they cost three regions' flags |
   | `body` | `text`, not blank when given, at most 4,000 characters **[choice]**; empty where it withdraws (`memory_proposals_body_check`) |
   | `origin` | `text not null`, `inside` or `outside` (`memory_proposals_origin_check`): whether the words rest on a client's mail, the web or a video |
   | `evidence` | `integer not null`: the entry of this job's desk it rests on; key `memory_proposals_evidence_fkey (job_id, evidence)` onto `os.desk_entries (job_id, number)` |
   | `proposed_at` | `timestamptz not null`, finite (`memory_proposals_time_check`) |
   | `scope_id` | generated, `coalesce(client_id, company_id)`: whose memory, never empty. The kind says which of the two it is |

   - **The client is never an argument. It is the job's**, and the three keys onto `os.jobs` hold that for the owner of the
     tables too. So a lesson of one client cannot be offered for another's card: there is no word for it. *Named adaptation*
     of BUILD §6's case, as piece 22's was.
   - **The kind must fit the job**: a client's job proposes only of its client, a job with no client only of its company.
     What a client's job learned about the company goes to the job's owner's desk and, from there, to him.
   - The words stand **once**, here. The store names the proposal and copies nothing: two copies would one day differ, and an
     erasure would have to find both.
3. **`os.memory_propose(run uuid, request uuid, kind text, key text, replaces integer, withdraws boolean, headline text,
   body text, origin text, evidence integer)` returns the proposal's id.** `replaces` is the version the proposer was shown in
   force, 0 where nothing is in force — also after a withdrawal, so a name can be taken again by one who was never told its
   history. In this order:
   1. the call's shape, from the arguments alone, the 4,000 among it: `22023`;
   2. READ COMMITTED, else `law.read_committed`; who calls, else `42501`;
   3. the run's job and opener, read without a lock: no such run `22023`, another service's `run.not_yours`;
   4. the job's row, `for no key update`, then `fn_run_may_act`, its refusals in this door's name;
   5. `memory.not_the_owner`: only the job's owner, in an agent's run of a part that is neither a check nor a walk — the
      rule of `desk_write` for a plan;
   6. the same request again: every argument and the run the same, an empty body equal to an empty one — the same id, nothing
      written; anything else, `memory.request_reused`;
   7. `memory.no_such_kind`: the kind is not in the table, or is not for a job of this sort. One answer for both, and it
      says which sort of job this is; then `memory.front_is_short`: a kind of the front under another name than `main`, or
      with a longer body than 1,000;
   8. `memory.looks_secret`: `fn_looks_secret` over the key, the headline and the body, each alone, in this order;
   9. `memory.no_such_evidence`: this desk has no such entry; then `memory.evidence_not_in_force`: it has been replaced or
      closes a line (piece 22, decision 3);
   10. `memory.moved_on`: `replaces` is not the version in force. To withdraw what does not stand is this refusal too;
   11. `memory.too_many_waiting`: twenty proposals of this job are undecided **[choice]** — so one job cannot bury him.
       He clears them, the stale ones by refusing;
   12. the row, and the event `memory.proposed`.

   What a run has learned it proposes while its job is open: after the end every door refuses it (piece 22, §8). Two open
   proposals may stand under one name: which is right is the acceptance's to say.
4. **`os.fn_looks_secret(words text)` returns boolean.** An empty argument is false. True where the text holds one of these,
   anywhere; *word start* means the beginning, or after a character that is no letter, digit, `_` or `-` — in 5 and 6 those two
   may stand before the word, as in `db_password=` —; nothing but the fourth's
   scheme, the fifth's and the sixth's words is read without regard to case:

   | | Form |
   |---|---|
   | 1 | `-----BEGIN `, at most 40 capitals, digits and spaces, `PRIVATE KEY` |
   | 2 | at a word start `sk-`, `sb_secret_`, `sk_live_`, `sk_test_`, `rk_live_`, `ghp_`, `gho_`, `ghs_`, `github_pat_`, `glpat-`, `xoxb-`, `xoxp-`, `AIza`, `whsec_`, then 16 or more of `A-Z a-z 0-9 _ -`; or `AKIA` and 16 of `A-Z 0-9` |
   | 3 | at a word start `eyJ` and 8 or more of `A-Z a-z 0-9 _ -`, a dot, 8 or more of them, a dot, 8 or more of them |
   | 4 | a scheme and `://`, then none or more characters other than white space, `/`, `:` and `@`, a `:`, one or more characters other than white space, `/` and `@`, an `@`: a password alone is caught too |
   | 5 | at a word start `password`, `passwd`, `pwd`, `passwort`, `kennwort`, `contraseña`, `mot de passe`, `senha`, `пароль`, `كلمة المرور`, `parola` or `şifre`, then at most 6 letters (an ending), one of `"`, `'`, `”`, `’` or none, blanks or none, `:` or `=`, blanks or none, 6 or more characters that are no white space |
   | 6 | at a word start `secret`, `secret key`, `access key`, `api key`, `access token` or `auth token` — between two words a blank, `_`, `-` or nothing —, then as in 5, and the value holds a digit |
   | 7 | in a longest run of digits with single blanks or hyphens between them, not after a `+`: a stretch of it that begins and ends where the run or one of its groups does, of 13 to 19 digits, the first 2 to 6 or 9, that passes the card checksum — so a card with its expiry or code behind it is caught |

   *Letters* here are `A-Z a-z` and `ç Ç ğ Ğ ı İ ö Ö ş Ş ü Ü`, written out: the server's own classes know the first alone (measured); a
   letter of another alphabet counts as a word start. *White space* is U+0009 to U+000D, U+0020 and U+00A0; a *blank* is U+0009, U+0020 or U+00A0.
   In 5 the words of other alphabets are read in both cases, spelled out; `ş` is also `Ş`, and `i` also `İ`, `I` and `ı`, spelled out and left to no server's setting. "Color token: yellow" and "the
   secret: an old recipe" pass; "password: minimum eight" is refused, and the master words it otherwise: a wrong refusal
   costs a sentence, a wrong passing is kept for good.
   - **A label in one argument and its value in the next**: where the key (its hyphens read as blanks) or the headline ends in a word of 5 or 6, with or without
     its ending, and the body's first word is a value as 5 or 6 says, the proposal is refused, the body named. So "The client's password" over "Requested in May" is refused too, and is worded otherwise. The door asks it, with
     `fn_looks_secret` over the label, a `:` and that first word.
   - **It is a net and not a proof** (§6). A refusal names the argument and never repeats a character of it.

### Accepting

5. **`os.memory_decisions`: one answer to one proposal.** `proposal_id uuid` the primary key; `proposed_by uuid not null`,
   the two a key `memory_decisions_proposal_fkey` onto the unique `memory_proposals_proposer_key (id, proposed_by)`;
   `accepted boolean not null`; `decided_by uuid not null`, key `memory_decisions_actor_fkey` onto `os.principals (id)`;
   `reason text`, one line in form, at most 300 characters, always given where it is refused, if he likes where it is accepted (`memory_decisions_reason_check`);
   `decided_at timestamptz not null`, finite. Unique `memory_decisions_accepted_key (proposal_id, accepted)`.
   **Nobody accepts what they proposed**: `memory_decisions_other_check`, `decided_by <> proposed_by` — for the owner of
   the tables too. No door reaches it today, for an agent proposes and a human answers; it stands for the day an agent accepts.
   **An acceptance never stands without its entry**: generated `entry_id`, the proposal's id where it is accepted and else
   empty, key `memory_decisions_entry_fkey` onto `os.memory_entries (proposal_id)`, deferrable, initially deferred.
6. **`os.memory_entries` is the plain store: what was accepted, and nothing else.** `proposal_id uuid` the primary key;
   `accepted boolean not null`, always true (`memory_entries_accepted_check`), the two a key `memory_entries_decision_fkey`
   onto `memory_decisions_accepted_key`; `company_id uuid not null`; `client_id uuid`; `scope_id` generated as the proposal's;
   `kind text not null`; `key text not null`; `base integer not null`; `version integer not null`, always `base` + 1
   (`memory_entries_version_check`); `before` generated, `nullif(base, 0)`. Keys: `memory_entries_place_fkey (proposal_id, company_id,
   scope_id, kind, key, base)` onto the unique `memory_proposals_place_key` — with the kind, which is a client's or a
   company's, the scope says the client too, and no member can be empty; `memory_entries_client_fkey (proposal_id, client_id)` onto
   `memory_proposals_client_key`; `memory_entries_before_fkey (scope_id, kind, key, before)` onto the unique
   `memory_entries_version_key (scope_id, kind, key, version)`.
   - The two uniques on the proposals, in this order: `memory_proposals_place_key (id, company_id, scope_id, kind, key, base)`,
     `memory_proposals_client_key (id, client_id)`.
   - So the versions under one name are 1, 2, 3 without a gap or a branch, and what was proposed against an older one can never
     be written — for the owner of the tables too.
   - **What is in force under a name is its last version, unless that one withdraws.** Read, not stored (piece 22,
     decision 3). An older version stays and is handed to no worker.
   - What is proposed and not accepted is the quarantine: it stands in another table, and no worker's door hands it out.
   - *What the rows do not hold*: that `decided_by` really was he. That is the one writing door's, kept by a reading case (L).
7. **`os.memory_decide(proposal uuid, accept boolean, reason text)` returns the version, empty where it was refused.**
   Granted to `authenticated` alone; he reaches it through the data API. In this order:
   1. `os.fn_is_ceo()`, else `42501` — before the door judges anything the caller said, so a stranger waits for no row and learns of none — the data API in front of it speaks earlier, of a missing argument's name or a malformed id, as at every door (measured); `os.fn_actor()` is then the one who decides, in the row and in the event;
   2. the shape, the reason's form and READ COMMITTED; `memory.looks_secret` over the reason;
   3. the proposal's row, `for no key update`; none, `22023`;
   4. already decided: the same answer with the same reason, empty equal to empty, gives what it gave then — the version of that
      very entry, whatever came after; another, `memory.decided`;
   5. a refusal: the decision and the event `memory.refused`; it answers empty and is done;
   6. an acceptance: the row of `os.clients`, or of `os.companies` where there is no client, `for no key update`, so that two
      under one name meet; then, read anew, `memory.moved_on` where the last version, a withdrawing one counted, is not `base`;
   7. the decision, the entry and the event `memory.accepted`.

   It takes no job and no run: what is accepted at or after the job's close needs neither. *On the bench the one who
   accepts is the CEO's principal* (PLAN §6, stage 1). Hamza takes this place at stage 3 by a change of step 1.
   - A refusal `moved_on` leaves the proposal undecided; he refuses it, or the master proposes anew.

### Reading

8. **`os.fn_memory_last(company uuid, client uuid, wanted_kind text, wanted_key text)`** answers `proposal`, `kind`, `key`, `version`, `front`, `withdraws`: the last version under every name of exactly that scope or, where both words are given, under that one name — asked by the key and not out of the whole scope, which cost some three hundred times as much (measured); one word alone is `22023`. The two writing steps that ask for the last version read it, and **`os.fn_memory_in_force(company uuid, client uuid, wanted_kind text, wanted_key text)`**, which leaves out what withdraws, answers `proposal`, `kind`, `key`, `version`, `front`: what is in
   force in that scope. **The boundary is said in the first of them, once, and every reading of memory stands on it**: the company is
   equal, and the client is equal or both are absent. An absent client is never "any client" (PLAN §2 C). An empty company
   is `22023`.
9. **`os.memory_recall(run uuid, wanted_kind text, wanted_key text, after text)` is the one read door.** The scope is the run's job's; no
   argument names a client, a company or a proposal. Its answer, one row an entry: `kind`, `key`, `version`, `front`,
   `headline`, `body`, `origin`, `accepted_at`.
   - `wanted_kind` and `wanted_key` both given, `after` empty: that one entry, whole. None in force: `memory.no_such_entry`, in the same
     words whether the name never was, was withdrawn, is only proposed, or is another client's.
   - `wanted_key` empty: a list without bodies, of one kind or, where `wanted_kind` is empty too, of all; ordered by `kind`, then `key`,
     byte by byte; fifty at a time; `after` is the last row's `kind/key`, in that form and, where `wanted_kind` is given, of that kind, or `22023`; it need not stand any more. A list with nothing more to show has no row. **Who pages to the end has seen every name that stood all that time,
     each once**; one accepted meanwhile before the place he had reached is not shown, and he begins again who must have it.
     **Why lists in the read door [choice]:** recall is by exact name, and a name nobody can learn opens nothing.
   - **Empty is NULL, here and in every door of this piece**; an empty text is a wrong shape. A `wanted_key` that is not in the form of a
     `key`, any other shape, and a kind that is in no row of the vocabulary: `22023`.
   - The order is the desk's: the shape; the isolation; who calls; the run's job and opener; the job's row; `fn_run_may_act`;
     the reading. So a job that ends meanwhile waits, and its worker is not handed what was accepted after its right ended.
   - **Every run of the job may recall [choice]**, a check's and one without an agent too: what it reaches is its own job's
     client, which the card tells every seat anyway. Which seat role is given the tool is the tool door's question, as with
     the desk (39). To propose is the owner's alone.
10. **No grant exists, and so "refused without a grant" is true of every one.** A client's job cannot reach the company's
    own entries, nor one company another's, nor another company's job the holding's. **The holding is a company too**: it sells in its own name today (PLAN §2 B), and a job of
    its own with no client reads what it keeps of itself, which he alone accepted. BUILD §6 says "or by grant": no table of grants stands
    anywhere in the chain, and one made for memory alone would be a second truth beside the one the library and the
    channels need. *Named adaptation*; handed on in §7.
11. **`os.memory_reads`: what was handed to whom** (PLAN §3.7). `id bigint` identity, the primary key; `job_id`, `part_id`,
    `run_id` `uuid not null`, key `memory_reads_run_fkey` onto the triple; `what text not null`, `entry` or `list` (`memory_reads_what_check`); `proposal_id`, given exactly for an
    `entry`, key `memory_reads_entry_fkey` onto `os.memory_entries`; `entries` and `characters integer not null`, not below
    zero — 1 for an `entry`, 0 to 50 for a `list`; the characters of the headlines and bodies handed (`memory_reads_shape_check`); `read_at timestamptz
    not null`, finite. An empty list leaves its row, with 0 and 0. That an entry's row is of its run's own scope is the door's. A reading says no "look" (piece 22, decision 14). A refused recall
    leaves none; the outer door records it (39).

### The rest

12. **All four tables are kept whole**, `os.fn_keep` before update, delete and truncate, `enable always`. Every key is ON
    DELETE RESTRICT. Every check answers true or false and never unknown.
13. **The events** carry `{"proposal": <id>}`, and `memory.accepted` also `"version"`; never a word of the entry. Each is
    written with the proposal's job, so it lies on that job's topic. `memory.proposed` names the proposer (`proposed_by`) as the actor, and the run; the other two name him
    as the actor and no run. No alert is raised: what waits for him is read from the rows (35).
14. **Refusals** are `OS001`, the door's name, the rule's, then plain words without a row's value or the caller's text
    (piece 22, decision 16). The rules, eleven: `memory.not_the_owner`, `memory.request_reused`, `memory.no_such_kind`, `memory.front_is_short`,
    `memory.looks_secret`, `memory.no_such_evidence`, `memory.evidence_not_in_force`, `memory.moved_on`, `memory.too_many_waiting`, `memory.decided`,
    `memory.no_such_entry`, beside `law.read_committed`.
15. **The order of locks** is the-chain's, with two rows after it: the job's, the run's, then a proposal's, then a client's
    or a company's. `memory_decide` takes only the last two; no other door takes them.
16. **Ready before ours:** `library/STACK.md` names no ready store: it leaves memory's stores to B87, behind this door. Outside was not
    searched, for what is built here is the door and not the store.
17. **The piece is heavy**: it holds one client's matter apart from another's. One blind pass over this contract before any
    test; three auditors at once over the code.

## 3. Measured first, on the bench

On PostgreSQL 17.6 and the bench's data API, with tables and rough doors built by hand (`evidence/BENCH-report.md`):

- The server takes every key and generated column of decisions 2, 5 and 6 and prints them whole in the snapshot. Each wrong row is refused by one named
  key. An accepted decision alone is refused at the commit, `23503 memory_decisions_entry_fkey`. One of the two keys between decisions and entries
  is added after both tables stand. `memory_entries_client_fkey` speaks alone for one row only: a client that is the company's own id.
- A row lock on a kept table is taken and the keeper is silent.
- `memory_decide` through the API with his real sign-in: the three arguments by name, all three sent, an empty reason as `null`; READ COMMITTED; `OS001` and
  `22023` come as 400 with the door's message, `42501` as 403 for a second account and 401 at the schema for the anonymous key; waits end after eight seconds. A new function is
  seen by itself.
- Two acceptances under one name: the second waits for the first, then `memory.moved_on` after its commit and accepted after its rollback. Six sessions mixed
  for a minute, 35,103 acceptances: no deadlock, the middle one 1.8 milliseconds; only acceptances waited, and for each other.
- Among 100,000 entries: one name by its key 0.04 milliseconds, the whole scope of 2,000 about 4, of 5,000 about 11, a first page 3 to 14. No index is added.
- Checks written the natural way over an empty `reason` or `body` answer unknown, and such a row was taken: presence is asked first and by itself.
- Decision 4's forms as regular expressions over 38 texts: they catch and pass as it now says.

**Not measured:** the 1,000, the 4,000 and the twenty, until real seats work.

## 4. The files

`db/schema/0019-memory.sql` · `db/reference/memory_kinds.json`, and three words in `event_types.json` · new in
`db/functions/`: `fn_looks_secret.sql`, `fn_memory_last.sql`, `fn_memory_in_force.sql`, `memory_propose.sql`, `memory_decide.sql`,
`memory_recall.sql`. No standing function is changed.

## 5. The cases

Piece 22's §5 rules hold whole: each refusal built so that one rule alone can refuse; a run reached through the claim; after
every refusal nothing written and nothing sent, read from a second session; a vocabulary's word is there only after the
reference pass.

**B — the boundary (first).** Two companies, each with two clients, one outside party a client of both. Each of the four clients
has a `client-fact` and each of the two companies a `company-fact`, all under **the same key**, with different words. Every one of the six
scopes recalls its own, by name and in the list, and nothing of the other five. A name only another client has, one only proposed,
one refused, one withdrawn, one that never was: the same code, words and fields. A job with no client asking for
a client's kind; a client's job asking for `company-fact`: `memory.no_such_entry`. The scope a proposal is stored under is its job's. The holding's own job
reads the holding's own entry, by name and in the list, and no other company's job does. A row written by the owner whose client, company, kind or base is not its job's or its proposal's: refused at its named key.

**P — proposing.** Each step of decision 3 alone, and for each neighbouring pair one call can hold, which speaks first. The
owner's run taken; a worker's, a check's, the owner's agent on a check, an agentless run, a former owner: refused. A run that
is over, of an earlier life, another service's, of an ended job. The same request twice, after a rollback, with each argument
changed alone, by a later run. Each length at its limit and one past it, in letters of more than one byte. Evidence only another desk has; a number both desks have, which is this desk's; evidence replaced,
and closed. A name of the front other than `main`; 1,000 and 1,001. The
twenty-first undecided; taken once one is decided. Two at once for the twentieth place.

**N — the net.** Each form of decision 4 at its shortest caught and one character short of it passing, each prefix and each word alone;
in the key where its form allows, the headline, the body and the reason; in the middle of a sentence; with and without a word
start, `db_password=` among them. `ŞİFRE`, `Şifresi`, `sifre` (passes). Passing: the two sentences of decision 4, "the client changed its password page", "şifre ekranı koyu
olsun", a telephone number with its `+`, a number that fails the checksum, one of 12 and one of 20 digits, a price, a web address, a paragraph of
Turkish. Each caught text is built in the test from pieces, so that no scanner takes the file for a leak, and its value is a made-up one
that shares no four characters with any message: no field of the refusal holds four of them in a row.

**After the audit:** each new word and prefix, in both cases, with and without a quote; `SECRET_KEY=`, `AWS_SECRET_ACCESS_KEY=`; a card with a date and with a code behind
it; a card that begins with 2 and with 9; a label in the key and in the headline with its value in the body, and the same label over a body that begins with
a short word. U+E0000, U+E0041 and U+E007F in a headline, a body and a reason. A front entry written by the owner under another name, and one too long: the named check.
An event's `part_id` is empty. An entry of a client whose id is its company's, left out by the owner's hand: handed to nobody (rolled back). An `after` of
another kind than the one asked for, in both directions. A withdrawn name taken again, two more versions, the first request asked again: its own id. A GET decides nothing; of a list of
decisions in one HTTP call the first alone is taken, as it was written (measured: the data API drops the rest without a word).

**A — accepting.** By him over the data API with his real sign-in. Refused: a second account, the anonymous key, each
service's login, the owner's connection with his claims set by hand. The proposer as decider, written by the owner: the named
check. An acceptance after the job has ended. The same answer twice; the other answer. A refusal without a reason. Two
proposals on one base: the first accepted, the second `memory.moved_on`, at once and in either order, the first committed and
rolled back — after a rollback the second is accepted —, the wait seen in the server. The first answer asked again when two more versions stand.
A refusal leaves a decision, an event and no entry. A withdrawal accepted; a new job's master, told only that nothing
stands, takes the name again with `replaces` 0, as the next version; a proposal older than the withdrawal, accepted after it:
`memory.moved_on`; a second withdrawal refused.

**R — reading.** What is in force after one, two and five versions; an old version handed to nobody. A list of 0, 50, 51 and
120, a new name accepted between two pages, before and after the place reached; `after` a name withdrawn since; an `after` in no form.
**Each refusal of a run that is over, as under P, for a name and for a list**; a job cancelled while a recall waits for its row. Byte order with a hyphen and a digit.
Each shape refused. A row of `os.memory_reads` for each answer, its numbers counted by the test. `origin` carried through.

**E — the events.** For each of the three: the type, the actor, the job and its company and client, the run or none, the payload whole, the topic, no
alert; a send that fails leaves the act; a rollback leaves nothing. A refused call writes none; his refusal of a proposal writes one. A reading none.

**T — the tables.** Each check and key, and each unique a row can break alone, at its named constraint; the others read from the catalogue with the key that rests on them;
versions 1 and 3; a version 2 on `base` 0; an accepted decision with no entry at the commit; each check over every choice of its empty columns never
unknown; update, delete and truncate refused, the owner's too. No service's login and no platform role reads one of these tables; of these doors `memory_decide` alone is `authenticated`'s.

**L — the files read.** A comparison of rows is read member by member, and `using` and a `coalesce` beside the sign are read too, each with a control. `os.memory_proposals` is named by no function but `memory_propose`, `memory_decide`, `memory_recall` and `fn_memory_last`, and `memory_recall` joins it
by the proposal's id that `fn_memory_in_force` gave; each of the four tables has one door that writes it; every text argument that is kept is
asked of `fn_looks_secret`; the scope's comparison stands in `fn_memory_last` alone. Red while the files are absent; each rule with a planted control, a join by kind
and key among them.

**M — what moves**, bound while the auditors read the committed code, as at piece 22, and again after a fix; the chain's proof runs before the verdict. The counts and texts of the-chain §8, by the generator where they are mechanical; the upgrade over rows. **A first writing door of his own makes
four standing cases untrue as they are worded**, and they are said anew and not only counted: `identity/cases/nothing-else-of-os.ts`,
`separation/cases/text-definer.ts`, `text-real.ts` and `attempts-other-direction.ts`, each of which says that `os.fn_is_ceo()` alone is his. They go on naming
every door that is his, one by one, so that a third turns them red.

## 6. Known limits, said before the build

- **The net catches what looks like a secret.** One in an unknown form, or split over two entries, passes. The desk looks
  for none at all (piece 22, §7).
- **What a person is, no code can read from a sentence.** A personal request of his, or someone's private details, worded as a `company-fact`
  would be kept as a proposal even where he refuses it. What stops it is the instruction of the tool (39) and his own eye, not the code.
- **The owner's own hand could write an entry that leaves out its client, where that client's id were its company's id too**: no door makes
  such a row and no such pair of ids exists; `fn_memory_last` passes over one all the same.
- **`origin` is what the proposer says.** It tells him where to look harder; it proves nothing.
- **A page of a list reads its whole scope** (`evidence/scale.md`, on the corrected files): 1 millisecond at 100 names, 6 at 2,000, 14 at 5,000. At 100,000 names of one client it is 110 to 250, with some 29
  megabytes of temporary files, for the server then reads the whole store; the job's row is held that long. No client has such a number; B87's stores answer it. One name is half a millisecond at
  every size, a proposal one, the net on its slowest 4,000 characters 18.
- **`os.memory_reads` says what the door answered**, not that the worker received it.
- **What is accepted is not proven true.** It was accepted, by whom and on what evidence, is what is kept.
- **A person's data stays until the erasure's door exists** (PLAN §2 A): the keeper refuses the owner as well. §7 names every place it finds.
- **The evidence was in force when the proposal was made**, and may have been replaced since; his screen says so (35).
- **A worker that recalled an entry is not told when a newer one is accepted.**

## 7. Done when

§8's commits stand; the verdict is green; the audit's A and B are fixed, each on its own case; `the-chain.md` is at the nineteenth
file; PLAN.md names the adaptations (no client is an argument; no grant; the lists in the read door); BUILD.md has its Done
note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 24 | the client's card is made from `fn_memory_in_force(company, client, null, null)`: `front` first — five entries at most —, the rest by name, the words joined by the proposal's id, which makes it one more allowed reader in L's list; a job with no client gets none; the card is the birth's copy of that moment and says each entry's version |
| 28, 38 | words of `origin` `outside` are data and never an order, also after acceptance |
| 31 | the story's lesson is proposed while the job is open, accepted at or after its close; the second job's card carries it |
| 35 | his door onto what waits: proposals without a decision, the oldest first, each with its words, its evidence and whether that still stands, its origin, what it would replace, and whether it has been overtaken; **every character that shows nothing by itself made visible before he answers**; one decision a call — of a list the data API hands the door the first and says nothing of the others —, of the very proposal whose words stand before him; an empty reason is sent as `null`, never left out; an answer that does not come in eight seconds is asked again |
| 39 | `memory_propose` and `memory_recall` as tools, the run bound in code; the first call's own id as the request, also after a lost answer — and where the run has ended before it asked again, the runner reads from the proposals whether it stands, by job and request, for the door refuses an ended run; which seat role is given which; its text says what is no memory — a person's private details, a personal request of his, a lesson of the craft, which goes to the book — and that a key names no person; another run's id under the same login as a case; a refused recall recorded |
| stage 3 (B87) | Hamza as the one who accepts: his login's grant, his run's authority, step 1 said again, and the holding's own company kept for the CEO (PLAN §3); an agent acts through a run, so a run on the decision and a second door or a new signature; his own correction of an entry, a fact told outside any job and the one nightly dream, none of which has a job, a run or a desk's evidence as the proposal now asks; whether an office has a memory beside its book, which would be a third sort of scope; the note files, made again after a crash; the time and cost of an embedding; the list of business questions; more stores by the kind's `store`; recall by meaning inside `fn_memory_in_force`'s scope; the customer desk's sector lesson, only where a contract allows it |
| the piece that brings grants | one table of grants for the library, the channels and memory; memory's share enters through `fn_memory_last`, and with it `memory_recall` says whose an entry is: its answer's columns, its `after` and the reads' shape change |
| the piece that brings the erasure's door | `os.memory_proposals`: `key`, `headline`, `body`; `os.memory_entries`: `key`; `os.memory_decisions`: `reason`; and what was copied from or to them: the desk's entries and the client's card on it. A key onto `key` is not deferrable: both tables in one statement |
| 38 | how many of a list's fifty headlines, and which entries, a model is given: memory has its own share of the budget |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max; §3 measured on the bench by a hand at the same time; both taken in by the lead.
2. The tests B to L by one Astra session at high, seen red, locked and committed.
3. The code by another Astra session at high, from this contract and those tests.
4. The code's commit after its first green run; M by an Astra session at the same time as the audit. 5. Fable 5.2, Opus 5.5 at max and Sol at once, blind to each other; the fixes,
   each on its own case, M again and the chain's proof; the verdict; the records.

## 9. The contract's blind pass, and what was taken (2026-12-16)

GPT-6.3 Astra at max, 12 minutes (`ASTRA-contract.md`): eight A, twelve B, three C. No road from one client to another was found; the pair of keys over an
absent client was tried and held.
**Taken:** A1 (the job's row is held by a recall), A2 (`replaces` is what the proposer saw, `base` what the door found; a name can be taken again), A3 (the
decision's steps), A5 (the net written out), A7 (the versions and the acceptance's entry held by keys), A8 (what a page promises), B1 to B12, each in its decision, case or row above; U1 (an
argument and an answer's column of one name).
**Taken in part:** A4 — no code reads from a sentence whose private matter it is; the places an erasure must find are named whole, and the tool's text
and his eye are said to be what stands there. A6 — that every run may recall is now said as a choice; which seat role holds the tool stays the tool door's, as at the desk.
A1's remainder: an engine restarted or an agent suspended in the instant between the question and the reading is not held; what is then handed is still its own client's.
**Not taken:** a rule's name for a decision by the proposer: no call reaches it today, and the key refuses it.

## 10. The code's audit, three at once, and what is taken (2026-12-16)

Fable 5.2 at high, 6 minutes: no A, four B. Opus 5.5 at max, 29 minutes: no A, six B. GPT-6.2 Sol at xhigh, 11 minutes: two A, four B (`build-audit/`). **None found a road from one
client's memory to another's, nor an entry without his answer, nor a withdrawn one that comes back.**
**Taken, each written above where it belongs:** words nobody sees (Opus B1, Fable B3); a secret worded the natural way, and the net's missing spellings (Fable B2, Opus part 3);
the front held by the row (Sol A2); `replaces` kept, so that the walk through the history goes and with it the second comparison of a scope (Fable B1, Opus B2); the reader of
files that missed a comparison of rows (the same two); an `after` of another kind (Opus B3); two cases that were wanting (Opus B6); two comments that said too much — the
head of `memory_recall.sql`, the table's of `os.memory_reads` (Opus B5, Sol B4); what §7 owed (Fable B4, Opus B4, Sol B3).
**Taken otherwise:** Sol A1, the holding's own job reads the holding's own entries: decision 10's sentence was too wide, not the door; it is said right and has its case.
**Not taken:** the kind and the place in the list brought into `fn_memory_last` (Sol B1): its cost is said as a limit, and it is measured with the fixes; a reader of files that proves
what a branch does (Sol B2): the cases on the server prove that.
