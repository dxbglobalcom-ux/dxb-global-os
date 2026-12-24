"""The questions of a run: whether a step needs one (the rules are in `asking`), and the
wait for the caller's answer, with the brain's task parked when that takes long.
"""
import asyncio
import time

from asking import NOTHING_FOUND, NOTHING_KNOWN, RULES, question_for
from lines import ACTING
from run import Open, Over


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

    async def needed(self, step, item, look, places, searched):
        """What must be asked before this step, or `None`. `places`: the screen pixels it acts
        at. `searched`: a Return would start what the overview's search has found by now."""
        self._found = await self._result(step) if searched and look.overview is True else None
        dialog = await self._dialog(step)
        questions = []
        for point in places or [None]:
            named = await asyncio.to_thread(self._namer, *point) if point else NOTHING_KNOWN
            questions.append(question_for(
                step, request=self._run.request, overview=look.overview, named=named, approve=self._approve,
                held=tuple(self._hand.held) if self._hand else (), moved=bool(self._hand and self._hand.dragging),
                brain_asks=item["cmd_id"] in self._wire.debts, brain_reason=self._wire.debts.get(item["cmd_id"]),
                found=self._found, dialog=dialog))
        return min(filter(None, questions), key=lambda question: RULES.index(question.rule), default=None)

    async def _dialog(self, step):
        """What the window in front asks, for a step that could press one of its buttons."""
        if self._front is None or step.verb in ("move", "scroll", "open") or step.verb not in ACTING:
            return None
        return await asyncio.to_thread(self._front.dialog)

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
