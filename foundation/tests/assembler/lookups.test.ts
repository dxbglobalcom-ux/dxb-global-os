import { expect, test } from "vitest"
import { binding, emptyHead, missing, needed, opened, row, work } from "./desk.ts"
import { decoded, leak, occurrences, product, prompt, refused, run, sections, type Fields } from "./public.ts"

const pages = ["a".repeat(2999)+"🐦", "🪺" + "b".repeat(2998)+"\r", "\nTail 🦋"]
const text = pages.join("")
const page = (entry: number, number: number) => expect.objectContaining({entry, page: number, pages: 3, body: pages[number-1]})
const request = {section: "all", after: 100}
const head = {...emptyHead, ordinal: 101, entry: 101, kind: "result", part: needed,
  outcome: "broken", stands: false, headline: "After start", desk_at: 170}

test.each([true, false])("a long brief has exactly one fixed page, automatic=%s", async automatic => {
  const api = await product()
  const rows = [row("spec", null), row("brief", 3, {whole: !automatic, body: automatic ? null : text})]
  const {session, calls} = await work(api, rows, {desk_open: [opened("brief", 3, text)]}, ["desk_open"])
  const first = await session.turn({})
  const fixed = prompt(api, first)
  expect(decoded(sections(fixed).opened)).toContainEqual(page(3, 1))
  expect(occurrences(fixed, pages[0])).toBe(1)
  expect(fixed).not.toContain("🪺")
  expect(fixed).not.toContain("Tail")
  for (const n of [2,3]) {
    const packet = await session.turn({briefPage: n})
    expect(packet.binding).toStrictEqual(binding)
    const current = prompt(api, packet)
    expect(current.split("[turn]\n")[0]).toBe(fixed.split("[turn]\n")[0])
    expect(decoded(sections(current).turn)).toContainEqual(page(3, n))
    expect(current).not.toContain(n === 2 ? "Tail" : "🪺")
    expect(packet.usage.opens).toBe(automatic ? 1 : 0)
  }
  expect(prompt(api, await session.turn({}))).toBe(fixed)
  expect(calls.slice(1)).toEqual(automatic ? [["desk_open", {run, entry: 3}]] : [])
  for (const input of [{briefPage: 4}, {briefPage: 0}, {briefPage: 2, lookup: {entry: 3}}]) {
    await refused(api, "context.input", () => session.turn(input))
  }
  const duplicate = sections(prompt(api, await session.turn({lookup: {entry: 3}}))).turn
  expect(duplicate).not.toContain(pages[0])
  expect(duplicate).toContain("3")
  expect(duplicate).toContain("1")
})

test("opening a historical brief also pages it and leaves the original slice intact", async () => {
  const api = await product()
  const rows = [row("spec", null), row("brief", 7, {body: "Fixed current copy"})]
  const {session, calls} = await work(api, rows, {
    desk_open: [opened("brief", 4, text, {replaced_by: 7, desk_at: 110})],
  }, ["desk_open"])
  for (const n of [1,2,3]) {
    const packet = await session.turn({lookup: n === 1 ? {entry: 4} : {entry: 4, page: n}})
    const result = sections(prompt(api, packet))
    expect(result.slice).toContain("Fixed current copy")
    expect(decoded(result.turn)).toContainEqual(page(4, n))
    expect(result.turn).toMatch(/replac|histor|supersed/i)
    expect(result.turn).toContain("7")
    expect(result.turn).toContain("110")
    expect(result.turn).toMatch(/chang|mov|newer/i)
    for (const [i, token] of ["🐦","🪺","Tail"].entries()) expect(occurrences(result.turn, token)).toBe(i+1 === n ? 1 : 0)
    expect(packet.binding).toStrictEqual(binding)
    expect(packet.usage.opens).toBe(n)
  }
  expect(calls.slice(1)).toStrictEqual(Array.from({length: 3}, () => ["desk_open", {run, entry: 4}]))
})

test("later entries, changed desk, fifty headings, missing result and end are per-turn data", async () => {
  const api = await product()
  const headlines = Array.from({length: 50}, (_, i) => ({...head, ordinal: 101+i, entry: 101+i, headline: "Later-"+(101+i)}))
  const script = [headlines, [{...emptyHead, ordinal: 1, part: needed, desk_at: 170}], [{...emptyHead, desk_at: 170}]]
  const {session, calls} = await work(api, missing(), {
    desk_open: [opened("result", 101, "Latest evidence", {part: needed, outcome: "done", stands: false, desk_at: 170})],
    desk_headlines: () => script.shift(),
  }, ["desk_open", "desk_headlines"])
  const first = await session.turn({})
  const look = async (lookup: Fields) => {
    const packet = await session.turn({lookup})
    expect(packet.binding).toStrictEqual(binding)
    expect(packet.usage.opens).toBe(1)
    const result = sections(prompt(api, packet))
    expect(result.turn).toContain("170")
    expect(result.turn).toMatch(/chang|mov|newer/i)
    return result.turn
  }
  const details = await look({entry: 101})
  for (const field of ["101", "Latest evidence", "done"]) expect(details).toContain(field)
  expect(details).toMatch(/no longer|not stand|does not stand|stands.*false/i)
  const list = await look(request)
  for (const item of headlines) expect(list).toContain(item.headline)
  expect(list).toContain("broken")
  const missingResult = await look({section: "result", after: 0})
  expect(missingResult).toContain(needed)
  expect(missingResult).toMatch(/missing|absent|not supplied/i)
  expect(await look({section: "all", after: 150})).not.toContain("Later-")
  expect(prompt(api, await session.turn({}))).toBe(prompt(api, first))
  expect(calls.slice(1)).toStrictEqual([
    ["desk_open", {run, entry: 101}], ["desk_headlines", {run, ...request}],
    ["desk_headlines", {run, section: "result", after: 0}], ["desk_headlines", {run, section: "all", after: 150}],
  ])
})

test("headings require strict progression, matching positions, a real page or one bare sentinel", async () => {
  const api = await product()
  const second = {...head, ordinal: 102, entry: 102}
  for (const rows of [[], [head, head], [second, head], [head, {...second, desk_at: 200}],
    [{...head, ordinal: 100}], [{...emptyHead, headline: leak}], [head, emptyHead],
    Array.from({length: 51}, (_, i) => ({...head, entry: 101+i, ordinal: 101+i}))]) {
    const {session} = await work(api, missing(), {desk_headlines: rows}, ["desk_headlines"])
    await refused(api, "context.source", () => session.turn({lookup: request}))
  }
})

test("every optional capability is checked before any I/O, including a combined request", async () => {
  const api = await product()
  const memory = {kind: null, key: null, after: null}
  const rows = [row("spec", null), row("brief", 3, {body: text})]
  for (const [names, input] of [
    [[], {briefPage: 2}], [[], {lookup: request}], [[], {memory}], [[], {lookup: {entry: 2}}],
    [["desk_open"], {lookup: {entry: 2}, memory}], [["memory_recall"], {lookup: request, memory}],
  ] as [string[], Fields][]) {
    const {session, calls} = await work(api, rows, {}, names)
    await refused(api, "context.tools", () => session.turn(input))
    expect(calls).toEqual([["desk_read", {run, budget: 24000}]])
  }
  const {session, calls} = await work(api, rows, {}, ["desk_headlines", "desk_open", "memory_recall"])
  for (const lookup of [{entry: 0}, {entry: 1, page: -1}, {...request, page: 1}, {section: "bad", after: 0},
    {...request, after: -1}, {...request, run}, {entry: 1, scope: leak}, {...request, entry: 3}]) {
    await refused(api, "context.input", () => session.turn({lookup}))
  }
  await refused(api, "context.input", () => session.turn({page: leak}))
  expect(calls).toHaveLength(1)
})
