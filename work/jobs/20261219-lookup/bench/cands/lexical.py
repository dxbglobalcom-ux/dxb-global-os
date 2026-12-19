"""B. Lexical baseline: character n-gram TF-IDF (char_wb 3-5, sublinear tf) over the board row line / wishes bullet; one threshold."""
import sys, re, unicodedata
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import owners as O
from sklearn.feature_extraction.text import TfidfVectorizer
T = 0.12   # frozen, tuned on train.tsv only
def norm(t):
    t = unicodedata.normalize("NFKD", t.lower().replace("ı", "i"))
    return "".join(c for c in t if not unicodedata.combining(c))
_own = O.owners()
IDS = [o["id"] for o in _own]
VEC = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True, preprocessor=norm, min_df=1)
X = VEC.fit_transform([o["line"][:2000] for o in _own])
def ranked(sentence, k=5):
    s = (VEC.transform([sentence]) @ X.T).toarray()[0]
    o = s.argsort()[::-1][:k]
    return [(IDS[i], float(s[i])) for i in o]
def find(sentence):
    return [i for i, s in ranked(sentence) if s >= T]
