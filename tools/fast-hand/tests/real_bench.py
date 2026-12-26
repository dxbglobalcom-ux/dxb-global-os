"""His own desktop, drawn: pages that never stand still, a browser with an address bar, a new document. For ZC1 to ZC23 of
`DIRECT-AMENDMENT-REAL-SCREEN.md`."""
import asyncio
import dataclasses
import random
import threading
import time

from direct_bench import CLICK, W1, W2, DirectRun, Field, Found, Named, Page, Place

W9 = Place("w9", W1.size, W1.at)
LEFT, TOP, RIGHT, BOTTOM = W1.box
EVERY_S = 0.1       # so often the living parts of a page change
RETURN, ESCAPE, V = 0xFF0D, 0xFF1B, 0x76


def letters(x, y, count, shift=0):
    """Blocks as large as letters, in a row from here on, and black."""
    return [((x + 12 * n + shift, y, x + 12 * n + shift + 7, y + 15), 0) for n in range(count)]


class LivingPage(Page):
    """`lively`: boxes that change again and again by themselves; `still`: what stands over them."""

    def __init__(self, bench):
        self.lively, self.still, self._lived_at = [], [], 0
        super().__init__(bench)

    def tick(self):
        super().tick()
        if self.lively and time.monotonic() - self._lived_at > EVERY_S:
            self._lived_at = time.monotonic()
            self.draw()

    def paint(self, pen):
        for box in self.lively:
            pen.rectangle(box, fill=(32 * random.randrange(8),) * 3)
        for box, grey in self.still:
            pen.rectangle(box, fill=(grey,) * 3)


class Browser(LivingPage):
    """An address bar in which the keys land behind ctrl+t and ctrl+l, and a list that opens under it. `ends`: how its titles end."""
    AT = LEFT + 200, TOP + 55

    def __init__(self, bench, ends=" - Google Chrome"):
        self.bar, self.in_the_bar, self.ends, self.has_a_bar = "", False, ends, True
        self.completes = ""     # an address it knows, and writes whole as soon as it is begun
        super().__init__(bench)

    def _key(self, name):
        if "ctrl" in self.down and name in ("t", "l") and self.has_a_bar:
            self.bar, self.in_the_bar, self.focus = "", True, None
            if name == "t":
                self.bench.eye.set(title=f"New Tab{self.ends}" if self.ends.startswith(" - ") else self.ends)
        elif self.in_the_bar and len(name) == 1 and "ctrl" not in self.down:
            self.bar += name
        self.touched = time.monotonic()
        super()._key(name)

    def paint(self, pen):
        super().paint(pen)
        completed = len(self.bar) > 3 and self.completes.startswith(self.bar)
        for box, grey in letters(*self.AT, len(self.completes if completed else self.bar)):
            pen.rectangle(box, fill=(grey,) * 3)
        if self.bar:        # the list has as many lines as it likes, and pictures of pages
            for n in range(8):
                pen.rectangle((LEFT + 200, TOP + 110 + 150 * n, LEFT + 500, TOP + 210 + 150 * n), fill=(80 + 20 * n,) * 3)


class Document(LivingPage):
    """One text that has the keyboard, wherever the mouse has clicked: a new document of an office, a chat box, an editor, a terminal."""
    AT, IN_A_ROW = (LEFT + 300, TOP + 220), 90

    def __init__(self, bench, prompt=""):
        self.text, self.prompt, self.marks, self.with_a_bar = "", prompt, True, False
        self.thin = ""          # letters that are no wider than the mark
        super().__init__(bench)
        self.focus = 0

    def _clicked(self):
        self.touched = time.monotonic()
        self.on_click(None)
        self.draw()

    def _key(self, name):
        self.touched = time.monotonic()
        if name == "return":
            self.text += "\n"
        elif "ctrl" in self.down:
            self.text += self.bench.clip.text if name == "v" else ""
        elif len(name) == 1:
            self.text += name
        self.on_key(name)
        self.draw()

    def rows(self):
        return [line[n:n + self.IN_A_ROW] for line in (self.prompt + self.text).split("\n") for n in range(0, max(len(line), 1), self.IN_A_ROW)]

    def paint(self, pen):
        pen.rectangle((LEFT, TOP, RIGHT - 1, BOTTOM - 1), fill=(255,) * 3)
        super().paint(pen)
        if self.with_a_bar and self.text:       # its save icon lights up, and its foot counts the words
            pen.rectangle((LEFT + 100, TOP + 70, LEFT + 130, TOP + 100), fill=(40,) * 3)
            pen.rectangle((LEFT + 300, BOTTOM - 30, LEFT + 420, BOTTOM - 10), fill=(120,) * 3)
        (x, y), rows = self.AT, self.rows()
        for n, row in enumerate(rows):
            at = x
            for letter in row:
                if letter != " ":
                    pen.rectangle((at, y + 30 * n, at + (1 if letter in self.thin else 7), y + 30 * n + 15), fill=(0,) * 3)
                at += 2 if letter in self.thin else 12
        if self.marks and self.mark_shows():
            x, y = at, y + 30 * (len(rows) - 1) - 4
            pen.rectangle((x, y, x + 1, y + 23), fill=(0,) * 3)
        for box, grey in self.blocks:
            pen.rectangle(box, fill=(grey,) * 3)

    def read(self, picture, box, page=False):
        """What stands in the box; when the picture is only a part of the screen, all of it."""
        if page:
            return "Uçuş"
        (x, y), found = self.AT, []
        whole = picture.width < 3000
        for n, row in enumerate(self.rows()):
            if whole or box[1] < y + 30 * n + 16 and y + 30 * n < box[3]:
                found.append("".join(letter for k, letter in enumerate(row) if whole or box[0] < x + 12 * k + 8 and x + 12 * k < box[2]))
        return self.misread("\n".join(found))


class RealRun(DirectRun):
    def setUp(self):
        super().setUp()
        self.show(LivingPage(self))

    def show(self, page):
        self.page = page
        self.op.after = page.after
        return page

    def plays(self, *batches, first=0.0, think=0.0):
        """A brain that begins after `first` seconds, plans every batch on the picture right behind the last result, and writes it `think`
        seconds later."""
        async def play(session):
            await session.state("active")
            await asyncio.sleep(first)
            for batch in batches:
                seq = session.latest
                await asyncio.sleep(think)
                for line in batch:
                    command = session.command(line, seq)
                    await session.send("computer.commands", cmds=[command])
                    result = await session.result(command)
                    if result["ok"] is not True:
                        if result["error"] != "stale_target":
                            await session.send("error", code="stopped", message=result["error"])
                            await session.state("stopped")
                            return
                        break
            await session.state("done")
        return play

    def go(self, *batches, then=(), first=0.0, think=0.0, **how):
        """As `DirectRun.go`; `then`: what the next task writes, when the first was given up."""
        import client
        import functools
        from unittest.mock import patch
        from run import Direct
        from direct_bench import KEY, MARK
        given = dict(keyboard=self.keyboard, read=self.page.read, front=self.front(), brain=("gpt-6.1-terra", "low"), direct=Direct(KEY, MARK, "/nowhere/sock"))
        self.enterContext(patch.object(client, "FastHand", functools.partial(client.FastHand, **given)))
        request = how.pop("request", "formu doldur")
        self.launch(self.plays(*batches, first=first, think=think), self.plays(*then, think=think), *[self.plays()] * 6, request=request,
                    approve=("return", "unnamed"), **{"ask_timeout_s": 8, "patience_s": 6, "silence_s": 12, **how})

    def wait(self, true, seconds=12):
        """Until this is true, or the run has ended."""
        self.until(lambda: true() or self.future.done(), seconds, "it")

    def comes(self, window=W9, **more):
        """Another window comes to the front. One that `belongs` to another is the document's that has come before it."""
        more = {"owner": "w8", **more} if more.get("belongs") else more
        self.shows(**{"windows": (W2, W1, window), "holder": window.id, "place": window.id, "front": f"another {window.id}", "overview": False,
                        "title": "Başka - Google Chrome", **more})

    def shows(self, **fields):
        """The desktop tells this now; what an older tool does not listen to it does not hear."""
        known = {field.name for field in dataclasses.fields(self.eye.current)}
        self.eye.set(**{name: told for name, told in fields.items() if name in known})

    def right_before_the_press(self, change):
        """`change` happens behind the last look that is taken before the hand gets a step he has said yes to."""
        import leave
        from unittest.mock import patch
        looks = leave.Leave._until_it_is_there_again

        async def last_look(*about):
            why = await looks(*about)
            change()
            return why
        self.enterContext(patch.object(leave.Leave, "_until_it_is_there_again", last_look))

    def goes_back(self):
        self.eye.set(windows=(W2, W1), holder="w1", place="w1", front="chrome", program="Google Chrome", title="Uçuş - Google Chrome")

    def opens(self, page, **window):
        """`open` finds one program, and its Return brings up a window that shows this page."""
        self.with_client(search=lambda: Found(("Program",), True))
        shown = self.show(page)
        key = page.on_key

        def on_key(name):
            if name == "super":
                self.eye.set(overview=True)
            elif name == "return" and self.eye.current.overview:
                self.comes(**window)
                shown.text = ""
            else:
                key(name)
        page.on_key = on_key
        self.keyboard.name = "Program"
        return page

    def soon(self, seconds, action):
        timer = threading.Timer(seconds, action)
        timer.start()
        self.addCleanup(timer.cancel)

    def kinds(self):
        """What was asked, in order."""
        return [event["about"]["kind"] for event in self.events("question")]

    def presses(self):
        return self.calls.count(("button", "left", True))


__all__ = ["BOTTOM", "Browser", "CLICK", "Document", "ESCAPE", "Field", "Found", "LEFT", "LivingPage", "Named", "Place", "RETURN", "RIGHT", "RealRun",
           "TOP", "V", "W1", "W2", "W9", "letters"]
