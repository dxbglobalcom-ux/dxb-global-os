import { expect, test } from "vitest"
import { ask, keys, leak, ports, product, prompt, refused, size, type Fields } from "./public.ts"
import { readOrder } from "./screen.ts"

const missing = {input: "not observed", previousThinking: "not observed", tools: "not observed",
  toolResults: "not observed", answerReserved: "not observed"}
const text = "  🚢 e\u0301, \"quote\"\n@sample \\ \u2028 \u2029  "
const input = {append: [{speaker: "ceo", text}], page: text}
const request = {...ask("turn", ["review"]), book: {id: "sample", version: 1, needs: [], short: "🪺\nMarker"}}

test("all nine shares include every byte of framing, quoting, combining and astral text", async () => {
  const api = await product()
  const session = await api.openContext(request, ports().reads)
  const packet = await session.turn(input)
  const delivered = prompt(api, packet)
  const shares: Fields = {}
  let total = 0
  keys.forEach((name, i) => {
    const start = delivered.indexOf("["+name+"]\n")
    expect(start).toBe(total)
    const end = i === keys.length-1 ? delivered.length : delivered.indexOf("["+keys[i+1]+"]\n", start)
    expect(end).toBeGreaterThan(start)
    shares[name] = size(delivered.slice(start, end))
    total = end
  })
  expect(packet.usage).toStrictEqual({...size(delivered), shares, model: request.model, turn: 1,
    reserve: 4096, deskRows: 0, opens: 0, tokens: missing})
  expect(JSON.stringify(packet.usage)).not.toContain("Marker")
})

test("exact total including reserve, one less fails and never appends the failed turn", async () => {
  const api = await product()
  const open = (limits: Fields) => api.openContext({...request, limits}, ports().reads)
  const delivered = prompt(api, await (await open({})).turn(input))
  const reserve = 53
  const total = size(delivered).characters + reserve
  const exact = await open({total, reserve})
  const first = await exact.turn(input)
  expect(first.usage.reserve).toBe(reserve)
  expect(prompt(api, first)).toBe(delivered)
  await refused(api, "context.limit", () => exact.turn({append: [{speaker: "worker", text: leak.repeat(1000)}]}))
  const second = await exact.turn({page: input.page})
  expect(second.usage.turn).toBe(2)
  expect(prompt(api, second)).toBe(delivered)
  const tight = await open({total: total-1, reserve})
  await refused(api, "context.limit", () => tight.turn(input))
  expect((await tight.turn({})).usage.turn).toBe(1)
})

test("each token reading is independent, observed zero survives and failed observations do not advance", async () => {
  const api = await product()
  const session = await api.openContext(ask(), ports().reads)
  const observed = {input: 0, tools: 5, toolResults: 18, previousThinking: 1, answerReserved: 74}
  expect((await session.turn({observed})).usage.tokens).toStrictEqual(observed)
  for (const bad of [null, {other: 8}, ...[-1, 0.3, "0", null, Infinity, NaN, 2**53].map(input => ({input}))]) {
    await refused(api, "context.input", () => session.turn({observed: bad}))
  }
  const next = await session.turn({observed: {toolResults: 0}})
  expect(next.usage.turn).toBe(2)
  expect(next.usage.tokens).toStrictEqual({...missing, toolResults: 0})
  expect((await session.turn({})).usage.tokens).toStrictEqual(missing)
  const screen = await readOrder(api)
  expect((await screen.session.turn({observed})).usage.tokens).toStrictEqual(observed)
})
