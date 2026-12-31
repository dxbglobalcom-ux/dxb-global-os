# Council brief — the holding's plan for masters, expertise, the library and the books

Date: 2026-12-31. You are one of four independent members of a council the CEO ordered. A chair gathers the four
readings and brings him one evaluation. You do not see the other members' work and you must not look for it. Your
reading has to be your own: the council is worth having only where four minds, reading the same sources apart, agree
or disagree for reasons each can show.

## 1. The holding you are working for

THE HOLDING (CEO 2026-11-09): This holding produces high technology, aims at large revenue and will found large
companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the
biggest clients in the world.

DxB Global is an AI-native technology consultancy. Its centre engineers software, automation and AI for clients,
starting with the holding itself. Each new kind of work starts as a custom job at the centre; repeat work becomes a
specialist office; what grows becomes a company. Its founding purposes are technological advancement and revenue
generation. Its target, in the CEO's words: a digital holding at Ferrari level, a candidate for first place in its
field, earning continuously. The CEO is the only human. He states intent and decides what the approval gate sends
him; the system runs the holding end to end with AI employees. The always-loaded core is
`/home/dxb/DxB Global OS/.claude/CLAUDE.md` — read its first section before forming a view.

Repository root: `/home/dxb/DxB Global OS` (paths below are relative to it unless absolute).

## 2. What he asked

His words in the chair's session, 2026-12-31, translated: *"Pick four teams and set up a council, all of them at
xhigh, Sonnet included. And look at the plan of the holding's system of masters, experts, the library, the books and
so on — I think we made it with Astra — and evaluate it."* Then: *"You be the orchestrator, the chair of the council."*

So the job is an evaluation, not a build and not a rewrite. He will read the result as the owner of a business, not
as an engineer. What he needs to be able to decide afterwards: **is this plan the right way to give the holding
workers who are truly expert at their trade, will it hold when the work and the models change, what is weak in it,
and what exactly should be changed, in what order.**

## 3. What "the plan" is

There is one plan; the part under evaluation lives inside the foundation plan and the records it names.

**The plan text — read these whole:**

- `work/jobs/20261117-temel/PLAN.md` — the foundation plan (B85), 2,122 lines. The parts that are the subject:
  - §4 "How a job is worked", lines 1260–1372: the rules of work (one master per office, a library of skills, no
    chain of agents on tied work), the job type's book, "[1b · B41] The book's form and its life" (his eight points),
    the paired trial with and without a book.
  - §4.1 "[1o] What stays with the holding when a model changes", lines 1373–1474: the six things a master needs,
    finding the right knowledge, visual work, model refresh, the coverage of the 31 responsibilities (20 proposed
    offices, three management decisions, eight embedded capabilities), coverage against the revenue inventory, and
    the evidence planned in each build stage.
  - §3 "Context: how the system keeps every seat sharp and cheap", lines 1184–1259: the small start, the book's short
    part, memory beside the book, what happens to a lesson at close.
  - The places the above lean on: §2 B (the holding's shape; a book as a signed, versioned row, near line 177),
    §2 C (who acts, what a seat may do), §2 I (context assembly and memory's door, from line 594), §2 M (how an
    office joins the foundation, from line 744; "Its book", near line 768), §2 O areas 13 and 15 (lines 1156–1158),
    §5 part 29 (the library, line 1521), §6 the build order (stage 1 pieces 22, 30, 38, 44; what stage 3 adds, around
    lines 1583–1613), §8 item 11 (line 1728), §10 decisions o and p (lines 1842–1860).
- `/home/dxb/Downloads/DXB-Uzmanlik-Haritasi.pdf`, version 2, 30 pages, in Turkish — the expertise map §4.1 was
  integrated from. The same text, extracted with `pdftotext -layout`, is at
  `/home/dxb/.local/share/dxb/kurul-uzmanlik-1231/material/map.txt` (1,757 lines). Its 20 offices are proposals.

**What the plan must serve — his decisions. Read each entry in full, conditions included, in
`ceo/ceo-approvals.json` (a JSON object keyed by these names):**

- `one-master-per-office-a-library-of-skills-no-agent-chains-2026-12-07`
- `each-piece-has-one-master-2026-12-21`
- `holding-centre-is-software-and-ai-engineering-offices-are-its-lines-2026-12-09`
- `holding-use-of-both-skill-collections-2026-12-18`
- `visual-production-and-office-expertise-2026-12-25` (this is the one that commissioned §4.1)
- `customer-reception-sales-marketing-office-h7-2026-12-18`
- `reference-sites-in-the-office-library-2026-12-21`
- `playbook-examples-show-the-bar-2026-11-08`
- `trial-studio-team-vs-one-free-master-2026-11-17`
- `master-studies-luxury-sites-for-principles-2026-10-28`
- `a-master-presents-aloud-on-his-word-2026-12-19`
- `built-from-zero-nothing-of-the-earlier-build-2026-11-30`
- and search the ledger yourself for later entries that change any of these; a date alone does not make one
  entry replace another — compare subject and scope.
- `ceo/00-CEO-WISHES.md` §7 "Employees, masters and offices" (from line 122), with §8, §10 and §11 beside it.

**The records around it:**

- Board rows: `board/rows/B41.md` (the supply chain and the holding's library), `board/rows/B64.md` (how work
  reaches the holding and who owns it; the job type's book is its content), `board/rows/B87.md` (recall, meaning and
  links), `board/rows/B85.md` (the foundation), `board/rows/B83.md` (the customer reception, sales and marketing
  office, H7).
- `library/watch-links/2026-12-09-tilbury/HOLDING-CENTRE.md` §§1–3 — the division of work between the centre and
  the offices.
- The library as it exists today: `library/expert-library/README.md`, `library/expert-library/SKILLS.md`,
  `library/expert-library/collection/` (`README.md`, `catalog.json`, `Comparison.json`, `evidence/`, `lookup.mjs`).
  You may run the library's own reader, which writes nothing:
  `node library/expert-library/collection/lookup.mjs find "<a need in ordinary words>" --lang tr --limit 3` and
  `... read <ID>`.
- `library/REVENUE-OPPORTUNITIES.md` — the revenue inventory §4.1 maps owners to.
- What was tried and measured so far (evidence to weigh, not conclusions to adopt):
  `work/jobs/20261117-temel/workers/blind/EVIDENCE.md` (22 November: a team against one free master),
  `work/jobs/20261217-teklif-ve-site-paketi/office/trial/judgement/Results.md` (the H7 office trial),
  `work/Codex/2026-12-24 - Opus and office expertise/Summary.md` (the lookup comparison and the offline exercise),
  `work/Codex/2026-12-20 - Multilingual lookup comparison/`,
  `work/Codex/2026-12-16 - Usta ve iş sürekliliği/Rapor.md`,
  `work/jobs/20261108-playbook-calismasi/`, `work/jobs/20261217-temel-her-ise-uyar-mi/`,
  `work/jobs/20261117-temel/stage-1/BUILD.md` (what of stage 1 is actually built; pieces 22, 30, 38, 44).

## 4. The questions — every member answers all eight

1. **Does the plan do what he asked?** Take his decisions in section 3 one by one and find where the plan carries
   each. Name anything of his that the plan lost, weakened, widened beyond his words, or carries twice in two
   different wordings.
2. **Would a master under this plan really be expert at real work?** Walk at least three concrete jobs through the
   plan text, from an ordinary client's sentence to the delivered result and the lesson kept: (a) a local business
   wants a website that sells (Web Studio); (b) a brand wants an advertising film (Media Studio); (c) an enquiry that
   becomes an offer and a sale (the H7 office); and, if you can, (d) a custom software or automation job at the
   centre that fits no office. At each step say which sentence of the plan carries it, and where the plan goes
   silent, vague, or leaves the step to "the master's judgement" with nothing behind it.
3. **Is the knowledge really reachable?** The six things a master needs (knowledge, diagnosis, methods, tools,
   experience, quality): for each, is there a real mechanism, where does it live exactly once, how does it reach the
   master at the moment of need, and how does it stay current? Test the finder yourself with a few needs said the way
   a shop owner would say them, in Turkish and in English, and report what came back.
4. **What is proven and what is hoped?** List the plan's load-bearing claims — that a book makes a job better, that
   one master beats a chain, that a thin book is enough, that the search finds the right method from everyday words,
   that the craft survives a change of model — and for each say what evidence exists on file, on which model and
   date, how strong it is, and the cheapest trial that would settle it.
5. **Is the organisation right?** The 31 responsibilities, the 20 proposed offices, what stays together and what is
   split, the standing owners against the nine revenue lines. Where would two masters keep revising the same
   decision? Where is one master asked to hold too many trades? Does this shape fit a consultancy whose centre is
   engineering and whose clients run from the corner shop to the largest brands in the world?
6. **Does it hold when the model changes?** What truly stays with the holding, what silently lives in a model's
   habits or in a session's memory, and whether the planned refresh would notice a loss.
7. **Is the order right, for technology and for revenue?** What of this system exists today, what arrives in which
   stage, and whether the expertise the earning offices need arrives when they need it. Name what could be set up
   sooner at low risk, and what is planned too early.
8. **Your verdict and your repairs.** One of: sound as written · sound with the repairs named · needs rework in the
   part named. Then at most seven repairs, ranked by what they are worth to the holding, each with the place it
   belongs (`file`, section), the wording or mechanism you propose, the evidence for it, and whether it is the
   engineers' to make or a decision that must go to him (if so, phrase it so that he can answer in one word).

## 5. How to work

- **Read at the source.** Every claim cites `path:line`. At the end, list apart what you **read whole**, what you
  **read in part**, and what you **only searched**. A report that leaves this out cannot be weighed.
- **Label the weight of each finding:** MEASURED (you ran something and saw the output — give the command),
  READ (you read it at the cited line), INFERRED (your judgement — say from what).
- **Summaries are leads, not facts.** The job summaries and reports in section 3 were written by the sessions that
  made the plan. Check a number or a claim at its own source before you rest on it, and say when a summary and its
  source disagree.
- **A flaw comes with its repair.** His standing word: an auditor's finding is evidence, not a sentence; the defect
  is repaired, the idea stays. Do not answer a hard part with "it cannot be done"; bring the way to do it. If you
  see a better way than the plan's, say it once, with its reason and what it would cost.
- **What he has decided is a fact of the job.** Do not re-argue a decision of his. You may show where a decision and
  the plan text disagree, and where two decisions pull against each other in practice.
- **Under construction is not a finding.** The holding's own system is being built from zero in stages; "this does
  not run yet" is a finding only where the plan says it should already run, or where the order of the build is the
  problem (question 7).
- **Two systems, do not mix them.** The *construction* is the engineering sessions that build the holding (their
  working door is `.claude/skills/dxb-team3/`). The *holding's system* is the product: AI employees, masters and
  offices doing client work. The plan under evaluation is about the second. Evidence from the first is an analogy
  unless it was measured on a holding job; say which it is.
- **Words that collide — sort them before you judge.** "Book" is both a job type's book (its craft, signed and
  versioned) and the publishing line's product (a title that is sold). "Library" is at least four things: the
  repository folder `library/`, the board row B41 (the supply chain), the shared collection of methods under
  `library/expert-library/collection/`, and part 29 of the plan (books, skills and examples as database rows).
  "Master", "expert", "specialist", "standing owner", "seat" and "office" are different things in the plan. "Part 29"
  of the overall plan is not "piece 29" of stage 1. Inventory counts of methods are not counts of installed workers.
  If the plan itself uses a word in two senses without saying so, that is a finding.
- **Outside numbers carry their model and year.** A benchmark or a claim from a video about an older model is not a
  fact about the models that will sit in these seats.

## 6. Boundaries

- Read-only. Change no file in the repository, under `~/.claude` or under `~/.codex`. A scratch file for a
  measurement goes into a temporary folder only.
- **The holding's system is built from zero. Nothing of the earlier build is opened, read, compared with or drawn
  on — not in the git history, not in a memory, not in an old conversation.** Do not read git history for old code,
  session transcripts, memory folders or scratchpads.
- Do not run scripts that live in job folders (`work/jobs/**`), not even with `--help`; read them. Do not run test
  suites. The library's `lookup.mjs` named above is the one tool you may run.
- Work silently in the background. Never use the CEO's screen, mouse, keyboard or browser; if you believe a step
  needs it, say so in your report instead.
- A thing that does not work is worked on, not passed over: if a file is missing or a command fails, find out why and
  try once or twice more before taking a lesser road; whatever still fails goes into your report by name — what
  failed, what you tried, the cause you found.
- No secret is printed. Do not open `.env` files or anything under a `secrets` path.
- You do not need the network. Everything is on this machine.

## 7. What you return

In English, plain and exact, about 1,500–2,500 words, in this order and under these headings:

1. **Verdict** — one line (question 8's three choices) and the three sentences a business owner most needs to hear.
2. **What is strong** — what the plan gets right and should not be touched, with the evidence.
3. **Answers 1–7** — one short section per question, findings as a list:
   `finding · weight (MEASURED / READ / INFERRED) · path:line · why it matters to the holding · repair`.
4. **The walks** — for each job you walked in question 2, the chain of steps with the plan sentence that carries
   each, and the first place it breaks.
5. **Repairs, ranked** — at most seven, in the form question 8 asks.
6. **For the CEO's decision** — only what truly needs him, each answerable in one word, each with your
   recommendation.
7. **Your own lens** — the section your seat was asked to go deepest on (below).
8. **Read whole / read in part / only searched** — and anything that failed.

Before you return: reread his request in section 2 and check that a business owner could decide from your first
section alone; check that every finding has a line reference and a repair; remove anything you could not show.

## 8. Your own lens
