"""The watch over the screen during a run: every look goes through here. It sends the
looks to the brain as numbered frames, and judges whether the screen still shows what a
line was planned on.
"""
import asyncio
import math
import time

from PIL import ImageChops

from eye import encode
from scene import SceneGuard


class Watch:
    def __init__(self, eye, settings, scale, post, nap):
        """`post(seq, look, jpeg, size, changed_rect)` puts a frame on the wire;
        `nap(seconds)` sleeps, or raises when the run is over."""
        self.guard = SceneGuard()
        self._eye = eye
        self._settings = settings
        self._scale = scale
        self._post = post
        self._nap = nap
        self._sending = asyncio.Lock()
        self._seq = 0
        self._sent = None       # the picture of the last frame, its JPEG and size
        self._sent_at = 0.0
        self._stepped_at = None

    def look(self):
        look = self._eye.look()
        self.guard.observe(look)
        return look

    def stepped(self):
        """The hand has just done something: the screen gets time to react."""
        self._stepped_at = time.monotonic()

    async def show(self):
        """Send frames until the run is over: a changed picture at once, a still one now and then."""
        while True:
            await self._nap(self._settings.min_gap_s)
            await self.frame()

    async def frame(self, always=False):
        """Send the newest look if it is due; `always`: whatever was sent before."""
        async with self._sending:
            look = self.look()
            now = time.monotonic()
            rect = self._changed_rect(look.picture)
            waited = now - self._sent_at
            due = waited >= (self._settings.min_gap_s if rect else self._settings.heartbeat_s)
            if not (always or due):
                return
            if rect:
                jpeg, *size = encode(look, self._scale)
                self._sent = look.picture, jpeg, size
            self._seq += 1
            self._sent_at = now
            self.guard.planned(self._seq, look)
            await self._post(self._seq, look, *self._sent[1:], rect)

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
        if not await self._young():
            return self.look(), "no_picture"
        look = await self.standing()
        return look, reason(look)

    async def _young(self):
        if self._is_young(self.look()):
            return True
        self._eye.restart()
        deadline = time.monotonic() + self._settings.look_age_s
        while time.monotonic() < deadline:
            await self._nap(self._settings.min_gap_s)
            if self._is_young(self.look()):
                return True
        return False

    def _is_young(self, look):
        return time.monotonic() - look.t <= self._settings.look_age_s

    async def standing(self):
        """The look after which nothing moved any more, or the last one when it never stands."""
        started = time.monotonic()
        earliest = started if self._stepped_at is None else self._stepped_at + self._settings.settle_min_s
        self._stepped_at = None
        before = self.look()
        while True:
            await self._nap(self._settings.min_gap_s)
            now = self.look()
            waited = time.monotonic()
            if waited - started >= self._settings.settle_max_s:
                return now
            if waited >= earliest and self.guard.still(before, now):
                return now
            before = now
