"""What the guard, the seat and the typist of a run compare, and what they find: written beside the run, nothing is changed.

  spy.sh makes a copy of the tool that loads this; FH_TREE=<that copy>. The rows go to $XDG_RUNTIME_DIR/spy.jsonl, pictures to spy/.
"""
import json
import os
from pathlib import Path
import time

from PIL import ImageChops

import desk
import grid
import scene
import seat
import typist

OUT = Path(os.environ["XDG_RUNTIME_DIR"], "spy.jsonl")
PICTURES = Path(os.environ["XDG_RUNTIME_DIR"], "spy")
PICTURES.mkdir(exist_ok=True)
N = [0]


def note(what, **more):
    with open(OUT, "a") as out:
        out.write(json.dumps({"m": round(time.monotonic(), 3), "what": what, **more}, ensure_ascii=False, default=str) + "\n")


def cells(mask, size):
    box = mask.getbbox()
    return grid.marked(mask), box and [at * side // n for at, side, n in zip(box, size * 2, grid.GRID * 2)]


def keep(name, picture):
    N[0] += 1
    path = PICTURES / f"{os.getpid()}-{N[0]:03}-{name}.png"
    picture.save(path)
    return path.name


same = scene.SceneGuard.same
def spied_same(self, kept, look):
    found = same(self, kept, look)
    if not found and getattr(self, "_for_a_yes", False):
        now = self._seen(look.picture)[1]
        ink = ImageChops.darker(grid.ink(kept.squares, now), ImageChops.darker(kept.seen, grid.seen_of(look)))
        note("the yes is spent", cells=cells(ink, look.picture.size), window=self.window_differs(kept, look), title=[kept.title, look.title],
             asked=keep("asked", kept.squares), now=keep("now", now))
    return found
scene.SceneGuard.same = spied_same

not_as_asked = scene.SceneGuard.not_as_asked
def spied(self, kept, look, points):
    self._for_a_yes = True
    try:
        return not_as_asked(self, kept, look, points)
    finally:
        self._for_a_yes = False
scene.SceneGuard.not_as_asked = spied

near = typist.Typist._near_the_field
typist.Typist._near_told = None
def spied_near(self, patches):
    found = near(self, patches)
    if patches and not found and self._near_told != patches:
        self._near_told = patches
        note("letters that do not count", patches=patches[:12], number=len(patches), near=self._near, last=self.last)
    if found:
        note("letters that count", patches=patches[:12], near=self._near, last=self.last)
    return found
typist.Typist._near_the_field = spied_near

lost = seat.Seat.lost
def spied_lost(self, his=False):
    if self._window is not None:
        import traceback
        note("the seat is lost", his=his, window=self._window, by=[f"{f.name}:{f.lineno}" for f in traceback.extract_stack(limit=4)][:-1])
    return lost(self, his)
seat.Seat.lost = spied_lost

given = seat.Seat.given
def spied_given(self, look, clicked=True):
    given(self, look, clicked)
    note("the seat is given", window=look.holder, program=look.program, title=look.title[:50], clicked=clicked)
seat.Seat.given = spied_given

if hasattr(scene.SceneGuard, "yes_differs"):        # the copy in which the repair is tried
    yes_differs = scene.SceneGuard.yes_differs
    def spied_yes(self, kept, look, points=(), whole=False, ours=()):
        found = yes_differs(self, kept, look, points, whole, ours)
        if found:
            news = self._standing_news(kept, look)[0]
            note("the yes is spent", why=found, cells=cells(news, look.picture.size), points=points, whole=whole,
                 asked=keep("asked", kept.squares), now=keep("now", self._seen(look.picture)[1]))
        return found
    scene.SceneGuard.yes_differs = spied_yes
