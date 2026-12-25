"""Choose reasoning effort locally and request a change for one running Codex turn."""

import json
import os
from pathlib import Path
import re
import threading
import time

from dxb_roster import model_id


_UUID = re.compile(r"[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}")
_LEVELS = ("low", "medium", "high", "xhigh", "max")
_TIMEOUT = 1.0
_QUOTED = re.compile(r'''```.*?```|`[^`]*`|"[^"]*"|“[^”]*”|‘(?:[^’]|’(?=\w))*’(?!\w)|«[^»]*»|(?<!\w)'(?:[^'\n]|'(?=\w))+'(?!\w)''', re.S)
_LEVEL = rf"\b({'|'.join(_LEVELS)})\b"
_TURKISH_LEVELS = {"dusuk": "low", "orta": "medium", "yuksek": "high", "maksimum": "max"}
_THINK_AT = re.compile(
    rf"\b({'|'.join(_TURKISH_LEVELS)})(?= (?:seviyede|seviyesinde|duzeyinde) dusun(?:ur musun)?\b)"
)
_REQUEST = re.compile(
    _LEVEL + r"(?: (?:da|de|ta|te|a|e|ile|effort|modunda|seviyede|seviyesinde|duzeyinde|seviyesine))?"
    r" (?:dusun|calis|yaz|kullan|gec(?:elim)?|devam et|yanitla|cevap ver|ilerle|yap|ayarla|"
    r"dusunur musun|yanitlar misin|cevap verir misin|devam eder misin)\b"
    r"|(?:(?:^|\bactually )(?:(?:can|could|would) you )?(?:please )?(?:use|switch to|work at|think at)|"
    r"\bset (?:reasoning )?effort to|"
    r"\b(?:dusunme |efor )?(?:seviyesini|duzeyini|eforu)) " + _LEVEL
    + r"(?=$| (?:reasoning )?effort\b| (?:yap|ayarla)\b)"
)
_TAKEOVER = re.compile(
    r"\b(?:devral|devralin|devralir misin|devre al ve yonet|sen yonet|"
    r"(?:devri|yonetimi) (?:sen )?al|(?:isi|gorevi|sorumlulugu) (?:sen )?ustlen|"
    r"take over|take the lead|take the reins)\b"
)
_MANAGE = re.compile(
    r"\b(?:(?:ekibi|isi|sureci|projeyi|ajanlari|calismayi) (?:yonet|koordine et)|"
    r"(?:ekibe|ajanlara|yardimcilara|ekip arasinda) (?:dagit|paylastir|bol|devret)|"
    r"(?:isleri|isi|gorevleri) (?:dagit|paylastir)|gorev dagilimi yap|"
    r"(?:manage|coordinate|lead|supervise) (?:the )?(?:team|agents|project|work|workers)|"
    r"(?:delegate|distribute|assign) (?:the )?(?:tasks|work|jobs))\b"
)
_HYPOTHETICAL = re.compile(
    r"\b(?:if|suppose|hypothetical|what would(?! you (?:recommend|suggest|advise|do))|what does|what happens|"
    r"eger(?! uygunsa\b)|varsay\w*|diyelim|dersem|desem|deseydim|dedigimde|ne demek|ne olur)\b"
)
_EXAMPLE = re.compile(r"\b(?:example|ornek|ornegin|mesela)\b")
_REPORTED = re.compile(
    r"\b(?:(?:dedi|diyor|soyledi|soyluyor|demis)(?:lar|ler)?|(?<!i )(?:said|told))\b"
)
_FIRST_PERSON = re.compile(r"\b(?:dedim|diyorum|soyledim|soyluyorum|demisim|i said|i told)\b")
_SEAT = (r"(?:yardimci|calisan|ajan|ekip|isci|yazar|denetci)(?:lar|ler)?"
         r"|workers?|helpers?|(?:sub)?agents?|writers?|auditors?|team|opus|fable|sol")
_ADDRESSEE = re.compile(
    rf"\b(?:{_SEAT}|ekibe|(?:{_SEAT}) ?(?:ya|ye|a|e))"
    r"(?:[, ](?:lutfen|simdi|hemen|sen|bunu|bu isi|bu soruyu|soyle))*$"
)
_FOR_SEAT = re.compile(rf"\b(?:for|to) (?:(?:the|an?|my|your) )?(?:{_SEAT})\b|\b(?:{_SEAT}) icin\b")
_SEAT_OBJECT = re.compile(rf"\b(?:ekib|(?:{_SEAT})[yn]?)in?$")
_DESIGN = re.compile(
    r"\b(?:mimari\w*|architectur\w*|design\w*|tasarla\w*|tasarim\w*|planla\w*|planning|"
    r"(?:plan|yol haritasi) (?:yap|hazirla|cikar|olustur|konus)\w*|plan (?:the|a|an|this|our)|"
    r"(?:make|write|prepare|create|discuss) (?:a |the )?plan)\b"
)
_ADVICE = re.compile(
    r"\b(?:oner\w*|tavsiye\w*|ne yapalim|hangisini|hangisi daha|nasil (?!gidiyor|hisset|hissed)\w+|"
    r"recommend\w*|suggest\w*|advise|advice|how (?:to|do(?! you feel)|does|can|would|should|could)|"
    r"(?:what|which) should|what would you do)\b"
)
_EVALUATION = re.compile(
    r"\b(?:degerlendir\w*|karsilastir\w*|evaluate|assess|compare|weigh|"
    r"ne dusunuyorsun|fikrin ne|gorusun ne|sence|what do you think|your opinion|your take)\b"
)
_DECISION = re.compile(r"\b(?:karar\w*|decisions?|decide|trade offs?|secim\w*|choose|secelim)\b")
# Look for a judgment or discussion, not a currency amount or an isolated price.
_JUDGMENT = re.compile(
    r"\b(?:(?:para|ne|ne kadar) kazan\w*|amorti eder\w*|ise gir\w* tutar mi|"
    r"(?:para|gelir|kar|kazanc) (?:getir|uret|sagla|eder|birak)\w*|"
    r"karli\w*|deger mi|mantikli mi|girelim mi|riskleri\w*|yatirim yap\w*|"
    r"(?:make|earn|bring in|generate) (?:us )?(?:money|revenue|income|a profit)|turn a profit|profitable|profitability|"
    r"worth (?:it|doing|pursuing)|viab(?:le|ility)|should we|"
    r"sistem\w* (?:gelistir|kur)\w*|system development|(?:build|develop)(?:ing)? (?:a |the |this )?system)\b"
)
_FINANCE = re.compile(r"\b(?:gelir\w*|para|kar(?:i\w*)?|kazanc\w*|zarar\w*|sermaye\w*|maliyet\w*|yatirim\w*|butce\w*|finans\w*|"
                      r"revenues?|income|profit|money|investments?|budget|financial)\b")
_DISCUSS = re.compile(r"\b(?:konus\w*|tartis\w*|dusun\w*|fikir\w*|model\w*|artir\w*|"
                      r"ne olur|kar\w* kalir\w*|eder\w*|sokar\w*|ayiralim|kendini|geri donus\w*|"
                      r"discuss\w*|ideas?|talk|increase|grow|strategy|strateji\w*)\b")
_MAJOR = re.compile(r"\b(?:sirket\w* (?:kur|ac|satin al)(?:mak|ma|ali|sa|ar|may|uyor)\w*|buyuk (?:bir )?yatirim\w*|"
                    r"(?:start|launch|found)(?:ing)? (?:a |the )?company|(?:major|large) investment)\b")


def _substantive(text):
    return _JUDGMENT.search(text) or (_FINANCE.search(text) and _DISCUSS.search(text))


def _plain(prompt):
    return _QUOTED.sub(" ", prompt).lower().translate(str.maketrans("ıçğöşüâîû", "icgosuaiu", "\u0307"))


def continuation(prompt: str) -> bool:
    """Only short references whose meaning depends on the preceding subject."""
    text = re.sub(r"[^a-z0-9]+", " ", _plain(prompt)).strip()
    if len(text) > 160:
        return False
    if re.fullmatch(r"(?:(?:peki|simdi|o zaman|yani|so|and) )*"
                    r"(?:neden|niye|why|ne yap(?:acagiz|acaz|alim)|what (?:s |is )?next|what do we do now|"
                    r"sorunlu mu|(?:is|was) (?:it|that|this) a problem|"
                    r"(?:(?:it|that|this)(?: s| is)? )?still (?:doesn t work|unresolved|broken|not working))", text):
        return True
    return bool(re.fullmatch(
        r"(?:(?:peki|ya) (?:[a-z]+ ){0,2}[a-z]*(?:da|de|ta|te)|"
        r"(?:peki ya|peki|ya) [a-z]+|[a-z]+ (?:da|de|ta|te)(?: da| de)?|"
        r"(?:peki |ya )?(?:ikisi\w*|ikincisi\w*|digeri\w*|bunu|bunun|onu|ayni\w*)"
        r"(?: (?:ayni anda|birlikte|de|da|ols\w*|yap\w*|denersek|icin|ne olur)){0,4}|"
        r"(?:what about|how about|and) (?:in |for )?(?:both(?: at once)?|the other one|[a-z]+))", text))


_DIFFICULT = re.compile(r"\b(?:karmasik|cok asamali|zor|complex|difficult|hard)\b")
_CRITICAL = re.compile(
    r"\b(?:kritik|(?:cok|gercekten) onemli|critical|(?:very|truly) important|"
    r"irreversible|high risk|stratejik|strategic)\b"
)
_EXCEPTIONAL = re.compile(
    r"\b(?:(?:olaganustu|son derece|asiri) (?:zor|karmasik)|"
    r"(?:exceptionally|extremely) (?:difficult|hard|complex))\b"
)
_MAX_EXCLUSIONS = re.compile(
    rf"\b(?:(?:{_SEAT}|ekib)\w*|not|never|no|don t|isn t|wasn t|degil\w*|sakin|"
    r"demedim|istemiyorum|tasarlama|degerlendirme|planlama|karsilastirma|diye)\b"
)
_REVIEW = re.compile(
    r"\b(?:denetle\w*|dogrula\w*|kontrol et\w*|gorev tanim\w*|yardimci (?:ac|cagir)|"
    r"review|verify|audit|(?:write|prepare) (?:a |the )?brief|(?:open|spawn) (?:an? )?agent)\b"
)
_CODE = re.compile(
    r"\b(?:kod|kodu|kodun\w*|kodla\w*|code|coding|implement\w*|refactor\w*|debug\w*|"
    r"bug|fix|hata\w*|fonksiyon\w*|function|patch|test yaz|write tests?)\b"
)
_WRITE_CODE = re.compile(
    r"\b(?:(?:kod\w*|hata\w*|fonksiyon\w*|test\w*) (?:sen )?(?:yaz|duzelt|duzenle|degistir|ekle)|"
    r"kodla|implement|refactor|debug|(?<!the )(?<!a )fix \w+|"
    r"(?:write|edit|update|change|patch|add) (?:(?:the|this|a|new) )?(?:code|function|tests?))\b"
)
_CONTINUE = re.compile(r"\b(?:devam et|surdur|continue|keep going)\b")
_ROUTINE = re.compile(
    r"\b(?:basit|siradan|adini degistir|oku|acikla|ozetle|simple|ordinary|routine|"
    r"rename|read|explain|summarize)\b"
)
_TRIVIAL = re.compile(
    r"\b(?:tek (?:satirda|cumlede)|(?:reply|answer|respond) in one (?:line|sentence)|"
    r"cok basit|trivial|yazim hatasi\w*|typo)\b"
)


def _affirmative(match):
    # Inspect the immediate clause so a denial cannot mask a later correction.
    before = match.string[max(0, match.start() - 96):match.start()]
    after = match.string[match.end():match.end() + 96]
    return not (re.search(r"\bsakin(?: (?:sen|hemen|simdi|bu|bunu|o|isi|gorevi|yonetimi|projeyi|sorumlulugu)){0,4} $"
                          r"|\b(?:don t|didn t|not|never(?: ever)?) "
                          r"(?:(?:ask(?:ed)?|tell|told|want(?:ed)?) you to |say |said )?$", before)
                or re.match(r" (?:diye (?:bir sey )?)?(?:demedim|demiyorum|demek istemedim|"
                            r"soylemedim|soylemiyorum|istemedim|istemiyorum)\b", after))


def choose(prompt: str, *, leading: bool = False) -> str:
    return selection(prompt, leading=leading)[0]


def _direct_request(request, punctuated):
    """Keep negations across commas but distinguish the addressee of each command."""
    before = punctuated[max(0, request.start() - 96):request.start()].rstrip(", ")
    after = punctuated[request.end():request.end() + 96]
    following = after.lstrip(", ")
    if _REPORTED.match(following) or re.match(r"diye\b", following):
        return False
    subject = re.split(r",|\b(?:ve|and|ama|but|sen)\b", before)[-1].strip()
    target = re.split(r",|\b(?:ve|and|ama|but)\b", after, maxsplit=1)[0]
    context = subject + " " + target
    if _ADDRESSEE.search(before) or _FOR_SEAT.search(context):
        return False
    # A product name or parameter can also end in "Max" before a Turkish verb.
    if (request[1] == "max" and subject
            and not re.search(r"\b(?:astra|lutfen|simdi|hemen|bunu|bana|sefer|icin|eforu|seviyesini|isi|soruyu|gorevi)$", subject)
            and not re.search(r"\b(?:dusun\w*|seviyesinde|duzeyinde|modunda)\b", request[0])):
        return False
    if (request[1] or request[2]) == "max" and _FOR_SEAT.search(following.replace(",", " ")):
        return False
    if _SEAT_OBJECT.search(subject) and re.search(r"\b(?:yap|ayarla)\b", request[0] + target):
        return False
    if (_FIRST_PERSON.search(context) or _FIRST_PERSON.match(following)) and _EXAMPLE.search(request.string):
        return False
    return _affirmative(request) and not _REPORTED.search(context)


def _demanding_task(phrase):
    difficult = _DIFFICULT.search(phrase)
    if not (difficult or _CRITICAL.search(phrase)):
        return False
    if _substantive(phrase) or any(pattern.search(phrase) for pattern in (_DECISION, _DESIGN, _EVALUATION, _ADVICE)):
        return True
    return bool(difficult and re.search(r"\b(?:onemli|kritik|important|critical)\b", phrase)
                and re.search(r"\b(?:is|gorev|yap|uygula|tamamla|work|task|execute|implement|migrate)\b", phrase))


def _exceptional_task(phrase, clauses):
    # Never pool the task, unusual difficulty and critical stakes across clauses.
    if not _EXCEPTIONAL.search(phrase):
        return False
    if (_MAX_EXCLUSIONS.search(phrase) or _REPORTED.search(phrase) or _FIRST_PERSON.search(phrase)
            or _ROUTINE.search(phrase) or _TRIVIAL.search(phrase)):
        return False
    return any(_EXCEPTIONAL.search(clause) and re.search(r"\b(?:critical|kritik)\b", clause)
               and (_DESIGN.search(clause) or _DECISION.search(clause) or _EVALUATION.search(clause))
               for clause in clauses)


def selection(prompt: str, *, leading: bool = False) -> tuple[str, bool]:
    """Classify a task, ignoring quoted examples and incidental names of levels."""
    if re.match(r"^\s*warm_ping\b", prompt, re.I):
        return "low", False
    plain = _plain(prompt)
    sentences = []
    takeover = manage = writing = continuing = demanding = exceptional = False
    requested = None
    parts = re.split(r"[.?!;\n]+", plain.strip(" .!;\n"))
    for part in parts:
        # Preserve dictated task boundaries without breaking "Low, please".
        clauses = [re.sub(r"[^a-z0-9]+", " ", item).strip() for item in part.split(",")]
        punctuated = ",".join(filter(None, clauses))
        # Turkish voice input also transcribes X-High as "x hayli" or "X-Hide'e".
        punctuated = re.sub(r"\b(?:(?:x|extra) high|x hayli|x hider?)\b", "xhigh", punctuated)
        punctuated = re.sub(r"\bmaks\b", "max", punctuated)
        punctuated = _THINK_AT.sub(lambda match: _TURKISH_LEVELS[match[1]], punctuated)
        phrase = punctuated.replace(",", " ")
        if _HYPOTHETICAL.search(phrase):
            # A conditional business case can require analysis, never an effort override.
            if _substantive(phrase) or _MAJOR.search(phrase):
                sentences.append(phrase)
                demanding |= _demanding_task(phrase)
            continue
        if not phrase:
            continue
        if len(parts) == 1 and (bare := re.fullmatch(_LEVEL + r"(?: please| lutfen)?", phrase)):
            if bare[1] != "max":  # A name alone is ambiguous.
                return bare[1], True
        sentences.extend(filter(None, clauses))
        demanding |= _demanding_task(phrase)
        # A spoken filler can introduce a direct level, never a transfer.
        example = _EXAMPLE.search(phrase)
        if not example or example[0] in ("mesela", "ornegin"):
            for request in _REQUEST.finditer(phrase):
                if _direct_request(request, punctuated):
                    requested = request[1] or request[2]
        if example:
            continue
        exceptional |= _exceptional_task(phrase, clauses)
        if any(_affirmative(match) for match in _TAKEOVER.finditer(phrase)):
            takeover = True
        if any(_affirmative(match) for match in _MANAGE.finditer(phrase)):
            manage = True
        if leading:
            writing |= any(_affirmative(m) for m in _WRITE_CODE.finditer(phrase))
            continuing |= any(_affirmative(m) for m in _CONTINUE.finditer(phrase))
    if requested:
        return requested, True
    # A downgrade can itself have erased the topic marker. This is feedback,
    # not an explicit selection of the lower level being reported.
    if re.fullmatch(r"(?:bak )?yine (?:low|medium)(?:da)?|"
                    r"(?:you (?:dropped|switched) to )?(?:low|medium) again",
                    re.sub(r"[^a-z0-9]+", " ", plain).strip()):
        return "high", False
    if takeover:
        return "xhigh", False
    if exceptional and not re.search(r"\b(?:max|maks|maksimum)\b", plain):
        return "max", False
    if demanding:
        return "xhigh", False
    return _inferred(sentences, leading, manage, continuing, writing), False


def _inferred(sentences, leading, manage, continuing, writing):
    text = " ".join(sentences)
    if len(text) < 80 and re.fullmatch(r"(?:(?:hi|hey|hello|merhaba|selam|gunaydin|iyi aksamlar|peki|"
                    r"nasilsin|thanks|thank you|tesekkurler|tesekkur (?:ederim|ediyorum)|sag ol|tamam|tmm|ok|astra|codex) *)+", text):
        return "low"
    if _MAJOR.search(text):
        return "xhigh"
    decision = _DECISION.search(text)
    design = _DESIGN.search(text)
    advice = _EVALUATION.search(text) or _ADVICE.search(text)
    # A registered takeover raises management effort, including reviews of code.
    # A request to write code still follows the writer's scale.
    if manage or design or decision:
        return "xhigh" if leading else "high"
    if continuing or advice or _REVIEW.search(text) or _substantive(text):
        return "xhigh" if leading and not writing else "high"
    if _CRITICAL.search(text) or _DIFFICULT.search(text) or re.search(
        r"\b(?:onemli (?:bir )?(?:is|gorev|soru|konu)\w*|important (?:work|task|question|topic)|migration|"
        r"security|guvenlik|refactor\w*|debug\w*)\b", text
    ):
        return "high"
    # A short requested reply must not downgrade a separate implementation task.
    code = False
    for sentence in sentences:
        for task in re.split(r"\b(?:and|then|ve|sonra)\b", sentence):
            if _CODE.search(task):
                if not (_TRIVIAL.search(task) or _ROUTINE.search(task)):
                    return "high"
                code = True
    if len(sentences) == 1 and _TRIVIAL.search(text):
        return "low"
    if code:
        return "medium"
    return "xhigh" if leading else "medium"


def _update(session_id, turn_id, effort, deadline, cwd, explicit):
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
        # Ownership is not established yet on a fresh handover. Read the actual seat,
        # then bind the decision to the live turn without retrieving its messages.
        thread = rpc(2, "thread/read", {"threadId": session_id, "includeTurns": False})["thread"]
        selected = thread["reasoningEffort"].lower()
        if (thread["id"] != session_id or thread["status"]["type"] != "active"
                or thread["model"] != model_id("astra") or thread["parentThreadId"] or thread["agentRole"]
                or not Path(thread["cwd"]).is_absolute() or Path(thread["cwd"]).resolve() != Path(cwd).resolve()
                or selected not in (*_LEVELS, "ultra", "persistent")):
            return False
        if selected == "persistent" and not explicit:
            return None
        turn, = rpc(3, "thread/turns/list", {
            "threadId": session_id, "limit": 1, "sortDirection": "desc", "itemsView": "notLoaded",
        })["data"]
        if turn["id"] != turn_id or turn["status"] != "inProgress":
            return False
        result = rpc(4, "turn/settings/update", {
            "threadId": session_id, "turnId": turn_id, "effort": effort,
        })
        return result.get("status") == "applied"


def apply_turn(session_id: str, turn_id: str, effort: str, *, cwd=".", explicit=False) -> bool | None:
    """True for an applied request, None for verified Persistent left intact, False if unconfirmed."""
    if effort not in _LEVELS or not all(isinstance(s, str) and _UUID.fullmatch(s) for s in (session_id, turn_id)):
        return False
    deadline = time.monotonic() + _TIMEOUT
    applied = False

    def attempt():
        nonlocal applied
        try:
            applied = _update(session_id, turn_id, effort, deadline, cwd, explicit)
        except Exception:
            pass

    try:
        worker = threading.Thread(target=attempt, daemon=True)
        worker.start()
        worker.join(max(0, deadline - time.monotonic()))
        return not worker.is_alive() and applied
    except RuntimeError:
        return False
