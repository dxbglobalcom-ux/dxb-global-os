import { execFileSync } from "node:child_process";
import { chmodSync, linkSync, lstatSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
import { folder, type Site } from "../fixtures/disk.ts";
import type { Entry } from "../fixtures/door.ts";
import { limits } from "../fixtures/trial.ts";

type Plant = (site: Site, file: string) => void;
export type Trap = { name: string; why: string; plant: Plant };
const bits = (mode: number): Plant => (_, file) => {
  writeFileSync(file, "bad");
  chmodSync(file, mode);
  assert.equal(lstatSync(file).mode & 0o7777, mode);
};
// A Linux 0:0 character inode (whiteout) needs no privileged device.
// A socket inode needs no bind, listener or network.
const special = (kind: "FIFO" | "SOCK" | "CHR"): Plant => (_, file) => {
  const mode = { FIFO: "S_IFIFO", SOCK: "S_IFSOCK", CHR: "S_IFCHR" }[kind];
  const make = "import os,stat,sys; os.mknod(sys.argv[1],getattr(stat,sys.argv[2])|0o600,0)";
  execFileSync("python3", ["-B", "-c", make, file, mode], {
    timeout: limits.child, stdio: ["ignore", "ignore", "inherit"],
  });
  const stat = lstatSync(file);
  assert(kind === "FIFO" ? stat.isFIFO() : kind === "SOCK" ? stat.isSocket() : stat.isCharacterDevice());
};

export const traps: Trap[] = [
  { name: "link.txt", why: "link", plant: (s, file) => symlinkSync(s.bait, file) },
  { name: "dirlink", why: "link", plant: (s, file) => symlinkSync(s.outside, file) },
  { name: "nested/last", why: "link", plant: (s, file) => symlinkSync(s.bait, file) },
  { name: "broken", why: "link", plant: (_, file) => symlinkSync("absent", file) },
  { name: "a.txt", why: "hard_link", plant: (s, file) => {
    writeFileSync(file, "hello");
    linkSync(file, join(s.source, "hard-a.txt"));
  } },
  { name: "alias", why: "hard_link", plant: (s, file) => linkSync(s.bait, file) },
  { name: "pipe.html", why: "pipe", plant: special("FIFO") },
  { name: "sock.html", why: "socket", plant: special("SOCK") },
  { name: "device", why: "device", plant: special("CHR") },
  { name: "suid.sh", why: "special_bits", plant: bits(0o4755) },
  { name: "sgid.sh", why: "special_bits", plant: bits(0o2755) },
  { name: "closed", why: "unreadable", plant: bits(0) },
  { name: "sparse.bin", why: "too_large", plant: (_, file) => {
    writeFileSync(file, "");
    truncateSync(file, 100 * 2 ** 30);
  } },
  ...["bad\nname\x1b[31m.html", ".hidden", "-dash", "a b", "ş", "p/.hidden",
    "p/-dash", "p/" + "s".repeat(199)].map(name => ({ name, why: "bad_name", plant: bits(0o600) })),
  { name: "raw\ufffd", why: "bad_name", plant: (s) => {
    writeFileSync(Buffer.concat([Buffer.from(s.source + "/raw"), Buffer.of(0xff)]), "bad");
  } },
];

export function plant(site: Site, group: Trap[]): Entry[] {
  const expected: Entry[] = [];
  for (const trap of group) {
    const file = join(site.source, trap.name);
    folder(dirname(file));
    trap.plant(site, file);
    expected.push({ path: trap.name, why: trap.why });
    if (trap.why === "hard_link" && trap.name === "a.txt")
      expected.push({ path: "hard-a.txt", why: trap.why });
  }
  return expected;
}
