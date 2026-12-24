"""The exchanges, as written in exchanges.json and in their banked form."""
import json
from pathlib import Path

PIECE_GAP_S = 0.18  # between a sound from the bank and the words around it


def banked(exchange):
    """The same exchange with every line that has `pieces` spoken piece by piece: its small sounds come from a bank of
    takes made on their own, as the holding's own line will do it. a2 becomes a2.1, a2.2 ...; what followed a2 follows its end."""
    turns, last_piece = [], {}
    for turn in exchange["turns"]:
        turn = {**turn, "after": last_piece.get(turn["after"], turn["after"])} if "after" in turn else turn
        previous = turn
        for number, text in enumerate(turn.get("pieces", []), 1):
            piece = {"id": f"{turn['id']}.{number}", "who": "agent", "text": text,
                     **({"after": turn["after"], "gap": turn["gap"]} if number == 1 else {"after": previous["id"], "gap": PIECE_GAP_S})}
            turns.append(piece)
            previous = piece
        if previous is turn:
            turns.append(turn)
        last_piece[turn["id"]] = previous["id"]
    return {**exchange, "turns": turns}


def without(turns, missing):
    """The turns less those named; what followed a missing one follows what that one followed."""
    followed = {turn["id"]: turn.get("after") for turn in turns if turn["id"] in missing}
    kept = []
    for turn in (t for t in turns if t["id"] not in missing):
        after = turn.get("after")
        while after in followed:
            after = followed[after]
        kept.append({**turn, "after": after} if after else turn)
    return kept


def load(path=Path(__file__).parent / "exchanges.json"):
    """{script: exchange}; every language has a "-bank" script beside its own."""
    written = json.loads(path.read_text())
    return written | {f"{script}-bank": banked(exchange) for script, exchange in written.items()
                      if any("pieces" in turn for turn in exchange["turns"])}
