# Stage 0 — what the pieces left open, and where each lands (cross-check, 2026-12-08)

## The lead's reading of this table (sessions f5599614 and 10ea15d2, 2026-12-08) — it holds where the table and it differ

The table below is the helper's, read at the sources and kept as it was written; its rows `FOR 14` are answered by
piece 14's SPEC §6 and §6.9. Its 44 rows `NO HOME` were each read at the source lines they cite and sorted. After
this piece's records every one of them has a home:

| The helper's rows | What they are | Where each lands |
|---|---|---|
| 3, 73, 75, 87, 88, 129, 146 | they speak of a system that no longer stands — the old identity ledger's test, the frozen archive, the old schemas' routines, the old window, the old clock | they fall away with it: the holding's system is built from zero; nothing is owed |
| 30, 48, 65, 66, 80, 86, 123, 130, 132, 137 | points of the company's platform | PLAN §12, the row "the points of the company's platform no row above names" → stage 5 |
| 61 | what the installer may do outside the chain's schemas (`grant select on auth.users to anon`) — a reach, not a grant that stands: neither committed text holds such a line | PLAN §12, the row of piece 7 "nothing of any runtime logs in as the installer" → stage 5; a chain file that used the reach is a line of the outside text |
| 89 | the API half of the stranger's proof | PLAN §12 → stage 1, the first screen |
| 99 | a readiness on a row never observed | PLAN §12 → stage 1, readiness's first writer |
| 118, 119, 120, 121, 122 | the first sender and topics by principal | PLAN §12 → stage 1 |
| 143, 145 | the engine after a refused start; who may import the clock library | PLAN §12 → stage 1, the engine |
| 144 | a routine never deletes a queue | PLAN §12 → stage 2, the clock |
| 149, 153 | the additions report's subject grammar; the first real office runs the report | PLAN §12 → stage 1, the first office |
| 50 | "a changed signature is `drop function if exists`" | a rule of the chain's contract text (`foundation/contracts/the-chain.md` §3) |
| 10, 19, 45, 56, 131, 140, 151, 155, 175, 201, 202, 203 | limits named with their reason at the source, no owner: each stays as its piece wrote it | PLAN §12, the row "the bench's own named limits" — read here before that part is changed |
| 200 | the construction door's craft reference does not stand in the tree | outside the foundation: the door's owner — named to him once |

Its 22 rows `RULE` were checked against the chain's contract text: the ones that bind a builder of the chain are in
it (§3, §8); 17 — "stage and commit in one command" — was added to §8 item 5; 44, 135, 150, 154, 159 and 163 are
not the chain's and stand where they were written (piece 6's contract, PLAN §6, piece 11's and piece 12's
contracts, BUILD.md).

What the stage's two audits added (piece 14's SPEC §6.5, §6.7, §6.9) has its rows in PLAN §12 beside these.


Sources: `stage-0/BUILD.md` (§6, lines 119–915; header 13–15) = **B**; `PLAN.md` = **P**; `stage-0/piece-N/SPEC.md` = **SN**.
Classes: HOME §12 / HOME §8 / HOME §6 / CLOSED / FOR 14 / RULE / NOT TAKEN / NO HOME.
NO HOME rows carry a sub-tag: **(owner named)** = the source names a later stage/piece and PLAN §12/§8/§6 does not carry it;
**(limit)** = named open with no owner in the source; **(obsolete?)** = refers to the old system / old company database, which PLAN says does not exist (P 1030, 1195) — the lead decides whether it dissolves.
"also P §2x" = PLAN states it outside §12/§8/§6 (not counted as a home by the brief's rule).

| # | piece | source | what is left (≤25 words, source's own) | class | where it lands (quoted, with line) |
|---|---|---|---|---|---|
| 1 | 0b | B 132 | "B41's need … is weighed before piece 12" | CLOSED | B 134–135 "eleven sentences marked [0b] entered PLAN.md, B41's wall among them" |
| 2 | 1 | B 150–151 | "piece 14's audit by two auditors is this piece's GPT pass too" | FOR 14 | also P 1253 "1, 2 \| the GPT auditor's pass on pieces 1 and 2" → "piece 14"; B 912–913 |
| 3 | 1 | S1 282–284 | refused.json test vs `tools/hooks/ledger-identity.json` — "It leaves with the old system at stage 5" | NO HOME (owner named; obsolete?) | P §6 stage 5 (1030–1083) silent; no §12 row |
| 4 | 2 | B 171 | "the GPT pass is owed at piece 14, as piece 1's" | FOR 14 | P 1253 (as row 2) |
| 5 | 2 | S2 448–450 | "Open, owed before the stage closes (piece 13): … a way to make a lock anew on purpose" | CLOSED | B 719–723 (13a) "`lock <piece> --anew <reason>` adds the reason…"; P 1249 "2 \| a lock cannot be made anew" → piece 13 |
| 6 | 3 | B 193–194 | "For piece 4: the ledger's kind takes ledger and schema only … decided in piece 4's contract" | CLOSED | B 207–209 "the passes write no ledger row — the ledger's kind and row 0 stand" |
| 7 | 3 | B 194–195 | "For piece 5: the command's green run on its real target is first made there" | CLOSED | B 237–238 "`pnpm foundation:chain up` is green on its real target" |
| 8 | 3 | B 195–196; S3 327–328 | "For piece 14: the bench's own connections take the driver's PG* variables" | CLOSED | re-routed by P 1248 "3 \| the bench's own connections take the driver's environment variables \| piece 13"; done B 745–748 (13b) |
| 9 | 3 | B 191; S3 §12 | findings "the rest written down with the reason (SPEC §12)" | NOT TAKEN | S3 §12 (line 294 ff.) |
| 10 | 3 | S3 384–386 | "Left open, said: … PGPASSWORD or ~/.pgpass; NODE_PG_FORCE_NATIVE ends the process …; a session's own end() failing" | NO HOME (limit) | repeated as open in S13 252–256 (§6.2.3); no §12/§8/§6 |
| 11 | 3 | S3 34, 155 | "what stage 5 needs is stage 5's contract" / "what the runner may reach there is that stage's contract" | HOME §6 | P 1032–1035 "part 27 builds the production entry — the same runner … its one target named once" |
| 12 | 4 | B 218–219 | "For piece 5: db/functions/ and db/reference/ are made with a .gitkeep each" | CLOSED | S5 11, 127; `git ls-files db/reference db/functions` lists both `.gitkeep` |
| 13 | 4 | B 219–220 | "every vocabulary's table carries its mark; no range type and no extension inside os" | RULE | BUILD-only; the mark is enforced by the pass (B 213–214); P §2 A 64–67 defines vocabularies, not the mark |
| 14 | 4 | B 220–221 | "the command's first green run on its real target is made there" | CLOSED | B 237–238 |
| 15 | 4 | B 221 | "the row-security statement gets its first real case with the roles" | CLOSED | S5 313 "the row-security case is two runs" |
| 16 | 4 | B 221–223; S4 512–515 | "For piece 6: the snapshot reads floats with extra_float_digits said, and owners and grants that create or replace keeps" | CLOSED | B 283–284 "its own ten settings … every object … with its owner and effective grants"; S6 167 `extra_float_digits = 3` |
| 17 | 4 | B 223–225 | "For whoever commits beside another session: … stage and commit in one command" | RULE | BUILD-only (no PLAN line) |
| 18 | 4 | B 217–218; S4 §12 | "what is not built is written there with its reason" | NOT TAKEN | S4 §12 (356 ff.) |
| 19 | 4 | S4 521–524 | "Left open, said: another session that commits a function … fails that file — a false red"; reset role "not measured" | NO HOME (limit) | — |
| 20 | 5 | B 251–253 | "For piece 6: owners, grants, default privileges, the roles' attributes, memberships and settings … are its to see" | CLOSED | B 286–288 "a grant, the owner of os and of one object in it, a role's attribute, a login's own setting" |
| 21 | 5 | B 253–255 | "an owner changed on os … must turn its proof red … its contract says where the proof stands before a restored database is believed" | CLOSED | B 287–288; S6 §8 305–314 |
| 22 | 5 | B 255 | "the file of passwords is never in a snapshot" | CLOSED | B 270 "No secret, no volatile identifier" |
| 23 | 5 | B 255–256 | "the real chain's files are still not under a lock (piece 2's F4)" | CLOSED | B 288–290 "F4 is decided … an applied schema file of the real chain is under the lock" |
| 24 | 5 | B 256–258 | "For piece 7: the allow-list names net, the 163 functions…, the privileged extensions…, a login's own persistent setting, … advisory lock, … pg_read_all_data" | CLOSED | B 401–403 "The real text … is the one allow-list"; per-item not re-checked (UNVERIFIED item by item) |
| 25 | 5 | B 258–259 | "For stage 5: the loopback trust inside the database container" | HOME §6 | P 1039–1040 "the loopback `trust` inside the database container" |
| 26 | 5 | B 259 | "the installing role and its createrole_self_grant" | HOME §6 | P 1040 "the installing role and its self-grant" |
| 27 | 5 | B 259–260 | "the extensions closed in the platform's configuration" | HOME §6 | P 1037–1038 "the privileged extensions closed in the platform's configuration" |
| 28 | 5 | B 260 | "the platform's statement logging and the secret store" | HOME §6 | P 1040 "statement logging, the secret store for the logins' passwords" |
| 29 | 5 | B 246–250 | "temporary objects, large objects, and the platform's privileged extensions … pinned, not closed … into os too" | HOME §12 | P 1267 "5, 13c \| temporary objects, large objects and the privileged extensions open to every login" → "stage 5 (closed in the platform's configuration, or pinned by a case)" |
| 30 | 5 | S5 499–501 | "a login may give itself a persistent setting … piece 7's to enumerate and stage 5's to close" | NO HOME (owner named) | stage-5 half absent from P 1036–1046 and §12; piece-7 half CLOSED (B 397–399) |
| 31 | 5 | S5 500–501 | "may hold an advisory lock, the chain's own key among them … stage 5's to close" | HOME §6 | P 1047–1049 "the lock functions, the notify function and temporary objects are taken from PUBLIC and given by name" |
| 32 | 5 | S5 501–503 | "what else the platform's logging and audit extensions write is stage 5's, with the secret store" | HOME §6 | P 1040 "statement logging, the secret store" (audit extensions not named — partial) |
| 33 | 5 | S5 556–557 | "No second audit round: the corrections rest on their tests … and on the stage's audit (piece 14)" | FOR 14 | no §12 row |
| 34 | 5 | B 250–251; S5 §11 | "what is not built is written there with its reason" | NOT TAKEN | S5 §11 (365 ff.) |
| 35 | 6a | B 276–278 | "Open from piece 2's audit (F4), decided in this piece's contract before its tests" | CLOSED | B 288–290; S6 §7 |
| 36 | 6a | B 297–299; S6 §7 298–303 | "For a later piece that changes the chain: its expected text goes in with piece 6's lock made again … changes the cases that count the real chain's files" | RULE | BUILD/SPEC-only (P §2 K 416–419 states the lock in general, not this) |
| 37 | 6a | B 299–301; S6 §11.2 383–393 | "the piece whose file first makes an aggregate, an operator, a collation or an object outside os gives that kind its lines … gets a schema os_owner owns" | RULE | BUILD/SPEC-only |
| 38 | 6a | B 301–304 | "For piece 7: … alter role all … crashes the server; the installer reads pg_authid; LEAKPROOF refused; supabase_read_only_user reads the ledger; … tablespace" | CLOSED | S7 fact 11 (105), 95, 236, 292, 296; onward to stage 5 via P 1268 |
| 39 | 6a | B 304–306; S6 §11.2 405–406 | "For piece 13: the bench command runs chain up and then snapshot --check …, and owns the instance's life — cleanup … hardened there (Sol's B5)" | CLOSED | B 805 (13d) "the chain from nothing, the three committed texts equal"; B 750–752 (13b) cleanup; P 1251 "6a \| the bench modules' cleanup" → piece 13 |
| 40 | 6a | B 306–308; S6 §8 312–313 | "For piece 14 …: a database not built here … is believed … only when the chain is green and the snapshot is equal" | FOR 14 | no §12 row; principle stated in P §2 K 425–427 |
| 41 | 6a | B 306–308 | same, "For … stage 5" | HOME §6 | P 1060–1061 "the instance is believed only when the chain is green and the texts are equal" |
| 42 | 6a | B 306–308 | same, "For … B72's restore drill" | HOME §6 | P 1071 "a restored database is believed on its snapshot, its rows and its logins" |
| 43 | 6a | B 308–309; S6 §9 322–323 | "the company's installing role and platform roles differ … that database's expected text is decided at stage 5" | HOME §6 | P 1060 "Its expected texts — snapshot, outside, separation — are written for that platform and held by a lock" |
| 44 | 6a | S6 §11.2 410–412 | "B7 … ⚠ UNVERIFIED that the value is the platform's public default … later probes mask before they hash" | RULE | SPEC-only |
| 45 | 6a | S6 332–333 | "Kinds not measured on the bench … ranges, materialized views, partitioned tables, rules, foreign tables. … none has a case" | NO HOME (limit) | (row 37's rule covers the first piece that meets one) |
| 46 | 6a | B 296–297; S6 §11.2 | "the rest are named with their reasons (§11.2, §9)" | NOT TAKEN | S6 §11.2 (379–418) |
| 47 | 6b | B 328–331; S6b §7 239–242 | "an applied schema file of the real chain is not edited — a correction is a new file — unless the lead moves from.txt in a lock commit" | RULE | P §2 A 60–61 "an applied file is never edited" (states the end rule, not the from.txt exception) |
| 48 | 6b | B 330–331; S6b §7 241–242 | "no move after the first database that is not disposable" — "(stage 5 writes that rule where the delivery is decided)" | NO HOME (owner named) | P §6 stage 5 (1030–1083) never names from.txt; grep `from.txt` in PLAN: 0 hits |
| 49 | 6b | B 336–338 | "For the piece that first changes a populated table (stage 1): … lifts the force … and puts it back in the same file" | HOME §12 | P 1258 "6b \| … forced row security lifted and put back in the same file" → "stage 1, the first such piece" |
| 50 | 6b | B 338 | "a changed signature is drop function if exists" | NO HOME (owner named) | omitted from P 1258; P §2 A 63 says only "a changed signature is a versioned change, not a silent replace" |
| 51 | 6b | B 338–339 | "a change that means to alter what rows hold commits the difference it expects (SPEC §9)" | HOME §12 | P 1258 "the first versioned change to a populated table commits the difference in rows it expects" |
| 52 | 6b | B 339–341 | "For the piece that first gives the real chain a table (piece 8): it writes …/real/rows.sql" | CLOSED | B 515–520 "6b's debt, paid otherwise than worded" |
| 53 | 6b | B 341–342; S6b §10.2 306–311 | "For a piece whose file first makes a json column: it decides that column's reading in its own contract" | RULE | BUILD/SPEC-only (P §2 A 76 states the jsonb convention only) |
| 54 | 6b | B 342–344; S6b §10.2 321–326 | "For piece 13: the bench command runs the real chain's upgrade on the candidate commit — from.txt … its ancestor, rows.sql given … seen given, every step stopping the run" | CLOSED | B 809–811 (13d); P 1250 → piece 13 |
| 55 | 6b | B 344; S6b 324–325 | "a moved from.txt accepted only with its reason" | CLOSED (partly) | S13 585–587 "from.txt moved is the lead's rule … The command shows from= … it judges none" |
| 56 | 6b | B 344–345 | "the snapshot's own readers still spread a list into a call … noted for whoever meets one" | NO HOME (limit) | S13 16–17 "duty 13 (the snapshot readers spreading a list into a call) is noted there and owed by nobody" |
| 57 | 6b | S6b §9 262–263 | "The company's move (stage 5) and the restore drill (B72) prove their rows by their own means" | HOME §6 | P 1071 "a restored database is believed on its snapshot, its rows and its logins" |
| 58 | 6b | B 335–336; S6b §10.2 | "the rest named with reasons (§10.2 …)" | NOT TAKEN | S6b §10.2 (304–328) |
| 59 | 6c | B 371–373; S6c §7 293–297 | "the piece that first changes anything outside os changes the locked case that holds the real text empty … adds … a case that reads that thing's final state" | RULE | BUILD/SPEC-only; first applied by 7b (B 460–462) |
| 60 | 6c | B 373–374 | "an object of the chain's outside os still gets a schema os_owner owns" | RULE | BUILD-only (same as row 37) |
| 61 | 6c | B 374; B 366 | "For piece 7: the installer's reach outside as measured (fact 6)" — incl. "grant select on auth.users to anon" | NO HOME (owner named) | not seen taken: piece 7's note (B 394–433) and S7 have no `auth.users` hit (grep); no §12 row — UNSETTLED |
| 62 | 6c | B 374–375 | "For piece 9: a row written into realtime.messages lands in a partition named for the day — a file of the chain does not write there" | CLOSED | piece 9's files write no row (S9 §9 248–255); the day point moved on: P 1261 "the row's day" |
| 63 | 6c | B 375–378 | "For piece 13: the bench command keeps the fresh instance's inventory, refuses one that holds a line marked in, and runs outside --check … after the build and after the … upgrade" | CLOSED | B 804–811 (13d); S13 §8.4 steps 03, 06, 17, 23; P 1250, 1265 |
| 64 | 6c | B 379–380 | "For stage 5: no inventory is taken of the company's database before its digests are keyed" | HOME §12 | P 1264 "6c \| no inventory of the instance before its digests are keyed \| stage 5"; also P 1046 |
| 65 | 6c | B 380; S6c §9 337–338 | "a role named os_… that stood before the chain would be read as the chain's" — "owed by the bench command (13) and stage 5" | NO HOME (owner named) | bench half CLOSED (P 1265, B 804); stage-5 half not in P 1036–1046 nor §12 |
| 66 | 6c | S6c §9 348–349 | "held lines … under a role that may not [read every table], the call fails — stage 5 decides its own reading" | NO HOME (owner named) | — |
| 67 | 6c | B 369–370; S6c §10.2 | "the rest named with reasons and in the limits (§10.2, §9)" | NOT TAKEN | S6c §10.2 (372–395) |
| 68 | 7 | B 417 | "For piece 7b: SPEC §9.3" | CLOSED | B 448–462 (7b done) |
| 69 | 7 | B 417–420 | "For the piece that first makes a table in os (8): … a column of a type of public (vector) is a depends line, and the dashboard's grants to authenticated are lines, each accepted in that piece's lock commit" | RULE | conditional; piece 8 met neither (S8 grep vector/dashboard: 0 hits); BUILD-only |
| 70 | 7 | B 420–421 | "For piece 9: the installer may add a table it does not own to supabase_realtime; a member of the new side is a publishes line" | CLOSED (not met) | piece 9's design adds no table to a publication (S9 §9 231–241); that the real separation text holds no `publishes` line for the new side: UNVERIFIED |
| 71 | 7 | B 421–423; S7 §10.2 443–445 | "For piece 13: … runs separation --check … and calls the chain's commands as the tests do (node …/cli.ts)" | CLOSED | S13 63–66 (§3 decision 5); S13 §8.4 steps 07, 24 |
| 72 | 7 | B 424–425; S7 §9.1 339–341 | "For stage 5 …: nothing of any runtime logs in as the installer" | HOME §12 | P 1268 "7 \| nothing of any runtime logs in as the installer" → "stage 5" |
| 73 | 7 | B 425; S7 §9.1 340–341 | "and the frozen archive's objects do not run with a power" | NO HOME (owner named; obsolete?) | P 1195 "there is no archive and no earlier system"; not in §12/§6 |
| 74 | 7 | B 425–426 | "the platform's superuser takes PUBLIC's USAGE on net back" | HOME §6 | P 1039 "PUBLIC's USAGE on `net` taken back" |
| 75 | 7 | B 426; B 484 (7b) | "PUBLIC holds EXECUTE on no definer function of the old schemas (7b's file, read there)" | NO HOME (owner named; obsolete?) | not in P 1036–1046; covered only by the generic P 1263 "every point of the company's platform" |
| 76 | 7 | B 426–427 | "the signing setting … (app.settings.jwt_secret) is not readable by a new login" | HOME §6 | P 1042–1043 "the signing setting unreadable to a service login" |
| 77 | 7 | B 427 | "who holds REPLICATION" | HOME §6 | P 1043 "who holds REPLICATION" |
| 78 | 7 | B 427–428 | "alter role all set …, which stops this server …, is tried on a disposable copy … never on the company" | HOME §12 | P 1268 "`alter role all … set` stops the server" → "stage 5"; P 1045 |
| 79 | 7 | B 428–429 | "the company's own real text is written, read with SELECT only" | HOME §6 | P 1060 "Its expected texts — snapshot, outside, separation — are written for that platform" |
| 80 | 7 | S7 §9.4 369–371 | "Three roles read the new side whole and pass row security (postgres, supabase_etl_admin, supabase_read_only_user) … where their passwords live on the company's server is stage 5's question" | NO HOME (owner named) | P 1051 names only "its superuser's password" |
| 81 | 7 | B 417; S7 §10.2 | "the rest named with reasons (§10.2)" | NOT TAKEN | S7 §10.2 (435–452) |
| 82 | 7b | B 472–475 (corrected B 521–523) | "For every later piece that adds a file to the real chain: it writes the file first … commits it after the lock commit" | RULE | BUILD-only |
| 83 | 7b | B 475–478 | "For the pieces that use them (9 the broadcast …): … tried on this bench with PUBLIC's taken away first" | CLOSED | S9 66, 168 "With PUBLIC's EXECUTE on pg_notify() taken away …" |
| 84 | 7b | B 475–478 | same, "(… 10 the clock …)" | CLOSED | B 615–616 "the trial this file's own note of 7b orders … All three closed tests-first"; B 621 the closed-platform test |
| 85 | 7b | B 475–478 | same, "the stage-1 piece that builds the claim of parts and the wake" | HOME §12 | P 1259 "7b, 10 \| what a login needs of the lock functions and pg_notify() is granted by name" → "stage 1, the piece that builds the claim and the wake" |
| 86 | 7b | B 479–481; S7b §9.4.1 | "the file's own selection is run before the chain's first file (…stage-5-premeasure.sql; 0 rows today) — if it is not 0 the chain is not started" | NO HOME (owner named) | not in P 1036–1046 "Before the chain's first file:" list |
| 87 | 7b | B 481–483; S7b §9.4.3 | "the old window is not installed or re-sealed with its present SQL once the chain's roles stand" | NO HOME (owner named; obsolete?) | — |
| 88 | 7b | B 483–484; S7b §9.4.4 | "afterwards EXECUTE on every old routine is read for the four logins and dxb_gateway, direct, inherited and through SET ROLE" | NO HOME (owner named; obsolete?) | — |
| 89 | 7b | S7b §9.3 323–324 | "The PostgREST half of T2.6 … no HTTP call is made … The first screen's stage tries the API" | NO HOME (owner named) | P §6 stage 1 (982–1006) does not name it |
| 90 | 7b | B 471–472; S7b §9.3 | "the rest named with reasons (§9.3)" | NOT TAKEN | S7b §9.3 (316–328) |
| 91 | 8 | B 496–497 | "Moved to stage 1, with the engine that beats: the probe's door, the reader and its states, the interval" | HOME §6 | P 994 "the liveness reader" (stage 1); interval and probe cost: P §8 item 12 "The beat interval … what a probe costs" |
| 92 | 8 | B 524–528 | "For every later piece that adds a door: its file is in db/functions/ alone; every relation … named with its schema … completed by piece 9" | RULE | see row 107 |
| 93 | 8 | B 528–529 | "For piece 9: the first upgrade that carries rows through new files is yours — run piece-8/evidence/real-upgrade.sh" | CLOSED | S9 §10 304–306 "the real chain's upgrade … carries the three rows" |
| 94 | 8 | B 529–531 | "For piece 13: the bench command's verdict on a database is the snapshot's, never CHAIN_GREEN alone …; it gives real/rows.sql and sees the rows given" | CLOSED | S13 578–580; B 809–810; P 1265 |
| 95 | 8 | B 531–533 | "For the stage's audit (14): whether the functions pass should strip every grant of a function before its file runs" | FOR 14 | P 1257 "8 \| whether the functions pass strips a function's grants" → "piece 14"; B 913–914; P 972–973 |
| 96 | 8 | B 533–534 | "pg_maintain holds MAINTAIN on the table without a grant … (not tried: whether a member could lock the table and stall beats)" | FOR 14 | P 1266 "8; the cut, stage 3 \| pg_maintain on the liveness table" → "piece 14" |
| 97 | 8 | B 534–535 | "For stage 1: the reader shows a login that holds EXECUTE on the door and has no row" | HOME §12 | P 1260 "8 \| the liveness reader shows a login with no row" → "stage 1, liveness" |
| 98 | 8 | B 535 | "a beat counts when its transaction commits" | HOME §12 | P 1260 |
| 99 | 8 | B 535–536 | "whether a readiness may stand on a row never observed is decided with readiness's first writer" | NO HOME (owner named) | not in P 1260; P N.1 534 defines readiness, not this question |
| 100 | 8 | B 536 | "a second process of one login falls on one row" | HOME §12 | P 1260 "a second process of one login" |
| 101 | 8 | B 536–538 | "For stage 5: through a pooler session_user is not measured — each service runs select session_user, current_user …" | HOME §6 | P 1043–1044 "`session_user` through the chosen endpoint with each service seen to move only its own liveness row" |
| 102 | 8 | S8 §10.1 300–301 | "for stage 5, the delivery says so" (the verdict is the snapshot's) | HOME §6 | P 1060–1061 |
| 103 | 8 | S8 §8.7 267–268 | "The installer holds USAGE on os without being named … For the stage's audit." | CLOSED | S8 §10.3 329 "the installer's USAGE on os is pg_read_all_data's" |
| 104 | 8 | S8 §10.5 391–392 | "No second audit round: the corrections' tests and the corrected file are unaudited … The stage's audit (piece 14) reads them." | FOR 14 | no §12 row |
| 105 | 8 | S8 §10.4 | not taken (verifying owners inside chain up; capacity rule; dblink) | NOT TAKEN | S8 §10.4 (354–363) |
| 106 | 9 | B 572–575 | "9b, owed before the stage closes — the snapshot reads every policy of a table a chain role is granted on" | CLOSED | B 587–591 (9b done) |
| 107 | 9 | B 563–568; S9 364–369 | "The rule for every door of os, whole: … db/functions/ alone; security definer set search_path = pg_catalog, pg_temp; … no polymorphic, reg* or refcursor parameter" | RULE | P states only "db/functions/ — one file per door function" (P 62); grep PLAN `search_path`, `pg_temp`, `polymorphic`, `refcursor`: 0 hits |
| 108 | 9 | B 569–572 | "For every later piece that adds a real file: it reaches snapshot, outside, upgrade, separation …, roles, liveness, broadcast — every directory's files are run … before the lock commit" | RULE | BUILD-only |
| 109 | 9 | B 575–577 | "stage 1, identity: sign-up is open on the bench and in the company's configuration" | HOME §12 | P 1261 "9 \| sign-up open; …" → "stage 1 — identity"; also P §2 A 93–97, P 1037 |
| 110 | 9 | B 577 | "the read policy admits every signed-in client (a case holds it as OPEN)" | HOME §12 | P 1261 (with sign-up); also P §2 A 95 "a read policy admits his principal, not 'every signed-in client'" |
| 111 | 9 | B 577–578 | "stage 1, the first sender: a 'look' can be lost (an acknowledged subscription is not yet a live one)" | HOME §12 | P 1261 "a 'look' lost between an acknowledged and a live subscription"; P §8 item 12 |
| 112 | 9 | B 578 | "the tenant's limits" | HOME §12 | P 1261 |
| 113 | 9 | B 578 | "a topic's length" | HOME §12 | P 1261 |
| 114 | 9 | B 578–579 | "the caller's time zone deciding the row's day" | HOME §12 | P 1261 "the row's day" |
| 115 | 9 | B 579 | "a door that sends holds a lock on the platform's table until it ends" | HOME §12 | P 1261 "the lock a sending door holds" |
| 116 | 9 | B 579–580 | "stage 5: whether the installer there is an inheriting member of the table's owner" | HOME §6 | P 1044–1045 "whether the installer inherits from the broadcast table's owner" |
| 117 | 9 | B 580–581 | "every platform upgrade: a column of realtime.messages that a policy or the view names cannot be retyped or dropped until they are — tried on the bench" | HOME §6 (partial) | P 1053–1054 "how the platform … upgraded on a live instance is rehearsed on the twin" — the realtime-column point itself is not named |
| 118 | 9 | S9 §8 201 | "Stage 1 (the first sender): the envelope" | NO HOME (owner named) | not in P 1261 |
| 119 | 9 | S9 §8 201 | "whether a failed send undoes the door's work (§4.2)" | NO HOME (owner named) | not in P 1261 |
| 120 | 9 | S9 §8 201–202 | "a wake is sent with the statement NOTIFY, never pg_notify(), and is a hint — any role may send one" | NO HOME (owner named) | not in §12; stands beside P 1259, which grants `pg_notify()` by name |
| 121 | 9 | S9 §10 405–412 | "a client's send answers 'ok' before the service has judged it"; "whether an os: burst drops dxb: messages was not"; "which characters and event names the service treats specially was not measured" | NO HOME (owner named) | P 1261 carries only limits/length/day/lock |
| 122 | 9 | S9 §10 413–414 | "Stage 1 (topics by principal): a read policy that looks into a table of os is evaluated as authenticated — the first grant on os to a role that is not the chain's" | NO HOME (owner named) | not in §12/§6; P §2 A 95 adjacent |
| 123 | 9 | S9 §10 415–417 | "Stage 5: … what the installer already holds on os before the file runs (the file's closing REVOKE takes a grant of the same grantor away)" | NO HOME (owner named) | not in P 1036–1046 |
| 124 | 9 | S9 §10 381–384 | "os.broadcast does not fix row_security or the time zone itself … both are settled with the first door that sends" | NOT TAKEN | reason S9 §10 382–384; time zone also HOME §12 (P 1261 "the row's day") |
| 125 | 9 | S9 §8 205 | "Piece 13: the outside check runs before any client connects, or on an instance of its own (fact 11)" | CLOSED | S13 §8.4: outside checks at steps 06/23, battery (clients) at step 26 on a later instance |
| 126 | 9 | S9 §8 206–207 | "The stage's audit (14): the separation text prints the membership in anon and not what it carries; whether it should; whether the snapshot should read every policy the chain makes" | FOR 14 | no §12 row; the anon membership was removed by the redesign (S9 239–241: "no membership in anon") and the policy half was taken by 9b (B 587–591) — likely moot |
| 127 | 9 | S9 §9 218–219 | "No GPT auditor has read this piece; the stage's audit (14) is owed that." | CLOSED | S9 §10 319 "GPT-6.2 Sol at xhigh, this time to its end"; B 582–585 |
| 128 | 9 | S9 §10 425–426 | "No second audit round: the corrections' tests and the corrected policies are read by the stage's audit (14)" | FOR 14 | no §12 row |
| 129 | 9 | S9 §8 208–210 | "on the bench anon holds TRUNCATE on 60 tables of the old public … to be read on the company in stage 5" | NO HOME (owner named; obsolete?) | — |
| 130 | 9b | B 592–594; S9b §4 67–73 | "what a predicate's names resolve to (… column types, the body of realtime.topic()) … not lines … what a hand may change between two builds on the company is stage 5's to weigh" | NO HOME (owner named) | not in P 1036–1046 / §12 |
| 131 | 9b | B 594; S9b §4 63–66 | "the grants to platform roles on a tied table are not lines of the snapshot" | NO HOME (limit) | (piece 6c's inventory sees a build change them — S9b 66) |
| 132 | 9b | S9b §4 74–75 | "Who passes row security without a policy — … the platform's roles, the separation text's ground (piece 7) and stage 5's" | NO HOME (owner named) | REPLICATION only (P 1043); bypass-RLS roles not named |
| 133 | 10 | B 616–621; S10 §9.6.1–2 | "Open, for stage 5 — … its superuser gives three by name — pg_try_advisory_lock(bigint) to the installer …, pg_advisory_xact_lock(bigint) to os_owner and to os_engine" | HOME §6 | P 1038–1039 "the chain's own lock function given to the installer by the platform's superuser"; P 1041–1042 "the transaction-lock function given to the owner and to the engine's login" |
| 134 | 10 | B 616–617 | "comes back to PLAN.md §2 A and §2 F" | HOME (P §2 A) | P 89–91 "Adapted by what stage 0 measured (piece 10) … eighteen narrow rights in os_clock"; §2 F carries no sentence of it (grep) |
| 135 | 10 | B 622–624 | "For the stage-1 piece that builds the claim of parts and the wake, and every later piece: read this file's Done notes for a sentence that names your piece" | RULE | stated: P 954–955 "the notes earlier pieces left for it are read first" |
| 136 | 10 | B 624–626 | "For every later real file: the rows text reads every table … a rows proof is taken with the engine stopped" | RULE | BUILD-only |
| 137 | 10 | S10 §6.8 263–266 | "The proof is taken with the engine stopped — stage 5's to arrange" | NO HOME (owner named) | not in P 1030–1083 |
| 138 | 10 | B 626–627 | "a test that imports a module by name cannot be locked before the module is committed" | RULE | BUILD-only |
| 139 | 10 | B 627–628 | "Left open …: the library's upgrade step is not built (its preconditions are written)" | HOME §12 | P 1262 "10 \| the pool's ceiling; the clock library's upgrade step" → "stage 2 (the clock)"; also P 1053–1054 |
| 140 | 10 | B 628 | "the login can still stall its own clock" | NO HOME (limit) | — |
| 141 | 10 | B 628–629; S10 §9.6.3, §9.7 | "a second version row only the owner can write" | NOT TAKEN | reason S10 §9.7 433–434 |
| 142 | 10 | B 629 | "the pool's ceiling is stage 1's" | HOME §12 | P 1262 → "stage 1 (the engine)" |
| 143 | 10 | S10 §6.10 270–271 | "After a refused start the library's pool stays open … the engine of stage 1 must end the process, not retry in place" | NO HOME (owner named) | — |
| 144 | 10 | S10 §6.5 258–259 | "deleteQueue() hides a refusal … Stage 2's routines do not delete queues" | NO HOME (owner named) | — |
| 145 | 10 | S10 §9.5 366–368 | "For stage 1: a dependency rule — only foundation/clock imports pg-boss — is the engine's to keep" | NO HOME (owner named) | grep PLAN "foundation/clock": 0 hits |
| 146 | 10 | S10 §9.6.5 425–426 | "T1.8 runs the old clock with its cron loop off … measured once …, not locked" | NO HOME (limit; obsolete?) | — |
| 147 | 10 | S10 §9.7 437–438 | "The corrections' tests and the corrected files are unaudited; the stage's audit (piece 14) reads them." | FOR 14 | no §12 row |
| 148 | 10 | S10 §9.7 | not taken (wrapper; version-row check; maintenance as owner) | NOT TAKEN | S10 §9.7 (428–438) |
| 149 | 11 | B 652–654; S11 §8 209–212 | "two subjects where one is the first words of the other are not told apart … how a subject is written in a file's name is frozen with the first real office" | NO HOME (owner named) | not in §12/§6; P §2 M 489–491 ("The contract's final form comes from two real offices") adjacent |
| 150 | 11 | B 654–655; S11 §8 228–232 | "the folder, the subject and the range's direction are trusted, and the lead checks them on every run" | RULE | SPEC/BUILD-only |
| 151 | 11 | B 655 | "PATH is trusted" | NO HOME (limit) | — |
| 152 | 11 | B 655–656; S11 §8 222–224 | "measured on git 2.53 only, no minimum git named. For piece 13: weigh whether the bench command names a minimum git" | CLOSED | S13 60–62 "No minimum git is named … The command prints the versions of git, node and pnpm"; B 802 |
| 153 | 11 | B 656–658 | "For the first real office (stage 1's job type): run this report …, read every chain and generated line, and name each outside path" | NO HOME (owner named) | not in §12/§6 stage 1; stated in P §2 M 482–484 "Each is then either moved in, or named as a change to the foundation" |
| 154 | 11 | B 658–659 | "For every later piece — the lead's lesson: a piece is not light because it only reads" | RULE | BUILD-only (repeated S13 72–73) |
| 155 | 11 | S11 §10 266–267 | "Not measured: a repository git rejects for its owner would come out as a failure, not a refusal" | NO HOME (limit) | — |
| 156 | 12 | B 702–704 | "For stage 1's seat runner: a new server per run is set only after the old one is removed … never the same key set again" | HOME §12 | P 1255 "12 \| a tool server is never set again under a held key" → "stage 1, the seat runner" |
| 157 | 12 | B 703–704 | "the files of foundation/seat/src/ are the first maker's trial, not the seat's shape" | HOME §12 | P 1255 "the trial's files are no interface of the seat" |
| 158 | 12 | B 704–707 | "For the wall (0b, B41), as its own locked tests …: the runner's environment through /proc; the bench's password file; the login file; the bench's port; the repository; … messaging token and socket" | HOME §12 | P 1254 "12 \| what the bare seat reaches …" → "stage 1, the wall (0b)"; P §8 item 1 |
| 159 | 12 | B 707–708 | "Until those are green the plan says 'cannot read' of none of them" | RULE | stated: P 151–153 "the list alone does not stop a shell … — the wall below must"; S12 231–233 |
| 160 | 12 | B 708–709 | "For the model door's contract: the maker's line on offering claude.ai login in third-party products is read at the maker's terms" | HOME §12 | P 1256 "12 \| the maker's line on claude.ai login …" → "stage 1, the model door's contract" |
| 161 | 12 | B 690–694 | "Not measured — said plainly: the bench's password file and the subscription's login file" | HOME §12 | P 1254 (the wall's row names both) |
| 162 | 12 | B 686 | "its messaging token and socket (what they open: not measured)" | HOME §12 | P 1254 "what the runtime's own messaging token and socket open" |
| 163 | 12 | S12 §7 196–197 | "A new version of the runtime is tried again before a seat runs on it" | RULE | SPEC-only (P §8 item 19 is about further makers, not versions) |
| 164 | 12 | B 699; S12 §10 253–260 | "four findings not taken with their reasons" | NOT TAKEN | S12 §10 |
| 165 | 13a | B 732; S13 §5.6 | "Not taken, with reasons: SPEC §5.6" | NOT TAKEN | S13 177–183 |
| 166 | 13a | B 732–733 | "Known and left: a reason may hold a format character or … a lone surrogate" | CLOSED | B 867 "a reason holds no format character and no lone surrogate" |
| 167 | 13a | B 733 | "--rev given twice still keeps the last" | FOR 14 | S13 §9.6 944–945; not in B 902–904's list; no §12 row |
| 168 | 13a | B 735–736 | "For 13b: … locks 1 and 5–10 are made again after it" | CLOSED | B 754 "c299477b the seven locks whose inputs changed (1, 5–10)" |
| 169 | 13b | B 742–744; S13 §6.1 | "PLAN §12's row stays open as 'named with what was tried', and 13d's command runs the witness … beside every full run" | CLOSED | B 811–812 (witness beside the run); cause found B 879–886; P 1252 |
| 170 | 13b | B 756–758 | "Open, for piece 13's one audit to weigh: an address whose own query gives an empty value … lets the planted variable back in" | CLOSED | B 864–866; S13 §9.8.1 962–972 |
| 171 | 13b | B 759; S13 §6.2.3 252–256 | "PGBINARY is left open on purpose (§6.2.3)" | NOT TAKEN | reason S13 252–254 "it changes nothing of a session" |
| 172 | 13b | B 759 | "no test pins the chain's refusal's words" | CLOSED | S13 §9.3.1 896 "its words pinned"; §9.8.1 972 "pinned through applyChain and snapshotOf" |
| 173 | 13b | B 760 | "that the server sees the two names was not observed" | CLOSED | S13 896–897 "read once from pg_stat_activity in a case"; file `foundation/tests/bench/fixtures/the-names-the-server-sees.ts` exists |
| 174 | 13b | B 760; S13 §6.3.4 286–292 | "Not taken from Sol's B5: §6.3.4" — "Each is named here so that the stage's audit (piece 14) may weigh it again" | FOR 14 | no §12 row |
| 175 | 13b | S13 §6.2.3 254–256 | "NODE_PG_FORCE_NATIVE; PGPASSWORD and ~/.pgpass …; the tests' own in-process clients are not closed" | NO HOME (limit) | — |
| 176 | 13b | B 761–763 | "For 13c: the read login is the bench's …, made through the same one rule" | CLOSED | B 765–772 |
| 177 | 13c | B 789–791 | "Open, for piece 13's one audit: the call answers AUDITOR_SET without reading back that every relation is granted" | CLOSED | B 862–863 "AUDITOR_SET is said after a read-back of the catalogue" |
| 178 | 13c | B 791 | "a second call repairs what it gave and removes nothing a third hand widened" | CLOSED (partly) | the command's look reds it: B 808 "a widened auditor red by its own line"; the call itself unchanged (S13 §9.2 silent on it) |
| 179 | 13c | B 792 | "cannot-log-in is the code hand's reading of 'refused as logins is refused'" | CLOSED | S13 §9.2.1 880; §9.8.2 977–978 "The real cannot-log-in is shown by a login event trigger" |
| 180 | 13c | B 792–795 | "For 13d: granting on os_chain turns the installer's own default grant lines into stored ones … the last look also reads that the auditor holds SELECT on every relation" | CLOSED | B 805–808 |
| 181 | 13c | B 795–796 | "the witness runs beside every full run (§6.1)" | CLOSED | B 811–812 |
| 182 | 13c | B 796–797 | "auditor.json and logins.json outlive the instance … whether down removes them is 13d's to weigh" | NOT TAKEN | B 842–843 "Not removed, with the reason … (§8.3)"; S13 539–541 |
| 183 | 13c | B 783–785 | "That reach is the platform's, open to every login … PLAN §12's row (left by piece 5, landing in stage 5) carries it" | HOME §12 | P 1267 |
| 184 | 13d | B 836–838 | "Open, for piece 13's one audit: five small rules of §8.9 item 7 hold no case" | CLOSED | S13 §9.1.15 865–867 orders them; their words occur in `foundation/tests/bench-command/` (grep: pnpm=absent 1 file, no-rows-text 1, no-run-directory 1, step=removal 3) — that each case is right: UNVERIFIED |
| 185 | 13d | B 838–839 | "the chain's git variables are spelled a second time in the command (called.ts …)" | FOR 14 | S13 §9.6 945; not in B 902–904's list; no §12 row |
| 186 | 13d | B 839–840 | "steps 08, 10 and 11 say a line of their text in their step line" | CLOSED | B 859 "no line of a kept text is said"; S13 §9.1.10 |
| 187 | 13d | B 840–842 | "one strike of the timeout turns it red — until its cause is found a red at battery or locks … is run again and both runs are kept" | HOME §12 | P 1252 "until it is made, the working rule of piece-13/SPEC.md §9.5 item 4" |
| 188 | 13d | B 842 | "cli.ts itself is under no lock (read by the lead, run for real three times)" | CLOSED (partly) | B 856–857 "the real cli.ts says it"; B 889–890 the SIGHUP case through the real CLI |
| 189 | 13d | B 834–835 | "the next instrument — what the server's own sessions and locks say … — is the audit's to weigh" | CLOSED | B 869–871 "every connect … now says where it stopped (CONNECT_STOPPED …), an outside sidecar" |
| 190 | 13d | B 844–845 | "For 13e: piece 13's own lock …; then the whole again — BENCH_GREEN" | CLOSED | B 876–877, 892–895 |
| 191 | 13e | B 885–887 | "The remedy is a root edit of the wall, prepared and not run … his to allow. Until then … port-keeper.py" | HOME §12 | P 1252 "one root edit of the wall, waiting on his word"; P §8 item 2 1116 |
| 192 | 13e | B 895–896 | "this green was measured with the machine's fault held off by the holder; without it a whole run meets the wall about once" | HOME §12 | P 1252 proof column "after the edit, the four ports dialled again" |
| 193 | 13e | B 897–898 | "The lesson kept for every later piece: a new locked directory is judged alone in a clean copy … before any whole is started" | RULE | BUILD-only |
| 194 | 13e | B 899–901 | "Not taken, each with its reason in SPEC §9" (state dir identity; older judge; grandchild group / stop.ts; fourth schema red) | NOT TAKEN | S13 §9.2.3, §9.4.3, §9.1.3, §9.1.9 |
| 195 | 13e | B 902 | "Older than the piece, for piece 14's audit: INSTANCE_ABSENT says nothing of the bench's network" | FOR 14 | no explicit §12 row (P 1266 "the four older findings the cut's status names" — whether these are those: UNVERIFIED) |
| 196 | 13e | B 902–903 | "no rule holds every *.test.ts under a lock" | FOR 14 | as row 195 |
| 197 | 13e | B 903 | "foundation/tsconfig.json lists packages by hand" | FOR 14 | as row 195 |
| 198 | 13e | B 903–904 | "the lock tool stops its runner by SIGKILL" | FOR 14 | as row 195 |
| 199 | 13e | B 904 | "today's real upgrade applies nothing" | FOR 14 | as row 195; its future proof also HOME §12 P 1258 |
| 200 | 13e | B 906–907; S13 §9.8.6 998–999 | "the door's craft reference (references/engineering-craft/codebase-design.md) does not stand in the tree … Named for the door's owner" | NO HOME (owner named) | outside the foundation; no PLAN line |
| 201 | 13 | S13 §9.1.1 809–811 | "Left, said: a change made and undone inside the run is not seen; the installed node_modules are trusted by the battery" | NO HOME (limit) | — |
| 202 | 13 | S13 §9.8.4 983–985 | "Left outside it, said: … the product's own sessions opened in a test's process … the sidecar sees those from outside" | NO HOME (limit) | — |
| 203 | 13 | S13 §8.9.8 789–790 | "Not tested, said: that the command reads neither logins.json nor auditor.json …; the witness's default bound of 10 s" | NO HOME (limit) | — |
| 204 | 14 | B 911–912 | "pieces 9, 10 and 12 passed, or each open finding named as an open condition" | FOR 14 | P 970–971 (same words) — the piece's own duty |
| 205 | 14 | B 913–914 | "its GPT auditor's pass is the one pieces 1 and 2 are owed, and it answers what piece 8 left open" | FOR 14 | P 971–973; P 1253, 1257 |
| 206 | 14 | B 914–915 | "Then the records: the chain's contract text (PLAN.md §2 L), PLAN.md §8, the board row, STATE" | FOR 14 | P 973–974 |

## Reverse check — each PLAN §12 row against its "Left by" note

| P line | §12 row (first words) | Left by | does the note say it? | landing in piece 13: shown done? |
|---|---|---|---|---|
| 1248 | the bench's own connections take the driver's environment variables | 3 | yes — but B 195–196 says "For piece 14"; §12 sends it to 13 (settled S13 19–21) | yes, B 745–748 |
| 1249 | a lock cannot be made anew on purpose | 2 | NOT in piece 2's Done note (B 163–172); it is S2 §10b 448–450 (and B 717, piece 13's cut) | yes, B 719–723 |
| 1250 | the bench command runs the real upgrade … keeps the fresh instance's inventory … | 6b, 6c | yes — B 342–344, B 375–378 | yes, B 804–811; run 5 B 893–894 |
| 1251 | the bench modules' cleanup after a failure | 6a | yes — B 305–306 | yes, B 750–752 |
| 1252 | the intermittent connection timeout of a full run — its cause found | the cut, stage 3; 13b, 13d, 13e | 13b/13d/13e yes (B 739–744, 824–835, 879–886); "the cut, stage 3" is outside BUILD — not checked | cause yes (B 884–885); the remedy and "after the edit, the four ports dialled again" NOT done — waits on his word (B 885–887, 895–896) |
| 1253 | the GPT auditor's pass on pieces 1 and 2 | 1, 2 | yes — B 150–151, 171 | — |
| 1254 | what the bare seat reaches … | 12 | yes — B 704–708 | — |
| 1255 | a tool server is never set again under a held key … | 12 | yes — B 702–704 | — |
| 1256 | the maker's line on claude.ai login … | 12 | yes — B 708–709 | — |
| 1257 | whether the functions pass strips a function's grants … | 8 | yes — B 531–533 | — |
| 1258 | the first versioned change to a populated table … | 6b | yes — B 336–339; but the third item of that sentence, "a changed signature is drop function if exists" (B 338), is left out | — |
| 1259 | what a login needs of the lock functions and pg_notify() … | 7b, 10 | 7b yes (B 475–478); 10 only in part — its note says the chain CANNOT grant these by name for pg_catalog (B 617–618) and its stage-1 sentence is the reading rule (B 622–624). S9 202 says a wake uses NOTIFY, "never pg_notify()" | — |
| 1260 | the liveness reader shows a login with no row … | 8 | yes — B 534–536; omits "whether a readiness may stand on a row never observed" (B 535–536) | — |
| 1261 | sign-up open; a "look" lost … | 9 | yes — B 575–581 | — |
| 1262 | the pool's ceiling; the clock library's upgrade step | 10 | yes — B 627–629 (stage 2 for the upgrade step is PLAN's own assignment) | — |
| 1263 | every point of the company's platform | 5, 7, 7b, 8, 9, 10 | yes in general (B 258–260, 423–429, 478–485, 536–538, 579–580, 616–621); but its "(§6)" list (P 1036–1046) leaves out rows 30, 65, 75, 80, 86–88, 123, 130, 132 above | — |
| 1264 | no inventory of the instance before its digests are keyed | 6c | yes — B 379–380 | — |
| 1265 | the bench command refuses a fresh inventory … verdict … the snapshot's | 6c, 8 | yes — B 375–377, 529–530 | yes — B 804–806; S13 552, 578–580 ("two cases" as named tests: UNVERIFIED) |
| 1266 | pg_maintain on the liveness table; the four older findings the cut's status names | 8; the cut, stage 3 | pg_maintain yes (B 533); "the four older findings" — not from BUILD, not checked | — |
| 1267 | temporary objects, large objects and the privileged extensions … | 5, 13c | yes — B 246–250, 780–785 | — |
| 1268 | nothing of any runtime logs in as the installer; alter role all … | 7 | yes — B 424–428 | — |
