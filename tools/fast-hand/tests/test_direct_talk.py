"""ZB1 to ZB4, ZB6, ZB8, ZB9 and ZB11 of DIRECT.md: from the key to the closing line, with a made-up face, run, ear, owner and clock."""
import heapq
from pathlib import Path
from types import SimpleNamespace
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from hearing import CANNOT, NOTHING, Heard
from talk import Talk
import telling

SEND = dict.fromkeys(telling.ABOUT) | {"kind": "send", "act": "press", "program": "Chrome", "title": "Sohbet", "keys": ["return"],
                                       "text": "Yarın geliyorum.", "picture": "/x/q1.png"}
BRAINS = {"known": True, "models": [{"name": "terra", "levels": ["low"]}, {"name": "astra", "levels": ["low", "medium"]},
                                    {"name": "sol", "levels": ["low"]}], "chosen": {"model": "terra", "effort": "low"}}


class Clock:
    def __init__(self):
        self.t, self.due = 100.0, []

    def now(self):
        return self.t

    def later(self, seconds, call):
        heapq.heappush(self.due, (self.t + seconds, len(self.due) + self.t * 1e6, call))

    def pass_(self, seconds):
        until = self.t + seconds
        while self.due and self.due[0][0] <= until:
            self.t, _, call = heapq.heappop(self.due)
            call()
        self.t = until


class Face:
    """Notes what stands; `gone` waits until the test lets the window go."""

    def __init__(self):
        self.front, self.sign, self.line, self.clears, self.waits, self.said = None, False, None, [], [], []
        self.asked, self.stood, self.levels, self.lists = None, None, [], []

    def ask(self, on_text, on_speak, on_close):
        self.front, self.line, self.boxes = "box", None, getattr(self, "boxes", 0) + 1
        self.text, self.speak, self.shut = on_text, on_speak, on_close
        return SimpleNamespace(add=lambda words: self.said.append(("add", words)), say=lambda line: self.said.append(("say", line.text)),
                               level=self.levels.append, brains=lambda *what: self.lists.append(what))

    def question(self, asked, until, on_input):
        self.front, self.asked, self.until, self.input = "question", asked, until, on_input
        return SimpleNamespace(stand=lambda on: setattr(self, "stood", on))

    def gone(self, then):
        self.waits.append(then)

    def leaves(self, there=True):
        """The window has left the screen, or has not in time."""
        if there:
            self.front = None
        waits, self.waits = self.waits, []
        for then in waits:
            then(there)

    def working(self, on):
        self.sign = on

    def clear(self, box):
        self.clears.append(box)

    def closing(self, line):
        self.line = line

    # what he does with a question
    def shown(self, at=10.0):
        self.input("shown", at, False)

    def yes(self, at=12.0):
        self.input("button", True, at, "yes")
        self.input("button", False, at + 0.1, "yes")

    def no(self, at=12.0):
        self.input("button", True, at, "no")
        self.input("button", False, at + 0.1, "no")


class Bench(unittest.TestCase):
    def setUp(self):
        self.clock, self.face, self.runs, self.calls = Clock(), Face(), [], []
        self.free, self.holder, self.passes = True, None, True
        self.ear = SimpleNamespace(begin=self.begin, end=lambda id, then: self.calls.append(("end", id)) or setattr(self, "then", then),
                                   cancel=lambda: self.calls.append(("cancel",)))
        self.owner = SimpleNamespace(take=self.take, free=lambda: setattr(self, "free", True), who=lambda: self.holder,
                                     pass_on=lambda: self.calls.append(("pass on",)) or self.passes,
                                     stop=lambda home: self.calls.append(("stop", home)))
        self.brains = SimpleNamespace(known=lambda then: then(BRAINS), choose=self.choose)
        self.refusal = None
        self.talk = self.talker()

    def talker(self, brains=None):
        return Talk(self.face, self.start, self.ear, self.clock, self.owner, "tr", brains)

    def begin(self, id, on_level):
        self.calls.append(("begin", id))
        self.level = on_level

    def take(self):
        free, self.free = self.free, False
        return free

    def choose(self, model, level, then):
        self.calls.append(("choose", model, level))
        then(self.refusal)

    def start(self, sentence, brain, on_event, on_exit):
        run = SimpleNamespace(sentence=sentence, brain=brain, exit=on_exit, answers=[], stops=0,
                              say=lambda ev, **more: on_event({"ev": ev, **more}))
        run.answer = lambda approved, n, then: run.answers.append((approved, n)) or setattr(run, "reply", then)
        run.stop = lambda: setattr(run, "stops", run.stops + 1)
        self.runs.append(run)
        return run

    def working(self, sentence="Formu doldur"):
        self.talk.pressed()
        self.face.text(sentence)
        self.face.leaves()
        return self.runs[-1]

    def asked(self, n=1):
        run = self.runs[-1] if self.runs and n > 1 else self.working()
        run.say("question", n=n, about=SEND, line="press return", until=self.clock.now() + 120)
        self.face.shown()
        return run

    def end(self, run, outcome="done", code=None, **more):
        run.say("end", **{"outcome": outcome, "code": code, "message": "", "seconds": 3, "carried": 0, "cut": 0, "typed": 0, "seen": 0,
                          "unseen": [], "saved": [], **more})

    def assertLine(self, name):
        self.assertEqual(self.face.line, telling.line(name))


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
        self.assertTrue(self.talk.at_rest)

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
        self.assertEqual(self.face.said, [("say", "Dinlemeye hazırlanıyorum, yazabilirsiniz."), ("add", "Formu doldur")])


if __name__ == "__main__":
    unittest.main()
