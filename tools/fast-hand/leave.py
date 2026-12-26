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
from values import told

WHOLE = {"send", "runs", "window_unread"}   # a yes to these rests on all that is written in the window
STAYS = {"elsewhere", "key_unseen"}     # a yes to these holds in that window until the run ends
MARGIN_S = 1        # of the time the brain gives a line, for what nobody has counted
WINDOW_BACK_S = 1   # after a yes, until the window it was given for is in front again,
BACK_AGAIN_S = 3    # and until that shows what he was asked about
LEFT = {            # what is left to the user, by the `code` of the run's end
    None: "sending is left to the user: the whole text cannot be shown",
    "command": "the command is left to the user: the whole of it cannot be shown",
    "save": "the save is left to the user: its folder or name cannot be confirmed",
    "key": "the key is left to the user: nobody can show what it does here",
    "changed": "what the user was asked about has changed before his answer could be used",
    "selection": "the deletion is left to the user: what is selected cannot be read, and it would not come back",
}
CLICK_FIRST = ('The keyboard was not where this line belongs: nothing was typed. First click the field it is for, or write '
               'open "<the program>"; then type. ')
NO_RETURN = "Return was not pressed, it could have sent something: click instead. "
NO_FIELD = ("The key was not pressed: nothing shows that the keyboard is in a field. To write over what stands in a field, click it "
            "three times (click X Y x3) and type. ")
NO_COMMAND_LINE = 'There is no command line to press here. Write open "<the program>", or open "https://<the address>". '
NOT_SEEN = "Nothing was removed: what is selected cannot be read, and it would not come back. Click the file it is about first. "


class Leave:
    def __init__(self, run, wire, watch, questions, *, hand, desk, places, landing, story, handling, alongside, give_back):
        """`give_back(why, more, step, item)`: the line is not carried out, and the brain gets the rest as a new task."""
        self._run = run
        self._wire = wire
        self._watch = watch
        self._questions = questions
        self._hand = hand
        self._desk = desk
        self._places = places
        self._landing = landing
        self._story = story
        self._handling = handling
        self._alongside = alongside
        self._give_back = give_back
        self.allowed = None                  # the rule under which the caller has just allowed the step
        self.put_back = []                   # modifiers that went down again after a late yes: they come up behind the step
        self._by = None                      # until when the brain waits for the present line
        self._keys_allowed = set()           # `(window, keys)` the user has said yes to
        self._yes_at = None                  # when he said yes to the present step, until it is used
        self._sent_away = set()              # for what reasons the task has begun anew once
        self.begun = False                   # a part of the present line has gone out

    def new_line(self, by):
        """`by`: until when the brain waits for it."""
        self.allowed, self.put_back, self._yes_at, self.begun = None, [], None, False
        self._by = by

    async def ask_first(self, step, item, scene, place, places, park_at):
        """Come back when the step may be done now: the scene is the right one, and the
        caller has said yes where a yes is needed. Gives `scene` and `place`, as in `Permit`, for
        what is left to be compared."""
        look = await self.judge(step, scene, place)
        if self._desk and target.opens_a_command_line((*self._hand.held, *step.keys)):
            await self._once("command_line", NO_COMMAND_LINE, step, item)
            raise Stale("command_line")     # he could not tell from a question what would be run there
        if self._desk and (why := await asyncio.to_thread(self._desk.why_not_here, step, look)):
            await self._once("keyboard", CLICK_FIRST, step, item)
            if not look.front:
                raise Stale("keyboard")     # there is no window he could say yes to
            look = await self._all_in_sight(step, look, scene, place)
            question = Question(4, step.raw, f"The run has not put the keyboard here ({why}).", "elsewhere")
            await self._questions.needed(step, item, look, places, searched=False)
            scene, place = await self._ask(question, step, item, look, scene, place, places, park_at)
            look = await self._see_the_window_back(look)      # another one may stand in front by now: he was not asked about that
            await asyncio.to_thread(self._desk.take_the_seat, look)
        closes = self._desk and self._change_of_his_windows(step, look, places)
        question = await self._questions.needed(step, item, look, places, searched=step.verb != "open")
        if closes and (question is None or question.rule != 2):
            question = Question(2, step.raw, "It closes the window, or a part of it.", "closes")
        if question is None or question.kind == "key_unseen" and self._this_key(step, look) in self._keys_allowed:
            self.in_time(step)
            return scene, place
        if self._desk:
            if (seen := await self._all_in_sight(step, look, scene, place)) is not look:
                look = seen
                question = await self._questions.needed(step, item, look, places, searched=step.verb != "open") or question
            await self._may_be_asked(question, step, item)
        return await self._ask(question, step, item, look, scene, place, places, park_at)

    @property
    def covers(self):
        """The user has said yes to the present step, and that yes is for this one time alone."""
        return self._yes_at is not None

    async def refused(self):
        """The step was not carried out, or not to its end. When the user had said yes to it he is not asked a second time, and the brain does
        not get it again."""
        if self._desk and self.covers:
            await self._his_yes_is_spent()

    async def _his_yes_is_spent(self):
        await self._count_the_texts()
        deed = self._yes_at and self._hand.first_deed
        if self.begun or deed and deed > self._yes_at or self._run.values["typed"]:
            self._run.values["part"] = True
        self._leave_it("changed")

    def _this_key(self, step, look):
        return look.holder, frozenset((*self._hand.held, *step.keys))

    async def _may_be_asked(self, question, step, item):
        """Nobody is asked for a yes to what cannot be shown: the step is left to the user."""
        if question.kind in LEAVES and not (text := await self._questions.text_that_leaves(question)):
            if text == "" and "return" in step.keys:
                await self._once("send", NO_RETURN, step, item)
            stands = await self._count_the_texts()
            self._leave_it(await self._questions.left_undone(question, stands))
        if self._questions.deletes_unseen(question):
            await self._once("selection", NOT_SEEN, step, item)
            await self._count_the_texts()
            self._leave_it("selection")
        if question.kind == "key_unseen" and target.on_the_text(step.keys):
            await self._once("field", NO_FIELD, step, item)

    def _leave_it(self, code):
        self._run.end("left", LEFT[code], code)
        raise Over

    async def _count_the_texts(self):
        """The end tells of the texts of this run that still stand, as behind a `done`. Whether one does in the window in front."""
        look = self._watch.look()
        found = await asyncio.to_thread(self._desk.typist.texts.still_there, look)
        self._run.values = told(found)
        if not self._desk.typist.texts.with_the_keyboard:
            self._run.values["cursor"] = "elsewhere"
        return any(value.window == look.holder for value, _ in found)

    async def _all_in_sight(self, step, look, scene, place):
        """The look a question can rest on: no window of ours covers a part of the window it is about."""
        if not self._run.direct or not self._alongside.is_covered(look.area):
            return look
        await self._alongside.clear(look.area, for_a_question=True)
        if self._alongside.is_covered(look.area):
            raise Stale("sign")
        return await self.judge(step, scene, place)

    def in_time(self, step):
        """`Stale` when the brain would give the line up before the step is done. It is one account from the line's arrival on, for
        all that was read and asked meanwhile."""
        if self._desk and not self._wire.parked and self._by - time.monotonic() < seconds(step) + MARGIN_S:
            raise Stale("time")

    async def judge(self, step, scene, place):
        """The look the step may be carried out on; `Stale` when the scene has changed."""
        if step.verb not in ACTING:
            return self._watch.look()
        if self._desk:
            self._desk.looks_at(step, self._hand.held)
            look, why = await self._watch.judge_now(lambda look: scene(look) or place(look))
        else:
            look, why = await self._watch.judge(scene)
        self._places.standing(look)
        moved = place(look) if why is None and not self._desk else None
        if why := moved or why:
            raise Stale(why)
        self.in_time(step)
        return look

    def _change_of_his_windows(self, step, look, places):
        """Whether the step closes a window, as the user's sentence asks; `Stale` when it changes one and he did not ask."""
        if not self._desk.copies.may_paste(step, self._hand.held):
            raise Stale("clipboard")
        if self._desk.seating.is_its_tip(look):
            return None
        change = target.on_his_windows(step, self._hand.held, look.program, look.area, places, self._run.request)
        if change == "window":
            raise Stale("window")
        return change

    async def _ask(self, question, step, item, look, scene, place, places, park_at):
        """Ask, and come back with what has to be as it was when the question was asked."""
        guard, keys_only, dropping = self._watch.guard, only_keys(step), self._handling.drops(step)
        this_key = self._this_key(step, look)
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
            return guard.differs(asked_on, look, keys_only)

        def place_asked_on(look):
            return "place" if any(guard.place_differs(asked_on, look, point) for point in places) else None

        if self._desk:
            scene_asked_on, place_asked_on = self._landing.allowed(asked_on, places, question.kind in WHOLE)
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
        if self._desk and not dropping:
            if why := await self._until_it_is_there_again(step, scene, place):
                self._run.log.write("scene", cmd_id=item["cmd_id"], frame_seq=item["frame_seq"], why=f"after his yes: {why}")
                await self._his_yes_is_spent()
            if question.kind == "key_unseen":
                self._keys_allowed.add(this_key)
            if question.kind not in STAYS:
                self._yes_at = time.monotonic()
                scene, place = self._as_he_was_shown(scene, place)
        elif not await self._questions.still_so(await self.judge(step, scene, place)):
            raise Stale("question")
        if self._run.direct or parked:
            for name in held:
                if name not in self._hand.held:
                    await self._handling.move_hand(key("hold", name), scene)
                    if parked:      # its `release` belongs to the task that is over
                        self.put_back.append(name)
        return scene, place

    def _as_he_was_shown(self, scene, place):
        """`scene` and `place` with all that his yes was given to, asked once more right before a press: first what takes a moment to read,
        then the picture as it is by then."""
        def still(look):
            return scene(self._watch.peek()) if self._questions.holds(look) else "question"
        return still, lambda look: place(self._watch.peek())

    async def _until_it_is_there_again(self, step, scene, place):
        """Until what he was asked about stands as it stood: the question's own window fades away over it, the page gets the keyboard back,
        a line under a misspelt word comes and goes. Gives why not, or `None`."""
        until = time.monotonic() + BACK_AGAIN_S
        while True:
            look = self._watch.look()
            why = scene(look) or place(look) or (None if await self._questions.still_so(look) else "question")
            if why is None or time.monotonic() >= until:
                return why
            await self._run.nap(self._run.settings.min_gap_s)

    async def _see_the_window_back(self, asked_on):
        """The question had a window of its own. A yes counts only for the window it was asked about, and once all of it is seen again. Gives
        the look on which it is."""
        self._desk.hands.excuse()
        until = time.monotonic() + WINDOW_BACK_S
        while (look := self._watch.look()).holder != asked_on.holder or look.front != asked_on.front or (
                self._run.direct and self._alongside.is_covered(look.area) and time.monotonic() < until):
            if time.monotonic() >= until:
                self._run.end("no", "the window the question was about did not come back to the front", "front")
                raise Over
            await self._run.nap(self._run.settings.min_gap_s)
        self._desk.hands.excuse()
        return look

    async def _once(self, why, more, step, item):
        """The first time in a run for this reason the line is not carried out, and the brain begins anew with a sentence more."""
        if why not in self._sent_away:
            self._sent_away.add(why)
            await self._give_back(why, more, step, item)
