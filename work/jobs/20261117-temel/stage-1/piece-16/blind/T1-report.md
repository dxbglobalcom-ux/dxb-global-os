# T1 — piece 16: the identity directory and the install step's cases (report, 2026-12-08)

Hand: T1 (test hand). Tree: HEAD `527ba5d1` plus the working tree. Nothing committed, staged or stashed; no lock made.
Written: `foundation/tests/identity/` (new) and four new files in `foundation/tests/bench/`; this report. Untouched: `db/`,
`foundation/bench/`, `foundation/locks/`, `foundation/contracts/`, every file of the T2 hand. Not opened: `ceo.ts`,
`the-ceos-file.ts`, `the-sign-in-service.ts`. Read of the bench's code: `index.ts` (export lines), `instance.ts` (how
`statusOf` decides "standing" — needed for the sign-up-open state), the field lines of `bench.ts` and one line of
`docker.ts` (`running: inspected.State.Running`). The bench was `INSTANCE_ABSENT` before and is after. Every run's output:
`/tmp/claude-1000/s/837983759037/scratchpad/t1/runs/`; the red trials: `…/t1/red/` (config, set-up, `red.log`, outputs).

## 1. Files — 19 new, all under 20,000 bytes; no name holds secret/token/password/key; no import leaves foundation/tests

| file | bytes | what it holds |
|---|---|---|
| identity/the-way-in-on-a-fresh-instance.test.ts | 6,464 | set-up (fresh, chain up, keys read, the API waited for until it serves os, logins, ceo); T1.1, T1.2, T1.4, T1.5, T1.8, T1.9a, T1.9c; the API's serving time annotated; down — 35 tests |
| identity/the-topic-on-a-fresh-instance.test.ts | 6,193 | set-up (… ceo, the second account by the admin key, the trial door of broadcast/fixtures); T1.6, T1.7 ×3, T1.9b; clients closed, door removed; down — 9 tests |
| identity/without-the-bench.test.ts | 6,611 | the baseline text's form; the form check and the comparison red on planted texts; byte order; `spelled` never shows a token; the HS256 signer — 6 tests |
| identity/cases/no-way-makes-an-account.ts | 11,894 | T1.1: 14 cases (13 ways + the closing count and settings) |
| identity/cases/the-install-road.ts | 5,780 | T1.2: 3 cases |
| identity/cases/the-door-over-http.ts | 5,614 | T1.4: 5 cases |
| identity/cases/nothing-else-of-os.ts | 7,116 | T1.5: 3 cases |
| identity/cases/the-platforms-baseline.ts | 4,171 | T1.8: 3 cases |
| identity/cases/open-on-the-bench.ts | 5,680 | T1.9: 3 OPEN cases (two registered in the way-in file, one in the topic file) |
| identity/cases/his-two-clients.ts | 3,443 | T1.6: 1 case |
| identity/cases/the-private-topic.ts | 4,647 | T1.7: 3 cases |
| identity/fixtures/the-platform.ts | 12,917 | keys and signing secret from `supabase status` (memory only); `asked`/`spelled` (status + the platform's code and words, never a token); signer; accounts; `untilTheApiServesOs` |
| identity/fixtures/the-baseline.ts | 6,965 | the baseline's reading (SQL, secrets masked inside the database), its form check, comparison |
| identity/fixtures/the-topic-clients.ts | 7,524 | supabase-js clients (his, the second account's, anon, admin key), closed and registered; the scene with the trial door |
| identity/expected/platform.baseline.txt | 2,572 | the hand-written baseline, 35 lines after `baseline-format 1` |
| bench/the-ceo-step.test.ts | 17,206 | T1.3: no-instance, fresh, no-chain, chain+logins; 13 cases; down — 18 tests |
| bench/the-ceo-step-and-the-sign-in-service.test.ts | 9,825 | T1.3: sign-up-open (sibling), platform-refused (silent service), bound once back — 6 tests |
| bench/fixtures/the-ceo-step.ts | 8,899 | the step's run, guarded (his address and every password the file held are looked for in each output); the file as it stands; the SSO-copy plant |
| bench/fixtures/a-sibling-sign-in-service.ts | 7,073 | the bench's own sign-in service taken off its network (still running) and put back; a sibling with sign-up open at its address and names; bounded wait on `/auth/v1/settings` |

The new directory is collected by the existing config (`include: **/*.test.ts`). `pnpm -s exec tsc -p foundation/tsconfig.json` → exit 0.

## 2. T1.1's table as it stands on the bench's own stack (sign-up closed; gotrue v2.192.0) — each a case, each spelled

| way | request | answer (status error_code msg) |
|---|---|---|
| e-mail sign-up, public key | `POST /auth/v1/signup {email,password}`, apikey anon / publishable | `422 signup_disabled Signups not allowed for this instance` |
| e-mail sign-up, no key | the same, no apikey, no bearer | `422 signup_disabled …` |
| one-time code | `POST /otp {email, create_user:true}` · `{… create_user:false}` | `422 signup_disabled …` · `422 otp_disabled Signups not allowed for otp` |
| magic link | `POST /magiclink {email}` | `422 signup_disabled …` |
| anonymous | `POST /signup {}` | `422 anonymous_provider_disabled Anonymous sign-ins are disabled` |
| phone | `POST /signup {phone,password}` · `POST /otp {phone}` | **`422 signup_disabled …`** · `400 phone_provider_disabled Unsupported phone provider` |
| OAuth | `GET /authorize?provider=github` | `400 validation_failed Unsupported provider: provider is not enabled` |
| id-token grant | `POST /token?grant_type=id_token {provider:google}` | `400 provider_disabled Provider (issuer "https://accounts.google.com") is not enabled` |
| SSO | `POST /sso {domain}` | `404 saml_provider_disabled SAML 2.0 is disabled` |
| web3 | `POST /token?grant_type=web3` solana, ethereum | `422 web3_provider_disabled Web3 provider is disabled` ×2 |
| passkeys | registration/authentication × options/verify, `POST` and `GET /passkeys` (six) | `404 passkey_disabled Passkeys are disabled` ×6; a path no route holds: `404 404 page not found` |
| manual linking | he, signed in: `GET /user/identities/authorize?provider=github&skip_http_redirect=true` | `404 manual_linking_disabled Manual linking is disabled` |
| OAuth server registration | `POST /oauth/clients/register` | `404 feature_disabled OAuth server is disabled` |
| recovery / resend, unknown address | `POST /recover` · `POST /resend {type:signup}` | `200 {}` · `200 {}`, no account |
| after all | `auth.users` ids | exactly the set-up's (his one); `/settings`: `disable_signup true`, `saml_enabled false`, `passkeys_enabled false`, external providers on: `email` only |

Each case also reads the accounts before and after and under every address it asked with (all unchanged / empty).
**Differences from MEASURED.md's table** (read with sign-up open): phone sign-up now `422 signup_disabled` (was `400
phone_provider_disabled "Phone signups are disabled"`); the anonymous sign-up still meets its own provider first (`422
anonymous_provider_disabled`); passkeys answer on six requests (MEASURED: five); the code for a phone (`/otp {phone}`) is
`400 phone_provider_disabled "Unsupported phone provider"`.

## 3. The other answers, settled

- **T1.2** public key at the admin API — create / invite / sign-up link: anon key and publishable key as bearer each
  `403 not_admin User not allowed`; no bearer each `401 no_authorization This endpoint requires a valid Bearer token`
  (MEASURED A5 gave `401 no_authorization` for "anon key" — that is the no-bearer answer; with the anon key *as bearer*
  it is `403 not_admin`). Admin key: `200` each, one account under each address (created confirmed, invited invited),
  each removed by the same key `200`. His password grant: a session; `sub` = his row's sign-in, `role`/`aud`
  authenticated, his address.
- **T1.4** `POST /rest/v1/rpc/fn_is_ceo`: he `200 true` (row unbound by the owner: `200 false`; bound again `200 true`);
  a second account `200 false`; anon key as bearer, no bearer with the anon key, no bearer and no key, the publishable
  key alone: `401 42501 permission denied for schema os`; the service key (with the anon key or itself as apikey) and
  the `sb_secret_` key alone: `403 42501 permission denied for schema os`; his claims expired (iat −2 h, exp −1 h, signed
  with the platform's secret): `401 PGRST303 JWT expired`; his claims signed with a drawn secret: `401 PGRST301 No
  suitable key or wrong key type`. His real token cannot expire within a run (`jwt_expiry` 604800) — said in the case.
- **T1.5** as him: `rpc/fn_actor`, `rpc/liveness_beat`, `rpc/broadcast {topic,event,payload}` each `403 42501
  permission denied for function <name>`; `rpc/broadcast` without its arguments `404 PGRST202 Could not find the
  function os.broadcast without parameters in the schema cache`; relations of os from the catalogue (relkind r,p,v,m,f):
  `liveness` and `principals` (tables) `403 42501 permission denied for table <name>`, `realtime_messages` (view) `…for
  view realtime_messages`; profiles public / graphql_public by Accept-Profile and Content-Profile and `/graphql/v1`:
  `406 PGRST106 Invalid schema: <profile>`, hint `Only the following schemas are exposed: os`; `GET /rest/v1/` as him:
  paths exactly `/` and `/rpc/fn_is_ceo`.
- **The API serving os after `chain up`** (SPEC §3, open until now): waited for with a 30 s bound in both identity
  set-ups; measured **314 ms** after `chain up` ended (keys read in between), annotated by the run.
- **T1.6 / T1.7** two sessions of his: two `session_id`s, one `sub` (his row's); `client.schema("os").rpc("fn_is_ceo")`
  `200 true` each; both acknowledged, ready, one look reached both once. Second account / anon on his private topic:
  `CHANNEL_ERROR` "Unauthorized: You do not have permissions to read from this Channel topic: …", never acknowledged in
  8 s, held nothing; his ready client received meanwhile.
- **T1.9 OPEN** — a token signed with the platform's secret, `sub` his row's sign-in: `200 true` (a sign-in of nobody:
  `200 false`); a client holding the admin key: acknowledged, ready, receives a look on a private `os:` topic (an anon
  client on the same topic refused); each of the four chain logins reads `app.settings.jwt_secret` — its SHA-256,
  computed in the database, equals that of the stack's `JWT_SECRET`. Each names PLAN.md §12's row this piece adds
  (SPEC §2 decision 9) and stage 5 as what turns it.
- **The step** (`node foundation/bench/src/cli.ts ceo`): no instance → `CEO_REFUSED no-instance` 6; before the chain →
  `CEO_REFUSED no-chain` 6, 0 accounts; then `CEO_BOUND sign_in=<uuid> sysid=<n>` 0; the file
  `~/.local/state/dxb/foundation-bench/ceo.json` = `defaultCeoPath()` = beside `logins.json`, outside the repository, a
  regular file, mode 600, this user's; keys exactly `email, password, sign_in, sysid`, all strings (sysid as text), the
  password 43 base64url chars; `ceoSignIn()` reads the same; it signs in as the bound account. Second call: same line,
  file (digest, inode, mtime, mode), accounts, count and the five rows (with `xmin`) unchanged. Row bound to another
  sign-in → `CEO_REFUSED bound-to-another`; CEO row removed, and CEO flag off → `CEO_REFUSED no-ceo-row`; dead run with
  the file naming the account → taken up (same id, same password); file naming another cluster / another sign-in / a
  password that does not sign in → a new account, the old gone, row and file name the new one. Code hand's: row empty
  and two accounts under his address (an SSO copy planted) → `CEO_REFUSED platform-refused`, nothing changed; bound
  account removed by the admin key → `CEO_REFUSED platform-refused`, row kept; row then emptied → made again. Sign-up
  open → `CEO_REFUSED sign-up-open`, nothing made; service silent → `CEO_REFUSED platform-refused` after ~10.8 s
  (stderr: "GET /auth/v1/settings was given no answer within 10000 ms"). `ceoSignIn` with no file naming the standing
  instance (no file at a path; the file naming another cluster) → `CeoRefused`, `reason` `no-secret`. No output of any
  run in any module held his password or his address (looked at before each answer).

## 4. The sign-up-open state, made without config.toml

The bench reads an instance as standing only while every recorded container runs (`instance.ts` `statusOf`), so
stopping the sign-in container gives `CEO_REFUSED no-instance` (seen). The fixture instead takes the bench's own
sign-in container **off the bench's network, still running** (`docker network disconnect`), and runs a sibling — the
same image, command and user, every setting of the original's but `GOTRUE_DISABLE_SIGNUP=false` — at the original's
address (`--ip`) and under its names (`--network-alias supabase_auth_DxB_Foundation`, `auth`). The gateway reaches it by
that name: the sibling answered `200 disable_signup=false` within 0.3 s, the bench said `INSTANCE_STANDING`. The
settings' values (secrets among them) pass to the Docker client in its own environment by name (`-e NAME`), never on a
command line, never printed. Put back: the sibling removed by its literal name, the original reconnected at its address
with its alias, waited for until `200 disable_signup=true` (0.1 s). The case also shows the sibling's sign-up is open
(an e-mail sign-up answered a session; the account removed by the admin key). The same "off the network, nothing in its
place" gives the silent service for `platform-refused`.

## 5. The baseline text — line forms (said at the top of fixtures/the-baseline.ts)

```
baseline-format 1
setting <role|*> in <database|*> <name>=<value>        every pg_db_role_setting entry of a role not one of the chain's five; `(set)` for a name holding "secret"
extension <name> <version> in <schema>
event-trigger <name> on <event> tags <tag,…|(any)> enabled <O|D|R|A> owner <role> executes <schema>.<function>(<args>)
member <role> of <role> admin <bool> inherit <bool> set <bool> by <grantor>   every membership authenticator holds or is held in
```
Sorted by bytes in TypeScript (never by collation), one newline at the end; the secret is masked inside the database,
so its value never reaches the process. `setting authenticator in * pgrst.db_schemas=os` and `setting authenticated in *
statement_timeout=8s` are its lines (0009). Written by hand from MEASURED.md §E, 0009 and the contract; **settled at the
catalogue — three differences**: `member postgres of authenticator admin true inherit true …` (I wrote `inherit false`;
MEASURED.md did not say); both search paths carry a backslash, `search_path="\$user", public, extensions` and
`…"\$user", public, auth, extensions` (MEASURED.md spelled `"$user"` and elided supabase_admin's). Equal on every fresh
instance since (35 lines). Not in the text (not asked): the server-level `supautils.*` settings MEASURED §E names.

## 6. How each logic case was seen red

In-case (committed): T1.4 he — row unbound → `200 false`; T1.5 relations — SELECT on the first table to authenticated →
exactly `liveness 200 (rows)`; T1.5 doors — broadcast without arguments 404; T1.1 passkeys — the no-route answer; T1.8
— the planted `lock_timeout=1s` on anon (one database-only line) and `statement_timeout=9s` on authenticated (one line
each side), each undone; T1.9a — a sign-in of nobody → false; T1.9b — anon refused on the same topic;
without-the-bench — every form offence named on planted texts, the comparison on planted lines.

One-off trials (scratch config + set-up planting around named cases, every plant read back after its undo — `red.log`):

| case(s) | plant | seen |
|---|---|---|
| T1.1 sign-up public key, no key, one-time code, magic link, anonymous, closing | sibling: sign-up open, anonymous on (+ below) | accounts made (+1 each; 7 vs 1 at the close), settings false — red |
| T1.1 phone | same | `400 phone_provider_disabled Phone signups are disabled` — red |
| T1.1 web3 / passkeys / manual linking / OAuth server | sibling: web3, passkeys, linking, OAuth server on | `400 validation_failed message is too short` / `401 no_authorization…`, `500 … Failed to initialize WebAuthn`… / `400 validation_failed Unsupported provider…` / `403 oauth_dynamic_client_registration_disabled…` — red |
| T1.2 public key refused / admin key answered / his sign-in | sibling: anon an admin role / service_role not / `GOTRUE_EXTERNAL_EMAIL_ENABLED=false` | 200s / `403 not_admin` ×3 / `422 email_provider_disabled Email logins are disabled` — red |
| T1.4 second account | `fn_is_ceo` made `select true` | `200 true` — red; put back from the file, body equal |
| T1.4 anon / admin at the schema | USAGE on os to anon / to service_role | `401/403 42501 permission denied for function fn_is_ceo` — red |
| T1.5 doors | EXECUTE on fn_actor to authenticated | `200 00000000-0000-4000-8000-000000000001` (his principal) — red |
| T1.5 profiles | `pgrst.db_schemas='os, public'` + both notices | `404 PGRST205` / `404 PGRST202` for public — red; put back → 406 |
| T1.6 / T1.9a | `fn_is_ceo` made `select false` | `['200 false','200 false']` — red |
| T1.7 he / second / anon | his row unbound / 0005's read rule / rule `to anon, authenticated` | his join `CHANNEL_ERROR`; second and anon `SUBSCRIBED` — red; rule back as it stood |
| T1.9c | the superuser sets the database default to another value | `{os_engine: false, …}` — red; put back from the stack's value |
| T1.3 first binding | his row bound to a sign-in of nobody's | `CEO_REFUSED bound-to-another` — red |
| T1.3 the file | mode 644 between two runs | red at its run: the step answered `bound-to-another` (finding, §8); the mode check alone: one-off → `mode 644` named |
| T1.3 second call; the output guard | one-off on the file | same bytes rewritten → `theFileNow` differs (inode/mtime; digest equal); an output holding the file's password or his address → refused |

**Not seen red, said plainly:** T1.1 OAuth, id-token, SSO (turning a provider on needs its credentials and a call off
the machine — not tried); T1.1 recovery (no setting tried makes it make an account; it stayed green with sign-up open —
its instrument is the one seen red above); T1.4 expired / another secret (the API's verification is not plantable from
the database; the same signer's unexpired token is believed — T1.9a); T1.9b (the admin key passes row security and the
broadcast does not ask); the step's refusal and dead-run cases (a wrong step cannot be planted from a test: they are red
at the tests' commit, where `ceo` is the CLI's usage line, exit 2 — the lead's check; within the module the same
instruments read the opposite outcomes).

A defect of my own found by the trials and fixed: `saysNothingOfTheFile` looked only for passwords collected by earlier
runs; it now reads the file itself before it looks (all runs were guarded in the modules; the instrument now stands alone).

## 7. Final counts (after the last change), one file per command

Command: `bash /tmp/claude-1000/s/837983759037/scratchpad/t1/run1.sh <dir>/<file>.test.ts final` = from the repository
root `timeout 190 pnpm -s exec vitest run --config foundation/tests/vitest.config.ts --reporter=verbose <file>`.

| file | tests | time |
|---|---|---|
| identity/without-the-bench.test.ts | 6 passed (6) | 1 s |
| identity/the-way-in-on-a-fresh-instance.test.ts | 35 passed (35) | 38 s |
| identity/the-topic-on-a-fresh-instance.test.ts | 9 passed (9) | 63 s |
| bench/the-ceo-step.test.ts | 18 passed (18) | 52 s |
| bench/the-ceo-step-and-the-sign-in-service.test.ts | 6 passed (6) | 52 s |
| **mine** | **74 / 74** | |
| bench files needing no instance: closed-to-the-environment 55, every-package-is-typechecked 7, guard-connection 20, guard-decision 8, host-lock 12, no-unchecked-removal 24 (it judges my files too), pure-decisions 39, removal-authority 25, state-directory 6, status-of 15, where-a-connect-stopped 11, a-change-keeps-the-host-lock 6 | **228 / 228** | |

No run output (34 scanned, trials included) holds a token's shape, an `sb_` key, his password or his address.

## 8. Differences and findings (named, not fixed)

1. **A `ceo.json` whose mode is not 600 is read as naming nothing**: with this instance's file at 644 and his row bound to
   its account, the step answered `CEO_REFUSED bound-to-another`. Within the contract's words (the file "does not name" the
   sign-in), conservative; the lead may want it said in the step's contract or answered otherwise.
2. **Two accounts under his address refuse only when his row is empty**: with the row bound to the file's account and a
   second (SSO) account planted, the step answered `CEO_BOUND` (measured on the scratch instance); the case holds the
   refusal where it applies (row empty).
3. MEASURED.md vs the bench now: §2 and §3 above (phone sign-up; invite with the anon key as bearer; six passkey requests;
   the baseline's `inherit true` and backslashes).
4. No difference found between the contract and the chain files or the step for anything T1 asks.

## 9. Known limits

- If a run of `the-ceo-step-and-the-sign-in-service` is killed hard mid-case, the sibling `dxb_foundation_test_open_sign_up`
  stays on the bench's network (no project label) and the bench's own sign-in container stays off it; the next `down`
  would leave the network. Remove the sibling by that name (and run `down`) before the next run. A normal failure puts
  both back in the case's `finally` and the module's last clean-up.
- The step file's red at the tests' commit and every lock are the lead's (§10).

## 10. Not done — the lead's

The lock `piece-16` for `foundation/tests/identity/` and its row in `foundation/locks/inventory.json`; **`piece-1` made
again** (four new files in `foundation/tests/bench/`; its lock also protects what they import, `identity/fixtures/the-
platform.ts` among them); commits; the red check at the tests' commit; `--only proof`; the battery; `verify --all`. The
whole battery was not run by me. Scratch left in the scratchpad only (`t1/`), nothing in the repository.
