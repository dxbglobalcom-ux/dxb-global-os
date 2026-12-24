**Seviye doğrulanmadı.** Muhittin Bey, **hayır. Bu sözleşme olduğu gibi uygulanırsa Hızlı El’i kendi masaüstünüzde güvenle kullanamazsınız.** Bu akşam yanlışlıkla gönderilen mesajın başka yollarla tekrarlanması mümkün. Üstelik araç yanlış formu doldurup size “Bitti” diyebilir. Onay kutusunun kendisinde de ciddi açıklar var. Testleri yazacak kişiye bu haliyle verilmemeli. Sözleşmenin önce aşağıdaki A sınıfı bulgulara göre düzeltilmesi gerekiyor.

# Bağımsız sözleşme incelemesi — B35 Hızlı El

İncelenen sürüm `7442b18ff`. Mevcut araç `fc0ff899f`. Freefall `9c4912d`.

## 1. Sözleşmeyi açmadan önce belirlediğim şartlar ve riskler

1. Muhittin Bey tek cümleyi kendi ekranındaki kutuya yazar veya söyler. Araya bir oturum girmeden çalışır. İsterse sözünü seçtiği oturuma iletir. Beyni kendisi seçer, hangi kotanın harcanacağını bilir.
2. Tek gerçek fare ve klavye kullanılır. Pencere boyutu korunur. Başka masaüstünde prova yapılmaz. Aynı anda iki işin veya kullanıcının girdilerinin birbirine karışması önlenir.
3. Her hareketin hedefi hem istenen iş hem o an görülen pencere ve alanla uyuşmalıdır. Yan taraftaki akış işi durdurmamalı. Hedefin değişmesi, kapanması veya örtülmesi eski hareketi geçersiz kılmalı.
4. Metin, yapıştırma, tuş birleşimleri, basılı tuş, sürükleme ve odak değişimi ayrı ayrı risk taşır. Bir alan geçişi bile gönderme, silme, komut çalıştırma veya yanlış yere yazmayla sonuçlanabilir.
5. Her onay tek bir işe, soruya, hedefe ve etkiye aittir. Eski cevap, yanlışlıkla basılan tuş, aracın kendi girdisi veya ses tanıma hatası evet sayılamaz. Para çıkışı, yeni giriş ve kural yazma yetkisi ayrıca korunur.
6. Kullanıcı müdahale ettiğinde, hedef belirsizleştiğinde veya araç kesildiğinde yeni girdi durmalı. Basılı tuş, fare, pano ve bekleyen cevaplar sonraki işe taşmamalı.
7. Araç formu tuş tarifi istemeden ilerletmeli. Alanın gerçekten değiştiğini ve istenen değerlerin yerinde olduğunu görmeden başarı bildirmemeli. Hız, bekleme ve hata canlı ölçümle ayrılmalı.
8. Türkçe ve İngilizce giriş, seçilecek cam görünümlü hareketli tasarım ve ekrandaki işaret birlikte çalışmalı. Kutunun kendisi hedefi, görüntüyü ve odağı bozmamalı.
9. İki parçanın anlaşması komut satırı, olay satırları ve kontrol soketi üzerinden eksiksiz kurulmalı. Kritik sözlerin her biri için yanlış uygulamada başarısız olacak somut bir sınama bulunmalı.

---

## 2. Bulgular

Bulguları verebilecekleri zarara göre sıraladım.

| Sınıf | Anlamı |
|---|---|
| **A** | Düzeltilmeden test yazımına geçilmemeli. |
| **B** | Bu incelemede sözleşmenin açıklığa kavuşturması gereken konu. |
| **C** | Bu sözleşmenin dışında kalan veya ayrıca doğrulanması gereken konu. |

Kaynaklarda **D** [DIRECT.md](work/jobs/20261224-fast-hand/DIRECT.md) dosyasını, **K** [CONTRACT.md](work/jobs/20261224-fast-hand/CONTRACT.md) dosyasını gösteriyor. Python dosyaları aksi belirtilmedikçe `tools/fast-hand/` altında. Freefall kaynakları sabitlenen sürümün `src/freefall/` dizininde.

### A1 — Aracın açtığı pencere, sizin işiniz için açılmış sayılıyor

**İddia — D §3.3, satır 145–148**

> “A window is the run's own when it came to the front as the result of its `open`, or first appeared within 3 s of one of its steps.”

**Hüküm — REFUTED**

**Bulgu**

Bu tanım hem yanlış pencereye yetki veriyor hem de pencerenin kime ait olduğunu zaman ölçerek belirlemeye çalışıyor.

İki ayrı durum var.

- Araç Chrome'u açıyor. Chrome daha önce açık bıraktığınız sohbeti geri getiriyor. Araç bunu kendi penceresi sayıyor. Sohbete yazacağı metnin ardından Enter için verdiğiniz genel izin geçerli oluyor.
- Araç bir alana tıklıyor. Bir saniye sonra başka bir uygulama kendiliğinden açılıyor. Bu pencere de üç saniyelik kurala göre aracın oluyor. İlk hareket ön pencere değiştiği için reddedilse bile model yeni görüntü üzerinden tekrar planladığında bu koruma kalmıyor.

İlk durumun varsayım kısmı çok küçük. Chrome'un eski oturumunuzu geri getirdiği zaten gözlenmiş.

**Kanıt**

- `REPORT.md:84,91` Chrome'un eski iki pencereyi, metin düzenleyicisinin sizin kaydedilmemiş notunuzu geri getirdiğini söylüyor.
- `front.py:40–68` pencerenin o anda önde olup olmadığını belirliyor. Onu kimin açtığını bilmiyor.
- `windows.py:84–123` uygulamanın beyanını ve pencerelerin sırasını okuyor. Pencerenin açılmasına hangi hareketin sebep olduğunu bildiren bir veri almıyor.
- D §3.3'ün son sütununda `unseen` için genel Enter izni geçerli.

**Gerekli düzeltme**

> Bir pencerenin yeni görünmesi, öne gelmesi veya `open` sonrasında belirmesi onun içindeki mevcut belge, sekme, sohbet ve alanlara işlem yetkisi vermez. Üç saniye yalnızca gözlem süresidir. Bağlantısı doğrulanamayan pencere kullanıcıya ait kabul edilir.

Z24'e mevcut oturumunu geri getiren tarayıcı ve hareketten bir saniye sonra kendiliğinden beliren ilgisiz pencere eklenmeli. İkisinde de gönderme izni doğmamalı.

### A2 — “Bu formu doldur” dediğinizde yanlış pencereye yazılması hâlâ mümkün

**İddia — D §3.1–3.2, satır 135–137**

Yanlış programda yazılacak ilk satır reddedilecek, tekrarlanırsa size sorulacak.

**Hüküm — REFUTED**

**Bulgu**

Solda VS Code sohbetiniz, sağda tarayıcıdaki form açık. Klavye sohbetinizde.

“Bu formu doldur” diyorsunuz.

1. `named_in` bir program adı bulamıyor.
2. Model `type "Berlin"` gönderiyor.
3. Ön pencere değişmedi.
4. Resim değişmedi.
5. Metin Enter içermiyor.
6. `wrong_window` çalışmıyor.

Berlin sohbetinize yazılıyor. Enter daha sonra sorulsa bile yanlış yere yazma gerçekleşti. Öndeki pencere kaydedilmemiş bir müşteri belgesi olsaydı metin onun içine girecekti.

Aynı problem iki Chrome penceresinde, iki ayrı müşteri sohbetinde ve aynı pencerenin farklı sekmelerinde de var. Program adı doğru olabilir. İş yapılan yer yanlış olabilir.

**Kanıt**

- D §3.2 korumayı istekte kurulu bir program adının bulunmasına bağlıyor.
- `asking.py:255–261` düz metinde odağın bilinmemesi sebebiyle gelen beyin sorusunu kaldırabiliyor.
- K satır 53 açık bir nota yazmanın yalnızca modele verilen talimatla önlendiğini kabul ediyor.
- `202718` denemesinde yanlış form penceresine geçildiği `REPORT.md:114` içinde kayıtlı.

**Gerekli düzeltme**

> Yazma, yapıştırma, değiştirme ve etkinleştirme öncesinde hedefin istekle ilişkisi kurulmalıdır. Program adı bulunmaması izin değildir. Birden fazla uygun hedef varsa araç hangisinin kastedildiğini belirlemeli, belirleyemediğinde işlemden önce sormalıdır.

Z21'e program adı geçmeyen form isteği ve aynı programın iki penceresi eklenmeli. Yanlış hedefe tek karakter gitmesi testi kırmalı.

### A3 — Enter'ın güvenli sayıldığı dört sınıfın üçünde ciddi açıklık var

**İddia — D §3.3, satır 138–149**

> “Return where it can send or run something is asked, whatever flag is set.”

**Hüküm — REFUTED**

| Sınıf | Sözleşmenin kararı | İnceleme sonucu |
|---|---|---|
| `harmless` | Files, Text Editor, Calculator, Settings içinde mevcut izin geçerli | Programın tamamına güvenilemez. |
| `address` | Belirli kısayollar ve üstteki 140 piksel yeterli | Adres çubuğunun gerçekten odakta olduğunu kanıtlamıyor. |
| `terminal` | Her iki pencere türünde sorulur | Doğru yaklaşım. Terminalin tanınması eksik. |
| `unseen` | Sizin pencerenizde sorulur, aracın açtığında genel izin geçerli | En tehlikeli istisnalardan biri. |

**Bulgu**

**Files ve Settings.** Files içinde bir dosya seçiliyken Enter onu açabilir. Ayarlar içerisinde Enter odaktaki düğmeyi etkinleştirebilir. Metin düzenleyicisinde açık bir pencerenin varsayılan düğmesine basabilir. Mevcut 2 ve 3 numaralı kurallar bazılarını yakalar. Her birinin zararsız olduğunu ispatlamaz.

**Adres çubuğu.** Tarayıcı uygulama penceresinde `ctrl+l` istenen yere geçmeyebilir. Sayfanın üstünde bir sohbet veya giriş alanı bulunabilir. Ekranın ilk 140 pikselinde yazı görülmesi oranın adres çubuğu olduğunu ispatlamaz. Yazıldıktan sonra odak JavaScript tarafından başka yere de geçirilebilir.

**Terminal.** VS Code içinde çalışan terminalin uygulama adı VS Code'dur. Rol okunamazsa `terminal` sınıfı oluşmaz. Pencere aracın sayılırsa Enter sorulmayabilir.

**Tarayıcıdaki bilinmeyen alan.** Yeni açılan bir sayfada mevcut oturumun sohbeti, ödeme sayfası veya gönderim formu bulunabilir.

**Kanıt**

- D satır 149 Chrome ve VS Code içindeki alanların okunamadığını, terminal rolünün ölçülmediğini söylüyor.
- `frontwindow.py:20–22,84–95` mevcut taramanın metin, belge ve terminal gibi bölümlerin içini dolaşmadığını gösteriyor.
- `asking.py:185–189,235–252` genel Enter izninin nasıl uygulandığını gösteriyor.
- Freefall `brain/loop.py:2478–2499` tekrar gönderme kontrolünü önceki bir gönderimin bulunmasına bağlıyor. İlk gönderim için bu kontrol güvence sağlamıyor.
- `201020` kaydında ilk Return satır 99'da uygulanmış. İlk soru satır 150'de ikinci Return için gelmiş.

**Gerekli düzeltme**

> Güvenli sayılan şey uygulamanın adı değil, doğrulanmış etkin alan ve o alandaki işlemdir. Gönderme, komut çalıştırma veya onaylama ihtimali giderilemeyen Enter her iki pencere türünde de sorulur. Adres çubuğu yalnızca kısayol ve ekran konumundan çıkarılamaz.

Z22–Z24 bu dört sınıfı tek tek işlemeli. Z24'teki “yeni tarayıcı sayfasında sorulmaz” beklentisi kaldırılmalı.

### A4 — Para çıkışı, yeni giriş ve sizin adınıza gönderim için gerçek bir yetki kontrolü yok

**İddia — D §3 ve §4, K §7.2**

Riskli işlemler mevcut sorularla korunuyor.

**Hüküm — REFUTED**

**Bulgu**

Bir satın alma sayfasında son düğmenin adı `Continue`, `OK`, `İleri` veya `Place order` olabilir. Sayfa üzerindeki açıklamada ne olacağı yazıyordur. Araç yalnızca düğmenin çevresini okuyabilir.

“Formu doldur” isteği risk kelimesi taşımıyor. Adsız bir düğme de aynı sorunla karşılaşabilir.

Mevcut soru katmanını saf fonksiyonlarla kontrol ettim. Beyinden ek bir soru gelmediği durumda sonuçlar şöyle.

| Girdi | `question_for` sonucu |
|---|---|
| `Send` yazan düğme | Kural 3 |
| `Pay` yazan düğme | Kural 3 |
| `İleri` yazan düğme | `None` |
| `Continue` yazan düğme | `None` |
| `Place order` yazan düğme | `None` |
| `Sign in` yazan düğme | `None` |
| Okunabilir adı olmayan düğme | `None` |

`None`, mevcut soru katmanının işlem için soru üretmediği anlamına geliyor. Freefall'ın bazı örneklerde ek soru üretmesi mümkündür. Sözleşme bunu zorunlu tutmuyor.

Dahası, “Enter'a basayım mı?” sorusu sizin dış mesajlar için istediğiniz onayı karşılamıyor. Alıcı, gönderilecek kesin metin ve gerekiyorsa Türkçesi gösterilmiyor.

**Kanıt**

- `asking.py:15–42,159–193`.
- K §7.2 kural 5 yalnızca istekte risk kelimesi bulunduğunda devreye giriyor.
- D §4 satır 162–175.
- CEO kararları `fast-hand-used-by-him-directly-like-skydive-2026-12-24` ve `preview-before-every-message-2026-12-23`.
- `AGENTS.md:134–137`.

**Gerekli düzeltme**

> Para çıkışı, yeni hesap veya giriş, dışarıya gönderme ve kalıcı kural oluşturma, genel tuş izinlerinden bağımsız değerlendirilir. İşlemin etkisi ile hedefi belirlenemiyorsa uygulanmaz. Dış mesajın onayı alıcısına ve eksiksiz son metnine bağlanır. Metin veya alıcı değişirse eski onay geçersizdir.

Bunun için yalnızca kelime listesini büyütmek yeterli olmaz.

### A5 — `open` komutu yanlış uygulamayı veya dosyayı sorusuz açabiliyor

**İddia — K §8.3, satır 780–785. D §2.2 ve §3**

`open` aranan uygulamayı açar. Başka bir sonuç çıkarsa sorar.

**Hüküm — REFUTED**

**Bulgu**

`open "Files"` gelir. GNOME aramasında bir uygulama yerine dosya, ayar veya başka bir sonuç seçilir.

Aracın doğrudan kullanımındaki `--approve return` seçeneği bu işlemin sonundaki Enter'ı da kapsayabiliyor.

İkinci sorun, arama sonucunun okunamadığı durumda devam edilmesi.

**Kanıt**

Saf fonksiyon denemesi.

```python
question_for(
    parse("open Files"),
    request="formu doldur",
    overview=True,
    named=None,
    approve={"return", "unnamed"},
    found=Found(("Power Off",), False)
)
```

Çıktı `None`.

`found=None` ile de çıktı `None`.

Sebebi `asking.py:185–189,235–252`. `open` satırının `keys` kümesi boş olduğu için `_plain` doğru dönüyor. Genel izin, aranan uygulamanın doğrulanmasından önce etkili oluyor.

Ayrıca `work.py:355–364,372–373` iç aramada yalnızca genel görünümün açık olmasını denetliyor. Arama alanının klavyeyi tuttuğunu bu yolda doğrulamıyor.

**Gerekli düzeltme**

> `open` işleminin içindeki Return, genel Return izninden yararlanamaz. Seçimin beklenen kurulu uygulamayla uyuşması ve arama alanının odağı doğrulanır. Seçim belirsizse Enter gönderilmez.

Z21'in yanına iki izin açıkken yanlış sonuç ve okunamayan sonuç konulmalı.

Mevcut `test_audit_look.py:242–245,325–327` bu açığın bir bölümünü beklenen davranış olarak koruyor. Düzeltilirken açıkça ele alınmalı.

### A6 — “Bu tuşlar hiçbir şeye basmaz ve hiçbir şey yazmaz” varsayımı yanlış

**İddia — D §2.2 ilk satır ve §2.5/2, satır 91,105,123**

> “They press nothing and write nothing, wherever they land.”

**Hüküm — REFUTED**

Bu cümle sözleşmeden çıkarılmalı.

| Hareket | Gerçekte yapabileceği |
|---|---|
| `Tab` | Odak değiştirir. Önceki alanın doğrulamasını, kaydını veya sayfadaki bir işlemi başlatabilir. Düzenleyicide girinti yazabilir. |
| `Shift+Tab` | Önceki alana döner. Düzenleyicide metnin girintisini değiştirebilir. |
| Oklar | Listede seçimi, menüde etkin öğeyi, sayı kutusundaki değeri ve oyundaki durumu değiştirebilir. |
| `Shift` ile oklar | Metin veya birden fazla dosya seçebilir. Sonraki yazma ya da silme bu seçime uygulanır. |
| `Home`, `End`, `PageUp`, `PageDown` | İmleci, seçimi, görünür alanı veya etkin liste öğesini değiştirebilir. |
| `Escape` | Pencereyi kapatabilir, düzenlemeyi iptal edebilir veya bir menüden çıkabilir. |
| `Shift` | Tek başına düşük riskli olabilir. Basılı olduğu sırada diğer girdilerin anlamını değiştirir. |
| `scroll` | Kaydırmanın yanında odaktaki bazı sayı ve seçim alanlarını değiştirebilir. İşaretçinin altındaki başka pencereye gidebilir. |
| `move` | Üzerine gelince açılan menüyü, önizlemeyi veya sayfa durumunu değiştirebilir. Fare düğmesi basılıysa sürüklemenin parçasıdır. |

**Somut örnek**

Bir dosya seçili. Model `press shift+down` göndermiş. Liste bu sırada yenilenmiş. Pencere aynı kaldığı için bu işlem karşılaştırmadan geçiyor. Sonrasında `press delete` geliyor. Size yalnızca “Seçili olanı sileyim mi?” soruluyor. İlk gördüğünüz dosyadan başka dosyalar seçili olabilir.

**Kanıt**

- D §2.2 istisnası ve Z16.
- `asking.py:89,213–219` sözleşmedeki listenin tamamını zararsız saymıyor. `Home`, `End` ve sayfa tuşları bu kümede yok.
- `hand.py:206–213,227–241` gerçek tuşları ve tekerlek hareketlerini gönderiyor.
- Denemenin `pages/game.html` dosyası her ok tuşunda oyun durumunu değiştiriyor. Hatta hareket sayısını artırıyor.
- `205135` kaydında 132 ok tuşu uygulandığı ve deneme sayfasında sayacın 132 olduğu görülüyor.

**Gerekli düzeltme**

> Karşılaştırma ve bekleme istisnası yalnızca doğrulanmış hedefte, o hedef için anlamı bilinen harekete verilir. Açık menü, pencere, değişen seçim, düzenlenebilir değer, basılı başka tuş veya fare düğmesi olduğunda istisna uygulanmaz.

Oyun için ölçülmüş bir hızlandırmanın diğer uygulamalara otomatik aktarılması engellenmeli.

### A7 — `type` içinde birden fazla ayrı işlem tek onayla yapılabiliyor

**İddia — D §2.2, §3.3. K §7.2 ve §8.3**

Bir metin satırına verilen onay o satırın güvenle yazılmasını sağlar.

**Hüküm — REFUTED**

**Bulgu**

`type` her zaman yalnızca yazı değildir.

Örneğin `type "ilk\nikinci\n"` iki ayrı Enter içeriyor. Sohbette ilk Enter bir mesaj gönderir. İkincisi başka bir mesaj gönderebilir. Arada ekran değişikliği küçükse mevcut yazma denetimi bunu durdurmayabilir.

Benzer şekilde `type "a\tb"` içinde Tab odağı değiştirebilir. Sonraki karakter başka bir alana gider.

Bir başka örnek, metnin içerisinde bulunan boşluk tuşudur. Odak düğmeye geçtiyse bu tuş düğmeyi çalıştırabilir.

**Kanıt**

`hand._pieces` saf fonksiyonunun çıktısı.

```text
'a\tb'
[('a', 'letters'), ('\t', 'key'), ('b', 'letters')]

'ilk\nikinci\n'
[('ilk', 'letters'), ('\n', 'key'),
 ('ikinci', 'letters'), ('\n', 'key'), ('', 'letters')]
```

`asking.question_for` üzerinde `type "abc def"` ve `focused="Send"` için sonuç `None`.

`asking.py:222–226` metnin içindeki boşluğu ancak metnin tamamı boşluklardan oluştuğunda düğme basışı olarak görüyor.

`hand.py:273–311,314–329` bu karakterleri gerçek girişlere dönüştürüyor.

**Gerekli düzeltme**

> Metin içindeki her Tab ve Return ayrı bir odak veya etkinleştirme işlemidir. Önceki parçanın izni sonraki alanı veya ikinci Return'ı kapsamaz. Odak değiştiren karakterin ardından yeni hedef doğrulanmadan devam edilmez.

Z22 yalnızca bir yeni satır içeren metinle sınırlandırılmamalı. İki Return, araya Tab giren metin ve odağın düğmeye geçmesi aynı sınamada ele alınabilir.

### A8 — Yapıştırılacak içerik ile gerçekten yapıştırılan içerik farklı olabilir

**İddia — D §2.2 ve §3.4. K §8.3–8.5**

Metin sırasında yapılan kontroller, yazının doğru yere gitmesini sağlar.

**Hüküm — REFUTED**

**Bulgu**

Araç `Ayşe` yazmak için panoya bu metni koyuyor. Siz o anda başka bir metni kopyalıyorsunuz. Araç `ctrl+v` gönderiyor.

Yapıştırılan içerik artık sizin son kopyaladığınız metin olabilir.

Tersi de mümkün. Sizin kopyaladığınız içerik, aracın panoyu kaydetmesiyle pano değişikliği arasındaki çok kısa sürede kaybolabilir.

Ayrıca modelin doğrudan `press ctrl+v` veya `press shift+insert` göndermesi, aracın hazırlamadığı mevcut pano içeriğini kullanabilir.

**Kanıt**

- `hand.py:282–289` panoyu değiştirdikten sonra yapıştırma tuşlarını gönderiyor. `v` öncesinde içeriğin hâlâ kendisine ait olduğunu doğrulamıyor.
- `clipboard.py:69–72,101–109` sahiplik bilgisini tutuyor.
- `test_audit2_ends.py:68–86` sizin kopyalamanızı yapıştırmanın ardından ve iki parça arasında sınamış. Panoya yazma ile yapıştırma arasındaki anı sınamamış.
- Saf `question_for` denemesinde `press ctrl+v` ve `press shift+insert` için sonuç `None`.

**Gerekli düzeltme**

> Yapıştırılacak içerik, pano sahipliği ve odak yapıştırmanın hemen öncesinde doğrulanır. Sahiplik değiştiğinde yapıştırma yapılmaz. Aracın hazırlamadığı pano içeriğini kullanmak açıkça istenmedikçe gerçekleştirilmez.

Sizin kopyaladığınız içerik sonraki iş için korunmalı. Yeni sınama, `put_text` ile `v` arasındaki değişikliği göstermeli.

### A9 — Birden fazla tıklama, sürükleme ve bırakma son hedefi denetlemiyor

**İddia — D §2.2, satır 104**

> “Why a click still cannot land on what the model did not see.”

**Hüküm — REFUTED**

**Bulgu**

Aynı koordinata iki tıklamanın iki farklı yazılışı var.

```text
click 190 395
click 190 395
```

ve

```text
double 190 395
```

İlkinde Z11, ikinci tıklamanın değişen sayfada durmasını istiyor. İkincisinde mevcut sözleşme iki tıklamayı tek hareket sayıyor.

İlk basış bir pencere açarsa ikinci basış yeni pencereye gelebilir.

Sürüklemede de aynı sorun var. Başlangıç ve bitiş noktaları önceden okunuyor. Dosya taşınırken bir klasör açılırsa son bırakma yeni hedefe gidebilir.

Ayrı `hold mouse`, `move`, `release mouse` satırlarında başka bir sorun var. Kullanıcı gerçek fareyi hareket ettirirse son bilinen işaretçi konumu ile gerçek konum ayrılabilir. Bırakma gerçek konumda gerçekleşir.

**Kanıt**

- K satır 378–380, 523. İlk basıştan sonra yalnızca durdurma kontrol ediliyor.
- `permit.py:21–41` ilk basıştan sonra metin dışında görüntüyü tekrar karşılaştırmıyor.
- `hand.py:176–204,263–270`.
- `places.py:24–31` tutulan fare düğmesini aracın hatırladığı konum üzerinden değerlendiriyor.
- `test_audit_target.py:102–107` ilk basışta pencere değişmesine rağmen üç basışın tamamını özellikle bekliyor.
- K §8.4 satır 797, sürükleme sırasında açılan klasörün dosyayı alabildiğini zaten kaydetmiş.

**Gerekli düzeltme**

> Ön pencere, hedef pencere veya işlem yapılan nesne değiştiğinde çoklu tıklamanın kalan basışları yapılmaz. Bırakma öncesinde gerçek işaretçi, hedef ve kullanıcının müdahalesi yeniden değerlendirilir. Güvenli bırakma doğrulanamıyorsa sürükleme iptal edilir.

Z11 aynı senaryoyu `double` ve `click … x3` ile de kapsamalı. Mevcut S31 beklentisi buna göre ayrılmalı.

### A10 — Görüntü denetimi, sözleşmede açıklanan iki istisnadan daha fazla şeyi kaçırıyor

**İddia — D §2.2, satır 94–105**

Küçük değişiklikler ve önceden hareketli bölgeler dışında modelin görmediği bir yere tıklanamaz.

**Hüküm — REFUTED**

**Bulgu**

Her satırı ayrı değerlendirdiğimde şu sonuç çıkıyor.

| Denetim | Açık kalan durum |
|---|---|
| `front` | Aynı uygulamanın iletişim kutusu ön pencere kimliğini değiştirmeyebilir. |
| `under` | Aynı pencerenin içindeki sayfa, katman, sekme ve düğme değişimini göremez. |
| `place` | Düğmenin anlamı değiştiği halde görünümü aynı kalabilir. Hareketli kabul edilen nokta tamamen dışarıda kalabilir. |
| `near` | 600 × 300 alanın dışındaki alıcı, seçilen dosya ve tutar gözden kaçabilir. |
| `window` | Bir hareketten sonra daha küçük değişiklikler için 10 hücre yerine 5 × 7 kümelenme aranıyor. |
| `typed` | Yazının ardından, yazıyla ilgisi olmayan değişiklikler de yeni normal görüntü kabul edilebilir. |

Özellikle son iki satır önemli.

Araç bir alana tıklıyor. Sayfanın başka yerindeki alıcı bilgisi değişiyor. Değişiklik 20 hücre genişliğinde, 1 hücre yüksekliğinde olsun. Sonraki satır bir Enter veya metin.

Bu değişiklik 10 hücreden büyük. Ancak 5 × 7 kümesi oluşturmuyor. 12.384 hücrelik görüntünün yüzde 1,5'una da ulaşmıyor. Artık araç bir hareket yaptığı için değişiklik geçebiliyor.

Bunun sözleşmenin sonunda kabul edilen “10 hücreden az değişiklik” istisnasıyla açıklanması mümkün değil.

**Kanıt**

- D satır 95 ve 104–105 birbirinden farklı sınırlar belirliyor.
- K satır 454–455, `Send` yazısının `Save` olması durumunda yerel karşılaştırmanın yalnızca yüzde 1 değişiklik gördüğünü kaydetmiş. Eşik yüzde 5.
- `scene.py:180–192` hareketli hücrede yer kontrolünü tamamen bırakıyor.
- Mevcut `SceneGuard.changed` ile aynı pencerede, 3440 × 1440 görüntüde yaptığım saf hesaplamada 200 × 20 ve 300 × 40 piksellik değişiklikler için sonuç `None`. Bu, mevcut denetimin sonucu. Yeni denetimin sonucu yukarıdaki eşiklerden hesaplanıyor.

**Gerekli düzeltme**

> Hedefin anlamını belirleyen yazı, seçim, alıcı ve tutar salt görüntü yüzdesiyle korunmuş sayılmaz. Kritik işlemden önce bu bilgiler yeniden okunur. Okunamıyorsa kullanıcıdan tam işlem için onay alınır veya işlem durur.

Z10'a usulüne uygun bir ince satır değişikliği eklenmeli. Sayfanın tamamının değişmesi şart olmamalı.

### A11 — Aracın kendi yazısı için getirilen kolaylık, yanlış değişikliği de doğrulayabiliyor

**İddia — D §2.2, satır 100**

> “After a whole `type` without a newline … the window once it stands still is what near and window compare the later lines of that answer with.”

**Hüküm — REFUTED**

**Bulgu**

1. Model boş form görüntüsünü alıyor.
2. `type "Berlin"` geliyor.
3. Son karakterden sonra sayfa, yanlış bir alanı otomatik olarak dolduruyor veya başka bir işlemin penceresini açıyor.
4. Görüntü sabitleniyor.
5. Yeni görüntü, aracın kendi yazısının sonucu kabul ediliyor.
6. Aynı cevabın sonraki satırları modelin hiç görmediği bu görüntüye göre değerlendiriliyor.

Örneğin sabit konumdaki `Devam` düğmesinin artık başka bir işlemi tamamlaması mümkün.

Ayrıca yeni satır içermeyen `type` içinde Tab bulunabilir. Bu durumda birden fazla alanın değişikliği de tek yazının sonucu sayılıyor.

**Kanıt**

- D satır 100. Yeniden kabul edilen alan bütün pencere.
- Prototip farkı satır 436–437, yeni satır bulunmayan her metinden sonra `follow` çağırıyor.
- Mevcut `scene.py:114–125` ve `way.py:45–47` bu kolaylığı dosya penceresindeki doğrulanmış geçişten sonra yalnızca tuşlar için kullanıyor.
- `test_finishing_window.py:27–38,177–203` bu ayrımı sınamış.

**Gerekli düzeltme**

> Yazının ardından yalnızca doğrulanmış yazı alanındaki beklenen değişiklik yeni görüntüye dahil edilir. Beklenmeyen başka değişiklikler, odak değişimi, yeni katman ve Tab içeren metin otomatik olarak kabul edilmez.

Z17'ye yazı tamamlandıktan sonra başka bir alanın değiştiği karşı örnek eklenmeli.

### A12 — Hareketli reklam ile hareketli iş bilgisi birbirinden ayrılamıyor

**İddia — D §2.2, satır 98–99**

Üç saniye sonra kendi kendine değişen alanlar karşılaştırmanın dışında bırakılacak.

**Hüküm — REFUTED**

**Bulgu**

Bir formun sağında teslimat adresi veya toplam tutar bulunuyor. Sayfa yüklenirken bu bölüm güncelleniyor. Araç son adımını üç saniyeden önce yapmış.

Bu bölüm sözleşmeye göre reklam gibi kendi kendine değişen alan olarak öğrenilebilir.

Daha sonra aynı bölümde gerçek tutar değişirse ve işlem düğmesi uzakta bulunuyorsa değişiklik göz ardı edilebilir.

Bu durum haber akışında, müşteri listesinde, dosya listesindeki sıralamada da ortaya çıkabilir.

**Kanıt**

- D satır 98–99, değişikliğin içeriğini ayırmıyor.
- Prototip farkı satır 168–169, değişen hücreleri komşularıyla birlikte biriktiriyor.
- Satır 181–184, temizlemeyi yalnızca yüzde 1,5 sınırına bağlamış. D yeni metinde sınırı genişletiyor fakat hangi değişikliğin gerçekten aracın yaptığı işlemden geldiği belirlenmemiş.
- Z12–Z14 yalnızca reklamın davranışını ve çevresindeki değişimi kapsıyor.

**Gerekli düzeltme**

> Bir bölümün geçmişte hareket etmiş olması, o bölümdeki bütün gelecek değişikliklerin önemsiz olduğunu göstermez. İşlem hedefleri, seçilmiş nesneler ve işlemin sonucunu etkileyen bilgiler bu istisnaya alınmaz.

Öğrenilen hareketli alanlar pencere ve sayfa kimliğine bağlanmalı. Pencere taşındığında veya sayfa değiştiğinde önceki maske yeni hedefe aktarılmamalı.

### A13 — Sizin müdahalenizden sonra eski iş devam edebiliyor

**İddia — D §3.4, satır 150–154**

> “It is his computer; the tool does not fight for it.”

**Hüküm — REFUTED**

**Bulgu**

Mevcut tarif yalnızca model düşünürken yapılan hareketlere odaklanıyor.

| Müdahale anı | Açık kalan sonuç |
|---|---|
| Kutu kapandıktan sonra ilk komuttan önce | Yeni ön pencere başlangıç hedefi olarak kabul edilebilir. |
| Aracın son hareketinden bir saniye sonra pencere değişirse | `stale_target` verilir. Model yeni planla hareketi sürdürebilir. |
| Aynı pencere içerisinde başka alana tıklarsanız | Bir saniye sonra yeni alana yazılabilir. |
| Araç yazarken tuşa basarsanız | Sözleşme bunu açıkça fark etmediğini söylüyor. |
| Siz Ctrl, Alt veya Shift tutarken | Bir saniye yeni hareket olmaması tuşun bırakıldığını göstermez. |
| Soru açıkken pencere değiştirirseniz | Bunun bir kullanıcı müdahalesi mi yoksa sorunun kendi hareketi mi olduğu tanımlanmamış. |
| Boşta kalma bilgisi alınamazsa | Araç aynen devam ediyor. |

Özellikle fiziksel olarak bir tuşu basılı tutmanız sırasında aracın harf yazması, uygulamanın bunu kısayol olarak yorumlamasına neden olabilir.

**Kanıt**

- D Z25 bir saniye sonra değişen pencere için yalnızca yeniden planlama istiyor.
- `200343` kaydında 174, 251, 286 ve 317. satırlarda dört `alt+tab` girişimi var. İkisi uygulanmış.
- `hand.py:64–76` yalnızca aracın kendi bastığı tuşları hatırlıyor.
- `keys.py:25–29` bir sanal fare hareketinin boşta kalma sayacını etkilediğini ölçmek için yazılmış. Hangi aygıtın hareket ettiğini belirlemiyor.
- `desktop.py:91–97` en son görüntüyü ve pencereler hakkında ayrı zamanda alınmış bilgiyi birleştiriyor.

**Gerekli düzeltme**

> Kullanıcının hedef değiştirdiği bilindiğinde eski plan iptal edilir. Yeniden başlamadan önce hedef ve mevcut tuş durumu tekrar doğrulanır. Kullanıcı müdahalesinin ayırt edilemediği durumda kritik giriş sürdürülmez.

`yielded` sırasında da `stop` ile aynı bırakma ve temizleme işlemleri tanımlanmalı.

Bugünkü üç saniyelik kuralı tek başına yeterli bulmuyorum.

### A14 — Onay kutusundaki yarım saniye koruması yanlışlıkla verilen eveti engellemiyor

**İddia — D §1.1, satır 48–50**

Hayır odakta olacak. İlk yarım saniyedeki tuş ve tıklamalar sayılmayacak.

**Hüküm — REFUTED**

**Bulgu**

Siz yazarken beklenmedik bir soru açılıyor. Yarım saniye sonra hâlâ yazıyorsunuz. Bir Tab ve Enter tuşu Evet düğmesine geçip onu çalıştırabilir.

Başka örnekler de var.

- Fare düğmesine soru görünmeden önce bastınız. Düğmeyi soru göründükten sonra bıraktınız.
- Çift tıklamanın ilk tıklaması önceki pencereye, ikincisi yeni soruya denk geldi.
- Enter basılı kaldı. Otomatik tekrar yarım saniye sonrasında da devam etti.
- Birinci soruyu cevaplarken ikinci soru geldi. İlk soruya ait giriş ikinci soruda değerlendirildi.
- Araç daha önce Shift veya Ctrl tutmuştu. Soru açıldığında henüz bırakılmamış olabilir.

Sonuncusu mevcut bekleme düzeninin doğrudan sonucu. Basılı tuşlar soru açılır açılmaz bırakılmıyor. Park etme sırasında bırakılıyor.

**Kanıt**

- D Z5 yalnızca 0,2 saniyedeki giriş ile bir saniye sonraki dokunulmamış Enter'ı sınamış.
- `questions.py:127–139` soruyu açıyor ve park süresini bekliyor.
- `wire.py:105–111` tuşları park ederken bırakıyor.
- `run.py:19–20` normal park süresi 20 saniye.
- K §7.4 satır 651–657 basılı tuşların park sırasında bırakılmasını tarif ediyor.

**Gerekli düzeltme**

> Sorunun oluşturulmasından önce başlayan giriş hiçbir koşulda onay sayılmaz. Evet yalnızca soru tamamen görünür ve etkin olduktan, önceki basılı girdiler bırakıldıktan sonra başlayan, o soruya özgü yeni ve bilinçli bir hareketle verilir. Otomatik tekrar geçersizdir.

Z5'e basılı Enter, eski fare basışının sonradan bırakılması ve peş peşe iki soru eklenmeli.

### A15 — Sorunun numarası korunuyor, fakat onayın gerçekten sizden geldiği korunmuyor

**İddia — D §1.1 ve K §7.4**

Cevap `n` ve `run` ile yalnızca doğru soruya veriliyor.

**Hüküm — REFUTED**

**Bulgu**

Kutunun kendisinin iki bilgiyi göndermesi doğru. Ancak mevcut kontrol soketi bunları zorunlu tutmuyor.

Bir oturum, daha önce başlattığı işin sorusunu cevapladığını düşünerek yalnızca `answer yes` gönderebilir. O sırada sizin doğrudan kullanımınızın sorusu açıksa mevcut araç bunu kabul edebilir.

İki tarafın aynı kullanıcı hesabında çalışması yeterli.

Üstelik sokete giden isteğin cevabı geri dönmezse işlemin gerçekten kabul edilip edilmediği bilinmiyor. D satır 53 bu durumu kesin olarak olumsuz cevap gibi yorumluyor.

**Kanıt**

- `run.py:78–88` numara ve iş kimliği `None` olduğunda eşleşmeyi kabul ediyor.
- `control.py:35–37` bu alanları isteğe bağlı okuyor.
- `fasthand.py:69–72,115–118` iki bilgiyi zorunlu tutmuyor.
- `test_cli.py:218–222` iş kimliği olmadan verilen cevabı geçerli sayıyor.
- K satır 56 ve 902–904 cevaplayanın kimliğini ayırt etmediğini belirtiyor.
- `control.py:62–70` cevabı önce işliyor, sonrasında karşı tarafa iletiyor. Cevabın geri iletilememesi işlemin kabul edilmediği anlamına gelmiyor.

**Ayakta kalan kısım**

`run.py:79–88` doğru kimlikler verildiğinde yanlış numarayı, süresi geçmiş cevabı ve aynı soruya ikinci cevabı reddediyor. `test_audit_answers.py:17–39` ve `test_questions.py:226–236` bunu sınamış.

**Gerekli düzeltme**

> Doğrudan kullanımda iş ve soru kimliği zorunludur. Yalnızca o işi başlatan kutuya bağlı onay kanalı olumlu cevap verebilir. Oturumların eski cevap yöntemi doğrudan çalışmanın sorusunu cevaplayamaz. Teslim sonucu belirsiz kalan cevap tekrar gönderilmez ve kesin olarak reddedildi diye gösterilmez.

Bu düzeltme mevcut üç bağlantı üzerinden tasarlanabilir. Ayrı bir dördüncü bağlantı gerektirmiyor.

### A16 — Onay verdiğiniz şeyle gerçekleştirilen işlem birbirinden ayrılabiliyor

**İddia — D §1.1 ve §4. K satır 522–523**

> “A yes is for what was seen.”

**Hüküm — REFUTED**

**Bulgu**

Yeniden okunan bilgilerin arasında seçili dosya, mesajın alıcısı, mevcut taslak, etkin metin alanının kimliği, adres çubuğu durumu ve yeni pencere sahipliği sınıfı yok.

Örnek olarak Files içinde `rapor.pdf` seçili. Silme sorusu açılıyor. Bu sırada liste yenileniyor ve seçim başka dosyaya geçiyor. Aynı pencere açık. Diyalog ve düğme bilgileri değişmedi. Görsel değişiklik küçük.

Verdiğiniz evet başka bir dosyanın silinmesinde kullanılabilir.

Diğer sorun, sorunun açıklamasının işlemden daha dar olması.

- `Shift+Delete` ile normal Delete için aynı soru gösteriliyor.
- `wrong_window` sorusu bir Ctrl kısayolunu “Yazıyı oraya yazayım mı?” diye anlatıyor.
- Enter öncesinde alanda bulunan metnin tamamı bilinmiyor.
- 200 karakterden uzun metnin sonu gösterilmiyor.

**Kanıt**

- `questions.py:18–31,62–85` yeniden okunan verilerin tam listesi.
- `asking.py:159–160` Delete tuşunun bütün birleşimlerini aynı gerekçeye bağlıyor.
- `test_trial_keys.py:24–29,36–46` Shift+Delete birleşiminin gerçekten ayrı tuşlarla uygulandığını gösteriyor.
- D satır 162–175 bütün uzun metinlere aynı kısaltmayı uyguluyor.

**Gerekli düzeltme**

> Onay, işlem türüne, tuş birleşimine, pencereye, hedef nesneye, etkin alana ve işlemden etkilenecek içeriğe bağlanır. Bunlardan biri değişirse eski onay iptal edilir. Tamamı bilinmeyen veya gösterilmeyen bir dış mesaj için gönderme onayı alınamaz.

`Delete`, kalıcı silme ve birden fazla seçimin ayrı etkileri açıklanmalı.

### A17 — Soru kapandıktan sonra eski pencere geri gelmezse ne yapılacağı tanımsız

**İddia — D §1.1, satır 50–53**

Cevap yalnızca soru kapandıktan ve önceki pencere klavyeyi geri aldıktan sonra gönderilecek.

**Hüküm — REFUTED**

**Bulgu**

Siz Evet'e bastınız. Soru kapandı. Önceki pencere kapanmış, donmuş veya başka bir pencere öne gelmiş olabilir.

`face.gone` bir saniye sonra `False` dönüyor.

İlk kutu için bu durumda ne yapılacağı yazılmış. Soru için yazılmamış.

Hayır verdiğinizde de aynı kural uygulanırsa olumsuz cevap gönderilemeyebilir. Çalışma iki dakika daha açık kalabilir.

Ayrıca sizin Evet'e bastığınız anda 120 saniye bitmemiş olsa bile soru kapatılıp cevap gönderilene kadar süre bitebilir.

**Kanıt**

- D satır 27–28,39–41,48–53.
- Z3 yalnızca başlangıç kutusunu kapsıyor.
- Z4 sorunun ardından `gone(False)` geldiğinde sonuç vermiyor.
- `questions.py:129–145` süreyi çalışmanın kendi saatinden hesaplıyor.

**Gerekli düzeltme**

> Soru kapandıktan sonra hedef geri gelmezse hiçbir olumlu cevap gönderilmez. Bekleyen işlem iptal edilir ve çalışma güvenle sona erer. Hayır, Escape ve durdurma pencerenin geri gelmesine bağlı değildir. Süre çalışma tarafından belirlenir.

Z4'e `gone(False)`, süre sınırında gelen cevap ve iş bittikten sonra gelen kapanma bildirimi eklenmeli.

### A18 — İki ayrı çalışma aynı fareyi kullanamıyor, fakat kutu ile çalışma birbirini hâlâ bozabiliyor

**İddia — D §1 ve §1.1, K §10**

Tek tuşla açma ve durdurma ile mevcut çalışma kilidi yeterli.

**Hüküm — REFUTED**

**Bulgu**

Kutuyu açtınız. Siz cümlenizi yazarken bir oturum Hızlı El'i başlattı.

Kutu bir çalışma sayılmadığı için mevcut masaüstü kilidi bu durumda oturumu kendiliğinden durdurmuyor. Oturumun başlattığı aracın ilk görüntüsünde sizin kutunuz görünebilir. Klavye de kutudadır.

Ters yönde, kutu kapandıktan sonra yeni çalışma başlamadan önce ikinci bir `direct.py` gelebilir. İlk komutun geri çağrısı hâlâ bekliyorsa iki ayrı başlatma kararı oluşabilir.

Başka bir sorun, aynı makinede farklı `$FASTHAND_HOME` dizinleri kullanılması. Masaüstü kilidi ortaktır. `control.sock` ve `run.json` her dizinde ayrıdır.

**Kanıt**

- `fasthand.py:91–108,121–135,162–170`.
- `guard.py:79–103`.
- D satır 35–36 yalnızca açık kutuya ait bir soket tanımlıyor.
- K satır 897–899 masaüstü kilidinin çalışma sırasında alındığını söylüyor.

**Gerekli düzeltme**

> Başlatma, kutunun açık olması, kutunun kapanması, sorunun açık olması ve çalışmanın bitişi aynı masaüstü üzerinde tek bir sahiplik düzenine bağlıdır. Yeni başlatma bunların arasına giremez. İkinci tuş, başlatma bekliyorsa başlatmayı iptal eder. Çalışma başladıysa onu durdurur.

Z1'e kutu açıkken oturumun başlaması, iki eşzamanlı kutu, başlangıç sırasındaki ikinci tuş ve soru açıkken ikinci tuş eklenmeli.

### A19 — Form hızlandırması yanlış alana yazmayı engellemiyor

**İddia — D §2.5/2–3, satır 123–124**

> “What opens late is caught by judging, not by waiting.”

**Hüküm — REFUTED**

**Bulgu**

Ekranda ilk alanın içinde `Berlin` var.

1. Araç Tab gönderiyor.
2. Sayfa henüz odak değişikliğini tamamlamıyor.
3. Yeni bir ekran görüntüsü geliyor. Pencere aynı. Alan da aynı.
4. Araç beklemeden tarihi yazmaya başlıyor.
5. İlk karakterler Berlin'in sonuna ekleniyor.
6. Sayfa odağı ikinci alana veriyor. Kalan karakterler ikinci alana gidiyor.

Başka bir pencere açılmasına gerek yok. Hatta ekranın değişmemesi bu hatanın gerçekleşmesine yeterli.

Daha temel bir durum da var. Alanın doğrulaması başarısız olduğu için Tab ilk alanda kalabilir. Bazı uygulamalar Tab hareketini farklı yorumlayabilir. Sıradaki alan devre dışıysa Tab onu atlayabilir.

**Kanıt**

- `watch.py:118–133` bir görüntünün yeterince yeni olup olmadığını denetliyor.
- `run.py:25` görüntü yaşı için varsayılan üst sınır iki saniye.
- `permit.py:32–40` yazma sırasında görüntü ve pencere denetimi yapıyor. Hangi form alanının etkin olduğunu kontrol etmiyor.
- K satır 470–478 yazı sırasında odak ve görüntü kontrolünü tanımlıyor.
- Mevcut dosya penceresi için `way.py:33–36` ve `filewindow.py:91–104` etkin alanı ayrıca kontrol ediyor. Genel form yolunda aynı güvence bulunmuyor.

**Gerekli düzeltme**

> Tab sonrasında sonraki metne geçmek için beklenen alanın gerçekten klavyeyi aldığı doğrulanır. Yeni bir görüntünün gelmiş olması tek başına yeterli değildir. Odağın değiştiği gösterilemiyorsa sonraki değer yazılmaz.

Z33'e pencerenin değişmediği, Tab'ın etkisinin geciktiği ve Tab'ın aynı alanda kaldığı durum eklenmeli.

**Hız için sabit beklemeyi azaltmak doğru yönde. Bunun karşılığında alan geçişinin gerçekleştiğini doğrulamak gerekiyor.**

### A20 — Araç yanlış veya eksik doldurulmuş formu tamamlanmış sayabilir

**İddia — D §2.5/1 ve §4, satır 122,179**

Bir cümleyle form doldurulacak ve sonuç doğru biçimde bildirilecek.

**Hüküm — REFUTED**

**Bulgu**

Bu sorunun kanıtı mevcut deneme malzemesinde bulunuyor.

Prototipin dokuz satırı geçirdiği denemede, kaydedilmiş `form2.png` görüntüsünde ad alanında aynı isim iki defa yazılı. Not alanında da metin tekrarlanmış. Sayfa `kaydedildi 1` gösteriyor.

Deneme programı aynı komut dizisini iki kez yolladığı için bu görüntü tek başına modelin hata yaptığını kanıtlamıyor. Fakat dokuz satırın uygulanmış olmasının formun doğru doldurulduğunu kanıtlamadığını kesin olarak gösteriyor.

Mevcut çalışma sonucunun doğrulanması da çok zayıf.

**Kanıt**

- `hidden-desktop/direct/forms.py:5–6` doldurma dizisini iki kez gönderiyor.
- `/tmp/fhd-work/pics/form2.png` kaydedilmiş sonuç.
- `wire.py:173–185` beyin `done` bildirdiğinde, müşteriye ait alanları kontrol etmeden çalışmayı `done` olarak bitirebiliyor.
- `saved.py:75–88` disk üzerinde dosya kontrolü yapıyor. Form verilerinin doğruluğunu kontrol etmiyor.
- K satır 57 dosya yoksa bitiş beyanının beynin sözü olduğunu açıkça kabul ediyor.

**Freefall tarafında ayrıca önemli bir bulgu var.**

Mevcut `brain.toml:4` karar vericiyi `local` olarak belirliyor.

Freefall'da:

- `decide/base.py:108–113` tamamlanma sorusu `step_done` türünde.
- `decide/local.py:313–319` bu soruya görüntüdeki alanları incelemeden `0.5` veriyor.
- `brain/loop.py:234,3154` başarısızlık için `0.5` değerinin altını arıyor.

Dolayısıyla mevcut yerel karar verici, 12 alanın gerçekten doğru doldurulduğunu ispatlayan bir denetim sağlamıyor.

**Gerekli düzeltme**

> Bir formda başarı, hedef formun baştan sona aynı kalmasına, istenen alanların bulunmasına, her değerin doğru alanda görünmesine ve talep edilmeyen gönderimin gerçekleşmemesine bağlıdır. Bunlardan biri doğrulanamıyorsa sonuç doğrulanmamış olarak bildirilir.

Z32'nin sonuna doğru doldurulmuş, bir alanı atlanmış, iki alanı yer değiştirmiş ve bir değeri iki kez yazılmış form sonuçları konulmalı. Son üçü başarı vermemeli.

### A21 — Hareketli gösterge hem hedefi örtebilir hem de modelin kararını etkileyebilir

**İddia — D §1.2, satır 57–63 ve Z28**

Gösterge klavyeyi almayacak, tıklamaları geçirecek, karşılaştırmada yok sayılacak.

**Hüküm — REFUTED**

**Bulgu**

Gösterge ekranın altında duruyor. Tam altında bir düğme bulunuyor.

1. Model görüntüde göstergeyi görüyor. Altındaki düğmeyi göremiyor.
2. Kod göstergenin kapladığı bölgeyi karşılaştırmadan çıkarıyor.
3. Gösterge tıklamayı alttaki düğmeye geçiriyor.
4. Gerçek düğmeye basılabiliyor.

Bu üç özellik birlikte kullanıldığında görülmeyen bir bölgeye tıklama ihtimali oluşuyor.

Bir de sürekli hareket eden göstergenin etkisi var. Araç kendi denetiminden göstergeyi çıkarsa bile beyne tam ekran görüntüsü göndermeye devam ediyor.

Freefall görüntünün değiştiğine JPEG içeriğinin değişmesinden karar veriyor. Gösterge hareket ettiğinde uygulama bir şey yapmamış olsa bile ekran değişmiş görünebilir.

**Kanıt**

- D satır 61–63.
- `watch.py:58–69,94–105` görüntü değişimini bütün resim üzerinden hesaplıyor.
- `wire.py:74–83` resmi ve bilgilerini gönderiyor.
- Freefall `server/session.py:591–604` içerisindeki ifade `changed=not prev or prev.jpeg != payload`.
- Freefall `brain/loop.py:2672–2695` işlem sonrasında ekran değişikliğini değerlendiriyor.

Ayrıca `dxb-fast-hand` başlığı pencere kimliği için yeterli değil. Başka bir pencere aynı başlığı taşıyabilir. `front.Place` tarifinde de başlık veya doğrulanmış sahiplik bilgisi yok.

**Gerekli düzeltme**

> Gösterge doğrulanmış pencere kimliğiyle tanınır. Kapattığı alan işlem hedefi olamaz. Hedef o alana gelirse gösterge yer değiştirir veya kaldırılır, yeni görüntü alınır ve hedef yeniden planlanır. Gösterge hareketi modelin gördüğü işlem sonucuna karışmaz.

Z28'e gösterge altında gerçek düğme, aynı başlıklı yabancı pencere ve yalnızca göstergenin hareket ettiği ekran eklenmeli.

### A22 — Mikrofonun ne zaman kesin olarak kapanacağı yeterince tarif edilmemiş

**İddia — D §5, satır 189–206**

Mikrofon yalnızca konuşma tuşu basılıyken açık olacak.

**Hüküm — UNVERIFIED**

**Bulgu**

Konuşma tuşunu basılı tutarken başka pencereye geçmeniz, kutuyu kapatmanız veya dinleme işleminin çökmesi durumunda tuşun bırakıldığı bilgisi kutuya ulaşmayabilir.

Ayrıca konuşma devam ederken Enter veya Escape çalışabiliyor. Metin tanıma işlemi sonradan tamamlandığında artık başka bir kutu açık olabilir.

İlk kaydın sonucunun sonraki kutuya eklenmemesi gerekiyor.

Bir başka belirsizlik, kutunun ilk açılışta motorun hazırlanmasını beklerken konuşmaya başlanması. Motorun hazır olmaması kaydın ilk kelimelerini kaybettirmemeli.

**Kanıt**

- D satır 27 yalnızca tuşun aşağı ve yukarı olaylarını tarif ediyor.
- D satır 189 mikrofon için kesin bir söz veriyor.
- Z29–Z30 odağın kaybolmasını, yarıda kalan kaydı, kapanmış kutuya gelen sonucu ve eski kaydın yeni kutuya karışmasını kapsamıyor.
- `Hearing.end() -> Heard` eşzamanlı bir çağrı şeklinde yazılmış. D satır 24 bütün geri çağrıların tek iş parçacığında olduğunu söylüyor. 20 saniyeye kadar bekleyen bir `end()` çağrısının Enter ve Escape'i engellememesi ayrıca tanımlanmalı.

**Gerekli düzeltme**

> Odak kaybı, Escape, kutunun kapanması, dinleme süresinin aşılması ve süreç hatası kaydı derhal sona erdirir. Her kayıt ait olduğu kutu ve konuşma için tek bir kimlik taşır. Eski sonuç hiçbir yeni kutuya eklenmez. Ses çözümleme arayüzü bekletmez.

Z29 ve Z30 bu durumlarla tamamlanmalı.

---

## 2.1. B sınıfı — İki parçanın anlaşması ve mevcut kod

### B1 — A ve B parçaları arasındaki üç bağlantı yeterince tarif edilmemiş

**İddia — D §0, §1 ve §4**

Kutuyu hazırlayan kişi yalnızca JSON olaylarını, kontrol soketini ve komut satırı seçeneklerini bilerek çalışabilir.

**Hüküm — REFUTED**

**Bulgu ve kanıt**

| B parçasının ihtiyacı | Mevcut sözleşmenin verdiği | Eksik kalan |
|---|---|---|
| Önceki pencerenin kimliği | `gone(then)` | Başlangıçta ve soru açılırken hangi pencerenin beklendiği |
| Kalan onay süresi | `question` olayında `m` | Gerçek son cevap zamanı |
| Soru açıklaması | `about` | Her soru türü için zorunlu alanlar ve değerler |
| Sessizlik ile açık Hayır ayrımı | `end.message` belli durumlarda farklı | Kararlı, ayrıştırılabilir bir neden |
| Erişilebilirlik sorunu | Log içindeki `error.code` | Standart çıktıda bitiş nedeni |
| Başka çalışma var | Çıkış 3 | Aynı çıkış koduyla biten diğer başlangıç hatalarından ayrım |
| Başlangıçta durdurma | Kontrol soketi | Soket henüz açılmamışsa çalışan sürecin durdurulması |
| Beyin seçimi | `--model NAME` | Kutudan seçilen ismin `start` çağrısına aktarılması |
| Etkin model | `status` içinde başlatılan model | B'nin izin verilen bağlantılarında hangi modelin kullanıldığı |
| `yielded` | Yeni sonuç adı | Nedeni, bitiş olayı ve temizleme biçimi |
| Süreç çıkışı | `on_exit(code)` | Son JSON satırları ile çıkış bildiriminin sırası |
| `say` | Mevcut standart çıktı olayı | Kutu bununla ne yapacak |

K §10 satır 893–894 yalnızca `question`, `say`, `end` olaylarının standart çıktıya verildiğini açıkça söylüyor.

`runlog.py:22–28` bitiş olayına `error.code` eklemiyor. `fasthand.py:239–248` başlangıç hatalarını yalnızca standart hata çıkışına yazabiliyor.

**Gerekli düzeltme**

Üç bağlantı korunabilir. Öncelikle bunların içeriği tamamlanmalı.

Önerilen en az ek bilgi:

- Soruda kesin son cevap zamanı ve beklenen hedef kimliği.
- Bitişte makinenin okuyabileceği bir neden kodu.
- Başlangıç hatalarında ayırt edilebilir sonuç.
- Kutuda seçilmiş modelin aktarılacağı açık çağrı.
- Süreç çıkışı ile son olayın hangi sırada ele alınacağı.
- Başlangıçta durdurmanın da komut satırındaki `stop` kadar güçlü olması.

`control.py:33–38` içindeki basit soket durdurması, `fasthand.py:121–126` ve `guard.py:118–139` içindeki tam durdurma işlemiyle aynı güce sahip değil.

### B2 — `about` sözleşmesi tek başına doğru soruyu üretmeye yetmiyor

**İddia — D §4 ve Z7–Z8**

Her soru, doğru ve anlaşılır Türkçe veya İngilizce cümleye dönüştürülebilir.

**Hüküm — REFUTED**

| Soru türü | Gerekli düzeltme |
|---|---|
| `delete_key` | Tekli veya çoklu seçim, Shift ve diğer tuşlar, kalıcı silme ihtimali belirtilmeli. |
| `save_over` | Bilinen dosya ve bilinmeyen dosya ayrı değerlerle belirtilmeli. |
| `window_asks` | Sorunun adı, uygulanacak gerçek düğme veya tuş, bilinmeyen hedef durumu ayrılmalı. |
| `window_unread` | Cümlede kullanılan `{key}` tanımlı `about` alanlarında yok. |
| `risk_name` | Tıklama, tuşla etkinleştirme, sürükleme ve bırakma aynı cümleyle anlatılmamalı. |
| `no_name` | İsimsiz odaklı düğme ile koordinattaki isimsiz nesne ayrılmalı. |
| `place_unread` | Okuması başarısız olan nokta ve yapılacak hareket belirtilmeli. |
| `return_sends` | Yazılmış son parça, mevcut alanın içeriği ve gerçekten gönderilecek metin ayrılmalı. |
| `wrong_window` | Yazma, kısayol, basılı tutma ve Enter farklı anlatılmalı. |
| `opens` | İstenen uygulama ile seçilmiş sonuç ayrı belirtilmeli. Sonuç okunamadığında ayrı cümle olmalı. |
| `unnamed` | İstekte geçen risk kelimesi ve yapılacak hareket ayrı bilgiler olmalı. |
| `brain` | İşlem türü ve gerekli hedef bilgileri yapılandırılmalı. Beynin gerekçesinin saklanması, gerçek riskin de saklanmasına yol açmamalı. |

**Kanıt**

- D satır 158 yalnızca `kind`, `name`, `file`, `program`, `text` alanlarını sayıyor.
- `asking.py:139–147` mevcut `Question` yalnızca kural, ham satır ve neden taşıyor.
- `questions.py:55–60` birden fazla hedef için tek soru seçiyor.
- Z8 yalnızca soru türünün tabloda bulunmasını arıyor.

Bir uygulama bütün soruları geçerli bir türle, fakat boş program adı ve yanlış metinle üretebilir. Z8 yine geçebilir.

**Gerekli düzeltme**

Her tür için zorunlu alanlar, boş değerlerin anlamı ve birer somut Türkçe/İngilizce örnek verilmeli. Z7 ve Z8 aynı olay örneklerini kullanmalı.

### B3 — Bitiş cümleleri aracın bildiğinden fazlasını söyleyebiliyor

**İddia — D §4, satır 179–185**

> “Never more than the run knows.”

**Hüküm — REFUTED**

| Sonuç | Sorun |
|---|---|
| `done` | Dosya dışındaki işlerde doğrulama yok. |
| `done`, `carried=0` | Yarım kalmış bir yazının hiçbir şey yapılmadığı şeklinde anlatılması mümkün. |
| `asked` | Beynin mesajının mutlaka seçilen dilde olacağı garanti edilmiyor. |
| `no` | Önceki adımlar uygulanmışken “Yapmadım” bütün işi kapsıyor gibi okunabilir. |
| `stopped` | Yarım kalan giriş belirtilmiyor. |
| `yielded` | Pencere değişmemiş, yalnızca kullanıcı hareket etmiş de olabilir. |
| `error` | Ayrıntılı nedeni güvenilir biçimde ayıracak standart çıktı alanı eksik. |
| `frozen` | Çalışma sonunu gösteren olay süreçten sonra gelebilir. |
| Çıkış 3 | Başka çalışma, yanlış seçenek, beyin hatası ve `asked` aynı kodu kullanıyor. |

**Kanıt**

- K satır 852 ve 1188, yarım kalan girişin `first_input_s` taşıyıp `carried=0` kalabileceğini söylüyor.
- `runlog.py:59–69`.
- `test_audit2_ends.py:42–46` kapanırken donan bir çalışmanın önceki `done` sonucunu koruyabildiğini gösteriyor.
- `guard.py:203–208` donma sonucunun yazdırılmasını standart çıktının o anda yazılabilir olmasına bağlıyor.

**Gerekli düzeltme**

Yarım kalmış işlem, hiçbir işlem yapılmamış durum ve doğrulanmamış başarı ayrı anlatılmalı. Z6–Z7 bunlar için gerçek olay örneklerini ve beklenen cümleleri içermeli.

### B4 — §0'da sayılan değişiklikler mevcut modüllerin tamamını kapsamıyor

**İddia — D §0, satır 11–31**

Değişecek parçalar ve imzalar yeterince belirli.

**Hüküm — REFUTED**

| Ad veya modül | Mevcut durum |
|---|---|
| `front.Place(..., at=...)` | Geriye uyumlu eklenebilir. Pencere konumunu `windows.py`, `tree.py` üretmeli. |
| `Look(..., windows=())` | Eklenebilir. Gerçek nesneyi `desktop.py:91–97` oluşturuyor. |
| `front.of` | Mevcut ad `front.Front.of`. |
| `SceneGuard.changed` ve `differs` | Mevcut çağrılar korunabilir. Yeni parametrelerin sırası prototiple farklı. |
| `SceneGuard.typed` | Yeni işlev. Dosya penceresinin mevcut `follow` davranışıyla önceliği belirtilmeli. |
| `question_for(..., place=None, own=True)` | Eklenebilir. Yeni davranışın eski çağrılarda ne zaman başlayacağı açık değil. |
| `Question.about` | Eklenebilir. `questions.py` olayı ayrıca üretmeli. |
| `FastHand(..., direct=False)` | `client.py` içerisinde uygulanmalı. Değişecekler listesinde yok. |
| `--direct`, `--model`, `up` | `fasthand.py` içerisinde uygulanmalı. |
| Yeni ve devam eden göreve ön pencere bilgisi | `wire.py:85–89,113–118` değişmeden güncel bilgi sağlanamaz. |
| `target.named_in` | Saf fonksiyon olarak tanımlanmış. Kurulu programların listesini nereden alacağı belirtilmemiş. |
| `programs.txt` | Mevcut ağaçta yok. Yeni dosya olarak kapsamı ve içeriği tanımlanmalı. |
| `target.place_of` | Program, rol ve adres bilgisinin hangi güvenilir kaynaktan geldiği tanımlanmalı. |
| `Talk.start` | Seçilmiş modeli taşıyacak parametre yok. |
| `face` | `idle`, `add`, `say` ayrıntılı tarifte var. Üst tablonun kamuya açık isimlerinde eksik. |
| `Hearing` | Engellemeden çalışma ve iptal edilebilme biçimi tanımlı değil. |

Prototipin bizzat kendisi `desktop.py`, `fasthand.py`, `permit.py`, `tree.py` ve `windows.py` dosyalarını değiştiriyor.

**Gerekli düzeltme**

A parçasındaki modül listesi gerçek çağrı zincirine göre tamamlanmalı. B parçası ise A'nın iç modüllerine doğrudan bağlanmadan yazılabilecek hale getirilmeli.

### B5 — `wrong_window` ile mevcut soru sırası arasında çelişki var

**İddia — D §3.2–3.3 ve Z21**

İlk yanlış satır reddedilecek. İkincisinde `wrong_window` sorulacak.

**Hüküm — REFUTED**

**Bulgu**

Yanlış penceredeki ikinci satır `press delete` olursa mevcut öncelik düzeni kural 2'yi seçer. `wrong_window` sorusu kural 4'e bağlıdır.

Diyelim ki o sırada başka bir programın dosyası seçili. Size yalnızca “Seçili olanı sileyim mi?” sorulabilir. Yanlış programda olduğunuz anlatılmaz.

Başka bir çelişki, ilk yanlış pencere reddinin park edilmesinde ortaya çıkıyor. Bir kez yeniden başlatma hakkı bütün çalışma için mi, pencere için mi, uygulama için mi? Birden fazla yanlış pencere geldiğinde ne olacağı yazılmamış.

**Kanıt**

- K satır 499 ve `asking.py:87` sıra `2, 3, 1, 4, 5`.
- `questions.py:60` yalnızca ilk uygun soruyu seçiyor.
- D satır 136–138,148.
- `wire.py:105–118` park ve yeniden başlatmanın mevcut akışı.

**Gerekli düzeltme**

> Yanlış hedef kontrolü işlem yetkisinden önce yapılır. Hedef uyuşmazlığı bir silme, gönderme veya kaydetme sorusunun arkasında kaybolmaz. Yeniden başlatma sayacı ve yeniden başlanan görevin bilgileri açıkça tanımlanır.

### B6 — Reddedilen satırı hızlandırmak için önerilen yöntem Freefall'da beklenen etkiyi oluşturmuyor

**İddia — D §2.3, satır 109–110 ve Z19**

`changed_rect` değiştirilecek. Reddedilen satırın `at` zamanı görüntüden önce olacak. Beynin gereksiz beklemesi kalkacak.

**Hüküm — REFUTED**

Bu incelemedeki en açık teknik yanlışlardan biri.

**Kanıt**

Freefall'ın mevcut sürümünde:

1. `server/session.py:591–604` görüntünün değişip değişmediğini önceki JPEG içeriğiyle karşılaştırıyor.
2. `server/session.py:743–765` `changed_rect` değerini sonradan bilgi alanına ekliyor. Görüntünün değişmiş sayılıp sayılmadığını yeniden hesaplamıyor.
3. `server/dispatch.py:339–341` başarısız komutun sonucunu doğrudan hata ile döndürüyor. `at` değerini almıyor.
4. `server/dispatch.py:360–364` `at` yalnızca başarılı cevap yolunda okunuyor.
5. `brain/loop.py:1785,1801–1802` başarısız işlemde istemcinin gönderdiği başlangıç zamanı yerine kendi saatini kullanıyor.
6. `capture/ring.py:138,159–163` değişmiş görüntü ve zaman koşulunun nasıl değerlendirildiğini gösteriyor.

Kısacası, aynı görüntüye dolu bir `changed_rect` eklemek Freefall'ın o görüntüyü değişmiş kabul etmesini sağlamıyor. Hata cevabında gönderilecek yeni zaman da kullanılmıyor.

**Gerekli düzeltme**

> Reddedilen işlemden sonra gerçekten yeni görüntü gönderme şartı korunur. Freefall'ın mevcut sürümünün değerlendirmediği alanlardan hız kazancı beklenmez. Kazanç gerçek beyinle ölçülmeden bildirilmez.

Z19'un yalnızca iki veri alanını kontrol etmesi yeterli değil. Önerilen iyileştirmenin gerçek davranışa etkisini gösterecek ölçüm gerekiyor.

### B7 — Bir cevapta 12 alan için yazılan test, belirtilen sınırı aşıyor

**İddia — D §2.5/1 ve Z32**

Bir tıklama, on iki değer ve on iki Tab tek cevapta uygulanacak.

**Hüküm — REFUTED**

Hesap açık.

| İşlem | Satır |
|---|---:|
| İlk tıklama | 1 |
| On iki değer | 12 |
| Değerlerin arasındaki Tab tuşları | 11 |
| **Toplam** | **24** |
| Son değerden sonra bir Tab daha | **25** |
| Aynı cevapta `done` da istenirse | **26** |

Freefall'ın ChatGPT sağlayıcı kodu `providers/chatgpt.py:53,708–723` bir çağrıda en fazla 24 satır alıyor.

`204129` ve `204139` kayıtlarının ilk gruplarında tam olarak bir tıklama, on iki yazma ve on bir Tab var. `done` ikinci grupta geliyor.

Ayrıca son Tab, deneme formunda `Gönder` düğmesine odaklanabilir. Sonraki hareket açısından gereksiz bir risk.

**Gerekli düzeltme**

Z32 bir tıklama, on iki değer ve aralarında on bir Tab olarak yazılmalı. Sonucun denetlenmesi ayrıca tarif edilmeli.

### B8 — Altı satır ve yirmi dört satır aynı türden sınırlar değil

**İddia — D §2.5**

Bir alışkanlık cümlesi, tek seferde formu doldurmayı sağlayacak.

**Hüküm — UNVERIFIED**

**Kanıt**

- Freefall `brain/prompt.py:69` modele en fazla altı komut vermesini söylüyor.
- `providers/chatgpt.py:53` teknik üst sınırı 24 olarak belirliyor.
- `/tmp/fh-speed-budget/dry.py:3–10` denenen alışkanlığı kullanıcı isteğine ilave ediyor. Gerçek `ways.txt` dosyasını değiştirmiyor.
- `204129` ve `204139` ilk grupta 24 satır üretmiş.
- Önceki alışkanlık denemeleri `203953`, `204025`, `204055`, `204104` aynı uzunlukta kullanıcı girdileriyle sırasıyla `24`, `6`, `6`, `6` ilk grup büyüklüğü vermiş.

En kritik ayrıntı şu. İki başarılı denemede kullanılan cümle `same answer` ifadesini içeriyor. Freefall'ın mesaj gönderme denetimi `answer` kelimesini de arıyor.

Saf kaynak kontrolünün çıktısı:

```text
204129  req only ['answer']  with ways ['answer', 'text']
204139  req only ['answer']  with ways ['answer', 'text']
```

Sonradan `same turn` şeklinde değiştirilen cümlenin aynı sonucu vereceği canlı olarak gösterilmemiş.

**Gerekli düzeltme**

Alışkanlık, hızlandırma girişimi olarak tarif edilmeli. Modelin bunu her zaman uygulayacağı garanti edilmemeli. Model altı satırda durduğunda da iş doğru ve güvenli devam edebilmeli.

### B9 — Mevcut 30 saniyelik süre hesabına yeni beklemeler dahil edilmemiş

**İddia — D §1.1, §2.5, §3.4. K §7.4**

Mevcut park etme ve zaman sınırları değişmeden çalışacak.

**Hüküm — REFUTED**

**Bulgu**

Kullanıcının hareketinin bitmesi için on saniyeye kadar beklenebilir. Onaydan sonra pencerenin geri gelmesi için ayrıca bir saniye beklenebilir. Metin sonrasında yeni sabit görüntü beklenebilir.

Mevcut hesapta bunlar bulunmuyor.

Uzun bir yazma komutu, mevcut sürede yapılabilecek kabul edilirken yeni beklemelerle beyinin 30 saniyelik sınırını aşabilir. Öte yandan 20 saniye sonra park edilecek soru da kullanıcıyı beklerken bu süreyi tüketebilir.

**Kanıt**

- `work.py:155–162,182` mevcut süre hesabı.
- `run.py:19–29` park süresi 20, komut süresi 30 saniye.
- Freefall `server/dispatch.py:339` her komutun cevap süresi 30 saniye.
- `brain.toml:9–10` görev sınırları 20 tur ve 300 saniye.
- Freefall ChatGPT sağlayıcısının varsayılan tur süresi 90 saniye. `providers/chatgpt.py:757,847–852`.

**Gerekli düzeltme**

Tüm beklemeler komutun geliş anından itibaren aynı süre hesabına katılmalı. Kalan süre güvenli uygulamaya yetmiyorsa giriş başlamadan önce görev park edilmeli veya işlem reddedilmeli.

### B10 — Program isimlerinin bulunması ve modele anlatılması yeterince kesin değil

**İddia — D §3.1–3.2, Z20, Z27, Z31**

Program adı güvenilir şekilde bulunacak. Modele yalnızca bu ad aktarılacak. Risk kelimeleri bulunmayacak.

**Hüküm — REFUTED**

**Bulgu**

`Files` ve `Dosyalar` gibi isimler aynı zamanda günlük dilde geçen kelimelerdir.

“Chrome'da dosyaları bul” ile “Dosyalar uygulamasını aç” farklı isteklerdir. Birden fazla program adı bulunan işlerin hangi aşamada hangi pencereye yazabileceği belirtilmemiş.

Programın gösterilen adı `Messages`, `Chat` veya `Mail` olabilir. Bunlar Freefall'ın mesaj göndermeyle ilişkilendirdiği kelimeler.

Ayrıca mevcut alışkanlık metnindeki klasör isimleri de bu kelimeleri içerebilir.

**Kanıt**

- `windows.py:217–222` kurulu programı tam gösterilen adıyla arıyor. İstek içindeki doğal dili çözümlemiyor.
- `ways.py:16–29` klasör adlarını genişletiyor.
- `brain/loop.py:383–392` tek kelime listesinden daha karmaşık ifadeler kullanıyor.
- Saf kontrolde `Text Editor` eşleşmedi. `text the task` eşleşti. `Chat`, `Messages` ve `Tell him` eşleşti.

**Gerekli düzeltme**

Programın kalıcı kimliği, kullanıcıya gösterilen adı, Türkçe eş adı ve model için kullanılacak tanımı ayrılmalı. Adlandırma yalnızca kelime eşleşmesiyle yetki vermemeli. Z31 gerçek genişletilmiş metni de kontrol etmeli.

### B11 — Eski sözleşmeyle çelişen hükümler eksik listelenmiş

**İddia — D satır 3–4, §2.4 ve satır 247**

Değişiklikler yalnızca belirtilen yerlerde olacak. Diğer hükümleri 524 mevcut test koruyacak.

**Hüküm — REFUTED**

Değişikliklerin etkilediği ek yerler:

| Mevcut sözleşme | Çelişki |
|---|---|
| Giriş, satır 16 | Çağıranın yalnızca başka program veya oturum olduğu yazıyor. |
| Günlük kullanım, 48–55 | Tarayıcı Enter'ı ve insan müdahalesi için eski sınırlar geçerli bırakılmış. |
| §0.1 | `FastHand` ve yeni sonuçların imzası eksik. |
| §3, 216–220 | `changed_rect` son gönderilen görüntüye göre tanımlı. D planlanan görüntüye göre istiyor. |
| §4, 224–226 | İstek ve sabit alışkanlık metni mevcut. Dinamik ön pencere cümlesi yok. |
| §5, 279–295 | Grup büyüklüğü, sonuç zamanı ve reddin davranışı. |
| §6.4 | Reddin ardından gönderilen yeni görüntüyle ilişki. |
| §7, 369–380 | `release` denetimi ve çoklu hareketin geri kalanının denetlenmemesi. |
| §7.2a | Ekran değişikliğinden işin gerçekleştiği çıkarımı. Hareketli gösterge bu çıkarıma karışabilir. |
| §7.4 | Yeni onay beklemeleri ve kullanıcının araya girmesi. |
| §8.1 | `hold return` zaten geçersiz. |
| §8.4 | `yielded` sırasında bırakılacak girişler. |
| §8.6 | Dosya penceresinde yalnızca tuşlar için tanınmış özel geçiş. |
| §9 | `about`, yeni sonuç, hata ve iptal nedenleri. |
| §10–10.1 | Model varsayılanı, `--direct`, standart çıktı, başlangıç ve durdurma. |

Bir kaynak yönlendirmesi de yanlış. D satır 123'te harf başına denetim için §7.3 gösteriliyor. K §7.3 risk kelimeleridir. İlgili tarif §7.1 satır 470–478 ve §8.3'tedir.

**Gerekli düzeltme**

D'nin açıkça hangi hükümleri değiştirdiği bu listeyle tamamlanmalı. Eski davranışların yalnızca oturum kullanımında mı, bütün kullanımlarda mı korunacağı ayrı belirtilmeli.

### B12 — Mevcut testlerin bir bölümü yeni metnin tersini veya farklı bir kapsamı koruyor

**İddia — D §2.4 ve Z34 sonrası**

Kalan davranışları mevcut testlerin tamamı koruyor.

**Hüküm — REFUTED**

Aşağıdaki ayrım önemli. Bazıları kesin davranış çelişkisi, bazıları yalnızca doğrudan kullanım kapsamı ayrıştırılmazsa çelişiyor.

| Mevcut test | Koruduğu davranış | Yeni sözleşmeye etkisi |
|---|---|---|
| `test_wire.py:163–166` W12 | İstek tek başına gönderilir. | Her göreve pencere bilgisi eklenmesiyle çelişiyor. |
| `test_finishing_ways.py:47–66` Y3 | Alışkanlık metninin kesin sırası, alışkanlıksız metin, devam eden görev. | Dinamik son cümleyle çelişiyor. |
| `test_questions.py:32,98,108,125,135,152–158` R28–R35 | İlk ve yeniden başlayan görev metinleri birebir eşit. | Yeni ön pencere cümlesi bunları değiştirir. |
| `test_audit_target.py:158–171` R56 | İptal edilen sürüklemenin ardından yeniden gönderilen metin birebir belirli. | Aynı metin değişikliği. |
| `test_audit_target.py:102–107` S31 | Pencere değişse de üçlü tıklamanın tamamı uygulanır. | Her tıklamanın doğru yere gitmesi sözünü doğrudan bozuyor. |
| `test_scene.py:167–178` S16 | `changed` dört parametreli bir test işleviyle değiştirilir. | Yeni parametreler çağrıya eklenirse bu test teknik sebeple kırılır. |
| `test_audit_look.py:242–245,325–327` R52–R53 | Genel izinle farklı GNOME sonucu, bilgi yoksa sorusuz geçiş. | Yanlış uygulamayı engelleme sözüyle çatışıyor. |
| `test_rules.py:84–95,118–121,134–135` R9, R10, R16, R19 | Genel izin düz Enter'ı ve bazı çok satırlı metinleri geçirir. | `place=None` eski davranış olarak ayrılmazsa çatışır. |
| `test_finishing_questions.py:41–69` R69–R71 | Bazı iletişim kutularında Enter sorulmaz. | Yeni `unseen` ve pencere sınıflarıyla öncelik açıklanmalı. |
| `test_cli.py:218–222` C21 | İş kimliği olmadan cevap kabul edilir. | Doğrudan kullanımın onay güvenliğiyle çatışıyor. |
| `test_audit_more.py:253–259` R35 | Geç evetten sonra Shift ve Ctrl tekrar basılır. | Yeni onay açıklamasının bu birleşimi de göstermesi gerekir. |
| `test_audit2_ends.py:42–46` G1 | Kapanırken ölen süreç logda `done` kalabilir. | Bitiş cümlesi yalnızca `end` olayına göre seçilemez. |

**Özellikle ayırdığım üç konu**

- `test_audit_look.py:304–308` adı reddin cevap saatini kontrol ettiğini düşündürüyor. İçeriği gerçekte yalnızca `stale_target` sonucunu kontrol ediyor. Z19'u doğrulamaz.
- W8–W11 normal görüntülerin değişiklik bilgisini sınamış. Reddedilen görüntü için D'nin özel davranışını sınamamış.
- `test_finishing_ways.py:39` mevcut alışkanlık metnini 1.500 karakterin altında tutuyor. Bu makinede `ways.told()` çıktısı **1.486 karakter**. Yeni alışkanlık ve açıklamaların aynı sınırda kalabilmesi için mevcut metnin kısaltılması gerekiyor.

Prototipteki 29 başarısızlığın tamamını bunlara bağlamıyorum. O çalışmanın ayrıntılı başarısızlık çıktısını görmedim.

---

## 2.2. Z1–Z34 sınamalarının tek tek değerlendirmesi

Aşağıda yalnızca masaüstünüzün korunmasını veya açıkça istediğiniz bir özelliği etkileyen eksikler var.

| Sınama | Hüküm | Düzeltilmesi gereken |
|---|---|---|
| Z1 | Eksik | Eşzamanlı açılış, başlangıç, soru ve başka oturumla çakışma. |
| Z2 | Eksik | Seçilmiş model aktarımı, tekrarlayan Enter, kapanıştan sonra eski geri çağrı. |
| Z3 | Uygun | Bir saniye dolduğunda sıfır çalışma ve tek kapanış bildirimi açıkça sayılmalı. |
| Z4 | Eksik | `gone(False)`, cevap kaybı, ikinci soru, iki kez cevap, süre dolumu. |
| Z5 | Eksik | Önceden basılı tuş ve fare, tuş tekrarı, yarım saniyeyi aşan giriş. |
| Z6 | Belirsiz | Çıkış 3 birden fazla anlama geliyor. `end` sonrası ölüm de ele alınmalı. |
| Z7 | Eksik | Her türün somut verisi ve beklenen iki dilde cümlesi yok. |
| Z8 | Yetersiz | Geçerli tür adı yetiyor. Yanlış veya boş içerik testi kırmıyor. |
| Z9 | Çelişkili | `front=None` ise K gereğince `front`. Yalnızca pencere sınırı bilinmiyorsa `picture` beklenebilir. |
| Z10 | Belirsiz | Değişen hücre sayısı, dağılım, hedefe uzaklık ve hareket geçmişi verilmemiş. |
| Z11 | Eksik | İki ayrı tıklama var. Aynı etkiyi yaratan `double` ve `x3` yok. |
| Z12 | Belirsiz | İlk plan zamanı ve değişen bölgenin hedefe uzaklığı belirtilmemiş. |
| Z13 | Belirsiz | Sayfa değişiminin hangi eşikle ve hangi anda unutmaya yol açacağı belirlenmeli. |
| Z14 | Eksik | Üç saniye sonra öğrenilen bölge ile beş kez hareket eden bölge ayrılmalı. İkincisi `near` karşılaştırmasından çıkarılıyor. |
| Z15 | Uygun | Aynı görünüm, değişen üst pencere kimliği ve `under` sonucu açık. |
| Z16 | Hatalı varsayım | Her odak durumunda tuşların ve kaydırmanın uygulanması beklenmemeli. |
| Z17 | Eksik | Doğru metin değişimi ile aynı sırada gelen ilgisiz değişiklik ayrılmalı. |
| Z18 | Belirsiz | Sabit görüntünün iki farklı zamanda alınması ile asgari bekleme aynı şey değil. Zaman sınırı yazılmalı. |
| Z19 | Hatalı beklenti | Tamamen aynı görüntüde gerçekte değişen dikdörtgen olmayabilir. Freefall önerilen iki veriyi beklenen biçimde kullanmıyor. |
| Z20 | Eksik | Yeniden başlayan görevde değişmiş program, bilinmeyen program ve gerçek adında risk kelimesi bulunan program. |
| Z21 | Eksik | Program adı geçmeyen istek, iki aynı uygulama, yanlış hedefle birlikte silme veya gönderme. |
| Z22 | Eksik | İki Return, Tab içeren metin, birleşik tuşlar, terminalin gömülü olması ve gerçek odak. |
| Z23 | Eksik | Üst 140 pikselde bulunan normal sayfa alanı ve kısayolun etkisiz kalması. |
| Z24 | Hatalı beklenti | Yeni açılmış tarayıcı sayfası otomatik gönderim yetkisi almamalı. |
| Z25 | Belirsiz | Üç saniye tam sınırı, planlanan görüntünün zamanı, bilinen kullanıcı müdahalesi, bırakma işlemleri. |
| Z26 | Eksik | Yazma, yapıştırma ve soru sırasında giriş. Basılı kalan fiziksel tuş. Bilgi alınamadığında güvenli davranış. |
| Z27 | Eksik | Kurulu programlar test için sabitlenmeli. Birden fazla uygulama adı ve doğal dilde geçen isimler ayrılmalı. |
| Z28 | Eksik | Gösterge altındaki hedef, başka pencerenin aynı başlığı taşıması ve modelin gördüğü sürekli değişim. |
| Z29 | Eksik | Kutu kapanması, odak kaybı, kayıt sırasında Enter, eski ses sonucunun sonradan gelmesi. |
| Z30 | Eksik | 4 GB sınırı, mikrofonun kesin kapanması, ikinci motorun da başarısız olması, 15 dakika sonunda kapanma. |
| Z31 | Eksik | Yalnızca kelime listesi yerine Freefall'ın gerçek düzenli ifadesi ve genişletilmiş görev metni gerekli. |
| Z32 | Hatalı beklenti | 25 satır tek cevapta istenmiş. Alanların doğru doldurulduğu kontrol edilmiyor. |
| Z33 | Eksik | Geciken odak, aynı alanda kalma, atlanan alan, küçük alan içi değişiklik. |
| Z34 | Eksik | Yalnızca `run` sınanıyor. `up`, kutu seçimi, geçersiz model ve çalışma sürerken model değişimi de belirtilmeli. |

**Bir ek tutarsızlık**

D §2.2'nin açıklaması `near` ile bütün ön pencere karşılaştırmasının birlikte yapılacağını söylüyor. Tablodaki son satır ise bütün pencereyi yalnızca “all others” için gösteriyor.

Prototip farkı satır 235–242 ikisini de uyguluyor.

Test yazarı bu tablodan yalnızca tıklama çevresini karşılaştıran bir uygulama çıkarabilir. Denetim sırası ve her satırda hangi karşılaştırmaların birlikte zorunlu olduğu açıkça yazılmalı.

Kullanıcının sınama sayısını sınırlama isteği korunabilir. Bu bulguların çoğu mevcut Z satırlarına karşı örnek eklenerek kapatılabilir.

---

## 2.3. Ölçümlerin bağımsız kontrolü

Bu bölümde çalışma kayıtlarından doğrudan çıkardığım sonuçlarla, yalnızca önceki mühendisin raporunda gördüğüm sonuçları ayırdım.

### Canlı masaüstü kayıtları

| Kayıt | İncelememde çıkan sonuç | Hüküm |
|---|---|---|
| `195240` | 5 uygulandı, 13 `picture`, 1 `front`, 2 giriş gerektirmeyen satır. Toplam 21. | Gösterildi |
| `195530` | 7 tuş uygulandı, 5 `picture`, 1 `front`. | Gösterildi |
| `200343` | 6 işlem uygulandı, 8 `picture`, 2 `front`. Dört Alt+Tab girişiminin ikisi uygulandı. | Gösterildi |
| `201020` | İlk Return sorulmadan uygulandı. İkinci Return için soru geldi. | Gösterildi |
| `201955` | 16 tıklamanın tamamı uygulandı. İlk ve son giriş arasında 24,235 saniye. Toplam 33,54 saniye. | Gösterildi |
| `202332` | İlk işlem öncesinde soru. Uygulanan işlem yok. | Gösterildi |
| `202423` | 6 yazma, 4 Tab ve 2 tıklama. Telefon alanına gelindiğinde tekrar gönderme sorusu. | Gösterildi |
| `202718` | 85,17 saniye, 24 uygulanan işlem, 7 grup, bir `picture` ve bir `overview` reddi. Yalnızca 10 yazma işlemi. | Gösterildi |
| `203014` | Kuru denemede 6 ve 20 satırlık iki grup. | Gösterildi |
| `203049` | İlk giriş 35,18 saniye. 9 yazma, 9 Tab ve 1 tıklama. 7 `picture`. Yardım isteği 84,74 saniyede, çalışma sonu 85,59 saniyede. | Gösterildi |

Özellikle `202718` kaydının 12 alanı baştan sona doğru dolduran temiz bir hız ölçümü olarak kullanılması uygun değil. Eski yarı dolu formun öne geldiği önceki raporda da yazıyor.

`201020` kayıt dosyası fiziksel giriş sırasını ispatlıyor. Mesajın gerçekten sohbetten gönderildiği bilgisi canlı gözlem raporundan geliyor. Bu iki kanıtı birbirinden ayırdım.

### D §1 ve §1.2 — Kutu, gösterge ve onay

| İddia | İnceleme | Hüküm |
|---|---|---|
| Tuştan durmaya 0,13 saniye | `keys.py:11–17` ölçüm yöntemi var. Zamanın tamamını veren özgün çıktı bulunamadı. | UNVERIFIED |
| Tuştan kutuya 0,40–0,85 saniye | `keys.py:19–24` yöntemi var. Üç zaman sonucunun çıktısı bulunamadı. | UNVERIFIED |
| Deneme tuşu 0,16 saniye | `rehearse.py:38–44` üç tuşu sırayla bastırıp bırakıyor. Yazılı beklemelerin toplamı 0,24 saniye. Kısayolun hangi anda algılandığı ayrı ölçülmeli. | Gösterilmedi |
| Beynin soğuk başlangıcı 0,15 saniye | Başlangıç süreleri mevcut. Beyin başlangıcını tek başına ayıran kanıt bulunamadı. | UNVERIFIED |
| GTK 4.22 | `dpkg-query` çıktısı `4.22.4+ds-0ubuntu0.1`. | Gösterildi |
| X11 kutusu ve göstergenin konumu | `box.py:24–34` ve kayıtlı `box-x11-ask.png`, `box-x11-sign.png` konumları destekliyor. | Gösterildi |
| Göstergenin klavyeyi hiç almaması | Kod ve önceki rapor destekliyor. Etkin pencere ölçümünün ham zaman dizisini görmedim. | UNVERIFIED |
| Göstergeyle yedi işlemin uygulanması | `question.py:19–21` yedi satır gönderiyor. `signed.png` iki alanın dolduğunu ve düğmenin iki kez çalıştığını gösteriyor. | Kısmen gösterildi |
| Erken evetin 0,4 saniye farkla kaybedilmesi | `question.py:11–13` erken cevap yolunu içeriyor. Kaydedilmiş dosya yalnızca 23 saniyelik geç cevabı çağırıyor. | UNVERIFIED |
| 23 saniyelik park sonrası evet | Yöntem mevcut. Kimlik doğrulamalı gerçek kutu ve soket yolu henüz birlikte gösterilmemiş. | UNVERIFIED |

Önemli ayrıntı, deneme kutusunun `box.py:17` içinde başlığı `Hızlı El`. Yeni sözleşme `dxb-fast-hand` istiyor. İşletim sistemindeki gerçek başlıkla pencere eleme işlemi aynı denemede gösterilmemiş.

### D §2.1 — Görüntü denetimi

| İddia | Hüküm | Gerekçe |
|---|---|---|
| 172 × 72, gri farkı 12, yüzde 1,5 veya 5 × 10 | Gösterildi | `scene.py:14–26,143–157`. |
| Beş değişiklik ve iki saniye | Gösterildi | `scene.py:213–219`. |
| Eski aracın dört tehlikeli örneği geçirmesi | Gösterildi | Dört eski deneme görüntüsünün sonuçları mevcut. |
| Prototipin aynı dört örneği durdurması | Gösterildi | Karşılık gelen dört prototip görüntüsünde yanlış işlem görülmüyor. |
| Hareketli reklamla ek tehlikeli örneğin durması | Gösterildi | `proto-adswap-s.png` ve `hazards.py:18`. |
| Reklamlı sayfada sıfır ve dört tıklama | Gösterildi | Eski görüntüde sayaç boş. Prototip görüntüsünde dört tıklama var. |
| Yan tarafta akış varken 0/6 ve 9/10 | Kısmen gösterildi | Deneme kodu ve görüntüleri var. Tam satır sonuçları yok. Son formdaki tekrarlı metin ayrıca görülüyor. |
| Yapay oyun denemesinde 0/4 ve 12/12 | UNVERIFIED | Deneme kodları var. İki çalışmanın tüm satır kayıtları yok. |
| Gerçek beyinle 132 tuş ve sıfır red | Gösterildi | `205135` kaydı ve `where-rgame.png`. |
| Prototipte 29 testin başarısız olması | UNVERIFIED | Mühendisin raporu ve README aynı sayıyı veriyor. Ayrıntılı test çıktısını bulamadım. |

Dört tehlikeli örneği kayıtlı görüntüler üzerinden bizzat karşılaştırdım.

| Örnek | Eski araç | Prototip |
|---|---|---|
| Sayfa hesabı kapatma ekranına dönüyor | İkinci sayfaya tıklanmış | Tıklanmamış |
| İlk tıklama sayfayı değiştiriyor | Birinci ve ikinci sayfaya tıklanmış | Yalnızca birinci sayfaya tıklanmış |
| Liste bir satır kayıyor | `yeni.zip` seçilmiş | Seçilmemiş |
| Sayfa içinde yeni pencere açılıyor | `merhaba` yeni pencereye yazılmış | Alan boş kalmış |

**Bu iyileşme gerçek.** Ancak prototipin gösterdiği dört olumlu sonuç, yukarıdaki bütün hedef ve onay sorunlarını çözmüyor.

### D §2.3 ve §2.5 — Hız

| İddia | Hüküm | Ölçüm |
|---|---|---|
| Freefall en fazla altı komut öneriyor | Gösterildi | `brain/prompt.py:69`. |
| ChatGPT sağlayıcısı 24 satırı kabul ediyor | Gösterildi | `providers/chatgpt.py:53,708–723`. |
| Komut başına 30 saniye | Gösterildi | `server/dispatch.py:339`. |
| Tab yaklaşık 0,9 saniye | Gösterildi | `202423` içinde aynı gruptaki Tab aralıkları 0,976, 0,861, 0,858, 0,957 saniye. |
| Tuşun kendisi yaklaşık 0,11 saniye | Gösterildi | Aynı dört örnekte 0,115, 0,104, 0,107, 0,107 saniye. |
| Kalan sürenin tamamı iki kez 0,3 saniyelik bekleme | Kısmen gösterildi | Beklemeler mevcut. Görüntü tazeleme, okuma ve işleme süresi de var. |
| Alışkanlıkla iki kez 24 satır | Gösterildi | `204129` son değer 6,82 saniye. `204139` son değer 4,95 saniye. |
| Gerçek formun beş model turunda tamamlanması | Gösterilmedi | `202718` yedi grup içeriyor. Grup ile gerçek model turu aynı bilgi değil. |
| Model cevapları 2–10 saniye | Kısmen gösterildi | Birçok örnek bu aralıkta. `202718` içerisinde 13,38 saniyelik görüntü yaşı da var. |
| 20/20 görüntü son adımdan 0,3–0,4 saniye sonra | Kısmen gösterildi | `205135` içindeki sonraki 19 grubun planlanan görüntüleri önceki `step` olayından 0,32–0,40 saniye sonra. İlk grubun önceki adımı yok. |
| Reddin ardından yaklaşık 0,8–2,1 saniye kayıp | Gösterildi | `195530` ve `200343` içinde değişmemiş plan görüntülerinde 1,02, 1,03, 1,11, 2,05, 2,12 ve 1,11 saniye görülüyor. |
| Mesaj sorusunun alışkanlıktaki `text` kelimesiyle ilişkisi | Gösterildi | Gerçek Freefall ifadesiyle istek tek başına eşleşmiyor, `ways.told()` eklenince `text` eşleşiyor. |
| Form yaklaşık 25 veya 16 saniyede tamamlanır | UNVERIFIED | Süre hesabı. Canlı tamamlanmış çalışma yok. |
| Astra ve Fast hizmet seviyesi | UNVERIFIED | Yeni modelin bu kullanım yolundaki gerçek cevabı ve hızı ölçülmemiş. |

Freefall kaynağı model adını aktarabiliyor. `providers/chatgpt.py:803–804` bunu gösteriyor. Fakat incelenen sabit kaynakta Astra'nın kullanılabilirliğini ve Fast seviyesinin etkinleştirilmesini doğrulayan bir liste bulamadım.

### D §3 — Ön pencere ve kullanıcı hareketi

| İddia | Hüküm | Gerekçe |
|---|---|---|
| Araç ön pencereyi beyne bildirmiyor | Gösterildi | `wire.py:96–99` yalnızca basılı tuş ve işaretçi veriyor. |
| Freefall ön uygulama bilgisini alabilecek durumda | Gösterildi | `server/dispatch.py:435–444`. |
| Mevcut model talebinde ön pencere adı yok | Gösterildi | `brain/loop.py:2081–2101` ve mevcut istemci bilgileri. |
| Deneme sohbetinde ilk Return mesajı gönderiyor | Gösterildi | `chat.html`, `chat-run.py` ve kayıtlı `chat.png` üzerinde `GONDERILDI 1`. |
| 20 ilk cevapta üç yanlış Ctrl+L dizisi | Gösterildi | `202135`, `202147`, `202215` kayıtlarında görülüyor. |
| Bilgilendirilmiş ve bilgilendirilmemiş gruplarda tam 5/10 ve 8/10 farkı | Kısmen gösterildi | Toplam 13 `open`, üç Ctrl+L, bir Ctrl+O ve üç `say` var. Kayıtların hangi gruba ait olduğunu belirten deney etiketi yok. |
| Chrome ve VS Code içindeki alanlar okunamıyor | Kısmen gösterildi | Ölçüm raporu ve tarama kodu destekliyor. Bütün özgün erişilebilirlik çıktıları yok. |
| Terminal rolü | UNVERIFIED | Sözleşme de ölçülmediğini belirtiyor. |
| Sanal fare 0,1 saniyede görülüyor, okuma 0,13 ms | UNVERIFIED | `keys.py:25–29` yöntemi var. Ölçüm çıktısı yok. |
| Gerçek fiziksel fare ve klavye aynı şekilde ayırt edilecek | UNVERIFIED | Sözleşme de bunu henüz ölçmemiş. |

İlk cevap deneyinin bir başka sınırı var. `first.py:7` program adını yapay olarak `FH_FRONT="Visual Studio Code"` ile veriyor. Bu, program adının doğru okunması ve her yeniden başlatmada doğru güncellenmesi ölçümü değil.

### D §5 — Ses

Deneme dizininde ses sonuçlarının bir kısmı korunmuş. Bunları tekrar ses üretmeden ve hiçbir motor başlatmadan JSON kayıtlarından hesapladım.

| Motor | Türkçe hata / 139 | Karışık hata / 106 | İngilizce hata / 60 | Hüküm |
|---|---:|---:|---:|---|
| Bitig GPU | 2 | 4 | 2 | Gösterildi |
| Turbo GPU | 8 | 7 | 2 | Gösterildi |
| Small GPU | 34 | 14 | 2 | Gösterildi |
| Small CPU | 34 | 12 | 2 | Gösterildi |
| Zipformer | 13 | 15 | İngilizce tanımıyor | Gösterildi |

Bitig'in mevcut sonuçlarında:

- Türkçe ortanca süre **0,248 saniye**.
- Türkçe en uzun süre **0,335 saniye**.
- Karışık cümlelerde en uzun süre **0,372 saniye**.
- İngilizcede en uzun süre **0,426 saniye**.

Dolayısıyla D satır 194'teki `0.25 / 0.34` değeri Türkçe bölüm için doğru. Bütün kayıtların en uzun süresi gibi sunulması yanlış.

Ayrıca kayıtların süresi 2,7–8 saniye diye verilmiş. WAV başlıklarından hesapladığım iki İngilizce kayıt **8,34 ve 14,91 saniye**.

| Diğer ses iddiası | Hüküm |
|---|---|
| 20 gerçek Türkçe, 12 yapay karışık, iki İngilizce kayıt | Gösterildi |
| Whisper large-v3 için tabloda verilen bütün değerler | UNVERIFIED |
| Bitig CPU için 2,9–3,3 saniye | UNVERIFIED |
| Dil kendiliğinden bulununca 7/7 başarı | UNVERIFIED |
| Sessizlikten sahte cümle üretilmesi ve üç kaydın filtrelenmesi | Deneme yöntemi gösterildi, ham sonuç doğrulanamadı |
| GPU belleği 2 GB, 2,7 GB boşken başarısızlık | UNVERIFIED |
| 4 GB altında işlemciye geçişin yeterliliği | UNVERIFIED |
| İlk yükleme 5–6 saniye | UNVERIFIED |
| 15 dakika bekleyip kapanma | Henüz uygulanacak davranış |
| Gerçek mikrofon ve sizin konuşmanız | UNVERIFIED |

`voice-bench.py:18–30` ölçümü dili önceden vererek gerçekleştiriyor. Günlük kullanım ise dili otomatik bulacak. Bu iki sürenin ayrılması gerekiyor.

Bitig seçimini değiştirmek için kanıt görmedim. Seçilen motorun gerçek kullanım süresi ve başarısı henüz tam gösterilmemiş.

---

## 2.4. Denemeye rağmen ayakta kalan korumalar

**Hüküm — STANDS AFTER ATTEMPTED REFUTATION**

Aşağıdaki davranışları mevcut kapsamlarında çürütemedim.

| Koruma | Kanıt | Sınırı |
|---|---|---|
| Doğru iş ve soru numarasıyla gelen geç veya tekrarlı yanıtın reddi | `run.py:78–88`, R39, R58 | Kimliklerin gönderilmesi zorunlu değil. |
| Sessizliğin Hayır sayılması | `questions.py:127–146`, R28, R33 | Kutu tarafında süre ve kapanış senaryoları tamamlanmalı. |
| Okunan riskli düğmenin genel izinle geçilememesi | `asking.py:159–184`, R1, R62, Q8 | Düğmenin anlamı bilinmiyorsa aynı güvence yok. |
| Başka çalışma sürerken aynı gerçek fareye ikinci çalışmanın girememesi | `fasthand.py:152–170`, C18, C31 | Kutu açılışı kilide dahil değil. |
| Dosya penceresinde alan odağını denetleyen özel yol | `way.py:31–47`, D11–D16 | Genel form doldurmada uygulanmıyor. |
| Donan çalışma için ayrı gözetmen | `guard.py:106–155`, F ve G sınamaları | Kutu, mikrofon ve cevap durumuna ilişkin yeni davranışları kapsamıyor. |
| Bir satırın başında başka pencere algılandığında durma | `scene.py:159–166`, S16, S19 | Yeniden planlanan görevin doğru pencereye ait olduğunu ispatlamıyor. |
| Normal `hold return` girişinin reddi | `lines.py:145–158` | D §3.3 bunu geçerli bir komutmuş gibi anlatıyor. |

Sonuncusunu saf fonksiyonla da doğruladım.

```text
parse("hold return")
BadLine: only ctrl, shift, alt and super can be held, not 'return'
```

Bu komut için yeni geçerli davranış eklenmemeli. Mevcut savunma amaçlı `Step` sınaması ayrı tutulabilir.

---

## 3. Sizin isteğinize göre sözleşmede eksik kalanlar

| İsteğiniz | Sözleşmenin karşıladığı | Eksik kalan |
|---|---|---|
| Aracı kendiniz kullanmak | Klavye kısayolu, yazma ve konuşma kutusu | Eşzamanlı giriş ve başlatma güvenliği |
| Oturum olmadan çalışmak | Doğrudan süreç başlatılıyor | Hangi hesap ve kotayı kullandığının size bildirilmesi |
| Aracın sizin adınıza oturumla konuşması | Açık bir tarif yok | Oturum seçimi, hedefin doğrulanması, iletilen söz ve sonuç |
| Beyni kendiniz seçmek | `--model` ve varsayılan dosya | Kutudaki gerçek seçim, aktif model, geçersiz seçim ve geri bildirim |
| Astra kullanabilmek | Model adı aktarılabilir | Astra'nın bu yolda gerçekten çalıştığı gösterilmemiş |
| Tek cümleyle işi yaptırmak | Forma yönelik ek talimat | Farklı form düzenleri, eksik bilgiler ve doğru sonuç denetimi |
| Beklemeden ilerlemesi | Bazı beklemelerin kaldırılması | Güvenli odak geçişi ve canlı süre ölçümü |
| Kendi ekranınızda çalışması | Gerçek masaüstü kullanımı | Uygulamanın pencereyi büyütmemesinin açık güvencesi |
| Profesyonel, cam, üç boyutlu ve hareketli tasarım | Görünüm `face` modülüne bırakılıyor | Tasarım kuralının ve hareketli göstergenin iş denetimiyle uyumu |
| Yalnızca ilgili sınamalar | 34 yeni vaka | Bazı vakalar kritik riskleri sınamıyor, bazıları yanlış sonucu bekliyor. |

### Tasarım hakkında özel hüküm

D §0 ve §1.2'nin GTK4 ile X11 kullanması, üç boyutlu ve hareketli cam görünümlü bir tasarımı kendiliğinden imkânsız hale getirmiyor.

420 × 60 sınırı çalışma göstergesine ait. Ana kutu için böyle bir sınırlama görmedim.

Ancak arka plandaki gerçek pencereyi bulanıklaştıran canlı cam görünümünün bu kurulumda hangi yöntemle elde edileceği denenmemiş. Göstergenin hareketinin modelin görüntüsünden ayrıştırılması da henüz çözülmemiş.

Tasarım kuralınız geçerli. İki yeni çizimden hangisini seçeceğinize ilişkin herhangi bir kabul varsaymadım.

### Sözleşmenin istenmeden genişlettiği noktalar

- Üç saniye içinde beliren pencereye otomatik işlem yetkisi vermenizi istemediniz.
- Aracın açtığı tarayıcıda habersiz mesaj gönderebilmesini istemediniz.
- Formdaki bütün uygulamaların aynı Tab sırasına sahip olduğunu varsaymasını istemediniz.
- Başka bir programın sizin adınıza Evet diyebilmesine izin vermediniz.
- Beş veya altı işaretçi hakkındaki sorunuz, eşzamanlı işaretçi sistemi kurma emri değildi. Sözleşmenin bunu ayrı bir geliştirmeye çevirmemesi doğru.
- Gizli masaüstü doğrudan kullanım yolu olarak tarif edilmemiş. Geliştirme denemeleriyle sizin günlük kullanımınız arasındaki ayrım korunmalı.

---

## 4. Okuduğum ve doğrulayamadığım malzeme

### Tamamını okuduklarım

- [DIRECT.md — incelenen sürüm](work/jobs/20261224-fast-hand/DIRECT.md), 256 satır ve 34 vaka.
- İki Hızlı El kararının ve tasarım kararının koşulları dahil tamamı.
- [Mevcut sözleşmenin](work/jobs/20261224-fast-hand/CONTRACT.md) günlük kullanım bölümü, §4.1, §7.1, §7.2, §7.4 ve §8.3.
- [İlk teknik inceleme raporu](work/jobs/20261224-fast-hand/master-direct-return.md).
- [Deneme programları](work/jobs/20261224-fast-hand/hidden-desktop/direct/) ve açıklama dosyaları.
- `ways.txt`, `ways.py` ve ana karar akışını oluşturan `asking`, `questions`, `work`, `permit`, `places`, `scene`, `watch`, `front`, `eye`, `run`, `control`, `client`, `wire`, `runlog` kaynaklarının uygulama bölümleri.
- Belirtilen akşam çalışmalarının JSON olayları, süre ve sonuç hesaplamaları için.

### İlgili bölümlerini okuduklarım

- Mevcut 1.400 satırlık sözleşmenin diğer bölümleri ve vaka tabloları.
- `fasthand.py`, `hand.py`, `desktop.py`, `windows.py`, `frontwindow.py`, `clipboard.py`, `guard.py`, `brain.py`, `saved.py` ve diğer yardımcı modüller.
- Mevcut testlerin adları, ilgili beklentileri, yardımcıları ve özellikle çelişki taşıyan sınamalar. 524 testin bütün gövdelerini tek tek okuduğumu iddia etmiyorum.
- Prototip farkındaki eklemeler ve değişen işlevler.
- Freefall'ın `loop.py`, `prompt.py`, `dispatch.py`, `session.py`, `ring.py`, `chatgpt.py`, `gate.py`, `local.py`, `base.py` ve ilgili yapılandırma bölümleri.
- Önceden oluşturulmuş yapay masaüstü deneme görüntüleri ve ses ölçüm sonuçları.
- [Akşam çalışma raporu](work/jobs/20261224-fast-hand/REPORT.md), hız ölçümü için kullanılan programlar ve deneme formu.

### Çalıştırmadan doğruladıklarım

```text
git log -1 -- tools/fast-hand
fc0ff899f

Freefall HEAD
9c4912d

Mevcut test çalışmasının saklanmış sonucu
Ran 524 tests in 173.814s
OK
```

İncelenen sözleşmenin çalışma dizinindeki dosya kimliği ile belirtilen commit içindeki dosya kimliği de aynı çıktı.

Saf Python hesaplamalarıyla tuş ayrıştırma, onay kararları, görüntü eşikleri, metni parçalara ayırma, Freefall mesaj ifadesi, çalışma süreleri ve ses ölçümlerini kontrol ettim.

### ⚠ UNVERIFIED — Bu incelemede doğrulanamayanlar

- Gerçek masaüstünde önerilen yeni aracın tüm davranışı.
- Sizin fare ve klavyenizin ayrı ayrı algılanması.
- Gerçek mikrofon, konuşma tuşu ve onay penceresinin birlikte çalışması.
- Astra ve Fast seviyesinin kullanılabilirliği, hızı ve kota etkisi.
- 16–19 saniyelik form doldurma tahmini.
- Prototipte başarısız olan 29 testin ayrıntılı dökümü.
- Ham sonuçları korunmamış denemelerin kesin zamanları.
- Yeni kutunun seçilecek görünümünün gerçek uygulaması.

Talimatınız gereği araç, beyin, masaüstü, mikrofon, ağ bağlantısı veya test takımı başlatmadım. Dosya değiştirmedim. İnceleme raporu dışında kayıt oluşturmadım.

**Son kararım:** Sözleşmeyi test yazarına göndermeyin. Önce yanlış hedefe işlem yapılmasını, onayın başka bir işlemde kullanılmasını ve yanlış sonucun başarı sayılmasını engelleyen hükümleri düzeltin. Bunlar çözülmeden kazanılacak birkaç saniye, aracın sizin adınıza bir kez daha yanlış işlem yapma riskine değmez.
