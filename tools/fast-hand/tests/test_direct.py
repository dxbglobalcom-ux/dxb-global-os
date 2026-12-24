"""ZA1 to ZA6 of DIRECT.md: where the run may write, and the way through a form, on a drawn page. ZA7 to ZA31 stand in
`test_direct_guard.py`, `test_direct_keys.py` and `test_direct_run.py`, what needs the command line in `test_direct_cli.py`."""
import json
from pathlib import Path
import sys
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from direct_bench import CLICK, W1, W2, DirectRun, Field, Found, Place
from harness import records

VALUES = ["Ahmet", "Yilmaz", "12.03.1985", "U1234", "Turkiye", "a@example.com", "+90 532", "Istanbul", "Berlin", "15.01.2027",
          "22.01.2027", "2"]
COLUMN_2 = 1500


def form(values, first=CLICK):
    lines = [first]
    for value in values:
        lines += [f"type {json.dumps(value, ensure_ascii=False)}", "press tab"]
    return lines[:-1]


class Place_(DirectRun):
    def test_ZA1_no_letter_goes_where_he_left_the_keyboard(self):
        self.page.focus = 0
        self.go(["press pagedown", 'type "Berlin"'], then=[['type "Berlin"']])
        about = self.asked("elsewhere")
        self.assertEqual((about["program"], about["text"]), ("Google Chrome", "Berlin"))
        self.assertIn("The keyboard was not where this line belongs: nothing was typed.", self.texts_told()[1])
        self.say(False)
        self.over("no", "no")
        self.assertEqual(self.lines(), ["carried", "keyboard"])
        self.assertEqual(self.letters(), "")

    def seat(self, *lines, refused=False):
        self.go(*([line] for line in lines), ['type "ab"'])
        self.until(lambda: "resumed" in {e["ev"] for e in records(self.path)} or self.future.done(), label="the end")
        self.assertEqual(self.lines()[-1], "keyboard" if refused else "carried", self.lines())
        self.assertEqual(self.letters().endswith("ab"), not refused)

    def opens(self, field, name="Google Chrome"):
        """`open` brings up another window, in which this has the keyboard."""
        self.with_client(search=lambda: Found((name,), True))
        self.keyboard.told, self.page.focus = field, 0
        def on_key(key):
            if key == "super":
                self.eye.set(overview=True)
            elif key == "return":
                self.eye.set(overview=False, holder="w9", place="w9", front="chrome 9", windows=(W2, Place("w9", W1.size, W1.at)))
        self.page.on_key = on_key

    def test_ZA2_a_click_gives_the_seat(self):
        self.seat(CLICK)

    def test_ZA2_open_and_an_empty_field(self):
        self.opens(Field("f", "text", "", ""))
        self.seat('open "Chrome"')

    def test_ZA2_open_and_his_old_note(self):
        self.opens(Field("f", "text", "", "eski notum"))
        self.seat('open "Chrome"', refused=True)

    def test_ZA2_open_and_a_program_that_tells_nothing(self):
        self.opens(None)
        self.seat('open "Chrome"', refused=True)

    def test_ZA2_open_and_a_new_tab(self):
        self.opens(None)
        opened = self.page.on_key
        self.page.on_key = lambda key: self.eye.set(title="New Tab - Google Chrome") if key == "t" else opened(key)
        self.seat('open "Chrome"', "press ctrl+t")

    def test_ZA2_a_dialog_of_the_runs_own(self):
        self.page.on_key = lambda key: key == "n" and self.eye.set(holder="d1")
        self.eye.current.windows      # the dialog lies on the page
        self.eye.set(program="org.gnome.Nautilus")
        self.go([CLICK, "press ctrl+shift+n"], ['type "ab"'])
        self.over()
        self.assertEqual(self.lines(), ["carried"] * 3)

    def test_ZA2_a_window_that_came_by_itself(self):
        self.on_click_later(0.4, lambda: self.eye.set(front="code", place="w2", holder="w2", program="code"))
        self.go([CLICK], ["wait 700"], ['type "ab"'], direct=False)
        self.until(lambda: "keyboard" in self.lines(), label="the refusal")
        self.assertEqual(self.letters(), "")

    def on_click_later(self, seconds, action):
        self.page.on_click = lambda n: threading.Timer(seconds, action).start()

    def test_ZA2_his_own_touch_takes_it(self):
        self.page.on_click = lambda n: setattr(self.keyboard, "his", time.monotonic() + 0.3)
        self.go([CLICK, "wait 400", 'type "ab"'], direct=False)
        self.until(lambda: "keyboard" in self.lines(), label="the refusal")
        self.assertEqual(self.letters(), "")


class Form(DirectRun):
    def test_ZA3_the_whole_form(self):
        values = VALUES[:4] + ["Türkiye"] + VALUES[5:]
        judged = []
        self.go(form(values), ['done "Bitti"'])
        self.note_what_waits(judged)
        end = self.over()
        self.assertEqual(self.lines(), ["carried"] * 24 + ["acknowledged"])
        self.assertEqual(self.page.texts, values)
        self.assertEqual((end["typed"], end["seen"], end["unseen"], end["questions"]), (12, 12, [], 0))
        self.assertEqual([line for line in judged if line in ("press tab", *map('type "{}"'.format, values[1:]))], [])

    def test_ZA4_the_field_moves_late(self):
        self.page.tab = "late"
        self.go([CLICK, 'type "Ahmet"', "press tab", 'type "a b"'], ['done "x"'])
        self.over()
        self.assertEqual(self.page.texts[:2], ["Ahmet", "a b"])

    def test_ZA4_the_field_keeps_the_keyboard(self):
        self.page.tab = "stays"
        self.go([CLICK, 'type "Ahmet"', "press tab", 'type "a b"'])
        self.over()
        self.assertEqual((self.page.texts[0], self.lines()[-1]), ("Ahmeta", "mark"))

    def test_ZA4_the_tab_lands_on_a_button(self):
        self.page.tab = "button"
        self.go([CLICK, 'type "Ahmet"', "press tab", 'type "a b"'])
        end = self.over()
        self.assertEqual((self.letters(), self.lines()[-1], end["cut"]), ("Ahmeta", "no_ink", 1))

    def told_at_the_end(self, spoil, twice=True, tail=()):
        def before(event):
            if event["type"] == "computer.commands" and event["data"]["cmds"][0]["line"].startswith("done"):
                spoil()
        self.peer.before_send = before
        self.go([*form(VALUES), *tail], ['done "Bitti"'], ['done "Bitti"'])
        end = self.over(timeout=25)
        self.assertEqual(self.lines().count("not_seen"), 1 if twice else 0)
        self.assertEqual((end["typed"], end["seen"]), (12, 11))
        return end["unseen"]

    def change(self, n, text):
        self.page.texts[n] = text
        self.page.draw()

    def test_ZA5_a_value_is_missing(self):
        self.assertEqual(self.told_at_the_end(lambda: self.change(4, "")), ["Turkiye"])

    def test_ZA5_a_value_stands_twice(self):
        self.assertEqual(self.told_at_the_end(lambda: self.change(1, "YilmazYilmaz")), ["Yilmaz"])

    def test_ZA5_the_last_tab_went_round(self):
        self.page.on_key = lambda key: key == "tab" and self.page.focus == 0 and self.page.texts.__setitem__(0, "")
        self.page.on_click = lambda n: None
        self.assertEqual(self.told_at_the_end(lambda: None, tail=("press tab", 'type "Ali Veli"')), ["Ahmet"])

    def test_ZA5_a_value_that_cannot_be_read(self):
        self.page.unread = lambda box: box[0] < COLUMN_2 < box[2] and box[1] < 250
        self.assertEqual(self.told_at_the_end(lambda: None, twice=False), ["Yilmaz"])

    def test_ZA6_another_way_through_the_fields(self):
        self.page.order = [0, 3, 6, 1, 4, 7, 2, 5, 8, 9, 10, 11]
        self.go(form(["Ahmet", "Bora", "Cem", "Deniz"]))
        self.over()
        self.assertEqual((self.lines()[-1], self.page.texts[1]), ("order", "D"))
