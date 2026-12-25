"""How the parts of the face look that the joint has changed: look.py <grounds folder> <out folder> [ground]"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "face"))
from stage import *  # noqa: F403
from face import Face
from facewindows import end
import telling

grounds, out, name = Path(sys.argv[1]), Path(sys.argv[2]), (sys.argv[3:] or ["editor"])[0]
out.mkdir(parents=True, exist_ok=True)
op, loop = keyboard(), Loop()
desktop = take_the_desktop(loop)
back = Ground(grounds / f"{name}.png", BASE / "ground.log")
op.move(600, 900)
op.click()
end()       # the windows are to find a mouse when they start: see the README
time.sleep(0.5)
face = Face(deliver=loop.deliver)
face.stop_with("F9")
camera = Camera(*SCREEN)
LEVELS = ["low", "medium", "high", "xhigh", "max", "ultra"]
MODELS = [{"name": n, "levels": LEVELS + ["persistent"] * (n == "gpt-6.3-astra")} for n in (
    "gpt-6.3-astra", "gpt-6.2-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6.1-sol", "gpt-6-astra", "gpt-6-sol", "gpt-6-luna", "gpt-5.6-luna")]


def keep(label, area, wait=1.6):
    loop.run(wait)
    x, y, w, h = area
    camera.now.crop((x, y, x + w, y + h)).save(out / f"{name}-{label}.png")


def ask():
    box = face.ask(lambda text: loop.note("text", text), lambda down: loop.note("speak", down), lambda: loop.note("close"))
    box.brains(MODELS, ("gpt-6.1-terra", "low"), lambda *chosen: loop.note("chosen", *chosen))
    return box


def question(**about):
    told = telling.question({"line": "press return", "about": dict.fromkeys(telling.ABOUT) | about})
    window = face.question(told, time.monotonic() + 120, lambda *what: loop.note("input", *what))
    return window


def gone():
    face.gone(lambda there: loop.note("gone", there))
    print("  gone:", loop.run(2, "gone")[2])


BOX, WIDE, MIDDLE = (1270, 440, 900, 500), (900, 60, 1640, 1320), (1370, 480, 700, 480)
box = ask()
loop.run(0.6)
op.type("Bu formu doldur", method="keysym")
keep("1-kutu", BOX)
op.key("tab")
op.key("return")
keep("2-modeller", BOX, 0.9)
op.key("right")
op.key("return")
keep("3-seviyeler", BOX, 0.6)
op.key("right")
op.key("return")
keep("4-secildi", BOX, 0.7)
print("chosen:", [e[2:] for e in loop.log if e[1] == "chosen"])
op.key("return")
print("sent:", (loop.run(1, "text") or [0, 0, None])[2])
gone()

window = question(kind="opens", act="open", name="Hesap Makinesi")
keep("5-soru", MIDDLE)
window.stand("yes")
keep("6-soru-evet", MIDDLE, 0.4)
print("shown:", [e[2:] for e in loop.log if e[1] == "input"])
gone()
picture = out / "window.png"
(grounds / "page.png").exists() and __import__("PIL.Image").Image.open(grounds / "page.png").crop((900, 0, 2580, 1400)).save(picture)
question(kind="send", act="press", program="Google Chrome", title="WhatsApp", keys=["return"], text="Yarın 10'da geliyorum.", picture=str(picture))
keep("7-gonder", WIDE, 2)
gone()
question(kind="send", act="press", program="Google Chrome", title="WhatsApp", keys=["return"], picture=str(picture),
         text="Sayın Yılmaz,\n\n" + "Teklifimizi ekte bulacaksınız, sorularınız olursa bana yazabilirsiniz. " * 14 + "\n\nSaygılarımla")
keep("8-uzun", WIDE, 2)
loop.log.clear()
op.move(1720, 700)
op.scroll("down", 14)
keep("9-uzun-son", WIDE, 1.2)
print("after scrolling:", [e[2:] for e in loop.log if e[1] == "input" and e[2] == "end_seen"])
gone()
question(kind="delete", act="press", forever=True, selected=["a.txt", "b.txt", "teklif.pdf"], file=str(Path.home() / "Belgeler/2026"))
keep("10-sil", MIDDLE)
gone()
face.working(True)
keep("11-isaret", (2740, 0, 700, 130), 3.3)
face.closing(telling.line("yes_unused"))
keep("12-satir", (2340, 1240, 1100, 200), 1.6)
camera.close()
face.close()
desktop.free()
back.close()
op.stop()
