## Verdict

The change mostly does what the CEO asked, but one problem must be fixed before the first trial batch. These parts work:

- Readers cannot pass scores: `reader.md:50`, and `xlsx.py:70-71` accepts exactly seven fact fields.
- The lead judges alone: `SKILL.md:120-122`.
- An unread link stays blank and never becomes zero: `xlsx.py:73-75,90`, covered by the test.
- Only fresh job folders are accepted: `SKILL.md:133`.
- New batches go into the one workbook as a new tab, and the result is checked by reading the tab names back.
- Independent implementation audits stay: `SKILL.md:122`.

The `.agents` copies differ from `.claude` only where the generator rewrites paths, so every finding below applies to both. Fix the `.claude` files and regenerate the copies with `tools/scripts/governance/sync-codex-mirror.sh`.

## A — Blocking

**A1. The workbook tab silently drops part of the lead's decision.** `SKILL.md:129-130` asks the lead for `nerede`, `kim`, `onay`, `risk` and `sira`. `xlsx.py:21,77` accepts them, but in tab mode (`xlsx.py:86-91,111-126`) only `plan` is written. Those fields reach a sheet only in new-file mode, which the CEO doesn't use.
- **Consequence:** in the trial's workbook he loses where each item goes, who does it, what waits on his approval, and the risk.
- **Correction:** add those columns after "Uygulama planı" for new tabs only, validate them as text and `sira` as an integer, and add a test that checks they appear in the new tab.

## B — Fix now

1. **Nobody is clearly allowed to write the facts row when the lead reads an item itself, or when a reader hands an item back.** `SKILL.md:73` says only the assigned reader writes `rows/`. But `:74` lets the lead read short items directly, and `reader.md:30-31` tells readers to leave YouTube-blocked items for the lead without saying what row to write. `xlsx.py:53` needs exactly one evidence row per item, and `:74` refuses a decision on a "hayır" row.
   - **Consequence:** either the export stops, or a link the lead actually read shows OKUNMADI and the lead's judgement is lost.
   - **Correction:** say that whoever reads an item writes its row. A reader that hands an item back writes no row and returns the ID. The lead then writes `rows/lead.jsonl` and `notes/<id>.md` under the `reader.md` rules before `plan.jsonl`. A re-read replaces the old row instead of appending, because appending stops the export with a duplicate ID.

2. **The lead is never pointed to the evidence notes.** "Complete evidence brief" at `SKILL.md:92` reuses the phrase that means `reader.md` at `:70`. `xlsx.py` never checks that `notes/<id>.md` exists.
   - **Consequence:** the lead can score from the seven-field row alone, which is the opposite of "all the important evidence".
   - **Correction:** state "read `$J/notes/<id>.md` in full before deciding", make `xlsx.py` require a non-empty notes file for every item, and test it.

3. **Partly read items look like fully read ones.** `xlsx.py:76-83,106` treats "kısmen" the same as "evet" and gives it the same green score colours. The only flag is the 22nd column, "Okundu mu". The test has no "kısmen" case and no case for an invalid coverage word.
   - **Correction:** mark partial readings next to the scores, for example by colouring them, and add both tests.

4. **The role split goes beyond the written approval.** `SKILL.md:63` lets "Astra on Codex" lead and judge. The approval entry (`ceo-approvals.json:5022`) says only "Claude and Codex can work together". The 2026-11-11 entry (`:3429`) says Fable alone judges. The 2026-12-14 entry (`:4744`), still reflected in `SKILL.md:43-47`, keeps Astra's allowance for code. Meanwhile `SKILL.md:67-70` lets Astra fetch and read material in general.
   - **Consequence:** the door gives two conflicting live instructions.
   - **Correction:** check the source conversation. If he allowed Astra to lead, write that into the entry's "what" and limit `:43-47` to hearing audio. If not, make Fable the lead and Codex a helper. Under Law A, delete the losing text; don't keep both.

5. **How Claude and Codex actually share a batch is not defined.** The job folder sits in "your scratchpad" (`SKILL.md:18`), and "use the same handoff in either direction" (`:64`) never says what the handoff is. The only Codex launcher in the repo pins a read-only sandbox (`refuter.sh:133`). `SendUserFile` and `model: sonnet` (`SKILL.md:146,166`) exist only in Claude Code.
   - **Correction:** name a job folder both sides can write, for example `work/jobs/<date>-<slug>/`. Name the launch command, write access and network access for each direction. Say how a Codex-led batch delivers the workbook.

6. **The CEO's text notes cannot go into the workbook.** `xlsx.py:66,78` allows only five recommendation values. The 2026-11-24 batch used "Cevaplandı" for 14 of 67 items, which were his notes answered one by one (`JUDGE-REPORT.md:21`).
   - **Consequence:** a WhatsApp batch that includes his notes either fails to export or forces those notes into made-up scores.
   - **Correction:** either allow a scoreless answered outcome with the answer text, or say in §1 that notes stay out of `items.tsv` and are answered in the reply. I recommend the first, since his workbook already has that precedent.

7. **The reader is still told to judge relevance.** `reader.md:1-2` calls the holding's purpose "your yardstick", and `context.sh:10,24` say "it is the yardstick" and "gather facts relevant to…".
   - **Consequence:** the reader filters evidence by its own sense of value, which is a hidden first judgement, and it cuts against `reader.md:49-50`.
   - **Correction:** tell the reader that `context.md` is background only and that it records the full content whether or not it looks relevant.

8. **Misheard speech can reach the lead as fact.** Transcripts come from the small `faster-whisper-small` model (`watch.sh:33`). `reader.md:16-17` covers only names checked against frames.
   - **Consequence:** a misheard step, number or condition in a spoken method reaches the lead as fact.
   - **Correction:** the reader flags doubtful spans with timestamps, marks the item "kısmen" and lists the spans for re-checking. The lead decides whether a second, listening pass is needed (Astra at medium or low).

9. **The trial is not marked as a trial, and the approvals record is now wrong.** `SKILL.md:60-122` reads as permanent, while the entry says "for trial" (`ceo-approvals.json:5024`). Its "where" field leaves out `context.sh` and the test. The 2026-10-19 entry (`:2760`) still says readers write the scores.
   - **Correction:** add one line saying the first batch under this split goes to the CEO and his word decides whether it stays. Record in the entry that scoring moved from the reader to the lead, and fix the stale 2026-10-19 sentence under Law A. That last step edits the approvals file, so it is the lead's call.

10. **§5 is ambiguous about who writes the decisions.** `SKILL.md:166-168` can be read as Sonnet writing `plan.jsonl` from the lead's prose, and a Sonnet helper cannot stop and ask him at §4 steps 1, 2 and 4.
    - **Correction:** the lead writes `plan.jsonl` itself. The Sonnet helper only runs `xlsx.py` and the lock and hash checks, and reports any mismatch back to the lead.

11. **Export checks are thin.** The error at `xlsx.py:53-54` doesn't name the missing or extra IDs. `sira` is never validated: mixed types crash the sort at `:143`. The test doesn't cover an unknown-ID decision, a missing reader row, a recommendation outside the list, a duplicate or invalid tab name, or prior-sheet content beyond cell A1.
    - **Correction:** name the IDs in the error, validate `sira`, and add those test cases.

## C — Problems probably present before this change

1. **Existing sheets are not proven unchanged.** `xlsx.py:112-122` loads and re-saves the master with openpyxl and then checks only the tab names. The test checks a single cell (`test.py:63`). openpyxl drops images, charts, rich-text formatting (unless `rich_text=True`) and cached formula results.
   - **Consequence:** CEO edits of those kinds that were merged into the master would vanish silently.
   - **Correction:** load with `rich_text=True`, compare every earlier sheet's content before replacing the file, and fail if anything differs.
2. `reader.md:30-31` sends YouTube-blocked items to the CEO's own Chrome by default. `SKILL.md:52-56` says try `--force-ipv4` / `--force-ipv6` first, and use visible Chrome only as a last resort, in its own muted tab.
3. `context.sh:27-32` lists only Claude's skills, plugins and MCP servers, so the Codex side is missing. It also lacks the rulings `SKILL.md:97-106` requires: wishes §7, the worker section of the approved foundation plan, and the approvals record.
4. "Öncelikli" (`xlsx.py:129,137`) is labelled as the total score but adds only Holding and Oturum. It ignores Teknoloji and Gelir, the holding's two founding purposes.
5. `SKILL.md:107` says the judging turn runs at `high`, while `:120` allows `xhigh` for complex design. `:46` names Gemini as the cheap lane, but the door gives no Gemini command.

## Not verified

- I ran no commands; this review had no shell.
- `unit.log` shows 5 tests OK but no command, interpreter or snapshot, so it can't be tied to c5ad5cb6.
- `frames.log` tests `frames.sh`, which this change doesn't touch.
- `ledger.log` passed as logged.
- The mirror check (`sync-codex-mirror.sh --check`) was not run and has no log. Reading both copies line by line, I found only the expected path differences.
- I can't tell which issues c5ad5cb6 introduced and which were already there, because Git history was excluded.
- Not checked:
  - the sandbox and network access of a Codex reader;
  - the conversation that would settle whether Astra may lead;
  - what the master workbook actually contains;
  - whether this snapshot matches `/home/dxb/DxB Global OS`, which the skill paths point to.

I wrote this in English and left out the usual opening status lines because you asked for a concise English review.
