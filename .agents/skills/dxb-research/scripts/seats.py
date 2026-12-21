#!/usr/bin/env python3
"""Which model and level the research team's seats run at: read from the roster, dxb-team3's seats.json.

    seats.py research-hunter      prints "<model id> <level>"
"""
import json
import sys
from pathlib import Path

ROSTER = Path(__file__).resolve().parents[2] / "dxb-team3" / "seats.json"


def seat(name: str) -> tuple[str, str]:
    roster = json.loads(ROSTER.read_text(encoding="utf-8"))
    row = next(s for s in roster["seats"] if s["seat"] == name)
    return roster["models"][row["model"]]["id"], row["effort"]


if __name__ == "__main__":
    print(*seat(sys.argv[1]))
