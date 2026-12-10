# The cut, stage 5, step 17 — the folder's tree and the thinning list (the lead, 2026-12-07)

Drawn for him before anything moves. Nothing in this file is done: no rename, no deletion, until he has seen the
two pages and said yes. Sizes are this morning's measurement (a read-only helper, 2026-12-07 about 10:15; its tables
are in session 210f5317's conversation, search "A. The tree as it stands").

## 1. The design, and why

He saw a first drawing of this tree on 2026-11-30 (`../klasor-agaci.html`, Archify, eight headings: `ceo/`, `board/`,
`system/`, `library/`, `tools/`, `work/`, `sites/`, `.claude/`). This design keeps that picture and changes three things:

1. **No `system/`.** `foundation/` and `db/` stay where they are, as two entries. Every hashed path of the ten
   locks lies under them (plus `pnpm-lock.yaml` and `pnpm-workspace.yaml` at the root); a move would rewrite every
   lock for a name. (The foundation's plan, §6: "so that the foundation's own directories stay where they are and no
   lock is touched".)
2. **`offices/` is named now, empty.** The plan gives each office one folder under its own name (§2 M); piece 11
   reports every change outside "an office's folder", so the place must exist as a rule before the first office.
3. **The ledger of his decisions moves beside his wishes** (`scripts/governance/ceo-approvals.json` → `ceo/`): it
   is his word, not a script.

Ten headings. What is renamed: `HOLDING-OS-MASTER-PLAN/` (→ `ceo/`, `board/`), `.planning/` (→ `work/`, `board/`,
`library/`), `scripts/` (→ `tools/`), `references/`, `docs/`, the two loose root entries. What is not: `foundation/`,
`db/`, `tools/`, `sites/`, `.claude/`, the root's name and the machine's own files.

**The cost, measured:** live files that name a moved path — `HOLDING-OS-MASTER-PLAN/` 118, `.planning/research/` 96,
`.planning/quick/` 59, `scripts/governance/` 53, `.planning/board-rows/` 23, `.planning/STATE.md` 21. The heavy
ones: the ledger (hundreds of `where` fields), `.gitignore` (26 lines), the session-start hook (6), `package.json`,
the git hooks (`core.hooksPath` = `scripts/hooks`), three systemd units, the doors and their Codex mirror, the tools'
tests, two hooks under `~/.claude/hooks/`, one permission rule in `~/.claude/settings.json`.
**How:** one script does every rename and every hard-coded path in one commit (the cut's plan, step 17), at a moment
when no other session works in the tree. **Proof:** the rulers, `pnpm tools:test`, `pnpm foundation:verify --all`
(no lock changed), `pnpm verify:ledger`, the services restarted and seen alive, a fresh session opened and its
opening text read.

## 2. Page 1 — the tree (Turkish; this is the page's text)

Title: **DxB Global OS — klasör düzeni: 10 başlık**
Sub-line: *Öneri. Sizin evetinizden önce hiçbir şey taşınmaz, silinmez.*

Root: `DxB Global OS` · Düzenden sonra 10 başlık

| Heading (branch) | Leaves — label · detail (today's place) |
|---|---|
| `ceo/` · Sizin sözünüz | İstekleriniz · tek dosya (bugün: HOLDING-OS-MASTER-PLAN) — Direktifleriniz · 12 direktif ve Temmuz incelemesi, 28 MB (bugün: HOLDING-OS-MASTER-PLAN ve docs) — Karar defteriniz · onaylarınız, kendi sözlerinizle (bugün: betiklerin arasında) — Eleştirileriniz ve işaretlediğiniz ekran görüntüleri · 13 MB (bugün: references ve kökteki "dashboard ve hamza…" klasörü) — Mektubunuz · 16 Temmuz (bugün: kökte tek dosya) |
| `board/` · Yapılacaklar tahtası | Tahta · açık işlerin tek listesi — Her satırın kendi dosyası · 85 dosya |
| `foundation/` · Yeni sistemin kodu | **Yerinde kalır.** Kurulu on parça, testleri ve kilitleri · 354 dosya |
| `db/` · Veritabanı tanımları | **Yerinde kalır.** 11 dosya |
| `offices/` · Ofisler | **Bugün boş.** Her ofis kendi adıyla tek klasör; ilk ofis temele bağlanınca dolar (Web Studio, Medya Stüdyosu, Ticaret Ofisi) |
| `library/` · Kütüphane | Hook kütüphanesi · 6,6 MB — Uzman kütüphanesi · 1,6 MB — Alet kartları — Linkler defteri · gönderdiğiniz linkler ve incelemeleri — Gelir yolları listesi — Alet listesi · neyi neyle kuruyoruz — Tasarım yönü ve mühendislik ilkeleri |
| `tools/` · İnşaatın aletleri | Bekçiler ve betikler · bugün "scripts" klasörü — Film aleti · motion graphics — Reklam görseli tarifleri — Site ve video aletleri — Aletlerin kendi testleri |
| `work/` · İşler | Durum dosyası · bugün nerede kaldık — İş klasörleri · bugün 36 — Gözünüzü bekleyenler · ekran çizimleri, reklam storyboardları, reklam filmleri, 505 MB — Medya stüdyosunun izleme ve araştırma malzemesi · 9,1 GB, kayda girmez |
| `sites/` · Müşteri siteleri | Cami sitesi · 31 MB |
| `.claude/` · Kurallar ve kapılar | Kural dosyası — Kapılar ve beceriler · 18 — Kancalar |

A side note on the page (outside the ten, grey): **Makinenin kendi dosyaları — dokunulmaz:** kurulu paketler 316 MB,
çalışma çıktıları 652 MB, bilgi grafiği 13 MB, Codex aynası, küçük ayar dosyaları.

A second note: **30 Kasım'daki Archify klasör ağacı çiziminden farkı:** (1) "system/" başlığı yok — temelin kodu ve
veritabanı tanımları yerinde kalıyor, çünkü kurulu on parçanın test kilitleri bu iki klasörün yollarına bağlı;
(2) "offices/" eklendi — planda her ofisin tek bir klasörü var; (3) karar defteriniz sizin sözünüzün yanına geldi.

## 3. Page 2 — the thinning list (Turkish; this is the page's text)

Title: **Klasörün inceltilmesi — ne gider, ne kalır**
Lead line: *Klasör bugün 12 GB (kayıtlı geçmiş hariç). Bunun 9,1 GB'ı tek bir yer: medya stüdyosunun izleme ve
araştırma malzemesi. Aşağıdaki hiçbir şey sizin evetinizden önce silinmez.*

Panel A — **Önerim: gitsin**

| Ne | Boyut | Neden |
|---|---|---|
| Eski sistemi anlatan kâğıtlar (temel işinin klasöründe üç alt klasör) | 1,5 MB | 29 Kasım sözünüz: eskiyle ilgili hiçbir şey kalmasın. Kimse açıp okumadı, okumayacak. |
| Eski devir notları (her işin son notu dışındakiler) | 49 dosyanın çoğu, 422 KB | İşi artık kayıtlar taşıyor; eski notlar yeni oturumu yanıltabiliyor. |
| Dağınık dosyalar: kökteki tek ekran görüntüsü, iki boş klasör, çalışma alanı dosyasındaki iki ölü klasör adı, olmayan bir dosyaya verilmiş izin satırı | 32 KB | Hiçbir işe bağlı değil. |
| Kesim işinin kendi klasörü | 5,3 MB | En son gider: bu düzen ve yeni geçmiş bittikten sonra. |

Panel B — **Önerim: tahtadan çıksın, arşivde dursun**

*Withdrawn on his word of 2026-12-07 (ledger `board-closed-rows-are-requirements-of-the-new-system-not-archived-2026-12-07`): a closed row is not finished work to archive — the board lists what the old system got wrong, and a row marked done there is a requirement of the new system. Each of the 38 closed rows is read and tied to the part of the new system that meets it; what has no part comes back into the plan (with the re-scan before stage 1's contracts). The long list is not brought to him. Nothing of this panel moves.*

| Ne | Boyut | Neden |
|---|---|---|
| Tahtanın "bitmiş ve kapanmış" bölümü (38 satır) | 129 KB — tahtanın %54'ü | Her oturum tahtayı okuyor; yarısı kapanmış iş. Kapanış kanıtı silinmez, tek bir arşiv dosyasına iner. |
| Kapanmış 15 satırın kendi dosyaları | 43 KB | Aynı arşive. |

Panel C — **Önce tek tek bakılır, sonra size liste gelir**

| Ne | Boyut | Neden |
|---|---|---|
| 17 Kasım'dan eski 21 iş klasörü | 3,3 MB | Bir kısmı açık satırların dayanağı; hangisinin bittiği klasör klasör ölçülmeden silinmez. |
| 6 Aralık tarihli ChatGPT çalışma klasörü | 642 MB | Kayda girmiyor; hangi işin malzemesi olduğu ölçülmedi. |

Panel D — **Kalır**

| Ne | Boyut | Neden |
|---|---|---|
| Medya stüdyosunun izleme ve araştırma malzemesi | 9,1 GB | Bu hafta yazılacak stüdyo tasarımı onu okuyacak. Tasarım yazılınca size sorulur. Kayda girmiyor. |
| Gönderdiğiniz linklerin indirilen malzemesi | 1 GB | Linkler defterinin kaynağı. |
| Gözünüzü bekleyen işler (ekran çizimleri, storyboardlar, reklam filmleri) | 505 MB | Siz bakmadan hiçbiri gitmez. |
| Kurulu on parçanın test çıktıları | 605 dosya, 3,4 MB | Her parçanın kanıtı. |
| Denetçilerin ham dökümleri | 533 dosya, 23 MB | Kayda girmiyor; 90 gün sonra kendi kuralıyla siliniyor. |

Panel E — **Kayıtlı geçmiş**

| Ne | Boyut | Ne olacak |
|---|---|---|
| Deponun kayıtlı geçmişi | 1,2 GB, 2.477 kayıt | 30 Kasım sözünüzle: temelin kalan dört parçası bittikten sonra yeni, temiz bir geçmişle değiştirilir; kopya alınmaz. Geri dönüşü yoktur; önce bağımsız bir kopyada bütün kilitler ve bekçiler yeşil görülür. |

## 4. Not decided here

- Whether the board's fault rows lose their addresses of removed files (left whole on 2026-12-01).
- The machine's wall (it still shuts the removed databases' ports): one root edit, brought to him as one click.
