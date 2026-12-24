"""Real runs of the command line on the hidden desktop, with the real brain (model turns on the plan).

  inside.sh <base> python3 -B real-brain.py <task> ...        tasks: form folder note delete address program
Nothing of the CEO's is on these pictures: the hidden desktop has a home of its own.
"""
import json
import os
import subprocess
import sys
import threading
import time

from rehearse import H, TOOL, click, quiet_desktop, start

B = H + "/dxb-bench"
FASTHAND_HOME = "/home/dxb/.local/share/dxb/fast-hand"      # the installed brain, its sign-in and its logs
CHROME = ("google-chrome", "--ozone-platform=wayland", f"--user-data-dir={H}/chrome", "--no-first-run",
          "--no-default-browser-check", "--disable-gpu", "--password-store=basic", "--start-maximized")
CLI = [sys.executable, "-B", TOOL + "/fasthand.py"]
ENV = os.environ | {"FASTHAND_HOME": FASTHAND_HOME}


def run(request, *flags, answers=()):
    """One run; prints what it says, answers its questions, and shows the lines from its log."""
    print("==", request, *flags, flush=True)
    process = subprocess.Popen([*CLI, "run", request, *flags], env=ENV, text=True, stdout=subprocess.PIPE)
    for line in process.stdout:
        event = json.loads(line)
        print("  ", {name: value for name, value in event.items() if name not in ("t", "m")}, flush=True)
        if event["ev"] == "question" and event["n"] <= len(answers):
            word = answers[event["n"] - 1]
            threading.Timer(1, subprocess.run, ([*CLI, "answer", word, str(event["n"]), "--run", event["run"]],),
                            {"env": ENV}).start()
    code = process.wait()
    newest = max((os.path.join(FASTHAND_HOME, "logs", name) for name in os.listdir(FASTHAND_HOME + "/logs")
                  if name.endswith(".jsonl")), key=os.path.getmtime)
    with open(newest) as log:
        rows = [json.loads(row) for row in log]
    for row in rows:
        if row["ev"] in ("step", "error", "parked"):
            print(f"  {row['m'] - rows[0]['m']:6.2f}", row.get("line") or row.get("message"), "|", row.get("outcome", row["ev"]),
                  row.get("why", ""))
    print("   exit", code, flush=True)


def files():
    quiet_desktop()
    os.makedirs(B, exist_ok=True)
    open(B + "/sil-beni.txt", "w").close()
    start("nautilus", "--new-window", B)


def form():
    quiet_desktop()
    start(*CHROME, f"file://{os.path.dirname(os.path.abspath(__file__))}/form.html", wait=6)
    run("Formda Ad alanına Ayşe, Soyad alanına Yılmaz, Sehir alanına İstanbul yaz. Gönderme.", "--approve", "unnamed", answers=("yes",) * 6)


def folder():
    files()
    run("Açık olan Files penceresindeki dxb-bench klasöründe Deneme adında yeni bir klasör oluştur.", "--approve", "return")
    print("   ", sorted(os.listdir(B)))


def note():
    quiet_desktop()
    path = f"{H}/not-{time.time():.0f}.txt"
    open(path, "w").close()
    start("gnome-text-editor", "--standalone", path)
    click(1700, 800)
    run('Açık olan metin düzenleyicisine şunu yaz ve kaydet: Bugün hava çok güzel, ğüşiöç')
    print("   ", open(path).read())


def delete():
    files()
    run("Açık olan Files penceresindeki sil-beni.txt dosyasını sil.", "--approve", "unnamed", answers=("yes",) * 6)
    print("   ", sorted(os.listdir(B)))


def address():
    quiet_desktop()
    start(*CHROME, "about:blank", wait=6)
    run("Tarayıcıda example.com adresine git.", "--approve", "return")


def program():
    quiet_desktop()
    run("Files uygulamasını aç, dxb-bench klasörüne gir.", "--approve", "return")


if __name__ == "__main__":
    for task in sys.argv[1:]:
        {"form": form, "folder": folder, "note": note, "delete": delete, "address": address, "program": program}[task]()
    quiet_desktop()
