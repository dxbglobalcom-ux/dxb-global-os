"""The face where it is not the usual case: edges.py <grounds folder> <out folder>. Pictures and one line each."""
import signal
import sys
from types import SimpleNamespace as Line

from stage import *  # noqa: F403
import facewindows
from face import Face

grounds, out = sys.argv[1], Path(sys.argv[2])
op, loop = keyboard(), Loop()
back = Ground(f"{grounds}/wallpaper.png", "/tmp/fh5/ground.log")
BOX, MIDDLE, CORNER, BAR = (1270, 440, 900, 520), (1320, 480, 800, 480), (2440, 1140, 1000, 300), (2440, 0, 1000, 130)


def ask(face):
    return face.ask(lambda text, choice: loop.note("text", text, choice), lambda down: loop.note("speak", down), lambda: loop.note("close"))


def gone(face):
    face.gone(lambda there: loop.note("gone", there))
    return loop.run(2, "gone")


def shot(name, area, seconds=1.6):
    loop.run(seconds)
    camera.now.crop((area[0], area[1], area[0] + area[2], area[1] + area[3])).save(out / f"{name}.png")


english = Face(lang="en", stop_key="F9", brain="sol", switch=True, deliver=loop.deliver)
english.idle()
camera = Camera(*SCREEN)
box = ask(english)
shot("en-1-ask", BOX)
box.add("Open the games site, I want to look at five or six games")
op.key("tab")
op.key("right")
loop.run(0.5)
shot("en-1-ask-session", BOX, 0.3)
op.key("return")
print("English, the switch by the arrow, Enter from the switch:", loop.run(1, "text"), gone(english))
english.working(7)
shot("en-3-working", BAR)
english.question("offer.pdf is already on the desktop. Shall I overwrite it?", 15, lambda yes: loop.note("answer", yes))
shot("en-4-question", MIDDLE, 2)
op.key("y")
print("English, Y:", loop.run(1, "answer"), gone(english))
english.closing(Line(text="Could not do it: the games site did not open", good=False))
shot("en-6-could-not", CORNER)
english.close()
loop.run(0.5)

face = Face(stop_key="Super H", deliver=loop.deliver)
box = ask(face)
loop.run(0.5)
box.add("Belgeler klasöründeki teklif dosyasını aç, üçüncü sayfadaki fiyat tablosunu yeni bir belgeye kopyala, toplamı en alta yaz, "
        "sonra bu belgeyi masaüstüne Ahmet Bey için teklif adıyla kaydet ve bana hangi satırların değiştiğini tek tek söyle. "
        "Eğer dosya açık değilse önce onu bul, bulamazsan bana sor, hiçbir şeyi silme ve kimseye bir şey gönderme.")
shot("uzun-1-sor", BOX)
box.say("Şu an dinleyemiyorum, yazabilirsiniz.")
shot("uzun-1-sor-satir", BOX, 0.5)
op.key("return")
sent = loop.run(1, "text")
print("a long sentence came whole:", len(sent[2]) if sent else sent, gone(face))
face.question("Chrome penceresinde Enter'a basayım mı? Orada Enter bir mesaj gönderebilir ya da bir komut çalıştırabilir. "
              "Yazdığım: “Merhaba Ahmet Bey, teklifimizi bugün akşama kadar göndereceğim. Fiyat tablosunun son hâli ektedir, sorunuz olursa "
              "yarın saat ondan sonra beni arayabilirsiniz. İyi çalışmalar dilerim.”", 120, lambda yes: loop.note("answer", yes), kind="return_sends")
shot("uzun-4-soru", MIDDLE)
gone(face)
face.question("“Klasörü kalıcı olarak sil” yazan yere basayım mı?", 120, lambda yes: loop.note("answer", yes))
shot("kisa-4-soru", MIDDLE)
op.key("alt+f4")
print("Alt+F4 on the question:", loop.run(1, "answer"), gone(face))
face.closing(Line(text="Yapamadım: oyun sitesi açılmadı, sayfa iki kez denendi ve ikisinde de cevap gelmedi, internet bağlantısı yerinde duruyor", good=False))
shot("uzun-6-yapamadi", CORNER)
face.working()
shot("sayisiz-3-calisiyor", BAR, 2)

# a caller that ends takes its sign with it, not its closing line; a second caller takes over
face.closing(Line(text="Altı oyun açıldı · 14 sn", good=True))
loop.run(0.6)
face.close()
loop.run(2)
shot("kapanis-kendi-basina", CORNER, 0.1)
first, second = Face(deliver=loop.deliver), Face(deliver=loop.deliver)
ask(first)
loop.run(1)
second.working(1)
print("a second caller takes over; the first one's box says:", loop.run(1, "close"))
second.close()

# the windows' process dies
face = Face(deliver=loop.deliver)
face.question("teklif.pdf masaüstünde zaten var. Üzerine yazılsın mı?", 15, lambda yes: loop.note("answer", yes))
loop.run(1)
pid = subprocess.run(["fuser", facewindows.address()], capture_output=True, text=True).stdout.split()
pids = [int(p.name) for p in Path("/proc").iterdir() if p.name.isdigit() and b"facewindows.py" in (p / "cmdline").read_bytes()
        and b"XDG_RUNTIME_DIR=" + os.environ["XDG_RUNTIME_DIR"].encode() in (p / "environ").read_bytes()] if not pid else list(map(int, pid))
os.kill(min(pids), signal.SIGKILL)
print("its process is killed under a question:", loop.run(1, "answer"))
t = time.monotonic()
ask(face)
print(f"the next call starts it anew in {time.monotonic() - t:.2f} s")
loop.run(1)
op.key("escape")
print("   and it works:", loop.run(1, "close"), gone(face))
camera.close()
face.close()
back.close()
op.stop()
