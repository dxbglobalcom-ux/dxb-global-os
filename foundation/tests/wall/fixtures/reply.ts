import type { ChildProcess } from "node:child_process";
import { interceptInput, observe } from "./observe.ts";
import { limit } from "./limits.ts";

function substitute(mode: string) {
  switch (mode) {
    case "nothing": return Buffer.alloc(0);
    case "nonsense": return Buffer.from("not JSON\n");
    case "wrong": return Buffer.from('{"ok":true,"bytes":-1}\n');
    case "extra": return Buffer.from('{"ok":true,"bytes":3,"unexpected":1}\n');
    case "excess": return Buffer.from(" ".repeat(6000001) + '{"ok":true,"bytes":3}\n');
    default: throw Error("unknown answer " + mode);
  }
}

// Substitute at the pipe, not in the file tree. Keep the actual startup
// handshake. The first runner input marks the change to the answer phase.
function disrupt(child: ChildProcess, mode: string) {
  let sent = false;
  let replied = false;
  interceptInput(child, bytes => {
    if (bytes.length) sent = true;
    if (sent && mode === "machine") child.kill("SIGKILL");
    return sent && (mode === "time" || mode === "machine");
  });
  const output = child.stdout!;
  const push = output.push.bind(output);
  output.push = function (chunk, encoding) {
    if (!sent || chunk === null || mode === "time" || mode === "machine") return push(chunk, encoding);
    if (replied) return true;
    replied = true;
    return push(substitute(mode));
  };
  return () => sent && (replied || mode === "time" || mode === "machine");
}

export const launchText = "discard this prefix " + "0123456789".repeat(29) + "trial-tail";

export function fault(mode: string, match = "hand") {
  let armed = false;
  let reached = () => false;
  observe((launch, room) => {
    if (armed || !room.startsWith(match)) return;
    if (mode === "start") {
      launch.file = "/bin/sh";
      launch.args = [launch.file, "-c", 'printf %s "$1" >&2; exec /usr/bin/sleep "$2"',
        "launch", launchText, String(limit.case / 1000)];
    }
  }, (child, room) => {
    if (armed || !room.startsWith(match)) return;
    armed = true;
    reached = mode === "start" ? () => true : disrupt(child, mode);
  });
  return () => reached();
}
