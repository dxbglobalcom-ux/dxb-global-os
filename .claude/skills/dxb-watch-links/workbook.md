# dxb-watch-links — the workbook

Holds from the door (`SKILL.md`): §3's decision rows and §4's delivery of many links. A batch that goes into the workbook keeps its evidence on disk: each item's reader writes `rows/<reader>.jsonl` and `notes/<id>.md` by `reader.md` (`readers.md`), and the lead writes `plan.jsonl`.

## The decision rows

For a workbook, the lead personally writes one decision in `$J/plan.jsonl` for every read item. Keep the original string
`id`. Supply integer scores from 0 to 3 (none, minor, material, strong) and explain each separately:
`holding_puan` / `holding_neden`, `teknoloji_puan` / `teknoloji_katki`, `gelir_puan` / `gelir_katki`,
`oturum_puan` / `oturum_neden`. Include `zaten_var`, `tahta` and `oneri` (Kur, Dene, Araştır, İzle,
Gerek yok). State what already exists and what remains unproven. For action include `plan` (first
trial and measure), `nerede`, `kim`, `onay`, `risk` and optional numeric `sira`. Partial scores appear in amber. Use Turkish for workbook
values. If the evidence is partial, qualify the conclusion. If unreadable, preserve the reader's
failure record, omit that decision and leave scores blank. Never turn a missing decision into zero.
Use a new job folder for this format. Keep historic reviews unchanged.

## The delivery

Many links → a new tab in his ONE workbook, never a new file <!-- CEO-OK: new-links-a-dated-tab-in-his-one-workbook-2026-10-19 -->,
every link scored and explained for technology and for revenue <!-- CEO-OK: link-tabs-carry-technology-and-revenue-2026-10-19 -->:
the master is `library/watch-links/2026-10-08-whatsapp/turbo/Excel-turbo.xlsx` (committed), his
copy `~/Desktop/İNCELEMELER/Excel-turbo.xlsx`. In this order — his unsaved edits are never overwritten:
(1) while `~/Desktop/İNCELEMELER/.~lock.Excel-turbo.xlsx#` exists his LibreOffice holds the file — ask him to save
and close it, and wait; (2) compare the two (`sha256sum`): if his copy differs it holds his edits — stop and ask
him; (3) note his copy's hash, then `<venv>/bin/python -I "$K/xlsx.py" "$J" <master> "<dates> <title>"` (the tab
named like "Ekim 9-15 linkleri", ≤ 31 characters) and commit; (4) right before copying the master over his copy,
check again that no lock file exists and his copy's hash is the one noted — if not, stop and ask him; then copy,
`SendUserFile`, and a short word in Turkish: how many, which few are worth acting on, what waits on his
yes. A new file (`xlsx.py "$J" <file.xlsx>`, no tab name) only when he asks for one.
