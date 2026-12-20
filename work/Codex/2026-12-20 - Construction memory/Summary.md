# Construction memory for Astra and Claude

The CEO wants engineers to recognise existing work before advising, including ideas they introduce. Both clients now have [a shared optional skill](../../../.claude/skills/dxb-construction-recall/SKILL.md) and [a separate local search](../../../tools/scripts/ops/dxb_construction_recall.py). The original fast reader and hooks remain in place under their existing reservation. The deeper search uses the current conversation and separates the question from each proposed action. The assistant checks the records and explains what already works, what is planned, what was declined, and what still needs investigation.

Across 36 new cases in six languages, the correct source appeared within three in 25 of 30 relevant cases versus 15 for the existing proposal search. The independently assessed decisions matched 30 of 36 versus 20. Six unrelated cases were included. The separate Turkish exercise matched 18 of 18 decisions with reformulation and verification versus 11 before. It still missed two intended sources. All three unrelated Turkish prompts produced some literal leads with English assistance. Small synthetic sets do not establish reliability on real work.

This improves the evidence available to both clients. It does not force the assistant to check every recommendation before sending. Whether to require such a check remains undecided. The next evidence is use in actual advice. No change to standing policy, B87, customer data or foundation construction.

[Protocol](Protocol.md) · [Results](Measurements.md) · [Decisions](Decisions.md) · [Commands and limitations](Evidence.md) · [Review and corrections](Review.md)

All 21 recall tests passed after three independent reviews and corrections. The full tools suite had 1,020 passes and one previously recorded B43 graphics discrepancy. The two boxed reviewers could inspect the code but not the private execution logs. See [review limits](Review.md).
