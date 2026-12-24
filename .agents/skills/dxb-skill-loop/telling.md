# Step 8: telling him, installing, recording

## Side by side, for his eye

One old and one new result of the seen job, in a folder `show/` inside the loop's folder, named so that he sees which is which. They are taken with `result` for the two runs `verdict.md` names for pair p1, not for the prettiest pair. The folder is put on his Desktop only when he asks for it.

## The telling

As the core's language section says. The decision first: one question with a recommendation. Then the numbers in one small table (cost, actions, minutes, the judges' score, old against new) and what it means on a real job of his. Then, once, **what this does not prove**:

- how many runs and which two jobs; another job may behave otherwise;
- the judges are models, and the claim is the verdict's title, no more: `same quality, cheaper` says the quality held, not that it rose; `better, same cost` says the result rose and promises no saving; only `better and cheaper` says both;
- the bundle of changes is proven, not each change;
- what the pages left out: the warnings and the invalid runs the verdict lists, what the criteria named as not judged, and the session's own work, which is not in the cost.

The cost he is told is the cold-dollar row: the decision rests on it, because a run started after a sibling looks cheaper than it is in the plain one. Say it in his terms, without the name. When `verdict.md` carries the warning that a job's dollars row rose, both rows are told. *Probable* gain is told as probable. A loop that found nothing better is told the same way: what was tried, what holds it.

## The record

`work/jobs/<YYYYMMDD>-skill-loop-<skill>/REPORT.md`, in English: the two jobs with their sources, runner and judges by model and level, `verdict.md` of every round, each change with the waste row behind it, every line of `lines-not-found.md` and every reworded mark with its reason, the limits above, what the seen job's two judges name in their closing lines for old and new alike (`CLOSING` in `next.md`), and the loop's folder.

## On his yes, and only then

1. The question shows him the offer's id, the one `verdict --loop "$L" --check` prints as `SAME <offer id>` just before he is asked. After his yes a new ledger entry is written: `"date"` the day of his yes as `YYYY-MM-DD`, `"what"`, `"verbatim"` his words, and `"installs": "<skill> <offer id>"`, exactly that and nothing around it. `install` finds the offer in this field alone: it is never added to an older entry, and no second entry carries it. If the id has changed since he was asked (the loop went on, a record changed), he is asked again. `E_VERDICT_DIFFERS`: run `verdict` again; the same id, and his yes holds; another, and he is asked again.
2. `node "$T" install --loop "$L" --ledger-id <entry id>`. It refuses when somebody changed the live skill meanwhile: then their change is carried into a new loop, never written over. What can happen then:
   - **It failed after it had begun**: the last line of stderr says which version stands live (`old`, `copy`, `mixed`) and names the next command. Run that one, after what the first line names is put right.
   - **`--restore`** ends an install that was cut off or could not put everything back. `RESTORED`: the old skill stands, and the same yes still opens `install`. `INSTALLED`: the install was finished. Its `SINCE` lines name what somebody changed in the live skill after the install; they are left as they are and told to him.
   - **A file named `other` or `missing`** (`E_LIVE_MIXED`) is someone's work: it is moved aside, the old side's file, where there is one, is put back with its bits (`cp -p`, from the folder named last), then `--restore`.
   - **`E_INSTALLING`** names the claim of an install: `at work`, wait; `cut off`, run the `--restore` it names; `unreadable`, look at that folder before anything else.
3. `tools/scripts/governance/sync-codex-mirror.sh`, `pnpm verify:ledger`, the door's own tests where it has any.
4. One commit by explicit paths: the lines `install` printed, their mirror, the ledger, the report.
5. Run the installed skill's changed commands once from the live folder.

On his no, or when the loop stops: `close --loop "$L" --why "<his words, or what holds it>"`. The live skill stays as it was.
