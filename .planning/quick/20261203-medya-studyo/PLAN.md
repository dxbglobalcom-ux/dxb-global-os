# DxB Medya Stüdyosu — Üretim Sistemi (plan)

3 Aralık 2026 · B43 (DxB Media Studio) ve B28 (reklam işi) için · henüz onaylanmadı, hiçbir şey kurulmadı.
Kör denetimden (Sol) ve ChatGPT'nin eleştirisinden geçti; bulguları işlendi (§16).

## 0. Tek paragrafta

Stüdyo **tek bir üretim hattı** üzerinde çalışır. Hattın **dört kilidi** vardır (brif, dünya, tahta, görüntü); pahalı
üretim kilitler kapandıktan sonra başlar. Reklam türleri ayrı fabrikalar değildir: aynı hattın **altı dalından**
hangisinin "kahramanı" (insanı ya da ürünü) taşıdığına göre ayrılırlar. İnsan hareketi iki yoldan gelir: **yazılan
oyunculuk** ve **ödünç oyunculuk** (gerçek bir çekim hareketi taşır). Kalite üç katmanda ele alınır: kod kesin teknik
kusuru eler ve şüpheyi zaman koduyla işaretler; yönetici oturum bitmiş kurguda oyunculuğa, sese ve filmin işini yapıp
yapmadığına bakar; "kabul" hükmünü yalnız siz verirsiniz. Siz bir işe **iki kez** bakarsınız: tahtada ve bitmiş taslakta.

## 1. Kapsam

**Kurulacak olan:** stüdyonun çalışma biçimi ve onu taşıyan beceriler (§11), çekim kartı (§3.4), kalite kapısı (§10),
motor seçimi (§9), tür ve girdi tabloları (§5, §6), kabul senaryoları (§13).

**Bu planın kurmadığı:** stüdyonun ekrandaki sekmesi (B43'ün çizimi, B32), müşteri döngüsü ve fiyat listesi, Voice
Studio'nun kurulumu (B43'ün açık ayağı), Higgsfield/TopView sökümü (kendi sırasında), canlı ofis görünümü (yalnız kenara
not: `watch/world/NOTES.md` §B; satır sizin sözünüzle açılır).

**Dokunduğu yerler:** yeni beceri dosyaları; iş klasöründe küçük ölçüm betikleri; B43 satır dosyasında eskimiş
cümlelerin düzeltilmesi ve bu işin notu. Eski sistemin kodu açılmaz. Stüdyo klasörünün ağaçtaki yeri Cumartesi yazılacak
temel planına bağlıdır; o belli olana kadar beceriler iş klasöründe durur, sonra bir kez taşınır.

## 2. Dayandığı kanıt ve sınırları

19 Opus · high el çalıştı; her biri "görüntüsüyle izledim" ile "yalnız transkript okudum"u ayırdı. Dosyalar:
`watch/*/METHOD.md`, `research/R1…R7-*.md`, `research/CHAT-AUDIT.md`, `local/STUDIO-STANDING.md`. Hangi kararın hangi
örneğe dayandığı §15'te, açılabilir bağlantı ve zaman koduyla durur.

- Hiçbir elimiz **ses dinlemedi**. Ses, dudak uyumu ve dil hakkındaki her hüküm, onu dinleyen deneyicinin kulağına aittir.
- Yöntemlerin bir kısmı tek kaynakta gösterilmiştir; işaretlidir. Rakamlar ölçüldükleri örneğe aittir, genel kural değildir.
- Kendi kartımızdaki ölçüm **koşamadı** (§13, Dilim 0).
- Güzellik, moda ve "yalnız site adresi" için birinci elden premium yapım dökümü bulunamadı.
- Fiyatlar 3 Aralık 2026'da okundu; yönlendirici fiyatı iş geldiğinde okur (onaylı platform planınız).

## 3. Sistem

### 3.1 Hat

```
BRİF → DÜNYA → TAHTA ──(1. bakış)──→ GÖRÜNTÜ → ÜRETİM → KURGU + SES → BİTİŞ → SON KAPI ──(2. bakış)──→ teslim
```

| Aşama | Ne yapılır | Kim karar verir |
|---|---|---|
| **1. Brif kilidi** | Tek sayfa: tek mesaj ("izleyen şunu düşünmeli: …") ve ürünün satış gerekçesi; **değişmezler listesi** (her çekimde aynı kalacak yüz, ürün, logo, renk, kostüm); teslimatlar (oranlar, süreler, diller); müşterinin verdiğinin dökümü ve **doğrulanan/eksik malzeme** (§6); her çekimin türü: üret / gerçek çekim / 3D / kod / bindirme; **başlangıç yolu** (aşağıda) | Yönetici oturum |
| **2. Dünya kilidi** | **Referans takımı**: kişi (ve her kostüm/yaş hâli), ürün (biçim sayfası + etiket sayfası), mekân bölgeleri, aksesuar, ses; her çekime değişmeden yapıştırılan **görünüş paragrafı**. Oyuncu kadrosu ve tanıklık kayıtlı kararlarınıza bağlıdır (§11) | Yönetici oturum; kod yüz ve ürün benzerliğini **işaretler** |
| **3. Tahta kilidi** | Senaryo, storyboard, zamanlı çekim listesi; durağan karelerle kurulmuş kaba kurgu (replik, susma, bakış ve tepki burada çözülür). Kamera ya da yerleşim zorsa **Blender maketi**. Yaratıcı işte üç yön, biri seçilir | **1. bakış** (aşağıda) |
| **4. Görüntü kilidi** | Kare ya da referansla başlayan her çekimin başlangıç karesi/referans seti üretilir, parlaması alınır, bakılır. Bundan sonra tasarım değişmez | Yönetici oturum |
| **5. Üretim** | Önce düşük çözünürlüklü taslak (Kanun D). İlk deneme iyiyse devam edilir; iyi değilse zamanlı notla düzeltilir ("2. saniyede şu; başka hiçbir şeyi değiştirme"); dördüncü deneme de olmadıysa **reçete değişir**, aynı motor zorlanmaz. Hata doğduğu yerde düzeltilir (sayfada, makette ya da prompt'ta). Küçük kusur için bütün çekim yeniden üretilmez: önce **dar bölge/zaman onarımı** denenir | Kod kapısı; **tek tek deneme onaylanmaz** |
| **6. Kurgu ve ses** | Film burada yapılır: deneme "işini yapıyor mu" diye seçilir; ek yeri kesmeyle saklanır; karşı replik dinleyenin üstüne bindirilir; kesmelerin altına tek oda sesi; efektler kısılır. Kurgu düzenlenebilir zaman çizelgesi, ayrı ses kanalları ve altyazı olarak saklanır (OpenMontage) | Yönetici oturum |
| **7. Bitiş** | Gerçek paket, logo, yazı ve arayüz **bindirilir** (yazı modele çizdirilmez); renk gerçek çekime **ölçülerek** eşlenir; gren en son; oran, süre ve dil sürümleri | Yönetici oturum |
| **8. Son kapı** | Kod raporu; yönetici oturumun **yaratıcı bakışı** (tek mesaj geçiyor mu, açılış tutuyor mu, satış gerekçesi görünüyor mu, oyunculuk ve ses inandırıyor mu) ve on iki maddelik gerçekçilik bakışı; sonra **bitmiş yerel taslak** size gelir (KANUN B) | **2. bakış: siz** |
| **9. Teslim** | İş büyütme istiyorsa, **onayladığınız taslağın kendisi** büyütülür (Kanun D; sizin sözünüzle). Aynı prompt'tan yüksek çözünürlükte yeniden üretmek **başka bir çekimdir**: oyunculuk ve kadraj değişebilir, kapıdan ve gözünüzden yeniden geçer. Büyütülmüş ana kopya doku, renk, ses ve teslim ölçüleri için bir kez daha kontrol edilir | Siz (büyütme sözü) |

**Başlangıç yolu briften gelir** (kayıtlı kararınız: metinden video genel varsayılan, kare ile başlamak yasak değil).
Yüzün ya da ürünün her çekimde aynı kalması gereken işte kare ya da referansla başlanır; görüntü kilidi yalnız o
çekimlerde vardır. **Tek çekim yetiyorsa tek çekim** yapılır; motorun kendi çoklu çekimi önce denenir; ayrı çekimlerle
kapsama, çok kişili konuşma ve uzun sahne içindir (kayıtlı süreklilik kararınız).

**1. bakışta iki ayrı karar vardır.** *Yaratıcı seçim* (yön, tahta, oyuncu ve görünüş sayfaları): kendi işinizde siz,
müşteri işinde müşteri. *Para çıkışı* (ücretli motor): her zaman siz. İkisi tek iş kartında gelir; kartta bağlı
sağlayıcı ve uç, taslak çözünürlüğü, girdi ve çıktı ücreti, deneme tavanı ve "tavan dolunca durur" koşulu yazar.

**Bürokrasi neden yok:** arada onay töreni yoktur; her iş aynı kilitlerden geçmez (§3.2); bir düzeltme yalnız
etkilenen çekimi ve ona bağlı varlığı yeniden açar (§3.4).

### 3.2 İşin derinliği

| Derinlik | Ne zaman | Hattan ne kullanır | Sizin bakışınız |
|---|---|---|---|
| **Hızlı** | UGC, varyant, yerelleştirme; 20–50 dolarlık, müşteri toplayan işler | Asgari malzeme: bir oyuncu sayfası (kadromuzdan hazır), ürünün 2–3 fotoğrafı, metin → üretim → kurgu → son kapı | Bir kez |
| **Standart** | Çoğu reklam | Bütün hat, maketsiz | İki kez |
| **Premium** | Marka filmi, çok kişili sahne, zor kamera, büyük müşteri | Bütün hat; maket, ödünç oyunculuk ve gerçek çekim dahil | İki kez |

**Hacim büyüyünce** (aynı müşteriye seri iş) her filme bakmanız bir darboğaz olur. Bugün her bitmiş iş size gelir.
Serinin ilk filmi onaylandıktan sonraki bölümlerin nasıl yürüyeceği ölçüm birikince ayrıca önünüze gelecek bir
karardır; bu plan onu varsaymaz.

### 3.3 Altı dal — kahramanı ne taşıyor

| Dal | Hareket ya da doğruluk nereden gelir | Ne zaman | Bilinen sınırı |
|---|---|---|---|
| **A. Yazılan oyunculuk** | Referans sayfaları ve oyunculuk yazımı (§7) | Varsayılan | Tek çekimde fiziksel temas bozulur; uzun diyalogda duraklamalar sıkışır |
| **B. Ödünç oyunculuk** | Gerçek bir çekim hareketi taşır (§7.3) | Yakın planda gerçek insan oyunculuğu şart olduğunda | Denenen araçlarda çatık kaş ve uç ağız biçimleri kayboldu; dokunulan nesne için "bunu koru" satırı gerekir |
| **C. Gerçek görüntü + yapay dünya** | Müşterinin gerçek ürünü ya da kişisi çekilir; çevre üretilir. Mevcut görüntüde hedef görünüş **önce başlangıç karesinde** hazırlanır, sonra sadakat ayarıyla dönüştürülür (Luma yöntemi) | Ürün doğruluğu, kurucu/sözcü, emlak, güzellik, moda | Bir çekim gerekir (telefon yeter); gerçekçi insanın başka gerçekçi insana dönüşümü gösterilmedi |
| **D. 3D ile yönetilen** | Blender maketi kamerayı, zamanlamayı ve yerleşimi **yönlendirir**; ürünün **dijital ikizi** (ölçülü, malzemesi doğrulanmış 3D varlık) ya da ekran tamamen 3D kurulur | Zor kamera, araba, ürünün içi, uygulama ekranı; tekrar kullanılacak ürün | Maket oyunculuk taşımaz (yanlış dirsek finale geçti); bir örnekte son kamera açısı makete uymadı — "birebir" değil, yönlendirme |
| **E. Kod katmanı** | Yazı, logo animasyonu, arayüz, grafik kodla (mevcut motion-graphics becerisi) | Her işte, görüntü kilitlendikten sonra | — |
| **F. Hacim ve sürüm** | Kilitli takımdan toplu üretim; dil ve oran sürümleri | Seriler, çok pazarlı işler | Dil: §7.4 |

Bir film birden çok dal kullanır.

### 3.4 Çekim kartı (ChatGPT'nin önerisi; alındı)

Her çekimin tek küçük dosyası: onaylı referansları, amacı, kamera ve oyunculuk yazımı, değişmezleri, reçetesi, motoru
ve sağlayıcısı, bütçe sınırı, kapı sonuçları, sürümleri ve düzeltme alanı. Beceriler bu dosyayı okur ve sonuçlarını
ona yazar; kimse doldurmaz. Kazancı: bir düzeltme yalnız etkilenen çekimi ve ona bağlı varlığı yeniden açar; kabul
edilmiş sürüme geri dönülebilir; motor değişince iş baştan araştırılmaz; "kabul edilen saniye başına maliyet" ölçülür.

## 4. Bir müşterinin hikâyesiyle

Küçük bir ayakkabı markası altı ürün fotoğrafı gönderir; 30 saniyelik, iki arkadaşın konuştuğu bir reklam ister.

1. **Brif:** ilk karar fotoğraflardır: hangi açılar doğrulandı (ön, yan, taban, logo), model ve renk doğru mu. Eksik açı
   varsa üç yoldan biri seçilir: çekimler yalnız doğrulanan açılarla kurulur; müşteriden kısa bir liste ile ek fotoğraf
   istenir; ya da o açıyı gerektiren çekim değiştirilir. Çekimler işaretlenir: konuşma "üret"; ayakkabının yakın planı
   "gerçek fotoğraf + bindirme"; son yazı "kod".
2. **Dünya:** iki oyuncu için sayfalar (gri fon, gözenekleri gösteren yakın plan); ayakkabının biçim sayfası ve logo
   sayfası; mekân karesi; görünüş paragrafı.
3. **Tahta:** storyboard ve durağan karelerle kaba kurgu: ana çekim, iki omuz üstü açı, iki tekli; replikler ve
   tepkiler yerine oturur. Müşteri yönü ve oyuncuları seçer. **Size** iş kartı gelir: "TopView API, Seedance 2.5, taslak
   720p, saniyesi 0,18 $, tavan 60 $; tavan dolunca durur."
4. **Görüntü kilidi → üretim:** her çekimde tek kişi konuşur; dinleyene bir iş verilir (bağcık bağlar). Kod, senaryodan
   sapan repliği ve donmuş kareyi eler; yüz ve logo benzerliğindeki düşüşü zaman koduyla işaretler.
5. **Kurgu ve ses → bitiş:** replikler dinleyenin tepkisinin üstüne biner; tek oda sesi; ayakkabının yakın planına
   gerçek fotoğraf yerleştirilir; marka yazısı kodla.
6. **Son kapı:** yönetici oturum filme bakar; sonra bitmiş taslak önünüze gelir. Evet derseniz taslak büyütülür; 15
   saniyelik ve dikey sürümler çıkar.

**Kuruldu mu:** hayır; bu plan onu kurar ve bu hikâyenin kendisi ilk kabul senaryosudur (§13).

## 5. Reklam türüne göre

Etiketler ayrı okunur: **Yöntem** sütununun kanıtı (G = birden çok bağımsız kaynakta gösterildi · T = tek kaynak ·
Ç = çıkarım). **Motor sütunu adaydır**; motor üstünlüğü yalnız notta belirtilen kıyasla sınırlıdır.

| Tür | Dal | Önce kilitlenen | Yöntem (kanıt) | Motor adayı ve kıyasın sınırı |
|---|---|---|---|---|
| Telefon tarzı UGC, tanıklık, kutu açma | A; gerçek oyunculuk isteniyorsa B | Oyuncu, ürünün eldeki görünüşü, metin | Tek kesintisiz çekim; telefon kusurları yazılır; büyütme çoğu zaman yok (G) | Wan 3.0 standart ve Seedance 2.5 yakın (üç test). Yerel H3 yalnız yüzün yakın olmadığı çekimde |
| Konuşan kurucu, uzman, sözcü | C ya da B | Rıza, yüz, ses | Kısa replik, çok kesme: uzun replikte dudak uyumu en zayıf halka (G) | Çekime göre |
| Ürün kahramanı, makro, sıvı, yemek | C + D | Paket biçimi, etiket, gerçek renk | Etiket yazısı prompt'a girmez; okunacak her anda gerçek paket bindirilir ya da ona kesilir (G) | Temiz kıyas bulunamadı; iş başına denenir |
| Yaşam sahnesi (insan + ürün) | A | Kişiler, mekân bölgeleri, ürün | "Yaşanmış" mekân, somut ışık kaynakları (G) | Seedance 2.5 (süreklilik; iki test) |
| İki kişilik konuşma | A (kapsama); her taraf için B mümkün | Her yüz, her ses, set karesi | §7.2 (G: üç bağımsız örnek) | Seedance 2.5. Kling 4.0 sahne zamanlamasını iyi tutuyor; konuşma ritminde üstünlüğü gösterilmedi |
| Üç ve daha çok kişi | A (kapsama) | Aynısı | Çekim düzeni var (T); **kabul denemesi bizde yapılacak** (§13) | Aday: Seedance 2.5 |
| Sinematik marka filmi | A + D (+ C) | Görünüş, renk, kahraman | Fikir önce; ödül alanlar tek bir gerçek şeyi çapa yapıyor (G) | Seedance 2.5 |
| Otomotiv, hız, zor kamera | D | Aracın biçimi | Maket referans videosu kamerayı ve zamanlamayı yönlendirir; görünüşü kopyalanmaz (G) | Referans video kabul eden uç; tolerans pilotta ölçülür |
| Emlak, otel, seyahat | C | Gerçek odalar | Uydurma oda ya da özellik yasak (T) | Gerçek görüntü üstüne |
| Uygulama, yazılım, ekran | D + E | Gerçek arayüz görüntüleri | Ekran yazısı modele çizdirilmez; Blender + kod (G) | — |
| Gerçeküstü, efekt | A ya da gerçek görüntü üstüne | — | Karmaşık hareket iki üretime bölünür (G) | Wan 3.0 ve Seedance 2.5 yakın |
| Animasyon, stilize | A | Stil kitabı | Kilitli stil sayfaları (T) | İşe göre |
| Motion graphics | E | Marka yazı tipi ve renkleri | Bizde kurulu (G) | Kod |
| Belgesel, tarihî canlandırma; müşteri belgeseli | A (+ C) | Dönem doğruluğu, kişi sayfaları | Bölüm bölüm; yüzler küçük ya da dönük (Ç; Bedir'in kusuru yüz kaymasıydı) | Aday; eşdeğer kıyas yok |
| Güzellik, cilt bakımı | **C: gerçek yüz, gerçek ürün**; üretken yol aday | Yüz, ürün, iddialar | Satılabilir yol gerçek çekim + yapay dünya (Ç) | Üretken seçenek ölçülene dek aday |
| Moda, giysi | **C: gerçek model ve giysi**; üretken yol aday | Kumaş, kalıp, desen | Aynısı; tek gösterimde desenin boyu değişti (T) | Aynısı |
| Yerelleştirme | F | Ana film | Oranlar ve diller brifte; dikey sürüm çoğu zaman ayrı üretim (G) | Dile göre (§7.4) |
| Kampanya ve durağan görseller | Aynı takımdan | Takım | Film, durağan görseller ve sürümler aynı kilitli takımdan çıkar; görseller bitiş kapısından geçer (Ç) | — |

## 6. Müşterinin verdiğine göre

Her satır bir **giriş kararıyla** başlar: neyin doğrulandığı, neyin eksik olduğu, eksikte hangi yola gidileceği.

| Müşteri ne verdi | Giriş kararı ve yol |
|---|---|
| Senaryo ya da yalnız bir istek | Tahta büyür: üç yön, biri seçilir. Senaryoyu ve oyuncu önerisini yönetici oturum yazar |
| Ürün fotoğrafları | Hangi açı, hangi model, hangi renk doğrulandı? İki sayfa yapılır (biçim; etiket). Eksik açıda: doğrulanan açılarla çekim / ek fotoğraf isteme / çekimi değiştirme. Etiket için baskı dosyası ayrıca istenir. Okunacak anlara gerçek fotoğraf bindirilir |
| Sitesinden alınan resim ve yazı | Her görselin ve her iddianın sitedeki kaynağı kaydedilir; sitede yazmayan iddia reklama girmez; görseller sitenin kendi kaynağından tam çözünürlükte alınır |
| Yalnız site adresi | Aynısı; otomatik araçlar yanlış logo ve renk getirdiği için (gösterildi) marka paketi 1. bakışta **müşteriye doğrulatılır** |
| Gönderdiği fiziksel ürün | Teslim alınır; nötr ışıkta referans çekimi yapılır (birkaç açı, elde tutuş); dal C. Bugün bunun için bir çekim köşemiz yok — iş geldiğinde kurulur |
| CAD ya da 3D dosya | Ölçü ve malzeme doğrulanır; dal D'de dijital ikiz olur ve tekrar kullanılır |
| Mevcut film ya da ham görüntü | Hareket gerçek kalır; hedef görünüş önce başlangıç karesinde hazırlanır (dal C/B) |
| Gerçek sözcü ya da kurucu | Önce rıza; telefon çekimi ve ses örneği |
| Marka kılavuzu, logo, yazı tipi, müzik | Logo ayrı varlık; yazı kodla; müzik kararınız ilk müşteride |

**Sınır:** başkasının videosundan ya da fotoğrafından izinsiz kare ve oyunculuk alınmaz. Hareket kaynağı yalnız bizim
çektiğimiz, müşterinin verdiği ya da kullanım hakkı okunmuş görüntüdür.

## 7. İnsan hareketi ve oyunculuk

### 7.1 Tek kişi — yazılan oyunculuk

Kendi üç denememiz kontrollü bir karşılaştırma değildi; beğendiğiniz tek-1 ile diğerleri arasında birçok şey aynı anda
farklıydı. Yine de tek-1'in yönü, üreticilerin kılavuzlarında ve izlenen yapımcılarda destek buluyor. Beceri üç katman
yazar:

**Ortak çekirdek (kılavuzlarda ve yapımcılarda ortak):**
1. Duygu kelimesi yerine görülen ve duyulan 2–4 küçük işaret (yutkunma, omuzda nefes, bakışın kayması).
2. Vuruşlar sırayla; replik bakışa ve harekete bağlanır.
3. Kişi yaşanmış gibi; mekân, ışık ve ses somut.
4. Ürün referanstan ayrılır ("resimden yalnız şişe alınır").
5. Kaskatılığa karşı: "gevşek, doğal, küçük ağırlık kaymaları, doğal göz kırpma, hafif nefes".

**Motora özgü sözdizimi:** her motorun konuşma ve susma yazımı farklıdır; kılavuz şablonları kelimesi kelimesine
elimizde (`research/r3/A-guides.md`). ByteDance aşırı talimatın kesme ya da olay kaybı yaratabileceğini, Kling olumsuz
talimatın sınırlı tutulmasını yazıyor.

**İş başına denenecek tercihler (tek kaynak):** her nüansa süre, her kelimeye bakış yönü; uzun kamera kusuru ve yasak
listesi (telefon işinde); "photorealistic" kelimesinden kaçınma (iki testte yüzü oyun karakterine çevirdi; her model
için kesin yasak değil).

Düzeltme döngüsü §3.1'deki gibidir; kural: "bozulmaya devam ediyorsa daha basit anlat".

### 7.2 İki kişi — film gibi kapsama (üç bağımsız örnek görüntüsüyle izlendi)

1. Set ve kişiler önce durağan karelerle kilitlenir; açılar o karelerden türetilir; bakış çizgileri bağlanır. **Video
   harcanmadan önce durağan açılar kurgulanır**; replik, susma ve tepki orada oturur.
2. Her çekimde tek kişi konuşur; dinleyene bir iş verilir.
3. Tepkiler ayrı çekimdir; karşı replik kurguda tepkinin üstüne biner.
4. Prompt'a konuşma sırası ve susma yazılır. Bir 30 saniyelik tek çekimde 17 repliğin sırası tuttu; doğru ağza gittiği
   hükmü örneklenen karelere dayanır.
5. Dinleyen dudak oynatıyorsa sırtı dönük kurulur ya da replik kadraj dışından gelir (tek kaynak, önce-sonra gösterildi).
6. **Süreklilik kilitleri** her çekime girer: kişinin durumu, aksesuarı hangi el tutuyor, ekran yönü, bakış, kim ne zaman ses çıkarıyor.
7. Fiziksel temas diyalog çekimine konmaz; kendi orta çekimi olur.
8. Tek çekim, temassız kısa konuşmada ve brif isterse; motorun kendi çoklu çekimi önce denenir.

### 7.2b Üç ve daha çok kişi — kanıtı zayıf, bizde sınanacak

Çekim düzeni: ana çekim + ikililer + tekliler. İzlenen üç kişilik örneklerin birinde kimlik ve kostüm kaydı, birinde
üçüncü kişinin ağzı görünmüyordu; altı kişilik reklam örneği yapımcının kendi paketidir. Bu yüzden **üç kişinin de
görünüp konuştuğu 20–30 saniyelik sahne bizim kabul denememizdir** (§13). Beş konuşmacılı 60 saniyelik film için ek
olarak: replik ve tepki haritası, çekimler arası kimlik ve kostüm kontrolü, ayrı ses kurgusu ve **kritik etkileşimde
(el sıkışma, nesne alıp verme, kalabalık yakın plan) gerçek çekime geçiş şartı** yazılır.

### 7.3 Ödünç oyunculuk — üç ayrı yöntem

| Yöntem | Araç | Kapasite ve sınır |
|---|---|---|
| Aynı kişi, yeni kamera açıları | Seedance 2.5 video referansı: "her şeyi aynı tut, yalnız kamera değişsin" | Beden hareketi gerçek çekimden gelir; bir örnekte el sallama gecikti ve açı birkaç deneme istedi |
| Bir kişiyi değiştirme | Yerel H3 üstünde karakter değiştirme eklentileri | Bizim kart sınıfında bağımsız ölçüm: Viggle Remake ile 9 sn ≈ 300 sn; H3 Swap + TARA ile 400–500 sn. En iyi yakın plan örneği yapımcının kendi tanıtımı |
| İki kişiyi birlikte sürme | H3 / LTX-2.5; geniş çekimde SCAIL-2 | Tek örnek: iki yüz ayrı kaldı, hareket abartıldı |

Sürücü çekim tarifi 12 kuraldır (`research/R5-BORROWED.md` §3). Denenen araçlarda kaş ve uç ağız biçimleri kayboldu;
ince yüz oyunculuğu gereken çekim dal A'da ya da gerçek çekimde denenir.

### 7.4 Ses ve dil — görüntüden ayrı bir yol

- Kararlarınız aynen: tek ölçü insandan ayırt edilemeyen ses; her müşteri videosunda motorun sesi ile klon karşılaştırılır.
- Görüntüde önde olan model konuşmada önde değil: tek bir Türkçe testte Seedance 2.5 replik ve sayılarda zayıf kaldı;
  Wan ve Gemini bazı replikleri daha iyi okudu, ikisinin de ayrı kusurları vardı. Bu sınırlı sayıda denemedir ve tek
  bir ana dil dinleyicisinin hükmüdür. Arapçada üç kanal Seedance'i sona koydu. (O testteki "H3 Max" barındırılan
  sürümdür; yerel H3'ümüz hakkında sonuç çıkmaz.)
- **Ses yolu:** aynı Türkçe metinde motorun sesi, klon ve elimizdeki ses araçları yan yana üretilir. **Dinleme listesi:**
  marka adı, iddia, sayılar, vurgu, duraksama, dudak uyumu. Seri işte ayrıca: aynı sesin bölümler arasında tutarlılığı
  ve yalnız sorunlu repliği yeniden alma yolu. Dinleyen sizsiniz ya da müşterinin ana dili konuşan onaylayanı.
- Ses kuru tasarlanır, odası yazılır; kesmelerin altına tek oda sesi serilir.
- Müşteriye Türkçe ya da Arapça konuşmalı iş sözü, bu yol bizde bir kez ölçülmeden verilmez.

## 8. Cilt, sakal ve gerçek görünüş

Aşağıdakiler koşullu reçetelerdir; her rakam ölçüldüğü örneğe aittir.

1. **Parlaklık ilk karede başlar.** Dışarıda, H3 üzerinde ölçüldü (Studio Seki): kare harekete geçmeden yüzdeki
   parlamayı alan basit bir filtre o örnekte parlaklığı %28 düşürdü, çilleri korudu. İkinci bir yapımcı aynı sebebi söylüyor.
2. **Kelime:** ortam adlandırılır ("telefon çekimi", "film karesi"); "kusursuz", "ışıltı", "nemli" yerine "mat cilt,
   görünür gözenek, hafif düzensizlik".
3. **Hızlandırıcı şüphesi:** H3'te 4 adımlık hızlandırıcı cildi yağlı yapıyor (tek kaynak). Bizim bütün yerel
   çekimlerimiz o hızlandırıcıyı 8 adımda kullandı. Bizde ölçülmedi (Dilim 0).
4. **Yüz kadrajda büyük** olmalı; küçük yüz erir.
5. **Yerel H3 ve sakal:** açık ağırlıklar 768p'de çalışıyor, 2K modülü yayımlanmamış. Aynı 720p karşılaştırmada H3'ün
   sakalı bloklaşıyor, Wan'ın tek tek kılları seçiliyor (kare dosyası §15). Kling'in ayrıntılı sakalı ayrı bir 1080p
   karşılaştırmada görüldü. **Sakallı yakın plan yerel H3 için üretim riskidir**; kesin dışlama için eşdeğer kıyas yok.
6. **Büyütme iş bazında seçilir.** Bir karşılaştırmada SeedVR2 gerçek çekimden 4,4 kat keskin ölçüldü; önerilen
   ayarlar (büyük model, uzun pencere, ön bulanıklık) doğrulanmış tek ayar seti değildir. Renk ölçülerek gerçek çekime
   çekilir; gren en son.
7. **Bizim ölçmemiz gereken:** aynı yüz ve aynı ışıkla yerel H3, hedef motor ve gerçek çekim **hareket içinde yan yana**;
   başlangıç karesinin, LoRA'nın ve büyütmenin etkisi ayrı ayrı. En iyi duran tek kareyle karar verilmez.
8. **Ölçülen kayıplarıyla duran yöntemler:** "yakın çekim yüz gerçekçiliği" LoRA'sı ölçümde ince ayrıntıyı %15–32
   kaybettirdi, cildi düzleştirdi (güzellik filtresi etkisi). Kare kare yüz onarımı (CodeFormer) küçük kusuru azalttı,
   ağızda ve gözde titreme, hareketli yüzlerde dikiş bıraktı. **Gerçekçilik LoRA'sı:** ölçüldüğü dozda ve örnekte ince
   ayrıntıyı %8–12 kaybettirdi, farklı yüzlerde farklı sonuç verdi; çift örnekleme konusunda kaynaklar çelişiyor. Üçü de
   stüdyonun yöntemi olarak durur; hangi işte kullanılacağına holding iş bazında karar verir (CEO, 3 Aralık 2026).
   İki LoRA Dilim 0'da ayrı değişken olarak ölçülür.

**Kanıtı olmayan:** sakal titremesi için sınanmış bir düzeltme; telefon kusurlarını sonradan ekleme.

## 9. Motorlar ve yollar

"Önce kendi kartımız; ücretli yol fiyatıyla söylenir, satın alma sizde" kararınız aynen durur.

| Yol | Ne için | Durumu |
|---|---|---|
| **Kendi kartımız** (H3, 16 GB, 768p) | Taslak, kaba kurgu, yüzün yakın olmadığı ucuz işler, ödünç oyunculuk, kod kapısı | Ücretsiz. 10 saniyelik bir çekim 686 saniye sürdü. Bugünkü deneme, makinede başka işler koşarken bellek yetmediği için başlamadan durdu |
| **API** | "Gerçek çekim" diye okunacak yüz yakın planı, diyalog, marka filmi için **varsayılan aday** | En iyi modeller kapalı ağırlıklı; yalnız API ile gelir |
| **Kiralık GPU** | Uzun pencereli büyütme, LoRA eğitimi, hacimli 768p iş; **premium yeteneği doğrulanmadı** | Açık H3'ün 768p sınırı bir gerçek; ayarlanmış H3'ün büyük kartta tam ayarla hangi reklam türünde yeteceği **sınanmadı**. Ne başarılı ne başarısız sayılır; bir iş gerektirdiğinde fiyatıyla önünüze gelir |

**Seedance 2.5 fiyatları (3 Aralık'ta okundu, 1080p, saniye başına):**

| Sağlayıcı | Fiyat | Not |
|---|---|---|
| TopView **API** (web paketi değil) | 0,45 $ referans videosuz · 0,27 $ referans videolu (kampanyalı) | Ücretli yedek olarak kayıtlı. Referans videolu fiyatı ve 720p taslağı (0,18 $) kaynağında okudum; referans videosuz 1080p fiyatı ChatGPT'nin okuması. Hesap ve fatura denenmedi |
| Runway API | 0,68 $ (+ referans video girdisi 0,34 $) | Platform planının ilk bağlantı listesinde değil |
| WaveSpeed | 0,81 $ | Bağlı platformlardan |
| fal | 1,16 $ | Bağlı platformlardan |
| Replicate | 720p'ye kadar: 0,23 $ | 1080p yok |

Diğerleri: Wan 3.0 — Replicate 0,14 $; Kling 4.0 — WaveSpeed 0,21 $; H3 2K — MiniMax 0,13 $.
Düzeltme: TopView'in ucuz **web paketi** otomatik işte kullanılamaz; ama ayrı **API hizmeti** otomatik üretim için
gerçek ve bugün en ucuz Seedance yoludur. İlk raporumdaki "otomatik iş için kullanışlı değil" hükmü yalnız web paketi
için doğrudur.

**Maliyet nasıl okunur:** ölçü "kabul edilen saniye başına maliyet"tir. İçine referans video girdisi, asgari klip
süresi, başarısız çağrı ve yeniden üretim girer. Yapımcıların anlattığı oranlar (kilitli tahtayla çekim başına 3–5
üretim; başka bir yapımda 20–27) farklı işlerden gelir; kilitlerin tasarrufu nedensel olarak kanıtlanmış değildir.

**Motor kuralı:** motoru çekimin türü ve dili seçer; bir verdiğiniz o işin geri bildirimidir, kural olmaz. Wan 3.0'ın
Prime sürümünün standarttan daha gerçekçi olduğu gösterilmedi (tek kör test).

## 10. Kalite kapısı

**Dayandığı ölçüm:** Gemini 3.1 Pro "iki klipten hangisi daha gerçekçi" sorusunda %48,6 tutturdu (Flash %50,9; insan
uzman %86,4). Bu, genel gerçekçilik sıralamasını makineye vermemeyi destekler.

Kapının **üç sonucu** vardır:

| Sonuç | Ne zaman | Sonra |
|---|---|---|
| **Kesin teknik ret** | Yalnız ölçümü kesin olanlar: dosya ölçüleri, donmuş ya da siyah kare, beklenmeyen kesme, ses seviyesi, konuşmanın senaryodan açıkça sapması | Deneme elenir; düzeltme hatanın doğduğu aşamaya döner |
| **Zaman kodlu şüphe** | Yüz ve ürün benzerliğinde düşüş, ambalaj yazısında fark, görsel modelin olgu sorularına "hayır"ı (ürün sahnede mi, hareket yapıldı mı, kıyafet doğru mu) | **Elenmez.** Kurgu sorumlusu (yönetici oturum) işaretli saniyeye bakar |
| **Doğrulanamadı** | Sınanmış ölçüsü olmayanlar: cilt parlaması, ölü göz, dinleyenin dudak oynatması, "yapay zekâ rengi", süzülen hareket | Yönetici oturumun gözü; sonra sizin gözünüz |

- Görsel modele yalnız olgu sorulur, madde madde evet/hayır, saniyede en az 10 kare; "en gerçek hangisi" sorulmaz.
  Maliyeti deneme başına 0,03–0,30 $.
- **Eşikler şimdi devreye girmez.** Yüz ve ürün benzerliği için yayımlanmış eşikler birbirini tutmuyor. Bir eşik,
  gerçek çekimlerde ve kalibrasyonda kullanılmamış ayrı kliplerde **yanlış ret ve yanlış geçiş oranı ölçüldükten sonra**
  "kesin ret"e yükselir. O zamana kadar şüphe işaretidir.
- **Yaratıcı karar kurgudadır:** yönetici oturum bitmiş kurguda oyunculuğu, sesi, sahnenin duygusunu ve ürünün satış
  gerekçesini değerlendirir; on iki maddeyle gerçekçiliğe bakar (yürüyüş, eller, yüzler, gözler, ağırlık, arka plandaki
  insanlar, giysi, nesneler, perspektif, doku, ışık, biçim bozulması). Önünüze ancak bu bakışı geçen film gelir.
- Gelecekte bu yetkinin bir kısmı ölçülerek devredilebilir; bugün devredilmiş sayılmaz.

## 11. Stüdyonun kendi dünyası

Persona yok, koltuk yok. Bir stüdyo işini bir yönetici oturum yürütür; parçaları ellere verir; uzmanlık **becerilerde**
durur. Her beceri hangi videonun hangi saniyesine dayandığını taşır ve kayıtlı kararlarınız ilgili becerinin **giriş
koşuludur**.

| Beceri | İşi | Giriş koşulu olan kayıtlı kararlar |
|---|---|---|
| `studio-brief` | Brif kilidi; derinlik, dal ve başlangıç yolu seçimi; malzeme doğrulama | Başlangıç yolu briften gelir; açılışlar hook kütüphanesinin raf ve yöntemleriyle |
| `studio-kit` | Referans takımı ve müşteri başına saklanan takım | Oyuncu kadrosu kuralınız ve müşteri istisnası; tanıklık gerçek ve kayıtlı kullanıma dayanır; UGC görsel sırası (önce Codex görsel aracı, ücretli Seedream, yerel yedek) |
| `studio-board` | Senaryo, storyboard, durağan kaba kurgu, üç yön, iş kartı | Ücretli motor adı ve fiyatıyla; satın alma sizde |
| `studio-previs` | Blender maketi (kutunun içinde) | — |
| `studio-performance` | Oyunculuk yazımı; diyalog kapsaması; süreklilik kilitleri | Tek çekim yetiyorsa tek çekim |
| `studio-borrowed` | Sürücü çekim; üç ödünç yöntem; Luma hedef-kare reçetesi | Yalnız hakkı bizde olan görüntü |
| `studio-shoot` | Üretim; çekim kartı; taslak; zamanlı düzeltme; dar bölge onarımı; reçete değiştirme | Kanun D; adım, süre ve boyut işindir |
| `studio-gate` | Kalite kapısının üç sonucu; olgu soruları; on iki madde | KANUN B |
| `studio-cut` | Kurgu ve ses (OpenMontage): düzenlenebilir zaman çizelgesi, ayrı ses kanalları, altyazı; dosyalar ilk tam işte açılıp doğrulanır | Ses ölçünüz; müzik kararı ilk müşteride |
| `studio-finish` | Bindirme, ölçülü renk, gren, büyütme (iş bazında), sürümler, büyütülmüş kopyanın son kontrolü | Büyütme sözünüzle; yapay zekâ etiketi şimdilik yok |

**Öğrenme, kararınızla uyumlu:** bir işe verdiğiniz yaratıcı hüküm **o işin kaydında kalır**. Bir beceri ya da eşik
ancak (a) farklı örneklerde yeniden gösterilen somut bir üretim bulgusuyla (örneğin "şu motor susmayı şu sözdizimiyle
istiyor") ya da (b) sizin "hepsinde böyle olsun" sözünüzle değişir. Kabul ve ret ettiğiniz klipler, yalnız teknik kusur
ölçülerinin sınanmasında örnek olarak kullanılır.

**Mevcutlarla ilişkisi:** `dxb-motion-graphics` dal E'dir, aynen kalır. `kisayol` dolabındaki 202 reçete adaydır.
OpenMontage kurgu hattıdır. Önceki planın araştırma gösterimleri (kamera ve ışık kontrolü denemeleri) üretim hattına
girmez; Ar-Ge notu olarak dosyasında durur.

## 12. ChatGPT'nin Master Workflow v1'i ve eleştirisi

**Ondan alınan:** model, sağlayıcı, reçete ve kanal ayrı eksenlerdir; ürün gerçeği oyuncudan ayrı tutulur; her çekim
ayrı yönlendirilir; evrensel filtre yoktur; "4K gerçekçilik demek değildir"; ölçü kabul edilen saniyenin maliyetidir;
**Luma hedef-kare reçetesi**; **fiziksel ürün/CAD yolu ve dijital ürün ikizi**; **dar bölge onarımı**; **çekim kartı**
(eleştirisinde önerdi); TopView API fiyatı (eleştirisinde düzeltti, haklı); kiralık GPU için "doğrulanmadı" hükmü.

**Onda düzeltilen** (kendisi de eleştirisinde çoğuna katıldı):
1. 14 reçete, reklam türü değil teknik şeritlerdi; Luma, ürün ve onarım dışında uygulanabilir yöntem taşımıyordu. → Tek hat, altı dal, tür ve girdi tabloları.
2. Bağımsız değerlendirici rolleri. → Ölçüm, makinenin gerçekçiliği yargılayamadığını gösteriyor; üç sonuçlu kapı.
3. İnsan hareketi ve çok kişili konuşma tek satırdı; olmayan bir özelliği adlandırıyordu. → §7.
4. Blender şeritlerden biriydi. → Tahta aşamasının parçası; sınırı yazılı.
5. Model tercihleri 5–8 saniyelik tek klibe dayanıyordu; "iki kişilik diyalog" klibi tek kişilikti.
6. "Kiralıkta 132 $ / TopView'de 2.300 $" karşılaştırması yanlış birimlerle kurulmuştu.
7. Dil, ses, kurgu ve yerel makinenin gerçek sınırı yoktu.

**Ayrıştığımız yer:** yok. "Kiralık GPU elenmesin" itirazı haklıydı; plan ona göre düzeltildi.

## 13. Sıralı adımlar

Her dilim kendi başına biter, doğrulanır ve kaydedilir.

**Dilim 0 — ücretsiz ölçümler (kendi kartımız)**
- (a) **Kısa yerel deneme.** Göndermeden önce bellek ölçülür: RAM + boş takas 30 GB'ın altındaysa **gönderilmez**. (Bugünkü
  denemede başlangıçta kullanılabilir RAM 11,4 GiB idi; bellek bekçisi ComfyUI'yi ve başka bir oturumun sürecini
  durdurdu. tek-1 18 Kasım'da yaklaşık 27 GB kullanmıştı.) Önce 2–3 saniyelik çekim; o bitince tam süre. İki reçetenin
  kıyası: tek-1'in reçetesi (4 adımlık hızlandırıcı, 8 adım) ↔ hızlandırıcısız 20 adım. Sonra adımın, LoRA'nın ve
  başlangıç karesinin etkisi ayrı ayrı. **Bitirme koşulu:** yan yana, hareket içinde bakılabilir çift. **Durma koşulu:**
  bellek iki ayrı günde de yetmezse yerel tam süre denemesi bırakılır; yerel yol yalnız taslak ve kısa çekim sayılır.
- (b) Kod ölçüleri kalibrasyon kliplerinde ve gerçek çekim kliplerinde koşulur; yanlış ret ve yanlış geçiş ölçülür.
- (c) Blender MCP kutunun içinde kurulur; bir maket ve gri video üretilir.
- (d) Parlaklık filtresi tek bir yerel karede önce-sonra ölçülür.

**Dilim 1 — beceriler ve çekim kartı.** `studio-brief`, `-kit`, `-board`, `-performance`, `-shoot`, `-gate`, `-cut`, `-finish`.
*Doğrulama:* taze bir el yalnız o beceriyle bir örnek parçayı çıkarır; kör denetim.

**Dilim 2 — üç kabul senaryosu** (her biri bitmiş taslak olarak önünüze gelir)
1. **Altı fotoğraflı küçük işletme işi** (§4'ün hikâyesi): 20–30 saniye, iki kişilik konuşma + gerçek ürün bindirme.
   İçinde bir çekim Blender maketinden referans videoyla üretilir; kamera ve zamanlamanın makete ne kadar uyduğu ölçülür.
2. **Üç kişilik sahne:** 20–30 saniye, üçü de görünür ve konuşur.
3. **Türkçe UGC serisi:** 3 bölüm × 15 saniye, aynı oyuncu ve aynı ses; §7.4'ün ses karşılaştırması ve dinleme listesi.
   Bir bölümü kendi kartımızla da çekilir, yan yana.
- **Ücretli motor tavanı: 200 $.** Kalemler: senaryo 1 ≈ 45 $, senaryo 2 ≈ 35 $, senaryo 3 ≈ 30 $ (taslak 720p,
  deneme payı dahil), ses karşılaştırması ≈ 15 $, kapı çağrıları ≈ 25 $; kalan pay yeniden üretim için. Sağlayıcı ve
  uç iş kartında yazar; tavan dolunca durur. Yükleme sizin tıkınız.
- **Para onaylanmazsa:** üç senaryo kendi kartımızda, kısa çekimlerle yapılır; kanıtlayacağı şey yöntemdir (kilitler,
  kapsama, kurgu, bindirme), "gerçek çekim gibi" yüz yakın planı ve Türkçe ses kanıtı eksik kalır.

**Dilim 3 — ödünç oyunculuk, maket hattı, ürün ikizi.** Üç ödünç yöntem ayrı ayrı; Luma hedef-kare reçetesi; bir ürünün
3D ikizi. *Doğrulama:* her biri yan yana, önce-sonra.

**Dilim 4 — büyük ve uzun işler.** 60 saniyelik, beş konuşmacılı marka filmi (replik/tepki haritası, gerçek çekime
geçiş şartı); uzun formatın bölüm bölüm akışı; kampanya paketi (film + görseller + sürümler); yerelleştirme; güzellik
ve moda için ilk reçeteler, gerçek bir işle.

**Kayıt:** B43 satır dosyasındaki "16 koltuklu yol kuruldu ve kabul edildi" cümlesi bugünkü gerçeğe göre düzeltilir;
her dilim bitince satıra tek tarihli not düşülür.

## 14. Riskler

| Risk | Karşılığı |
|---|---|
| "Gerçek çekim gibi" hükmünü makine veremiyor | Hüküm sizde; yaratıcı bakış yönetici oturumda; makine yalnız kesin kusuru eler |
| Ayrı çekimler arasında yüz ve kostüm kayması | Kilitler, süreklilik kilitleri, zaman kodlu şüphe; üç kişide kabul denemesi |
| Küçük etiket yazısı hiçbir modelde tutmuyor | Gerçek paket bindirme; yazı kodla |
| Türkçe ve Arapça konuşma | Ses yolu bizde ölçülmeden söz verilmez |
| Ödünç oyunculukta ince ifadeler kayboluyor | O çekim dal A'ya ya da gerçek çekime |
| Yerel makine belleği | Bellek ölçümü, kısa deneme, durma koşulu |
| Tek kaynaklı yöntemler | İşaretli; Dilim 0 ve 2 kendi işimizde sınar |
| Modeller ve fiyatlar hızla değişiyor | Motor adı beceride değil, taranan tabloda durur |
| Güzellik ve moda için üretken reçete yok | Satılabilir yol gerçek çekim + yapay dünya; üretken yol aday |
| Hacimde iki bakışınız darboğaz olur | §3.2: ölçüm birikince ayrı karar |

## 15. Açıp bakabileceğiniz örnekler

| Karar | Örnek | Ne görülür, sınırı ne |
|---|---|---|
| İki kişi, tek 30 saniyelik çekim | https://x.com/CharaspowerAI/status/2101733174912979337 | 0–16,5 sn replikler ve yüzler tutuyor; **16,8–17,7 sn** bardak çoğalıyor, kol bulanıyor, kamera sıçrıyor |
| İki kişi, film gibi kapsama (57 sn, Almanca) | https://x.com/second_bassoon/status/2117307653320007954 | **29,75–32,25 sn** replik, ağzı kapalı dinleyenin üstünde; izleyiciler sesi "ince" buldu |
| Üç kişi, beş model | https://x.com/mxvdxn/status/2127630565126140064 | Çekimler arasında kimlik kayması |
| Altı konuşan kişi, reklam | https://www.youtube.com/watch?v=bt1fHL6HJvs | Yapımcının kendi işi; promptları elimizde |
| Üç konuşan kişi, 30 sn tek üretim | https://www.youtube.com/watch?v=MY6f9xnYOwU | Seslerden biri kadraj dışından |
| Dinleyeni döndürme, önce-sonra | https://x.com/Nleinx6/status/2127762121136222521 | İlk 5 saniye yan yana |
| Blender maketli ve maketsiz | https://www.youtube.com/watch?v=b5RI-tdtyE0 (09:12–09:48) | Maketsiz: arabaların yönü ve yeri yanlış. Maketli: yanlış dirsek de aynen geçmiş |
| Tek gerçek çekimden çok açı | https://www.youtube.com/watch?v=4WYeOTUgnYY | İki ıskalama ve geciken el sallama da gösteriliyor |
| Telefonla çekilmiş oyunculuktan sahne | https://www.youtube.com/watch?v=FJfMTvZvX7w | İzlenenler içinde "gerçek insanla çekilmiş"e en yakın sonuç |
| Parlaklık filtresi, önce-sonra | https://www.youtube.com/watch?v=ZadT8iNcP1Q (2:44–3:30) | Tek yüz, tek ölçüm |
| Sakal: H3 ile Wan, aynı çözünürlük | `research/r7/frames/beard/t2-beard-crops.jpg` | Kare kırpması; hareket içinde değil |
| Kendi tek-1 yüzümüz | `local/ablation/crops/A-face-x2-view.png` | Karşı koşusu henüz yok |

## 16. Denetimler

- **Kör denetim (Sol):** 9 A ve 10 B bulgusu; hepsi bu sürümde işlendi. Başlıcaları: yerel denemenin bellek koşulu ve
  durma kararı; iş kartında sağlayıcı, uç ve tavan; kapının üç sonucu ve eşiklerin sonradan devreye girmesi; hükmünüzün
  o işte kalması; fotoğraf, site adresi ve fiziksel ürün için giriş kararları; üç kişilik kabul denemesi; ayrı ses yolu;
  örneklerin bağlantıyla kararın yanına konması; kabul senaryoları ve büyük işler. Rapor: `blind/SOL.raw` (son bölüm).
- **ChatGPT'nin eleştirisi:** ana mimariyi temel almayı önerdi; beş eksik ve beş kırılma noktası yazdı; hepsi işlendi
  (§3.4, §3.1 üretim ve teslim, §9, §10). Metin: `chat/chatgpt-plan-critique.txt`.
- İkinci kör göz olarak Fable koşmadı (haftalık kotası %94'te); yerine ChatGPT'nin eleştirisi alındı. İkinci denetim turu yok.

## 17. Sizden istenen

1. **Plan:** evet / hayır.
2. **Dilim 2 için ücretli motor tavanı 200 $** — önerim evet. Hayır derseniz §13'teki sınırlı yerel yol yürür.
3. **Yerel indirmeler** (Dilim 0 ve 3): Blender MCP eklentisi ve H3 karakter değiştirme eklentisi (toplam 1 GB'ın
   altında) — önerim evet. Büyük dosyalar (14 GB ve 11 GB'lık iki model) ancak Dilim 3'ün ölçümü isterse ayrıca sorulur.
4. **B43 satırındaki eskimiş cümlenin düzeltilmesi** — önerim evet.
