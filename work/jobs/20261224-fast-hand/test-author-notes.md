(2) Coverage
155/155 distinct case IDs appear in test method names.
W 25/25, H 25/25, S 25/25, R 50/50, C 23/23, L 7/7.
Missing IDs: none.

(3) Today's run
Command: python3 -m unittest discover -s tools/fast-hand/tests -v
Passed 9, failed 0, errors 19, elapsed 0.883 seconds.
All 19 errors were missing product modules. Nine test files failed during discovery and ten isolated import tests errored.
The run ended by itself. No fake brain process or temporary test directory remained.

(4) Interpretations, omissions and contradictions
§2, §9 — CONTRACT-SILENT. The session ID's location is unspecified. The fake supplies both envelope session and session.created.data.id.
§5 — CONTRACT-SILENT. The relationship between seq and frame_seq and the presence of target on non-point commands are unspecified. I used equal sequence numbers and supplied target on point commands only.
§6 — CONTRACT-SILENT. The safety risk field's type is unspecified. I used the numeric value 0.9.
Those are the only three CONTRACT-SILENT comments. Further assumptions and interpretations follow.
§0.2 — The fake's script representation, command ID generation and confirmation ID format are unspecified. I chose local conventions and correlated replies with the IDs actually sent.
§3, S16, W11 — JPEG colour tolerance is unspecified. I allowed five grey levels either side of the expected uniform colour.
§4, W22 — Silence could begin before or after task activation. The numbered case says after the text, so the fake sends no active event or subsequent message.
§5, §7.4, R32–R35 — Exactly one result per command conflicts with cancelling a parked command through nack. I treated nack as cancelling that command and expected no subsequent result for it.
§6.3, C2 — The pointer after cancelling a drag could mean the last commanded location or the restored location. I used the restored location because it is the last point the hand moved to.
§7.1, S12–S15 — Whether the planned look is included among the twenty observations is implicit. I included it because the observation interval includes T.
§7.1, S20 — The case permits fewer than ten letters. The per-character check requires stopping immediately after the third, so I expected exactly three.
§7.1, S23 — An old look could appear initially or only before action. I used an initially old look for S23 and separately tested an old look appearing before action with successful recovery.
§7.2, §8.1 — The asking rules cover hold forwarddelete and hold return, but parsing forbids both. I tested parser rejection and separately constructed Steps to exercise the defensive asking rules.
R18 — The first example omits brain_asks=True. Rule 1 requires debt, so I supplied True and separately tested False.
R21 — The two-word expression satın al could return the phrase or its first word. I expected satin because §7.3 specifies the first matching folded word.
R21 — A Turkish match could return the stem or the complete folded word. I expected the complete word, including its suffix, following §7.3.
§7.4, R35 — Whether hold shift belongs in resumed history is potentially ambiguous. I included it because §7 explicitly classifies hold as acting.
H5 — Five intermediate moves could exclude or include the endpoint. I included the endpoint because §8.3 says the last of at least five moves reaches the end.
H17 — A standalone plus is both a separator and printable ASCII. I tested it as a literal key as well as plus and ctrl++. I used the named spellings for space because incoming lines are trimmed.
§8.2, H17 — rightsuper is canonical but absent from its written-form list. I tested rightwin and rightcmd as the specified spellings.
§9 — No exact wording is prescribed for question explanations or most failure reasons. I checked nonempty explanations and specified error prefixes.
§10 — The fake process's recording mechanism and readiness signalling are unspecified. I used temporary JSONL records and a readiness event.
No numbered case required the real screen, real brain or external network. All 155 have testable substitutes within the contract.

(5) Highest-value defect detectors
S16 — test_S16_requires_a_look_after_the_decision catches reuse of a pre-refusal frame even when its sequence number is newer.
S20 — test_S20_focus_changes_mid_type catches continued typing into a newly focused window.
R31 — test_R31_stale_yes_is_spent catches reuse of an approval after the approved scene has changed.
R40 — test_R40_drag_end_before_button_down catches pressing the mouse before checking a dangerous destination.
Unnumbered scene promises include exact change thresholds, the 200-frame minimum, frozen restless-cell history, successful restart and refusal-count reset. I added tests for these.
Unnumbered asking promises include debt correlation, summary fallback, rule priority, spent approvals, parked refusal, empty resumed history and dangerous manual drops. I added tests for these.
Remaining gaps include the exact settling maximum, exactly half the cells restless, every ordering of simultaneous guard reasons, and distinguishing the question-opening picture from the original planned picture after parking.
The suite also lacks exhaustive coverage of multiple held modifiers during resumption and every interaction between approval flags, held buttons and brain debt.

(6) Source read
I read the entire 828-line contract, including its notes. I read no earlier implementation or brain source.

tests/isolated/sitecustomize.py additionally requires CLI children to avoid importing gi, dbus, core or freefall, launching an executable ending in freefall, or connecting to any IP other than 127.0.0.1.