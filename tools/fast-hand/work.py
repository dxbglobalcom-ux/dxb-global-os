"""The work of a run: the brain's lines one by one, each from its arrival to its result. A
line is judged against the screen, asked about when it must be, and done by the hand.
"""
import asyncio
import base64
import time

from websockets.exceptions import ConnectionClosed

from lines import ACTING, KEYBOARD, MODIFIERS, BadLine, Step, parse
from run import Over

OVERVIEW_S = 2
BY_HAND = ACTING | {"release"}      # the lines the hand carries out; `release` needs no scene check


class _Parked(Exception):
    """The line belongs to a task that was parked: it gets no answer."""


class _Stale(Exception):
    """The screen is not the one the line was planned on; the text says why."""


class Work:
    def __init__(self, run, wire, watch, questions, *, eye, hand, frame_size, dry_run):
        self._run = run
        self._wire = wire
        self._watch = watch
        self._questions = questions
        self._eye = eye
        self._hand = hand
        self._frame_size = frame_size
        self._dry_run = dry_run
        self._acted_at = None
        self._carried = []                   # the acting lines carried out in this run
        self._refusals = 0

    # --- the lines, one by one ------------------------------------------------------
    async def work_off(self):
        """Work off the brain's lines until the run is over."""
        while (items := await self._run.lines.get()) is not None:
            error = None
            for item in items:
                try:
                    error = await self._line(item, error)
                except _Parked:
                    break

    async def _line(self, item, error_before):
        """One line, from its arrival to its result; the error that was answered, or `None`."""
        self._wire.current, self._acted_at = item["cmd_id"], None
        step, outcome, error, extra = None, "refused", error_before, {"why": error_before}
        if error_before is None:
            try:
                step = parse(item["line"])
                if self._dry_run:
                    outcome, extra = "acknowledged", await self._rehearse(step, item)
                else:
                    outcome, extra = await self._carry_out(step, item), {}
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
        await self._wire.send_result(item, error, self._acted_at)
        self._wire.current = None
        if self._run.result is not None:
            self._run.finish()
            raise Over
        return error

    def _log_step(self, item, step, outcome, **extra):
        verb = step.verb if step else (item["line"].split() or [""])[0].lower()
        self._run.log.write("step", cmd_id=item["cmd_id"], line=item["line"], verb=verb, outcome=outcome, **extra)

    async def _refuse(self, item, why):
        """The scene guard says no: the brain gets a fresh frame to plan again on."""
        self._run.log.write("scene", cmd_id=item["cmd_id"], frame_seq=item["frame_seq"], why=why)
        await self._watch.frame(always=True)
        self._refusals += 1
        if self._refusals >= self._run.settings.stale_limit:
            self._run.decide("error", "the screen does not hold still")

    async def _rehearse(self, step, item):
        """A dry run: nothing is done and nobody asked, only noted what would have been asked."""
        question = await self._questions.needed(step, item, self._watch.look())
        if step.verb == "done":
            self._wire.done_text = step.text
        return {"would_ask": question.rule} if question else {}

    async def _carry_out(self, step, item):
        """Do what the line says, once the scene and the rules for asking allow it.
        Gives the step's outcome for the log."""
        if step.verb not in BY_HAND and item["cmd_id"] not in self._wire.debts:
            await self._do_quietly(step, item)
            return "acknowledged"

        def planned_on(look):
            return self._watch.guard.changed(item["frame_seq"], look, _keys_only(step))

        look = await self._judge(step, planned_on)
        question = await self._questions.needed(step, item, look)
        if question:
            asked_on = self._watch.guard.scene(look)
            held = [name for name in self._hand.held if name in MODIFIERS]
            if await self._questions.ask(question):
                await self._carry_after_parking(step, item, held, lambda look: self._watch.guard.differs(
                    asked_on, look, _keys_only(step)))
                raise _Parked
            look = await self._judge(step, planned_on)
        return await self._carry(step, item, look)

    async def _judge(self, step, reason):
        """The look the step may be carried out on; `_Stale` when the scene has changed."""
        if step.verb not in ACTING:
            return self._watch.look()
        look, why = await self._watch.judge(reason)
        if why:
            raise _Stale(why)
        return look

    async def _do_quietly(self, step, item):
        """The lines that touch nothing on the screen."""
        if step.verb == "wait":
            await self._run.nap(step.ms / 1000)
        elif step.verb == "done":
            self._wire.done_text = step.text
        elif step.verb == "copy":
            await asyncio.to_thread(self._hand.clipboard.put_png, _png(item))

    async def _carry_after_parking(self, step, item, held, reason):
        """The yes came late: do the line ourselves if the screen is still the one the
        question was about, and give the brain the rest as a new task."""
        try:
            look = await self._judge(step, reason)
            for name in held:
                await self._move_hand(_hold(name), look)
            await self._carry(step, item, look)
            for name in reversed(held):
                await self._move_hand(_hold(name, "release"), look)
        except _Stale as exc:
            self._run.log.write("scene", cmd_id=item["cmd_id"], frame_seq=item["frame_seq"], why=str(exc))
            self._log_step(item, step, "refused", why=str(exc))
        except (Over, ConnectionClosed):
            raise
        except Exception as exc:
            self._run.fail("hand", f"hand_failed: {exc or type(exc).__name__}")
            raise Over from exc
        else:
            self._log_step(item, step, "carried")
        done = f"Already done in this task, do not repeat: {'; '.join(self._carried)}. " if self._carried else ""
        await self._wire.resume(f"{self._run.request}\n\n{done}Go on from the screen as it is now; "
                                "if the request is already fulfilled, write done.")

    # --- the hand ---------------------------------------------------------------------
    async def _carry(self, step, item, look):
        if step.verb not in BY_HAND:
            await self._do_quietly(step, item)
            return "acknowledged"
        self._acted_at = self._run.clock()
        if step.verb == "open":
            await self._open_program(step.text, look)
        else:
            await self._move_hand(step, look)
        if step.verb in ACTING:
            self._carried.append(step.raw)
            self._refusals = 0
        if step.verb in ("hold", "release"):
            await self._wire.send_state()
        return "carried"

    async def _move_hand(self, step, look):
        """The hand does the step in its own thread. A stop meets a text or a drag on its
        way; so does another window in front, for a text (a drag may bring one there itself)."""
        if self._run.halted.is_set():
            raise Over
        cut = []

        def go_on():
            if self._run.halted.is_set():
                return False
            if step.verb != "type":
                return True
            now = self._eye.look()
            if now.overview is not look.overview:
                cut.append("overview")
            elif now.overview is not True and now.front != look.front:
                cut.append("front")
            return not cut

        whole = await asyncio.to_thread(self._hand.carry, step, self._frame_size, go_on)
        self._watch.stepped()
        if not whole:
            raise _Stale(cut[0]) if cut else Over

    async def _open_program(self, name, look):
        """Start a program the way a person does: the overview, its name, Return."""
        if look.overview is not True:
            await self._move_hand(_press("super"), look)
            deadline = time.monotonic() + OVERVIEW_S
            while (look := self._watch.look()).overview is not True:
                if time.monotonic() >= deadline:
                    raise RuntimeError("the overview did not open")
                await self._run.nap(self._run.settings.min_gap_s)
        await self._move_hand(Step(verb="type", raw=name, text=name), look)
        look = await self._watch.standing()
        if look.overview is not True:
            raise _Stale("overview")
        await self._move_hand(_press("return"), look)


def _keys_only(step):
    """The step presses keys and has no point on the screen."""
    return step.verb in KEYBOARD and step.button is None


def _press(key):
    return Step(verb="press", raw=f"press {key}", keys=(key,))


def _hold(key, verb="hold"):
    return Step(verb=verb, raw=f"{verb} {key}", keys=(key,))


def _png(item):
    try:
        return base64.b64decode(item["image"]["png"], validate=True)
    except (KeyError, TypeError, ValueError):
        raise BadLine("copy came without a picture") from None
