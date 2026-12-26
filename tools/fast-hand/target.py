"""What a key or a click would do at the place it goes to, as far as the tool can show it. Pure.

What cannot be shown is not taken for harmless: `None`, and the user is asked. Programs are told by the name the desktop knows
them by, never by a window's title.
"""
import re
from string import ascii_lowercase, digits

from asking import SHIFTS, risk_word, words_in
from legible import is_a_name
from seat import has_tabs, is_an_empty_tab

EDITOR, FILES, CALCULATOR, SETTINGS, CHROME = (
    "gnome-text-editor", "org.gnome.Nautilus", "gnome-calculator", "gnome-control-center", "Google Chrome")
BROWSERS = {CHROME, "Firefox", "firefox"}       # by the names accessibility tells and the X server
_TO_THE_BAR = [{"ctrl", "l"}, {"ctrl", "t"}, {"f6"}, {"alt", "d"}]     # keys that lead to a browser's address bar
_OFFICE = " — LibreOffice "         # in the title of its windows that hold a document
TERMINALS = {"ptyxis", "gnome-terminal", "gnome-terminal-server", "kgx"}
KNOWN = {EDITOR, FILES, CALCULATOR, SETTINGS}   # their shortcuts are known, and they ask before anything unsaved goes
BUTTONS = {"button", "push button", "toggle button", "check box", "radio button", "switch", "link", "menu item", "combo box"}
UNSURE = "unsure"
ADDRESS_BOX = "location_entry"      # as Files calls it
FILE_ROLES = {"table", "table cell", "list item"}

CTRL = {"ctrl", "rightctrl"}
_ALT = {"alt", "rightalt"}
ARROWS = {"left", "right", "up", "down"}
_PLAIN = ARROWS | {"tab", "escape", "home", "end", "pageup", "pagedown", "backspace", "super", "rightsuper",
                   "mute", "volumedown", "volumeup"}
_PLAIN_WITH_CTRL = ARROWS | set("acflntxyz") | {"tab", "home", "end"}
_SHAPES = set(ascii_lowercase + digits) - set("pswq")
_ON_THE_TEXT = [{"backspace"}, *({"ctrl", key} for key in "axyz")]     # they change, or mark for the next letter, what stands in a field
WITHOUT_A_SEAT = [{"super"}, {"alt", "tab"}, {"pageup"}, {"pagedown"}, {"home"}, {"end"}]


def plain(keys):
    """These keys together send, run or press nothing, wherever they land."""
    others = set(keys) - SHIFTS
    if others & CTRL:
        return others - CTRL <= _PLAIN_WITH_CTRL
    if others & _ALT:
        return others - _ALT == {"tab"}
    return others <= _PLAIN


def on_the_text(keys):
    """These keys change the text of whatever has the keyboard, or select all of it for the next letter to replace."""
    return {_plain_name(key) for key in keys} - {"shift"} in _ON_THE_TEXT


def shapes_a_document(keys):
    """ctrl with one letter or digit: a heading, bold letters, a list. It can be taken back; what prints, saves or closes is none."""
    signs = {_plain_name(key) for key in keys} - {"shift", "ctrl"}
    return bool(CTRL & set(keys)) and len(signs) == 1 and next(iter(signs)) in _SHAPES


def closes_the_window(keys):
    """These keys close the window in front, and it alone."""
    return {_plain_name(key) for key in keys} == {"alt", "f4"}


def opens_a_command_line(keys):
    """The desktop's own `Run a Command`."""
    return {_plain_name(key) for key in keys} == {"alt", "f2"}


def leads_to_the_bar(keys):
    """These keys put the keyboard into the address bar of a browser that has one (`has_an_address_bar`)."""
    return {_plain_name(key) for key in keys} in _TO_THE_BAR


def shows_an_empty_tab(look):
    """There the address bar has the keyboard, whoever has opened the tab and by what."""
    return has_an_address_bar(look) and is_an_empty_tab(look.title)


def is_a_browser(shown_name):
    """A program with this name shows a web address in a tab of its own."""
    return any(name in shown_name for name in ("Google Chrome", "Firefox"))


def has_an_address_bar(look):
    """The window in front is a browser's with tabs; a page in a window of its own has its name alone in the title."""
    return look.program in BROWSERS and has_tabs(look.title)


def is_a_letter(keys):
    """One letter, typed by its key: it counts as a text."""
    others = set(keys) - SHIFTS
    return len(others) == 1 and len(next(iter(others))) == 1


def leaves(step, shown, *, focused, dialog, words, unnamed, program, field):
    """`"send"` or `"runs"` when this step can send a text or run a command, whatever else there is to ask about it, else `None`.
    `shown`: what `does` gives, `focused`: the button that has the keyboard, `words`: those on the thing a click lands on, `unnamed`:
    it lands on a picture without words while the run's own text waits and the user's sentence speaks of sending."""
    if step.verb == "click":
        return "send" if unnamed or words and effect(words, misread=True) == "send" else None
    if step.verb != "press" or shown is not None:
        return None
    if focused is None and "return" not in step.keys:
        return None
    if focused is not None or dialog is not None and (dialog.read or program in KNOWN):
        return "send" if _says_it_sends(focused, dialog) else None
    return "runs" if in_a_terminal(program, field) else "send"


def _says_it_sends(focused, dialog):
    if focused is not None:
        return _sends(focused)
    if dialog is None:
        return False
    # The key answers the window: by the button that has the keyboard, or, when that is not known, by any of them.
    answers = [dialog.focused] if dialog.focused else [dialog.title, *dialog.buttons]
    return any(map(_sends, answers))


def left_undone(step, kind, *, focused, dialog, saving, stands):
    """What is not done when a step that `leaves` is left to the user, as the `code` of the run's end; `None`: a message is not sent.
    `kind`: that of its question, `saving`: as in `does`, `stands`: a text of the run's own stands in this window."""
    if kind == "runs":
        return "command"
    if saving == UNSURE:
        return "save"
    return None if stands or step.verb != "press" or _says_it_sends(focused, dialog) else "key"


def _sends(words):
    return effect(words) == "send"


def speaks_of_sending(request):
    """The user's sentence asks for something to be sent."""
    return any(map(_SENDS.fullmatch, words_in(request)))


def in_a_terminal(program, field):
    return program in TERMINALS or field is not None and field.role == "terminal"


def does(step, program, field, dialog, title, seat, found=None, saving=None):
    """What a press does here, in one word, or `None` when nobody can show it. `step.keys`: all that is down, `field`: what has the
    keyboard, `dialog`: the window that asks. `found`: what the overview's search has selected, when it is open. `saving`: GNOME's file
    window is in front, and the hand has led it to a name that is free (`True`), it opens a file (`False`), or it would save nobody
    knows what (`UNSURE`)."""
    keys, role = set(step.keys) - SHIFTS, field and field.role
    if found is not None:
        return "starts" if found.program else None
    office = program.startswith("libreoffice") and _OFFICE in title and dialog is None      # a menu, a box of it asks in a window of its own
    if keys == {"space"}:
        return "blank" if office or program == EDITOR and role == "text" and dialog is None else None
    if keys != {"return"}:
        return "shortcut" if len(step.keys) > 1 and program in KNOWN and "return" not in keys else None
    if saving == UNSURE:
        return None
    if saving is not None and dialog is None:
        return "saves" if saving else "chooses" if EDITOR in seat.programs else None
    if program == EDITOR and role == "text" and dialog is None:
        return "newline"
    if office:
        return "newline"
    if program == FILES:
        return _in_files(role, dialog)
    if program == CALCULATOR and dialog is None:
        return "computes"
    if program == CHROME and dialog is None and seat.in_a_new_tab(title):
        return "address"
    return None


def _in_files(role, dialog):
    if dialog is not None:
        safe = dialog.read and dialog.destroying is None
        return "confirms" if safe and role == "text" else None
    return "goes" if role == "text" else "opens" if role in FILE_ROLES else None


# --- clicks -----------------------------------------------------------------------
def _row(*words, open_end=False):
    """Any of these, each word whole; `open_end`: a Turkish one goes on after its beginning."""
    return re.compile(rf"\b(?:{'|'.join(words)}){'' if open_end else r'\b'}")


_SIGNS_IN = (_row("sign in", "log in", "sign up", "register", "subscribe"),
             _row("giris yap", "oturum ac", "kaydol", "uye ol", "abone ol", open_end=True))
_ORDERS = (_row("place order", "order now", "checkout", "book now"), _row("siparis ver", "rezervasyon yap", open_end=True))
_EMPTIES = (_row("empty trash"), _row("bosalt", open_end=True))
_SENDS = re.compile(r"(?:gonder|paylas|yayin|yayim).*|sen(?:d|ds|ding)|posts?|posted|posting|publish(?:es|ed|ing)?|submit(?:s|ted|ting)?|"
                    r"submission|senden?|sendet|gesendet|absenden|versenden|veroeffentlichen|veroffentlich(?:en|e|t)")
_PAYS = re.compile(r"(?:ode|satinal).*|satin|pay(?:s|ing|ments?)?|paid|buy(?:s|ing)?|purchas(?:e|es|ed|ing)|bezahl(?:en|e|t|ung)|"
                   r"kauf(?:en|e|t)|gekauft")
_GOES_ON = _row("continue", "next", "ok", "yes", "done", "finish", "apply", "accept", "agree", "start", "devam", "ileri", "tamam",
                "evet", "bitir", "uygula", "baslat", "kabul et")

_CARD = (_row("card number", "cvv", "cvc", "iban"), _row("kart numarasi", "son kullanma", open_end=True))
_SECRET = (_row("password"), _row("sifre", "parola", open_end=True))
_PAYMENT = (_row("payment", "checkout", "order"), _row("odeme", "siparis", open_end=True))


def button(words):
    """What the words under a click say: `"asked"`: it can send, pay, sign in or throw away; `"goes_on"`: what it does the page
    around it must tell; `"other"`; `"none"`: nothing can be read there."""
    if not words:
        return "none"
    if effect(words):
        return "asked"
    return "goes_on" if _says(_GOES_ON, words) else "other" if is_a_name(words) else "none"


def effect(words, misread=False):
    """`"send"`, `"pays"`, `"signs_in"` or `"risk_name"`: what these words say a click does, or `None`. `misread`: they were read
    from the picture."""
    if _says(_SIGNS_IN, words):
        return "signs_in"
    if _says(_ORDERS, words):
        return "pays"
    risk = risk_word(words, misread)
    if risk is None:
        return "risk_name" if _says(_EMPTIES, words) else None
    return "send" if _SENDS.fullmatch(risk) else "pays" if _PAYS.fullmatch(risk) else "risk_name"


def page(words):
    """What a page speaks of: `pays`, `signs_in` when it asks for a card or a password itself; the kind with `weak_` before it when
    only its words are there, as on almost every page of a shop."""
    found = {kind for kind, rows in (("pays", _CARD), ("signs_in", _SECRET), ("weak_pays", _PAYMENT)) if _says(rows, words)}
    if kind := effect(words):
        found.add(f"weak_{kind}")
    return frozenset(found)


def _says(rows, words):
    folded = " ".join(words_in(words))
    return any(row.search(folded) for row in (rows if isinstance(rows, tuple) else (rows,)))


# --- his windows --------------------------------------------------------------------
TITLE_BAR = 40          # pixels from the upper edge of a window: a double click or a drag there changes the window itself
EDGE = 8
CORNER = (130, 40)      # its upper right corner holds the buttons that close it and make it small
_SIZES = [{"f11"}, *({"alt", key} for key in ("f7", "f8", "f10", "space")),
          *({"super", key} for key in (*ARROWS, "h", "d"))]
_CLOSES = [{"alt", "f4"}, *({"ctrl", key} for key in ("w", "q", "f4"))]
_ASKS_FOR_SIZE = ("buyut", "tam ekran", "maximi", "fullscreen", "kucult", "tasi", "minimi", "move", "resize")
_ASKS_TO_CLOSE = ("kapat", "close", "quit")


def on_his_windows(step, held, program, area, ends, request):
    """What becomes of a step that would change or close the window itself: `"window"`: it is refused, because the user's own
    sentence does not ask for it; `"closes"`: he is asked first; `None`: it is no such step, or it may go. `area`: the box of the
    window in front, `ends`: the screen pixels the step acts at."""
    change = _change(step, held, area, ends)
    if change is None:
        return None
    folded = " ".join(words_in(request))
    sizes, closes = (any(re.search(rf"\b{word}", folded) for word in words) for words in (_ASKS_FOR_SIZE, _ASKS_TO_CLOSE))
    if closes and change != "size":
        return None if program in KNOWN else "closes"
    return None if sizes and change != "closes" else "window"


def _change(step, held, area, ends):
    if step.verb == "press":
        keys = {_plain_name(key) for key in (*step.keys, *held)} - {"shift"}
        return "size" if keys in _SIZES else "closes" if keys in _CLOSES else None
    if not ends or step.verb not in ("click", "drag"):
        return None
    (left, top, right, bottom), (x, y) = area, ends[0]
    if not (left <= x < right and top <= y < bottom):
        return None
    if x >= right - CORNER[0] and y < top + CORNER[1]:
        return "size or closes"
    on_the_bar = y < top + TITLE_BAR
    if step.verb == "click":
        return "size" if on_the_bar and step.count == 2 else None
    at_the_edge = min(x - left, right - 1 - x, y - top, bottom - 1 - y) < EDGE
    return "size" if on_the_bar or at_the_edge else None


def _plain_name(key):
    return key.removeprefix("right") if key.removeprefix("right") in ("ctrl", "alt", "super", "shift") else key
