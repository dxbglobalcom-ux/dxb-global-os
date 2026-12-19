"""Compact index for the Claude candidate: one line per owner, '<id>: <gist>' (English, from the committed records), built by script."""
import re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import owners as O
def board_gist(o):
    d = o["desc"]
    closed = d.startswith("✓")
    if closed:   # drop the closing note and his quote; keep what the row was about
        raw = O.show(O.BOARD)
        cell = next(l for l in raw.splitlines() if re.match(r"^\| *%s *\|" % re.escape(o["id"]), l))
        if "<!-- HISTORY -->" in cell: d = O.clean(cell.split("<!-- HISTORY -->", 1)[1].split(" | ")[0])
    t = o["title"]
    t = "" if (not t or "full record" in t.lower()) else re.sub(r"^\S+ — ", "", t)
    g = (t + ": " if t else "") + d
    return ("[closed] " if closed else "") + g[:200].rsplit(" ", 1)[0]
def build():
    out = []
    for o in O.owners():
        g = board_gist(o) if o["kind"] == "board" else o["line"][:200].rsplit(" ", 1)[0]
        out.append(f"{o['id']}: {g}")
    return "\n".join(out)
if __name__ == "__main__":
    s = build(); p = Path(__file__).parent / "index" / "gists.txt"; p.write_text(s + "\n")
    print(p, len(s), "chars", len(s.splitlines()), "lines")
