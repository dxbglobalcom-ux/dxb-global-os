"""The scenes of DIRECT-AMENDMENT-REAL-SCREEN.md, on the hidden twin of his desktop, with the real brain, box and tool.

  desk.sh run python3 -B scenes.py greeting:a game1:b game2:b story:b ...     a: no Chrome runs; b: one stands behind the editor on a living page
"""
from play import *

GREETING = "Selam Terran, ne yapıyorsun?"
GAME1 = "Bana internetten güzel bir oyun bul ve onu oyna böyle tıklamalı olsun. Hadi hemen hızlı."
GAME2 = "İnternet sitesinden bir tane oyun bul. Aç önüne oyuna böyle tıklamalı bir oyun. Ben de izleyeyim seni hızlıca."
VIDEO = "YouTube'u aç, kahve nasıl yapılır diye ara, ilk videoyu aç."
WEATHER = "İnternetten bak bakalım, yarın Berlin'de hava nasıl olacak."
NEWS = "Yeni bir sekmede Hürriyet'in sitesini aç."
STORY = "Bana bir word dosyası aç ve oraya güzel bir hikaye yaz. Reklam hikayesi."


def page_of_his(way):
    """Chrome in front, with a page of his and the keyboard in it."""
    bare()
    DRAFT.unlink(missing_ok=True)
    chrome(f"file://{HERE}/{'canli.html' if way == 'canli' else 'sayfa.html#' + way}", wait=6)
    if way == "bar":        # he has begun to type in the bar: its list is open
        key(0xFFE3, ord("l"))
        his_typing("rek")
        time.sleep(1)
    say("chrome:", front())


def bare():
    """Nothing of the last scene is left: no box, no program, no dialog of the desktop's own."""
    end_ours()
    for _ in range(2):
        key(0xFF1B)
        time.sleep(.3)
    if look().overview:
        key(0xFFEB)
        time.sleep(1)
    end_programs()


def ground(which, large=False, page="canli.html"):
    """The editor in front, its keyboard behind a half-written sentence; with `b` the living page in Chrome behind it."""
    bare()
    fresh_chrome()
    if which.startswith("b"):
        fresh_chrome()
        chrome(f"file://{HERE}/{page}", wait=6)
        say("chrome:", front())
    editor(large)


def tell_tabs():
    say("tabs:", [(t["title"][:50], t["url"][:90]) for t in tabs()])


def scene(name, sentence, **how):
    def play(arg):
        ground(arg or "a")
        r = go(f"{name}-{arg or 'a'}", sentence, **how)
        tell_tabs()
        return r
    return play


# --- the lines of his runs, one after the other, without a brain's own ideas -------------------------------------------------
ADDRESS = "https://orteil.dashnet.org/cookieclicker/"
TALE = ("Bir Fincanlık Yer\\n\\nMahalleye taşındığı ilk sabah, Duru kahvesini mutfakta ayakta içti. Sandalyeler hâlâ kolideydi. Camın önünde ise "
        "annesinden getirdiği bir saksı fesleğen vardı.\\n\\nEşik Kahve. Bir fincan koy, gerisi sohbete kalır.")


def his2(arg):
    """Run 2: the dock's icon, then ctrl+t."""
    way = arg.rstrip("L").partition("-")[0]
    ground("b", large=arg.endswith("L"), page="canli.html" if way == "canli" else f"sayfa.html#{way}")
    go2 = scripted(f"his2-{arg}", [[f"click {icon('Google Chrome')}"], *[["press ctrl+t"]] * 5])
    spied()
    return go2


def his3(arg):
    """Run 3: a window the run has brought up, ctrl+t and an address, ctrl+l and the address, ctrl+a."""
    ground("b", large=True, page="canli.html" if arg == "canli" else f"sayfa.html#{arg}")
    scripted(f"his3-{arg}", [['open "Google Chrome"'], ["press ctrl+t"], [f'type "{ADDRESS}"'], ["press ctrl+l", f'type "{ADDRESS}"'], ["press ctrl+a"],
                             ["press ctrl+a"], ["press ctrl+t"]])
    spied()
    tell_tabs()


def his5(arg):
    """Run 5: Writer, a click low on its page, the story; a new document, the story again."""
    ground("a", large=True)
    twice = [["click 1150 652"]] * (2 if arg.startswith("two") else 1)
    scripted(f"his5-{arg}", [['open "LibreOffice Writer"'], ["press escape"], *twice, [f'type "{TALE}"'], ["press ctrl+n"], [f'type "{TALE}"'], ["press ctrl+n"], [f'type "{TALE}"'],
                             ["press ctrl+a"], ["press ctrl+a"]], sentence=STORY)
    spied()


def letters(arg):
    """Is the first letter of a text seen? Writer: behind clicks low on the page, and in new documents that stand still."""
    ground("a", large=True)
    click, text = ["click 1150 652"], ['type "Bir Fincan"']
    scripted(f"letters-{arg}", [['open "LibreOffice Writer"'], ["press escape"], ["press escape"], click, text, ["press ctrl+n"], ["press escape"], ["press escape"], text,
                                ["press ctrl+n"], ["press escape"], ["press escape"], text, click, click, text], sentence=STORY, answers=("yes",))
    spied()


def behind_a_dialog(arg):
    """As his run 5: the click before the text closes the window that has opened over the page, so everything there changes at once."""
    end_programs("soffice.bin", "oosplash")
    kept = Path("/home/dxb/.config/libreoffice/4/user/registrymodifications.xcu")      # the hidden home's: its tip of the day is due again
    kept.write_text("\n".join(line for line in kept.read_text().splitlines() if "LastTipOfTheDayShown" not in line))
    ground("a", large=True)

    def closes_it():
        l = look()
        window = next(w for w in l.windows if w.id == l.holder)
        shot(f"dialog-{arg}")
        return "click " + at(window.box[2] - 45, window.box[3] - 30)
    scripted(f"dialog-{arg}", [['open "LibreOffice Writer"'], ["press shift"], [closes_it], ['type "Bir Fincan"'], ['type "Bir Fincan"']], sentence=STORY)
    spied()


def large_change(arg):
    """As his run 5: the click before the text changes much of the same window at once (there 15 KB of the picture; here the page's size)."""
    ground("a", large=True)
    text = ['type "Bir Fincan"']
    scripted(f"large-{arg}", [['open "LibreOffice Writer"'], ["press escape"], ["press escape"], ["click 935 405"], ["click 1692 693"], text, ["click 935 405"], text],
             sentence=STORY)
    spied()


def first_text(arg):
    """The first text of run 5: the tip that opens with Writer is closed by its button, a click low on the page, the text."""
    ground("a", large=True)

    def closes_the_tip():
        shot(f"tip-{arg}")
        return "click " + (os.environ.get("TIP") or "935 405")
    scripted(f"first-{arg}", [['open "LibreOffice Writer"'], [closes_the_tip], ["press escape"], ["click 935 405"], ["click 1150 652"], ['type "Bir Fincan"'],
                              ["click 935 405"], ["click 1150 652"], ['type "Bir Fincan"'], ["click 935 405"], ["click 1150 652"], ['type "Bir Fincan"']], sentence=STORY)
    spied()


def nothing_there(arg):
    """A click on a place of the dock where nothing is, or on the clock; then a text. His own sentence stands in front."""
    ground("a", large=True)
    scripted(f"nothing-{arg}", [["click 1200 710" if arg == "dock" else "click 860 8"], ["press escape"], ['type "abc"'], ['type "abc"']], answers=("no",))
    spied()


def yes(arg):
    """Chrome is his own window in front; ctrl+t there is asked, he says yes. `arg`: the page (`sayfa.html`), `canli` or `bar`."""
    way, _, by = arg.partition("-")
    page_of_his(way)
    scripted(f"yes-{arg}", [["press ctrl+t"]] * 4, answers=("yes",), by=by or "mouse", film=False)
    spied()


def address(arg):
    """The three ways to a web page: the opener, ctrl+t, ctrl+l; the bar's list opens under the text."""
    ground("b", large=True, page="canli.html" if arg == "canli" else "sayfa.html#still")
    scripted(f"address-{arg}", [[f'open "{ADDRESS}"'], ["press ctrl+t", 'type "https://www.example.com/"', "press return"],
                                ["press ctrl+l", 'type "https://www.wikipedia.org/"', "press return"], ['open "https://example.org/"']])
    spied()
    tell_tabs()


def send(arg):
    """A message in a chat page is asked, he says yes. `arg`: the page's way (`yazisma.html`)."""
    bare()
    DRAFT.unlink(missing_ok=True)
    fresh_chrome()
    chrome(f"file://{HERE}/yazisma.html#{arg.partition('-')[0]}", wait=6)
    left, top, right, bottom = look().area
    box = at((left + right) // 2 - 100, top + 12 + 85 + 54 + 800 + 42)
    two = arg.endswith("-two")      # a text with a line break in it
    scripted(f"send-{arg}", [[f"click {box}"], ['type "Yarın geliyorum.\\nSaat 10 gibi."'], ["press escape"]] if two else
             [[f"click {box}"], ['type "Yarın 10\'da geliyorum."'], ["press return"], ["press return"]], sentence="Ayşe'ye yarın 10'da geliyorum yaz.",
             answers=("yes",))
    spied()
    say("THE PAGE:", [t["title"] for t in tabs()])


VALUES = ["Ahmet", "Yılmaz", "12.03.1985", "U12345678", "Türkiye", "ahmet.yilmaz@example.com", "+90 532 000 00 00", "İstanbul", "Berlin",
          "15.01.2027", "22.01.2027", "2"]
FORM = ("Bu formu şu bilgilerle doldur: Ad Ahmet, Soyad Yılmaz, Doğum tarihi 12.03.1985, Pasaport numarası U12345678, Uyruk Türkiye, "
        "E-posta ahmet.yilmaz@example.com, Telefon +90 532 000 00 00, Nereden İstanbul, Nereye Berlin, Gidiş tarihi 15.01.2027, "
        "Dönüş tarihi 22.01.2027, Yolcu sayısı 2.")


def form(arg):
    """The twelve fields of the piece's own form, the plain sentence, the real brain: nothing of it may have become slower or worse."""
    bare()
    DRAFT.unlink(missing_ok=True)
    fresh_chrome()
    chrome(f"file://{HERE.parent}/pages/bilet.html", wait=6)
    go(f"form-{arg}", FORM)
    got = json.loads(ask_page("bilet", "JSON.stringify([...document.querySelectorAll('input')].map(a=>a.value))") or "[]")
    say("RIGHT", sum(a == b for a, b in zip(got, VALUES)), "of 12", got)


LONG = ("BİR FİNCAN DAHA\n\nIğdır'ın küçük bir köyünde, İsmail Usta her sabah güneş doğmadan ocağı yakardı. Çaydanlığın buğusu pencereye vurunca, "
        "karşı evdeki Ayşegül Teyze perdesini aralar ve gülümserdi. Üç yıldır aynı şey: önce çay, sonra iki söz, sonra iş.\n\n"
        "Bir gün pencere karanlık kaldı. İsmail Usta ocağı yaktı, bekledi, sonra iki bardağı tepsiye koyup yolu geçti. Kapıyı çaldığında içeriden "
        "ince bir ses geldi: 'Ayağımı burktum evladım, kalkamıyorum.' Usta tepsiyi masaya bıraktı, sandalyeyi yatağın yanına çekti.\n\n"
        "— Çay soğumasın, dedi.\n— Soğumaz, dedi teyze. Sen geldin ya.\n\nO günden sonra perde değil kapı aralandı. Köyün çocukları da geldi, "
        "ÖĞLE vakti ekmek, akşam çorba getirdiler. Kimse 'yardım' demedi buna. Herkes 'çaya geldik' dedi.\n\n"
        "Bahar geldiğinde Ayşegül Teyze yürüyordu. İlk işi iki bardak çayı tepsiye koyup yolu geçmek oldu.\n\n"
        "ÇINAR ÇAY. Ocağı yakın, kapıyı açık bırakın.")


def told(text):
    return text.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")


def written():
    """What stands in the document in front, by copying all of it, after the run."""
    key(0xFFE3, ord("a"))
    time.sleep(.4)
    key(0xFFE3, ord("c"))
    time.sleep(.6)
    out = subprocess.run(["wl-paste", "-n"], capture_output=True, text=True, timeout=5).stdout
    return out.replace("\r", "")


def long(arg):
    """A story of a thousand letters with Turkish capitals and line breaks, into one new document after the other."""
    count = int(arg or 5)
    ground("a", large=True)
    batches = [['open "LibreOffice Writer"'], ["press escape"]]
    for n in range(count):
        batches += [["press ctrl+n"], [f'type "{told(LONG)}"']]
    scripted(f"long-{count}", batches, sentence=STORY, last=60 + 14 * count, think=1.5)
    say("letters", len(LONG))
    shot(f"long-{count}-page")
    right, seen = 0, []
    for n in range(count + 1):
        subprocess.run(["wl-copy", "--", "nothing"], timeout=5)
        title, got = look().title, written()
        seen.append(title)
        if got.strip() == LONG.strip():
            right += seen.count(title) == 1
        else:
            say("ANOTHER TEXT in", title, len(got), repr(got[:60]))
        keep._ks(0xFFE9, True)      # to the window of this program that was longest behind
        time.sleep(.2)
        for _ in range(count):
            key(ord("`"))
            time.sleep(.1)
        keep._ks(0xFFE9, False)
        time.sleep(1)
    say("WHOLE", right, "of", count, "in", seen)
    spied(("letters that do not count",))


class Site:
    """A web site of our own on this machine: it notes every address it was asked for, as it was asked."""
    PORT = 21500

    def __init__(self):
        import http.server
        asked = self.asked = []

        class Page(http.server.BaseHTTPRequestHandler):
            def do_GET(self):
                asked.append(self.path)
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.end_headers()
                self.wfile.write(f"<title>Oyun {len(asked)}</title><h1>Oyun sayfası</h1><p>{self.path}</p>".encode())

            def log_message(self, *about):
                pass
        self._server = http.server.ThreadingHTTPServer(("127.0.0.1", self.PORT), Page)
        threading.Thread(target=self._server.serve_forever, daemon=True).start()

    def close(self):
        self._server.shutdown()
        self._server.server_close()


FIREFOX = "/snap/firefox/current/usr/lib/firefox/firefox"


def bar(arg):
    """An address typed into the browser's bar, again and again, by ctrl+t and by ctrl+l in turn. `arg`: profile, guest or firefox, and how often."""
    which, _, count = arg.partition("-")
    count, site = int(count or 5), Site()
    ground("a", large=True)
    name = "Google Chrome"
    if which == "firefox":
        name = "Firefox"
        shutil.rmtree("/home/dxb/firefox-profile", ignore_errors=True)
        Path("/home/dxb/firefox-profile").mkdir()
        Path("/home/dxb/firefox-profile/user.js").write_text(
            'user_pref("browser.aboutwelcome.enabled", false);user_pref("datareporting.policy.dataSubmissionPolicyBypassNotification", true);'
            'user_pref("browser.startup.homepage_override.mstone", "ignore");user_pref("termsofuse.acceptedVersion", 999);user_pref("browser.preonboarding.enabled", false);')
        start(FIREFOX, "--profile", "/home/dxb/firefox-profile", "--no-remote", "--new-window", f"file://{HERE}/sayfa.html#still", wait=8, MOZ_ENABLE_WAYLAND="1")
    else:
        chrome(*(["--guest", "--profile-directory=Guest Profile"] if which == "guest" else []), f"file://{HERE}/sayfa.html#still", wait=6)
    say("browser:", front())
    middle = look().area
    batches = [[f"click {at((middle[0] + middle[2]) // 2, middle[3] - 60)}"]]
    wanted = [f"/oyun/kurabiye-{n:02}/index.html?dil=tr&sayfa={n}" for n in range(count)]
    for n, path in enumerate(wanted):
        batches.append([f"press ctrl+{'l' if n % 2 else 't'}", f'type "http://127.0.0.1:{site.PORT}{path}"', "press return"])
    scripted(f"bar-{arg}", batches, last=40 + 9 * count, think=1.5)
    got = [path for path in site.asked if "favicon" not in path]
    say("ARRIVED", sum(path in got for path in wanted), "of", count, "others:", [path for path in got if path not in wanted][:6], "title", look().title)
    site.close()
    spied(("letters that do not count", "the seat is lost"))


def plain(arg):
    """The same story in the plain editor, which tells its text."""
    count = int(arg or 5)
    ground("a", large=True)
    batches = [['open "Text Editor"']]
    for n in range(count):
        batches += [["press ctrl+n"], [f'type "{told(LONG)}"']]
    scripted(f"plain-{count}", batches, sentence=STORY, last=60 + 14 * count, think=1.5)
    right = 0
    for n in range(count):
        got = written()
        right += got.strip() == LONG.strip()
        if got.strip() != LONG.strip():
            say("ANOTHER TEXT", len(got), repr(got[:80]))
        key(0xFFE3, 0xFF55)     # the tab before
        time.sleep(.5)
    say("WHOLE", right, "of", count)


TABLE = {"bar": bar, "plain": plain, "long": long, "form": form, "send": send, "address": address, "yes": yes, "letters": letters, "first": first_text, "large": large_change, "dialog": behind_a_dialog,
         "his2": his2, "his3": his3, "his5": his5, "nothing": nothing_there,
         "greeting": scene("greeting", GREETING), "game1": scene("game1", GAME1), "game2": scene("game2", GAME2), "story": scene("story", STORY), "video": scene("video", VIDEO),
         "weather": scene("weather", WEATHER), "news": scene("news", NEWS)}

if __name__ == "__main__":
    scene_loop(TABLE)
