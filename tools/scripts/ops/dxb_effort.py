"""Choose reasoning effort locally and request a change for one running Codex turn."""

import json
from pathlib import Path
import re
import threading
import time


_UUID = re.compile(r"[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}")
_LEVELS = ("low", "medium", "high", "xhigh")
_TIMEOUT = 1.0
_QUOTED = re.compile(r'''```.*?```|`[^`]*`|"[^"]*"|“[^”]*”|‘[^’]*’|(?<!\w)'[^'\n]+'(?!\w)''', re.S)
_LEVEL = r"\b(low|medium|high|xhigh)\b"
_REQUEST = re.compile(
    _LEVEL + r"(?: (?:da|de|ta|te|a|e|ile|effort|modunda|seviyesinde|duzeyinde|seviyesine))?"
    r" (?:dusun|calis|yaz|kullan|gec|devam et|yanitla|cevap ver|ilerle|yap|ayarla)\b"
    r"|\b(?:use|switch to|work at|think at|set (?:reasoning )?effort to|"
    r"(?:dusunme |efor )?(?:seviyesini|duzeyini|eforu)) " + _LEVEL
)
_HYPOTHETICAL = re.compile(
    r"\b(?:if|suppose|hypothetical|example|what would|what does|what happens|"
    r"eger|ornek|ornegin|mesela|varsay\w*|dersem|desem|deseydim|dedigimde|ne demek|ne olur)\b"
)


def choose(prompt: str, *, leading: bool = False) -> str:
    """Classify a task, ignoring quoted examples and incidental names of levels."""
    if re.match(r"^\s*warm_ping\b", prompt, re.I):
        return "low"
    plain = _QUOTED.sub(" ", prompt).lower().translate(str.maketrans("ıçğöşü", "icgosu", "\u0307"))
    text = re.sub(r"[^a-z0-9]+", " ", plain).strip()
    text = re.sub(r"\b(?:x|extra) high\b", "xhigh", text)
    if not _HYPOTHETICAL.search(text):
        request = _REQUEST.search(text)
        if request and not re.search(r"\b(?:do not|don t|never|not) $", text[:request.start()]):
            return request[1] or request[2]
        if re.search(r"\b(?:devral|devralin|devre al ve yonet|sen yonet|yonetimi al|take over|take the lead)\b", text) \
                and not re.search(r"\b(?:do not|don t|never|not) (?:take|lead)\b", text):
            return "xhigh"
    if leading:
        return "xhigh"
    if len(text) < 80 and re.fullmatch(r"(?:(?:hi|hey|hello|merhaba|selam|gunaydin|iyi aksamlar|"
                    r"nasilsin|thanks|tesekkurler|sag ol|tamam|tmm|ok|astra|codex) *)+", text):
        return "low"
    critical = re.search(r"\b(?:kritik|karmasik|cok asamali|complex|critical|irreversible|high risk|stratejik|strategic)\b", text)
    decision = re.search(r"\b(?:karar\w*|decisions?|decide|trade offs?|secim\w*|choose|secelim)\b", text)
    architecture = re.search(r"\b(?:mimari\w*|architecture|architectural|system design|sistem tasarim\w*)\b", text)
    if critical and (decision or architecture):
        return "xhigh"
    if architecture or re.search(
        r"\b(?:kod|kodu|kodun\w*|kodla\w*|code|coding|implement\w*|refactor\w*|debug\w*|"
        r"bug|fix|hata\w*|fonksiyon\w*|function|patch|migration|test yaz|write tests?)\b", text
    ):
        return "high"
    return "medium"


def _update(session_id, turn_id, effort, deadline):
    from websockets.sync.client import unix_connect

    def remaining():
        left = deadline - time.monotonic()
        if left <= 0:
            raise TimeoutError
        return left

    def rpc(number, method, params):
        remaining()
        ws.send(json.dumps(dict(id=number, method=method, params=params)))
        while True:
            reply = json.loads(ws.recv(timeout=remaining()))
            if type(reply.get("id")) is not int or reply["id"] != number or "method" in reply:
                continue
            if "error" in reply or not isinstance(reply.get("result"), dict):
                raise ValueError
            return reply["result"]

    path = Path.home() / ".codex/app-server-control/app-server-control.sock"
    with unix_connect(str(path), open_timeout=remaining(), close_timeout=0.05, proxy=None) as ws:
        rpc(1, "initialize", {
            "clientInfo": {"name": "dxb_effort", "title": None, "version": "1"},
            "capabilities": {"experimentalApi": True, "requestAttestation": False},
        })
        remaining()
        ws.send(json.dumps({"method": "initialized", "params": {}}))
        result = rpc(2, "turn/settings/update", {
            "threadId": session_id, "turnId": turn_id, "effort": effort,
        })
        return result.get("status") == "applied"


def apply_turn(session_id: str, turn_id: str, effort: str) -> bool:
    """Bound even a stalled socket write or close. Never retry against another turn."""
    if effort not in _LEVELS or not all(isinstance(s, str) and _UUID.fullmatch(s) for s in (session_id, turn_id)):
        return False
    deadline = time.monotonic() + _TIMEOUT
    applied = False

    def attempt():
        nonlocal applied
        try:
            applied = _update(session_id, turn_id, effort, deadline)
        except Exception:
            pass

    try:
        worker = threading.Thread(target=attempt, daemon=True)
        worker.start()
        worker.join(max(0, deadline - time.monotonic()))
        return not worker.is_alive() and applied
    except RuntimeError:
        return False
