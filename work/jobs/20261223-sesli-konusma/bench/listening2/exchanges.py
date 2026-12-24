"""The exchanges, as written in exchanges.json, in their banked form, and reply by reply."""
import json
from pathlib import Path

HERE = Path(__file__).parent
CURRENT = ("en", "en-calm", "tr", "tr-calm", "tr-minute", "swap")  # spoken unless others are named: English and Turkish, his order
PINNED = {file: sha for sha, file in (line.split() for line in (HERE / "callers.sha256").read_text().splitlines())}  # the callers as recorded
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


def reply(script, exchange, turn):
    """One answer behind the caller's words it answers. The caller and the start of the answer are the same for every
    candidate, however long each of them talks: this is what candidates are compared on."""
    by_id, asked = {t["id"]: t for t in exchange["turns"]}, []
    before = by_id.get(turn.get("after"))
    while before and before["who"] == "caller":
        asked.insert(0, before)
        before = by_id.get(before.get("after"))
    first, *others = [*asked, turn]
    first = {key: value for key, value in first.items() if key not in ("after", "gap")}
    return {**exchange, "takes_of": script, "caller_of": exchange.get("caller_of", script), "turns": [first, *others]}


def with_replies(exchanges):
    """The exchanges, and SCRIPT.LINE for every answer in those that are spoken line by line."""
    return exchanges | {f"{script}.{turn['id']}": reply(script, exchange, turn) for script, exchange in exchanges.items()
                        if "caller_audio" not in exchange and not script.endswith("-bank")
                        for turn in exchange["turns"] if turn["who"] == "agent"}


def load(path=HERE / "exchanges.json"):
    """{script: exchange}; every language has a "-bank" script beside its own."""
    written = json.loads(path.read_text())
    return written | {f"{script}-bank": banked(exchange) for script, exchange in written.items()
                      if any("pieces" in turn for turn in exchange["turns"])}
