# T3 — piece 16: the tests of the audit's findings (report, 2026-12-09)

Hand: T3 (test hand). Tree: HEAD `9f42390a` plus the working tree (the lead's uncommitted fixes: `db/functions/fn_actor.sql`,
`foundation/bench/supabase/config.toml`, the step's code, `the-chain.md`). Nothing committed, staged or stashed; no lock made.
Written: 37 files under `foundation/tests/` (26 changed, 11 new) and this report. Not opened: `ceo.ts`, `the-ceos-file.ts`,
`the-sign-in-service.ts`, `the-sign-in-exchange.ts`; read of the bench's code: `index.ts`'s exports and `cli.ts`'s usage and
lock-wait lines. The bench was `INSTANCE_ABSENT` before and is after. Every run's output: `/tmp/claude-1000/s/837983759037/
scratchpad/t3/final/` (the final runs) and `…/t3/red/` (the red trials). No key, token or password was printed: every
output that could carry one was read only through a filter that cuts runs of 24+ (later 40+) base64url characters, or by kind.

## 1. Items 1–21

### A. The door (lock piece-15 `principals/`; the texts under piece-6)

**1 · the three snapshot texts follow `fn_actor`'s new definition.** `snapshot/expected/real.snapshot.txt` (714 → 721 lines),
`snapshot/expected/fixture.snapshot.txt` (806 → 813), `upgrade/expected/b.snapshot.txt` (822 → 829): `function-body
os.fn_actor()` 00001–00014 out, 00001–00021 in. Typed by hand from the contract (`evidence/fn_actor.contract.sql`, equal to
`db/functions/fn_actor.sql` by `cmp`), the typed lines checked equal to the file's body before they were placed by byte order
(script `t3/place-fn-actor.py`). No other line moves: the declaration, settings, grants and comment are unchanged.
Settled at the catalogue: snapshot B.1 and B.6 `SNAPSHOT_EQUAL` (68/68), upgrade clean and C.4 (5/5, 13/13). **Seen red**: the
same texts against HEAD's door (the scratch copy of HEAD, §3) → `SNAPSHOT_RED expected_only=20 database_only=13`, the new
body's 20 lines against the old 13 (`red/head-snapshot.out`).

**2 · claims in no form, on the API's login switched.** `principals/cases/claims-in-no-form.ts`, case "T1.4 (piece 16's audit)
claims in no form are nobody's, and no error, on the data API's own login switched to authenticated …"; the forms in
`principals/fixtures/the-claims.ts` `SAID_IN_NO_FORM`: no JSON, a JSON array, a number, a string (the sign-in itself), `null`,
a sub that is no uuid (`x`), a sub that is an object, a role that is an array. Each said alone for the session and for a
transaction, each way on a session of its own: `fn_actor() 42501 permission denied for function fn_actor; fn_is_ceo() false`
throughout; the right form beside them answers `true` while said (the instrument). Asked of the broadcast's login switched
(supabase_admin) the same. No old case said `22P02` on a trusted session (the old no-JSON case asked services, the owner and
the installer only — none a platform login), so nothing was replaced. **Seen red**: HEAD's door planted around the case →
no JSON `fn_is_ceo() 22P02 invalid input syntax for type json` (`red/principals.OLD.out`); a careless door (the new one
without `jsonb_typeof` and both `pg_input_is_valid`) → no JSON `22P02 … json`, sub `x` and sub object `22P02 invalid input
syntax for type uuid` (`red/principals.CARELESS.out`). **Not seen red**: the array, number, string, null and role-array forms
— any door that reads keys with `->>` answers them nobody; they are held by the right-form control beside them.

**3 · a service row whose login is a platform login cannot shadow him.** `principals/cases/no-service-row-shadows-him.ts`,
case "T1.4 (piece 16's audit, Fable B6) …": the owner plants `('0a0a0a0a-…-c5', 'service', 'authenticator')`, and apart one for
`supabase_admin`, seen standing, removed in `finally`; on each platform login's session switched to authenticated his claims
→ `fn_is_ceo() true` while said, nothing said → `false`; on supabase_admin's own session, not switched, nothing said →
`fn_actor() null`, `fn_is_ceo() false` (the planted service answered to nobody, seen directly). **Seen red**: HEAD's door
planted around the case (as T2's loose-door trial: `inTheOwnersSession`, put back from `db/functions/fn_actor.sql`, body read
back equal) → `fn_is_ceo() false` for his claims with the `authenticator` row planted.

**4 · the second believed login in SQL, and the door's own role test (Fable B2).** `principals/cases/the-broadcasts-own-login.ts`,
case "T1.4 (piece 16's audit, Fable B2) …": supabase_admin over TCP with the bench's local password, as the broadcast service
comes in (`asOutside`, guard first) — the road of `separation/fixtures/attempts-outside.ts`; T2's "rows by the platform's
superuser" is `docker exec psql` (`snapshot/fixtures/superuser.ts`), which answers no values. Not switched, the claims said
five ways → `fn_actor() null; fn_is_ceo() false`; switched → `true` while `request.jwt.claims` stands, `false` for
`request.jwt.claim.sub` alone and once rolled back; unbound → `false`. **Seen red**: the new door without `current_setting('role',
true) = 'authenticated' and` planted around the case → not switched answers `fn_actor() 00000000-0000-4000-8000-000000000001;
fn_is_ceo() true`.

**5 · `os_reader` in the claims matrix.** `principals/cases/nothing-makes-it-someone-else.ts`, new case "T1.4 (piece 16's audit,
Astra (d)) the fourth seeded login joins the claims …": its real grants are none in os — the claims and claims in no JSON, five
ways each → both doors `42501 permission denied for schema os` throughout. **Seen red**: USAGE on os planted for os_reader →
both doors `42501 permission denied for function …`.

Shared openers moved into `principals/fixtures/the-claims.ts` (`theApisLogin`, `theApisLoginSwitched`, `theBroadcastsLogin`,
`theBroadcastsLoginSwitched`, `asTheClaimsSay`, `theDoorUnaskedOn`); `the-platforms-own-logins.ts` now imports them (no logic
change). Registered in `principals/on-a-fresh-instance.test.ts`: 20 → 24 cases.

**6 · the refusal matcher.** `separation/fixtures/attempts-forms.ts`: `isRefusedAtTheObject(attempt)` (was `(answer)` and a
regular expression accepting any `42501 permission denied for table|view|sequence|function <any name>`) now takes the attempt
and accepts only `42501 permission denied for <word> <its own bare name>`, the word by operation (relations: table|view;
truncate: table; sequence ops: sequence; call: function), the name parsed from the attempt's `format('%I.%I')` object
(`identifiersOf`, `bareNameOf`: quotes undone, a call's arguments off, the schema checked). **Assertions it touched**:
`separation/cases/attempts-other-direction.ts:43` (C.7, `refusedAsTheSignedInRoleIs`) and `:140` (C.8, read-only login),
`separation/cases/attempts-sweep.ts:42` (C.2), `auditor/cases/outside.ts:45` (§7.4 item 5). At C.8 the one refusal that
names another object is now written by hand, `select os.realtime_messages → 42501 permission denied for table messages` (the
view's owner reads nothing of the table it rests on, 0005) — the old matcher hid it; the assertion expects exactly that list.
**Seen red** (no bench): `separation/cases/attempts-refusal-at-its-object.ts`, registered in `separation/without-the-bench.test.ts`
(91 → 94): eight wrong refusals the old expression accepted six of (the instrument says so) are all refused; quoted names
read as the server says them.

### B. The step (lock piece-1 `bench/`)

New: `bench/fixtures/the-ceo-step-proved.ts` (the eight-file root, the closed door, the account read column by column as
digests computed in the database, his sessions, the moving trigger, the debug search), `bench/the-ceo-step-proves-what-it-
binds.test.ts` (items 9, 7; 8 tests, 51 s), `bench/the-ceo-step-at-once-and-under-debug.test.ts` (items 10, 8; 6 tests, 49 s).

**7 · password changed / file damaged.** Cases "a second call after his password was changed through the admin API …" (the admin
key's `PUT /auth/v1/admin/users/<id>` with another password of the minted form) and "a second call after the file's password is
damaged …" (the file rewritten in place, mode 600 kept): each `CEO_REFUSED platform-refused`, exit 6, stderr "the step's file
does not sign in as the account the CEO's row is bound to; the row is left as it is"; the five rows with their `xmin`, the
account column by column, the accounts under his address, the file — as they stood; no session of his; put back → `CEO_BOUND`,
the same sign-in. **Seen red**: HEAD's step (the scratch copy, §3) answered `CEO_BOUND sign_in=… sysid=…` to both.

**8 · the caller's debug variables.** Case "the caller's debug variables print no credential …": the real command with
`NODE_DEBUG=net` (makes, binds, proves) and with `NODE_DEBUG=*` (proves); neither stream holds the file's password (before and
after the run), ANON_KEY, PUBLISHABLE_KEY, SERVICE_ROLE_KEY, SECRET_KEY, JWT_SECRET, a token's shape, or the words
`authorization`, `apikey`, `bearer` (any case) — found ones said by kind only; under `net` not his address either; both runs'
stderr carry `NET ` debug lines (the variable took). **Seen red**: the instrument in the case — a Node process of the test's own,
`NODE_DEBUG=net`, `http.request` with a marker in `apikey` and in `authorization: Bearer <a token's shape>` → found: the marker,
the three words, a token's shape (Node v22.23.3 prints the request's options, headers included, at `createConnection`); and
HEAD's step under `net` → `the anon key (ANON_KEY)`, `the service key (SERVICE_ROLE_KEY)`, the three words, a token's shape.

**9 · no-chain while the door does not stand; the door answering false.** Set-up: `chain up --root <0001–0008 and broadcast.sql,
fn_actor.sql, liveness_beat.sql>` → `CHAIN_GREEN applied=8 standing=8 functions=3 reference=0` (the honest eighth-file state).
Case "no-chain while his door does not stand …": `CEO_REFUSED no-chain`, exit 6, no account at all, his row empty, the file as
it stood. Then `chain up` → `CHAIN_GREEN applied=1 standing=9 functions=4 reference=0`, the API waited for (30 s bound). Case
"the door answering false …": the owner's `create or replace` of the closed first form (body read back `select false`) →
`CEO_REFUSED platform-refused`, stderr "the door os.fn_is_ceo() answered false to his fresh session; the row is left bound",
one account, the row bound to it, the file naming it; again → the same, nothing written but the sign-in times its proof
writes (`last_sign_in_at`, `updated_at`, set aside and said in the case); `chain up` (`applied=0 standing=9 functions=4`) →
`CEO_BOUND`, the same sign-in; `auth.sessions` of his account 0 after every call; the real door is given back in `finally`.
**Seen red**: HEAD's step → `CEO_BOUND` on the eight files and with the closed door.

**10 · two at once; the account moved before the binding.** Case "two calls at once … each of a caller that waits for the bench's
host lock (DXB_FOUNDATION_LOCK_WAIT=60 …)": both `CEO_BOUND`, the same line, exit 0; one account; the row bound; no session.
Case "the account moved from under his address between the step's check and its binding — the code hand's road …": the
installer (it holds TRIGGER on `auth.sessions`, UPDATE on `auth.users`, measured) plants `public.dxb_test_moves_his_account()`
and its trigger `after delete on auth.sessions` → `CEO_REFUSED platform-refused`, exit 6, stderr "the account to bind no longer
stands under his address in the instance; nothing was bound", the row empty, no account under his address, one moved, no
session; trigger taken away and the moved account removed in `finally`; then `CEO_BOUND`. Fits easily under 200 s. **Seen red**:
HEAD's step bound the moved account (`CEO_BOUND`). The two-at-once case was **not seen red** (HEAD serialises with the wait too);
without the wait it is answered otherwise — §4, difference 1.

**11 · the sibling fixture.** `bench/fixtures/a-sibling-sign-in-service.ts`: two labels on the sibling,
`dxb.foundation.test.fixture=a-sibling-sign-in-service` and `dxb.foundation.test.run=<pid>-<random>`; `theSiblingRemoved()` removes
only a container carrying both this run's labels (by id), never by name; `theStaleSiblingsRemoved()` removes each container with
the fixture's label and another run's and says it on stderr ("a stale sibling of an earlier run was removed: <name> of run
<run>"); the header says what a killed run leaves and how it is cleared (measured: with a stale container on the bench's
network `down` answers exit 1, "the removal left network dxb_foundation_bench carrying the label; the list is kept as it was",
and status turns `INSTANCE_FOREIGN …`). `bench/the-ceo-step-and-the-sign-in-service.test.ts`: first step (before `fresh`) removes
stale siblings and holds none left; new case "T1.3 (piece 16's audit, Astra (d)) the sibling's clean-up removes only a container
that carries this run's label …" (6 → 8 tests). **Settings road**: the original's settings now reach the Docker client as an
env-file on its standard input through a shell pipe (`sh -c 'cat | docker "$@"'` with `--env-file /dev/stdin`; a Node child's
stdin is a socket, which the client cannot open as `/dev/stdin`: ENXIO, measured), the client's environment PATH alone. **Could
not change**: the settings are still read with `docker inspect … {{json .Config.Env}}` (the client's stdout, a pipe into the test
process) — the only road without the Engine API — and they then stand in the sibling's own environment, which is its purpose.
**Seen red**: in the case (a container of "an-earlier-run" under the name is left by the clean-up, then removed as stale; one
with no label is left by both and removed by its id); and a killed run made by hand (the bench's own off its network, a
labelled sibling of "a-killed-run" on it) → the module's first step said "removed: dxb_foundation_test_open_sign_up of run
a-killed-run", `fresh` cleared the instance so left, 8/8, nothing labelled and no network left after (`red/killed-run.out`).

### C. Identity (lock piece-16 `identity/`)

**12 · no code for HIS address.** `identity/cases/his-address-takes-no-code.ts`, two cases registered in the way-in module
(before the admin key's link case, which leaves `recovery_sent_at` set): with the anon key and with no key, `/otp`
(create_user false; by default), `/magiclink`, `/recover`, and (he signed in) `GET /auth/v1/reauthenticate` → each `500
unexpected_failure Error running hook URI: pg-functions://postgres/pg_catalog/jsonb_array_length`; before and after, read as
the installer: `recovery_token` '' , `recovery_sent_at` null, `confirmation_token` '', `reauthentication_token` '', no row of
his in `auth.one_time_tokens`. Second case: `/verify` with a wrong 10-digit code as `email`, `magiclink`, `recovery`, with the
anon key and with no key → each `403 otp_expired Token has expired or is invalid`; his password grant → `200 (a session)`.
**Seen red**: the instrument chosen is the code's commit (HEAD's config, no hook, in the scratch copy): the roads answered
`200 {}` (codes made) → red. The second case is green at HEAD too (a wrong code is refused either way).

**13 · the install road.** `identity/cases/the-install-road.ts`: the admin key's case now "… create and a sign-up link: 200, one
account under each address …; its invitation … refused by the bench's mail hook — `500 unexpected_failure Error running hook
URI: pg-functions://postgres/pg_catalog/jsonb_array_length` — and no account stands under its address"; the comment's
"config.toml line 238" (now line 247) said by name. New OPEN case `theAdminKeyEntersHisAccount` in
`identity/cases/open-on-the-bench.ts`: `POST /auth/v1/admin/generate_link {type: magiclink}` for his address → 200, the link's
token and a 10-digit code, no mail; `/verify {type: magiclink, token_hash}` at once → `200 (a session)`, sub his row's sign-in,
role authenticated, amr `["otp"]`; the door → `200 true`; `/logout` → `204 null`. **Seen red**: at HEAD's config the invite
answered 200 (red) and the link's code was not 10 digits (red). Measured beside it: the same session is still `200 true` after
its sign-out (Fable B3's limit, a token lives until it expires); a link verified 2.5 s later → `403 otp_expired Email link is
invalid or has expired`.

**14 · the API's fallback.** `identity/fixtures/the-apis-fallback.ts` (`THE_FALLBACK`, `whatTheApiServes`, `untilTheApiSays`).
Before `chain up` — new module `identity/the-ninth-file-on-a-fresh-instance.test.ts`, step "before the chain, the API serves its
fallback alone …", for the anon key and for a signed-in client (an account the admin key makes, removed — he does not exist
before the chain). After a reset — `identity/cases/the-apis-fallback.ts`, case "T1.5 (piece 16's audit, Sol and Astra (b)) the
API's fallback is closed …", for the anon key and for him: the installer's `alter role authenticator reset pgrst.db_schemas` and
both notices, waited for until `POST rpc/fn_is_ceo` (anon) answers `404 PGRST202 Could not find the function
graphql_public.fn_is_ceo without parameters in the schema cache`; then each of `public`, `os`, `extensions`, `auth` to a read
and to a call → `406 PGRST106 Invalid schema: <profile>`, hint `Only the following schemas are exposed: graphql_public`;
`GET /rest/v1/` paths `/`, `/rpc/graphql`; `rpc/graphql` → `200 pg_graphql extension is not enabled.`; then 0009's line 26 and
both notices, he waited for until `200 true` (inside `finally`, 30 s bounds). Measured: the API fell back and came back within
17 ms of the notices. **Seen red**: at HEAD's config, before the chain and after the reset, the API served `public, graphql_public`
(`404 PGRST205 Could not find the table 'public.principals' …`, the hint naming both).

**15 · 0009 establishes authenticated's timeout.** New module, step "before the chain, the installer sets … '3s'" (read back
`statement_timeout=3s`) and case "authenticated's statement timeout is the ninth file's …" → `statement_timeout=8s` after the
chain. A second fresh instance fitted in a file of its own (9 tests, 35 s). **Seen red**: a by-hand trial — 3s, then `chain up
--root` with 0009 lacking line 27 (`CHAIN_GREEN applied=9 standing=9 functions=4 reference=0`) → `statement_timeout=3s`.

**16 · a failed functions pass keeps the way closed; a later good run opens it.** New module: `chain up --root <the real chain,
fn_is_ceo.sql replaced by its own function in the house form whose body names os.no_such_relation>` → exactly `FAILED
functions/fn_is_ceo.sql relation "os.no_such_relation" does not exist`, `CHAIN_RED functions-failed applied=9`, exit 1; case:
the door's body `select false`, `os.fn_actor()` absent (the pass rolled back whole), his claims (made-up sign-in bound) on the
API's login switched → `fn_is_ceo() false`; `chain up` → `CHAIN_GREEN applied=0 standing=9 functions=4 reference=0`; case: the
file's body, `fn_actor` stands, the same claims `true` while said. **Seen red**: the two cases are each other's instrument —
the same claims, `false` after the failed pass and `true` after the good run.

**17 · the baseline.** `identity/expected/platform.baseline.txt`: `setting * in postgres app.settings.jwt_exp=3600` (was 604800);
settled at the catalogue — no other line moved (the hook, the `[api]` lists and the mail settings live in the services, not the
catalogue). `identity/fixtures/the-baseline.ts`: the reader masks a setting whose name matches `secret|key|token|password` (any
case) inside the database; the form check the same (`A_SECRETS_NAME`). New case in `identity/cases/the-platforms-baseline.ts`
"T1.8 (piece 16's audit, Fable B7) a setting whose name holds key, token or password is said as (set) …" (the superuser plants
`app.dxb_test_api_key`, `app.dxb_test_token`, `app.dxb_test_password` on anon). `outside/cases/the-ninth-file.ts`: the two roles'
settings read with the same mask inside the database. **Seen red**: at HEAD's config every baseline case is red on `jwt_exp`;
a by-hand trial with planted `app.dxb_test_api_key` (anon) and `app.dxb_test_token` (authenticator): the old readers printed the
planted value, the new ones `(set)`; the form check's new names red on planted texts (`identity/without-the-bench.test.ts`).

**18 · no credential in a failing case's output.** `identity/fixtures/the-platform.ts`: `spelled` keeps status; for an error, the
sign-in service's `error_code` (text or number) or the data API's `code` (text) and the words `msg`/`message`; for another
object its keys; `(a session)`; an array's count; `true`/`false`/numbers/`null`; a text — and every run of a credential's shape
is cut out of the words, a hint and a text first (`withoutACredential`: a JSON Web Token, an `sb_publishable_`/`sb_secret_` key,
any run of 40+ base64url characters); `details` and every other field dropped; the failure path of `asked` masks the path too;
`the-topic-clients.ts` masks the library's error words. Proxy: `THE_PROXY_VARIABLES` (HTTP_PROXY, HTTPS_PROXY, ALL_PROXY,
NODE_USE_ENV_PROXY, each in both cases); `asked()` and every topic client refuse while one is set (names only, never values);
`thePlatformIsRead()` carries the one set-up assertion ("no variable of the caller's environment routes this fixture's HTTP
clients through a proxy"). **Seen red**: in `identity/without-the-bench.test.ts` — the raw answers are seen to carry the token
and the run (instrument), `spelled` cuts both; each variable set alone is named; a request with HTTPS_PROXY set is refused
before anything is sent, its value unsaid.

**19 · HS256 against RFC 7515 A.1.** `hs256(signingInput, key)` beside `signed`; case "the HS256 signer is RFC 7515's …": the
JWK's `k` (its bytes), the JWS Signing Input and the signature `dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk`, written by hand
(and checked independently with Node's HMAC before writing); the input's two parts read back as the RFC's header and payload,
CRLF included; `signed`'s third part is `hs256` of its own two. **Seen red**: the same input under the key's text instead of its
bytes → another signature (in the case).

**20 · the OPEN cases say what turns.** `identity/cases/open-on-the-bench.ts` header and names: TURNS at stage 5 — an ordinary
service login reads the signing secret (`aChainLoginReadsTheSigningSecret` goes red there); no ordinary service login holds the
admin key (a stage-5 case of its own). STAYS, the platform's design, positive controls — a validly signed token is believed
(what turns is who can sign), the real admin key joins a private topic and enters any account (what turns is who holds it).
No logic changed.

**21 · comments.** `identity/the-way-in-on-a-fresh-instance.test.ts:22-23` now says the set-up was red at the API's wait before
`ceo` (`404 PGRST202` where `401 42501` is waited for) and that the step's absence is lock piece-1's to see (`usage:` where
`CEO_REFUSED no-instance` is expected); the same untrue sentence in `identity/the-topic-on-a-fresh-instance.test.ts` corrected;
`identity/cases/the-door-over-http.ts:12` — a token lives an hour (`jwt_expiry` 3600). T1-report's "exit 2": no test comment
says it (searched `foundation/tests/bench/the-ceo-step*` and `identity/`) — nothing to correct; the report is T1's.

## 2. Every file changed (37; all under 20,000 bytes but the three snapshot texts; no new name holds secret/token/password/key;
no import leaves `foundation/tests`; `tsc -p foundation/tsconfig.json` exit 0)

| file | change | lock |
|---|---|---|
| principals/fixtures/the-claims.ts | +35: SAID_IN_NO_FORM, the platform logins' openers, asTheClaimsSay, theDoorUnaskedOn | 15 |
| principals/cases/the-platforms-own-logins.ts | +5 −14: imports the shared openers | 15 |
| principals/cases/nothing-makes-it-someone-else.ts | +15 −2: os_reader's case | 15 |
| principals/cases/claims-in-no-form.ts · no-service-row-shadows-him.ts · the-broadcasts-own-login.ts | new: items 2, 3, 4 | 15 |
| principals/on-a-fresh-instance.test.ts | +6: three registrations | 15 |
| separation/fixtures/attempts-forms.ts | +65 −2: the matcher | 7 |
| separation/cases/attempts-other-direction.ts · attempts-sweep.ts | +11 −3 · +1 −1 | 7 |
| separation/cases/attempts-refusal-at-its-object.ts | new: the matcher's pure cases | 7 |
| separation/without-the-bench.test.ts | +4 −1: registration | 7 |
| auditor/cases/outside.ts | +1 −1: the matcher's new argument | 13 |
| snapshot/expected/real.snapshot.txt · fixture.snapshot.txt | +20 −13 each | 6 |
| upgrade/expected/b.snapshot.txt | +20 −13 | 6 |
| outside/cases/the-ninth-file.ts | +9 −4: the mask | 6 |
| bench/fixtures/a-sibling-sign-in-service.ts | +84 −17: labels, stale removal, settings by pipe, header | 1 |
| bench/the-ceo-step-and-the-sign-in-service.test.ts | +37 −3: first step, label case | 1 |
| bench/fixtures/the-ceo-step-proved.ts · the-ceo-step-proves-what-it-binds.test.ts · the-ceo-step-at-once-and-under-debug.test.ts | new | 1 |
| identity/fixtures/the-platform.ts | +52 −11: formatter, proxy, hs256 | 16 |
| identity/fixtures/the-topic-clients.ts · the-baseline.ts | +8 −6 · +9 −5 | 16 |
| identity/expected/platform.baseline.txt | +1 −1 | 16 |
| identity/cases/open-on-the-bench.ts · the-install-road.ts · the-platforms-baseline.ts · the-door-over-http.ts | +34 −9 · +9 −6 · +23 −1 · +3 −2 | 16 |
| identity/the-way-in-on-a-fresh-instance.test.ts · the-topic-on-a-fresh-instance.test.ts · without-the-bench.test.ts | +13 −3 · +2 −1 · +80 −6 | 16 |
| identity/cases/his-address-takes-no-code.ts · the-apis-fallback.ts; identity/fixtures/the-apis-fallback.ts; identity/the-ninth-file-on-a-fresh-instance.test.ts | new | 16 |

Locks whose directories I touched (to be made again by the lead): piece-1, piece-6, piece-7, piece-13, piece-15, piece-16.
New cross-directory imports a lock will now protect: identity → `principals/fixtures/the-claims.ts`, `snapshot/fixtures/superuser.ts`,
`chain/fixtures/chain-on-disk.ts`; bench → `chain/fixtures/chain-on-disk.ts`, `principals/fixtures/the-principals.ts`.

## 3. The red instrument of the code's commit

A scratch copy of HEAD `9f42390a` (`git archive`), `foundation/tests/` of the working tree laid over it, installed as the lock
tool installs (`pnpm install --frozen-lockfile --offline --ignore-scripts --ignore-pnpmfile`, the machine's store named), run
with its own vitest; removed after. It runs the committed step, door and config under the new cases: B1 4 red / 4 green, B2 2
red (moved account, debug) / 4 green, way-in 8 red / 32 green, ninth module red at its before-chain step, snapshot B.1 red —
each for the reason in §1 (`red/head-*.out`).

## 4. Differences between the contract and the code (named, not fixed)

1. **Two calls at once.** With PATH alone in the callers' environment (as every test runs the bench) the second is refused:
   `LOCK_REFUSED`, its stderr "[bench] LockRefused: the host lock /home/dxb/.local/state/dxb/foundation-bench/host.lock is held
   by another" (piece 1's contract: exit 2 unless `DXB_FOUNDATION_LOCK_WAIT`). The brief's "both answer the same CEO_BOUND line"
   holds for callers that set the bench's lock wait; the case is written so and names the variable. The lead decides whether the
   step should wait by itself.
2. **His address under `NODE_DEBUG=*`.** No credential is printed (measured by hand too: 421 KB of debug, none of the words, no
   key, no password), but Node's module loader prints each module's source and `ceo.ts`'s line `export const CEO_ADDRESS = "…"`
   puts his address in the step's stderr. T1's general guard (no output holds his address — SPEC §9) would refuse such a run;
   the debug case looks for the brief's list (and for the address under `net` only). The address is the code's constant, not a
   value of the file.
3. The brief's road `POST /reauthenticate` is a GET in this service (a POST is `405`); the GET is refused by the hook as the
   config's comment says.
4. Measured beside the contract, no case needed: `/resend {type: signup}` for his (confirmed) address answers `200 {}`.

No difference found in `db/functions/fn_actor.sql` (equal to its contract copy by `cmp`) or in the chain's answers.

## 5. Not held, said plainly

- Item 2: the array, number, string, null and role-array forms were not seen red (no door that reads keys believes them; the
  right-form control stands beside them).
- Item 10: the two-at-once case was not seen red (HEAD serialises under the lock wait too).
- Item 11: the settings' read through `docker inspect` stays (stdout pipe); no Engine-API road was built.
- Item 12's second case (a wrong code, his password) is green at HEAD too: a companion, not a turned case.
- Item 14 before the chain names a signed-in account, not him: his identity does not exist before the chain.

## 6. The final runs — every file, one vitest run each

Command per file (`t3/run1.sh <dir>/<file>.test.ts`): `timeout 190 pnpm -s -C "/home/dxb/DxB Global OS" exec vitest run --config
foundation/tests/vitest.config.ts --reporter=verbose <dir>/<file>.test.ts`; quick files several runs to a command, instance
files one or two; every command under 200 s (longest file `bench/planted-on-the-make.test.ts`, 134 s).

| directory | files | passed / of |
|---|---|---|
| additions | 17 | 242 / 242 |
| auditor | 2 | 362 / 362 |
| bench | 22 | 316 / 316 |
| bench-command | 22 | 578 / 578 |
| broadcast | 3 | 78 / 78 |
| chain | 4 | 138 / 138 |
| clock | 2 | 32 / 32 |
| identity | 4 | 67 / 67 |
| liveness | 1 | 32 / 32 |
| lock | 17 | 300 / 300 |
| outside | 3 | 182 / 182 |
| passes | 4 | 251 / 251 |
| principals | 2 | 29 / 29 |
| roles | 2 | 55 / 55 |
| separation | 4 | 179 / 179 |
| snapshot | 3 | 119 / 119 |
| upgrade | 5 | 162 / 162 |
| **all** | **117** | **3,122 / 3,122 — none failed, none skipped** |

Against T2's 109 files and T1's five (3,082): +40 cases — principals +4, separation +3, identity +17 (way-in 35 → 40,
without 6 → 9, the new module 9), bench +16 (sign-in-service 6 → 8, the two new modules 8 and 6).

## 7. Defects of my own found on the way, fixed

The body reader trimmed before folding (read `" select false "`); the debug runner asserted inside `execFile`'s callback, so a
guard that failed hung the case (it is now looked for by kind after the run); the reset case's `finally` put the setting back
without waiting, which spilled into the next case at HEAD; the at-once module's clean-up asked a database its own `down` had
removed. Each found by a run, fixed, run again.

Bench status at the end: `INSTANCE_ABSENT`; no container carrying the fixture's label, no bench network.
