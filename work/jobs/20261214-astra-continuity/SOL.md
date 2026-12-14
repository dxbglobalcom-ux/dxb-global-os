# Astra reconnect and handover review, 14 December 2026

Sol and a separate Fable 5.2 reviewer each received the two patches and test output in a single read-only pass. The scope was project d6c7ee20 and workstation 822d0ef. The earlier review of the registry remains in REVIEW.md. Neither reviewer was assigned the foundation bench.

## Disposition

- A, history after a commit. A later checkout revision reproduced the rejected read on the real handoff. The workstation tool in ca3fbd6 now verifies the recorded revision, indexed lines, seal and receipt in explicit historical mode. Live checks still reject a changed checkout. The previous receipt matched the exact recipient in historical mode. A legacy record warns that it has no message digest.
- B, message integrity. New reviews hash the actual indexed records, identify known injected context separately and require review of candidate messages. A same-line edit fails verification. The source transcript must remain available at its indexed path.
- B, lost recipient. An explicit sender retry verifies the prior recipient, archives the earlier review and designates the replacement. A stale sender refreshes, reviews and seals before retrying. The procedure registers work before the ownership transfer, keeps the idle clock off and requires another review if the source changes.
- B, managed process ownership. The guard parses the two JSON records together, allows managed daemons 30 seconds to publish them and rechecks suspect ownership, parent, session and start time before sending a signal. Fixtures exercise field order, malformed records, PID reuse and a late ownership update.
- B, lost reminder. A warm ping skips the reminder. The hook locks only around delivery, prints and flushes before recording delivery, and leaves the threshold available on an output or recall failure. A synthetic race used 16 calls. The isolated Codex client observed the 45 and 50 percent hints once each in both effort directions.
- B, proposed OOM setting. The premise did not hold on this host. Both the installed service and an isolated copy reported OOMPolicy=continue. No service setting was changed. A forced exit of the disposable server produced a new responding peer at its original address with NRestarts=1. This was a process restart test, not a memory exhaustion test.

## Live checks and limits

The incoming interactive session read the original messages, registered its receipt and accepted the offer at revision 12. The resulting active revision was 13. The live private socket responded to hooks/list with this exact thread loaded at both ends of a 36-second connection spanning four successive sleep processes of the resident guard. The two managed processes and the private server passed the new ownership function. After restarting only the guard, the same private peer answered and the other two processes retained their IDs. The private server reported NRestarts=0.

The two earlier reconnect timeouts coincided with guard terminations. The initiator of the first restart is unknown. The trust states of UserPromptSubmit, PostToolUse and Stop remain modified, untrusted and untrusted respectively. The isolated reminder test cannot show that these live hooks run.

The default refuter profile still fails configuration loading on Codex 0.177.4 because the disabled Context7 entry lacks a transport. For the review process only, a disabled transport and an explicit disable of the inherited status provider allowed refuter.sh --proof to run. The sandbox denied a write and reported zero enabled MCP servers. The shared profile was left unchanged.

## Verification

- pnpm foundation:typecheck exited 0. The scoped Vitest run of tools/tests/hooks and tools/tests/ops/freeze-guard.test.ts passed 216/216. The file size check required moving the Codex ownership functions into freeze-guard-codex.sh. The function bodies were compared byte for byte before retesting. The final scoped run checked all five file fingerprints.
- python3 -B ran dxb-continuity, dxb-effort, dxb-recall and the workstation launcher and handoff tests. The final run passed 58/58 with resource warnings enabled. An earlier unclosed fixture database is now explicitly closed.
- pnpm tools:test passed 989/990. C, the pre-existing B43 canvas comparison at motion-graphics-film.host.test.ts:604 failed again. Three file fingerprints changed over the long run as the guard, its fixture and the separate Python test were finalized. The suite did run all 23 guard cases. The stable scoped run and final Python run above cover the affected files separately.
- The opening and record checks passed 6/6 each. The Codex mirror matched. Ledger truth passed. The parallel foundation bench and its test run stayed with Fable.
