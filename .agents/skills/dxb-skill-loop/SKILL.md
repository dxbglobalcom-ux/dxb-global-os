---
name: dxb-skill-loop
description: Use when a skill we already have is to run faster or cheaper with a result no worse ("şu skill'i hızlandır", "skill'i ucuzlat", "skill loop") — measured runs, a corrected copy, blind judges, install on his yes. A skill from scratch, or a description tuned for triggering, is skill-creator's.
---

# Skill loop: a skill gets cheaper, and numbers show it got no worse

A skill runs on every job of its kind, so its waste is paid every time; and a skill corrected by feel can get worse unseen. So: run it on a fixed job and measure, find the waste, correct a **copy**, run the same job again, let blind judges compare, install only what wins. The live skill is not touched before that. <!-- CEO-OK: skill-loop-method-made-a-skill-2026-12-24 -->

`T="/home/dxb/DxB Global OS/.agents/skills/dxb-skill-loop/loop.mjs"` · the loop's folder `L` is what `init` prints. Everything of a loop lives there, outside Git.

| Command | What it does |
|---|---|
| `node "$T" init --skill <name> --model <id> --effort <level> --cap <dollars>` | opens the loop, copies the live skill; a loop that has cost its cap starts no further run |
| `node "$T" brief --loop "$L"` | prints each prompt that is due, a run's or a judge's, how many of it, and the minutes after which a run is stopped |
| `node "$T" measure --loop "$L"` | files every run and judge: valid or why not, dollars, actions, minutes |
| `node "$T" actions --agent <id>` · `--whole <no>` | a run's calls, one line each, its helpers' under them · one call whole |
| `node "$T" lock` · `round` · `marks` · `pairs` · `verdict`, each `--loop "$L"` | in the order of the steps below |
| `node "$T" verdict --loop "$L" --check` | whether the stored verdict still says what the records say; writes nothing |
| `node "$T" result --agent <id>` | a run's result, whole; one of the unseen job only after `close` |
| `node "$T" install --loop "$L" --ledger-id <id>` · `install --loop "$L" --restore` | puts the copy in the live skill's place, on his yes · ends an install that did not end |
| `node "$T" close --loop "$L" --why "<text>"` | ends the loop without an install |

What a command refuses, it says by name: do what it names, do not work around it. While an install stands unfinished, its claim stops (`E_INSTALLING`) every step of its own loop that writes, and `init` and `install` of that skill whichever loop asks; another loop's `marks` runs. On `at work` one waits; on `cut off` the `--restore` it names ends it; `when-install-stops.md` has every other case. The tool counts; never copy a number or a result by hand. `E_PRICE_UNKNOWN` and `E_PRICE_BASIS`: add the model's list price with its date to `prices.json` from the provider's pricing page, as a change of its own, never by a guess.

What it does not do: it cannot wall in a run or the correcting hand. What keeps a run harmless is the job's cut (`jobs-and-criteria.md`) and the holding's own hooks.

## The steps

1. **Jobs and measure.** Open `jobs-and-criteria.md`: choose the seen and the unseen job, write both `job.md` and both `criteria.md`. Do it before any run, because a job chosen after the waste is known is chosen to fit. `init` takes the model and level that run this skill in life; a skill that holds a symbolic link it refuses. An open loop of the same skill and day is continued in its folder; a second one takes `--loop <folder>`. The step ends with `lock`: the measure is fixed before the first run of the loop, so it cannot be bent to a result. A wrong fact found later in a locked page ends the loop: `close`, and a new loop.
2. **Old runs.** `brief`, then three fresh agents in one message, each with the printed prompt unchanged: the tool knows a run by its prompt. Every run of the loop has the same agent type, model and level. A run or judge that has ended is never continued: no message is sent to it.
3. **The waste.** `measure` first: `round` needs three valid old runs of the seen job, so an invalid one is run again with the prompt `brief` prints. `round` makes the copy. Open `waste.md`: read every action of the three runs, write each waste with its action numbers, correct the copy.
4. **New runs.** `marks` shows what the copy lost. `brief` seals the copy and prints the rest: three new runs of the seen job, two old and two new of the unseen. Start the unseen job's old and new runs in one message, so that the day's luck falls on both. The unseen job's `LIMIT` exists only when its two old runs have ended: call `brief` once more then. It lists a run as due until that run has ended: what is still running is not started again. A run past its `LIMIT` is stopped and counts as unfinished.
5. **Invalid runs** are run again with the same prompt (`brief` says how many). But **two unfinished runs of the new copy end the round**: a copy that does not finish has lost. Run nothing again, open no judge; when every agent has stopped (one still at work reads as unfinished), go to `verdict`. For up to ten minutes after a run was stopped, `pairs`, `verdict` and `round` refuse with `E_RUNNING`, until its transcript is seen to have stopped growing; they wait for a helper of a finished run or judge too. Wait, do not work around it. A single one is said in the report, whatever the verdict is.
6. **Judges.** `pairs`, then four fresh read-only agents with the printed prompts, two for each job, each given that job's packets alone, of another model than the runner's where one is available (the seats are in `dxb-team3/seats.json`), because a model favours its own writing. Tell them nothing else. After `E_REPLY` the judge is run again with the prompt `brief` prints. Their whole replies come back into this conversation: work from `next.md`, never from them.
7. **`verdict`.** *Offer* (`better and cheaper`, `same quality, cheaper`, or `better, same cost`) → step 8. *Lost* or *no gain* → the next round from step 3, never `lock` again, with `rounds/<n>/next.md` as its work list (after unfinished runs it names the action each seen one stopped at: start there); four rounds at most, then `close`, and the report says what holds it. A loop the tool refuses to carry on (`E_JUDGED_CHANGED`, `E_CAP`) is closed, and the report says why. The numbers of the rule are the tool's: they are not argued with after a result.
8. **Tell him, and install on his yes.** Open `telling.md`.

**From round 2 on a fresh writing hand corrects the copy, not this session**: the unseen job's results and the judges' whole replies have come back into this conversation, and whoever has read them tunes to them. The hand gets `next.md`, the seen runs' action lists, `waste.md` and the copy's folder, and nothing else. A lost round's first suspect is the change the judges' reasons point at.

**What it costs.** A first round is ten runs and four judges, a later one five and four; four rounds are 25 runs and 16 judges, repeated ones apart. The cap is given at `init` and said to him before the loop starts. The link-review skill's six runs were 25.81 dollars at list price, children in. A skill used rarely may never earn its loop back: say so before starting it.

**A brief the session writes itself** in a loop, the correcting hand's, is written by `dxb-team3`'s `plan.md` step 1; the templates already carry its lines.
