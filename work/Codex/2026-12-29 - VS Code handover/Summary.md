# VS Code handover recovery

The request concerns the existing Astra handover for b43-camera-1228. Source 01a2bd1b-868a-70b0-8627-504360d18245, lines 3145 and 3173. The sender and receiver verified review and ownership without checking the editor. The original managed TUI had a detached PTY. The receiver resumed the same UUID in the source editor group, without a new transfer. The managed server reported the same checkout and UUID, GPT-6.3 Astra at High and remote control connected. The later full-screen problem cleared with F11. The editor and other terminals stayed open. No advertising files changed.

The local workstation change is [astra-workstation](file:///home/dxb/tools/astra-workstation/) aeb8c8d. The installed read-only VS Code extension reports terminal placement and foreground process metadata without command input or transcript content. The handoff tool now checks the placement of both managed sessions on new and repeated receipts and on live sender status. The project registry rechecks before ready, offer and acceptance outside its write lock and rejects an intervening record change. Historical evidence, cross-client standby, cancellation and recovery retain their separate paths.

The launcher supplies a terminal-only title option. It leaves ordinary user settings intact. The test used the managed socket with the native thread ID in the title. This client abbreviates the UUID to 29 characters. The reader rejects missing or ambiguous prefixes across loaded IDs and checks the full pair with the server. Existing plain-title terminals can be reattached by the engineer using the helper printed at seal time. No terminal was closed to apply the change.

## Verification

- Before repair, negative receipt and registry fixtures reproduced successful transitions without placement. The concurrency test also reproduced a locked database.
- Project checks with python3 -B tools/tests/hooks/dxb-continuity.test.py passed 60 cases. pnpm tools:test tools/tests/hooks/continuity.test.ts passed 9. Mirror check returned SYNC_OK.
- Workstation tests with python3 -B passed test_handoff.py (17), test_placement.py (18), test_launcher.py (7), test_effort.py (4) and check.py. Both Node tests passed. Installed scripts and the active extension matched the committed sources.
- The independent review found a title collision, inactive group, unnecessary reads of unrelated threads and a write-lock delay. The fixes used live ID markers, the active group, paginated IDs with just two thread reads, and a preflight followed by a record comparison. The older separation of review receipts and ownership remains in place.
- [Private test output](file:///home/dxb/.local/share/dxb/b43-camera-1228/vscode/final/). Two real isolated Codex clients on a test server failed placement without VS Code. Supplying synthetic tab metadata produced a pass in one active group and refusals in split and inactive groups. The real VS Code reader observed the original pair first together, then in separate groups after a layout change. The final gate refused the split legacy pair. No repeat handoff was made.

A successful fresh transfer through the new gate on the physical desktop and input from the phone remain unverified. The current conversation retained the job. Await feedback on the existing preview.
