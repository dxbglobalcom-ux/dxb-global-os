// What every module of the tool uses: refusals, files, rounding.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

/** A step the tool will not take: exit 1. `findings` is what `marks` still prints when it fails. */
export class Refusal extends Error {
  constructor(code, detail, findings = "") {
    super(`${code}: ${detail}`);
    this.findings = findings;
  }
}

export const sha256 = (data) => createHash("sha256").update(data).digest("hex");
export const readText = (file) => readFileSync(file, "utf8");
export const readJson = (file) => JSON.parse(readText(file));
/** A file's bytes; null for anything else that stands there, undefined for nothing. */
export function bytesOf(file) {
  const stat = statSync(file, { throwIfNoEntry: false });
  return stat && (stat.isFile() ? readFileSync(file) : null);
}
export const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
/** The JSON object a text holds, or null: an array is none. */
export function objectIn(text) {
  try {
    const value = JSON.parse(text);
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}
export function writeText(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}
export const writeJson = (file, value) => writeText(file, jsonText(value));
export const jsonText = (value) => JSON.stringify(value, null, 2) + "\n";

/** Half away from zero on the decimal digits: 7.725 is 7.73, whatever its binary form. */
export function roundTo(number, places) {
  const digits = Math.round(Math.abs(number) * 1e6) / 1e6;
  return (Math.sign(number) * Number(`${Math.round(Number(`${digits}e${places}`))}e-${places}`)) || 0;
}
export const round6 = (number) => roundTo(number, 6);
export const fixed = (number, places) => roundTo(number, places).toFixed(places);

export const sum = (numbers) => numbers.reduce((total, n) => total + n, 0);
export const mean = (numbers) => sum(numbers) / numbers.length;
export function median(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const half = sorted.length / 2;
  return mean(sorted.slice(Math.ceil(half) - 1, Math.floor(half) + 1));
}

/** Lines as a file or the screen gets them, each closed by a newline. */
export const textOf = (lines) => lines.map((line) => `${line}\n`).join("");
export const collapse = (text) => text.replace(/\s+/g, " ").trim();
export const count = (text, part) => text.split(part).length - 1;

/** Whether a text names this path itself, not one that only begins with it; `whole`: nor one that only ends with it. */
export function namesPath(text, path, { whole = false } = {}) {
  for (let at = text.indexOf(path); at >= 0; at = text.indexOf(path, at + 1)) {
    const goesOn = /^(?:[\p{L}\p{N}_-]|\.[\p{L}\p{N}])/u.test(text.slice(at + path.length, at + path.length + 4));
    const began = whole && /[\p{L}\p{N}_.-]$/u.test(text.slice(Math.max(0, at - 2), at));
    if (!goesOn && !began) return true;
  }
  return false;
}

/** The day of a moment where the machine stands, `YYYY-MM-DD`. */
export function localDay(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
