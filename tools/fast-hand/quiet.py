"""The lines that touch nothing on the screen: `wait`, `copy`, and `done`, which is taken only when what it says can be seen."""
import asyncio

from run import Stale
import saved


class Quiet:
    def __init__(self, run, wire, watch, hand, desk, picture_of):
        """`picture_of(item)`: the picture that came with a `copy` line."""
        self._run = run
        self._wire = wire
        self._watch = watch
        self._hand = hand
        self._desk = desk
        self._picture_of = picture_of
        self._promised = saved.Promised(run)
        self._unseen = False                 # a `done` was refused once because a value could not be seen

    async def do(self, step, item):
        if step.verb == "wait":
            await self._run.nap(step.ms / 1000)
        elif step.verb == "done":
            if not await self._promised.kept(step.text):
                raise Stale("not_saved")
            if self._desk and not await self._values_stand_there():
                raise Stale("not_seen")
            self._wire.done_text = step.text
        elif step.verb == "copy":
            png = self._picture_of(item)
            self._run.check()
            await asyncio.to_thread(self._hand.clipboard.put_png, png)
            if self._desk:
                self._desk.copied_a_picture()

    async def _values_stand_there(self):
        """Look for every text this run has written. One that is not there is told to the brain once; then the end names it."""
        texts = self._desk.typist.texts
        if not texts.all:
            self._run.values = {"typed": 0, "seen": 0, "unseen": []}
            return True
        await self._watch.judge(lambda look: None)
        found = await asyncio.to_thread(texts.read_back, self._watch.look())
        unseen = [value.text for value, how in found if how != "whole"]
        self._run.values = {"typed": len(found), "seen": len(found) - len(unseen), "unseen": unseen}
        wrong = any(how == "else" for _, how in found) and not self._unseen
        self._unseen = self._unseen or wrong
        return not wrong
