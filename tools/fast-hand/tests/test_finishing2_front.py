"""Finishing pass 2: what is in front is one window (contract 7.1, the front window)."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Isolated, NoDesktop
with NoDesktop():
    from front import Claim, Front, Place

FILES, FILES_SHOWN = (890, 550), (940, 600)         # with its own shadow
EDITOR, EDITOR_SHOWN = (700, 520), (750, 570)
BROWSER = (1440, 1000)                              # its claim is never taken back, and the compositor does not show it
MENU = (268, 310)
SIZES = {"files": FILES, "files 2": FILES, "editor": EDITOR, "browser": BROWSER, "ask": (400, 200), "ask 2": (400, 200)}


def claim(name, program=None, dialog=False):
    return Claim(name=name, program=program or name, title=name, size=SIZES[name], dialog=dialog)


class OneWindow(Isolated):
    def setUp(self):
        super().setUp()
        self.front = Front()

    def now(self, *claims, shown, silent=()):
        """`shown`: the sizes of the compositor's windows, which are their names here too."""
        claims = [claim(name) if isinstance(name, str) else name for name in claims]
        found = self.front.of(claims, silent, None if shown is None else [Place(str(size), size) for size in shown])
        return found and found.name

    def test_S43_a_claim_that_is_not_shown_here_never_counts(self):
        both = [EDITOR_SHOWN, FILES_SHOWN]
        self.assertEqual(self.now("browser", "files", shown=both), "files")
        self.assertEqual(self.now("files", shown=both, silent=("browser",)), "files")   # the browser is busy: no news
        self.assertEqual(self.now("browser", "files", shown=both), "files")
        self.assertEqual(self.now("browser", shown=[]), "")
        self.assertEqual(self.now("browser", "editor", shown=[FILES_SHOWN, EDITOR_SHOWN]), "editor")

    def test_S44_two_claims_on_this_workspace(self):
        self.assertEqual(self.now("editor", "files", shown=[EDITOR_SHOWN, FILES_SHOWN]), "files", "the higher one")
        self.assertEqual(self.now("editor", "files", "files 2", shown=[EDITOR_SHOWN, FILES_SHOWN]), None)

    def test_S45_a_menu_and_a_dialog_belong_to_the_front(self):
        self.now("files", shown=[FILES_SHOWN])
        self.assertEqual(self.now("files", shown=[FILES_SHOWN, MENU]), "files")
        ask = claim("ask", program="files", dialog=True)
        self.assertEqual(self.now(ask, shown=[FILES_SHOWN, (450, 250)]), "files")
        self.assertEqual(self.now(claim("ask 2", program="editor", dialog=True), shown=[FILES_SHOWN, (450, 250)]), "ask 2")

    def test_S46_a_busy_program_stays_in_front_until_another_window_is_on_top(self):
        self.now("files", shown=[EDITOR_SHOWN, FILES_SHOWN])
        self.assertEqual(self.now(shown=[EDITOR_SHOWN, FILES_SHOWN], silent=("files",)), "files")
        self.assertEqual(self.now(shown=[FILES_SHOWN, EDITOR_SHOWN], silent=("files",)), "")
        self.now("files", shown=[EDITOR_SHOWN, FILES_SHOWN])
        self.assertEqual(self.now(shown=[EDITOR_SHOWN, FILES_SHOWN]), "", "it answered, and is not active")

    def test_S47_a_new_window_is_seen_as_soon_as_it_is_shown(self):
        self.now("browser", "files", shown=[FILES_SHOWN])
        self.assertEqual(self.now("browser", "files", "editor", shown=[FILES_SHOWN]), "files")
        self.assertEqual(self.now("browser", "files", "editor", shown=[FILES_SHOWN, EDITOR_SHOWN]), "editor")

    def test_S48_the_shell_does_not_answer(self):
        self.now("browser", shown=[])
        self.assertIsNone(self.now("browser", "files", shown=None))
