Muhittin Bey, **HEAD `0cbeb233` için kararım A — çalışma düzeni bu haliyle devreye alınmamalı.** Kadro tablosunda bugünkü model atamaları doğru. İş akışı hâlâ farklı ekipler seçmeye izin veriyor ve bazı görev satırları değiştirildiğinde oturum aynı model ve seviyede açılıyor.

### A — Devreye almayı durduran bulgular

**A1 · İddia — Kapı, kritik parçayı onayladığınız sırayla yürütür. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** `hands.md:72` kritik iş için ayrı test yazarı, yapımcı ve üç denetçi tarif ediyor. `SKILL.md:139,176` ise lidere işi kendisinin veya konuşmanın tamamını taşıyan bir fork’un yazabileceğini söylüyor. `hands.md:69` olağan koda `medium` derken yapımcı koltuğu `high`. Üç denetçi için de sayfalarda hem “kritik” hem “çok kritik” eşiği var. Bir ekip bu metinlerden hareketle aynı parçayı farklı kişilere ve seviyelere verebilir. **Gerekli düzeltme.** Olağan ve kritik işin sırasını tek yerde tanımlayın. Ayrı yapım oturumunu, test yazarını ve üç denetçinin hangi işte açılacağını bütün girişlerde aynı kurala bağlayın. [SKILL.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/SKILL.md:133) · [hands.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/hands.md:66) · [audit.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/audit.md:7)

**A2 · İddia — Bir görevde model veya seviye değişikliği için kadroda tek satır yeter. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** `seats.mjs:48` ajan dosyalarını ve Sol profilindeki model satırını güncelliyor. `refuter.sh:56` sözleşme okuyucusunun görev satırı yerine `.models.astra.id` okuyor. `fable-audit.sh:21` ikinci ve üçüncü denetçiyi komuttaki aile adı ve seviye ile açıyor. Lider ve test yazarı için kadroyu uygulayan bir açılış adımı yok. Salt okunur deneyde sözleşme okuyucusunu Sol/high, ikinci denetçiyi Opus/xhigh yaptım ve ana denetçinin seviyesini değiştirdim. Üç değişiklikte de `check` **`SEATS_OK`** verdi, mevcut açılış komutları ise eski seçimi kullanmaya devam ediyordu. **Gerekli düzeltme.** Açılışları görev adına bağlayın. Seçilen model ve seviyeyi o satırdan alın ve `check` ile açılışta kullanılan değerleri doğrulayın. [seats.mjs](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/seats.mjs:48) · [refuter.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/refuter.sh:47) · [fable-audit.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/fable-audit.sh:21)

### B — Bu committe düzeltilmesi gerekenler

**B1 · İddia — `apply` hata verirse eski düzen çalışır durumda kalır. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** `seats.mjs:72` dosyaları sırayla değiştiriyor ve kurulu denetçi profilini son adımda yüklüyor. Bellek içi hata denemesinde üçüncü dosyanın yazımı durunca ilk iki ajan yeni ayarda kaldı. Profil kurulumu başarısız olduğunda ajanlarla depo profili değişmiş, kurulu profil eski kalmıştı. `refuter.sh:128` bu durumda denetimi reddediyor. **Gerekli düzeltme.** Değişiklikleri birlikte hazırlayıp doğrulayın, başarısızlıkta önceki durumu geri yükleyin ve `check` kapsamına kurulu profili alın. [seats.mjs](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/seats.mjs:66) · [refuter.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/refuter.sh:112)

**B2 · İddia — Yeşil kontroller, eksik veya çelişkili kadroyu yakalar. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** Test yazarı satırını silmek veya test yazarlığını yapımcıyla aynı şirkete vermek `check` sonucunu değiştirmedi. Bellek içi `apply` denemesinde eksik model kimliği ve aynı ajan dosyasına yazan iki görev de başarıyla sonuçlandı. Testler model ailesinin kimliğini karşılaştırıyor, ancak görev satırı değiştiğinde gerçek açılışın değişmesini sınamıyor. Profil testi de kurulum adımını atlıyor. **Gerekli düzeltme.** Zorunlu görevleri, model kimliklerini, benzersiz hedefleri ve şirket ayrımını yazmadan önce doğrulayın. Her görev değişikliğini açılış parametrelerine kadar sınayın ve yarıda kesilen kurulumu teste ekleyin. [seats.mjs](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/seats.mjs:22) · [seats.test.ts](/home/dxb/DxB%20Global%20OS/tools/tests/governance/seats.test.ts:20) · [fable-audit.test.ts](/home/dxb/DxB%20Global%20OS/tools/tests/governance/fable-audit.test.ts:85) · [refuter-gate.test.ts](/home/dxb/DxB%20Global%20OS/tools/tests/governance/refuter-gate.test.ts:83)

**B3 · İddia — Önceki denetim sırası ve kalite şartları korundu. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** `HEAD~1` para, güvenlik, onay kapısı veya helal sınırına dokunan planın **size sunulmadan önce** denetlenmesini söylüyordu. Yeni `plan.md:11` bunu **test veya kod yazılmadan önce** diye değiştirdi, `SKILL.md:65` ise ilk sırayı korudu. Önceki `hands.md` denetçinin önce testleri sözleşmedeki vaka listesine göre, sonra kodu incelemesini açıkça istiyordu. Bu adım yeni metinde kayboldu. Ayrıca kadro, kota daralınca kritik sözleşme okumasını `high` seviyesine indirmeye izin veriyor. Kapıdaki kota kuralı ve verdiğiniz `xhigh` talimatı bununla çelişiyor. **Gerekli düzeltme.** Sunum öncesi denetimi, vaka listesine karşı test incelemesini ve kritik sözleşmede `xhigh` şartını açıkça geri koyun. [plan.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/plan.md:9) · [SKILL.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/SKILL.md:61) · [hands.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/hands.md:9) · [seats.json](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/seats.json:13)

**B4 · İddia — dxb-team3’te sonraki model değişikliği dxb-team2’nin modelini etkilemez. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** dxb-team2 aynı `fable-audit.sh` ve `refuter.sh` komutlarını kullanıyor. Önceki committe bu komutlar Fable ve Astra için sabit kimlik kullanıyordu. HEAD’de dxb-team3’ün kadrosunu okuyorlar. Bugünkü kimlikler aynı olsa da bir sonraki Fable veya Astra güncellemesi dxb-team2’ye de yansır. **Gerekli düzeltme.** dxb-team3’ün kadro seçimini kendi çağrılarına bağlayın ve dxb-team2’nin mevcut seçimlerini sabit tutun. [dxb-team2/SKILL.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team2/SKILL.md:119) · [fable-audit.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/fable-audit.sh:21) · [refuter.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/refuter.sh:54)

### C — Önceden var olan bulgular

**C1 · İddia — Devir sayfasında sabit model kimliği yok. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** `handover.md:45`, Astra’ya devri iki revizyonda da `gpt-6.3-astra` ile açıyor. Yeni sürüm testinin desenini bu satıra uyguladım. Sonuç `false`. Kadro ilerlediğinde devir eski kimliği kullanabilir ve test yeşil kalabilir. **Gerekli düzeltme.** Devirde model kimliğini doğrulanmış görev atamasından alın. Teste komut satırındaki küçük harfli model kimliklerini ekleyin. [handover.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/handover.md:45) · [seats.test.ts](/home/dxb/DxB%20Global%20OS/tools/tests/governance/seats.test.ts:43)

**C2 · İddia — Üç denetçi diğerlerinin bulgularına erişemez. · Hüküm — REFUTED.**  
**Bulgu ve kanıt.** İki revizyonda da `audit.md:15` Sol’u diğer denetçilerin çıktılarını okumasını engelleyen bir ayar vermeden başlatıyor. Diğer denetçilerin çıktıları iş klasörüne yazılıyor. Biri erken bitirirse Sol’un salt okunur erişimi, o çıktıyı okumasına engel oluşturmuyor. **Gerekli düzeltme.** Her denetçiye aynı inceleme girdilerini verin ve diğer denetçilerin çıktılarını incelemeler tamamlanana kadar erişim dışında tutun. [audit.md](/home/dxb/DxB%20Global%20OS/.claude/skills/dxb-team3/audit.md:15) · [refuter.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/refuter.sh:191) · [fable-audit.sh](/home/dxb/DxB%20Global%20OS/tools/scripts/governance/fable-audit.sh:34)

**Doğrulama.** HEAD’de `seats.mjs check` ve onay kaydı kontrolü geçti. Kurulu Sol profili depo kopyasıyla aynıydı. Değişen yedi dxb-team3 dosyasının üretilen karşılıklarını salt okunur karşılaştırdım, yedisi de eşleşti. **UNVERIFIED** · Tam yönetişim paketi, yazma gerektiren kurulum ve canlı model açılışları bu denetimde yeniden çalıştırılmadı. Liderin 100/100 sonucu son onay kimliği değişikliğinden önceki koşuya ait.

---

## What the lead did with it (2026-12-21, no second round)

- **A1 taken.** The order by weight stands once, as a table in the door's §3; "critical" has one definition; the free
  arrangement holds for an ordinary job only.
- **A2 taken.** Every seat is opened through the roster: `apply` for a hand's file, `seats.mjs open` for an audit seat,
  `seats.mjs value` for one opened by hand. A test changes each seat's line in turn and reads what is really started.
- **B1, B2 taken.** `apply` is all or none and covers the installed profile; an unsound roster is refused before writing.
- **B3 taken.** The look before the plan goes to him, the tests read against the list of cases, and xhigh for a critical
  contract are back.
- **B4 not taken.** `dxb-team2` opens only when he names it and shared the auditor's profile before this commit too; a
  second set of fixed ids in the launchers would be the second statement this job removes.
- **C1, C2 taken** with the rest, as they stood in the same lines. The three workstation tools that named Astra's id read the
  roster too.
