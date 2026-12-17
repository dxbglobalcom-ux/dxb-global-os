# Temel 27 · Müşteriye gönderim izni

Muhittin Bey, [devir notundaki](../../jobs/20261117-temel/stage-1/DEVIR-2026-12-17-h.md) iki iş kaydını Astra devraldı. Gece kontrolü sürerken 27. parçanın şartları hazırlandı. Bu çalışma sırasında test ortamında yeni işlem başlatılmadı.

**Bir site örneği üzerinden** üç tasarımdan birini seçmeniz, çalışan örneğin müşteriye gönderilmesine tek başına izin vermiyor. [Şartlara göre](../../jobs/20261117-temel/stage-1/piece-27/SPEC.md) dosyalar, alıcı ve kontroller birlikte doğrulanıyor. Gönderim izniniz o sürüm için geçerli. Müşterinin ilk örneğe verdiği onay, sonraki gönderime taşınmıyor. Gönderimin sonucu belirsizse ikinci kez gönderilmiyor.

**İncelemede** Opus 5.5 mevcut kuralları çıkardı. Ayrı bir Astra oturumu [ilk taslağı](../../jobs/20261117-temel/stage-1/piece-27/blind/SPEC.md) inceleyip [8 engel ve 7 düzeltme](../../jobs/20261117-temel/stage-1/piece-27/ASTRA-contract.md) bildirdi. Şartların 10. bölümünde her bulgunun karşılığı ve test grubu var. Önceden bilinen bekleme sorunu [mevcut kaydında](../../jobs/20261117-temel/stage-1/BUILD.md#L948) duruyor.

**Sırada** gece sonucunu okumak, ardından ölçümleri ve bağımsız testleri yapmak var. Deneme için belirlenen 16 MiB ve 200.000 karakter sınırları henüz ölçülmedi. Kod, çalışma sırasında kanıtlanacak sonuçlar ve Fable incelemesi açık. Bu oturum Fable kredisini kullanmadı.
