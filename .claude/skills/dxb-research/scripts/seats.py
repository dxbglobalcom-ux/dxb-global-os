#!/usr/bin/env python3
"""Which model and level the research team's seats run at: read from the roster, dxb-team3's seats.json.

    seats.py research-hunter      prints "<model id> <level>"
    seats.py --model sonnet       prints that model's id; a model that is not in the roster is refused
"""
import json
import sys
from pathlib import Path

ROSTER = Path(__file__).resolve().parents[2] / "dxb-team3" / "seats.json"


def _roster() -> dict:
    return json.loads(ROSTER.read_text(encoding="utf-8"))


def model(name: str) -> str:
    """The id of a model the roster holds, given by its name there or by its id; any other is refused."""
    models = _roster()["models"]
    for key, m in models.items():
        if name in (key, m["id"]) and m["maker"] == "Anthropic":
            return m["id"]
    raise ValueError(f"{name} kadro listesinde yok")


def seat(name: str) -> tuple[str, str]:
    roster = _roster()
    row = next(s for s in roster["seats"] if s["seat"] == name)
    return roster["models"][row["model"]]["id"], row["effort"]


if __name__ == "__main__":
    if sys.argv[1] == "--model":
        try:
            print(model(sys.argv[2]))
        except ValueError as e:
            sys.exit(f"!! DUR: {e}")
    else:
        print(*seat(sys.argv[1]))
