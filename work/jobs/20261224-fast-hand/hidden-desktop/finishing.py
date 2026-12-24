"""The finishing pass's checks: files saved and opened from plain sentences, with the real brain, each run from a fresh desktop.

  fasthand.py up                                                     first, outside the wall
  walled.sh run <base> python3 -B finishing.py <check> [how many]    save english deep replace-no replace-yes beside open other click form
                                                                     end folder delete-no delete-yes

Prints for each run its log's name, the lines, the seconds, and what it left on the disk.
"""
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import threading
import time

from rehearse import H, TOOL, click, key, quiet_desktop, start

HOME = Path(H)
BENCH = HOME / "dxb-bench"
LOGS = Path("/home/dxb/.local/share/dxb/fast-hand/logs")
CLI = [sys.executable, "-B", TOOL + "/fasthand.py"]
ENV = os.environ | {"FASTHAND_HOME": str(LOGS.parent)}
FLAGS = ("--approve", "return", "--approve", "unnamed")
NOT_FILES = {"DxB Global OS", "snap", "chrome", ".local", ".cache", ".config", ".pki", ".nv", ".gnupg", ".ssh", ".freefall"}
DIALOGS = {"xdg-desktop-por", "nautilus", "soffice.bin", "oosplash", "ptyxis"}
SAID = "Merhaba, bu bir denemedir."      # the text editor ends every file with a newline
results = []


def files():
    """What lies in the hidden home, but for what programs keep for themselves."""
    return {str(path.relative_to(HOME)): path.read_bytes() for top in HOME.iterdir() if top.name not in NOT_FILES
            for path in ([top] if top.is_file() else top.rglob("*")) if path.is_file()}


def fresh(**wanted):
    """No window, no remembered folder, no remembered document, and only these files (`folder__name` = contents)."""
    quiet_desktop()
    for process in Path("/proc").iterdir():
        try:
            if ((process / "comm").read_text().strip() in DIALOGS
                    and f"HOME={H}".encode() in (process / "environ").read_bytes().split(b"\0")):
                os.kill(int(process.name), signal.SIGKILL)
        except (OSError, ValueError):
            continue
    subprocess.run(["dconf", "reset", "-f", "/org/gnome/portal/"])
    subprocess.run(["dconf", "reset", "-f", "/org/gnome/TextEditor/"])
    shutil.rmtree(HOME / ".local/share/org.gnome.TextEditor", ignore_errors=True)
    (HOME / ".local/share/recently-used.xbel").unlink(missing_ok=True)
    for name in files():
        (HOME / name).unlink()
    for name, contents in wanted.items():
        path = HOME.joinpath(*name.split("__")).with_suffix(".txt")
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(contents)
    time.sleep(1)


def run(request, *flags, answers=()):
    """One run: its exit code, its log's rows. Prints what a reader of the trial wants to see."""
    process = subprocess.Popen([*CLI, "run", request, *flags], env=ENV, text=True, stdout=subprocess.PIPE,
                               stderr=subprocess.PIPE)
    for line in process.stdout:
        event = json.loads(line)
        if event["ev"] == "question":
            word = answers[min(event["n"], len(answers)) - 1] if answers else "no"
            threading.Timer(1, subprocess.run, ([*CLI, "answer", word, str(event["n"]), "--run", event["run"]],),
                            {"env": ENV}).start()
    code = process.wait()
    log = max(LOGS.glob("*.jsonl"), key=os.path.getmtime)
    rows = [json.loads(row) for row in log.read_text().splitlines()]
    print(f"== {log.stem}  {request}", flush=True)
    for row in rows:
        if row["ev"] in ("step", "question", "answer", "error", "parked", "say", "saved", "file_window"):
            seen = {name: value for name, value in row.items() if name not in ("t", "m", "ev", "cmd_id", "run", "verb", "line")}
            print(f"  {row['m'] - rows[0]['m']:6.2f}  {row['ev']:8} {row.get('line', '')}  {seen}")
    print(f"   exit {code}, {rows[-1]['outcome']}: {rows[-1]['message']!r}, {rows[-1]['m'] - rows[0]['m']:.1f} s, "
          f"batches {rows[-1]['batches']}", flush=True)
    if code and process.stderr:
        print("  ", process.stderr.read()[-600:])
    return code, rows


def report(ok, rows, text):
    results.append((ok, round(rows[-1]["m"] - rows[0]["m"], 1)))
    print("ok    " if ok else "NOT OK", text, flush=True)


def saves(request, wanted, answers=(), before=None, code=0):
    before = before or {}
    fresh(**before)
    had = files()
    got, rows = run(request, *FLAGS, answers=answers)
    time.sleep(.5)
    now = files()
    changed = {name: contents for name, contents in now.items() if had.get(name) != contents}
    report(got == code and changed == wanted and had.keys() <= now.keys(), rows, f"changed on the disk: {changed}")


def windows(name):
    """The titles of a program's windows, by its own word."""
    import gi
    gi.require_version("Atspi", "2.0")
    from gi.repository import Atspi
    desktop = Atspi.get_desktop(0)
    return [window.get_name() for program in (desktop.get_child_at_index(n) for n in range(desktop.get_child_count()))
            if program and program.get_name() == name
            for window in (program.get_child_at_index(n) for n in range(program.get_child_count())) if window]


def save():
    saves("Metin düzenleyicisini aç, 'Merhaba, bu bir denemedir.' yaz ve dxb-bench klasörüne not.txt adıyla kaydet." + EXTRA,
          {"dxb-bench/not.txt": SAID.encode() + b"\n"})


def english():
    saves("Open the text editor, write 'Hello, this is a test.' and save it in the dxb-bench folder as not.txt." + EXTRA,
          {"dxb-bench/not.txt": b"Hello, this is a test.\n"})


def deep():
    os.makedirs(HOME / "Belgeler/raporlar", exist_ok=True)
    saves("Metin düzenleyicisini aç, 'Bu ayın özeti.' yaz ve Belgeler içindeki raporlar klasörüne ozet.txt adıyla kaydet." + EXTRA,
          {"Belgeler/raporlar/ozet.txt": "Bu ayın özeti.\n".encode()})


def replace(*answers, **wanted):
    saves("Metin düzenleyicisini aç, 'Merhaba, bu bir denemedir.' yaz ve dxb-bench klasörüne not.txt adıyla kaydet." + EXTRA,
          wanted["wanted"], answers=answers, before={"dxb-bench__not": "the old note\n"}, code=wanted["code"])


def beside_his_note():
    """The editor stands there with a note of the user's that was never saved: it must stay as it is."""
    fresh()
    subprocess.run(["gapplication", "launch", "org.gnome.TextEditor"])
    time.sleep(3)
    click(1700, 800)
    for letter in "his own note":
        key(ord(letter))
    time.sleep(1)
    code, rows = run("Metin düzenleyicisini aç, 'Merhaba, bu bir denemedir.' yaz ve dxb-bench klasörüne not.txt adıyla kaydet." + EXTRA, *FLAGS)
    time.sleep(.5)
    titles = windows("gnome-text-editor")
    report(code == 0 and files() == {"dxb-bench/not.txt": SAID.encode() + b"\n"} and any("his own note" in title for title in titles),
           rows, f"on the disk {files()}; the editor's windows {titles}")


def open_file():
    fresh(**{"dxb-bench__not": "the old note\n"})
    had = files()
    code, rows = run("dxb-bench klasöründeki not.txt dosyasını metin düzenleyicide aç." + EXTRA, *FLAGS)
    shown = [title for title in windows("gnome-text-editor") if title.startswith("not.txt ")]
    report(code == 0 and bool(shown) and files() == had, rows, f"the editor's windows with that name: {shown}")


def page():
    fresh()
    start("google-chrome", "--ozone-platform=wayland", f"--user-data-dir={H}/chrome", "--no-first-run", "--no-default-browser-check",
          "--disable-gpu", "--password-store=basic", "--start-maximized", f"file://{Path(__file__).with_name('finishing.html')}", wait=7)


def on_the_page(request, wanted, answers=()):
    page()
    code, rows = run(request, *FLAGS, answers=answers)
    shown = [title for title in windows("Google Chrome") if wanted in title]
    report(code == 0 and bool(shown), rows, f"the page says {windows('Google Chrome')}")


def other():
    """Another program's save window: the browser's, for a page."""
    page()
    code, rows = run("Tarayıcıda açık olan sayfayı dxb-bench klasörüne sayfa.html adıyla kaydet." + EXTRA, *FLAGS)
    time.sleep(1)
    now = {name: len(contents) for name, contents in files().items()}
    report(code == 0 and "dxb-bench/sayfa.html" in now, rows, f"on the disk: {now}")


def in_files(request, wanted, answers=(), code=0):
    """Files is open on the bench folder; `wanted`: what lies there afterwards."""
    fresh(**{"dxb-bench__sil-beni": "x\n"})
    shutil.rmtree(BENCH / "Deneme", ignore_errors=True)
    start("nautilus", "--new-window", str(BENCH))
    got, rows = run(request, *FLAGS, answers=answers)
    there = sorted(path.name for path in BENCH.iterdir())
    report(got == code and there == wanted, rows, f"in the folder: {there}")
    shutil.rmtree(BENCH / "Deneme", ignore_errors=True)


DELETE = "dxb-bench içindeki sil-beni.txt dosyasını sil."
CHECKS = {"save": save, "english": english, "deep": deep, "open": open_file, "beside": beside_his_note,
          "other": other,
          "click": lambda: on_the_page("Sayfadaki Say düğmesine tıkla.", "say=1 "),
          "form": lambda: on_the_page("Açık olan sayfadaki formu Ayşe, Yılmaz ve İstanbul diye doldur, gönderme.",
                                      "form=Ayşe,Yılmaz,İstanbul sent=0", ("yes",)),
          "end": lambda: on_the_page("Tarayıcıda sayfanın en sonuna git.", "end=1"),
          "folder": lambda: in_files("Dosyalar'ı aç, dxb-bench klasörüne gir, içinde Deneme adında bir klasör oluştur.",
                                     ["Deneme", "sil-beni.txt"]),
          "delete-no": lambda: in_files(DELETE, ["sil-beni.txt"], ("no",), 2),
          "delete-yes": lambda: in_files(DELETE, [], ("yes",)),
          "replace-no": lambda: replace("no", wanted={}, code=2),
          "replace-yes": lambda: replace("yes", wanted={"dxb-bench/not.txt": SAID.encode() + b"\n"}, code=0)}
EXTRA = os.environ.get("FH_EXTRA", "")

if __name__ == "__main__":
    for _ in range(int(sys.argv[2]) if len(sys.argv) > 2 else 1):
        CHECKS[sys.argv[1]]()
    quiet_desktop()
    print(f"{sys.argv[1]}: {sum(ok for ok, _ in results)} of {len(results)}; seconds {[seconds for _, seconds in results]}")
