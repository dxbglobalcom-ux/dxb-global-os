# Piece 27 §8 — measurements before implementation

On 17 December at 6f133ce3, three independent cold runs used the installed 0022 chain and synthetic inputs. The [run record](first-run.out) gives each exit and final cleanup. All three groups passed five steps each, including setup and teardown. To reproduce one group from the root, with the bench absent, run `foundation/tests/node_modules/.bin/vitest run --config work/jobs/20261117-temel/stage-1/piece-27/measure/vitest.config.ts bytes.test.ts --retry=0 --allowOnly=false --no-cache`. Substitute desk.test.ts or wait.test.ts for the others. Never run two at once.

## Byte and text costs

[Raw timings and outer plans](bytes.out) · [Probe](bytes.test.ts). For the same 16 MiB, pg prepared 2,000 individually bound binary values totalling 16,777,216 bytes, versus one hex array of 33,562,433 bytes. Bind each file separately in manifest order. The single-file median was 984.172 ms and the 2,000-file median 679.364 ms. The probes refused 2,001 files, 16 MiB plus one byte and 200,001 characters. The full byte allowance rejected as text took 82.096 ms. From 50,000 to 200,000 characters, dense text took 3.89 times as long and combining marks 2.93 times. This sample did not exhibit quadratic growth.

The temporary function and its two special byte values bound the experiment. Its plan exposes the outer result only. Parameters were suppressed in this test session. Prove the actual dispatcher's byte path and absence of contents in client, server and error logs before any real input.

## Desk and progress

[Plans and round trips](desk.out) · [Probe](desk.test.ts). Median reads with 10,000, 50,000 and 200,000 extra decisions took 11.026, 25.083 and 115.042 ms. The largest inner plan returned 47 rows, used three sequential scans and read and wrote 2,109 temporary blocks. Avoid repeating a full history scan per fact in the new evidence check. Keep the 200,000-decision case as a control.

With 20,000 unrelated jobs, an uncontended resume took 1.601 ms at the median. One busy candidate returned again in 0.839 ms. With another eligible job, it progressed in 2.998 ms and the first progressed in 3.503 ms after release. The other jobs retained their counts. Sustained contention remains to be tested on the new implementation.

## Authority and interruption

[Observed barriers and plans](wait.out) · [Probe](wait.test.ts). The real choice path took asks, jobs and principals in order. Cancellation took 5.48 ms and holding the job until timeout took 8,002.37 ms. Both returned SQLSTATE 57014 as expected. Revoking the binding under contention produced HTTP 403. A deliberately faulted nested verdict rolled back in 20.2 ms and the successful retry took 9.74 ms. Do expensive preparation before acquiring the locks, recheck mutable evidence under lock and test the complete transaction against the eight-second limit.

The stronger SHARE lock, new tables and release path belong to 0023. No outward action ran. These controls do not establish that the future delivery path works.
