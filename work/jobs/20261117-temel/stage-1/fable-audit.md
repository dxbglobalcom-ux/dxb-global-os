# Blind audit — stage 1's cut (BUILD.md) and the plan's adaptation of 2026-12-08

## Step 1 — written from the brief and PLAN.md at HEAD, before the blind folder was opened

**What the stage must guarantee.** One job crosses every door once (intake → birth → claim → seat → artifact → his choice → check → request → his release → outbox → delivered once), and each door refuses its named wrong caller. Every §6 trial is a locked case that needs no model. Three resident processes run under their own logins. Nothing leaves the bench. The story runs stubbed, then live, and his eye is asked only for what is real.

**Risks.**
- About 25 parts arrive thin at once, so pieces run oversize.
- A stub or scripted actor hides the fault it replaces.
- A door built before the table its authority check needs gets retrofitted, and its lock remade.
- The wall and the maker's terms decide what a seat is; measured late, they undo earlier work.
- A live seat has a shell on his workstation.
- The first rows must be carried over a real upgrade.
- His looks are batched at the end.

**My order.**
- Before any piece: the maker's terms read; the wall measured; how his sign-in reaches a door measured; the two texts and the drawing put before him.
- Chain lane: principals and sign-in → shape → events, append-only and the "look" sender in one writer → jobs, parts, law → runs, attempts, claim, alert rows, the register → desk → birth door → artifacts → outward path → memory → inbound and the reader's login → conversation → the office → the story on paper.
- Processes: engine → liveness reader → model door → assembler → runner and tool door → gates and handover → executor → intake → read contract → screen → story by itself → live → verdict.

**What makes a cut wrong.**
- Too little: a trial with no locked case; a §12 row without a home; a thin part missing; a proof that cannot go red.
- Too much: router, proxy, lanes, his stop, patterns, cost rows, settings, a shell chosen for B32, anything designed for a "not now" row.

## Verdicts

**The cut.** Its coverage is nearly complete: every §6 trial and every §12 row for stage 1 has a piece. Its order is wrong in the chain lane, the path by which his sign-in reaches any door is in no piece before 30, and at least six pieces are larger than a session. Fix A1–A3 before piece 15 starts.

**The adaptation.** Most [1b] sentences are faithful (C52, B86, the card, the spec's inputs, his ruling's core). "It asks nothing new of him" is not true: the prospect paragraph, the ninth point and "the one ground" each go beyond their source, and the specialist-era sentences still stand unreconciled.

## Findings on the cut, most serious first

### A1 — the chain lane's order misses five dependencies · class A
- **Claim:** BUILD.md:440 gives `15 → 16 → … → 26`; BUILD.md:84–85 says each process is built "against doors whose tests are already locked".
- **Verdict:** REFUTED.
- **Finding:** five pieces need a table or door a later piece makes. Each forces a retrofit and a remade lock, which is the cost choice 2 exists to avoid.
  - Piece 18 writes "the brief as the desk's first entry" (L197); `desk_entries` is piece 19 (L208).
  - Pieces 19 and 20 check "the caller's run" (L212) and the hand-in "at the part's end" (L219); `runs` is piece 21 (L227). Piece 21 then changes the doors of 17, 19 and 20 (L229–230).
  - Piece 21 blocks "with an alert's row" (L231); `alerts` is piece 29 (L310).
  - Attempts name a register row (PLAN §2 G); the register is piece 31 (L329).
  - Piece 23 adds the card's read to the birth door of 18 (L254). Piece 30 adds the "look" send to "every door write of pieces 17 to 24" (L315–316): an M-class writer editing F-x doors.
- **Correction:** order the lane 15 → 16 (with the register table) → 17a events, append-only, the one event writer that also sends "look", alert rows → 17b jobs, parts, law → 21 → 19 → 18 (with the card's hook) → 20 → 22 → 23 → 24 → 25 → 26. The sender's §12 cases move to 17a; piece 30 keeps only the surface side.

### A2 — nothing lets his sign-in reach a door before piece 30 · class A
- **Claim:** "he signs in" and the read policy at 15 (L164–168); his choice at 20 (L221); "a decision from someone who is not the CEO, signed in for real" at 22 (L246); his turn at 24 (L264); the API "in 30" (L408).
- **Verdict:** REFUTED as ordered.
- **Finding:** between 15 and 30 a "real sign-in" can only be simulated by setting claims on a database session. That is the path PLAN §2 C forbids, and it proves less than the trial says. Exposing `os` to the API is also the widest identity-boundary change of the stage, and it sits in an M-class piece.
- **Evidence:** `foundation/bench/supabase/config.toml:27` has `schemas = ["public", "graphql_public"]`. the-chain.md §4 gives `authenticated` no USAGE on `os`.
- **Correction:** piece 15 (F-x) measures and builds the path: the API's schema list, USAGE for `authenticated`, its 8-second statement timeout, and the stranger's HTTP half (§12 row 7b). Pieces 20, 22 and 24 then test over HTTP with a token the bench's sign-in issued.

### A3 — the maker's terms are read at piece 31, sixteen pieces in · class A (order only)
- **Claim:** BUILD.md:334–335 and risk 5 (L456–457) say "read in 31 before the door is signed".
- **Verdict:** UNVERIFIED as to content (I could not read the maker's terms; no web access); REFUTED as to timing.
- **Finding:** if the line does not carry a resident seat doing client work on a subscription login, stage 1 changes scope and money. The key route needs the proxy (stage 2; STACK.md:37 says "the tool is not chosen yet") and a prepaid balance, which is his click. My recollection is that the SDK's documentation asked third parties not to offer claude.ai login without approval; treat that as a reason to read it now, not as a fact.
- **Evidence:** stage-0/BUILD.md:692–693 leaves it open.
- **Correction:** read it before piece 15, with §8 item 3 (reading the window without a session); one line to him if it does not hold.

### B1 — six pieces cannot be finished in one session · class B
- **Claim:** BUILD.md:139–140 says each piece ends before 45 %; L451 names 17, 21, 30, 33 as candidates, "measured on 15 and 16".
- **Verdict:** REFUTED by stage 0's own record.
- **Evidence:** stage 0 delivered seven schema files and two doors in pieces that split into 6a–c, 7b, 9b, 13b–e. Every chain change moves three hand-written snapshots, `REAL_SCHEMA_FILES`, the counts and the auditor's lists (the-chain.md §8.2).
- **Correction — where to cut:**
  - 15: (a) principals, `fn_actor`, seeded rows with the first rows proof; (b) sign-up closed, the sign-in step, the API path, the baseline text.
  - 16: (a) companies, clients, contacts, channels; (b) departments, agents, seat roles, tool rows, menu, library.
  - 17: as in A1.
  - 18: (a) birth door, brief, deal; (b) rulings, the code step, the screening part.
  - 24: (a) inbound and the reader binding; (b) conversations and turns.
  - 30: (a) read contract; (b) the surface's face, which waits on his yes to the drawing (L150–151) and so cannot share a piece with (a).
  - 33: (a) runner and tool door; (b) quality gate and handover.

### B2 — the wall: started too late, tested against real secrets, two gaps · class B
- **Claim:** BUILD.md:285–293; "27 must stand before 33" (L441).
- **Verdict:** STANDS as a piece; its placement and tests are REFUTED.
- **Finding:**
  - Piece 16 fixes "its wall's profile" (L177) and piece 20 the store "outside every seat's working folder" (L219) before 27 has measured what a profile can express.
  - Tests "seen red for the right reason" mean a bare process really reads the subscription's login file and writes into the construction's home. They need canaries and assertions that never print content.
  - "A plain process started the way the seat's shell is" does not exercise the runtime's own file tools, which run in the session process.
  - Nothing is said of the shell's outbound network. A live seat at 37 with open network is an outward path past the classifier (§2 H).
  - "Whole seat process in `bwrap` carries the login" (L292) and "login file read-denied to the shell" (L289) cannot both hold in one layer.
  - "What the messaging token and socket open" exists only inside a running session, so it is a measurement with a receipt, not a plain-process locked case.
  - The seat must die with its runner, since stage 1 has no stop.
- **Evidence:** PLAN §2 C L156–160; stage-0/BUILD.md:688–691. What the session runtime offers is UNVERIFIED: its package is not in this copy.
- **Correction:** 27's measurement runs first, beside 15. Its contract names two layers (session process; shell), no shell network at stage 1, a tool allow-list as a locked case, canary paths, and die-with-parent.

### B3 — the anchor: the reading is right; "through stage 1" is not safe · class B
- **Claim:** BUILD.md:87–91.
- **Verdict:** the reading of the-chain.md §3 STANDS (L87–91 there: "applied" means held at the anchor; the lead alone moves it). The consequence drawn is partly REFUTED.
- **Finding:** §12 says "the anchor not moved past it" about the first seeding file, not about the whole stage. With the anchor at `a32292c9` (`from.txt`), the upgrade's rows exist only in stage-0 tables. No stage-1 table is ever carried over a change with rows in it, and stage 2 would inherit an upgrade proof that starts at stage 0. In-place edits are safe on a disposable bench and each still needs a lock commit.
- **Correction:** keep in-place correction until piece 26 is green. Then the lead moves the anchor to that revision, with `rows.sql` taken from the story's own rows, so every chain file of 28–38 is proven over real rows. Move it again at 38. Record both as lock commits.

### B4 — "one story, three times": sound, on two conditions · class B
- **Claim:** BUILD.md:76–81, 277–283.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION.
- **Finding:** the paper pass proves something the later passes do not: that fifteen doors compose, before any process hides which side is wrong. Two things let it hide a fault.
  - The story is a product package (`foundation/story`, L109), not a locked test directory. The writer of 36 could weaken the assertions (the-chain.md §8.5).
  - It cannot see what lives outside the database: the quality gate (PLAN L327, "code in the seat runner"), the wake, lease timing, the assembler.
- **Correction:** assertions under `foundation/tests/story/`, locked at 26, with actors behind one interface. The SPEC lists what the paper pass does not prove. The live pass replays the same assertions over the rows as a receipt.

### B5 — the idle proof cannot go red where it is locked · class B
- **Claim:** "an idle stretch of beats with no run opened" at 28 (L301–302); the hour at 36 "on demand" (L379).
- **Verdict:** REFUTED as proof of §8 item 10.
- **Finding:** at 28 no carrier of a model exists, so zero calls is true by construction.
- **Correction:** a locked case at 36 on the stub's own call counter and the attempt rows, with a planted idle caller that turns it red. The live hour at 37 is measured on the subscription's usage.

### B6 — no piece makes the reader's login · class B
- **Claim:** "a login that can call one door" (L367–368); "the binding of a reader to its source" (L260).
- **Verdict:** REFUTED as complete.
- **Finding:** N.5's starting design (PLAN L591–595) is one reader login class and a source token. `os_reader` is the read role, not this. A fifth login is a chain file, a separation line and a bench change. The function file of 24 can grant only to a role that already exists.
- **Evidence:** `logins=4` is spelled in 17 locked test files.
- **Correction:** the role and the token's row land in 24a, with the stage-0 locks it moves named.

### B7 — the missing-reason rule refuses the class-fixed checks · class B
- **Claim:** "A part handed to a seat other than its job's owner carries the caller's reason, and is refused without it" (L189–191).
- **Verdict:** REFUTED as worded.
- **Finding:** check parts, the screening part, the two planners and their judge, the studio's hands and Hermes are all other seats, and none is the master's call (PLAN §4 rules 3 and 5; §2 D).
- **Correction:** the rule applies to parts of kind *work* opened by the owner; parts fixed by the job's class carry the rule that made them.

### B8 — the needs check does not belong at the birth door · class B
- **Claim:** L201–202 puts it in the birth-door piece.
- **Verdict:** REFUTED as placed.
- **Finding:** a signed deal whose seat lacks a tool would leave no job at all, only a refusal, and the refusal may consume the source key.
- **Correction:** the job is born and waits on the named need with an alert; the check runs at the move into `working`. At stage 1 only tools are checkable.

### B9 — the gate's evidence, and the bare arm · class B
- **Claim:** L351–353; the two arms at L384–385.
- **Verdict:** REFUTED as consistent.
- **Finding:** if "its check tool's output" is text the model writes, it is forgeable. If the gate requires it and the check tool lives in the book, the no-book arm can never report done.
- **Correction:** evidence is the tool door's own `tool_calls` row, bound to the artifact version's hash. The check tool is a seat tool in both arms; the arms differ by the book's text only.

### B10 — "the gate's hook on and off" · class B
- **Claim:** L355–356.
- **Verdict:** REFUTED.
- **Finding:** PLAN names no hook; the gate is code "that no flag skips". The test needs either a switch the plan forbids or a live session in a locked test.
- **Correction:** B70's thin proof is a locked case over the runner's whole configuration surface: no argument, variable or setting lets a result without evidence pass.

### B11 — his one-line order has no machinery · class B
- **Claim:** §7 sends it to "24 (the turn), 37 (the brief, live)" (L410).
- **Verdict:** REFUTED as delivered.
- **Finding:** no piece builds the counterpart's seat role, its birth tool (piece 33's list, L349–350, has none), or a home for an advertisement on a menu of one site type.
- **Correction:** 33a adds the counterpart's `job_open` tool with `on_behalf_of`. A locked case proves turn → run → job whose brief holds his sentence verbatim and whose assembler input carries the page. The SPEC says which job type the order lands on.

### B12 — E1 and E2 are not at the stage's opening; a gate of the order is lifted · class B
- **Claim:** L144–155, L441–442.
- **Verdict:** REFUTED against PLAN L984–985 ("It opens with two things for his eye").
- **Finding:** his word of 2026-11-29 says when screens are drawn. It does not lift ORDER.md:160–163's gate that he reads the synthesis first. The cut treats these as a conflict and picks one.
- **Correction:** both go to him before piece 15, with one line naming the gate. I did not read B22.md to see whose sentence the gate is.

### B13 — the mail server the bench starts · class B
- **Claim:** L99–101, L372–373.
- **Verdict:** sound as the locked reader; REFUTED as "measured: which sources redeliver" (L69–70).
- **Finding:** it proves the process isolation that decision 8 asks about. It cannot prove origin verification (the test injects its own mail), a provider's rate limit, or redelivery.
- **Evidence:** `config.toml:119–120` has `[local_smtp] enabled = false` today.
- **Correction:** the SPEC lists what of §8 item 13 stays UNVERIFIED after the stage. The server binds loopback only.

### B14 — the screen at 30, his eye at 37 · class B
- **Claim:** L104–106.
- **Verdict:** STANDS AFTER ATTEMPTED REFUTATION, with a better offer.
- **Finding:** calling a rehearsal a rehearsal keeps the first law. But at 30 the engine (28) and the reader (29) are real: beats advance, and a stopped engine shows stopped. That half of his acceptance test needs no stand-in.
- **Correction:** offer him the screen at 30 for life at rest only. The script driver is a test fixture with no switch in the surface. The browser eye check is labelled ⚠ UNVERIFIED — requires human-eye confirmation. The stack "for B32's shell" (L322–323) is B32's decision, not an M-class piece's.

### B15 — smaller gaps · class B, each before its piece
- **Liveness (29):** it measures "what a probe costs" yet leaves probes to stage 2, and "failed link" has no writer. Readiness's first writer is the model door's window read (31), not 29.
- **Halal step (22):** no thin code step stands at the outward door. One function with two call sites would keep any act from leaving unscreened. The first rulings are seeded at 18 but shown to him "before 37".
- **Stub carrier (31, 36):** it is product code that resident processes select. It should be constructible only on a bench-made instance and named `stub` on every attempt row.
- **Bench changes:** adding a step at 26 moves `steps=27` in `foundation/tests/bench-command/`. Pieces 15 and 35 also change the bench. The whole bench command should run after every piece that does so, not only after 26, 36 and 38.

### C — notes
- `bwrap` (L62) is in no row of STACK.md; I could not read `/usr/bin` to confirm it.
- The TLA+ check in 21 is more than the stage needs; on paper it is harmless.
- `offices/web-studio/` seeds his policy rows under B84's future name. It is the smallest harm only if the trial's menu row is removed or renamed before B84 joins.
- Reception as code is sound if the SPEC says a second mail on a deal goes to the open job's desk.
- Choices 7, 9 and 11 are sound.
- The figures at L59 are verified (piece-14/SPEC.md:356, 369).

## Findings on the adaptation

### D1 — "it asks nothing new of him" · class B (before commit)
- **Claim:** adapted PLAN L1298; WEIGHED.md:27–30.
- **Verdict:** REFUTED.
- **Finding:**
  - The plan's own rule is that a lead's addition is "listed for his yes in §10" (HEAD L9–10); SUMMARY.md:7–8 says the same. Item r skips it.
  - The prospect paragraph (L139–146) writes "work for a prospect is then a job like any other" and "a sample before any deal". That contradicts three unchanged sentences that the job opens at the signed deal (HEAD L126–127, L175–176, L704).
  - WEIGHED.md:49–51 itself calls "before any deal" the reader's phrase.
  - It changes money (jobs with no deal to measure cost against) and the meaning of `clients` (counts, memory, personal data of non-clients).
  - Only "a prospect is an earlier state of the client record" has a source (B84.md:157), in a leg held "not now".
- **Correction:** reduce it to a §13 row ("lands at stage 2; nothing designed"), or put it to him as one yes.

### D2 — the ninth point is not in his yes · class B
- **Claim:** "his yes … to the nine points" (L1306); point (9) at L916.
- **Verdict:** REFUTED.
- **Evidence:** the ledger entry's `what` (ceo-approvals.json:4615) lists eight and the card. B41.md:176 calls the assumptions "Smaller … a candidate for the brief test of stage 1".
- **Correction:** keep it as a candidate tried at stage 1, marked the lead's.

### D3 — "the one ground for a separate hand" · class B
- **Claim:** L876–878, L935–936.
- **Verdict:** partly REFUTED.
- **Finding:** his words speak of separate *jobs* ("ayrı işlerse"); the ledger says "separate, independent jobs". B64.md:207–213 records that he confirmed the reading about parts, so the reading stands. But "its inputs are finished results its spec names" is the lead's definition placed inside the sentence that reports his ruling. And "the one ground" contradicts unchanged rules 3 and 5: checks, two planners and a judge are other hands on tied work.
- **Correction:** say "the one ground for a second *maker*"; mark the definition as the lead's; state that class-fixed parts stand beside it.

### D4 — sentences that still speak the old way · class B
- **Claim:** the adaptation brings the plan to the ruling.
- **Verdict:** REFUTED as complete.
- **Evidence:**
  - L120 and L746 still say "cupboard of specialists".
  - L159 says "a specialist is called through the desk".
  - L749 says "the runs a seat opens for a specialist it called … which specialists a job type's master may call".
  - L782 says "he stops one sub-agent".
  - L871 is rule 2's own first sentence.
  - The removed clause "a ban on specialists … not supported by the evidence" is not listed among what went (L1299–1305), which LAW A requires.
- **Finding:** wishes §7 lines 130 and 135 also keep "calls specialists". The conflict between his ruling and those lines is real and has not been named to him.
- **Correction:** reword each, and one line to him.

### D5 — "one master per office" has nothing to hang on · class C at stage 1, B before stage 2
- **Claim:** L878–879, labelled the lead's reading.
- **Verdict:** STANDS as labelled; the engineering is open.
- **Finding:** the plan has no office row. §2 M gives an office several job types, each with "the owning seat role", and seat roles in the plural. That contradicts "an office's jobs being of its type".
- **Correction:** decide the carrier before the shape's full contract.

### D6 — the nine points: what code can hold
| Point | Testable as written | Stage | Stays a sentence |
|---|---|---|---|
| 1 thin start, no steps | no — code cannot tell a step from a check; no approved example exists yet for "the bar" | 1, as content | yes |
| 2 run switched off at a new generation | the switch yes (stage 1's bare arm is it); the judging no | HR's lines are stage 4 (HEAD L1025), not "stage 3" as L917 says | partly |
| 3 a script written twice | no | 3 | yes |
| 4 size limit; no rule in two books | yes, both crude | 3 | no |
| 5 cases travel with the version | yes | 3 | no |
| 6 the book names its needs | tools only; connections, skills and data have no rows yet | 1 (tools) | partly |
| 7 check tool's output | yes, if it is the door's row (B9) | 1 | "that can be measured" is judgment |
| 8 the spec's inputs | yes | 1 | no |
| 9 assumptions | only that a field exists | 1, as a trial | yes |

Code cannot tell that a part "does not depend on the rest". It can hold the form only: a reason, and inputs that are finished results. A tied part with finished inputs passes.

Point 8 also needs one sentence against unchanged §3 item 3 ("cut by code"): the slice is the code's base plus the named inputs, checked for authority, inside the budget, and never the other planner's entries.

### D7 — faithful, with small notes · class C
- C52 (L87–89) matches C52.md:46.
- B86 (L504–506) matches B86.md:9. "A change named so" quietly answers what B86.md:17 leaves "not decided".
- The card (L836–840) matches B87.md:35–38. "Reaches the master" sits beside the unchanged "every seat receives them".
- The standing text (L377–380): K9 sent the sentences to the site and Hamza's briefing (B64.md:175). Every seat is the lead's extension. The driving-force sentence is unchanged (C41.md:38).
- The guest (L105–108) is faithful and changes nothing approved. "Decided there" should read "his, asked with the entrance".

### D8 — §13 · class C
- No row is at a wrong stage except point 2 above.
- B89's row says "set aside by him", while B89.md:78 reads "virtual phones, 15 first, for ads and sales; no plan yet". WEIGHED.md:71 says "nothing enters", yet the row names three landing places. UNVERIFIED; quote the row's state or drop the row.
- One hidden stage-1 need: piece 16 must not bake "every `clients` row has a deal" into a constraint that stage 2's prospect state would break.

## Not read, or not checkable
- The maker's terms (no web access) and the session runtime's package (not in this copy).
- `/usr/bin` (permission declined); git (the working copy is not a repository).
- rescan-A.md and rescan-B.md; OPEN-CONDITIONS.md; the piece SPECs other than piece 14's §7.
- B22, B28, B43, B83, B88, B05, B72 and B30; B89 beyond its matched lines.
- stage-0/BUILD.md beyond its headings and piece 12's Done note.
- The adapted PLAN.md was read through its diff and searches; HEAD's PLAN.md was read whole.
- The core's four opening lines were not given: the brief fixes this reply's form and no session position was injected.
