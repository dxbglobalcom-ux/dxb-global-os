**Piece 22 (the desk): reading report for the contract**

I read 836-line BUILD.md through line 835, all of piece-21/SPEC.md, and parts of 1,878-line PLAN.md. What I read whole and what I only searched is listed at the end. No tool failed. Short names: **B** = `/home/dxb/DxB Global OS/work/jobs/20261117-temel/stage-1/BUILD.md`, **P** = `.../20261117-temel/PLAN.md`, **S21** = `.../stage-1/piece-21/SPEC.md`, **S20** = `.../stage-1/piece-20/SPEC.md`.

---

## 1. Every demand on piece 22 (TF = tests-first case)

1. `desk_entries`, append-only (B:476; P:337 "`desk_entries`, append-only").
2. Two layers. B:476: "the record, and what is in force". P:1092–1095: "The record layer keeps everything… The current layer is what is in force: the brief, the latest plan, the decisions in force, the open items, one short result per part. A new plan or decision supersedes the old one in the current layer and leaves it in the record. The current layer grows with the number of parts".
3. The kinds of entry: "the brief (…), the plan, each decision, each part's spec and result, check notes, handovers, open items" (P:337–338).
4. The write door limits a result's length (B:477). P:1096–1097: "a short result on the desk — what was made, what was decided, where it lies — whose length the door limits. A session's transcript never enters the desk."
5. `desk_read(job, part)` is code: "code, not a model — assembles what a seat needs and is allowed, inside a budget" (P:339; B:477).
6. The slice holds: "the brief, the plan and the decisions in force, its part's spec, the short results of what it depends on and the notes addressed to it" (B:477–478; P:1098–1099).
7. It also holds "the inputs its spec names where the caller's authority reaches them, inside a budget" (B:478–479; P:1099–1102 [1b·B41]). This is also a stage-1 [1b] trial: "a slice cut from the inputs its part's spec names" (P:1372; B:690 assigns it to 22).
8. "the brief and the decisions in force are never dropped for them" (P:1102).
9. "and never another planner's entries (§4, rule 5)" (P:1102–1103). P:1192–1193: "until the judging is recorded neither planner's seat can open the other's entries… the judge's slice carries the plans without their writers."
10. "headlines in place of bodies when the budget would be passed" (B:480; P:1104–1105).
11. "one entry opened at a time by id, counted" (B:480). P:1118–1119 says the count is a measurement: "how often the seat opened further entries".
12. **TF** a very large desk, and a slice under its budget that still carries a decision made at the start (B:480–481; trial P:1362–1363; B:682).
13. **TF** a named input that belongs to another client is left out (B:481).
14. **TF** a seat asks for another client's desk (B:481–482; P:1360–1361; B:679 "22, 23; again in 39 and at the wall, 32").
15. **TF** a write from a stale attempt (B:482). After [1i] this means a run that is over (S21:35–40).
16. **TF [1c]** a seat on a job with no client asks for a client's desk: refused (B:483–484; P:275–277, P:1378–1379).
17. **TF [1c]** a seat on a client's job asks for the desk of the company's own job: "refused without a grant" (B:484–485; P:276–277 "a client's job reaches the company's own material only by grant").
18. From piece 19: "the desk takes `os.fn_keep`, and `os.fn_fixed` on what must not change — a kept row cannot also hold the choice in force; a 'look' that is no event calls `os.fn_look`: a topic's grammar held, what the door does with a send that failed, the function's header said right" (B:804). Also P:1704 and P:1767: "a topic's grammar for a direct caller (piece 22)".
19. A desk entry says "look" on its job's topic with no content (P:852–854 lists "a desk entry").
20. From piece 21: "a desk entry that holds its run to its job by key needs a unique `(job_id, id)` on `os.runs`" (B:823; S21:462). Measured: `0017` has only `runs_part_number_key unique (part_id, number)` and the primary key (`db/schema/0017-runs-and-the-claim.sql:46,61`). The pair does not exist yet.
21. "`fn_run_may_act` before every act, the job's row taken before it where the act needs the job; each door its own case of a run that is over" (B:824; S21:463). P:387: "writing to the desk… accepted only from the part's current attempt".
22. From piece 20: "a row that hangs from a job and carries a client takes decision 4's pair of keys; scope is read through the job; a part's spec and the inputs it names — with 26, one shared case of a stale version and of another client's" (B:810; S20:649).
23. Every door checks authority: the run is current, the agent is active, "its seat on that job allows the act", and what it reaches lies inside the job's company and client "or is shared by grant" (P:272–274). An absent client "matches nothing" (P:277–278).
24. The starting values of the slice's budget and of a result's length limit are listed among the things to measure "before the contract that rests on it is signed… (22)" (B:70–71). P:1145–1147 and P:1508 (§8 item 9) say they are unmeasured.
25. "a retry starts fresh with the check's notes in its slice; a checker reads the brief and the artifact, not the maker's history" (P:1111–1112).
26. The client's card "written on the desk… so every seat receives them in its slice" (P:1129–1131).
27. "The desk lives as long as its job and holds only that job" (P:1127). The story says: "no seat having read the first job's desk" (P:1365–1366).

## 2. What is left to later pieces, and what 22 must leave ready for them

- **24:** the brief as the desk's first entry, with its fields and the assumptions (B:497–499). The client's card on the desk with its short front first (B:500). **22 must leave ready:** entry kinds for the brief and the card, and a way to write them at birth.
- **26:** artifacts and their versions (B:523–526). One shared case "of a stale version and of another client's" (B:810; S20:151–152: "the inputs a spec names beyond that, with their versions, arrive with their tables, and pieces 22 and 26 owe one shared case").
- **38:** the assembler's order, "then the slice", and context measured per run (B:614–617). P:1395–1396 puts the assembler "with book and desk read, context measurement and handover with §3's measurement" at stage 3.
- **39:** "the desk's read and write" as tools of the tool door, bound to the run (B:622–623). The "another client" case again (B:626, 679).
- **40:** a failed check returns the part "with its notes" (B:631). The handover: "the successor continues from the desk" (B:633). **22 must leave ready:** kinds for check notes and handovers.
- **32:** the wall, for the "another client's desk" case (B:679).
- **23:** memory. "The desk is not memory" (P:585).
- **29:** a run that answers a turn has no job: "`fn_run_may_act` and `fn_run_over` join the job and would pass such a run over in silence" (S21:468).
- **Stage 2:** "the decisions on a desk; the decision record" as a control area (P:1048). "value tiers above normal" and "settings and his policy doors" (B:46–47).
- **Stage 3:** Hamza's entries (P:1120–1122). Tool grants: "the tool register and its grants" (P:1052).
- **Not built at all:** compaction of our own (P:1149–1153).
- **Named by no piece:** "A large job folds… the master sees a group's summary" (P:1106).

## 3. Disagreements, and choices the contract must settle

a. **What "in force" means.** P:1093–1094 says a newer plan or decision supersedes the old one. B:804 says a kept row "cannot also hold the choice in force". So the in-force layer cannot be a changeable column on the entry. The text does not say how a replacement is written, or which kinds supersede and which add up: "one short result per part" suggests a result supersedes per part. It also does not say how an open item closes.

b. **Open items.** They are in the current layer (P:1093) but not in the slice's list (P:1098–1099; B:477–478). The assembler puts "the open-items list" among what changes per turn (P:563–564).

c. **Who hands headlines.** P:1104 says "the assembler hands headlines" (that is piece 38). B:479–480 gives it to `desk_read` (piece 22).

d. **How the budget is counted, and where it lives.** P:1105 speaks in tokens ("a million tokens… a few thousand"). P:1146 says the budget is set "per model", but `desk_read(job, part)` takes no model. B:71 says the value is measured before signing; P:1145 says the values are starting values, "named as unmeasured". Settings are stage 2 (B:47). The same questions (unit, per model, where it lives) apply to a result's length limit.

e. **When even the headlines pass the budget.** The brief and the decisions in force are "never dropped" (P:1102). No source says what happens when those, even as headlines, pass the budget.

f. **Who a note is addressed to.** The text never says: a part, a seat role, an agent, or a run. The other mentions are "check notes" (P:338) and "with its notes" (P:399–400, P:1183).

g. **What a grant is.** Grants are assumed in P:274, P:276–277 and P:287 ("A grant is published whole or not at all"). No grant table exists: `db/schema/` holds 0001–0017, and a grep found no table named for grant or share and no desk. Tool grants are stage 3 (P:1052). P:214 shows one form of sharing: a channel's use. B:485 can test only the refusal, because the "with a grant" side has nothing to stand on.

h. **Signature and caller.** `desk_read(job, part)` takes no run. But authority comes from the run, and `fn_run_may_act(run)` already returns `job, part, actor` (S21:159–162). "A seat asking for another client's desk" therefore means a job argument that differs from the run's job. The caller is not named: the tool door (39), the assembler (38), or the `os_engine` login. S21:151 and S21:157–158 note that two runners are one principal.

i. **Another job of the same client.** P:272–274 lets a seat reach anything "inside that job's company and client", so a sibling job's desk would be allowed. P:1127 ("holds only that job") and P:1365–1366 say it must not be read.

j. **Where a part's spec and its inputs live.** P:338 makes the spec a desk entry. `os.parts` has `reason` and `rule` but no spec or inputs column (S20:89, S20:129; a grep of 0016 found no "inputs"). S20:32 gives "the desk and a part's spec (22)". At 22 it is unclear what kind of row an input can name: artifacts arrive at 26, and memory and library items are not readable yet.

k. **"Left out" or "refused".** Another client's named input is "left out" (B:481); another client's desk is "refused" (B:481–482). The text does not say whether the slice tells the seat that something was left out.

l. **Writes that carry no run.** The brief is written by `job_open` at birth (B:497), with no run. But desk writes are accepted "only from the part's current attempt" (P:387).

m. **The client's card in the slice.** It reaches every seat (P:1130) and the master by its short front (P:1131–1132), but it is missing from 22's list in B:477–479.

n. **What "counted" counts, and where.** The count is a per-run measurement (P:1118), but measurement belongs to 38 and stage 3 (P:1396).

o. **Two planners' blindness** (item 9 above). Valuable work's two plans are stage 2 (B:46–47), so whether 22 builds the blindness now is open.

p. **Event or "look" only.** B:804 ("a 'look' that is no event") together with P:852–854 suggests a desk write writes no event word. The contract should say so.

## 4. How S21 is built as a document (for 22 to follow)

1. Title line, then two bold lead-ins: **"What stands when it closes"** in plain words for the reader, and **"Which command proves it"** (`verify --all --rev`, `LOCKS_GREEN pieces=N`).
2. A provenance paragraph: who wrote it and when, from which sources (PLAN sections, BUILD §6 and §11, earlier SPECs, reading reports), "This contract holds no code", and the **[choice]** convention.
3. §1 What the piece leaves standing: tables, doors, grants, columns added to older tables. Then "Not here", each item with its piece number.
4. §2 Decisions, numbered 1–26, grouped under small headings (words, tables, the law's new sentences, who acts, the claim, the lease…). Each is a bold rule sentence followed by its reason; **[choice]** marks the ones no source decides.
5. Tables are specified column by column (name, type, check, the constraint's exact name), with fixed, kept and RESTRICT stated by name.
6. Every refusal is named as a rule code (`OS001` plus the rule's name; `22023` for a malformed call), the full rule list is counted, and the order of checks in each door is stated.
7. §3 Measured, and not: each measurement with its evidence file. §4 The files: exact paths.
8. §5 The cases: lettered families (R rows, W law, K claim, E ends, C concurrency, S spend, P who may, L read from files, M what moves). Each family is one dense paragraph of case phrases, not one bullet per case; general rules go first ("after every refusal: nothing written…").
9. §6 The order, hands and commits, numbered. §7 Known limits, said before the build.
10. §8 Done when, with a table "For | What this contract hands it" per later piece. §9 and §10 record the blind passes: what was taken, handed on, and not taken, with the reason.

---

**Read whole:** B lines 1–835 (of 836); S21 lines 1–513 (all). P lines 1–90, 260–414, 540–589, 1076–1270, 1340–1401 and 1618–1660.

**Searched, or read only at the hit:** P for desk, masa, slice, in force, [1b], [1c], grant, budget, note and headline, read at lines 165–175, 208–218, 850–858, 1040–1050, 1500–1512, 1700–1706 and 1767–1769. "masa" gave no hit, and "[F-h]" was only checked at its definition (B:137, Fable 5.2 at high). Beyond the brief and for evidence only: S20, grepped for spec, inputs and decision 4 (lines 30–60 and 145–155 read); `db/schema/` file list and greps of 0016 and 0017.

**Not read:** the rest of P, including §5's writer table in full, N.3 and §13 beyond the grep hits; ASTRA.md and fable-audit.md, which B §11 says a SPEC's author should read at the finding's line.

**Changed:** no file.
