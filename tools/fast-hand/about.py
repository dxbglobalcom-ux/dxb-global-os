"""What a question is about, for the one who asks the user in plain words. Pure."""
from asking import risk_word

ACTS = {"release": "drag", "hold": "press"}      # the others are called as they are
CARRIES_TEXT = {"send", "runs", "elsewhere", "brain"}


def told(question, step, *, request, keys, program, title, named, dialog, focused, found, over, selected, folder, text, picture):
    """The fields of `question.about`, always the same ones: `None` where nothing is known or it does not apply. `keys`: all that
    would be down, `focused`: the button that has the keyboard, `found`: what the overview has selected, `over`: the file saved over,
    `folder`: where what is selected lies."""
    kind = question.kind
    clicks = step.verb in ("click", "drag", "release") or step.verb == "hold" and step.button is not None
    name = _name(named) if clicks else focused or None
    if kind == "opens":
        name = found.names[0] if found and found.names else step.text
    asking = dialog if dialog and dialog.read else None
    return {
        "kind": kind, "act": _act(step), "program": program or None, "title": title or None, "name": name,
        "keys": None if clicks or not keys else list(keys),
        "text": (step.text if text is None else text) if kind in CARRIES_TEXT else None,
        "picture": picture and str(picture),
        "selected": list(selected) if kind == "delete" and selected else None,
        "forever": bool({"shift", "rightshift"} & set(keys)) if kind == "delete" else None,
        "file": str(file) if (file := {"save_over": over, "delete": selected and folder}.get(kind)) else None,
        "asks": (asking.title or title or None) if asking else None,
        "button": (name if clicks else asking.focused) if asking else None,
        "word": risk_word(request) if kind == "unnamed" else None}


def _act(step):
    if step.verb == "click" and step.button == "right":
        return "right_click"
    if step.verb == "hold" and step.button is not None:
        return "drag"
    return "double" if step.verb == "click" and step.count == 2 else ACTS.get(step.verb, step.verb)


def _name(named):
    """The words on the thing itself, before those around it."""
    return named and (named.name or named.alone or named.written) or None
