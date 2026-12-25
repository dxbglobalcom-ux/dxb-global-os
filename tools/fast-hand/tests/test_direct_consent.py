"""ZB5: what counts as his yes."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from consent import Consent


def press(consent, name, at, up=0.05):
    """A key down and up again; what it gave."""
    given = consent.key(name, True, at)
    consent.key(name, False, at + up)
    return given


def click(consent, at, on="yes", up=0.08):
    return consent.button(True, at, on), consent.button(False, at + up, on)


class AYes(unittest.TestCase):
    def setUp(self):
        self.consent = Consent(10.0)

    def test_ZB5_enter_held_from_before(self):
        for n in range(18):
            self.assertIsNone(self.consent.key("return", True, 9.8 + 0.1 * n))
        self.assertIsNone(self.consent.key("return", False, 11.6))

    def test_ZB5_button_down_before_and_up_on_yes(self):
        self.assertEqual((self.consent.button(True, 9.9, "yes"), self.consent.button(False, 10.7, "yes")), (None, None))

    def test_ZB5_the_second_half_of_a_double_click(self):
        self.assertEqual(click(self.consent, 10.3) + click(self.consent, 10.6), (None,) * 4)

    def test_ZB5_enter_too_early(self):
        self.assertIsNone(press(self.consent, "return", 10.2))

    def test_ZB5_tab_and_enter(self):
        self.assertIsNone(press(self.consent, "tab", 10.8))
        self.assertIs(press(self.consent, "return", 11.0), True)

    def test_ZB5_enter_alone_is_a_no(self):
        self.assertIs(press(self.consent, "return", 11.0), False)

    def test_ZB5_a_click_on_yes(self):
        self.assertEqual(click(self.consent, 11.0), (None, True))

    def test_ZB5_escape_at_once(self):
        self.assertIs(self.consent.key("escape", True, 10.1), False)

    def test_ZB5_no_yes_before_the_end_was_in_view(self):
        consent = Consent(10.0, long=True)
        self.assertEqual(click(consent, 11.0), (None, None))
        press(consent, "tab", 11.6)
        self.assertIsNone(press(consent, "return", 11.8))
        consent.button(True, 12.0, "yes")
        consent.end_seen()
        self.assertIsNone(consent.button(False, 12.1, "yes"))
        self.assertEqual(click(consent, 13.0), (None, True))

    def test_ZB5_he_is_typing(self):
        for n in range(7):
            self.assertIsNone(press(self.consent, "hemenol"[n], 9.9 + 0.15 * n))
        self.assertIsNone(press(self.consent, "tab", 11.0))
        self.assertIsNone(press(self.consent, "return", 11.1))
        self.assertEqual(self.consent.on, "no")

    def test_what_began_elsewhere_or_is_held_with_another_key_is_dead(self):
        press(self.consent, "tab", 11.0)
        self.assertIsNone(self.consent.key("return", True, 12.0, repeat=True))      # went down in another window
        self.consent.key("return", False, 12.1)
        self.consent.key("control", True, 13.0)
        self.assertIsNone(press(self.consent, "return", 14.0))
        self.consent.key("control", False, 14.2)
        self.assertIs(press(self.consent, "return", 15.0), True)

    def test_pressed_on_one_button_and_let_go_on_the_other(self):
        self.consent.button(True, 11.0, "no")
        self.assertIsNone(self.consent.button(False, 11.2, "yes"))

    def test_a_question_that_hears_him_before_it_stands(self):
        consent = Consent()
        press(consent, "return", 9.9, up=0.2)
        consent.shown(10.0)
        self.assertEqual(click(consent, 10.55), (None, None))
        self.assertEqual(click(consent, 11.2), (None, True))

    # --- A7 of the audit
    def test_A7_a_key_that_is_down_when_the_question_comes(self):
        consent = Consent()
        consent.shown(10.0, False, True)        # ctrl, say: it went down elsewhere and sends no repeat
        self.assertEqual(press(consent, "tab", 11.0), None)
        self.assertEqual((press(consent, "return", 12.0), click(consent, 13.0)), (None, (None, None)))
        consent.all_up(14.0)
        self.assertEqual(click(consent, 14.3), (None, None))        # it follows a dead one at once
        self.assertEqual(click(consent, 15.0), (None, True))

    def test_A7_escape_is_a_no_also_with_a_key_down(self):
        consent = Consent()
        consent.shown(10.0, False, True)
        self.assertIs(consent.key("escape", True, 10.1), False)

    def test_A7_a_question_that_loses_the_keyboard_forgets_the_chosen_button(self):
        press(self.consent, "tab", 11.0)
        self.assertEqual(self.consent.on, "yes")
        self.assertIsNone(self.consent.lost())
        self.assertEqual(self.consent.on, "no")
        self.consent.shown(20.0)
        self.assertIsNone(press(self.consent, "return", 20.3))      # it has just come back
        self.assertIs(press(self.consent, "return", 21.0), False)

    def test_A7_a_question_that_loses_the_keyboard_forgets_the_mouse(self):
        self.consent.button(True, 11.0, "yes")
        self.consent.lost()
        self.consent.shown(11.1)
        self.assertIsNone(self.consent.button(False, 11.2, "yes"))
        self.assertIsNone(self.consent.button(False, 12.0, "yes"))

    def test_A7_without_the_keyboard_nothing_is_a_yes(self):
        self.consent.lost()
        self.assertEqual(click(self.consent, 12.0), (None, None))

    def test_A7_what_was_out_of_view_stays_so(self):
        consent = Consent(10.0, long=True)
        consent.lost()
        consent.shown(20.0, True)
        self.assertEqual(click(consent, 21.0), (None, None))


if __name__ == "__main__":
    unittest.main()
