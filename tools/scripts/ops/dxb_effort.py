"""Choose reasoning effort locally and request a change for one running Codex turn."""

import json
import os
from pathlib import Path
import re
import threading
import time


_UUID = re.compile(r"[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}")
_LEVELS = ("low", "medium", "high", "xhigh")
_TIMEOUT = 1.0
_QUOTED = re.compile(r'''```.*?```|`[^`]*`|"[^"]*"|“[^”]*”|‘[^’]*’|«[^»]*»|(?<!\w)'[^'\n]+'(?!\w)''', re.S)
_LEVEL = r"\b(low|medium|high|xhigh)\b"
_REQUEST = re.compile(
    _LEVEL + r"(?: (?:da|de|ta|te|a|e|ile|effort|modunda|seviyesinde|duzeyinde|seviyesine))?"
    r" (?:dusun|calis|yaz|kullan|gec|devam et|yanitla|cevap ver|ilerle|yap|ayarla|"
    r"dusunur musun|yanitlar misin|cevap verir misin|devam eder misin)\b"
    r"|(?:(?:^|\bactually )(?:(?:can|could|would) you )?(?:please )?(?:use|switch to|work at|think at)|"
    r"\bset (?:reasoning )?effort to|"
    r"\b(?:dusunme |efor )?(?:seviyesini|duzeyini|eforu)) " + _LEVEL
    + r"(?=$| (?:reasoning )?effort\b| (?:yap|ayarla)\b)"
)
_LEAD = re.compile(
    r"\b(?:devral|devralin|devralir misin|devre al ve yonet|sen yonet|"
    r"(?:devri|yonetimi) (?:sen )?al|(?:isi|gorevi|sorumlulugu) (?:sen )?ustlen|"
    r"take over|take the lead|take the reins|"
    r"(?:ekibi|isi|sureci|projeyi|ajanlari|calismayi) (?:yonet|koordine et)|"
    r"(?:ekibe|ajanlara|yardimcilara|ekip arasinda) (?:dagit|paylastir|bol|devret)|"
    r"(?:isleri|isi|gorevleri) (?:dagit|paylastir)|gorev dagilimi yap|"
    r"(?:manage|coordinate|lead|supervise) (?:the )?(?:team|agents|project|work|workers)|"
    r"(?:delegate|distribute|assign) (?:the )?(?:tasks|work|jobs))\b"
)
_HYPOTHETICAL = re.compile(
    r"\b(?:if|suppose|hypothetical|example|what would|what does|what happens|"
    r"eger|ornek|ornegin|mesela|varsay\w*|dersem|desem|deseydim|dedigimde|ne demek|ne olur)\b"
)


def _affirmative(match):
    # Inspect the immediate clause so a denial cannot mask a later correction.
    before = match.string[max(0, match.start() - 96):match.start()]
    after = match.string[match.end():match.end() + 96]
    return not (re.search(r"\bsakin(?: (?:sen|hemen|simdi|bu|o|isi|gorevi|yonetimi|projeyi|sorumlulugu)){0,4} $"
                          r"|\b(?:don t|didn t|not|never(?: ever)?) "
                          r"(?:(?:ask(?:ed)?|tell|told|want(?:ed)?) you to |say |said )?$", before)
                or re.match(r" (?:diye (?:bir sey )?)?(?:demedim|demiyorum|demek istemedim|"
                            r"soylemedim|soylemiyorum|istemedim|istemiyorum)\b", after))


def choose(prompt: str, *, leading: bool = False) -> str:
    """Classify a task, ignoring quoted examples and incidental names of levels."""
    if re.match(r"^\s*warm_ping\b", prompt, re.I):
        return "low"
    plain = _QUOTED.sub(" ", prompt).lower().translate(str.maketrans("ıçğöşü", "icgosu", "\u0307"))
    sentences = []
    manage = False
    requested = None
    parts = re.split(r"[.?!;\n]+", plain.strip(" .!;\n"))
    for part in parts:
        phrase = re.sub(r"[^a-z0-9]+", " ", part).strip()
        # Turkish voice input also transcribes X-High as "x hayli" or "X-Hide'e".
        phrase = re.sub(r"\b(?:(?:x|extra) high|x hayli|x hide(?= e dusun))\b", "xhigh", phrase)
        if not phrase or _HYPOTHETICAL.search(phrase):
            continue
        if len(parts) == 1 and (bare := re.fullmatch(_LEVEL + r"(?: please| lutfen)?", phrase)):
            return bare[1]
        sentences.append(phrase)
        for request in _REQUEST.finditer(phrase):
            if _affirmative(request):
                requested = request[1] or request[2]
        if any(_affirmative(match) for match in _LEAD.finditer(phrase)):
            manage = True
    if requested:
        return requested
    if manage:
        return "xhigh"
    text = " ".join(sentences)
    if len(text) < 80 and re.fullmatch(r"(?:(?:hi|hey|hello|merhaba|selam|gunaydin|iyi aksamlar|"
                    r"nasilsin|thanks|tesekkurler|sag ol|tamam|tmm|ok|astra|codex) *)+", text):
        return "low"
    critical = re.search(r"\b(?:kritik|karmasik|cok asamali|complex|critical|irreversible|high risk|stratejik|strategic)\b", text)
    decision = re.search(r"\b(?:karar\w*|decisions?|decide|trade offs?|secim\w*|choose|secelim)\b", text)
    architecture = re.search(r"\b(?:mimari\w*|architecture|architectural|system design|sistem tasarim\w*)\b", text)
    if critical and (decision or architecture):
        return "xhigh"
    if critical or architecture or re.search(
        r"\b(?:design|tasarla\w*|tasarim\w*|planla\w*|plan (?:yap|hazirla|cikar|olustur|the|a|an)|"
        r"(?:make|write|prepare|create) (?:a |the )?plan|"
        r"onemli (?:bir )?(?:is|gorev|karar)|important (?:work|task|decision))\b|"
        r"\b(?:kod|kodu|kodun\w*|kodla\w*|code|coding|implement\w*|refactor\w*|debug\w*|"
        r"bug|fix|hata\w*|fonksiyon\w*|function|patch|migration|test yaz|write tests?)\b", text
    ):
        return "high"
    return "xhigh" if leading else "medium"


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
    if os.environ.get("DXB_ASTRA_INTERACTIVE") == "1":
        path = Path(f"/run/user/{os.getuid()}/dxb-astra/interactive.sock")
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
