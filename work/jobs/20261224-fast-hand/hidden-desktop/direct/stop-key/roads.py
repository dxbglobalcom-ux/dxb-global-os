"""Which roads see his key whatever the hand holds? No brain, no box; every combination counts by itself in a file.
roads.py <key> : e.g. Pause, or <Control><Alt>j"""
from bench import *
import itertools
KEY = sys.argv[1]
HELD = {"<Shift>": 0xFFE1, "<Mod5>": 0xFE03, "<Control>": 0xFFE3, "<Alt>": 0xFFE9, "<Super>": 0xFFEB}
C = Path("/tmp/fh13/pressed.txt")
PATH = "/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/v{}/"


def variants():
    own = set(re.findall("<[^>]+>", KEY)); bare = KEY.rsplit(">", 1)[-1]
    free = [m for m in HELD if m not in own]
    for n in range(len(free) + 1):
        for some in itertools.combinations(free, n):
            yield "".join(sorted(own)) + "".join(some) + bare


def bind_all(which):
    paths = [PATH.format(n) for n in range(len(which))]
    for p, b in zip(paths, which):
        for n, v in (("name", "probe"), ("binding", b), ("command", f"/tmp/fh13/t/countb.sh '{b}'")):
            gset(f"{KEYS}.custom-keybinding:{p}", n, v)
    gset(KEYS, "custom-keybindings", str(paths))
    time.sleep(2)


def pressed():
    return C.read_text().split()


def his(down=.06):
    ks = {"<Control>": 0xFFE3, "<Alt>": 0xFFE9}
    mods = [ks[m] for m in re.findall("<[^>]+>", KEY)]; bare = KEY.rsplit(">", 1)[-1]
    sym = {"Pause": 0xFF13, "Menu": 0xFF67, "Scroll_Lock": 0xFF14}.get(bare) or (0xFFBD + int(bare[1:]) if bare[0] == "F" and bare[1:] else ord(bare))
    for m in mods: keep._ks(m, True); time.sleep(.05)
    keep._ks(sym, True); time.sleep(down); keep._ks(sym, False); time.sleep(.03)
    for m in reversed(mods): keep._ks(m, False)


def probe():
    which = list(variants()); say(len(which), "combinations bound"); bind_all(which)
    say("taken:", gsettings_get("custom-keybindings")[:80])
    hand = core.Operator()
    start("gnome-text-editor", "--new-window", wait=3)
    for layout in ("us", "tr"):
        gset("org.gnome.desktop.input-sources", "sources", f"[('xkb','{layout}')]")
        time.sleep(1.5)
        for label, syms in (("nothing", ()), ("u", (ord("u"),)), ("U", (ord("U"),)), ("@", (ord("@"),)), ("€", (0x20ac,)),
                            ("ctrl+v", (0xFFE3, ord("v"))), ("shift", (0xFFE1,)), ("ctrl", (0xFFE3,)), ("alt", (0xFFE9,)), ("rightalt", (0xFFEA,)),
                            ("rightshift", (0xFFE2,)), ("rightctrl", (0xFFE4,)),
                            ("super", (0xFFEB,)), ("ctrl+shift", (0xFFE3, 0xFFE1)), ("ctrl+U", (0xFFE3, ord("U"))), ("shift+@", (0xFFE1, ord("@")))):
            C.write_text(""); told = []
            for _ in range(4):
                before = len(pressed())
                for s in syms: hand._ks(s, True)
                time.sleep(.02); his(); time.sleep(.02)
                for s in reversed(syms): hand._ks(s, False)
                time.sleep(.45); told.append(pressed()[before:])
            say(f"{layout} held {label:10}:", [len(t) for t in told], sorted({b for t in told for b in t}))
    if len(sys.argv) > 2: places(hand)
    for label, act in (("held down for 1.5 s", lambda: his(1.5)),):
        C.write_text(""); act(); time.sleep(.6); say(label, "->", len(pressed()), "commands")
    # Caps Lock on
    keep._ks(0xFFE5, True); keep._ks(0xFFE5, False); time.sleep(.2)
    C.write_text(""); his(); time.sleep(.6); say("caps lock on ->", len(pressed()))
    keep._ks(0xFFE5, True); keep._ks(0xFFE5, False)
    hand.stop(); dc.end_browsers()


def places(hand):
    """Where the desktop itself is at work: its menus, its overview, a drag."""
    def count(label, before, after):
        told = []
        for _ in range(3):
            before(); time.sleep(.6); shot("place-" + label.replace(" ", "-")); C.write_text(""); his(); time.sleep(.5); told.append(len(pressed())); after(); time.sleep(.6)
        say(f"with {label:34}:", told)
    def combo(*syms):
        for x in syms: hand._ks(x, True); time.sleep(.04)
        for x in reversed(syms): hand._ks(x, False); time.sleep(.04)
    esc = lambda: (combo(ESC), time.sleep(.3), combo(ESC))
    count("the overview", lambda: combo(SUPER), esc)
    count("the overview and a search in it", lambda: (combo(SUPER), time.sleep(.8), combo(ord("c"))), lambda: (esc(), esc()))
    count("the quick settings open", lambda: combo(SUPER, ord("s")), esc)
    count("the calendar open", lambda: combo(SUPER, ord("v")), esc)
    count("the window menu open", lambda: combo(0xFFE9, 0x20), esc)
    count("the run dialog open", lambda: combo(0xFFE9, 0xFFBF), esc)
    def alt_tab(): hand._ks(0xFFE9, True); time.sleep(.05); combo(0xFF09)
    count("alt held, the window switcher up", alt_tab, lambda: (combo(ESC), hand._ks(0xFFE9, False)))
    n = Path(H, "dxb-bench"); n.mkdir(exist_ok=True); (n / "a.txt").write_text("x")
    start("nautilus", "--new-window", str(n), wait=3); combo(SUPER, 0xFF52); time.sleep(1)
    look = cam.eye.look(); left, top, right, bottom = look.area; say("in front", look.program, look.area)
    x, y = (left + right) // 2 + 100, (top + bottom) // 2 + 200
    count("a menu of Files open", lambda: (hand.move(x, y), time.sleep(.1), hand.button("right", True), hand.button("right", False)), esc)
    def drag():
        hand.move(x, y); time.sleep(.1); hand.button("left", True)
        for i in range(12): hand.move(x - 25 * i, y - 25 * i); time.sleep(.02)
    count("a button held and moved", drag, lambda: (hand.button("left", False), esc()))
    def title():
        hand.move((left + right) // 2, top + 15); time.sleep(.1); hand.button("left", True)
        for i in range(12): hand.move((left + right) // 2 + 10 * i, top + 15 + 20 * i); time.sleep(.02)
    count("a window dragged by its title", title, lambda: (hand.button("left", False), esc()))


def gsettings_get(n):
    return subprocess.run(["gsettings", "get", KEYS, n], capture_output=True, text=True).stdout.strip()


scene(probe)
