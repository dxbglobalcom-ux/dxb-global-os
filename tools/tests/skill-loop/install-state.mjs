import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync, readlinkSync, readSync } from "node:fs";

// Keep the same representation inside fault programs and in the parent test.
// I21 can still hash the mode-000 file via a descriptor opened before chmod.
export function snapshot(root, held = new Map()) {
  const tree = {};
  function visit(path) {
    const s = lstatSync(path, { bigint: true });
    const row = tree[path] = {
      kind: Number(s.mode & 0o170000n), bits: Number(s.mode & 0o7777n),
      size: String(s.size), ino: String(s.ino), time: String(s.mtimeNs)
    };
    if (s.isDirectory()) {
      for (const name of readdirSync(path)) {
        if (path === root && name === "run") continue;
        visit(path + "/" + name);
      }
    } else if (s.isSymbolicLink()) row.target = readlinkSync(path);
    else if (s.isFile()) {
      const fd = held.get(path);
      let bytes;
      if (fd !== undefined) {
        bytes = Buffer.alloc(Number(s.size));
        if (readSync(fd, bytes, 0, bytes.length, 0) !== bytes.length) throw Error(path);
      } else bytes = readFileSync(path);
      row.sha256 = createHash("sha256").update(bytes).digest("hex");
    }
  }
  visit(root);
  return tree;
}
