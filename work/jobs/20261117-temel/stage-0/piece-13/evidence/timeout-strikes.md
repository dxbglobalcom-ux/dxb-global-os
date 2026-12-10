# The intermittent connect timeout — every strike, one line each (SPEC §9.5 item 4)

A strike: a test's own database connect ends at the driver's 10 s bound (`timeout expired`, `pg/lib/client.js`), on an
instance that answered seconds before. Kept until the cause is named. Times are local (CET) unless marked.

| When | Where | Beside it | What the instruments said |
|---|---|---|---|
| 2026-11-30 (three, in full runs) | lock 7 — `separation/the-text-on-a-fresh-instance` (mid-module, 10018 ms); lock 7 — `separation/the-third-file-on-a-fresh-instance` T2.5; one not kept | other sessions worked in the tree | none stood |
| 2026-12-07 13:12 | lock 8, T1.8 (10016 ms) | — | none stood |
| 2026-12-07 21:25, 21:31, 21:35 | 13c tests' hand's runs (`foundation/tests/auditor/`) | other sessions worked on the machine | none stood |
| 2026-12-07 22:16, 22:18 | 13c code's hand's runs, `chain/on-the-bench` | another session's commit hook ran | none stood |
| 2026-12-08 02:06 (01:06:30–40 UTC) | the command's first whole run, step 27, lock 7 — `separation/the-text-on-a-fresh-instance`, case C3 (`asTheInstaller` → `onTheInstance`), 10,534 ms | nothing else ran; load 1.9–2.1 | the port's witness: every try of a stranger's connection answered in 1–4 ms through those seconds (`13d-whole-witness.log`); the struck connection's own stage: not measured. Lock 7 again alone: green |
| 2026-12-08 03:38 (02:38:44–54 UTC) | the fixes' hand's run of `roles/on-a-fresh-instance`, case B.14 — a session of the chain's own (`applyChain` → `chain/src/session.ts`), 10,189 ms | the other fixes' hand worked on the machine | none stood on that connection (the tests' new helper does not reach the product's own sessions; the sidecar was not running). The module again at once: 35/35 |
| 2026-12-08 04:37 (03:37:34–03:38:03 UTC) | the command's whole at `c39eb5ec`, step 26, `passes` — "the reference pass … a view of that name", a session of the chain's own, 10,123 ms | nothing else ran | **the sidecar caught it: the test's leg established, 170 bytes sent, none received; Docker's proxy's own dial `172.18.0.1:54322 → 172.18.0.2:5432` in SYN-SENT for 28 s.** The cause, then measured at will: `timeout-cause/MEASURED.md` — the machine's wall drops answers that return to source ports 54321, 54322, 54421, 54422 |

**The cause is named (2026-12-08): `timeout-cause/MEASURED.md`.** Whether each earlier strike was one of the four ports was not recorded and cannot be read back; the mechanism needs no other cause for any of them. Pattern, as counted before the cause was known: `separation/the-text-on-a-fresh-instance` struck twice in eleven; three of the eleven were sessions of the chain's own, opened in a test's process.
