# Temel 27 · Müşteriye gönderim izni

**Gönderim izni** belirli bir sürüm ve alıcı için geçerli olacak. Müşteri anlaşma kapsamında düzeltme isterse ekip aynı işte devam edecek. Yeni sürümü tekrar kontrol edecek, gerektiğinde sizden yeniden gönderim izni alacak. [27. parçanın şartları](../../jobs/20261117-temel/stage-1/piece-27/SPEC.md#L624) yazıldı. Uygulama öncesi testler yazıldı. Yeni kuralların kodu henüz yok.

**[Plan değişikliği](../../jobs/20261117-temel/PLAN.md#L1071)** (`5337d9d6`) müşteri ortamına kurulum, birbirine bağlı işler, şirket içi işlerin bitişi ve müşteri düzeltmelerini kapsıyor. [31. parçada](../../jobs/20261117-temel/stage-1/BUILD.md#L670) sipariş toplamlarını denetleyen aynı program, müşteri ve şirket içi kullanım için ayrı ayrı denenecek. İkisinde de tasarım seçimi yapılmayacak.

**İncelemeler** sırasında Opus 5.5 mevcut kuralları çıkardı. Astra [ilk taslakta](../../jobs/20261117-temel/stage-1/piece-27/ASTRA-contract.md) 8 engel ve 7 düzeltme bildirdi. Ardından [Fable yüksek düzeyde](../../jobs/20261117-temel/stage-1/piece-27/evidence/change-1n/FABLE.md) ve [Astra en yüksek düzeyde](../../jobs/20261117-temel/stage-1/piece-27/evidence/change-1n/ASTRA.md) plan değişikliğini bağımsız inceledi. [Düzeltmeler metne işlendi.](../../jobs/20261117-temel/stage-1/piece-27/SPEC.md#L915)

**Ölçülen sonuçlar** ayrı koşulardan geldi.

- [Gece kontrolünde](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/VERDICT.txt) (`cec96c7a`) 26 parçadan 25’i geçti. 26. parça takıldı. 996 araç testinden yalnızca B43’ün sabit görüntü kontrolü başarısız oldu.
- Depolama testleri düzeltildi (`cec11984`). [Zorunlu doğrulamayla](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/store-strict.out) 140/140 geçti. [Yalnızca 26. parça temiz kopyada yeniden çalıştırıldı.](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/verify-piece-26.out) 21 dosyadaki 505 test 596,01 saniyede geçti.
- [Fable kredisi kullanıldı.](../../jobs/20261117-temel/stage-1/credit-bench/RESULT.md) İlk denemede Docker bağlantısı kurulamadı, test çalışmadı. İkincisinde Fable, Astra’nın açtığı ortamda geçici veritabanının kimliğini ve silindiğini doğruladı. Tahmini tüketim iki deneme için 0,291384 dolar, plan incelemesi için 1,631226 dolar, toplam **1,922610 dolar**. Konsol bakiyesi kontrol edilmedi, kredi yüklenmedi.

**Ölçümler** [26b karşılaştırmasından](../2026-12-17%20-%20Temel%2026b%20hazır%20deneme%20ortamı/Özet.md) sonra yapıldı. [Üç denemede](../../jobs/20261117-temel/stage-1/piece-27/measure/MEASURED.md) 15 adım geçti. Bunlara kurulum ve kaldırma da dahil. 16 MiB veriyi tek dizide hazırlamak aktarılacak boyutu iki katına çıkardı. 200.000 ek kararda okuma yaklaşık 115 milisaniye sürdü. İlk iş beklerken ikinci iş ilerledi. Bekleme sınırı 8 saniye çıktı. Test hesabının yetkisi kaldırılınca erişim reddedildi.

**[Gönderim testleri](../../jobs/20261117-temel/stage-1/piece-27/evidence/TESTS.md)** 14 dosyada 216 adımı kapsıyor. 0022’de 43 adım geçti, 173 adım yeni kuralların eksik olduğu yerde durdu. Bunların 148’i aynı kayıt eksikliğine takıldı. Bu nedenle her kuralın doğru çalıştığını ancak 0023’te göreceğiz. Testler ve kapsamları `09f6d459` ile kaydedildi. Gerçek gönderim yapılmadı.

**Sırada** ayrı çalışanların 0023’ü yazması var. Sekiz saniyelik karar süresi, değişen alıcı ve dosya, müşteri düzeltmeleri ve hata kayıtlarında içerik gizliliği gerçek deneme ortamında sınanacak. Fable’ın kod incelemesi de bekliyor.
