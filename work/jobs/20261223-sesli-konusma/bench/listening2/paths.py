"""Where a listening round keeps what does not belong in the repository. LISTENING_ROUND=round3 chooses the round; the second
round without it. The second and the third round are over: they are read, never written. Any other name is a round of its own.

python paths.py : opens the round for writing and prints its folder.
"""
import os
import re
import sys
from pathlib import Path

BENCH = Path.home() / ".local/share/dxb/voice-bench-20261224"
SECOND = BENCH / "round2"  # its engines, sources, references and callers serve the later rounds too
THIRD = BENCH / "round3"
OVER = (SECOND, THIRD)
MARK = "opened-by-listening2"


def _round():
    name = os.environ.get("LISTENING_ROUND", SECOND.name)
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", name):
        sys.exit(f"LISTENING_ROUND={name!r}: a round is one plain name, letters, digits and dashes")
    if (BENCH / name).is_symlink():
        sys.exit(f"LISTENING_ROUND={name}: that folder is a link to another")
    return BENCH / name


ROUND = _round()
RESULTS = Path(__file__).parent / "results" / ("" if ROUND == SECOND else ROUND.name)


def not_over():
    """Stops the program in a round that is over."""
    if ROUND in OVER:
        sys.exit(f"{ROUND.name} is over and is only read: name a new round, LISTENING_ROUND=NAME")


def writable():
    """The round's folder, made on its first use; stops the program if the round is over or the folder is somebody else's."""
    not_over()
    if not ROUND.exists():
        ROUND.mkdir()
        (ROUND / MARK).touch()
    if not (ROUND / MARK).exists():
        sys.exit(f"{ROUND} was not opened by this harness: name a new round, LISTENING_ROUND=NAME")
    return ROUND


def keep(path, data):
    """`data` (bytes) as the file `path`. What was there and differs goes to before/ beside it."""
    if path.exists():
        if path.read_bytes() == data:
            return
        before = path.parent / "before"
        before.mkdir(exist_ok=True)
        number = 1
        while (aside := before / f"{path.stem}-{number}{path.suffix}").exists():
            number += 1
        path.rename(aside)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


if __name__ == "__main__":
    print(writable())
