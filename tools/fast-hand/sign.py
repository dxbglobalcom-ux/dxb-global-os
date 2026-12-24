"""What a run shows its guard, on one page of memory both can see: until when the sign of
life is good, which key or button has to be up again by when, and what else has to be over by when. The run writes, the
guard reads, and neither ever waits for the other. All times are time.monotonic(), which is
one clock for the whole machine.
"""
import math
import threading
import time

ALIVE_S = 3         # so long the sign of life is good; a healthy process renews it all the time
SEEING_S = 10       # so long the eye's own sign is good: it comes round in 0.1 s, and a run that gets no picture ends by
                    # itself after about 6 s; past this the eye hangs in a call, and the run could not even close it
PAGE_BYTES = 128
_TIMES = 40         # the page begins with five doubles, each written in one go: the places below
_NAMES = 84         # then two names, one up to here: what `_OWED` and what `_BUSY` is about
_ALIVE, _OWED, _WATCHED, _SEEING, _BUSY = range(5)      # a time of 0 means: nothing there yet, nothing down


class Sign:
    def __init__(self, page=None):
        """`page`: the shared one; without it nobody else sees the sign."""
        page = memoryview(bytearray(PAGE_BYTES) if page is None else page)
        self._times, self._name, self._doing = page[:_TIMES].cast("d"), page[_TIMES:_NAMES], page[_NAMES:]
        self._down = {}             # name -> by when it must be up; `None`: as long as a hold may last
        self._holds_until = math.inf
        self._lock = threading.Lock()       # the hand's thread and the event loop both write

    # --- the run ------------------------------------------------------------------
    def alive(self):
        self._times[_ALIVE] = time.monotonic() + ALIVE_S

    def seeing(self):
        """The eye on the screen has come round, with a new picture or without."""
        self._times[_SEEING] = time.monotonic() + SEEING_S

    def eye_closed(self):
        self._times[_SEEING] = 0

    def busy(self, doing, within):
        """The run begins something that waits for others, and it must be over `within` seconds."""
        _write_name(self._doing, doing)
        self._times[_BUSY] = time.monotonic() + within

    def idle(self):
        """It is over."""
        self._times[_BUSY] = 0

    def down(self, name, within=None):
        """This key or button goes down now and must be up again `within` seconds. Without them
        a `hold` line keeps it down."""
        with self._lock:
            self._down[name] = within and time.monotonic() + within
            self._write()

    def up(self, name):
        with self._lock:
            self._down.pop(name, None)
            self._write()

    def all_up(self):
        with self._lock:
            self._down.clear()
            self._write()

    def holds_until(self, moment):
        """What `hold` keeps down may stay down until then."""
        with self._lock:
            self._holds_until = moment
            self._write()

    def _write(self):
        by, name = min(((self._holds_until if by is None else by, name) for name, by in self._down.items()),
                       default=(0, ""))
        # The name goes first: a time never stands beside an older one.
        _write_name(self._name, name)
        self._times[_OWED] = by

    # --- the guard ------------------------------------------------------------------
    @property
    def watched(self):
        """The guard is there and looks."""
        return bool(self._times[_WATCHED])

    def watch(self):
        self._times[_WATCHED] = 1

    @property
    def owed(self):
        """`(name, by when)` of what must come up first, or `None` when nothing is down."""
        by = self._times[_OWED]
        return (_name_in(self._name), by) if by else None

    def overdue(self, now):
        """Why the run is not healthy, or `None`."""
        owed, silent = self.owed, f"the last sign of life came {now - self._times[_ALIVE] + ALIVE_S:.1f} s ago"
        if owed and now > owed[1]:
            return f"{owed[0]} was put down and did not come up in time ({now - owed[1]:.1f} s over); {silent}"
        if now > self._times[_ALIVE]:
            return silent
        seeing, busy = self._times[_SEEING], self._times[_BUSY]
        if 0 < busy < now:
            return f"{_name_in(self._doing)} was not over in time ({now - busy:.1f} s over)"
        return f"the eye on the screen hangs, its last sign came {now - seeing + SEEING_S:.1f} s ago" if 0 < seeing < now else None


def _write_name(room, name):
    """Cut to fit, and filled up with zeros."""
    room[:] = name.encode()[:len(room)].ljust(len(room), b"\0")


def _name_in(room):
    return bytes(room).rstrip(b"\0").decode(errors="ignore")
