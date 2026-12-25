"""What else goes on at the desktop while the run works: the user's own hands, and the windows of the box that has started it."""
import time

from hand import screen_point
from hands import NoClock
import ink
from lines import ACTING
from places import ends
from run import Over, Stale

SIGN_GONE_S = 1     # until our own windows have left a place
CLEARED = (700, 340)    # pixels around a point that is to be seen
HANDS_STILL_S, HANDS_AT_MOST_S = 1, 10      # until the user's own hands are taken to rest
IDLE_S = 3          # the hand has done nothing for so long: what changes the window now is not its doing
WAY_STEPS = 100


class Alongside:
    def __init__(self, run, watch, hand, desk):
        self._run = run
        self._watch = watch
        self._hand = hand
        self._desk = desk
        self._cleared = None                 # the box our own windows were asked away from,
        self._for_a_question = False         # and only until what was asked about is done

    async def heed_the_user(self):
        """He may use his mouse and keyboard at any time: then the run waits, or gives up when he has gone to another window."""
        desk = self._desk
        touched = await self._his_hand()
        if not self._run.direct:
            return
        until = time.monotonic() + HANDS_AT_MOST_S
        while True:
            look = self._watch.look()
            last = self._hand.last_input
            idle = last is None or time.monotonic() - last >= IDLE_S
            if (touched or idle) and desk.is_elsewhere(look):
                self._give_up("window", "another window is in front than the one the run worked in")
            if not touched or desk.hands.still_for() >= HANDS_STILL_S:
                return
            if time.monotonic() >= until:
                self._give_up("hands", "the user is using mouse and keyboard")
            await self._run.nap(self._run.settings.min_gap_s)
            await self._his_hand()

    async def mind_the_menus(self):
        """While a menu or dialog of the desktop's own is open, the desktop gives his key to nobody (measured), so that he could not stop
        the run with it. There whatever he touches stops it."""
        since = None
        while True:
            await self._run.nap(self._run.settings.min_gap_s)
            since = (since or time.monotonic()) if self._watch.peek().menu else None
            if since is not None:
                await self._his_hand()
                if self._desk.hands.touched_since(since):
                    self._give_up("hands", "the user touched mouse or keyboard while a menu of the desktop was open")

    async def _his_hand(self):
        """As `Desk.his_hand`; a desktop whose clock does not answer ends the run."""
        try:
            return await self._desk.his_hand()
        except NoClock as exc:
            self._run.fail("desktop", str(exc))
            raise Over from exc

    def _give_up(self, code, message):
        self._run.end("yielded", message, code)
        raise Over

    async def keep_off_our_windows(self, step, seq):
        """What lies under a window of ours nobody has seen: it is asked away, and the brain looks again."""
        points = [screen_point(x, y, *self._watch.sizes(seq)) for x, y in ends(step)]
        if self._run.direct and step.verb in ACTING and points and _crosses(self._watch.look().covered, points):
            (x, y), (width, height) = points[-1] if not _crosses(self._watch.look().covered, points[:1]) else points[0], CLEARED
            await self.clear((x - width // 2, y - height // 2, x + width // 2, y + height // 2))
            raise Stale("sign")

    def is_covered(self, box):
        """A window of ours stands over a part of it."""
        return any(ink.touches(box, ours, 0) for ours in self._watch.look().covered)

    async def clear(self, box, for_a_question=False):
        """Ask our own windows away from this box, and wait until they are gone. `for_a_question`: they may come back behind the step
        it is about."""
        self._run.tell("clear", box=list(box))
        self._cleared, self._for_a_question = box, for_a_question
        until = time.monotonic() + SIGN_GONE_S
        while self.is_covered(box) and time.monotonic() < until:
            await self._run.nap(self._run.settings.min_gap_s)

    def let_the_sign_back(self, step):
        """The work has gone on elsewhere, or what was asked about is done."""
        elsewhere = step.verb in ("click", "drag") and not _crosses([self._cleared or (0, 0, 0, 0)], [self._hand.pointer])
        if self._cleared and (self._for_a_question or elsewhere):
            self._cleared = None
            self._run.tell("clear", box=None)


def _crosses(boxes, points):
    """Whether a point, or the way from the first to the last, lies on one of the boxes."""
    (x, y), (x2, y2) = points[0], points[-1]
    way = [(x + (x2 - x) * n / WAY_STEPS, y + (y2 - y) * n / WAY_STEPS) for n in range(WAY_STEPS + 1)]
    return any(left <= x < right and top <= y < bottom for left, top, right, bottom in boxes for x, y in way)
