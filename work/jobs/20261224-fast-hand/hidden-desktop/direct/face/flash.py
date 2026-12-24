"""Whether any single picture of the screen shows what it must not while a window comes or goes, on the white page: flash.py <grounds folder>
Black boards (a window without its first picture), and when the first picture of ours is seen after the call."""
import sys
from types import SimpleNamespace as Line

import numpy

from stage import *  # noqa: F403
from face import Face

op, loop = keyboard(), Loop()
back = Ground(f"{sys.argv[1]}/page.png", "/tmp/fh5/ground.log")
face = Face(stop_key="F9", deliver=loop.deliver)
face.idle()
loop.run(1)


def film(label, area, come, go, times=5):
    boards, seen, count = 0, [], 0
    for _ in range(times):
        camera = Camera(*area)
        loop.run(0.15)
        empty, start = numpy.asarray(camera.now).astype(int), time.monotonic()
        come()
        loop.run(1.5)
        go()
        loop.run(1)
        camera.close()
        for t, picture in camera.frames:
            now = numpy.asarray(picture).astype(int)
            black = (now.max(axis=2) < 6) & (empty.max(axis=2) > 200)
            boards += black.mean() > 0.02
            count += 1
        seen.append(next(t - start for t, picture in camera.frames if t > start and (abs(numpy.asarray(picture).astype(int) - empty).max(axis=2) > 12).mean() > 0.02))
    print(f"{label}: {count} pictures, black boards {boards}, first seen after {sorted(seen)[len(seen) // 2]:.2f} s (median), {max(seen):.2f} at most", flush=True)


film("box", (1270, 440, 900, 420), lambda: face.ask(print, print, print), lambda: face.gone(lambda there: None))
film("question", (1370, 520, 700, 400), lambda: face.question("teklif.pdf masaüstünde zaten var. Üzerine yazılsın mı?", 15, print), lambda: face.gone(lambda there: None))
film("sign", (2740, 33, 500, 90), lambda: face.working(3), face.idle)
film("closing line", (2640, 1240, 800, 200), lambda: face.closing(Line(text="Altı oyun açıldı", good=True)), lambda: loop.run(5.5), 2)
face.close()
back.close()
op.stop()
