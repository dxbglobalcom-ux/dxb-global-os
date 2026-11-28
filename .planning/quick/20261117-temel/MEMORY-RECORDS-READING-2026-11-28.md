I found five factual conflicts and three gaps between the 1 August ruling, the B85 plan and the memory spec; they are in section C. Two of the task's starting assumptions are wrong in the records. First, stage 0 does not build memory's door; the plan puts it in stage 3. Second, "no private memory per employee" is not in the 1 August ruling; it comes from the B22 synthesis's reject list. Everything below was read in full unless marked [grep]. All board lines are single long table rows.

**A. Sources**

1. **The 1 August ruling.** It is written in two places, and no ruling text exists in `docs/ceo-directives/`, which holds only `2026-07-reanalysis`.
   - `HOLDING-OS-MASTER-PLAN/00-BOARD-OPEN-WORK.md:272`, inside "Section 2d — The CEO's ruling of 2026-07-29" (heading at :234):
     - "APPROVED — *"tamam onaylıyorum, bunu da not al v2 için"*"
     - "Not three systems: ONE memory that (1) keeps every remembered thing as a plain readable file… (2) draws the COMPANY's live map… (3) stays alive and answers questions across both meaning and connections."
     - "Cognee is read for its METHOD… and not installed; no second brain and no second database."
     - "the work writes memory and its links AS it happens, never by hand."
     - "it is finished when a list of real business questions is all answered — the author drafts that list and the CEO edits and approves it, in the design phase before the brain is built."
     - "Graphify leaves the company's memory."
     - The 2026-08-30 addendum on the same line: "a worker is given ITS OWN persona… and ITS OWN memory layer plus its department's."
     - Also on the same line: "the ~20 business questions… become the acceptance test for dreaming's proposals."
   - `scripts/governance/ceo-approvals.json:89-95`:
     - "DESIGN approved, nothing built."
     - "Scope is capped by a test he owns… ~20 real business questions."
   - Related ruling at `ceo-approvals.json:250-255` (2026-08-25): "the sentence to keep is 'the construction never writes into the company', not 'the company has no memory'."

2. **The B85 plan**, `.planning/quick/20261117-temel/PLAN.md`:
   - :40 "One door for each kind of act: … memory's door."
   - :111-113 Every door checks that what is reached, "a memory entry" included, "lies inside that job's company and client."
   - :261-265 "Memory's write door stays… and is repaired… every entry carries company and client… The desk is not memory."
   - :597-609, the decisive passage:
     - "At a job's birth memory is read once: the few entries that match the client and the company are written on the desk as the client's card… no seat runs its own recall."
     - "At the job's close what lasts is proposed into memory… accepted by its owner the existing way."
     - "How well memory recalls is not this job's: it is measured when the V2 memory is built… (today the company holds 5 memory rows)."
   - :702, verdict row 18: "Memory router | **Repaired**."
   - :756-760, the stage 1 trials: "a seat asking for another client's desk and memory" and "a second job for the same client starting with what the first one learned."
   - :766-767, stage 3: "memory's door."
   - :909, §11 "Not in this job": "the V2 memory."
   - `stage-0/BUILD.md:51-52`: "Not in stage 0: principals… desk… the engine…" Memory is not among stage 0's pieces (:46-49).

3. **B64.** `.planning/board-rows/B64.md` has no step-8 text; the only trace is :108, "18 one dream" [grep]. The board row at `00-BOARD-OPEN-WORK.md:143` has no memory text. Step 8 lives in `.planning/quick/20261012-b64-is-akisi/PLAN.md`:
   - :79-82 "**Tek rüya.** … Öneri hafızayı kendisi değiştirmez; kabul edilince holdingin ve Hermes'in hafızasına işlenir… Ölçüsü şu: aynı iş ikinci kez daha iyi ve daha ucuz yapılır."
   - :130 "Bir departmanın dolabına dair rüya önerisini Hamza kabul eder; geneli ilgilendiren size gelir."
   - The owning spec is `HOLDING-OS-MASTER-PLAN/MEMORY_ARCHITECTURE.md` (read in full):
     - :110-129, A1: "One dream for the whole holding… with Hermes inside it." It is a pg-boss night job, and "Schema at build."
     - :130-134, A2: "one brain, never two… an accepted dream change is written into both."

4. **The build order**, `.planning/quick/20261117-temel/reorder/ORDER.md`:
   - :152 "8. The one dream | memory's door; the V2 memory (board §2d — it has no row) | 3 | then C39."
   - :175 "… → C40 → the V2 memory → step 8 → C39" (inside stage 3).
   - :188 H9 needs "the V2 memory" (stage 4).
   - :195 "the server and Hermes (B64 step 9…)" comes after the key.

5. **The B22 synthesis**, `.planning/research/rival-intel/00-SYNTHESIS.md`:
   - :98, P7: "Owned by the V2-memory ruling in board §2d; **no open board row**… A private memory per worker is **(d)**."
   - :356 (reject table): "A private memory per worker (19) | … a seat's context is cut by the desk's slice."
   - :399-401 "The V2 memory… has no open row… These are named, not opened: a row is his word."

**B. What the records say, question by question**

| Question | What the records say | Where |
|---|---|---|
| What the memory is | The ruling: one brain with three abilities. The spec: a locked 4-store composition (pgvector/graphify/obsidian/notebook). | board:272; MEMORY_ARCH:12,17-24 |
| Who writes, and when | The work writes as it happens. Lasting facts are proposed at a job's close. Writes go only through memory-router. | board:272; PLAN:603-604; MEMORY_ARCH:64 |
| Who reads, and when | Read once at a job's birth into the client card, then one entry at a time when a seat needs it. Hamza and a successor search the desk plus memory. | PLAN:600-603; MEMORY_ARCH:138-139 |
| Isolation | The plan: company and client on every entry, checked at the door. The spec: scope `holding` or `dept:<id>`, matched by the gateway. | PLAN:112-113,264; MEMORY_ARCH:37,65 |
| When it counts as finished | The ~20 business questions, drafted by the author and approved by the CEO. | board:272; PLAN:608 |
| Which stage builds it | Memory's door: stage 3. The V2 memory: stage 3, before step 8. | PLAN:767; ORDER:175 |
| Who owns building it | Nothing written. There is no row, and B85 excludes it. | ORDER:152; SYNTH:399; PLAN:909 |
| What the dream needs | Memory's door, the V2 memory, Hermes's memory, and a scheduler job. Its schema is "at build". | ORDER:152; MEMORY_ARCH:116-126 |

**C. Inconsistencies and gaps**

1. **Graphify.** The ruling says "Graphify leaves the company's memory" (board:272). The spec keeps it locked: "relation→graphify" KİLİTLİ, §3 "KALIR" (MEMORY_ARCH:12,17). The code still has `packages/memory-router/src/adapters/graphify.ts`, and `db/migrations/20260707000005_memory_index.sql` allows store 'graphify'.
2. **One memory or several stores.** The ruling says "Not three systems: ONE memory". The spec says "Bu spec… motoru yeniden tasarlamaz", and changing the composition needs "en güçlü model + CEO onayı" (MEMORY_ARCH:4,143). The board's foundation entry says "the memory brain is rewritten" (board:264), while PLAN:261 and :702 say the write door "stays" and the router is "Repaired".
3. **Private memory per worker.** The ruling's own addendum gives each worker "ITS OWN memory layer plus its department's" (board:272). The synthesis rejects "A private memory per worker" (SYNTH:356), and the plan says "no seat runs its own recall" (PLAN:601-602).
4. **Isolation axis.** The spec isolates by department (`holding` or `dept:<id>`, MEMORY_ARCH:37). The plan isolates by company and client (PLAN:264). Nothing reconciles the two. The board itself says the scope column has no reader: "not one line of code reads that column" (board:272, measured 2026-08-30).
5. **Who accepts a client fact.** The plan says "accepted by its owner the existing way" (PLAN:604). The only existing way written is dept→Hamza and holding→CEO (MEMORY_ARCH:66). Nothing is written about who accepts a fact about a client.
6. **"One brain" versus two copies.** A2 says "one brain, never two" and also that an accepted change "is written into both" (MEMORY_ARCH:131-134). There is also a sequencing problem: step 8 (stage 3) writes into Hermes's memory, but Hermes comes after the key (ORDER:152 vs :195).
7. **Two bars for the dream.** The board says the ~20 questions are "the acceptance test for dreaming's proposals" (board:272). The B64 plan and the spec say "aynı iş ikinci kez daha iyi ve daha ucuz" (B64 PLAN:82; MEMORY_ARCH:122).
8. **Stage 1 needs memory before its door exists.** The stage 1 trials include "another client's desk and memory" and "what the first one learned" (PLAN:756,759-760), but memory's door is stage 3 (PLAN:767).
9. **Gap — no owner.** The V2 memory has a slot in the build order (ORDER:175) but no row, no owner and no closing cell (SYNTH:399; ORDER:152; PLAN:909).
10. **Gap — the question list does not exist.** I found no business-question list in `HOLDING-OS-MASTER-PLAN/`, `.planning/board-rows/`, STATE or the B85 PLAN [grep only].
11. **Gap — recall does not run.** Board:272 says recall and summarize need `DXB_LITELLM_KEY_OS` and "neither runs today… Built when this memory is built". The B85 PLAN does not name this.
12. **Marked unmeasured by the records themselves.** "Schema at build" (MEMORY_ARCH:126,134). Slice budget and handover thresholds are "Not measured" (PLAN:611). "Indication, not a proof" (PLAN:762).
13. **An outside memory store is still in the code.** The `memory_index` store CHECK includes 'claude-mem', there is an adapter `adapters/claude-mem.ts`, and the spec names only 4 stores. The company read path into claude-mem was cut on 2026-10-03 (`ceo-approvals.json:1934-1940`) [header lines only].
14. **Stale line pointer.** `stage-0/scan/scan-3.md:90` cites PLAN "§11 :866", but §11 now sits at PLAN:907-911 [grep].

**D. What exists today in code and database (file names and headers only)**

- Migrations: `20260707000005_memory_index.sql`, `20260709000010_memory_embeddings.sql` (pgvector), `20260711002600_memory_holding.sql` (run_id and scope), `20260714050000_e121_memory_read.sql` (CEO read policy).
- `packages/memory-router/src`: `write-policy.ts`, `classify-read.ts`, `compaction.ts`, `index.ts`, and adapters for claude-mem, graphify, notebook, obsidian and pgvector.
- `packages/voice/src/answer-memory.ts`.
- The new `foundation/` folder holds no memory code. Its only hit is a comment in `bench/src/logins.ts:3`.

**E. Not read or not measured**

- "5 memory rows" (PLAN:608) is the plan's figure. I did not query the database, so it is UNVERIFIED.
- Not read: DATA_MODEL, AGENT_ORCHESTRATION A29, `is-akisi.html`, `C39.md`, `dossier/hamza-voice-memory.md`, the V2-memory mentions in B83.md and B41.md, STATE:99 and :125 beyond their grep lines, and `scan-3.md` beyond line 90.
- I did not check whether the 2026-08-30 code facts (worker-shim, `recallMemory` signature) still hold.
