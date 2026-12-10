# Denetim raporu — B85 aşama 0, parça 9 (yayın)

**İstenen büyük ölçüde yapılmış, ama köprünün kendi metninde bir A bulgusu var: `made_id uuid` niteliksiz yazılmış ve ilk gönderen kapıyla birlikte bir servis login'ine `os_broadcaster` olarak kod koşturma yolu açıyor.** Hiçbir şey çalıştırmadım; bu bulgu PostgreSQL 17'nin belgelenmiş davranışından ve depodaki kanıttan çıkıyor, kesinleştirecek komut aşağıda.

Teslim gerçek istemcilerle gösterilmiş, "gelmedi" hiçbir yerde çıplak sessizlik değil, uyarlama dürüstçe yazılmış, dokuz kilit düzeltme commit'inde yeşil. Parçadan önce yazdığım koşul ve risk listesi yukarıda duruyor (K1–K7, R1–R9); bulgular onlara göre.

## A bulgusu

**A1 — Köprü, çağıranın `pg_temp` şemasındaki bir tiple sahibinin yetkisinde kod koşturur**

- **İddia:** "one function of fixed text"; "nobody but the installer may become it" (SPEC §4.1); T1.9 "change nothing of what is written".
- **Hüküm:** REFUTED (belgelenmiş davranıştan; koşu ile doğrulanmadı).
- **Bulgu:** `db/schema/0005-broadcast.sql:29` `set search_path = ''`, `:32` `made_id uuid := …`. `search_path`'te listelenmeyen `pg_temp`, ilişki **ve tip** adları için `pg_catalog`'dan önce aranır; PL/pgSQL `DECLARE` tipini oturumdaki ilk çağrıda bu yolla çözer.
- **Senaryo** (köprüyü çağıran bir kapı durduğunda, `os_engine` oturumunda, köprünün o oturumdaki ilk çağrısından önce):
  ```sql
  create function pg_temp.seen(pg_catalog.uuid) returns pg_catalog.bool language plpgsql
    as $f$ begin raise exception 'ran as %', current_user; end $f$;
  create domain pg_temp.uuid as pg_catalog.uuid check (pg_temp.seen(value));
  select os.trial_send('os:x', 'look', '{}'::pg_catalog.jsonb);
  ```
  Beklenen: `ERROR: ran as os_broadcaster`. Bu üç satırı T1'in deneme kapısı dururken tezgâhta koşmak bulguyu kesinleştirir.
- **Etki:** `seen()` yerine herhangi bir gövde `os_broadcaster` olarak koşar:
  - her `os:` konusuna sahte özel yayın yazar;
  - `anon` üyeliğiyle eski `public`'te 60 tabloda TRUNCATE, 79 tabloda TRIGGER/REFERENCES kullanır;
  - `net.http_get`, `net.http_post`, `supabase_functions.http_request` çağırır.

  PLAN 748'in "a service role of the new one cannot reach the old tables" cümlesi ilk gönderen kapıyla düşer.
- **Bugünkü erişim:** Zincirde henüz köprüyü çağıran kapı yok (SPEC §4.3), yani bugün hiçbir login buna ulaşamıyor. Yol, parçanın var oluş amacı olan ilk kapıyla açılır; testlerin deneme kapısı tam bu biçimde.
- **Kanıt:**
  - `foundation/tests/separation/expected/real.separation.txt:22` — PUBLIC, `postgres` veritabanında TEMPORARY tutuyor; `:257-258` — plpgsql ve sql dilleri PUBLIC'e açık.
  - `foundation/tests/broadcast/cases/bridge-temporary-names.ts:13-18` — `os_engine` geçici tablo ve `pg_temp` fonksiyonu yapabiliyor; vaka yalnız ilişki ve fonksiyon deniyor, tip denemiyor.
  - `evidence/measure-2/m4b-detail.out:4-6, 29-32` — `anon`'un taşıdıkları.
  - `foundation/tests/snapshot/expected/real.snapshot.txt:53` — gövde bu haliyle sabitlenmiş.
- **Gereken düzeltme:**
  1. `made_id pg_catalog.uuid` yazılsın; tercihen ayar da belgelenen güvenli biçime, `set search_path = pg_catalog, pg_temp`'e çekilsin.
  2. T1.9'a kilitli vaka: çağıranın `pg_temp`'inde `uuid`, `text`, `jsonb` adlı, CHECK'i iz bırakan domain'ler; hiçbiri ateşlenmemeli.
  3. `os`'un her kapısı için aynı kural yazılsın (`liveness_beat` bugün temiz; `foundation/chain/src/ledger.ts:23-28` zaten `pg_catalog.text` yazıyor).
  4. Dosyanın baytları değişeceği için sözleşme özeti, üç gerçek metin ve kilit 6 ile 9 yeniden yapılır. Şirket bu dosyayı henüz taşımıyor; düzeltme şimdi ucuz.

## B bulguları

**B1 — `anon` üyeliğinden daha dar bir dördüncü yol tartılmamış**

- **İddia:** SPEC §4.1 "The three ways through".
- **Hüküm:** UNVERIFIED.
- **Bulgu:** Ölçülen duvar yalnız çalışma anındaki ad aramasıdır. `evidence/measure-1/b5b-least-set.out:17-31` (E2), `realtime.send`'i plpgsql içinden çağırıp `permission denied for schema realtime` alıyor. Ama `evidence/measure-1/b5-grants.out:11-18` `grant insert on realtime.messages to os_owner`'ın **kabul edildiğini** gösteriyor (`os_owner=a/supabase_realtime_admin`).
- **Dördüncü yol:** Şema USAGE'ı yalnız ad çözümlenirken sorulur. Kurucunun yaptığı, sahibi sonradan `os_broadcaster` olan bir view (ya da `begin atomic` SQL fonksiyonu) tabloya OID ile bağlanır. Rol o zaman yalnız tablo INSERT'ini ve politikayı tutar; `anon`'dan hiçbir şey taşımaz.
- **Bedeli:** bir nesne daha (view); platform tablosunun ACL'inde zincire ait bir satır; "USAGE bir arama kontrolüdür" davranışına dayanmak; BUILD §8 risk 2'ye göre bunun "duvarı dolaşmak" sayılıp sayılmayacağına baş karar verir.
- **Kesinleştiren koşu** (tek işlem, geri alınır):
  ```sql
  grant insert on realtime.messages to <rol>;
  create view … as select id, payload, event, topic, private, extension from realtime.messages;
  alter view … owner to <rol>;
  set local role <rol>;
  insert into <view> …;
  ```
- **Gereken:** Bu yol ölçülsün ve §4.1 tablosuna dördüncü satır olarak girsin. Taşınmazsa nedeni yazılsın.

**B2 — Politika duvarı kısıtlayıcı değil; `TO anon` yazılan her politika köprü sahibine de uygulanır**

- **İddia:** SPEC §4.2 "exactly such a row and no other; nothing lets it read".
- **Hüküm:** STANDS AFTER ATTEMPTED REFUTATION — yalnız tezgâhta ve yalnız bugün.
- **Bulgu:** `0005-broadcast.sql:19-20` permissive. Politikalar üyelikle eşleşir; `os_broadcaster` `anon`'u miras alır.
- **Senaryo:** Biri `create policy x on realtime.messages for insert to anon with check (true)` (ya da `to public`) eklerse `os_broadcaster` `dxb:` ve açık satır da yazabilir. SELECT için de aynısı geçerli.
- **Kanıt:** T1.1 üç politikayı yalnız taze örnekte tutuyor (`bridge-final-state.ts:85-91`); şirkette küme bilinmiyor.
- **Gereken:** `os_broadcaster` için bir `as restrictive` politika — INSERT'te aynı koşul, SELECT'te `false`. Ayrıca aşama 5 listesine "şirkette `realtime.messages` politikalarının tamamı okunur" maddesi.

**B3 — "Başka kimse o kanalda konuşamaz" istemci tarafından gösterilmemiş**

- **Hüküm:** UNVERIFIED (neden katalogda tutuluyor, teslim kanıtı yok).
- **Bulgu:**
  - (a) Oturum açmış istemcinin özel `os:` kanalında `channel.send` ile attığı yayının öbür aboneye ulaşmadığını gösteren vaka yok.
  - (b) T2.4, özel kontrol aboneyken aynı ada açık satırlar yolluyor ama kontrolün bunları **almadığını** hiç sormuyor (`delivery-not-on-a-public-channel.ts:27`). "Yüzey hep özel abone olur" (§8) tam bu özelliğe dayanıyor: anonim biri açık kanaldan sahte "bak" atamamalı.
  - (c) Servisin özel konuyu `…:private:<konu>` diye kurduğunu belleğimden hatırlıyorum, doğrulamadım. Doğruysa `private:os:<x>` adlı **açık** kanal özel `os:<x>` ile çakışabilir; anonim bir abone ile tek vaka bunu kapatır.
  - (d) T2.3'ün ilk yönü `dxb:` okurunun hazırlık işaretlerini kontrol listesine almıyor (`delivery-os-and-dxb-apart.ts:36`; ters yön alıyor, `:51`).
- **Gereken:** Bu dört ekleme, kilit 9'a.

**B4 — `os_broadcast_read` anlık görüntüde yok**

- **İddia:** BUILD §6 "9": "each object the chain owns outside `os` … enters the snapshot by name".
- **Hüküm:** REFUTED (okuma politikası için; SPEC §8 bunu açık bırakıyor).
- **Bulgu:** `real.snapshot.txt:133-135` yalnız `os_broadcast_send`'i taşıyor. Okuma politikası yalnız dış metinde ve B.2d'de (`outside/cases/the-fifth-file.ts:69-72`). Dış metin istemci bağlanınca 8 satır değişiyor (SPEC §3.11, §8 parça 13), yani şirkette eşit karşılaştırılamaz.
- **Senaryo:** Politika `to public` ya da `using (true)` yapılır; anlık görüntü eşit kalır, kimin **duyduğunu** belirleyen metni şirkette hiçbir şey tutmaz.
- **Gereken:** §8'in sorusuna cevabım evet: anlık görüntü zincirin yaptığı her politikayı okumalı. Bunun yolunu (bir zincir rolü adlandırmayan politikayı nasıl tanıyacağını) parça 14 beklemeden şimdi kararlaştırın.

**B5 — Kayıt: "tek yazar" cümlesi platformun satır güvenliğini aşan rollerini anmıyor**

- **Hüküm:** REFUTED (cümle); olgunun kendisi C.
- **Bulgu:** `0005-broadcast.sql:6` "So one function alone writes there". `real.separation.txt:327, 331, 332`: `postgres`, `service_role` ve `supabase_admin` satır güvenliğini aşıyor; `os:` satırı yazar ve okurlar. Testler bunu kendileri yapıyor (`bridge-the-row-lands.ts:30`, `delivery-not-on-a-public-channel.ts:17`). Servis anahtarını tutan bir istemci her özel `os:` kanalına girip soketten yayın da atabilir.
- **Kod tarafı sağlam:** Eski sistemin göndericileri sabit `dxb:` önekli (`db/migrations/20260711002500_api_support.sql:39`); PLAN 748'in "buluşmaz" cümlesi kod için duruyor, yetenek için değil.
- **Gereken:** SPEC §8'e bir madde; başlık cümlesi A1'in bayt değişikliğiyle birlikte düzeltilsin.

**B6 — Kayıt: SPEC §3 olgu 2-3 yanlış dosyayı gösteriyor**

- **Hüküm:** REFUTED (atıf).
- **Bulgu:** `evidence/measure-1/b5-grants.out:64, 75` — E1 ve E2 `permission denied for function probe_send` ile düşmüş; bu ölçüm aletinin kendi hatası. "permission denied for schema realtime" yalnız `b5b-least-set.out:9, 26`'da var ve SPEC onu anmıyor.
- **Gereken:** Atıf düzeltilsin.

**B7 — Bölümler: ölçüm var, kilitli vaka yok**

- **Hüküm:** STANDS AFTER ATTEMPTED REFUTATION.
- **Bulgu:** Bölümlerde satır güvenliği kapalı (`a1-catalogue.out:8-10`, `rls_all f`); üst tablonun politikası bölüme doğrudan INSERT'i tutmaz. `m4b-detail.out:35-43` `anon`'un `realtime`'da yalnız üç tablo tuttuğunu gösteriyor, bölümler arasında değil. Ama yarının bölümünü servis yapar ve hiçbir vaka denemiyor.
- **Gereken:** `os_broadcaster`, `anon` ve `authenticated` olarak günün bölümüne doğrudan `dxb:` INSERT'i → `42501 permission denied for table`.

## Sorulara göre geri kalan hükümler (hepsi STANDS AFTER ATTEMPTED REFUTATION, aksi yazılmadıkça)

**1. Köprü**
- Dört login, `anon`, `authenticated`, `service_role` çağıramıyor ve role bürünemiyor (T1.3).
- Operatörler (`<>`, `<`, `=`, `?`) ve fonksiyonlar `pg_temp`'te aranmaz; ilişki nitelikli. Açık kalan tek ad `uuid` (A1).
- Joker, kontrol karakteri ve uzun konu güvenlik sorunu değil; `_` satır sonunu da eşler ama köprü ile politika aynı kümeyi tanımlıyor.
- İkinci koşu: koşucu defterdeki dosyayı atlar (`foundation/chain/src/run.ts:87-89`). Elle koşulursa `:14`'te `role "os_broadcaster" already exists` ile bütün işlem geri alınır.

**2. Rol ve üyelik**
- Geçici `usage, create` her sonda gidiyor: dosya ve defter satırı tek işlemde (`run.ts:48-54`); T1.1 şema ACL'ini ve `pg_shdepend`'i tutuyor.
- Kurucunun `set true` hakkı ona yeni bir şey açmıyor: zaten `anon` üyesi, satır güvenliğini aşıyor ve `supabase_realtime_admin` üyesi (`real.separation.txt:294, 323, 327`).
- `anon`, üç istemci rolünün en darı (`m4b-detail.out:4-18`). Üyelik dışında daha dar yol: B1.
- Üyeliğin gereksiz taşıdıkları: TRUNCATE 60, TRIGGER/REFERENCES 79, üç HTTP fonksiyonu, `supabase_functions.hooks` ve `.migrations` üzerinde yazma, 22 eski definer. Bunlara ulaşan tek yol A1.

**3. Politikalar**
- `private` NULL reddediliyor (T1.6); `OS:x` reddediliyor.
- `anon` okuyamıyor (T2.2); açık kanal duymuyor (T2.4); eski panonun oturum açmış kullanıcısı okuyor (adı konmuş, §4.4).
- **C:** İki okuma politikası da satırın konusuna değil `realtime.topic()` oturum ayarına bakıyor. `authenticated` olarak SQL konuşabilen biri ayarı kendi koyup her yayın satırını okur. Bunu eski politika zaten açıyordu; yenisi eklemiyor. Ayrımı fiilen servisin konu süzgeci sağlıyor (T2.3).

**4. Uyarlama**
- Duvar USAGE için gerçek (`b5-grants.out:3-8`). Ayrım metni üyeliği basıyor, taşıdığını basmıyor (adı konmuş, §8). T4 satırı `anon`'unkiyle hücre hücre tutuyor.

**5. Köprü testleri — yanlış dosyalar**

| Yanlış dosya | Kızaran vaka |
|---|---|
| `dxb:` de kabul eden köprü | T1.5, T1.6 |
| `private`'ı verildiği gibi yazan | T1.1 (imza değişir) |
| `realtime.send` çağıran | T1.8 |
| sahibi `postgres` | T1.1 |
| EXECUTE PUBLIC'te | T1.1, T1.3 |
| politika `to public` | T1.1, T2.2 |
| üyelik `os_owner`'a | T1.1, T1.7 |
| **niteliksiz tip adı (eldeki dosya)** | **hiçbiri — eksik vaka (A1)** |

T1.9'un aleti çalışıyor, ama yalnız ilişki ve fonksiyon için.

**6. Teslim testleri**
- "Hazır" sağlam: ack artı sonradan gelen işaret. Sessizlik her yerde kontrol ve abonenin kendi mesajıyla sınırlanmış.
- Ret, statüden ve nedenden okunuyor.
- İstemciler kapanıyor; kullanıcı ve satırlar örnekle birlikte yok oluyor.
- Anahtar hiçbir hata metnine girmiyor; kanıtta ve `foundation/tests` altında JWT ya da şirket adresi yok.
- **C:** `evidence/measure-*/q.sh` içinde `PGPASSWORD=postgres` duruyor — tezgâhın yerel platform varsayılanı.

**7. Önceki kilitler**
- Sayılar: parça 6 444→445 (B.2d), parça 7 178→179 (yeni kırmızıya-dönme adımı), parça 5 55→55, parça 8 28→28 (parça 8 ve 9'un doğrulama günlüklerinden).
- **UNVERIFIED:** vaka adlarının birebir karşılaştırması; ağaçta `.git` yok. Kesinleştiren: `git show 12f038fc^:foundation/locks/piece-7.json` ile bugünkü dosyanın `cases[].name` listelerinin `diff`'i; parça 6 için de aynısı.
- B.4 zayıflamamış: "başka hiçbir yerde" yerine iki kesin liste (`roles/cases/the-roles.ts:114-118`).
- `changedAmongThoseBefore` yalnız `gained: os_broadcaster …` hücrelerini süzüyor; her biri `heldByOneAlone` ile `anon`'a bağlı, `lost:` hücresi oluşamaz. Gizlenen bir şey yok.
- Üç gerçek metin dosyayla tutarlı; `real-upgrade-through-0005.out:15-29` üç satırı taşıyıp üç metni eşit buluyor.

**8. Bağımlılık**
- `foundation/tests/package.json:10` — tek ekleme. İki günlükte de `lock-commit-impure` yok; kilitler düzeltme commit'inde yeşil (`verify-at-the-corrections-commit.log:710`, `red=0`).
- Commit'lerin saflığını kendi gözümle göremedim (UNVERIFIED): `git show --stat 12f038fc d8f4abf3`.

**9. Aşama 1**
- Yanlış dönüş görmedim. Gönderim işleme bağlı ve commit'ten sonra yayılıyor; konu başına daraltma okuma politikasında yapılabilir.
- §8'e yazılması gereken iki olgu (kayıt, B hafif):
  - kiracı sınırı saniyede 100 olay, yük 3000 KB (`c8-tenant.out:3`) — tek işlemde çok gönderim bu sınıra dayanır;
  - çağıranın verdiği `id` korunuyor (T1.4) — yüzey `id` ile tekilleştirirse iki ayrı "bak" tek sayılabilir.

**10. Kayıtlar**
- Olgu 1, 4, 10 ve 12 dosyalarıyla tutuyor. Olgu 2-3'ün atfı: B6.
- Olgu 5-9 ve 11'in ham çıktılarını (`m2`, `m5`, `m6`, `m7`, `b6d`) satır satır okumadım.

## A ve B bulguları, tek yerde

- **A1** — `0005-broadcast.sql:32` niteliksiz `uuid`: ilk gönderen kapıyla `os_broadcaster` olarak kod koşar; tip adı nitelensin, eksik vaka eklensin.
- **B1** — `anon` üyeliği olmadan dördüncü yol (doğrudan INSERT izni ve view) ölçülüp tartılsın.
- **B2** — `os_broadcaster` için kısıtlayıcı politika; şirkette politika kümesi okunsun.
- **B3** — Dört teslim vakası: istemciden gönderim, açık kanaldan özel aboneye, `private:os:<x>`, T2.3 simetrisi.
- **B4** — `os_broadcast_read` anlık görüntüye girsin.
- **B5** — "Tek yazar" cümlesi ve §8: satır güvenliğini aşan roller ve servis anahtarı adlandırılsın.
- **B6** — SPEC §3 olgu 2-3'ün atfı `b5b-least-set.out` olsun.
- **B7** — Bölüme doğrudan INSERT için kilitli vaka.
- **B (kayıt, hafif)** — §8'e hız sınırı ve çağıranın `id`'si.
