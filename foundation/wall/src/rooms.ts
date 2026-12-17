import { chmodSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Ask } from "./contract.ts";

export const common = { HOME: "/home/seat", PATH: "/usr/bin:/bin", LANG: "C.UTF-8" };

export type Room = {
  kind: "head" | "hand" | "look";
  program: string[];
  mounts: string[];
  env: Record<string, string>;
};

export function settings(room: Room) {
  const options = [
    "--unshare-user", "--disable-userns", "--unshare-pid", "--unshare-net", "--unshare-ipc",
    "--unshare-uts", "--unshare-cgroup", "--die-with-parent", "--new-session", "--hostname", "seat",
    "--ro-bind", "/usr", "/usr", "--tmpfs", "/usr/local",
    ...["bin", "lib", "lib64", "sbin"].flatMap(name => ["--symlink", "usr/" + name, "/" + name]),
    "--proc", "/proc", "--dev", "/dev", "--size", String(512 * 1024 ** 2), "--tmpfs", "/tmp",
    "--dir", "/home/seat",
    ...["passwd", "group"].flatMap(name => ["--ro-bind", join(import.meta.dirname, name), "/etc/" + name]),
    ...["nsswitch.conf", "ld.so.cache", "alternatives"].flatMap(name => ["--ro-bind", "/etc/" + name, "/etc/" + name]),
    ...room.mounts, "--chdir", "/work", "--clearenv",
    ...Object.entries(room.env).flatMap(([k, v]) => ["--setenv", k, v]),
    "--seccomp", "4",
  ];
  return Buffer.from(options.join("\0") + "\0");
}

export function hand(folder: string | null, kind: "hand" | "look", file = false): Room {
  if (folder) {
    const mode = statSync(folder).mode & 0o7777;
    if ((mode & 0o700) !== 0o700) chmodSync(folder, mode | 0o700);
  }
  const mounts = folder ? ["--bind", folder, "/work"] : ["--dir", "/work"];
  if (file) mounts.push("--ro-bind", join(import.meta.dirname, "files.ts"), "/seat/files.ts");
  const program = file ? ["/usr/bin/node", "--disable-warning=ExperimentalWarning", "/seat/files.ts"] :
    ["/bin/bash", "-c", 'printf R; IFS= read -r -d "" order || exit 75; exec </dev/null; eval -- "$order"'];
  return { kind, mounts, env: { ...common, TMPDIR: "/tmp" }, program };
}

// Start the forwarder before accepting the login. Read exactly through the mark so the SDK keeps every byte.
const bootstrap = `
import os, subprocess, sys, time
bridge = subprocess.Popen(["/usr/bin/socat", "TCP4-LISTEN:3128,bind=127.0.0.1,reuseaddr,fork",
                           "UNIX-CONNECT:/seat/road"], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL)
deadline = time.monotonic() + 20
while bridge.poll() is None and time.monotonic() < deadline:
    with open("/proc/net/tcp") as table:
        if any(row.split()[1] == "0100007F:0C38" and row.split()[3] == "0A" for row in table):
            break
    time.sleep(0.005)
else:
    sys.exit(75)
os.write(1, b"R")
login = bytearray()
while len(login) <= 4096:
    ch = os.read(0, 1)
    if not ch: sys.exit(75)
    if ch == b"\\0": break
    login.extend(ch)
else:
    sys.exit(75)
os.environ.pop("PWD", None)  # the box's own program sets it with the folder
if login: os.environ["CLAUDE_CODE_OAUTH_TOKEN"] = login.decode("ascii")
os.execv("/seat/runtime", ["/seat/runtime", *sys.argv[1:]])
`;

export function head(ask: Ask & { runtime: string }, road: string, args: string[], env: Room["env"]): Room {
  const mounts = ["--dir", "/work", "--ro-bind", ask.runtime, "/seat/runtime", "--tmpfs", "/seat/cfg",
    "--ro-bind", road, "/seat/road"];
  if ("file" in ask.login) mounts.push("--ro-bind", ask.login.file, "/seat/cfg/.credentials.json");
  return { kind: "head", mounts, program: ["/usr/bin/python3", "-I", "-B", "-c", bootstrap, ...args], env };
}
