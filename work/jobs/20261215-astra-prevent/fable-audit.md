**Verdict: partly.** For a registered, active job, the silent gap is closed. Live work is still missed when the job is unregistered or offered but not accepted. I found no A, six B and four C.

**Limits:** I read the code and traced it, but ran nothing. `blind/` has no repo diff and I had no git access, so whether the B items in repo files are new since `8b0abd15` is inferred.

## A: blocks
None. No hook path changes the owner, and `accept` still needs the exact recipient, revision and `--checked`.

## B: fix now
1. **Unregistered work gets only one alert.** The first alert fires without a job. After that, the 55 and 60 alerts, the prompt reminder and the Stop review all need an `active` registry row (`dxb_session.py:104`, `:68`, `:225`). The test asserts this silence at 55 (`dxb_handover_cases.py:66-67`), and the alert never says to claim the job. This is the likeliest way the problem returns.
   - **Fix:** send the 55 and 60 alerts regardless, with "claim the job if unregistered".

2. **An offer that is never accepted goes quiet.** `offered` is not `active`, so the sender gets no reminders while still owning the frozen job. If the successor dies, nothing follows up.
   - **Fix:** on the sender's next prompt, say "offer unaccepted: verify or cancel".

3. **The 60% wording can force a mid-phase cut.**
   - The hook allows "only operations already underway" (`dxb_session.py:26`), and `handover.md:19` says "hand over without waiting for 65%".
   - `SKILL.md` §7 says never to hand over between clean breaks.
   - **Fix:** "Finish the current phase to its clean break. Start no new phase."

4. **The warning survives compaction.** If a fresh footer reads 20% after a 60% marker, `handover_hint` returns nothing and the code falls back to the old band (`:59`, `:223`). Every prompt and Stop then says "No new phase", and 50–60 no longer re-alerts on tool use.
   - **Fix:** let a fresh reading below 50 clear the marker. Keep the fallback for a missing or stale footer.

5. **A registry error drops the whole hint.**
   - **Prompt:** past 50%, the lookups at `:103` and `:224` can raise `sqlite3.Error` or `Conflict`. `main` then discards all the context, including "Verify ownership before writing".
   - **Stop:** if `observe` fails at `:195`, that turn's review is skipped.
   - **Fix:** catch both locally.

6. **The launcher now accepts `resume --last`.** The old test rejected it. It stays on the managed server, but it picks by recency, against `continuity.md:16` ("Never choose the newest thread by position").
   - **Fix:** accept a UUID only.

## C: pre-existing or outside the change
- The `PostToolUse` matcher covers only Bash, `exec_command`, `apply_patch` and `spawn_agent`. Alerts during other tools wait for a matching tool or Stop.
- A footer older than 45 seconds gives no first alert, for example right after a long command.
- `dxb-astra-cli resume` without a UUID sends "resume" as a prompt.
- `tools.raw` is red: 991 of 992 passed. The failure is in motion blur (`[1,1,3]` against `[1,1,2]`), which looks unrelated.

## What holds

| Check | Result |
|---|---|
| Follow-up at 50, 55, 60 | Works for a registered active job: one alert per new 5-point band on tool use, plus a reminder on each real prompt |
| Duplicate loops | None found. One Stop review per turn; all three loop logs show `POSTS 2`, then the turn completes |
| Ownership | Unchanged after the Stop review in all three logs |
| Launcher routing | New work, prompts and resumes carry no `--remote`; only `--isolated` uses the private socket |
| CEO can still write | Yes, no hook blocks a prompt. Each turn past 50% with an active job costs one extra model step |

**Other suites:** focused tests (42, 19 and 10), launcher 7/7 and foundation 316/316 passed; the typecheck shows no errors.

**⚠ UNVERIFIED — requires human-eye confirmation**
- The launcher tests use a stub `codex`, so they do not prove that a real launch reaches the phone-connected server.
- Each loop log starts a fresh thread at one level. The 50→55→60 climb in one session is covered only by a unit test.

Fix B1 to B3 before calling the recurrence prevented.
