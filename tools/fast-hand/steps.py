"""What a step is, and the steps a run makes itself. Pure."""
from dataclasses import replace
import json
import re

from lines import KEYBOARD, Step

_AS_KEYS = {"\n": "return", "\t": "tab"}


def parts(step):
    """A text cut at its Returns and Tabs, each of them a step of its own."""
    if step.verb != "type" or not set(step.text) & set(_AS_KEYS):
        return [step]
    return [replace(step, raw=f"type {json.dumps(piece, ensure_ascii=False)}", text=piece) if piece not in _AS_KEYS
            else key("press", _AS_KEYS[piece]) for piece in re.split(r"([\n\t])", step.text) if piece]


def only_keys(step):
    """The step presses keys and has no point on the screen."""
    return step.verb in KEYBOARD and step.button is None


def key(verb, name):
    return Step(verb=verb, raw=f"{verb} {name}", keys=(name,))


def nowhere(look):
    """The place of a step that has none."""
    return None
