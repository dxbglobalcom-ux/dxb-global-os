"""What a step is, and the steps a run makes itself. Pure."""
from dataclasses import replace
import json
import re

from lines import KEYBOARD, Step

_AS_KEYS = {"\n": "return", "\t": "tab"}


def parts(step, lines=False):
    """A text cut at its Returns and Tabs, each of them a step of its own. `lines`: the line breaks inside a text are written with it
    and not pressed; those before its first letter and behind its last one are Returns."""
    if step.verb != "type" or not set(step.text) & set(_AS_KEYS):
        return [step]
    return [replace(step, raw=f"type {json.dumps(piece, ensure_ascii=False)}", text=piece) if piece not in _AS_KEYS
            else key("press", _AS_KEYS[piece]) for piece in _pieces(step.text, lines)]


def _pieces(text, lines):
    if not lines:
        return filter(None, re.split(r"([\n\t])", text))
    found = []
    for piece in re.split(r"(\t)", text):
        inside = piece.strip("\n")
        before, _, behind = piece.partition(inside) if inside else (piece, "", "")
        found += *before, inside, *behind
    return filter(None, found)


def only_keys(step):
    """The step presses keys and has no point on the screen."""
    return step.verb in KEYBOARD and step.button is None


def key(verb, name):
    return Step(verb=verb, raw=f"{verb} {name}", keys=(name,))


def nowhere(look):
    """The place of a step that has none."""
    return None
