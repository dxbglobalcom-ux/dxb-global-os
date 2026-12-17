# 27. parça — Kör sözleşme denetimi

**Karar: HAYIR. Sözleşme bu hâliyle CEO’nun talebini eksiksiz karşılamıyor. Testler yazılmadan önce düzeltilmeli.**

Gönderim yetkisinin yalnızca sizde olması doğru tasarlanmış. Ancak müşterinin eski onayı yeni gönderimin önünü açabiliyor. Revizyon ve ayrı son teslim yollarında da işin ilerleyemeyeceği durumlar var.

**8 A · 7 B · 1 C bulgusu.** Bunlar sözleşme ve mevcut arayüzler üzerinden yapılan incelemenin sonuçlarıdır.

[Denetlenen kör kopya](work/jobs/20261117-temel/stage-1/piece-27/blind/SPEC.md)

**SHA-256** — `sha256sum` çıktısı iki okumada da aynıydı.

```text
d39e4d00cbfd034b20801d76e3e959e3f81d4a71e621a03d25af602a2fe7ad30
```

## 1. Sözleşmeyi açmadan önce belirlenen yükümlülükler

| Yükümlülük | Dayanak |
|---|---|
| Her örnek ve revizyon sizin ayrı gönderim izninizi almalı. | WISHES 152–155, 163 · PLAN 1005–1020 |
| Seçim, kalite kontrolü, gönderim izni ve müşteri onayı birbirinin yerini tutmamalı. | PLAN 335–344, 1007–1014 |
| İzin, değişmez dosyalara, alıcıya ve gönderim işlemine bağlanmalı. | PLAN 479–490 |
| İşten ayrılan çalışan hiçbir yeni işlem yapamamalı. | PLAN 402–409 · BUILD 913 |
| Gönderilecek içerik kendi başına okunmalı. Bir konunun reddi diğerini kapatmamalı. | PLAN 560–587 · BUILD 966 |
| Müşteri yalnızca kendisine gönderilen sürümü onaylayabilmeli. | PLAN 944–945 · BUILD 990 |
| Karar, kuyruk ve bekleme kayıtları birlikte güvenilir olmalı. Sonucu bilinmeyen gönderim kendiliğinden tekrarlanmamalı. | PLAN 479–480, 510–513 · BUILD 727–733 |

Aşağıdaki `S` numaraları kör sözleşmenin satırlarını gösteriyor. SQL dosya adları `db/functions/`, dört haneli şema numaraları `db/schema/` altındadır.

## 2. A — Testlerden önce çözülmesi gereken engeller

### A1 — Eski müşteri onayı yeni gönderimi açabiliyor

**Hüküm: Hatalı.** S44, 47, 77–78, 90.

Müşteri S1 örneğini onayladı. Aynı kapı, henüz tamamlanmadan ayrıca hazırlanmış ve kontrol edilmiş S2’yi sizin izninizle gönderdi. S2’nin teslim kaydı geldi fakat müşteri sorusu henüz oluşturulmadı.

`fn_gate_met.sql:6–11` en yeni **soruya** bakıyor. Hâlâ S1’in olumlu cevabını döndürüyor. `fn_run_over.sql:80–99` ve `part_transition.sql:126–144` bununla kapıyı tamamlayabilir.

**Etkisi:** Yeni gönderimin müşteri onayı alınmadan sonraki işler başlayabilir.

**Düzeltme:** `fn_gate_met` müşteri kapısında en son geçerli gönderimin kendi sorusunu ve olumlu cevabını aramalı. Yeni fakat gönderilmemiş bir sürüm eski onayı düşürmemeli. S44’teki ilk makbuzla kapanış da son geçerli müşteri onayına bağlanmalı.

### A2 — Revizyon ve ayrı son teslimin kalite şartı kendi yolunu kapatıyor

**Hüküm: Hatalı.** S46–47, 67, 104.

Örnek kontrolü K1, S1’i kontrol ederek tamamlandı. Müşteri onayından sonra son sürüm F üretildi ve K2 tarafından kontrol edildi. K1, F’nin bağımlılık zincirinde olduğu için S46 onun da F hakkında başarılı kaydını istiyor.

F, K1 çalıştığında mevcut değildi. K1’i geri almak da tamamlanmış bağımlısı nedeniyle `part.result_in_use` engeline takılıyor.

**Kanıt:** `artifact_check.sql:67–83`, `part_transition.sql:92–97`, `fn_artifacts.sql:12–25`, `0016:88–99`.

**Etkisi:** Doğru üretilmiş son teslim gönderilemeyebilir. Önceki kontrolleri bağımlılık olarak taşıyan revizyonlarda da aynı sorun var.

**Düzeltme:** Her zorunlu kontrolün hangi üretim sürümünü değerlendirdiğini belirleyin. Önceki örneğin kontrolü kendi sürümünde geçerli kalsın. Yeni teslimin bütün zorunlu kontrolleri yeni sürümü kapsasın.

### A3 — Gönderilecek sürümü kapının talimatına yazacak çalışan eksik

**Hüküm: Eksik.** S44, 46, 65–67, 104.

Başlangıçta kapının talimatı dosya girdisi olmadan oluşturuluyor. Üretici çalışırken yeni sürüm henüz yürürlükte olmadığı için girdi yapılamıyor. Üretici bitince kontrol çalışanları talimat yazamıyor. Hesap sahibi gönderim kapısını devraldığında kendi çalışan parçasının talimatını değiştiremiyor.

**Kanıt:** `fn_first_parts.sql:21–25`, `desk_write.sql:97–105`, `fn_desk_write.sql:140–149,179–182`, `fn_artifacts.sql:12–21`.

Son teslim reddedildiğinde sorun daha belirgin. `delivery.final` yeniden hazır hâle geliyor fakat `fn_part_open.sql:110–123` çalışan parçanın önüne yeni iş ekleme yetkisini yalnızca mevcut iki kapıya veriyor.

**Düzeltme:** Üretimden sonra, gönderim kapısından önce hesap sahibinin sürümü bağladığı çalışma adımını tanımlayın. Retten sonra düzeltme, kontrol ve yeni talimatın aynı işte nasıl oluşturulacağını da belirtin. Çalışan parçanın talimatını serbestçe değiştirmeye izin vermeyin.

### A4 — Okunan sürüm ile raporlanan sürümün aynı olması kanıtlanmıyor

**Hüküm: Eksik.** S32–38, 89, 106.

Okuyucu aynı işteki A sürümünün kurallarını okuyup B sürümünün doğrulanmış dosyalarıyla rapor verebilir. Her iki sürümün `ruling_at` değeri aynı olabilir.

`rulings_read.sql:48–57` ve `fn_screen.sql:31–38` bu sayının genel kural sırası olduğunu gösteriyor. `0021:109` her çalışmaya tek rapor düşmesini sağlıyor. Hangi sürümün okunduğunu kaydetmiyor.

**Etkisi:** Dosyaların doğruluğu sağlansa bile değerlendirme başka sürüme ait olabilir.

**Düzeltme:** Okuyucunun çalışmasını önceden belirlenmiş tek sürüme ve dosya özetine bağlayın. Kuralların okunması, görüntüleme ve rapor aynı bağı kullanmalı. Aynı kural döneminde A okunup B raporlandığında işlem reddedilmeli.

### A5 — Karma dosya paketinde iki hüküm çakışıyor

**Hüküm: Çelişkili.** S36–38, 89.

Bir metin dosyasında açık ret için gereken iki kanıt bulunuyor. Pakete sıradan bir resim ekleniyor. S37, herhangi bir okunamayan ikili içerikte okuyucunun şüphe bildirmesini zorunlu tutuyor. S38 ise iki kanıtlı açık reddin teslimi durdurmasını istiyor.

Mevcut `screen_report.sql:145–166` açık reddi yalnızca okuyucu `refuse` bildirdiğinde üretiyor.

**Etkisi:** Eklenen resim açık reddi soruya dönüştürebilir. Ayrıca geçerli UTF-8 biçimindeki görsel içeriklerin hangi koşulda görsel olarak sınıflandırılacağı açık değil.

**Düzeltme:** Dosya bazında değerlendirmeyi ve sonuçların önceliğini belirleyin. Kesin ret korunmalı. İncelenemeyen içerik durmalı. Görsel inceleme gerektiren paket, metni temiz diye geçmemeli. Aynı paketin resimli ve resimsiz karşılıkları sınanmalı.

### A6 — Teslim okuyucusu başka bir sürümün kalite sonucunu bozabiliyor

**Hüküm: Hatalı.** S32, 39, 46.

`delivery.screen` bir `check` parçası olacak. Mevcut `artifact_check.sql:59–64` yalnızca `halal.screen` kuralını dışarıda bırakıyor.

A sürümünü okuyan çalışan, aynı işin B sürümüne olumsuz bir kalite kontrolü yazabilir. Çalışması tamamlanınca `fn_artifacts.sql:22–25` bu sonucu hesaba katar. B’nin geçerli teslimi engellenir.

**Düzeltme:** `artifact_check` iki tarama türünü de dışarıda bırakmalı. Tarama raporu ile kalite kontrolü ayrı yetkiler olarak kalmalı. A’nın reddinin B’nin kontrol sonucunu değiştirmediği doğrudan sınanmalı.

### A7 — Kesilen gönderimin ve bekleyen parçanın ortak sözleşmesi tamamlanmamış

**Hüküm: Eksik.** S26–27, 57–61, 66, 69, 107.

İşlem yürütülüyor olarak kaydedildi. Alıcı teslim almış olabilir. Süreç kapandı. Bu sırada kural veya adres değişti.

S26 doğru olarak belirsiz işlemin geçersiz kılınmasını yasaklıyor. Ancak S61’deki `actions_read` durumları yürütülmekte olan, sonucu bilinmeyen ve kesin olarak gönderilmemiş işlemleri ayırmıyor. S66’daki bağımlılık engeli de parçanın bekleme işaretini kaldırabiliyor.

**Kanıt:** PLAN 510–513, BUILD 727–733, `part_transition.sql:105–122,151–174`.

**Etkisi:** Belirsiz gönderim yanlışlıkla geçersiz görünebilir. Hiç gönderilmediği sonradan kanıtlanan işlem de parçayı süresiz bekletebilir.

**Düzeltme:** 41’in sağlayacağı durumların anlamlarını ve 27’nin bunlara vereceği karşılığı şimdi tanımlayın. Belirsizlik boyunca tekrar ve yeni gönderim kapalı kalmalı. Kesin teslim ve kesin gönderilmeme farklı sonuçlarla aynı beklemeyi çözmeli. 41’in yürütücüsünü bu parçaya taşımaya gerek yok.

### A8 — İnceleme ile talep arasındaki geri dönen değişiklikler kaçabiliyor

**Hüküm: Eksik.** S48–50, 54, 91, 95.

Çalışan masa içeriğini aldı. Bir girdinin daha yeni sürümü yürürlüğe girdi ve geri çekildi. Talep oluşturulduğunda eski sürüm yeniden yürürlükte. Masa satırı değişmemiş olabilir.

`desk_read.sql:66–68,266–268` yalnızca masa numarasını ve okuma ölçülerini kaydediyor. `0018:105–134` okuma anındaki iş olayını taşımıyor. S50’deki olay sınırı ise talep anından başlıyor.

**Etkisi:** Çalışanın yeniden değerlendirmesi gereken değişiklik görünmeden izin istenebilir. BUILD 937’deki yükümlülük eksik kalır.

**Düzeltme:** Okuma anındaki ilgili olay sırasını veya eşdeğer kanıtı saklayın. Talebe gerçekten teslim edilmiş okuma kaydını bağlayın. Okuma–talep ve talep–gönderim aralıklarını ayrı ayrı sınayın.

## 3. B — Bu geçişte düzeltilmeli

| Bulgu | Karşı örnek ve kanıt | Gerekli düzeltme |
|---|---|---|
| **B1. Hesap sahibi garantisi eksik.** S44–45, 104 | Aynı müşterinin iki işi farklı ustalara düşebilir. `job_open.sql:223–226`, 24/SPEC 129–130 en az yüklü ustayı seçiyor. PLAN 1014 müşterinin tek muhatabını koruyor. | Deneme kapsamında hesap sahibinin iş sahibiyle aynı olduğunu doğrulanabilir biçimde sabitleyin. İki uygun usta ve aynı müşterinin ikinci işiyle sınayın. |
| **B2. İzin özetiyle tekrar kimliği ayrışmamış.** S50, 55–57 | Adres A→B→A olunca nesil numarası değişir. Aynı dosya ve gerçek hedef farklı özet kazanabilir. `0020:130–141` adres ve hesap referansını sabitlemiyor. | İzin özetinde nesil numaralarını koruyun. Tekrar denetiminde gerçek hedef ve sürüm için ayrı, açıkça sıralanmış alanlar kullanın. Amaç ve parça değişikliği tekrar gönderime izin vermemeli. |
| **B3. Müşteri cevabının zamanı eksik.** S77–78, 103 | `fn_approval_give.sql:3–5,77–95` yalnız `said_at` ve işlemin kendi saatini biliyor. Doğrulanmış gelen mesaj zamanı verilmemiş. İşlem saati daha geç olabilir. | Gönderim kimliğini açıkça tanımlayın. 28’in doğruladığı alınma zamanını güvenilir kayıt veya parametreyle bağlayın. Gönderimden önceki, eşzamanlı ve erken gelen geçerli cevabı ayırın. |
| **B4. Okunamayan teslimin düzeltme yolu eksik.** S35–40, 106 | Boyut sınırını aşan veya taraması başarısız dosya rapor üretemiyor. Zorunlu okuyucu tamamlanamıyor. `part_transition.sql:77–88`, `fn_run_over.sql:122–144` tekrar kayıplarını engellenmeye götürüyor. | Güvenli teknik ret, sahibine bildirim ve düzeltilmiş sürümün yeniden okutulması için açık yol belirleyin. Hatalı dosyayı geçmiş saymayın. |
| **B5. Son teslimin sonuç şartı belirsiz.** S49, 67 | Çalışan son parçanın sonucu henüz `stands` olamaz. `desk_read.sql:149–157` hem çalışmanın hem parçanın `done` olmasını arıyor. | Talep öncesinde aynı çalışmanın değiştirilmemiş sonuç kaydını, transaction içinde tamamlandıktan sonra gerçek yürürlüğünü doğrulayın. |
| **B6. Genel uygunluk şartı zararsız denemeyi de kapatıyor.** S22, 54, 58–59 | `probe` müşteri, dosya ve tarama taşımıyor. S59 herkese §4’ü uygularsa otomatik kuyruğa giren deneme yürütülemiyor. | Ortak uygunluk koşullarını ve yalnız teslimde aranan şartları ayırın. Denemeyi kuyruğa girişten yürütülebilirliğe kadar sınayın. |
| **B7. Bazı testler yanlış nedenle geçebilir.** S83–97 | Yetkisiz bir parçanın `probe` adıyla teslim istemesi zaten reddedilir. Bu, sınıflandırmanın doğru olduğunu kanıtlamaz. Benzer biçimde yabancı girişte yetki reddi `run.not_yours` kontrolünü kanıtlamaz. `fn_run_may_act.sql:40–50`, 21/SPEC 406. | Her olumsuz vakanın tek farkla çalışan olumlu karşılığını kurun. Geçerli hesap sahibi `probe` etiketiyle dosya verdiğinde sizin izninize düşmeli. İzinleri, ret nedenini ve kalıcı yan etkileri ayrı doğrulayın. |

## 4. C — Önceden mevcut bulgu

**C1. Yabancı çalışmanın kilidini bekleyen `run_end`.** S65 ile ilişkili.

`run_end.sql:27–37` çalışmanın başka servise ait olduğunu iş ve çalışma kilitlerini aldıktan sonra inceliyor. Başka servisin kilitlediği bir işte gereksiz bekleme oluşabilir.

Bu durum 22/SPEC 598–599 ve BUILD 948’de zaten kayıtlı. `run_end` bu parçada açılırsa ilk kilitsiz okumada sahiplik kontrolü eklenmeli. Aksi durumda mevcut sorumluluğunda kalabilir.

## 5. Başarılı ve kesintili yollar

| Senaryo | Statik inceleme sonucu |
|---|---|
| **İlk örnek** | Üç tasarım → sizin seçiminiz → seçimi taşıyan üretim → bağımsız kontrol → teslim taraması → sahibin sürümü bağlaması → izin → tek kuyruk kaydı → doğrulanmış makbuz → müşterinin olumlu cevabı → kapanış. Sürümü bağlayan adım açıkça sağlanırsa yol kurulabiliyor. |
| **Sizin reddiniz** | Karar saklanıyor, kuyruk oluşmuyor, iş düzeltmeye dönebiliyor. |
| **Müşterinin reddi ve revizyon** | Aynı işte devam ilkesi doğru. A2 ve A3 çözülmeden tam yol güvenilir değil. |
| **Ayrı son teslim** | Yeniden izin istenmesi doğru. Önceki kontrol zinciri ve ret sonrası hazırlık engelleri mevcut. |
| **Eski çalışan** | Aynı işlemin kayıp cevabını geri alabilmesi, yeni işlemde `fn_run_may_act` kontrolüne girmesi mevcut sözleşmelerle uyumlu. |
| **Yarışan kararlar** | İş kilidi, tekrar kimlik kontrolü, tek karar anahtarı ve aynı işlemde kuyruk kaydı doğru tasarlanmış. |
| **Değişip geri gelen kanıt** | Talep sonrasında olay sırası ve adres nesli doğru yaklaşım. Talep öncesindeki boşluk A8’de. |
| **Gönderim kesintisi** | Otomatik tekrar yasağı doğru. Belirsizliğin kayıt ve çözüm yolu A7’de açık kalıyor. |

## 6. Plan uyumu ve gereksiz karmaşıklık

Değişmez talep, ayrı karar, tek kuyruk kaydı, `artifacts_exact_key`, ücretlendirilmeden duraklatılan çalışma ve korumalı masa cevabı planla uyumlu tercihler.

İki noktayı sadeleştirmek mümkün.

- S50’de işte sonradan açılan **her** parçanın izni düşürmesi, teslimle ilgisiz bir çalışmanın da yeniden izin gerektirmesine yol açıyor. İlgili kanıtları etkileyen değişiklikler açıkça ayrılmalı.
- S58’de başka hiçbir çalışmanın açık olmaması şartı güvenli fakat geniş. Deneme için korunabilir. Holding genelinde paralel çalışmayı sınırlayan kalıcı bir kurala dönüşmemeli.

16 MiB ve 200.000 karakter sınırları deneme tercihi olarak değerlendirilebilir. Gerçek site paketleri için yeterlilikleri henüz bilinmiyor.

## 7. İnceleme kapsamı ve doğrulama sınırı

**Tamamı okundu**

- Kör sözleşmenin 110 satırı.
- PLAN’ın belirtilen D, F, H, N.3, N.5, N.8, N.9 bölümleri ile aşama 1–2.
- BUILD §§1, 3, 6’daki belirtilen parçalar ve §11’in 27’ye verdiği görevler.
- WISHES §§8–9, 12.
- İlgili iş ve parça geçişleri, yetki, tarama, müşteri onayı, çalışma sonlandırma ve sürüm değerlendirme fonksiyonları.

**Aranarak ve ilgili bölümleri okunarak incelendi**

- 19–26. parçaların `SPEC.md` devirleri.
- `db/schema` içindeki 0022’ye kadar gerekli tablolar, anahtarlar, tetikleyiciler ve mevcut yetki kayıtları.
- Diğer ilgili `db/functions` fonksiyonları ve `foundation/contracts/the-chain.md` hükümleri.

**⚠ Çalışma zamanında doğrulanmadı:** Gerçek SQL davranışı, kilit yarışları, performans, yükseltme, dosya tarama maliyeti, alıcı sayımı ve süreç kesintileri. Bunlar henüz ölçülmemiş konular. Yukarıdaki sözleşme kusurlarından ayrı tutuldu.

Talimatınız gereği test, tezgâh, ağ, başka ajan veya dosya yazımı kullanılmadı.

**Sonuç:** Önce A ve B bulguları sözleşmede düzeltilmeli. Özellikle ilk örnekten müşteri reddine, revizyona ve ayrı son teslime kadar tek bir kesintisiz senaryo mevcut veritabanı kurallarıyla kurulabilmeli. Ardından bağımsız test yazımına geçilmeli.