# Listening trial 3 — Sol 6.2 High, December 24

The original report and blind evidence are in `~/.local/share/dxb/voice-bench-20261224/round4/review3/`. This is the lead's disposition. The maker of the interrupted run was unavailable. Opus 5.6 High took the fixes (93e32f4a). No second auditor vote.

| Finding | Disposition |
|---|---|
| A. Calibration failed twice. Live 3 scored 1/12 and 12/12 after rewording. Dubbing remained 4/12. | No ranking. The rejected minute is now a required control. No validated machine ear. |
| A. A new caller variant and moving later turns could change the comparison. | Existing caller hashes pinned. English and Turkish by default. Compare a single answer with its preceding caller audio fixed. |
| A. A rerun could write into an old round. | Rounds 2 and 3 read-only in this harness. Refuse ambiguous selectors and keep replaced outputs. |
| B. Repeated machine comments on one take could mislead. The room bed could contain speech. | Diagnostic use only. No added bed. |
| B. Stale take picks, startup cleanup and unchecked trailing sound. | Reject bad picks, stop a unit started by this run on startup failure, and bound the final laugh exception. |
| C. A silent or too short clip could pass or crash. | Reject before scoring. |

`fix-tests.log` records 36 failing tests before fixes and 79 passing in both contexts after them. Rechecking 2,937 takes changed 19 measurements, including nine without enough speech. The saved defect reports remain historical. The lead reran `python -m pytest -q test_listening2.py` with the harness Python, 79 passed, and `bash callers.sh`, 22 callers unchanged. Cleanup failure tests used stand-ins. No naturalness verdict.
