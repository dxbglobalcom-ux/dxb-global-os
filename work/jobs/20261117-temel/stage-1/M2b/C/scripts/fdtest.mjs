import { spawn } from "node:child_process";
import { openSync, writeFileSync, unlinkSync } from "node:fs";
const args = ["--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib64", "/lib64", "--symlink", "usr/lib", "/lib", "--proc", "/proc", "--", "/bin/sh", "-c", "echo ARGS-ARRIVED; ls /proc/self/fd | tr '\\n' ' '"];
const buf = Buffer.concat(args.map((a) => Buffer.from(a + "\0")));
const run = (name, cmd, argv, fd3) => new Promise((ok) => {
  const c = spawn(cmd, argv, { env: { XDG_RUNTIME_DIR: "/run/user/1000" }, stdio: ["ignore", "pipe", "pipe", fd3 === "pipe" ? "pipe" : fd3] });
  if (fd3 === "pipe") c.stdio[3].end(buf);
  let o = ""; c.stdout.on("data", (b) => (o += b)); c.stderr.on("data", (b) => (o += b));
  c.on("close", (code) => { console.log(`${name}: exit=${code} ${o.split("\n")[0]} ${o.includes("ARGS-ARRIVED") ? o.split("\n")[1] : ""}`); ok(); });
});
const SR = ["--user", "--scope", "--quiet", "--collect", "--", "/usr/bin/env", "-i", "/usr/bin/bwrap", "--args", "3"];
await run("pipe, env -i bwrap (no systemd-run)", "/usr/bin/env", ["-i", "/usr/bin/bwrap", "--args", "3"], "pipe");
await run("pipe, systemd-run scope", "/usr/bin/systemd-run", SR, "pipe");
const f = "/tmp/m2b-C.GkpI/args.bin"; writeFileSync(f, buf, { mode: 0o600 }); const fd = openSync(f, "r"); unlinkSync(f);
await run("file fd (unlinked), systemd-run scope", "/usr/bin/systemd-run", SR, fd);
