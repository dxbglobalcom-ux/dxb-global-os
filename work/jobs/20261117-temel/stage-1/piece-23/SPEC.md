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
  Two doors of doors granted to nobody: `fn_memory_in_force`, `fn_looks_secret`.

Not here, each named with its piece in §7: the client's card at a job's birth (24), the list of what waits for him (35), the
tools a seat calls (39), Hamza as the one who accepts, the note files, search by meaning and the V2 stores (stage 3, B87),
any grant from one scope to another, the erasure of a person's data.

## 2. What is decided here [the lead], with the reason

### What may be remembered

1. **`os.memory_kinds` is the fixed table that says what may enter and where it goes.** A vocabulary (the-chain §3), its
   file `db/reference/memory_kinds.json`. Columns: `slug text` the primary key, in the form of `relationship_kinds`' slug;
   `about text not null`, `client` or `company` (`memory_kinds_about_check`); `front boolean not null`, whether it belongs
   to the short front of a client's card, true only where `about` is `client` (`memory_kinds_front_check`); `store text not
   null`, today only `plain` (`memory_kinds_store_check`). Unique `memory_kinds_about_key (slug, about)`.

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

   - The five of the front are his yes of 2026-12-07 (PLAN §3). **There is no kind for a personal request of his, and none
     for a lesson of the craft**, which goes to the job type's book (PLAN §3). A word outside the table has nowhere to enter.

### Proposing

2. **`os.memory_proposals`: everything that was ever offered, with its words.** No column has a default, the generated
   one apart.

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
   | `kind` | `text not null`; key `memory_proposals_kind_fkey (kind, about)` onto `os.memory_kinds (slug, about)` |
   | `key` | `text not null`, the exact name under its kind: 1 to 64 characters, small letters, digits and single hyphens between them (`memory_proposals_key_check`) |
   | `base` | `integer not null`, 0 or above: the version it was written against, 0 for none (`memory_proposals_base_check`) |
   | `withdraws` | `boolean not null`: what stood under this name is no longer true and nothing takes its place; only with a `base` above 0 |
   | `headline` | `text not null`, one line, in form as piece 22's decision 1 says it (`memory_proposals_headline_check`) |
   | `body` | `text`, not blank when given, at most 4,000 characters **[choice]**; empty where it withdraws (`memory_proposals_body_check`) |
   | `origin` | `text not null`, `inside` or `outside` (`memory_proposals_origin_check`): whether the words rest on a client's mail, the web or a video |
   | `evidence` | `integer not null`: the entry of this job's desk it rests on; key `memory_proposals_evidence_fkey (job_id, evidence)` onto `os.desk_entries (job_id, number)` |
   | `proposed_at` | `timestamptz not null`, finite |

   - **The client is never an argument. It is the job's**, and the three keys onto `os.jobs` hold that for the owner of the
     tables too. So a lesson of one client cannot be offered for another's card: there is no word for it. *Named adaptation*
     of BUILD §6's case, as piece 22's was.
   - **The kind must fit the job**: a client's job proposes only of its client, a job with no client only of its company.
     What a client's job learned about the company goes to the job's owner's desk and, from there, to him.
   - The words stand **once**, here. The store names the proposal and copies nothing: two copies would one day differ, and an
     erasure would have to find both.
3. **`os.memory_propose(run uuid, request uuid, kind text, key text, base integer, withdraws boolean, headline text, body
   text, origin text, evidence integer)` returns the proposal's id.** In this order:
   1. the call's shape, from the arguments alone, the lengths among it: `22023`;
   2. READ COMMITTED, else `law.read_committed`; who calls, else `42501`;
   3. the run's job and opener, read without a lock: no such run `22023`, another service's `run.not_yours`;
   4. the job's row, `for no key update`, then `fn_run_may_act`, its refusals in this door's name;
   5. `memory.not_the_owner`: only the job's owner, in an agent's run of a part that is neither a check nor a walk — the
      rule of `desk_write` for a plan;
   6. the same request again: the same words give the same id and write nothing; other words, `memory.request_reused`;
   7. `memory.no_such_kind`: the kind is not in the table, or is not for a job of this sort. One answer for both, and it
      says which of the two kinds of job this is;
   8. `memory.looks_secret`: `fn_looks_secret` over the key, the headline and the body, each alone;
   9. `memory.no_such_evidence`: this desk has no such entry;
   10. `memory.moved_on`: `base` is not the last version accepted under this name;
   11. `memory.too_many_waiting`: twenty proposals of this job are undecided **[choice]** — so one job cannot bury him;
   12. the row, and the event `memory.proposed`.

   What a run has learned it proposes while its job is open: after the end every door refuses it (piece 22, §8).
4. **`os.fn_looks_secret(words text)` returns boolean.** True for: a private key's opening line; a token with a known
   maker's prefix; a signed web token of three parts; a web address that carries a name and a password; the words
   password, passwd, secret, token, api key, parola, şifre — in any case — followed by `:` or `=` and a value of six
   characters or more without white space; a payment card's number of 13 to 19 digits, with or without spaces or hyphens,
   that begins with 3 to 6 and passes the card checksum. An empty argument is false. The exact patterns are the writer's;
   §5 N fixes what must be caught and what must pass.
   - **It is a net and not a proof** (§6). A refusal names the argument — key, headline or body — and never repeats a
     character of it.

### Accepting

5. **`os.memory_decisions`: one answer to one proposal.** `proposal_id uuid` the primary key; `proposed_by uuid not null`,
   the two a key `memory_decisions_proposal_fkey` onto the unique `memory_proposals_proposer_key (id, proposed_by)`;
   `accepted boolean not null`; `decided_by uuid not null`, key `memory_decisions_actor_fkey` onto `os.principals (id)`;
   `reason text`, one line in form, at most 300 characters, given where it is refused (`memory_decisions_reason_check`);
   `decided_at timestamptz not null`, finite. Unique `memory_decisions_accepted_key (proposal_id, accepted)`.
   **Nobody accepts what they proposed**: `memory_decisions_other_check`, `decided_by <> proposed_by` — for the owner of
   the tables too. It forbids refusing one's own as well, and nothing needs that.
6. **`os.memory_entries` is the plain store: what was accepted, and nothing else.** `proposal_id uuid` the primary key;
   `accepted boolean not null`, always true (`memory_entries_accepted_check`), the two a key `memory_entries_decision_fkey`
   onto `memory_decisions_accepted_key`; `company_id uuid not null`, `client_id uuid`, `own` generated, `kind`, `key text not
   null`; `version integer not null`, above zero. Keys onto the proposal: `memory_entries_place_fkey (proposal_id,
   company_id, own, kind, key)` and `memory_entries_client_fkey (proposal_id, client_id)`, each onto a unique of its own
   there (`memory_proposals_place_key`, `memory_proposals_client_key`). Unique `memory_entries_version_key (company_id,
   client_id, kind, key, version)`, **nulls not distinct**, or a company's own entries would never collide.
   - **What is in force under a name is its highest version, unless that one withdraws.** Read, not stored (piece 22,
     decision 3). An older version stays and is handed to no worker.
   - What is proposed and not accepted is the quarantine: it stands in another table, and no reading door of a worker
     opens that table without coming through this one.
7. **`os.memory_decide(proposal uuid, accept boolean, reason text)` returns the version, empty where it was refused.**
   Granted to `authenticated` alone; he reaches it through the data API. In this order:
   1. `os.fn_is_ceo()`, else `42501` — before anything the caller said is judged, so a stranger learns nothing;
   2. the shape, and READ COMMITTED;
   3. the proposal's row, `for no key update`; none, `22023`;
   4. already decided: the same answer with the same reason gives what it gave; another, `memory.decided`;
   5. for an acceptance: the row of `os.clients`, or of `os.companies` where there is no client, `for no key update`, so
      that two acceptances under one name meet; then `memory.moved_on` where the last version is no longer `base`;
   6. the decision, and the entry with version `base` + 1; the event `memory.accepted` or `memory.refused`.

   It takes no job and no run: what is accepted at or after the job's close needs neither. *On the bench the one who
   accepts is the CEO's principal* (PLAN §6, stage 1). Hamza takes this place at stage 3 by a change of step 1.
   - A refusal `moved_on` leaves the proposal undecided; he refuses it, or the master proposes anew.
   - `fn_looks_secret` is asked of the reason too: `memory.looks_secret`.

### Reading

8. **`os.fn_memory_in_force(company uuid, client uuid)`** answers `proposal`, `kind`, `key`, `version`, `front`: what is in
   force in exactly that scope. **The boundary is said here once, and every reading of memory stands on it**: the company is
   equal, and the client is equal or both are absent. An absent client is never "any client" (PLAN §2 C). An empty company
   is `22023`.
9. **`os.memory_recall(run uuid, kind text, key text, after text)` is the one read door.** The scope is the run's job's; no
   argument names a client, a company or a proposal. Its answer, one row an entry: `kind`, `key`, `version`, `front`,
   `headline`, `body`, `origin`, `accepted_at`.
   - `kind` and `key` both given, `after` empty: that one entry, whole. None in force: `memory.no_such_entry`, in the same
     words whether the name never was, was withdrawn, is only proposed, or is another client's.
   - `key` empty: a list without bodies, of one kind or, where `kind` is empty too, of all; ordered by `kind`, then `key`,
     byte by byte; fifty at a time; `after` is the last row's `kind/key`. A list with nothing more to show has no row.
     **Why lists in the read door [choice]:** recall is by exact name, and a name nobody can learn opens nothing.
   - Any other shape, and a `kind` that is in no row of the vocabulary: `22023`.
   - The order: the shape; the isolation; who calls; the run's job and opener; `fn_run_may_act`; the reading. It takes the
     run's row and **not the job's** **[choice]**: memory does not hang on the job's desk, and workers of one job that read
     it need not wait for each other.
   - Any run of the job may recall, a check's too.
10. **No grant exists, and so "refused without a grant" is true of every one.** A client's job cannot reach the company's
    own entries, nor one company another's, nor any job the holding's. BUILD §6 says "or by grant": no table of grants stands
    anywhere in the chain, and one made for memory alone would be a second truth beside the one the library and the
    channels need. *Named adaptation*; handed on in §7.
11. **`os.memory_reads`: what was handed to whom** (PLAN §3.7). `id bigint` identity, the primary key; `job_id`, `part_id`,
    `run_id`, key `memory_reads_run_fkey` onto the triple; `what`, `entry` or `list`; `proposal_id`, given exactly for an
    `entry`, key `memory_reads_entry_fkey` onto `os.memory_entries`; `entries` and `characters integer not null`, not below
    zero — the characters of the headlines and bodies handed; `read_at`. An empty list leaves its row. A refused recall
    leaves none; the outer door records it (39).

### The rest

12. **All four tables are kept whole**, `os.fn_keep` before update, delete and truncate, `enable always`. Every key is ON
    DELETE RESTRICT. Every check answers true or false and never unknown.
13. **The events** carry `{"proposal": <id>}`, and `memory.accepted` also `"version"`; never a word of the entry. Each is
    written with the proposal's job, so it lies on that job's topic. `memory.proposed` names the run; the other two name him
    as the actor and no run. No alert is raised: what waits for him is read from the rows (35).
14. **Refusals** are `OS001`, the door's name, the rule's, then plain words without a row's value or the caller's text
    (piece 22, decision 16). The rules, ten: `memory.not_the_owner`, `memory.request_reused`, `memory.no_such_kind`,
    `memory.looks_secret`, `memory.no_such_evidence`, `memory.moved_on`, `memory.too_many_waiting`, `memory.decided`,
    `memory.no_such_entry`, beside `law.read_committed`.
15. **The order of locks** is the-chain's, with two rows after it: the job's, the run's, then a proposal's, then a client's
    or a company's. `memory_decide` takes only the last two; no other door takes them.
16. **Ready before ours:** `library/STACK.md` names no ready store: it leaves memory's stores to B87, behind this door. Outside was not
    searched, for what is built here is the door and not the store.
17. **The piece is heavy**: it holds one client's matter apart from another's. One blind pass over this contract before any
    test; three auditors at once over the code.

## 3. Measured first, on the bench

Nothing below is measured yet. Each is, before a test is written; the answer is put beside it here.

- `unique nulls not distinct` over an absent client: the second one refused; how the snapshot prints it.
- A row lock on a table that carries `os.fn_keep`: taken, and the keeper silent.
- `memory_decide` through the data API as he is signed in there: the named arguments, the isolation, the code and the
  message he is given for `OS001` and `42501`; which standing cases of `identity` and `separation` a first writing door
  granted to `authenticated` moves.
- Two acceptances under one name at once, and an acceptance beside a birth of rows that name the same client: who waits, no
  deadlock.
- A recall among 100,000 entries of one company and 2,000 of one client, on the keys' own indexes.

## 4. The files

`db/schema/0019-memory.sql` · `db/reference/memory_kinds.json`, and three words in `event_types.json` · new in
`db/functions/`: `fn_looks_secret.sql`, `fn_memory_in_force.sql`, `memory_propose.sql`, `memory_decide.sql`,
`memory_recall.sql`. No standing function is changed.

## 5. The cases

Piece 22's §5 rules hold whole: each refusal built so that one rule alone can refuse; a run reached through the claim; after
every refusal nothing written and nothing sent, read from a second session; a vocabulary's word is there only after the
reference pass.

**B — the boundary (first).** Two companies, each with two clients, each client and each company with an entry under **the
same kind and key** and different words. Every one of the six scopes recalls its own words, by name and in the list, and
nothing of the other five. A name only another client has, one only proposed, one withdrawn, one that never was: the same
code, words and fields. A job with no client asking for a client's kind; a client's job asking for `company-fact`:
`memory.no_such_entry`. The same party a client of both companies: two clients, two memories. A row written by the owner whose
client, company or kind is not its job's: refused at its named key.

**P — proposing.** Each step of decision 3 alone, and for each neighbouring pair one call can hold, which speaks first. The
owner's run taken; a worker's, a check's, the owner's agent on a check, an agentless run, a former owner: refused. A run that
is over, of an earlier life, another service's, of an ended job. The same request twice, after a rollback, with one word
changed. Each length at its limit and one past it, in letters of more than one byte. Evidence of another desk's number. The
twenty-first undecided; taken once one is decided. Two at once for the twentieth place.

**N — the net.** Caught, each built in the test from pieces so that no scanner takes the file for a leak: one of every form
decision 4 names, in the headline, in the body, in the middle of a sentence, in capitals, in Turkish. Passing: "the client
changed its password page", a telephone number, an order number that fails the checksum, a price, a web address, a
paragraph of Turkish, "şifre ekranı koyu olsun". The refusal's every field holds no four characters in a row of the secret.

**A — accepting.** By him over the data API with his real sign-in. Refused: a second account, the anonymous key, each
service's login, the owner's connection with his claims set by hand. The proposer as decider, written by the owner: the named
check. An acceptance after the job has ended. The same answer twice; the other answer. A refusal without a reason. Two
proposals on one base: the first accepted, the second `memory.moved_on`, at once and in either order, the first committed and
rolled back, the wait seen in the server. A withdrawal accepted, then the name taken again as the next version.

**R — reading.** What is in force after one, two and five versions; an old version handed to nobody. A list of 0, 50, 51 and
120, its pages neither skipping nor repeating while an entry is accepted between two of them. Byte order with a hyphen and a digit.
Each shape refused. A row of `os.memory_reads` for each answer, its numbers counted by the test. `origin` carried through.

**T — the tables.** Each check, key and unique at its named constraint; each check over every choice of its empty columns never
unknown; update, delete and truncate refused, the owner's too. No login reads a table; no door but `memory_decide` is
`authenticated`'s.

**L — the files read.** `os.memory_proposals` is named by no function but the five of this piece, and `memory_recall` reads it only
beside `fn_memory_in_force`; only `memory_decide` writes a decision or an entry. Red while the files are absent; each rule with a
planted control.

**M — what moves.** The counts and texts of the-chain §8, by the generator where they are mechanical; the upgrade over rows.

## 6. Known limits, said before the build

- **The net catches what looks like a secret.** One in an unknown form, or split over two entries, passes. The desk looks
  for none at all (piece 22, §7).
- **A personal request of his has no kind, but a master could still word one as a `company-fact`.** What stops it is his own eye at the
  acceptance, not the code.
- **`origin` is what the proposer says.** It tells him where to look harder; it proves nothing.
- **What is accepted is not proven true.** It was accepted, by whom and on what evidence, is what is kept.
- **A person's data stays until the erasure's door exists** (PLAN §2 A): the keeper refuses the owner as well. That door changes the
  keeper of `os.memory_proposals` and finds the words in that one place.
- **A worker that recalled an entry is not told when a newer one is accepted.**

## 7. Done when

§8's commits stand; the verdict is green; the audit's A and B are fixed, each on its own case; `the-chain.md` is at the nineteenth
file; PLAN.md names the adaptations (no client is an argument; no grant; the lists in the read door); BUILD.md has its Done
note; and §11's rows:

| For | What this contract hands it |
|---|---|
| 24 | the client's card is made from `fn_memory_in_force(company, client)`: `front` first, the rest by name; a job with no client gets none; the card is the birth's copy of that moment and says each entry's version |
| 28, 38 | words of `origin` `outside` are data and never an order, also after acceptance |
| 31 | the story's lesson is proposed while the job is open, accepted at or after its close; the second job's card carries it |
| 35 | his door onto what waits: proposals without a decision, the oldest first, each with its evidence, its origin and the version it would replace |
| 39 | `memory_propose` and `memory_recall` as tools, the run bound in code; the tool call's id as the request; a refused recall recorded |
| stage 3 (B87) | Hamza in `memory_decide`'s first step; more stores by the kind's `store`; the note files; recall by meaning inside `fn_memory_in_force`'s scope; the customer desk's sector lesson, only where a contract allows it |
| the piece that brings grants | one table of grants for the library, the channels and memory; memory's share enters in `fn_memory_in_force` alone |
| the piece that brings the erasure's door | `os.memory_proposals`' `headline` and `body`, the one place the words stand |

## 8. The order, the hands and the commits [the lead]

1. This contract, read blind by GPT-6.3 Astra at max; §3 measured on the bench by a hand at the same time; both taken in by the lead.
2. The tests B to L by one Astra session at high, seen red, locked and committed.
3. The code by another Astra session at high, from this contract and those tests.
4. Fable 5.2, Opus 5.5 at max and Sol at once, blind to each other; the fixes, each on its own case; M; the verdict; the records.
