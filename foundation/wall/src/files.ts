// Runs as a standalone program in the hand. Its only non-Node import is erased.
import { isUtf8 } from "node:buffer";
import { randomUUID } from "node:crypto";
import { accessSync, closeSync, constants, fchmodSync, fstatSync, lstatSync, mkdirSync, openSync,
  readlinkSync, readSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Edit, Failure, Order, Read, Write } from "./contract.ts";

const root = process.cwd();
const limit = 1_000_000;
function fail(why: Failure["why"]): never { throw { ok: false, why }; }

// Resolve each link before interpreting the next '..'. Missing link targets are never created.
function target(path: string, create: boolean) {
  let here = root;
  let links = 0;
  function walk(value: string, mayCreate: boolean, directory: boolean) {
    if (value.startsWith("/")) {
      if (value !== root && !value.startsWith(root + "/")) fail("outside");
      here = root;
      value = value.slice(root.length);
    }
    const parts = value.split("/");
    for (const [i, part] of parts.entries()) {
      if (!part || part === ".") continue;
      if (part === "..") {
        if (here === root) fail("outside");
        here = dirname(here);
        continue;
      }
      const next = here + "/" + part;
      const intermediate = directory || i < parts.length - 1;
      const stat = lstatSync(next, { throwIfNoEntry: false });
      if (stat?.isSymbolicLink()) {
        if (++links > 40) fail("failed");
        const dest = readlinkSync(next, { encoding: "buffer" });
        if (!isUtf8(dest)) fail("failed");
        walk(dest.toString(), false, intermediate);
        continue;
      }
      if (!stat) {
        if (!mayCreate) fail("no_such_file");
        if (intermediate) mkdirSync(next);
      } else if (intermediate && !stat.isDirectory()) fail("not_a_file");
      here = next;
    }
  }
  walk(path, create, false);
  const stat = lstatSync(here, { throwIfNoEntry: false });
  if (stat && !stat.isFile()) fail("not_a_file");
  return { path: here, mode: stat && (stat.mode & 0o7777) };
}

function load(path: string, max: number) {
  const fd = openSync(path, constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile()) fail("not_a_file");
    if (stat.size > max) fail("too_big");
    const buffer = Buffer.allocUnsafe(stat.size);
    let used = 0;
    while (used < buffer.length) {
      const n = readSync(fd, buffer, used, buffer.length - used, null);
      if (!n) break;
      used += n;
    }
    return buffer.subarray(0, used);
  } finally { closeSync(fd); }
}

function replace(path: string, mode: number | undefined, text: string) {
  if (mode !== undefined) accessSync(path, constants.W_OK);
  const temp = dirname(path) + "/." + randomUUID();
  const fd = openSync(temp, "wx", 0o600);
  try {
    try {
      writeFileSync(fd, text);
      fchmodSync(fd, mode ?? 0o644);
    } finally { closeSync(fd); }
    renameSync(temp, path);
  } catch (e) {
    unlinkSync(temp);
    throw e;
  }
}

function image(data: Buffer) {
  const magic = data.toString("hex", 0, 12);
  if (magic.startsWith("89504e470d0a1a0a")) return "image/png";
  if (magic.startsWith("ffd8ff")) return "image/jpeg";
  if (/^474946383[79]61/.test(magic)) return "image/gif";
  if (/^52494646.{8}57454250/.test(magic)) return "image/webp";
}

function checkText(bytes: Buffer) {
  if (!isUtf8(bytes) || bytes.includes(0)) fail("binary");
}

function page(bytes: Buffer, from: number, requested: number): Read {
  const type = image(bytes);
  if (type) {
    if (bytes.length > 3_500_000) fail("too_big");
    return { ok: true, kind: "image", type, data: bytes.toString("base64") };
  }
  checkText(bytes);
  let total = 0, lines = 0, first = 0, end = 0;
  let cut = false;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] !== 10 && i !== bytes.length - 1) continue;
    total++;
    if (total < from) first = end = i + 1;
    else if (lines < requested && i + 1 - first <= 30000) {
      lines++;
      end = i + 1;
    } else if (!lines) {
      lines = 1;
      cut = true;
      end = first + 30000;
      while ((bytes[end] & 192) === 128) end--;
    }
  }
  const more = from + lines <= total ? from + lines : null;
  return { ok: true, kind: "text", text: bytes.toString("utf8", first, end), from, lines, total, more, cut };
}

function run(order: Order): Read | Write | Edit {
  const { path, mode } = target(order.path, order.op === "write");
  if (order.op === "read") return page(load(path, 20_000_000), order.from, order.lines);
  if (order.op === "write") {
    const bytes = Buffer.byteLength(order.text);
    if (bytes > limit) fail("too_big");
    replace(path, mode, order.text);
    return { ok: true, bytes };
  }
  const data = load(path, limit);
  checkText(data);
  const { old, replacement, all } = order;
  if (old === replacement) fail("same");
  const parts = data.toString().split(old);
  const changed = parts.length - 1;
  if (!changed) fail("not_found");
  if (changed > 1 && !all) fail("many");
  if (data.length + changed * (Buffer.byteLength(replacement) - Buffer.byteLength(old)) > limit) fail("too_big");
  replace(path, mode, parts.join(replacement));
  return { ok: true, changed };
}

function answer(order: Order) {
  try { return run(order); }
  catch (error) {
    if ((error as Failure)?.ok === false) return error;
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "EACCES" || code === "EPERM" || code === "EROFS") return { ok: false, why: "not_allowed" };
    return { ok: false, why: code === "ENOENT" ? "no_such_file" : "failed" };
  }
}

writeFileSync(1, "R");
// A short order is inert even if the runner disappears between two writes.
const input = Buffer.allocUnsafe(12_030_000);
let used = 0;
while (used < input.length) {
  const size = readSync(0, input, used, input.length - used, null);
  if (!size) process.exit(75);
  used += size;
  if (input[used - 1] === 0) break;
}
if (input[used - 1] !== 0) process.exit(75);
writeFileSync(1, JSON.stringify(answer(JSON.parse(input.toString("utf8", 0, used - 1)))));
