# Lists the top-level keys of `export declare type Options = {` in sdk.d.ts with line numbers and the first doc line.
import re, sys
lines = open(sys.argv[1]).read().split("\n")
start = next(i for i, l in enumerate(lines) if l.startswith("export declare type Options = {"))
depth, doc, out = 0, [], []
for i in range(start, len(lines)):
    l = lines[i]
    if depth == 1:
        s = l.strip()
        if s.startswith("/**") or s.startswith("*"):
            t = s.lstrip("/*").strip()
            if s.startswith("/**"): doc = []
            if t and not t.startswith("@"): doc.append(t)
        m = re.match(r"\s{4}(\w+)\??:", l)
        if m: out.append((i + 1, m.group(1), (doc[0] if doc else "")[:110])); doc = []
    depth += l.count("{") - l.count("}")
    if i > start and depth == 0: print(f"block L{start+1}-L{i+1}"); break
for ln, k, d in out: print(f"L{ln}\t{k}\t{d}")
print(len(out), "keys")
