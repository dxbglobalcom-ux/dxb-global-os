# Step 3: reading the waste, correcting the copy

## Read

`actions --agent <id>` for each of the three old runs of the seen job, **every line, not a sample**: waste hides in the ordinary-looking calls. `--whole <no>` opens one. Then the skill's pages, to see which sentence made the run do it. The unseen job's lists stay closed; the tool refuses them.

Write `rounds/<n>/waste.md`, one row each:

| run and action numbers | what happened | what it cost | the sentence of the skill behind it | the change that removes it |
|---|---|---|---|---|

What to look for. The first four are the source method's, the rest our own first loop's:

1. **Loaded at the start and not used.** Move it to a side page, opened when its step comes; the main page says when.
2. **Many lookups for one question.** One command that brings them all. (Our records search: 10 to 15 searches became one call of 1.2 seconds.)
3. **Code the agent writes anew each run.** Save it beside the skill as a script.
4. **All done again when a part changed.** Redo that part.
5. **A command our own hooks refuse.** Give the form that passes, once, where it is needed.
6. **A script's source read to learn how to call it.** A table: what it takes, what it gives.
7. **Things read one by one that one sheet or one command carries.** (16 to 20 single pictures became sheets of six.)
8. **Work for a branch this job does not take.** Say for which case it is.
9. **A helper opened for what one command gives.** Its tokens count too.

**A step that carries the result's truth is not waste**: opening the source, checking a number, reading the whole transcript. Taking it out is how a cheaper skill loses. When unsure, keep it; the next round can try.

## Correct the copy

- Several fixes in one round, each tied to a row above. A fix without a row is a guess: leave it out.
- Rewrite only the lines the row is about. Every ruling mark of his stays, on the sentence it belongs to, and that sentence keeps its sense; it may move, but only to a page that is reached from `SKILL.md`: named there, or in a page that is. `name` and `description` stay: this loop does not measure when a skill is called.
- **Paths.** The pages go on naming the live folder, because that is where they will be installed; the run brief tells the runner to read it as its own folder. A path of the loop in the copy is refused. A script finds its neighbours from its own place, never by the live path: a new run that names the live path of a file the copy changed has used the old one, and is invalid (`live`).
- **No file of the skill is dropped.** An install deletes nothing, so a file no longer needed stays, unreferenced; a copy that lacks one is refused, and so is a symbolic link.
- The copy never says of itself that it is corrected, new or faster: a runner that repeats it tells the judges which side it is.
- Try every new or changed script by hand, on the job's own material and on one bad input, before the runs: a broken script costs a round.
- `marks --loop "$L"`: a missing mark is put back, an unreached one gets its page named from a reached one, and each reworded one is justified in the report. `rounds/<n>/lines-not-found.md` is read whole, and each line there is either justified in the report or restored.
