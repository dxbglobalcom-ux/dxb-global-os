Üç tablo aşağıda. Hiçbir dosya yazılmadı, hiçbir betik çalıştırılmadı. `.env`, `.env.daemon` ve `.env.example` açılmadı.

**TABLE 1 — eski testler (R/ göreli; "case" = `it(`/`test(` satırı sayısı, `it.each` tek sayıldı)**

Şablon tarama şartı: testin konusu rol/ayrıcalık olmalı. Listeye, eşleşen 35 dosyadan konusu rol ve ayrıcalık olanlar girdi. Diğer eşleşenler en alttaki NOT FOUND satırında sayıldı.

| file | cases | contract (test's own words) | roles named |
|---|---|---|---|
| tests/b36/company-is-read-only.test.ts | 7 | describe "B36 · Block 3 — the one-way window"; it "(1) the window's SQL gives each privilege back only to who already held it" | dxb_reader, anon, authenticated, dxb_litellm |
| tests/b36/live-drills.host.test.ts | 5 | describe "B36 · Block 3-bis — the live drills, on the company's side" | dxb_reader, anon, supabase_admin, dxb_build |
| tests/b36/separation-gate.test.ts | 14 | describe "B36 Block 6 — the proof command is registered, and its judgements convict"; it "(3) the row differ convicts a row that appeared, and one that left" | not named (anahtar sözcük eşleşmesi var: grant/revoke) |
| tests/b36/battery-writes-no-company-artefact.test.ts | 3 | it "the battery's gateway profiles land somewhere disposable, not in the tracked tree" | none (yalnız `dxb_gateway_profile_dir` ortam adı) |
| tests/governance/sol-db-reach.test.ts | 12 | describe "sql_read — what it lets through" / "sql_read — what it refuses"; it "(3) a second statement, however it is smuggled" | sol_reader, supabase_admin |
| tests/governance/company-isolation.test.ts | 54 | rol anahtar sözcüğü yalnız 2 satırda; sözleşme cümlesi okunmadı | rol adı yok |
| tests/b64/routing-door-closed.test.ts | 7 | it "neither anon nor PUBLIC holds EXECUTE; authenticated and service_role still do"; "anon calling it is refused by the server (42501)" | anon, authenticated, service_role, postgres |
| tests/b64/anon-doors-closed.test.ts | 8 | describe "B64 step 1 — the writing doors are closed to anyone who has not logged in"; it.each "%s: neither anon nor PUBLIC holds EXECUTE; authenticated and service_role still do" | anon, authenticated, service_role |
| tests/b51/succession.test.ts | 17 | describe "P2 — the succession door" (6 anahtar sözcük satırı; rol sözleşmesi başlıkta değil) | anon, authenticated, service_role |
| tests/e9/library.test.ts | 13 | describe "CEO wall (§13)"; it "anon holds zero execute grant on the fn" | anon, authenticated |
| tests/c9/dashboard-doors.test.ts | 4 | describe "every door the dashboard knocks on is open to the browser's role"; it "each RPC the dashboard calls is EXECUTE-granted to authenticated" | authenticated |
| tests/phase8/crm-views.test.ts | 8 | it "direct column write is structurally denied — NO update grant exists" | authenticated, anon |
| tests/e9/approval-center.test.ts | 22 | 9 anahtar sözcük satırı; ilk describe `fn_classify_operation (§3/§6/§16)` | anon, authenticated |
| tests/phase8/approval-inbox.test.ts | 10 | 4 anahtar sözcük satırı; başlık okunmadı | anon, authenticated |
| tests/ops/restore-drill.test.ts | 18 | it dosyada `GRANT dxb_planted_role TO postgres` sınar (satır 152) | anon, dxb_planted_role, postgres |
| tests/ops/restore-drill-equal.test.ts | 4 | 1 anahtar sözcük satırı | dxb_gateway, anon |
| tests/ops/restore-drill-fakes.ts | 0 | test değil, yardımcı: sahte `CREATE ROLE dxb_gateway;` ve `roles: {anon, dxb_gateway, postgres}` | anon, dxb_gateway, postgres, supabase_admin, dxb_build |

Toplam: 17 dosya, 205 case (54 + 14 + 12 + 22 + 18 + 17 + 13 + 12 + 10 + 8 + 8 + 7 + 7 + 7 + 5 + 4 + 4 + 4 + 3 + 0 ile elle toplanan satırlar tabloda; `it=` sayıları çıktıdan aynen alındı).

**TABLE 2 — eski zincirin yarattığı ya da değiştirdiği roller**

`db/migrations/*.sql` içinde yalnız bir rol deyimi var: `authenticator` için ALTER. Diğer roller migration dışı betiklerde. `db/schema/0001-roles.sql` yeni sistemin (os_*) dosyası olduğundan eski sayılmadı.

| role | file | attributes as written | grants | comment |
|---|---|---|---|---|
| authenticator | db/migrations/20260710000019_enable_postgrest_aggregates.sql:8 `alter role authenticator set pgrst.db_aggregates_enabled = 'true';` | yalnız SET; öznitelik yok | none | satır 1-7 yorumu okunmadı |
| anon | scripts/bootstrap/preamble.sql:16 | `CREATE ROLE anon NOLOGIN` (yoksa) | none | "roles: anon / authenticated / service_role (cluster may lack them)" |
| authenticated | scripts/bootstrap/preamble.sql:17 | `CREATE ROLE authenticated NOLOGIN` (yoksa) | none | aynı satır |
| service_role | scripts/bootstrap/preamble.sql:18 | `CREATE ROLE service_role NOLOGIN BYPASSRLS` (yoksa) | none | aynı satır |
| dxb_reader | scripts/b36/company-one-way-window.sql:157,166,187,497-499 | `CREATE ROLE dxb_reader LOGIN`; `ALTER ... NOCREATEDB NOCREATEROLE NOINHERIT LOGIN CONNECTION LIMIT 8`; `BYPASSRLS`; `default_transaction_read_only = on`, `statement_timeout = '120s'`, `idle_in_transaction_session_timeout = '60s'` | hiçbir rolün üyesi olamaz (üyelikse RAISE satır 175-179) | "one login into the holding's database that can LOOK and can touch nothing" |
| sol_reader | tools/scripts/governance/sol-reader-role.sql:62-70 | `LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION BYPASSRLS CONNECTION LIMIT 3`; read-only default, `statement_timeout 10s`, `idle_in_transaction_session_timeout 15s`, `temp_file_limit 64MB` | "not a member of anything"; SELECT public, pgboss, supabase_migrations, extensions; `ALTER DEFAULT PRIVILEGES FOR ROLE postgres` ve `supabase_admin` (satır 106, 108) | "THE AUDITOR'S OWN READ-ONLY HAND INTO THE CONSTRUCTION ENGINE" |
| (varsayılan ayrıcalıklar) | db/migrations/20260717070000_grant_hardening_parity.sql:312-316 | `ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public` ×3 | ilgili rol adları satırda kesildi, okunmadı | yorum okunmadı |
| (varsayılan ayrıcalıklar) | db/migrations/20261014030000_b64_anon_doors_closed.sql:275-276 | `REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon` (public şeması) ve `FROM PUBLIC` (şemasız) | PUBLIC, anon'dan alınır | satır 12: "every function the postgres login creates in public was born anon-executable twice over" |

**TABLE 3 — eski servislerin girişleri**

| service / package | env variable | role |
|---|---|---|
| packages/shared/src/db.ts | DXB_DATABASE_URL (satır 39, 77) | postgres (b64 migration yorumu satır 21-22: "the runtime ... runs through kysely on the postgres login") |
| packages/outbox-executor/src/main.ts, scheduler.ts | DXB_DATABASE_URL | not stated |
| packages/voice/src/jarvis-daemon.ts | DXB_DATABASE_URL (yorum satır 26-29; kodda `process.env` okuması yok) | postgres (aynı b64 yorumu: "voice daemon") |
| apps/dashboard | DXB_DATABASE_URL (1 okuma); NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | tarayıcı için authenticated, sunucu için service_role (b64 migration yorumu satır 20-24); veritabanı girişi için not stated |
| scripts/b36, b43, bench, dev, library, models, org | DXB_DATABASE_URL | not stated |
| tools/scripts/governance (sol) | DXB_SOL_DB_URL | sol_reader (sol-reader-role.sql:15, sol-reader-role.sh) |
| scripts/bootstrap-db.sh | DXB_DATABASE_URL (satır 28) | not stated |
| scripts/ içindeki psql betikleri (hr, litellm, test, backup, i18n) | `psql -U` bayrağı | postgres; db-suite, perf-drill, restore-db ve schema-inventory-diff ayrıca supabase_admin |
| company-one-way-window kullanıcısı | not found | dxb_reader; hangi servisin bağlandığı ayrıca bulunmadı |

NOT FOUND / NOT READ:
- `.env`, `.env.daemon`, `.env.example` açılmadı (yasak yol). Servislerin gerçek giriş rolü orada olabilir; Table 3'te "not stated" yazılanlar bu yüzden.
- Table 1'de rol anahtar sözcüğü geçen ama konusu rol olmayan 18 dosya listeye alınmadı: e8/audit-surface, e8/alerts, e10/hook, e9/workflow-runner, c9/chat-sessions, c9/engine-owner, phase8/live-projection, phase8/broadcast-triggers, phase8/command-bar-intent, e125/activation-contract, r31/standing-conduct, b21/agent-context, b43/assigned-seats, b43/media-hands, phase7/profile-denial, b51/p6-hamza, r22/tool-surface, b41/design-skills. Bunların rol sözleşmesi taşıyıp taşımadığına karar verilmedi.
- b36/separation-gate'in kullandığı rol adı bulunamadı (`grep -oiE` boş döndü).
- company-isolation, approval-center, approval-inbox, succession, restore-drill-equal için sözleşme cümlesi okunmadı; yalnız sayı ve rol adı alındı.
- `dxb_litellm` rolünün yaratıldığı SQL bulunamadı; yalnız company-is-read-only.test.ts:271 yorumunda geçiyor. `dxb_gateway` ve `dxb_build` için de CREATE ROLE migration/betikte yok (yalnız sahte globals).
- Table 3: `packages/` altında yalnız shared, outbox-executor, voice veritabanı ortam adı okuyor; `apps/` altında yalnız dashboard.

Table 1 grep komutları:
```
grep -rliE "set role|has_table_privilege|has_function_privilege|permission denied|42501|rolname|pg_roles|row level security|service_role|sol_reader|dxb_gateway|security definer|\bgrant |\brevoke " "/home/dxb/DxB Global OS/tests" --include=*.ts
grep -cE '^\s*(it|test)(\.each)?\(' <dosya>
grep -nE "^\s*(describe|it|test)(\.each)?\(" <dosya>
grep -oiE "sol_reader|dxb_gateway|service_role|authenticated|\banon\b|authenticator|supabase_admin|dxb_[a-z_]+" <dosya>
```
Table 2 grep komutları:
```
grep -nEi "create role|alter role|create user|drop role|grant [a-z_\"]+ to [a-z_\"]+ *(;|with)|in role|bypassrls|nologin|\blogin\b" "/home/dxb/DxB Global OS/db/migrations/"*.sql
grep -rnEi "create role|alter role" <R>/scripts <R>/supabase <R>/db --include=*.sh --include=*.sql --include=*.ts --include=*.toml -l
```
