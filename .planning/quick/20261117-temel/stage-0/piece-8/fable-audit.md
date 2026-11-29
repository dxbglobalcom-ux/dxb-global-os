# Piece 8 denetimi — `os.liveness` ve `os.liveness_beat()`

**Sonuç: A bulgusu yok.** Kapı ve tablo isteneni yapıyor; yedi B (şimdi ucuz) ve beş C (bu işten eski) var. Sırada: B düzeltmeleri önce testle, sonra `from.txt`'nin taşınması — ikisi de lead'de.

**Elimin sınırı.** Bu ortamda `.git` yok, veritabanı yok. `git show` çalıştıramadım; "önce/sonra" karşılaştırmalarını eski kanıt günlüklerinden yaptım. Yapamadığım her şey UNVERIFIED olarak, onu çözecek komutla yazılı.

## 0. Dosyaları açmadan önce yazdığım koşullar

1. Kimlik `session_user` ile okunmalı; `current_user` definer içinde sahibi gösterir.
2. `search_path = ''` altında her ilişki şemasıyla yazılmalı; `pg_temp` ilişkiler için örtük olarak ilk sırada kalır.
3. PUBLIC'in EXECUTE'u aynı transaction içinde kapatılmalı; tabloda hiçbir login'e hak verilmemeli.
4. `create or replace` sahibi ve ACL'i korur; dosya her seferinde ACL'i yeniden kurmalı.
5. Yazılmayan beat reddedilmeli (P0002); reddedilen hiçbir şey yazmamalı.
6. "Hiç gözlenmedi" ile "söyleyemedi" her satırda ayrı kalmalı.
7. Zincirin ikinci çalışması gözlemi silmemeli; yarıda kalan dosya iz bırakmamalı.
8. Platformun hazır rolleri, pooler, restore ve çalışma anında doğan satırlar bugünkü seçimlerle kapanmamalı.
9. Testler servis login'leri olarak koşmalı; beklenti kodun yolundan hesaplanmamalı.

## İlk soru: istenen yapıldı mı?

**Evet.** Tablo N.1'in sütunlarını taşıyor, üç satır var, tek kapı var, kapı satırı oturumun login'inden buluyor. "Referans dosyası" yerine "satırlar veridir" uyarlaması sağlam (madde 4). Kanıt: `verify-at-the-code-commit.log:1022,1119,1165` — piece 6 `cases=444`, piece 7 `cases=178`, piece 8 `cases=19`, üçü `LOCK_GREEN`. Genel hüküm `LOCKS_RED pieces=8 red=0 owed=4` (`:1166`): kırmızı yok, 9/10/11/13'ün kilidi henüz borçlu; SPEC §9'un "1-8 yeşil" şartı karşılanıyor.

## 1. Kapı — `db/functions/liveness_beat.sql`

**Claim:** `os_executor` oturumu motorun satırını yazdıramaz. **Verdict: STANDS AFTER ATTEMPTED REFUTATION.**

Denediğim yollar ve neden tutmadıkları:

- **`SET ROLE`, sonradan verilen üyelik:** `current_user` değişir, `session_user` değişmez; kapı `:13`'te `session_user` okuyor. Biri `grant os_engine to os_executor with set true` dese bile executor yine kendi satırını yazar.
- **`SET SESSION AUTHORIZATION`:** PG 17'de yalnız kimliği doğrulanan kullanıcı superuser ise mümkün; üç login `nosuperuser` (`0001-roles.sql:8-10`).
- **Farklı tırnaklı aynı ad:** `rolname` tekildir; `text = name` bayt eşitliğidir.
- **`pg_temp` / `public` üzerinden çözümleme:** `session_user` anahtar sözcüktür, aranmaz. `=`(text, name) `pg_catalog`'da durur; `pg_temp` fonksiyon ve operatör için hiç aranmaz. Tek ilişki `os.liveness` tam adıyla yazılı; saat `pg_catalog.clock_timestamp()`.
- **Tetikleyici / kural:** tabloda TRIGGER hakkı yalnız sahipte (`real.snapshot.txt:61-68`).
- **`create or replace`'in koruduğu:** sahip ve ACL kalır, `SET` ve DEFINER yeniden yazılır. Dosya PUBLIC'i yeniden kapatıp üçe yeniden veriyor; restore ACL'i düşürse ilk `chain up` kapatır.
- **dblink ile parolasız döngü bağlantısı:** belgeye göre superuser olmayan, parola istemeyen bağlantıyı açamaz. UNVERIFIED — tezgâhta `os_executor` olarak: `select * from dblink('host=127.0.0.1 port=5432 dbname=postgres user=os_engine','select os.liveness_beat()') as t(x text);` → beklenen `password is required`.

**P0002:** sıfır satır güncellenen her durumda yükselir (eşzamanlı silme dahil); yükseldiğinde hiçbir şey yazılmamıştır (`lead-measure-2-as-data.out:118-122`).

`search_path = ''` bu platformda doğru seçim: `os` yola konsaydı, herhangi bir login'in `os`'a koyabildiği uzantı operatörleri (C2) aday olurdu.

## 2. Tablo — `db/schema/0004-liveness.sql`

**Claim:** kısıtlar sözleşmeyi tutar. **Verdict: STANDS**, bir açıkla.

- "Hiç gözlenmedi" (ikisi de boş) ile "söyleyemedi" (`unknown` + zaman) kabul edilen her satırda ayrıdır (`:22`).
- `kind` NOT NULL olduğu için `:20`'deki eşitlik NULL'a düşmez; `unique` NULL'ları ayrı sayar, süreç olmayan satırlar için gerekli.
- Dosya defterde bir kez durur, yeniden çalışmaz; yarıda kalırsa defter satırıyla birlikte geri alınır (`run.ts:48-54`).

**B5 — boş metin geçiyor.** `insert into os.liveness (id,kind,observed_at,observed,failure) values ('x','lane',now(),'failed','')` kabul edilir: metni olmayan bir hata. Aynısı `login = ''` (hiç atılamayan süreç satırı) ve `id = ''` için de geçerli. Düzeltme: `check (failure <> '')`, `check (login <> '')`, `check (id <> '')` ve T1.9'a üç satır. Bedeli: 0004'ün hash'i, `real.snapshot.txt` ve piece 6/8 kilitleri yeniden. `from.txt` taşınmadan önce yerinde düzeltilebilir; sonra yeni dosya ister.

Not (bulgu değil): `id` metin, PLAN §2 A "uuid keys for entities" diyor; SPEC §4 gerekçeyi bir cümleyle söylemeli. T1.9, hiç gözlenmemiş satırda `readiness`'i kabul edilmiş olarak kilitliyor (`the-tables-rules.ts:41-43`); sözleşme bunu kararlaştırmadı.

## 3. Yetkiler

**Claim:** "Tabloyu sahibinden başka hiçbir rol okumaz" (SPEC §4, §8.5; brif). **Verdict: REFUTED.**

- **Senaryo:** kurulumcu `postgres`, `set role` demeden `select * from os.liveness` der ve satırları okur. `supabase_etl_admin` ve `supabase_read_only_user` da okur.
- **Kanıt:** `real.separation.txt:306-308, 323, 333, 336`; `piece-5/SPEC.md:60-62`; `piece-7/SPEC.md:94-96`.
- **C1 (yetkinin kendisi):** platformun `pg_read_all_data` üyeliği, piece 7'de sayılmış. Yazan yok: `pg_write_all_data` yalnız `supabase_admin`'de.
- **B1 (kayıt):** SPEC §8.7 "nereden geldiği ölçülmedi" diyor; piece 5 ve 7'de ölçülmüş. §8.5'in gerekçesi harfiyen yanlış: RLS açılsa da üçü BYPASSRLS taşıdığı için okurdu. Sonuç (aşama 0'da RLS kapalı) duruyor, nedeni başka.
- **Düzeltme:** üç cümleyi düzeltin; T1'e bir vaka ekleyin: `has_table_privilege` bu üçü için `true`, dört login için `false`.

Diğer sorular:

- **`grant usage on schema os` neyi açtı:** yalnız ad çözümlemesini. Üç login artık `os` içinde PUBLIC'e açık duran bir nesneye adıyla ulaşır; bugün öyle nesne yok.
- **`default` → `stored`:** yazım değişikliği, yetki değil. Örtük sahip hakları ACL'e açıkça yazıldı.
- **C3 — araya giren fazla grant:** biri `grant execute … to os_reader` derse `chain up` onu bırakır ve yeşil kalır; `snapshot --check` kırmızı olur. Piece 6'nın sabitlediği davranış (`verify…log:949`).
- **C2 — `os`'ta nesne yapmak:** herhangi bir login ayrıcalıklı uzantıyı `os`'a koyabilir (`piece-5/SPEC.md:425-430`). SPEC §5 T1.5'in "A login makes nothing in `os`" cümlesi bunu söylemiyor; "CREATE yok" diye daraltılmalı.

## 4. Uyarlama — "satırlar veridir"

**Claim:** gerekçe sağlam. **Verdict: STANDS.** Anlık görüntü sözlük satırını bütün basıyor (`reference-and-ledger.ts:18`); ilk tasarımda metin her beat'le değişti (`lead-measure-1-as-a-vocabulary.snapshot.txt:99-100`). İkinci gerekçe tek başına yeter: dosyada olmayanı silen bir geçiş, çalışma anında doğan satırlara izin veremez (`reference-pass.ts:115-118`).

**B7 — kaybedilen şey adlandırılmamış.** İlk tasarımda elle silinen satırı `chain up` geri koyuyordu (`lead-measure-1…out:123`). Şimdi `intake` silinmiş ve yabancı bir satır dururken `CHAIN_GREEN` (`lead-measure-2…out:110-129`); anlık görüntü satır basmadığı için o da görmez. Yalnız sürecin kendi beat'i P0002 ile bağırır. Aşama 1'de okuyucu olmayan satırı "durdu" diye gösteremez: organ ekrandan sessizce kaybolur. Düzeltme: §8'e bir sınır olarak yazın; aşama 1'in okuyucusuna "kapıda EXECUTE'u olup satırı olmayan login gösterilir" borcunu devredin.

PLAN §2 A'nın "iki tür" cümlesi bu tabloya harfiyen uymuyor: üç satır ne yeniden uygulanan sözlük ne onun politikası. Uyarlama kaydına "bir kez ekilir, sonrası sürümlü değişiklik" cümlesi eklenmeli.

## 5. Kapının testleri — `foundation/tests/liveness`

Yanlış dosyalar ve sonuçları:

| Yanlış dosya | T1 | Kim yakalar |
|---|---|---|
| `current_user` okuyan kapı | kırmızı | T1.2 (P0002 atar) |
| şemasız tablo adı | kırmızı | T1.2 / T1.4 |
| `or login = 'os_engine'` | kırmızı | T1.2 |
| `or login is null` / `or kind <> 'process'` | **yeşil** | yalnız anlık görüntünün gövde satırları |
| `now()` | kırmızı | T1.2 |
| `statement_timestamp()` | **yeşil** | yalnız anlık görüntü |
| eksik satırı yutan | kırmızı | T1.7 |
| kısıt düşmüş / genişlemiş | kırmızı | T1.9 (adıyla) |
| `kind` NOT NULL düşmüş, `id` anahtarı düşmüş | **yeşil** | yalnız anlık görüntü |
| EXECUTE PUBLIC'te | kırmızı | T1.6 |
| bir login'e SELECT | kırmızı | T1.5 |
| bir login'e sütun düzeyinde SELECT | **yeşil** | yalnız anlık görüntü |
| `os_reader`'a USAGE | kırmızı | T1.5 |

- **B2 — eksik vaka:** süreç olmayan bir satır dururken başarılı beat. Sahip bir `lane` satırı koyar, üç login atar, `lane` satırı `xmin` dahil durduğu gibidir.
- **B3 — eksik vaka:** ikinci `chain up`'tan sonra beat. T1.8 kapı yeniden kurulduktan sonra hiç atmıyor (`the-chain-again.ts:28-32`).
- **B4 — zayıf biçimler ve eksik satırlar:**
  - T1.5 `select *` kullanıyor (`no-login-reaches-the-table.ts:15`); `select from os.liveness limit 0` sütun düzeyindeki hakkı da yakalar.
  - T1.9'da NULL `kind` ve yinelenen `id` satırı yok.
  - `set_config('role'|'session_authorization', …)` hiçbir testte yok (SPEC §5a.10).
  - Geçici `=`(text, name) operatörü tuzağı yok; T1.4 yalnız geçici tabloyu deniyor.

**Alet sağlam.** `ROW_OF` elle yazılmış; okuma sahibin oturumundan; zaman sabit genişlikte UTC metni, metin sırası an sırasıdır (`the-table.ts:25`). Vakalar kurduğunu geri alıyor; biri düşerse sonrakini kirletebileceği §5a.8'de söylenmiş.

## 6. Önceki kilitler

**Claim:** piece 6/7'nin kilitli vakası zayıflamadı. **Verdict: UNVERIFIED** (git yok); elimdeki kanıt lehte.

- Sayılar düşmedi: piece 6 443 → 444, piece 7 178 → 178 (`piece-7b/evidence/verify-at-the-corrections-commit.log:532,534`). Arada başka bir kilit yenilemesi olup olmadığını göremedim.
- Okuduğum değişen vakalar tam eşitlik: B.5 (`what-the-chain-does-not-see.ts:54`), B.6 (`the-fixture.ts:63`), outside B.2/B.3 (`the-build.ts:101,121`), ayrım `text-clean.ts:17`, `text-definer.ts:45`.
- Ayrım paketinde üç desen duruyor: `attempts-without-a-privilege.ts:100`, `old-system-nobody-loses.ts:74`, `the-attempts-on-a-fresh-instance.test.ts:54`. Eski mi, bu commit'te mi gevşedi bilemem.
- Çözecek komutlar: `git show fcbbf029 -- foundation/tests/separation | grep -n 'standing='` ve `git diff fcbbf029^ fcbbf029 -- foundation/locks/piece-6.json foundation/locks/piece-7.json | grep '"name"'`.

**E1:** bir şey gizlemiyor; yetim reddi piece 4'ün kuralı. §5a'da alıntılanan `OFFENCE orphan liveness_beat()` çıktısı `evidence/`'da yok (B6).

**E2:** eşitlik eşitlik kaldı. Kaybolan: "başkasının `os`'unda zincir yeşil" boşluğu artık saf haliyle gösterilmiyor.

**C4:** sahipleri düşüren bir restore'da (şema, tablo ve fonksiyon `postgres`'in) `chain up` yeşil olur ve kapı `postgres`'in haklarıyla koşar. Piece 5'in A5'i; anlık görüntü sahip satırlarıyla görür.

**`real.snapshot.txt` satır satır:** 60 → 109, artan 49 satırın hepsini iki dosya açıklıyor (7 sütun, 2 yorum, 8 kısıt, 1 fonksiyon, 11 gövde, 1 ayar, 4 + 8 + 3 grant, 2 indeks, 1 defter, 1 ilişki). Açıklanmayan ya da eksik satır yok.

## 7. Yükseltme ve satırlar

**Claim:** "bir yükseltme gözleneni korur" kanıtlanıyor. **Verdict: STANDS, dar anlamıyla.**

- Gözlemi sıfırlayan bir zincir `"observed": null` basardı; C.4 `b.rows.txt` ile bayt karşılaştırmasında kırmızı olurdu (`verify…log:915`).
- Ama A → B yükseltmesi `os.liveness`'e hiç dokunmuyor. Kanıtlanan: koşucu ve geçişler sözlük olmayan bir tabloyu rahat bırakıyor. Tablonun kendisini değiştiren bir yükseltmenin kanıtı, onu ilk değiştiren dosyanın borcu.
- **SPEC §7'nin okuması doğru:** satırlar `from`'da verilir; `from` iki dosya tutuyor, tablo yok (`real-upgrade.out:6-7`).
- **`from.txt`'yi taşımak doğru, an da doğru:** düzeltmelerden sonra. B5 alınacaksa 0004 yerinde düzeltilmeli, taşıma ondan sonra gelmeli.
- **Taşımanın kanıtlamayı bıraktığı:** 0003 ve 0004'ün yalnız 0001-0002 tutan bir veritabanına uygulanması; bir kez gösterildi (`real-upgrade.out:10-23`). Taşımadan sonraki ilk kanıt `applied=0` olacak, yani T1.8'in gösterdiğinden fazlası değil; kayıtta öyle yazılmalı.

## 8. N.1'in ileride isteyecekleri

**Verdict: bulgu yok.** Çalışma anı satırları, probe kapısı, okuyucu ve ses daemon'u için tablo bir şeyi kapatmıyor. `unique(login)` bir sürecin iki örneğini tek satıra düşürür, ölü örneği canlı örtür. Aşama 1 örnek başına satır isterse bir sürümlü değişiklik ve bir vaka yeniden kilitlenir; bugün yanlış dönüş değil.

## 9. Kayıtlar

- **B6 — kanıtı tutulmamış cümleler:**
  - "19 vakanın 16'sı dosyalar olmadan kırmızı" (§5a, §9): kırmızı koşunun çıktısı `evidence/`'da yok.
  - §3'ün 1-3. olguları yardımcının koşusundan; ham çıktısı yok. Lead'in dosyası yalnız `set role os_owner`'ı gösteriyor (`:57-58`).
  - Olgu 4 "her login'e reddedildi" diyor; dosyada `os_engine` ve `os_reader` var (`:44-94`). Dördü T1.5'te yeşil.
- **Gizli bilgi yok.** `foundation/`'da, beklenen metinlerde ve `evidence/`'da şirket adresi, anahtar ya da parola bulmadım; yalnız `127.0.0.1:54522` ve `jwt_secret=<hidden>`.
- **UNVERIFIED:** adayın ağacı `12bbfb47…`'nin `a3b574ba` olduğu (`git rev-parse a3b574ba^{tree}`); kapı dosyasının hash'i (`sha256sum db/functions/liveness_beat.sql`). Şema dosyasınınki defter satırı ve `SNAPSHOT_EQUAL` ile dolaylı doğrulanıyor.
- **C5:** pooler (§8.1) ve konteyner içi `trust` aşama 5'in.

## A ve B bulguları tek yerde

**A:** yok.

**B:**

1. **B1** — SPEC §4, §8.5, §8.7: "sahibinden başkası okumaz" yanlış, "ölçülmedi" yanlış. Üç cümle düzeltilsin, okuyanları sabitleyen bir vaka eklensin.
2. **B2** — eksik vaka: süreç olmayan satır dururken başarılı beat.
3. **B3** — eksik vaka: ikinci `chain up`'tan sonra beat.
4. **B4** — T1.5'in `select *` biçimi; NULL `kind` ve yinelenen `id`; `set_config`; geçici operatör tuzağı.
5. **B5** — `failure`, `login`, `id` için boş metin geçiyor; `from.txt` taşınmadan düzeltilsin.
6. **B6** — kırmızı koşunun, yardımcının ölçümünün ve E1'in çıktısı `evidence/`'da yok.
7. **B7** — uyarlamanın kaybı (elle silinen satırı hiçbir şey görmez ve geri koymaz) §8'e yazılsın, aşama 1'in okuyucusuna devredilsin; §2 A'ya göre satırların hangi mekanikle yaşadığı söylensin.
