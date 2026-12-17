# Codex ve Astra’da aşama raporları

Muhittin Bey bütün Codex oturumlarında Fable’ın verdiği ayrıntılı aşama raporunu ve kota devrinde aynı çalışma düzenini istedi.

## Nerede kopmuştu?

Fable’ın iki Temel oturumunda gösterdiği 12 tablonun 10’unda aynı beş sütun vardı. [Ortak karar](../../../ceo/ceo-approvals.json#L4832) ve [seviye sütunu](../../../ceo/ceo-approvals.json#L4860) kayıtlıydı. Codex’in okuduğu altı ekip dosyası gerideydi. Genel Codex talimatında tablo yoktu. Mesaj bitmeden tabloyu kontrol eden araç yalnız Fable tarafında çalışıyordu.

## Ne değişti?

- [Ekip kuralları](../../../.agents/skills/dxb-team3/SKILL.md#L49) aynı kaynaktan yenilendi. İlk iş raporunda, devirde ve aşama değiştiğinde işin adı, amacı, tamamı, mevcut adım ve sıradaki iş görünür.
- Bilgisayardaki genel Codex talimatına, model ve proje ayrımı olmadan rapor biçimi eklendi. **Aşama**, **Kim**, **Seviye**, **Ne yapıyor** ve **Durum** ayrı sütunlarda gösterilir. Önceden kayıtlı [tablo kontrolü](../../../tools/scripts/ops/dxb-table-gate.py) Codex'e de bağlandı.
- [Kayıt öncesi kontrol](../../../tools/scripts/governance/check-staged-mirror.py) değişen kaynakla Codex’in okuyacağı dosyaları karşılaştırır. Temiz bir kopya gerideyse yeniler. Kaynağı ve kopyayı aynı kayda alma işi yöneticiye aittir. Yerel düzenleme varsa üzerine yazmaz. Üretilen dosyaları elle değiştirmez.

## Nasıl sınandı?

[22 kayıt denemesi](../../../tools/tests/governance/staged-mirror.test.ts) dahil 18 dosyadaki [292 test geçti](../../jobs/20261217-codex-ortak-kurallar/after.out). 123 dosya eşleşti. Açılış kontrolleri 6/6 geçti. Proje dışında yeni ve salt okunur bir Astra oturumuna örnek bir iş verildi. Oturum beş sütunu kendiliğinden kullandı. Model ve seviye bilgisi eksik satır kontrolü geçemedi. Düzeltilen tablo geçti. Genel ayar hem projede hem proje dışında etkin göründü.

Kontrol son yanıttaki aşama tablosuna bakar. Tablonun hiç yazılmamasını veya verilen bilgilerin doğruluğunu tek başına denetlemez. Değişikliği almış yeni oturum sınandı. Daha önce açılmış diğer oturumların her birine ulaştığı doğrulanmadı.

## Bağımsız denetim

[Opus 5.5](../../jobs/20261217-codex-ortak-kurallar/opus-audit.md) üç düzeltme istedi. Başka çalışanın açık taslağı artık ilgisiz dosyanın yenilenmesini engellemiyor. Taşınan becerinin yalnızca boş kalan klasörleri temizleniyor. Güncelleme aracında henüz kaydedilmemiş bir değişiklik varsa doğru dosya çifti korunuyor. Dört başarısız deneme düzeltmelerden sonra geçti.

**Açık sınır** Otomatik Git birleştirmesi kayıt öncesi kontrolü atlayabilir. Bu nedenle devirde iki tarafın eşitliği ayrıca kontrol edilir. [Kontrol kaydı](../../jobs/20261217-codex-ortak-kurallar/CHECKS.md).

## Yönetici düzeyi ve sade görünüm

[Deneme kaydı](../../jobs/20261217-codex-ortak-kurallar/persistent/CHECKS.md) yeni oturumda ve yeniden bağlantıda Persistent seçiminin korunduğunu gösteriyor. İki uygulamanın kullandığı tablo kontrolü 11 örneği geçti. Birden çok model adının karşısında kaç düzey yazıldığını otomatik saymıyor. Holding raporları yalnız sistemin iş aşamalarını gösterir. Aynı sekmede uzun komut çıktıları kapatıldı. Codex kısa bir işlem özeti göstermeye devam ediyor.
