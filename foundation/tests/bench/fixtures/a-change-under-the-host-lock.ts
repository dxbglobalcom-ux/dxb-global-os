// usage: node a-change-under-the-host-lock.ts <network-create|container-rm|volume-rm|network-rm> [stop-on-sigterm]
//
// Piece 14's SPEC §6.2 item 4: takes the host lock as the command does, says HOLDING on stdout, and makes one of the
// bench's own Docker calls that make or remove — with whatever `docker` comes first on the PATH it was started with
// (the case puts a stand-in there). The case kills it while the call is in flight. Given `stop-on-sigterm`, it answers
// SIGTERM as the command does (cli.ts) — it tells the work to stop — and says how its call ended: `CALL_ENDED`, or
// `CALL_FAILED <the error on one line>`. The calls are the bench's own, reached in its source: they are not the
// package's contract, and this is the one place a test makes them.
import { createBenchNetwork, removeBenchNetwork, removeContainer, removeVolume } from "../../../bench/src/docker.ts";
import { acquireHostLock, type HostLock } from "../../../bench/src/lock.ts";
import { oneLine, stopTheWork } from "../../../bench/src/run.ts";

const CALLS: Record<string, (lock: HostLock) => Promise<unknown>> = {
  "network-create": (lock) => createBenchNetwork(lock),
  "container-rm": (lock) => removeContainer("stand-in-container", lock),
  "volume-rm": (lock) => removeVolume("stand-in-volume", lock),
  "network-rm": (lock) => removeBenchNetwork("stand-in-network", lock),
};

const [call, how] = process.argv.slice(2);
const change = call === undefined ? undefined : CALLS[call];
if (change === undefined || (how !== undefined && how !== "stop-on-sigterm")) {
  console.error(`usage: a-change-under-the-host-lock.ts <${Object.keys(CALLS).join("|")}> [stop-on-sigterm]`);
  process.exit(64);
}

const lock = acquireHostLock();
if (how === "stop-on-sigterm") process.on("SIGTERM", () => stopTheWork("SIGTERM"));
process.stdout.write("HOLDING\n");
try {
  await change(lock);
  process.stdout.write("CALL_ENDED\n");
} catch (failure) {
  process.stdout.write(`CALL_FAILED ${oneLine(String(failure))}\n`);
} finally {
  lock.release();
}
