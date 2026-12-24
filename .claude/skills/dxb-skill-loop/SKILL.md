---
name: dxb-skill-loop
description: Use when a skill we already have is to run faster or cheaper with a result no worse ("şu skill'i hızlandır", "skill'i ucuzlat", "skill loop") — measured runs, a corrected copy, blind judges, install on his yes. A skill from scratch, or a description tuned for triggering, is skill-creator's.
---

# Skill loop: a skill gets cheaper, and numbers show it got no worse

A skill runs on every job of its kind, so its waste is paid every time; and a skill corrected by feel can get worse unseen. So: run it on a fixed job and measure, find the waste, correct a **copy**, run the same job again, let blind judges compare, install only what wins. The live skill is not touched before that. <!-- CEO-OK: skill-loop-method-made-a-skill-2026-12-24 -->

`T="/home/dxb/DxB Global OS/.claude/skills/dxb-skill-loop/loop.mjs"` · the loop's folder `L` is what `init` prints. Everything of a loop lives there, outside Git.

| Command | What it does |
|---|---|
| `node "$T" init --skill <name> --model <id> --effort <level>` | opens the loop, copies the live skill |
| `node "$T" brief --loop "$L"` | prints each prompt that is due, how many runs of it, and the minutes after which a run is stopped |
| `node "$T" measure --loop "$L"` | files every run and judge: valid or why not, dollars, actions, minutes |
| `node "$T" actions --agent <id>` · `--whole <no>` | a run's calls, one line each, its helpers' under them · one call whole |
| `node "$T" round` · `lock` · `marks` · `pairs` · `verdict`, each `--loop "$L"` | in the order of the steps below |
| `node "$T" result --agent <id>` | a run's result, whole |
| `node "$T" install --loop "$L" --ledger-id <id>` · `close --loop "$L" --why "<text>"` | the end |

What a command refuses, it says by name: do what it names, do not work around it. The tool counts; never copy a number or a result by hand.

## The steps

1. **Jobs and measure.** Open `jobs-and-criteria.md`: choose the seen and the unseen job, write both `job.md` and both `criteria.md`. Do it before any run, because a job chosen after the waste is known is chosen to fit. `init` takes the model and level that run this skill in life.
2. **Old runs.** `brief`, then three fresh agents in one message, each with the printed prompt unchanged: the tool knows a run by its prompt. Every run of the loop has the same agent type, model and level.
3. **The waste.** `round` makes the copy. Open `waste.md`: read every action of the three runs, write each waste with its action numbers, correct the copy.
4. **Lock, then new runs.** `lock` fixes the measure before a new result exists, so it cannot be bent to one. `marks` shows what the copy lost. `brief` seals the copy and prints the rest: three new runs of the seen job, two old and two new of the unseen. Start the unseen job's old and new runs in one message, so that the day's luck falls on both. A run past its `LIMIT` is stopped and counts as unfinished.
5. **Invalid runs** are run again with the same prompt (`brief` says how many). But **two unfinished runs of the new copy end the round**: a copy that does not finish has lost. Run nothing again, open no judge; when every agent has stopped (one still at work reads as unfinished), go to `verdict`. For up to ten minutes after a run was stopped, `pairs`, `verdict` and `round` refuse with `E_RUNNING`, until its transcript is seen to have stopped growing: wait, do not work around it. A single one is said in the report, whatever the verdict is.
6. **Judges.** `pairs`, then two fresh read-only agents with the printed prompts, of another model than the runner's where one is available (the seats are in `dxb-team3/seats.json`), because a model favours its own writing. Tell them nothing else. Their whole replies come back into this conversation: work from `next.md`, never from them.
7. **`verdict`.** *Offer* (`better and cheaper`, `same quality, cheaper`, or `better, same cost`) → step 8. *Lost* or *no gain* → the next round from step 3, with `rounds/<n>/next.md` as its work list (after unfinished runs it names the action each seen one stopped at: start there); four rounds at most, then `close`, and the report says what holds it. The numbers of the rule are the tool's: they are not argued with after a result.
8. **Tell him, and install on his yes.** Open `telling.md`.

**From round 2 on a fresh writing hand corrects the copy, not this session**: the unseen job's results and the judges' whole replies have come back into this conversation, and whoever has read them tunes to them. The hand gets `next.md`, the seen runs' action lists, `waste.md` and the copy's folder, and nothing else. A lost round's first suspect is the change the judges' reasons point at.

**What it costs.** A first round is ten runs and two judges, a later one five and two. The link-review skill's six runs were 25.81 dollars at list price, children in. A skill used rarely may never earn its loop back: say so before starting it.

**Every brief a hand gets** carries these: background only, never his screen; the holding's system is built from zero. The templates already do.
