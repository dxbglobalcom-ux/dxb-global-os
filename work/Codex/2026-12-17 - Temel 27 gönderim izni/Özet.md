# Temel 27 · Müşteriye gönderim izni

**Gönderim izni** belirli bir sürüm ve alıcı için geçerli olacak. Müşteri anlaşma kapsamında düzeltme isterse ekip aynı işte devam edecek. Yeni sürümü tekrar kontrol edecek, gerektiğinde sizden yeniden gönderim izni alacak. [27. parçanın şartları](../../jobs/20261117-temel/stage-1/piece-27/SPEC.md#L624) yazıldı. Kod ve uygulama testleri henüz yok.

**[Plan değişikliği](../../jobs/20261117-temel/PLAN.md#L1071)** (`5337d9d6`) müşteri ortamına kurulum, birbirine bağlı işler, şirket içi işlerin bitişi ve müşteri düzeltmelerini kapsıyor. [31. parçada](../../jobs/20261117-temel/stage-1/BUILD.md#L670) sipariş toplamlarını denetleyen aynı program, müşteri ve şirket içi kullanım için ayrı ayrı denenecek. İkisinde de tasarım seçimi yapılmayacak.

**İncelemeler** sırasında Opus 5.5 mevcut kuralları çıkardı. Astra [ilk taslakta](../../jobs/20261117-temel/stage-1/piece-27/ASTRA-contract.md) 8 engel ve 7 düzeltme bildirdi. Ardından [Fable yüksek düzeyde](../../jobs/20261117-temel/stage-1/piece-27/evidence/change-1n/FABLE.md) ve [Astra en yüksek düzeyde](../../jobs/20261117-temel/stage-1/piece-27/evidence/change-1n/ASTRA.md) plan değişikliğini bağımsız inceledi. [Düzeltmeler metne işlendi.](../../jobs/20261117-temel/stage-1/piece-27/SPEC.md#L915)

**Ölçülen sonuçlar** ayrı koşulardan geldi.

- [Gece kontrolünde](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/VERDICT.txt) (`cec96c7a`) 26 parçadan 25’i geçti. 26. parça takıldı. 996 araç testinden yalnızca B43’ün sabit görüntü kontrolü başarısız oldu.
- Depolama testleri düzeltildi (`cec11984`). [Zorunlu doğrulamayla](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/store-strict.out) 140/140 geçti. [Yalnızca 26. parça temiz kopyada yeniden çalıştırıldı.](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/verify-piece-26.out) 21 dosyadaki 505 test 596,01 saniyede geçti.
- [Fable kredisi kullanıldı.](../../jobs/20261117-temel/stage-1/credit-bench/RESULT.md) İlk denemede Docker bağlantısı kurulamadı, test çalışmadı. İkincisinde Fable, Astra’nın açtığı ortamda geçici veritabanının kimliğini ve silindiğini doğruladı. Tahmini tüketim iki deneme için 0,291384 dolar, plan incelemesi için 1,631226 dolar, toplam **1,922610 dolar**. Konsol bakiyesi kontrol edilmedi, kredi yüklenmedi.

**Sırada** tek lider olarak Astra’nın [26b’de hazır test ortamını](../../jobs/20261117-temel/stage-1/BUILD.md#L614) kurması var. Ardından 27. parçanın sınırları ölçülecek, testleri ve kodu ayrı çalışanlar yazacak. Fable kodu ayrıca inceleyecek.
