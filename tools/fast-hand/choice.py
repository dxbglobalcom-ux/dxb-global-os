"""Which brain does the work, and how hard it thinks: the user's own choice, and what his plan offers."""
import json
from pathlib import Path

DEFAULT = "gpt-6.1-terra", "low"


class NotOffered(ValueError):
    """There is no such model or level; the text says which."""


def _file():
    return Path.home() / ".config/dxb/fast-hand/brain"


def offered():
    """`{model: [level, ...]}` as Codex has noted it for this plan, or `None` when nobody knows."""
    try:
        noted = json.loads((Path.home() / ".codex/models_cache.json").read_text(encoding="utf-8"))
        found = {model["slug"]: [level["effort"] for level in model["supported_reasoning_levels"]]
                 for model in noted["models"] if model.get("visibility") == "list"}
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return None
    return found or None


def chosen(model=None, effort=None):
    """`(model, level)`: what the call asks for, else what the user has chosen."""
    try:
        words = _file().read_text(encoding="utf-8").split()
    except (OSError, UnicodeError):
        words = []
    kept = (*words, *DEFAULT[len(words):]) if len(words) in (1, 2) else DEFAULT
    if model and model != kept[0]:
        kept = model, DEFAULT[1]
    return kept[0], effort or kept[1]


def check(model, effort):
    """`NotOffered` when the plan does not offer it. When nobody knows what it offers, the brain itself will tell."""
    known = offered()
    if known is None:
        return
    if model not in known:
        raise NotOffered(f"there is no model {model!r}; the plan offers {', '.join(known)}")
    if effort not in known[model]:
        raise NotOffered(f"{model} has no level {effort!r}; it has {', '.join(known[model])}")


def choose(model, effort=None):
    """Keep it for the runs to come."""
    effort = effort or DEFAULT[1]
    check(model, effort)
    _file().parent.mkdir(parents=True, exist_ok=True)
    _file().write_text(f"{model} {effort}\n", encoding="utf-8")


def shown():
    """All of it, for the box."""
    known, (model, effort) = offered(), chosen()
    return {"known": known is not None, "models": [{"name": name, "levels": levels} for name, levels in (known or {}).items()],
            "chosen": {"model": model, "effort": effort}}
