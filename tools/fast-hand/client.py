"""One run of the fast hand: the brain looks at pictures and writes command lines, the hand
carries them out, and this client stands between them. It refuses a line when the screen
is no longer the one the line was planned on, and asks its caller before anything risky.

One WebSocket, one event loop, four things going on in it: listening to the brain,
showing it the screen, working off its lines one by one, and minding its silence. The
hand works in a thread, so that frames go on while it types.
"""
import asyncio

from websockets.asyncio.client import connect
from websockets.exceptions import ConnectionClosed, WebSocketException

from asker import Hangs
from control import serve_control
from desk import Desk
from eye import frame_size
import ink
from questions import Questions
from run import Direct, Over, Result, Run, Settings
from veil import Veil
from watch import Watch
import ways as habits
from wire import GREETING_S, Wire
from work import Work

__all__ = ["Direct", "FastHand", "Result", "Settings", "serve_control"]


class FastHand:
    def __init__(self, *, url, token, eye, hand, namer, log, settings=Settings(), dry_run=False,
                 approve=frozenset(), scale=0.5, out=None, search=None, called=None, front=None,
                 ways="", keyboard=None, read=None, brain=None, direct=None, opener=None,
                 glimpse=None):
        """`search()`: the `asking.Found` of the overview's search; `None`: this desktop cannot
        tell. `called`: time.monotonic() of the program's start, for the log. `front`: what
        the desktop knows of the front window (`frontwindow.FrontWindow`), `None`: nothing. `ways`: what
        the brain is told about this desktop, after each request. `keyboard`: what the desktop tells of the keyboard
        (`keyboard.Keyboard`), `read(picture, box, page=False)`: the words in a box of the screen; `None`: neither can be had, and
        the run goes by the picture alone. `brain`: its `(model, level)`, for the events. `direct`: the user's own box has
        started the run (`run.Direct`). `opener`: what shows a web address in the user's browser (`opener.Opener`), `None`: nothing can.
        `glimpse(picture, x, y)`: as `names.Glimpse`, `None`: the `namer` is asked instead."""
        self._url = url
        self._log = log
        self._dry_run = dry_run
        self._approve = frozenset(approve)
        self._scale = scale
        self._called = called
        self._brain = brain or (None, None)
        if direct:
            eye = Veil(eye, direct.mark)
        size = frame_size(eye.screen, scale)
        self._run = Run(settings, log, out, hand, direct)
        self._wire = Wire(self._run, token=token, eye=eye, hand=hand, scale=scale, frame_size=size, dry_run=dry_run,
                          ways=ways, in_front=keyboard and self._in_front)
        self._watch = Watch(eye, self._run, scale, self._wire.post_frame, knows_the_keyboard=keyboard is not None)
        self._desk = keyboard and Desk(keyboard, read, run=self._run, watch=self._watch, hand=hand, front=front,
                                        glimpse=glimpse or (lambda picture, x, y: namer(x, y)))
        self._questions = Questions(self._run, self._wire, hand=hand, namer=namer, search=search, front=front,
                                    approve=self._approve, desk=self._desk)
        self._work = Work(self._run, self._wire, self._watch, self._questions, hand=hand, front=front, dry_run=dry_run,
                          desk=self._desk, opener=opener)

    # --- for the caller, from any thread --------------------------------------
    def run(self, request):
        """Do the whole request; blocks until it has ended."""
        return asyncio.run(self._whole_run(request))

    @property
    def question(self):
        """The question that waits for an answer now, or `None`."""
        return self._run.question

    def answer(self, approved, number=None, run=None, key=None):
        """Answer the open question; `False` when there is none, its time is over, or it is not
        this `number` of this `run` (the name of the run's log, without its ending). A direct run takes an answer only with
        both, and with its `key`."""
        return self._run.answer(approved, number, run, key)

    def stop(self):
        """End the run and let go of everything; `False` when none is going on."""
        return self._run.stop()

    def status(self):
        """The running run and its open question, as the `status` command shows them."""
        return self._run.status()

    # --- from the first word to the last --------------------------------------
    async def _whole_run(self, request):
        self._run.begin(request)
        self._log.write("request", text=request, dry_run=self._dry_run, approve=sorted(self._approve),
                        scale=self._scale, called=self._called)
        door = asyncio.create_task(self._leave_the_door(asyncio.current_task()))
        try:
            self._run.check()
            async with connect(self._url, open_timeout=GREETING_S, close_timeout=2, max_size=8 << 20,
                               compression=None, proxy=None) as link:
                await self._wire.greet(link)
                self._begun()
                await self._converse(request)
        except Over:
            pass
        except asyncio.CancelledError:
            if self._run.result is None:
                raise
            asyncio.current_task().uncancel()
        except (OSError, WebSocketException) as exc:
            self._run.fail("connection", f"the brain cannot be reached: {exc}", told="brain")
        except Exception as exc:
            self._run.fail("client", f"the fast hand itself failed: {exc!r}")
        finally:
            door.cancel()
            self._run.close()
            self._questions.pictures.clear_away()
        result, (model, effort) = self._run.result, self._brain
        self._run.out(self._log.end(result.outcome, result.exit_code, result.message, result.code, **self._run.values, model=model,
                                    effort=effort))
        return result

    def _begun(self):
        model, effort = self._brain
        direct = self._run.direct
        self._run.tell("begin", model=model, effort=effort, socket=direct and direct.socket, log=str(self._log.path))

    def _in_front(self, new):
        look = self._watch.peek()
        return habits.in_front(self._desk.keyboard.program(), new, sign=any(ink.touches(box, look.area, 0) for box in look.covered))

    async def _leave_the_door(self, run):
        """A stop while the brain is still being called or greeted does not wait for it."""
        await self._run.over.wait()
        if self._run.result.outcome == "stopped" and not self._wire.greeted:
            run.cancel()

    async def _converse(self, request):
        self._run.check()
        await self._watch.frame(always=True)
        self._run.check()
        await self._wire.start_task(request)
        listening = asyncio.create_task(self._minded(self._wire.listen()))
        going_on = [self._watch.show(), self._work.work_off(), self._wire.mind_silence()]
        if self._desk:
            going_on += self._desk.pages.keep_reading(), self._desk.hints.keep_noticing()
            if self._run.direct:
                going_on.append(self._work.alongside.mind_the_menus())
        await asyncio.gather(*map(self._minded, going_on))
        # All of them end by themselves when the run is over: no frame and no step is cut in half.
        released = self._run.let_go()
        await self._wire.send_state(released)
        if self._run.result.outcome in ("no", "left", "stopped", "yielded") and not self._wire.parked:
            await self._wire.send_nack(released)
        listening.cancel()

    async def _minded(self, work):
        """One of the things going on; when it breaks, the run ends and says so."""
        try:
            await work
        except Over:
            pass
        except ConnectionClosed:
            self._run.end("error", self._wire.last_error or "the brain closed the connection", self._wire.trouble)
        except Hangs as exc:
            self._run.fail("accessibility", str(exc))
        except Exception as exc:
            self._run.fail("client", f"the fast hand itself failed: {exc!r}")
