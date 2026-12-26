"""The scene guard: is the screen still the one a line was planned on?

Pure: it knows no clock and no screen, only the looks it is given. A picture is reduced
to a grid of grey cells, so that a focus ring or typed letters change little and an
opened window changes much. Places that move by themselves (a video, a running
terminal) are left out of the comparison. The place around a point is compared by itself,
in finer squares: what stands under a click matters more than the rest.

What another window shows is no news: only the window in front is compared, and what stands on top at the point of a click. Where the
desktop can tell which window has the keyboard, that is what a run knows its place by: the picture judges only a click and a yes, by what
stands and not by what lives (`standing`).
"""
from dataclasses import dataclass, replace
import math

from PIL import Image, ImageChops

from front import top_at
import grid
from grid import CELLS, GRID, SQUARE
from moving import Moving
from names import BOX
from standing import INK_NEWS, Standing, same_colours

PICTURE_CHANGED = 0.015    # share of all cells
LARGEST_LIST = 0.4         # share of the screen: what popped up over more of it is no list of suggestions
TITLE_LETTERS = 60         # a log is no place for whole titles
PLANS_KEPT = 600           # a minute of frames at ten a second

AT_THE_POINTER = 150       # screen pixels around the pointer: what the button of a drag changes there is its own doing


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
    t: float
    history: tuple          # what had lived in it until then (`Standing.history`)


class SceneGuard:
    def __init__(self, knows_the_keyboard=False):
        """`knows_the_keyboard`: the desktop can tell which very window has it, so a look that cannot is an unclear one."""
        self.knows_the_keyboard = knows_the_keyboard
        self.standing = Standing()
        self.last_input = lambda: None      # when the hand last did something, set by whoever has one
        self._plans = {}
        self._followed = {}      # seq -> the scene our own hand has made of it, for lines that press keys
        self._moving = Moving()
        self.front_change = None    # the windows of the last answer `front`, for the log
        self._last = None        # (picture, cells, squares) of the newest look: looks often share a picture,
        self._asked = None       # and of the one that was asked about last, between two presses

    def observe(self, look):
        """Feed one look, in time order."""
        seen = self._seen(look.picture)
        self._moving.note(look, self._last and self._last[1], seen[0])
        if self.knows_the_keyboard:
            self.standing.note(look, seen[1], self.last_input())
        self._last = (look.picture, *seen)

    def another_page(self, before, look):
        """Whether the hand's step has changed the window in front as a whole."""
        scene = self.scene(before)
        return bool(self.window_differs(scene, look)) or (
            grid.marked(self._moved(scene, look)) >= PICTURE_CHANGED * grid.marked(grid.seen_of(look)))

    def stands_still(self):
        """A step has run its course: what moved until now was its own doing (`Moving.stands_still`)."""
        self._moving.stands_still()

    def has_come_to_rest(self, before, look):
        """As `stands_still`. When the step has brought another window or page, what moved until now was the coming of that, and nothing
        lives there yet."""
        self.stands_still()
        scene = self.scene(before)
        if self.knows_the_keyboard and (self.window_differs(scene, look) or before.picture.size == look.picture.size
                                        and self.standing.is_another_page(scene, look, self._seen(look.picture)[1])):
            self.standing.begins_anew()

    def own(self, seq, look, doing):
        """The hand has changed this (`doing.Doing`): it is put into the picture planned on, and nothing else is."""
        if scene := self._plans.get(seq):
            self._plans[seq] = self._with_own(scene, look, doing)

    def _with_own(self, scene, look, doing):
        cells, squares = scene.cells.copy(), scene.squares.copy()
        now_cells, now_squares = self._seen(look.picture)
        for box in doing.drawn:
            for kept, now, (across, down) in ((cells, now_cells, (scene.size[0] / GRID[0], scene.size[1] / GRID[1])),
                                              (squares, now_squares, (SQUARE, SQUARE))):
                part = (max(int(box[0] / across), 0), max(int(box[1] / down), 0),
                        min(math.ceil(box[2] / across), now.width), min(math.ceil(box[3] / down), now.height))
                if part[0] < part[2] and part[1] < part[3]:
                    kept.paste(now.crop(part), part[:2])
        return replace(scene, cells=cells, squares=squares)

    def news(self, seq, look):
        """The box, in screen pixels, around what the window in front shows otherwise than on the frame `seq`, for the log."""
        plan = self._plans.get(seq)
        if plan is None or plan.size != look.picture.size:
            return None
        ink = ImageChops.darker(grid.ink(plan.squares, self._seen(look.picture)[1]), ImageChops.darker(plan.seen, grid.seen_of(look)))
        box = ImageChops.lighter(self._moved(plan, look), ink).getbbox()
        return box and [at * side // cells for at, side, cells in zip(box, plan.size * 2, GRID * 2)]

    def planned(self, seq, look):
        """The frame `seq` shows this look."""
        self._plans[seq] = self.scene(look)
        while len(self._plans) > PLANS_KEPT:
            oldest = next(iter(self._plans))
            del self._plans[oldest]
            self._followed.pop(oldest, None)

    def planned_on(self, seq, keys=False):
        """The scene of the frame `seq`, or `None`; for `keys` the one its earlier lines have made of it (`follow`)."""
        return self._plan(seq, keys)

    def follow(self, seq, look):
        """What the front window shows now is our own doing: no news to the frame's later lines that press keys."""
        self._followed[seq] = self.scene(look)

    def changed(self, seq, look, keys):
        """Why `look` is no longer the scene of the frame `seq`, or `None`.
        `keys`: the line to be judged presses keys and has no point."""
        plan = self._plan(seq, keys)
        if plan is None:
            return "unknown_frame"
        return self.differs(plan, look, keys)

    def under_changed(self, seq, look, points):
        """Another window than on the frame `seq` is on top at one of these screen pixels."""
        plan = self._plans.get(seq)
        return self._under(plan, look, points) if plan else "unknown_frame"

    def anything_changed(self, seq, look):
        """As `changed` for a click, and whatever moves on the screen counts too, by itself or not."""
        why = self.changed(seq, look, keys=False)
        moved = why is None and grid.ink(self._plans[seq].squares, self._seen(look.picture)[1])
        return why or ("picture" if grid.marked(moved) >= INK_NEWS else None)

    # --- with a hand that knows its place ----------------------------------------------------------------------
    def goes_elsewhere(self, scene, look, points=()):
        """Why a key, a text or a click would not go to the window it was meant for, or `None`. `points`: the screen pixels a click acts
        at: the window that stands on top there has to be the same. In the overview keys only go to its search."""
        if not points and look.overview is True and scene.overview is True and look.searching is not True:
            return "overview"
        return self.window_differs(scene, look) or self._under(scene, look, points)

    def click_differs(self, scene, look, point, shaded=False):
        """Why a click at this screen pixel would not land on what the brain saw there, or `None`. `shaded`: as in `grid.place_differs`."""
        if scene.size != look.picture.size:
            return "size"
        return self.standing.differs_at(scene, look, self._seen(look.picture)[1], point, shaded)

    def pointed_differs(self, scene, look, point, words, pressed):
        """As `click_differs`, once the pointer is there. `words`, `pressed`: as in `Standing.differs_around`."""
        if scene.size != look.picture.size:
            return "size"
        squares = self._seen(look.picture)[1]
        if why := self.standing.differs_around(scene, look, squares, point, words, pressed):
            return why
        another = pressed and grid.place_differs(scene.squares, squares, point, shaded=True)
        return "place" if another and not same_colours(scene, squares, point) else None

    def something_written_came(self, scene, look, point):
        """Around this screen pixel, as far as the words there are read, something stands written that did not on the scene: letters, or a
        drawing."""
        if scene.size != look.picture.size:
            return True
        squares = self._seen(look.picture)[1]
        return grid.written_anew(scene.squares, squares, grid.around(point, *BOX), scene.size, grid.shade_at(scene.squares, squares, point))

    def same(self, scene, look):
        """The window in front shows what it showed, but for what lives in it."""
        return (self.window_differs(scene, look) is None and look.picture.size == scene.size
                and self.standing.same(scene, look, self._seen(look.picture)[1]))

    def yes_differs(self, scene, look, points, whole, ours):
        """Why a yes does not count any more, whatever stands at the place of a click, or `None`. `scene`: as it stood when the user was
        asked; `points`: the screen pixels the step acts at; `whole`: it can send something, so that whatever is written in the window
        counts, but for the run's own texts, `ours`, which are judged by themselves."""
        if why := self.window_differs(scene, look) or self._under(scene, look, points):
            return why
        if (points or whole) and grid.marked(ImageChops.subtract(scene.seen, grid.seen_of(look))):
            return "sign"       # a window of ours hides what may have changed there
        return "question" if whole and self.standing.words_differ(scene, look, self._seen(look.picture)[1], ours) else None

    # --- between the presses of one gesture ------------------------------------------------------------------------
    def gesture_differs(self, scene, look, pointer, again=False, words=None):
        """Why the rest of a gesture may not go on, or `None`. `scene`: as it stood when its button went down. `again`: it goes down
        once more at the same place; `words`: as in `pointed_differs`."""
        if why := self.window_differs(scene, look) or self._under(scene, look, [pointer]):
            return why
        if again and self.knows_the_keyboard:
            return self.pointed_differs(scene, look, pointer, words, pressed=True)
        if again and self._another_thing(scene, look, pointer):
            return "place"
        moved = self._moved(scene, look)
        if self.knows_the_keyboard:
            moved = ImageChops.subtract(moved, self.standing.lives(scene, look, again=True))
        own = grid.box(grid.around(pointer, 2 * AT_THE_POINTER, 2 * AT_THE_POINTER), scene.size)
        return "picture" if self._is_another(ImageChops.subtract(moved, own), scene) else None

    def gesture_changed(self, seq, look, pointer):
        """As `gesture_differs`, against the frame `seq`."""
        plan = self._plans.get(seq)
        return self.gesture_differs(plan, look, pointer) if plan else "unknown_frame"

    def _plan(self, seq, keys):
        return keys and self._followed.get(seq) or self._plans.get(seq)

    @staticmethod
    def _under(scene, look, points):
        return "under" if any(top_at(scene.windows, point) != top_at(look.windows, point) for point in points) else None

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
                      look.title, look.silent, look.holder, look.windows, look.area, grid.seen_of(look),
                      look.t if look.front_t is None else max(look.t, look.front_t), self.standing.history())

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
        return "picture" if self._is_another(self._moved(scene, look), scene) or look.area != scene.area else None

    @staticmethod
    def _is_another(moved, scene):
        return grid.marked(moved) >= max(PICTURE_CHANGED * grid.marked(scene.seen), 1) or grid.popped_up(moved)

    def window_differs(self, scene, look):
        """As `differs`, but whatever the front window itself shows does not count."""
        if look.overview is not scene.overview:
            return "overview"
        unclear = look.front is None or self.knows_the_keyboard and look.holder is None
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
        if scene.restless.getpixel(grid.cell(point, scene.size)):
            return False
        return grid.place_differs(scene.squares, self._seen(look.picture)[1], point)

    def _another_thing(self, scene, look, point):
        """What stands at the place has other lines now: its ground may have another shade, as of a row that was selected."""
        return scene.size != look.picture.size or grid.place_differs(scene.squares, self._seen(look.picture)[1], point, shaded=True)

    def still(self, before, now):
        """Nothing moved between two looks but what moves by itself; in the window in front alone, while it stays the same."""
        a, b = self._seen(before.picture)[0], self._seen(now.picture)[0]
        if a is b:
            return True
        moved = ImageChops.subtract(grid.changed(a, b), self._moving.restless(now.t))
        if self.knows_the_keyboard:
            moved = ImageChops.subtract(moved, self.standing.lives_now(now))
        if (before.front, before.place, before.holder, before.area) == (now.front, now.place, now.holder, now.area):
            moved = ImageChops.darker(moved, grid.seen_of(now))
        return not grid.marked(moved)

    def _seen(self, picture):
        """`(cells, squares)` of a picture."""
        for known in (self._last, self._asked):     # each once: the hand's thread asks here too while the looks go on
            if known is not None and known[0] is picture:
                return known[1:]
        grey = picture.convert("L")
        self._asked = asked = picture, grey.resize(GRID, Image.Resampling.BOX), grey.reduce(SQUARE)
        return asked[1:]
