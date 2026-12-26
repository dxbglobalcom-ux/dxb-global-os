"""The hidden twin of his desktop: another person's mouse and keyboard, the camera, the programs. Loaded by `play.py`; run through `desk.sh run`.

FH_TREE names the tool's folder: the repository's own by default, or a copy that is tried. FH_CONTROL the results' folder name.
"""
import asyncio
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
import threading
import time
import urllib.request

assert os.environ.get("FH15") == "1" and os.environ["DISPLAY"] != ":0", "only on the hidden desktop"
REPO = "/home/dxb/DxB Global OS"
TREE = os.environ.get("FH_TREE") or f"{REPO}/tools/fast-hand"
sys.dont_write_bytecode = True
sys.path.insert(0, TREE)
HERE = Path(__file__).resolve().parent
KEEP = Path("/home/dxb/.local/share/dxb/fast-hand-4/real-screen-c")
FH = KEEP / "fh"
RUN = os.environ.get("FH_RUN", "as-it-is")
PICTURES, LOGS = KEEP / "pictures" / RUN, KEEP / "logs" / RUN
PICTURES.mkdir(parents=True, exist_ok=True)
LOGS.mkdir(parents=True, exist_ok=True)
RUNTIME = Path(os.environ["XDG_RUNTIME_DIR"])
os.environ["FASTHAND_HOME"] = str(FH)

from desktop import Desktop, core  # noqa: E402
from names import Reader  # noqa: E402
import telling  # noqa: E402
import websockets  # noqa: E402

Q = subprocess.DEVNULL
T0 = time.time()
PORT = 21414
DOCK_CHROME = None


def say(*what):
    print(f"[{time.time() - T0:7.2f}]", *what, flush=True)


# --- another person's mouse and keyboard ------------------------------------------------------
keep = core.Operator()
LEGACY = {"ı": 0x2b9, "İ": 0x2a9, "ş": 0x1ba, "Ş": 0x1aa, "ğ": 0x2bb, "Ğ": 0x2ab}


def key(*syms):
    for sym in syms:
        keep._ks(sym, True)
        time.sleep(.03)
    for sym in reversed(syms):
        keep._ks(sym, False)
        time.sleep(.03)


def click(x, y):
    keep.move(x, y)
    time.sleep(.15)
    keep.button("left", True)
    time.sleep(.04)
    keep.button("left", False)
    time.sleep(.3)


def his_typing(text, gap=.012):
    for c in text:
        s = LEGACY.get(c, ord(c))
        keep._ks(s, True)
        time.sleep(gap)
        keep._ks(s, False)
        time.sleep(gap)


key(0xFFE1)
keep.move(1700, 700)
time.sleep(.2)
cam = Desktop(Reader(FH))
cam.__enter__()


def look():
    return cam.eye.look()


def front():
    l = look()
    return f"{l.program} | {l.title}" if l.front else "nobody clear"


def shot(name, small=False):
    time.sleep(.1)
    p = look().picture
    (p.resize((1720, 720)) if small else p).save(PICTURES / f"{name}.png")
    return p


def until(true, s=10, every=.02):
    end = time.time() + s
    while time.time() < end:
        if got := true():
            return got
        time.sleep(every)
    return None


# --- programs ------------------------------------------------------------------------------------
def start(*command, wait=3, **env):
    p = subprocess.Popen(command, stdout=Q, stderr=Q, start_new_session=True, env=os.environ | env)
    time.sleep(wait)
    return p


def end_programs(*names):
    """Those of this hidden desktop alone, known by its runtime folder in their environment, by their numbers."""
    names = names or ("chrome", "code", "soffice.bin", "oosplash", "gnome-text-edit", "nautilus", "firefox", "gjs-console")
    for _ in range(2):
        for process in Path("/proc").iterdir():
            try:
                line = (process / "cmdline").read_bytes()
                if (process / "comm").read_text().strip() in names and (
                        f"XDG_RUNTIME_DIR={RUNTIME}".encode() in (process / "environ").read_bytes().split(b"\0")
                        # Chrome and VS Code write over their environment
                        or b"--user-data-dir=/home/dxb/code-user" in line or b"--user-data-dir=/home/dxb/chrome" in line):
                    if b"ding" in line:
                        continue
                    os.kill(int(process.name), signal.SIGKILL)
            except (OSError, ValueError):
                continue
        time.sleep(.5)


DRAFT = Path("/home/dxb/projects/taslak.md")
HALF = "Sevgili arkadaşlar, yarınki toplantı için şunu öneriyorum: önce"


def editor(large=False):
    """VS Code, as his: a file with a half-written sentence, the keyboard behind it. Each letter that comes stands on the disk."""
    DRAFT.write_text(HALF, encoding="utf-8")
    user = Path("/home/dxb/code-user/User")
    user.mkdir(parents=True, exist_ok=True)
    (user / "settings.json").write_text(json.dumps({
        "files.autoSave": "afterDelay", "files.autoSaveDelay": 100, "workbench.startupEditor": "none", "telemetry.telemetryLevel": "off",
        "update.mode": "none", "extensions.autoUpdate": False, "security.workspace.trust.enabled": False, "window.titleBarStyle": "custom",
        "workbench.colorTheme": "Default Dark Modern", "chat.commandCenter.enabled": False, "workbench.secondarySideBar.defaultVisibility": "hidden",
        "editor.wordWrap": "on", "editor.quickSuggestions": {"other": "off", "comments": "off", "strings": "off"}, "window.restoreWindows": "none"}))
    start("code", "--user-data-dir=/home/dxb/code-user", "--extensions-dir=/home/dxb/code-ext", "--disable-gpu", "--new-window", "--ozone-platform=wayland",
          "--disable-extensions", "--password-store=basic", "--skip-welcome", "--skip-release-notes", "-g", f"{DRAFT}:1:{len(HALF) + 1}", wait=6)
    ok = until(lambda: "taslak" in (look().title or ""), 15)
    say("editor in front:", front(), "" if ok else "NOT")
    if large:
        key(0xFFEB, 0xFF52)
        time.sleep(1)
    x0, y0, x1, y1 = look().area
    click((x0 + x1) // 2 + 100, (y0 + y1) // 2)
    key(0xFFE3, 0xFF57)
    his_typing(" ", .02)
    time.sleep(.6)
    say("the draft:", repr(DRAFT.read_text(encoding="utf-8")))


CHROME = ["google-chrome", "--user-data-dir=/home/dxb/chrome", "--mute-audio", "--no-first-run", "--no-default-browser-check", "--password-store=basic",
          "--hide-crash-restore-bubble", "--disable-gpu", "--disable-features=Translate", f"--remote-debugging-port={PORT}"]


TEMPLATE = Path("/home/dxb/chrome-template")


def fresh_chrome():
    """No Chrome runs, and its folder is as new, with two profiles as his has several: then the title names the profile, and the last one
    used is `dxb`."""
    folder = Path("/home/dxb/chrome")
    end_programs("chrome")
    if not TEMPLATE.exists():
        shutil.rmtree(folder, ignore_errors=True)
        for profile in ("Default", "Profile 1"):
            first = start(*CHROME, f"--profile-directory={profile}", "about:blank", wait=6)
            for process in Path("/proc").iterdir():
                try:
                    line = (process / "cmdline").read_bytes()
                    if b"--user-data-dir=/home/dxb/chrome" in line and b"--type=" not in line:
                        os.kill(int(process.name), signal.SIGTERM)
                except (OSError, ValueError):
                    continue
            time.sleep(3)
            first.poll()
        state = json.loads((folder / "Local State").read_text())
        known = state["profile"]["info_cache"]
        for profile, name in (("Default", "Work"), ("Profile 1", "dxb")):
            known[profile] |= {"name": name, "is_using_default_name": False}
        state["profile"] |= {"last_used": "Profile 1", "last_active_profiles": ["Profile 1"]}
        (folder / "Local State").write_text(json.dumps(state))
        for lock in folder.glob("Singleton*"):
            lock.unlink()
        shutil.copytree(folder, TEMPLATE, symlinks=True)
    shutil.rmtree(folder, ignore_errors=True)
    shutil.copytree(TEMPLATE, folder, symlinks=True)


def chrome(*what, wait=6):
    return start(*CHROME, *what, wait=wait)


def _ours(port):
    said = subprocess.run(["ss", "-ltnpH", f"sport = :{port}"], capture_output=True, text=True).stdout
    pids = re.findall(r"pid=(\d+)", said)
    return bool(pids) and all(b"--user-data-dir=/home/dxb/chrome" in Path(f"/proc/{p}/cmdline").read_bytes() for p in pids)


def tabs():
    if not _ours(PORT):
        return []
    try:
        return [t for t in json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=3)) if t["type"] == "page"]
    except OSError:
        return []


def ask_page(wanted, expression):
    """What the page whose address holds `wanted` answers."""
    found = [t for t in tabs() if wanted in t["url"]]
    if not found:
        return None

    async def go_():
        async with websockets.connect(found[0]["webSocketDebuggerUrl"], max_size=None, proxy=None) as w:
            await w.send(json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {"expression": expression, "returnByValue": True}}))
            while (m := json.loads(await w.recv())).get("id") != 1:
                pass
            return m["result"]["result"].get("value")
    return asyncio.run(go_())


# --- what stands of ours on the X server -------------------------------------------------------
def mapped():
    found = []
    for line in subprocess.run(["xwininfo", "-root", "-tree"], capture_output=True, text=True).stdout.splitlines():
        if '"dxb-fast-hand-' in line:
            said = subprocess.run(["xwininfo", "-id", line.split()[0]], capture_output=True, text=True).stdout
            if "IsViewable" in said:
                n = {k.strip(): v.strip() for k, _, v in (r.partition(":") for r in said.splitlines())}
                found.append((int(line.split()[0], 16), *(int(n[k]) for k in ("Absolute upper-left X", "Absolute upper-left Y", "Width", "Height"))))
    return found


def active():
    s = subprocess.run(["xprop", "-root", "_NET_ACTIVE_WINDOW"], capture_output=True, text=True).stdout.split()
    return int(s[-1], 16) if s and s[-1].startswith("0x") else 0


def end_ours():
    """What a broken scene has left of the box and the tool: by their numbers, on this desktop alone."""
    for process in Path("/proc").iterdir():
        try:
            line = (process / "cmdline").read_bytes()
            if (b"direct.py" in line or b"fasthand.py" in line or b"facewindows.py" in line) and f"XDG_RUNTIME_DIR={RUNTIME}".encode() in (process / "environ").read_bytes().split(b"\0"):
                os.kill(int(process.name), signal.SIGTERM)
        except (OSError, ValueError):
            continue
    time.sleep(1)


def ours_in_front():
    a = active()
    return next((w for w in mapped() if w[0] == a), None)


def lock_free():
    import fcntl
    try:
        with open(RUNTIME / "dxb-fast-hand.lock", "a") as f:
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return True
    except BlockingIOError:
        return False
