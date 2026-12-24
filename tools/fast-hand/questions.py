"""The questions of a run: whether a step needs one (the rules are in `asking`), and the
wait for the caller's answer, with the brain's task parked when that takes long.
"""
import asyncio
from dataclasses import dataclass
from pathlib import Path
import time

from asking import (NOTHING_FOUND, NOTHING_KNOWN, RULES, Dialog, Named, presses_a_button, question_for, risk_word,
                    saves, words_in)
from lines import ACTING
from run import Open, Over
from saved import state

UNTOLD = "a file whose name cannot be told"


@dataclass(frozen=True)
class _Seen:
    """What a question about a step rests on."""
    named: tuple[Named, ...]        # what is under its places
    dialog: Dialog | None = None
    focused: str | None = None
    over: Path | str | None = None      # what a save of the document in front would write over, when this run did not write it itself
    file: Path | None = None            # what the step would write, as far as anybody knows
    on_disk: tuple | None = None        # the `saved.state` of that file

    def told(self):
        """What the caller has to go by: the words count, not the strokes that a blinking cursor is read as now and then."""
        named = [(name.name, words_in(name.written or ""), words_in(name.alone or ""), name.read) for name in self.named]
        return named, self.dialog, self.focused, self.over, self.file, self.on_disk


class Questions:
    def __init__(self, run, wire, *, hand, namer, search, front, approve):
        self._run = run
        self._wire = wire
        self._hand = hand
        self._namer = namer
        self._search = search
        self._front = front
        self._approve = approve
        self._asked = 0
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
        questions = [question_for(
            step, request=self._run.request, overview=look.overview, named=named, approve=self._approve,
            held=held, moved=bool(self._hand and self._hand.dragging),
            brain_asks=item["cmd_id"] in self._wire.debts, brain_reason=self._wire.debts.get(item["cmd_id"]),
            found=self._found, dialog=seen.dialog, focused=seen.focused, overwrites=seen.over) for named in seen.named]
        return min(filter(None, questions), key=lambda question: RULES.index(question.rule), default=None)

    async def still_so(self, look):
        """What the last question rested on is still what it was: a yes is for what was seen."""
        return (await self._look_at(look, *self._looked_at)).told() == self._seen.told()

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
        return _Seen(named, dialog, focused, over, file, file and state(file))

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

    async def ask(self, question, park_at):
        """Ask the caller and wait. A no, or silence, ends the run. `True`: the yes came after
        the brain's task was parked, which happens at `park_at`; `False`: it came in time."""
        run = self._run
        self._asked += 1
        event = run.log.write("question", n=self._asked, rule=question.rule, line=question.line,
                              why=question.why, cmd_id=self._wire.current, run=run.log.path.stem)
        since = time.monotonic()
        waiting = Open(event, question, since, since + run.settings.ask_timeout_s, run.loop.create_future())
        with run.lock:
            if run.result is not None:
                raise Over
            run.open = waiting
        run.out(event)
        await self._wait_for_answer(waiting, min(park_at, waiting.until))
        if waiting.word is None and park_at < waiting.until:
            await self._wire.park()
            await self._wait_for_answer(waiting, waiting.until)
        with run.lock:
            run.open = None
            word = waiting.word or "silence"
        run.log.write("answer", n=event["n"], answer=word, seconds=round(time.monotonic() - waiting.since, 6))
        if word != "yes":
            run.end("no", "the caller said no" if word == "no" else "nobody answered the question")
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
