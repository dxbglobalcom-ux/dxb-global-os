import { openWall } from "./contract.ts";
import { ask, close, folder, marker, ready, start, variant, waitFor } from "./seat.ts";
import { hidden } from "./orders.ts";
import { interceptInput, observe } from "./observe.ts";
import { writeFileSync } from "node:fs";
import { limit } from "./limits.ts";

const wall = await openWall({ ...ask, maker: process.argv[3] });
function stopAt(label: string) {
  writeFileSync("barrier", label);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, limit.event);
  throw Error("not killed at " + label);
}

// Suspend exec of the actual launcher or hold back bytes on its actual stdin.
// For a partial script the complete first command has already crossed the pipe.
function intercept(kind: string) {
  observe((launch, room) => {
    if (!room.startsWith(kind) || !variant.endsWith("asked")) return;
    launch.args = ["/bin/sh", "-c",
      `cd "${process.cwd()}" || exit 1
       echo $$ > waiting
       n=0
       while ! test -e proceed; do
         n=$((n+1)); test "$n" -lt ${Math.ceil(limit.event / limit.poll)} || exit 1
         sleep ${limit.poll / 1000}
       done
       exec "$@"`, "barrier", ...launch.args];
    launch.file = "/bin/sh";
  }, (child, room) => {
    if (!room.startsWith(kind) || variant.endsWith("asked")) return;
    const input = child.stdin!;
    let truncated = false;
    interceptInput(child, bytes => {
      if (truncated) return true;
      if (!bytes.length) return false;
      if (!variant.endsWith("half")) stopAt("standing");
      const pos = bytes.indexOf("touch ran\n");
      if (pos < 0) return false;
      truncated = true;
      const partial = bytes.subarray(0, pos + "touch ran\n".length);
      // Do not block the event loop until libuv has delivered the prefix.
      Object.getPrototypeOf(input).write.call(input, partial, () => stopAt("half"));
      return true;
    });
  });
}

if (variant.startsWith("head-")) {
  intercept("head");
  start(wall).send({ emit: marker });
} else {
  const head = await ready(wall);
  if (variant === "control") {
    const result = await wall.shell("touch ran\n#" + marker.repeat(1024));
    if (result.exit !== 0) throw Error("complete control script failed");
    await close(wall);
  } else if (variant.startsWith("hand-")) {
    intercept("hand");
    void wall.shell("touch ran\n#" + marker.repeat(1024));
  } else {
    await head.receive({ hold: true });
    void wall.shell(hidden(true));
    void wall.shell(`touch second; sleep ${limit.case / 1000}`);
    await waitFor("hidden", "second");
    writeFileSync(folder + "/working", "yes");
    if (variant === "error") throw Error("planted runner error");
    if (variant === "done") process.exit(0);
  }
}
