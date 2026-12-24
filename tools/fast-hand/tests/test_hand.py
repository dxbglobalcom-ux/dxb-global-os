from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fakes import Operator, Clipboard
from harness import NoDesktop, Isolated
with NoDesktop():
    from hand import Hand
    from lines import parse, BadLine
from harness import K, PASTE

LEFT = [("button", "left", True), ("button", "left", False)]
RIGHT = [("button", "right", True), ("button", "right", False)]
POINT = [("move", 200, 100)]
ABC = K(97)+K(98)+K(99)
# Audit A4: the pointer is put on its place again before the button goes down.
DRAG = [("move", 20, 20), ("move", 20, 20), ("button", "left", True), ("move", 1000, 600)]

# Literal cases from the key table. The first spelling is not necessarily the canonical one.
KEYS = [
    ("ctrl", 0xFFE3, "ctrl control ctl"), ("rightctrl", 0xFFE4, "rightctrl rightcontrol"),
    ("shift", 0xFFE1, "shift"), ("rightshift", 0xFFE2, "rightshift"),
    ("alt", 0xFFE9, "alt option opt"), ("rightalt", 0xFFEA, "rightalt rightoption"),
    ("super", 0xFFEB, "win cmd super meta command"), ("rightsuper", 0xFFEC, "rightwin rightcmd"),
    ("return", 0xFF0D, "return enter ret"), ("backspace", 0xFF08, "backspace bksp"),
    ("forwarddelete", 0xFFFF, "delete del forwarddelete"), ("escape", 0xFF1B, "escape esc"),
    ("tab", 0xFF09, "tab"), ("space", 0x20, "space spacebar"), ("insert", 0xFF63, "insert"),
    ("home", 0xFF50, "home"), ("end", 0xFF57, "end"), ("pageup", 0xFF55, "pageup pgup page_up"),
    ("pagedown", 0xFF56, "pagedown pgdn page_down"), ("left", 0xFF51, "left arrowleft"),
    ("up", 0xFF52, "up arrowup"), ("right", 0xFF53, "right arrowright"),
    ("down", 0xFF54, "down arrowdown"),
    ("f1", 0xFFBE, "f1"), ("f2", 0xFFBF, "f2"), ("f3", 0xFFC0, "f3"), ("f4", 0xFFC1, "f4"),
    ("f5", 0xFFC2, "f5"), ("f6", 0xFFC3, "f6"), ("f7", 0xFFC4, "f7"), ("f8", 0xFFC5, "f8"),
    ("f9", 0xFFC6, "f9"), ("f10", 0xFFC7, "f10"), ("f11", 0xFFC8, "f11"), ("f12", 0xFFC9, "f12"),
    ("capslock", 0xFFE5, "capslock"), ("help", 0xFF6A, "help"), ("mute", 0x1008FF12, "mute"),
    ("volumedown", 0x1008FF11, "volumedown"), ("volumeup", 0x1008FF13, "volumeup"),
    ("-", 45, "- minus"), ("=", 61, "= equal equals"), (",", 44, ", comma"), (".", 46, ". period"),
    ("/", 47, "/ slash"), ("\\", 92, "\\ backslash"), (";", 59, "; semicolon"),
    ("'", 39, "' quote"), ("`", 96, "` backtick grave"), ("+", 43, "+ plus"),
    ("!", 33, "!"), ('"', 34, '"'), ("#", 35, "#"), ("$", 36, "$"), ("%", 37, "%"),
    ("&", 38, "&"), ("(", 40, "("), (")", 41, ")"), ("*", 42, "*"), (":", 58, ":"),
    ("<", 60, "<"), (">", 62, ">"), ("?", 63, "?"), ("@", 64, "@"), ("[", 91, "["),
    ("]", 93, "]"), ("^", 94, "^"), ("_", 95, "_"), ("{", 123, "{"), ("|", 124, "|"),
    ("}", 125, "}"), ("~", 126, "~"),
    ("0", 48, "0"), ("1", 49, "1"), ("2", 50, "2"), ("3", 51, "3"), ("4", 52, "4"),
    ("5", 53, "5"), ("6", 54, "6"), ("7", 55, "7"), ("8", 56, "8"), ("9", 57, "9"),
    ("a", 97, "a A"), ("b", 98, "b B"), ("c", 99, "c C"), ("d", 100, "d D"), ("e", 101, "e E"),
    ("f", 102, "f F"), ("g", 103, "g G"), ("h", 104, "h H"), ("i", 105, "i I"), ("j", 106, "j J"),
    ("k", 107, "k K"), ("l", 108, "l L"), ("m", 109, "m M"), ("n", 110, "n N"), ("o", 111, "o O"),
    ("p", 112, "p P"), ("q", 113, "q Q"), ("r", 114, "r R"), ("s", 115, "s S"), ("t", 116, "t T"),
    ("u", 117, "u U"), ("v", 118, "v V"), ("w", 119, "w W"), ("x", 120, "x X"),
    ("y", 121, "y Y"), ("z", 122, "z Z")]


class HandTests(Isolated):
    def setUp(self):
        super().setUp()
        self.op = Operator()
        self.calls = self.op.calls
        self.clip = Clipboard(self.op)
        self.hand = Hand(self.op, self.clip, (3440, 1440), sleep=lambda _: None)

    def carry(self, *lines, size=(1720, 720)):
        for line in lines:
            self.assertIs(self.hand.carry(parse(line), size), True, line)

    def test_H1_move(self):
        self.carry("move 0 0", "move 1719 719", "move 860 360")
        self.assertEqual(self.calls, [("move", 0, 0), ("move", 3438, 1438), ("move", 1720, 720)])

    def test_H2_other_sizes(self):
        self.carry("move 10 10", size=(3440, 1440))
        self.carry("move 999 0", size=(1000, 1000))
        self.assertEqual(self.calls, [("move", 10, 10), ("move", 3437, 0)])

    def test_H3_click(self):
        self.carry("click 100 50")
        self.assertEqual(self.calls, POINT+LEFT)

    def test_H4_multiple_clicks(self):
        self.carry("click 100 50 right x3", "rightclick 100 50", "double 100 50", "Click 100,50")
        self.assertEqual(self.calls, POINT+RIGHT*3+POINT+RIGHT+POINT+LEFT*2+POINT+LEFT)

    def test_H5_drag(self):
        self.carry("drag 10 10 110 60")
        self.assertEqual(self.calls[:2], [("move", 20, 20), ("button", "left", True)])
        self.assertEqual(self.calls[-2:], [("move", 220, 120), ("button", "left", False)])
        # 8.3 counts the end as the last of at least five moves.
        moves = self.calls[2:-1]
        self.assertGreaterEqual(len(moves), 5)
        last = 20
        for verb, x, y in moves:
            self.assertEqual(verb, "move")
            self.assertGreaterEqual(x, last)
            self.assertLessEqual(abs(x-2*y+20), 1)
            last = x

    def test_H6_wheel(self):
        self.carry("scroll 100 50 0 360", "scroll 100 50 -120 0", "scroll 100 50 0 -20")
        # Audit A6: notch by notch, a stop is looked for before each.
        self.assertEqual(self.calls, POINT+[("scroll", "down", 1)]*3+POINT+[("scroll", "left", 1)]+
                         POINT+[("scroll", "up", 1)])

    def test_H6_axes_half_up_and_cap(self):
        self.carry("scroll 100 50 180 -300", "scroll 100 50 1 20000", "scroll 100 50 0 0")
        self.assertEqual(self.calls, POINT+[("scroll", "up", 1)]*3+[("scroll", "right", 1)]*2+
                         POINT+[("scroll", "down", 1)]*100+[("scroll", "right", 1)]+POINT)

    def test_H7_ascii(self):
        self.carry('type "Ab 1"')
        self.assertEqual(self.calls, K(0x41)+K(0x62)+K(0x20)+K(0x31))

    def test_H8_return_tab(self):
        self.carry(r'type "a\nb\tc"')
        self.assertEqual(self.calls, K(0x61)+K(0xFF0D)+K(0x62)+K(0xFF09)+K(0x63))

    def test_H9_paste(self):
        self.carry('type "Bugün hava"')
        self.assertEqual(self.calls, [("save",), ("put_text", "Bugün hava")]+PASTE+[("restore", self.clip.saved)])

    def test_H10_single_restore(self):
        self.carry(r'type "çay\nsüt"')
        self.assertEqual(self.calls, [("save",), ("put_text", "çay")]+PASTE+K(0xFF0D)+
                         [("put_text", "süt")]+PASTE+[("restore", self.clip.saved)])

    def test_H11_paste_101(self):
        self.carry('type "'+'a'*101+'"')
        self.assertEqual(self.calls, [("save",), ("put_text", "a"*101)]+PASTE+[("restore", self.clip.saved)])

    def test_H11_type_100(self):
        self.carry('type "'+'a'*100+'"')
        self.assertEqual(self.calls, K(97)*100)

    def test_H12_failed_paste(self):
        def fail(call):
            if call == ("_ks", 0x76, True):
                raise OSError("paste failed")
        self.op.after = fail
        with self.assertRaisesRegex(OSError, "paste failed"):
            self.carry('type "Bugün hava"')
        self.assertEqual(self.calls[:4], [("save",), ("put_text", "Bugün hava"),
                                          ("_ks", 0xFFE3, True), ("_ks", 0x76, True)])
        self.assertEqual([c for c in self.calls if c[0] == "restore"], [("restore", self.clip.saved)])

    def test_H13_delete_is_forward(self):  # decision T1 of the trial; it was Backspace before
        self.carry("press delete")
        self.assertEqual(self.calls, K(0xFFFF))

    def test_H14_del_is_forward(self):
        self.carry("press del")
        self.assertEqual(self.calls, K(0xFFFF))

    def test_H15_ctrl_plus(self):
        self.carry("press ctrl++")
        self.assertEqual(self.calls, [("_ks", 0xFFE3, True)]+K(0x2B)+[("_ks", 0xFFE3, False)])

    def test_H16_combination(self):
        self.carry("press ctrl+shift+T")
        self.assertEqual(self.calls, [("_ks", 0xFFE3, True), ("_ks", 0xFFE1, True)]+K(0x74)+
                         [("_ks", 0xFFE1, False), ("_ks", 0xFFE3, False)])

    def test_H17_all_spellings(self):
        for canonical, sym, forms in KEYS:
            for form in forms.split():
                with self.subTest(key=form):
                    self.calls.clear()
                    step = parse("press "+form)
                    self.assertEqual(step.keys, (canonical,))
                    self.assertIs(self.hand.carry(step, (1720, 720)), True)
                    self.assertEqual(self.calls, K(sym))

    def test_H18_no_duplicate_shift(self):
        self.carry("hold shift", "press a", "press shift+b", "release shift")
        self.assertEqual(self.calls, [("_ks", 0xFFE1, True)]+K(97)+K(98)+[("_ks", 0xFFE1, False)])

    def test_H19_reverse_order(self):
        self.carry("hold ctrl", "hold shift")
        self.assertCountEqual(self.hand.held, ["ctrl", "shift"])
        self.assertCountEqual(self.hand.release_all(), ["shift", "ctrl"])
        self.assertEqual(self.calls, [("_ks", 0xFFE3, True)]+K(0xFFE1)+[("_ks", 0xFFE3, False)])
        self.assertEqual(self.hand.held, [])

    def test_H20_cancel_drag(self):
        self.carry("move 10 10", "hold mouse left", "move 500 300")
        self.assertEqual(self.hand.release_all(), ["mouse_left"])
        self.assertEqual(self.calls, DRAG+K(0xFF1B)+[("move", 20, 20), ("button", "left", False)])  # audit A6
        self.assertEqual(self.hand.held, [])

    def test_H21_drop_here(self):
        self.carry("move 10 10", "hold mouse left", "move 500 300", "release mouse")
        self.assertEqual(self.calls, DRAG+[("button", "left", False)])
        self.assertEqual(self.hand.held, [])

    def test_H22_nothing_held(self):
        self.carry("release shift")
        self.assertEqual(self.hand.release_all(), [])
        self.assertEqual(self.calls, [])

    def test_H23_cancel_before_fourth(self):
        permit = iter([True, True, True])
        self.assertIs(self.hand.carry(parse('type "abcdef"'), (1720, 720), lambda: next(permit, False)), False)
        self.assertEqual(self.calls, ABC)

    def test_H23_cancel_paste_return_and_tab(self):
        # Audit A3, A6: a paste asks before the clipboard, before ctrl and before v; then the Return asks.
        for line, allowed, expected in [(r'type "çay\nsüt"', [True] * 4,
                                        [("save",), ("put_text", "çay")]+PASTE+K(0xFF0D)+[("restore", self.clip.saved)]),
                                       (r'type "a\nb"', [True], K(97)), (r'type "a\tb"', [True], K(97))]:
            with self.subTest(line=line):
                self.calls.clear()
                permits = iter(allowed)
                self.assertIs(self.hand.carry(parse(line), (1720, 720), lambda: next(permits, False)), False)
                self.assertEqual(self.calls, expected)

    def test_H24_bad_lines(self):
        for line in ["fly 1 2", "click 5", "press foo", "press #3", 'type ""', "hold a", "press fn+a",
                     "", "click 10 10 blue", "click #3", "hold return", "hold forwarddelete"]:
            with self.subTest(line=line):
                with self.assertRaises(BadLine) as raised:
                    parse(line)
                self.assertTrue(str(raised.exception).strip())

    def test_H25_quoted_text(self):
        self.assertEqual(parse(r'type "a \"b\" \\ c"').text, r'a "b" \ c')
        alias = parse("write 'x'")
        self.assertEqual((alias.verb, alias.text, alias.raw), ("type", "x", "write 'x'"))

    def test_aliases_rounding_and_unknown_escape(self):
        for verb in ["doubleclick", "double_click", "dblclick"]:
            step = parse(verb+" 10.6,20")
            self.assertEqual((step.verb, step.x, step.y, step.button, step.count), ("click", 11, 20, "left", 2))
        for verb in ["key", "hotkey", "keypress"]:
            step = parse(verb+" Ctl+a")
            self.assertEqual((step.verb, step.keys), ("press", ("ctrl", "a")))
        self.assertEqual(parse(r'tYpE: "a\qb"').text, r"a\qb")
        self.assertEqual(parse("finish Bitti").verb, "done")
        self.assertEqual(parse("sleep 300").ms, 300)
        self.assertEqual(parse("right_click 1 2").button, "right")
        for verb in ["mouse_move", "hover"]:
            self.assertEqual(parse(verb+" 1 2").verb, "move")
