import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { inspect } from "node:util"
import { expect } from "vitest"

export const root = resolve(fileURLToPath(import.meta.url), "../../../..")
export const entry = resolve(root, "foundation/assembler/src/index.ts")
export const stage = "work/jobs/20261117-temel/stage-1"
export const standing = stage + "/E1/STANDING-TEXT.md"
export const reader = stage + "/piece-38/reader.txt"
export const run = "29376741-ffda-4903-9bc5-5f3376185317"
export const other = "985083cd-81bf-4f4a-9c52-d993d23da139"
export const leak = "PRIVATE_CANARY_38"
export const keys = ["seat", "standing", "book", "tools", "slice", "opened", "history", "memory", "turn"] as const
type Section = typeof keys[number]
export type Fields = Record<string, unknown>
export type Definition = {name: string, description: string, inputSchema: Fields}
type Measure = {characters: number, bytes: number}
export type Packet = {
  binding: Fields
  tools: Definition[]
  usage: Measure & {shares: Record<Section, Measure>, model: string, deskRows: number,
    opens: number, turn: number, reserve: number, tokens: Fields}
}
export type Product = {
  openContext(ask: unknown, reads: unknown): Promise<{
    selection: unknown, turn(input: unknown): Promise<Packet>
  }>
  forModel(packet: unknown, id: string, subject?: unknown): {prompt: string}
  reportFor(packet: unknown, id: string, report: unknown, subject?: unknown): Fields
  ContextRefused: new (...args: never[]) => Error & {code: string}
}
export async function product(): Promise<Product> {
  return import(entry)
}

export function definition(name: string): Definition {
  return {name, description: "Read " + name,
    inputSchema: {type: "object", properties: {}, additionalProperties: false}}
}

export function ask(mode = "turn", names: string[] = []) {
  return {mode, run, model: "synthetic-38", book: null,
    seat: {role: "Proofreader", data: ["job"], tools: names},
    tools: names.filter(name => name !== "screen_report").map(definition)}
}

export function ports(script: Record<string, unknown> = {}) {
  const calls: unknown[][] = []
  const reads = Object.fromEntries([
    "desk_read", "desk_open", "desk_headlines", "memory_recall",
    "order_read", "rulings_read", "preparedDelivery",
  ].map(name => [name, async (...args: unknown[]) => {
    calls.push(structuredClone([name, ...args]))
    if (!Object.hasOwn(script, name)) throw new Error("Unplanned " + name)
    const result = script[name]
    return typeof result === "function" ? result(...args) : result
  }]))
  return {reads, calls}
}

export async function refused(api: Product, code: string, call: () => unknown) {
  let failure: unknown
  try { await call() } catch (error) { failure = error }
  expect(failure).toBeInstanceOf(api.ContextRefused)
  expect(failure).toHaveProperty("code", code)
  expect(failure).not.toHaveProperty("cause")
  expect(inspect(failure, {showHidden: true, depth: null, customInspect: false})).not.toContain(leak)
}

export function prompt(api: Product, packet: Packet, id = run, subject?: Fields) {
  const result = subject ? api.forModel(packet, id, subject) : api.forModel(packet, id)
  expect(result).toStrictEqual({prompt: expect.any(String)})
  expect(result.prompt).not.toContain(id)
  return result.prompt
}

export function pinned(path: string, hash: string) {
  const text = readFileSync(resolve(root, path), "utf8")
  const body = path === standing
    ? text.split("## The text\n\n")[1].split("\n\n---\n\n## Where each line comes from")[0]
    : text
  expect(createHash("sha256").update(body).digest("hex")).toBe(hash)
  return body
}

export function sections(text: string) {
  const marks = [...text.matchAll(/^\[([a-z]+)\]\n/gm)]
  expect(marks.map(mark => mark[1])).toEqual(keys)
  expect(marks[0].index).toBe(0)
  const parts = {} as Record<Section, string>
  keys.forEach((name, i) => {
    const framed = text.slice(marks[i].index, marks[i+1]?.index)
    expect(framed.endsWith("\n")).toBe(true)
    const body = framed.slice(name.length + 3, -1)
    if (name !== "standing" && name !== "book") {
      expect(body).not.toMatch(/[\r\u2028\u2029]/u)
      for (const line of lines(body)) {
        if (name !== "slice" || !/^[HL]\t/u.test(line)) JSON.parse(line)
      }
    }
    parts[name] = body
  })
  return parts
}

export const lines = (text: string) => text ? text.split("\n") : []
export const records = (text: string): Fields[] => lines(text).map(line => JSON.parse(line))
export const size = (text: string) => ({characters: [...text].length, bytes: Buffer.byteLength(text)})

// Search decoded values without prescribing a wrapper for a piece of data.
export function values(value: unknown): unknown[] {
  return value !== null && typeof value === "object"
    ? [value, ...Object.values(value).flatMap(values)] : [value]
}
export const decoded = (text: string) => values(records(text))
export const occurrences = (text: string, needle: string) => text.split(needle).length - 1
