"""What the fixes after the audit rest on, measured on the hidden desktop: prints one line per check.

  inside.sh <base> python3 -B checks.py [name ...]      about four minutes in all
"""
import os
import shutil
import subprocess
import sys
import threading
import time

from rehearse import CTRL, ESC, H, SHIFT, SUPER, TOOL, Desktop, Reader, click, core, go, key, outcomes, quiet_desktop, start
from clipboard import Clipboard
from hand import seconds
from lines import parse

FILE, FOLDER = (1725, 580), (1555, 585)     # where Files shows them when dxb-bench holds these two
SCREEN = (3440, 1440)
B = H + "/dxb-bench"
HERE = os.path.dirname(os.path.abspath(__file__))
SMALL_WINDOW = os.path.join(HERE, "small-window.py")
results = []


def report(ok, text):
    results.append(ok)
    print("ok    " if ok else "NOT OK", text, flush=True)


def files():
    """Files with one folder and one file; gives what lies in the folder now."""
    quiet_desktop()
    shutil.rmtree(B, ignore_errors=True)
    os.makedirs(B + "/hedef")
    with open(B + "/sil-beni.txt", "w") as file:
        file.write("x")
    start("nautilus", "--new-window", B)
    return lambda: sorted(os.path.relpath(os.path.join(at, name), B)
                          for at, folders, names in os.walk(B) for name in folders + names)


def editor(name):
    """The text editor on a new file; gives what stands in it now."""
    quiet_desktop()
    path = f"{H}/{name}-{time.time():.0f}.txt"
    open(path, "w").close()
    start("gnome-text-editor", "--standalone", path)
    click(1700, 800)

    def text():
        key(CTRL, ord("s"))
        time.sleep(.8)
        with open(path) as file:
            return file.read().removesuffix("\n")
    return text


class Peek:
    """Somebody else's look at the clipboard."""
    def __enter__(self):
        self._operator = core.Operator(screencast=False)
        self.clipboard = Clipboard(self._operator)
        time.sleep(.3)
        return self.clipboard

    def __exit__(self, *_):
        self.clipboard._ours = {}
        self.clipboard.close()
        self._operator.stop()


def on_the_clipboard():
    """`(contents, types)`. Files makes up a new key in its two portal types at every reading."""
    with Peek() as clipboard:
        contents = clipboard.save()
    return {kind: data for kind, data in contents.items() if "portal" not in kind}, set(contents)


def fresh_picture():
    quiet_desktop()
    with Desktop(Reader(H)) as desktop:
        time.sleep(3)
        old = time.monotonic() - desktop.eye.look().t
        waits = []
        for _ in range(12):
            asked = time.monotonic()
            desktop.eye.restart()
            while desktop.eye.look().t < asked:
                time.sleep(.002)
            waits.append(time.monotonic() - asked)
            time.sleep(.3)
    report(old > 2 and max(waits) < .5,
           f"a still screen sends nothing (its picture is {old:.1f} s old); asked, a fresh one comes after "
           f"{sorted(waits)[6]:.3f} s (longest {max(waits):.3f})")


def typing():
    line = ("Bugun hava cok guzel, yolda yuruyoruz. " * 6)[:100].strip()
    text, wanted = editor("letters"), f"{line}\n{line}"
    said = f'type "{line}\\n{line}"'
    rows = go("letters", "yaz", [[said]], approve=("return",), show=False)
    took = next(row["m"] for row in rows if row["ev"] == "step") - rows[0]["m"] - rows[-1]["first_input_s"]
    report(outcomes(rows) == ["carried"] and text() == wanted,
           f"{len(wanted)} letters typed one by one do not trip the picture rule; {took:.1f} s "
           f"(the client reckons with {seconds(parse(said)):.1f})")


def many_lines():
    for count in (8, 12):
        text = editor(f"lines{count}")
        rows = go(f"lines{count}", "yaz", [['type "' + r"\n".join(["satir burada duruyor"] * count) + '"']],
                  approve=("return",), show=False)
        print("      ", f"{count} short lines in one text: {outcomes(rows)}, {len(text().splitlines())} lines arrived")


def dialog():
    line = ("Bugun hava cok guzel, yolda yuruyoruz. " * 6)[:100].strip()
    text = editor("dialog")

    def later(*_):
        threading.Timer(3, start, (sys.executable, SMALL_WINDOW, "400", "160"), {"wait": 0}).start()
    rows = go("dialog", "yaz", [[f'type "{line}\\n{line}"']], approve=("return",), during=later, show=False)
    why = [row["why"] for row in rows if row["ev"] == "scene"]
    subprocess.run(["pkill", "-f", "small-window.py"])
    time.sleep(1)
    click(1700, 800)
    arrived = text()
    report(outcomes(rows) == ["refused"] and 0 < len(arrived) < 100 and line.startswith(arrived),
           f"a small window that opens in the middle stops the text ({why}); {len(arrived)} letters had arrived")


def search():
    quiet_desktop()
    key(SUPER)
    time.sleep(1.2)
    with Desktop(Reader(H)) as desktop:
        time.sleep(.3)
        report(desktop.eye.look().searching is True, "the tree says that the overview's search holds the keyboard")
        for typed, program in (("calc", True), ("files", True), ("777*3", False), ("wifi", False), ("log out", False),
                               ("zzqqx", False)):
            for letter in typed:
                key(ord(letter))
            found = desktop.search()
            time.sleep(1.5)
            again = desktop.search()
            # The first result may still change after this moment; the client looks again right before Return.
            report(found.program is again.program is program,
                   f"search {typed!r}: {found}" + ("" if again == found else f", 1.5 s later {again.names}"))
            key(ESC)
            time.sleep(.5)
        click(3420, 14)
        time.sleep(.5)
        look = desktop.eye.look()
        report(look.overview and look.searching is False, "with the system menu open over the overview it does not")
        key(ESC)
        time.sleep(.5)
    key(SUPER)
    time.sleep(1)


def open_program():
    quiet_desktop()
    rows = go("open", "hesap makinesini aç", [['open "Calculator"']], show=False)
    report(outcomes(rows) == ["carried"] and rows[-1]["questions"] == 0, 'open "Calculator" starts it unasked')
    quiet_desktop()
    rows = go("wrong", "wifi aç", [['open "wifi"']], answers=(False,), show=False)
    report(rows[-1]["outcome"] == "no" and rows[-1]["questions"] == 1, 'open "wifi" (a setting) is asked first')
    key(ESC)
    key(ESC)


def cancelled_drag():
    inside = files()
    with Desktop(Reader(H)) as desktop:
        desktop.hand.carry(parse(f"drag {FILE[0]} {FILE[1]} {FOLDER[0]} {FOLDER[1]}"), SCREEN)
        time.sleep(1.2)
    report(inside() == ["hedef", "hedef/sil-beni.txt"], "the control: the same drag, not cancelled, moves the file")
    for held_s, checks, where in ((0, 12, "on the way"), (0, 27, "over the folder"),
                                  (2, 27, "over the folder, after two seconds there")):
        inside = files()
        with Desktop(Reader(H)) as desktop:
            asked = []
            desktop.hand.carry(parse(f"drag {FILE[0]} {FILE[1]} {FOLDER[0]} {FOLDER[1]}"), SCREEN,
                               lambda: asked.append(1) or len(asked) <= checks)
            time.sleep(held_s)
            if held_s:
                desktop.eye.look().picture.save(H + "/opened-folder.png")
            desktop.hand.release_all()
            time.sleep(1.2)
        report(inside() == ["hedef", "sil-beni.txt"], f"a drag cancelled {where} leaves the file where it was")
    inside = files()
    rows = go("stopdrag", "taşı", [[f"drag {FILE[0] // 2} {FILE[1] // 2} {FOLDER[0] // 2} {FOLDER[1] // 2}"]],
              during=lambda _, run: threading.Timer(2.1, run.stop).start(), show=False)     # 2.0 to 2.2 s: the button is down
    time.sleep(1)
    report(rows[-1]["outcome"] == "stopped" and inside() == ["hedef", "sil-beni.txt"],
           "a stop in the middle of a drag, through the whole client, moves nothing "
           f"({[row['names'] for row in rows if row['ev'] == 'released']} let go)")


def clipboard():
    files()
    click(*FILE)
    key(CTRL, ord("c"))
    time.sleep(.7)
    before = on_the_clipboard()
    report("text/uri-list" in before[1], "the control: a copied file is on the clipboard")
    with Desktop(Reader(H)) as desktop:
        desktop.hand.carry(parse("press f2"), SCREEN)
        time.sleep(.6)
        desktop.hand.carry(parse('type "çok ğüşiöç"'), SCREEN)
        time.sleep(.3)
        report(on_the_clipboard() == before, "his clipboard is back after a pasted text")
    time.sleep(1)
    key(ESC)
    report(len(before[1]) > 1 and on_the_clipboard() == before,
           f"and still there after the session was closed, in all its types: {sorted(before[1])}")
    with Peek() as other:
        other.put_text("yeni")
        time.sleep(1)
        keepers = subprocess.run(["pgrep", "-f", "^[^ ]*python3 .*fast-hand/clipboard.py"], capture_output=True, text=True)
        report(not keepers.stdout, "the keeper ends when somebody copies something else")
        other.restore({"text/plain;charset=utf-8": b"bir", "text/html": b"<b>bir</b>"})
        with Desktop(Reader(H)) as desktop:
            time.sleep(.3)
            desktop.hand.carry(parse('type "ç"'), SCREEN)
        report(on_the_clipboard()[0] == {"text/plain;charset=utf-8": b"bir", "text/html": b"<b>bir</b>"},
               "the same for a text with its formatted twin")


def meanwhile():
    """Somebody copies something between our text and its ctrl+v's end: that stays, at once and after the session."""
    files()
    asked = []
    with Peek() as other:
        other.put_text("önce")
        with Desktop(Reader(H)) as desktop:
            time.sleep(.3)

            def go_on():
                asked.append(1)
                if len(asked) == 3:     # before the clipboard, before ctrl, before v
                    other.put_text("sonra")
                    time.sleep(.3)
                return True
            desktop.hand.carry(parse('type "ç"'), SCREEN, go_on)
        time.sleep(.5)
        report(on_the_clipboard()[0].get("text/plain;charset=utf-8") == "sonra".encode(), "what is copied while we paste stays on the clipboard")


def crash():
    """A run that is killed in the middle of a pasted text: what was copied before comes back."""
    before = {"text/plain;charset=utf-8": b"bir", "text/html": b"<b>bir</b>"}
    with Peek() as other:
        other.restore(before)
        time.sleep(.5)
        with subprocess.Popen([sys.executable, "-B", "-c", CRASH, TOOL, H]) as run:
            pass
        time.sleep(1.5)
        report(run.returncode == -9 and on_the_clipboard()[0] == before, f"killed in a paste ({run.returncode}), then on the clipboard: {on_the_clipboard()[0]}")
        other.put_text("yeni")
        time.sleep(1)
        keepers = subprocess.run(["pgrep", "-f", "^[^ ]*python3 .*fast-hand/clipboard.py"], capture_output=True, text=True)
        report(not keepers.stdout, "the keeper ends when somebody copies something else")


CRASH = """
import os, signal, sys, time
sys.path.insert(0, sys.argv[1])
from desktop import Desktop
from lines import parse
from names import Reader
with Desktop(Reader(sys.argv[2])) as desktop:
    time.sleep(.3)
    put = desktop.hand.clipboard.put_text
    desktop.hand.clipboard.put_text = lambda text: (put(text), time.sleep(.2), os.kill(os.getpid(), signal.SIGKILL))
    desktop.hand.carry(parse('type "çok"'), (3440, 1440))
"""


def place():
    """A form with rows 34 pixels apart, filled in one batch; a button that turns dark under the pointer."""
    quiet_desktop()
    start("google-chrome", "--ozone-platform=wayland", f"--user-data-dir={H}/chrome", "--no-first-run",
          "--no-default-browser-check", "--disable-gpu", "--password-store=basic", "--start-maximized",
          f"file://{HERE}/form.html", wait=6)
    rows = go("form", "formu doldur",
              [["click 90 102", 'type "Ayşe"', "click 90 119", 'type "Yilmaz"', "click 90 136", 'type "İstanbul"',
                "click 90 153", 'type "Turkiye"', "move 109 178", "click 109 178"]], show=False)
    report(outcomes(rows) == ["carried"] * 10, f"ten lines of one batch pass the place check in {rows[-1]['done_s']} s; "
                                               f"the filled form: {H}/form.png")
    rows = go("address", "adres yaz", [["press ctrl+l", "wait 500"], ['type "wikipedia.org/wiki/Istanbul"'],
                                       *[['type "pedia.org/wiki/Istanbul"']] * 3], show=False)
    print("      ", "an address typed letter by letter under Chrome's list of suggestions:", outcomes(rows))


def closing_releases():
    text = editor("held")
    other = core.Operator()
    time.sleep(.3)
    other._ks(SHIFT, True)
    time.sleep(.1)
    key(ord("x"))
    other.stop()
    time.sleep(.4)
    key(ord("y"))
    report(text() == "Xy", "a key held by a session comes up when the session is closed")


CHECKS = (fresh_picture, typing, many_lines, dialog, search, open_program, cancelled_drag, clipboard, meanwhile, crash, place, closing_releases)

if __name__ == "__main__":
    for check in CHECKS:
        if len(sys.argv) == 1 or check.__name__ in sys.argv[1:]:
            print(f"-- {check.__name__}", flush=True)
            check()
    quiet_desktop()
    print(f"{sum(results)} of {len(results)} ok")
