# Step 1: the two jobs and the measure

## The jobs: `jobs/seen/job.md`, `jobs/unseen/job.md`

- **Real.** A request he or a client really made of this skill, in its own words, with its source (conversation and line, ledger entry, job folder). An invented job shows invented waste.
- **Different from each other within the skill's range**: another kind of input or another branch of the skill. The seen job's runs are read for waste; the unseen job's are not. It is there to catch a copy that only got good at the first one.
- **Whole in one message.** The judge sees only the run's final message, so a result that is a file has its text put into the message. A result that is a picture, a film or a sound cannot be judged here: cut the job to the part that is text (the script, the shot list), and say so in the report.
- **Harmless.** A run changes nothing in the repository, under `~/.claude` or on his Desktop, sends no message, spends no money beyond its tokens, never takes his screen.
  - The skill's real work writes into the repository → every run gets a worktree of its own (the Agent tool's `isolation: "worktree"`).
  - The skill sends, posts, buys or generates on a paid tool → the job ends before that step and says where it ends. When it cannot be cut there, the runs go to him first: the approval gate (the core, §2).
- **Steady.** A job whose sources change by the hour measures the hour. Name the links, files and dates.

`job.md` holds what the run is told and nothing about the measuring: the request, the material, where the work ends. It names no path of the loop and no version of the skill. The judges read it too.

## The measure: `jobs/<job>/criteria.md`

Written and locked before the first run of the loop, whichever side it is of. A page, `job.md` too, that holds a side's folder name or a path of the loop is refused at `lock` or at the first `brief`. From three sources, each cited:

1. **the skill's own stated purpose**, from its page;
2. **what he said about this skill's results**: ledger entries and his messages, likes and dislikes *with their reasons*, so that the judge thinks as he does. A reason ("he could not tell what he had to decide") judges a new case; a bare "he disliked it" does not;
3. **the job's verified facts**, checked by you at their source: what a true answer holds, and the traps. Without them a judge rewards a confident mistake.

Three to five criteria, each a heading `## <id> · weight <n>`; the tool reads exactly that form. Being true weighs most. Say under each what a high and a low score look like. What no judge can perceive here (sound, motion, how a page feels) is named as not judged. Length is judged only as it serves him: nobody gives points for more words.

Both pages may differ in facts; keep the criteria and weights the same unless the jobs truly ask for different things.
