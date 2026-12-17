"""Puts the shared head into each brief: briefs/<N>.txt -> <N>-ASTRA-BRIEF.txt."""
import pathlib
here = pathlib.Path(__file__).resolve().parent
head = (here / "head.txt").read_text()
for f in sorted(here.glob("[TC]?.txt")):
    out = here.parent / f"{f.stem}-ASTRA-BRIEF.txt"
    text = f.read_text()
    assert text.count("@HEAD@") == 1, f
    out.write_text(text.replace("@HEAD@", head))
    print(out.name, len(out.read_text()))
