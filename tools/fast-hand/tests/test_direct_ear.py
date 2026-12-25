"""The ear itself: ZB10 of DIRECT.md line for line, and B7 of its audit."""
import fcntl
import json
import os
from pathlib import Path
import socket
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from hearing_bench import SOUND, WAIT_S, Clock, Machine
import ear
import hearing


class Engine:
    """Made up: hears `text` in every sound, in the language it is told or, told none, in the one it finds."""

    def __init__(self, library, device):
        self._library, self._device = library, device

    def __call__(self, sound, language):
        self._library.asked.append((self._device, sound, language))
        if self._device in self._library.fails or (self._device, sound) in self._library.fails:
            raise RuntimeError("CUDA failed with error out of memory")
        return language or self._library.finds, iter([" Dosyaları", " aç."])


class MadeUpLibrary:
    def __init__(self, free=8000, fails=(), finds="tr"):
        self.free, self.fails, self.finds = free, fails, finds
        self.loaded, self.asked = [], []
        self.may_load = threading.Event()
        self.may_load.set()

    def free_on_card(self):
        return self.free

    def engine(self, device):
        self.may_load.wait(WAIT_S)
        self.loaded.append(device)
        return Engine(self, device)

    def speaks(self, sound):
        return any(sound)


class ZB10(unittest.TestCase):
    def setUp(self):
        self.enterContext(mock.patch.object(ear, "_note"))

    def ready(self, **library):
        self.library = MadeUpLibrary(**library)
        made = ear.Ear(self.library)
        made.get_ready()
        return made

    def test_4_gb_free_is_the_card(self):
        self.assertEqual(self.ready(free=4096).hear(SOUND), "Dosyaları aç.")
        self.assertEqual(self.library.loaded, ["cuda"])
        self.assertEqual(self.library.asked[0], ("cuda", bytes(32000), "tr"))

    def test_3_9_gb_free(self):
        self.assertEqual(self.ready(free=int(3.9 * 1024)).hear(SOUND), "Dosyaları aç.")
        self.assertEqual(self.library.loaded, ["cpu"])

    def test_the_card_fails_at_the_first_sentence(self):
        self.assertEqual(self.ready(fails=["cuda"]).hear(SOUND), "Dosyaları aç.")
        self.assertEqual(self.library.loaded, ["cuda", "cpu"])

    def test_the_card_fails_later(self):
        made = self.ready(fails=[("cuda", SOUND)])
        self.assertEqual(self.library.loaded, ["cuda"])
        self.assertEqual(made.hear(SOUND), "Dosyaları aç.")
        self.assertEqual(self.library.asked[-1], ("cpu", SOUND, None))
        made.hear(b"\x01\x00")
        self.assertEqual(self.library.loaded, ["cuda", "cpu"])

    def test_no_speech(self):
        made = self.ready()
        before = len(self.library.asked)
        self.assertEqual(made.hear(bytes(64000)), "")
        self.assertEqual(len(self.library.asked), before)

    def test_a_language_that_is_neither(self):
        self.assertEqual(self.ready(finds="az").hear(SOUND), "Dosyaları aç.")
        self.assertEqual([language for _, sound, language in self.library.asked if sound == SOUND], [None, "tr"])

    def test_english_stays_english(self):
        self.ready(finds="en").hear(SOUND)
        self.assertEqual([language for _, sound, language in self.library.asked if sound == SOUND], [None])


class TheEarsProcess(unittest.TestCase):
    """`serve` and the real line to it; the engine and the microphone are made up."""

    def setUp(self):
        self.enterContext(mock.patch.object(ear, "_note"))
        self.enterContext(mock.patch.object(ear, "TICK_S", 0.02))
        folder = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(mock.patch.dict(os.environ, XDG_RUNTIME_DIR=folder))
        self.listener = self.enterContext(socket.socket(socket.AF_UNIX))
        self.listener.bind(os.path.join(folder, ear.SOCKET))
        self.listener.listen()
        self.now = 0.0
        self.folder = folder
        self.clock, self.machine, self.told = Clock(), Machine(), []
        self.lock = open(os.path.join(folder, "dxb-fast-hand.lock"), "w")
        self.addCleanup(self.lock.close)
        fcntl.flock(self.lock, fcntl.LOCK_EX)       # as the box holds it

    def serve(self, library):
        self.ears_process = threading.Thread(target=ear.serve, args=(self.listener, library, lambda: self.now), daemon=True)
        self.ears_process.start()
        self.addCleanup(self.ears_process.join, WAIT_S)
        self.addCleanup(setattr, self, "now", 1e6)
        self.machine.ear = hearing.Machine.ear.__get__(self.machine)
        self.hearing = hearing.Hearing(self.machine, self.clock)

    def speak(self, id):
        self.hearing.begin(id)
        self.machine.microphones[-1].says(SOUND)
        self.hearing.end(id, self.told.append)
        self.clock.go()

    def wait_for_words(self, count=1):
        deadline = time.monotonic() + WAIT_S
        while len(self.told) < count and time.monotonic() < deadline:
            self.clock.go()
            time.sleep(0.005)
        return [(one.id, one.text, one.why) for one in self.told]

    def test_a_recording_made_while_the_engine_loads(self):
        library = MadeUpLibrary()
        library.may_load.clear()
        self.serve(library)
        self.speak(1)
        time.sleep(0.1)
        self.clock.go(6)
        self.assertEqual((self.told, library.asked), ([], []))
        library.may_load.set()
        self.assertEqual(self.wait_for_words(), [(1, "Dosyaları aç.", None)])
        self.assertEqual(library.asked[-1], ("cuda", SOUND, None))

    def test_only_the_newest_of_those_made_while_it_loads(self):
        library = MadeUpLibrary()
        library.may_load.clear()
        self.serve(library)
        self.speak(1)
        self.speak(2)
        time.sleep(0.1)
        library.may_load.set()
        self.assertEqual(self.wait_for_words(), [(2, "Dosyaları aç.", None)])
        self.assertEqual(sum(sound == SOUND for _, sound, _ in library.asked), 1)

    def test_both_fail(self):
        self.serve(MadeUpLibrary(fails=["cpu", ("cuda", SOUND)]))
        self.speak(1)
        self.assertEqual(self.wait_for_words(), [(1, "", "cannot")])
        self.ears_process.join(WAIT_S)
        self.assertFalse(self.ears_process.is_alive())

    def test_15_minutes_without_use(self):
        self.serve(MadeUpLibrary())
        self.speak(1)
        self.wait_for_words()
        self.now = 600
        self.speak(2)
        self.wait_for_words(2)
        time.sleep(0.1)
        self.now = 600 + 899
        time.sleep(0.2)
        self.assertTrue(self.ears_process.is_alive())
        self.now = 600 + 900
        self.ears_process.join(WAIT_S)
        self.assertFalse(self.ears_process.is_alive())

    def test_it_does_not_end_while_he_speaks(self):
        self.serve(MadeUpLibrary())
        self.speak(1)
        self.wait_for_words()
        time.sleep(0.1)
        self.now = 890
        self.hearing.begin(2)
        time.sleep(0.1)
        self.now = 920
        time.sleep(0.2)
        self.assertTrue(self.ears_process.is_alive())

    # --- B7 of the audit
    def call(self):
        link = socket.socket(socket.AF_UNIX)
        self.addCleanup(link.close)
        link.connect(self.listener.getsockname())
        link.settimeout(WAIT_S)
        return link

    def test_B7_it_hears_nobody_but_the_box_that_has_the_desktop(self):
        library = MadeUpLibrary()
        self.serve(library)
        self.speak(1)
        self.wait_for_words()
        fcntl.flock(self.lock, fcntl.LOCK_UN)       # from here on this process is not the box
        stranger = self.call()
        stranger.sendall(json.dumps({"n": 1, "bytes": len(SOUND)}).encode() + b"\n" + SOUND)
        self.assertEqual(stranger.recv(100), b"")
        self.assertEqual(sum(sound == SOUND for _, sound, _ in library.asked), 1)

    def test_B7_the_recordings_of_two_links_are_kept_apart(self):
        library = MadeUpLibrary()
        library.may_load.clear()
        self.serve(library)
        first, second = self.call(), self.call()
        for link in (first, second):
            link.sendall(json.dumps({"n": 1, "bytes": len(SOUND)}).encode() + b"\n" + SOUND)
            time.sleep(0.1)
        library.may_load.set()
        for link in (first, second):
            self.assertEqual(json.loads(link.recv(1000)), {"n": 1, "text": "Dosyaları aç."})

    def test_B7_more_than_he_can_say_in_60_s_is_not_taken(self):
        self.serve(MadeUpLibrary())
        for said in (json.dumps({"n": 1, "bytes": 62 * 2 * ear.RATE}).encode() + b"\n", b"x" * 100_000, b'{"n": 1, "bytes": -1}\n'):
            link = self.call()
            try:
                link.sendall(said)
                self.assertEqual(link.recv(100), b"")
            except ConnectionError:
                pass        # it hung up while we spoke

    def test_B7_a_recording_that_does_not_come_to_its_end_is_not_waited_for(self):
        self.enterContext(mock.patch.object(ear, "ARRIVES_S", 0.2, create=True))
        self.serve(MadeUpLibrary())
        quiet = self.call()
        time.sleep(0.4)
        half = self.call()
        half.sendall(b'{"n": 1, "bytes": 9000}\n123')
        half.settimeout(1)
        self.assertEqual(half.recv(100), b"")
        quiet.sendall(json.dumps({"n": 5, "bytes": len(SOUND)}).encode() + b"\n" + SOUND)       # to say nothing is no fault
        self.assertEqual(json.loads(quiet.recv(1000))["n"], 5)


if __name__ == "__main__":
    unittest.main()
