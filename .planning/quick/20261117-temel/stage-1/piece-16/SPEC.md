# B85 — stage 1, piece 16: his sign-in, and the way to a door

The contract of the piece, by the lead (session 9fe313a9, 2026-12-08), from PLAN.md §2 A (the sign-up paragraph),
§2 C and §12 rows 9 and 14, `stage-1/BUILD.md` §6 (16), §3 and §11, `foundation/contracts/the-chain.md` whole,
`piece-15/SPEC.md` (§2 item 1, §7), and `MEASURED.md` beside this file — a measuring helper's record on a bench
instance, each claim with its command; the lead applied the three files of §4 on a fresh instance and called the
way over HTTP itself (§3). The system is built from zero: nothing of an earlier build is opened, read or drawn on.

## 1. What the piece leaves standing

- **Sign-up closed on the bench**, and every other way to an account the platform's sign-in offers over HTTP closed,
  each held by a case. What still makes an account is the platform's admin key and the installer's own login — the
  install step's road.
- **The install step `ceo`** — one generated identity, made with the admin key, bound to the CEO's row of
  `os.principals`; its credential in a file of the bench's, outside the repository.
- **`os.fn_actor()` taught** his sign-in: it answers his principal for a token the platform verified, and nobody for
  every other signed-in client.
- **`os.fn_is_ceo()`** — the one question a rule asks of a signed-in client.
- **The way over HTTP**: the data API serves the schema `os` and no other; `authenticated` may enter `os` and holds
  there only what a door's file grants it — today `fn_is_ceo()`.
- **The broadcast's read rule** admits him alone on a private `os:` topic.
- **The platform's baseline as a committed text** — per-role settings, the extension set and versions, the event
  triggers — red when it moves.

## 2. What is decided here [the lead], with the reason

1. **No separate read schema: `os` itself is exposed, and a door is the unit of what he may reach.** The cut's
   sentence says "the foundation's read schema"; no plan text names one. Every later piece that needs his act calls a
   door over HTTP (`BUILD.md` §10, from Fable), and a door of `os` is the only routine the functions pass keeps, whose
   grants are its file's and whose form a machine judges (`the-chain.md` §3). A second schema of wrappers would stand
   outside all three. So: `authenticated` gets USAGE on `os`; a door he may call says `grant execute … to
   authenticated` in its file and tests who calls. `anon` and `service_role` get nothing: both are refused at the
   schema — the admin key passes row security but not a missing grant (MEASURED §B). No table of `os` is ever granted
   to a platform role; the general case of piece 15 (T1.6) is widened to say so.
2. **The data API serves `os` only.** `public` carries the platform's default grants — whatever anyone makes there is
   on the API at once (PLAN.md §1, decision 1). It is taken out of the API's list with `graphql_public`. The road is
   the in-database one — `alter role authenticator set pgrst.db_schemas`, then the API's two reload notices — because
   the config file's list is read when the stack starts, before the chain has made `os`, and a schema missing then
   fails the start (MEASURED §E).
3. **What `fn_actor()` believes** (MEASURED §C, §D): a claim only on a session whose login is the data API's
   (`authenticator`) or the broadcast service's (`supabase_admin` on the bench — a superuser, to which nothing is
   added by being believed) **and** whose role is `authenticated` **and** whose claim says the role `authenticated`;
   only `request.jwt.claims`; a service's own login is matched first. Tried by the helper from every login that comes
   in, after every role each may take: nobody but those two is answered as him.
4. **No check of the token's session against the sign-in service's tables.** It would not tell a minted token from
   an issued one for anyone who matters: whoever holds the signing secret mints an admin token and takes a real
   session of his through the admin API (MEASURED §B). The custody of the secret and of the two logins is the wall.
5. **`fn_is_ceo()` is the rule's question; `fn_actor()` stays ungranted to `authenticated`.** A rule needs true or
   false and never nothing. The first form made by the schema file is closed (`select false`): on a clean build
   `fn_actor()` does not stand while schema files run (tried — the first draft failed there); the functions pass of
   the same run gives the body.
6. **No read of rows is invented here.** The endpoint of this piece is `rpc/fn_is_ceo`; what his screen reads — and
   its shape — is piece 35's contract, behind this door. The positive and the negative are on that one endpoint and
   on one private topic.
7. **The install step binds only an empty row**, on an instance whose sign-up is closed, and never rebinds: a row
   bound to another sign-in is refused. `os.principals` keeps "at most one CEO" (piece 15 §7, last limit): the step
   refuses an instance with no CEO row; no further guard is added.
8. **`authenticated`'s statement timeout is said by the chain** (`8s`, the value measured today), so that a
   committed file and the baseline text hold it. On the broadcast's own session no role setting applies (its
   statement timeout is 0, MEASURED §D): `fn_is_ceo()` reads one row by key and one by a unique column.
9. **The bench's secrets are the platform tool's public ones** — the signing secret is its built-in constant, every
   database login reads it from the database's own defaults, and the tool's local password opens the superuser
   (MEASURED §B, §C). A generated secret would stand beside a public superuser password and prove nothing. So on the
   bench this piece proves the mechanism — every HTTP way closed, the door believing the platform's two logins and
   nobody else — and holds what is open as cases that say so (§5, T1.9), to be turned at stage 5. New rows for
   PLAN.md §12 and `the-chain.md` §9, written with the piece's records: the signing secret out of the database's
   defaults (a superuser's step — the installer is refused, `42501`) and out of every resident service's reach; the
   broadcast service's login on the company; the admin key's custody.
10. **One piece, not two.** Its closing check is the whole bench command (BUILD.md §3, choice 12), which holds the
    battery and every lock: one round. If the tests' move shows it too large for one session, it is cut at the
    tests' commit — the bench half (sign-up closed, the step) first — and said in the Done note.
11. **Who audits:** the GPT auditor and Fable 5.2 beside it (authority).

## 3. Measured, and not

Measured: MEASURED.md §A–§F (versions: gotrue v2.192.0, postgrest v14.14, realtime v2.112.1, PostgreSQL 17.6, CLI
2.109.0). By the lead, on a fresh instance (2026-12-08): the chain with §4's three files →
`CHAIN_GREEN applied=1 standing=9 functions=4 reference=0`, and again `applied=0 standing=9 functions=4`; over HTTP
after binding an admin-made account to the CEO's row — he: `true` 200; a second account: `false` 200; the anon key
and no bearer: `401`, `permission denied for schema os`; the service key: `403`, the same; he on `rpc/fn_actor` and
`rpc/liveness_beat`: `403 permission denied for function …`; profile `public`: `406 PGRST106`; he on
`/rest/v1/principals`: `permission denied for table principals`; the role settings as the file says.
Not measured, each the test hands' to settle and say: whether the outside text's inventory sees a role's setting
and the altered policy, and how it spells them; how long the API takes to serve `os` after `chain up` (the cases
wait with a bound, never a fixed sleep); the broadcast's join under the new rule (the helper's trial rule decided
joins the same way); the exact answers of each closed way on the bench's own stack with line 193 turned (measured
on a sibling container and a copy stack).
UNVERIFIED after the piece: everything about the company's platform (decision 9).

## 4. The files [the lead]

Their bytes are in `evidence/`: `0009-his-sign-in.contract.sql` → `db/schema/0009-his-sign-in.sql` (SHA-256
`2bdd8c37f93ace5f92f7207f85ed0cc8a20b3e1e034ffba4f17720777ed8c809`), `fn_actor.contract.sql` →
`db/functions/fn_actor.sql`, `fn_is_ceo.contract.sql` → `db/functions/fn_is_ceo.sql`. While the tests are written
they stand in the working tree, uncommitted; the tests' commit does not hold them, and the lead sees the locks red at
that commit on a clean copy.

After the piece the real chain answers `CHAIN_GREEN applied=9 standing=9 functions=4 reference=0` on a new instance
(`applied=2 standing=9 functions=4` from the anchor). What moves in the texts is the test hand's to write by hand
and settle at the catalogue: the snapshot — the new door, its comment and grants, `authenticated`'s USAGE on `os`,
the policy's new text where the snapshot prints it, ledger line 9 with the hash above; the separation text — a grant
inside to a role that is no chain role (the USAGE, the EXECUTE), a `definer` line if its rule gives one; the outside
text — the policy changed, and the two role settings if an inventory sees them.

**The bench** (a code hand's, not the test hands'):
- `foundation/bench/supabase/config.toml` line 193: `[auth] enable_signup = false`. Line 238 (`[auth.email]
  enable_signup`) stays `true` — false turns his kind of sign-in off (MEASURED §A.2).
- A sixth call, `node foundation/bench/src/cli.ts ceo`, under the host lock like `logins`:
  - stdout's last line `CEO_BOUND sign_in=<uuid> sysid=<n>`, exit 0; or `CEO_REFUSED <reason>`, exit 6. Reasons:
    `no-instance`, `no-chain` (no `os.principals`), `no-ceo-row`, `sign-up-open` (the sign-in service's own settings
    say sign-up is not disabled), `bound-to-another` (the row holds a sign-in this step's file does not name for this
    instance), `platform-refused` (the admin API did not answer as it must). A reason says a fault and never a secret.
  - It makes one account with the platform's admin key — address `ceo@example.test`, a password minted as the
    logins' are, confirmed — writes its file whole, then binds: one transaction, as the owner of `os`,
    `sign_in` set on the row flagged CEO where it is empty; exactly one row or nothing is kept.
  - Its file is `ceo.json` beside `logins.json` in the bench's state directory, mode 600, written as that file is
    written: `sysid`, `email`, `password`, `sign_in`. What it holds is never printed.
  - A second call on the same instance answers the same line and makes nothing. An account under its address that
    no row is bound to (a run that died between the making and the binding) is taken up when the file names it and
    its password signs in, and otherwise removed and made again.
  - On a new instance the order is `instance up`, `chain up`, `instance logins`, `instance ceo`.
- The bench command's steps do not change (`steps=27`): the cases bring their own instances, as they do the logins.

## 5. The tests, written before the code is committed

Two test hands, neither wrote §4, neither opens the code hand's new files. Every case carries an assertion; a
committed text is written by hand from this contract and settled at the catalogue; no new test file's name holds
`secret`, `token`, `password` or `key`; a hand-written code file stays under 20,000 bytes; nothing a case reads of a
credential is printed. A case that waits for the platform waits with a bound and says what it waited for.

### T1 — the new directory `foundation/tests/identity/` (lock `piece-16`) and the step's cases in `foundation/tests/bench/`

On a fresh instance with the real chain, the logins and `ceo`; over HTTP and the broadcast's socket with tokens the
bench's sign-in issued.

1. **Every way to an account, closed** (MEASURED §A's table, one case a way, its answer spelled): e-mail sign-up —
   with the public key and with no key; the one-time code with `create_user`, the magic link; anonymous; phone;
   OAuth, the id-token grant, SSO; web3; passkeys; manual linking; the OAuth server's client registration. After all
   of them the sign-in service holds exactly the accounts it held before, and its settings say sign-up is disabled.
   Recovery for an unknown address makes no account.
2. **The install's road is the admin key's alone:** the public key is refused the admin API's create, invite and
   link; the admin key is answered. His own password sign-in still works (line 238).
3. **The step** (`foundation/tests/bench/`, the CLI's contract of §4): its answer and exit; the row bound to the
   account's id; the file's mode, place and shape, outside the repository; a second call the same line, one account;
   each refusal by its reason — `no-chain` on an instance without the chain, `no-ceo-row`, `sign-up-open`,
   `bound-to-another`; the account left unbound by a dead run taken up, and removed and made again when the file
   does not name it; no output of the step carries a value of the file.
4. **The endpoint, positive and negative** (`rpc/fn_is_ceo`): he — `true`; a second account made by the test with
   the admin key — `false`; the anon key and no bearer — refused at the schema; the admin key — refused at the
   schema; an expired token of his and a token signed with another secret — refused by the API.
5. **Nothing else of `os` is his over HTTP:** `rpc/fn_actor`, `rpc/liveness_beat`, `rpc/broadcast` refused at the
   function; every ordinary table of `os`, read from the catalogue, refused; the profiles `public` and
   `graphql_public` not served.
6. **The same CEO on two clients:** two sessions of his at once, both `true`, both joined to one private topic,
   both receiving one "look" sent through `os.broadcast`.
7. **The topic:** on one private `os:` topic he joins and receives; the second account is refused; an anonymous
   client is refused.
8. **The baseline text** `foundation/tests/identity/expected/platform.baseline.txt` (first line `baseline-format
   1`, lines sorted by their bytes, no value of a setting whose name holds `secret`): every per-role and
   per-database setting outside the chain's roles, the extensions with their versions and schemas, the event
   triggers with their events and filters, `authenticator`'s memberships. Equal on a fresh instance; red, apart, for
   a planted role setting, and for a changed value of `authenticated`'s statement timeout — each undone.
9. **What is open on the bench, held as it is** (named OPEN, each with the PLAN.md §12 row that turns it): a token
   minted with the platform's signing secret under his sign-in is answered `true`; the admin key joins a private
   `os:` topic; a chain login reads the signing secret from the database's defaults (equality of digests only).

### T2 — what moves in the locked directories

Every file the ninth schema file and the fourth function file move (`the-chain.md` §8 item 2, whole — the real
chain's counts, `REAL_SCHEMA_FILES`, the three snapshot texts, the fixture chains' drop list, the list of the real
chain's doors, the auditor's lists, the separation and outside texts, `foundation/tests/principals/` under lock
`piece-15`), and what this piece turns:

- **Piece 15's T1.4 and its kin** (MEASURED §F: `principals/cases/nothing-makes-it-someone-else.ts:181-186`,
  `the-door-answers-the-caller.ts:67-84`, `liveness/cases/who-may-call.ts:45-61`,
  `separation/cases/attempts-other-direction.ts:19-28, 77`): `authenticated` is no longer refused at the schema — it
  is refused at each function and each table it was not granted; `anon` and `service_role` are still refused at the
  schema. T1.4 stays green for every login that is not the platform's own, and gains, with a made-up sign-in bound
  to the CEO's row by the owner: each service login with the claims set, for the session and for a transaction —
  its own key, and `fn_is_ceo()` refused or false as its grants say; the installer — nobody, also after `set role
  authenticator` and then `authenticated`; `authenticator` not switched, with the claims — `false`; switched to
  `authenticated` with the claims — **`true`: the API's own login speaks for whom it says** (piece 15 §7, first
  limit, now a case); with the claim's role `service_role` or `anon` — `false`; with `request.jwt.claim.sub` alone —
  `false`; claims that are no JSON from a service login and from the installer — the same answers, no error.
- **Piece 15's T1.6, widened:** no platform role — `anon`, `authenticated`, `service_role`, `authenticator` —
  holds a privilege on any table of `os` or a column of it; red for a planted one.
- **The broadcast's cases** (MEASURED §F): `delivery-open-sign-up.ts` turned — sign-up answers closed; every
  `scene.signedIn` client is his identity, through the step; one case added beside them — a signed-in account that
  is not his is refused the private topic.
- Then every directory of `foundation/tests` is run with the files present, and the report names each with its
  counts.

## 6. The lock and the order of commits [the lead]

1. The tests' commit: T1 with the lock `piece-16` made and its row in `foundation/locks/inventory.json`, T2 with
   each moved lock made again — and nothing else. The lead sees it red at that commit on a clean copy for the right
   reason (the chain files and the step absent).
2. `pnpm foundation:bench --only proof` on the tree with the files.
3. The code's commit: the three chain files, byte for byte the contract's; the bench's code and its config line.
4. The whole bench command (`pnpm foundation:bench`) — the battery and every lock at that revision — then
   `pnpm tools:test`.
5. One blind audit pass by two; the fixes verified on the finding's own case; the records.

## 7. Known limits, said before the build

- Decision 9, whole: on the bench the signing secret, the admin key and the superuser's password are public to
  everything on this machine. The piece proves who the door believes, not that those are kept.
- The admin key reads every private topic and enters any account; it is the install's on the company.
- `fn_actor()` names the bench's two platform logins. The broadcast's login on the company is not measured; a
  different one is a new function file.
- A human who is not the CEO and holds a bound sign-in would be answered as a principal by `fn_actor()` and `false`
  by `fn_is_ceo()`; nothing lets such a row be bound (the step binds the CEO's row alone).
- The API's schema list is a setting of a platform role; if the platform's upgrade resets it, `os` stops being
  served and the baseline text is red — closed, not open.
- The data API's catalogue read lists what `authenticated` may call; names in `os` are readable by every login in
  the database's own catalogue already.

## 8. Done when

The tests' commit and the code's commit stand; `BENCH_GREEN`; `tools:test` green; the audit's A and B findings fixed
and each verified on its own case; `the-chain.md` brought up to the ninth file; PLAN.md §12's new rows; the Done
note in BUILD.md with what the piece cost.

## 9. Corrected during the build (2026-12-08, the lead)

- §4, the first form of `os.fn_is_ceo()` in `0009`: closed (`select false`) — the first draft called `fn_actor()`
  and failed on a clean build, where no function stands while schema files run. The hash in §4 is the corrected file's.
- §5 T2, "`authenticator` not switched, with the claims — `false`": the catalogue answers **refused at the schema**
  on both doors — `0009` gives USAGE to `authenticated` alone, and `authenticator` is its member without INHERIT.
  The case is written to the catalogue (`principals/cases/the-platforms-own-logins.ts`).
- §5 T2, "the fixture chains' drop list": a door a schema file's policy depends on cannot be dropped (`2BP01`), and
  left alone it is an orphan of the fixture chain. The fixture chains carry the real `fn_actor.sql` and
  `fn_is_ceo.sql`, read from `db/functions` as the real schema files are; the drop list holds the broadcast's door
  and the beat's (T2-report.md §0). `the-chain.md` §8 item 2 is brought up to it with the piece's records.
- §4, the texts: the separation text also gains a `depends` line — the policy on the function; the outside
  inventory sees `authenticator`'s setting and the policy's dependency, and not `authenticated`'s timeout, whose
  value is the platform's own (T2-report.md §3).
- §5 T1.3: "no output carries a value of the file" means his password and his address; the answer line carries
  `sign_in` and `sysid` by contract. The step's further refusals, within the contract: `platform-refused` when the
  account its row is bound to no longer stands and when two accounts stand under his address with his row empty; a
  file whose mode is not 600 names nothing, so a bound row is then `bound-to-another`; the file's reader refuses
  `no-secret` when no file names the standing instance.
- §5, the order of work: the code hand wrote the step before the tests were committed, from this contract; the two
  test hands did not open its three new files; the tests' commit (`00b19f74`) is before the code's (`3bf24ac6`),
  and the locks `piece-16` and `piece-15` were red at it (`evidence/verify-red-*.out`: 45 and 14 offences).
- Found by the installer's membership: it holds EXECUTE on `os.fn_is_ceo()` through `authenticated` (INHERIT) and is
  answered `false` as itself — nobody.
- Measured since: the data API served `os` 314 ms after `chain up` (the cases wait up to 30 s).

## 10. What the blind pass found, and what was taken (2026-12-09)

One blind pass by three over `9f42390a`: Fable 5.2 at high (`fable-audit.md`), GPT-6.2 Sol at xhigh (`SOL.md`), and —
on his word of that night, an important piece is audited by Astra too — GPT-6.2 Astra at xhigh (`ASTRA.md`). No
defect was found by which a stranger is answered as him on the ways the piece closed. Taken, fixed and each held by
a case (`evidence/T3-report.md`, items 1–21):

- **Fable alone — his own account through a one-time code** (its A1). Measured for his address: a code was stored
  with the no-op mailer, the gateway applied no rate limit, and the code was found from its stored hash in 0.3 s —
  a real session of his. Closed by a send-mail hook that refuses every mail (nothing is stored), with a ten-digit
  code, a one-second life and a day between requests behind it. The admin key's link still enters any account —
  the platform's design, held as a fourth case named OPEN.
- **Sol alone — the step printed the admin key and a session token** under a caller's `NODE_DEBUG=net`. Every
  exchange that carries a credential now runs in a child closed to the caller's environment.
- **Sol and Astra — `CEO_BOUND` did not prove the credential works.** It is now said, on every call, only after his
  file signs in and his fresh token is answered `true` at the door; `no-chain` also when the door does not stand;
  the account is seen again inside the binding's transaction.
- **All three — a service row named for a platform login would shadow him; a claim in no form raised an error on
  a trusted session; the sign-in was compared as text.** `fn_actor()` rewritten (`evidence/fn_actor.contract.sql`):
  the two kinds of session never meet, every test stands before what it guards, the comparison is a uuid's and
  uses the unique index. Tried by the lead on twelve session shapes before the cases were written.
- **Sol and Astra — a lost schema setting put `public` back on the API.** The start-up list is now
  `graphql_public` alone (an empty list serves `public`); before the chain and after a reset nothing of ours or of
  `public` is served.
- **Fable — a token lived a week:** an hour now; that a door believes a token until it expires is a limit, written
  in `the-chain.md` §9. **Fable and Astra — the red run** judged two locks: `piece-1`, `piece-9` and `piece-6` were
  then judged at the tests' commit and were red (26, 28 and 127 offences; the step's cases answered the usage line).
- **The tests' own:** a refusal is accepted only at its own object (Astra); the fourth login joins the claims
  matrix; the second believed login and the door's role test have a case (Fable B2); `0009`'s timeout statement is
  shown to change something (Sol, Fable); a failed functions pass leaves the door closed; the baseline and the
  HTTP formatter mask what may carry a credential; the sibling service of the step's cases is labelled by its run;
  the signing helper is held to a published vector.

Not taken, with the reason: a check of the token's session at every door (decision 4 stands; the limit is said);
the step still removes an unbound account under his address that its file does not name — right on the bench,
**not to be carried to the company's install** (Fable (f), Sol); the API's address is the loopback port the config
names and is not proven this instance's before the first admin request (on the bench the key is public; stage 5);
`flock`'s environment and a `.writing` file left by a kill are older than this work (C). A second call at the same
moment answers `LOCK_REFUSED` unless the caller waits for the host lock — piece 1's contract, kept.
For the pieces after this one: every door granted to `authenticated` carries its own test of who calls, and is the
installer's too; piece 35 reads through doors, never a view or a table grant, and tries the same real row as him,
as a second account and as nobody; the read rule of `realtime.messages` is not a rule for rows (`the-chain.md` §9).
