"""frontwindow.py and the way through a file window on the hidden desktop, without a brain: what is read, how fast, and that Return saves."""
import asyncio, subprocess, time
from pathlib import Path
from rehearse import CTRL, key, quiet_desktop, start, H, keep
import filewindow
from windows import Windows
DOWN, TAB, RET, ESC, UP = 0xFF54, 0xFF09, 0xFF0D, 0xFF1B, 0xFF52
quiet_desktop(); w = Windows(keep.bus); time.sleep(.5); f = w.front
def show(what, *methods):
    for m in methods:
        t = time.monotonic(); got = getattr(f, m)(); print(f"{what:28} {m:12} {got!r:.170}  {time.monotonic() - t:.3f} s", flush=True)
def typed(text):
    for c in text: key(ord(c))
B = Path(H, "dxb-bench"); (B / "aaa").mkdir(exist_ok=True); (B / "old.txt").write_text("x\n"); (B / "fresh.txt").unlink(missing_ok=True)
print("front", w.now)
show("nothing open", "dialog", "focused", "document")
start("nautilus", "--new-window", str(B)); key(DOWN); show("files", "dialog", "focused", "document")
key(0xFFE1, 0xFFC7); time.sleep(1); show("menu", "dialog", "focused"); print("   front with a menu", w.now[0])
for _ in range(9): key(UP); time.sleep(.15); show("  up", "focused")
key(ESC); time.sleep(.5)
subprocess.run(["gapplication", "launch", "org.gnome.TextEditor"]); time.sleep(3); typed("hello")
show("editor", "dialog", "focused", "document")
key(CTRL, ord("w")); time.sleep(1); show("save changes?", "dialog", "focused"); key(ESC); time.sleep(.6)
async def hand(step, field):
    assert field is None or f.has_the_keys(field), field
    if step.verb == "press": key(*[{"ctrl": CTRL, "return": RET}.get(k) or ord(k) for k in step.keys])
    else:
        t = time.monotonic()
        for c in step.text: assert f.has_the_keys(field), (field, c); key(ord(c))
def fill(path):
    key(CTRL, ord("s")); time.sleep(2); t = time.monotonic()
    place, name = filewindow.parts(Path(path), f.file_window())
    asyncio.run(filewindow.fill_in(place, name, look=f.file_window, edit_name=f.edit_name, hand=hand))
    print("filled in", round(time.monotonic() - t, 2), "s"); show("filled", "file_window", "dialog", "focused")
fill(B / "aaa" / "x.txt"); key(ESC); time.sleep(.7)
fill(B / "old.txt"); key(RET); time.sleep(1); show("return on an old file", "dialog", "file_window"); key(ESC); time.sleep(.5)
key(CTRL, ord("l")); time.sleep(.3); typed("/tmp"); key(RET); time.sleep(.6); show("in /tmp", "file_window"); key(ESC); time.sleep(.6)
t = time.monotonic(); n = 0
while time.monotonic() - t < 2: f.has_the_keys("name"); n += 1
print("has_the_keys", round(2 / n * 1000, 2), "ms")
fill(B / "fresh.txt"); key(RET); time.sleep(1.2); print("on the disk", sorted(str(p.relative_to(B)) for p in B.rglob("*.txt")), (B / "fresh.txt").read_text())
w.close(); quiet_desktop()
