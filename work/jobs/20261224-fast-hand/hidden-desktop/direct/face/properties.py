"""What the face's windows are and do, one line each: properties.py <grounds folder> [n runs of the box]"""
import statistics
import sys
from types import SimpleNamespace as Line

from stage import *  # noqa: F403
from face import Face
from windows import Windows

grounds, runs = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 12
op, loop = keyboard(), Loop()
back = Ground(f"{grounds}/editor.png", "/tmp/fh5/ground.log")
face = Face(stop_key="F9", deliver=loop.deliver)
face.idle()


def tap(name):
    sym = core.NAMED.get(name) or ord(name)
    op._ks(sym, True)
    time.sleep(0.012)
    op._ks(sym, False)
    time.sleep(0.013)


def ask():
    return face.ask(lambda text, choice: loop.note("text", text, choice), lambda down: loop.note("speak", down), lambda: loop.note("close"))


def question(text="teklif.pdf masaüstünde zaten var. Üzerine yazılsın mı?", seconds=15):
    face.question(text, seconds, lambda yes: loop.note("answer", yes))


def gone():
    face.gone(lambda there: loop.note("gone", there))
    return loop.run(2, "gone")


def tree():
    said = subprocess.run(["xwininfo", "-root", "-tree"], capture_output=True, text=True).stdout
    return [line.split()[0] for line in said.splitlines() if '"dxb-fast-hand"' in line]


def window(what):
    """The X server's own words about the one of our windows that is mapped."""
    for xid in tree():
        said = subprocess.run(["xwininfo", "-all", "-shape", "-id", xid], capture_output=True, text=True).stdout
        if "IsViewable" in said:
            wanted = ("Width", "Height", "Depth", "Override Redirect", "Absolute upper-left X", "Absolute upper-left Y", "input shape", "No input", "bounding")
            print(f"{what}:", "; ".join(" ".join(line.split()) for line in said.splitlines() if any(w in line for w in wanted)))
            print("   ", subprocess.run(["xprop", "-id", xid, "WM_CLASS", "_NET_WM_STATE", "_NET_WM_WINDOW_TYPE"], capture_output=True, text=True).stdout.replace("\n", "; "))


def through(x, y, width, height):
    """Clicks at the window's place that reach the window beneath."""
    reached = 0
    points = [(x + width * i / 6, y + height * j / 4) for i in range(1, 6) for j in range(1, 4)]
    for px, py in points:
        t = time.monotonic()
        op.move(px, py)
        time.sleep(0.08)
        op.click()
        time.sleep(0.12)
        reached += any(what[1] == "click" for what in back.heard(t))
    return f"{reached} of {len(points)}"


front = Windows(op.bus)
front.known.wait(5)
print("front by the tool's own list, before:", front.now[0][0])

op.move(600, 900)
op.click()      # the first click on this desktop goes to nobody

# the sign
t = time.monotonic()
face.working(3)
loop.run(1.5)
window("sign")
print("   front:", front.now[0][0], "| focus events beneath:", [e for e in back.heard(t) if e[1] == "active"] or "none")
print("   clicks through, below the bar (y 33 to 60):", through(3040, 30, 260, 34))
t = time.monotonic()
for _ in range(5):
    tap("h")
time.sleep(0.2)
print("   keys that reach the window beneath with the sign up:", sum(e[1] == "key" for e in back.heard(t)), "of 5")
face.idle()
loop.run(0.6)

# the closing line
t = time.monotonic()
face.closing(Line(text="Altı oyun açıldı · 14 sn", good=True))
loop.run(1.2)
window("closing line")
print("   front:", front.now[0][0], "| clicks through:", through(3100, 1340, 300, 66), "| focus events beneath:", [e for e in back.heard(t) if e[1] == "active"] or "none")
loop.run(5)
print("   still mapped after 6 s and its way out:", bool([x for x in tree() if "IsViewable" in subprocess.run(["xwininfo", "-id", x], capture_output=True, text=True).stdout]))

# the box: from "show" to the first letter, and the keyboard's way back
first, returned, whole = [], [], 0
for n in range(runs):
    for _ in range(3):      # he types in his own window until the moment he asks
        tap("x")
    op.move(400 + 90 * n, 900)
    op.click()
    time.sleep(0.4)
    t, sent = time.monotonic(), []
    ask()
    while time.monotonic() - t < 0.7:
        sent.append(time.monotonic())
        tap("abcdefghijklmnopqrstuvwxyz"[len(sent) % 26 - 1])
    if n == 0:
        window("box")
        print("   front:", front.now[0][0])
    t2 = time.monotonic()
    op.key("return" if n % 2 else "escape", hold=0.005)
    said = loop.run(2, "text" if n % 2 else "close")
    face.gone(lambda there: loop.note("gone", there))
    while not (came := [e for e in back.heard(t2) if e[1:] == ("key", "b")]) and time.monotonic() - t2 < 3:
        tap("b")
    told = loop.run(1.5, "gone") or next((e for e in reversed(loop.log) if e[1] == "gone"), None)
    letters = "abcdefghijklmnopqrstuvwxyz" * 4
    if n % 2 and said:
        lost = "".join(letters[:len(sent)]).index(said[2][:6])
        first.append(sent[lost] - t)
        whole += said[2] in letters
    returned.append(came[0][0] - t2 if came else None)
    if not said or not told or not told[2]:
        print("   run", n, "said", said, "gone", told)
    loop.run(0.3)
print(f"box, 'show' to the first letter in the field (s): median {statistics.median(first):.2f}, longest {max(first):.2f}, runs {len(first)}; no letter lost or doubled after it in {whole}")
print(f"box, Enter or Escape to the first key in the window from before (s): median {statistics.median(returned):.2f}, longest {max(returned):.2f}")

# the question
question()
loop.run(1.5)
window("question")
print("   Enter at 1.5 s without touching anything:", tap("return") or loop.run(1, "answer"), gone())
question()
loop.run(0.3)
tap("return")
tap("e")
op.move(1900, 772)
loop.run(0.15)
op.click()
print("   Enter, E at 0.3 s and a click on Evet at 0.5 s:", loop.run(1.2, "answer"))
for letter in "hemen":
    tap(letter)
    time.sleep(0.09)
print("   'hemen' typed into it:", loop.run(1, "answer"))
time.sleep(0.5)
tap("e")
print("   E alone:", (loop.run(1, "answer") or ("", "", None))[2], gone())
question()
loop.run(1.4)
tap("right")
tap("return")
print("   arrow and Enter:", (loop.run(1, "answer") or ("", "", None))[2], "(quiet rule: Enter came out of a silence)", gone())
question()
loop.run(1.4)
tap("escape")
print("   Escape:", (loop.run(1, "answer") or ("", "", None))[2], gone())

# the ways the box ends without him
ask()
loop.run(0.6)
print("gone() with the box open:", gone())
print("gone() with nothing open:", gone())
ask()
loop.run(0.6)
op._ks(core.NAMED["f8"], True)
print("F8 down:", loop.run(1, "speak"))
op._ks(core.NAMED["f8"], False)
print("F8 up:", loop.run(1, "speak"), gone())

front.close()
face.close()
back.close()
op.stop()
