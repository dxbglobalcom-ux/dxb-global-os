import assert from "node:assert/strict";
import { once } from "node:events";
import type { Job } from "../fixtures/peers.ts";
import { checkAnswer, type Site } from "../fixtures/disk.ts";
import { instrument } from "./probe.ts";

process.on("SIGXFSZ", () => {}); // prlimit must yield EFBIG to the writer.
const [{ site, job }] = await once(process, "message") as [{ site: Site; job: Job }];
const trace = await instrument(site, job.action);
const { open } = await import("../fixtures/door.ts");
const store = await open(site.root);
trace.length = 0;
const start = once(process, "message");
process.send!("ready");
await start;
try {
  const answer = "version" in job
    ? await store.layOut(job.version.files, job.version.hash, site.into)
    : await store.take(site.room, site.place);
  checkAnswer(site.marker, answer);
  process.send!({ answer, trace });
} catch (error) {
  checkAnswer(site.marker, error);
  assert(error instanceof Error && "code" in error);
  const cause = error.cause;
  process.send!({ code: error.code, cause: cause instanceof Error && "code" in cause ? cause.code : undefined,
    trace });
}
process.disconnect();
