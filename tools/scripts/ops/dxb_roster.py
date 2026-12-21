"""The roster of dxb-team3, read by the workstation's tools: which model a family name stands for today."""
import json
from pathlib import Path

ROSTER = Path(__file__).resolve().parents[3] / ".claude/skills/dxb-team3/seats.json"


def model_id(family):
    """The model id of a family ("astra"), or None when the roster cannot be read: then nothing matches it."""
    try:
        return json.loads(ROSTER.read_text(encoding="utf-8"))["models"][family]["id"]
    except (OSError, ValueError, KeyError, TypeError):
        return None
