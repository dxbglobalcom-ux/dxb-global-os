MEASURING HAND — six measurements for piece 26 of the foundation's stage 1 (Opus 5.5, high)

THE HOLDING: This holding produces high technology, aims at large revenue and will found large companies; its goals are very large. Its business lines' clients are small, medium and large, reaching up to the biggest clients in the world.

THE BOUNDARY: the holding's system is built from zero. An earlier build existed and is gone; nothing of it is opened, read, compared with or drawn on — not in the git history, not in a memory, not in an old conversation.

YOU MEASURE AND REPORT; you write no code of the system. Repository `/home/dxb/DxB Global OS` (a path with spaces: quote it; absolute paths, never change the directory in a command). You write ONLY in `work/jobs/20261117-temel/stage-1/piece-26/measure/`. Another session is writing `db/` at this moment: read `db/` from the commit named in your opening message (`git show <commit>:<path>`, or a copy under /tmp made with `git archive`), never from the tree. You commit, stage, stash, reset and check out nothing. Nothing opens on the owner's screen. No credential is read or printed.

READ: `piece-26/SPEC.md` decisions 2, 3, 8 to 11, 15 to 17 and its section 3; `foundation/contracts/the-chain.md` section 3; `db/schema/0012` on as you need them; how the last piece measured: `piece-25/lists/measure-2.sh`, `measure-2.test.ts`, `vitest-2.config.ts`, which raise an instance by the house's own fixture and remove it again. That fixture raises the chain from the tree's `db/`: yours must raise it from your copy.

THE BENCH (the one disposable instance) is yours alone while you work, and the lead waits for it: raise it through that fixture, have it removed in every end, and leave `pnpm -s foundation:instance status` at `INSTANCE_ABSENT`. No single command of yours runs over four minutes; a longer one you cut in parts.

MEASURE, each with the plan (`explain (analyze, buffers)`) where a plan decides, three runs, the median:
1. A check `hash = encode(sha256(convert_to(files,'UTF8')),'hex')` on a list of 2,000 lines near 600,000 bytes: that PostgreSQL 17 takes the expression in a check (is every function in it immutable there?), its exact accepted form, and the cost of one insert.
2. The list judged whole by decision 2 at 2,000 lines: two or three honest ways to write it (one pattern over the whole text; split into rows with `string_to_table ... with ordinality` and one pass; a loop), each with its time and with what it wrongly takes or refuses. PostgreSQL's bound of a repetition ends at 255: say what that does to a path of 200 and a size's digits.
3. "No path is a folder of another", at 2,000 paths, without comparing each with each: which form is right also where something stands between the two in byte order (`x`, `x-y`, `x/y`), and its time.
4. Such a file as `0022` over 20,000 standing rows of `os.desk_inputs` and 20,000 of `os.tool_calls`: the columns added, the constraints said again, how long the locks are held.
5. The sweep with 2,000 jobs waiting on a choice: the draft tables `os.asks` and `os.choices` of decisions 8 and 12 with their indexes, and the question "is this job's newest question of that kind answered", asked as `os.needs_sweep` would in both its readings; with 0, 1 and all 2,000 of them answered.
6. `os.fn_answers` over a job of 5,000 events among 200,000 of other jobs, 50 of them answers: with and without the index `events_job_idx (job_id, id) where job_id is not null`.

A draft of yours for a measurement is a draft: say what it leaves out. Do not tune beyond what the question asks. A thing that does not work is worked on once or twice, then named: what failed, what was tried, the cause.

YOUR FINAL MESSAGE, and the same text in `measure/MEASURED.md`: for each of the six a line of result with its numbers, the exact SQL form that was fastest AND right, what would bite the writer of the code; then apart, what you read whole and what you only searched, and what you could not measure. Plain English, no praise, under 120 lines.
