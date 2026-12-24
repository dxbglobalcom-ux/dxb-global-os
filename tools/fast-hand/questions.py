"""The questions of a run: whether a step needs one (the rules are in `asking`), and the
wait for the caller's answer, with the brain's task parked when that takes long.
"""
import asyncio
import time

from asking import NOTHING_KNOWN, question_for
from hand import screen_point
from run import Open, Over


class Questions:
    def __init__(self, run, wire, *, eye, hand, namer, frame_size, approve):
        self._run = run
        self._wire = wire
        self._eye = eye
        self._hand = hand
        self._namer = namer
        self._frame_size = frame_size
        self._approve = approve
        self._asked = 0

    async def needed(self, step, item, look):
        """What must be asked before this step, or `None`."""
        for point in self._points(step) or [None]:
            named = await asyncio.to_thread(self._namer, *point) if point else NOTHING_KNOWN
            question = question_for(
                step, request=self._run.request, overview=look.overview, named=named, approve=self._approve,
                held=tuple(self._hand.held) if self._hand else (), moved=bool(self._hand and self._hand.dragging),
                brain_asks=item["cmd_id"] in self._wire.debts, brain_reason=self._wire.debts.get(item["cmd_id"]))
            if question:
                return question
        return None

    def _points(self, step):
        """The screen pixels where a click or a drop would act."""
        if step.verb in ("click", "drag"):
            ends = [(step.x, step.y)] + ([(step.x2, step.y2)] if step.verb == "drag" else [])
            return [screen_point(x, y, self._frame_size, self._eye.screen) for x, y in ends]
        if self._hand is None or self._hand.pointer is None:
            return []
        at_pointer = step.verb == "hold" and step.button or step.verb == "release" and self._hand.dragging
        return [self._hand.pointer] if at_pointer else []

    async def ask(self, question):
        """Ask the caller and wait. A no, or silence, ends the run. `True`: the yes came after
        the brain's task was parked; `False`: it came in time."""
        run, settings = self._run, self._run.settings
        self._asked += 1
        event = run.log.write("question", n=self._asked, rule=question.rule, line=question.line,
                              why=question.why, cmd_id=self._wire.current)
        waiting = Open(event, question, time.monotonic(), run.loop.create_future())
        with run.lock:
            if run.result is not None:
                raise Over
            run.open = waiting
        run.out(event)
        await self._wait_for_answer(waiting, settings.patience_s)
        if waiting.word is None and settings.patience_s < settings.ask_timeout_s:
            await self._wire.park()
            await self._wait_for_answer(waiting, settings.ask_timeout_s)
        with run.lock:
            run.open = None
            word = waiting.word or "silence"
        run.log.write("answer", n=event["n"], answer=word, seconds=round(time.monotonic() - waiting.since, 6))
        if word != "yes":
            run.end("no", "the caller said no" if word == "no" else "nobody answered the question")
            raise Over
        return self._wire.parked

    async def _wait_for_answer(self, waiting, until_s):
        """Until the question is `until_s` old, has its answer, or the run is over."""
        until_s = min(until_s, self._run.settings.ask_timeout_s)
        over = asyncio.ensure_future(self._run.over.wait())
        await asyncio.wait({waiting.closed, over}, timeout=waiting.since + until_s - time.monotonic(),
                           return_when=asyncio.FIRST_COMPLETED)
        over.cancel()
        if self._run.over.is_set():
            raise Over
