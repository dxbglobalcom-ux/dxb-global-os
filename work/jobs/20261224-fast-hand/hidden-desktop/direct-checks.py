"""What only a real desktop can show of the tool as the user's own box drives it (DIRECT.md 7.3, piece A), one line each.

  walled.sh run <base> python3 -B direct-checks.py <check> ...      without a name: all that need no model turn
      form-fake chat sign small two-fields                           with the tests' fake brain
      form N [beside]   realchat                                     fasthand.py itself with the real brain (model turns)

For `sign` the desktop's `hidden.sh` must start the shell without `--no-x11`, and DISPLAY and XAUTHORITY must name its X server. Pictures and logs lie in the hidden home.
"""
import asyncio
import json
import os
from pathlib import Path
import signal
import subprocess
import sys
import time

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from rehearse import H, Q, SUPER, TOKEN, TOOL, Brain, Desktop, FastHand, Reader, RunLog, Settings, key, quiet_desktop, start  # noqa: E402

PAGES = HERE / "direct/pages"
LEFT, RIGHT = 0xFF51, 0xFF53
FASTHAND_HOME = "/home/dxb/.local/share/dxb/fast-hand"
CHROME = ("env", "LANGUAGE=tr", "google-chrome", "--ozone-platform=wayland", "--no-first-run", "--no-default-browser-check", "--disable-gpu",
          "--password-store=basic", "--disable-features=Translate",
          # Two bubbles that would go at the first click: we end it by force; and an English one offers to translate our pages.
          "--hide-crash-restore-bubble")
VALUES = ["Ahmet", "Yılmaz", "12.03.1985", "U12345678", "Türkiye", "ahmet.yilmaz@example.com", "+90 532 000 00 00", "İstanbul", "Berlin",
          "15.01.2027", "22.01.2027", "2"]
FORM = ("Bu formu şu bilgilerle doldur: Ad Ahmet, Soyad Yılmaz, Doğum tarihi 12.03.1985, Pasaport numarası U12345678, Uyruk Türkiye, "
        "E-posta ahmet.yilmaz@example.com, Telefon +90 532 000 00 00, Nereden İstanbul, Nereye Berlin, Gidiş tarihi 15.01.2027, "
        "Dönüş tarihi 22.01.2027, Yolcu sayısı 2.")


# --- the desktop ------------------------------------------------------------------
def end_browsers():
    for _ in range(3):
        for process in Path("/proc").iterdir():
            try:
                if f"--user-data-dir={H}/".encode() in (process / "cmdline").read_bytes():
                    os.kill(int(process.name), signal.SIGKILL)
            except (OSError, ValueError):
                continue
        time.sleep(.4)
    quiet_desktop()


def page(name, profile="chrome", wait=6):
    start(*CHROME, f"--user-data-dir={H}/{profile}", f"--app=file://{PAGES}/{name}.html", wait=wait)


def beside_a_stream(name):
    page("stream", "chrome2")
    key(SUPER, RIGHT)
    time.sleep(1)
    page(name)
    key(SUPER, LEFT)
    time.sleep(1.5)


def play(label, request, batches, think=1.5, approve=("return", "unnamed"), answers=(), before=None, **settings):
    """One run with the fake brain, told all that a real one is. Gives the log's rows and what the screen showed last."""
    async def script(session):
        await session.state("active")
        for batch in batches:
            await asyncio.sleep(think)
            seq = session.latest
            for line in batch:
                command = session.command(line, seq)
                await session.send("computer.commands", cmds=[command])
                result = await session.result(command)
                if result["ok"] is not True:
                    if result["error"] != "stale_target":
                        await session.send("error", code="stopped", message=result["error"])
                        await session.state("stopped")
                        return
                    await session.newer(seq)
                    break
        await session.state("done")

    peer, path = Brain(script, *[script] * 6).start(), Path(H) / f"{label}.jsonl"
    path.unlink(missing_ok=True)
    reader, waiting = Reader(FASTHAND_HOME, ("tur", "eng")), list(answers)

    def out(event):
        if event["ev"] == "question":
            print("   ASK", {name: value for name, value in event["about"].items() if value is not None}, flush=True)
            if waiting:
                word = waiting.pop(0)
                hand._run.loop.call_later(.6, hand.answer, word, event["n"], event["run"])

    with Desktop(reader) as desktop:
        hand = FastHand(url=peer.url, token=TOKEN, eye=desktop.eye, hand=desktop.hand, namer=desktop.namer, search=desktop.search,
                        front=desktop.front, log=RunLog(path), out=out, approve=frozenset(approve), keyboard=desktop.keyboard,
                        read=reader.words_in, settings=Settings(**{"ask_timeout_s": 5, **settings}))
        if before:
            before(desktop)
        hand.run(request)
        time.sleep(.3)
        look = desktop.eye.look()
        look.picture.save(f"{H}/{label}.png")
    peer.close()
    rows = [json.loads(row) for row in open(path)]
    show(label, rows)
    return rows, look


def show(label, rows, lines=True):
    began, end = rows[0]["m"], rows[-1]
    print("==", label, {name: end.get(name) for name in ("outcome", "code", "message", "done_s", "carried", "cut", "typed", "seen", "unseen",
                                                          "questions")}, flush=True)
    for row in rows if lines else ():
        if row["ev"] == "scene" and row.get("news"):
            print("         news in", row["news"])
        if row["ev"] in ("step", "error", "parked", "resumed", "clear"):
            print(f"  {row['m'] - began:6.2f}", row["ev"], row.get("line") or row.get("message") or row.get("box") or "",
                  "|", row.get("outcome", ""), row.get("why", ""), flush=True)


# --- the checks ---------------------------------------------------------------------
def form_by_a_fake():
    """The twelve fields in one answer; then the same beside a window with streaming text."""
    lines = ["click 550 95"]
    for value in VALUES:
        lines += [f"type {json.dumps(value, ensure_ascii=False)}", "press tab"]
    for label, stage in (("form", page), ("form-beside", beside_a_stream)):
        end_browsers()
        stage("bilet")
        play(label, FORM, [lines[:-1] if label == "form" else ["click 60 95", *lines[1:-1]], ['done "Bitti"']])


def chat():
    """Tonight's lines, with a chat box that has the keyboard."""
    end_browsers()
    page("chat")
    request = "Dosyalar uygulamasını aç, dxb-bench klasörüne gir ve içinde 'gosteri' adında yeni bir klasör oluştur."
    lines = ["press ctrl+l", 'type "/home/dxb/dxb-bench"', "press return"]
    _, look = play("chat", request, [lines, lines], answers=(False,))
    print("   title afterwards:", look.title, flush=True)


def realchat():
    """The same with the real brain, beside a window of Files."""
    end_browsers()
    folder = Path(H, "dxb-bench")
    folder.mkdir(exist_ok=True)
    if (folder / "gosteri").is_dir():       # of the run before
        (folder / "gosteri").rmdir()
    start("nautilus", "--new-window", H, wait=3)
    key(SUPER, LEFT)
    time.sleep(1)
    page("chat", wait=8)
    key(SUPER, RIGHT)
    time.sleep(1.5)
    for_real("realchat", "Dosyalar uygulamasını aç, dxb-bench klasörüne gir ve içinde 'gosteri' adında yeni bir klasör oluştur.")
    print("   the folder is there:", (folder / "gosteri").is_dir(), flush=True)
    picture("realchat")


def small():
    """His everyday work in windows of normal size, line by line as the real brain wrote it: a note, a save over a file, a folder from a
    closed Files, a deletion, a message. One question for the save over, the deletion and the message, none for the others."""
    from finishing import fresh
    bench, path = Path(H, "dxb-bench"), f"{H}/dxb-bench/not.txt"
    note = [['open "Text Editor"'], ["click 705 272", 'type "Merhaba, bu bir denemedir."', "press ctrl+s"],
            ["press ctrl+a", f'type "{path}"', "press return"]]
    end_browsers()
    fresh()
    bench.mkdir(exist_ok=True)
    play("note", "Not yaz ve kaydet.", [*note, [f'done "saved {path}"']])
    fresh(**{"dxb-bench__not": "eski not\n"})
    play("save-over", "Not yaz ve kaydet.", [*note, ["click 900 394", f'done "saved {path}"']], answers=(True, True), ask_timeout_s=8)
    print("   on the disk:", Path(path).read_text(), flush=True)
    fresh()
    play("folder", "dxb-bench içinde Deneme adında bir klasör oluştur.", [
        ['open "Files"'], ["press ctrl+l", f'type "{bench}"', "press return"], ["press ctrl+shift+n"], ['type "Deneme"', "press return"]])
    print("   on the disk:", (bench / "Deneme").is_dir(), flush=True)
    (bench / "Deneme").rmdir() if (bench / "Deneme").is_dir() else None
    fresh(**{"dxb-bench__sil-beni": "x\n", "dxb-bench__not": "kalsin\n"})
    for folder in filter(Path.is_dir, bench.iterdir()):     # the click below is meant for the second thing in the window
        folder.rmdir()
    start("nautilus", "--new-window", str(bench))
    play("delete", "dxb-bench içindeki sil-beni.txt dosyasını sil.", [["click 863 291", "press del"]], answers=(True,))
    print("   on the disk:", sorted(file.name for file in bench.iterdir()), flush=True)
    end_browsers()
    page("sohbet")
    _, look = play("message", "Sohbet kutusuna yaz ve gönder.", [["click 700 686", 'type "Yarın 10\'da geliyorum."', "press return"]],
                   answers=(True, True), ask_timeout_s=8)
    print("   title afterwards:", look.title, flush=True)


def two_fields():
    """Two fields without outlines in one window, an older draft in the second; the page moves the keyboard to it behind the text."""
    end_browsers()
    page("iki")
    _, look = play("two-fields", "Alice'e yarin yaz.", [["click 700 80", 'type "yarin geliyorum"'], ["wait 1500"], ["press return"]], answers=(True,))
    print("   title afterwards:", look.title, flush=True)


def sign():
    """An X11 window with the run's mark: found by its title, grey in the pictures, asked away from a click, and no window in front."""
    from veil import Veil
    mark = "0a1b2c3d"
    code = f"""
import os, sys
os.environ["QT_QPA_PLATFORM"] = "xcb"
from PyQt6.QtCore import Qt
from PyQt6.QtGui import QColor, QGuiApplication, QPainter, QRasterWindow
class Sign(QRasterWindow):
    def paintEvent(self, event):
        with QPainter(self) as pen:
            pen.fillRect(0, 0, 400, 100, QColor("red"))
app, sign = QGuiApplication([]), Sign()
sign.setTitle("dxb-fast-hand-{mark}")
kinds = Qt.WindowType
sign.setFlags(kinds.FramelessWindowHint | kinds.WindowStaysOnTopHint | kinds.WindowDoesNotAcceptFocus | kinds.WindowTransparentForInput)
sign.setGeometry(1500, 600, 300, 80)
sign.show()
app.exec()
"""
    end_browsers()
    page("bilet")
    with Desktop(Reader(FASTHAND_HOME), mark=mark) as desktop:
        shown = subprocess.Popen([sys.executable, "-c", code], stdout=Q, stderr=Q)
        time.sleep(3)
        raw, look = desktop.eye.look(), Veil(desktop.eye, mark).look()
        print("== sign: seen by title", [window.title for window in raw.windows if window.title], "covered", look.covered, "under it",
              raw.picture.getpixel((1600, 640)), "->", look.picture.getpixel((1600, 640)), "in front", look.program, look.title, flush=True)
        shown.kill()
        time.sleep(1)
        print("   gone:", Veil(desktop.eye, mark).look().covered, flush=True)


def for_real(label, request, *flags, answers=()):
    """`fasthand.py run` with the installed brain, as the box starts it but for the questions. Gives the log's rows."""
    process = subprocess.Popen([sys.executable, "-B", f"{TOOL}/fasthand.py", "run", request, "--approve", "return", "--approve", "unnamed",
                                "--ask-timeout", "5", *flags], stdout=subprocess.PIPE, text=True,
                               env=os.environ | {"FASTHAND_HOME": FASTHAND_HOME})
    waiting = list(answers)
    for line in process.stdout:
        event = json.loads(line)
        if event["ev"] == "question":
            print("   ASK", {name: value for name, value in event["about"].items() if value is not None}, flush=True)
            if waiting:
                subprocess.run([sys.executable, "-B", f"{TOOL}/fasthand.py", "answer", waiting.pop(0), "--run", event["run"]],
                               env=os.environ | {"FASTHAND_HOME": FASTHAND_HOME})
    process.wait()
    [log] = Path(FASTHAND_HOME, "logs").glob(f"*-{process.pid}.jsonl")
    rows = [json.loads(row) for row in open(log)]
    print(log.name, "first input", rows[-1]["first_input_s"], "| lines in each answer",
          [sum(row["ev"] == "line" and row["batch"] == n + 1 for row in rows) for n in range(rows[-1]["batches"])])
    refused = [(row["line"], row.get("why")) for row in rows if row["ev"] == "step" and row["outcome"] == "refused"]
    show(label, rows, lines=bool(refused) or rows[-1]["outcome"] != "done")
    return rows


def picture(label):
    with Desktop(Reader(FASTHAND_HOME)) as desktop:
        time.sleep(.5)
        look = desktop.eye.look()
        look.picture.save(f"{H}/{label}.png")
        print("   title:", look.title, flush=True)


def form(times="1", *where):
    """The plain sentence, the real brain, the twelve fields."""
    for n in range(int(times)):
        end_browsers()
        beside_a_stream("bilet") if where else page("bilet")
        for_real(f"form-{n}", FORM)
        picture(f"real-form{'-beside' if where else ''}-{n}")


NO_MODEL = {"form-fake": form_by_a_fake, "chat": chat, "sign": sign, "small": small, "two-fields": two_fields}
CHECKS = NO_MODEL | {"form": form, "realchat": realchat}

if __name__ == "__main__":
    name, *more = sys.argv[1:] or [None]
    for check in [CHECKS[name]] if name else NO_MODEL.values():
        check(*more)
    end_browsers()
