"""The work of a run: the brain's lines one by one, each from its arrival to its result. A
line is judged against the screen, asked about when it must be, and done by the hand.
"""
import asyncio
import base64
from collections import Counter
from contextlib import suppress

from websockets.exceptions import ConnectionClosed

from again import Again
from alongside import Alongside
from asker import Hangs
from asking import SHIFTS
import filewindow
from hand import screen_point, seconds
from handling import Handling
from landing import Landing
from leave import MARGIN_S, Leave
from lines import ACTING, MODIFIERS, NO_WAY, BadLine, is_an_address, parse
from opening import WINDOW_S, Opening
from overview import OVERVIEW_S, Overview, overview_closed, search_left
from places import Places, ends
from quiet import Quiet
from run import Over, Parked, Stale
from steps import key, only_keys, parts
from story import Story
from way import Way

SAME_ANSWER_S = 0.5     # the lines of one answer follow each other's results in a few hundredths
SHOWING = {"click", "press", "open"}    # after these the screen gets time to show their result
OPENING = {"return", "ctrl", "rightctrl", "alt", "rightalt", "super", "rightsuper"}     # keys that may open a window
BY_HAND = ACTING | {"release"}      # the lines the hand carries out; `release` needs no scene check


class Work:
    def __init__(self, run, wire, watch, questions, *, hand, front, dry_run, desk=None, opener=None):
        self._run = run
        self._wire = wire
        self._watch = watch
        self._questions = questions
        self._hand = hand
        self._dry_run = dry_run
        self._story = Story()
        self._refusals = 0                   # in a row,
        self._refused = Counter()            # and of each line since it was last carried out
        self._places = Places(watch, hand)
        self._desk = desk
        self._again = Again(run, watch, desk)
        self._landing = desk and Landing(watch, hand, desk, self._places)
        self.alongside = Alongside(run, watch, hand, desk)
        self._handling = Handling(run, wire, watch, hand, desk, self._story, self.alongside)
        self._leave = Leave(run, wire, watch, questions, hand=hand, desk=desk, places=self._places, landing=self._landing, story=self._story,
                            handling=self._handling, alongside=self.alongside, give_back=self._give_back)
        self._opening = Opening(run, watch, questions, desk, self._handling, Overview(run, watch, questions, desk, self._handling, self._leave),
                                opener)
        self._quiet = Quiet(run, wire, watch, hand, desk, _png)
        self._way = Way(run, watch, front, self._handling.move_hand, *([desk.may_choose] if desk else []))
        self._seq = None                     # the frame the present line was planned on

    # --- the lines, one by one ------------------------------------------------------
    async def work_off(self):
        """Work off the brain's lines until the run is over."""
        if self._desk:
            self._desk.begins(self._watch.look())
        while (message := await self._next()) is not None:
            task, heard_at, items = message
            if task != self._wire.task:
                continue    # its task was parked meanwhile
            error = None
            for item in items:
                try:
                    error = await self._line(item, error, heard_at)
                except Parked:
                    break

    async def _next(self):
        """The next message with lines. When none follows a deed at once, the brain is planning a new answer from the screen
        alone, where the deed can no longer be seen: it gets a new task that tells it, and loses nothing by it."""
        if self._story.untold:
            with suppress(TimeoutError):
                return await asyncio.wait_for(self._again.next(), SAME_ANSWER_S)
            self._run.check()
            await self._wire.park()
            await self._wire.resume(self._story.told(self._run.request))
        return await self._again.next()

    async def _line(self, item, error_before, heard_at):
        """One line, from its arrival to its result; the error that was answered, or `None`."""
        self._wire.current, self._handling.acted_at = item["cmd_id"], None
        step, outcome, error, extra, told = None, "refused", error_before, {"why": error_before}, False
        before = self._watch.look()
        if error_before is None:
            try:
                step = self._read(item)
                if self._dry_run:
                    outcome, extra = "acknowledged", await self._rehearse(step, item)
                else:
                    outcome, extra = await self._carry_out(step, item, heard_at), {}
            except BadLine as exc:
                error, extra = f"bad_command: {exc}", {"why": str(exc)}
            except Stale as exc:
                error, extra = "stale_target", {"why": str(exc)}
                if self._desk and self._handling.acted_at is not None:
                    await self._watch.answered_by(before, slow=False)   # what it had begun is still on its way
                await self._refuse(item, str(exc))
            except (Over, Parked, ConnectionClosed, Hangs):
                raise
            except Exception as exc:
                error = f"hand_failed: {exc or type(exc).__name__}"
                extra = {"why": error}
        self._log_step(item, step, outcome, **extra)
        if outcome == "carried":
            self._refused.pop(item["line"], None)
            told = self._watch.holds_the_picture
            if told:
                await self._wire.send_result(item, error, self._handling.acted_at)
                await self._again.goes_on(item)
            await self._let_it_show(self._last_part or step, self._before_part or before)
        if not told:
            await self._wire.send_result(item, error, self._handling.acted_at)
        if self._desk and error == "stale_target" and self._run.result is None:
            await self._watch.twice_anew()
        self._wire.current = None
        if self._run.result is not None:
            self._run.finish()
            raise Over
        return error

    def _log_step(self, item, step, outcome, **extra):
        verb = step.verb if step else (item["line"].split() or [""])[0].lower()
        self._run.log.write("step", cmd_id=item["cmd_id"], line=item["line"], verb=verb, outcome=outcome, **extra)

    def _log_refusal(self, item, why):
        guard = self._watch.guard
        more = guard.front_change if why == "front" else (
            {"news": guard.news(item["frame_seq"], self._watch.look())} if self._desk and why == "picture" else {})
        self._run.log.write("scene", cmd_id=item["cmd_id"], frame_seq=item["frame_seq"], why=why, **more)

    async def _refuse(self, item, why):
        """The scene guard says no: the brain gets a fresh frame to plan again on."""
        self._log_refusal(item, why)
        if not await self._watch.fresh_frame(ask=why != "no_picture"):
            message = "the screen gives no new picture"
            self._run.log.write("error", code="no_picture", message=message)
            self._run.decide("error", message, "no_picture")
        self._refusals += 1
        self._refused[item["line"]] += 1
        if max(self._refusals, self._refused[item["line"]]) >= self._run.settings.stale_limit:
            self._run.decide("error", "the screen does not hold still", "restless")

    # --- before anything is done ------------------------------------------------------
    def _read(self, item):
        """The step, when it can be done at all; `BadLine` before any input when it cannot."""
        step = parse(item["line"])
        (width, height), _ = self._watch.sizes(item["frame_seq"])
        target = item.get("target")
        if target and step.x is not None and (target["x"], target["y"]) != (step.x, step.y):
            raise BadLine(f"the brain means {target['x']},{target['y']}, the line says {step.x},{step.y}")
        if step.verb in ACTING:
            for x, y in ends(step):
                if not (0 <= x < width and 0 <= y < height):
                    raise BadLine(f"{x},{y} lies outside the picture")
        if step.verb == "open" and not self._opening.can(step):
            raise BadLine(NO_WAY)
        if self._hand is None:
            return step
        if step.verb == "hold" and step.button and self._hand.pointer is None:
            raise BadLine("hold mouse acts where the pointer is: move it there first")
        if step.verb in ("type", "open") and (down := set(self._hand.held) & (MODIFIERS - SHIFTS)):
            raise BadLine(f"with {' and '.join(sorted(down))} held down letters are shortcuts, not text")
        if self._time_for_an_answer(step) < 0:
            raise BadLine(f"this text takes about {seconds(step):.0f} s, longer than the brain waits for a line: "
                          "type it in shorter parts")
        return step

    def _time_for_an_answer(self, step):
        """What is left of the time the brain gives a line, once the wait for the scene and
        the step itself are taken off."""
        settings = self._run.settings
        needs = settings.settle_max_s + settings.look_age_s + seconds(step) + (step.ms or 0) / 1000 + MARGIN_S
        if step.verb == "open":
            needs += (WINDOW_S if is_an_address(step.text) else OVERVIEW_S) + settings.settle_max_s
        return settings.answer_within_s - needs

    async def _rehearse(self, step, item):
        """A dry run: nothing is done and nobody asked, only noted what would have been asked."""
        places = self._places.of(step, item["frame_seq"])
        question = await self._questions.needed(step, item, self._watch.look(), places, searched=False)
        if step.verb == "done":
            self._wire.done_text = step.text
        return {"would_ask": question.rule} if question else {}

    async def _carry_out(self, step, item, heard_at):
        """Do what the line says, once the scene and the rules for asking allow it.
        Gives the step's outcome for the log."""
        self._last_part = self._before_part = None
        if step.verb not in BY_HAND and item["cmd_id"] not in self._wire.debts:
            await self._quiet.do(step, item)
            return "acknowledged"

        self._leave.new_line(by=heard_at + self._run.settings.answer_within_s)
        park_at = heard_at + min(self._run.settings.patience_s, self._time_for_an_answer(step))
        try:
            outcome = await self._part_by_part(step, item, park_at)
        except (Over, ConnectionClosed, Hangs, Parked):
            raise
        except Stale as exc:
            if not self._wire.parked:
                raise
            self._log_refusal(item, str(exc))
            self._log_step(item, step, "refused", why=str(exc))
        except Exception as exc:
            if not self._wire.parked:
                raise
            self._run.fail("hand", f"hand_failed: {exc or type(exc).__name__}")
            raise Over from exc
        else:
            if not self._wire.parked:
                return outcome
            self._log_step(item, step, "carried")
            await self._let_it_show(self._last_part, self._before_part)
        await self._begin_anew()

    async def _begin_anew(self, more=""):
        """The rest goes to the brain as a new task."""
        await self._wire.resume(self._story.told(self._run.request, more))
        if self._desk:
            await self._watch.twice_anew()
        raise Parked

    async def _part_by_part(self, step, item, park_at):
        """Where the keyboard is known, a Tab inside a text is a step of its own, and so is the text behind it; in a terminal each of its
        line breaks too, elsewhere only those before and behind it: the others are written."""
        pieces = parts(step, lines=not self._desk.is_in_a_terminal()) if self._desk else [step]
        for n, part in enumerate(pieces):
            if n:
                await self._let_it_show(self._last_part, self._before_part)
            self._last_part, self._before_part = part, self._watch.look()
            try:
                outcome = await self._one_part(part, item, park_at)
            finally:
                for name in reversed(self._leave.put_back):
                    await asyncio.to_thread(self._hand.carry, key("release", name), None)
                self._leave.put_back = []
        return outcome

    async def _one_part(self, step, item, park_at):
        self._seq = seq = item["frame_seq"]
        places = self._places.of(step, seq)
        scene, place = self._compared(step, seq, places)
        if self._desk:
            await self.alongside.heed_the_user()
            await self.alongside.keep_off_our_windows(step, seq)
        scene, place = await self._leave.ask_first(step, item, scene, place, places, park_at)
        try:
            if step.verb == "open" and not is_an_address(step.text):
                await self._opening.select(step, scene)
            return await self._carry(step, item, scene, place)
        except Stale:
            await self._leave.refused()
            raise

    def _compared(self, step, seq, places):
        """`(scene, place)` as in `Permit`: what has to be as it was planned."""
        guard, keys_only = self._watch.guard, only_keys(step)
        if self._desk:
            return self._landing.planned(step, seq, places)
        points = [screen_point(x, y, *self._watch.sizes(seq)) for x, y in ends(step)] or places

        def scene(look):
            return guard.changed(seq, look, keys_only) or guard.under_changed(seq, look, points)

        def place(look):
            return "place" if self._places.changed(places, seq, look) else None
        return scene, place

    async def _let_it_show(self, step, before):
        """Give the screen the time to show what the step did; `before`: the look before it."""
        shown = step.verb not in SHOWING or self._desk and (self._desk.shows_at_once(step) or await self._opening.window_of(step, before))
        if step.verb == "open" and not self._desk:
            await self._watch.window_comes(lambda look: look.front and look.front != before.front)
        if not shown:
            await self._watch.answered_by(before, slow=step.verb == "open" or bool(OPENING & set(step.keys)))
        look = self._watch.look()
        still = self._watch.guard.still(before, look)
        file = self._questions.written_now()
        if self._leave.allowed and (file or await self._questions.has_worked(step, self._leave.allowed, changed=not still)):
            self._story.deed(step, file)
        if self._desk:
            done = await asyncio.to_thread(self._desk.did, step, before, look, self._opening.names)
            self._watch.guard.own(self._seq, look, done)
            self._landing.shows(before, look, self._seq)
            self._questions.carried(self._leave.allowed)
            self.alongside.let_the_sign_back(step)
            if step.verb == "type":     # the brain may plan its next answer on the newest picture: that has to show the text
                await self._watch.frame(always=True)

    async def _give_back(self, why, more, step, item):
        """The line is not carried out, and the brain gets the rest as a new task, with a sentence more."""
        self._log_refusal(item, why)
        self._log_step(item, step, "refused", why=why)
        if not self._wire.parked:
            await self._wire.park()
        await self._begin_anew(more)

    # --- the hand ---------------------------------------------------------------------
    async def _carry(self, step, item, scene, place):
        if step.verb not in BY_HAND:
            await self._quiet.do(step, item)
            return "acknowledged"
        if self._desk:
            self._leave.in_time(step)
            self._desk.about_to_press()
        await asyncio.to_thread(self._again.begins, step)
        if step.verb == "open" and is_an_address(step.text):
            await self._opening.show(step, scene)
        elif step.verb == "open":
            started = self._questions.same_result(search_left if self._desk else overview_closed)
            await self._handling.move_hand(key("press", "return"), started)
        elif step.verb == "press" and "return" in step.keys:
            await self._handling.move_hand(step, self._questions.same_result(scene))
        elif step.verb == "move":
            arrived = self._places.before_move(step, item["frame_seq"])
            await self._handling.move_hand(step, scene, sizes=self._watch.sizes(item["frame_seq"]))
            arrived()
        elif step.verb == "type" and (led := await self._way.through(step)):
            try:
                await self._way.go(*led, item, scene)
            except filewindow.Lost as exc:
                raise Stale(str(exc)) from None
            if self._desk:
                self._desk.seat.given(self._watch.look())
        elif self._desk and step.verb == "type" and self._watch.look().overview is not True:
            await self._handling.write(step, scene, item["frame_seq"])
        elif self._desk and self._desk.copies.pastes(step, self._hand.held):
            def reason(look):
                return scene(look) or (None if self._desk.copies.may_paste(step, self._hand.held) else "clipboard")
            await self._handling.move_hand(step, reason, own_window=True)
        elif self._desk and step.verb == "press" and set(step.keys) - SHIFTS == {"tab"}:
            permit = await self._handling.move_hand(step, scene)
            look, rows = await asyncio.to_thread(self._desk.pressed_a_tab, permit)
            self._watch.guard.own(item["frame_seq"], look, rows)
        elif self._handling.drops(step) and not self._wire.parked and (
                why := self._watch.guard.gesture_changed(item["frame_seq"], self._watch.look(), self._hand.pointer)):
            await self._handling.cancel_the_drag()
            raise Stale(why)
        else:
            await self._handling.move_hand(step, scene, place, self._watch.sizes(item["frame_seq"]))
        if self._desk:
            self._landing.went(step, item["frame_seq"])
        if step.verb in ACTING:
            if step.verb not in ("type", "press") or "return" in step.keys:
                self._handling.suggestions = None    # another place, or another page
            self._story.add(step)
            self._refusals = 0
        if step.verb in ("hold", "release"):
            await self._wire.send_state()
        return "carried"


def _png(item):
    try:
        return base64.b64decode(item["image"]["png"], validate=True)
    except (KeyError, TypeError, ValueError):
        raise BadLine("copy came without a picture") from None
