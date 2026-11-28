# B85 · aşama 0 · parça 7 — kör denetim raporu

**Karar: REFUTED — 2 engelleyici (A), 7 hemen düzeltilecek (B).** Ayrım metni ACL düzeyinde sağlam ve dürüst. Ama parçanın kanıtladığını söylediği iki cümle bu tezgâhta doğru değil; metin de denemeler de bunu görmüyor.

Hiçbir şey çalıştırmadım. Aşağıdakiler koddan, testlerden, kanıt dosyalarından ve PostgreSQL 17'nin belgelenmiş davranışından çıkarıldı; koşu isteyen her iddia `UNVERIFIED` olarak işaretli ve onu çözecek ölçüm yazılı. Git elimde yoktu: `git show --stat` ve eski/yeni SQL karşılaştırması yapılmadı.

## 0. Koda ve SPEC'e bakmadan önce yazılan koşullar

"Yeni girişler eskiye ulaşamaz, eski çalışma zamanı yeniye ulaşamaz, ortak olan her şey karşılaştırılan bir metnin satırıdır" cümlesi için şunlar doğru olmalı:

1. İki taraf tek bir kuralla katalogdan hesaplanır; her nesne ve rol tam bir tarafa düşer, bilinmeyen ad kırmızıdır.
2. Metin ACL taşıyan her türü, sahipliği, üyeliği (admin/inherit/set) ve rol niteliklerini okur.
3. Aynı olgu her örnekte ve her gün aynı satırı verir (oid yok, üretilmiş ad yok).
4. Karşılaştırma tam eşitliktir, iki yönlüdür, hiçbir şey yazmaz.
5. Bir ret, aynı bağlantıda izinli bir işlem başarıldıktan sonra ve yalnızca o ayrıcalığın reddi olarak sayılır.
6. ACL'nin dışından geçen yollar ya denenir ya adıyla sınır olarak yazılır: sahibinin haklarıyla çalışan nesneler (definer fonksiyon, görünüm, tetikleyici), grant gerektirmeyen rol nitelikleri (REPLICATION, CREATEROLE, BYPASSRLS), PUBLIC, kümedeki başka veritabanları, `pg_net`, NOTIFY, kilitler, katalog.

## 1. İstenen yapıldı mı?

Kısmen. Araç ve izin listesi istendiği gibi kurulmuş: 384 satır kanıtla tutuyor, okuyucu salt okunur, denemeler gerçek bağlantıda. PLAN'ın cümlesi — "a service role of the new one cannot reach the old tables" — ise bu tezgâhta yazma yönünde doğru görünmüyor (A1). Ters yön için de metin, eski tarafın tek ifadeyle açabileceği bir geçidi satırsız bırakıyor (A2).

## 2. A bulguları (engelleyici)

### A1 — Yirmi tetikleyici definer fonksiyon "çağrılamaz" değil
- **İddia:** SPEC §3 olgu 5 (`SPEC.md:74-80`), §9.3 (`:330-332`), test C.5.
- **Karar:** REFUTED (belgelenmiş davranıştan; koşu yok).
- **Bulgu:** `cases/attempts-definer-functions.ts:42-49` yalnızca doğrudan çağrıyı dener ve `0A000` cevabını kapanış sayar. PostgreSQL'de bir tablonun sahibi, EXECUTE hakkı olan her fonksiyonu o tabloya tetikleyici olarak bağlayabilir. Geçici tablo da sayılır ve PUBLIC'in `postgres` veritabanında TEMPORARY hakkı var (`real.separation.txt:14`). Fonksiyon SECURITY DEFINER olduğu için `postgres` olarak çalışır (`:337-339`), satırı ise os girişi biçimlendirir.
- **Etki:** Okuduğum gövdeler eski tablolara yazıyor ve eski yayın konularına gönderiyor:
  - `fn_task_awaiting_approval_bridge` → `approvals` tablosuna `pending` satır (`db/migrations/20260719003000_task_approval_truth_sync.sql:17-45`). Yani yeni sistemin bir servis girişi CEO'nun onay kutusuna satır düşürebilir.
  - `fn_alert_on_run_failed` → `alerts` (`20260713080000_e84b_alerts.sql:153-169`).
  - `broadcast_task_events` / `broadcast_approvals` / `broadcast_cost_ledger` → `dxb:` konuları (`20260710000013_broadcast_triggers.sql:7-30`).
- **Neden görünmüyor:** C.3 yalnızca doğrudan DML dener ve geçer. Metin 22 satırı kabul ediyor. §9.3 yalnızca "one reads a setting" diyor.
- **Kanıt:** Ölçüm iki parçayı ayrı ayrı yapmış, birleşimini hiç yapmamış: geçici tablo "yes" (`MEASURE-REPORT.md:118`), doğrudan çağrı `0A000` (`:49`, `lead-u2.out:15-16`). Yirmi gövdenin sekizini okudum, kalan on ikiyi okumadım.
- **`UNVERIFIED` — çözecek ölçüm:** Yok edilecek bir örnekte, os girişi olarak, geri alınan bir işlemde: girişin kendi geçici tablosuna yirmiden biri bağlanır ve bir satır yazılır. Cevap `42501` değilse gövde çalışmıştır.
- **Düzeltme:**
  1. SPEC §3 olgu 5, §9.3 ve BUILD.md'nin "no table of the old system is reachable through them" cümlesi düzeltilir.
  2. C.5'e bu yolu gösteren bir durum eklenir; `0A000` kapanış diye sunulmaz.
  3. Karar sizin: kurulumcu bunu kapatabiliyor (`lead-u1.out:35-38`, `f | f | f`). Ya tezgâh tarifinde şimdi kapatılır ve 22 satır kilit commit'iyle metinden çıkar, ya da gerçek etkisiyle adlı istisna olarak taşınır. Ben şimdi kapatmayı öneririm; aşama 1–4 bu tezgâhta kurulacak.

### A2 — Eski taraftaki, güç sahibi bir role ait nesne yeni tarafa satırsız geçit açar
- **İddia:** SPEC §4 `grant` (a)/(b); §9.1'in aşama-5 cümlesi.
- **Karar:** REFUTED (belgelenmiş davranıştan).
- **Bulgu:** `separation/grants.ts:37-41` dışarıdaki bir nesnede yalnızca PUBLIC'e ya da zincir rolüne verilen kalemi satır yapar. `public` içinde `postgres`'e ait, `os` tablosunu okuyan bir görünüm ya da definer fonksiyon, `authenticated` veya `anon`'a verildiğinde hiçbir satır eklemez. Görünüm sahibinin haklarıyla çalışır; `postgres` her şeyi okur ve satır güvenliğini geçer (`real.separation.txt:337-338`, `m4.out:22`).
- **Etki:** C.7 `anon`/`authenticated`/`service_role` için "her şey reddedildi" diyor (`cases/attempts-other-direction.ts:18-27`). Eski zincire eklenecek tek bir dosya bu cümleyi yanlış yapar ve hiçbir şey kırmızıya dönmez. BUILD "B32 ve B81 ekranlarını yeni şemada çizer" dediği için eski panonun böyle bir kısayola gitmesi sıradan bir hatadır.
- **§9.1 kapatmıyor:** "nothing of any runtime logs in as the installer" cümlesi girişi kapatır. `postgres`'e ait 90 definer fonksiyon ve 34 görünüm giriş yapmadan onun haklarıyla çalışmaya devam eder. §9.3 de yalnızca PUBLIC'in EXECUTE'unu geri alır, `anon`/`authenticated`/`service_role`'ünkini değil.
- **Düzeltme:**
  1. Metne yeni bir satır türü: dışarıdaki, yeni taraftaki bir nesneye `pg_depend` ile bağlı her görünüm, kural ve SQL gövdeli fonksiyon. Testler önce yazılır, B.2'ye bir durum eklenir.
  2. Dinamik SQL'li definer gövdesi okunamaz; bu §9.7'ye açıkça yazılır.
  3. §9.1'in aşama-5 cümlesi genişletilir: `power` satırı olan bir role ait eski nesnelerde çalışma zamanı rollerinin EXECUTE/SELECT hakları geri alınır ya da nesnenin sahibi değiştirilir.

## 3. B bulguları (şimdi düzeltilir)

**B1 — REPLICATION niteliği bir güçtür, `power` satırı yok.** §9.4 "üç rol okur" diyor (`SPEC.md:333`); `supabase_replication_admin` "her şey reddedildi" listesinde (`attempts-other-direction.ts:25`). Oysa `replication t` taşıyan beş rol var (`real.separation.txt:352,374,376,378,383`). Mantıksal kod çözme tablo ayrıcalığına bakmaz; `os`'a yazılan her değişikliği verir. `UNVERIFIED`: `show wal_level` ve yok edilecek örnekte bir slot denemesi. Düzeltme: `power <rol> reads-changes by attribute`, §9.4 ve C.8 güncellenir.

**B2 — §9.2 olduğundan hafif yazılmış.** `net.http_request_queue` ve `net._http_response` iki tarafın da okuyup yazdığı tablolar (`real.separation.txt:275-293`, `lead-u1.out:17-19`). Yani "tablolar buluşmuyor" cümlesinin açık istisnası.
- Her giriş başkasının kuyruktaki isteğini (adres, başlıklar) ve cevabını okuyabilir, değiştirebilir, silebilir.
- Kuyruğa doğrudan INSERT, `http_get`/`http_post` üzerindeki EXECUTE kapatmasını (`lead-u1.out:15-16`) boşa çıkarır.
- Eski zincir `net` kullanmıyor (`db/migrations` içinde eşleşme yok); bugün eski trafik taşınmıyor.
- "Yalnızca platformun süper kullanıcısı kapatabilir" GRANT/REVOKE için doğru. Ama şema ACL'i eski rollerin her birini zaten adıyla sayıyor (`lead-u1.out:4`). PUBLIC'in `net` şemasındaki USAGE'ını geri almak yalnızca os girişlerini kapatır; bu tek ifade SPEC'e yazılmalı.
- Kurulumcunun uzantıyı platformun ayrıcalıklı-uzantı yoluyla kaldırıp kaldıramayacağı `UNVERIFIED`; sözünüz olmadan denenmez.

**B3 — Kurulumcu beş zincir rolünün hepsinde ADMIN tutuyor** (`real.separation.txt:312-317`). "postgres `set role os_engine`'de reddedilir" (`attempts-other-direction.ts:119`) bir duvarı değil bir durumu kanıtlıyor: tek bir kendine-grant uzaklıkta. Değişiklik `member` satırıyla kırmızı olur, yani görülür; §9.1'e bir cümle yeter.

**B4 — `_supabase` ve `template1`.** os girişleri bağlanabiliyor, `_supabase`'te TEMPORARY de var (`MEASURE-REPORT.md:57-58,118`; `real.separation.txt:11-12,16`). Metin yalnızca bağlı veritabanının nesnelerini okur; hiçbir durum öbür veritabanlarının içine bakmıyor; §9'da yok. Düzeltme: §9'a madde ve "içinde PUBLIC'e açık bir şey yok" diyen bir durum.

**B5 — B.2 her satır türünü tutmuyor** (`cases/text-red-then-equal.ts`). Durumu olmayanlar:
- `grant column`, iki yönde;
- `owner schema` ve `owner function`;
- dışarıda zincir rolüne ait nesne;
- `default-acl-none`;
- değişiklikle doğan `becomes` (dışarıdan zincir rolüne);
- `power` içinde `writes-all`, `signals`, `passes-row-security`;
- zincir rolüne database/language/fdw/server/tablespace/parameter kalemi.

§6b.3 ve §6b.10 bunu kabul ediyor. `separation/grants.ts:64`'ten `COLUMN_GRANTS` düşse kilit yeşil kalır.

**B6 — `pg_catalog` içindeki PUBLIC kalemleri ve dış şemalarda PUBLIC'i adlandıran default-acl satırları hiçbir metinde yok** (`grants.ts:26-28,40,59`). §6b.4 yalnızca zincir rolünü adlandıranı anlık görüntüye bırakıyor. §9.6 kataloğun görünürlüğünü söylüyor, ACL tarafını değil. Böyle bir grant'ı yalnızca süper kullanıcı verebilir; §9'a bir cümle yeter.

**B7 — Kilit yeniden yapıldıktan sonra parça 1–6 kanıtı yok.** `verify-after-the-lock-was-made-again.log:91` yalnızca parça 7'yi gösteriyor (aday `c8f69ac3`). Parça 1–6 yeşili kod commit'inin adayında (`a64e339f`, `verify-at-the-code-commit.log:211-808`). Çözecek komut: `pnpm foundation:verify --all --rev HEAD`.

## 4. On soru, tek tek

| # | Soru | Karar | Not |
|---|---|---|---|
| 1 | İki taraf | STANDS | Sahibi değişen şema, `os_` adlı yeni rol, zincir rolünün dışarıdaki nesnesi hep kırmızı. Bırakılan şemalarda PUBLIC: B6. |
| 2 | Okunan / bırakılan | REFUTED | A2, B1, B6. Tipleri bırakmanın gerekçesi iki tarafta da sağlam: erişim bir fonksiyondan geçer, onun EXECUTE'u satırdır. |
| 3 | `power`, `becomes` | STANDS, eksikle | Her üyelik satır olduğu için değişiklik görülür. `inherit f, set t` ile tutulan güç `power` satırı vermez. "Kim güce erişebilir" yazılmamış: B1, B3. |
| 4 | Yazım ve kontrol | STANDS | Oid yok, adlar sunucuda tırnaklanıyor, çoklu küme karşılaştırması, çıkış kodları doğru, dosya yalnızca okunuyor, FIFO ve dizin reddediliyor. §6b.9 bir şey gizleyemez. |
| 5 | Gerçek metin | STANDS | Aşağıda. |
| 6 | Denemeler | STANDS, A1 dışında | Aşağıda. |
| 7 | §9 | REFUTED | §9.1 (A2), §9.2 (B2), §9.3 (A1), §9.4 (B1); eksik sınır: B4. |
| 8 | 173 fonksiyon | UNVERIFIED | 23 invoker'ın gövdelerini okumadım. Görülen tek deneme tabloda reddedilmiş (`lead-u2.out:13-14`). |
| 9 | Önceki parçalar | STANDS (kanıtla) | Parça 6 `LOCK_GREEN cases=427` (`log:808`). Bayt karşılaştırması `UNVERIFIED`: `git show 5f290e0f -- foundation/chain/src/snapshot/`. |
| 10 | Testler kanıt mı | STANDS, B5 ile | Beklenen satırlar elle yazılmış, geri alma `finally` içinde. |

**Soru 5 ayrıntısı.** Saydıklarım SPEC §3 ile tutuyor: 36 `role`, 29 `member`, 285 PUBLIC kalemi, 6 `becomes`, 12 `power`. `default-acl` ve `owner` satırları `m4.out:5-6,76-78` ile aynı. Eksik satır bulmadım. `m1.out`, `m5cat.out` ve `t1-*` dosyalarını açmadım. Tehlikeli olup §9'da tam adlandırılmamış satırlar: 22 definer (A1), `net` tabloları (B2), `replication t` (B1), `_supabase`/`template1` CONNECT (B4), `admin t` üyelikleri (B3).

**Soru 6 ayrıntısı.**
- Biçim kontrolleri aynı bağlantıda ve aynı işlemde, süpürmeden önce çalışıyor (`fixtures/attempts-sweep.ts:35-38`).
- Sayım ve tahmin tek anlık görüntüden okunuyor (`attempts-catalogue.ts:160-178`).
- Materyalize görünüm ya da yabancı tablo gelirse süpürme yüksek sesle durur (`:98`).
- Kapalı 13 şemadaki nesneler nesne düzeyinde hiç denenmiyor; yalnızca katalogdan yargılanıyor (C.4). Bu yazılmış durumda.
- Giriş yapamayan roller bağlantıyla denenmiyor; onları metin tutuyor.
- NULL argümanla çağrılan STRICT bir fonksiyon planlayıcıda katlanabilir. Bu yanlış kırmızı verir, yanlış yeşil değil.

**Soru 9–10 ek.** Okuyucu tezgâhın korumasından geçiyor, `repeatable read, read only` işlemde çalışıyor ve yeni bağlantı yolu açmıyor (`separation/read.ts:16-22`, `snapshot/read.ts:60-71`). `foundation/tests/separation` içinde adres ya da anahtar yok. Kanıtta yalnızca tezgâhın yerel varsayılanı var (`evidence/q.mts:10,12`, `m1-login.mts:6`: `127.0.0.1:54522`); şirket sırrı değil.

## 5. C — bu işten eski, taşınan

- Eski sistemin 90 definer fonksiyonu BYPASSRLS taşıyan `postgres` olarak çalışıyor; PLAN §2 A'nın "No role with RLS bypass serves at runtime" cümlesi eski sistem için tutmuyor.
- `net.http_delete`'in PUBLIC'e açık kalması platformun varsayılanı.
- Platformun olay tetikleyicileri `os` içindeki DDL'de çalışıyor; ölçülmüş, yalnızca NOTIFY yapıyorlar (`MEASURE-REPORT.md:121`).
- `alter role all set …` çökmesi (§9.5); çalıştırılmadı.

## 6. A ve B, tek yerde

| Derece | Bulgu | Düzeltme |
|---|---|---|
| **A1** | Yirmi definer tetikleyici fonksiyon, os girişinin kendi geçici tablosu üzerinden eski tablolara yazar | SPEC olgu 5, §9.3 ve BUILD cümlesi düzeltilir; C.5'e durum; şimdi kapatma ya da adlı istisna kararı |
| **A2** | Güç sahibi role ait eski görünüm/definer, `os`'u çalışma zamanı rollerine satırsız açar | Bağımlılık satırı türü; §9.1'in aşama-5 cümlesi genişler |
| B1 | REPLICATION için `power` satırı yok; §9.4 "üç" diyor | Satır türü, §9.4, C.8 |
| B2 | `net` tabloları ortak posta kutusu; kapatan ifade yazılmamış | §9.2 yeniden yazılır |
| B3 | Kurulumcunun beş rolde ADMIN'i | §9.1'e cümle |
| B4 | `_supabase`, `template1` bağlantısı §9'da ve testte yok | §9 maddesi, bir durum |
| B5 | B.2'de yedi satır türünün durumu yok | Durumlar eklenir |
| B6 | `pg_catalog`'da ve dış default-acl'de PUBLIC | §9'a cümle |
| B7 | Yeniden kilitten sonra parça 1–6 doğrulaması kanıtta yok | `pnpm foundation:verify --all --rev HEAD` |
