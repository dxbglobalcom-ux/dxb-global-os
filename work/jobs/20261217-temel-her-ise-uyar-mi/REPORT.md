The foundation is designed for the whole holding, but the committed implementation currently carries a much narrower kind of work — a normal-value, individually commissioned job producing versioned files. The three-design choice belongs specifically to website work, while the more consequential restrictions concern recurring contracts, large projects, independent approvals, software delivery and the completion of work without a client. **Neither absolute answer survived the measurement.** The architecture extends well beyond web work, but it does not yet carry every business the holding intends to operate.

| Piece of work | Passes today to which door | Stops at | Carried by | Dear or cheap |
|---|---|---|---|---|
| 1. A program written for a client, automating field reports into company documents (R278) | Signed deal → `job_open` → work → `artifact_put` → independent check | First-of-kind or sensitive work hits `tier_closed` (F217–218). Otherwise software packaging, installation and operational acceptance remain incomplete | Stage 2 value tiers, pieces 39–41, H9 setup. General custom software delivery has no identified owner | **Dear** for existing laws. Cheap for additional tools |
| 2. A small business website (B84:59–60,119–124) | Normal deal → job → design versions → optional choice gate → client approval gate | Actual reception, creation of the site type, release and sending remain ahead | Pieces 27–31, 39–44, then B84 | Cheap for the type itself |
| 3. A commissioned advertising film (B43:7,91) | Normal deal → job → work → film version → check | The running engine claims only `seat`. A large master also encounters file and version limits | B43, stage 2 lane capacity, stage 4 joint trial | **Dear** for the limits and remote execution |
| 4. A year-long supplier intelligence contract with monthly delivery (R12–16) | First normal commission can open a job | `birth.door_closed` for the clock and `birth.deal_has_a_job` for the next job (F88–89,204–205) | Stage 2 lines, stage 3 commitments and deal changes | **Dear** |
| 5. A sourced market-entry research report (R24–28) | Normal deal → research work → one PDF version → independent check, without a choice | Release and dispatch. A first-of-kind report stops earlier at the value tier | Pieces 27,39–41, stage 2 tiers, B83 | Cheap for an established report type |
| 6. Outlet Euro selling the same goods through many channels (B88:7) | Company → brand → account → dated account use | No stock, listing, order, reservation, return or settlement door. A job per buyer would misrepresent the sale | B88, stages 2–3, P794–820 | Cheap for separate trade records. Shared capacity remains unproven |
| 7. A book made once and sold repeatedly (B83:395–405) | Internal order → production job → book version | No catalogue-to-edition sale, standing release or statement settlement | B83 H3, P822–839, stages 2–3 | Cheap for the commercial records |
| 8. Managing a client's social-media account (W140, B28:196) | Client-owned channel → use → normal commissioned content → version approval | Recurring publication, actual platform access and scheduled dispatch | B28, stage 2 lines and rules, stage 3 commitments | **Dear** at recurring birth. Cheap for platform adapters |
| 9. The holding develops an office for itself (B86:9,15–17) | `ceo` → own job without a client → work → files → check | Application to the running company, internal completion and acceptance | B86 after stage 2. Internal completion needs an explicit resolution | Mixed |
| 10. A world-scale client's discovery, installation, training and months of maintenance (R274–282, W150) | Client and authority records, signed deal | Valuable tier first. Subsequently one deal, one job, one job-wide wait and a restricted desk | Stage 2 projects and planning, stage 3 deal chain and commitments | **Dear** |
| 11. A routine customer-service reply under an existing client instruction, requiring no CEO choice (B83:205–216) | Account identity, authority and channel use | No operational intake, standing reply instruction or autonomous sending path | Pieces 27–28,41–42, stage 2 rules, B83 H7 | Cheap for the reply path once the shared doors stand |

**Measurement revision:** `a59fb7f9212c6105f9e6ab4d43155fbe1f68c9fe`. I checked `git rev-parse HEAD` at both ends of the examination. Both returned that revision. All implementation evidence below comes from committed files at that revision.

**References.** P = [PLAN.md](work/jobs/20261117-temel/PLAN.md), S = [stage-1/BUILD.md](work/jobs/20261117-temel/stage-1/BUILD.md), W = [CEO wishes](ceo/00-CEO-WISHES.md), R = [Revenue opportunities](library/REVENUE-OPPORTUNITIES.md), F = [job_open.sql](db/functions/job_open.sql). Board references identify files under `board/rows/`. SQL function references below are under `db/functions/`, numbered schema references under `db/schema/`.

**Meaning of “passes today.”** The table describes the implemented database doors with their required prerequisites supplied. It does not claim that a customer can submit an order to a working company today. The committed foundation has 22 schema files, 62 function files and five reference catalogues. The production intake, office declarations, complete runner and outward executor are still missing. Even the website cannot yet travel the complete route.

## A — A standing table or law must change

### A1. The birth law excludes exactly the work the holding most wants to win

The holding's mission explicitly reaches the world's largest brands and its own advanced technology companies. `.claude/CLAUDE.md:13–25`.

The CEO's definition of valuable work includes a deal of $1,000 or more, his designation, first-of-kind work, personal data and other risks. W150–151. The design requires independent plans and a blind judgement for these jobs. P1222–1227.

The table accommodates three values.

> `value_tier in ('simple', 'normal', 'valuable')`

`0016-jobs-parts-and-the-law.sql:37`.

The actual opening door rejects two of them.

> `if job_open.value_tier <> 'normal' then`  
> `birth.tier_closed: this tier cannot be served yet`

F217–218.

This is the first decisive obstruction for the enterprise job and many client programming jobs. Calling them normal would conceal their required level of checking. It also excludes genuinely simple jobs, despite the build cut describing the limitation as tiers *above* normal. S44–46.

The second obstruction is already in the desk.

- `0018-the-desk.sql:68` creates `desk_entries_one_plan_idx`, allowing one original plan per job.
- `desk_write.sql:97–104` allows only the job owner to write a plan.
- `fn_desk_write.sql:209–219` refuses a second original plan with `desk.one_stands`.
- `desk_read.sql:85–86` reads the latest plan. `desk_open.sql:61–72` has no corresponding isolation between two planners.

Replacing one plan with the other destroys the independence the CEO requires.

**Owner:** stage 2 explicitly carries multiple plans, blindness and grouping in S938, alongside P1415–1418. This is correctly recognised future work. It requires changing existing constraints and permissions.

### A2. The signed commission currently represents one job of one type

A deal contains one `job_type_id`, one output, one definition of done, one measure, one value tier and one due date. Each of the three descriptive terms is limited to 1,000 characters, and the fields are fixed after creation.

`0020-the-birth.sql:72–105`.

The birth row reinforces that structure.

> `job_births_commission_check check ((deal_id is null) = (client_id is null))`

`0020-the-birth.sql:196–216`.

F179–205 examines previous jobs and refuses another job against the commission, except for the narrow case where screening ended the earlier job before other work began.

This affects three different businesses.

- A monitoring contract cannot open month two against the same standing commission.
- An enterprise contract cannot independently commission its installation, training and maintenance jobs.
- A client's recurring social-media service cannot become a series of jobs through the clock.

Creating a new signed deal every month when a single annual contract exists would manufacture commercial facts. Keeping one job permanently open would also contradict P355–363, which defines each run of a recurring line as a job.

**Owner:** S959–961 explicitly assigns the additional commission form, allowance reservation, multiple jobs and multiple types to later work. P1024–1033 separates the monthly invoice from the job. The design understands the difference.

**Cost:** the line and catalogue references can be added cheaply, as P316–320 says. The commission check, deal relationship and opening law require substantive changes.

### A3. A question stops new work across the entire job

This is particularly consequential for a large company.

A job has one `status` and one `waits_on`. The latter accepts only `need`, `ruling`, `choice`, `approval` or `release`.

`0016-jobs-parts-and-the-law.sql:26–46`.

`artifact_ask.sql:90–103` records the question and puts the **job** into waiting. `run_claim.sql:47–55,94–104` takes new parts only from jobs in `routed` or `working`.

Consequently, if a client is considering the installation sample, a ready and otherwise independent training-material part of that same job cannot be newly claimed. Existing runs are a separate matter.

The design confirms this behaviour at P373–377. The site uses two consecutive gates, S992.

The alternative of splitting a large contract into separate jobs encounters another boundary.

- `0016-jobs-parts-and-the-law.sql:88–97` confines both ends of a dependency to the same job.
- `fn_part_open.sql:100–105` refuses dependencies absent from that job.
- `fn_desk_write.sql:138–163` resolves inputs only inside the current job.
- `0022-what-a-job-makes.sql:276–285` likewise binds artifact inputs to the job.

These restrictions protect client isolation. They also mean that creating a project row alone will not make an accepted installation version available as a controlled prerequisite for a separate training job.

P146–149 and P1078 assign projects to stage 2. S961 assigns multiple jobs on one deal to stage 3. I found no equivalent assignment for the execution relationship between those jobs.

**Cost:** retaining one job while allowing independent work to proceed requires changing the waiting law. Separate jobs can preserve that law if an additional controlled relationship carries the dependency and accepted version.

### A4. Delivery currently ends the job's ability to receive further work

W149 requires revision rounds within the contract to remain the same job. W163 requires each revision to pass the delivery gate.

The standing transition law allows only this move after delivery.

> `(previous = 'delivered' and job_transition.status = 'closed')`

`job_transition.sql:41–50`.

Three additional doors enforce the consequence.

- `fn_part_open.sql:63–64` refuses a new part after delivery.
- `part_transition.sql:51–52` refuses movement of existing parts.
- `fn_approval_give.sql:73–74` refuses a new client approval after delivery.

There is a viable interpretation. A sample or revision can be an individual outward act while the overall job remains working. The job becomes `delivered` only after all contractual work is finished.

That interpretation needs to be established in the delivery law. S909 currently assigns the delivery receipt as the condition for `working → delivered`, and S990 assigns the relationship between a sent version and its approval to piece 27.

**Finding:** if the first successful send makes the whole job delivered, the existing law breaks contractual revisions and subsequent acceptance. If only final completion moves the job, the present status sequence can survive with separate delivery records.

**UNVERIFIED** — settle with a sent sample, a requested correction, a second sent version and the client's acceptance, all under the same job ID.

### A5. The output contract has real software and media ceilings

The artifact design is general enough to carry HTML, source code, a PDF or a film. It is also specifically a file-manifest design.

`0022-what-a-job-makes.sql:26–65` requires `files` and its hash. `artifact_put.sql:26–56,117–119` requires a work part and enforces the following limits.

- 1–2,000 files per version.
- 2,147,483,648 bytes in total.
- 600,000 bytes for the manifest.
- Paths of at most 200 characters, with a restricted ASCII alphabet.

The same boundaries appear in `foundation/store/src/list.ts:8–14,31–48`. The store refuses symbolic and hard links in `foundation/store/src/take.ts:47–70`. Restored files receive mode `0600` in `foundation/store/src/layout.ts:40–42`.

There is a smaller limit before hand-in.

> `--fsize=268435456`

`foundation/wall/src/boxes.ts:22–28`. A process running inside that wall has a 256 MiB individual file limit.

A source tree containing `.github`, `.env.example` or executable scripts cannot be directly represented with its original structure and permissions. A sufficiently large film cannot be written as one file inside the current wall. B43:91 leaves film delivery size to the job.

A legitimate archive can preserve a software tree. It can also reduce the number of registered files. Its contents then need to be unpacked and verified by the appropriate checker. It does not solve every size limit.

**Owner:** S989 anticipates different seat limits. P780–787 anticipates new artifact kinds and B43's remote lane. Neither identifies a specific implementation for large immutable deliveries.

**Cost:** packaging adapters are cheap. Raising the manifest limits requires coordinated changes to the store, SQL door and schema checks. A remote media path must preserve the same version and hash guarantees.

### A6. Large jobs encounter several separate numerical limits

The following counts have different meanings.

- `0020-the-birth.sql:243–253` limits a type's **starting parts** to 20.
- `0018-the-desk.sql:83–89` and `desk_write.sql:42–51` permit at most 20 named inputs per specification.
- `fn_desk_write.sql:221–227` permits at most 40 standing decisions per job.

There is **no demonstrated twenty-part ceiling on the whole job**. `fn_part_open.sql:143–157` permits further parts and dependencies. S954 and S993 assign their working interface to pieces 30 and 39.

The real obstruction is a part needing 21 separately identified inputs, or a long job needing 41 genuinely current decisions. Inventing an empty intermediary part just to evade that count would bend the work.

P1140–1146 provides grouping and fresh sessions. S938 assigns grouping and configurable desk numbers to stage 2. The twenty-input schema check still needs explicit treatment if an integration task genuinely needs more.

## B — Missing and carried by nobody identified in the examined sources

### B1. General customer software delivery has no complete owner

The business is real. W155 discusses application verification. B83:37 includes a commissioned browser game. R275–282 includes document automation, company knowledge systems and software installed on a client's premises.

The foundation provides credible components for this work.

`0013-the-menu-and-the-register.sql:15–42` provides job types and versioned books. P759–772 provides office-specific tools, checks, records and outward actions. P1212–1220 requires executable work to be tried. P852–854 accounts for client-controlled installations and access rights.

B86:9,15–17 specifically concerns the holding writing **its own** code.

I could not identify an owner in the supplied board and design for the general customer software lifecycle covering source version, executable build, target environment, deployment, rollback, migration and the client's acceptance of the running result. P1920–1923 itself leaves on-premises installation and several other commercial forms without designs.

Delivering a ZIP file can fulfil a source-code contract. It cannot establish that an installed application works on the client's infrastructure.

**Smallest resolution:** give the first real commissioned software type responsibility for demonstrating a reproducible build, execution of the installed version, rollback and acceptance against the client's stated result. The common job and artifact tables can remain useful.

**UNVERIFIED** — a differently named business row may carry this responsibility. The decisive evidence would be its explicit delivery and acceptance contract.

### B2. A project does not yet coordinate dependent jobs

The design names a project, budget, objective, jobs and lines. P146–149,639–644,1078.

The large client's real problem is more specific. Suppose the installation is accepted, the training must use that exact installed version, and a separate integration is still waiting for a client decision.

The foundation needs to express all three facts without opening another client's data, duplicating the installation, or holding up independent work. The existing job-local restrictions in A3 prevent using ordinary part dependencies for this.

I found no named owner for a project-level dependency, the transfer of an exact accepted deliverable between authorised jobs, or the completion condition of the undertaking as a whole.

**Smallest resolution:** a controlled project-level relationship carrying producer job, version, consuming job and the required acceptance. This may be added beside the standing tables. Its authority and readiness checks must be proven.

### B3. Internal completion needs an honest ending

The internal opening path is genuine. F15–16,35–44,102–106,273–300 allows a CEO order with no deal or client. A client card is only produced where a client exists.

The remaining issue is the ending. The job law reaches `closed` through `delivered`. S909 assigns the receipt condition to piece 41, whose executor sends to an outside receiver. S727–733.

An office developed for the holding, an internal investigation or an internal brand asset may require neither an external recipient nor a client approval. A fabricated customer, dummy mail or empty external send would be a false completion record.

P1904–1905 specifically anticipates an internal film with no internal revenue. B86:17 leaves application to the running holding undecided.

I found no explicit common definition of the receipt that completes an internally consumed job.

**Smallest resolution:** let the completion evidence match the work. For an internal code change, the evidence could be the applied version and successful verification. For an internal report, it could be the recorded handover to its intended internal recipient.

### B4. The boundary between contractual acceptance and final closure is unfinished

A client approval, a successful send, the CEO's verdict and the closure of a job are different facts.

`fn_approval_give.sql:79–131` records an authorised answer for a deal and version. `verdict_write.sql:46–79` can record the CEO's judgement on an existing artifact. `job_transition.sql:41–48,95–102` currently requires neither positive contractual acceptance nor an actual receipt to close a delivered job.

Pieces 27 and 41 carry release and sending. Piece 28 carries interpretation of the client's answer. S990–991,909.

What remains unassigned in the examined material is the general closing condition for work where the contract requires final client acceptance, including the treatment of an outstanding correction after a successful send. A shipping receipt alone cannot establish that condition.

This is also where the distinction in A4 must be resolved.

## C — Named in the design, with implementation or proof still ahead

### C1. The three-design requirement is genuinely specific to website work

This is the strongest evidence against the claim that the foundation was designed exclusively around websites.

The CEO's own instruction at W163 distinguishes the release of every client delivery from his additional selection among home-page options. B84:59–60,119–124 specifies three directions and three independently built home pages.

The committed SQL does something more general.

> `(artifact_ask.kind = 'choice' and offered not between 2 and 10)`  
> `(artifact_ask.kind = 'approval' and offered <> 1)`

`artifact_ask.sql:20–26`.

The question must come from a matching class part named `ceo.choice` or `client.approval`. Otherwise the door refuses it. `artifact_ask.sql:75–87`.

The job opening door requires exactly one independent `halal.screen` first. It contains no equivalent universal requirement for `ceo.choice`. F230–258.

`fn_first_parts.sql:14–26` reads the starting parts supplied by the job type. S992 places the two decision gates on the **site type**.

Therefore a report, a program or an internal technical task can be represented without inventing alternatives for the CEO. Where there is a real choice, W230 asks for two or three options with their consequences and a recommendation. The SQL capacity of ten does not itself enforce that preference.

The plan's example at P1051–1060 combines an advertisement and website in one walkthrough and includes a choice. Read alone, that example could suggest a broader requirement. The specific policy, job-type mechanism and committed code settle the question.

### C2. The common route is real, but incomplete

The implemented sequence, wherever the corresponding type and records exist, is as follows.

1. **Identity and authority.** `0010-who-is-dealt-with.sql:50–136` provides parties, relationships, clients, contacts and their dated authority. `0011-accounts.sql:26–60` provides an account, its holder and the company/client entitled to use it.

2. **Order.** `job_open(actor, run, came_through, source, use, authority, company, deal, job_type, source_key, digest, said_at, headline, words, output, done, measure, value_tier, due_at, budget, assumptions)` is the shared opening function. F3–8. Client work derives its terms from the signed deal. Internal work supplies its terms directly. Source replay is checked at F108–150.

3. **Ownership and initial work.** F221–258 selects an active owner, the latest book and the type's starting instructions. F273–306 creates `jobs`, `job_births`, the brief, terms, optional client card and starting parts. A missing tool can put the job into waiting.

4. **Screening and execution.** `run_claim(lane, life)` accepts `seat`, `studio` and `machine` at `run_claim.sql:22–24`. The implemented engine calls `run_claim('seat', $1)` at `foundation/engine/src/database.ts:101–103`. Screening uses `order_read(run)` and `screen_report(run, answer, ruling_at, ruling, about, quote)`. A doubt waits for a decision, and a refusal cancels the job. `screen_report.sql:145–190`.

5. **Working record.** `desk_read(run, budget)` and `desk_write(run, request, kind, part, headline, body, replaces, closes, inputs, places, reasons, artifacts)` carry the instructions and results. `desk_read.sql:5–8`, `desk_write.sql:3–6`.

6. **Output and checking.** `artifact_put(run, name, base, about, files)` records a version. `artifact_check(run, artifact, passed, words)` records the independent check. `fn_artifacts.sql:12–44` distinguishes the current successful version, checks, choice and client approval. A failed or abandoned production attempt does not automatically become the current output.

7. **Conditional questions.** `choice_decide(ask, picked, words)` is the CEO's selection. `fn_approval_give(ask, artifact, deal, approved, words, source, use, authority, source_key, digest, said_at)` records the client's verified answer. `needs_sweep.sql:60–81` resumes eligible work. `part_transition.sql:126–144` requires a positive answer for gate completion and passes its version to dependent work.

8. **Delivery and acceptance.** `job_transition.sql:95–102` checks mandatory and unfinished parts. Its current delivery test does not check the released hash, successful transmission or final contractual acceptance. `verdict_write.sql:62–74` separately records the CEO's judgement.

The distinction at the last step matters. The word `delivered` already exists. The operation proving delivery is still ahead.

The remaining sequence has identified owners.

- **27** — release, classification, action request and outbox. S612–619,990.
- **28–29 and 33b** — incoming messages, CEO turns, reception and due work. S621–633,672,951–952.
- **30** — office type, book and mandatory checks. S635–640.
- **39–40** — actual worker tools, artifact collection, quality evidence and failed-check return. S710–725,993–995.
- **41–42** — outward execution and a real intake reader. S727–740.

`job_open` and `fn_approval_give` themselves are internal functions with public execution revoked. F310, `fn_approval_give.sql:148`. I found no committed production caller or direct grant for either in the requested implementation directories. Their existence alone does not provide operational intake.

### C3. Trade and repeat-sale products have deliberately different commercial structures

The design explicitly anticipates three forms of earning.

**Commissioned services.** A client, a deal, a job, delivery and invoicing. P794–795,1024–1033.

**Trade.** One product, stock per holder, multiple channel listings, orders belonging to channels and buyers kept in the office's own records. A sale need not have a client, deal or job. P796–820,621–627.

**Products made once and sold repeatedly.** A catalogue item, editions and repeated sales. An unchanged public edition receives one release. Personalisation for a particular buyer returns to the client delivery path. P822–839,1007–1020.

These are substantial counterexamples to a web-only architecture.

The current reference files also show the difference between capability and intention. `db/reference/channel_kinds.json:2–11` includes advertising, analytics, publishing, social and stores. `db/reference/platforms.json:2–3` currently contains only `mail` and `web`.

Adding platform names is cheap. Proving stock consistency, partial publication failure and payout reconciliation is a separate undertaking. P815–820 requires those cases before the Trade Office contract is settled.

The proposed seven financial walks are meaningful, particularly the marketplace book, partner-store refund, advertising, membership and internal film. P1889–1905. They remain stage 3 requirements.

### C4. A job can require no CEO choice at all

The clearest case is the routine customer-service reply.

P555–559 permits an established reply path under the client's standing instruction, provided the reply makes no prohibited financial or contractual commitment. B83:205–216 describes intake, versioned response paths and autonomous sending.

The correct route is:

Verified message → client-specific ticket → applicable instruction → prepared reply → classified outward act → sending receipt.

There is no reason to create three replies, ask the CEO to select one or manufacture a visual approval.

The same principle applies to ordinary technical work and research. A single correct result is sufficient where the job's class requires it. The temporary CEO release requirement for client deliveries still applies under W163 and P1007–1020 until he lifts it for that type.

## What the stage trial proves

The trial is narrower than the ambition of the foundation.

S95–97 expressly defines a single-page website for a small business and identifies its menu row as temporary. S77–84 defines three executions of the same story.

- **Piece 31** exercises the database doors with scripted actors.
- **Piece 43** exercises the resident processes and runner with a simulated model.
- **Piece 44** exercises real seats on the website, comparing work with and without the type's book.

The advertisement in piece 44 tests the transformation of a one-line order into a brief. It does not establish completed film production and acceptance. S747–751.

If successful, these runs would provide valuable evidence about ownership, isolation, replay, handover, versions, checking, approval and dispatch. P1392–1414 names the associated failure cases.

They would leave the following questions open.

- Can an ordinary nonvisual job finish with one output and zero choice questions?
- Can a valuable technical job receive two genuinely independent plans?
- Can a contract produce successive months of work without repeated signing?
- Can one delivery wait while an independent undertaking proceeds?
- Can software be installed, tested and accepted in its target environment?
- Can an internal job finish without simulating an external delivery?
- Can the holding sell repeatedly without inventing a job for every sale?

The plan itself recognises the evidential limit of a single job at P1289–1298. The later joint trial at P1443–1446 combines a website and film, which still leaves the customer software case untested.

## The smallest useful earlier proof

**I recommend adding one small second job type to piece 31 before moving the database baseline.** S89–94 identifies that point as the first move of the baseline.

Use a commissioned program that reads a supplied order file, validates its fields and generates a reconciled report. Use invented data, a known normal-value type and no visual decision.

Require the following observations.

1. The order opens one job with the correct company, client and owner.
2. It creates no `ceo.choice` part and no artificial alternatives.
3. Its program and test data are registered as one identifiable version.
4. An independent checker runs it and rejects a deliberately incorrect total.
5. The corrected version is checked again. The earlier check cannot release it.
6. The authorised release covers the exact corrected version.
7. The client requests one contractual correction after receiving it. The same job continues.
8. The final accepted version closes the job with its real evidence.

Repeat that case once as an internal order, without a client or external recipient.

At stage 2, repeat it as valuable work and require the independent plans. At stage 3, open a second period under the same commitment. These are small extensions of the same example.

The first two runs would expose the website assumption, the file assumption, the revision boundary and the internal completion problem before any additional business office needs to be built.

**UNVERIFIED** — these are proposed discriminating tests. None was executed during this read-only measurement.

## What I read whole and what I searched

**Read whole, including through consecutive line ranges**

- `db/functions/job_open.sql`
- `db/functions/job_transition.sql`
- `db/functions/fn_first_parts.sql`
- `db/functions/fn_artifacts.sql`
- `db/functions/fn_gate_met.sql`
- `db/functions/artifact_ask.sql`
- `db/functions/artifact_put.sql`
- `db/schema/0011-accounts.sql`
- `foundation/engine/src/database.ts`
- `foundation/engine/src/main.ts`
- `foundation/store/src/list.ts`
- The channel-kind, platform and relationship-kind reference catalogues.
- The applicable team and verification skill instructions.

**Searched and read in relevant sections**

- `.claude/CLAUDE.md`, `ceo/00-CEO-WISHES.md`, the open-work register, the relevant board rows, particularly B28, B43, B64, B83, B84, B85, B86 and B88, and `library/REVENUE-OPPORTUNITIES.md`.
- `PLAN.md`, especially §§2 B, D, H, J, M, N.4–N.5, N.9–N.12, §§3–4, §6 and the earning-work crosswalk in §13.
- `stage-1/BUILD.md`, particularly the stage boundary, pieces 17–45 and the outstanding assignments in §11.
- The complete committed implementation file inventory, with targeted searches and line readings of the remaining schema, function, reference, engine, desk, store and wall files. I did not read every implementation file in full.

The commands used were read-only `git rev-parse`, `git ls-tree`, `git show`, `git grep` and text inspection. No files were changed, including the session records. No database, Docker, browser, network, previous build, previous conversation or other session's assessment was used.

**Final judgement:** keep the common foundation. Its broad design is justified. The expensive corrections are concentrated in the birth, planning, waiting and completion laws, and the earliest useful protection against designing the holding around one website example is a second, nonvisual technical job before the first baseline is fixed.