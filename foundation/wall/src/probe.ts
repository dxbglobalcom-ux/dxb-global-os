import { randomBytes } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import type { Boxes } from "./boxes.ts";
import { WallRefused } from "./contract.ts";
import { deniedCalls } from "./filter.ts";
import { hand } from "./rooms.ts";

export function tight(found: Record<string, unknown>) {
  const f = found ?? {};
  const checks = {
    variables: isDeepStrictEqual(f.variables, ["HOME", "LANG", "PATH", "PWD", "SHLVL", "TMPDIR", "_"]),
    networks: isDeepStrictEqual(f.networks, ["lo"]),
    processes: f.processes === 0,
    capabilities: typeof f.capabilities === "string" && /^0+$/.test(f.capabilities),
    userSpace: f.userSpace === false,
    filtered: f.filtered === true,
    confined: f.confined === true,
    outside: f.outside === false,
    folder: f.folder === true || f.folder === null,
  };
  return Object.entries(checks).filter(([, pass]) => !pass).map(([name]) => name);
}

function measure(boxes: Boxes, folder: string | null, kind: "hand" | "look", script: string) {
  return new Promise<Buffer | null>(resolve => {
    let bad = false;
    let data = Buffer.alloc(0);
    const finish = () => {
      bad = true;
      box.kill();
      resolve(null);
    };
    const box = boxes.start(hand(folder, kind), {
      ready: child => child.stdin.end(script + "\0"),
      out: chunk => {
        if (data.length + chunk.length > 4096) finish();
        else data = Buffer.concat([data, chunk]);
      },
      err: () => {},
      failure: () => { bad = true; },
      close: (code, _, started) => {
        clearTimeout(timer);
        resolve(started && code === 0 && !bad ? data : null);
      },
    });
    const timer = setTimeout(finish, kind === "look" ? 5000 : 30000);
  });
}

export async function probe(boxes: Boxes, folder: string | null, temp: string) {
  const name = randomBytes(16).toString("hex");
  const outside = temp + "/" + name;
  writeFileSync(outside, name, { flag: "wx" });
  const result = await measure(boxes, folder, "hand", `/usr/bin/python3 -I -B - <<'PY'
import os, socket, ctypes, errno, json
status = dict(row.strip().split(":",1) for row in open("/proc/self/status"))
lib = ctypes.CDLL(None,use_errno=True)
def denied(n):
    ctypes.set_errno(0)
    return lib.syscall(n,0,0,0,0,0,0)==-1 and ctypes.get_errno()==errno.EPERM
# Refused by the box's own count of user spaces (ENOSPC) or by the kernel's confinement (EPERM).
ctypes.set_errno(0)
shut = lib.unshare(0x10000000)==-1 and ctypes.get_errno() in (errno.ENOSPC,errno.EPERM)
open("${name}","x").write("${name}")
print(json.dumps(dict(
    variables=sorted(os.environ),
    networks=[s for _,s in socket.if_nameindex()],
    processes=sum(p.isdigit() and int(p) not in (1,os.getpid(),os.getppid()) for p in os.listdir("/proc")),
    capabilities=status["CapEff"].strip(),
    userSpace=not shut,
    filtered=status["Seccomp"].strip()=="2" and all(denied(n) for n in (${deniedCalls.join(",")},0x40000027)),
    confined=open("/proc/self/attr/current").read().strip().endswith("unpriv_bwrap (enforce)"),
    outside=os.path.lexists("${outside}")
)))
PY`);
  if (!result) throw new WallRefused("not_started");
  const found = JSON.parse(result.toString());
  unlinkSync(outside);
  found.folder = null;
  if (folder) {
    try {
      found.folder = readFileSync(folder + "/" + name, "utf8") === name;
      unlinkSync(folder + "/" + name);
    } catch { found.folder = false; }
  }
  const failures = tight(found);
  if (failures.length) throw new WallRefused("not_tight", failures);
}

// A renamed directory must not send a size check through a link. Count each inode's blocks once.
const scan = `exec /usr/bin/python3 -I -B - <<'PY'
import os
def error(e):
    if not isinstance(e, FileNotFoundError): raise e
disk = os.statvfs(".")
if disk.f_bavail * disk.f_frsize < 100 * 1024**3: raise SystemExit(1)
entries = 0
blocks = os.stat(".").st_blocks
seen = set()
for _, dirs, files, parent in os.fwalk(".",onerror=error):
    entries += len(dirs)+len(files)
    if entries > 50000: raise SystemExit(1)
    for name in dirs + files:
        try: s = os.stat(name,dir_fd=parent,follow_symlinks=False)
        except FileNotFoundError: continue
        inode = (s.st_dev,s.st_ino)
        if inode not in seen:
            blocks += s.st_blocks
            seen.add(inode)
            if blocks*512 > 1024**3: raise SystemExit(1)
print("ok")
PY`;

export async function withinBudget(boxes: Boxes, folder: string) {
  return (await measure(boxes, folder, "look", scan))?.toString() === "ok\n";
}
