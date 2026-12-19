"""D2. For the explicit --proposal command: local gemma+bge fusion shortlists the top 10 owners (no threshold), then the account's
Claude Haiku (installed CLI, no tools/settings/MCP, temp dir) picks the owners among them or answers NONE.
The shortlist is sent as '<id>: <first 400 chars of the record line>'."""
import re, sys
from pathlib import Path
import fuse_gemma_bge as F
import claude_haiku as C
sys.path.insert(0, str(Path(__file__).resolve().parent.parent)); import owners as O
TEXT = {o["id"]: o["line"][:400] for o in O.owners()}
NO_WARMUP = True
C.SYSTEM = ("You decide which records own the subject of a sentence. The sentence is dictated, informal Turkish from the CEO of a holding; "
            "the records are English. You get a shortlist of candidate records found by a search, '<id>: <text>'; the search always returns ten, "
            "so most or all of them may be unrelated. Answer with the ids of the records whose subject the sentence asks for, asks about or "
            "complains about, best first, at most 5, comma-separated, nothing else. If none of them owns it, answer exactly NONE.")
def find(sentence):
    short = [o for o, _ in F.ranked(sentence, k=10)]
    prompt = "SENTENCE: " + sentence + "\n\nSHORTLIST\n" + "\n".join(f"{o}: {TEXT[o]}" for o in short)
    text = C.ask(prompt)
    out = []
    for tok in re.findall(r"W\d+:\d+|[BC]\d+(?:-bis)?|NONE", text):
        if tok == "NONE": return []
        if tok in short and tok not in out: out.append(tok)
    return out[:5]
