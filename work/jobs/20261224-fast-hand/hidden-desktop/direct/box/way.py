"""The whole way on the hidden desktop: his key (GNOME's own binding), `direct.py`, the real windows, and `made_up_tool.py` as the run.

    way.py <grounds folder> <out folder> [scene ...]        scenes: whole no states clear session killed voice

One line for each thing seen, with the seconds; pictures go to the out folder. The speak key is pressed in the scene `voice` alone,
and only when `pw-record` is the made-up one of this folder (copied into the hidden desktop's `bin`): the real one would open his
microphone."""
import fcntl
import json
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "face"))
from stage import *  # noqa: F403
from windows import Windows
import telling

grounds, out, scenes = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:] or ["whole", "no", "states", "clear", "session"]
out.mkdir(parents=True, exist_ok=True)
TOOL = HERE.parents[5] / "tools/fast-hand"
WORK = BASE / "way"
KEYS, SLOT = "org.gnome.settings-daemon.plugins.media-keys", "/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/custom0/"
ABOUT = dict.fromkeys(telling.ABOUT)
PICTURE = str(out / "window.png")
SEND = ABOUT | {"kind": "send", "act": "press", "program": "Google Chrome", "title": "WhatsApp - Google Chrome", "keys": ["return"],
                "text": "Yarın 10'da geliyorum.", "picture": PICTURE}
DELETE = ABOUT | {"kind": "delete", "act": "press", "program": "Dosyalar", "keys": ["forwarddelete"], "forever": False, "selected": ["a.txt", "b.txt"]}
DONE = {"end": {"outcome": "done", "exit_code": 0, "typed": 12, "seen": 12, "carried": 24}}
BEGIN = {"begin": True}
# A run that a session has started, as `fasthand.py run` holds the desktop.
SESSION = """
import os, sys, time
from pathlib import Path
sys.path.insert(0, sys.argv[1])
import guard, locks
home = Path(sys.argv[3]); home.mkdir(exist_ok=True); (home / "log").touch()
with locks.alone(sys.argv[2], {"who": "run", "pid": os.getpid(), "home": str(home)}), guard.at_work(home, home / "log"):
    print("holds it", flush=True)
    time.sleep(60)
"""

if not Path(PICTURE).exists():      # without it a question that shows it can rightly not be answered yes
    __import__("PIL.Image").Image.open(grounds / "page.png").crop((900, 0, 2580, 1400)).save(PICTURE)
WORK.mkdir(exist_ok=True)
(WORK / "tool").mkdir(exist_ok=True)
for name, at in (("direct.py", TOOL / "direct.py"), ("fasthand.py", TOOL / "tests/made_up_tool.py")):
    if not (WORK / "tool" / name).exists():
        (WORK / "tool" / name).symlink_to(at)
op = keyboard()
back = Ground(grounds / "editor.png", WORK / "ground.log")
front = Windows(op.bus)
front.known.wait(5)
camera = Camera(*SCREEN)


def setting(schema, name, value):
    subprocess.run(["gsettings", "set", schema, name, value], check=True)


def bind():
    command = (f"env SAID={os.environ.get('SAID', '')} DISPLAY={os.environ['DISPLAY']} XAUTHORITY={os.environ['XAUTHORITY']} MADE_UP={WORK} FASTHAND_HOME={WORK}/home "
               f"prlimit --core=1:1 python3 -B {WORK}/tool/direct.py")
    setting(KEYS, "custom-keybindings", f"['{SLOT}']")
    for name, value in (("name", "hizli el"), ("binding", "<Control><Alt>j"), ("command", command)):
        setting(f"{KEYS}.custom-keybinding:{SLOT}", name, value)
    daemon = subprocess.Popen(["setpriv", "--pdeathsig", "TERM", "/usr/libexec/gsd-media-keys"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(3)
    return daemon


def press():
    """His key; when it went down."""
    for sym in (core.MODS["ctrl"], core.MODS["alt"]):
        op._ks(sym, True)
    t = time.monotonic()
    op._ks(ord("j"), True)
    for sym in (ord("j"), core.MODS["alt"], core.MODS["ctrl"]):
        op._ks(sym, False)
    return t


def ours():
    """The mapped windows of ours, from the X server: [(title, x, y, width, height)]."""
    return [window[1:] for window in mapped()]


def mapped():
    found = []
    for line in subprocess.run(["xwininfo", "-root", "-tree"], capture_output=True, text=True).stdout.splitlines():
        if '"dxb-fast-hand' in line:
            said = subprocess.run(["xwininfo", "-id", line.split()[0]], capture_output=True, text=True).stdout
            if "IsViewable" in said:
                number = {key.strip(): value.strip() for key, _, value in (row.partition(":") for row in said.splitlines())}
                found.append((int(line.split()[0], 16), line.split('"')[1], *(int(number[key]) for key in ("Absolute upper-left X", "Absolute upper-left Y", "Width", "Height"))))
    return found


def has_the_keyboard():
    """The front window by the tool's own list: ours, or the one beneath."""
    active = subprocess.run(["xprop", "-root", "_NET_ACTIVE_WINDOW"], capture_output=True, text=True).stdout.split()[-1]
    return "ours" if active.startswith("0x") and int(active, 16) in [window[0] for window in mapped()] else front.now[0]["title"]


def until(there, seconds=10):
    """How long after `since` it was there; it says so when it was not."""
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if found := there():
            return time.monotonic(), found
        time.sleep(0.005)
    print("   NOT SEEN within", seconds, "s")
    return time.monotonic(), None


def calls(verb):
    noted = WORK / "calls.jsonl"
    return [c for c in map(json.loads, noted.read_text().splitlines()) if c["verb"] == verb] if noted.exists() else []


def play(*steps):
    (WORK / "calls.jsonl").unlink(missing_ok=True)
    (WORK / "play.json").write_text(json.dumps(steps))


def keep(name):
    time.sleep(0.1)
    camera.now.save(out / f"{name}.png")


def at_rest():
    """Nothing of ours runs or stands, and the lock is free."""
    def free():
        with open(BASE / "run/dxb-fast-hand.lock", "a") as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                return True
            except BlockingIOError:
                return False
    return until(lambda: free() and not ours(), 40)[1] is True


def open_box():
    """Press, and wait until the box has the keyboard."""
    t = press()
    seen = until(lambda: has_the_keyboard() == "ours")[0]
    return seen - t


def send(sentence):
    op.type(sentence, method="keysym")
    time.sleep(0.3)
    t = time.monotonic()
    op.key("return", hold=0.02)
    run = until(lambda: calls("run"))[1]
    return run and run[0]["m"] - t


def sign_box():
    return next((window for window in ours() if window[2] == 0), None)


def middle():
    return next((window for window in ours() if window[4] > 250 and window[2] > 0), None)


def click_yes():
    """The right end of the lower row of the question's glass."""
    _, x, y, width, height = middle()
    op.move(x + width - 48 - 80, y + height - 72 - 45)
    time.sleep(0.1)
    t = time.monotonic()
    op.click()
    return t


def whole():
    play(BEGIN, {"sleep": 2}, {"ask": SEND, "for": 120}, {"sleep": 2}, {"ask": DELETE, "for": 120}, {"sleep": 2}, DONE)
    print("before the key, in front:", has_the_keyboard())
    began = press()
    until(lambda: has_the_keyboard() == "ours")
    print(f"key -> the box has the keyboard: {time.monotonic() - began:.2f} s")
    time.sleep(1)
    keep("way-1-kutu")
    print(f"Enter -> the run has started: {send('Bu formu doldur'):.2f} s; in front: {has_the_keyboard()}")
    run = calls("run")[0]
    print("   the run got:", run["argv"][1:], "| line on standard input right:", run["key_length"] == 64 and run["lock_is_right"] and run["stdin_closed"])
    time.sleep(1.2)
    keep("way-2-isaret")
    print("   titles of our windows:", [w[0] for w in ours()], "| the run's mark:", run["mark"], "| in front:", has_the_keyboard())

    _, there = until(middle)
    until(lambda: has_the_keyboard() == "ours")
    time.sleep(2)
    keep("way-3-soru-gonder")
    print("question 1: in front:", has_the_keyboard(), "| the sign:", sign_box() or "away")
    op.key("tab")
    time.sleep(0.2)
    t = time.monotonic()
    op.key("return", hold=0.02)
    answered = until(lambda: calls("socket"))[1]
    print(f"yes after 2 s (Tab, Enter) -> the run has it: {answered[0]['m'] - t:.2f} s, {answered[0]['request']}, right key {answered[0]['key_is_right']}, reply {answered[0]['reply']}")
    time.sleep(0.5)
    print("   in front while it goes on:", has_the_keyboard(), "| the sign:", bool(sign_box()))

    until(middle)
    until(lambda: has_the_keyboard() == "ours")
    time.sleep(25)
    keep("way-4-soru-sil")
    t = click_yes()
    answered = until(lambda: len(calls("socket")) == 2 and calls("socket"))[1]
    print(f"yes after 25 s (a click) -> the run has it: {answered[1]['m'] - t:.2f} s, {answered[1]['request']}, reply {answered[1]['reply']}")
    line = until(lambda: next((w for w in ours() if w[2] > 1000), None))
    print(f"the closing line stands: {line[1]}")
    time.sleep(1)
    keep("way-5-satir")
    print("   in front with the line up:", has_the_keyboard())
    print("   at rest, the lock free:", at_rest(), "| in front:", has_the_keyboard())


def no():
    play(BEGIN, {"sleep": 1}, {"ask": SEND, "for": 120}, DONE)
    open_box()
    time.sleep(0.6)
    send("Mesaji gonder")
    until(middle)
    until(lambda: has_the_keyboard() == "ours")
    time.sleep(1.5)
    t = time.monotonic()
    op.key("escape", hold=0.02)
    answered = until(lambda: calls("socket"))[1]
    print(f"no (Escape) -> the run has it: {answered[0]['m'] - t:.2f} s, {answered[0]['request']}")
    until(lambda: next((w for w in ours() if w[2] > 1000), None))
    print(f"   Escape -> the closing line: {time.monotonic() - t:.2f} s")
    time.sleep(1)
    keep("way-6-hayir")
    print("   at rest:", at_rest(), "| in front:", has_the_keyboard())


def states():
    print("state 2, the box is open:", end=" ")
    play(BEGIN, {"sleep": 30})
    open_box()
    time.sleep(0.8)
    t = press()
    until(lambda: not ours())
    print(f"gone after {time.monotonic() - t:.2f} s, runs started {len(calls('run'))}, at rest {at_rest()}, in front {has_the_keyboard()}")

    print("state 3, the process runs and has not begun:", end=" ")
    play({"sleep": 30})
    open_box()
    time.sleep(0.6)
    send("Bekle")
    time.sleep(0.5)
    t = press()
    until(lambda: next((w for w in ours() if w[2] > 1000), None))
    print(f"the line after {time.monotonic() - t:.2f} s")
    time.sleep(0.9)
    keep("way-7-durdum")
    print("   at rest", at_rest())

    print("state 4, the run works:", end=" ")
    play(BEGIN, {"sleep": 30})
    open_box()
    time.sleep(0.6)
    send("Calis")
    time.sleep(1.5)
    t = press()
    until(lambda: next((w for w in ours() if w[2] > 1000), None))
    print(f"the line after {time.monotonic() - t:.2f} s")

    print("state 5, the line stands:", end=" ")
    time.sleep(1)
    t = press()
    until(lambda: has_the_keyboard() == "ours" and middle())
    time.sleep(0.5)
    print(f"the box after {time.monotonic() - t - 0.5:.2f} s; our windows then: {[w[1:] for w in ours()]}")
    play(BEGIN, {"sleep": 1}, {"ask": SEND, "for": 120})
    time.sleep(0.3)
    send("Sor")
    until(middle)
    until(lambda: has_the_keyboard() == "ours")
    print("state 4b, a question stands:", end=" ")
    time.sleep(1.5)
    t = press()
    until(lambda: next((w for w in ours() if w[2] > 1000), None))
    print(f"the line after {time.monotonic() - t:.2f} s, answers sent: {len(calls('socket'))}, at rest {at_rest()}, in front {has_the_keyboard()}")


def clear():
    play(BEGIN, {"sleep": 2}, {"clear": [2700, 0, 3400, 340]}, {"sleep": 2}, {"clear": None}, {"sleep": 2}, {"clear": [100, 600, 800, 940]}, {"sleep": 1}, DONE)
    open_box()
    time.sleep(0.6)
    send("Temizle")
    started = calls("run")[0]["m"]
    until(sign_box)
    gone = until(lambda: not sign_box())[0]
    back_again = until(sign_box)[0]
    time.sleep(1.6)
    stood = bool(sign_box())
    print(f"clear came about {started + 2:.2f}: the sign was off at +{gone - started - 2:.2f} s, back {back_again - started - 4:.2f} s after `null`; a box elsewhere leaves it: {stood}")
    print("   at rest:", at_rest())


def session():
    its = subprocess.Popen([sys.executable, "-B", "-c", SESSION, str(TOOL), str(BASE / "run/dxb-fast-hand.lock"), str(BASE / "its-home")], stdout=subprocess.PIPE)
    its.stdout.readline()
    play()
    t = press()
    until(lambda: next((w for w in ours() if w[2] > 1000), None))
    print(f"state 6, a session's run has the desktop: the line after {time.monotonic() - t:.2f} s, stop called with {[c['home'] for c in calls('stop')]}, it has ended: {its.poll() is not None}")
    time.sleep(1)
    keep("way-8-oturum")
    print("   the next press opens the box:", round(open_box(), 2), "s")
    op.key("escape")
    print("   at rest:", at_rest())


def killed():
    """The box itself is ended while the run works: by a plain end the run stops; killed, the next press ends the run it has left."""
    for sign, how in ((15, "ended"), (9, "killed")):
        play(BEGIN, {"sleep": 60})
        open_box()
        time.sleep(0.6)
        send("Calis")
        run = calls("run")[0]["pid"]
        time.sleep(1)
        os.kill(json.loads((BASE / "run/dxb-fast-hand.lock").read_text())["pid"], sign)
        t = time.monotonic()
        if sign == 9:
            time.sleep(0.5)
            print("   its run lives on:", Path(f"/proc/{run}").exists(), "| the sign:", bool(sign_box()))
            t = press()
        until(lambda: not Path(f"/proc/{run}").exists())
        print(f"the box {how}: its run was gone after {time.monotonic() - t:.2f} s, stop called {len(calls('stop'))} times, at rest {at_rest()}")


def voice():
    assert shutil.which("pw-record") == str(BASE / "bin/pw-record"), "the real recorder would open his microphone"
    play(BEGIN, {"sleep": 1}, DONE)
    open_box()
    time.sleep(1)
    op._ks(core.NAMED["f8"], True)
    time.sleep(3)
    keep("way-9-dinliyor")
    op._ks(core.NAMED["f8"], False)
    time.sleep(2)
    keep("way-10-yaziyor")
    time.sleep(14)      # the first time its engine loads
    keep("way-11-sozler")
    op.key("return", hold=0.02)
    print("voice: the run was given:", (until(lambda: calls("run"))[1] or [{"argv": [0, None]}])[0]["argv"][1])
    print("   at rest:", at_rest())


daemon = bind()
op.move(600, 900)
op.click()
time.sleep(0.5)
try:
    for scene in scenes:
        print(f"--- {scene}", flush=True)
        {"whole": whole, "no": no, "states": states, "clear": clear, "session": session, "voice": voice, "killed": killed}[scene]()
finally:
    daemon.terminate()
    daemon.wait()
    camera.close()
    front.close()
    back.close()
    op.stop()
