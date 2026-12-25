"""The box's side of its voice: DIRECT.md §5 and ZB9; A8 and B9 of its audit."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from hearing_bench import SOUND, WAIT_S, Clock, Machine
import hearing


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
        """The microphone is shut, and what he has said until then is heard (B9 of the audit)."""
        full = []
        self.hearing.begin(1, on_full=lambda: (full.append(self.clock.now()), self.hearing.end(1, self.told.append)))
        microphone = self.machine.microphones[0]
        microphone.says(SOUND)
        self.clock.go(59.9)
        self.assertEqual((microphone.is_open, full), (True, []))
        self.clock.go(0.1)
        self.assertEqual((microphone.is_open, len(full)), (False, 1))
        self.assertEqual([sound for _, sound in self.machine.ears[0].sounds], [SOUND])
        self.hearing.end(1, self.told.append)       # now he lets go himself
        self.answer(self.machine.ears[0].sounds[0][0], "Dosyaları aç")
        self.clock.go(100)
        self.assertEqual(self.heard(), [(1, "Dosyaları aç", None)])

    def test_let_go_in_time_is_not_told_of_the_60_s(self):
        full = []
        self.hearing.begin(1, on_full=lambda: full.append(1))
        self.machine.microphones[0].says(SOUND)
        self.clock.go(59)
        self.hearing.end(1, self.told.append)
        self.hearing.begin(2, on_full=lambda: full.append(2))
        self.clock.go(59)
        self.assertEqual(full, [])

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


class TheRecorder(unittest.TestCase):
    """A8 of the audit: the microphone does not outlive the box."""

    def test_the_box_is_killed_while_it_records(self):
        folder = self.enterContext(tempfile.TemporaryDirectory())
        recorder = Path(folder, "pw-record")        # one that gives no sound and does not mind a broken pipe
        recorder.write_text(f"#!/bin/sh\ntrap '' PIPE\necho $$ > {folder}/pid\nexec sleep 20\n")
        recorder.chmod(0o755)
        code = ("import sys, time; sys.path.insert(0, sys.argv[1]); import hearing;"
                "hearing.Machine().microphone(print, print); time.sleep(20)")
        box = subprocess.Popen([sys.executable, "-B", "-c", code, str(Path(hearing.__file__).parent)],
                               env={**os.environ, "PATH": f"{folder}:{os.environ['PATH']}"})
        self.addCleanup(box.wait)
        self.addCleanup(box.kill)
        there = lambda: Path(folder, "pid").exists() and Path(folder, "pid").read_text().strip()
        self.wait(there)
        process = Path("/proc", there())
        self.assertTrue(process.exists())
        box.kill()
        self.wait(lambda: not process.exists() or " Z " in process.joinpath("stat").read_text(), 1)

    def wait(self, there, seconds=WAIT_S):
        end = time.monotonic() + seconds
        while not there() and time.monotonic() < end:
            time.sleep(0.01)
        self.assertTrue(there())


if __name__ == "__main__":
    unittest.main()
