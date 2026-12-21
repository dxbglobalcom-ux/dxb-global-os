# dxb-team3 — commit, tell, record

Holds §6 of the door (`SKILL.md`).

## 6. Commit, tell, record

- **Commit:** one per job, or one per independent piece; the message says what changed and why.
- **The row:** a job that advances a board row rewrites that row in the same commit — what finished becomes
  one dated note, `node tools/scripts/board/note-done.mjs <ID> "<what finished>"`, never a story; what remains open
  stays; the row closes only when all of it is finished (`dxb-close-row`)
  <!-- CEO-OK: rows-keep-up-note-not-story-2026-10-09 -->. The commit's subject names the row in its scope —
  `type(B51 …): …` — and the records ruler's R6 stops the STATE commit while a row is behind work so named. A row left behind by
  another job's commit gets its note from that commit and its folder — measured, never guessed.
- **Tell him** in his language, in a few lines, under three headings — *Sizi bekleyen · Değişen ·
  Bulunan* <!-- CEO-OK: job-report-three-headings-2026-10-03 -->: what waits on him; what changed;
  what was found outside the job, each with a recommendation. An empty heading is not written; a
  defect the author found and fixed itself is not listed; the proof stays in the work until he asks.
- **After an audit he is told what the auditor found** <!-- CEO-OK: audit-findings-told-to-him-plainly-in-both-clients-2026-12-21 -->, in both clients:
  how many findings, and for each one that blocked or was fixed, one plain sentence in his language saying what
  it was, what it would have meant for him, and what is being done; what stood is said in a line. A short summary,
  never a long account (his word the same evening).
- **The stage table opens the report**: `SKILL.md` §1.
- **His words** are written once, in `ceo/ceo-approvals.json`, and only where a record
  must rest on his order or approval (LAW B) — never copied into commits, doors or STATE.
- **STATE** is written once, when the job is told and nothing is left in hand (a session's end cannot
  be seen coming): the three headings, a few lines each — what
  finished and waits for his eye, what is next, what waits on him. No conversation, no quotes, no
  hashes or counts beyond the one that names a job.
- **The job folder** (`work/jobs/<date>-<slug>/`) holds the auditor's report and the raw evidence — only
  for a job that went to the auditor. The auditor's raw dump (`*.raw`) and its brief (`*brief*.txt`, see `plan.md` step 1)
  stay on the disk and out of git (`.gitignore`), and leave the disk after 90 days
  (`tools/scripts/governance/sol-dump-sweep.sh`, run after every commit)
  <!-- CEO-OK: sol-dumps-swept-after-90-days-2026-10-06 -->; `SOL.md`, the verdict, is committed
  <!-- CEO-OK: dxb-team2-overall-look-fixes-2026-10-06 -->.
