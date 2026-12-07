# Piece 11 — the blind audit (GPT-6.2 Sol at high, one pass, 2026-12-07)

The auditor's final report, as it wrote it (its language is its own). What the lead did with each finding: `SPEC.md` §10.

**Parça 11 için hüküm: A, geçişi durdurur.** Gerçek CLI çağrısında, aynı iki commit arasında normalde görülen sekiz dış yolun tamamı Git’in graft ayarıyla kayboldu. Komut `commits=0`, `outside=0` ve çıkış `0` verdi. Ayrıca Git’in trace ayarı, salt okunur olması gereken komuta dosya yazdırabiliyor. Parça 11’in kilitli 170 vakası yeşil. Aynı commit ağacındaki toplu kilit sonucu kırmızı.

Denetimi izin verilen aralıkla sınırladım. Depoya yazmadım. Sandbox `mktemp` çağrısını `Read-only file system` ile reddettiği için yeni geçici Git depolarında çalıştırılması gereken vakaları ve mevcut ham kayıtların gösterdiklerini ayrı belirttim.

## 1. Temele ulaşan bir değişiklik görünmeden geçebiliyor mu?

### A · Git’in gördüğü commit soyunun güvenilir olduğu iddiası · REFUTED

**Bulgu.** `changes.ts:14–26,38–42,85–91` replace ref’lerini kapatıyor ama `GIT_GRAFT_FILE` olduğu gibi Git’e geçiyor. Graft, başlangıç commit’ini bitiş commit’inin torunu olarak gösterdiğinde `rev-list` boş dönüyor. Rapor sekiz dış yolu kaybediyor ve başarı bildiriyor. `GIT_SHALLOW_FILE` de ayrı bir yoldan commit seçimini değiştiriyor. İki commit’i listeleyen `rev-list`, bitiş shallow sınırı yapıldığında yalnız bitişi ve onu parentsız gösterdi. Böyle bir sınır, aralıkta eklenip sonra silinen bir yolu görünmez bırakabilir. [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:14)

**Kanıt.** Aşağıdaki komut gerçek CLI’ı çalıştırdı. Graft ve trace hedefleri anonim bellekteydi. `GIT_TRACE` denemesi §4’teki yazma bulgusunun da kanıtıdır.

```bash
python3 - <<'PY'
import os
import subprocess as sp

def rev(word):
    return sp.check_output(["git", "rev-parse", word], text=True).strip()

def memory(name, data=b""):
    fd = os.memfd_create(name)
    os.write(fd, data)
    return fd, f"/proc/{os.getpid()}/fd/{fd}"

base, tip = rev("7369750b"), rev("c4cd2b91")
cli = ["node", "foundation/additions/src/cli.ts",
       "--folder", "offices/web", "--subject", "web",
       "--range", f"{base}..{tip}"]

def run(**extra):
    result = sp.run(cli, env={**os.environ, **extra},
                    capture_output=True, text=True)
    lines = result.stdout.splitlines()
    print(lines[1], lines[-1], f"exit={result.returncode}")

run()
_, graft = memory("graft", f"{base} {tip}\n{tip}\n".encode())
run(GIT_GRAFT_FILE=graft)
fd, trace = memory("trace")
run(GIT_TRACE=trace)
print("trace lines:", len(os.pread(fd, 32768, 0).splitlines()))
PY
```

Ölçülen sonuç sırasıyla `commits=1 outside=8 exit=0`, `commits=0 outside=0 exit=0`, `commits=1 outside=8 exit=0` ve `trace lines: 5`.

```bash
tip=$(git rev-parse c4cd2b91)
base=$(git rev-parse 3cad6912)
git --no-replace-objects rev-list --reverse --date-order --parents "$tip" "^$base"
GIT_SHALLOW_FILE=<(printf '%s\n' "$tip") \
  git --no-replace-objects rev-list --reverse --date-order --parents "$tip" "^$base"
```

İlk çıktı `7369750b` ve `c4cd2b91` ile parent’larını gösterdi. İkinci çıktı yalnız `c4cd2b91` gösterdi ve `0` ile çıktı.

**Gerekli düzeltme.** Git çağrılarını graft yönlendirmesinden ve graft dosyasından yalıt. Geçmiş eksikse başarı raporu üretme. Bu iki durumu kilitli vakalarla sabitle.

### A · Her Git yolunun ayrı kalması · REFUTED

**Bulgu.** `changes.ts:89` Git’in yol baytlarını UTF-8’e çeviriyor. `report.ts:17–19` çevrilmiş metni anahtar olarak kullanıyor. `61 80` ve `61 81` bayt dizileri aynı `a�` anahtarına düştü. İki ayrı yol bir satırda ve aynı commit’e ait iki sighting olarak göründü. Geçerli UTF-8 ile yazılmış `a�` ofis adı da bu iki farklı bayt dizisini ofisin içine alabiliyor. SPEC §8 replacement karakterini kabul ediyor. §3’teki bayt eşitliği ve §5’teki ayrı yol sayısı bu durumda korunmuyor. [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:85) · [report.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/report.ts:11) · [SPEC.md](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/SPEC.md:39)

**Kanıt.** Bu deneyde gerçek revizyon çözümü ve yürüyüşü kullanıldı. Yalnız `diff-tree` çıktısına belirtilen baytlar verildi.

```bash
node --input-type=module <<'JS'
import child from 'node:child_process'
import { syncBuiltinESMExports } from 'node:module'

const spawn = child.spawnSync
child.spawnSync = (cmd, args, opts) => args.includes('diff-tree')
  ? { status: 0, stdout: Buffer.from([65,0,97,128,0,65,0,97,129,0])
      .toString(opts.encoding) }
  : spawn(cmd, args, opts)
syncBuiltinESMExports()

const { reportOf } = await import('./foundation/additions/src/index.ts')
for (const folder of ['offices/web', 'a�']) {
  const r = reportOf('.', { folder, subject: 'web' }, '7369750b..c4cd2b91')
  console.log(folder, r.outside.map(e => [e.path, e.seen.length]), r.inside.folder)
}
JS
```

İlk ölçüm `outside=[["a�",2]]` verdi. Ayrı `placeOf` ölçümünde iki ad da `a�` ofisine `folder` olarak sınıflandı.

**Gerekli düzeltme.** Eşleştirme ve tekilleştirmede Git yolunun bayt kimliğini koru. Metne çevrildiğinde farklı yolları ayırt edilebilir göster. Kilitli testte iki geçersiz UTF-8 adı ve aynı görünen geçerli adı birlikte kullan.

### Verilen ofis sözcükleri ve aralık doğru yerin tamamını gösterir · REFUTED

**Bulgu.** Bu sınırlar SPEC’in mevcut seçimlerinden geliyor. Geniş ama biçimce geçerli `foundation` klasörü, 11 test dosyasıyla 11 kilit dosyasının adını gizleyip yalnız `inside folder=22` yazıyor. `web`, `web_studio` işlev ve referans dosyalarını `chain` altında sayıyor. Bu adlar görünür kalıyor. `foundation/locks/manual-notes.md` gibi elle yazılmış bir dosya `generated` altında görünür. Ters verilen iki geçerli uç `commits=0` ile başarı üretiyor. [SPEC.md](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/SPEC.md:35) · [place.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/place.ts:25)

**Kanıt.**

```bash
cli=foundation/additions/src/cli.ts
node "$cli" --folder offices/web --subject web --range 3cad6912..7369750b
node "$cli" --folder foundation --subject web --range 3cad6912..7369750b
node "$cli" --folder offices/web --subject web --range c4cd2b91..7369750b

node --input-type=module -e '
  import {officeOf,placeOf} from "./foundation/additions/src/index.ts";
  const o=officeOf("offices/web","web");
  for(const p of ["offices/webx/x","offices/web-2/x","offices/Web/x",
                  "db/schema/0010-web_studio.sql","db/functions/web_studio_open.sql",
                  "db/reference/web_studio.json","foundation/locks/manual-notes.md"])
    console.log(p,placeOf(p,o));
'
```

İlk çağrı `outside=11 generated=11`, ikincisi `inside folder=22` ve `outside=0 generated=0`, üçüncüsü `commits=0` verdi. Sınıflandırma çıktısı sırasıyla `outside`, `outside`, `outside`, `outside`, `chain`, `chain`, `generated` oldu.

**Gerekli düzeltme.** Bu seçimlere uyan kod için değişiklik gerekmiyor. PLAN’daki ölçümün geçerli olması için lead, her çalıştırmada ofisin gerçek kökünü, teslimat uçlarını ve `chain` ile `generated` satırlarını kontrol etmeli. §2’deki sözleşme düzeltmesi bu koşulları görünür kılmalı.

### Olağan Git değişikliklerinin görünürlüğü · STANDS AFTER ATTEMPTED REFUTATION

**Bulgu.** Kilitli kanıtta değişmeyen içerikle içeri, dışarı ve tamamen dışarı taşımalar ayrı `A`/`D` uçlarıyla, tip ve mod değişiklikleri `modified` olarak, iki parent’lı merge ise yan commit ve merge sighting’iyle geçiyor. Bağımsız root boş ağaçla karşılaştırılıyor. Revizyon aralığında eklenip geri alınan yollar korunuyor. Yeni bir octopus merge ve gitlink fixture’ı **UNVERIFIED**. Kod, octopus için aynı ilk-parent farkını kullanıyor ve `--ignore-submodules=none` veriyor. Bu, üst depodaki gitlink yolunu kapsar. Alt deponun kendi dosyaları üst deponun commit ağacından okunamaz. [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:38) · [report-range.test.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/report-range.test.ts:86) · [verify-11.log](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/evidence/verify-11.log:19)

**Kanıt.** `sed -n '18,33p' .planning/quick/20261117-temel/stage-0/piece-11/evidence/verify-11.log` bu vakaların bulunduğu dosyalar dahil `8 passed`, `170 passed` ve `LOCK_GREEN` gösterdi.

**Gerekli düzeltme.** Kanıtlanan olağan vakalar için yok. Git yürüyüşü düzeltilirken octopus ve gitlink’i de geçici depoda ölç.

## 2. Sözleşmenin tek başına taşıdığı koşullar

### A · SPEC’in PLAN §2 M’deki görünürlük şartını karşılaması · REFUTED

**Bulgu.** Kodu okumadan yaptığım sözleşme okumasında sonuç dört koşula bağlıydı. Lead doğru ofis kökünü, doğru subject’i ve eklemenin tamamını kapsayan aralığı vermeli. Git geçmişi eksiksiz ve değiştirilmemiş olmalı. `generated` olarak ayrılan yollar gerçekten üretim çıktısı olmalı. Son olarak, yol kimliği eşleştirme boyunca korunmalı. SPEC §3–§5 bu koşulların bir kısmını yalnız biçimle denetliyor. İçerideki klasör yolları isimsiz sayılıyor. §3’ün `foundation/locks/` kuralı, §2’de doğrulanmış `*.json` çıktılarından daha geniş. §4’ün ilk-parent kuralı merge sonucunu o parent’a göre ölçüyor. Yan geçmişteki dokunuşlar ancak seçilen commit kümesindeyse ayrıca görülüyor. [PLAN.md](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/PLAN.md:475) · [BUILD.md](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/BUILD.md:634) · [SPEC.md](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/SPEC.md:22)

**Kanıt.** `nl -ba .planning/quick/20261117-temel/PLAN.md | sed -n '475,489p;954,956p'` her el yazısı dış değişikliği ölçme hedefini ve stage 0’ın raporlama kapsamını gösteriyor. §1’deki geniş klasör, ters aralık ve kilit dizini örnekleri sözleşmenin izin verdiği sonuçları üretti.

**Gerekli düzeltme.** SPEC’e raporun kapsadığı teslimat aralığını ve ofis kökünü lead’in nasıl doğruladığını yaz. Git geçmişi ile yol kimliği için ölçülebilir koşullar koy. Üretilmiş yol kuralını, kanıtlanan üretici çıktılarıyla veya lead’in `generated` listesini açıkça kontrol etmesiyle bağla. Subject çakışmasını §8’deki mevcut karara göre ilk gerçek ofisle çöz.

## 3. Kilitli testler

### Beklenen değerler uygulamadan bağımsız · STANDS AFTER ATTEMPTED REFUTATION

**Bulgu.** Hep yeşil kalmaya mecbur bir vaka bulmadım. Beklenen yol, tür, sıra ve metinler sabit yazılmış. Commit kimlikleri fixture’dan geliyor. `report-text.test.ts:105–118` aynı çağrının sonuçlarını karşılaştırıyor. Bu vaka tutarsızlıkta kırılabilir ve sabit bir yanlış sonucu tek başına yakalayamaz. Ayrı sabit metin vakaları o doğruluk işini görüyor. Fixture özdenetimleri de Git’in çıktısını sabit rename, tip ve mod beklentileriyle karşılaştırıyor. [report-text.test.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/report-text.test.ts:105) · [the-throwaway-repository.test.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/the-throwaway-repository.test.ts:30)

**Kanıt.** `git show 7369750b:foundation/tests/additions/report-text.test.ts | nl -ba` satır 105–118’de tekrar denetimini, 127–163’te bağımsız beklenen metinleri gösterdi.

**Gerekli düzeltme.** Bu iddia için yok.

### A · §3–§5’in her şartını kilitli vakanın tutması ve fixture yalıtımı · REFUTED

**Bulgu.** §5’teki seçeneklerin herhangi bir sırada kabulü için başarılı bir sıra değiştirme vakası yok. Seçenek görünümlü aralık testi `Refused` ve hedef dosyanın yokluğunu denetliyor. Git’in önceden çağrılmadığını ölçmüyor. Yazmama testi status, ref ve nesne sayısını karşılaştırıyor. Index baytlarını, `.git` içindeki yeni dosyaları veya trace hedefini ölçmüyor. Üstelik fixture’ın `git status` çağrısı kendi index yenilemesine izin veriyor. Doğrudan `reportOf` çağıran vakalar, CLI helper’ının temiz ortamını kullanmıyor. Ürün `process.env`’i aldığı için graft, shallow veya trace ayarı bu vakalara ulaşabilir. Varsayılan repo vakası ayrıca test edilen paketi kendi geçici dizininin dışından okuyor ve içeri kopyalıyor. Fixture kaynaklarında gerçek deponun Git geçmişine açık bir çağrı bulmadım. [command-exits.test.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/command-exits.test.ts:29) · [report-range.test.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/report-range.test.ts:168) · [command-reads-only-commits.test.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/command-reads-only-commits.test.ts:34) · [throwaway.ts](/home/dxb/DxB%20Global%20OS/foundation/tests/additions/fixtures/throwaway.ts:123)

**Kanıt.** Kilit revizyonundaki dosyalar `git show 7369750b:<dosya>` ile okundu. Başarılı sıra değişimini canlı olarak ayrıca ölçtüm. `node foundation/additions/src/cli.ts --range 7369750b..c4cd2b91 --repo . --subject web --folder foundation/additions` çağrısı `ADDITIONS_REPORTED outside=2 generated=0` verdi.

**Gerekli düzeltme.** Bağımsız test eli, sıra değişimi ve Git’e ulaşmadan reddetme vakalarını kilitlesin. Yazmama vakası kendi Git çağrısıyla index’i yenilemeden dosya ve index durumunu karşılaştırsın. Doğrudan API vakalarını da kontrollü Git ortamında çalıştırsın.

## 4. Kodun sözleşmeye ve yazmama şartına uygunluğu

### A · Komutun dosya yazmaması · REFUTED

**Bulgu.** §1’deki trace deneyi gerçek Git alt süreçlerinden hedefe beş kayıt yazıldığını ölçtü. Bu hedef bir depo dosyası da olabilir. Normal komut dizisi ref veya index yazan bir Git alt komutu çağırmıyor ve `--no-optional-locks` veriyor. Eksik promisor nesneleri olan partial clone’da Git’in örtük fetch yapabilmesi de ağ ve nesne yazımı açısından açık kalıyor. Bu ikinci yol **UNVERIFIED**. Sistem çağrısı izlemesi sandbox’ta `PTRACE_TRACEME: Operation not permitted` ile reddedildi. [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:14) · [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:85)

**Kanıt.** §1’deki `GIT_TRACE` deneyi `trace lines: 5` ve `exit=0` verdi. Düzeneğin hedefi anonim bellek dosyasıydı.

**Gerekli düzeltme.** Git’in trace hedefi açmasını ve eksik nesneyi örtük getirmesini kapat. Eksik nesneyi Git hatası olarak bildir. Dosya, ref, index ve nesne durumunu geçici depoda ölç.

### A · Git başarısızlıklarının doğru bildirilmesi · REFUTED

**Bulgu.** `changes.ts:34–35,61–63,85–91` kurulum veya revizyon çözümü sırasında her başarısız Git durumunu giriş reddine dönüştürüyor. Geçerli depoda bozuk bir Git yapılandırması, yanlış biçimde `not a git repository` oldu. Aralık kabul edildikten sonra `diff-tree` 128 ile döndüğünde komut `70` verdi ve başarı satırı yazmadı. `changes.ts:74–81` ayrıca NUL protokolünün tamamlandığını kontrol etmiyor. Denetimli `A\0base/a\0D` girdisi, son silme kaydını sessizce atladı. Stok Git’in bu eksik protokolü başarıyla döndürdüğü **UNVERIFIED**. [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:31) · [cli.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/cli.ts:34)

**Kanıt.**

```bash
GIT_CONFIG_COUNT=bad git rev-parse --git-dir
GIT_CONFIG_COUNT=bad node foundation/additions/src/cli.ts \
  --folder offices/web --subject web --range 7369750b..c4cd2b91
```

Git `fatal: unable to parse command-line config` ile `128` verdi. CLI `ADDITIONS_REFUSED not a git repository` ile `1` verdi. §1’deki Node düzeneğinde yalnız `diff-tree` çağrısına `GIT_CONFIG_COUNT=bad` verildiğinde gerçek Git `128`, CLI `git could not read the changes of …` ve `70` verdi. Aynı düzeneğe `stdout: 'A\0base/a\0D'` verildiğinde tek `base/a` kaydı döndü.

**Gerekli düzeltme.** Git’in operasyon hatasını geçersiz depo veya revizyon girdisinden ayır. Tamamlanmamış NUL kaydında başarı raporu üretme.

### CLI sözcüklerinin Git’e seçenek olarak geçebilmesi · STANDS AFTER ATTEMPTED REFUTATION

**Bulgu.** `cli.ts:15–33` seçenekleri çiftler olarak okuyor. `changes.ts:48–63` her iki revizyon ucunda `-` ile başlayan değeri reddediyor, `rev-parse` için `--end-of-options` kullanıyor ve sonraki alt komutlara çözülmüş kimlikleri veriyor. `--repo` tek `-C` argümanı. `folder` ve `subject` Git’e gitmiyor. `index.ts` ofisi normalize edip okuyucuya veriyor. `report.ts` sıralamayı UTF-16 karşılaştırmasıyla, satırları JSON yol metniyle üretiyor. Bu zincirde CLI sözcüklerinden bir Git seçeneği oluştuğunu bulmadım. [cli.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/cli.ts:15) · [changes.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/changes.ts:47) · [index.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/index.ts:29) · [report.ts](/home/dxb/DxB%20Global%20OS/foundation/additions/src/report.ts:34)

**Kanıt.** `node foundation/additions/src/cli.ts --folder offices/web --subject web --range '--output=unused..c4cd2b91'` ve `--range '7369750b..--output=unused'` çağrılarının ikisi de `a side of the range is not a revision` ve `exit=1` verdi. Geçerli aralıkla `--repo --version` çağrısı `"--version"` için depo reddi verdi.

**Gerekli düzeltme.** CLI argüman aktarımı için yok. Git ortamı §1 ve §4’teki düzeltmeleri gerektiriyor.

## 5. Kilit commit’i ve ham kanıt

### `7369750b` yalnız test ve kilit dosyaları içeriyor · STANDS AFTER ATTEMPTED REFUTATION

**Bulgu.** Commit 11 test ve fixture dosyası ekliyor, kilit 11’i ekliyor ve 1–10’un kilitlerini güncelliyor. `c4cd2b91`, kilitli testleri veya kilit 11’i değiştirmiyor. `71684c6a` çerçevesinde uygulama girişleri `not built` veriyor. O çerçevede kilitli testlerin gerçekten koşturulup doğru sebeple kırıldığı **UNVERIFIED**. [piece-11.json](/home/dxb/DxB%20Global%20OS/foundation/locks/piece-11.json:1)

**Kanıt.** `git diff-tree --no-commit-id --name-status -r 7369750b` 22 yol verdi ve hepsi `foundation/tests/additions/` veya `foundation/locks/` altındaydı. `git diff --name-status 7369750b c4cd2b91 -- foundation/tests/additions foundation/locks/piece-11.json` boş döndü. `git show 71684c6a:foundation/additions/src/cli.ts` çerçevenin `not built` ve çıkış `70` davranışını gösterdi.

**Gerekli düzeltme.** Commit içeriği için yok. SPEC §9’daki test-önce kanıtı için çerçeveye karşı kırmızı koşunun çıktısı gerekli.

### A · Aynı aday ağacında bütün kilitler yeşil · REFUTED

**Bulgu.** `git rev-parse 'c4cd2b91^{tree}'` adayı `0d6034d87e226bcaadfe7e5de7560cd3d4365e34` olarak doğruladı. `verify-11.log` bu ağaçta `LOCK_GREEN … cases=170` verdi. `verify-all.log` aynı ağaçta parça 8 için `timeout expired` ve `LOCK_RED`, parça 13 için `lock-owed` ve en sonda `LOCKS_RED pieces=11 red=1 owed=1` verdi. `verify-8-again.log` farklı bir aday ağacında, `78cb15c2…`, yeşil. Zaman aşımının parça 11’den kaynaklandığı **UNVERIFIED**. Aynı aday için typecheck ve tam foundation suite çıktısı da sağlanan kayıtlarda **UNVERIFIED**. [verify-11.log](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/evidence/verify-11.log:33) · [verify-all.log](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/evidence/verify-all.log:694) · [verify-8-again.log](/home/dxb/DxB%20Global%20OS/.planning/quick/20261117-temel/stage-0/piece-11/evidence/verify-8-again.log:39)

**Kanıt.** `rg -n '^OFFENCE lock-owed|timeout expired|^LOCK_RED|^LOCKS_|^LOCK_GREEN piece=piece-11' .planning/quick/20261117-temel/stage-0/piece-11/evidence/verify-all.log` yukarıdaki kırmızı ve yeşil sonuçları aynı aday altında gösterdi.

**Gerekli düzeltme.** Düzeltilen tek aday ağacında parça 11 kilidini, toplu kilit sonucunu, typecheck’i ve foundation suite’i kaydet. Bu salt okunur geçişte B sınıfında düzeltilmiş bulgu yok. Parça 8’in zaman aşımını C olarak tarihlendirecek kanıt yok.
