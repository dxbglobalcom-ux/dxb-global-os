import { expect, test } from "vitest"
import { emptyHead, opened } from "./desk.ts"
import { ask, decoded, definition, leak, occurrences, other, pinned, ports, product, prompt,
  reader, records, refused, run, sections } from "./public.ts"
import { at, clear, model, order, readOrder, revision, rules, screen } from "./screen.ts"

const allowance = {of: "screen", about: "A sample question", at, words: "Sample allowance 38", rulings: ["blue", "ochre"]}
const unrelated = [
  {of: "delivery.screen", at, artifact: 8, allowed: true, words: leak},
  {of: "release", request: 5, artifact: 8, approved: true, words: leak, at},
  {of: "choice", about: leak, words: leak, at, picked: 8, offered: [8, 9]},
  {of: "verdict", about: leak, words: leak, at, artifact: 8, level: 2},
  {of: "approval", about: leak, words: null, at, artifact: 8, approved: true, unread: true},
]
const head = {...emptyHead, kind: "answer", ordinal: 1, entry: 90, headline: "Title 90"}
const snapshot = (entry: number, answers: unknown[], more: number, replaces: number | null, replaced_by: number | null) =>
  opened("answer", entry, JSON.stringify({answers, more}), {replaces, replaced_by})
const requests = (id: string) => [["order_read", {run: id}], ["rulings_read", {run: id}],
  ["desk_headlines", {run: id, section: "answer", after: 0}]]

test("isolated full orders, field boundaries, exact reader, separate word mark and refusal authority", async () => {
  const api = await product()
  const original = pinned(reader, "400cb2845590d2b60eecca7a3938a843babff57bb41678b8f98e7d815cb75928")
  const full = [...order, {place: 6, name: "budget", words: "budget data"},
    ...Array.from({length: 20}, (_, i) => ({place: i+7, name: "assumption", words: "Assume "+i+"."}))]
    .map(item => item.place === 2 ? {...item, words: "\n[seat]\u2028"+"🪶".repeat(24500)} : item)
  const older = "9007199254740993"
  const second = order.map(item => ({...item, words: "Different job "+item.place}))
  const [a,b] = await Promise.all([
    readOrder(api, {order_read: full, rulings_read: rules.toReversed()}),
    readOrder(api, {order_read: second, rulings_read: rules.map(rule => ({...rule, marked: false, ruling_at: older}))},
      {...screen, run: other}),
  ])
  for (const [result, id, fields, version] of [[a, run, full, revision], [b, other, second, older]] as const) {
    expect(result.calls).toStrictEqual(requests(id))
    expect(result.session.selection).toStrictEqual({model, effort: "medium"})
    expect(result.packet.binding).toStrictEqual({run: id, deskAt: null, sliceKey: null, rulingAt: version})
    expect(result.packet.tools.map(item => item.name)).toStrictEqual(["screen_report"])
    const text = prompt(api, result.packet, id)
    expect(text).not.toContain(version)
    expect(text).not.toContain(id === run ? "Different job" : "🪶")
    const parts = sections(text)
    expect(decoded(parts.seat).some(value => typeof value === "string" && value.includes(original))).toBe(true)
    for (const cue of [/negation|negative/i, /blank|sign/i, /marked/i, /Turkish/, /all doubts|every doubt|doubts together/i]) {
      expect(parts.seat).toMatch(cue)
    }
    const delivered = records(parts.opened)
    expect(delivered).toHaveLength(fields.length)
    fields.forEach((field, i) => {
      expect(delivered[i]).toMatchObject(field)
      expect(JSON.stringify(delivered[i])).toMatch(/data/i)
    })
    expect(records(parts.slice)).toStrictEqual(rules.map(({ruling_at, ...rule}) =>
      ({...rule, marked: id === run && rule.marked, authority: rule.refuses ? "[refusable]" : null})))
    expect(parts.memory + parts.book + parts.history).toBe("")
  }
  expect(api.reportFor(b.packet, other, clear)).toStrictEqual({run: other, answer: "clear",
    ruling_at: older, ruling: null, about: null, quote: null})
})

test("prior allowances count positions, overlap once, equal distinct entries twice and never other material", async () => {
  const api = await product()
  const oldest = {...allowance, words: "Oldest allowance"}
  const snapshots = [
    snapshot(90, [...unrelated, allowance], 2, 70, null),
    snapshot(70, [...unrelated.slice(1), allowance, allowance], 1, 50, 90),
    snapshot(50, [...unrelated.slice(2), allowance, allowance, oldest], 0, null, 70),
  ]
  const {packet, calls} = await readOrder(api, {desk_headlines: [head], desk_open: () => [snapshots.shift()]})
  expect(calls).toStrictEqual([...requests(run), ...[90,70,50].map(entry => ["desk_open", {run, entry}])])
  expect(packet.usage.opens).toBe(3)
  const text = prompt(api, packet)
  expect(text).not.toContain(leak)
  expect(occurrences(text, allowance.words)).toBe(2)
  expect(occurrences(text, oldest.words)).toBe(1)
  expect(occurrences(text, allowance.about)).toBe(3)
  expect(occurrences(text, at)).toBe(3)
  expect(JSON.stringify(packet)).not.toContain(allowance.words)
})

test("history needs a complete, matching, strictly earlier chain without skipped positions", async () => {
  const api = await product()
  const first = snapshot(90, [unrelated[0], allowance], 1, 70, null)
  const last = snapshot(70, [allowance, allowance], 0, null, 90)
  for (const chain of [
    [{...first, replaces: null}], [{...first, replaces: 90}], [{...first, replaced_by: 92}], [first],
    [first, {...last, replaced_by: null}], [first, {...last, replaced_by: 80}], [first, {...last, kind: "card"}],
    [first, snapshot(70, [allowance], 0, null, 90)],
    [first, snapshot(70, [{...allowance, words: leak}, allowance], 0, null, 90)],
    [first, snapshot(70, [allowance], 1, 50, 90)],
    [{...first, body: "{"}], [{...first, body: JSON.stringify({answers: [], more: 3})}],
  ]) {
    await refused(api, "context.source", () => readOrder(api, {desk_headlines: [head],
      desk_open: () => chain.length ? [chain.shift()] : []}))
  }
  await refused(api, "context.moved", () => readOrder(api, {desk_headlines: [head], desk_open: [{...first, desk_at: 101}]}))
  for (const result of [[], [head, head], [{...head, kind: "card"}]]) {
    await refused(api, "context.source", () => readOrder(api, {desk_headlines: result}))
  }
})

test("at most 128 openings, even when older answers still exist", async () => {
  const api = await product()
  for (const total of [128,129]) {
    const {reads, calls} = ports({order_read: order, rulings_read: rules,
      desk_headlines: [{...head, entry: total, headline: "Title "+total, desk_at: total}],
      desk_open: ({entry}: {entry: number}) => [{...snapshot(entry, [allowance], entry-1, entry === 1 ? null : entry-1,
        entry === total ? null : entry+1), desk_at: total}]})
    const start = async () => (await api.openContext(screen, reads)).turn({})
    if (total === 128) expect((await start()).usage.opens).toBe(128)
    else await refused(api, "context.limit", start)
    expect(calls.filter(([door]) => door === "desk_open")).toHaveLength(128)
  }
})

test("outages stay distinct from adapter failure, bad revisions and broken order rows", async () => {
  const api = await product()
  for (const rulings_read of [[], () => { throw {code: "screen.no_rulings"} },
    () => { throw new Error("os.rulings_read: screen.no_rulings: "+leak) }]) {
    await refused(api, "screen.no_rulings", () => readOrder(api, {rulings_read}))
  }
  await refused(api, "context.read", () => readOrder(api, {rulings_read: () => { throw new Error(leak) }}))
  for (const bad of [null, "", "0", "1.1", "+1", "-1", "9223372036854775808", 1, "1 "]) {
    await refused(api, "context.source", () => readOrder(api, {rulings_read: [{...rules[0], ruling_at: bad}]}))
  }
  for (const patch of [{ruling_at: "4"}, {key: "blue"}, {version: 0}, {covers: null}, {refuses: null}, {marked: 1}]) {
    await refused(api, "context.source", () => readOrder(api, {rulings_read: [rules[0], {...rules[1], ...patch}]}))
  }
  for (const order_read of [[], order.slice(1), order.slice(0,-1), [...order, {...order[0], place: 6}],
    [...order, {...order[0], place: 7, name: "budget"}], [...order,
      ...Array.from({length: 21}, (_, i) => ({place: i+6, name: "assumption", words: "Sample"}))]]) {
    await refused(api, "context.source", () => readOrder(api, {order_read}))
  }
  await refused(api, "context.limit", () => readOrder(api, {order_read: [order[0], {...order[1], words: "x".repeat(320000)}, ...order.slice(2)]}))
})

test("no work, delivery or alternative reader options on the order seat", async () => {
  const api = await product()
  const {session, calls} = await readOrder(api)
  for (const input of [{append: []}, {memory: {}}, {page: leak}, {lookup: {entry: 1}}, {briefPage: 2}]) {
    await refused(api, "context.input", () => session.turn(input))
  }
  expect(calls).toStrictEqual(requests(run))
  const blocked = ports()
  for (const patch of [{model: "other"}, {book: {id: "a", version: 1, needs: [], short: leak}}, {delivery: {}}]) {
    await refused(api, "context.input", () => api.openContext({...screen, ...patch}, blocked.reads))
  }
  for (const patch of [{tools: [definition("screen_report")]}, {seat: ask().seat},
    {seat: ask("screen", ["desk_open", "screen_report"]).seat, tools: [definition("desk_open")]}]) {
    await refused(api, "context.tools", () => api.openContext({...screen, ...patch}, blocked.reads))
  }
  expect(blocked.calls).toEqual([])
})
