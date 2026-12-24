"""The questions of a run: whether a step needs one (the rules are in `asking`), and the
wait for the caller's answer, with the brain's task parked when that takes long.
"""
import asyncio
from dataclasses import dataclass, replace
import os
from pathlib import Path
import time

from PIL import ImageDraw

import about
from asking import (AS_TODAY, NOTHING_FOUND, NOTHING_KNOWN, RULES, Dialog, Named, presses_a_button, question_for, risk_word,
                    saves, starts, words_in)
from lines import ACTING
from run import Open, Over
from saved import state
import target

UNTOLD = "a file whose name cannot be told"
SHOWS_THE_WINDOW = {"send", "runs", "pays", "signs_in", "risk_name", "no_name", "place_unread", "page_unread", "unnamed", "brain"}
RING = 34           # pixels: the circle around the place of a click on a question's picture
RED = (230, 30, 30)
LEAVES = {"send", "runs"}       # a yes to these needs the whole text


@dataclass(frozen=True)
class _Seen:
    """What a question about a step rests on."""
    named: tuple[Named, ...]        # what is under its places
    dialog: Dialog | None = None
    focused: str | None = None
    over: Path | str | None = None      # what a save of the document in front would write over, when this run did not write it itself
    file: Path | None = None            # what the step would write, as far as anybody knows
    on_disk: tuple | None = None        # the `saved.state` of that file
    selected: tuple[str, ...] | None = None     # what the Delete key would take

    def told(self):
        """What the caller has to go by: the words count, not the strokes that a blinking cursor is read as now and then."""
        named = [(name.name, words_in(name.written or ""), words_in(name.alone or ""), name.read) for name in self.named]
        return named, self.dialog, self.focused, self.over, self.file, self.on_disk, self.selected


class Questions:
    def __init__(self, run, wire, *, hand, namer, search, front, approve, desk=None):
        self._run = run
        self._wire = wire
        self._hand = hand
        self._namer = namer
        self._search = search
        self._front = front
        self._approve = approve
        self._desk = desk
        self._asked = 0
        self._pictures = []     # made for questions, for as long as the run goes on
        self._look = None       # the look the last question was made on,
        self._named = NOTHING_KNOWN     # what is under the place it is about,
        self._text = None       # and the text that would leave by it
        self._in_a_terminal = False
        self._found = None      # what the overview's search had found when the last step was looked at
        self._seen = None       # what the last step looked at rests on, and how it was looked at, to do it again
        self._looked_at = ()

    async def needed(self, step, item, look, places, searched):
        """What must be asked before this step, or `None`. `places`: the screen pixels it acts
        at. `searched`: a Return would start what the overview's search has found by now."""
        self._found = await self._result(step) if searched and look.overview is True else None
        held = tuple(self._hand.held) if self._hand else ()
        self._looked_at = step, places, held
        self._seen = seen = await self._look_at(look, *self._looked_at)
        self._look, self._text, effect, lands = look, None, AS_TODAY, [None] * len(seen.named)
        if self._desk and look.overview is not True:
            if step.verb in ("type", "press"):
                effect = await asyncio.to_thread(self._desk.effect, step, held, look, seen.dialog)
            lands = [await self._desk.lands(step, named, look, point) for named, point in zip(seen.named, places)] or lands
        questions = []
        for named, kind in zip(seen.named, lands):
            question = question_for(
                step, request=self._run.request, overview=look.overview, named=named, approve=self._approve,
                held=held, moved=bool(self._hand and self._hand.dragging),
                brain_asks=item["cmd_id"] in self._wire.debts, brain_reason=self._wire.debts.get(item["cmd_id"]),
                found=self._found, dialog=seen.dialog, focused=seen.focused, overwrites=seen.over, effect=effect, lands=kind)
            if question:
                questions.append((RULES.index(question.rule), self._called_rightly(question, kind, seen), named))
        if not questions:
            return None
        _, question, self._named = min(questions, key=lambda row: row[0])
        return question

    def _called_rightly(self, question, lands, seen):
        """With the kind the user is told: the words of a risky name say more than that it is one, and where a window asks, a key
        answers it."""
        if question.kind == "risk_name":
            focused = seen.focused and self._desk and target.effect(seen.focused)
            return replace(question, kind=lands or focused or question.kind)
        if question.rule == 4 and self._desk and seen.dialog and seen.dialog.read:
            return replace(question, kind="window_asks")
        if question.kind == "send" and self._desk and target.in_a_terminal(self._look.program, self._desk.keyboard.field()):
            return replace(question, kind="runs")
        return question

    async def text_that_leaves(self, question):
        """For a question by which a text would leave: all of it, `None` when it cannot be shown whole, `""` when this run has
        written none."""
        self._in_a_terminal = question.kind == "runs"
        self._text = await asyncio.to_thread(self._desk.typist.outgoing, self._look, self._in_a_terminal)
        return self._text

    async def fits(self, step):
        """What the overview's search has selected is the program an `open` names."""
        self._found = await self._result(step)
        return self._search is None or self._found is not None and starts(step, self._found)

    @property
    def found_names(self):
        return self._found.names if self._found else ()

    async def still_so(self, look):
        """What the last question rested on is still what it was: a yes is for what was seen."""
        if (await self._look_at(look, *self._looked_at)).told() != self._seen.told():
            return False
        if self._text is None:
            return True
        return self._text == await asyncio.to_thread(self._desk.typist.outgoing, look, self._in_a_terminal)

    async def _look_at(self, look, step, places, held):
        named = tuple([await asyncio.to_thread(self._namer, *point) for point in places]) or (NOTHING_KNOWN,)
        if self._front is None or look.overview is True or step.verb in ("move", "scroll", "open") or step.verb not in ACTING:
            return _Seen(named)
        return await asyncio.to_thread(self._read_front, step, held, named)

    def _read_front(self, step, held, named):
        front, files = self._front, self._run.files
        dialog, focused = front.dialog(), front.focused() if presses_a_button(step) else None
        over = file = None
        if any(saves(step, held, name, focused) for name in named):
            document = front.document()
            file = document and document.file
            if document is None or file and not state(file):
                over = UNTOLD
            elif file and not files.ours(file):
                over = file
        if files.filled and step.verb in ("click", "press") and (window := front.file_window()) and window.saves:
            file = files.filled[-1]
            if self._desk and "return" in step.keys and dialog is None and window.name == file.name and state(file) and not files.ours(file):
                over = file
        deletes = self._desk and "forwarddelete" in step.keys
        return _Seen(named, dialog, focused, over, file, file and state(file), self._desk.keyboard.selected() if deletes else None)

    def written_now(self):
        """The file the last step looked at has just written, or `None`."""
        seen = self._seen
        return seen.file if seen.file and self._run.files.note(seen.file, seen.on_disk) else None

    async def has_worked(self, step, rule, changed):
        """Whether the step the caller allowed under this rule has done something for good, as far as the screen tells: the Delete
        key `changed` it, or the window that asked, the button or the menu entry with the risky name has gone. A file's row that
        was only selected is still there."""
        if rule == 2 and "forwarddelete" not in step.keys:
            asked = self._seen.dialog
            return bool(asked and asked.destroying) and await asyncio.to_thread(self._front.dialog) is None
        if rule == 2:
            return changed
        if rule not in (1, 3) or step.verb != "click" or step.button != "left":
            return False
        named = await asyncio.to_thread(self._namer, *self._hand.pointer)
        if self._desk and named.read and target.effect(named.name or named.written or "", misread=True):
            return False
        return named.read and not (risk_word(named.name or "") or risk_word(named.written or "", misread=True))

    async def _result(self, step):
        """What a Return of this step would start, or `None` when it has none or nobody can tell."""
        if self._search is None:
            return None
        if step.verb == "type":     # what its text will have found by then nobody knows
            return NOTHING_FOUND if "\n" in step.text else None
        return await asyncio.to_thread(self._search) if step.verb == "open" or "return" in step.keys else None

    def same_result(self, scene):
        """The reason `scene` gives, or that a Return would no longer start what was looked at."""
        expected = self._found

        def reason(look):
            return scene(look) or ("result" if expected is not None and self._search() != expected else None)
        return reason

    async def _about(self, question, n):
        step, places, held = self._looked_at
        seen, look, keyboard = self._seen, self._look, self._desk and self._desk.keyboard
        picture = await asyncio.to_thread(self._picture, look, places, n) if question.kind in SHOWS_THE_WINDOW else None
        return about.told(
            question, step, request=self._run.request, keys=(*held, *step.keys), program=keyboard and keyboard.program(),
            title=look.title, named=self._named, dialog=seen.dialog, focused=seen.focused, found=self._found,
            over=None if seen.over == UNTOLD else seen.over, selected=seen.selected, text=self._text, picture=picture)

    def _picture(self, look, places, n):
        """The window as it stands, with a ring around the place of a click, in a file for the user's eyes."""
        shown, (left, top) = look.picture.crop(look.area), look.area[:2]
        for x, y in places:
            ImageDraw.Draw(shown).ellipse((x - left - RING, y - top - RING, x - left + RING, y - top + RING), outline=RED, width=4)
        path = self._run.log.path.with_name(f"{self._run.log.path.stem}-q{n}.png")
        with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "wb") as out:
            shown.save(out, "PNG", compress_level=1)
        self._pictures.append(path)
        return path

    def clear_away(self):
        """The run is over: its pictures of the user's windows go."""
        for path in self._pictures:
            path.unlink(missing_ok=True)

    async def ask(self, question, park_at):
        """Ask the caller and wait. A no, or silence, ends the run. `True`: the yes came after
        the brain's task was parked, which happens at `park_at`; `False`: it came in time."""
        run = self._run
        self._asked += 1
        told = await self._about(question, self._asked)
        since = time.monotonic()
        until = since + run.settings.ask_timeout_s
        event = run.log.write("question", n=self._asked, about=told, rule=question.rule, line=question.line,
                              why=question.why, until=until, cmd_id=self._wire.current, run=run.log.path.stem)
        waiting = Open(event, question, since, until, run.loop.create_future())
        with run.lock:
            if run.result is not None:
                raise Over
            run.open = waiting
        run.out(event)
        await self._wait_for_answer(waiting, min(park_at, waiting.until))
        if waiting.word is None and park_at < waiting.until:
            if not self._wire.parked:
                await self._wire.park()
            await self._wait_for_answer(waiting, waiting.until)
        with run.lock:
            run.open = None
            word = waiting.word or "silence"
        run.tell("answer", n=event["n"], answer=word, seconds=round(time.monotonic() - waiting.since, 6))
        if word != "yes":
            run.end("no", "the caller said no" if word == "no" else "nobody answered the question", word)
            raise Over
        self._wire.debts.pop(self._wire.current, None)      # paid
        return self._wire.parked

    async def _wait_for_answer(self, waiting, until):
        """Until this moment, the answer, or the end of the run."""
        over = asyncio.ensure_future(self._run.over.wait())
        await asyncio.wait({waiting.closed, over}, timeout=max(until - time.monotonic(), 0),
                           return_when=asyncio.FIRST_COMPLETED)
        over.cancel()
        if self._run.over.is_set():
            raise Over
