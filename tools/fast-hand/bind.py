#!/usr/bin/env python3
"""Binds his key to the box, and takes it back.

  bind.py set [KEY]     KEY as GNOME writes it: Pause (without one), F9, <Control><Alt>j
  bind.py unset         takes away all that `set` has made, and nothing else

GNOME starts the command only for the very combination that is bound. While the hand types a capital letter or pastes, its shift or
ctrl is down too, and his key is another combination then. So the key is bound with every modifier the hand can hold: whatever is
down, one of them is met, and one alone.
"""
import argparse
import ast
from itertools import combinations
from pathlib import Path
import re
import shlex
import subprocess
import sys

KEYS = "org.gnome.settings-daemon.plugins.media-keys"
FOLDER = "/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/"
OURS = FOLDER + "dxb-fast-hand-"
COMMAND = shlex.join(["/usr/bin/python3", "-B", str(Path(__file__).resolve().with_name("direct.py"))])
NAME = "Hızlı el"
# What the hand can have down: from a `hold` line, a combination or a paste, and, in a letter, shift and the Turkish keyboard's AltGr (Mod5).
MODIFIERS = ("<Shift>", "<Mod5>", "<Control>", "<Alt>", "<Super>")
OTHER_NAMES = {"<primary>": "<control>", "<ctrl>": "<control>", "<mod1>": "<alt>", "<mod4>": "<super>"}
# Where GNOME keeps the combinations it answers to itself.
TAKEN_IN = ("org.gnome.desktop.wm.keybindings", "org.gnome.shell.keybindings", "org.gnome.mutter.keybindings",
            "org.gnome.mutter.wayland.keybindings", KEYS)


def with_all_modifiers(key):
    """The key itself first: by it the box calls its key."""
    held, bare = re.findall("<[^>]+>", key), key.rpartition(">")[2]
    more = [name for name in MODIFIERS if _same(name) not in map(_same, held)]
    return ["".join((*held, *some, bare)) for n in range(len(more) + 1) for some in combinations(more, n)]


def bind(key, command=COMMAND):
    """The combinations that something else has already, and that were therefore left alone. `ValueError` when the key itself is one."""
    unbind()
    taken = {_same(combination) for combination in _taken()}
    wanted = with_all_modifiers(key)
    left_alone = [combination for combination in wanted if _same(combination) in taken]
    if key in left_alone:
        raise ValueError(f"{key} does something else on this desktop already")
    paths = []
    for combination in wanted:
        if combination not in left_alone:
            paths.append(f"{OURS}{len(paths)}/")
            for name, value in (("name", NAME), ("command", command), ("binding", combination)):
                _gsettings("set", f"{KEYS}.custom-keybinding:{paths[-1]}", name, value)
    _gsettings("set", KEYS, "custom-keybindings", str(_custom() + paths))
    return left_alone


def unbind():
    ours = [path for path in _custom() if path.startswith(OURS)]
    if ours:
        others = [path for path in _custom() if path not in ours]
        _gsettings("set", KEYS, "custom-keybindings", str(others))
    for path in ours:
        _gsettings("reset-recursively", f"{KEYS}.custom-keybinding:{path}")


def _custom():
    return ast.literal_eval(_gsettings("get", KEYS, "custom-keybindings").removeprefix("@as "))


def _taken():
    for schema in TAKEN_IN:
        for line in _gsettings("list-recursively", schema).splitlines():
            yield from re.findall(r"'([^']+)'", line)
    for path in _custom():
        yield ast.literal_eval(_gsettings("get", f"{KEYS}.custom-keybinding:{path}", "binding"))


def _same(combination):
    """One spelling for all that mean the same combination."""
    *held, bare = re.findall("<[^>]+>|[^<>]+", combination.lower()) or [""]
    return frozenset(OTHER_NAMES.get(name, name) for name in held), bare


def _gsettings(*arguments):
    return subprocess.run(["gsettings", *arguments], check=True, capture_output=True, text=True).stdout.strip()


def main(argv=None):
    parser = argparse.ArgumentParser(prog="bind.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    verbs = parser.add_subparsers(dest="verb", required=True)
    verbs.add_parser("set").add_argument("key", nargs="?", default="Pause")
    verbs.add_parser("unset")
    args = parser.parse_args(argv)
    if args.verb == "unset":
        unbind()
        return print("the key is taken back")
    try:
        left_alone = bind(args.key)
    except ValueError as why:
        sys.exit(f"nothing was bound: {why}")
    print(f"{args.key} is bound", *(["but not with", *left_alone] if left_alone else []))


if __name__ == "__main__":
    main()
