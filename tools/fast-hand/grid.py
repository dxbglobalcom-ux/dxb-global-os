"""A picture as a grid of grey cells, and each cell in finer squares: what a change is, how large it is and what shape it has. Pure."""
from PIL import Image, ImageChops

GRID = (172, 72)
CELLS = GRID[0] * GRID[1]
POPUP = (5, 10)            # cells: a changed patch at least this wide and this high
PATCH_GAP = 2              # cells: changes this near belong to one patch
SQUARE = 4                 # screen pixels: the side of a square of the finer comparison
SQUARE_CHANGED = 32        # grey levels: a button that shades under the pointer changes by up to 24 (measured)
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
    marks = mask.load()
    left = {(x, y) for x in range(GRID[0]) for y in range(GRID[1]) if marks[x, y]}
    near = range(-PATCH_GAP, PATCH_GAP + 1)
    while left:
        patch = [left.pop()]
        for x, y in patch:  # grows while it is walked
            neighbours = {(x + dx, y + dy) for dx in near for dy in near} & left
            left -= neighbours
            patch.extend(neighbours)
        if all(max(side) - min(side) + 1 >= least for side, least in zip(zip(*patch), shape)):
            return True
    return False


def box(area, size):
    """The cells of a box of screen pixels."""
    mask = Image.new("L", GRID)
    left, top = (max(at * cells // side, 0) for at, cells, side in zip(area[:2], GRID, size))
    right, bottom = (min(-(-at * cells // side), cells) for at, cells, side in zip(area[2:], GRID, size))
    if left < right and top < bottom:
        mask.paste(255, (left, top, right, bottom))
    return mask


def around(point, width, height):
    x, y = point
    return x - width // 2, y - height // 2, x + width // 2, y + height // 2


def changed(a, b):
    """The cells that have another grey."""
    return ImageChops.difference(a, b).point(_CHANGED)


def ink(a, b):
    """The cells in which finer squares have changed: letters on a wide ground leave a cell's own grey as it was."""
    changed = ImageChops.difference(a, b).point(CHANGED_SQUARES)
    return changed.resize(GRID, Image.Resampling.BOX).point(_INK)


def seen_of(look):
    """The cells in which the window in front was seen: what a window of ours covers was not."""
    seen = box(look.area, look.picture.size)
    for covered in look.covered:
        seen = ImageChops.subtract(seen, box(covered, look.picture.size))
    return seen
