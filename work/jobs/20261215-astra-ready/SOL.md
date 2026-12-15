# Independent workstation review and disposition

Sol and a boxed Fable separately reviewed the workstation changes from 56929d61 through b3f28faf. Sol's sandbox proof rejected writing and listed zero enabled MCP servers. The complete local outputs are sol.raw and fable-report.raw. The following records the author's checks and corrections, not another audit or an acceptance.

## Ownership and notifications

- Sol A and Fable B2. The registered standby could recover without a current interruption and a resumed owner could race recovery. The registry now verifies the exact target, explicit lane and matching interruption revision under the ownership transaction. The old owner starting another prompt or issuing an observed tool revokes stale interruptions. A returning Fable receives a warning if ownership moved. Confirming stopped writers, actual exhaustion and the assignment is still the receiving engineer's responsibility. The registry cannot halt arbitrary unregistered writers.
- Sol B and Fable B1. Dispatch is serialized with cancellation and rechecks the current marker. Both Claude events must match the same prompt identifier. Failed delivery is never blindly retried. A later owner prompt can produce a fresh notification. A dedicated recipient and one active job are required. The team guide links to standby setup. The owner sees a warning about an inactive or spent registration.
- Sol C. A registered ready recipient now matters in manual recovery too. Losing both participants requires the IDs of both. The tests include stale revisions, wrong clients, wrong directories, wrong model, cancellation during queueing and separate prompt IDs.
- The full trial exposed one more failure. The noninteractive Claude process sent SIGTERM to its hook process group on exit. The rate-limit handler now runs in its own session under a nine-second timeout. The configured hook and a real Claude CLI process receiving a local HTTP 429 were retested together.

## Effort

Sol B and Fable B3/C2. Mixed writing and verification now preserve the writer's level. Active leadership reviews and continuations retain xhigh. Tests cover comma-separated speech, reply-length instructions, direct requests with a Turkish filler, explicit overrides and denials. Ordinary team coordination uses high.

## Evidence boundary

Fable B4. The controlled trial, code fingerprints and command results are listed in CHECKS.md. A simulated provider limit does not certify the behavior of an exhausted live subscription. A new physical handset input is still unobserved. The earlier film comparison finding remains outside the workstation scope.
