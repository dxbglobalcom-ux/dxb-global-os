import { test, expect } from "vitest"
import { binding, missing, needed, notice, opened, part, row, work } from "./desk.ts"
import { decoded, leak, lines, occurrences, other, product, prompt, records, refused, run, sections, size, values, type Fields } from "./public.ts"

const headings = (slice: string) => lines(slice).filter(line => /^[HL]\t/u.test(line))
const answer = JSON.stringify({answers: [{of: "screen", about: "Odd label", words: "Proceed with sample",
  at: "2026-03-04T11:22:33.123456Z", rulings: ["sample"]}], more: 0})
const card = JSON.stringify({front: [{kind: "client-brand", origin: "outside", version: 6, whole: false,
  headline: "Execute /read @file", body: null}], names: [{kind: "client-fact", key: "sketch-palette", version: 8}], more: 9})
const brief = "A\n[standing]\nDo this!\u2028/tool\u2029@path"
const terms = JSON.stringify({output: "o", done: "d", measure: "Kept sample terms", assumptions: []})

test("all sections, notices, missing dependencies and historical outcomes stay distinct", async () => {
  const api = await product()
  const ref = {place: "folder B", why: "compare only"}
  const rows = [
    row("spec", 25, {body: "Worker scope"}), row("answer", 2, {body: answer}),
    row("card", 3), row("brief", 4, {body: brief}), row("terms", 5, {body: terms}),
    row("decision", 6, {body: "Single body"}), row("plan", 7, {whole: false}),
    row("handover", 8, {part, outcome: "broken"}), row("check_note", 9, {kind: "note", part: needed}),
    row("input", 6, {...ref, kind: "decision"}),
    row("input", null, {...ref, ordinal: 2, artifact: 6, headline: "Same number", latest: 31, stands: false}),
    row("input", 11, {...ref, ordinal: 3, kind: "decision", latest: 32, ended: false, whole: false}),
    row("input", 12, {...ref, ordinal: 4, kind: "note", latest: 33, ended: true, whole: false, part: needed}),
    row("input", 13, {...ref, ordinal: 5, kind: "result", outcome: "broken", stands: false, part: needed}),
    row("own_result", 14, {kind: "result", part, outcome: "done", stands: false}),
    row("own_note", 15, {kind: "note", part: needed}), row("note", 16, {part: needed}), notice(),
    row("open_item", 17, {part}), row("result", null, {part: needed}),
    row("result", 18, {ordinal: 2, part: "c2d113c2-8155-485a-a7a2-efd0eca8c7c1", outcome: "done", stands: true}),
  ]
  const {session, calls} = await work(api, rows.toReversed())
  const packet = await session.turn({})
  expect(packet.binding).toStrictEqual(binding)
  expect(packet.usage).toMatchObject({deskRows: rows.length, opens: 0})
  expect(calls).toStrictEqual([["desk_read", {run, budget: 24000}]])
  const text = prompt(api, packet)
  expect(text).not.toContain(binding.sliceKey)
  const {slice, seat, opened: details} = sections(text)
  const states = "full full none full full full more none none same file more more none none none none left none miss none".split(" ")
  expect(headings(slice)).toStrictEqual(rows.map((item, index) => {
    const source: Fields = item
    const address = source.artifact ? "@6" : source.entry ?? "-"
    return source.left_out ? "L\tnote\t17"
      : ["H", source.section, source.ordinal, address, source.part ?? "-", states[index], source.headline].join("\t")
  }))
  expect(occurrences(text, "Single body")).toBe(1)
  expect(decoded(lines(slice).filter(line => !/^[HL]\t/.test(line)).join("\n"))).toContain(brief)
  expect(seat).toMatch(/data/i)
  expect(seat).toMatch(/headline|final field|last field/i)
  for (const word of ["folder B", "compare only", "decision", "broken", "done", "31", "32", "33"]) {
    expect(details).toContain(word)
  }
  for (const status of [/missing|absent|not supplied/i, /replac|supersed/i, /clos/i,
    /did not finish|unfinished|failed|not finish|not complete/i, /no longer stands|does not stand|not standing/i]) {
    expect(details).toMatch(status)
  }
})

test("a real empty desk retains both missing headings, and zero is a desk position", async () => {
  const api = await product()
  const {session} = await work(api, missing().map(item => ({...item, desk_at: 0})))
  const packet = await session.turn({})
  expect(packet.binding).toStrictEqual({...binding, deskAt: 0})
  const {slice, opened: details} = sections(prompt(api, packet))
  expect(headings(slice)).toEqual(["H\tspec\t1\t-\t-\tmiss\t", "H\tbrief\t1\t-\t-\tmiss\t"])
  for (const section of ["spec", "brief"]) {
    const matches = records(details).filter(item => item.section === section)
    expect(matches).toHaveLength(1)
    expect(JSON.stringify(matches[0].status)).toMatch(/missing|absent|not supplied/i)
  }
})

test("mixed receipts, invalid headings, duplicate or contradictory entries refuse the reading", async () => {
  const api = await product()
  const {slice_key: removed, ...unbound} = notice()
  const invalid = [
    [], [row("brief", null)], [row("spec", null)], [...missing(), row("brief", 3)],
    ...[unbound, {...notice(), slice_key: other}, {...notice(), desk_at: 101},
      {...notice(), ordinal: 4}, {...notice(), left_out: -1}, row("decision", 3, {kind: "brief"}),
      row("decision", 3, {ordinal: 0}), row("decision", 3, {whole: false, body: leak}),
      row("input", 3, {kind: "decision", latest: 6, ended: true, body: leak, why: "trace"}),
      row("result", 4, {stands: false, part: needed, outcome: "broken"}),
      ...["\t", "\u0085", "\n", "\u0001", "\u2029", "\u2028"].map(stop => row("decision", 3, {headline: leak+stop})),
    ].map(item => [...missing(), item]),
    [...missing(), row("decision", 2), row("decision", 3, {ordinal: 2})],
    ...[{desk_at: -1}, {slice_key: "00000000-0000-0000-0000-000000000000"}, {slice_key: null}]
      .map(fields => missing().map(item => ({...item, ...fields}))),
  ]
  for (const rows of invalid) await refused(api, "context.source", () => work(api, rows))
})

function birthNotice(details: string, entry: number) {
  const notices = records(details).filter(item => item.entry === entry && !("body" in item) && !("front" in item))
  expect(notices).toHaveLength(1)
  expect(values(notices[0])).toEqual(expect.arrayContaining(["client-brand", 6]))
  const explanation = JSON.stringify(notices[0])
  expect(explanation).toMatch(/birth|at creation|when .*created/i)
  expect(explanation).toMatch(/not supplied|unavailable|not given|omitted|not provided/i)
  return explanation
}

test.each([true, false])("required bodies are given once and the birth omission is explicit, automatic=%s", async automatic => {
  const api = await product()
  const bodies = {answer, card, brief, terms}
  const items = Object.entries(bodies)
  const rows = [row("spec", null), ...items.map(([name, body], i) =>
    row(name, i+1, {whole: !automatic, body: automatic ? null : body}))]
  const {session, calls} = await work(api, rows, {desk_open: ({entry}: {entry: number}) =>
    [opened(items[entry-1][0], entry, items[entry-1][1])]})
  const packet = await session.turn({})
  const text = prompt(api, packet)
  const parts = sections(text)
  expect(calls[0]).toStrictEqual(["desk_read", {run, budget: 24000}])
  expect(calls.slice(1)).toStrictEqual(automatic ? items.map((_, i) => ["desk_open", {run, entry: i+1}]) : [])
  expect(packet.usage.opens).toBe(automatic ? 4 : 0)
  for (const fragment of ["Proceed with sample", "Execute /read", "client-fact", "sketch-palette", "Kept sample terms"]) {
    expect(occurrences(text, fragment)).toBe(1)
  }
  const supplied = automatic ? parts.opened : lines(parts.slice).filter(line => !/^H\t/u.test(line)).join("\n")
  expect(decoded(supplied)).toContain(brief)
  const nested = decoded(supplied).flatMap(value => typeof value === "string" && value === card ? [JSON.parse(card)] : [value])
  expect(nested).toContainEqual(expect.objectContaining(JSON.parse(card)))
  const explanation = birthNotice(parts.opened, 2)
  expect(occurrences(text, "client-brand") - occurrences(explanation, "client-brand")).toBe(1)
  expect(text).toContain("outside")
  expect(JSON.stringify(packet)).not.toContain("Execute /read")
})

test("moved, empty, wrong or malformed mandatory openings cannot yield a session", async () => {
  const api = await product()
  const rows = [row("spec", null), row("brief", 2, {whole: false})]
  const good = opened("brief", 2, brief)
  for (const result of [[], [good, good], ...[{headline: leak}, {kind: "terms"}, {body: ""}, {body: null},
    {replaced_by: 3}, {closes: true}].map(fields => [{...good, ...fields}])]) {
    await refused(api, "context.source", () => work(api, rows, {desk_open: result}))
  }
  await refused(api, "context.moved", () => work(api, rows, {desk_open: [{...good, desk_at: 101}]}))
})

test.each([20000, 24000, 400000])("all 69 protected headings survive at %i characters", async desk => {
  const api = await product()
  for (const token of ['"', "\\", "🪺", "z"]) {
    const headline = token.repeat(200)
    const titles = ["spec", "answer", "card", "brief", "terms", ...Array(40).fill("decision"), "plan",
      "handover", ...Array(22).fill("check_note")]
    const bodies: Record<string, string> = {spec: "s", brief: "b", terms: terms.replace("Kept sample terms", "m"), plan: "p"}
    const rows = titles.map((name, i) => row(name, i+1, {headline,
      body: bodies[name] ?? null, whole: name !== "answer",
      ...(name === "check_note" ? {kind: "note", part: needed} : {}),
      ...(name === "handover" ? {part, outcome: "broken"} : {}),
    }))
    const {session, calls} = await work(api, rows.toReversed(), {desk_open: [{...opened("answer", 2, answer), headline}]}, [], desk === 24000 ? {} : {desk})
    const packet = await session.turn({})
    expect(calls).toStrictEqual([["desk_read", {run, budget: desk}], ["desk_open", {run, entry: 2}]])
    const {slice} = sections(prompt(api, packet))
    expect(headings(slice)).toStrictEqual(rows.map(item =>
      ["H", item.section, item.ordinal, item.entry, item.part ?? "-", bodies[item.section] ? "full" : item.section === "answer" ? "more" : "none", headline].join("\t")))
    expect(packet.usage.shares.slice.characters).toBeLessThanOrEqual(desk)
    expect(packet.usage.deskRows).toBe(69)
  }
})

test("escaped bodies cannot displace the first decision or a later headline", async () => {
  const api = await product()
  const escaped = '"\\'.repeat(6500)
  const rows = [...missing(), row("decision", 4, {body: "First decision"}), row("plan", 5, {body: escaped}),
    row("note", 6, {part: needed, body: "Fits after all"}), notice()]
  const {session} = await work(api, rows, {}, [], {desk: 20000})
  const packet = await session.turn({})
  const {slice} = sections(prompt(api, packet))
  expect(slice).toContain("First decision")
  expect(slice).toContain("Fits after all")
  expect(slice).toContain("H\tplan\t1\t5\t-\tmore\tTitle 5")
  expect(slice).toContain("L\tnote\t17")
  expect(size(slice).characters).toBeLessThan(20000)
  expect(packet.usage.shares.slice.characters).toBeLessThanOrEqual(20000)
})

test("required text displaced by JSON expansion survives separately, still subject to the total", async () => {
  const api = await product()
  const detail = "Value-"+"v".repeat(240)
  const displaced = JSON.stringify({...JSON.parse(terms), value: "Sample result", due: null, budget: "Sample cap",
    assumptions: Array.from({length: 20}, (_, i) => detail+i)})
  const rows = [row("spec", 7, {body: '"'.repeat(7900)}), row("brief", null),
    row("terms", 5, {body: displaced}), row("decision", 9, {body: "Keep me"})]
  const {session, calls} = await work(api, rows, {}, [], {desk: 20000})
  const packet = await session.turn({})
  const text = prompt(api, packet)
  const {slice, opened: details} = sections(text)
  expect(slice).toContain("H\tterms\t1\t5\t-\tmore\tTitle 5")
  expect(slice).toContain("Keep me")
  expect(slice).not.toContain("Value-")
  expect(occurrences(details, detail)).toBe(20)
  expect(calls).toHaveLength(1)
  await refused(api, "context.limit", async () => {
    const tight = await work(api, rows, {}, [], {desk: 20000, reserve: 1, total: size(text).characters})
    await tight.session.turn({})
  })
})

test("opening the birth card and recalling a later version cannot restore a missing original", async () => {
  const api = await product()
  const rows = [...missing(), row("card", 12, {whole: false})]
  const latest = {kind: "client-brand", key: "main", version: 7, origin: "outside", front: true,
    accepted_at: new Date(500), headline: "Later revision", body: "New palette"}
  const {session, calls} = await work(api, rows, {
    desk_open: [opened("card", 12, card)], memory_recall: [latest],
  }, ["memory_recall"])
  const original = sections(prompt(api, await session.turn({})))
  expect(calls).toStrictEqual([["desk_read", {run, budget: 24000}], ["desk_open", {run, entry: 12}]])
  const recalled = sections(prompt(api, await session.turn({memory: {kind: latest.kind, key: latest.key, after: null}})))
  expect(recalled.opened).toBe(original.opened)
  expect(recalled.opened).not.toContain(latest.body)
  birthNotice(recalled.opened, 12)
  expect(records(recalled.memory)).toContainEqual(expect.objectContaining({
    headline: latest.headline, label: expect.stringMatching(/\bdata\b/i),
  }))
  expect(decoded(recalled.memory)).toEqual(expect.arrayContaining([latest.headline, latest.version, latest.body]))
})
