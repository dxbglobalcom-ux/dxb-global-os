# Prints up to N contexts (W bytes each side) of a literal in a big file, via mmap. Usage: binctx.py FILE WORD [N] [W]
import mmap, sys, re
f, w = sys.argv[1], sys.argv[2].encode(); n = int(sys.argv[3]) if len(sys.argv) > 3 else 3; W = int(sys.argv[4]) if len(sys.argv) > 4 else 150
with open(f, "rb") as fh:
    m = mmap.mmap(fh.fileno(), 0, access=mmap.ACCESS_READ); i = 0; k = 0
    while k < n:
        i = m.find(w, i)
        if i < 0: break
        s = m[max(0, i - W): i + len(w) + W]
        print(f"@{i}: " + re.sub(rb"[^\x20-\x7e]", b".", s).decode()); i += len(w); k += 1
