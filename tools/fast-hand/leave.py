"""May a step be done now? It is judged against the screen and against where the keyboard is, and the caller is asked when it must be.
What a yes was given for has to be there still when the step is done.
"""
import asyncio
import time

from asking import Question
from hand import seconds
from lines import ACTING, MODIFIERS
from questions import LEAVES
from run import Over, Stale
from steps import key, only_keys
import target

MARGIN_S = 1        # of the time the brain gives a line, for what nobody has counted
WINDOW_BACK_S = 1   # after a yes, until the window it was given for is in front again
SEND = "sending is left to the user: the whole text cannot be shown"
CLICK_FIRST = ('The keyboard was not where this line belongs: nothing was typed. First click the field it is for, or write '
               'open "<the program>"; then type. ')
NO_RETURN = "Return was not pressed, it could have sent something: click instead. "


class Leave:
    def __init__(self, run, wire, watch, questions, *, hand, desk, places, story, handling, give_back):
        """`give_back(why, more, step, item)`: the line is not carried out, and the brain gets the rest as a new task."""
        self._run = run
        self._wire = wire
        self._watch = watch
        self._questions = questions
        self._hand = hand
        self._desk = desk
        self._places = places
        self._story = story
        self._handling = handling
        self._give_back = give_back
        self.allowed = None                  # the rule under which the caller has just allowed the step
        self.put_back = []                   # modifiers that went down again after a late yes: they come up behind the step
        self._by = None                      # until when the brain waits for the present line
        self._sent_away = set()              # for what reasons the task has begun anew once

    def new_line(self, by):
        """`by`: until when the brain waits for it."""
        self.allowed, self.put_back = None, []
        self._by = by

    async def ask_first(self, step, item, scene, place, places, park_at):
        """Come back when the step may be done now: the scene is the right one, and the
        caller has said yes where a yes is needed. Gives `scene` and `place`, as in `Permit`, for
        what is left to be compared."""
        look = await self.judge(step, scene, place)
        if self._desk and (why := await asyncio.to_thread(self._desk.why_not_here, step, look)):
            if "keyboard" not in self._sent_away:
                await self._send_away("keyboard", CLICK_FIRST, step, item)
            question = Question(4, step.raw, f"The run has not put the keyboard here ({why}).", "elsewhere")
            await self._questions.needed(step, item, look, places, searched=False)
            scene, place = await self._ask(question, step, item, look, scene, place, places, park_at)
            look = self._watch.look()
            self._desk.seat.given(look)
        closes = self._desk and self._change_of_his_windows(step, look, places)
        question = await self._questions.needed(step, item, look, places, searched=step.verb != "open")
        if closes and (question is None or question.rule != 2):
            question = Question(2, step.raw, "It closes the window, or a part of it.", "closes")
        if question is None:
            return scene, place
        if self._desk and question.kind in LEAVES and not (text := await self._questions.text_that_leaves(question)):
            if text == "" and "return" in step.keys and "send" not in self._sent_away:
                await self._send_away("send", NO_RETURN, step, item)
            self._run.end("left", SEND)
            raise Over
        return await self._ask(question, step, item, look, scene, place, places, park_at)

    async def judge(self, step, scene, place):
        """The look the step may be carried out on; `Stale` when the scene has changed."""
        if step.verb not in ACTING:
            return self._watch.look()
        if self._desk and self._desk.goes_at_once(step, self._hand.held):
            look = self._watch.look()
            why = scene(look)
        else:
            look, why = await self._watch.judge(scene)
        self._places.standing(look)
        moved = place(look) if why is None or self._desk and why == "picture" else None
        if why := moved or why:
            raise Stale(why)
        if self._desk and not self._wire.parked and self._by - time.monotonic() < seconds(step) + MARGIN_S:
            raise Stale("time")
        return look

    def _change_of_his_windows(self, step, look, places):
        """Whether the step closes a window, as the user's sentence asks; `Stale` when it changes one and he did not ask."""
        change = target.on_his_windows(step, self._hand.held, look.program, look.area, places, self._run.request)
        if change == "window":
            raise Stale("window")
        if not self._desk.may_paste(step, self._hand.held):
            raise Stale("clipboard")
        return change

    async def _ask(self, question, step, item, look, scene, place, places, park_at):
        """Ask, and come back with what has to be as it was when the question was asked."""
        guard, keys_only, dropping = self._watch.guard, only_keys(step), self._handling.drops(step)
        asked_on, was_parked = guard.scene(look), self._wire.parked
        held = [name for name in self._hand.held if name in MODIFIERS]
        button_down = held != self._hand.held
        if self._run.direct:
            if button_down:
                await self._handling.cancel_the_drag()
                raise Stale("drag")
            for name in reversed(held):
                await asyncio.to_thread(self._hand.carry, key("release", name), None)

        def scene_asked_on(look):
            if self._desk:
                return guard.window_differs(asked_on, look) or (None if guard.same(asked_on, look) else "question")
            return guard.differs(asked_on, look, keys_only)

        def place_asked_on(look):
            return "place" if any(guard.place_differs(asked_on, look, point) for point in places) else None

        parked = await self._questions.ask(question, park_at)
        self.allowed = question.rule
        if self._desk:
            await self._see_the_window_back(look)
            scene, place = scene_asked_on, place_asked_on
        if parked:
            if button_down and not was_parked:
                self._story.forget_drag()
            if dropping:
                raise Stale("the drag was cancelled while the question waited")
            scene, place = scene_asked_on, place_asked_on
        elif dropping:
            _, why = await self._watch.judge(lambda look: scene_asked_on(look) or place_asked_on(look))
            if why:
                await self._handling.cancel_the_drag()
                raise Stale(why)
        # The step may still be carried out, and on the very thing the caller said yes to.
        if not await self._questions.still_so(await self.judge(step, scene, place)):
            raise Stale("question")
        if self._run.direct or parked:
            for name in held:
                if name not in self._hand.held:
                    await self._handling.move_hand(key("hold", name), scene)
                    if parked:      # its `release` belongs to the task that is over
                        self.put_back.append(name)
        return scene, place

    async def _see_the_window_back(self, asked_on):
        """The question had a window of its own. A yes counts only for the window it was asked about."""
        self._desk.hands.excuse()
        until = time.monotonic() + WINDOW_BACK_S
        while (look := self._watch.look()).holder != asked_on.holder or look.front != asked_on.front:
            if time.monotonic() >= until:
                self._run.end("no", "the window the question was about did not come back to the front", "front")
                raise Over
            await self._run.nap(self._run.settings.min_gap_s)
        self._desk.hands.excuse()

    async def _send_away(self, why, more, step, item):
        """The line is not carried out, and the brain begins anew with a sentence more; once in a run for each reason."""
        self._sent_away.add(why)
        await self._give_back(why, more, step, item)
