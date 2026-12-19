# xlsx.py <job-dir> <workbook.xlsx> [<tab name>] — the readers' rows + the lead's plan -> his spreadsheet.
# With a tab name: one new sheet of that name (the batch's dates and title, e.g. "Ekim 9-15 linkleri") is
# added to the existing workbook, every other sheet untouched — the way new batches go into his one workbook.
# Without it: a new workbook (Özet, Plan, Öncelikli, Tüm linkler).
# Fresh jobs only: items.tsv (id, date, links, ceo_note), factual rows/*.jsonl and lead decisions
# in plan.jsonl. Validate the whole batch before opening the destination. Requires openpyxl.
import csv, json, glob, sys, os
from pathlib import Path
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter

J, OUT = sys.argv[1], sys.argv[2]
TAB = sys.argv[3] if len(sys.argv) > 3 else None
if TAB is not None:
    if not os.path.exists(OUT): sys.exit(f"no workbook at {OUT} — a tab is added to an existing workbook only")
    if not TAB.strip() or len(TAB) > 31 or any(ch in TAB for ch in '[]:*?/\\'):
        sys.exit(f"bad tab name {TAB!r}: 1-31 characters, none of [ ] : * ? / \\")
FACTS = set("id baslik ne_bu tur izlendi okundu not".split())
RATINGS = set("holding_puan teknoloji_puan gelir_puan oturum_puan".split())
REASONS = set("holding_neden teknoloji_katki gelir_katki oturum_neden zaten_var tahta oneri".split())
OPTIONAL = set("plan nerede kim onay risk sira".split())


def unique(rows, source):
    result = {}
    for n, row in enumerate(rows, 1):
        key = row.get("id") if isinstance(row, dict) else None
        if not isinstance(key, str) or not key.strip() or key in result:
            sys.exit(f"{source}: missing, invalid or duplicate id at record {n}")
        result[key] = row
    return result


def jsonl(paths):
    for path in paths:
        with open(path, encoding="utf-8") as file:
            for n, line in enumerate(file, 1):
                if line.strip():
                    try:
                        yield json.loads(line)
                    except json.JSONDecodeError:
                        sys.exit(f"Invalid JSON at {path}:{n}")


def has_text(row, fields):
    return all(isinstance(row.get(k), str) and row[k].strip() for k in fields)


with open(f"{J}/items.tsv", encoding="utf-8", newline="") as file:
    items = unique(csv.DictReader(file, delimiter="\t"), "items.tsv")
res = unique(jsonl(sorted(glob.glob(f"{glob.escape(J)}/rows/*.jsonl"))), "reader")
plan = unique(jsonl([f"{J}/plan.jsonl"]), "lead") if os.path.exists(f"{J}/plan.jsonl") else {}
if not items or res.keys() != items.keys() or not plan.keys() <= items.keys():
    sys.exit(f"Check item IDs: missing {sorted(items.keys()-res.keys())}, "
             f"unknown {sorted((res.keys() | plan.keys())-items.keys())}, total {len(items)}")

# The holding's two purposes, technology and revenue, each scored and explained (his order, 2026-10-19).
HEAD = ["No", "Tarih", "Başlık", "Ne bu", "Tür", "Holding (0-3)", "Holding için neden", "Teknoloji (0-3)",
        "Teknolojiye katkısı", "Gelir (0-3)", "Gelire katkısı", "Oturum (0-3)", "Oturum için neden",
        "Bizde zaten var mı", "Tahta satırı", "Öneri", "Not", "Uygulama planı", "Sizin notunuz", "Link(ler)",
        "Neye bakıldı", "Okundu mu"]
WIDTH = [6, 11, 32, 55, 13, 9, 45, 9, 40, 9, 40, 9, 45, 35, 11, 11, 45, 60, 40, 45, 30, 25]
C = {h: k for k, h in enumerate(HEAD)}
SCORES = [C["Holding (0-3)"], C["Teknoloji (0-3)"], C["Gelir (0-3)"], C["Oturum (0-3)"]]
HOLD, OTUR, ONERI = C["Holding (0-3)"], C["Oturum (0-3)"], C["Öneri"]
FILL = {3: "C6EFCE", 2: "E2F0D9", 1: "FFF2CC", 0: "F2F2F2"}
OFILL = {"Kur": "C6EFCE", "Dene": "DDEBF7", "Araştır": "FFF2CC", "İzle": "F2F2F2", "Gerek yok": "F8CBAD"}

def row(i):
    it, facts, decision = items[i], res[i], plan.get(i, {})
    if i in (".", "..") or "/" in i or "\\" in i:
        sys.exit("Unsafe item ID")
    notes = Path(J, "notes", i + ".md")
    if notes.is_symlink() or not notes.is_file() or not notes.read_text(encoding="utf-8").strip():
        sys.exit(f"Item {i}: missing evidence notes")
    if facts.keys() != FACTS or not has_text(facts, FACTS):
        sys.exit(f"Item {i}: expected the seven factual fields only")
    coverage = facts["okundu"].strip().split()[0].lower().rstrip(".,:;")
    if coverage == "hayır":
        if decision:
            sys.exit(f"Item {i}: unread material cannot be rated")
    elif coverage in ("evet", "kısmen"):
        if (decision.keys() - RATINGS - REASONS - OPTIONAL - {"id"}
                or not has_text(decision, REASONS) or decision["oneri"] not in OFILL):
            sys.exit(f"Item {i}: missing lead reasons or unexpected decision fields")
        if ("sira" in decision and type(decision["sira"]) is not int
                or not has_text(decision, (OPTIONAL - {"sira"}) & decision.keys())):
            sys.exit(f"Item {i}: expected integer order and text details")
        if any(type(decision.get(k)) is not int or decision[k] not in FILL for k in RATINGS):
            sys.exit(f"Item {i}: four integer lead scores from 0 to 3 required")
        if decision["oneri"] in ("Kur", "Dene") and not has_text(decision, ["plan"]):
            sys.exit(f"Item {i}: missing action plan")
    else:
        sys.exit(f"Item {i}: expected evet, kısmen or hayır for coverage")
    return [i, it.get("date", ""), facts["baslik"], facts["ne_bu"], facts["tur"],
            decision.get("holding_puan"), decision.get("holding_neden"), decision.get("teknoloji_puan"),
            decision.get("teknoloji_katki"), decision.get("gelir_puan"), decision.get("gelir_katki"),
            decision.get("oturum_puan"), decision.get("oturum_neden"), decision.get("zaten_var"),
            decision.get("tahta"), decision.get("oneri", "OKUNMADI"), facts["not"], decision.get("plan"),
            it.get("ceo_note", ""), it.get("links", ""), facts["izlendi"], facts["okundu"]]

def head(ws, cols, widths):
    ws.append(cols)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="1F3864")
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for k, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(k)].width = w

def sheet(ws, rows):
    extra = ["Nerede", "Kim yapar", "Onay", "Maliyet ve risk", "Sıra"] if TAB else []
    head(ws, HEAD + extra, WIDTH + ([32, 22, 35, 40, 8] if TAB else []))
    for r in rows:
        details = plan.get(r[0], {})
        ws.append(r + ([details.get(k) for k in ("nerede", "kim", "onay", "risk", "sira")] if TAB else []))
    for r in ws.iter_rows(min_row=2):
        for c in r: c.alignment = Alignment(wrap_text=True, vertical="top")
        for col in SCORES:
            if isinstance(r[col].value, int):
                partial = r[C["Okundu mu"]].value.strip().lower().startswith("kısmen")
                r[col].fill = PatternFill("solid", fgColor="FFD966" if partial else FILL[r[col].value])
        if r[ONERI].value in OFILL: r[ONERI].fill = PatternFill("solid", fgColor=OFILL[r[ONERI].value])
    ws.freeze_panes = "D2"; ws.auto_filter.ref = ws.dimensions

allrows = [row(i) for i in items]
if TAB is not None:
    wb = load_workbook(OUT, rich_text=True)
    if TAB.casefold() in [n.casefold() for n in wb.sheetnames]: sys.exit(f"the workbook already has a tab {TAB!r}")
    before = list(wb.sheetnames)
    sheet(wb.create_sheet(TAB), allrows)
    # Saved beside the workbook first and read back; only a whole, checked file replaces his workbook.
    tmp = os.path.join(os.path.dirname(os.path.abspath(OUT)), f".{os.getpid()}.tmp.{os.path.basename(OUT)}")
    try:
        wb.save(tmp)
        chk = load_workbook(tmp, read_only=True); got = chk.sheetnames; chk.close()
        if got != before + [TAB]: sys.exit(f"the saved copy has tabs {got}, expected {before + [TAB]} — workbook untouched")
        os.replace(tmp, OUT)
    finally:
        if os.path.exists(tmp): os.remove(tmp)
    print("added tab", TAB, "to", OUT, "rows", len(allrows))
    sys.exit(0)
wb = Workbook()
ws0 = wb.active; ws0.title = "Özet"
pri = sorted([r for r in allrows if r[ONERI] in ("Kur", "Dene") or (r[HOLD] is not None and r[HOLD] + r[OTUR] >= 4)], key=lambda r: (-(r[HOLD] + r[OTUR]), r[0]))
counts = {}
for r in allrows: counts[r[ONERI]] = counts.get(r[ONERI], 0) + 1
ws0.append([f"{len(items)} kayıt; {len(plan)} tanesi içeriğinden incelendi; {sum(bool(v.get('plan')) for v in plan.values())} tanesinin uygulama planı var."])
ws0["A1"].font = Font(bold=True, size=13)
ws0.append([]); ws0.append(["Öneri", "Adet"]); ws0["A3"].font = ws0["B3"].font = Font(bold=True)
for k in ["Kur", "Dene", "Araştır", "İzle", "Gerek yok", "OKUNMADI"]:
    if counts.get(k): ws0.append([k, counts[k]])
ws0.append([]); ws0.append(["Plan = işe yarayanların nasıl uygulanacağı · Öncelikli = Kur/Dene ya da Holding ve Oturum toplamı 4+ · Tüm linkler = tarih sırasıyla hepsi."])
ws0.column_dimensions["A"].width = 30; ws0.column_dimensions["B"].width = 10

wp = wb.create_sheet("Plan")
head(wp, ["Sıra", "No", "Başlık", "Ne yapılacak", "Nerede", "Tahta satırı", "Kim yapar", "Onay", "Maliyet ve risk"],
     [6, 6, 32, 60, 35, 12, 22, 35, 40])
for o in sorted([o for o in plan.values() if o.get("plan")], key=lambda o: (o.get("sira", 99), o["id"])):
    wp.append([o.get("sira", ""), o["id"], res.get(o["id"], {}).get("baslik", ""), o.get("plan", ""), o.get("nerede", ""),
               o.get("tahta", ""), o.get("kim", ""), o.get("onay", ""), o.get("risk", "")])
for r in wp.iter_rows(min_row=2):
    for c in r: c.alignment = Alignment(wrap_text=True, vertical="top")
wp.freeze_panes = "D2"
sheet(wb.create_sheet("Öncelikli"), pri)
sheet(wb.create_sheet("Tüm linkler"), allrows)
wb.save(OUT)
print("saved", OUT, "priority", len(pri), counts)
