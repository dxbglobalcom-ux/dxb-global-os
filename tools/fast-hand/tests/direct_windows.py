"""Windows of normal size as they were measured (`hidden-desktop/direct/own-doing.py`): the text editor, whose title follows the text,
and Files, whose address box opens a list and whose foot tells what is selected. Both tell the desktop what they hold."""
import time

from PIL import Image, ImageDraw

from direct_bench import SCREEN, W2, DirectRun, Field, Place
from harness import NoDesktop

with NoDesktop():
    from document import Document

AT, SIZE = (1370, 476), (700, 520)
LEFT, TOP = AT
RIGHT, BOTTOM = LEFT + SIZE[0], TOP + SIZE[1]
WINDOW = Place("w1", SIZE, AT)
MENU = (LEFT + 100, TOP + 20, LEFT + 590, TOP + 300)      # with its shadow, which lies over the row it hangs from


def frame(x, y):
    """The frame point of a place in the window."""
    return f"{(LEFT + x) // 2} {(TOP + y) // 2}"


class Window:
    """What both share: a title bar, one text with the keyboard, and what stands in the bench's way of asking."""

    def __init__(self, bench):
        self.bench, self.text, self.down = bench, "", set()
        self.blocks = []        # foreign news: (box, grey)
        self.on_key = lambda name: None

    def tick(self):
        pass

    def after(self, call):
        from direct_bench import SYMS
        what, *more = call
        if what == "move":
            self.pointer = more[0] - LEFT, more[1] - TOP
        elif what == "button" and more[1]:
            self.clicked(*self.pointer)
        elif what == "_ks":
            name = SYMS.get(more[0], chr(more[0]) if more[0] < 0x80 else str(more[0]))
            (self.down.add if more[1] else self.down.discard)(name)
            if more[1]:
                self.key(name)
                self.on_key(name)
        else:
            return
        self.draw()

    def draw(self):
        picture = Image.new("RGB", SCREEN, (32,) * 3)
        self.pen = ImageDraw.Draw(picture)
        self.pen.rectangle((LEFT, TOP, RIGHT - 1, BOTTOM - 1), fill=(255,) * 3)
        self.pen.rectangle((LEFT, TOP, RIGHT - 1, TOP + 45), fill=(235,) * 3)
        self.show()
        for box, grey in self.blocks:
            self.pen.rectangle(box, fill=(grey,) * 3)
        self.bench.eye.set(picture=picture)

    def write(self, text, x, y):
        """Letters in blocks, from this place in the window on."""
        for k, letter in enumerate(text):
            if letter != " ":
                self.pen.rectangle((LEFT + x + 9 * k, TOP + y, LEFT + x + 9 * k + 6, TOP + y + 13), fill=(0,) * 3)

    def read(self, picture, box, page=False):
        return ""


class Editor(Window):
    field = "document"

    def told(self):
        return Field("document", "text", "", self.text)

    def clicked(self, x, y):
        pass

    def key(self, name):
        if len(name) == 1 and not self.down & {"ctrl"}:
            self.text += name
            self.bench.eye.set(title=f"{self.text} (Draft) - Text Editor")

    def show(self):
        title = f"{self.text or 'New Document'} (Draft)"
        self.write(title, 350 - 9 * len(title) // 2, 14)
        self.write(self.text, 12, 62)


class Files(Window):
    """Two files side by side, the first selected by a click on it."""
    selected = address = False
    late = 0                # seconds from a click until what it has selected is shown
    clicked_at = 0

    def told(self):
        return Field("address", "text", "", self.text, "location_entry") if self.address else Field("list", "table", "Content View", None)

    def names_under(self, x, y):
        return ()

    def under(self, x, y):
        return "row" if y > 60 else None

    def clicked(self, x, y):
        self.selected, self.clicked_at = 380 <= x < 520 and 66 <= y < 194, time.monotonic()

    def tick(self):
        if self.late and self.selected and time.monotonic() - self.clicked_at > self.late:
            self.late = 0
            self.draw()

    def key(self, name):
        if name == "l" and "ctrl" in self.down:
            self.address, self.text = True, ""
        elif name == "return":
            self.address = False
        elif len(name) == 1 and self.address and not self.down & {"ctrl"}:
            self.text += name
        windows = (W2, WINDOW, *([Place("menu", (MENU[2] - MENU[0], MENU[3] - MENU[1]), MENU[:2])] if self.address and self.text else []))
        self.bench.eye.set(windows=windows)

    def show(self):
        for n, name in enumerate(("not", "sil beni")):
            if n == 1 and self.selected and not self.late:
                self.pen.rectangle((LEFT + 380, TOP + 66, LEFT + 520, TOP + 194), fill=(225,) * 3)
            self.write(name, 230 + 170 * n, 160)
        if self.selected and not self.late:
            self.pen.rectangle((RIGHT - 210, BOTTOM - 28, RIGHT - 14, BOTTOM - 6), fill=(200,) * 3)
            self.write("sil beni secili", RIGHT - LEFT - 200, SIZE[1] - 24)
        if self.address:
            self.write(self.text, 180, 14)
            if self.text:
                self.pen.rectangle((MENU[0] + 16, MENU[1] + 28, MENU[2] - 16, MENU[3] - 16), fill=(245,) * 3)
                for n in range(8):
                    self.write("ev/klasor" + "xyz"[len(self.text) % 3] * 9, 140, 60 + 25 * n)


class SmallRun(DirectRun):
    """`stand(Editor)`, then `go`: the run finds this window in front."""

    def stand(self, kind, program):
        self.page, self.document = kind(self), Document(None)
        self.op.after = self.page.after
        self.eye.set(windows=(W2, WINDOW), program=program, front=program, title="New Document (Draft) - Text Editor" if kind is Editor else "dxb-bench")
        self.keyboard.told, self.keyboard.name = self.page.told, "Files" if kind is Files else "Text Editor"
        self.keyboard.lies = getattr(self.page, "under", lambda x, y: None)
        self.page.draw()
        return self.page

    def news_beside(self, at_letter):
        """A block of 200 x 200 that no step of the hand has brought, at this letter."""
        self.page.on_key = lambda name: name == at_letter and self.page.blocks.append(
            ((LEFT + 400, TOP + 300, LEFT + 600, TOP + 500), 90))


__all__ = ["AT", "Editor", "Files", "MENU", "SmallRun", "WINDOW", "frame", "time"]
