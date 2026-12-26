"""The drawn page of DIRECT.md 7, as it answers to mouse and keyboard, and a run that is told of the keyboard."""
import functools
import threading
import time
from types import SimpleNamespace
from unittest.mock import patch

from PIL import Image, ImageDraw

from audit_bench import AuditRun
from harness import NoDesktop

with NoDesktop():
    from asking import Field, Found, Named
    from front import Place
    from names import Unread
    from run import Direct

SCREEN = (3440, 1440)
W1, W2 = Place("w1", (1680, 1400), (880, 40)), Place("w2", (860, 1400), (0, 40))
KEY, MARK = "ab" * 32, "0a1b2c3d"
SIGN = "dxb-fast-hand-" + MARK
ROWS, COLUMNS = (200, 308, 416, 520), (968, 1480, 1992)
SYMS = {0xFF09: "tab", 0xFF0D: "return", 0xFFE3: "ctrl", 0xFFE1: "shift", 0xFFEB: "super", 0xFF51: "left", 0xFF52: "up", 0xFF53: "right",
        0xFF54: "down", 0xFF1B: "escape", 0xFFFF: "delete"}


def at(n):
    """The frame point in the middle of the field `n`."""
    return f"{(COLUMNS[n % 3] + 240) // 2} {(ROWS[n // 3] + 30) // 2}"


CLICK = f"click {at(0)}"


class Page:
    """Twelve fields; the one with the keyboard has a thick outline and a mark behind its text."""

    def __init__(self, bench):
        self.bench = bench
        self.texts = [""] * 12
        self.focus = None           # a field, or "button"
        self.order = list(range(12))        # how a Tab goes through them
        self.tab = "moves"          # or "stays", "late", "button"
        self.blocks = []            # (box, grey) drawn over the page
        self.words = "Uçuş formu"   # what a reading of the whole page gives
        self.row = 1000             # letters in a row: a longer text goes on in the next one
        self.swallows_ctrl = False
        self.hint = 0               # letters of a grey hint in each empty field
        self.ink_after = 0          # seconds from a letter to its ink
        self.drawn = []             # when the page was drawn
        self.marked = False         # a Tab has marked what stands in the field: the next letter replaces it
        self.misread = lambda words: words
        self.unread = lambda box: False
        self.down = set()
        self.due = []               # (when, what) that happens by itself
        self.blinks = True          # the mark comes and goes every half second, and stands still so long after a key
        self.touched = time.monotonic()
        self.ticking = threading.RLock()
        self.on_key = lambda name: None
        self.on_click = lambda n: None
        self.draw()

    # --- what it does ----------------------------------------------------------------
    def after(self, call):
        what, *more = call
        if what == "move":
            self.pointer = more
        elif what == "button" and more[1]:
            self._clicked()
        elif what == "_ks":
            name = SYMS.get(more[0], chr(more[0]) if more[0] < 0x80 else str(more[0]))
            if not more[1]:
                self.down.discard(name)
                return
            self.down.add(name)
            self._key(name)

    def mark_shows(self):
        return not self.blinks or int((time.monotonic() - self.touched) / 0.5) % 2 == 0

    def _clicked(self):
        self.touched = time.monotonic()
        x, y = self.pointer
        for n in range(12):
            left, top = COLUMNS[n % 3], ROWS[n // 3]
            if left <= x < left + 480 and top <= y < top + 60:
                self.focus = n
        self.draw()
        self.on_click(self.focus)

    def _key(self, name):
        self.touched = time.monotonic()
        if name == "tab":
            self._tab()
        elif "ctrl" in self.down:
            if name == "v" and isinstance(self.focus, int) and not self.swallows_ctrl:
                self.texts[self.focus] += self.bench.clip.text
        elif len(name) == 1 and isinstance(self.focus, int):
            self.texts[self.focus] = name if self.marked else self.texts[self.focus] + name
            self.marked = False
        self.on_key(name)
        if self.ink_after and len(name) == 1:
            self.due.append((time.monotonic() + self.ink_after, lambda: None))
        else:
            self.draw()

    def _tab(self):
        if self.focus is None or self.tab == "stays":
            return
        def move():
            self.focus = "button" if self.tab == "button" else self.order[(self.order.index(self.focus) + 1) % 12]
            self.marked = self.focus != "button" and bool(self.texts[self.focus])
        if self.tab == "late":
            self.due.append((time.monotonic() + 0.3, move))
        else:
            move()

    def tick(self):
        """Called before every look, by whichever thread looks."""
        with self.ticking:
            for due in [due for due in self.due if due[0] <= time.monotonic()]:
                self.due.remove(due)
                due[1]()
                self.draw()
        if self.mark_shows() != self.drawn_with_a_mark and isinstance(self.focus, int):
            self.draw()

    # --- what it shows -----------------------------------------------------------------
    def draw(self):
        shows = self.drawn_with_a_mark = self.mark_shows()
        picture = Image.new("RGB", SCREEN, (32,) * 3)
        pen = ImageDraw.Draw(picture)
        pen.rectangle((880, 40, 2559, 1439), fill=(255,) * 3)
        for n, text in enumerate(self.texts):
            left, top = COLUMNS[n % 3], ROWS[n // 3]
            has_it = n == self.focus
            pen.rectangle((left, top, left + 479, top + 59), outline=(90 if has_it else 180,) * 3, width=4 if has_it else 1)
            for k in range(self.hint if not text else 0):
                pen.rectangle((left + 16 + 12 * k, top + 22, left + 23 + 12 * k, top + 37), fill=(150,) * 3)
            for k, letter in enumerate(text):
                if letter != " ":
                    x, y = left + 16 + 12 * (k % self.row), top + 22 + 30 * (k // self.row)
                    pen.rectangle((x, y, x + 7, y + 15), fill=(0,) * 3)
            if has_it and shows:
                x, y = left + 16 + 12 * (len(text) % self.row), top + 18 + 30 * (len(text) // self.row)
                pen.rectangle((x, y, x + 1, y + 23), fill=(0,) * 3)
        if self.focus == "button":
            pen.rectangle((1992, 700, 2200, 759), outline=(90,) * 3, width=4)
        for box, grey in self.blocks:
            pen.rectangle(box, fill=(grey,) * 3)
        self.paint(pen)
        self.bench.eye.set(picture=picture)
        self.drawn.append(time.monotonic())

    def paint(self, pen):
        """What else a page shows, over all of it."""

    def read(self, picture, box, page=False):
        """The drawn text of a box; of a whole page its words."""
        if page:
            return self.words(box) if callable(self.words) else self.words
        if self.unread(box):
            raise Unread
        read = []
        for n, text in enumerate(self.texts):
            for row in range(len(text) // self.row + 1):
                left, top = COLUMNS[n % 3] + 16, ROWS[n // 3] + 22 + 30 * row
                if top < box[3] and box[1] < top + 16:
                    letters = text[row * self.row:(row + 1) * self.row]
                    read.append("".join(letter for k, letter in enumerate(letters) if left + 12 * k < box[2] and box[0] < left + 12 * k + 8))
        return self.misread(" ".join(filter(None, read)))


class Keyboard:
    """What the desktop tells of the keyboard."""

    def __init__(self, bench):
        self.bench = bench
        self.told = None        # the `Field`
        self.in_the_bar = None  # that of a browser's address bar, when it tells of it
        self.name = "Google Chrome"
        self.files = None
        self.place = None       # the folder they lie in
        self.lies = lambda x, y: None       # what a click only selects there
        self.his = None         # when he touched something
        self.broken = False

    def field(self):
        return self.told() if callable(self.told) else self.told

    def bar(self):
        return self.in_the_bar() if callable(self.in_the_bar) else self.in_the_bar

    def has_it(self, id):
        field = self.field()
        return field is not None and field.id == id

    def folder(self):
        return self.place

    def names_under(self, x, y):
        return ()

    def under(self, x, y):
        return self.lies(x, y)

    def text_of(self, id):
        field = self.field()
        return field.text if field and field.id == id else None

    def selected(self):
        return self.files

    def program(self):
        return self.name

    def last_input(self):
        if self.broken:
            raise TimeoutError
        own = self.bench.hand.last_input or 0
        his = self.his() if callable(self.his) else self.his
        return max(own, his or 0)


class DirectRun(AuditRun):
    """`go(*batches)`: one run on the page, with both flags, as the user's own box starts it."""
    dialog = focused = document = file_window = None

    def setUp(self):
        super().setUp()
        self.eye.set(windows=(W2, W1), front="chrome", place="w1", holder="w1", program="Google Chrome", title="Uçuş - Google Chrome")
        self.page = Page(self)
        self.keyboard = Keyboard(self)
        self.op.after = self.page.after
        self.eye.before = lambda: self.page.tick()
        self.clip.text, self.clip.copies = "", 0
        put = self.clip.put_text
        self.clip.put_text = lambda text: (put(text), setattr(self.clip, "text", text))
        self.namer.default = Named(None, None)

    def with_client(self, **more):
        import client
        self.enterContext(patch.object(client, "FastHand", functools.partial(client.FastHand, **more)))

    def front(self):
        return SimpleNamespace(dialog=lambda: self.dialog, focused=lambda: self.focused, document=lambda: self.document,
                               file_window=lambda: self.file_window)

    def go(self, *batches, then=(), request="formu doldur", direct=True, approve=("return", "unnamed"), **settings):
        """`then`: the batches of the second task, when the first was given up."""
        import client
        given = dict(keyboard=self.keyboard, read=self.page.read, front=self.front(), brain=("gpt-6.1-terra", "low"),
                     direct=Direct(KEY, MARK, "/nowhere/sock") if direct else None)
        self.enterContext(patch.object(client, "FastHand", functools.partial(client.FastHand, **given)))
        self.request = request
        self.launch(list(batches), list(then), *[[]] * 6, request=request, approve=approve, **{"ask_timeout_s": 5, "patience_s": 4, **settings})

    def note_what_waits(self, noted):
        """The lines for which the run waits until the picture stands still."""
        work, wait = self.client._work, self.client._watch.judge
        async def judge(reason):
            noted.append(work._last_part and work._last_part.raw)
            return await wait(reason)
        self.client._watch.judge = judge

    def over(self, outcome="done", code=None, timeout=15):
        result = self.future.result(timeout)
        self.assertEqual((result.outcome, result.code), (outcome, code), (result, self.lines()))
        self.assertEqual(self.hand.held, [])
        end = self.events("end")[0]
        self.assertEqual((end["outcome"], end["code"]), (outcome, code))
        return end

    def lines(self):
        """What became of every line: `carried`, or why not."""
        return [event.get("why") or event["outcome"] for event in self.events("step")]

    def asked(self, kind, n=1):
        """The `about` of the question that stands open now."""
        self.until(lambda: self.client.question and len(self.events("question")) == n, label=f"question {n}")
        event = self.events("question")[n - 1]
        self.assertEqual(event["about"]["kind"], kind, event)
        return event["about"]

    def say(self, approved, n=1):
        self.assertTrue(self.client.answer(approved, n, "run", KEY))

    def letters(self):
        """What the hand typed, letter by letter."""
        return "".join(chr(call[1]) for call in self.calls if call[0] == "_ks" and call[2] and 0x20 <= call[1] < 0x7F)

    def pressed(self, sym):
        return self.calls.count(("_ks", sym, True))

    def texts_told(self):
        return [data["text"] for data in self.received("input.text.append")]


__all__ = ["CLICK", "DirectRun", "Field", "Found", "Named", "Place", "SIGN", "KEY", "MARK", "W1", "W2", "at"]
