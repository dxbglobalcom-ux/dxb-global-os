# dxb-watch-links — the hands of a link review

Holds from §2 of the door (`SKILL.md`): "A reader that hears" and, of "Trial: who reads and who decides", the three points on dispatching. The heading, its ruling marks and the lead's own reading stay in the door.

**A reader that hears** <!-- CEO-OK: astra-6-3-video-reader-medium-never-high-2026-12-14 -->: GPT-6.3 Astra, through Codex, takes a
video's sound itself — voice, tone, music — and its picture as sampled frames (measured 2026-12-14 on an 18.6 s reel at
`medium`: 156 s, 44K tokens, the speech right where the small local transcriber was wrong). It reads at `medium` or `low`,
never `high`, and only where the sound carries what a transcript loses; Gemini stays the cheap lane, and Astra's
allowance is kept for code (his order, 2026-12-14).

## Dispatching

- Claude Code can dispatch via `Agent`; on Codex use an assigned worker, or a Claude reader via
  `claude -p --model opus --effort high` with the filled brief. Give only the needed source access
  and job subfolders. Helpers return evidence to the owner, never the workbook. Use the same §4
  export path in either client. A hand unable to access the folder returns evidence to its owner.
- The gatherer retrieves the material and the relevant records, and may read whole what carries its
  content in plain words: an article, a README, a price page, a short talk that shows nothing
  <!-- CEO-OK: link-review-the-lead-sees-for-itself-and-weighs-the-whole-line-2026-12-21 -->.
  What the picture carries, a taught method and anything whose quality must be judged go to the reader.
  Where a tool fails, the reader takes that fetch. Astra and its hands can also gather material or check a technical claim against original
  documentation, a repository or a local trial. Reuse the files already gathered.
- The reader, opened at high, normally reads the source. Astra or a Codex hand can read assigned material under
  the same evidence brief. Keep the specific effort limits above when Astra reads video or audio.
  Give the reader `$K/reader.md` with {IDS}, {JOB}, {OUTFILE} filled in. Use a fresh job folder.
  Keep earlier verdicts and `plan.jsonl` out of the reader's context. Any supporting hand returns
  observations to the assigned reader. Only the final reader writes each evidence record. When
  reading directly or taking back a failed item, the lead becomes its reader first. Write
  `rows/lead.jsonl` and `notes/<id>.md` using reader.md. Replace a retried record, never append
  a duplicate. Include failed attempts even when unread. Answer stand-alone CEO text questions
  in the reply outside items.tsv. Keep notes attached to actual links with their source.
