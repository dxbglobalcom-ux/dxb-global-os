"""Owners from the committed records only (git HEAD): 114 board codes + 152 wishes bullets.
owners() -> list of dicts: id, kind ('board'|'wish'), line (cleaned board row / bullet), opening (row file head), chunks (list[str])."""
import re, subprocess, hashlib, json
from pathlib import Path
ROOT = Path("/home/dxb/DxB Global OS")
BOARD, WISHES = "board/00-BOARD-OPEN-WORK.md", "ceo/00-CEO-WISHES.md"
CODE = re.compile(r"^\| *([A-Z][0-9]+[a-z]?(?:-[a-z]+)?) *\|")

def git(*a):
    return subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, check=True).stdout

def show(path):
    try: return git("show", f"HEAD:{path}").decode("utf-8", "replace")
    except subprocess.CalledProcessError: return None

def tree_key():
    """Hash of the blob ids the owners are built from: changes iff an owner record changes."""
    out = git("ls-tree", "-r", "HEAD", "--", BOARD, WISHES, "board/rows/")
    return hashlib.sha1(out).hexdigest()[:12]

def clean(t):
    t = re.sub(r"<!--.*?-->", " ", t, flags=re.S)
    t = re.sub(r"Full record: board/rows/\S+", " ", t)
    t = re.sub(r"`[^`]*/[^`]*`", " ", t)           # file paths in backticks
    t = re.sub(r"\[\[([^\]]+)\]\]", r"\1", t)
    t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", t)   # md links -> label
    t = t.replace("**", "").replace("`", "").replace("*", "")
    t = re.sub(r"\s+", " ", t)
    return t.strip()

BOILER = re.compile(r"History, not the present|Moved off the board|Nothing below was edited|^<!-- HISTORY")

def chunk(text, size=600):
    paras = [clean(p) for p in re.split(r"\n\s*\n|\n(?=#)", text)]
    paras = [p for p in paras if len(p) > 25 and not BOILER.search(p)]
    out, cur = [], ""
    for p in paras:
        while len(p) > size * 1.5:                    # split long paragraph at a sentence end
            cut = p.rfind(". ", 0, size) + 1 or size
            out.append(p[:cut].strip()); p = p[cut:].strip()
        if cur and len(cur) + len(p) > size: out.append(cur); cur = p
        else: cur = (cur + " " + p).strip()
    if cur: out.append(cur)
    return out

def owners():
    res = []
    board = show(BOARD)
    for ln in board.splitlines():
        m = CODE.match(ln)
        if not m: continue
        code = m[1]
        cells = [c.strip() for c in ln.strip().strip("|").split(" | ")]
        dated = len(cells) > 1 and re.fullmatch(r"\d{4}-\d{2}-\d{2}.*", cells[1])
        rest = cells[2:] if dated else cells[1:]              # B rows carry a date column, C rows do not
        desc = clean(rest[0]) if rest else clean(ln)
        line = clean(" ".join(rest))
        rowf = show(f"board/rows/{code}.md") or ""
        body = "\n".join(l for l in rowf.splitlines() if not BOILER.search(l))
        title = clean(body.splitlines()[0].lstrip("# ")) if body.strip() else ""
        opening = clean(body)[:1500]
        chunks = chunk(desc, 600) + chunk(body, 600)[:40]
        res.append(dict(id=code, kind="board", line=line, desc=desc, title=title, opening=opening, chunks=chunks))
    wl = show(WISHES).splitlines()
    sec, sectitle = None, ""
    i = 0
    while i < len(wl):
        l = wl[i]
        if m := re.match(r"^## (\d+)\. (.*)", l): sec, sectitle = int(m[1]), m[2].strip()
        if l.startswith("- ") and sec is not None:
            text, j = l[2:], i + 1
            while j < len(wl) and wl[j].strip() and not wl[j].startswith(("- ", "#")):
                text += " " + wl[j].strip(); j += 1
            t = clean(text)
            res.append(dict(id=f"W{sec}:{i+1}", kind="wish", line=f"{sectitle}: {t}", desc=t, title=sectitle,
                            opening="", chunks=[f"{sectitle}: {t}"]))
        i += 1
    return res

if __name__ == "__main__":
    o = owners()
    print(len(o), sum(x["kind"] == "board" for x in o), sum(x["kind"] == "wish" for x in o), "chunks", sum(len(x["chunks"]) for x in o), "key", tree_key())
    import statistics
    print("board line chars median/max", statistics.median(len(x["line"]) for x in o if x["kind"]=="board"), max(len(x["line"]) for x in o))
