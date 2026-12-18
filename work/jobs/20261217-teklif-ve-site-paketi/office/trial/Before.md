# H7 executable contract · before implementation

This is the failure baseline for the [isolated office contract](SPEC.md), taken on 18 December 2026 against `53750bbd`. The test author worked separately from the implementation. The 58 methods cover [entry and voice](tests/test_office.py), [the command](tests/test_office_cli.py), [replay](tests/test_office_history.py), [commercial decisions](tests/test_commercial.py) and [wording](tests/test_phrasing.py), with [fictional records](tests/office_fixtures.py). They exercise a fictional, read-only office. No production authorization or external action is involved.

Run both commands from the repository root in an isolated copy with local speech available. These are separate suites. Keep the tests with this contract so that the original rehearsal’s results remain comparable.

```sh
python3 -B -m unittest discover -s work/jobs/20261217-teklif-ve-site-paketi/office/trial/tests -v
python3 -B -m unittest discover -s work/jobs/20261217-teklif-ve-site-paketi/tests -v
```

| Scope | Exit | Decisive result |
|---|---:|---|
| Office entry, CLI, history, commercial decisions and six-language drafts | 1 | Ran 58 tests, 0 skipped. FAILED (failures=9, errors=166) |
| Previously installed rehearsal, including voice and economics | 0 | Ran 55 tests in 6.603s. OK |

Every new negative result was accounted for. The missing office entry point explains nine unsuccessful command calls. The remaining 166 error instances are missing modules, 100 for office, 63 for commercial and three for phrasing. Counts include subtests and are not counts of test methods. A diagnostic replay observed each command’s actual stderr before unittest shortened it and checked all classifications. The underlying command and test assertions were unchanged. The separate test author obtained the same counts by group. Only the fixture’s relative path to the existing desk changed when the tests were placed with this contract. The original rehearsal files were unchanged.

The future build must pass the same contract with all five new test files and the existing 55 cases. The exact failures, independent count and full baseline output are retained privately outside Git. A negative baseline proves the tests reach the missing behavior. It cannot establish that the office works.
