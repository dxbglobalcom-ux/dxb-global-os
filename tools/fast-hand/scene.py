"""The scene guard: is the screen still the one a line was planned on?

Pure: it knows no clock and no screen, only the looks it is given. A picture is reduced
to a grid of grey cells, so that a focus ring or typed letters change little and an
opened window changes much. Places that move by themselves (a video, a running
terminal) are left out of the comparison.
"""
from collections import deque
from dataclasses import dataclass

from PIL import Image, ImageChops

GRID = (172, 72)
CELLS = GRID[0] * GRID[1]
CELL_CHANGED = 12          # grey levels
PICTURE_CHANGED = 0.015    # share of all cells
POPUP = (5, 10)            # cells: a changed patch at least this wide and this high
PATCH_GAP = 2              # cells: changes this near belong to one patch
RESTLESS_PAIRS = 5         # changes inside the window below
RESTLESS_WINDOW_S = 2.0
HISTORY_S = 10.0           # how far back a look may still be planned on
PLANS_KEPT = 600           # a minute of frames at ten a second

_CHANGED = [255 if level >= CELL_CHANGED else 0 for level in range(256)]
_RESTLESS = [255 if count >= RESTLESS_PAIRS else 0 for count in range(256)]
_ONE = [1 if level else 0 for level in range(256)]


def _marked(mask):
    return mask.histogram()[255]


def _popped_up(mask):
    """Whether a changed patch has the shape of a menu. A white menu on a white window
    changes few cells (measured in Files: 0.4 to 2 %), only its letters show, but it is
    high, where a typed line, a focus ring or a selected row is flat."""
    marks = mask.load()
    left = {(x, y) for x in range(GRID[0]) for y in range(GRID[1]) if marks[x, y]}
    near = range(-PATCH_GAP, PATCH_GAP + 1)
    while left:
        patch = [left.pop()]
        for x, y in patch:  # grows while it is walked
            neighbours = {(x + dx, y + dy) for dx in near for dy in near} & left
            left -= neighbours
            patch.extend(neighbours)
        if all(max(side) - min(side) + 1 >= least for side, least in zip(zip(*patch), POPUP)):
            return True
    return False


@dataclass(frozen=True)
class _Scene:
    """What must stay the same: the cells, not the picture, so that hundreds can be kept."""
    cells: Image.Image
    size: tuple[int, int]
    front: str | None
    overview: bool | None
    restless: Image.Image


class SceneGuard:
    def __init__(self):
        self._plans = {}
        self._changes = deque()  # (time of the later look, cells that changed since the look before)
        self._last = None        # (picture, cells) of the newest look: looks often share a picture

    def observe(self, look):
        """Feed one look, in time order."""
        before = self._last
        cells = self._cells(look.picture)
        if before is not None and before[1] is not cells:
            self._changes.append((look.t, self._changed_cells(before[1], cells)))
        while self._changes and self._changes[0][0] < look.t - HISTORY_S:
            self._changes.popleft()
        self._last = (look.picture, cells)

    def planned(self, seq, look):
        """The frame `seq` shows this look."""
        self._plans[seq] = self.scene(look)
        while len(self._plans) > PLANS_KEPT:
            del self._plans[next(iter(self._plans))]

    def changed(self, seq, look, keys):
        """Why `look` is no longer the scene of the frame `seq`, or `None`.
        `keys`: the line to be judged presses keys and has no point."""
        plan = self._plans.get(seq)
        return "unknown_frame" if plan is None else self.differs(plan, look, keys)

    def scene(self, look):
        """The look as a scene to compare later looks with (for `differs`)."""
        return _Scene(self._cells(look.picture), look.picture.size, look.front, look.overview,
                      self._restless(look.t))

    def differs(self, scene, look, keys):
        """As `changed`, against a scene kept by the caller."""
        if look.overview is not scene.overview:
            return "overview"
        if keys and look.overview is True:
            return None  # in the overview keys only go to its search
        if look.front != scene.front:
            return "front"
        if look.picture.size != scene.size:
            return "size"
        if _marked(scene.restless) * 2 > CELLS:
            return "restless"
        moved = ImageChops.subtract(self._changed_cells(scene.cells, self._cells(look.picture)), scene.restless)
        return "picture" if _marked(moved) >= PICTURE_CHANGED * CELLS or _popped_up(moved) else None

    def still(self, before, now):
        """Nothing moved between two looks but what moves by itself."""
        a, b = self._cells(before.picture), self._cells(now.picture)
        if a is b:
            return True
        return not _marked(ImageChops.subtract(self._changed_cells(a, b), self._restless(now.t)))

    def _cells(self, picture):
        if self._last is not None and self._last[0] is picture:
            return self._last[1]
        return picture.convert("L").resize(GRID, Image.Resampling.BOX)

    @staticmethod
    def _changed_cells(a, b):
        return ImageChops.difference(a, b).point(_CHANGED)

    def _restless(self, at):
        """Cells that changed again and again in the time before `at`."""
        counts = Image.new("L", GRID)
        for stamp, cells in self._changes:
            if at - RESTLESS_WINDOW_S <= stamp <= at:
                counts = ImageChops.add(counts, cells.point(_ONE))
        return counts.point(_RESTLESS)
