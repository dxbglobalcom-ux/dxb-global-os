"""The watch over the screen during a run: every look goes through here. It sends the
looks to the brain as numbered frames, and judges whether the screen still shows what a
line was planned on.
"""
import asyncio
import math
import time

from PIL import ImageChops

from eye import QUALITIES, encode, frame_size
from scene import SceneGuard


CALM_S, ARRIVAL_S = 0.5, 3.0    # a window that has come has drawn itself when it stands still for so long; it gets this much time at most
ANEW_APART_S = 0.15     # between the two frames in other bytes
OF_THE_PICTURE = {"picture", "place"}   # reasons that may pass when it stands still


class Watch:
    def __init__(self, eye, run, scale, post, knows_the_keyboard=False):
        """`post(seq, look, jpeg, size, changed_rect)` puts a frame on the wire; `knows_the_keyboard`: as `SceneGuard`."""
        self.guard = SceneGuard(knows_the_keyboard)
        self._eye = eye
        self._run = run
        self._settings = run.settings
        self._scale = scale
        self._post = post
        self._sending = asyncio.Lock()
        self._seq = 0
        self._sent = None       # the picture of the last frame, its JPEG and size,
        self._shown = None      # and the look it was taken from
        self._quality = 0       # which of `QUALITIES` it was sent in
        self._sent_at = 0.0
        self._stepped_at = None
        self._not_before = 0.0  # an older picture is not sent any more: a line was refused since
        self.holds_the_picture = False      # the brain goes on seeing the last one (`again`)

    def look(self):
        look = self._eye.look()
        self.guard.observe(look)
        return look

    def peek(self):
        """The newest look, for whoever looks often: it does not feed the guard, as in `glance`."""
        return self._eye.look()

    def sizes(self, seq):
        """Of the frame `seq` and of the screen it shows."""
        screen = self.guard.size(seq) or self._eye.screen
        return frame_size(screen, self._scale), screen

    def stepped(self):
        """The hand has just done something: the screen gets time to react."""
        self._stepped_at = time.monotonic()

    async def show(self):
        """Send frames until the run is over: a changed picture at once, a still one now and then."""
        while True:
            await self._run.nap(self._settings.min_gap_s)
            await self.frame()

    async def frame(self, always=False, anew=False):
        """Send the newest look if it is due; `always`: whatever was sent before; `anew`: a picture that was sent goes out in
        other bytes."""
        async with self._sending:
            look = self.look()
            if self.holds_the_picture and self._shown:
                look = self._shown
            if look.t < self._not_before:
                return
            now = time.monotonic()
            rect = self._changed_rect(look.picture)
            waited = now - self._sent_at
            due = waited >= (self._settings.min_gap_s if rect else self._settings.heartbeat_s)
            if not (always or due):
                return
            if rect or anew:
                self._quality = (self._quality + 1) % len(QUALITIES) if anew else 0
                jpeg, *size = encode(look, self._scale, QUALITIES[self._quality])
                self._sent = look.picture, jpeg, size
            self._seq += 1
            self._sent_at, self._shown = now, look
            self.guard.planned(self._seq, look)
            await self._post(self._seq, look, *self._sent[1:], rect)

    async def twice_anew(self):
        """After a refused line's result, and at the beginning of a task that takes up another's rest. The brain waits for a picture
        that differs from the one before, 1.5 s on a still screen, and goes by the bytes."""
        self.holds_the_picture = False
        await self.frame(always=True, anew=True)
        await self._run.nap(ANEW_APART_S)
        await self.frame(always=True, anew=True)

    async def fresh_frame(self, ask=True):
        """After a refusal: send a frame whose picture was taken after this moment. `False`:
        none can be had; until one comes, no frame goes out at all."""
        self._not_before, self.holds_the_picture = time.monotonic(), False
        if not await self._newer_than(self._not_before, ask):
            return False
        await self.frame(always=True)
        return True

    async def _newer_than(self, moment, ask=True):
        """Wait for a picture taken after `moment`, `look_age_s` at most; `ask`: a still
        screen sends none by itself, so the stream is opened again, which brings one."""
        deadline = time.monotonic() + self._settings.look_age_s
        if self.look().t >= moment:
            return True
        if ask:
            self._eye.restart()
        while time.monotonic() < deadline:
            await self._run.nap(self._settings.min_gap_s)
            if self.look().t >= moment:
                return True
        return False

    def _changed_rect(self, picture):
        """The box, in frame pixels, around all that differs from the last frame sent."""
        if self._sent is None or self._sent[0].size != picture.size:
            return [0, 0, *(round(side * self._scale) for side in picture.size)]
        if self._sent[0] is picture:
            return []
        box = ImageChops.difference(self._sent[0], picture).getbbox()
        if box is None:
            return []
        left, top = (math.floor(side * self._scale) for side in box[:2])
        right, bottom = (math.ceil(side * self._scale) for side in box[2:])
        return [left, top, right - left, bottom - top]

    async def judge(self, reason):
        """`(look, why)`: the screen now, and why nothing may be done on it (`None`: it may).
        `reason(look)` compares the standing picture with the one planned on."""
        for _ in range(2):
            look = await self._standing()
            if look is not None and self._is_young(look):
                return look, reason(look)
            if look is None or not await self._newer_than(time.monotonic() - self._settings.look_age_s):
                break
        return self.look(), "no_picture"

    def glance(self, reason):
        """As `judge` at this very moment, for the hand's thread between two presses. It does
        not feed the guard: that many looks would crowd its restless count."""
        look = self._eye.look()
        if not self._is_young(look):
            self._eye.restart()
            deadline = time.monotonic() + self._settings.look_age_s
            while not self._is_young(look := self._eye.look()):
                if time.monotonic() >= deadline or self._run.halted.wait(self._settings.min_gap_s):
                    return look, "no_picture"
        return look, reason(look)

    def _is_young(self, look):
        """Both the picture and what is known of the windows."""
        oldest = min(look.t, look.t if look.front_t is None else look.front_t)
        return time.monotonic() - oldest <= self._settings.look_age_s

    async def judge_now(self, reason):
        """As `judge`, on what stands there now. Only a picture that is not the one planned on gets the time to stand still."""
        if not self._is_young(self.look()) and not await self._newer_than(time.monotonic() - self._settings.look_age_s):
            return self.look(), "no_picture"
        look = self.look()
        why = reason(look)
        return (look, why) if why not in OF_THE_PICTURE else await self.judge(reason)

    async def drawn(self, seen):
        """Another window has come to the front since the look `seen`: until it has drawn itself, that is has stood still for `CALM_S`,
        and has been sent."""
        until, last, calm = time.monotonic() + ARRIVAL_S, self.look(), time.monotonic()
        while time.monotonic() < until and time.monotonic() - calm < CALM_S:
            await self._run.nap(self._settings.min_gap_s)
            now = self.look()
            if not self.guard.still(last, now):
                calm = time.monotonic()
            last = now
        self.guard.has_come_to_rest(seen, last)
        await self.frame(always=True)

    async def answered_by(self, seen, slow):
        """After a step: until the screen stands still again, and has been sent, so that the brain plans on the
        result and not on its beginning. `seen`: the look before the step; `slow`: what it opens may take a
        while to show anything."""
        settings = self._settings
        until = time.monotonic() + settings.settle_max_s
        earliest = (self._stepped_at or time.monotonic()) + settings.settle_min_s
        before = self.look()
        while time.monotonic() < until:
            await self._run.nap(settings.min_gap_s)
            now = self.look()
            if (time.monotonic() >= earliest and self.guard.still(before, now)
                    and not (slow and self._same_picture(seen, now)) and not self._changes_hands(seen, now)):
                break
            before = now
        self.guard.has_come_to_rest(seen, self.look())
        await self.frame(always=True)

    async def window_comes(self, there, seconds=None):
        """Until the overview is closed and the window that was to come is `there(look)`, asked in a thread; `window_s` at most, or so many
        `seconds`."""
        until = time.monotonic() + (seconds or self._settings.window_s)
        while time.monotonic() < until:
            look = self.look()
            if look.overview is not True and await asyncio.to_thread(there, look):
                return
            await self._run.nap(self._settings.min_gap_s)

    @staticmethod
    def _changes_hands(seen, now):
        """The front goes from one window to the next through an instant in which nobody has it (0.06 s, measured)."""
        return bool(seen.front) and now.front == "" and not (now.overview or now.menu)

    @staticmethod
    def _same_picture(a, b):
        return a.picture is b.picture or (
            a.picture.size == b.picture.size and ImageChops.difference(a.picture, b.picture).getbbox() is None)

    async def _standing(self):
        """The look after which nothing moved any more, or the last one when it never stands.
        One picture read twice shows nothing: when the stream is silent it is asked for a
        fresh one. `None`: it gives none."""
        started = time.monotonic()
        earliest = started if self._stepped_at is None else self._stepped_at + self._settings.settle_min_s
        self._stepped_at = None
        before, asked_for = self.look(), None
        while True:
            await self._run.nap(self._settings.min_gap_s)
            now = self.look()
            waited = time.monotonic()
            if now.t > before.t:
                if waited >= earliest and self.guard.still(before, now):
                    return now
                before = now
            elif waited >= earliest and asked_for != now.t:
                self._eye.restart()
                asked_for = now.t
            if waited - started >= self._settings.settle_max_s:
                return None if asked_for == now.t else now
