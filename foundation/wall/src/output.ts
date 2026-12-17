import { isUtf8 } from "node:buffer";
import { fields, integer, text, type Order, type Read, type Write, type Edit } from "./contract.ts";

function decode(b: Buffer) { return b.toString("utf8").replaceAll("\0", ""); }

// Keep up to three guard bytes to distinguish a split letter from malformed output.
function boundary(b: Buffer, at: number, last: boolean) {
  for (let i = Math.max(0, at - 3); i < at; i++) {
    const n = b[i] >= 240 ? 4 : b[i] >= 224 ? 3 : b[i] >= 192 ? 2 : 1;
    if (i + n > at && i + n <= b.length && isUtf8(b.subarray(i, i + n))) return last ? i + n : i;
  }
  return at;
}

export function capture(left: number, right: number) {
  const first = Buffer.alloc(left + 3);
  const tail = Buffer.alloc(right + 3);
  let count = 0;
  function push(data: Buffer) {
    if (count < first.length) data.copy(first, count);
    count += data.length;
    const keep = Math.max(0, tail.length - data.length);
    if (keep) tail.copy(tail, 0, data.length);
    data.copy(tail, keep, Math.max(0, data.length - tail.length));
  }
  function value() {
    if (count <= left) return decode(first.subarray(0, count));
    if (count <= left + right) return decode(Buffer.concat([first.subarray(0, left), tail.subarray(left - count)]));
    const a = boundary(first, left, false);
    const b = boundary(tail, 3, true);
    const omitted = count - a - (tail.length - b);
    return decode(first.subarray(0, a)) + "\n[… " + omitted + " bytes left out …]\n" + decode(tail.subarray(b));
  }
  return { push, value, get bytes() { return count; } };
}

function valid(order: Order, result: Read | Write | Edit) {
  const exact = (...names: string[]) => fields(result, ["ok", ...names], true);
  if (!result || typeof result.ok !== "boolean") return false;
  if (!result.ok) {
    const reasons = ["outside", "no_such_file", "not_a_file", "not_allowed", "failed", "too_big", "shape"];
    if (order.op !== "write") reasons.push("binary");
    if (order.op === "edit") reasons.push("not_found", "many", "same");
    return exact("why") && reasons.includes(result.why);
  }
  if (order.op === "write") return exact("bytes") && "bytes" in result && result.bytes === Buffer.byteLength(order.text);
  if (order.op === "edit") return exact("changed") && "changed" in result &&
    integer(result.changed, 1, order.all ? Math.floor(1_000_000 / Buffer.byteLength(order.old)) : 1);
  if (!("kind" in result)) return false;
  if (result.kind === "image") {
    if (!exact("kind", "type", "data") || !["image/png", "image/jpeg", "image/gif", "image/webp"].includes(result.type)
      || typeof result.data !== "string" || !result.data) return false;
    const raw = Buffer.from(result.data, "base64");
    return raw.length <= 3_500_000 && raw.toString("base64") === result.data;
  }
  if (result.kind !== "text" || !exact("kind", "text", "from", "lines", "total", "more", "cut")) return false;
  const { text: body, from, lines, total, more, cut } = result;
  if (!text(body) || Buffer.byteLength(body) > 30000 || from !== order.from ||
    !integer(total, 0, 20_000_000) || !integer(lines, 0, order.lines) || typeof cut !== "boolean") return false;
  if (from > total) return !body && lines === 0 && more === null && !cut;
  if (!body || !lines || lines > total - from + 1 || more !== (from + lines <= total ? from + lines : null)) return false;
  if (cut) return lines === 1 && Buffer.byteLength(body) >= 29997 && !body.includes("\n");
  const count = body.split("\n").length - Number(body.endsWith("\n"));
  return lines === count && (more === null || body.endsWith("\n"));
}

export function reply(order: Order, data: Buffer): Read | Write | Edit {
  if (isUtf8(data)) {
    try {
      const result = JSON.parse(data.toString());
      if (valid(order, result)) return result;
    } catch { /* Treat a broken frame like a malformed answer. */ }
  }
  return { ok: false, why: "failed" };
}
