"""His wording's subject cues and their matching over normalized text. No decision lives here."""
import re

# Subject cues bridge his Turkish wording to the records' English. Each cue is a set of word starts
# (regex fragments over normalized text). No decision, owner, path or status lives here: owners are
# found in the committed records. "solo" cues may name a subject alone; "weak" cues only add weight.
SUBJECTS = {
    "dream": ("solo", r"ruya|dream"),
    "backup": ("solo", r"yedekle|yedekler|backup|restore drill"),
    "mistake": ("", r"hata(?!y)|yanlis|kusur|aksakl|mistake|error|defect|fail"),
    "learn": ("", r"ders(?:i|ini|ler\w*)?(?![a-z0-9])|ders cikar|ogren|learn|lesson"),
    "repeat": ("", r"tekrarla|tekrar ed|yinelen|recurr|repeat"),
    "improve": ("", r"gelistir|iyilestir|improv"),
    "night": ("", r"gece(?:ler|lik|si|nin)?(?![a-z0-9])|nightly|night(?![a-z0-9])|overnight"),
    "review": ("", r"incele|gozden gecir|review"),
    "memory": ("", r"hafiza|bellek|memory"),
    "measure": ("", r"olcul|olcum|olcer|olcme|olcerek|measur|metric"),
    "loop": ("", r"dongu|loop|autoresearch|iterat"),
    "trial": ("", r"dene(?!t)|deney|trial|tried|retry|try(?![a-z0-9])"),
    "revert": ("", r"geri al|revert|roll ?back"),
    "model": ("", r"model"),
    "newmodel": ("", r"yeni (?:bir )?model|new model|model generation|model nesl|next model|yeni nesil"),
    "rule": ("", r"kural(?!im(?![a-z0-9]))|rule|instruction|talimat|yonerge"),
    "book": ("", r"kitap|book|workbook"),
    "customer": ("", r"musteri|client|customer"),
    "correction": ("", r"duzelt|revizyon|revize|revision|correction|farkli yap|degisiklik iste"),
    "delivery": ("", r"teslim|deliver"),
    "afterdelivery": ("", r"teslimden sonra|teslim ettikten sonra|teslimattan sonra|after (?:the )?deliver|"
                          r"after (?:the |a )?deal|once delivered"),
    "contract": ("", r"sozlesme|anlasma|contract|agreement|agreed terms"),
    "offer": ("", r"teklif|offer|quote(?![a-z0-9])|quotation"),
    "incomplete": ("", r"eksik|yarim|incomplete|missing|unfinished"),
    "audit": ("", r"denet(?!ci)|audit(?!or)|refut"),
    "auditor": ("", r"denetci|auditor"),
    "method": ("", r"yontem|usul|method|workflow"),
    "workmethod": ("", r"calisma (?:yontem|bicim|usul|sekl)|working method|ways? of working|"
                       r"how (?:the holding|we) works?"),
    "update": ("", r"guncel|update|upgrade|up to date"),
    "tool": ("", r"arac(?!il)|alet|tool|plugin|eklenti"),
    "version": ("", r"surum|versiyon|version|release"),
    "alternative": ("", r"alternatif|alternative|rakip|rival|competitor|surpass"),
    "watch": ("", r"izle|takip|watch|monitor"),
    "code": ("", r"kod(?:u|un|lar\w*)?(?![a-z0-9])|code(?![a-z0-9])|codebase"),
    "dashboard": ("", r"pano|dashboard|kontrol paneli"),
    "living": ("", r"canli|alive|living|organism"),
    "finance": ("", r"muhaseb|finans|finance|accounting|invoice|fatura|mali(?![a-z0-9])"),
    "cost": ("", r"maliyet|masraf|harcama|cost|spend"),
    "quota": ("", r"kota|quota"),
    "handover": ("", r"devir|devret|devral|handover|handoff"),
    "phone": ("", r"telefon|phone|whatsapp"),
    "website": ("", r"web sitesi|website|landing page"),
    "security": ("", r"guvenlik|security"),
    "secret": ("", r"sifre|parola|password|secret"),
    "approval": ("", r"onay|approv"),
    "revenue": ("", r"kazanc|revenue|income|earning"),
    "sales": ("", r"satis(?!f)|sales|selling"),
    "price": ("", r"fiyat|price|pricing"),
    "research": ("", r"arastir|research"),
    "design": ("", r"tasarim|design"),
    "language": ("", r"dil(?:i|in|de)?(?![a-z0-9])|turkce|ingilizce|language|translat"),
    "schedule": ("", r"takvim|calendar|zamanla|schedule"),
    "email": ("", r"e ?posta|e ?mail|inbox"),
    "better": ("weak", r"daha iyi|better|best(?![a-z0-9])"),
    "world": ("weak", r"dunya|world"),
    "propose": ("weak", r"oner|propos|suggest"),
    "employee": ("weak", r"calisan|employee|worker"),
    "guard": ("weak", r"kilit|guard"),
    "annual": ("weak", r"yillik|annual|yearly"),
    "outside": ("weak", r"disari|external|outside"),
}
# Cues that belong to one subject in the records. A cue reached through its neighbour counts half.
THEMES = (
    {"mistake", "learn", "repeat", "dream", "improve", "night", "memory"},
    {"improve", "measure", "loop", "trial", "better", "revert"},
    {"model", "newmodel", "rule", "book", "trial"},
    {"customer", "correction", "delivery", "afterdelivery", "contract", "offer"},
    {"offer", "incomplete", "customer", "guard", "price"},
    {"audit", "auditor", "method", "workmethod", "propose", "rule", "update"},
    {"tool", "version", "alternative", "watch", "world", "update"},
    {"dashboard", "living", "watch", "night"},
)
# Nearby words that change what a cue means in his sentence: a financial audit is not the holding's
# auditor seat, and stepping out of the house is not the outside world.
SENSES = (
    (re.compile(r"\b(?:mali|muhasebe\w*|vergi\w*|financial|tax) (?:\w+ )?(?:denet\w*|audit\w*)\b"), {"audit"}),
    (re.compile(r"\bdisari\w* (?:\w+ )?(?:cik\w*|gid\w*|ciktim)\b|\bdisarida\w*\b"), {"outside"}),
)
def _fragments(alternatives):
    """Split a cue at its top-level bars. Each part starts with a literal, which keeps the search fast."""
    parts, depth, start = [], 0, 0
    for index, char in enumerate(alternatives):
        depth += char == "(" and alternatives[index - 1:index] != "\\"
        depth -= char == ")" and alternatives[index - 1:index] != "\\"
        if char == "|" and not depth:
            parts.append(alternatives[start:index])
            start = index + 1
    return [p.replace(" ", r"[^a-z0-9]{1,3}") for p in (*parts, alternatives[start:])]


# The query is matched by the whole cue; records are scanned fragment by fragment (word start checked after).
_CUES = {key: re.compile(r"(?<![a-z0-9])(?:" + "|".join(_fragments(frag)) + ")") for key, (_, frag) in SUBJECTS.items()}
CUE_PARTS = {key: tuple(re.compile(p) for p in _fragments(frag)) for key, (_, frag) in SUBJECTS.items()}


def subject_cues(query):
    """Return direct and neighbouring cues for a normalized query, never more than sixteen."""
    if not query:
        return {}, {}
    dropped = set()
    for pattern, cancels in SENSES:
        if pattern.search(query):
            dropped |= cancels
    spans = {key: [m.span() for m in _CUES[key].finditer(query)] for key in SUBJECTS if key not in dropped}
    # A cue standing only inside a longer phrase of another cue is that phrase, not a second subject.
    direct = {key: _CUES[key] for key, own in spans.items() if own and not all(
        any(s <= a and e >= b and (s, e) != (a, b) for other, theirs in spans.items() if other != key
            for s, e in theirs) for a, b in own)}
    if len(direct) > 16:
        direct = dict(list(direct.items())[:16])
    return direct, {key: _CUES[key] for theme in subject_themes(direct) for key in theme - direct.keys() - dropped}


def subject_themes(direct):
    """Themes his sentence names at least twice. Only these may lend a neighbouring cue."""
    strong = {k for k in direct if SUBJECTS[k][0] != "weak"}
    return [theme for theme in THEMES if len(theme & strong) >= 2]
