"""What new writing on the screen looks like, and whether a value that was typed stands there. Pure.

Two pictures are compared in squares of 4 x 4 screen pixels, as `scene` compares a place. All boxes are
`(left, top, right, bottom)` in screen pixels.
"""
from difflib import SequenceMatcher

from PIL import Image, ImageChops

from asking import words_in

SQUARE = 4
SQUARE_CHANGED = 32     # grey levels
GAP = 3                 # squares: changes this near belong to one patch
MANY = 20_000           # squares: so much news is no writing, and is told as one box
BLANK = 40              # pixels: the letters of one text stand no further apart
LINE = 24               # pixels between two lines of one text at most
BEHIND, BEFORE = 8, 12  # pixels around the right end of a text: there its mark stands
ABOVE = 8
RING = 5                # squares: from this size on a patch with nothing in its middle is an outline
ELSEWHERE = 3           # squares that must have changed beside the mark when the keyboard has moved on
MOST = 0.9              # of the words of a long text
LONG_WORD = 5           # letters: from here on one of them may be misread
_CHANGED = [255 if level >= SQUARE_CHANGED else 0 for level in range(256)]


def boxes(before, now, within=None):
    """The patches in which `now` differs from `before`, from left to right; only what lies in the box `within`."""
    return [tuple(at * SQUARE for at in patch) for patch in _patches(_news(before, now, within))]


def mark(before, now, text_box):
    """Where the writing mark stands: behind the last letter. `before`: the picture before the last letter, `text_box`: the ink
    of the whole text."""
    left, top, right, bottom = text_box
    last = [box for box in boxes(before, now, _wider(text_box, SQUARE * GAP)) if touches(box, text_box)]
    end = max((box[2] for box in last), default=right)
    return end - BEFORE, top - ABOVE, end + BEHIND, bottom + ABOVE


def left(before, now, mark, within=None):
    """The mark has gone from its place and something has changed elsewhere: the keyboard is in another field."""
    news = _news(before, now, within)
    if not _count(news.crop(_squares(mark))):
        return False
    news.paste(0, _squares(_wider(mark, 2 * SQUARE)))
    return _count(news) >= ELSEWHERE


def written(before, now, within=None):
    """The patches that can be letters: an outline drawn around a button or a field is none."""
    news = _news(before, now, within)
    return [tuple(at * SQUARE for at in patch) for patch in _patches(news) if not _is_an_outline(news, patch)]


def whole_text(first, patches, lines=False):
    """The box around the text that began at `first`: the patches that follow each other in its row, with `lines` in the rows below too."""
    text, waiting = first, list(patches)
    while near := [box for box in waiting if _goes_on(text, box, lines)]:
        waiting = [box for box in waiting if box not in near]
        text = around([text, *near])
    return text


def around(some):
    lefts, tops, rights, bottoms = zip(*some)
    return min(lefts), min(tops), max(rights), max(bottoms)


def touches(a, b, gap=GAP * SQUARE):
    return a[0] - gap < b[2] and b[0] - gap < a[2] and a[1] - gap < b[3] and b[1] - gap < a[3]


def stands(text, read):
    """Whether what was `read` at its place (`None`: the reading failed) is the text that was typed, and that alone: `"whole"`;
    `"else"`: other words, or more; `"unread"`: no words came of it. That nothing stands there any more, the picture tells."""
    wanted, found = words_in(text), words_in(read or "")
    if not found or not wanted:
        return "unread"
    alike = len(wanted) == len(found) and all(map(_alike, wanted, found))
    # The reader sees a blank where none is, or none where one is: the same letters are the same text.
    return "whole" if alike or "".join(wanted) == "".join(found) else "else"


def nearly_all(text, read):
    """For a text of many words, as `stands`: nine of ten of them in their order, and at most one word before or behind them."""
    wanted, found = words_in(text), words_in(read or "")
    blocks = [block for block in SequenceMatcher(None, wanted, found, autojunk=False).get_matching_blocks() if block.size]
    if sum(block.size for block in blocks) < MOST * len(wanted) or not blocks:
        return False
    first, last = blocks[0], blocks[-1]
    before = first.b - first.a
    behind = len(found) - last.b - (len(wanted) - last.a)
    return before <= 1 and behind <= 1 and len(found) <= len(wanted) / MOST + 1


def is_flat(picture, box):
    """Nothing is written there."""
    lowest, highest = picture.crop(box).convert("L").getextrema()
    return highest - lowest < SQUARE_CHANGED


def _alike(a, b):
    """The same word, but for one misread letter in a long one."""
    return len(a) == len(b) and sum(x != y for x, y in zip(a, b)) <= int(len(a) >= LONG_WORD)


def _goes_on(text, box, lines):
    level = box[1] < text[3] and text[1] < box[3]
    if level and box[0] - BLANK < text[2] and text[0] - BLANK < box[2]:
        return True
    return lines and touches(text, box, LINE)


def _news(before, now, within):
    news = ImageChops.difference(_grey(before), _grey(now)).point(_CHANGED)
    if within is None:
        return news
    inside, box = Image.new("L", news.size), _squares(within)
    inside.paste(news.crop(box), box[:2])
    return inside


def _grey(picture):
    return picture.convert("L").reduce(SQUARE)


def _squares(box):
    left, top, right, bottom = box
    return max(int(left) // SQUARE, 0), max(int(top) // SQUARE, 0), -(-int(right) // SQUARE), -(-int(bottom) // SQUARE)


def _wider(box, by):
    return box[0] - by, box[1] - by, box[2] + by, box[3] + by


def _count(mask):
    return mask.histogram()[255]


def _patches(news):
    box = news.getbbox()
    if box is None:
        return []
    if _count(news) > MANY:
        return [box]
    marks = news.load()
    waiting = {(x, y) for x in range(box[0], box[2]) for y in range(box[1], box[3]) if marks[x, y]}
    near, found = range(-GAP, GAP + 1), []
    while waiting:
        patch = [waiting.pop()]
        for x, y in patch:      # grows while it is walked
            neighbours = {(x + dx, y + dy) for dx in near for dy in near} & waiting
            waiting -= neighbours
            patch.extend(neighbours)
        across, down = zip(*patch)
        found.append((min(across), min(down), max(across) + 1, max(down) + 1))
    return sorted(found)


def _is_an_outline(news, patch):
    left, top, right, bottom = patch
    width, height = right - left, bottom - top
    if min(width, height) < RING:
        return False
    return not _count(news.crop((left + width // 4, top + height // 4, right - width // 4, bottom - height // 4)))
