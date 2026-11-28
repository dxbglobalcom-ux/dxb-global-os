# Denetim raporu — B85 aşama 0, parça 7b (`0003-old-definer-functions-closed.sql`)

**Sonuç: A bulgusu yok. 6 B bulgusu var.** Dosya bu tezgâhta isteneni yapıyor. Eksik olan, aşama 5'e taşınan cümlenin kanıtı ve iki kayıt.

**Elimin erişemediği.** Bu kopyada `.git` yok ve kabuk aracım yok; `git show` çalıştırılamadı. Brief'in gösterdiği `piece-7b/evidence/verify-at-the-code-commit.log` HEAD'de yok. SPEC'te §5a yok (§1–§8 var). Geçmişe dayanan her madde aşağıda UNVERIFIED, komutuyla.

## İlk soru: istenen yapıldı mı?

**İddia:** Dosya 22 fonksiyonu PUBLIC'e kapatır, adla geri verir, katalogdan okur, kapatamadığında adla düşer.
**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION (tezgâhta).
**Kanıt:** `evidence/lead-final-try.out:13-24` — `CHAIN_GREEN applied=1 standing=3`, outside 353 satır, ikinci koşu `outside-format 1`, açık kalan `0`, `os_owner` olarak `ERROR: PUBLIC may still execute…`. Hash `32b32b87…6ce7` = `real.snapshot.txt:44`.

## 1. Seçim (`0003…sql:13-23`)

**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION.
- **Görmediği bir rutin bulamadım.** PUBLIC öğesi grantor'dan bağımsız okunuyor (`grantee = 0`, satır 21-22). NULL ACL `acldefault` ile okunuyor. `prokind` süzgeci yok. Sahip seçimi daraltmıyor; yalnızca `ours`'u belirliyor ve bizim olmayan son kontrolde düşüyor.
- **Tek kör alan `pg_*` ve `information_schema`.** Tezgâhta orada definer rutin yok (`m7-hfp.out:6`, ikinci sorgu satır döndürmedi). Şirkette ölçülmedi (`company.sql:4` dışarıda bırakıyor) → B4-e.
- **Platformun rutinlerine de dokunur.** `postgres` şu rollerin üyesi ve miras alıyor: `supabase_functions_admin`, `supabase_realtime_admin`, `supabase_privileged_role` (`real.separation.txt:315-318`). BUILD "eski şemalar" diyor, dosya "yeni tarafın dışı" diyor; SPEC §4 bunu açıkça seçmiş, bulgu değil. Bugün açık olan yok.
- **"Yeni taraf" snapshot ile aynı.** Dosyanın 19-20. satırları `sql.ts:18-19`'un tam tümleyeni (`is distinct from`, NULL dahil). Ama iki ayrı dilde iki yazım ve ikisini bağlayan vaka yok → B2.

## 2. Cümleler (`:39`, `:41`)

**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION; bir nokta UNVERIFIED.
- `%I.%I(%s)` + `pg_get_function_identity_arguments` pg_dump'ın yazımıdır. Tırnaklı ad, VARIADIC, başka şemadaki tip ve rol adı (`%I`) doğru. `search_path` aynı oturumda hem yazımı hem çözümü yönetir.
- **Başkasının verdiği PUBLIC öğesi:** REVOKE yalnızca sahibin verdiğini siler, `=X/baska_rol` kalır. Son kontrol bunu görür (grantor'a bakmıyor) ve dosya düşer. Sessiz açık kalmaz.
- **Grantor:** sahip (`postgres`); B.2b bunu sabitliyor (`fixtures/the-old-definer-functions.ts:89`). Eski tezgâha dokunulmadığı için eski testleri etkilemez.
- **UNVERIFIED:** aynı adda `f(int)` fonksiyonu ile `f(int, OUT int)` prosedürü birlikteyken `grant … on routine` belirsizlik hatası verebilir. Verirse yüksek sesle düşer. Çözen komut: ikisini bir transaction'da yapıp dosyanın metnini koşmak.

## 3. Kime veriliyor

**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION — bir istisna B4-b'de.
- **2026-08-24 hatası bu dosyada hiçbir şekilde yapılamaz.** O hata PUBLIC'in tutmadığı fonksiyonlarda herkese vermekti (`prove-window-preserves.mjs:5-13`). Bu dosya yalnızca PUBLIC'in tuttuğu rutinde verir; orada her rol zaten tutar. Kimse kazanamaz.
- Superuser ve NOINHERIT rol kendi adıyla alır. `pg_` öneki ayrılmış, `os_` snapshot'ın kendi tanımı (`sql.ts:17`).
- Tezgâhta matris bunu kanıtlıyor: değişen hücreler tam olarak 22 × (PUBLIC + 5 + 15 predefined) (`old-system-nobody-loses.ts:80-85`).

## 4. Düşme ve yeniden koşma

**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION.
- Defter satırı ve metin tek transaction'da (`run.ts:45-61`); düşen dosya hiçbir şey bırakmaz. **Ama önceki dosyalar kalır** (`run.ts:98-112`) → B4-a.
- Açık rutinle geçemez (kör alan hariç). Sözü doğruyken düşemez. İkinci koşu ve "açık yok" durumu boş döngüdür; GRANT çalışmaz.

## 5. "Şirkette hiçbir şey değiştirmez"

**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION (bugün için); taşınan liste eksik → B4.
Ölçüm doğru ölçüm: `company.sql:3-4` dosyanın yükleminin aynısı, daha geniş şema kümesinde; sonuç `96 | 0` (`company.out:2`).

## 6. Beklenen metinler

**Hüküm:** STANDS AFTER ATTEMPTED REFUTATION; diff kısmı UNVERIFIED.
- `real.outside.txt`: 353 = 1 + 22 `removed … =X/postgres` + 330 `added … <15 rol>=X/postgres`. Kalıp dışı satır yok (sayımla). `lead-final-outside.txt` aynı sayımları veriyor.
- İzin listesi olarak: açıklanmayan satır yok. `anon` × 22 eskiden beri var → C1.
- `real.separation.txt` 373 satır; `m4c-separation.diff` tam 22 silme, ekleme yok.
- `real.snapshot.txt:44` tek defter satırı.
- **UNVERIFIED:** "başka hiçbir şey değişmedi". Komut: `git show d227d269 -- foundation/tests/separation/expected/real.separation.txt foundation/tests/snapshot/expected/`.

## 7. Test commit'i `d227d269`

**Hüküm:** UNVERIFIED (git yok). HEAD'den görülen zayıflama yok.
- Parça 7: 159 → 170 vaka. 11 yeni adı tek tek saydım (C.2 "after the third file", yeni modülün 8 adımı, T2.7, T2.8). Aritmetik "düşen yok" ile uyumlu.
- Parça 6: 427 → 435. Yeni adlardan 6'sını buldum, 2'sini bulamadım.
- Okuduğum değişen vakalarda eşitlik tam kalmış (`the-build.ts:101,106`; `the-texts.ts:65-71`). `CHAIN_GREEN applied=(\d+) standing=\1` deseni 7b'den eski (parça 7'nin kendi kayıtlarında aynı ad).
- Komut: `git show d227d269 -- foundation/locks/piece-6.json foundation/locks/piece-7.json | grep '^[-+] *"name"'`.

## 8. Testler dosyanın kanıtı mı

**Hüküm:** tezgâhın şekli için STANDS; genellik için REFUTED → B2.
Aletler bağımsız: `pg_identify_object` + `aclexplode`, `has_function_privilege('public')`, gerçek bağlantıda 42501. Beklenenler elle yazılmış.

| Yanlış dosya | Sonuç |
|---|---|
| 90 definer'ın hepsinde herkese verir (asıl 2026-08-24 hatası) | kırmızı (matris, B.2b) |
| Kimseye vermez | kırmızı (matris, T2.6) |
| `os_`/`pg_` rollerine de verir, ya da grant option ile | kırmızı (B.2b) |
| Hiç düşmez | kırmızı (B.1c) |
| Invoker fonksiyonları da kapatır | kırmızı (B.2b `differing`) |
| **Seçime `n.nspname = 'public'` ekler** | **yeşil** |
| **`p.prokind = 'f'` ekler / `on function` yazar** | **yeşil** |
| **`%I` yerine `%s`** | **yeşil** |
| **Yalnızca `proacl is null` okur** | **yeşil** |
| **Son kontrol yalnızca sahibin verdiği PUBLIC öğesine bakar** | **yeşil** |

## 9. Eski sistemin kaybettiği, hiçbir vakanın okumadığı

- **Bağlama:** 16 rol adla bağlayabilir, sonradan yapılan rol bağlayamaz; `postgres` sahip. Değişmedi.
- **PostgREST:** iki fonksiyon `anon`'a adla açık, eskisi gibi (T2.6).
- **Test artığı:** `public.hook_violations` kimlik sayacı bir ilerliyor (`20260714030000…sql:52`). Modülün başlığı bunu söylüyor (`the-old-system…test.ts:15-17`); `down` ile ölüyor. Bulgu değil.

## 10. Kayıtlar

Şirket adresi, anahtar ya da sır yok. `m6b.mts:5` ve `q.mts:12` tezgâhın yerel parolasını açık yazıyor, `lead-final-try.sh:4` gizliyor; aynı değer `foundation/bench/src/bench.ts:17`'de zaten var. Tutarsız, zararsız.

---

## B bulguları (şimdi düzeltilir)

**B1 — Kilit hükmünün kaydı yok.**
- **Bulgu:** `piece-7b/evidence/verify-at-the-code-commit.log` HEAD'de yok. SPEC §7 "`LOCK_GREEN` for pieces 1-7" diyor; okuyabildiğim tek kanıt lead'in kendi koşusu.
- **Düzeltme:** `pnpm foundation:verify --all --rev 4a745c77` çıktısı `evidence/` altına. Brief'in andığı §5a SPEC'e yazılır ya da atıf kaldırılır.

**B2 — Eksik vaka: dosyanın genelliği kanıtsız.**
- **Bulgu:** "Katalogdan okunur, zincir nereye uygulanırsa orada tutar" cümlesi yalnızca `public`'te, sahibi kurucu, NULL ACL'li 22 düz fonksiyonda sınandı. Yukarıdaki beş yanlış dosya yeşil kalır.
- **Düzeltme:** kurucu olarak, geri alınan bir transaction'da iki adım:
  1. Tırnaklı adlı bir şemada OUT argümanlı definer prosedür, saklı `=X/postgres` ACL'li VARIADIC fonksiyon, tireli adlı bir rol ve `os_owner`'ın sahip olduğu bir şemada açık bir definer fonksiyon kurulur. `thirdFileText()` koşulur. Beklenen: ilk ikisi kapalı ve adla verilmiş, sonuncuya dokunulmamış.
  2. `grant … to authenticated with grant option; set local role authenticated; grant … to public` ile kurulur. Beklenen: dosya o rutini adıyla söyleyerek düşer.

**B3 — §8.2'nin "duran bekçi" cümlesi bir yolda tutmuyor.**
- **Bulgu:** Ayrım metninin fonksiyon satırı definer bayrağı taşımıyor; `prosecdef` yalnızca `snapshot/routines.ts:16`'da geçiyor. PUBLIC'e açık bir invoker fonksiyon sonradan definer yapılırsa yeni satır doğmaz.
- **Senaryo:** `alter function public.fn_risk_rank(text) security definer` → dışarıda açık bir definer rutin; okuduğum kadarıyla `separation --check` `SEPARATION_EQUAL` der (koşamadım). Platform bunu yapıyor: `extensions.grant_pg_net_access` `net.http_get`'i böyle çeviriyor. `public`'te 141, `net`'te 10 fonksiyon bir ALTER uzakta.
- **Düzeltme:** ayrım metninin PUBLIC'e ve zincir rollerine giden fonksiyon satırına `definer t|f` eklenir (parça 7'nin kilit commit'i). Olmazsa sınır §8.2'ye yazılır ve bir "pinned limit" vakası konur.

**B4 — Aşama 5 listesi (§8.7, §8.8) eksik; iki cümlesi tam doğru değil.**
- **a. Sıra.** 0003 şirkette düşerse 0001 ve 0002 commit edilmiş kalır: `os_*` rolleri ve `os` şeması şirkette durur, zincir yalnızca platformun superuser'ının kapatabileceği bir rutinde takılır. Ölçüm, dosyanın kendi yüklemiyle ve `ours` sütunuyla, **ilk zincir dosyasından önce** yapılmalı.
- **b. `dxb_gateway`.** Şirketin salt-okur girişi, `dxb_reader`'ın yeniden adlandırılmışı (`withdraw-company-login.mjs:5-9,37-38`). Eski pencere kendi pencere rollerini geri vermeden hariç tutar ve ayrıca alır (`company-one-way-window.sql:140,332-337`); 0003 tutmaz (`:34-35`). Aşama 5'te tek bir definer rutin açıksa dosya ona `dxb_gateway=X/postgres` yazar, adla ve kalıcı. SPEC olgu 8'e göre orada doğan eski fonksiyon açık doğar. "Geri verme kuralı eski pencerenin kendisidir" cümlesi bu noktada tam değil. Bugün 0 açık olduğu için tetiklenmiyor.
  **Düzeltme:** §8.8'e: "ölçüm 0 değilse dosya olduğu gibi koşturulmaz; sonrasında `dxb_gateway` hiçbir definer rutini tutmaz — ölçülür."
- **c. "Eski pencere durdukça tutar."** Şirkette `dxb_reader` yok (`company.out:27`). HEAD'deki kurucu orada yeniden koşarsa yeni bir `dxb_reader` yaratır (`:156-158`), `dxb_gateway`'i sıradan rol sayar ve `os_*` rollerini varsayılan yetkilere yazar (`:476-483`). Cümle "verdiği yetkiler durdukça; kurucu okunmadan şirkette koşturulmaz" olmalı.
- **d. Tezgâh açık, şirket kapalı — listede olmayan.** Pencere `pg_advisory*`, `pg_notify`, `lo_*` ve sinyal fonksiyonlarını PUBLIC'ten almış (`:106-125`). Aşama 5'te yaratılan `os_*` girişleri bunların hiçbirini tutmaz. Tezgâhta advisory kilit alan ya da `pg_notify()` çağıran yeni motor şirkette 42501 alır. `company.sql` bunu ölçmedi.
  **Komut (SELECT):** `select p.oid::regprocedure, has_function_privilege('public', p.oid, 'execute') from pg_proc p where p.pronamespace = 'pg_catalog'::regnamespace and (p.proname ~ '^pg_(try_)?advisory' or p.proname = 'pg_notify');`
- **e.** Şirkette `pg_catalog`/`information_schema` içindeki definer rutinler tek SELECT ile ölçülür.

**B5 — BUILD.md'nin 7b cümlesi olanı söylemiyor.**
- **Bulgu:** `BUILD.md:443-444` "the by-name lines enter the snapshot" diyor. Girmediler: snapshot yalnızca defter satırını aldı; adla verilen 330 satır dış metinde (SPEC §1.4).
- **Düzeltme:** Done notu doğrusunu yazar.

**B6 — Kanıt dosyalarının adı yanıltıyor (küçük).**
- **Bulgu:** Yardımcının m3–m7 ölçümleri `0003-candidate.sql` ile yapıldı: son kontrolü yok, seçimi farklı. `m4c-snapshot.diff:2`'deki hash `d1a3610c…`, dosyanınki değil. `0003.as-measured.sql` ise son metin (`bench-run.sh:16`). Olgu 6 ve 9 adayın çıktılarına atıf yapıyor; son dosya için kanıtları yalnızca testler.
- **Düzeltme:** SPEC §3'e hangi çıktının adaya ait olduğunu söyleyen bir satır. `sha256sum evidence/0003.as-measured.sql` kaydedilir.

## C bulguları (bu işten eski; taşınır)

- **C1.** `anon` 22 definer fonksiyonu adla tutuyor ve tezgâhta PUBLIC'in TEMPORARY'si duruyor (`real.snapshot.txt:18`). Doğrudan SQL ile giren `anon`, parça 7'nin yolunu hâlâ yürüyebilir: geçici tablo, `fn_task_awaiting_approval_bridge`, `public.approvals`. Dosyadan önce de böyleydi. §8.5 yalnızca çağırmayı söylüyor, bağlamayı değil.
- **C2.** Şirkette `anon` adla 36 definer fonksiyon tutuyor (`company.out:29,35`): tezgâhtan 14 fazla, çünkü şirketin eski zinciri geride (B73).
- **C3.** Platform rollerinin yapacağı fonksiyon açık doğar (SPEC olgu 7).
- **C4.** Parça 7'nin kendi `verify-at-the-code-commit.log:98-101,907` kaydı `LOCK_RED piece=piece-7 … offences=3` diyor. Kapsam dışı, ileri bakmadım.

---

## A ve B listesi

**A:** yok.

**B:**
1. B1 — `verify --all` kaydı ve §5a eksik.
2. B2 — genellik vakası eksik; beş yanlış dosya yeşil kalıyor.
3. B3 — ayrım metni invoker→definer çevrilmesini görmüyor.
4. B4 — aşama 5 listesi: sıra, `dxb_gateway`, "pencere durdukça", `pg_catalog` fonksiyonları, sistem şemaları.
5. B5 — BUILD.md "snapshot'a girer" cümlesi yanlış.
6. B6 — aday ile son dosyanın kanıtları ayrılmamış.
