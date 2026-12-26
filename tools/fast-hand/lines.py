"""Reads the brain's command lines: one line of text in, one `Step` out.

The line is the model's own writing, so other spellings of a verb or a key are read
too. The key table lives here because reading a key's name and knowing its keysym are
the same fact. `delete` and `del` are both the forward Delete key: the brain wrote
either one to delete the selected file.
"""
from dataclasses import dataclass
import re
import unicodedata
from urllib.parse import urlsplit

ACTING = frozenset({"move", "click", "drag", "scroll", "type", "press", "hold", "open"})
KEYBOARD = frozenset({"type", "press", "hold", "open"})
MODIFIERS = frozenset({"ctrl", "rightctrl", "shift", "rightshift", "alt", "rightalt", "super", "rightsuper"})
MAX_WAIT_MS = 10_000

KEYSYMS = {
    "ctrl": 0xFFE3, "rightctrl": 0xFFE4, "shift": 0xFFE1, "rightshift": 0xFFE2,
    "alt": 0xFFE9, "rightalt": 0xFFEA, "super": 0xFFEB, "rightsuper": 0xFFEC,
    "return": 0xFF0D, "backspace": 0xFF08, "forwarddelete": 0xFFFF, "escape": 0xFF1B,
    "tab": 0xFF09, "space": 0x20, "insert": 0xFF63, "home": 0xFF50, "end": 0xFF57,
    "pageup": 0xFF55, "pagedown": 0xFF56, "left": 0xFF51, "up": 0xFF52, "right": 0xFF53, "down": 0xFF54,
    "capslock": 0xFFE5, "help": 0xFF6A,
    "mute": 0x1008FF12, "volumedown": 0x1008FF11, "volumeup": 0x1008FF13,
    **{f"f{n}": 0xFFBD + n for n in range(1, 13)},
    **{chr(code): code for code in range(0x21, 0x7F) if not chr(code).isupper()},
}
_KEY_ALIASES = {
    "ctrl": "control ctl ⌃", "rightctrl": "rightcontrol", "shift": "⇧", "alt": "option opt ⌥",
    "rightalt": "rightoption", "super": "win cmd meta command ⌘", "rightsuper": "rightwin rightcmd",
    "return": "enter ret ↩", "backspace": "bksp", "forwarddelete": "delete del", "escape": "esc",
    "space": "spacebar", "pageup": "pgup page_up", "pagedown": "pgdn page_down",
    "left": "arrowleft", "up": "arrowup", "right": "arrowright", "down": "arrowdown",
    "-": "minus", "=": "equal equals", ",": "comma", ".": "period", "/": "slash", "\\": "backslash",
    ";": "semicolon", "'": "quote", "`": "backtick grave", "+": "plus",
}
_KEY_NAMES = {name: name for name in KEYSYMS} | {
    alias: name for name, aliases in _KEY_ALIASES.items() for alias in aliases.split()}

_VERB_ALIASES = {
    "doubleclick": "double", "double_click": "double", "dblclick": "double",
    "rightclick": "click", "right_click": "click", "mouse_move": "move", "hover": "move",
    "key": "press", "hotkey": "press", "keypress": "press", "sleep": "wait", "finish": "done", "write": "type",
}
_BUTTONS = ("left", "right", "middle")
_POINTS = {  # verbs that are only numbers: the names of their fields, in order
    "move": ("x", "y"), "double": ("x", "y"), "drag": ("x", "y", "x2", "y2"), "scroll": ("x", "y", "dx", "dy"),
    "inspect": ("x", "y", "w", "h"), "copy": ("x", "y", "w", "h"), "wait": ("ms",),
}
_NUMBER = r"-?\d+(?:\.\d+)?"      # as the brain reads one
_ESCAPES = {"n": "\n", "t": "\t", '"': '"', "'": "'", "\\": "\\"}


NO_WAY = "open takes the name of a program or the https:// address of a page, no path and no other link"


class BadLine(ValueError):
    """The line cannot be read; the text says why."""


@dataclass(frozen=True, kw_only=True)
class Step:
    """One line, read. Fields a verb does not use stay `None` (`keys`: empty)."""
    verb: str
    raw: str
    x: int | None = None
    y: int | None = None
    x2: int | None = None
    y2: int | None = None
    button: str | None = None
    count: int | None = None
    dx: int | None = None
    dy: int | None = None
    w: int | None = None
    h: int | None = None
    text: str | None = None
    keys: tuple[str, ...] = ()
    ms: int | None = None


def parse(line):
    """The `Step` a line stands for, or `BadLine`."""
    match = re.match(r"\s*([A-Za-z_]+)(.*)$", line, re.S)
    if not match:
        raise BadLine("no command on the line")
    written = match[1].lower()
    verb = _VERB_ALIASES.get(written, written)
    rest = match[2].strip()
    if verb in ("type", "open", "say", "note", "done"):
        return Step(verb=verb, raw=line, text=_text(verb, rest))
    if verb == "task":
        return Step(verb=verb, raw=line, text=rest)
    if rest.startswith("#") and len(rest) > 1:
        raise BadLine("there are no element numbers here")
    if verb == "press":
        return Step(verb=verb, raw=line, keys=_combination(rest))
    if verb in ("hold", "release"):
        return Step(verb=verb, raw=line, **_held(verb, rest.lower().split()))
    words = [word for word in re.split(r"[\s,]+", rest) if word]
    if verb == "click":
        default = "right" if written in ("rightclick", "right_click") else "left"
        return Step(verb=verb, raw=line, **_numbers(words, ("x", "y")), **_click_options(words[2:], default))
    if verb not in _POINTS:
        raise BadLine(f"unknown command {written!r}")
    numbers = _numbers(words, _POINTS[verb])
    if verb == "wait" and not 0 <= numbers["ms"] <= MAX_WAIT_MS:
        raise BadLine(f"wait takes 0 to {MAX_WAIT_MS} ms")
    if verb == "double":
        return Step(verb="click", raw=line, button="left", count=2, **numbers)
    return Step(verb=verb, raw=line, **numbers)


def _numbers(words, names):
    if len(words) < len(names):
        raise BadLine(f"needs {len(names)} numbers")
    if not all(re.fullmatch(_NUMBER, word) for word in words[:len(names)]):
        raise BadLine(f"needs numbers, not {' '.join(words)!r}")
    # `round` as the brain does it: a half goes to the even number.
    return {name: round(float(word)) for name, word in zip(names, words)}


def _click_options(words, button):
    count = 1
    for word in map(str.lower, words):
        if word in _BUTTONS:
            button = word
        elif re.fullmatch("x[123]", word):
            count = int(word[1])
        else:
            raise BadLine(f"unknown click option {word!r}")
    return {"button": button, "count": count}


def _combination(written):
    if not written:
        raise BadLine("press needs a key")
    if "+" in written:
        joined = "".join(written.split())
        if joined == "+" or joined.endswith("++"):
            parts = [part for part in joined[:-1].split("+") if part] + ["+"]
        else:
            parts = joined.split("+")
    else:
        parts = [written.split()[0]]
    return tuple(_key(part) for part in parts)


def _held(verb, words):
    if not words:
        raise BadLine(f"{verb} needs a key")
    if words[0] == "mouse":
        button = words[1] if len(words) > 1 else "left"
        if button not in _BUTTONS:
            raise BadLine(f"unknown mouse button {button!r}")
        return {"button": button}
    if verb == "release" and words[0] == "all":
        return {"keys": ("all",)}
    key = _key(words[0])
    if verb == "hold" and key not in MODIFIERS:
        raise BadLine(f"only ctrl, shift, alt and super can be held, not {words[0]!r}")
    return {"keys": (key,)}


def _key(written):
    name = _KEY_NAMES.get(written.lower())
    if name is None:
        raise BadLine(f"unknown key {written!r}")
    return name


def _text(verb, rest):
    if verb == "type" and rest.startswith("#"):
        raise BadLine("there are no element numbers here")
    text = _unquoted(rest.removeprefix(":").strip())
    if verb not in ("type", "open"):
        return text
    if not text:
        raise BadLine(f"{verb} needs a text")
    allowed = "\n\t" if verb == "type" else ""
    if any(unicodedata.category(ch) == "Cc" and ch not in allowed for ch in text):
        raise BadLine("the text holds a control character")
    if verb == "open" and not is_an_address(text) and ("://" in text or text.lower().startswith(("mailto:", "/", "~"))):
        raise BadLine(NO_WAY)
    return text


def is_an_address(text):
    """The address of a web page, whole, with the name of its host."""
    try:
        return bool(re.fullmatch(r"https?://[^\s\"'<>\\]+", text, re.I) and urlsplit(text).hostname)
    except ValueError:
        return False


def scheme(address):
    """`"http"` or `"https"`."""
    return urlsplit(address).scheme


def _unquoted(text):
    quote = text[:1]
    if quote not in ("'", '"'):
        return text
    if len(text) < 2 or text[-1] != quote or re.fullmatch(r"(?:[^\\]|\\.)*\\", text[1:-1], re.S):
        raise BadLine("the quoted text does not end")
    return re.sub(r"\\(.)", lambda m: _ESCAPES.get(m[1], m[0]), text[1:-1], flags=re.S)
