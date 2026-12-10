# The door's audit — one blind pass, by the stand-in

Audited by Opus 5.5 at high (the `refuter` seat) instead of the auditor — read-only by word, not by tool — because
both GPT auditors stood at their quota until 2026-12-10 09:00 (`sol.err`). Range `d2ab72c2..a6c01926`.

What the lead did with it (commit after this one's parent): A1 fixed — the context gate's 50 % line and its case;
B1, B3, B4, B5, B7 fixed in the door; B2 fixed except that an Opus hand may still write at `xhigh` — his word of
2026-12-08 allows it, and rule 6 is about the session's own level; B6 fixed in the new entry, the two older entries
are named in its conditions and left as the history they are. C1–C4 stay here: the auditor's mirror of the doors
(`.agents/skills/`) is stale since 2026-11-30 and was not regenerated — other sessions hold uncommitted doors.

---

I read the brief whole, followed it, and changed or wrote nothing. The one 50 % line in the context gate goes against rule 5, so the work does not pass yet (A1).

**Read whole:** the brief; the old door (`git show d2ab72c2:…/SKILL.md`, 422 lines); the new door (a6c01926, 367 lines); `handover.md`; the full diffs of the hook, the test, the xhigh skill and the ledger; and the xhigh skill itself.
**Read in part:** `tools/scripts/ops/dxb-context-gate.py:95-130`; `dxb-effort-warn.py:48-56,100-165`; `effort-warn.test.ts:180-240`; `dxb-warm-wait/SKILL.md:8-32`; `dxb-verify/SKILL.md:24-40,88-95`; `dxb-cost-gate.py:925-942`; nine ledger entries pulled out by key.
**Only searched (grep):** `~/.claude/agents/*.md`, `tools-test.out`, the `.agents/` mirror, references to `dxb-team3 §N` across the repo and `~/.claude`.
**What failed:** one command had `cd` inside a compound command, against the audit's rules. `dxb-prompt-gate` blocked it. I re-ran it with an absolute path and it worked.

## Commands and their decisive output

- `wc -lc` old and new door, and `handover.md` → old 422 lines / 38,551 B; new 367 / 33,147 B; `handover.md` 35 / 3,304 B.
- Diff of old door lines 348-378 against `handover.md` lines 5-35 → **IDENTICAL**.
- Second prompt: old door 394-411 against `helper-writer.md` and `builder.md`, whitespace normalised → **PROMPT2 IDENTICAL** in both. The header in both seat files says "burada 'user' baş mühendistir".
- `tools-test.out` header → `tools:test at d2ab72c2 + working tree (door, hook, hook test, ledger)`. Result: `Test Files 54 passed (54) · Tests 967 passed (967) · EXIT=0`. `effort-warn.test.ts (94 tests)` passed.
- `node … opening-budget.ts` → `6/6 PASS`.
- `diff .claude/skills/dxb-team3/SKILL.md .agents/skills/dxb-team3/SKILL.md` → the mirror differs. It also differed from the **old** door (lines 149-153, 166-171, 236-240), and it has no `handover.md`.
- `sed -n 105-117 dxb-context-gate.py` → the 50 % line reads "finish the piece in hand well and hand over at this clean break (dxb-team3 §7)".
- `grep "read whole|only searched"` in the `helper`, `gatherer` and `scout` seat files → no match.

## a. The six rules

| Rule | Claim | Verdict | Finding |
|---|---|---|---|
| 1 | In the door (new door 169-174) and lean | Stands, with a gap | Adds "his words" to the exceptions; that is reasonable. The new check that a reading hand says what it read whole and what it only searched (lines 171-172) has no carrier: see B4. |
| 2 | Hands run trials and tests; the lead looks only at the whole run's verdict | **Refuted** in part | B1 |
| 3 | Already held by warm-wait step 6 | **Refuted** in part | B6 |
| 4 | Pieces split by weight (§4 232-235) | Stands, but inconsistent with older text | B3 |
| 5 | Three clean breaks (§7 319-327) | Stands in the door; the context gate's 50 % line contradicts it | A1 |
| 6 | Deepest level only for a design decision (§2 118-121) | **Refuted** in part | B2 |

## b. Contradictions
A1, B1, B2, B3 and B6.

## c. Loss: removed old-door lines, one by one

1. Old 8-9, the line pointing at the previous door (`dxb-team2`, "opens only when named"): still held by `dxb-team2`'s own description. No loss.
2. Old 99-100, `second-plan.sh` "stays outside this flow", with its marker for `plan-writers-sealed-independent-2026-10-19`: that entry's "where" does not name this door. No worse.
3. Old 122-124, the holding's build is managed at xhigh: deleted under LAW A and named in the new entry's conditions. But `holding-build-managed-at-xhigh-2026-11-22` still lists "where: dxb-team3 §2", so the record points at text that is gone (part of B6).
4. Old 125, "the build, the fixes and the tests at the level the piece's weight asks": survives in part ("weighty code" at high). No worse.
5. Old 147-148, "A piece this section leaves at medium needs no lift when a medium helper-writer or easy-writer writes it": gone, and not in the ledger's list of cuts. No worse, because the seats' rows give their levels.
6. Old 153, "Fable 5.2 writes nothing at xhigh": still stands at new line 225. Its second half ("xhigh is for managing") goes under LAW A.
7. Old 155-158, how the hook reads the session's own level: the instruction to open a skill when the level is unknown is kept at 133. No worse.
8. Old 176, "The second auditor finds and never writes": still in the table at 162. No loss.
9. Old 180, "may read and do as much as it judges right": LAW A, listed.
10. Old 188-191, the quota details (the 5-hour window, `dxb-usage`): the hook still prints them. No worse.
11. Old 234, the lead "runs its tests": LAW A. But the replacement contradicts rule 2 (B1).
12. Old 238-240, the easy writer, with its marker: kept at 156, 166 and 197. No loss.
13. Old 329-331, a session takes a piece it can finish before 45 %: LAW A, listed. But the ledger entry `careful-build-rhythm-and-handover-every-session-2026-11-22` still describes the old rule as current, and its marker stays at new lines 328 and 331 (part of B6).
14. Old 335-337, "a piece still open at 45 % is finished first", "the clean break and the quality decide, not the number": replaced by rule 5. The context gate still says the old version (A1).
15. Old 324-326 and 339, "nothing is lost", "the meter only informs", "continues in full": covered by "never shortens" and "refuses nothing" at 323-326.
16. Old 348-378, the hand-over note's form and the operator steps: moved word for word (d).
17. Old 384-385 and 394-411, the second prompt in full, put into every brief for a Fable writing seat: the seat files hold it word for word. But the lead and the fork, which have no seat file, now have only a summary that drops two clauses (B5).
18. Dated history asides: no instruction in them.

## d. The moved text
Word for word: the diff shows IDENTICAL. A session reaches it from §7 lines 337-338, and the gate's line points at §7.

- During commit dd936447 the pointer led nowhere; it is resolved at a6c01926.
- Partly duplicated: B7.

## e. The hook's sentence and its cases
- The cases can go red: they check exact text and include `not.toContain("plan or work runs at xhigh")`. The raw output shows 94 passed.
- They pin only the hook. Nothing checks the door against the hook. The door's extra "the weighing of who does what" at xhigh (line 119) is unpinned and differs from the hook (B2).
- The run's tree list does not name the xhigh skill or `handover.md`. The opening ruler I ran covers the skill: 6/6 PASS.

## f. The ledger entry
Refuted in part: B6.

## g. Size
- The door goes from 422 lines / 38,551 B to 367 / 33,147 B: −55 lines, −5,404 B (−14.0 %), all of it loaded at every opening.
- `handover.md` (35 / 3,304 B) is loaded only at a hand-over. Door plus `handover.md`: 402 / 36,451 B.
- The xhigh skill description grows by about 27 B; the opening ruler passes.

---

## A — does not pass

**A1. The context gate tells a session to finish the piece, against rule 5.**
`tools/scripts/ops/dxb-context-gate.py:115-116` (and the identical `~/.claude/hooks/dxb-context-gate.py`, 14,178 B), docstring lines 8-9.
- **Claim:** "hand over at the first clean break after 45 %" is now the rule.
- **Verdict:** Refuted.
- **Scenario:** a session reaches 50 % after the first break (its contract audited and committed). The gate says, once and live, "finish the piece in hand well and hand over at this clean break". The session goes past breaks 2 and 3 into 60 % and more of its context. That is exactly what he said the hand-over prevents ("Konteks çok dolunca beyin çalışmıyor"). The door (§7 321-323) says "never between two" breaks, but the gate wins at the very moment the rule matters.
- **Evidence:** the `sed` output above.
- **Correction:** the 50 % line says "hand over at the next of the three clean breaks (dxb-team3 §7)". Update the docstring and `tools/tests/hooks/context-gate.test.ts`, and change both copies.

## B — fix in the same turn

**B1. Rule 2: the lead still runs trials and reads hand test output.**
- New door §3 221-222: "reads the diff and the hand's test output, and tries itself only the spot its judgement rests on".
- §4 258: "the lead runs the evidence the auditor gave".
- These contradict rule 2 ("yönetici yalnız toplu koşunun sonucuna bakar") and the door's own line 173 ("of the tests it looks at the suite's verdict").
- The ledger's "what" (2) claims the door says the opposite.
- **Scenario:** a lead re-runs filtered tests itself and fills its context with test output.
- **Correction:** a hand runs the trial and the auditor's evidence; the lead reads the result. Line 221 drops "the hand's test output" and "tries itself".

**B2. Rule 6: writing at xhigh still allowed in several places.**
- §2 120 says "nothing is written at `xhigh`".
- But §2 145 and §3 155 keep the Opus writer "at `max`, `xhigh` or `high`".
- §8 347 newly names `builder.md` as a Fable writing seat, and that seat is Fable 5.2 at `effort: xhigh` and writes code.
- §2 119 also allows xhigh for "the weighing of who does what", which is managing. The hook (`dxb-effort-warn.py:130-137`) says managing is high, and rule 6 says "yalnız tasarım kararında".
- **Scenario:** a lead opens an Opus writer at xhigh, or opens `builder`, by the door's own words.
- **Correction:** drop `xhigh` from lines 145 and 155, and drop "or the weighing of who does what". In §8, name only `helper-writer.md`, or say outright that `builder` is not a seat here.

**B3. Rule 4 sits badly with the older text.**
- §4 229, 238, §3 162 and the header at 10 still put Fable on any "important job". §4 233 gives both auditors only to "heavy" pieces. A light piece in an important job gets two different answers.
- §5 274 and flow line 41 say the suite runs "before the auditor", but a light piece's suite runs only at the end of its group (234-235, 276-277). The per-piece auditor then audits with no suite output.
- The second break, "built, the suite green" (§7 320), never happens for a light piece in the middle of its group.
- **Correction:** say whether the important-job rule or the heavy-piece rule decides on Fable. Say that a light piece is audited with its own tests and typecheck, or that its group is audited at the group's end. Add that the second break for a light piece is "built, its own tests and typecheck green".

**B4. Rule 1's safeguard has no carrier.**
§3 171-172 requires a reading hand to say what it read whole and what it only searched. Neither `helper.md` nor `gatherer.md` says so, and the door does not tell the lead to put it in the brief. His own words were "atladığı bir şey olmasın". Put it in both seat files, or into the brief requirement.

**B5. The second prompt's summary drops two clauses.**
For the lead and its fork, which have no seat file, the summary at §8 355-356 drops "offering to wait → proceed" and "does not override the need for confirmation on risky or destructive actions". The registered entry `video-prompts-in-the-door-2026-11-10` names §8 as where it lives. Keep the two clauses in the summary.

**B6. The ledger entry.**
- "verbatim" leaves out "Hani bir şey söylensin söylenecekse." with no `[…]`.
- It begins "Yani devir işini…" where the brief has "devir işini…". I cannot tell which side is exact without the transcript (UNVERIFIED).
- His word "Tamam da orada atladığı bir şey olmasın…", which B4's sentence rests on, is not registered.
- "what" (2) does not match lines 221 and 258 of the door.
- "what" (3) says "nothing else comes to him in between — already the doors' text". But warm-wait step 6 (`dxb-warm-wait/SKILL.md:27-28`) also lets the session write "when a part closes", and only while he is away. The door's §3 181-182 still tells him in a line when it waits for a quota reset.
- Two older entries are now out of date: `holding-build-managed-at-xhigh-2026-11-22` ("where" still names §2) and `careful-build-rhythm-and-handover-every-session-2026-11-22` ("what" still states the deleted 45 % piece rule).
- **Correction:** fix the verbatim, fix "what" (2) and (3), and add a superseded note to the two older entries.

**B7. Part of the moved text is still in the door.**
`handover.md:3` says the text "stood in the door until 2026-12-09". But its lines 5-6 and 33-35 are still in the door at §7 336-341. A later edit to one copy will make them disagree. Remove the copy from one side.

## C — older than this change

- **C1. The auditor's mirror is stale.** `.agents/skills/dxb-team3/SKILL.md` already differed from the old door (old lines 149-153, 166-171, 236-240; the mirror's last commit is 901d75f2 of 2026-11-30). It now lacks this change and `handover.md`. `dxb-verify/SKILL.md:37-38` says the author regenerates the mirror after a door change. The auditor reads an old door.
- **C2. Pointers to a builder row that does not exist.** `builder` (Fable 5.2 · xhigh, a writer) contradicts "no Fable 5.2 writer runs at xhigh" (old line 238, new line 225). `tools/scripts/ops/dxb-cost-gate.py:939` and `~/.claude/agents/debugger.md:22` point at "dxb-team3 §3" for `builder`, and §3 has no builder row, before or after.
- **C3. max.** §2 122 says `max` "stands only for the Opus 5.5 that plans", while lines 145 and 155 give Opus writers `max` (the same at old 127 against old 152).
- **C4. Stale test comment.** `tools/tests/hooks/effort-warn.test.ts` (the comment above the "Everything else" case) cites "dxb-team3 section 2: short narrow glue". That text is not in §2, before or after.
