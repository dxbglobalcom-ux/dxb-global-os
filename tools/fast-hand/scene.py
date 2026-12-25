"""The scene guard: is the screen still the one a line was planned on?

Pure: it knows no clock and no screen, only the looks it is given. A picture is reduced
to a grid of grey cells, so that a focus ring or typed letters change little and an
opened window changes much. Places that move by themselves (a video, a running
terminal) are left out of the comparison. The place around a point is compared by itself,
in finer squares: what stands under a click matters more than the rest.

What another window shows is no news: only the window in front is compared, and what stands on top at the point of a click. Once
the guard is told what the hand does (`acted`), it also counts ink: cells whose finer squares have changed, which sees thin letters.
"""
from dataclasses import dataclass, replace
import math

from PIL import Image, ImageChops, ImageStat

from front import top_at
import grid
from grid import CELLS, CHANGED_SQUARES, GRID, SQUARE
from moving import Moving

PICTURE_CHANGED = 0.015    # share of all cells
PLACE = (20, 8)            # squares around a point: 80 x 32 screen pixels, a button or a field
PLACE_CHANGED = 0.05       # share of its squares
LARGEST_LIST = 0.4         # share of the screen: what popped up over more of it is no list of suggestions
TITLE_LETTERS = 60         # a log is no place for whole titles
PLANS_KEPT = 600           # a minute of frames at ten a second

INK_NEWS = 10              # ink cells: so many are news while the hand has done nothing,
INK_PATCH = (5, 7)         # and a patch this wide and high is once it has: its own step may shade a row or draw a ring
NEAR = (600, 300)          # screen pixels around a point
SHADE_AT_MOST = 64         # grey levels: a row that is selected gets no other shade than this
AT_THE_POINTER = 150       # screen pixels around the pointer: what the first press of a gesture changes there is its own doing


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
    holder: str | None
    windows: tuple
    area: tuple[int, int, int, int]
    seen: Image.Image       # the cells that show the window in front: neither beside it nor under a window of ours
    by_itself: Image.Image  # cells that had changed without the hand
    t: float


class SceneGuard:
    def __init__(self, knows_the_keyboard=False):
        """`knows_the_keyboard`: the desktop can tell which very window has it, so a look that cannot is an unclear one."""
        self._knows_the_keyboard = knows_the_keyboard
        self._plans = {}
        self._followed = {}      # seq -> the scene our own hand has made of it, for lines that press keys
        self._moving = Moving()
        self.front_change = None    # the windows of the last answer `front`, for the log
        self._last = None        # (picture, cells, squares) of the newest look: looks often share a picture
        self._acted = None       # when the hand last did something; None: nobody tells

    def observe(self, look):
        """Feed one look, in time order."""
        seen = self._seen(look.picture)
        self._moving.note(look, self._last and self._last[1:], seen, self._acted)
        self._last = (look.picture, *seen)

    def acted(self, t):
        """The hand has done something at this moment."""
        self._acted = t

    def another_page(self, before, look):
        """Whether the hand's step has changed the window in front as a whole; what moved by itself on the old page is forgotten."""
        moved = self._moved(self.scene(before), look)
        if not self.window_differs(self.scene(before), look) and grid.marked(moved) < PICTURE_CHANGED * grid.marked(grid.seen_of(look)):
            return False
        self._moving.another_page()
        return True

    def own(self, seq, look, doing):
        """The hand has changed this (`doing.Doing`): it is put into the picture planned on, and nothing else is."""
        for plans in (self._plans, self._followed):
            if scene := plans.get(seq):
                plans[seq] = self.with_own(scene, look, doing)

    def with_own(self, scene, look, doing):
        """As `own`, for a scene kept by the caller. A list that a text has opened goes on changing: it counts as a place that moves
        by itself."""
        cells, squares = scene.cells.copy(), scene.squares.copy()
        now_cells, now_squares = self._seen(look.picture)
        for box in doing.drawn:
            for kept, now, (across, down) in ((cells, now_cells, (scene.size[0] / GRID[0], scene.size[1] / GRID[1])),
                                              (squares, now_squares, (SQUARE, SQUARE))):
                part = (max(int(box[0] / across), 0), max(int(box[1] / down), 0),
                        min(math.ceil(box[2] / across), now.width), min(math.ceil(box[3] / down), now.height))
                if part[0] < part[2] and part[1] < part[3]:
                    kept.paste(now.crop(part), part[:2])
        by_itself = scene.by_itself
        for box in doing.lively:
            by_itself = ImageChops.lighter(by_itself, grid.box(box, scene.size))
        return replace(scene, cells=cells, squares=squares, by_itself=by_itself)

    def news(self, seq, look):
        """The box, in screen pixels, around what the window in front shows otherwise than on the frame `seq`, for the log."""
        plan = self._plans.get(seq)
        if plan is None or plan.size != look.picture.size:
            return None
        box = ImageChops.lighter(self._moved(plan, look), self._ink_moved(plan, look)).getbbox()
        return box and [at * side // cells for at, side, cells in zip(box, plan.size * 2, GRID * 2)]

    def stands_still(self):
        """A step has run its course: what moved until now was its own doing (`Moving.stands_still`)."""
        self._moving.stands_still()

    def planned(self, seq, look):
        """The frame `seq` shows this look."""
        self._plans[seq] = self.scene(look)
        while len(self._plans) > PLANS_KEPT:
            oldest = next(iter(self._plans))
            del self._plans[oldest]
            self._followed.pop(oldest, None)

    def planned_on(self, seq):
        """The scene of the frame `seq`, or `None`."""
        return self._plans.get(seq)

    def follow(self, seq, look):
        """What the front window shows now is our own doing: no news to the frame's later lines that press keys."""
        self._followed[seq] = self.scene(look)

    def changed(self, seq, look, keys):
        """Why `look` is no longer the scene of the frame `seq`, or `None`.
        `keys`: the line to be judged presses keys and has no point."""
        plan = self._plan(seq, keys)
        if plan is None:
            return "unknown_frame"
        return self.differs(plan, look, keys) or ("picture" if self._has_ink_news(plan, look, keys) else None)

    def window_changed(self, seq, look, points=()):
        """As `changed`, but only the windows count: which one is in front, which one is on top at these points."""
        plan = self._plan(seq, not points)
        return "unknown_frame" if plan is None else self.window_differs(plan, look) or self._under(plan, look, points)

    def under_changed(self, seq, look, points):
        """Another window than on the frame `seq` is on top at one of these screen pixels."""
        plan = self._plans.get(seq)
        return self._under(plan, look, points) if plan else "unknown_frame"

    def near_changed(self, seq, look, point):
        """Whether what stands around a screen pixel, 600 x 300, has changed since the frame `seq`."""
        plan = self._plans.get(seq)
        return plan is None or self.near_differs(plan, look, point)

    def near_differs(self, scene, look, point):
        """As `near_changed`, against a scene kept by the caller."""
        if scene.size != look.picture.size:
            return True
        near = grid.box(grid.around(point, *NEAR), scene.size)
        return grid.marked(ImageChops.darker(self._ink_moved(scene, look), near)) >= INK_NEWS

    def same(self, scene, look):
        """The window in front shows exactly what it showed: for what the user was asked about, news count wherever they lie."""
        if self.window_differs(scene, look) or look.picture.size != scene.size or look.title != scene.title:
            return False
        ink = grid.ink(scene.squares, self._seen(look.picture)[1])
        return grid.marked(ImageChops.darker(ink, ImageChops.darker(scene.seen, grid.seen_of(look)))) < INK_NEWS

    def not_as_asked(self, scene, look, points):
        """Why a yes does not count any more for a step that acts at these screen pixels, or `None`. `scene`: as it stood when the
        user was asked. A window of ours over the window he was asked about hides what may have changed there."""
        if why := self.window_differs(scene, look) or self._under(scene, look, points):
            return why
        if grid.marked(ImageChops.subtract(scene.seen, grid.seen_of(look))):
            return "sign"
        return None if self.same(scene, look) else "question"

    def gesture_differs(self, scene, look, pointer, again=False):
        """Why the rest of a gesture may not go on, or `None`. `scene`: as it stood when its button went down. `again`: it goes down
        once more at the same place, which may be shaded now and nothing else."""
        if why := self.window_differs(scene, look) or self._under(scene, look, [pointer]):
            return why
        if again and self._another_thing(scene, look, pointer):
            return "place"
        elsewhere = ImageChops.invert(grid.box(grid.around(pointer, 2 * AT_THE_POINTER, 2 * AT_THE_POINTER), scene.size))
        moved = ImageChops.darker(self._moved(scene, look), elsewhere)
        ink = ImageChops.darker(self._ink_moved(scene, look), elsewhere)
        news = self._is_another(moved, scene) or self._acted is not None and grid.popped_up(ink, INK_PATCH)
        return "picture" if news else None

    def gesture_changed(self, seq, look, pointer):
        """As `gesture_differs`, against the frame `seq`."""
        plan = self._plans.get(seq)
        return self.gesture_differs(plan, look, pointer) if plan else "unknown_frame"

    def _plan(self, seq, keys):
        return keys and self._followed.get(seq) or self._plans.get(seq)

    @staticmethod
    def _under(scene, look, points):
        return "under" if any(top_at(scene.windows, point) != top_at(look.windows, point) for point in points) else None

    def _has_ink_news(self, scene, look, keys):
        if self._acted is None or keys and look.overview is True:
            return False
        ink = ImageChops.subtract(self._ink_moved(scene, look), scene.by_itself)
        return grid.popped_up(ink, INK_PATCH) if self._acted > scene.t else grid.marked(ink) >= INK_NEWS

    def _ink_moved(self, scene, look):
        ink = ImageChops.subtract(grid.ink(scene.squares, self._seen(look.picture)[1]), scene.restless)
        return ImageChops.darker(ink, ImageChops.darker(scene.seen, grid.seen_of(look)))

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
        restless = self._moving.restless(look.t)
        if lively:
            restless.paste(255, lively)
        return _Scene(*self._seen(look.picture), look.picture.size, look.front, look.place, look.overview, restless,
                      look.title, look.silent, look.holder, look.windows, look.area, grid.seen_of(look), self._moving.by_itself,
                      look.t if look.front_t is None else max(look.t, look.front_t))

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
        if grid.marked(ImageChops.darker(scene.restless, scene.seen)) * 2 > grid.marked(scene.seen):
            return "restless"
        moved = self._moved(scene, look)
        if self._acted is not None:
            moved = ImageChops.subtract(moved, scene.by_itself)
        return "picture" if self._is_another(moved, scene) or look.area != scene.area else None

    @staticmethod
    def _is_another(moved, scene):
        return grid.marked(moved) >= max(PICTURE_CHANGED * grid.marked(scene.seen), 1) or grid.popped_up(moved)

    def window_differs(self, scene, look):
        """As `differs`, but whatever the front window itself shows does not count."""
        if look.overview is not scene.overview:
            return "overview"
        unclear = look.front is None or self._knows_the_keyboard and look.holder is None
        if unclear or (look.front, look.place, look.holder) != (scene.front, scene.place, scene.holder):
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
        changed = ImageChops.subtract(grid.changed(scene.cells, self._seen(look.picture)[0]), scene.restless)
        return ImageChops.darker(changed, ImageChops.darker(scene.seen, grid.seen_of(look)))

    def place_differs(self, scene, look, point):
        """As `place_changed`, against a scene kept by the caller."""
        if look.picture.size != scene.size:
            return True
        cell = tuple(at * cells // side for at, cells, side in zip(point, GRID, scene.size))
        if scene.restless.getpixel(cell):
            return False
        before, now = self._at(point, scene.squares), self._at(point, self._seen(look.picture)[1])
        moved = ImageChops.difference(before, now).point(CHANGED_SQUARES)
        return grid.marked(moved) >= PLACE_CHANGED * moved.width * moved.height

    @staticmethod
    def _at(point, squares):
        """The place around a screen pixel."""
        x, y = (at // SQUARE for at in point)
        return squares.crop((max(x - PLACE[0] // 2, 0), max(y - PLACE[1] // 2, 0),
                             min(x + PLACE[0] // 2, squares.width), min(y + PLACE[1] // 2, squares.height)))

    def _another_thing(self, scene, look, point):
        """What stands at the place has other lines now: its ground may have another shade, as of a row that was selected."""
        if scene.size != look.picture.size:
            return True
        before, now = self._at(point, scene.squares), self._at(point, self._seen(look.picture)[1])
        shade = int(ImageStat.Stat(now).median[0] - ImageStat.Stat(before).median[0])
        if abs(shade) > SHADE_AT_MOST:
            return True
        moved = ImageChops.difference(before.point([min(max(level + shade, 0), 255) for level in range(256)]), now)
        return grid.marked(moved.point(CHANGED_SQUARES)) >= PLACE_CHANGED * moved.width * moved.height

    def still(self, before, now):
        """Nothing moved between two looks but what moves by itself; in the window in front alone, while it stays the same."""
        a, b = self._seen(before.picture)[0], self._seen(now.picture)[0]
        if a is b:
            return True
        moved = ImageChops.subtract(grid.changed(a, b), self._moving.restless(now.t))
        if (before.front, before.place, before.holder, before.area) == (now.front, now.place, now.holder, now.area):
            moved = ImageChops.darker(moved, grid.seen_of(now))
        return not grid.marked(moved)

    def _seen(self, picture):
        """`(cells, squares)` of a picture."""
        last = self._last       # once: the hand's thread asks here too while the looks go on
        if last is not None and last[0] is picture:
            return last[1:]
        grey = picture.convert("L")
        return grey.resize(GRID, Image.Resampling.BOX), grey.reduce(SQUARE)
