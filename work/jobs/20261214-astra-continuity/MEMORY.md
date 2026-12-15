# Workstation continuity verification, 15 December 2026

Scope: engineering sessions on this checkout. The holding’s customer memory belongs to B87. The live project trust settings, remote pairing, model default and original conversation owners were unchanged.

## Phone and continuity

The phone showed this conversation on Android 1.2026.342. The effort picker showed GPT-6.3 Astra High, with choices through Ultra. The Remote composer recognized /goal and rejected /persistent. After the thread goal was set, the phone displayed the matching goal and the managed server returned the same active objective through thread/goal/get. This proves a thread goal. No Persistent effort selection was made. No phone screenshot was saved in the project.

The older handover conversation still has a private writer. The managed server reported remote control connected and the private server reported disabled. Reopening the older conversation there requires releasing its existing writer. The connected conversation can already continue this job. The historical receipt was checked with dxb-astra-handoff status in historical mode. It linked the recorded sender and receiver. The original live transfer was Astra to Astra. A cross-client round trip was exercised with separate synthetic session IDs in a temporary home, with no transfer of the live foundation job.

## Reproduction and outcome

- Before the change the original Turkish question matched one tag and both lookup paths were empty. After the change, feeding the question on stdin to python3 -B tools/scripts/ops/dxb_continuity.py recall found shared-memory-1215 and astra-continuity. Both prompt handlers also returned those references with no live turn ID. The private registry checksum did not change. Only IDs are returned. The index contains tagged registered jobs, not an archive of conversations.
- The round trip checked claim, a refused unregistered offer, ready, offer, accept, provenance, refusal of the previous writer, return and close. A real job still requires exact assignment and a checked handover. Job hints grant no access.
- Codex 0.177.4, temporary homes, read-only isolated app servers, local mock Responses endpoint. The test invoked the project handler on a synthetic running turn, then compared the effort on the actual HTTP requests. High → Low → High → High and Low → XHigh → Low → Low both matched. The first request had already started. The next step of that turn used the requested effort. A later turn retained the configured default. This is a handler and app-server test. Live hook invocation from a phone message remains unverified.
- Both servers reported SessionStart trusted, UserPromptSubmit modified, PostToolUse and Stop untrusted. Only the CEO decides trust. The two latter hooks record limited activity, not the effort decision. Fable receives topic hints and uses its own effort mechanism.

## Independent review

Sol and Fable reviewed d7d0f10f with focused results after typecheck. The broader suite was run separately. The read-only profile proof denied a write and reported zero enabled MCP servers. The review outputs and raw checks are local under memory-check.

- Sol flagged live activation as blocking any claim of automatic operation. The phone picker and goal were directly observed. A genuine incoming prompt still needs a post-trust check. The isolated handler run does not resolve that finding.
- Both reviewers found denials interpreted as commands. The fixes at 87c59903 bound negation, honored the last explicit positive request and tested the spoken examples. Explicit levels still apply to one turn. Automatic selection is bounded to Low through XHigh and imperfect with hypothetical and ambiguous dictation.
- The changes distinguish an explicit B87 question, recognize shared memory and weekly quota wording, and retain unrelated direct two-tag hits when a prompt mixes topics. The stdin command now has hit, miss, empty and oversized cases. The owner can cancel an unexpected ready recipient. A topic hit and a ready registration are never sufficient to transfer the job.
- The broad working-tree foundation battery was stopped between test files after the project rule changed in 5775b772. The bench reported INSTANCE_ABSENT before release for piece 20. No foundation code or database contract was changed by this job.

## Checks

The three Python files passed 22, 14 and 10 tests respectively. pnpm foundation:typecheck exited 0. pnpm tools:test tools/tests/hooks passed 194/194 on the corrected files. The opening ruler passed 6/6, sync-codex-mirror.sh --check reported SYNC_OK, and the commit scans reported no leaks.


The full tools run on the corrected files (87c59903) passed 990/991 tests across 56 files. All seven change fingerprints matched after the run. The same B43 canvas comparison at motion-graphics-film.host.test.ts:604 failed on both runs, measured [1, 1, 3] versus [1, 1, 2]. The same test is recorded in SOL.md before these changes. No film code or tolerance was changed.

pnpm foundation:verify --all --rev HEAD on the clean tree of 87c59903 exited 0 with LOCKS_GREEN pieces=17. The bench reported INSTANCE_ABSENT before and after the run. The job released its reservation. The managed server still showed this thread and its matching goal. Both servers retained the same trust states.
