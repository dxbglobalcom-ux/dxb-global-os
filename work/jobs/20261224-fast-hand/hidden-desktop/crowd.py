"""The delete and the folder task among many programs, to catch a refusal `front` where no window came to the front.

  walled.sh run <base> python3 -B crowd.py <how many runs>

Files, the text editor, a browser with two windows of several tabs (one page changes its title every 0.7 s), a terminal, and a
notification every 8 s. Prints for each run its end, its seconds, and every refusal `front` with both windows.
"""
from pathlib import Path
import subprocess
import sys
import threading
import time

from finishing import BENCH, DELETE, FLAGS, fresh, run
from rehearse import H, quiet_desktop, start

PAGE = Path(H) / "title.html"
CHROME = ("google-chrome", "--ozone-platform=wayland", f"--user-data-dir={H}/chrome", "--no-first-run", "--no-default-browser-check",
          "--disable-gpu", "--password-store=basic", "--new-window")


def crowd():
    fresh(**{"dxb-bench__sil-beni": "x\n"})
    PAGE.write_text("<title>0</title><h1>Deneme</h1><script>let n=0;setInterval(()=>document.title=`(${++n}) mesaj`,700)</script>")
    page = f"file://{PAGE}"
    start("ptyxis", "--new-window", wait=2)
    subprocess.run(["gapplication", "launch", "org.gnome.TextEditor"])
    start(*CHROME, page, "about:blank", "chrome://version", wait=6)
    start(*CHROME, "about:blank", page, wait=3)
    subprocess.run(["rm", "-rf", str(BENCH / "Deneme")])
    start("nautilus", "--new-window", str(BENCH))


def notify(over):
    while not over.wait(8):
        subprocess.run(["gdbus", "call", "--session", "--dest", "org.freedesktop.Notifications", "--object-path",
                        "/org/freedesktop/Notifications", "--method", "org.freedesktop.Notifications.Notify", "crowd", "0", "",
                        "Yeni mesaj", "Deneme", "[]", "{}", "3000"], stdout=subprocess.DEVNULL)


over, caught = threading.Event(), 0
threading.Thread(target=notify, args=(over,), daemon=True).start()
for n in range(int(sys.argv[1])):
    crowd()
    request, answers = ((DELETE, ("yes",)) if n % 2 == 0 else
                        ("Dosyalar'ı aç, dxb-bench klasörüne gir, içinde Deneme adında bir klasör oluştur.", ()))
    code, rows = run(request, *FLAGS, answers=answers)
    fronts = [row for row in rows if row["ev"] == "scene" and row["why"] == "front"]
    caught += len(fronts)
    for row in fronts:
        print("   FRONT", row["before"], "->", row["after"], flush=True)
    print(f"RUN {n + 1}: {rows[-1]['outcome']}, there now {sorted(path.name for path in BENCH.iterdir())}, front refusals {len(fronts)}", flush=True)
over.set()
quiet_desktop()
print(f"refused as `front`: {caught}")
