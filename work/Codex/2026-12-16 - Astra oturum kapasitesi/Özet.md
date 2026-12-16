# Astra oturum kapasitesi

## Ortak proje kayıtları ve 450 bin token

Muhittin Bey mevcut geniş pencerenin korunmasını ve 450 bin tokenda devri istedi. **872.000 ayarını koruduk.** Hem mevcut Astra oturumu hem yeni açılan deneme oturumu 828.400 kullanılabilir token bildirdi. 450.000 kullanılan token görüldüğünde yeni aşama başlamaz. Yarım iş varsa sorumlu, devam eden işlemi güvenli noktada tamamlayıp işi yeni oturuma devreder. Alındı ve yetki geçişi ayrı kontrol edilir. Uyarı tek başına yetki vermez.

**Sohbet ve iş yönetimi.** Astra’da açık bir iş varken de gündelik sorulara iş başlatma ve doğrulama talimatı ekleyen satırları kaldırdık. Devir ve sahiplik uyarıları korunuyor. Dört eski Codex çalışma talimatı da Claude tarafındaki güncel metinlerden eşitlendi. Claude ve Astra'nın kurallarında biten işin kontrolü var. İki tarafta da her mesajda otomatik bir doğrulama çalıştırılmıyor.

**Ortak hafıza.** İki oturum [aynı aramayı](../../../tools/scripts/ops/dxb_project_memory.py) kullanır. Güncel Git kaydındaki iş başlıkları, yakın tarihli özetler, açık işler, temel planı ve CEO istekleri arasından ilgili dosyaların yolları gelir. Proje adına öncelik verilir. En çok yedi dosya önerilir. Metin araması için en son 32 özet ve 32 iş belgesi taranır. Yanıtı veren oturum ilgili içeriği yerinden kontrol eder. İş devrinin etiket araması ayrıca sürer. Sohbet geçmişleri kopyalanmaz. Henüz Git'e girmeyen notlar ve her eski konuşma otomatik bulunamaz.

**Deneme.** Fable ve Astra'ya yeni oturumlarda “My clav” yazdık. İki taraf da araç kullanmadan [Özet](../2026-12-16%20-%20MyClaw/Özet.md), [Rapor](../2026-12-16%20-%20MyClaw/Rapor.md) ve [Maliyet](../2026-12-16%20-%20MyClaw/Maliyet.md) adlarını verdi. H9, iş masası, B83 ve 24. parça için gelen yolları da iki tarafta karşılaştırdık. Genel sohbet sorusu iş başlatmadı.

**Sayaç.** [Oturum ölçümü](../../../tools/scripts/ops/dxb_context_usage.py) aktif konuşmanın son kullanımını okur. Terminal göstergesi eskiyse de çalışır. [Yalıtılmış sınamada](../../../tools/tests/hooks/dxb_handover_cases.py) 449.999'da uyarı yoktu, 450.000'de çıktı. Son ölçümden sonra iki megabayttan büyük çıktı gelse bile sayaç bulunuyor. Uzun süren aynı aşamada her ek 50.000 tokenda uyarı yenileniyor. Farklı oturum ve bağlam küçülmesi de sınandı. 450 binlik gerçek işin canlı devri ve telefon göstergesi henüz görülmedi.

**İkinci kontrol.** Fable ve Sol, sıradan sorulara talimat eklenebildiğini ve sayaç ile arama sonuçlarının kaçabildiği durumları buldu. Bunları düzelttik. Genişletilen arama, uzun bir deneme sorusunda alakasız dosyaları öne getirdi. Proje adına öncelik verildikten sonra aynı soruyu yeni Fable ve Astra oturumlarına tekrar sorduk. İkisinde de üç doğru dosya döndü.

**Test kaydı.** `pnpm foundation:typecheck` geçti. `pnpm tools:test tools/tests/hooks` son değişikliklerden sonra 198/198 geçti. `pnpm tools:test` genel koşusunda 995/996 geçti. [Önceden kaydedilmiş B43 görüntü farkı](../../jobs/20261214-astra-continuity/MEMORY.md) tekrarlandı. Bu çalışma holding inşaatını veya 24. parçayı açmadı.

## İlk kapasite ölçümü

[Yerel proje ayarına](../../../.codex/config.toml) yalnızca `model_context_window = 872000` eklendi. Önceki ayarlar korundu. Geri almak için bu satır kaldırılır. [Codex ayar başvurusu](https://learn.chatgpt.com/docs/config-file/config-reference).

Codex 0.178.0 ve GPT-6.3 Astra ile varsayılan 272.000 tokenın %95’i olan 258.400 kullanılabiliyordu. Ortak sunucuda 872.000 ve 1.000.000 istenen iki geçici denemenin ikisi de 828.400 bildirdi. Ayar kaydedildikten sonra ek parametre olmadan açılan iki yeni oturumda da aynı sonuç çıktı.

| Deneme | Sonuç |
|---|---|
| `thread/start` ve `turn/start` | KAPASITE_OK · `token_count.info.model_context_window = 828400` |
| `codex exec --remote` | ASTRA_OK · `token_count.info.model_context_window = 828400` |
| Önceden açık iki oturum | 258.400 |
| `remoteControl/status/read` ve `remoteControl/client/list` | Bağlı sunucu, kayıtlı Android telefon |

Telefon kilitliydi. Doğrudan telefondan açılmış yeni sohbetin göstergesi henüz doğrulanmadı. Ölçüm oturumun bildirdiği kapasiteyi gösteriyor. Tam dolulukta yük testi yapılmadı. Uzun konuşmalar daha fazla kota tüketebilir.

## Kapasite ve maliyet

[OpenAI’ın Codex model rehberi](https://learn.chatgpt.com/docs/models) 272.000 varsayılanı ve 872.000 üst sınırını doğruluyor. [GPT-6.3 Astra API belgesindeki](https://developers.openai.com/api/docs/models/gpt-6.3-astra) 1.050.000 toplam kapasite 922.000 giriş ve 128.000 çıkışı kapsıyor. API’de 272.000 girişin üzerinde uzun bağlam tarifesi var. OpenAI’ın bu sayıyı Codex için neden seçtiğini veya en iyi kalitenin bu noktada alındığını açıklayan bir belge bulamadım.

[Codex kullanım rehberine](https://learn.chatgpt.com/docs/pricing) göre uzun geçmiş, araçlar ve dosyalar kota tüketimini artırabilir. [OpenAI’ın çalışma önerileri](https://learn.chatgpt.com/guides/best-practices) her sohbeti tek bir sonuca odaklamayı öneriyor. [Araç çıktıları ve test günlükleri](https://learn.chatgpt.com/docs/agent-configuration/subagents) önemli kararları arka plana itebilir. Bu yüzden büyük çıktılardan yalnızca karar için gereken bölümü ana konuşmaya almak daha iyi.

### Bilgisayarda yüzde nasıl okunur?

[Codex 0.178.0 kaynak kodu](https://github.com/openai/codex/blob/rust-v0.178.0/codex-rs/protocol/src/protocol.rs#L2843-L2889) yüzde hesabında kullanılan ve toplam miktardan 12.000 token düşüyor. [Astra devir uyarısı](../../../tools/scripts/ops/dxb_session.py#L139-L170) gösterge yüzdesini yalnız yedek olarak kullanıyor. Aşağıdaki değerler yuvarlama öncesi yaklaşık karşılıklar. Android göstergesi ayrıca sınanmadı.

| Doluluk | Eski pencere | Yeni pencere |
|---|---:|---:|
| %50 | 135.200 | 420.200 |
| %55 | 147.520 | 461.020 |
| %60 | 159.840 | 501.840 |

Önceki oturumda 211.226 token ve %81 doluluk ölçüldü. Aynı yük yeni pencerede hesapla yaklaşık %24 eder. Yeni oturumda 450–500 bin token düzeyinde kalite testi yapılmadı.
