# Why it matters to this holding

A fully autonomous agency would be accountable for its advertising promises even when the CEO is away. This bench separates what a page contains, what belongs to the advertised offer and what must reach the studio unchanged. All businesses and documents in the case pack are invented. R means verified by a local run or a source file. U means outside what the run established.

## 1. Product and service evidence

**R — the real extractor.** Tested [AdProducer](https://github.com/lky-ang/AdProducer/tree/ac386443775f1b0caf912c8997ba7a1d3a073985/inference) at ac386443775f1b0caf912c8997ba7a1d3a073985. `product_page.py` SHA-256 `36cdbb21175db487d7f04b771d2bcf979f05bf3b04f18afc02e54a2a2fa5540b`. CPython 3.14.4, requests 2.32.5. Local HTML passed directly, HTTP replaced by a failing call. From this folder, with A set to the checked-out AdProducer root:

```sh
PYTHONPATH="$A/inference/adproducer" python3 -B probes/raw_shop.py
```

Ten simulated page variants. G1 missed 10 L, the lid exclusion and the mainland delivery limit, kept the old sale and the other 25 L product. G3 recovered the terms moved into long list items. A2 returned 25 L from the related product as the capacity, while its own bullet still said 10 L. A3 returned Silver as the capacity. The generic parser takes selected metadata and lists. Its Amazon path searches for a short list of table labels and nearby cells. The upstream [writer prompt](https://github.com/lky-ang/AdProducer/blob/ac386443775f1b0caf912c8997ba7a1d3a073985/inference/adproducer/prompts/brief_writer.txt) deliberately omits exact values for a later search. **U** — no inference about the frequency on live pages, the later agent's ability to recover, its model weights or the renderer. The experiment needed no search keys, hosted API, video model or Gmail login.

**R — three separate readings.** Inputs are in [examples](examples/). The lead designated three essential terms per order and supplied contact-free local documents, scope and capture dates. Each of three isolated Opus 5.6 runs received the job, its own source documents, the stage 1 record definition and [extraction request](probes/read_sources.txt). Eleven candidate facts came back, ten retained after the correction, nine unique terms. The two 10 L citations for Pine independently agree in wording of the value. Three separate Astra readers received only their own original records, [options](examples/options.json) and [question](probes/meaning.txt). [Their answers](examples/meaning.json) matched the lead's reading on all 19 options, nine supported, ten unsuitable. The lead bound each answer to the corresponding evidence snapshot at collection. The stored JSON records replay those observations without launching models. No general accuracy estimate follows from three cases.

**R — objections and repeat.** The first literal check let another client's supporting quote pass, accepted a decimal cut just after the separator and could match the wrong product if both appeared on one page. The negative tests reproduced all three. Citation checking and decimal boundaries now cover the first two. The independent reading catches the third even when the literal check passes. The Pine order is stopped without its explicit correction. With the correction only the disputed capacity changes. The competing shop's documents do not supply a single usable term.

```sh
python3 -B -m unittest -v test_step1 test_step1b test_rehearsal.SourceTrial
```

Before implementation the imports failed. The first 16 checks passed. The added negative cases then failed on the initial implementation. The repeat passed 23 tests. The first test-author process ended with status 143 after writing its file and the expected red result. The lead read the file and independently re-ran it before and after the implementation. No result depends on that process exiting cleanly.

**U — human and model judgement.** A quote and a second reading cannot establish whether the business is telling the truth. A real stamping, a reservation workflow and actual performance require their own evidence. The checked scope, material fields, meanings, creative action and dates still need judgement. The printed evidence ids detect drift in a trial. They are not permissions.

## 2. Transfer to the studio

**R — the information reaching a fresh reader.** Three arms, three invented clients. Each run was a new Astra session on High, isolated and read-only. Same [studio question](probes/studio.txt). The reader received no score key or other arm. The input form itself was visible. The first arm got the customer notes including any correction and the real AdProducer page extraction. The second got the same notes and the whole local page. The third got only the candidate packet, which includes the lead's proposed [direction](examples/direction.json), required terms, excerpts and references. No internet, search, training or renderer. [Nine initial responses and the Pine repeat](examples/studio_reads.json).

| Terms fully conveyed | Extract plus notes | Full sources | Checked packet |
|---|---:|---:|---:|
| Shore, capacity, lid, region | 0/3 | 3/3 | 3/3 |
| Pine, capacity, lid, pickup location and limit | 1/3 | 3/3 | 3/3 |
| Bell, inspection, extra parts and work, booking conditions | 0/3 | 3/3 | 3/3 |

A condition got a point only when complete and accurate. For example, “at the workshop” does not tell a buyer that the Delft service is by appointment on Tuesday mornings. Nulls count as missing, not as false claims. Delivery format, language, captions, deadline and duration survived in all nine answers. One run per cell, no estimate of production accuracy. The packet did not beat a complete source file in this small recall test. Its measured value is stopping stale, mismatched and contradicted requests. Keeping the original at the job remains useful.

**R — editorial countercheck.** The first candidate builder accepted a free lid in the action even though the checked offer sold the lid separately. Six fresh Astra sessions on High each saw one set of source documents and one candidate, using [the same question](probes/editor.txt). The comparisons (Pine rechecked after review, [latest records](examples/editorial.json)) identified the free lid, the delayed delivery date and the unsupported depiction of same-day repairs. None flagged the three original packets. Reusing the earlier check after editing copy, dates or the proof moment now returns only an error. This measures a frozen comparison. It is not a permanent guarantee against misleading text. A different order requires a fresh reading.

## 3. Notes, corrections and cut identity

**R — the real export functions.** [FreeFrame](https://github.com/Techiebutler/freeframe/tree/4d8760c3b782e20f33393225694a95924288d5d5) at 4d8760c3b782e20f33393225694a95924288d5d5. The SHA-256 of `apps/api/services/comment_export.py` was `b2b28e95e5dfc8697e4fa742be8dfab9776ac47dbe69e6ac1432e9707234ba18`. Its frame conversion, CSV, markers and FCPXML ran locally. To repeat the upstream checks with F set to the FreeFrame checkout and a Python with pytest available:

```sh
(cd "$F" && PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 python3 -B -m pytest -c /dev/null --noconftest -p no:cacheprovider -q apps/api/tests/test_comment_export_{formats,markers,timecode}.py)
```

The workstation ran those three pure test modules with the existing OpenMontage virtual environment's Python and pytest 9.1.1. **21 passed**. No application or database tests are included. Handing only the marker builder a deliberately mixed v1 and v2 pair at 2.52 seconds generated one marker at frame 63 with both lines. Its CSV retained the separate ids and general note. This identifies a requirement for callers of the pure function. The [upstream router](https://github.com/Techiebutler/freeframe/blob/4d8760c3b782e20f33393225694a95924288d5d5/apps/api/routers/comments.py#L1095-L1110) already filters comment roots by asset and version.

**R — integration.** FFmpeg with FFV1, 25 frames per second, lossless grayscale test signals with distinct per-client levels and a binary frame counter. Two 15-second vertical jobs and a 20-second horizontal job. Each has a first and revised file, a total of 2,500 decoded frames. This tests editing precision, not creative quality. No new ad was filmed or shown. All media is temporary and the script starts with a new private directory per job.

- Four valid notes on a cut. Brighten the upper half on frames 50–74, lift the lower half once at frame 50, change the last frame and preserve the counter. This should affect 26 frames per job. A foreign note and a note with a different file hash are diverted. Replaying all six notes adds no round.
- Two markers, four CSV rows. The two notes starting at the same instant share a marker. A general note has no frame marker. The probe converts the last included frame to an exclusive end for the exporter. It checks both the marker durations and the serialized FCPXML.
- The second file enters the manifest before it becomes current. The comparison points to both files and frame spans. After the switch a fresh note from the old cut is held. The pixel check is independent of the marker ranges. A one-pixel error inserted on frame 75 must fail it.

**U — scope.** No public link, online account, mail, real client, pricing, retainer, publishing, film generation or hosted application. FreeFrame's [full application](https://github.com/Techiebutler/freeframe/blob/4d8760c3b782e20f33393225694a95924288d5d5/README.md#L253-L254) brings a Celery and Redis queue, excluded by [the stack](../../../library/STACK.md#3-not-used). Neither the extractor nor the export code needed a free account. No account was opened. AdProducer's complete generator and FreeFrame's online review service have not been integrated into the holding.

## Repeat and checks

**R — staged checks.** Missing entry points failed before each implementation. At the handoff the count reached 35, then 41 after the editorial check. The first revision run reached 49 plus the media integration. An additional probe removed a counted round and another inserted a round without a note. Both gave a wrong count. The repaired record ties each note to its first batch, checks both sets against each other, labels the checked packet and retains the handoff reference on the returned frame comparison. Consistent deletion of both the notes and their history is outside what an in-memory replay can detect.

Before independent review the primary repeat from [Summary.md](Summary.md) gave `PASS sources (23)`, `PASS handoff (18)`, `PASS revisions (11)`. No live service was involved. Scope is limited to this job folder. No production code, installed dependencies, approval behavior or advertising guide files changed. The case pack records the findings of actual model runs, while the repeat uses those saved readings and fresh media. It cannot verify future model behaviour or production access controls.

## Verification after the independent review

[Review of 5598eb4a](../../jobs/20261228-agency-handoff/SOL.md). The lead reproduced one A and two B findings. None required a change to the guide, a client connection or a production service. The cases below used the same staged command in [Summary.md](Summary.md).

- **A. Pine's display instruction.** The nine-term score did not measure placement. The first checked record said where pickup was, but omitted that the qualification should be on screen. The curator now captures the placement requirement from [the order](examples/pine.txt) in [the case](examples/cases.json), alongside the required field and exact source quotation. The bench carries it into the delivery record before computing its reference. The direction writer cannot replace it. The comparison of all original facts was repeated for Pine. Fresh separate editorial readers saw the updated packet, an incorrect date and a version missing the instruction, with placement explicitly included in their question. They reported no discrepancy, a wrong date and a missing on-screen instruction respectively. The [studio repeat](examples/studio_reads.json) preserved both the Bremen restriction and its placement. The original run missed the instruction, so it remains recorded. A new customer order still needs someone to capture and compare every material requirement.
- **B. Mixed history.** Copying a populated review and changing its top-level handoff reference originally returned `bound` for the old correction and `duplicate` for the old note. A counted note now retains the original handoff. Both operations reject the copied history as malformed. An unchecked raw note cannot supply this reference.
- **B. Board scope.** The two older milestones are back on the main board and the row's historical note was restored verbatim. The lead shortened the repeated introduction and reference labels to keep the B28 line below 1,600 bytes. The earlier facts and milestones remain.
- **Additional coverage.** The second cut now has its own new last-frame note, routed with its own file digest in a batch containing an old replay and a late first-cut note. For each of three clients only the new note reaches FreeFrame's CSV and FCPXML. Its version is 2. At 25 fps the last frame begins at 14.96 or 19.96 seconds, lasts 0.04 seconds and has the expected timecode. The ruler catches an edit one frame beyond the requested range.

The red regression run exposed the missing instruction and mixed history. After fixes, `python3 -B replay.py "$src/product_page.py" "$src/comment_export.py"` returned `PASS sources (23)`, `PASS handoff (23)`, `PASS revisions (12)`. The two independent readings are frozen during replay. An isolated repeat with no network used the read-only trial directory and the two pinned source files, a fresh temporary filesystem and the system Python and FFmpeg. Swapping the upstream modules stopped the run. The media checks use lossless test patterns, not an actual brand film.

Extra replay probe. A Python loop used 40 deterministic seeds, 30 batches per seed, six notes per batch, seven possible batch ids and 74 possible note ids per job. It compared each result with a separate first-occurrence list and unique round set. Output: `40 runs x 30 batches x 6 notes, no count or replay discrepancy`. A separate frame and timecode round trip covered 61 seconds at each of FreeFrame's nine listed frame rates. These are supplements to the saved test suite. Safe local logs are under `~/.local/share/dxb/agency-1228/logs/`.
