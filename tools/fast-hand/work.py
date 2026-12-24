"""The work of a run: the brain's lines one by one, each from its arrival to its result. A
line is judged against the screen, asked about when it must be, and done by the hand.
"""
import asyncio
import base64
import functools
import time

from websockets.exceptions import ConnectionClosed

from asking import SHIFTS
import filewindow
from hand import seconds
from lines import ACTING, KEYBOARD, MODIFIERS, BadLine, Step, parse
from permit import Permit
from places import Places, ends
from run import Over
import saved

OVERVIEW_S = 2
MARGIN_S = 1        # of the time the brain gives a line, for what nobody has counted
UNSAVED_LIMIT = 2   # a `done` without its file is refused once; the next one ends the run
SHOWING = {"click", "press", "open"}    # after these the screen gets time to show their result
OPENING = {"return", "ctrl", "rightctrl", "alt", "rightalt", "super", "rightsuper"}     # keys that may open a window
BY_HAND = ACTING | {"release"}      # the lines the hand carries out; `release` needs no scene check


class _Parked(Exception):
    """The line belongs to a task that was parked: it gets no answer."""


class _Stale(Exception):
    """The screen is not the one the line was planned on; the text says why."""


class Work:
    def __init__(self, run, wire, watch, questions, *, hand, front, dry_run):
        self._run = run
        self._wire = wire
        self._watch = watch
        self._questions = questions
        self._hand = hand
        self._front = front
        self._dry_run = dry_run
        self._acted_at = None
        self._carried = []                   # the acting steps carried out in this run
        self._refusals = 0
        self._places = Places(watch, hand)
        self._to_save = None                 # the file the last save window was filled in with
        self._unsaved = 0                    # how often a `done` came without its file
        self._suggestions = None             # the area of what popped up while a text was typed

    # --- the lines, one by one ------------------------------------------------------
    async def work_off(self):
        """Work off the brain's lines until the run is over."""
        while (message := await self._run.lines.get()) is not None:
            task, heard_at, items = message
            if task != self._wire.task:
                continue    # its task was parked meanwhile
            error = None
            for item in items:
                try:
                    error = await self._line(item, error, heard_at)
                except _Parked:
                    break

    async def _line(self, item, error_before, heard_at):
        """One line, from its arrival to its result; the error that was answered, or `None`."""
        self._wire.current, self._acted_at = item["cmd_id"], None
        step, outcome, error, extra = None, "refused", error_before, {"why": error_before}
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
            except _Stale as exc:
                error, extra = "stale_target", {"why": str(exc)}
                await self._refuse(item, str(exc))
            except (Over, _Parked, ConnectionClosed):
                raise
            except Exception as exc:
                error = f"hand_failed: {exc or type(exc).__name__}"
                extra = {"why": error}
        self._log_step(item, step, outcome, **extra)
        if outcome == "carried":
            await self._let_it_show(step, before)
        await self._wire.send_result(item, error, self._acted_at)
        self._wire.current = None
        if self._run.result is not None:
            self._run.finish()
            raise Over
        return error

    def _log_step(self, item, step, outcome, **extra):
        verb = step.verb if step else (item["line"].split() or [""])[0].lower()
        self._run.log.write("step", cmd_id=item["cmd_id"], line=item["line"], verb=verb, outcome=outcome, **extra)

    def _log_refusal(self, item, why):
        windows = self._watch.guard.front_change if why == "front" else {}
        self._run.log.write("scene", cmd_id=item["cmd_id"], frame_seq=item["frame_seq"], why=why, **windows)

    async def _refuse(self, item, why):
        """The scene guard says no: the brain gets a fresh frame to plan again on."""
        self._log_refusal(item, why)
        if not await self._watch.fresh_frame(ask=why != "no_picture"):
            message = "the screen gives no new picture"
            self._run.log.write("error", code="no_picture", message=message)
            self._run.decide("error", message)
        self._refusals += 1
        if self._refusals >= self._run.settings.stale_limit:
            self._run.decide("error", "the screen does not hold still")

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
            needs += OVERVIEW_S + settings.settle_max_s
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
        if step.verb not in BY_HAND and item["cmd_id"] not in self._wire.debts:
            await self._do_quietly(step, item)
            return "acknowledged"

        seq, keys_only = item["frame_seq"], _keys_only(step)
        places = self._places.of(step, seq)
        park_at = heard_at + min(self._run.settings.patience_s, self._time_for_an_answer(step))

        def scene(look):
            return self._watch.guard.changed(seq, look, keys_only)

        def place(look):
            return "place" if self._places.changed(places, seq, look) else None

        await self._ask_first(step, item, scene, place, places, park_at, searched=step.verb != "open")
        if step.verb == "open":
            await self._search_for(step.text, scene)
            # The Return is a line of its own: what it starts is known only now.
            await self._ask_first(step, item, _overview_closed, _nowhere, [], park_at, searched=True)
        return await self._carry(step, item, scene, place)

    async def _let_it_show(self, step, before):
        """Give the screen the time to show what the step did; `before`: the look before it."""
        if step.verb == "open":
            await self._watch.window_after(before.front)
        if step.verb in SHOWING:
            await self._watch.answered_by(before, slow=step.verb == "open" or bool(OPENING & set(step.keys)))

    async def _ask_first(self, step, item, scene, place, places, park_at, searched):
        """Come back when the step may be done now: the scene is the right one, and the
        caller has said yes where a yes is needed. `scene` and `place` as in `Permit`,
        `searched` as in `Questions`."""
        look = await self._judge(step, scene, place)
        question = await self._questions.needed(step, item, look, places, searched)
        if question is None:
            return
        asked_on, keys_only, dropping = self._watch.guard.scene(look), _keys_only(step), self._drops(step)
        held = [name for name in self._hand.held if name in MODIFIERS]
        button_down = held != self._hand.held

        def scene_asked_on(look):
            return self._watch.guard.differs(asked_on, look, keys_only)

        def place_asked_on(look):
            moved = any(self._watch.guard.place_differs(asked_on, look, point) for point in places)
            return "place" if moved else None

        if await self._questions.ask(question, park_at):
            if button_down:
                self._forget_drag()
            await self._carry_after_parking(step, item, held, scene_asked_on, place_asked_on, dropping)
            raise _Parked
        if dropping:
            _, why = await self._watch.judge(lambda look: scene_asked_on(look) or place_asked_on(look))
            if why:
                self._forget_drag()
                await self._wire.send_state(self._run.let_go())
                raise _Stale(why)
        await self._judge(step, scene, place)

    async def _judge(self, step, scene, place):
        """The look the step may be carried out on; `_Stale` when the scene has changed."""
        if step.verb not in ACTING:
            return self._watch.look()
        look, why = await self._watch.judge(scene)
        self._places.standing(look)
        if why := why or place(look):
            raise _Stale(why)
        return look

    async def _do_quietly(self, step, item):
        """The lines that touch nothing on the screen."""
        if step.verb == "wait":
            await self._run.nap(step.ms / 1000)
        elif step.verb == "done":
            await self._see_it_saved(step.text)
            self._wire.done_text = step.text
        elif step.verb == "copy":
            png = _png(item)
            self._run.check()
            await asyncio.to_thread(self._hand.clipboard.put_png, png)

    async def _see_it_saved(self, text):
        """What the `done` line says was saved is looked for on the disk (`_Stale` when it is not there)."""
        for path in saved.paths_in(text) or filter(None, [self._to_save]):
            deadline = time.monotonic() + saved.WAIT_S
            while (size := saved.written(path, self._run.began_at)) is None:
                if time.monotonic() >= deadline:
                    self._unsaved += 1
                    if self._unsaved >= UNSAVED_LIMIT:
                        self._run.fail("not_saved", f"the brain says it is done, but {path} was not written")
                        raise Over
                    raise _Stale("not_saved")
                await self._run.nap(self._run.settings.min_gap_s)
            self._run.log.write("saved", path=str(path), bytes=size)

    async def _carry_after_parking(self, step, item, held, scene, place, dropping):
        """The yes came late: do the line ourselves if the screen is still the one the
        question was about, and give the brain the rest as a new task."""
        try:
            if dropping:
                raise _Stale("the drag was cancelled while the question waited")
            await self._judge(step, scene, place)
            await self._carry_with(held, step, item, scene, place)
        except _Stale as exc:
            self._log_refusal(item, str(exc))
            self._log_step(item, step, "refused", why=str(exc))
        except (Over, ConnectionClosed):
            raise
        except Exception as exc:
            self._run.fail("hand", f"hand_failed: {exc or type(exc).__name__}")
            raise Over from exc
        else:
            self._log_step(item, step, "carried")
        done = "; ".join(step.raw for step in self._carried)
        done = f"Already done in this task, do not repeat: {done}. " if done else ""
        await self._wire.resume(f"{self._run.request}\n\n{done}Go on from the screen as it is now; "
                                "if the request is already fulfilled, write done.")

    async def _carry_with(self, held, step, item, scene, place):
        """The step with these modifiers down, which come up again whatever happens."""
        try:
            for name in held:
                await self._move_hand(_key("hold", name), scene)
            await self._carry(step, item, scene, place)
        finally:
            for name in reversed(held):
                await asyncio.to_thread(self._hand.carry, _key("release", name), None)

    # --- the hand ---------------------------------------------------------------------
    async def _carry(self, step, item, scene, place):
        if step.verb not in BY_HAND:
            await self._do_quietly(step, item)
            return "acknowledged"
        if step.verb == "open":
            await self._move_hand(_key("press", "return"), self._questions.same_result(_overview_closed))
        elif step.verb == "press" and "return" in step.keys:
            await self._move_hand(step, self._questions.same_result(scene))
        elif step.verb == "move":
            arrived = self._places.before_move(step, item["frame_seq"])
            await self._move_hand(step, scene, sizes=self._watch.sizes(item["frame_seq"]))
            arrived()
        elif step.verb == "type" and (way := await self._way_through_a_file_window(step)):
            await self._fill_in(*way, item, scene)
        else:
            await self._move_hand(step, scene, place, self._watch.sizes(item["frame_seq"]))
        if step.verb in ACTING:
            if step.verb not in ("type", "press") or "return" in step.keys:
                self._suggestions = None    # another place, or another page
            self._carried.append(step)
            self._refusals = 0
        if step.verb in ("hold", "release"):
            await self._wire.send_state()
        return "carried"

    async def _way_through_a_file_window(self, step):
        """`(path, window, place, name)` when the text is a path and a file window in front can be led there."""
        path = filewindow.path_in(step.text)
        window = path and self._front and await asyncio.to_thread(self._front.file_window)
        parts = window and filewindow.parts(path, window)
        return (path, window, *parts) if parts else None

    async def _fill_in(self, path, window, place, name, item, scene):
        """Give the file window its name and folder; what that changes is no news to the brain's next keys."""
        begun = self._watch.look()
        if why := scene(begun):
            raise _Stale(why)
        guard, shown = self._watch.guard, False
        same_window = functools.partial(guard.window_differs, guard.scene(begun))
        try:
            await filewindow.fill_in(place, name, look=self._front.file_window, edit_name=self._front.edit_name,
                                     hand=lambda step: self._move_hand(step, same_window, own_window=True))
            shown = True
        except filewindow.Lost:
            raise _Stale("file_window") from None
        finally:
            self._run.log.write("file_window", cmd_id=item["cmd_id"], path=str(path), saves=window.saves, shown=shown)
        if name is not None:
            self._to_save = path
        await self._watch.answered_by(begun, slow=False)
        guard.follow(item["frame_seq"], self._watch.look())

    async def _move_hand(self, step, scene, place=None, sizes=(None, None), own_window=False):
        """The hand does the step in its own thread, and asks a `Permit` before every press."""
        if self._run.halted.is_set():
            raise Over
        permit = Permit(self._watch, self._run.halted, step, scene, place or _nowhere, self._suggestions,
                        own_window)
        try:
            whole = await asyncio.to_thread(self._hand.carry, step, sizes[0], permit, sizes[1])
        finally:
            self._watch.stepped()
            if self._hand.first_input is not None and self._acted_at is None:
                self._acted_at = self._hand.first_input - self._run.began
                self._run.log.write("input", cmd_id=self._wire.current, at=round(self._acted_at, 4))
        if permit.popped_up:
            # The brain is about to see it. If it types on, a list of suggestions goes on
            # changing with every letter, and that is no news any more.
            self._suggestions = permit.popped_up
        if not whole:
            raise _Stale(permit.why) if permit.why else Over

    def _drops(self, step):
        """The step lets a button go on a new place."""
        return step.verb == "release" and self._hand.dragging and (step.button is not None or step.keys == ("all",))

    def _forget_drag(self):
        """The button was let go of on the way: the brain must not hear that it was dragged."""
        pressed = max(n for n, step in enumerate(self._carried) if step.verb == "hold" and step.button)
        self._carried[pressed:] = [step for step in self._carried[pressed + 1:] if step.verb != "move"]

    async def _search_for(self, name, scene):
        """The first half of `open`: the overview, and the name in its search."""
        if self._watch.look().overview is not True:
            await self._move_hand(_key("press", "super"), scene)
            deadline = time.monotonic() + OVERVIEW_S
            while self._watch.look().overview is not True:
                if time.monotonic() >= deadline:
                    raise RuntimeError("the overview did not open")
                await self._run.nap(self._run.settings.min_gap_s)
        await self._move_hand(Step(verb="type", raw=name, text=name), _overview_closed)


def _keys_only(step):
    """The step presses keys and has no point on the screen."""
    return step.verb in KEYBOARD and step.button is None


def _overview_closed(look):
    return None if look.overview is True else "overview"


def _nowhere(look):
    """The place of a step that has none."""
    return None


def _key(verb, name):
    return Step(verb=verb, raw=f"{verb} {name}", keys=(name,))


def _png(item):
    try:
        return base64.b64decode(item["image"]["png"], validate=True)
    except (KeyError, TypeError, ValueError):
        raise BadLine("copy came without a picture") from None
