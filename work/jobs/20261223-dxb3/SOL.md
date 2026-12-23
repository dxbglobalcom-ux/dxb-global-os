# DxB 3 independent review

Range 881fd8b3f..817fe4ce4, fixes 0b6340731. This was an ordinary workstation implementation. The review also exercised the three actual critical review routes together. No second review of the same change.

The lead ran `node tools/scripts/governance/seats.mjs open SEAT "$HOME/.local/share/dxb/dxb3-leads-1223/review" "$HOME/.local/share/dxb/dxb3-leads-1223/review/brief.txt" --job dxb3-leads-1223 --critical` for auditor, second-auditor and third-auditor at 18:17:45 UTC on 2026-12-23. All exited 0 with reports. Sol finished at 18:19:36, Astra at 18:19:08, Fable at 18:21:55. Sol and Astra identified their models and High in read-only session headers. Fable's launcher selected High. No independent measurement of its inference effort. Raw reports remain private in review/audits under the same evidence directory. The lead used one English brief, without other findings, and reviewed the evidence separately.

| Finding | Disposition and check |
|---|---|
| A, Sol and Astra. The separate critical master could not resolve the owner's assignment. | The lead resolves both fields before starting the master with explicit model and effort. The owner and wrong-worker cases and a tool-free critical Opus probe cover the distinction. |
| A, Astra. Temporary output could be visible outside the denied report directory. | Both streams now reside in the denied directory. A real script with a test double verified capture and cleanup. Two concurrent real read-only sandboxes refused the other fixture's output while allowing the brief. This does not establish that the earlier temporary streams were accessed. |
| B, Sol. A valid owner could supply a different job's evidence. | The registered call checks canonical folder, brief and job identity, including links. Cross-job cases fail before launch. The unregistered route remains an explicit lead selection, without ownership rights. |
| B, Astra. A failed Fable report could block the next attempt. | The seat dispatcher keeps failed output separate, serializes attempts for each seat, and preserves a successful report. Simulated failures, retries and refusals passed for both Fable seats. |
| B, Fable. An omitted lead selected the wrong contract reader. | Opening requires an explicit selection. The unassigned Claude launcher still has its lookup default. |
| B, Sol and Fable. Easy and fallback instructions conflicted with the intended assignments. | Easy work stays with Sonnet. An unavailable Sol on ordinary Opus work routes to a fresh Astra reviewer. The Fable stand-in is reserved for OpenAI work. |
| B, Fable. Quota takeover effort disagreed with the roster. | Both temporary Astra limit lanes resolve to XHigh. Regular jobs remain High by default. |
| B, Fable. Generic rejection could mask the wrong error. | Independent model and level mutations now check the specific diagnostic. |

Other observations: The existing exceptional escalation path for a failed master remains distinct from splitting coupled work. Plan and implementation reviews use separate folders. The stale version in a launcher comment does not select a model. Missing seat input now prints usage. The unrelated graphics mismatch is recorded in the [job summary](../../Codex/2026-12-23%20-%20DxB%203/Summary.md).

The final targeted run passed 34 roster tests, 18 refuter cases, 7 Fable launcher tests and 9 continuity cases. The exact owner also exercised both transfers and all 15 live lookups. The corrected isolation and failure paths were tested with controlled inputs, without repeating the three model reviews.
