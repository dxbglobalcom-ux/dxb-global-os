"""The fast hand's ear: a process of its own that keeps the speech engine and turns a recording into its words.

    <the Python of his dictation> -B ear.py         `hearing.Machine` starts it; once per desktop

A box speaks to it over a socket, in lines of JSON: `{}`, a recording is on its way; `{"n": 3, "bytes": 96000}` and right behind
it the sound, 16 kHz, one channel, 16 bits. The answer is `{"n": 3, "text": "…"}`, the text empty when nobody spoke. A recording
that is still waiting when the next one of the same box comes is not heard. Nobody is listened to but the box that has the desktop;
one that says more than a recording can hold, or stops in the middle of it, is hung up on. When neither card nor processor can hear,
the ear ends.

Sound and words stay in memory: of an error that comes while it hears, only the kind is written down.
"""
import ctypes
from dataclasses import dataclass
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import threading
import time

from locks import Taken, alone
import peers

SOCKET = "dxb-fast-hand-ear.sock"       # in $XDG_RUNTIME_DIR, as the two beside it
LOCK = "dxb-fast-hand-ear.lock"
LOG = "dxb-fast-hand-ear.log"           # what the ear complains about

MODEL = "turkish-sa-asr--bitig-large-v1.0-ct2"
KINDS = {"cuda": "int8_float16", "cpu": "int8"}     # how the engine calculates there
THREADS = 10
CARD_NEEDS_MIB = 4096       # it takes 2.0 GB, and failed with 2.7 free (measured)
RATE = 16000
LONGEST_BYTES = 61 * 2 * RATE        # he can hold the key for 60 s
ORDER_BYTES = 200
ARRIVES_S = 5               # a recording is here so soon after its first byte: it comes from this machine's memory
A_SECOND_OF_NOTHING = bytes(2 * RATE)
LANGUAGES = ("tr", "en")
STAYS_S = 15 * 60           # after its last use
HANGS_S = 60                # an engine that takes so long to load or to hear does not come back
TICK_S = 1

PR_SET_DUMPABLE = 4


class Ear:
    """The engine, on the card while that works, else on the processor.

    `library`: `free_on_card()` in MiB; `speaks(sound)`, whether somebody does; `engine(device)`, loaded: `engine(sound, language)`
    gives the language and the words part by part, and finds the language itself when that is `None`."""

    def __init__(self, library):
        self._library = library
        self._engine = self._device = None

    def get_ready(self):
        if self._library.free_on_card() >= CARD_NEEDS_MIB:
            try:
                return self._load("cuda")
            except Exception as error:
                _note(f"the card fails: {error!r}")
        self._load("cpu")

    def hear(self, sound):
        """The words, `""` when nobody speaks. A card that fails is left for the processor, which hears the same sound."""
        if not self._library.speaks(sound):
            return ""   # from silence the engine makes up a sentence (measured)
        try:
            return self._words(sound)
        except Exception as error:
            if self._device == "cpu":
                raise
            _note(f"the card fails: {type(error).__name__}")
        self._load("cpu")
        return self._words(sound)

    def _load(self, device):
        self._engine = None     # the memory of the one before is given back first
        self._engine, self._device = self._library.engine(device), device
        for _ in self._engine(A_SECOND_OF_NOTHING, "tr")[1]:
            pass    # heard to its end: only that shows that it works here
        _note(f"hears on {device}")

    def _words(self, sound):
        found, parts = self._engine(sound, None)
        if found not in LANGUAGES:
            _, parts = self._engine(sound, "tr")
        return " ".join(part.strip() for part in parts).strip()


class Library:
    """faster-whisper with its speech finder, and the card. Loaded only when it is used: that takes seconds."""

    def free_on_card(self):
        try:
            asked = subprocess.run(["nvidia-smi", "--query-gpu=memory.free", "--format=csv,noheader,nounits"],
                                   capture_output=True, text=True, timeout=5, check=True)
            return int(asked.stdout.split()[0])
        except (OSError, subprocess.SubprocessError, IndexError, ValueError):
            return 0

    def speaks(self, sound):
        from faster_whisper.vad import VadOptions, get_speech_timestamps
        return bool(get_speech_timestamps(_wave(sound), VadOptions(threshold=0.46, min_speech_duration_ms=180)))

    def engine(self, device):
        from faster_whisper import WhisperModel
        files = next(Path.home().glob(f".cache/huggingface/hub/models--{MODEL}/snapshots/*/model.bin")).parent
        model = WhisperModel(str(files), device=device, compute_type=KINDS[device], cpu_threads=THREADS, local_files_only=True)

        def hear(sound, language):
            parts, about = model.transcribe(_wave(sound), language=language, beam_size=1, temperature=0,
                                            condition_on_previous_text=False, without_timestamps=True)
            return about.language, (part.text for part in parts)
        return hear


def _wave(sound):
    import numpy
    return numpy.frombuffer(sound, "<i2").astype("f4") / 32768


@dataclass(frozen=True)
class _Recording:
    link: socket.socket
    n: int
    sound: bytes

    def answer(self, text):
        try:
            self.link.sendall(json.dumps({"n": self.n, "text": text}).encode() + b"\n")
        except OSError:
            pass        # that box has gone


class _Desk:
    """Where the newest recording of each box lies until the engine takes it, and the account of when the ear was last used."""

    def __init__(self, now):
        self._now = now
        self._laid = threading.Condition()
        self._waiting = {}      # the link -> its recording, the one that has waited longest first
        self._used = self._began = now()
        self._busy = True       # getting ready counts as work
        self.broken = False

    def used(self):
        self._used = self._now()

    def lay(self, recording):
        with self._laid:
            self._waiting[recording.link] = recording
            self._laid.notify()

    def forget(self, link):
        """That box has gone."""
        with self._laid:
            self._waiting.pop(link, None)

    def next(self):
        """A recording, once there is one; to ask for it says that the one before is done."""
        with self._laid:
            self.used()
            self._busy = False
            self._laid.wait_for(lambda: self._waiting)
            self._busy, self._began = True, self._now()
            return self._waiting.pop(next(iter(self._waiting)))

    def is_over(self):
        with self._laid:
            if self._busy:
                return self.broken or self._now() - self._began >= HANGS_S
            return not self._waiting and self._now() - self._used >= STAYS_S


def serve(listener, library, now=time.monotonic):
    """Hear what comes to this socket, until it has not been used for 15 minutes or nothing here can hear."""
    desk, links = _Desk(now), []
    threading.Thread(target=_work, args=(Ear(library), desk), daemon=True).start()
    listener.settimeout(TICK_S)
    while not desk.is_over():
        try:
            link, _ = listener.accept()
        except TimeoutError:
            continue
        links.append(link)
        threading.Thread(target=_attend, args=(link, desk), daemon=True).start()
    for link in links:
        try:
            link.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass        # it had gone before


def _work(ear, desk):
    try:
        ear.get_ready()
        while recording := desk.next():
            recording.answer(ear.hear(recording.sound))
    except Exception as error:
        _note(f"cannot hear: {type(error).__name__}")
        desk.broken = True


class _Said:
    """What comes over a link: nothing for as long as it likes, but what has begun is here in time and not without end."""

    def __init__(self, link):
        self._link, self._have = link, bytearray()
        self._until = None

    def line(self):
        """The next order, `b""` when the box has gone."""
        self._until = time.monotonic() + ARRIVES_S if self._have else None
        if not self._have and not self._more():
            return b""
        while (end := self._have.find(b"\n")) < 0:
            if len(self._have) > ORDER_BYTES:
                raise ValueError("no order is so long")
            self._more() or self._broke_off()
        return self._take(end + 1)

    def sound(self, count):
        """What stands behind the order."""
        if not 0 <= count <= LONGEST_BYTES:
            raise ValueError("no recording is so long")
        while len(self._have) < count:
            self._more() or self._broke_off()
        return self._take(count)

    def _more(self):
        self._link.settimeout(None if self._until is None else max(self._until - time.monotonic(), 0.001))
        piece = self._link.recv(1 << 16)
        self._until = self._until or time.monotonic() + ARRIVES_S
        self._have += piece
        return piece

    def _take(self, count):
        piece = bytes(self._have[:count])
        del self._have[:count]
        return piece

    @staticmethod
    def _broke_off():
        raise ValueError("it broke off")


def _attend(link, desk):
    """Take the recordings of one box until it goes."""
    desk.used()
    said = _Said(link)
    with link:
        try:
            while line := said.line():
                if not peers.is_the_box(link):
                    break
                desk.used()
                order = json.loads(line)
                if order:
                    desk.lay(_Recording(link, order["n"], said.sound(order["bytes"])))
        except (OSError, ValueError, KeyError, TypeError):
            pass        # it broke, or speaks nonsense
        desk.forget(link)


def keep_out_of_crash_files():
    """A process that breaks is written to a disk by the system, with the sound that is in its memory: not this one."""
    ctypes.CDLL(None).prctl(PR_SET_DUMPABLE, 0, 0, 0, 0)


def _note(line):
    print(line, file=sys.stderr, flush=True)


def main():
    keep_out_of_crash_files()
    folder = Path(os.environ["XDG_RUNTIME_DIR"])
    try:
        with alone(folder / LOCK), socket.socket(socket.AF_UNIX) as listener:
            (folder / SOCKET).unlink(missing_ok=True)
            listener.bind(os.fspath(folder / SOCKET))
            listener.listen()
            serve(listener, Library())
            (folder / SOCKET).unlink()
    except Taken:
        return
    os._exit(0)     # an engine that hangs is not waited for


if __name__ == "__main__":
    main()
