# Astra oturum kapasitesi

## Claude ve Astra için aynı devir

Astra, Claude’un [mevcut devir talimatını](../../../.claude/skills/dxb-team3/SKILL.md#L144) uygular. **Kullanılabilir kapasitenin %45’ine gelince ilk temiz noktada yarım iş devredilir.** Yeni mühendis asıl mesajları, planı ve kayıtları kendisi inceler. Devraldığı işi ve kendi gördüğü zayıflıkları en fazla beş satırda bildirir.

**872.000 ayarını koruduk.** Bugün kullanılabilir kapasite 828.400 token. Eşik 372.780 token. Kapasite değişirse eşik de değişir. Devir bildirimi tek başına işin sahibini değiştirmez.

**Sohbet ve iş yönetimi.** Astra’da açık bir iş varken de gündelik sorulara iş başlatma ve doğrulama talimatı ekleyen satırları kaldırdık. Devir ve sahiplik uyarıları korunuyor. Dört eski Codex çalışma talimatı da Claude tarafındaki güncel metinlerden eşitlendi. Claude ve Astra'nın kurallarında biten işin kontrolü var. İki tarafta da her mesajda otomatik bir doğrulama çalıştırılmıyor.

**Ortak hafıza.** İki oturum [aynı aramayı](../../../tools/scripts/ops/dxb_project_memory.py) kullanır. Güncel Git kaydındaki iş başlıkları, yakın tarihli özetler, açık işler, temel planı ve CEO istekleri arasından ilgili dosyaların yolları gelir. Proje adına öncelik verilir. En çok yedi dosya önerilir. Metin araması için en son 32 özet ve 32 iş belgesi taranır. Yanıtı veren oturum ilgili içeriği yerinden kontrol eder. İş devrinin etiket araması ayrıca sürer. Sohbet geçmişleri kopyalanmaz. Henüz Git'e girmeyen notlar ve her eski konuşma otomatik bulunamaz.

**Deneme.** Fable ve Astra'ya yeni oturumlarda “My clav” yazdık. İki taraf da araç kullanmadan [Özet](../2026-12-16%20-%20MyClaw/Özet.md), [Rapor](../2026-12-16%20-%20MyClaw/Rapor.md) ve [Maliyet](../2026-12-16%20-%20MyClaw/Maliyet.md) adlarını verdi. H9, iş masası, B83 ve 24. parça için gelen yolları da iki tarafta karşılaştırdık. Genel sohbet sorusu iş başlatmadı.

**Sayaç.** [Oturum ölçümü](../../../tools/scripts/ops/dxb_context_usage.py) son kullanım ve kullanılabilir kapasiteyi okur. [Yalıtılmış sınamada](../../../tools/tests/hooks/dxb_handover_cases.py) 372.779 tokenda uyarı yoktu, 372.780’de çıktı. 258.400 ve 1.000.001 tokenlık pencereler de sınandı. 52 devir ve süreklilik testi geçti. Yeni eşikte gerçek bir işin devri henüz gözlenmedi.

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

[Codex 0.178.0](https://github.com/openai/codex/blob/rust-v0.178.0/codex-rs/protocol/src/protocol.rs#L2843-L2889) ekrandaki yüzdeyi hesaplarken kullanılan ve toplam miktardan 12.000 token düşüyor. Bu yüzden kullanılabilir bağlamın %45’ine gelindiğinde çubuk yaklaşık %44 gösterebilir. [Devir uyarısı](../../../tools/scripts/ops/dxb_session.py#L131-L165) güncel oturum ölçümünü esas alır. Telefon göstergesi ayrıca sınanmadı.
