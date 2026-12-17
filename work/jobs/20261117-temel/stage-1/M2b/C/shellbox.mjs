// The shell box (copied from M2b-B, extended by M2b-C): one bwrap per call, started by the runner, beside the session's box.
// Added in C: layout "fixed" (work folder at /work, home /home/seat, host name seat, our passwd/group, least /etc),
// unshare "explicit" (each namespace named, none optional), launch "scope" (launch.mjs: systemd-run scope + env -i + --args 3).
import { startBox } from "./launch.mjs";

const SEAT_ETC = "/tmp/m2b-C.GkpI/etc-seat";
const EXPLICIT = ["--unshare-user", "--unshare-ipc", "--unshare-pid", "--unshare-net", "--unshare-uts", "--unshare-cgroup"];

/** The bwrap arguments of one shell box over `work`, running `argv`. `extra` adds binds (used by the probes only). */
export function shellBoxArgs(work, argv, { extra = [], etc = "whole", env = {}, layout = "b", unshare = "all" } = {}) {
  const fixed = layout === "fixed";
  const at = fixed ? "/work" : work;
  const etcArgs =
    etc === "whole" && !fixed
      ? ["--ro-bind", "/etc", "/etc"]
      : ["--ro-bind", "/etc/ld.so.cache", "/etc/ld.so.cache", "--ro-bind", "/etc/alternatives", "/etc/alternatives", "--ro-bind", "/etc/nsswitch.conf", "/etc/nsswitch.conf",
         ...(fixed ? ["--ro-bind", `${SEAT_ETC}/passwd`, "/etc/passwd", "--ro-bind", `${SEAT_ETC}/group`, "/etc/group"]
                   : ["--ro-bind", "/etc/passwd", "/etc/passwd", "--ro-bind", "/etc/group", "/etc/group"])];
  const envArgs = Object.entries({ PATH: "/usr/bin:/bin", HOME: "/home/seat", LANG: "C.UTF-8", TMPDIR: "/tmp", ...env }).flatMap(([k, v]) => ["--setenv", k, v]);
  return [
    ...(unshare === "explicit" ? EXPLICIT : ["--unshare-all"]), ...(fixed ? ["--hostname", "seat"] : []), "--die-with-parent", "--new-session",
    "--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64", "--symlink", "usr/sbin", "/sbin",
    ...etcArgs,
    "--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp", "--tmpfs", "/home", "--dir", "/home/seat",
    "--bind", work, at, "--chdir", at,
    ...extra,
    "--clearenv", ...envArgs,
    ...argv,
  ];
}

/**
 * Runs `command` with bash in a fresh shell box. Output kept up to `keepBytes` per stream; past `killAfterBytes` the box is
 * killed. `timeoutMs` kills the box (SIGKILL to the launched process; bwrap's pid space goes with it).
 */
export function runInBox({ work, command, argv, stdin, timeoutMs = 120_000, keepBytes = 30_000, killAfterBytes = 8_000_000, extra, etc, env, layout, unshare, launch, props, unit }) {
  const started = process.hrtime.bigint();
  const cmd = argv ?? ["/bin/bash", "-c", command];
  const args = shellBoxArgs(work, cmd, { extra, etc, env, layout, unshare });
  const child = startBox(args, { launch, props, unit, cmdCount: cmd.length, stdio: [stdin === undefined ? "ignore" : "pipe", "pipe", "pipe"] });
  const kept = { stdout: [], stderr: [] };
  const size = { stdout: 0, stderr: 0 };
  let killedBy;
  const kill = (why) => {
    if (killedBy !== undefined) return;
    killedBy = why;
    try { child.kill("SIGKILL"); } catch {}
  };
  for (const name of ["stdout", "stderr"]) {
    child[name].on("data", (chunk) => {
      const room = keepBytes - kept[name].reduce((n, b) => n + b.length, 0);
      if (room > 0) kept[name].push(chunk.subarray(0, room));
      size[name] += chunk.length;
      if (size.stdout + size.stderr > killAfterBytes) kill("output-cap");
    });
  }
  if (stdin !== undefined) child.stdin.end(stdin);
  const timer = setTimeout(() => kill("timeout"), timeoutMs);
  return {
    pid: child.pid, child, unit: child.unitName,
    done: new Promise((resolve) => {
      child.on("close", (code, signal) => {
        clearTimeout(timer);
        resolve({
          code, signal, killedBy,
          ms: Number(process.hrtime.bigint() - started) / 1e6,
          stdout: Buffer.concat(kept.stdout).toString(), stderr: Buffer.concat(kept.stderr).toString(),
          bytes: { ...size }, truncated: size.stdout > keepBytes || size.stderr > keepBytes,
        });
      });
    }),
  };
}

/** The text a tool call hands back to the model: exit, what was kept, and what was cut. */
export function asToolText(r) {
  const cut = r.truncated ? `\n[output cut: ${r.bytes.stdout} bytes stdout, ${r.bytes.stderr} bytes stderr; first ${30_000} bytes of each kept]` : "";
  const why = r.killedBy ? `\n[the box was killed: ${r.killedBy}]` : "";
  return `exit=${r.code ?? r.signal}\n${r.stdout}${r.stderr ? `\n[stderr]\n${r.stderr}` : ""}${cut}${why}`;
}
