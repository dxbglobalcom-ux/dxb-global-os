---
name: dxb-construction-recall
description: Before proposing to build or change something, check the records for it and say where you looked.
---

# Check a construction proposal

**Look before you propose** <!-- CEO-OK: look-before-proposing-to-build-or-change-2026-12-20 -->. Before proposing to build or change something in the holding — a revenue line, infrastructure, an office, a method — or in how we work, search the records for the proposal itself, read what the search finds and say in one line where you looked. An opinion or a small answer needs no search. Take the question and your proposed action separately. Recover the subject of a short follow-up from this conversation. Use only the relevant non-sensitive wording. For a long message, keep the exact spans that express each need and run distinct needs separately.

From the checkout root, pass JSON on standard input to these commands. The first is the existing fast reader's proposal mode. The second adds section addresses and alternative wording.

```sh
python3 -B tools/scripts/ops/dxb_project_memory.py --proposal <<'JSON'
{"question":"How can we learn from recent work?","proposal":"Review repeated errors overnight and test changes before keeping them."}
JSON
python3 -B tools/scripts/ops/dxb_construction_recall.py <<'JSON'
{"question":"How can we learn from recent work?","proposal":"Review repeated errors overnight and test changes before keeping them."}
JSON
```

Replace the example with the current need using a JSON encoder and a literal input stream. Do not interpolate user content into shell code. Leave out an absent proposal. In the second call supply relevant `context` for a follow-up. For a consequential non-English question or idea, compare the original search with a short `english_question` or `english_proposal` beside the original, even when the first match looks plausible. Express the underlying decision in your own words. Separate a speaker’s example from the action under consideration. A translated match alone can be misleading. Preserve negation, qualifications and who proposed what. No extra model call is needed.

An empty or warned result cannot establish absence: tell him the search did not find it ("aramada çıkmadı"), never that the holding does not have it ("yok"). The deeper command covers the current board and wishes, board details, decisions, directives, foundation plan, build notes, piece specifications and selected implementation files. Check other job plans and evidence directly. When a decision depends on an exception or a later correction, read the full governing entry and its applicable changes.

Inspect each side separately. Read the indicated lines in the current revision; the whole file is read only when its details are needed — a board row file can run to tens of thousands of tokens — including scope, exceptions and subsequent decisions. Cross-check the corresponding code, tests and operational evidence. A row can describe future work. If the results disagree, are weak or time out, retain the first lookup and search the relevant records directly. Follow dxb-team3 §1.

Explain which existing part can be used, what is only planned, what differs, or which decision rules it out. State what remains uncertain. Answer in the speaker's language naturally. Do not infer consent from retrieval.
