No. Piece 38 has two blocking contract gaps. The findings below use the pinned `1ee521d5` sources and the confirmed `0023` interface changes. Verification was static.

## A — Blocking

**A1. A valid desk can fail to start at the default budget.**
**Claim:** The assembler preserves the protected desk rows in a small start. **Verdict: REFUTED.**
**Finding and impact.** The SQL budget charges raw characters. The draft charges rendered JSON, requires every returned headline to fit and refuses the packet otherwise. Give the run 40 current decisions and 22 protected check notes, each with a legal 200-character headline containing 198 double quotes and two letters. The headline text alone renders to 24,676 characters, before any fields or framing. The database supplies those protected rows, but the assembler refuses the 24,000-character start. The worker receives none of the decisions or instructions.
**Required correction.** Reconcile the SQL and rendered budgets for the full valid protected set. Prove a successful start at every supported setting with escaped protected headlines. The draft’s ordinary-headline case and escaped-body case miss this failure. [Blind SPEC:36](../piece-38/blind/SPEC.md#L36) · [desk_read.sql:185](../../../../../db/functions/desk_read.sql#L185) · [fn_desk_write.sql:46](../../../../../db/functions/fn_desk_write.sql#L46) · [Piece 22 SPEC:280](../piece-22/SPEC.md#L280)

**A2. The delivery reader has no assembler input.**
**Claim:** The public entry supplies the common standing layer and the correct input for a screening worker. **Verdict: REFUTED.**
**Finding and impact.** Take a `delivery.screen` run whose runner already holds a verified copy of artifact 7. The draft’s only screen mode calls the order-only `order_read`, forbids both delivery arguments to `rulings_read`, and cannot carry the delivery subject or artifact in its packet binding. Work mode supplies a desk slice and has no delivery input. The runner therefore has no defined way to pass the exact delivery through the common assembler.
**Required correction.** Specify the delivery input and binding at the assembler–runner boundary. Use scripted cases to distinguish order and delivery and to refuse substitution of a different artifact number even when the bytes match. Piece 39 owns preparation and verification of the copy, database calls and dispatch. [Blind SPEC:17](../piece-38/blind/SPEC.md#L17) · [Blind SPEC:45](../piece-38/blind/SPEC.md#L45) · [PLAN:595](../../PLAN.md#L595) · [Piece 27 SPEC:138](../piece-27/SPEC.md#L138)

## B — Correct now

**B1. An ordinary lookup can bypass brief paging.**
**Claim:** A long brief reaches the worker one page at a time. **Verdict: REFUTED.**
**Finding and impact.** Start with a 10,000-character brief, then call `turn({lookup:{entry:<brief number>}})`. The later-lookup clause says to supply the returned record, and `desk_open` returns the full body. The packet can carry page one plus all 10,000 characters, defeating the paging limit and duplicating the first page.
**Required correction.** Apply the same paging rule to every route that renders a brief. Put the requested later page in the per-turn section so the initial desk and appended history retain their stable prefix. [Blind SPEC:37](../piece-38/blind/SPEC.md#L37) · [desk_open.sql:47](../../../../../db/functions/desk_open.sql#L47) · [PLAN:595](../../PLAN.md#L595)

**B2. The optional recall path has no seat-permission condition.**
**Claim:** Context assembly respects the seat’s assigned tools. **Verdict: REFUTED.**
**Finding and impact.** Open a work context for a seat whose tools exclude `memory_recall`, then supply a valid `turn({memory:…})` through the service. The draft conditions this path on work mode alone. The real read checks the run and its job, and piece 23 assigns the seat-role decision to the tool door. A run-scoped adapter can therefore return current client memory to a seat that lacks the recall tool.
**Required correction.** Require the runner’s seat-role authorization before the optional read. Add a scripted denied-seat case that makes zero adapter calls. [Blind SPEC:17](../piece-38/blind/SPEC.md#L17) · [Blind SPEC:39](../piece-38/blind/SPEC.md#L39) · [Piece 23 SPEC:199](../piece-23/SPEC.md#L199)

**B3. The screening prompt leaves the reader’s two ruling signals underspecified.**
**Claim:** The fixed reader can interpret the rulings as delivered. **Verdict: REFUTED.**
**Finding and impact.** Return one ruling with `refuses=true, marked=false` and another with `refuses=false, marked=true`. The fixed reader looks for the literal `[refusable]` annotation. The draft requires preserving the SQL booleans but gives neither their mapping to the reader’s annotation nor a defined section and record shape for the ruling list. A renderer can preserve both booleans and still leave the reader unable to identify which ruling authorizes a plain-case refusal.
**Required correction.** Define the rendered ruling list and explicitly map `refuses` to `[refusable]`. Label `marked` separately as a hint about where to look. Assert both combinations against the actual prompt. [Blind SPEC:26](../piece-38/blind/SPEC.md#L26) · [Blind SPEC:47](../piece-38/blind/SPEC.md#L47) · [reader.txt:7](../piece-38/reader.txt#L7) · [rulings_read.sql:47](../../../../../db/functions/rulings_read.sql#L47)

**B4. The stale-ruling case asks the assembler to observe a change it cannot see.**
**Claim:** The assembler can reject a stale reading before delivery. **Verdict: REFUTED.**
**Finding and impact.** Return a coherent revision 12 from `rulings_read`, then sign revision 13 before the packet is made. The assembler sees exactly the same rows it would see if revision 12 still stood. The pinned report door detects the move when it compares the bound revision with the current one. A scripted stale-read test that supplies an extra “current revision” would exercise a field the adapter lacks.
**Required correction.** Test rejection of mixed and malformed revisions in 38. Specify that a coherent revision is bound to the packet and that the runner handles the report door’s `screen.rulings_moved` result by obtaining a new reading and judgement. [Blind SPEC:47](../piece-38/blind/SPEC.md#L47) · [Blind SPEC:65](../piece-38/blind/SPEC.md#L65) · [screen_report.sql:118](../../../../../db/functions/screen_report.sql#L118)

## C — Pre-existing

**C1. Opening the desk card cannot recover a front value omitted at birth.**
**Claim:** The client’s front reaches the master whole at the start. **Verdict: REFUTED.**
**Finding and impact.** Use five valid 1,000-character front values whose JSON escaping pushes the combined card above 8,000 characters. The birth reader stores an omitted value with `body:null, whole:false`. If that value advances from version 1 to version 2 before the worker starts, opening the desk card still returns the omission, while exact memory recall returns version 2. The worker cannot recover the version 1 value that belonged to this job’s snapshot through either read.
**Required correction.** Keep the inner omission explicit in 38 and carry it to the chain lead as a birth/read limitation. The owning contract must either fit the full supported front at birth or provide an exact-version read for omitted values. [Piece 24 SPEC:142](../piece-24/SPEC.md#L142) · [fn_client_card.sql:39](../../../../../db/functions/fn_client_card.sql#L39) · [fn_client_card.sql:55](../../../../../db/functions/fn_client_card.sql#L55) · [memory_recall.sql:76](../../../../../db/functions/memory_recall.sql#L76)
