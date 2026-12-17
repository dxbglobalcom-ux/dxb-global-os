# Temel 26b · Hazır deneme ortamı

## İstenen

Temel’in dört işini bu oturuma alıp tek yöneticiyle sürdürmek. [26b](../../jobs/20261117-temel/stage-1/BUILD.md#L614) gündüz yapılan tekrarları hızlandıracak. Gece ve kuruluşu sınayan testler ortamı sıfırdan kuracak.

## Devir ve ilk ölçüm

- `dxb_continuity.py status` dört kaydın da aynı oturumda etkin olduğunu gösterdi. Teklif ve devir sonrası ilk kayıt numaraları 26 için 149 → 150, 20 için 1404 → 1405, 27 için 15 → 16, 32 için 369 → 370. Tek test ortamı 20’ye bağlı.
- [26’nın sonuçları](../../jobs/20261117-temel/stage-1/BUILD.md#L611) ayrıldı. Gece 25/26 geçti. Düzeltmeden sonraki [tekil koşu](../../jobs/20261117-temel/stage-1/piece-26/evidence/verdict/verify-piece-26.out) 505/505 geçti. B43’ün görüntü hatası açık.
- [Deneme sürümündeki](../../jobs/20261117-temel/stage-1/piece-26b/SPEC.md#measurements) kopya 3,5 saniyede açıldı. Test hesabı iki kez bağlandı. [Güncel sürümde](../../jobs/20261117-temel/stage-1/piece-26b/evidence/cold.out) sıfırdan kurulum 28,1 saniye sürdü. [Dört karşılaştırma dosyası](../../jobs/20261117-temel/stage-1/piece-26b/evidence/four-before.out) 169,25 saniyede 143/143 geçti.
- [23 kilitte](../../jobs/20261117-temel/stage-1/piece-26b/evidence/old-locks.out) aynı 5.860 vaka korundu. [22 yeni testin](../../../foundation/tests/warm/) [ilk koşusunda](../../jobs/20261117-temel/stage-1/piece-26b/evidence/red.out) beş seçim testi geçti. Kopya komutları ve port beklemesi eksikti.

## Denetim ve sonuç

[Opus 5.5 denetiminde](../../jobs/20261117-temel/stage-1/piece-26b/build-audit/opus-audit.md) dört düzeltme istendi. [Önceki sürümde](../../jobs/20261117-temel/stage-1/piece-26b/evidence/audit-red.out) yedi test bu sorunları gösterdi. Yarım kalan kopyanın temizlenmesi, durmuş hizmetten sonra yeniden kurulum, Docker ayarları ve ret nedenleri düzeltildi. [Son koşu](../../jobs/20261117-temel/stage-1/piece-26b/evidence/fix-verify.out) 23/23 geçti. Sıfırdan kurulum 28,1 saniye, ilk kopya 4,0 saniye, durmuş hizmetin de kaldırıldığı ikinci kopya 5,7 saniye sürdü. İlk uygulamada [eski kurulum testleri](../../jobs/20261117-temel/stage-1/piece-26b/evidence/verify-cold.out) 316/316 geçti.

## Kalan

[Gündüz koşusunda](../../jobs/20261117-temel/stage-1/piece-26b/evidence/day.out) aynı 143 test 68,27 saniyede geçti. İlk hazırlık 42,6 saniye daha aldı. Hazır kopya ve test ortamı kaldırıldı. Tam gece kontrolü ayrıca yapılacak. Sonraki adım [27. parçanın ölçümleri](../../jobs/20261117-temel/stage-1/piece-27/SPEC.md#L808). 18 Aralık gecesinden başlayarak [Opus 5.5 orta düzeyde](../../../ceo/ceo-approvals.json#L4958) önceki kanıtı koruyup günlük kontrolü boş ortamda günün temiz sürümüyle bir kez başlatacak ve sonucu okuyacak. Hata çıkarsa yönetici karar verecek.
