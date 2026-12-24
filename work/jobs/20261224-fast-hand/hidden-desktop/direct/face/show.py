"""Walks the face through all its moments over the three grounds and keeps what the screen showed: show.py <grounds folder> <out folder>

For every ground and moment a picture at full size (<ground>-<moment>.png), a film of it as it ran (.mp4) and a strip of single frames
of the way it comes (<ground>-<moment>-frames.png); for one ground the whole screen, for the places."""
import math
import sys
from types import SimpleNamespace as Line

from PIL import Image

from stage import *  # noqa: F403
from face import Face

grounds, out = Path(sys.argv[1]), Path(sys.argv[2])
only = sys.argv[3:] or ["editor", "page", "wallpaper"]
BOX, MIDDLE, CORNER, BAR = (1270, 440, 900, 420), (1370, 520, 700, 400), (2640, 1240, 800, 200), (2740, 0, 700, 130)
FILM_FPS = 30
op, loop = keyboard(), Loop()


class Shot:
    """One moment filmed: from before it comes to after it has gone."""

    def __init__(self, name, area):
        self.name, self.camera, self.start, self.area = name, Camera(*area), time.monotonic(), area

    def keep(self, label=""):
        self.camera.now.save(out / f"{self.name}{label}.png")

    def end(self, frames_from, every=0.066, count=12, across=3):
        self.camera.close()
        self._strip(frames_from, every, count, across)
        self._film()

    def _strip(self, start, every, count, across):
        width, height = self.area[2:]
        sheet = Image.new("RGB", (across * (width + 8), -(-count // across) * (height + 8)), (128, 128, 128))
        for i in range(count):
            sheet.paste(self.camera.at(start + i * every), (i % across * (width + 8), i // across * (height + 8)))
        sheet.save(out / f"{self.name}-frames.png")

    def _film(self):
        frames, (width, height) = self.camera.frames, self.area[2:]
        film = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{width}x{height}", "-r", str(FILM_FPS), "-i", "-",
                                 "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", str(out / f"{self.name}.mp4")], stdin=subprocess.PIPE)
        at, i = self.start, 0
        while at < frames[-1][0]:
            while i + 1 < len(frames) and frames[i + 1][0] <= at:
                i += 1
            film.stdin.write(frames[i][1].tobytes())
            at += 1 / FILM_FPS
        film.stdin.close()
        film.wait()


def voice(t):
    """Loudness as a voice has it: syllables in a sentence's rise and fall."""
    return max(0, abs(math.sin(t * 7.3)) * (0.45 + 0.55 * math.sin(t * 1.9) ** 2) + 0.1 * math.sin(t * 23))


def walk(name):
    back = Ground(grounds / f"{name}.png", "/tmp/fh5/ground.log")
    face = Face(stop_key="F9", brain="astra", deliver=loop.deliver)
    face.idle()
    loop.run(0.5)

    # Sor: it comes, he types, he changes the brain by the keyboard, he sends
    shot = Shot(f"{name}-1-sor", BOX)
    asked = time.monotonic()
    face.ask(lambda text, choice: loop.note("text", text, choice), lambda down: loop.note("speak", down), lambda: loop.note("close"))
    loop.run(1.6)
    shot.keep("-bos")
    op.type("Oyun sitesini ac, bes alti oyuna bakayim", method="keysym")     # this desktop has a US keyboard
    loop.run(1.2)
    shot.keep()
    op.key("tab")
    op.key("return")
    loop.run(0.8)
    shot.keep("-beyin")
    op.key("right")
    loop.run(0.3)
    op.key("return")
    loop.run(0.5)
    op.key("return")
    sent = loop.run(1, "text")
    face.gone(lambda there: loop.note("gone", there))
    loop.run(0.6)
    print(name, "sent:", sent and sent[2:], flush=True)
    shot.end(asked)

    # Dinliyor: he holds the key and speaks; the words come when he lets go
    shot = Shot(f"{name}-2-dinliyor", BOX)
    box = face.ask(lambda text, choice: loop.note("text", text, choice), lambda down: loop.note("speak", down), lambda: loop.note("close"))
    loop.run(1)
    op._ks(core.NAMED["f8"], True)
    loop.run(0.2)
    began = time.monotonic()
    while time.monotonic() - began < 2.8:
        box.level(voice(time.monotonic() - began))
        loop.run(1 / 15)
    shot.keep()
    op._ks(core.NAMED["f8"], False)
    loop.run(0.3)
    said = time.monotonic()
    box.add("Oyun sitesini aç, beş altı oyuna bakayım")
    loop.run(1.2)
    shot.keep("-sonra")
    op.key("return")
    loop.run(1, "text")
    face.gone(lambda there: loop.note("gone", there))
    loop.run(0.6)
    shot.end(said - 1.2, every=0.15)

    # Çalışıyor
    shot = Shot(f"{name}-3-calisiyor", BAR)
    began = time.monotonic()
    for second in range(5):
        face.working(second)
        loop.run(1)
    shot.keep()

    # Soru: the sign goes, the question comes
    question = Shot(f"{name}-4-soru", MIDDLE)
    asked = time.monotonic()
    face.question("teklif.pdf masaüstünde zaten var. Üzerine yazılsın mı?", 15, lambda yes: loop.note("answer", yes))
    loop.run(3)
    question.keep()
    shot.end(began, every=0.066, count=12)
    op.key("e")
    answer = loop.run(1, "answer")
    face.gone(lambda there: loop.note("gone", there))
    loop.run(0.6)
    print(name, "answer:", answer and answer[2], flush=True)
    question.end(asked)

    # Bitti, Yapamadı
    for file, text, good, stays in (("5-bitti", "Altı oyun açıldı · 14 sn", True, 7.2), ("6-yapamadi", "Yapamadım: oyun sitesi açılmadı", False, 3)):
        shot = Shot(f"{name}-{file}", CORNER)
        came = time.monotonic()
        face.closing(Line(text=text, good=good))
        loop.run(2.4)
        shot.keep()
        loop.run(stays - 2.4)
        shot.end(came, every=0.08)
    face.close()
    loop.run(0.5)
    back.close()


def places():
    """The whole screen, moment by moment: where each one stands."""
    back = Ground(grounds / "editor.png", "/tmp/fh5/ground.log")
    face = Face(stop_key="F9", brain="astra", deliver=loop.deliver)
    face.idle()
    camera = Camera(*SCREEN)

    def keep(name):
        loop.run(1.6)
        camera.now.save(out / f"ekran-{name}.png")
    box = face.ask(print, print, print)
    loop.run(0.3)
    box.add("Oyun sitesini aç, beş altı oyuna bakayım")
    keep("1-sor")
    face.gone(lambda there: loop.note("gone", there))
    loop.run(1, "gone")
    face.working(7)
    keep("3-calisiyor")
    face.question("teklif.pdf masaüstünde zaten var. Üzerine yazılsın mı?", 15, lambda yes: None)
    keep("4-soru")
    face.gone(lambda there: loop.note("gone", there))
    loop.run(1, "gone")
    face.closing(Line(text="Altı oyun açıldı · 14 sn", good=True))
    keep("5-bitti")
    camera.close()
    face.close()
    back.close()


out.mkdir(parents=True, exist_ok=True)
for name in only:
    walk(name)
places()
op.stop()
