# Re-scan B — nineteen rows against PLAN.md (2026-12-08)

Sources: each row file at HEAD and its `git diff <last commit before 2026-11-22>..HEAD`; board lines at HEAD
(`HOLDING-OS-MASTER-PLAN/00-BOARD-OPEN-WORK.md`); `reorder/ORDER.md` at HEAD (372 lines, read whole); PLAN.md
(1284 lines, read 58–1284 whole). "P" = `.planning/quick/20261117-temel/PLAN.md`. Classes: CARRIED · PARTLY ·
NOT CARRIED · CONTRADICTS · NTF (not the foundation's) · WORDING (changed, asks nothing new).
Reading depth: B64 (244 lines) — every changed hunk of the diff and lines 202–215; B32, B30, B05, C41 — every
changed hunk; B89, B87, B86 — whole (born after or on the scan day); the rest — whole diffs (all short).
Board lines: every one of the 19 changed since ac28f0d3 (the board's last commit before 2026-11-22); word-diffed —
all edits are wording, merges, done notes or the waits-on moved to the approved order; none adds a need not in the row file.

## B64 — commits 0708de39, e67cdec5, 4b283ed2, ba5f6870, 5691030a, 187d36ff (legs taken out), a4b8b6b8 (put back)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| Tied work is one master's (his ruling 2026-12-07) | B64.md:194–206 | PARTLY | P §4 rule 2, l.842 "The master of the job's type owns the job"; evidence table l.875. Missing: P §4 l.902–903 still says "Not decided here … whether a working team's result is better than one master's" — his ruling is not in the plan |
| A specialist's knowledge reaches the master as a library skill; a separate worker only for a part that does not depend on the rest (he confirmed the reading) | B64.md:207–213 | CONTRADICTS | P §4 "What follows" 1, l.883–885: "A closed list of grounds for opening a second worker, a ban on specialists and any new mechanism for lessons are not supported by the evidence and are not written." Supporting half carried: l.888 "what a job needs to know stays, as skills". The row itself says the plan's text change goes to him as an adaptation by the foundation's lead (l.212–213) — not yet made |
| One master per office = the job type's master (lead's reading, "not his sentence") | B64.md:214–215 | PARTLY | P §4 l.842 (owner = job type's master); §2 M item 1, l.463 "the owning seat role" per job type. Missing: no "office's master"; an office with several job types has several owning roles in the plan |
| HR Create: a seat role opened through one audited door, whole or not at all — what it does, tools and data, the shared standing text, governance/security/cost/logging/quality policies | B64.md:230–232 | PARTLY | P §2 O area 4, l.727 "the lifecycle door HR works through" (stage 2); §4 l.886–888 "what it does, the tools and data it may touch, the skills attached, a model and an effort"; l.149 "A grant is published whole or not at all" (grants only). Missing: seat-role creation whole-or-nothing; per-role governance, security, cost, logging and quality policies |
| HR Train: the job type's book, thin first | B64.md:233–234 | CARRIED | P §2 M item 2, l.467 "Its book — a row with path, version and hash"; §4 l.896–898 book / no-book trial |
| HR Evaluate: the book's trial cases and the rows every job leaves | B64.md:235–236 | CARRIED | P §4 l.899 "the rows every job leaves — who was called and why, what a check changed, his verdict — carry the measuring" |
| HR Probation/promote: the autonomy step of a seat or a line | B64.md:237–238 | PARTLY | P §2 D l.193–194 line card "budget, target and autonomy step"; §2 O l.747 "autonomy levels" his principal only. Missing: an autonomy step on a seat/agent — `agents` lists "home department, extra assignments, status, model and effort" (l.727), no autonomy |
| HR Transfer/suspend/archive/reactivate through the same door, audited, undoable; a suspended seat's open parts return to the queue | B64.md:239–240 | PARTLY | P §2 B l.116–118 one truth for an agent's status; home department and additional assignment "with start and the decision they came from"; §2 O l.748–749 previous/new value, undoable where it allows. Missing: the status vocabulary (suspend, archive, reactivate) and the rule that a suspended seat's open parts return to the queue ("suspend" occurs nowhere in P) |
| HR Coverage: every critical capability has an owner and, where single, a deputy; checked by code (B67) | B64.md:241–242 | PARTLY | P §2 G l.257–258 "The backup pair is written by role, never a weaker model"; §6 stage 4 l.1025–1026 "HR's lifecycle … B67's proof". Missing: a record of critical capabilities with owner and deputy that a code check reads ("deputy" occurs nowhere in P) |
| HR's daily lines: coverage check, idle seats, books due at a new model generation | B64.md:243–244 | CARRIED (mechanism; content is the row's) | P §2 D l.193–195 lines with standing owner, one engine; §2 E l.210 "each seat idle or working"; §2 G l.285–287 the model room's proposal per seat when a new model arrives |
| K9's sentences (driving force, mission, vision, principle) in Hamza's standing context — persona destination removed | B64.md:175 | PARTLY | P §2 I l.360–361 standing layer "with the holding's mission and vision". Missing: the principle and the driving-force sentence are not named |
| The playbook as "the registered pattern of a known job type (PLAN §4 rule 5)" | B64.md:141 | CARRIED | P §4 rule 5, l.855–856 "A known type runs its registered pattern and plans only its difference"; l.859 |
| Persona words removed: item 5's "master personas", the scored loop (playbook only), H9 (Hermes without our persona set) | B64.md:50, 162, 176 | WORDING | asks nothing new |

## B89 — new (born 5d0f6c0e, 2026-12-07); read whole (78 lines)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| `farm.post` jobs in the holding's own job runtime, no second runtime | B89.md:36–37 | CARRIED | P §2 D l.195 "One engine runs jobs, patterns and lines; there is no second runner"; §2 M l.453 "No queue and no timer of its own" |
| One worker per phone holding a lease; fifteen virtual phones on the workstation first | B89.md:37, 74 | PARTLY | P §2 F l.218–222 claim and lease per attempt; l.223–226 lanes named: seats, "The studio's hands: the card's real availability", "Machine work: a number in the settings". Missing: a pool of devices, each a unit of capacity holding one lease, is not a named lane |
| Posting, liking, commenting by driving a phone's screen on a signed-in account | B89.md:33–35, 74 | PARTLY | P §2 H l.304–309 "a seat's own step in the world — a browser, Hermes … where a browser seat's session credentials live, is not designed here: that mechanism is built with Hermes and B41"; §8 item 8. Missing: a phone/device step is not among the named ways; where the accounts' signed-in sessions live is undesigned |
| Proof per post: screenshot and the post's address; one ledger row per post | B89.md:34–35 | CARRIED | P §2 H l.297–298 "`action_requests`: one row per act a run asks for"; l.323–324 the executor "records the result" |
| Health per phone and account (online, battery, last success, a challenge, posts today); a phone meeting a challenge stops itself and shows first | B89.md:38–39 | PARTLY | P N.1 l.532 "a row per … channel link, connector and tool server". Missing: a device as a liveness subject; a stop of one device/account by itself (P's stops are his stop and a job/line/pattern stop, l.238–246) |
| The device wall in the OS | B89.md:40–42 | NTF | a surface on B32's shell (P §2 M l.455; part 25) |
| Hamza takes "post this film on these accounts tomorrow evening", confirm card before acting | B89.md:41–42 | CARRIED | P N.4 l.574 "`wake_at`"; N.3 l.560–562 conversations and turns; §2 H l.318 the approval card |
| Every account the holding's or a named client's; one phone with a local SIM per country | B89.md:46–48 | CARRIED | P §2 B l.110–112 channels: "the country it is opened and run in, whose account it is and who pays" |
| Volume: "300 tane sosyal medya hesapları" | B89.md:74 | PARTLY | P §2 M l.513–518 and §8 items 18, 20 name volume (many accounts, a reader per account) only for the Trade Office (B88). Missing: B89's account volume |
| The Media Studio's films feed the queue | B89.md:36–37 | CARRIED | P §2 D l.180 "`artifacts`: what a job produces, versioned" |
| Phones, RAM, SIMs bought | B89.md:57–60, 74 | CARRIED | P §2 H l.312–313 money out is gated |
| One phone per market as the research door's view; a real-device test lab for B84 | B89.md:49–50 | NTF | uses of the farm, the rows' own |

## C41 — closed 2026-12-07 on his word (b2a3af12); 6418f288, c1079ad7, 0708de39

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| The rewritten mission, vision and principle (2026-11-23) reach Hamza's standing context (destination now B64's leg; the site is B84's) | C41.md:24–40, 58 | PARTLY | same item as B64: P §2 I l.360–361 names "mission and vision"; the principle and the driving-force sentence not named |
| Persona text removed; row closed | C41.md:59–60; board l.381 | WORDING | asks nothing new |

## B87 — new (born 8e5ad1f7, 2026-11-28); read whole (40 lines)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| One memory: what is true of the holding, a company, an office (its craft = the job type's book), a client | B87.md:29–31 | CARRIED | P §3 l.808–809 "what is true of a client, of a company, of the holding; the job type's book is its curated part" |
| The client's card read once at a job's birth onto the desk | B87.md:31–32, 12 | CARRIED | P §3 l.810–811 "At a job's birth memory is read once … written on the desk as the client's card" |
| What a job learned of a client proposed by the master, accepted by Hamza | B87.md:32 | CARRIED | P §3 l.814–816 "proposed by the job's master and accepted by Hamza" |
| His personal requests never enter it | B87.md:33 | CARRIED | P §2 I l.373 "His personal requests never enter company memory" |
| A client's entries closed to work for another client | B87.md:33 | CARRIED | P §2 I l.372–373 "the recall applies the boundary of C" |
| The card's form: a short front at every job's start; the rest by address, opened on need | B87.md:35–38 | CARRIED | P §3 l.812–813 "memory is opened one entry at a time when a seat needs it"; §3 item 3 l.784–785 |
| Fixed things asked of the client once, at its first job | B87.md:37–39 | NTF | input to B87's design and the offices' (stores are B87's: P §2 I l.374) |
| Stands on memory's door, thin at stage 1, full at stage 3 | B87.md:11–13 | CARRIED | P §5 part 15, l.932; §6 stage 1 l.991–995 |
| Recall and the summarize lane need a key | B87.md:23 | CARRIED | P §2 G l.253 embeddings pass the door; l.262–264 one key-holding proxy |
| Finished when his list of business questions is answered | B87.md:14, 22 | CARRIED | P §3 l.819–820 "measured when the V2 memory (B87) is built, by its list of business questions" |

## B30 — 31679660, ec8596fb (Octen leg), b2a3af12

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| Octen as a spare search door in the runtime, its key in the runtime's vault | B30.md:116 | CARRIED | P N.5 l.601–603 "A seat's on-demand read that needs a credential is a request classified as reading, run by a read handler in the intake … the key never enters the agents' host" |
| Through the runtime's budget gate; spending past the free balance stops at him | B30.md:116 | PARTLY | P §2 J l.392–394 prepaid credit records usage; l.397–402 budgets. Missing / differs: P N.6 l.643–644 "A paid call that is not generation (a data service, a scraper) is gated singly, as §2 H has it, until a row brings a card of its own" — B30 brings no card, so as written every paid Octen call is gated, not only spending past the balance |
| A new trial beside Exa, Parallel, You.com | B30.md:116 | NTF | the row's own trial |
| Persona sentence removed | B30.md:13 | WORDING | asks nothing new |

## B05 — 5691030a, 187d36ff, a4b8b6b8 (books-and-tax leg)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| Every invoice sent, numbered without a gap, with buyer, country and tax line | B05.md:75–77 | PARTLY | P N.10 l.680–681 "the signed deal and its version → the job → the invoice or instalment → the receipt". Missing: gapless numbering; the buyer's country and tax line on the invoice |
| Every invoice received, into the finance archive the mail sorting feeds | B05.md:76–77 | PARTLY | P N.5 l.584–589 intake / `inbound_receive`; §2 J l.389–394 expense rows only from an executed outward act or a membership. Missing: a received invoice as a document on an expense row; a supplier bill arriving by mail as an expense source |
| A month closed on a fixed day | B05.md:77 | NOT CARRIED | P §2 J (l.377–410) has no period close for money records |
| Tax figures per country | B05.md:77–78 | PARTLY | P §2 J l.382 revenue rows carry "tax"; §2 B l.111 a channel's country, l.109 a company's jurisdiction. Missing: the buyer's/client's country on a revenue row (`clients` carries none, §2 B) |
| Books are a reading of the money records: revenue row fields; correction a reverse entry; no second store | B05.md:79–81 | CARRIED | P §2 J l.381–382 "Revenue rows carry the company and … the client, the job, the line and the channel … currency, gross, net and tax"; l.395 "Corrections are reverse entries, never edits" |
| One pack the tax adviser can take, produced by code | B05.md:77–78, 87–89 | NTF | a report over the records |
| Adviser (contract, money out) and filings (identity) stop at him | B05.md:84–86 | CARRIED | P §2 H l.312–313 |
| Goods tax per country is B88's | B05.md:82–83 | NTF | another row's |

## B32 — 52374cf2 (B02 merged in), b9f358ed (2026-11-28 notes, 2026-11-29 word)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| Each office its own complete dashboard; a click goes into an office, an approval, a job; who called whom on a click | B32.md:127 | CARRIED | P §2 M l.480–482 "the surface can show him an office as one card: its job types, its seats and tools, the outward acts …, what it spent and what it earned (B32 draws it)"; §4 l.892–893 parts with the caller's reason; §2 O area 5 l.728 |
| Every revenue way, project and part has its place; the CRM | B32.md:128 | CARRIED | P §2 B l.108–113 clients, contacts, channels, projects; §2 D lines and job types; §2 O's nineteen areas l.722–742 |
| Alive | B32.md:129 | CARRIED | P N.1 l.540–543 |
| Entrance: a glass login; user kinds — a guest who sees a set dashboard and can click nothing, later his own staff | B32.md:131 | CONTRADICTS | P §2 A l.96–97 "One human signs in — he; a read policy admits his principal"; §10 f l.1212 "Sign-up is closed on every instance; one sign-in, his"; §2 B l.129 "there is one human". No guest or staff sign-in exists in the plan |
| Screens drawn as each part is built; home, emblem, entrance last | B32.md:139 | CARRIED | P §6 stage 1 l.984–985 "each screen is drawn when its part is built" |
| B02's defect list and pass per surface; Agentation dev-only on the construction copy | B32.md:68–116 | NTF | the row's own work / a construction tool |
| Hamza's look, names, the cupboard style, the look examples, the 22 pictures | B32.md:130–138 | NTF | design content |

## B31 — b9f358ed, 760bb19e (skill-effect gallery leg)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| A skill's rendered sample kept with the skill | B31.md:47 | CARRIED | P §5 part 29 l.945 "The library — books, skills and examples as rows with version and hash" |
| The gallery tab itself | B31.md:47–49 | NTF | screen, B32 |

## C52 — 52374cf2 (his yes, the boundary)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| A conversation deleted for good: it, its turns (text, voice transcript, page), its share of the day summary; one audit line with its count; job, brief, approval, money stay | C52.md:30–45 | CARRIED | P §2 A l.82–85 "The one exception is a conversation he orders deleted (C52) …"; §10 item 11, l.1191 |
| What the holding learned from it and keeps as memory stays — unless he says that goes too | C52.md:46 | PARTLY | P §2 A l.82–85 names job, brief, approvals and money rows as staying; memory entries and his choice over them are not named |
| "the same rows in the old system's archive" | C52.md:43 | — | not a need now: no earlier system or archive exists (P §6 stage 5, l.1032) |

## B11 — 52374cf2 (B09 merged in)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| One real job handed to Hermes inside the holding returns to its giver and is recorded in the holding's runs | B11.md:53 | CARRIED | P §2 D l.177 "`parts`: one table for what a seat does …, what the studio's hands do and what Hermes does" |
| The 20-job measurement before him | B11.md:53 | NTF | the row's own trial |

## B86 — born fba3fece 2026-11-22 21:34, before ORDER's approval commit (52374cf2, 22:13); no change since. Read whole (17 lines)

| need | row source | class | where the plan carries it / what is missing |
|---|---|---|---|
| Day-to-day changes from his screen; his policy in the database behind his doors | B86.md:9 | CARRIED | P §2 A l.67–69; §2 O l.744–751 |
| Joins after stage 2; an office's change in its own place, the ruler lists what fell outside | B86.md:15 | CARRIED | P §2 M l.484–486 |
| Code work as a job type, reading the contract texts | B86.md:9 | CARRIED | P §2 L l.437–438 "These texts are what the holding's own later code work (B86) and Hamza read" |
| A change to the foundation itself stops at his approval | B86.md:9 | PARTLY | P §2 M l.485–487 "named as a change to the foundation … versioned and said as such". Missing: that it stops at his approval |
| Which changes are "the foundation's", who checks a code job, how a change reaches the running company | B86.md:17 | NTF | its own plan's, by its text |

## Rows that changed and ask nothing new of the foundation

| row | change | class |
|---|---|---|
| B16 | 52374cf2: C30 merged in, its existing condition (B16.md:36) | WORDING — asks nothing new |
| C30 | 52374cf2: merged-into-B16 banner | WORDING |
| B09 | 52374cf2: merged-into-B11 banner; OPEN marker → B11 | WORDING |
| B02 | 52374cf2: merged-into-B32 banner | WORDING |
| C37 | b2a3af12: persona standard removed from owning spec; dated note | WORDING |
| B74 | b2a3af12: four persona lines removed (F-R3-2, F-R3-3, F-R4-6, the C41 line); dated note | WORDING |
| B22 | be1b139b: done note "the synthesis is written … nine asks of the foundation" — those stand in P §2 N, l.524–528 | WORDING |
| B08 | b2a3af12: step (0)'s persona-binding detail trimmed; dated note. (P §2 G l.269–283 already carries B08's register and adding door) | WORDING |

## ORDER.md's stage — does it still fit?

| row | ORDER.md | fit |
|---|---|---|
| B64 | l.74, §2b l.143–156: steps 1→9 from stage 3 | fits for the steps. The HR lifecycle leg now sits in B64; ORDER places "HR's lines: B67's proof" at stage 4 (l.186–187) and does not name B64 for it; P puts the lifecycle door at stage 2 (l.727) and HR's lines at stage 4 (l.1025) |
| B89 | not named anywhere in ORDER.md (grep: no match) | — no stage. Its needs land on P stages 1–2 (jobs, lanes, outward path) and on §8 item 8's undesigned mechanism (with B41/Hermes, stage 3) — a reading |
| C41 | l.102 "rewritten … with the seat texts and job books"; §5 l.342–345 "stays open" | no longer fits: the row is closed (board l.381) |
| B87 | not in §2's table; named only in §2b l.152 ("the V2 memory (board §2d — B87)") and §3 l.175 | fits (stage 3, before step 8) |
| B30 | l.63 stage 3 after B41's chain | fits; Octen leg rides the same rank |
| B05 | l.46 stage 2 send path; stage 4 N.10 links | fits for the path; the books leg needs P's revenue and deal chain, which arrive at stage 3 (part 16, l.933) |
| B32 | l.61 rides with each part (2026-11-29) | fits |
| B31 | l.62 stage 3 catalogue; tab with B32 | fits |
| C52 | l.104 stage 3 after his answer; class "contradicts" | stage fits; the class is stale — his answer of 2026-11-22 is in P §2 A l.82–85 |
| B11 | l.50 stage 2 carrier; install after the key | fits |
| B86 | l.92 after stage 2 | fits (file unchanged) |
| B16, C37, B74, B22, B08 | l.56, 98, 88, 69, 47 | fit |
| B02, B09, C30 | merged (l.42, 48, 96) | — |
