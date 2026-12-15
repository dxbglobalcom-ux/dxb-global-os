# Astra workstation follow-up, 15 December 2026

The original managed thread/resume request returned "already has an active writer". The isolated server held the idle conversation and its two idle helpers. There were no queued turns or background commands. After disconnecting the original client and restarting only the isolated service, a managed resume restored the same ID. A second managed client rejoined. The goal digest matched and the goal remained blocked. The Android client was registered. No phone-side input was verified.

## Review and fixes

Sol found missing follow-up for unregistered work (A) and a stale threshold after context shrank (B). Fable also found an unaccepted offer could go silent, ambiguous instructions at 60%, registry error handling and selection by recency. See fable-audit.md. Changes in 62d76d4c and workstation d1b50a4 address these findings. The workstation launcher defaults to managed even when called by the old shell function. Only an explicit isolated launch creates a local-only conversation. A second terminal using the installed wrapper with the legacy environment rejoined the managed conversation. Raw CLI overrides remain outside this wrapper.

## Evidence

- python3 -B tests/test_launcher.py in the workstation checkout passed 7 tests. cmp found the installed launcher identical to the tested source.
- python3 -B on the continuity, effort and recall tests in tools/tests/hooks passed 46, 19 and 10 tests. pnpm foundation:typecheck exited 0.
- Codex 0.177.4, temporary homes and mock Responses. The Stop handler on owned work at 50, 55 and 60 percent and an unregistered active goal at 60 issued one review and did not block the second Stop. The reason reached the model and the holder stayed unchanged. The real lead received the 50 percent notice during verification.
- pnpm tools:test passed 991 of 992 before and after the fixes. The failing motion-graphics-film.host.test.ts case matches the earlier astra-ready run. pnpm foundation:verify --all --rev HEAD on the pre-change baseline 8b0abd15 produced LOCKS_RED pieces=18 red=1 owed=0. Only piece 20 was red, 60 failed and 9 passed, matching the pending test-first work. No foundation files changed.
- Local logs are in blind/. The threshold mechanism requires hook events and a fresh footer or prior marker. It does not impose a token ceiling. A clean break, successor, receipt and accepted ownership still require the lead. The tests did not automate or simulate a real user's input.

## Live observations at close

The lead received the preparation notice at 50% and the urgent notice at 56%, in the 55% band. No unfinished implementation remained to hand over. A real reminder proves delivery of the notice only. The next live transfer still needs the successor receipt and acceptance checks.

On 15 December, the consecutive usage events at 13:36:20 and 16:57:35 UTC were 3 hours 21 minutes apart. On return, 137,600 of 137,990 input tokens were cached (99.72%). The Astra idle clock reported NOT_ARMED. This is a single observation, not a guaranteed lifetime, a billing statement or a reduction in context occupancy. No clock settings changed.

The suggested fallback team if Fable capacity runs out consists of an Astra lead, separate Astra writers and Opus for supporting work, with Opus Max proposed for independent review. This discussion did not transfer the foundation job or change its review requirements.
