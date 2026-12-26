"""What his Chrome would tell if it were started with --force-renderer-accessibility, and what that costs. The tool must work without it.

  desk.sh run python3 -B inside.py
"""
from scenes import *

SITES = {"wikipedia": ("https://www.wikipedia.org/", "input#searchInput"), "youtube": ("https://www.youtube.com/results?search_query=kahve", "input[name=search_query]"),
         "chat": (f"file://{HERE}/yazisma.html#still", "#t"), "form": (f"file://{HERE.parent}/pages/bilet.html", "input")}


def memory():
    total = 0
    for process in Path("/proc").iterdir():
        try:
            if b"--user-data-dir=/home/dxb/chrome" in (process / "cmdline").read_bytes():
                total += next(int(line.split()[1]) for line in (process / "smaps_rollup").read_text().splitlines() if line.startswith("Pss:"))
        except (OSError, ValueError, StopIteration):
            continue
    return round(total / 1024)


def where(site, selector):
    """The middle of the first such thing, in screen pixels: the page tells where it sees the mouse."""
    ask_page(site, "addEventListener('mousemove',e=>window.__at=[e.clientX,e.clientY],true);1")
    left, top, _, _ = look().area
    x, y = left + 700, top + 600
    for _ in range(2):
        keep.move(x - 3, y)
        time.sleep(.2)
        keep.move(x, y)
        time.sleep(.3)
        seen, wanted = json.loads(ask_page(site, f"JSON.stringify([window.__at,(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector('{selector}').getBoundingClientRect())])"))
        x, y = round(x + wanted[0] - seen[0]), round(y + wanted[1] - seen[1])
    return x, y


for flags in ((), ("--force-renderer-accessibility",)):
    say("=====", flags or "as his Chrome is started today")
    for name, (address, selector) in SITES.items():
        bare()
        fresh_chrome()
        began = time.time()
        chrome(*flags, address, wait=1)
        part = address.split("/")[2] or address.rpartition("/")[2].partition("#")[0]
        until(lambda: ask_page(part, "document.readyState") == "complete", 25, .1)
        ready = time.time() - began
        time.sleep(4)
        x, y = where(part, selector)
        left, top, _, _ = look().area
        t = time.monotonic()
        under = cam.keyboard.under(x - left, y - top)
        names = cam.keyboard.names_under(x - left, y - top)
        t = time.monotonic() - t
        click(x, y)
        time.sleep(.5)
        his_typing("ab")
        time.sleep(.4)
        t2 = time.monotonic()
        field = cam.keyboard.field()
        t2 = time.monotonic() - t2
        say(name, f"ready {ready:.1f} s, {memory()} MB", "| under the point:", under, names[:2], f"{t:.2f} s", "| the field:", field and (field.role, field.name[:40], (field.text or "")[:20]), f"{t2:.2f} s")
bare()
cam.__exit__()
keep.stop()
