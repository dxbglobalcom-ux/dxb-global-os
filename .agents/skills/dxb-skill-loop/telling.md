# Step 8: telling him, installing, recording

## Side by side, for his eye

A folder on his Desktop with one old and one new result of the seen job, taken with `result`, named so that he sees which is which. Take pair 1, not the prettiest pair.

## The telling

As the core's language section says. The decision first: one question with a recommendation. Then the numbers in one small table (cost, actions, minutes, the judges' score, old against new) and what it means on a real job of his. Then, once, **what this does not prove**:

- how many runs and which two jobs; another job may behave otherwise;
- the judges are models, and the claim is the verdict's title, no more: `same quality, cheaper` says the quality held, not that it rose; `better, same cost` says the result rose and promises no saving; only `better and cheaper` says both;
- the bundle of changes is proven, not each change;
- what the pages left out: the warnings and the invalid runs the verdict lists, what the criteria named as not judged, and the session's own work, which is not in the cost.

The cost he is told is the cold-dollar row: the decision rests on it, because a run started after a sibling looks cheaper than it is in the plain one. Say it in his terms, without the name. *Probable* gain is told as probable. A loop that found nothing better is told the same way: what was tried, what holds it.

## The record

`work/jobs/<YYYYMMDD>-skill-loop-<skill>/REPORT.md`, in English: the two jobs with their sources, runner and judges by model and level, `verdict.md` of every round, each change with the waste row behind it, every line of `lines-not-found.md` with its reason, the limits above, what the judges' closing lines name for old and new alike, and the loop's folder.

## On his yes, and only then

1. His words go into the ledger as an entry of their own that names this skill and carries the day of his yes: `install` refuses one without the skill's name, or dated before the verdict.
2. `node "$T" install --loop "$L" --ledger-id <id>`. It refuses when somebody changed the live skill meanwhile: then their change is carried into a new loop, never written over.
3. `tools/scripts/governance/sync-codex-mirror.sh`, `pnpm verify:ledger`, the door's own tests where it has any.
4. One commit by explicit paths: the lines `install` printed, their mirror, the ledger, the report.
5. Run the installed skill's changed commands once from the live folder.

On his no, or when the loop stops: `close --loop "$L" --why "<his words, or what holds it>"`. The live skill stays as it was.
