"""What `way.py` does not walk through: edges.py <grounds folder> [cold | letters | nox ...]

cold: key to box when the process of the windows is not there yet. letters: he types on while the box comes, thirty times: which
letters reach it, and whether it has the keyboard each time. nox: the same face without an X server."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "face"))
from stage import *  # noqa: F403
from face import Face, SOCKET
from facewindows import end
import telling

grounds, scenes = Path(sys.argv[1]), sys.argv[2:] or ["cold", "letters", "nox"]
op, loop = keyboard(), Loop()
desktop = take_the_desktop(loop)
back = Ground(grounds / "wallpaper.png", BASE / "ground.log")
op.move(600, 900)
op.click()


def ask(face):
    return face.ask(lambda text: loop.note("text", text), lambda down: loop.note("speak", down), lambda: loop.note("close"))


def gone(face):
    face.gone(lambda there: loop.note("gone", there))
    return (loop.run(2, "gone") or [0, 0, None])[2]


def stop_windows():
    end()
    time.sleep(0.5)


def cold():
    for _ in range(3):
        stop_windows()
        face, t = Face(deliver=loop.deliver), time.monotonic()
        ask(face)
        while back.heard(t) == [] or back.heard(t)[-1][1:] != ("active", "False"):
            time.sleep(0.005)
        print(f"cold: 'ask' to the box with the keyboard {time.monotonic() - t:.2f} s; gone {gone(face)}")
        face.close()


def letters():
    face, late, lost = Face(deliver=loop.deliver), [], 0
    for n in range(30):
        op.key("x", hold=0.005)
        t, sent = time.monotonic(), []
        ask(face)
        while time.monotonic() - t < 0.6:
            sent.append(time.monotonic() - t)
            op.key("abcdefghijklmnopqrstuvwxyz"[len(sent) % 26 - 1], hold=0.005)
        op.key("return", hold=0.005)
        said = loop.run(2, "text")
        whole = ("abcdefghijklmnopqrstuvwxyz" * 4)[:len(sent)]
        if said and whole.endswith(said[2]):
            late.append(sent[len(sent) - len(said[2])])
        else:
            lost += 1
            print("   run", n, "sent", whole, "got", said and said[2])
        gone(face)
        loop.run(0.2)
    print(f"letters: the first one in the box was typed {sorted(late)[len(late) // 2]:.2f} s after 'ask' (median), {max(late):.2f} (longest); runs with a letter lost or doubled after it, or no keyboard: {lost} of 30")
    face.close()


def nox():
    stop_windows()
    display = os.environ.pop("DISPLAY")
    face = Face(deliver=loop.deliver)
    ask(face)
    loop.run(2.5)
    op.type("merhaba", method="keysym")
    loop.run(0.5)
    op.key("return")
    print("no X: typed and sent:", (loop.run(2, "text") or [0, 0, None])[2], "| gone", gone(face))
    face.working(True)
    face.question(telling.Asked("“x” açılsın mı?"), time.monotonic() + 30, lambda *what: loop.note("input", *what))
    loop.run(2.5)
    op.key("tab")
    loop.run(0.5)
    print("   a question hears:", [e[2:] for e in loop.log if e[1] == "input"], "| gone", gone(face))
    face.closing(telling.line("stopped"))
    loop.run(1)
    face.close()
    stop_windows()
    os.environ["DISPLAY"] = display


for scene in scenes:
    {"cold": cold, "letters": letters, "nox": nox}[scene]()
desktop.free()
back.close()
op.stop()
