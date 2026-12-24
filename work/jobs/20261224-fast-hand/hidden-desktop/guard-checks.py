"""Freezes real runs of the command line on the hidden desktop and looks at what is left: the guard's measurement.

  inside.sh <base> python3 -B guard-checks.py [stopped|held|unguarded|others|load] ...

The tests' fake brain writes the lines, the hand is the real one. The hidden desktop must be the one behind bwrap
(README.md): the editor is started by that desktop itself, not by this program.
"""
import json
import os
import random
import shutil
import signal
import subprocess
import sys
import time

from rehearse import CTRL, H, TOOL, click, keep, key, quiet_desktop

HOME = H + "/tool-home"         # a home of the tool's own, for the fake brain
TEXT = "bugun hava cok guzel ve yolda yuruyoruz sonra eve donup cay iciyoruz hep birlikte aksam olunca"
WHOLE = [[f'type "{TEXT}"']]

# `fasthand.py` itself. CALL, if given: this call of the operator (its name, what it is told, which time) never comes back
# and keeps the interpreter, as the freeze of the trial did; the moment goes to `stuck`. At a normal end it says how late
# its signs of life and its keys were at the worst.
PROGRAM = """
import ctypes, json, os, sys, time
TOOL, CALL, GUARDED = json.loads(sys.argv.pop(1))
sys.path.insert(0, TOOL)
import desktop, fasthand, guard, sign

if CALL:
    name, said, left = CALL
    call = getattr(desktop.core.Operator, name)
    def counted(op, *words):
        global left
        call(op, *words)
        left -= list(words) == said
        if not left:
            open(os.environ["FASTHAND_HOME"] + "/stuck", "w").write(str(time.monotonic()))
            lock = ctypes.create_string_buffer(64)
            for _ in range(2):
                ctypes.PyDLL(None).pthread_mutex_lock(lock)
    setattr(desktop.core.Operator, name, counted)
if not GUARDED:
    guard.start = lambda log: None

class Timed(sign.Sign):
    beat, gap, longest, began = None, 0, {}, {}     # longest: by the time they were given; a hold has none
    def alive(self):
        now = time.monotonic()
        Timed.gap, Timed.beat = max(Timed.gap, now - (Timed.beat or now)), now
        super().alive()
    def down(self, name, within=None):
        Timed.began[name] = within, time.monotonic()
        super().down(name, within)
    def up(self, name):
        super().up(name)
        within, began = Timed.began.pop(name)
        Timed.longest[within] = max(Timed.longest.get(within, 0), time.monotonic() - began)
guard.Sign = Timed
code = fasthand.main()
down = ", ".join(f"{longest:.3f} s of {within}" for within, longest in Timed.longest.items() if within)
print(f"signs of life at most {Timed.gap:.3f} s apart; longest down: {down}", file=sys.stderr)
sys.exit(code)
"""
results = []


def report(ok, text):
    results.append(ok)
    print("ok    " if ok else "NOT OK", text, flush=True)


def editor(before=""):
    """The text editor on a new file; gives what stands in it now."""
    quiet_desktop()
    path = f"{H}/guard-{time.time():.0f}.txt"
    with open(path, "w") as file:
        file.write(before)
    subprocess.run(["gapplication", "launch", "org.gnome.TextEditor", f"file://{path}"], check=True)
    time.sleep(3)
    click(1700, 800)

    def text():
        key(CTRL, ord("s"))
        time.sleep(.8)
        with open(path) as file:
            return file.read().removesuffix("\n")
    return text


def environment():
    brain = json.dumps([sys.executable, "-B", TOOL + "/tests/fake_brain.py"])
    return os.environ | {"FASTHAND_HOME": HOME, "FASTHAND_BRAIN_COMMAND": brain}


def tool(*words):
    return subprocess.run([sys.executable, "-B", TOOL + "/fasthand.py", *words], env=environment(), capture_output=True,
                          text=True).returncode


def real_run(lines, stuck=None, guarded=True):
    tool("down")
    shutil.rmtree(HOME, ignore_errors=True)
    os.makedirs(HOME, exist_ok=True)
    with open(HOME + "/script.json", "w") as file:
        json.dump({"script": lines, "delay": 1}, file)
    return subprocess.Popen([sys.executable, "-B", "-c", PROGRAM, json.dumps([TOOL, stuck, guarded]), "run", "yaz",
                             "--approve", "return"], env=environment(), text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def until(condition, run):
    while not (value := condition()):
        if run.poll() is not None:
            raise SystemExit(f"the run ended too early: {run.communicate()}")
        time.sleep(.02)
    return value


def log():
    logs = HOME + "/logs"
    for name in os.listdir(logs) if os.path.isdir(logs) else ():
        if name.endswith(".jsonl"):
            with open(f"{logs}/{name}") as file:
                return [json.loads(row) for row in file]
    return []


def stop_it(run):
    """SIGSTOP somewhere in the middle of the text; the moment."""
    until(lambda: any(row["ev"] == "line" for row in log()), run)
    time.sleep(random.uniform(1.0, 4.0))
    run.send_signal(signal.SIGSTOP)
    return time.monotonic()


def stuck_at(run):
    until(lambda: os.path.exists(HOME + "/stuck") and os.path.getsize(HOME + "/stuck"), run)
    with open(HOME + "/stuck") as file:
        return float(file.read())


def aftermath(run, since, guarded=True):
    """It is gone: `(whether the record is right, how it ended)`."""
    run.wait(60)
    took, rows = time.monotonic() - since, log()
    error, end = rows[-2:]
    stacks = ""     # a run without a guard is not armed to write any
    if error["stacks"]:
        with open(error["stacks"]) as file:
            stacks = file.read()
    guards = subprocess.run(["pgrep", "-f", f"guard.py .*{HOME}"], capture_output=True, text=True).stdout.split()
    right = (error["code"], end["outcome"], end["exit_code"]) == ("frozen", "frozen", 128 - run.returncode) and not guards
    right = right and ("most recent call first" in stacks) is guarded
    return right, (f"{took:.1f} s to the end, exit {run.returncode}; {error['message'].split('outside: ')[1]!r}; "
                   f"{stacks.count('hread 0x')} stacks")


def split(arrived):
    """`(letters asked for, letters unasked)`: the last asked one again and again; `None`: something else arrived."""
    for asked in range(len(TEXT), 0, -1):
        more = arrived[asked:]
        if arrived.startswith(TEXT[:asked]) and set(more) <= {TEXT[asked - 1]}:
            return asked, len(more)
    return None


def freeze(label, wait_for_it, stuck=None, guarded=True):
    """One frozen `type`; what arrived; and one plain z afterwards, which shows whether anything is still down."""
    text = editor()
    run = real_run(WHOLE, stuck, guarded)
    since = wait_for_it(run)
    stopped = ""
    if not guarded:
        time.sleep(1)
        stopped = f"`stop` gave {tool('stop')}; "
    right, how = aftermath(run, since, guarded)
    time.sleep(.3)
    key(ord("z"))
    time.sleep(1)       # a key that is still down would go on
    arrived = text()
    letters = split(arrived.removesuffix("z"))
    clean = arrived.endswith("z") and not arrived.endswith("zz")
    report(right and clean and letters is not None,
           f"{label}: {stopped}{how}; {letters[0] if letters else '?'} letters asked for, {letters[1] if letters else '?'} "
           f"unasked; the z {'arrived as it is' if clean else 'did NOT arrive as it is'}" + ("" if letters else f" {arrived!r}"))


def stopped():
    for n in range(8):
        freeze(f"stopped {n + 1}", stop_it)


def held():
    for n in (1, 3, 5):
        freeze(f"interpreter held, u down ({n}. time)", stuck_at, ["_ks", [ord("u"), True], n])


def unguarded():
    for n in range(2):
        freeze(f"stopped, no guard {n + 1}", stop_it, guarded=False)
    freeze("interpreter held, u down, no guard", stuck_at, ["_ks", [ord("u"), True], 3], guarded=False)


def others():
    """What else can be down when it freezes: ctrl before a paste, a held shift, the button of a drag."""
    for label, lines, stuck in (
            ("ctrl down for a paste", [['type "ğ"']], ["_ks", [CTRL, True], 1]),
            ("shift held by a hold line", [["hold shift", "press right"]], ["_ks", [0xFF53, True], 1])):
        text = editor()
        run = real_run(lines, stuck)
        right, how = aftermath(run, stuck_at(run))
        key(ord("z"))
        arrived = text()
        report(right and arrived == "z", f"{label}: {how}; then z: {arrived!r}")
    text = editor("0123456789" * 12 + "\n")
    run = real_run([["drag 300 60 500 60"]], ["button", ["left", True], 1])
    right, how = aftermath(run, stuck_at(run))
    keep.move(1400, 300)        # a button still down would select on the way
    time.sleep(.3)
    key(0xFF57)
    key(ord("z"))
    arrived = text()
    report(right and arrived.replace("z", "") == "0123456789" * 12, f"a button down: {how}; the text afterwards {arrived!r}")


def load():
    """Healthy runs, the machine idle and then with two and with eight busy processes for every processor: how near they come to the bounds."""
    for busy in (0, 2 * os.cpu_count(), 8 * os.cpu_count()):
        burners = [subprocess.Popen([sys.executable, "-c", "while True: pass"]) for _ in range(busy)]
        try:
            for _ in range(2):
                text = editor()
                run = real_run([[f'type "{TEXT[:60]}"', "press return", "hold shift", "wait 4000", "press a", "release shift",
                                 'type "ğü"', "click 850 400", "drag 850 400 900 400", "scroll 850 400 0 240"]])
                out, err = run.communicate()
                arrived, wanted = text(), TEXT[:60] + "\nAğü"
                report(run.returncode == 0 and arrived == wanted,
                       f"healthy, {busy} busy processes: exit {run.returncode}; {err.strip().splitlines()[-1]}"
                       + ("" if arrived == wanted else f"; {arrived!r}"))
        finally:
            for burner in burners:
                burner.kill()
                burner.wait()


if __name__ == "__main__":
    for name in sys.argv[1:] or ("stopped", "held", "unguarded", "others", "load"):
        print(f"-- {name}", flush=True)
        {"stopped": stopped, "held": held, "unguarded": unguarded, "others": others, "load": load}[name]()
    tool("down")
    quiet_desktop()
    print(f"{sum(results)} of {len(results)} ok")
