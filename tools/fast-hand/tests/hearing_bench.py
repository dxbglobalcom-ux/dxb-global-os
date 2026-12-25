"""A made-up clock, microphone and ear, for the tests of the box's voice."""
import threading

SOUND = b"\x00\x10\x00\xf0" * 800
WAIT_S = 5


class Clock:
    def __init__(self):
        self._t = 1000.0
        self._waiting = []
        self._lock = threading.Lock()

    def now(self):
        return self._t

    def later(self, seconds, call):
        with self._lock:
            self._waiting.append((self._t + seconds, len(self._waiting), call))

    def go(self, seconds=0):
        end = self._t + seconds
        while due := [one for one in self._waiting if one[0] <= end]:
            first = min(due, key=lambda one: one[:2])
            with self._lock:
                self._waiting.remove(first)
            self._t = max(self._t, first[0])
            first[2]()
        self._t = end


class Microphone:
    """Open until it is shut; its end comes a moment after, as the real one's."""

    def __init__(self, on_sound, on_end):
        self.says, self.breaks = on_sound, on_end
        self.is_open = True
        self.rest = b""

    def shut(self):
        if self.is_open:
            self.is_open = False
            if self.rest:
                self.says(self.rest)
            self.breaks()


class MadeUpEar:
    def __init__(self, on_words, on_end):
        self.answers, self.ends = on_words, on_end
        self.sounds = []
        self.expected = 0

    def expect(self):
        self.expected += 1

    def hear(self, n, sound):
        self.sounds.append((n, sound))


class Machine:
    def __init__(self):
        self.microphones, self.ears = [], []
        self.no_microphone = False

    def microphone(self, on_sound, on_end):
        if self.no_microphone:
            raise FileNotFoundError("pw-record")
        self.microphones.append(Microphone(on_sound, on_end))
        return self.microphones[-1]

    def ear(self, on_words, on_end):
        self.ears.append(MadeUpEar(on_words, on_end))
        return self.ears[-1]
