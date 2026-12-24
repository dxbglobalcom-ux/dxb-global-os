"""What the face costs while it is seen: cost.py <base folder of the hidden desktop> [seconds]. Percent of one core, by /proc; the card by
nvidia-smi pmon; frames by the compositor's own count (CLUTTER_SHOW_FPS in shell.log), so they are frames of the screen."""
import re
import sys

from stage import *  # noqa: F403
from face import Face

base, seconds = Path(sys.argv[1]), float(sys.argv[2]) if len(sys.argv) > 2 else 8
TICKS = os.sysconf("SC_CLK_TCK")


def stat(pid):
    try:
        fields = Path(f"/proc/{pid}/stat").read_text().rsplit(")", 1)[1].split()
        return int(fields[1]), (int(fields[11]) + int(fields[12])) / TICKS
    except (OSError, IndexError):
        return None


def ours():
    """The face's process with the web processes under it, and the hidden desktop's shell and X server."""
    parents, names = {}, {}
    for entry in Path("/proc").iterdir():
        if entry.name.isdigit() and (found := stat(entry.name)):
            parents[int(entry.name)] = found[0]
            try:
                names[int(entry.name)] = (entry / "comm").read_text().strip(), (entry / "cmdline").read_bytes(), str(base).encode() in (entry / "environ").read_bytes()
            except OSError:
                pass
    tree = [pid for pid, (_, line, here) in names.items() if b"facewindows.py" in line and here and b"python" in line.split(b"\0")[0]]
    for pid in tree:
        tree += [child for child, parent in parents.items() if parent == pid and child not in tree]
    return tree, *([pid for pid, (name, _, here) in names.items() if name == wanted and here] for wanted in ("gnome-shell", "Xwayland"))


def memory(pids):
    total = 0
    for pid in pids:
        try:
            total += int(re.search(r"^Pss:\s+(\d+)", Path(f"/proc/{pid}/smaps_rollup").read_text(), re.M)[1])
        except OSError:
            pass
    return total / 1024


def measure(label):
    groups = ours()
    before = {pid: stat(pid) for group in groups for pid in group}
    frames, start = (base / "shell.log").read_text().count("frame timings"), time.monotonic()
    card = subprocess.Popen(["nvidia-smi", "pmon", "-c", str(int(seconds) - 1), "-s", "um"], stdout=subprocess.PIPE, text=True)
    loop.run(seconds)
    took = time.monotonic() - start
    shares = [sum(100 * (now[1] - before[pid][1]) / took for pid in group if before[pid] and (now := stat(pid))) for group in groups]
    lines = [line for line in (base / "shell.log").read_text().splitlines() if "frame timings" in line][frames:]
    rates = [re.search(r"([\d.]+) FPS", line)[1] for line in lines]
    share = store = 0
    for line in card.communicate()[0].splitlines():
        fields = line.split()
        if fields and fields[0] != "#" and int(fields[1]) in groups[0]:
            share += 0 if fields[3] == "-" else int(fields[3])
            store = max(store, 0 if fields[9] == "-" else int(fields[9]))
    print(f"{label:28} processor {shares[0]:5.1f} % | shell {shares[1]:.1f} % X {shares[2]:.1f} % | card {share / (int(seconds) - 1):.1f} % {store} MiB | "
          f"memory {memory(groups[0]):.0f} MB | frames/s {' '.join(rates) or 'none'}", flush=True)


loop = Loop()
op = keyboard()
face = Face(stop_key="F9", deliver=loop.deliver)
face.idle()
loop.run(3)
measure("nothing shown")
face.working(0)
loop.run(1.5)
tick, number = time.monotonic(), 0
whole_run = loop.run


def with_seconds(length, until=None):
    """The caller's seconds go on while the sign is measured."""
    global number
    end = time.monotonic() + length
    while time.monotonic() < end:
        number += 1
        face.working(number)
        whole_run(min(1, max(0, end - time.monotonic())))


loop.run = with_seconds
measure("the sign")
loop.run = whole_run
face.idle()
loop.run(1)
box = face.ask(print, print, print)
loop.run(1.5)
measure("the box, empty")
op._ks(core.NAMED["f8"], True)
loop.run(0.2)


def speaking(length, until=None):
    end = time.monotonic() + length
    while time.monotonic() < end:
        box.level(abs((time.monotonic() * 2.3) % 2 - 1))
        whole_run(1 / 15)


loop.run = speaking
measure("the box, he speaks")
loop.run = whole_run
op._ks(core.NAMED["f8"], False)
face.gone(lambda there: None)
loop.run(1)
face.question("teklif.pdf masaüstünde zaten var. Üzerine yazılsın mı?", 60, print)
loop.run(1.5)
measure("the question")
face.close()
loop.run(2)
measure("nothing shown, afterwards")
op.stop()
