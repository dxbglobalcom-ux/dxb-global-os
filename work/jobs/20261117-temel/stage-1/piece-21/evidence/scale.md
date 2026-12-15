# Piece 21 — what a claim and a sweep cost when history has grown (bench, 2026-12-16)

Code A (its reads and indexes are code B's), PostgreSQL 17.6, one session as `os_engine`, each call rolled back, ten times:
20 jobs, 775 ready parts, 200 open runs; median / worst in ms, the worst always the session's first call.

| Finished runs | claim, taken | sweep, nothing to end | sweep, one run lost |
|---|---|---|---|
| 10,000 | 2.5 / 9.5 | 0.6 / 1.3 | 1.9 / 3.4 |
| 100,000 | 2.3 / 8.8 | 0.6 / 1.1 | 1.8 / 3.4 |

Neither reads a finished run: open runs come through `runs_one_open_idx`, the next number is one entry of
`runs_part_number_key`. Two more partial indexes were tried: `(agent_id)` is never chosen, `(opened_by)` saves pages and
0.05 ms — neither is taken. Not measured: several services, more than 200 open runs, competing sessions.
