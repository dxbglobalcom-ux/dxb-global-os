# Denetim raporu — B85 aşama 0, parça 10 "saat"

**Sonuç:** Tezgâhta istenen gösterilmiş, ama üç yerde istenen yapılmamış; parça bu hâliyle "Done" notu alamaz. Üç A, altı B buldum.

**Elimde olmayanlar** (bunlara dayanan hiçbir şeyi tahmin etmedim):
- `foundation/clock/node_modules/pg-boss/dist/` görüşümde yok. Kütüphane için `0006-clock.sql` metnine ve ölçüm çıktılarına dayandım.
- `sql_read` aracı bana verilmedi. Hiçbir cümleyi tezgâhta ya da eski motorda koşturmadım.
- Depo git deposu değil. Kilitlerin parça öncesi hâli (`ecc50303`) ile HEAD karşılaştırılamadı.
- `evidence/verify-all.log` ve `evidence/real-upgrade.out` yok.

Okumadan önce yazdığım koşullardan (K1–K6) üçü düştü: K1 (girişin yazdığı satır sahibince kod olarak okunmamalı), K3 (giriş `version.version`'ı değiştirememeli), ve "en az hak" listesinin hedefte de tam olması.

## İstenen yapılmış mı?

**Tezgâhta gösterilenler:**
- Zincir iki dosyayı kuruyor: `CHAIN_GREEN applied=7 standing=7` (`measure-1/run.out:2`).
- Giriş `migrate:false` ile çalıştırıyor, zamanlanmış rutin ateşleyip bitiyor: `errors seen: 0` (`measure-1/run-2.out:8-28`).
- İki saat yalnız kendi işini alıyor (`q5-two-clocks.out:7-11`).
- `clock/on-a-fresh-instance.test.ts` 15/15 yeşil (`lead-run.log:22`).

**Yapılmayanlar:** BUILD.md'nin parça 10'a adıyla verdiği deneme yapılmamış (A3); §3.5'in sınırı doğru değil (A1); sürüm kaydının yarısını giriş yazabiliyor (A2).

## A bulguları

### A1 — "`os_clock` içinde ve başka hiçbir yerde" sınırı tutmuyor

- **İddia:** SPEC §3.5 — girişin on yedi hakkı `os_clock` dışına erişim vermez.
- **Hüküm:** REFUTED (okumayla). Bugün HEAD'de tetiği çeken bir cümle yok; satır bugün yazılabiliyor ve kalıcı.
- **Bulgu:** `job_table_format` tablo adını indeks adına tırnaksız koyuyor: `'job_i'` → `'%1$s_i'` (`db/schema/0006-clock.sql:110-116`). `job_table_run`, tablo adı verilmezse `queue WHERE partition = true` satırlarının `table_name`'ini bu fonksiyondan geçirip `EXECUTE` ediyor (`0006-clock.sql:138-141`). Giriş bu satırı yazabiliyor (`0007-clock-engine.sql:6`). `job_table_run_async` aynı metni `bam.command`'a yazıyor (`0006-clock.sql:168-185`).
- **Senaryo, `os_engine` olarak:**
  ```sql
  insert into os_clock.queue (name, policy, retry_limit, retry_delay, retry_backoff, expire_seconds,
                              retention_seconds, deletion_seconds, partition, table_name)
  values ('x','standard',2,0,false,900,1209600,604800,true,
          'x on os_clock.version (version); grant all on all tables in schema os to os_engine; --');
  ```
  Sonra SPEC §6.2'nin planladığı yükseltme adımı (`os_owner` olarak kütüphanenin göç metni) içinde `job_i` geçen bir komutla `job_table_run` çağırırsa, girişin metni `os_owner` olarak çalışır. `os_owner` şema `os`'un sahibidir.
- **İkinci yol, kütüphanenin kendi fonksiyonuyla:**
  ```sql
  select os_clock.create_queue('y', '{"partition":"yes"}'::jsonb);
  ```
  `'yes'::bool` doğru, `options->>'partition' = 'true'` yanlış olduğu için `partition = true, table_name = 'job_common'` satırı kalır ve fonksiyon döner (`0006-clock.sql:313-316, 350, 360-362`). Sahibin sonraki `delete_queue('y')` çağrısı `DROP TABLE IF EXISTS os_clock.job_common` olur (`0006-clock.sql:408-409`).
- **Ölçülen retler kapsıyor mu:** Hayır. `q4b-probes.out:14` yalnız `"partition":true` biçimini denemiş. `queue`'ya doğrudan INSERT ve `table_name` UPDATE hiç denenmemiş. T1.5 de tutmuyor.
- **Kanıtın sınırı:** Kütüphanenin hangi göç metninin `job_table_run`'ı tablosuz çağırdığını göremedim. Döngünün başka kullanıcısı yok; kurulum metni hep `'job_common'` veriyor (`0006-clock.sql:231-243`). Kütüphanenin kendi yorumu göçlerin bu yolu kullandığını söylüyor (`0006-clock.sql:98-100`).
- **Düzeltme:** `0006`'da kapanış işaretinden sonra, bizim satırımız olarak:
  ```sql
  alter table os_clock.queue add constraint queue_in_job_common
    check (not partition and table_name = 'job_common');
  ```
  Bedeli: yeni saatte bölümlü kuyruk olmaz (giriş zaten yapamıyor); bu karar lead'in. T1.5'e üç satır eklenir: doğrudan INSERT, `create_queue(…,'{"partition":"yes"}')`, `update … set table_name` — her biri `23514`. SPEC §6.2'ye yükseltme adımının ön koşulu yazılır. Kısıt istenmezse, bu §6'da adıyla sınır olur ve §3.5'in cümlesi değişir.

### A2 — Giriş sürüm kaydını defterli adım olmadan değiştirebiliyor

- **İddia:** SPEC §1.1, §3.1 — defter satırı ile `os_clock.version` satırı birlikte "kütüphanenin sürümünü kaydeden defterli adım"dır.
- **Hüküm:** REFUTED.
- **Bulgu:** `0007-clock-engine.sql:5` tablo düzeyinde UPDATE veriyor. `os_engine` şunu çalıştırabilir:
  ```sql
  update os_clock.version set version = 37;
  ```
  Hiçbir kilitli vaka kırmızıya dönmez: T1.5 yalnız DELETE'i deniyor (`what-the-login-is-refused.ts:33`), T1.1 taze örnekte bakıyor.
- **Etki:**
  - Sonraki her başlangıç `pg-boss database requires migrations` ile reddedilir (`q1-versions.out:2,6`). §6.1'deki kilit oturumla ölür; bu kalıcıdır.
  - Göç metninin tek denetimi "hedefte değil mi" bölmesidir (`q1-migration-35-to-36.sql:8`). Satır önceden hedefe çekilirse yükseltme adımı sıfıra bölmeyle düşer.
  - Kayıt, yazanın kendisine güvenilerek okunur hâle gelir.
- **Kanıtın sınırı:** Kütüphanenin UPDATE cümlesinin hangi sütunları yazdığını kaynakta göremedim. Koşulardan sonra `cron` ve `flow` dolu, `bam` boş (`q4b-19-real.out:20`).
- **Düzeltme:** Tablo UPDATE'i yerine `grant update (cron_on, flow_on, bam_on) on table os_clock.version to os_engine`. Önce bir birini-çıkar koşusuyla gereken sütunlar ölçülür. T1.3'ün listesi sütun girdilerine döner; T1.5'e `update os_clock.version set version = 35` → `42501` eklenir. "On yedi" kararı bu senaryoyla yanlış.

### A3 — "En az hak" listesi eksik; BUILD.md'nin parça 10'a verdiği deneme yapılmamış

- **İddia:** BUILD.md §6 "10" — "Shown: the least rights the login needs". Suite adı: "under seventeen rights and no more".
- **Hüküm:** REFUTED.
- **Bulgu:** `BUILD.md:474-477` parça 10'u adıyla sayıyor: şirkette PUBLIC'in 21 advisory-lock fonksiyonunda ve `pg_notify()`'da EXECUTE'u yok; yeni girişin ihtiyacını zincir adıyla verir ve "it is tried on this bench with PUBLIC's taken away first". Parça 10'da bu deneme yok: `piece-10/` altındaki tek REVOKE, `q4-loo.sh:10`'daki `os_engine`'den geri almadır.
  - Giriş her başlangıçta `pg_advisory_xact_lock(bigint)` çağırıyor: kuyruk kurma cümlesi (`q4b-preinstall.out:1`), her başlangıçta `__pgboss__send-it` için (SPEC §2.4; `q4b-loo.out:7`). Tezgâhta bunu PUBLIC'ten tutuyor (`measure-1/fresh.inventory.txt:6041`).
  - `0006-clock.sql:12-14` aynı fonksiyonu `set local role os_owner`'dan sonra çağırıyor. Şirkette altıncı dosya `42501 permission denied for function pg_advisory_xact_lock` ile düşer; işaretler arasındaki metin değiştirilemez.
- **Etki:** Aşama 5'te saat ne kurulur ne başlar. Kurucunun `pg_catalog` fonksiyonunda hak verip veremeyeceği ölçülmemiş (parça 9 `realtime` için "veremez" bulmuştu). Veremezse bu, BUILD.md'nin "PLAN.md §2 F'ye döner" dediği sorudur.
- **Düzeltme:** Parça 9'un T2.6'sı biçiminde (`broadcast/cases/delivery-wake-and-ops-live.ts:72`): tezgâhın süper kullanıcısı PUBLIC'in 21 advisory fonksiyonundaki ve `pg_notify()`'daki EXECUTE'unu alır; zincir ve T1.4 koşulur; düşen her fonksiyon `os_owner`'a ve `os_engine`'e adıyla verilir ve kilitlenir. Kimin verebildiği ölçülür.

## B bulguları

### B1 — "Yükseltme girişten istenmez" cümlesi `bam` için kanıtsız
- **İddia:** SPEC §3.5 — "it cannot (§2.6), and it is not asked (§2.7)".
- **Hüküm:** UNVERIFIED.
- **Bulgu:** §2.7 yalnız başlangıçtaki sürüm denetimini ölçüyor. Kütüphane bazı göç komutlarını `bam`'a sıraya koyuyor, çalışan süreç uyguluyor (`0006-clock.sql:98-100, 147-189`). Giriş `bam`'ı okuyamıyor (`q4b-probes.out:18`) ve sahip değil.
- **Düzeltme:** Sahibin koyduğu bir `pending` `bam` satırıyla girişin saati başlatılır: okumaya çalışıyor mu, hata olayı veriyor mu, kim uyguluyor. Sonuç §6.2'ye yazılır; "çalışan süreç uygular" çıkarsa aşama 1'den önce PLAN.md §2 F'ye döner.

### B2 — Kırmızı kanıtı yalnız import hatası
- **İddia:** SPEC §5a, §7.3 — lead T1'i kodsuz ağaçta kırmızı gördü.
- **Hüküm:** REFUTED (kanıtın gösterdiği kadarıyla).
- **Bulgu:** `red-without-the-code.sh:9` şema dosyalarını ve modülü birlikte kaldırıyor. Çıktı `Failed to resolve entry … Tests no tests` (`red-without-the-code.out:4,23`): tek vaka koşmamış. Test dosyasının "each is red by itself and says why" cümlesi (`on-a-fresh-instance.test.ts:21`) bu çıktıyla doğrulanmıyor. Vakaların tek tek kırmızısı "scratch files" denip saklanmamış.
- **Modülün testlerden önce commit edilmesi:** Bir şey zayıflatmıyor — 28 satır, T1.4/T1.6/T1.7 sözleşmeden tutuyor. Eksik olan yalnız bu kayıt.
- **Düzeltme:** Modül yerinde, `0006`/`0007` kenarda iken dizin koşulur ve çıktı saklanır (`dd93de0d`'nin hâli; T1.7 dışında hepsi kırmızı beklenir). T1.7 için yanlış bir modülle bir koşu.

### B3 — SPEC §2.6 çıktıyla uyuşmuyor
- **Hüküm:** REFUTED (sayı ve eksik satırlar).
- **Bulgu:** `q4b-probes.out`'ta 34 `REFUSED` satırı var, SPEC "32" diyor. Üç `ALLOWED` satırından ikisi SPEC'te geçmiyor:
  - `grant select on os_clock.queue to anon` (satır 13). PostgreSQL'de hak seçeneği olmayan verici hata almaz, uyarı alır ve bir şey verilmez; bunu ölçmedim.
  - `create temp table` (satır 33). PUBLIC'in tezgâhtaki TEMPORARY hakkı; şirkette yok (`BUILD.md:476`). Bu parçadan eski.
- **Düzeltme:** Üç satır §2.6'da adıyla açıklanır. T1.5'e "girişin `grant …`'ından sonra `anon` hiçbir şey tutmuyor" eklenir.

### B4 — Ölçümde kör sorgu
- **Bulgu:** `measure-1/run.out:14` on yedi hak dururken `engine rights: 0` yazıyor; satır 15 boş. `catalogue.sql:8-9` `information_schema`'yı kurucu olarak okuyor, o görünüm kurucuya bu hakları göstermiyor. SPEC bu sayıya dayanmıyor, ama kanıt yanlış okunuyor.
- **Düzeltme:** İki sorgu `aclexplode` ile değişir ya da çıktıya not düşülür.

### B5 — T1.8 eski saatin cron döngüsü kapalıyken koşuyor
- **Hüküm:** STANDS AFTER ATTEMPTED REFUTATION, bir boşlukla.
- **Bulgu:** Vaka teslim edilmemeyi de kanıtlıyor: alınan işaretler tam listeye eşit ve iki tabloda karşı işaret yok (`two-clocks-one-database.ts:73-74`); `pgboss` önce-sonra bütün karşılaştırılıyor (satır 81). Ama "eski cron yeni zamanlamayı ateşlemez" kilitli değil; bir kez ölçülmüş (`q5-two-clocks.out:7-9`).
- **Düzeltme:** §6'ya adıyla sınır.

### B6 — `application_name` bağlantı metninden ezilebilir
- **Hüküm:** UNVERIFIED.
- **Bulgu:** `pg` sürücüsünde bağlantı metninin parametreleri açık seçeneği eziyor olabilir. `…?application_name=pgboss` verilirse §2.8'in bitirdiği ortak etiket geri gelir. T1.4 yalnız tezgâhın adresini görüyor.
- **Düzeltme:** T1.7'ye böyle bir adresle bir satır, ya da `clockOptions` parametreyi reddeder.

## Sorular sırasıyla — kalan hükümler

1. **Girişin erişimi.**
   - (a) Yapı değiştirme ve nesne yaratma: reddediliyor (`q4b-probes.out:2-12`); istisna tezgâhtaki geçici nesneler. STANDS.
   - (b) `os_clock` dışı: bu parçadan gelen bir yol yok. PUBLIC'in `public` ve `net` kullanımı parça 7'nin bilinen durumu.
   - (c) ve (d): A1 ve A2. Tetikleyici, varsayılan ya da bölüm üzerinden yol bulamadım. `schedule` ve `bam` yazılamıyor.
2. **Dosya kütüphaneninki.** STANDS.
   - T1.1 tam eşitlik arıyor; bir bayt farkta ve sürüm 36 değilse kırmızı.
   - İşaret dışı ekleme T1.1'de görünmez; `real.snapshot.txt:602`'deki özet satırı yakalar.
   - Sahiplik ve PUBLIC temiz (`q6-public-after-install.out`, `run.out:7,13`).
   - Bölümlerin düşürülmesi: seçenek kapalıyken denetim geçişi ve `getQueueStats` hatasız (`run-2.out:14-15,28`). Koşulmayan yollar UNVERIFIED.
3. **Sürüm.**
   - Modülün iki fonksiyonundan göç açılamıyor, başka şema verilemiyor (T1.6, T1.7). STANDS.
   - İkinci sürüm satırını yalnız sahip koyabilir; kütüphanenin o durumda ne okuduğu UNVERIFIED.
   - Girişin UPDATE'i: A2.
4. **İki saat.** STANDS. Kanal ve kilit anahtarları ayrı (`q5-two-clocks.out:4-5,12`); tablolar şema nitelikli.
5. **Testler.**
   - T1.1–T1.8'in her cümlesinin kırmızıya dönen vakası var; tutulmayanlar A1, A2, A3.
   - Saat vakalarının geçeceği yanlış `0007`: `alter default privileges for role os_owner in schema os_clock grant all on tables to os_engine`. Bunu yalnız anlık görüntü yakalar (`default-acl` satırları ve özet).
   - Sütun hakkı, `WITH GRANT OPTION`, tip hakkı, başka `os_` rolü, eksik hak: T1.3'te kırmızı.
   - Beklenen değerini denenen şeyin yöntemiyle hesaplayan vaka bulamadım; T1.1 kütüphaneyi bilerek kaynak alıyor.
6. **Önceki kilitler.** UNVERIFIED (önceki hâl yok). Yeniden yazılan üç vaka hâlâ yanlış olabilir bir şey söylüyor: `the-roles.ts:113-114`, `door-the-owner-outside-os.ts:72-97`, `attempts-classes.ts:25`.
7. **Beklenen metinler.** STANDS.
   - 655 satır; 483'ü `os_clock` içeriyor, 2'si defter satırı (`real.snapshot.txt:602-603`) — toplam 485.
   - Girişin `os_clock` hakları tam 17 satır.
   - Bayt sırası tutuyor: `b.snapshot.txt:672`, `ledger 10` 1 ile 2 arasında.
   - "Eski 170 satır değişmedi" yalnız aritmetikle tutuyor.
8. **Kayıtlar.** §2.1, §2.3, §2.4, §2.5, §2.7, §2.8, §2.9 çıktılarla uyuşuyor. Uyuşmayan B3. §8'in `LOCK_GREEN` ve gerçek yükseltme cümleleri UNVERIFIED (dosyalar yok).

## C — bu işten eski
- Tezgâhta PUBLIC'in TEMPORARY hakkıyla giriş geçici nesne yaratabiliyor.
- Kurucu (`postgres`, eski sistemin de girişi) `os_owner` olabiliyor, dolayısıyla `os_clock`'a da ulaşır (`0001-roles.sql:12`).

## A ve B listesi

| # | Derece | Bulgu | Düzeltme |
|---|---|---|---|
| A1 | A | `queue.table_name`/`partition` satırı sahibin elinde SQL oluyor; §3.5'in sınırı yanlış | `queue`'ya CHECK kısıtı ya da adıyla sınır; T1.5'e üç satır; §6.2'ye ön koşul |
| A2 | A | Giriş `version.version`'ı değiştirebiliyor, hiçbir vaka görmüyor | Sütun düzeyinde UPDATE; T1.5'e ret satırı |
| A3 | A | Advisory kilit PUBLIC'ten geliyor; `BUILD.md:474-477` denemesi yapılmamış; `0006` şirkette düşer | PUBLIC alınmış tezgâhta deneme; hakları adıyla ver ve kilitle |
| B1 | B | `bam` üzerinden yükseltmenin girişe düşüp düşmediği ölçülmemiş | Bekleyen `bam` satırıyla ölçüm; §6.2 |
| B2 | B | Kırmızı kanıtı yalnız import hatası | Modül yerinde, şema dosyaları kenarda koşu; çıktı saklanır |
| B3 | B | §2.6: "32" yerine 34; iki `ALLOWED` satırı adsız | SPEC düzeltilir; `anon` satırı T1.5'e |
| B4 | B | `engine rights: 0` kör sorgu | Sorgu değişir ya da not |
| B5 | B | T1.8'de eski cron kapalı; sınır adsız | §6'ya sınır |
| B6 | B | `application_name` bağlantı metninden ezilebilir (ölçülmedi) | T1.7'ye satır ya da ret |

**Aşama 1 için tek satır:** `clockOptions` düz bir nesne döndürüyor ve `pg-boss` her paketten içe alınabiliyor; "başka yoldan açılamaz" cümlesini motor kurulurken bir bağımlılık kuralı tutmalı.

**Eski sistem için tek satır:** ölçüm betikleri kütüphaneyi `packages/outbox-executor/node_modules/pg-boss`'tan alıyor (`hand-measure/common.mjs:4-5`); eski sistem silinince yeniden koşmazlar.
