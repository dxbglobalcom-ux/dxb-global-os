**B, düzeltmelerden sonra ağaca girmeli. Parça 21 bu hâliyle kapanmamalı.** İki kod da işin bir parçaya iki kez verilmesini önleyen temel yapıyı kuruyor. İkisinde de sweep, iş ve run kilidini aldıktan sonra başka bir kilitte süresiz bekleyebiliyor. A ayrıca ortak bitirme işlevinde, açık bir işi `job_ended` gerekçesiyle kapatıp parçayı `working` bırakabiliyor. B bu geçişi reddediyor.

Verilen ilk koşum kayıtlarında A ve B için ayrı ayrı **264/264** test yeşil. A’nın beş çalışan denemesi 60,88 claim/sn, B’ninki 54,84 claim/sn. Tohumlar farklı. Ayrı 500 parçalık *başarısızlık yayılımı* ölçümünde A 122,0 ms, B 126,3 ms ve iki kayıt da 499 parçanın bloklandığını gösteriyor. Depoya yazmadan, kilitli test revizyonunu ve iki teslimi okudum. Bu oturumda veritabanı koşumu yapılmadı. 10.000 geçmiş run altındaki plan ve süreler **UNVERIFIED**. [A ilk koşum][outa] · [B ilk koşum][outb] · [Sözleşme][spec]

## 1. SQL’yi açmadan önce

Sözleşmeden çıkardığım 48 arıza ihtimali aşağıda. Bunlar denetim sorularıydı. Kodda doğrulananlar sonraki bölümde.

| Alan | Yeşil testle kaçabilecek arızalar |
|---|---|
| İki claim | 1. Aynı parçaya iki `taken`. 2. Aynı işte ikinci parça hazırken ikinci oturuma `nothing`. 3. İlk iş kilitliyken serbest ikinci işe ulaşamama. 4. Sıralayan join’in denenmemiş işi kilitlemesi. 5. Sıralayan join’in çoktan alınmış parçayı döndürmesi. 6. İlk okumadan sonra kaybedilen aday için `nothing`. |
| Üç ve beş oturum | 7. Bir iş kilidini tutarken başka işte bekleme. 8. İki ayrı kilit beklemesinin bir saniyeyi aşması. 9. Beş çalışan ve beş hazır parçadan birinin uyanış beklerken kalması. 10. İki oturumun paylaşımlı run kilidini birlikte yükseltmesi. 11. Run kilidini bekleyen act’in önceki durumu kullanması. 12. Job kilidi isteyen act’in run’ı önce alarak end ile kilit döngüsü kurması. |
| Seçim ve çalışan | 13. Eksik bağımlılığı olan hazır parçanın kuyruğu tıkaması. 14. `waiting` işten claim. 15. Zaman alanının çalışma izni sayılması. 16. İş sırasını uygun olmayan parçanın event numarasının belirlemesi. 17. Adı verilen çalışanın sessizce değiştirilmesi. 18. Yük hesabının başka servisin veya başka lane’in açık run’larını dışarıda bırakması. |
| Hayat, bakış ve sweep | 19. İlk okumadan sonra restart olduğunda claim’in eski hayatla alması. 20. Sweep’in hayatı motor kilidinden önce okuması. 21. Motor kilidinin claim’in FK denetimiyle çatışması. 22. Job ya da run kilitliyken sweep’in beklemesi. 23. İlk aday meşgulken ikinci adaya geçmemesi. 24. Yenilemeden sonra eski kararı uygulaması. 25. Bir çağrıda iki run kapatması. 26. Başka servisin run’ını kapatması. 27. Yaş hesabında sayaçların ters çıkarılması veya eşiğin `> 4` olması. 28. Tek bakış aralığında iki bakış sayılması. 29. Restart’ın bakış sayacını sıfırlaması. 30. Dördüncü bakışta hâlâ açık run’ın yenilemeyi reddetmesi. |
| Yetki, bitirme ve kayıt | 31. Sahiplik, hayat, iş ve ajan ret sırasının değişmesi. 32. Geç harcama kaydının reddedilmesi veya halefin run’ına yazılması. 33. İki bitirmenin birbirinin harcamasını ezmesi. 34. İlk bitirme geri alındığında ikincinin yine reddedilmesi. 35. Yanlış run, part, job, agent veya aktörün döndürülmesi. 36. `broken` ve `lost` dışındaki sonuçların kotayı tüketmesi. 37. Kotadaki alarmın yanlış eventi göstermesi. 38. Run ve parçanın ayrı ayrı kalıcılaşması. 39. Bitmiş işin donmuş parçasının hareket etmesi. |
| SQL, yükseltme ve maliyet | 40. `NULL` yüzünden kapanış ve sonucun eşleşmemesi. 41. `NULL` bileşenli anahtarın kapsamı delmesi. 42. Bilinmeyen harcamanın sıfıra çevrilmesi veya `NaN` kabulü. 43. Parametre ile sütun çakışmasının filtreyi etkisiz kılması. 44. Cascade’in run kimliğini kaybetmesi. 45. Geri alınan alt işlemin gerekli uyanışı yutması veya yanlış uyanış bırakması. 46. Yükseltmenin mevcut satırları değiştirmesi ya da ret sonrası yarım kalması. 47. Eski imza, yanlış rol veya geri alınmış platform yetkisiyle çalışma. 48. Çok sayıda bitmiş run’ın her claim ve sweep’i pahalılaştırması. |

## 2. A ve B’nin denetimi

### §2’deki 26 karar

| Karar | A ve B’de görülen |
|---|---|
| 1–2 | Claim bir run açıyor. Model denemeleri ayrı satırlar. `job_id` ve `part_id` zorunlu ve aynı parçaya bağlı. Turn run’ı §8’deki genişlemeyi bekliyor. |
| 3–4 | Motorun kimliği sabit. Hayat ve bakış sayaçları ayrı. Run numarası parça başına benzersiz. Açık run benzersizliği kısmi unique index ile tutuluyor. Sonuç ve kapanış zamanı eşleşiyor. Satır silme ve bitmiş satırı değiştirme tetikleyicilerle korunuyor. |
| 5–6 | Attempt, aynı run’daki önceki attempt’i açıkça adlandırıyor. Tool call run’a bağlı. İki tablonun kapanış, hata ve değişmezlik kuralları mevcut. A’nın karakter denetimi için **class B 6** var. |
| 7 | Mevcut parçalara `0/3` geliyor, varsayılanlar kaldırılıyor. `events.run_id` opsiyonel ve bağımsız FK. Ready indeksi ve `RESTRICT` anahtarlar var. |
| 8 | Üç imza run alıyor. Eski imzalar düşüyor. Geçişler kendi adlarına bilinmeyen run’ı reddediyor. Açık run giriş ve çıkış şartları, cascade’e run aktarımı, alarm, sayaç sıfırlaması ve `NOTIFY` var. A’nın ortak bitirme yolunda **class A 2** bu değişmezi bozabiliyor. |
| 9–10 | Dokuz giriş `os_engine` rolüne açık. Sahiplik, hayat, iş ve ajan sırasıyla okunuyor. Act, run’ı `FOR NO KEY UPDATE` ile tutuyor. Yabancı servis retlerinden önce alınan kilit için **class B 3** var. |
| 11 | Aday okuma, iş kilidi ve taze seçim ayrı. Her iki kod üç cevabı ayırıyor. Bir saniyelik toplam sınır ve dolaylı FK kilidi için **class B 2 ve 4** var. |
| 12–13 | Dört bakış eşiği, bitirilmemiş eski run’ın yenilenebilmesi, restart sırasında bakışların korunması ve hayatın artırılması var. Restart’ı bekleyen sweeper yeni hayatı kilitten sonra okuyor. |
| 14 | Öncelik sırası ve çağrı başına en fazla bir son doğru. Beklememe şartı **class A 1**, bayat adayın cevabı **class B 1**. |
| 15–16 | Worker üç sonuç verebiliyor. İki giriş de ortak bitirme işlevini kullanıyor. B, canlı işte `job_ended` sonucunu reddediyor. A için **class A 2**. |
| 17 | Açık satır kilitleri, motor → iş → run → parçalar → attempt/call sırasını izliyor. DML’nin FK kilitleri ve sweep’in tablo kilitleri ayrıca değerlendirildi. Girişler READ COMMITTED istiyor. |
| 18–19 | Start’lar run yetkisini, model durumunu veya araç iznini soruyor. End’ler yalnız kendi servisinin kaydını bir kere kapatıyor. Geç kullanım ve harcama run’ı yenilemiyor. Dört giriş işin konusuna `look` gönderiyor. |
| 20–21 | Yeni event kelimesi yok. `job_ended` bitirmesi parça eventi yazmadan iş konusuna bakış gönderiyor. Şekil ve kural kodları yerinde. Testin ret metni denetimi eksik. |
| 22–23 | Uyku, bakış sayacıyla ele alınmış. Durdurma ve kapasite kilitlerinin yeri sözleşmede, B’de ayrıca giriş yorumunda. İki kod da `NOTIFY` ifadesi kullanıyor. Kayıtlı koşum, ilgili 22 platform fonksiyonu PUBLIC’e kapatıldığında dokuz girişin çalıştığını bildiriyor. |
| 24–26 | Model checker eklenmemiş. Beş çalışan denemesi var. Hazır taşıyıcı kararı ve ağır iş süreci SQL’ye ek yük getirmiyor. `the-chain.md`’nin 17. dosyaya yükseltilmesi kapanış işi. |

[Parça 21 §2][spec] · [Parça 20 yasası][law20] · [Zincir §3][chain] · [A şema][sa] · [B şema][sb] · [Yetki vakaları][tperm]

### class A bulguları

**class A 1 — Sweep’in beklemeden geçmesi. Kod A ve B · REFUTED.** A `engine_sweep.sql:65–89` iş ve run’da `SKIP LOCKED` kullanıyor, sonra `fn_run_over.sql:79–116` üzerinden başka SQL çalıştırıyor. B `engine_sweep.sql:63–117` parça satırlarına da `NOWAIT` uyguluyor, sonra yine yasaya giriyor. İkisinde de ikinci oturum `os.parts` üzerinde `SHARE` tablo kilidi tutarsa satırları almak için gereken `ROW SHARE` geçebilir. Run kapatılırken ve parça geçişi yazılırken `os.parts` üzerinde gereken `ROW EXCLUSIVE` bekler. Bu sırada sweep motoru, işi ve run’ı tutar. Bir üçüncü oturumun aynı motoru başlatması veya aynı işi alması bundan etkilenir. Bu, olağan `CREATE INDEX` kilit sınıfıyla da oluşur. Ayrıca ilk iş kilitleme sorgusu `EXCLUSIVE` tablo kilidinde bekler. Kilitli test bu ikinci beklemeyi bizzat bekliyor ve her iki kodu da yeşil geçiriyor. `fn_look` da yayın yolunda 250 ms’lik kilit sınırı kullanıyor. **Gereken düzeltme:** motor satırının hayatı sıralamak için beklediği yolu koruyarak, aday seçimi ve sonlandırmanın tamamında kilit çekişmesinde ilerleme davranışını tutturmak. Adayı geçerken yarım bitirme, event, harcama veya uyanış kalmamalı. Aşağıdaki tezgâh adımıyla düzeltme kanıtlanmalı. [A sweep][asw] · [A bitirme][aover] · [B sweep][bsw] · [B bitirme][bover] · [Parça yasası][bp] · [Mevcut bekleme vakası][tcon] · [Yayın sınırı][look]

**class A 2 — Açık job için `job_ended` bitirme. Kod A · REFUTED. Kod B · STANDS AFTER ATTEMPTED REFUTATION.** İç çağıran canlı job ve açık run’ı sözleşmedeki sırayla tutup `fn_run_over(run, 'job_ended')` der. A, bu sözü `sweeping` olarak kabul eder, run’ı kapatır ve parça geçişine girmeden döner. Commit olursa canlı job’da `working` parça kalır ve açık run kalmaz. Sonraki claim bu parçayı seçmez. Bugünkü iki dış girişten bu yanlış gerekçeye ulaşan yol bulmadım. Hata, bitirmelerin tek yazarı olarak sonraki parçalara devredilen işlevin kendi davranışında. B `fn_run_over.sql:51–59` satırlarında yazıdan önce reddeder. **Gereken düzeltme:** A’nın yolunu alacaksak B’nin korumasını da almak ve açık job ile bitmiş job’u ayrı bir iç giriş vakasında sınamak. [A bitirme][aover] · [B bitirme][bover] · [Sözleşme §2.16][spec]

### class B bulguları

| Bulgu | Claim · Kod · Verdict | Senaryo, etkisi ve gereken düzeltme |
|---|---|---|
| **class B 1** | Sweep `again` dediğinde hâlâ sona ermesi gereken bir aday var · İkisi · **REFUTED** | Sweep dördüncü bakışta ilk adayı okur. Bir oturum iş satırını tutarken ayrı bir oturum run’ı yeniler ve commit eder. Sweep iş satırını geçer ve `again` der. Bu noktada tek adayın yaşı bir bakıştır. Kod `again` kararından önce bu adayın görünür, güncel uygunluğuna bakmıyor. İş kaybı yok, motor gereksiz bir bekleme turu alır. `again` için geçilen adayın durumunu tazele ve yalnız yenilenmiş adayla üç oturumluk vaka ekle. [A sweep:65][asw] · [B sweep:63][bsw] |
| **class B 2** | Claim aynı satırı iki güçte almaz · İkisi · **REFUTED** | İş tutulduktan sonra `INSERT os.runs`, `runs_part_fkey` ile parçaya `KEY SHARE` alır. Sonra `part_transition` aynı parçayı `NO KEY UPDATE` ile tutar. §2.17’nin tek güç kuralına aykırı. İş kilidi ve `KEY SHARE` uyumluluğu nedeniyle mevcut giriş çiftlerinde bundan doğan bir deadlock bulmadım. Seçilen parçayı ilk FK erişiminden önce gereken güçte tut ve kilit sırasını yeni, henüz görünmeyen run’ın INSERT’i için açıkça göster. [A claim:118][ac] · [B claim:119][bc] · [A şema:61][sa] · [B şema:58][sb] · [B parça geçişi:90][bp] |
| **class B 3** | Yanlış servisin isteği sahip olmadığı işi bekletmez · İkisi · **REFUTED** | Sahiplik, `run_end`’de iş ve run kilidinden, act kontrolünde run kilidinden, geç kayıtlarda attempt/call kilidinden sonra okunuyor. Örneğin run tutuluyorsa yanlış servisin `run_end` çağrısı, ret almadan önce iş satırını tutar. Üçüncü oturum aynı işte serbest bir parçayı alamaz. Mevcut test nihai `run.not_yours` cevabını yargılıyor. Değişmez açan servis anahtarını kilitten önce denetle, değişebilen hayat ve durumu kilitten sonra oku. [A run_end][ae] · [B run_end][be] · [B act kontrolü][bact] · [Yabancı servis vakası][tspend] |
| **class B 4** | Claim’in tek fallback’i toplam en fazla bir saniye bekler · İkisi · **UNVERIFIED** | Fonksiyonun `lock_timeout='1s'` ayarı her kilit beklemesine uygulanır. Aynı job’ın tuple kuyruğunu ve sonra güncel sahibinin işlemini bekleyen üçüncü oturum için toplam süreyi bir saniyeye bağlayan kod yok. İki oturumlu test tek engeli ve GUC iadesini ölçüyor. Üç oturumla toplamı ölç. Gerekirse gerçek süre sınırını uygula ve timeout’un kaynağını koru. [A claim:64][ac] · [B claim:65][bc] · [Timeout vakası][tclaim] |
| **class B 5** | Geçmiş büyüdüğünde sweep ve ajan yükü açık satırlara orantılı kalır · İkisi · **UNVERIFIED** | Açık-run indeksinin anahtarı `part_id`. Sweep `opened_by` ile tarıyor. Unnamed seat seçimi `agent_id` ile açık run sayıyor. PostgreSQL kısmi indeksi tüm açık satırlar için kullanabilir veya tablo tarayabilir. Servis ve ajan başına erişim yolu garanti edilmiyor. Aynı işi boşaltan sweep döngüsü adayları her çağrıda yeniden tarayıp sıralar. 10.000 kapanmış run ile planı ölç. Geçmiş taraması veya tüm servislerin açık run’larına tarama çıkarsa servis ve ajan için uygun kısmi indeksleri ekle. [A şema][sa] · [B şema][sb] · [B claim:102][bc] · [B sweep:49][bsw] |
| **class B 6** | Hata kodu ve para birimi doğrulaması çağıranın collation’ından bağımsız · A · **REFUTED** statik olarak, ICU koşumu **UNVERIFIED** | A’daki regex ifadeleri collation’ı sabitlemiyor. Çağrı, karşılaştırmaya nondeterministic ICU collation taşıdığında PostgreSQL 17 regex işlemi şekil için beklenen `22023` veya başarılı bitirme yerine hata üretebilir. B sütun CHECK’lerinde ve girişlerde `pg_catalog."C"` kullanıyor. B’nin ASCII denetimini al ve geçerli bir kodla collation vakasını koş. [A attempt_end:18][aat] · [A call_end][acl] · [B attempt_end:17][bat] · [B şema:116][sb] |
| **class B 7** | Kilitli vakalar §5’in ayırıcı iddialarını tek tek ölçer · İkisi · **REFUTED** | Aşağıdaki test açıkları aynı yanlış mutasyonların iki kodda da yeşil kalmasına izin veriyor. Her bulgu için gözlemci oturumunda cevabı, kalıcı satırı ve varsa uyanışı ayrı sınayan vaka ekle. [Kilitli test revizyonu][tests] |

**class C 1 — Saat geri alınırken end tetikleyicisi. Kod A ve B · STANDS AFTER ATTEMPTED REFUTATION.** Yeni tablolar, daha önceki `fn_fixed` korumasını kullanıyor. `ended_at` yazılırken alınan saat ile tetikleyicinin saati arasında saat geri çekilirse, tetikleyici sonu gelecekte görüp işlemi geri alabilir. Lease’in bakış hesabı bundan bağımsız. Bu davranış eski korumanın kendi kuralı. [Sabit alan koruması][fixed]

### Her girişin kilit ve karar yolu

- **`engine_start`.** İlk satır için unique anahtar ve `ON CONFLICT DO NOTHING` yarışın kazananını seçer. Mevcut satırda iki kod da motoru `NO KEY UPDATE` ile tutar, bekleme sonrasında zamanı ölçer, `life` artırır ve `looks` değerine dokunmaz. Sweep aynı kilidi kullanır. Claim’in motor kontrolü düz okuma, FK erişimi `KEY SHARE`. Bu yüzden mevcut motor satırında sweep ile claim birbirini bu anahtar üzerinden kilitlemez. [A engine_start][astart] · [B engine_start][bstart] · [B şema][sb]
- **`run_claim`.** Önce hayat, sonra hazır parça, iş durumu, bağımlılık ve uygun çalışan adayları kilitsiz okunuyor. İş sırası `priority DESC`, `due_at NULLS LAST`, en küçük **uygun** parça eventi ve iş ID’si. A ve B aday iş ID’lerini listeliyor, sonra birer birer `SKIP LOCKED` ile deniyor. İlk tarama boşsa `nothing`. Sonraki taze okumada işin durumu, bağımlılıklar ve çalışan tekrar soruluyor. İlk turda hiç iş alınmadıysa en öndeki iş için tek bekleme yolu var. Başka iş alınmışsa bu yola girilmiyor. Taze okumada kaybedilen aday ve fallback timeout’u `again`. Yazıdan önce motorun hayatı ve bakışı tekrar tek satırdan okunuyor. Sonra yeni run, gerekiyorsa job’ın `working` geçişi, ardından part’ın `working` geçişi geliyor. `taken` ile yaratılan run ve seçilen iş/parça, varsa daha önce kilitlenip boş çıkan işler commit’e kadar tutuluyor. Denenmemiş iş serbest. `nothing` ve `again` yanıtlarının diğer dört alanı boş. Mevcut düz heap ve UUID anahtarı altında fallback’teki iş tablosunun `ROW SHARE` kilidi ilk `SKIP LOCKED` adımından zaten alınmıştır. Part FK’si, part geçişi ve diğer yazı hataları handler’ın dışında kalır. [A claim][ac] · [B claim][bc] · [İş ve parça anahtarları][schema16]
- **Ajan seçimi.** Adı verilen ajan her lane’de kullanılıyor. Adı verilmeyen `seat` için aktif ve principal’ı olan ajanlar arasından, bütün servis ve lane’lerdeki açık run sayısı ve ardından ID kullanılıyor. Adı verilmeyen studio ve machine için servis hareket ediyor. Farklı iki işte eşzamanlı seçim aynı az yüklü ajanı görebilir. §2.11’in iş kilidi altında yapılan seçiminden ajan başına küresel bir rezervasyon çıkmıyor. [A claim:84][ac] · [B claim:84][bc] · [Ajan seçimi vakaları][tclaims]
- **`engine_sweep`.** Motor kilidi → hayat ve zamanın taze okuması → gerekiyorsa tek bakış → öncelikli açık run taraması. Sıra `job_ended`, `outage`, `withdrawn`, `lost`; her grupta en eski beat ve ID. İki kod da yalnız kendi servisinin run’larına bakıyor. İş ve run kilitlerinden sonra gerekçeyi yeniden hesaplıyor. Yenilenmiş veya kapanmış run geçiliyor. Bir başarılı bitirmede çıkıyor. A, parça `NOWAIT` denetimini ortak bitirme işlevinin içinde yapıyor ve satırsız dönüşü `again` sayıyor. B, parça kümesini önceden yokluyor. İki kod da bu sırada alınmış iş ve run kilitlerini işlem sonuna kadar tutabiliyor. Kısmi parça kümesi, `NOWAIT` hatasına giren alt işlemle bırakılıyor. Alt işlemin içinde henüz yazı veya `NOTIFY` yok. [A sweep][asw] · [A bitirme][aover] · [B sweep][bsw]
- **`fn_run_may_act`, `run_renew`, iki start.** Run kilidinden sonra sahiplik → kapanmış run veya eskimiş hayat → sona ermiş job → yetkisiz ajan. Run’ı ilk alan işin veya motorun değişmesinden önce yetkiyi okuduysa o act’in tamamlanabilmesi §2.10’da verilmiş. Renew işi kilitlemez ve yayın yapmaz. `attempt_start` bundan sonra modelin varlığını ve aktifliğini, ardından replacement’ın aynı run’da ve bitmiş olduğunu denetler. `call_start` aracın varlığını ve parçanın seat role iznini denetler. İki start’ın kaydı ve `look` aynı işlemde. [A act kontrolü][aact] · [B act kontrolü][bact] · [B renew][br] · [B attempt_start][bas] · [B call_start][bcs]
- **`run_end` ve `fn_run_over`.** Dış giriş önce şekli, izolasyonu ve aktörü sorar. İş ID’si değişmez anahtardan okunur. İş ve run tutulduktan sonra sahiplik ve hayat yeniden okunur. `done/failed` parçaya aynı durumu verir ve ajan varsa onun adına yazılır. `broken/lost` bir kayıp sayar ve sınırda `blocked` yapar. Sınırın altında veya `outage/withdrawn` durumunda parça bağımlılığa göre `ready/waiting` olur. Bitmiş iş önceliklidir, `job_ended` yazılır, parça donar ve yalnız `look` gider. Aktifliğini yitirmiş ajan için worker’a `withdrawn` döner. A kaybı geçişten önce, B geçişten sonra yazar. B’de araya commit girmediği için başka oturuma eksik sayaç veya erken alarm görünmez. A’nın özel `job_ended` açığı yukarıda. [A run_end][ae] · [A ortak bitirme][aover] · [B run_end][be] · [B ortak bitirme][bover]
- **`attempt_end` ve `call_end`.** Şekil en başta. Önce kendi kayıt kilidi, sonra değişmez run sahipliği ve kayıt sonu okunuyor. İlk commit kazanır. İlk rollback sonrası ikinci kayıt alınabilir. İş bitmiş veya eski hayat kapanmış olsa da aynı servis geç cevabı yazabilir. Yeni run, lease ve parça durumu değişmez. İki kod da bağlı kaydı değiştirmek için job veya run’da daha güçlü bir kilit istemiyor. [A attempt_end][aat] · [A call_end][acl] · [B attempt_end][bat] · [B call_end][bcl] · [İki bitirme vakaları][tcon]
- **`job_transition`, `part_transition`, `fn_event`.** İlk ikisi aynı job mutex’ine girer. Part geçişi `part.job_not_routed` ardından `part.no_open_run`, çıkışta `part.run_open` ve sonra ilgili bağımlılık şartını sorar. Etkilenen parçaları ID sırasıyla, event’leri ise önce istenen parça, sonra bağımlılar sırasıyla yazar. Yalnız istenen `working → blocked` alarm üretir. `ready`, ilk `routed` ve `waiting → working` payload’suz `NOTIFY` üretir. Event’in kapsamı job/part anahtarından, neden olan run ayrı FK’den gelir. Böylece başka job’daki bir run da olaya sebep olabilir. A ve B’de bir yayın veya geçiş geri alındığında önceki yazılar da aynı işlemle geri gider. [A job yasası][aj] · [B job yasası][bj] · [A parça yasası][ap] · [B parça yasası][bp] · [B event yazarı][bev]

**Kilit çiftlerinin sonucu.** `start/start` ve `start/sweep` motor satırında sıraya girer. `sweep/claim` ve `sweep/end` job veya run meşgulse geçebilir. `claim/claim` ikinci işi ancak atlayarak dener, fallback’e elinde iş kilidi olmadan girer. `run_end`, iki yasa geçişi ve claim’in yazdığı geçişler aynı job kilidinden geçer. Run’da başlayan renew ve start yolları sonradan iş satırında güncelleme kilidi istemez. Attempt/call end kendi çocuk satırında bitirir ve üst run’ı düz okur. Event FK’lerinin `KEY SHARE` kilitleri bu girişlerin `NO KEY UPDATE` kilitleriyle uyumlu. Sözleşmedeki işlem sınırları içinde bu çiftlerden bir satır kilidi döngüsü çıkmadı. Tablo kilitleri, yayın yolu ve başka servise ait satırın erken tutulması yukarıdaki bulguların kapsamındadır. [Zincir ve tablo anahtarları][schema16] · [Kilit ve yarış vakaları][tcon]

### NULL, yükseltme ve maliyet

| Denetim | Sonuç |
|---|---|
| **CHECK ve NULL** | Motor hayatı, bakışı ve tarihleri, run numarası ve hayatı, yenileme bakışı, part `attempts/cap` ve zorunlu başlangıç tarihleri `NOT NULL` ile korunuyor. Son zamanlar opsiyonel, verildiğinde sonlu. A’da outcome/failure/maliyet kontrollerinin opsiyonel yolları açık yazılmış. B’de run/attempt/call outcome listelerinin, failure regex’inin ve iki alanı da boş maliyetin sonucu `UNKNOWN` olabiliyor. Önündeki `IS NULL` eşitlikleri yanlış çifti `FALSE` yapıyor. Örneğin bitiş var ve outcome boşken iki kod da reddeder. Replacement’ın kendi kendini gösterme CHECK’i ve dört token CHECK’i iki kodda da `NULL` kabul eder. Bir token `NULL`, başka bir token negatifse negatif karşılaştırma tüm CHECK’i `FALSE` yapar. `NaN` üst `Infinity` sınırını geçemez. Açık attempt’e harcama yazılamaz. |
| **Nullable FK** | `runs.agent_id` ve `events.run_id` opsiyonel. Replacement FK’sinde `run_id` zorunlu, `replaces_id` opsiyonel. Replacement verildiğinde aynı run’daki gerçek ID zorunlu. Runs’ın `(job_id,part_id)` çiftinin iki ucu ve diğer zorunlu referanslar dolu. MATCH SIMPLE üzerinden şartlı zorunlu bir anahtarın atlandığı yol bulmadım. |
| **Yükseltme** | İki migration da `os.parts` üzerinde `ACCESS EXCLUSIVE` alıp `working` satır varsa `55000` ile, DDL’den önce durur. Zincir migration ile defter satırını bir işlemde yürütür. Diğer yol mevcut part’lara `0/3` verir, varsayılanları kaldırır ve eski event’leri `run_id=NULL` bırakır. Bu iki veri dolu yükseltme koşumu verilen ilk test loglarında yok. **UNVERIFIED.** Geçiş dosyası ile ayrı bir işlemdeki functions pass arasında eski üç imza düşmüş olur. Yeni pass’in yeşili, migration’ın yeşilinden ayrı görülmeli. |
| **Zincir ve yorumlar** | Dosya şekli, `SET LOCAL ROLE`, eski imzaların `DROP FUNCTION IF EXISTS` ile düşürülmesi, tetikleyicilerin `ENABLE ALWAYS` olması, güvenli `search_path`, tek fonksiyon imzası ve grant biçiminde ayrı bir §3 ihlali bulmadım. Her iki sweep’in başlığındaki “yalnız motor satırı bekletebilir” iddiası **class A 1** ile çürüdü. A ayrıca ortak bitirmede donmuş durum için job’ın gerçekten bitmiş olmasını sağlamıyor. |
| **10.000 bitmiş run, 500 part** | Claim önce tüm uygun lane adaylarını gruplar ve job sırasını çıkarır. Kilitlenen job’ın taze seçimi `parts(job_id,id)` ve bağımlılık anahtarlarını kullanabilir. Yeni numara için `(part_id,number)` indeksi uygun bir geri tarama sunar. İsimsiz seat yükü ve sweep’in servis filtresi için açık-run indeksi yalnız `part_id` ile başlar. Tam geçmiş taraması zorunlu değildir, plan ölçülmeli. Bir sweep bir run bitirdiğinden 500 uygun açık run’ı boşaltırken aday kümesi yeniden taranır ve sıralanır. Kotada, iki kod da önce etkilenen bağımlıları bulup kilitler, sonra yasa kümenin üzerinden tekrar geçer. Her hareket eden parça ayrı event ve `look` yazar. Kaydedilen 500 parça denemesi `run_end('failed')` süresidir. Kotaya ulaşan sweep’i veya 10.000 run’lık geçmişi ölçmez. |

[A şema][sa] · [B şema][sb] · [Sabit alan koruması][fixed] · [Zincir §1 ve §3][chain] · [500 parça vakası][tfive]

### §5 testlerinin iki kodda kaçırdığı yollar

| §5 | İki kod için yanlış yeşil veya yanlış kırmızı |
|---|---|
| **R / M** | R, şekli ve anahtarları iyi ayırıyor. Dosya 16 üzerinde **veriyle** başarılı ve reddedilen 0017 yükseltmesi ilk koşumların beş dosyasında yok. Temiz kurulum bu iki yolu ölçmez. M’deki bağlı testlerin sonradan hazırlanması verilen kapsam. [Satır vakaları][trows] · [A ilk koşum][outa] · [B ilk koşum][outb] |
| **W** | Yanlış run ve ret sırası sınanıyor. `law.ts:23–42` bağımlılık eksikken **run yok** önceliğini ölçüyor. Aynı deneğin **kendi açık run’ı var** hâlinde, yasa `part.dependency_not_done` kuralını kendi başına koruyor mu, bu vaka ayırmıyor. W’de commit/rollback wake var. Bir cascade, ilk `ready` için `NOTIFY` yaptıktan sonra sonraki parçanın yazısı reddedilirse uyanışın da geri alındığını ayrı ölç. Mevcut veto ilk part yazısını, `NOTIFY` öncesinde durduruyor. [Yasa vakaları][tlaw] · [Veto vakası][tends] |
| **K** | İlk sıradaki uygun job’ın kaybedilmesi ve iki `again` yolu var. Başka lane’lerde açık yük ölçülüyor. Başka **servisin** açık run’ını yük toplamından çıkaran mutasyon `claims.ts:237–246` ile yakalanmaz. `run_claim` ilk hayat okumasını geçtikten sonra job kilidinde beklerken restart olup commit ederse gereken taze ret de ayrı bir K/C vakası olmalı. İki SQL bu taze kontrolü taşıyor. [Claim seçimi][tclaims] · [Claim yarışları][tclaim] · [Restart yarışları][tcon] |
| **E / C** | `at-once.ts:134–147`, taze sweep okumasını zorlamak için `EXCLUSIVE` tablo kilidine gerçek bir bekleme **şartı** koyuyor. Beklememe sözünü tutan sweep aynı vakada yanlış kırmızı alabilir. Yenileme bariyerini, beklememe şartından bağımsız kur. İlk adayın part satırının tutulması, üçüncü oturumlu toplam claim süresi ve yenilenmiş tek adayın `again` cevabı ölçülmüyor. A’nın iç kapanış yolu dış giriş testlerinden geçiyor. [Eşzamanlılık vakaları][tcon] · [Timeout vakası][tclaim] |
| **Beş çalışan** | Gözlemci açık run sayısını, başlayan her run’ın event’ini ve bağımlılık sırasını sınar. Çalışan döngüsü `nothing` ile `again`’i aynı kabul edip sonraki turda yine claim yapar. Yanlış `nothing` ile motorun gerçekte uyuyacağı durumu ve beş kısa claim’in tek turda ayrı ayrı beş parça almasını göstermez. Logda iki koşumda da gözlemcinin aynı `pg` istemcisinde örtüşen sorgu uyarısı var. Beş ayrı çalışan, altıncı sweep ve tek sıralı gözlemciyle cevapları da ölç. [Beş çalışan vakası][tfive] · [A ilk koşum][outa] · [B ilk koşum][outb] |
| **S / P / L** | Geç spend, iki concurrent end, rol ayrımı, HTTP retleri ve 22 kapalı platform fonksiyonu ölçülüyor. `fixtures/stage.ts:103–110` açıklama metninde durum ve bekleme sözlerini arıyor, `broken`, `lost`, `outage`, `withdrawn`, `job_ended`, `answered`, `refused` kelimelerini kapsamıyor. L’nin doğrudan yazıcı denetimi `renewed_at` ve `renewed_look` için ayrı sahiplik sınamıyor. Locale farkı ve yanlış servisin kilitte bekleme süresi de yeşilde saklanıyor. [Ret ölçüsü][tstage] · [Statik yazıcı vakaları][tstatic] · [Yetki vakaları][tperm] |

### Sonraki parçaların taşıdığı değişiklikler

| Parça | Anahtar, sütun ve imza etkisi |
|---|---|
| **22** | `fn_run_may_act` çıktısı ve job üzerinden okunan şirket/müşteri kapsamı yeterli. Yazı işin hayatta kalmasını gerektiriyorsa job önce tutulur. Başka müşterinin veya şirketin kendi masasının yetkisi yeni girişte yargılanır. Parça 21 tablosunda ek anahtar ihtiyacı çıkmadı. |
| **24** | `attempts=0` ve `cap` doğumda verilir. İhtiyaç kuralı hem yasanın `working` girişinde hem claim adayında aynı cevabı vermeli. Parça 21 §8 ilk `routed → working` çağrısını vurguluyor. Parça 20 ve BUILD §11 yeniden başlamayı da kapsıyor. Bu daha geniş kural uygulanabilir ve mevcut bir anahtarı değiştirmeyi gerektirmez. |
| **27** | Pause sonucu, bekleme kaydı ve aynı bekleme neslinin doğrulanması genişler. Job → run sırası korunarak tek işlemde yapılabilir. Outward idempotency anahtarı request’e aittir ve run ID’sinin değişmesiyle değişmemeli. |
| **29** | §8’in zaten saydığı iki nullable anahtar, bütün part/turn çifti CHECK’i, scope, topic, authority ve kaynak mesaj gerekir. Kod etkisi geniştir. İki act kontrolü `jobs` ile inner join yapıyor. İki bitirme işlevi part/job’a dayanıyor. Spend ve call girişleri `os:job:` konusu türetiyor. Turn’da NULL job ile `fn_look` reddeder, NULL part ile araç rolü bulunmaz. Turn yolu bu gövdelerde tamamlanmalı. Mevcut UUID anahtarları ve nine public imzanın değişmesi için kanıt görmedim. |
| **33** | Yaşam döngüsü, `again`’in yeniden sorulma zamanı, commit sonrası seat başlatma ve süresi dolan seat’i halefinden önce durdurma runtime’a ait. §8’in `next wake` alanı dışında zorunlu yeni sütun çıkmadı. **class A 1**, bu runtime sweep’e dayanmadan önce çözülmeli. |
| **37** | Model nedeni, `stub`, kota ve taşıyıcıya özgü token anlamları §8’de. Attempt ID dış çağrıdan önce commit edilip taşıyıcı destekliyorsa korelasyon anahtarı olarak kullanılabilir. Kayıp cevabı uzlaştırmak için taşıyıcının ayrıca bir istek anahtarı gerektirip gerektirmediği **UNVERIFIED**. Mevcut model FK’sini değiştirmek gerektiğine dair kanıt yok. |
| **39** | Runner kendi run’ına bağlanır. Reddedilen alet isteğini dış giriş atomik olarak kaydeder. Bugünkü `call_start` izin vermediği aracın satırını yazmaz ve doğru olarak raise eder. Reddedilmiş kullanımı kaydetme yolu §8’de planlanmış. |
| **40** | Handover yeni kapanış kelimesi ekler. `done` kapısı ve kontrol ajanının üreticiden farklı olması mevcut run ve artifact kayıtları üzerinden yargılanabilir. B’nin bitirme işlevi count’u part geçişinden sonra yazar. Gelecekte bir geçiş kuralı yeni count’u geçiş esnasında okuyacaksa bu yazım sırasını hesaba katmalı. Ek anahtar veya imza değişikliği kanıtlanmadı. |

[Parça 21 §8][spec] · [Parça 20 §8][law20] · [BUILD §6 ve §11][build]

### Tezgâhta çalıştırılacak kesin adımlar · UNVERIFIED

Aşağıdaki adımlar iki ayrı disposable veritabanında, aynı fixture ID’leriyle çalıştırılabilir. `:life`, `:job`, `:run`, `:part`, `:attempt`, `:service`, `:sweeper_pid` psql değişkenleridir. Worker oturumu gerçek `os_engine` login’iyle açılır. Owner oturumu fixture yazıları ve bariyerler içindir.

**Sweep’in beklemesi ve rollback.** Tek açık run’ı dördüncü bakışta kayba uygun hâle getir. Aşağıdaki `SHARE` kilidi part satır önkontrolünün geçmesine izin verir ve part yazısını durdurur. Kusurlu davranış, gözlemcide blocker ve worker’da `57014`. Düzeltmenin beklenen cevabı aday geçildiğinde `again`. Run, count, event ve wake için kısmi değişiklik bulunmamalı.

```sql
-- Owner H
BEGIN;
LOCK TABLE os.parts IN SHARE MODE;

-- Engine S
BEGIN;
SET LOCAL statement_timeout = '800ms';
SELECT pg_backend_pid();
SELECT * FROM os.engine_sweep(:life);

-- Observer, S çalışırken ve H bırakmadan
SELECT pg_blocking_pids(:sweeper_pid);
SELECT r.outcome, p.status, p.attempts
FROM os.runs r JOIN os.parts p ON p.id = r.part_id
WHERE r.id = :'run'::uuid;

-- H, Time-out veya sweep cevabı gözlendikten sonra
ROLLBACK;
-- S
ROLLBACK;
```

**Yenilenmiş tek sweep adayı.** Tek aday dördüncü bakışta sona uygun olsun. H iş satırını tutar ve savepoint sonrasında tablo kilidini alır. S ilk taramayı bitirip `ROW SHARE` bekleyince R yenilemeyi commit eder. H tablo kilidini bırakır ve satırı tutar. İki teslim için beklenen mevcut cevap `again`, görünür uygun aday sayısı sıfır.

```sql
-- H
BEGIN;
SELECT id FROM os.jobs WHERE id = :'job'::uuid FOR NO KEY UPDATE;
SAVEPOINT keep_row;
LOCK TABLE os.jobs IN EXCLUSIVE MODE;

-- S, ayrı engine oturumu
SELECT * FROM os.engine_sweep(:life);

-- R, S'nin H tarafından bloklandığı gözlendikten sonra
SELECT os.run_renew(:'run'::uuid);

-- H, S dönene dek işlemi açık tut
ROLLBACK TO SAVEPOINT keep_row;

-- Observer
SELECT e.looks - r.renewed_look AS age_in_looks, r.ended_at
FROM os.runs r JOIN os.engines e ON e.principal_id = r.opened_by
WHERE r.id = :'run'::uuid;

-- H
ROLLBACK;
```

**Claim’in toplam beklemesi ve restart.** Yalnız bir uygun job ile H aşağıdaki satır kilidini alır. Q aynı `FOR NO KEY UPDATE` sorgusuyla kuyruğa girer. Q’nun H’yi beklediğini `pg_blocking_pids` ile gözledikten sonra C çalışır. C beklemeye başladıktan yaklaşık 700 ms sonra H commit eder. Q kilidi aldıktan yaklaşık 700 ms sonra commit eder. C’nin süresini ve sonrasında `SHOW lock_timeout` sonucunu ölç. Ayrı tekrarda Q yerine başka `os_engine` oturumunda `SELECT os.engine_start()` commit edilir. H bırakınca C eski hayatla `engine.life_over` vermeli ve run açmamalı.

```sql
-- H, sonra Q, ayrı owner oturumlarında
BEGIN;
SELECT id FROM os.jobs WHERE id = :'job'::uuid FOR NO KEY UPDATE;

-- C, Q beklerken
\timing on
SET lock_timeout = '5s';
SET statement_timeout = '3s';
SELECT * FROM os.run_claim('seat', :life);
SHOW lock_timeout;
```

**A’nın iç bitirme yolu.** Platform login’i olmayan bir installer oturumunda, oturum login’ine bağlı servis principal’ı olan bir fixture kullan. Bu servis adına claim edilmiş açık run ve canlı job ile aşağıdaki işlemi yap. A için beklenen gözlem `job_ended/working`. B için beklenen sonuç yazıdan önce `22023`. Fixture’ı sahiplik denetimini atlayarak kurmaya gerek yok.

```sql
BEGIN;
SET LOCAL ROLE os_owner;
SELECT id FROM os.jobs WHERE id = :'job'::uuid FOR NO KEY UPDATE;
SELECT id FROM os.runs WHERE id = :'run'::uuid FOR NO KEY UPDATE;
SELECT * FROM os.fn_run_over(:'run'::uuid, 'job_ended');
SELECT r.outcome, p.status
FROM os.runs r JOIN os.parts p ON p.id = r.part_id
WHERE r.id = :'run'::uuid;
ROLLBACK;
```

**Collation.** ICU destekli tezgâhta owner `CREATE COLLATION os.p21_nd (provider=icu, locale='und-u-ks-level2', deterministic=false)` çalıştırır. Açık attempt ile engine oturumu `BEGIN; SELECT os.attempt_end(:'attempt'::uuid, 'failed', 'busy' COLLATE os.p21_nd, NULL, NULL, NULL, NULL, NULL, NULL); ROLLBACK;` çalıştırır. A’da regex hatasını, B’de valid bitirmeyi gözle.

**Yükseltme ve ölçek.** Dosya 16’ya kadar yükseltilmiş iki veri dolu tezgâhta her kod için `pnpm -s foundation:chain up --root "$audit_tree/db"` çalıştır. İlkinde `SELECT to_jsonb(p)-'attempts'-'cap', attempts, cap FROM os.parts p WHERE id=:'part'::uuid` ile önceki kolonları ve `0/3` değerini, `SELECT count(*) FROM os.events WHERE run_id IS NOT NULL` ile eski event’leri karşılaştır. İkincisinde eski yasayla `working` parça hazırla. Beklenti 0017’de `55000`, ardından `SELECT to_regclass('os.runs'), to_regprocedure('os.part_transition(uuid,text,uuid)')` ile yeni tablo yok ve eski imza hâlâ var. Ölçek için aynı tohumu ve 500 parçayı kullan. Sahte geçmişi 10.000 kapalı run olarak doldur, `ANALYZE os.runs; ANALYZE os.parts;` ardından iki girişin sürelerini `EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM os.run_claim('seat', :life);` ve `EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM os.engine_sweep(:life);` ile ayrı işlemlerde ölç. Fonksiyon sonucu iç planı açmadığı için ayrıca aşağıdaki erişimleri ölç.

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM os.runs
WHERE opened_by = :'service'::uuid AND ended_at IS NULL;

EXPLAIN (ANALYZE, BUFFERS)
SELECT agent_id, count(*)
FROM os.runs WHERE ended_at IS NULL GROUP BY agent_id;

EXPLAIN (ANALYZE, BUFFERS)
SELECT max(number) FROM os.runs WHERE part_id = :'part'::uuid;
```

[Zincir komutları][chain] · [Job yarış bariyerleri][tclaim] · [Sweep yarış bariyerleri][tcon]

## 3. Yan yana ve seçim

| Ölçüt | Kod A | Kod B |
|---|---|---|
| **class A** | Sweep’in kalan kilit beklemeleri. Açık job’da iç `job_ended` ile parçayı canlı işte sahipsiz bırakma. | Sweep’in kalan kilit beklemeleri. İç `job_ended` koruması var. |
| **class B** | Bayat `again`, dolaylı part kilit yükseltmesi, sahiplikten önce kilit, toplam bekleme ve ölçek kanıtı, test açıkları, collation. | Aynı ortak bulgular. Üç harf ve hata kodu desenleri açıkça C collation’da. |
| **Eşzamanlılık** | Tek açık run indeksi, taze job ve run okumaları, bir kazanan bitirme. Parça beklememe hazırlığı bitirme işlevinde. | Aynı temel doğruluk. Sweep part kümesini yazıdan önce ayırıyor. Her iki kodda tam beklememe kanıtı eksik. |
| **Okunabilirlik** | `fn_run_over` tek dönüşte gerçek outcome ve part durumunu ayrı veriyor. `run_end` doğrudan onu kullanıyor. | Canlı job için savunma şartı ve sweep’in kilit hazırlığı açık. `run_end` gerçek outcome’u bir ek SELECT ile okuyor. |
| **Boyut** | İstenen 15 SQL dosyasında 1.218 satır. | Aynı kapsamda 1.217 satır. |
| **Ölçek maliyeti** | Tarihçe erişim yolları aynı. Tek koşumdaki daha yüksek claim hızı, farklı tohumla elde edilmiş. | Aynı indeks yapısı ve cap cascade’inde iki dolaşım. 10.000 geçmiş run altındaki maliyet ölçülmeli. |

**B’yi seçiyorum.** Canlı job için yanlış `job_ended` sonucunu ilk yazıdan önce reddetmesi temel değişmezi koruyor. B’ye A’dan alınacak en iyi parça, ortak bitirmenin `ended_as` ve `became` alanlarını ayrı döndürmesi. Bu, worker’ın neden reddedildiğini ile parçanın hangi duruma geçtiğini tek okumada açık eder.

Brief’in kapanış için hâlâ istediği işler:

- Sweep’in kilit çekişmesinde adayları geçip çalışmayı sürdürdüğünü, geçilen adayların cevabını ve yanlış servise ait satırların etkilenmediğini tezgâhta göstermek.
- Claim’in üç oturumdaki toplam bekleme süresini, beş çalışanın cevap ayrımını ve 10.000 geçmiş run altındaki iki erişim planını ölçmek.
- 0017’nin iki veri dolu yükseltme sonucunu bağlamak, class A ve class B düzeltmelerini ayrı vakalarda görmek ve zincir kaydını 17. dosyaya taşımak.

**B’de ilk üç değişiklik sırasıyla** sweep’in bütün zorunlu kilit yolunu beklemeden geçecek hâle getirmek ve `again` kararını tazelemek, claim’de job ve part kilitlerinin güçlerini ilk erişimden tutarlı kılmak ve toplam bekleme süresini bağlamak, ardından ortak bitirmeye A’nın iki alanlı dönüşünü alıp canlı job ve rollback vakalarını kilitlemek.

[spec]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/SPEC.md:27>
[law20]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-20/SPEC.md:237>
[build]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/BUILD.md:430>
[chain]: </home/dxb/DxB Global OS/foundation/contracts/the-chain.md:77>
[outa]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/outputs/first-A.out:82>
[outb]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/outputs/first-B.out:81>
[sa]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/schema/0017-runs-and-the-claim.sql:8>
[sb]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/schema/0017-runs-and-the-claim.sql:8>
[ac]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/run_claim.sql:64>
[bc]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/run_claim.sql:64>
[asw]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/engine_sweep.sql:65>
[bsw]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/engine_sweep.sql:63>
[aover]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/fn_run_over.sql:55>
[bover]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/fn_run_over.sql:51>
[astart]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/engine_start.sql:19>
[bstart]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/engine_start.sql:19>
[ae]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/run_end.sql:27>
[be]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/run_end.sql:27>
[aact]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/fn_run_may_act.sql:26>
[bact]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/fn_run_may_act.sql:25>
[br]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/run_renew.sql:20>
[bas]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/attempt_start.sql:23>
[bcs]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/call_start.sql:23>
[aat]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/attempt_end.sql:18>
[bat]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/attempt_end.sql:17>
[acl]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/call_end.sql:15>
[bcl]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/call_end.sql:28>
[aj]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/job_transition.sql:24>
[bj]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/job_transition.sql:24>
[ap]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-A/db/functions/part_transition.sql:59>
[bp]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/part_transition.sql:59>
[bev]: </home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/piece-21/build-audit/blind/code-B/db/functions/fn_event.sql:38>
[schema16]: </home/dxb/DxB Global OS/db/schema/0016-jobs-parts-and-the-law.sql:50>
[look]: </home/dxb/DxB Global OS/db/functions/fn_look.sql:14>
[fixed]: </home/dxb/DxB Global OS/db/functions/fn_fixed.sql:46>
[tests]: </home/dxb/DxB Global OS/foundation/tests/runs/on-a-fresh-instance.test.ts:12>
[tcon]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/at-once.ts:134>
[tclaim]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/claim-races.ts:138>
[tclaims]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/claims.ts:218>
[tspend]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/spending.ts:157>
[tperm]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/permissions.ts:214>
[trows]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/rows.ts:154>
[tlaw]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/law.ts:23>
[tends]: </home/dxb/DxB Global OS/foundation/tests/runs/cases/ends.ts:50>
[tfive]: </home/dxb/DxB Global OS/foundation/tests/runs/five-workers.test.ts:81>
[tstage]: </home/dxb/DxB Global OS/foundation/tests/runs/fixtures/stage.ts:100>
[tstatic]: </home/dxb/DxB Global OS/foundation/tests/runs/without-the-bench.test.ts:83>
hook: Stop
hook: Stop Completed
