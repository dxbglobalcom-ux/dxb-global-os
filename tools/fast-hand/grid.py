"""A picture as a grid of grey cells, and each cell in finer squares: what a change is, how large it is and what shape it has. Pure."""
from PIL import Image, ImageChops, ImageFilter, ImageStat

GRID = (172, 72)
CELLS = GRID[0] * GRID[1]
POPUP = (5, 10)            # cells: a changed patch at least this wide and this high
PATCH_GAP = 2              # cells: changes this near belong to one patch
SQUARE = 4                 # screen pixels: the side of a square of the finer comparison
IN_A_CELL = 5              # of them along each side of a cell
SQUARE_CHANGED = 32        # grey levels: a button that shades under the pointer changes by up to 24 (measured)
PLACE = (20, 8)            # squares around a point: 80 x 32 screen pixels, a button or a field
PLACE_CHANGED = 0.05       # share of its squares
SHADE_AT_MOST = 64         # grey levels: a row that is selected gets no other shade than this
INK = 15                   # of 255: 2 of the 25 squares of a cell have changed (1 gives 10, 2 give 20)

CELL_CHANGED = 12          # grey levels

_CHANGED = [255 if level >= CELL_CHANGED else 0 for level in range(256)]
CHANGED_SQUARES = [255 if level >= SQUARE_CHANGED else 0 for level in range(256)]
_INK = [255 if share >= INK else 0 for share in range(256)]


def marked(mask):
    return mask.histogram()[255]


def popped_up(mask, shape=POPUP):
    """Whether a changed patch has the shape of a menu. A white menu on a white window
    changes few cells (measured in Files: 0.4 to 2 %), only its letters show, but it is
    high, where a typed line, a focus ring or a selected row is flat."""
    return any(all(max(side) - min(side) + 1 >= least for side, least in zip(zip(*patch), shape)) for patch in patches(mask, PATCH_GAP))


def patches(mask, gap):
    """The marked cells, `(x, y)`, in patches: those that lie no further than `gap` from each other belong together."""
    marks = mask.load()
    left = {(x, y) for x in range(GRID[0]) for y in range(GRID[1]) if marks[x, y]}
    near = range(-gap, gap + 1)
    while left:
        patch = [left.pop()]
        for x, y in patch:  # grows while it is walked
            neighbours = {(x + dx, y + dy) for dx in near for dy in near} & left
            left -= neighbours
            patch.extend(neighbours)
        yield patch


def box(area, size):
    """The cells of a box of screen pixels."""
    mask = Image.new("L", GRID)
    left, top = (max(at * cells // side, 0) for at, cells, side in zip(area[:2], GRID, size))
    right, bottom = (min(-(-at * cells // side), cells) for at, cells, side in zip(area[2:], GRID, size))
    if left < right and top < bottom:
        mask.paste(255, (left, top, right, bottom))
    return mask


def cell(point, size):
    """The cell a screen pixel lies in."""
    return tuple(at * cells // side for at, cells, side in zip(point, GRID, size))


def cells(mask, size):
    """The boxes, in screen pixels, of the marked cells."""
    marks, (across, down) = mask.load(), (side / cells for side, cells in zip(size, GRID))
    return [(round(x * across), round(y * down), round((x + 1) * across), round((y + 1) * down))
            for x in range(GRID[0]) for y in range(GRID[1]) if marks[x, y]]


def around(point, width, height):
    x, y = point
    return x - width // 2, y - height // 2, x + width // 2, y + height // 2


def changed(a, b):
    """The cells that have another grey."""
    return ImageChops.difference(a, b).point(_CHANGED)


def ink(a, b, shade=0):
    """The cells in which finer squares have changed: letters on a wide ground leave a cell's own grey as it was. `shade`: as in
    `_changed_squares`."""
    return _changed_squares(a, b, shade).resize(GRID, Image.Resampling.BOX).point(_INK)


def _changed_squares(a, b, shade):
    """`shade`: the grey levels by which a ground may be another without being news, as of a row that was selected or a button under the
    mouse."""
    changed = ImageChops.difference(a, b)
    if shade:
        changed = ImageChops.darker(changed, ImageChops.difference(a.point([min(max(level + shade, 0), 255) for level in range(256)]), b))
    return changed.point(CHANGED_SQUARES)


def written(squares):
    """The cells that show something, letters or a drawing: their finer squares are not alike."""
    return _shows(_as_fine(squares), GRID)


def _as_fine(squares):
    size = (GRID[0] * IN_A_CELL, GRID[1] * IN_A_CELL)
    return squares if squares.size == size else squares.resize(size, Image.Resampling.BOX)


def _shows(squares, cells):
    """Of so many cells those whose squares are not alike."""
    # The middle square of a cell gets the highest and the lowest of all its 25.
    highest, lowest = squares.filter(ImageFilter.MaxFilter(IN_A_CELL)), squares.filter(ImageFilter.MinFilter(IN_A_CELL))
    return ImageChops.difference(highest, lowest).point(CHANGED_SQUARES).resize(cells, Image.Resampling.NEAREST)


def written_anew(before, now, area, size, shade):
    """Whether in a box of screen pixels something stands written, letters or a drawing, that did not `before`. Only that box is looked at:
    this is asked between two presses. `shade`: as in `_changed_squares`."""
    left, top, right, bottom = box(area, size).getbbox() or (0, 0, 0, 0)
    fine = tuple(at * IN_A_CELL for at in (left, top, right, bottom))
    before, now = (_as_fine(squares).crop(fine) for squares in (before, now))
    cells = right - left, bottom - top
    if not all(cells):
        return False
    changed = _changed_squares(before, now, shade).resize(cells, Image.Resampling.BOX).point(_INK)
    return marked(ImageChops.darker(changed, _shows(now, cells))) > 0


def place(point, squares):
    """The squares around a screen pixel."""
    x, y = (at // SQUARE for at in point)
    return squares.crop((max(x - PLACE[0] // 2, 0), max(y - PLACE[1] // 2, 0),
                         min(x + PLACE[0] // 2, squares.width), min(y + PLACE[1] // 2, squares.height)))


def shade_at(before, now, point):
    """The shade the ground of this place has got, in grey levels; 0: it is another thing."""
    shade = int(ImageStat.Stat(place(point, now)).median[0] - ImageStat.Stat(place(point, before)).median[0])
    return shade if abs(shade) <= SHADE_AT_MOST else 0


def place_differs(before, now, point, shaded=False):
    """Whether the place around a screen pixel looks different. `shaded`: its ground may have another shade, its lines may not."""
    changed = _changed_squares(place(point, before), place(point, now), shade_at(before, now, point) if shaded else 0)
    return marked(changed) >= PLACE_CHANGED * changed.width * changed.height


def seen_of(look):
    """The cells in which the window in front was seen: what a window of ours covers was not."""
    seen = box(look.area, look.picture.size)
    for covered in look.covered:
        seen = ImageChops.subtract(seen, box(covered, look.picture.size))
    return seen
