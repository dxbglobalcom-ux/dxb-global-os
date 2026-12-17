import { AssertionError, deepStrictEqual, throws } from "node:assert/strict"
import { test, expect, vi } from "vitest"
import { ask, decoded, definition, leak, other, pinned, ports, product, prompt,
  refused, run, sections, size, standing, values, type Fields } from "./public.ts"

const book = {id: "check-sample", version: 12, needs: ["write", "read"], short: "Sample line.\nSecond line. 🐦"}
const shortBook = () => ({...ask("turn", ["review", "describe"]), book: structuredClone(book)})

test("stable sections, canonical sets and object keys, changing jobs and clocks", async () => {
  const api = await product()
  const original = pinned(standing, "0fbba5367cb00fec5ca53f7740636cafcc5ae2a3e776ffc25d9e0f53e719012c")
  expect(size(original)).toEqual({characters: 4103, bytes: 4214})
  const request = shortBook()
  request.seat.data = ["zeta", "alpha"]
  request.tools[0].inputSchema.properties = JSON.parse(
    '{"constructor":{"type":"number"},"__proto__":{"type":"string"},"alpha":{"enum":["z","a"]}}')
  const reversed = structuredClone(request)
  reversed.run = other
  reversed.seat.tools.reverse()
  reversed.seat.data.reverse()
  reversed.book.needs.reverse()
  reversed.tools.reverse()
  reversed.tools[1].inputSchema = JSON.parse(
    '{"additionalProperties":false,"properties":{"alpha":{"enum":["z","a"]},"__proto__":{"type":"string"},"constructor":{"type":"number"}},"type":"object"}')
  const {reads, calls} = ports()
  vi.useFakeTimers({toFake: ["Date"]})
  try {
    vi.setSystemTime(new Date(10_000))
    const pending = api.openContext(request, reads)
    request.seat.role = request.tools[0].description = request.book.short = leak
    request.tools[0].inputSchema.properties = {leak}
    const session = await pending
    expect(session.selection).toBeNull()
    const packet = await session.turn({})
    const text = prompt(api, packet)
    vi.setSystemTime(new Date(100_000_000))
    const second = await api.openContext(Object.fromEntries(Object.entries(reversed).reverse()), reads)
    expect(prompt(api, await second.turn({}), other)).toBe(text)
    expect(packet.binding).toStrictEqual({run, sliceKey: null, deskAt: null, rulingAt: null})
    // Vitest 3 treats an own JSON "constructor" as the object's constructor.
    deepStrictEqual(packet.tools, reversed.tools)
    const properties = packet.tools[1].inputSchema.properties as Fields
    expect(Object.getPrototypeOf(properties)).toBe(Object.prototype)
    expect(Object.hasOwn(properties, "constructor")).toBe(true)
    expect(Object.hasOwn(properties, "__proto__")).toBe(true)
    const changed = structuredClone(reversed.tools)
    const altered = changed[1].inputSchema.properties as {constructor: {type: string}}
    altered.constructor.type = "string"
    throws(() => deepStrictEqual(packet.tools, changed), AssertionError)
    expect(calls).toEqual([])
    expect(text).not.toContain(leak)
    expect(text).not.toContain("## Where each line comes from")
    const parts = sections(text)
    expect(parts.standing).toBe(original)
    expect(decoded(parts.seat)).toEqual(expect.arrayContaining(["Proofreader", "alpha", "zeta"]))
    expect(parts.seat.indexOf("alpha")).toBeLessThan(parts.seat.indexOf("zeta"))
    expect(parts.tools.indexOf("describe")).toBeLessThan(parts.tools.indexOf("review"))
    expect(decoded(parts.tools)).toEqual(expect.arrayContaining(reversed.tools))
    expect(parts.tools.indexOf("__proto__")).toBeLessThan(parts.tools.indexOf("constructor"))
    expect(parts.book.split("\n").slice(1).join("\n")).toBe(book.short)
    expect(JSON.parse(parts.book.split("\n")[0])).toStrictEqual({id: book.id, version: 12, needs: ["read", "write"]})
    expect([parts.slice, parts.opened, parts.history, parts.memory, parts.turn]).toEqual(["", "", "", "", ""])
  } finally { vi.useRealTimers() }
})

test("paired trial removes the short text alone and charges both arms at the same limit", async () => {
  const api = await product()
  const testArm = async (withoutBook: boolean, limits: Fields = {}) => {
    const session = await api.openContext({...shortBook(), withoutBook, limits}, ports().reads)
    return prompt(api, await session.turn({append: [{speaker: "ceo", text: "same job"}]}))
  }
  const full = await testArm(false)
  const total = size(full).characters + 101
  expect(await testArm(true, {total, reserve: 101})).toBe(full.replace(book.short, ""))
  for (const arm of [true, false]) {
    await refused(api, "context.limit", () => testArm(arm, {total: total-1, reserve: 101}))
    await refused(api, "context.limit", () => testArm(arm, {book: size(book.short).characters - 1}))
  }
})

test("only the original packet works, frozen metadata cannot smuggle a prompt", async () => {
  const api = await product()
  const request = shortBook()
  const session = await api.openContext(request, ports().reads)
  const packet = await session.turn({page: leak})
  const text = prompt(api, packet)
  expect(text).toContain(leak)
  expect(JSON.stringify(packet)).not.toContain(leak)
  for (const object of values(packet).filter(value => value && typeof value === "object")) {
    expect(Object.isFrozen(object)).toBe(true)
  }
  for (const copy of [{...packet}, {...packet, binding: {...packet.binding, run: other}},
    JSON.parse(JSON.stringify(packet)), Object.create(packet), null]) {
    await refused(api, "context.binding", () => api.forModel(copy, run))
  }
  await refused(api, "context.binding", () => api.forModel(packet, other))
  await refused(api, "context.binding", () => api.forModel(packet, run, {}))
  await refused(api, "context.binding", () => api.reportFor(packet, run, {}))
  expect(prompt(api, packet)).toBe(text)
})

test("reject unknown fields, invalid books, malformed values, limits and roles before reading", async () => {
  const api = await product()
  const {reads, calls} = ports()
  for (const patch of [
    {mode: "other"}, {run: leak}, {run: "00000000-0000-0000-0000-000000000000"}, {model: ""},
    {seat: {...ask().seat, role: "  "}}, {seat: {...ask().seat, scope: leak}}, {standing: leak},
    {withoutBook: true}, {delivery: {}}, {book: {...book, short: "intro\n[slice]\nrest"}},
    {book: {...book, short: " "}}, {book: {...book, version: 0}}, {book: {...book, needs: ["a", "a"]}},
    {book: {...book, extra: leak}}, {book: {...book, short: "\udfff"}},
    ...[{desk: 19999}, {desk: 400001}, {book: 0}, {total: 90, reserve: 90}, {memory: 1.1},
      {reserve: -1}, {book: Number.MAX_SAFE_INTEGER+1}, {unknown: 42}].map(limits => ({limits})),
  ]) await refused(api, "context.input", () => api.openContext({...ask("work"), ...patch}, reads))
  expect(calls).toEqual([])
})

test("ungranted, duplicate, reserved and absent definitions fail closed", async () => {
  const api = await product()
  const {reads, calls} = ports()
  for (const patch of [
    {tools: [definition("inspect")]}, {...ask("work", ["inspect"]), tools: []},
    ask("work", ["inspect", "inspect"]), {...ask("work", ["inspect"]), tools: [definition("inspect"), definition("inspect")]},
    {...ask("work", ["inspect"]), seat: ask("work", ["inspect", "inspect"]).seat},
    {...ask("work", ["screen_report"]), tools: [definition("screen_report")]},
  ]) await refused(api, "context.tools", () => api.openContext({...ask("work"), ...patch}, reads))
  expect(calls).toEqual([])
})

test("data cannot execute a getter or serializer, cycles and non-JSON values are refused", async () => {
  const api = await product()
  const hooks = vi.fn(() => leak)
  const cycle: Fields = {}
  cycle.back = cycle
  for (const value of [Infinity, NaN, cycle, new Date(), 1n, undefined, {toJSON: hooks},
    Object.defineProperty({}, "read", {enumerable: true, get: hooks})]) {
    const request = ask("work", ["inspect"])
    request.tools[0].inputSchema.example = value
    await refused(api, "context.input", () => api.openContext(request, ports().reads))
  }
  const session = await api.openContext(ask(), ports().reads)
  await refused(api, "context.input", () => session.turn({get page() { return hooks() }}))
  expect(hooks).not.toHaveBeenCalled()
})

test("no caller or server text in errors or console output", async () => {
  const api = await product()
  const {reads} = ports({desk_read: () => { throw new Error("SQL detail /tmp/" + leak) }})
  const spies = (["error", "warn", "info", "debug", "log"] as const)
    .map(name => vi.spyOn(console, name).mockImplementation(() => {}))
  try {
    await refused(api, "context.read", () => api.openContext(ask("work"), reads))
    await refused(api, "context.input", () => api.openContext({...ask(), scope: leak}, reads))
    for (const spy of spies) expect(spy).not.toHaveBeenCalled()
  } finally { for (const spy of spies) spy.mockRestore() }
})
