# Astra oturum kapasitesi

Muhittin Bey bilgisayar ve telefonda bu proje için desteklenen en yüksek kapasiteyi istedi.

[Yerel proje ayarına](../../../.codex/config.toml) yalnızca `model_context_window = 872000` eklendi. Önceki ayarlar korundu. Geri almak için bu satır kaldırılır. [Codex ayar başvurusu](https://learn.chatgpt.com/docs/config-file/config-reference).

Codex 0.178.0 ve GPT-6.3 Astra ile varsayılan 272.000 tokenın %95’i olan 258.400 kullanılabiliyordu. Ortak sunucuda 872.000 ve 1.000.000 istenen iki geçici denemenin ikisi de 828.400 bildirdi. Ayar kaydedildikten sonra ek parametre olmadan açılan iki yeni oturumda da aynı sonuç çıktı.

| Deneme | Sonuç |
|---|---|
| `thread/start` ve `turn/start` | KAPASITE_OK · `token_count.info.model_context_window = 828400` |
| `codex exec --remote` | ASTRA_OK · `token_count.info.model_context_window = 828400` |
| Önceden açık iki oturum | 258.400 |
| `remoteControl/status/read` ve `remoteControl/client/list` | Bağlı sunucu, kayıtlı Android telefon |

Telefon kilitliydi. Doğrudan telefondan açılmış yeni sohbetin göstergesi henüz doğrulanmadı. Ölçüm oturumun bildirdiği kapasiteyi gösteriyor. Tam dolulukta yük testi yapılmadı. Uzun konuşmalar daha fazla kota tüketebilir.

## Varsayılan kapasite ve devir zamanı

**Önerim geniş pencereyi korumak ve işi ilk uygun aşamada devretmek.** 450–500 bin token hedefi yeni pencerenin yaklaşık %54–60’ına denk geliyor. Sırf bu sayıya ulaşmak için tamamlanmış bir aşamadan sonra yeni bir aşamaya başlamaya gerek yok. Bu araştırmada ayar ve devir kuralı değişmedi.

[OpenAI’ın Codex model rehberi](https://learn.chatgpt.com/docs/models) 272.000 varsayılanı ve 872.000 üst sınırını doğruluyor. [GPT-6.3 Astra API belgesindeki](https://developers.openai.com/api/docs/models/gpt-6.3-astra) 1.050.000 toplam kapasite 922.000 giriş ve 128.000 çıkışı kapsıyor. API’de 272.000 girişin üzerinde uzun bağlam tarifesi var. OpenAI’ın bu sayıyı Codex için neden seçtiğini veya en iyi kalitenin bu noktada alındığını açıklayan bir belge bulamadım.

[Codex kullanım rehberine](https://learn.chatgpt.com/docs/pricing) göre uzun geçmiş, araçlar ve dosyalar kota tüketimini artırabilir. [OpenAI’ın çalışma önerileri](https://learn.chatgpt.com/guides/best-practices) her sohbeti tek bir sonuca odaklamayı öneriyor. [Araç çıktıları ve test günlükleri](https://learn.chatgpt.com/docs/agent-configuration/subagents) önemli kararları arka plana itebilir. Bu yüzden büyük çıktılardan yalnızca karar için gereken bölümü ana konuşmaya almak daha iyi.

### Bilgisayarda yüzde nasıl okunur?

[Codex 0.178.0 kaynak kodu](https://github.com/openai/codex/blob/rust-v0.178.0/codex-rs/protocol/src/protocol.rs#L2843-L2889) yüzde hesabında kullanılan ve toplam miktardan 12.000 token düşüyor. [Astra devir uyarısı](../../../tools/scripts/ops/dxb_session.py#L139-L170) gösterge yüzdesini okuyor. Aşağıdaki değerler yuvarlama öncesi yaklaşık karşılıklar. Android göstergesi ayrıca sınanmadı.

| Doluluk | Eski pencere | Yeni pencere |
|---|---:|---:|
| %50 | 135.200 | 420.200 |
| %55 | 147.520 | 461.020 |
| %60 | 159.840 | 501.840 |

Önceki oturumda 211.226 token ve %81 doluluk ölçüldü. Aynı yük yeni pencerede hesapla yaklaşık %24 eder. Yeni oturumda 450–500 bin token düzeyinde kalite testi yapılmadı.
