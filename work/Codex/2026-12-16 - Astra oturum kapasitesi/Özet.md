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
