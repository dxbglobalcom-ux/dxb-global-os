# Evaluation evidence

## Scope and separation

The [protocol](Protocol.md) was locked as Git blob e6e12d48aeb26f8b54b3cb743b2ff875312210c1 before scoring. The blind author wrote two disjoint sets of 36 synthetic cases. The implementation and test writers were separate and did not receive these cases. No customer data. No blind inputs sent to external services. The assessment used independent workstation assistants. Outputs include no decision authority.

At c7055a67, `git ls-tree HEAD -- board ceo work/jobs/20261117-temel/PLAN.md` gave 013d0427, 1f23386f and 38dba7b2. The same models served both arms on CPU, embeddinggemma 85462619ee72 and bge-m3 790764642607. The baseline files were checked by SHA256 before each wave. The reader under test was 83c85bfda5c26cca49e22e595ebd07acdb4f47a3e50ec82f397e6b03fbb09d03. The earlier assessment is [separate](../2026-12-20%20-%20Multilingual%20lookup%20comparison/Summary.md).

| Label file | SHA256 |
|---|---|
| Diagnostic | c458a35997672837e140a413c103df46a6e5fce4eddb80f78d25300e5fce04a2 |
| Holdout | 5fb39b08876549effa1e647ab436f5742df8b0d5acb688015b34ccf4b2cce05f |
| Additional Turkish | 1e42e0fd122c7d4ec0f7f199e24806bc235d5a01cab508da673197461d12b9a1 |

Private workstation evaluation scripts and synthetic cases are kept outside Git at `~/.local/state/dxb/construction-recall/20261220/`. From the project root, run `python3 -B measure.py run INPUTS MODE` with the full path of the private script, then `python3 -B measure.py score LABELS OUTPUT`. The two JSONL files have matching unique IDs. Labels contain acceptable owner IDs, the required decision and evidence. Only input files go into retrieval. IDs, failures and missing outputs are checked. The existing proposal reader scores the proposed idea when present. The prompt path sees only the question. Synthetic first-wave tuning diagnosed a Latin-only filter, unresolved follow-ups and unrelated hits from incidental words. The initial native path scored 17/30 within three, English-assisted 21/30 with four false owner alarms. The writer received aggregate failure types only. The revised path was frozen before wave two. No question was added to the index.

## What was measured

[Results by language and input class](Measurements.md) include all scored arms. In-process timings include the first snapshot but most deep calls reuse it. A new process pays that cost each time. Ten fresh-process pairs on one synthetic question and separate idea (`python3 -B cold.py`) measured proposal median 365.5 ms, p95 378 ms and deep median 653 ms, p95 669 ms. No extra generative model request is made by either script. An engineer still spends model time interpreting and checking. Each measured decision arm used one independent reader for the batch. The additional Turkish exercise used one separate reformulation pass. This does not measure total response time.

A fresh reader per arm received the questions, explicit context and the selected side's leads, with up to three owner excerpts and other source pointers or excerpts up to seven entries in total. The readers could check referenced records. They did not receive the label keys. Exact category agreement uses reuse, planned, partial, declined and investigate. The result is a controlled comparison of advice based on the retrieved material. It cannot establish how often either client calls the skill unprompted. Literal leads and evidence shown to the readers differ between arms. Language groups are small. Agreement may penalize correct explanations labelled as reuse of a rule instead of declining its opposite.

In wave two the existing proposal path scored 15/30 within three and 20/36 decision matches. Both deep arms scored 25/30 and 30/36. English-assisted verification selected the intended owner in 25/30 and abstained on all six controls. Native met the optional-use checks in the protocol, including direct 6/6 vs 5/6. Wrong first suggestions stayed at eight, and unlabelled suggestions among the first three grew from 33 to 44. Secondary leads need review. The extra Turkish set improved from 6/15 to 9/15 and then 13/15 with English. The verified English arm matched 18/18 decisions vs 11/18, including two correct calls for investigation despite missed owners. All three unrelated Turkish controls received at least a literal lead in that arm. Use both formulations on consequential non-English cases and verify all candidate matches.

Native wave two missed a change after sign-off, the assignment of packaging work, a declined blanket window restriction, test orders on a company screen and model suitability. Wave one missed a post-sign-off change, an analogy about duplication, the proposed file-name restriction, private retention, the memory question list and a spoken payment exception. In the extra Turkish set the missing links concerned client scope and an undecided disclosure guard. A status question, an explicit exception or a customer change calls for checking actual decisions and the specific agreement, even on a plausible match.

## Running clients

- `python3 -B tools/scripts/ops/dxb_lookup_measure.py work/jobs/20261219-lookup/probes/held-out.tsv` answered 229/229 on the unchanged prompt path. Direct 88/92, indirect 67/97 within three. Unrelated clean 38/40 for owners, 23/40 with literal pointers. Median 205 ms.
- `python3 -B clients.py` drove both UserPromptSubmit handlers in fresh processes, isolating live effort, standby and personal suggestions. Medians across six normal runs were 267 ms for Astra and 254.5 ms for Claude. A five-second simulated stall returned the literal row and proposal hint after 429 and 425 ms. A simulated exception did so after 182 and 174 ms.
- The active Astra session ran both commands from the skill on a Turkish question about tracking new tool versions and a separate proposal for nightly improvement. The original pointed at C42, the competitor watch. The English supplement found B42 first, the actual tool watch. W7:138 and C39 cover nightly learning. C40 covers testing and retaining an improvement, W7:137 the independent scorer. The plan does not establish a running service. Check [B41](../../../board/rows/B41.md#L257) for the craft books and adjacent obligations.
- `claude -p --model claude-opus-5-5 --effort medium` discovered and invoked the project skill, ran both lookups and distinguished B42 from C42. It identified B60 as irrelevant. A separate `codex exec --ephemeral -s read-only -m gpt-6.3-astra` ran both commands but could not access the local embedding service under that sandbox. It continued to primary records. The managed Astra run above had access. This does not guarantee discovery by a session whose skill list predates installation.

## Replication and client traces

The main table is the trial at c7055a67 with the candidate module present. After adding the module and skill in d46ff47f, the same test on the second wave returned identical owner lists in both variants. A secondary passage changed in one Turkish follow-up. The repeat in the reviewers' compare file measured p95 238 and 415 ms versus the first run's 249 and 380 ms. These are separate runs. See the [prompt-free decisions](Decisions.md).

| Client | Fresh hook processes | Median ms | Five-second stall ms | Failed service ms | Synthetic skill exercise |
|---|---:|---:|---:|---:|---|
| Managed Astra | 6 | 267 | 429 | 182 | Ran both commands here. C42 alone on original question, B42 first after reformulation. W7:138 led the proposal. |
| Claude Code | 6 | 254.5 | 425 | 174 | Opus 5.5 listed and invoked the skill. Recovered from an initial shell failure. Both commands ran. B42 and W7:138 identified, B60 rejected. |

The hook experiment used the actual client handlers with mutation and personal-context functions isolated. The skill exercise used an explicit request. In a separate read-only Codex process local embedding access failed. None of these trials establishes automatic invocation before every recommendation. The assistant used only synthetic checks. An internal trial comparing generic video analysis, planning, architecture and design prompts against separately formulated ideas found no proposal hint for any of the four prompts on either handler. The existing video workflow independently asks the lead to perform a separate search. There is no universal pre-send gate.
