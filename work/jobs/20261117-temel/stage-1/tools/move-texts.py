#!/usr/bin/env python3
"""Moves the mechanical lines of foundation/tests after the chain's files change (temel stage 1, before piece 21).

It reads db/ and foundation/tests/ as they stood at --from (git archive of that revision: the state the tests were
last true for) and as they stand under --root, and makes, under foundation/tests/ only:
  A  every spelled applied= standing= functions= reference= that a registered run fixes (RUNS: each file's runs);
  B  each spelled line count that equals an expected text's own lines (LINE_COUNTS);
  C  the ledger positions of the fixture files, in the three snapshot texts and in the cases;
  D  every real schema file's ledger line (its position and SHA-256) in the three snapshot texts;
  E  every db function's body, comment and argument lines in each text that carries it, a changed signature carried
     over the function's other lines when its header and grants did not change; R  every vocabulary's rows.
A place it cannot settle with certainty it leaves as it is and lists under BY HAND, with the reason. Each derivation
of the texts is first run on the texts at --from with the files at --from: if it does not give them back byte for
byte, it moves nothing of that kind. Dry run by default; --write writes; --check exits 1 if anything would move or a
spelled value fits no rule. Python 3, standard library only.
"""
import argparse, collections, difflib, hashlib, io, json, pathlib, re, subprocess, sys, tarfile

T = "foundation/tests/"
TEXTS = {"real": T + "snapshot/expected/real.snapshot.txt", "fixture": T + "snapshot/expected/fixture.snapshot.txt",
         "b": T + "upgrade/expected/b.snapshot.txt"}

# B. A spelled count of lines and the text whose own lines it counts.
LINE_COUNTS = [("workers/fixtures/the-rows-that-stand.ts", r'EQUAL_TODAY = "SNAPSHOT_EQUAL lines=(\d+)"', TEXTS["real"]),
               ("outside/cases/the-build.ts", r'"OUTSIDE_EQUAL lines=(\d+)"', T + "outside/expected/real.outside.txt")]

# A. The runs each file spells, read from its cases (2026-12-15). S, F, V: the real chain's schema, function and
# reference files; C: the real functions the fixture chains carry (REAL_FUNCTION_FILES and every function a schema
# file makes in a first form, the-chain §8.2).
#   fresh        the real chain from nothing: applied=S standing=S functions=F reference=V
#   again        the real chain run again: applied=0, the rest as fresh
#   over N       the real chain over a root of its first N files: applied=S-N, the rest as fresh
#   fixture K A [R]  a fixture root, the real files and K of its own: standing=S+K functions=C+3 reference=V+R
#                (R=1 unless its own reference file is left out); applied=S+K from nothing, else A (a fixed span)
#   fixed ...    a root of fixed files, or a red run's count: the spelled values never follow the chain
#   unit         the file's own numbers (a unit test of the verdict): nothing follows the chain
RUNS = {
    "auditor/cases/the-chains-proof.ts": "fixed a0",
    "bench-command/fixtures/the-model.ts": "fixed a7 s7 f2 r0",
    "bench-command/fixtures/the-run.ts": "fixed a7 s7 f2 r0",
    "bench-command/fixtures/the-ways.ts": "fixed a7 s7 f2 r0",
    "bench-command/the-whole.test.ts": "fixed a7 s7 f2 r0",
    "bench/planted-on-the-logins.test.ts": "fixed a0",
    "bench/the-ceo-step-proves-what-it-binds.test.ts": "fixed a8 s8 f3 r0; over 8; again",
    "chain/answer.test.ts": "unit",
    "clock/on-a-platform-closed-to-public.test.ts": "fixed a5; over 5",
    "identity/the-ninth-file-on-a-fresh-instance.test.ts": "fixed a9; over 9",
    "liveness/cases/the-chain-again.ts": "again",
    "liveness/on-a-fresh-instance.test.ts": "fresh",
    "outside/cases/pinned-limits.ts": "fixture 5 1",
    "outside/cases/the-build.ts": "over 2; fixture 2 2; fixture 3 1; fixture 4 1",
    "outside/cases/the-third-file-on-shapes.ts": "fixed a2 s2; fixed a0; over 2",
    "outside/cases/the-third-file.ts": "fixed a2 s2",
    "passes/answer.test.ts": "unit",
    "principals/cases/the-chain-again.ts": "again",
    "principals/fixtures/the-runs.ts": "fixed r0",
    "principals/on-a-fresh-instance.test.ts": "fresh",
    "principals/upgraded.test.ts": "fixed a7 s7 f2 r0; over 7",
    "roles/cases/again.ts": "fixed a0",
    "roles/cases/what-a-login-can-do.ts": "fixed a0",
    "separation/cases/attempts-without-a-privilege.ts": "fixed a0",
    "separation/cases/text-clean.ts": "fresh",
    "separation/cases/the-third-file.ts": "fixed a2 s2; fixed a1 s3",
    "shape/cases/the-vocabularies.ts": "again; fixed a0",
    "shape/the-owner-alone-and-the-vocabularies-on-a-fresh-instance.test.ts": "fresh",
    "snapshot/a-file-left-out.test.ts": "fixture 1 fresh; fixed a1; fixture 2 0 0; fixture 2 0",
    "snapshot/cases/clean.ts": "fresh",
    "snapshot/cases/routines-policies-grants.ts": "fixture 2 0",
    "snapshot/cases/the-fixture.ts": "fixture 2 2",
    "snapshot/cases/the-vocabulary-extension-outside.ts": "fixture 2 0",
    "snapshot/cases/what-the-chain-does-not-see.ts": "fixed a0",
    "snapshot/fixtures/the-chains.ts": "fixed a11",  # a measurement of 2026-12-08, said in a comment
    "tells/cases/a-word-an-event-names.ts": "fixed a0",
    "tells/the-log-over-file-fifteen-on-a-fresh-instance.test.ts": "fixed a15 s15 r4; over 15",
    "upgrade/clean.test.ts": "fixture 3 fresh; fixture 4 1",
    "upgrade/upgraded.test.ts": "fixture 2 fresh; fixed a0; fixture 3 1; fixture 4 1",
    "workers/a-rule-a-standing-row-breaks-on-a-fresh-instance.test.ts": "fixed a0",
    "workers/fixtures/the-rows-that-stand.ts": "fixed a11 s11 f4 r3; over 11",
    "workers/the-owner-alone-and-what-stays-open-on-a-fresh-instance.test.ts": "fresh",
}
KEYS = ("applied", "standing", "functions", "reference")
SPELLING = re.compile(r"\b(?:applied|standing|functions|reference)=\d+(?: (?:applied|standing|functions|reference)=\d+)*\b")


def run(spec):
    """One run as {key: (count, offset)}: its value is counts[count] + offset (count None: the offset alone)."""
    w = spec.split()
    real = {"standing": ("S", 0), "functions": ("F", 0), "reference": ("V", 0)}
    if w[0] == "fresh": return {"applied": ("S", 0), **real}
    if w[0] == "again": return {"applied": (None, 0), **real}
    if w[0] == "over": return {"applied": ("S", -int(w[1])), **real}
    if w[0] == "fixture":
        k = int(w[1])
        return {"applied": ("S", k) if w[2] == "fresh" else (None, int(w[2])), "standing": ("S", k),
                "functions": ("C", 3), "reference": ("V", int(w[3]) if len(w) > 3 else 1)}
    return {next(x for x in KEYS if x[0] == t[0]): (None, int(t[1:])) for t in w[1:]}  # fixed a7 s7 f2 r0


def value(rule, counts): return (counts[rule[0]] if rule[0] else 0) + rule[1]


# ---- the two states -------------------------------------------------------------------------------------------
class State:
    """db/ and foundation/tests/ at one moment, as repository paths to bytes."""

    def __init__(self, files):
        self.files = files
        names = lambda d, pat: sorted(p[len(d):] for p in files if p.startswith(d) and re.fullmatch(pat, p[len(d):]))
        self.schema = names("db/schema/", r"[0-9]{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.sql")
        self.vocabularies = names("db/reference/", r"[a-z][a-z0-9_]*\.json")
        self.fn = {f[:-4]: Function(f[:-4], self.text("db/functions/" + f))
                   for f in names("db/functions/", r"[a-z][a-z0-9_]{0,62}\.sql")}
        listed = re.search(r"REAL_FUNCTION_FILES = \[([^\]]*)\]", self.text(T + "snapshot/fixtures/the-chains.ts") or "")
        self.first_forms = {n for f in self.schema
                            for n in re.findall(r"create (?:or replace )?function os\.(\w+)", self.text("db/schema/" + f))}
        listed = set(re.findall(r'"(\w+)\.sql"', listed[1])) if listed else set()
        self.carried = (listed | self.first_forms) & set(self.fn)
        guards = sum(f.returns == "pg_catalog.trigger" for f in self.fn.values())
        real = self.text(TEXTS["real"]) or ""
        self.counts = {"S": len(self.schema), "F": len(self.fn), "V": len(self.vocabularies), "C": len(self.carried),
                       "guards": guards, "doors": len(self.fn) - guards,
                       "functions of the three schemas": len(re.findall(r"^function ", real, re.M)),
                       "relations": len(re.findall(r"^relation ", real, re.M))}

    def text(self, path):
        b = self.files.get(path)
        return None if b is None else b.decode()


def read_root(root):
    return {p.relative_to(root).as_posix(): p.read_bytes()
            for top in ("db", "foundation/tests") for p in (root / top).rglob("*") if p.is_file()}


def read_rev(git, rev):
    tar = subprocess.run(["git", "-C", str(git), "archive", rev, "db", "foundation/tests"], capture_output=True,
                         check=True).stdout
    with tarfile.open(fileobj=io.BytesIO(tar)) as t:
        return {m.name: t.extractfile(m).read() for m in t.getmembers() if m.isfile()}


# ---- a function file and the lines it fixes in a text (E) -----------------------------------------------------
# The catalogue's spelling of an argument type: (as a signature prints it, as a comment's object prints it) — only
# the four the committed texts show in both places (measured 2026-12-15); any other type leaves the function by hand.
TYPES = {"pg_catalog.text": ("text", "pg_catalog.text"), "pg_catalog.uuid": ("uuid", "pg_catalog.uuid"),
         "pg_catalog.jsonb": ("jsonb", "pg_catalog.jsonb"), "pg_catalog.bool": ("boolean", "boolean")}
DECL = re.compile(r"create or replace function os\.(\w+)\((.*?)\)\s+returns (\S+)(.*?)\bas \$(\w*)\$(.*?)\$\5\$;(.*)", re.S)
DERIVED = ("function-body", "comment function", "function-arguments")   # from the file alone
CATALOGUE = ("function", "function-setting", "grant function")         # the server's; carried, never made


class Function:
    def __init__(self, name, sql):
        m = DECL.search(sql)
        self.ok = bool(m and m[1] == name)
        self.returns = None   # a file the pattern does not read is still counted, and goes by hand
        if not self.ok: return
        args = [a.split() for a in m[2].split(",")] if m[2].strip() else []
        self.signature, self.returns = " ".join(m[2].split()), m[3]
        self.header, self.body = " ".join(m[4].split()), m[6]
        c = re.search(r"comment on function os\.\w+\(.*?\) is '((?:[^']|'')*)';", m[7], re.S)
        self.comment = c[1].replace("''", "'") if c else None
        self.grants = sorted(" ".join(g.split()) for g in re.findall(r"grant execute on function os\.\w+\(.*?\) to ([^;]+);", m[7]))
        self.typed = all(len(a) == 2 and a[1] in TYPES for a in args)
        if self.typed:
            self.head = f"os.{name}({','.join(TYPES[t][0] for _, t in args)})"
            self.qhead = f"os.{name}({','.join(TYPES[t][1] for _, t in args)})"
            self.arguments = ", ".join(f"{a} {TYPES[t][0]}" for a, t in args)

    def lines(self, head=None, qhead=None, arguments=None):
        head, qhead = head or self.head, qhead or self.qhead
        arguments = self.arguments if arguments is None else arguments
        said = lambda t: t.replace("\\", "\\\\")   # the snapshot writes a backslash twice
        out = [f"function-body {head} {i:05d}|{said(l)}" for i, l in enumerate(self.body.split("\n"), 1)]
        if self.comment is not None:
            out += [f"comment function {qhead} {i:05d}|{said(l)}" for i, l in enumerate(self.comment.split("\n"), 1)]
        return out + ([f"function-arguments {head} {arguments}"] if arguments else [])


def kind_of(line):
    for k in ("grant function", "comment function"):
        if line.startswith(k + " "): return k
    return line.split(" ", 1)[0]


def owned(lines, name):
    return [l for l in lines if re.match(rf"(?:function|function-arguments|function-setting|function-body|grant function"
                                         rf"|comment function) os\.{name}\(", l)]


def head_in(line):
    return re.search(r"os\.\w+\([^)]*\)", line)[0]


# ---- the rebuild of one text, from one state ------------------------------------------------------------------
def rebuild(lines, key, now, then, hand, where):
    """The text's lines (after its first) as `now` fixes them; `then` says which functions and vocabularies changed.
    Returns the new lines, or raises Unsure(kind, reason) where a derivation cannot be trusted."""
    out = list(lines)
    # D and C: the ledger. Real files at their positions with their hashes; the fixture's own after them, in order.
    real = set(now.schema) | set(then.schema)
    ledger = [l for l in out if l.startswith("ledger ")]
    own = sorted((l.split(" ")[2], l.split(" ", 3)[3]) for l in ledger if l.split(" ")[2] not in real | {"(ledger)"})
    made = [l for l in ledger if l.split(" ")[2] == "(ledger)"]
    made += [f"ledger {i} {f} schema {hashlib.sha256(now.files['db/schema/' + f]).hexdigest()} runner 1"
             for i, f in enumerate(now.schema, 1)]
    made += [f"ledger {len(now.schema) + i} {f} {rest}" for i, (f, rest) in enumerate(own, 1)]
    out = [l for l in out if not l.startswith("ledger ")] + made
    # E: every db function the text carries — every one in the real text; in a fixture text those it holds or carries.
    for name in sorted(set(now.fn) | set(then.fn)):
        mine, fn, old = owned(out, name), now.fn.get(name), then.fn.get(name)
        if fn is None:
            out = [l for l in out if l not in mine]
            continue
        if not (key == "real" or name in now.carried or mine): continue
        if not fn.ok: raise Unsure("E", f"db/functions/{name}.sql: its declaration is not read")
        if fn.typed:
            new = fn.lines()
        elif old and old.ok and old.signature == fn.signature and mine:   # the head stands in the text
            body = [l for l in mine if l.startswith("function-body ")]
            com = [l for l in mine if l.startswith("comment function ")]
            arg = [l for l in mine if l.startswith("function-arguments ")]
            new = fn.lines(head_in(body[0]), head_in(com[0]) if com else None,
                           arg[0].split(") ", 1)[1] if arg else "")
        else:
            hand.append(Hand(where, None, f"os.{name}: an argument type this script cannot spell; every line of the "
                                          f"function is the catalogue's", red=False))
            continue
        cat = [l for l in mine if kind_of(l) in CATALOGUE]
        head = head_in(new[0])
        if cat and any(head_in(l) != head for l in cat):
            if old and old.ok and (old.returns, old.header, old.grants) == (fn.returns, fn.header, fn.grants):
                cat = [l.replace(head_in(l), head, 1) for l in cat]
            else:
                hand.append(Hand(where, None, f"os.{name}: signature and header or grants changed — its function, "
                                              f"function-setting and grant lines", red=False))
        elif not cat:
            hand.append(Hand(where, None, f"os.{name}: new in this text — its function, function-setting and grant "
                                          f"lines are the catalogue's (expected: function {head} … ; function-setting "
                                          f"{head} search_path=pg_catalog, pg_temp; grant function {head} to os_owner "
                                          f"EXECUTE option f by os_owner stored"
                                          + "".join(f"; grant to {g}" for g in fn.grants) + ")", red=False))
        out = [l for l in out if l not in mine] + new + cat
    # R: every vocabulary's rows, where the text holds the table's columns and the file names exactly them.
    for v in sorted(set(now.vocabularies) | set(then.vocabularies)):
        table = v[:-5]
        prefix = f"reference os.{table} "
        mine = [l for l in out if l.startswith(prefix)]
        if v not in now.vocabularies:
            out = [l for l in out if l not in mine]
            continue
        rows = json.loads(now.text("db/reference/" + v))
        columns = {l.split(" ")[3] for l in out if l.startswith(f"column os.{table} ")}
        if rows and not columns:
            hand.append(Hand(where, None, f"os.{table}: its rows, once the table's lines stand in the text", red=False))
            continue
        if any(set(r) != columns or not all(isinstance(x, str) and re.fullmatch(r'[^\x00-\x1f"\\]*', x)
                                            for x in r.values()) for r in rows):
            raise Unsure("R", f"db/reference/{v}: a row whose columns or values this script cannot print")
        out = [l for l in out if l not in mine] + [prefix + jsonb(r) for r in rows]
    return sorted(out)


def jsonb(row):
    """A row as jsonb prints it: keys by length, then by bytes; ', ' and ': ' between."""
    keys = sorted(row, key=lambda k: (len(k.encode()), k.encode()))
    return "{" + ", ".join(f"{json.dumps(k, ensure_ascii=False)}: {json.dumps(row[k], ensure_ascii=False)}" for k in keys) + "}"


class Unsure(Exception): pass


Move = collections.namedtuple("Move", "path line old new cls")
Hand = collections.namedtuple("Hand", "path line reason red")


def text_moves(now, then, hand):
    """The three texts made from `now`, each derivation first proven on the texts at --from with the files then."""
    moves, made = [], {}
    for key, path in TEXTS.items():
        cur, was = now.text(path), then.text(path)
        if cur is None: continue
        try:
            if was is not None:
                first, *lines = was.split("\n")
                proof = rebuild(lines[:-1], key, then, then, [], path)
                if proof != lines[:-1]:
                    gone = sorted(set(lines[:-1]) - set(proof))[:1] + sorted(set(proof) - set(lines[:-1]))[:1]
                    raise Unsure("D/E", f"at --from the files do not give this text back: {gone}")
            first, *lines = cur.split("\n")
            new = rebuild(lines[:-1], key, now, then, hand, path)
        except Unsure as e:
            hand.append(Hand(path, None, f"nothing of it moved ({e.args[0]}): {e.args[1]}", red=True))
            continue
        made[path] = "\n".join([first] + new) + "\n"
        old = lines[:-1]
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, old, new, autojunk=False).get_opcodes():
            if op == "equal": continue
            a, b = old[i1:i2], new[j1:j2]
            for k in range(max(len(a), len(b))):
                o, n = (a[k] if k < len(a) else None), (b[k] if k < len(b) else None)
                cls = {"ledger": "D", "reference": "R"}.get(kind_of(o or n), "E")
                if cls == "D" and (o or n).split(" ")[2][:1] == "9": cls = "C"
                moves.append(Move(path, i1 + min(k, len(a)) + 2, o, n, cls))
    return moves, made


# ---- the cases (A, B, C and the words) -------------------------------------------------------------------------
def aligned(cur, was):
    """For each line of the current file, the index of the same line in the file at --from, where it can be told."""
    at = {}
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, was, cur, autojunk=False).get_opcodes():
        if op == "equal" or (op == "replace" and i2 - i1 == j2 - j1):
            at.update({j1 + k: i1 + k for k in range(j2 - j1)})
    return at


def spelled(s):
    return {k: int(v) for k, v in (t.split("=") for t in s.split())}


def settle_a(rel, current, before, now, then):
    """A: the value the file's runs give this spelling, or a reason it has none."""
    runs = [run(r) for r in RUNS[rel].split(";")]
    fits = lambda r, c: all(k in r and value(r[k], c) == v for k, v in current.items())
    moved = {(k, value(r[k], now.counts)) for r in runs if fits(r, then.counts) for k in current}
    kept = {(k, value(r[k], now.counts)) for r in runs if fits(r, now.counts) for k in current}
    if moved and kept and moved != kept and before is not None:   # told apart by the line at --from
        moved, kept = (moved, set()) if before == current else (set(), kept)
    found = moved | kept
    if not found: return None, "no run of this file gives these values, at --from or now"
    if len({k for k, _ in found}) != len(found): return None, "two runs of this file give different values"
    return dict(found), None


WORDS = {}
for n, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
                      "sixteen seventeen eighteen nineteen".split()):
    WORDS[w] = n
    WORDS[{1: "first", 2: "second", 3: "third", 5: "fifth", 8: "eighth", 9: "ninth", 12: "twelfth"}.get(n, w + "th")] = n
for t, w in zip(range(20, 100, 10), "twenty thirty forty fifty sixty seventy eighty ninety".split()):
    WORDS[w], WORDS[w[:-1] + "ieth"] = t, t
    for u in range(1, 10):
        unit = [k for k, v in WORDS.items() if v == u]
        WORDS[f"{w}-{unit[0]}"], WORDS[f"{w}-{unit[1]}"] = t + u, t + u


ORDINALS = {w for w in WORDS if w.endswith(("th", "first", "second", "third"))}
# What a word must stand beside (three words before it to three after) to be read as the count it equals.
NOUNS = {"S": r"schema|files?$|real$|chain$|ledger$", "F": r"function|files$|doors?$", "V": r"vocabular|reference|real$|chain$",
         "C": r"function|real$|chain$|setting|doors?$|guards?$", "guards": r"guards?$", "doors": r"doors?$",
         "functions of the three schemas": r"function|definition", "relations": r"relation",
         "a fixture root's files": r"files?$|names$|ledger$|real$"}


def case_moves(now, then, made, hand):
    moves, written = [], {}
    old_names = set(then.schema) | set(now.schema)
    d_s = now.counts["S"] - then.counts["S"]
    watched = collections.defaultdict(list)   # a count that moved, by its value at --from: (what it counts, nouns)
    for name, n in then.counts.items():
        if now.counts[name] != n and name not in ("functions of the three schemas", "relations"):
            watched[n].append((f"{name} {n}→{now.counts[name]}", NOUNS[name]))
    for k in range(1, 6) if d_s else ():
        watched[then.counts["S"] + k].append((f"a fixture root's files {then.counts['S'] + k}→{now.counts['S'] + k}",
                                              NOUNS["a fixture root's files"]))
    for name in ("functions of the three schemas", "relations"):
        if (name == "relations" and new_relations(now, then)) or (name != "relations" and now.counts["F"] != then.counts["F"]):
            watched[then.counts[name]].append((f"{name} {then.counts[name]}", NOUNS[name]))
    for path in sorted(p for p in now.files if p.startswith(T) and p.endswith(".ts")):
        rel, cur_text = path[len(T):], now.text(path)
        cur, was = cur_text.split("\n"), (then.text(path) or "").split("\n")
        at = aligned(cur, was)
        lines = list(cur)
        for i, line in enumerate(cur):
            before = was[at[i]] if i in at else None
            # A
            spans = list(SPELLING.finditer(line))
            olds = list(SPELLING.finditer(before)) if before is not None else []
            for j, m in enumerate(reversed(spans)):
                if rel not in RUNS:
                    if now.counts != then.counts: hand.append(Hand(path, i + 1, f"'{m[0]}': this file has no registered runs", red=True))
                    continue
                if RUNS[rel] == "unit": continue
                current = spelled(m[0])
                prior = spelled(olds[len(spans) - 1 - j][0]) if len(olds) == len(spans) else None
                new, why = settle_a(rel, current, prior, now, then)
                if why: hand.append(Hand(path, i + 1, f"'{m[0]}': {why}", red=True)); continue
                text = " ".join(f"{k}={new[k]}" for k in current)
                if text != m[0]:
                    moves.append(Move(path, i + 1, m[0], text, "A"))
                    lines[i] = lines[i][:m.start()] + text + lines[i][m.end():]
            # C: a fixture file's ledger position, or the last position a sentence names, follows the real files.
            for m in reversed(list(re.finditer(r"\bledger (\d+) (?:to ledger (\d+)|(\S+))", lines[i]))):
                g = 2 if m[2] else 1
                if m[3] and m[3].rstrip('",`') in old_names: continue
                n = int(m[g])
                prior = re.findall(r"\bledger (\d+) (?:to ledger (\d+)|\S+)", before) if before is not None else []
                k = len(re.findall(r"\bledger (\d+) (?:to ledger (\d+)|\S+)", lines[i][:m.start()]))
                p = int(prior[k][g - 1]) if k < len(prior) else None
                floor = then.counts["S"] if g == 2 else then.counts["S"] + 1
                if p is None:
                    if n >= floor and d_s: hand.append(Hand(path, i + 1, f"'{m[0]}': no line at --from to count from", red=True))
                elif n == p and p >= floor and d_s:
                    moves.append(Move(path, i + 1, m[0], m[0].replace(m[g], str(n + d_s), 1), "C"))
                    lines[i] = lines[i][:m.start(g)] + str(n + d_s) + lines[i][m.end(g):]
                elif n != p and n != p + d_s:
                    hand.append(Hand(path, i + 1, f"'{m[0]}': {p} at --from, neither kept nor moved by {d_s}", red=True))
            # The words: a count that moved, spelled as a word beside what it counts, is listed, never moved.
            words = re.findall(r"[a-z]+(?:-[a-z]+)?", lines[i].lower())
            for k, w in enumerate(words):
                near = words[max(0, k - 3):k] + words[k + 1:k + 4]
                said = [what for what, nouns in watched.get(WORDS.get(w), []) if any(re.match(nouns, x) for x in near)
                        or (what.startswith("S ") and w in ORDINALS)]   # an ordinal of the file count is a file
                if said: hand.append(Hand(path, i + 1, f"the word '{w}' may spell {' or '.join(said)}", red=False))
        # B
        for f, pattern, text in LINE_COUNTS:
            if rel != f: continue
            n = (made.get(text) or now.text(text) or "").count("\n")
            for i, line in enumerate(lines):
                m = re.search(pattern, line)
                if m and int(m[1]) != n:
                    moves.append(Move(path, i + 1, m[0], m[0].replace(m[1], str(n)), "B"))
                    lines[i] = line[:m.start(1)] + str(n) + line[m.end(1):]
        if lines != cur: written[path] = "\n".join(lines)
    return moves, written


# ---- what only a hand can write --------------------------------------------------------------------------------
def new_relations(now, then):
    names = []
    for f in sorted(set(now.schema) - set(then.schema)):
        sql = now.text("db/schema/" + f)
        names += re.findall(r"create (?:unlogged )?(?:table|view|sequence|materialized view) (?:if not exists )?(os\w*\.\w+)", sql)
    return names


def reminders(now, then, hand):
    tests = {p[len(T):]: now.text(p) for p in now.files if p.startswith(T) and p.endswith(".ts")}

    def remind(rel, reason, names=(), red=False):
        text = tests.get(rel)
        if text is not None and names and all(n in text for n in names): return
        line = next((i + 1 for i, l in enumerate((text or "").split("\n")) if any(n in l for n in names)), None)
        hand.append(Hand(T + rel, line, reason, red))

    new_files = sorted(set(now.schema) - set(then.schema))
    for f in sorted(set(then.schema) - set(now.schema)):
        hand.append(Hand("db/schema/" + f, None, "a schema file left the chain: every count and text is the hand's", True))
    for f in sorted(set(now.schema) & set(then.schema)):
        if now.files["db/schema/" + f] != then.files["db/schema/" + f]:
            sha = hashlib.sha256(then.files["db/schema/" + f]).hexdigest()
            for rel, text in tests.items():
                if sha in text: remind(rel, f"{f}: its SHA-256 at --from ({sha[:12]}…) is spelled here")
    for f in new_files:
        sql = now.text("db/schema/" + f)
        objects = sorted(set(re.findall(r"create (?:unique )?(?:unlogged )?(?:table|view|sequence|index|trigger|policy|type|domain)"
                                        r" (?:if not exists )?([\w.]+)", sql)
                             + [f"column {c}" for c in re.findall(r"add column (?:if not exists )?(\w+)", sql)]
                             + [f"constraint {c}" for c in re.findall(r"constraint (\w+)", sql)]))
        for path in TEXTS.values():
            hand.append(Hand(path, None, f"{f}: the catalogue's lines of what it makes — {', '.join(objects) or 'nothing named'}"
                                         f"; its grants, comments, owners and triggers' 'enabled' letters", False))
        remind("snapshot/fixtures/the-chains.ts", f"REAL_SCHEMA_FILES takes {f}", [f])
        remind("outside/cases/the-texts.ts", f"the further root's file names take {f}", [f])
        remind("workers/the-rows-that-stand-without-the-bench.test.ts", f"the ledger lines only today's text holds take {f}", [f])
        hand.append(Hand(T + "outside/expected/real.outside.txt", None, f"{f}: a line for whatever it does outside the covered schemas", False))
        hand.append(Hand(T + "separation/expected/real.separation.txt", None, f"{f}: a line for every grant, owner or dependency across the line", False))
        if re.search(r"\binsert into\b|\bupdate os\.", sql):
            for rel in ("principals/expected/real.clean.rows.txt", "principals/expected/real.upgraded.rows.txt",
                        "principals/expected/real.upgrade.difference.txt"):
                hand.append(Hand(T + rel, None, f"{f} writes rows: the rows' texts", False))
        if re.search(r"generated (?:always|by default) as identity|\bserial\b|create sequence", sql):
            for rel in ("upgrade/expected/a.rows.txt", "upgrade/expected/b.rows.txt", "principals/expected/real.clean.rows.txt",
                        "principals/expected/real.upgraded.rows.txt"):
                hand.append(Hand(T + rel, None, f"{f} makes a sequence: where it stands, in the rows' texts", False))
            for rel, text in tests.items():   # bench-command's are a model of the anchor's run: they never follow
                for i, l in enumerate(text.split("\n") if not rel.startswith("bench-command/") else []):
                    if re.search(r"sequences=\d|ROWS_KEPT rows=\d|expectKept\(.*\d|linesIn\(|"
                                 r"\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) sequences?\b", l):
                        hand.append(Hand(T + rel, i + 1, f"{f} makes a sequence: a spelled count of sequences or kept rows", False))
        for name in re.findall(r"create (?:or replace )?function os\.(\w+)", sql):
            if any(re.search(rf"create (?:or replace )?function os\.{name}\b", then.text("db/schema/" + g)) for g in then.schema):
                for rel in ("law/without-the-bench.test.ts", "fixed/without-the-bench.test.ts", "tells/without-the-bench.test.ts"):
                    hand.append(Hand(T + rel, None, f"{f} says the guard os.{name} again: the first-form cases (R2 §5 H)", True))
    if new_relations(now, then):
        for rel in ("auditor/fixtures/the-lists.ts", "auditor/fixtures/the-rows.ts", "auditor/fixtures/the-kept-rows.ts",
                    "auditor/fixtures/the-keepers.ts", "tells/cases/the-log-kept.ts", "auditor/cases/it-reads.ts"):
            hand.append(Hand(T + rel, None, f"the new relations {', '.join(new_relations(now, then))}: the auditor's lists, "
                                            f"its plant and the keepers' reach", False))
    for name in sorted(set(now.fn) ^ set(then.fn)):
        f, verb = name + ".sql", ("takes" if name in now.fn else "gives up")
        remind("tells/fixtures/the-function-files.ts", f"the list of function files {verb} {f}", [f'"{f}"'] if name in now.fn else [])
        remind("liveness/fixtures/house-form.ts", f"a line for os.{name} ({verb})", [f"os.{name}"] if name in now.fn else [])
        remind("auditor/fixtures/the-routines.ts", f"FUNCTIONS {verb} os.{name}", [f'"{name}"'] if name in now.fn else [])
        remind("auditor/fixtures/the-writes.ts", f"os.{name}'s answer to a NULL call ({verb})", [name] if name in now.fn else [])
        remind("separation/cases/text-definer.ts", f"the count of definer routines ({verb} os.{name})")
        if name in now.carried:
            remind("snapshot/fixtures/the-chains.ts", f"REAL_FUNCTION_FILES takes {f} (a schema file's object rests on it)", [f'"{f}"'])
        elif name in now.fn:
            remind("snapshot/fixtures/outward.ts" if f"os.{name}(" in tests.get("snapshot/fixtures/outward.ts", "") else
                   "snapshot/fixtures/the-chains.ts", f"the doors dropped before the fixture chain take os.{name}", [name])
    for name in sorted(set(now.fn) & set(then.fn)):
        a, b = then.fn[name], now.fn[name]
        if a.ok and b.ok and a.signature != b.signature:
            for rel, text in tests.items():
                # Test once per file. A direct call also entails the word boundary before '('.
                if not re.search(rf"\b{name}\b", text): continue
                for i, l in enumerate(text.split("\n")):
                    if re.search(rf"\b{name}\(", l) or (re.search(r"\barguments?\b", l)
                                                         and re.search(r"\b(?:writer|door|signature)\b", l)):
                        hand.append(Hand(T + rel, i + 1, f"os.{name}'s signature changed: a spelling of it or of its arguments", False))
    for v in sorted(set(now.vocabularies) ^ set(then.vocabularies)):
        remind("snapshot/fixtures/the-chains.ts", f"REAL_REFERENCE_FILES {'takes' if v in now.vocabularies else 'gives up'} {v}",
               [v] if v in now.vocabularies else [])
    if "event_types.json" in now.vocabularies and now.text("db/reference/event_types.json") != then.text("db/reference/event_types.json"):
        words = [r["slug"] for r in json.loads(now.text("db/reference/event_types.json"))]
        remind("tells/fixtures/the-catalogue.ts", "THE_WORDS, equal to db/reference/event_types.json", [f'"{w}"' for w in words])
        taken = re.findall(r'"([^"]+)"', (re.search(r"const TAKEN = \[([^\]]*)\]", tests.get("tells/cases/the-catalogue.ts", "")) or ["", ""])[1])
        for w in sorted(set(words) & set(taken)):
            hand.append(Hand(T + "tells/cases/the-catalogue.ts", None, f"the word {w} is one the case takes (TAKEN)", True))


# ---- the call ----------------------------------------------------------------------------------------------------
def main():
    here = pathlib.Path(__file__).resolve().parent
    top = subprocess.run(["git", "-C", str(here), "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip()
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--root", default=top, help="the repository root whose foundation/tests move (default: this one)")
    ap.add_argument("--from", dest="rev", required=True, help="the revision the tests were last true for")
    ap.add_argument("--git", help="the repository --from is read from (default: --root when it is one, else this one)")
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--write", action="store_true")
    mode.add_argument("--check", action="store_true")
    a = ap.parse_args()
    root = pathlib.Path(a.root).resolve()
    git = a.git or (root if (root / ".git").exists() else top)
    now, then = State(read_root(root)), State(read_rev(git, a.rev))
    hand = []
    moves, made = text_moves(now, then, hand)
    more, written = case_moves(now, then, made, hand)
    reminders(now, then, hand)
    moves += more
    for m in moves:
        print(f"{m.cls} {m.path}:{m.line} {m.old if m.old is not None else '(none)'} -> {m.new if m.new is not None else '(none)'}")
    seen = set()
    for h in hand:
        if h in seen: continue
        seen.add(h)
        print(f"BY HAND {h.path}{':' + str(h.line) if h.line else ''} {h.reason}")
    counts = collections.Counter(m.cls for m in moves)
    red = sum(h.red for h in seen)
    print(f"MOVES {len(moves)} ({', '.join(f'{k}={counts[k]}' for k in sorted(counts)) or 'none'}) BY_HAND {len(seen)} "
          f"UNSETTLED {red} from={a.rev} S={then.counts['S']}->{now.counts['S']} F={then.counts['F']}->{now.counts['F']} "
          f"V={then.counts['V']}->{now.counts['V']} C={then.counts['C']}->{now.counts['C']}")
    if a.write:
        for path, text in {**made, **written}.items():
            (root / path).write_text(text)
    if a.check and (moves or red): sys.exit(1)


if __name__ == "__main__":
    main()
