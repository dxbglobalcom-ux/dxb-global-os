# B85 stage 1, piece 16 — measured first (helper m16, 2026-12-08)

Every claim: MEASURED (command → decisive output), READ (file:line) or UNVERIFIED. Secrets are cut everywhere: a key,
token or password is named by where it is kept, never shown; a token is cut to its header and its claims' names.
Scripts of this record: `/tmp/claude-1000/s/837983759037/scratchpad/m16/` (`py/*.py`, `*.mjs`, `*.sql`, `sibling-up.sh`).

## 0. The bench, its versions, what I did to it first

- `node foundation/bench/src/cli.ts status` → `INSTANCE_STANDING sysid=7717010087019126823` (the lead's instance; no chain on it:
  no `os`, no `os_*` role).
- I applied the real chain as the chain contract says (the-chain.md:71-73): `node foundation/chain/src/cli.ts up` →
  `CHAIN_GREEN applied=8 standing=8 functions=3 reference=0`; `node foundation/bench/src/cli.ts logins` →
  `LOGINS_SET logins=4 sysid=7717010087019126823`.
- Versions (MEASURED, `docker ps … --format '{{.Image}}'`; `GET /auth/v1/health`; `select version()`; `supabase --version`):
  postgres image `17.6.1.140` (PostgreSQL 17.6) · gotrue `v2.192.0` · postgrest `v14.14` · realtime `v2.112.1` · kong `2.8.1`
  · Supabase CLI `2.109.0` (it says v3.5.0 exists) · supabase-js in `foundation/tests` `2.110.0`. Storage, studio, edge,
  mail (`[local_smtp] enabled = false`), pooler: not running.
- Context7 is not in this helper's tool set; what a setting does was read from the platform's own containers, the CLI's
  binary and by trying it.

## A. Every way to an account — open today, what closes it, how a test sees it closed

Tried over HTTP with the public (anon) key at `http://127.0.0.1:54521` (`py/a1_ways.py`, `py/a9_passkeys.py`,
`py/a10_more.py`); rows read in `auth.users` after.

| # | Way | Today on the bench (MEASURED) | Closed by | A test sees it closed by |
|---|---|---|---|---|
| A1 | e-mail sign-up `POST /auth/v1/signup {email,password}` | **OPEN**: `HTTP 200`, a session (access token) and a confirmed user, with the anon key, with the publishable key, and with **no apikey at all** | `[auth] enable_signup = false` → `GOTRUE_DISABLE_SIGNUP=true` (mapping MEASURED, §A.2) | `HTTP 422 error_code signup_disabled "Signups not allowed for this instance"`; `GET /auth/v1/settings` → `"disable_signup": true`; `auth.users` count unchanged |
| A2 | phone sign-up `{phone,password}` | closed: `HTTP 400 phone_provider_disabled "Phone signups are disabled"` | already: `[auth.sms] enable_signup = false` (config.toml:276) → env `GOTRUE_EXTERNAL_PHONE_ENABLED=false`; no SMS provider (`settings.sms_provider ""`) | the same 400 |
| A3 | anonymous `POST /auth/v1/signup {}` | closed: `HTTP 422 anonymous_provider_disabled` | already: `enable_anonymous_sign_ins = false` (config.toml:195). Sign-up closed closes it again: sibling with anonymous ON and sign-up OFF → `422 signup_disabled` | 422 |
| A4 | one-time code / magic link `POST /auth/v1/otp {email, create_user:true}`, `POST /auth/v1/magiclink` | **OPEN — makes an account**: `HTTP 200 {}` each, and a confirmed `auth.users` row appears for each address (`m16-otp-…`, `m16-magiclink-…`). The code goes nowhere: GoTrue logs `"Noop mail client being used"` (no SMTP). `create_user:false` for an unknown address → `422 otp_disabled "Signups not allowed for otp"` | `enable_signup = false`: sibling → `/otp` and `/magiclink` each `422 signup_disabled` | 422 and no new row |
| A5 | invitation `POST /auth/v1/invite` | anon key → `401 no_authorization`; **service key → `200`, an invited row** | not closed by sign-up: sibling with sign-up closed → `200`. Held by whoever holds the admin key | — (it is the install step's road) |
| A6 | admin API `POST /auth/v1/admin/users`, `/admin/generate_link {type:signup}` | anon and publishable key → `403 "User not allowed"`; **service key and `sb_secret_` key → `200`** a confirmed user; generate_link signup → `200` a row | not closed by sign-up (sibling: `200` both) | — (the install step's road) |
| A7 | OAuth `GET /auth/v1/authorize?provider=github`; `token?grant_type=id_token` (google); SSO `POST /auth/v1/sso` | closed: `400 validation_failed "provider is not enabled"`; `400 provider_disabled`; `404 saml_provider_disabled`. `/settings` external: every provider `false` but `email` | already (`[auth.external.*] enabled = false`; SAML not configured) | the same answers; `/settings` |
| A8 | web3 `token?grant_type=web3` (solana, ethereum) | closed: `422 web3_provider_disabled` | already (`[auth.web3.solana] enabled = false`; env `GOTRUE_EXTERNAL_WEB3_ETHEREUM_ENABLED=false`) | 422 |
| A9 | passkeys `/auth/v1/passkeys/*` | closed: `404 passkey_disabled` (5 paths); `/settings "passkeys_enabled": false` | already (`[auth.passkey]` commented → `GOTRUE_PASSKEY_ENABLED`, a format string of the CLI). Sibling with passkeys ON: `registration/options` → `401 "This endpoint requires a valid Bearer token"` (adds a passkey to a signed-in account — no sign-up); `authentication/options` → `500 "Failed to initialize WebAuthn"` (no RP set) | 404 |
| A10 | manual identity linking `GET /auth/v1/user/identities/authorize` (signed in) | closed: `404 manual_linking_disabled` | already (`enable_manual_linking = false` → `GOTRUE_SECURITY_MANUAL_LINKING_ENABLED=false`) | 404 |
| A11 | recovery `POST /auth/v1/recover`, `/resend` | `200 {}` for an existing and for an unknown address; no row made (`m16-nobody-*` rows: 0); the mail goes to the no-op mailer, so nobody receives a link — except by the admin key (B4) | n/a (makes no account) | — |
| A12 | a direct INSERT into `auth.*` | INSERT on `auth.users`, `auth.identities`, `auth.sessions` (`has_table_privilege`): **postgres (the installer), supabase_auth_admin, supabase_admin** `t`; dashboard_user `t` but it cannot log in; every other role `f` — the four foundation logins, authenticator, anon, authenticated, service_role among them. Tried as the installer, rolled back: `insert into auth.users …` → `INSERT 0 1`, `insert into auth.identities …` → `INSERT 0 1`, after rollback 0 | not closable by config; the installer's and the sign-in service's own logins | — |
| A13 | **no account at all: a token minted with the JWT secret** | HS256 `{role: authenticated, sub: <uuid no account has>}` → the data API `200`, believed (claims sub = that uuid); the broadcast: join `ok`, also on a private `os:` topic. GoTrue's own `GET /auth/v1/user` refuses it (`403 user_not_found`); the API and the broadcast do not look the account up. A minted `role: service_role` token → `POST /auth/v1/admin/users` `200` | only by a secret nobody but the platform holds (B) | the API's `401 "No suitable key or wrong key type"` for a token signed with another secret |
| A14 | OAuth server client registration | closed: `404 feature_disabled "OAuth server is disabled"` | already (`[auth.oauth_server] enabled = false`) | 404 |

A.1 The gateway checks no key. `POST /auth/v1/signup` with no `apikey` header → `200` and a session (A1). READ in the Kong
container: `/home/kong/kong.yml` routes carry only `cors` and `request-transformer` (env `KONG_PLUGINS=request-transformer,cors`),
line 80 `# TODO: validate apikey`. The bench's API is bound to 127.0.0.1 (make.ts), so "a stranger" is anything on this machine.

A.2 What the closing settings do — tried WITHOUT touching the repository's file:
- The bench's own instance cannot be remade from a copy: READ make.ts:40 (`CONFIG = join(benchDirectory, "supabase/config.toml")`)
  and make.ts:157 (`start --workdir benchDirectory`). So I tried (1) a **sibling sign-in container** — same image, the bench auth
  container's own environment with named changes, same database, published on 127.0.0.1:54591, removed after (`sibling-up.sh`,
  `py/s1_sibling.py`, `py/s2_variants.py`); (2) a **separate small CLI stack** from a changed copy of the config (project
  `m16_mapping_probe`, ports 546xx, a loopback network; `supabase stop --no-backup` after: 0 containers, 0 volumes, network removed).
- `GOTRUE_DISABLE_SIGNUP=true` (sibling): signup, `/otp`, `/magiclink`, anonymous-even-when-enabled → `422 signup_disabled`;
  admin create, invite, generate_link → `200`; an existing user's password sign-in → `200` session; the admin key's magic link →
  verify → session.
- **The CLI mapping, MEASURED on the copy** (`docker inspect` of its auth container): `[auth] enable_signup = false` →
  `GOTRUE_DISABLE_SIGNUP=true`; **`[auth.email] enable_signup = false` → `GOTRUE_EXTERNAL_EMAIL_ENABLED=false`**, and with that
  the copy answers his kind of sign-in `422 email_provider_disabled "Email logins are disabled"` (the sibling with only that
  change, on an existing admin-made user: the same 422; the admin key's magic link still gives a session).
- **What the lead must change** (I changed nothing): `foundation/bench/supabase/config.toml:193` `enable_signup = true` → `false`
  (the `[auth]` one). **Line 238 (`[auth.email] enable_signup`) must stay `true`** while he signs in by e-mail and password —
  false turns e-mail logins off. Lines 195, 197, 276, 344, 361, 389 already close their ways.
- `[auth] jwt_secret` exists in this CLI (its binary: `JwtSecret toml:"jwt_secret"`, `"Invalid config for auth.jwt_secret. Must be
  at least 16 characters"`). On the copy, `jwt_secret = "env(M16_JWT_SECRET)"` (random, never printed): GoTrue's secret equals it
  (hash `True`) **and the copy's database default `app.settings.jwt_secret` equals it** (hash `True`) — READ in the CLI binary:
  `ALTER DATABASE postgres SET "app.settings.jwt_secret" TO :'jwt_secret';`. And `supabase status` called without that variable
  answers keys of another secret (its JWT_SECRET equals neither the bench's nor the running one) — the copy refused its service key
  `403 bad_jwt "signature is invalid"`. The tests read the keys by `supabase status` with `env: { PATH }` only
  (READ foundation/tests/broadcast/fixtures/the-clients.ts:36).

## B. The admin (service) key

- **What it does** (MEASURED, `py/b2_service.py`, `py/a1_ways.py`): makes accounts (A5, A6); **becomes any existing account
  without its password** — `POST /auth/v1/admin/generate_link {type: magiclink, email}` `200` (fields include `hashed_token`,
  `email_otp`, `action_link`), then `POST /auth/v1/verify {type: magiclink, token_hash}` with the anon key → `200`, a session whose
  `sub` is that user; sets an existing user's password (`PUT /auth/v1/admin/users/<id>` `200`) and then signs in with it (`200`).
- At the data API: **passes row security** — a table with row security on and no policy: anon key `[]`, service key and the
  `sb_secret_` key `[{"id": 1}]`; **does not pass a missing GRANT** — `403 "permission denied for table ungranted"`; reaches
  exposed schemas only — `406 "Invalid schema: os"` (also `auth`, `realtime`, `os_chain`).
- At the broadcast: the service key and a minted `service_role` token **join a private `os:` topic** (`ok`); the anon key alone
  is refused there (`Unauthorized: You do not have permissions to read from this Channel topic`). Row security is not asked for
  `service_role` (no probe line was logged for it, D).
- **Where the bench keeps it.** No file of the bench's holds it. It is: computed by `supabase status` (the tests read it so,
  the-clients.ts:33-58); written in clear in Kong's `/home/kong/kong.yml` (the `sb_secret_`/`sb_publishable_` keys and the legacy
  tokens they map to, lines 48–188); and derivable by anyone with the JWT secret, which stands in the environment of the auth
  (`GOTRUE_JWT_SECRET`, 55 chars), rest (`PGRST_JWT_SECRET`, a 335-char key set), realtime (`API_JWT_SECRET`, `API_JWT_JWKS`) and
  db (`JWT_SECRET`) containers, and **in the database's own defaults**: `pg_db_role_setting` row for database `postgres`:
  `app.settings.jwt_secret=(cut)`, `app.settings.jwt_exp=604800`.
- **Every database login reads that secret** (`py/b1_secret_reach.py`, equality of hashes only): os_engine, os_executor, os_intake,
  os_reader, authenticator, supabase_auth_admin, pgbouncer, supabase_read_only_user — each
  `app.settings.jwt_secret is set and EQUALS the stack JWT_SECRET`; os_reader also reads the catalogue row (`count 1`).
  The value is the CLI's built-in constant (it occurs once in the CLI binary's own strings), so a valid service_role or
  authenticated token (HS256 of that secret) can be signed by anyone who has the CLI (A13 did it).
- Who may take it out of the database defaults: **not the installer** — `ALTER DATABASE postgres RESET "app.settings.jwt_secret"`
  → `42501 permission denied to set parameter "app.settings.jwt_secret"` (the database is the installer's: `datdba` postgres);
  the superuser may (`supabase_admin` through `docker exec`, inside a rolled-back transaction: `ALTER DATABASE`). `_realtime.tenants.jwt_secret`
  holds 88 chars that do not equal the secret in clear (encrypted by `DB_ENC_KEY`: UNVERIFIED).
- Who reads the Docker places: `/var/run/docker.sock` `root:docker 0660`; `getent group docker` → `docker:x:116:dxb`.
- **Can the install step make the one identity with it?** Yes: `POST /auth/v1/admin/users {email, password, email_confirm:true}`
  `200`, also with sign-up closed (sibling `200`); the installer could also write `auth.users`/`auth.identities` directly (A12).
  **Can the key then be kept from every resident service?** Not on this bench as it stands: every login mints it from
  `app.settings.jwt_secret`, and every process of user `dxb` reads it through Docker. Taking the database default out is a
  superuser's step; what the resident services run as is not measured here (UNVERIFIED).

## C. How a token reaches a door, and what may be believed

Probe (made on the instance only, removed after; `probe-make.sql`, `probe-context2.sql`): schema `m16_probe`; `context()` reports
the session and the request settings (secret ones only as present/length); `whoami()` (invoker) and `whoami_definer()` —
SECURITY DEFINER owned by `os_owner`, `search_path = pg_catalog, pg_temp`, like `os.fn_actor()`. Exposed by §E's in-database road.

- **The token.** A user made by the admin key, signed in by `POST /auth/v1/token?grant_type=password`: header `alg ES256`, `kid`
  present; claims `aal, amr, app_metadata, aud, email, exp, iat, is_anonymous, iss, phone, role, session_id, sub, user_metadata`;
  `sub` = the `auth.users` id; `role authenticated`. The anon and service keys: `HS256`, claims `exp, iss, role`.
- **The data API's login and statements.** It connects as `authenticator` (env `PGRST_DB_URI`; `pg_stat_activity` application
  `PostgREST 14.14`). Per request, from `extensions.pg_stat_statements` (userid `authenticated`):
  `select set_config('search_path', $1, true), set_config($2, $3, true), set_config('role', $4, true), set_config('request.jwt.claims', $5, true), set_config('request.method', $6, true), set_config('request.path', $7, true), set_config('request.headers', $8, true), set_config('request.cookies', $9, true)`
  — **every one transaction-local**; `$2/$3` is the role's own setting (absent for `service_role`, which has none); a stable call
  runs in `BEGIN ISOLATION LEVEL READ COMMITTED READ ONLY`. It sets **no** `request.jwt.claim.sub` / `.role` (probe: `ABSENT`).
- **Inside the request** (user's token): `session_user authenticator`, `current_user authenticated`, `current_setting('role')`
  `authenticated`, `statement_timeout 8s` (anon key: `anon`, `3s`; service key: `service_role`, `8s`), `lock_timeout 8s`,
  `transaction_read_only on`. **Inside the definer of os_owner:** `current_user os_owner`, `session_user authenticator`,
  `current_setting('role')` still `authenticated`, `request.jwt.claims` visible with `sub` = the user's id, and it reads
  `os.principals` (5 rows).
- **`auth.uid()`** (READ, `pg_proc`): `coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid`
  — it prefers the old setting, which this API does not set and any session may; it lives in `auth`, where os_owner has no USAGE.
- **Minted tokens at the API** (`py/c1_token.py`): `role authenticated` + any `sub` → `200` (believed); `role service_role` →
  `200`; `role postgres` / `os_owner` / `supabase_admin` → `403 permission denied to set role "…"`; expired → `401 JWT expired`;
  another secret → `401`.
- **Who can say the settings by itself** (`py/c2_matrix.py`, each login on its own TCP session): all 12 logins that come in set
  `request.jwt.claims` and `request.jwt.claim.sub`, and a definer of os_owner reads what they set. `role` → `authenticated`:
  only **authenticator, postgres, supabase_storage_admin** (through its SET membership in authenticator) and **supabase_admin**;
  the others `42501`. `session_user` becomes `authenticator` only by logging in as it, or by the superuser's
  `set session authorization authenticator` (`supabase_admin` → `authenticator/authenticator`); every other login `42501`. The
  installer cannot change authenticator (`42501 "authenticator" is a reserved role, only superusers can modify it`, supautils) but
  may grant `authenticated` to a login (`GRANT ROLE`, rolled back) and set authenticator's and authenticated's settings.
  Logins that come in with the CLI's local password: authenticator, postgres, supabase_auth_admin, supabase_storage_admin,
  supabase_replication_admin, supabase_read_only_user, pgbouncer, supabase_admin (refused: supabase_etl_admin,
  supabase_functions_admin, dashboard_user).
- **The condition tried, and tried to break** (`candidate.sql` `m16_probe.actor_candidate()`, `py/c3_break.py`,
  `py/c4_break_logins.py`): a service by `p.login = session_user`; otherwise his row (`kind human`, `sign_in::text` =) the claims'
  `sub` **only** inside `CASE WHEN session_user IN ('authenticator', 'supabase_admin') AND current_setting('role') = 'authenticated' AND claims->>'role' = 'authenticated' THEN claims->>'sub' END`.
  With a real user bound to the CEO's row (unbound after, `finally`):
  API — the bound user's token → **CEO**; a second user → NULL; anon key → NULL; service key → NULL; minted
  `authenticated` + the bound sub → **CEO**; minted `service_role`/`anon` + that sub → NULL.
  Broadcast (a read policy "candidate = CEO" on an `m16:` topic) — bound user `ok`; second user, anon `Unauthorized`; minted
  authenticated + the bound sub `ok`; service key `ok` (row security not asked).
  Every login, claims for the session, after every role it may take: os_engine/os_executor/os_intake/os_reader → their own
  service row; postgres (direct, and `set role authenticator` → `authenticated`) → NULL; supabase_storage_admin (both ways) →
  NULL; supabase_auth_admin, supabase_replication_admin, supabase_read_only_user, pgbouncer → NULL; **authenticator → CEO;
  supabase_admin → CEO**. Claims that are no JSON: from an untrusted session NULL (the CASE parses nothing), from the two trusted
  `22P02`.
- **What may be believed:** a claim is the platform's only on a session whose `session_user` is the API's login
  (`authenticator`) or the broadcast's (`supabase_admin` on this bench) **and** whose `role` is `authenticated`; read
  `request.jwt.claims` only. It is then exactly as true as (i) those two logins' passwords and (ii) the JWT signing secret. On this
  bench both are public: the CLI's local password `postgres` lets both in, and the secret is the CLI's constant, readable in every
  session (B). A door cannot tell a GoTrue token from a minted one by its claims (the API passes claims, not the header).

## D. The broadcast service

- Connects as **`supabase_admin`**, the superuser (env `DB_USER=supabase_admin`; `pg_stat_activity`: `cluster_node_realtime@127.0.0.1`
  ×2, `supabase_mt_realtime` ×5; the check ran on application `realtime_connect`).
- Its check at a private join (`rt-join.mjs`; `pg_stat_statements`; server log): as supabase_admin
  `INSERT INTO "realtime"."messages" ("topic","updated_at","inserted_at","extension") VALUES ($1,$2,$3,$4) RETURNING *`; then
  `SELECT set_config('role', $1, true), set_config('realtime.topic', $2, true), set_config('request.jwt.claims', $3, true), set_config('request.jwt.claim.sub', $4, true), set_config('request.jwt.claim.role', $5, true), set_config('request.headers', $6, true)`
  — all transaction-local; then as the role
  `SELECT m0."id", … FROM "realtime"."messages" AS m0 WHERE ((m0."topic" = $1) AND m0."id" = ANY($2))`; rolled back
  (`realtime.messages` holds 0 rows after).
- What a SELECT policy's definer (os_owner) saw, logged by `raise log 'M16PROBE …'` (`docker logs supabase_db_DxB_Foundation`):
  `session_user supabase_admin`, `current_user os_owner`, `role` GUC `authenticated` (anon key alone: `anon`),
  `request.jwt.claims` = the token's claims, `request.jwt.claim.sub` = sub (`''` for anon), `request.jwt.claim.role`,
  `request.headers` (x-forwarded-*, x-real-ip only), `realtime.topic`, **`statement_timeout 0`, `lock_timeout 0`** (no role
  setting applied), `principals_seen 5`.
- **A policy on its messages table can call a definer that reads the holder's identity**: yes, with USAGE on the function's
  schema and EXECUTE for `authenticated` — the trial rule decided the joins (C). `service_role` is never asked (it passes row
  security) — the service key reads every private topic. Today's `os_broadcast_read` admits every `authenticated`: a minted token
  with an unknown sub joined a private `os:` topic.

## E. Giving the data API one more schema, and the baseline no text holds

- Config: `[api] schemas` → env `PGRST_DB_SCHEMAS` (bench env `public,graphql_public` = config.toml:27; the copy's PostgREST log
  `db-schemas=public,graphql_public,os_read`). Fixed when the container is made. **A schema that does not exist at `supabase start`
  makes the start fail**: PostgREST `3F000 schema "os_read" does not exist` on every retry, the CLI `Error status 503`, containers
  stopped and removed (copy with the gateway; a third start without that schema came up clean). On the bench the chain runs after
  the start, so this road makes `up` fail as the bench stands (on the bench's own make: UNVERIFIED, inferred from the same CLI).
- In-database road (MEASURED on the bench, PostgREST 14.14): `alter role authenticator set pgrst.db_schemas = 'public,graphql_public,m16_probe'`
  (the installer may: supautils `reserved_roles` names `authenticator*`), `notify pgrst, 'reload config'` — the profile was then
  accepted but the function not yet in the cache — `notify pgrst, 'reload schema'` → `200`. It overrides the env. Reset +
  both notifies → `406 "Only the following schemas are exposed: public, graphql_public"`. The event triggers `pgrst_ddl_watch` /
  `pgrst_drop_watch` notify the API on DDL.
- What `authenticated`/`anon` then need: USAGE on the schema (without it: `403 "permission denied for schema m16_probe"`) and a
  grant on each object (without it: `403 "permission denied for table …"`, B).
- Per-role settings today (`select … from pg_db_role_setting …`): `anon {statement_timeout=3s}` · `authenticated
  {statement_timeout=8s}` · `authenticator {session_preload_libraries=supautils, safeupdate, statement_timeout=8s, lock_timeout=8s}`
  · `postgres {search_path="$user", public, extensions}` · `supabase_admin {search_path=…, log_statement=none}` ·
  `supabase_auth_admin {search_path=auth, idle_in_transaction_session_timeout=60000, log_statement=none}` ·
  `supabase_functions_admin {search_path=supabase_functions}` · `supabase_read_only_user {default_transaction_read_only=on}` ·
  `supabase_storage_admin {search_path=storage, log_statement=none}` · database `postgres` for all roles
  `{app.settings.jwt_secret=(cut), app.settings.jwt_exp=604800}`. The API applies the impersonated role's own settings per
  request (C: 8s/3s). The installer may change `authenticated`'s and `anon`'s (`ALTER ROLE` inside a rolled-back transaction).
- Extensions (`select extname, extversion, nspname … from pg_extension …`): pg_net 0.20.3 (extensions), pg_stat_statements 1.11
  (extensions), pgcrypto 1.3 (extensions), plpgsql 1.0, supabase_vault 0.3.1 (vault), uuid-ossp 1.1 (extensions).
- Event triggers (`… from pg_event_trigger …`), all supabase_admin's, enabled `O`: issue_graphql_placeholder (sql_drop, DROP
  EXTENSION), issue_pg_cron_access / issue_pg_graphql_access / issue_pg_net_access (ddl_command_end, CREATE EXTENSION),
  pgrst_ddl_watch (ddl_command_end, no filter), pgrst_drop_watch (sql_drop, no filter).
- Also outside every text (`select name, setting from pg_settings where name like 'supautils.%'`): `supautils.reserved_roles`
  (… `service_role*, authenticator*, authenticated*, anon*` …), `privileged_role_allowed_configs` (log_statement among them),
  `session_preload_libraries = supautils`; memberships of `authenticator` (members: postgres ADMIN/SET, supabase_storage_admin
  SET) and its grants of anon/authenticated/service_role (SET, no INHERIT) (`… from pg_auth_members …`).

## F. Piece 15's T1.4, and what else turns

- T1.4 `foundation/tests/principals/cases/nothing-makes-it-someone-else.ts:181-186`: `asOutside({ login: "authenticator", as:
  "authenticated" }, …)` five ways, then `expect(authenticatedSaid).toEqual(answeredThroughout(refusedAtTheSchema("os")))`. It
  turns the day `authenticated` has USAGE on `os` — and under C's rule it then answers the CEO's key for the made-up sign-in: the
  API's own login speaks for whoever it says (piece-15/SPEC.md §7, first known limit).
- Same shape: `principals/cases/the-door-answers-the-caller.ts:67-70` (anon, authenticated, service_role on the installer's
  session → `refusedAtTheSchema("os")`) and `:74-84` (`"authenticated false"` for EXECUTE on the door);
  `liveness/cases/who-may-call.ts:45-48` and `:52-61` (the beat door, same; `"authenticated false"` at :59); `separation/cases/attempts-other-direction.ts:19-28`
  with the assertion at `:77` (authenticator as itself and as anon/authenticated/service_role refused at the schema everything of
  the new side). A separate exposed read schema moves none of these; USAGE on `os` moves all; EXECUTE on fn_actor moves the
  `authenticated false` lines.
- Open sign-up held as OPEN: `broadcast/cases/delivery-open-sign-up.ts:14-26` (`expect(answered).toBe("a session")` at :19; its
  comment :8-12 says it turns when sign-up closes), through `broadcast/fixtures/the-clients.ts:103-115` (`auth.signUp`),
  `delivery-scene.ts:13-14, 33-34`, registered at `delivery-on-a-fresh-instance.test.ts:13, 89`.
- "Every signed-in client reads": every case with `scene.signedIn(topic, "private")` — delivery-to-a-signed-in-client.ts:17,31,33;
  delivery-is-not-a-send-that-returned.ts:20; delivery-kept-to-its-own.ts:20,22; delivery-not-by-a-clients-own-send.ts:22,24,50,52,85;
  delivery-not-on-a-public-channel.ts:25; delivery-not-over-http.ts:29,48; delivery-refused-to-an-anonymous-client.ts:22. Their
  user is made by the admin key (the-clients.ts:65-72 — still `200` with sign-up closed) but is not bound to his row: they turn
  when the read policy admits his principal alone. The sign-in they use (the-clients.ts:83-88, password grant) stops if line 238
  is set false.

## What I left on the instance (it stands: `INSTANCE_STANDING sysid=7717010087019126823`)

- Applied by me: the real chain (`CHAIN_GREEN applied=8 standing=8 functions=3 reference=0`) and the four logins (`LOGINS_SET`).
- Left: 20 accounts in `auth.users` (every one `m16-…@example.test`; 0 others, 0 anonymous), 20 identities, 14 sessions; `M16PROBE`
  lines in the database's log (claims' names and test ids, no secret); my statements in `pg_stat_statements`.
- Removed (checked): schema `m16_probe` with its functions and two tables; my two policies on `realtime.messages` (three stand:
  os_broadcast_read/send/send_only); authenticator's `pgrst.db_schemas` (its settings are again the three above); the CEO's row
  bound and unbound twice — `os.principals` is the five rows, `sign_in` empty. After: API `406` on `m16_probe`;
  `chain snapshot --check real.snapshot.txt` → `SNAPSHOT_EQUAL lines=693`; `separation --check real.separation.txt` →
  `SEPARATION_EQUAL lines=234`.
- Beside the bench, made and removed: container `m16-gotrue-sibling`; stack `m16_mapping_probe` (0 containers, 0 volumes) and
  network `m16_mapping_net`.

## What did not work at first, and what I did

- A `strings | grep` with wide repetition windows was stopped by the machine's cost hook; redone as a saved dump and fixed-string
  greps (the dumps deleted after).
- PostgREST's admin `/config` → `404` in v14.14: the request's settings were read with the probe and `pg_stat_statements` instead.
- `pg_settings` does not list custom (placeholder) settings: the probe asks a fixed list of names; the complete list of what each
  service sets is its own `set_config` statement, quoted in C and D.
- The copy's first start excluded the gateway, so its failure was ambiguous; started again with the gateway (fails on the missing
  schema) and a third time without it (clean).
- A grant on an os_owner-owned probe function by the installer was a no-op (`WARNING: no privileges were granted`); redone as os_owner.

## A slip to know

The `pg_db_role_setting` query of §E printed the value of `app.settings.jwt_secret` once into my session's output, before I cut
it in later queries. It is the CLI's built-in public constant (in the CLI binary), not a holding secret. No key, token or password
of the bench's logins was printed.

## UNVERIFIED

- The company's platform: the broadcast's login there, whether `app.settings.jwt_secret` is set there, how a schema is exposed
  there, what resident services run as and whether they reach Docker.
- The bench's own `up` with `[api] schemas` naming a schema the chain makes later (measured on the copy with the same CLI).
- Whether the outside/separation texts see `alter role authenticator set pgrst.db_schemas` (not checked with it in place).
- A `session_id` check against `auth.sessions` as a way to tell a GoTrue token from a minted one (not built; os_owner has no USAGE
  on `auth`).
- Third-party auth (Firebase, Auth0, Cognito, Clerk), the custom-access-token hook, passkey sign-in with a relying party set, a
  phone provider: not tried.
