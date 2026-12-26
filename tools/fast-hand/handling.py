"""What the hand is given to do, and what came of it: each step in the hand's own thread, with a leave asked before every press."""
import asyncio

import ink
from permit import Permit
from run import Over, Stale
from steps import nowhere


class Handling:
    def __init__(self, run, wire, watch, hand, desk, story, alongside):
        self._run = run
        self._wire = wire
        self._watch = watch
        self._hand = hand
        self._desk = desk
        self._story = story
        self._alongside = alongside
        self.acted_at = None                 # the present line's first press, on the run's clock
        self.suggestions = None              # the area of what popped up while a text was typed

    async def move_hand(self, step, scene, place=None, sizes=(None, None), own_window=False, permit=None, **how):
        """The hand does the step in its own thread, and asks a `Permit` before every press; gives it back. `how`: as in
        `Hand.carry`."""
        if self._run.halted.is_set():
            raise Over
        permit = permit or Permit(self._watch, self._run.halted, step, scene, place or nowhere, self.suggestions,
                                  own_window, lambda: self._hand.pointer, self._desk.words if self._desk else None)
        try:
            whole = await asyncio.to_thread(self._hand.carry, step, sizes[0], permit, sizes[1], **how)
        finally:
            self._watch.stepped()
            if self._hand.first_input is not None:
                self.acts(self._hand.first_input)
        if permit.popped_up:
            # The brain is about to see it. If it types on, a list of suggestions goes on
            # changing with every letter, and that is no news any more.
            self.suggestions = permit.popped_up
        if whole:
            return permit
        why = permit.why or self._hand.why
        if why and self._hand.dragging and step.verb == "drag":
            await self._wire.send_state(self._run.let_go())
        raise Stale(why) if why else Over

    def acts(self, moment):
        """The first thing the present line does goes out at this moment."""
        if self.acted_at is None:
            self.acted_at = moment - self._run.began
            self._run.log.write("input", cmd_id=self._wire.current, at=round(self.acted_at, 4))

    async def write(self, step, scene, seq):
        """A text goes from its first letter to its ink, and only then on. Its line breaks are written with it, not pressed."""
        writing = await asyncio.to_thread(self._desk.typist.writing, step, scene)
        try:
            await self.move_hand(step, scene, permit=writing, pasted=writing.pasted, first_alone=writing.first_alone, lines=True)
            if not await asyncio.to_thread(writing.finish):
                raise Stale(writing.why) if writing.why else Over
        except Stale as exc:
            look = self._watch.look()
            if str(exc) == "no_ink" and self._run.direct and any(ink.touches(box, look.area, 0) for box in look.covered):
                await self._alongside.clear(look.area)
            raise
        look = self._watch.peek()
        self._watch.guard.own(seq, look, self._desk.typist.own_rows(look).and_also(writing.own_doing(look)))

    def drops(self, step):
        """The step lets a button go on a new place."""
        return step.verb == "release" and self._hand.dragging and (step.button is not None or step.keys == ("all",))

    async def cancel_the_drag(self):
        self._story.forget_drag()
        await self._wire.send_state(self._run.let_go())
