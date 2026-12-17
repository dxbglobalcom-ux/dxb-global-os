// The shell box (M2b-B, question 3): one bwrap per call, started by the runner, beside the session's box — never in it.
// It holds the part's work folder (writable, at the same path as on the host), /usr and /etc read-only, its own /proc,
// /dev, /tmp, an empty home; no network, its own pid/ipc/uts/user/cgroup spaces; it dies with the runner.
// bwrap is started with an empty environment (M2: bwrap's own pid 1 otherwise carries the launcher's whole environment).
import { spawn } from "node:child_process";

export const BWRAP = "/usr/bin/bwrap";

/** The bwrap arguments of one shell box over `work`, running `argv`. `extra` adds binds (used by the probes only). */
export function shellBoxArgs(work, argv, { extra = [], etc = "whole", env = {} } = {}) {
  const etcArgs =
    etc === "whole"
      ? ["--ro-bind", "/etc", "/etc"]
      : // the least /etc a shell needs here: the loader cache, users, alternatives (awk, editor...), ssl for tools that read it
        ["--ro-bind", "/etc/ld.so.cache", "/etc/ld.so.cache", "--ro-bind", "/etc/passwd", "/etc/passwd", "--ro-bind", "/etc/group", "/etc/group",
         "--ro-bind", "/etc/alternatives", "/etc/alternatives", "--ro-bind", "/etc/nsswitch.conf", "/etc/nsswitch.conf"];
  const envArgs = Object.entries({ PATH: "/usr/bin:/bin", HOME: "/home/seat", LANG: "C.UTF-8", TMPDIR: "/tmp", ...env }).flatMap(([k, v]) => ["--setenv", k, v]);
  return [
    "--unshare-all", "--die-with-parent", "--new-session",
    "--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--symlink", "usr/lib", "/lib", "--symlink", "usr/lib64", "/lib64", "--symlink", "usr/sbin", "/sbin",
    ...etcArgs,
    "--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp", "--tmpfs", "/home", "--dir", "/home/seat",
    "--bind", work, work, "--chdir", work,
    ...extra,
    "--clearenv", ...envArgs,
    ...argv,
  ];
}

/**
 * Runs `command` with bash in a fresh shell box. Output is read as it comes and kept up to `keepBytes` per stream;
 * past `killAfterBytes` in total the box is killed. `timeoutMs` kills the box (SIGKILL to bwrap; its pid space goes with it).
 * `stdin` given: written then closed; absent: the call's stdin is /dev/null.
 */
export function runInBox({ work, command, argv, stdin, timeoutMs = 120_000, keepBytes = 30_000, killAfterBytes = 8_000_000, extra, etc, env }) {
  const started = process.hrtime.bigint();
  const args = shellBoxArgs(work, argv ?? ["/bin/bash", "-c", command], { extra, etc, env });
  const child = spawn(BWRAP, args, { env: {}, stdio: [stdin === undefined ? "ignore" : "pipe", "pipe", "pipe"] });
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
    pid: child.pid,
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
