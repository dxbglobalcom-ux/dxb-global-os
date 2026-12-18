import { expect, test } from "vitest"
import { emptyHead, missing, opened, row, work } from "./desk.ts"
import { ask, leak, ports, product, prompt, records, refused, run, sections } from "./public.ts"
import { order, screen } from "./screen.ts"

// Entry 6 and artifact @6 have independent addresses. Each reason identifies one input.
const inputs = [
  {...emptyHead, ordinal: 1, artifact: 6, headline: "First sketch", latest: 31, stands: false,
    place: "Corner", why: "Match width"},
  {...emptyHead, ordinal: 2, entry: 6, kind: "decision", headline: "Title 6",
    place: "Margin", why: "Check spacing"},
  {...emptyHead, ordinal: 3, artifact: 9, headline: "Palette", stands: true,
    place: "Centre", why: "Match colours"},
]

test.each(["initial", "headlines"])("%s input records identify the pin, its newer version and its standing", async source => {
  const api = await product()
  const rows = [
    row("spec", 50, {body: "Prepare a proof"}), row("brief", null), row("decision", 6, {body: "Use 4 mm"}),
    ...inputs.map(item => row("input", item.entry, item)),
  ]
  const {session, calls} = await work(api, rows, {desk_headlines: inputs}, ["desk_headlines"])
  const lookup = {section: "input", after: 0}
  const packet = await session.turn(source === "initial" ? {} : {lookup})
  const parts = sections(prompt(api, packet))
  expect(calls.slice(1)).toStrictEqual(source === "initial" ? [] : [["desk_headlines", {run, ...lookup}]])
  const details = records(source === "initial" ? parts.opened : parts.turn)
  const [past, decision, current] = inputs.map(item => {
    const matches = details.filter(record => record.why === item.why)
    expect(matches).toHaveLength(1)
    return matches[0]
  })
  expect(decision).toMatchObject({entry: 6, kind: "decision", artifact: null})
  expect(JSON.stringify(decision.status ?? [])).not.toMatch(/@6\b|@31\b|not in force/i)
  expect(current).toMatchObject({artifact: 9, latest: null, stands: true})
  expect(JSON.stringify(current.status ?? [])).not.toMatch(/@6\b|@31\b|not in force|no longer|does not stand/i)
  expect(past).toMatchObject({artifact: 6, latest: 31, stands: false})
  const status = JSON.stringify(past.status)
  expect(status).toMatch(/@6\b/)
  expect(status).toMatch(/@31\b/)
  expect(status).toMatch(/newer|later version|more recent/i)
  expect(status).toMatch(/pinned|remains (the )?input|keep (using )?@6\b/i)
  expect(status).toMatch(/not in force|no longer in force|does not stand|no longer stands/i)
})

const miss = "memory.no_such_entry"
test.each([
  {source: "adapter code", error: {code: miss, message: leak}, code: miss},
  {source: "SQL prefix", error: new Error("os.memory_recall: memory.no_such_entry: "+leak), code: miss},
  {source: "outage", error: new Error(leak), code: "context.read"},
])("an exact recall failure via $source preserves its code and commits no history", async ({error, code}) => {
  const api = await product()
  const {session, calls} = await work(api, missing(), {memory_recall: () => { throw error }}, ["memory_recall"])
  const memory = {kind: "client-brand", key: "missing", after: null}
  await refused(api, code, () => session.turn({memory, append: [{speaker: "ceo", text: leak}]}))
  const next = await session.turn({})
  expect(next.usage.turn).toBe(1)
  const parts = sections(prompt(api, next))
  expect(parts.history).toBe("")
  expect(parts.memory).toBe("")
  expect(calls.slice(1)).toStrictEqual([["memory_recall", {run, wanted_kind: memory.kind, wanted_key: memory.key, after: null}]])
})

test("required and optional read methods run with the service adapter as their receiver", async () => {
  const api = await product()
  const receivers: unknown[] = []
  const reads = {
    async desk_read() { receivers.push(this); return missing() },
    async desk_open() { receivers.push(this); return [opened("decision", 4, "Keep the spacing")] },
  }
  const session = await api.openContext(ask("work", ["desk_open"]), reads)
  const packet = await session.turn({lookup: {entry: 4}})
  expect(sections(prompt(api, packet)).turn).toContain("Keep the spacing")
  expect(receivers.map(receiver => receiver === reads)).toStrictEqual([true, true])
})

test("a missing mandatory rulings reader refuses screening before reading the order", async () => {
  const api = await product()
  const {reads, calls} = ports({order_read: order, desk_headlines: [emptyHead]})
  const {rulings_read: absent, ...partial} = reads
  await refused(api, "context.read", () => api.openContext(screen, partial))
  expect(calls).toStrictEqual([])
})

test("unused optional tools need no read method to open a work session", async () => {
  const api = await product()
  const session = await api.openContext(ask("work", ["desk_open", "desk_headlines", "memory_recall"]),
    {desk_read: async () => missing()})
  const packet = await session.turn({})
  expect(packet.usage).toMatchObject({turn: 1, opens: 0, deskRows: 2})
})
