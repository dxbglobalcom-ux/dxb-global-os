import { expect, test } from "vitest"
import { binding, emptyHead, opened, row, work } from "./desk.ts"
import { ask, decoded, leak, lines, occurrences, ports, product, prompt, records, refused, run, sections } from "./public.ts"
import { at, doubt, order, readOrder, revision, screen } from "./screen.ts"

// Both decisions cost 1,000 characters at the desk. Only one fits after quoting.
test.each([
  {body: "D"+'"'.repeat(999), first: "more", repeat: "more", copies: 0},
  {body: "D"+"x".repeat(999), first: "full", repeat: "same", copies: 1},
])("a repeated decision is $repeat when its first heading is $first", async ({body, first, repeat, copies}) => {
  const api = await product()
  const spec = '"'.repeat(7900)
  const rows = [
    row("spec", 25, {body: spec}), row("brief", null), row("decision", 4, {body}),
    ...Array.from({length: 11}, (_, i) => row("decision", 5+i, {headline: "A".repeat(200)})),
    row("input", 4, {kind: "decision", place: "Stage one", why: "Match spacing", whole: true, body: null}),
  ]
  const {session} = await work(api, rows, {}, [], {desk: 20000})
  const packet = await session.turn({})
  const text = prompt(api, packet)
  const {slice} = sections(text)
  const headings = lines(slice).filter(line => line.startsWith("H\t"))
  expect(headings).toHaveLength(rows.length)
  expect(packet.usage.shares.slice.characters).toBeLessThanOrEqual(20000)
  expect(occurrences(slice, JSON.stringify(spec))).toBe(1)
  expect(occurrences(text, JSON.stringify(body))).toBe(copies)
  expect(headings[2]).toBe(["H", "decision", 4, 4, "-", first, "Title 4"].join("\t"))
  expect(headings.at(-1)).toBe(["H", "input", 1, 4, "-", repeat, "Title 4"].join("\t"))
})

test("looking up the initial brief reads its new status while briefPage keeps the local snapshot", async () => {
  const api = await product()
  const first = "A".repeat(3000)
  const second = "Last page of the original brief"
  const body = first + second
  const rows = [row("spec", null), row("brief", 7, {body})].map(item => ({...item, desk_at: 7}))
  const {session, calls} = await work(api, rows, {
    desk_open: [opened("brief", 7, body, {desk_at: 15, replaced_by: 8})],
  }, ["desk_open"])
  const initial = sections(prompt(api, await session.turn({})))
  expect(decoded(initial.opened)).toContainEqual(expect.objectContaining({entry: 7, page: 1, pages: 2, body: first}))
  expect(calls).toStrictEqual([["desk_read", {run, budget: 24000}]])
  const lookup = await session.turn({lookup: {entry: 7}})
  const text = prompt(api, lookup)
  const current = sections(text)
  expect(current.opened).toBe(initial.opened)
  expect(occurrences(text, first)).toBe(1)
  expect(text).not.toContain(second)
  expect(lookup.binding).toStrictEqual({...binding, deskAt: 7})
  const later = await session.turn({briefPage: 2})
  const local = sections(prompt(api, later))
  expect(local.opened).toBe(initial.opened)
  expect(decoded(local.turn)).toContainEqual(expect.objectContaining({entry: 7, page: 2, pages: 2, body: second}))
  expect(later.binding).toStrictEqual(lookup.binding)
  expect(later.usage.opens).toBe(lookup.usage.opens)
  expect(calls.slice(1)).toStrictEqual([["desk_open", {run, entry: 7}]])
  expect(lookup.usage.opens).toBe(1)
  expect(decoded(current.turn)).toContainEqual(expect.objectContaining({entry: 7, page: 1}))
  expect(current.turn).toMatch(/replac|histor|supersed/i)
  expect(current.turn).toMatch(/\b8\b/)
  expect(current.turn).toMatch(/chang|mov|newer/i)
  expect(current.turn).toMatch(/\b15\b/)
})

test("a filtered verdict cannot spend the order budget or hide the prior allowance", async () => {
  const api = await product()
  const allowance = {of: "screen", about: "Sample condition", words: "Proceed on this order", at, rulings: ["blue"]}
  const verdict = {of: "verdict", about: leak, words: "A"+"\u2028".repeat(3998)+"Z",
    at: "2026-03-21T05:30:01.111111Z", artifact: 8, level: "praised"}
  const read = async (answers: unknown[]) => {
    const body = JSON.stringify({answers, more: 0})
    expect(body.length).toBeLessThan(8000)
    const {packet} = await readOrder(api, {
      desk_headlines: [{...emptyHead, kind: "answer", ordinal: 1, entry: 90, headline: "Title 90"}],
      desk_open: [opened("answer", 90, body)],
    }, {...screen, limits: {total: 16000, reserve: 1}})
    expect(packet.usage.opens).toBe(1)
    return prompt(api, packet)
  }
  const clean = await read([allowance])
  expect(occurrences(clean, allowance.words)).toBe(1)
  expect(records(sections(clean).opened).filter(item => "place" in item)).toMatchObject(order)
  expect(await read([verdict, allowance])).toBe(clean)
})

const validLine = "İzin var mı? 確認"
const edges = [
  {edge: "leading", line: "\u2065"+leak},
  {edge: "trailing", line: leak+"\u2065"},
]

test("the advertised report line pattern excludes U+2065 at either edge", async () => {
  const api = await product()
  const {packet} = await readOrder(api)
  const properties = packet.tools[0].inputSchema.properties as {line: {anyOf: {type: string, pattern?: string}[]}}
  const source = properties.line.anyOf.find(branch => branch.type === "string")?.pattern
  if (typeof source !== "string") throw new Error("Missing report line pattern")
  const pattern = new RegExp(source, "u")
  expect(pattern.test(validLine)).toBe(true)
  expect(edges.map(({line}) => pattern.test(line))).toStrictEqual([false, false])
})

test("reportFor preserves a visible multilingual line exactly", async () => {
  const api = await product()
  const {packet} = await readOrder(api)
  expect(api.reportFor(packet, run, {...doubt, line: validLine})).toStrictEqual({
    run, answer: "doubt", about: validLine, ruling: null, quote: null, ruling_at: revision,
  })
})

test.each(edges)("reportFor refuses $edge U+2065 without echoing the line", async ({line}) => {
  const api = await product()
  const {packet} = await readOrder(api)
  await refused(api, "screen.report", () => api.reportFor(packet, run, {...doubt, line}))
})

test("an excessive batch of valid messages leaves the last successful history and turn count intact", async () => {
  const api = await product()
  const session = await api.openContext({...ask(), limits: {total: 16000}}, ports().reads)
  const initial = await session.turn({append: [{speaker: "ceo", text: "Keep this order"}]})
  const before = prompt(api, initial)
  expect(decoded(sections(before).history)).toContain("Keep this order")
  const append = Array.from({length: 2000}, (_, i) => ({speaker: "worker", text: leak+i}))
  await refused(api, "context.limit", () => session.turn({append}))
  const next = await session.turn({})
  expect(next.usage.turn).toBe(2)
  expect(prompt(api, next)).toBe(before)
})
