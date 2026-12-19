"""Find primary-source pointers in a committed project snapshot. Never decide what applies."""
from datetime import date
from functools import lru_cache
import json
import re

from dxb_recall import _normalize

LEDGER = "ceo/ceo-approvals.json"
WISHES = "ceo/00-CEO-WISHES.md"
DIRECTIVE = re.compile(r"ceo/directives/00-CEO-DIRECTIVE-[A-Z0-9-]{1,80}\.md")
MASTER = "ceo/directives/2026-07-reanalysis/00_READ_FIRST_MASTER_DIRECTIVE.md"
WORKFLOW = re.compile(r"\.claude/skills/dxb-team3/[a-zA-Z-]{1,40}\.md")
CORE = ".claude/CLAUDE.md"
BOARD = "board/00-BOARD-OPEN-WORK.md"
FOUNDATION = ("work/jobs/20261117-temel/PLAN.md", "work/jobs/20261117-temel/stage-1/BUILD.md")
CODE = re.compile(r"\b[bch]\d{1,4}\b")
ID = re.compile(r"[a-z0-9][a-z0-9._-]{0,110}")
MARK = re.compile(r"CEO-OK:\s*([a-z0-9._-]+)")
FOLLOW_UP = re.compile(
    r"(?:(?:peki|simdi|tamam|yine|o zaman) )?(?:(?:bunun|buna|bunu|bu konuda|bu isi|ayni konuda|"
    r"kaldigimiz yerden|buradan|oradan) )?(?:devam(?: edelim| et)?|(?:en )?son karar\w*(?: ne\w*)?|"
    r"(?:en son )?ne (?:oldu|kaldi|demistim|karar verdik)|continue|what next|resume)(?: lutfen)?")
# Concept stems bridge ordinary Turkish questions and English headings. No decisions live here.
CONCEPTS = {
    "lead": ("lead", "manager", "orchestrator", "yonetici", "yonetim", "yonet", "orkestrator", "lider"),
    "writer": ("yazar", "writer", "yazici"), "helper": ("yardimci", "helper"),
    "piece": ("piece", "parca"), "team": ("ekip", "team"),
    "one": ("bir", "one", "1"), "two": ("iki", "two", "2"), "three": ("uc", "three", "3"),
    "four": ("dort", "four", "4"), "five": ("bes", "five", "5"),
    "document": ("belge", "document", "dokuman"),
    "speak": ("konus", "hitap", "speak", "spoken"),
    "ceo": ("ceo", "benimle", "bana"),
    "customer": ("musteri", "customer", "client"),
    "product": ("urun", "product"),
    "test": ("test", "tests"), "harm": ("zarar", "harm"), "advertising": ("reklam", "advertising"),
    "language": ("dil", "dili", "dilde", "dilin", "turkce", "ingilizce", "english", "turkish", "language"),
    "handover": ("devir", "devr", "devral", "handover", "handoff"),
    "audit": ("denet", "denetim", "denetci", "audit", "refut"),
    "plan": ("plan", "plani", "planla", "plans"),
    "measure": ("olcum", "olcme", "measure", "dogrula", "verify"),
    "report": ("rapor", "report"), "table": ("tablo", "table"), "level": ("seviye", "level", "effort"),
    "approval": ("onay", "approval", "approve"), "design": ("tasarim", "design"),
    "revenue": ("gelir", "kazanc", "revenue"),
    "memory": ("hafiza", "bellek", "memory"), "social": ("sosyal", "social"),
    "media": ("medya", "media"), "mission": ("misyon", "mission"), "vision": ("vizyon", "vision"),
    "halal": ("helal", "halal"), "principle": ("ilke", "prensip", "principle"),
    "foundation": ("temel", "insaat", "foundation"), "security": ("guvenlik", "security"),
    "quality": ("kalite", "quality", "perfection", "mukemmel"),
    "roster": ("kadro", "roster"), "verification": ("dogrulama", "verification"),
    "gap": ("eksik", "gap"), "reanalysis": ("reanalysis", "yenidenanaliz"),
    "expectations": ("beklenti", "expectations"),
}
COUNTS = {"one", "two", "three", "four", "five"}
VERBISH = re.compile(r"(?:m[ae]k|yor\w*|[ae]c[ae]k\w*|m[iu]s\w*|d[iu]\w{0,3}|t[iu]\w{0,3}|l[ie]m|s[ie]n|"
                     r"[ae]l[ie]m|[iu]r(?:[iu]z|s[ie]n)?)$")
ROLES = {"lead", "writer", "helper", "audit"}
ALIASES = {alias: key for key, names in CONCEPTS.items() for alias in names}
IGNORE = set(("merhaba benim sizin neler gidiyor yeni bunu bunun buna nasil hangi simdi once sonra halen hala bugun zaman konu "
              "konuda isler tekrar devam devamli daha onceki demistim demistik karar kararimiz karari bizimle yerine hala daha yine ayni edelim icin "
              "gore neydi nedir gibi hakkinda olsun olan neden yapalim peki nerede neyle lutfen ederiz var "
              "anlamadim dedim nereden cikti olacak oluyor soyledim kime kimdir tamam tesekkurler sagol simdilik gunaydin "
              "tekrar merhaba iyi soylemistim buradan yapmistik dusunuyorsun sence tesekkur "
              "biraz birazdan istiyor istiyorum istiyoruz istedi gonderdi donerim cikiyorum aksam konusuruz "
              "degistirmek degistirsin degistirdi gorusecegim gorusuruz yarin "
              "kimde kimin kimi kimler kimse hangisi hangileri nereye neresi niye nicin ne zaman "
              "this that about what when which have should decision latest there earlier again from with does").split())


def follow_up(prompt):
    return bool(isinstance(prompt, str) and len(prompt) <= 160 and FOLLOW_UP.fullmatch(_normalize(prompt).strip()))


def _terms(words):
    result = set()
    for word in words:
        if word in IGNORE or word.isnumeric() and word not in ALIASES:
            continue
        if word in ALIASES:
            result.add(ALIASES[word])
        elif len(word) >= 4 or word in {"max", "3d", "api", "js"}:
            result.add(next((ALIASES[word[:n]] for n in range(8, 3, -1) if word[:n] in ALIASES), word))
    return result


@lru_cache(maxsize=2)
def ledger(raw):
    """Parse the committed ledger once per process; both lookups read the same entries."""
    return {key: (day, row) for key, day, row in _entries(raw)}


def _entries(raw):
    try:
        index = json.loads(raw)
    except (ValueError, RecursionError):
        return
    if not isinstance(index, dict) or len(index) > 4096:
        return
    today = date.today()
    for key, row in index.items():
        if not ID.fullmatch(key) or not isinstance(row, dict) or not isinstance(row.get("what"), str):
            continue
        try:
            day = date.fromisoformat(row.get("date"))
        except (TypeError, ValueError):
            continue
        if day > today or re.search(r"\b(?:v1|legacy|old build)\b", _normalize(key)):
            continue
        if all(len(v) <= 8192 for v in row.values() if isinstance(v, str)):
            yield key, day, row


def _match(terms, codes, label, body, strict=False):
    """Match literal topics or multiple words. A lone concept must occur in the label."""
    if not terms and not codes:
        return 0
    tokens = _normalize(label).split()
    if codes:
        # A named topic beats a passing mention in someone else's decision.
        named = set(CODE.findall(_normalize(label)))
        if not codes.intersection(named or CODE.findall(_normalize(body))):
            return 0
    title = _terms(tokens) & terms
    evidence = _normalize(body).split()
    found = title | (terms & {ALIASES.get(w, w) for w in evidence})
    if terms & COUNTS and terms & ROLES:
        if not (found & COUNTS and found & ROLES):
            return 0
        if title & COUNTS and title & ROLES:
            # A role with its count belongs together, even in a long spoken question.
            return 25 + 4 * len(title) + len(found - title)
    if not codes and len(found) < 2:
        if not title or title <= COUNTS | {"ceo"}:
            return 0
        if not (title <= CONCEPTS.keys() or len(terms) == 1 and len(next(iter(title))) >= 6):
            return 0
        # A lone label concept cannot speak for a decision when his sentence names another subject
        # (a noun, not a verb form) that the decision lacks: "müşteri adresini" is not every client rule.
        if strict and any(len(t) >= 5 and t not in CONCEPTS and not VERBISH.search(t) for t in terms - found):
            return 0
    return 1 + 4 * len(found) + 4 * len(title) + 8 * bool(codes.intersection(tokens))


def _guidance(texts, terms, codes):
    targets, markers = [], set()
    pointers = []
    routes = {}
    for path, text in texts.items():
        rule = DIRECTIVE.fullmatch(path) or path == MASTER
        if not (rule or path in (WISHES, CORE) or WORKFLOW.fullmatch(path)):
            continue
        labels = MARK.findall(text)
        markers.update(labels)
        if WORKFLOW.fullmatch(path):
            for label in labels:
                routes.setdefault(label, path)
        if not rule and path != WISHES:
            continue
        heading = path.rsplit("/", 1)[-1].removeprefix("00-CEO-DIRECTIVE-").removesuffix(".md")
        if rule:
            section_titles = " ".join(re.findall(r"^#{1,3} (.{1,120})$", text, re.M))
            weight = _match(terms, set(), heading, section_titles)
            if weight:
                main = _terms(_normalize(heading).split()[:1])
                targets.append((weight, bool(main & terms), bool(labels), path))
        elif _match(terms, codes, heading, text):
            pointers.append(path)
    if targets:
        pointers.insert(0, max(targets)[-1])
    return pointers, markers, routes


def _decisions(entries, terms, codes, markers, assigned, plan_codes):
    matches = {}
    related = {}
    links = {}
    scope = {}
    for key, (day, row) in entries.items():
        fields = [v for k, v in row.items() if isinstance(v, str) and
                  k in {"verbatim", "verbatim_2", "quote", "words", "conditions", "scope", "where"}]
        where = row.get("where") if isinstance(row.get("where"), str) else ""
        # A ledger label need not repeat the owning plan's board number.
        bound = {code for path, code in plan_codes.items() if path in where}
        score = _match(terms, codes, key, " ".join((row["what"], *fields, *sorted(bound))), strict=True)
        if assigned and any(p in where for p in assigned):
            score += 100
        # A standing decision can predate today's code. Only the ledger is searched
        # here. The separate historical file boundary applies to work notes.
        if score:
            matches[key] = (score + 2 * (key in markers), key in markers, day, where)
        if terms & ROLES:
            labels = _terms(_normalize(key).split())
            if labels & terms & ROLES:
                related[key] = (labels - COUNTS - ROLES - {"into", "from", "with", "only", "before", "after",
                                                          "when", "until", "other", "than", "every"}, day, where)
        scope[key] = set(CODE.findall(_normalize(key + " " + row["what"]))) | bound
        references = " ".join((row["what"], where, row["conditions"] if isinstance(row.get("conditions"), str) else ""))
        for ref in re.findall(r"\b[a-z0-9]+(?:-[a-z0-9]+)+\b", references):
            if ref != key and ref in entries:
                links.setdefault(ref, []).append(key)
                links.setdefault(key, []).append(ref)
    return matches, related, links, scope


def _select(entries, terms, codes, matches, related, links, scope):
    ranked = sorted(matches, key=lambda k: matches[k][:3], reverse=True)
    if terms & ROLES and not terms & COUNTS:
        # Keep a later scoped role change with the decision it amends. A
        # marker in the general workflow alone cannot displace that pair.
        subjects = terms - ROLES
        linked = [k for k in ranked if k in related and links.get(k)
                  and "work/jobs/" in matches[k][3]
                  and (not subjects or subjects & related[k][0])]
        if linked:
            first = max(linked, key=lambda k: (matches[k][2], matches[k][0]))
            ranked.remove(first)
            ranked.insert(0, first)
    if ranked and not codes:
        floor = matches[ranked[0]][0] - 5
        ranked = [k for k in ranked if matches[k][0] >= floor or matches[k][1]]
    # Keep explicit amendments and exceptions next to the strongest matches. Dates order
    # candidates with comparable evidence. They never decide which condition applies.
    selected = []
    for key in ranked:
        if key not in selected:
            selected.append(key)
        for other in links.get(key, ()):
            if other in selected or codes and scope[other] and codes.isdisjoint(scope[other]):
                continue
            day, row = entries[other]
            where = row.get("where") if isinstance(row.get("where"), str) else ""
            selected.append(other)
            matches.setdefault(other, (0, False, day, where))
        if key == ranked[0] and key in related and not links.get(key):
            subjects, start, _ = related[key]
            candidates = [(day, other, where) for other, (labels, day, where) in related.items()
                          if other not in selected and subjects & labels and day >= start]
            if candidates:
                day, other, where = max(candidates)
                selected.append(other)
                matches.setdefault(other, (0, False, day, where))
        if len(selected) >= 4 or (terms & COUNTS and terms & ROLES and len(selected) > 1):
            break
    return selected[:4]


def primary_sources(query, texts, plans, assignment=()):
    """Return labels and paths, never commands, decision text, or values from a private job."""
    if not query and not assignment:
        return []
    codes = set(CODE.findall(query))
    terms = _terms(CODE.sub(" ", query).split()[:64])
    if not terms & ROLES:
        terms.difference_update(COUNTS)
    if query.startswith("temel olarak "):
        terms.discard("foundation")
    if re.search(r"\b(?:mali|finansal|financial) (?:denet|audit)", query):
        terms.discard("audit")      # a financial audit is not the engineering auditor's subject
    assigned = [p for p in plans if any(p == path or p.startswith(path + "/") for path in assignment)]
    if not (terms or codes or assigned):
        return []
    pointers = sorted(assigned)[:2]
    if not codes and ({"calisma", "principle"} <= terms or
                      (re.search(r"\bnasil calis", query) and
                       re.search(r"\b(?:biz|bizim|sizinle|benimle|ceo|muhittin)\b", query))):
        pointers.extend(p for p in (CORE, WISHES, ".claude/skills/dxb-team3/SKILL.md") if p in texts)
    guidance, markers, routes = _guidance(texts, terms, codes)
    pointers.extend(guidance)
    entries = ledger(texts.get(LEDGER, ""))
    plan_codes = {}
    if codes:
        for path in plans:
            heading = texts.get(path, "")[:160].partition("\n")[0]
            match = re.match(r"^#\s+([BC]\d{1,4})\b", heading, re.I)
            if match:
                plan_codes[path] = match[1].lower()
    matches, related, links, scope = _decisions(entries, terms, codes, markers, assigned, plan_codes)
    choices = _select(entries, terms, codes, matches, related, links, scope)
    if choices:
        route = next((routes[k] for k in choices if k in routes), None)
        if route:
            pointers.append(route)
        names = [k if matches[k][2].isoformat() in k else f"{k} ({matches[k][2]})" for k in choices]
        pointers.append(LEDGER + " [" + ", ".join(names) + "]")
        wish_markers = set(MARK.findall(texts.get(WISHES, "")))
        for key in choices:
            source = matches[key][3]
            pointers.extend(p for p in plans if p in source)
            if WISHES in source or key in wish_markers:
                pointers.append(WISHES)
    return list(dict.fromkeys(pointers))[:7]
