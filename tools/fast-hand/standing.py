"""What a click and a yes rest on where the run knows its place: all that stands in the window in front, and not what lives there. Pure.

A page of today is never at rest. So whether the brain's picture still holds is not asked of the whole window: a click is judged by what
stands at its place and around it, and by whether the page has become another one; a yes to send by what is written in the window.
"""
from PIL import Image, ImageChops, ImageFilter

import grid
from grid import GRID, SQUARE
from living import Living, lived

YOUNG_S = 2.5           # a window watched for less than this has not shown yet all that lives in it
LATELY_S = 0.7          # what still moves has moved within this time
SOON_S = 0.09           # between two samples while the hand clicks: a line of three clicks takes 0.5 s
INK_NEWS = 10           # cells
NEAR = (600, 300)       # screen pixels around a point
OWN_DOING = 300         # screen pixels around the pointer that a press may change,
ITS_ROW = 40            # and above and below it, as wide as the window: a row that is selected
RING = 600              # screen pixels around the pointer: what lies further out is no neighbour of the place
RIM = 20                # screen pixels: a shadow counted to the window (measured: 12 in Chrome, 16 in VS Code)
ANOTHER_PAGE = 0.2      # share of the written cells that stand (measured: a clicker game 0 to 4 %, another page 32 to 97 %)
COLOURS = (120, 80)     # screen pixels around a point, in 16 steps of grey:
SAME_COLOURS = 0.7      # so much of them is the same thing (measured: a pulsing picture 0.79 to 0.90, a new button 0.55)
WORDS = 4               # cells: a short name that has become another
BESIDE = 2              # cells beside what is written, in its row
OURS = 16               # screen pixels around a text of the run: its mark, and the line a spelling checker draws under it
BESIDE_A_TEXT = 100, 40     # screen pixels to the sides, above and below: so far a reading of the text reaches


class Standing:
    """`squares`, everywhere: the finer squares of the look that is meant (`grid.SQUARE`); `scene`: as `scene.SceneGuard` keeps it."""

    def __init__(self):
        self._living = Living()
        self._under_the_hand = Living(apart=SOON_S)     # the same, while the hand clicks too
        self._newest = None     # when the last look that was noted was taken
        self._lived = None, None    # a look, and what lived then but for a writing mark

    def note(self, look, squares, last_input):
        """One look more, in time order. `last_input`: when the hand last did something, or `None`."""
        self._living.note(look, squares, last_input)
        self._under_the_hand.note(look, squares)
        self._newest = _moment(look)

    def begins_anew(self):
        """Another window, or another page, has drawn itself: what moved until now was its coming."""
        if self._newest is not None:
            self._living.forget(self._newest)
            self._under_the_hand.forget(self._newest)

    def history(self):
        """What has lived until now, for a scene."""
        return self._living.kept()

    def lives(self, scene, look, again=False):
        """The cells that lived when the scene was taken. When the window was new then, or the run clicks on and on at one place
        (`again`), those too that have moved on ever since."""
        living = lived(scene.history, scene.t)
        if again or scene.t - scene.history[0] < YOUNG_S:
            living = ImageChops.lighter(living, self._living.at(look.t, still_at_it=LATELY_S))
        return living

    def lives_now(self, look):
        return self._living.at(look.t)

    # --- a click --------------------------------------------------------------------------------------------
    def differs_at(self, scene, look, squares, point, shaded=False):
        """Why a click at this screen pixel would not land on what the brain saw there: `"picture"` or `"place"`, or `None`. `shaded`: as
        in `grid.place_differs`."""
        lives = self.lives(scene, look)
        news = self._news(scene, look, squares, lives, grid.shade_at(scene.squares, squares, point) if shaded else 0)
        if _marked_in(news, grid.around(point, *NEAR), scene.size) or _is_another_page(scene, look, news, lives):
            return "picture"
        stands = not lives.getpixel(grid.cell(point, scene.size))
        return "place" if stands and grid.place_differs(scene.squares, squares, point, shaded) else None

    def differs_around(self, scene, look, squares, point, words, pressed):
        """As `differs_at`, once the pointer is there: what that changes right at the place is its own doing. `words`: what those there say
        (`target.button`): some lead to another page. `pressed`: a press has gone out too. On a picture without words, as in a game, that lives
        too which has changed twice under the hand's own clicks: what flies up there. A box that opens changes its place once."""
        # Under the mouse a button has another shade, and once more while it is pressed.
        lives = self.lives(scene, look, again=True)
        if pressed and words == "none":
            lives = ImageChops.lighter(lives, self._under_the_hand.at(look.t))
        news = self._news(scene, look, squares, lives, grid.shade_at(scene.squares, squares, point))
        own = ImageChops.lighter(grid.box(grid.around(point, OWN_DOING, OWN_DOING), scene.size),
                                 grid.box((0, point[1] - ITS_ROW, scene.size[0], point[1] + ITS_ROW), scene.size))
        if _marked_in(ImageChops.subtract(news, own), grid.around(point, RING, RING), scene.size):
            return "picture"
        return "picture" if words in ("asked", "goes_on") and _is_another_page(scene, look, news, lives) else None

    # --- a page, a yes -----------------------------------------------------------------------------------------
    def same(self, scene, look, squares):
        """The window shows what it showed, but for what lives in it."""
        return grid.marked(self._news(scene, look, squares, self.lives(scene, look))) < INK_NEWS

    def is_another_page(self, scene, look, squares):
        lives = self.lives(scene, look)
        return _is_another_page(scene, look, self._news(scene, look, squares, lives), lives)

    def words_differ(self, scene, look, squares, ours):
        """Where something was written, or right beside it in its row, something else stands. What only comes in on empty ground, one
        message more, is none of it. `ours`: the boxes of the run's own texts, which are judged by themselves."""
        lives = self.lives(scene, look)
        news = self._news(scene, look, squares, lives)
        for left, top, right, bottom in ours:
            news = ImageChops.subtract(news, grid.box((left - OURS, top - OURS, right + OURS, bottom + OURS), scene.size))
        written, reached, count = ImageChops.subtract(grid.written(scene.squares), lives), None, -1
        while (counted := grid.marked(reached) if reached else 0) > count:      # a second name goes on behind its own first letters
            count = counted
            reached = ImageChops.darker(news, _and_beside(ImageChops.lighter(written, reached) if reached else written))
        return count >= WORDS

    # --- a text -------------------------------------------------------------------------------------------------
    def lived(self, look):
        """The cells that lived then, but for a writing mark."""
        if self._lived[0] is not look:
            self._lived = look, self._living.larger_than_a_mark(look.t)
        return self._lived[1]

    def lived_at(self, look, box):
        """All of this box lies where the window lived by itself then: what changes there is nobody's writing."""
        return not grid.marked(ImageChops.subtract(grid.box(box, look.picture.size), self.lived(look)))

    def lives_at(self, look, box):
        """All of this box lies where something lives at this moment, be it as narrow as a writing mark: the last digit of a clock."""
        return not grid.marked(ImageChops.subtract(grid.box(box, look.picture.size), self.lives_now(look)))

    def life(self, look):
        """The cells that live at this moment and are no writing mark, however narrow: the last digit of a clock; for `life_in`."""
        return self._living.never_bare(look.t)

    def life_in(self, look, box, earlier=None):
        """How much of this box lived when this look was taken, from 0 to 1: of a clock whose minutes have changed too, and not only its
        seconds, a part. What is no wider than a writing mark counts when it lived `earlier` already (`life`), before the run's click."""
        core = self.lived(look).filter(ImageFilter.MinFilter(3))        # without the neighbours of the cells that lived
        core = ImageChops.lighter(core, earlier) if earlier else core
        cells = grid.box(box, look.picture.size)
        return grid.marked(ImageChops.darker(cells, core)) / max(grid.marked(cells), 1)

    def without_what_lives(self, look, box):
        """The picture with the ground painted over all that lives beside this text: a wheel that turns there is no sign of it."""
        picture, (wide, high) = look.picture, BESIDE_A_TEXT
        around = max(box[0] - wide, 0), max(box[1] - high, 0), min(box[2] + wide, picture.width), min(box[3] + high, picture.height)
        lives = ImageChops.darker(self._living.larger_than_a_mark(_moment(look)), grid.box(around, picture.size))
        beside = [cell for cell in grid.cells(lives, picture.size) if cell[2] <= box[0] or cell[0] >= box[2]]
        if not beside:
            return picture
        shown = picture.crop(around)
        painted, ground = picture.copy(), max(shown.getcolors(shown.width * shown.height))[1]
        for cell in beside:
            painted.paste(ground, cell)
        return painted

    @staticmethod
    def _news(scene, look, squares, lives, shade=0):
        """The standing cells in which ink has changed. `shade`: as in `grid.ink`."""
        return ImageChops.subtract(ImageChops.darker(grid.ink(scene.squares, squares, shade), _inside(scene, look)), lives)


def same_colours(scene, squares, point):
    """A thing that grows or shrinks when it is pressed keeps its colours; a button that has come up there has others."""
    x, y = (at // SQUARE for at in point)
    wide, high = (side // SQUARE // 2 for side in COLOURS)
    before, now = ([sum(part.histogram()[at:at + 16]) for at in range(0, 256, 16)]
                   for part in (shown.crop((x - wide, y - high, x + wide, y + high)) for shown in (scene.squares, squares)))
    return sum(map(min, before, now)) >= SAME_COLOURS * sum(before)


def _moment(look):
    """A still screen gives no new picture: then the windows were looked at last."""
    return look.t if look.front_t is None else max(look.t, look.front_t)


def _inside(scene, look):
    """The window without its outer rim: a program counts its shadow to its window, and what lies behind shows through it."""
    (left, top, right, bottom), (width, height) = scene.area, scene.size
    rim = left + RIM * (left > 0), top + RIM * (top > 0), right - RIM * (right < width), bottom - RIM * (bottom < height)
    return ImageChops.darker(ImageChops.darker(scene.seen, grid.seen_of(look)), grid.box(rim, scene.size))


def _is_another_page(scene, look, news, lives):
    """Much of what was written there, and does not live, has become something else."""
    written = ImageChops.subtract(ImageChops.darker(grid.written(scene.squares), _inside(scene, look)), lives)
    gone = grid.marked(ImageChops.darker(news, written))
    return gone >= INK_NEWS and gone >= ANOTHER_PAGE * grid.marked(written)


def _and_beside(cells):
    """These cells and those beside them in their rows."""
    rows = cells
    for far in range(-BESIDE, BESIDE + 1):
        moved = Image.new("L", GRID)
        moved.paste(cells, (far, 0))
        rows = ImageChops.lighter(rows, moved)
    return rows


def _marked_in(news, box, size):
    return grid.marked(ImageChops.darker(news, grid.box(box, size))) >= INK_NEWS
