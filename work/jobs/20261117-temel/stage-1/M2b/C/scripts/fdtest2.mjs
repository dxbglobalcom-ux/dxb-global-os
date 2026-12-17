import { spawn } from "node:child_process";
const opts = ["--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib64", "/lib64", "--symlink", "usr/lib", "/lib", "--proc", "/proc", "--clearenv", "--setenv", "MARK", "setenv-value"];
const buf = Buffer.concat(opts.map((a) => Buffer.from(a + "\0")));
const cmd = ["/bin/sh", "-c", "echo ARGS-ARRIVED MARK=$MARK fds=$(ls /proc/self/fd | tr '\\n' ' ')"];
for (const [name, argv0, argv] of [["env -i bwrap --args 3 CMD", "/usr/bin/env", ["-i", "/usr/bin/bwrap", "--args", "3", ...cmd]],
  ["systemd-run scope ... --args 3 CMD", "/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect", "--", "/usr/bin/env", "-i", "/usr/bin/bwrap", "--args", "3", ...cmd]],
  ["same, with -- before CMD", "/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect", "--", "/usr/bin/env", "-i", "/usr/bin/bwrap", "--args", "3", "--", ...cmd]]]) {
  await new Promise((ok) => {
    const c = spawn(argv0, argv, { env: { XDG_RUNTIME_DIR: "/run/user/1000" }, stdio: ["ignore", "pipe", "pipe", "pipe"] });
    c.stdio[3].end(buf);
    let o = ""; c.stdout.on("data", (b) => (o += b)); c.stderr.on("data", (b) => (o += b));
    c.on("close", (code) => { console.log(`${name}: exit=${code} :: ${o.split("\n")[0]}`); ok(); });
  });
}
