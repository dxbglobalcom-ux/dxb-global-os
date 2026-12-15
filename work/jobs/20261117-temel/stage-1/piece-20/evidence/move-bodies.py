#!/usr/bin/env python3
"""Piece 20, the audit's fixes: writes the changed functions' body lines and 0016's hash into the three expected
texts, from the files alone. `--check` proves it first: on files and texts that agree it must change nothing."""
import hashlib, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parents[6]
TEXTS = ["snapshot/expected/real", "snapshot/expected/fixture", "upgrade/expected/b"]
OLD = sys.argv[2] if len(sys.argv) > 2 else None  # 0016's hash as the texts carry it
new = hashlib.sha256((R / "db/schema/0016-jobs-parts-and-the-law.sql").read_bytes()).hexdigest()
for t in TEXTS:
    p = R / f"foundation/tests/{t}.snapshot.txt"; before = p.read_text(); s = before.split("\n")
    said = []
    for name in ("fn_moved", "part_transition", "fn_event", "job_transition"):
        at = [i for i, l in enumerate(s) if l.startswith(f"function-body os.{name}(")]
        if not at: said.append(f"{name}:absent"); continue
        assert at == list(range(at[0], at[-1] + 1)), "body lines are not together"
        head = s[at[0]].split(" 00001|")[0]
        body = re.search(r"\$(door|guard)\$(.*?)\$\1\$", (R / f"db/functions/{name}.sql").read_text(), re.S)[2]
        s[at[0]:at[-1] + 1] = [f"{head} {n:05d}|{l}" for n, l in enumerate(body.split("\n"), 1)]
        said.append(f"{name}:{len(at)}->{len(body.splitlines())}")
    after = "\n".join(s)
    if OLD: assert after.count(OLD) == 1; after = after.replace(OLD, new)
    print(t, "same" if after == before else "differs", *said)
    if sys.argv[1] == "--write": p.write_text(after)
