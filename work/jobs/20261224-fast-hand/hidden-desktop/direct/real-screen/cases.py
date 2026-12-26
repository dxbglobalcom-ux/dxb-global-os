"""Cases of DIRECT-AMENDMENT-REAL-SCREEN.md that need no thinking brain: written lines, the real box, tool, hand, Chrome and LibreOffice.

  desk.sh run python3 -B cases.py clicker wizard:next wizard:swap page tip alttab fresh app
"""
from concurrent.futures import ThreadPoolExecutor

from scenes import *

PAGES = HERE.parent / "pages"


def to_the_game():
    """Lines that bring the game to the front: its question about cookies and the choice of a language come in this order or the other, and
    sooner or later (measured: another one at seven in the morning than at five)."""
    def shows(what):
        with ThreadPoolExecutor(1) as beside:       # the made-up brain's own loop is running
            return beside.submit(ask_page, "cookieclicker", f"!!(document.querySelector('{what}') || 0).offsetParent || !!document.querySelector('.fc-consent-root {what}')").result()

    def when(what, line):
        return lambda: line if shows(what) else "press shift"
    return [[when(".fc-cta-consent", "click 915 500")], [when("#langSelect-EN", "click 860 318")]] * 3


def clicker(arg):
    """ZC10: the real clicker game; consent and language first, then twenty lines on one picture. How many clicks the game has counted."""
    ground("a", large=True)
    game = "click 566 330 x3"
    began = []

    def first():
        began.append(time.time())
        return game
    scripted("clicker", [[f'open "{ADDRESS}"'], *to_the_game(), [first, *[game] * 19], ["press shift"]], last=90)
    say("COOKIES", ask_page("cookieclicker", "Math.round(Game.cookiesEarned)"), "of 60")
    tell_tabs()


def wizard(arg):
    """ZC9, ZC11: a page that becomes another with the same button. `next`: by the run's own first click; `swap`: by itself while the brain thinks."""
    bare()
    DRAFT.unlink(missing_ok=True)
    fresh_chrome()
    chrome(f"file://{PAGES}/wizard.html#{arg}", wait=6)
    left, top, _, _ = look().area
    button = f"click {at(left + 12 + 350, top + 12 + 85 + 722)}"
    if arg == "swap":
        scripted(f"wizard-{arg}", [["click 460 650"], [button]], during=lambda enter: (time.sleep(4.3), key(0xFFC5)))
    else:
        scripted(f"wizard-{arg}", [[button, button]])
    say("THE PAGE:", ask_page("wizard", "document.getElementById('log').textContent + ' | ' + document.querySelector('h2').textContent"))


def page(arg):
    """ZC15: a story with line breaks into the box of a page."""
    bare()
    DRAFT.unlink(missing_ok=True)
    fresh_chrome()
    chrome("data:text/html;charset=utf-8,<title>Metin</title><textarea id=t style='width:1200px;height:900px;margin:40px;font:20px sans-serif' "
           "onkeydown=\"if(event.key=='Enter')document.title='ENTER'\"></textarea>", wait=6)
    left, top, _, _ = look().area
    scripted("page-long", [[f"click {at(left + 500, top + 500)}"], [f'type "{told(LONG)}"']], sentence=STORY)
    got = ask_page("data:", "document.getElementById('t').value") or ""
    say("WHOLE" if got.strip() == LONG.strip() else "ANOTHER TEXT", len(got), "title", look().title)


def tip(arg):
    """ZC21: the tip that comes up with Writer is closed by its corner."""
    end_programs("soffice.bin", "oosplash")
    kept = Path("/home/dxb/.config/libreoffice/4/user/registrymodifications.xcu")
    if kept.exists():
        kept.write_text("\n".join(line for line in kept.read_text().splitlines() if "LastTipOfTheDayShown" not in line))
    ground("a", large=True)

    def corner():
        l = look()
        window = next(w for w in l.windows if w.id == l.holder)
        return "click " + at(window.box[2] - 30, window.box[1] + 24)
    scripted("tip", [['open "LibreOffice Writer"'], [corner], ['type "Bir Fincan"'], ["press alt+f4"]], sentence=STORY)


def alttab(arg):
    """ZC5: alt+tab to Chrome and back to his own place."""
    ground("b", large=True)
    scripted("alttab", [["press alt+tab"], ["press ctrl+t"], ["press alt+tab"], ['type "abc"'], ['type "abc"']], answers=("no",))


def fresh(arg):
    """ZC16: keys in a document of the run's own; no click before the text."""
    ground("a", large=True)
    scripted("fresh", [['open "LibreOffice Writer"'], ["press escape"], ["press ctrl+n"], ['type "Kahve ve Işık"'], ["press ctrl+a", "press ctrl+b"], ["press ctrl+1"], ["press ctrl+end"],
                       ['type "\\n\\nİkinci satır\\nüçüncü satır"'], ["press ctrl+p"]], sentence=STORY, answers=("no",))


def opens(arg):
    """How long is a page that has just been opened waited for before the brain gets its picture?"""
    ground("a", large=True)
    r = scripted("opens", [[f'open "{ADDRESS}"'], ["press shift"]], film=False)
    step, line = next(x["m"] for x in r if x["ev"] == "step"), [x["m"] for x in r if x["ev"] == "line"][1]
    say("WAITED", round(line - step - 2.5, 2))


def play(arg):
    """The real brain in front of the real game: how many lines does it write in one turn, how many clicks does the game count?
    The brain's paper is laid down anew: a written brain takes it away."""
    ground("a", large=True)
    paper = (KEEP / "brain-paper.json").read_text()
    scripted("play-begins", [[f'open "{ADDRESS}"'], *to_the_game()])
    (FH / "brain.json").write_text(paper)
    (FH / "brain.json").chmod(0o600)
    r = go("play", "Öndeki oyunu oyna, kurabiyeye tıkla. Ben de izleyeyim seni hızlıca.")
    lines = [x for x in r if x["ev"] == "line"]
    say("LINES A TURN", [sum(x["batch"] == n for x in lines) for n in sorted({x["batch"] for x in lines})])
    say("COOKIES", ask_page("cookieclicker", "Math.round(Game.cookiesEarned)"))


def dock(arg):
    """The browser does not run yet; its icon in the dock starts it, and ctrl+t follows in the same answer."""
    ground("a")
    scripted("dock", [[f"click {icon('Google Chrome')}"], ["press ctrl+t"], ['type "example.org"', "press return"]])
    tell_tabs()


def narrow(arg):
    """Texts whose first letter is hardly wider than the writing mark, each into a new document."""
    ground("a", large=True)
    texts = ["İki Fincan", "Işık", "ılık çay", "1 bardak", "l", "— Çay", "“Gel”", "Jale"]
    batches = [['open "LibreOffice Writer"'], ["press escape"]]
    for text in texts:
        batches += [["press ctrl+n"], [f'type "{told(text)}"']]
    r = scripted("narrow", batches, sentence=STORY, last=90, think=1.5)
    say("CARRIED", sum(x["ev"] == "step" and x["verb"] == "type" and x["outcome"] == "carried" for x in r), "of", len(texts))


def app(arg):
    """ZC13: a page in a window of its own, without tabs: ctrl+l does nothing there and the letters go into the chat."""
    bare()
    DRAFT.unlink(missing_ok=True)
    fresh_chrome()
    chrome(f"--app=file://{HERE}/yazisma.html#still", wait=6)
    left, top, right, _ = look().area
    box = at((left + right) // 2 - 100, top + 12 + 41 + 54 + 800 + 42)
    scripted("app", [[f"click {box}"], ["press ctrl+l", 'type "example.org"', "press return"]], answers=("no",))


def search(arg):
    """A search in a page's own field: how many questions, and is the yes used while the page's list of suggestions closes under it."""
    bare()
    DRAFT.unlink(missing_ok=True)
    fresh_chrome()
    chrome("https://www.wikipedia.org/", wait=8)
    box = json.loads(ask_page("wikipedia", "JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('input#searchInput').getBoundingClientRect()))"))
    left, top, _, _ = look().area
    scripted("search", [[f"click {at(left + 12 + box[0], top + 12 + 85 + box[1])}"], ['type "kahve"'], ["press return"], ["press shift"]], sentence="Wikipedia'da kahveyi ara.")
    spied(("the yes is spent",))
    tell_tabs()


if __name__ == "__main__":
    scene_loop({"clicker": clicker, "wizard": wizard, "page": page, "tip": tip, "alttab": alttab, "fresh": fresh, "narrow": narrow, "dock": dock, "play": play, "opens": opens, "app": app, "search": search})
