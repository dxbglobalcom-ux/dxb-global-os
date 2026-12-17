import { expect, test } from "vitest"
import { at, delivery, doubt, inspectName, order, readOrder, refuse, revision, rules, subject } from "./screen.ts"
import { definition, leak, other, pinned, ports, product, prompt, reader, refused, run, sections, type Fields, type Product } from "./public.ts"

const tuple = {run, ...subject}
const prepared = {...tuple, rulingAt: revision, rulings: rules, previous: null}
const changed = [{...subject, artifact: 778}, {...subject, manifestHash: "b2".repeat(32)}]
const earlier = [{at, allowed: true, words: "Earlier matching answer"}, {at, allowed: false, words: null}]

async function deliver(api: Product, patch: Fields = {}, request: Fields = delivery) {
  const {reads, calls} = ports({preparedDelivery: {...prepared, ...patch}})
  const session = await api.openContext(request, reads)
  return {session, packet: await session.turn({}), calls}
}

test("only the verified subject is inspected, prior unknown and observed none are distinct", async () => {
  const api = await product()
  const orderPacket = (await readOrder(api)).packet
  const orderReader = pinned(reader, "400cb2845590d2b60eecca7a3938a843babff57bb41678b8f98e7d815cb75928")
  for (const previous of [null, [], earlier]) {
    const {packet, session, calls} = await deliver(api, {previous})
    expect(session.selection).toBeNull()
    expect(calls).toStrictEqual([["preparedDelivery", tuple]])
    expect(packet.binding).toStrictEqual({...tuple, sliceKey: null, deskAt: null, rulingAt: revision})
    expect(packet.tools).toStrictEqual([definition(inspectName), ...orderPacket.tools])
    const text = prompt(api, packet, run, subject)
    const parts = sections(text)
    expect(parts.slice).toBe(sections(prompt(api, orderPacket)).slice)
    expect(parts.seat).not.toContain(orderReader.slice(0, 60))
    for (const cue of [/inspect/i, /render/i, /doubt/i, /filename|file name/i, /release/i, /data/i]) {
      expect(parts.seat).toMatch(cue)
    }
    expect(text).toContain(String(subject.artifact))
    for (const row of order) expect(text).not.toContain(row.words)
    expect(text).not.toContain(revision)
    expect(text.includes("not observed")).toBe(previous === null)
    expect(text.includes("Earlier matching answer")).toBe(previous === earlier)
    if (previous === earlier) {
      expect(text).toContain(at)
      expect(text).toContain("false")
      expect(text).toContain("true")
    }
    expect(api.reportFor(packet, run, doubt, subject)).toStrictEqual({run, artifact: subject.artifact,
      answer: "doubt", ruling_at: revision, about: doubt.line, quote: null, ruling: null})
    expect(calls).toHaveLength(1)
  }
})

test("different run, same-hash switch, changed hash or revision is never another prepared reading", async () => {
  const api = await product()
  for (const patch of [...changed, {run: other}, {rulingAt: "3"}, {rulings: [{...rules[0], ruling_at: "7"}]}]) {
    await refused(api, "context.binding", () => deliver(api, patch))
  }
  await refused(api, "screen.no_rulings", () => deliver(api, {rulings: []}))
  for (const patch of [{rulings: [rules[0], rules[0]]}, {previous: [{...earlier[0], artifact: 778}]},
    {previous: [{...earlier[0], at: "yesterday"}]}, {contents: leak}]) {
    await refused(api, "context.source", () => deliver(api, patch))
  }
})

test("both consumers require the same packet, run and exact delivery subject", async () => {
  const api = await product()
  const {packet, session} = await deliver(api)
  await refused(api, "context.binding", () => api.forModel(packet, run))
  await refused(api, "context.binding", () => api.reportFor(packet, run, doubt))
  for (const [candidate, id, proof] of [
    [packet, other, subject], [{...packet}, run, subject], [packet, run, {...subject, contents: leak}],
    [packet, run, changed[0]], [packet, run, changed[1]], [packet, run, {}],
  ] as const) {
    await refused(api, "context.binding", () => api.forModel(candidate, id, proof))
    await refused(api, "context.binding", () => api.reportFor(candidate, id, doubt, proof))
  }
  for (const report of [{...refuse, artifact: 777}, {...refuse, manifestHash: subject.manifestHash}, {...refuse, ruling: "blue"}]) {
    await refused(api, "screen.report", () => api.reportFor(packet, run, report, subject))
  }
  for (const input of [{append: []}, {memory: {}}, {page: leak}, {lookup: {entry: 1}}]) {
    await refused(api, "context.input", () => session.turn(input))
  }
})

test("no path, bytes, foreign action, parameter, trial book or extra tool can accompany the subject", async () => {
  const api = await product()
  const {reads, calls} = ports()
  for (const patch of [{book: {id: "x", version: 1, needs: [], short: leak}}, {withoutBook: true},
    ...[{artifact: 0}, {artifact: 2147483648}, {manifestHash: subject.manifestHash.toUpperCase()}, {manifestHash: "aa"},
      {contents: [leak]}, {path: leak}, {preview: leak}].map(fields => ({delivery: {...delivery.delivery, ...fields}}))]) {
    await refused(api, "context.input", () => api.openContext({...delivery, ...patch}, reads))
  }
  for (const patch of [{tools: []}, {tools: [definition("another")]},
    {seat: {...delivery.seat, tools: ["screen_report", inspectName, "desk_open"]}, tools: [...delivery.tools, definition("desk_open")]},
    {tools: [{...definition(inspectName), inputSchema: {type: "object", properties: {file: {type: "string"}}, additionalProperties: false}}]},
  ]) await refused(api, "context.tools", () => api.openContext({...delivery, ...patch}, reads))
  expect(calls).toHaveLength(0)
})
