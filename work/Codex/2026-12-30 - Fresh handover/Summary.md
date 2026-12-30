# Fresh handover

The CEO requested removal of the old tab dependency across Codex, with one DxB 3 procedure and no change to Claude's handover. Source conversation 01a2c87a-1581-7561-a9bb-c1eac140e746, lines 190, 207, 269, 295, 335, 365, 439 and 453. [DxB 4 §7](../../../.claude/skills/dxb-4/SKILL.md#7-stop-continuity-and-handover) already points to DxB 3. Only the Astra launch paragraph in the [shared procedure](../../../.claude/skills/dxb-team3/handover.md#astra-to-astra-on-this-workstation) changed. The Claude section was compared byte for byte with the original.

The original trial used checked recovery after the previous writer stopped. The normal route had required both terminal titles at the same time. The [workstation](file:///home/dxb/tools/astra-workstation/) now checks the new lead in VS Code. Its handover launcher starts fresh. Ordinary reconnection outside handover, background permission, review and single ownership remain separate. A later automatic Stop reminder had also invalidated the original review. The live editor check distinguishes that single harness item from a new instruction, including identical text sent by a user.

## Checks

[Private evidence](file:///home/dxb/.local/share/dxb/astra-fresh-1230/review/blind/). The original placement and reminder cases failed before the change. The installed tools passed an isolated run with two local Codex clients, synthetic messages and simulated editor metadata. The sender tab was absent throughout review and the sender client exited before acceptance. Missing or duplicate recipient metadata and a second acceptance failed. A genuine later message invalidated the review. The real editor identified the intended successor with the original tab missing. No production job was transferred again. A new physical desktop handover and handset input were outside this test.

- Workstation Python tests for placement, handoff, launcher and effort passed. The launcher fixture timed out under the default temporary path and passed in a private local directory with the user service environment. The editor binding test passed.
- Project registry and hook tests passed. The opening and record checks passed six each. Ledger verification and mirror comparison passed.

## Verification record

Workstation commit `4ff1cc9` matched both installed executables with `git show` and `cmp`. The independent review found a second failure involving the resume picker in an unrelated terminal. Duplicate detection now checks for an explicit match to the successor. The Astra paragraph refers to the original fresh-terminal method. The unchanged common location instruction remains in one place. The reviewer also noted a pre-existing limit. The receiving lead checks subsequent messages manually on the foreground route. The automated repeat review of recipient messages applies to authorized background transfers.

`python3 -B tests/test_placement.py` passed 13 tests and `python3 -B tests/test_handoff.py` passed 31. `python3 -B installed.py` in the private evidence directory passed the closed-client case again after the fix. `python3 -B tools/tests/hooks/dxb-continuity.test.py` passed 62 and `pnpm tools:test tools/tests/hooks/continuity.test.ts` passed 9. `sync-codex-mirror.sh --check` returned SYNC_OK. The [existing comparison](../2026-12-30%20-%20Agency%20production%20comparison/Summary.md) remained with its recovered owner. The shared STATE file was reserved by another job.
