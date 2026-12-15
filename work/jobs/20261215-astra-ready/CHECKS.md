# Astra workstation verification, 15 December 2026

Scope is the local engineering workstation. No holding runtime, foundation contract, test ownership or customer memory changed. The foundation lead kept its assignment. The global model preference and hook trust entries were left in place.

## Desktop and phone

The CLI reported 0.177.4. The interactive goal was created and read back as active on the initiating conversation. In an independent terminal, /goal displayed its usage. /persistent was unrecognized. The model picker for GPT-6.3 Astra showed Persistent at position five. The goal and the model effort selector are separate controls. No permanent Persistent selection was made.

Before this change the Bash function in ~/.bash_aliases diverted a bare launch from the checkout to the private daemon. The login now resolves the standard codex binary. The workstation's ignored .codex/config.toml uses medium for new project threads and retains step_model_switching. Both previous files were backed up under the local DxB backups directory. No running thread was migrated. The private launcher remains available. Older shells can retain their loaded function.

Measured in a fresh interactive Bash pseudo-terminal, a bare launch added a new thread on the managed server, showed Medium, and reached the composer. Resuming the exact managed transfer trial by UUID restored its commands and previous verdict in the same thread. The two servers listed the project hooks as trusted. On the physical phone the earlier managed goal was visible as Complete and the composer was available. The device subsequently locked. The handset subsequently left local debugging range. The managed server reported remote control connected with one Android client registered. No new handset message was observed on the trial conversation. The next check is a real mobile prompt and its observed hook events. Do not equate server-side input with a touch on the handset.

## Per-turn effort

An isolated loopback Responses fixture used Codex app-server with an empty temporary home, the real project handler copied into a temporary project and the exact local fixture hook enabled. The first step made a mock tool call. The fixture read the reasoning effort on the outgoing requests. Each row gives the first request, next step of that turn and two subsequent ordinary turns.

| Input | First | Second | Next | Following |
| --- | --- | --- | --- | --- |
| Greeting | medium | low | medium | medium |
| Ordinary summary | medium | medium | medium | medium |
| Recommendation | medium | high | medium | medium |
| Complex architectural evaluation | medium | xhigh | medium | medium |

The original running conversation kept its own saved setting. On the real managed server the prompt hook requested high for the initial review and xhigh for takeover and review while leading. Commands and stop were recorded in the trial job. Per-step update can only change a later request. A single-step answer may run entirely at the original level. Classification of ambiguous speech remains heuristic.

## Handover evidence

The local records are available with python3 -B tools/scripts/ops/dxb_continuity.py status followed by the trial name.

- fable-pass-1215. A live Fable 5.2 session claimed a dedicated test resource. A managed Astra registered readiness. Fable offered it and its subsequent check was refused. Astra accepted the exact offer in fable-limit, verified the effort list and recorded the result. The returning offer froze Astra's check. Fable accepted, checked and closed at revision 19.
- claude-pass-1215. After the same Fable process exited with no remaining writer or resource use, the private Astra recovered the verified revision in claude-limit. It checked the four project hook events. A resumed Fable was refused access until the verified return. Fable closed at revision 9.
- signal-pass-1215. Fable armed a dedicated managed Astra. A simulated server error left revision 8 untouched. Two rate-limit inputs to the configured handler produced one marker at revision 9 and one received message. The receiver checked the marker and retained Fable ownership. Fable released the standby and closed at revision 15.
- wake-pass-1215. Repeated the delivery exercise after separating the standby module and adding the takeover effort request. The server error left revision 8 untouched. The recipient observed one interruption at revision 9. Fable retained ownership and closed the job at revision 15.
- In a disposable home the installed Claude Code 2.1.347 client received a local HTTP 429. Its StopFailure hook reported rate_limit with the expected session ID and working directory and no subagent identity. The real account was not exhausted.

A checked owner and a dedicated registered recipient are needed per job. A temporary limit is not proof of exhaustion. The wake-up initiates verification. An accepted or recovered assignment is exclusive in the local registry. It does not impose an operating-system lock on arbitrary file writes. An inactive network or unconfirmed queue still requires reconciliation. No standby was attached to the foundation.

## Combined trial after review

The installed Claude Code client, using a local provider fixture for the failed request, received HTTP 429 on the real registered test conversation. The first combined run exposed a race. The CLI terminated its command group before the queue completed. A process trace showed SIGTERM and the managed queue and receiver were both empty. The event handler was separated from the exiting process group under a nine-second timeout. The code used in the successful trial matches commit 75370c4a.

In chain-pass-1215 the first post-fix signal arrived at revision 15. The standby read it and waited. The owner's next prompt invalidated that interruption. Another HTTP 429 reached the managed recipient at revision 17. The source process had exited. The lead checked the reserved paths, intervening change, lack of writers and lack of bench use, then explicitly authorized the trial recovery. The recipient ran the checked claude-limit recovery at revision 18. It recorded the four hook events and offered the completed trial back at revision 25. Its own check was then refused. The original owner resumed, accepted, checked and closed at revision 29. The resulting record has regular ownership, no standby and a done revision of 75370c4a.

This exercise used a controlled 429 and a real pair of clients. The notification and revocation ran automatically. Recovery followed an explicit check, not an unattended takeover of any live project. No registered resource was shared with the foundation lead.

## Reproduction and limits

- python3 -B tools/tests/hooks/dxb-effort.test.py, dxb-continuity.test.py and dxb-recall.test.py passed 19, 39 and 10 tests respectively.
- pnpm foundation:typecheck exited 0. pnpm tools:test tools/tests/hooks passed 195 of 195. The mirror check and all six opening checks passed. The local teardown-focused.raw file includes SHA-256 fingerprints of the scoped files checked against 75370c4a.
- Both pnpm tools:test runs returned 991 of 992. The second started during corrections. Its continuity file ran after the fixes, and the final scoped run was separately fingerprinted. The pre-existing film comparison at motion-graphics-film.host.test.ts line 604 observed [1, 1, 3] instead of [1, 1, 2]. The same failure is recorded in work/jobs/20261214-astra-continuity/MEMORY.md for 87c59903. The tolerance was unchanged. No foundation build or clean-copy database suite was run in this workstation job. Piece 20 remains with Fable.
- Local evidence under blind includes chain-final.raw, first-notice.raw, teardown.raw, teardown-focused.raw, http429.raw and the tools outputs. The two intermediate notification-only test conversations were archived. The managed handover and combined trial remain listed.
