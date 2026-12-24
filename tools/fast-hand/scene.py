"""The scene guard: is the screen still the one a line was planned on?

Pure: it knows no clock and no screen, only the looks it is given. A picture is reduced
to a grid of grey cells, so that a focus ring or typed letters change little and an
opened window changes much. Places that move by themselves (a video, a running
terminal) are left out of the comparison. The place around a point is compared by itself,
in finer squares: what stands under a click matters more than the rest.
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
SQUARE = 4                 # screen pixels: the side of a square of the finer comparison
PLACE = (20, 8)            # squares around a point: 80 x 32 screen pixels, a button or a field
SQUARE_CHANGED = 32        # grey levels: a button that shades under the pointer changes by up to 24 (measured)
PLACE_CHANGED = 0.05       # share of its squares
LARGEST_LIST = 0.4         # share of the screen: what popped up over more of it is no list of suggestions
RESTLESS_PAIRS = 5         # changes inside the window below
RESTLESS_WINDOW_S = 2.0
HISTORY_S = 10.0           # how far back a look may still be planned on
TITLE_LETTERS = 60         # a log is no place for whole titles
PLANS_KEPT = 600           # a minute of frames at ten a second

_CHANGED = [255 if level >= CELL_CHANGED else 0 for level in range(256)]
_SQUARE_CHANGED = [255 if level >= SQUARE_CHANGED else 0 for level in range(256)]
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


def _window(look):
    """What a look or a scene knows of the front window, for the log."""
    return {"front": look.front, "place": look.place, "title": look.title[:TITLE_LETTERS], "silent": list(look.silent)}


@dataclass(frozen=True)
class _Scene:
    """What must stay the same: the cells, not the picture, so that hundreds can be kept."""
    cells: Image.Image
    squares: Image.Image
    size: tuple[int, int]
    front: str | None
    place: str | None
    overview: bool | None
    restless: Image.Image
    title: str
    silent: tuple[str, ...]


class SceneGuard:
    def __init__(self):
        self._plans = {}
        self._followed = {}      # seq -> the scene our own hand has made of it, for lines that press keys
        self._changes = deque()  # (time of the later look, cells that changed since the look before)
        self._alike = False      # the newest two looks show the same everywhere
        self.front_change = None    # the windows of the last answer `front`, for the log
        self._last = None        # (picture, cells, squares) of the newest look: looks often share a picture

    def observe(self, look):
        """Feed one look, in time order."""
        before = self._last
        cells, squares = self._seen(look.picture)
        self._alike = before is not None and before[1] is cells
        if before is not None and before[1] is not cells:
            changed = self._changed_cells(before[1], cells)
            self._changes.append((look.t, changed))
            self._alike = not _marked(changed)
        while self._changes and self._changes[0][0] < look.t - HISTORY_S:
            self._changes.popleft()
        self._last = (look.picture, cells, squares)

    def stands_still(self):
        """A step has run its course. When the newest two pictures are alike everywhere, what moved before (a window
        that opened, the overview) was the step's own doing, and no place counts as restless for it."""
        if self._alike:
            self._changes.clear()

    def planned(self, seq, look):
        """The frame `seq` shows this look."""
        self._plans[seq] = self.scene(look)
        while len(self._plans) > PLANS_KEPT:
            oldest = next(iter(self._plans))
            del self._plans[oldest]
            self._followed.pop(oldest, None)

    def follow(self, seq, look):
        """What the front window shows now is our own doing: no news to the frame's later lines that press keys."""
        self._followed[seq] = self.scene(look)

    def changed(self, seq, look, keys):
        """Why `look` is no longer the scene of the frame `seq`, or `None`.
        `keys`: the line to be judged presses keys and has no point."""
        plan = keys and self._followed.get(seq) or self._plans.get(seq)
        return "unknown_frame" if plan is None else self.differs(plan, look, keys)

    def place_changed(self, seq, look, point):
        """Whether the place around a screen pixel looks different from the frame `seq`."""
        plan = self._plans.get(seq)
        return plan is None or self.place_differs(plan, look, point)

    def size(self, seq):
        """The screen's size when the frame `seq` was taken, or `None`."""
        plan = self._plans.get(seq)
        return plan and plan.size

    def scene(self, look, lively=None):
        """The look as a scene to compare later looks with (for `differs`). `lively`: an area
        (of `area_changed`) that may go on changing, as a place that moves by itself."""
        restless = self._restless(look.t)
        if lively:
            restless.paste(255, lively)
        return _Scene(*self._seen(look.picture), look.picture.size, look.front, look.place, look.overview, restless,
                      look.title, look.silent)

    def differs(self, scene, look, keys):
        """As `changed`, against a scene kept by the caller."""
        if look.overview is not scene.overview:
            return "overview"
        if keys and look.overview is True and look.searching is not False:
            # In the overview keys only go to its search, unless a menu has taken them, or nobody knows.
            return None if look.searching else "overview"
        if why := self.window_differs(scene, look):
            return why
        if look.picture.size != scene.size:
            return "size"
        if _marked(scene.restless) * 2 > CELLS:
            return "restless"
        moved = self._moved(scene, look)
        return "picture" if _marked(moved) >= PICTURE_CHANGED * CELLS or _popped_up(moved) else None

    def window_differs(self, scene, look):
        """As `differs`, but whatever the front window itself shows does not count."""
        if look.overview is not scene.overview:
            return "overview"
        if look.front is None or (look.front, look.place) != (scene.front, scene.place):
            self.front_change = {"before": _window(scene), "after": _window(look), "told_by": "accessibility"}
            return "front"
        return None

    def area_changed(self, scene, look, lively=None):
        """The box around all that differs and the `lively` area of before, or `None` when it
        is too large for a list."""
        moved = self._moved(scene, look)
        if lively:
            moved.paste(255, lively)
        left, top, right, bottom = moved.getbbox()
        return (left, top, right, bottom) if (right - left) * (bottom - top) <= LARGEST_LIST * CELLS else None

    def _moved(self, scene, look):
        return ImageChops.subtract(self._changed_cells(scene.cells, self._seen(look.picture)[0]), scene.restless)

    def place_differs(self, scene, look, point):
        """As `place_changed`, against a scene kept by the caller."""
        if look.picture.size != scene.size:
            return True
        cell = tuple(at * cells // side for at, cells, side in zip(point, GRID, scene.size))
        if scene.restless.getpixel(cell):
            return False
        (x, y), (width, height) = (at // SQUARE for at in point), scene.squares.size
        box = (max(x - PLACE[0] // 2, 0), max(y - PLACE[1] // 2, 0),
               min(x + PLACE[0] // 2, width), min(y + PLACE[1] // 2, height))
        before, now = scene.squares.crop(box), self._seen(look.picture)[1].crop(box)
        moved = ImageChops.difference(before, now).point(_SQUARE_CHANGED)
        return _marked(moved) >= PLACE_CHANGED * moved.width * moved.height

    def still(self, before, now):
        """Nothing moved between two looks but what moves by itself."""
        a, b = self._seen(before.picture)[0], self._seen(now.picture)[0]
        if a is b:
            return True
        return not _marked(ImageChops.subtract(self._changed_cells(a, b), self._restless(now.t)))

    def _seen(self, picture):
        """`(cells, squares)` of a picture."""
        last = self._last       # once: the hand's thread asks here too while the looks go on
        if last is not None and last[0] is picture:
            return last[1:]
        grey = picture.convert("L")
        return grey.resize(GRID, Image.Resampling.BOX), grey.reduce(SQUARE)

    @staticmethod
    def _changed_cells(a, b):
        return ImageChops.difference(a, b).point(_CHANGED)

    def _restless(self, at):
        """Cells that changed again and again in the time before `at`."""
        counts = Image.new("L", GRID)
        for stamp, cells in list(self._changes):    # a copy: the looks go on while the hand's thread asks
            if at - RESTLESS_WINDOW_S <= stamp <= at:
                counts = ImageChops.add(counts, cells.point(_ONE))
        return counts.point(_RESTLESS)
