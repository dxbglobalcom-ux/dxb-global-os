"""What new writing on the screen looks like, and whether a value that was typed stands there. Pure.

Two pictures are compared in squares of 4 x 4 screen pixels, as `scene` compares a place. All boxes are
`(left, top, right, bottom)` in screen pixels.
"""
from difflib import SequenceMatcher
import unicodedata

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
CARET = (3, 4, 15)      # squares: a writing mark is no wider than this, no lower and no higher
AT_AN_EDGE = 7          # squares: with the edge of its field, which gets another colour at the same moment, it is as wide at most
SMUDGE = 3              # signs: a mark or a line may be read as less
OUTLINE = 8             # squares: an outline that has come around a field is as wide at least
LONG_WORD = 5           # letters: from here on one of them may be misread
_ALIKE = str.maketrans({"’": "'", "‘": "'", "´": "'", "`": "'", "“": '"', "”": '"', "„": '"', "–": "-", "—": "-", "…": "..."})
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


def with_its_mark(text_box):
    """The box of a text, and room for the mark before, in or behind it."""
    left, top, right, bottom = text_box
    return left - BEFORE, top - ABOVE, right + BEHIND, bottom + ABOVE


def left(before, now, mark, within=None):
    """The mark has gone from its place and another field looks as if it had the keyboard now."""
    news = _news(before, now, within)
    if not _count(news.crop(_squares(mark))):
        return False
    return bool(fields(before, now, within, but=mark))


def fields(before, now, within=None, but=None):
    """What looks as if the keyboard had come there: a writing mark, or an outline around a field. What only changes, a line of a
    text that goes on by itself, is none. `but`: the mark of before; its field, whose outline goes, is not meant."""
    news = _news(before, now, within)
    found = [tuple(at * SQUARE for at in patch) for patch in _marked_fields(news)]
    return [box for box in found if but is None or not touches(box, but, 0)]


def outlines(before, now, within=None):
    """The outlines that have come or gone; inside them nothing else has changed."""
    news = _news(before, now, within)
    return [tuple(at * SQUARE for at in patch) for patch in _patches(news) if _is_an_outline(news, patch)]


def is_a_mark(box):
    """A patch of the size of a writing mark."""
    wide, low, high = (side * SQUARE for side in CARET)
    return box[2] - box[0] <= wide and low <= box[3] - box[1] <= high


def written(before, now, within=None, lives=None):
    """The patches that can be letters: an outline drawn around a button or a field is none. `lives`: the cells (`grid`) that move by
    themselves; they are left out where so much moves that one patch could not be told from the next."""
    news = _news(before, now, within)
    if lives is not None and _count(news) > MANY:
        news = ImageChops.subtract(news, lives.resize(news.size, Image.Resampling.NEAREST))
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


def most_of(text, read):
    """Nine in ten of the words of a long text were read at its place, in their order, and its end with them."""
    wanted, found, seen = words_in(text), words_in(read or ""), set()
    for block in SequenceMatcher(None, wanted, found, autojunk=False).get_matching_blocks():
        seen.update(range(block.a, block.a + block.size))
    end = range(max(len(wanted) - 10, 0), len(wanted))
    return bool(wanted) and len(seen) >= 0.9 * len(wanted) and sum(n in seen for n in end) >= 0.8 * len(end)


def red(picture):
    """The red part of a picture: in it the red line that a spelling checker draws under a word is as light as the page."""
    return picture.getchannel("R")


def exactly(text, readings):
    """This text stands there as it is, with every sign, and nothing before, in or behind it. One reading misreads a word here and
    another there: each word has to be read right in one of them, and between two words one of them has to show that nothing stands.
    What one of them has read beside it and is no smudge stands there."""
    wanted = _as_written(text)
    words, gaps = set(), set()      # those that were shown; a gap has the number of the word behind it
    for read in readings:
        found = _as_written(read or "")
        if wanted and "".join(wanted) == "".join(found):
            return True
        blocks = SequenceMatcher(None, wanted, found, autojunk=False).get_matching_blocks()
        if any(_more(wanted[a:b], found[c:d]) for a, b, c, d in _between(blocks)):
            return False
        for at, there, size in blocks:
            words.update(range(at, at + size))
            gaps.update(range(at + 1, at + size))
            if size and at == there == 0:
                gaps.add(0)
            if size and at + size == len(wanted) and there + size == len(found):
                gaps.add(len(wanted))
        if wanted and len(words) == len(wanted) and len(gaps) == len(wanted) + 1:
            return True
    return False


def _between(blocks):
    """What stands before, between and behind the words that are alike, as `(from, to)` in the one text and in the other."""
    ends = [(0, 0), *((at + size, there + size) for at, there, size in blocks)]
    return [(a, block.a, c, block.b) for (a, c), block in zip(ends, blocks)]


def _more(wanted, found):
    return sum(map(len, found)) - sum(map(len, wanted)) >= SMUDGE


def _as_written(text):
    """Its words with their signs; signs that look alike are one. An upright line by itself is the edge of a field, or its mark."""
    return [word for word in unicodedata.normalize("NFC", text).translate(_ALIKE).split() if word.strip("|")]


def is_flat(picture, box):
    """Nothing is written there."""
    return contrast(picture, box) < SQUARE_CHANGED


def is_ground(picture, box):
    """The box shows no more than what lies around it: neither a letter nor a mark, not even one that fills all of it."""
    around = picture.crop(_wider(box, BEFORE)).convert("L").histogram()
    ground = around.index(max(around))
    return all(abs(level - ground) < SQUARE_CHANGED for level in picture.crop(box).convert("L").getextrema())


def contrast(picture, box):
    lowest, highest = picture.crop(box).convert("L").getextrema()
    return highest - lowest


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


def _marked_fields(news):
    return [patch for patch in _patches(news) if is_a_mark([at * SQUARE for at in patch]) or _is_at_an_edge(patch)
            or patch[2] - patch[0] >= OUTLINE and _is_an_outline(news, patch)]


def _is_at_an_edge(patch):
    wide, high = patch[2] - patch[0], patch[3] - patch[1]
    return wide <= AT_AN_EDGE and wide < high <= CARET[2]


def _is_an_outline(news, patch):
    left, top, right, bottom = patch
    width, height = right - left, bottom - top
    if min(width, height) < RING:
        return False
    return not _count(news.crop((left + width // 4, top + height // 4, right - width // 4, bottom - height // 4)))
