import { createHash } from "node:crypto";
import { Fault } from "./faults.ts";

export type Content = { hash: string; size: number };
export type Row = Content & { path: string };
export type Version = { files: string; hash: string };

export const maxFiles = 2_000;
export const maxBytes = 2 ** 31;
const header = "artifact 1\n";

export function validPath(path: string) {
  return typeof path === "string" && path.length <= 200 &&
    path.split("/").every(piece => /^[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(piece));
}

function digest(text: string) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

// The alphabet is ASCII. Code unit order is exactly UTF-8 byte order.
function compare(a: Row, b: Row) {
  return a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
}

export function version(rows: Row[]): Version {
  const files = header + rows.sort(compare).map(row => `${row.hash} ${row.size} ${row.path}\n`).join("");
  return { files, hash: digest(files) };
}

export function parse(files: string, hash: string): Row[] {
  if (typeof files !== "string" || files.length > 600_000 || Buffer.byteLength(files) > 600_000 ||
      !files.startsWith(header) || !files.endsWith("\n") || digest(files) !== hash) {
    throw new Fault("bad_list");
  }
  const lines = files.slice(header.length, -1).split("\n", maxFiles + 1);
  if (lines.length > maxFiles) throw new Fault("bad_list");

  const rows: Row[] = [];
  const paths = new Set<string>();
  let total = 0;
  for (const line of lines) {
    const parts = /^([a-f0-9]{64}) (0|[1-9][0-9]{0,9}) (.+)$/.exec(line);
    if (!parts || !validPath(parts[3])) throw new Fault("bad_list");
    const row = { hash: parts[1], size: Number(parts[2]), path: parts[3] };
    total += row.size;
    if (total > maxBytes || (rows.length && compare(rows[rows.length - 1], row) >= 0)) {
      throw new Fault("bad_list");
    }
    // A prefix sorts before its children, but may be many rows away.
    for (let i = row.path.indexOf("/"); i >= 0; i = row.path.indexOf("/", i + 1)) {
      if (paths.has(row.path.slice(0, i))) throw new Fault("bad_list");
    }
    paths.add(row.path);
    rows.push(row);
  }
  return rows;
}
