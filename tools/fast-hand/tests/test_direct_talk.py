"""ZB1 to ZB4, ZB6, ZB8, ZB9 and ZB11 of DIRECT.md: from the key to the closing line; A7, B3 and B9 of its audit."""
import unittest

from talk_bench import BRAINS, Bench
from hearing import CANNOT, NOTHING, Heard
import telling


class TheKey(Bench):
    def test_ZB1_nothing_is_there(self):
        self.talk.pressed()
        self.assertEqual((self.face.front, self.free), ("box", False))

    def test_ZB1_the_box_is_open(self):
        self.talk.pressed()
        self.face.speak(True)
        self.talk.pressed()
        self.assertEqual((self.calls[-1], self.free), (("cancel",), False))
        self.face.leaves()
        self.assertTrue(self.free and self.talk.at_rest)
        self.assertEqual(self.runs, [])

    def test_ZB1_a_start_waits_for_the_box(self):
        self.talk.pressed()
        self.face.text("Formu doldur")
        self.talk.pressed()
        self.assertLine("stopped")
        self.face.leaves()
        self.assertEqual(self.runs, [])

    def test_ZB1_a_start_that_has_not_begun(self):
        run = self.working()
        self.talk.pressed()
        self.assertEqual(run.stops, 1)
        run.exit()
        self.assertLine("stopped")

    def test_ZB1_the_run_works_or_asks(self):
        run = self.working()
        run.say("begin")
        self.talk.pressed()
        self.talk.pressed()
        self.assertEqual(run.stops, 1)
        self.end(run, "stopped", carried=2)
        self.assertEqual(self.face.line.text, "Durdum. Ondan önceki 2 adım yapıldı.")

    def test_ZB1_the_line_stands(self):
        run = self.working()
        self.end(run)
        self.talk.pressed()
        self.assertEqual((self.face.front, self.face.line), ("box", None))
        run.exit()
        self.clock.pass_(20)
        self.assertEqual((self.face.front, self.free), ("box", False))

    def test_ZB1_he_presses_twice_to_stop_it(self):
        """In a fright: the run has ended before the second press comes, and that opens no box."""
        run = self.working()
        self.talk.pressed()
        self.end(run, "stopped")
        self.clock.pass_(0.2)
        self.talk.pressed()
        self.assertLine("stopped")
        self.clock.pass_(1)
        self.talk.pressed()
        self.assertEqual((self.face.front, self.face.line), ("box", None))

    def test_ZB1_the_next_run_waits_for_the_process_before_it(self):
        run = self.working()
        self.end(run)
        self.talk.pressed()
        self.face.text("Bir daha")
        self.face.leaves()
        self.assertEqual(len(self.runs), 1)
        run.exit()
        self.assertEqual([run.sentence for run in self.runs], ["Formu doldur", "Bir daha"])

    def test_ZB1_a_session_has_the_desktop(self):
        self.free, self.holder = False, {"who": "run", "pid": 1, "home": "/its/home"}
        self.talk.pressed()
        self.assertEqual((self.calls, self.face.front), ([("stop", "/its/home")], None))
        self.assertLine("session_stopped")
        self.assertFalse(self.free)     # the face obeys only the one who has the desktop (A7 of the audit)
        self.clock.pass_(6)
        self.assertTrue(self.free and self.talk.at_rest)

    def test_ZB1_the_next_press_after_a_session_opens_the_box(self):
        self.free, self.holder = False, {"who": "run", "pid": 1, "home": "/its/home"}
        self.talk.pressed()
        self.talk.pressed()
        self.assertEqual((self.face.front, self.calls), ("box", [("stop", "/its/home")]))

    def test_ZB1_another_box_has_it(self):
        self.free, self.holder = False, {"who": "box", "pid": 1, "home": "/its/home"}
        self.talk.pressed()
        self.assertEqual(self.calls, [("pass on",)])
        self.passes = False
        self.talk.pressed()
        self.assertEqual(self.calls[-1], ("stop", "/its/home"))
        self.assertIsNone(self.face.front)


class TheSentence(Bench):
    def test_ZB2(self):
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        self.face.text("  \n")
        self.assertEqual(self.face.waits, [])
        for _ in range(4):
            self.face.text(" Formu doldur:\nAd Ahmet ")
        self.assertEqual(self.runs, [])
        self.face.leaves()
        self.assertEqual([(run.sentence, run.brain) for run in self.runs], [(" Formu doldur:\nAd Ahmet ", ("terra", "low"))])
        self.assertTrue(self.face.sign)

    def test_ZB2_escape(self):
        self.talk.pressed()
        self.face.shut()
        self.face.leaves()
        self.assertTrue(self.talk.at_rest)

    def test_ZB2_the_box_does_not_go(self):
        self.talk.pressed()
        self.face.text("Formu doldur")
        self.face.leaves(False)
        self.assertEqual(self.runs, [])
        self.assertLine("not_started")
        self.clock.pass_(12)
        self.assertTrue(self.talk.at_rest)

    def test_ZB11(self):
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        models, chosen, choose = self.face.lists[-1]
        self.assertEqual((models, chosen), (BRAINS["models"], ("terra", "low")))
        choose("astra", "medium")
        self.assertEqual(self.calls, [("choose", "astra", "medium")])
        self.refusal = "the plan does not offer it"
        choose("sol", "low")
        self.assertEqual((self.face.said, self.face.lists[-1][1]), ([("say", self.refusal)], ("astra", "medium")))
        self.face.text("Formu doldur")
        self.face.leaves()
        self.assertEqual(self.runs[0].brain, ("astra", "medium"))

    def test_B3_a_choice_is_no_choice_before_it_was_accepted(self):
        self.choosing_takes_time = True
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        self.face.lists[-1][2]("astra", "medium")
        self.face.text("Formu doldur")
        self.face.leaves()
        self.assertEqual(self.runs, [])
        self.chosen()
        self.assertEqual([run.brain for run in self.runs], [("astra", "medium")])

    def test_B3_a_choice_that_is_refused_after_enter_starts_nothing(self):
        self.choosing_takes_time, self.refusal = True, "the plan does not offer it"
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        self.face.lists[-1][2]("astra", "medium")
        self.face.text("Formu doldur")
        self.face.leaves()
        self.chosen()
        self.assertEqual((self.runs, self.face.line), ([], telling.Line(self.refusal, False)))
        self.clock.pass_(12)
        self.assertTrue(self.talk.at_rest)

    def test_B3_a_choice_that_is_refused_while_the_box_goes(self):
        self.choosing_takes_time, self.refusal = True, "the plan does not offer it"
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        self.face.lists[-1][2]("astra", "medium")
        self.face.text("Formu doldur")
        self.chosen()
        self.face.leaves()
        self.assertEqual((self.runs, self.face.line), ([], telling.Line(self.refusal, False)))

    def test_B3_of_two_choices_the_later_one_counts(self):
        self.choosing_takes_time, self.refusal = True, "the plan does not offer it"
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        choose = self.face.lists[-1][2]
        choose("sol", "medium")
        first = self.chosen
        choose("sol", "low")
        first()
        self.refusal = None
        self.chosen()
        self.assertEqual((self.face.said, len(self.face.lists)), ([], 1))
        self.face.text("Formu doldur")
        self.face.leaves()
        self.assertEqual(self.runs[0].brain, ("sol", "low"))

    def test_B3_his_key_while_the_choice_is_asked(self):
        self.choosing_takes_time = True
        self.talk = self.talker(self.brains)
        self.talk.pressed()
        self.face.lists[-1][2]("astra", "medium")
        self.face.text("Formu doldur")
        self.face.leaves()
        self.talk.pressed()
        self.chosen()
        self.assertEqual(self.runs, [])
        self.assertLine("stopped")

    def test_ZB11_nobody_knows_the_brains(self):
        self.brains.known = lambda then: then({"known": False, "models": [], "chosen": {"model": "terra", "effort": "low"}})
        self.talk = self.talker(self.brains)
        self.assertIsNone(self.working().brain)
        self.assertEqual(self.face.lists, [])


class AQuestion(Bench):
    def test_ZB3_yes(self):
        run = self.asked()
        self.assertEqual((self.face.front, self.face.sign, self.face.asked.text), ("question", False, "Yarın geliyorum."))
        self.face.yes()
        self.face.no(13.0)
        self.assertEqual(run.answers, [])
        self.face.leaves()
        self.assertEqual((run.answers, self.face.sign), ([(True, 1)], True))

    def test_ZB3_yes_and_the_window_stays(self):
        run = self.asked()
        self.face.yes()
        self.face.leaves(False)
        self.assertEqual((run.answers, run.stops), ([], 1))
        self.end(run, "stopped")
        self.assertLine("yes_unused")

    def test_ZB3_no_escape_and_closing_go_out_at_once(self):
        for how in (lambda: self.face.no(), lambda: self.face.input("key", "escape", True, 9.0), lambda: self.face.input("closed")):
            self.setUp()
            run = self.asked()
            how()
            self.assertEqual(run.answers, [(False, 1)])
            self.end(run, "no", "no")
            self.assertEqual(self.face.line.text, "Yapmadım.")

    def test_ZB3_the_key(self):
        run = self.asked()
        self.talk.pressed()
        self.assertEqual((run.answers, run.stops, len(self.face.waits)), ([], 1, 1))
        self.face.yes()
        self.asked(2)
        self.assertEqual((run.answers, self.face.waits[1:]), ([], []))
        self.assertIsNot(self.face.sign, False)

    def test_ZB3_silence(self):
        run = self.asked()
        run.say("answer", n=7, answer="yes", seconds=1)
        self.assertEqual(self.face.waits, [])
        run.say("answer", n=1, answer="silence", seconds=120)
        self.face.leaves()
        self.end(run, "no", "silence")
        self.assertEqual((run.answers, self.face.line.text), ([], "Cevap gelmedi, yapmadım."))

    def test_ZB4_not_taken(self):
        run = self.asked()
        self.face.yes()
        self.face.leaves()
        run.reply(False)
        self.clock.pass_(10)
        self.assertEqual((run.stops, run.answers), (0, [(True, 1)]))

    def test_ZB4_nobody_knows_then_the_run_does(self):
        run = self.asked()
        self.face.yes()
        self.face.leaves()
        run.reply(None)
        self.clock.pass_(1)
        run.say("answer", n=1, answer="yes", seconds=3)
        self.clock.pass_(10)
        self.assertEqual((run.stops, self.face.sign), (0, True))

    def test_ZB4_nobody_knows(self):
        run = self.asked()
        self.face.yes()
        self.face.leaves()
        run.reply(None)
        self.clock.pass_(2)
        self.assertEqual((run.stops, run.answers), (1, [(True, 1)]))
        self.end(run, "stopped")
        self.assertLine("not_known")

    def test_ZB4_the_end_comes_while_it_stands(self):
        run = self.asked()
        self.end(run, "error", "brain")
        self.assertEqual((len(self.face.waits), self.face.line.text), (1, "Beyne ulaşamadım."))

    def test_ZB4_the_next_question_while_the_first_one_goes(self):
        run = self.asked()
        self.face.yes()
        first = self.face.waits.pop()
        self.asked(2)
        first(True)
        self.assertEqual(run.answers, [])
        self.face.yes()
        self.face.leaves()
        self.assertEqual(run.answers, [(True, 2)])

    def test_A7_the_question_loses_the_keyboard_with_yes_chosen(self):
        run = self.asked()
        self.face.input("key", "tab", True, 11.0, False)
        self.face.input("key", "tab", False, 11.1, False)
        self.face.input("lost")
        self.assertEqual(self.face.stood, "no")
        self.face.input("shown", 20.0, False, False)
        self.face.input("key", "return", True, 21.0, False)
        self.assertEqual(run.answers, [(False, 1)])

    def test_the_buttons_show_where_the_keyboard_is(self):
        self.asked()
        self.face.input("key", "tab", True, 11.0)
        self.assertEqual(self.face.stood, "yes")

    def test_ZB8(self):
        run = self.asked()
        run.say("clear", box=[0, 0, 700, 340])
        self.assertEqual((self.face.clears, self.face.front), ([[0, 0, 700, 340]], "question"))
        run.say("clear", box=None)
        self.assertEqual(self.face.clears[-1], None)
        run.say("clear", box=[0, 0, 700, 340])
        self.end(run)
        self.assertEqual(self.face.clears[-1], None)


class TheEnd(Bench):
    def check_over(self, run, text):
        self.assertEqual((self.face.line.text, self.face.sign), (text, False))
        self.clock.pass_(12)
        run.exit()
        self.assertTrue(self.free and self.talk.at_rest)

    def test_ZB6_no_end(self):
        run = self.working()
        run.say("begin")
        run.exit()
        self.assertEqual(self.face.line, telling.ending(None))
        self.clock.pass_(12)
        self.assertTrue(self.free)

    def test_ZB6_an_end_and_its_exit_later(self):
        run = self.working()
        self.end(run, message="Açtım", carried=1)
        self.face.closing = lambda line: self.fail("a second line")
        self.clock.pass_(7)
        self.assertFalse(self.free)     # its process still closes the desktop
        run.exit()
        self.assertTrue(self.free)

    def test_B3_two_ends_the_first_counts(self):
        run = self.working()
        self.end(run, message="Açtım", carried=1)
        self.face.closing = lambda line: self.fail("a second line")
        self.end(run, "error", "desktop")
        run.exit()
        self.clock.pass_(6)
        self.assertTrue(self.free)

    def test_ZB6_frozen_and_his_own_stop(self):
        run = self.working()
        self.end(run, "frozen", "frozen")
        self.check_over(run, telling.ending(None).text)
        self.setUp()
        run = self.working()
        self.talk.pressed()
        run.exit()
        self.assertLine("stopped")
        self.assertFalse(self.face.sign)


class HisVoice(Bench):
    def setUp(self):
        super().setUp()
        self.talk.pressed()

    def speak(self):
        self.face.speak(True)
        self.face.speak(False)
        return self.calls[-1][1], self.then

    def test_ZB9_words(self):
        self.face.speak(True)
        self.level(0.4)
        self.face.speak(False)
        self.then(Heard(1, "Formu doldur"))
        self.assertEqual((self.face.said, self.face.levels, self.face.front, self.runs), ([("add", "Formu doldur")], [0.4], "box", []))

    def test_ZB9_none(self):
        id, then = self.speak()
        then(Heard(id, "", NOTHING))
        id, then = self.speak()
        then(Heard(id, "", CANNOT))
        self.assertEqual(self.face.said, [("say", "Bir şey duymadım."), ("say", "Şu an dinleyemiyorum, yazabilirsiniz.")])

    def test_ZB9_the_box_loses_the_keyboard(self):
        self.face.speak(True)
        self.face.speak(None)
        self.assertEqual(self.calls, [("begin", 1), ("cancel",)])

    def test_ZB9_enter_while_words_are_on_their_way(self):
        id, then = self.speak()
        self.face.text("Formu")
        self.face.leaves()
        then(Heard(id, "doldur"))
        self.assertEqual((self.face.said, self.runs[0].sentence, self.calls[-1]), ([], "Formu", ("cancel",)))

    def test_ZB9_the_words_of_box_1_in_box_2(self):
        id, then = self.speak()
        self.talk.pressed()
        self.talk.pressed()
        then(Heard(id, "Formu doldur"))
        self.assertEqual((self.face.boxes, self.face.said), (2, []))

    def test_ZB9_two_recordings(self):
        id, then = self.speak()
        id2, then2 = self.speak()
        then2(Heard(id2, "ikinci"))
        then(Heard(id, "birinci"))
        self.assertEqual(self.face.said, [("add", "ikinci")])

    def test_ZB9_words_that_take_long(self):
        id, then = self.speak()
        self.clock.pass_(5)
        then(Heard(id, "Formu doldur"))
        self.assertEqual(self.face.said, [("say", "Sözlerinizi yazıya döküyorum."), ("add", "Formu doldur")])

    def test_ZB9_the_key_held_for_60_s(self):
        self.face.speak(True)
        self.full()
        self.assertEqual((self.calls[-1], self.face.said), (("end", 1), [("say", "Sözlerinizi yazıya döküyorum.")]))
        self.then(Heard(1, "Formu doldur"))
        self.face.speak(False)      # now he lets go
        self.clock.pass_(5)
        self.assertEqual((self.calls, self.face.said[1:]), ([("begin", 1), ("end", 1)], [("add", "Formu doldur")]))


if __name__ == "__main__":
    unittest.main()
