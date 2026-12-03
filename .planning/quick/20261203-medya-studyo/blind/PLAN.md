# DxB Medya Stüdyosu — Üretim Sistemi (plan)

3 Aralık 2026 · B43 (DxB Media Studio) ve B28 (reklam işi) için · henüz onaylanmadı, hiçbir şey kurulmadı.

## 0. Tek paragrafta

Stüdyo **tek bir üretim hattı** üzerinde çalışır. Hattın **dört kilidi** vardır (brif, dünya, tahta, görüntü); pahalı
üretim ancak dördü kapandıktan sonra başlar. Reklam türleri ayrı ayrı fabrikalar değildir: aynı hattın **altı dalından**
hangisinin "kahramanı" (insanı ya da ürünü) taşıdığına göre ayrılırlar. İnsan hareketi iki yoldan gelir: **yazılan
oyunculuk** (küçük hareketler, vuruşlar ve konuşma ritmi tek tek yazılır; çok kişili sahne film gibi ayrı çekimlerle
kurulur) ve **ödünç oyunculuk** (gerçek bir çekim hareketi taşır, görünen her şey değişir). Kalite üç katmanda ölçülür:
kod taban kusurları yakalar, görsel model olgu sorularını cevaplar, "gerçek çekim gibi mi" hükmünü yalnız sizin gözünüz
verir. Siz bir işe **iki kez** bakarsınız: tahtada (fiyat kartıyla birlikte) ve bitmiş taslakta.

## 1. Kapsam

**Kurulacak olan:** stüdyonun çalışma biçimi ve onu taşıyan beceriler (§11), kalite kapısı (§10), motor seçimi kuralı
(§9), kategori ve girdi tabloları (§5, §6), ilk kanıt filmleri (§13, Dilim 2).

**Bu planın kurmadığı:** stüdyonun ekrandaki sekmesi (B43'ün çizimi, B32), müşteri döngüsü ve fiyat listesi, Voice
Studio'nun kurulumu (B43'ün açık ayağı), Higgsfield/TopView sökümü (kendi sırasında), Galata ofisi benzeri canlı ofis
(yalnız kenara not: `watch/world/NOTES.md` §B; satır sizin sözünüzle açılır).

**Dokunduğu yerler:** yeni beceri dosyaları; iş klasöründe küçük ölçüm betikleri; B43 satır dosyasında eskimiş cümlelerin
düzeltilmesi ve bu işin notu. Eski sistemin kodu açılmaz. Stüdyo klasörünün ağaçtaki yeri Cumartesi yazılacak temel
planına bağlıdır; o belli olana kadar beceriler iş klasöründe durur, sonra bir kez taşınır.

## 2. Dayandığı kanıt

19 Opus · high el çalıştı; her biri yaptığını "izledim / yalnız transkript okudum" diye ayırdı. Toplam: sizin
gönderdiğiniz 8 video ve kanallardan seçilen 15 video baştan sona görüntüsüyle izlendi; 14 model karşılaştırması ve
yaklaşık 40 yöntem gösterimi kare kare bakıldı; ChatGPT sohbetinin 124 iddiası kaynağına karşı okundu. Dosyalar:
`watch/*/METHOD.md`, `research/R1…R7-*.md`, `research/CHAT-AUDIT.md`, `local/STUDIO-STANDING.md`.

**Bu kanıtın sınırları (tasarım bunları gizlemez):**
- Hiçbir elimiz **ses dinlemedi**. Ses, dudak uyumu ve Türkçe/Arapça konuşma hakkındaki her hüküm deneyicilerin kulağına dayanır.
- Yöntemlerin bir kısmı tek kaynakta gösterilmiştir; aşağıda "tek kaynak" diye işaretlidir.
- Kendi kartımızdaki tek değişkenli ölçüm (hızlandırıcılı 8 adım ile tam 20 adım) **koşamadı**: makinenin belleği yetmedi (§13, Dilim 0).
- Güzellik/cilt bakımı, moda/giysi deneme ve "yalnız site adresi veren müşteri" için birinci elden premium yapım dökümü bulunamadı.
- Fiyatlar 3 Aralık 2026'da okunmuştur; modeller ve fiyatlar hızla değişir, yönlendirici fiyatı iş geldiğinde okur (onaylı platform planınız).

## 3. Sistem: tek hat, dört kilit, altı dal

### 3.1 Hat

```
BRİF KİLİDİ → DÜNYA KİLİDİ → TAHTA KİLİDİ ──(siz: 1. bakış + fiyat kartı)──→ GÖRÜNTÜ KİLİDİ
     → ÜRETİM (kapsama, önce taslak) → KURGU + SES → BİTİŞ → SON KAPI ──(siz: 2. bakış)──→ büyütme ve teslim
```

| Aşama | Ne yapılır | Kim karar verir | Dayanağı |
|---|---|---|---|
| **1. Brif kilidi** | Tek sayfa: tek mesaj ("izleyen şunu düşünmeli: …"); **değişmezler listesi** (her çekimde aynı kalacak yüz, ürün, logo, renk, kostüm); teslimatlar (oranlar, süreler, diller) şimdi yazılır; müşterinin verdiği her şeyin dökümü; **her çekimin türü işaretlenir**: üret / gerçek çekim / 3D / kod (yazı, arayüz) / bindirme | Yönetici oturum | 1stdecember, Nasravi: "en pahalı hata, kilitli tahta olmadan üretmek" |
| **2. Dünya kilidi** | **Referans takımı**: her kişi (ve her kostüm/yaş hâli), ürün (iki sayfa: biçim ve etiket), her mekân bölgesi, her aksesuar, her ses için sayfa; her çekime değişmeden yapıştırılan **görünüş paragrafı** | Yönetici oturum; kod yüz ve ürün benzerliğini ölçer | Lume: "filmde görünen her ayrıntının bir sayfası olur"; kaye, Jack, Lundström sayfa düzeni; Invideo iki sayfalı ürün |
| **3. Tahta kilidi** | Storyboard ve zamanlı çekim listesi; her çekimin bir işi var. Kamera ya da yerleşim zorsa **Blender maketi** bu aşamanın parçasıdır. Yaratıcı işte üç yön çıkar, biri seçilir | **Siz** (müşteri işinde müşteri): tahta, oyuncu ve görünüş sayfaları, ücretli motorun adı ve fiyatı **tek kartta** | Beğendiğiniz storyboard uygulaması (20 Kasım); Lundström maketi müşteriye kredi harcamadan önce gösteriyor |
| **4. Görüntü kilidi** | Her çekimin başlangıç karesi ya da referans seti üretilir, parlaması alınır, kod ve yöneticinin gözü bakar. Bundan sonra tasarım değişmez; değişiklik sahneyi sıfırlar | Yönetici oturum | 1stdecember: "video üretimi prodüksiyondur, yeniden tasarlama yeri değildir"; kilitleyince çekim başına 3–5 üretim, kilitlemeyince 20–27 |
| **5. Üretim** | **Kapsama** olarak: çekim başına 3–4 deneme; her üretime tek zor iş; önce düşük çözünürlüklü taslak (Kanun D). Düzeltme zamanlı notla: "2. saniyede şu; başka hiçbir şeyi değiştirme". Hata doğduğu yerde düzeltilir (sayfada, makette ya da prompt'ta), zar atarak değil | Kod kapısı tabanı eler; geçen her deneme kurguya aday gider. **Tek tek deneme onaylanmaz** | Rourke, Lundström (47 saniye, 7 üretim, ~32 $), 1stdecember |
| **6. Kurgu ve ses** | Film burada yapılır: deneme "işini yapıyor mu" diye seçilir; ek yeri kesmeyle saklanır; karşı replik dinleyenin üstüne bindirilir; kesmelerin altına tek kesintisiz oda sesi serilir, efekt sesleri kısılır | Yönetici oturum | Nasravi: "filmler prompt'ta değil kurguda yapılır" (çekimlerin %60–70'i atılır); Beethoven sahnesi |
| **7. Bitiş** | Gerçek paket, logo, yazı ve arayüz **bindirilir** (yazı asla modele çizdirilmez); renk gerçek çekime **ölçülerek** eşlenir; gren en son, teslim çözünürlüğünde; oran, süre ve dil sürümleri | Yönetici oturum | Rourke'un sayıyla renk eşlemesi; Toyota reklamındaki renk zinciri; modeller yazıyı bozuyor ("HIAS", "CUKL8") |
| **8. Son kapı** | Kod raporu ve on iki maddelik gerçekçilik bakışı; sonra **bitmiş yerel taslak** size gelir (KANUN B). "Evet"inizden sonra büyütme istenir (Kanun D) ve teslim edilir | **Siz** | 1stdecember'ın on iki maddesi; KANUN B ve D |
| **9. Öğrenme** | İşteki her düzeltme, hatanın doğduğu aşamanın becerisine yazılır; kabul ve retleriniz kalibrasyon setine eklenir | Yönetici oturum | Anthropic'in beceri konuşması ("30. gün, 1. günden iyi") |

**Bürokrasi neden yok:** arada onay töreni yoktur. Siz iki yerde bakarsınız; geri kalan kapılar koddur ve saniyeler
sürer. ChatGPT'nin son hâli 14 adımlı ve çift onaylıydı.

### 3.2 İşin derinliği (misyon: "her iş hak ettiği derinlikte")

| Derinlik | Ne zaman | Hattan ne kullanır | Sizin bakışınız |
|---|---|---|---|
| **Hızlı** | Takımı hazır müşteriye UGC, varyant, yerelleştirme; 20–50 dolarlık işler | Brif → (hazır takım) → üretim → kurgu → son kapı | Bir kez: bitmiş taslak |
| **Standart** | Çoğu reklam | Bütün hat, maketsiz | İki kez |
| **Premium** | Marka filmi, çok kişili sahne, zor kamera, büyük müşteri | Bütün hat, maket ve ödünç oyunculuk dahil | İki kez |

### 3.3 Altı dal — kahramanı ne taşıyor

| Dal | Hareket ya da doğruluk nereden gelir | Ne zaman | Bilinen sınırı |
|---|---|---|---|
| **A. Yazılan oyunculuk** | Referans sayfaları ve oyunculuk yazımı (§7) | UGC, yaşam sahnesi, diyalog, marka filmi — varsayılan | Tek çekimde fiziksel temas (bardak, el sıkışma) bozulur; uzun diyalogda duraklamalar sıkışır |
| **B. Ödünç oyunculuk** | Gerçek bir çekim (çalışanın ya da müşterinin telefon çekimi, lisanslı görüntü) hareketi taşır; kişi, kıyafet, mekân değişir | Yakın planda gerçek insan oyunculuğu şart olduğunda | Çatık kaş ve uç ağız biçimleri **her araçta** kayboluyor; dokunulan nesne için "bunu koru" satırı gerekir; bir örnekte en az 21 deneme sürdü |
| **C. Gerçek görüntü + yapay dünya** | Müşterinin gerçek ürünü ya da kişisi çekilir; çevre üretilir | Ürün doğruluğu, kurucu/sözcü, emlak ve otel | Bir çekim gerekir (telefon yeter) |
| **D. 3D ile yönetilen** | Blender maketi kamerayı, zamanlamayı ve yerleşimi sürer; ya da ürün ve ekran tamamen 3D kurulur | Zor kamera, araba, ürünün içi, uygulama ekranı | Maket **oyunculuk taşımaz**: mankenin yanlış dirseği finale aynen geçer |
| **E. Kod katmanı** | Yazı, logo animasyonu, arayüz, grafik kodla (mevcut motion-graphics becerisi) | Her işte, görüntü kilitlendikten sonra | — |
| **F. Hacim ve sürüm** | Kilitli takımdan toplu üretim; dil ve oran sürümleri | UGC serileri, çok pazarlı işler | Dil: §7.4 |

Bir film birden çok dal kullanır: ana çekim B'den, ara çekimler A'dan, paket yakın planı C'den, son yazı E'den gelebilir.

## 4. Bir müşterinin hikâyesiyle

Bir ayakkabı markası altı ürün fotoğrafı gönderir; 30 saniyelik, iki arkadaşın konuştuğu bir reklam ister.

1. **Brif (aynı gün):** tek mesaj yazılır. Değişmezler: ayakkabının biçimi ve logosu, iki oyuncunun yüzü. Çekimler
   işaretlenir: iki kişilik konuşma "üret"; ayakkabının yakın planı "gerçek fotoğraftan + bindirme"; son yazı "kod".
2. **Dünya:** iki oyuncu için üçer görünüşlü sayfa (gri fon, gözenekleri gösteren yakın plan); ayakkabı için biçim
   sayfası ve müşterinin kendi fotoğrafından logo sayfası; mekân karesi; görünüş paragrafı.
3. **Tahta:** 8 çekimlik storyboard. Konuşma film gibi kurulur: bir ana çekim, iki omuz üstü açı, iki tekli. Önünüze
   tek kart gelir: tahta, iki oyuncunun sayfası, "Seedance 2.5, yaklaşık 70–90 dolar". **Siz evet dersiniz.**
4. **Görüntü kilidi:** 8 başlangıç karesi; yüz ve ayakkabı kodla ölçülür.
5. **Üretim:** her çekimde tek kişi konuşur; dinleyene bir iş verilir (bağcık bağlar). Çekim başına 3–4 deneme, önce
   taslak çözünürlükte. Kod kapısı yanlış yüzü, bozuk logoyu, senaryodan sapan repliği eler.
6. **Kurgu ve ses:** replikler dinleyenin tepkisinin üstüne bindirilir; tek oda sesi; ayakkabının yakın planına gerçek
   fotoğraf yerleştirilir; marka yazısı kodla.
7. **Son kapı:** bitmiş taslak önünüze gelir. **Siz bakarsınız.** Evet derseniz büyütülür; 15 saniyelik ve dikey
   sürümler çıkar.

Bize kazandırdığı: müşteri iki kez bakar, biz zor kararı ucuz aşamada veririz. **Kuruldu mu:** hayır; bu plan onu kurar.

## 5. Reklam türüne göre

Kanıt gücü: **G** = birden çok bağımsız kaynakta gösterilmiş · **T** = tek kaynak · **Ç** = çıkarım, kanıt yok.

| Tür | Dal | Önce kilitlenen | Motor (bugünkü kanıtla) | Türe özgü kural | Kanıt |
|---|---|---|---|---|---|
| Telefon tarzı UGC, tanıklık, kutu açma | A (yüz yakınsa ve gerçek oyunculuk isteniyorsa B) | Oyuncu, ürünün eldeki görünüşü, metin | Wan 3.0 standart; Seedance 2.5 yakın. Yerel H3 yalnız yüzün yakın olmadığı çekimde | Tek kesintisiz çekim; telefon kusurları ve yasak listesi uzun yazılır; "photorealistic" yazılmaz; büyütme çoğu zaman yok | G |
| Konuşan kurucu, uzman, sözcü | C ya da B (kişinin kendi telefon çekimi) | Rıza, yüz, ses | Çekime göre | Uzun replikte dudak uyumu en zayıf halka: kısa replik, çok kesme | G |
| Ürün kahramanı, masaüstü, makro, sıvı, yemek | C + D | Paket biçimi, etiket, gerçek renk | Temiz karşılaştırma bulunamadı; iş başına denenir | Etiket yazısı prompt'a girmez; okunması gereken her anda **gerçek paket** bindirilir ya da ona kesilir | G (yöntem), motor için kanıt yok |
| Yaşam sahnesi (insan + ürün) | A | Kişiler, mekân bölgeleri, ürün | Seedance 2.5 (süreklilik) | "Yaşanmış" mekân: ışık kaynakları somut, kusurlar bırakılır | G |
| 2–3 kişilik konuşma, skeç | A (film gibi kapsama); her taraf için B mümkün | Her yüz, her ses, set karesi | Seedance 2.5; 30 saniyelik tek çekimde Kling 4.0 zamanlamayı en iyi tutuyor | §7.2'nin tamamı; fiziksel temas ayrı çekim | G |
| Sinematik marka filmi | A + D | Görünüş, renk, kahraman | Seedance 2.5 | Fikir önce gelir; ödül alanlar tek bir gerçek şeyi çapa yapıyor | G |
| Otomotiv, hız, imkânsız kamera | D | Aracın biçimi | Maket referansıyla Seedance 2.5 | "Kamera ve fizik maketle birebir; görünüşü asla kopyalama" | G |
| Emlak, otel, seyahat | C | Gerçek odalar | Gerçek görüntü üstüne | Uydurma oda ya da özellik **yasak** (ilke: sunduğumuz gerçektir) | T |
| Uygulama, yazılım, ekran | D + E | Gerçek arayüz görüntüleri | Blender + kod; insanlı sahne A | Ekran yazısı modele çizdirilmez | G |
| Gerçeküstü, efekt, "imkânsız" | A ya da gerçek görüntü üstüne | — | Wan 3.0 ve Seedance 2.5 yakın | Karmaşık hareket iki üretime bölünür | G |
| Animasyon, stilize | A (kilitli stil sayfalarından) | Stil kitabı | İşe göre | "Sevimli ortalama"ya kaymaya karşı stil sayfası | T |
| Motion graphics, kinetik yazı | E | Marka yazı tipi ve renkleri | Kod (mevcut beceri) | — | G (bizde kurulu) |
| Belgesel, tarihî canlandırma (holdingin kendi kanalları) | A | Dönem doğruluğu, kişi sayfaları | Seedance 2.5; yerel H3 değil | Yüzler küçük ya da dönük tutulur; uzun filmde yüz kayması baş risk (Bedir'in kusuru) | T |
| Güzellik, cilt bakımı | C ya da B (gerçek yüz) | Yüz, ürün, iddialar | — | **Kanıtlı reçete yok.** İlk işte denenerek kurulur | Ç |
| Moda, giysi | C (gerçek model/giysi + yapay dünya) | Kumaş, kalıp, desen | — | Tek gösterimde desenin boyu değişti. **Kanıtlı reçete yok** | Ç |
| Yerelleştirme (aynı film, çok dil) | F | Ana film | Dile göre (§7.4) | Oranlar ve diller brifte kararlaştırılır; dikey sürüm çoğu zaman ayrı üretimdir | G |

## 6. Müşterinin verdiğine göre

| Müşteri ne verdi | Hatta ne değişir |
|---|---|
| Senaryo ya da yalnız bir istek | Tahta aşaması büyür: üç yön, biri seçilir |
| Ürün fotoğrafları | İki sayfa yapılır (biçim; etiket düz serilmiş). Fotoğrafta sert ışık varsa nötr bir ana kare üretilir. Okunacak anlara gerçek fotoğraf bindirilir |
| Sitesinden alınan resim ve yazı | Aynısı; ek kural: sitede yazmayan hiçbir iddia reklama girmez, her iddia sitedeki yerine bağlanır. Görseller sitenin kendi kaynağından tam çözünürlükte alınır |
| Çekebileceği gerçek ürün | En iyi durum. Müşteriden kısa bir çekim listesi istenir (birkaç açı, yumuşak ışık, elde tutuş); dal C açılır |
| Mevcut film ya da ham görüntü | Görüntü üstüne değişiklik; hareket gerçek kalır (dal B/C) |
| Gerçek sözcü ya da kurucu | Önce rıza; sonra telefon çekimi ve 4–30 saniyelik ses örneği |
| Marka kılavuzu, logo, yazı tipi, müzik | Logo ayrı varlık; yazı kodla; müzik sizin kararınızla (ilk müşteride) |
| Yalnız site adresi | Otomatik araçlar yanlış logo ve renk getiriyor (gösterildi). Marka paketi siteden çıkarılır ve tahta kartında **müşteriye doğrulatılır** |

**Sınır:** başkasının videosundan ya da fotoğrafından izinsiz kare ve oyunculuk alınmaz. Hareket kaynağı yalnız bizim
çektiğimiz, müşterinin verdiği ya da lisansı okunmuş görüntüdür.

## 7. İnsan hareketi ve oyunculuk

### 7.1 Tek kişi — yazılan oyunculuk

tek-1'de bulduğumuz yedi fark bugün Kling ve ByteDance'in kendi resmî kılavuzlarında ve izlenen yapımcılarda aynen var. Beceri şu kalıbı yazdırır:

1. **Duygu kelimesi yok; görülen ve duyulan 2–4 küçük işaret var** (yutkunma, omuzda nefes, bakışın kayması).
2. **Vuruşlar sırayla ve süreyle** ("yarım saniyelik gülüş"); her kelimeye bakış yönü.
3. **Konuşmanın ritmi:** duraklama, yarım kalan kelime; duraklamanın sebebi yazılır.
4. **Kişi yaşanmış gibi:** yaş, yorgunluk, eski kıyafet, oraya neden geldiği.
5. **Mekân, ışık ve ses somut:** iki farklı ısıda ışık, çelikte parmak izi, koridor yankısı.
6. **Kameranın kusurları ve yasak listesi** (telefon işinde uzun; sinema işinde mercek ve operatör davranışı).
7. **Ürün referanstan ayrılır:** "resimden yalnız şişe alınır".
8. **Kaskatılığa karşı tek satır:** "gevşek, doğal, küçük ağırlık kaymaları, doğal göz kırpma, hafif nefes".
9. **Tek kesintisiz çekim ve tam kalite** — parça parça üretip eklemek değil.

Düzeltme döngüsü: zamanlı not ("2. saniyede…, başka hiçbir şeyi değiştirme"); "bozulmaya devam ediyorsa daha basit
anlat"; doğru çıkınca kilitli prompt üç kez koşulur ve en iyi parçalar birleştirilir.

### 7.2 İki ve üç kişi — film gibi kapsama (üç bağımsız örnekte kare kare izlendi)

1. Set ve kişiler **önce durağan karelerle** kilitlenir; açılar o karelerden türetilir; bakış çizgileri bağlanır.
2. **Her çekimde tek kişi konuşur.** Dinleyene bir iş verilir.
3. **Tepkiler ayrı çekimdir;** karşı tarafın repliği kurguda bu tepkinin üstüne bindirilir.
4. Prompt'a konuşma sırası ve susma yazılır: "konuşmayan susar, dudaklarını kapatır". Bir testte 17 repliğin 17'si doğru ağza gitti.
5. Dinleyen yine de dudak oynatıyorsa kameraya sırtı dönük kurulur ya da replik kadraj dışından gelir.
6. **Süreklilik kilitleri bloğu** her çekime girer: kişinin durumu ve duygusu, aksesuarı hangi el tutuyor, ekran yönü, bakış çizgisi, kim ne zaman ses çıkarıyor.
7. **Fiziksel temas diyalog çekimine konmaz;** kendi orta çekimi olur. Saça ve omuza dokunma tutuyor; nesne alıp verme tutmuyor.
8. Üç kişide: ana çekim + ikili çekimler + tekliler; fazla yüzler küçük ya da dönük.
9. Çekim boyu 2–13 saniye. 30 saniyelik tek çekim yalnız temassız konuşmada ve brif isterse.

**Bugün çözülmemiş olan:** ayrı üretilen çekimler arasında yüz ve kostüm kayması (üç kişide belirgin); yazılan
duraklamaların sıkışması; yakın planda gerçek iki kişilik oyunculuğun taşınması. Bunlar planda risk olarak durur.

### 7.3 Ödünç oyunculuk

- **Aynı kişi, yeni kamera açıları:** tek gerçek çekimden çok açı. Prompt: "@Video1'deki her şeyi aynı tut; yalnız kamera değişsin". Beden hareketi kare kare gerçek çekim.
- **Yeni kişi:** karelerin gösterdiği en iyi sonuç yerel H3 ailesinde (karakter değiştirme eklentileri). Bağımsız bir deneyici bizim kartın aynısında (5060 Ti, 16 GB) 9 saniyeyi yaklaşık 300 saniyede yaptı. En iyi yakın plan örneği yapımcının kendi tanıtımıdır; gerçekçi insan yüzüyle bağımsız test bulunamadı (tek kaynak).
- **Sürücü çekim tarifi** (12 kural, `research/R5-BORROWED.md` §3): tek kesintisiz çekim, 5–12 saniye, final gibi kadraj, gözlük yok, erken bir anda dişler görünür, gerçek boyutta aksesuar.
- **Sınır:** kaş ve uç ağız biçimleri kaybolur. İnce yüz oyunculuğu gereken çekimde dal A'nın yazılan oyunculuğu Seedance 2.5 ile daha iyi sonuç verebilir; iş başına denenir.

### 7.4 Konuşma ve dil

- Ses kararlarınız aynen durur: tek ölçü insandan ayırt edilemeyen ses; her müşteri videosunda motorun sesi ile klon karşılaştırılır, iyisi kalır.
- **En gerçekçi görüntü modeli ile en iyi konuşan model aynı değil.** Seedance 2.5 görüntüde önde; Türkçede tek bir testte en kötü, Arapçada üç bağımsız kanalda son. Arapçada H3 ve Wan 3 Prime iyi çıkmış. Türkçeyi hiçbir model resmen listelemiyor.
- Bu yüzden **dil ayrı bir seçim eksenidir** ve Türkçe/Arapça konuşmalı ilk işte ses, **kendi dinleme testimizle** seçilir. Dinleyen sizsiniz; elimizdeki hiçbir araç bunu güvenilir ölçmüyor.
- Ses kuru tasarlanır, odası prompt'a yazılır; kesmelerin altına tek oda sesi serilir. Sesi "aynen kullanılacak diyalog kaydı" diye bildirmek ve hareketi saniyeye değil repliğe bağlamak, araya giren duraklamayı düzeltmiştir (tek kaynak, duyulmadı).

## 8. Cilt, sakal ve gerçek görünüş

Sebep sırasıyla, kanıtıyla:

1. **Parlaklık ilk karede başlar; video modeli onu her karede yeniden çizer.** Bizim modelimizde (H3) ölçüldü: kare harekete geçmeden yüzdeki parlamayı alan basit bir filtre parlaklığı %28 düşürdü, çilleri korudu (tek kaynak, ölçümlü; ikinci bir yapımcı aynı sebebi söylüyor).
2. **Kelime:** "photorealistic" yazılmaz (iki ayrı test); ortam adlandırılır ("telefon çekimi", "film karesi"). "Kusursuz", "ışıltı", "nemli" yasak; "mat cilt, görünür gözenek, ayva tüyü, hafif düzensizlik" yazılır.
3. **Hızlandırıcı:** H3'te 4 adımlık hızlandırıcı cildi yağlı yapıyor (tek kaynak + kendi denemelerimizin hepsi onunla koşmuş). Bizim kartımızda tek değişkenli ölçümü Dilim 0'da.
4. **Yüz kadrajda büyük** olmalı; küçük yüz erir.
5. **Çözünürlük ve model:** yerel H3'ün açık ağırlıkları 768p'de çalışıyor, 2K modülü yayımlanmamış. Sakal aynı çözünürlükte H3'te boyanmış bir kütle; Wan 3.0 ve Kling 4.0 tek tek kıl çiziyor. **Sakallı ve yakın yüzlü çekim yerel H3'e verilmez.**
6. **Bitiş:** büyütücü gerçek çekimden keskin yapmamalı (SeedVR2 bir testte 4,4 kat keskinlik ölçüldü; doğru ayar: 7B modeli, uzun kare penceresi, renk düzeltmesi, önce hafif bulanıklık). Renk ölçülerek gerçek çekime çekilir; siyahlar kaldırılır; gren en son.
7. **Kullanılmayacaklar:** "yakın çekim yüz gerçekçiliği" LoRA'sı (güzellik filtresi gibi; ölçüldü), kare kare yüz onarımı (titretir), yüzde kare çoğaltma.
8. **Gerçekçilik LoRA'sı** (ChatGPT'nin önerdiği): rengi ve kadrajı filme benzetir, gözenek üretmez, ince ayrıntının %8–12'sini kaybettirir. Tek başına çare değildir; Dilim 0'ın ölçümünden sonra yerine karar verilir.

**Kanıtı olmayan:** sakal titremesi için sınanmış bir düzeltme; telefon kusurlarını sonradan ekleme.

## 9. Motorlar ve üç hat

"Önce kendi kartımız; ücretli yol fiyatıyla söylenir, satın alma sizde" kararınız aynen durur. Kanıt, bu kararın **nerede** geçerli olduğunu gösteriyor:

| Hat | Ne için | Neden |
|---|---|---|
| **Kendi kartımız** (H3, 16 GB, 768p) | Taslak, tahta canlandırması, yüzün yakın olmadığı UGC ve ucuz işler, ödünç oyunculuk, kod tabanı kapısı | Ücretsiz. Sınırları ölçüldü: 768p; boyanmış sakal; makine başka iş koşarken belleği yetmiyor (bugün 22 GB boşta, model 27 GB istedi) — bu yüzden iş sıraya alınır ve göndermeden önce bellek ölçülür |
| **Doğrudan API** (onaylı platform planınızdaki bağlantılar) | "Gerçek çekim" diye okunacak her yüz yakın planı, diyalog, marka filmi | En iyi modeller kapalı ağırlıklı; kiralanamaz, yalnız API ile gelir |
| **Kiralık GPU** | Bitiş tezgâhı: uzun pencereli büyütme, LoRA eğitimi, hacimli 768p iş | Açık modelin tavanı 768p olduğu için kiralık makine **Seedance ya da Wan 3 kalitesi vermez**. İş gerektirdiğinde fiyatıyla önünüze gelir |

**GPU sorunuzun cevabı:** premium kalite kiralık GPU'dan gelmiyor; API'den geliyor ve işin fiyatı yanında küçük
kalıyor. 30 saniyelik reklam (8 çekim × 4 saniye × 3 deneme = 96 saniye üretim): Seedance 2.5 ile 65 $, Wan 3.0 Prime
24 $, Kling 4.0 20 $, Wan 3.0 13 $. Kilitsiz çalışan bir yapımda bunun 5–8 katı harcanır; hattın kilitleri tam bunu önler.

**Motor kuralı:** motoru çekimin türü ve dili seçer (§5, §7.4); bir verdiğiniz o işin geri bildirimidir, kural olmaz
(kayıtlı kararınız). Kanıtın bugün gösterdiği: Wan 3.0'ın Prime sürümünün standart sürümden daha gerçekçi olduğu
gösterilmemiş (tek kör test 2–1 standart lehine).

**TopView:** düşük fiyatı yalnız yıllık peşin pakette ve elle, web sayfasından geçerli; API'den kullanılamıyor.
Kayıtlı kararınızdaki yeri (ücretli yedek) değişmez; otomatik üretimin ana yolu olamaz.

## 10. Kalite kapısı

**Dayandığı ölçüm:** en iyi görsel model "iki klipten hangisi daha gerçekçi" sorusunda %48,6 tutturdu (yazı tura %50),
insan uzman %86. Modeller hoşgörülü: bir testte kliplerin %71'ine "gerçek" dediler.

| Katman | Ne yakalar | Nasıl | Ne zaman |
|---|---|---|---|
| **1. Kod** (insansız) | Sizin "hiç konuşulmayacak" dediğiniz taban: yanlış yüz, bozuk paket ve yazı, senaryodan sapan replik, donmuş ya da siyah kare, beklenmeyen kesme, dosya ve ses seviyesi | Yüz benzerliği, ürün benzerliği, yazı okuma, konuşmayı yazıya dökme, ffmpeg | Her başlangıç karesinde ve her denemede |
| **2. Görsel model** (olgu soruları) | Brife uyum: ürün sahnede mi, hareket yapıldı mı, kıyafet doğru mu, dinleyen dudak oynatıyor mu | Madde madde evet/hayır, saniyede en az 10 kare, yüz ve el kırpılarak; **"en gerçek hangisi" sorulmaz** | Her denemede; maliyeti ~0,03 $ |
| **3. Göz** | "Gerçek çekim gibi mi" | Yönetici oturum on iki maddeyle bakar (yürüyüş, eller, yüzler, gözler, ağırlık, arka plandaki insanlar, giysi, nesneler, perspektif, doku, ışık, biçim bozulması); **hüküm sizin** | Yalnız bitmiş filmde |

**Kalibrasyon:** yayımlanmış eşikler birbirini tutmuyor. Eşikler sizin verdiklerinizle kurulur: tek-1 (beğendiğiniz),
solo ve ekip-1 (reddettiğiniz), Bedir (çok kötü), OutletEuro OE-003 (kabul edilebilir). Sonraki her "wow" ve her ret
sete eklenir.

**Sınanmış ölçüsü olmayanlar** (bu yüzden 3. katmanda kalır): cilt parlaması, ölü göz, "yapay zekâ rengi", ağır çekim
süzülmesi. Dudak uyumu puanı insan tercihiyle uyuşmuyor; yapay zekâ dedektörleri kapı olarak kullanılmaz.

## 11. Stüdyonun kendi dünyası

Persona yok, koltuk yok. Bir stüdyo işini bir yönetici oturum yürütür; parçaları ellere verir; uzmanlık **becerilerde** durur. Her beceri, izlenen kanıttan yazılır ve içinde hangi videonun hangi saniyesine dayandığını taşır.

| Beceri | İşi | Ana kaynağı |
|---|---|---|
| `studio-brief` | Brif kilidi: tek mesaj, değişmezler, çekim türleri, derinlik ve dal seçimi | 1stdecember, Nasravi |
| `studio-kit` | Referans takımı: kişi, hâl, ürün (iki sayfa), mekân, aksesuar ve ses sayfaları; görünüş paragrafı; müşteri başına saklanan takım | Artlist'in iki becerisi (elimizde), kaye'in iskeleti, Lume, Invideo |
| `studio-board` | Storyboard, zamanlı çekim listesi, üç yön, onay kartı (fiyatla) | Beğendiğiniz storyboard uygulaması; Lundström |
| `studio-previs` | Blender maketi: Claude Blender'ı kutunun içinde sürer; gri video ve maket kamerasından mekân kareleri | Artlist, Kieft, Lundström (üçü de izlendi) |
| `studio-performance` | Oyunculuk yazımı: tek kişi kalıbı, diyalog kapsaması, süreklilik kilitleri, susma sözdizimi | tek-1; Rourke; Jack; üretici kılavuzları (kelimesi kelimesine elimizde) |
| `studio-borrowed` | Sürücü çekim tarifi; aynı kişiye yeni açı; yeni kişiye değiştirme | Rourke; R5 |
| `studio-shoot` | Üretim: motor seçimi, taslak-sonra-final, kapsama, zamanlı düzeltme notu, hatayı doğduğu yerde düzeltme | Rourke, Lundström, kaye |
| `studio-gate` | Kalite kapısı: kod ölçüleri, olgu soruları, on iki madde, kalibrasyon seti | R6; 1stdecember |
| `studio-cut` | Kurgu ve ses: seçme, ek yerini saklama, bindirme, oda sesi (OpenMontage üzerinde) | Onur Naci'nin kurgu videosu; Beethoven sahnesi |
| `studio-finish` | Bindirme (paket, logo, yazı, arayüz), ölçülü renk, gren, büyütme, sürümler | Rourke (sayıyla renk); Toyota renk zinciri; R2 |

**Kurallar (Anthropic'in beceri konuşmasından, bizde eksik olabilecekler):** her düzeltme becerinin dosyasına geri
yazılır; becerinin adı ve tek satırlık açıklaması kullanılıp kullanılmayacağını belirler; uzun beceri, gerektiğinde
okunan dosyalara bölünür; belirli aralıklarla satırlar silinip ölçülerek geri eklenir.

**Mevcutlarla ilişkisi:** `dxb-motion-graphics` dal E'nin becerisidir, aynen kalır. `kisayol` dolabındaki 202 reçete
aday olarak kalır; bir reçete ancak sizin "wow" dediğiniz bir işten sonra kalıp olur. OpenMontage kurgu hattıdır.

## 12. ChatGPT'nin Master Workflow v1'i

**Alınan (doğru ve kanıtlı):** model, sağlayıcı, reçete ve kanal ayrı eksenlerdir; ürün gerçeği oyuncudan ve
atmosferden ayrı tutulur; her çekim ayrı yönlendirilir; tek bir evrensel filtre yoktur; "4K gerçekçilik demek
değildir"; ölçü "üretilen saniye" değil "kabul edilen saniye başına maliyet"tir; Luma'da "önce başlangıç karesini
düzenle" kuralı.

**Düzeltilen:**
1. 14 "reçete" reklam türü değil, üst üste binen teknik şeritleri; hiçbirinde bir çalışanın uygulayabileceği yöntem yok. → Tek hat, altı dal, tür ve girdi tabloları, yazılı yöntemler.
2. 14 adım ve çift onay. → Dört kilit; siz iki kez bakarsınız.
3. "Bağımsız değerlendirici" rolleri. → Ölçüm, görsel modelin gerçekçiliği yargılayamadığını gösteriyor; üç katmanlı kapı.
4. En çok istediğiniz konu, insan hareketi ve çok kişili konuşma, tek satır ve araç listesiydi; olmayan bir özelliği ("Kling 4.0 Motion Control") adlandırıyordu. → §7.
5. Blender 14 şeritten biriydi. → Onayladığınız gibi tahta aşamasının parçası; sınırı yazılı (oyunculuk taşımaz).
6. H3 + LoRA'yı yalnız kiralık makineye gönderiyordu; reçete 16 GB'da çalışıyor. Asıl şüpheliyi (hızlandırıcı) görmedi.
7. Model tercihleri 5–8 saniyelik tek klibe dayanıyordu; "iki kişilik diyalog" klibi tek kişilikti. → 14 test, 15–30 saniyelik örnekler.
8. Maliyet: "kiralıkta 132 $ / TopView'de 2.300 $" karşılaştırması yanlış birimlerle kurulmuştu. → §9.
9. Dil, ses, kurgu ve yerel makinenin gerçek sınırı yoktu.
10. Araştırma gösterimleri (GEN3C, DiffusionRenderer, Wan-Move) üretim yolu gibi listelenmişti. → Çıkarıldı; reklam üretiminde kullanıldığı gösterilmedi.
11. Reçete numaraları (R01–R14) B43'ün kendi R kurallarıyla çakışıyordu.

## 13. Sıralı adımlar

Her dilim kendi başına biter, doğrulanır ve kaydedilir.

**Dilim 0 — ücretsiz ölçümler (kendi kartımız, para yok)**
- (a) tek-1'in isteği aynı kalır, yalnız hızlandırıcı çıkar: 8 adım ↔ tam 20 adım (istekler hazır; bellek 30 GB boşalınca). Sonra 25 adım ve "referansı en yüksek sadakatle tut".
- (b) Kod kapısının ölçüleri beş kalibrasyon klibinde koşulur; eşikler yazılır.
- (c) Blender MCP kutunun içinde kurulur; tek bir maket ve gri video üretilir.
- (d) Parlaklık filtresi ve kelime kuralı tek bir yerel karede önce-sonra ölçülür.
- *Doğrulama:* yan yana kare tabloları ve ölçüm çizelgesi; hükmü sizin gözünüz verir.

**Dilim 1 — çekirdek beceriler:** `studio-brief`, `-kit`, `-board`, `-performance`, `-shoot`, `-gate`, `-cut`, `-finish` yazılır.
- *Doğrulama:* her beceri, taze bir elin yalnız o beceriyle bir örnek parçayı çıkarmasıyla sınanır; kör denetim.

**Dilim 2 — üç kanıt filmi** (vitrin için de kullanılır)
1. Telefon tarzı UGC, 15 saniye, ürün elde: kendi kartımız ile Wan 3.0 yan yana.
2. İki kişilik konuşma, 20–30 saniye: kapsama yöntemi, Seedance 2.5; bir sürümü Türkçe.
3. Ürün kahramanı, 15 saniye: gerçek paket bindirmeli.
- Ücretli motor tavanı: **150 $** (hesap: ~13 $ + ~70 $ + ~12 $, deneme payıyla). Yükleme sizin tıkınız; kart Dilim 2 başında fiyatıyla gelir.
- *Doğrulama:* üçü de bitmiş taslak olarak önünüze gelir; verdiğiniz hüküm kalibrasyon setine girer; Türkçe sürümü siz dinlersiniz.

**Dilim 3 — ödünç oyunculuk ve maket hattı:** `studio-borrowed`, `studio-previs`; telefonla sürücü çekim; yerel karakter değiştirme eklentisi.
- *Doğrulama:* tek gerçek çekimden çok açılı bir sahne ve bir kişi değiştirme, yan yana.

**Dilim 4 — hacim ve açık kategoriler:** yerelleştirme hattı; güzellik ve moda için ilk reçeteler, gerçek bir işle.

**Kayıt:** B43 satır dosyasında "16 koltuklu yol kuruldu ve kabul edildi" cümlesi bugünkü gerçeğe göre düzeltilir; her dilim bitince satıra tek tarihli not düşülür.

## 14. Riskler

| Risk | Karşılığı |
|---|---|
| "Gerçek çekim gibi" hükmünü makine veremiyor | Hüküm sizde; kalibrasyon seti her bakışınızla büyür |
| Ayrı çekimler arasında yüz ve kostüm kayması | Görüntü kilidi, kod yüz ölçüsü, süreklilik kilitleri; üç kişide yüzler küçük |
| Küçük etiket yazısı hiçbir modelde tutmuyor | Gerçek paket bindirme; yazı kodla |
| Türkçe ve Arapça konuşma | Müşteriye söz vermeden önce kendi dinleme testimiz (ilke: yapamayacağımız işin sözünü vermeyiz) |
| Ödünç oyunculukta kaş ve uç ifadeler kayboluyor | O çekim dal A'ya ya da gerçek çekime (dal C) |
| Yerel makine belleği | Sıra ve bellek ölçümü; büyük iş API'ye |
| Tek kaynaklı yöntemler | Tabloda işaretli; Dilim 0 ve 2 onları kendi işimizde sınar |
| Modeller ve fiyatlar hızla değişiyor | Motor adı beceride değil, on günde bir taranan tabloda durur (onaylı platform planınız) |
| Güzellik ve moda için reçete yok | Açık madde; ilk gerçek işte kurulur, söz verilmez |

## 15. Sizden istenen

1. **Plan:** evet / hayır.
2. **Dilim 2 için ücretli motor tavanı 150 $** — önerim evet. Hayır derseniz üç film yalnız kendi kartımızda çekilir; diyalog ve yakın yüz kanıtı eksik kalır.
3. **Yerel indirmeler** (Dilim 0 ve 3): Blender MCP eklentisi ve H3 karakter değiştirme eklentisi (toplam 1 GB'ın altında) — önerim evet. Büyük dosyalar (14 GB ve 11 GB'lık iki model) ancak Dilim 3'ün ölçümü isterse ayrıca sorulur.
4. **B43 satırındaki eskimiş cümlenin düzeltilmesi** — önerim evet.
