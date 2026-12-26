"""What the brain is told about this desktop with every task: the lines of `ways.txt`, and which window is in front."""
from pathlib import Path
import re

from asking import risk_word

WAYS = Path(__file__).with_name("ways.txt")
_NAMES = {"DESKTOP": "Desktop", "DOWNLOAD": "Downloads", "TEMPLATES": "Templates", "PUBLICSHARE": "Public",
          "DOCUMENTS": "Documents", "MUSIC": "Music", "PICTURES": "Pictures", "VIDEOS": "Videos"}
_PLAIN = re.compile(r"[\w .-]+")
# Freefall takes a task with one of these for a message to be sent and asks at every line (its `brain/loop.py`, SEND_TASK, as of
# 9c4912d; the test compares this copy with its own).
MESSAGE_WORDS = re.compile(
    r"\b(send|sends|sent|(?<!error )(?<!commit )(?<!log )message|messages|messaging|reply|replies|"
    r"respond|responds|responding|answer|answers|answering|write back|write to \w+|"
    r"e-?mail|mail|dm|chat|post|tweet|text(?! (?:field|box|area|input|editor|file|into|in)\b)|texting|ping|notify|let \w+ know|"
    r"tell (?!me\b|us\b)\w+|ask (?!me\b|us\b)\w+|"
    r"whatsapp|imessage|slack|telegram|"
    r"envoyer|envoie|envoies|envoyez|envoi|réponds|répondre|écris|écrire|dis|dites|"
    r"enviar|envía|envia|manda|mandar|mensaje|responde|responder|escribe|escribir|dile|"
    r"senden|schick|schicke|schreib|schreibe|antworte|nachricht)\b", re.I)


def told(path=WAYS, home=None):
    """The text, without our own `#` lines."""
    home = Path(home or Path.home())
    lines = [line for line in Path(path).read_text(encoding="utf-8").splitlines() if line and not line.startswith("#")]
    filled = (_folders(home) if line == "{folders}" else [line.replace("{home}", str(home))] for line in lines)
    return "\n".join(line for some in filled for line in some)


def in_front(program, new, sign=False):
    """The line on the window in front: by its program's name alone, for a title may say anything. `new`: the task has just begun, so
    it is the one the user was looking at; `sign`: a window of ours covers part of it."""
    name = "another program" if not program or MESSAGE_WORDS.search(program) or risk_word(program) else program
    looked_at = 'The user was looking at this window when the task began; "this form" or "this page" means it. ' if new else ""
    ours = " The plain grey box is ours: to see what is under it write move X Y on it." if sign else ""
    return (f'In front now: {name}. {looked_at}The keyboard is where the user left it: click the field before you type, or write '
            f'open "<program>".{ours}')


def _folders(home):
    """A line for each of the user's own folders, which may have names in the user's language. A name on the disk is no
    instruction: it stands in quotes, and one that is not a plain name is left out."""
    try:
        listed = (home / ".config/user-dirs.dirs").read_text(encoding="utf-8")
    except OSError:
        return []
    named = [(_NAMES.get(name), Path(where.replace("$HOME", str(home))))
             for name, where in re.findall(r'^XDG_(\w+)_DIR="(.+)"$', listed, re.M)]
    return [f'{name} is "{where}"' for name, where in named
            if name and where != home / name and where != home and where.is_dir() and all(map(_PLAIN.fullmatch, where.parts[1:]))]
