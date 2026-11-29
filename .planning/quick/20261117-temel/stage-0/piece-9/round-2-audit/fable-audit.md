# Denetim raporu — B85 aşama 0, parça 9, ikinci tur (yayın)

**Karar: istenen yapılmış. A bulgusu yok; 6 B, 4 C.** Bir login'in, `anon`/`authenticated`'ın `os:` satırı yazabildiği, `os.broadcast`'in başka bir şey yazabildiği ya da çağıranın kodunun `os_owner` olarak çalıştığı bir yol bulamadım. Önceki kilitlerde düşürülmüş ya da gevşetilmiş vaka da yok.

**Elimin sınırı.** Hiçbir şey çalıştırmadım; git yok.
- Parça 5-8'in vaka *gövdelerini* önceki halleriyle karşılaştıramadım. Çözen komut: `git diff 12f038fc^ a525398b -- foundation/tests/{roles,snapshot,upgrade,outside,separation,liveness}`.
- Vaka *adlarını* karşılaştırdım: parça 5, 7, 8 tam; parça 6 ilk 70 karakterle (444 adın hepsi), değişenler tam.
- `0005`'in sha256'sını hesaplayamadım; `real-upgrade.out:17` `SNAPSHOT_EQUAL lines=165` onu taşıyor.

Ön koşul ve risk listesi dosyaları okumadan önce yukarıda yazıldı (11 madde).

---

## 1. `os.broadcast` ve görünüm

**İddia:** yedi rolden hiçbiri `os:` satırı yazdıramaz, `os.broadcast` başka bir şey yazmaz, çağıranın kodu sahibin kimliğiyle çalışmaz.
**Hüküm: STANDS AFTER ATTEMPTED REFUTATION.**

Denediğim yollar ve neden kapalı:
- **Ad çözümü.** `db/functions/broadcast.sql:11` `pg_catalog, pg_temp`. Fonksiyon ve operatörler (`||`, `<>`, `=`) geçici şemada hiç aranmaz; `public` yolda yok. Tür ve ilişkilerin hepsi şemalı (`:14`, `:26`).
- **Parametre–sütun adı.** `:26-27`'de `VALUES` içinde sütun kapsamı yok; hedef listede değişken ikamesi yok.
- **Argümanlar.** `id` her zaman satırınki (`:27`, sağ taraf kazanır). `private`/`extension` sabit.
- **Görünüm.** `RETURNING` ve `ON CONFLICT` SELECT ister; sahibin SELECT'i yok. `inserted_at`/`updated_at`/`binary_payload` görünümde yok, yani bölüm hedeflenemez, geri tarih atılamaz. Sonradan `create or replace view` yalnız sahibindir; kurulumcu sahip değil (`inherit false`).
- **Tetikleyici, kural, varsayılan.** Tabloda tetikleyici yok (`measure-1/a1-catalogue.out:150-153`). TRIGGER hakkı yalnız `supabase_realtime_admin`, `postgres`, `dashboard_user`'da (`:4`); `anon`/`authenticated`/`service_role` yalnız `arw`.
- **Eski sistemin fonksiyonu.** `public.notify_broadcast` konuyu `'dxb:' ||` ile sabitliyor (`db/migrations/20260711002500_api_support.sql:39`); `os:` yazamaz.

**Zincirin ikinci koşusu.**
- Şema dosyası defterde, atlanır; baytı değişmişse zincir reddeder.
- İki fonksiyon dosyası `os_owner` olarak `create or replace` edilir (`foundation/chain/src/functions-pass.ts:66-74`); sahip ve ACL korunur.
- Kanıt: `real-upgrade.out:15` `CHAIN_GREEN applied=1 standing=5 functions=2`; parça 8 T1.8 `applied=0 standing=5 functions=2`.

Doğrulanmamış küçük not: çok uzun konu (`'os:' || repeat('x', 5000)`) ya iner ya indeks sınırında gürültüyle düşer; `os.broadcast` uzunluk ya da karakter kuralı koymuyor. Çözen komut: `select os.trial_send('os:' || repeat('x',5000), 'look', '{}')`.

## 2. Sahibin erişimi

**İddia:** hibe, her kapıya yalnız "özel `os:` yayını ekle" yetkisi verir; geçici hak her sonda geri alınır.
**Hüküm: STANDS**, bir B ile (B3).

- **Geçici hak.** Dosya, defter satırıyla tek işlemde çalışır (`foundation/chain/src/run.ts:48-54`); yarıda hata her şeyi geri alır. Fotoğrafta `os` üzerinde kurulumcuya hibe yok (`real.snapshot.txt:117-121`).
- **Kısıtlayıcı politika.** `public`'e, `authenticated`'a ya da `os_owner`'a eklenen izinli politika onu aşamaz. Vaka kontrolüyle birlikte: `door-the-restrictive-policy.ts:29,36`.
- **Eski roller.** Değişen tek şey: `authenticated` artık `os:` konularını da okur. Kısıtlayıcı politika yalnız `os_owner`'a bağlı; eski rollerin INSERT'i değişmedi.
- **Dikkatsiz bir kapı ne yapabilir.** Okuyamaz, değiştiremez, silemez, hakkı devredemez (`door-the-owner-outside-os.ts:67`). Yapabildikleri: `os:` konusuna sel, ve B3.

**B3 — "iki kez söylendi" olay ve yük için bir kez söylenmiş.**
- Bulgu: `db/schema/0005-broadcast.sql:15-18` yalnız konu, `private`, `extension` sorar.
- Senaryo: `os.broadcast`'i atlayıp görünüme doğrudan yazan bir kapı, olayı NULL ya da boş, yükü skaler/dizi/NULL, `id`'si çağırandan olan özel bir `os:` satırı indirir.
- Etki: servisin böyle bir satırla ne yaptığı ölçülmedi; kanal eski sistemle ortak.
- Düzeltme, ikisinden biri:
  - iki politikaya `and event <> '' and jsonb_typeof(payload) = 'object'` eklemek (dosya hâlâ hiçbir kalıcı veritabanında değil);
  - ya da SPEC §4.2'ye "ikinci söyleyiş konu/özel/uzantıdır" yazıp bunu bir vakayla sabitlemek.

## 3. Üç politika

**Hüküm: STANDS**, bir B (B1) ve bir C ile.

- `like 'os:_%'` ile fonksiyonun `left(topic,3) <> 'os:' or length(topic) < 4` koşulu aynı kümeyi verir. Alt çizgi satır sonunu da tutar; `OS:x` ikisinde de ret; `private` NULL ret (`door-the-policies-wall.ts:36`).
- Eski `dxb_ceo_broadcast_read`'in anlamı değişmedi; metni vakada sabit (`door-final-state.ts:85`).

**B1 — "anonim reddedilir" duvarı politikada değil, auth ayarında; ayar açık.**
- Bulgu: `foundation/bench/supabase/config.toml:193,238,243` → `enable_signup = true`, `enable_confirmations = false`. Şirketin dosyası da aynı: `supabase/config.toml:179,224,229`.
- Senaryo: yalnız anon anahtarı olan biri kendini kaydeder, `authenticated` olur, her `os:` konusuna özel abone olur.
- Etki: "başka kimse duyamaz" cümlesi, anahtarı gören herkes için bir HTTP isteği uzağında. SPEC §4.4 "oturum açmışlar arasında daraltma"yı adlandırıyor; açık kaydı adlandırmıyor, vakası yok.
- **UNVERIFIED** (koşmadım). Çözen komut: `curl -s -X POST http://127.0.0.1:54521/auth/v1/signup -H "apikey: $ANON_KEY" -H 'content-type: application/json' -d '{"email":"x@example.test","password":"abcdef12"}'` → `access_token` dönüyorsa, o jetonla `os:x`'e özel abonelik.
- Düzeltme: tezgâhta `enable_signup = false` ve "kayıt reddedilir" vakası; ya da parça 7'nin "C.9 OPEN" vakası gibi açık olduğunu söyleyen bir vaka. Ayrıca §8'e aşama 5 koşulu.
- Brifin ölçütüyle A'ya en yakın bulgu bu. B dedim, çünkü aşama 0'da hiçbir kapı göndermiyor ve kök ayar bu işten eski (C1).

**C1 (eski).** Aynı açık kayıt eski `dxb:` konularında tam satır taşıyor (`realtime.broadcast_changes`: `task_events`, `approvals`, `cost_ledger`). Şirketin API'sinin dışarıdan erişilir olup olmadığını ölçmedim.

**C2 (platform).** Satır güvenliğini geçenler §9'da üç ad. Kilitli metin daha fazlasını gösteriyor (`real.separation.txt:329-343`): `supabase_etl_admin` ve `supabase_read_only_user` da her `os:` satırını okur; tablo sahibi `supabase_realtime_admin` da (RLS zorlanmamış). Liste adla değil, parça 8 §10.2.3'teki gibi katalogdan yazılmalı.

## 4. Tasarımın bedeli

**İddia:** dördüncü yol ilk üçten gerçekten dar. **Hüküm: STANDS.** `anon` üyeliği yok; dışarıda tek hak (`real.separation.txt:292`).

**B4 — §9 bedeli yalnız `drop table` için söylüyor.**
- Bulgu: görünüm altı sütuna bağlı (`real.separation.txt:11-16`). PostgreSQL bu sütunlardan birinde `alter column … type` ya da `drop column`'u da reddeder.
- Senaryo: realtime servisinin kendi göçü böyle bir değişiklik yaparsa göç düşer.
- Etki: eski sistemin canlı kanalları da onunla birlikte düşer. İlk tasarımda tablo adı gövdede geç bağlandığı için bu bağımlılık yoktu.
- **UNVERIFIED.** Çözen komut (`supabase_admin` olarak): `begin; alter table realtime.messages alter column topic type varchar; rollback;`
- Düzeltme: ölçüp §9'a yazmak; "her realtime imaj yükseltmesi görünüm ayaktayken tezgâhta denenir" koşulunu §8'e almak.

Tablo `cascade` ile yeniden kurulursa görünüm, politikalar ve hibe gider; defter `0005`'i uygulanmış sayar. Fotoğraf kırmızı olur, yani görülür; geri getirmek yeni bir şema dosyası ister.

## 5. Her kapının kuralı

**İddia:** `pg_catalog, pg_temp` ve şemalı ilişki/tür yeter.
**Hüküm: adlar için STANDS; kuralın sözü için REFUTED (B5).**

Kuralın sözüne uyan ama çağıranın kodunu `os_owner` olarak çalıştıran kapılar:
- **`regclass` parametresi + `execute format('select count(*) from %s', t)`.** Çağıran, içinde kendi fonksiyonu olan `pg_temp` görünümünü verir. Kapının gövdesinde şemasız tek ad yok.
- **`anyelement` parametresi + `pg_catalog.to_jsonb(v)`.** Çağıran kendi enum türünü ve `create cast (… as json) with function pg_temp.f(…)` verir; belgeye göre `to_jsonb` o cast fonksiyonunu çağırır. **UNVERIFIED**, bir deneme kapısıyla çözülür.
- **Çağıranın ayarları.** `set row_security = off` gönderen her kapıyı düşürür (bugün gürültülü ve yalnız kendine). Aşama 1 gönderim hatasını yutmaya karar verirse, çağıran kendi "bak"ını susturabilir.

Düzeltme, kurala üç cümle:
- argümandan dinamik SQL yok;
- bir login'in çağırdığı kapıda çokbiçimli, `reg*` ya da `refcursor` parametre yok;
- kapının sabitlediği ayarlar adıyla yazılır.

`os.liveness_beat()` parça 8'in kanıtladığı şey olarak duruyor: gövde aynı, yalnız ayar değişti. Parça 8'in adları yerinde; iki vaka eklendi (`names-nothing-borrows-no-one.ts:130,134`).

## 6. Kapının testleri

**Hüküm: STANDS.** Brifin dokuz yanlış dosyasının her biri kırmızı:

| Yanlış dosya | Kırmızı olan |
|---|---|
| `dxb:` de kabul eden | T1.5 (22023 yerine 42501) |
| çağıranın `id`'sini tutan | T1.4 ×2 |
| `private`'ı verildiği gibi yazan | T1.4, T1.6 |
| `search_path = ''` + çıplak tür | T1.8, kontrolü, T1.1 |
| EXECUTE PUBLIC'te | T1.1, T1.3 |
| görünüm bir login'e hibeli | T1.1 ×2, T1.3 |
| sahibi de okutan görünüm | T1.6, T1.2 |
| yalnız izinli politika | T1.6, T1.1, T1.2 |
| INSERT ile birlikte SELECT | T1.6, T1.2 |

Elin kendi kırmaları bunu koşarak gösteriyor: `runs/t1/breaks.out:6-22`, 17 kırma, hepsi kırmızı.

Geçici adlar vakası bozuk aletle geçemez. Tuzak ateşlerse ya iz bırakır ya çağrıyı düşürür; ikisi de kırmızı. Etki alanı tuzaklarının ateşlediğini kontrol vakası eski biçimli kapıyla gösteriyor (`door-temporary-names.ts:86-90`).

Eksik vakalar: B3'ün vakası; görünüme `ON CONFLICT` denemesi (küçük).

## 7. Teslimin testleri

**Hüküm: STANDS**, bir B (B2) ile.

- "Hazır" sağlam; "teslim edilmedi" hiçbir yerde çıplak sessizlik değil (`delivery-subscriber.ts:86-126`).
- Kırmalar: `runs/t2/05…out:15` (politika `authenticated`'a INSERT verince kırmızı), `06…out` (üç vaka kırmızı).
- Anahtarlar yalnız bellekte; hata metinleri sabit (`the-clients.ts:34,38,48`). İstemciler vaka sonunda kapanır; örnek `down` ile gider.
- Not: "satır yazmaz" sayımı ret kanıtı değil; istemci yayını izinliyken de satır yazmaz (`measure-3/p2de-client.out:34`, `rows=0`). Kanıt tanıktır; vaka da ona dayanıyor.

**B2 — ikinci taşıma yolu denenmemiş.**
- Bulgu: vakalar yalnız websocket `channel.send`'i deniyor. Kitaplık, kanal katılmamışken aynı çağrıyı HTTP'ye çevirir (`POST /realtime/v1/api/broadcast`, `private: true`); her sayfa betiği bunu doğrudan da atabilir.
- Beklentim ret; **UNVERIFIED**.
- Çözen komut, `os:x`'te hazır bir özel abone varken: `curl -s -o /dev/null -w '%{http_code}' -X POST http://127.0.0.1:54521/realtime/v1/api/broadcast -H "apikey: $ANON_KEY" -H "Authorization: Bearer $USER_ACCESS_TOKEN" -H 'content-type: application/json' -d '{"messages":[{"topic":"os:x","event":"look","payload":{"mark":"rest"},"private":true}]}'`. Aynısı `Bearer $ANON_KEY` ile.
- Düzeltme: bu iki denemeyi vaka yapmak; abone `rest` işaretini tutmamalı.

## 8. Önceki kilitler

**İddia:** hiçbir kilitli vaka zayıflatılmadı.
**Hüküm: STANDS (adlarda); gövdelerde UNVERIFIED.**

| Parça | Önce → şimdi | Giden | Yeniden adlandırılan (neden) |
|---|---|---|---|
| 5 | 55 → 55 | yok | yok |
| 6 | 444 → 445 | yok | 9 ad, hepsi zincirin bir dosya büyümesi: "third and fourth" → "third, fourth and fifth"; "door" → "two doors"; "four" → "five"; `applied=7` → `8`; "seven and eight" → "eight and nine"; "third file and no other" → "third file and its fifth". Eklenen: B.2d |
| 7 | 178 → 179 | yok | C.7 genişledi (görünüm ve `os.broadcast` eklendi); C3 `97` → `98`; `applied=4` → `5`; `373` → `380`; aşağıdaki iki cümle. Eklenen: "the fifth file's one reach outside" |
| 8 | 28 → 30 | yok | dört sayı adı (`standing=4 functions=1` → `5`/`2`). Eklenen: iki A1 vakası |

Parça 7'de iki cümlenin içeriği değişti, eşitlik korunarak:
- "no depends line: nothing of one side is built on the other's" → "tam şu altı satır, başkası yok";
- "no grant to a chain role — outside" → "tam bir hibe".

Alet gevşemedi; ama kanıtlanan cümle artık "hiç" değil, "yalnız bu". Bu tasarımın söylenmiş bedeli.

**Aletin yeni kuralı** (`attempts-catalogue.ts:42-46,66-75`): katalogdan tahmin ediyor, tek cevaba biçilmemiş. `runs/t4/the-owners-half-broken.out:3-5`: SELECT verilince tahmin de cevap da `allowed`, geri alınınca ikisi de ret. Genel değil: yalnız tablo düzeyi hak sorar ve her temel ilişkide aynı hakkı arar. Bu iki darlık yanlış yeşil değil, uyuşmazlık (kırmızı) üretir.

**Üç metin** dosyalarla açıklanıyor: 165 / 368 / 380 satır, `measure-3/i2-g-*` ile aynı sayılar. Eksik olan bilinen: `os_broadcast_read` fotoğrafta yok (9b).

## 9. Aşama 1

Bulgu değil, taşınacak notlar:
- **Kişiye göre konu.** Okuma politikası `authenticated` olarak değerlendirilir. `os`'taki bir tabloya bakacaksa, zincirin olmayan bir role `os` üzerinde ilk hibe gerekir; ayrım metnine bir satır.
- **İşlem içinde gönderim.** Gönderen bir kapının işlemi, bitene kadar `realtime.messages`'ta kilit tutar. Uzun bir işlem, servisin bölüm ayırma işini ve onun arkasında eski sistemin yayınlarını bekletebilir. Kapılar kısa olmalı, gönderim sonda.
- **Hız sınırı.** §9'un andığı kiracı sınırı (saniyede 100 olay) eski sistemle ortaksa, bir `os:` patlaması `dxb:` mesajlarını düşürür. Ortak olup olmadığı ölçülmedi.

## 10. Kayıtlar

**B6 — üç kayıt düzeltmesi.**
- **(a)** §9 "the two draft files ran unchanged" diyor; sözleşmenin baytları ölçülen taslaktan iki yerde farklı ve §9 bunu söylemiyor (ilk turun §3.5'i söylemişti):
  - `0005` satır 8, yorum cümlesi (`draft-2/schema/0005-broadcast.sql:8` ↔ `round-2/0005-broadcast.sql:8`);
  - `broadcast.sql` satır 10, `returns void` → `returns pg_catalog.void`.
  
  İkisi de davranışı değiştirmez; sözleşmenin baytlarını ilk koşan testlerdir.
- **(b)** `measure-3/p2f.out:60` etiketi yanlış: "lands in the far partition (os_owner, inserted_at given)". Komut `inserted_at` vermiyor (`p2f.sql:31`), görünümde o sütun yok; satır bugünün bölümüne gider. §9'un ondan alıntıladığı cümle ("attaching and detaching … unhindered") 2f-3/4/5 ile doğru.
- **(c)** §9'un "§8 gains" dediği maddeler §8'de henüz yok. §8'in aşama 5 satırı hâlâ `anon` üyeliğini anlatıyor; yeni koşul "kurulumcu orada `realtime.messages`'ın sahibinin devralan üyesi mi" olmalı.

**C3.** `foundation/` altında, kanıtlarda ve beklenen metinlerde şirket adresi, anahtar ya da sır bulmadım (JWT, `sb_secret_`, parolalı adres arandı). Görünen tek parola tezgâhın yerel varsayılanı (`foundation/bench/src/bench.ts:17`).

**C4.** `verify-at-the-files-commit.log:1034` `LOCKS_RED pieces=9 red=0 owed=3`: dokuz kilit yeşil; kırmızı, henüz yapılmamış 10, 11, 13'ün borcu.

---

## A ve B bulguları tek yerde

**A:** yok.

**B (şimdi düzeltilecek):**
1. **B1** — Açık kayıt: "anonim reddedilir" bir HTTP isteğiyle aşılır (`foundation/bench/supabase/config.toml:193,238,243`); vaka ve §8 koşulu eksik. İlk bunu düzeltirdim.
2. **B2** — HTTP yayın yolu (`/realtime/v1/api/broadcast`, `private: true`) hiçbir vakada denenmiyor.
3. **B3** — Politikalar olayı ve yükü söylemiyor (`db/schema/0005-broadcast.sql:15-18`).
4. **B4** — Görünümün sütun bağımlılığı (`alter column type`, `drop column`) ölçülmedi ve §9'da yok.
5. **B5** — Kapı kuralı yalnız adları kapsıyor; dinamik SQL, çokbiçimli/`reg*` parametre ve çağıranın ayarları dışarıda.
6. **B6** — Kayıtlar: taslak–sözleşme farkı, `p2f.out:60` etiketi, §8'e girmemiş maddeler.
