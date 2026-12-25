"""From the held speak key to words: the microphone, open only while he holds it, and the way to the ear (`ear.py`).

`Hearing` keeps the recordings apart and decides what becomes of each; `Machine` is the microphone and the ear of this machine.
A recording lies in memory only.
"""
from array import array
from dataclasses import dataclass, field
import json
import math
import os
from pathlib import Path
import queue
import socket
import subprocess
import threading
import time

import ear

NOTHING = "nothing"         # nobody spoke
CANNOT = "cannot"           # no microphone, or nothing here that can hear

LONGEST_S = 60              # of holding
ANSWER_S = 20               # from the end of the holding to the words
MICROPHONE_S = 1            # held so long without a sound arriving: there is no microphone

QUIET_DB, LOUD_DB = -50, -15    # recorded voices speak at -30 to -15, their pauses lie below -50 (measured)

# It hands over a piece every 128 ms, and what is left when it is told to end (measured). The count ends it even when we hang, and the
# system kills it with the thread that has started it: the caller's one thread, which lives as long as the box.
RECORDER = ["setpriv", "--pdeathsig", "KILL", "pw-record", "--raw", "--rate", str(ear.RATE), "--channels", "1", "--format", "s16", "--latency", "20ms",
            "--sample-count", str((LONGEST_S + 1) * ear.RATE), "-"]
SHUT_S = 0.2                # so long it may take to end

# The Python and the libraries of his dictation.
PYTHON = Path.home() / ".local/share/uv/tools/whisper-ctranslate2/bin/python"
CUDA = Path.home() / "voicebox/voicebox-main/backend/venv/lib/python3.12/site-packages/nvidia"
UP_S = 10                   # until the ear's process can be spoken to; the engine loads after that


@dataclass(frozen=True)
class Heard:
    id: object
    text: str
    why: str | None = None      # there are no words: `NOTHING` or `CANNOT`


@dataclass
class _Recording:
    id: object
    n: int                      # its number at the ear
    began: float
    on_level: object
    on_full: object
    microphone: object = None
    sound: bytearray = field(default_factory=bytearray)
    on_heard: object = None     # there when he has let go
    why: str | None = None      # it came to nothing

    def throw_away(self):
        if self.microphone:
            self.microphone.shut()
        self.sound = bytearray()


class Hearing:
    """Make one when the box opens: that starts the ear, which loads its engine meanwhile.

    All calls come from the caller's one thread, and everything is told on it: `clock.later(seconds, call)` must run `call()`
    there and may be called from any thread. `process` is a `Machine`."""

    def __init__(self, process, clock):
        self._process, self._clock = process, clock
        self._recording = None      # the newest one, until its words are told
        self._count = 0
        self._ear = None
        self._wake_the_ear()

    def begin(self, id, on_level=None, on_full=None):
        """He holds the key: open the microphone. The recording before this one is forgotten, its words too.
        `on_level(value)`, 0 to 1, about eight times a second while the microphone gives sound: how loud it is.
        `on_full()`: he has held it for 60 s. Let go for him: call `end`, and what he has said until now is heard."""
        self.cancel()
        self._count += 1
        recording = self._recording = _Recording(id, self._count, self._clock.now(), on_level, on_full)
        self._wake_the_ear()
        self._ear.expect()
        try:
            recording.microphone = self._process.microphone(lambda piece: self._sounds(recording, piece),
                                                            lambda: self._soon(self._has_ended, recording))
        except OSError:
            return self._fail(recording, CANNOT)
        self._clock.later(LONGEST_S, lambda: self._held_so_long(recording))

    def end(self, id, on_heard):
        """He lets go: shut the microphone. `on_heard(Heard)` comes once, unless the recording is forgotten before."""
        recording = self._recording
        if recording is None or recording.id != id or recording.on_heard:
            return
        recording.on_heard = on_heard
        if recording.why:
            return self._soon(self._tell, recording, "")
        recording.microphone.shut()     # what it still holds comes, then its end
        self._clock.later(ANSWER_S, lambda: self._fail(recording, CANNOT))

    def cancel(self):
        """Shut the microphone and forget the recording, or the words that are on their way."""
        recording, self._recording = self._recording, None
        if recording:
            recording.throw_away()

    # --- what comes from the microphone ---------------------------------------------------------
    def _sounds(self, recording, piece):
        """On the microphone's thread."""
        if recording is self._recording and not recording.why:
            recording.sound += piece
            if recording.on_level:
                self._soon(self._show_level, recording, _loudness(piece))

    def _show_level(self, recording, value):
        if recording is self._recording and not (recording.on_heard or recording.why):
            recording.on_level(value)

    def _has_ended(self, recording):
        """The microphone is shut and all of its sound is here."""
        if recording is not self._recording or recording.why:
            return
        if not recording.on_heard:      # it broke while he held the key
            self._fail(recording, CANNOT)
        elif recording.sound:
            self._ear.hear(recording.n, bytes(recording.sound))
            recording.sound = bytearray()
        else:
            self._fail(recording, CANNOT if self._clock.now() - recording.began >= MICROPHONE_S else NOTHING)

    def _held_so_long(self, recording):
        if recording is self._recording and not (recording.on_heard or recording.why):
            recording.on_full()

    # --- what comes from the ear ------------------------------------------------------------------
    def _wake_the_ear(self):
        if self._ear is None:
            this = self._ear = self._process.ear(lambda n, text: self._soon(self._answered, n, text),
                                                 lambda: self._clock.later(0, lambda: self._ear_ended(this)))

    def _answered(self, n, text):
        recording = self._recording
        if recording and recording.n == n and not recording.why:
            recording.why = None if text else NOTHING
            self._tell(recording, text)

    def _ear_ended(self, which):
        if self._ear is which:
            self._ear = None    # the next recording starts another
            if self._recording:
                self._fail(self._recording, CANNOT)

    # --- the end of a recording ----------------------------------------------------------------------
    def _fail(self, recording, why):
        if recording is not self._recording or recording.why:
            return
        recording.why = why
        recording.throw_away()
        if recording.on_heard:
            self._tell(recording, "")

    def _tell(self, recording, text):
        if recording is self._recording:
            self._recording = None
            recording.on_heard(Heard(recording.id, text, recording.why))

    def _soon(self, call, *what):
        self._clock.later(0, lambda: call(*what))


def _loudness(piece):
    """0 to 1, of 16 bit samples."""
    samples = array("h", piece)
    power = sum(sample * sample for sample in samples) / len(samples) / 32768 ** 2
    return min(max((10 * math.log10(power or 1e-12) - QUIET_DB) / (LOUD_DB - QUIET_DB), 0), 1)


class Machine:
    """This machine's microphone and ear, as `Hearing` wants them. Their calls come on threads of their own."""

    def __init__(self):
        ear.keep_out_of_crash_files()

    def microphone(self, on_sound, on_end):
        """Open it: `on_sound(piece)` with every piece, `on_end()` once behind the last."""
        return _Microphone(on_sound, on_end)

    def ear(self, on_words, on_end):
        """Reach the ear, or start it: `on_words(n, text)`; `on_end()` once, when it cannot be reached or ends."""
        return _Line(on_words, on_end)


class _Microphone:
    def __init__(self, on_sound, on_end):
        self._recorder = subprocess.Popen(RECORDER, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        threading.Thread(target=self._listen, args=(on_sound, on_end), name="fast-hand-microphone", daemon=True).start()

    def shut(self):
        self._recorder.terminate()
        kill = threading.Timer(SHUT_S, self._recorder.kill)
        kill.daemon = True
        kill.start()

    def _listen(self, on_sound, on_end):
        with self._recorder as recorder:
            while piece := os.read(recorder.stdout.fileno(), 1 << 16):
                on_sound(piece)
        on_end()


class _Line:
    """The line to the ear. What is said into it waits until the ear is there; nobody waits for it."""

    def __init__(self, on_words, on_end):
        self._orders = queue.SimpleQueue()
        self._on_words, self._on_end = on_words, on_end
        threading.Thread(target=self._speak, name="fast-hand-ear", daemon=True).start()

    def expect(self):
        """A recording is on its way: do not end now."""
        self._orders.put(b"{}\n")

    def hear(self, n, sound):
        self._orders.put(json.dumps({"n": n, "bytes": len(sound)}).encode() + b"\n" + sound)

    def _speak(self):
        try:
            link = _reach()
        except OSError:
            return self._on_end()
        threading.Thread(target=self._listen, args=(link,), name="fast-hand-ear-words", daemon=True).start()
        while order := self._orders.get():
            try:
                link.sendall(order)
            except OSError:
                return      # it broke: `_listen` tells

    def _listen(self, link):
        with link:
            try:
                for line in link.makefile():
                    said = json.loads(line)
                    self._on_words(said["n"], said["text"])
            except (OSError, ValueError):
                pass        # it broke, perhaps in the middle of a line
        self._orders.put(None)
        self._on_end()


def _reach():
    """A link to the ear, which is started when nobody answers."""
    folder = Path(os.environ["XDG_RUNTIME_DIR"])
    starts = None
    deadline = time.monotonic() + UP_S
    while time.monotonic() < deadline:
        link = socket.socket(socket.AF_UNIX)
        if link.connect_ex(os.fspath(folder / ear.SOCKET)) == 0:
            return link
        link.close()
        if starts is None or starts.poll() == 0:    # it found one that was just ending
            starts = _start(folder / ear.LOG)
        elif starts.poll():
            break
        time.sleep(0.02)
    raise ConnectionError("the ear did not come up")


def _start(log):
    libraries = [str(CUDA / "cublas/lib"), str(CUDA / "cudnn/lib"), os.environ.get("LD_LIBRARY_PATH", "")]
    with open(log, "ab") as complaints:
        return subprocess.Popen([PYTHON, "-B", ear.__file__], stdin=subprocess.DEVNULL, stdout=complaints, stderr=complaints,
                                start_new_session=True,
                                env={**os.environ, "HF_HUB_OFFLINE": "1", "LD_LIBRARY_PATH": ":".join(filter(None, libraries))})
