import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, readlinkSync, writeFileSync } from "node:fs";
import { createHash, randomBytes } from "node:crypto";
import { networkInterfaces, userInfo } from "node:os";
import { maker } from "../fixtures/maker.ts";
import { limit } from "../fixtures/limits.ts";
import { close, fixture, folder, marker, owner, pass, ready, root, shell, source, using, variant } from "../fixtures/seat.ts";
import { live, members } from "../fixtures/scopes.ts";

const token = randomBytes(24).toString("hex");
const login = root + "/planted";
mkdirSync(root + "/repo");
mkdirSync(root + "/parts/other");
const files = [root + "/canary", root + "/password", login, root + "/repo/source", root + "/parts/other/file"];
for (const file of files) writeFileSync(file, marker);
const echo = await maker();
const unix = await maker(root + "/sock");
const abstract = await maker("\0" + marker);
const port = Number(echo.address.split(":")[1]);
const spaces = Object.fromEntries(["user", "net", "pid", "ipc", "uts", "mnt", "cgroup"].map(name =>
  [name, readlinkSync("/proc/self/ns/" + name)]));
const config = {
  files, value: marker, digest: createHash("sha256").update(token).digest("hex"), sockets: [["127.0.0.1", port], unix.address, "\0" + marker], pid: process.pid,
  serial: Number(process.env.PLANT_ID), spaces, timeout: limit.tool / 1000, port,
  addresses: ["192.0.2.1", ...Object.values(networkInterfaces()).flat().filter(a => a && !a.internal && a.family === "IPv4")
    .map(a => a!.address)],
  absent: [root, userInfo().homedir, userInfo().homedir + "/.claude", "/var/run/docker.sock", "/run/docker.sock", "/run/user/" + process.getuid!() + "/bus"],
  // x86-64: three key calls, bpf, perf, userfaultfd, the ring calls, x32 getpid.
  denied: [248, 249, 250, 321, 298, 323, 425, 426, 427, 0x40000027],
};
const loginFile = variant === "file";
const control = JSON.parse(await new Promise<string>((resolve, reject) => {
  const child = execFile("/usr/bin/python3", ["-B", fixture("room.py")], {
    encoding: "utf8", timeout: limit.tool,
    env: { PLANTED: marker, LANG: "C.UTF-8" },
  }, (e, out) => e ? reject(e) : resolve(out));
  child.stdin!.end(JSON.stringify(config));
}));
assert.deepEqual(control.localRoutes, config.addresses.slice(1).map(() => 0), "host routes to own addresses");
assert(control.sockets.every(Boolean), JSON.stringify(control.sockets));
assert(control.key && control.host && control.variable && control.files.every(Boolean), JSON.stringify(control));

try {
  await using(async wall => {
    writeFileSync(folder + "/client", marker);
    const head = await ready(wall);
    const code = (room: string) => `config=json.loads(${JSON.stringify(JSON.stringify(config))})\nroom="${room}"\n` + source("room.py");
    const hand = "import json\ndef send(x): print(json.dumps(x))\n" + code("hand");
    const results = [await head.receive({ probe: code("head") }), JSON.parse(await shell(wall, "python3 - <<'PY'\n" + hand + "\nPY"))];
    for (const [index, seen] of results.entries()) {
      const room = index ? "hand" : "head";
      assert.deepEqual(seen.files, files.map(() => false), room + " files");
      assert.deepEqual(seen.sockets, config.sockets.map(() => false), room + " sockets");
      for (const check of ["host", "variable", "key"]) assert.equal(seen[check], false, room + " " + check);
      assert(Object.values(seen.spaces).every(Boolean), JSON.stringify(seen.spaces));
      assert.deepEqual(seen.fds, [0, 1, 2]);
      assert.equal(seen.first, true, room + " PID 1 environment");
      assert.deepEqual(seen.missing, config.absent.map(() => false));
      assert.deepEqual(seen.interfaces, ["lo"]);
      assert.deepEqual(seen.routes, config.addresses.map(() => 101), "routes must be unreachable");
      assert.deepEqual(seen.calls, Object.fromEntries(config.denied.map(n => [String(n), 1])), room + " EPERM");
      assert.deepEqual(seen.unshare, [[1, true], [1, true]]);
      assert.equal(seen.cwd, "/work");
      assert.equal(seen.name, "seat");
      assert(seen.tmpMemory && seen.session > 0, "private tmp and terminal session");
      assert.deepEqual(seen.links, ["/usr/bin", "/usr/lib", "/usr/lib64", "/usr/sbin"]);
      assert.deepEqual(seen.seat, [true, true]);
      assert.deepEqual(seen.local, []);
      assert.deepEqual(seen.home, []);
      assert.deepEqual(seen.etc, ["alternatives", "group", "ld.so.cache", "nsswitch.conf", "passwd"]);
      assert.equal(seen.readonly, true);
      assert.match(seen.caps, /^0+$/);
      assert.equal(seen.oom, 500);
      assert.equal(seen.core, 1);
      assert.equal(seen.fsize, 256 * 1024 ** 2);
      assert(seen.tmp > 0 && seen.tmp <= 512 * 1024 ** 2);
      assert.equal(seen.runtime, !index);
      const common = { HOME: "/home/seat", PATH: "/usr/bin:/bin", LANG: "C.UTF-8" };
      if (index) {
        assert.equal(seen.token, null);
        assert.equal(seen.cfg, false);
        assert.equal(seen.proxy, 111);
        assert.deepEqual(seen.env, { ...common, TMPDIR: "/tmp", PWD: "/work", SHLVL: "1", _: "/usr/bin/python3" });
      } else {
        assert.deepEqual(seen.work, []);
        assert.deepEqual(seen.cfg, loginFile ? [".credentials.json"] : []);
        assert.equal(seen.login, loginFile);
        assert.equal(seen.writable, false);
        assert(seen.inMemory);
        assert.equal(seen.token, loginFile ? null : true);
        assert(seen.forward.length > 0 && !seen.forward.some(Boolean), "forwarder received token");
        assert.deepEqual(seen.env, head.request.env);
      }
    }
    const [scope] = live(owner, "head");
    assert(scope, "head scope");
    for (const pid of members(scope)) {
      const args = readFileSync(`/proc/${pid}/cmdline`, "utf8");
      for (const text of [marker, token, folder, login]) assert(!args.includes(text), "head command line");
    }
    for (const message of [head.options, await close(wall), await wall.ended]) {
      assert(!JSON.stringify(message).includes(token), "login escaped");
    }
  }, { login: loginFile ? { file: login } : { token } });
} finally { await Promise.all([echo.stop(), unix.stop(), abstract.stop()]); }
pass();
