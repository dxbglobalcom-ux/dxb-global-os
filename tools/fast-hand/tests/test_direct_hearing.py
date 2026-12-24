"""The ear of the box: DIRECT.md §5, case ZB10 line for line and the ear's side of ZB9."""
from pathlib import Path
import os
import socket
import sys
import tempfile
import threading
import time
import unittest
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import ear
import hearing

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


class TheEarsSideOfZB9(unittest.TestCase):
    def setUp(self):
        self.clock, self.machine, self.told = Clock(), Machine(), []
        self.hearing = hearing.Hearing(self.machine, self.clock)

    def speak(self, id, sound=SOUND):
        """He holds the key, speaks and lets go; back is the number under which the ear got it."""
        self.hearing.begin(id)
        self.machine.microphones[-1].says(sound)
        self.hearing.end(id, self.told.append)
        self.clock.go()
        return self.machine.ears[-1].sounds[-1][0]

    def answer(self, n, text):
        self.machine.ears[-1].answers(n, text)
        self.clock.go()

    def heard(self):
        return [(one.id, one.text, one.why) for one in self.told]

    def test_the_ear_starts_with_the_box_and_no_microphone_does(self):
        self.assertEqual((len(self.machine.ears), self.machine.microphones), (1, []))

    def test_words(self):
        self.hearing.begin("a")
        self.assertEqual(self.machine.ears[0].expected, 1)
        microphone = self.machine.microphones[0]
        microphone.says(b"\x01\x00")
        microphone.rest = b"\x02\x00"       # what it still holds when it is shut is his last syllable
        self.assertTrue(microphone.is_open)
        self.hearing.end("a", self.told.append)
        self.assertFalse(microphone.is_open)
        self.assertEqual(self.told, [])
        self.clock.go()
        self.assertEqual([sound for _, sound in self.machine.ears[0].sounds], [b"\x01\x00\x02\x00"])
        self.answer(self.machine.ears[0].sounds[0][0], "Dosyaları aç")
        self.assertEqual(self.heard(), [("a", "Dosyaları aç", None)])
        self.clock.go(100)
        self.assertEqual(len(self.told), 1)

    def test_nothing(self):
        self.answer(self.speak(1), "")
        self.assertEqual(self.heard(), [(1, "", "nothing")])

    def test_a_tap_on_the_key_is_nothing(self):
        self.hearing.begin(1)
        self.hearing.end(1, self.told.append)
        self.clock.go()
        self.assertEqual(self.heard(), [(1, "", "nothing")])
        self.assertEqual(self.machine.ears[0].sounds, [])

    def test_the_box_loses_the_keyboard_while_the_key_is_held(self):
        self.hearing.begin(1)
        self.machine.microphones[0].says(SOUND)
        self.hearing.cancel()
        self.assertFalse(self.machine.microphones[0].is_open)
        self.hearing.end(1, self.told.append)
        self.clock.go(100)
        self.assertEqual((self.told, self.machine.ears[0].sounds), ([], []))

    def test_the_box_goes_while_words_are_on_their_way(self):
        n = self.speak(1)
        self.hearing.cancel()
        self.answer(n, "Merhaba")
        self.assertEqual(self.told, [])

    def test_two_recordings_the_first_ones_words_last(self):
        first = self.speak(1)
        second = self.speak(2)
        self.answer(second, "ikinci")
        self.answer(first, "birinci")
        self.assertEqual(self.heard(), [(2, "ikinci", None)])

    def test_the_first_ones_words_while_the_second_is_spoken(self):
        first = self.speak(1)
        self.hearing.begin(2)
        self.answer(first, "birinci")
        self.assertEqual(self.told, [])

    def test_the_key_held_for_60_s(self):
        self.hearing.begin(1)
        microphone = self.machine.microphones[0]
        microphone.says(SOUND)
        self.clock.go(59.9)
        self.assertTrue(microphone.is_open)
        self.clock.go(0.1)
        self.assertFalse(microphone.is_open)
        self.hearing.end(1, self.told.append)
        self.clock.go(100)
        self.assertEqual((self.heard(), self.machine.ears[0].sounds), ([(1, "", "nothing")], []))

    def test_words_that_come_after_the_60_s(self):
        self.hearing.begin(1)
        self.machine.microphones[0].says(SOUND)
        self.clock.go(59)
        self.hearing.end(1, self.told.append)
        self.clock.go(5)
        self.answer(self.machine.ears[0].sounds[0][0], "uzun bir söz")
        self.assertEqual(self.heard(), [(1, "uzun bir söz", None)])

    def test_a_second_recording_shuts_the_microphone_of_the_first(self):
        self.hearing.begin(1)
        self.hearing.begin(2)
        self.assertEqual([one.is_open for one in self.machine.microphones], [False, True])

    def test_no_microphone(self):
        self.machine.no_microphone = True
        self.hearing.begin(1)
        self.hearing.end(1, self.told.append)
        self.clock.go()
        self.assertEqual(self.heard(), [(1, "", "cannot")])

    def test_a_microphone_that_gives_no_sound(self):
        self.hearing.begin(1)
        self.clock.go(2)
        self.hearing.end(1, self.told.append)
        self.clock.go()
        self.assertEqual(self.heard(), [(1, "", "cannot")])

    def test_a_microphone_that_breaks(self):
        self.hearing.begin(1)
        self.machine.microphones[0].says(SOUND)
        self.machine.microphones[0].breaks()
        self.clock.go()
        self.hearing.end(1, self.told.append)
        self.clock.go()
        self.assertEqual(self.heard(), [(1, "", "cannot")])

    def test_the_ear_ends_while_he_speaks(self):
        self.hearing.begin(1)
        self.machine.ears[0].ends()
        self.clock.go()
        self.assertFalse(self.machine.microphones[0].is_open)
        self.hearing.end(1, self.told.append)
        self.clock.go()
        self.assertEqual(self.heard(), [(1, "", "cannot")])

    def test_the_ear_ends_before_the_words_are_there_and_the_next_recording_starts_another(self):
        self.speak(1)
        self.machine.ears[0].ends()
        self.clock.go()
        self.assertEqual(self.heard(), [(1, "", "cannot")])
        self.answer(self.speak(2), "yeniden")
        self.assertEqual(len(self.machine.ears), 2)
        self.assertEqual(self.heard()[1:], [(2, "yeniden", None)])

    def test_20_s_without_an_answer(self):
        n = self.speak(1)
        self.clock.go(19.9)
        self.assertEqual(self.told, [])
        self.clock.go(0.1)
        self.answer(n, "zu spät")
        self.assertEqual(self.heard(), [(1, "", "cannot")])

    def test_the_picture_moves_with_his_voice(self):
        levels = []
        self.hearing.begin(1, levels.append)
        self.clock.go(1)
        self.assertEqual(levels, [])
        microphone = self.machine.microphones[0]
        for peak in (0, 0x0300, 0x1000, 0x7fff):
            microphone.says(peak.to_bytes(2, "little") * 2048)
        self.clock.go()
        self.assertEqual((levels[0], levels[-1], len(levels)), (0, 1, 4))
        self.assertTrue(0 < levels[1] < levels[2] < 1, levels)
        microphone.says(SOUND)
        self.hearing.end(1, self.told.append)
        self.clock.go()
        self.assertEqual(len(levels), 4)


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
        self.clock, self.machine, self.told = Clock(), Machine(), []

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


if __name__ == "__main__":
    unittest.main()
