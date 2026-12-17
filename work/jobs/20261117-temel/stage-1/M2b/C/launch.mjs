// M2b-C: one way to start a bwrap box, used by both boxes.
//   launch "direct": spawn /usr/bin/bwrap ARGS with an empty environment (B's form).
//   launch "scope":  systemd-run --user --scope --quiet --collect --expand-environment=no [--unit U] -p ... -- env -i /usr/bin/bwrap --args 3 -- COMMAND...
//                    bwrap's OPTIONS are written NUL-terminated on file descriptor 3; the COMMAND stays on the command line.
//                    Measured (q3, fdtest*.mjs): bwrap 0.11.1 takes only options from --args; a command inside the fd data is
//                    not run (it prints its usage and exits 1).
import { spawn } from "node:child_process";

export const BWRAP = "/usr/bin/bwrap";
let seq = 0;

/** Starts a box. `args` = bwrap options followed by the command; `cmdCount` = how many trailing elements are the command. */
export function startBox(args, { launch = "direct", unit, props = {}, stdio = ["ignore", "pipe", "pipe"], cmdCount } = {}) {
  if (launch === "direct") return spawn(BWRAP, args, { env: {}, stdio });
  if (!cmdCount) throw new Error("startBox scope: cmdCount is required");
  const opts = args.slice(0, args.length - cmdCount), cmd = args.slice(args.length - cmdCount);
  const u = unit ?? `m2bC-${process.pid}-${++seq}`;
  const p = Object.entries(props).flatMap(([k, v]) => ["-p", `${k}=${v}`]);
  const child = spawn("/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect", "--expand-environment=no", "--unit", u, ...p, "--", "/usr/bin/env", "-i", BWRAP, "--args", "3", "--", ...cmd],
    { env: { XDG_RUNTIME_DIR: `/run/user/${process.getuid()}` }, stdio: [...stdio, "pipe"] });
  child.unitName = `${u}.scope`;
  child.stdio[3].on("error", () => {});
  child.stdio[3].end(Buffer.concat(opts.map((a) => Buffer.from(`${a}\0`))));
  return child;
}
