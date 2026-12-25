"""Where files lie, in words that stand beside their names in a question. Pure.

Two files can have one name. So the folder is named all the way from his own one down, as Files shows it: no two files read alike.
"""
from dataclasses import dataclass
from pathlib import Path, PurePath

HOME = PurePath(Path.home())


@dataclass(frozen=True)
class Files:
    where: str      # their folder, to stand before the names in Turkish and behind them in English; `""`: not known
    names: str
    unknown: str    # a sentence for behind the question when the folder is not known, else `""`


def told(folder, names, lang="tr"):
    """Files that lie in one folder; `None`: the tool could not tell which."""
    say = _WORDS[lang]
    if folder is None:
        return Files("", ", ".join(names), " " + say["unknown" if len(names) == 1 else "unknown_many"])
    return Files(_folder(PurePath(folder), say), ", ".join(names), "")


def _folder(folder, say):
    if folder == HOME:
        return say["home"]
    if folder.is_relative_to(HOME):
        return say["folder"].format(" › ".join(folder.relative_to(HOME).parts))
    return say["on_disk"].format(" › ".join(folder.parts[1:])) if folder.parts[1:] else say["top"]


_WORDS = {
    "tr": {
        "home": "Kişisel klasörünüzdeki ",
        "folder": "{} klasöründeki ",
        "on_disk": "Diskteki {} klasöründeki ",
        "top": "Diskin en üstündeki ",
        "unknown": "Hangi klasörde olduğunu göremiyorum.",
        "unknown_many": "Hangi klasörde olduklarını göremiyorum.",
    },
    "en": {
        "home": " in your home folder",
        "folder": " in the folder {}",
        "on_disk": " on the disk, in the folder {}",
        "top": " at the top of the disk",
        "unknown": "I cannot see which folder it is in.",
        "unknown_many": "I cannot see which folder they are in.",
    },
}
