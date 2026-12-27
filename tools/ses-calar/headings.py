"""What he reads in the player: the heading a film or a recording stands under, and its plain name."""
import re

OURS = "DxB reklamı"  # one heading per advertised thing; our own story names never reach his eye
FILMS = {"DxB Global - Astra": ("Astra", OURS), "DXB GLOBAL - Gece Üç": ("Opus", OURS), "DXB GLOBAL - İlk Adım": ("Opus", OURS)}
# more folders of the same advertisement: key in the id -> (folder, seen from the Desktop; heading of its stills)
MORE = {"set-1": ("DXB GLOBAL - Gece Üç/05 - Gerçekçi kareler (Opus, Codex)", "Gerçekçi kareler, birinci takım"),
        "set-2": ("DXB GLOBAL - Gece Üç/06 - Sade maketten kareler (Opus, Codex)", "Gerçekçi kareler, ikinci takım"),
        "set-3": ("DXB GLOBAL - Gece Üç/07 - Yeni gri maketten kareler (Opus, Codex)", "Gerçekçi kareler, üçüncü takım"),
        "nano": ("../Videos/dxb-motion/astra-c4-stills/Nano Banana 3", "Gerçekçi kareler, Nano Banana ile"),
        "shoe": ("../Videos/dxb-motion/dxb-ilk-adim-20s/refs", "Ayakkabılı filmin resimleri"),
        "hadi": ("Motion Graphics/DxB Global - Hadi yapalım - 2026-12-25", "")}
ORDER = [""] + [h for _, h in MORE.values() if h]

# our working file names mean nothing to him: what he reads instead (the file keeps its name)
TITLES = {"a": "Oyuncu, yakından", "b": "Oyuncu, arkadan", "c": "Oyuncu, uzaktan", "boy": "Çocuk", "lead-face": "Oyuncunun yüzü", "lead-sheet": "Oyuncu, üç açıdan",
          "shoe": "Ayakkabı", "sketch": "Ayakkabı çizimi 1", "sketch2": "Ayakkabı çizimi 2",
          "1 - Oyunculu film - 20 saniye": "Oyunculu film, 20 saniye", "2 - Şehir ve logo filmi - 20 saniye": "Şehir ve logo filmi, 20 saniye",
          "Tamamlanan Sahneler": "Gerçek görüntülü, son hâli",
          "Opus - Sahneler": "Gerçek görüntülü, önceki hâli",
          "C4 - Astra - Compare 45s": "Robotlu, renkli ve gri yan yana",
          "C4 - Astra - Match 45s": "Robotlu, gri",
          "C4 - Astra - Blender Clay 45s": "Robotlu, gri, ilk deneme",
          "C4 - Opus - Robot Offices - Breeze 45s": "Robotlu, renkli, 45 saniye",
          "C3 - Robot Offices - Breeze": "Robotlu, renkli, 35 saniye",
          "04 - Hızlı maket": "Çalışanlı, gri",
          "03 - Maket 2": "Çalışanlı, ışıklı",
          "02 - Maket": "Çalışanlı, ilk hâli",
          "C2 - English 02 - Breeze": "İngilizce, ikinci ses",
          "C2 - English 01 - DxB Global Technology Holding": "İngilizce, ilk ses",
          "C2 - Astra - DxB Global Technology Holding": "Türkçe, 35 saniye",
          "D - Opus 5.6": "Raflı ofis",
          "C - Astra": "Haritalı ofis",
          "A - Yarın ilk iş": "Yarın ilk iş",
          "B - Kaldığımız yer": "Kaldığımız yer",
          "1 - İlk Adım - Film (yatay)": "Ayakkabılı film, yatay",
          "2 - İlk Adım - Film (dikey, telefon)": "Ayakkabılı film, telefon için",
          "Nano Banana 3 - Gece Uc": "On sahne bir arada",
          "C ve D - Dört kat": "Dört kat",
          "DxB Global - Night exterior 01": "Binanın gece görünüşü",
          "01 - Oyuncu seçimi": "Oyuncu seçimi"}


def plain(n):  # the number in front of a file name orders the folder; he reads the name
    return TITLES.get(n) or re.sub(r"^\d+\s*-\s*(\d+\s*·\s*)?(Gece üç - )?", "", n) or n


# recordings go to the advertisement they belong to; a voice sample goes to its own kind
VOICES = {"Çanta reklamı": (("Babamın Çantası", r"Babamın Çantası"), ("Ses denemeleri", r"deneme|Breeze"),
                            ("İlk metnin cümleleri", r"Mimar|Defter"), ("Ortam sesi", r"ortam"), ("Elenen kayıtlar", r"elendi"))}
SHELVES = {("Güncel holding reklamı", "Gece üç"): (OURS, "Film okuyuşları"), ("Güncel holding reklamı", None): (OURS, None),
           ("Önceki reklam denemeleri", None): (OURS, None), ("Diğer ses örnekleri", "Belgesel"): ("Belgesel sesleri", "Seslendirme örneği")}


def shelf(parts):  # the path of a recording -> (heading in the list, sub-heading)
    clean = [re.sub(r"^\d+\s*-\s*", "", x).strip() or x for x in parts[:-1]] or ["Kütüphane"]
    top, sub = clean[0], clean[1] if len(clean) > 1 else None
    name, under = SHELVES.get((top, sub)) or SHELVES.get((top, None)) or (top, None)
    rules = VOICES.get(name, ())
    rank, title = next(((k, t) for k, (t, rule) in enumerate(rules) if re.search(rule, parts[-1])), (99, ""))
    return name, under or sub or title, rank
